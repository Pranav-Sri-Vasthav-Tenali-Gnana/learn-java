export default {
'aop-concepts': [
  ['m', 'What is a cross-cutting concern?', ['A class with many subclasses', 'A dependency cycle', 'A requirement such as logging or transactions that affects many classes', 'A method with many parameters'], 2, 'It lies across the classes instead of belonging to one.'],
  ['m', 'What is a join point in Spring AOP?', ['Any line of code', 'A method call on a Spring bean', 'A field access', 'A constructor call'], 1, 'AspectJ knows more kinds, Spring’s proxies only method calls.'],
  ['m', 'What is a pointcut?', ['An expression that selects join points', 'The code that is added', 'The proxy object', 'The time of the call'], 0, 'Pointcut = where; advice = what.'],
  ['m', 'What is an advice?', ['A comment for the developer', 'The target object', 'The annotation at the method', 'The code that runs at a selected join point'], 3, 'It has one of five types: before, after, afterReturning, afterThrowing, around.'],
  ['m', 'Which advice type can change the return value seen by the caller to another object?', ['@AfterReturning', '@After', '@Around', '@Before'], 2, '@AfterReturning can see (and mutate) the object but not replace it.'],
  ['m', 'How can a `@Before` advice prevent the target from running?', ['return false', 'By throwing an exception', 'By not calling proceed()', 'It cannot'], 1, 'It has no ProceedingJoinPoint; only an exception stops the chain.'],
  ['m', 'What does `@After` correspond to?', ['finally', 'catch', 'return', 'try'], 0, 'It runs after success and after an exception.'],
  ['m', 'An `@AfterThrowing` advice logs an exception. What does the caller receive?', ['null', 'A wrapped AopException', 'Nothing', 'The exception, unchanged'], 3, 'This advice observes; it cannot swallow the exception.'],
  ['m', 'Which parameter type does an `@Around` advice need?', ['`JoinPoint`', '`MethodInvocation`', '`ProceedingJoinPoint`', '`Method`'], 2, 'Only this type has proceed().'],
  ['m', 'What is the correct order within one aspect for a successful call (Spring 5.2.7+)?', ['Before, Around, target, After, AfterReturning', 'Around, Before, target, AfterReturning, After, rest of Around', 'Around, target, Before, After', 'Before, target, After, Around'], 1, '@Around encloses everything, @After works like finally around @AfterReturning.'],
  ['m', 'Two aspects have `@Order(1)` and `@Order(2)`. Which one finishes **last**?', ['The one with 1', 'The one with 2', 'Both at the same time', 'It is random'], 0, 'Smaller number = outermost: first in, last out.'],
  ['m', 'What does `execution(* com.acme..*.*(..))` select?', ['Only classes in com.acme', 'Only public methods', 'Only methods without parameters', 'All methods in com.acme and its sub-packages'], 3, 'The two dots in the package include everything below.'],
  ['m', 'Which designator selects by class and not by signature?', ['`execution`', '`args`', '`within`', '`@annotation`'], 2, 'within(com.acme.Order) covers all methods of this type.'],
  ['m', 'What is `bean(*Service)`?', ['An AspectJ standard', 'A Spring-only designator that selects by bean name', 'A misprint', 'A selector for annotations'], 1, 'AspectJ itself knows no beans.'],
  ['m', 'What does `@Before("ops() && args(id)")` with `void check(long id)` do in addition to matching?', ['It passes the argument value to the advice', 'It changes the argument', 'It converts the argument to text', 'Nothing'], 0, 'Names in args(…) bind values to the parameters of the advice.'],
  ['m', 'Which dependency does a Boot 4 application need for `@Aspect` classes?', ['spring-boot-starter-web', 'The AspectJ compiler', 'A Java agent', 'spring-boot-starter-aspectj'], 3, 'In Boot 3 it was called spring-boot-starter-aop.'],
  ['m', 'Why is `execution(* *(..))` as a pointcut a bad idea?', ['It does not compile', 'It finds nothing', 'It matches almost every bean: slow start, failures with final classes', 'It only matches private methods'], 2, 'Limit it to your own packages.'],
  ['m', 'Which concern does **not** belong in an aspect?', ['Response time metrics', 'The calculation of the discount', 'Audit entries', 'Transactions'], 1, 'Business rules must be visible in the business code.'],
  ['m', 'A `void` method with `@Pointcut("…")` and an empty body: when is it executed?', ['Never, it only gives the expression a name', 'Before each advice', 'At start-up', 'After each call'], 0, 'The method signature serves as a name for reuse.'],
  ['m', 'What distinguishes a servlet filter from an aspect?', ['Nothing', 'The filter runs later', 'An aspect sees only HTTP', 'The filter sees HTTP requests, the aspect method calls on beans'], 3, 'A filter runs before DispatcherServlet and knows no service methods.'],
  ['o', `import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class Greeter { public String hi(String n) { System.out.println("hi " + n); return "ok"; } }
@Aspect class A {
  @Before("execution(* hi(..))") public void b() { System.out.println("before"); }
  @After("execution(* hi(..))") public void a() { System.out.println("after"); }
  @AfterReturning("execution(* hi(..))") public void r() { System.out.println("returning"); }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new Greeter());
    f.addAspect(new A());
    Greeter g = f.getProxy();
    g.hi("ana");
  }
}`, ['before\nhi ana\nreturning\nafter', 'before\nhi ana\nafter\nreturning', 'hi ana\nbefore\nreturning\nafter', 'before\nreturning\nhi ana\nafter'], 0, 'Since 5.2.7 @After comes after @AfterReturning, like finally.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class Calc { public String name() { return "calc"; } }
@Aspect class A {
  @Around("execution(* name())") public Object time(ProceedingJoinPoint p) throws Throwable {
    p.proceed();
    return null;
  }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new Calc());
    f.addAspect(new A());
    Calc c = f.getProxy();
    System.out.println(c.name());
  }
}`, ['calc', 'null', 'An exception', '(nothing)'], 1, 'The advice throws away the result; for objects nobody complains.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class Calc { public int total() { return 42; } }
@Aspect class A {
  @Around("execution(* total())") public Object time(ProceedingJoinPoint p) throws Throwable { p.proceed(); return null; }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new Calc());
    f.addAspect(new A());
    Calc c = f.getProxy();
    try { System.out.println(c.total()); }
    catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['42', '0', 'NullPointerException', 'AopInvocationException'], 3, 'null cannot become an int; the proxy reports it.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class Shop { public String buy(String who, int n) { return who + " buys " + n; } }
@Aspect class A {
  @Around("execution(* buy(..)) && args(who, n)")
  public Object limit(ProceedingJoinPoint p, String who, int n) throws Throwable {
    return p.proceed(new Object[] {who.toUpperCase(), Math.min(n, 5)});
  }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new Shop());
    f.addAspect(new A());
    Shop s = f.getProxy();
    System.out.println(s.buy("ana", 9));
  }
}`, ['ana buys 9', 'ANA buys 9', 'ANA buys 5', 'ana buys 5'], 2, 'proceed(Object[]) passes changed arguments to the target.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class Bank { public void pay(int c) { if (c < 0) throw new IllegalArgumentException("neg"); if (c == 0) throw new IllegalStateException("zero"); } }
@Aspect class A {
  @AfterThrowing(pointcut = "execution(* pay(..))", throwing = "e")
  public void log(IllegalArgumentException e) { System.out.println("advice " + e.getMessage()); }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new Bank());
    f.addAspect(new A());
    Bank b = f.getProxy();
    for (int c : new int[] {-1, 0, 1})
      try { b.pay(c); System.out.println("paid"); } catch (RuntimeException e) { System.out.println("caller " + e.getMessage()); }
  }
}`, ['advice neg\ncaller neg\nadvice zero\ncaller zero\npaid', 'advice neg\ncaller neg\ncaller zero\npaid', 'advice neg\ncaller zero\npaid', 'caller neg\ncaller zero\npaid'], 1, 'The parameter type filters: IllegalStateException does not match.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;
import org.springframework.core.annotation.Order;

class T { public void go() { System.out.println("go"); } }
@Aspect @Order(2) class Two {
  @Around("execution(* go())") public Object a(ProceedingJoinPoint p) throws Throwable { System.out.println("2("); Object r = p.proceed(); System.out.println(")2"); return r; }
}
@Aspect @Order(1) class One {
  @Around("execution(* go())") public Object a(ProceedingJoinPoint p) throws Throwable { System.out.println("1("); Object r = p.proceed(); System.out.println(")1"); return r; }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new T());
    f.addAspect(new One());
    f.addAspect(new Two());
    T t = f.getProxy();
    t.go();
  }
}`, ['2(\n1(\ngo\n)1\n)2', '1(\n)1\n2(\ngo\n)2', '1(\n2(\ngo\n)1\n)2', '1(\n2(\ngo\n)2\n)1'], 3, 'The smaller number is the outer bracket.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.aop.aspectj.AspectJExpressionPointcut;

class Repo {
  public void save(String a) { }
  public void save(String a, int b) { }
  public void save(int b, String a) { }
  public void save() { }
}
public class Main {
  public static void main(String[] args) {
    for (String e : new String[] {"execution(* save(String, ..))", "execution(* save(*))", "execution(* save(..))"}) {
      var p = new AspectJExpressionPointcut();
      p.setExpression(e);
      int n = 0;
      for (var m : Repo.class.getDeclaredMethods()) if (p.matches(m, Repo.class)) n++;
      System.out.print(n + " ");
    }
  }
}`, ['2 1 4', '1 1 4', '2 3 4', '3 1 3'], 0, '(String, ..) = one or more with a String first; (*) = exactly one; (..) = all.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `List<UnaryOperator<Supplier<String>>> advices = List.of(
    next -> () -> "a(" + next.get() + ")",
    next -> () -> "b(" + next.get() + ")");
Supplier<String> call = () -> "T";
for (var a : advices) call = a.apply(call);
System.out.println(call.get());`, ['a(b(T))', 'b(a(T))', 'ab(T)', 'T'], 1, 'Wrapping in list order makes the last advice the outermost; a proxy therefore wraps from the end.'],
  ['o', `import java.lang.reflect.*;

interface Svc { String run(); }
public class Main {
  public static void main(String[] args) {
    Svc target = () -> "value";
    Svc p = (Svc) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {Svc.class}, (proxy, m, a) -> {
      if (m.getName().equals("run")) return "[" + m.invoke(target, a) + "]";
      return m.getName();
    });
    System.out.println(p.run() + " " + p.toString());
  }
}`, ['value value', '[value] Main', '[value] toString', 'value toString'], 2, 'toString() goes through the handler as well, like equals and hashCode.'],
  ['o', `var log = new ArrayList<String>();
Runnable target = () -> { log.add("target"); throw new IllegalStateException("x"); };
Runnable proxied = () -> {
  log.add("before");
  try { target.run(); log.add("returning"); }
  catch (RuntimeException e) { log.add("throwing"); throw e; }
  finally { log.add("after"); }
};
try { proxied.run(); } catch (IllegalStateException e) { log.add("caller"); }
System.out.println(log);`, ['[before, target, after, throwing, caller]', '[before, target, returning, after, caller]', '[before, target, throwing, caller]', '[before, target, throwing, after, caller]'], 3, 'The advice types are a try/catch/finally around the target.'],
  ['o', `import java.util.*;
interface Step { String go(List<Step> rest); }
public class Main {
  static String next(List<Step> l) { return l.isEmpty() ? "target" : l.get(0).go(l.subList(1, l.size())); }
  public static void main(String[] args) {
    Step retry = r -> { String a = next(r); return a.equals("target") ? a + "," + next(r) : a; };
    Step stop = r -> "stopped";
    Step pass = r -> "<" + next(r) + ">";
    System.out.println(next(List.of(pass, retry)));
    System.out.println(next(List.of(pass, stop, retry)));
  }
}`, ['<target,target>\n<stopped>', '<target>\n<stopped>', '<target,target>\nstopped', '<target,target>\n<stopped,stopped>'], 0, 'An around advice may call the rest twice (retry) or not at all (stop).'],
  ['o', `import org.aspectj.lang.annotation.*;
import org.springframework.context.annotation.*;

class Svc { public void work() { System.out.println("work"); } }
@Aspect class Log { @Before("within(Svc)") public void b() { System.out.println("log"); } }
@Configuration @Import({Svc.class, Log.class})
class Config { }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) { ctx.getBean(Svc.class).work(); }
  }
}`, ['log\nwork', 'work\nlog', 'work', 'An exception at start-up'], 2, '@EnableAspectJAutoProxy is missing, so nobody evaluates the aspect.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['t', 'Explain AOP and its terms with one example.', 'AOP takes code that is needed at many places, such as logging, transactions or permission checks, out of the business methods and writes it once. The class that contains it is the aspect. A pointcut is the expression that says where it applies, for example all public methods in the package service. The advice is the code that runs there, and a join point is one concrete place, in Spring always a method call on a bean.\nSpring implements it with proxies: the container gives out an object of the same type that runs the advice and then calls the real object, the target. @Transactional is the best-known example: the advice opens a transaction before the method, commits after a normal return and rolls back after a RuntimeException, and the method itself contains no line about it.'],
  ['t', 'Which advice types exist and when do you use which?', '@Before runs before the target and is suitable for checks that end with an exception. @AfterReturning sees the result after success, @AfterThrowing the exception after a failure, optionally filtered by type. @After runs in both cases, like finally. @Around encloses the call, gets a ProceedingJoinPoint and decides if, when and how often the target is called.\nI use the weakest type that is sufficient, because @Around has three typical errors: proceed() forgotten, the result not returned, the exception swallowed. @Around is necessary for time measurement, caching, retries, transactions and for changing arguments or results. For a simple log line after an error @AfterThrowing is clearer and safer.'],
  ['t', 'In which order do several advices run?', 'Within one aspect the order by type is fixed since Spring 5.2.7: @Around begins, then @Before, then the target, then @AfterReturning or @AfterThrowing, then @After, and finally the part of @Around after proceed(). Two advices of the same type in one aspect have no guaranteed order, so I merge them or move them into two aspects.\nBetween aspects @Order or the Ordered interface decides. The smaller number is the outer one: its code comes first on the way in and last on the way out. Without a specification an aspect has the lowest precedence, as do transactions and caching by default. The order has consequences for content: a security check must be outside the cache, otherwise the cache delivers data without a check.'],
  ['t', 'What does the pointcut execution(* com.acme.service..*Service.*(..)) mean? How would you narrow it down?', 'It selects the execution of methods with any return type, in classes whose name ends in Service, located in the package com.acme.service or below it, with any method name and any number of parameters. The first star is the return type, the two dots behind service include sub-packages, the two dots in the parentheses mean any parameters.\nI would narrow it with public in front of the return type or with a second condition, for instance && @annotation(com.acme.Audited), so that only marked methods are found. In larger projects I prefer the annotation as the main criterion: naming rules change, and the reader of a service method sees from the annotation that something is happening.'],
  ['t', 'What is the difference between a filter, an interceptor and an aspect?', 'A servlet filter stands in front of the DispatcherServlet and works with the raw request and response. It is right for things that concern every HTTP request, such as security, compression, CORS or a correlation id, and it also sees requests for which there is no controller. A HandlerInterceptor belongs to Spring MVC, knows the selected controller method and can work before, after and at the end of the request.\nAn aspect knows nothing of HTTP. It is bound to method calls on beans, sees typed arguments and return values and also works for jobs and message listeners. Rule: URL or header, filter; controller and model, interceptor; business operation in the service, aspect.'],
  ['t', 'What can go wrong in an @Around advice?', 'First, proceed() is not called: the business method silently does not run. Second, the result is not returned: the caller receives null, and for a primitive return type an AopInvocationException is thrown. Third, the exception is caught and not rethrown: the caller believes in success, and an outer transaction aspect commits, because it sees no exception.\nFourth, asynchronous methods: if the target returns a CompletableFuture, the code after proceed() runs at once, long before the work is finished, so a time measurement is worthless. Fifth, side effects of the advice itself: if writing the log entry fails, the business operation fails too. That is why the additional code should have its own error handling.'],
  ['t', 'Where does the Spring Framework itself use AOP?', 'All the annotations that change the behaviour of a method work this way: @Transactional opens and closes transactions, @Cacheable, @CachePut and @CacheEvict put a cache around the method, @Async moves the call to an executor, @PreAuthorize and @PostAuthorize check permissions, @Retryable and @ConcurrencyLimit repeat or brake calls, @Validated checks the arguments.\nAll of them register an advisor consisting of a pointcut (is the annotation there?) and a MethodInterceptor. Therefore they share the same limits: no effect for calls via this, for private, static and final methods, and for objects created with new. Whoever has understood the proxy understands all of them at once.'],
  ['t', 'When would you not use an aspect?', 'Not for business rules. If a discount or a check of the credit limit sits in an aspect, the method lies: it looks complete and yet computes something different. The search for usages does not find the aspect, and the debugger runs through generated classes. Whoever changes the method does not know the rule.\nAlso not if only one or two places are affected; there a private method that accepts a lambda, or a decorator class, is easier to read. For HTTP matters there are filters and interceptors. My test question is: would the method still be correct in terms of business if the aspect were missing? Without a log line yes, without a discount no.'],
  ['t', 'How do args(…) and @annotation(…) differ as selection and as binding?', 'With a type name they select: args(String) finds calls with exactly one argument that is a String at run time, @annotation(com.acme.Audited) finds methods that carry the annotation. args looks at the actual objects, unlike execution(* *(String)), which looks at the declared parameter types.\nWith a parameter name they bind in addition: @Before("ops() && args(id, ..)") with void check(long id) hands over the first argument typed, @Around("@annotation(audited)") the annotation instance with its attributes. That is safer than getArgs()[0] with a cast. The names must be available at run time through the compiler option -parameters, or be given with argNames.'],
  ['t', 'An aspect is not being called. How do you search for the cause?', 'First I check whether the aspect is a bean: @Aspect alone is not enough, it needs @Component and must be within the component scan, and the AspectJ starter or @EnableAspectJAutoProxy must be present. Then I look at the class name of the target bean in the debugger. If it contains $$SpringCGLIB$$ or $Proxy, the bean is wrapped; otherwise the pointcut did not match.\nIf there is a proxy, I look at the call: does it come from the same class via this, is the method private, static or final, was the object created with new, or does the call happen in @PostConstruct? I test the expression in isolation with AspectJExpressionPointcut or AspectJProxyFactory in a small unit test.'],
  ['c', 'An advice chain', 'Write class `Chain` with `Chain add(UnaryOperator<Supplier<String>> advice)` and `String call(Supplier<String> target)`. The advice added **first** is the outermost. An advice receives the rest of the chain as a `Supplier` and returns a new one. `call` may be used several times.', `import java.util.*;
import java.util.function.*;
class Chain {
  private final List<UnaryOperator<Supplier<String>>> advices = new ArrayList<>();
  Chain add(UnaryOperator<Supplier<String>> a) { advices.add(a); return this; }
  String call(Supplier<String> target) {
    Supplier<String> s = target;
    for (var a : advices) s = a.apply(s);
    return s.get();
  }
}`, `Chain c = new Chain().add(n -> () -> "a(" + n.get() + ")").add(n -> () -> "b(" + n.get() + ")");
checkEq("a(b(T))", c.call(() -> "T"), "first added is outermost");
checkEq("a(b(U))", c.call(() -> "U"), "reusable");
checkEq("T", new Chain().call(() -> "T"), "no advice");
int[] runs = {0};
checkEq("no", new Chain().add(n -> () -> "no").add(n -> n).call(() -> { runs[0]++; return "T"; }), "advice may stop the chain");
checkEq(0, runs[0], "target not called");`, `import java.util.*;
import java.util.function.*;
class Chain {
  private final List<UnaryOperator<Supplier<String>>> advices = new ArrayList<>();
  Chain add(UnaryOperator<Supplier<String>> a) { advices.add(a); return this; }
  String call(Supplier<String> target) {
    Supplier<String> s = target;
    for (int i = advices.size() - 1; i >= 0; i--) s = advices.get(i).apply(s);
    return s.get();
  }
}`],
  ['c', 'All five advice types', 'Write class `Advised` with `static <T> T call(Callable<T> target, List<String> log) throws Exception`. It logs like one aspect with all types: `"around>"`, `"before"`, then the target, then `"returning:" + result` **or** `"throwing:" + message`, then `"after"`, then `"around<"` in both cases. Result and exception go to the caller unchanged.', `import java.util.*;
