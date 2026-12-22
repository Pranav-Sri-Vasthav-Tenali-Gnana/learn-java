import { lesson } from '../mk.js';

export default {
'aop-concepts': lesson({
  min: 24,
  learn: ['Name the five terms aspect, join point, pointcut, advice and weaving', 'Choose the right one of the five advice types', 'Predict the order in which advice runs, with and without an exception', 'Write pointcuts with execution, within, @annotation and args', 'Know what an @Around advice must never forget', 'Decide when an aspect is the wrong tool'],
  met: ['Call', 'Advice', 'Effect'],
  boxes: [['caller', 'Caller', 'user', 'orders.place(…)'], ['proxy', 'Proxy', 'layers', 'same type as the target'], ['aspect', 'Aspect', 'filter', 'pointcut + advice'], ['target', 'Target', 'code', 'your service']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'AROUND ONE CALL', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Where does the code go that belongs to every method?',
      p: ['A service method places an order. Around it somebody wants a log line, a time measurement, a permission check, a transaction and an audit entry. Written by hand, the method has thirty lines, and only three of them are about orders. Worse, the same thirty lines stand in the next method, and in the fortieth someone forgets the rollback.',
        'Such code is called a **cross-cutting concern**: it does not belong to one class but lies across many. Inheritance does not help, because a class has only one superclass, and a helper method still has to be called everywhere. Aspect-oriented programming (AOP) writes the concern once and states in one expression **where** it applies.'],
      c: ['key', 'AOP separates what happens at many places from what is special about each place.'], on: ['target'], bad: ['caller'], o: { mem: { c: ['log', 'time', 'permission', 'transaction', '3 lines of business'], hl: [4] } }, note: 'place(): 30 lines, 3 of them about orders', m: ['place()', 'by hand', 'copied 40 times'], hub: [['py', 'decorator-patterns']] },
    { tag: 'CONCEPT', n: 'Five terms', h: 'Aspect, join point, pointcut, advice, weaving',
      p: ['A **join point** is a place in the running program where something can be added; in Spring it is always the call of a method on a bean. A **pointcut** is an expression that selects join points, for example “all public methods of `Orders`”. An **advice** is the code that runs there. An **aspect** is the class that holds pointcuts and advice together.',
        '**Weaving** is connecting the aspect to the target. Spring does it at run time with a proxy: the container gives out an object that looks like `Orders`, runs the advice and then calls the real object, the **target**. In interviews the pair pointcut and join point is often confused. The pointcut is the query, the join points are the rows it finds.'],
      c: ['tip', 'Pointcut = where, advice = what and when, aspect = both in one class.'], on: ['proxy', 'aspect'], f: [['caller', 'proxy', 'good', 'call'], ['proxy', 'target', 'good', 'proceed']], o: { mem: { c: ['pointcut: where', 'advice: what', 'join point: this call'], hl: [0] } }, note: '@Aspect class Trace { @Pointcut("…") … @Around("…") … }', m: ['one call', 'one join point', 'proxy decides'],
      table: [['Term', 'In the first program'], ['Aspect', 'class Trace'], ['Pointcut', 'execution(public * Orders.*(..))'], ['Join point', 'the call place("book", 2)'], ['Advice', 'the method before(…)'], ['Target', 'the Orders object'], ['Weaving', 'proxy created at start-up']] },
    { tag: 'CONCEPT', n: 'Switch it on', h: 'An aspect is a bean, and something must look for it',
      p: ['`@Aspect` comes from the AspectJ library and is only a marker. Spring does not scan for it: without `@Component`, or a `@Bean` method, the class is never found and nothing happens, without any message. In addition `@EnableAspectJAutoProxy` must register the post-processor that checks each new bean against all pointcuts and wraps the matching ones.',
        'In Spring Boot 4 you add the starter `spring-boot-starter-aspectj` (called `spring-boot-starter-aop` in Boot 3) and the annotation is no longer necessary. The starter brings `aspectjweaver`, from which Spring uses the annotations and the pointcut parser. The AspectJ compiler or an agent is **not** involved; Spring only speaks its language.'],
      v: 'Boot 4: starter-aspectj', c: ['warn', 'Aspect silently ignored? Check @Component, the starter and the package of the component scan.'], on: ['aspect'], bad: ['proxy'], o: { mem: { c: ['@Aspect', '@Component', 'aspectjweaver'], hl: [1] } }, note: '@Aspect @Component class Trace { … }', m: ['start-up', '@Aspect alone', 'nothing happens'] },
    { tag: 'CONCEPT', n: 'Before, after', h: 'Four simple advice types observe the call',
      p: ['`@Before` runs before the target. It can stop the call only by throwing an exception. `@AfterReturning` runs after a normal return and can receive the result with `returning = "r"`. `@AfterThrowing` runs after an exception and receives it with `throwing = "e"`. `@After` runs in both cases, like a `finally` block.',
        'The type of the parameter filters as well: `failed(IllegalArgumentException e)` is called only for this exception and its subclasses, `ok(String r)` only for a `String` result. An `@AfterThrowing` advice cannot swallow the exception, the caller gets it anyway; it can only throw a different one instead. These four types are weak on purpose, and weak is good: less can go wrong.'],
      c: ['key', 'Use the weakest advice that does the job.'], on: ['aspect', 'target'], f: [['aspect', 'target', 'good', '@Before']], o: { mem: { c: ['@Before', 'target', '@AfterReturning | @AfterThrowing', '@After'], hl: [2] } }, note: '@AfterThrowing(pointcut = "orderOperations()", throwing = "e")', m: ['place("book", 0)', '@AfterThrowing', 'caller still gets it'] },
    { tag: 'CONCEPT', n: 'Around', h: '@Around holds the call in its hand',
      p: ['An `@Around` advice receives a `ProceedingJoinPoint` and is itself responsible for the target being called: `call.proceed()`. It can measure before and after, change arguments with `proceed(newArgs)`, replace the result, retry after a failure, or not call the target at all. Caching, transactions and retries need exactly this power.',
        'With power come duties. Return the result, or the caller receives `null`. Declare `Object` as the return type and `throws Throwable`. Pass exceptions on. In the program the aspect wraps the result in brackets, and the caller really gets `[2 x book]`: an aspect can change behaviour without a trace in the source of the service.'],
      c: ['warn', 'Three classic errors: no proceed(), no return, swallowed exception.'], on: ['aspect', 'proxy', 'target'], f: [['aspect', 'target', 'good', 'proceed()'], ['target', 'aspect', 'good', 'result']], o: { mem: { c: ['before', 'proceed()', 'result → [result]', 'finally'], hl: [1] } }, note: 'Object result = call.proceed(); return "[" + result + "]";', m: ['place("book", 2)', '@Around', '[2 x book]'] },
    { tag: 'PROBLEM', n: 'A lost int', h: 'What happens when the advice forgets the return value',
      p: ['Suppose the method returns `int` and the advice is declared `void` or ends with `return null`. The compiler sees no relation between the two. At run time the proxy is to turn `null` into an `int`, and Spring throws an `AopInvocationException`: “Null return value from advice does not match primitive return type”. That is the friendly case.',
        'With an object as return type nobody complains. The caller gets `null`, and three calls later there is a `NullPointerException` in a class that has nothing to do with it. If a service suddenly returns `null` although a breakpoint in the method shows a value, look for a new aspect. The bank of this lesson has both cases as small programs.'],
      c: ['warn', 'null in the caller, a value in the target: suspect an @Around without return.'], on: ['target'], bad: ['aspect', 'caller'], f: [['target', 'aspect', 'good', '42'], ['aspect', 'caller', 'bad', 'null']], o: { mem: { c: ['target: 42', 'advice: —', 'caller: null'], hl: [1, 2] } }, note: '@Around void time(ProceedingJoinPoint p) { p.proceed(); }   // result lost', m: ['int total()', 'returns null', 'AopInvocationException'] },
    { tag: 'THEORY', n: 'Order', h: 'The order inside one aspect is fixed since Spring 5.2.7',
      p: ['The output of the first program shows the nesting: `@Around` starts, then `@Before`, then the target, then `@AfterReturning` or `@AfterThrowing`, then `@After`, and finally the rest of `@Around`. Before version 5.2.7 `@After` ran before `@AfterReturning`, so old blog posts show a different list.',
        'Two advices of the **same** type in the same aspect have no defined order, because the order of methods from reflection is not guaranteed. Put them together into one method or into two aspects. Between aspects `@Order(1)` or the interface `Ordered` decides: the smaller number is further out, so it comes first on the way in and last on the way out.'],
      c: ['key', 'Around → Before → target → AfterReturning/Throwing → After → Around.'], on: ['aspect', 'target'], o: { mem: { c: ['Around(', 'Before', 'target', 'AfterReturning', 'After', ')'], hl: [2] } }, note: '@Order(1) = outermost: first in, last out', m: ['one aspect', '5 advice types', 'fixed nesting'], v: 'Spring 5.2.7' },
    { tag: 'CONCEPT', n: 'execution', h: 'execution describes the signature of a method',
      p: ['The pattern is `execution(modifier? return-type class? name(parameters) throws?)`. Return type, name and parameters are required. `*` stands for anything within one part, `..` in the package means “this and all below”, `..` in the parameters means “any number”. So `execution(* shop..*.*(..))` covers every method under `shop`.',
        'Compare two lines from the second program. `*(String, ..)` finds `find(String)`, `find(String, int)` and `update(String, int)`: a string first, then anything. `*(String, *)` demands exactly two parameters. And `execution(* shop.Payment.*(..))` names the interface, so it finds only the methods declared there: `pay`, but not `status`, which exists only in the class.'],
      c: ['tip', 'Read it like a method header with wildcards.'], on: ['aspect'], o: { mem: { c: ['find(String)', 'find(String, int)', 'update(String, int)'], hl: [1, 2] } }, note: 'execution(* *(String, *))   → two parameters', m: ['2 classes', 'execution(…)', '6 methods checked'],
      table: [['Expression', 'Finds'], ['execution(* shop..*.*(..))', 'everything under shop'], ['execution(public * find*(..))', 'public methods starting with find'], ['execution(void shop.*.*(..))', 'void methods in shop itself'], ['execution(* *(String, ..))', 'first parameter String'], ['execution(* shop.Payment.*(..))', 'methods declared in Payment']] },
    { tag: 'CONCEPT', n: 'More designators', h: 'within, @annotation, args, bean',
      p: ['`within(shop.CardPayment)` limits by class, `within(shop.Payment+)` includes the subtypes. `@annotation(shop.Audited)` finds methods with this annotation, `@within(…Service)` all methods of classes that carry it. `args(String)` looks at the objects at run time. `bean(*Service)` selects by bean name and exists only in Spring.',
        'They are combined with `&&`, `||` and `!`. `args(item, count)` with names instead of types also **binds** the values to the parameters of the advice, as in `before(String item, int count)`; `@annotation(audited)` binds the annotation itself. This is typed and faster to read than `getArgs()[1]`. Binding by name needs `-parameters` at compile time, which Boot’s build plugins set.'],
      c: ['key', 'Prefer @annotation: whoever reads the method sees that something happens.'], on: ['aspect', 'target'], o: { mem: { c: ['within: class', '@annotation: marker', 'args: values', 'bean: name'], hl: [1] } }, note: '@Before("orderOperations() && args(item, count)")', m: ['pay(int)', '@annotation(Audited)', 'hit'] },
    { tag: 'CASE', n: 'Too wide', h: 'An aspect on everything slows the start and breaks beans',
      p: ['A team writes `execution(* *(..))` “for the log”. At start-up Spring now checks and wraps every bean, including those of the libraries. Final classes cannot be wrapped and end the start with an exception. `this`, `target` and `args` alone are expensive as well: Spring cannot decide statically and has to test at each call.',
        'A second effect is even stranger: beans that the aspect itself needs, for instance a `DataSource` for the audit table, are created very early and miss other post-processors. The log then says “is not eligible for getting processed by all BeanPostProcessors”. Always limit a pointcut with `within(com.acme..*)` to your own code, and keep the dependencies of an aspect small.'],
      c: ['warn', 'Every pointcut begins with a restriction to your own packages.'], on: ['aspect'], bad: ['proxy', 'target'], o: { mem: { c: ['execution(* *(..))', '+ 400 library beans', '+ final classes: crash'], hl: [0] } }, note: 'within(com.acme..*) && execution(public * *(..))', m: ['start-up', '* *(..)', 'slow or broken'] },
    { tag: 'THEORY', n: 'The chain', h: 'Under the hood: a list and an index',
      p: ['The third program builds the core in plain Java. For each method the proxy has a list of advices. `proceed()` means: increase the index and call the next one; when the list is finished, call the target. Every advice decides whether to call `proceed()`, so the guard can answer “refused” and neither the cache nor the shop is reached.',
        'In Spring the class is called `ReflectiveMethodInvocation` and the entries are `MethodInterceptor` objects. Transactions, `@Async`, caching and method security are nothing but such entries. The program also shows why order is content: with the cache outside the guard, a refusal is stored and given out later even if the guest has become a member by then.'],
      c: ['key', '@Transactional, @Cacheable, @Async and @PreAuthorize are ready-made aspects in this chain.'], on: ['proxy', 'aspect', 'target'], f: [['proxy', 'aspect', 'good', '0, 1, 2'], ['aspect', 'target', 'good', 'end of list']], o: { mem: { c: ['log', 'guard', 'cache', 'target'], hl: [1] } }, note: 'next == advices.size() ? target.call(…) : advices.get(next).invoke(…)', m: ['order guest', 'guard', 'refused'], hub: [['py', 'dp-proxy']] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'Aspects are invisible, so use them for invisible things',
      p: ['An aspect is good when the business code may forget it: logs, metrics, transactions, audit, permission checks. It is bad when the business rule itself sits in it. If the discount is calculated in an aspect, the next developer reads `price()`, sees a wrong amount and searches for hours. The debugger jumps through proxy classes, and the search for callers finds nothing.',
        'Ask three questions. Does it concern many classes? Is the method still correct without it? Does an annotation at the method announce it? With three yes answers an aspect is right. For web requests there are filters and interceptors, for a single class a decorator object, for two methods a private helper that takes a lambda.'],
      c: ['tip', 'If removing the aspect changes the result of the business rule, it was the wrong tool.'], on: ['aspect'], dim: ['proxy'], o: { mem: { c: ['log, metrics, tx: yes', 'discount: no'], hl: [0] } }, note: 'many classes?  still correct without?  announced by an annotation?', m: ['new concern', '3 questions', 'aspect or not'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'What is asked about AOP',
      p: ['“Which advice types are there, and which is the strongest?” Name the five and say that only `@Around` controls the call. “What is the difference between a filter, an interceptor and an aspect?” The filter sees raw HTTP before Spring MVC, the interceptor knows the chosen controller method, the aspect sees method calls on any bean and nothing of HTTP.',
        '“Where does Spring itself use AOP?” Transactions, caching, async, method security, retry. “What is the difference between Spring AOP and AspectJ?” Spring: only method calls on beans, through proxies, at run time. AspectJ: also constructors, fields, private and static methods, woven into the bytecode. The next lesson is about exactly these limits.'],
      c: ['tip', 'Answer with the chain: proxy → advices → target. Everything else follows.'], on: ['proxy', 'aspect'], o: { mem: { c: ['Filter: HTTP', 'Interceptor: handler', 'Aspect: method call'], hl: [2] } }, note: 'Filter → DispatcherServlet → Interceptor → Controller → proxy → Service', m: ['interview', '3 layers', 'who sees what'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program shows the order of all five types with and without an exception, the second one tests twelve pointcuts against two classes, the third one builds the chain without Spring. Take the second program as a tool: `AspectJExpressionPointcut` lets you test your own expression in a unit test before it goes live.',
        'If you remember only one picture, take the nested brackets: whoever is further out sees more, comes first and leaves last.'],
      c: ['key', 'Pointcut says where, advice says what, the proxy does it.'], on: ['caller', 'proxy', 'aspect', 'target'], o: { mem: { c: ['where', 'what', 'proxy'], hl: [2] } }, note: '@Around: proceed, return, rethrow', m: ['every call', 'chain', 'result'],
      table: [['Need', 'Take'], ['Check, then let through', '@Before (throw to stop)'], ['See the result', '@AfterReturning'], ['See the exception', '@AfterThrowing'], ['Clean up in any case', '@After'], ['Measure, replace, retry, skip', '@Around'], ['Mark single methods', '@annotation(…)'], ['Order of aspects', '@Order, small = outside']] },
  ],
  code: { title: 'JAVA', name: 'AdviceTypes.java', note: 'All five advice types around one method, with success and with an exception.', lib: 'Spring Framework 7.1 + AspectJ',
    src: `import java.util.*;
import org.aspectj.lang.*;
import org.aspectj.lang.annotation.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;

@Service
class Orders {
  public String place(String item, int count) {
    System.out.println("      target: place runs");
    if (count <= 0) throw new IllegalArgumentException("count " + count);
    return count + " x " + item;
  }
}

@Aspect @Component
class Trace {
  @Pointcut("execution(public * Orders.*(..))")
  void orderOperations() { }                                         // a name for the expression, never called

  @Around("orderOperations()")
  Object around(ProceedingJoinPoint call) throws Throwable {
    System.out.println("  around: before " + call.getSignature().toShortString() + " " + Arrays.toString(call.getArgs()));
    try {
      Object result = call.proceed();                                // without this line the target never runs
      System.out.println("  around: got " + result);
      return "[" + result + "]";                                     // may replace the result
    } finally { System.out.println("  around: finally"); }
  }

  @Before("orderOperations() && args(item, count)")
  void before(String item, int count) { System.out.println("    before: " + item + ", " + count); }

  @AfterReturning(pointcut = "orderOperations()", returning = "r")
  void ok(Object r) { System.out.println("    afterReturning: " + r); }

  @AfterThrowing(pointcut = "orderOperations()", throwing = "e")
  void failed(IllegalArgumentException e) { System.out.println("    afterThrowing: " + e.getMessage()); }

  @After("orderOperations()")
  void always(JoinPoint jp) { System.out.println("    after: " + jp.getSignature().getName() + " is over"); }
}

@Configuration
@EnableAspectJAutoProxy
@Import({Orders.class, Trace.class})
class Config { }

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Orders orders = ctx.getBean(Orders.class);
      System.out.println("caller gets " + orders.place("book", 2));
      System.out.println();
      try { orders.place("book", 0); }
      catch (IllegalArgumentException e) { System.out.println("caller catches " + e.getMessage()); }
    }
  }
}`,
    out: `  around: before Orders.place(..) [book, 2]
    before: book, 2
      target: place runs
    afterReturning: 2 x book
    after: place is over
  around: got 2 x book
  around: finally
caller gets [2 x book]

  around: before Orders.place(..) [book, 0]
    before: book, 0
      target: place runs
    afterThrowing: count 0
    after: place is over
  around: finally
caller catches count 0` },
  codes: [
    { title: 'JAVA', name: 'Pointcuts.java', note: 'Twelve pointcut expressions, tested against the methods of two classes.', lib: 'Spring Framework 7.1 + AspectJ',
    src: `package shop;

import java.lang.annotation.*;
import java.lang.reflect.Method;
import java.util.*;
import org.springframework.aop.aspectj.AspectJExpressionPointcut;
import org.springframework.stereotype.Service;

@Retention(RetentionPolicy.RUNTIME)
@interface Audited { }

interface Payment { void pay(int cents); }

@Service
class CardPayment implements Payment {
  @Audited public void pay(int cents) { }
  public String status(long id) { return "ok"; }
  protected void check() { }
}

class Prices {
  public int find(String sku) { return 1; }
  public int find(String sku, int count) { return 2; }
  @Audited public void update(String sku, int cents) { }
}

public class Main {
  static void show(String expression) {
    var p = new AspectJExpressionPointcut();
    p.setExpression(expression);
    var hits = new TreeSet<String>();
    for (Class<?> c : List.of(CardPayment.class, Prices.class))
      for (Method m : c.getDeclaredMethods())
        if (!m.isSynthetic() && p.matches(m, c)) hits.add(c.getSimpleName() + "." + m.getName() + "/" + m.getParameterCount());
    System.out.println(expression + "\\n    " + hits);
  }
  public static void main(String[] args) {
    show("execution(* shop..*.*(..))");
    show("execution(public * find*(..))");
    show("execution(* *(String, ..))");
    show("execution(* *(String, *))");
    show("execution(void shop.*.*(..))");
    show("execution(* shop.Payment.*(..))");
    show("within(shop.CardPayment)");
    show("within(shop.Payment+)");
    show("@annotation(shop.Audited)");
    show("@within(org.springframework.stereotype.Service)");
    show("args(String)");
    show("within(shop.*) && !@annotation(shop.Audited) && !execution(* status(..))");
  }
}`,
    out: `execution(* shop..*.*(..))
    [CardPayment.check/0, CardPayment.pay/1, CardPayment.status/1, Prices.find/1, Prices.find/2, Prices.update/2]
execution(public * find*(..))
    [Prices.find/1, Prices.find/2]
execution(* *(String, ..))
    [Prices.find/1, Prices.find/2, Prices.update/2]
execution(* *(String, *))
    [Prices.find/2, Prices.update/2]
execution(void shop.*.*(..))
    [CardPayment.check/0, CardPayment.pay/1, Prices.update/2]
execution(* shop.Payment.*(..))
    [CardPayment.pay/1]
within(shop.CardPayment)
    [CardPayment.check/0, CardPayment.pay/1, CardPayment.status/1]
within(shop.Payment+)
    [CardPayment.check/0, CardPayment.pay/1, CardPayment.status/1]
@annotation(shop.Audited)
    [CardPayment.pay/1, Prices.update/2]
@within(org.springframework.stereotype.Service)
    [CardPayment.check/0, CardPayment.pay/1, CardPayment.status/1]
args(String)
    [Prices.find/1]
within(shop.*) && !@annotation(shop.Audited) && !execution(* status(..))
    [CardPayment.check/0, Prices.find/1, Prices.find/2]` },
    { title: 'JAVA', name: 'Chain.java', note: 'The advice chain of a proxy in plain Java, and why the order matters.', src: `import java.util.*;
import java.util.function.*;

interface Invocation { Object proceed() throws Exception; String method(); Object[] args(); }
interface Advice { Object invoke(Invocation call) throws Exception; }
interface Target { Object call(String method, Object... args) throws Exception; }

class Chain {                                                        // what a Spring proxy does for each call
  static Target around(Target target, List<Advice> advices) {
    return (method, args) -> new Step(target, advices, 0, method, args).proceed();
  }
  private record Step(Target target, List<Advice> advices, int next, String method, Object[] args) implements Invocation {
    public Object proceed() throws Exception {
      if (next == advices.size()) return target.call(method, args);
      return advices.get(next).invoke(new Step(target, advices, next + 1, method, args));
    }
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    Target shop = (m, a) -> { System.out.println("      " + m + " runs"); return "done " + Arrays.toString(a); };

    Advice log = c -> {
      System.out.println("log> " + c.method());
      try { return c.proceed(); } finally { System.out.println("log< " + c.method()); }
    };
    Advice guard = c -> {
      System.out.println("  guard " + c.args()[0]);
      return c.args()[0].equals("guest") ? "refused" : c.proceed();  // no proceed: the rest is skipped
    };
    Map<String, Object> memory = new HashMap<>();
    Advice cache = c -> {
      String key = c.method() + Arrays.toString(c.args());
      if (memory.containsKey(key)) { System.out.println("    cache hit"); return memory.get(key); }
      Object v = c.proceed();
      memory.put(key, v);
      return v;
    };

    Target proxied = Chain.around(shop, List.of(log, guard, cache));
    for (String who : List.of("ana", "ana", "guest")) System.out.println("= " + proxied.call("order", who) + "\\n");

    memory.clear();
    Target wrongOrder = Chain.around(shop, List.of(cache, guard));   // cache outside: stores refusals as well
    wrongOrder.call("order", "guest");
    System.out.println("= " + wrongOrder.call("order", "guest"));
  }
}`,
    out: `log> order
  guard ana
      order runs
log< order
= done [ana]

log> order
  guard ana
    cache hit
log< order
= done [ana]

log> order
  guard guest
log< order
= refused

  guard guest
    cache hit
= refused` },
  ],
  quiz: [
    ['Which advice can prevent the target from being called without throwing an exception?', ['@Before', '@AfterReturning', '@Around', '@After'], 2, 'Only @Around decides whether proceed() is called.'],
    ['What does `execution(* *(String, *))` find?', ['Methods with exactly two parameters, the first a String', 'All methods with a String', 'Methods without parameters', 'Methods with a String at the end'], 0, 'One * is one parameter; .. would be any number.'],
    ['A class has `@Aspect` but no `@Component`. What happens?', ['A compile error', 'An exception at start-up', 'It works with Boot', 'Nothing, the aspect is not found'], 3, '@Aspect does not make a class a bean.'],
  ],
  cheat: ['Aspect = pointcut (where) + advice (what).', 'Join point in Spring: always a method call on a bean.', 'Around( Before → target → AfterReturning | AfterThrowing → After ).', '@Around: call proceed(), return the result, rethrow.', 'execution(return class.name(params)); .. = any number, * = one.', '@annotation(x) binds the annotation, args(a, b) binds values.', '@Order: small number = outermost.', '@Aspect needs @Component and spring-boot-starter-aspectj.'],
}),
'aop-proxies': lesson({
  min: 25,
  learn: ['Tell a JDK proxy from a CGLIB proxy and say when Spring uses which', 'Explain self-invocation and repair it in three ways', 'Know what happens to final, private, static and package-private methods', 'Find the target behind a proxy and debug a missing aspect', 'Order several aspects on one method', 'Say what AspectJ weaving can do that proxies cannot'],
  met: ['Call', 'Goes through', 'Advice runs'],
  boxes: [['caller', 'Caller', 'user', 'has the bean'], ['proxy', 'Proxy', 'layers', 'JDK or CGLIB'], ['advice', 'Advice', 'filter', 'log, tx, async …'], ['target', 'Target', 'code', 'the real object']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'OBJECTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The annotation is there, and still nothing happens',
      p: ['`stock()` is covered by a log aspect. Called from outside, a log line appears; called from `buy()` in the same class, none. The same riddle exists with `@Transactional`, `@Async`, `@Cacheable`, `@PreAuthorize` and `@Retryable`. It is perhaps the most frequent Spring question in interviews and one of the most frequent errors in real projects.',
        'The answer is not a list of exceptions to learn by heart but one picture: Spring does not change your class. It puts a **second object** in front of the first. Only a call that goes through the second object can be intercepted. This lesson builds that object, looks inside it and derives every rule from the picture.'],
      c: ['key', 'Two objects: the proxy and the target. Only the proxy knows the aspects.'], on: ['proxy', 'target'], bad: ['advice'], f: [['caller', 'proxy', 'good', 'buy()'], ['target', 'target', 'bad', 'stock()']], o: { mem: { c: ['proxy', 'target'], hl: [0] } }, note: 'buy() { stock(); }   // which stock()?', m: ['stock()', 'this', 'no'] },
    { tag: 'CONCEPT', n: 'JDK proxy', h: 'A JDK proxy implements the interfaces',
      p: ['Since Java 1.3 `Proxy.newProxyInstance(loader, interfaces, handler)` can create a class at run time that implements the given interfaces and passes every call to one method: `handler.invoke(proxy, method, args)`. The third program does this by hand in ten lines: log the name, then `method.invoke(target, args)`.',
        'The resulting class is a sibling of your class, not a child. It is an `Account`, but not a `RealAccount`. So a cast to the class fails, and in Spring `getBean(SmtpMailer.class)` throws `NoSuchBeanDefinitionException` although the bean with this class exists. Methods that are not in an interface do not exist on the proxy at all.'],
      c: ['warn', 'With a JDK proxy you must inject the interface, never the class.'], on: ['proxy'], f: [['caller', 'proxy', 'good', 'Mailer']], o: { mem: { c: ['$Proxy implements Mailer', 'SmtpMailer implements Mailer'], hl: [0] } }, note: 'mail instanceof SmtpMailer → false', m: ['send("ana")', 'JDK proxy', 'yes'], hub: [['py', 'dp-proxy']] },
    { tag: 'CONCEPT', n: 'CGLIB proxy', h: 'A CGLIB proxy is a subclass',
      p: ['Without an interface Spring generates a **subclass** of your class with the library CGLIB, which is contained in `spring-core`. It overrides every method that can be overridden and calls the advice chain there. The proxy is therefore a `Shop`, can be injected as a `Shop`, and the caller notices nothing. The class name contains `$$SpringCGLIB$$`.',
        'All limits follow from the word subclass. A `final` class cannot be extended: Spring refuses the start with “Could not generate CGLIB subclass”. A `final`, `private` or `static` method cannot be overridden, so it is never intercepted. Records are final and can never get a CGLIB proxy. In Kotlin, classes are final by default, which is why the `kotlin-spring` plugin exists.'],
      c: ['key', 'What Java does not let you override, CGLIB cannot intercept.'], on: ['proxy', 'target'], f: [['proxy', 'target', 'good', 'delegates']], o: { mem: { c: ['Shop$$SpringCGLIB$$0 extends Shop', 'Shop (target)'], hl: [0] } }, note: 'class Shop$$SpringCGLIB$$0 extends Shop { @Override buy() { chain… } }', m: ['buy()', 'CGLIB proxy', 'yes'] },
    { tag: 'CONCEPT', n: 'Which one?', h: 'Spring decides by interface, Boot always takes CGLIB',
      p: ['Plain Spring asks: does the class implement an interface that is not a pure marker? If yes, JDK proxy, otherwise CGLIB. With `proxyTargetClass = true` it always takes CGLIB. The first program starts the same beans with both settings: `mail` changes from a JDK to a CGLIB proxy, `shop` is CGLIB both times, `plain` gets no proxy because no pointcut matches.',
        '**Spring Boot** sets `spring.aop.proxy-target-class=true` by default since version 2.0. So in Boot applications you practically always see CGLIB, and injecting the class works even if an interface exists. The question “JDK or CGLIB?” therefore needs two answers in an interview: the rule of the framework and the default of Boot.'],
      c: ['tip', 'Framework: interface → JDK. Boot: always CGLIB, unless you switch it off.'], on: ['proxy'], o: { mem: { c: ['Spring: interface? JDK : CGLIB', 'Boot: CGLIB'], hl: [1] } }, note: 'spring.aop.proxy-target-class=true   (default in Boot)', m: ['getBean', 'by config', 'both intercept'],
      table: [['', 'JDK proxy', 'CGLIB proxy'], ['Technique', 'implements the interfaces', 'extends the class'], ['Needs', 'an interface', 'a non-final class'], ['Inject as class', 'no', 'yes'], ['Methods', 'those of the interface', 'all overridable ones'], ['Default in Boot', 'no', 'yes']] },
    { tag: 'PROBLEM', n: 'Self-invocation', h: 'this is the target, not the proxy',
      p: ['Follow `shop.buy()` in the output. The caller has the proxy; the proxy writes `[log] buy` and calls `buy()` on the target. From here on we are inside the target, and `this` is the target. The line `stock();` means `this.stock()`, a normal Java call within one object. The proxy never learns of it, and the log line is missing.',
        'With `@Transactional(REQUIRES_NEW)` on `stock()` this means: no new transaction. With `@Async`: runs in the same thread. With `@Cacheable`: calculates every time. No warning, no exception. The hand-made subclass in the third program shows the same: `depositTwice` delegates, and the two `deposit` calls inside are missing in its log.'],
      c: ['warn', 'A call without a dot, or with this., never passes the proxy.'], on: ['target'], bad: ['proxy', 'advice'], f: [['caller', 'proxy', 'good', 'buy()'], ['proxy', 'target', 'good', 'buy()'], ['target', 'target', 'bad', 'this.stock()']], o: { mem: { c: ['[log] buy', 'buy', 'stock (no log)'], hl: [2] } }, note: 'public void buy() { stock(); }   ==   this.stock()', m: ['stock()', 'this', 'no'] },
    { tag: 'SOLUTION', n: 'Own bean', h: 'The best repair: move the method into a bean of its own',
      p: ['If a method needs a different transaction, thread or cache than its caller, that is a hint that it is a different responsibility. `Report.viaBean()` calls `pages.page(4)`, and `pages` is another bean, so the call goes through its proxy. No trick, no comment necessary, easy to test. In about nine out of ten cases this is the right answer.',
        'It also makes the structure honest. A `OrderService` that calls `invoiceService.create(…)` with `REQUIRES_NEW` shows at first glance that two transactions are at work. In the self-invoking version the reader has to know that the annotation has no effect, and exactly this knowledge was missing when the code was written.'],
      c: ['key', 'Different behaviour at the boundary → a different bean.'], on: ['caller', 'proxy', 'advice', 'target'], f: [['target', 'proxy', 'good', 'pages.page(4)']], o: { mem: { c: ['Report → Pages proxy → Pages'], hl: [0] } }, note: 'pages.page(4);   // other bean, other proxy', m: ['page(4)', 'proxy of Pages', 'yes'] },
    { tag: 'SOLUTION', n: 'Self, context', h: 'Two workarounds: inject yourself, or ask AopContext',
      p: ['`Report(@Lazy Report self, …)` lets the container inject the bean into itself, that is, its proxy. `@Lazy` is needed because the bean does not exist yet while its constructor runs; Spring injects a small placeholder that looks up the bean at the first call. Afterwards `self.page(2)` is a call from outside.',
        '`AopContext.currentProxy()` returns the proxy through which the current call came. It works only with `exposeProxy = true`, needs a cast, and binds your class to Spring: called without a proxy, for example in a unit test, it throws `IllegalStateException`, as the last line shows. A third way without annotations is `TransactionTemplate` or an executor: then no proxy is needed.'],
      c: ['tip', 'Own bean first, self-injection second, AopContext almost never.'], on: ['proxy', 'target'], f: [['target', 'proxy', 'good', 'self.page(2)']], o: { mem: { c: ['self → proxy', 'AopContext → proxy', 'this → target'], hl: [0] } }, note: 'Report(@Lazy Report self, Pages pages)', m: ['page(2)', 'self', 'yes'] },
    { tag: 'CASE', n: 'Final and null', h: 'final in null: a method on the wrong object',
      p: ['Look at the line `final in null`. `sealedOff()` is final, so the CGLIB subclass cannot override it. The call runs directly **on the proxy object**. And the proxy has its own set of fields, which were never filled: Spring creates the proxy with Objenesis, without calling a constructor. `name` is `null`, although it is `final` and initialised.',
        'This is much worse than a missing log line, because it ends in a `NullPointerException` in code that is obviously correct: `repository` is null although it was injected. The same happens when you read a field directly: `proxy.count` reads the empty field of the proxy, `proxy.getCount()` the real one. Fields that hold a compile-time constant deceive you, since the compiler copies their value.'],
      c: ['warn', 'Injected field is null in a final method: you are standing on the proxy.'], on: ['proxy'], bad: ['target'], f: [['caller', 'proxy', 'bad', 'sealedOff()']], o: { mem: { c: ['proxy: name = null', 'target: name = Bytecode Books'], hl: [0] } }, note: 'public final void sealedOff() { … name … }   → null', m: ['sealedOff()', 'proxy itself', 'no'] },
    { tag: 'CONCEPT', n: 'Which methods', h: 'public, protected, package-private, private, static',
      p: ['With CGLIB, `public`, `protected` and package-private methods are intercepted, as `[log] packagePrivate` shows, as long as proxy and caller are in the same package and class loader. For JDK proxies only the interface methods, always public. `private` and `static` methods are never intercepted: both are bound at compile time, there is nothing to override.',
        'Constructors and `@PostConstruct` are special. While they run, the proxy does not exist yet, because it is created after initialisation. So a `@Transactional` method called in `@PostConstruct` has no transaction. Use an `ApplicationRunner` or a listener for `ApplicationReadyEvent`; both call from outside and after the start.'],
      c: ['key', '@PostConstruct runs before the proxy exists: no transaction, no async, no cache.'], on: ['proxy'], bad: ['target'], o: { mem: { c: ['public ✓', 'protected ✓', 'package ✓', 'private ✗', 'static ✗', 'final ✗'], hl: [3, 4, 5] } }, note: '@PostConstruct void init() { loadAll(); }   // no @Transactional effect', m: ['init()', 'target only', 'no'],
      table: [['Method', 'CGLIB', 'JDK proxy'], ['public', 'yes', 'if in the interface'], ['protected, package-private', 'yes', 'not callable'], ['final', 'no, runs on the proxy', 'yes, if in the interface'], ['private, static', 'no', 'no'], ['in @PostConstruct', 'no', 'no']] },
    { tag: 'CONCEPT', n: 'Several aspects', h: 'One proxy, many interceptors',
      p: ['A bean with `@Transactional`, `@Cacheable` and your log aspect does not have three proxies. Spring makes one proxy with a list of advisors, sorted by order. In the second program the timer has `@Order(1)` and the check `@Order(2)`: the timer starts first and stops last, so it also measures the check.',
        'The built-in ones (transaction, cache, async) have the lowest precedence, `Integer.MAX_VALUE`, so they are innermost. Your aspect with any `@Order` is further out and sees the exception after the rollback. If it is meant to write into the transaction, that is a problem: then set `@EnableTransactionManagement(order = 0)`. Aspects without `@Order` share the last place, and the order among them is undefined.'],
      c: ['tip', 'State the order as soon as two aspects meet at the same method.'], on: ['proxy', 'advice'], o: { mem: { c: ['1 timer(', '2 check', 'MAX tx(', 'target', ')', ')'], hl: [2] } }, note: '@Aspect @Component @Order(1) class Outer', m: ['page(4)', '1 proxy', '2 aspects'] },
    { tag: 'CODE', n: 'Look inside', h: 'Finding out what a bean really is',
      p: ['`AopUtils.isAopProxy(bean)`, `isJdkDynamicProxy` and `isCglibProxy` answer the first question. `AopUtils.getTargetClass(bean)` returns your class even for a proxy; use it before reading annotations. `((Advised) bean).getAdvisors()` lists everything in the chain, and `getTargetSource().getTarget()` returns the bare object, useful in tests.',
        'In the debugger the class name is enough: `Shop$$SpringCGLIB$$0` or `jdk.proxy2.$Proxy34`. If the plain name `Shop` stands there, no pointcut matched, or you created the object with `new`. In the stack trace of a working aspect you find `CglibAopProxy` and `ReflectiveMethodInvocation.proceed`; if they are missing, the call did not go through the proxy.'],
      c: ['tip', 'First look at the class name in the debugger, then at the pointcut.'], on: ['proxy', 'target'], o: { mem: { c: ['shop.getClass() → Shop$$SpringCGLIB$$0', 'target.getClass() → Shop'], hl: [0] } }, note: '((Advised) shop).getTargetSource().getTarget()', m: ['stock()', 'target directly', 'no'] },
    { tag: 'THEORY', n: 'AspectJ', h: 'Real weaving changes the bytecode',
      p: ['AspectJ writes the advice **into the class**, either at compile time with its compiler `ajc` or while loading with a Java agent (load-time weaving, LTW). Then there is only one object, and `this.stock()` contains the advice as well. Private and static methods, constructors and even field accesses can be join points, without the cost of a proxy.',
        'The price is a more complicated build or a start option `-javaagent:aspectjweaver.jar`, and errors that are hard to find if the weaving is missing in the test. Spring supports it with `@EnableLoadTimeWeaving` and `mode = AdviceMode.ASPECTJ` for transactions, caching and async. In practice hardly anyone needs it: usually an own bean is the simpler answer.'],
      c: ['key', 'Proxy: second object, only calls from outside. AspectJ: one object, everything.'], on: ['target', 'advice'], dim: ['proxy'], o: { mem: { c: ['Shop + advice in the bytecode'], hl: [0] } }, note: '@EnableTransactionManagement(mode = AdviceMode.ASPECTJ)', m: ['this.stock()', 'woven', 'yes'],
      table: [['', 'Spring AOP', 'AspectJ'], ['When', 'run time, proxy', 'compile or load time'], ['Join points', 'method calls on beans', 'also constructors, fields, private, static'], ['Self-invocation', 'not intercepted', 'intercepted'], ['Needs', 'nothing special', 'ajc or an agent'], ['Objects without Spring (new)', 'no', 'yes']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'The question about @Transactional and this',
      p: ['“Method A calls method B in the same class, B is `@Transactional(REQUIRES_NEW)`. How many transactions?” One, that of A, or none. Draw two boxes, proxy and target, and one arrow that never leaves the target. Then name the solutions in the order of quality: own bean, `TransactionTemplate`, self-injection, `AopContext`, AspectJ.',
        'Good follow-up points: Boot uses CGLIB by default. The class and the methods must not be final. In `@PostConstruct` there is no proxy yet. And a unit test with `new OrderService(…)` never tests the annotation; for that you need a Spring context. Whoever mentions `final in null` has seen it in real life.'],
      c: ['tip', 'Draw two boxes. The answer to every proxy question is in the picture.'], on: ['proxy', 'target'], o: { mem: { c: ['A → this.B', 'proxy not asked', '1 transaction'], hl: [1] } }, note: 'A() { B(); }   @Transactional(REQUIRES_NEW) B()', m: ['B()', 'this', 'no'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program shows both proxy kinds, the missing log line, the final method and the way to the target. The second one shows four ways from `broken` to `viaBean` and the order of two aspects. The third one builds both proxy kinds by hand, so that nothing remains magic.',
        'When an annotation has no effect, go through the table from top to bottom. The first line is the cause more often than all the others together.'],
      c: ['key', 'Is the call going through the proxy? Everything else is detail.'], on: ['caller', 'proxy', 'advice', 'target'], o: { mem: { c: ['through the proxy?', 'overridable?', 'pointcut matches?'], hl: [0] } }, note: 'caller → proxy → advice → target', m: ['any call', 'proxy?', 'yes / no'],
      table: [['Annotation has no effect?', 'Check'], ['Called via this', 'move it to its own bean'], ['final, private, static', 'cannot be intercepted'], ['Created with new', 'not a bean, no proxy'], ['Called in @PostConstruct', 'the proxy comes later'], ['@Enable… missing', 'no post-processor'], ['Cast to the class fails', 'JDK proxy: use the interface']] },
  ],
  code: { title: 'JAVA', name: 'TwoProxies.java', note: 'JDK and CGLIB proxies, self-invocation, final and static methods, the target behind the proxy.', lib: 'Spring Framework 7.1 + AspectJ',
    src: `import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.framework.Advised;
import org.springframework.aop.support.AopUtils;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;

interface Mailer { void send(String to); }

@Component("mail")
class SmtpMailer implements Mailer {
  public void send(String to) { System.out.println("  mail to " + to); }
}

@Component
class Shop {
  private final String name = String.join(" ", "Bytecode", "Books");
  public void buy() { System.out.println("  buy in " + name); stock(); }   // this.stock(): the target calls itself
  public void stock() { System.out.println("  stock"); }
  void packagePrivate() { System.out.println("  package-private in " + name); }
  public final void sealedOff() { System.out.println("  final in " + name); }
  public static void utility() { System.out.println("  static"); }
}

@Component
class Plain { public void run() { } }                                 // no pointcut matches: no proxy

@Aspect @Component
class Log {
  @Before("within(Shop) || within(SmtpMailer)")
  void log(JoinPoint jp) { System.out.println("[log] " + jp.getSignature().getName()); }
}

@Configuration @EnableAspectJAutoProxy
@Import({SmtpMailer.class, Shop.class, Plain.class, Log.class})
class Jdk { }

@Configuration @EnableAspectJAutoProxy(proxyTargetClass = true)
@Import({SmtpMailer.class, Shop.class, Plain.class, Log.class})
class Cglib { }

public class Main {
  static String kind(Object o) { return AopUtils.isJdkDynamicProxy(o) ? "JDK proxy" : AopUtils.isCglibProxy(o) ? "CGLIB proxy" : "no proxy"; }
  public static void main(String[] args) throws Exception {
    for (Class<?> config : new Class<?>[] {Jdk.class, Cglib.class})
      try (var ctx = new AnnotationConfigApplicationContext(config)) {
        Object mail = ctx.getBean("mail");
        System.out.println(config.getSimpleName() + ": mail " + kind(mail) + ", is SmtpMailer: " + (mail instanceof SmtpMailer)
            + "; shop " + kind(ctx.getBean(Shop.class)) + "; plain " + kind(ctx.getBean(Plain.class)));
      }
    try (var ctx = new AnnotationConfigApplicationContext(Jdk.class)) {
      try { ctx.getBean(SmtpMailer.class); }
      catch (Exception e) { System.out.println("getBean(SmtpMailer.class): " + e.getClass().getSimpleName()); }
      Shop shop = ctx.getBean(Shop.class);
      shop.buy();
      shop.packagePrivate();
      shop.sealedOff();
      Shop.utility();
      Object target = ((Advised) shop).getTargetSource().getTarget();
      System.out.println("proxy == target: " + (shop == target) + ", target class " + target.getClass().getSimpleName());
      ((Shop) target).stock();
    }
  }
}`,
    out: `Jdk: mail JDK proxy, is SmtpMailer: false; shop CGLIB proxy; plain no proxy
Cglib: mail CGLIB proxy, is SmtpMailer: true; shop CGLIB proxy; plain no proxy
getBean(SmtpMailer.class): NoSuchBeanDefinitionException
[log] buy
  buy in Bytecode Books
  stock
[log] packagePrivate
  package-private in Bytecode Books
  final in null
  static
proxy == target: false, target class Shop
  stock` },
  codes: [
    { title: 'JAVA', name: 'SelfInvocation.java', note: 'The problem, three ways around it, and two ordered aspects.', lib: 'Spring Framework 7.1 + AspectJ',
    src: `import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.framework.AopContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.*;

@Component
class Report {
  private final Report self;
  private final Pages pages;
  Report(@Lazy Report self, Pages pages) { this.self = self; this.pages = pages; }
  public void broken() { page(1); }                                   // 1. direct: no advice
  public void viaSelf() { self.page(2); }                             // 2. the proxy injected into itself
  public void viaContext() { ((Report) AopContext.currentProxy()).page(3); }   // 3. asks for the current proxy
  public void viaBean() { pages.page(4); }                            // 4. a bean of its own
  public void page(int n) { System.out.println("  page " + n); }
}

@Component
class Pages { public void page(int n) { System.out.println("  page " + n); } }

@Aspect @Component @Order(1)
class Outer {
  @Around("execution(* page(int))")
  Object time(ProceedingJoinPoint p) throws Throwable {
    System.out.println("[timer starts]");
    try { return p.proceed(); } finally { System.out.println("[timer stops]"); }
  }
}

@Aspect @Component @Order(2)
class Inner {
  @Before("execution(* page(int)) && args(n)")
  void check(int n) { System.out.println(" [check " + n + "]"); }
}

@Configuration @EnableAspectJAutoProxy(exposeProxy = true)
@Import({Report.class, Pages.class, Outer.class, Inner.class})
class Config { }

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Report r = ctx.getBean(Report.class);
      System.out.println("broken");     r.broken();
      System.out.println("viaSelf");    r.viaSelf();
      System.out.println("viaContext"); r.viaContext();
      System.out.println("viaBean");    r.viaBean();
    }
    try { new Report(null, null).viaContext(); }
    catch (IllegalStateException e) { System.out.println("without a proxy: " + e.getClass().getSimpleName()); }
  }
}`,
    out: `broken
  page 1
viaSelf
[timer starts]
 [check 2]
  page 2
[timer stops]
viaContext
[timer starts]
 [check 3]
  page 3
[timer stops]
viaBean
[timer starts]
 [check 4]
  page 4
[timer stops]
without a proxy: IllegalStateException` },
    { title: 'JAVA', name: 'HandMade.java', note: 'Both kinds of proxy built by hand in plain Java.', src: `import java.lang.reflect.*;
import java.util.*;

interface Account { void deposit(int cents); int balance(); void depositTwice(int cents); }

class RealAccount implements Account {
  private int balance;
  public void deposit(int cents) { if (cents < 0) throw new IllegalArgumentException("negative"); balance += cents; }
  public int balance() { return balance; }
  public void depositTwice(int cents) { deposit(cents); deposit(cents); }   // calls on this
}

class Logging implements InvocationHandler {                         // the “JDK proxy” way
  final Object target; final List<String> log = new ArrayList<>();
  Logging(Object target) { this.target = target; }
  public Object invoke(Object proxy, Method m, Object[] args) throws Throwable {
    log.add(m.getName() + (args == null ? "[]" : Arrays.toString(args)));
    try { return m.invoke(target, args); }
    catch (InvocationTargetException e) { throw e.getCause(); }        // unwrap, or the caller sees the wrapper
  }
}

class LoggingSubclass extends RealAccount {                          // the “CGLIB” way, written by hand
  final RealAccount target; final List<String> log = new ArrayList<>();
  LoggingSubclass(RealAccount target) { this.target = target; }
  @Override public void deposit(int cents) { log.add("deposit"); target.deposit(cents); }
  @Override public int balance() { log.add("balance"); return target.balance(); }
  @Override public void depositTwice(int cents) { log.add("depositTwice"); target.depositTwice(cents); }
}

public class Main {
  public static void main(String[] args) {
    var handler = new Logging(new RealAccount());
    var a = (Account) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {Account.class}, handler);
    a.deposit(100);
    a.depositTwice(50);
    System.out.println("balance " + a.balance());
    System.out.println("jdk log " + handler.log);
    System.out.println("is a proxy class: " + Proxy.isProxyClass(a.getClass()) + ", is a RealAccount: " + ((Object) a instanceof RealAccount));
    try { a.deposit(-1); } catch (IllegalArgumentException e) { System.out.println("caller sees " + e.getMessage()); }

    var sub = new LoggingSubclass(new RealAccount());
    sub.depositTwice(10);
    System.out.println("subclass log " + sub.log + ", balance " + sub.balance() + ", is a RealAccount: " + ((Object) sub instanceof RealAccount));
  }
}`,
    out: `balance 200
jdk log [deposit[100], depositTwice[50], balance[]]
is a proxy class: true, is a RealAccount: false
caller sees negative
subclass log [depositTwice], balance 20, is a RealAccount: true` },
  ],
  quiz: [
    ['Why does a CGLIB proxy not intercept a final method?', ['Because of the access rights', 'A subclass cannot override it', 'Because final methods are inlined', 'It does intercept it'], 1, 'The proxy is a generated subclass.'],
    ['`a()` calls `b()` in the same class, and `b` is `@Async`. On which thread does `b` run?', ['On a pool thread', 'On a virtual thread', 'On the thread of a()', 'It throws an exception'], 2, 'this.b() does not go through the proxy.'],
    ['Which proxy does Spring Boot use by default for a class with an interface?', ['CGLIB', 'JDK', 'Both', 'None'], 0, 'spring.aop.proxy-target-class is true.'],
  ],
  cheat: ['Proxy and target are two objects; this is the target.', 'JDK proxy: implements interfaces. CGLIB: extends the class.', 'Boot default: CGLIB.', 'final, private, static: never intercepted.', 'A final method runs on the proxy, whose fields are null.', 'Repair: own bean > self with @Lazy > AopContext.', '@PostConstruct runs before the proxy exists.', 'AspectJ weaving changes bytecode: works with this too.'],
}),
'aop-real-uses': lesson({
  min: 24,
  learn: ['Design a custom annotation and the aspect behind it', 'Bind the annotation and evaluate SpEL expressions such as #order.id', 'Write an audit trail that survives failures', 'Measure with @Timed and @Counted instead of a stopwatch of your own', 'Keep secrets out of logs', 'Test an aspect quickly and in the right place'],
  met: ['Method', 'Aspect', 'Result'],
  boxes: [['caller', 'Caller', 'user', 'controller, job'], ['anno', 'Annotation', 'key', '@Audited, @Timed'], ['aspect', 'Aspect', 'filter', 'one class'], ['sink', 'Destination', 'db', 'audit table, metrics']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT IS RECORDED', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who cancelled order 17?',
      p: ['Support asks on Monday who cancelled order 17 on Friday. The log file contains “cancel called” forty times, without a number and without a name. The answer needs an **audit trail**: for each important operation who, what, on which object, when, with what outcome. Written by hand in sixty methods, it is missing exactly in the one that matters.',
        'This lesson turns AOP into tools that you really find in companies: an `@Audited` annotation with an expression for the id, metrics with Micrometer, masking of secrets, idempotent operations. All follow one pattern: a small annotation says **that** and **with which data**, one aspect knows **how**.'],
      c: ['key', 'Annotation = declaration at the method. Aspect = one implementation for all.'], on: ['caller'], bad: ['sink'], o: { mem: { c: ['who?', 'what?', 'which object?', 'outcome?'], hl: [2] } }, note: 'log.info("cancel called");   // 40 times, no id', m: ['cancel(…)', 'none', 'no answer'] },
    { tag: 'CONCEPT', n: 'The annotation', h: 'Three decisions: target, retention, attributes',
      p: ['`@Target(ElementType.METHOD)` says where it may stand. `@Retention(RetentionPolicy.RUNTIME)` is the most important line: the default is `CLASS`, and then the annotation is in the class file but not visible by reflection. No aspect finds it, no compiler complains. Attributes should be few: `action` as a stable code and `id` as an expression.',
        'Choose the name after the meaning, not after the technology: `@Audited`, not `@WriteToAuditTable`. The action is a constant such as `ORDER_CANCELLED`, not the method name, because methods get renamed and a report from last year should still be readable. Default values keep the usual case short.'],
      c: ['warn', 'Forgotten RUNTIME retention: the aspect never fires, without any error.'], on: ['anno'], o: { mem: { c: ['@Target(METHOD)', '@Retention(RUNTIME)', 'action()', 'id() default ""'], hl: [1] } }, note: '@Audited(action = "ORDER_CANCELLED", id = "#order.id")', m: ['cancel', '@Audited', 'declared'], hub: [['py', 'decorator-arguments']] },
    { tag: 'CONCEPT', n: 'Binding', h: '@annotation(audited) hands the annotation to the advice',
      p: ['`@Around("@annotation(audited)")` contains a parameter name in lower case instead of a type. Spring looks at the parameter `Audited audited`, uses its type for the pointcut and passes the instance found on the method. So `audited.action()` is available without reflection, and a renamed attribute becomes a compile error.',
        'The name in the expression must be the same as the parameter name, and it must be available at run time: `-parameters` when compiling, set by the Boot plugins. Without the flag you write `argNames = "call,audited"`. A fully qualified type, `@annotation(shop.Audited)`, matches as well but binds nothing.'],
      c: ['tip', 'Lower case name in @annotation(…) = bind, type name = only match.'], on: ['anno', 'aspect'], f: [['anno', 'aspect', 'good', 'audited']], o: { mem: { c: ['pointcut: @annotation(audited)', 'parameter: Audited audited'], hl: [1] } }, note: 'Object audit(ProceedingJoinPoint call, Audited audited) throws Throwable', m: ['place', 'bound', 'ORDER_PLACED'] },
    { tag: 'CONCEPT', n: 'SpEL for data', h: '#order.id and #result.id read the values',
      p: ['An annotation can only contain constants. To get at the id of the order, `@Cacheable` and `@PreAuthorize` use the same trick as our aspect: the attribute is a text with a Spring expression that is evaluated at the call. `MethodBasedEvaluationContext` makes the arguments available under their names; we add the return value as `#result`.',
        '`place` creates the order, so its id exists only afterwards: `#result.id`. For `cancel` it is in the argument: `#order.id`. A typing error in the expression is found only at run time, so each annotated method needs one test. Never build an expression from user input: SpEL can call methods, so that would be a code injection.'],
      c: ['warn', 'Expressions come from the source code, never from a request.'], on: ['aspect', 'anno'], f: [['anno', 'aspect', 'good', '"#result.id"']], o: { mem: { c: ['#order.id → 17', '#result.id → 17', '#cardNumber → possible, forbidden'], hl: [1] } }, note: 'parser.parseExpression("#result.id").getValue(ctx)', m: ['place', '#result.id', 'id=17'] },
    { tag: 'CASE', n: 'Audit', h: 'Success and failure both belong in the trail',
      p: ['The output has three lines: placed, cancelled and `FAILED ORDER_PLACED IllegalArgumentException`. A failed attempt is often the more interesting entry, for instance twenty refused transfers in a minute. That is why the aspect catches `Throwable`, writes the entry and **throws the same exception again**. The caller sees no difference.',
        'What is not in the trail is just as deliberate: `cancel` receives a card number, and it does not appear. An audit that simply writes `Arrays.toString(getArgs())` turns into a collection of card numbers, passwords and health data. Record the id of the object, the action, the user and the outcome. Whoever needs more looks at the object itself.'],
      c: ['key', 'Record ids, not contents. Rethrow the original exception.'], on: ['aspect', 'sink'], f: [['aspect', 'sink', 'good', 'OK / FAILED']], o: { mem: { c: ['OK ORDER_PLACED id=17', 'OK ORDER_CANCELLED id=17', 'FAILED ORDER_PLACED'], hl: [2] } }, note: 'catch (Throwable t) { trail.add("FAILED …"); throw t; }', m: ['place("bob", 0)', '@Audited', 'FAILED, rethrown'] },
    { tag: 'PROBLEM', n: 'Which transaction', h: 'The failure entry disappears with the rollback',
      p: ['Suppose the aspect writes into a table. If it runs **inside** the business transaction, the entry `FAILED` is rolled back together with the order: exactly the entries about failures are missing. If it runs outside, the entry `OK` can fail after the order has been committed, and you have an operation without an audit line.',
        'So there are two correct solutions for two requirements. Failures: write in a separate transaction, `REQUIRES_NEW` in its own bean. Successes that must never be missing: write in the **same** transaction, so both or neither exist. Order the aspects explicitly; the transaction interceptor is innermost by default, so an aspect with `@Order(1)` lies outside of it.'],
      c: ['warn', 'Aspect inside the transaction: the rollback also deletes the entry about the failure.'], on: ['aspect'], bad: ['sink'], f: [['aspect', 'sink', 'bad', 'rolled back']], o: { mem: { c: ['success: same transaction', 'failure: REQUIRES_NEW'], hl: [1] } }, note: 'auditWriter.failed(…)   // own bean, REQUIRES_NEW', m: ['place fails', 'rollback', 'entry gone'] },
    { tag: 'CONCEPT', n: 'Metrics', h: '@Timed and @Counted from Micrometer',
      p: ['For measurements you do not need an aspect of your own. Micrometer brings `TimedAspect` and `CountedAspect`; as beans they react to `@Timed` and `@Counted`. The second program shows the result: `checkout.time` with count 2 for `exception=none` and count 1 for `exception=IllegalStateException`. So the error rate comes for free.',
        'Tags are dimensions, and each combination is a separate time series in the monitoring system. `channel=web` has two or three values, that is fine. A user id or an order number as a tag produces millions of series and can bring down the metrics server; this is called a **cardinality explosion**. Such values belong in logs and traces.'],
      c: ['warn', 'Tags only with few possible values: never ids, names or free text.'], on: ['aspect', 'sink'], f: [['aspect', 'sink', 'good', 'Timer']], o: { mem: { c: ['channel=web', 'exception=none | …', 'method=pay', 'user=… ✗'], hl: [3] } }, note: '@Timed(value = "checkout.time", extraTags = {"channel", "web"})', m: ['pay(500)', '@Timed', 'count + 1'], hub: [['sys', 'design-metrics'], ['sys', 'latency-percentiles']] },
    { tag: 'CONCEPT', n: '@Observed', h: 'One annotation for metric and trace together',
      p: ['Since Spring 6 there is a layer above metrics: the **Observation API**. `@Observed(name = "checkout")` starts an observation, and registered handlers turn it into a timer, a trace span and, if desired, log lines. You annotate once and get a metric in the dashboard and a bar in the trace view.',
        'In Boot you need the actuator, the AspectJ starter and `management.observations.annotations.enabled=true`; then the aspects for `@Observed`, `@Timed` and `@Counted` are configured. HTTP requests, `RestClient` calls, scheduled methods and database pools are observed without any annotation. Only annotate what lies between them and is a real step of the business process.'],
      v: 'Spring 6: Observation', c: ['tip', 'New code: @Observed. Boot already measures HTTP, clients and pools by itself.'], on: ['anno', 'aspect', 'sink'], f: [['aspect', 'sink', 'good', 'timer + span']], o: { mem: { c: ['Observation', '→ Timer', '→ Span', '→ log'], hl: [0] } }, note: 'management.observations.annotations.enabled=true', m: ['pay', '@Observed', 'metric + trace'], hub: [['sys', 'observability']] },
    { tag: 'CONCEPT', n: 'Masking', h: 'A log aspect must know what it may not say',
      p: ['“Log all parameters of all services” is the classic beginner’s aspect. It writes passwords, tokens and card numbers into files that go to a log server and are kept for a year. The third program marks the parameter instead: `@Masked String card`, and the aspect prints `****1111`. The rule stands where the data is declared.',
        'Better still is a type of its own: `record CardNumber(String value)` whose `toString()` masks itself. Then every log line, every exception message and every debugger view is safe, with or without an aspect. Also mind the volume: `toString()` of a JPA entity can load lazy collections, and a list with ten thousand elements makes one log line of a megabyte.'],
      c: ['key', 'Safe by type (toString masks) beats safe by aspect.'], on: ['aspect'], bad: ['sink'], o: { mem: { c: ['r-1', '****1111', '500'], hl: [1] } }, note: 'record CardNumber(String value) { public String toString() { return "****"; } }', m: ['pay(r-1, card, 500)', '@Masked', '****1111'], hub: [['rest', 'logging-tracing']] },
    { tag: 'CASE', n: 'Idempotent', h: 'An aspect may also change the flow',
      p: ['A customer presses “pay” twice. In the third program `@Idempotent(keyIndex = 0)` makes sure that the second call with the same request number is not executed: the aspect finds the key, returns the stored receipt and never calls the target. The total is 700, not 1200. Cache, rate limit, lock and feature switch work in the same way.',
        'The program shows the idea, not a finished solution. With several servers the key belongs into a database table with a unique constraint or into Redis, and it has to be written **atomically** before the work begins; otherwise two parallel requests both find nothing. Also decide whether a failure is stored: usually not, so that the customer can try again.'],
      c: ['tip', 'Check and store must be one atomic step, otherwise double clicks still slip through.'], on: ['aspect', 'anno'], bad: ['caller'], f: [['caller', 'aspect', 'bad', 'r-1 again']], o: { mem: { c: ['pay:r-1 → receipt-500', 'pay:r-2 → receipt-700'], hl: [0] } }, note: 'INSERT INTO idempotency_key …   -- unique constraint decides', m: ['pay(r-1) twice', 'target once', '700 in total'], hub: [['rest', 'idempotency-keys']] },
    { tag: 'CODE', n: 'Testing', h: 'Test the rule without Spring, the pointcut with Spring',
      p: ['An aspect consists of two things that can break separately. The **logic** (what is recorded, is the exception passed on) is an ordinary class: call the advice directly with a small fake of `ProceedingJoinPoint`, no container needed. The **pointcut** needs a proxy; `AspectJProxyFactory` builds one without a context: `new AspectJProxyFactory(target).addAspect(aspect)`, then `getProxy()`.',
        'In addition one test per important method with a real context shows that the annotation is in effect in the application, that the starter is present and nobody calls through `this`. The bank contains the factory as a program. The most useful assertion is often the negative one: `count()` leaves no entry.'],
      c: ['tip', 'AspectJProxyFactory: a proxy in two lines, in milliseconds.'], on: ['aspect'], o: { mem: { c: ['logic: plain JUnit', 'pointcut: AspectJProxyFactory', 'wiring: context test'], hl: [1] } }, note: 'var f = new AspectJProxyFactory(target); f.addAspect(aspect); T p = f.getProxy();', m: ['unit test', 'proxy factory', 'pointcut checked'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'What an aspect costs and where it ends',
      p: ['The call through a proxy costs well under a microsecond; this is only relevant in loops with millions of calls. The aspect itself is more expensive: a database entry per call doubles the load. Collect entries or send them as an event after the commit if the business does not demand an immediate entry.',
        'Two limits concern threads and errors. An aspect around an `@Async` or reactive method measures only the **start**: the method returns a future at once. And an error in the aspect must not break the operation: a failed metric is to be logged and swallowed, a failed audit entry, depending on the law, stops the operation. Decide this consciously and write it down.'],
      c: ['warn', 'Timing a method that returns a CompletableFuture measures only the start, unless the aspect handles futures.'], on: ['aspect'], bad: ['sink'], o: { mem: { c: ['proxy: < 1 µs', 'DB entry: ms', 'future: only the start'], hl: [2] } }, note: 'result instanceof CompletableFuture<?> f ? f.whenComplete((r, e) → stop()) : stop()', m: ['async report()', '@Around', '0 ms measured'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program is a complete audit aspect with 25 lines and SpEL. The second one shows Micrometer’s ready-made aspects with the tags they produce. The third one combines masking and idempotency with a dynamic proxy in plain Java and runs in the browser.',
        'In an interview tell one real use with its trap: “We had an `@Audited` annotation; failures were missing at first, because the aspect wrote in the transaction that was rolled back.” That shows more than the definition of a join point.'],
      c: ['key', 'Declare at the method, implement once, record ids, rethrow.'], on: ['caller', 'anno', 'aspect', 'sink'], o: { mem: { c: ['declare', 'bind', 'evaluate', 'record', 'rethrow'], hl: [4] } }, note: '@Around("@annotation(audited)")', m: ['any method', 'one aspect', 'one place'],
      table: [['Concern', 'Take'], ['Audit', 'own annotation + aspect, ids only'], ['Time and errors', '@Timed, @Observed'], ['Cache, transaction, async, retry', 'Spring’s annotations'], ['Secrets in logs', 'a type with a masking toString()'], ['Double clicks', 'idempotency key, unique constraint'], ['HTTP headers, body', 'a filter, not an aspect']] },
  ],
  code: { title: 'JAVA', name: 'Audit.java', note: 'A custom annotation with a SpEL expression, an audit trail for success and failure.', lib: 'Spring Framework 7.1 + AspectJ',
    src: `import java.lang.annotation.*;
import java.util.*;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.context.annotation.*;
import org.springframework.context.expression.MethodBasedEvaluationContext;
import org.springframework.core.DefaultParameterNameDiscoverer;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.stereotype.*;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)                                  // without RUNTIME no aspect ever sees it
@interface Audited { String action(); String id() default ""; }

record Order(long id, String buyer, int cents) { }

@Service
class OrderService {
  @Audited(action = "ORDER_PLACED", id = "#result.id")
  public Order place(String buyer, int cents) {
    if (cents <= 0) throw new IllegalArgumentException("amount must be positive");
    return new Order(17, buyer, cents);
  }
  @Audited(action = "ORDER_CANCELLED", id = "#order.id")
  public void cancel(Order order, String cardNumber) { }
  public int count() { return 1; }
}

@Aspect @Component
class AuditAspect {
  private final SpelExpressionParser parser = new SpelExpressionParser();
  private final DefaultParameterNameDiscoverer names = new DefaultParameterNameDiscoverer();
  final List<String> trail = new ArrayList<>();

  @Around("@annotation(audited)")                                    // binds the annotation to the parameter
  Object audit(ProceedingJoinPoint call, Audited audited) throws Throwable {
    try {
      Object result = call.proceed();
      trail.add("OK     " + audited.action() + " id=" + id(call, audited, result));
      return result;
    } catch (Throwable t) {
      trail.add("FAILED " + audited.action() + " " + t.getClass().getSimpleName());
      throw t;                                                       // never swallow
    }
  }
  private Object id(ProceedingJoinPoint call, Audited audited, Object result) {
    if (audited.id().isEmpty()) return "-";
    var method = ((MethodSignature) call.getSignature()).getMethod();
    var ctx = new MethodBasedEvaluationContext(call.getTarget(), method, call.getArgs(), names);
    ctx.setVariable("result", result);
    return parser.parseExpression(audited.id()).getValue(ctx);
  }
}

@Configuration @EnableAspectJAutoProxy
@Import({OrderService.class, AuditAspect.class})
class Config { }

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var service = ctx.getBean(OrderService.class);
      Order o = service.place("ana", 4_990);
      service.cancel(o, "4111111111111111");
      service.count();
      try { service.place("bob", 0); } catch (IllegalArgumentException e) { System.out.println("caller: " + e.getMessage()); }
      ctx.getBean(AuditAspect.class).trail.forEach(System.out::println);
    }
  }
}`,
    out: `caller: amount must be positive
OK     ORDER_PLACED id=17
OK     ORDER_CANCELLED id=17
FAILED ORDER_PLACED IllegalArgumentException` },
  codes: [
    { title: 'JAVA', name: 'Metrics.java', note: 'Micrometer’s TimedAspect and CountedAspect and the tags they write.', lib: 'Spring Framework 7.1 + AspectJ + Actuator (Micrometer)',
    src: `import io.micrometer.core.annotation.*;
import io.micrometer.core.aop.*;
import io.micrometer.core.instrument.*;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.util.TreeSet;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Service;

@Service
class Checkout {
  @Timed(value = "checkout.time", extraTags = {"channel", "web"})
  public String pay(int cents) {
    if (cents > 10_000) throw new IllegalStateException("limit");
    return "paid " + cents;
  }
  @Counted("checkout.coupon")
  public void coupon(String code) { if (code.isBlank()) throw new IllegalArgumentException("empty"); }
}

@Configuration @EnableAspectJAutoProxy
@Import(Checkout.class)
class Config {
  @Bean MeterRegistry registry() { return new SimpleMeterRegistry(); }
  @Bean TimedAspect timed(MeterRegistry r) { return new TimedAspect(r); }       // Boot: only with its AspectJ starter
  @Bean CountedAspect counted(MeterRegistry r) { return new CountedAspect(r); }
}

public class Main {
  static void quietly(Runnable r) { try { r.run(); } catch (RuntimeException e) { System.out.println("caller: " + e.getMessage()); } }
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Checkout c = ctx.getBean(Checkout.class);
      System.out.println(c.pay(500));
      System.out.println(c.pay(900));
      quietly(() -> c.pay(50_000));
      c.coupon("XMAS");
      quietly(() -> c.coupon(""));
      var lines = new TreeSet<String>();
      for (Meter m : ctx.getBean(MeterRegistry.class).getMeters()) {
        var tags = new TreeSet<String>();
        m.getId().getTags().forEach(t -> tags.add(t.getKey() + "=" + t.getValue()));
        long n = m instanceof Timer t ? t.count() : (long) ((Counter) m).count();
        lines.add(m.getId().getName() + " " + tags + " count " + n);
      }
      lines.forEach(System.out::println);
    }
  }
}`,
    out: `paid 500
paid 900
caller: limit
caller: empty
checkout.coupon [class=Checkout, exception=IllegalArgumentException, method=coupon, result=failure] count 1
checkout.coupon [class=Checkout, exception=none, method=coupon, result=success] count 1
checkout.time [channel=web, class=Checkout, exception=IllegalStateException, method=pay] count 1
checkout.time [channel=web, class=Checkout, exception=none, method=pay] count 2` },
    { title: 'JAVA', name: 'MaskAndOnce.java', note: 'Masked parameters and idempotent calls with a dynamic proxy, in plain Java.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.PARAMETER) @interface Masked { }
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.METHOD) @interface Idempotent { int keyIndex(); }

interface Payments {
  @Idempotent(keyIndex = 0) String pay(String requestId, @Masked String card, int cents);
  String find(String requestId);
}

class RealPayments implements Payments {
  int charged;
  public String pay(String requestId, String card, int cents) { charged += cents; return "receipt-" + charged; }
  public String find(String requestId) { return requestId.isEmpty() ? null : "found"; }
}

class Aspects implements InvocationHandler {
  private final Object target; private final Map<String, Object> done = new HashMap<>();
  Aspects(Object target) { this.target = target; }

  public Object invoke(Object proxy, Method m, Object[] args) throws Throwable {
    System.out.println("-> " + m.getName() + describe(m, args));
    Idempotent once = m.getAnnotation(Idempotent.class);
    Object result;
    if (once == null) result = call(m, args);
    else {
      String key = m.getName() + ":" + args[once.keyIndex()];
      if (done.containsKey(key)) { System.out.println("   seen " + key + " before, not charged again"); result = done.get(key); }
      else { result = call(m, args); done.put(key, result); }
    }
    System.out.println("<- " + result);
    return result;
  }
  private Object call(Method m, Object[] args) throws Throwable {
    try { return m.invoke(target, args); } catch (InvocationTargetException e) { throw e.getCause(); }
  }
  static List<String> describe(Method m, Object[] args) {
    var out = new ArrayList<String>();
    for (int i = 0; i < args.length; i++) {
      boolean mask = m.getParameters()[i].isAnnotationPresent(Masked.class);
      String s = String.valueOf(args[i]);
      out.add(mask ? "****" + s.substring(Math.max(0, s.length() - 4)) : s);
    }
    return out;
  }
}

public class Main {
  public static void main(String[] args) {
    var real = new RealPayments();
    var p = (Payments) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {Payments.class}, new Aspects(real));
    p.pay("r-1", "4111111111111111", 500);
    p.pay("r-1", "4111111111111111", 500);                            // the client repeats the request
    p.pay("r-2", "5500000000000004", 200);
    p.find("r-2");
    System.out.println("charged in total: " + real.charged);
  }
}`,
    out: `-> pay[r-1, ****1111, 500]
<- receipt-500
-> pay[r-1, ****1111, 500]
   seen pay:r-1 before, not charged again
<- receipt-500
-> pay[r-2, ****0004, 200]
<- receipt-700
-> find[r-2]
<- found
charged in total: 700` },
  ],
  quiz: [
    ['The aspect with `@annotation(audited)` never fires, although the method is annotated. What is the most likely cause in the annotation?', ['Too many attributes', 'A lower-case name', '@Target is METHOD', 'RetentionPolicy.RUNTIME is missing'], 3, 'The default CLASS is not visible to reflection.'],
    ['Why is a user id a bad tag for a metric?', ['It is personal data only', 'Every value creates a new time series', 'Tags must be numbers', 'Micrometer rejects it'], 1, 'Cardinality explosion.'],
    ['The FAILED entries are missing in the audit table. Why?', ['They were rolled back with the business transaction', 'The table is too small', 'Exceptions skip aspects', '@Around does not see exceptions'], 0, 'Write failures in a transaction of their own.'],
  ],
  cheat: ['@Retention(RUNTIME), or no aspect sees it.', '@Around("@annotation(x)") binds the annotation.', 'SpEL in attributes: #param.id, #result.id; never from user input.', 'Record ids and outcome, never contents; rethrow the original.', 'Failures: REQUIRES_NEW. Successes that must exist: same transaction.', '@Timed/@Counted need TimedAspect/CountedAspect beans; @Observed = metric + span.', 'Tags: few values only.', 'AspectJProxyFactory tests a pointcut without a context.'],
}),
'scheduling': lesson({
  min: 26,
  learn: ['Read and write Spring’s six-field cron expressions', 'Explain fixedRate, fixedDelay and cron when a run takes too long', 'Know what happens after an exception and with one thread', 'Handle time zones and the switch to summer time', 'Run a job only once on several servers with ShedLock', 'Say when Quartz is worth its tables'],
  met: ['Trigger', 'Thread', 'Runs'],
  boxes: [['trigger', 'Trigger', 'clock', 'cron, rate, delay'], ['pool', 'Scheduler', 'cpu', 'default: 1 thread'], ['job', 'Job', 'code', '@Scheduled method'], ['lock', 'Lock', 'lock', 'one of many servers']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TIMELINE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Every night at three the report was sent, twice',
      p: ['A method with `@Scheduled(cron = "0 0 3 * * *")` works perfectly for a year. Then the application gets a second server for reliability, and from the next morning on every customer receives two reports. Nobody has changed the job. The annotation simply means: **this process** starts the method, and now there are two processes.',
        'Scheduling looks like one line of code, but it raises five questions: when exactly, in which time zone, on which thread, what after an error, and how often in total when there are several servers. This lesson answers them one after the other with programs whose clock we partly turn ourselves.'],
      c: ['key', '@Scheduled is per process. Three servers mean three runs.'], on: ['trigger', 'job'], bad: ['lock'], o: { mem: { c: ['03:00 server A', '03:00 server B'], hl: [1] } }, note: '@Scheduled(cron = "0 0 3 * * *")', m: ['03:00', '1 per server', '2'], hub: [['docker', 'scheduling']] },
    { tag: 'CONCEPT', n: 'Switch it on', h: '@EnableScheduling and a method without parameters',
      p: ['`@EnableScheduling` on a configuration class registers a post-processor that looks for `@Scheduled` on all beans. The method takes no parameters, its return value is ignored, and it may be package-private. Because the framework calls it, the method usually only delegates to a service: then the work can also be started by hand or in a test.',
        'Exactly one of `cron`, `fixedRate` and `fixedDelay` must be given; the annotation may be repeated. For values from the configuration there are text variants: `fixedRateString = "PT10M"` or `cron = "${report.cron:-}"`. The minus sign is a special value and switches the job off, practical for tests and for single environments.'],
      c: ['tip', 'Make the schedule configurable: cron = "${report.cron:-}" is off unless configured.'], on: ['trigger', 'job'], f: [['trigger', 'job', 'good', 'calls']], o: { mem: { c: ['cron', 'fixedRate', 'fixedDelay'], hl: [0] } }, note: '@Scheduled(fixedRateString = "PT10M", initialDelayString = "PT1H")', m: ['1 of 3 kinds', 'scheduler', 'no parameters'] },
    { tag: 'CONCEPT', n: 'Rate or delay', h: 'fixedRate counts from the start, fixedDelay from the end',
      p: ['`fixedRate = 10` plans the starts at 0, 10, 20, 30. `fixedDelay = 10` waits ten units after the **end** of a run. With runs of two units the last program shows `[0, 10, 20, 30, 40]` against `[0, 12, 24, 36, 48]`: the delay drifts, the rate keeps the beat.',
        'Take the delay when a pause is what matters, such as polling a table or a foreign service: there will never be two requests in immediate succession. Take the rate when the beat matters, such as a measurement every minute. When in doubt take the delay, because it cannot build up a backlog.'],
      c: ['key', 'Rate: start to start. Delay: end to start.'], on: ['trigger'], o: { mem: { c: ['rate 0 10 20 30', 'delay 0 12 24 36'], hl: [1] } }, note: 'fixedRate = 10 → [0, 10, 20]   ·   fixedDelay = 10 → [0, 12, 24]', m: ['every 10', 'run takes 2', 'drift of 2'],
      table: [['', 'Normal run (2)', 'One run takes 25'], ['fixedRate', '0 10 20 30 40', '0 10 35 37 40'], ['fixedDelay', '0 12 24 36 48', '0 12 47 59 71'], ['cron', '0 10 20 30 40', '0 10 40 50 60']] },
    { tag: 'PROBLEM', n: 'Slow run', h: 'What happens when a run takes longer than the interval',
      p: ['The same job never runs in parallel with itself, whichever kind you choose. With `fixedRate` the missed runs are caught up: in the example the slow run ends at 35, so the ones planned for 20 and 30 start immediately one after the other at 35 and 37. After an hour of blockage that can be sixty calls in a row.',
        'With `cron` missed times are lost: the next start is the next matching moment after the end, here 40. With `fixedDelay` the pause simply starts later. So after a database failure of ten minutes the three kinds behave quite differently, and only `fixedRate` hits the database with everything at once when it has just recovered.'],
      c: ['warn', 'fixedRate catches up. After a long blockage the missed runs follow without a pause.'], on: ['trigger'], bad: ['job'], o: { mem: { c: ['10 → 35 (slow)', '35 catch-up', '37 catch-up', '40 on time'], hl: [1, 2] } }, note: 'slow    rate  [0, 10, 35, 37, 40]', m: ['fixedRate', 'busy until 35', '2 at once'] },
    { tag: 'CONCEPT', n: 'Cron', h: 'Six fields: second, minute, hour, day, month, weekday',
      p: ['Unix cron has five fields, Spring has **six**, the seconds come first. `*/5 * * * *` from a crontab is therefore invalid, as the first program shows; `0 */5 * * * *` is right. The most frequent expensive mistake is a star too many: `* 0 3 * * *` runs sixty times, once per second of the minute 3:00.',
        'Allowed are lists `1,15`, ranges `MON-FRI`, steps `*/15`, and since Spring 5.3 the characters `L` (last day), `LW` (last weekday), `MON#1` (first Monday) and `15W`. There are also macros such as `@daily` and `@hourly`. Test every expression with `CronExpression.parse(…).next(…)`, as in the program: three lines that prevent an embarrassing night.'],
      v: 'Spring 5.3: L, W, #, macros', c: ['warn', 'The first field is seconds. A star there means sixty runs.'], on: ['trigger'], o: { mem: { c: ['0 sec', '0 min', '3 hour', '* day', '* month', 'MON-FRI'], hl: [0] } }, note: '"0 */15 * * * *"  → 00:00, 00:15, 00:30', m: ['0 0 3 * * *', '6 fields', '1 per day'],
      table: [['Expression', 'Meaning'], ['0 */15 * * * *', 'every quarter of an hour'], ['0 0 6 * * MON-FRI', 'working days at 6:00'], ['0 0 0 L * *', 'last day of the month'], ['0 0 9 * * MON#1', 'first Monday, 9:00'], ['0 0 18 LW * *', 'last weekday of the month'], ['0 0 0 30 2 *', 'never']] },
    { tag: 'CASE', n: 'Time zone', h: 'Three o’clock where? And half past two does not exist',
      p: ['Without a specification the time zone of the JVM applies. In containers this is almost always **UTC**, on your laptop the local one. The job then runs at 4:00 or 5:00 in Berlin. Write `zone = "Europe/Berlin"`; the program shows with `CronTrigger` that 9:00 in Kolkata is 3:30 UTC.',
        'On 28 March 2027 the clocks in Berlin jump from 2:00 to 3:00. A job at 2:30 is **skipped** on this day; in the output the 28th is missing. In autumn, the hour between two and three comes twice. So plan daily jobs outside of 1:00 to 3:00 local time, or in UTC if the wall clock does not matter for the business.'],
      c: ['warn', 'Never schedule between 1:00 and 3:00 local time: the hour can be missing or come twice.'], on: ['trigger'], bad: ['job'], o: { mem: { c: ['27.3. 02:30 +01', '28.3. —', '29.3. 02:30 +02'], hl: [1] } }, note: '@Scheduled(cron = "0 0 9 * * *", zone = "Asia/Kolkata")', m: ['0 30 2 * * *', 'Berlin, 28 March', '0'] },
    { tag: 'PROBLEM', n: 'One thread', h: 'By default all jobs share a single thread',
      p: ['Spring Boot creates a `ThreadPoolTaskScheduler` with **one** thread, name prefix `scheduling-`. If the import job takes forty minutes, the heartbeat every ten seconds pauses for forty minutes, and monitoring reports a dead application. In the second program three runs of one job appear on the same thread `jobs-1`.',
        'Set `spring.task.scheduling.pool.size` to about the number of jobs that may overlap. With `spring.threads.virtual.enabled=true` Boot uses a `SimpleAsyncTaskScheduler`, which starts each fixed-rate and cron run on a new virtual thread, so nothing waits. Careful: there a cron or fixed-rate job **can** overlap with itself, because the scheduler only hands over and does not wait.'],
      c: ['warn', 'Default pool size 1: a slow job blocks all the others.'], on: ['job'], bad: ['pool'], o: { mem: { c: ['scheduling-1: import (40 min)', 'waiting: heartbeat', 'waiting: cleanup'], hl: [0] } }, note: 'spring.task.scheduling.pool.size=4', m: ['3 jobs', '1 thread', 'one at a time'] },
    { tag: 'CONCEPT', n: 'Exceptions', h: 'After an exception the schedule goes on',
      p: ['In the second program the first run throws an exception. The error handler reports it, and runs two and three take place all the same. That is Spring’s behaviour for repeated tasks: `LOG_AND_SUPPRESS_ERROR_HANDLER`. The bare `ScheduledExecutorService` of the JDK is different: there **one** exception ends the series for good, silently.',
        'So the job stays alive, but does anybody notice that it has been failing for three weeks? An error in the log is not an alarm. Record the time of the last **success** as a metric and alarm when it gets too old. This also catches the other case: the job that does not run at all any more and therefore writes no errors.'],
      c: ['key', 'Alarm on “last success too long ago”, not on an error line.'], on: ['pool', 'job'], f: [['job', 'pool', 'bad', 'exception']], o: { mem: { c: ['run 1 ✗ logged', 'run 2 ✓', 'run 3 ✓'], hl: [0] } }, note: 's.setErrorHandler(t -> …)', m: ['fixedDelay', 'first run fails', '3 of 3 take place'], hub: [['sys', 'observability']] },
    { tag: 'SOLUTION', n: 'ShedLock', h: 'A row in the database decides who may run',
      p: ['ShedLock is a small library for exactly one purpose: on several servers **at most one** at a time executes the job. Before the run it tries to write a row with the name of the job and `lock_until`. Whoever succeeds works, the others skip this run; they do not wait. In the third program node A builds the report and node B does nothing.',
        'You write `@SchedulerLock(name = "nightly-report", lockAtMostFor = "30m", lockAtLeastFor = "5m")` next to `@Scheduled`, plus `@EnableSchedulerLock` and a `LockProvider` for JDBC, Redis, MongoDB and others. The name must be unique in the whole system. The servers need clocks that are approximately equal; the JDBC provider can use the time of the database with `usingDbTime()`.'],
      c: ['key', 'ShedLock does not schedule. It only prevents the second run.'], on: ['trigger', 'job', 'lock'], f: [['job', 'lock', 'good', 'INSERT / UPDATE']], o: { mem: { c: ['nightly-report', 'lock_until 03:30', 'locked_by A'], hl: [2] } }, note: '@SchedulerLock(name = "nightly-report", lockAtMostFor = "30m", lockAtLeastFor = "5m")', m: ['03:00', 'A and B', 'A only'] },
    { tag: 'THEORY', n: 'Two durations', h: 'lockAtMostFor and lockAtLeastFor protect against different things',
      p: ['`lockAtMostFor` is the safety net for a crash: the server dies and cannot release the lock, so it expires by itself. In the program node B runs only 31 minutes later. The value must be **clearly longer** than the longest normal run; if it is shorter, a second server starts while the first is still working.',
        '`lockAtLeastFor` protects against clocks that differ. The job takes 200 milliseconds, server B’s clock is two seconds slow: without a minimum B would find a free lock and run again. At 03:02 in the output node B gets nothing for this reason. Even so, write the job so that a second run does no harm; a lock with an expiry time is never a guarantee.'],
      c: ['warn', 'A lock with expiry can be held by two: a long pause of the first is enough. Keep jobs idempotent.'], on: ['lock'], bad: ['job'], o: { mem: { c: ['at most 30 min: crash', 'at least 5 min: clock skew'], hl: [0, 1] } }, note: 'new LockConfiguration(now, "nightly-report", ofMinutes(30), ofMinutes(5))', m: ['crash at 03:00', 'expires 03:30', 'B at 03:31'], hub: [['sys', 'clocks-ordering']] },
    { tag: 'CONCEPT', n: 'Quartz', h: 'Quartz: jobs that live in the database',
      p: ['Quartz separates the `JobDetail` (what, with which data) from the `Trigger` (when). One job can have several triggers, as in the fifth program. With the JDBC job store both are in tables: jobs survive a restart, can be created at run time (“remind customer 4711 on Friday”), and a cluster shares them, each firing only once.',
        'For missed times there are misfire rules per trigger: catch up once or skip. `@DisallowConcurrentExecution` prevents overlaps of a job key. Its cron dialect also has six fields, but demands a `?` for either day or weekday; `0 0 8 1 * *` is invalid there. In Boot: `spring-boot-starter-quartz` and `spring.quartz.job-store-type=jdbc`.'],
      c: ['tip', 'Jobs per customer, created by users, or a history needed? Then Quartz (or db-scheduler, JobRunr).'], on: ['trigger', 'job', 'lock'], o: { mem: { c: ['JobDetail invoice.billing', 'Trigger three-times', 'Trigger monthly'], hl: [0] } }, note: 'cronSchedule("0 0 8 1 * ?").withMisfireHandlingInstructionFireAndProceed()', m: ['2 triggers', '2 workers', '1 per firing'],
      table: [['', '@Scheduled', '+ ShedLock', 'Quartz (JDBC)'], ['Several servers', 'runs on each', 'at most one', 'one, shared among them'], ['Missed while down', 'lost', 'lost', 'misfire rule'], ['New jobs at run time', 'by code, in memory', 'the same', 'yes, stored'], ['Tables', '0', '1', '11']] },
    { tag: 'CASE', n: 'Shutdown', h: 'A deployment in the middle of the run',
      p: ['At 3:10 a new version is deployed, and the nightly job has processed half of its 80,000 rows. By default the scheduler interrupts running jobs when the context closes. With `spring.task.scheduling.shutdown.await-termination=true` and a period it waits, but Kubernetes kills the process after 30 seconds anyway unless you extend `terminationGracePeriodSeconds`.',
        'So the job itself has to cope. Work in small portions, commit after each, and remember where you are, for example with a status column. Check `Thread.currentThread().isInterrupted()` between the portions. Then the next run continues at the right place, and an aborted night costs minutes. For large amounts of data, Spring Batch offers precisely that, with restart and statistics.'],
      c: ['key', 'Portions + progress in the database = abort at any time without damage.'], on: ['job'], bad: ['pool'], o: { mem: { c: ['1–1000 ✓', '1001–2000 ✓', '2001 … aborted', 'next run: from 2001'], hl: [3] } }, note: 'UPDATE … SET status = \'DONE\' WHERE id IN (…)   -- after every portion', m: ['SIGTERM 03:10', '30 s', 'continue later'] },
    { tag: 'CODE', n: 'Testing', h: 'Do not wait for the clock in a test',
      p: ['Test three things separately. The **work**: call the service method directly. The **schedule**: feed the cron expression into `CronExpression` and compare the next three dates, including a Friday evening and the end of the month. The **registration**: `ScheduledTaskHolder` lists all planned tasks, as in the second program, so a test can check that the nightly job is really there.',
        'In all other tests the jobs should not run, because they change data in the background and make tests fail at random. Use `cron = "${…:-}"` without a value in the test configuration, or put `@EnableScheduling` into a configuration class of its own with `@ConditionalOnProperty` and switch it off in the test profile.'],
      c: ['tip', 'Background jobs in tests are a classic source of flaky builds: switch them off.'], on: ['trigger', 'job'], dim: ['pool'], o: { mem: { c: ['work: direct call', 'when: CronExpression', 'registered: ScheduledTaskHolder'], hl: [1] } }, note: 'ctx.getBean(ScheduledTaskHolder.class).getScheduledTasks()', m: ['test', 'no waiting', 'milliseconds'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The programs: cron expressions with dates, registration and errors, ShedLock with a clock we turn, the three strategies as a calculation, and Quartz. The calculation runs in your browser; change the durations and predict the list before you start it.',
        'In an interview, “How do you run a job on three servers only once?” is the question that comes for certain. Name ShedLock with both durations, say that a lock is no guarantee, and end with idempotent work.'],
      c: ['key', 'When, where on the clock, on which thread, after an error, on how many servers.'], on: ['trigger', 'pool', 'job', 'lock'], o: { mem: { c: ['when', 'zone', 'thread', 'error', 'servers'], hl: [4] } }, note: '@Scheduled + @SchedulerLock + idempotent work', m: ['job', '5 questions', 'once'],
      table: [['Situation', 'Take'], ['A pause between runs', 'fixedDelay'], ['A steady beat', 'fixedRate'], ['Wall-clock time', 'cron with zone'], ['Several servers', 'ShedLock'], ['Jobs created by users', 'Quartz'], ['Millions of rows', 'Spring Batch'], ['Once after the start', 'ApplicationReadyEvent']] },
  ],
  code: { title: 'JAVA', name: 'Cron.java', note: 'Cron expressions with their next dates, summer time and time zones.', lib: 'Spring Framework 7.1',
    src: `import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import org.springframework.scheduling.support.*;

public class Main {
  static final DateTimeFormatter F = DateTimeFormatter.ofPattern("EEE dd MMM uuuu HH:mm:ss", Locale.ENGLISH);
  static void next(String cron, LocalDateTime from, int n) {
    var e = CronExpression.parse(cron);
    var out = new StringJoiner(" | ");
    LocalDateTime t = from;
    for (int i = 0; i < n && (t = e.next(t)) != null; i++) out.add(F.format(t));
    System.out.println(cron + "\\n    " + out);
  }
  public static void main(String[] args) {
    var from = LocalDateTime.of(2027, 1, 29, 23, 50);                 // a Friday
    next("0 */15 * * * *", from, 3);
    next("0 0 6 * * MON-FRI", from, 3);
    next("0 0 0 L * *", from, 3);                                     // last day of the month
    next("0 0 9 * * MON#1", from, 2);                                 // first Monday
    next("0 0 18 LW * *", from, 2);                                   // last weekday of the month
    next("@daily", from, 2);
    next("0 0 0 29 2 *", from, 2);
    next("0 0 0 30 2 *", from, 2);
    for (String bad : List.of("*/5 * * * *", "0 0 25 * * *", "@noon"))
      System.out.println(bad + " -> valid: " + CronExpression.isValidExpression(bad));

    var berlin = ZoneId.of("Europe/Berlin");
    var cron = CronExpression.parse("0 30 2 * * *");
    ZonedDateTime t = ZonedDateTime.of(2027, 3, 27, 0, 0, 0, 0, berlin);   // the clock jumps from 2:00 to 3:00 on the 28th
    for (int i = 0; i < 3; i++) { t = cron.next(t); System.out.println("Berlin " + t.toOffsetDateTime()); }
    var trigger = new CronTrigger("0 0 9 * * *", ZoneId.of("Asia/Kolkata"));
    var ctx = new SimpleTriggerContext(Clock.fixed(Instant.parse("2027-01-29T00:00:00Z"), ZoneOffset.UTC));
    System.out.println("9:00 in Kolkata = " + trigger.nextExecution(ctx));
  }
}`,
    out: `0 */15 * * * *
    Sat 30 Jan 2027 00:00:00 | Sat 30 Jan 2027 00:15:00 | Sat 30 Jan 2027 00:30:00
0 0 6 * * MON-FRI
    Mon 01 Feb 2027 06:00:00 | Tue 02 Feb 2027 06:00:00 | Wed 03 Feb 2027 06:00:00
0 0 0 L * *
    Sun 31 Jan 2027 00:00:00 | Sun 28 Feb 2027 00:00:00 | Wed 31 Mar 2027 00:00:00
0 0 9 * * MON#1
    Mon 01 Feb 2027 09:00:00 | Mon 01 Mar 2027 09:00:00
0 0 18 LW * *
    Fri 26 Feb 2027 18:00:00 | Wed 31 Mar 2027 18:00:00
@daily
    Sat 30 Jan 2027 00:00:00 | Sun 31 Jan 2027 00:00:00
0 0 0 29 2 *
    Tue 29 Feb 2028 00:00:00 | Sun 29 Feb 2032 00:00:00
0 0 0 30 2 *
    
*/5 * * * * -> valid: false
0 0 25 * * * -> valid: false
@noon -> valid: false
Berlin 2027-03-27T02:30+01:00
Berlin 2027-03-29T02:30+02:00
Berlin 2027-03-30T02:30+02:00
9:00 in Kolkata = 2027-01-29T03:30:00Z` },
  codes: [
    { title: 'JAVA', name: 'Jobs.java', note: '@Scheduled with an exception, the list of planned tasks and a dynamic job.', lib: 'Spring Framework 7.1',
    src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.context.annotation.*;
import org.springframework.context.support.PropertySourcesPlaceholderConfigurer;
import org.springframework.scheduling.annotation.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.scheduling.config.*;
import org.springframework.scheduling.support.PeriodicTrigger;

class Jobs {
  final AtomicInteger runs = new AtomicInteger();
  final CountDownLatch three = new CountDownLatch(3);
  final Set<String> threads = ConcurrentHashMap.newKeySet();

  @Scheduled(fixedDelay = 20, timeUnit = TimeUnit.MILLISECONDS)
  void failing() {
    threads.add(Thread.currentThread().getName());
    int n = runs.incrementAndGet();
    three.countDown();
    if (n == 1) throw new IllegalStateException("first run fails");   // logged, the schedule goes on
  }
  @Scheduled(cron = "0 0 3 * * *", zone = "Europe/Berlin") void nightly() { }
  @Scheduled(cron = "\${report.cron:-}") void switchedOff() { }        // "-" disables the job
  @Scheduled(fixedRateString = "PT10M", initialDelayString = "PT1H") void refresh() { }
}

@Configuration @EnableScheduling
@Import(Jobs.class)
class Config {
  @Bean static PropertySourcesPlaceholderConfigurer placeholders() { return new PropertySourcesPlaceholderConfigurer(); }
  @Bean ThreadPoolTaskScheduler taskScheduler() {
    var s = new ThreadPoolTaskScheduler();
    s.setPoolSize(1);
    s.setThreadNamePrefix("jobs-");
    s.setErrorHandler(t -> System.out.println("handler: " + t.getMessage()));
    return s;
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Jobs jobs = ctx.getBean(Jobs.class);
      System.out.println("three runs: " + jobs.three.await(10, TimeUnit.SECONDS) + " on " + jobs.threads);
      var tasks = new TreeSet<String>();
      for (ScheduledTask t : ctx.getBean(ScheduledTaskHolder.class).getScheduledTasks())
        tasks.add(switch (t.getTask()) {
          case CronTask c -> "cron " + c.getExpression();
          case FixedDelayTask d -> "fixed delay " + d.getIntervalDuration();
          case FixedRateTask r -> "fixed rate " + r.getIntervalDuration() + " after " + r.getInitialDelayDuration();
          default -> "other";
        });
      tasks.forEach(System.out::println);

      var scheduler = ctx.getBean(ThreadPoolTaskScheduler.class);      // the same thing from code
      var twice = new CountDownLatch(2);
      ScheduledFuture<?> f = scheduler.schedule(twice::countDown, new PeriodicTrigger(Duration.ofMillis(10)));
      System.out.println("dynamic job ran twice: " + twice.await(10, TimeUnit.SECONDS));
      f.cancel(false);
      System.out.println("cancelled: " + f.isCancelled());
    }
  }
}`,
    out: `handler: first run fails
three runs: true on [jobs-1]
cron 0 0 3 * * *
fixed delay PT0.02S
fixed rate PT10M after PT1H
dynamic job ran twice: true
cancelled: true` },
    { title: 'JAVA', name: 'ShedLock.java', note: 'Two servers, one row in the database, a crash and a clock we turn ourselves.', lib: 'Spring Framework 7.1 + JDBC + ShedLock 7',
    src: `import java.time.*;
import java.util.*;
import javax.sql.DataSource;
import net.javacrumbs.shedlock.core.*;
import net.javacrumbs.shedlock.provider.jdbctemplate.JdbcTemplateLockProvider;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  static Instant now = Instant.parse("2027-01-01T03:00:00Z");
  static class Node {                                                // one instance of the application
    final String name; final LockingTaskExecutor executor;
    Node(String name, LockProvider p) { this.name = name; executor = new DefaultLockingTaskExecutor(p); }
    void nightly() {
      var lock = new LockConfiguration(now, "nightly-report", Duration.ofMinutes(30), Duration.ofMinutes(5));  // at most, at least
      executor.executeWithLock((Runnable) () -> System.out.println(name + " builds the report"), lock);
    }
  }
  public static void main(String[] args) {
    DataSource ds = new DriverManagerDataSource("jdbc:h2:mem:jobs;DB_CLOSE_DELAY=-1");
    var jdbc = new JdbcTemplate(ds);
    jdbc.execute("CREATE TABLE shedlock(name VARCHAR(64) PRIMARY KEY, lock_until TIMESTAMP, locked_at TIMESTAMP, locked_by VARCHAR(255))");
    ClockProvider.setClock(new Clock() {                              // a clock we can turn
      public ZoneId getZone() { return ZoneOffset.UTC; }
      public Clock withZone(ZoneId z) { return this; }
      public Instant instant() { return now; }
    });
    var a = new Node("node A", new JdbcTemplateLockProvider(ds));
    var b = new Node("node B", new JdbcTemplateLockProvider(ds));

    System.out.println("03:00");  a.nightly(); b.nightly();
    System.out.println("  rows " + jdbc.queryForObject("SELECT COUNT(*) FROM shedlock", Integer.class));
    now = now.plusSeconds(120);
    System.out.println("03:02");  b.nightly();                        // still inside “at least 5 minutes”
    now = now.plusSeconds(240);
    System.out.println("03:06");  b.nightly(); a.nightly();

    now = now.plus(Duration.ofDays(1));
    System.out.println("next day, node A crashes while it holds the lock");
    var provider = new JdbcTemplateLockProvider(ds);
    provider.lock(new LockConfiguration(now, "nightly-report", Duration.ofMinutes(30), Duration.ZERO));   // never unlocked
    b.nightly();
    now = now.plus(Duration.ofMinutes(31));
    System.out.println("31 minutes later");  b.nightly();
  }
}`,
    out: `03:00
node A builds the report
  rows 1
03:02
03:06
node B builds the report
next day, node A crashes while it holds the lock
31 minutes later
node B builds the report` },
    { title: 'JAVA', name: 'Strategies.java', note: 'fixedRate, fixedDelay and cron as pure arithmetic: what happens after a slow run?', src: `import java.util.*;

public class Main {
  // One thread. Each run i takes durations[i] units. Returns the start times.
  static List<Integer> fixedRate(int period, int... durations) {
    var starts = new ArrayList<Integer>();
    int free = 0;
    for (int i = 0; i < durations.length; i++) {
      int start = Math.max(i * period, free);                        // planned time, or as soon as the thread is free
      starts.add(start);
      free = start + durations[i];
    }
    return starts;
  }
  static List<Integer> fixedDelay(int delay, int... durations) {
    var starts = new ArrayList<Integer>();
    int start = 0;
    for (int d : durations) { starts.add(start); start += d + delay; }   // counts from the end of the run
    return starts;
  }
  static List<Integer> cron(int every, int horizon, int... durations) {   // starts only at full multiples of \`every\`
    var starts = new ArrayList<Integer>();
    int start = 0;
    for (int d : durations) {
      if (start > horizon) break;
      starts.add(start);
      start = ((start + d) / every + 1) * every;                     // the next multiple after the end; missed ones are lost
    }
    return starts;
  }
  public static void main(String[] args) {
    int[] normal = {2, 2, 2, 2, 2}, oneSlow = {2, 25, 2, 2, 2};
    System.out.println("normal  rate  " + fixedRate(10, normal));
    System.out.println("normal  delay " + fixedDelay(10, normal));
    System.out.println("normal  cron  " + cron(10, 100, normal));
    System.out.println("slow    rate  " + fixedRate(10, oneSlow));
    System.out.println("slow    delay " + fixedDelay(10, oneSlow));
    System.out.println("slow    cron  " + cron(10, 100, oneSlow));
  }
}`,
    out: `normal  rate  [0, 10, 20, 30, 40]
normal  delay [0, 12, 24, 36, 48]
normal  cron  [0, 10, 20, 30, 40]
slow    rate  [0, 10, 35, 37, 40]
slow    delay [0, 12, 47, 59, 71]
slow    cron  [0, 10, 40, 50, 60]` },
    { title: 'JAVA', name: 'Quartz.java', note: 'One job, two triggers, job data and the ? in Quartz cron.', lib: 'Quartz 2.5 (with Spring Framework 7.1)',
    src: `import java.util.*;
import java.util.concurrent.*;
import org.quartz.*;
import org.quartz.impl.StdSchedulerFactory;
import static org.quartz.JobBuilder.newJob;
import static org.quartz.TriggerBuilder.newTrigger;
import static org.quartz.SimpleScheduleBuilder.simpleSchedule;
import static org.quartz.CronScheduleBuilder.cronSchedule;

@DisallowConcurrentExecution                                         // one run at a time per job key
@PersistJobDataAfterExecution                                        // changes in the data map survive the run
public class Main implements Job {
  static final BlockingQueue<String> LOG = new LinkedBlockingQueue<>();
  public void execute(JobExecutionContext ctx) {
    JobDataMap data = ctx.getJobDetail().getJobDataMap();
    int run = data.getInt("run") + 1;
    data.put("run", run);
    LOG.add("invoice job for " + data.getString("customer") + ", run " + run);
  }
  public static void main(String[] args) throws Exception {
    var p = new Properties();
    p.put("org.quartz.scheduler.instanceName", "demo");
    p.put("org.quartz.threadPool.threadCount", "2");
    p.put("org.quartz.jobStore.class", "org.quartz.simpl.RAMJobStore");  // JobStoreTX: jobs live in the database
    Scheduler s = new StdSchedulerFactory(p).getScheduler();
    JobDetail job = newJob(Main.class).withIdentity("invoice", "billing").usingJobData("customer", "ana").usingJobData("run", 0).storeDurably().build();
    Trigger soon = newTrigger().withIdentity("three-times").forJob(job).startNow()
        .withSchedule(simpleSchedule().withIntervalInMilliseconds(30).withRepeatCount(2)).build();
    Trigger monthly = newTrigger().withIdentity("monthly").forJob(job)
        .withSchedule(cronSchedule("0 0 8 1 * ?").withMisfireHandlingInstructionFireAndProceed()).build();
    s.scheduleJob(job, Set.of(soon, monthly), true);                   // one job, two triggers
    s.start();
    for (int i = 0; i < 3; i++) System.out.println(LOG.poll(10, TimeUnit.SECONDS));
    System.out.println("cron needs a ? : " + org.quartz.CronExpression.isValidExpression("0 0 8 1 * *"));
    s.pauseTrigger(monthly.getKey());
    System.out.println("monthly is " + s.getTriggerState(monthly.getKey()));
    s.shutdown(true);
    System.out.println("shut down: " + s.isShutdown());
  }
}`,
    out: `invoice job for ana, run 1
invoice job for ana, run 2
invoice job for ana, run 3
cron needs a ? : false
monthly is PAUSED
shut down: true` },
  ],
  quiz: [
    ['How often does `@Scheduled(cron = "* 0 3 * * *")` run per day?', ['Once', '60 times', '3 times', '3600 times'], 1, 'Every second of the minute 3:00.'],
    ['A `fixedRate` job of 10 s was blocked for 60 s. What happens then?', ['The missed runs are lost', 'The job is switched off', 'The missed runs follow without a pause', 'An exception'], 2, 'fixedRate catches up; cron does not.'],
    ['What is `lockAtMostFor` in ShedLock for?', ['It releases the lock if the server crashes', 'It limits the run time of the job', 'It delays the start', 'It sets the time zone'], 0, 'It does not stop a job that takes too long.'],
  ],
  cheat: ['Six fields, seconds first: 0 0 3 * * *.', 'fixedRate: start to start, catches up. fixedDelay: end to start. cron: missed times are lost.', 'Always give a zone; avoid 1:00 to 3:00.', 'Boot: one scheduler thread; spring.task.scheduling.pool.size.', 'Exceptions are logged, the schedule continues; alarm on the last success.', 'Several servers: ShedLock, at most > longest run, at least > clock skew.', 'Quartz: jobs and triggers in tables, misfire rules, needs ?.', 'cron = "-" switches a job off.'],
}),
'async': lesson({
  min: 26,
  learn: ['Say what @Async really does and which return types are allowed', 'Configure the executor instead of accepting the default', 'Explain core size, queue and maximum in the right order', 'Never lose an exception from a background task', 'Carry user, trace id and other context to the other thread', 'Decide between @Async, virtual threads and a message queue'],
  met: ['Caller', 'Worker', 'Waiting'],
  boxes: [['caller', 'Caller', 'user', 'request thread'], ['proxy', 'Proxy', 'layers', 'submits, returns at once'], ['pool', 'Executor', 'cpu', 'core, queue, max'], ['work', 'Method', 'code', 'runs later']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THREADS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Must the customer wait for the e-mail?',
      p: ['An order is saved in 20 milliseconds. Then the application sends a confirmation, and the mail server needs two seconds. The customer stares at a turning wheel for two seconds although the order has long been in the database. If the mail server is down, the order even fails, for a reason that has nothing to do with it.',
        'The obvious idea is to let another thread send the mail. In Spring that is one annotation: `@Async`. It is written quickly and is wrong just as quickly: the default pool swallows a thousand tasks without a limit, exceptions vanish, the user is missing on the other thread, and a restart loses everything that was still waiting.'],
      c: ['key', '@Async makes the answer faster, not the work. And the work can now get lost.'], on: ['caller'], bad: ['work'], o: { mem: { c: ['save 20 ms', 'mail 2000 ms'], hl: [1] } }, note: 'orderRepository.save(o); mail.send(o);   // 2020 ms', m: ['waits', 'same thread', '2020 ms'], hub: [['kafka', 'kafka-vs-queues']] },
    { tag: 'CONCEPT', n: 'What happens', h: '@Async: the proxy hands the call to an executor',
      p: ['With `@EnableAsync`, Spring puts a proxy around beans with `@Async`. The proxy packs the call into a task, gives it to an executor and returns immediately. In the first program the caller is `main`, and the method runs on `mail-1`. The caller continues while the method has perhaps not even started.',
        'Since a proxy is at work, all of its rules apply. `shortcut()` calls `this.send()`, and the output says `sent to self on main`: no other thread, no warning. Private and final methods do not work either. And in the same way as with transactions: an object created with `new` runs everything synchronously, which is actually convenient for unit tests.'],
      c: ['warn', 'Called via this, an @Async method runs synchronously on the thread of the caller.'], on: ['caller', 'proxy', 'pool', 'work'], f: [['caller', 'proxy', 'good', 'send(ana)'], ['proxy', 'pool', 'good', 'submit'], ['pool', 'work', 'good', 'mail-1']], o: { mem: { c: ['main: continues', 'mail-1: send(ana)'], hl: [1] } }, note: '@Async public CompletableFuture<String> send(String to)', m: ['main', 'mail-1', '0 ms'] },
    { tag: 'CONCEPT', n: 'Return types', h: 'void, Future or CompletableFuture, nothing else',
      p: ['`void` means fire and forget: nobody learns how it ended. `CompletableFuture<T>` gives the caller a handle: wait, combine, react to errors. Inside the method you write `return CompletableFuture.completedFuture(value)`; that looks strange, because the method itself is synchronous and only wraps its result. The proxy connects it with the future that the caller has long been holding.',
        'With any other type, such as `int` or `String`, the value does not exist yet when the caller needs it. Older versions returned `null` silently; since Spring 6 the call throws an `IllegalArgumentException`, as the last line of the program shows. If you need the result at once, `@Async` is the wrong tool.'],
      c: ['key', 'Someone must be interested in the outcome? Then CompletableFuture, not void.'], on: ['proxy', 'caller'], f: [['proxy', 'caller', 'good', 'future']], o: { mem: { c: ['void ✓', 'CompletableFuture<T> ✓', 'int ✗'], hl: [1] } }, note: 'return CompletableFuture.completedFuture("sent to " + to);', m: ['gets a future', 'fills it', 'get() waits'], v: 'Spring 6: other types refused',
      table: [['Return type', 'Caller gets', 'Exception goes to'], ['void', 'nothing', 'AsyncUncaughtExceptionHandler'], ['CompletableFuture<T>', 'a handle', 'the future'], ['Future<T>', 'a handle, only get()', 'the future'], ['String, int …', 'IllegalArgumentException', 'the caller']] },
    { tag: 'PROBLEM', n: 'Exceptions', h: 'Where does the exception go when nobody is waiting?',
      p: ['`mail.send("")` throws on the other thread. The caller has a future; the exception is in it and appears at `get()` as an `ExecutionException` with the original cause. But if nobody ever calls `get()`, `join()` or `exceptionally`, it lies there unread. A forgotten future is a swallowed exception, without a line in the log.',
        'For `void` methods Spring calls an `AsyncUncaughtExceptionHandler`. The default one writes an error to the log; your own, as in the program, can count and raise an alarm, and it receives the method and its arguments. In both cases the caller has long since answered “everything fine”. So decide beforehand who repeats the mail that failed.'],
      c: ['warn', 'CompletableFuture returned and ignored: the exception disappears completely.'], on: ['work'], bad: ['caller', 'pool'], f: [['work', 'caller', 'bad', 'too late']], o: { mem: { c: ['future: no address', 'void → handler: lost 7'], hl: [0] } }, note: 'f.whenComplete((r, e) -> { if (e != null) log.error("mail", e); })', m: ['already answered', 'exception', 'nobody looks'] },
    { tag: 'CONCEPT', n: 'Which executor', h: 'From where the thread comes',
      p: ['Spring looks for the default executor in this order: `AsyncConfigurer.getAsyncExecutor()`, then the only bean of type `TaskExecutor`, then a bean named `taskExecutor`. If nothing is found, it takes a `SimpleAsyncTaskExecutor`, which creates a **new thread for each call**, without a limit. With `@Async("reports")` you name one explicitly.',
        'Boot supplies `applicationTaskExecutor`: 8 threads and an unlimited queue. The third program shows a trap: as soon as you define any `Executor` bean of your own, Boot backs off. In the example a plain `Executor` named `special` exists, Spring finds no `TaskExecutor`, and `@Async` runs on `SimpleAsyncTaskExecutor-1`: unlimited threads through one innocent bean. The property `spring.task.execution.mode=force` keeps Boot’s one.'],
      c: ['warn', 'An own Executor bean can switch off Boot’s pool. Look at the thread name in the log.'], on: ['pool'], bad: ['proxy'], o: { mem: { c: ['Boot: task-1', 'own bean: SimpleAsyncTaskExecutor-1'], hl: [1] } }, note: 'spring.task.execution.mode=force', m: ['@Async', 'which pool?', 'see the name'] },
    { tag: 'THEORY', n: 'Core, queue, max', h: 'First core, then the queue, and only then the maximum',
      p: ['Almost everybody guesses the order wrong. A new task gets a new thread as long as fewer than **core** threads exist. After that it goes into the **queue**. Only when the queue is full are extra threads created, up to **max**. If those are busy as well, the task is rejected. The second program shows it with 1, 2 and 1: accepted, waiting, extra thread, rejected.',
        'The consequence: with an unlimited queue the maximum is never reached. `max = 50` with the default queue has no effect at all; 1000 tasks are processed by the 2 core threads, as the calculation in the last program shows. Whoever wants 50 threads must limit the queue or raise the core size. With Boot’s defaults, 8 threads work, and everything else waits in memory.'],
      c: ['key', 'core → queue → max → reject. An unlimited queue makes max meaningless.'], on: ['pool'], o: { mem: { c: ['1 core thread', '2 queued', '3 extra thread', '4 REJECTED'], hl: [2] } }, note: 'setCorePoolSize(1); setMaxPoolSize(2); setQueueCapacity(1);', m: ['4 tasks', '2 threads', '1 waiting'],
      table: [['Pool core/max/queue', 'Load', 'Result'], ['2 / 5 / 10', '20', '2 + 10 waiting + 3, 5 rejected'], ['8 / ∞ / ∞ (Boot)', '1000', '8 threads, 992 waiting'], ['2 / 50 / ∞', '1000', '2 threads, max useless'], ['2 / 50 / 0', '60', '50 threads, 10 rejected']] },
    { tag: 'TRADE-OFF', n: 'Overload', h: 'Limit the queue and decide what happens when it is full',
      p: ['An unlimited queue hides overload. The mail server hangs, tasks pile up, memory fills, and after an hour the application dies with `OutOfMemoryError`; all waiting mails are gone. A limited queue makes the problem visible early: `TaskRejectedException` at the moment when something can still be done.',
        'The rejection rule is a business decision. `AbortPolicy` (the default) throws an exception. `CallerRunsPolicy` lets the caller do the work: the request becomes slow, and this brakes the inflow by itself. `DiscardPolicy` throws away silently, acceptable for statistics at most. Give different jobs different pools, so that a hanging report does not block the mails; this is called a bulkhead.'],
      c: ['tip', 'Set the queue capacity on purpose; “unlimited” only means “until memory is full”.'], on: ['pool'], bad: ['caller'], o: { mem: { c: ['Abort: exception', 'CallerRuns: brakes', 'Discard: lost'], hl: [1] } }, note: 'e.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());', m: ['too fast', 'full', '429 or slower'], hub: [['sys', 'backpressure'], ['sys', 'circuit-breakers']] },
    { tag: 'PROBLEM', n: 'Lost context', h: 'ThreadLocals stay behind on the old thread',
      p: ['The user in the `SecurityContextHolder`, the trace id in the `MDC`, the current transaction, the locale, the request: Spring keeps all of them in a `ThreadLocal`. On the pool thread they are empty. In the second program `USER.get()` returns `null` without a decorator. In the application the log lines lack their trace id, or `@PreAuthorize` refuses the call.',
        'The remedy is a `TaskDecorator`: its outer part runs in the thread of the caller and reads the value, the inner part runs in the pool, sets it and **clears it** in `finally`. Without clearing, the next task on this thread would inherit a foreign user. Boot picks up a `TaskDecorator` bean automatically; `ContextPropagatingTaskDecorator` or `spring.task.execution.propagate-context=true` carries over everything that Micrometer knows.'],
      c: ['warn', 'Set in the pool, clear in finally: otherwise the next customer inherits the identity.'], on: ['caller'], bad: ['work'], f: [['caller', 'work', 'bad', 'ThreadLocal']], o: { mem: { c: ['main: USER = ana', 'pool: USER = null'], hl: [1] } }, note: 'return () -> { USER.set(user); try { task.run(); } finally { USER.remove(); } };', m: ['ana', 'null', 'decorator needed'] },
    { tag: 'CASE', n: 'Transaction', h: 'The order is not there yet when the mail thread looks',
      p: ['`placeOrder()` is transactional, saves the order and calls `mail.sendConfirmation(orderId)`, which is `@Async`. The mail thread starts at once, reads the order with **its own** connection and finds nothing, since the first transaction has not been committed. On the developer’s machine it works, because the commit is usually faster. In production it fails five times a day.',
        'Two rules follow. The transaction does not travel along: the async method has none or its own. And start the work only **after the commit**: publish an event and listen with `@TransactionalEventListener` plus `@Async`, as in the next lesson. Pass ids instead of entities, because an entity from a closed session throws `LazyInitializationException` on the other thread.'],
      c: ['warn', '@Async from within a transaction is a race against the commit.'], on: ['caller'], bad: ['work'], f: [['caller', 'work', 'bad', 'order 17?']], o: { mem: { c: ['T1: INSERT 17 … (open)', 'T2: SELECT 17 → nothing', 'T1: COMMIT'], hl: [1] } }, note: '@Async @TransactionalEventListener void on(OrderPlaced e) { … }', m: ['not committed', 'reads', '0 rows'], hub: [['kafka', 'outbox']] },
    { tag: 'VERSION', n: 'Virtual threads', h: 'spring.threads.virtual.enabled=true',
      p: ['With this property and Java 21 or later, Boot replaces several pools at once: Tomcat handles each request on a virtual thread, and `applicationTaskExecutor` becomes a `SimpleAsyncTaskExecutor` that starts a new virtual thread per task. The third program shows `virtual task-1`. Core size and queue no longer play a role, because waiting costs almost nothing.',
        'But the pool was also a **brake**: 8 threads meant at most 8 connections to the mail server. Ten thousand virtual threads all want one at once. So set `spring.task.execution.simple.concurrency-limit`, or limit at the resource with a `Semaphore`, the connection pool or `@ConcurrencyLimit`. For CPU-heavy work virtual threads bring nothing; there a pool the size of the processor count remains right.'],
      v: 'Java 21 · Boot 3.2', c: ['key', 'Virtual threads remove the thread limit, so you must set the limit at the resource.'], on: ['pool', 'work'], o: { mem: { c: ['virtual task-1', 'virtual task-2', '… 10 000', 'mail server: 20 allowed'], hl: [3] } }, note: 'virtual.setVirtualThreads(true); virtual.setConcurrencyLimit(100);', m: ['request', 'one per task', 'no pool'] },
    { tag: 'CONCEPT', n: 'Combining', h: 'Asking three services at the same time',
      p: ['A product page needs price, stock and reviews from three services, 200 milliseconds each. One after another that makes 600, together a little over 200. Three `@Async` methods return futures; `CompletableFuture.allOf(p, s, r).join()` waits for all of them, then `p.join()` gives the values. A `@Async` method that is awaited immediately, on the other hand, gains nothing.',
        'Set a limit with `orTimeout(1, SECONDS)` and a substitute with `exceptionally(e -> List.of())`, so that missing reviews do not bring down the page. In a controller you can return the `CompletableFuture` directly; Spring MVC then releases the request thread. With virtual threads and structured concurrency (still a preview) the same can be written as ordinary sequential code.'],
      c: ['tip', 'Start all first, then join. A join directly after each start is sequential again.'], on: ['caller', 'pool'], f: [['caller', 'pool', 'good', '3 tasks']], o: { mem: { c: ['price 200', 'stock 200', 'reviews 200', 'together ≈ 200 ms'], hl: [3] } }, note: 'CompletableFuture.allOf(price, stock, reviews).join();', m: ['one page', '3 workers', '200 not 600'] },
    { tag: 'TRADE-OFF', n: 'Or a queue?', h: '@Async lives in memory: a restart deletes it',
      p: ['Each waiting task is an object in the heap of one process. A deployment, a crash or `kill -9` deletes all of them. With `await-termination=true` the shutdown waits for a while, but not for an hour, and not at a crash. For warming up a cache this does not matter, for an invoice it does.',
        'Ask one question: **what happens if this task never runs?** Nothing: `@Async` is fine. Annoying: store a status in the database and let a job repeat what is missing. Unacceptable: write the intention in the same transaction (outbox) and process it through a queue such as Kafka or RabbitMQ, with repetition and a dead-letter queue.'],
      c: ['key', 'May it get lost? @Async. If not: outbox and a queue.'], on: ['pool'], bad: ['work'], o: { mem: { c: ['heap: 992 waiting', 'restart', '0'], hl: [1] } }, note: 'spring.task.execution.shutdown.await-termination=true   // helps a planned stop only', m: ['has answered', 'restart', '992 lost'], hub: [['kafka', 'outbox'], ['sys', 'message-queues']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'What is asked about @Async',
      p: ['“Why is my `@Async` method not asynchronous?” Called via `this`, private, `@EnableAsync` missing, or the object is not a bean. “What does the pool do when 100 tasks arrive with core 5, max 10, queue 25?” 5 + 25 + 5 = 35 accepted, 65 rejected, provided that none finishes in the meantime. Do this calculation out loud, it is asked often.',
        '“How large should a pool be?” For computing work about the number of cores. For waiting work according to Little’s law: requests per second × seconds per task. 50 mails per second at 0.2 seconds each occupy 10 threads. Then the limit of the other side comes in: more threads than the mail server allows connections only move the queue.'],
      c: ['tip', 'Threads ≈ arrivals per second × duration. 50/s × 0.2 s = 10.'], on: ['pool'], o: { mem: { c: ['5 core', '+25 queue', '+5 extra', '= 35, 65 rejected'], hl: [3] } }, note: 'core 5, max 10, queue 25, 100 tasks → 35 accepted', m: ['100 tasks', '10 threads', '65 rejected'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program covers threads, errors and return types, the second one the pool rules and the context, the third one what Boot configures in four variants. The last one calculates the pool without threads; it runs in the browser, and you can use it to check your own numbers.',
        'Before you write `@Async`, answer four questions: which pool, what when it is full, who sees the exception, and what if the process dies now?'],
      c: ['key', 'Which pool? When full? Who sees errors? What after a crash?'], on: ['caller', 'proxy', 'pool', 'work'], o: { mem: { c: ['pool', 'full', 'error', 'crash'], hl: [3] } }, note: '@Async("mail") public CompletableFuture<Void> send(…)', m: ['returns at once', 'works later', '4 questions'],
      table: [['Need', 'Take'], ['Background work, may get lost', '@Async + limited queue'], ['Three calls at once', 'CompletableFuture.allOf'], ['After the commit', '@TransactionalEventListener + @Async'], ['Must not get lost', 'outbox + queue'], ['Many waiting calls', 'virtual threads + limit'], ['Heavy computing', 'pool = number of cores']] },
  ],
  code: { title: 'JAVA', name: 'AsyncBasics.java', note: 'Threads, two executors, futures, exceptions, self-invocation and a wrong return type.', lib: 'Spring Framework 7.1',
    src: `import java.util.concurrent.*;
import org.springframework.aop.interceptor.AsyncUncaughtExceptionHandler;
import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.stereotype.Service;

@Service
class Mail {
  static String here() { return Thread.currentThread().getName(); }
  @Async public CompletableFuture<String> send(String to) {
    if (to.isBlank()) throw new IllegalArgumentException("no address");
    return CompletableFuture.completedFuture("sent to " + to + " on " + here());
  }
  @Async public void fireAndForget(int n) { throw new IllegalStateException("lost " + n); }
  @Async("reports") public CompletableFuture<String> report() { return CompletableFuture.completedFuture("report on " + here()); }
  @Async public int wrong() { return 42; }                            // neither void nor a Future
  public CompletableFuture<String> shortcut() { return send("self"); }  // this.send(): no proxy
}

@Configuration @EnableAsync
@Import(Mail.class)
class Config implements AsyncConfigurer {
  final BlockingQueue<String> errors = new LinkedBlockingQueue<>();
  @Bean ThreadPoolTaskExecutor mailPool() { return pool("mail-"); }
  @Bean ThreadPoolTaskExecutor reports() { return pool("reports-"); }
  static ThreadPoolTaskExecutor pool(String prefix) {
    var e = new ThreadPoolTaskExecutor();
    e.setCorePoolSize(1);
    e.setThreadNamePrefix(prefix);
    return e;
  }
  @Override public Executor getAsyncExecutor() { return mailPool(); }  // the default for @Async without a name
  @Override public AsyncUncaughtExceptionHandler getAsyncUncaughtExceptionHandler() {
    return (e, method, args) -> errors.add(method.getName() + "(" + args[0] + "): " + e.getMessage());
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Mail mail = ctx.getBean(Mail.class);
      System.out.println("caller is " + Mail.here());
      System.out.println(mail.send("ana").get());
      System.out.println(mail.report().get());
      System.out.println(mail.shortcut().get());
      try { mail.send("").get(); }
      catch (ExecutionException e) { System.out.println("in the future: " + e.getCause().getMessage()); }
      mail.fireAndForget(7);                                          // the caller notices nothing
      System.out.println("in the handler: " + ctx.getBean(Config.class).errors.poll(10, TimeUnit.SECONDS));
      try { System.out.println(mail.wrong()); }
      catch (RuntimeException e) { System.out.println("int as return type: " + e.getClass().getSimpleName()); }
    }
  }
}`,
    out: `caller is main
