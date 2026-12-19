import { lesson } from '../mk.js';

export default {
'ioc-di': lesson({
  min: 23,
  learn: ['Explain inversion of control and dependency injection', 'Tell the three kinds of injection apart', 'Justify constructor injection with five reasons', 'Build a tiny DI container yourself', 'Test a class without Spring', 'Recognize when DI is overdone'],
  met: ['Who', 'Creates', 'Consequence'],
  boxes: [['app', 'OrderService', 'code', 'needs a Payment'], ['iface', 'Payment', 'doc', 'interface'], ['impl', 'CardPayment', 'gear', 'implementation'], ['cont', 'Container', 'cut', 'creates and connects']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'OBJECTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who calls new?',
      p: ['`class OrderService { private final CardPayment payment = new CardPayment("https://bank", "key-123"); }`. It works. Then comes the test, and it books real money. Then a customer wants PayPal, and you change `OrderService` although nothing about orders has changed. Then `CardPayment` gets a third constructor argument, and forty classes no longer compile.',
        'The mistake is a single word: `new`. Whoever creates their own dependency determines its class, its configuration and its lifetime. Spring Core exists to take this decision away from your classes. All the rest, from transactions to Spring AI, stands on this one idea.'],
      c: ['key', 'A class should state what it needs, and not create it.'], bad: ['app'], f: [['app', 'impl', 'bad', 'new']], o: { mem: { c: ['OrderService', 'new CardPayment(url, key)', 'tied together'], hl: [1] } }, note: 'private final CardPayment payment = new CardPayment("https://bank", "key-123");', m: ['OrderService', 'CardPayment', 'cannot be tested'] },
    { tag: 'THEORY', n: 'Inversion', h: 'Don’t call us, we’ll call you',
      p: ['In a program of your own, **your** code calls libraries. With **inversion of control** a framework calls your code: the servlet container calls `doGet`, JUnit calls your test method, and Spring creates your objects. You give up the control over the when and the who, and get in exchange everything that the framework can do at that place.',
        '**Dependency injection** is the form of it that concerns objects: somebody else passes your dependencies in. So IoC is the principle, DI one way of doing it. Another way is the service locator: the class asks a registry, `registry.get(Payment.class)`. That also avoids the `new`, but hides the dependency inside the method, and now everything depends on the registry.'],
      c: ['key', 'IoC is the principle, DI the technique: dependencies come from outside.'], on: ['cont'], f: [['cont', 'impl', 'good', 'creates'], ['cont', 'app', 'good', 'injects']], o: { mem: { c: ['IoC', 'DI', 'service locator', 'template method'], hl: [0, 1] } }, note: 'framework → your code   (Hollywood principle)', m: ['Container', 'all of them', 'class is free'], hub: [['sys', 'solid-principles'], ['py', 'composition-solid']] },
    { tag: 'SOLUTION', n: 'From outside', h: 'A constructor is enough',
      p: ['`class OrderService { private final Payment payment; OrderService(Payment payment) { this.payment = payment; } }`. That is all. `OrderService` now knows only the interface. Which class comes, with which address and which key, is decided by whoever calls the constructor. It no longer has to change if payment changes: that is the **dependency inversion principle** from SOLID.',
        'Note that there is no Spring in this code. You can wire it by hand in `main`: `new OrderService(new CardPayment(url, key))`. For ten classes this is perfectly fine, and even clearer than a framework. With 300 classes, scopes and proxies you want a container that does the wiring. But the classes themselves stay the same.'],
      c: ['tip', 'DI is a constructor parameter. The container is a convenience.'], on: ['app', 'iface'], f: [['app', 'iface', 'good', 'uses'], ['impl', 'iface', 'good', 'implements']], o: { mem: { c: ['new CardPayment(url, key)', '→ new OrderService(payment)'], hl: [0] } }, note: 'OrderService(Payment payment) { this.payment = payment; }', m: ['main()', 'both', 'interchangeable'] },
    { tag: 'CONCEPT', n: 'The container', h: 'What Spring does with it',
      p: ['You describe which classes are managed: with `@Component` on the class or `@Bean` on a method. Such an object is called a **bean**. At start-up Spring reads the descriptions, looks at the constructor of each class, searches for a fitting bean **by type** for every parameter, creates that first if necessary, and then calls the constructor. The result is a finished network of objects.',
        'The container is called `ApplicationContext`. By default there is exactly one object per bean definition, shared by everybody. `OrderService` needs `Payment`? Spring finds `CardPayment implements Payment` and passes it in. No annotation is necessary for this: if a class has **only one constructor**, Spring uses it by itself. `@Autowired` on it has been superfluous since Spring 4.3.'],
      c: ['key', 'Bean = object created and wired by the container. Found by type.'], on: ['cont', 'app', 'impl'], f: [['cont', 'impl', 'good', '1. new'], ['cont', 'app', 'good', '2. new(payment)']], o: { mem: { c: ['cardPayment', 'orderService(cardPayment)'], hl: [0, 1] } }, note: '@Service class OrderService { OrderService(Payment payment) { … } }', m: ['Spring', 'in the right order', 'network of beans'] },
    { tag: 'THEORY', n: 'Three kinds', h: 'Constructor, setter, field',
      p: ['**Constructor**: `OrderService(Payment p)`. **Setter**: `@Autowired void setPayment(Payment p)`, called after the constructor. **Field**: `@Autowired private Payment payment;`, set by reflection after the constructor, although it is private. All three work, and in old projects you see mostly the third, because it is the shortest.',
        'The Spring team has recommended the constructor for **required** dependencies for years. Setters are suitable for **optional** ones with a sensible default. Field injection is acceptable in test classes (`@Autowired` in a `@SpringBootTest`), because nobody creates a test class by hand. IntelliJ and Sonar warn everywhere else: “Field injection is not recommended”.'],
      c: ['tip', 'Required → constructor. Optional → setter. Field → tests only.'], on: ['app', 'cont'], o: { mem: { c: ['constructor', 'setter', 'field'], hl: [0] } }, note: '@Autowired private Payment payment;   // short, and the beginning of trouble', m: ['Spring', '3 ways', 'constructor preferred'],
      table: [['', 'Constructor', 'Setter', 'Field'], ['final possible', 'yes', 'no', 'no'], ['Object complete after new', 'yes', 'no', 'no'], ['Test without Spring', 'new X(fake)', 'new + set', 'reflection'], ['Circular dependency', 'noticed at once', 'goes through', 'goes through'], ['Too many dependencies', 'visible', 'half hidden', 'hidden']] },
    { tag: 'SOLUTION', n: 'Why constructors', h: 'Five reasons you can name in an interview',
      p: ['**1. final**: the field cannot be changed, and publication to other threads is safe. **2. Complete**: an object never exists without its dependencies; no `NullPointerException` on the first call. **3. Testable**: `new OrderService(fakePayment)`, without Spring and without reflection. **4. Honest**: the signature says what the class needs.',
        '**5. Early errors**: a circular dependency cannot even be constructed and is reported at start-up. And one side effect: a constructor with nine parameters looks bad. It is **meant** to: the class does too much. With `@Autowired` on nine fields nobody notices. Against the typing use a Lombok `@RequiredArgsConstructor` or simply the IDE.'],
      c: ['key', 'final, complete, testable, honest, early errors.'], on: ['app'], o: { mem: { c: ['final', 'complete', 'testable', 'honest', 'early'], hl: [0, 1, 2, 3, 4] } }, note: 'private final Payment payment;', m: ['constructor', 'all at once', 'no half object'] },
    { tag: 'PROBLEM', n: 'Field injection', h: 'A NullPointerException in the constructor',
      p: ['`@Autowired private Config config;` and in the constructor `this.url = config.url();`. Start: `NullPointerException`. The order is fixed: **first** the constructor runs, **then** Spring sets the fields. In the constructor all injected fields are still `null`. With a constructor parameter this mistake is impossible.',
        'The second trap is the test: `new OrderService()` compiles, and `place(…)` ends in a `NullPointerException`, because nobody has filled the private field. People then take `@InjectMocks` or start the entire Spring context for a unit test: ten seconds instead of ten milliseconds. The fault was not in the test.'],
      c: ['warn', 'Injected fields are null within the constructor.'], bad: ['app'], on: ['cont'], o: { mem: { c: ['1. new OrderService()', 'config = null ✗', '2. set fields by reflection'], hl: [1] } }, note: 'OrderService() { this.url = config.url(); }   // NullPointerException', m: ['new', 'then fields', 'too late'] },
    { tag: 'CODE', n: 'Spring at work', h: 'The network in the output',
      p: ['On the right there are four classes and no XML. `AnnotationConfigApplicationContext` gets them in the “wrong” order: `OrderService` first, its dependencies later. Spring still creates them in the right order, since it goes after the constructor parameters. `getBean` shows that there is only one `CardPayment`: `OrderService` and `RefundService` share it.',
        'At the end the same class without a container, with a lambda as payment: a unit test in one line. In a real application you hardly ever call `getBean` yourself; whoever does so in business code has rebuilt the service locator. The context appears in `main`, in tests and in framework code.'],
      c: ['tip', 'getBean belongs in main and in tests, not in services.'], on: ['cont', 'app', 'impl'], o: { mem: { c: ['bank created', 'payment created', 'orders created', 'refunds created'], hl: [0] } }, note: 'new AnnotationConfigApplicationContext(OrderService.class, …)', m: ['Spring', 'bank → payment → orders', '1 object each'] },
    { tag: 'CODE', n: 'Built by hand', h: 'A container in thirty lines',
      p: ['The second program contains a complete small container. `get(type)` looks for the class registered for the type, fetches its constructor by reflection, calls itself for each parameter (**recursion**!) and remembers the finished object in a map. That is dependency injection by constructor with singletons.',
        'If you understand this, the messages of Spring are no longer mysterious: “No qualifying bean” is the case in which no class was found; “expected single matching bean but found 2” is the second match; “currently in creation” is the set that notices a cycle. Spring adds scopes, proxies, post-processors, events and configuration, but the core is this recursion.'],
      c: ['key', 'Container = map + reflection + recursion over the constructor parameters.'], on: ['cont'], o: { mem: { c: ['get(OrderService)', '→ get(Payment)', '→ get(Bank)', '← new …'], hl: [1, 2] } }, note: 'for (int i = 0; i < types.length; i++) args[i] = get(types[i]);', m: ['get(A)', 'recursion', 'A(B(C))'] },
    { tag: 'CASE', n: 'Testing', h: 'The fast test is the reward',
      p: ['`var payment = new FakePayment(); var service = new OrderService(payment); service.place(50); assertEquals(50, payment.charged);`. It runs in under a millisecond, needs neither a database nor a bank, and always gives the same result. A fake is often more readable than a mock with ten `when(…)` lines.',
        'The same trick helps with hidden inputs: instead of `Instant.now()` inject a `Clock`, instead of `Math.random()` a `RandomGenerator`. Then “what happens on 29 February?” is an ordinary test with `Clock.fixed(…)`. Ask about each class: can I create it in a test with `new`? If not, something inside it calls `new` or a static method that it should not.'],
      c: ['tip', 'Inject a Clock too. Time is a dependency.'], on: ['app', 'iface'], o: { mem: { c: ['FakePayment', 'Clock.fixed(2028-02-29)', '1 ms'], hl: [1] } }, note: 'new OrderService(amount -> charged.add(amount), Clock.fixed(…))', m: ['the test', 'a fake', 'milliseconds'] },
    { tag: 'TRADE-OFF', n: 'Too much of it', h: 'Not every class is a bean',
      p: ['Beans are things with behaviour and dependencies: services, repositories, clients, configuration. **Not** beans: entities, DTOs, records, value objects such as `Money`, lists, builders. You create these with `new` as always. `new` is only bad for what you want to exchange or to share.',
        'An interface for each service with the single implementation `OrderServiceImpl` brings nothing as long as there is no second one; Spring and Mockito manage without it. Introduce it where there is a boundary: payment provider, mail, storage. And DI has a price: “who implements this?” is answered only at run time. The IDE helps with the bean symbols in the margin.'],
      c: ['warn', 'An interface with exactly one Impl forever is a file more and nothing else.'], on: ['app'], dim: ['cont'], o: { mem: { c: ['bean: OrderService', 'bean: PaymentClient', 'no bean: Order, Money, DTO'], hl: [2] } }, note: 'Order order = new Order(customer, items);   // quite right', m: ['you', 'data objects', 'with new'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked after the definition',
      p: ['“What is the benefit of Spring?” Do not say “less code”. Say: loose coupling, testability, central configuration, and one place at which cross-cutting things such as transactions can be added, because the container creates the object and can hand out a **proxy** instead. This last point connects DI with AOP and is the one most candidates forget.',
        '“Does DI need Spring?” No: constructors are enough; Guice, Dagger (at compile time) and CDI do it too. “Constructor or field?” Constructor, with the five reasons. “What if there are two implementations?” `@Primary` or `@Qualifier`, two lessons from now. “And a cycle?” A design error; the last lesson of the module is about it.'],
      c: ['key', 'Because the container creates the objects, it can wrap them: DI makes AOP possible.'], on: ['cont', 'app'], o: { mem: { c: ['coupling', 'tests', 'configuration', 'proxies'], hl: [3] } }, note: 'orderService → OrderService$$SpringCGLIB$$0', m: ['container', 'proxy instead of object', '+ transaction'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['A class declares its dependencies in the constructor and does not know where they come from. The container creates the objects in the right order and shares them. This is the whole idea; annotations only tell the container what it may take.',
        'In a review three things stand out at once: `new` of a service inside a service, `@Autowired` on a field, and `getBean` in business code. All three have the same cure: a constructor parameter.'],
      c: ['key', 'Ask for it in the constructor.'], on: ['app', 'iface', 'impl', 'cont'], o: { mem: { c: ['new in a service ✗', '@Autowired field ✗', 'getBean ✗', 'constructor ✓'], hl: [3] } }, note: 'declare → container creates → container connects', m: ['container', 'creates', 'class uses'],
      table: [['Term', 'Meaning'], ['IoC', 'the framework controls the flow'], ['DI', 'dependencies are passed in'], ['Bean', 'object managed by the container'], ['ApplicationContext', 'the container'], ['Service locator', 'class asks a registry itself']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.*;

interface Payment { String charge(int amount); }

@Component class Bank {
  Bank() { System.out.println("new Bank"); }
}

@Component class CardPayment implements Payment {
  CardPayment(Bank bank) { System.out.println("new CardPayment(bank)"); }
  public String charge(int amount) { return "card " + amount; }
}

@Service class OrderService {
  final Payment payment;                                  // final: set once, never null
  OrderService(Payment payment) {                         // one constructor: no @Autowired needed
    System.out.println("new OrderService(payment)");
    this.payment = payment;
  }
  String place(int amount) { return "order paid by " + payment.charge(amount); }
}

@Service class RefundService {
  final Payment payment;
  RefundService(Payment payment) { this.payment = payment; }
}

public class Main {
  public static void main(String[] args) {
    try (var context = new AnnotationConfigApplicationContext(
        OrderService.class, RefundService.class, CardPayment.class, Bank.class)) {     // any order
      OrderService orders = context.getBean(OrderService.class);
      System.out.println(orders.place(50));
      System.out.println("shared payment: " + (orders.payment == context.getBean(RefundService.class).payment));
    }
    OrderService test = new OrderService(amount -> "fake " + amount);                   // no Spring at all
    System.out.println(test.place(1));
  }
}`, out: `new Bank
new CardPayment(bank)
new OrderService(payment)
order paid by card 50
shared payment: true
new OrderService(payment)
order paid by fake 1` },
  codes: [
    { title: 'JAVA', name: 'MiniContainer.java', note: 'The core of Spring: a map, reflection and recursion. It also recognizes the three classic errors.', src: `import java.lang.reflect.Constructor;
import java.util.*;

class Container {
  private final List<Class<?>> components;
  private final Map<Class<?>, Object> singletons = new LinkedHashMap<>();
  private final Set<Class<?>> inCreation = new LinkedHashSet<>();
  Container(Class<?>... components) { this.components = List.of(components); }

  <T> T get(Class<T> type) {
    List<Class<?>> found = new ArrayList<>();
    for (Class<?> c : components) if (type.isAssignableFrom(c)) found.add(c);
    if (found.size() != 1) throw new IllegalStateException(type.getSimpleName() + ": expected 1 bean, found " + found.size());
    Class<?> impl = found.get(0);
    Object bean = singletons.get(impl);
    if (bean == null) singletons.put(impl, bean = create(impl));
    return type.cast(bean);
  }

  private Object create(Class<?> impl) {
    if (!inCreation.add(impl)) throw new IllegalStateException(impl.getSimpleName() + " is currently in creation: cycle");
    try {
      Constructor<?> constructor = impl.getDeclaredConstructors()[0];
      Class<?>[] types = constructor.getParameterTypes();
      Object[] args = new Object[types.length];
      for (int i = 0; i < types.length; i++) args[i] = get(types[i]);      // recursion
      return constructor.newInstance(args);
    } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    finally { inCreation.remove(impl); }
  }
}

interface Payment { String charge(int amount); }
class Bank { String transfer(int amount) { return "bank moves " + amount; } }
class CardPayment implements Payment {
  private final Bank bank;
  CardPayment(Bank bank) { this.bank = bank; }
  public String charge(int amount) { return bank.transfer(amount); }
}
class CashPayment implements Payment { public String charge(int amount) { return "cash " + amount; } }
class Orders {
  final Payment payment;
  Orders(Payment payment) { this.payment = payment; }
}
class Hen { Hen(Egg egg) {} }
class Egg { Egg(Hen hen) {} }

public class MiniContainer {
  public static void main(String[] args) {
    Container ok = new Container(Orders.class, CardPayment.class, Bank.class);
    System.out.println(ok.get(Orders.class).payment.charge(50));
    System.out.println("singleton: " + (ok.get(Payment.class) == ok.get(Orders.class).payment));
    fails(new Container(Orders.class), Orders.class);
    fails(new Container(Orders.class, CardPayment.class, CashPayment.class, Bank.class), Orders.class);
    fails(new Container(Hen.class, Egg.class), Hen.class);
  }
  static void fails(Container c, Class<?> type) {
    try { c.get(type); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
  }
}`, out: `bank moves 50
singleton: true
Payment: expected 1 bean, found 0
Payment: expected 1 bean, found 2
Hen is currently in creation: cycle` },
    { title: 'XML', name: 'pom.xml (for all the programs of this module)', src: `<properties>
  <maven.compiler.release>21</maven.compiler.release>
  <maven.compiler.parameters>true</maven.compiler.parameters>   <!-- -parameters: Spring needs the names -->
</properties>
<dependencies>
  <dependency>
    <groupId>org.springframework</groupId>
    <artifactId>spring-context</artifactId>
    <version>7.1.1</version>
  </dependency>
  <dependency>
    <groupId>jakarta.annotation</groupId>
    <artifactId>jakarta.annotation-api</artifactId>
    <version>3.0.0</version>
  </dependency>
</dependencies>` },
  ],
  quiz: [
    ['What is the relation between IoC and DI?', ['They are synonyms for proxies', 'DI is one way of realizing IoC', 'IoC is a Spring module', 'DI replaces interfaces'], 1, 'The principle and one technique.'],
    ['Which kind of injection permits `final` fields?', ['Field', 'Setter', 'Constructor', 'All'], 2, 'Final fields must be set by the end of the constructor.'],
    ['Is `@Autowired` necessary on the only constructor?', ['No', 'Yes', 'Only for interfaces', 'Only with two parameters'], 0, 'Superfluous since Spring 4.3.'],
  ],
  cheat: ['IoC: the framework controls; DI: dependencies come from outside.', 'Required → constructor; optional → setter; field only in tests.', 'Constructor: final, complete, testable, honest, early errors.', 'Injected fields are null in the constructor.', 'Found by type; one object per definition by default.', 'Container = map + reflection + recursion.', 'No beans: entities, DTOs, value objects.', 'getBean in business code = service locator.'],
}),

'application-context': lesson({
  min: 23,
  learn: ['Distinguish BeanFactory and ApplicationContext', 'Explain bean definitions as recipes', 'Recite the phases of refresh()', 'Register beans by annotation, method, lambda and BeanRegistrar', 'Use getBean, messages and resources', 'Say what happens at close()'],
  met: ['Phase', 'What exists', 'Who may act'],
  boxes: [['src', 'Configuration', 'doc', 'classes, @Bean, scan'], ['defs', 'Bean definitions', 'layers', 'name → recipe'], ['ctx', 'ApplicationContext', 'gear', 'refresh()'], ['beans', 'Singletons', 'db', 'finished objects']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'START-UP', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What happens in those three seconds?',
      p: ['`SpringApplication.run(…)`: a banner, forty log lines, three seconds, “Started ShopApplication”. In between several hundred objects were created. If something goes wrong there, the stack trace names methods such as `refresh`, `finishBeanFactoryInitialization` and `doCreateBean`. Whoever knows the phases reads from it at once **how far** the start got.',
        'At the centre stands one object, the **ApplicationContext**. It reads the configuration, makes a list of recipes from it, changes this list, and only then creates objects. These two halves, first descriptions and then instances, explain nearly everything that seems strange about Spring.'],
      c: ['key', 'First all the recipes, then the objects.'], on: ['ctx'], f: [['src', 'defs', 'good', 'read'], ['defs', 'ctx', 'good', ''], ['ctx', 'beans', 'good', 'create']], o: { mem: { c: ['read', 'definitions', 'create', 'ready'], hl: [1, 2] } }, note: 'at …AbstractApplicationContext.refresh(AbstractApplicationContext.java)', m: ['start', 'nothing yet', 'Spring'] },
    { tag: 'THEORY', n: 'Two interfaces', h: 'BeanFactory is the core, ApplicationContext the product',
      p: ['`BeanFactory` can do what is indispensable: keep definitions, create beans, `getBean`. It is **lazy**: an object is only created when somebody asks for it. `ApplicationContext` extends it and contains such a factory (`DefaultListableBeanFactory`). It creates all singletons **at start-up** and adds: events, messages in several languages, resources, environment, and automatic recognition of post-processors.',
        'So `@Autowired`, `@PostConstruct` or `@Transactional` do not work in a bare `BeanFactory`: they are handled by post-processors which only the context registers by itself. In practice you always use a context. The question “BeanFactory or ApplicationContext?” is nonetheless a classic in interviews; the answer is: lazy core against eager complete container.'],
      c: ['key', 'BeanFactory: lazy, minimal. ApplicationContext: eager, with everything else.'], on: ['ctx', 'beans'], o: { mem: { c: ['BeanFactory', '+ events', '+ messages', '+ resources', '+ post-processors'], hl: [0] } }, note: 'interface ApplicationContext extends ListableBeanFactory, MessageSource, ApplicationEventPublisher, ResourcePatternResolver, EnvironmentCapable …', m: ['getBean', 'factory', 'context'],
      table: [['', 'BeanFactory', 'ApplicationContext'], ['Singletons', 'at the first getBean', 'at start-up'], ['@Autowired, @PostConstruct', 'only by hand', 'yes'], ['AOP proxies', 'only by hand', 'yes'], ['Events, i18n, resources', 'no', 'yes'], ['Use', 'inside Spring', 'always']] },
    { tag: 'CONCEPT', n: 'Bean definition', h: 'The recipe, not the cake',
      p: ['A `BeanDefinition` describes how a bean is to be made: class or factory method, scope, lazy or not, primary or not, init and destroy method, `dependsOn`. Whether the recipe came from `@Component`, `@Bean`, XML or a lambda no longer matters afterwards. Each has a unique **name** in the context.',
        'Because the descriptions exist before the objects, tools can look at them and change them, without creating anything. This is how Spring Boot decides whether you have defined a `DataSource` of your own, and how `${…}` is replaced in definitions. `context.getBeanDefinitionNames()` lists them; a small Boot application has about 150, of which ten are yours.'],
      c: ['tip', 'Bean name → definition → object. Three things, not one.'], on: ['defs'], o: { mem: { c: ['name: cardPayment', 'class: CardPayment', 'scope: singleton', 'lazy: false'], hl: [0] } }, note: 'context.getBeanDefinition("cardPayment").getScope()', m: ['@Component', 'definition', 'no object yet'] },
    { tag: 'THEORY', n: 'refresh()', h: 'The sequence of start-up',
      p: ['`refresh()` has twelve steps; six of them you should know. **1** prepare the environment. **2** create the bean factory. **3** call the `BeanFactoryPostProcessor`s: here the `ConfigurationClassPostProcessor` reads your `@Configuration` classes and scans packages, so most of the definitions come into being only now. **4** register the `BeanPostProcessor`s.',
        '**5** create all singletons that are not lazy: by far the longest part. **6** finish: start `SmartLifecycle` beans (web server, message listeners) and publish the `ContextRefreshedEvent`. If an exception occurs at any point, the context destroys what has been created already and passes the exception on. There is no half-started context.'],
      c: ['key', 'Definitions → factory post-processors → bean post-processors → singletons → lifecycle → event.'], on: ['ctx', 'defs', 'beans'], o: { mem: { c: ['environment', 'BFPP: read + scan', 'register BPP', 'singletons', 'start lifecycle', 'refreshed event'], hl: [1, 3] } }, note: 'AbstractApplicationContext.refresh()', m: ['step 3', 'definitions', 'BeanFactoryPostProcessor'],
      table: [['Phase', 'In the stack trace'], ['read configuration', 'invokeBeanFactoryPostProcessors'], ['post-processors', 'registerBeanPostProcessors'], ['create singletons', 'finishBeanFactoryInitialization → preInstantiateSingletons'], ['start server', 'finishRefresh → startBeans'], ['single bean', 'doCreateBean → createBeanInstance / populateBean / initializeBean']] },
    { tag: 'CODE', n: 'Watching it', h: 'Every phase reports',
      p: ['The program on the right puts something that prints into each phase. Before `refresh()` the definitions exist but no object. Then the factory post-processor runs: it sees the definition of `Shop`, not an instance. Then comes the constructor of `Shop`, framed by the bean post-processor. At the end there are the lifecycle and the event.',
        'Also look at `Lazy`: its constructor is called only by `getBean`, long after the start. With `close()` the order is reversed: event, stop, destroy. `AnnotationConfigApplicationContext` with classes in the constructor calls `refresh()` itself; if you use the empty constructor, you must register and refresh by hand, precisely as here.'],
      c: ['tip', 'Empty constructor → register(…) → refresh(). With arguments: all in one.'], on: ['ctx', 'beans'], o: { mem: { c: ['register', 'refresh', 'definitions seen', 'Shop created', 'event'], hl: [2, 3] } }, note: 'var c = new AnnotationConfigApplicationContext();  c.register(…);  c.refresh();', m: ['refresh', 'in order', 'each phase'] },
    { tag: 'TRADE-OFF', n: 'Eager or lazy', h: 'Why Spring creates everything at once',
      p: ['Eager means: a wrong URL, a missing bean, a typing error in a configuration shows **at deployment** and not at three in the morning for the first customer with an invoice. And the first request is fast. The price is start-up time: with 500 beans a few seconds, which hurts in tests and with functions in the cloud.',
        '`@Lazy` on a bean postpones its creation until first use. `spring.main.lazy-initialization=true` does so for everything; nice on the developer’s machine, dangerous in production, because errors are postponed as well. If start-up time really counts, look at AOT processing, class data sharing or native images (next module) first.'],
      c: ['warn', 'Global lazy initialization moves errors from the start to the first user.'], on: ['beans'], bad: [], o: { mem: { c: ['eager: error at start', 'lazy: error at first use'], hl: [0] } }, note: '@Lazy @Component class PdfEngine { … }', m: ['500 beans', 'all', 'early errors'] },
    { tag: 'CONCEPT', n: 'Registering', h: 'Four ways into the context',
      p: ['**Annotation** on the class, found by scanning: the normal case for your own classes. **`@Bean` method** in a `@Configuration`: for foreign classes and everything that needs logic. **By hand**: `context.registerBean(Clock.class, Clock::systemUTC)` takes a lambda, without reflection; useful in tests and libraries. **XML**: only in old projects, but still supported.',
        'New in Spring Framework 7 is the **`BeanRegistrar`**: an interface with `register(BeanRegistry registry, Environment env)`, which you include with `@Import`. In it you may use ordinary `if` and `for`: one bean per configured tenant, for instance. Formerly you needed an `ImportBeanDefinitionRegistrar` with much internal knowledge for that.'],
      c: ['tip', 'Own class → annotation. Foreign class → @Bean. In a loop → BeanRegistrar.'], on: ['src', 'defs'], v: 'Spring 7', o: { mem: { c: ['@Component', '@Bean', 'registerBean(λ)', 'BeanRegistrar'], hl: [3] } }, note: 'for (String t : tenants) registry.registerBean(t, Tenant.class, s -> s.supplier(c -> new Tenant(t)));', m: ['before the start', 'definitions', 'you'] },
    { tag: 'CONCEPT', n: 'getBean', h: 'Asking, and the three refusals',
      p: ['`getBean(Payment.class)` by type, `getBean("cardPayment")` by name (returns `Object`), `getBean("cardPayment", Payment.class)` both. `getBeansOfType(Payment.class)` gives a map of name → bean. Refusals: `NoSuchBeanDefinitionException` (none), `NoUniqueBeanDefinitionException` (several), `BeanNotOfRequiredTypeException` (the name fits, the type does not).',
        'The last one has a typical cause: `getBean(OrderServiceImpl.class)`, although a JDK proxy stands there which implements only the interface. So ask for the interface. And once more: in services you use injection. `getBean` is for `main`, tests and diagnosis: for example “which beans of type `DataSource` are there, anyway?”.'],
      c: ['warn', 'getBean on a context before refresh() or after close(): IllegalStateException.'], on: ['ctx'], o: { mem: { c: ['by type', 'by name', 'by name + type', 'all of a type'], hl: [0] } }, note: 'String[] names = context.getBeanNamesForType(DataSource.class);', m: ['running', 'singletons', 'main, tests'] },
    { tag: 'CONCEPT', n: 'The additions', h: 'Messages, resources, events, environment',
      p: ['**Messages**: `getMessage("order.saved", args, locale)` reads `messages_de.properties`. **Resources**: `getResource("classpath:rates.csv")`, `file:`, `https:`, all with the same interface `Resource`; `classpath*:db/*.sql` finds several. Use `getInputStream()` and not `getFile()`: in the JAR a resource is not a file, and that is a favourite error after deployment.',
        '**Events**: `publishEvent(new OrderPlaced(id))`. **Environment**: profiles and properties, with a lesson of its own. You need not know the context for any of it: let yourself be injected with the small interface that you need, i.e. `ApplicationEventPublisher`, `MessageSource`, `ResourceLoader` or `Environment`.'],
      c: ['warn', 'getResource(…).getFile() works in the IDE and fails in the JAR.'], on: ['ctx'], o: { mem: { c: ['MessageSource', 'ResourceLoader', 'ApplicationEventPublisher', 'Environment'], hl: [1] } }, note: 'try (var in = loader.getResource("classpath:rates.csv").getInputStream()) { … }', m: ['classpath:', 'Resource', 'stream, not file'] },
    { tag: 'CONCEPT', n: 'Parent and child', h: 'Contexts can be nested',
      p: ['A context may have a **parent**. If it does not find a bean itself, it asks there; the parent does not see the children. Classic WARs used this: services in the root context, controllers in the context of the `DispatcherServlet`. From this came a nasty error: the service is scanned in **both**, exists twice, and only one of them has transactions.',
        'Spring Boot normally uses a single context. You meet hierarchies in Spring Cloud (bootstrap, one context per Feign client) and when the Actuator runs on a port of its own. Note: `getBeanNamesForType` looks only at its own level, whereas `containsBean` and `getBean` also ask the parent.'],
      c: ['tip', 'Child sees parent, parent does not see child.'], on: ['ctx'], o: { mem: { c: ['parent: services', 'child: controllers', 'child → parent ✓', 'parent → child ✗'], hl: [3] } }, note: 'child.setParent(root);', m: ['two levels', 'two sets', 'one direction'] },
    { tag: 'CONCEPT', n: 'The end', h: 'close() and the shutdown hook',
      p: ['`close()` publishes the `ContextClosedEvent`, stops the lifecycle beans (web server first accepts nothing more), calls the destroy methods in **reverse** order of creation, and empties the factory. Pools close their connections, `@PreDestroy` methods run. Afterwards the context cannot be restarted; you need a new one.',
        'Who calls it? Spring Boot registers a **shutdown hook** with the JVM which does so at SIGTERM or Ctrl+C. With a context of your own use `try (var c = …)` or `registerShutdownHook()`. With `kill -9` or a power cut nothing of this runs. So nothing that is indispensable may be in a `@PreDestroy` method.'],
      c: ['warn', 'kill -9 calls neither the hook nor @PreDestroy.'], on: ['ctx', 'beans'], o: { mem: { c: ['closed event', 'stop lifecycle', 'destroy in reverse', 'gone'], hl: [2] } }, note: 'try (var context = new AnnotationConfigApplicationContext(App.class)) { … }', m: ['SIGTERM', 'hook → close()', 'pools closed'] },
    { tag: 'CASE', n: 'Two contexts', h: 'The job that runs twice',
      p: ['An application sends each invoice twice. Cause: somewhere somebody wrote `new AnnotationConfigApplicationContext(AppConfig.class).getBean(Mailer.class)` in a utility class. This starts a **second** complete application: another connection pool, another scheduler, another singleton of everything. “Singleton” applies per context, not per JVM.',
        'In tests something similar happens on purpose: the Spring test framework caches contexts by their configuration. Each `@MockitoBean` in a different combination makes another context; with thirty of them the build takes minutes and the database runs out of connections. The number of starts in the log tells you.'],
      c: ['key', 'Singleton means: one per context.'], bad: ['ctx'], on: ['beans'], o: { mem: { c: ['context 1: scheduler', 'context 2: scheduler', '2 × mail'], hl: [2] } }, note: 'new AnnotationConfigApplicationContext(…) in the middle of the code ✗', m: ['2 contexts', '2 × everything', 'duplicate jobs'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['The context collects definitions, lets post-processors change them, creates all singletons, starts the lifecycle and reports that it is ready. If you keep this sequence in mind, you understand why conditions, placeholders and proxies work, for each belongs to one phase.',
        'In the interview draw the chain: configuration → definitions → `BeanFactoryPostProcessor` → `BeanPostProcessor` registered → singletons → `ContextRefreshedEvent`. Then add that the context is eager so that errors show up at the start.'],
      c: ['key', 'Read, adapt, create, start, report.'], on: ['src', 'defs', 'ctx', 'beans'], o: { mem: { c: ['read', 'adapt', 'create', 'start', 'report'], hl: [0, 1, 2, 3, 4] } }, note: 'definitions before instances', m: ['refresh', 'definitions, then objects', 'post-processors'],
      table: [['Error', 'Phase'], ['ClassNotFound in an annotation', 'reading'], ['Could not resolve placeholder', 'adapting or injecting'], ['No qualifying bean', 'creating'], ['Port already in use', 'starting'], ['exception in ApplicationRunner', 'after refresh']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.beans.factory.config.*;
import org.springframework.context.*;
import org.springframework.context.annotation.*;
import org.springframework.context.event.*;

class Shop implements SmartLifecycle {
  private boolean running;
  Shop() { System.out.println("4. constructor of Shop"); }
  public void start() { running = true; System.out.println("7. Shop starts (SmartLifecycle)"); }
  public void stop() { running = false; System.out.println("11. Shop stops"); }
  public boolean isRunning() { return running; }
  void destroy() { System.out.println("12. Shop is destroyed"); }
}
@Lazy class Rare { Rare() { System.out.println("9. constructor of Rare, at first use"); } }

class LookAtDefinitions implements BeanFactoryPostProcessor {
  public void postProcessBeanFactory(ConfigurableListableBeanFactory f) {
    System.out.println("3. definition of shop: " + f.containsBeanDefinition("shop") + ", object: " + f.containsSingleton("shop"));
  }
}
class LookAtBeans implements BeanPostProcessor {
  public Object postProcessBeforeInitialization(Object bean, String name) {
    if (name.equals("shop")) System.out.println("5. before initialization");
    return bean;
  }
  public Object postProcessAfterInitialization(Object bean, String name) {
    if (name.equals("shop")) System.out.println("6. after initialization");
    return bean;
  }
}

public class Main {
  public static void main(String[] args) {
    var context = new AnnotationConfigApplicationContext();
    context.registerBean("shop", Shop.class, definition -> definition.setDestroyMethodName("destroy"));
    context.register(Rare.class, LookAtDefinitions.class, LookAtBeans.class);
    context.addApplicationListener(event -> {
      if (event instanceof ContextRefreshedEvent) System.out.println("8. ContextRefreshedEvent");
      if (event instanceof ContextClosedEvent) System.out.println("10. ContextClosedEvent");
    });
    System.out.println("1. registered, nothing created");
    System.out.println("2. refresh()");
    context.refresh();
    context.getBean(Rare.class);
    context.close();
  }
}`, out: `1. registered, nothing created
2. refresh()
3. definition of shop: true, object: false
4. constructor of Shop
5. before initialization
6. after initialization
7. Shop starts (SmartLifecycle)
8. ContextRefreshedEvent
9. constructor of Rare, at first use
10. ContextClosedEvent
11. Shop stops
12. Shop is destroyed` },
  codes: [
    { title: 'JAVA', name: 'FactoryVsContext.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'Lazy core against eager container, `@Autowired` included, and the three refusals of getBean.', src: `import org.springframework.beans.BeansException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.support.*;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import java.time.Clock;

class Engine { Engine() { System.out.println("  Engine created"); } }
class Car { @Autowired Engine engine; }

public class FactoryVsContext {
  public static void main(String[] args) {
    var factory = new DefaultListableBeanFactory();
    factory.registerBeanDefinition("engine", new RootBeanDefinition(Engine.class));
    factory.registerBeanDefinition("car", new RootBeanDefinition(Car.class));
    System.out.println("factory: ready");
    System.out.println("factory: car.engine = " + factory.getBean(Car.class).engine);     // nobody handles @Autowired

    System.out.println("context: start");
    try (var context = new AnnotationConfigApplicationContext(Engine.class, Car.class)) {
      System.out.println("context: ready, engine injected: " + (context.getBean(Car.class).engine != null));
      context.registerBean("utc", Clock.class, Clock::systemUTC);                         // lambda instead of reflection
      context.registerBean("india", Clock.class, () -> Clock.system(java.time.ZoneId.of("Asia/Kolkata")));
      System.out.println(context.getBean("india", Clock.class).getZone());
      refuse(() -> context.getBean(Clock.class));
      refuse(() -> context.getBean("bike"));
      refuse(() -> context.getBean("utc", String.class));
    }
  }
  static void refuse(Runnable r) {
    try { r.run(); } catch (BeansException e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, out: `factory: ready
factory: car.engine = null
context: start
  Engine created
context: ready, engine injected: true
Asia/Kolkata
NoUniqueBeanDefinitionException
NoSuchBeanDefinitionException
BeanNotOfRequiredTypeException` },
    { title: 'JAVA', name: 'Tenants.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'A BeanRegistrar (Spring Framework 7): one bean per tenant, with an ordinary loop.', src: `import org.springframework.beans.factory.*;
import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import java.util.Map;

record Tenant(String name, int limit) {}

class TenantRegistrar implements BeanRegistrar {
  @Override public void register(BeanRegistry registry, Environment env) {
    int limit = env.getProperty("tenant.limit", Integer.class, 10);
    for (String name : env.getProperty("tenants", "acme,globex").split(","))
      registry.registerBean(name, Tenant.class, spec -> spec.supplier(context -> new Tenant(name, limit)));
  }
}

@Configuration
@Import(TenantRegistrar.class)
class AppConfig {}

public class Tenants {
  public static void main(String[] args) {
    System.setProperty("tenants", "acme,globex,initech");
    try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
      Map<String, Tenant> all = context.getBeansOfType(Tenant.class);
      all.forEach((name, tenant) -> System.out.println(name + " -> " + tenant));
    }
  }
}`, out: `acme -> Tenant[name=acme, limit=10]
globex -> Tenant[name=globex, limit=10]
initech -> Tenant[name=initech, limit=10]` },
  ],
  quiz: [
    ['When does an ApplicationContext create singletons by default?', ['At the first getBean', 'At the first request', 'During refresh(), at start-up', 'When compiling'], 2, 'So configuration errors show at once.'],
    ['What exists when a BeanFactoryPostProcessor runs?', ['Bean definitions but hardly any objects', 'All singletons', 'Nothing', 'Only proxies'], 0, 'That is why it can still change the recipes.'],
    ['A second ApplicationContext in the same JVM: how many objects of a singleton are there?', ['One', 'Two', 'None', 'One per thread'], 1, 'Singleton applies per context.'],
  ],
  cheat: ['ApplicationContext = BeanFactory + eager singletons + events + i18n + resources + post-processors.', 'BeanDefinition = recipe: class, scope, lazy, primary, init/destroy.', 'refresh: definitions → BFPP → register BPP → singletons → lifecycle → ContextRefreshedEvent.', '@Component (own), @Bean (foreign), registerBean(λ), BeanRegistrar (loops, Spring 7).', 'NoSuchBean…, NoUniqueBean…, BeanNotOfRequiredType….', 'Resource: getInputStream(), not getFile().', 'close(): event → stop → destroy in reverse; not with kill -9.', 'Singleton = one per context.'],
}),

'stereotypes-scanning': lesson({
  min: 21,
  learn: ['Say what @Component does and does not do', 'Explain the real differences of @Service, @Repository, @Controller', 'Predict which packages are scanned', 'Predict bean names, including the odd cases', 'Write your own stereotype and a filter', 'Find the reason when a bean is missing'],
  met: ['Class', 'Scanner', 'Bean name'],
  boxes: [['cls', 'Your class', 'code', '@Service'], ['scan', 'Component scan', 'search', 'reads .class files'], ['defs', 'Bean definitions', 'layers', 'orderService'], ['ctx', 'Context', 'gear', 'creates objects']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FOUND', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'It compiles, but Spring does not know it',
      p: ['You write `@Service class MailService` in the package `com.mailing`, inject it, and the start fails: “required a bean of type MailService that could not be found”. The annotation is there, the class is there, the code compiles. The application class lies in `com.shop`. That is the whole reason: nobody has ever looked into `com.mailing`.',
        'An annotation does nothing by itself; this you know from the lesson on annotations. Somebody has to **look for** it. This somebody is the component scan, and it follows a few strict rules about where it looks, what it accepts and what it calls the result.'],
      c: ['key', '@Service is only a mark. The scan finds it, or it does not.'], bad: ['cls'], on: ['scan'], f: [['scan', 'cls', 'bad', 'other package']], o: { mem: { c: ['com.shop ✓', 'com.shop.orders ✓', 'com.mailing ✗'], hl: [2] } }, note: 'Parameter 0 of constructor in OrderService required a bean of type MailService that could not be found.', m: ['MailService', 'not visited', '–'] },
    { tag: 'CONCEPT', n: '@Component', h: 'The basic mark',
      p: ['`@Component` on a class says: “make one object of me and manage it”. Together with scanning it becomes a bean definition with the scope singleton. The class needs a constructor whose parameters Spring can supply, nothing else: no interface, no superclass, it need not even be `public`.',
        'Ignored are interfaces, abstract classes and **non-static inner classes**, as they cannot be created on their own. A static nested class is accepted. Records are possible too, but as a bean rarely sensible. And note: the annotation is not `@Inherited`. If the superclass is a `@Component`, the subclass is not thereby one as well.'],
      c: ['warn', 'Abstract classes, interfaces and inner classes are skipped without a word.'], on: ['cls', 'defs'], f: [['cls', 'defs', 'good', 'definition']], o: { mem: { c: ['class ✓', 'static nested ✓', 'abstract ✗', 'interface ✗', 'inner ✗'], hl: [0, 1] } }, note: '@Component class PriceFormatter { … }', m: ['concrete', 'accepted', 'priceFormatter'] },
    { tag: 'THEORY', n: 'Stereotypes', h: '@Service, @Repository, @Controller',
      p: ['All three carry `@Component` themselves (**meta-annotation**), so the scan finds them in the same way. `@Service` adds **nothing** technically: it only says “business logic here”. `@Repository` adds something: a post-processor translates exceptions of JPA and others into Spring’s `DataAccessException`, so that the service does not need to know Hibernate.',
        '`@Controller` is what Spring MVC looks for when it collects `@RequestMapping` methods; with `@Component` alone your URLs would give 404 (since Spring 6; before that a `@RequestMapping` on the class was enough). `@RestController` = `@Controller` + `@ResponseBody`. `@Configuration` is a component too, with special treatment in the next lesson.'],
      c: ['key', '@Service: meaning only. @Repository: translates exceptions. @Controller: is searched for mappings.'], on: ['cls'], o: { mem: { c: ['@Component', '← @Service', '← @Repository', '← @Controller ← @RestController'], hl: [0] } }, note: '@Component public @interface Service { … }', m: ['@Service', 'via @Component', 'orderService'],
      table: [['Annotation', 'Layer', 'Technical addition'], ['@Component', 'anything', '–'], ['@Service', 'business logic', 'none'], ['@Repository', 'data access', 'exception translation'], ['@Controller', 'web', 'handler for @RequestMapping'], ['@RestController', 'web', '+ @ResponseBody'], ['@Configuration', 'wiring', '@Bean methods, CGLIB proxy']] },
    { tag: 'CONCEPT', n: 'Where it looks', h: 'From this package downwards',
      p: ['`@ComponentScan` without parameters scans the **package of the class on which it stands**, and everything below it. `@SpringBootApplication` contains it. Hence the rule: put the main class into the root package, `com.shop.ShopApplication`, then `com.shop.orders`, `com.shop.mail` and so on are all covered.',
        'Other packages you name explicitly: `@SpringBootApplication(scanBasePackages = {"com.shop", "com.mailing"})`, or, safe against renaming, `@ComponentScan(basePackageClasses = MailMarker.class)`. For a shared library an `@Import(MailConfig.class)` or an auto-configuration is better: whoever uses it should not need to know its package structure.'],
      c: ['tip', 'Main class in the root package, and the question hardly ever arises.'], on: ['scan', 'cls'], o: { mem: { c: ['com.shop.ShopApplication', 'com.shop.orders ✓', 'com.shop.mail ✓', 'com.mailing ✗'], hl: [0] } }, note: '@SpringBootApplication(scanBasePackages = {"com.shop", "com.mailing"})', m: ['com.shop.*', 'all levels below', 'found'] },
    { tag: 'PROBLEM', n: 'Default package', h: 'Scanning without a package',
      p: ['If the main class has no `package` line, the base package is the empty string, and that means: **everything on the class path**. The scan then reads your classes and those of all the libraries, finds configuration classes of Spring itself which nobody asked for, and fails with strange conflicts. While preparing this lesson exactly this happened: `ConflictingBeanDefinitionException` from inside `spring-web`.',
        'Spring Boot warns: “Your ApplicationContext is unlikely to start due to a @ComponentScan of the default package”. The same happens on a smaller scale with `@ComponentScan("com")` or `"org"`. Choose the base package as narrowly as possible; this also shortens the start.'],
      c: ['warn', 'No package = scan of all the JARs.'], bad: ['scan'], o: { mem: { c: ['""', '→ your classes', '→ spring-web', '→ 40 other JARs'], hl: [0] } }, note: 'ConflictingBeanDefinitionException: … conflicts with existing, non-compatible bean definition of same name', m: ['no package', 'everything', 'conflict'] },
    { tag: 'THEORY', n: 'How it reads', h: 'Bytecode, without loading classes',
      p: ['The scan lists all `.class` files under the base package, in directories and JARs, and reads their **bytecode** directly (with a class-file reader, not through reflection). In this way it sees the annotations without loading the class or running its static initializer. Only candidates become definitions, and only these are loaded later.',
        'This is why a scanned class may mention types which are missing on the class path, as long as it is excluded by a condition: the basis of auto-configuration. The cost is proportional to the number of files: some 1000 classes take a few hundred milliseconds. With **AOT** processing the search takes place at build time, and at run time there is generated code instead.'],
      c: ['tip', 'The scan reads files. Classes are loaded only if they become beans.'], on: ['scan'], o: { mem: { c: ['OrderService.class', 'read constant pool', '@Service? ✓', 'definition'], hl: [1] } }, note: 'classpath*:com/shop/**/*.class', m: ['1000 files', 'read, not loaded', '50 beans'] },
    { tag: 'CONCEPT', n: 'Names', h: 'orderService, but URLRepo',
      p: ['Without a value the bean is called like the class with a small first letter: `OrderService` → `orderService`. Exception: if the **first two** letters are capitals, the name stays as it is: `URLRepo` → `URLRepo`. That is the old JavaBeans rule. Nested classes carry the outer name: `outer.Inner`. A name of your own: `@Service("mail")`.',
        'Two classes with the same simple name in different packages, `com.shop.a.Mapper` and `com.shop.b.Mapper`, collide: `ConflictingBeanDefinitionException`. Give one of them a name, or use fully qualified names as a rule (`nameGenerator = FullyQualifiedAnnotationBeanNameGenerator.class`), which is useful in modular monoliths.'],
      c: ['warn', 'Same class name in two packages = start-up error.'], on: ['defs'], o: { mem: { c: ['OrderService → orderService', 'URLRepo → URLRepo', 'Outer.Inner → outer.Inner'], hl: [1] } }, note: '@Service("mail") class SmtpMailService { … }', m: ['URLRepo', 'two capitals', 'URLRepo'] },
    { tag: 'CODE', n: 'The scan live', h: 'What is found under com.shop?',
      p: ['The program on the right has the package `com.shop` and starts a scan of it. Compare the list with the source: the abstract class, the interface and the inner class are missing, the static nested class is there, `URLRepo` keeps its capitals, and `Legacy` was kept out by a filter.',
        '`@UseCase` is an annotation of our own which carries `@Service`. The scan accepts it, and the value `"ship"` becomes the bean name because of `@AliasFor`. `PriceHandler` has no annotation at all and was accepted by an **include filter** for its name. The last line shows why a plain `isAnnotationPresent` is not enough to recognize such classes.'],
      c: ['key', 'Found = concrete class + (stereotype or include filter) − exclude filter.'], on: ['cls', 'scan', 'defs'], o: { mem: { c: ['orderService', 'URLRepo', 'outer.Inner', 'ship', 'priceHandler'], hl: [3, 4] } }, note: '@ComponentScan(includeFilters = …, excludeFilters = …)', m: ['10 classes', 'filters', '6 beans'] },
    { tag: 'CONCEPT', n: 'Own stereotypes', h: 'An annotation that speaks your language',
      p: ['`@Target(TYPE) @Retention(RUNTIME) @Service @Transactional public @interface UseCase {}`. Put `@UseCase` on a class and it is a bean with transactions. Such **composed annotations** bundle decisions: the name describes the role, and if the settings change, there is one place. Spring itself is made of them: `@GetMapping`, `@RestController`, `@SpringBootApplication`.',
        'Values are passed on with `@AliasFor(annotation = Component.class) String value() default "";`. Do not forget `@Retention(RUNTIME)`, otherwise the annotation is not visible at run time. With an architecture test (ArchUnit) you can then demand: “classes in `..usecase..` carry `@UseCase`”. Use this sparingly: three speaking stereotypes help, thirty confuse.'],
      c: ['tip', 'Composed annotation = one name for a repeated group of annotations.'], on: ['cls'], o: { mem: { c: ['@UseCase', '= @Service', '+ @Transactional'], hl: [0] } }, note: '@UseCase class ShipOrder { … }', m: ['ShipOrder', 'via @UseCase', 'shipOrder'] },
    { tag: 'TRADE-OFF', n: 'Annotation or @Bean', h: 'When scanning is not suitable',
      p: ['Scanning is convenient: new class, annotation, done. But the configuration is **scattered**: which beans exist you only learn at run time. `@Bean` methods in a configuration class show the wiring in one place, work with foreign classes and allow logic, at the price of more typing.',
        'The usual mixture: your own services with annotations, infrastructure and libraries with `@Bean`. In a pure domain module without a dependency on Spring (hexagonal architecture) you leave the annotations out and wire everything with `@Bean` in an outer layer. A class should not have both: `@Component` **and** a `@Bean` method makes two beans.'],
      c: ['warn', '@Component plus a @Bean method for the same class = two beans or an overwritten one.'], on: ['cls', 'ctx'], o: { mem: { c: ['own → @Service', 'foreign → @Bean', 'both ✗'], hl: [2] } }, note: '@Bean ObjectMapper mapper() { … }   // you cannot annotate Jackson', m: ['own class', 'scan', 'foreign class: @Bean'] },
    { tag: 'CASE', n: 'Layers', h: 'What belongs in which class?',
      p: ['The stereotypes describe an order: the controller speaks HTTP, the service decides, the repository stores. A `@Repository` which checks discounts, or a `@Controller` with SQL, is called right and built wrong. The annotation does not enforce anything; reviews and ArchUnit do.',
        'More important than layers is cutting by **topic**: `com.shop.orders` contains `OrderController`, `OrderService`, `OrderRepository`; not `com.shop.controllers` with forty controllers. Then classes can stay package-private, for Spring needs no `public`, and the compiler helps you protect the module. Spring Modulith checks such borders automatically.'],
      c: ['tip', 'Packages by topic, classes package-private. Spring finds them nonetheless.'], on: ['cls', 'defs'], o: { mem: { c: ['orders: Controller, Service, Repository', 'mail: …', 'billing: …'], hl: [0] } }, note: '@Service class OrderService { }   // not public: only visible in com.shop.orders', m: ['by topic', 'scan all', 'hidden inside'] },
    { tag: 'INTERVIEW', n: 'Bean not found', h: 'A checklist of six questions',
      p: ['“No qualifying bean of type X”. **1** Is there a stereotype on the **class** (not on the interface)? **2** Does the class lie below the base package? **3** Is it concrete and not an inner class? **4** Does a condition or a profile prevent it (`@Profile("prod")`, `@ConditionalOnProperty`)? **5** Is the module on the class path at all? **6** In a test: does the slice (`@WebMvcTest`) load services at all?',
        'For the last point: `@WebMvcTest` scans only web classes, `@DataJpaTest` only repositories; services must be provided with `@Import` or a mock. To look, set `logging.level.org.springframework.context.annotation=debug`, which logs each “Identified candidate component class”.'],
      c: ['key', 'Annotation, package, concrete, condition, class path, test slice.'], on: ['scan'], bad: ['cls'], o: { mem: { c: ['annotation?', 'package?', 'concrete?', 'profile?', 'class path?', 'slice?'], hl: [1] } }, note: 'logging.level.org.springframework.context.annotation=debug', m: ['X missing', '6 questions', 'found'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['A stereotype marks, the scan finds, and the result is a bean definition under a derived name. Only `@Repository` and `@Controller` have effects of their own; `@Service` is a message to the reader, and a useful one.',
        'The main class lies in the root package, base packages are narrow, class names unique. If one of these three does not hold, you get one of the errors in the table.'],
      c: ['key', 'Mark → scan → definition → object.'], on: ['cls', 'scan', 'defs', 'ctx'], o: { mem: { c: ['mark', 'scan', 'definition', 'object'], hl: [0, 1, 2, 3] } }, note: '@ComponentScan: own package and below', m: ['class', 'found', 'named'],
      table: [['Symptom', 'Reason'], ['bean not found', 'other package'], ['404 for all URLs', '@Component instead of @Controller'], ['ConflictingBeanDefinitionException', 'same name twice'], ['start fails in foreign classes', 'default package or "org"'], ['own annotation without effect', '@Retention(RUNTIME) is missing']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `package com.shop;

import org.springframework.context.annotation.*;
import org.springframework.core.annotation.*;
import org.springframework.stereotype.*;
import java.lang.annotation.*;

@Retention(RetentionPolicy.RUNTIME)
@Service
@interface UseCase {
  @AliasFor(annotation = Component.class, attribute = "value") String value() default "";
}

@Service class OrderService {}
@Repository class URLRepo {}
@UseCase("ship") class ShipOrder {}
class PriceHandler {}                                     // no annotation: include filter
@Component class LegacyMailer {}                          // exclude filter
@Component abstract class AbstractJob {}                  // not concrete
@Component interface Port {}                              // not concrete
class Outer {
  @Component static class Nested {}
  @Component class Inner {}                               // needs an Outer object
}

@Configuration
@ComponentScan(                                           // no package given: this one and below
    includeFilters = @ComponentScan.Filter(type = FilterType.REGEX, pattern = ".*Handler"),
    excludeFilters = @ComponentScan.Filter(type = FilterType.REGEX, pattern = ".*Legacy.*"))
class AppConfig {}

public class Main {
  public static void main(String[] args) {
    try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
      for (String name : context.getBeanDefinitionNames())
        if (!name.startsWith("org.springframework"))
          System.out.println(name + " -> " + context.getBean(name).getClass().getSimpleName());
    }
    System.out.println("direct: " + ShipOrder.class.isAnnotationPresent(Component.class)
        + ", merged: " + AnnotatedElementUtils.hasAnnotation(ShipOrder.class, Component.class));
  }
}`, out: `appConfig -> AppConfig
orderService -> OrderService
outer.Nested -> Nested
priceHandler -> PriceHandler
ship -> ShipOrder
URLRepo -> URLRepo
direct: false, merged: true` },
  codes: [
    { title: 'JAVA', name: 'MiniScan.java', note: 'A scan without Spring: which of these classes would be taken, and under what name?', src: `import java.lang.annotation.*;
import java.lang.reflect.Modifier;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Component { String value() default ""; }
@Retention(RetentionPolicy.RUNTIME) @Component @interface Service {}

@Service class OrderService {}
@Component class URLRepo {}
@Component("mail") class SmtpMailer {}
@Component abstract class Base {}
class Child extends Base {}                                // @Component is not @Inherited
class Plain {}

public class MiniScan {
  static Component find(Class<?> c) {                      // on the class, or on one of its annotations
    Component direct = c.getAnnotation(Component.class);
    if (direct != null) return direct;
    for (Annotation a : c.getAnnotations()) {
      Component meta = a.annotationType().getAnnotation(Component.class);
      if (meta != null) return meta;
    }
    return null;
  }
  static String name(Class<?> c, Component component) {
    if (!component.value().isEmpty()) return component.value();
    String s = c.getSimpleName();
    if (s.length() > 1 && Character.isUpperCase(s.charAt(0)) && Character.isUpperCase(s.charAt(1))) return s;
    return Character.toLowerCase(s.charAt(0)) + s.substring(1);
  }
  public static void main(String[] args) {
    for (Class<?> c : List.of(OrderService.class, URLRepo.class, SmtpMailer.class, Base.class, Child.class, Plain.class)) {
      Component component = find(c);
      boolean concrete = !Modifier.isAbstract(c.getModifiers());
      System.out.println(c.getSimpleName() + ": " + (component == null ? "no stereotype" : !concrete ? "abstract, skipped" : "bean " + name(c, component)));
    }
  }
}`, out: `OrderService: bean orderService
URLRepo: bean URLRepo
SmtpMailer: bean mail
Base: abstract, skipped
Child: no stereotype
Plain: no stereotype` },
  ],
  quiz: [
    ['What does `@Service` do technically beyond `@Component`?', ['It starts a transaction', 'Nothing', 'It makes the class thread-safe', 'It creates an interface'], 1, 'It is a message to the reader.'],
    ['`@SpringBootApplication` is in `com.shop.app`. Is `com.shop.orders.OrderService` found?', ['Yes', 'Only if it is public', 'No', 'Only with an interface'], 2, 'com.shop.orders is not below com.shop.app.'],
    ['What is the bean of the class `URLRepo` called?', ['uRLRepo', 'urlRepo', 'url-repo', 'URLRepo'], 3, 'With two capitals at the beginning nothing is changed.'],
  ],
  cheat: ['@Component + scan = singleton definition.', '@Service: meaning; @Repository: exception translation; @Controller: mappings.', 'Scan: package of the annotated class and below.', 'Main class in the root package, never in the default package.', 'Name: first letter small; two capitals → unchanged; @Service("x").', 'Skipped: abstract, interface, inner class.', 'Own stereotype: @Retention(RUNTIME) + @Service + @AliasFor.', 'Missing bean: annotation, package, concrete, condition, class path, slice.'],
}),

'java-config': lesson({
  min: 22,
  learn: ['Write @Bean methods with parameters', 'Explain why a() called twice gives one object', 'Compare full and lite mode', 'Compose configurations with @Import', 'Avoid the traps: final, static, duplicate beans', 'Use conditions and destroy methods'],
  met: ['Call', 'Goes to', 'Objects'],
  boxes: [['cfg', '@Configuration', 'doc', 'your class'], ['cglib', 'CGLIB subclass', 'shield', 'intercepts @Bean calls'], ['meth', '@Bean method', 'code', 'recipe in Java'], ['ctx', 'Context', 'db', 'singletons']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'OBJECTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How can one call return the same object?',
      p: ['`@Bean DataSource ds() { return new HikariDataSource(); }` and below it `@Bean OrderRepo orders() { return new OrderRepo(ds()); }` and `@Bean UserRepo users() { return new UserRepo(ds()); }`. The method `ds()` is called three times: by Spring and twice by you. In Java that would be three connection pools. In fact there is **one**.',
        'Something must be standing between your call and your method. If you remove this something, with one harmless-looking word in an annotation or with `@Component` instead of `@Configuration`, there suddenly are three pools, without any error. This lesson is about this something.'],
      c: ['key', 'In a @Configuration class a call of a @Bean method is a lookup in the context.'], on: ['cglib', 'ctx'], f: [['meth', 'cglib', 'good', 'ds()'], ['cglib', 'ctx', 'good', 'already there?']], o: { mem: { c: ['ds() by Spring → new', 'ds() in orders() → same', 'ds() in users() → same'], hl: [0] } }, note: 'new OrderRepo(ds())   …   new UserRepo(ds())', m: ['ds() × 3', 'proxy', '1 pool'] },
    { tag: 'CONCEPT', n: '@Bean', h: 'A factory method as a recipe',
      p: ['A method with `@Bean` in a configuration class is a bean definition: name = method name, type = return type, content = what you return. Within it you are free: builders, conditions, loops, several steps. This is the way for everything you cannot annotate: `Clock`, `RestClient`, `ObjectMapper`, a connection pool.',
        'Make the **return type** as concrete as is useful. Spring decides from it, before the object exists, what the bean is suitable for. If the method returns `Object` or an interface, somebody who wants the concrete class does not find it early on. The method need not be public, but must not be `private` or `final` in full mode.'],
      c: ['tip', 'Method name = bean name. So name it after the thing: paymentClient(), not getClient().'], on: ['meth', 'ctx'], f: [['meth', 'ctx', 'good', 'result becomes bean']], o: { mem: { c: ['name: clock', 'type: Clock', 'recipe: Clock.systemUTC()'], hl: [2] } }, note: '@Bean Clock clock() { return Clock.systemUTC(); }', m: ['clock()', 'Spring', '1 Clock'] },
    { tag: 'CONCEPT', n: 'Parameters', h: 'Dependencies as method parameters',
      p: ['`@Bean OrderRepo orders(DataSource ds) { return new OrderRepo(ds); }`. The parameters are resolved like those of a constructor: by type, with qualifiers, `Optional`, `List`. It does not matter in which class the `DataSource` is defined, whether by `@Bean`, by scanning or by auto-configuration.',
        'This style is to be preferred over calling `ds()`: it works in every mode, also across configuration classes, and shows the dependency in the signature. Calls between methods are only possible within the same class. If you remember just one thing of this lesson, take this: **pass parameters instead of calling methods**, and the trap from step 1 cannot catch you.'],
      c: ['key', 'Parameters instead of calls: always right, in every mode.'], on: ['meth', 'ctx'], f: [['ctx', 'meth', 'good', 'ds']], o: { mem: { c: ['orders(DataSource ds)', 'users(DataSource ds)', 'the same ds'], hl: [2] } }, note: '@Bean OrderRepo orders(DataSource ds) { return new OrderRepo(ds); }', m: ['orders(ds)', 'context', 'the same one'] },
    { tag: 'THEORY', n: 'Full mode', h: 'The CGLIB subclass',
      p: ['For a `@Configuration` class Spring generates a subclass at start-up, `AppConfig$$SpringCGLIB$$0`, and creates an object of this. It overrides every `@Bean` method: is the call coming from the container, which is just creating this bean? Then `super.ds()`. Otherwise: `beanFactory.getBean("ds")`. So your call lands in the context and not in your method.',
        'You remember from the lesson on proxies that `this.method()` bypasses a proxy. Here it works nevertheless: the proxy is not a wrapper around a target but **the object itself**, a subclass, and `this.ds()` is dispatched dynamically to the overridden method. For that the class must not be `final`; otherwise: “@Configuration class may not be final”.'],
      c: ['key', 'Full mode = subclass that overrides @Bean methods. this.ds() is intercepted too.'], on: ['cglib'], f: [['cfg', 'cglib', 'good', 'extended by']], o: { mem: { c: ['AppConfig$$SpringCGLIB$$0 extends AppConfig', 'ds(): getBean("ds")'], hl: [1] } }, note: 'ds() { return creating("ds") ? super.ds() : beanFactory.getBean("ds"); }', m: ['this.ds()', 'overridden', 'existing bean'] },
    { tag: 'PROBLEM', n: 'Lite mode', h: 'proxyBeanMethods = false',
      p: ['`@Configuration(proxyBeanMethods = false)`, or `@Bean` methods in a plain `@Component`: then there is **no** subclass. A call of `ds()` is an ordinary Java call and creates a new object each time, one that Spring does not know: no `@Autowired`, no `@PostConstruct`, no transaction, no `close()` at the end.',
        'Why does this mode exist? It saves generating the class at start-up, works with `final` classes and records, and is simpler for AOT and native images. All auto-configurations of Spring Boot use it. The rule: lite mode is fine as long as no `@Bean` method calls another one. With parameters both modes behave the same.'],
      c: ['warn', 'Lite mode + call between @Bean methods = additional, unmanaged objects.'], bad: ['meth'], dim: ['cglib'], o: { mem: { c: ['ds() by Spring → #1', 'ds() in orders() → #2 ✗', 'ds() in users() → #3 ✗'], hl: [1, 2] } }, note: '@Configuration(proxyBeanMethods = false)', m: ['ds() × 3', 'ordinary call', '3 pools'],
      table: [['', 'Full', 'Lite'], ['How', '@Configuration', 'proxyBeanMethods=false, or @Bean in @Component'], ['Subclass', 'yes (CGLIB)', 'no'], ['Call between methods', 'returns the bean', 'creates a new object'], ['Class final', 'forbidden', 'allowed'], ['Used by', 'applications', 'Spring Boot auto-configuration']] },
    { tag: 'CODE', n: 'Both modes', h: 'Counting objects',
      p: ['The program on the right has the same configuration twice, once full and once lite. A static counter in `Pool` counts the constructor calls: **1** and **3**. With the full class the two repositories share the same pool; with the lite one they do not, and the pools created by hand do not appear in the context.',
        'The third class, `WithParameters`, is also lite, but passes the pool as a parameter: 1 again. Also see the class names: only the full one has the `$$SpringCGLIB$$` in it. At the end the context closes the pools: those it knows. The two additional ones are never closed: a leak.'],
      c: ['warn', 'The unmanaged pools are not closed at the end either.'], on: ['cglib', 'ctx'], bad: ['meth'], o: { mem: { c: ['full: 1', 'lite: 3', 'lite + parameter: 1'], hl: [1] } }, note: 'Pool.created', m: ['3 configs', 'full / lite', '1 / 3 / 1'] },
    { tag: 'CONCEPT', n: '@Import', h: 'Composing configurations',
      p: ['One class for everything becomes a list of 800 lines. Cut by topic: `PaymentConfig`, `MailConfig`, and include them with `@Import({PaymentConfig.class, MailConfig.class})`. It also works outside the scanned packages, and is the cleanest way for a library to offer its beans: `@Import(MailConfig.class)`, or wrapped in an annotation of your own, `@EnableMail`.',
        'This is how the `@Enable…` annotations work: `@EnableScheduling` is nothing but `@Import(SchedulingConfiguration.class)` with a nice name. `@Import` also accepts an `ImportSelector`, which returns class names, and since Spring Framework 7 a `BeanRegistrar`. Spring Boot’s auto-configuration is a (very clever) `ImportSelector`.'],
      c: ['tip', '@EnableX = @Import with a speaking name.'], on: ['cfg'], o: { mem: { c: ['AppConfig', '← PaymentConfig', '← MailConfig'], hl: [0] } }, note: '@Retention(RUNTIME) @Import(MailConfig.class) public @interface EnableMail {}', m: ['AppConfig', 'imports', 'all beans'] },
    { tag: 'CONCEPT', n: 'Beginning and end', h: 'initMethod, destroyMethod and the guessed close()',
      p: ['`@Bean(initMethod = "start", destroyMethod = "stop")` names methods of a foreign class which Spring should call after creation and at the end. For the end there is a convenience: if you state nothing, Spring looks for a public method `close()` or `shutdown()` without parameters and calls it. So a `HikariDataSource` is closed by itself.',
        'Usually that is what you want. Not always: if the bean is an object which somebody else manages, such as a `DataSource` from JNDI or a shared client, then your context would close it for all the others. Switch it off with `destroyMethod = ""`. For `@Component` classes the guessing does not exist; they use `@PreDestroy` or `AutoCloseable`.'],
      c: ['warn', 'Spring calls close() on every @Bean object that has it, unless destroyMethod = "".'], on: ['ctx', 'meth'], o: { mem: { c: ['new HikariDataSource', '… running …', 'close() guessed'], hl: [2] } }, note: '@Bean(destroyMethod = "") DataSource jndi() { … }', m: ['end', 'close()', 'pool closed'] },
    { tag: 'PROBLEM', n: 'static @Bean', h: 'Post-processors come too early',
      p: ['A `BeanPostProcessor` must exist before the other beans. If it is declared by an ordinary `@Bean` method, Spring first has to create the configuration class, and with it everything that is injected there, at a time when `@Autowired` processing is not yet ready. The log says: “Bean … is not eligible for getting processed by all BeanPostProcessors”.',
        'The remedy is `static`: `@Bean static PropertySourcesPlaceholderConfigurer placeholders()`. A static method can be called without an object of the configuration. The rule applies to everything which implements `BeanPostProcessor` or `BeanFactoryPostProcessor`. Static methods are not intercepted by CGLIB, so never call them from others.'],
      c: ['key', 'Post-processors are declared with static @Bean methods.'], bad: ['cfg'], on: ['meth'], o: { mem: { c: ['BPP needs', '→ AppConfig object', '→ its dependencies, too early'], hl: [2] } }, note: '@Bean static BeanPostProcessor timing() { … }', m: ['phase 4', 'static', 'config not needed'] },
    { tag: 'CONCEPT', n: 'Conditions', h: 'Only if …',
      p: ['`@Profile("dev")` on a class or method admits the bean only in this profile. Behind it there is the general mechanism `@Conditional(MyCondition.class)`: a class with one method `matches(context, metadata)`. Spring Boot built its whole family from it: `@ConditionalOnProperty`, `@ConditionalOnClass`, `@ConditionalOnMissingBean`.',
        'The last of these is the heart of auto-configuration: “take my `ObjectMapper`, unless the user has defined one”. It only works reliably in auto-configurations, since they are evaluated **after** your own beans. In your own configurations the result depends on the order of the classes, so do not use it there.'],
      c: ['warn', '@ConditionalOnMissingBean only in auto-configurations: otherwise the order decides.'], on: ['cfg', 'ctx'], o: { mem: { c: ['@Profile', '← @Conditional', '@ConditionalOnProperty', '@ConditionalOnMissingBean'], hl: [1] } }, note: '@Bean @ConditionalOnProperty("shop.mail.enabled") MailClient mail() { … }', m: ['start', 'condition', 'bean or not'] },
    { tag: 'CASE', n: 'Overwriting', h: 'Two methods, one name',
      p: ['Two configuration classes both define `@Bean Clock clock()`. In plain Spring the later one **replaces** the earlier one silently. Spring Boot forbids it: “The bean \'clock\' could not be registered. A bean with that name has already been defined … and overriding is disabled”. The message names both places; do not reach for `allow-bean-definition-overriding=true`, but rename one or delete it.',
        'In tests one wants precisely this replacement. For it there is `@TestConfiguration`, with `@Primary` on the substitute, or since Boot 3.4 `@MockitoBean` and `@TestBean`, which exchange a bean openly. Also: **overloaded** `@Bean` methods with the same name count as one bean; Spring picks the variant with the most resolvable parameters.'],
      c: ['tip', 'Same bean name twice: delete or rename; in tests @TestBean.'], bad: ['ctx'], on: ['cfg'], o: { mem: { c: ['A.clock()', 'B.clock()', 'plain: B wins', 'Boot: error'], hl: [3] } }, note: 'spring.main.allow-bean-definition-overriding=false   (default in Boot)', m: ['clock × 2', 'one name', 'error in Boot'] },
    { tag: 'TRADE-OFF', n: 'How to cut', h: 'What a good configuration looks like',
      p: ['One class per topic, not one per bean and not one for everything. Package-private, next to the code it wires. No business logic: a configuration builds and does not calculate. Values come from `@ConfigurationProperties` (next module), not from scattered `@Value`s. Public API clients get names which say what they are for: `paymentRestClient`.',
        'And keep it testable: `new AnnotationConfigApplicationContext(PaymentConfig.class)` in a small test shows in 200 ms whether the wiring is right, without the whole application. Boot’s `ApplicationContextRunner` does the same more elegantly. If such a test needs thirty other beans, the configuration is badly cut.'],
      c: ['tip', 'One configuration class per topic that can be started alone.'], on: ['cfg'], o: { mem: { c: ['PaymentConfig', 'MailConfig', 'StorageConfig'], hl: [0] } }, note: 'new ApplicationContextRunner().withUserConfiguration(PaymentConfig.class).run(ctx -> …)', m: ['topic', 'one class', 'small test'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['`@Bean` methods are recipes in Java. In full mode a CGLIB subclass turns calls between them into lookups; in lite mode they are normal calls. If you pass dependencies as parameters, you need not think about the difference.',
        'In the interview the question is: “What is the difference between `@Bean` in `@Configuration` and in `@Component`?”. Answer with the word **CGLIB**, the example of two pools, and the recommendation of parameters. That covers all the follow-up questions too.'],
      c: ['key', 'Full: call = lookup. Lite: call = new. Parameters: always right.'], on: ['cfg', 'cglib', 'meth', 'ctx'], o: { mem: { c: ['full', 'lite', 'parameters'], hl: [2] } }, note: '@Bean X x(Y y) { return new X(y); }', m: ['@Bean', 'parameters', '1 object'],
      table: [['Want', 'Write'], ['foreign class as bean', '@Bean method'], ['dependency', 'method parameter'], ['other configuration', '@Import'], ['post-processor', 'static @Bean'], ['no close() at the end', '@Bean(destroyMethod = "")'], ['only in dev', '@Profile("dev")']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.context.annotation.*;

class Pool implements AutoCloseable {
  static int created, closed;
  Pool() { created++; }
  public void close() { closed++; }
}
record OrderRepo(Pool pool) {}
record UserRepo(Pool pool) {}

@Configuration
class Full {
  @Bean Pool pool() { return new Pool(); }
  @Bean OrderRepo orders() { return new OrderRepo(pool()); }       // looks like a second pool
  @Bean UserRepo users() { return new UserRepo(pool()); }          // looks like a third
}

@Configuration(proxyBeanMethods = false)
class Lite {
  @Bean Pool pool() { return new Pool(); }
  @Bean OrderRepo orders() { return new OrderRepo(pool()); }       // IS a second pool
  @Bean UserRepo users() { return new UserRepo(pool()); }          // IS a third
}

@Configuration(proxyBeanMethods = false)
class WithParameters {
  @Bean Pool pool() { return new Pool(); }
  @Bean OrderRepo orders(Pool pool) { return new OrderRepo(pool); }
  @Bean UserRepo users(Pool pool) { return new UserRepo(pool); }
}

public class Main {
  static void run(Class<?> config) {
    Pool.created = Pool.closed = 0;
    try (var context = new AnnotationConfigApplicationContext(config)) {
      boolean shared = context.getBean(OrderRepo.class).pool() == context.getBean(UserRepo.class).pool();
      System.out.println(context.getBean(config).getClass().getSimpleName() + ": " + Pool.created + " pools, shared " + shared);
    }
    System.out.println("  closed at the end: " + Pool.closed + " of " + Pool.created);
  }
  public static void main(String[] args) {
    run(Full.class);
    run(Lite.class);
    run(WithParameters.class);
  }
}`, out: `Full$$SpringCGLIB$$0: 1 pools, shared true
  closed at the end: 1 of 1
Lite: 3 pools, shared false
  closed at the end: 1 of 3
WithParameters: 1 pools, shared true
  closed at the end: 1 of 1` },
  codes: [
    { title: 'JAVA', name: 'HandMade.java', note: 'What CGLIB generates, written by hand: a subclass whose overridden method asks the container first.', src: `import java.util.*;
import java.util.function.Supplier;

class Pool {
  private static int n;
  final int id = ++n;
}
class AppConfig {                                        // what you write
  Pool pool() { return new Pool(); }
  String orders() { return "orders use pool " + pool().id; }
  String users() { return "users use pool " + pool().id; }
}
class AppConfigProxy extends AppConfig {                 // what Spring generates
  private final Map<String, Object> singletons = new HashMap<>();
  @SuppressWarnings("unchecked")
  private <T> T bean(String name, Supplier<T> original) {
    Object bean = singletons.get(name);
    if (bean == null) singletons.put(name, bean = original.get());
    return (T) bean;
  }
  @Override Pool pool() { return bean("pool", super::pool); }
  @Override String orders() { return bean("orders", super::orders); }
  @Override String users() { return bean("users", super::users); }
}

public class HandMade {
  public static void main(String[] args) {
    for (AppConfig config : List.of(new AppConfig(), new AppConfigProxy()))
      System.out.println(config.getClass().getSimpleName() + ": " + config.orders() + ", " + config.users());
  }
}`, out: `AppConfig: orders use pool 1, users use pool 2
AppConfigProxy: orders use pool 3, users use pool 3` },
    { title: 'JAVA', name: 'EnableMailDemo.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'A library offers its beans through an annotation; foreign init and destroy methods; a condition of our own.', src: `import org.springframework.context.annotation.*;
import org.springframework.core.type.AnnotatedTypeMetadata;
import java.lang.annotation.*;

class SmtpClient {                                       // foreign class, no annotations
  void connect() { System.out.println("connect"); }
  void disconnect() { System.out.println("disconnect"); }
}
class Tracker {}

class TrackingWanted implements Condition {
  public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
    return context.getEnvironment().getProperty("mail.tracking", Boolean.class, false);
  }
}

@Configuration(proxyBeanMethods = false)
class MailConfig {
  @Bean(initMethod = "connect", destroyMethod = "disconnect") SmtpClient smtpClient() { return new SmtpClient(); }
  @Bean @Conditional(TrackingWanted.class) Tracker tracker() { return new Tracker(); }
}

@Retention(RetentionPolicy.RUNTIME)
@Import(MailConfig.class)
@interface EnableMail {}

@Configuration
@EnableMail
class ShopConfig {}

public class EnableMailDemo {
  public static void main(String[] args) {
    for (String tracking : new String[]{"false", "true"}) {
      System.setProperty("mail.tracking", tracking);
      try (var context = new AnnotationConfigApplicationContext(ShopConfig.class)) {
        System.out.println("tracking=" + tracking + ": " + context.getBeanNamesForType(Tracker.class).length + " tracker");
      }
    }
  }
}`, out: `connect
tracking=false: 0 tracker
disconnect
connect
tracking=true: 1 tracker
disconnect` },
  ],
  quiz: [
    ['`@Bean` methods in a `@Component` class call one another. What happens?', ['They return the beans', 'Each call creates a new object', 'A start-up error', 'The calls are ignored'], 1, 'Lite mode: ordinary Java calls.'],
    ['Why may a `@Configuration` class not be final (full mode)?', ['Because of serialization', 'Spring wants to change fields', 'CGLIB must create a subclass', 'Because of @Import'], 2, 'With proxyBeanMethods = false it may.'],
    ['How do you declare a BeanPostProcessor with @Bean?', ['In a static method', 'As @Lazy', 'In the main class only', 'As a prototype'], 0, 'So the configuration need not be created early.'],
  ],
  cheat: ['@Bean: method name = bean name, return type = type, body = recipe.', 'Full (@Configuration): CGLIB, call between methods = lookup.', 'Lite (proxyBeanMethods=false, or @Component): call = new object.', 'Pass dependencies as parameters: right in both modes.', '@EnableX = @Import(XConfig.class).', 'close()/shutdown() are called by themselves; off with destroyMethod="".', 'Post-processors: static @Bean.', 'Same name twice: plain Spring overwrites, Boot refuses.'],
}),

'autowiring-qualifiers': lesson({
  min: 23,
  learn: ['Recite the resolution steps of @Autowired', 'Decide between @Primary, @Fallback and @Qualifier', 'Write qualifier annotations of your own', 'Inject all implementations as List or Map', 'Handle optional dependencies', 'Replace a switch by a map of beans'],
  met: ['Candidates', 'Rule', 'Chosen'],
  boxes: [['need', 'Injection point', 'code', 'Payment payment'], ['cand', 'Candidates', 'layers', 'all of the type'], ['rule', 'Rules', 'filter', 'qualifier, primary, name'], ['bean', 'The bean', 'check', 'exactly one']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CANDIDATES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two payments, one parameter',
      p: ['`OrderService(Payment payment)` has worked for months. Today you add `PayPalPayment implements Payment`, in a class of its own, without touching anything else. The application no longer starts: “expected single matching bean but found 2: cardPayment, payPalPayment”. The new class is correct, and nevertheless something old is broken.',
        'Spring looks by type and finds two. It does not guess, since a guess with payments would be expensive. You have to say which one is meant, and there are five ways of doing so: by preference, by name, by qualifier, all at once, or not until run time. Which one is right depends on **who** should decide: the provider or the user.'],
      c: ['key', 'Spring searches by type. With several candidates it wants a clear statement.'], on: ['need'], bad: ['bean'], f: [['need', 'cand', 'good', 'type Payment']], o: { mem: { c: ['cardPayment', 'payPalPayment'], hl: [0, 1] } }, note: 'NoUniqueBeanDefinitionException: expected single matching bean but found 2: cardPayment, payPalPayment', m: ['2', 'none', 'start fails'] },
    { tag: 'THEORY', n: 'The algorithm', h: 'How a candidate is chosen',
      p: ['**1** Collect all beans of the type, generics included: `Repo<Order>` does not match `Repo<User>`. **2** If there is a `@Qualifier` at the injection point, keep only those which fit. **3** One left? Done. **4** Several: is exactly one `@Primary`? Take it. **5** Exactly one which is **not** `@Fallback`? Take it. **6** Is one called like the parameter or field? Take it. **7** Compare `@Priority`. Otherwise an exception.',
        'With zero candidates: exception, unless the dependency is optional. Step 6 needs the parameter names in the bytecode, that is, the compiler option `-parameters`, which the Spring Boot plug-ins set. Since Spring 6.1 there is no other way of finding the name: an update which suddenly does not find beans any more often has this reason.'],
      c: ['key', 'Type → qualifier → primary → fallback → name → priority → exception.'], on: ['cand', 'rule', 'bean'], f: [['need', 'cand', 'good', 'type'], ['cand', 'rule', 'good', ''], ['rule', 'bean', 'good', 'one']], o: { mem: { c: ['type', 'qualifier', '@Primary', '@Fallback', 'name', '@Priority'], hl: [1, 2] } }, note: 'javac -parameters   // otherwise the parameter is called arg0', m: ['n', '7 steps', '1 or exception'] },
    { tag: 'CONCEPT', n: '@Primary', h: 'The provider names the normal case',
      p: ['`@Primary` on `CardPayment` says: “if nobody says anything else, take me”. All existing injection points continue to work unchanged, and whoever wants the other one states it explicitly. So it is the right means if there is an obvious default: the main database beside a reporting database, the real mail client beside one for tests.',
        'With two `@Primary` of the same type there is an exception again: “more than one ‘primary’ bean found”. The preference is global; it does not know who is asking. If half of the users need one and the other half the other, there is no normal case, and `@Primary` only hides the question. Then a qualifier on both sides is more honest.'],
      c: ['tip', '@Primary if there is a real default, and only one.'], on: ['cand', 'bean'], o: { mem: { c: ['cardPayment ★', 'payPalPayment'], hl: [0] } }, note: '@Primary @Component class CardPayment implements Payment { … }', m: ['2', '@Primary', 'cardPayment'] },
    { tag: 'CONCEPT', n: '@Fallback', h: 'The opposite: only if there is nobody else',
      p: ['Since Spring 6.2 there is `@Fallback`: “take me only if there is no other”. Typical of libraries and tests: the module supplies a simple `InMemoryStore` with `@Fallback`; if the application defines a real `RedisStore`, this wins without having to carry any annotation itself.',
        'Formerly you marked the real bean with `@Primary`, although it was not a special one at all. `@Fallback` puts the statement where it belongs: on the substitute. In contrast to `@ConditionalOnMissingBean` the fallback **exists** as a bean in any case, can be addressed by a qualifier and appears in a `List<Store>`.'],
      c: ['tip', 'Default implementation in a library: @Fallback.'], on: ['cand', 'bean'], v: 'Spring 6.2', o: { mem: { c: ['inMemoryStore (fallback)', 'redisStore'], hl: [1] } }, note: '@Fallback @Component class InMemoryStore implements Store { … }', m: ['2', 'not the fallback', 'redisStore'] },
    { tag: 'CONCEPT', n: '@Qualifier', h: 'The user chooses',
      p: ['`OrderService(@Qualifier("payPalPayment") Payment payment)` chooses explicitly. The text is compared with the qualifier of the bean, `@Component @Qualifier("online")`, and if there is none, with its **name**. A qualifier beats `@Primary`: it filters before the preference is even asked.',
        'Strings have the usual trouble: a typing error is only noticed at start-up, and a renaming in the IDE overlooks them. And with Lombok’s `@RequiredArgsConstructor` a `@Qualifier` on the **field** is lost unless `lombok.copyableAnnotations` is configured, whereupon Spring falls back on the name or takes the `@Primary`: perhaps the wrong payment, without any error.'],
      c: ['warn', 'Lombok does not copy @Qualifier from the field to the constructor by itself.'], on: ['need', 'rule', 'bean'], o: { mem: { c: ['cardPayment ★', 'payPalPayment'], hl: [1] } }, note: 'OrderService(@Qualifier("payPalPayment") Payment payment)', m: ['2', '@Qualifier', 'payPalPayment'] },
    { tag: 'SOLUTION', n: 'Own qualifiers', h: 'An annotation instead of a string',
      p: ['`@Qualifier @Retention(RUNTIME) public @interface Reporting {}`. Put it on the bean, `@Bean @Reporting DataSource reportingDb()`, and at the injection point, `ReportService(@Reporting DataSource db)`. A typing error is now a **compile error**, the IDE finds all usages, and the name says something about the meaning and not about the class.',
        'It can have attributes: `@Region("eu")`. This is the clean solution as soon as a qualifier occurs in more than two places. Remember `@Retention(RUNTIME)` again, and `@Target({FIELD, PARAMETER, METHOD, TYPE})`.'],
      c: ['tip', 'Qualifier used more than twice → an annotation of its own.'], on: ['need', 'bean'], o: { mem: { c: ['mainDb ★', 'reportingDb @Reporting'], hl: [1] } }, note: 'ReportService(@Reporting DataSource db) { … }', m: ['2', '@Reporting', 'reportingDb'] },
    { tag: 'PROBLEM', n: 'By name', h: 'It works by chance',
      p: ['`OrderService(Payment cardPayment)`: type `Payment`, two candidates, no annotation, and yet it starts. The parameter is called like one of the beans: step 6. That is handy and dangerous. If someone renames the parameter to `payment`, because it reads better, the application does not start any more, or, with a `@Primary` around, quietly takes another one.',
        'For the same reason an innocent new bean can change behaviour: only one `Clock` existed, the name of the parameter did not matter; now there are two. My advice: rely on the name in tests and small programs; in an application write down the intention with a qualifier.'],
      c: ['warn', 'A parameter name should not decide about behaviour. Write a qualifier.'], on: ['need', 'bean'], bad: ['rule'], o: { mem: { c: ['cardPayment ← same name', 'payPalPayment'], hl: [0] } }, note: 'OrderService(Payment cardPayment)   → rename → start fails', m: ['2', 'name', 'cardPayment'] },
    { tag: 'SOLUTION', n: 'All of them', h: 'List and Map instead of a choice',
      p: ['`OrderService(List<Check> checks)` receives **all** beans of type `Check`, sorted by `@Order` or `Ordered` (small first). So a chain of checks, handlers or discounts arises, to which a new class is added without changing anything else: the open/closed principle in one line.',
        '`Map<String, Payment>` gives bean name → bean. With it you replace the `switch` over the payment method: `payments.get(order.method())`. The program on the right does both. Trap: beans without `@Order` come last, in an order you should not rely on. And if there are **no** candidates at all, a constructor or a `@Bean` method receives an empty list, whereas an `@Autowired` **field** of type `List` makes the start fail.'],
      c: ['key', 'List<T>: all, in order. Map<String, T>: all, by bean name.'], on: ['cand', 'bean'], o: { mem: { c: ['card → CardPayment', 'paypal → PayPalPayment', 'invoice → InvoicePayment'], hl: [1] } }, note: 'payments.get(method).pay(amount)', m: ['3', 'all', 'map with 3 entries'], hub: [['sys', 'solid-principles']] },
    { tag: 'CONCEPT', n: 'Optional', h: 'Perhaps there is one',
      p: ['Four spellings for “not necessarily there”: `Optional<Tracker> tracker`; `@Nullable Tracker tracker`; `@Autowired(required = false)` on a setter; and `ObjectProvider<Tracker> tracker`. The last one can do the most: `getIfAvailable(NoTracker::new)`, `getIfUnique()`, `ifAvailable(t -> …)`, `orderedStream()`, and `getObject()` creates **later**, only when called.',
        'This laziness makes `ObjectProvider` the solution for other cases too: expensive beans that are seldom needed, prototypes (next lesson) and, if there is no other way, cycles. If you have the choice, though, avoid optional dependencies altogether: an implementation that does nothing (`NoTracker`, the null object) makes the `if` in the service superfluous.'],
      c: ['tip', 'ObjectProvider<T>: optional, late and repeated.'], on: ['need', 'rule'], o: { mem: { c: ['Optional<T>', '@Nullable T', 'ObjectProvider<T>'], hl: [2] } }, note: 'Tracker t = provider.getIfAvailable(NoTracker::new);', m: ['0', 'optional', 'substitute'] },
    { tag: 'CONCEPT', n: 'Generics', h: 'Repo<Order> is a statement too',
      p: ['Spring takes type arguments into account. With `class OrderRepo implements Repo<Order>` and `class UserRepo implements Repo<User>` the parameter `Repo<Order> repo` finds exactly one, without any qualifier. The information is in the class file, in the signature of `implements`, and therefore survives erasure.',
        'With `@Bean` methods the declared **return type** counts: `@Bean Repo<Order> orders()` is right, `@Bean Repo orders()` is raw and then fits everything or nothing. Converters, validators and event listeners make use of this: `Converter<String, Money>` is found by its type arguments.'],
      c: ['tip', 'Generic type arguments act like a qualifier.'], on: ['cand', 'bean'], o: { mem: { c: ['orderRepo: Repo<Order>', 'userRepo: Repo<User>'], hl: [0] } }, note: 'Service(Repo<Order> repo)   // finds OrderRepo', m: ['2 Repo', '<Order>', 'orderRepo'] },
    { tag: 'CASE', n: 'Two databases', h: 'Where you will need it in practice',
      p: ['An application reads from a second database. Two `DataSource` beans: now not only your code is confused, but also everything which silently assumes **one**: `JdbcTemplate`, transaction manager, JPA, Flyway. Give the main database `@Primary`; then the automatic configuration goes on working with it. For the second you define template and transaction manager yourself, with `@Reporting`.',
        'Since Boot 3.4 there is `@Bean(defaultCandidate = false)`: such a bean is ignored by ordinary injection and by the conditions of auto-configuration, and found only with a qualifier. This is made for precisely this case. And in services: `@Transactional("reportingTx")`, otherwise the wrong transaction manager is used, silently.'],
      c: ['warn', 'With a second DataSource a second transaction manager belongs to it, with a qualifier.'], on: ['cand', 'rule'], o: { mem: { c: ['mainDb ★', 'reportingDb', 'mainTx ★', 'reportingTx'], hl: [1, 3] } }, note: '@Bean(defaultCandidate = false) @Reporting DataSource reportingDb() { … }', m: ['2 DataSource', '@Primary + qualifier', 'both clear'] },
    { tag: 'INTERVIEW', n: 'Comparison', h: '@Autowired, @Inject, @Resource',
      p: ['`@Autowired` (Spring): by type, with `required`. `@Inject` (jakarta.inject): the same without `required`; its `@Named` corresponds to `@Qualifier`. `@Resource` (jakarta.annotation): first by **name**, the name of the field or the one stated, and only then by type. All three are supported by Spring; on a single constructor you need none of them.',
        'A favourite question: “`@Primary` and `@Qualifier` at the same time?” The qualifier wins, as it filters earlier. “And without both?” The parameter name, then `@Priority`, then the exception. If you can say this sequence fluently and mention `Map<String, T>` as an alternative to choosing, the topic is finished.'],
      c: ['key', '@Qualifier beats @Primary. @Resource looks for the name first.'], on: ['rule'], o: { mem: { c: ['@Autowired: type', '@Inject: type', '@Resource: name'], hl: [2] } }, note: '@Resource(name = "payPalPayment") Payment payment;', m: ['both present', 'qualifier', 'wins'],
      table: [['Situation', 'Means'], ['a clear normal case', '@Primary'], ['substitute in a library', '@Fallback'], ['user must choose', '@Qualifier / own annotation'], ['choice at run time', 'Map<String, T>'], ['all in a row', 'List<T> + @Order'], ['perhaps none', 'ObjectProvider<T>']] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Search by type; with several candidates the qualifier filters, then preferences decide, then the name. If nothing is unambiguous, the start fails, and that is good: a wrong choice with payments or databases would be worse.',
        'Ask yourself who should decide. The provider: `@Primary` or `@Fallback`. The user: a qualifier, best as an annotation of its own. The data at run time: a map. Everybody together: a list.'],
      c: ['key', 'Who decides: provider, user, data, or all?'], on: ['need', 'cand', 'rule', 'bean'], o: { mem: { c: ['provider → @Primary', 'user → @Qualifier', 'data → Map', 'all → List'], hl: [0, 1, 2, 3] } }, note: 'type → qualifier → primary → fallback → name', m: ['several', 'a statement', 'exactly one'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.beans.factory.*;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import java.lang.annotation.*;
import java.util.*;

interface Payment { String pay(int amount); }
@Component("card") @Primary class CardPayment implements Payment { public String pay(int a) { return "card " + a; } }
@Component("paypal") class PayPalPayment implements Payment { public String pay(int a) { return "paypal " + a; } }
@Component("invoice") @Monthly class InvoicePayment implements Payment { public String pay(int a) { return "invoice " + a; } }

@Qualifier @Retention(RetentionPolicy.RUNTIME) @interface Monthly {}

interface Check { String name(); }
@Component @Order(2) class StockCheck implements Check { public String name() { return "stock"; } }
@Component @Order(1) class AddressCheck implements Check { public String name() { return "address"; } }
@Component class AuditCheck implements Check { public String name() { return "audit"; } }     // no order: last

interface Tracker {}

@Component class Checkout {
  Checkout(Payment payment, @Qualifier("paypal") Payment online, @Monthly Payment monthly,
           Map<String, Payment> byName, List<Check> checks, ObjectProvider<Tracker> tracker) {
    System.out.println("no statement     -> " + payment.pay(1));
    System.out.println("@Qualifier       -> " + online.pay(2));
    System.out.println("own annotation   -> " + monthly.pay(3));
    System.out.println("map, at run time -> " + byName.get("paypal").pay(4) + " of " + new TreeSet<>(byName.keySet()));
    System.out.println("list, in order   -> " + checks.stream().map(Check::name).toList());
    System.out.println("tracker present  -> " + (tracker.getIfAvailable() != null));
  }
}

public class Main {
  public static void main(String[] args) {
    new AnnotationConfigApplicationContext(CardPayment.class, PayPalPayment.class, InvoicePayment.class,
        StockCheck.class, AddressCheck.class, AuditCheck.class, Checkout.class).close();
  }
}`, out: `no statement     -> card 1
@Qualifier       -> paypal 2
own annotation   -> invoice 3
map, at run time -> paypal 4 of [card, invoice, paypal]
list, in order   -> [address, stock, audit]
tracker present  -> false` },
  codes: [
    { title: 'JAVA', name: 'Candidates.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'The same two beans, five injection points: which one starts?', src: `import org.springframework.beans.factory.UnsatisfiedDependencyException;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import java.util.List;

interface Store {}
@Component("memory") class MemoryStore implements Store {}
@Component("redis") class RedisStore implements Store {}
@Component("memory") @Fallback class MemoryFallback implements Store {}

@Component class AnyName { AnyName(Store store) { System.out.println("  got " + store.getClass().getSimpleName()); } }
@Component class ByName { ByName(Store redis) { System.out.println("  got " + redis.getClass().getSimpleName()); } }
@Component class WantsAll { WantsAll(List<Store> stores) { System.out.println("  got " + stores.size()); } }

interface Repo<T> {}
@Component class OrderRepo implements Repo<Integer> {}
@Component class UserRepo implements Repo<String> {}
@Component class Generic { Generic(Repo<String> repo) { System.out.println("  got " + repo.getClass().getSimpleName()); } }

public class Candidates {
  static void start(String title, Class<?>... beans) {
    System.out.println(title);
    try { new AnnotationConfigApplicationContext(beans).close(); }
    catch (UnsatisfiedDependencyException e) { System.out.println("  " + e.getCause().getClass().getSimpleName()); }
  }
  public static void main(String[] args) {
    start("two candidates, neutral name", MemoryStore.class, RedisStore.class, AnyName.class);
    start("two candidates, parameter called redis", MemoryStore.class, RedisStore.class, ByName.class);
    start("one of them is a fallback", MemoryFallback.class, RedisStore.class, AnyName.class);
    start("only the fallback", MemoryFallback.class, AnyName.class);
    start("list in the constructor, none there", WantsAll.class);
    start("generic type", OrderRepo.class, UserRepo.class, Generic.class);
  }
}`, out: `two candidates, neutral name
  NoUniqueBeanDefinitionException
two candidates, parameter called redis
  got RedisStore
one of them is a fallback
  got RedisStore
only the fallback
  got MemoryFallback
list in the constructor, none there
  got 0
generic type
  got UserRepo` },
    { title: 'JAVA', name: 'NoSwitch.java', note: 'Without Spring: what a map of beans does to a switch. The second version grows without being changed.', src: `import java.util.*;

interface Shipping { String method(); int price(int kg); }
record Post() implements Shipping { public String method() { return "post"; } public int price(int kg) { return 4 + kg; } }
record Courier() implements Shipping { public String method() { return "courier"; } public int price(int kg) { return 9 + 2 * kg; } }
record Drone() implements Shipping { public String method() { return "drone"; } public int price(int kg) { return 20; } }

class WithSwitch {
  int price(String method, int kg) {
    return switch (method) {                                  // every new method changes this class
      case "post" -> 4 + kg;
      case "courier" -> 9 + 2 * kg;
      default -> throw new IllegalArgumentException("unknown: " + method);
    };
  }
}
class WithMap {
  private final Map<String, Shipping> byMethod = new TreeMap<>();
  WithMap(List<Shipping> all) {                               // Spring would pass all the beans here
    for (Shipping s : all)
      if (byMethod.put(s.method(), s) != null) throw new IllegalStateException("twice: " + s.method());
  }
  int price(String method, int kg) {
    Shipping s = byMethod.get(method);
    if (s == null) throw new IllegalArgumentException("unknown: " + method + ", known: " + byMethod.keySet());
    return s.price(kg);
  }
}

public class NoSwitch {
  public static void main(String[] args) {
    System.out.println(new WithSwitch().price("courier", 3));
    WithMap shipping = new WithMap(List.of(new Post(), new Courier(), new Drone()));
    System.out.println(shipping.price("courier", 3) + " " + shipping.price("drone", 3));
    try { shipping.price("pigeon", 1); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, out: `15
15 20
unknown: pigeon, known: [courier, drone, post]` },
  ],
  quiz: [
    ['`@Primary` on A, the injection point says `@Qualifier("b")`. Who wins?', ['A', 'B', 'An exception', 'The first registered one'], 1, 'The qualifier filters before preferences are considered.'],
    ['What does a parameter `Map<String, Payment>` receive?', ['Configuration properties', 'An empty map', 'All Payment beans by bean name', 'Only the primary one'], 2, 'Suitable for a choice at run time.'],
    ['Which type gives you an optional and late dependency?', ['ObjectProvider<T>', 'List<T>', 'Class<T>', 'Supplier<T> only'], 0, 'getIfAvailable, getObject, orderedStream.'],
  ],
  cheat: ['Type → @Qualifier → @Primary → not @Fallback → name → @Priority → exception.', 'Name only with -parameters (Boot sets it).', '@Primary: the provider’s normal case; @Fallback (6.2): the substitute.', 'Own qualifier: @Qualifier + @Retention(RUNTIME) @interface X.', 'List<T> in @Order order; Map<String, T> by bean name; none → empty in constructors, exception in fields.', 'Optional<T>, @Nullable, ObjectProvider<T>.', 'Generics count: Repo<Order> ≠ Repo<User>.', '@Resource: name first; @Inject = @Autowired without required.'],
}),

'bean-scopes': lesson({
  min: 21,
  learn: ['Name the scopes and their lifetimes', 'Say what singleton means in Spring and what it does not mean', 'Explain why a prototype in a singleton is always the same', 'Solve it with ObjectProvider, @Lookup or a scoped proxy', 'Recognise state in a singleton as a race condition', 'Know who cleans up prototypes'],
  met: ['Requests', 'Scope', 'Objects'],
  boxes: [['ask', 'Who asks', 'users', 'injection or getBean'], ['scope', 'Scope', 'filter', 'one or many?'], ['store', 'Storage', 'memory', 'map of finished beans'], ['obj', 'Objects', 'box', 'the instances']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'INSTANCES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The mix-up', h: 'Anna sees Ben’s basket',
      p: ['A developer writes `@Service class CartService { private List<Item> items = new ArrayList<>(); void add(Item i) { items.add(i); } }`. Tried alone, it works perfectly. On the day of the release Anna finds a drill in her basket that Ben has chosen.',
        'There is **one** `CartService` for the whole application, and all the requests of all users go through this one object at the same time. The field is therefore shared by everybody. How many objects there are of a bean and how long they live is determined by its **scope**, and the default is: one.'],
      c: ['warn', 'A field with user data in a @Service belongs to all users.'], on: ['ask', 'obj'], bad: ['store'], f: [['ask', 'store', 'bad', 'Anna, Ben']], o: { mem: { c: ['CartService.items = [drill (Ben), lamp (Anna)]'], hl: [0] } }, note: '@Service class CartService { private List<Item> items … }', m: ['2 users', 'singleton', '1 object'] },
    { tag: 'CONCEPT', n: 'Singleton', h: 'One per container and bean name',
      p: ['The default scope is `singleton`: the container creates the object at start-up, puts it into a map and returns the same one every time. “Singleton” here does **not** mean the design pattern: the class has an ordinary constructor, and you can define two beans of the same class. It is one object per **bean name** and **context**, not per JVM.',
        'This fits because services usually have no state: they have dependencies, which are the same for everybody, and process parameters. Objects without changeable state are safe for any number of threads. One object per request would only create garbage.'],
      c: ['key', 'Singleton: one object per bean name per context.'], on: ['scope', 'store', 'obj'], f: [['ask', 'scope', 'good', ''], ['scope', 'store', 'good', 'same']], o: { mem: { c: ['orderService@1'], hl: [0] } }, note: 'c.getBean(X.class) == c.getBean(X.class)   // true', m: ['1000', 'singleton', '1'] },
    { tag: 'PROBLEM', n: 'State', h: 'Singleton is not thread-safe by itself',
      p: ['Spring does not synchronise anything. A field `private int counter` with `counter++` in a controller loses counts; a `private Customer current` mixes up people; a `SimpleDateFormat` field yields wrong dates. Most such errors appear only under load, which is why they survive the tests.',
        'The rule: fields of singletons are `final` and point to something that is itself without state or thread-safe. Everything belonging to one request lives in **parameters and local variables**. What has to be kept belongs in the database, in the session or in a cache, with a key. If a counter really is needed: `AtomicLong`, or better a Micrometer metric.'],
      c: ['warn', 'All fields final. If one cannot be final, ask who shares it.'], on: ['obj'], bad: ['obj'], o: { mem: { c: ['final repo ✓', 'int counter ✗', 'Customer current ✗'], hl: [1, 2] } }, note: 'private Customer current;   // request A writes, request B reads', m: ['200 threads', '1 object', 'race'] },
    { tag: 'CONCEPT', n: 'Prototype', h: 'A new one with every request to the container',
      p: ['`@Scope("prototype")`: each `getBean` and each injection creates a new object. It is intended for helpers **with** state which need injected dependencies, for example an import run that counts lines and errors.',
        'The container creates it, injects it, calls `@PostConstruct`, hands it over, and **forgets** it. It is in no map, and nobody calls `@PreDestroy`. If the object holds a file or a connection, you have to close it yourself. In practice prototypes are rare: usually `new ImportRun(repo, file)` in a method is simpler and clearer.'],
      c: ['warn', 'Prototype: @PreDestroy is never called.'], on: ['scope', 'obj'], f: [['ask', 'scope', 'good', ''], ['scope', 'obj', 'warn', 'new']], o: { mem: { c: ['run@1', 'run@2', 'run@3'], hl: [0, 1, 2] } }, note: '@Component @Scope("prototype") class ImportRun { … }', m: ['3', 'prototype', '3 objects'] },
    { tag: 'PROBLEM', n: 'The trap', h: 'The prototype that is always the same',
      p: ['`@Service class Importer { Importer(ImportRun run) { this.run = run; } }`, where `ImportRun` is a prototype. How many runs are there after ten imports? **One.** The constructor of the singleton is called once, at that moment one prototype is created, and from then on the field holds it. Scope is decided at the time of **injection**, not at the time of use.',
        'So the second import continues to count where the first one stopped. This is the most popular scope question in interviews, and the general rule behind it is: a bean with a long life must not hold one with a short life directly. The program on the right shows the error and three solutions.'],
      c: ['key', 'Injected once = the same for ever. The long-lived one freezes the short-lived one.'], on: ['ask', 'obj'], bad: ['scope'], f: [['scope', 'obj', 'bad', 'once only']], o: { mem: { c: ['importer → run@1', 'run@1', 'run@1'], hl: [0] } }, note: 'importer.start(); importer.start();   // same run@1', m: ['10 imports', 'prototype', '1 object'] },
    { tag: 'SOLUTION', n: 'Solution 1', h: 'ObjectProvider: fetch at the time of use',
      p: ['`Importer(ObjectProvider<ImportRun> runs)` and in the method `ImportRun run = runs.getObject();`. Every call asks the container, and the container creates a new one. This is the clearest solution: one sees in the constructor what is needed and in the method when it is created.',
        '`getObject(args…)` passes constructor arguments. The Jakarta counterpart is `Provider<T>` with `get()`. In a test you pass a small implementation of your own. Do not inject the whole `ApplicationContext` for this.'],
      c: ['tip', 'The first choice: ObjectProvider<T>.getObject() in the method.'], on: ['ask', 'scope', 'obj'], f: [['ask', 'scope', 'good', 'getObject'], ['scope', 'obj', 'good', 'new']], o: { mem: { c: ['run@1', 'run@2'], hl: [1] } }, note: 'ImportRun run = runs.getObject();', m: ['2', 'ObjectProvider', '2 objects'] },
    { tag: 'SOLUTION', n: 'Solution 2', h: '@Lookup: Spring overrides the method',
      p: ['`@Lookup protected abstract ImportRun newRun();` in an abstract class, or with an empty body. The container creates a subclass by CGLIB and overrides the method so that it asks for the bean. Your code calls `newRun()` and contains no Spring type.',
        'Elegant, but surprising: whoever reads `return null;` does not see what really happens. And it does not work with `final` classes or methods, nor with beans that come from a `@Bean` method, since there the object has been created by you and not by Spring.'],
      c: ['tip', '@Lookup replaces the method in a generated subclass.'], on: ['ask', 'scope'], o: { mem: { c: ['Importer$$SpringCGLIB', 'newRun() → run@2'], hl: [0] } }, note: '@Lookup ImportRun newRun() { return null; }   // is overridden', m: ['2', '@Lookup', '2 objects'] },
    { tag: 'CONCEPT', n: 'Web scopes', h: 'request, session, application',
      p: ['In a web application there are three more. `@RequestScope`: one object per HTTP request. `@SessionScope`: one per session, hence per user, in the memory of this server. `@ApplicationScope`: one per `ServletContext`. The objects are stored as attributes of request, session or context, the very same attributes you know from the servlets module.',
        'For a basket, then, `@SessionScope` would be right; think of the memory, of replication with several servers, and of the fact that one user can also send two requests at the same time. Many teams therefore keep such things in the database or in Redis and leave the service without state.'],
      c: ['tip', 'The web scopes store the bean as an attribute of request, session or ServletContext.'], on: ['scope', 'store', 'obj'], o: { mem: { c: ['request: 1 per call', 'session: 1 per user', 'application: 1'], hl: [1] } }, note: '@Component @SessionScope class Cart { … }', m: ['200 requests', 'by scope', '200 / 40 / 1'] },
    { tag: 'CONCEPT', n: 'Scoped proxy', h: 'A stand-in with a long life',
      p: ['How can a singleton have a session-scoped `Cart` injected, when at start-up there is no session at all? Spring injects a **proxy**: a subclass of `Cart` which has a long life. Each method call on it asks: “which cart belongs to the current session?” and forwards the call. `@SessionScope` and `@RequestScope` switch this on by themselves; with `@Scope` you write `proxyMode = ScopedProxyMode.TARGET_CLASS`.',
        'Consequences: in the debugger you see `Cart$$SpringCGLIB`, and its fields are empty; only methods are forwarded, never field accesses. Outside a request (in a `@Async` method or a scheduled job) the call fails: “Scope ‘request’ is not active for the current thread”, since the assignment goes by a `ThreadLocal`.'],
      c: ['key', 'Scoped proxy: one long-lived stand-in which finds the right object with each call.'], on: ['ask', 'scope', 'store', 'obj'], f: [['ask', 'scope', 'good', 'proxy'], ['scope', 'store', 'good', 'current session'], ['store', 'obj', 'good', '']], o: { mem: { c: ['Cart$$SpringCGLIB (1×)', 'cart of Anna', 'cart of Ben'], hl: [0] } }, note: 'IllegalStateException: No thread-bound request found', m: ['Anna', 'proxy', 'cart of Anna'] },
    { tag: 'CONCEPT', n: 'Prototype + proxy', h: 'More new ones than expected',
      p: ['A scoped proxy on a **prototype** gives a new object with **each method call**. `run.add(1); run.add(2); run.total()` uses three different objects, and the result is 0. Formally correct, practically never wanted. The program in the second tab proves it.',
        'So for prototypes use `ObjectProvider`, fetch the object once per operation, and keep it in a local variable. Proxies are for scopes with a **context**: request, session, or one of your own.'],
      c: ['warn', 'Scoped proxy on a prototype: a new object per method call.'], on: ['scope', 'obj'], bad: ['obj'], o: { mem: { c: ['add(1) → run@1', 'add(2) → run@2', 'total() → run@3 = 0'], hl: [2] } }, note: '@Scope(value = "prototype", proxyMode = TARGET_CLASS)   // careful', m: ['3 calls', 'proxy', '3 objects'] },
    { tag: 'CONCEPT', n: 'Own scopes', h: 'Two methods are enough',
      p: ['A scope is an interface: `Object get(String name, ObjectFactory<?> factory)` returns the stored object or creates one with the factory, `remove`, and `registerDestructionCallback` for cleaning up. `SimpleThreadScope` (one per thread) is included in Spring but not registered. Others: `@RefreshScope` from Spring Cloud, which discards beans when the configuration changes, or one scope per tenant.',
        'It is worth knowing the interface in order to understand how the web scopes work: they are nothing but a map with a lifetime. In your own projects an explicit map `Map<TenantId, Settings>` is usually easier to understand than a scope.'],
      c: ['tip', 'A scope = a map plus a rule when it is emptied.'], on: ['scope', 'store'], o: { mem: { c: ['get(name, factory)', 'remove(name)', 'registerDestructionCallback'], hl: [0] } }, note: 'c.getBeanFactory().registerScope("thread", new SimpleThreadScope());', m: ['per tenant', 'own scope', '1 each'] },
    { tag: 'INTERVIEW', n: 'Comparison', h: 'The table which is asked for',
      p: ['Learn lifetimes, storage and cleaning up. Then the three typical follow-up questions: “Is a singleton bean thread-safe?” (No; only if it has no changeable state.) “Prototype in a singleton?” (Stays the same; ObjectProvider, @Lookup.) “What is the difference to the singleton pattern?” (Per container and name, not per class loader; testable, because the constructor is ordinary.)',
        'A favourite extra question: “How many `@PreDestroy` calls with prototypes?” None.'],
      c: ['key', 'Scope = how many and how long. Thread safety is your job.'], on: ['scope'], o: { mem: { c: ['singleton', 'prototype', 'request', 'session', 'application'], hl: [0] } }, note: 'default: singleton', m: ['5 scopes', 'lifetime', 'who cleans up'],
      table: [['Scope', 'One object per', 'Created', '@PreDestroy'], ['singleton', 'bean name and context', 'at start-up', 'when closing'], ['prototype', 'request to the container', 'each time', 'never'], ['request', 'HTTP request', 'on first use', 'end of the request'], ['session', 'HTTP session', 'on first use', 'end of the session'], ['application', 'ServletContext', 'on first use', 'when stopping']] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Services are singletons without state. Data of a request goes through parameters. If a helper has state, create it with `new` in the method, or, if it needs beans, through an `ObjectProvider`.',
        'A long-lived bean never holds a short-lived one directly, but a provider or a proxy. And whoever creates prototypes also cleans them up.'],
      c: ['key', 'Without state: singleton. With state: local, provider or proxy.'], on: ['ask', 'scope', 'store', 'obj'], f: [['ask', 'scope', 'good', ''], ['scope', 'store', 'good', ''], ['store', 'obj', 'good', '']], o: { mem: { c: ['singleton: final fields', 'prototype: ObjectProvider', 'session: proxy'], hl: [0, 1, 2] } }, note: 'long life must not freeze short life', m: ['question', 'how many, how long', 'answer'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Lookup;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import jakarta.annotation.PreDestroy;

@Component @Scope("prototype")
class ImportRun {
  private static int created = 0;
  private final int no = ++created;
  private int rows = 0;
  ImportRun rows(int n) { rows += n; return this; }
  @PreDestroy void close() { System.out.println("never printed"); }
  public String toString() { return "run " + no + " with " + rows + " rows"; }
}

@Component class Frozen {                                   // the trap
  private final ImportRun run;
  Frozen(ImportRun run) { this.run = run; }
  String start(int rows) { return run.rows(rows).toString(); }
}
@Component class WithProvider {                             // solution 1
  private final ObjectProvider<ImportRun> runs;
  WithProvider(ObjectProvider<ImportRun> runs) { this.runs = runs; }
  String start(int rows) { return runs.getObject().rows(rows).toString(); }
}
@Component class WithLookup {                               // solution 2
  @Lookup ImportRun newRun() { return null; }               // Spring overrides this method
  String start(int rows) { return newRun().rows(rows).toString(); }
}

public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(ImportRun.class, Frozen.class, WithProvider.class, WithLookup.class)) {
      var frozen = c.getBean(Frozen.class);
      System.out.println("frozen:   " + frozen.start(10) + " | " + frozen.start(10));
      var provider = c.getBean(WithProvider.class);
      System.out.println("provider: " + provider.start(10) + " | " + provider.start(10));
      var lookup = c.getBean(WithLookup.class);
      System.out.println("lookup:   " + lookup.start(10) + " | " + lookup.start(10));
      System.out.println("subclass: " + (lookup.getClass() != WithLookup.class));
      System.out.println("singleton the same: " + (frozen == c.getBean(Frozen.class)));
    }
    System.out.println("closed, no @PreDestroy for the prototypes");
  }
}`, out: `frozen:   run 1 with 10 rows | run 1 with 20 rows
provider: run 2 with 10 rows | run 3 with 10 rows
lookup:   run 4 with 10 rows | run 5 with 10 rows
subclass: true
singleton the same: true
closed, no @PreDestroy for the prototypes` },
  codes: [
    { title: 'JAVA', name: 'ScopedProxy.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'A “session” scope in 10 lines: the service has one proxy, and each call finds the basket of the current user.', src: `import org.springframework.beans.factory.ObjectFactory;
import org.springframework.beans.factory.config.Scope;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.ScopedProxyMode;
import org.springframework.stereotype.Component;
import java.util.*;

class UserScope implements Scope {
  static final ThreadLocal<String> USER = new ThreadLocal<>();
  private final Map<String, Map<String, Object>> store = new HashMap<>();
  public Object get(String name, ObjectFactory<?> factory) {
    if (USER.get() == null) throw new IllegalStateException("no user on this thread");
    Map<String, Object> mine = store.computeIfAbsent(USER.get(), u -> new HashMap<>());
    Object bean = mine.get(name);
    if (bean == null) mine.put(name, bean = factory.getObject());
    return bean;
  }
  public Object remove(String name) { return store.getOrDefault(USER.get(), new HashMap<>()).remove(name); }
  public void registerDestructionCallback(String name, Runnable callback) {}
}

@Component @org.springframework.context.annotation.Scope(value = "user", proxyMode = ScopedProxyMode.TARGET_CLASS)
class Cart {
  List<String> items = new ArrayList<>();
  void add(String item) { items.add(item); }
  public String toString() { return items.toString(); }
}
@Component class Shop {                                     // singleton, holds the proxy
  final Cart cart;
  Shop(Cart cart) { this.cart = cart; }
}
@Component @org.springframework.context.annotation.Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS)
class Sum {
  int total;
  void add(int n) { total += n; }
  int total() { return total; }
}

public class ScopedProxy {
  public static void main(String[] args) {
    var c = new AnnotationConfigApplicationContext();
    c.getBeanFactory().registerScope("user", new UserScope());
    c.register(Cart.class, Shop.class, Sum.class);
    c.refresh();
    Shop shop = c.getBean(Shop.class);
    UserScope.USER.set("anna"); shop.cart.add("lamp");
    UserScope.USER.set("ben");  shop.cart.add("drill"); shop.cart.add("saw");
    System.out.println("ben:  " + shop.cart);
    UserScope.USER.set("anna");
    System.out.println("anna: " + shop.cart);
    System.out.println("it is a proxy: " + (shop.cart.getClass() != Cart.class));
    UserScope.USER.remove();
    try { shop.cart.add("x"); } catch (RuntimeException e) { System.out.println("without a user: " + e.getClass().getSimpleName()); }
    Sum sum = c.getBean(Sum.class);
    sum.add(1); sum.add(2);
    System.out.println("prototype behind a proxy: " + sum.total());
    c.close();
  }
}`, out: `ben:  [drill, saw]
anna: [lamp]
it is a proxy: true
without a user: ScopeNotActiveException
prototype behind a proxy: 0` },
    { title: 'JAVA', name: 'SharedState.java', note: 'Without Spring: one service object, two “requests”. The order is fixed by latches, so the mix-up is certain.', src: `import java.util.concurrent.*;

class BadService {
  private String customer;                                  // shared by all requests
  String order(String name, Runnable inBetween) { customer = name; inBetween.run(); return "order of " + customer; }
}
class GoodService {
  String order(String name, Runnable inBetween) { String customer = name; inBetween.run(); return "order of " + customer; }
}

public class SharedState {
  interface Service { String order(String name, Runnable inBetween); }

  static String annaWhileBenOrders(Service service) throws Exception {
    var annaInside = new CountDownLatch(1);
    var benDone = new CountDownLatch(1);
    try (var pool = Executors.newFixedThreadPool(2)) {
      Future<String> anna = pool.submit(() -> service.order("Anna", () -> {
        annaInside.countDown();
        try { benDone.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
      }));
      pool.submit(() -> { annaInside.await(); service.order("Ben", () -> {}); benDone.countDown(); return null; });
      return anna.get();
    }
  }
  public static void main(String[] args) throws Exception {
    System.out.println("field:          Anna receives \\"" + annaWhileBenOrders(new BadService()::order) + "\\"");
    System.out.println("local variable: Anna receives \\"" + annaWhileBenOrders(new GoodService()::order) + "\\"");
  }
}`, out: `field:          Anna receives "order of Ben"
local variable: Anna receives "order of Anna"` },
  ],
  quiz: [
    ['A prototype is injected into the constructor of a singleton. How many instances does the singleton use in 10 calls?', ['10', '2', '1', '0'], 2, 'Injection happens once. ObjectProvider.getObject() would give a new one each time.'],
    ['Is a singleton bean thread-safe?', ['Yes, Spring synchronises', 'Only if it has no changeable state or protects it itself', 'Yes, as it exists only once', 'Only with @Scope'], 1, 'Precisely because there is only one, all threads share its fields.'],
    ['What does a singleton hold when a session-scoped bean is injected?', ['A proxy that finds the right object with each call', 'The bean of the first session', 'null', 'A copy for each thread'], 0, 'This is why fields in the debugger appear empty.'],
  ],
  cheat: ['singleton (default): one per bean name and context, created at start-up.', 'prototype: new with each getBean/injection, no @PreDestroy.', 'request, session, application: attributes in the servlet container.', 'Singletons: final fields, no request data.', 'Prototype in a singleton → ObjectProvider<T>.getObject() or @Lookup.', 'Short scope in a long one → proxyMode TARGET_CLASS (on by default with @SessionScope).', 'Proxy on a prototype: a new object per method call.', '“No thread-bound request found”: request scope outside a request.'],
}),

'bean-lifecycle': lesson({
  min: 21,
  learn: ['Recite the steps from constructor to destruction', 'Use @PostConstruct and @PreDestroy correctly', 'Say why injected fields are null in the constructor', 'Choose between init method, ApplicationRunner and SmartLifecycle', 'Explain where the proxy is created', 'Shut an application down cleanly'],
  met: ['Phase', 'Callback', 'State'],
  boxes: [['make', 'Create', 'code', 'constructor, inject'], ['init', 'Initialise', 'bolt', '@PostConstruct'], ['use', 'In use', 'check', 'ready bean'], ['end', 'Destroy', 'lock', '@PreDestroy']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CALLS SO FAR', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'null in the constructor', h: 'The field is annotated and nevertheless null',
      p: ['`@Component class PriceCache { @Autowired PriceRepo repo; PriceCache() { prices = repo.loadAll(); } }` ends at start-up with a `NullPointerException`. The bean `PriceRepo` exists, the annotation is right, and the field is null all the same.',
        'Java knows no other way: Spring first has to **create** the object, and only then can it fill its fields. While the constructor is running, nothing has been injected yet. A bean goes through several stations, and each has its purpose; whoever knows the order knows where his own code belongs.'],
      c: ['warn', 'In the constructor fields marked @Autowired are still null.'], on: ['make'], bad: ['init'], o: { mem: { c: ['constructor: repo == null'], hl: [0] } }, note: 'NullPointerException: Cannot invoke "PriceRepo.loadAll()" because "this.repo" is null', m: ['create', 'none yet', 'half finished'] },
    { tag: 'THEORY', n: 'The whole course', h: 'From the constructor to the end',
      p: ['**1** constructor, **2** injection of fields and setters, **3** `Aware` callbacks (bean name, context), **4** `BeanPostProcessor.postProcessBeforeInitialization`, where `@PostConstruct` is called, **5** `afterPropertiesSet()`, **6** the `initMethod`, **7** `postProcessAfterInitialization`, where **proxies** are created, **8** ready. At the end: `@PreDestroy`, `destroy()`, `destroyMethod`.',
        'With constructor injection, steps 1 and 2 are one, and the introductory problem does not exist. You need not learn the names of all the interfaces by heart, but the principle: create → fill → initialise → wrap → use → clean up. The program on the right prints each call.'],
      c: ['key', 'Create → fill → initialise → wrap in a proxy → use → clean up.'], on: ['make', 'init', 'use', 'end'], f: [['make', 'init', 'good', ''], ['init', 'use', 'good', 'proxy'], ['use', 'end', 'good', 'close']], o: { mem: { c: ['constructor', 'injection', 'Aware', '@PostConstruct', 'afterPropertiesSet', 'initMethod', 'proxy'], hl: [3, 6] } }, note: 'new → @Autowired → setBeanName → @PostConstruct → … → ready', m: ['all', '8 steps', 'ready'] },
    { tag: 'CONCEPT', n: '@PostConstruct', h: 'Everything there, now get ready',
      p: ['A method with `@PostConstruct` (package `jakarta.annotation`) is called once as soon as all dependencies are set: validate settings, fill a small cache, open a file. It has no parameters, returns nothing, may be private, and an exception in it aborts the start.',
        'The old package `javax.annotation` was removed from Spring 7; if the import is wrong, the method is simply **never called**, without any message. Do not mark more than one method per class: the order would not be defined. If you use constructor injection, the constructor is often enough.'],
      c: ['warn', 'import jakarta.annotation.PostConstruct, not javax: otherwise nothing happens.'], on: ['init'], o: { mem: { c: ['constructor', 'injection', '@PostConstruct'], hl: [2] } }, note: '@PostConstruct void load() { prices = Map.copyOf(repo.loadAll()); }', m: ['initialise', '@PostConstruct', 'cache filled'] },
    { tag: 'PROBLEM', n: 'Too early', h: 'What does not belong in @PostConstruct',
      p: ['While `@PostConstruct` is running, the application is not finished: other beans may still be missing, the web server does not accept requests, and **your own proxy does not exist yet**. So `@Transactional` and `@Async` on methods called here have no effect, for `this` is the bare object.',
        'And it blocks. Loading for 40 seconds delays the start by 40 seconds; in Kubernetes the container may be killed as “not started” and begins again, for ever. Calling a remote service here means: if that one is down, yours does not start either. Such work belongs after the start.'],
      c: ['warn', '@PostConstruct: short, local, without transactions and without remote calls.'], on: ['init'], bad: ['init'], f: [['init', 'use', 'bad', 'blocked 40 s']], o: { mem: { c: ['@Transactional ineffective', 'start blocked', 'remote call → no start'], hl: [0, 1, 2] } }, note: '@PostConstruct @Transactional void fill() { … }   // no transaction!', m: ['initialise', 'too much', 'start hangs'] },
    { tag: 'SOLUTION', n: 'After the start', h: 'ApplicationRunner and events',
      p: ['When **all** beans are ready, several hooks are available. `SmartInitializingSingleton.afterSingletonsInstantiated()`: all singletons have been created. `ContextRefreshedEvent`: the context is complete. In Boot: an `ApplicationRunner` runs after the start of the web server with proxies and transactions, and `ApplicationReadyEvent` comes last of all.',
        'For “check once, load data, log a message” take the `ApplicationRunner` bean or `@EventListener(ApplicationReadyEvent.class)`. Remember that both run on the main thread; a long job belongs into an executor, and the readiness check should stay red until the data is there.'],
      c: ['tip', 'Work with transactions at start-up: ApplicationRunner, not @PostConstruct.'], on: ['use'], o: { mem: { c: ['all singletons', 'ContextRefreshedEvent', 'web server', 'ApplicationRunner', 'ApplicationReadyEvent'], hl: [3] } }, note: '@Bean ApplicationRunner fill(PriceService s) { return args -> s.load(); }', m: ['ready', 'runner', 'proxies active'] },
    { tag: 'CONCEPT', n: '@PreDestroy', h: 'Cleaning up on closing',
      p: ['When closing the context, Spring destroys the singletons in **reverse** order of creation: first the users, then what they use. So in `@PreDestroy` a service may still use its repository. Suitable: stopping executors, flushing buffers, releasing a lock.',
        'For `@Bean` methods you often need nothing: Spring recognises a public `close()` or `shutdown()` and calls it, also without `AutoCloseable`. That is why a `HikariDataSource` is closed properly. If the object must not be closed, because it belongs to somebody else: `@Bean(destroyMethod = "")`.'],
      c: ['key', 'Destruction in reverse order. close() and shutdown() of @Bean objects are found automatically.'], on: ['end'], f: [['use', 'end', 'good', 'close()']], o: { mem: { c: ['service ended first', 'then repository', 'then pool'], hl: [0] } }, note: '@PreDestroy void stop() { pool.shutdown(); }', m: ['destroy', '@PreDestroy', 'tidy'] },
    { tag: 'PROBLEM', n: 'Never called', h: 'When @PreDestroy is missing',
      p: ['It only runs if the context is **closed**. With Boot a shutdown hook takes care of this, reacting to `SIGTERM` and Ctrl+C. In a plain `main` without `close()` nothing happens unless you call `registerShutdownHook()` or use try-with-resources. And with `kill -9`, a crash of the JVM or a power cut there is nothing at all.',
        'Consequence: never store anything important **only** in `@PreDestroy`. “We write the counters to the database on closing” means: one day they are lost. Cleaning up is courtesy, not a guarantee; correctness has to come from transactions. Prototypes, too, are never cleaned up.'],
      c: ['warn', 'kill -9 calls no hook. Data must be safe before.'], on: ['use'], bad: ['end'], f: [['use', 'end', 'bad', 'kill -9']], o: { mem: { c: ['SIGTERM ✓', 'Ctrl+C ✓', 'kill -9 ✗', 'crash ✗', 'prototype ✗'], hl: [2, 3, 4] } }, note: 'SpringApplication registers the shutdown hook for you', m: ['kill -9', 'none', 'data gone'] },
    { tag: 'CONCEPT', n: 'Proxies', h: 'What you get is not what was created',
      p: ['In step 7 a `BeanPostProcessor` may **replace** the object. If the class has `@Transactional`, `@Async` or `@Cacheable`, a proxy is put in front, and this proxy is registered as the bean. The raw object remains behind it and is known only to the proxy.',
        'This explains several riddles at once: why `@Transactional` does not work in `@PostConstruct` (the proxy comes later), why a call through `this` has no effect (it goes past the proxy), and why the debugger shows a bean whose fields are all empty (they are the fields of the proxy). The module on AOP goes into this.'],
      c: ['key', 'The bean in the container can be a proxy. this is always the raw object.'], on: ['init', 'use'], f: [['init', 'use', 'good', 'wrapped']], o: { mem: { c: ['raw: PriceService', 'bean: PriceService$$SpringCGLIB'], hl: [1] } }, note: 'postProcessAfterInitialization(bean, name) → proxy', m: ['wrap', 'postProcessAfter…', 'proxy'] },
    { tag: 'CONCEPT', n: 'Dependencies', h: 'Who is created first?',
      p: ['Normally the dependencies give the order: whoever is injected is finished before. If there is a dependency you cannot see in the code (bean B expects the table that bean A creates), write `@DependsOn("a")`. It also applies to destruction: B ends first.',
        '`@Lazy` on a bean delays creation until first use. That makes the start quicker, but moves errors into operation: a wrong configuration shows up on the first request instead of at the start. Boot can do it for everything with `spring.main.lazy-initialization=true`; useful in development, hardly in production.'],
      c: ['tip', 'Invisible dependency: @DependsOn. Better: make it visible by injection.'], on: ['make'], o: { mem: { c: ['migration', 'repository @DependsOn("migration")'], hl: [1] } }, note: '@Component @DependsOn("migration") class OrderRepo { … }', m: ['create', 'order', 'A before B'] },
    { tag: 'CONCEPT', n: 'SmartLifecycle', h: 'Starting and stopping in phases',
      p: ['Consumers of a message queue, pollers and servers do not only need creation but **operation**: they should begin when everything is ready and stop **before** the beans they need are destroyed. For this there is `SmartLifecycle` with `start()`, `stop()`, `isRunning()` and `getPhase()`. Low phases start first and stop last.',
        'This is how the graceful shutdown of the web server works: in a high phase it first refuses new requests and waits for running ones, then the other components stop, and only then come `@PreDestroy` and the closing of the connection pool. Each phase has a time limit, `spring.lifecycle.timeout-per-shutdown-phase`, default 30 s.'],
      c: ['tip', 'Long-running components: SmartLifecycle instead of a thread in @PostConstruct.'], on: ['use', 'end'], f: [['use', 'end', 'good', 'stop, then destroy']], o: { mem: { c: ['stop: web server', 'stop: consumer', '@PreDestroy', 'pool closed'], hl: [0, 1] } }, note: 'class Poller implements SmartLifecycle { start, stop, isRunning, getPhase }', m: ['operation', 'phases', 'in order'] },
    { tag: 'CASE', n: 'In Kubernetes', h: 'A deployment without lost requests',
      p: ['On each deployment the old pod gets a `SIGTERM`. At the same time it is taken out of the load balancer, which takes some seconds. Since Boot 3.4 the web server by default shuts down gracefully: no new requests, running ones may finish, at most 30 s. Set `terminationGracePeriodSeconds` **larger** than this limit, otherwise the `kill -9` comes in the middle.',
        'Check your own threads: an executor which you created with `new` and do not stop is not known to Spring, and its jobs are cut off. Declared as a bean it is stopped. And a thread that is not a daemon prevents the JVM from ending at all: the pod then hangs until it is killed.'],
      c: ['tip', 'Pool as a bean, grace period longer than the shutdown limit.'], on: ['use', 'end'], o: { mem: { c: ['SIGTERM', 'refuse new ones', 'finish running ones', '@PreDestroy', 'exit 0'], hl: [2] } }, note: 'terminationGracePeriodSeconds: 45   // > 30 s', m: ['SIGTERM', 'graceful', '0 errors'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Two minutes on the life cycle',
      p: ['“The container creates the object by the constructor and injects the rest. Then come the Aware callbacks, then BeanPostProcessors before, `@PostConstruct`, `afterPropertiesSet`, init method, then BeanPostProcessors after, where AOP proxies arise. The bean is ready. On closing: `@PreDestroy`, `destroy`, destroy method, in reverse order.”',
        'Then say what follows from it: no injected fields in the constructor, no transaction in `@PostConstruct`, no destruction for prototypes, none with `kill -9`. These consequences are what distinguishes experience from learning by heart.'],
      c: ['key', 'Name the order, then the consequences.'], on: ['make', 'init', 'use', 'end'], o: { mem: { c: ['order', 'consequences'], hl: [1] } }, note: '@PostConstruct → afterPropertiesSet → initMethod', m: ['question', 'order', '+ consequences'],
      table: [['Purpose', 'Means'], ['check settings, small cache', 'constructor or @PostConstruct'], ['work with transactions', 'ApplicationRunner'], ['when everything is ready', 'ApplicationReadyEvent'], ['consumers, pollers', 'SmartLifecycle'], ['clean up', '@PreDestroy or close()'], ['class of a library', '@Bean(initMethod, destroyMethod)']] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['With constructor injection an object is usable after `new`; often you need no further callback. `@PostConstruct` for short, local preparation, a runner for real work after the start, `SmartLifecycle` for what runs permanently.',
        'Cleaning up takes place in reverse order and only on an orderly end. Therefore nothing that matters may depend on it.'],
      c: ['key', 'Prepare briefly, start late, stop early, depend on nothing at the end.'], on: ['make', 'init', 'use', 'end'], f: [['make', 'init', 'good', ''], ['init', 'use', 'good', ''], ['use', 'end', 'good', '']], o: { mem: { c: ['constructor', '@PostConstruct', 'runner', '@PreDestroy'], hl: [0, 1, 2, 3] } }, note: 'create → fill → initialise → wrap → use → clean up', m: ['whole life', 'order', 'understood'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.beans.factory.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.*;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.context.event.ContextRefreshedEvent;
import jakarta.annotation.*;

class Repo { @PreDestroy void close() { System.out.println("   repo: @PreDestroy"); } }

class Cache implements BeanNameAware, InitializingBean, DisposableBean, SmartInitializingSingleton, SmartLifecycle {
  @Autowired Repo repo;
  private boolean running;
  Cache() { log("constructor, repo == null: " + (repo == null)); }
  @Autowired void inject(Repo r) { log("injection, field set: " + (repo != null)); }
  public void setBeanName(String name) { log("setBeanName(" + name + ")"); }
  @PostConstruct void prepare() { log("@PostConstruct"); }
  public void afterPropertiesSet() { log("afterPropertiesSet"); }
  void open() { log("initMethod"); }
  public void afterSingletonsInstantiated() { log("all singletons created"); }
  public void start() { running = true; log("start (SmartLifecycle)"); }
  @EventListener void ready(ContextRefreshedEvent e) { log("ContextRefreshedEvent"); }
  public void stop() { running = false; log("stop (SmartLifecycle)"); }
  public boolean isRunning() { return running; }
  @PreDestroy void cleanUp() { log("@PreDestroy"); }
  public void destroy() { log("destroy"); }
  void shut() { log("destroyMethod"); }
  static void log(String s) { System.out.println("   " + s); }
}
class Wrapper implements BeanPostProcessor {
  public Object postProcessBeforeInitialization(Object b, String n) { if (b instanceof Cache) Cache.log("post-processor before"); return b; }
  public Object postProcessAfterInitialization(Object b, String n) { if (b instanceof Cache) Cache.log("post-processor after (proxies)"); return b; }
}
class Config {
  @Bean static Wrapper wrapper() { return new Wrapper(); }
  @Bean(initMethod = "open", destroyMethod = "shut") Cache cache() { return new Cache(); }
  @Bean Repo repo() { return new Repo(); }
}

public class Main {
  public static void main(String[] args) {
    System.out.println("starting");
    var c = new AnnotationConfigApplicationContext(Config.class);
    System.out.println("ready; now closing");
    c.close();
  }
}`, out: `starting
   constructor, repo == null: true
   injection, field set: true
   setBeanName(cache)
   post-processor before
   @PostConstruct
   afterPropertiesSet
   initMethod
   post-processor after (proxies)
   all singletons created
   start (SmartLifecycle)
   ContextRefreshedEvent
ready; now closing
   stop (SmartLifecycle)
   @PreDestroy
   destroy
   destroyMethod
   repo: @PreDestroy` },
  codes: [
    { title: 'JAVA', name: 'Closing.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'Order of closing, automatically recognised close(), and an exception in @PostConstruct.', src: `import org.springframework.beans.factory.BeanCreationException;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import jakarta.annotation.*;

class Pool { public void close() { System.out.println("  pool closed (found by its name)"); } }
class Foreign { public void close() { System.out.println("  must not be closed!"); } }
class OrderRepo {
  final Pool pool;
  OrderRepo(Pool pool) { this.pool = pool; }
  @PreDestroy void flush() { System.out.println("  repo flushed, the pool is still open"); }
}
class Infra {
  @Bean Pool pool() { return new Pool(); }
  @Bean(destroyMethod = "") Foreign foreign() { return new Foreign(); }
  @Bean OrderRepo repo(Pool pool) { return new OrderRepo(pool); }
}
@Component class Settings {
  private final int limit = -5;
  Settings(OrderRepo repo) {}                                 // so the repo already exists
  @PostConstruct void check() { if (limit < 0) throw new IllegalStateException("limit must not be negative: " + limit); }
}

public class Closing {
  public static void main(String[] args) {
    System.out.println("close in reverse order");
    new AnnotationConfigApplicationContext(Infra.class).close();
    System.out.println("failure while starting: what has been created is closed again");
    try {
      new AnnotationConfigApplicationContext(Infra.class, Settings.class).close();
    } catch (BeanCreationException e) {
      System.out.println("  " + e.getBeanName() + ": " + e.getMostSpecificCause().getMessage());
    }
  }
}`, out: `close in reverse order
  repo flushed, the pool is still open
  pool closed (found by its name)
failure while starting: what has been created is closed again
  repo flushed, the pool is still open
  pool closed (found by its name)
  settings: limit must not be negative: -5` },
    { title: 'JAVA', name: 'Phases.java', note: 'Without Spring: the idea of SmartLifecycle. Start in ascending phases, stop in descending ones.', src: `import java.util.*;

interface Part { String name(); int phase(); }
record Simple(String name, int phase) implements Part {}

public class Phases {
  private final SortedMap<Integer, List<Part>> byPhase = new TreeMap<>();
  void add(Part p) { byPhase.computeIfAbsent(p.phase(), k -> new ArrayList<>()).add(p); }
  void start() { byPhase.forEach((phase, parts) -> System.out.println("  start phase " + phase + ": " + names(parts))); }
  void stop() {
    for (int phase : new TreeSet<>(byPhase.keySet()).descendingSet())
      System.out.println("  stop  phase " + phase + ": " + names(byPhase.get(phase)));
  }
  static List<String> names(List<Part> parts) { return parts.stream().map(Part::name).toList(); }

  public static void main(String[] args) {
    Phases app = new Phases();
    app.add(new Simple("web server", 300));                 // last to start, first to stop
    app.add(new Simple("queue consumer", 200));
    app.add(new Simple("scheduler", 200));
    app.add(new Simple("metrics", 0));                      // first to start, last to stop
    System.out.println("start");
    app.start();
    System.out.println("SIGTERM");
    app.stop();
    System.out.println("now @PreDestroy, then the pools are closed");
  }
}`, out: `start
  start phase 0: [metrics]
  start phase 200: [queue consumer, scheduler]
  start phase 300: [web server]
SIGTERM
  stop  phase 300: [web server]
  stop  phase 200: [queue consumer, scheduler]
  stop  phase 0: [metrics]
now @PreDestroy, then the pools are closed` },
  ],
  quiz: [
    ['Why is a field marked `@Autowired` null in the constructor?', ['The bean is missing', 'Fields are only injected after the constructor', 'Private fields are not injected', 'The proxy is in the way'], 1, 'The object has to exist before its fields can be filled.'],
    ['When are AOP proxies normally created?', ['Before the constructor', 'In @PostConstruct', 'After initialisation, in postProcessAfterInitialization', 'On the first call'], 2, 'That is why @Transactional has no effect in @PostConstruct.'],
    ['Which order applies when closing?', ['Reverse order of creation', 'Alphabetical', 'Same as creation', 'Undefined'], 0, 'Whoever uses something is destroyed before it.'],
  ],
  cheat: ['Constructor → injection → Aware → BPP before → @PostConstruct → afterPropertiesSet → initMethod → BPP after (proxy).', 'End: stop (SmartLifecycle) → @PreDestroy → destroy → destroyMethod, in reverse order.', 'Only jakarta.annotation; javax is ignored.', '@PostConstruct: short, no transactions, no remote calls.', 'After the start: ApplicationRunner, ApplicationReadyEvent.', '@Bean: public close()/shutdown() called automatically; destroyMethod = "" prevents it.', 'No @PreDestroy with kill -9, a crash, prototypes.', '@DependsOn for invisible dependencies; @Lazy moves errors to later.'],
}),

'post-processors-events': lesson({
  min: 22,
  learn: ['Tell BeanFactoryPostProcessor and BeanPostProcessor apart', 'Say which Spring features are post-processors', 'Write a BeanPostProcessor of your own that wraps beans', 'Publish and receive application events', 'Know that events run synchronously and in the same transaction', 'Choose between an event, a direct call and a message'],
  met: ['Moment', 'Who acts', 'Effect'],
  boxes: [['def', 'Definitions', 'doc', 'recipes'], ['bean', 'Beans', 'box', 'objects'], ['pub', 'Publisher', 'code', 'publishEvent'], ['lis', 'Listeners', 'users', '@EventListener']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT HAPPENS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'One place for everything', h: 'OrderService knows everybody',
      p: ['`placeOrder` saves the order and then calls `mail.send`, `stock.reduce`, `statistics.count`, `loyalty.addPoints`. Every team that wants to react to an order adds a line and a constructor parameter. The class now has nine dependencies, and an error in the statistics prevents orders.',
        'Two mechanisms of the container help with such extensions **without touching the original class**. Post-processors intervene while definitions and beans are being made; that is how Spring itself adds transactions. And events turn the direction round: the service only says “an order has been placed”, and whoever is interested listens.'],
      c: ['key', 'Extending without changing: post-processors for the container, events for the subject matter.'], on: ['pub'], bad: ['bean'], o: { mem: { c: ['mail', 'stock', 'statistics', 'loyalty', '…'], hl: [0, 1, 2, 3] } }, note: 'OrderService(repo, mail, stock, stats, loyalty, audit, …)', m: ['order placed', '9 dependencies', 'coupled'] },
    { tag: 'CONCEPT', n: 'Two kinds', h: 'Change the recipe or the dish',
      p: ['A `BeanFactoryPostProcessor` runs **before** any bean has been created and sees the **definitions**: it can add, remove and change them. A `BeanPostProcessor` runs **for each bean** after creation and sees the finished **object**: it can check it, complete it or exchange it for another one.',
        'A picture: the first one corrects the recipe, the second one garnishes each plate leaving the kitchen. If you confuse the two in an interview, you stumble over the next question; if you say “definitions versus instances”, it is answered.'],
      c: ['key', 'BeanFactoryPostProcessor: definitions, once. BeanPostProcessor: objects, for each bean twice.'], on: ['def', 'bean'], f: [['def', 'bean', 'good', 'create']], o: { mem: { c: ['1 read definitions', '2 BeanFactoryPostProcessor', '3 create beans', '4 BeanPostProcessor each'], hl: [1, 3] } }, note: 'definitions → BFPP → instances → BPP', m: ['2 moments', 'container', 'extended'] },
    { tag: 'CONCEPT', n: 'Definitions', h: 'What BeanFactoryPostProcessors do in Spring',
      p: ['The most important one is `ConfigurationClassPostProcessor`: it reads `@Configuration`, `@ComponentScan`, `@Import` and `@Bean` and registers the definitions found. So all annotations for configuration are the work of a single post-processor. `PropertySourcesPlaceholderConfigurer` replaces the `${…}` in definitions.',
        'One of your own is rarely needed: registering definitions from a list, setting beans to lazy in tests. Never call `getBean` in it: the bean would be created before the BeanPostProcessors exist, and would have neither `@Autowired` nor a proxy. For programmatic registration Spring 7 has `BeanRegistrar`.'],
      c: ['warn', 'No getBean in a BeanFactoryPostProcessor: the bean would be created too early, half finished.'], on: ['def'], o: { mem: { c: ['ConfigurationClassPostProcessor', 'PropertySourcesPlaceholderConfigurer'], hl: [0] } }, note: 'factory.getBeanDefinition("cache").setLazyInit(true)', m: ['before all beans', 'BFPP', 'changed recipes'] },
    { tag: 'CONCEPT', n: 'Objects', h: 'What BeanPostProcessors do in Spring',
      p: ['`AutowiredAnnotationBeanPostProcessor` handles `@Autowired` and `@Value`. `CommonAnnotationBeanPostProcessor` handles `@PostConstruct`, `@PreDestroy` and `@Resource`. The creators of AOP proxies wrap beans with `@Transactional`, `@Cacheable` and aspects, the one for `@Async` and the one for `@EventListener` join in.',
        'This is why a plain `DefaultListableBeanFactory` understands none of these annotations: they are not in the core but plugged in. The `ApplicationContext` finds all beans of type `BeanPostProcessor`, creates them **first**, and sends every further bean through them.'],
      c: ['key', '@Autowired, @PostConstruct and @Transactional are all BeanPostProcessors.'], on: ['bean'], o: { mem: { c: ['@Autowired', '@PostConstruct', '@Transactional', '@Async', '@Scheduled'], hl: [0, 1, 2] } }, note: 'DefaultListableBeanFactory alone: @Autowired is ignored', m: ['every bean', 'BPP', 'features'] },
    { tag: 'SOLUTION', n: 'Write one', h: 'Measuring by annotation',
      p: ['The program on the right has an annotation `@Timed` of its own and a `BeanPostProcessor` that puts a JDK proxy in front of each bean having such methods. In `postProcessAfterInitialization` it checks the class and returns either the bean itself or the proxy. Three dozen lines, and you have built the principle of `@Transactional`.',
        'Three rules: declare the processor in a **static** `@Bean` method, so that the configuration class need not be created early. Return the bean if you change nothing; `null` is taken to mean “no change” but reads like a mistake. And give it hardly any dependencies: everything it needs is created before the processors are complete.'],
      c: ['tip', 'static @Bean for post-processors; return the bean itself if it is of no concern.'], on: ['bean'], f: [['def', 'bean', 'good', 'proxy in front']], o: { mem: { c: ['PriceService', '→ proxy(PriceService)'], hl: [1] } }, note: 'return hasTimed(bean) ? proxy(bean) : bean;', m: ['after init', 'own BPP', 'proxy'] },
    { tag: 'CONCEPT', n: 'Publishing events', h: 'Say what has happened',
      p: ['`record OrderPlaced(long orderId, int total) {}` is an event: any object will do, no base class is needed. The service has an `ApplicationEventPublisher` injected and calls `events.publishEvent(new OrderPlaced(id, total))`. It does not know who listens, nor whether anyone does.',
        'Name events in the **past tense**: `OrderPlaced`, not `SendMail`. An event states a fact; a command in disguise (“SendMail”) would only hide the old coupling. Give it what the listeners need: the number and the essential values, not a JPA entity which somebody changes on the way.'],
      c: ['key', 'An event is a fact in the past tense: an immutable record.'], on: ['pub'], o: { mem: { c: ['OrderPlaced[orderId=7, total=99]'], hl: [0] } }, note: 'events.publishEvent(new OrderPlaced(order.id(), order.total()));', m: ['order placed', '1 line', 'no coupling'] },
    { tag: 'CONCEPT', n: 'Listening', h: '@EventListener',
      p: ['`@EventListener void on(OrderPlaced e) { … }` in any bean. The **parameter type** decides which events arrive; supertypes are included, so a listener for `Object` gets everything. Several listeners are sorted by `@Order`. `condition = "#e.total > 100"` filters by a SpEL expression.',
        'If the method **returns** something, this is published as a new event: a small chain arises. Handy, but easily confusing; more than one level should be a reason for a direct call. And do not forget: nobody listening is not an error. A listener that is not a bean stays silent.'],
      c: ['tip', 'The parameter type selects the events. A returned value becomes a new event.'], on: ['pub', 'lis'], f: [['pub', 'lis', 'good', 'OrderPlaced']], o: { mem: { c: ['@Order(1) stock', '@Order(2) mail', 'statistics (total > 100)'], hl: [0, 1] } }, note: '@EventListener(condition = "#e.total > 100") void big(OrderPlaced e)', m: ['published', '3 listeners', 'in order'] },
    { tag: 'PROBLEM', n: 'Synchronous', h: 'It is a method call',
      p: ['Many expect an event to be processed “in the background”. No: `publishEvent` calls the listeners **one after another on the same thread** and returns only when all of them are finished. If the mail listener takes 3 seconds, the order takes 3 seconds longer. And if it throws, the exception arrives in `placeOrder`, the remaining listeners are skipped, and the transaction is rolled back.',
        'Sometimes exactly this is wanted: the stock must be reduced in the same transaction or not at all. For everything else you need the next step. So events separate the **classes**, but not the **course of time** and not the errors.'],
      c: ['warn', 'Events are synchronous: same thread, same transaction, exceptions reach the publisher.'], on: ['pub', 'lis'], bad: ['lis'], f: [['pub', 'lis', 'bad', 'waits 3 s']], o: { mem: { c: ['stock ok', 'mail: exception', 'statistics: not called', 'order: rolled back'], hl: [1, 3] } }, note: 'publishEvent(e) returns when all listeners have finished', m: ['listener throws', 'same thread', 'order fails'] },
    { tag: 'SOLUTION', n: 'After the commit', h: '@TransactionalEventListener and @Async',
      p: ['The mail “your order has been placed” must not go out if the transaction fails afterwards. `@TransactionalEventListener` waits for the **commit** (`AFTER_COMMIT` is the default) and is dropped on rollback. Add `@Async`, and it runs on another thread: the customer does not wait, and an error remains there.',
        'Two traps. Without a running transaction such a listener is **not called at all**, unless `fallbackExecution = true`. And in the phase after the commit the old transaction is over: if the listener wants to write, it needs `@Transactional(propagation = REQUIRES_NEW)`, otherwise the changes get lost without an error. Spring now rejects other variants at start-up.'],
      c: ['tip', 'Side effects to the outside: @Async + @TransactionalEventListener.'], on: ['pub', 'lis'], f: [['pub', 'lis', 'good', 'after commit']], o: { mem: { c: ['save', 'commit', '→ mail (other thread)'], hl: [2] } }, note: '@Async @TransactionalEventListener void mail(OrderPlaced e)', m: ['commit', 'after it', 'no wrong mail'] },
    { tag: 'CONCEPT', n: 'Lost events', h: 'Between commit and mail',
      p: ['If the process ends after the commit but before the listener, the event is gone: it only existed in memory. For a statistic this may not matter, for an invoice it does. Then the event has to be **stored in the same transaction** and processed afterwards: the outbox pattern.',
        'Spring Modulith provides it ready-made: it keeps a list of publications in the database, marks finished ones, and repeats those left open. For events to **other** applications you use Kafka or RabbitMQ; `publishEvent` never leaves the JVM, and with three instances only the one which published it reacts.'],
      c: ['warn', 'publishEvent lives in the memory of one JVM. What must not be lost belongs in an outbox.'], on: ['lis'], bad: ['lis'], o: { mem: { c: ['commit ✓', 'crash', 'mail ✗'], hl: [1] } }, note: 'insert into outbox(event) … in the same transaction', m: ['crash', 'in memory', 'lost'] },
    { tag: 'CONCEPT', n: 'Built-in events', h: 'What the container reports itself',
      p: ['`ContextRefreshedEvent` (context ready), `ContextClosedEvent` (closing begins); in a web application `ServletRequestHandledEvent`. Boot adds a sequence for the start: `ApplicationStartingEvent`, `ApplicationEnvironmentPreparedEvent`, …, `ApplicationStartedEvent`, `ApplicationReadyEvent`, or else `ApplicationFailedEvent`.',
        'The early ones occur before there is a context. A `@EventListener` in a bean can therefore never receive them; such listeners are registered with `SpringApplication.addListeners` or in `spring.factories`. Spring Security also reports with events: successful and failed logins.'],
      c: ['tip', 'For “the application is running” take ApplicationReadyEvent.'], on: ['def', 'lis'], o: { mem: { c: ['Starting', 'EnvironmentPrepared', 'ContextRefreshed', 'Started', 'Ready'], hl: [4] } }, note: '@EventListener(ApplicationReadyEvent.class) void ready() { … }', m: ['start', '5+ events', 'ready'] },
    { tag: 'CASE', n: 'Or rather not?', h: 'Call, event or message',
      p: ['An event is not better than a method call, it is something else. With a call you can follow in the IDE what happens; with events you have to search for the listeners. If the result is needed, or the caller must know whether it has worked, call directly. An event is suitable if several modules react and the publisher does not need to know about them.',
        'A good rule: **inside** a module calls, **between** modules events, **between** applications messages. Then the order module does not depend on the loyalty module, and yet the order of steps inside stays readable.'],
      c: ['key', 'Inside: call. Between modules: event. Between applications: message.'], on: ['pub', 'lis'], o: { mem: { c: ['call: result needed', 'event: fact, n listeners', 'message: other process'], hl: [1] } }, note: 'orders → OrderPlaced ← loyalty, statistics', m: ['3 ways', 'by distance', 'decided'],
      table: [['', 'Call', 'Event', 'Message (Kafka)'], ['Result', 'yes', 'no', 'no'], ['Same transaction', 'yes', 'yes (by default)', 'no'], ['Survives a crash', '–', 'no', 'yes'], ['Readable in the IDE', 'directly', 'search by type', 'by the topic'], ['Other instances', 'no', 'no', 'yes']], hub: [['sys', 'message-queues']] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Definitions are changed by the BeanFactoryPostProcessor, objects by the BeanPostProcessor. Nearly every Spring annotation is processed by one of the two. You rarely write one, but with this knowledge the “magic” becomes understandable.',
        'Events separate classes. They are synchronous, share the transaction and live in memory; after the commit with `@TransactionalEventListener`, in the background with `@Async`, reliably with an outbox.'],
      c: ['key', 'BFPP: recipe. BPP: object. Event: a synchronous call to unknown listeners.'], on: ['def', 'bean', 'pub', 'lis'], f: [['def', 'bean', 'good', ''], ['pub', 'lis', 'good', '']], o: { mem: { c: ['BFPP', 'BPP', '@EventListener', 'AFTER_COMMIT', 'outbox'], hl: [0, 1, 2] } }, note: 'extend without changing the original', m: ['extension', '3 tools', 'decoupled'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

record OrderPlaced(long orderId, int total) {}
record PointsAdded(int points) {}

@Component class OrderService {
  private final ApplicationEventPublisher events;                    // the only dependency
  OrderService(ApplicationEventPublisher events) { this.events = events; }
  void place(long id, int total) {
    System.out.println("order " + id + " saved");
    events.publishEvent(new OrderPlaced(id, total));
    System.out.println("order " + id + " done\\n");
  }
}
@Component class Stock {
  @EventListener @Order(1) void reduce(OrderPlaced e) { System.out.println("  1 stock reduced for " + e.orderId() + " on thread " + Thread.currentThread().getName()); }
}
@Component class Loyalty {
  @EventListener @Order(2) PointsAdded points(OrderPlaced e) {       // the result is a new event
    System.out.println("  2 loyalty");
    return e.total() >= 10 ? new PointsAdded(e.total() / 10) : null; // null: no event
  }
  @EventListener void log(PointsAdded e) { System.out.println("    points: " + e.points()); }
}
@Component class Fraud {
  @EventListener(condition = "#e.total > 1000") @Order(3)
  void check(OrderPlaced e) { throw new IllegalStateException("please check order " + e.orderId()); }
}
@Component class Statistics {
  @EventListener @Order(4) void count(Record any) { System.out.println("  4 statistics: " + any.getClass().getSimpleName()); }
}

public class Main {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(OrderService.class, Stock.class, Loyalty.class, Fraud.class, Statistics.class)) {
      OrderService orders = c.getBean(OrderService.class);
      orders.place(1, 5);
      orders.place(2, 80);
      try { orders.place(3, 2000); }
      catch (IllegalStateException e) { System.out.println("reached the caller: " + e.getMessage()); }
    }
  }
}`, out: `order 1 saved
  1 stock reduced for 1 on thread main
  2 loyalty
  4 statistics: OrderPlaced
order 1 done

order 2 saved
  1 stock reduced for 2 on thread main
  2 loyalty
  4 statistics: PointsAdded
    points: 8
  4 statistics: OrderPlaced
order 2 done

order 3 saved
  1 stock reduced for 3 on thread main
  2 loyalty
  4 statistics: PointsAdded
    points: 200
reached the caller: please check order 3` },
  codes: [
    { title: 'JAVA', name: 'TimedProcessor.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'Both kinds: one post-processor changes definitions, the other wraps beans with an annotation of its own.', src: `import org.springframework.beans.factory.config.*;
import org.springframework.context.annotation.*;
import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Counted {}

interface Prices { int price(String item); String currency(); }
class PriceService implements Prices {
  @Counted public int price(String item) { return item.length() * 10; }
  public String currency() { return "EUR"; }
}
class Heavy { Heavy() { System.out.println("Heavy created"); } }

class CountingProcessor implements BeanPostProcessor {                 // sees every finished object
  final Map<String, Integer> calls = new TreeMap<>();
  public Object postProcessAfterInitialization(Object bean, String name) {
    boolean counted = Arrays.stream(bean.getClass().getDeclaredMethods()).anyMatch(m -> m.isAnnotationPresent(Counted.class));
    if (!counted) return bean;                                         // of no concern: unchanged
    System.out.println("wrapping " + name);
    return Proxy.newProxyInstance(bean.getClass().getClassLoader(), bean.getClass().getInterfaces(), (p, m, args) -> {
      Method real = bean.getClass().getMethod(m.getName(), m.getParameterTypes());
      if (real.isAnnotationPresent(Counted.class)) calls.merge(m.getName(), 1, Integer::sum);
      return m.invoke(bean, args);
    });
  }
}

class Config {
  @Bean static CountingProcessor counting() { return new CountingProcessor(); }
  @Bean static BeanFactoryPostProcessor lazyHeavy() {                  // sees definitions, no objects yet
    return factory -> {
      System.out.println("definitions changed, beans so far: none of ours");
      factory.getBeanDefinition("heavy").setLazyInit(true);
    };
  }
  @Bean Prices prices() { return new PriceService(); }
  @Bean Heavy heavy() { return new Heavy(); }
}

public class TimedProcessor {
  public static void main(String[] args) {
    try (var c = new AnnotationConfigApplicationContext(Config.class)) {
      System.out.println("started");
      Prices p = c.getBean(Prices.class);
      System.out.println(p.price("lamp") + " " + p.price("drill") + " " + p.currency());
      System.out.println("calls: " + c.getBean(CountingProcessor.class).calls);
      System.out.println("proxy: " + Proxy.isProxyClass(p.getClass()));
      c.getBean(Heavy.class);
    }
  }
}`, out: `definitions changed, beans so far: none of ours
wrapping prices
started
40 50 EUR
calls: {price=2}
proxy: true
Heavy created` },
    { title: 'JAVA', name: 'TinyBus.java', note: 'Without Spring: an event bus in 15 lines, with an outcome for “after the commit” and “on rollback”.', src: `import java.util.*;
import java.util.function.Consumer;

class Bus {
  private record Listener<E>(Class<E> type, boolean afterCommit, Consumer<? super E> action) {
    void call(Object e) { action.accept(type.cast(e)); }
  }
  private final List<Listener<?>> listeners = new ArrayList<>();
  private final List<Runnable> waiting = new ArrayList<>();
  <E> void on(Class<E> type, boolean afterCommit, Consumer<? super E> action) { listeners.add(new Listener<>(type, afterCommit, action)); }
  void publish(Object event) {
    for (Listener<?> l : listeners) {
      if (!l.type().isInstance(event)) continue;                       // supertypes receive it too
      if (l.afterCommit()) waiting.add(() -> l.call(event)); else l.call(event);
    }
  }
  void inTransaction(Runnable work) {
    waiting.clear();
    try { work.run(); }
    catch (RuntimeException e) { System.out.println("  rollback (" + e.getMessage() + "), dropped: " + waiting.size()); return; }
    System.out.println("  commit");
    waiting.forEach(Runnable::run);
  }
}
record OrderPlaced(int id) {}

public class TinyBus {
  public static void main(String[] args) {
    Bus bus = new Bus();
    bus.on(OrderPlaced.class, false, e -> { System.out.println("  stock for " + e.id()); if (e.id() == 2) throw new IllegalStateException("sold out"); });
    bus.on(OrderPlaced.class, true, e -> System.out.println("  mail for " + e.id()));
    for (int id = 1; id <= 2; id++) {
      int order = id;
      System.out.println("order " + order);
      bus.inTransaction(() -> bus.publish(new OrderPlaced(order)));
    }
    System.out.println("order 3: the card is refused after publishing");
    bus.inTransaction(() -> { bus.publish(new OrderPlaced(3)); throw new IllegalStateException("card refused"); });
  }
}`, out: `order 1
  stock for 1
  commit
  mail for 1
order 2
  stock for 2
  rollback (sold out), dropped: 0
order 3: the card is refused after publishing
  stock for 3
  rollback (card refused), dropped: 1` },
  ],
  quiz: [
    ['What does a `BeanFactoryPostProcessor` work on?', ['On finished beans', 'On bean definitions before beans are created', 'On HTTP requests', 'On events'], 1, 'The BeanPostProcessor is the one for objects.'],
    ['On which thread does a normal `@EventListener` run?', ['On a pool of its own', 'On a virtual thread', 'On the thread of publishEvent', 'On the main thread'], 2, 'publishEvent returns only after all listeners.'],
    ['A confirmation mail should only be sent if the order has really been saved. What do you use?', ['@TransactionalEventListener', '@EventListener @Order(99)', '@PostConstruct', 'A BeanPostProcessor'], 0, 'By default it runs after the commit and is dropped on rollback.'],
  ],
  cheat: ['BeanFactoryPostProcessor: definitions, once, before all beans. No getBean in it.', 'BeanPostProcessor: every object, before and after initialisation; may return a proxy.', 'Declare both in static @Bean methods.', '@Autowired, @Value, @PostConstruct, @Transactional = BeanPostProcessors.', 'publishEvent(record) → @EventListener void on(Type e); @Order, condition (SpEL).', 'Synchronous: same thread, same transaction, exceptions go to the publisher.', '@TransactionalEventListener: after commit; nothing without a transaction; writing needs REQUIRES_NEW.', 'In memory, one JVM: outbox or Kafka if nothing may be lost.'],
}),

'environment-profiles': lesson({
  min: 21,
  learn: ['Explain Environment and the order of property sources', 'Use @Value with defaults and know its limits', 'Say what happens if a property is missing, with and without Boot', 'Choose beans with @Profile and combine profiles', 'Read SpEL expressions such as #{…}', 'Keep secrets out of the code'],
  met: ['Question', 'Source', 'Value'],
  boxes: [['ask', 'Placeholder', 'code', '${db.url}'], ['env', 'Environment', 'layers', 'sources in order'], ['src', 'Sources', 'doc', 'system, env, files'], ['bean', 'Bean', 'box', 'configured']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SOURCES, TOP WINS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The wrong database', h: 'The test writes into production',
      p: ['`new HikariDataSource("jdbc:postgresql://prod-db/shop", "shop", "s3cret")` is in the code. For tests one line is commented out and another one commented in. One evening somebody forgets it, and the test that empties all tables runs against the real database.',
        'The same program must run in several **environments**: on your computer, in the build, on the test system, in production. What differs there does not belong in the code but is supplied from outside. The container offers two tools for it: **properties** (values) and **profiles** (which beans).'],
      c: ['key', 'One artifact for all environments. Differences come from outside.'], on: ['bean'], bad: ['ask'], o: { mem: { c: ['url in the code', 'password in Git'], hl: [0, 1] } }, note: '// new HikariDataSource("jdbc:…test")   // remember to switch!', m: ['which DB?', 'the code', 'the wrong one'] },
    { tag: 'CONCEPT', n: 'Environment', h: 'One question, many sources',
      p: ['The `Environment` holds an ordered list of `PropertySource`s. `env.getProperty("db.url")` goes through them from top to bottom, and the **first hit wins**. In plain Spring there are two: `systemProperties` (`-Ddb.url=…`) before `systemEnvironment` (environment variables). Further ones are added with `@PropertySource("classpath:shop.properties")`, at the **bottom**.',
        'So a setting in the file is a default, and whoever operates the program can override it without changing the file. Environment variables may be written differently: `db.url` is also found as `DB_URL`, since many shells allow no dots in names.'],
      c: ['key', 'The first source having the key wins. System properties before environment variables before files.'], on: ['env', 'src'], f: [['ask', 'env', 'good', ''], ['env', 'src', 'good', 'top to bottom']], o: { mem: { c: ['1 systemProperties', '2 systemEnvironment', '3 shop.properties'], hl: [0] } }, note: 'DB_URL=… java -Ddb.url=… -jar shop.jar   → -D wins', m: ['db.url', '-D', 'jdbc:…/test'] },
    { tag: 'CONCEPT', n: '@Value', h: 'Put a value into a bean',
      p: ['`ReportService(@Value("${report.limit:100}") int limit)`: Spring looks up the key, uses 100 if it is missing, and converts the text to the type. Better in the constructor than on a field, for then the class can be created in a test with `new ReportService(5)`.',
        'For one or two values this is fine. If `@Value("${mail.…}")` appears in eight places, use one object: in Boot `@ConfigurationProperties(prefix = "mail") record MailSettings(String host, int port, Duration timeout)`, with validation, completion in the IDE and one single place for the names. The Boot module covers it.'],
      c: ['tip', '@Value in the constructor, with a default. More than two related values: an object.'], on: ['ask', 'env', 'bean'], f: [['ask', 'env', 'good', ''], ['env', 'bean', 'good', 'int 100']], o: { mem: { c: ['report.limit = (missing)', 'default 100'], hl: [1] } }, note: '@Value("${report.limit:100}") int limit', m: ['report.limit', 'default', '100'] },
    { tag: 'PROBLEM', n: 'Missing key', h: 'The text ${…} in the database',
      p: ['What happens with `@Value("${db.url}")` if nobody supplies `db.url`? In **plain** Spring: nothing. The bean receives the literal text `${db.url}`, and the error appears much later as “invalid JDBC URL”. Only with a `PropertySourcesPlaceholderConfigurer` bean does the start fail: “Could not resolve placeholder ‘db.url’”.',
        'Spring Boot always registers this bean, so in Boot applications a missing key ends the start, as it should be. But in a small test with a bare context you are surprised. The program on the right shows both. Remember: if you see `${` in a log or in a URL, a placeholder was not resolved.'],
      c: ['warn', 'Without Boot a missing placeholder stays as literal text. With it: the start fails.'], on: ['ask', 'bean'], bad: ['env'], f: [['ask', 'bean', 'bad', 'literal']], o: { mem: { c: ['plain Spring: "${db.url}"', 'with configurer: exception'], hl: [0] } }, note: "Could not resolve placeholder 'db.url' in value \"${db.url}\"", m: ['db.url', 'none', 'depends'] },
    { tag: 'CONCEPT', n: 'Conversion', h: 'From text to type',
      p: ['Everything in the sources is text. Spring converts it to `int`, `boolean`, `Enum`, `Class`, `String[]` by itself, also in plain Spring. For `List<Integer>` from `1,2,3` or `Duration` from `5s` a `ConversionService` is required, which Boot sets up. `"abc"` into an `int` ends in a `TypeMismatchException` at the start.',
        'A classic: a setting `timeout=5`. Five what? With `Duration` and `timeout=5s` the question does not arise. Data sizes likewise: `DataSize` with `10MB`. Units in the value prevent an error which no type check can find.'],
      c: ['tip', 'Duration and DataSize with a unit instead of bare numbers.'], on: ['env', 'bean'], f: [['env', 'bean', 'good', 'convert']], o: { mem: { c: ['"8080" → int', '"true" → boolean', '"5s" → Duration'], hl: [2] } }, note: 'TypeMismatchException: Failed to convert value of type String to int', m: ['"8080"', 'convert', 'int 8080'] },
    { tag: 'CONCEPT', n: '@Profile', h: 'Different beans per environment',
      p: ['`@Component @Profile("prod") class SmtpMailer implements Mailer` and `@Component @Profile("!prod") class ConsoleMailer implements Mailer`. Which of them exists is decided at start-up by the **active profiles**: `-Dspring.profiles.active=prod`, the variable `SPRING_PROFILES_ACTIVE`, or in a test `@ActiveProfiles("test")`.',
        'Expressions are allowed: `@Profile("prod & eu")`, `"test | dev"`, `"!prod"`. If you mix `&` and `|`, parentheses are mandatory. Without any active profile, the profile called `default` applies. A bean without `@Profile` always exists.'],
      c: ['key', '@Profile decides at start-up whether a bean definition is registered.'], on: ['env', 'bean'], o: { mem: { c: ['smtpMailer (prod)', 'consoleMailer (!prod)'], hl: [1] } }, note: 'SPRING_PROFILES_ACTIVE=prod,eu java -jar shop.jar', m: ['profile?', 'dev', 'consoleMailer'] },
    { tag: 'PROBLEM', n: 'Too many profiles', h: 'if (production) in a new costume',
      p: ['With ten profiles and expressions such as `"(prod | staging) & !eu"` nobody knows any longer which beans are running where. Worse: the combination in production has never been tested, since every environment has its own beans. The bug then lies precisely in the class only production uses.',
        'Guideline: prefer **values** to profiles. One `SmtpMailer` with a different `mail.host` per environment instead of two classes; locally a small test server receives the mails. Use profiles for coarse differences, and features by `@ConditionalOnProperty` with a name that says what it is about: `shop.reminders.enabled=true`.'],
      c: ['warn', 'What only runs in production has never been tested. Values before profiles.'], on: ['env'], bad: ['bean'], o: { mem: { c: ['prod', 'staging', 'eu', 'batch', 'legacy', '2⁵ combinations'], hl: [5] } }, note: '@Profile("(prod | staging) & !eu & legacy")', m: ['5 profiles', '32 variants', '1 tested'] },
    { tag: 'CONCEPT', n: 'SpEL', h: '#{…} is an expression, ${…} a key',
      p: ['`${…}` is a **lookup**: replace the key by the value. `#{…}` is an **expression** in the Spring Expression Language and is calculated: `#{2 * 60}`, `#{T(java.lang.Math).PI}`, `#{@settings.limit}` (bean called settings), `#{environment[\'user.home\']}`. Both can be nested: `#{\'${hosts}\'.split(\',\')}`, where the placeholder is replaced first.',
        'SpEL is met less in `@Value` and more in annotations: `@Cacheable(key = "#id")`, `@PreAuthorize("#order.owner == authentication.name")`, `@EventListener(condition = …)`. It is text: the compiler checks nothing, and errors only appear at run time. Never evaluate user input as SpEL: that permits running arbitrary code.'],
      c: ['warn', 'Never parse user input as SpEL: T(java.lang.Runtime) is an expression as well.'], on: ['ask', 'bean'], o: { mem: { c: ['${key}: look up', '#{expr}: calculate'], hl: [1] } }, note: '{1,2,3,4}.?[#this > 2].![#this * 10]   → [30, 40]', m: ['#{2 * 60}', 'SpEL', '120'] },
    { tag: 'CASE', n: 'Secrets', h: 'The password does not belong in Git',
      p: ['A password in `application.properties` is in the Git history for ever, in each clone and in the jar. Secrets come from outside: as an environment variable, as a file mounted by Kubernetes (`spring.config.import=configtree:/run/secrets/`), or from Vault or a cloud secret manager.',
        'Environment variables have a weakness: they are visible in `docker inspect`, in crash reports and to child processes. Files and short-lived credentials are better. Never log the whole `Environment`; the actuator endpoint `/env` masks the values by default, and it should stay like this. If a secret has been in Git, deleting it is not enough: **change it**.'],
      c: ['warn', 'A secret which was once in Git is public. Replace it, do not just delete it.'], on: ['src'], bad: ['ask'], o: { mem: { c: ['Git ✗', 'environment variable ~', 'mounted file ✓', 'Vault ✓'], hl: [2, 3] } }, note: 'db.password=${DB_PASSWORD}   // no default!', m: ['db.password', 'secret file', 'not in Git'] },
    { tag: 'CONCEPT', n: 'When resolved?', h: 'Once at start-up',
      p: ['`@Value` is resolved when the bean is created. If the variable changes afterwards, the bean keeps the old value until it is created again, for singletons until the restart. `env.getProperty` reads afresh each time, but the source itself, such as the environment variables, does not change in a running process either.',
        'Configuration that can change during operation is a subject of its own: `@RefreshScope` from Spring Cloud, feature flags in the database or a service. In container environments you usually simply do a new rolling deployment, which is easy to understand and can be undone.'],
      c: ['key', '@Value: once, at creation. New value = restart.'], on: ['env', 'bean'], o: { mem: { c: ['start: limit = 100', 'changed: 200', 'bean: still 100'], hl: [2] } }, note: '@RefreshScope   // Spring Cloud, if it really must be', m: ['changed?', 'at start-up', 'the old one'] },
    { tag: 'CASE', n: 'In tests', h: 'Set values for a test',
      p: ['Constructor injection makes most of it superfluous: `new ReportService(5)`. If you test with a context: `@TestPropertySource(properties = "report.limit=5")` or in Boot `@SpringBootTest(properties = …)`, and `@ActiveProfiles("test")`. These values have top priority. `@DynamicPropertySource` sets values known only at run time, for instance the port of a container.',
        'Each different combination of properties and profiles causes a **new context**; the test framework only reuses those that are identical. Forty test classes with forty small differences mean forty starts. Collect the differences in a few common base classes.'],
      c: ['tip', 'Different test properties = a new context. Keep the number of combinations small.'], on: ['env', 'src'], o: { mem: { c: ['0 test properties', '1 systemProperties', '2 environment', '3 files'], hl: [0] } }, note: '@DynamicPropertySource static void db(DynamicPropertyRegistry r) { … }', m: ['report.limit', 'test', '5'] },
    { tag: 'INTERVIEW', n: 'Order', h: 'Who overrides whom?',
      p: ['In Boot the list is longer; from strong to weak: test properties, command line (`--server.port=9000`), system properties, environment variables, `application-prod.properties`, `application.properties`, defaults in the code. Rule of thumb: the **closer to the start command**, the stronger; the profile-specific file beats the general one.',
        'A typical task: “In the file there is 8080, as environment variable `SERVER_PORT=8081`, and it is started with `--server.port=8082`. Which port?” 8082. If you are in doubt in a real application, ask `/actuator/env/server.port`: it shows all the sources and the one that won.'],
      c: ['key', 'Command line > -D > environment > profile file > file > default.'], on: ['env', 'src'], o: { mem: { c: ['--server.port 8082', '-D', 'SERVER_PORT 8081', 'application-prod', 'application 8080'], hl: [0] } }, note: '8080 in the file, 8081 in the environment, --server.port=8082', m: ['server.port', 'command line', '8082'],
      table: [['Spelling', 'Meaning'], ['${a.b}', 'property, must exist (in Boot)'], ['${a.b:x}', 'with default x'], ['${a.b:}', 'empty text as default'], ['#{expr}', 'SpEL, calculated'], ['#{@bean.prop}', 'property of a bean'], ['@Profile("a & !b")', 'a active and b not']] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['One build, many environments: values come from sources, and the first hit wins. `@Value` with a default in the constructor for single values, an object for groups. Missing mandatory values must stop the start.',
        'Profiles for coarse differences, values for everything else. Secrets never in Git. And `${…}` looks up, `#{…}` calculates.'],
      c: ['key', '${…} looks up, #{…} calculates. The first source wins.'], on: ['ask', 'env', 'src', 'bean'], f: [['ask', 'env', 'good', ''], ['env', 'src', 'good', ''], ['env', 'bean', 'good', '']], o: { mem: { c: ['values', 'profiles', 'secrets outside'], hl: [0, 1, 2] } }, note: 'same jar, other environment', m: ['any key', 'top source', 'the value'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.beans.factory.BeanCreationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.context.support.PropertySourcesPlaceholderConfigurer;
import org.springframework.core.env.MapPropertySource;
import org.springframework.stereotype.Component;
import java.util.*;

@Component class Report {
  Report(@Value("\${report.limit:100}") int limit, @Value("\${report.title}") String title,
         @Value("\${report.langs}") String[] langs, @Value("#{\${report.limit:100} * 2}") int twice) {
    System.out.println("  limit " + limit + ", title " + title + ", langs " + langs.length + ", twice " + twice);
  }
}
class Strict {
  @Bean static PropertySourcesPlaceholderConfigurer configurer() { return new PropertySourcesPlaceholderConfigurer(); }
}

public class Main {
  static void start(String what, List<Map<String, Object>> sources, Class<?>... beans) {
    System.out.println(what);
    try (var c = new AnnotationConfigApplicationContext()) {
      int i = 0;
      for (var s : sources) c.getEnvironment().getPropertySources().addLast(new MapPropertySource("source" + i++, s));
      c.register(beans);
      c.refresh();
    } catch (BeanCreationException e) { System.out.println("  " + e.getMostSpecificCause().getMessage()); }
  }
  public static void main(String[] args) {
    Map<String, Object> file = Map.of("report.title", "Sales", "report.langs", "de,en", "report.limit", "50");
    start("only the file", List.of(file), Report.class);
    start("the operator overrides the limit", List.of(Map.of("report.limit", "7"), file), Report.class);
    Map<String, Object> noTitle = Map.of("report.langs", "de");
    start("title missing, plain Spring", List.of(noTitle), Report.class);
    start("title missing, with the configurer (as in Boot)", List.of(noTitle), Report.class, Strict.class);
    start("wrong type", List.of(Map.of("report.title", "T", "report.langs", "de", "report.limit", "many")), Report.class);
  }
}`, out: `only the file
  limit 50, title Sales, langs 2, twice 100
the operator overrides the limit
  limit 7, title Sales, langs 2, twice 14
title missing, plain Spring
  limit 100, title \${report.title}, langs 1, twice 200
title missing, with the configurer (as in Boot)
  Could not resolve placeholder 'report.title' in value "\${report.title}"
wrong type
  For input string: "many"` },
  codes: [
    { title: 'JAVA', name: 'ProfileDemo.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'Which beans exist is decided by the active profiles. Below: a few SpEL expressions.', src: `import org.springframework.context.annotation.*;
import org.springframework.core.env.Profiles;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.stereotype.Component;
import java.util.*;

interface Mailer {}
@Component @Profile("prod") class SmtpMailer implements Mailer {}
@Component @Profile("!prod") class ConsoleMailer implements Mailer {}
@Component @Profile("prod & eu") class VatCheck {}
@Component @Profile("default") class DemoData {}
@Component class Always {}

public class ProfileDemo {
  static void start(String... active) {
    try (var c = new AnnotationConfigApplicationContext()) {
      c.getEnvironment().setActiveProfiles(active);
      c.register(SmtpMailer.class, ConsoleMailer.class, VatCheck.class, DemoData.class, Always.class);
      c.refresh();
      List<String> names = Arrays.stream(c.getBeanDefinitionNames()).filter(n -> !n.contains(".")).toList();
      System.out.println(Arrays.toString(active) + " -> " + names
          + ", prod|dev: " + c.getEnvironment().acceptsProfiles(Profiles.of("prod | dev")));
    }
  }
  public static void main(String[] args) {
    start();
    start("dev");
    start("prod");
    start("prod", "eu");
    var spel = new SpelExpressionParser();
    for (String e : List.of("2 * 60", "'shop'.toUpperCase()", "{1,2,3,4}.?[#this > 2].![#this * 10]", "null ?: 'default'", "T(java.lang.Math).max(3, 4)"))
      System.out.println("#{" + e + "} = " + spel.parseExpression(e).getValue());
  }
}`, out: `[] -> [consoleMailer, demoData, always], prod|dev: false
[dev] -> [consoleMailer, always], prod|dev: true
[prod] -> [smtpMailer, always], prod|dev: true
[prod, eu] -> [smtpMailer, vatCheck, always], prod|dev: true
#{2 * 60} = 120
#{'shop'.toUpperCase()} = SHOP
#{{1,2,3,4}.?[#this > 2].![#this * 10]} = [30, 40]
#{null ?: 'default'} = default
#{T(java.lang.Math).max(3, 4)} = 4` },
    { title: 'JAVA', name: 'TinyEnv.java', note: 'Without Spring: property sources, relaxed environment names and nested placeholders in 30 lines.', src: `import java.util.*;

public class TinyEnv {
  record Source(String name, Map<String, String> values) {
    String get(String key) {
      String v = values.get(key);
      return v != null ? v : values.get(key.replace('.', '_').toUpperCase(Locale.ROOT));   // db.url -> DB_URL
    }
  }
  private final List<Source> sources;
  TinyEnv(Source... sources) { this.sources = List.of(sources); }

  String get(String key) {
    for (Source s : sources) if (s.get(key) != null) return resolve(s.get(key));           // the first hit wins
    return null;
  }
  String resolve(String text) {
    int start = text.indexOf("\${");
    if (start < 0) return text;
    int end = text.indexOf('}', start);
    String[] parts = text.substring(start + 2, end).split(":", 2);
    String value = get(parts[0]);
    if (value == null && parts.length == 2) value = parts[1];
    if (value == null) throw new IllegalArgumentException("Could not resolve placeholder '" + parts[0] + "'");
    return text.substring(0, start) + value + resolve(text.substring(end + 1));
  }
  public static void main(String[] args) {
    TinyEnv env = new TinyEnv(
        new Source("command line", Map.of("server.port", "8082")),
        new Source("environment", Map.of("SERVER_PORT", "8081", "DB_HOST", "db7")),
        new Source("file", Map.of("server.port", "8080", "db.url", "jdbc:postgresql://\${db.host}:\${db.port:5432}/shop")));
    System.out.println("server.port = " + env.get("server.port"));
    System.out.println("db.url      = " + env.get("db.url"));
    System.out.println(env.resolve("title: \${title:Sales}"));
    try { env.resolve("\${db.password}"); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, out: `server.port = 8082
db.url      = jdbc:postgresql://db7:5432/shop
title: Sales
Could not resolve placeholder 'db.password'` },
  ],
  quiz: [
    ['A key is present as a `-D` property, an environment variable and in a file. Which value counts?', ['The one in the file', 'The environment variable', 'The -D property', 'An exception: ambiguous'], 2, 'System properties are above the environment, files are at the bottom.'],
    ['What is the difference between `${…}` and `#{…}`?', ['`${…}` looks up a property, `#{…}` calculates a SpEL expression', 'None', '`#{…}` is only for XML', '`${…}` is evaluated at each call'], 0, 'Both may be nested; the placeholder is replaced first.'],
    ['No profile is active. Which beans exist?', ['None', 'Only those with @Profile("dev")', 'All', 'Those without @Profile, with "default" and with fitting negations'], 3, '"!prod" is fulfilled too, if prod is not active.'],
  ],
  cheat: ['Environment = ordered PropertySources, first hit wins.', 'Plain Spring: systemProperties, systemEnvironment, @PropertySource.', 'Boot: command line > -D > environment > application-{profile} > application.', '@Value("${key:default}") in the constructor.', 'Missing key: plain Spring keeps the literal text, Boot stops the start.', '@Profile("prod & !eu"); active by spring.profiles.active; otherwise default.', '#{…} = SpEL; @Cacheable(key="#id"), @PreAuthorize. Never with user input.', 'Secrets: mounted files, Vault; never Git. Values before profiles.'],
}),

'circular-deps-debugging': lesson({
  min: 22,
  learn: ['Read a Spring start-up error from the bottom up', 'Assign the five most frequent exceptions to their causes', 'Explain why a constructor cycle fails and a field cycle can work', 'Break a cycle by design instead of with @Lazy', 'Check which beans exist and why', 'Proceed systematically when the context does not start'],
  met: ['Symptom', 'Exception', 'Cause'],
  boxes: [['a', 'OrderService', 'code', 'needs Customer'], ['b', 'CustomerService', 'code', 'needs Order'], ['ctx', 'Container', 'layers', 'creates'], ['err', 'Message', 'warn', 'read from below']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'IN CREATION', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: '140 lines of red', h: 'The application does not start',
      p: ['After a merge the log ends with 140 lines of stack trace. At the top: “Error creating bean with name ‘orderController’: Unsatisfied dependency expressed through constructor parameter 0: Error creating bean with name ‘orderService’: …”. Somebody begins to search in `OrderController`, where nothing is wrong at all.',
        'Start-up errors look wild but are the most pleasant ones: they occur at once, always in the same way, and the cause is written there. You only have to know where. In this lesson you learn to read them, and you meet the one error that is not a typing mistake but a design problem: the **cycle**.'],
      c: ['key', 'The cause is at the end of the chain, not at the beginning.'], on: ['err'], bad: ['ctx'], o: { mem: { c: ['orderController', 'orderService', 'orderRepo', '← here is the cause'], hl: [3] } }, note: 'Error creating bean … nested … nested … Caused by:', m: ['does not start', '3 nested', 'the last one counts'] },
    { tag: 'SOLUTION', n: 'Read from below', h: 'The last “Caused by” line',
      p: ['Every bean that could not be created wraps the exception of its dependency. The outermost is the **victim**, the innermost the **culprit**. So jump to the last `Caused by:`; there is, for instance, “No qualifying bean of type ‘OrderRepo’ available”. In code: `e.getMostSpecificCause()`.',
        'Then read the path upwards: “constructor parameter 1” of which class? The index counts from 0. With Spring Boot it is even easier: a failure analyser prints a block `APPLICATION FAILED TO START` with **Description** and **Action** in plain words. Look for it first, only then at the stack trace.'],
      c: ['tip', 'First the block “APPLICATION FAILED TO START”, then the last “Caused by”.'], on: ['ctx', 'err'], f: [['ctx', 'err', 'good', 'last cause']], o: { mem: { c: ['victim: orderController', 'victim: orderService', 'culprit: no OrderRepo'], hl: [2] } }, note: "NoSuchBeanDefinitionException: No qualifying bean of type 'OrderRepo' available", m: ['long trace', 'innermost', 'culprit found'] },
    { tag: 'CONCEPT', n: 'The big five', h: 'Exception → cause → remedy',
      p: ['Nearly everything at start-up is one of five. `NoSuchBeanDefinitionException`: no bean of this type. `NoUniqueBeanDefinitionException`: several. `BeanCurrentlyInCreationException`: a cycle. `BeanCreationException` with an exception of your own below: constructor or `@PostConstruct` threw. `TypeMismatch` or “could not resolve placeholder”: configuration.',
        '`UnsatisfiedDependencyException` is none of them: it is the **wrapping**, which says where something was missing. The program on the right provokes all of them and prints the real cause for each. Learn the table; it covers nine out of ten cases in everyday work.'],
      c: ['key', 'UnsatisfiedDependencyException is only the envelope. Look inside.'], on: ['err'], o: { mem: { c: ['none', 'several', 'cycle', 'own code', 'configuration'], hl: [0, 1, 2] } }, note: 'UnsatisfiedDependencyException → getCause()', m: ['5 types', 'inner class', 'remedy known'],
      table: [['Exception', 'Cause', 'First look'], ['NoSuchBeanDefinition', 'no bean', 'package, annotation, profile, condition'], ['NoUniqueBeanDefinition', 'several beans', '@Primary, @Qualifier'], ['BeanCurrentlyInCreation', 'cycle', 'design'], ['BeanCreation + own exception', 'constructor, @PostConstruct', 'own code'], ['TypeMismatch, placeholder', 'configuration', 'key, value, source'], ['BeanDefinitionOverride (Boot)', 'two with the same name', 'rename']] },
    { tag: 'SOLUTION', n: 'Bean missing', h: 'A checklist for “No qualifying bean”',
      p: ['In this order: **1** Does the class have `@Component` (or is there a `@Bean` method)? On the class, not on the interface. **2** Is it in a package **below** the class with `@SpringBootApplication`? **3** Is there a `@Profile` or a condition on it? **4** Is the starter or the module on the class path? **5** Does the type fit exactly, including generics?',
        'For a Spring Data repository: is it an interface, does it extend `JpaRepository`, and is the entity found? And in a sliced test, such as `@WebMvcTest`, missing services are **intended**: there you supply them with `@MockitoBean`.'],
      c: ['tip', 'Annotation → package → profile/condition → class path → type.'], on: ['ctx', 'err'], o: { mem: { c: ['@Component?', 'package?', '@Profile?', 'class path?', 'type?'], hl: [1] } }, note: 'com.shop.ShopApplication scans com.shop.** , not com.payment', m: ['bean missing', '5 questions', 'found'] },
    { tag: 'PROBLEM', n: 'The cycle', h: 'Who comes first?',
      p: ['`OrderService(CustomerService c)` and `CustomerService(OrderService o)`. To create the first, Spring needs the second finished; for the second it needs the first. Without Spring you would notice it immediately: `new OrderService(new CustomerService(new OrderService(…)))` cannot be written down.',
        'Spring notes which beans are **in creation**, and recognises that `orderService` is already in this set: `BeanCurrentlyInCreationException`, “Is there an unresolvable circular reference?”. In Boot the analyser even draws the circle with arrows. So constructor injection is not to blame; it **shows** a problem that has always been there.'],
      c: ['key', 'A constructor cycle cannot be resolved, neither with nor without Spring.'], on: ['a', 'b', 'ctx'], bad: ['err'], f: [['a', 'b', 'bad', 'needs'], ['b', 'a', 'bad', 'needs']], o: { mem: { c: ['orderService', 'customerService', 'orderService ✗'], hl: [2] } }, note: '┌─────┐ orderService ↔ customerService └─────┘', m: ['start', 'InCreation', 'fails'] },
    { tag: 'CONCEPT', n: 'Field cycles', h: 'Why it used to work',
      p: ['With **field** injection Spring can cheat: create A with the constructor, put the unfinished A into a cache as an “early reference”, create B, give it the unfinished A, finish B, give B to A. In the end both are linked. For this the container has three maps: finished singletons, early references, and factories for early references.',
        'The price: B has in the meantime held a half-finished A. If it calls A in its `@PostConstruct`, A’s fields are still null. In addition it depends on the **order**: a mixed cycle (one constructor, one field) starts or fails depending on which bean is created first. Plain Spring still allows it; **Boot forbids it by default** since 2.6.'],
      c: ['warn', 'Boot: spring.main.allow-circular-references=false by default, and rightly so.'], on: ['a', 'b', 'ctx'], f: [['ctx', 'a', 'good', 'early reference'], ['a', 'b', 'good', '']], o: { mem: { c: ['singletonObjects', 'earlySingletonObjects', 'singletonFactories'], hl: [1, 2] } }, note: '@Autowired field: object first, fields later', m: ['fields', '3 maps', 'works, but …'] },
    { tag: 'PROBLEM', n: 'Emergency exits', h: '@Lazy and the property',
      p: ['`OrderService(@Lazy CustomerService c)` injects a **proxy** that only asks the container for the real bean on the first call. Then the start works. Other variants: a setter, an `ObjectProvider`, or allowing cycles by property. All of them remove the **message**, not the problem.',
        'It can be justified for a short time, for example during an update to a new Boot version with twenty old cycles. Then write a comment and a ticket with it. What remains: neither class can be understood, tested or moved to another module without the other.'],
      c: ['warn', '@Lazy hides the cycle. It is a plaster, not a cure.'], on: ['a', 'b'], bad: ['ctx'], f: [['a', 'b', 'bad', 'proxy']], o: { mem: { c: ['orderService → proxy', 'proxy → customerService (later)'], hl: [0] } }, note: 'OrderService(@Lazy CustomerService customers)', m: ['start', '@Lazy', 'works, smells'] },
    { tag: 'SOLUTION', n: 'Break it', h: 'Three ways out by design',
      p: ['**Extract**: what both need goes into a third class. If `CustomerService` only wants to know the number of orders, it needs the `OrderRepo` or a small `OrderStatistics`, not the whole `OrderService`. This is the solution in most cases. **Merge**: if two classes continually need each other, they may be one.',
        '**Turn round**: instead of `CustomerService` calling the `OrderService` (“customer blocked, cancel orders”), it publishes a `CustomerBlocked` event, and the order side listens. Or an interface in the package of the caller, implemented by the other side. Afterwards the arrows point in **one** direction only, and that is exactly the aim.'],
      c: ['key', 'Extract the common part, merge, or turn one arrow round with an event.'], on: ['a', 'b'], f: [['a', 'b', 'good', 'one direction']], o: { mem: { c: ['1 extract', '2 merge', '3 event'], hl: [0] } }, note: 'OrderService → OrderStatistics ← CustomerService', m: ['cycle', '3 ways', 'one direction'], hub: [['sys', 'solid-principles']] },
    { tag: 'CONCEPT', n: 'What exists?', h: 'Look into the container',
      p: ['If you want to know what is really there: `getBeanDefinitionNames()` lists all the names, `getBeansOfType(Payment.class)` those of a type, and the definition tells its origin. In a Boot application the actuator endpoint `/actuator/beans` gives all beans with their dependencies, `/conditions` why an auto-configuration did or did not apply.',
        'Starting with `--debug` prints the same condition report at once: “Positive matches” and “Negative matches”. This is the answer to “why is there no `DataSource`?”. And with `logging.level.org.springframework.beans=debug` you see the creation of each singleton in order.'],
      c: ['tip', '--debug prints why each auto-configuration was used or not.'], on: ['ctx'], o: { mem: { c: ['/actuator/beans', '/actuator/conditions', '--debug'], hl: [2] } }, note: 'DataSourceAutoConfiguration: Did not match: @ConditionalOnClass …', m: ['which beans?', 'report', 'with reasons'] },
    { tag: 'CASE', n: 'Silent errors', h: 'It starts but does nothing',
      p: ['Worse than an exception is silence. The annotation has no effect: was the object created with `new`? Is the call going through `this`? Is the method private or final? Is `@EnableAsync` or `@EnableScheduling` missing? Is the import `javax` instead of `jakarta`? Is the test looking at another context?',
        'A quick test is `bean.getClass()`: if `$$SpringCGLIB` appears, a proxy is there, otherwise not. For transactions `TransactionSynchronizationManager.isActualTransactionActive()` answers the question directly. Measuring beats guessing: a breakpoint in the constructor shows with its stack **who** creates the object.'],
      c: ['tip', 'Print getClass(): no proxy, no @Transactional.'], on: ['ctx', 'err'], bad: ['err'], o: { mem: { c: ['created with new?', 'this.method()?', 'private/final?', '@Enable… missing?', 'javax?'], hl: [0, 1] } }, note: 'class com.shop.OrderService$$SpringCGLIB$$0   // proxy is there', m: ['no effect', 'no exception', '5 suspects'] },
    { tag: 'CASE', n: 'Proceed', h: 'From 400 beans to one line',
      p: ['If reading does not suffice: **halve it**. Start a small context with only the suspicious classes, `new AnnotationConfigApplicationContext(A.class, B.class)`, and add one after the other. Every probe program in this course is nothing else. Often the error appears after two classes, in five lines instead of 140.',
        'What has changed since it last worked? `git bisect` finds the commit. And put a test into the build that does nothing but start the context: `@SpringBootTest void contextLoads() {}`. It is empty and still catches all the errors of this lesson before they reach anybody.'],
      c: ['tip', 'contextLoads(): the cheapest test for all start-up errors.'], on: ['ctx', 'err'], f: [['ctx', 'err', 'good', 'small context']], o: { mem: { c: ['read', 'reduce', 'git bisect', 'contextLoads'], hl: [1, 3] } }, note: '@SpringBootTest class ShopApplicationTests { @Test void contextLoads() {} }', m: ['unclear', 'reduce', '5 lines'] },
    { tag: 'INTERVIEW', n: 'Circular', h: 'The question that always comes',
      p: ['“How does Spring resolve circular dependencies?” Good answer: “With constructor injection not at all: `BeanCurrentlyInCreationException`. With field or setter injection of singletons by early references from a cache with three levels; the third level exists so that a **proxy** can be given out early. Prototypes: never. Boot forbids it by default.”',
        'Then comes what distinguishes you: “I do not resolve it technically but change the design: extract the common part or use an event. `@Lazy` only as a temporary measure.” That is the statement for which the question is actually asked.'],
      c: ['key', 'Name the mechanism, then say that you change the design.'], on: ['a', 'b', 'ctx'], o: { mem: { c: ['1 finished', '2 early', '3 factory → proxy if needed'], hl: [2] } }, note: 'prototype + cycle: always an exception', m: ['question', 'mechanism', '+ design'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Read from below, know five types, work through the checklist. If it starts but has no effect, look for the missing proxy. If you get stuck, build a smaller context.',
        'A cycle is a design question. Constructor injection makes it visible early, when changing it is still cheap. With this the core of Spring is complete; everything that follows, AOP, Boot, MVC, builds on definitions, beans and post-processors.'],
      c: ['key', 'The innermost cause counts. A cycle is a design error.'], on: ['a', 'b', 'ctx', 'err'], f: [['a', 'b', 'good', 'one direction'], ['ctx', 'err', 'good', 'read']], o: { mem: { c: ['read', 'assign', 'check', 'reduce'], hl: [0, 1, 2, 3] } }, note: 'last Caused by → cause → remedy', m: ['any error', 'method', 'solved'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Framework 7.1 (spring-context)', src: `import org.springframework.beans.factory.BeanCreationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;

interface Payment {}
@Component class Card implements Payment {}
@Component class PayPal implements Payment {}
class OrderRepo {}                                             // @Component forgotten

@Component class NeedsRepo { NeedsRepo(OrderRepo repo) {} }
@Component class NeedsPayment { NeedsPayment(Payment payment) {} }
@Component class OrderService { OrderService(CustomerService c) {} }
@Component class CustomerService { CustomerService(OrderService o) {} }
@Component class OwnError { @PostConstruct void load() { throw new IllegalArgumentException("tax table is empty"); } }
@Component class BadNumber { BadNumber(@Value("eight") int port) {} }
@Component class Controller { Controller(NeedsRepo service) {} }   // the victim at the top

public class Main {
  static void start(String title, Class<?>... beans) {
    System.out.println(title);
    try {
      new AnnotationConfigApplicationContext(beans).close();
      System.out.println("  started");
    } catch (BeanCreationException e) {
      Throwable cause = e;
      int depth = 0;
      while (cause.getCause() != null) { cause = cause.getCause(); depth++; }
      System.out.println("  victim:  " + e.getBeanName() + " (" + e.getClass().getSimpleName() + ")");
      System.out.println("  culprit: " + cause.getClass().getSimpleName() + ", depth " + depth);
      System.out.println("  " + cause.getMessage().split("\\\\. Dependency annotations")[0]);
    }
  }
  public static void main(String[] args) {
    start("1 no bean", Controller.class, NeedsRepo.class);
    start("2 several beans", Card.class, PayPal.class, NeedsPayment.class);
    start("3 a cycle", OrderService.class, CustomerService.class);
    start("4 your own code", OwnError.class);
    start("5 configuration", BadNumber.class);
  }
}`, out: `1 no bean
  victim:  controller (UnsatisfiedDependencyException)
  culprit: NoSuchBeanDefinitionException, depth 2
  No qualifying bean of type 'OrderRepo' available: expected at least 1 bean which qualifies as autowire candidate
2 several beans
  victim:  needsPayment (UnsatisfiedDependencyException)
  culprit: NoUniqueBeanDefinitionException, depth 1
  No qualifying bean of type 'Payment' available: expected single matching bean but found 2: card,payPal
3 a cycle
  victim:  orderService (UnsatisfiedDependencyException)
  culprit: BeanCurrentlyInCreationException, depth 2
  Error creating bean with name 'orderService': Requested bean is currently in creation: Is there an unresolvable circular reference or an asynchronous initialization dependency?
4 your own code
  victim:  ownError (BeanCreationException)
  culprit: IllegalArgumentException, depth 1
  tax table is empty
5 configuration
  victim:  badNumber (UnsatisfiedDependencyException)
  culprit: NumberFormatException, depth 2
  For input string: "eight"` },
  codes: [
    { title: 'JAVA', name: 'Cycle.java', lib: 'Spring Framework 7.1 (spring-context)', note: 'Field cycle, forbidden field cycle, @Lazy, a mixed cycle in two orders, and finally the solution by design.', src: `import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;

@Component class FieldA { @Autowired FieldB b; String name = "A"; }
@Component class FieldB {
  @Autowired FieldA a;
  @PostConstruct void init() { System.out.println("    B sees A, but A.b is " + a.b); }     // half finished
}
@Component class LazyA { final LazyB b; LazyA(@Lazy LazyB b) { this.b = b; } String hi() { return "A"; } }
@Component class LazyB { final LazyA a; LazyB(LazyA a) { this.a = a; } String hi() { return a.hi() + "+B"; } }
@Component class ByConstructor { ByConstructor(ByField f) {} }
@Component class ByField { @Autowired ByConstructor c; }

record CustomerBlocked(int id) {}                                                            // the cure: one direction
@Component class Customers {
  final ApplicationEventPublisher events;
  Customers(ApplicationEventPublisher events) { this.events = events; }
  void block(int id) { System.out.println("    customer " + id + " blocked"); events.publishEvent(new CustomerBlocked(id)); }
}
@Component class Orders {
  Orders(Customers customers) {}
  @EventListener void cancel(CustomerBlocked e) { System.out.println("    orders of " + e.id() + " cancelled"); }
}

public class Cycle {
  static AnnotationConfigApplicationContext start(String title, boolean allow, Class<?>... beans) {
    System.out.println(title);
    var c = new AnnotationConfigApplicationContext();
    c.setAllowCircularReferences(allow);                                                     // Boot: false
    c.register(beans);
    try { c.refresh(); System.out.println("  starts"); return c; }
    catch (org.springframework.beans.factory.BeanCreationException e) {
      System.out.println("  " + e.getMostSpecificCause().getClass().getSimpleName());
      return null;
    }
  }
  public static void main(String[] args) {
    start("fields, plain Spring", true, FieldA.class, FieldB.class);
    start("fields, forbidden as in Boot", false, FieldA.class, FieldB.class);
    var lazy = start("@Lazy on one parameter", false, LazyA.class, LazyB.class);
    System.out.println("    " + lazy.getBean(LazyA.class).b.hi() + ", proxy: " + (lazy.getBean(LazyA.class).b.getClass() != LazyB.class));
    start("mixed, field bean first", true, ByField.class, ByConstructor.class);
    start("mixed, constructor bean first", true, ByConstructor.class, ByField.class);
    start("no cycle any more, an event", false, Customers.class, Orders.class).getBean(Customers.class).block(7);
  }
}`, out: `fields, plain Spring
    B sees A, but A.b is null
  starts
fields, forbidden as in Boot
  BeanCurrentlyInCreationException
@Lazy on one parameter
  starts
    A+B, proxy: true
mixed, field bean first
  starts
mixed, constructor bean first
  BeanCurrentlyInCreationException
no cycle any more, an event
  starts
    customer 7 blocked
    orders of 7 cancelled` },
    { title: 'JAVA', name: 'FindCycle.java', note: 'Without Spring: find the cycle in a dependency graph and draw it like Boot does.', src: `import java.util.*;

public class FindCycle {
  static List<String> cycle(Map<String, List<String>> graph) {
    Set<String> done = new HashSet<>();
    for (String start : graph.keySet()) {
      List<String> found = visit(start, graph, new ArrayList<>(), done);
      if (found != null) return found;
    }
    return List.of();
  }
  private static List<String> visit(String bean, Map<String, List<String>> graph, List<String> inCreation, Set<String> done) {
    int at = inCreation.indexOf(bean);
    if (at >= 0) return List.copyOf(inCreation.subList(at, inCreation.size()));   // only the circle, not the way to it
    if (!done.add(bean)) return null;
    inCreation.add(bean);
    for (String d : graph.getOrDefault(bean, List.of())) {
      List<String> found = visit(d, graph, inCreation, done);
      if (found != null) return found;
    }
    inCreation.removeLast();
    return null;
  }
  static void draw(List<String> cycle) {
    if (cycle.isEmpty()) { System.out.println("no cycle\\n"); return; }
    System.out.println("┌─────┐");
    System.out.println("|  " + String.join("\\n↑     ↓\\n|  ", cycle));
    System.out.println("└─────┘\\n");
  }
  public static void main(String[] args) {
    Map<String, List<String>> beans = new TreeMap<>(Map.of(
        "controller", List.of("orderService"),
        "orderService", List.of("orderRepo", "customerService"),
        "customerService", List.of("loyalty"),
        "loyalty", List.of("orderService"),
        "orderRepo", List.of()));
    draw(cycle(beans));
    beans.put("loyalty", List.of("orderRepo"));                                   // cured: uses the repository
    draw(cycle(beans));
  }
}`, out: `┌─────┐
|  orderService
↑     ↓
|  customerService
↑     ↓
|  loyalty
└─────┘

no cycle` },
  ],
  quiz: [
    ['Where in a long Spring stack trace is the real cause?', ['In the first line', 'In the last “Caused by”', 'In the longest line', 'In the line with main'], 1, 'Each outer exception only wraps the inner one.'],
    ['Two beans need each other by constructor. What happens?', ['Spring injects null', 'It works by early references', 'BeanCurrentlyInCreationException', 'An endless loop'], 2, 'Neither can be created without the other being finished.'],
    ['Which is the best solution for a cycle?', ['Restructure: extract the common part or turn a direction round with an event', '@Lazy everywhere', 'Field injection', 'allow-circular-references=true'], 0, 'The others only silence the message.'],
  ],
  cheat: ['Start-up error: “APPLICATION FAILED TO START”, then the last “Caused by”.', 'UnsatisfiedDependencyException = envelope.', 'NoSuch → annotation, package, profile/condition, class path, type.', 'NoUnique → @Primary, @Qualifier. InCreation → cycle.', 'Constructor cycle: never; field/setter cycle: early references, only singletons; Boot forbids it.', 'Cure: extract, merge, event. @Lazy only temporarily.', 'No effect? new, this, private/final, @Enable… missing, javax import. Check getClass().', '--debug, /actuator/beans, /actuator/conditions; contextLoads() test.'],
}),
};