import java.util.concurrent.Callable;
class Advised {
  static <T> T call(Callable<T> target, List<String> log) throws Exception {
    log.add("around>"); log.add("before");
    T r = target.call();
    log.add("after"); log.add("returning:" + r); log.add("around<");
    return r;
  }
}`, `var log = new ArrayList<String>();
checkEq(5, Advised.call(() -> 5, log), "result");
checkEq(List.of("around>", "before", "returning:5", "after", "around<"), log, "success");
log.clear();
Exception boom = new java.io.IOException("disk"), got = null;
try { Advised.call(() -> { throw boom; }, log); } catch (Exception e) { got = e; }
check(got == boom, "same exception object");
checkEq(List.of("around>", "before", "throwing:disk", "after", "around<"), log, "failure");`, `import java.util.*;
import java.util.concurrent.Callable;
class Advised {
  static <T> T call(Callable<T> target, List<String> log) throws Exception {
    log.add("around>");
    try {
      log.add("before");
      T r = target.call();
      log.add("returning:" + r);
      return r;
    } catch (Exception e) {
      log.add("throwing:" + e.getMessage());
      throw e;
    } finally {
      log.add("after");
      log.add("around<");
    }
  }
}`],
  ['c', 'A small pointcut', 'Write class `Pointcut` with `static boolean matches(String pattern, String method)`. Methods look like `shop.order.OrderService.place`. In the pattern `*` stands for any characters **without** a dot (also none), and `..` stands for one dot or for any number of packages in between: `shop..*.place` matches `shop.A.place` and `shop.order.x.A.place`. All other characters are literal.', `class Pointcut {
  static boolean matches(String pattern, String method) {
    return method.matches(pattern.replace("*", ".*"));
  }
}`, `check(Pointcut.matches("shop.*.place", "shop.Orders.place"), "one star");
check(!Pointcut.matches("shop.*.place", "shop.order.Orders.place"), "a star does not cross a dot");
check(Pointcut.matches("shop..*.place", "shop.Orders.place"), ".. as one dot");
check(Pointcut.matches("shop..*.place", "shop.order.x.Orders.place"), ".. with packages");
check(Pointcut.matches("shop..*Service.find*", "shop.a.BookService.findAll"), "part of a name");
check(Pointcut.matches("shop.A.find*", "shop.A.find"), "star may be empty");
check(!Pointcut.matches("shop.A.go", "shopXAXgo"), "a dot is literal");
check(!Pointcut.matches("shop..*.place", "shopping.A.place"), "package name in full");`, `class Pointcut {
  static boolean matches(String pattern, String method) {
    StringBuilder re = new StringBuilder();
    for (int i = 0; i < pattern.length(); i++) {
      char c = pattern.charAt(i);
      if (pattern.startsWith("..", i)) { re.append("[.](?:[^.]+[.])*"); i++; }
      else if (c == '*') re.append("[^.]*");
      else re.append(java.util.regex.Pattern.quote(String.valueOf(c)));
    }
    return method.matches(re.toString());
  }
}`],
],
'aop-proxies': [
  ['m', 'What does a JDK dynamic proxy need?', ['A non-final class', 'At least one interface', 'A default constructor', 'A Java agent'], 1, 'The generated class implements the given interfaces.'],
  ['m', 'What is a CGLIB proxy?', ['A copy of the class', 'A generated subclass of the target class', 'An implementation of all interfaces', 'Changed bytecode of the class itself'], 1, 'That is why final classes and methods are excluded.'],
  ['m', 'Which proxy does Spring Boot create by default for a class that implements an interface?', ['CGLIB', 'JDK', 'None', 'AspectJ'], 0, 'spring.aop.proxy-target-class is true since Boot 2.0.'],
  ['m', 'What is self-invocation?', ['A recursive method', 'A bean that injects itself', 'A call by reflection', 'A method calls another method of the same object via this'], 3, 'The call stays inside the target and never reaches the proxy.'],
  ['m', '`a()` is not transactional and calls `this.b()`, which is `@Transactional`. How many transactions are started?', ['One for b', 'None', 'Two', 'One for a'], 1, 'The interceptor sits in the proxy, which is not asked.'],
  ['m', 'What is usually the best repair for self-invocation?', ['`AopContext.currentProxy()`', 'Making the method final', 'Moving the method into a bean of its own', 'Making the method private'], 2, 'Different behaviour at the boundary is a hint at a separate responsibility.'],
  ['m', 'Why does `Report(@Lazy Report self)` need `@Lazy`?', ['Because the bean is still being created when it is needed', 'To save memory', 'Because of transactions', 'Because Report is final'], 0, 'A lazy placeholder looks up the finished proxy at the first call.'],
  ['m', 'What does `AopContext.currentProxy()` require?', ['An interface', 'AspectJ weaving', 'A prototype bean', '`exposeProxy = true`'], 3, 'Otherwise it throws an IllegalStateException.'],
  ['m', 'A `public final` method of a CGLIB-proxied bean reads an injected field. What does it see?', ['The injected bean', 'null', 'An exception from Spring', 'A lazy proxy'], 1, 'The method runs on the proxy object, whose fields were never filled.'],
  ['m', 'Why are the fields of a CGLIB proxy empty?', ['Because they are private', 'Because of garbage collection', 'Spring creates the proxy without calling a constructor and delegates to the target', 'Because of the final keyword'], 2, 'Objenesis creates the instance; the values live only in the target.'],
  ['m', 'Which methods can a CGLIB proxy intercept?', ['public, protected and package-private, if not final', 'Only public ones', 'All, including private', 'Only those of an interface'], 0, 'Everything that a subclass in the same package can override.'],
  ['m', 'A `@Transactional` method is called in `@PostConstruct` of the same bean. What happens?', ['It has a transaction', 'The start fails', 'The transaction starts later', 'It runs without a transaction'], 3, 'The proxy is created after initialisation, and the call goes via this anyway.'],
  ['m', 'A bean has `@Transactional`, `@Cacheable` and is covered by your own aspect. How many proxies are created?', ['Three', 'One with several interceptors', 'Two', 'None'], 1, 'The auto-proxy creator collects all advisors for one proxy.'],
  ['m', 'Where is an aspect with `@Order(1)` in relation to the transaction interceptor by default?', ['Inside', 'It is not defined', 'Outside', 'It replaces it'], 2, 'The transaction interceptor has the lowest precedence and is therefore innermost.'],
  ['m', 'How do you get the class of the target from a proxied bean?', ['`AopUtils.getTargetClass(bean)`', '`bean.getClass()`', '`bean.getSuperclass()`', '`Class.forName(bean)`'], 0, 'getClass() returns the generated class.'],
  ['m', 'What does AspectJ weaving do differently from Spring AOP?', ['It uses two proxies', 'It needs interfaces', 'It works only in tests', 'It inserts the advice into the bytecode of the class'], 3, 'There is no second object, so this-calls contain the advice as well.'],
  ['m', 'Which start option is typical for load-time weaving?', ['`-Xverify`', '`-javaagent:aspectjweaver.jar`', '`--add-opens`', '`-XX:+Weave`'], 1, 'The agent changes classes while they are loaded.'],
  ['m', 'Why can a record not get a CGLIB proxy?', ['It has no methods', 'It has no fields', 'Records are final', 'It is immutable'], 2, 'A final class cannot have a subclass; with an interface a JDK proxy would be possible.'],
  ['m', '`getBean(SmtpMailer.class)` throws `NoSuchBeanDefinitionException` although the bean exists. Why?', ['It is wrapped by a JDK proxy that is only a Mailer', 'The bean is lazy', 'The name is wrong', 'The class is abstract'], 0, 'The proxy implements the interface but is not an SmtpMailer.'],
  ['m', 'A unit test creates `new OrderService(repo)` and calls a `@Transactional` method. What does it test?', ['The rollback', 'The proxy', 'The isolation level', 'Only the logic, the annotation has no effect'], 3, 'Without a container there is no proxy.'],
  ['o', `import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class Shop {
  public void buy() { System.out.println("buy"); stock(); }
  public void stock() { System.out.println("stock"); }
}
@Aspect class Log { @Before("within(Shop)") public void b(org.aspectj.lang.JoinPoint j) { System.out.println("> " + j.getSignature().getName()); } }
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new Shop());
    f.addAspect(new Log());
    Shop s = f.getProxy();
    s.buy();
  }
}`, ['> buy\nbuy\nstock', '> buy\nbuy\n> stock\nstock', 'buy\nstock', '> buy\n> stock\nbuy\nstock'], 0, 'The inner call goes via this and is not intercepted.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.aop.framework.ProxyFactory;
import org.springframework.aop.MethodBeforeAdvice;

class Box {
  private final int[] data = {7};
  public int open() { return data[0]; }
  public final boolean empty() { return data == null; }
}
public class Main {
  public static void main(String[] args) {
    var f = new ProxyFactory(new Box());
    f.setProxyTargetClass(true);
    f.addAdvice((MethodBeforeAdvice) (m, a, t) -> System.out.print("* "));
    Box b = (Box) f.getProxy();
    System.out.println(b.open());
    System.out.println(b.empty());
  }
}`, ['* 7\n* false', '* 7\nfalse', '7\ntrue', '* 7\ntrue'], 3, 'The final method runs on the proxy, whose field was never initialised.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.aop.framework.ProxyFactory;
import org.springframework.aop.support.AopUtils;

interface Mailer { default String hi() { return "hi"; } }
class Smtp implements Mailer { }
public class Main {
  public static void main(String[] args) {
    Object a = new ProxyFactory(new Smtp()).getProxy();
    var f = new ProxyFactory(new Smtp());
    f.setProxyTargetClass(true);
    Object b = f.getProxy();
    System.out.println(AopUtils.isJdkDynamicProxy(a) + " " + (a instanceof Smtp));
    System.out.println(AopUtils.isJdkDynamicProxy(b) + " " + (b instanceof Smtp));
  }
}`, ['true true\nfalse true', 'false true\nfalse true', 'true false\nfalse true', 'true false\ntrue false'], 2, 'JDK: sibling with the same interface; CGLIB: subclass.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.aop.framework.*;

final class Sealed { public String x() { return "x"; } }
public class Main {
  public static void main(String[] args) {
    try { System.out.println(((Sealed) new ProxyFactory(new Sealed()).getProxy()).x()); }
    catch (AopConfigException e) { System.out.println("AopConfigException"); }
    catch (ClassCastException e) { System.out.println("ClassCastException"); }
  }
}`, ['x', 'AopConfigException', 'ClassCastException', 'null'], 1, 'No interface and no possible subclass: no proxy.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.aop.framework.*;
import org.springframework.aop.MethodBeforeAdvice;

class Report {
  public void all() { ((Report) AopContext.currentProxy()).page(1); page(2); }
  public void page(int n) { System.out.println("page " + n); }
}
public class Main {
  public static void main(String[] args) {
    var f = new ProxyFactory(new Report());
    f.setExposeProxy(true);
    f.addAdvice((MethodBeforeAdvice) (m, a, t) -> System.out.println("> " + m.getName()));
    ((Report) f.getProxy()).all();
  }
}`, ['> all\n> page\npage 1\n> page\npage 2', '> all\npage 1\npage 2', '> all\n> page\npage 1\npage 2', '> page\npage 1\npage 2'], 2, 'Only the call through currentProxy() is intercepted.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.aop.framework.ProxyFactory;

class Counter { public int count = 5; public int get() { return count; } }
public class Main {
  public static void main(String[] args) {
    var target = new Counter();
    Counter p = (Counter) new ProxyFactory(target).getProxy();
    p.count = 9;
    System.out.println(p.count + " " + p.get() + " " + target.count);
  }
}`, ['9 5 5', '9 9 9', '5 5 5', '9 9 5'], 0, 'The field belongs to the proxy object, the method reads the target.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import java.lang.reflect.*;

interface Bank { void pay(); }
public class Main {
  public static void main(String[] args) {
    Bank target = () -> { throw new IllegalStateException("limit"); };
    Bank p = (Bank) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {Bank.class}, (x, m, a) -> m.invoke(target, a));
    try { p.pay(); }
    catch (IllegalStateException e) { System.out.println("ISE"); }
    catch (UndeclaredThrowableException e) { System.out.println("Undeclared / " + e.getCause().getClass().getSimpleName()); }
  }
}`, ['ISE', 'Undeclared / IllegalStateException', 'ISE / limit', 'Undeclared / InvocationTargetException'], 3, 'Method.invoke wraps the exception; a handler must unwrap getCause().'],
  ['o', `class Real {
  int calls;
  void one() { calls++; }
  void two() { one(); one(); }
}
class Wrap extends Real {
  final Real target = new Real(); int seen;
  @Override void one() { seen++; target.one(); }
  @Override void two() { seen++; target.two(); }
}
public class Main {
  public static void main(String[] args) {
    var w = new Wrap();
    w.two();
    System.out.println(w.seen + " " + w.target.calls + " " + w.calls);
  }
}`, ['3 2 0', '1 2 0', '1 2 2', '3 2 2'], 1, 'The delegate calls its own one(); the wrapper saw only two().'],
  ['o', `class Real {
  int calls;
  void one() { calls++; }
  void two() { one(); one(); }
}
class Sub extends Real {
  int seen;
  @Override void one() { seen++; super.one(); }
  @Override void two() { seen++; super.two(); }
}
public class Main {
  public static void main(String[] args) {
    var s = new Sub();
    s.two();
    System.out.println(s.seen + " " + s.calls);
  }
}`, ['1 2', '2 2', '3 2', '1 0'], 2, 'With super there is only one object, so this.one() is overridden: this is how @Configuration classes work, not AOP proxies.'],
  ['o', `import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class S {
  public void a() { System.out.print("a "); }
  protected void b() { System.out.print("b "); }
  void c() { System.out.print("c "); }
  private void d() { System.out.print("d "); }
  static void all(S s) { s.a(); s.b(); s.c(); s.d(); }
}
@Aspect class Log { @Before("within(S)") public void x() { System.out.print("*"); } }
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new S());
    f.addAspect(new Log());
    S.all(f.getProxy());
  }
}`, ['*a b c d', '*a *b *c *d', '*a *b c d', '*a *b *c d'], 3, 'Only the private method cannot be overridden.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.aop.framework.*;

class Shop { public String name() { return "shop"; } }
public class Main {
  public static void main(String[] args) throws Exception {
    var target = new Shop();
    Object p = new ProxyFactory(target).getProxy();
    System.out.println(p == target);
    System.out.println(((Advised) p).getTargetSource().getTarget() == target);
    System.out.println(p.getClass().getSuperclass() == Shop.class);
  }
}`, ['false\ntrue\ntrue', 'true\ntrue\nfalse', 'false\nfalse\ntrue', 'false\ntrue\nfalse'], 0, 'The proxy is another object, a subclass instance, and knows its target.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import java.lang.reflect.*;
import java.util.*;

public class Main {
  @SuppressWarnings("unchecked")
  public static void main(String[] args) {
    var real = new ArrayList<String>();
    int[] calls = {0};
    List<String> p = (List<String>) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {List.class}, (x, m, a) -> { calls[0]++; return m.invoke(real, a); });
    p.add("a");
    p.addAll(List.of("b", "c"));
    p.forEach(s -> { });
    System.out.println(calls[0] + " " + real.size() + " " + (p instanceof ArrayList));
  }
}`, ['3 3 true', '6 3 false', '3 3 false', '4 3 false'], 2, 'Three calls to the proxy; what ArrayList does inside is not seen.'],
  ['t', 'Explain self-invocation and its solutions.', 'Spring puts a proxy in front of the bean. The aspects sit in the proxy; the target does not know it. If a method of the target calls another method of the same object, this is a call on this, the target, so the proxy is not asked. The annotation at the second method, for instance @Transactional(REQUIRES_NEW) or @Async, therefore has no effect, and there is no error message.\nThe best solution is to move the method into a bean of its own, because different transactional or threading behaviour is a separate responsibility. Alternatively one injects the proxy into the bean itself with @Lazy, or uses TransactionTemplate or an executor explicitly. AopContext.currentProxy() needs exposeProxy and ties the class to Spring. AspectJ weaving solves it completely, but complicates the build.'],
  ['t', 'Compare JDK proxies and CGLIB proxies.', 'A JDK proxy is created with java.lang.reflect.Proxy. The generated class implements the interfaces of the target and passes each call to an InvocationHandler. It is not a subclass of the target, so you must inject the interface; a cast to the class fails, and methods outside the interface do not exist.\nA CGLIB proxy is a generated subclass that overrides the methods. It works without interfaces and can be injected as the class, but the class and the methods must not be final, and private and static methods are not intercepted. The framework chooses JDK if there is an interface, otherwise CGLIB; Spring Boot sets proxy-target-class to true, so CGLIB is always used there. The difference in speed is irrelevant today.'],
  ['t', 'An injected repository is null inside a public final method of a service. Explain.', 'The service is wrapped by a CGLIB proxy, for example because of @Transactional on another method. The proxy is a subclass, and a subclass cannot override a final method. So the call is not delegated to the target but runs directly on the proxy object.\nThis object was created by Spring without a constructor, since it only delegates; its fields are empty. Hence repository is null, although the injection worked perfectly in the target. The solution is to remove final, or to move the method. The same applies to reading a field directly from outside. In Kotlin, where everything is final by default, the kotlin-spring plugin opens the classes.'],
  ['t', 'How do you find out whether a bean is wrapped by a proxy, and what is in it?', 'In the debugger or with getClass().getName() I see $$SpringCGLIB$$ or jdk.proxy…$Proxy in the name. In code AopUtils.isAopProxy, isCglibProxy and isJdkDynamicProxy give the answer, and AopUtils.getTargetClass returns the original class, which is important when reading annotations.\nEach Spring proxy implements the interface Advised. Its method getAdvisors() lists all interceptors in their order, for instance the transaction interceptor and my aspect, and getTargetSource().getTarget() gives the bare object. In a stack trace the lines with CglibAopProxy and ReflectiveMethodInvocation.proceed show that a call went through the proxy; if they are missing, it was a direct call.'],
  ['t', 'What can AspectJ do that Spring AOP cannot, and why is it rarely used?', 'AspectJ changes the bytecode, either at compile time or when the class is loaded by an agent. The advice is then part of the class. So calls via this are covered, as are private, static and final methods, constructors, field accesses and objects that were created with new, such as JPA entities. There is no second object and none of its surprises.\nThe price is an additional tool in the build or a -javaagent option in every environment, including tests and the IDE. If it is missing somewhere, the behaviour silently differs. Moreover, code that is woven everywhere is harder to follow. Most needs are method calls between beans, for which proxies suffice; for the rest an own bean is usually the simpler solution.'],
  ['t', 'In which order do your own aspect and @Transactional work, and why does it matter?', 'All advisors of a bean sit in one proxy, sorted by order. The transaction interceptor has the lowest precedence by default, so it is innermost. An aspect with an explicit @Order encloses it: it starts before the transaction begins and continues after the commit or rollback.\nThis matters for content. A retry aspect must be outside, so that each attempt gets a fresh transaction. An audit aspect that writes in the same transaction must be inside. A lock should be released after the commit, so it belongs outside. If the aspect must be inside the transaction, I give the transaction management an order, for example @EnableTransactionManagement(order = 0), and my aspect a larger number.'],
  ['t', 'Why does @Transactional have no effect in @PostConstruct?', 'For two reasons. First, the callback is executed on the raw object during initialisation; the auto-proxy creator wraps the bean only afterwards, in postProcessAfterInitialization. At that time there is no proxy that could start a transaction. Second, a call from the callback to a method of the same class is self-invocation anyway.\nFor initial data I use an ApplicationRunner or a listener for ApplicationReadyEvent in another bean, which calls the service from outside when the context is complete. Alternatively TransactionTemplate within the callback works, because it needs no proxy, only a transaction manager. The same reasoning applies to @Async and @Cacheable.'],
  ['t', 'What happens in detail when you call a method on a proxied bean?', 'The generated method of the proxy asks for the interceptor chain of this method; it is computed once and cached. If the list is empty, the call goes straight to the target. Otherwise a method invocation object is created with target, method, arguments and an index.\nIts proceed() method increases the index and calls the next interceptor, passing itself. Each interceptor does its part and calls proceed() again, or not. When the list is used up, the target method is called. The return value travels back through all interceptors in reverse order, exceptions as well. So the outermost aspect sees the result last, for example after the commit of the transaction.'],
  ['t', 'Which modifiers and class types cause problems with proxies?', 'A final class cannot get a CGLIB proxy; the start fails with an AopConfigException if a pointcut matches and there is no interface. This concerns records and, without a plugin, all Kotlin classes. A final method is not intercepted and runs on the proxy with empty fields. Private and static methods are bound at compile time and are never intercepted; the annotation is then simply without effect.\nProtected and package-private methods work with CGLIB, but not with JDK proxies, which only know interface methods. For transactions Spring supports this officially since version 6. A public API with small, non-final service classes avoids all these questions.'],
  ['t', 'You inherit a class in which a @Cacheable method is called via this from three places. What do you do?', 'First I prove the effect with a small test: call it twice through the public method and count the accesses to the repository. That way the problem is documented, and I notice if the cache was perhaps never needed. Then I move the method to a separate bean, such as PriceLookup, and inject it into the service.\nThe three calls become priceLookup.find(…), which goes through the proxy. The test is now green. I would not use self-injection or AopContext here, because the separation costs only a few lines and the next reader needs no background knowledge. Finally I check the consequences of a cache that suddenly works: lifetime, invalidation after changes and whether the returned objects are modified.'],
  ['c', 'A logging proxy', 'Write class `Proxies` with `static <T> T logging(Class<T> type, T target, List<String> log)`. It returns a JDK proxy that adds the method name to `log` before each call and forwards it. Exceptions of the target must reach the caller **unwrapped**. `toString`, `equals` and `hashCode` are forwarded but not logged.', `import java.lang.reflect.*;
