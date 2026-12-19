export default {
'ioc-di': [
  ['m', 'What does inversion of control mean?', ['The caller controls the framework', 'The framework calls your code and creates your objects', 'Methods are called in reverse order', 'Subclasses control superclasses'], 1, '“Don’t call us, we’ll call you.”'],
  ['m', 'What is a bean?', ['Any Java object', 'A class with getters and setters', 'An object created and managed by the Spring container', 'An entity'], 2, 'What matters is the management and not the form.'],
  ['m', 'Which is **not** an advantage of constructor injection?', ['It allows cyclic dependencies', 'Fields can be final', 'The class can be tested without Spring', 'Dependencies are visible in the signature'], 0, 'On the contrary: it uncovers cycles at start-up.'],
  ['m', 'What is the value of an `@Autowired` field within the constructor of the same class?', ['The finished bean', 'A proxy', 'An empty Optional', 'null'], 3, 'Fields are only filled after the constructor.'],
  ['m', 'By which criterion does Spring primarily look for a dependency?', ['The name of the class', 'The type', 'The package', 'The order of registration'], 1, 'The name only helps if several fit.'],
  ['m', 'How many objects does Spring create by default for one bean definition?', ['One per injection point', 'One per request', 'One per container', 'One per thread'], 2, 'Singleton scope.'],
  ['m', 'What is the drawback of the service locator compared with DI?', ['The dependency is hidden within the code', 'It is slower', 'It needs annotations', 'It only works with interfaces'], 0, 'The signature does not show what the class needs.'],
  ['m', 'A constructor has nine parameters. What does this suggest?', ['Use field injection', 'Use a Map', 'Spring cannot do this', 'The class probably has too many responsibilities'], 3, 'The ugliness is a useful signal.'],
  ['m', 'Which object should be a Spring bean?', ['Order (entity)', 'PaymentClient', 'OrderDto', 'Money'], 1, 'It has behaviour, configuration and is shared.'],
  ['m', 'Why can Spring add transactions to a service without changing your class?', ['It changes the source code', 'Java has a keyword for it', 'The container hands out a proxy instead of the object', 'Every class inherits from a Spring class'], 2, 'Whoever creates the object can also wrap it.'],
  ['m', 'Which dependency is hidden in `Instant.now()`?', ['The current time; better an injected Clock', 'The database', 'The time zone file', 'None'], 0, 'With Clock.fixed the test becomes repeatable.'],
  ['m', 'When is setter injection reasonable?', ['Always', 'For final fields', 'Never', 'For optional dependencies with a default'], 3, 'Required ones belong in the constructor.'],
  ['m', 'What does Dagger do differently from Spring?', ['It has no constructors', 'It generates the wiring at compile time', 'It only works on servers', 'It needs XML'], 1, 'Errors show when compiling, and no reflection is needed.'],
  ['m', 'What is the smallest form of dependency injection?', ['@Autowired', 'An XML file', 'A constructor parameter', 'A proxy'], 2, 'No framework is necessary.'],
  ['m', 'Where is a direct call of `context.getBean(…)` acceptable?', ['In main, tests and framework code', 'In every service', 'In entities', 'In controllers'], 0, 'In business code it is a service locator.'],
  ['m', 'Which principle from SOLID does an interface such as `Payment` between service and implementation express?', ['Single responsibility', 'Liskov substitution', 'Open/closed only', 'Dependency inversion'], 3, 'Both depend on the abstraction.'],
  ['m', 'In which order does Spring create A(B b), B(C c) and C?', ['A, B, C', 'C, B, A', 'Alphabetically', 'In order of registration'], 1, 'Dependencies first, found by recursion.'],
  ['m', 'A class has two constructors, none is annotated, and one has no parameters. Which one does Spring use?', ['The longest one', 'An exception', 'The one without parameters', 'Both'], 2, 'Without @Autowired the default constructor is used; without one there would be an error.'],
  ['m', 'What is a good reason for an interface above a service?', ['A real boundary with several implementations, for instance payment providers', 'Every class needs one', 'Spring requires it', 'Mockito requires it'], 0, 'Spring and Mockito handle classes as well.'],
  ['m', 'Why does the test with `new OrderService(fake)` run so much faster than a `@SpringBootTest`?', ['Fakes are native code', 'JUnit skips it', 'It has no assertions', 'No container has to be started'], 3, 'Milliseconds instead of seconds.'],
  ['o', `interface Pay { String p(); }
class Orders {
  private final Pay pay;
  Orders(Pay pay) { this.pay = pay; }
  String place() { return "by " + pay.p(); }
}
public class Main {
  public static void main(String[] args) {
    System.out.println(new Orders(() -> "card").place() + " " + new Orders(() -> "cash").place());
  }
}`, ['by card by card', 'by card by cash', 'card cash', 'A compile error'], 1, 'The same class, two dependencies, without any change.'],
  ['o', `class Service {
  private String url;
  private final String info;
  Service() { info = "url=" + url; }
  void inject(String u) { url = u; }           // what Spring does with an @Autowired field
  String info() { return info; }
}
public class Main {
  public static void main(String[] args) {
    Service s = new Service(); s.inject("x"); System.out.println(s.info());
  }
}`, ['url=x', 'url=', 'url=null', 'NullPointerException'], 2, 'The constructor has run before the field is filled.'],
  ['o', `import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
@Component class C { C() { System.out.print("C "); } }
@Component class B { B(C c) { System.out.print("B "); } }
@Component class A { A(B b, C c) { System.out.print("A "); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, C.class).close(); }
}`, ['C B A ', 'A B C ', 'C B C A ', 'B C A '], 0, 'Dependencies first, and C only once since it is a singleton.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
@Component class Dep {}
@Component class S {
  @Autowired Dep dep;
  final boolean inConstructor;
  S() { inConstructor = dep != null; }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(S.class, Dep.class)) {
      S s = c.getBean(S.class);
      System.out.println(s.inConstructor + " " + (s.dep != null));
    }
  }
}`, ['true true', 'false false', 'true false', 'false true'], 3, 'Field injection happens after the constructor.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
@Component class Dep {}
@Component class S {
  @Autowired Dep dep;
}
public class Main {
  public static void main(String[] args) {
    System.out.println(new S().dep);
  }
}`, ['Dep@1b2c3d', 'null', 'A NoSuchBeanDefinitionException', 'A compile error'], 1, 'An object created with new is unknown to Spring; nobody fills it.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
@Component class M {
  M() { System.out.println("no-arg"); }
  M(N n) { System.out.println("with N"); }
}
@Component class N {}
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(M.class, N.class).close(); }
}`, ['with N', 'no-arg\nwith N', 'no-arg', 'An exception: two constructors'], 2, 'With several constructors and no @Autowired the default constructor is chosen.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
class Registry {
  static final Map<Class<?>, Object> M = new HashMap<>();
  static <T> T get(Class<T> t) { return t.cast(Objects.requireNonNull(M.get(t), t.getSimpleName() + " missing")); }
}
class Orders { String place() { return Registry.get(String.class).toUpperCase(); } }
public class Main {
  public static void main(String[] args) {
    Orders o = new Orders();                  // works, looks harmless
    try { System.out.println(o.place()); } catch (NullPointerException e) { System.out.println(e.getMessage()); }
  }
}`, ['null', 'STRING', 'Orders missing', 'String missing'], 3, 'The service locator: the missing dependency shows only at the call.'],
  ['o', `import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
@Component class P {}
@Component class X { final P p; X(P p) { this.p = p; } }
@Component class Y { final P p; Y(P p) { this.p = p; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(X.class, Y.class, P.class)) {
      System.out.println((c.getBean(X.class).p == c.getBean(Y.class).p) + " " + (c.getBean(P.class) == new P()));
    }
  }
}`, ['true false', 'true true', 'false false', 'false true'], 0, 'Both share the singleton; new makes another object outside the container.', { lib: 'Spring Framework 7.1' }],
  ['o', `class A { final B b; A(B b) { this.b = b; } }
class B { final String url; B(String url) { this.url = url; } }
public class Main {
  public static void main(String[] args) throws Exception {
    Class<?> c = A.class.getDeclaredConstructors()[0].getParameterTypes()[0];
    System.out.println(c.getSimpleName() + " " + c.getDeclaredConstructors()[0].getParameterCount());
  }
}`, ['A 1', 'B 1', 'String 1', 'B 0'], 1, 'This is how the container finds out what it must create first.'],
  ['o', `import java.time.*;
class Discount {
  private final Clock clock;
  Discount(Clock clock) { this.clock = clock; }
  int percent() { return LocalDate.now(clock).getDayOfWeek() == DayOfWeek.FRIDAY ? 20 : 0; }
}
public class Main {
  static Clock day(String d) { return Clock.fixed(LocalDate.parse(d).atStartOfDay(ZoneOffset.UTC).toInstant(), ZoneOffset.UTC); }
  public static void main(String[] args) {
    System.out.println(new Discount(day("2026-12-18")).percent() + " " + new Discount(day("2026-12-19")).percent());
  }
}`, ['0 20', '20 20', '20 0', '0 0'], 2, '18 December 2026 is a Friday. With an injected clock each day can be tested.'],
  ['o', `import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.*;
interface Pay {}
@Component class Orders { Orders(Pay p) {} }
public class Main {
  public static void main(String[] args) {
    try { new AnnotationConfigApplicationContext(Orders.class); }
    catch (UnsatisfiedDependencyException e) { System.out.println(e.getCause().getClass().getSimpleName()); }
  }
}`, ['NullPointerException', 'ClassNotFoundException', 'BeanCurrentlyInCreationException', 'NoSuchBeanDefinitionException'], 3, 'The missing bean stops the start, not the first call.', { lib: 'Spring Framework 7.1' }],
  ['o', `Map<Class<?>, java.util.function.Supplier<?>> recipes = Map.of(String.class, () -> "V8");
System.out.println(recipes.get(String.class).get());`, ['V8', 'String', 'null', 'class java.lang.String'], 0, 'A bean definition is a recipe: type plus a way of creating it.'],
  ['t', 'Explain dependency injection and what it is good for.', 'A class receives the objects it works with from outside, usually as constructor parameters, instead of creating them with new. It depends on an interface and does not know the implementation or its configuration.\nBenefits: implementations can be exchanged without changing the class, unit tests use fakes, configuration lies in one place, and the container can wrap objects, for example with transactions. You can do it by hand; with many classes a container such as Spring takes over the creation in the right order.'],
  ['t', 'What is the difference between IoC and DI?', 'Inversion of control is the general principle: not my code controls the flow, but a framework which calls my code at defined places. Examples are servlets, event handlers, template methods and test frameworks.\nDependency injection is a special case that concerns the creation of objects and their connections. The container creates, and the class receives. A service locator is also a form of IoC for dependencies but without injection, since the class fetches them itself and is thus bound to the registry.'],
  ['t', 'Why is constructor injection preferred?', 'The fields can be final, which makes the object immutable in this respect and safe for several threads. After the constructor the object is complete; there is no state in which dependencies are missing. In a unit test I call the constructor with fakes, without Spring and reflection.\nThe signature shows the dependencies openly, and a very long one uncovers a class with too many tasks. Cyclic dependencies are noticed at start-up. Setter injection is suited to optional dependencies, field injection in my opinion only to test classes.'],
  ['t', 'What are the drawbacks of field injection?', 'The field cannot be final. The object can be created with new in an incomplete state, and the NullPointerException comes only at use. In the constructor the fields are still null. For tests without Spring you need reflection or @InjectMocks.\nDependencies are hidden: one adds the tenth without noticing. Cycles go unnoticed or are solved by early references. And the class is bound to a container which can set private fields. The only advantage is brevity, and Lombok’s @RequiredArgsConstructor or a record-like style gives that too.'],
  ['t', 'How would you implement a minimal DI container?', 'I keep a list of component classes and a map of finished singletons. `get(type)` finds the classes assignable to the type; zero or more than one is an error. If the object is not yet in the map, I take the constructor, call get recursively for each parameter type, create the object by reflection and store it.\nA set “in creation” notices cycles: if a class is requested that is in it already, I throw an exception. On this base one can add qualifiers, scopes by exchanging the map, and post-processing by a step before storing, which is where proxies come from.'],
  ['t', 'What is the difference between dependency injection and the service locator pattern?', 'With DI the dependency is a parameter: the caller must supply it, the compiler and the reader see it. With the service locator the class calls `Locator.get(Payment.class)` somewhere in a method.\nBoth decouple from the implementation. But with the locator the dependency is invisible from outside, an error shows only when the line is executed, tests have to fill a global registry, and all classes depend on the locator. `ApplicationContext.getBean` in business code is exactly this anti-pattern. It is justified where the type is only known at run time; then an injected Map of beans is often enough.'],
  ['t', 'Which objects should be managed by Spring and which not?', 'Managed: objects with behaviour which are shared, have dependencies or configuration, or need services of the container such as transactions, scheduling or events. These are services, repositories, controllers, clients, mappers, configuration.\nNot managed: data. Entities, DTOs, records, value objects, exceptions and collections are created by you or by libraries with new, since each has its own state and lives briefly. A simple test: would it make sense to have one shared object for the whole application? If not, it is probably not a bean.'],
  ['t', 'How does dependency injection improve testability? Give an example.', 'Without it the class under test creates its payment client and its clock itself; a test would make real network calls and depend on the date. With it the test passes substitutes: `new OrderService(amount -> charged.add(amount), Clock.fixed(…))`.\nThe test needs no container, runs in milliseconds, is repeatable and can produce situations that rarely occur in reality, such as a payment provider that throws a timeout. What must be tested with Spring (wiring, SQL, HTTP mapping) is then tested in few, separate integration tests.'],
  ['t', 'Do you need an interface for every service in Spring?', 'No. Spring injects classes as well, creates CGLIB proxies for them, and Mockito can mock classes. An interface with a single implementation called `…Impl` forever doubles the number of files and makes navigation harder.\nAn interface is worthwhile at real boundaries: external systems, several implementations, a module which is not supposed to know the details of another (ports and adapters). JDK proxies also need interfaces, but Boot uses CGLIB by default. It is easily extracted later by the IDE when a second implementation appears.'],
  ['t', 'What does Spring offer beyond pure dependency injection?', 'As the container creates every object, it can do more with it: manage the life cycle with callbacks, assign scopes, read configuration from the environment, distribute events, and above all supply proxies. On these rest declarative transactions, caching, security, asynchronous calls and retries.\nIn addition there are modules which use the same model: web, data, messaging, test support. Spring Boot adds automatic configuration. So DI is the foundation, but the benefit in everyday work comes from what can be attached at this one place.'],
  ['c', 'Break the coupling', 'Rewrite class `Invoice` so that it gets its two dependencies through the constructor: `Invoice(Invoice.Mailer mailer, java.time.Clock clock)` with `interface Mailer { void send(String text); }`. `void create(int amount)` sends `"Invoice of <date>: <amount>"` with the date of the clock.', `class Invoice {
  interface Mailer { void send(String text); }
  private final Mailer mailer = t -> {};
  Invoice(Mailer mailer, java.time.Clock clock) {}
  void create(int amount) { mailer.send("Invoice of " + java.time.LocalDate.now() + ": " + amount); }
}`, `List<String> sent = new ArrayList<>();
Clock c = Clock.fixed(Instant.parse("2028-02-29T10:00:00Z"), ZoneOffset.UTC);
Invoice i = new Invoice(sent::add, c);
i.create(50); i.create(7);
checkEq(List.of("Invoice of 2028-02-29: 50", "Invoice of 2028-02-29: 7"), sent, "mails");`, `class Invoice {
  interface Mailer { void send(String text); }
  private final Mailer mailer;
  private final java.time.Clock clock;
  Invoice(Mailer mailer, java.time.Clock clock) { this.mailer = mailer; this.clock = clock; }
  void create(int amount) { mailer.send("Invoice of " + java.time.LocalDate.now(clock) + ": " + amount); }
}`],
  ['c', 'Mini container', 'Write class `Di` with constructor `Di(Class<?>... components)` and `<T> T get(Class<T> type)`: constructor injection by type, one object per class. Throw `IllegalStateException` with a message containing `"none"`, `"several"` or `"cycle"` in the three error cases. (The classes have exactly one, package-private constructor.)', `import java.util.*;
class Di {
  Di(Class<?>... components) {}
  <T> T get(Class<T> type) { return null; }
}
interface Shape {}
class Pen { }
class Circle implements Shape { final Pen pen; Circle(Pen pen) { this.pen = pen; } }
class Square implements Shape { }
class Drawing { final Shape shape; final Pen pen; Drawing(Shape shape, Pen pen) { this.shape = shape; this.pen = pen; } }
class Yin { Yin(Yang y) {} }
class Yang { Yang(Yin y) {} }`, `Di d = new Di(Drawing.class, Circle.class, Pen.class);
Drawing g = d.get(Drawing.class);
check(g.shape instanceof Circle, "by interface");
check(((Circle) g.shape).pen == g.pen, "one shared Pen");
check(d.get(Drawing.class) == g, "singleton");
String[] m = new String[3];
try { new Di(Drawing.class, Pen.class).get(Drawing.class); } catch (IllegalStateException e) { m[0] = e.getMessage(); }
try { new Di(Circle.class, Square.class, Pen.class).get(Shape.class); } catch (IllegalStateException e) { m[1] = e.getMessage(); }
try { new Di(Yin.class, Yang.class).get(Yin.class); } catch (IllegalStateException e) { m[2] = e.getMessage(); }
check(m[0] != null && m[0].contains("none"), "none");
check(m[1] != null && m[1].contains("several"), "several");
check(m[2] != null && m[2].contains("cycle"), "cycle");`, `import java.util.*;
class Di {
  private final Class<?>[] components;
  private final Map<Class<?>, Object> beans = new HashMap<>();
  private final Set<Class<?>> creating = new HashSet<>();
  Di(Class<?>... components) { this.components = components; }
  <T> T get(Class<T> type) {
    Class<?> impl = null;
    for (Class<?> c : components) if (type.isAssignableFrom(c)) {
      if (impl != null) throw new IllegalStateException("several beans for " + type.getSimpleName());
      impl = c;
    }
    if (impl == null) throw new IllegalStateException("none for " + type.getSimpleName());
    if (!beans.containsKey(impl)) beans.put(impl, create(impl));
    return type.cast(beans.get(impl));
  }
  private Object create(Class<?> impl) {
    if (!creating.add(impl)) throw new IllegalStateException("cycle at " + impl.getSimpleName());
    try {
      var k = impl.getDeclaredConstructors()[0];
      Object[] args = new Object[k.getParameterCount()];
      for (int i = 0; i < args.length; i++) args[i] = get(k.getParameterTypes()[i]);
      return k.newInstance(args);
    } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    finally { creating.remove(impl); }
  }
}
interface Shape {}
class Pen { }
class Circle implements Shape { final Pen pen; Circle(Pen pen) { this.pen = pen; } }
class Square implements Shape { }
class Drawing { final Shape shape; final Pen pen; Drawing(Shape shape, Pen pen) { this.shape = shape; this.pen = pen; } }
class Yin { Yin(Yang y) {} }
class Yang { Yang(Yin y) {} }`],
  ['c', 'Creation order', 'Write class `Wiring` with `static List<String> order(Map<String, List<String>> deps)`: return an order in which each bean comes after its dependencies; visit the keys and dependencies in the given order (depth first). With a cycle throw `IllegalStateException` with the path, e.g. `"a -> b -> a"`.', `import java.util.*;
class Wiring {
  static List<String> order(Map<String, List<String>> deps) {
    return new ArrayList<>(deps.keySet());
  }
}`, `Map<String, List<String>> d = new LinkedHashMap<>();
d.put("orders", List.of("payment", "mail")); d.put("payment", List.of("bank")); d.put("mail", List.of()); d.put("bank", List.of());
checkEq(List.of("bank", "payment", "mail", "orders"), Wiring.order(d), "order");
Map<String, List<String>> c = new LinkedHashMap<>();
c.put("x", List.of("a")); c.put("a", List.of("b")); c.put("b", List.of("a"));
String m = null; try { Wiring.order(c); } catch (IllegalStateException e) { m = e.getMessage(); }
checkEq("a -> b -> a", m, "the cycle without the way to it");`, `import java.util.*;
class Wiring {
  static List<String> order(Map<String, List<String>> deps) {
    List<String> done = new ArrayList<>();
    for (String b : deps.keySet()) visit(b, deps, done, new ArrayList<>());
    return done;
  }
  private static void visit(String b, Map<String, List<String>> deps, List<String> done, List<String> path) {
    if (done.contains(b)) return;
    int i = path.indexOf(b);
    if (i >= 0) throw new IllegalStateException(String.join(" -> ", path.subList(i, path.size())) + " -> " + b);
    path.add(b);
    for (String d : deps.getOrDefault(b, List.of())) visit(d, deps, done, path);
    path.remove(path.size() - 1);
    done.add(b);
  }
}`],
],

'application-context': [
  ['m', 'What is the most important difference in behaviour between `BeanFactory` and `ApplicationContext`?', ['BeanFactory is faster with getBean', 'The context creates singletons at start-up, the factory only on demand', 'The factory only knows XML', 'The context has no scopes'], 1, 'Lazy against eager; in addition the context offers events, messages and automatic post-processors.'],
  ['m', 'What is a `BeanDefinition`?', ['The finished object', 'An interface for services', 'The description from which a bean is created', 'An annotation'], 2, 'Class, scope, lazy, init method and so on.'],
  ['m', 'Which method carries out the start of a context?', ['refresh()', 'start()', 'init()', 'load()'], 0, 'You see it in nearly every start-up stack trace.'],
  ['m', 'In which phase are `@Configuration` classes evaluated and packages scanned?', ['When creating the singletons', 'After the ContextRefreshedEvent', 'When closing', 'In the BeanFactoryPostProcessors'], 3, 'The ConfigurationClassPostProcessor does it.'],
  ['m', 'Why does Spring create singletons at start-up?', ['To save memory', 'So that errors show at deployment and the first request is fast', 'Because the JVM requires it', 'Because of the garbage collector'], 1, 'This is called failing fast.'],
  ['m', 'What is the danger of `spring.main.lazy-initialization=true` in production?', ['More memory', 'Beans become prototypes', 'Configuration errors only appear at first use', 'Events are lost'], 2, 'The start looks healthy although a bean cannot be created.'],
  ['m', 'How do you best register an object of a class from a foreign library?', ['With a @Bean method', 'With @Component on the class', 'With @Entity', 'It is not possible'], 0, 'You cannot annotate the foreign class.'],
  ['m', 'What is `BeanRegistrar` (Spring Framework 7) for?', ['Deleting beans', 'Transactions', 'Testing', 'Registering beans in code with conditions and loops'], 3, 'It is included with @Import.'],
  ['m', '`getBean(Payment.class)`, two implementations, no preference. Result?', ['The first one', 'NoUniqueBeanDefinitionException', 'null', 'A random one'], 1, 'Spring does not guess.'],
  ['m', 'Why does `getResource("classpath:x.csv").getFile()` fail after deployment?', ['The file is encrypted', 'classpath: only works in tests', 'In the JAR the resource is an entry and not a file of its own', 'The rights are missing'], 2, 'Use getInputStream().'],
  ['m', 'Parent and child context: who sees whom?', ['The child sees the beans of the parent, not the other way round', 'Both see each other', 'Nobody sees anybody', 'Only the parent sees the child'], 0, 'The lookup goes upwards.'],
  ['m', 'In which order does `close()` destroy singletons?', ['In order of creation', 'Alphabetically', 'At random', 'In reverse order of creation'], 3, 'So a service is destroyed before the pool which it uses.'],
  ['m', 'What happens with `@PreDestroy` at `kill -9`?', ['It runs first', 'It does not run', 'It runs on the next start', 'It runs in the background'], 1, 'The process is ended by the operating system without a chance to react.'],
  ['m', 'A `refresh()` fails at the 80th bean. What happens with the 79 others?', ['They remain usable', 'They are repeated', 'They are destroyed and the exception is passed on', 'They are saved'], 2, 'There is no half-started context.'],
  ['m', 'When is the `ContextRefreshedEvent` published?', ['When all singletons exist and the lifecycle beans have been started', 'Before the first constructor', 'After each bean', 'At close()'], 0, 'It is the last step of refresh().'],
  ['m', 'What is the meaning of “singleton” in Spring?', ['One object per JVM', 'A class with a private constructor', 'One object per thread', 'One object per bean definition and context'], 3, 'Two definitions of the same class make two objects.'],
  ['m', 'An application calls `new AnnotationConfigApplicationContext(AppConfig.class)` in a helper class while it is running. Consequence?', ['The existing context is returned', 'A second set of all beans, including pools and schedulers', 'A compile error', 'The first context is closed'], 1, 'A typical cause of duplicate jobs.'],
  ['m', 'You need to publish events in a service. What do you have injected?', ['ApplicationContext', 'BeanFactory', 'ApplicationEventPublisher', 'Environment'], 2, 'The smallest fitting interface; easy to replace in a test.'],
  ['m', 'What does `context.getBean(…)` do before `refresh()`?', ['IllegalStateException', 'It returns null', 'It starts the context', 'It waits'], 0, '“… has not been refreshed yet”.'],
  ['m', 'Why does `@Autowired` not work in a bare `DefaultListableBeanFactory`?', ['It has no constructors', 'The annotation is unknown to Java', 'It only works with XML', 'The responsible BeanPostProcessor is not registered there'], 3, 'The ApplicationContext registers the AutowiredAnnotationBeanPostProcessor itself.'],
  ['o', `import org.springframework.context.support.GenericApplicationContext;
class S { S() { System.out.print("S "); } }
public class Main {
  public static void main(String[] args) {
    var c = new GenericApplicationContext();
    c.registerBean(S.class);
    System.out.print("a ");
    c.refresh();
    System.out.print("b ");
    c.getBean(S.class);
    c.close();
  }
}`, ['a b S ', 'a S b ', 'S a b ', 'a S b S '], 1, 'The object is created in refresh(), getBean returns the existing one.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.support.*;
class S { S() { System.out.print("S "); } }
public class Main {
  public static void main(String[] args) {
    var f = new DefaultListableBeanFactory();
    f.registerBeanDefinition("s", new RootBeanDefinition(S.class));
    System.out.print("a ");
    f.getBean("s"); f.getBean("s");
    System.out.print("b ");
  }
}`, ['S a b ', 'a S S b ', 'a S b ', 'a b '], 2, 'Only on demand, and then only once.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class S { S() { System.out.print("S "); } }
@Configuration class Cfg {
  @Bean S one() { return new S(); }
  @Bean S two() { return new S(); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) {
      System.out.println(c.getBeansOfType(S.class).keySet());
    }
  }
}`, ['S [one]', 'S [one, two]', 'S S [s]', 'S S [one, two]'], 3, 'Singleton per definition: two definitions, two objects.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.support.GenericApplicationContext;
public class Main {
  public static void main(String[] args) {
    var c = new GenericApplicationContext();
    c.registerBean("a", StringBuilder.class, () -> new StringBuilder("x"));
    c.refresh();
    ((StringBuilder) c.getBean("a")).append("y");
    System.out.println(c.getBean("a"));
    c.close();
  }
}`, ['xy', 'x', 'y', 'xyxy'], 0, 'Both calls return the same object.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.support.GenericApplicationContext;
public class Main {
  public static void main(String[] args) {
    var c = new GenericApplicationContext();
    c.refresh();
    try { c.refresh(); System.out.println("ok"); }
    catch (IllegalStateException e) { System.out.println("only once"); }
    c.close();
    System.out.println(c.isActive());
  }
}`, ['ok\nfalse', 'ok\ntrue', 'only once\nfalse', 'only once\ntrue'], 2, 'A GenericApplicationContext can be refreshed only once.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.support.GenericApplicationContext;
public class Main {
  public static void main(String[] args) {
    var parent = new GenericApplicationContext();
    parent.registerBean("p", String.class, () -> "P"); parent.refresh();
    var child = new GenericApplicationContext(parent);
    child.registerBean("k", String.class, () -> "K"); child.refresh();
    System.out.println(child.containsBean("p") + " " + child.containsLocalBean("p") + " " + parent.containsBean("k"));
  }
}`, ['true true false', 'true false false', 'false false false', 'true false true'], 1, 'The child asks the parent, the parent knows nothing about the child.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class A implements AutoCloseable { public void close() { System.out.print("A "); } }
class B implements AutoCloseable { B(A a) {} public void close() { System.out.print("B "); } }
@Configuration class Cfg {
  @Bean A a() { return new A(); }
  @Bean B b(A a) { return new B(a); }
}
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(Cfg.class).close(); }
}`, ['A B ', 'A ', 'nothing', 'B A '], 3, 'In reverse: first the user, then what is used. Spring recognizes close() by itself.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
@Lazy class R { R() { System.out.print("R "); } }
class S { S() { System.out.print("S "); } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(R.class, S.class)) { System.out.print("up "); c.getBean(R.class); }
  }
}`, ['S up R ', 'R S up ', 'up S R ', 'S R up '], 0, 'A lazy bean comes into being at first use.', { lib: 'Spring Framework 7.1' }],
  ['o', `Map<String, java.util.function.Supplier<Object>> recipes = new LinkedHashMap<>();