sent to ana on mail-1
report on reports-1
sent to self on main
in the future: no address
in the handler: fireAndForget(7): lost 7
int as return type: IllegalArgumentException` },
  codes: [
    { title: 'JAVA', name: 'Executors.java', note: 'Core, queue, maximum and rejection; carrying context; virtual threads with a limit.', lib: 'Spring Framework 7.1',
    src: `import java.util.*;
import java.util.concurrent.*;
import org.springframework.core.task.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

public class Main {
  static final ThreadLocal<String> USER = new ThreadLocal<>();
  public static void main(String[] args) throws Exception {
    var pool = new ThreadPoolTaskExecutor();
    pool.setCorePoolSize(1);
    pool.setMaxPoolSize(2);
    pool.setQueueCapacity(1);
    pool.initialize();
    var go = new CountDownLatch(1);
    var done = new CountDownLatch(3);
    Runnable blocked = () -> { try { go.await(); } catch (InterruptedException e) { return; } done.countDown(); };
    for (int i = 1; i <= 4; i++) {
      String result = "accepted";
      try { pool.execute(blocked); } catch (TaskRejectedException e) { result = "REJECTED"; }
      System.out.println("task " + i + " " + result + ": threads " + pool.getPoolSize() + ", waiting " + pool.getQueueSize());
    }
    go.countDown();
    System.out.println("three finished: " + done.await(10, TimeUnit.SECONDS));
    pool.shutdown();

    var plain = new ThreadPoolTaskExecutor();
    plain.initialize();
    USER.set("ana");
    System.out.println("without decorator: " + plain.submit(USER::get).get());
    plain.shutdown();

    var carrying = new ThreadPoolTaskExecutor();
    carrying.setTaskDecorator(task -> {
      String user = USER.get();                                       // runs in the thread of the caller
      return () -> { USER.set(user); try { task.run(); } finally { USER.remove(); } };   // runs in the pool
    });
    carrying.initialize();
    System.out.println("with decorator:    " + carrying.submit(USER::get).get());
    carrying.shutdown();

    var defaults = new ThreadPoolTaskExecutor();
    System.out.println("defaults: core " + defaults.getCorePoolSize() + ", max unlimited " + (defaults.getMaxPoolSize() == Integer.MAX_VALUE)
        + ", queue unlimited " + (defaults.getQueueCapacity() == Integer.MAX_VALUE));
    try (var virtual = new SimpleAsyncTaskExecutor("v-")) {
      virtual.setVirtualThreads(true);
      virtual.setConcurrencyLimit(100);                               // the brake that a pool used to be
      var f = new CompletableFuture<String>();
      virtual.execute(() -> f.complete("virtual " + Thread.currentThread().isVirtual() + ", name " + Thread.currentThread().getName()));
      System.out.println(f.get());
    }
  }
}`,
    out: `task 1 accepted: threads 1, waiting 0