import java.util.*;
class Proxies {
  static <T> T logging(Class<T> type, T target, List<String> log) {
    return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, (p, m, a) -> {
      log.add(m.getName());
      return m.invoke(target, a);
    }));
  }
}`, `var log = new ArrayList<String>();
Comparator<String> c = Proxies.logging(Comparator.class, Comparator.<String>naturalOrder(), log);
check(c.compare("a", "b") < 0, "forwards");
checkEq(List.of("compare"), log, "logs the name");
String s = c.toString();
checkEq(1, log.size(), "toString is not logged");
Runnable r = Proxies.logging(Runnable.class, () -> { throw new IllegalStateException("x"); }, log);
String got = "none";
try { r.run(); } catch (RuntimeException e) { got = e.getClass().getSimpleName(); }
checkEq("IllegalStateException", got, "unwrapped");
checkEq(List.of("compare", "run"), log, "both logged");`, `import java.lang.reflect.*;
import java.util.*;
class Proxies {
  static <T> T logging(Class<T> type, T target, List<String> log) {
    return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, (p, m, a) -> {
      if (m.getDeclaringClass() != Object.class) log.add(m.getName());
      try { return m.invoke(target, a); }
      catch (InvocationTargetException e) { throw e.getCause(); }
    }));
  }
}`],
  ['c', 'Repair the self-invocation', '`Service` is meant to be used through `Counting`, a wrapper that counts calls of `price`. Currently `total` calls `this.price`, so the wrapper sees nothing. Change `ServiceImpl` so that inner calls go through the object set with `setSelf(Service)`; without `setSelf` it must still work. `Counting` may stay as it is.', `interface Service { int price(String sku); int total(String... skus); }
class ServiceImpl implements Service {
  void setSelf(Service self) { }
  public int price(String sku) { return sku.length(); }
  public int total(String... skus) { int s = 0; for (String x : skus) s += price(x); return s; }
}
class Counting implements Service {
  final Service target; int prices;
  Counting(Service target) { this.target = target; }
  public int price(String sku) { prices++; return target.price(sku); }
  public int total(String... skus) { return target.total(skus); }
}`, `var impl = new ServiceImpl();
checkEq(5, impl.total("ab", "abc"), "works without a proxy");
var proxy = new Counting(impl);
impl.setSelf(proxy);
checkEq(6, proxy.total("a", "bb", "ccc"), "sum");
checkEq(3, proxy.prices, "inner calls go through the proxy");
proxy.price("x");
checkEq(4, proxy.prices, "a call from outside");`, `interface Service { int price(String sku); int total(String... skus); }
class ServiceImpl implements Service {
  private Service self = this;
  void setSelf(Service self) { this.self = self; }
  public int price(String sku) { return sku.length(); }
  public int total(String... skus) { int s = 0; for (String x : skus) s += self.price(x); return s; }
}
class Counting implements Service {
  final Service target; int prices;
  Counting(Service target) { this.target = target; }
  public int price(String sku) { prices++; return target.price(sku); }
  public int total(String... skus) { return target.total(skus); }
}`],
  ['c', 'Can it be intercepted?', 'Write class `Interceptable` with `static List<String> names(Class<?> c)`. It returns the sorted names of the methods **declared** in `c` that a CGLIB proxy could intercept: not `private`, not `static`, not `final`, not synthetic. If the class itself is `final`, the list is empty.', `import java.lang.reflect.*;
import java.util.*;
class Interceptable {
  static List<String> names(Class<?> c) {
    var out = new TreeSet<String>();
    for (Method m : c.getMethods()) out.add(m.getName());
    return List.copyOf(out);
  }
}`, `class A { public void a() { } protected void b() { } void c() { } private void d() { } static void e() { } public final void f() { } }
final class B { public void a() { } }
class C extends A { public void z() { Runnable r = () -> System.out.println("lambda"); } }
checkEq(List.of("a", "b", "c"), Interceptable.names(A.class), "overridable methods");
checkEq(List.of(), Interceptable.names(B.class), "final class");
checkEq(List.of("z"), Interceptable.names(C.class), "declared only, no lambda method");
record R(int x) { }
checkEq(List.of(), Interceptable.names(R.class), "records are final");`, `import java.lang.reflect.*;
import java.util.*;
class Interceptable {
  static List<String> names(Class<?> c) {
    var out = new TreeSet<String>();
    if (!Modifier.isFinal(c.getModifiers()))
      for (Method m : c.getDeclaredMethods()) {
        int mod = m.getModifiers();
        if (!m.isSynthetic() && !Modifier.isPrivate(mod) && !Modifier.isStatic(mod) && !Modifier.isFinal(mod)) out.add(m.getName());
      }
    return List.copyOf(out);
  }
}`],
],
'aop-real-uses': [
  ['m', 'Which line decides whether an aspect can see your annotation at run time?', ['`@Target(METHOD)`', '`@Retention(RUNTIME)`', '`@Documented`', '`@Inherited`'], 1, 'The default retention CLASS is not visible to reflection.'],
  ['m', 'What does `@Around("@annotation(audited)")` with a parameter `Audited audited` do?', ['Matches a method called audited', 'Matches a bean called audited', 'It does not compile', 'Matches annotated methods and hands over the annotation'], 3, 'The lower-case name refers to the advice parameter, whose type is used.'],
  ['m', 'Why do attributes like `id = "#order.id"` use text expressions?', ['Because annotation attributes must be constants', 'Because SpEL is faster', 'Because of JSON', 'Because ids are texts'], 0, 'The value is known only at the call, so the expression is evaluated then.'],
  ['m', 'Where does `#result` in your own aspect come from?', ['It is built into Java', 'Micrometer sets it', 'The aspect puts the return value into the evaluation context', 'From the annotation'], 2, 'Spring does the same for @Cacheable(unless = "#result == null").'],
  ['m', 'What should an audit entry contain at least?', ['All arguments as text', 'Who, when, action, id of the object, outcome', 'The whole request body', 'The stack trace'], 1, 'Ids and outcome are sufficient; contents may contain secrets.'],
  ['m', 'An audit aspect catches `Throwable` for the entry. What must it do then?', ['Return null', 'Throw a RuntimeException of its own', 'Call proceed() again', 'Rethrow the same exception'], 3, 'Otherwise the caller believes in success and the transaction commits.'],
  ['m', 'Entries about failed operations are missing in the audit table. What is the most likely reason?', ['They were written in the transaction that was rolled back', 'The table has no index', 'The aspect is too fast', 'Exceptions are not join points'], 0, 'A separate transaction (REQUIRES_NEW) keeps them.'],
  ['m', 'Which bean makes `@Timed` work on any Spring bean?', ['`MeterFilter`', '`SimpleMeterRegistry`', '`TimedAspect`', '`MetricsEndpoint`'], 2, 'The registry stores the values, the aspect measures.'],
  ['m', 'What is a cardinality explosion?', ['Too many aspects', 'A tag with very many values creates one time series each', 'Too many log lines', 'A recursion in the pointcut'], 1, 'Ids and names do not belong in tags.'],
  ['m', 'What does `@Observed` produce compared with `@Timed`?', ['Only logs', 'Only a counter', 'The same', 'Metrics and trace spans, depending on the handlers'], 3, 'The Observation API is a layer above both.'],
  ['m', 'What is the safest way to keep card numbers out of logs?', ['A value type whose `toString()` masks the content', 'A comment in the wiki', 'The log level DEBUG', 'A longer log line'], 0, 'It works in every log line and exception message, with or without an aspect.'],
  ['m', 'Why is logging all arguments of all methods dangerous, apart from secrets?', ['Java forbids it', 'It changes the arguments', '`toString()` may load lazy collections or produce huge lines', 'It disables CGLIB'], 2, 'An entity can trigger queries, a list can be megabytes long.'],
  ['m', 'An idempotency aspect checks “key seen?” and then stores it. What is wrong with two servers?', ['Nothing', 'Check and store are not one atomic step over both servers', 'Aspects do not run on two servers', 'The key becomes too long'], 1, 'A unique constraint or an atomic Redis command decides who is first.'],
  ['m', 'An `@Around` advice measures a method that returns a `CompletableFuture`. What does it measure?', ['The whole work', 'Nothing, exception', 'Twice the time', 'Only the time until the future is returned'], 3, 'Stop the timer in whenComplete instead.'],
  ['m', 'Which class builds a proxy with an aspect without a Spring context?', ['`AspectJProxyFactory`', '`BeanFactory`', '`ProxyGenerator`', '`AopContext`'], 0, 'Ideal for unit tests of a pointcut.'],
  ['m', 'Writing a metric fails with an exception inside your aspect. What should happen?', ['The order is rolled back', 'The application stops', 'The error is logged, the operation continues', 'The aspect retries forever'], 2, 'A supporting function must not break the business operation; for a mandatory audit you may decide differently.'],
  ['m', 'Why use a constant such as `ORDER_CANCELLED` instead of the method name as audit action?', ['It is shorter', 'Methods get renamed, reports must stay readable', 'Method names are secret', 'Aspects cannot read method names'], 1, 'The action is part of the data, not of the code.'],
  ['m', 'What may never be passed to the SpEL parser of an aspect?', ['Constants', 'Parameter names', 'Method results', 'Text from a request'], 3, 'SpEL can call methods: that would be code injection.'],
  ['m', 'What is the better place for adding a response header to all answers?', ['A servlet filter', 'An aspect around all services', 'A `BeanPostProcessor`', 'A `@Scheduled` job'], 0, 'Headers belong to HTTP, which aspects on services do not know.'],
  ['m', 'Which test shows that an annotation is really in effect in the application?', ['A test with `new Service()`', 'A test of the annotation class', 'A test that calls the bean from a Spring context', 'A compile test'], 2, 'Only there the proxy, the starter and the scan are involved.'],
  ['o', `import java.lang.annotation.*;

@interface Plain { }
@Retention(RetentionPolicy.RUNTIME) @interface Visible { }
public class Main {
  @Plain @Visible public void go() { }
  public static void main(String[] args) throws Exception {
    var m = Main.class.getMethod("go");
    System.out.println(m.isAnnotationPresent(Plain.class) + " " + m.isAnnotationPresent(Visible.class) + " " + m.getAnnotations().length);
  }
}`, ['true true 2', 'false true 1', 'false false 0', 'false true 2'], 1, 'Without RUNTIME the annotation is not visible by reflection.'],
  ['o', `import java.lang.annotation.*;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

@Retention(RetentionPolicy.RUNTIME) @interface Tag { String value() default "none"; }
class S { @Tag("x") public void a() { } @Tag public void b() { } public void c() { } }
@Aspect class A {
  @Around("@annotation(t)") public Object r(ProceedingJoinPoint p, Tag t) throws Throwable { System.out.print(p.getSignature().getName() + "=" + t.value() + " "); return p.proceed(); }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new S());
    f.addAspect(new A());
    S s = f.getProxy();
    s.a(); s.b(); s.c();
  }
}`, ['a=x b= c=', 'a=x', 'a=x b=none', 'a=x b=none c=none'], 2, 'The annotation is bound with its attributes; c has none.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;

public class Main {
  public record Order(long id, String buyer) { }
  public static void main(String[] args) {
    var ctx = new StandardEvaluationContext();
    ctx.setVariable("order", new Order(17, "ana"));
    ctx.setVariable("result", null);
    var p = new SpelExpressionParser();
    System.out.println(p.parseExpression("#order.id + ':' + #order.buyer.toUpperCase()").getValue(ctx));
    System.out.println(p.parseExpression("#result?.id").getValue(ctx));
    System.out.println(p.parseExpression("#ordr == null").getValue(ctx));
  }
}`, ['17:ANA\nnull\ntrue', '17:ANA\nnull\nfalse', '17:ana\nnull\ntrue', '17:ANA\n0\ntrue'], 0, 'An unknown variable is null, not an error: typing mistakes stay hidden.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import io.micrometer.core.instrument.simple.SimpleMeterRegistry;

public class Main {
  public static void main(String[] args) {
    var r = new SimpleMeterRegistry();
    r.counter("login", "result", "ok").increment();
    r.counter("login", "result", "ok").increment();
    r.counter("login", "result", "bad").increment();
    for (int user = 0; user < 100; user++) r.counter("page", "user", "u" + user).increment();
    System.out.println(r.counter("login", "result", "ok").count() + " " + r.getMeters().size());
  }
}`, ['2.0 2', '3.0 102', '2.0 3', '2.0 102'], 3, 'Each tag combination is a meter of its own: 2 + 100.', {lib: 'Spring Framework 7.1 + Actuator (Micrometer)'}],
  ['o', `record Card(String number) {
  @Override public String toString() { return "****" + number.substring(number.length() - 4); }
}
record Payment(String id, Card card) { }
public class Main {
  public static void main(String[] args) {
    var p = new Payment("p1", new Card("4111111111111111"));
    System.out.println(p);
    System.out.println(p.card().number().length());
  }
}`, ['Payment[id=p1, card=Card[number=4111111111111111]]\n16', 'Payment[id=p1, card=****1111]\n16', 'Payment[id=p1, card=****1111]\n8', '****1111\n16'], 1, 'The generated toString() of Payment uses the one of Card.'],
  ['o', `var log = new ArrayList<String>();
Supplier<Integer> target = () -> { throw new IllegalStateException("limit"); };
Supplier<Integer> audited = () -> {
  try { Integer r = target.get(); log.add("OK"); return r; }
  catch (RuntimeException e) { log.add("FAILED"); return null; }
};
System.out.println(audited.get() + " " + log);`, ['An exception', 'null [OK]', 'null [FAILED]', '0 [FAILED]'], 2, 'The swallowed exception turns into null: the caller learns nothing.'],
  ['o', `Map<String, Integer> done = new HashMap<>();
int[] charged = {0};
BiFunction<String, Integer, Integer> pay = (key, cents) ->
    done.computeIfAbsent(key, k -> { charged[0] += cents; return charged[0]; });
System.out.println(pay.apply("a", 100) + " " + pay.apply("a", 100) + " " + pay.apply("b", 50) + " " + charged[0]);`, ['100 100 150 150', '100 200 250 250', '100 100 50 150', '100 100 150 250'], 0, 'The repeated key returns the stored result without a second charge.'],
  ['o', `java.util.concurrent.CompletableFuture<String> work = new java.util.concurrent.CompletableFuture<>();
Supplier<java.util.concurrent.CompletableFuture<String>> target = () -> work;
Supplier<java.util.concurrent.CompletableFuture<String>> timed = () -> {
  var f = target.get();
  System.out.println("measured, done: " + f.isDone());
  return f.whenComplete((r, e) -> System.out.println("really finished: " + r));
};
timed.get();
work.complete("report");`, ['measured, done: true\nreally finished: report', 'really finished: report\nmeasured, done: false', 'measured, done: false', 'measured, done: false\nreally finished: report'], 3, 'After the return the work has only begun; whenComplete sees the end.'],
  ['o', `import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class Net { int n; public String get() { if (++n < 3) throw new IllegalStateException("try " + n); return "ok " + n; } }
@Aspect class Retry {
  @Around("execution(* get())") public Object again(ProceedingJoinPoint p) throws Throwable {
    for (int i = 1; ; i++) try { return p.proceed(); } catch (IllegalStateException e) { if (i == 3) throw e; System.out.print(e.getMessage() + ", "); }
  }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new Net());
    f.addAspect(new Retry());
    Net n = f.getProxy();
    System.out.println(n.get());
  }
}`, ['try 1, try 2, ok 3', 'ok 1', 'try 1, An exception', 'try 1, try 2, try 3, ok 4'], 0, 'proceed() may be called several times in an @Around advice.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `import java.lang.annotation.*;
import java.lang.reflect.*;

@Retention(RetentionPolicy.RUNTIME) @interface Audited { }
interface Api { void pay(); }
class Impl implements Api { @Audited public void pay() { } }
public class Main {
  public static void main(String[] args) throws Exception {
    Api p = (Api) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {Api.class}, (x, m, a) -> {
      System.out.println("interface method " + m.isAnnotationPresent(Audited.class));
      System.out.println("class method " + Impl.class.getMethod(m.getName(), m.getParameterTypes()).isAnnotationPresent(Audited.class));
      return null;
    });
    p.pay();
  }
}`, ['interface method true\nclass method true', 'interface method false\nclass method true', 'interface method false\nclass method false', 'interface method true\nclass method false'], 1, 'The handler receives the interface method; Spring looks for the most specific method of the target.'],
  ['o', `import org.aspectj.lang.annotation.*;
import org.springframework.aop.aspectj.annotation.AspectJProxyFactory;

class S { public void login(String user, String password) { } }
@Aspect class Log {
  @Before("execution(* login(..)) && args(user, ..)") public void b(String user) { System.out.println("login " + user); }
}
public class Main {
  public static void main(String[] args) {
    var f = new AspectJProxyFactory(new S());
    f.addAspect(new Log());
    S s = f.getProxy();
    s.login("ana", "secret");
  }
}`, ['login ana, secret', 'login [ana, secret]', 'login ana', 'login secret'], 2, 'args(user, ..) binds only the first argument, so the password never appears.', {lib: 'Spring Framework 7.1 + AspectJ'}],
  ['o', `Map<String, Integer> tokens = new HashMap<>();
Function<String, String> limited = user -> {
  int left = tokens.getOrDefault(user, 2);
  if (left == 0) return "429";
  tokens.put(user, left - 1);
  return "200";
};
var out = new ArrayList<String>();
for (String u : List.of("a", "a", "b", "a", "b", "b")) out.add(u + limited.apply(u));
System.out.println(out);`, ['[a200, a200, b200, a200, b429, b429]', '[a200, a200, b429, a429, b429, b429]', '[a200, a429, b200, a429, b429, b429]', '[a200, a200, b200, a429, b200, b429]'], 3, 'Two calls per user; the counter belongs to the key.'],
  ['t', 'How would you build an @Audited annotation? Describe the parts.', 'The annotation has target METHOD and retention RUNTIME, an attribute action with a stable code and an attribute id with a SpEL expression. The aspect uses @Around("@annotation(audited)"), so it receives the annotation typed. After proceed() it evaluates the expression with the parameters and the result as variables and writes user, time, action, id and outcome.\nIn the catch block it writes the entry with the outcome FAILED and rethrows the same exception. The write goes through a bean of its own with REQUIRES_NEW, so that the entry about a failure survives the rollback. The user comes from the SecurityContext. I test the rule with a proxy factory and the wiring with one context test per important method.'],
  ['t', 'Should the audit entry be written in the same transaction as the business operation?', 'It depends on what must never happen. If an operation without an audit entry is unacceptable, the entry for the success belongs in the same transaction: either both are stored or neither. That is typical for money and medical data. The price is that an error in the audit table stops the business.\nEntries about failures, on the other hand, must not be in this transaction, because the rollback would delete them; they need REQUIRES_NEW. If a missing entry is tolerable, one can send an event after the commit and write asynchronously, which relieves the operation. With an outbox table one gets both: the event is stored in the same transaction and processed later.'],
  ['t', 'How do you measure the duration and error rate of service methods?', 'Not with System.currentTimeMillis in each method and not with an aspect of my own, but with Micrometer. @Timed on the method together with the TimedAspect bean writes a timer with count, total time and maximum, and a tag exception, from which the error rate follows. In newer projects I use @Observed, which additionally creates a span in the trace.\nMuch is already measured without annotations: HTTP requests, RestClient calls, scheduled tasks, connection pools. With tags I make sure that there are few values, such as a channel or a country, never a user id, since each combination is a time series. For percentiles I switch on histograms, because averages hide the slow requests.'],
  ['t', 'How do you prevent secrets from getting into the log through a logging aspect?', 'The best protection is a type of its own. If a card number or a token is a record whose toString() returns only the last four digits, it is masked in every log line, exception and debugger, no matter who writes it. The method signature becomes clearer at the same time.\nIn the aspect itself I use allow lists instead of deny lists: only the marked parameters or only ids are logged, instead of everything except the known secrets. Additionally I limit the length and avoid toString() on entities, because lazy collections would be loaded. In review I look for getArgs() in combination with a logger; and a scan of the log server for number patterns shows what has already slipped through.'],
  ['t', 'What does an aspect cost at run time?', 'The proxy itself adds a few method calls and a small object per call, clearly under a microsecond. For a service method that queries the database for a millisecond this is irrelevant. It becomes noticeable only in tight loops with millions of calls, where one should not call a proxied bean per element anyway.\nThe work in the advice is what counts: evaluating a SpEL expression takes microseconds, a log line some more, a database insert milliseconds and a connection. A wide pointcut multiplies this and slows the start, because each bean must be checked and wrapped. So I restrict the pointcut, keep the advice short and move expensive work after the commit or to another thread.'],
  ['t', 'An aspect is to make a payment method idempotent. What has to be considered?', 'The key must come from the client, for example a header with a request number, and be bound to the user and the content; the same key with a different amount is an error. The aspect stores the key before execution in one atomic step, for instance an INSERT with a unique constraint. Whoever loses the race waits or receives 409. Checking first and storing afterwards leaves a gap for parallel requests.\nThe result is stored so that the repetition gives the same answer. Then one decides about failures: technical errors should allow a new attempt, so the key is released; a final refusal is stored. Finally the keys need an expiry time. The store must be shared by all servers, so not a map in memory.'],
  ['t', 'How do you test an aspect?', 'I separate three questions. Is the logic right? The advice method is ordinary Java; with a small fake ProceedingJoinPoint I check that the entry is written, the result returned and the exception rethrown. Is the pointcut right? With AspectJProxyFactory I wrap an example class in two lines and check that the annotated method fires and, equally important, the other one does not.\nIs it in effect in the application? For this I need a Spring context: a test calls the real bean and checks the audit table or the MeterRegistry. This finds missing starters, wrong packages, final methods and self-invocation. The first two kinds are fast and numerous, the last one exists once per important operation.'],
  ['t', 'Measuring an @Async or CompletableFuture method with an aspect: what is the trap?', 'Such a method returns immediately with a future, while the work continues on another thread. An aspect that takes the time around proceed() measures only the handover, some microseconds, and counts every call as a success, because the exception ends up in the future and not in the caller.\nThe aspect must look at the result: if it is a CompletionStage, it registers whenComplete, stops the timer there and records the exception. Micrometer’s TimedAspect does this for CompletionStage results. Alternatively the measurement is placed inside, so that it runs on the worker thread. Then the waiting time in the queue is missing, which is often the interesting part.'],
  ['t', 'Name uses of AOP in a typical company application and their order.', 'From outside to inside: a correlation id and log context, rate limiting, permission checks, then retry, then the cache, then the transaction, and the business method innermost. Metrics are placed outside if the user’s view counts, or inside if only the method matters.\nThe order follows from the content. Security before the cache, so that nobody gets foreign data from it. Retry outside of the transaction, so that each attempt starts afresh; after an error a transaction is marked for rollback and cannot be continued. Audit of failures outside or in its own transaction. Since many aspects at one method are hard to understand, I state the order with constants in one place and test the combination.'],
  ['t', 'When do you choose an annotation as pointcut and when a package pattern?', 'An annotation is explicit: the reader of the method sees that something happens, the search finds all uses, and renaming a class does not change the behaviour. It can carry data, such as the action or an expression. So I take it whenever the behaviour matters for understanding: audit, cache, retry, transactions.\nA package pattern suits things that apply to everything without exception and that nobody has to think about, such as time measurement for all services or a debug log. Its weakness is silence: a class in the wrong package is simply not covered. If completeness is required, for instance for audit, I combine the annotation with an architecture test that demands it on every public method of certain classes.'],
  ['c', 'Mask by annotation', 'Annotation `@Secret` marks parameters. Write class `ArgLog` with `static String describe(Method m, Object... args)`: `name(a, b)` with `String.valueOf` of the arguments; for `@Secret` parameters `***`. Other texts longer than 10 characters are cut to 10 characters followed by `…`.', `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.PARAMETER) @interface Secret { }
