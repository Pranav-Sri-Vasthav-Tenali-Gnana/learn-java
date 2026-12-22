import { lesson } from '../mk.js';
export default {
'dp-adapter': lesson({
  min: 20,
  learn: ['State the intent of Adapter and name target, adaptee and adapter', 'Write an object adapter and explain why Java prefers it to a class adapter', 'Translate units, exceptions and nulls, not only method names', 'Adapt functional interfaces with lambdas and method references', 'Find adapters in the JDK and Spring', 'Tell Adapter apart from Facade, Decorator, Proxy and Bridge'],
  met: ['Interfaces', 'Classes edited', 'Vendor imports'],
  boxes: [['client', 'Client', 'user', 'knows the target'], ['target', 'Target interface', 'doc', 'your vocabulary'], ['adapter', 'Adapter', 'route', 'translates'], ['adaptee', 'Adaptee', 'gear', 'existing class']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TRANSLATION', c: ['charge(Money) → makePayment(long cents, String iso)', 'code 51 → Declined'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you use a class whose interface does not fit yours?',
      p: ['Your checkout calls `gateway.charge(Money amount)`. The payment vendor’s library offers `makePayment(long cents, String isoCode)` and returns an `int`: 0 for success, 51 for declined. You cannot change the vendor’s class, and you do not want vendor calls spread over forty places in your code, because the next contract may be with somebody else.',
        'An **Adapter** is a class between the two. It implements the interface your code wants and forwards each call to the class you have, translating on the way. It is the travel plug of software: neither the wall nor the device changes. Of the seven structural patterns it is the one you write most often, usually at the border to a library, a legacy module or another team.'],
      c: ['key', 'Adapter makes an existing class usable through the interface your code expects.'], bad: ['client'], dim: ['adapter'], f: [['client', 'adaptee', 'bad', 'does not fit']], note: 'yours: PaymentResult charge(Money m)   ·   theirs: int makePayment(long cents, String iso)', m: ['2', '40 callers', 'everywhere'], hub: [['py', 'structural-patterns'], ['sys', 'structural-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: target, adaptee, adapter, client',
      p: ['The definition: *convert the interface of a class into another interface clients expect*. **Target** is the interface that the client uses, here `PaymentGateway`. **Adaptee** is the existing class with the wrong shape, `VendorSdk`. **Adapter** implements the target and uses the adaptee. The **client** depends on the target only and does not notice the translation.',
        'Look at who owns what. The target belongs to **you** and is written in the language of your domain: `Money`, `Declined`. It is not a copy of the vendor’s API with other names. If the target has an `isoCode` parameter only because the vendor needs one, the second vendor will not fit. Design the target from the needs of the client, then write the adapter.'],
      c: ['tip', 'Define the target from what the client needs, not from what the vendor offers.'], on: ['client', 'target', 'adapter', 'adaptee'], f: [['client', 'target', 'good', 'charge()'], ['target', 'adapter', 'good', 'implemented by'], ['adapter', 'adaptee', 'good', 'makePayment()']], note: 'client → PaymentGateway ← VendorAdapter → VendorSdk', m: ['2', '0', '1 class'] },
    { tag: 'SOLUTION', n: 'Object adapter', h: 'The object adapter: implement the target, hold the adaptee',
      p: ['`final class VendorAdapter implements PaymentGateway { private final VendorSdk sdk; VendorAdapter(VendorSdk sdk) { this.sdk = sdk; } public PaymentResult charge(Money m) { int code = sdk.makePayment(m.cents(), m.currency()); return code == 0 ? PaymentResult.OK : PaymentResult.DECLINED; } }`. It uses **composition**: the adaptee is a field, passed in from outside.',
        'This form works with final classes, with any subclass of the adaptee, and with an instance that somebody else configured. A test can hand in a fake SDK. All vendor types stay inside this one file, so a search for the vendor’s package shows a single import. When the vendor changes a method, one class changes with it.'],
      c: ['key', 'Object adapter = implements target + has an adaptee. It is the default in Java.'], on: ['adapter', 'adaptee'], f: [['adapter', 'adaptee', 'good', 'field']], o: { mem: { c: ['VendorAdapter#1 { sdk → VendorSdk#7 }', 'charge(Money[12.50 EUR]) → sdk.makePayment(1250, "EUR") → 0 → OK'], hl: [1] } }, note: 'class VendorAdapter implements PaymentGateway { private final VendorSdk sdk; … }', m: ['2', '0', '1 class'] },
    { tag: 'CONCEPT', n: 'Class adapter', h: 'The class adapter: inherit instead of hold, and why it is rare',
      p: ['The second form in the book uses inheritance: `class VendorAdapter extends VendorSdk implements PaymentGateway`. The adapter **is** an adaptee and calls the inherited method directly. It saves a field and can override parts of the adaptee. In C++ with multiple inheritance this was common; in Java it takes up the only `extends` slot.',
        'The disadvantages count for more. It cannot adapt a `final` class or an object that already exists. It exposes the adaptee’s whole public API, so clients can bypass the translation: `adapter.makePayment(…)` remains callable. And if target and adaptee have methods with equal signatures but different meaning, they collide. Prefer the object adapter, unless you must override protected behaviour.'],
      c: ['warn', 'A class adapter leaks every public method of the adaptee to its callers.'], bad: ['adapter'], on: ['adaptee'], note: 'class VendorAdapter extends VendorSdk implements PaymentGateway   // makePayment() still public', m: ['2', '0', 'leaks'] },
    { tag: 'CONCEPT', n: 'What to translate', h: 'A real adapter translates meaning, not only names',
      p: ['Renaming methods is the easy part. A useful adapter also converts **units** (euros to cents, seconds to `Duration`), **types** (`java.util.Date` to `Instant`), **error signals** (return code 51 to a `Declined` result), **null conventions** (`null` to `Optional.empty()`) and **collections** (one-based index to zero-based). Each of these is a place where a silent bug can hide.',
        'Write a small table of these conversions before the code, and one unit test per row. Rounding deserves its own test: `amount.movePointRight(2).longValueExact()` throws for fractions of a cent, while a cast to `long` drops them quietly. When the vendor returns a code you do not know, fail loudly. An adapter that maps unknown codes to “OK” will cost money.'],
      c: ['warn', 'Unknown codes from the adaptee must fail loudly, never be treated as success.'], on: ['adapter'], table: [['Theirs', 'Yours'], ['`long cents`', '`Money(BigDecimal, Currency)`'], ['`0` / `51` / other', '`Ok` / `Declined` / exception'], ['`null`', '`Optional.empty()`'], ['`Date`', '`Instant`'], ['checked `VendorException`', '`PaymentException` (unchecked)']], note: 'case 0 -> OK; case 51 -> DECLINED; default -> throw new PaymentException("vendor code " + code);', m: ['2', '0', '1 class'] },
    { tag: 'CONCEPT', n: 'Exceptions', h: 'Exceptions are part of the interface, so adapt them as well',
      p: ['If the target’s Javadoc says `PaymentException` and the adapter lets a `VendorTimeoutException` through, the client must import the vendor’s package to catch it, and the border has a hole. Catch at the edge and wrap: `throw new PaymentException("charge failed", e)`. Always pass the original as the **cause**, otherwise the log loses the only useful stack trace.',
        'Do not flatten everything into one type if the client has to react differently. “Card declined” is a normal business result and belongs in the return value; “timeout” may be retried; “bad API key” is a configuration error. Spring does precisely this for databases: `SQLExceptionTranslator` turns vendor error codes into a hierarchy such as `DuplicateKeyException`, equal for every database.'],
      c: ['key', 'Wrap the adaptee’s exceptions in your own type and keep the original as cause.'], on: ['adapter', 'target'], f: [['adaptee', 'adapter', 'bad', 'VendorException'], ['adapter', 'target', 'good', 'PaymentException']], note: 'catch (VendorException e) { throw new PaymentException("charge " + id + " failed", e); }', m: ['2', '0', '1 class'] },
    { tag: 'SOLUTION', n: 'Lambdas', h: 'For a functional interface, a lambda is the adapter',
      p: ['When the target has a single abstract method, you need no class: `PaymentGateway g = m -> sdk.makePayment(m.cents(), m.currency()) == 0 ? OK : DECLINED;`. A method reference is the smallest adapter of all: `executor.submit(service::reload)` turns any no-arg method into a `Runnable` or `Callable`. `Comparator.comparing(User::name)` adapts a getter to a comparator.',
        'Java often needs adapters between functional types themselves, because `Predicate<T>` and `Function<T, Boolean>` are unrelated even though they do the same: `Function<T, Boolean> f = p::test;`. The other frequent case is a checked exception: `Callable` allows it and `Supplier` does not, so a helper `static <T> Supplier<T> unchecked(Callable<T> c)` wraps it. Once state or several methods are involved, write a named class.'],
      c: ['tip', '`object::method` adapts an existing method to whatever functional interface is expected.'], on: ['adapter'], v: 'Java 8', note: 'Function<String, Boolean> f = predicate::test;   ·   executor.submit(service::reload);', m: ['1 method', '0', '0 classes'] },
    { tag: 'CASE', n: 'JDK', h: 'Adapters in the JDK',
      p: ['`new InputStreamReader(in, UTF_8)` is the textbook example: it implements the character API `Reader` on top of a byte-based `InputStream`, and the charset is the translation. `OutputStreamWriter` does the reverse. `Arrays.asList(array)` puts the `List` interface on an array. `Collections.enumeration(list)` and `Collections.list(enumeration)` connect the old `Enumeration` with collections.',
        '`Arrays.asList` shows a property of adapters: it is a **view**. `set` writes through to the array, and a change in the array shows in the list. `add` throws `UnsupportedOperationException`, because an array cannot grow. An adapter can only offer what the adaptee is able to do; the rest has to fail clearly. `Executors.callable(runnable, value)` and `HttpRequest.BodyPublishers.fromPublisher` are further examples.'],
      c: ['key', '`InputStreamReader` adapts bytes to characters; `Arrays.asList` adapts an array to `List`, as a live view.'], on: ['target', 'adapter', 'adaptee'], o: { mem: { c: ['String[] a = {"x", "y"}', 'List<String> l = Arrays.asList(a)   // same storage', 'l.set(0, "z") → a[0] = "z"   ·   l.add("w") → UnsupportedOperationException'], hl: [2] } }, note: 'Reader r = new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8);', m: ['2', '0', 'JDK'] },
    { tag: 'PROBLEM', n: 'Two-way', h: 'Partial fits, two-way adapters and growing targets',
      p: ['What if the adaptee cannot do what the target demands? Options, from best to worst: emulate it with several calls, return a documented neutral result, or throw `UnsupportedOperationException`. If you often need the third, the target is too wide. Split it, so that `Refundable` becomes an interface of its own that only capable gateways implement (interface segregation).',
        'During a migration you may need both directions: old code calls the new service and new code calls the old one. Write two small adapters and not one class that implements both interfaces, and be careful not to wrap an adapter in its opposite, which would translate twice and could lose information. When the last old caller has gone, delete the adapter. A comment with the removal condition helps.'],
      c: ['tip', 'Many `UnsupportedOperationException`s in adapters mean that the target interface should be split.'], bad: ['adaptee'], on: ['target'], note: 'interface PaymentGateway { … }   interface Refundable { void refund(String id); }', m: ['3', '0', '1 class'] },
    { tag: 'BRIDGE', n: 'Spring', h: 'Adapters inside Spring',
      p: ['`DispatcherServlet` can call handlers of very different shape: annotated methods, `HttpRequestHandler`s, functional routes. It never calls them directly. It asks a list of `HandlerAdapter`s “do you support this handler?” and lets the matching one do `handle(request, response, handler)`. Adding a new handler style means adding an adapter, and the servlet stays as it is.',
        'The same word is in `MessageListenerAdapter`, which lets a plain method receive JMS or Redis messages. In hexagonal architecture the word names a whole layer: a **port** is your interface (the target), an **adapter** is the class for JPA, Kafka or the payment vendor. The pattern has become an architectural rule: dependencies point towards your domain.'],
      c: ['key', 'Ports and adapters is this pattern applied to every border of an application.'], on: ['target', 'adapter'], note: 'for (HandlerAdapter a : handlerAdapters) if (a.supports(handler)) return a;', m: ['1', '0', '1 per vendor'], hub: [['py', 'architecture-patterns']] },
    { tag: 'CONCEPT', n: 'Testing', h: 'How to test at an adapter',
      p: ['The client is tested with a **fake** gateway, an in-memory class that implements the target. No vendor code takes part, so these tests are fast and can produce every result, including “declined”. The adapter needs its own test that checks the translation: which arguments reach the SDK, and what each return code becomes.',
        'Then one small **contract test** against the vendor’s sandbox shows that your picture of the SDK is right. It is slow, so run it nightly and not at each build. A rule that saves much trouble: *do not mock what you do not own*. Mocking the vendor’s forty-method class fixes your assumptions into the tests; with an adapter you only mock your own small interface.'],
      c: ['tip', 'Fake your own target in client tests; test the adapter itself against the real library.'], on: ['client', 'target'], dim: ['adaptee'], note: 'class FakeGateway implements PaymentGateway { List<Money> charged = new ArrayList<>(); … }', m: ['1', '0', '0 in client tests'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Adapter, Facade, Decorator, Proxy, Bridge: all wrap something',
      p: ['The code of these patterns looks alike: a class with a field that forwards calls. The **intent** makes the difference. Adapter gives an existing object a **different** interface. Decorator keeps the interface and **adds** behaviour. Proxy keeps the interface and **controls access**. Facade gives **many** classes one simpler, new interface. Bridge is planned from the start so that two hierarchies can vary.',
        'A quick check has two questions. Does the wrapper have the same interface as the wrapped object? Yes: Decorator or Proxy. No: Adapter or Facade. Does it wrap one object to fit an existing interface, or a subsystem to simplify it? The first is Adapter, the second Facade.'],
      table: [['Pattern', 'Interface', 'Wraps', 'Purpose'], ['Adapter', 'changes to an expected one', 'one object', 'make it fit'], ['Facade', 'new and simpler', 'a subsystem', 'make it easy'], ['Decorator', 'same', 'one object', 'add behaviour'], ['Proxy', 'same', 'one object', 'control access'], ['Bridge', 'two, by design', 'an implementor', 'vary independently']],
      c: ['key', 'Same interface: Decorator or Proxy. Different interface: Adapter or Facade.'], on: ['adapter'], note: 'wrapper.implements(sameInterface) ? Decorator/Proxy : Adapter/Facade', m: ['2', '0', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Presenting Adapter with a small, honest example',
      p: ['Choose an example with a real mismatch, such as cents against `BigDecimal` or a return code against a result type, not `RoundPeg` and `SquareHole`. Write the target, show the adaptee as given, then the adapter with a constructor parameter. Say “composition, because the class may be final and I want to inject it” before the question about class adapters comes.',
        'Typical follow-ups: *Where in the JDK?* `InputStreamReader`, `Arrays.asList`. *When is it wrong?* When you own both sides: change the interface, and do not add a layer. *What about performance?* One more virtual call that the JIT inlines; the conversion of data costs more than the call.'],
      c: ['tip', 'If you own both sides, refactor instead of adapting.'], on: ['target', 'adapter', 'adaptee'], note: 'own both interfaces? → rename and align   ·   own one? → adapter', m: ['2', '0', '1 class'] },
    { tag: 'RECAP', n: 'Rules', h: 'Adapter: the rules to remember',
      p: ['Write the target in your own vocabulary, hold the adaptee in a field, translate names, units, nulls and exceptions, and fail loudly on anything unknown. Keep every vendor import in the adapter. For one method use a lambda or a method reference.',
        'The benefit shows on the day the vendor changes: a second adapter, one line in the configuration, no edits in forty places. If that day is unthinkable and you control both classes, leave the pattern out.'],
      table: [['Question', 'Answer'], ['Intent', 'convert an interface into the expected one'], ['Default form', 'object adapter (composition)'], ['Class adapter', 'inheritance; leaks the adaptee’s API'], ['Translate', 'names, units, nulls, errors'], ['One method', 'lambda or method reference'], ['JDK', '`InputStreamReader`, `Arrays.asList`'], ['Spring', '`HandlerAdapter`']],
      c: ['key', 'One class at the border knows both languages; everyone else speaks yours.'], on: ['client', 'target', 'adapter', 'adaptee'], note: 'PaymentGateway g = new VendorAdapter(new VendorSdk(key));', m: ['2', '0', '1 class'] },
  ],
  code: { title: 'JAVA', name: 'Payments.java', note: 'An object adapter that translates units, codes and exceptions.', src: `import java.math.BigDecimal;
import java.util.*;

record Money(BigDecimal amount, String currency) {
    static Money of(String a, String c) { return new Money(new BigDecimal(a), c); }
}

sealed interface PaymentResult {                          // target vocabulary
    record Ok(String id) implements PaymentResult {}
    record Declined(String reason) implements PaymentResult {}
}

class PaymentException extends RuntimeException {
    PaymentException(String m, Throwable cause) { super(m, cause); }
}

interface PaymentGateway { PaymentResult charge(Money m); }   // target

final class VendorSdk {                                   // adaptee: given, final, cannot be changed
    static class VendorException extends Exception { VendorException(String m) { super(m); } }
    String lastRef;
    int makePayment(long cents, String iso) throws VendorException {
        if (iso.equals("XXX")) throw new VendorException("E-900 bad currency");
        lastRef = "V" + cents;
        return cents > 100_000 ? 51 : cents == 13 ? 77 : 0;
    }
}

final class VendorAdapter implements PaymentGateway {     // adapter
    private final VendorSdk sdk;
    VendorAdapter(VendorSdk sdk) { this.sdk = sdk; }

    @Override public PaymentResult charge(Money m) {
        long cents = m.amount().movePointRight(2).longValueExact();   // no silent rounding
        try {
            int code = sdk.makePayment(cents, m.currency());
            return switch (code) {
                case 0 -> new PaymentResult.Ok(sdk.lastRef);
                case 51 -> new PaymentResult.Declined("limit exceeded");
                default -> throw new PaymentException("unknown vendor code " + code, null);
            };
        } catch (VendorSdk.VendorException e) {
            throw new PaymentException("charge failed", e);           // keep the cause
        }
    }
}

public class Payments {
    static String pay(PaymentGateway g, Money m) {        // client: knows the target only
        try {
            return switch (g.charge(m)) {
                case PaymentResult.Ok ok -> "paid, ref " + ok.id();
                case PaymentResult.Declined d -> "declined: " + d.reason();
            };
        } catch (PaymentException e) {
            return "error: " + e.getMessage() + (e.getCause() == null ? "" : " <- " + e.getCause().getMessage());
        } catch (ArithmeticException e) {
            return "error: fraction of a cent";
        }
    }
    public static void main(String[] args) {
        PaymentGateway g = new VendorAdapter(new VendorSdk());
        for (Money m : List.of(Money.of("12.50", "EUR"), Money.of("5000", "EUR"), Money.of("0.13", "EUR"),
                               Money.of("1", "XXX"), Money.of("0.005", "EUR"))) {
            System.out.println(m.amount() + " " + m.currency() + " → " + pay(g, m));
        }
        PaymentGateway fake = m -> new PaymentResult.Ok("test");   // a lambda is an adapter too
        System.out.println(pay(fake, Money.of("1", "EUR")));
    }
}`, out: `12.50 EUR → paid, ref V1250
5000 EUR → declined: limit exceeded
0.13 EUR → error: unknown vendor code 77
1 XXX → error: charge failed <- E-900 bad currency
0.005 EUR → error: fraction of a cent
paid, ref test` },
  codes: [{ title: 'JAVA', name: 'JdkAdapters.java', note: 'JDK adapters and small functional adapters.', src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.Callable;
import java.util.function.*;

public class JdkAdapters {
    static <T> Supplier<T> unchecked(Callable<T> c) {     // Callable → Supplier
        return () -> {
            try { return c.call(); }
            catch (RuntimeException e) { throw e; }
            catch (Exception e) { throw new IllegalStateException(e.getMessage(), e); }
        };
    }

    static <T> Iterable<T> each(Enumeration<T> e) {       // Enumeration → Iterable, one pass
        return e::asIterator;
    }

    public static void main(String[] args) throws IOException {
        byte[] bytes = "grün".getBytes(StandardCharsets.UTF_8);
        InputStream in = new ByteArrayInputStream(bytes);
        BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
        System.out.println(bytes.length + " bytes → " + r.readLine().length() + " chars");

        String[] array = {"x", "y"};
        List<String> view = Arrays.asList(array);
        view.set(0, "z");                                 // writes through
        array[1] = "w";                                   // shows in the view
        System.out.println(Arrays.toString(array) + " " + view);
        try {
            view.add("more");
        } catch (UnsupportedOperationException e) {
            System.out.println("an array cannot grow");
        }

        Vector<String> old = new Vector<>(List.of("a", "b"));
        for (String s : each(old.elements())) System.out.print(s + " ");
        System.out.println();

        Predicate<String> blank = String::isBlank;
        Function<String, Boolean> f = blank::test;        // Predicate → Function
        System.out.println(f.apply("  "));
        try {
            unchecked(() -> { throw new IOException("disk"); }).get();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage() + " wrapped, cause " + e.getCause().getClass().getSimpleName());
        }
    }
}`, out: `5 bytes → 4 chars
[z, w] [z, w]
an array cannot grow
a b 
true
disk wrapped, cause IOException` }],
  quiz: [['What does the adapter implement?', ['The adaptee’s class', 'The target interface', 'Nothing, it only has static methods'], 1, 'Clients see the target; the adaptee is a field.'],
    ['Why prefer the object adapter in Java?', ['It works with final classes and does not leak the adaptee’s methods', 'It is the only one that compiles', 'It avoids interfaces'], 0, 'Composition keeps the adaptee private and replaceable.'],
    ['Which JDK class adapts bytes to characters?', ['`BufferedReader`', '`InputStreamReader`', '`StringReader`'], 1, 'It implements Reader over an InputStream. BufferedReader is a decorator.']],
  cheat: ['Intent: convert an interface into the one clients expect.', 'Object adapter: implements target, field of type adaptee.', 'Class adapter: extends adaptee; uses up inheritance and leaks its API.', 'Translate units, types, nulls, error codes, exceptions (keep the cause).', 'Unknown code → throw, never “OK”.', 'Functional target: lambda or `obj::method`.', 'JDK: `InputStreamReader`, `Arrays.asList`, `Collections.enumeration`.', 'Own both sides? Refactor instead.'],
}),
'dp-bridge': lesson({
  min: 20,
  learn: ['Recognise a class hierarchy that varies in two dimensions and explodes', 'State the intent of Bridge and name abstraction and implementor', 'Refactor M × N subclasses into M + N classes', 'Use lambdas and enums as implementors', 'Explain how JDBC and SLF4J follow the idea', 'Tell Bridge from Adapter, Strategy and Abstract Factory'],
  met: ['Dimensions', 'Classes', 'New variant costs'],
  boxes: [['client', 'Client', 'user', 'combines both sides'], ['abs', 'Abstraction', 'layers', 'what is done'], ['impl', 'Implementor', 'gear', 'how it is done'], ['conc', 'Concrete implementors', 'grid', 'one per platform']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CLASSES', c: ['UrgentEmail, UrgentSms, UrgentPush', 'ReminderEmail, ReminderSms, ReminderPush'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does adding one channel need four new classes?',
      p: ['A notification module has an abstract `Notification` with the subclasses `Alert`, `Reminder`, `Report` and `Receipt`. Each must go out by e-mail and SMS, so there are `AlertEmail`, `AlertSms`, `ReminderEmail` and so on: eight classes. Now push messages arrive, and you write four more, each a copy with a different `send`. The next message type then needs three.',
        'The hierarchy tries to express **two independent questions** with one mechanism: *what* is being said, and *how* it is delivered. Inheritance has only one axis, so the classes multiply. The **Bridge** pattern splits the hierarchy into two and connects them with a reference. Four types and three channels then need 4 + 3 classes, and any combination is possible.'],
      c: ['key', 'If class names combine two nouns, such as `AlertSms`, there are two dimensions in one hierarchy.'], bad: ['abs'], dim: ['impl'], note: 'AlertEmail, AlertSms, AlertPush, ReminderEmail, ReminderSms, …   // 4 × 3 = 12', m: ['2', '12', '4 classes'], hub: [['py', 'structural-patterns'], ['sys', 'structural-patterns']] },
    { tag: 'THEORY', n: 'The roles', h: 'Theory: abstraction and implementor, joined by a reference',
      p: ['The definition: *decouple an abstraction from its implementation so that the two can vary independently*. **Abstraction** is the side that clients use, `Notification`. **Refined abstractions** are its subclasses. **Implementor** is an interface with the primitive operations that the other side offers, `Channel`. **Concrete implementors** are `EmailChannel`, `SmsChannel` and `PushChannel`.',
        'The word “implementation” misleads here. It does not mean the class that implements the abstraction’s interface. It means *the other dimension*, the platform on which the abstraction does its work. The reference from abstraction to implementor is the bridge that gave the pattern its name. Each side may have its own inheritance hierarchy, and neither knows the subclasses of the other.'],
      c: ['key', 'Two hierarchies, one reference between them: M × N becomes M + N.'], on: ['abs', 'impl', 'conc'], f: [['client', 'abs', 'good', 'send()'], ['abs', 'impl', 'good', 'the bridge'], ['impl', 'conc', 'good', '']], o: { mem: { c: ['Alert, Reminder, Report, Receipt', 'Email, Sms, Push', '4 + 3 = 7 classes, 12 combinations'], hl: [2] } }, note: 'abstract class Notification { protected final Channel channel; … }', m: ['2', '7', '1 class'] },
    { tag: 'SOLUTION', n: 'Refactor', h: 'The refactoring, step by step',
      p: ['First collect what the subclasses of one dimension do differently: here it is only the delivery. Put it into an interface: `interface Channel { void deliver(String to, String text); }`. Move each variant into its own class. Then give the base class a field, `protected final Channel channel`, set by the constructor, and replace the duplicated subclasses by one per message type.',
        'The result reads `new Alert(new SmsChannel()).send(user)`. `Alert.send` composes the text, decides that an alert is sent twice, and calls `channel.deliver(…)`. It has no idea which channel it has. A new channel is one class; a new message type is one class. The refactoring has a name in Fowler’s catalogue: *Tease Apart Inheritance*.'],
      c: ['tip', 'Extract the dimension with the smaller interface as the implementor; the other remains the abstraction.'], on: ['client', 'abs', 'impl'], f: [['client', 'abs', 'good', 'new Alert(sms)'], ['abs', 'impl', 'good', 'deliver()']], note: 'new Alert(new SmsChannel()).send(user);   ·   new Alert(new PushChannel()).send(user);', m: ['2', '7', '1 class'] },
    { tag: 'CONCEPT', n: 'Levels', h: 'The two interfaces live on different levels',
      p: ['A good implementor offers **primitives**: `deliver(to, text)`, `maxLength()`. The abstraction offers **higher operations** built from them: `sendWithRetry`, `sendDigest`, `escalate`. If both interfaces have the same methods and the abstraction only forwards, you have an empty layer, not a bridge. The abstraction must add something of its own.',
        'The higher level uses the primitives to adapt: `Report` asks `channel.maxLength()` and splits a long text into parts, for SMS as well as for push, in one place. If you catch yourself writing `if (channel instanceof SmsChannel)` in the abstraction, a primitive is missing. Ask the implementor for the *property* you need and not for its class.'],
      c: ['warn', '`instanceof` on the implementor closes the bridge: the abstraction knows its platforms again.'], on: ['abs', 'impl'], o: { mem: { c: ['abstraction: sendDigest, escalate, split long texts', 'implementor: deliver(to, text), maxLength()'], hl: [0, 1] } }, note: 'for (String part : split(text, channel.maxLength())) channel.deliver(to, part);', m: ['2', '7', '1 class'] },
    { tag: 'CONCEPT', n: 'Lambdas', h: 'A single-method implementor can be a lambda',
      p: ['If `Channel` has one abstract method, a concrete implementor can be a lambda: `new Alert((to, text) -> log.add(to + ":" + text))`. That is handy in tests and for small variants. Further properties can be `default` methods, `default int maxLength() { return Integer.MAX_VALUE; }`, so the interface stays functional and only special channels override them.',
        'The abstraction can shrink as well. If the message types differ only in the text they compose, `Notification` can be a record with a `Function<User, String>` and a `Channel`. You then have two functions and no hierarchy at all. That is still the thought behind Bridge: two independent choices, held in two fields and combined at construction.'],
      c: ['tip', 'Keep the implementor functional: one abstract method, extras as `default` methods.'], on: ['impl', 'conc'], v: 'Java 8', note: 'record Notification(Function<User, String> text, Channel channel) { void send(User u) { channel.deliver(u.id(), text.apply(u)); } }', m: ['2', '1 + lambdas', '1 lambda'] },
    { tag: 'CASE', n: 'JDBC', h: 'JDBC: your code on one side, the driver on the other',
      p: ['JDBC is the example most often named. Applications and libraries such as Spring’s `JdbcTemplate` or Hibernate form one side: they build higher operations (map rows, manage transactions). The interfaces `Connection`, `Statement` and `ResultSet` are the implementor side with primitive operations, and the drivers for PostgreSQL, MySQL and Oracle are the concrete implementors.',
        'Both sides grow independently: a new version of Hibernate needs no new driver, and a new database works with old applications. Interviewers may object that `DriverManager` is not an abstraction with subclasses, and they are right about the textbook diagram. Say that JDBC follows the *idea*, two sides that vary independently over a stable set of interfaces, and name `JdbcTemplate` over a driver as the concrete pair.'],
      c: ['key', '`JdbcTemplate` is the high-level side, the driver the platform side, `java.sql` the bridge.'], on: ['abs', 'impl', 'conc'], f: [['abs', 'impl', 'good', 'java.sql.*']], note: 'new JdbcTemplate(dataSource).query(sql, mapper)   // same code, any driver', m: ['2', 'm + n', '1 driver'], hub: [['sql', 'jdbc']] },
    { tag: 'CASE', n: 'SLF4J', h: 'SLF4J, collections and other bridges in the Java world',
      p: ['SLF4J gives applications `Logger`, with parameterised messages and a fluent API. The real writing is done by Logback, Log4j 2 or `java.util.logging`, chosen by a jar on the class path (through `ServiceLoader` since SLF4J 2.0). Applications and logging back ends vary independently. Do not confuse the names: modules like `jul-to-slf4j` are called “bridges”, but they are **adapters** in pattern terms.',
        'A small one in the JDK: `Collections.newSetFromMap(map)` builds a `Set` on any `Map`. `newSetFromMap(new ConcurrentHashMap<>())` is a concurrent set, `newSetFromMap(new IdentityHashMap<>())` compares by identity. One set class, combined with every map. The AWT did it with “peers”: `java.awt.Button` in front, a native button per platform behind.'],
      c: ['tip', '`Collections.newSetFromMap(new IdentityHashMap<>())`: the set abstraction on a map implementation of your choice.'], on: ['abs', 'impl'], note: 'Set<Object> seen = Collections.newSetFromMap(new IdentityHashMap<>());', m: ['2', '1 + n', '1 map'] },
    { tag: 'THEORY', n: 'Lifetimes', h: 'Theory: when to choose, share and swap the implementor',
      p: ['The implementor is normally chosen at **construction** and kept in a `final` field. Several abstractions may **share** one: a hundred notifications over a single `EmailChannel` with one connection pool. For that the implementor has to be stateless or thread-safe. In a Spring application, implementors are singleton beans, and the abstraction gets the right one injected.',
        'You can also **swap** it while the object lives: `void via(Channel c)`. An editor may switch from a screen renderer to a printer. Inheritance cannot do this, because an object’s class is fixed for life. In exchange you have to consider threads (at least a `volatile` field) and half-finished operations. If you do not need swapping, stay with `final`.'],
      c: ['key', 'Class membership is fixed at `new`; a reference to an implementor can be shared and exchanged.'], on: ['client', 'impl'], o: { mem: { c: ['Alert#1 ─┐', 'Alert#2 ─┼─► EmailChannel#1 { pool }   // shared', 'Report#1 ┘'], hl: [1] } }, note: 'private final Channel channel;   // shared, stateless, injected', m: ['2', '7', '0 classes'] },
    { tag: 'PROBLEM', n: 'Leaks', h: 'The bridge breaks when one side depends on the other’s details',
      p: ['Independence is a promise that must be kept. Suppose `Receipt` needs an attachment, which only e-mail can carry. If you add `deliverWithAttachment` to `Channel`, SMS must throw `UnsupportedOperationException`, and a combination that compiles fails at run time. The dimensions were not completely independent.',
        'You have three honest options. Model the capability: `Optional<Attachments> attachments()` or `boolean supports(Feature f)`, and let `Receipt` send a link instead. Restrict the type: `Receipt(AttachmentChannel c)` accepts only channels that can do it, so the compiler rejects the rest. Or accept that this pair is special and handle it outside the bridge. If most pairs are special, the pattern does not fit.'],
      c: ['warn', 'If many combinations are invalid, the two dimensions are not independent, and Bridge is the wrong model.'], bad: ['conc'], on: ['abs'], note: 'class Receipt extends Notification { Receipt(AttachmentChannel c) { super(c); } }   // SMS does not compile', m: ['2', '7', '+ capability'] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Two sides, tested separately',
      p: ['Without the bridge, twelve classes need twelve test classes. With it you test each message type once, against a recording channel that stores what it received. You test each channel once, against its protocol. The number of tests grows with M + N, like the number of classes, and each test has one reason to fail.',
        'Add a thin smoke test over **all combinations**: two nested loops over types and channels which check that nothing throws. It catches missing capabilities as in the last step. With `enum` implementors or a list of Spring beans the loops need no maintenance, because new variants take part automatically.'],
      c: ['tip', 'Test each side alone, then loop once over all pairs to find combinations that do not work.'], on: ['abs', 'impl', 'conc'], note: 'for (Type t : Type.values()) for (Channel c : channels) assertDoesNotThrow(() -> t.with(c).send(user));', m: ['2', 'M + N tests', '1 test'] },
    { tag: 'TRADE-OFF', n: 'Vs Strategy', h: 'Bridge, Strategy, Adapter: the same diagram, different reasons',
      p: ['The code of **Strategy** is almost identical: a class holds an interface. Strategy is about exchanging **one algorithm** in one context. Bridge is about the **structure** of two hierarchies, where the abstraction has subclasses of its own and the implementor is a set of primitives. If there is just one context class, call it Strategy; nobody will object.',
        '**Adapter** comes afterwards: two finished interfaces do not fit, and you connect them. Bridge is planned **before**: you design both sides so that they can develop apart. **Abstract Factory** often works with Bridge, since it can create the matching implementor for a platform.'],
      table: [['Pattern', 'When', 'Aim'], ['Bridge', 'designed up front', 'two hierarchies vary independently'], ['Strategy', 'any time', 'exchange one algorithm'], ['Adapter', 'afterwards', 'make an existing class fit'], ['Abstract Factory', 'at creation', 'choose matching objects'], ['Decorator', 'any time', 'add behaviour, same interface']],
      c: ['key', 'Bridge is designed before, Adapter is fitted after.'], on: ['abs', 'impl'], note: 'one context + algorithm → Strategy   ·   two hierarchies → Bridge', m: ['2', 'M + N', '1 class'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When two hierarchies are too many',
      p: ['Bridge costs an interface and an indirection, and readers must look at two places to understand one behaviour. If one dimension has a single variant and no second in sight, wait. Extracting an interface later is a mechanical refactoring in any IDE. “We may support another database one day” has produced many bridges that nobody ever crossed.',
        'The pattern pays off when both dimensions have at least two variants *today*, or when the two sides are released by different teams, as with drivers. A practical signal is a pull request in which one new feature adds several nearly equal classes. That is the time to separate the axes.'],
      c: ['tip', 'Two variants on both axes, or two separate teams: only then build the bridge.'], on: ['client'], dim: ['conc'], note: '1 × N → plain interface   ·   M × N → Bridge', m: ['1 or 2', 'M + N', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'How to explain Bridge in two minutes',
      p: ['Bridge has the reputation of being hard to grasp because its definition uses “abstraction” and “implementation” in an unusual sense. Start with the class explosion: write `4 × 3 = 12`, then draw two columns and one arrow, and write `4 + 3 = 7`. Name the two dimensions in plain words, “what” and “how”. Only then use the official terms.',
        'Good follow-up material: how it differs from Strategy (hierarchy against algorithm) and from Adapter (before against after), and JDBC as a real case with the caveat from earlier. If the interviewer asks for the principle behind it, answer “favour composition over inheritance”, for which Bridge is the clearest demonstration.'],
      c: ['key', 'Show the multiplication first; the pattern then explains itself.'], on: ['abs', 'impl', 'conc'], note: 'M × N → M + N', m: ['2', '12 → 7', '1 class'] },
    { tag: 'RECAP', n: 'Rules', h: 'Bridge: the rules to remember',
      p: ['Find the second dimension, extract it as an interface with primitive operations, and give the abstraction a field of that type. Keep the abstraction free of `instanceof`, keep the implementor free of business rules, and combine the two at construction. New variants on either side are then one class each.',
        'Check three things in a review: does the abstraction really add higher operations, are nearly all combinations valid, and do both axes really vary? If one answer is no, a simple interface or a Strategy is enough.'],
      table: [['Question', 'Answer'], ['Symptom', 'class names made of two nouns, M × N subclasses'], ['Intent', 'let abstraction and implementation vary independently'], ['Abstraction', 'higher operations, holds the implementor'], ['Implementor', 'primitive operations'], ['Java examples', 'JDBC drivers, SLF4J, `newSetFromMap`'], ['Principle', 'composition over inheritance']],
      c: ['key', 'What × how: two hierarchies and one reference.'], on: ['client', 'abs', 'impl', 'conc'], note: 'abstract class Notification { protected final Channel channel; }', m: ['2', 'M + N', '1 class'] },
  ],
  code: { title: 'JAVA', name: 'Notifications.java', note: 'Message types on one side, channels on the other; every pair works.', src: `import java.util.*;

interface Channel {                                       // implementor: primitives
    String deliver(String to, String text);
    default int maxLength() { return Integer.MAX_VALUE; }
}

class Email implements Channel {
    public String deliver(String to, String text) { return "mail(" + to + "): " + text; }
}
class Sms implements Channel {
    public String deliver(String to, String text) { return "sms(" + to + "): " + text; }
    @Override public int maxLength() { return 16; }
}

abstract class Notification {                             // abstraction: higher operations
    protected final Channel channel;                      // the bridge
    protected Notification(Channel channel) { this.channel = channel; }

    abstract List<String> send(String to);

    protected List<String> sendSplit(String to, String text) {
        List<String> out = new ArrayList<>();
        int max = channel.maxLength();                    // asks for a property, not for the class
        for (int i = 0; i < text.length(); i += Math.min(max, text.length() - i)) {
            out.add(channel.deliver(to, text.substring(i, i + Math.min(max, text.length() - i))));
        }
        return out;
    }
}

class Alert extends Notification {                        // refined abstraction
    private final String what;
    Alert(Channel c, String what) { super(c); this.what = what; }
    List<String> send(String to) {
        List<String> out = new ArrayList<>(sendSplit(to, "ALERT " + what));
        out.addAll(sendSplit(to, "again: " + what));      // alerts go out twice
        return out;
    }
}
class Report extends Notification {
    private final int rows;
    Report(Channel c, int rows) { super(c); this.rows = rows; }
    List<String> send(String to) { return sendSplit(to, "Report with " + rows + " rows is ready"); }
}

public class Notifications {
    public static void main(String[] args) {
        for (Channel c : List.of(new Email(), new Sms())) {
            for (Notification n : List.of(new Alert(c, "disk full"), new Report(c, 120))) {
                System.out.println(n.getClass().getSimpleName() + " over " + c.getClass().getSimpleName());
                n.send("ann").forEach(s -> System.out.println("  " + s));
            }
        }
        List<String> log = new ArrayList<>();
        new Alert((to, text) -> { log.add(text); return text; }, "test").send("x");   // lambda as implementor
        System.out.println(log);
    }
}`, out: `Alert over Email
  mail(ann): ALERT disk full
  mail(ann): again: disk full
Report over Email
  mail(ann): Report with 120 rows is ready
Alert over Sms
  sms(ann): ALERT disk full
  sms(ann): again: disk full
Report over Sms
  sms(ann): Report with 120 
  sms(ann): rows is ready
[ALERT test, again: test]` },
  codes: [{ title: 'JAVA', name: 'SetBridge.java', note: 'One Set abstraction over three Map implementations from the JDK.', src: `import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;

public class SetBridge {
    static void fill(String name, Set<String> set) {
        set.add(new String("b"));
        set.add(new String("a"));
        set.add(new String("b"));                         // equal, but a different object
        System.out.println(name + " size " + set.size() + (set.size() == 2 ? " " + set : ""));
    }

    public static void main(String[] args) {
        fill("linked  ", Collections.newSetFromMap(new LinkedHashMap<>()));
        fill("skiplist", Collections.newSetFromMap(new ConcurrentSkipListMap<>()));
        fill("identity", Collections.newSetFromMap(new IdentityHashMap<>()));

        Set<Integer> recent = Collections.newSetFromMap(new LinkedHashMap<>() {
            @Override protected boolean removeEldestEntry(Map.Entry<Integer, Boolean> e) { return size() > 3; }
        });
        for (int i = 1; i <= 5; i++) recent.add(i);
        System.out.println("last three " + recent);       // the map side decides about eviction
    }
}`, out: `linked   size 2 [b, a]
skiplist size 2 [a, b]
identity size 3
last three [3, 4, 5]` }],
  quiz: [['Four message types and three channels: how many classes with Bridge?', ['12', '7', '4'], 1, 'M + N = 4 + 3, against 12 with one hierarchy.'],
    ['What does “implementor” mean in this pattern?', ['A class that implements the abstraction’s interface', 'The second dimension: the platform side with primitive operations', 'The client'], 1, 'The abstraction holds a reference to it.'],
    ['What is the difference from Adapter?', ['Bridge is designed up front, Adapter connects finished interfaces', 'Bridge uses inheritance only', 'Adapter is faster'], 0, 'Before against after.']],
  cheat: ['Symptom: `AlertSms`, `AlertEmail`, `ReportSms`… two nouns per class.', 'Intent: abstraction and implementation vary independently, M × N → M + N.', 'Abstraction: high-level operations + `final` field of type implementor.', 'Implementor: small interface with primitives; lambda if it has one method.', 'No `instanceof` on the implementor; ask for a property instead.', 'Invalid pairs: narrower constructor type or a capability method.', 'Examples: JDBC, SLF4J, `Collections.newSetFromMap`.', 'One context + one algorithm = Strategy. Fitting afterwards = Adapter.'],
}),
'dp-composite': lesson({
  min: 21,
  learn: ['State the intent of Composite: treat a single object and a group the same way', 'Write component, leaf and composite with recursion', 'Decide between a transparent and a safe interface', 'Model closed trees with sealed interfaces, records and pattern matching', 'Avoid cycles, stack overflows and repeated computation', 'Recognise the pattern in Swing, the file system, and Spring'],
  met: ['Nodes', 'Depth', 'Type checks in client'],
  boxes: [['client', 'Client', 'user', 'calls size()'], ['comp', 'Component', 'doc', 'common interface'], ['leaf', 'Leaf', 'cut', 'does the work'], ['node', 'Composite', 'layers', 'holds components']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TREE', c: ['src/', '  Main.java 120', '  util/ [A.java 30, B.java 50]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How large is a folder that contains folders?',
      p: ['A backup tool must show the size of whatever the user selects. For a file that is one number. For a folder it is the sum over its content, and the content may be files or more folders, to any depth. The first version has two lists, `files` and `folders`, two loops, and an `instanceof` in every method: size, search, delete, print.',
        'The **Composite** pattern removes the distinction for the caller. File and folder implement one interface `Entry` with `long size()`. A file returns its number, a folder adds up `size()` of its entries, without asking what they are. The recursion goes through the tree by itself. The client calls `entry.size()` and does not need to know whether it holds one byte or a whole disk.'],
      c: ['key', 'Composite lets clients treat one object and a tree of objects in the same way.'], bad: ['client'], on: ['comp'], note: 'if (x instanceof File f) … else if (x instanceof Folder d) for (…) …   // in every method', m: ['5', '3', 'many'], hub: [['py', 'structural-patterns'], ['sys', 'structural-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: component, leaf, composite',
      p: ['The definition: *compose objects into tree structures to represent part-whole hierarchies; let clients treat individual objects and compositions uniformly*. **Component** is the common interface with the operations clients need. A **leaf** has no children and does the real work. A **composite** has a collection of components and implements each operation by calling its children and combining the results.',
        'The structure is recursive in its **type**: a composite contains components, and it is itself a component. This one line, `class Folder implements Entry { List<Entry> entries; }`, is the whole pattern. Compare `List<File>`: with that type a folder could hold only files, and the tree would end at depth one.'],
      c: ['key', '`class Folder implements Entry` with a `List<Entry>`: is-a and has-many of the same type.'], on: ['comp', 'leaf', 'node'], f: [['client', 'comp', 'good', 'size()'], ['node', 'comp', 'good', 'children']], note: 'final class Folder implements Entry { private final List<Entry> entries = new ArrayList<>(); … }', m: ['5', '3', '0'] },
    { tag: 'SOLUTION', n: 'The code', h: 'Three operations, three ways to combine',
      p: ['`size()` **sums**: `entries.stream().mapToLong(Entry::size).sum()`. `count()` adds one for itself. `find(name)` **collects** matches from all children. `contains(x)` stops at the **first** hit with `anyMatch`. In each the composite’s method has the same shape: call the same method on the children, combine the results. The leaf supplies the base case, so the recursion ends.',
        'Take care with the neutral element, since an empty composite is legal. The sum of nothing is 0, `allMatch` on nothing is `true`, and `max` of nothing is an empty `OptionalInt`. If “average price” is asked for, you cannot average the children’s averages. Return sum and count upwards and divide once at the top.'],
      c: ['tip', 'Composite operation = same call on each child + a way to combine + a sensible result for “no children”.'], on: ['node', 'leaf'], f: [['node', 'leaf', 'good', 'size()']], o: { mem: { c: ['src/ size = 120 + util/ size', '  util/ size = 30 + 50 = 80', 'src/ size = 200'], hl: [2] } }, note: 'public long size() { return entries.stream().mapToLong(Entry::size).sum(); }', m: ['5', '3', '0'] },
    { tag: 'TRADE-OFF', n: 'Where is add()?', h: 'Transparent or safe: does the leaf have `add`?',
      p: ['Clients must build the tree, so something needs `add(Entry)`. The **transparent** design puts it in the component: every node looks the same, but a file has to answer `add` with `UnsupportedOperationException`. The error appears at run time. The **safe** design puts `add` only in the composite: `file.add(…)` does not compile, but the caller needs a `Folder` reference to build.',
        'In Java, choose the safe design. Code that builds a tree nearly always knows that it has a folder, and code that reads does not need `add`. Better still, make the composite immutable and hand over the children in the constructor: `new Folder("src", List.of(main, util))`. Then trees can be shared between threads, and a cycle cannot be created at all.'],
      c: ['key', 'Put child management only on the composite; the common interface holds what both can really do.'], on: ['comp', 'node'], bad: ['leaf'], table: [['', 'Transparent', 'Safe'], ['`add` is in', 'component', 'composite only'], ['`leaf.add(x)`', 'fails at run time', 'does not compile'], ['client needs a cast', 'never', 'sometimes, to build'], ['Example', '`DefaultMutableTreeNode.add` with `allowsChildren`', '`java.awt.Container.add`']], note: 'record Folder(String name, List<Entry> entries) implements Entry { Folder { entries = List.copyOf(entries); } }', m: ['5', '3', '0'] },
    { tag: 'CONCEPT', n: 'Sealed trees', h: 'Closed trees: sealed interface, records and `switch`',
      p: ['If the kinds of node are fixed, as in an expression tree or JSON, Java 21 offers a second style. `sealed interface Expr permits Num, Add, Mul {}` with records for the nodes, and each operation is a method with a `switch`: `case Num(int v) -> v; case Add(Expr l, Expr r) -> eval(l) + eval(r);`. The compiler checks that no kind is missing.',
        'The two styles answer opposite questions. With **methods in the nodes**, a new kind of node is one class, and a new operation touches all classes. With **sealed types and a switch**, a new operation is one method, and a new kind makes every switch fail to compile until it is handled. File systems and UI widgets gain kinds; compilers and rule engines gain operations. This is known as the expression problem.'],
      c: ['tip', 'Many new node kinds: methods in the classes. Many new operations: sealed types with pattern matching.'], on: ['comp', 'leaf', 'node'], v: 'Java 21: record patterns', note: 'static int eval(Expr e) { return switch (e) { case Num(int v) -> v; case Add(Expr l, Expr r) -> eval(l) + eval(r); }; }', m: ['5', '3', '1 switch'] },
    { tag: 'CONCEPT', n: 'Traversal', h: 'Walk the tree from outside: streams, iterators, a stack',
      p: ['Not every question deserves a method in the interface. Offer one general way to visit all nodes, and callers can do the rest. A recursive stream is short: `Stream<Entry> walk()` returns `Stream.of(this)` in the leaf and `Stream.concat(Stream.of(this), entries.stream().flatMap(Entry::walk))` in the composite. Then `root.walk().filter(…).count()` answers most questions.',
        'The order matters. **Pre-order**, the parent first, suits printing and copying. **Post-order**, children first, suits deleting and summing. `Files.walk(path)` is pre-order, which is why deleting a directory tree needs `.sorted(Comparator.reverseOrder())`. **Breadth-first** needs a queue instead of recursion and finds the node closest to the root first.'],
      c: ['key', 'One `walk()` method replaces a dozen special operations on the component.'], on: ['client', 'node'], o: { mem: { c: ['pre-order:  src, Main, util, A, B', 'post-order: Main, A, B, util, src', 'breadth:    src, Main, util, A, B'], hl: [0] } }, note: 'root.walk().filter(e -> e.name().endsWith(".java")).mapToLong(Entry::size).sum()', m: ['5', '3', '0'] },
    { tag: 'PROBLEM', n: 'Cycles', h: 'A cycle turns `size()` into a `StackOverflowError`',
      p: ['With a mutable composite, `a.add(b); b.add(a);` is legal Java, and so is `a.add(a)`. The next `size()` calls itself until the stack is used up. The structure is a tree only as long as someone enforces it. Check in `add`: refuse if the new child is `this` or contains `this` somewhere below it.',
        'The related mistake is one node with **two parents**. The result is not a tree but a DAG: `size()` counts the node twice, and `parent` points to only one of them. If sharing is wanted, say so and collect visited nodes in an identity set. Swing solves it strictly: a component added to a second container is silently removed from the first.'],
      c: ['warn', 'Check in `add` that the child does not contain the parent; otherwise the tree may become a cycle.'], bad: ['node'], f: [['node', 'comp', 'bad', 'contains itself']], o: { mem: { c: ['a.add(b)  →  a [b]', 'b.add(a)  →  b [a [b [a …', 'a.size()  →  StackOverflowError'], hl: [2] } }, note: 'if (child == this || child.contains(this)) throw new IllegalArgumentException("cycle");', m: ['2', '∞', '0'] },
    { tag: 'CONCEPT', n: 'Parent links', h: 'Do nodes know their parent?',
      p: ['A parent reference makes some questions easy: the full path, “remove me”, the next sibling. It also makes everything harder: both directions must be kept consistent, a node can belong to only one tree, records become awkward, and `equals`, `hashCode` or JSON output run in circles if they follow both directions.',
        'Change both ends in one method: `Folder.add` sets `child.parent = this`, and nobody else may write the field. Alternatively do without: pass the path down during the walk, `print(entry, path + "/" + name)`. Immutable trees cannot have parent links at all, because parent and child would each need the other first. Most algorithms do not miss them.'],
      c: ['tip', 'Start without parent links and pass the path down; add them only when several operations need them.'], on: ['node', 'leaf'], f: [['leaf', 'node', 'bad', 'parent']], note: 'void print(Entry e, String path) { … for (Entry c : folder.entries()) print(c, path + "/" + folder.name()); }', m: ['5', '3', '0'] },
    { tag: 'THEORY', n: 'Cost', h: 'Theory: cost, depth and caching',
      p: ['Each full traversal is O(n) in the number of nodes. If a user interface asks for `size()` of every visible folder, the lower levels are added up again and again. Caching the sum in each composite helps, but every change must then clear the caches **up to the root**, and for that you need parent links or immutable nodes. Immutable trees compute the value once in the constructor.',
        'The recursion depth equals the tree’s depth, not its size. Real file systems or UI trees rarely exceed a few dozen levels. A parser fed with ten thousand nested brackets does, and the default stack of 512 KB to 1 MB is then not enough. For input from outside, limit the depth, as Jackson does with 500 levels, or use an explicit `ArrayDeque`.'],
      c: ['warn', 'Depth from outside input must be limited: deep nesting is a known denial-of-service trick.'], on: ['node'], note: 'record Folder(String name, List<Entry> entries, long size) { … size computed once in the constructor }', m: ['n', 'limit it', '0'] },
    { tag: 'CASE', n: 'JDK', h: 'Composites in the JDK',
      p: ['`java.awt.Container` extends `Component` and contains components: the example from the GoF era. `container.paint(g)` draws the container and all children, and every Swing window is such a tree. `java.nio.file` treats files and directories as `Path` and leaves the recursion to `Files.walk` and `Files.walkFileTree`.',
        'Less obvious ones: `new SequenceInputStream(a, b)` is an `InputStream` made of streams. `CompletableFuture.allOf(f1, f2)` is a future composed of futures. `predicate.and(other)` returns a `Predicate` that contains two. The last shows how close functional composition comes to the pattern: two conditions joined are again a condition, to any depth.'],
      c: ['key', '`p.and(q)` is a composite: the combination of predicates is again a predicate.'], on: ['comp', 'node'], note: 'Predicate<User> rule = adult.and(active.or(admin)).negate();', m: ['5', '3', '0'] },
    { tag: 'BRIDGE', n: 'Spring', h: 'Composites in Spring, and in your rules',
      p: ['Spring uses the name openly: `CompositeCacheManager` asks several cache managers in turn, `CompositeHealthContributor` groups health indicators, `WebMvcConfigurerComposite` calls all configurers. The pattern’s benefit is plain: the framework depends on **one** `CacheManager`, and it does not matter that ten stand behind it.',
        'In business code the best use is **rules**. `interface Rule { boolean test(Order o); }` with `all(rules…)`, `any(rules…)` and `not(rule)` lets you build “(VIP or total over 100) and not blocked” from tested parts. Add an `explain()` that follows the same structure, and the tree describes itself in the error message. This is also the Specification pattern used with Spring Data.'],
      c: ['tip', 'One implementation that forwards to many hides “how many?” from every caller.'], on: ['client', 'comp', 'node'], note: 'Rule r = all(any(vip, totalOver(100)), not(blocked));   r.explain() → ((vip or total>100) and not blocked)', m: ['6', '3', '0'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'When uniform treatment hides too much',
      p: ['The interface has to suit both leaf and composite, and that pulls towards the **lowest common denominator** or towards methods that half of the nodes cannot fulfil. If clients keep asking `if (e instanceof Folder)`, the uniform treatment does not match their needs. The type system cannot express constraints such as “a page contains only sections” either; you need checks, or separate types for each level.',
        'For a hierarchy with a **fixed** number of levels, order → lines → discounts, ordinary classes with specific fields are better. Composite is for nesting of unknown depth. And do not confuse it with Decorator: that one also contains a component, but exactly **one**, and it adds behaviour rather than combining results.'],
      table: [['Pattern', 'Children', 'Purpose'], ['Composite', 'many', 'part-whole trees, combine results'], ['Decorator', 'exactly one', 'add behaviour'], ['Chain of Responsibility', 'one successor', 'find who handles a request'], ['Iterator', '—', 'walk a composite'], ['Visitor', '—', 'add operations to a composite']],
      c: ['key', 'Unknown depth: Composite. Fixed levels: ordinary classes.'], on: ['comp'], bad: ['client'], note: 'Order { List<Line> lines }   // two fixed levels: no Composite needed', m: ['n', 'unknown', '0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'What interviewers build on this pattern',
      p: ['Composite is the core of many design tasks: file system, organisation chart, menu, comment thread, expression evaluator. Show the interface, the leaf, the composite with a stream, and a `main` with three levels. Then name the follow-ups before they come: cycles, mutability, traversal order, and thread safety through immutable nodes.',
        'Two coding questions come often. *Add a search by several criteria*: return a list from each child and join them, or filter `walk()`. *Compute the salary total of a department*: like `size()`, but a manager has a salary **and** reports, so the composite adds a value of its own. Many candidates forget that value.'],
      c: ['warn', 'In an org chart the inner nodes carry a value too: add your own salary to the sum of your reports.'], on: ['comp', 'leaf', 'node'], note: 'double cost() { return salary + reports.stream().mapToDouble(Employee::cost).sum(); }', m: ['n', '3', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Composite: the rules to remember',
      p: ['One interface, a leaf that does the work and a composite that forwards to its children and combines. Keep `add` on the composite or make the tree immutable. Prevent cycles, think about the empty composite, choose the traversal order on purpose, and limit the depth of input from outside.',
        'With Java 21 decide between methods in the nodes and a sealed hierarchy with `switch`, depending on what grows: kinds of nodes or operations. Offer `walk()` and keep the interface small.'],
      table: [['Question', 'Answer'], ['Intent', 'treat part and whole uniformly'], ['Core line', '`class Folder implements Entry { List<Entry> … }`'], ['`add`', 'on the composite only (safe)'], ['Empty composite', 'neutral element: 0, `true`, empty'], ['Cycle', 'check in `add`, or immutable nodes'], ['Closed set of nodes', 'sealed + records + `switch`'], ['JDK', '`Container`, `Predicate.and`, `SequenceInputStream`']],
      c: ['key', 'A group of things that is itself such a thing: that is a composite.'], on: ['client', 'comp', 'leaf', 'node'], note: 'interface Entry { String name(); long size(); Stream<Entry> walk(); }', m: ['n', 'any', '0'] },
  ],
  code: { title: 'JAVA', name: 'FileTree.java', note: 'Leaf and composite with sum, walk, printing and a cycle check.', src: `import java.util.*;
import java.util.stream.*;

interface Entry {                                     // component
    String name();
    long size();
    Stream<Entry> walk();
}

record FileEntry(String name, long size) implements Entry {   // leaf
    public Stream<Entry> walk() { return Stream.of(this); }
}

final class Folder implements Entry {                 // composite
    private final String name;
    private final List<Entry> entries = new ArrayList<>();
    Folder(String name) { this.name = name; }

    Folder add(Entry e) {                             // only the composite has children
        if (e.walk().anyMatch(x -> x == this)) throw new IllegalArgumentException("cycle: " + e.name() + " contains " + name);
        entries.add(e);
        return this;
    }
    List<Entry> entries() { return List.copyOf(entries); }

    public String name() { return name; }
    public long size() { return entries.stream().mapToLong(Entry::size).sum(); }
    public Stream<Entry> walk() {                     // pre-order
        return Stream.concat(Stream.of(this), entries.stream().flatMap(Entry::walk));
    }
}

public class FileTree {
    static void print(Entry e, String indent) {
        System.out.println(indent + e.name() + " " + e.size());
        if (e instanceof Folder f) f.entries().forEach(c -> print(c, indent + "  "));
    }

    public static void main(String[] args) {
        Folder util = new Folder("util").add(new FileEntry("A.java", 30)).add(new FileEntry("B.java", 50));
        Folder src = new Folder("src").add(new FileEntry("Main.java", 120)).add(util).add(new Folder("empty"));
        print(src, "");

        System.out.println("nodes: " + src.walk().count());
        System.out.println("largest: " + src.walk().filter(e -> e instanceof FileEntry)
            .max(Comparator.comparingLong(Entry::size)).map(Entry::name).orElse("-"));
        System.out.println(src.walk().map(Entry::name).collect(Collectors.joining(" ")));
        try {
            util.add(src);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}`, out: `src 200
  Main.java 120
  util 80
    A.java 30
    B.java 50
  empty 0
nodes: 6
largest: Main.java
src Main.java util A.java B.java empty
cycle: src contains util` },
  codes: [{ title: 'JAVA', name: 'Rules.java', note: 'A sealed composite: combinable rules with two operations as switches.', src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

record Order(String customer, int total, boolean vip) {}

sealed interface Rule {
    record Check(String name, Predicate<Order> test) implements Rule {}
    record All(List<Rule> rules) implements Rule {}
    record Any(List<Rule> rules) implements Rule {}
    record Not(Rule rule) implements Rule {}

    static Rule all(Rule... r) { return new All(List.of(r)); }
    static Rule any(Rule... r) { return new Any(List.of(r)); }

    static boolean test(Rule rule, Order o) {             // operation 1
        return switch (rule) {
            case Check c -> c.test().test(o);
            case All(var rs) -> rs.stream().allMatch(r -> test(r, o));
            case Any(var rs) -> rs.stream().anyMatch(r -> test(r, o));
            case Not(var r) -> !test(r, o);
        };
    }

    static String explain(Rule rule) {                    // operation 2: no node was changed
        return switch (rule) {
            case Check c -> c.name();
            case All(var rs) -> rs.stream().map(Rule::explain).collect(Collectors.joining(" and ", "(", ")"));
            case Any(var rs) -> rs.stream().map(Rule::explain).collect(Collectors.joining(" or ", "(", ")"));
            case Not(var r) -> "not " + explain(r);
        };
    }
}

public class Rules {
    public static void main(String[] args) {
        Rule vip = new Rule.Check("vip", Order::vip);
        Rule big = new Rule.Check("total>100", o -> o.total() > 100);
        Rule blocked = new Rule.Check("blocked", o -> o.customer().equals("eve"));
        Rule freeShipping = Rule.all(Rule.any(vip, big), new Rule.Not(blocked));

        System.out.println(Rule.explain(freeShipping));
        for (Order o : List.of(new Order("ann", 20, true), new Order("bob", 20, false), new Order("eve", 500, true))) {
            System.out.println(o.customer() + " " + Rule.test(freeShipping, o));
        }
        System.out.println("empty all: " + Rule.test(Rule.all(), null) + ", empty any: " + Rule.test(Rule.any(), null));
    }
}`, out: `((vip or total>100) and not blocked)
ann true
bob false
eve false
empty all: true, empty any: false` }],
  quiz: [['What must the composite’s child list contain?', ['Leaves', 'Components', 'Clients'], 1, 'Only then can composites be nested to any depth.'],
    ['Where should `add(child)` be declared in a type-safe design?', ['In the component', 'In the composite only', 'In the leaf'], 1, 'Then leaf.add does not compile.'],
    ['When do sealed types with `switch` beat methods in the nodes?', ['When new operations are added often and node kinds are fixed', 'When plug-ins add node kinds', 'Never'], 0, 'A new operation is one method; a new kind makes the compiler list every switch.']],
  cheat: ['Intent: treat a single object and a tree of objects uniformly.', 'Core: `class Folder implements Entry { List<Entry> entries; }`.', 'Operation = call children + combine; think of the empty composite.', '`add` only on the composite, or immutable with children in the constructor.', 'Cycle check in `add`: child must not contain `this`.', '`walk()` as stream; pre-order prints, post-order deletes.', 'Fixed node kinds: sealed interface + records + exhaustive switch.', 'JDK: `Container`, `Predicate.and`, `SequenceInputStream`, `allOf`.'],
}),
'dp-decorator': lesson({
  min: 21,
  learn: ['State the intent of Decorator and why it beats subclassing for optional features', 'Write a decorator base class and concrete decorators', 'Read a `java.io` stream chain from the inside out', 'Show with an example why the order of decorators matters', 'Build decorators from functions with `andThen`, `compose` and higher-order methods', 'Name the traps: identity, `equals`, self-calls, lost methods and closing'],
  met: ['Features', 'Classes', 'Combinations'],
  boxes: [['client', 'Client', 'user', 'sees the component'], ['outer', 'Outer decorator', 'layers', 'adds behaviour'], ['inner', 'Inner decorator', 'layers', 'adds behaviour'], ['core', 'Real component', 'gear', 'does the work']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WRAPPING', c: ['Logging → Retry → HttpClient'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you add optional features without a class for each combination?',
      p: ['A `PriceService` calls a remote system. One team wants its results cached, another wants retries, a third wants timing logs, and one wants all three. With inheritance you get `CachingPriceService`, `RetryingPriceService`, `CachingRetryingPriceService`, and with three optional features already eight combinations. Boolean switches in one class are no better: every feature gets tangled up with every other.',
        'The **Decorator** pattern makes each feature a small class that implements the **same interface** as the service and holds another object of that interface. It does its bit and forwards the call. Features are combined by wrapping: `new Logging(new Retry(new HttpPrices()))`. Three features are three classes, and the caller picks the combination and the order.'],
      c: ['key', 'A decorator has the same interface as the object it wraps, and adds something around the call.'], bad: ['client'], on: ['core'], note: 'n optional features: 2ⁿ subclasses   ·   n decorators', m: ['3', '8', '8'], hub: [['py', 'dp-decorator'], ['sys', 'structural-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: component, concrete component, decorator',
      p: ['The definition: *attach additional responsibilities to an object dynamically; a flexible alternative to subclassing*. **Component** is the interface, `Prices`. The **concrete component**, `HttpPrices`, does the real work. A **decorator** implements `Prices` **and** has a field of type `Prices`. Both relations are needed: “is a” makes it usable everywhere, “has a” lets it wrap anything, including another decorator.',
        'The type of the field decides about everything. If `Caching` holds a `Prices`, it can wrap a retry, a log or a fake. If it holds an `HttpPrices`, the chain is broken: only one arrangement remains. The client receives a `Prices` and cannot see how many layers it has, which is precisely the goal.'],
      c: ['key', 'Field type = interface. `private final Prices inner;` is what makes stacking possible.'], on: ['outer', 'inner', 'core'], f: [['client', 'outer', 'good', 'price()'], ['outer', 'inner', 'good', 'inner'], ['inner', 'core', 'good', 'inner']], note: 'record Logging(Prices inner) implements Prices { public int price(String id) { … inner.price(id) … } }', m: ['3', '1 + 3', '8'] },
    { tag: 'SOLUTION', n: 'The code', h: 'Before, after, instead of: what a decorator may do',
      p: ['A decorator can act at four points. **Before** the call: check or change the arguments. **After** it: change or record the result. **Around** it: measure time, open and close a transaction. **Instead** of it: return a cached value and not call `inner` at all, or call it several times, as a retry does. All of it happens without a change in the wrapped class.',
        'A cache decorator shows the shape: `private final Map<String, Integer> cache = new HashMap<>(); public int price(String id) { return cache.computeIfAbsent(id, inner::price); }`. Two lines of logic, one responsibility, testable with a lambda as inner object. That is the single responsibility principle in its most concrete form.'],
      c: ['tip', 'One decorator, one concern: if its name needs an “And”, split it.'], on: ['outer', 'core'], o: { mem: { c: ['1st price("tea") → cache miss → inner.price → 3', '2nd price("tea") → cache hit → 3, inner not called'], hl: [1] } }, note: 'public int price(String id) { return cache.computeIfAbsent(id, inner::price); }', m: ['3', '1 + 3', '8'] },
    { tag: 'PROBLEM', n: 'Order', h: 'The order of the layers changes the behaviour',
      p: ['Take `Retry` and `Timing`. `new Timing(new Retry(http))` measures the **total** time including all attempts. `new Retry(new Timing(http))` logs each attempt on its own. Both are sensible, but they answer different questions. With `Caching` it becomes serious: a cache **outside** a permission check returns a stored result to a user who may not see it.',
        'Read a chain from the outside in for the call and from the inside out for the result. Think of each new layer as “what should it see?”. A usual order is: logging and metrics on the outside, then security, then cache, then retry, then the real client. Write the assembly in **one** factory method with a comment, and test the arrangement, because the compiler accepts every order.'],
      c: ['warn', 'A cache around an authorisation check lets one user’s result reach another.'], bad: ['outer'], on: ['inner'], o: { mem: { c: ['Caching(Security(core))  → 2nd caller gets cached data without a check  ✗', 'Security(Caching(core))  → every caller is checked first               ✓'], hl: [0] } }, note: 'price = ((10 − 2) × 1.2) = 9.6   ≠   (10 × 1.2) − 2 = 10.0', m: ['2', '1 + 2', '2 orders'] },
    { tag: 'CASE', n: 'java.io', h: '`java.io`: the decorator family in the JDK',
      p: ['`new BufferedReader(new InputStreamReader(new GZIPInputStream(new FileInputStream(f)), UTF_8))` is a stack of layers. `FileInputStream` is the concrete component, which reads bytes. `GZIPInputStream` decompresses, and `BufferedReader` adds a buffer and `readLine()`. `FilterInputStream` is the decorator base class: it holds an `InputStream in` and forwards every method.',
        'One layer in it is **no** decorator: `InputStreamReader` changes the interface from bytes to characters, so it is an adapter. That is a classic interview question. The buffer pays off because each unbuffered `read()` of a file is a system call; `BufferedInputStream` fetches 8192 bytes at a time. Closing the outermost stream closes all inner ones, which is why one variable in try-with-resources is usually enough.'],
      c: ['key', '`BufferedReader` decorates a `Reader`; `InputStreamReader` adapts bytes to a `Reader`.'], on: ['outer', 'inner', 'core'], f: [['outer', 'inner', 'good', 'read()'], ['inner', 'core', 'good', 'read()']], note: 'FilterInputStream { protected volatile InputStream in; public int read() throws IOException { return in.read(); } }', m: ['3', '4', 'many'] },
    { tag: 'CONCEPT', n: 'Base class', h: 'A forwarding base class for wide interfaces',
      p: ['If the interface has one method, a decorator is a record. If it has twenty-five, like `List`, every decorator would repeat twenty-four forwarding methods. Write them **once** in an abstract class: `abstract class ForwardingPrices implements Prices { protected final Prices inner; … }`. Concrete decorators extend it and override only what they change.',
        'Effective Java, item 18, uses this to show why composition beats inheritance. An `InstrumentedSet extends HashSet` that counts in `add` and `addAll` counts every element **twice**, because `HashSet.addAll` calls `add` internally. An `InstrumentedSet` that **wraps** a `Set` counts correctly, since the inner set’s calls to itself do not pass through the wrapper. Guava offers `ForwardingList`, `ForwardingMap` and others ready-made.'],
      c: ['tip', 'Inheriting to add behaviour depends on the parent’s internal calls; wrapping does not.'], on: ['outer', 'core'], o: { mem: { c: ['extends HashSet: addAll(3) → count += 3, then add ×3 → count = 6', 'wraps Set:       addAll(3) → count += 3                 → count = 3'], hl: [1] } }, note: 'class CountingSet<E> extends ForwardingSet<E> { @Override public boolean addAll(Collection<? extends E> c) { count += c.size(); return super.addAll(c); } }', m: ['1', '2', 'any Set'] },
    { tag: 'CONCEPT', n: 'With functions', h: 'With lambdas, a decorator is a function that returns a function',
      p: ['For functional interfaces no classes are needed: `static <T, R> Function<T, R> logged(Function<T, R> f) { return x -> { R r = f.apply(x); System.out.println(x + " → " + r); return r; }; }`. `logged(cached(prices::lookup))` reads like the class version. `static <T, R> Function<T, R> cached(Function<T, R> f)` keeps the map in its closure.',
        'The JDK offers `andThen` and `compose` for simple before-and-after steps. A list of decorators can be applied by reduction: `decorators.stream().reduce(UnaryOperator.identity(), …)`. Beware of the order there, as the first in the list becomes either the innermost or the outermost layer. Write a test with two visible layers before you trust it.'],
      c: ['key', '`UnaryOperator<Prices>` is the type of a decorator: takes a service, returns a service.'], on: ['outer', 'inner'], v: 'Java 8', note: 'Function<String, Integer> f = logged(cached(prices::lookup));   ·   f.andThen(x -> x * 2)', m: ['2', '0 classes', 'any'] },
    { tag: 'CASE', n: 'Collections', h: 'Decorators in the collections framework',
      p: ['`Collections.unmodifiableList(l)`, `synchronizedMap(m)` and `checkedList(l, String.class)` wrap a collection and keep its interface. They are **views**: a change of the original list is visible through the unmodifiable wrapper. That differs from `List.copyOf(l)`, which takes a snapshot. The wrapper forbids changes through itself, not changes as such.',
        '`synchronizedList` shows a limit of the pattern: it locks each single call, but iteration consists of many calls. So the caller has to write `synchronized (list) { for (…) }`, as the documentation demands. A decorator can only protect what goes through one of its methods. Compound actions belong in the component’s own interface, as `ConcurrentHashMap.computeIfAbsent` shows.'],
      c: ['warn', '`unmodifiableList` is a read-only view, not an immutable list.'], on: ['outer', 'core'], o: { mem: { c: ['src = [a]', 'ro = Collections.unmodifiableList(src)', 'src.add("b") → ro = [a, b]   ·   ro.add("c") → UnsupportedOperationException'], hl: [2] } }, note: 'List<String> ro = Collections.unmodifiableList(src); src.add("b"); ro.size() → 2', m: ['3', 'JDK', 'any'] },
    { tag: 'PROBLEM', n: 'Traps', h: 'Identity, `equals`, self-calls and lost methods',
      p: ['A wrapped object is **another object**: `decorated == original` is false, and `equals` is too unless forwarded. Whoever registers the wrapper as a listener and tries to remove the original gets no error and no effect. **Self-calls** bypass the decorator: if `HttpPrices.total()` calls `this.price()`, the cache around it does not see that call. The same effect is behind the well-known `@Transactional` trap in Spring.',
        '**Additional methods** of the concrete class disappear: through a `Prices` reference nobody can call `httpPrices.reconnect()`. And if the interface gets a new `default` method, a decorator that does not override it uses the default and not the inner object’s optimised version, silently. A forwarding base class must therefore forward default methods as well.'],
      c: ['warn', 'Calls that an object makes to itself never pass through its decorators.'], bad: ['core'], f: [['core', 'core', 'bad', 'this.price()']], note: 'int total(List<String> ids) { … this.price(id) … }   // not cached, not logged', m: ['1', '2', '—'] },
    { tag: 'BRIDGE', n: 'Spring', h: 'Decorators in Spring: wrappers, `@Primary`, and AOP',
      p: ['Servlet wrappers are decorators: `ContentCachingRequestWrapper` keeps the body so that it can be read twice, and security filters pass on their own wrapped request. `TransactionAwareDataSourceProxy` and `LazyConnectionDataSourceProxy` extend `DelegatingDataSource`, a forwarding base class for `DataSource`. By name they are proxies, by structure both patterns look the same.',
        'For your own service, declare two beans of the interface: the real one with a qualifier, and the decorator marked `@Primary`, which gets the real one injected. All other classes receive the decorated version. For concerns that repeat over **many** interfaces, such as `@Transactional` or `@Cacheable`, writing decorators by hand is tedious; AOP generates such wrappers at run time as proxies.'],
      c: ['tip', 'One interface: write a decorator. The same concern on fifty: use AOP.'], on: ['outer', 'core'], note: '@Bean @Primary Prices prices(@Qualifier("http") Prices http) { return new Logging(new Caching(http)); }', m: ['2', '1 + 2', 'by config'] },
    { tag: 'TRADE-OFF', n: 'Vs Proxy', h: 'Decorator, Proxy, Adapter, Chain: how to tell them apart',
      p: ['**Proxy** has the same class diagram. The difference lies in intent and control: a decorator adds a feature, the client chooses it and can stack several. A proxy controls access to one object; it often creates or finds this object itself, and the client does not know about it. **Adapter** changes the interface. **Composite** holds many and combines them.',
        '**Chain of Responsibility** also links objects, but a handler may *end* the chain, and one of them usually answers the request. Decorators normally all take part. In real code the borders blur: a cache wrapper that skips the inner call has something of a proxy. State the intent, and the name takes second place.'],
      table: [['Pattern', 'Interface', 'Inner object', 'Typical'], ['Decorator', 'same', 'given by the client', 'buffer, log, retry'], ['Proxy', 'same', 'often created by the proxy', 'lazy, remote, transaction'], ['Adapter', 'different', 'given', 'vendor SDK'], ['Composite', 'same', 'many', 'tree']],
      c: ['key', 'Decorator adds, Proxy controls, Adapter translates.'], on: ['outer'], note: 'new Logging(service)  → Decorator   ·   @Transactional → Proxy', m: ['1', '2', '—'] },
    { tag: 'TRADE-OFF', n: 'Costs', h: 'What layers cost, and when a subclass is fine',
      p: ['Each layer is a small object and one more virtual call. Next to a database call that does not count, and the JIT inlines short chains. The real cost is in **reading and debugging**: stack traces grow, you cannot see from the declared type what is active, and a bug may sit in the order. Give decorators a `toString()` that includes the inner one, and the log shows `Logging(Retry(Http))`.',
        'If a feature is always needed, put it into the class. If it needs knowledge of the internals, a decorator cannot do it from the outside. And if the interface is wide while the feature touches one method, consider a hook or a strategy inside the class. Decorator is right for optional, stackable concerns at a narrow interface.'],
      c: ['tip', 'Print the chain: `toString() → "Logging(" + inner + ")"` saves an hour of debugging.'], on: ['outer', 'inner', 'core'], note: 'Logging(Retry(Caching(HttpPrices[https://…])))', m: ['n', '1 + n', '2ⁿ'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The coffee example, and a better one',
      p: ['Books use coffee: `new Milk(new Sugar(new Espresso()))` with `cost()` and `description()`. You should be able to write it in five minutes: interface, base drink, abstract `Extra` with an inner drink, two extras. Afterwards offer a real example, such as retry around an HTTP client, since it shows order, failure handling and testing.',
        'Common questions: *Why not subclasses?* 2ⁿ combinations, fixed at compile time. *Where in the JDK?* `java.io`, `Collections.unmodifiableList`. *Difference from Proxy?* Intent and who controls the inner object. *Does the order matter?* Yes, give the cache and security example. *How do you remove a decorator at run time?* You do not; build a new chain.'],
      c: ['key', 'Answer “why not inheritance?” with the number of combinations and with the double-counting `HashSet`.'], on: ['outer', 'inner', 'core'], note: 'Drink d = new Milk(new Sugar(new Espresso()));  d.cost() → 0.5 + 0.2 + 2.0', m: ['n', '1 + n', '2ⁿ'] },
    { tag: 'RECAP', n: 'Rules', h: 'Decorator: the rules to remember',
      p: ['Same interface, one inner object of the interface type, one concern per class. Assemble the chain in one place, document its order, and test it. Use a forwarding base class for wide interfaces and functions for narrow ones.',
        'Keep the traps in mind: another identity, self-calls bypass the wrapper, extra methods are hidden, default methods must be forwarded. When the same concern spreads over many types, change from hand-written decorators to AOP proxies.'],
      table: [['Question', 'Answer'], ['Intent', 'add responsibilities to an object, stackable'], ['Structure', 'is-a + has-a of the same interface'], ['Combinations', 'n classes instead of 2ⁿ'], ['Order', 'matters: security outside cache'], ['JDK', '`FilterInputStream`, `Collections.unmodifiable…`'], ['Not a decorator', '`InputStreamReader` (adapter)'], ['Functional form', '`UnaryOperator<Service>`']],
      c: ['key', 'Wrap, do one thing, forward.'], on: ['client', 'outer', 'inner', 'core'], note: 'record Logging(Prices inner) implements Prices { … }', m: ['n', '1 + n', '2ⁿ'] },
  ],
  code: { title: 'JAVA', name: 'PriceChain.java', note: 'Cache, retry and logging as decorators; the order changes what the log shows.', src: `import java.util.*;
import java.util.function.*;

interface Prices { int price(String id); }

class RemotePrices implements Prices {                      // concrete component, fails now and then
    int calls;
    public int price(String id) {
        if (++calls % 2 == 1) throw new IllegalStateException("timeout");
        return id.length() * 10;
    }
    public String toString() { return "Remote"; }
}

record Logging(Prices inner, List<String> log) implements Prices {
    public int price(String id) {
        try {
            int p = inner.price(id);
            log.add(id + "=" + p);
            return p;
        } catch (RuntimeException e) {
            log.add(id + " failed: " + e.getMessage());
            throw e;
        }
    }
    public String toString() { return "Logging(" + inner + ")"; }
}

record Retry(Prices inner, int times) implements Prices {
    public int price(String id) {
        for (int i = 1; ; i++) {
            try { return inner.price(id); }
            catch (IllegalStateException e) { if (i == times) throw e; }
        }
    }
    public String toString() { return "Retry(" + inner + ")"; }
}

class Caching implements Prices {
    private final Prices inner;
    private final Map<String, Integer> cache = new HashMap<>();
    Caching(Prices inner) { this.inner = inner; }
    public int price(String id) { return cache.computeIfAbsent(id, inner::price); }
    public String toString() { return "Caching(" + inner + ")"; }
}

public class PriceChain {
    static void run(String title, BiFunction<Prices, List<String>, Prices> assemble) {
        RemotePrices remote = new RemotePrices();
        List<String> log = new ArrayList<>();
        Prices p = assemble.apply(remote, log);
        int sum = p.price("tea") + p.price("tea");
        System.out.println(title + ": " + p);
        System.out.println("  sum " + sum + ", remote calls " + remote.calls + ", log " + log);
    }

    public static void main(String[] args) {
        run("log outside", (r, log) -> new Logging(new Caching(new Retry(r, 3)), log));
        run("log inside ", (r, log) -> new Caching(new Retry(new Logging(r, log), 3)));
        run("no cache   ", (r, log) -> new Retry(new Logging(r, log), 3));
    }
}`, out: `log outside: Logging(Caching(Retry(Remote)))
  sum 60, remote calls 2, log [tea=30, tea=30]
log inside : Caching(Retry(Logging(Remote)))
  sum 60, remote calls 2, log [tea failed: timeout, tea=30]
no cache   : Retry(Logging(Remote))
  sum 60, remote calls 4, log [tea failed: timeout, tea=30, tea failed: timeout, tea=30]` },
  codes: [{ title: 'JAVA', name: 'Wrappers.java', note: 'Functional decorators, the double-counting subclass, and a FilterReader of your own.', src: `import java.io.*;
import java.util.*;
import java.util.function.*;

class CountingByInheritance<E> extends HashSet<E> {
    int count;
    @Override public boolean add(E e) { count++; return super.add(e); }
    @Override public boolean addAll(Collection<? extends E> c) { count += c.size(); return super.addAll(c); }
}

class CountingByWrapping<E> extends AbstractSet<E> {        // forwards to any Set
    private final Set<E> inner;
    int count;
    CountingByWrapping(Set<E> inner) { this.inner = inner; }
    @Override public boolean add(E e) { count++; return inner.add(e); }
    @Override public boolean addAll(Collection<? extends E> c) { count += c.size(); return inner.addAll(c); }
    @Override public Iterator<E> iterator() { return inner.iterator(); }
    @Override public int size() { return inner.size(); }
}

class UpperReader extends FilterReader {                    // a java.io decorator
    UpperReader(Reader in) { super(in); }
    @Override public int read() throws IOException {
        int c = in.read();
        return c == -1 ? -1 : Character.toUpperCase(c);
    }
    @Override public int read(char[] buf, int off, int len) throws IOException {
        int n = in.read(buf, off, len);
        for (int i = off; i < off + n; i++) buf[i] = Character.toUpperCase(buf[i]);
        return n;
    }
}

public class Wrappers {
    static <T, R> Function<T, R> cached(Function<T, R> f) {
        Map<T, R> cache = new HashMap<>();
        return x -> cache.computeIfAbsent(x, f);
    }
    static <T, R> Function<T, R> traced(String name, Function<T, R> f) {
        return x -> {
            R r = f.apply(x);
            System.out.println(name + "(" + x + ") = " + r);
            return r;
        };
    }

    public static void main(String[] args) throws IOException {
        Function<Integer, Integer> square = cached(traced("square", x -> x * x));
        System.out.println(square.apply(7) + square.apply(7));   // traced once

        var a = new CountingByInheritance<String>();
        a.addAll(List.of("x", "y", "z"));
        var b = new CountingByWrapping<String>(new TreeSet<>());
        b.addAll(List.of("x", "y", "z"));
        System.out.println("inheritance counts " + a.count + ", wrapping counts " + b.count);

        try (BufferedReader r = new BufferedReader(new UpperReader(new StringReader("one\\ntwo")))) {
            System.out.println(r.readLine() + " " + r.readLine() + " " + r.readLine());
        }

        List<String> src = new ArrayList<>(List.of("a"));
        List<String> view = Collections.unmodifiableList(src), copy = List.copyOf(src);
        src.add("b");
        System.out.println("view " + view + ", copy " + copy);
    }
}`, out: `square(7) = 49
98
inheritance counts 6, wrapping counts 3
ONE TWO null
view [a, b], copy [a]` }],
  quiz: [['Which two relations does a decorator have to the component interface?', ['It implements it and holds an object of it', 'It extends it twice', 'It only holds it'], 0, 'Is-a makes it usable, has-a makes it stackable.'],
    ['Which class in this chain is not a decorator? `BufferedReader(InputStreamReader(GZIPInputStream(FileInputStream)))`', ['`BufferedReader`', '`InputStreamReader`', '`GZIPInputStream`'], 1, 'It changes the interface from bytes to characters: an adapter. FileInputStream is the component.'],
    ['Where does a permission check belong relative to a cache?', ['Inside the cache', 'Outside the cache', 'It does not matter'], 1, 'Otherwise cached results are returned without a check.']],
  cheat: ['Intent: add responsibilities to an object dynamically, stackable.', '`record Logging(Prices inner) implements Prices`: is-a + has-a.', 'n features = n classes, not 2ⁿ subclasses.', 'Order matters; assemble in one place and test it.', 'Wide interface: forwarding base class (forward `default` methods too).', 'Functional: `UnaryOperator<Service>`, `andThen`, `compose`.', 'JDK: `FilterInputStream` family, `Collections.unmodifiable/synchronized/checked…`.', 'Traps: `==`, self-calls, hidden extra methods.'],
}),
'dp-facade': lesson({
  min: 19,
  learn: ['State the intent of Facade and the coupling it removes', 'Design a facade around use cases instead of mirroring the subsystem', 'Handle order, errors and compensation inside the facade', 'Enforce the boundary with package-private classes, modules and tests', 'Recognise facades in the JDK and Spring', 'Avoid the god facade and tell Facade from Adapter, Mediator and API gateway'],
  met: ['Classes the client knows', 'Calls per use case', 'Dependencies'],
  boxes: [['client', 'Clients', 'user', 'one call'], ['fac', 'Facade', 'shield', 'use-case methods'], ['subA', 'Stock, Payment', 'gear', 'subsystem'], ['subB', 'Shipping, Mail', 'gear', 'subsystem']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO KNOWS WHOM', c: ['3 clients × 4 classes = 12 dependencies'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How many classes must a caller know to place an order?',
      p: ['To place an order, the web controller reserves stock, charges the card, creates a shipment and sends a mail. That is four services, in a fixed order, with a rule for what happens if the payment fails. The mobile API needs the same, and so does the nightly import. Each of the three copies the sequence, and the import forgets to release the stock after a declined card.',
        'A **Facade** gives the subsystem one front door: `orders.place(cart, card)`. Behind it stands the sequence with its rules, once. The clients know one class and one method. The four services remain, unchanged, for the cases that really need them. It is the simplest pattern in the book and, in business applications, probably the most used, usually under the name “service”.'],
      c: ['key', 'A facade offers one simple entry point for a group of classes that work together.'], bad: ['client'], on: ['subA', 'subB'], f: [['client', 'subA', 'bad', 'reserve, charge'], ['client', 'subB', 'bad', 'ship, mail']], note: 'stock.reserve(…); payment.charge(…); shipping.create(…); mail.send(…);   // × 3 clients', m: ['4', '4', '12'], hub: [['py', 'dp-facade'], ['sys', 'structural-patterns']] },
    { tag: 'THEORY', n: 'Intent', h: 'Theory: a higher-level interface that makes a subsystem easier to use',
      p: ['The definition: *provide a unified interface to a set of interfaces in a subsystem; a higher-level interface that makes the subsystem easier to use*. There are only two roles, **facade** and **subsystem classes**. The facade knows which class is responsible for what and delegates. The subsystem does the work and does **not know** the facade: the dependency goes in one direction.',
        'The effect can be counted. Three clients that each use four classes have twelve dependencies. With a facade in between, there are three plus four. When the payment service changes its signature, one class changes and not three. This is the Law of Demeter, “talk only to your immediate friends”, applied to a whole package.'],
      c: ['key', 'M × N dependencies become M + N, and all of them point towards the subsystem.'], on: ['fac', 'subA', 'subB'], f: [['client', 'fac', 'good', 'place()'], ['fac', 'subA', 'good', ''], ['fac', 'subB', 'good', '']], o: { mem: { c: ['before: 3 clients × 4 classes = 12', 'after:  3 clients + 4 classes = 7'], hl: [1] } }, note: 'class OrderFacade { OrderFacade(Stock s, Payment p, Shipping sh, Mail m) { … } Receipt place(Cart c, Card k) { … } }', m: ['1', '1', '7'] },
    { tag: 'SOLUTION', n: 'In Java', h: 'The code: constructor injection and one method per use case',
      p: ['The facade is an ordinary class. It receives the subsystem’s classes in its constructor and has methods that correspond to **use cases**: `place`, `cancel`, `reorder`. A method reads like a recipe: check the cart, reserve, charge, ship, notify, return a `Receipt`. No business calculation is needed in it; that remains in the subsystem or the domain objects.',
        'Do not write `new StockService()` inside it. Then nobody could test the facade without a warehouse. Pass in interfaces, and a unit test checks the sequence with four small fakes. For the return value, choose a type of its own, such as the record `Receipt(String orderId, String trackingNo)`, instead of returning internal objects of the subsystem, or the classes you wanted to hide leak out again.'],
      c: ['tip', 'Methods named after use cases, not after subsystem classes: `place`, not `reserveAndChargeAndShip`.'], on: ['fac'], note: 'Receipt place(Cart cart, Card card) { stock.reserve(cart); String pay = payment.charge(card, cart.total()); … }', m: ['1', '1', '7'] },
    { tag: 'CONCEPT', n: 'Errors', h: 'The facade owns the order and the way back',
      p: ['The most valuable part of a facade is often what happens on **failure**. If the card is declined, the reserved stock must be released. If shipping fails, the payment must be refunded. With three clients, one of them will forget it. In the facade it is written once: `try { payment.charge(…); } catch (PaymentDeclined e) { stock.release(id); throw e; }`.',
        'With several steps, keep a stack of undo actions: after each success, push the opposite action, and on an exception, run them in reverse order. That is a **saga** in miniature. If all steps use the same database, a transaction does the job, and `@Transactional` on the facade’s method marks the boundary. For remote systems no transaction helps, and compensation is the only way.'],
      c: ['key', 'One use case, one method, one place for the compensation.'], on: ['fac', 'subA'], bad: ['subB'], o: { mem: { c: ['reserve ✓  → push release', 'charge  ✓  → push refund', 'ship    ✗  → refund, then release, then throw'], hl: [2] } }, note: 'Deque<Runnable> undo = new ArrayDeque<>();  …  catch (RuntimeException e) { undo.forEach(Runnable::run); throw e; }', m: ['1', '1', '7'], hub: [['sys', 'sagas-outbox']] },
    { tag: 'CONCEPT', n: 'Not a wall', h: 'A facade simplifies; it does not have to lock the door',
      p: ['In the original definition the facade does **not** forbid direct use. Most clients take the simple way, and the few with special needs may use the subsystem’s classes. `java.nio.file.Files` is an example: `Files.readString(path)` is enough for nearly everybody, but channels and buffers remain public for those who need them.',
        'In a business application you often want the opposite: nobody should charge a card without going through the rules. Then the facade becomes the **only** entrance, and you should let the compiler guard it, since a comment will not. The decision belongs in the documentation of the package: “convenience” or “gate”. The two lead to different designs.'],
      c: ['warn', 'Decide whether the facade is a convenience or the only gate, and enforce the second in code.'], on: ['client', 'fac'], f: [['client', 'fac', 'good', 'usual'], ['client', 'subA', 'good', 'special case']], note: 'Files.readString(p)   ·   FileChannel.open(p, READ).map(…)   // both allowed', m: ['1 or 5', '1', '7'] },
    { tag: 'SOLUTION', n: 'Enforce it', h: 'Package-private, modules and architecture tests',
      p: ['The cheapest tool is the default access level. Put facade and subsystem in one package, `shop.order`, make only `OrderFacade` and its result types `public`, and leave the rest **package-private**. Other packages cannot even name `StockService`. For larger subsystems with subpackages this is not enough, because package-private does not reach into subpackages.',
        'The next step is a Java module: `exports shop.order.api;` in `module-info.java` exposes one package, and all others stay hidden, even from reflection. In Spring applications, **Spring Modulith** checks the same rule in a test: `ApplicationModules.of(Shop.class).verify()` fails if a module uses another’s internal package. ArchUnit lets you write such rules yourself.'],
      c: ['tip', 'Public facade, package-private subsystem: the compiler then guards the boundary for free.'], on: ['fac'], dim: ['subA', 'subB'], v: 'Java 9: modules', note: 'module shop.order { exports shop.order.api; }   // shop.order.internal is invisible outside', m: ['1', '1', '7'] },
    { tag: 'CASE', n: 'JDK', h: 'Facades in the JDK',
      p: ['`Files.readAllLines`, `Files.copy` and `Files.walk` hide channels, decoders and provider lookups. `Executors.newFixedThreadPool(4)` hides the seven-argument constructor of `ThreadPoolExecutor`. `HttpClient.send` coordinates connection pool, TLS, HTTP/2 frames and timeouts. `URL.openStream()` opens a connection and returns a stream in one call.',
        'SLF4J carries the pattern in its name: *Simple Logging Facade for Java*. Your code sees `Logger`, while behind it Logback with appenders, encoders and filters does the work. `Collectors` and `Collections` are sometimes listed as facades too, but they are rather collections of factory methods. What counts is whether a **subsystem** with cooperating classes is behind it.'],
      c: ['key', '`java.nio.file.Files`: one class with static methods in front of channels, charsets and file system providers.'], on: ['fac', 'subA', 'subB'], note: 'String s = Files.readString(Path.of("a.txt"));   // open channel, size buffer, decode UTF-8, close', m: ['1', '1', 'JDK'] },
    { tag: 'BRIDGE', n: 'Spring', h: 'Spring’s templates and your `@Service` classes',
      p: ['`JdbcTemplate` stands in front of JDBC: obtaining a connection, preparing the statement, binding, iterating, translating exceptions, closing. Fifteen lines become `jdbc.queryForObject(sql, Integer.class)`. `RestClient`, `KafkaTemplate`, `JmsTemplate` and `RedisTemplate` do the same for their fields. (They use the callback form of Template Method inside. The names describe different aspects.)',
        'Your own application services are facades as well: `@Service class OrderService { @Transactional public Receipt place(…) }` stands between controllers and the domain with its repositories. The controller translates HTTP, the service runs the use case, the domain contains the rules. If a controller has six injected repositories, a facade is missing.'],
      c: ['tip', 'A controller with many injected repositories is asking for a facade.'], on: ['client', 'fac'], note: '@RestController OrderController(OrderService orders) { … return orders.place(cart, card); }', m: ['1', '1', '1 + n'] },
    { tag: 'PROBLEM', n: 'God facade', h: 'The god facade: 60 methods and 20 dependencies',
      p: ['A facade is convenient, so it grows. After two years `ShopFacade` has methods for orders, customers, returns and reports. Every change goes through this file, merge conflicts are common, and for a test of `cancel` you must create twenty mocks. The dependencies have been moved, not reduced: now everything depends on the facade and the facade depends on everything.',
        'Split along use cases or business areas: `OrderFacade`, `ReturnFacade`, `ReportFacade`. A good measure is how many dependencies each **method** uses. If two groups of methods share no fields, they are two classes. The second warning sign is business logic: discount rules in the facade mean that the domain model has been drained. The facade coordinates, others decide.'],
      c: ['warn', 'If groups of methods use disjoint sets of fields, the facade is several facades.'], bad: ['fac'], on: ['client'], o: { mem: { c: ['place, cancel    → stock, payment, shipping', 'monthlyReport    → warehouse, pdf', '→ OrderFacade + ReportFacade'], hl: [2] } }, note: 'class ShopFacade { /* 20 fields, 60 methods */ }', m: ['1', '1', '20'] },
    { tag: 'CONCEPT', n: 'Leaks', h: 'Leaky and chatty facades',
      p: ['A facade **leaks** when it passes subsystem types through: it returns a JPA entity with lazy collections, or throws `VendorTimeoutException`. Then the client has to import those packages, and you cannot change them any more. Return records of your own and translate exceptions at the boundary, as an adapter does.',
        'It is too **chatty** if a use case needs five calls in the right order: `begin()`, `addItem()`, `setCard()`, `confirm()`, `finish()`. This only moves the problem. A test: can a new colleague carry out the use case correctly with one method and its Javadoc? If they must know an order, put it inside, or let the types enforce it with a builder.'],
      c: ['key', 'Own types out, one call per use case.'], bad: ['fac'], f: [['fac', 'client', 'bad', 'entity, vendor exception']], note: 'Receipt place(PlaceOrder cmd)   ✓   ·   OrderEntity begin(); void addItem(…); void finish();   ✗', m: ['1 + leaks', '5', '—'] },
    { tag: 'CONCEPT', n: 'Strangler', h: 'Facade as a tool for legacy code',
      p: ['A facade is a good first step when old code has to be replaced. Put it in front of the old module, move all callers to it, and then change what is behind, one method at a time. The callers notice nothing. A switch in the facade can send ten percent of the requests to the new implementation and compare the results. This procedure is known as the **strangler fig**.',
        'The order is important: first the facade without any change in behaviour, secured by tests, and only then the replacement. If you mix both steps, you cannot tell which one caused an error. On the level of systems an API gateway plays this part, with routes instead of methods.'],
      c: ['tip', 'Facade first with unchanged behaviour, replacement second: two small steps instead of one large one.'], on: ['fac', 'subA'], dim: ['subB'], note: 'Price quote(Item i) { return flags.newPricing() ? newPricing.quote(i) : legacy.calcPrice2(i.id(), 1, null); }', m: ['1', '1', '2 versions'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Facade, Adapter, Mediator, Proxy, API gateway',
      p: ['**Adapter** makes one object fit an interface that already exists. A facade invents a new, simpler interface for many. **Mediator** also stands between objects, but there the participants know the mediator and communicate through it in both directions; subsystem classes know nothing of their facade. **Proxy** has the same interface as its subject, a facade never does.',
        'An **API gateway** is the same idea between processes: one address in front of many services, often with authentication and rate limits. It needs more care, since it can fail and adds latency. And a **facade over a single class** is mostly superfluous: improve that class.'],
      table: [['Pattern', 'Interface', 'Objects behind it', 'Do they know it?'], ['Facade', 'new, simpler', 'many', 'no'], ['Adapter', 'existing target', 'one', 'no'], ['Mediator', 'new', 'many colleagues', 'yes'], ['Proxy', 'same as the subject', 'one', 'no']],
      c: ['key', 'One-way knowledge: Facade. Two-way communication: Mediator.'], on: ['fac'], note: 'facade → subsystem   ·   colleague ⇄ mediator ⇄ colleague', m: ['1', '1', 'M + N'], hub: [['rest', 'api-gateway']] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Make a simple pattern interesting',
      p: ['Everyone can explain “one simple interface for many classes”. You stand out with the consequences: where the transaction boundary lies, how compensation works when step three fails, how the compiler guards the boundary, and when a facade must be split. Use an order process or a video converter as an example and write the failure path as well.',
        'Typical questions: *Is it allowed to use the subsystem directly?* By definition yes, by design decision perhaps no. *Is every service class a facade?* If it coordinates several objects for a use case, yes. *What about testing?* Fakes for the parts and one check of the order. *Where in the JDK?* `Files`, `Executors`, and SLF4J by name.'],
      c: ['tip', 'Talk about the failure path: it shows why the facade earns its place.'], on: ['client', 'fac', 'subA', 'subB'], note: 'place(): reserve → charge ✗ → release → PaymentDeclined', m: ['1', '1', '7'] },
    { tag: 'RECAP', n: 'Rules', h: 'Facade: the rules to remember',
      p: ['One front door per use-case group, its own types at the boundary, the order and compensation inside, dependencies injected. The subsystem does not know the facade. Decide whether direct access remains allowed, and if not, use package-private classes or modules.',
        'Keep it narrow. A facade coordinates and contains no business rules; once groups of methods share no fields, split it. For the replacement of old code it is the safest first step.'],
      table: [['Question', 'Answer'], ['Intent', 'simple interface to a subsystem'], ['Methods', 'one per use case'], ['On failure', 'compensate in reverse order'], ['Guard', 'package-private, `exports`, Modulith'], ['Return types', 'own records, no entities'], ['Smell', 'god facade, business rules inside'], ['JDK', '`Files`, `Executors`; also SLF4J']],
      c: ['key', 'The client says what; the facade knows in which order and what to do if it fails.'], on: ['client', 'fac', 'subA', 'subB'], note: 'Receipt r = orders.place(cart, card);', m: ['1', '1', 'M + N'] },
  ],
  code: { title: 'JAVA', name: 'Shop.java', note: 'A facade with a use-case method and compensation in reverse order.', src: `import java.util.*;

record Cart(String item, int qty, int total) {}
record Receipt(String orderId, String tracking) {}             // the facade’s own result type
class OrderFailed extends RuntimeException {
    OrderFailed(String m, Throwable cause) { super(m, cause); }
}

class Stock {                                                  // subsystem
    final Map<String, Integer> left = new TreeMap<>(Map.of("tea", 5));
    void reserve(String item, int n) {
        if (left.getOrDefault(item, 0) < n) throw new IllegalStateException("out of stock: " + item);
        left.merge(item, -n, Integer::sum);
    }
    void release(String item, int n) { left.merge(item, n, Integer::sum); }
}
class Payment {
    int balance = 100;
    int charge(int amount) {
        if (amount > balance) throw new IllegalStateException("card declined");
        balance -= amount;
        return amount;
    }
    void refund(int amount) { balance += amount; }
}
class Shipping {
    boolean strike;
    String create(String item) {
        if (strike) throw new IllegalStateException("no carrier");
        return "TRK-" + item;
    }
}

class OrderFacade {                                            // facade
    private final Stock stock; private final Payment payment; private final Shipping shipping;
    private int seq;
    OrderFacade(Stock s, Payment p, Shipping sh) { stock = s; payment = p; shipping = sh; }

    Receipt place(Cart c) {
        Deque<Runnable> undo = new ArrayDeque<>();             // a stack: last action first
        try {
            stock.reserve(c.item(), c.qty());
            undo.push(() -> stock.release(c.item(), c.qty()));
            int paid = payment.charge(c.total());
            undo.push(() -> payment.refund(paid));
            return new Receipt("O" + ++seq, shipping.create(c.item()));
        } catch (IllegalStateException e) {
            undo.forEach(Runnable::run);
            throw new OrderFailed("order failed: " + e.getMessage(), e);
        }
    }
}

public class Shop {
    public static void main(String[] args) {
        Stock stock = new Stock(); Payment pay = new Payment(); Shipping ship = new Shipping();
        OrderFacade orders = new OrderFacade(stock, pay, ship);

        System.out.println(orders.place(new Cart("tea", 2, 30)));                 // one call
        show(stock, pay);
        for (Cart c : List.of(new Cart("tea", 1, 500), new Cart("tea", 9, 10), new Cart("tea", 1, 20))) {
            ship.strike = c.total() == 20;
            try {
                orders.place(c);
            } catch (OrderFailed e) {
                System.out.println(e.getMessage());
            }
            show(stock, pay);                                                     // nothing is left half done
        }
    }
    static void show(Stock s, Payment p) { System.out.println("  stock " + s.left + ", balance " + p.balance); }
}`, out: `Receipt[orderId=O1, tracking=TRK-tea]
  stock {tea=3}, balance 70
order failed: card declined
  stock {tea=3}, balance 70
order failed: out of stock: tea
  stock {tea=3}, balance 70
order failed: no carrier
  stock {tea=3}, balance 70` },
  codes: [{ title: 'JAVA', name: 'TextFacade.java', note: 'A static facade over JDK classes, next to the work it hides.', src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

final class Texts {                                    // facade: three verbs
    private Texts() {}

    static byte[] zip(String s) {
        var bytes = new ByteArrayOutputStream();
        try (var out = new OutputStreamWriter(new GZIPOutputStream(bytes), StandardCharsets.UTF_8)) {
            out.write(s);
        } catch (IOException e) {
            throw new UncheckedIOException(e);         // no checked exception for in-memory work
        }
        return bytes.toByteArray();
    }

    static String unzip(byte[] b) {
        try (var in = new InputStreamReader(new GZIPInputStream(new ByteArrayInputStream(b)), StandardCharsets.UTF_8)) {
            var sw = new StringWriter();
            in.transferTo(sw);
            return sw.toString();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    static String checksum(String s) {
        CRC32 crc = new CRC32();
        crc.update(s.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().toHexDigits((int) crc.getValue());
    }
}

public class TextFacade {
    public static void main(String[] args) {
        String text = "grün ".repeat(200);
        byte[] z = Texts.zip(text);
        System.out.println("smaller: " + (z.length < text.length() / 10));
        System.out.println("same: " + Texts.unzip(z).equals(text));
        System.out.println("crc32 of hello: " + Texts.checksum("hello"));
        try {
            Texts.unzip(new byte[] {1, 2, 3});
        } catch (UncheckedIOException e) {
            System.out.println("not gzip: " + e.getCause().getClass().getSimpleName());
        }
    }
}`, out: `smaller: true
same: true
crc32 of hello: 3610a686
not gzip: ZipException` }],
  quiz: [['Do the subsystem’s classes know the facade?', ['Yes, they register with it', 'No, the dependency goes one way', 'Only in Spring'], 1, 'Two-way knowledge would be a Mediator.'],
    ['What is the best basis for a facade’s methods?', ['The classes of the subsystem', 'The use cases of the clients', 'The database tables'], 1, 'One call per use case, with order and errors inside.'],
    ['How can the compiler prevent bypassing the facade within one jar?', ['Comments', 'Package-private subsystem classes in the facade’s package', '`final` methods'], 1, 'Other packages cannot name them.']],
  cheat: ['Intent: one simple, higher-level interface to a subsystem.', 'M × N dependencies → M + N; subsystem does not know the facade.', 'One method per use case; own result types; injected collaborators.', 'Owns the order and the compensation (undo stack, reversed).', 'Guard: package-private, `module-info exports`, Spring Modulith.', 'JDK: `Files`, `Executors`, `HttpClient`; SLF4J; Spring `JdbcTemplate`.', 'Smells: god facade, business rules inside, leaking entities.', 'Legacy: facade first, then replace behind it (strangler fig).'],
}),
'dp-flyweight': lesson({
  min: 20,
  learn: ['State the intent of Flyweight and separate intrinsic from extrinsic state', 'Write a flyweight factory with `computeIfAbsent`', 'Estimate the memory saved before introducing the pattern', 'Explain the `Integer` cache, the String pool and `EnumSet` as JDK examples', 'Avoid the traps: mutable flyweights, `==`, unbounded caches, locking', 'Tell Flyweight from object pool, cache and Singleton'],
  met: ['Logical objects', 'Real objects', 'Memory'],
  boxes: [['client', 'Client', 'user', 'keeps x, y'], ['fac', 'Factory', 'gear', 'map of flyweights'], ['fly', 'Flyweight', 'chip', 'shared, immutable'], ['ctx', 'Context objects', 'grid', 'one per use']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['1,000,000 × Tree { x, y, name, color, texture }'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you keep a million trees in memory?',
      p: ['A map shows a forest of a million trees. Each `Tree` has a position, a name, a colour and a bark texture of 2 KB. Stored naively, that is two gigabytes of texture, although there are only five species. A million objects hold five different values, over and over again. The garbage collector works hard, and the map does not start on a small machine.',
        'The **Flyweight** pattern divides the object. What is equal for many trees, name, colour, texture, goes into a shared `TreeType`, of which there are five. What is unique, the position, stays outside. A million small objects then refer to five large ones. The pattern is rare in business code, but the JDK uses it all the time: whoever understands the `Integer` cache understands Flyweight.'],
      c: ['key', 'Flyweight shares the part of the state that is equal in many objects.'], bad: ['ctx'], dim: ['fly'], note: '1,000,000 × 2 KB texture = 2 GB   ·   5 species', m: ['1,000,000', '1,000,000', '2 GB'], hub: [['py', 'structural-patterns'], ['sys', 'structural-patterns']] },
    { tag: 'THEORY', n: 'Two states', h: 'Theory: intrinsic and extrinsic state',
      p: ['The definition: *use sharing to support large numbers of fine-grained objects efficiently*. The key step is a distinction. **Intrinsic** state is independent of the context, the same wherever the object is used, and lives **in** the flyweight: name, colour, texture. **Extrinsic** state depends on the context and is supplied **from outside**: x, y, age.',
        'The flyweight’s methods therefore take the extrinsic part as a parameter: `type.draw(canvas, x, y)`. The test question for each field is: “would this value be the same if the object were in another place?” If yes, it is intrinsic. If you get it wrong and put `x` into the flyweight, all oaks stand in the same spot.'],
      c: ['key', 'Intrinsic: shared, inside, immutable. Extrinsic: per use, outside, passed as an argument.'], on: ['fly', 'ctx'], f: [['ctx', 'fly', 'good', 'refers to']], o: { mem: { c: ['TreeType "oak" { color, texture[2048] }   ← intrinsic, 5 objects', 'Tree { x, y, type }                      ← extrinsic, 1,000,000 objects'], hl: [0] } }, note: 'record Tree(int x, int y, TreeType type) { void draw(Canvas c) { type.draw(c, x, y); } }', m: ['1,000,000', '1,000,005', '24 MB'] },
    { tag: 'SOLUTION', n: 'Factory', h: 'The factory guarantees that equal means identical',
      p: ['Sharing works only if clients cannot create flyweights on their own. The constructor is private, and a factory method looks first: `static TreeType of(String name, String color) { return POOL.computeIfAbsent(new Key(name, color), TreeType::new); }`. A record is a perfect **key**, since `equals` and `hashCode` cover all intrinsic fields.',
        'The factory decides about creation, and the caller does not learn whether the object is new or old. That is why it must be a method and not a constructor: `new` always creates an object. If several threads ask, use a `ConcurrentHashMap`; its `computeIfAbsent` runs the creation at most once for each key, so no two flyweights for “oak” can arise.'],
      c: ['tip', 'Private constructor + `ConcurrentHashMap.computeIfAbsent(key, …)` is the whole factory.'], on: ['fac', 'fly'], f: [['client', 'fac', 'good', 'of("oak")'], ['fac', 'fly', 'good', 'same object']], note: 'TreeType.of("oak", "green") == TreeType.of("oak", "green") → true', m: ['1,000,000', '5', '10 KB'] },
    { tag: 'THEORY', n: 'Arithmetic', h: 'Theory: calculate before you share',
      p: ['An object on a 64-bit JVM has a header of 12 bytes (8 with compact headers, the default from Java 27) and is rounded up to a multiple of 8. A reference takes 4 bytes with compressed oops. `Tree { int x; int y; TreeType type; }` needs 12 + 4 + 4 + 4 = 24 bytes. A million of them take 24 MB, plus 10 KB for five types, against 2 GB before.',
        'The saving is (number of objects − number of distinct values) × size of the shared part. It is large if there are **many** objects, **few** distinct values and a **large** shared part. If the shared part is two `int`s, the additional reference consumes the gain. So measure first: a heap histogram, `jcmd <pid> GC.class_histogram`, shows whether one class really dominates.'],
      c: ['key', 'Saving = (objects − distinct values) × size of the shared part.'], on: ['ctx', 'fly'], table: [['Case', 'Objects', 'Distinct', 'Shared part', 'Saving'], ['trees', '1,000,000', '5', '2 KB', '≈ 2 GB'], ['characters', '100,000', '200', '40 B', '≈ 4 MB'], ['orders', '10,000', '9,900', '100 B', '≈ 10 KB: not worth it']], note: 'jcmd <pid> GC.class_histogram   → which class fills the heap?', m: ['1,000,000', '5', '−99 %'] },
    { tag: 'CASE', n: 'Integer cache', h: 'The flyweight you use every day: `Integer.valueOf`',
      p: ['Autoboxing calls `Integer.valueOf(int)`, and that returns **shared** objects for −128 to 127. So `Integer a = 127, b = 127; a == b` is `true`, and with 128 it is `false`. No other question about Java appears as often in interviews. `Byte`, `Short`, `Long` and `Character` (0 to 127) have the same cache, `Boolean` has two objects, `Float` and `Double` have none.',
        'The upper limit for `Integer` can be raised with `-XX:AutoBoxCacheMax=1000`, the lower one is fixed. `new Integer(5)` bypasses the cache; it has been deprecated since Java 9 and is marked for removal. The lesson is not to learn the limits by heart but to compare wrappers with `equals`. A test with small numbers passes, and with real order numbers it fails.'],
      c: ['warn', '`==` on wrappers seems to work up to 127 and then breaks: always use `equals`.'], bad: ['client'], on: ['fac', 'fly'], o: { mem: { c: ['Integer.valueOf(127) → IntegerCache[255]   // the same object every time', 'Integer.valueOf(128) → new Integer#1, #2   // different objects'], hl: [1] } }, note: 'Integer a = 127, b = 127;  a == b → true   ·   Integer c = 128, d = 128;  c == d → false', m: ['many', '256', '4 KB'] },
    { tag: 'CASE', n: 'String pool', h: 'String literals, `intern()` and deduplication',
      p: ['Equal string **literals** are one object: the JVM keeps them in the string table. `"a" == "a"` is `true`, `new String("a") == "a"` is `false`, and `new String("a").intern() == "a"` is `true` again. The table is on the heap (since Java 7), and unused entries are collected. A string is an ideal flyweight, because it is immutable.',
        'For data that repeats, such as country codes from a CSV with ten million lines, a map of your own, `pool.computeIfAbsent(s, k -> k)`, is usually better than `intern()`, because you can drop it after the import. G1 and the other collectors can share the inner byte arrays by themselves: `-XX:+UseStringDeduplication`. The `String` objects then remain separate and only the content is shared.'],
      c: ['tip', 'For an import with many equal strings, use your own pool map and discard it afterwards.'], on: ['fac', 'fly'], o: { mem: { c: ['"EUR" literal ──► String#1', 'new String("EUR") ──► String#2', 'new String("EUR").intern() ──► String#1'], hl: [2] } }, note: 'String c = pool.computeIfAbsent(cols[3], k -> k);   // 10,000,000 rows, 200 objects', m: ['10,000,000', '200', '10 KB'] },
    { tag: 'PROBLEM', n: 'Mutability', h: 'A mutable flyweight changes everybody’s object',
      p: ['If `TreeType` had a setter, `myOak.type().setColor("brown")` would recolour every oak on the map, in all threads, without any warning. A shared object has no owner, so nobody may change it. All fields are `final`, arrays and lists are copied and not handed out, and there is no method that changes anything.',
        'The equivalent of a change is **changing the reference**: the tree gets another type, `tree.withType(TreeType.of("oak", "brown"))`. Strings work in the same way: `s.toUpperCase()` gives a different object. Synchronising on a flyweight is a trap as well: `synchronized (Integer.valueOf(1))` or on a literal means that unrelated code holds the same lock. Since Java 16, `javac` warns about it for wrapper classes.'],
      c: ['warn', 'Never mutate, never lock on a shared object: you do not know who else holds it.'], bad: ['fly'], f: [['client', 'fly', 'bad', 'setColor()']], note: 'synchronized (Integer.valueOf(7)) { … }   // warning: attempt to synchronize on an instance of a value-based class', m: ['1,000,000', '5', 'corrupt'] },
    { tag: 'PROBLEM', n: 'Leaks', h: 'A factory that never forgets is a memory leak',
      p: ['The pool holds a strong reference to every flyweight ever created. For five species that is fine. If the key comes from user input or contains a time stamp, the map grows until `OutOfMemoryError`. The question to ask is: is the number of distinct values **bounded**, by an enum, a configuration, a code table? If not, the pool needs a limit.',
        'Possible limits: a `WeakHashMap` is **wrong** if the value refers to its key, because then nothing is ever removed. A map with `WeakReference` values works but is fiddly; Guava’s `Interners.newWeakInterner()` and Caffeine’s `Interner.newWeakInterner()` do it properly. The simplest solution is a pool with a limited lifetime: a local object for one import, not a `static` field.'],
      c: ['key', 'Pool the values only if their number is bounded, or bound the lifetime of the pool.'], bad: ['fac'], o: { mem: { c: ['POOL: "oak", "pine", "birch"            → bounded ✓', 'POOL: "user-1", "user-2", "user-3", …   → grows for ever ✗'], hl: [1] } }, note: 'private static final Map<Key, Style> POOL = …;   // who removes entries?', m: ['∞', '∞', 'leak'] },
    { tag: 'CONCEPT', n: 'Enum & arrays', h: 'Often an enum or an index is enough',
      p: ['If the set of shared values is known at compile time, use an **enum**: `enum Species { OAK(…), PINE(…) }`. The JVM guarantees one object for each constant, `==` is correct, and there is no map and no leak. A flyweight factory is needed only when the values come from data.',
        'If even the small context objects are too many, dissolve them: `int[] xs, ys; byte[] type;` instead of a million `Tree` objects saves headers and references and is friendly to the CPU cache: 9 bytes for each tree instead of 24. The API can still hand out a `Tree` view when needed. This “structure of arrays” belongs to simulations and analytics; for five thousand objects it is not worth the loss in clarity.'],
      c: ['tip', 'Known set of values: enum. Millions of small objects: parallel arrays.'], on: ['fly', 'ctx'], note: 'enum Species { OAK("green"), PINE("dark") … }   ·   int[] xs; int[] ys; byte[] species;', m: ['1,000,000', '5 + 3 arrays', '9 MB'] },
    { tag: 'CASE', n: 'More in the JDK', h: 'More flyweights in the JDK and the JVM',
      p: ['`List.of()` and `Collections.emptyList()` always return the same empty list. `BigDecimal.valueOf(0…10)` and `BigInteger.valueOf(−16…16)` come from caches. A lambda without captured variables is created once at its call site and then reused by HotSpot. `Optional.empty()` is a single object. Swing’s `BorderFactory` hands out shared borders.',
        'The JVM shares too: a class’s bytecode and constant pool exist once for all objects, which is why methods cost nothing per instance. Project Valhalla’s value classes go the other way: objects without identity can be stored flat in arrays, so that sharing small values will be less necessary. `Integer` is prepared for this; hence the warnings about `==` and locking.'],
      c: ['key', 'Immutable plus frequent equals shareable: empty lists, small numbers, constant lambdas.'], on: ['fac', 'fly'], note: 'List.of() == List.of() → true   ·   Optional.empty() == Optional.empty() → true', m: ['many', '1', '16 B'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Flyweight, cache, object pool, Singleton',
      p: ['An **object pool**, such as HikariCP, hands out *expensive, mutable* objects **exclusively**: borrow, use, return. A flyweight is used by many **at the same time** and is never given back. A **cache** keeps results to save *time* and may discard them; a flyweight factory saves *memory* and guarantees identity. The code looks similar, the guarantees do not.',
        '**Singleton** is one object for a class, Flyweight one for each distinct value. The enum shows how near they are: several constants, each exactly once. Flyweight also works well with **Composite**, when the leaves of a large tree are shared, and with **Factory**, on which it depends.'],
      table: [['Pattern', 'Number', 'Use', 'Purpose'], ['Flyweight', 'one per value', 'shared at the same time, immutable', 'memory'], ['Object pool', 'limited', 'exclusive, borrow and return', 'creation cost'], ['Cache', 'limited, evicts', 'shared', 'time'], ['Singleton', 'one', 'shared', 'uniqueness']],
      c: ['key', 'Flyweight is shared, a pooled object is borrowed.'], on: ['fly'], note: 'TreeType.of("oak")  → shared   ·   try (Connection c = pool.getConnection()) { … }  → borrowed', m: ['—', '—', '—'] },
    { tag: 'BRIDGE', n: 'In practice', h: 'Where you meet the idea in business code',
      p: ['A **stateless Spring bean** has a flyweight character: one object serves all requests, and the extrinsic state, user and order, comes as method parameters. Whoever stores the current user in a field of a singleton bean has made exactly the mistake from the mutability step. The recipe is the same: intrinsic state in fields, extrinsic state in arguments.',
        'Further places: a read-only table of countries and currencies loaded once and referenced from many orders, `Pattern.compile` results in `static final` fields, and shared `DateTimeFormatter`s, which are immutable. The old `SimpleDateFormat` shows the opposite: it keeps the parsing state in fields and therefore must not be shared between threads.'],
      c: ['tip', '`DateTimeFormatter` can be shared, `SimpleDateFormat` cannot: the difference is extrinsic state in fields.'], on: ['client', 'fly'], note: 'private static final DateTimeFormatter F = DateTimeFormatter.ISO_LOCAL_DATE;   // shared by all threads', m: ['many', '1', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'From the `==` puzzle to the pattern',
      p: ['The interview usually starts with `Integer a = 127, b = 127`. Answer in three steps: autoboxing calls `valueOf`, `valueOf` caches −128 to 127, so `==` compares the same object; that is the Flyweight pattern. Then add the consequence: always `equals`, and beware of mixed comparisons, since `a == 127` unboxes and compares values.',
        'If a design task follows, such as “text editor” or “chess”, name the two kinds of state for the case. In an editor: glyph, font and size are intrinsic, the position extrinsic. In chess: twelve piece types are shared, the square is extrinsic. Finish with the calculation. Without numbers, Flyweight looks like premature optimisation.'],
      c: ['key', 'Explain it with the `Integer` cache, justify it with a calculation.'], on: ['client', 'fac', 'fly', 'ctx'], note: 'editor: Glyph(char, font, size) shared   ·   (row, column) passed to draw()', m: ['100,000', '200', '−95 %'] },
    { tag: 'RECAP', n: 'Rules', h: 'Flyweight: the rules to remember',
      p: ['Separate intrinsic from extrinsic state, make the shared part immutable, let a factory guarantee one object for each value, and pass the rest as arguments. Calculate the saving first and look at the histogram.',
        'Watch the pool’s size, do not lock on shared objects, and compare with `equals` unless the type guarantees identity. For a fixed set of values, an enum does all of this for you.'],
      table: [['Question', 'Answer'], ['Intent', 'share state among many fine-grained objects'], ['Inside', 'intrinsic: context-free, immutable'], ['Outside', 'extrinsic: passed as a parameter'], ['Factory', '`computeIfAbsent(key, …)`, private constructor'], ['JDK', '`Integer.valueOf`, String literals, `List.of()`'], ['Worth it if', 'many objects, few values, large shared part'], ['Traps', 'setters, `==`, unbounded pool, locks']],
      c: ['key', 'A million references to five objects beat a million copies.'], on: ['client', 'fac', 'fly', 'ctx'], note: 'new Tree(x, y, TreeType.of("oak", "green"))', m: ['1,000,000', '5', '24 MB'] },
  ],
  code: { title: 'JAVA', name: 'Forest.java', note: 'Intrinsic state shared through a factory, positions kept outside.', src: `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

final class TreeType {                                        // flyweight: immutable, shared
    private record Key(String name, String color) {}
    private static final Map<Key, TreeType> POOL = new ConcurrentHashMap<>();
    static int created;

    private final Key key;
    private final byte[] texture;                             // the large part

    private TreeType(Key key) {
        this.key = key;
        this.texture = new byte[2048];
        created++;
    }
    static TreeType of(String name, String color) {
        return POOL.computeIfAbsent(new Key(name, color), TreeType::new);
    }
    String draw(int x, int y) { return key.color() + " " + key.name() + " at " + x + "," + y; }   // extrinsic: x, y
    int bytes() { return texture.length; }
}

record Tree(int x, int y, TreeType type) {                    // context: small
    String draw() { return type.draw(x, y); }
    Tree withType(TreeType t) { return new Tree(x, y, t); }
}

public class Forest {
    public static void main(String[] args) {
        String[] names = {"oak", "pine", "birch"};
        List<Tree> forest = new ArrayList<>();
        for (int i = 0; i < 12; i++) {
            String name = new String(names[i % 3]);           // as if read from a file
            forest.add(new Tree(i, i * 2, TreeType.of(name, "green")));
        }
        System.out.println(forest.get(4).draw());
        System.out.println(forest.size() + " trees, " + TreeType.created + " types");
        long naive = forest.stream().mapToLong(t -> t.type().bytes()).sum();
        long shared = forest.stream().map(Tree::type).distinct().mapToLong(TreeType::bytes).sum();
        System.out.println("texture bytes: naive " + naive + ", shared " + shared);
        System.out.println("identical: " + (forest.get(0).type() == forest.get(3).type()));

        Tree autumn = forest.get(0).withType(TreeType.of("oak", "brown"));   // change = other flyweight
        System.out.println(autumn.draw() + " | " + forest.get(3).draw() + " | types " + TreeType.created);
    }
}`, out: `green pine at 4,8
12 trees, 3 types
texture bytes: naive 24576, shared 6144
identical: true
brown oak at 0,0 | green oak at 3,6 | types 4` },
  codes: [{ title: 'JAVA', name: 'JdkFlyweights.java', note: 'Shared objects in the JDK: compare with == only to see the sharing.', src: `import java.util.*;

public class JdkFlyweights {
    public static void main(String[] args) {
        Integer a = 127, b = 127, c = 128, d = 128;
        System.out.println("127: " + (a == b) + "   128: " + (c == d) + "   equals: " + c.equals(d));
        System.out.println("mixed with int: " + (c == 128));            // unboxes, compares values

        Long l1 = 100L, l2 = 100L;
        Double x = 1.0, y = 1.0;
        System.out.println("Long 100: " + (l1 == l2) + "   Double 1.0: " + (x == y));

        String s = "EUR", t = new String("EUR");
        System.out.println("literal: " + (s == "EUR") + "   new: " + (s == t) + "   intern: " + (s == t.intern()));
        System.out.println("constant: " + (s == "E" + "UR"));           // folded by javac

        System.out.println("empty list: " + (List.of() == List.of()) + "   Optional: " + (Optional.empty() == Optional.empty()));

        // a pool for one import: many equal strings, few objects
        Map<String, String> pool = new HashMap<>();
        List<String> column = new ArrayList<>();
        for (String line : "1;EUR 2;USD 3;EUR 4;EUR".split(" ")) {
            column.add(pool.computeIfAbsent(line.substring(2), k -> k));
        }
        Set<String> objects = Collections.newSetFromMap(new IdentityHashMap<>());
        objects.addAll(column);
        System.out.println(column + " uses " + objects.size() + " String objects");
    }
}`, out: `127: true   128: false   equals: true
mixed with int: true
Long 100: true   Double 1.0: false
literal: true   new: false   intern: true
constant: true
empty list: true   Optional: true
[EUR, USD, EUR, EUR] uses 2 String objects` }],
  quiz: [['Which state belongs inside the flyweight?', ['Extrinsic state', 'Intrinsic state', 'Both'], 1, 'Only what is the same in every context can be shared.'],
    ['Why is `Integer a = 127, b = 127; a == b` true?', ['`==` compares wrapper values', '`Integer.valueOf` returns cached objects from −128 to 127', 'The compiler merges the variables'], 1, 'Autoboxing calls valueOf.'],
    ['When is the pattern worth it?', ['Many objects, few distinct values, large shared part', 'Few objects with many fields', 'Always for immutable classes'], 0, 'The saving is (objects − values) × shared size.']],
  cheat: ['Intent: share intrinsic state among large numbers of objects.', 'Intrinsic = context-free, in the object. Extrinsic = per use, passed in.', 'Factory: private constructor + `computeIfAbsent(record key, …)`.', 'Must be immutable; a change means another flyweight.', '`Integer.valueOf` −128…127, literals, `List.of()`, `Optional.empty()`.', 'Compare with `equals`; never lock on shared objects.', 'Unbounded keys = leak: bound the pool or its lifetime.', 'Fixed values: enum. Pool = borrowed exclusively; Flyweight = shared.'],
}),
'dp-proxy': lesson({
  min: 22,
  learn: ['State the intent of Proxy and name virtual, protection, remote and caching proxies', 'Write a static proxy and a lazy, thread-safe virtual proxy', 'Create a JDK dynamic proxy with `InvocationHandler` and handle its exceptions', 'Explain JDK proxies against class-based proxies (CGLIB, Byte Buddy)', 'Explain why self-calls, `final` methods and private methods escape Spring’s proxies', 'Tell Proxy from Decorator and Adapter'],
  met: ['Classes written', 'Interfaces served', 'Real calls'],
  boxes: [['client', 'Client', 'user', 'believes it is the subject'], ['proxy', 'Proxy', 'shield', 'controls access'], ['hand', 'Access logic', 'lock', 'lazy, check, remote'], ['subj', 'Real subject', 'db', 'does the work']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['image → ImageProxy { file="a.png", real=null }'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you put something between a caller and an object without either noticing?',
      p: ['A document contains two hundred images of 20 MB each. The reader opens page one, and the program loads all of them. The document only needs `width()` and `draw()`, and most images are never drawn. In another place, a service method must run in a transaction, and only administrators may call it. In both cases the caller should not change, and neither should the object.',
        'The **Proxy** pattern puts a stand-in in front: an object with the same interface that decides *whether*, *when* and *how* the real object is reached. It is the most powerful structural pattern in the Java world: Hibernate’s lazy loading, Mockito’s mocks, Spring’s `@Transactional`, `@Cacheable` and `@Async` are all proxies. Whoever does not know this will be surprised by them.'],
      c: ['key', 'A proxy is a stand-in with the same interface that controls access to the real object.'], bad: ['subj'], dim: ['proxy'], note: 'List<Image> images = loadAll();   // 200 × 20 MB, one is shown', m: ['1', '1', '200'], hub: [['py', 'dp-proxy'], ['sys', 'structural-patterns']] },
    { tag: 'THEORY', n: 'Kinds', h: 'Theory: four reasons to control access',
      p: ['The definition: *provide a surrogate or placeholder for another object to control access to it*. **Subject** is the common interface, **real subject** the object that does the work, **proxy** implements the interface and holds or finds the real subject. The variants differ in the reason for control, not in the diagram.',
        'A **virtual** proxy creates the expensive object only when it is needed. A **protection** proxy checks permissions. A **remote** proxy represents an object in another process and turns calls into messages. A **caching** or “smart” proxy adds bookkeeping: stored results, reference counts, locks, transactions. In interviews name all four, with one real example each.'],
      table: [['Kind', 'Controls', 'Example'], ['virtual', 'when it is created', 'Hibernate `getReference`, `@Lazy`'], ['protection', 'who may call', '`@PreAuthorize`'], ['remote', 'where it lives', 'RMI stub, `@HttpExchange` client'], ['caching / smart', 'what else happens', '`@Cacheable`, `@Transactional`']],
      c: ['key', 'Same diagram, four purposes: when, who, where, and what else.'], on: ['proxy', 'hand', 'subj'], f: [['client', 'proxy', 'good', 'draw()'], ['proxy', 'hand', 'good', 'may I?'], ['hand', 'subj', 'good', 'draw()']], note: 'class ImageProxy implements Image { private Image real; … }', m: ['1 per interface', '1', 'on demand'] },
    { tag: 'SOLUTION', n: 'Virtual', h: 'A virtual proxy: create at the first real use',
      p: ['`ImageProxy` stores only the file name. `width()` can be answered from the header, without loading. `draw()` calls `real()`, which loads at the first call and returns the same object from then on: `private Image real() { if (real == null) real = new DiskImage(file); return real; }`. The document creates two hundred proxies in microseconds.',
        'With several threads, `real()` has the race you know from the lazy singleton. Mark it `synchronized` or use double-checked locking with `volatile`. Consider errors too: the constructor used to fail when the document was opened, and now `draw()` fails, in a place where nobody expects an `IOException`. Laziness moves cost **and** failures to a later time.'],
      c: ['warn', 'A lazy proxy also delays errors: they appear at the first use and not at creation.'], on: ['proxy', 'subj'], o: { mem: { c: ['new ImageProxy("a.png") → { file, real=null }', 'width() → reads the header, real still null', 'draw()  → real = DiskImage(20 MB), then draw'], hl: [2] } }, note: 'private synchronized Image real() { if (real == null) real = new DiskImage(file); return real; }', m: ['1', '1', '1 of 200'] },
    { tag: 'SOLUTION', n: 'Protection', h: 'A protection proxy: check first, then forward',
      p: ['`class SecuredAccounts implements Accounts` gets the real service and the current user’s role. `delete(id)` tests the role, throws `SecurityException` if it does not fit, and otherwise forwards. Reading methods go through directly. The real service contains no security code, and its tests need no users.',
        'It protects only if nobody can obtain the real object. So create the real service **inside** the factory or configuration that hands out the proxy, and never offer the unprotected one. Spring Security’s `@PreAuthorize` is this pattern, generated at run time. It has the same gap: whoever creates the object with `new` gets it without protection.'],
      c: ['tip', 'Hand out only the proxy; a protection that can be bypassed with `new` is only a suggestion.'], on: ['proxy', 'hand'], f: [['client', 'hand', 'bad', 'USER: refused']], note: 'public void delete(long id) { require(ADMIN); real.delete(id); }', m: ['1', '1', 'if allowed'] },
    { tag: 'CONCEPT', n: 'JDK proxy', h: 'Dynamic proxies: one handler for any interface',
      p: ['Writing a proxy by hand for each interface does not scale. `Proxy.newProxyInstance(loader, new Class<?>[] {Accounts.class}, handler)` generates a class **at run time** that implements the given interfaces. Each call, whatever the method, ends in one place: `Object invoke(Object proxy, Method method, Object[] args)`. There you can log, check, and then call `method.invoke(target, args)`.',
        'Some details matter. `args` is `null` for methods without parameters. `equals`, `hashCode` and `toString` also go to the handler, while `getClass` does not. Calling a method on the parameter `proxy`, even `println(proxy)`, starts the handler again: endless recursion. Exceptions of the target come wrapped in an `InvocationTargetException`; unwrap with `throw e.getCause()`, or the caller receives an `UndeclaredThrowableException`.'],
      c: ['warn', 'Unwrap `InvocationTargetException` in the handler, otherwise callers see `UndeclaredThrowableException`.'], on: ['proxy', 'hand', 'subj'], v: 'Java 1.3', o: { mem: { c: ['$Proxy0 implements Accounts { InvocationHandler h }', '$Proxy0.delete(7) → h.invoke(proxy, Method delete, [7]) → target.delete(7)'], hl: [1] } }, note: 'try { return method.invoke(target, args); } catch (InvocationTargetException e) { throw e.getCause(); }', m: ['1 handler', 'any', '1'] },
    { tag: 'THEORY', n: 'Class proxies', h: 'Theory: interface proxies against subclass proxies',
      p: ['A JDK proxy can implement **interfaces** only. If a class has none, a library generates a **subclass** that overrides its methods and calls the interceptor: CGLIB (repackaged in Spring) or Byte Buddy (Hibernate, Mockito). Since it is a subclass, the limits of inheritance apply: a `final` class cannot be proxied, and `final`, `private` and `static` methods are not intercepted.',
        'Spring Framework by itself uses a JDK proxy if the bean has an interface, otherwise CGLIB. **Spring Boot** sets `spring.aop.proxy-target-class=true` and uses CGLIB throughout. That is why injecting by class works there. Objenesis creates the subclass without calling a constructor, so the proxy’s own fields stay `null`. A `final` method runs on the **proxy object** and sees these empty fields.'],
      c: ['key', 'JDK proxy: implements interfaces. CGLIB/Byte Buddy: extends the class, so `final` escapes.'], on: ['proxy'], bad: ['hand'], table: [['', 'JDK proxy', 'Class proxy'], ['needs', 'an interface', 'a non-final class'], ['is a', '`$Proxy12 implements X`', '`X$$SpringCGLIB$$0 extends X`'], ['not intercepted', 'methods outside the interface', '`final`, `private`, `static`'], ['cast to the class', 'ClassCastException', 'works']], note: 'spring.aop.proxy-target-class=true   // Boot default: CGLIB', m: ['0', 'any class', '1'] },
    { tag: 'PROBLEM', n: 'Self-call', h: 'The self-call: why `@Transactional` is sometimes ignored',
      p: ['`OrderService.importAll()` calls `this.save(order)`, and `save` has `@Transactional(propagation = REQUIRES_NEW)`. No new transaction starts. The proxy stands **outside**: the caller’s call to `importAll` goes through it, but inside the real object `this` is the real object, and the call to `save` never leaves it. The same is true for `@Cacheable`, `@Async` and `@PreAuthorize`.',
        'The clean solution is a second bean: move `save` to an `OrderWriter` and inject it, so that the call passes through its proxy. Alternatives are `TransactionTemplate` in code, or injecting the bean into itself, which works but confuses readers. AspectJ weaving changes the bytecode of the class itself and has no such gap, at the price of a more complex build.'],
      c: ['warn', '`this.method()` never passes through the proxy: annotations on that method have no effect.'], bad: ['proxy'], f: [['subj', 'subj', 'bad', 'this.save()']], o: { mem: { c: ['caller → proxy.importAll() → tx → target.importAll()', '                                     └─ this.save()   // direct, no proxy', 'fix: writer.save()  → proxy of another bean → new tx'], hl: [1] } }, note: 'void importAll(List<Order> l) { for (Order o : l) save(o); }   // @Transactional on save is ignored', m: ['0', '1', 'bypassed'] },
    { tag: 'CASE', n: 'Remote', h: 'Remote proxies: a method call that is a network call',
      p: ['Declare an interface, `@GetExchange("/prices/{id}") Price price(@PathVariable String id)`, and Spring creates the object behind it: a JDK proxy whose handler reads the annotations, sends the HTTP request and converts the answer. OpenFeign, Retrofit and RMI stubs work in the same manner. Spring Data does so with a repository interface and database queries.',
        'The danger lies in the convenience. The call looks local but takes a thousand times as long, can time out, and can fail **after** it has had its effect on the other side. A loop with one hundred “method calls” is one hundred network round trips. Remote interfaces must therefore be coarse, have timeouts, and declare their errors. The proxy hides the transport and not the physics.'],
      c: ['key', 'A remote proxy hides the protocol, not the latency and not the partial failures.'], on: ['proxy', 'hand'], bad: ['subj'], f: [['hand', 'subj', 'bad', 'network']], note: 'interface PriceClient { @GetExchange("/prices/{id}") Price price(@PathVariable String id); }', m: ['0', '1', '1 round trip'] },
    { tag: 'CASE', n: 'Hibernate', h: 'Hibernate’s lazy proxies and their exception',
      p: ['For `order.getCustomer()` with `FetchType.LAZY`, Hibernate gives you a generated subclass of `Customer` that knows only the id. The first access to another property loads the row. If the session has been closed by then, a `LazyInitializationException` follows: the proxy has lost its connection to the database. `getId()` works without loading.',
        'Because the proxy is a subclass, `customer.getClass() == Customer.class` is `false`. An `equals` method that compares classes with `getClass()` then says that a proxy and the real entity are different. Use `instanceof` and getters, never fields: `other.name` reads the proxy’s own empty field. And an entity class must not be `final`.'],
      c: ['warn', 'In entity `equals`, use `instanceof` and getters; `getClass()` and field access fail with proxies.'], on: ['proxy'], bad: ['subj'], o: { mem: { c: ['Customer$HibernateProxy { id=7, target=null }', 'getId()   → 7, no SQL', 'getName() → SELECT … (session open) or LazyInitializationException'], hl: [2] } }, note: 'if (!(o instanceof Customer other)) return false;   return getId() != null && getId().equals(other.getId());', m: ['0', 'any entity', 'on demand'] },
    { tag: 'CONCEPT', n: 'Generic uses', h: 'What a single handler can do for you',
      p: ['With thirty lines you can write tools that work for each interface: a **timing** proxy, a **retry** proxy, a **read-only** proxy that refuses all methods except `get…`, or a **recording** fake that notes calls in tests. That is how mocking libraries began. `java.lang.annotation` uses the technique as well: the object you get from `getAnnotation` is a dynamic proxy.',
        'For default methods in the interface, use `InvocationHandler.invokeDefault(proxy, method, args)` (Java 16). The cost of a call is some tens of nanoseconds, since the arguments are packed into an array and the call goes through reflection. That is nothing in front of a database, but too much in an inner loop. And stack traces become longer: look for `jdk.proxy2.$Proxy17` and `CGLIB$$`.'],
      c: ['tip', 'A concern that is equal for all methods of many interfaces: one dynamic proxy and no copies.'], on: ['hand'], v: 'Java 16: invokeDefault', note: 'static <T> T timed(Class<T> type, T target) { return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, …)); }', m: ['1', 'any', '1'] },
    { tag: 'TRADE-OFF', n: 'Vs Decorator', h: 'Proxy or Decorator? Ask who owns the inner object',
      p: ['Both have the same interface and an inner object. A **decorator** receives this object from outside, adds a feature the client has asked for, and is stacked. A **proxy** represents the object: it often creates it itself or finds it by an id, may refuse the call or never have a real object at all (remote, Spring Data), and the client usually does not know about it.',
        'The **Adapter** changes the interface, and the **Facade** simplifies several. For hand-written wrappers around one service, prefer the word decorator; for generated and framework-made ones, proxy is the accepted name. If someone in an interview insists on a sharp line, quote the intent: “adds responsibilities” against “controls access”.'],
      table: [['', 'Proxy', 'Decorator'], ['Intent', 'control access', 'add behaviour'], ['Inner object', 'creates or locates it', 'is given it'], ['Client knows', 'usually not', 'assembles it'], ['Stacking', 'rare by hand', 'the normal case'], ['May have no inner object', 'yes (remote)', 'no']],
      c: ['key', 'Decorator: “more behaviour, please”. Proxy: “this way to the object, and only this way”.'], on: ['proxy'], note: 'new Logging(service)  → Decorator   ·   em.getReference(Customer.class, 7) → Proxy', m: ['1', '1', '—'] },
    { tag: 'TRADE-OFF', n: 'Costs', h: 'What transparency costs',
      p: ['A proxy is good when nobody notices it, and that is precisely what makes errors hard to find. The code says `service.save()`, but a transaction, a security check and a retry are running. New colleagues do not see it, and debuggers step into generated classes. Two habits help: check in a test that the proxy is active (`AopUtils.isAopProxy(bean)`), and log `bean.getClass()` in case of doubt.',
        'Choose the simplest means. One interface, one concern: write the class by hand; it can be read and debugged. Many interfaces with the same concern: dynamic proxy or AOP. Classes without an interface: leave the generation to the framework. And if the caller must know about the effect, because the call is slow or may fail, transparency is the wrong goal.'],
      c: ['tip', 'When an annotation seems to be ignored, print `bean.getClass()` first: is it a proxy at all?'], on: ['proxy', 'hand'], note: 'System.out.println(service.getClass());   // class shop.OrderService$$SpringCGLIB$$0', m: ['0–1', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The questions behind the pattern',
      p: ['With Proxy, interviewers want to get to the framework: *How does `@Transactional` work?* The container replaces the bean by a proxy that opens a transaction, calls the target, and commits or rolls back. *Why does it not work with a call inside the class?* Because `this` is not the proxy. *Why not on private methods?* They cannot be overridden. *JDK or CGLIB?* Interface against subclass, and Boot’s default.',
        'If you have to write code, the dynamic logging proxy is the usual task: `Proxy.newProxyInstance`, a lambda as handler, `method.invoke`, unwrap the exception. Practise it until you can write it without looking anything up. Lazy loading with Hibernate is the second standard topic; mention `LazyInitializationException` before you are asked.'],
      c: ['key', 'Who can explain proxies can explain half of Spring.'], on: ['client', 'proxy', 'hand', 'subj'], note: '@Transactional → proxy: begin → target.method() → commit / rollback', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Proxy: the rules to remember',
      p: ['A stand-in with the same interface decides about access: later, not for you, elsewhere, or with something around it. Write it by hand for one interface, use `java.lang.reflect.Proxy` for many, and let the framework generate subclasses for classes.',
        'Remember the limits, since they come up both in interviews and in production: self-calls, `final` and `private` methods, `getClass()` comparisons, delayed errors, and hidden network calls. Each follows directly from the fact that the proxy is a second object standing in front of the first.'],
      table: [['Question', 'Answer'], ['Intent', 'control access through a stand-in'], ['Kinds', 'virtual, protection, remote, caching/smart'], ['JDK dynamic proxy', 'interfaces, `InvocationHandler`'], ['Class proxy', 'subclass; no `final`, no `private`'], ['Self-call', 'bypasses the proxy → second bean'], ['Exceptions', 'unwrap `InvocationTargetException`'], ['Entity `equals`', '`instanceof` + getters']],
      c: ['key', 'The proxy is another object: everything surprising follows from that.'], on: ['client', 'proxy', 'hand', 'subj'], note: 'Proxy.newProxyInstance(loader, interfaces, (proxy, method, args) -> …)', m: ['1', 'any', 'on demand'] },
  ],
  code: { title: 'JAVA', name: 'StaticProxies.java', note: 'A virtual and a protection proxy by hand, and the self-call problem.', src: `import java.util.*;

interface Image { int width(); String draw(); }

class DiskImage implements Image {                          // expensive real subject
    static int loaded;
    private final String file;
    DiskImage(String file) { this.file = file; loaded++; }
    public int width() { return 800; }
    public String draw() { return "pixels of " + file; }
}

class LazyImage implements Image {                          // virtual proxy
    private final String file;
    private Image real;
    LazyImage(String file) { this.file = file; }
    private synchronized Image real() {
        if (real == null) real = new DiskImage(file);
        return real;
    }
    public int width() { return 800; }                      // answered without loading
    public String draw() { return real().draw(); }
}

interface Accounts { String read(int id); void delete(int id); void deleteAll(List<Integer> ids); }

class RealAccounts implements Accounts {
    final Set<Integer> ids = new TreeSet<>(Set.of(1, 2, 3));
    public String read(int id) { return "account " + id; }
    public void delete(int id) { ids.remove(id); }
    public void deleteAll(List<Integer> l) { for (int id : l) this.delete(id); }   // self-call
}

class SecuredAccounts implements Accounts {                 // protection proxy
    private final Accounts real; private final String role;
    final List<String> checks = new ArrayList<>();
    SecuredAccounts(Accounts real, String role) { this.real = real; this.role = role; }
    private void requireAdmin(String what) {
        checks.add(what);
        if (!role.equals("ADMIN")) throw new SecurityException(role + " may not " + what);
    }
    public String read(int id) { return real.read(id); }
    public void delete(int id) { requireAdmin("delete"); real.delete(id); }
    public void deleteAll(List<Integer> l) { requireAdmin("deleteAll"); real.deleteAll(l); }
}

public class StaticProxies {
    public static void main(String[] args) {
        List<Image> doc = new ArrayList<>();
        for (int i = 0; i < 8; i++) doc.add(new LazyImage("img" + i));
        System.out.println("widths: " + doc.stream().mapToInt(Image::width).sum() + ", loaded " + DiskImage.loaded);
        System.out.println(doc.get(7).draw() + ", " + doc.get(7).draw() + ", loaded " + DiskImage.loaded);

        RealAccounts real = new RealAccounts();
        Accounts user = new SecuredAccounts(real, "USER");
        System.out.println(user.read(1));
        try {
            user.delete(1);
        } catch (SecurityException e) {
            System.out.println(e.getMessage() + ", still there: " + real.ids);
        }
        SecuredAccounts admin = new SecuredAccounts(real, "ADMIN");
        admin.deleteAll(List.of(1, 2));
        System.out.println(real.ids + " checks " + admin.checks);   // the inner delete calls were not checked
    }
}`, out: `widths: 6400, loaded 0
pixels of img7, pixels of img7, loaded 1
account 1
USER may not delete, still there: [1, 2, 3]
[3] checks [deleteAll]` },
  codes: [{ title: 'JAVA', name: 'DynamicProxy.java', noviz: true, note: 'One handler for any interface: timing-style log, unwrapping, Object methods, default methods.', src: `import java.lang.reflect.*;
import java.util.*;

interface Greeter {
    String greet(String name);
    default String twice(String name) { return greet(name) + " " + greet(name); }
}
interface Store { void put(String k, int v); int get(String k); }

public class DynamicProxy {
    static <T> T logged(Class<T> type, T target, List<String> log) {
        InvocationHandler h = (proxy, method, args) -> {
            if (method.getDeclaringClass() == Object.class) return method.invoke(target, args);   // toString, equals, hashCode
            log.add(method.getName() + (args == null ? "[]" : Arrays.toString(args)));
            try {
                return method.invoke(target, args);
            } catch (InvocationTargetException e) {
                log.add("threw " + e.getCause().getClass().getSimpleName());
                throw e.getCause();                            // the caller sees the original exception
            }
        };
        return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, h));
    }

    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        Greeter g = logged(Greeter.class, n -> "hi " + n, log);
        System.out.println(g.greet("ann") + " | " + g.twice("bob"));

        Map<String, Integer> map = new HashMap<>();
        Store s = logged(Store.class, new Store() {
            public void put(String k, int v) { map.put(k, v); }
            public int get(String k) {
                Integer v = map.get(k);
                if (v == null) throw new NoSuchElementException(k);
                return v;
            }
        }, log);
        s.put("a", 1);
        System.out.println(s.get("a"));
        try {
            s.get("zzz");
        } catch (NoSuchElementException e) {
            System.out.println("caught NoSuchElementException " + e.getMessage());
        }
        log.forEach(l -> System.out.println("  " + l));
        System.out.println("proxy class: " + Proxy.isProxyClass(s.getClass()) + ", is a Store: " + (s instanceof Store));

        Store broken = (Store) Proxy.newProxyInstance(Store.class.getClassLoader(), new Class<?>[] {Store.class},
            (p, m, a) -> { throw new java.io.IOException("not declared"); });
        try {
            broken.get("x");
        } catch (UndeclaredThrowableException e) {
            System.out.println("undeclared checked exception: " + e.getCause().getMessage());
        }
    }
}`, out: `hi ann | hi bob hi bob
1
caught NoSuchElementException zzz
  greet[ann]
  twice[bob]
  put[a, 1]
  get[a]
  get[zzz]
  threw NoSuchElementException
proxy class: true, is a Store: true
undeclared checked exception: not declared` }],
  quiz: [['Why does `this.save()` ignore `@Transactional` on `save`?', ['Transactions are only for controllers', 'The call stays inside the real object and does not pass through the proxy', '`save` must be static'], 1, 'The proxy stands in front of the object, `this` is behind it.'],
    ['What can a JDK dynamic proxy implement?', ['Any class', 'Interfaces only', 'Final classes only'], 1, 'For classes, CGLIB or Byte Buddy generate a subclass.'],
    ['What does the handler do with an `InvocationTargetException`?', ['Ignore it', 'Throw its cause', 'Wrap it again'], 1, 'Otherwise callers get an UndeclaredThrowableException.']],
  cheat: ['Intent: a stand-in with the same interface controls access.', 'Kinds: virtual (when), protection (who), remote (where), caching/smart (what else).', 'JDK: `Proxy.newProxyInstance(loader, ifaces, handler)`; interfaces only.', 'Handler: `args` may be null; unwrap `InvocationTargetException`; never use `proxy` in `println`.', 'CGLIB/Byte Buddy: subclass; `final`, `private`, `static` escape.', 'Self-call bypasses `@Transactional`, `@Cacheable`, `@Async`: second bean.', 'Hibernate: `getClass()` differs; `LazyInitializationException` after the session.', 'Decorator adds, Proxy controls, Adapter translates.'],
}),
};