task 2 accepted: threads 1, waiting 1
task 3 accepted: threads 2, waiting 1
task 4 REJECTED: threads 2, waiting 1
three finished: true
without decorator: null
with decorator:    ana
defaults: core 1, max unlimited true, queue unlimited true
virtual true, name v-1` },
    { title: 'JAVA', name: 'BootExecutors.java', note: 'What Spring Boot configures: default, properties, virtual threads, and an own Executor bean.', lib: 'Spring Boot 4.2',
    src: `package shop;

import java.util.concurrent.*;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.WebApplicationType;
import org.springframework.context.annotation.*;
import org.springframework.core.task.*;
import org.springframework.scheduling.annotation.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration @EnableAutoConfiguration @EnableAsync
class App { @Bean Work work() { return new Work(); } }

class Work {
  @Async public CompletableFuture<String> run() {
    Thread t = Thread.currentThread();
    return CompletableFuture.completedFuture((t.isVirtual() ? "virtual" : "platform") + " " + t.getName());
  }
}

@Configuration
class OwnExecutor { @Bean Executor special() { return Runnable::run; } }

public class Main {
  static void start(String label, Class<?>[] sources, String... properties) throws Exception {
    try (var ctx = new SpringApplicationBuilder(sources).web(WebApplicationType.NONE).properties(properties).run()) {
      System.out.println(label);
      System.out.println("  executors " + String.join(", ", ctx.getBeanNamesForType(Executor.class)));
      System.out.println("  @Async ran on " + ctx.getBean(Work.class).run().get());
      if (ctx.containsBean("applicationTaskExecutor") && ctx.getBean("applicationTaskExecutor") instanceof ThreadPoolTaskExecutor p)
        System.out.println("  core " + p.getCorePoolSize() + ", queue " + (p.getQueueCapacity() == Integer.MAX_VALUE ? "unlimited" : p.getQueueCapacity()));
    }
  }
  public static void main(String[] args) throws Exception {
    start("Boot default", new Class<?>[] {App.class});
    start("configured", new Class<?>[] {App.class}, "spring.task.execution.pool.core-size=4",
        "spring.task.execution.pool.queue-capacity=50", "spring.task.execution.thread-name-prefix=work-");
    start("virtual threads", new Class<?>[] {App.class}, "spring.threads.virtual.enabled=true");
    start("own Executor bean", new Class<?>[] {App.class, OwnExecutor.class});
  }
}`,
    out: `Boot default
  executors applicationTaskExecutor
  @Async ran on platform task-1
  core 8, queue unlimited