Map<String, Object> singletons = new HashMap<>();
int[] made = {0};
recipes.put("a", () -> ++made[0]);
Object x = singletons.computeIfAbsent("a", n -> recipes.get(n).get());
Object y = singletons.computeIfAbsent("a", n -> recipes.get(n).get());
System.out.println(x + " " + y + " " + made[0]);`, ['1 2 2', '1 1 2', '1 1 1', '0 0 0'], 2, 'Recipe and object are separate; the second access finds the object.'],
  ['o', `import java.util.*;
import org.springframework.context.support.*;
import java.util.Locale;
public class Main {
  public static void main(String[] args) {
    var m = new StaticMessageSource();
    m.addMessage("hi", Locale.ENGLISH, "Hello {0}");
    System.out.println(m.getMessage("hi", new Object[]{"Ann"}, Locale.ENGLISH) + " " + m.getMessage("bye", null, "?", Locale.ENGLISH));
  }
}`, ['? ?', 'Hello Ann ?', 'Hello {0} null', 'NoSuchMessageException'], 1, 'The placeholder {0} is filled; for the unknown key there is the default text.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.support.GenericApplicationContext;
import org.springframework.beans.factory.*;
public class Main {
  public static void main(String[] args) {
    var c = new GenericApplicationContext();
    c.registerBean("n", Integer.class, () -> 7);
    c.refresh();
    for (Runnable r : new Runnable[]{() -> c.getBean("x"), () -> c.getBean("n", Thread.class), () -> c.getBean(Long.class)})
      try { r.run(); } catch (org.springframework.beans.BeansException e) { System.out.print(e.getClass().getSimpleName().charAt(0)); }
  }
}`, ['NNN', 'BBB', 'NBB', 'NBN'], 3, 'NoSuchBeanDefinition, BeanNotOfRequiredType, NoSuchBeanDefinition.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.config.*;
import org.springframework.context.annotation.*;
class S { S() { System.out.print("S "); } }
class P implements BeanFactoryPostProcessor {
  public void postProcessBeanFactory(ConfigurableListableBeanFactory f) {
    for (String n : f.getBeanNamesForType(S.class, true, false)) f.getBeanDefinition(n).setLazyInit(true);
  }
}
public class Main {
  public static void main(String[] args) {
    new AnnotationConfigApplicationContext(S.class, P.class);
    System.out.print("up");
  }
}`, ['up', 'S up', 'up S', 'An exception'], 0, 'The recipe was changed before the first object came into being.', { lib: 'Spring Framework 7.1' }],
  ['t', 'What is the difference between BeanFactory and ApplicationContext?', '`BeanFactory` is the basic interface: it keeps bean definitions and creates the beans when asked for the first time. `ApplicationContext` extends it to a complete container: all singletons are created at start-up, post-processors are recognized and registered automatically, so that @Autowired, @PostConstruct and AOP proxies work.\nFurthermore there are events, messages in several languages, loading of resources, profiles and properties. In applications one always uses an ApplicationContext; a factory lives inside it. Eager creation has the advantage that errors are noticed at start-up.'],
  ['t', 'Describe the start sequence of an ApplicationContext.', '`refresh()` first prepares the environment and the bean factory. Then the BeanFactoryPostProcessors run: in particular the ConfigurationClassPostProcessor reads configuration classes, imports and scanned packages and registers the definitions. Others may change the definitions.\nNext the BeanPostProcessors are registered, message source and event multicaster are created. Then all non-lazy singletons are instantiated, injected and initialized. Finally SmartLifecycle beans are started, such as the web server, and the ContextRefreshedEvent is published. In case of an error, everything created so far is destroyed.'],
  ['t', 'What is a bean definition, and why does Spring separate definition and instance?', 'A bean definition contains the metadata: class or factory method, name, scope, constructor arguments, lazy, primary, init and destroy method, dependsOn. From it the container creates one or several objects.\nThanks to the separation all definitions are known before the first object comes into being. This makes it possible to sort out the order, to evaluate conditions (“only if there is no DataSource”), to replace placeholders, to change scopes and to generate code from them ahead of time (AOT). With objects created at once, none of this would be possible.'],
  ['t', 'What possibilities are there for registering a bean?', 'By annotation and component scanning for your own classes; by `@Bean` methods in configuration classes for foreign classes or complicated creation; by `@Import` of further configuration classes; programmatically with `registerBean(Class, Supplier)` on the context or, since Spring Framework 7, with a `BeanRegistrar`; and by XML in old applications.\nThe result is always a BeanDefinition. I choose annotations as the normal case, @Bean for libraries and anything with logic, and the registrar if the number of beans depends on the configuration, for example one client per tenant.'],
  ['t', 'What are the advantages and disadvantages of eager and lazy initialization?', 'Eager: wrong configuration, missing beans and cycles stop the start, so the deployment fails visibly and the old version stays active. The first requests are not slowed down. The price is start-up time and memory for beans that are perhaps never used.\nLazy turns this around: quick start, but errors and delays hit the first user. It makes sense for individual expensive and rare beans by @Lazy, and for development. For production with strict start-up limits better means are AOT, class data sharing or a native image.'],
  ['t', 'What happens when the context is closed, and when is that not the case?', 'The context publishes the ContextClosedEvent, stops the lifecycle beans in descending phases (with graceful shutdown the web server first lets running requests finish), then destroys the singletons in reverse order: @PreDestroy, DisposableBean.destroy, the destroy method. Then it is inactive and cannot be restarted.\nIt is triggered by close() or by the shutdown hook which Spring Boot registers for SIGTERM. With SIGKILL, a JVM crash or a power cut nothing happens, so data must never depend on it. Prototype beans are not destroyed either.'],
  ['t', 'Is a Spring singleton the same as the singleton pattern?', 'No. The pattern guarantees one instance per class loader by a private constructor and a static method; the class itself enforces it and users are bound to it. A Spring singleton is an ordinary class with a public constructor, of which the container creates one object per bean definition.\nThere can be several in the same JVM: several definitions, several contexts, or `new`. This is better for tests, as I can create a fresh object each time. In common they have that all threads share the object, so that mutable state is dangerous.'],
  ['t', 'What is the purpose of context hierarchies, and what problems do they cause?', 'A child context can use the beans of the parent but not vice versa. In classic web applications the root context contained services and repositories and each DispatcherServlet had a context with controllers. In this way several servlets shared the services. Spring Cloud also uses child contexts for isolated configurations.\nProblems: if the component scan in the child also covers the services, they exist twice, often without transactions, as the post-processors are in the other context. Post-processors and aspects apply only to their own context. Therefore Spring Boot uses a single context where possible.'],
  ['t', 'When do you use getBean, and why not in services?', 'In main programs, tests, command line tools and for diagnosis it is fine, since there the context is at hand anyway. Also in framework code which processes beans dynamically.\nIn services it hides the dependencies, makes tests dependent on a context and postpones errors to the call. If the choice depends on data, such as the payment method, I have a `Map<String, Payment>` injected; Spring fills it with bean names and beans. For lazily or repeatedly created beans there is `ObjectProvider<T>`.'],
  ['t', 'How do you load a file from the class path in Spring, and which trap is there?', 'With `@Value("classpath:rates.csv") Resource rates` or `ResourceLoader.getResource(…)`. `Resource` abstracts from the origin: class path, file system, URL. With `classpath*:` and a pattern one gets several from all JARs.\nThe trap is `getFile()`: in the IDE the file lies in target/classes and it works; in the executable JAR the resource is an entry in an archive, and a FileNotFoundException occurs. So always read with `getInputStream()` and close the stream. If a library insists on a file, copy the content to a temporary file first.'],
  ['c', 'Definitions and singletons', 'Write class `Factory` with `void define(String name, Supplier<?> recipe, boolean lazy)`, `void refresh()` (creates all non-lazy ones in order of definition; a second call throws `IllegalStateException`), `Object get(String name)` (before refresh or with an unknown name `IllegalStateException`) and `List<String> created()`. Each recipe runs at most once.', `import java.util.*;
import java.util.function.*;
class Factory {
  void define(String name, Supplier<?> recipe, boolean lazy) { recipe.get(); }
  void refresh() {}
  Object get(String name) { return null; }
  List<String> created() { return List.of(); }
}`, `Factory f = new Factory();
int[] n = {0};
f.define("a", () -> "A" + ++n[0], false);
f.define("z", () -> "Z" + ++n[0], true);
f.define("b", () -> "B" + ++n[0], false);
checkEq(0, n[0], "nothing before refresh");
boolean early = false; try { f.get("a"); } catch (IllegalStateException e) { early = true; }
check(early, "get before refresh");
f.refresh();
checkEq(List.of("a", "b"), f.created(), "eager ones");
checkEq("Z3", f.get("z"), "lazy on demand"); checkEq("Z3", f.get("z"), "only once");
checkEq("A1", f.get("a"), "a");
checkEq(List.of("a", "b", "z"), f.created(), "all");
boolean twice = false; try { f.refresh(); } catch (IllegalStateException e) { twice = true; }
check(twice, "refresh only once");
boolean unknown = false; try { f.get("q"); } catch (IllegalStateException e) { unknown = true; }
check(unknown, "unknown name");`, `import java.util.*;
import java.util.function.*;
class Factory {
  private record Def(Supplier<?> recipe, boolean lazy) {}
  private final Map<String, Def> defs = new LinkedHashMap<>();
  private final Map<String, Object> beans = new LinkedHashMap<>();
  private boolean active;
  void define(String name, Supplier<?> recipe, boolean lazy) { defs.put(name, new Def(recipe, lazy)); }
  void refresh() {
    if (active) throw new IllegalStateException("already refreshed");
    active = true;
    defs.forEach((n, d) -> { if (!d.lazy()) get(n); });
  }
  Object get(String name) {
    if (!active) throw new IllegalStateException("not refreshed");
    if (!defs.containsKey(name)) throw new IllegalStateException("no bean " + name);
    if (!beans.containsKey(name)) beans.put(name, defs.get(name).recipe().get());
    return beans.get(name);
  }
  List<String> created() { return new ArrayList<>(beans.keySet()); }
}`],
  ['c', 'Parent and child', 'Write class `Ctx` with `Ctx(Ctx parent)` (may be `null`), `void put(String, Object)`, `Object get(String)` (first its own, then the parent; otherwise `NoSuchElementException`), `boolean containsLocal(String)` and `boolean contains(String)`.', `import java.util.*;
class Ctx {
  Ctx(Ctx parent) {}
  void put(String n, Object b) {}
  Object get(String n) { return null; }
  boolean containsLocal(String n) { return false; }
  boolean contains(String n) { return false; }
}`, `Ctx root = new Ctx(null), web = new Ctx(root);
root.put("service", "S"); web.put("controller", "C"); web.put("x", 1); root.put("x", 2);
checkEq("S", web.get("service"), "from the parent");
checkEq(1, web.get("x"), "own one first"); checkEq(2, root.get("x"), "parent unchanged");
check(web.contains("service") && !web.containsLocal("service"), "local");
check(!root.contains("controller"), "parent does not see the child");
boolean t = false; try { root.get("controller"); } catch (NoSuchElementException e) { t = true; }
check(t, "exception");`, `import java.util.*;
class Ctx {
  private final Ctx parent;
  private final Map<String, Object> beans = new HashMap<>();
  Ctx(Ctx parent) { this.parent = parent; }
  void put(String n, Object b) { beans.put(n, b); }
  Object get(String n) {
    if (beans.containsKey(n)) return beans.get(n);
    if (parent == null) throw new NoSuchElementException(n);
    return parent.get(n);
  }
  boolean containsLocal(String n) { return beans.containsKey(n); }
  boolean contains(String n) { return containsLocal(n) || parent != null && parent.contains(n); }
}`],
  ['c', 'Start all or nothing', 'Write class `Starter` with `static List<String> run(LinkedHashMap<String, Runnable> start, Map<String, Runnable> stop)`: call the starters in order and return the names started. If one throws, call the `stop` actions of those already started in reverse order (missing ones are skipped, exceptions from stop are ignored) and throw the original exception on.', `import java.util.*;
class Starter {
  static List<String> run(LinkedHashMap<String, Runnable> start, Map<String, Runnable> stop) {
    start.values().forEach(Runnable::run);
    return new ArrayList<>(start.keySet());
  }
}`, `List<String> log = new ArrayList<>();
var s = new LinkedHashMap<String, Runnable>();
s.put("pool", () -> log.add("+pool")); s.put("cache", () -> log.add("+cache")); s.put("mq", () -> log.add("+mq"));
Map<String, Runnable> stop = new HashMap<>();
stop.put("pool", () -> log.add("-pool")); stop.put("mq", () -> { log.add("-mq"); throw new RuntimeException("stop"); });
checkEq(List.of("pool", "cache", "mq"), Starter.run(s, stop), "all started");
log.clear();
s.put("web", () -> { throw new IllegalStateException("port in use"); });
String m = null; try { Starter.run(s, stop); } catch (IllegalStateException e) { m = e.getMessage(); }
checkEq("port in use", m, "original exception");
checkEq(List.of("+pool", "+cache", "+mq", "-mq", "-pool"), log, "cleaned up in reverse");`, `import java.util.*;
class Starter {
  static List<String> run(LinkedHashMap<String, Runnable> start, Map<String, Runnable> stop) {
    List<String> started = new ArrayList<>();
    try {
      for (var e : start.entrySet()) { e.getValue().run(); started.add(e.getKey()); }
      return started;
    } catch (RuntimeException failure) {
      for (int i = started.size() - 1; i >= 0; i--) {
        Runnable r = stop.get(started.get(i));
        if (r != null) try { r.run(); } catch (RuntimeException ignored) { }
      }
      throw failure;
    }
  }
}`],
],

'stereotypes-scanning': [
  ['m', 'What happens with a class with `@Component` outside all the scanned packages?', ['It is found all the same', 'It is ignored', 'A compile error', 'A warning at start-up'], 1, 'Nobody looks there. Only the injection point reports an error.'],
  ['m', 'Which package is scanned by `@ComponentScan` without parameters?', ['The whole class path', 'Only java.*', 'The package of the annotated class and everything below', 'The package with the most classes'], 2, 'So the main class belongs in the root package.'],
  ['m', 'What does `@Repository` add to `@Component`?', ['Translation of persistence exceptions into DataAccessException', 'A database connection', 'Transactions', 'A cache'], 0, 'A post-processor wraps the bean for this.'],
  ['m', 'Why does a class with `@Component` and `@GetMapping` methods give 404?', ['The port is wrong', '@Component beans are lazy', 'The method is not static', 'Spring MVC looks for mappings only in classes with @Controller'], 3, 'RestController contains Controller.'],
  ['m', 'What is `@RestController`?', ['@Service + @GetMapping', '@Controller + @ResponseBody', '@Component + @Transactional', 'An independent type'], 1, 'The return value becomes the response body.'],
  ['m', 'What is the default bean name for `class PdfEngine`?', ['PdfEngine', 'pdf-engine', 'pdfEngine', 'com.shop.PdfEngine'], 2, 'First letter small.'],
  ['m', 'Which of these classes is accepted by the scan?', ['@Component static class N {} within another class', '@Component abstract class A {}', '@Component interface I {}', '@Component class In {} as an inner (non-static) class'], 0, 'It can be created without an outer object.'],
  ['m', 'The superclass carries `@Component`, the concrete subclass nothing. Is the subclass a bean?', ['Yes, annotations are inherited', 'Only if it is final', 'Yes, under the name of the superclass', 'No, @Component is not @Inherited'], 3, 'Each class needs its own mark.'],
  ['m', 'What is a meta-annotation?', ['An annotation on a method', 'An annotation on an annotation', 'An annotation without parameters', 'An annotation in bytecode only'], 1, '@Service carries @Component.'],
  ['m', 'How does the component scan look at classes?', ['It creates an object of each', 'It loads all of them with Class.forName', 'It reads the bytecode of the files without loading the class', 'It asks the compiler'], 2, 'So no static initializers run.'],
  ['m', 'The main class lies in the default package. What happens?', ['Everything on the class path is scanned, the start usually fails', 'Nothing is scanned', 'Only the main class is scanned', 'Spring chooses com.*'], 0, 'Boot warns about this case.'],
  ['m', 'Two classes `a.Mapper` and `b.Mapper`, both `@Component`. Result?', ['Both exist under mapper', 'The second one wins', 'One becomes mapper1', 'ConflictingBeanDefinitionException'], 3, 'The derived names are the same.'],
  ['m', 'A class has `@Component`, and there is also a `@Bean` method with another name for it. How many beans?', ['One', 'Two', 'None', 'An exception'], 1, 'Two definitions; injection by type then becomes ambiguous.'],
  ['m', 'How do you register a class of a library as a bean?', ['With @Component in a subclass', 'With scanBasePackages', 'With a @Bean method', 'With @Entity'], 2, 'Its source code is not yours.'],
  ['m', 'Do classes have to be `public` for Spring to create them?', ['No, package-private is enough', 'Yes', 'Only services', 'Only with CGLIB'], 0, 'This helps to hide the inside of a package.'],
  ['m', 'Your own annotation `@UseCase` with `@Service` has no effect. What is probably missing?', ['@Inherited', '@Documented', '@Target(FIELD)', '@Retention(RetentionPolicy.RUNTIME)'], 3, 'The default CLASS is not readable by reflection.'],
  ['m', 'What is `@AliasFor` used for?', ['For a second bean name', 'For passing a value on to an attribute of the meta-annotation', 'For renaming a package', 'For qualifiers only'], 1, 'For instance value of @UseCase to value of @Component.'],
  ['m', 'A `@WebMvcTest` reports a missing `OrderService`. Why?', ['The service is abstract', 'Tests do not scan', 'This slice only loads web classes', 'The port is occupied'], 2, 'Supply it with @MockitoBean or @Import.'],
  ['m', 'What is safer than `basePackages = "com.mailing"`?', ['basePackageClasses = MailMarker.class', 'basePackages = "com"', 'basePackages = ""', 'A wildcard'], 0, 'A rename refactoring also adapts the class literal.'],
  ['m', 'What speaks for packages by topic (`orders`, `mail`) instead of by layer?', ['Spring only scans these', 'It saves memory', 'Bean names become shorter', 'Classes of a topic lie together and can be package-private'], 3, 'The compiler then protects the boundaries.'],
  ['o', `System.out.println(java.beans.Introspector.decapitalize("OrderService") + " " + java.beans.Introspector.decapitalize("URLRepo") + " " + java.beans.Introspector.decapitalize("X"));`, ['orderService uRLRepo x', 'orderService URLRepo x', 'OrderService URLRepo X', 'orderService urlRepo X'], 1, 'Two capitals at the start: unchanged. This is the rule Spring follows.'],
  ['o', `package com.shop;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;
@Service class A {}
@Component abstract class B {}
class C {}
@Repository class D {}
@Configuration @ComponentScan class Cfg {}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) {
      int n = 0;
      for (String s : c.getBeanDefinitionNames()) if (s.length() == 1) n++;
      System.out.println(n);
    }
  }
}`, ['4', '3', '2', '1'], 2, 'a and d. B is abstract, C carries no stereotype.', { lib: 'Spring Framework 7.1' }],
  ['o', `package com.shop;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;
@Component class Out {
  @Component static class In {}
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext("com.shop")) {
      System.out.println(c.containsBean("in") + " " + c.containsBean("out.In"));
    }
  }
}`, ['false true', 'true false', 'true true', 'false false'], 0, 'The short name contains the outer class.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.lang.annotation.*;
public class Main {
  @Retention(RetentionPolicy.RUNTIME) @interface Component {}
  @Retention(RetentionPolicy.RUNTIME) @Component @interface Service {}
  @Service static class S {}
  public static void main(String[] args) {
    System.out.println(S.class.isAnnotationPresent(Component.class) + " " + S.class.getAnnotations()[0].annotationType().isAnnotationPresent(Component.class));
  }
}`, ['true true', 'true false', 'false false', 'false true'], 3, 'Java does not look through annotations; Spring does it in its own helper classes.'],
  ['o', `import java.lang.annotation.*;
public class Main {
  @interface UseCase {}
  @UseCase static class S {}
  public static void main(String[] args) {
    System.out.println(S.class.getAnnotations().length);
  }
}`, ['1', '0', 'NullPointerException', '2'], 1, 'Without RUNTIME retention the mark is invisible for reflection.'],
  ['o', `import java.lang.annotation.*;
public class Main {
  @Retention(RetentionPolicy.RUNTIME) @interface Component {}
  @Component static class Base {}
  static class Child extends Base {}
  public static void main(String[] args) {
    System.out.println(Base.class.isAnnotationPresent(Component.class) + " " + Child.class.isAnnotationPresent(Component.class));
  }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'Inherited only with @Inherited, and @Component does not have it.'],
  ['o', `String base = "com.shop";
for (String p : List.of("com.shop", "com.shop.orders", "com.shopping", "com.mail"))
  System.out.print(p.equals(base) || p.startsWith(base + ".") ? "+" : "-");`, ['++--', '+++-', '++-+', '-+--'], 0, 'Package and those below; com.shopping is a different package.'],
  ['o', `package com.shop;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;
@Component("x") class A {}
@Component("x") class B {}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext("com.shop")) { System.out.println("ok"); }
    catch (Exception e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['ok', 'NoUniqueBeanDefinitionException', 'BeanCreationException', 'ConflictingBeanDefinitionException'], 3, 'The scan itself notices the same name for two classes.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.stereotype.*;
import java.lang.annotation.*;
@Retention(RetentionPolicy.RUNTIME) @Service @interface UseCase {}
@UseCase class Ship {}
public class Main {
  public static void main(String[] args) {
    System.out.println(AnnotatedElementUtils.hasAnnotation(Ship.class, Component.class) + " " + AnnotatedElementUtils.hasAnnotation(Ship.class, Repository.class));
  }
}`, ['false false', 'true false', 'true true', 'false true'], 1, 'Spring follows the chain @UseCase → @Service → @Component.', { lib: 'Spring Framework 7.1' }],
  ['o', `package com.shop;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;
@Component class Once { static int n; Once() { n++; } }
@Configuration @ComponentScan class Cfg {
  @Bean Once other() { return new Once(); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.println(Once.n + " " + c.getBeanNamesForType(Once.class).length); }
  }
}`, ['1 1', '2 1', '2 2', '1 2'], 2, 'The annotation and the method each make a bean.', { lib: 'Spring Framework 7.1' }],
  ['o', `package com.shop;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;
@Component class Loud { static { System.out.print("loaded "); } }
public class Main {
  public static void main(String[] args) {
    var p = new ClassPathScanningCandidateComponentProvider(true);
    int n = p.findCandidateComponents("com.shop").size();
    System.out.println(n);
  }
}`, ['1', 'loaded 1', '0', 'loaded 0'], 0, 'The class file was read; the class was not initialized.', { lib: 'Spring Framework 7.1' }],
  ['o', `Map<String, String> names = new LinkedHashMap<>();