class ArgLog {
  static String describe(Method m, Object... args) {
    return m.getName() + Arrays.toString(args);
  }
}`, `interface Api { void login(String user, @Secret String password); void find(String text, Integer page); void ping(); }
var login = Api.class.getMethod("login", String.class, String.class);
var find = Api.class.getMethod("find", String.class, Integer.class);
checkEq("login(ana, ***)", ArgLog.describe(login, "ana", "s3cret"), "masked");
checkEq("login(ana, ***)", ArgLog.describe(login, "ana", null), "null does not betray itself");
checkEq("find(null, 3)", ArgLog.describe(find, null, 3), "null and numbers");
checkEq("find(abcdefghij…, 1)", ArgLog.describe(find, "abcdefghijkl", 1), "long text");
checkEq("find(abcdefghij, 1)", ArgLog.describe(find, "abcdefghij", 1), "exactly 10");
checkEq("ping()", ArgLog.describe(Api.class.getMethod("ping")), "no arguments");`, `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.PARAMETER) @interface Secret { }
class ArgLog {
  static String describe(Method m, Object... args) {
    var out = new StringJoiner(", ", m.getName() + "(", ")");
    Parameter[] ps = m.getParameters();
    for (int i = 0; i < ps.length; i++) {
      String s = String.valueOf(args[i]);
      out.add(ps[i].isAnnotationPresent(Secret.class) ? "***" : s.length() > 10 ? s.substring(0, 10) + "…" : s);
    }
    return out.toString();
  }
}`],
  ['c', 'An audit wrapper', 'Write class `Audit` with a field `List<String> trail` and `<T> T run(String action, Callable<T> work, Function<T, Object> id) throws Exception`. Success: entry `"OK action id"`, where the id is read from the result. Failure: `"FAILED action ExceptionName"` (simple name), and the same exception is thrown. If only the **id function** fails, the entry is `"OK action ?"` and the result is returned anyway.', `import java.util.*;
import java.util.concurrent.Callable;
import java.util.function.Function;
class Audit {
  final List<String> trail = new ArrayList<>();
  <T> T run(String action, Callable<T> work, Function<T, Object> id) throws Exception {
    try {
      T r = work.call();
      trail.add("OK " + action + " " + id.apply(r));
      return r;
    } catch (Exception e) { trail.add("FAILED " + action + " " + e.getClass().getSimpleName()); throw e; }
  }
}`, `var a = new Audit();
checkEq("book", a.run("BUY", () -> "book", String::length), "result");
String none = a.run("FIND", () -> null, r -> ((Object) r).hashCode());
checkEq(null, none, "result in spite of a broken id function");
var boom = new java.io.IOException("x");
Exception got = null;
try { a.run("PAY", () -> { throw boom; }, r -> r); } catch (Exception e) { got = e; }
check(got == boom, "same exception");
checkEq(List.of("OK BUY 4", "OK FIND ?", "FAILED PAY IOException"), a.trail, "trail");`, `import java.util.*;
import java.util.concurrent.Callable;
import java.util.function.Function;
class Audit {
  final List<String> trail = new ArrayList<>();
  <T> T run(String action, Callable<T> work, Function<T, Object> id) throws Exception {
    T r;
    try { r = work.call(); }
    catch (Exception e) { trail.add("FAILED " + action + " " + e.getClass().getSimpleName()); throw e; }
    Object key;
    try { key = id.apply(r); } catch (RuntimeException e) { key = "?"; }
    trail.add("OK " + action + " " + key);
    return r;
  }
}`],
  ['c', 'Idempotent under load', 'Write class `Once` with `<T> T run(String key, Supplier<T> work)`. For the same key the work succeeds **at most once**, even with parallel calls; later calls get the stored result (also `null`). If the work throws, nothing is stored and the next call tries again. Different keys must not block each other for the whole duration of the work.', `import java.util.*;
import java.util.function.Supplier;
class Once {
  private final Map<String, Object> done = new HashMap<>();
  @SuppressWarnings("unchecked")
  <T> T run(String key, Supplier<T> work) {
    if (done.get(key) != null) return (T) done.get(key);
    T r = work.get();
    done.put(key, r);
    return r;
  }
}`, `var once = new Once();
int[] n = {0};
checkEq("r1", once.run("a", () -> "r" + ++n[0]), "first");
checkEq("r1", once.run("a", () -> "r" + ++n[0]), "stored");
checkEq("r2", once.run("b", () -> "r" + ++n[0]), "other key");
int[] k = {0};
once.run("nil", () -> { k[0]++; return null; }); once.run("nil", () -> { k[0]++; return null; });
checkEq(1, k[0], "null is a result");
boolean threw = false;
try { once.run("x", () -> { throw new IllegalStateException(); }); } catch (IllegalStateException e) { threw = true; }
check(threw, "exception reaches the caller");
checkEq("later", once.run("x", () -> "later"), "try again after a failure");
var runs = new java.util.concurrent.atomic.AtomicInteger();
var ts = new ArrayList<Thread>();
for (int i = 0; i < 8; i++) { var t = new Thread(() -> once.run("par", () -> { try { Thread.sleep(50); } catch (InterruptedException e) { } return runs.incrementAndGet(); })); ts.add(t); t.start(); }
for (var t : ts) t.join();
checkEq(1, runs.get(), "parallel calls");`, `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;
class Once {
  private static class Slot { boolean done; Object value; }
  private final Map<String, Slot> slots = new ConcurrentHashMap<>();
  @SuppressWarnings("unchecked")
  <T> T run(String key, Supplier<T> work) {
    Slot s = slots.computeIfAbsent(key, k -> new Slot());
    synchronized (s) {
      if (!s.done) { s.value = work.get(); s.done = true; }
      return (T) s.value;
    }
  }
}`, {local: 'uses real threads'}],
],
'scheduling': [
  ['m', 'How many fields does a Spring cron expression have?', ['5', '6', '7', '4'], 1, 'Second, minute, hour, day of month, month, day of week.'],
  ['m', 'What does `0 0 6 * * MON-FRI` mean?', ['Every six minutes on working days', 'On the 6th of each month', 'On working days at 6:00', 'Six times per day'], 2, 'Second 0, minute 0, hour 6, Monday to Friday.'],
  ['m', 'What is the difference between `fixedRate` and `fixedDelay`?', ['The rate counts from start to start, the delay from end to start', 'The rate is more precise in milliseconds', 'The delay uses several threads', 'There is none'], 0, 'With a delay there is always a pause after the end.'],
  ['m', 'Three servers run the same application with a `@Scheduled` job. How often does the job run per due time?', ['Once', 'Never', 'On a random server', 'Three times'], 3, 'The annotation knows only its own process.'],
  ['m', 'How many scheduler threads does Spring Boot use by default?', ['One per job', 'As many as cores', 'One', 'Eight'], 2, 'spring.task.scheduling.pool.size is 1.'],
  ['m', 'What happens after an exception in a repeated `@Scheduled` method?', ['The schedule ends', 'It is logged, the next run takes place', 'The application stops', 'The run is repeated at once'], 1, 'Spring uses an error handler that logs and continues.'],
  ['m', 'And with a bare `ScheduledExecutorService.scheduleAtFixedRate`?', ['The series ends silently', 'It is logged and continues', 'The JVM stops', 'It retries three times'], 0, 'Only the returned future knows of the exception.'],
  ['m', 'Which value switches a cron job off?', ['`"0"`', '`"off"`', '`null`', '`"-"`'], 3, 'It is the constant Scheduled.CRON_DISABLED.'],
  ['m', 'Which time zone applies without `zone`?', ['UTC', 'That of the database', 'The default time zone of the JVM', 'Europe/Berlin'], 2, 'In containers it is usually UTC, on laptops the local one.'],
  ['m', 'A daily job at 2:30 in Berlin: what happens on the day the clock jumps from 2:00 to 3:00?', ['It runs twice', 'It is skipped', 'It runs at 3:30', 'An exception at start-up'], 1, 'The local time 2:30 does not exist on that day.'],
  ['m', 'What does ShedLock do?', ['It makes sure that at most one server runs the job at a time', 'It distributes parts of the job', 'It replaces cron', 'It stores jobs with their data'], 0, 'It is only a lock around the scheduled method.'],
  ['m', 'What does a server do that does not get the ShedLock lock?', ['It waits', 'It throws an exception', 'It takes over at the end', 'It skips this run'], 3, 'There is no queue; the next due time counts again.'],
  ['m', 'What is `lockAtLeastFor` for?', ['Against crashes', 'Against long runs', 'Against a second start by a server whose clock is slightly behind', 'For statistics'], 2, 'Very short jobs would otherwise release the lock too early.'],
  ['m', '`lockAtMostFor` is 10 minutes, the job takes 15. What is the danger?', ['The job is interrupted', 'Another server starts while the first is still working', 'The database blocks', 'None'], 1, 'The lock expires; ShedLock does not stop the running job.'],
  ['m', 'Which feature speaks for Quartz instead of `@Scheduled`?', ['Jobs created at run time that survive a restart', 'Shorter code', 'No database necessary', 'More precise seconds'], 0, 'Job and trigger are stored in tables.'],
  ['m', 'Why does Quartz reject `0 0 8 1 * *`?', ['Because of the seconds', 'Because of the 1', 'Because of the hour', 'Day or weekday must be `?`'], 3, 'Quartz does not allow both to be specified.'],
  ['m', 'A `fixedRate` job of 10 s hangs for 60 s. What follows?', ['Nothing special', 'The missed runs are lost', 'Several runs in immediate succession', 'The job is removed'], 2, 'The backlog is worked off; cron would skip it.'],
  ['m', 'Which signal finds a job that has stopped running altogether?', ['An error in the log', 'The time since the last success', 'The CPU load', 'The number of threads'], 1, 'A job that does not run writes no errors.'],
  ['m', 'What is the best way for a nightly job with 80,000 rows to survive a deployment?', ['Small portions with progress stored in the database', 'One large transaction', 'A longer cron expression', 'A higher thread priority'], 0, 'The next run continues where the last one stopped.'],
  ['m', 'Boot with virtual threads enabled uses a `SimpleAsyncTaskScheduler`. What must you bear in mind?', ['Cron is not supported', 'Only one job is possible', 'Jobs need parameters', 'Fixed-rate and cron runs of the same job may overlap'], 3, 'Each run is handed to a new virtual thread, the scheduler does not wait.'],
  ['o', `import java.time.*;
import org.springframework.scheduling.support.CronExpression;

public class Main {
  public static void main(String[] args) {
    var c = CronExpression.parse("0 0/20 8-9 * * *");
    var t = LocalDateTime.of(2027, 1, 1, 8, 30);
    for (int i = 0; i < 4; i++) { t = c.next(t); System.out.print(t.toLocalTime() + " "); }
  }
}`, ['08:40 09:00 09:20 09:40', '08:40 09:00 10:00 10:20', '08:50 09:10 09:30 09:50', '08:40 09:00 09:20 10:00'], 0, 'Every 20 minutes from minute 0 in the hours 8 and 9.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.scheduling.support.CronExpression;

public class Main {
  public static void main(String[] args) {
    for (String s : new String[] {"0 0 3 * *", "0 0 3 * * *", "@hourly", "0 60 3 * * *"})
      System.out.print(CronExpression.isValidExpression(s) + " ");
  }
}`, ['true true false false', 'true true true false', 'false true true true', 'false true true false'], 3, 'Five fields are not enough, macros are allowed, minutes end at 59.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.time.*;
import org.springframework.scheduling.support.CronExpression;

public class Main {
  public static void main(String[] args) {
    var c = CronExpression.parse("0 0 0 31 * *");
    var t = LocalDateTime.of(2027, 1, 31, 12, 0);
    for (int i = 0; i < 3; i++) { t = c.next(t); System.out.print(t.getMonth() + " "); }
  }
}`, ['FEBRUARY MARCH APRIL', 'MARCH APRIL MAY', 'MARCH MAY JULY', 'MARCH MAY JUNE'], 2, 'Months without a 31st are skipped; for the end of the month use L.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.time.*;
import org.springframework.scheduling.support.CronExpression;

public class Main {
  public static void main(String[] args) {
    var c = CronExpression.parse("0 0 9 * * *");
    var ny = ZonedDateTime.of(2027, 7, 1, 0, 0, 0, 0, ZoneId.of("America/New_York"));
    var tokyo = ZonedDateTime.of(2027, 7, 1, 0, 0, 0, 0, ZoneId.of("Asia/Tokyo"));
    System.out.println(c.next(ny).toInstant() + " " + c.next(tokyo).toInstant());
  }
}`, ['2027-07-01T09:00:00Z 2027-07-01T09:00:00Z', '2027-07-01T13:00:00Z 2027-07-01T00:00:00Z', '2027-07-01T14:00:00Z 2027-07-01T00:00:00Z', '2027-07-01T05:00:00Z 2027-07-01T18:00:00Z'], 1, 'New York is at UTC−4 in summer, Tokyo at UTC+9.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.concurrent.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var s = Executors.newScheduledThreadPool(1);
    int[] n = {0};
    var f = s.scheduleAtFixedRate(() -> { n[0]++; if (n[0] == 2) throw new IllegalStateException("x"); }, 0, 5, TimeUnit.MILLISECONDS);
    try { f.get(); } catch (ExecutionException e) { System.out.println(e.getCause().getMessage()); }
    Thread.sleep(50);
    System.out.println(n[0] + " " + f.isDone());
    s.shutdown();
  }
}`, ['x\n10 false', 'x\n3 true', 'x\n1 true', 'x\n2 true'], 3, 'The JDK scheduler ends the series after an exception.'],
  ['o', `int period = 10, free = 0;
int[] duration = {3, 24, 3, 3};
var starts = new ArrayList<Integer>();
for (int i = 0; i < duration.length; i++) {
  int start = Math.max(i * period, free);
  starts.add(start);
  free = start + duration[i];
}
System.out.println(starts);`, ['[0, 10, 34, 37]', '[0, 10, 20, 30]', '[0, 13, 47, 60]', '[0, 10, 40, 50]'], 0, 'fixedRate: the planned times 20 and 30 are caught up at 34 and 37.'],
  ['o', `int delay = 10, start = 0;
int[] duration = {3, 24, 3, 3};
var starts = new ArrayList<Integer>();
for (int d : duration) { starts.add(start); start += d + delay; }
System.out.println(starts);`, ['[0, 10, 34, 37]', '[0, 13, 23, 33]', '[0, 13, 47, 60]', '[0, 10, 20, 30]'], 2, 'fixedDelay: the pause of 10 begins at the end of each run.'],
  ['o', `import java.time.*;
import org.springframework.scheduling.support.*;

public class Main {
  public static void main(String[] args) {
    var ctx = new SimpleTriggerContext();
    var t0 = Instant.parse("2027-01-01T00:00:00Z");
    ctx.update(t0, t0, t0.plusSeconds(25));
    var rate = new PeriodicTrigger(Duration.ofSeconds(10));
    rate.setFixedRate(true);
    var delay = new PeriodicTrigger(Duration.ofSeconds(10));
    System.out.println(rate.nextExecution(ctx) + " " + delay.nextExecution(ctx));
  }
}`, ['2027-01-01T00:00:35Z 2027-01-01T00:00:10Z', '2027-01-01T00:00:10Z 2027-01-01T00:00:35Z', '2027-01-01T00:00:30Z 2027-01-01T00:00:35Z', '2027-01-01T00:00:10Z 2027-01-01T00:00:10Z'], 1, 'Rate: planned start + 10 (already past, so it runs at once). Delay: end + 10.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.time.*;
import java.util.*;
import net.javacrumbs.shedlock.core.*;
import net.javacrumbs.shedlock.provider.inmemory.InMemoryLockProvider;

public class Main {
  public static void main(String[] args) {
    var p = new InMemoryLockProvider();
    var c = new LockConfiguration(ClockProvider.now(), "job", Duration.ofMinutes(5), Duration.ZERO);
    Optional<SimpleLock> a = p.lock(c), b = p.lock(c);
    System.out.print(a.isPresent() + " " + b.isPresent() + " ");
    a.get().unlock();
    System.out.println(p.lock(c).isPresent());
  }
}`, ['true true true', 'true false false', 'false false true', 'true false true'], 3, 'The second attempt gets nothing; after unlock the lock is free, since the minimum is zero.', {lib: 'Spring Framework 7.1 + ShedLock 7'}],
  ['o', `import org.quartz.CronExpression;

public class Main {
  public static void main(String[] args) {
    System.out.println(CronExpression.isValidExpression("0 0 8 1 * ?") + " "
        + CronExpression.isValidExpression("0 0 8 ? * MON") + " "
        + CronExpression.isValidExpression("0 0 8 * * *"));
  }
}`, ['true true false', 'true true true', 'false false true', 'true false false'], 0, 'Quartz needs a ? for the day or the weekday.', {lib: 'Quartz 2.5 (with Spring Framework 7.1)'}],
  ['o', `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.*;
import org.springframework.scheduling.config.*;

class Jobs {
  @Scheduled(cron = "0 0 3 * * *") void a() { }
  @Scheduled(cron = "-") void b() { }
  @Scheduled(cron = "0 0 4 * * *") @Scheduled(cron = "0 0 16 * * *") void c() { }
}
@Configuration @EnableScheduling @Import(Jobs.class) class Config { }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      System.out.println(ctx.getBean(ScheduledTaskHolder.class).getScheduledTasks().size());
    }
  }
}`, ['4', '2', '3', '1'], 2, '"-" registers nothing; the annotation is repeatable.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.*;

class Jobs { @Scheduled(fixedDelay = 1000) void send(String to) { } }
@Configuration @EnableScheduling @Import(Jobs.class) class Config { }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) { System.out.println("started"); }
    catch (Exception e) { System.out.println("refused: " + e.getClass().getSimpleName()); }
  }
}`, ['started', 'refused: BeanCreationException', 'refused: SchedulingException', 'refused: NullPointerException'], 1, 'A scheduled method must have no parameters; this is checked when the bean is created.', {lib: 'Spring Framework 7.1'}],
  ['t', 'Explain fixedRate, fixedDelay and cron. When do you use which?', 'fixedRate plans the starts at equal distances, counted from start to start. If a run takes longer than the interval, the next one waits and the missed ones are caught up without a pause. fixedDelay counts from the end of a run to the start of the next, so there is always a pause and never a backlog. cron describes points on the calendar; times missed during a long run are dropped.\nFor polling a table or an external service I take fixedDelay, because it adapts to the duration. For measurements at a regular beat fixedRate, if the runs are short. For everything with a meaning in the calendar, such as nightly reports, cron with an explicit time zone. In the case of doubt, fixedDelay is the harmless choice.'],
  ['t', 'How do you make sure that a scheduled job runs only once with several servers?', '@Scheduled works per process, so each server starts the job. The usual solution is ShedLock: before the run the method tries to take a named lock in a shared store, for example a row in the database. One server succeeds, the others skip the run. lockAtMostFor releases the lock after a crash and must be clearly longer than the longest run; lockAtLeastFor protects short jobs against differing clocks.\nAlternatives are Quartz with a JDBC store, a Kubernetes CronJob that starts a separate container, or a leader election. In any case a lock with an expiry time is no guarantee: after a long pause two servers can work at once. That is why I write the job idempotently, for instance with a unique key per day and customer.'],
  ['t', 'What is the problem with the default thread pool for @Scheduled in Spring Boot?', 'It has exactly one thread. All jobs of the application share it, so a long import delays every other job: the heartbeat, the cleanup, the polling of a queue. This is often noticed only in production, when the first job really has a lot of data. In the log one sees the same thread name scheduling-1 for everything.\nI set spring.task.scheduling.pool.size to the number of jobs that may run at the same time, and I give very long jobs their own executor: the scheduled method only hands over. With virtual threads enabled Boot starts each cron and fixed-rate run on its own thread; then jobs no longer block each other, but the same job can overlap with itself, which I have to prevent with a lock.'],
  ['t', 'What happens if a @Scheduled method throws an exception? How do you monitor jobs?', 'Spring passes the exception to an error handler which logs it for repeated tasks; the schedule goes on. The bare ScheduledExecutorService would end the series. I can set my own ErrorHandler on the ThreadPoolTaskScheduler. An error that occurs every night therefore only shows up as a line in the log.\nFor monitoring, each job records the time of its last success, its duration and the number of processed rows as metrics. The alarm is “last success older than 26 hours” for a daily job. This also covers jobs that hang, were switched off by mistake or never got the lock. Spring additionally creates an observation for each scheduled method, so duration and errors are available without code of my own.'],
  ['t', 'Which problems do time zones and summer time cause for scheduled jobs?', 'Without a zone the default of the JVM applies, which is UTC in most containers and local time on the laptop, so a job runs at a different time after the deployment. I therefore always specify zone. If the legal day matters, for example a daily closing, it must be the zone of the business and not that of the server.\nWhen the clock is put forward, an hour of local time is missing: a job at 2:30 is skipped on this day. When it is put back, the hour exists twice. For this reason I place daily jobs before 1:00 or after 3:00, or plan them in UTC. The work itself should also not assume that a day has 24 hours, but compute from the start of the day to the start of the next one.'],
  ['t', 'Explain lockAtMostFor and lockAtLeastFor of ShedLock.', 'lockAtMostFor is the maximum age of the lock. If the server crashes during the run, nobody deletes the row; after this time the lock counts as free. It must be considerably longer than the longest normal run. It does not end the job: if the job takes longer, another server can start in parallel.\nlockAtLeastFor is the minimum time the lock is held, even if the job ends earlier. It is needed for very short jobs: if server A is finished after 100 milliseconds and the clock of server B is a second behind, B would find a free lock at its “three o’clock” and repeat the job. A few minutes for a daily job are harmless. With usingDbTime the JDBC provider uses the clock of the database, which reduces the problem further.'],
  ['t', 'When do you use Quartz instead of @Scheduled?', '@Scheduled is sufficient for a handful of fixed jobs that are part of the code. Quartz is worthwhile when jobs are data: users create reminders, each customer has a schedule, jobs must survive a restart and be shared by a cluster. Quartz stores jobs and triggers in tables, one job can have several triggers, and misfire rules determine what happens with times that were missed while the application was down.\nThe price is eleven tables, a somewhat old-fashioned API and a cron dialect of its own with a question mark. Alternatives are db-scheduler with one table or JobRunr with a dashboard. If one only wants to avoid double execution, ShedLock is much less effort. For processing large amounts of data Spring Batch is responsible, started by any scheduler.'],
  ['t', 'How do you test scheduled jobs?', 'The scheduled method only delegates, so I test the work by calling the service directly. I test the expression with CronExpression.parse and compare the next dates for critical starting points, such as Friday evening, the end of the month and the day of the clock change. This takes milliseconds and finds the classic star in the seconds field.\nA context test asks ScheduledTaskHolder whether the expected tasks are registered; this reveals a missing @EnableScheduling or a wrong property. In all other tests the jobs are switched off with cron = "-" from the test configuration, because work in the background makes tests unstable. If I need to see a real run, I use a short fixedDelay and wait with a latch or Awaitility, never with a fixed sleep.'],
  ['t', 'A nightly job is running when a new version is deployed. What happens and how do you prepare for it?', 'The context is closed, and by default the scheduler interrupts its threads. With await-termination it waits up to the configured time, but the platform also has a limit, 30 seconds in Kubernetes, after which the process is killed. A job of an hour cannot be saved by waiting.\nSo I design it to be interruptible: portions of perhaps a thousand rows, one transaction each, and a stored progress, for example a status column. Between the portions the job checks whether it has been interrupted and ends cleanly. The next run takes the rows that are not done yet. As every row can be processed twice in the worst case, processing is idempotent. For complex cases Spring Batch offers exactly this with restart and statistics.'],
  ['t', 'What does @EnableScheduling do internally?', 'It registers the ScheduledAnnotationBeanPostProcessor. After the initialisation of each bean it searches the methods for @Scheduled, checks that they have no required parameters, evaluates placeholders and creates tasks: cron, fixed-rate or fixed-delay tasks. After the context has been refreshed they are registered with a TaskScheduler.\nThe scheduler is a bean of this type; Boot supplies a ThreadPoolTaskScheduler with one thread, or a SimpleAsyncTaskScheduler with virtual threads. Without any bean a local single-thread scheduler is created. For a cron task a trigger calculates the next time after each run, whereas fixed-rate and fixed-delay use the methods of ScheduledExecutorService. When the context is closed, the post-processor cancels all tasks.'],
  ['c', 'Calculate the starts', 'Write class `Plan` with `static List<Integer> starts(String kind, int every, int... durations)`. One thread; `durations[i]` is the length of run `i`. `"rate"`: run `i` is planned for `i * every`, starts later if the thread is busy. `"delay"`: `every` after the end of the previous run. `"cron"`: at the first multiple of `every` **strictly after** the end of the previous run. The first run starts at 0.', `import java.util.*;