configured
  executors applicationTaskExecutor
  @Async ran on platform work-1
  core 4, queue 50
virtual threads
  executors applicationTaskExecutor
  @Async ran on virtual task-1
own Executor bean
  executors special
  @Async ran on platform SimpleAsyncTaskExecutor-1` },
    { title: 'JAVA', name: 'PoolModel.java', note: 'The rules of the thread pool as pure arithmetic.', noviz: true,
    src: `import java.util.*;

class PoolModel {                                                    // the rules of ThreadPoolExecutor, without threads
  final int core, max, capacity;
  int threads; final Deque<String> queue = new ArrayDeque<>();
  PoolModel(int core, int max, int capacity) { this.core = core; this.max = max; this.capacity = capacity; }

  String submit(String task) {
    if (threads < core) { threads++; return "new core thread"; }
    if (queue.size() < capacity) { queue.add(task); return "queued"; }
    if (threads < max) { threads++; return "new extra thread"; }       // only when the queue is full
    return "rejected";
  }
}

public class Main {
  static void run(String name, PoolModel p, int tasks) {
    var counts = new LinkedHashMap<String, Integer>();
    for (int i = 1; i <= tasks; i++) counts.merge(p.submit("t" + i), 1, Integer::sum);
    System.out.println(name + " " + p.core + "/" + p.max + "/" + (p.capacity == Integer.MAX_VALUE ? "unlimited" : p.capacity)
        + " with " + tasks + " tasks: " + counts + ", threads " + p.threads);
  }
  public static void main(String[] args) {
    run("small queue    ", new PoolModel(2, 5, 10), 20);
    run("Boot default   ", new PoolModel(8, Integer.MAX_VALUE, Integer.MAX_VALUE), 1000);
    run("max has no use ", new PoolModel(2, 50, Integer.MAX_VALUE), 1000);
    run("no queue       ", new PoolModel(2, 50, 0), 60);
  }
}`,
    out: `small queue     2/5/10 with 20 tasks: {new core thread=2, queued=10, new extra thread=3, rejected=5}, threads 5