for (String c : List.of("a.Mapper", "b.Order", "b.Mapper")) {
  String simple = c.substring(c.lastIndexOf('.') + 1).toLowerCase();
  String old = names.putIfAbsent(simple, c);
  if (old != null) System.out.println(old + " / " + c);
}`, ['b.Order / b.Mapper', 'Nothing is printed', 'a.Mapper / a.Mapper', 'a.Mapper / b.Mapper'], 3, 'Bean names leave out the package, hence the collision.'],
  ['t', 'What is the difference between @Component, @Service, @Repository and @Controller?', 'All of them mark a class as a candidate for the component scan, for the last three carry @Component as a meta-annotation. @Service has no technical effect of its own; it documents business logic. @Repository has the effect that persistence exceptions are translated into the DataAccessException hierarchy.\n@Controller is the condition for Spring MVC to look for request mappings in the class; @RestController adds @ResponseBody. One should use the specific ones: they tell readers the role, and aspects or architecture tests can refer to them.'],
  ['t', 'How does component scanning work?', 'For each base package Spring lists all class files, also in JARs, and reads their metadata from the bytecode without loading the classes. The filters decide: by default, classes with @Component directly or as a meta-annotation; additional include and exclude filters are possible. Only concrete, independently creatable classes are considered.\nFor each candidate a bean definition with scope and name is registered, and conditions such as @Profile are evaluated. Creation takes place only later. The base package is that of the class with @ComponentScan unless stated otherwise.'],
  ['t', 'A bean is not found although the class carries @Service. How do you proceed?', 'First the location: is the package below that of the application class? This is the most frequent cause, above all with several Maven modules. Then the class: concrete, not an inner class, annotation on the class instead of the interface. Then the conditions: @Profile, @ConditionalOn….\nIn tests I check whether a slice such as @WebMvcTest loads services at all. If necessary I log the scanner at debug level or print `getBeanDefinitionNames()`. The solution is not to scan broader and broader but to move the class or import a configuration of the module.'],
  ['t', 'Why should the main class be in the root package?', '@SpringBootApplication contains @ComponentScan without parameters, so it scans its own package and those below. If it is in com.shop, all modules com.shop.* are covered without any configuration. The search for entities and repositories also starts from this package.\nIf it lies in a side package such as com.shop.app, the neighbours are not found, and one starts to list packages by hand. Without a package statement the whole class path would be scanned, which fails in foreign configuration classes. So the convention avoids two kinds of error.'],
  ['t', 'What are composed annotations? Give a useful example.', 'An annotation which itself carries annotations that Spring evaluates. `@UseCase` with @Service and @Transactional makes a class a bean with transactions and at the same time expresses its role. Attributes can be passed on with @AliasFor.\nExamples in Spring are @SpringBootApplication, @RestController and @GetMapping. In tests such a composition is especially useful: `@IntegrationTest` bundles @SpringBootTest, the profile and the Testcontainers configuration, so that all tests share the same context and it is cached.'],
  ['t', 'When would you use @Bean instead of @Component?', 'If the class is not mine, if creating it needs logic or several steps, if I need several differently configured objects of a class, or if a library offers its beans to others and should be independent of scanning. Also in architectures in which the domain must not know Spring.\nFor ordinary own services @Component and its relatives are shorter and lie directly on the class. What I avoid is both at once for the same class, since then there are two beans. The choice can be mixed within one project, but should follow a rule which the team knows.'],
  ['t', 'How are bean names derived, and when does the name matter?', 'From the value of the annotation or otherwise from the simple class name with a small first letter; if the first two letters are capitals, it stays unchanged (URLRepo). With @Bean it is the method name.\nThe name matters when there are several beans of the same type: as a qualifier, as a fallback by parameter name, as key when a Map is injected, and for conflicts, when two classes of different packages have the same simple name. In larger systems a generator with fully qualified names avoids this.'],
  ['t', 'What is the danger of a too broad component scan?', 'It finds classes which were not meant: configurations of libraries, test configurations, demo classes, duplicates. These may override beans, open connections or lead to naming conflicts. In addition the start takes longer since every class file has to be read.\nThe extreme case is the default package, that is, everything on the class path. For shared modules it is better that they offer a configuration class which is included by @Import, or an auto-configuration. Then they decide themselves what becomes visible.'],
  ['t', 'Does @Service start a transaction or make the class thread-safe?', 'Neither. @Service is only a mark for the scan and for readers. Transactions come from @Transactional, on the class or the method, and the proxy which evaluates it.\nThread safety is your responsibility: a service is a singleton by default and is called by many threads at the same time. It is safe as long as it has no mutable fields, that is, only final dependencies. The misunderstanding is frequent, since in many code bases both annotations always stand together.'],
  ['t', 'How can you make component scanning faster or avoid it?', 'First narrow the base packages and do not scan foreign ones. Then measure whether it is relevant at all: reading a thousand classes takes a fraction of a second, and creating the beans (Hibernate, connection pools) usually takes far longer.\nSpring’s AOT processing moves the search to build time: the result is generated code which registers the definitions directly; this is mandatory for native images and also possible on the JVM. Alternatively one wires explicitly with @Bean or with BeanRegistrar. Class data sharing or the AOT cache of the JDK additionally accelerate class loading.'],
  ['c', 'Bean names', 'Write class `BeanNames` with `static String of(String className)` for binary names such as `"com.shop.OrderService"` or `"com.shop.Outer$Inner"`: without package, `$` becomes `.`, first letter small unless the first two characters are both capitals.', `class BeanNames {
  static String of(String className) {
    return className.toLowerCase();
  }
}`, `checkEq("orderService", BeanNames.of("com.shop.OrderService"), "normal");
checkEq("URLRepo", BeanNames.of("com.shop.URLRepo"), "two capitals");
checkEq("outer.Inner", BeanNames.of("com.shop.Outer$Inner"), "nested");
checkEq("a", BeanNames.of("A"), "default package, one letter");
checkEq("x1", BeanNames.of("X1"), "a digit is not a capital");`, `class BeanNames {
  static String of(String className) {
    String s = className.substring(className.lastIndexOf('.') + 1).replace('$', '.');
    if (s.length() > 1 && Character.isUpperCase(s.charAt(0)) && Character.isUpperCase(s.charAt(1))) return s;
    return Character.toLowerCase(s.charAt(0)) + s.substring(1);
  }
}`],
  ['c', 'Meta-annotations', 'Write class `Meta` with `static boolean has(Class<?> type, Class<? extends Annotation> wanted)`: true if the annotation is on the class or on one of its annotations at any depth. Take care of cycles (annotations may mark one another, and `@Retention` marks itself).', `import java.lang.annotation.*;
import java.util.*;
class Meta {
  static boolean has(Class<?> type, Class<? extends Annotation> wanted) {
    return type.isAnnotationPresent(wanted);
  }
}
@Retention(RetentionPolicy.RUNTIME) @interface Comp {}
@Retention(RetentionPolicy.RUNTIME) @Comp @interface Serv {}
@Retention(RetentionPolicy.RUNTIME) @Serv @Loop2 @interface Use {}
@Retention(RetentionPolicy.RUNTIME) @Use @interface Loop2 {}
@Comp class Direct {}
@Use class Deep {}
@Deprecated class Other {}`, `check(Meta.has(Direct.class, Comp.class), "direct");
check(Meta.has(Deep.class, Comp.class), "two levels");
check(Meta.has(Deep.class, Serv.class), "one level");
check(!Meta.has(Other.class, Comp.class), "none");
check(!Meta.has(Direct.class, Serv.class), "not upwards");`, `import java.lang.annotation.*;
import java.util.*;
class Meta {
  static boolean has(Class<?> type, Class<? extends Annotation> wanted) { return has(type, wanted, new HashSet<>()); }
  private static boolean has(Class<?> type, Class<? extends Annotation> wanted, Set<Class<?>> seen) {
    for (Annotation a : type.getAnnotations()) {
      Class<? extends Annotation> t = a.annotationType();
      if (t == wanted) return true;
      if (seen.add(t) && has(t, wanted, seen)) return true;
    }
    return false;
  }
}
@Retention(RetentionPolicy.RUNTIME) @interface Comp {}
@Retention(RetentionPolicy.RUNTIME) @Comp @interface Serv {}
@Retention(RetentionPolicy.RUNTIME) @Serv @Loop2 @interface Use {}
@Retention(RetentionPolicy.RUNTIME) @Use @interface Loop2 {}
@Comp class Direct {}
@Use class Deep {}
@Deprecated class Other {}`],
  ['c', 'Scan with filters', 'Write class `Scan` with `static List<String> find(List<String> classes, List<String> basePackages, Predicate<String> include, Predicate<String> exclude)`: full class names within the base packages (the package itself and those below; `""` stands for all), included and not excluded; sorted and without duplicates.', `import java.util.*;
import java.util.function.*;
class Scan {
  static List<String> find(List<String> classes, List<String> basePackages, Predicate<String> include, Predicate<String> exclude) {
    return classes.stream().filter(c -> c.startsWith(basePackages.get(0))).toList();
  }
}`, `List<String> all = List.of("com.shop.Order", "com.shop.mail.Mailer", "com.shopping.Cart", "com.x.Tool", "com.shop.LegacyOrder", "Root");
checkEq(List.of("com.shop.LegacyOrder", "com.shop.Order", "com.shop.mail.Mailer"), Scan.find(all, List.of("com.shop"), c -> true, c -> false), "package border");
checkEq(List.of("com.shop.Order", "com.shop.mail.Mailer", "com.x.Tool"), Scan.find(all, List.of("com.shop", "com.x", "com.shop.mail"), c -> true, c -> c.contains("Legacy")), "several, no duplicates");
checkEq(List.of("com.shop.mail.Mailer"), Scan.find(all, List.of("com"), c -> c.endsWith("Mailer"), c -> false), "include");
checkEq(6, Scan.find(all, List.of(""), c -> true, c -> false).size(), "everything");`, `import java.util.*;
import java.util.function.*;
class Scan {
  static List<String> find(List<String> classes, List<String> basePackages, Predicate<String> include, Predicate<String> exclude) {
    return classes.stream()
        .filter(c -> basePackages.stream().anyMatch(b -> b.isEmpty() || c.startsWith(b + ".")))
        .filter(include).filter(exclude.negate()).distinct().sorted().toList();
  }
}`],
],

'java-config': [
  ['m', 'What is the name of the bean from `@Bean Clock utcClock()`?', ['clock', 'utcClock', 'Clock', 'getUtcClock'], 1, 'The method name, unless @Bean(name = …) says otherwise.'],
  ['m', 'What does a call of `pool()` in another `@Bean` method do in full mode?', ['It always creates a new object', 'It throws an exception', 'It returns the bean from the context', 'It returns null'], 2, 'The generated subclass intercepts the call.'],
  ['m', 'How does Spring achieve this?', ['With a CGLIB subclass of the configuration class', 'By changing the source code', 'With a JDK proxy', 'With AspectJ'], 0, 'It overrides the @Bean methods.'],
  ['m', 'Why does `this.pool()` work in a configuration class, although `this` bypasses other Spring proxies?', ['It is a special rule of Java', 'Spring changes the JVM', 'It does not work', 'The proxy is itself the object (a subclass), so the call is dispatched to the overridden method'], 3, 'There is no separate target object behind it.'],
  ['m', 'Where does lite mode apply?', ['In every @Configuration', 'With proxyBeanMethods = false or @Bean in @Component', 'Only in tests', 'Only with XML'], 1, 'There is no subclass there.'],
  ['m', 'Which way of passing dependencies works equally in both modes?', ['Calling the method', 'Static fields', 'Parameters of the @Bean method', 'getBean in the method'], 2, 'The container resolves them.'],
  ['m', 'Why do the auto-configurations of Spring Boot use `proxyBeanMethods = false`?', ['They save generating subclasses and use parameters anyway', 'Because they are static', 'Because CGLIB is forbidden', 'For thread safety'], 0, 'With hundreds of classes this shortens the start.'],
  ['m', 'What does Spring do at the end with a `@Bean` object that has a public method `close()`?', ['Nothing', 'It calls finalize()', 'It logs a warning', 'It calls close()'], 3, 'The destroy method is inferred, as is shutdown().'],
  ['m', 'When do you set `destroyMethod = ""`?', ['When close() is slow', 'When the object belongs to somebody else, e.g. from JNDI', 'Always with pools', 'When the bean is lazy'], 1, 'Otherwise you would close a shared object.'],
  ['m', 'What is behind `@EnableScheduling`?', ['A JVM switch', 'A property', 'An @Import of a configuration class', 'A servlet filter'], 2, 'The annotation is a speaking wrapper.'],
  ['m', 'Why should a `@Bean` method for a `BeanPostProcessor` be static?', ['So that the configuration class need not be created too early', 'Because it is called several times', 'Because of thread safety', 'Because it returns an interface'], 0, 'Otherwise beans miss their post-processing.'],
  ['m', 'Two configurations define `@Bean Clock clock()`. What does Spring Boot do?', ['It takes the first one', 'It takes the second one', 'It creates both', 'It stops the start with an error'], 3, 'Overriding is disabled by default in Boot; plain Spring would let the later one win.'],
  ['m', 'What happens with a `final` class with a plain `@Configuration` and `@Bean` methods?', ['It is in lite mode by itself', 'The start fails: may not be final', 'Nothing special', 'The beans are prototypes'], 1, 'No subclass can be generated.'],
  ['m', 'Why should the return type of a `@Bean` method not be `Object`?', ['It does not compile', 'Object has no constructor', 'Spring uses the declared type for the search before the bean exists', 'The bean then has no name'], 2, 'Choose a meaningful, rather concrete type.'],
  ['m', 'Where does `@ConditionalOnMissingBean` work reliably?', ['In auto-configurations, since they are processed after the user’s beans', 'Everywhere', 'Only in tests', 'Only on static methods'], 0, 'Elsewhere the result depends on the order.'],
  ['m', 'What does `@Import(MailConfig.class)` do?', ['It copies the source code', 'It imports static methods', 'It loads an XML file', 'It registers the beans of this configuration, regardless of scanning'], 3, 'Useful for libraries.'],
  ['m', 'What is missing in an object which was created in lite mode by a direct call of a `@Bean` method?', ['Its class', 'Dependency injection, callbacks and closing by the container', 'Its constructor', 'Nothing'], 1, 'For Spring it does not exist.'],
  ['m', 'What is an interface with the method `matches(ConditionContext, AnnotatedTypeMetadata)`?', ['BeanPostProcessor', 'ImportSelector', 'Condition', 'Filter'], 2, 'It is used with @Conditional; @Profile is built on it.'],
  ['m', 'What belongs into a configuration class?', ['Creating and wiring objects', 'Calculating discounts', 'SQL statements', 'Request mappings'], 0, 'It builds and does not calculate.'],
  ['m', 'How do you test the wiring of a single configuration quickly?', ['Only with the entire application', 'Not at all', 'With a load test', 'With a small context or ApplicationContextRunner for this class'], 3, 'This takes milliseconds and shows bad cuts.'],
  ['o', `import org.springframework.context.annotation.*;
class P { static int n; P() { n++; } }
@Configuration class Cfg {
  @Bean P p() { return new P(); }
  @Bean String a() { p(); p(); return "a"; }
}
public class Main {
  public static void main(String[] args) {
    new AnnotationConfigApplicationContext(Cfg.class).close();
    System.out.println(P.n);
  }
}`, ['3', '1', '2', '0'], 1, 'Full mode: the two calls are lookups.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
class P { static int n; P() { n++; } }
@Component class Cfg {
  @Bean P p() { return new P(); }
  @Bean String a() { p(); p(); return "a"; }
}
public class Main {
  public static void main(String[] args) {
    new AnnotationConfigApplicationContext(Cfg.class).close();
    System.out.println(P.n);
  }
}`, ['1', '2', '3', '0'], 2, '@Component instead of @Configuration: lite mode, every call creates.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class P { static int n; P() { n++; } }
record A(P p) {}
record B(P p) {}
@Configuration(proxyBeanMethods = false) class Cfg {
  @Bean P p() { return new P(); }
  @Bean A a(P p) { return new A(p); }
  @Bean B b(P p) { return new B(p); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) {
      System.out.println(P.n + " " + (c.getBean(A.class).p() == c.getBean(B.class).p()));
    }
  }
}`, ['3 false', '3 true', '1 false', '1 true'], 3, 'Parameters come from the container in every mode.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
@Configuration class Full { @Bean String s() { return "x"; } }
@Configuration(proxyBeanMethods = false) class Lite { @Bean String t() { return "y"; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Full.class, Lite.class)) {
      System.out.println((c.getBean(Full.class).getClass() == Full.class) + " " + (c.getBean(Lite.class).getClass() == Lite.class));
    }
  }
}`, ['false true', 'true true', 'true false', 'false false'], 0, 'Only in full mode is the class of the object a generated subclass.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class R { public void close() { System.out.print("close "); } }
@Configuration class Cfg {
  @Bean R one() { return new R(); }
  @Bean(destroyMethod = "") R two() { return new R(); }
}
public class Main {
  public static void main(String[] args) {
    new AnnotationConfigApplicationContext(Cfg.class).close();
    System.out.println("end");
  }
}`, ['end', 'close end', 'close close end', 'end close'], 1, 'close() is guessed, and switched off for two.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
@Configuration class A { @Bean String s() { return "A"; } }
@Configuration class B { @Bean String s() { return "B"; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(A.class, B.class)) { System.out.println(c.getBean("s")); }
  }
}`, ['A', 'An exception', 'B', 'AB'], 2, 'Plain Spring: the later definition replaces the earlier one, silently. Boot forbids it.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
@Configuration final class Cfg { @Bean String s() { return "x"; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.println(c.getBean("s")); }
    catch (Exception e) { System.out.println(e.getMessage().contains("final")); }
  }
}`, ['x', 'false', 'null', 'true'], 3, '“@Configuration class … may not be final. Remove the final modifier to continue.”', { lib: 'Spring Framework 7.1' }],
  ['o', `class Cfg {
  int n;
  Object p() { n++; return new Object(); }
  boolean same() { return p() == p(); }
}
class Sub extends Cfg {
  Object cache;
  @Override Object p() { return cache == null ? cache = super.p() : cache; }
}
public class Main {
  public static void main(String[] args) {
    Cfg a = new Cfg(), b = new Sub();
    System.out.println(a.same() + " " + a.n + " " + b.same() + " " + b.n);
  }
}`, ['false 2 true 1', 'false 2 false 2', 'true 1 true 1', 'false 1 true 2'], 0, 'same() in the base class calls the overridden p(): the trick of full mode.'],
  ['o', `import org.springframework.context.annotation.*;
@Configuration class Mail { @Bean String mail() { return "m"; } }
@Configuration @Import(Mail.class) class App { @Bean String text(String mail) { return "app+" + mail; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(App.class)) { System.out.println(c.getBean("text") + " " + c.getBeansOfType(String.class).size()); }
  }
}`, ['app+m 1', 'app+m 2', 'app+null 1', 'NoSuchBeanDefinitionException'], 1, 'The imported configuration belongs to it.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
@Configuration class Cfg {
  @Bean({"clock", "time"}) StringBuilder x() { return new StringBuilder("12:00"); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) {
      System.out.println((c.getBean("clock") == c.getBean("time")) + " " + c.containsBean("x"));
    }
  }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'The first is the name, the second an alias; the method name no longer counts.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.core.type.AnnotatedTypeMetadata;
class Never implements Condition { public boolean matches(ConditionContext c, AnnotatedTypeMetadata m) { return false; } }
@Configuration class Cfg {
  @Bean String a() { return "a"; }
  @Bean @Conditional(Never.class) String b() { throw new IllegalStateException(); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.println(String.join(",", c.getBeanNamesForType(String.class))); }
  }
}`, ['a,b', 'IllegalStateException', 'b', 'a'], 3, 'If the condition does not apply, there is no definition at all.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class T { void start() { System.out.print("start "); } void stop() { System.out.print("stop "); } }
@Configuration class Cfg {
  @Bean(initMethod = "start", destroyMethod = "stop") T t() { System.out.print("new "); return new T(); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.print("run "); }
  }
}`, ['new start run stop ', 'start new run stop ', 'new run start stop ', 'run new start stop '], 0, 'Initialization belongs to creation, destruction to closing.', { lib: 'Spring Framework 7.1' }],
  ['t', 'What is the difference between `@Bean` methods in a `@Configuration` class and in a `@Component` class?', 'In a @Configuration class Spring generates a CGLIB subclass that overrides the @Bean methods. If one method calls another, the call goes to the context and returns the existing singleton: full mode. In a @Component, or with proxyBeanMethods = false, there is no subclass: lite mode.\nThere a call is an ordinary Java call and creates another object which the container does not manage, for example a second connection pool which nobody closes. If you pass dependencies as method parameters, both modes behave the same.'],
  ['t', 'Why does proxyBeanMethods exist, and when do you set it to false?', 'Generating and loading a subclass for each configuration costs start-up time and memory, prohibits final classes and is awkward for native images. If no @Bean method calls another, this effort brings nothing.\nTherefore Spring Boot sets it to false in all auto-configurations. In my own configurations I can do so as well, provided that all dependencies are passed as parameters. In a team with mixed experience the default true is safer, since an overlooked call then does no damage.'],
  ['t', 'How does CGLIB intercept a call such as this.ds() within the configuration class, whereas @Transactional does not work for this.method()?', 'With @Transactional there are two objects: the proxy and the target. The call arrives at the proxy, which delegates to the target; there `this` is the target, so inner calls bypass the proxy.\nWith @Configuration there is only one object, an instance of the generated subclass. The original code runs in the inherited method with `this` being the subclass, and Java’s dynamic dispatch leads `ds()` to the overridden version. It asks the container and calls super.ds() only if the bean is just being created.'],
  ['t', 'When would you choose a @Bean method over @Component?', 'For classes whose source code is not mine, such as RestClient, ObjectMapper or Clock; if the creation needs several steps, values or conditions; if there are several differently configured objects of the same class; and in libraries which do not want to depend on scanning.\nAlso when the domain is to remain free of Spring annotations. For ordinary services of the application @Service is shorter. Both together for the same class would produce two beans, so I decide per class for one of them.'],
  ['t', 'How do the @Enable annotations work?', 'They carry @Import with a configuration class, an ImportSelector, an ImportBeanDefinitionRegistrar or, since Spring 7, a BeanRegistrar. When Spring processes the configuration class, it follows the meta-annotation and registers the beans behind it. @EnableScheduling imports a post-processor that looks for @Scheduled methods.\nAttributes of the annotation can be read by the imported class through ImportAware. You can do the same for your own library: @EnableMail with @Import(MailConfig.class). In Spring Boot, auto-configuration often makes this step superfluous.'],
  ['t', 'What does Spring do at the end of the context with beans from @Bean methods?', 'It calls the destroy method. If none is stated, it infers it: a public method close() or shutdown() without parameters. So connection pools and clients are closed without further effort. In addition @PreDestroy and DisposableBean are respected, as with every bean.\nIt becomes a problem if the object belongs to someone else, for instance a DataSource from JNDI, or if “shutdown” means shutting down the remote server, as happened with some clients. Then destroyMethod = "" switches off the inference. Prototypes are never destroyed by the container.'],
  ['t', 'Why must a BeanPostProcessor be declared in a static @Bean method?', 'Post-processors are created before all ordinary beans, so that they can process those. A non-static @Bean method belongs to an object of the configuration class; this would have to be created first, together with everything it has injected.\nThese beans come too early: not all post-processors are registered yet, so @Autowired, proxies or transactions may be missing on them, and Spring logs “not eligible for getting processed by all BeanPostProcessors”. A static method needs no object and avoids it. The same applies to BeanFactoryPostProcessors such as the PropertySourcesPlaceholderConfigurer.'],
  ['t', 'What happens if two beans have the same name?', 'In plain Spring a later definition replaces the earlier one from @Bean methods, without an error; which one is later depends on the order of registration. If two scanned classes have the same derived name, the scan throws a ConflictingBeanDefinitionException.\nSpring Boot switches overriding off, so that the start fails and the message names both places. This is good, as silent replacement is hard to find. The remedy is to rename or remove one. For tests there are explicit means such as @TestBean and @MockitoBean.'],
  ['t', 'How do you structure the configuration of a larger application?', 'One class per topic next to the code it wires: PaymentConfig in the package payment, MailConfig in mail, package-private. Shared infrastructure such as Clock or ObjectMapper in a small common class. Values come type-safe from @ConfigurationProperties records.\nThe classes contain no business logic and pass dependencies by parameters. I check each with a small context test. Alternatives depending on environment are chosen by property rather than by many profiles. If a configuration class needs many foreign beans, I see that as a sign of a bad module boundary.'],
  ['t', 'Explain @Conditional and the conditions of Spring Boot.', '@Conditional names a class which implements Condition. Its method matches gets access to the environment, the bean factory and the metadata and decides whether the definition is registered at all. @Profile is an application of it.\nSpring Boot brings a family: @ConditionalOnClass (library on the class path), OnProperty, OnBean and OnMissingBean, OnWebApplication. This gives the behaviour “a sensible default, unless you define something yourself”. Conditions on beans depend on the order of evaluation and belong only in auto-configurations, which are processed last.'],
  ['c', 'The subclass by hand', 'Given is class `ShopConfig` with `Pool pool()`, `Repo orders()` and `Repo users()`. Write the subclass `ShopConfigProxy` so that all calls, including those within `ShopConfig`, return the same object for each method, created at the first call.', `import java.util.*;
class Pool { static int created; Pool() { created++; } }
record Repo(String name, Pool pool) {}
class ShopConfig {
  Pool pool() { return new Pool(); }
  Repo orders() { return new Repo("orders", pool()); }
  Repo users() { return new Repo("users", pool()); }
}
class ShopConfigProxy extends ShopConfig {
}`, `ShopConfig c = new ShopConfigProxy();
checkEq(0, Pool.created, "nothing in advance");
Repo u = c.users(), o = c.orders();
check(u.pool() == o.pool(), "shared pool");
check(c.pool() == u.pool(), "the same from outside");
check(c.orders() == o && c.users() == u, "repositories are singletons too");
checkEq(1, Pool.created, "one pool");
check(new ShopConfigProxy().pool() != c.pool(), "per configuration object");`, `import java.util.*;
import java.util.function.*;
class Pool { static int created; Pool() { created++; } }
record Repo(String name, Pool pool) {}
class ShopConfig {
  Pool pool() { return new Pool(); }
  Repo orders() { return new Repo("orders", pool()); }
  Repo users() { return new Repo("users", pool()); }
}
class ShopConfigProxy extends ShopConfig {
  private final Map<String, Object> beans = new HashMap<>();
  @SuppressWarnings("unchecked")
  private <T> T once(String name, Supplier<T> create) {
    Object b = beans.get(name);
    if (b == null) beans.put(name, b = create.get());
    return (T) b;
  }
  @Override Pool pool() { return once("pool", super::pool); }
  @Override Repo orders() { return once("orders", super::orders); }
  @Override Repo users() { return once("users", super::users); }
}`],
  ['c', 'Beans from methods', 'Write class `Methods` with `static Map<String, Object> beans(Object config)`: for every method marked with `@Bean` of the configuration object, put its result into a `TreeMap` under the method name (or under `value()` if not empty). Parameters are resolved by type from the other beans; each method runs once. Assume that there are no cycles and each type exists once.', `import java.lang.annotation.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Bean { String value() default ""; }