class Plan {
  static List<Integer> starts(String kind, int every, int... durations) {
    var out = new ArrayList<Integer>();
    for (int i = 0; i < durations.length; i++) out.add(i * every);
    return out;
  }
}`, `checkEq(List.of(0, 10, 20), Plan.starts("rate", 10, 2, 2, 2), "rate");
checkEq(List.of(0, 10, 35, 37, 40), Plan.starts("rate", 10, 2, 25, 2, 2, 2), "rate catches up");
checkEq(List.of(0, 12, 24), Plan.starts("delay", 10, 2, 2, 2), "delay");
checkEq(List.of(0, 12, 47), Plan.starts("delay", 10, 2, 25, 2), "delay after a slow run");
checkEq(List.of(0, 10, 40), Plan.starts("cron", 10, 2, 25, 2), "cron drops missed times");
checkEq(List.of(0, 20), Plan.starts("cron", 10, 10, 1), "end exactly on a multiple");`, `import java.util.*;
class Plan {
  static List<Integer> starts(String kind, int every, int... durations) {
    var out = new ArrayList<Integer>();
    int end = 0;
    for (int i = 0; i < durations.length; i++) {
      int start = i == 0 ? 0 : switch (kind) {
        case "rate" -> Math.max(i * every, end);
        case "delay" -> end + every;
        default -> (end / every + 1) * every;
      };
      out.add(start);
      end = start + durations[i];
    }
    return out;
  }
}`],
  ['c', 'A small cron', 'Write class `Cron` with `static LocalDateTime next(String expr, LocalDateTime from)`. The expression has three fields: `minute hour weekday`. Each field is `*`, a number, a list `1,15` or `*/n` (multiples of n, starting at 0). The weekday is 1 (Monday) to 7 (Sunday). The result is the first full minute **after** `from` that matches; if there is none within 8 days, `null`.', `import java.time.*;
class Cron {
  static LocalDateTime next(String expr, LocalDateTime from) {
    String[] f = expr.split(" ");
    LocalDateTime t = from.withSecond(0).withNano(0);
    while (!f[0].equals("*") && t.getMinute() != Integer.parseInt(f[0])) t = t.plusMinutes(1);
    return t;
  }
}`, `var fri = LocalDateTime.of(2027, 1, 29, 23, 50, 30);
checkEq(LocalDateTime.of(2027, 1, 29, 23, 51), Cron.next("* * *", fri), "next minute");
checkEq(LocalDateTime.of(2027, 1, 30, 0, 0), Cron.next("*/15 * *", fri), "steps");
checkEq(LocalDateTime.of(2027, 2, 1, 6, 0), Cron.next("0 6 1,2,3,4,5", fri), "Monday");
checkEq(LocalDateTime.of(2027, 1, 30, 0, 5), Cron.next("5,35 * *", fri), "list");
var six = LocalDateTime.of(2027, 2, 1, 6, 0);
checkEq(LocalDateTime.of(2027, 2, 8, 6, 0), Cron.next("0 6 1", six), "strictly after");
checkEq(null, Cron.next("0 25 *", six), "never");`, `import java.time.*;
class Cron {
  static LocalDateTime next(String expr, LocalDateTime from) {
    String[] f = expr.split(" ");
    LocalDateTime t = from.withSecond(0).withNano(0), end = from.plusDays(8);
    do {
      t = t.plusMinutes(1);
      if (fits(f[0], t.getMinute()) && fits(f[1], t.getHour()) && fits(f[2], t.getDayOfWeek().getValue())) return t;
    } while (t.isBefore(end));
    return null;
  }
  private static boolean fits(String field, int v) {
    if (field.equals("*")) return true;
    if (field.startsWith("*/")) return v % Integer.parseInt(field.substring(2)) == 0;
    for (String s : field.split(",")) if (Integer.parseInt(s) == v) return true;
    return false;
  }
}`],
  ['c', 'A lock with two durations', 'Write class `Locks` with `boolean lock(String name, long now, long atMost, long atLeast)` and `void unlock(String name, long now)`. A lock is free if it was never taken or `now >= until`. `lock` sets `until = now + atMost` and returns `true`, or `false` if it is not free. `unlock` sets `until` to `max(now, start + atLeast)`. Unlocking an unknown name does nothing.', `import java.util.*;
class Locks {
  private final Set<String> held = new HashSet<>();
  boolean lock(String name, long now, long atMost, long atLeast) { return held.add(name); }
  void unlock(String name, long now) { held.remove(name); }
}`, `var l = new Locks();
check(l.lock("job", 100, 30, 5), "free at first");
check(!l.lock("job", 101, 30, 5), "taken");
check(l.lock("other", 101, 30, 5), "other name");
l.unlock("job", 102);
check(!l.lock("job", 104, 30, 5), "at least 5");
check(l.lock("job", 105, 30, 5), "free from 105");
check(!l.lock("job", 134, 30, 5), "crashed, still locked");
check(l.lock("job", 135, 30, 5), "expired after 30");
l.unlock("job", 160);
check(l.lock("job", 160, 30, 5), "long run, free at once");
l.unlock("nobody", 1);
check(l.lock("nobody", 1, 1, 1), "unknown name");`, `import java.util.*;
class Locks {
  private record Lock(long start, long until, long atLeast) { }
  private final Map<String, Lock> locks = new HashMap<>();
  boolean lock(String name, long now, long atMost, long atLeast) {
    Lock l = locks.get(name);
    if (l != null && now < l.until()) return false;
    locks.put(name, new Lock(now, now + atMost, atLeast));
    return true;
  }
  void unlock(String name, long now) {
    locks.computeIfPresent(name, (n, l) -> new Lock(l.start(), Math.max(now, l.start() + l.atLeast()), l.atLeast()));
  }
}`],
],
'async': [
  ['m', 'What does the proxy do with a call to an `@Async` method?', ['It starts a new JVM', 'It gives the call to an executor and returns at once', 'It waits until the method has finished', 'It writes it into a queue on disk'], 1, 'The task lives in the memory of the process.'],
  ['m', 'Which return type is suitable if the caller wants to know the outcome?', ['`void`', '`String`', '`Thread`', '`CompletableFuture<T>`'], 3, 'It carries the result or the exception.'],
  ['m', 'What happens in Spring 6 and later for an `@Async` method that returns `int`?', ['The call throws an IllegalArgumentException', 'The caller gets 0', 'The caller waits', 'The method runs twice'], 0, 'Older versions returned null.'],
  ['m', 'Who receives the exception of an `@Async void` method?', ['The caller', 'The controller advice', 'The AsyncUncaughtExceptionHandler', 'Nobody, the JVM ends'], 2, 'The default implementation logs it.'],
  ['m', 'An `@Async` method returns a failed `CompletableFuture` that nobody looks at. What is in the log?', ['An error', 'Nothing', 'A warning with the stack trace', 'A thread dump'], 1, 'The exception stays in the future, unread.'],
  ['m', 'In which order does a `ThreadPoolExecutor` react to new tasks?', ['queue, core, max', 'core, max, queue', 'max, core, queue', 'core, queue, max, reject'], 3, 'Extra threads are created only when the queue is full.'],
  ['m', 'core = 2, max = 50, unlimited queue. How many threads are working at most?', ['2', '50', '52', 'As many as cores'], 0, 'The queue is never full, so max is never used.'],
  ['m', 'Which defaults does Spring Boot’s `applicationTaskExecutor` have?', ['1 thread, queue 100', '200 threads, no queue', '8 threads, unlimited queue', 'A thread per call'], 2, 'Set spring.task.execution.pool.queue-capacity.'],
  ['m', 'What does `CallerRunsPolicy` do?', ['It discards the task', 'The submitting thread runs the task itself', 'It throws an exception', 'It creates one more thread'], 1, 'This slows the submitter down and thereby the inflow.'],
  ['m', 'Why is `SecurityContextHolder` empty in an `@Async` method by default?', ['Because async is anonymous', 'Because of CSRF', 'The session has expired', 'The context is in a ThreadLocal of another thread'], 3, 'A TaskDecorator or DelegatingSecurityContext… carries it over.'],
  ['m', 'What must a `TaskDecorator` do in `finally`?', ['Remove the values it has set', 'Close the pool', 'Call proceed()', 'Commit the transaction'], 0, 'Pool threads are reused, the next task would inherit the values.'],
  ['m', 'An `@Async` method is called from a `@Transactional` method. Which transaction does it have?', ['The same one', 'A nested one', 'That of the caller is not passed on; it has none or its own', 'It waits for the commit'], 2, 'Transactions are bound to the thread.'],
  ['m', 'How do you start asynchronous work reliably after the commit?', ['`Thread.sleep(100)`', '`@TransactionalEventListener` together with `@Async`', '`@Async(priority = 1)`', '`REQUIRES_NEW` on the caller'], 1, 'The listener is called only once the data are visible.'],
  ['m', 'What does `spring.threads.virtual.enabled=true` change for `@Async`?', ['Nothing', 'The pool gets 200 threads', '`@Async` becomes synchronous', 'Each task runs on a new virtual thread'], 3, 'The executor becomes a SimpleAsyncTaskExecutor.'],
  ['m', 'Which danger arises when a pool of 8 is replaced by virtual threads?', ['The limit towards the mail server or the database is gone', 'Tasks run more slowly', 'Exceptions are lost', 'The heap is no longer cleaned'], 0, 'Set a concurrency limit at the resource.'],
  ['m', 'For which work do virtual threads bring nothing?', ['Waiting for HTTP answers', 'Waiting for the database', 'Pure computing', 'Waiting for files'], 2, 'The number of cores is the limit there.'],
  ['m', 'What happens to waiting `@Async` tasks when the process crashes?', ['They are restarted', 'They are lost', 'Another server takes over', 'They are in the database'], 1, 'If that is not acceptable: outbox and queue.'],
  ['m', 'Which executor does Spring take if it finds no suitable bean?', ['`ForkJoinPool.commonPool()`', 'The Tomcat pool', 'None, it is synchronous', '`SimpleAsyncTaskExecutor`: a new thread per call'], 3, 'Without a limit; visible by the thread name.'],
  ['m', '50 mails arrive per second, each takes 0.2 s. How many threads are busy on average?', ['10', '50', '250', '4'], 0, 'Little’s law: 50 × 0.2 = 10.'],
  ['m', 'Why should you pass an id and not an entity to an `@Async` method?', ['Entities are not serialisable', 'Ids are faster to print', 'The entity is detached from the closed session, and lazy fields fail', 'Spring forbids entities'], 2, 'LazyInitializationException on the other thread.'],
  ['o', `import java.util.concurrent.*;
import org.springframework.context.annotation.*;
import org.springframework.core.task.*;
import org.springframework.scheduling.annotation.*;