Boot default    8/2147483647/unlimited with 1000 tasks: {new core thread=8, queued=992}, threads 8
max has no use  2/50/unlimited with 1000 tasks: {new core thread=2, queued=998}, threads 2
no queue        2/50/0 with 60 tasks: {new core thread=2, new extra thread=48, rejected=10}, threads 50` },
  ],
  quiz: [
    ['core 2, max 10, unlimited queue, 100 tasks arrive. How many threads work?', ['10', '100', '2', '12'], 2, 'Extra threads are created only when the queue is full.'],
    ['What happens to an exception in an `@Async void` method?', ['The AsyncUncaughtExceptionHandler gets it', 'The caller gets it', 'It stops the pool', 'It rolls back the transaction of the caller'], 0, 'The default handler writes it to the log.'],
    ['An `@Async` method is called within a transaction and reads the new order. What can happen?', ['A deadlock always', 'It uses the same transaction', 'Nothing, Spring waits', 'It does not find the order'], 3, 'Another connection sees only committed data.'],
  ],
  cheat: ['Proxy rules apply: this.method() is synchronous.', 'Return void or CompletableFuture.', 'void → AsyncUncaughtExceptionHandler; future → whoever calls join().', 'core → queue → max → reject.', 'Boot: 8 threads, unlimited queue; set queue-capacity.', 'TaskDecorator carries ThreadLocals; clear in finally.', 'Within a transaction: start after the commit.', 'Virtual threads: set a concurrency limit.', 'Must not get lost: outbox + queue.'],
}),
'events': lesson({
  min: 25,
  learn: ['Publish an event and write listeners with condition and order', 'Explain that events are synchronous by default, and what follows from it', 'Choose the right phase of @TransactionalEventListener', 'Write to the database after a commit without losing the write', 'Know what gets lost at a crash and how Spring Modulith prevents it', 'Decide between a method call, an event and a message broker'],
  met: ['Event', 'Listener', 'When'],
  boxes: [['pub', 'Publisher', 'chat', 'OrderService'], ['bus', 'Context', 'layers', 'finds the listeners'], ['lis', 'Listeners', 'bolt', '@EventListener'], ['db', 'Transaction', 'db', 'commit or rollback']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ORDER OF EVENTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does the order service know the newsletter?',
      p: ['At the beginning `place()` stores an order. Then it also calls the stock, the invoice, the mail, the loyalty points and the statistics. The constructor has seven parameters, each new wish of the marketing department changes the most important class of the shop, and a test of the order needs seven mocks. The order service depends on everything.',
        'An **event** turns the arrow around: the service says only “an order was placed”, and whoever is interested listens. A new listener needs no change in the order service. Inside one application the Spring context delivers such events. The devil is in one question that this lesson pursues: **when** exactly does the listener run, relative to the commit?'],
      c: ['key', 'The publisher states a fact; it does not know who reacts.'], on: ['pub', 'lis'], bad: ['bus'], o: { mem: { c: ['stock', 'invoice', 'mail', 'points', 'statistics'], hl: [4] } }, note: 'OrderService(Stock s, Invoice i, Mail m, Points p, Stats t, …)', m: ['none', '7 direct calls', 'all at once'], hub: [['kafka', 'event-driven']] },
    { tag: 'CONCEPT', n: 'Publish, listen', h: 'A record, publishEvent and @EventListener',
      p: ['An event is an ordinary object, ideally a record: `record OrderPlaced(long id, String buyer, int cents)`. It is named in the **past tense**, because it states a fact that can no longer be refused. A base class has not been necessary since Spring 4.2. The publisher gets the `ApplicationEventPublisher` injected and calls `publishEvent(event)`.',
        'A listener is a method of a bean with `@EventListener`; the parameter type decides which events it gets. Subclasses and interfaces count as well: a listener for `Object` would get everything, including the many internal events of Spring. Put into the event what listeners need, but no JPA entity: it could be changed or detached by the time somebody looks at it.'],
      c: ['tip', 'Past tense, immutable, ids and values: OrderPlaced(id, buyer, cents).'], on: ['pub', 'bus', 'lis'], f: [['pub', 'bus', 'good', 'publishEvent'], ['bus', 'lis', 'good', 'by type']], o: { mem: { c: ['OrderPlaced[id=1, buyer=ana, cents=500]'], hl: [0] } }, note: 'events.publishEvent(new OrderPlaced(id, buyer, cents));', m: ['OrderPlaced', '@EventListener', 'by parameter type'] },
    { tag: 'CONCEPT', n: 'Synchronous', h: 'By default it is a normal method call',
      p: ['Look at the output of the first program: the listeners print `main` as the thread, and `place() returns` comes last. `publishEvent` calls one listener after the other and returns only when all have finished. Nothing is asynchronous, nothing is stored. The two seconds of the mail server are still two seconds for the customer.',
        'Synchronous also means: the listeners run in the **same transaction** as the publisher. This is an advantage if the stock is to be reduced together with the order: both are committed or neither. Think of it as a loosened method call. It decouples the classes in the source code, not the behaviour at run time.'],
      c: ['key', 'Loosely coupled in the code, tightly coupled at run time: same thread, same transaction.'], on: ['pub', 'lis', 'db'], f: [['pub', 'lis', 'good', 'same thread']], o: { mem: { c: ['order 1 saved', 'invoice', 'stock', 'audit', 'place() returns'], hl: [4] } }, note: 'publishEvent(e);   // returns after the last listener', m: ['OrderPlaced', '3 listeners', 'before return'] },
    { tag: 'PROBLEM', n: 'An exception', h: 'A failing listener stops the publisher',
      p: ['The audit listener throws an exception for `eve`. The output shows what follows: the remaining listeners do not run, and the exception comes out of `publishEvent` and thus out of `place()`. In a transaction the order is rolled back. So a broken statistics listener can prevent sales, although the order service knows nothing of it.',
        'Whether this is right depends on the listener. For the stock reservation it is exactly what is wanted: no stock, no order. For statistics it is a disaster. So think in two groups: listeners that belong to the operation stay synchronous; all others belong after the commit, or catch their exceptions themselves.'],
      c: ['warn', 'A synchronous listener can veto the operation, whether intended or not.'], on: ['pub'], bad: ['lis', 'db'], f: [['lis', 'pub', 'bad', 'exception']], o: { mem: { c: ['invoice ✓', 'stock ✓', 'audit ✗', 'place() throws'], hl: [2, 3] } }, note: 'place() throws: audit refuses eve', m: ['order of eve', 'audit', 'rollback'] },
    { tag: 'CONCEPT', n: 'Fine control', h: 'condition, @Order and a return value',
      p: ['`condition = "#e.cents > 10000"` is a SpEL expression; only bob’s order wakes the listener for large orders. `@Order(1)` determines the sequence; without it the order is undefined, and a listener should not rely on it anyway. If a listener needs the result of another one, that is no longer an event but a process, and it belongs into a method.',
        'If the listener method returns a value, it is published as a **new event**: `invoice()` returns `InvoiceCreated`, which immediately reaches `audit`, before the next listener of the first event is called. A collection is published element by element. This is elegant and quickly becomes a chain that nobody understands any more. Two levels are usually the limit of what is readable.'],
      c: ['tip', 'If you need @Order between listeners, ask yourself whether it should be a normal method.'], on: ['bus', 'lis'], f: [['lis', 'bus', 'good', 'InvoiceCreated']], o: { mem: { c: ['1 invoice', '→ InvoiceCreated → audit', '2 stock', '3 audit'], hl: [1] } }, note: '@EventListener InvoiceCreated invoice(OrderPlaced e) { return new InvoiceCreated(e.id()); }', m: ['OrderPlaced', 'returns a value', 'nested at once'] },
    { tag: 'CASE', n: 'Mail too early', h: 'The confirmation for an order that does not exist',
      p: ['In the second program the plain listener prints “mail for pen” in the rollback case as well. The payment is refused after the event, the transaction is rolled back, the order does not exist, but the mail has already gone out. An e-mail, an HTTP call and a Kafka message **cannot be rolled back**.',
        'The reverse mistake is just as bad: first commit, then send in the same method, without a transaction. If the process dies between the two, the order exists, and nobody ever learns of it. Whoever has two systems and no common transaction must choose which error is better. For mails that is usually clear: better none than one for a sale that never happened.'],
      c: ['warn', 'Everything that leaves the process belongs after the commit.'], on: ['pub'], bad: ['lis', 'db'], f: [['db', 'pub', 'bad', 'rollback']], o: { mem: { c: ['INSERT pen', 'mail for pen ✉', 'payment refused', 'ROLLBACK'], hl: [1, 3] } }, note: '@EventListener void early(OrderPlaced e) { mail… }   // too early', m: ['pen', 'plain listener', 'before commit'] },
    { tag: 'SOLUTION', n: 'After commit', h: '@TransactionalEventListener waits for the end of the transaction',
      p: ['The annotation does not call the listener immediately but registers it with the running transaction. The default phase `AFTER_COMMIT` means: only when the data are durable and visible to everybody. In case of a rollback it is not called at all; for this there is `AFTER_ROLLBACK`. `BEFORE_COMMIT` still runs inside, for last checks, and `AFTER_COMPLETION` in both cases.',
        'Watch the order in the output: `end of place()` is printed before `AFTER_COMMIT`, although the event was published earlier. An exception after the commit no longer changes anything about the order: Spring logs it, and the caller sees a success. The thread, however, is still the same, so the customer keeps waiting unless `@Async` is added.'],
      c: ['key', 'AFTER_COMMIT: only if it is really true, and visible to all.'], on: ['pub', 'lis', 'db'], f: [['db', 'lis', 'good', 'after commit']], o: { mem: { c: ['publish', 'end of place()', 'BEFORE_COMMIT', 'COMMIT', 'AFTER_COMMIT'], hl: [4] } }, note: '@TransactionalEventListener void after(OrderPlaced e)', m: ['book', 'AFTER_COMMIT', 'data visible'],
      table: [['Phase', 'Commit', 'Rollback', 'For'], ['BEFORE_COMMIT', 'yes', 'no', 'last check, flush'], ['AFTER_COMMIT', 'yes', 'no', 'mail, message, cache'], ['AFTER_ROLLBACK', 'no', 'yes', 'release something outside'], ['AFTER_COMPLETION', 'yes', 'yes', 'clean up']] },
    { tag: 'PROBLEM', n: 'No transaction', h: 'Without a transaction the listener stays silent',
      p: ['`withoutTransaction("cup")` publishes the same event without `@Transactional`. The AFTER_COMMIT listener does **not** run, since there is no commit it could wait for. There is only a line at debug level. Typical in tests: the test is itself `@Transactional` and is rolled back at the end, so the listener never fires and the test proves nothing.',
        'With `fallbackExecution = true` the listener runs immediately if no transaction is active, as the last block shows. In tests use `@RecordApplicationEvents` to check that the event was published, and a separate test without a surrounding transaction, or `TestTransaction.end()` after `flagForCommit()`, to check the listener itself.'],
      c: ['warn', 'Listener does not fire? Check whether a transaction is active at publishEvent.'], on: ['pub'], bad: ['lis', 'db'], o: { mem: { c: ['cup: plain ✓', 'cup: AFTER_COMMIT —', 'cup: fallback ✓'], hl: [1] } }, note: '@TransactionalEventListener(fallbackExecution = true)', m: ['cup', 'no transaction', 'never'] },
    { tag: 'CASE', n: 'Write after commit', h: 'Writing to the database in AFTER_COMMIT needs REQUIRES_NEW',
      p: ['After the commit the old transaction is over, but its connection is still bound to the thread. A write there without a new transaction joins something that will never be committed again, so it is lost with JPA. That is why `log()` has `@Transactional(propagation = REQUIRES_NEW)`: a new transaction with a new commit. Spring even refuses the start for the combination with a plain `REQUIRED`.',
        'With `@Async` in addition the listener runs on another thread; there is no old transaction there, and `REQUIRES_NEW` starts an ordinary one. Without `@Async`, the thread briefly holds **two** connections, the old and the new one. Under load this can exhaust the connection pool, a deadlock that shows up only in production.'],
      c: ['key', 'After the commit: @Transactional(REQUIRES_NEW), preferably with @Async.'], on: ['lis', 'db'], f: [['lis', 'db', 'good', 'new transaction']], o: { mem: { c: ['T1 committed', 'T2: INSERT log', 'T2 committed'], hl: [1] } }, note: '@TransactionalEventListener @Transactional(propagation = REQUIRES_NEW)', m: ['book', 'log()', 'own commit'] },
    { tag: 'PROBLEM', n: 'Crash', h: 'Between the commit and the listener there is a gap',
      p: ['The order is committed, and at this moment the power fails, or the mail server is down. The event existed only in memory. After the restart nobody knows that a mail is still missing. `AFTER_COMMIT` thus guarantees “not too early”, but not “at all”. For a welcome mail that may be acceptable, for the message to the warehouse it is not.',
        'The solution is always the same: write the intention into the **same database in the same transaction**. The third program models it: for each event and listener a row is created on commit; it is removed after success. If the mail server is down, rows remain, and at the next start they are delivered again. This is the outbox pattern, seen from inside the application.'],
      c: ['key', 'Only what was committed together with the order survives the crash.'], on: ['db', 'pub'], bad: ['lis'], f: [['db', 'lis', 'bad', 'crash']], o: { mem: { c: ['COMMIT', '⚡', 'mail: never'], hl: [1] } }, note: 'still open: 2  →  resubmit  →  still open: 0', m: ['OrderPlaced', 'in memory', 'lost'], hub: [['kafka', 'outbox'], ['sys', 'sagas-outbox']] },
    { tag: 'VERSION', n: 'Modulith', h: 'Spring Modulith keeps a register of open events',
      p: ['Spring Modulith contains exactly that as a library. With a starter such as `spring-modulith-starter-jdbc` a table `EVENT_PUBLICATION` is created; for each transactional listener a row is written in the business transaction and marked as completed after success. `IncompleteEventPublications` delivers what remains open, on request also at start-up.',
        '`@ApplicationModuleListener` bundles the three annotations you need together: `@Async`, `@Transactional(REQUIRES_NEW)` and `@TransactionalEventListener`. With `@Externalized("orders.placed")` the same event also goes to Kafka or RabbitMQ. Repetition means **at least once**: the mail may come twice, so listeners must tolerate duplicates, for example with a unique key.'],
      v: 'Spring Modulith 2', c: ['warn', 'At least once: a listener that is delivered twice must not do damage twice.'], on: ['pub', 'db', 'lis'], f: [['pub', 'db', 'good', 'publication'], ['db', 'lis', 'good', 'again if open']], o: { mem: { c: ['1 stock book ✓', '2 mail book …', '3 stock pen ✓', '4 mail pen …'], hl: [1, 3] } }, note: '@ApplicationModuleListener void on(OrderPlaced event) { … }', m: ['OrderPlaced', 'registered', 'at least once'] },
    { tag: 'CONCEPT', n: 'Modules', h: 'Events as a border inside a monolith',
      p: ['Modulith also checks the structure: each direct sub-package of the application is a module; what lies in its sub-packages is internal. `ApplicationModules.of(App.class).verify()` in a test fails if the shipping module accesses internals of the order module or if two modules depend on each other in a circle.',
        'Events are the natural way across this border: shipping depends on the type `OrderPlaced`, not on the order service. If a module later becomes a service of its own, the event goes over a broker instead of the context, and the listener hardly changes. That is a cheap first step that you can take without operating a single additional server.'],
      c: ['tip', 'First a modular monolith with events, then, if ever, microservices.'], on: ['pub', 'lis'], f: [['pub', 'lis', 'good', 'OrderPlaced']], o: { mem: { c: ['shop.order', 'shop.shipping', 'shop.invoice'], hl: [0, 1] } }, note: 'ApplicationModules.of(ShopApplication.class).verify();', m: ['public type', 'other module', 'checked in a test'], hub: [['kafka', 'event-design']] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'Events make the flow invisible',
      p: ['With a method call you see in the code what happens next. With events you have to search for all listeners of a type; IntelliJ shows them with an icon, a code review on GitHub does not. A process that consists of six events is therefore harder to understand than a method with six lines. Use a call if you need an **answer** or if the step is an indispensable part.',
        'Use an event if a fact concerns several others, if the reaction may come later or fail, or if the arrow of dependency has to be turned around. Use a broker if the listener lives in another process. And do not use events of the context for communication between several servers: they never leave the JVM.'],
      c: ['key', 'Need an answer: call. State a fact: event. Other process: broker.'], on: ['pub', 'bus'], dim: ['db'], o: { mem: { c: ['call: command, answer', 'event: fact, no answer', 'broker: other process'], hl: [1] } }, note: 'payment.charge(order)  ·  publishEvent(new OrderPlaced(…))', m: ['command or fact?', '1 or many', 'now or later'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program shows synchronous listeners, conditions, chains and an exception; the second all phases for commit, rollback and no transaction. The third is the event register as a model in plain Java and runs in your browser; the last one shows the Modulith annotations.',
        'The interview question is almost always: “You store an order and send a mail. Where do you place the sending?” Name the three levels: plain listener (too early), AFTER_COMMIT (can get lost), register or outbox (at least once).'],
      c: ['key', 'Too early, possibly lost, at least once: know which level you need.'], on: ['pub', 'bus', 'lis', 'db'], o: { mem: { c: ['@EventListener', 'AFTER_COMMIT', 'register / outbox'], hl: [2] } }, note: '@EventListener  <  @TransactionalEventListener  <  @ApplicationModuleListener', m: ['a fact', '3 levels', 'commit'],
      table: [['Need', 'Take'], ['Part of the operation', '@EventListener (same transaction)'], ['Mail, cache, message', '@TransactionalEventListener'], ['Customer should not wait', '+ @Async'], ['Listener writes to the database', '+ REQUIRES_NEW'], ['Must not get lost', 'Modulith register or outbox'], ['Another process', 'Kafka, RabbitMQ']] },
  ],
  code: { title: 'JAVA', name: 'Events.java', note: 'Synchronous listeners with order, condition, a follow-up event and an exception.', lib: 'Spring Framework 7.1',
    src: `import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.*;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.*;