class Methods {
  static Map<String, Object> beans(Object config) { return new TreeMap<>(); }
}
class Demo {
  int runs;
  @Bean String text(Integer number, StringBuilder sb) { return number + sb.toString(); }
  @Bean("n") Integer number() { runs++; return 7; }
  @Bean StringBuilder builder(Integer number) { return new StringBuilder("b" + number); }
  String helper() { return "not a bean"; }
}`, `Demo d = new Demo();
Map<String, Object> m = Methods.beans(d);
checkEq(Set.of("builder", "n", "text"), m.keySet(), "names");
checkEq("7b7", m.get("text"), "parameters");
checkEq(1, d.runs, "each method once");`, `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Bean { String value() default ""; }
class Methods {
  static Map<String, Object> beans(Object config) {
    Map<String, Object> beans = new TreeMap<>();
    for (Method m : config.getClass().getDeclaredMethods()) if (m.isAnnotationPresent(Bean.class)) create(config, m, beans);
    return beans;
  }
  private static Object create(Object config, Method m, Map<String, Object> beans) {
    String name = m.getAnnotation(Bean.class).value().isEmpty() ? m.getName() : m.getAnnotation(Bean.class).value();
    if (beans.containsKey(name)) return beans.get(name);
    Object[] args = new Object[m.getParameterCount()];
    for (int i = 0; i < args.length; i++)
      for (Method other : config.getClass().getDeclaredMethods())
        if (other.isAnnotationPresent(Bean.class) && m.getParameterTypes()[i].isAssignableFrom(other.getReturnType())) args[i] = create(config, other, beans);
    try {
      m.setAccessible(true);
      Object bean = m.invoke(config, args);
      beans.put(name, bean);
      return bean;
    } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
  }
}
class Demo {
  int runs;
  @Bean String text(Integer number, StringBuilder sb) { return number + sb.toString(); }
  @Bean("n") Integer number() { runs++; return 7; }
  @Bean StringBuilder builder(Integer number) { return new StringBuilder("b" + number); }
  String helper() { return "not a bean"; }
}`],
  ['c', 'Closing by guesswork', 'Write class `Closer` with `static String destroyMethod(Object bean, String configured)`: if `configured` is not `null`, return it (`""` means: none, so return `null`). Otherwise return `"close"` or, if missing, `"shutdown"`, if the class has such a **public** method without parameters; otherwise `null`. `static void destroy(Object bean, String configured)` calls it.', `class Closer {
  static String destroyMethod(Object bean, String configured) { return "close"; }
  static void destroy(Object bean, String configured) {}
}
class PoolA { int n; public void close() { n++; } public void shutdown() { n += 100; } }
class PoolB { int n; public void shutdown() { n++; } public void close(boolean force) { n += 100; } public void stop() { n += 10; } }
class PoolC { int n; void close() { n++; } }`, `checkEq("close", Closer.destroyMethod(new PoolA(), null), "close first");
checkEq("shutdown", Closer.destroyMethod(new PoolB(), null), "close has a parameter");
checkEq(null, Closer.destroyMethod(new PoolC(), null), "not public");
checkEq(null, Closer.destroyMethod(new PoolA(), ""), "switched off");
checkEq("stop", Closer.destroyMethod(new PoolB(), "stop"), "configured");
PoolA a = new PoolA(); Closer.destroy(a, null); checkEq(1, a.n, "called"); Closer.destroy(a, ""); checkEq(1, a.n, "not called");
PoolB b = new PoolB(); Closer.destroy(b, "stop"); checkEq(10, b.n, "stop called");
Closer.destroy(new Object(), null);`, `class Closer {
  static String destroyMethod(Object bean, String configured) {
    if (configured != null) return configured.isEmpty() ? null : configured;
    for (String name : new String[]{"close", "shutdown"})
      try { bean.getClass().getMethod(name); return name; } catch (NoSuchMethodException e) { }
    return null;
  }
  static void destroy(Object bean, String configured) {
    String name = destroyMethod(bean, configured);
    if (name == null) return;
    try {
      var m = bean.getClass().getDeclaredMethod(name);
      m.setAccessible(true);
      m.invoke(bean);
    } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
  }
}
class PoolA { int n; public void close() { n++; } public void shutdown() { n += 100; } }
class PoolB { int n; public void shutdown() { n++; } public void close(boolean force) { n += 100; } public void stop() { n += 10; } }
class PoolC { int n; void close() { n++; } }`],
],

'autowiring-qualifiers': [
  ['m', 'By what does `@Autowired` search first?', ['By name', 'By type', 'By package', 'By @Order'], 1, 'Names and qualifiers only narrow down.'],
  ['m', 'Two beans of the same type, no qualifier, no primary, neutral parameter name. Result?', ['The first one registered', 'null', 'NoUniqueBeanDefinitionException at start-up', 'Both as a list'], 2, 'Spring does not guess.'],
  ['m', 'Which annotation has precedence at an injection point?', ['@Qualifier over @Primary', '@Primary over @Qualifier', '@Order over both', 'The later one'], 0, 'The qualifier is a filter, primary only a preference among what remains.'],
  ['m', 'What does `@Fallback` mean?', ['The bean is lazy', 'The bean replaces others in case of errors at run time', 'The bean is a proxy', 'The bean is chosen only if there is no other candidate'], 3, 'The counterpart to @Primary, since Spring 6.2.'],
  ['m', 'Two beans of a type are both `@Primary`. What happens?', ['The first wins', 'An exception: more than one primary', 'Both are ignored', 'The alphabetically first one'], 1, 'The statement is contradictory.'],
  ['m', 'What is the advantage of a qualifier annotation of your own over `@Qualifier("reporting")`?', ['It is faster', 'It needs no bean', 'Typing errors are found by the compiler and usages by the IDE', 'It works without Spring'], 2, 'Strings are checked only at start-up.'],
  ['m', 'What is injected for `List<Check>`?', ['All beans of type Check, sorted by @Order', 'An empty list', 'Only the primary one', 'The bean definitions'], 0, 'This is how chains are assembled.'],
  ['m', 'There is no bean of type `Check`. What happens with an `@Autowired` **field** `List<Check> checks`?', ['An empty list', 'null', 'A list with null', 'NoSuchBeanDefinitionException'], 3, 'Only constructors and @Bean methods receive an empty list in this case.'],
  ['m', 'What is the key in an injected `Map<String, Payment>`?', ['The class name', 'The bean name', 'The qualifier value only', 'The order'], 1, 'So give the beans speaking names.'],
  ['m', 'After an update to Spring 6.1 or later the choice by parameter name no longer works. What is missing?', ['@EnableNames', 'A new JDK', 'The compiler option -parameters', 'An interface'], 2, 'Spring no longer reads names from debug information.'],
  ['m', 'What does `@Resource` search for first?', ['The name', 'The type', 'The primary bean', 'A file'], 0, 'Only then for the type.'],
  ['m', 'Which of these is **not** suitable for an optional dependency?', ['Optional<Tracker>', 'ObjectProvider<Tracker>', '@Nullable Tracker', '@Primary Tracker'], 3, 'Primary says nothing about existence.'],
  ['m', 'What does `provider.getIfAvailable(NoTracker::new)` return if there is no Tracker bean?', ['null', 'A new NoTracker', 'An exception', 'An empty Optional'], 1, 'The supplier provides the substitute.'],
  ['m', 'Beans `OrderRepo implements Repo<Order>` and `UserRepo implements Repo<User>`. What does the parameter `Repo<User> r` receive?', ['An exception because of two candidates', 'OrderRepo', 'UserRepo', 'A random one'], 2, 'Spring takes the type arguments into account.'],
  ['m', 'What is a good way of choosing the payment by a value from the request?', ['Map<String, Payment> and a lookup', '@Primary', '@Qualifier with the value from the request', '@Profile'], 0, 'Qualifiers are fixed when the application starts.'],
  ['m', 'Why may `@Qualifier` on a field be lost with Lombok’s `@RequiredArgsConstructor`?', ['Lombok deletes fields', 'Spring does not know Lombok', 'Constructors cannot have qualifiers', 'The generated constructor parameter does not carry it without configuration'], 3, 'lombok.copyableAnnotations helps.'],
  ['m', 'In which order are beans without `@Order` in a list with others that have one?', ['First', 'At the end', 'Alphabetically in between', 'They are missing'], 1, 'They have the lowest precedence.'],
  ['m', 'A second `DataSource` is added. Which step keeps the existing automatic configuration running?', ['Delete the first one', '@Lazy on both', '@Primary on the main one', '@Order on both'], 2, 'Or defaultCandidate = false on the second.'],
  ['m', 'What does `@Autowired(required = false)` on a setter do if there is no bean?', ['The setter is not called', 'It is called with null', 'An exception', 'The bean is not created'], 0, 'The default value set in the class remains.'],
  ['m', 'What corresponds to `@Qualifier` in jakarta.inject?', ['@Inject', '@Singleton', '@Provider', '@Named'], 3, 'Spring understands both.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface P {}
@Component @Primary class A implements P {}
@Component class B implements P {}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(A.class, B.class)) { System.out.println(c.getBean(P.class).getClass().getSimpleName()); }
  }
}`, ['B', 'A', 'NoUniqueBeanDefinitionException', 'P'], 1, 'Primary also applies to getBean by type.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface P {}
@Component @Primary class A implements P {}
@Component class B implements P {}
@Component class S { S(@Qualifier("b") P a) { System.out.println(a.getClass().getSimpleName()); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, S.class).close(); }
}`, ['A', 'An exception', 'B', 'S'], 2, 'The qualifier beats the primary and the parameter name.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface P {}
@Component class A implements P {}
@Component @Primary class B implements P {}
@Component class S { S(P a) { System.out.println(a.getClass().getSimpleName()); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, S.class).close(); }
}`, ['A', 'An exception', 'Both', 'B'], 3, 'The name is asked only if no preference decides.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import java.util.List;
interface H { char id(); }
@Component @Order(3) class X implements H { public char id() { return 'x'; } }
@Component class Y implements H { public char id() { return 'y'; } }
@Component @Order(-1) class Z implements H { public char id() { return 'z'; } }
@Component class S { S(List<H> hs) { for (H h : hs) System.out.print(h.id()); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(X.class, Y.class, Z.class, S.class).close(); }
}`, ['zxy', 'xyz', 'yzx', 'zyx'], 0, 'Small numbers first, beans without an order last.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface T { String n(); }
@Component class S { S(ObjectProvider<T> p) { System.out.println(p.getIfAvailable(() -> () -> "none").n() + " " + p.stream().count()); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(S.class).close(); }
}`, ['null 0', 'none 0', 'none 1', 'An exception'], 1, 'The provider itself is always injected; it may find nothing.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import java.util.*;
interface P {}
@Component("card") class A implements P {}
@Component("cash") class B implements P {}
@Component class S { S(Map<String, P> m) { System.out.println(new TreeMap<>(m).firstKey() + " " + m.containsKey("a") + " " + m.size()); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, S.class).close(); }
}`, ['a true 2', 'card true 2', 'card false 2', 'cash false 1'], 2, 'The keys are the given names and not the class names.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface T {}
@Component class S {
  String info = "default";
  @Autowired(required = false) void set(T t) { info = "set"; }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(S.class)) { System.out.println(c.getBean(S.class).info); }
  }
}`, ['set', 'null', 'NoSuchBeanDefinitionException', 'default'], 3, 'Without a bean the setter is not called at all.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface P {}
@Component @Fallback class A implements P {}
@Component class B implements P {}
@Component class S { S(P a, java.util.List<P> all) { System.out.println(a.getClass().getSimpleName() + " " + all.size()); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, S.class).close(); }
}`, ['B 2', 'A 2', 'B 1', 'A 1'], 0, 'The fallback steps back in a choice but belongs to the list.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
record Bean(String name, boolean primary, Set<String> qualifiers) {}
public class Main {
  static String pick(List<Bean> c, String q) {
    var l = c.stream().filter(b -> q == null || b.qualifiers().contains(q) || b.name().equals(q)).toList();
    if (l.size() == 1) return l.get(0).name();
    var p = l.stream().filter(Bean::primary).toList();
    return p.size() == 1 ? p.get(0).name() : "?" + l.size();
  }
  public static void main(String[] args) {
    var beans = List.of(new Bean("a", true, Set.of()), new Bean("b", false, Set.of("x")), new Bean("c", false, Set.of("x")));
    System.out.println(pick(beans, null) + " " + pick(beans, "b") + " " + pick(beans, "x"));
  }
}`, ['a b a', 'a b ?2', '?3 b ?2', 'a a a'], 1, 'For x two remain after the filter, and the primary one is not among them.'],
  ['o', `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface R<T> {}
@Component class A implements R<Integer> {}
@Component class B implements R<String> {}
@Component class S { S(R<String> r, java.util.List<R<?>> all) { System.out.println(r.getClass().getSimpleName() + " " + all.size()); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, S.class).close(); }
}`, ['A 2', 'B 1', 'B 2', 'An exception'], 2, 'R<String> fits only B, R<?> fits both.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.*;
interface P {}
@Component class A implements P {}
@Component class B implements P {}
@Component class S { S(ObjectProvider<P> p) { System.out.println(p.getIfUnique() == null); try { p.getIfAvailable(); } catch (NoUniqueBeanDefinitionException e) { System.out.println("2"); } } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, S.class).close(); }
}`, ['false\n2', 'true', 'false', 'true\n2'], 3, 'getIfUnique returns null with several, getIfAvailable throws.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class D {}
@Component class S {
  final String how;
  S() { how = "default"; }
  @Autowired S(D d) { how = "with D"; }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(S.class, D.class)) { System.out.println(c.getBean(S.class).how); }
  }
}`, ['with D', 'default', 'null', 'An exception'], 0, 'With several constructors @Autowired marks the right one.', { lib: 'Spring Framework 7.1' }],
  ['t', 'How does Spring resolve a dependency when there are several candidates?', 'First all beans are determined that fit the type, including generic type arguments, and those excluded from autowiring are left out. A qualifier at the injection point filters them. If one remains, it is taken.\nOtherwise: exactly one @Primary; else exactly one that is not marked @Fallback; else the one whose name equals the parameter or field name, provided the names were compiled in with -parameters; else the highest @Priority. If nothing decides, a NoUniqueBeanDefinitionException stops the start. Collections receive all candidates instead.'],
  ['t', 'When do you use @Primary, and when @Qualifier?', '@Primary is put on the bean by its provider and means: this is the normal case. Existing users need not be changed, and only those who want something else say so. Good for a main database or a main client. There may be only one.\n@Qualifier is put at the place of use and chooses deliberately; it has precedence over @Primary. Good if there is no natural default. Often I combine them: primary for the usual one and a qualifier annotation for the special one. If nearly every user needs a qualifier, the types may be too general.'],
  ['t', 'Why write a qualifier annotation of your own?', '`@Qualifier("reporting")` is a string: a typing error shows only at start-up, renaming overlooks it, and usages cannot be searched for reliably. An annotation `@Reporting`, itself marked with @Qualifier and kept at run time, is checked by the compiler and expresses the meaning.\nIt is put on the bean or the @Bean method and at the injection point. It can have attributes, for example a region. I introduce it as soon as a qualifier is used in several places, typically for a second database with template and transaction manager.'],
  ['t', 'How do you use injected lists and maps to make code extensible?', 'A parameter `List<DiscountRule>` receives all beans of this type in the order of @Order. The service iterates over them; a new rule is a new class, and the service remains unchanged. Filters, validators and handlers in Spring itself are built like this.\nA `Map<String, Payment>` contains the bean names as keys, so that the choice can be made by a value at run time instead of with a switch. More robust is to build the map from a list yourself, with a key method in the interface and a check for duplicates, so that bean names do not become part of the public interface.'],
  ['t', 'Which possibilities are there for optional dependencies?', '`Optional<T>` as a parameter, a parameter marked @Nullable, a setter with `@Autowired(required = false)`, and `ObjectProvider<T>`. The provider is the most flexible: it offers defaults, gives access only when needed, and works with several candidates or prototypes.\nOften it is better to avoid the option: a null object which implements the interface and does nothing makes the dependency mandatory and the code free of conditions. In a library this would be marked @Fallback or created with @ConditionalOnMissingBean, so that the application can replace it.'],
  ['t', 'What is the difference between @Autowired, @Inject and @Resource?', '@Autowired belongs to Spring and resolves by type, with the attribute required. @Inject from jakarta.inject does practically the same but has no required attribute; @Named is its qualifier. @Resource from jakarta.annotation looks first for a bean with the name of the field or the stated name and only then for the type; it does not work on constructors.\nSpring supports all three by post-processors. In a Spring project I use constructor injection without an annotation, since with only one constructor none is needed. The standard annotations make sense in code which is also to run in CDI.'],
  ['t', 'A colleague renames a constructor parameter, and the application no longer starts. Explain.', 'There are several beans of the same type, and neither qualifier nor primary. Spring used the last resort: the name of the parameter was the same as a bean name. By renaming, this accidental agreement has been lost, and the resolution is ambiguous.\nIt would be worse with a @Primary or if the new name matched another bean: then the application starts with a different implementation. Therefore I do not rely on names but put a qualifier there. A similar effect occurs if the build suddenly compiles without -parameters, since then all parameters are called arg0, arg1.'],
  ['t', 'How do you configure two databases in Spring Boot?', 'I define two DataSource beans with separate property prefixes. The main one gets @Primary so that the automatic configuration of JPA, JdbcTemplate and transactions uses it. The second gets a qualifier annotation, or is declared with `@Bean(defaultCandidate = false)`, so that it does not get in the way of anything.\nFor the second I create a JdbcTemplate or EntityManagerFactory and a transaction manager of its own with the same qualifier, and name it in @Transactional. Important: there is no common transaction over both; if that is needed, I choose an outbox pattern rather than distributed transactions.'],
  ['t', 'What is ObjectProvider good for?', 'It is injected like a dependency but fetches the bean only when a method is called. With getIfAvailable and getIfUnique it handles missing or ambiguous candidates, with stream and orderedStream it gives all of them, and getObject can be called repeatedly.\nUses: optional dependencies in configuration classes, a fresh prototype in a singleton at each call, postponing expensive beans, and as a last resort breaking a cycle. In contrast to ApplicationContext.getBean the type remains visible in the constructor, and in a test I can easily supply a fake.'],
  ['t', 'What is @Fallback, and how does it differ from @ConditionalOnMissingBean?', '@Fallback (Spring 6.2) marks a bean that steps back as soon as another candidate of the type exists. It is always registered, appears in lists and maps, can be addressed with a qualifier, and is chosen when it is alone. The decision is made at each injection point.\n@ConditionalOnMissingBean from Boot decides at start-up whether the bean is registered at all; this depends on the order of evaluation and is reliable only in auto-configurations. For a simple default implementation in a module or in tests @Fallback is easier to understand, for expensive infrastructure the condition is better, as nothing is created unnecessarily.'],
  ['c', 'Resolution by rules', 'Write class `Resolver` with `record Cand(String name, boolean primary, boolean fallback, Set<String> qualifiers)` (given) and `static String resolve(List<Cand> candidates, String qualifier, String parameterName)`: first filter by the qualifier (if not `null`: contained in `qualifiers` or equal to the name), then one left → its name; exactly one primary; exactly one non-fallback; name equal to the parameter. Return `"none"` without candidates, `"ambiguous"` if undecided or several are primary.', `import java.util.*;
class Resolver {
  record Cand(String name, boolean primary, boolean fallback, Set<String> qualifiers) {}
  static String resolve(List<Cand> candidates, String qualifier, String parameterName) {
    return candidates.isEmpty() ? "none" : candidates.get(0).name();
  }
}`, `Resolver.Cand a = new Resolver.Cand("a", true, false, Set.of()), b = new Resolver.Cand("b", false, false, Set.of("online")),
  c = new Resolver.Cand("c", false, false, Set.of("online")), f = new Resolver.Cand("f", false, true, Set.of());
checkEq("none", Resolver.resolve(List.of(), null, "x"), "none");
checkEq("none", Resolver.resolve(List.of(a), "zz", "a"), "qualifier fits nobody");
checkEq("a", Resolver.resolve(List.of(b, a), null, "b"), "primary before name");
checkEq("b", Resolver.resolve(List.of(a, b), "online", "x"), "qualifier before primary");
checkEq("b", Resolver.resolve(List.of(a, b), "b", "x"), "qualifier by name");
checkEq("b", Resolver.resolve(List.of(f, b), null, "f"), "fallback steps back");
checkEq("f", Resolver.resolve(List.of(f), null, "x"), "fallback alone");
checkEq("c", Resolver.resolve(List.of(b, c), null, "c"), "by name");
checkEq("ambiguous", Resolver.resolve(List.of(b, c), "online", "x"), "ambiguous");
checkEq("ambiguous", Resolver.resolve(List.of(a, new Resolver.Cand("a2", true, false, Set.of())), null, "a"), "two primaries");`, `import java.util.*;
class Resolver {
  record Cand(String name, boolean primary, boolean fallback, Set<String> qualifiers) {}
  static String resolve(List<Cand> candidates, String qualifier, String parameterName) {
    List<Cand> l = candidates.stream().filter(c -> qualifier == null || c.name().equals(qualifier) || c.qualifiers().contains(qualifier)).toList();
    if (l.isEmpty()) return "none";
    if (l.size() == 1) return l.get(0).name();
    List<Cand> p = l.stream().filter(Cand::primary).toList();
    if (p.size() == 1) return p.get(0).name();
    if (p.size() > 1) return "ambiguous";
    List<Cand> n = l.stream().filter(c -> !c.fallback()).toList();
    if (n.size() == 1) return n.get(0).name();
    return l.stream().map(Cand::name).filter(parameterName::equals).findFirst().orElse("ambiguous");
  }
}`],
  ['c', 'Handlers instead of a switch', 'Given `interface Exporter { String format(); String export(String data); }`. Write class `Exports` with constructor `Exports(List<Exporter> all)` (two with the same format, ignoring case → `IllegalStateException`) and `String export(String format, String data)` (format ignoring case; unknown → `IllegalArgumentException` whose message contains the known formats sorted, e.g. `[csv, json]`).', `import java.util.*;
interface Exporter { String format(); String export(String data); }
class Exports {
  Exports(List<Exporter> all) {}
  String export(String format, String data) {
    return switch (format) { case "csv" -> data + ";"; default -> data; };
  }
}
record Fmt(String format, String mark) implements Exporter { public String export(String d) { return mark + d + mark; } }`, `Exports e = new Exports(List.of(new Fmt("json", "j"), new Fmt("CSV", "c")));
checkEq("jxj", e.export("json", "x"), "json"); checkEq("cxc", e.export("Csv", "x"), "ignore case");
String m = null; try { e.export("pdf", "x"); } catch (IllegalArgumentException x) { m = x.getMessage(); }
check(m != null && m.contains("[csv, json]"), "known formats: " + m);
boolean dup = false; try { new Exports(List.of(new Fmt("a", ""), new Fmt("A", ""))); } catch (IllegalStateException x) { dup = true; }
check(dup, "duplicate");`, `import java.util.*;
interface Exporter { String format(); String export(String data); }
class Exports {
  private final Map<String, Exporter> byFormat = new TreeMap<>();
  Exports(List<Exporter> all) {
    for (Exporter e : all)
      if (byFormat.put(e.format().toLowerCase(Locale.ROOT), e) != null) throw new IllegalStateException("twice: " + e.format());
  }
  String export(String format, String data) {
    Exporter e = byFormat.get(format.toLowerCase(Locale.ROOT));
    if (e == null) throw new IllegalArgumentException("unknown " + format + ", known: " + byFormat.keySet());
    return e.export(data);
  }
}
record Fmt(String format, String mark) implements Exporter { public String export(String d) { return mark + d + mark; } }`],
  ['c', 'A small ObjectProvider', 'Write class `Provider<T>` with constructor `Provider(List<Supplier<T>> candidates)` and the methods `T getObject()` (0 or more than 1 → `IllegalStateException`), `T getIfAvailable(Supplier<T> other)` (0 → `other`, several → `IllegalStateException`), `T getIfUnique()` (otherwise `null`) and `Stream<T> stream()`. Candidates are only created when needed.', `import java.util.*;
import java.util.function.*;
import java.util.stream.*;
class Provider<T> {
  Provider(List<Supplier<T>> candidates) {}
  T getObject() { return null; }
  T getIfAvailable(Supplier<T> other) { return null; }
  T getIfUnique() { return null; }
  Stream<T> stream() { return Stream.empty(); }
}`, `int[] made = {0};
Supplier<String> s = () -> "s" + ++made[0];
Provider<String> none = new Provider<>(List.of()), one = new Provider<>(List.of(s)), two = new Provider<>(List.of(s, s));
checkEq(0, made[0], "nothing created yet");
checkEq("s1", one.getObject(), "one"); checkEq("s2", one.getIfAvailable(() -> "x"), "available"); checkEq("s3", one.getIfUnique(), "unique");
checkEq("x", none.getIfAvailable(() -> "x"), "substitute"); checkEq(null, none.getIfUnique(), "none"); checkEq(null, two.getIfUnique(), "several");
checkEq(3, made[0], "two.getIfUnique creates nothing");
int bad = 0;
try { none.getObject(); } catch (IllegalStateException e) { bad++; }
try { two.getObject(); } catch (IllegalStateException e) { bad++; }
try { two.getIfAvailable(() -> "x"); } catch (IllegalStateException e) { bad++; }
checkEq(3, bad, "exceptions");
checkEq(List.of("s4", "s5"), two.stream().toList(), "all");`, `import java.util.*;
import java.util.function.*;
import java.util.stream.*;
class Provider<T> {
  private final List<Supplier<T>> candidates;
  Provider(List<Supplier<T>> candidates) { this.candidates = candidates; }
  T getObject() {
    if (candidates.size() != 1) throw new IllegalStateException("expected 1, found " + candidates.size());
    return candidates.get(0).get();
  }
  T getIfAvailable(Supplier<T> other) { return candidates.isEmpty() ? other.get() : getObject(); }
  T getIfUnique() { return candidates.size() == 1 ? getObject() : null; }
  Stream<T> stream() { return candidates.stream().map(Supplier::get); }
}`],
],