class Work {
  @Async public CompletableFuture<Boolean> main() { return CompletableFuture.completedFuture(Thread.currentThread().getName().equals("main")); }
  public CompletableFuture<Boolean> viaThis() { return main(); }
}
@Configuration @EnableAsync @Import(Work.class)
class Config { @Bean TaskExecutor taskExecutor() { return new SimpleAsyncTaskExecutor("w-"); } }
public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Work w = ctx.getBean(Work.class);
      System.out.println(w.main().get() + " " + w.viaThis().get());
    }
  }
}`, ['true true', 'false true', 'false false', 'true false'], 1, 'this.main() runs on the thread of the caller.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.concurrent.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var go = new CountDownLatch(1);
    var pool = new ThreadPoolExecutor(2, 4, 1, TimeUnit.SECONDS, new ArrayBlockingQueue<>(3));
    int ok = 0, no = 0;
    for (int i = 0; i < 10; i++)
      try { pool.execute(() -> { try { go.await(); } catch (InterruptedException e) { } }); ok++; }
      catch (RejectedExecutionException e) { no++; }
    System.out.println(ok + " " + no + " " + pool.getPoolSize() + " " + pool.getQueue().size());
    go.countDown();
    pool.shutdown();
  }
}`, ['5 5 2 3', '10 0 4 6', '7 3 4 3', '4 6 4 0'], 2, '2 core + 3 waiting + 2 extra = 7.'],
  ['o', `import java.util.concurrent.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var go = new CountDownLatch(1);
    var pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1), new ThreadPoolExecutor.CallerRunsPolicy());
    pool.execute(() -> { try { go.await(); } catch (InterruptedException e) { } });
    pool.execute(() -> { });
    pool.execute(() -> System.out.println(Thread.currentThread().getName()));
    System.out.println("submitted");
    go.countDown();
    pool.shutdown();
  }
}`, ['submitted\nmain', 'pool-1-thread-1\nsubmitted', 'submitted', 'main\nsubmitted'], 3, 'Thread busy and queue full: the caller does it itself, before it continues.'],
  ['o', `import java.util.concurrent.*;

public class Main {
  static final ThreadLocal<String> USER = new ThreadLocal<>();
  public static void main(String[] args) throws Exception {
    var pool = Executors.newFixedThreadPool(1);
    pool.submit(() -> USER.set("ana")).get();
    USER.set("bob");
    System.out.println(pool.submit(USER::get).get());
    pool.shutdown();
  }
}`, ['ana', 'bob', 'null', 'An exception'], 0, 'The value of the previous task is still on the reused thread: a leak between users.'],
  ['o', `import java.util.concurrent.*;

public class Main {
  public static void main(String[] args) {
    var f = CompletableFuture.supplyAsync(() -> { if (true) throw new IllegalStateException("down"); return 1; });
    try { f.join(); } catch (CompletionException e) { System.out.println("join " + e.getCause().getMessage()); }
    try { f.get(); } catch (ExecutionException e) { System.out.println("get " + e.getCause().getMessage()); } catch (InterruptedException e) { }
    System.out.println(f.exceptionally(e -> -1).join());
  }
}`, ['join down\nget down\n1', 'join down\nget down\n-1', 'join null\nget down\n-1', 'join down\n-1'], 1, 'join wraps in CompletionException, get in ExecutionException; exceptionally gives a substitute.'],
  ['o', `import java.util.*;
import java.util.concurrent.*;
import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.*;

class Work { @Async public CompletableFuture<String> run() { return CompletableFuture.completedFuture(Thread.currentThread().getName().replaceAll("[0-9]", "")); } }
@Configuration @EnableAsync @Import(Work.class)
class Config {
  @Bean(destroyMethod = "shutdown") ExecutorService mailPool() { return Executors.newFixedThreadPool(1, r -> new Thread(r, "mail-")); }
}
public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) { System.out.println(ctx.getBean(Work.class).run().get()); }
  }
}`, ['mail-', 'main', 'pool--thread-', 'SimpleAsyncTaskExecutor-'], 3, 'The bean is neither a TaskExecutor nor called taskExecutor, so Spring uses its unlimited fallback.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import java.util.concurrent.*;

public class Main {
  static CompletableFuture<Integer> load(int v, List<String> log) { log.add("start " + v); return new CompletableFuture<Integer>().completeOnTimeout(v, 20, TimeUnit.MILLISECONDS).whenComplete((r, e) -> { }); }
  public static void main(String[] args) {
    var log = Collections.synchronizedList(new ArrayList<String>());
    int a = load(1, log).join(); log.add("got " + a);
    int b = load(2, log).join(); log.add("got " + b);
    var x = load(3, log); var y = load(4, log);
    log.add("sum " + (x.join() + y.join()));
    System.out.println(log);
  }
}`, ['[start 1, start 2, got 1, got 2, start 3, start 4, sum 7]', '[start 1, got 1, start 2, got 2, start 3, sum 7, start 4]', '[start 1, got 1, start 2, got 2, start 3, start 4, sum 7]', '[start 1, start 2, start 3, start 4, got 1, got 2, sum 7]'], 2, 'join directly after the start is sequential; start both first, then join.'],
  ['o', `import java.util.concurrent.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

public class Main {
  public static void main(String[] args) throws Exception {
    var e = new ThreadPoolTaskExecutor();
    e.setThreadNamePrefix("mail-");
    try { e.execute(() -> { }); } catch (IllegalStateException x) { System.out.println("not initialised"); }
    e.initialize();
    System.out.println(e.submit(() -> Thread.currentThread().getName()).get());
    e.shutdown();
    try { e.execute(() -> { }); } catch (RejectedExecutionException x) { System.out.println("rejected"); }
  }
}`, ['not initialised\nmail-1\nrejected', 'mail-1\nrejected', 'not initialised\nmail-1', 'not initialised\nmain\nrejected'], 0, 'As a bean it is initialised by the container; by hand you call initialize().', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.concurrent.*;
import org.springframework.core.task.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var go = new CountDownLatch(1);
    var e = new SimpleAsyncTaskExecutor("v-");
    e.setVirtualThreads(true);
    e.setConcurrencyLimit(2);
    e.setRejectTasksWhenLimitReached(true);
    for (int i = 1; i <= 3; i++)
      try { e.execute(() -> { try { go.await(); } catch (InterruptedException x) { } }); System.out.print("ok "); }
      catch (TaskRejectedException x) { System.out.print("rejected "); }
    go.countDown();
  }
}`, ['ok ok ok', 'ok ok rejected', 'rejected rejected rejected', 'ok rejected rejected'], 1, 'The limit replaces the pool size; by default the caller would wait instead.', {lib: 'Spring Framework 7.1'}],
  ['o', `int core = 5, max = 10, capacity = 25, tasks = 100;
int threads = 0, waiting = 0, rejected = 0;
for (int i = 0; i < tasks; i++) {
  if (threads < core) threads++;
  else if (waiting < capacity) waiting++;
  else if (threads < max) threads++;
  else rejected++;
}
System.out.println(threads + " " + waiting + " " + rejected);`, ['5 25 70', '10 90 0', '10 25 60', '10 25 65'], 3, '35 accepted, 65 rejected: a typical interview calculation.'],
  ['o', `import java.util.concurrent.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var pool = Executors.newFixedThreadPool(1);
    Future<?> f = pool.submit(() -> { throw new IllegalStateException("lost"); });
    pool.submit(() -> { }).get();
    System.out.println("still alive, done " + f.isDone());
    try { f.get(); } catch (ExecutionException e) { System.out.println(e.getCause().getMessage()); }
    pool.shutdown();
  }
}`, ['lost\nstill alive, done true', 'still alive, done false\nlost', 'still alive, done true\nlost', 'lost'], 2, 'submit keeps the exception in the future; nothing is printed until get().'],
  ['o', `import java.util.concurrent.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

public class Main {
  static final ThreadLocal<String> TRACE = ThreadLocal.withInitial(() -> "none");
  public static void main(String[] args) throws Exception {
    var e = new ThreadPoolTaskExecutor();
    e.setTaskDecorator(t -> { String id = TRACE.get(); return () -> { TRACE.set(id); try { t.run(); } finally { TRACE.remove(); } }; });
    e.initialize();
    TRACE.set("t-1");
    Future<String> a = e.submit(TRACE::get);
    TRACE.remove();
    Future<String> b = e.submit(TRACE::get);
    System.out.println(a.get() + " " + b.get());
    e.shutdown();
  }
}`, ['t-1 none', 't-1 t-1', 'none none', 'none t-1'], 0, 'The value is read when submitting and removed after the run.', {lib: 'Spring Framework 7.1'}],
  ['t', 'How does @Async work, and why does it sometimes not work?', '@EnableAsync registers a post-processor that puts a proxy around beans with @Async methods. A call to the proxy becomes a task for an executor, and the caller immediately gets nothing or a CompletableFuture. The method itself is quite ordinary and runs on a thread of the pool.\nIt has no effect if the call does not go through the proxy: a call via this in the same class, a private or final method, an object created with new. Also if @EnableAsync is missing. All these cases run synchronously without a message. I check it by the thread name in the log: if the request thread stands there, the proxy was bypassed. The clean repair is a bean of its own for the asynchronous work.'],
  ['t', 'Explain core pool size, max pool size and queue capacity.', 'A new task first gets a new thread as long as fewer threads than the core size exist. Afterwards tasks go into the queue. Only when the queue is full does the pool create more threads, up to the maximum. When that is reached as well, the rejection policy takes effect, by default with an exception.\nIt follows that the maximum has no effect with an unlimited queue: with core 8 and an unlimited queue, 8 threads work, however much is waiting. This is precisely Boot’s default. So either I set core to the desired size, or I limit the queue. I calculate the size with arrivals per second times duration, and the queue by how long a task may wait at most. Additionally, a limited queue makes overload visible.'],
  ['t', 'What happens to exceptions in @Async methods?', 'If the method returns void, the exception goes to the AsyncUncaughtExceptionHandler. The default implementation logs it; with AsyncConfigurer I can provide my own one that counts and raises an alarm. If the method returns a CompletableFuture, the exception is in the future and becomes visible only when somebody calls get, join, exceptionally or whenComplete.\nThe dangerous case is a returned future that nobody uses: the error disappears without a trace. In both cases the original caller has already continued, and its transaction is not affected. So for important work I plan the repetition from the start: a status in the database and a job that finds unfinished entries, or a queue with redelivery.'],
  ['t', 'An @Async method called in a transaction does not find the newly stored row. Explain and fix it.', 'The transaction is bound to the thread and connection of the caller. The asynchronous method runs on another thread with a different connection and, at the usual isolation level, sees only committed data. If it starts before the commit, the row does not exist for it. As it depends on timing, the error occurs only occasionally.\nThe fix is to start the work after the commit. I publish an event within the transaction and handle it with @TransactionalEventListener, whose default phase is AFTER_COMMIT, together with @Async. If the work must not be lost, an outbox table is better. Longer waiting or a retry in the async method only conceals the race. I pass the id, not the entity.'],
  ['t', 'How do you bring the logged-in user and the trace id into asynchronous methods?', 'Both are kept in ThreadLocals, and a pool thread does not have them. A TaskDecorator solves this for all tasks of an executor: it reads the values on the thread of the caller, returns a wrapped Runnable that sets them on the pool thread, and removes them in finally. Clearing is indispensable, since threads are reused and otherwise the next task runs with a foreign identity.\nFor the security context there is DelegatingSecurityContextAsyncTaskExecutor, for everything registered with Micrometer’s context propagation there is ContextPropagatingTaskDecorator, which Boot can switch on with a property. MODE_INHERITABLETHREADLOCAL is not suitable for pools, because it copies only when the thread is created. The most explicit way is to pass the user name as a parameter.'],
  ['t', 'What changes with virtual threads for @Async and pools?', 'With spring.threads.virtual.enabled=true, Boot uses an executor that creates a new virtual thread for each task. Blocking on network or database costs almost nothing, so the calculation of pool sizes disappears, and tasks no longer wait for a free thread.\nHowever, the pool was also a limit. Eight threads meant at most eight simultaneous calls to the mail server. Now thousands are possible, and the overload hits the database, the partner system or the heap. So a limit must be placed explicitly at the resource: concurrency-limit of the executor, a Semaphore, @ConcurrencyLimit or the connection pool. For computing-intensive work nothing is gained. Everything else, such as lost tasks at a restart and context propagation, remains as before.'],
  ['t', '@Async, message queue or outbox: how do you decide?', 'I ask what happens if the task is never executed. @Async keeps tasks in memory; a crash or a deployment deletes them. That is acceptable for warming up caches, statistics or a push notification. It is quick to write and needs no infrastructure.\nIf the task matters, it has to be stored durably. A queue such as RabbitMQ or Kafka gives redelivery, distribution over several servers and buffering during a failure of the target. But storing the order and sending the message are two systems: one may succeed and the other fail. The outbox pattern writes the message in the same transaction as a row in a table, and a separate process forwards it. Then nothing is lost, but the receiver must cope with duplicates.'],
  ['t', 'How do you determine the size of a thread pool for calls to a slow service?', 'I begin with Little’s law: the number of simultaneous tasks equals arrival rate times duration. With 50 calls per second and 0.2 seconds each, 10 threads are busy on average; with a reserve for peaks I set about 15 to 20. For pure computing the number of cores is the upper limit.\nThen I look at the other side: how many simultaneous connections does the service allow, and how large is the HTTP connection pool? More threads than that only wait at a different place. The queue gets a size that follows from the tolerable waiting time: with 50 per second and at most 2 seconds of waiting, 100 entries. I check this in a load test and observe active threads, queue length and rejections as metrics.'],
  ['t', 'What happens to running and waiting @Async tasks when the application is shut down?', 'When the context is closed, the executor bean is shut down. Without further settings the threads are interrupted, and waiting tasks are thrown away. With spring.task.execution.shutdown.await-termination=true and a period, the executor accepts nothing new and completes what is there, up to the time limit.\nThe platform sets its own limit: Kubernetes sends SIGTERM and kills the process after 30 seconds by default. So the order must be right: first take the instance out of the load balancer, then finish the requests, then the pool, all within the limit. In a crash none of this helps. Therefore for important tasks I rely on stored state and repeatable work, not on an orderly shutdown.'],
  ['t', 'Why should different kinds of tasks have separate executors?', 'If all asynchronous work shares one pool, the slowest kind determines everything. When the report service hangs, its tasks gradually occupy all threads, and the password mails wait behind them, although the mail server works perfectly. Separate pools confine the failure to one kind; this is the bulkhead pattern, named after the walls in a ship.\nIn Spring I define several ThreadPoolTaskExecutor beans with meaningful name prefixes and select them with @Async("reports"). Each gets its size and queue according to its load. The thread names make logs and thread dumps readable at once. I must bear in mind that own executor beans switch off Boot’s default one; I therefore also define or mark the default one explicitly.'],
  ['c', 'A pool on paper', 'Write class `Pool` with constructor `Pool(int core, int max, int capacity)`, `String submit(String task)` and `String finish()`. `submit` returns `"runs"`, `"waits"` or `"rejected"` according to the rules of `ThreadPoolExecutor`. `finish` means one running task ends: if a task is waiting, the first one is taken over by the thread and its name is returned; otherwise the thread disappears and the result is `null`.', `import java.util.*;
class Pool {
  final int core, max, capacity; int threads; final Deque<String> queue = new ArrayDeque<>();
  Pool(int core, int max, int capacity) { this.core = core; this.max = max; this.capacity = capacity; }
  String submit(String task) {
    if (threads < max) { threads++; return "runs"; }
    if (queue.size() < capacity) { queue.add(task); return "waits"; }
    return "rejected";
  }
  String finish() { threads--; return null; }
}`, `var p = new Pool(1, 2, 2);
checkEq("runs", p.submit("a"), "core thread");
checkEq("waits", p.submit("b"), "queue before extra thread");
checkEq("waits", p.submit("c"), "queue");
checkEq("runs", p.submit("d"), "extra thread");
checkEq("rejected", p.submit("e"), "full");
checkEq("b", p.finish(), "first waiting task is next");
checkEq("waits", p.submit("f"), "a place is free");
checkEq("c", p.finish(), "order");
checkEq("f", p.finish(), "order");
checkEq(null, p.finish(), "nothing waits");
checkEq(null, p.finish(), "last thread");
checkEq("runs", p.submit("g"), "starts again");`, `import java.util.*;
class Pool {
  final int core, max, capacity; int threads; final Deque<String> queue = new ArrayDeque<>();
  Pool(int core, int max, int capacity) { this.core = core; this.max = max; this.capacity = capacity; }
  String submit(String task) {
    if (threads < core) { threads++; return "runs"; }
    if (queue.size() < capacity) { queue.add(task); return "waits"; }
    if (threads < max) { threads++; return "runs"; }
    return "rejected";
  }
  String finish() {
    if (!queue.isEmpty()) return queue.poll();
    threads--;
    return null;
  }
}`],
  ['c', 'Carry the context', 'Write class `Carry` with `static Runnable wrap(ThreadLocal<String> tl, Runnable task)`. The value is read **when wrapping**. When running, it is set before the task, and afterwards (also after an exception) the thread has its **previous** value again; if that was `null`, `remove()` is used.', `class Carry {
  static Runnable wrap(ThreadLocal<String> tl, Runnable task) {
    return () -> { tl.set(tl.get()); task.run(); };
  }
}`, `var tl = new ThreadLocal<String>();
var seen = new ArrayList<String>();
tl.set("ana");
Runnable r = Carry.wrap(tl, () -> seen.add(tl.get()));
tl.set("bob");
r.run();
checkEq(List.of("ana"), seen, "value at the time of wrapping");
checkEq("bob", tl.get(), "previous value restored");
tl.remove();
r.run();
checkEq(null, tl.get(), "nothing left behind");
tl.set("eve");
Runnable bad = Carry.wrap(tl, () -> { throw new IllegalStateException(); });
tl.set("zed");
try { bad.run(); } catch (IllegalStateException e) { }
checkEq("zed", tl.get(), "restored after an exception");`, `class Carry {
  static Runnable wrap(ThreadLocal<String> tl, Runnable task) {
    String captured = tl.get();
    return () -> {
      String before = tl.get();
      tl.set(captured);
      try { task.run(); }
      finally { if (before == null) tl.remove(); else tl.set(before); }
    };
  }
}`],
  ['c', 'A page from three services', 'Write class `Page` with `static String load(Supplier<String> price, Supplier<String> stock, Supplier<String> reviews, Executor executor)`. All three are **started first** on the executor, then collected: `"price|stock|reviews"`. If `reviews` fails, `"no reviews"` is used; if `price` or `stock` fails, the original exception (not a `CompletionException`) is thrown.', `import java.util.concurrent.*;
import java.util.function.Supplier;
class Page {
  static String load(Supplier<String> price, Supplier<String> stock, Supplier<String> reviews, Executor executor) {
    String p = CompletableFuture.supplyAsync(price, executor).join();
    String s = CompletableFuture.supplyAsync(stock, executor).join();
    return p + "|" + s + "|" + CompletableFuture.supplyAsync(reviews, executor).join();
  }
}`, `java.util.concurrent.Executor direct = Runnable::run;
checkEq("5|3|good", Page.load(() -> "5", () -> "3", () -> "good", direct), "normal");
checkEq("5|3|no reviews", Page.load(() -> "5", () -> "3", () -> { throw new IllegalStateException("r"); }, direct), "substitute");
String got = "";
try { Page.load(() -> { throw new IllegalArgumentException("p"); }, () -> "3", () -> "x", direct); } catch (RuntimeException e) { got = e.getClass().getSimpleName() + e.getMessage(); }
checkEq("IllegalArgumentExceptionp", got, "original exception");
var tasks = new ArrayList<Runnable>();
var t = new Thread(() -> { try { Page.load(() -> "a", () -> "b", () -> "c", x -> { synchronized (tasks) { tasks.add(x); } }); } catch (RuntimeException e) { } });
t.setDaemon(true); t.start();
for (int i = 0; i < 200 && tasks.size() < 3; i++) Thread.sleep(5);
checkEq(3, tasks.size(), "all three are started before waiting");`, `import java.util.concurrent.*;
import java.util.function.Supplier;
class Page {
  static String load(Supplier<String> price, Supplier<String> stock, Supplier<String> reviews, Executor executor) {
    var p = CompletableFuture.supplyAsync(price, executor);
    var s = CompletableFuture.supplyAsync(stock, executor);
    var r = CompletableFuture.supplyAsync(reviews, executor).exceptionally(e -> "no reviews");
    try { return p.join() + "|" + s.join() + "|" + r.join(); }
    catch (CompletionException e) {
      if (e.getCause() instanceof RuntimeException x) throw x;
      throw e;
    }
  }
}`, {local: 'uses real threads'}],
],
'events': [
  ['m', 'On which thread do `@EventListener` methods run by default?', ['On a pool thread', 'On the thread that publishes', 'On the main thread', 'On a virtual thread'], 1, 'publishEvent calls them one after the other and returns afterwards.'],
  ['m', 'What decides which listeners receive an event?', ['The name of the method', 'The name of the bean', 'The package', 'The parameter type'], 3, 'Subtypes match as well.'],
  ['m', 'A synchronous listener throws a RuntimeException. What happens?', ['It is only logged', 'The next listeners run anyway', 'It comes out of publishEvent and reaches the publisher', 'The context is closed'], 2, 'Within a transaction this normally leads to a rollback.'],
  ['m', 'Must an event extend `ApplicationEvent`?', ['No, any object works since Spring 4.2', 'Yes, always', 'Only with @Async', 'Only in tests'], 0, 'Spring wraps it in a PayloadApplicationEvent internally.'],
  ['m', 'What happens to the return value of an `@EventListener` method?', ['It is ignored', 'It goes back to the publisher', 'It cancels the event', 'It is published as a new event'], 3, 'A collection is published element by element.'],
  ['m', 'What is the default phase of `@TransactionalEventListener`?', ['BEFORE_COMMIT', 'AFTER_COMMIT', 'AFTER_COMPLETION', 'AFTER_ROLLBACK'], 1, 'So the listener sees committed data and does not run after a rollback.'],
  ['m', 'The event is published without an active transaction. What does a `@TransactionalEventListener` do by default?', ['It runs immediately', 'It throws an exception', 'It is not called', 'It starts a transaction'], 2, 'fallbackExecution = true would run it immediately.'],
  ['m', 'Why is sending a mail in a plain `@EventListener` risky?', ['The transaction may still be rolled back afterwards', 'Mails need HTTP', 'Listeners must not have parameters', 'It is always asynchronous'], 0, 'The mail cannot be recalled.'],
  ['m', 'An `AFTER_COMMIT` listener throws an exception. What about the order?', ['It is rolled back', 'It is stored twice', 'It hangs', 'It remains stored'], 3, 'The transaction is already completed; Spring logs the exception.'],
  ['m', 'A listener after the commit is to write a row. What does it need?', ['Nothing', 'A `@Transactional(propagation = REQUIRES_NEW)`', 'A `@Transactional(readOnly = true)`', 'A `@Lazy`'], 1, 'The old transaction is over; a new one must be committed.'],
  ['m', 'What can happen to an event if the process crashes directly after the commit?', ['It is delivered at the restart', 'It is in the log', 'It is lost', 'The order is rolled back'], 2, 'It was only in memory, unless a register or an outbox stores it.'],
  ['m', 'What does Spring Modulith store in the table `EVENT_PUBLICATION`?', ['One row per event and transactional listener', 'All log lines', 'Only failed events', 'The bean definitions'], 0, 'After success the row is marked as completed.'],
  ['m', 'Which annotations are combined in `@ApplicationModuleListener`?', ['`@Service` and `@Order`', '`@EventListener` and `@Lazy`', '`@Scheduled` and `@Async`', '`@Async`, `@Transactional(REQUIRES_NEW)`, `@TransactionalEventListener`'], 3, 'The recommended combination between modules.'],
  ['m', 'Which delivery guarantee does the repetition of incomplete events give?', ['Exactly once', 'At least once', 'At most once', 'None'], 1, 'Listeners must therefore tolerate duplicates.'],
  ['m', 'Which event name fits best?', ['`CreateOrder`', '`OrderManager`', '`OrderPlaced`', '`doOrder`'], 2, 'An event states a fact in the past; CreateOrder would be a command.'],
  ['m', 'Why should an event not contain a JPA entity?', ['It can change or be detached before the listener reads it', 'Records forbid entities', 'Entities are too large', 'Spring cannot find the type'], 0, 'Ids and values are immutable facts.'],
  ['m', 'Three servers run the application. Server A publishes a context event. Who receives it?', ['All three', 'A random one', 'Nobody', 'Only listeners in server A'], 3, 'Context events do not leave the JVM; use a broker for that.'],
  ['m', 'When is a direct method call better than an event?', ['When there are many receivers', 'When you need an answer', 'When the reaction may come later', 'When the dependency is to be turned around'], 1, 'An event has no result for the publisher.'],
  ['m', 'What does `ApplicationModules.of(App.class).verify()` check?', ['The database tables', 'The test coverage', 'Forbidden accesses and cycles between modules', 'The configuration properties'], 2, 'It reads the package structure and fails the test on violations.'],
  ['m', 'A test with `@Transactional` publishes an event; the AFTER_COMMIT listener never fires. Why?', ['The test transaction is rolled back at the end', 'Listeners are switched off in tests', 'Because of MockMvc', 'Events need a web context'], 0, 'There is no commit. Test it without a surrounding transaction.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;

record Ping(int n) { }
class L { @EventListener void on(Ping p) { System.out.print("got" + p.n() + " "); } }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) {
      System.out.print("a ");
      ctx.publishEvent(new Ping(1));
      System.out.println("b");
    }
  }
}`, ['a b got1', 'a got1 b', 'got1 a b', 'a b'], 1, 'Synchronous: publishEvent returns after the listener.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;

interface Event { }
record Paid(int cents) implements Event { }
record Refunded(int cents) implements Event { }
class L {
  @EventListener @Order(2) void paid(Paid p) { System.out.print("paid "); }
  @EventListener @Order(1) void any(Event e) { System.out.print("any "); }
}
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) {
      ctx.publishEvent(new Paid(5));
      ctx.publishEvent(new Refunded(5));
    }
  }
}`, ['any paid any', 'paid any any', 'any any', 'paid any'], 0, 'A listener for the interface receives both types.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;

record Order(int cents) { }
class L {
  @EventListener(condition = "#o.cents > 100") void big(Order o) { System.out.print("big" + o.cents() + " "); }
  @EventListener(condition = "#root.args[0].cents < 10") void small(Order o) { System.out.print("small" + o.cents() + " "); }
}
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) {
      for (int c : new int[] {5, 50, 500}) ctx.publishEvent(new Order(c));
    }
  }
}`, ['small5 big50 big500', 'small5', 'small5 big500', 'big500'], 2, 'Without a match nothing happens; 50 wakes nobody.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;

record A(int n) { }
record B(int n) { }
class L {
  @EventListener List<B> a(A a) { System.out.print("A" + a.n() + " "); return a.n() == 0 ? null : List.of(new B(1), new B(2)); }
  @EventListener void b(B b) { System.out.print("B" + b.n() + " "); }
}
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) { ctx.publishEvent(new A(1)); ctx.publishEvent(new A(0)); }
  }
}`, ['A1 A0', 'A1 B1 A0', 'A1 A0 B1 B2', 'A1 B1 B2 A0'], 3, 'A list is published element by element, null means no new event.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;