record OrderPlaced(long id, String buyer, int cents) { }
record InvoiceCreated(long orderId) { }

@Service
class OrderService {
  private final ApplicationEventPublisher events;
  OrderService(ApplicationEventPublisher events) { this.events = events; }
  void place(long id, String buyer, int cents) {
    System.out.println("order " + id + " saved");
    events.publishEvent(new OrderPlaced(id, buyer, cents));           // knows none of the listeners
    System.out.println("place() returns, thread " + Thread.currentThread().getName());
  }
}

@Component
class Listeners {
  @EventListener @Order(2)
  void stock(OrderPlaced e) { System.out.println("  stock for " + e.id() + " on " + Thread.currentThread().getName()); }

  @EventListener @Order(1)
  InvoiceCreated invoice(OrderPlaced e) { System.out.println("  invoice for " + e.id()); return new InvoiceCreated(e.id()); }   // a new event

  @EventListener(condition = "#e.cents > 10000")
  void bigFish(OrderPlaced e) { System.out.println("  big order from " + e.buyer()); }

  @EventListener({OrderPlaced.class, InvoiceCreated.class})
  @Order(3)
  void audit(Object e) {
    System.out.println("  audit " + e.getClass().getSimpleName());
    if (e instanceof OrderPlaced o && o.buyer().equals("eve")) throw new IllegalStateException("audit refuses eve");
  }
  @EventListener
  void ready(ContextRefreshedEvent e) { System.out.println("context is ready"); }
}

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(OrderService.class, Listeners.class)) {
      var orders = ctx.getBean(OrderService.class);
      orders.place(1, "ana", 500);
      orders.place(2, "bob", 50_000);
      try { orders.place(3, "eve", 100); }
      catch (IllegalStateException e) { System.out.println("place() throws: " + e.getMessage()); }
    }
  }
}`,
    out: `context is ready