'bean-scopes': [
  ['m', 'What is the default scope of a Spring bean?', ['singleton', 'prototype', 'request', 'application'], 0, 'One object per bean name and context.'],
  ['m', 'What does singleton mean in Spring?', ['One object per JVM', 'One object per bean name and container', 'One object per class', 'A private constructor'], 1, 'Two beans of the same class with different names are two objects.'],
  ['m', 'When is a prototype bean created?', ['At start-up', 'Once on first use', 'With each request to the container', 'With each method call'], 2, 'That is, with each getBean and each injection.'],
  ['m', 'Who calls `@PreDestroy` of a prototype bean?', ['The container when closing', 'The garbage collector', 'The injected bean', 'Nobody'], 3, 'The container does not keep the object. You have to clean up yourself.'],
  ['m', 'A prototype is injected into a singleton. What is the problem?', ['The singleton keeps the same instance for ever', 'The start fails', 'The prototype is null', 'The singleton becomes a prototype'], 0, 'The injection happens once only.'],
  ['m', 'Which is the clearest way of getting a new prototype with each call?', ['@Primary', 'ObjectProvider<T>.getObject()', 'static new', '@Order'], 1, 'The dependency remains visible in the constructor.'],
  ['m', 'How does `@Lookup` work?', ['By a ThreadLocal', 'By a JNDI search', 'Spring overrides the method in a generated subclass', 'By the parameter name'], 2, 'So class and method must not be final.'],
  ['m', 'What is injected into a singleton for a `@SessionScope` bean?', ['The bean of the first user', 'null until the first request', 'A list of all sessions', 'A proxy that determines the target with each call'], 3, 'At start-up there is no session at all.'],
  ['m', 'What does “No thread-bound request found” point to?', ['A request-scoped bean is used outside an HTTP request', 'A missing controller', 'A deadlock', 'An expired session'], 0, 'Typically in @Async methods or scheduled tasks.'],
  ['m', 'Where is a session-scoped bean stored?', ['In the singleton map', 'As an attribute of the HTTP session', 'In a cookie', 'In the database'], 1, 'Hence memory and replication have to be considered.'],
  ['m', 'Which field is dangerous in a `@Service`?', ['private final OrderRepo repo', 'private static final int MAX', 'private Customer current', 'private final Clock clock'], 2, 'It is changed by each request and shared by all.'],
  ['m', 'What happens with a scoped proxy (`TARGET_CLASS`) on a **prototype** bean?', ['The proxy keeps one instance', 'It is forbidden', 'One per thread', 'Each method call receives a new instance'], 3, 'State is therefore lost between two calls.'],
  ['m', 'You see in the debugger that a field of an injected request-scoped bean is empty, although it has been set. Why?', ['You see the fields of the proxy, not of the target', 'The setter is broken', 'The bean was destroyed', 'The debugger is wrong'], 0, 'Only method calls are forwarded.'],
  ['m', 'Which statement about singletons and thread safety is right?', ['Spring synchronises all singletons', 'A singleton without changeable state is safe', 'A singleton is always unsafe', '@Service makes it safe'], 1, 'Immutable dependencies can be shared without danger.'],
  ['m', 'Where does the data of a single request belong?', ['In fields of the controller', 'In static variables', 'In parameters and local variables', 'In the ApplicationContext'], 2, 'These exist once per call.'],
  ['m', 'What is the core of the interface `Scope`?', ['start() and stop()', 'lock and unlock', 'open and close', 'get(name, factory): return the stored object or create one'], 3, 'A map with a rule for its lifetime.'],
  ['m', 'What does `@ApplicationScope` refer to?', ['One object per ServletContext', 'One per user', 'One per JVM for all applications', 'One per thread'], 0, 'The bean is an attribute of the ServletContext.'],
  ['m', 'How do you change a bean to the scope prototype?', ['@Prototype', '@Scope("prototype")', '@Bean(new = true)', '@Lazy'], 1, 'Or with the constant ConfigurableBeanFactory.SCOPE_PROTOTYPE.'],
  ['m', 'What is often simpler than a prototype bean?', ['A static variable', 'A session bean', 'Creating the object with new in the method', 'A second context'], 2, 'If no injected dependencies are needed, or they can be passed on.'],
  ['m', 'A singleton counts hits with `int hits; hits++`. What happens under load?', ['An exception', 'Spring makes it atomic', 'Nothing, int is atomic', 'Counts are lost'], 3, 'Read, add and write are three steps. AtomicLong or LongAdder helps.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Scope("prototype") class P { static int n; P() { n++; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(P.class)) {
      System.out.print(P.n);
      c.getBean(P.class); c.getBean(P.class);
      System.out.println(P.n);
    }
  }
}`, ['11', '13', '02', '01'], 2, 'Prototypes are not created at start-up but with each getBean.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Scope("prototype") class P { int v; }
@Component class S { final P p; S(P p) { this.p = p; } int next() { return ++p.v; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(P.class, S.class)) {
      S s = c.getBean(S.class);
      s.next(); s.next();
      System.out.println(s.next() + " " + c.getBean(P.class).v);
    }
  }
}`, ['1 0', '3 3', '1 1', '3 0'], 3, 'The singleton keeps its P; getBean yields a fresh one.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Scope("prototype") class P { int v; }
@Component class S { final ObjectProvider<P> p; S(ObjectProvider<P> p) { this.p = p; } int next() { return ++p.getObject().v; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(P.class, S.class)) {
      S s = c.getBean(S.class);
      System.out.println(s.next() + " " + s.next() + " " + s.next());
    }
  }
}`, ['1 1 1', '1 2 3', '0 0 0', '1 2 1'], 0, 'Each getObject creates a new P whose v starts at 0.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class X {}
class Cfg { @Bean X a() { return new X(); } @Bean X b() { return new X(); } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) {
      System.out.println((c.getBean("a") == c.getBean("a")) + " " + (c.getBean("a") == c.getBean("b")));
    }
  }
}`, ['true true', 'true false', 'false false', 'false true'], 1, 'One object per name, not per class.', { lib: 'Spring Framework 7.1' }],
  ['o', `import jakarta.annotation.PreDestroy;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { @PreDestroy void d() { System.out.print("A"); } }
@Component @Scope("prototype") class B { @PreDestroy void d() { System.out.print("B"); } }
public class Main {
  public static void main(String[] args) {
    var c = new AnnotationConfigApplicationContext(A.class, B.class);
    c.getBean(B.class);
    c.close();
    System.out.println(".");
  }
}`, ['AB.', 'B.', 'A.', '.'], 2, 'Only the singleton is cleaned up by the container.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS) class P { int v; int inc() { return ++v; } }
@Component class S { final P p; S(P p) { this.p = p; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(P.class, S.class)) {
      P p = c.getBean(S.class).p;
      p.inc();
      System.out.println(p.inc() + " " + p.v);
    }
  }
}`, ['2 2', '2 0', '1 1', '1 0'], 3, 'Each call has a new target, and the field read is that of the proxy.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Lookup;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Scope("prototype") class P {}
@Component abstract class S { @Lookup abstract P p(); }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(P.class, S.class)) {
      S s = c.getBean(S.class);
      System.out.println((s.p() != null) + " " + (s.p() == s.p()));
    }
  }
}`, ['true false', 'true true', 'false true', 'An exception: S is abstract'], 0, 'Spring generates a concrete subclass whose method asks the container.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
import java.util.*;
import java.util.function.*;
class Scopes {
  final Map<String, Object> singletons = new HashMap<>();
  final Map<String, Supplier<Object>> recipes = new HashMap<>();
  final Set<String> prototypes = new HashSet<>();
  Object get(String n) { return prototypes.contains(n) ? recipes.get(n).get() : singletons.computeIfAbsent(n, k -> recipes.get(k).get()); }
}
public class Main {
  public static void main(String[] args) {
    int[] i = {0};
    var s = new Scopes();
    s.recipes.put("a", () -> ++i[0]); s.recipes.put("b", () -> ++i[0]);
    s.prototypes.add("b");
    System.out.println(s.get("a") + " " + s.get("b") + " " + s.get("a") + " " + s.get("b"));
  }
}`, ['1 2 3 4', '1 2 1 3', '1 2 1 2', '1 1 1 1'], 1, 'a is stored, b is created anew each time.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.support.SimpleThreadScope;
import org.springframework.stereotype.Component;
@Component @Scope("thread") class T {}
public class Main {
  public static void main(String[] args) throws Exception {
    var c = new AnnotationConfigApplicationContext();
    c.getBeanFactory().registerScope("thread", new SimpleThreadScope());
    c.register(T.class); c.refresh();
    Object[] o = new Object[1];
    Thread t = new Thread(() -> o[0] = c.getBean(T.class));
    t.start(); t.join();
    System.out.println((c.getBean(T.class) == c.getBean(T.class)) + " " + (o[0] == c.getBean(T.class)));
  }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'One object per thread.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Scope("request") class R {}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(R.class)) {
      System.out.print("started ");
      c.getBean(R.class);
    } catch (IllegalStateException e) { System.out.println("no scope"); }
  }
}`, ['no scope', 'started', 'An exception at start-up', 'started no scope'], 3, 'The scope is only looked up at creation; a plain context does not know request.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.ObjectProvider;
@Component @Scope("prototype") class P { final String s; P(String s) { this.s = s; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(P.class)) {
      ObjectProvider<P> p = c.getBeanProvider(P.class);
      System.out.println(p.getObject("x").s + p.getObject("y").s);
    }
  }
}`, ['xy', 'xx', 'yy', 'An exception: no String bean'], 0, 'getObject can pass constructor arguments to a prototype.', { lib: 'Spring Framework 7.1' }],
  ['o', `class Service {
  private int total;
  int sum(int... xs) { for (int x : xs) total += x; return total; }
}
public class Main {
  public static void main(String[] args) {
    Service singleton = new Service();
    System.out.println(singleton.sum(1, 2) + " " + singleton.sum(1, 2) + " " + new Service().sum(1, 2));
  }
}`, ['3 3 3', '3 6 3', '3 6 9', '6 6 3'], 1, 'In the shared object the total of the previous call is still there.'],
  ['t', 'Which bean scopes are there, and what are their lifetimes?', 'singleton, the default: one object per bean name and context, created at start-up and destroyed on closing. prototype: a new object with each request to the container, which does not manage its end. In web applications also request (one per HTTP request), session (one per HTTP session) and application (one per ServletContext); there is also websocket.\nFurther scopes can be registered through the interface Scope, for example thread or the refresh scope of Spring Cloud. In practice more than 95 % are singletons, because services have no state.'],
  ['t', 'Are singleton beans thread-safe?', 'Not by themselves. Spring creates exactly one object and lets all threads work with it without any synchronisation. It is safe if it has no changeable state: final fields with dependencies that are themselves stateless or thread-safe. Values of the request live in parameters and local variables.\nTypical mistakes: a field for the current user, a simple counter, a SimpleDateFormat, a HashMap as a cache. Solutions are local variables, AtomicLong or LongAdder, DateTimeFormatter, ConcurrentHashMap or a real cache. Making the method synchronized would be correct but would let all requests wait for one another.'],
  ['t', 'What happens if a prototype is injected into a singleton? Name solutions.', 'The singleton is created once, and at that moment one prototype is created and injected. Afterwards the singleton always uses this one, so the prototype behaves as a singleton.\nSolutions: inject ObjectProvider<T> and call getObject() in the method, my first choice. Or a method with @Lookup, which Spring overrides in a subclass. Or getBean on the context, which ties the class to Spring. A scoped proxy is usually wrong here, as it creates a new object with every single method call. Often the best solution is not to use a bean: create the object in the method with new and pass the dependencies.'],
  ['t', 'What is a scoped proxy?', 'An object of a generated subclass (or of an interface) which is injected in place of a short-lived bean. It lives as long as its user. With each method call it asks the scope for the current target object, for example the cart of the current session, and forwards the call.\nThis makes it possible to inject session or request beans into singletons. Consequences: fields must not be accessed directly, class and methods must not be final, equals and getClass refer to the proxy, and outside the scope the call fails. Alternatively one injects an ObjectProvider, which makes the access visible.'],
  ['t', 'How does Spring’s singleton differ from the singleton design pattern?', 'In the pattern the class itself ensures that there is only one object: a private constructor and a static access method. This applies per class loader, the dependency is hidden, and it is hard to replace in tests.\nWith Spring the container takes care of it: the class is ordinary and could be created as often as you like. There is one object per bean name and context; two beans of the same class are possible. Dependencies arrive through constructors, so tests can pass other implementations. Both have in common that all threads share the object and that changeable state is dangerous.'],
  ['t', 'Where would you keep a shopping basket in a Spring application?', 'Certainly not in a field of a service. A @SessionScope bean is the quickest: one object per user, injected as a proxy. Disadvantages: it occupies memory on the server, is lost on restart, and with several instances needs sticky sessions or replication; besides, two simultaneous requests of a user share it.\nFor a real shop I would store it in the database or in Redis under the user or an anonymous basket number. Then services remain stateless, the basket survives restarts and is available on all devices. With Spring Session one can also move the HTTP session to Redis without changing the code.'],
  ['t', 'A request-scoped bean throws “Scope request is not active for the current thread”. Why?', 'The request scope finds the current request through a ThreadLocal, which the DispatcherServlet or a filter sets. If the code runs in another thread, such as in an @Async method, in a CompletableFuture, in a scheduled job or a message listener, there is no request there.\nThe solution is to read the required values before changing thread and to pass them as parameters. Copying the request attributes to the other thread is risky, because the request may already have ended. Information needed everywhere, such as a correlation number, I hand over deliberately with a TaskDecorator or with context propagation.'],
  ['t', 'Why does the container not call destruction methods for prototypes?', 'It would have to remember each prototype it has created, and they could not be released by the garbage collector: a memory leak, since the container does not know when the user is finished. So it gives up responsibility after handing over the object. Initialisation methods, on the other hand, are called normally.\nIf a prototype holds resources, the user has to close them: let the class implement AutoCloseable and use try-with-resources. If that is easily forgotten, the design is questionable; better a singleton that manages the resource, such as a pool, and short-lived objects without resources.'],
  ['t', 'What would you pay attention to in a review regarding scopes?', 'Fields in services, controllers and configuration classes that are not final: each must be justified. Collections as fields, even final ones, if they are changed at run time. Request data that is stored in fields. Static changeable variables.\nFurther: prototypes injected directly into singletons; session beans holding large objects or not being serialisable; request-scoped beans used in asynchronous code; prototypes with resources but without closing. And whether an unusual scope is needed at all; most of the time a parameter or an object created in the method is simpler.'],
  ['t', 'How would you write a scope of your own, and when is it worthwhile?', 'You implement org.springframework.beans.factory.config.Scope. get(name, factory) determines the current context, for example the tenant, looks in its map and creates the object with the factory if needed. remove deletes it, and registerDestructionCallback stores the actions for cleaning up, which I run at the end of the context. It is registered with registerScope on the BeanFactory, and the beans receive a scoped proxy.\nIt is worthwhile if many beans depend on the same context and this context has a clear beginning and end. Otherwise an explicit map with a key is easier to understand and to test.'],
  ['c', 'A thread-safe statistics service', 'This singleton has shared state. Rewrite `Stats` so that it can be used by many threads: `void hit(String page)`, `long hits(String page)` (unknown: 0) and `String report(List<String> pages)`, which gives `page=count` separated by `, ` and must not keep anything in fields between calls.', `import java.util.*;
class Stats {
  private final Map<String, Long> hits = new HashMap<>();
  private String line = "";
  void hit(String page) { hits.put(page, hits(page) + 1); }
  long hits(String page) { return hits.getOrDefault(page, 0L); }
  String report(List<String> pages) {
    for (String p : pages) line += (line.isEmpty() ? "" : ", ") + p + "=" + hits(p);
    return line;
  }
}`, `Stats s = new Stats();
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 5000; k++) s.hit("/a"); }); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq(20000L, s.hits("/a"), "no lost hits"); checkEq(0L, s.hits("/x"), "unknown");
checkEq("/a=20000, /x=0", s.report(List.of("/a", "/x")), "report");
checkEq("/x=0", s.report(List.of("/x")), "nothing left over from the previous call");
for (var f : Stats.class.getDeclaredFields()) check(java.lang.reflect.Modifier.isFinal(f.getModifiers()), "field must be final: " + f.getName());`, `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.stream.*;
class Stats {
  private final Map<String, LongAdder> hits = new ConcurrentHashMap<>();
  void hit(String page) { hits.computeIfAbsent(page, p -> new LongAdder()).increment(); }
  long hits(String page) { LongAdder a = hits.get(page); return a == null ? 0 : a.sum(); }
  String report(List<String> pages) { return pages.stream().map(p -> p + "=" + hits(p)).collect(Collectors.joining(", ")); }
}`],
  ['c', 'A container with two scopes', 'Write class `Mini` with `void singleton(String name, Supplier<?> s)`, `void prototype(String name, Supplier<?> s)`, `Object get(String name)` (unknown → `NoSuchElementException`) and `void close()`. Singletons are created on first use and kept. `close` calls `close()` on all **created** singletons that are `AutoCloseable`, in **reverse** order of creation; prototypes are not touched.', `import java.util.*;
import java.util.function.*;
class Mini {
  void singleton(String name, Supplier<?> s) {}
  void prototype(String name, Supplier<?> s) {}
  Object get(String name) { return null; }
  void close() {}
}`, `Mini m = new Mini(); List<String> log = new ArrayList<>();
m.singleton("a", () -> { log.add("+a"); return (AutoCloseable) () -> log.add("-a"); });
m.singleton("b", () -> { log.add("+b"); return (AutoCloseable) () -> log.add("-b"); });
m.singleton("never", () -> { log.add("+never"); return (AutoCloseable) () -> log.add("-never"); });
m.singleton("text", () -> new StringBuilder("t"));
m.prototype("p", () -> { log.add("+p"); return (AutoCloseable) () -> log.add("-p"); });
check(m.get("a") == m.get("a"), "singleton"); m.get("text"); m.get("b");
check(m.get("p") != m.get("p"), "prototype");
boolean ex = false; try { m.get("zz"); } catch (NoSuchElementException e) { ex = true; } check(ex, "unknown");
m.close();
checkEq(List.of("+a", "+b", "+p", "+p", "-b", "-a"), log, "order");`, `import java.util.*;
import java.util.function.*;
class Mini {
  private final Map<String, Supplier<?>> singletons = new HashMap<>(), prototypes = new HashMap<>();
  private final SequencedMap<String, Object> created = new LinkedHashMap<>();
  void singleton(String name, Supplier<?> s) { singletons.put(name, s); }
  void prototype(String name, Supplier<?> s) { prototypes.put(name, s); }
  Object get(String name) {
    if (prototypes.containsKey(name)) return prototypes.get(name).get();
    if (!singletons.containsKey(name)) throw new NoSuchElementException(name);
    Object o = created.get(name);
    if (o == null) created.put(name, o = singletons.get(name).get());
    return o;
  }
  void close() {
    for (Object o : created.sequencedValues().reversed())
      if (o instanceof AutoCloseable c) try { c.close(); } catch (Exception e) { System.err.println(e); }
  }
}`],
  ['c', 'A scoped proxy by hand', 'Given `interface Cart { void add(String item); List<String> items(); }`. Write `class SessionCart implements Cart` with constructor `SessionCart(Supplier<String> currentSession, Supplier<Cart> factory)`: every method call goes to the cart of the current session, which is created with the factory on first use. No session (`null`) → `IllegalStateException`. `void end(String session)` discards the cart.', `import java.util.*;
import java.util.function.*;
interface Cart { void add(String item); List<String> items(); }
class ListCart implements Cart {
  private final List<String> l = new ArrayList<>();
  public void add(String i) { l.add(i); } public List<String> items() { return List.copyOf(l); }
}
class SessionCart implements Cart {
  SessionCart(Supplier<String> currentSession, Supplier<Cart> factory) {}
  public void add(String item) {}
  public List<String> items() { return List.of(); }
  void end(String session) {}
}`, `String[] cur = {"anna"}; int[] made = {0};
SessionCart c = new SessionCart(() -> cur[0], () -> { made[0]++; return new ListCart(); });
checkEq(0, made[0], "nothing created yet");
c.add("lamp"); cur[0] = "ben"; c.add("drill"); c.add("saw");
checkEq(List.of("drill", "saw"), c.items(), "ben"); cur[0] = "anna"; checkEq(List.of("lamp"), c.items(), "anna");
checkEq(2, made[0], "one per session");
c.end("anna"); checkEq(List.of(), c.items(), "new after end"); checkEq(3, made[0], "created again");
cur[0] = null; boolean ex = false; try { c.items(); } catch (IllegalStateException e) { ex = true; } check(ex, "no session");`, `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
interface Cart { void add(String item); List<String> items(); }
class ListCart implements Cart {
  private final List<String> l = new ArrayList<>();
  public void add(String i) { l.add(i); } public List<String> items() { return List.copyOf(l); }
}
class SessionCart implements Cart {
  private final Supplier<String> currentSession; private final Supplier<Cart> factory;
  private final Map<String, Cart> carts = new ConcurrentHashMap<>();
  SessionCart(Supplier<String> currentSession, Supplier<Cart> factory) { this.currentSession = currentSession; this.factory = factory; }
  private Cart target() {
    String s = currentSession.get();
    if (s == null) throw new IllegalStateException("no session");
    return carts.computeIfAbsent(s, k -> factory.get());
  }
  public void add(String item) { target().add(item); }
  public List<String> items() { return target().items(); }
  void end(String session) { carts.remove(session); }
}`],
],

'bean-lifecycle': [
  ['m', 'What comes directly after the constructor?', ['@PostConstruct', 'Injection of fields and setters', 'The proxy', 'ContextRefreshedEvent'], 1, 'With constructor injection this step is unnecessary.'],
  ['m', 'In which order do the initialisation callbacks run?', ['initMethod, @PostConstruct, afterPropertiesSet', 'afterPropertiesSet, initMethod, @PostConstruct', '@PostConstruct, afterPropertiesSet, initMethod', 'Undefined'], 2, 'Annotation, interface, configured method.'],
  ['m', 'A method with `javax.annotation.PostConstruct` is not called in Spring 7. Why?', ['Only the jakarta.annotation package is supported', 'It must be public', 'It must be static', '@Component is missing'], 0, 'The annotation is simply ignored, without a message.'],
  ['m', 'Why does `@Transactional` have no effect in a method called from `@PostConstruct` of the same bean?', ['The database is missing', 'Transactions are read-only there', '@PostConstruct swallows it', 'The proxy does not exist yet, and the call goes through this'], 3, 'The proxy is created only after initialisation.'],
  ['m', 'Where does work belong that should load data in a transaction after start-up?', ['In the constructor', 'In an ApplicationRunner', 'In a static block', 'In setBeanName'], 1, 'There the proxies exist, and the application is started.'],
  ['m', 'Which method does Spring recognise automatically as a destroy method for an `@Bean` object?', ['finalize()', 'end()', 'close() or shutdown()', 'stop()'], 2, 'They must be public and without parameters.'],
  ['m', 'How do you prevent the automatic closing of a `@Bean` object?', ['@Bean(destroyMethod = "")', '@NoClose', '@Lazy', 'final'], 0, 'For objects which somebody else manages.'],
  ['m', 'In which situation does `@PreDestroy` **not** run?', ['SIGTERM with Spring Boot', 'context.close()', 'Ctrl+C with Spring Boot', 'kill -9'], 3, 'The process is ended by the operating system without notice.'],
  ['m', 'What happens if `@PostConstruct` throws an exception?', ['It is logged only', 'The start of the context fails', 'The bean is null', 'It is tried again'], 1, 'Beans already created are destroyed again.'],
  ['m', 'What does `@DependsOn("migration")` do?', ['Injects the bean migration', 'Runs a migration', 'Creates the bean migration beforehand and destroys it afterwards', 'Makes the bean lazy'], 2, 'For dependencies that cannot be seen in the code.'],
  ['m', 'What is the disadvantage of `@Lazy` on many beans?', ['Configuration errors only show up in operation', 'More memory', 'Slower start', 'Beans are created twice'], 0, 'Fail fast at the start is lost.'],
  ['m', 'What is `SmartLifecycle` made for?', ['Faster beans', 'Lazy creation', 'Transactions', 'Components that run permanently and start and stop in phases'], 3, 'For example message consumers or servers.'],
  ['m', 'With `SmartLifecycle`: what starts first and stops last?', ['The highest phase', 'The lowest phase', 'The bean with the longest name', 'The web server'], 1, 'The web server has a high phase: it starts late and stops early.'],
  ['m', 'What may stand in the place of the original bean after step `postProcessAfterInitialization`?', ['Nothing, it is fixed', 'A copy', 'A proxy', 'A BeanDefinition'], 2, 'The processor returns the object that is registered.'],
  ['m', 'What does a pod that takes 40 s in `@PostConstruct` risk?', ['Being killed and restarted as not started', 'Losing data', 'A deadlock', 'A wrong profile'], 0, 'Start-up and liveness checks have time limits.'],
  ['m', 'Which event signals in Spring Boot that everything, including the runners, is done?', ['ContextRefreshedEvent', 'ContextClosedEvent', 'ApplicationStartingEvent', 'ApplicationReadyEvent'], 3, 'It comes after the ApplicationRunner beans.'],
  ['m', 'What is the best place for mandatory checks with constructor injection?', ['In destroy()', 'In the constructor itself', 'In the first request', 'In a BeanFactoryPostProcessor'], 1, 'All dependencies are there as parameters.'],
  ['m', 'What has to hold for `terminationGracePeriodSeconds` in Kubernetes?', ['It has to be 0', 'It has to be smaller than the shutdown limit', 'It has to be larger than the shutdown limit of the application', 'It does not matter'], 2, 'Otherwise the process is killed while still finishing requests.'],
  ['m', 'What does `setBeanName` of `BeanNameAware` provide?', ['The name of this bean in the container', 'The class name', 'The name of the profile', 'The names of all beans'], 0, 'Called after injection and before initialisation.'],
  ['m', 'Counters are only written to the database in `@PreDestroy`. What do you criticise?', ['The method must be static', 'Databases are always closed by then', 'It is too slow', 'After a crash or kill -9 the data is lost'], 3, 'Cleaning up is not a guarantee.'],
  ['o', `import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A implements InitializingBean {
  A() { System.out.print("1"); }
  public void afterPropertiesSet() { System.out.print("2"); }
  @PostConstruct void p() { System.out.print("3"); }
}
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class).close(); System.out.println(); }
}`, ['123', '132', '312', '321'], 1, '@PostConstruct comes before the interface.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;
@Component class D {}
@Component class A {
  @Autowired D d;
  A() { System.out.print((d == null) + " "); }
  @PostConstruct void p() { System.out.println(d == null); }
}
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, D.class).close(); }
}`, ['false false', 'true true', 'true false', 'false true'], 2, 'Between the two lies the injection.', { lib: 'Spring Framework 7.1' }],
  ['o', `import jakarta.annotation.PreDestroy;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class Z { @PreDestroy void d() { System.out.print("Z"); } }
@Component class A { A(Z z) {} @PreDestroy void d() { System.out.print("A"); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(Z.class, A.class).close(); System.out.println("."); }
}`, ['AZ.', 'ZA.', 'A.', 'Z.'], 0, 'A uses Z and is therefore destroyed first.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class P { public void close() { System.out.print("close "); } public void shutdown() { System.out.print("shutdown "); } }
class C { @Bean P p() { return new P(); } @Bean(destroyMethod = "") P q() { return new P(); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(C.class).close(); System.out.println("end"); }
}`, ['close shutdown end', 'end', 'close close end', 'close end'], 3, 'close takes precedence over shutdown, and q is excluded.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Lazy class L { L() { System.out.print("L "); } }
@Component class E { E() { System.out.print("E "); } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(L.class, E.class)) { System.out.print("ready "); c.getBean(L.class); c.getBean(L.class); }
    System.out.println();
  }
}`, ['L E ready', 'E ready L', 'E ready L L', 'ready E L'], 1, 'Lazy is created on first use, once.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { A() { System.out.print("A"); } }
@Component @DependsOn("c") class B { B() { System.out.print("B"); } }
@Component class C { C() { System.out.print("C"); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class, C.class).close(); System.out.println(); }
}`, ['ABC', 'CAB', 'ACB', 'BCA'], 2, 'In order of registration, but C is brought forward for B.', { lib: 'Spring Framework 7.1' }],
  ['o', `import jakarta.annotation.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { @PreDestroy void d() { System.out.print("cleaned "); } }
@Component class B { B(A a) {} @PostConstruct void p() { throw new IllegalStateException("no"); } }
public class Main {
  public static void main(String[] args) {
    try { new AnnotationConfigApplicationContext(A.class, B.class); System.out.println("ok"); }
    catch (RuntimeException e) { System.out.println("failed"); }
  }
}`, ['failed', 'ok', 'cleaned ok', 'cleaned failed'], 3, 'If the start fails, the beans created so far are destroyed.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.*;
class Cfg {
  @Bean static BeanPostProcessor p() {
    return new BeanPostProcessor() {
      public Object postProcessAfterInitialization(Object b, String n) { return b instanceof String s ? s.toUpperCase() : b; }
    };
  }
  @Bean String hi() { return "hi"; }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.println(c.getBean("hi")); }
  }
}`, ['HI', 'hi', 'null', 'An exception'], 0, 'What the processor returns becomes the bean.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
class Life {
  final Deque<String> open = new ArrayDeque<>();
  void create(String n) { open.push(n); }
  String close() { String s = ""; while (!open.isEmpty()) s += open.pop(); return s; }
}
public class Main {
  public static void main(String[] args) {
    Life l = new Life();
    for (String n : List.of("pool", "repo", "web")) l.create(n.substring(0, 1));
    System.out.println(l.close() + l.close().length());
  }
}`, ['prw0', 'wrp0', 'wrp3', 'prw3'], 1, 'A stack yields the reverse order; afterwards it is empty.'],
  ['o', `import java.util.*;