record E() { }
class L {
  @EventListener @Order(1) void a(E e) { System.out.print("a "); }
  @EventListener @Order(2) void b(E e) { System.out.print("b "); throw new IllegalStateException("stop"); }
  @EventListener @Order(3) void c(E e) { System.out.print("c "); }
}
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) {
      try { ctx.publishEvent(new E()); System.out.println("done"); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
  }
}`, ['a b c done', 'a b stop', 'a b c stop', 'a b done'], 1, 'The exception stops the remaining listeners and reaches the publisher.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.annotation.EnableTransactionManagement;

record E() { }
@EnableTransactionManagement
class L {
  @TransactionalEventListener void a(E e) { System.out.print("after "); }
  @EventListener void b(E e) { System.out.print("plain "); }
}
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) { ctx.publishEvent(new E()); System.out.println("end"); }
  }
}`, ['plain after end', 'after plain end', 'plain end after', 'plain end'], 3, 'No transaction, no commit, no call.', {lib: 'Spring Framework 7.1 + JDBC'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.datasource.*;
import org.springframework.transaction.event.*;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.support.TransactionTemplate;

record E(String n) { }
@EnableTransactionManagement
class L {
  @TransactionalEventListener void ok(E e) { System.out.print("commit-" + e.n() + " "); }
  @TransactionalEventListener(phase = TransactionPhase.AFTER_ROLLBACK) void no(E e) { System.out.print("rollback-" + e.n() + " "); }
}
public class Main {
  public static void main(String[] args) {
    var tx = new TransactionTemplate(new DataSourceTransactionManager(new DriverManagerDataSource("jdbc:h2:mem:q")));
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) {
      tx.executeWithoutResult(s -> { ctx.publishEvent(new E("a")); System.out.print("inside "); });
      tx.executeWithoutResult(s -> { ctx.publishEvent(new E("b")); s.setRollbackOnly(); });
    }
  }
}`, ['inside commit-a rollback-b', 'commit-a inside rollback-b', 'inside commit-a commit-b', 'inside commit-a'], 0, 'The listeners wait for the end of the transaction.', {lib: 'Spring Framework 7.1 + JDBC'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.event.TransactionalEventListener;

record E() { }
@Configuration @EnableTransactionManagement
class L {
  @TransactionalEventListener @Transactional public void store(E e) { }
}
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(L.class)) { System.out.println("started"); }
    catch (Exception e) {
      Throwable t = e;
      while (t.getCause() != null) t = t.getCause();
      System.out.println(t.getClass().getSimpleName() + " " + t.getMessage().contains("REQUIRES_NEW"));
    }
  }
}`, ['started', 'NullPointerException false', 'IllegalStateException true', 'BeanCreationException false'], 2, 'Since Spring 6.1 the harmful combination with REQUIRED is refused at start-up.', {lib: 'Spring Framework 7.1 + JDBC'}],
  ['o', `Map<Class<?>, List<Consumer<Object>>> bus = new HashMap<>();
var log = new ArrayList<String>();
bus.computeIfAbsent(String.class, k -> new ArrayList<>()).add(e -> log.add("s:" + e));
bus.computeIfAbsent(Object.class, k -> new ArrayList<>()).add(e -> log.add("o:" + e));
for (Object e : List.of("hi", 7))
  bus.getOrDefault(e.getClass(), List.of()).forEach(l -> l.accept(e));
System.out.println(log);`, ['[s:hi, o:hi, o:7]', '[s:hi]', '[s:hi, o:7]', '[o:hi, o:7]'], 1, 'This naive bus looks up only the exact class; Spring checks assignability.'],
  ['o', `var pending = new ArrayList<Runnable>();
var out = new ArrayList<String>();
Consumer<String> publish = e -> pending.add(() -> out.add("mail " + e));
out.add("insert a"); publish.accept("a");
out.add("commit"); pending.forEach(Runnable::run); pending.clear();
out.add("insert b"); publish.accept("b");
out.add("rollback"); pending.clear();
System.out.println(out);`, ['[insert a, mail a, commit, insert b, mail b, rollback]', '[insert a, commit, mail a, insert b, rollback, mail b]', '[insert a, commit, insert b, rollback]', '[insert a, commit, mail a, insert b, rollback]'], 3, 'That is the principle of AFTER_COMMIT: collected and thrown away on rollback.'],
  ['o', `var open = new TreeMap<Integer, String>();
var sent = new ArrayList<String>();
boolean[] up = {false};
int id = 0;
for (String e : List.of("a", "b")) open.put(++id, e);
Runnable deliver = () -> List.copyOf(open.entrySet()).forEach(x -> { if (up[0] || x.getValue().equals("a")) { sent.add(x.getValue()); open.remove(x.getKey()); } });
deliver.run();
up[0] = true;
deliver.run();
System.out.println(sent + " " + open.size());`, ['[a, b] 0', '[a, a, b] 0', '[a] 1', '[b] 0'], 0, 'Completed entries are gone, the open one is delivered in the second pass.'],
  ['o', `var sent = new ArrayList<String>();
var seen = new HashSet<Integer>();
for (var m : List.of(Map.entry(1, "a"), Map.entry(2, "b"), Map.entry(1, "a")))
  if (seen.add(m.getKey())) sent.add(m.getValue());
System.out.println(sent);`, ['[a, b, a]', '[b, a]', '[a, b]', '[a]'], 2, 'An idempotent receiver remembers the ids, since delivery is at least once.'],
  ['t', 'How do application events work in Spring, and what are they good for?', 'A bean publishes any object with ApplicationEventPublisher.publishEvent. The context looks for all methods with @EventListener whose parameter type matches and calls them one after the other. By default this is synchronous, on the same thread and in the same transaction; an exception of a listener reaches the publisher.\nThe benefit is the direction of dependency: the order service knows only its own event, while stock, invoice and statistics depend on this event. New reactions need no change in the order service, and its test needs no mocks for them. The price is a less visible flow. I name events in the past tense, make them immutable records and give them ids and values instead of entities.'],
  ['t', 'What is the difference between @EventListener and @TransactionalEventListener?', '@EventListener is called immediately when publishing, in the middle of the running transaction. Changes in the database belong to the same transaction; if the listener fails, everything is rolled back. That is right for parts of the operation, but wrong for external effects, because the transaction can still fail afterwards.\n@TransactionalEventListener is linked to the end of the transaction. In the default phase AFTER_COMMIT it runs only if the commit was successful, sees the data as others do and can no longer endanger the operation. There are also BEFORE_COMMIT, AFTER_ROLLBACK and AFTER_COMPLETION. Without an active transaction it is not called unless fallbackExecution is set. It does not guarantee delivery: a crash after the commit loses the event.'],
  ['t', 'You store an order and must send a confirmation mail. Compare the possibilities.', 'Sending within the transaction is wrong: if it is rolled back afterwards, the customer has a confirmation for an order that does not exist, and a slow mail server keeps the transaction open. Sending with @TransactionalEventListener after the commit is right in terms of order, ideally with @Async, so that the customer does not wait.\nWhat remains is the gap between commit and sending: with a crash or a failed mail server the mail is lost. If that is unacceptable, the intention is written in the same transaction, as a row in an outbox table or in the event register of Spring Modulith, and processed until it succeeds. Then the mail can be sent twice, so I use a unique key per order. I choose the level according to the value of the message.'],
  ['t', 'Why does writing to the database in an AFTER_COMMIT listener need REQUIRES_NEW?', 'The listener is called while the completed transaction is still being cleaned up. Its connection and, with JPA, its session are still bound to the thread. Code with the propagation REQUIRED would join this transaction, which has already been committed; there is no second commit, so the changes are lost without an exception. Since version 6.1 Spring refuses this combination when starting.\nWith REQUIRES_NEW a new transaction with its own connection is opened and committed. For a moment the thread holds two connections, which can exhaust a small pool under load. With @Async the listener runs on another thread; the old connection is then returned at once, and that is why the combination of all three annotations is recommended and available as @ApplicationModuleListener.'],
  ['t', 'What does Spring Modulith add to application events?', 'It closes the gap after the commit with an event publication registry. When an event is published in a transaction, a row is stored for each transactional listener in the same transaction. When the listener has finished successfully, the row is marked as completed. After a crash or an error it stays open and can be delivered again through IncompleteEventPublications, on request at each start.\nIn addition there is @ApplicationModuleListener for the recommended combination of annotations, @Externalized for forwarding to a broker, and a test support that starts individual modules and waits for events with Scenario. Independently of events, verify() checks the module boundaries. The guarantee is at least once, so listeners must tolerate repetition.'],
  ['t', 'Event, method call or message broker: how do you decide?', 'I use a method call if I need an answer or if the step is an indispensable part of the process: calculating the price, reserving the payment. The code then shows the flow, and errors come back directly. I use an application event if a fact concerns others who are not part of the task, or if I want to turn a dependency around.\nI need a broker as soon as the receiver lives in another process, must be able to be down for a while, or if several servers have to share the work. Context events never leave the JVM. The path between them is smooth: a modular monolith with events can hand over individual events to Kafka later, ideally through an outbox, without the order service noticing.'],
  ['t', 'What are the drawbacks of an event-driven style inside an application?', 'The flow is no longer visible in one place. Whoever reads place() does not see that stock and invoice are changed; one has to search for listeners of the type. With chains, where listeners publish further events, it becomes difficult to say when an operation is finished. The order is undefined without @Order, and whoever needs an order has perhaps hidden a process in listeners.\nAdded to this are surprises at run time: synchronous listeners can stop the publisher, transactional ones remain silent without a transaction, and asynchronous ones lose context and exceptions. So I use events between modules and calls within a module, document the published events of each module and test important listeners together with a real commit.'],
  ['t', 'How do you test events and transactional listeners?', 'That the service publishes the right event I check either with a mocked ApplicationEventPublisher in a unit test or with @RecordApplicationEvents and the ApplicationEvents object in a context test. The listener itself is an ordinary method, so I call it directly with an event and check the effect.\nThe interplay with the transaction needs care. A test method with @Transactional is rolled back, so AFTER_COMMIT listeners never run. I therefore leave the annotation away and clean up afterwards, or call TestTransaction.flagForCommit() and end(). For asynchronous listeners I wait with Awaitility for the result instead of sleeping. With Modulith, Scenario offers the same in a readable form: publish, then wait for a state change or a further event.'],
  ['t', 'What does at-least-once delivery mean for a listener?', 'The register or broker repeats an event until it learns of the success. If the listener has done its work and the process dies before the confirmation is stored, the event is delivered again. So duplicates are not an error but part of the contract; exactly once does not exist between two systems.\nThe listener must therefore be idempotent. The simplest way is a unique constraint: the invoice has the order number as a unique key, a second insert fails and is ignored. Or processed event ids are stored in the same transaction as the effect. For external systems one passes an idempotency key. Operations such as “set status to paid” are naturally idempotent, “add 10 points” is not and needs one of these measures.'],
  ['t', 'Which events does Spring itself publish, and for what are they used?', 'The context publishes ContextRefreshedEvent after starting, and ContextClosedEvent when closing. Boot adds a sequence for the start: ApplicationStartingEvent, ApplicationEnvironmentPreparedEvent, ApplicationStartedEvent and ApplicationReadyEvent, or ApplicationFailedEvent. Many modules publish more, for example Spring Security with AuthenticationSuccessEvent and failure events.\nThe most useful one is ApplicationReadyEvent: at this moment all beans and their proxies exist and the server accepts requests, so it is suited to warming up caches or starting a job. ContextRefreshedEvent can occur several times with several contexts. The very early events are published before the beans exist, so a listener for them must be registered through SpringApplication and not with @EventListener.'],
  ['c', 'A bus with types', 'Write class `Bus` with `<T> void on(Class<T> type, Consumer<? super T> listener)` and `int publish(Object event)`. An event reaches all listeners whose type is **assignable** (class, superclass, interface), in the order of registration. The result is the number of listeners called. A listener may register further listeners while an event is being delivered; they receive only later events.', `import java.util.*;
import java.util.function.Consumer;
class Bus {
  private final Map<Class<?>, Consumer<Object>> listeners = new LinkedHashMap<>();
  @SuppressWarnings("unchecked")
  <T> void on(Class<T> type, Consumer<? super T> l) { listeners.put(type, (Consumer<Object>) l); }
  int publish(Object event) {
    var l = listeners.get(event.getClass());
    if (l == null) return 0;
    l.accept(event);
    return 1;
  }
}`, `var b = new Bus(); var log = new ArrayList<String>();
b.on(Number.class, n -> log.add("num" + n));
b.on(Integer.class, n -> log.add("int" + (n + 1)));
b.on(Integer.class, n -> log.add("again"));
b.on(Comparable.class, n -> log.add("cmp"));
checkEq(4, b.publish(1), "all matching listeners");
checkEq(List.of("num1", "int2", "again", "cmp"), log, "order");
checkEq(1, b.publish("text"), "interface only");
checkEq(0, b.publish(new Object()), "nobody");
var c = new Bus(); int[] late = {0};
c.on(String.class, s -> c.on(String.class, x -> late[0]++));
checkEq(1, c.publish("a"), "no change during delivery");
checkEq(0, late[0], "new listener not called yet");
checkEq(2, c.publish("b"), "called for the next event");`, `import java.util.*;
import java.util.function.Consumer;
class Bus {
  private record Entry(Class<?> type, Consumer<Object> listener) { }
  private final List<Entry> entries = new ArrayList<>();
  @SuppressWarnings("unchecked")
  <T> void on(Class<T> type, Consumer<? super T> l) { entries.add(new Entry(type, (Consumer<Object>) (Consumer<?>) l)); }
  int publish(Object event) {
    int n = 0;
    for (Entry e : List.copyOf(entries))
      if (e.type().isInstance(event)) { e.listener().accept(event); n++; }
    return n;
  }
}`],
  ['c', 'After the commit', 'Write class `Tx` with `void run(Consumer<Tx> work)`, `void afterCommit(Runnable r)`, `void afterRollback(Runnable r)`. `run` executes `work`. On success all afterCommit actions run in order, on a `RuntimeException` the afterRollback actions, and then the exception is thrown on. An exception in one of these actions must **not** stop the others and does not reach the caller. Each `run` starts without old actions.', `import java.util.*;
import java.util.function.Consumer;
class Tx {
  private final List<Runnable> commit = new ArrayList<>(), rollback = new ArrayList<>();
  void afterCommit(Runnable r) { r.run(); }
  void afterRollback(Runnable r) { rollback.add(r); }
  void run(Consumer<Tx> work) { work.accept(this); commit.forEach(Runnable::run); }
}`, `var tx = new Tx(); var log = new ArrayList<String>();
tx.run(t -> { t.afterCommit(() -> log.add("mail")); t.afterRollback(() -> log.add("undo")); log.add("insert"); });
checkEq(List.of("insert", "mail"), log, "commit");
log.clear();
String got = "";
try { tx.run(t -> { t.afterCommit(() -> log.add("mail")); t.afterRollback(() -> log.add("undo")); throw new IllegalStateException("no"); }); } catch (IllegalStateException e) { got = e.getMessage(); }
checkEq("no", got, "exception passed on");
checkEq(List.of("undo"), log, "rollback");
log.clear();
tx.run(t -> { t.afterCommit(() -> { throw new RuntimeException("smtp"); }); t.afterCommit(() -> log.add("second")); });
checkEq(List.of("second"), log, "a failing action does not stop the others");
log.clear();
tx.run(t -> log.add("x"));
checkEq(List.of("x"), log, "no old actions");`, `import java.util.*;
import java.util.function.Consumer;
class Tx {
  private final List<Runnable> commit = new ArrayList<>(), rollback = new ArrayList<>();
  void afterCommit(Runnable r) { commit.add(r); }
  void afterRollback(Runnable r) { rollback.add(r); }
  void run(Consumer<Tx> work) {
    commit.clear(); rollback.clear();
    try { work.accept(this); }
    catch (RuntimeException e) { all(rollback); throw e; }
    all(commit);
  }
  private static void all(List<Runnable> actions) {
    for (Runnable r : List.copyOf(actions)) try { r.run(); } catch (RuntimeException e) { /* log it */ }
  }
}`],
  ['c', 'An outbox with repetition', 'Write class `Outbox` with `void add(String event)`, `int deliver(Predicate<String> sender)` and `List<String> open()`. `deliver` offers each open event **once per call**, in order. `true` = delivered, removed. `false` or a `RuntimeException` = stays open. After 3 failed attempts an event moves to `List<String> dead()` and is no longer offered. The result is the number of delivered events.', `import java.util.*;
import java.util.function.Predicate;
class Outbox {
  private final List<String> open = new ArrayList<>();
  void add(String e) { open.add(e); }
  int deliver(Predicate<String> sender) { int n = open.size(); open.forEach(sender::test); open.clear(); return n; }
  List<String> open() { return List.copyOf(open); }
  List<String> dead() { return List.of(); }
}`, `var o = new Outbox();
o.add("a"); o.add("bad"); o.add("c");
var seen = new ArrayList<String>();
Predicate<String> s = e -> { seen.add(e); if (e.equals("bad")) throw new IllegalStateException(); return true; };
checkEq(2, o.deliver(s), "two delivered");
checkEq(List.of("a", "bad", "c"), seen, "order, no stop after an error");
checkEq(List.of("bad"), o.open(), "stays open");
checkEq(0, o.deliver(e -> false), "false = failed");
checkEq(List.of(), o.dead(), "two attempts so far");
o.deliver(s);
checkEq(List.of(), o.open(), "gone after the third attempt");
checkEq(List.of("bad"), o.dead(), "dead letter");
checkEq(0, o.deliver(s), "not offered any more");`, `import java.util.*;
import java.util.function.Predicate;
class Outbox {
  private static class Item { final String event; int failures; Item(String e) { event = e; } }
  private final List<Item> open = new ArrayList<>();
  private final List<String> dead = new ArrayList<>();
  void add(String e) { open.add(new Item(e)); }
  int deliver(Predicate<String> sender) {
    int n = 0;
    for (var it = open.iterator(); it.hasNext(); ) {
      Item i = it.next();
      boolean ok;
      try { ok = sender.test(i.event); } catch (RuntimeException e) { ok = false; }
      if (ok) { it.remove(); n++; }
      else if (++i.failures == 3) { it.remove(); dead.add(i.event); }
    }
    return n;
  }
  List<String> open() { return open.stream().map(i -> i.event).toList(); }
  List<String> dead() { return List.copyOf(dead); }
}`],
],
'retry-resilience-spring': [
  ['m', 'Which two conditions must hold before a call may be repeated?', ['It is fast and small', 'It uses HTTP and JSON', 'The error is transient and the repetition harmless', 'It is asynchronous and void'], 2, 'Short-lived error and idempotent operation.'],
  ['m', 'Which annotation switches on `@Retryable` of Spring Framework 7?', ['`@EnableResilientMethods`', '`@EnableRetry`', '`@EnableAsync`', '`@EnableRetryable`'], 0, '@EnableRetry belongs to the older project Spring Retry.'],
  ['m', '`@Retryable(maxRetries = 2)` and every call fails. How many calls take place?', ['2', '4', '1', '3'], 3, 'One initial call plus two repetitions.'],
  ['m', 'And with `maxAttempts = 3` in Spring Retry?', ['4', '3', '2', '6'], 1, 'There the first call is included in the count.'],
  ['m', 'What does the caller get when all attempts of a `@Retryable` method have failed (Spring 7)?', ['The last original exception', 'A RetryException', 'null', 'A TimeoutException'], 0, 'RetryException is thrown only by RetryTemplate.execute.'],
  ['m', 'What does exponential backoff mean?', ['The number of attempts grows', 'The timeout shrinks', 'The pauses grow by a factor', 'The number of threads doubles'], 2, 'For example 100, 200, 400, 800 ms.'],
  ['m', 'What does jitter prevent?', ['Memory leaks', 'Double payments', 'Deadlocks in Java', 'That many clients come back at the same moment'], 3, 'A random share spreads the calls.'],
  ['m', 'After a timeout of a POST for a payment, what do you know?', ['The payment failed', 'Nothing certain, it may have been carried out', 'The payment succeeded', 'The server is down'], 1, 'Perhaps only the answer was lost.'],
  ['m', 'What makes repeating a payment safe?', ['An idempotency key that stays the same', 'A longer pause', 'A second thread', 'HTTPS'], 0, 'The provider recognises the repetition by the key.'],
  ['m', 'Which HTTP status is worth a repetition?', ['400', '404', '503', '422'], 2, '503 = temporarily not available.'],
  ['m', 'In which order should `@Retryable` and `@Transactional` work?', ['Transaction outside, retry inside', 'It does not matter', 'Both in one interceptor', 'Retry outside, transaction inside'], 3, 'Each attempt needs a fresh transaction.'],
  ['m', 'What happens if a `@Retryable` method is called within an already open transaction and fails with a rollback?', ['Each attempt gets a new transaction', 'All attempts share the outer transaction, which is already marked for rollback', 'Spring opens a savepoint', 'The retry is skipped'], 1, 'The repetition may even succeed, and the commit still fails.'],
  ['m', 'What does `@ConcurrencyLimit(2)` do with the third simultaneous call by default?', ['It waits', 'It throws an exception', 'It runs in the caller', 'It is discarded'], 0, 'The default policy is BLOCK; REJECT throws an InvocationRejectedException.'],
  ['m', 'Why is `@ConcurrencyLimit` especially interesting with virtual threads?', ['Virtual threads need locks', 'It makes them faster', 'There is no pool any more that limits parallel calls', 'It creates platform threads'], 2, 'Formerly the pool size was the hidden limit.'],
  ['m', 'Four layers repeat a call three times each. How many calls reach the lowest service in the worst case?', ['12', '64', '81', '256'], 3, '4 × 4 × 4 × 4, since each layer makes 4 calls.'],
  ['m', 'What does a circuit breaker do in the open state?', ['It repeats faster', 'It lets calls fail immediately', 'It queues calls', 'It restarts the service'], 1, 'This relieves the service and the waiting threads.'],
  ['m', 'Does Spring Framework 7 contain a circuit breaker?', ['No, use Resilience4j for example', 'Yes, `@CircuitBreaker`', 'Only in Boot', 'Only for WebFlux'], 0, 'The core offers retry and concurrency limits.'],
  ['m', 'What is a retry budget?', ['The cost of a call', 'The memory for retries', 'An upper limit for the share of additional calls', 'The number of exceptions'], 2, 'For example at most 10 % additional load, however much fails.'],
  ['m', 'A `@Retryable` method returns a `CompletableFuture` that fails later. What happens in Spring 7.1?', ['It is repeated three times', 'The application stops', 'The future is replaced by null', 'There is no repetition, the caller gets the failed future'], 3, 'The method itself has returned normally.'],
  ['m', 'Which measure must be in place before all the others?', ['A fallback', 'A timeout', 'A dashboard', 'Jitter'], 1, 'Without a timeout a hanging call never becomes an error that could be handled.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.resilience.annotation.*;

class S {
  private int n;
  @Retryable(maxRetries = 2, delay = 1) public String get() { System.out.print("call "); if (++n < 5) throw new IllegalStateException("n" + n); return "ok"; }
}
@Configuration @EnableResilientMethods @Import(S.class) class Config { }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      try { System.out.println(ctx.getBean(S.class).get()); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
  }
}`, ['call call n2', 'call call call ok', 'call call call n3', 'call call call call call ok'], 2, '1 + 2 calls, then the last exception.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.resilience.annotation.*;

class S {
  @Retryable(excludes = IllegalArgumentException.class, maxRetries = 1, delay = 1)
  public void go(RuntimeException e) { System.out.print("x"); throw e; }
}
@Configuration @EnableResilientMethods @Import(S.class) class Config { }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      for (var e : new RuntimeException[] {new IllegalArgumentException(), new NumberFormatException(), new IllegalStateException()})
        try { ctx.getBean(S.class).go(e); } catch (RuntimeException r) { System.out.print(" "); }
    }
  }
}`, ['x x xx', 'x xx xx', 'xx xx xx', 'x x x'], 0, 'NumberFormatException is a subclass of IllegalArgumentException and is excluded too.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;

import org.springframework.resilience.annotation.*;
class S {
  private int n;
  @Retryable(delay = 1) public String get() { if (++n < 3) throw new IllegalStateException("n" + n); return "ok" + n; }
}
@Configuration @Import(S.class) class Config { }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      try { System.out.println(ctx.getBean(S.class).get()); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
  }
}`, ['ok3', 'n3', 'An exception at start-up', 'n1'], 3, 'Without @EnableResilientMethods the annotation has no effect.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.time.Duration;
import org.springframework.core.retry.*;

public class Main {
  static int n;
  public static void main(String[] args) {
    var t = new RetryTemplate(RetryPolicy.builder().maxRetries(2).delay(Duration.ofMillis(1)).build());
    try { t.execute(() -> { throw new IllegalStateException("e" + ++n); }); }
    catch (RetryException e) { System.out.println(e.getCause().getMessage() + " " + e.getSuppressed().length + " " + n); }
  }
}`, ['e1 2 3', 'e3 2 3', 'e3 0 3', 'e2 1 2'], 1, 'The cause is the last error, the earlier ones are suppressed exceptions.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.util.backoff.*;