order 1 saved
  invoice for 1
  audit InvoiceCreated
  stock for 1 on main
  audit OrderPlaced
place() returns, thread main
order 2 saved
  invoice for 2
  audit InvoiceCreated
  stock for 2 on main
  audit OrderPlaced
  big order from bob
place() returns, thread main
order 3 saved
  invoice for 3
  audit InvoiceCreated
  stock for 3 on main
  audit OrderPlaced
place() throws: audit refuses eve` },
  codes: [
    { title: 'JAVA', name: 'Phases.java', note: 'All phases with commit, with rollback and without a transaction, on H2.', lib: 'Spring Framework 7.1 + JDBC',
    src: `import javax.sql.DataSource;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.*;
import org.springframework.stereotype.*;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.event.*;

record OrderPlaced(String item) { }

@Service
class Orders {
  private final JdbcTemplate jdbc; private final ApplicationEventPublisher events;
  Orders(JdbcTemplate jdbc, ApplicationEventPublisher events) { this.jdbc = jdbc; this.events = events; }
  @Transactional
  public void place(String item, boolean fail) {
    jdbc.update("INSERT INTO orders VALUES (?)", item);
    events.publishEvent(new OrderPlaced(item));
    System.out.println("  end of place()");
    if (fail) throw new IllegalStateException("payment refused");
  }
  public void withoutTransaction(String item) { events.publishEvent(new OrderPlaced(item)); }
}

@Component
class Mails {
  private final JdbcTemplate jdbc;
  Mails(JdbcTemplate jdbc) { this.jdbc = jdbc; }
  @Order(0) @EventListener void early(OrderPlaced e) { System.out.println("  plain listener: mail for " + e.item()); }
  @Order(1) @TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT) void before(OrderPlaced e) { System.out.println("  BEFORE_COMMIT"); }
  @Order(2) @TransactionalEventListener void after(OrderPlaced e) { System.out.println("  AFTER_COMMIT: mail for " + e.item()); }   // the default phase
  @Order(3) @TransactionalEventListener(phase = TransactionPhase.AFTER_ROLLBACK) void undone(OrderPlaced e) { System.out.println("  AFTER_ROLLBACK: " + e.item()); }
  @Order(4) @TransactionalEventListener(phase = TransactionPhase.AFTER_COMPLETION, fallbackExecution = true) void end(OrderPlaced e) { System.out.println("  AFTER_COMPLETION, also without a transaction"); }
  @Order(5) @TransactionalEventListener
  @Transactional(propagation = Propagation.REQUIRES_NEW)              // the old transaction is over
  public void log(OrderPlaced e) { jdbc.update("INSERT INTO log VALUES (?)", e.item()); }
}

@Configuration @EnableTransactionManagement
@Import({Orders.class, Mails.class})
class Config {
  @Bean DataSource ds() { return new DriverManagerDataSource("jdbc:h2:mem:ev;DB_CLOSE_DELAY=-1"); }
  @Bean JdbcTemplate jdbc(DataSource ds) { return new JdbcTemplate(ds); }
  @Bean PlatformTransactionManager tm(DataSource ds) { return new DataSourceTransactionManager(ds); }
}

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var jdbc = ctx.getBean(JdbcTemplate.class);
      jdbc.execute("CREATE TABLE orders(item VARCHAR(20))");
      jdbc.execute("CREATE TABLE log(item VARCHAR(20))");
      var orders = ctx.getBean(Orders.class);
      System.out.println("commit");   orders.place("book", false);
      System.out.println("rollback"); try { orders.place("pen", true); } catch (IllegalStateException e) { System.out.println("  caller: " + e.getMessage()); }
      System.out.println("no transaction"); orders.withoutTransaction("cup");
      System.out.println("orders " + jdbc.queryForList("SELECT item FROM orders", String.class) + ", log " + jdbc.queryForList("SELECT item FROM log", String.class));
    }
  }
}`,
    out: `commit
  plain listener: mail for book
  end of place()
  BEFORE_COMMIT
  AFTER_COMMIT: mail for book
  AFTER_COMPLETION, also without a transaction
rollback
  plain listener: mail for pen
  end of place()
  AFTER_ROLLBACK: pen
  AFTER_COMPLETION, also without a transaction
  caller: payment refused
no transaction
  plain listener: mail for cup
  AFTER_COMPLETION, also without a transaction
orders [book], log [book]` },
    { title: 'JAVA', name: 'Registry.java', note: 'An event register in plain Java: what fails stays open and is delivered again.', src: `import java.util.*;
import java.util.function.*;

class Registry {                                                     // the idea of Spring Modulith’s event publication registry
  record Publication(int id, String listener, String event) { }
  final Map<Integer, Publication> open = new TreeMap<>();              // a database table in reality
  private int next = 1;
  private final Map<String, Consumer<String>> listeners = new LinkedHashMap<>();

  void on(String name, Consumer<String> l) { listeners.put(name, l); }

  void commit(List<String> events) {                                 // the entries belong to the business transaction
    var fresh = new ArrayList<Publication>();
    for (String e : events) for (String l : listeners.keySet()) {
      var p = new Publication(next++, l, e);
      open.put(p.id(), p);
      fresh.add(p);
    }
    fresh.forEach(this::deliver);                                    // after the commit
  }
  private void deliver(Publication p) {
    try { listeners.get(p.listener()).accept(p.event()); open.remove(p.id()); System.out.println("  ok     " + p); }
    catch (RuntimeException e) { System.out.println("  failed " + p + ": " + e.getMessage()); }
  }
  void resubmitIncomplete() { List.copyOf(open.values()).forEach(this::deliver); }
}

public class Main {
  public static void main(String[] args) {
    var r = new Registry();
    var mailServer = new boolean[] {false};
    var stock = new TreeMap<String, Integer>();
    r.on("stock", e -> stock.merge(e, 1, Integer::sum));
    r.on("mail", e -> { if (!mailServer[0]) throw new IllegalStateException("mail server down"); });

    System.out.println("commit of two orders");
    r.commit(List.of("book", "pen"));
    System.out.println("still open: " + r.open.size());
    mailServer[0] = true;
    System.out.println("restart, incomplete ones again");
    r.resubmitIncomplete();
    System.out.println("still open: " + r.open.size() + ", stock " + stock);
  }
}`,
    out: `commit of two orders
  ok     Publication[id=1, listener=stock, event=book]
  failed Publication[id=2, listener=mail, event=book]: mail server down
  ok     Publication[id=3, listener=stock, event=pen]
  failed Publication[id=4, listener=mail, event=pen]: mail server down
still open: 2
restart, incomplete ones again
  ok     Publication[id=2, listener=mail, event=book]
  ok     Publication[id=4, listener=mail, event=pen]
still open: 0, stock {book=1, pen=1}` },
    { title: 'JAVA', name: 'Modulith.java', note: 'The annotations of Spring Modulith (compiled, needs an application with a database to run).', lib: 'Spring Framework 7.1 + JDBC + Spring Modulith 2.2', norun: true,
    src: `package shop.shipping;

import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.modulith.events.Externalized;
import org.springframework.stereotype.Component;

@Externalized("orders.placed::#{#this.id()}")                        // also goes to a broker: topic::key
record OrderPlaced(long id, String city) { }