import org.springframework.context.SmartLifecycle;
import org.springframework.context.annotation.*;
record Part(String n, int phase) implements SmartLifecycle {
  static java.util.Set<String> on = new java.util.HashSet<>();
  public void start() { on.add(n); System.out.print("+" + n); }
  public void stop() { on.remove(n); System.out.print("-" + n); }
  public boolean isRunning() { return on.contains(n); }
  public int getPhase() { return phase; }
}
class Cfg { @Bean Part a() { return new Part("a", 5); } @Bean Part b() { return new Part("b", 1); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(Cfg.class).close(); System.out.println(); }
}`, ['+a+b-b-a', '+b+a-b-a', '+b+a-a-b', '+a+b-a-b'], 2, 'Low phases start first and stop last.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class R implements AutoCloseable { public void open() { System.out.print("open "); } public void close() { System.out.print("close "); } }
class Cfg { @Bean(initMethod = "open") R r() { System.out.print("new "); return new R(); } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.print("use "); }
    System.out.println();
  }
}`, ['new use open close', 'open new use close', 'new open use', 'new open use close'], 3, 'Creation and initialisation at start-up, close on closing.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.*;
import org.springframework.stereotype.Component;
import jakarta.annotation.*;
@Component class A {
  @PreDestroy void d() { System.out.print("destroy "); }
  @org.springframework.context.event.EventListener void e(ContextClosedEvent e) { System.out.print("closed "); }
}
public class Main {
  public static void main(String[] args) {
    var c = new AnnotationConfigApplicationContext(A.class);
    c.close(); c.close();
    System.out.println(c.isActive());
  }
}`, ['closed destroy false', 'destroy closed false', 'closed destroy closed destroy false', 'closed destroy true'], 0, 'The event comes first, while the beans are still usable; closing twice does no harm.', { lib: 'Spring Framework 7.1' }],
  ['t', 'Describe the life cycle of a Spring bean.', 'From the bean definition the container creates the object through constructor or factory method, then injects fields and setters. Aware interfaces are called, such as BeanNameAware and ApplicationContextAware. Then each BeanPostProcessor runs before initialisation; one of them calls @PostConstruct. Next come afterPropertiesSet and the configured init method. Afterwards the post-processors run again and can replace the bean by a proxy.\nThe bean is in use until the context is closed. Then SmartLifecycle components stop, and in reverse order of creation @PreDestroy, destroy and the destroy method follow. Prototypes are only initialised, not destroyed.'],
  ['t', 'What is @PostConstruct for, and what does not belong in it?', 'It is called once when all dependencies have been injected. It is good for checks of the configuration, derived values or a small cache. With constructor injection the constructor often serves as well.\nWhat does not belong in it: long or remote operations, since they block the start and couple it to other systems; and work that relies on proxies, i.e. @Transactional, @Async or @Cacheable, because the proxy is created afterwards and the call goes through this. Such work I move into an ApplicationRunner or a listener for ApplicationReadyEvent. Note also the package jakarta.annotation.'],
  ['t', 'How can you run code after the start of a Spring Boot application?', 'With a bean of type ApplicationRunner or CommandLineRunner: it runs after the context has been refreshed and the web server started, before the application is reported as ready. Several are sorted with @Order. Alternatively @EventListener for ApplicationReadyEvent, which comes after the runners.\nBoth run on the main thread; an exception in a runner ends the application, which is right for mandatory preparations. Lasting tasks belong into an executor or a SmartLifecycle component. If several instances start at the same time, they all run the code; migrations thus need a lock, as Flyway has, or a job of their own.'],
  ['t', 'How do you release resources in a Spring application?', 'For my own classes with @PreDestroy or by implementing AutoCloseable. For library objects declared with @Bean, Spring finds a public close or shutdown method by itself; a different name is stated with destroyMethod, and an empty string prevents the call. Destruction takes place in reverse order, so that dependencies are still usable.\nExecutors should be beans so that they are stopped, with a waiting time for running jobs. Components with a permanent task implement SmartLifecycle. And nothing important may depend on cleaning up, since it does not run with kill -9 or a crash.'],
  ['t', 'Why does @Transactional not work when called from @PostConstruct?', 'Transactions are added by a proxy around the bean. This proxy is created by a BeanPostProcessor after initialisation, that is, after @PostConstruct. At this moment there is only the raw object, and the call goes through `this` directly to the method without starting a transaction.\nEven later a call via `this` would have no effect. Solutions: move the work into an ApplicationRunner that calls the injected bean, i.e. the proxy; use a TransactionTemplate explicitly; or move the transactional method into another bean, which is already finished and wrapped when it is injected.'],
  ['t', 'What happens in an orderly shutdown of a Spring Boot application?', 'On SIGTERM the JVM runs the shutdown hook, which closes the context. A ContextClosedEvent is published, then the SmartLifecycle components stop in descending phases: the web server refuses new requests and waits for running ones, consumers fetch no new messages. Each phase has a time limit, 30 seconds by default.\nThen the singletons are destroyed in reverse order: @PreDestroy, closing pools and connections. Afterwards the process ends, provided no non-daemon thread of its own is still running. In Kubernetes the grace period has to be longer than these limits, and a short waiting time helps until the load balancer has removed the pod.'],
  ['t', 'When do you use SmartLifecycle instead of @PostConstruct and @PreDestroy?', 'When a component works actively and permanently: it fetches messages, polls a directory or opens a server. Started in @PostConstruct, it would begin while other beans are still missing, and in @PreDestroy it would stop when the closing is already in progress.\nSmartLifecycle.start is called only when all singletons are finished, and stop before any bean is destroyed. With phases I determine the order: consumers start after the infrastructure and stop before it. The stop with a callback allows waiting for running work, up to the time limit. Spring Kafka, the web server and the schedulers use the same mechanism.'],
  ['t', 'What do @DependsOn and @Lazy do, and when do you use them?', '@DependsOn forces a bean to be created beforehand and destroyed afterwards, although there is no injection. This is needed for effects which are not visible in the code, for example a driver that has to be registered. It is better to make the dependency visible by injecting it.\n@Lazy creates a singleton only on first use; at an injection point a proxy is injected, which fetches the bean later. This can speed up the start or break a cycle. The price: errors appear in operation, and the first request is slow. In production I therefore rarely use it, and not globally.'],
  ['t', 'Which role does the BeanPostProcessor play in the life cycle?', 'It is called twice for each bean: before and after initialisation. With it Spring implements many of its own features: @Autowired and @Value, @PostConstruct and @PreDestroy, and above all AOP, where the processor returns a proxy in place of the bean after initialisation.\nConsequences: post-processors are created very early, before the normal beans; beans which they need are therefore not processed by all the processors, and Spring logs a hint about it. They should be declared in static @Bean methods and have few dependencies. Writing one yourself is rare, for example for measuring or for an annotation of your own.'],
  ['t', 'A pod needs up to 30 seconds to end and often gets killed. How do you proceed?', 'First I look at the log of the shutdown: which phase takes how long. Typical causes: a thread of our own that is not a daemon and never ends, an executor not declared as a bean, long-running requests or jobs, consumers waiting for messages.\nMeasures: stop every thread deliberately and react to interrupts; pools as beans with a limited waiting time; long jobs divided into resumable steps. Then adjust the limits: the shutdown limit of Spring smaller than the grace period of Kubernetes. A thread dump during shutdown quickly shows who is still running. Data must be safe even when killed, by transactions and idempotent processing.'],
  ['c', 'Life cycle by annotation', 'Given the annotations `@Init` and `@Destroy` on parameterless methods. Write class `Life` with `<T> T start(T bean)`, which calls all `@Init` methods of the class (including private ones) and remembers the bean, and `void close()`, which calls `@Destroy` in **reverse** order of starting. An exception from `@Init` is passed on as `IllegalStateException` with the original as cause, and the bean is not remembered. `close` a second time does nothing.', `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Init {}
@Retention(RetentionPolicy.RUNTIME) @interface Destroy {}
class Life {
  <T> T start(T bean) { return bean; }
  void close() {}
}
class Res {
  static List<String> log = new ArrayList<>();
  final String n; final boolean bad;
  Res(String n, boolean bad) { this.n = n; this.bad = bad; }
  @Init private void up() { if (bad) throw new IllegalArgumentException("bad " + n); log.add("+" + n); }
  @Destroy private void down() { log.add("-" + n); }
}`, `Res.log.clear(); Life l = new Life();
Res a = new Res("a", false); check(l.start(a) == a, "returns the bean"); l.start(new Res("b", false)); l.start("no annotations");
Throwable cause = null; try { l.start(new Res("c", true)); } catch (IllegalStateException e) { cause = e.getCause(); }
check(cause instanceof IllegalArgumentException, "original as cause: " + cause);
l.close(); l.close();
checkEq(List.of("+a", "+b", "-b", "-a"), Res.log, "order");`, `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Init {}
@Retention(RetentionPolicy.RUNTIME) @interface Destroy {}
class Life {
  private final Deque<Object> started = new ArrayDeque<>();
  <T> T start(T bean) { call(bean, Init.class); started.push(bean); return bean; }
  void close() { while (!started.isEmpty()) call(started.pop(), Destroy.class); }
  private static void call(Object bean, Class<? extends Annotation> a) {
    for (Method m : bean.getClass().getDeclaredMethods()) {
      if (!m.isAnnotationPresent(a)) continue;
      try { m.setAccessible(true); m.invoke(bean); }
      catch (InvocationTargetException e) { throw new IllegalStateException(m.getName() + " failed", e.getCause()); }
      catch (IllegalAccessException e) { throw new IllegalStateException(e); }
    }
  }
}
class Res {
  static List<String> log = new ArrayList<>();
  final String n; final boolean bad;
  Res(String n, boolean bad) { this.n = n; this.bad = bad; }
  @Init private void up() { if (bad) throw new IllegalArgumentException("bad " + n); log.add("+" + n); }
  @Destroy private void down() { log.add("-" + n); }
}`],
  ['c', 'Creation order', 'Write `static List<String> order(SequencedMap<String, List<String>> dependsOn)`: the order of creation. The beans are gone through in the order of the map; before each bean its dependencies are created (recursively, in the order stated), each only once. Unknown dependency → `NoSuchElementException`; cycle → `IllegalStateException`.', `import java.util.*;
class Start {
  static List<String> order(SequencedMap<String, List<String>> dependsOn) {
    return new ArrayList<>(dependsOn.keySet());
  }
}`, `var m = new LinkedHashMap<String, List<String>>();
m.put("web", List.of("service", "metrics")); m.put("service", List.of("repo")); m.put("repo", List.of("pool")); m.put("pool", List.of()); m.put("metrics", List.of());
checkEq(List.of("pool", "repo", "service", "metrics", "web"), Start.order(m), "order");
checkEq(List.of(), Start.order(new LinkedHashMap<>()), "empty");
var u = new LinkedHashMap<String, List<String>>(); u.put("a", List.of("x"));
boolean e1 = false; try { Start.order(u); } catch (NoSuchElementException e) { e1 = true; } check(e1, "unknown");
var c = new LinkedHashMap<String, List<String>>(); c.put("a", List.of("b")); c.put("b", List.of("a"));
boolean e2 = false; try { Start.order(c); } catch (IllegalStateException e) { e2 = true; } check(e2, "cycle");`, `import java.util.*;
class Start {
  static List<String> order(SequencedMap<String, List<String>> dependsOn) {
    var done = new LinkedHashSet<String>();
    for (String b : dependsOn.keySet()) create(b, dependsOn, done, new HashSet<>());
    return List.copyOf(done);
  }
  private static void create(String b, Map<String, List<String>> deps, Set<String> done, Set<String> inCreation) {
    if (done.contains(b)) return;
    if (!deps.containsKey(b)) throw new NoSuchElementException(b);
    if (!inCreation.add(b)) throw new IllegalStateException("currently in creation: " + b);
    for (String d : deps.get(b)) create(d, deps, done, inCreation);
    inCreation.remove(b);
    done.add(b);
  }
}`],
  ['c', 'Stopping with a limit', 'Write class `Shutdown` with `void add(int phase, String name, int seconds)` (time the component needs to stop) and `List<String> stop(int limit)`: phases in **descending** order; the components of a phase stop in parallel, in the result sorted by name; one that needs more than `limit` seconds is listed as `"name!"` (cut off). `int duration(int limit)`: the total time, per phase the longest, at most `limit`.', `import java.util.*;
class Shutdown {
  void add(int phase, String name, int seconds) {}
  List<String> stop(int limit) { return List.of(); }
  int duration(int limit) { return 0; }
}`, `Shutdown s = new Shutdown();
checkEq(List.of(), s.stop(30), "empty"); checkEq(0, s.duration(30), "empty");
s.add(0, "metrics", 1); s.add(300, "web", 12); s.add(200, "scheduler", 45); s.add(200, "consumer", 5);
checkEq(List.of("web", "consumer", "scheduler!", "metrics"), s.stop(30), "order");
checkEq(43, s.duration(30), "12 + 30 + 1"); checkEq(58, s.duration(60), "12 + 45 + 1");
checkEq(List.of("web", "consumer", "scheduler", "metrics"), s.stop(45), "exactly at the limit is enough");`, `import java.util.*;
class Shutdown {
  private final TreeMap<Integer, TreeMap<String, Integer>> phases = new TreeMap<>(Comparator.reverseOrder());
  void add(int phase, String name, int seconds) { phases.computeIfAbsent(phase, p -> new TreeMap<>()).put(name, seconds); }
  List<String> stop(int limit) {
    List<String> r = new ArrayList<>();
    for (var parts : phases.values()) parts.forEach((n, sec) -> r.add(sec > limit ? n + "!" : n));
    return r;
  }
  int duration(int limit) {
    return phases.values().stream().mapToInt(p -> Math.min(limit, Collections.max(p.values()))).sum();
  }
}`],
],

'post-processors-events': [
  ['m', 'What is the difference between BeanFactoryPostProcessor and BeanPostProcessor?', ['None, only the name', 'The first changes definitions, the second finished objects', 'The first is for factories, the second for services', 'The first runs at the end'], 1, 'Recipe versus dish.'],
  ['m', 'How often is a `BeanPostProcessor` called for a bean?', ['Twice: before and after initialisation', 'Once', 'With each method call', 'Only on closing'], 0, 'In the second call proxies are usually created.'],
  ['m', 'Which component processes `@Configuration`, `@Bean` and `@ComponentScan`?', ['The Java compiler', 'A BeanPostProcessor', 'ConfigurationClassPostProcessor, a BeanFactoryPostProcessor', 'The DispatcherServlet'], 2, 'It registers further definitions.'],
  ['m', 'Why should you not call `getBean` in a BeanFactoryPostProcessor?', ['It is private', 'It is slow', 'It creates a second bean', 'The bean would be created before the BeanPostProcessors and lack injection and proxies'], 3, 'It would remain half finished for ever.'],
  ['m', 'Why are post-processors declared in **static** `@Bean` methods?', ['So that the configuration class need not be created early', 'Because they have no state', 'For speed', 'Because of the garbage collector'], 0, 'Otherwise the configuration itself would miss the post-processing.'],
  ['m', 'What does `@Transactional` need so that it works at all?', ['A static method', 'A BeanPostProcessor that puts a proxy in front', 'An event', 'A BeanNameAware'], 1, 'With `new` there is therefore no transaction.'],
  ['m', 'Which class must an event in Spring extend?', ['ApplicationEvent', 'Serializable', 'None, any object is possible', 'Record'], 2, 'ApplicationEvent is only needed in old code.'],
  ['m', 'What determines which events a `@EventListener` method receives?', ['The method name', 'The bean name', '@Order', 'The type of its parameter'], 3, 'Or the classes stated in the annotation.'],
  ['m', 'A listener throws an exception. What happens with a synchronous listener?', ['It reaches the publisher, and further listeners are not called', 'It is logged only', 'It is tried three times', 'The context closes'], 0, 'It behaves like a method call.'],
  ['m', 'When does a `@TransactionalEventListener` run by default?', ['Before the commit', 'After the commit', 'After a rollback', 'Immediately'], 1, 'The phase AFTER_COMMIT is the default.'],
  ['m', 'What happens with a `@TransactionalEventListener` if **no** transaction is running?', ['It runs immediately', 'An exception', 'It is not called, unless fallbackExecution = true', 'A transaction is started'], 2, 'A popular cause of “my listener does nothing”.'],
  ['m', 'What happens if a listener method returns an object?', ['It is ignored', 'publishEvent returns it', 'A compile error', 'It is published as a new event'], 3, 'With null nothing is published.'],
  ['m', 'Three instances of the application are running. Who receives an event from `publishEvent`?', ['Only listeners in the same JVM', 'All three', 'One at random', 'The leader'], 0, 'For the others one needs a message system.'],
  ['m', 'Which is a good event name?', ['SendConfirmationMail', 'OrderPlaced', 'OrderEventHandler', 'DoOrder'], 1, 'An event is a fact in the past tense.'],
  ['m', 'After the commit a process crashes before the mail listener has run. How do you guarantee the mail nevertheless?', ['@Order(1)', 'A larger thread pool', 'Store the event in the same transaction (outbox)', 'synchronized'], 2, 'Then it is found again after the restart.'],
  ['m', 'Why can an ordinary bean not receive the `ApplicationEnvironmentPreparedEvent`?', ['It is private', 'It is asynchronous', 'It needs @Order', 'It is published before there are beans'], 3, 'Such listeners are registered with the SpringApplication.'],
  ['m', 'When is a direct method call better than an event?', ['If the caller needs the result', 'If several modules are interested', 'If the receivers are unknown', 'Never'], 0, 'Events do not return anything.'],
  ['m', 'What makes a listener run in the background?', ['@EventListener alone', '@Async together with @EnableAsync', '@Order(100)', '@Lazy'], 1, 'Then exceptions no longer reach the publisher either.'],
  ['m', 'What should `postProcessAfterInitialization` return if the bean is of no concern?', ['null', 'A copy', 'The bean itself', 'Its class'], 2, 'So it stays unchanged.'],
  ['m', 'A listener writes to the database after the commit, but nothing is saved. What is the reason?', ['Listeners must not write', 'The event is too large', '@Order is missing', 'The old transaction is over; it needs REQUIRES_NEW'], 3, 'In the phase AFTER_COMMIT nothing more is committed.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
record E(String s) {}
@Component class L { @EventListener void on(E e) { System.out.print(e.s() + " "); } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(L.class)) {
      c.publishEvent(new E("a")); System.out.print("b "); c.publishEvent("c");
    }
    System.out.println("d");
  }
}`, ['a b c d', 'a b d', 'b a d', 'b d a'], 1, 'Synchronous, and nobody listens for the String.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
@Component class L {
  @EventListener @Order(2) void a(Integer i) { System.out.print("a" + i); }
  @EventListener @Order(1) void b(Number n) { System.out.print("b" + n); }
  @EventListener @Order(3) void c(Long l) { System.out.print("c" + l); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(L.class)) { c.publishEvent(5); }
    System.out.println();
  }
}`, ['a5b5', 'a5b5c5', 'b5a5', 'a5'], 2, 'Number is a supertype of Integer, Long is not; b comes first by @Order.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
@Component class L {
  @EventListener Integer a(String s) { System.out.print("s"); return s.length(); }
  @EventListener void b(Integer i) { System.out.print(i); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(L.class)) { c.publishEvent("xyz"); c.publishEvent(7); }
    System.out.println();
  }
}`, ['s37', 's7', '3s7', 's377'], 0, 'The length is published as a new event.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
@Component class L {
  @EventListener @Order(1) void a(String s) { System.out.print("1"); }
  @EventListener @Order(2) void b(String s) { throw new IllegalStateException("2"); }
  @EventListener @Order(3) void c(String s) { System.out.print("3"); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(L.class)) { c.publishEvent("x"); System.out.println("ok"); }
    catch (IllegalStateException e) { System.out.println("!" + e.getMessage()); }
  }
}`, ['13ok', '1ok', '13!2', '1!2'], 3, 'The third listener is skipped, and the publisher gets the exception.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.config.*;
import org.springframework.context.annotation.*;
class A { A() { System.out.print("A "); } }
class Cfg {
  @Bean static BeanFactoryPostProcessor f() { return bf -> System.out.print("F "); }
  @Bean static BeanPostProcessor p() { return new BeanPostProcessor() { public Object postProcessBeforeInitialization(Object b, String n) { if (b instanceof A) System.out.print("P "); return b; } }; }
  @Bean A a() { return new A(); }
}
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(Cfg.class).close(); System.out.println(); }
}`, ['A F P', 'F A P', 'F P A', 'P F A'], 1, 'Definitions, object, treatment of the object.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
record Paid(int amount) {}
@Component class L { @EventListener(condition = "#p.amount >= 100") void on(Paid p) { System.out.print(p.amount() + " "); } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(L.class)) { for (int a : new int[] {99, 100, 250}) c.publishEvent(new Paid(a)); }
    System.out.println(".");
  }
}`, ['99 100 250 .', '.', '100 250 .', '250 .'], 2, 'The condition is checked for each event.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.config.*;
import org.springframework.context.annotation.*;
class Cfg {
  @Bean static BeanPostProcessor p() { return new BeanPostProcessor() {
    public Object postProcessAfterInitialization(Object b, String n) { return b instanceof Integer i ? (Object) (i * 2) : b; } }; }
  @Bean Integer five() { return 5; }
  @Bean String text(Integer i) { return "=" + i; }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.println(c.getBean("text")); }
  }
}`, ['=10', '=5', '=20', 'An exception'], 0, 'Other beans receive the replaced object too.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.support.*;
class D {}
class A { @Autowired D d; }
public class Main {
  public static void main(String[] args) {
    var f = new DefaultListableBeanFactory();
    f.registerBeanDefinition("d", new RootBeanDefinition(D.class));
    f.registerBeanDefinition("a", new RootBeanDefinition(A.class));
    System.out.println(f.getBean(A.class).d != null);
  }
}`, ['true', 'An exception: D is missing', 'null', 'false'], 3, 'Without the responsible BeanPostProcessor nobody evaluates @Autowired.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
import java.util.function.*;
class Bus {
  final Map<Class<?>, List<Consumer<Object>>> m = new LinkedHashMap<>();
  void on(Class<?> t, Consumer<Object> c) { m.computeIfAbsent(t, k -> new ArrayList<>()).add(c); }
  int publish(Object e) { int n = 0; for (var x : m.entrySet()) if (x.getKey().isInstance(e)) for (var c : x.getValue()) { c.accept(e); n++; } return n; }
}
public class Main {
  public static void main(String[] args) {
    Bus b = new Bus();
    b.on(Object.class, e -> {}); b.on(CharSequence.class, e -> {}); b.on(Integer.class, e -> {});
    System.out.println(b.publish("x") + " " + b.publish(1) + " " + b.publish(1.5));
  }
}`, ['1 1 1', '2 2 1', '3 3 3', '2 1 1'], 1, 'String fits Object and CharSequence, Integer fits Object and Integer.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.*;
import org.springframework.stereotype.Component;
@Component class L {
  int n;
  @org.springframework.context.event.EventListener({ContextRefreshedEvent.class, ContextClosedEvent.class}) void on() { System.out.print(++n + " "); }
}
public class Main {
  public static void main(String[] args) {
    var c = new AnnotationConfigApplicationContext(L.class);
    System.out.print("main ");
    c.close();
    System.out.println();
  }
}`, ['main 1 2', '1 2 main', '1 main 2', 'main'], 2, 'One event at the end of the start, one at the beginning of closing.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.config.*;
import org.springframework.context.annotation.*;
class H { H() { System.out.print("H "); } }
class Cfg {
  @Bean static BeanFactoryPostProcessor f() { return bf -> bf.getBeanDefinition("h").setLazyInit(true); }
  @Bean H h() { return new H(); }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.print("up "); c.getBean(H.class); }
    System.out.println();
  }
}`, ['up H', 'H up', 'up', 'H up H'], 0, 'The definition was made lazy before any bean was created.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
@Component class L { @EventListener void on(String s) throws Exception { Thread.sleep(30); System.out.print(s + (Thread.currentThread() == Main.main) + " "); } }
public class Main {
  static Thread main = Thread.currentThread();
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(L.class)) { c.publishEvent("x:"); System.out.println("after"); }
  }
}`, ['after x:false', 'x:false after', 'after x:true', 'x:true after'], 3, 'The publisher waits; everything runs on the same thread.', { lib: 'Spring Framework 7.1' }],
  ['t', 'Explain the difference between BeanFactoryPostProcessor and BeanPostProcessor.', 'The BeanFactoryPostProcessor runs once, after the definitions have been read and before beans are created. It works on metadata: it can change, add or remove definitions. Examples: ConfigurationClassPostProcessor, which evaluates @Configuration and @Bean, and the placeholder configurer.\nThe BeanPostProcessor runs for each bean created, before and after its initialisation, and gets the object. It can check it, change it or replace it by a proxy. Examples: processing of @Autowired and @PostConstruct, and the creation of AOP proxies. Both are beans themselves, are created particularly early and are declared in static methods.'],
  ['t', 'How does Spring use BeanPostProcessors for its own features?', 'AutowiredAnnotationBeanPostProcessor injects fields and methods with @Autowired and @Value. CommonAnnotationBeanPostProcessor handles @PostConstruct, @PreDestroy and @Resource. An auto proxy creator checks for each bean whether an advisor fits, for instance for @Transactional, @Cacheable or an aspect, and returns a proxy in this case. @Async and @Scheduled have processors of their own.\nThis architecture explains limits: objects created with new get none of these features; beans which are needed by a post-processor itself are created too early and are not processed completely; and the proxy exists only after initialisation.'],
  ['t', 'How do application events work in Spring?', 'A bean receives the ApplicationEventPublisher and calls publishEvent with any object. The multicaster looks for all listeners whose parameter type fits, sorts them by @Order and calls them one after another on the same thread. With condition one can filter; a returned value is published as a further event.\nThis decouples the publisher from the receivers in the code. In time they are still coupled: it waits, gets exceptions, and shares the transaction. With @Async a listener runs on another thread, with @TransactionalEventListener only after the commit. Events remain within the JVM and are not stored.'],
  ['t', 'When do you use @TransactionalEventListener, and what must be considered?', 'For side effects which may only happen if the transaction has succeeded: mails, calls to other systems, clearing a cache. By default it runs after the commit; other phases are before commit, after rollback and after completion.\nTo consider: without an active transaction the listener is not called unless fallbackExecution is set. After the commit, writing needs a new transaction. Exceptions no longer change the result, so the caller does not learn of them. It still runs on the calling thread; with @Async it does not. And if the process crashes between commit and listener, the event is lost, so for important things I use an outbox.'],
  ['t', 'When do you prefer events, when direct calls?', 'A direct call if the result or the success is needed, if there is exactly one receiver and it belongs to the same module. It is easy to read, to debug and to test.\nAn event if a fact concerns several independent modules and the publisher should not know them; new reactions then come without any change there. The price is indirection: the sequence is spread over several classes. I use events mainly at the boundaries between modules, name them in the past tense, and keep the listeners small. If other applications are to react, or if nothing may be lost, I use a message system with an outbox.'],
  ['t', 'What is the outbox pattern, and why is it needed with events?', 'After saving an order, an event should be sent. Database and message system have no common transaction: if the process crashes in between, the event is missing, or, if it was sent first, there is an event for an order that does not exist.\nThe event is therefore written in the same transaction into an outbox table. A separate process reads it, sends it and marks it as done; after a crash it simply continues. The delivery is at least once, so receivers must be idempotent. Spring Modulith offers this for application events with its event publication registry, Debezium reads such a table from the database log.'],
  ['t', 'Write down how you would implement an annotation such as @Timed yourself.', 'I define the annotation with run-time retention and target method. A BeanPostProcessor checks in postProcessAfterInitialization whether the class of the bean has methods with it; if not, it returns the bean unchanged. Otherwise it creates a proxy: a JDK proxy if there is an interface, otherwise one by ProxyFactory with CGLIB. The proxy measures the time around the call and forwards it, passing on the original exception.\nThe processor is declared in a static @Bean method and gets the meter registry only through an ObjectProvider. In practice I would use an aspect with @Around, since Spring then does the searching and the proxy, with the same limits: no self-invocation, no final methods.'],
  ['t', 'What does the log message “Bean X is not eligible for getting processed by all BeanPostProcessors” mean?', 'The bean X was created while the BeanPostProcessors were still being set up, normally because one of them needs it as a dependency, directly or through several steps. Processors registered later, among them possibly the creator of the proxies, no longer see X.\nThe consequence can be that @Transactional or @Async has no effect on X. Remedy: declare the post-processor in a static @Bean method, reduce its dependencies, or inject them with @Lazy or ObjectProvider so that they are only fetched on use. If X is a simple configuration object without any proxies, the message is harmless.'],
  ['t', 'How do you test code that publishes or receives events?', 'The publisher in a plain unit test: it gets a fake ApplicationEventPublisher, for example a lambda `published::add`, and I check the list. The listener is an ordinary method, which I call directly with an event.\nFor the interplay there is @RecordApplicationEvents in the Spring test, with ApplicationEvents as a parameter, to check which events were published. For @TransactionalEventListener the test must really commit: a test method with @Transactional is rolled back, so the listener is never called. There I use TransactionTemplate or TestTransaction.end(). Asynchronous listeners are awaited with Awaitility instead of sleeping.'],
  ['t', 'Which events does the container itself publish, and what can you use them for?', 'ContextRefreshedEvent after all singletons have been created, ContextClosedEvent at the beginning of closing, started and stopped events when calling start and stop. Boot adds the phases of the start up to ApplicationReadyEvent, and ApplicationFailedEvent. In addition there are availability events, with which one can change readiness and liveness, and authentication events from Spring Security.\nUses: filling a cache once everything is ready, logging the version, stopping components when closing, auditing failed logins. ContextRefreshedEvent can arrive several times if there are child contexts; for “once after the start” ApplicationReadyEvent is more suitable.'],
  ['c', 'An event bus', 'Write class `Bus` with `<E> void on(Class<E> type, int order, Consumer<? super E> listener)` and `void publish(Object event)`: calls all the listeners whose type fits the event (supertypes too), ascending by `order`, and with the same order in sequence of registration. An exception of a listener is passed on, the rest are skipped. Listeners registered **during** a publication only take part from the next one on.', `import java.util.*;