public class Main {
  public static void main(String[] args) {
    var b = new ExponentialBackOff(50, 3);
    b.setMaxInterval(400);
    b.setMaxAttempts(5);
    var e = b.start();
    for (long w; (w = e.nextBackOff()) != BackOffExecution.STOP; ) System.out.print(w + " ");
  }
}`, ['50 100 150 200 250', '50 150 450 1350 4050', '50 150 400 400 400', '50 150 400'], 2, '50, 150, 450 is capped to 400; after five values it stops.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.resilience.annotation.*;

class S {
  private int depth, most;
  @ConcurrencyLimit(1) public int one() { return Math.max(most, ++depth); }
  @ConcurrencyLimit(limit = 0 + 1, policy = ConcurrencyLimit.ThrottlePolicy.REJECT) public String two(Runnable inner) { inner.run(); return "done"; }
}
@Configuration @EnableResilientMethods @Import(S.class) class Config { }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      S s = ctx.getBean(S.class);
      System.out.println(s.two(() -> { try { s.two(() -> { }); } catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName()); } }));
    }
  }
}`, ['InvocationRejectedException\ndone', 'done', 'IllegalStateException\ndone', 'done\ndone'], 0, 'The nested call through the proxy needs a second permit; the limit is not reentrant.', {lib: 'Spring Framework 7.1'}],
  ['o', `long base = 100, cap = 1000, total = 0;
var waits = new ArrayList<Long>();
for (int retry = 0; retry < 5; retry++) {
  long w = Math.min(cap, base << retry);
  waits.add(w);
  total += w;
}
System.out.println(waits + " " + total);`, ['[100, 200, 300, 400, 500] 1500', '[100, 200, 400, 800, 1600] 3100', '[200, 400, 800, 1000, 1000] 3400', '[100, 200, 400, 800, 1000] 2500'], 3, 'Doubling with a cap; add the timeouts to get the real waiting time.'],
  ['o', `int[] calls = {0};
Supplier<String> service = () -> { calls[0]++; throw new IllegalStateException("down"); };
UnaryOperator<Supplier<String>> retry = s -> () -> {
  for (int i = 0; ; i++) try { return s.get(); } catch (IllegalStateException e) { if (i == 2) throw e; }
};
Supplier<String> gateway = retry.apply(retry.apply(retry.apply(service)));
try { gateway.get(); } catch (IllegalStateException e) { System.out.println(calls[0]); }`, ['9', '27', '3', '8'], 1, 'Three calls per layer, three layers: 3 × 3 × 3.'],
  ['o', `int failures = 0;
boolean open = false;
var out = new ArrayList<String>();
for (String r : List.of("ok", "bad", "bad", "bad", "ok", "ok")) {
  if (open) { out.add("skip"); continue; }
  if (r.equals("ok")) { failures = 0; out.add("ok"); }
  else { out.add("bad"); if (++failures == 3) open = true; }
}
System.out.println(out);`, ['[ok, bad, bad, bad, ok, ok]', '[ok, bad, bad, skip, skip, skip]', '[ok, bad, bad, bad, skip, skip]', '[ok, skip, skip, skip, ok, ok]'], 2, 'After three failures in a row the breaker is open and nothing is called.'],
  ['o', `var charged = new ArrayList<Integer>();
var seen = new HashMap<String, String>();
BiFunction<String, Integer, String> pay = (key, cents) -> seen.computeIfAbsent(key, k -> { charged.add(cents); return "r" + charged.size(); });
String a = pay.apply("k1", 100);
String b = pay.apply("k1", 100);
String c = pay.apply("k2", 100);
System.out.println(a + b + c + " " + charged);`, ['r1r1r2 [100, 100]', 'r1r2r3 [100, 100, 100]', 'r1r1r1 [100]', 'r1r1r2 [100]'], 0, 'The same key returns the stored receipt; a new key is a new payment.'],
  ['o', `import java.util.concurrent.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var s = new Semaphore(2);
    System.out.print(s.tryAcquire() + " " + s.tryAcquire() + " " + s.tryAcquire() + " ");
    s.release();
    System.out.println(s.tryAcquire() + " " + s.availablePermits());
  }
}`, ['true true true true 0', 'true true false false 1', 'true false false true 1', 'true true false true 0'], 3, 'A semaphore is the building block of a concurrency limit with rejection.'],
  ['o', `import org.springframework.core.retry.*;
import java.time.Duration;

public class Main {
  static int n;
  public static void main(String[] args) throws Exception {
    var t = new RetryTemplate(RetryPolicy.builder().maxRetries(5).delay(Duration.ofMillis(1))
        .predicate(e -> e.getMessage().startsWith("503")).build());
    String[] answers = {"503 busy", "503 busy", "404 none", "200"};
    try { System.out.println(t.execute(() -> { String a = answers[n++]; if (!a.equals("200")) throw new IllegalStateException(a); return a; })); }
    catch (RetryException e) { System.out.println(e.getCause().getMessage() + " " + n); }
  }
}`, ['200 4', '404 none 3', '503 busy 1', '404 none 6'], 1, 'The 503 answers are repeated, the 404 ends the attempt immediately.', {lib: 'Spring Framework 7.1'}],
  ['t', 'When do you repeat a failed call, and when not?', 'I repeat if the error is probably short-lived and the repetition harmless. Transient errors are timeouts, broken connections, 503, 429 and database deadlocks. Permanent errors such as 400, 401, 404, a violated constraint or a refused card yield the same result again and only cost time.\nHarmless means idempotent: reading, PUT and DELETE may be repeated, a POST only with an idempotency key, because after a timeout it is unknown whether the server has done the work. In addition the time must suffice: the sum of all timeouts and pauses has to fit into what the caller waits. And only one layer should repeat, otherwise the attempts multiply. If one of the conditions is missing, I report the error quickly.'],
  ['t', 'What are exponential backoff and jitter, and why does one need both?', 'With exponential backoff the pause grows by a factor after each failure, for instance 100, 200, 400 milliseconds up to a maximum. A short disturbance is thus bridged quickly, while a longer one is not bombarded. It reduces the load that a single client produces.\nHowever, it does not help against synchronisation: if a service fails, all clients get the error at the same time, wait equally long and return simultaneously. The wave repeats at every step. Jitter mixes in chance, either as a deviation around the calculated value or as full jitter between zero and this value. This distributes the calls evenly. In the Spring annotation there are the attributes delay, multiplier, maxDelay and jitter; the default for jitter is zero.'],
  ['t', 'Compare @Retryable of Spring Framework 7 with Spring Retry.', 'Since version 7 the framework itself contains @Retryable in org.springframework.resilience.annotation, switched on with @EnableResilientMethods, and RetryTemplate in org.springframework.core.retry. No further dependency is necessary. maxRetries counts only the repetitions, so 3 means up to four calls, and in the end the last original exception is thrown.\nThe older project Spring Retry has the same annotation name in another package, @EnableRetry, maxAttempts including the first call, and @Recover methods as a fallback. It also offers a circuit breaker, but is no longer being developed with priority. When migrating I check the imports, the numbers and what happened in the @Recover methods. For circuit breakers I use Resilience4j in both cases.'],
  ['t', 'How do retry and transactions work together?', 'After an exception such as a deadlock the transaction is finished: the database has rolled it back or Spring has marked it for rollback. A repetition within the same transaction cannot succeed. Therefore the retry must enclose the transaction, so that each attempt begins with a new one and reads the current data. Spring places the proxy for @Retryable outside of the existing advice, so both annotations on one method work correctly.\nIt becomes wrong if the caller has already opened a transaction. Then all attempts join it, and at the end the commit fails with UnexpectedRollbackException. So I repeat at the outermost place, for example in the service that is called by the controller. External effects such as mails must not happen within the attempts, otherwise they are repeated as well.'],
  ['t', 'What is a retry storm and how do you prevent it?', 'If a service gets slow, the callers run into timeouts and repeat. The number of calls rises exactly when the capacity falls, so the service becomes even slower. If several layers repeat, the factors multiply: four calls on each of four levels are 256. Even after the original cause has disappeared, the additional load keeps the service down.\nCountermeasures: only one layer repeats, preferably the one directly next to the service. Backoff with jitter spreads the calls. A retry budget limits the share of repetitions, for example to 10 percent of all calls. A circuit breaker stops the attempts during long failures. And the service itself rejects early with 429 or 503 and Retry-After instead of letting everybody wait. All of this is observed through a metric for repetitions.'],
  ['t', 'Explain the circuit breaker and its states.', 'In the closed state all calls go through, and the results are counted in a sliding window. If the error rate exceeds a threshold, for example 50 percent of 20 calls, it opens. Now each call fails immediately without reaching the service. This frees the threads of the caller, which would otherwise hang in timeouts, and gives the service time to recover.\nAfter a waiting time it becomes half-open and lets a few trial calls through. If they succeed, it closes, otherwise it opens again. It complements retry: this one is for failures of seconds, the breaker for minutes. An open breaker should not be repeated. For the user a fallback is important, such as the last known value. In Java one takes Resilience4j, in Spring often via Spring Cloud Circuit Breaker.'],
  ['t', 'What is @ConcurrencyLimit good for, and how does it differ from a thread pool and a rate limit?', 'It limits how many calls are inside a method simultaneously. Further ones wait or, with the policy REJECT, get an exception. This protects a resource that cannot take more, such as a partner system with ten connections. It has become important through virtual threads, because the pool size, which used to be the accidental limit, no longer exists.\nA thread pool additionally determines on which thread the work runs and has a queue; the annotation leaves the call on the thread of the caller. A rate limit counts calls per time span, for example 100 per second, regardless of how long they take. The annotation works per process, so with several servers I divide the limit or use a central mechanism.'],
  ['t', 'A payment call ends with a timeout. What does your code do?', 'First I accept that the state is unknown: the payment may have been carried out, and only the answer was lost. So I neither report a failure nor simply repeat. If the provider supports idempotency keys, I generate the key before the first attempt, store it with the order and send it with every repetition. Then two or three attempts with backoff are safe.\nIf the answer is still missing, I save the payment as “unclear” and tell the customer that it is being checked. A job asks the provider for the status with our reference and completes or cancels the order. Webhooks of the provider lead to the same place. Without idempotency support I ask for the status before each repetition. Everything is logged with the key, so that support can follow it.'],
  ['t', 'When do you prefer RetryTemplate to @Retryable?', 'The annotation is short and suited to whole methods of a bean that consist of exactly the risky call. It needs the proxy, so it does not work for private methods or calls via this, and everything in the method is repeated.\nWith RetryTemplate I repeat precisely the one line that can fail, while preparation and evaluation remain outside. It works anywhere, also in classes that are not beans, and is easy to test, because I pass it in with a policy without pauses. The policy accepts a predicate, for example for the status code within an exception. A listener provides metrics. At the end execute throws a checked RetryException, which forces the caller to think about the failure; invoke throws the original one.'],
  ['t', 'How do you test retry behaviour?', 'I test two things: the rule and the wiring. For the rule a fake client is enough that fails twice and then answers; I check the result and the number of calls, and in a second test that a permanent error leads to exactly one call. The pauses are configurable and set to a millisecond or zero in the test, so that nothing waits.\nFor the wiring I need a Spring context, because the annotation only works through the proxy. With WireMock I can go further: a scenario answers 503, 503, 200, or delays the response beyond the timeout. Then the test also covers whether the client translates errors into the expected exceptions at all. A load test finally shows how the system behaves when the partner really stands still; this is where missing timeouts come to light.'],
  ['c', 'Repeat with a rule', 'Write class `Retry` with `static <T> T call(Callable<T> work, int maxRetries, Predicate<Exception> retryable, LongConsumer sleep, long delay) throws Exception`. After an error that satisfies `retryable`, `sleep` is called with the pause and the work is repeated, at most `maxRetries` times. The pause starts with `delay` and doubles. Other errors are thrown at once. At the end the **last** exception is thrown, with the earlier ones as suppressed.', `import java.util.concurrent.Callable;
import java.util.function.*;
class Retry {
  static <T> T call(Callable<T> work, int maxRetries, Predicate<Exception> retryable, LongConsumer sleep, long delay) throws Exception {
    for (int i = 1; i < maxRetries; i++)
      try { return work.call(); } catch (Exception e) { sleep.accept(delay); }
    return work.call();
  }
}`, `var waits = new ArrayList<Long>(); int[] n = {0};
checkEq("ok3", Retry.call(() -> { if (++n[0] < 3) throw new IllegalStateException("e" + n[0]); return "ok" + n[0]; }, 3, e -> true, waits::add, 100), "third call works");
checkEq(List.of(100L, 200L), waits, "pauses");
n[0] = 0; waits.clear(); Exception got = null;
try { Retry.call(() -> { throw new IllegalStateException("e" + ++n[0]); }, 3, e -> true, waits::add, 10); } catch (Exception e) { got = e; }
checkEq(4, n[0], "1 + 3 calls");
checkEq("e4", got.getMessage(), "last exception");
checkEq(3, got.getSuppressed().length, "earlier ones are suppressed");
checkEq(List.of(10L, 20L, 40L), waits, "no pause after the last failure");
n[0] = 0;
try { Retry.call(() -> { n[0]++; throw new IllegalArgumentException(); }, 5, e -> e instanceof IllegalStateException, w -> { }, 1); } catch (IllegalArgumentException e) { n[0] += 100; }
checkEq(101, n[0], "not retryable: one call");`, `import java.util.*;
import java.util.concurrent.Callable;
import java.util.function.*;
class Retry {
  static <T> T call(Callable<T> work, int maxRetries, Predicate<Exception> retryable, LongConsumer sleep, long delay) throws Exception {
    var earlier = new ArrayList<Exception>();
    for (int retry = 0; ; retry++) {
      try { return work.call(); }
      catch (Exception e) {
        if (retry == maxRetries || !retryable.test(e)) {
          for (Exception x : earlier) if (x != e) e.addSuppressed(x);
          throw e;
        }
        earlier.add(e);
        sleep.accept(delay << retry);
      }
    }
  }
}`],
  ['c', 'A circuit breaker', 'Write class `Breaker` with constructor `Breaker(int failures, long openFor, LongSupplier clock)` and `<T> T call(Supplier<T> work, Supplier<T> fallback)`. After `failures` errors **in a row** it is open for `openFor`; then `work` is not called and the fallback is returned. Afterwards one trial call: success closes it (counter 0), an error opens it again at once. Every error of `work` also returns the fallback.', `import java.util.function.*;
class Breaker {
  private final int failures; private int count;
  Breaker(int failures, long openFor, LongSupplier clock) { this.failures = failures; }
  <T> T call(Supplier<T> work, Supplier<T> fallback) {
    if (count >= failures) return fallback.get();
    try { return work.get(); } catch (RuntimeException e) { count++; return fallback.get(); }
  }
}`, `long[] now = {0}; int[] calls = {0};
var b = new Breaker(2, 100, () -> now[0]);
Supplier<String> bad = () -> { calls[0]++; throw new IllegalStateException(); }, good = () -> { calls[0]++; return "ok"; }, fb = () -> "fb";
checkEq("fb", b.call(bad, fb), "error 1");
checkEq("ok", b.call(good, fb), "success resets the counter");
b.call(bad, fb); checkEq("ok", b.call(good, fb), "one error does not open it");
b.call(bad, fb); b.call(bad, fb);
int before = calls[0];
checkEq("fb", b.call(good, fb), "open");
checkEq(before, calls[0], "not called while open");
now[0] = 100;
checkEq("fb", b.call(bad, fb), "trial call fails");
checkEq(before + 1, calls[0], "exactly one trial");
now[0] = 199;
checkEq("fb", b.call(good, fb), "open again");
now[0] = 200;
checkEq("ok", b.call(good, fb), "trial works");
b.call(bad, fb);
checkEq("ok", b.call(good, fb), "closed with counter 0");`, `import java.util.function.*;
class Breaker {
  private final int failures; private final long openFor; private final LongSupplier clock;
  private int count; private long openUntil; private boolean open;
  Breaker(int failures, long openFor, LongSupplier clock) { this.failures = failures; this.openFor = openFor; this.clock = clock; }
  <T> T call(Supplier<T> work, Supplier<T> fallback) {
    if (open && clock.getAsLong() < openUntil) return fallback.get();
    try {
      T r = work.get();
      count = 0; open = false;
      return r;
    } catch (RuntimeException e) {
      if (open || ++count >= failures) { open = true; openUntil = clock.getAsLong() + openFor; }
      return fallback.get();
    }
  }
}`],
  ['c', 'A retry budget', 'Write class `Budget` with constructor `Budget(double ratio, int reserve)`. The account starts with `reserve` tokens, which is also the maximum. `void request()` pays in `ratio`. `boolean tryRetry()` withdraws one token if at least 1 is there (`true`), otherwise it changes nothing (`false`). Avoid rounding errors: ten payments of 0.1 must add up to a whole token.', `class Budget {
  private double tokens; private final double ratio;
  Budget(double ratio, int reserve) { this.ratio = ratio; }
  void request() { tokens += ratio; }
  boolean tryRetry() { tokens--; return tokens >= 0; }
}`, `var b = new Budget(0.1, 2);
check(b.tryRetry(), "reserve 1"); check(b.tryRetry(), "reserve 2"); check(!b.tryRetry(), "empty");
for (int i = 0; i < 9; i++) b.request();
check(!b.tryRetry(), "0.9 is not enough");
b.request();
check(b.tryRetry(), "ten times 0.1 is one token");
check(!b.tryRetry(), "used up");
for (int i = 0; i < 1000; i++) b.request();
int n = 0; while (b.tryRetry()) n++;
checkEq(2, n, "never more than the reserve");`, `class Budget {
  private static final long ONE = 1_000_000;
  private long tokens; private final long ratio, max;
  Budget(double ratio, int reserve) { this.ratio = Math.round(ratio * ONE); max = reserve * ONE; tokens = max; }
  void request() { tokens = Math.min(max, tokens + ratio); }
  boolean tryRetry() {
    if (tokens < ONE) return false;
    tokens -= ONE;
    return true;
  }
}`],
],
};