@Component
class Shipping {
  // @Async + @Transactional(propagation = REQUIRES_NEW) + @TransactionalEventListener in one annotation
  @ApplicationModuleListener
  void on(OrderPlaced event) { System.out.println("ship " + event.id() + " to " + event.city()); }
}` },
  ],
  quiz: [
    ['On which thread does an `@EventListener` run by default?', ['On a pool thread', 'On a virtual thread', 'On the thread of the publisher', 'On the scheduler thread'], 2, 'Delivery is synchronous.'],
    ['A `@TransactionalEventListener` never fires. The event is published. What is the most likely reason?', ['The listener is public', 'No transaction is active', 'The event is a record', 'The order is missing'], 1, 'Without a transaction there is no commit; fallbackExecution = true helps.'],
    ['What does AFTER_COMMIT **not** guarantee?', ['That the listener runs even after a crash', 'That the data are committed', 'That it does not run after a rollback', 'That other connections see the data'], 0, 'The event is only in memory; use an outbox or the Modulith register.'],
  ],
  cheat: ['Events: past tense, records, ids instead of entities.', '@EventListener: same thread, same transaction, exceptions reach the publisher.', 'A returned object is published as a new event.', '@TransactionalEventListener: default AFTER_COMMIT; silent without a transaction.', 'Write after the commit: REQUIRES_NEW.', 'Crash after the commit: the event is lost, except with a register/outbox.', '@ApplicationModuleListener = @Async + REQUIRES_NEW + @TransactionalEventListener.', 'Context events never leave the JVM.'],
}),
'retry-resilience-spring': lesson({
  min: 26,
  learn: ['Decide which failures may be retried at all', 'Use @Retryable and @EnableResilientMethods of Spring Framework 7', 'Calculate exponential backoff with maximum and jitter', 'Repeat blocks of code with RetryTemplate', 'Protect a resource with @ConcurrencyLimit', 'Avoid the retry storm: budgets, one layer, idempotency'],
  met: ['Call', 'Attempt', 'Outcome'],
  boxes: [['caller', 'Caller', 'user', 'waits'], ['retry', 'Retry', 'clock', 'how often, how long?'], ['limit', 'Limit', 'filter', 'how many at once?'], ['remote', 'Service', 'server', 'sometimes fails']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ATTEMPTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The second attempt works. So why not always try twice?',
      p: ['A call to the exchange rate service fails with a timeout. Half a second later the same call works, because a server was just being replaced. Networks and distributed systems have such **transient** errors all the time, and a repetition turns an error page into a slightly longer wait. That is why retries seem harmless.',
        'They are not. If the service fails because it is overloaded, a thousand clients with three retries each quadruple the load at the worst moment. If the call was a payment, the customer may pay twice. This lesson shows how to repeat with Spring Framework 7 and, more importantly, when to leave it alone.'],
      c: ['key', 'Retry is a bet that the error is short and the repetition harmless. Check both.'], on: ['caller', 'retry'], bad: ['remote'], f: [['retry', 'remote', 'bad', 'timeout'], ['retry', 'remote', 'good', 'again']], o: { mem: { c: ['1 ✗ timeout', '2 ✓ 200 OK'], hl: [1] } }, note: 'timeout … 500 ms later: 200 OK', m: ['rate()', '2', 'success'], hub: [['rest', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Which errors', h: 'Only transient errors, only harmless repetitions',
      p: ['Worth retrying are timeouts, broken connections, `503 Service Unavailable`, `429 Too Many Requests` and deadlocks or lock conflicts in the database. Pointless are `400`, `401`, `404`, a violated constraint or an expired card: the same question gets the same answer. In the first program `pay()` therefore ends after a single call, because only `IOException` is on the list.',
        'The second condition is **idempotency**. After a timeout you do not know whether the server has carried out the order; perhaps only the answer was lost. Reading may always be repeated, `PUT` and `DELETE` by definition, `POST` only with an idempotency key. Whoever repeats payments without a key is programming double charges.'],
      c: ['warn', 'A timeout says nothing about whether the work was done.'], on: ['retry'], bad: ['remote'], o: { mem: { c: ['timeout, 503, 429, deadlock ✓', '400, 404, card expired ✗'], hl: [0] } }, note: '@Retryable(includes = IOException.class)', m: ['pay()', '1', 'IllegalArgumentException'], hub: [['rest', 'idempotency-keys'], ['rest', 'safe-idempotent']] },
    { tag: 'VERSION', n: '@Retryable', h: 'Since Spring Framework 7 retry is built in',
      p: ['Formerly you needed the project Spring Retry. Since version 7 the core contains `org.springframework.resilience.annotation.Retryable`. You switch it on with `@EnableResilientMethods`, in Boot as well. The defaults are: 3 repetitions, 1 second pause, no growth, all exceptions. `includes` and `excludes` select, and attributes ending in `String` accept placeholders.',
        'Count carefully: `maxRetries = 3` means **one call plus three repetitions**, so four calls, as `timeout in call 4` shows. In the old Spring Retry, `maxAttempts = 3` meant three calls in total. When all attempts fail, the caller gets the **last original exception**, not a wrapper. The old annotation has the same name; check the import when you copy examples.'],
      v: 'Spring 7', c: ['warn', 'maxRetries = 3 → up to 4 calls. maxAttempts = 3 (Spring Retry) → 3 calls.'], on: ['retry', 'remote'], o: { mem: { c: ['call 1 ✗', 'call 2 ✗', 'call 3 ✗', 'call 4 ✗ → IOException'], hl: [3] } }, note: '@Retryable(includes = IOException.class, maxRetries = 3, delay = 10, multiplier = 2)', m: ['rate(99)', '4', 'IOException'],
      table: [['', 'Spring 7', 'Spring Retry 2'], ['Package', 'org.springframework.resilience', 'org.springframework.retry'], ['Switch on', '@EnableResilientMethods', '@EnableRetry'], ['Number', 'maxRetries = 3 (4 calls)', 'maxAttempts = 3 (3 calls)'], ['At the end', 'last exception', '@Recover method or exception'], ['Dependency', 'none', 'spring-retry']] },
    { tag: 'CONCEPT', n: 'Backoff', h: 'Wait longer after each failure',
      p: ['A fixed pause of 200 milliseconds is too short if the service needs ten seconds to restart. With `delay = 100, multiplier = 2` the pauses are 100, 200, 400, 800; `maxDelay` caps them. The second program prints the series of an `ExponentialBackOff`: after 1000 it does not grow any further, and −1 means “stop”, because the total time has been reached.',
        'Add up what this means for the caller: three pauses of 1, 2 and 4 seconds plus four timeouts of 2 seconds make 15 seconds. No user waits that long, and the gateway in front has given up after 10. So first set the **time budget** of the caller, then calculate the attempts. `timeout` in `@Retryable` limits the total duration.'],
      c: ['key', 'Total time = all timeouts + all pauses. It must fit into the budget of the caller.'], on: ['retry'], bad: ['caller'], o: { mem: { c: ['100', '200', '400', '800', '1000', '1000', 'stop'], hl: [6] } }, note: 'new ExponentialBackOff(100, 2) · maxInterval 1000 · maxElapsedTime 5000', m: ['4 × 2 s timeout', '1 + 2 + 4 s pause', '15 s'] },
    { tag: 'THEORY', n: 'Jitter', h: 'Without chance, all clients come back at the same moment',
      p: ['The service fails for a second, and 100 clients get the error simultaneously. All wait exactly 1 second, all come back simultaneously, the service collapses again, all wait 2 seconds. This is called a **thundering herd**. The third program counts: without jitter 100 calls arrive in the same tenth of a second, with jitter at most 19.',
        'Jitter means a random share. “Full jitter” draws the pause between 0 and the calculated value. In `@Retryable` you give `jitter = 100` as plus or minus in milliseconds around the delay; it grows with the multiplier. Set it always when more than one client exists, so practically always. Default is 0, no jitter.'],
      c: ['key', 'Backoff spreads the calls of one client, jitter those of all clients.'], on: ['retry'], bad: ['remote'], f: [['retry', 'remote', 'bad', '100 at once']], o: { mem: { c: ['without: 100', 'with jitter: 19'], hl: [1] } }, note: 'Math.min(cap, base << retry) → random between 0 and that', m: ['100 clients', 'same second', '100 → 19'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Proxy again', h: 'Self-invocation, transactions and the right order',
      p: ['`@Retryable` works through a proxy, so `shortcut()` with `this.rate()` fails on the first error, as the output shows. The combination with `@Transactional` is important: after a deadlock the transaction is dead, and each attempt needs a **new** one. So retry has to be outside, the transaction inside.',
        'The fourth program proves it with a transaction manager that logs: begin, rollback, begin, rollback, begin, commit. In the end there is exactly one row, that of attempt 3. Spring places the retry proxy outside of existing advice, so this works without configuration. If an outer method has already opened a transaction, however, all attempts share it, and it is already marked for rollback.'],
      c: ['warn', 'Retry outside, transaction inside. Never repeat within an outer transaction.'], on: ['retry', 'remote'], o: { mem: { c: ['begin → rollback', 'begin → rollback', 'begin → commit'], hl: [2] } }, note: '@Retryable(includes = TransientDataAccessResourceException.class) @Transactional', m: ['transfer()', '3', '1 row'], hub: [['sql', 'locking-deadlocks']] },
    { tag: 'CODE', n: 'RetryTemplate', h: 'Repeating a block of code without an annotation',
      p: ['`RetryTemplate` in `org.springframework.core.retry` repeats a lambda: `template.execute(() -> client.load(id))`. No proxy, no problem with `this`, and only the really critical line is repeated instead of the whole method. The `RetryPolicy` is built with `maxRetries`, `delay`, `multiplier`, `jitter`, `includes`, `excludes` and a free `predicate`, for instance for the status code.',
        'There is one difference at the end: `execute` throws a checked `RetryException` whose cause is the last error, while the earlier ones are attached as suppressed exceptions. `invoke` instead throws the original unchecked one. A `RetryListener` reports every repetition, which is what you need for a metric. Without a metric nobody notices that every third call only works on the second attempt.'],
      c: ['tip', 'Count retries as a metric: they hide a problem until it becomes a failure.'], on: ['retry', 'remote'], o: { mem: { c: ['retry of prices', 'retry of prices', 'ok in call 3'], hl: [2] } }, note: 'RetryPolicy.builder().maxRetries(3).delay(ofMillis(5)).multiplier(2).build()', m: ['prices', '3', 'ok'] },
    { tag: 'CONCEPT', n: 'Limit', h: '@ConcurrencyLimit: at most n at the same time',
      p: ['With virtual threads twenty thousand requests can run simultaneously, but the printer or the partner system tolerates only two. `@ConcurrencyLimit(2)` lets at most two calls into the method, the others wait. In the first program twenty threads call `print()`, and the counter never shows more than 2.',
        'Waiting is the default (`BLOCK`). With `policy = REJECT` the surplus call gets an `InvocationRejectedException` immediately, from which you make a 429 or 503. That is often better: an endless queue of waiting users is merely a slow failure. The limit applies **per process**: with four servers eight calls arrive. `@ConcurrencyLimit(1)` is a simple lock for a bean.'],
      v: 'Spring 7', c: ['key', 'Virtual threads remove the pool as a brake; @ConcurrencyLimit puts it back.'], on: ['limit', 'remote'], f: [['limit', 'remote', 'good', 'max 2']], o: { mem: { c: ['inside: 2', 'waiting: 18'], hl: [0] } }, note: '@ConcurrencyLimit(limit = 2, policy = ConcurrencyLimit.ThrottlePolicy.REJECT)', m: ['20 threads', '2 at once', 'wait or reject'], hub: [['sys', 'circuit-breakers']] },
    { tag: 'PROBLEM', n: 'Layers', h: 'Three retries on four levels make 256 calls',
      p: ['The browser repeats three times, the gateway as well, the order service too, and so does its client for the payment. If the payment service is down, one click produces 4 × 4 × 4 × 4 = 256 calls to the service that is already on its knees. The third program calculates this series. This is why a failure of two minutes sometimes lasts two hours.',
        'The rule: repeat on **one** level, usually the one directly next to the failing service, since it knows the error best. The levels above pass the error on. In addition a budget helps: at most 10 percent additional calls. With 1000 failing requests this makes 1099 calls instead of 4000, and the service has a chance to recover.'],
      c: ['warn', 'Retries multiply from layer to layer. Repeat in one place only.'], on: ['retry'], bad: ['remote', 'caller'], o: { mem: { c: ['4', '16', '64', '256'], hl: [3] } }, note: '1000 failing requests: 4000 calls, with a budget of 10 %: 1099', m: ['1 click', '256', 'still down'], hub: [['sys', 'backpressure']] },
    { tag: 'CONCEPT', n: 'Circuit breaker', h: 'If it stays broken, stop asking',
      p: ['Retry helps against failures of seconds. For minutes you need the opposite: a **circuit breaker** counts errors, and when for example half of the last 20 calls have failed, it opens. For 30 seconds every call fails immediately, without waiting for a timeout. Then a few trial calls are let through; if they work, it closes again.',
        'Spring Framework 7 contains no circuit breaker. Take Resilience4j, usually through Spring Cloud Circuit Breaker or its annotations. The usual order from outside to inside: retry, circuit breaker, limit, timeout, call. An open breaker should not be retried. And give the caller something useful: the last known rate, an empty list, an honest message.'],
      c: ['tip', 'Seconds: retry. Minutes: circuit breaker. Always: a timeout.'], on: ['limit'], bad: ['remote'], f: [['caller', 'limit', 'bad', 'open: fails at once']], o: { mem: { c: ['closed', '50 % errors → open 30 s', 'half-open: trial calls'], hl: [1] } }, note: 'Resilience4j: @CircuitBreaker(name = "payment", fallbackMethod = "later")', m: ['down for minutes', '0', 'fast failure'], hub: [['sys', 'circuit-breakers']],
      table: [['Tool', 'Protects', 'Against'], ['Timeout', 'your threads', 'answers that never come'], ['Retry', 'the caller', 'short failures'], ['Backoff + jitter', 'the service', 'waves of repetitions'], ['Circuit breaker', 'both', 'long failures'], ['Concurrency limit', 'the service', 'too many at once'], ['Fallback', 'the user', 'an empty page']] },
    { tag: 'CASE', n: 'Futures', h: 'Asynchronous methods: what exactly is being repeated?',
      p: ['A `@Retryable` method that returns a `CompletableFuture` returns normally; the error comes later, in the future. A test for this lesson with Spring 7.1 shows: the method is called **once**, and the caller gets the failed future. For reactive types (`Mono`, `Flux`) Spring does support the repetition, since it can attach it to the pipeline.',
        'So combine the two differently: the outer bean is `@Async`, and inside it calls a **synchronous** `@Retryable` method of another bean. Then the worker thread waits during the pauses, which is cheap with virtual threads. Also note: a pause blocks its thread. A hundred retrying requests with pauses of seconds occupy a hundred Tomcat threads.'],
      c: ['warn', 'CompletableFuture as return type: @Retryable does not see the later error.'], on: ['caller'], bad: ['retry'], o: { mem: { c: ['call 1 → future', '✗ later', 'no call 2'], hl: [2] } }, note: '@Async outside → @Retryable (synchronous) inside', m: ['future()', '1', 'failed future'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'What is asked about retries',
      p: ['“How do you call an unreliable service?” Answer in layers: timeout first, since without it nothing else works. Then retry with exponential backoff and jitter, only for transient errors and idempotent calls. Then a circuit breaker for longer failures, a limit for parallel calls, and a fallback. End with metrics.',
        '“Your payment call got a timeout. What do you do?” Not simply repeat. With an idempotency key you may repeat, because the provider recognises the key. Without one, you ask for the status first, or store the payment as “unclear” and let a job clarify it. This answer separates people who have read about retries from those who have operated them.'],
      c: ['tip', 'Always begin with the timeout, always end with the idempotency.'], on: ['caller', 'retry', 'limit', 'remote'], o: { mem: { c: ['timeout', 'retry + jitter', 'breaker', 'limit', 'fallback'], hl: [0] } }, note: 'timeout → retry(backoff, jitter) → circuit breaker → limit → fallback', m: ['payment', 'same key', 'charged once'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program shows both annotations, the second the `RetryTemplate` with listener and backoff series, the third calculates jitter, layers and budget in plain Java, the fourth shows that each attempt has its own transaction.',
        'Before you write `@Retryable`, answer: Is the error short? Is the repetition harmless? Does the total time fit? Does somebody else already repeat? If one answer is missing, a quick honest error is the better product.'],
      c: ['key', 'Short error, harmless repetition, enough time, only one layer.'], on: ['caller', 'retry', 'limit', 'remote'], o: { mem: { c: ['transient?', 'idempotent?', 'in the budget?', 'only here?'], hl: [1] } }, note: '@Retryable(includes = …, maxRetries = 3, delay = 100, jitter = 50, multiplier = 2, maxDelay = 1000)', m: ['any call', '4 questions', 'retry or not'],
      table: [['Error', 'Reaction'], ['Timeout, 503, connection', 'retry if idempotent'], ['429', 'wait as long as Retry-After says'], ['Deadlock, lock conflict', 'retry the whole transaction'], ['400, 404, 409', 'no retry'], ['Down for minutes', 'circuit breaker, fallback'], ['Unclear payment', 'same key or ask for the status']] },
  ],
  code: { title: 'JAVA', name: 'Resilient.java', note: '@Retryable and @ConcurrencyLimit of Spring Framework 7.', lib: 'Spring Framework 7.1',
    src: `import java.io.IOException;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.context.annotation.*;
import org.springframework.resilience.annotation.*;
import org.springframework.stereotype.Service;

@Service
class Gateway {
  private int calls;
  public void reset() { calls = 0; }
  @Retryable(includes = IOException.class, maxRetries = 3, delay = 10, multiplier = 2, maxDelay = 100, jitter = 2)
  public String rate(int failures) throws IOException {
    if (++calls <= failures) throw new IOException("timeout in call " + calls);
    return "rate after " + calls + " calls";
  }
  @Retryable(includes = IOException.class, delay = 10)
  public String pay() { calls++; throw new IllegalArgumentException("card expired"); }   // retrying cannot help

  public String shortcut() throws IOException { return rate(1); }      // this.rate(): no retry
}

@Service
class Printer {
  private final AtomicInteger now = new AtomicInteger(), most = new AtomicInteger();
  public int most() { return most.get(); }
  @ConcurrencyLimit(2)
  public void print() throws InterruptedException {
    most.accumulateAndGet(now.incrementAndGet(), Math::max);
    Thread.sleep(5);
    now.decrementAndGet();
  }
}

@Configuration
@EnableResilientMethods
@Import({Gateway.class, Printer.class})
class Config { }

public class Main {
  static void run(String label, Gateway g, Callable<String> c) {
    g.reset();                                                       // never touch fields through a proxy
    String r;
    try { r = c.call(); } catch (Exception e) { r = e.getClass().getSimpleName() + ": " + e.getMessage(); }
    System.out.println(label + " -> " + r);
  }
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Gateway g = ctx.getBean(Gateway.class);
      run("fails twice  ", g, () -> g.rate(2));
      run("fails always ", g, () -> g.rate(99));
      run("wrong card   ", g, g::pay);
      run("self-call    ", g, g::shortcut);
      Printer p = ctx.getBean(Printer.class);
      try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 20; i++) pool.submit(() -> { p.print(); return null; });
      }
      System.out.println("20 threads, at most " + p.most() + " at once");
    }
  }
}`,
    out: `fails twice   -> rate after 3 calls
fails always  -> IOException: timeout in call 4
wrong card    -> IllegalArgumentException: card expired
self-call     -> IOException: timeout in call 1
20 threads, at most 2 at once` },
  codes: [
    { title: 'JAVA', name: 'Template.java', note: 'RetryTemplate with policy, listener and the pauses of three backoff strategies.', lib: 'Spring Framework 7.1',
    src: `import java.time.Duration;
import java.util.*;
import org.springframework.core.retry.*;
import org.springframework.util.backoff.*;

public class Main {
  static int calls;
  static String flaky(int failures) {
    if (++calls <= failures) throw new IllegalStateException("call " + calls);
    return "ok in call " + calls;
  }
  static List<Long> waits(BackOff b, int n) {
    var e = b.start();
    var out = new ArrayList<Long>();
    for (int i = 0; i < n; i++) { long w = e.nextBackOff(); out.add(w); if (w == BackOffExecution.STOP) break; }
    return out;
  }
  public static void main(String[] args) throws Exception {
    var policy = RetryPolicy.builder().maxRetries(3).delay(Duration.ofMillis(5)).multiplier(2)
        .excludes(IllegalArgumentException.class)
        .predicate(e -> !"fatal".equals(e.getMessage())).build();
    var template = new RetryTemplate(policy);
    template.setRetryListener(new RetryListener() {
      public void beforeRetry(RetryPolicy p, Retryable<?> r) { System.out.println("  retry of " + r.getName()); }
      public void onRetryPolicyExhaustion(RetryPolicy p, Retryable<?> r, RetryException e) { System.out.println("  gave up after " + e.getRetryCount() + " retries"); }
    });
    System.out.println(template.execute(named("prices", () -> flaky(2))));
    calls = 0;
    try { template.execute(named("stock", () -> flaky(99))); }
    catch (RetryException e) { System.out.println(e.getClass().getSimpleName() + ", cause " + e.getCause().getMessage() + ", suppressed " + e.getSuppressed().length); }
    calls = 0;
    try { template.execute(named("card", () -> { calls++; throw new IllegalArgumentException("bad"); })); }
    catch (RetryException e) { System.out.println("excluded: calls " + calls + ", cause " + e.getCause().getMessage()); }

    var grow = new ExponentialBackOff(100, 2);
    grow.setMaxInterval(1_000);
    grow.setMaxElapsedTime(5_000);
    System.out.println("exponential " + waits(grow, 10));
    System.out.println("fixed       " + waits(new FixedBackOff(200, 3), 10));
    System.out.println("defaults    " + waits(RetryPolicy.withDefaults().getBackOff(), 10));
  }
  static <T> Retryable<T> named(String name, Retryable<T> r) {
    return new Retryable<>() {
      public T execute() throws Throwable { return r.execute(); }
      public String getName() { return name; }
    };
  }
}`,
    out: `  retry of prices
  retry of prices
ok in call 3
  retry of stock
  retry of stock
  retry of stock
  gave up after 3 retries
RetryException, cause call 4, suppressed 3
  gave up after 0 retries
excluded: calls 1, cause bad
exponential [100, 200, 400, 800, 1000, 1000, 1000, 1000, -1]
fixed       [200, 200, 200, -1]
defaults    [1000, 1000, 1000, -1]` },
    { title: 'JAVA', name: 'Storm.java', note: 'Jitter, retries over several layers and a retry budget, calculated in plain Java.', noviz: true,
    src: `import java.util.*;

public class Main {
  // Full jitter: a random time between 0 and min(cap, base * 2^n)
  static long backoff(int retry, long base, long cap, Random r) {
    long top = Math.min(cap, base << retry);
    return r.nextLong(top + 1);
  }
  // 100 clients fail at the same moment. How many come back in the busiest 100 ms?
  static int busiest(boolean jitter) {
    var perWindow = new TreeMap<Long, Integer>();
    var r = new Random(42);
    for (int client = 0; client < 100; client++) {
      long t = 0;
      for (int retry = 0; retry < 4; retry++) {
        t += jitter ? backoff(retry, 1_000, 8_000, r) : 1_000L << retry;
        perWindow.merge(t / 100, 1, Integer::sum);
      }
    }
    return Collections.max(perWindow.values());
  }
  // A budget: at most 10 percent extra calls
  static int callsWithBudget(int requests, int retriesEach, double budget) {
    double tokens = 0; int calls = 0;
    for (int i = 0; i < requests; i++) {
      calls++; tokens += budget;                                     // every request pays in a little
      for (int k = 0; k < retriesEach && tokens >= 1; k++) { tokens--; calls++; }
    }
    return calls;
  }
  public static void main(String[] args) {
    System.out.println("busiest 100 ms without jitter: " + busiest(false));
    System.out.println("busiest 100 ms with jitter:    " + busiest(true));
    int layers = 1;
    for (String layer : List.of("browser", "gateway", "orders", "payment")) {
      layers *= 4;                                                   // 1 call + 3 retries
      System.out.println("retries down to " + layer + ": up to " + layers + " calls");
    }
    System.out.println("1000 failing requests, 3 retries each: " + 1000 * 4 + " calls");
    System.out.println("the same with a budget of 10 %:        " + callsWithBudget(1000, 3, 0.1) + " calls");
  }
}`,
    out: `busiest 100 ms without jitter: 100
busiest 100 ms with jitter:    19
retries down to browser: up to 4 calls
retries down to gateway: up to 16 calls
retries down to orders: up to 64 calls
retries down to payment: up to 256 calls
1000 failing requests, 3 retries each: 4000 calls
the same with a budget of 10 %:        1099 calls` },
    { title: 'JAVA', name: 'RetryAndTransaction.java', note: 'Every attempt gets its own transaction.', lib: 'Spring Framework 7.1 + JDBC',
    src: `import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.dao.TransientDataAccessResourceException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.*;
import org.springframework.resilience.annotation.*;
import org.springframework.resilience.retry.MethodRetryEvent;
import org.springframework.transaction.*;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.support.DefaultTransactionStatus;

class Transfers {
  private final JdbcTemplate jdbc; private int attempts;
  Transfers(JdbcTemplate jdbc) { this.jdbc = jdbc; }
  @Retryable(includes = TransientDataAccessResourceException.class, delay = 5)
  @Transactional
  public int transfer() {
    jdbc.update("INSERT INTO booking VALUES (?)", ++attempts);
    if (attempts < 3) throw new TransientDataAccessResourceException("deadlock in attempt " + attempts);
    return attempts;
  }
}

@Configuration
@EnableTransactionManagement
@EnableResilientMethods
@Import(Transfers.class)
class Config {
  @Bean DataSource ds() { return new DriverManagerDataSource("jdbc:h2:mem:r;DB_CLOSE_DELAY=-1"); }
  @Bean JdbcTemplate jdbc(DataSource ds) { return new JdbcTemplate(ds); }
  @Bean PlatformTransactionManager tm(DataSource ds) {
    return new DataSourceTransactionManager(ds) {
      @Override protected void doBegin(Object tx, TransactionDefinition d) { System.out.println("begin"); super.doBegin(tx, d); }
      @Override protected void doCommit(DefaultTransactionStatus s) { System.out.println("commit"); super.doCommit(s); }
      @Override protected void doRollback(DefaultTransactionStatus s) { System.out.println("rollback"); super.doRollback(s); }
    };
  }
  @EventListener void failed(MethodRetryEvent e) { System.out.println("event: " + e.getFailure().getMessage() + ", aborted " + e.isRetryAborted()); }
}

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var jdbc = ctx.getBean(JdbcTemplate.class);
      jdbc.execute("CREATE TABLE booking(attempt INT)");
      System.out.println("result: attempt " + ctx.getBean(Transfers.class).transfer());
      System.out.println("rows " + jdbc.queryForList("SELECT attempt FROM booking", Integer.class));
    }
  }
}`,
    out: `begin
rollback
event: deadlock in attempt 1, aborted false
begin
rollback
event: deadlock in attempt 2, aborted false
begin
commit
result: attempt 3
rows [3]` },
  ],
  quiz: [
    ['`@Retryable(maxRetries = 3)` in Spring 7: how many calls at most?', ['3', '4', '2', '6'], 1, 'One call plus three repetitions.'],
    ['What is jitter for?', ['It makes the pause shorter', 'It counts the attempts', 'It spreads the repetitions of many clients in time', 'It encrypts the call'], 2, 'Without it all come back at the same moment.'],
    ['Which error should **not** be repeated?', ['404 Not Found', '503 Service Unavailable', 'Connection reset', 'Deadlock'], 0, 'The same question gets the same answer.'],
  ],
  cheat: ['Retry only transient errors and idempotent calls.', 'Spring 7: @EnableResilientMethods, @Retryable, @ConcurrencyLimit; no extra dependency.', 'maxRetries = 3 → 4 calls.', 'delay, multiplier, maxDelay, jitter; default jitter 0.', 'Retry outside, transaction inside.', 'RetryTemplate: execute throws RetryException, cause = last error.', 'One layer repeats; 4 layers × 3 retries = 256 calls.', 'Long failures: circuit breaker (Resilience4j).', 'Order of thought: timeout, retry, breaker, limit, fallback.'],
}),
};