import java.util.function.*;
class Bus {
  <E> void on(Class<E> type, int order, Consumer<? super E> listener) {}
  void publish(Object event) {}
}`, `Bus b = new Bus(); List<String> log = new ArrayList<>();
b.on(String.class, 2, s -> log.add("s2" + s)); b.on(Object.class, 1, o -> log.add("o1" + o)); b.on(Integer.class, 0, i -> log.add("i" + (i + 1))); b.on(CharSequence.class, 2, c -> log.add("c" + c.length()));
b.publish("ab"); checkEq(List.of("o1ab", "s2ab", "c2"), log, "order and types"); log.clear();
b.publish(4); checkEq(List.of("i5", "o14"), log, "Integer"); log.clear();
Bus x = new Bus(); x.on(String.class, 1, s -> { throw new IllegalStateException(s); }); x.on(String.class, 2, s -> log.add("no"));
boolean ex = false; try { x.publish("!"); } catch (IllegalStateException e) { ex = true; } check(ex && log.isEmpty(), "exception");
Bus d = new Bus(); d.on(String.class, 1, s -> { if (s.equals("1")) d.on(String.class, 5, t -> log.add("late" + t)); });
d.publish("1"); checkEq(List.of(), log, "not yet"); d.publish("2"); checkEq(List.of("late2"), log, "from the next one on");`, `import java.util.*;
import java.util.function.*;
class Bus {
  private record L<E>(Class<E> type, int order, Consumer<? super E> c) { void call(Object e) { c.accept(type.cast(e)); } }
  private final List<L<?>> listeners = new ArrayList<>();
  <E> void on(Class<E> type, int order, Consumer<? super E> listener) {
    listeners.add(new L<>(type, order, listener));
    listeners.sort(Comparator.comparingInt((L<?> l) -> l.order()));
  }
  void publish(Object event) {
    for (L<?> l : List.copyOf(listeners)) if (l.type().isInstance(event)) l.call(event);
  }
}`],
  ['c', 'A chain of post-processors', 'Given `interface Post { Object after(Object bean, String name); }`. Write class `Factory` with `void post(Post p)`, `void bean(String name, Supplier<?> s)` and `Map<String, Object> start()`: creates the beans in the order of registration and sends each through **all** the processors in sequence (the result of one is the input of the next; `null` means unchanged). Processors registered after beans also apply, since nothing is created before `start`.', `import java.util.*;
import java.util.function.*;
interface Post { Object after(Object bean, String name); }
class Factory {
  void post(Post p) {}
  void bean(String name, Supplier<?> s) {}
  Map<String, Object> start() { return Map.of(); }
}`, `Factory f = new Factory(); int[] made = {0};
f.bean("a", () -> { made[0]++; return "x"; }); f.bean("n", () -> 5);
f.post((b, n) -> b instanceof String s ? s + "1" : null); f.post((b, n) -> b instanceof String s ? n + s + "2" : b);
checkEq(0, made[0], "not created yet");
var m = f.start();
checkEq("ax12", m.get("a"), "chain"); checkEq(5, m.get("n"), "null = unchanged"); checkEq(List.of("a", "n"), List.copyOf(m.keySet()), "order");`, `import java.util.*;
import java.util.function.*;
interface Post { Object after(Object bean, String name); }
class Factory {
  private final List<Post> posts = new ArrayList<>();
  private final Map<String, Supplier<?>> beans = new LinkedHashMap<>();
  void post(Post p) { posts.add(p); }
  void bean(String name, Supplier<?> s) { beans.put(name, s); }
  Map<String, Object> start() {
    Map<String, Object> r = new LinkedHashMap<>();
    beans.forEach((name, s) -> {
      Object b = s.get();
      for (Post p : posts) { Object x = p.after(b, name); if (x != null) b = x; }
      r.put(name, b);
    });
    return r;
  }
}`],
  ['c', 'Outbox', 'Write class `Outbox` with `void transaction(Consumer<List<String>> work)` (the work adds events to the list; if it throws, **none** of them is stored, and the exception is passed on) and `int deliver(Predicate<String> send)`: sends the stored events in order; `true` → removed; on `false` or an exception the delivery stops and the event stays for the next attempt. Returns the number sent. `List<String> open()` gives the open ones.', `import java.util.*;
import java.util.function.*;
class Outbox {
  void transaction(Consumer<List<String>> work) {}
  int deliver(Predicate<String> send) { return 0; }
  List<String> open() { return List.of(); }
}`, `Outbox o = new Outbox();
o.transaction(l -> { l.add("a"); l.add("b"); }); o.transaction(l -> l.add("c"));
boolean ex = false; try { o.transaction(l -> { l.add("ghost"); throw new IllegalStateException(); }); } catch (IllegalStateException e) { ex = true; }
check(ex, "passed on"); checkEq(List.of("a", "b", "c"), o.open(), "no ghost");
List<String> sent = new ArrayList<>();
checkEq(1, o.deliver(e -> !e.equals("b") && sent.add(e)), "stops at b"); checkEq(List.of("b", "c"), o.open(), "b stays");
checkEq(0, o.deliver(e -> { throw new IllegalStateException("down"); }), "exception"); checkEq(2, o.open().size(), "nothing lost");
checkEq(2, o.deliver(sent::add), "rest"); checkEq(List.of("a", "b", "c"), sent, "order"); checkEq(List.of(), o.open(), "empty");`, `import java.util.*;
import java.util.function.*;
class Outbox {
  private final Deque<String> stored = new ArrayDeque<>();
  void transaction(Consumer<List<String>> work) {
    List<String> events = new ArrayList<>();
    work.accept(events);
    stored.addAll(events);
  }
  int deliver(Predicate<String> send) {
    int n = 0;
    while (!stored.isEmpty()) {
      boolean ok;
      try { ok = send.test(stored.peekFirst()); } catch (RuntimeException e) { ok = false; }
      if (!ok) break;
      stored.removeFirst(); n++;
    }
    return n;
  }
  List<String> open() { return List.copyOf(stored); }
}`],
],

'environment-profiles': [
  ['m', 'How does the `Environment` find the value of a key?', ['It merges all the values', 'It takes the first hit in its ordered sources', 'It takes the newest one', 'It asks the beans'], 1, 'So the order determines who overrides whom.'],
  ['m', 'Which two property sources does a plain `AnnotationConfigApplicationContext` have?', ['System properties and environment variables', 'application.properties and application.yml', 'Command line and JNDI', 'None'], 0, 'Files are added by @PropertySource or by Boot.'],
  ['m', 'What does `@Value("${port:8080}")` do?', ['Multiplies the port', 'Sets the port for the JVM', 'Takes the property port or else 8080', 'Takes the larger value'], 2, 'After the colon stands the default.'],
  ['m', 'In plain Spring (without Boot and without a configurer bean) the key `db.url` is missing. What does `@Value("${db.url}") String url` receive?', ['null', 'An empty text', 'An exception', 'The literal text ${db.url}'], 3, 'The default resolver ignores what it cannot resolve.'],
  ['m', 'Which bean makes sure that missing placeholders stop the start?', ['PropertySourcesPlaceholderConfigurer', 'ConversionService', 'Environment', 'MessageSource'], 0, 'Boot registers it automatically.'],
  ['m', 'Under which name is the property `spring.datasource.url` found as an environment variable?', ['spring-datasource-url', 'SPRING_DATASOURCE_URL', 'springDatasourceUrl', '$spring.url'], 1, 'Dots become underscores and letters upper case.'],
  ['m', 'What does `@Profile("prod & !eu")` mean?', ['prod or eu', 'Neither of them', 'prod active and eu not active', 'Both active'], 2, 'Profile expressions know &, | and !.'],
  ['m', 'Which profile applies if none has been activated?', ['dev', 'prod', 'none', 'default'], 3, 'It can be renamed with spring.profiles.default.'],
  ['m', 'What does `#{@settings.limit}` mean?', ['Property limit of the bean settings', 'The property settings.limit from a file', 'A comment', 'The annotation @settings'], 0, 'In SpEL @ refers to a bean.'],
  ['m', 'Why may user input never be evaluated as a SpEL expression?', ['It is slow', 'It allows executing arbitrary code', 'It is not thread-safe', 'It only supports numbers'], 1, 'With T(…) any class can be reached.'],
  ['m', 'A database password was committed to Git and then deleted. What has to be done?', ['Nothing more', 'Make the repository smaller', 'Change the password', 'Rename the file'], 2, 'It remains in the history and in every clone.'],
  ['m', 'When is a `@Value` in a singleton resolved?', ['At each access', 'Each minute', 'At compile time', 'Once at the creation of the bean'], 3, 'A changed value only takes effect after a restart.'],
  ['m', 'In Boot: `application.properties` has port 8080, `SERVER_PORT=8081`, start with `--server.port=8082`. Which port?', ['8082', '8081', '8080', 'A random one'], 0, 'The command line is the strongest of the three.'],
  ['m', 'Why prefer values to profiles?', ['Profiles are deprecated', 'Because otherwise production runs code that was never tested', 'Profiles are slow', 'Values are typed'], 1, 'The same beans with other values run everywhere.'],
  ['m', 'Which type best expresses a setting such as `timeout`?', ['int', 'String', 'Duration', 'long'], 2, 'With 5s the unit is part of the value.'],
  ['m', 'What does `"abc"` for `@Value("${n}") int n` lead to?', ['0', 'null', 'abc', 'A TypeMismatchException at start-up'], 3, 'Conversion happens when creating the bean.'],
  ['m', 'What do 40 test classes with 40 different `@TestPropertySource` values cause?', ['40 application contexts', 'One shared context', 'A compile error', 'Parallel tests'], 0, 'The cache only reuses identical configurations.'],
  ['m', 'How is a value known only at run time, such as the port of a test container, passed to the context?', ['@Value', '@DynamicPropertySource', '@Profile', '@PropertySource'], 1, 'A static method registers the suppliers.'],
  ['m', 'Where does `@PropertySource("classpath:x.properties")` rank compared with environment variables?', ['Above', 'Equal', 'Below', 'It replaces them'], 2, 'The file supplies defaults which can be overridden from outside.'],
  ['m', 'What is better than eight `@Value("${mail.…}")` in several classes?', ['System.getenv', 'Static constants', 'A profile per value', '@ConfigurationProperties with a record'], 3, 'One place, typed and with validation.'],
  ['o', `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.core.env.*;
public class Main {
  public static void main(String[] args) {
    var ps = new AnnotationConfigApplicationContext().getEnvironment().getPropertySources();
    ps.addFirst(new MapPropertySource("a", Map.of("k", "1")));
    ps.addFirst(new MapPropertySource("b", Map.of("k", "2")));
    ps.addLast(new MapPropertySource("c", Map.of("k", "3", "l", "4")));
    var env = new PropertySourcesPropertyResolver(ps);
    System.out.println(env.getProperty("k") + env.getProperty("l") + env.getProperty("m", "5"));
  }
}`, ['145', '345', '245', '24null'], 2, 'b was put in front last, l exists only in c, m has a default.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Profile("a") class A {}
@Component @Profile("!a") class B {}
@Component @Profile("a | b") class C {}
public class Main {
  public static void main(String[] args) {
    var c = new AnnotationConfigApplicationContext();
    c.getEnvironment().setActiveProfiles("b");
    c.register(A.class, B.class, C.class); c.refresh();
    System.out.println(c.containsBean("a") + " " + c.containsBean("b") + " " + c.containsBean("c"));
  }
}`, ['true false true', 'false false true', 'false true false', 'false true true'], 3, 'a is not active, so "!a" holds; "a | b" holds because of b.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Profile("default") class D {}
@Component class E {}
public class Main {
  static boolean d(String... p) {
    var c = new AnnotationConfigApplicationContext();
    c.getEnvironment().setActiveProfiles(p);
    c.register(D.class, E.class); c.refresh();
    return c.containsBean("d");
  }
  public static void main(String[] args) { System.out.println(d() + " " + d("dev") + " " + d("dev", "default")); }
}`, ['true false true', 'true true true', 'false false true', 'true false false'], 0, 'default applies only if no other profile is active or if it is named itself.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class V { @Value("#{3 * 4}") int n; @Value("3 * 4") String s; }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(V.class)) { V v = c.getBean(V.class); System.out.println(v.n + " " + v.s); }
  }
}`, ['12 12', '12 3 * 4', '3 * 4 3 * 4', 'An exception'], 1, 'Only #{…} is calculated.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
class Settings { int limit = 5; public int getLimit() { return limit; } }
class Cfg {
  @Bean Settings settings() { return new Settings(); }
  @Bean Integer big(@Value("#{@settings.limit * 10}") int x, Settings s) { s.limit = 9; return x; }
}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.println(c.getBean("big")); }
  }
}`, ['90', '5', '50', 'An exception'], 2, 'The expression is calculated when the parameter is resolved; the later change has no effect.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.expression.spel.standard.SpelExpressionParser;
public class Main {
  public static void main(String[] args) {
    var p = new SpelExpressionParser();
    System.out.println(p.parseExpression("{5,1,4}.?[#this > 3]").getValue() + " " + p.parseExpression("null ?: 'x'").getValue());
  }
}`, ['[5, 4] null', '[1] x', '[5] x', '[5, 4] x'], 3, '.?[…] filters, ?: gives a substitute for null.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
public class Main {
  public static void main(String[] args) {
    System.setProperty("shop.level", "3");
    var env = new AnnotationConfigApplicationContext().getEnvironment();
    int n = env.getProperty("shop.level", Integer.class, 1) + env.getProperty("shop.none", Integer.class, 1);
    System.out.println(n + " " + env.containsProperty("shop.none"));
  }
}`, ['4 false', '4 true', '31 false', '2 false'], 0, 'Converted to Integer: 3 + 1.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
public class Main {
  public static void main(String[] args) {
    var env = new AnnotationConfigApplicationContext().getEnvironment();
    try { System.out.println(env.getRequiredProperty("surely.not.there")); }
    catch (IllegalStateException e) { System.out.println("missing " + env.getProperty("surely.not.there")); }
  }
}`, ['null', 'missing null', 'missing', 'An empty line'], 1, 'getRequiredProperty throws, getProperty returns null.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
class Env {
  final List<Map<String, String>> sources;
  Env(List<Map<String, String>> s) { sources = s; }
  String get(String k, String d) { for (var m : sources) if (m.containsKey(k)) return m.get(k); return d; }
}
public class Main {
  public static void main(String[] args) {
    Env e = new Env(List.of(Map.of("a", "1"), Map.of("a", "2", "b", ""), Map.of("b", "4", "c", "5")));
    System.out.println(e.get("a", "x") + "," + e.get("b", "x") + "," + e.get("c", "x") + "," + e.get("d", "x"));
  }
}`, ['1,4,5,x', '2,,5,x', '1,,5,x', '1,x,5,x'], 2, 'An empty text is a hit, too, and covers the sources below.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
class Cfg {
  @Bean @Profile("eu") String vat() { return "19"; }
  @Bean @Profile("!eu") String tax() { return "8"; }
}
public class Main {
  public static void main(String[] args) {
    var c = new AnnotationConfigApplicationContext();
    c.getEnvironment().addActiveProfile("eu"); c.getEnvironment().addActiveProfile("prod");
    c.register(Cfg.class); c.refresh();
    System.out.println(c.getBean(String.class));
  }
}`, ['8', 'An exception: two beans', 'An exception: no bean', '19'], 3, 'Only vat is registered.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.UnsatisfiedDependencyException;
@Component class V { V(@Value("12x") int n) { System.out.println(n); } }
public class Main {
  public static void main(String[] args) {
    try { new AnnotationConfigApplicationContext(V.class).close(); }
    catch (UnsatisfiedDependencyException e) { System.out.println(e.getCause().getClass().getSimpleName()); }
  }
}`, ['TypeMismatchException', '12', '0', 'NumberFormatException'], 0, 'The value is converted when the bean is created, and the NumberFormatException lies further below.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.core.env.Profiles;
import org.springframework.core.env.StandardEnvironment;
public class Main {
  public static void main(String[] args) {
    var env = new StandardEnvironment();
    env.setActiveProfiles("prod", "eu");
    System.out.println(env.acceptsProfiles(Profiles.of("prod & eu")) + " " + env.acceptsProfiles(Profiles.of("prod & !eu")) + " " + env.acceptsProfiles(Profiles.of("test", "eu")));
  }
}`, ['true true true', 'true false true', 'true false false', 'false true true'], 1, 'Several arguments are connected by or.', { lib: 'Spring Framework 7.1' }],
  ['t', 'What is the Environment in Spring, and how does it resolve properties?', 'The Environment combines profiles and properties. Properties come from an ordered list of PropertySources. For a question it goes through this list and takes the first hit. In plain Spring these are the system properties and the environment variables, followed by files added with @PropertySource.\nBoot adds many: command line, configuration files, profile-specific files, configuration trees. Environment variables are also found in upper case with underscores. As a result the same artifact runs everywhere, with defaults in the file and overrides from outside. In the code I rarely use the Environment directly but @Value or @ConfigurationProperties.'],
  ['t', '@Value or @ConfigurationProperties: when which?', '@Value is suitable for a single value at one point, with a default after the colon and SpEL if needed. The key is a string, and every place repeats the prefix.\n@ConfigurationProperties binds a group with a common prefix to a class or a record: typed, nested, with lists and maps, Duration and DataSize, validated with Jakarta Validation, and with completion in the IDE by metadata. The names are more tolerant: kebab case, camel case, environment variables. I use it as soon as two or three values belong together. It also makes tests easier, since I can pass the settings object to the constructor.'],
  ['t', 'What happens if a property for @Value is missing?', 'That depends on the configuration. In plain Spring the placeholder is resolved leniently: the bean receives the literal text `${db.url}`, and the error only shows later. If a PropertySourcesPlaceholderConfigurer bean is defined, the start fails with “Could not resolve placeholder”. Spring Boot registers this bean, so the start always fails there.\nIf the value is optional, I state a default, also an empty one or `#{null}`. For mandatory values, in particular for passwords, I deliberately give none, so that a wrong deployment fails immediately instead of running with a wrong value.'],
  ['t', 'What are profiles, and where do their limits lie?', 'A profile is a name that is active at start-up or not. @Profile on a class or @Bean method registers the bean only if the expression holds. In Boot there are also profile-specific files. They are activated with spring.profiles.active, by environment variable or in tests with @ActiveProfiles.\nLimits: with several profiles the combinations grow, and what is only active in production is tested nowhere else. Therefore I prefer differences by values, keep the number of profiles small, and use conditions on properties for features. Never do I ask for a profile in business code, because that is an if over environments.'],
  ['t', 'Explain the difference between ${…} and #{…}.', '`${…}` is a placeholder: the text between the braces is a key which is looked up in the property sources; after a colon a default can follow. `#{…}` is an expression in the Spring Expression Language and is evaluated: calculations, method calls, beans with @name, types with T(), filters and projections on collections.\nThey can be nested, with the placeholder replaced first. SpEL is mainly used in annotations: keys for @Cacheable, conditions for listeners, rules with @PreAuthorize. Since it is text, the compiler checks nothing, and expressions must never be built from user input, as this would permit executing code.'],
  ['t', 'How do you handle secrets in a Spring application?', 'They are not in the repository, not in the image and not in log files. In Kubernetes I mount them as files and bind them with spring.config.import=configtree, or the application fetches them from Vault or the secret manager of the cloud, ideally with short validity. Environment variables are widespread but are visible in inspections and for child processes.\nIn the configuration file there is only a reference without a default, so that the start fails if it is missing. Actuator masks values, and I leave it so. A scanner in the build looks for accidentally committed secrets. If it has happened, the secret is replaced immediately; cleaning the history is secondary.'],
  ['t', 'In which order does Spring Boot evaluate its sources?', 'From strong to weak: properties in tests, command-line arguments, SPRING_APPLICATION_JSON, system properties, environment variables, then configuration files, and at the very end default properties. Among the files those outside the jar beat those inside, and profile-specific ones beat general ones.\nFor remembering: the closer to the start command, the stronger. If you are unsure, the actuator endpoint env with the key shows all sources and the effective value. A frequent surprise: an environment variable left over from an earlier setup overrides the file, and everybody looks for the fault in the file.'],
  ['t', 'How do you set configuration values in tests?', 'In unit tests by the constructor, without Spring. In tests with a context through the attribute properties of @SpringBootTest or @TestPropertySource, which have the highest priority, or by a file application-test.properties with @ActiveProfiles("test"). Values that are known only at run time, such as the port of a container, come through @DynamicPropertySource; for Testcontainers @ServiceConnection does this by itself.\nImportant is the number of different combinations: the framework caches contexts by their configuration, and every difference costs a new start. Therefore I put common settings into one base class or annotation.'],
  ['t', 'Why should one artifact run unchanged in all environments?', 'Because otherwise what was tested is not what is delivered. If a build of its own is made for production, it can have other dependencies or switches, and errors only appear there. With one artifact, built once and identified by its version, the tested thing moves from stage to stage, and only the configuration changes.\nSpring supports this with property sources and profiles evaluated at run time. Exceptions are AOT processing and native images: there conditions and profiles are partly fixed at build time, so one must know which. The differences between environments should be few and all recorded in versioned form, apart from secrets.'],
  ['t', 'A value in application.properties is ignored. How do you search for the cause?', 'First I ask the running application: /actuator/env/<key>, or at the start a log of the effective value (not for secrets). It shows which source won. Frequent causes: an environment variable or a command-line argument overrides it; a profile-specific file is active; the key has a typing error; there is a second file outside the jar.\nOther causes: the bean was created with new, so that @Value is not processed; the field is static or final; the value is read in the constructor although it is injected into a field; or the test uses another context. If the literal `${…}` appears, the placeholder was not resolved at all.'],
  ['c', 'Resolve placeholders', 'Write `static String resolve(String text, Map<String, String> props)`: replaces all `${key}` and `${key:default}`. Values can contain placeholders themselves (resolve recursively). The default is everything after the **first** colon (it may contain colons, but no nested placeholders). Missing without default → `IllegalArgumentException` with the key in the message. Circular values → `IllegalStateException`.', `import java.util.*;
class Placeholders {
  static String resolve(String text, Map<String, String> props) {
    for (var e : props.entrySet()) text = text.replace("\${" + e.getKey() + "}", e.getValue());
    return text;
  }
}`, `var p = Map.of("host", "db7", "url", "jdbc://\${host}:\${port:5432}/x", "a", "\${b}", "b", "\${a}", "empty", "");
checkEq("jdbc://db7:5432/x", Placeholders.resolve("\${url}", p), "nested");
checkEq("no placeholder", Placeholders.resolve("no placeholder", p), "plain");
checkEq("db7-db7", Placeholders.resolve("\${host}-\${host}", p), "twice");
checkEq("http://x:1", Placeholders.resolve("\${site:http://x:1}", p), "colons in the default");
checkEq("[]", Placeholders.resolve("[\${none:}]", p), "empty default"); checkEq("[]", Placeholders.resolve("[\${empty:x}]", p), "an empty value is a value");
String m = ""; try { Placeholders.resolve("\${db.pw}", p); } catch (IllegalArgumentException e) { m = e.getMessage(); } check(m.contains("db.pw"), "missing: " + m);
boolean c = false; try { Placeholders.resolve("\${a}", p); } catch (IllegalStateException e) { c = true; } check(c, "circular");`, `import java.util.*;
class Placeholders {
  static String resolve(String text, Map<String, String> props) { return resolve(text, props, new HashSet<>()); }
  private static String resolve(String text, Map<String, String> props, Set<String> open) {
    StringBuilder r = new StringBuilder();
    int pos = 0, start;
    while ((start = text.indexOf("\${", pos)) >= 0) {
      int end = text.indexOf('}', start);
      if (end < 0) break;
      r.append(text, pos, start);
      String[] parts = text.substring(start + 2, end).split(":", 2);
      String value = props.get(parts[0]);
      if (value != null) {
        if (!open.add(parts[0])) throw new IllegalStateException("circular: " + parts[0]);
        value = resolve(value, props, open);
        open.remove(parts[0]);
      } else if (parts.length == 2) value = parts[1];
      else throw new IllegalArgumentException("Could not resolve placeholder '" + parts[0] + "'");
      r.append(value);
      pos = end + 1;
    }
    return r.append(text.substring(pos)).toString();
  }
}`],
  ['c', 'Profile expressions', 'Write `static boolean matches(String expression, Set<String> active)` for expressions of names, `!`, `&`, `|` and parentheses. `!` binds most strongly. Mixing `&` and `|` on the same level without parentheses → `IllegalArgumentException` (as in Spring). Spaces are insignificant. If `active` is empty, the profile `default` counts as active.', `import java.util.*;
class Profile {
  static boolean matches(String expression, Set<String> active) { return active.contains(expression.trim()); }
}`, `var pe = Set.of("prod", "eu");
check(Profile.matches("prod", pe), "name"); check(!Profile.matches("!prod", pe), "not"); check(Profile.matches(" prod & eu ", pe), "and");
check(!Profile.matches("prod & !eu", pe), "and not"); check(Profile.matches("dev | eu", pe), "or");
check(Profile.matches("(dev | prod) & !(test | us)", pe), "parentheses"); check(!Profile.matches("!!dev", pe), "double");
check(Profile.matches("a|b|eu", pe), "three"); check(!Profile.matches("prod&eu&x", pe), "three and");
check(Profile.matches("default", Set.of()), "default"); check(!Profile.matches("default", pe), "default not active");
boolean ex = false; try { Profile.matches("a & b | c", pe); } catch (IllegalArgumentException e) { ex = true; } check(ex, "mixed");`, `import java.util.*;
class Profile {
  private final String s; private final Set<String> active; private int i;
  private Profile(String s, Set<String> active) { this.s = s; this.active = active; }
  static boolean matches(String expression, Set<String> active) {
    Profile p = new Profile(expression.replace(" ", ""), active.isEmpty() ? Set.of("default") : active);
    boolean r = p.level();
    if (p.i < p.s.length()) throw new IllegalArgumentException(expression);
    return r;
  }
  private boolean level() {
    boolean r = term();
    char op = 0;
    while (i < s.length() && (s.charAt(i) == '&' || s.charAt(i) == '|')) {
      char c = s.charAt(i++);
      if (op != 0 && op != c) throw new IllegalArgumentException("parentheses required: " + s);
      op = c;
      boolean t = term();
      r = c == '&' ? r & t : r | t;
    }
    return r;
  }
  private boolean term() {
    if (i >= s.length()) throw new IllegalArgumentException(s);
    if (s.charAt(i) == '!') { i++; return !term(); }
    if (s.charAt(i) == '(') {
      i++;
      boolean r = level();
      if (i >= s.length() || s.charAt(i++) != ')') throw new IllegalArgumentException(s);
      return r;
    }
    int start = i;
    while (i < s.length() && "&|()!".indexOf(s.charAt(i)) < 0) i++;
    if (start == i) throw new IllegalArgumentException(s);
    return active.contains(s.substring(start, i));
  }
}`],
  ['c', 'Where does the value come from?', 'Write class `Sources` with `void add(String name, Map<String, String> values)` (added **below** the ones so far), `String get(String key)` (first hit, otherwise `null`; if the exact key is not in a source, it also tries the upper-case form with `_` for `.` and `-`) and `String explain(String key)`: `"value from name, hides: n1, n2"`, without the part `, hides: …` if there are no others; not found → `"not set"`.', `import java.util.*;
class Sources {
  void add(String name, Map<String, String> values) {}
  String get(String key) { return null; }
  String explain(String key) { return "not set"; }
}`, `Sources s = new Sources();
s.add("args", Map.of("server.port", "8082")); s.add("env", Map.of("SERVER_PORT", "8081", "APP_MAX_SIZE", "5")); s.add("file", Map.of("server.port", "8080", "title", "shop"));
checkEq("8082", s.get("server.port"), "first wins"); checkEq("5", s.get("app.max-size"), "relaxed name"); checkEq(null, s.get("x"), "none");
checkEq("8082 from args, hides: env, file", s.explain("server.port"), "explain"); checkEq("shop from file", s.explain("title"), "only one"); checkEq("not set", s.explain("x"), "not set");`, `import java.util.*;
class Sources {
  private record Source(String name, Map<String, String> values) {
    String get(String key) {
      String v = values.get(key);
      return v != null ? v : values.get(key.replace('.', '_').replace('-', '_').toUpperCase(Locale.ROOT));
    }
  }
  private final List<Source> sources = new ArrayList<>();
  void add(String name, Map<String, String> values) { sources.add(new Source(name, values)); }
  private List<Source> having(String key) { return sources.stream().filter(s -> s.get(key) != null).toList(); }
  String get(String key) { var l = having(key); return l.isEmpty() ? null : l.get(0).get(key); }
  String explain(String key) {
    var l = having(key);
    if (l.isEmpty()) return "not set";
    String text = l.get(0).get(key) + " from " + l.get(0).name();
    return l.size() == 1 ? text : text + ", hides: " + String.join(", ", l.stream().skip(1).map(Source::name).toList());
  }
}`],
],

'circular-deps-debugging': [
  ['m', 'What does an `UnsatisfiedDependencyException` tell you by itself?', ['That there is a cycle', 'Only where a dependency could not be supplied; the cause is inside', 'That a class is missing', 'That the database is down'], 1, 'It is the envelope; getCause leads on.'],
  ['m', 'Which exception points to a cycle?', ['BeanCurrentlyInCreationException', 'NoUniqueBeanDefinitionException', 'StackOverflowError', 'NoSuchBeanDefinitionException'], 0, 'A bean is requested while it is being created.'],
  ['m', 'Which lines do you read first in a Boot application that does not start?', ['The banner', 'The first line of the stack trace', 'The block “APPLICATION FAILED TO START” with Description and Action', 'The last INFO line'], 2, 'A failure analyser has translated the cause there.'],
  ['m', 'Why can Spring resolve a cycle with field injection?', ['It creates both twice', 'It injects null', 'It uses two threads', 'It can hand out the created but not yet filled object early'], 3, 'This early reference does not exist with constructors.'],
  ['m', 'What is the default for cycles in Spring Boot since 2.6?', ['Forbidden', 'Allowed', 'Allowed with a warning', 'Only allowed in tests'], 0, 'They can be allowed with spring.main.allow-circular-references.'],
  ['m', 'What does `@Lazy` on a constructor parameter inject?', ['null', 'A proxy that fetches the bean on first use', 'A copy', 'An Optional'], 1, 'The cycle remains in the design.'],
  ['m', 'OrderService and CustomerService need each other, but CustomerService only wants the number of orders. Best solution?', ['@Lazy', 'Field injection', 'Use OrderRepo or a small class of its own for it', 'A static method'], 2, 'The common part is extracted, and all arrows point in one direction.'],
  ['m', 'What is **not** a cause of “No qualifying bean of type X”?', ['The annotation is missing', 'The class lies outside the scanned packages', 'A profile excludes it', 'There are two beans of type X'], 3, 'Then there would be a NoUniqueBeanDefinitionException.'],
  ['m', 'A `@Component` is in `com.payment`, the application class in `com.shop`. Result?', ['The bean is not found without further configuration', 'It is found', 'A compile error', 'It is found only in tests'], 0, 'Scanning starts at the package of the application class and goes downwards.'],
  ['m', 'What does starting a Boot application with `--debug` print?', ['All SQL statements', 'The condition report of auto-configuration', 'A heap dump', 'All method calls'], 1, 'Positive and negative matches with reasons.'],
  ['m', 'How do you quickly check whether a bean is wrapped by a CGLIB proxy?', ['bean.toString()', 'bean.hashCode()', 'bean.getClass() contains $$SpringCGLIB', '@Autowired'], 2, 'If it is missing, @Transactional has no effect.'],
  ['m', 'What does the empty test `@SpringBootTest void contextLoads() {}` achieve?', ['Nothing', 'It measures the speed', 'It checks the controllers', 'It fails if the application context cannot start'], 3, 'It catches missing, ambiguous and circular beans in the build.'],
  ['m', 'Can Spring resolve a field cycle between two **prototype** beans?', ['No, never', 'Yes, as always', 'Only with @Primary', 'Only in Boot'], 0, 'Prototypes are not kept, so there are no early references.'],
  ['m', 'What is the third level of the singleton caches for?', ['For lazy beans', 'So that an early reference can already be the proxy', 'For prototypes', 'For class loading'], 1, 'The factory creates the proxy early only if a cycle requires it.'],
  ['m', 'An annotation has no effect, but there is no error. What is the least likely cause?', ['The object was created with new', 'The call goes through this', 'The class has too many fields', 'The method is final'], 2, 'All the others go past the proxy.'],
  ['m', 'What does “constructor parameter 1” in the message refer to?', ['The first parameter', 'The first constructor', 'One parameter is missing', 'The second parameter'], 3, 'Counting starts at 0.'],
  ['m', 'A `@WebMvcTest` reports that `OrderService` is missing. What is right?', ['The test slice loads no services; supply one with @MockitoBean', 'The class has a bug', '@Service has to be replaced by @Component', 'The test needs a database'], 0, 'This is intended in sliced tests.'],
  ['m', 'How does an event help against a cycle?', ['It is faster', 'One direction becomes a listener, so the publisher no longer knows the receiver', 'It runs in another JVM', 'It creates the beans later'], 1, 'The dependency is turned round.'],
  ['m', 'What is the danger with a field cycle that starts?', ['More memory', 'It is slower', 'A bean can see the other one half finished during initialisation', 'None'], 2, 'For example in @PostConstruct, where fields are still null.'],
  ['m', 'How do you isolate an error in a context of 400 beans?', ['Restart several times', 'Comment out @Autowired', 'Increase the memory', 'Start a small context with only the suspicious classes'], 3, 'Then the message is short and the cycle of trying quick.'],
  ['o', `import org.springframework.beans.factory.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { A(B b) {} }
@Component class B { B(A a) {} }
public class Main {
  public static void main(String[] args) {
    try { new AnnotationConfigApplicationContext(A.class, B.class); System.out.println("ok"); }
    catch (BeanCreationException e) { System.out.println(e.getBeanName() + " " + e.getMostSpecificCause().getClass().getSimpleName()); }
  }
}`, ['ok', 'b StackOverflowError', 'a BeanCurrentlyInCreationException', 'b NoSuchBeanDefinitionException'], 2, 'a is the victim outside; the cause lies innermost.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { @Autowired B b; }
@Component class B { @Autowired A a; }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(A.class, B.class)) { System.out.println(c.getBean(A.class).b.a == c.getBean(A.class)); }
    catch (RuntimeException e) { System.out.println("cycle"); }
  }
}`, ['cycle', 'false', 'null', 'true'], 3, 'Plain Spring allows a field cycle between singletons.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { @Autowired B b; }
@Component class B { @Autowired A a; }
public class Main {
  public static void main(String[] args) {
    var c = new AnnotationConfigApplicationContext();
    c.setAllowCircularReferences(false);
    c.register(A.class, B.class);
    try { c.refresh(); System.out.println("ok"); } catch (RuntimeException e) { System.out.println("cycle"); }
  }
}`, ['cycle', 'ok', 'null', 'ok cycle'], 0, 'This is how Boot behaves by default.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { final B b; A(@Lazy B b) { this.b = b; } }
@Component class B { final A a; B(A a) { this.a = a; } String hi() { return "hi"; } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(A.class, B.class)) {
      A a = c.getBean(A.class);
      System.out.println(a.b.hi() + " " + (a.b == c.getBean(B.class)));
    }
  }
}`, ['hi true', 'hi false', 'null false', 'An exception'], 1, 'a.b is a proxy, and it forwards the call to the real B.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
class Repo {}
@Component class S { S(Repo r) {} }
@Component class W { W(S s) {} }
public class Main {
  public static void main(String[] args) {
    try { new AnnotationConfigApplicationContext(W.class, S.class); }
    catch (UnsatisfiedDependencyException e) {
      int n = 0; Throwable t = e;
      while (t.getCause() != null) { t = t.getCause(); n++; }
      System.out.println(e.getBeanName() + " " + n + " " + ((NoSuchBeanDefinitionException) t).getResolvableType());
    }
  }
}`, ['s 1 Repo', 'w 1 S', 'w 2 Repo', 's 2 W'], 2, 'w fails because of s, s because of Repo.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component @Scope("prototype") class P { @Autowired Q q; }
@Component @Scope("prototype") class Q { @Autowired P p; }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(P.class, Q.class)) {
      System.out.print("up ");
      c.getBean(P.class);
      System.out.println("ok");
    } catch (RuntimeException e) { System.out.println("cycle"); }
  }
}`, ['cycle', 'up ok', 'ok', 'up cycle'], 3, 'The start works, as prototypes are only created on request; then the cycle cannot be resolved.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.BeanCreationException;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { A() { throw new IllegalStateException("no tax table"); } }
@Component class B { B(A a) {} }
public class Main {
  public static void main(String[] args) {
    try { new AnnotationConfigApplicationContext(B.class, A.class); }
    catch (BeanCreationException e) { System.out.println(e.getMostSpecificCause().getMessage()); }
  }
}`, ['no tax table', 'Error creating bean with name b', 'null', 'Failed to instantiate [A]'], 0, 'getMostSpecificCause returns the innermost exception.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
interface P {}
@Component class X implements P {}
@Component class Y implements P {}
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(X.class, Y.class)) { c.getBean(P.class); }
    catch (NoUniqueBeanDefinitionException e) { System.out.println(e.getNumberOfBeansFound() + " " + e.getBeanNamesFound()); }
  }
}`, ['1 [x]', '2 [x, y]', '0 null', '2 [X, Y]'], 1, 'The exception names the candidates, which is the first step to the solution.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
class G {
  static boolean cycle(Map<String, List<String>> g, String n, Set<String> path) {
    if (!path.add(n)) return true;
    for (String d : g.getOrDefault(n, List.of())) if (cycle(g, d, path)) return true;
    path.remove(n);
    return false;
  }
}
public class Main {
  public static void main(String[] args) {
    var diamond = Map.of("a", List.of("b", "c"), "b", List.of("d"), "c", List.of("d"));
    var ring = Map.of("a", List.of("b"), "b", List.of("c"), "c", List.of("b"));
    System.out.println(G.cycle(diamond, "a", new HashSet<>()) + " " + G.cycle(ring, "a", new HashSet<>()));
  }
}`, ['true true', 'false false', 'false true', 'true false'], 2, 'A diamond is no cycle: d is taken off the path again.'],
  ['o', `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;
@Component class A { @Autowired B b; }
@Component class B { @Autowired A a; @PostConstruct void p() { System.out.println(a != null ? "a, b=" + (a.b != null) : "no a"); } }
public class Main {
  public static void main(String[] args) { new AnnotationConfigApplicationContext(A.class, B.class).close(); }
}`, ['a, b=true', 'no a', 'An exception', 'a, b=false'], 3, 'B holds an early reference: A exists, but its field is not set yet.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class A { final ObjectProvider<B> b; A(ObjectProvider<B> b) { this.b = b; } int n() { return b.getObject().n; } }
@Component class B { int n = 4; B(A a) {} }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(A.class, B.class)) { System.out.println(c.getBean(A.class).n()); }
  }
}`, ['4', '0', 'null', 'BeanCurrentlyInCreationException'], 0, 'The provider fetches B only when used; then both are finished.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import java.util.Arrays;
@Component class A {}
class B {}
class Cfg { @Bean B made() { return new B(); } }
public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Cfg.class, A.class)) {
      System.out.println(Arrays.toString(c.getBeanNamesForType(B.class)) + " " + c.containsBean("b") + " " + c.getBeansOfType(A.class).size());
    }
  }
}`, ['[b] true 1', '[made] false 1', '[made] true 0', '[] false 1'], 1, 'The name comes from the method and not from the class.', { lib: 'Spring Framework 7.1' }],
  ['t', 'What is a circular dependency, and how does Spring deal with it?', 'Two or more beans need each other directly or through others. With constructor injection neither can be created first, and the start fails with a BeanCurrentlyInCreationException. With field or setter injection of singletons, Spring can create the first object, hand it out early from a cache and fill it later.\nThis early handing out means that a bean sees the other one half finished. Boot has therefore forbidden cycles by default since version 2.6. I regard a cycle as a sign of wrongly divided responsibilities and change the structure instead of allowing it.'],
  ['t', 'How do you break a cycle between OrderService and CustomerService?', 'First I ask which methods are really used in both directions. Usually one direction needs only a small part, for example a count or a check. I extract this part into a class of its own or let the service access the repository directly. If both continually need each other, they may belong together.\nIf one side only reacts, as in “customer blocked, cancel orders”, it publishes an event, and the other listens. Or the calling side defines an interface that the other implements. The aim is that the dependencies point in one direction. @Lazy, setters and the property are only temporary solutions.'],
  ['t', 'Explain the three levels of the singleton cache.', 'The first level, singletonObjects, contains finished beans. The second, earlySingletonObjects, contains objects already handed out early but not finished yet. The third, singletonFactories, contains a factory for each bean just created, which can supply the early reference.\nIf B asks for A, which is still in creation, the factory of A is called and its result stored in the second level. The factory is needed because A may have to be wrapped in a proxy: the proxy is then created early, so that B and the rest of the application hold the same object. Without a cycle the proxy is created normally after initialisation. It works only for singletons and not for constructor injection.'],
  ['t', 'An application does not start. How do you proceed?', 'With Boot I look for the block “APPLICATION FAILED TO START”: description and suggested action. Otherwise the last “Caused by” in the stack trace, as the outer exceptions only wrap it. I assign the innermost exception: no bean, several beans, a cycle, an exception of our own code, or configuration.\nFor missing beans: annotation, scanned package, profile or condition, class path, type. With auto-configuration --debug helps with the condition report. If it remains unclear, I reduce: a small context with only the suspicious classes, or git bisect. Finally I make sure that a test starting the context exists in the build.'],
  ['t', 'What can be the cause of “No qualifying bean of type …”?', 'The class has no stereotype annotation, or only the interface has one. It is in a package outside the component scan. A @Profile or a condition excludes it. The library or starter with the auto-configuration is missing on the class path. The type is not compatible, for example because of different generics or a JDK proxy that only has the interface.\nIn tests: a slice such as @WebMvcTest or @DataJpaTest deliberately loads only some beans. For Spring Data: the repository is not under the scanned package, or the module is missing. Which beans exist I see through getBeansOfType or the beans endpoint of the actuator.'],
  ['t', '@Transactional has no effect. What do you check?', 'Whether a proxy is in play at all: bean.getClass() should contain $$SpringCGLIB, or it is a JDK proxy. If not, the object was created with new, or transaction management is not enabled, or no transaction manager exists.\nIf the proxy is there: is the method called from within the same class through this? Is it private or final? Is it called in @PostConstruct? Is a checked exception thrown, with which no rollback takes place by default? Is it the wrong transaction manager? Within the method I can print TransactionSynchronizationManager.isActualTransactionActive() and activate the log of the transaction interceptor.'],
  ['t', 'Why is it an advantage that constructor injection “does not support” cycles?', 'It makes the cycle visible immediately, at the first start, when it arises. With field injection it would remain unnoticed and grow over the years until the classes can no longer be separated. A constructor makes it clear that an object is only created when its dependencies are finished; that is also a guarantee for the code in it.\nThe message thus gives early feedback about the design, like a compile error. In addition one sees by the number of parameters if a class does too much. If someone switches to field injection because of the message, they remove the smoke detector and not the fire.'],
  ['t', 'Which tools show you what is in the container and why?', 'In code: getBeanDefinitionNames, getBeansOfType and the bean definition with its origin. In Boot the actuator endpoints beans (all beans with dependencies), conditions (why auto-configurations apply or not), configprops and env (effective configuration and its source). The same report about conditions appears at start-up with --debug.\nThe log level debug for org.springframework.beans shows the creation of singletons in order, and the startup endpoint shows how long each took. IDEs display the beans and injection points. In production these endpoints must be protected, since they reveal a lot about the application.'],
  ['t', 'How does @Lazy at an injection point work, and when would you accept it?', 'Instead of the bean, a proxy is injected that asks the container for the actual bean at the first method call. This way the creation of the two beans is separated in time, and a constructor cycle becomes possible. For interfaces it is a JDK proxy, otherwise a CGLIB subclass.\nI accept it as a limited interim solution, such as when upgrading an old application, with a comment and a task to remove it. Another reasonable use is an expensive bean that is seldom needed. Disadvantages: creation errors show up only when it is used, and the cycle in the design remains.'],
  ['t', 'How do you prevent start-up errors from reaching production?', 'By a test that starts the complete application context, as close as possible to the real configuration and with a real database in a container. It catches missing and ambiguous beans, cycles and wrong mappings. Mandatory configuration is validated with @Validated on the settings classes, so that the start fails at once and not at the first request.\nIn addition I avoid beans that exist only in production. The deployment is done step by step with a readiness check: if the new version does not start, the old one continues to run. And an architecture test, for example with ArchUnit or Spring Modulith, prevents cycles between packages.'],
  ['c', 'Find the cycle', 'Write `static List<String> cycle(SortedMap<String, List<String>> deps)`: the beans of the **first** cycle found (going through the keys in order, dependencies in the order of the list), beginning with the bean at which the circle closes, without the way leading to it. No cycle → empty list. A bean that depends on itself is a cycle of length 1. Unknown dependencies have none of their own.', `import java.util.*;
class Cycles {
  static List<String> cycle(SortedMap<String, List<String>> deps) { return List.of(); }
}`, `checkEq(List.of(), Cycles.cycle(new TreeMap<>(Map.of("a", List.of("b", "c"), "b", List.of("d"), "c", List.of("d")))), "diamond");
checkEq(List.of("s", "t"), Cycles.cycle(new TreeMap<>(Map.of("a", List.of("s"), "s", List.of("x", "t"), "t", List.of("s")))), "without the way to it");
checkEq(List.of("a"), Cycles.cycle(new TreeMap<>(Map.of("a", List.of("a")))), "itself");
checkEq(List.of("b", "c", "d"), Cycles.cycle(new TreeMap<>(Map.of("a", List.of(), "b", List.of("a", "c"), "c", List.of("d"), "d", List.of("b")))), "three");
checkEq(List.of(), Cycles.cycle(new TreeMap<>()), "empty");
var big = new TreeMap<String, List<String>>(); for (int i = 10; i < 60; i++) big.put("n" + i, List.of("n" + (i + 1), "n" + (i + 2)));
checkEq(List.of(), Cycles.cycle(big), "must not take exponential time");`, `import java.util.*;
class Cycles {
  static List<String> cycle(SortedMap<String, List<String>> deps) {
    Set<String> done = new HashSet<>();
    for (String b : deps.keySet()) { var r = visit(b, deps, new ArrayList<>(), done); if (r != null) return r; }
    return List.of();
  }
  private static List<String> visit(String b, Map<String, List<String>> deps, List<String> path, Set<String> done) {
    int at = path.indexOf(b);
    if (at >= 0) return List.copyOf(path.subList(at, path.size()));
    if (done.contains(b)) return null;
    path.add(b);
    for (String d : deps.getOrDefault(b, List.of())) { var r = visit(d, deps, path, done); if (r != null) return r; }
    path.removeLast();
    done.add(b);
    return null;
  }
}`],
  ['c', 'Analyse a start-up error', 'Write `static String analyse(Throwable e)`: goes to the innermost cause (a cause chain may be circular: stop if an exception appears again) and returns by its **simple** class name: `NoSuchBean` → `"missing: <message>"`, `NotUnique` → `"ambiguous: <message>"`, `InCreation` → `"cycle: <message>"`, otherwise `"own code: <class>: <message>"`. Append ` (n levels)` if it was wrapped `n > 0` times.', `class Analyser {
  static String analyse(Throwable e) { return e.getMessage(); }
}
class NoSuchBean extends RuntimeException { NoSuchBean(String m) { super(m); } }
class NotUnique extends RuntimeException { NotUnique(String m) { super(m); } }
class InCreation extends RuntimeException { InCreation(String m) { super(m); } }`, `checkEq("missing: OrderRepo", Analyser.analyse(new NoSuchBean("OrderRepo")), "direct");
checkEq("ambiguous: card, paypal (2 levels)", Analyser.analyse(new RuntimeException("a", new RuntimeException("b", new NotUnique("card, paypal")))), "wrapped");
checkEq("cycle: a (1 levels)", Analyser.analyse(new RuntimeException("x", new InCreation("a"))), "cycle");
checkEq("own code: IllegalStateException: no table (1 levels)", Analyser.analyse(new RuntimeException("x", new IllegalStateException("no table"))), "own");
Exception a = new Exception("a"), b = new Exception("b", a); a.initCause(b);
checkEq("own code: Exception: a (1 levels)", Analyser.analyse(b), "circular causes");`, `import java.util.*;
class Analyser {
  static String analyse(Throwable e) {
    Set<Throwable> seen = Collections.newSetFromMap(new IdentityHashMap<>());
    int n = 0;
    seen.add(e);
    while (e.getCause() != null && seen.add(e.getCause())) { e = e.getCause(); n++; }
    String text = switch (e.getClass().getSimpleName()) {
      case "NoSuchBean" -> "missing: " + e.getMessage();
      case "NotUnique" -> "ambiguous: " + e.getMessage();
      case "InCreation" -> "cycle: " + e.getMessage();
      default -> "own code: " + e.getClass().getSimpleName() + ": " + e.getMessage();
    };
    return n == 0 ? text : text + " (" + n + " levels)";
  }
}
class NoSuchBean extends RuntimeException { NoSuchBean(String m) { super(m); } }
class NotUnique extends RuntimeException { NotUnique(String m) { super(m); } }
class InCreation extends RuntimeException { InCreation(String m) { super(m); } }`],
  ['c', 'Break the cycle by design', '`Customers` and `Orders` need each other. Restructure: `Customers` must no longer have a reference to `Orders`, but gets a `Consumer<Object>` for events and publishes `new CustomerBlocked(name)` in `block`. `Orders(Customers customers)` gets a method `void on(Object event)`, which cancels all orders of the customer for this event and ignores other events. `Customers.isBlocked(String)`, `Orders.place(customer, item)` (blocked customer → `IllegalStateException`) and `Orders.open(customer)` (open items) keep their behaviour.', `import java.util.*;
import java.util.function.*;
record CustomerBlocked(String name) {}
class Customers {
  private final Set<String> blocked = new HashSet<>();
  Orders orders;                                            // the cycle
  Customers(Consumer<Object> events) {}
  void block(String name) { blocked.add(name); orders.cancelAll(name); }
  boolean isBlocked(String name) { return blocked.contains(name); }
}
class Orders {
  private final Customers customers;
  private final Map<String, List<String>> open = new HashMap<>();
  Orders(Customers customers) { this.customers = customers; customers.orders = this; }
  void place(String customer, String item) {
    if (customers.isBlocked(customer)) throw new IllegalStateException(customer + " is blocked");
    open.computeIfAbsent(customer, c -> new ArrayList<>()).add(item);
  }
  void cancelAll(String customer) { open.remove(customer); }
  List<String> open(String customer) { return open.getOrDefault(customer, List.of()); }
  void on(Object event) {}
}`, `List<Consumer<Object>> listeners = new ArrayList<>(); List<Object> events = new ArrayList<>();
Customers c = new Customers(e -> { events.add(e); listeners.forEach(l -> l.accept(e)); });
Orders o = new Orders(c); listeners.add(o::on);
o.place("anna", "lamp"); o.place("ben", "drill"); o.on("something else"); checkEq(List.of("lamp"), o.open("anna"), "placed");
c.block("anna");
checkEq(List.of(new CustomerBlocked("anna")), events, "published"); checkEq(List.of(), o.open("anna"), "cancelled"); checkEq(List.of("drill"), o.open("ben"), "others stay");
boolean ex = false; try { o.place("anna", "x"); } catch (IllegalStateException e) { ex = true; } check(ex, "blocked");
for (var f : Customers.class.getDeclaredFields()) check(f.getType() != Orders.class, "Customers must not know Orders");`, `import java.util.*;
import java.util.function.*;
record CustomerBlocked(String name) {}
class Customers {
  private final Set<String> blocked = new HashSet<>();
  private final Consumer<Object> events;
  Customers(Consumer<Object> events) { this.events = events; }
  void block(String name) { blocked.add(name); events.accept(new CustomerBlocked(name)); }
  boolean isBlocked(String name) { return blocked.contains(name); }
}
class Orders {
  private final Customers customers;
  private final Map<String, List<String>> open = new HashMap<>();
  Orders(Customers customers) { this.customers = customers; }
  void place(String customer, String item) {
    if (customers.isBlocked(customer)) throw new IllegalStateException(customer + " is blocked");
    open.computeIfAbsent(customer, c -> new ArrayList<>()).add(item);
  }
  List<String> open(String customer) { return open.getOrDefault(customer, List.of()); }
  void on(Object event) { if (event instanceof CustomerBlocked b) open.remove(b.name()); }
}`],
],
};
