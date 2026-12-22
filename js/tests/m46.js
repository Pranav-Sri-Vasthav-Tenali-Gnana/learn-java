export default {
'spring-test-basics': [
  ['m', 'What does `@SpringBootTest` start by default?', ['The whole application context without a real server', 'A Tomcat on port 8080', 'Only the controllers', 'Only the class named in the test'], 0, 'The default webEnvironment is MOCK: web context, but no port.'],
  ['m', 'Which `webEnvironment` starts a real server on a free port?', ['MOCK', 'NONE', 'DEFINED_PORT', 'RANDOM_PORT'], 3, 'The chosen port can be injected with @LocalServerPort.'],
  ['m', 'How does `@SpringBootTest` find the configuration if none is named?', ['It reads application.properties', 'It searches upwards from the test’s package for @SpringBootApplication', 'It takes the first class with main', 'It scans the whole class path'], 1, 'More precisely for @SpringBootConfiguration, which is part of @SpringBootApplication.'],
  ['m', 'What is the key of the context cache made of?', ['The name of the test class', 'The package', 'The merged configuration: classes, profiles, properties, bean overrides and more', 'The order of the tests'], 2, 'Equal configuration means the same context.'],
  ['m', 'How many contexts does the cache keep by default?', ['1', '32', '10', 'Unlimited'], 1, 'spring.test.context.cache.maxSize changes it; the least recently used one is closed.'],
  ['m', 'What does `@DirtiesContext` on a class do by default?', ['Closes the context after the class and removes it from the cache', 'Deletes the database', 'Resets the mocks', 'Skips the class'], 0, 'The next class with the same key has to start a new one.'],
  ['m', 'Which annotation replaces a bean in the context by a mock in Boot 4?', ['@Mock', '@MockBean', '@InjectMocks', '@MockitoBean'], 3, '@MockBean was deprecated in Boot 3.4 and removed in 4.0.'],
  ['m', 'What happens to a `@MockitoBean` after each test method?', ['It is removed', 'It stays as it is', 'It is reset', 'The context is restarted'], 2, 'Stubbings and recorded calls are gone.'],
  ['m', 'What does `@MockitoSpyBean` do?', ['Creates an empty mock', 'Wraps the real bean so calls can be observed or changed', 'Logs all SQL', 'Loads the bean lazily'], 1, 'Methods without stubbing run for real.'],
  ['m', 'What does `@TestBean` use as a replacement?', ['A Mockito mock', 'A bean with the name test', 'The return value of a static method', 'A proxy without logic'], 2, 'Useful for a fake or a fixed Clock.'],
  ['m', 'Which test needs **no** Spring context?', ['Is the discount calculated correctly?', 'Is the URL mapped?', 'Is the property bound?', 'Does the transaction roll back?'], 0, 'Create the class with new and check the result.'],
  ['m', 'There is an `application.properties` in both `src/main/resources` and `src/test/resources`. What applies in tests?', ['Both, merged', 'The one from main', 'An error is reported', 'Only the one from test'], 3, 'Same path, first on the class path wins; the other one is not read.'],
  ['m', 'How do you add beans only for tests to the real application?', ['With @Configuration in src/main', 'With @TestConfiguration, nested or imported', 'With @Primary in the service', 'With @DirtiesContext'], 1, 'The component scan skips @TestConfiguration.'],
  ['m', 'What does a nested static class with `@Configuration` (not `@TestConfiguration`) do in a `@SpringBootTest`?', ['It is ignored', 'It is added', 'It replaces the search for the application class', 'It causes a compile error'], 2, 'Then the beans of the application are missing.'],
  ['m', 'What does `@Transactional` on a test method do?', ['Rolls the transaction back at the end', 'Commits at the end', 'Locks all tables', 'Starts a new database'], 0, '@Commit or @Rollback(false) changes that.'],
  ['m', 'A `RANDOM_PORT` test has `@Transactional` and calls an endpoint that stores a row. Why does the row stay?', ['H2 cannot roll back', 'HTTP commits all transactions', 'Because of the cache', 'The server works on another thread in its own transaction'], 3, 'The rollback concerns only the transaction of the test thread.'],
  ['m', 'What is `@DynamicPropertySource` for?', ['Properties that change every second', 'Values known only at run time, such as the port of a container', 'Encrypted values', 'Reading YAML'], 1, 'It is a static method with a DynamicPropertyRegistry.'],
  ['m', 'A suite with 100 context tests takes 15 minutes. What do you check first?', ['The version of the JDK', 'The number of assertions', 'How many contexts are started', 'The names of the tests'], 2, 'Starts multiplied by seconds usually explain most of the time.'],
  ['m', 'Which habit does **not** produce a new context?', ['A further @Test method in the same class', 'Another @MockitoBean', 'Another active profile', 'A property in the annotation'], 0, 'All methods of a class share its context.'],
  ['m', 'Why should you not replace your own repository by a mock in a full context test?', ['Mockito cannot mock interfaces', 'It is forbidden since Boot 4', 'It would be faster otherwise', 'Then the interplay you wanted to test is missing'], 3, 'Replace only at the border of the system.'],
  ['o', `var cache = new HashMap<List<?>, Integer>();          // key: profiles, properties
int[] starts = {0};
for (var k : List.of(List.of(Set.of("test"), Map.of()), List.of(Set.of("test"), Map.of("fee", "0")),
                     List.of(Set.of("test"), Map.of()), List.of(Set.of("test", "eu"), Map.of())))
  cache.computeIfAbsent(k, x -> ++starts[0]);
System.out.println(starts[0]);`, ['4', '1', '3', '2'], 2, 'The third key equals the first one; property and profile make new keys.'],
  ['o', `var cache = new LinkedHashMap<String, Integer>(16, 0.75f, true) {
  @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> e) { return size() > 2; }
};
int starts = 0;
for (String k : "A B A C B".split(" "))
  if (cache.get(k) == null) cache.put(k, ++starts);
System.out.println(starts + " " + cache.keySet());`, ['4 [C, B]', '3 [A, C]', '3 [C, B]', '5 [C, B]'], 0, 'C evicts B, since A was used more recently; so B has to start again.'],
  ['o', `import java.util.*;
import static org.mockito.Mockito.*;

interface Rates { int cents(String c); String name(); List<String> all(); }
public class Main {
  public static void main(String[] args) {
    Rates r = mock(Rates.class);
    when(r.cents("EUR")).thenReturn(110);
    System.out.println(r.cents("EUR") + " " + r.cents("USD") + " " + r.name() + " " + r.all());
  }
}`, ['110 110 null null', '110 0 null []', '110 0  []', 'an exception for USD'], 1, 'Without stubbing: 0, null, and an empty collection for List.', {lib: 'JUnit 6 + Mockito'}],
  ['o', `import static org.mockito.Mockito.*;

interface Rates { int cents(String c); }
public class Main {
  public static void main(String[] args) {
    Rates r = mock(Rates.class);
    when(r.cents(anyString())).thenReturn(100);
    when(r.cents("EUR")).thenReturn(110);
    System.out.print(r.cents("USD") + " " + r.cents("EUR") + " ");
    reset(r);
    System.out.println(r.cents("EUR"));
  }
}`, ['100 100 0', '100 110 110', '100 110 100', '100 110 0'], 3, 'The later stubbing wins; reset, as after each test, removes everything.', {lib: 'JUnit 6 + Mockito'}],
  ['o', `import java.util.*;
import static org.mockito.Mockito.*;

class Fee { int of(int amount) { return amount / 10; } int twice(int a) { return 2 * of(a); } }
public class Main {
  public static void main(String[] args) {
    Fee m = mock(Fee.class), s = spy(new Fee());
    doReturn(7).when(s).of(100);
    System.out.println(m.twice(100) + " " + s.twice(100) + " " + s.twice(50));
  }
}`, ['0 14 10', '20 20 10', '0 20 10', '14 14 0'], 0, 'The mock does nothing; the spy runs for real, except for the stubbed call.', {lib: 'JUnit 6 + Mockito'}],
  ['o', `import static org.mockito.Mockito.*;

interface Mail { void send(String to); }
public class Main {
  public static void main(String[] args) {
    Mail m = mock(Mail.class);
    m.send("a"); m.send("a");
    try { verify(m).send("a"); System.out.println("ok"); }
    catch (AssertionError e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['ok', 'WantedButNotInvoked', 'TooManyActualInvocations', 'NullPointerException'], 2, 'verify without a number means exactly once.', {lib: 'JUnit 6 + Mockito'}],
  ['o', `import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

@TestMethodOrder(MethodOrderer.MethodName.class)
class T {
  static int shared; int own;
  @Test void a() { System.out.print(++shared + "/" + ++own + " "); }
  @Test void b() { System.out.print(++shared + "/" + ++own + " "); }
}
public class Main {
  public static void main(String[] args) {
    LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(T.class)).build());
    System.out.println("end");
  }
}`, ['1/1 1/1 end', '1/1 2/1 end', '1/1 2/2 end', '1/1 1/2 end'], 1, 'JUnit creates a new instance per method; static state, like a shared context, stays.', {lib: 'JUnit 6'}],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.test.context.support.TestPropertySourceUtils;

public class Main {
  public static void main(String[] args) {
    System.setProperty("fee", "20");
    try (var ctx = new AnnotationConfigApplicationContext()) {
      TestPropertySourceUtils.addInlinedPropertiesToEnvironment(ctx, "fee=0");
      ctx.refresh();
      System.out.println(ctx.getEnvironment().getProperty("fee") + " " + ctx.getEnvironment().getProperty("tax", "none"));
    }
  }
}`, ['20 none', '0 null', '20 null', '0 none'], 3, 'Inlined test properties have the highest precedence, even above system properties.', {lib: 'Spring Boot 4.2 + JUnit 6 + Mockito'}],
  ['o', `var main = new TreeMap<>(Map.of("url", "db", "fee", "10"));
var test = Map.of("fee", "0");
var sameName = new TreeMap<>(test);              // application.properties in src/test
var profile = new TreeMap<>(main); profile.putAll(test); // application-test.properties
System.out.println(sameName + " " + profile);`, ['{fee=0} {fee=0, url=db}', '{fee=0, url=db} {fee=0}', '{fee=0, url=db} {fee=0, url=db}', '{fee=10, url=db} {fee=0, url=db}'], 0, 'The same file name replaces, a profile file overrides single values.'],
  ['o', `var service = new ArrayList<String>();            // state in a singleton of the shared context
Supplier<Boolean> a = () -> { service.add("x"); return service.size() == 1; };
Supplier<Boolean> b = () -> service.isEmpty();
System.out.print(b.get() + " " + a.get() + " | ");
service.clear();
System.out.println(a.get() + " " + b.get());`, ['true true | true true', 'false true | true false', 'true true | true false', 'true false | false true'], 2, 'Test b is only green if it runs first: a hidden dependency on the order.'],
  ['o', `var table = new ArrayList<>(List.of("a"));
Consumer<Runnable> transactionalTest = body -> {
  var before = List.copyOf(table);
  try { body.run(); } finally { table.clear(); table.addAll(before); }
};
transactionalTest.accept(() -> { table.add("b"); System.out.print(table.size() + " "); });
transactionalTest.accept(() -> System.out.print(table.size() + " "));
System.out.println(table);`, ['2 2 [a, b]', '2 1 [a]', '1 1 [a]', '2 1 [a, b]'], 1, 'Every test sees its own changes, afterwards they are rolled back.'],
  ['o', `int seconds = 0;
var seen = new HashSet<String>();
for (String t : List.of("plain", "ctx:web", "ctx:web", "plain", "ctx:mail", "ctx:web"))
  if (t.startsWith("ctx") && seen.add(t)) seconds += 8;
System.out.println(seconds);`, ['32', '8', '48', '16'], 3, 'Two different configurations, two starts; plain tests cost practically nothing.'],
  ['t', 'How does the context cache of the Spring TestContext Framework work?', 'For each test class Spring builds a merged configuration: configuration classes, active profiles, property files and inlined properties, initialisers, dynamic property sources, bean overrides such as @MockitoBean, and the parent context. This object is the key of a static map. If there is already a context for an equal key, it is reused, otherwise a new one is started and stored.\nThe map lives as long as the JVM and holds at most 32 contexts by default; beyond that the least recently used one is closed. If the build tool starts several JVMs, each has its own cache. @DirtiesContext removes an entry. In practice this means that the costs depend on the number of different configurations and not on the number of test classes.'],
  ['t', 'Your integration tests take 20 minutes. How do you proceed?', 'First I measure. The number of context starts can be counted in the log, and the logger org.springframework.test.context.cache shows hits and misses. Often forty starts of twenty seconds account for most of the time. Then I look for the reasons: different combinations of @MockitoBean, own properties, profiles and @DirtiesContext.\nI introduce one common base class or annotation with one configuration and only the few mocks at the border of the system. Tests that only check logic become unit tests without Spring. I replace @DirtiesContext by proper clean-up. Containers are started once for all. Only at the end do I consider running in parallel, because this makes hidden dependencies visible. Finally a limit on the number of starts keeps the state.'],
  ['t', 'Explain the difference between @Mock, @MockitoBean, @MockitoSpyBean and @TestBean.', '@Mock belongs to Mockito alone. It creates a mock in a field of the test, and @InjectMocks or a constructor passes it on; no context is involved. @MockitoBean also creates a mock, but replaces the bean of the same type in the application context, so all beans that depend on it receive the mock. It is reset after each test.\n@MockitoSpyBean keeps the real bean and wraps it, so that calls can be verified and individual methods changed. @TestBean replaces the bean by an object from a static factory method in the test, without Mockito, good for fakes. All three overrides are part of the key of the context cache, so different combinations lead to additional starts. @MockBean and @SpyBean were the predecessors and are gone in Boot 4.'],
  ['t', 'When do you write a unit test, a slice test and a full @SpringBootTest?', 'I start from the question. If it is about logic, such as price, discount or a change of state, I create the class with new and pass in fakes. This is possible because of constructor injection, takes a millisecond, and most tests belong here. If it is about the interplay of one layer with the framework, such as URL mapping, JSON, validation or an SQL query, I take a slice.\nI use the full context for a few important paths through all layers, preferably with the real database in a container, to see that configuration, transactions and security fit together. I do not repeat details there that are covered below. The proportion results from the costs: many fast tests with exact error messages, few slow ones that give confidence in the whole.'],
  ['t', 'What are the advantages and dangers of @Transactional on test methods?', 'The advantage is a clean database: after each method the transaction is rolled back, no test sees the rows of another, and nothing has to be deleted. It is fast and simple, and @DataJpaTest does it automatically.\nBut the test then differs from production. There is no commit, so deferred constraints are not checked and listeners with AFTER_COMMIT are not called. The persistence context stays open, so lazy loading works in the test and fails later. Without a flush, statements may never be sent. If the test uses a real server with RANDOM_PORT, the request runs on another thread in its own transaction and is not rolled back. For such end-to-end tests I clean up explicitly, for example with an SQL script before each test.'],
  ['t', 'Which webEnvironment values does @SpringBootTest have, and when do you use which?', 'MOCK is the default: a web application context without a real server. Requests go through MockMvc directly to the DispatcherServlet, on the thread of the test. RANDOM_PORT starts the embedded server on a free port; the port is available through @LocalServerPort, and a real HTTP client is used. DEFINED_PORT takes the configured port, and NONE starts no web part at all.\nI use MOCK for most integration tests, because it is fast and a transactional test is rolled back. RANDOM_PORT is needed when the server itself matters: error pages, compression, timeouts, filters of the container, WebSockets. I avoid DEFINED_PORT, since two builds on one machine get in each other’s way. NONE suits batch jobs and services without web access.'],
  ['t', 'How do you provide configuration for tests?', 'Values that apply to all tests go into application-test.properties, activated with @ActiveProfiles("test"). They override only individual entries. A file called application.properties under src/test/resources would hide the one from main entirely, which leads to surprises. Single values can be set with the properties attribute, but every different value creates its own context.\nBeans for tests go into a class with @TestConfiguration, which the component scan ignores and which I include with @Import. Values that are only known at run time, such as the port of a container, come through @DynamicPropertySource or, for containers, through @ServiceConnection. Everything together I put on one own annotation such as @IntegrationTest, so that all classes have the same key.'],
  ['t', 'Tests are green individually but red together. What are the causes, and what do you do?', 'They share state. Candidates are rows in the database, caches, fields in singleton beans, static variables, system properties, files, the default time zone and changed stubbings. Because Spring reuses the context, this state survives from class to class, and the order on the build server differs from the one in the IDE.\nI first look for the smallest pair of tests that reproduces the error, and run it in the order of the failed build. Then I remove the state: clean up before each test, not after; clear caches; use new ids; inject a Clock; keep no fields in singletons. @DirtiesContext hides the problem at the price of a start and is only a stopgap. Random order in JUnit helps to find such dependencies early.'],
  ['t', 'Why is a @SpringBootTest with many mocks a bad sign?', 'Such a test pays for the start of the whole application and then replaces almost everything that was started. What remains is a single real class, and that could have been created with new and tested in a millisecond. In addition, each combination of mocks gives a new key in the context cache, so the suite becomes slower with each class of this kind.\nThe result is also misleading: the name says integration, but the interplay is precisely what is missing. A mocked repository accepts every query. I therefore decide: either a unit test with fakes, or a real integration test in which only foreign systems are replaced, such as the payment provider or the mail server. If a class needs seven mocks, it probably has too many tasks as well.'],
  ['t', 'What changed in testing with Spring Boot 4 and Spring Framework 6.2/7?', 'Bean overrides moved into the framework. Since 6.2 there are @MockitoBean, @MockitoSpyBean and @TestBean in spring-test. @MockBean and @SpyBean of Boot were deprecated in 3.4 and removed in 4.0. Unlike the old ones, the new annotations are meant for test classes, not for @Configuration classes.\nBoot 4 divided the large auto-configuration module; the slices are in modules such as spring-boot-webmvc-test and have new packages. RestTestClient from Spring 7 is a common client for MockMvc and real servers. JUnit 6 is the basis, and JUnit 4 support is deprecated. When migrating I change the annotations first, still on Boot 3.5, then the dependencies and imports, and compare the number of context starts before and after.'],
  ['c', 'A context cache', 'Write class `Cache` with `Cache(int max, Function<Set<String>, String> starter)`, `String get(Set<String> config)`, `void dirty(Set<String> config)` and `int starts()`. An equal configuration (independent of order) returns the stored context. If there are more than `max` contexts, the **least recently used** one is removed. `dirty` removes an entry.', `import java.util.*;
import java.util.function.Function;
class Cache {
  private final Map<Set<String>, String> map = new LinkedHashMap<>();
  private final int max; private final Function<Set<String>, String> starter; private int starts;
  Cache(int max, Function<Set<String>, String> starter) { this.max = max; this.starter = starter; }
  String get(Set<String> config) { starts++; return map.computeIfAbsent(config, starter); }
  void dirty(Set<String> config) { map.clear(); }
  int starts() { return starts; }
}`, `var c = new Cache(2, s -> "ctx" + new TreeSet<>(s));
checkEq("ctx[a, b]", c.get(new LinkedHashSet<>(List.of("b", "a"))), "started");
c.get(Set.of("a", "b"));
checkEq(1, c.starts(), "equal configuration");
c.get(Set.of("c")); c.get(Set.of("a", "b")); c.get(Set.of("d"));
checkEq(3, c.starts(), "three configurations");
c.get(Set.of("a", "b"));
checkEq(3, c.starts(), "recently used one stays");
c.get(Set.of("c"));
checkEq(4, c.starts(), "c was evicted");
c.dirty(Set.of("a", "b")); c.get(Set.of("c"));
checkEq(4, c.starts(), "dirty removes only one");
c.get(Set.of("a", "b"));
checkEq(5, c.starts(), "dirty one starts again");`, `import java.util.*;
import java.util.function.Function;
class Cache {
  private final Map<Set<String>, String> map;
  private final Function<Set<String>, String> starter; private int starts;
  Cache(int max, Function<Set<String>, String> starter) {
    this.starter = starter;
    map = new LinkedHashMap<>(16, 0.75f, true) {
      @Override protected boolean removeEldestEntry(Map.Entry<Set<String>, String> e) { return size() > max; }
    };
  }
  String get(Set<String> config) {
    String ctx = map.get(config);
    if (ctx == null) { starts++; ctx = starter.apply(config); map.put(Set.copyOf(config), ctx); }
    return ctx;
  }
  void dirty(Set<String> config) { map.remove(config); }
  int starts() { return starts; }
}`],
  ['c', 'A mock by hand', 'Write class `Recorder<A, R>` that implements `Function<A, R>`. `Recorder(R standard)` sets the answer for unknown arguments. `void when(A arg, R answer)` sets an answer (the last one wins), `R apply(A arg)` records the call, `int calls(A arg)` counts, and `void reset()` deletes answers **and** calls. `null` is allowed as an argument.', `import java.util.*;
import java.util.function.Function;
class Recorder<A, R> implements Function<A, R> {
  private final R standard; private final Map<A, R> answers = new TreeMap<>(); private int calls;
  Recorder(R standard) { this.standard = standard; }
  void when(A arg, R answer) { answers.putIfAbsent(arg, answer); }
  public R apply(A arg) { calls++; return answers.getOrDefault(arg, standard); }
  int calls(A arg) { return calls; }
  void reset() { answers.clear(); }
}`, `var r = new Recorder<String, Integer>(0);
r.when("EUR", 100); r.when("EUR", 110);
checkEq(110, r.apply("EUR"), "last answer wins");
checkEq(0, r.apply("USD"), "standard");
checkEq(1, r.calls("EUR"), "counted per argument");
checkEq(0, r.calls("XXX"), "never called");
r.when(null, 5);
checkEq(5, r.apply(null), "null as an argument");
checkEq(1, r.calls(null), "null is counted");
r.reset();
checkEq(0, r.calls("EUR"), "calls deleted");
checkEq(0, r.apply("EUR"), "answers deleted");`, `import java.util.*;
import java.util.function.Function;
class Recorder<A, R> implements Function<A, R> {
  private final R standard; private final Map<A, R> answers = new HashMap<>(); private final Map<A, Integer> calls = new HashMap<>();
  Recorder(R standard) { this.standard = standard; }
  void when(A arg, R answer) { answers.put(arg, answer); }
  public R apply(A arg) { calls.merge(arg, 1, Integer::sum); return answers.getOrDefault(arg, standard); }
  int calls(A arg) { return calls.getOrDefault(arg, 0); }
  void reset() { answers.clear(); calls.clear(); }
}`],
  ['c', 'What does the suite cost?', 'Write class `Suite` with `static Map<String, Integer> cost(List<String> tests, int secondsPerStart)`. Each entry has the form `Name` (no Spring) or `Name=config`, where config is a comma-separated list whose order does not matter. The result contains, in the order of the list, only the tests that **trigger a start**, with their seconds. A `!` at the end means `@DirtiesContext`: after the test this context is gone.', `import java.util.*;
class Suite {
  static Map<String, Integer> cost(List<String> tests, int secondsPerStart) {
    var out = new HashMap<String, Integer>();
    for (String t : tests) out.put(t.split("=")[0], secondsPerStart);
    return out;
  }
}`, `checkEq("{A=8, C=8}", Suite.cost(List.of("A=web", "B=web", "C=web,mail"), 8).toString(), "same config only once");
checkEq("{A=5}", Suite.cost(List.of("A=x,y", "B=y,x"), 5).toString(), "order does not matter");
checkEq("{}", Suite.cost(List.of("P", "Q"), 8).toString(), "without Spring");
checkEq("{Z=3, A=3}", Suite.cost(List.of("Z=c!", "A=c", "B=c"), 3).toString(), "dirty context starts again");
checkEq("{A=3, D=3}", Suite.cost(List.of("A=c", "B=c!", "P", "D=c"), 3).toString(), "dirty after a hit");
checkEq(0, Suite.cost(List.of(), 3).size(), "empty");`, `import java.util.*;
class Suite {
  static Map<String, Integer> cost(List<String> tests, int secondsPerStart) {
    var out = new LinkedHashMap<String, Integer>();
    var cache = new HashSet<Set<String>>();
    for (String t : tests) {
      int eq = t.indexOf('=');
      if (eq < 0) continue;
      boolean dirty = t.endsWith("!");
      var key = Set.of((dirty ? t.substring(eq + 1, t.length() - 1) : t.substring(eq + 1)).split(","));
      if (cache.add(key)) out.put(t.substring(0, eq), secondsPerStart);
      if (dirty) cache.remove(key);
    }
    return out;
  }
}`],
],
'test-slices': [
  ['m', 'What does `@WebMvcTest(BookController.class)` load?', ['The whole application', 'This controller, advice, converters, filters and MVC configuration', 'Only the class BookController', 'Controllers and services'], 1, 'Services, repositories and general components are missing.'],
  ['m', 'How does a controller get its service in a `@WebMvcTest`?', ['Automatically', 'By @ComponentScan', 'Not at all', 'As a `@MockitoBean` in the test class'], 3, 'Or as a real bean with @Import.'],
  ['m', 'What does `@DataJpaTest` do with your data source by default?', ['It replaces it with an embedded database', 'It deletes all tables', 'It makes it read-only', 'Nothing'], 0, 'With replace = NONE the configured one is used.'],
  ['m', 'What happens after each method of a `@DataJpaTest`?', ['Commit', 'The context is restarted', 'The transaction is rolled back', 'The database is deleted'], 2, 'The annotation contains @Transactional.'],
  ['m', 'Two books with the same unique ISBN are stored with `save`, without an error. Why?', ['H2 knows no constraints', 'Hibernate postpones the INSERT until the flush', 'save ignores duplicates', 'The column is not annotated'], 1, 'With a sequence the id is known without an INSERT.'],
  ['m', 'After a bulk update `findById` returns the old value. What helps?', ['`em.clear()` before reading', '`save()` again', 'A second repository', '`@Order`'], 0, 'Otherwise the object comes from the persistence context.'],
  ['m', 'Which bean does `@JsonTest` provide for comparing JSON?', ['MockMvc', 'TestEntityManager', 'RestClient', 'JacksonTester'], 3, 'It writes and reads with the mapper configured by Boot.'],
  ['m', 'What answers the requests in a `@RestClientTest`?', ['The real service', 'WireMock', 'MockRestServiceServer', 'A Tomcat'], 2, 'It is connected to the injected RestClient.Builder.'],
  ['m', 'Your client class calls `RestClient.create()` itself. What happens in a `@RestClientTest`?', ['Requests go to the real network', 'It is replaced automatically', 'It does not compile', 'All answers are empty'], 0, 'The mock server knows only the injected builder.'],
  ['m', '`@WebMvcTest` fails: “entityManagerFactory not found”. Probable cause?', ['Missing H2', '`@EnableJpaAuditing` on the main class', 'Missing @Transactional', 'An old JDK'], 1, 'Annotations on the main class apply to every slice.'],
  ['m', 'Where should `@EnableScheduling` or `@EnableJpaAuditing` be placed?', ['On the main class', 'On each test', 'On the controller', 'On a separate @Configuration class'], 3, 'Slices do not include ordinary @Configuration classes by scanning.'],
  ['m', 'A controller needs a small `@Component` mapper that should be real. What do you do in the slice?', ['Remove the mapper', 'Use @SpringBootTest everywhere', '`@Import(BookMapper.class)`', '`@MockitoBean BookMapper`'], 2, 'A mock would return null or empty objects.'],
  ['m', 'Which class is part of a `@WebMvcTest`?', ['`@RestControllerAdvice`', '`@Service`', '`@Repository`', '`@Component`'], 0, 'Also filters and WebMvcConfigurer.'],
  ['m', 'What can a `@RestClientTest` **not** check?', ['The URL called', 'The mapping of the answer', 'A read timeout on the socket', 'The handling of 404'], 2, 'No bytes are sent; for this you need a real server such as WireMock.'],
  ['m', 'Which slice fits for a class that only uses `JdbcTemplate`?', ['`@DataJpaTest`', '`@JdbcTest`', '`@JsonTest`', '`@WebMvcTest`'], 1, 'It is smaller than the JPA slice and loads no Hibernate.'],
  ['m', 'What is the danger of fifty `@WebMvcTest` classes with different mocks?', ['They influence each other', 'MockMvc is not thread-safe', 'Tomcat ports run out', 'Each one starts its own context'], 3, 'Bean overrides are part of the cache key.'],
  ['m', 'Which test shows that the renaming of a record component changes a public message?', ['`@JsonTest`', '`@DataJpaTest`', 'A unit test of the constructor', '`@JdbcTest`'], 0, 'It compares the names in the JSON.'],
  ['m', 'What does `TestEntityManager.persistFlushFind` do?', ['Searches without storing', 'Only stores', 'Stores, flushes, clears and reads again', 'Deletes and stores'], 2, 'So the object really comes from the table.'],
  ['m', 'What does the `replace = NONE` of `@AutoConfigureTestDatabase` mean?', ['No database', 'The configured data source is used', 'No rollback', 'Tables are not created'], 1, 'Necessary for Testcontainers without a service connection.'],
  ['m', 'Which question can `@WebMvcTest` with a mocked service **not** answer?', ['Is the status 404?', 'Is the JSON right?', 'Is the input validated?', 'Does the query in the repository return the right rows?'], 3, 'The data layer is not there at all.'],
  ['o', `var slice = Set.of("Controller", "ControllerAdvice", "Filter");
var app = new TreeMap<>(Map.of("Books", "Controller", "Errors", "ControllerAdvice", "Shop", "Service", "Audit", "Component", "Log", "Filter"));
app.values().retainAll(slice);
System.out.println(app.keySet());`, ['[Books, Errors]', '[Audit, Books, Errors, Log, Shop]', '[Books, Errors, Log]', '[Audit, Shop]'], 2, 'That is the principle of the TypeExcludeFilter of @WebMvcTest.'],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;

@Service class Books { }
@Controller class Web { }
public class Main {
  public static void main(String[] args) {
    var scan = new ClassPathBeanDefinitionScanner(new org.springframework.beans.factory.support.SimpleBeanDefinitionRegistry(), false);
    scan.addIncludeFilter(new org.springframework.core.type.filter.AnnotationTypeFilter(Controller.class));
    scan.findCandidateComponents("").stream().map(b -> b.getBeanClassName()).filter(n -> n.equals("Web") || n.equals("Books")).sorted().forEach(System.out::println);
  }
}`, ['Web', 'Books', 'Books and Web', 'nothing'], 0, 'Only the kind that the filter includes is found, as in a slice.', {lib: 'Spring Framework 7.1'}],
  ['o', `var table = new ArrayList<String>();
var pending = new ArrayList<String>();
Consumer<String> save = pending::add;
Runnable flush = () -> { for (String s : pending) { if (table.contains(s)) throw new IllegalStateException("duplicate " + s); table.add(s); } pending.clear(); };
try { save.accept("111"); save.accept("111"); System.out.print("saved "); flush.run(); }
catch (IllegalStateException e) { System.out.println(e.getMessage()); }`, ['duplicate 111', 'saved', 'saved duplicate 111', 'saved saved'], 2, 'The constraint is only checked when the statement is sent.'],
  ['o', `var table = new HashMap<>(Map.of(1, 100));
var context = new HashMap<Integer, Integer>();
IntFunction<Integer> find = id -> context.computeIfAbsent(id, table::get);
System.out.print(find.apply(1) + " ");
table.replaceAll((k, v) -> 777);
System.out.print(find.apply(1) + " ");
context.clear();
System.out.println(find.apply(1));`, ['100 777 777', '100 100 777', '100 100 100', '777 777 777'], 1, 'Like the first-level cache: only clear() leads back to the table.'],
  ['o', `import tools.jackson.databind.json.JsonMapper;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;

record Invoice(long id, @JsonProperty("total_amount") BigDecimal total) { }
public class Main {
  public static void main(String[] args) {
    System.out.println(JsonMapper.builder().build().writeValueAsString(new Invoice(7, new BigDecimal("19.90"))));
  }
}`, ['{"id":7,"total":19.90}', '{"id":7,"total_amount":19.9}', '{"id":7,"total_amount":"19.90"}', '{"id":7,"total_amount":19.90}'], 3, 'The annotation renames; BigDecimal keeps its scale.', {lib: 'Jackson 3.1 (Spring Boot 4.2)'}],
  ['o', `import tools.jackson.databind.json.JsonMapper;

record Rate(String code, Integer cents) { }
public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    System.out.println(json.readValue("{\\"code\\":\\"EUR\\",\\"new\\":1}", Rate.class));
  }
}`, ['Rate[code=EUR, cents=null]', 'an exception because of new', 'Rate[code=EUR, cents=0]', 'Rate[code=null, cents=null]'], 0, 'Jackson 3 ignores unknown fields by default; missing objects become null.', {lib: 'Jackson 3.1 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

public class Main {
  public static void main(String[] args) {
    var b = RestClient.builder().baseUrl("http://x");
    var server = MockRestServiceServer.bindTo(b).build();
    server.expect(requestTo("http://x/a")).andRespond(withSuccess("one", MediaType.TEXT_PLAIN));
    var c = b.build();
    System.out.print(c.get().uri("/a").retrieve().body(String.class) + " ");
    try { System.out.println(c.get().uri("/a").retrieve().body(String.class)); }
    catch (AssertionError e) { System.out.println("AssertionError"); }
  }
}`, ['one one', 'AssertionError AssertionError', 'one null', 'one AssertionError'], 3, 'An expectation applies once by default; the second request is not expected.', {lib: 'Spring Boot 4.2 + JUnit 6 + Mockito'}],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

public class Main {
  static String call(RestClient c, String path) {
    try { return c.get().uri(path).retrieve().body(String.class); }
    catch (HttpClientErrorException e) { return "client" + e.getStatusCode().value(); }
    catch (HttpServerErrorException e) { return "server" + e.getStatusCode().value(); }
  }
  public static void main(String[] args) {
    var b = RestClient.builder();
    var server = MockRestServiceServer.bindTo(b).build();
    server.expect(requestTo("/a")).andRespond(withStatus(HttpStatus.NOT_FOUND));
    server.expect(requestTo("/b")).andRespond(withServerError());
    var c = b.build();
    System.out.println(call(c, "/a") + " " + call(c, "/b"));
  }
}`, ['client404 client500', 'client404 server500', 'null null', 'server404 server500'], 1, 'retrieve() turns 4xx and 5xx into two different exceptions.', {lib: 'Spring Boot 4.2 + JUnit 6 + Mockito'}],
  ['o', `import java.util.*;
import static org.mockito.Mockito.*;

record Book(long id, String title) { }
interface Books { Optional<Book> find(long id); }
public class Main {
  public static void main(String[] args) {
    Books b = mock(Books.class);
    when(b.find(7)).thenReturn(Optional.of(new Book(7, "Dune")));
    System.out.println(b.find(7).map(Book::title).orElse("none") + " " + b.find(8).map(Book::title).orElse("none"));
  }
}`, ['Dune none', 'Dune Dune', 'Dune and a NullPointerException', 'none none'], 0, 'Mockito returns an empty Optional without stubbing, not null.', {lib: 'JUnit 6 + Mockito'}],
  ['o', `var classes = Map.of("A", "books", "B", "books,mail", "C", "books", "D", "mail");
System.out.println(classes.values().stream().distinct().count() * 2 + " s, one base class " + 2 + " s");`, ['8 s, one base class 2 s', '4 s, one base class 2 s', '6 s, one base class 2 s', '2 s, one base class 2 s'], 2, 'Three different sets of mocks, three slice contexts.'],
  ['o', `Function<String, String> convert = s -> {
  try { long id = Long.parseLong(s); return id == 7 ? "200" : "404"; }
  catch (NumberFormatException e) { return "400"; }
};
System.out.println(Stream.of("7", "8", "abc", "7 ").map(convert).toList());`, ['[200, 404, 400, 200]', '[200, 404, 400, 400]', '[200, 404, 404, 400]', '[200, 400, 400, 400]'], 1, 'parseLong does not tolerate a space. A controller test should ask such questions.'],
  ['o', `var expected = new TreeMap<>(Map.of("id", 7, "total", 10));
var actual = new TreeMap<>(Map.of("id", 7, "total", 10, "due", 3));
boolean strict = expected.equals(actual);
boolean lenient = actual.entrySet().containsAll(expected.entrySet());
System.out.println(strict + " " + lenient);`, ['true true', 'true false', 'false false', 'false true'], 3, 'A lenient comparison tolerates additional fields, a strict one does not.'],
  ['t', 'What is a test slice, and how does it work technically?', 'A slice starts only the part of the application that belongs to one layer. @WebMvcTest loads the MVC infrastructure with controllers and advice, @DataJpaTest entities, repositories and Hibernate, @JsonTest the mapper, @RestClientTest a single HTTP client. Everything else is missing and is supplied as a mock or with @Import.\nTechnically, the annotation switches off the general auto-configuration, imports a fixed list of auto-configurations and installs a TypeExcludeFilter that lets only certain kinds of classes through the component scan. The class with @SpringBootApplication remains the starting point, so annotations on it apply to all slices. In Boot 4 each slice lives in its own module with its own package, such as spring-boot-webmvc-test.'],
  ['t', 'What do you check in a @WebMvcTest, and what not?', 'I check the translation between HTTP and Java: is the URL mapped, are path and query parameters converted, does validation reject bad input with 400 and a readable body, does the advice turn exceptions into the right status, do names and formats in the JSON fit, and do the security rules apply? For these the service is a mock that returns a value or throws an exception.\nI do not check business rules there, since they belong into the unit test of the service, and no queries, because there is no database. Nor do I verify that the service was called if the answer already shows it. Such interaction tests break with every refactoring without finding errors. One happy path and several unpleasant cases per endpoint are a good measure.'],
  ['t', 'Which traps does @DataJpaTest have?', 'First, the database: by default an embedded one replaces the configured one, so the test checks H2 and not PostgreSQL. With replace = NONE and a container the check becomes meaningful. Second, the flush: save often does not send an INSERT, so a violated constraint is not noticed until a flush, and at the end everything is rolled back anyway.\nThird, the first-level cache: a findById after save returns the same object from memory. A wrong mapping stays undetected. I therefore write, flush, clear and read, or use persistFlushFind. Fourth, the transaction of the test keeps the session open, so lazy loading works, although it fails later without a transaction. And methods provided by Spring Data itself do not need a test.'],
  ['t', '@WebMvcTest or @SpringBootTest with @AutoConfigureMockMvc: how do you choose?', '@WebMvcTest starts the web layer with mocked services. It is good for many small questions about an endpoint, because every service answer, including rare errors, can be set easily. The start is short, but each class with its own mocks needs its own context, so many of them add up.\n@SpringBootTest with MockMvc runs the request through all real layers to the database. It shows that transaction, mapping and configuration fit together. With one shared configuration the context is started only once for all classes. I use it for the main paths and one or two error cases, and slices for the fine detail of the error format and validation. If the suite is small, one shared full context alone is often the simplest solution.'],
  ['t', 'A slice test fails with “No qualifying bean”. How do you proceed?', 'I read which bean is missing and who needs it. If the class is a service behind the controller, that is intended, and I supply a @MockitoBean. If it is a small helper such as a mapper that should be real, I include it with @Import. If a whole group is missing, I ask whether this test really belongs into a slice or whether a full context is more honest.\nIf something is missing that has nothing to do with the layer, for example an entityManagerFactory in a web test, the main class is under suspicion: @EnableJpaAuditing, @EnableScheduling or an explicit @ComponentScan there applies to every slice. An own @ComponentScan even removes the filter of the slices. I move these annotations to separate @Configuration classes, which slices do not pick up.'],
  ['t', 'Why is it worth testing JSON separately?', 'JSON is the public contract of the application. The names and formats are created by annotations, a naming strategy and the global configuration of the mapper, and all these can be changed by a harmless-looking refactoring: renaming a record component compiles, all Java tests are green, and the mobile app no longer finds its field.\nWith @JsonTest I use exactly the mapper of the application, without starting a web layer. I compare the output with a stored file, and check reading with unknown fields, missing fields and wrong formats. Dates, time zones, money amounts and enums deserve special attention. In code review the change of the file shows immediately what clients will notice. For contracts with other teams, contract tests are the next step.'],
  ['t', 'How do you test a class that calls another service with RestClient?', 'I inject the RestClient.Builder into the class. In a @RestClientTest a MockRestServiceServer is connected to it, which checks the expected request and gives a prepared answer. So I check URL, headers, mapping of the body, and the reaction to 404 and 500, quickly and without a network.\nSince the interception happens within the library, there is no socket. For timeouts, dropped connections, retries and slow answers I use WireMock, a real HTTP server in the test with a random port. Both use my idea of the other side; whether it is still correct is shown by contract tests or by recorded real answers. In integration tests of the whole application I also prefer WireMock to a mock of my own client class, because the client is then covered too.'],
  ['t', 'Do slices always make a test suite faster?', 'No. A single slice starts faster than the entire application, but each different combination of controller and mocks is a key of its own in the context cache. Fifty classes with two seconds each cost more than a single full context with ten seconds that all classes share. The number of starts decides, not the size of an individual start.\nSo I decide per project. In a large application with a slow start, slices with a common base are worthwhile: one web base class with all mocks, one data base class with the container. In a small one I take unit tests plus a shared @SpringBootTest. What I avoid is a free choice per class. The log of the context cache shows whether the plan works.'],
  ['t', 'What role does the first-level cache play in repository tests?', 'The persistence context guarantees that the same row is represented by the same object within a transaction. As a test method runs in one transaction, everything stored stays in this context. findById then returns the object from memory, without SQL. A test that stores and reads compares an object with itself and stays green even if a column is missing or a converter loses data.\nBulk updates by JPQL also bypass the context, so that old values are visible afterwards; in repositories @Modifying(clearAutomatically = true) helps. In tests I call flush and clear between writing and reading. TestEntityManager.persistFlushFind does this in one step. To see whether SQL is really executed, I switch on the SQL log or count the statements.'],
  ['t', 'How do slices deal with Spring Security?', 'If Spring Security is on the class path, @WebMvcTest also loads the security configuration and filters. A SecurityFilterChain bean in a @Configuration class may have to be included with @Import, since ordinary configuration classes are not scanned; otherwise the default of Boot applies, which protects everything. Requests without a user therefore receive 401 or 403.\nWith spring-security-test I set a user with @WithMockUser or the post processors user() and jwt(), and for POST a CSRF token with csrf(). Then I test the rules deliberately: without login, with the wrong role, with the right one. Switching off the filters makes the tests green, but the most sensitive part of the web layer is then no longer covered, so I avoid it.'],
  ['c', 'Which beans are in the slice?', 'Write class `Slice` with `static List<String> load(Map<String, String> kinds, Set<String> slice, Set<String> imports, Set<String> mocks)`. `kinds` maps class names to their kind (`"Controller"`, `"Service"` …). Loaded are all classes whose kind is in `slice`, plus the `imports`; `mocks` **replace** or add beans and appear as `mock:Name`. Sorted by class name. An import that does not exist in `kinds` leads to `IllegalArgumentException`.', `import java.util.*;
class Slice {
  static List<String> load(Map<String, String> kinds, Set<String> slice, Set<String> imports, Set<String> mocks) {
    var out = new ArrayList<String>(imports);
    kinds.forEach((n, k) -> { if (slice.contains(k)) out.add(n); });
    mocks.forEach(m -> out.add("mock:" + m));
    return out;
  }
}`, `var kinds = Map.of("Web", "Controller", "Errors", "Advice", "Books", "Service", "Mapper", "Component");
var web = Set.of("Controller", "Advice");
checkEq(List.of("Errors", "Web"), Slice.load(kinds, web, Set.of(), Set.of()), "only the slice");
checkEq(List.of("mock:Books", "Errors", "Mapper", "Web"), Slice.load(kinds, web, Set.of("Mapper"), Set.of("Books")), "import and mock, sorted by class");
checkEq(List.of("Errors", "mock:Web"), Slice.load(kinds, web, Set.of(), Set.of("Web")), "a mock replaces");
checkEq(List.of("Errors", "Web"), Slice.load(kinds, web, Set.of("Web"), Set.of()), "no duplicates");
checkEq(List.of("Errors", "mock:Mail", "Web"), Slice.load(kinds, web, Set.of(), Set.of("Mail")), "a mock may be new");
String got = "";
try { Slice.load(kinds, web, Set.of("Nope"), Set.of()); } catch (IllegalArgumentException e) { got = "refused"; }
checkEq("refused", got, "unknown import");`, `import java.util.*;
class Slice {
  static List<String> load(Map<String, String> kinds, Set<String> slice, Set<String> imports, Set<String> mocks) {
    var names = new TreeSet<String>(mocks);
    for (String i : imports) {
      if (!kinds.containsKey(i)) throw new IllegalArgumentException("unknown import " + i);
      names.add(i);
    }
    kinds.forEach((n, k) -> { if (slice.contains(k)) names.add(n); });
    return names.stream().map(n -> mocks.contains(n) ? "mock:" + n : n).toList();
  }
}`],
  ['c', 'A tiny persistence context', 'Write class `Session` on a table `Map<Integer, String>`: `void save(int id, String value)` only remembers the change, `String find(int id)` returns the remembered or already read value, otherwise the one from the table (which it then remembers), `void flush()` writes the changes, `void clear()` forgets everything, **including unflushed changes**, `int writes()` counts the rows written. A flush without changes writes nothing.', `import java.util.*;
class Session {
  private final Map<Integer, String> table, seen = new HashMap<>(); private int writes;
  Session(Map<Integer, String> table) { this.table = table; }
  void save(int id, String v) { table.put(id, v); writes++; }
  String find(int id) { return seen.computeIfAbsent(id, table::get); }
  void flush() { }
  void clear() { }
  int writes() { return writes; }
}`, `var table = new HashMap<Integer, String>(Map.of(1, "one"));
var s = new Session(table);
s.save(2, "two");
checkEq(null, table.get(2), "not written yet");
checkEq("two", s.find(2), "visible in the session");
s.flush(); s.flush();
checkEq("two", table.get(2), "flushed");
checkEq(1, s.writes(), "only once");
checkEq("one", s.find(1), "read");
table.put(1, "changed");
checkEq("one", s.find(1), "first-level cache");
s.clear();
checkEq("changed", s.find(1), "after clear from the table");
s.save(3, "x"); s.clear(); s.flush();
checkEq(null, table.get(3), "clear drops unflushed changes");
s.save(4, "a"); s.save(4, "b"); s.flush();
checkEq(2, s.writes(), "last state, one row");
checkEq("b", table.get(4), "last value");`, `import java.util.*;
class Session {
  private final Map<Integer, String> table, seen = new HashMap<>(); private final Set<Integer> dirty = new LinkedHashSet<>(); private int writes;
  Session(Map<Integer, String> table) { this.table = table; }
  void save(int id, String v) { seen.put(id, v); dirty.add(id); }
  String find(int id) { return seen.computeIfAbsent(id, table::get); }
  void flush() {
    for (int id : dirty) { table.put(id, seen.get(id)); writes++; }
    dirty.clear();
  }
  void clear() { seen.clear(); dirty.clear(); }
  int writes() { return writes; }
}`],
  ['c', 'A mock server with expectations', 'Write class `MockServer` with `MockServer expect(String request, String answer)`, `String call(String request)` and `void verify()`. The expectations apply **in order and once each**. An unexpected request leads to an `AssertionError` with `unexpected: <request>`. `verify` throws an `AssertionError` with `missing: [..]` if expectations remain open.', `import java.util.*;
class MockServer {
  private final Map<String, String> answers = new HashMap<>();
  MockServer expect(String request, String answer) { answers.put(request, answer); return this; }
  String call(String request) { return answers.get(request); }
  void verify() { }
}`, `var s = new MockServer().expect("GET /a", "1").expect("GET /a", "2").expect("GET /b", "3");
checkEq("1", s.call("GET /a"), "first");
checkEq("2", s.call("GET /a"), "same request, second answer");
String got = "";
try { s.verify(); } catch (AssertionError e) { got = e.getMessage(); }
checkEq("missing: [GET /b]", got, "open expectation");
got = "";
try { s.call("GET /x"); } catch (AssertionError e) { got = e.getMessage(); }
checkEq("unexpected: GET /x", got, "unexpected");
checkEq("3", s.call("GET /b"), "still open after a wrong call");
s.verify();
got = "";
try { s.call("GET /b"); } catch (AssertionError e) { got = e.getMessage(); }
checkEq("unexpected: GET /b", got, "used up");
var t = new MockServer().expect("1", "a").expect("2", "b");
got = "";
try { t.call("2"); } catch (AssertionError e) { got = e.getMessage(); }
checkEq("unexpected: 2", got, "wrong order");`, `import java.util.*;
class MockServer {
  private record Expectation(String request, String answer) { }
  private final Deque<Expectation> open = new ArrayDeque<>();
  MockServer expect(String request, String answer) { open.add(new Expectation(request, answer)); return this; }
  String call(String request) {
    var next = open.peek();
    if (next == null || !next.request().equals(request)) throw new AssertionError("unexpected: " + request);
    return open.remove().answer();
  }
  void verify() {
    if (!open.isEmpty()) throw new AssertionError("missing: " + open.stream().map(Expectation::request).toList());
  }
}`],
],
'mockmvc-clients': [
  ['m', 'What does `MockMvc` do with a request?', ['It sends it to Tomcat', 'It hands it to the DispatcherServlet in the same thread', 'It calls the controller method by reflection only', 'It records it for later'], 1, 'Mapping, conversion, validation and advice are real, the socket is missing.'],
  ['m', 'What does `standaloneSetup(new BookController())` **not** contain automatically?', ['The controller', 'The URL mapping', 'JSON conversion', 'Your @ControllerAdvice'], 3, 'Register it with setControllerAdvice.'],
  ['m', 'What happens in classic MockMvc if an exception is not handled by any advice?', ['A ServletException comes out of perform', 'Status 500 with a JSON body', 'Status 404', 'Nothing'], 0, 'There is no server that could turn it into a 500.'],
  ['m', 'What prints the request and answer to the console?', ['`andReturn()`', '`log()` in the controller', '`andDo(print())`', '`andExpect(print())`'], 2, 'The first step when a test is red for no visible reason.'],
  ['m', 'What is the advantage of `MockMvcTester`?', ['It starts a server', 'AssertJ style, without checked exceptions', 'It needs no controller', 'It is asynchronous'], 1, 'It has been available since Spring 6.2 and uses MockMvc internally.'],
  ['m', 'Which client came with Spring 7 and works with a mock and with a server?', ['TestRestTemplate', 'WebTestClient', 'MockMvcTester', 'RestTestClient'], 3, 'It needs no WebFlux, unlike WebTestClient.'],
  ['m', 'How do you connect `RestTestClient` to a running server?', ['`bindToServer()` with a baseUrl', '`bindTo(mvc)`', '`bindToController(…)`', '`connect()`'], 0, 'In a Boot test @AutoConfigureRestTestClient does this.'],
  ['m', 'Which part is only covered by a real server?', ['Validation with @Valid', 'JSON conversion', 'The JSON of the default error page `/error`', 'An @ExceptionHandler'], 2, 'The forward to /error is done by the container.'],
  ['m', 'A `RANDOM_PORT` test stores data in its `@Transactional` method, and the endpoint answers 404. Why?', ['The port is wrong', 'The server does not see the uncommitted rows', 'H2 is too slow', 'The JSON is broken'], 1, 'The request runs in another transaction.'],
  ['m', 'Does `@WithMockUser` work against a real port?', ['Yes, always', 'Only with HTTPS', 'Only for GET', 'No, the user is bound to the thread of the test'], 3, 'There you need real credentials or a token.'],
  ['m', 'A POST in a MockMvc test receives 403 although the user has the right role. Probable cause?', ['The CSRF token is missing', 'The body is empty', 'The port is occupied', 'Jackson is missing'], 0, 'Add .with(csrf()).'],
  ['m', 'What does a lenient JSON comparison allow?', ['Missing fields', 'Other values', 'Additional fields in the answer', 'Another type'], 2, 'Everything expected must be present with the right value.'],
  ['m', 'Why is `expectBody(Book.class)` weak protection for a public interface?', ['It is slow', 'If a field is renamed, both sides change and the test stays green', 'It checks only the status', 'Records are not supported'], 1, 'Compare with literal JSON.'],
  ['m', 'Which comparison notices that a `passwordHash` suddenly appears in the answer?', ['A path check of the name', 'The lenient one', 'Deserialising into a record', 'The strict one'], 3, 'It reports every additional field.'],
  ['m', 'A controller returns `CompletableFuture`. What do you need with classic `perform`?', ['A second call with asyncDispatch', 'A longer timeout', 'A real server', 'Nothing'], 0, 'The first pass only reports that async processing has started.'],
  ['m', 'What does `jsonPath("$.tags.length()")` return?', ['The length of the text', 'The number of all fields', 'The number of elements in tags', 'An error'], 2, 'length() is a function of JsonPath.'],
  ['m', 'What is the drawback of `addFilters = false` in a web test?', ['The test becomes slower', 'The security rules are no longer tested', 'The JSON changes', 'It no longer compiles'], 1, 'Green, but the locks are not checked by anybody.'],
  ['m', 'Which test for protected endpoints is most often forgotten?', ['The one with admin rights', 'The one with GET', 'The one without a body', 'Access to an object of another user'], 3, 'Broken object level authorisation is among the most common API gaps.'],
  ['m', 'What corresponds most closely to FastAPI’s `TestClient(app)`?', ['MockMvc', 'A Tomcat on a random port', 'curl', 'Gatling'], 0, 'Both call the application within the process.'],
  ['m', 'You want to check a limit for the size of a request. What do you take?', ['standaloneSetup', '`@WebMvcTest`', '`RANDOM_PORT` with a real client', '`@JsonTest`'], 2, 'Such limits are enforced by the server.'],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController class Api { @GetMapping("/n/{id}") String one(@PathVariable int id) { return "n" + id; } }
public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new Api()).build();
    for (String url : new String[] {"/n/7", "/n/x", "/m/7"})
      System.out.print(mvc.perform(get(url)).andReturn().getResponse().getStatus() + " ");
    System.out.println(mvc.perform(post("/n/7")).andReturn().getResponse().getStatus());
  }
}`, ['200 404 404 404', '200 400 404 405', '200 500 404 405', '200 400 400 404'], 1, 'Conversion fails: 400, no mapping: 404, wrong method: 405.', {lib: 'Spring Boot 4.2 (Spring MVC) + JUnit 6 + JsonPath'}],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController class Api { @GetMapping("/a") String a() { throw new IllegalStateException("bug"); } }
public class Main {
  public static void main(String[] args) {
    var mvc = MockMvcBuilders.standaloneSetup(new Api()).build();
    try { System.out.println(mvc.perform(get("/a")).andReturn().getResponse().getStatus()); }
    catch (Exception e) { System.out.println(e.getClass().getSimpleName() + " " + e.getCause().getMessage()); }
  }
}`, ['500', 'IllegalStateException bug', '200', 'ServletException bug'], 3, 'perform throws; the original exception is the cause.', {lib: 'Spring Boot 4.2 (Spring MVC) + JUnit 6 + JsonPath'}],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController class Api { @GetMapping("/a") String a() { throw new IllegalStateException("bug"); } }
@RestControllerAdvice class Errors { @ExceptionHandler ResponseEntity<String> on(IllegalStateException e) { return ResponseEntity.status(409).body(e.getMessage()); } }
public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new Api()).setControllerAdvice(new Errors()).build();
    var r = mvc.perform(get("/a")).andReturn().getResponse();
    System.out.println(r.getStatus() + " " + r.getContentAsString());
  }
}`, ['409 bug', '500 bug', '409', 'a ServletException'], 0, 'With the advice registered, the exception becomes an answer.', {lib: 'Spring Boot 4.2 (Spring MVC) + JUnit 6 + JsonPath'}],
  ['o', `import java.util.concurrent.CompletableFuture;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController class Api { @GetMapping("/a") CompletableFuture<String> a() { return CompletableFuture.supplyAsync(() -> "done"); } }
public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new Api()).build();
    var first = mvc.perform(get("/a")).andReturn();
    first.getAsyncResult();
    System.out.print("[" + first.getResponse().getContentAsString() + "] ");
    System.out.println("[" + mvc.perform(asyncDispatch(first)).andReturn().getResponse().getContentAsString() + "]");
  }
}`, ['[done] [done]', '[done] []', '[] [done]', '[] []'], 2, 'Only the second pass writes the result into the answer.', {lib: 'Spring Boot 4.2 (Spring MVC) + JUnit 6 + JsonPath'}],
  ['o', `import java.util.concurrent.CompletableFuture;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.web.bind.annotation.*;

@RestController class Api {
  @GetMapping("/a") CompletableFuture<String> a() { return CompletableFuture.supplyAsync(() -> "done"); }
}
public class Main {
  public static void main(String[] args) throws Exception {
    var client = RestTestClient.bindToController(new Api()).build();
    System.out.print(client.get().uri("/a").exchange().returnResult(String.class).getResponseBody() + " ");
    System.out.println(MockMvcTester.of(new Api()).get().uri("/a").exchange().getResponse().getContentAsString());
  }
}`, ['done done', 'null done', 'done null', 'null null'], 1, 'MockMvcTester waits and dispatches again; RestTestClient on the mock sees only the first pass.', {lib: 'Spring Boot 4.2 (Spring MVC) + JUnit 6 + JsonPath'}],
  ['o', `import com.jayway.jsonpath.JsonPath;

public class Main {
  public static void main(String[] args) {
    String json = "{\\"items\\":[{\\"sku\\":\\"a\\",\\"n\\":2},{\\"sku\\":\\"b\\",\\"n\\":5}]}";
    Object count = JsonPath.read(json, "$.items.length()");
    Object skus = JsonPath.read(json, "$.items[*].sku");
    Object big = JsonPath.read(json, "$.items[?(@.n > 3)].sku");
    System.out.println(count + " " + skus + " " + big);
  }
}`, ['2 ["a","b"] b', '2 a ["b"]', '1 ["a","b"] ["b"]', '2 ["a","b"] ["b"]'], 3, 'A filter always returns a list, even with one match.', {lib: 'JsonPath 3'}],
  ['o', `import org.skyscreamer.jsonassert.*;

public class Main {
  static String check(String want, String got, boolean strict) throws Exception {
    try { JSONAssert.assertEquals(want, got, strict); return "ok"; } catch (AssertionError e) { return "different"; }
  }
  public static void main(String[] args) throws Exception {
    String got = "{\\"b\\":2,\\"a\\":1,\\"c\\":3}";
    System.out.println(check("{\\"a\\":1,\\"b\\":2}", got, false) + " " + check("{\\"a\\":1,\\"b\\":2}", got, true) + " " + check("{\\"a\\":1,\\"b\\":2,\\"c\\":3}", got, true));
  }
}`, ['ok different ok', 'different different ok', 'ok ok ok', 'ok different different'], 0, 'Lenient allows extra fields; the order of the fields never matters.', {lib: 'JsonPath 3'}],
  ['o', `var got = Map.of("id", 1, "title", "Dune", "hash", "x9");
var want = Map.of("id", 1, "title", "Dune");
var extra = new TreeSet<>(got.keySet());
extra.removeAll(want.keySet());
System.out.println(got.entrySet().containsAll(want.entrySet()) + " " + extra);`, ['false [hash]', 'true []', 'true [hash]', 'false []'], 2, 'A lenient test is green although a field leaks; a strict one reports hash.'],
  ['o', `var user = new ThreadLocal<String>();
user.set("anna");
java.util.concurrent.Callable<String> controller = () -> "user " + user.get();
System.out.print(controller.call() + ", ");
var t = new Thread(() -> { try { System.out.println(controller.call()); } catch (Exception e) { } });
t.start(); t.join();`, ['user anna, user anna', 'user anna, user null', 'user null, user null', 'user null, user anna'], 1, 'Like @WithMockUser: visible with MockMvc, not on the thread of a server.'],
  ['o', `Function<Integer, String> controller = id -> { if (id == 0) throw new IllegalStateException("bug"); return "200"; };
Function<Integer, String> server = id -> { try { return controller.apply(id); } catch (RuntimeException e) { return "500 /error"; } };
System.out.print(server.apply(1) + " | " + server.apply(0) + " | ");
try { System.out.println(controller.apply(0)); } catch (IllegalStateException e) { System.out.println("exception " + e.getMessage()); }`, ['200 | exception bug | 500 /error', '200 | 500 /error | 500 /error', '200 | 200 | exception bug', '200 | 500 /error | exception bug'], 3, 'The server turns the exception into a page, the direct call lets it through.'],
  ['o', `var checks = new LinkedHashMap<String, Boolean>();
checks.put("status", true); checks.put("title", false); checks.put("tags", false);
String first = checks.entrySet().stream().filter(e -> !e.getValue()).findFirst().map(Map.Entry::getKey).orElse("-");
var all = checks.entrySet().stream().filter(e -> !e.getValue()).map(Map.Entry::getKey).toList();
System.out.println(first + " " + all);`, ['title [title, tags]', 'status [title, tags]', 'title [title]', 'tags [title, tags]'], 0, 'andExpect stops at the first error, andExpectAll reports all of them.'],
  ['o', `String json = "$.items[0].price.cents";
System.out.println(Arrays.toString(json.substring(2).split("\\\\.")));`, ['[$, items[0], price, cents]', '[items, 0, price, cents]', '[items[0], price, cents]', '[items[0].price.cents]'], 2, 'split needs a regular expression; the escaped point separates the levels.'],
  ['t', 'What is MockMvc, what does it cover and what not?', 'MockMvc hands a simulated request directly to the DispatcherServlet, in the thread of the test and without a socket. Everything that Spring MVC does is real: mapping, conversion, validation, interceptors, exception handling, message converters and, in a Boot test, also the filters including Spring Security.\nWhat the server does is not covered: the forward to the error page, compression, size limits, timeouts, connections, TLS and HTTP/2. An exception that nobody handles therefore appears as a ServletException instead of a 500. In return the tests are quick, provide the complete stack trace, and a transaction of the test includes the controller. Most web tests can be written this way; for the rest I use a few with a real port.'],
  ['t', 'Compare MockMvc, MockMvcTester, RestTestClient, WebTestClient and TestRestTemplate.', 'MockMvc is the original with perform and andExpect, without a server and with checked exceptions. MockMvcTester has existed since Spring 6.2, uses the same machine and offers AssertJ assertions, which are easier to find and read. RestTestClient came with Spring 7; it resembles RestClient and can be bound to a controller, a context, a MockMvc or a real server.\nWebTestClient offers the same idea earlier, but comes from WebFlux and needs its classes; it remains right for reactive applications and streams. TestRestTemplate only works against a real server and has no expectations of its own. For new Spring MVC projects I take RestTestClient or MockMvcTester and leave existing MockMvc tests untouched, because rewriting brings no additional safety.'],
  ['t', 'When do you need a test with RANDOM_PORT?', 'When the server is part of the question. Examples are the JSON of the error page, limits for headers and bodies, compression, timeouts, WebSockets, server-sent events, filters or servlets registered with the container, and a management port. Also for a small smoke test that shows that the application answers over real HTTP.\nI keep in mind that the request runs on another thread. The transaction of the test does not include it, so data must be committed and cleaned up explicitly, and @WithMockUser has no effect; I need a real token or basic credentials. Because the start is more expensive, all these tests share one configuration. Everything that concerns only controllers I leave to the mock.'],
  ['t', 'How do you test the error handling of a REST API?', 'First I test my advice with MockMvc: the mocked service throws the exception, and I expect status, content type application/problem+json, title and detail. Then come the errors raised by Spring itself: unreadable JSON, missing required fields, a text instead of a number, wrong method, wrong content type. For validation I check that the field name is given.\nThen a deliberately unexpected exception: the answer must not contain a stack trace, a class name or an SQL text. Without a fallback handler this case ends at /error, which only a real server reaches, so I write one test with RANDOM_PORT for it. Finally I check that all errors have the same format, since clients want to write only one treatment.'],
  ['t', 'How do you write security tests for endpoints?', 'With spring-security-test I set a user for the request, either with @WithMockUser on the method or with post processors such as user() and jwt(). For changing requests I add csrf() if this protection is active. For each protected endpoint I write a small table: no login gives 401, wrong role gives 403, right role gives success.\nIn addition there is a test with a second user who requests the object of the first. It must give 403 or 404; this gap is not found by role rules and is among the most frequent in practice. I do not switch the filters off. And I like a general test that goes through all mapped URLs and proves that only the listed ones are reachable without login; it then also protects endpoints that someone adds later.'],
  ['t', 'How do you check JSON answers, and what are the drawbacks of each way?', 'Paths look at individual values; that is precise, but many of them become unreadable and nobody notices additional fields. A lenient comparison with a literal document shows the entire expected form and allows new fields, which suits compatible extensions. A strict comparison also notices additional fields and is right where nothing may leak, but it breaks with every extension.\nDeserialising into a class is comfortable for further steps in the test, but weak as a check: if the record is renamed, both sides change. For public interfaces I therefore use literal JSON, often from a file, and object comparison only internally. In all cases I leave out fields that change, such as times or ids, or check only their format.'],
  ['t', 'Why does a @Transactional test with MockMvc roll back and with a real port not?', 'Spring binds a transaction to the current thread: connection and session are in thread-local variables. With MockMvc the controller is called on the thread of the test, so @Transactional in the service joins the transaction of the test. At the end everything is rolled back, and the test sees the changes in between.\nWith a real port, a Tomcat thread processes the request. It finds no transaction, starts its own and commits it. Rows of the test that are not committed are invisible to it, and what it has written remains after the test. So in such tests I do without the annotation, prepare the data with committed statements or through the API, and delete them before each test, for example with an SQL script.'],
  ['t', 'How do you test asynchronous endpoints and streams?', 'If the method returns a CompletableFuture or Callable, MVC processes the request in two passes. With classic MockMvc the first one only confirms that asynchronous processing has started; I wait for the result and carry out the second with asyncDispatch. MockMvcTester does this automatically, so with it the test looks like any other; RestTestClient bound to the mock does not and shows an empty body.\nFor server-sent events I start the server on a random port and use WebTestClient or an HTTP client that reads line by line. I check the first events, then close the connection, and also check that the application notices the end and releases its resources. Infinite streams need a time limit in the test, otherwise the build hangs in the event of an error.'],
  ['t', 'What is the difference between standaloneSetup and a context for MockMvc?', 'With standaloneSetup I create the controller myself, pass mocks to the constructor, and MockMvc builds a minimal MVC configuration around it. This starts in milliseconds and needs no Spring context. But it knows nothing of the application: my advice, converters, validators, interceptors and filters must be registered individually, and the test may use a configuration that does not exist in production.\nWith @WebMvcTest or webAppContextSetup the configuration comes from the context, so JSON settings, advice and security are the real ones. That costs a start, but it is reused by the context cache. I use standaloneSetup for small demonstrations or libraries, and the slice in applications, since the errors are usually in the configuration.'],
  ['t', 'A MockMvc test is red, but the endpoint works in the browser. How do you search?', 'I first look at the whole exchange with andDo(print()): which handler was found, which exception was resolved, what is the body? With 404 the controller may not be loaded in the slice or the context path may be wrong; MockMvc needs the path without it. With 403 a CSRF token or a user is missing; with 401 there is no login at all.\nWith 415 or 406 the headers are missing that the browser sends automatically. With 400 I look at the resolved exception, often a missing field in the test JSON. An empty body suggests an asynchronous return type or a mock without stubbing, which returns null. And vice versa: if the test is green but the browser shows an error, the cause usually lies in something that only the server does.'],
  ['c', 'Routing like MockMvc', 'Write class `Router` with `void get(String pattern, Function<Map<String, String>, String> handler)` and `String perform(String method, String path)`. Patterns contain variables: `/books/{id}`. Result: `"200 <text>"`; `"404"` without a matching pattern; `"405"` if the path matches but the method is not `GET`; `"400 <message>"` if the handler throws `IllegalArgumentException`. Other exceptions come out unchanged. The first registered match wins.', `import java.util.*;
import java.util.function.Function;
class Router {
  private final Map<String, Function<Map<String, String>, String>> routes = new HashMap<>();
  void get(String pattern, Function<Map<String, String>, String> h) { routes.put(pattern, h); }
  String perform(String method, String path) {
    var h = routes.get(path);
    return h == null ? "404" : "200 " + h.apply(Map.of());
  }
}`, `var r = new Router();
r.get("/books/new", v -> "form");
r.get("/books/{id}", v -> "book " + Integer.parseInt(v.get("id")));
r.get("/books/{id}/tags/{tag}", v -> v.get("id") + v.get("tag"));
r.get("/crash", v -> { throw new IllegalStateException("bug"); });
checkEq("200 book 7", r.perform("GET", "/books/7"), "variable");
checkEq("200 form", r.perform("GET", "/books/new"), "first match wins");
checkEq("200 7sf", r.perform("GET", "/books/7/tags/sf"), "two variables");
checkEq("404", r.perform("GET", "/books"), "too short");
checkEq("404", r.perform("POST", "/nothing"), "unknown path before method");
checkEq("405", r.perform("POST", "/books/7"), "wrong method");
check(r.perform("GET", "/books/x").startsWith("400 "), "bad number");
String got = "";
try { r.perform("GET", "/crash"); } catch (IllegalStateException e) { got = e.getMessage(); }
checkEq("bug", got, "exception comes out");`, `import java.util.*;
import java.util.function.Function;
class Router {
  private record Route(String[] parts, Function<Map<String, String>, String> handler) { }
  private final List<Route> routes = new ArrayList<>();
  void get(String pattern, Function<Map<String, String>, String> h) { routes.add(new Route(pattern.split("/"), h)); }
  String perform(String method, String path) {
    String[] p = path.split("/");
    for (Route r : routes) {
      var vars = match(r.parts(), p);
      if (vars == null) continue;
      if (!method.equals("GET")) return "405";
      try { return "200 " + r.handler().apply(vars); }
      catch (IllegalArgumentException e) { return "400 " + e.getMessage(); }
    }
    return "404";
  }
  private static Map<String, String> match(String[] pattern, String[] path) {
    if (pattern.length != path.length) return null;
    var vars = new HashMap<String, String>();
    for (int i = 0; i < path.length; i++)
      if (pattern[i].startsWith("{")) vars.put(pattern[i].substring(1, pattern[i].length() - 1), path[i]);
      else if (!pattern[i].equals(path[i])) return null;
    return vars;
  }
}`],
  ['c', 'Strict comparison', 'Write class `Json` with `static List<String> diff(Object want, Object got, boolean strict)` for nested `Map`, `List` and simple values. Messages with the path: `$.a missing`, `$.b extra` (only if `strict`), `$.c[1] 5 != 6`, `$.d size 2 != 3` for lists of different lengths (then no further comparison of this list). For each map: first the expected keys in alphabetical order, then the extra ones in alphabetical order.', `import java.util.*;
class Json {
  static List<String> diff(Object want, Object got, boolean strict) {
    return want.equals(got) ? List.of() : List.of("$ " + want + " != " + got);
  }
}`, `checkEq(List.of(), Json.diff(Map.of("a", 1), Map.of("a", 1, "b", 2), false), "lenient");
checkEq(List.of("$.b extra"), Json.diff(Map.of("a", 1), Map.of("a", 1, "b", 2), true), "strict");
checkEq(List.of("$.a missing", "$.z 1 != 2"), Json.diff(Map.of("z", 1, "a", 1), Map.of("z", 2), false), "order and values");
checkEq(List.of("$.c[1] 5 != 6"), Json.diff(Map.of("c", List.of(1, 5)), Map.of("c", List.of(1, 6)), true), "list element");
checkEq(List.of("$.d size 2 != 3"), Json.diff(Map.of("d", List.of(1, 2)), Map.of("d", List.of(9, 9, 9)), true), "length");
checkEq(List.of("$.p.q[0].r extra"), Json.diff(Map.of("p", Map.of("q", List.of(Map.of("s", 1)))), Map.of("p", Map.of("q", List.of(Map.of("s", 1, "r", 2)))), true), "nested");
checkEq(List.of("$ 1 != x"), Json.diff(1, "x", true), "root");`, `import java.util.*;
class Json {
  static List<String> diff(Object want, Object got, boolean strict) {
    var out = new ArrayList<String>();
    walk(want, got, strict, "$", out);
    return out;
  }
  private static void walk(Object want, Object got, boolean strict, String at, List<String> out) {
    if (want instanceof Map<?, ?> w && got instanceof Map<?, ?> g) {
      for (Object k : new TreeSet<Object>(w.keySet()))
        if (g.containsKey(k)) walk(w.get(k), g.get(k), strict, at + "." + k, out);
        else out.add(at + "." + k + " missing");
      if (strict) for (Object k : new TreeSet<Object>(g.keySet())) if (!w.containsKey(k)) out.add(at + "." + k + " extra");
    } else if (want instanceof List<?> w && got instanceof List<?> g) {
      if (w.size() != g.size()) { out.add(at + " size " + w.size() + " != " + g.size()); return; }
      for (int i = 0; i < w.size(); i++) walk(w.get(i), g.get(i), strict, at + "[" + i + "]", out);
    } else if (!Objects.equals(want, got)) out.add(at + " " + want + " != " + got);
  }
}`],
  ['c', 'Expectations with a complete report', 'Write class `Expect` for an answer: `Expect(int status, Map<String, String> headers)`, methods `Expect status(int s)`, `Expect header(String name, String value)` and `void verify()`. The expectations are only **collected**; `verify` throws an `AssertionError` whose message contains **all** deviations, separated by `; `: `status 404 != 200`, `Location missing`, `Location /a != /b` (actual value first). Header names are case-insensitive. Without a deviation nothing happens.', `import java.util.*;
class Expect {
  private final int status; private final Map<String, String> headers;
  Expect(int status, Map<String, String> headers) { this.status = status; this.headers = headers; }
  Expect status(int s) { if (s != status) throw new AssertionError("status " + status + " != " + s); return this; }
  Expect header(String name, String value) { if (!value.equals(headers.get(name))) throw new AssertionError(name + " missing"); return this; }
  void verify() { }
}`, `new Expect(200, Map.of("content-type", "text/plain")).status(200).header("Content-Type", "text/plain").verify();
String got = "";
var e = new Expect(404, Map.of("location", "/a")).status(200).header("Location", "/b").header("ETag", "1");
try { e.verify(); } catch (AssertionError x) { got = x.getMessage(); }
checkEq("status 404 != 200; Location /a != /b; ETag missing", got, "all deviations");
got = "";
try { new Expect(500, Map.of()).status(200).verify(); } catch (AssertionError x) { got = x.getMessage(); }
checkEq("status 500 != 200", got, "one deviation");
got = "none";
try { new Expect(500, Map.of()).verify(); } catch (AssertionError x) { got = x.getMessage(); }
checkEq("none", got, "nothing expected");`, `import java.util.*;
class Expect {
  private final int status; private final Map<String, String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
  private final List<String> wrong = new ArrayList<>();
  Expect(int status, Map<String, String> headers) { this.status = status; this.headers.putAll(headers); }
  Expect status(int s) { if (s != status) wrong.add("status " + status + " != " + s); return this; }
  Expect header(String name, String value) {
    String actual = headers.get(name);
    if (actual == null) wrong.add(name + " missing");
    else if (!actual.equals(value)) wrong.add(name + " " + actual + " != " + value);
    return this;
  }
  void verify() { if (!wrong.isEmpty()) throw new AssertionError(String.join("; ", wrong)); }
}`],
],
'testcontainers': [
  ['m', 'What is the main reason for Testcontainers instead of H2?', ['It is always faster', 'The tests use the same database as production', 'It needs no Docker', 'H2 costs money'], 1, 'Same SQL, same locks, same error codes.'],
  ['m', 'What does H2 with `MODE=PostgreSQL` guarantee?', ['The same behaviour as PostgreSQL', 'The same query plans', 'The same locks', 'Only some spellings and data types'], 3, 'Upsert with ON CONFLICT DO UPDATE is still refused, for example.'],
  ['m', 'On which host port is a PostgreSQL container reachable?', ['On a random free port', 'Always 5432', 'On 8080', 'On none'], 0, 'Ask for it with getJdbcUrl() or getMappedPort(5432).'],
  ['m', 'What does the companion container Ryuk do?', ['It creates the schema', 'It balances the load', 'It removes the containers when the JVM ends', 'It stores the logs'], 2, 'Even after a crash nothing is left behind.'],
  ['m', 'What does `@ServiceConnection` replace?', ['The Docker installation', 'Setting URL, user and password by hand', 'The JDBC driver', 'The migrations'], 1, 'Boot creates connection details from the container.'],
  ['m', 'Why does a `GenericContainer` need `@ServiceConnection(name = "redis")`?', ['For the log', 'Because Redis has no port', 'For the name on the network', 'The type does not reveal which service is inside'], 3, 'With PostgreSQLContainer the type is enough.'],
  ['m', 'What does an instance field (not static) with `@Container` mean?', ['A new container for each test method', 'One container per class', 'One container per build', 'The container is never started'], 0, 'With twenty methods that quickly costs a minute.'],
  ['m', 'A base class with static `@Container`: from the second class on “connection refused”. Why?', ['Docker is overloaded', 'The image is missing', 'The cached context knows the port of the stopped container', 'The password has changed'], 2, 'Container and context must have the same lifetime.'],
  ['m', 'Which solution gives container and context the same lifetime?', ['A Thread.sleep', 'The container as a bean', 'A fixed port', '@DirtiesContext on each method'], 1, 'It is started and stopped with the context.'],
  ['m', 'What does the singleton pattern for containers look like?', ['@Container on an instance field', 'A new container in @BeforeEach', 'withReuse(true) on the build server', 'A static field started in a static block, never stopped'], 3, 'Ryuk clears up at the end of the JVM.'],
  ['m', 'What is the default wait strategy of a `GenericContainer`?', ['Wait for the exposed port', 'Wait for a log line', 'Wait ten seconds', 'None'], 0, 'For databases that is often too early.'],
  ['m', 'Why does the wait strategy for PostgreSQL look for the log line **twice**?', ['Because of the time zone', 'By mistake', 'The server starts briefly for the set-up and then again', 'There are two databases'], 2, 'After the first message the server stops once more.'],
  ['m', 'What is `@DynamicPropertySource` for?', ['Starting containers', 'Registering values such as the URL, known only after the start', 'Reading a file', 'Changing the port'], 1, 'Needed where no service connection exists.'],
  ['m', 'Where does the switch `testcontainers.reuse.enable=true` belong?', ['In application.properties', 'In the Dockerfile', 'In the pom.xml', 'In the file .testcontainers.properties of your home directory'], 3, 'So it applies only to your own machine.'],
  ['m', 'Why should you not use `postgres:latest`?', ['The build can break without any change to the code', 'It is slower', 'It does not exist', 'It needs a licence'], 0, 'Pin the version that runs in production.'],
  ['m', 'Two containers must talk with each other. Which address do they use?', ['localhost and the published port', 'The IP address of the router', 'The network alias and the internal port', 'The address of Ryuk'], 2, 'Published ports are only for access from the host.'],
  ['m', 'What does `replace = NONE` in a `@DataJpaTest` do?', ['It deletes the container', 'It prevents the switch to an embedded database', 'It switches off the rollback', 'It switches off the migrations'], 1, 'Then the configured data source is used.'],
  ['m', 'Which clean-up fits tests over real HTTP best?', ['@Transactional on the test', 'None', 'A new container per method', 'TRUNCATE before each test'], 3, 'The server commits in its own transaction, so a rollback does not help.'],
  ['m', 'For which dependency is WireMock better than a container?', ['The HTTP service of another team', 'PostgreSQL', 'Kafka', 'Redis'], 0, 'You cannot start the whole world of the other team.'],
  ['m', 'What does `SpringApplication.from(App::main).with(Containers.class)` offer?', ['A production build', 'A load test', 'Starting the application locally with its containers', 'A Docker image'], 2, 'Placed in src/test; started with spring-boot:test-run or bootTestRun.'],
  ['o', `import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var jdbc = new JdbcTemplate(new DriverManagerDataSource("jdbc:h2:mem:a;DB_CLOSE_DELAY=-1;MODE=PostgreSQL"));
    jdbc.execute("CREATE TABLE stock(sku VARCHAR(9) PRIMARY KEY, n INT)");
    jdbc.update("INSERT INTO stock VALUES ('a', 1)");
    try {
      jdbc.update("INSERT INTO stock VALUES ('a', 1) ON CONFLICT (sku) DO UPDATE SET n = stock.n + 1");
      System.out.println("n = " + jdbc.queryForObject("SELECT n FROM stock", Integer.class));
    } catch (RuntimeException e) { System.out.println("refused"); }
  }
}`, ['n = 1', 'n = 2', 'refused', 'nothing'], 2, 'PostgreSQL would answer n = 2; the H2 mode does not know this statement.', {lib: 'Spring Framework 7.1 + JDBC'}],
  ['o', `import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  static int rows(String url) {
    var jdbc = new JdbcTemplate(new DriverManagerDataSource(url));
    jdbc.execute("CREATE TABLE IF NOT EXISTS t(id INT)");
    jdbc.update("INSERT INTO t VALUES (1)");
    return jdbc.queryForObject("SELECT COUNT(*) FROM t", Integer.class);
  }
  public static void main(String[] args) {
    String url = "jdbc:h2:mem:shared;DB_CLOSE_DELAY=-1";
    System.out.println(rows(url) + " " + rows(url) + " " + rows("jdbc:h2:mem:other;DB_CLOSE_DELAY=-1"));
  }
}`, ['1 1 1', '1 2 1', '1 2 3', '2 2 1'], 1, 'A shared database keeps the rows of the previous test; that is why you clean up.', {lib: 'Spring Framework 7.1 + JDBC'}],
  ['o', `import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var jdbc = new JdbcTemplate(new DriverManagerDataSource("jdbc:h2:mem:b;DB_CLOSE_DELAY=-1"));
    jdbc.execute("CREATE TABLE t(id INT GENERATED ALWAYS AS IDENTITY, s VARCHAR(5))");
    String max = "SELECT MAX(id) FROM t", add = "INSERT INTO t(s) VALUES ('x')";
    jdbc.update(add); jdbc.update(add);
    jdbc.execute("DELETE FROM t"); jdbc.update(add);
    System.out.print(jdbc.queryForObject(max, Integer.class) + " ");
    jdbc.execute("TRUNCATE TABLE t RESTART IDENTITY"); jdbc.update(add);
    System.out.println(jdbc.queryForObject(max, Integer.class));
  }
}`, ['1 1', '3 4', '1 2', '3 1'], 3, 'DELETE keeps the counter, RESTART IDENTITY begins again with 1.', {lib: 'Spring Framework 7.1 + JDBC'}],
  ['o', `int[] port = {0};
Supplier<String> late = () -> "localhost:" + port[0];
String early = "localhost:" + port[0];
port[0] = 49153;                                   // the container has started
System.out.println(early + " " + late.get());`, ['localhost:0 localhost:49153', 'localhost:49153 localhost:49153', 'localhost:0 localhost:0', 'localhost:49153 localhost:0'], 0, 'That is why DynamicPropertyRegistry takes a Supplier: it is asked only after the start.'],
  ['o', `int perStart = 3, methods = 20, classes = 5;
int instanceField = perStart * methods * classes;
int staticField = perStart * classes;
int shared = perStart;
System.out.println(instanceField + " " + staticField + " " + shared);`, ['60 15 3', '300 60 3', '300 15 3', '100 15 5'], 2, 'Per method, per class, per build: seconds spent only on starting.'],
  ['o', `var log = List.of("init", "ready to accept", "shutting down", "starting", "ready to accept");
int seen = 0, once = -1, twice = -1;
for (int i = 0; i < log.size(); i++)
  if (log.get(i).contains("ready")) { seen++; if (seen == 1) once = i; if (seen == 2) twice = i; }
System.out.println(once + " " + twice + " " + log.get(once + 1));`, ['1 1 shutting down', '1 4 shutting down', '4 4 ready to accept', '1 4 starting'], 1, 'Whoever waits only for the first message meets a server that is shutting down.'],
  ['o', `var running = new HashSet<Integer>();
var cache = new HashMap<String, Integer>();       // context → port
int next = 49153;
var out = new ArrayList<String>();
for (String test : List.of("A", "B")) {
  int port = next++; running.add(port);           // @Container per class
  int used = cache.computeIfAbsent("ctx", k -> port);
  out.add(running.contains(used) ? "ok" : "refused");
  running.remove(port);
}
System.out.println(out);`, ['[ok, ok]', '[refused, refused]', '[refused, ok]', '[ok, refused]'], 3, 'The cached context still uses the port of the first container.'],
  ['o', `long now = 0, ready = 1_500;
int tries = 0;
while (now < ready) { now += 400; tries++; }
System.out.println(tries + " " + now);`, ['4 1600', '3 1200', '4 1500', '5 2000'], 0, 'Polling ends shortly after the state is reached, a fixed sleep has to guess.'],
  ['o', `var inside = Map.of("db", 5432, "redis", 6379);
int next = 50_000;
var outside = new TreeMap<String, Integer>();
for (String s : new TreeSet<>(inside.keySet())) outside.put(s, next++);
System.out.println("from the host " + outside.get("redis") + ", container to container " + inside.get("redis"));`, ['from the host 6379, container to container 6379', 'from the host 50001, container to container 50001', 'from the host 50001, container to container 6379', 'from the host 50000, container to container 6379'], 2, 'Within the Docker network the internal port applies.'],
  ['o', `import org.springframework.context.annotation.*;

class Box implements AutoCloseable {
  Box() { System.out.print("start "); }
  public void close() { System.out.print("stop "); }
}
@Configuration class Containers { @Bean Box postgres() { return new Box(); } @Bean String url(Box b) { return "url"; } }
public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Containers.class)) {
      for (int test = 1; test <= 2; test++) System.out.print(ctx.getBean("url", String.class) + test + " ");
    }
    System.out.println("end");
  }
}`, ['start url1 stop start url2 stop end', 'start url1 url2 stop end', 'url1 url2 start stop end', 'start url1 url2 end stop'], 1, 'As a bean, the container lives as long as the context and is closed with it.', {lib: 'Spring Framework 7.1'}],
  ['o', `var details = Map.of("url", "jdbc:postgresql://localhost:49153/test");
var properties = Map.of("url", "jdbc:h2:mem:x", "pool", "5");
var merged = new TreeMap<>(properties);
merged.putAll(details);
System.out.println(merged);`, ['{pool=5, url=jdbc:h2:mem:x}', '{url=jdbc:postgresql://localhost:49153/test}', '{pool=5}', '{pool=5, url=jdbc:postgresql://localhost:49153/test}'], 3, 'Connection details win for address and login, other settings stay.'],
  ['o', `var a = new ArrayList<>(List.of("B", "a", "C"));
var b = new ArrayList<>(a);
Collections.sort(a);
b.sort(String.CASE_INSENSITIVE_ORDER);
System.out.println(a + " " + b);`, ['[B, C, a] [a, B, C]', '[a, B, C] [a, B, C]', '[a, B, C] [B, C, a]', '[B, C, a] [B, C, a]'], 0, 'Databases also sort text differently depending on the collation: a silent difference between H2 and PostgreSQL.'],
  ['t', 'Why do you test with Testcontainers instead of H2?', 'H2 is another database. Statements such as ON CONFLICT DO UPDATE, partial indexes or RETURNING are refused even in PostgreSQL mode, so the tests force you to write worse SQL or to exclude it from testing. Worse are the silent differences: isolation, locks, sort order, error codes and query plans. A green test then says little about production.\nWith Testcontainers the test uses the real product in the real version. The migrations are tested at the same time. The price is Docker on every machine and a few seconds for the start, which arise only once per build if the container is shared. H2 remains reasonable for examples or for tests in which the SQL is not the subject. For new projects I start with the real database immediately.'],
  ['t', 'How do you integrate containers into Spring Boot tests?', 'I write a class with @TestConfiguration that declares the containers as beans and marks them with @ServiceConnection. Boot recognises the type and passes address and login to the auto-configuration, without any properties. For a GenericContainer I give the name of the service. With @Import, or an annotation of my own, all integration tests use this same class.\nThis way, the container is started and stopped with the context, and because the context is cached, one start is enough for the whole build. In @DataJpaTest I set replace = NONE so that no embedded database is used. If there is no service connection for a product, I register the values with @DynamicPropertySource or a DynamicPropertyRegistrar bean.'],
  ['t', 'Explain the trap with a static @Container in a common base class.', 'The JUnit extension starts static containers before the tests of a class and stops them afterwards. Each subclass is a separate class for it, so the container is stopped after the first one and started again for the next, on a new port. Spring, however, keeps the context in the cache, and its connection pool still points to the old port. From the second class on, the connections are refused.\nThe quick fix, @DirtiesContext, starts everything anew every time and makes the build slow. The right solution is the same lifetime: the container as a bean in the context with @ServiceConnection, or a singleton that is started in a static block without @Container and is only removed at the end of the JVM by Ryuk.'],
  ['t', 'What are wait strategies, and why are they important?', 'A container counts as started when its main process runs, but the service inside may need seconds before it answers. The open port is not reliable either: PostgreSQL opens it while still initialising, starts, stops and starts again. A test that is too early fails at random, above all on the slower build server.\nA wait strategy describes the state that is really needed: a log line, possibly several times, an HTTP address with status 200, or the health check of the image. Testcontainers asks repeatedly and continues immediately when the state is reached, or fails with a clear message after a time limit. The special classes have the right one built in. A fixed sleep, on the other hand, is always wrong: too short or too long.'],
  ['t', 'How do you keep integration tests with containers fast?', 'The most important thing is sharing: one container and one context for all classes. Then the start costs a few seconds per build. Different configurations would each start another context and possibly another container. I use small images, cache them on the build server, and store the data of the test database in memory.\nI separate quick unit tests from integration tests, so that the first feedback comes after seconds. I clean the data with TRUNCATE instead of new containers. Locally, reuse can keep the container running between builds; on the server I do without it so that each run starts clean. If the tests are to run in parallel, each uses its own keys or its own schema.'],
  ['t', 'How do you ensure clean test data when all tests share a database?', 'For tests on one thread, @Transactional with a rollback is the simplest, with the known gaps: no commit, no AFTER_COMMIT, an open persistence context. As soon as a real server or asynchronous code is involved, I need committed data and clean up myself: a TRUNCATE of all relevant tables with RESTART IDENTITY CASCADE before each test takes milliseconds.\nI clean up before and not after the test, because then the data of a failed test can be inspected and a crashed run does not affect the next. The third way is data that do not disturb each other: every test creates its own customer with a new id and checks only its rows. This even works in parallel, but forbids statements such as “there are exactly three orders”.'],
  ['t', 'Testcontainers or Docker Compose: when do you use what?', 'Testcontainers belongs to the test code. The test says what it needs, gets random ports, and everything is removed at the end. Several builds can run at the same time, and the definition is versioned with the tests. That is why I use it for automated tests. With SpringApplication.from(...).with(...) the same definition can also start the application locally.\nDocker Compose describes a fixed environment that stays running: several services with known ports, volumes and tools such as an admin interface. It is convenient for development and for teams with several languages. Boot supports it directly, starts the services of the compose.yaml and connects to them. Both can exist in one project; it is only important that the image versions are the same as in production.'],
  ['t', 'What must be considered on the build server?', 'It needs a Docker-compatible daemon. On ordinary Linux runners it is available. If the build itself runs in a container, I either pass the socket of the host, which gives the build far-reaching rights, or use Docker-in-Docker or a remote service. Because the containers are then not always on localhost, the code always asks for getHost() and the mapped port.\nThe images are pinned to exact versions and come from a cache or an internal registry, both for speed and because of download limits. Reuse is off. Tests with containers run in their own phase after the unit tests. If something fails, the logs of the containers should be attached to the build result, otherwise the search begins with guessing.'],
  ['t', 'How do you test database migrations?', 'If the schema of all integration tests is created by Flyway or Liquibase, each build automatically proves that the scripts run on an empty database of the right version, and that entities and schema match, if ddl-auto is set to validate. That is the most important part and costs nothing extra.\nIt does not prove that they cope with existing data. For risky changes I write a separate test: empty container, migration up to the previous version, insert typical and awkward rows, then the new version, then check the result. Before large changes I also try the script on an anonymised copy of production, to see the duration and the locks. H2 is unsuitable for all this, because the scripts contain the SQL of the real database.'],
  ['t', 'Which dependencies do you replace by containers and which not?', 'I use containers for infrastructure that has a public image and whose behaviour is complicated: databases, message brokers, caches, search engines, identity servers. A mock of a database or of Kafka tests only my idea of it. LocalStack is a compromise for cloud services: an imitation, but a good one for S3 and SQS.\nI do not start the services of other teams, because they bring their own databases and dependencies, and their data are not under my control. For these I use WireMock for my client and contract tests for the agreement. Inside my own code I use neither: logic is tested without any infrastructure. And in each test only the containers that it needs are started, for example no Kafka for repository tests.'],
  ['c', 'Wait until ready', 'Write class `Waiter` with `static long until(BooleanSupplier ready, LongConsumer sleep, long step, long timeout)`. It checks **immediately**, then after each `sleep.accept(step)`. Result: time waited. As soon as `timeout` is reached without success (after the last check), `IllegalStateException("not ready after <timeout> ms")`. The last pause is shortened so that the timeout is not exceeded. An exception in `ready` counts as “not ready”.', `import java.util.function.*;
class Waiter {
  static long until(BooleanSupplier ready, LongConsumer sleep, long step, long timeout) {
    long waited = 0;
    do { sleep.accept(step); waited += step; } while (!ready.getAsBoolean());
    return waited;
  }
}`, `long[] now = {0};
checkEq(0L, Waiter.until(() -> true, ms -> now[0] += ms, 100, 1000), "ready at once");
checkEq(0L, now[0], "no pause");
checkEq(300L, Waiter.until(() -> now[0] >= 250, ms -> now[0] += ms, 100, 1000), "after three steps");
now[0] = 0;
checkEq(250L, Waiter.until(() -> now[0] >= 250, ms -> now[0] += ms, 100, 250), "last pause shortened");
now[0] = 0; String got = "";
try { Waiter.until(() -> now[0] > 5000, ms -> now[0] += ms, 100, 350); } catch (IllegalStateException e) { got = e.getMessage(); }
checkEq("not ready after 350 ms", got, "timeout");
checkEq(350L, now[0], "not longer than the timeout");
now[0] = 0;
checkEq(200L, Waiter.until(() -> { if (now[0] < 200) throw new RuntimeException("refused"); return true; }, ms -> now[0] += ms, 100, 1000), "an exception means not ready");`, `import java.util.function.*;
class Waiter {
  static long until(BooleanSupplier ready, LongConsumer sleep, long step, long timeout) {
    long waited = 0;
    while (true) {
      if (check(ready)) return waited;
      if (waited >= timeout) throw new IllegalStateException("not ready after " + timeout + " ms");
      long pause = Math.min(step, timeout - waited);
      sleep.accept(pause);
      waited += pause;
    }
  }
  private static boolean check(BooleanSupplier ready) {
    try { return ready.getAsBoolean(); } catch (RuntimeException e) { return false; }
  }
}`],
  ['c', 'Shared containers', 'Write class `Pool` with `Pool(IntSupplier freePort)`, `int start(String image)`, `void stop(String image)`, `List<String> log()`. The first `start` of an image starts it (`"start X:port"`), each further one returns **the same port** and counts one more user. `stop` reduces the count; only the last user stops the container (`"stop X"`). `stop` without a running container has no effect. After a stop, a new `start` gets a new port.', `import java.util.*;
import java.util.function.IntSupplier;
class Pool {
  private final IntSupplier freePort; private final Map<String, Integer> ports = new HashMap<>(); private final List<String> log = new ArrayList<>();
  Pool(IntSupplier freePort) { this.freePort = freePort; }
  int start(String image) { int p = freePort.getAsInt(); ports.put(image, p); log.add("start " + image + ":" + p); return p; }
  void stop(String image) { ports.remove(image); log.add("stop " + image); }
  List<String> log() { return log; }
}`, `int[] next = {50000};
var p = new Pool(() -> next[0]++);
checkEq(50000, p.start("pg"), "first start");
checkEq(50000, p.start("pg"), "shared");
checkEq(50001, p.start("redis"), "another image");
p.stop("pg");
checkEq(List.of("start pg:50000", "start redis:50001"), p.log(), "still in use");
p.stop("pg"); p.stop("pg"); p.stop("kafka");
checkEq(List.of("start pg:50000", "start redis:50001", "stop pg"), p.log(), "stopped once");
checkEq(50002, p.start("pg"), "new port after the stop");`, `import java.util.*;
import java.util.function.IntSupplier;
class Pool {
  private static class Running { final int port; int users = 1; Running(int port) { this.port = port; } }
  private final IntSupplier freePort; private final Map<String, Running> running = new HashMap<>(); private final List<String> log = new ArrayList<>();
  Pool(IntSupplier freePort) { this.freePort = freePort; }
  int start(String image) {
    Running r = running.get(image);
    if (r != null) { r.users++; return r.port; }
    r = new Running(freePort.getAsInt());
    running.put(image, r);
    log.add("start " + image + ":" + r.port);
    return r.port;
  }
  void stop(String image) {
    Running r = running.get(image);
    if (r != null && --r.users == 0) { running.remove(image); log.add("stop " + image); }
  }
  List<String> log() { return List.copyOf(log); }
}`],
  ['c', 'TRUNCATE in the right order', 'Write class `Cleaner` with `static List<String> order(Map<String, Set<String>> references)`. `references` maps each table to the tables it refers to (foreign keys). The result is an order for `DELETE`: a table comes **before** all tables it refers to. If several are possible, alphabetically first. Tables that occur only as a target belong to it. With a cycle: `IllegalStateException("cycle")`. A reference to itself is allowed.', `import java.util.*;
class Cleaner {
  static List<String> order(Map<String, Set<String>> references) {
    return references.keySet().stream().sorted().toList();
  }
}`, `checkEq(List.of("items", "orders", "customers"), Cleaner.order(Map.of("customers", Set.of(), "orders", Set.of("customers"), "items", Set.of("orders"))), "chain");
checkEq(List.of("a", "b", "c"), Cleaner.order(Map.of("c", Set.of(), "a", Set.of(), "b", Set.of())), "alphabetical");
checkEq(List.of("items", "orders", "products"), Cleaner.order(Map.of("items", Set.of("orders", "products"))), "only as a target");
checkEq(List.of("employee"), Cleaner.order(Map.of("employee", Set.of("employee"))), "refers to itself");
checkEq(List.of("z", "a"), Cleaner.order(Map.of("z", Set.of("a"), "a", Set.of())), "against the alphabet");
String got = "";
try { Cleaner.order(Map.of("a", Set.of("b"), "b", Set.of("a"))); } catch (IllegalStateException e) { got = e.getMessage(); }
checkEq("cycle", got, "cycle");`, `import java.util.*;
class Cleaner {
  static List<String> order(Map<String, Set<String>> references) {
    var usedBy = new TreeMap<String, Integer>();
    references.forEach((t, targets) -> {
      usedBy.putIfAbsent(t, 0);
      for (String x : targets) if (!x.equals(t)) usedBy.merge(x, 1, Integer::sum);
    });
    var out = new ArrayList<String>();
    while (!usedBy.isEmpty()) {
      String free = usedBy.entrySet().stream().filter(e -> e.getValue() == 0).map(Map.Entry::getKey).findFirst().orElseThrow(() -> new IllegalStateException("cycle"));
      usedBy.remove(free);
      out.add(free);
      for (String x : references.getOrDefault(free, Set.of())) if (!x.equals(free)) usedBy.merge(x, -1, Integer::sum);
    }
    return out;
  }
}`],
],
'wiremock-contracts': [
  ['m', 'What is WireMock?', ['A Mockito extension for classes', 'A load generator', 'A tool for databases', 'A real HTTP server with prepared answers'], 3, 'Your client sends real requests to it.'],
  ['m', 'What must your client allow so that it can be tested with WireMock?', ['A configurable base URL', 'A public field', 'WebFlux', 'An interface with one method'], 0, 'In the test it points to the port of WireMock.'],
  ['m', 'What does WireMock answer if no stub matches?', ['200 with an empty body', '500', '404 with a hint about the closest stub', 'Nothing, the connection stays open'], 2, 'findAllUnmatchedRequests() lists such requests.'],
  ['m', 'How do you simulate “first 503, then 200”?', ['With two servers', 'With a scenario and states', 'With withFixedDelay', 'With @RepeatedTest'], 1, 'The first stub sets the state in which the second one matches.'],
  ['m', 'What does `verify(2, getRequestedFor(urlEqualTo("/x")))` check?', ['That there are two stubs', 'That the answer has two fields', 'That it took two seconds', 'That exactly two such requests arrived'], 3, 'This proves that a retry really took place.'],
  ['m', 'A test with a delay of 6 s hangs for 6 s instead of failing after 2 s. What have you found?', ['A client without a read timeout', 'A slow computer', 'An error in WireMock', 'A missing stub'], 0, 'In production all threads would wait for the foreign service.'],
  ['m', 'What does `MockRestServiceServer` not cover, in contrast to WireMock?', ['The URL', 'The mapping of JSON', 'Real sockets, and therefore timeouts and dropped connections', 'The status'], 2, 'It intercepts within the client library.'],
  ['m', 'Why should a 400 not be repeated by the client?', ['It is expensive', 'The same request will be wrong again', 'HTTP forbids it', 'WireMock does not support it'], 1, 'Verify with verify(1, …).'],
  ['m', 'What is the weakness of stubs you wrote yourself?', ['They are slow', 'They need Docker', 'They only work with GET', 'They show your idea of the service, which may be outdated'], 3, 'Nobody compares them with the real provider.'],
  ['m', 'What is a contract in contract tests?', ['A concrete example of request and answer that both sides check', 'A legal document', 'The complete database schema', 'A list of all end-to-end tests'], 0, 'Stub for the consumer, test for the provider.'],
  ['m', 'Where are the contracts with Spring Cloud Contract usually kept?', ['With the consumer', 'In the Pact Broker', 'In the repository of the provider', 'In the database'], 2, 'Consumers propose changes by pull request.'],
  ['m', 'What does the provider’s build create with Spring Cloud Contract?', ['Only documentation', 'Tests and a JAR with stubs', 'A Docker image', 'A load test'], 1, 'The consumer loads the JAR with the stub runner.'],
  ['m', 'Who starts with Pact?', ['The broker', 'The provider', 'The operations team', 'The consumer, with a test against a mock server'], 3, 'The test produces the pact file.'],
  ['m', 'What does `can-i-deploy` answer?', ['Whether this version fits with the versions in the target environment', 'Whether the server has enough memory', 'Whether the unit tests are green', 'Whether the load is low'], 0, 'The broker knows the verification results of all versions.'],
  ['m', 'What is `@State("order 7 exists")` for in a Pact provider test?', ['Naming the test', 'Setting the HTTP status', 'Preparing the data the interaction needs', 'Locking the order'], 2, 'The consumer names the state, the provider creates it.'],
  ['m', 'Which change does **not** break a sensible contract?', ['Renaming a field', 'Adding a field', 'Turning a number into text', 'Changing the address'], 1, 'Consumers ignore unknown fields.'],
  ['m', 'What belongs into a contract?', ['All fields of the answer', 'The business rules for discounts', 'The response times', 'The fields used by the consumer, with types'], 3, 'Everything else would restrict the provider without need.'],
  ['m', 'How do you check compatibility for a public API with unknown consumers?', ['Compare the OpenAPI documents of both versions in the pipeline', 'With Pact', 'With @DataJpaTest', 'Not at all'], 0, 'Nobody can collect contracts from unknown consumers.'],
  ['m', 'How do you rename a field without breaking anybody?', ['On a Sunday night', 'All at the same time', 'Offer both, switch the consumers, remove the old one', 'Inform by mail and deploy'], 2, 'Expand and contract; contracts show when the last consumer has changed.'],
  ['m', 'Which statement about end-to-end tests of all services fits best?', ['They replace contracts', 'Few, for the most important paths, because they are slow and fragile', 'They are the best basis', 'They find errors earliest'], 1, 'Errors between two services are found earlier by contracts.'],
  ['o', `import com.github.tomakehurst.wiremock.WireMockServer;
import java.net.URI;
import java.net.http.*;
import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;

public class Main {
  public static void main(String[] args) throws Exception {
    var server = new WireMockServer(options().dynamicPort());
    server.start();
    server.stubFor(get(urlPathEqualTo("/a")).withQueryParam("q", equalTo("1")).willReturn(ok("one")));
    try (var http = HttpClient.newHttpClient()) {
      for (String path : new String[] {"/a?q=1", "/a?q=2", "/a"})
        System.out.print(http.send(HttpRequest.newBuilder(URI.create(server.baseUrl() + path)).build(), HttpResponse.BodyHandlers.ofString()).statusCode() + " ");
    }
    System.out.println(server.findAllUnmatchedRequests().size());
    server.stop();
  }
}`, ['200 200 200 0', '200 404 404 2', '200 404 200 1', '200 400 404 2'], 1, 'The parameter is part of the condition; everything else is unmatched.', {lib: 'Spring Framework 7.1 + WireMock 3 + Spring MVC'}],
  ['o', `import com.github.tomakehurst.wiremock.WireMockServer;
import com.github.tomakehurst.wiremock.stubbing.Scenario;
import java.net.URI;
import java.net.http.*;
import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;

public class Main {
  public static void main(String[] args) throws Exception {
    var server = new WireMockServer(options().dynamicPort());
    server.start();
    server.stubFor(get("/a").inScenario("s").whenScenarioStateIs(Scenario.STARTED).willReturn(serviceUnavailable()).willSetStateTo("up"));
    server.stubFor(get("/a").inScenario("s").whenScenarioStateIs("up").willReturn(ok()));
    try (var http = HttpClient.newHttpClient()) {
      for (int i = 0; i < 4; i++) {
        if (i == 3) server.resetScenarios();
        System.out.print(http.send(HttpRequest.newBuilder(URI.create(server.baseUrl() + "/a")).build(), HttpResponse.BodyHandlers.ofString()).statusCode() + " ");
      }
    }
    server.stop();
  }
}`, ['503 200 503 200', '503 503 200 503', '503 200 200 200', '503 200 200 503'], 3, 'The state remains “up” until the scenario is reset.', {lib: 'Spring Framework 7.1 + WireMock 3 + Spring MVC'}],
  ['o', `import com.github.tomakehurst.wiremock.WireMockServer;
import java.net.URI;
import java.net.http.*;
import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;

public class Main {
  public static void main(String[] args) throws Exception {
    var server = new WireMockServer(options().dynamicPort());
    server.start();
    server.stubFor(get(anyUrl()).willReturn(ok("general")));
    server.stubFor(get("/a").willReturn(ok("special")));
    try (var http = HttpClient.newHttpClient()) {
      for (String p : new String[] {"/a", "/b"})
        System.out.print(http.send(HttpRequest.newBuilder(URI.create(server.baseUrl() + p)).build(), HttpResponse.BodyHandlers.ofString()).body() + " ");
    }
    server.verify(2, getRequestedFor(anyUrl()));
    System.out.println("verified");
    server.stop();
  }
}`, ['special general verified', 'general general verified', 'special special verified', 'general special verified'], 0, 'If several stubs match, the most recently added one wins.', {lib: 'Spring Framework 7.1 + WireMock 3 + Spring MVC'}],
  ['o', `int[] calls = {0};
IntSupplier service = () -> ++calls[0] < 3 ? 503 : 200;
int status = 0, retries = 2;
for (int i = 0; i <= retries; i++) { status = service.getAsInt(); if (status < 500) break; }
System.out.println(status + " after " + calls[0]);`, ['503 after 2', '503 after 3', '200 after 3', '200 after 2'], 2, 'Two retries mean three calls; the third one succeeds.'],
  ['o', `int[] calls = {0};
IntSupplier service = () -> { calls[0]++; return 400; };
int status = 0;
for (int i = 0; i < 3; i++) { status = service.getAsInt(); if (status < 500) break; }
System.out.println(status + " after " + calls[0]);`, ['400 after 3', '400 after 1', '400 after 2', '0 after 0'], 1, 'Client errors are not repeated.'],
  ['o', `Map<String, String> needs = new TreeMap<>(Map.of("id", "Integer", "total", "Integer"));
Map<String, Object> answer = Map.of("id", 7, "total", "19.90", "city", "Pune");
var broken = new ArrayList<String>();
needs.forEach((f, type) -> { if (!answer.get(f).getClass().getSimpleName().equals(type)) broken.add(f); });
System.out.println(broken);`, ['[city, total]', '[city]', '[]', '[total]'], 3, 'The type has changed; the additional field does not matter.'],
  ['o', `var uses = new TreeMap<>(Map.of("invoice", Set.of("id", "total"), "shipping", Set.of("id", "city"), "stats", Set.of("id")));
String removed = "city";
System.out.println(uses.entrySet().stream().filter(e -> e.getValue().contains(removed)).map(Map.Entry::getKey).toList());`, ['[shipping]', '[invoice, shipping]', '[invoice, shipping, stats]', '[]'], 0, 'Contracts per consumer show exactly whom a change affects.'],
  ['o', `var stub = Map.of("code", "EUR", "cents", 110);        // from last year
var real = Map.of("code", "EUR", "minorUnits", 110);
Function<Map<String, ?>, String> client = m -> m.get("cents") == null ? "fails" : "works";
System.out.println("test " + client.apply(stub) + ", production " + client.apply(real));`, ['test works, production works', 'test fails, production fails', 'test works, production fails', 'test fails, production works'], 2, 'The test is only as good as the stub.'],
  ['o', `var steps = List.of(Set.of("total"), Set.of("total", "amount"), Set.of("amount"));
var consumer = List.of("total", "total", "amount");       // needed field per step
var out = new ArrayList<Boolean>();
for (int i = 0; i < 3; i++) out.add(steps.get(i).contains(consumer.get(i)));
System.out.println(out + " " + steps.get(2).contains("total"));`, ['[true, false, true] false', '[true, true, true] false', '[true, true, false] true', '[true, true, true] true'], 1, 'Expand and contract: everything fits as long as the old field is removed last.'],
  ['o', `long delay = 6_000, timeout = 2_000;
int retries = 2;
long worst = Math.min(delay, timeout) * (retries + 1);
System.out.println(worst + " " + delay * (retries + 1));`, ['2000 6000', '4000 12000', '6000 12000', '6000 18000'], 3, 'Even with a timeout, retries multiply the waiting time.'],
  ['o', `Function<String, String> parse = body -> {
  if (body.isBlank()) return "empty";
  if (!body.startsWith("{")) return "not JSON";
  return body.endsWith("}") ? "ok" : "cut off";
};
System.out.println(Stream.of("{\\"a\\":1}", "{\\"a\\":", "<html>", " ").map(parse).toList());`, ['[ok, cut off, not JSON, empty]', '[ok, not JSON, not JSON, empty]', '[ok, cut off, not JSON, not JSON]', '[ok, ok, not JSON, empty]'], 0, 'All four can arrive with the status 200.'],
  ['o', `var verified = Map.of("orders:3+invoice:8", true, "orders:3+shipping:5", false);
var production = List.of("invoice:8", "shipping:5");
System.out.println(production.stream().allMatch(c -> verified.getOrDefault("orders:3+" + c, false)));`, ['true', 'null', 'false', 'an exception'], 2, 'That is what can-i-deploy checks: one incompatible version in production is enough for a no.'],
  ['t', 'How do you test a client for a foreign HTTP service?', 'I test the client against a real HTTP server in the test, usually WireMock. The base URL is configurable and points to its port. The normal case checks address, parameters, headers and the mapping of the answer. As the answer I use a recorded original, not an invented one.\nThen come the bad days: 404, 503 followed by success, only 503, an answer that arrives after the timeout, a cut-off body, HTML instead of JSON. For each case it is specified what the client does: repeat, default value, comprehensible exception. With verify I check the number of requests, also that a 400 is not repeated. What this does not prove is that the real service still answers like this; for that there are contract tests or regular calls against its test environment.'],
  ['t', 'Compare @MockitoBean, MockRestServiceServer and WireMock.', 'With @MockitoBean I replace my own client class. That is right if the test is about the service behind it, but the client itself, meaning address, mapping and error handling, is not touched. MockRestServiceServer sits within RestClient or RestTemplate. It checks the request and supplies an answer, quickly and without a port, but there is no network, so timeouts and connection errors cannot be tested.\nWireMock is a server of its own. Every client library works with it, and delays, dropped connections and scenarios with several states are possible. It costs a little more time at the start. I use the first in unit tests, the second for simple clients, and WireMock for clients with timeouts and retries as well as in integration tests of the whole application.'],
  ['t', 'What are consumer-driven contract tests, and which problem do they solve?', 'If two teams work on two services, each tests with stubs of the other. These become outdated without anyone noticing, and the error appears only after the deployment. A contract is an example of request and answer that both sides use: the consumer tests its client against a stub from the contract, the provider replays the request against its real implementation and compares.\nConsumer-driven means that the consumers determine the content: only the fields they really use. The provider therefore knows exactly which changes affect whom and may change everything else freely. In contrast to end-to-end tests, each side runs alone, quickly and without a shared environment. Business rules are not covered, only the agreement about the interface.'],
  ['t', 'What are the differences between Spring Cloud Contract and Pact?', 'With Spring Cloud Contract the contracts are in the repository of the provider, as YAML, Groovy or Java. The build generates tests for the provider from them and, after success, publishes a JAR with WireMock stubs, which the consumer loads with the stub runner. This fits well into a landscape of Spring services with a shared Maven repository.\nWith Pact the consumer writes a test that produces a pact file. A broker distributes the files, the provider verifies them, and can-i-deploy answers for each version whether it fits with the environment. Pact works in many languages and knows who uses which fields, but requires the broker and a certain discipline. I decide by languages and by who drives the changes: with many different consumers, Pact is stronger.'],
  ['t', 'What belongs into a contract, and what does not?', 'It contains the method, the address, the necessary headers, the status and those fields of the answer that the consumer evaluates, with type or format. In addition the most important error cases if the consumer reacts to them, for example a 404. Values are described by rules, such as “an integer”, so that test data on the provider side may differ.\nIt does not contain fields that nobody uses, no business rules, no performance and no complete lists of all combinations. If each field is included with an exact value, the provider can no longer change anything, and the tests break without a reason. The test for the right measure is the question: if this were to change, would the consumer really stop working? Only then does it belong there.'],
  ['t', 'How do you change a field in an interface without breaking the consumers?', 'I proceed in three steps, known as expand and contract. First the provider supplies the new field in addition to the old one. That is a compatible change, since consumers ignore unknown fields. Then the consumers switch over one after the other, each at its own pace. When none uses the old field any more, it is removed.\nThe difficult part is knowing when this is the case. With contracts per consumer it is visible: as soon as no contract names the old field, it may go. For a public API, usage figures, a Deprecation and Sunset header and a communicated period help. When changing a type, for example from number to text, I likewise introduce a new name instead of changing the old field.'],
  ['t', 'Why are end-to-end tests with all services no substitute for contract tests?', 'An end-to-end test needs a shared environment with the right versions and data of all services. It is slow, and it fails for reasons that have nothing to do with the change: another team is deploying, a queue is full, data are missing. The search for the cause takes long, people get used to red results, and the environment becomes a bottleneck for all.\nContract tests check the same interfaces in pairs and separately, in seconds, in the pipeline of the service that is being changed. They tell precisely which consumer is affected. A few end-to-end tests remain useful for the most important business path, supplemented by smoke tests after the deployment and good monitoring. The proportion is decisive: a handful, not hundreds.'],
  ['t', 'How do you test timeouts and retries reliably without slow tests?', 'I make the values configurable and set them small in the test, for example 200 milliseconds for the read timeout and 10 for the pause between attempts. WireMock delays the answer to one second, so the timeout surely occurs, and the test still takes only a moment. For “first an error, then success” I use a scenario with states.\nI check the result and the number of requests, not the exact duration, because durations fluctuate on the build server; at most a generous upper limit. In a separate test I check that the production configuration really contains a timeout, because the most common error is not a wrong but a missing one. The logic of the pauses, such as growth and jitter, I test without HTTP, with a replaced clock or a sleep function.'],
  ['t', 'How do you test against a large external provider such as a payment service?', 'I cannot conclude a contract with it, so I combine several measures. In the build my client runs against WireMock, with recorded answers from its test environment, including the documented errors. So every build is quick and independent of its availability.\nIn addition, a small test runs on a schedule, for example each night, against its sandbox. It checks whether the recorded answers are still right, and reports deviations without blocking the build. Changes announced by the provider and its version header are tracked deliberately. In the application, I encapsulate the provider behind an interface of my own, so that only one place changes. And in production I monitor error rate and response time per operation, because a sandbox never shows everything.'],
  ['t', 'What tests does a microservice need before it is deployed on its own?', 'The basis is unit tests for the logic. Then integration tests of the service with its real database and its broker in containers, while foreign HTTP services are played by WireMock, including errors and delays. This shows that the service works in itself.\nThen the interfaces: as a provider it verifies the contracts of all consumers, as a consumer it tests against stubs that the providers have confirmed. Before the deployment the pipeline asks whether this version fits with the versions in production. After it, a smoke test and the monitoring take over, ideally with a gradual rollout and an automatic way back. With this, a service can be delivered at any time without waiting for a common test environment.'],
  ['c', 'A stub server', 'Write class `Stubs` with `void stub(String request, String... answers)` and `String call(String request)`. With several answers they come one after the other, and the **last one remains**. A new `stub` for the same request replaces the old one and starts from the beginning. Without a stub: `"404"`. `int count(String request)` counts all calls, even those without a stub, `List<String> unmatched()` lists requests without a stub (in order, with repetitions).', `import java.util.*;
class Stubs {
  private final Map<String, String[]> stubs = new HashMap<>();
  void stub(String request, String... answers) { stubs.putIfAbsent(request, answers); }
  String call(String request) { return stubs.containsKey(request) ? stubs.get(request)[0] : "404"; }
  int count(String request) { return 0; }
  List<String> unmatched() { return List.of(); }
}`, `var s = new Stubs();
s.stub("GET /a", "503", "200");
checkEq("503", s.call("GET /a"), "first answer");
checkEq("200", s.call("GET /a"), "second answer");
checkEq("200", s.call("GET /a"), "last one remains");
checkEq(3, s.count("GET /a"), "counted");
checkEq("404", s.call("GET /x"), "no stub");
s.call("GET /x");
checkEq(List.of("GET /x", "GET /x"), s.unmatched(), "unmatched");
checkEq(2, s.count("GET /x"), "counted as well");
s.stub("GET /a", "a", "b");
checkEq("a", s.call("GET /a"), "replaced, from the beginning");
checkEq("b", s.call("GET /a"), "and on");
checkEq(0, s.count("GET /never"), "never called");`, `import java.util.*;
class Stubs {
  private final Map<String, Deque<String>> stubs = new HashMap<>();
  private final List<String> calls = new ArrayList<>(), unmatched = new ArrayList<>();
  void stub(String request, String... answers) { stubs.put(request, new ArrayDeque<>(List.of(answers))); }
  String call(String request) {
    calls.add(request);
    var open = stubs.get(request);
    if (open == null) { unmatched.add(request); return "404"; }
    return open.size() > 1 ? open.poll() : open.peek();
  }
  int count(String request) { return Collections.frequency(calls, request); }
  List<String> unmatched() { return List.copyOf(unmatched); }
}`],
  ['c', 'Check a contract', 'Write class `Contract` with `static List<String> check(Map<String, String> expected, Map<String, Object> answer)`. `expected` maps field paths (`"id"`, `"customer.city"`) to a type: `"int"`, `"text"`, `"bool"`, or `"text?"` etc. for optional fields (may be missing or `null`). Messages in the alphabetical order of the paths: `<path> missing` (also for `null` or if the path ends earlier) and `<path> is not <type>`. Additional fields are fine.', `import java.util.*;
class Contract {
  static List<String> check(Map<String, String> expected, Map<String, Object> answer) {
    var out = new ArrayList<String>();
    for (String f : expected.keySet()) if (!answer.containsKey(f)) out.add(f + " missing");
    return out;
  }
}`, `Map<String, Object> ok = Map.of("id", 7, "paid", true, "customer", Map.of("city", "Pune", "zip", 411001), "extra", 1);
checkEq(List.of(), Contract.check(Map.of("id", "int", "paid", "bool", "customer.city", "text"), ok), "fulfilled");
checkEq(List.of("customer.name missing", "total missing"), Contract.check(Map.of("total", "int", "customer.name", "text"), ok), "missing, sorted");
checkEq(List.of("customer.zip is not text"), Contract.check(Map.of("customer.zip", "text"), ok), "wrong type");
checkEq(List.of(), Contract.check(Map.of("note", "text?"), ok), "optional");
checkEq(List.of("id is not text"), Contract.check(Map.of("id", "text?"), ok), "optional but wrong type");
checkEq(List.of("id.x missing"), Contract.check(Map.of("id.x", "int"), ok), "path through a number");
var withNull = new HashMap<String, Object>(); withNull.put("a", null);
checkEq(List.of("a missing"), Contract.check(Map.of("a", "int"), withNull), "null");`, `import java.util.*;
class Contract {
  static List<String> check(Map<String, String> expected, Map<String, Object> answer) {
    var out = new ArrayList<String>();
    new TreeMap<>(expected).forEach((path, t) -> {
      boolean optional = t.endsWith("?");
      String type = optional ? t.substring(0, t.length() - 1) : t;
      Object now = answer;
      for (String part : path.split("\\\\.")) now = now instanceof Map<?, ?> m ? m.get(part) : null;
      if (now == null) { if (!optional) out.add(path + " missing"); return; }
      boolean fits = switch (type) {
        case "int" -> now instanceof Integer || now instanceof Long;
        case "text" -> now instanceof String;
        case "bool" -> now instanceof Boolean;
        default -> false;
      };
      if (!fits) out.add(path + " is not " + type);
    });
    return out;
  }
}`],
  ['c', 'can-i-deploy', 'Write class `Broker` with `void verified(String provider, int pv, String consumer, int cv, boolean ok)`, `void deployed(String service, int version)` (replaces the running version) and `List<String> blockers(String provider, int version)`. The result contains, sorted, every **running** consumer that is registered for this provider (by any `verified` call) and whose running version is not successfully verified with this provider version: `name:version`. A later result for the same combination replaces the earlier one.', `import java.util.*;
class Broker {
  private final Set<String> good = new HashSet<>(); private final Map<String, Integer> running = new HashMap<>();
  void verified(String provider, int pv, String consumer, int cv, boolean ok) { if (ok) good.add(provider + consumer); }
  void deployed(String service, int version) { running.putIfAbsent(service, version); }
  List<String> blockers(String provider, int version) {
    return running.keySet().stream().filter(c -> !good.contains(provider + c)).sorted().toList();
  }
}`, `var b = new Broker();
b.verified("orders", 1, "invoice", 8, true); b.verified("orders", 1, "shipping", 5, true);
b.deployed("invoice", 8); b.deployed("shipping", 5); b.deployed("blog", 1);
checkEq(List.of(), b.blockers("orders", 1), "everything verified, blog is no consumer");
b.verified("orders", 2, "invoice", 8, false); b.verified("orders", 2, "shipping", 5, true);
checkEq(List.of("invoice:8"), b.blockers("orders", 2), "one is broken");
checkEq(List.of("invoice:8", "shipping:5"), b.blockers("orders", 3), "never verified");
b.verified("orders", 2, "invoice", 9, true); b.deployed("invoice", 9);
checkEq(List.of(), b.blockers("orders", 2), "new consumer version is running");
b.verified("orders", 2, "shipping", 5, false);
checkEq(List.of("shipping:5"), b.blockers("orders", 2), "later result counts");
b.verified("orders", 1, "mobile", 1, false);
checkEq(List.of("invoice:9"), b.blockers("orders", 1), "mobile is not running, invoice 9 is not verified with 1");`, `import java.util.*;
class Broker {
  private record Pair(String provider, int pv, String consumer, int cv) { }
  private final Map<Pair, Boolean> results = new HashMap<>();
  private final Map<String, Set<String>> consumers = new HashMap<>();
  private final Map<String, Integer> running = new HashMap<>();
  void verified(String provider, int pv, String consumer, int cv, boolean ok) {
    results.put(new Pair(provider, pv, consumer, cv), ok);
    consumers.computeIfAbsent(provider, k -> new TreeSet<>()).add(consumer);
  }
  void deployed(String service, int version) { running.put(service, version); }
  List<String> blockers(String provider, int version) {
    var out = new ArrayList<String>();
    for (String c : consumers.getOrDefault(provider, Set.of())) {
      Integer cv = running.get(c);
      if (cv != null && !results.getOrDefault(new Pair(provider, version, c, cv), false)) out.add(c + ":" + cv);
    }
    return out;
  }
}`],
],
'performance-tests': [
  ['m', 'Which goal is testable?', ['The API must be fast', 'As few errors as possible', 'POST /orders at 50/s: p95 below 300 ms, errors below 0.1 %', 'Better than the competition'], 2, 'Operation, load, percentile and limit are named.'],
  ['m', 'What does p95 = 300 ms mean?', ['95 % of requests took at most 300 ms', 'The average of 95 requests', '95 ms on average', '5 % took less than 300 ms'], 0, 'Five percent took longer.'],
  ['m', 'What is the main weakness of the average?', ['It is hard to calculate', 'It needs many values', 'It cannot be displayed', 'It hides outliers and may describe nobody'], 3, 'With 97 fast and 3 very slow requests it lies in between, where no request was.'],
  ['m', 'May you average the p99 values of ten servers?', ['Yes, always', 'No, percentiles must be calculated from the combined distribution', 'Only with the same load', 'Yes, if you round'], 1, 'Histograms can be added together, percentiles cannot.'],
  ['m', 'What characterises an open load model?', ['New users arrive regardless of the state of the server', 'The number of users is fixed', 'It needs no scenario', 'It runs without a time limit'], 0, 'That corresponds to public websites.'],
  ['m', 'What is coordinated omission?', ['Forgetting a test', 'A type of deadlock', 'The generator waits together with the slow server and does not send the missing requests', 'An error of the garbage collector'], 2, 'So the worst moments are hardly represented in the values.'],
  ['m', 'What does Little’s law say?', ['Response time = CPU × memory', 'Concurrent requests = arrival rate × time spent', 'Throughput rises for ever', 'Twice the threads, half the time'], 1, 'It holds for every stable system.'],
  ['m', 'What happens to the response time as utilisation approaches 100 %?', ['It stays the same', 'It falls', 'It rises evenly', 'It rises ever more steeply'], 3, 'In the simplest queueing model with 1 / (1 − load).'],
  ['m', 'Which utilisation is sensible for services with short response times?', ['About 60 to 70 %', '95 %', '100 %', '10 %'], 0, 'The reserve absorbs fluctuations and the failure of an instance.'],
  ['m', 'Why can throughput fall with more concurrent users?', ['Because of HTTPS', 'Because of the percentiles', 'Contention and coordination cost more than the additional work brings', 'It cannot fall'], 2, 'Locks, context switches, connection pool.'],
  ['m', 'What is the purpose of a feeder in Gatling?', ['Starting the server', 'Giving each virtual user different data', 'Measuring memory', 'Writing the report'], 1, 'Otherwise you only measure the cache.'],
  ['m', 'What do `assertions` do in a Gatling simulation?', ['They check the JSON', 'They slow down the users', 'They start the warm-up', 'They let the build fail if the goal is missed'], 3, 'For individual answers there is check(…).'],
  ['m', 'Which k6 executor corresponds to an open model?', ['`constant-arrival-rate`', '`constant-vus`', '`shared-iterations`', '`per-vu-iterations`'], 0, 'It starts iterations per time unit, not per user.'],
  ['m', 'How should JMeter be run for a real measurement?', ['In the graphical interface', 'In the IDE', 'On the command line with `-n -t plan.jmx`', 'In the browser'], 2, 'The interface consumes resources and falsifies the result.'],
  ['m', 'Which test finds a slow memory leak?', ['Smoke test', 'Soak test over hours', 'Spike test', 'JMH benchmark'], 1, 'In ten minutes the growth is not visible.'],
  ['m', 'Which test shows whether the automatic scaling reacts in time?', ['Unit test', 'Soak test', 'Contract test', 'Spike test'], 3, 'The load jumps within seconds.'],
  ['m', 'CPU at 20 %, p95 at 8 s, `hikaricp.connections.pending` at 180. What is the bottleneck?', ['The connection pool, often because of long transactions', 'The CPU', 'The network card', 'The JSON library'], 0, 'Look first at why the connections are held for so long.'],
  ['m', 'Why do you warm up before measuring?', ['To fill the log', 'Because Gatling demands it', 'JIT compiler, pools and caches need time', 'For the certificates'], 2, 'The first requests are not representative.'],
  ['m', 'A run shows p50 = 3 ms, faster than ever. What do you check first?', ['Nothing, be happy', 'Whether the answers were errors', 'The version of the JDK', 'The screen resolution'], 1, 'A 500 is often answered very quickly.'],
  ['m', 'What do you do with a foreign payment provider during the load test?', ['Include it, more realistic', 'Remove the call without replacement', 'Call its production', 'Replace it by WireMock with realistic delays'], 3, 'You may not put others under load, and you want to test your own system.'],
  ['o', `var ms = new ArrayList<>(Collections.nCopies(9, 10));
ms.add(1_000);
double avg = ms.stream().mapToInt(Integer::intValue).average().orElse(0);
Collections.sort(ms);
System.out.println(avg + " " + ms.get(4) + " " + ms.get(8) + " " + ms.get(9));`, ['109.0 10 1000 1000', '10.0 10 10 1000', '109.0 10 10 1000', '109.0 109 10 1000'], 2, 'Average 109, although nine out of ten needed 10 ms.'],
  ['o', `int[] sorted = {10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
for (int p : new int[] {50, 90, 95}) System.out.print(sorted[(int) Math.ceil(p / 100.0 * sorted.length) - 1] + " ");
System.out.println();`, ['50 90 100', '60 100 100', '50 90 95', '55 90 95'], 0, 'Nearest rank: 5th, 9th and 10th value.'],
  ['o', `System.out.println(Math.round((1 - Math.pow(0.99, 100)) * 100) + " %");`, ['1 %', '10 %', '100 %', '63 %'], 3, 'With 100 calls per page, almost two thirds see at least one slow answer.'],
  ['o', `double rate = 100, seconds = 0.2;
double atOnce = rate * seconds;
int users = 10;
double maxRate = users / seconds;
System.out.println(atOnce + " " + maxRate);`, ['20.0 500.0', '20.0 50.0', '500.0 50.0', '2.0 50.0'], 1, 'Little in both directions: ten users without a pause create at most 50 per second.'],
  ['o', `double service = 20;
for (double load : new double[] {0.5, 0.75, 0.9}) System.out.print(Math.round(service / (1 - load)) + " ");
System.out.println();`, ['40 80 200', '30 35 38', '40 60 80', '20 40 60'], 0, 'From 75 to 90 % the response time more than doubles.'],
  ['o', `long free = 0, max = 0;
for (int i = 0; i < 5; i++) {
  long arrival = i * 10, end = Math.max(arrival, free) + 15;   // more arrives than can be done
  max = Math.max(max, end - arrival);
  free = end;
}
System.out.println(max);`, ['15', '75', '35', '25'], 2, 'Each request waits 5 ms longer than the previous one: overload grows without limit.'],
  ['o', `// one user, the server stands still for 1000 ms once
long now = 0; var times = new ArrayList<Long>();
for (int i = 0; i < 100; i++) { long t = i == 50 ? 1_000 : 10; times.add(t); now += t; }
System.out.println(times.stream().filter(t -> t > 100).count() + " of " + times.size() + ", missing in the standstill: " + (1_000 / 20 - 1));`, ['50 of 100, missing in the standstill: 49', '1 of 100, missing in the standstill: 49', '1 of 100, missing in the standstill: 0', '49 of 100, missing in the standstill: 1'], 1, 'With an arrival every 20 ms, 49 further users would have waited. The loop does not report them.'],
  ['o', `var a = List.of(10, 10, 10, 1_000);
var b = List.of(10, 10, 10, 10);
Function<List<Integer>, Integer> max = Collections::max;
int averaged = (max.apply(a) + max.apply(b)) / 2;
var all = new ArrayList<>(a); all.addAll(b);
System.out.println(averaged + " " + max.apply(all));`, ['1000 1000', '505 505', '10 1000', '505 1000'], 3, 'The mean of the maxima (or percentiles) of two servers describes neither of them.'],
  ['o', `int limit = 3, waiting = 0, rejected = 0;
for (int second = 0; second < 5; second++)
  for (int i = 0; i < 4; i++) {
    if (i == 0 && waiting > 0) waiting--;                      // one is processed per second
    if (waiting < limit) waiting++; else rejected++;
  }
System.out.println(waiting + " " + rejected);`, ['3 13', '16 0', '4 12', '3 17'], 0, 'The limited queue rejects, but nobody waits for more than three seconds.'],
  ['o', `var statuses = List.of(200, 200, 500, 200, 500);
var ms = List.of(100, 120, 2, 110, 3);
double all = ms.stream().mapToInt(x -> x).average().orElse(0), ok = 0; int n = 0;
for (int i = 0; i < 5; i++) if (statuses.get(i) == 200) { ok += ms.get(i); n++; }
System.out.println(all + " " + ok / n + " " + (5 - n) * 100 / 5 + " %");`, ['110.0 67.0 40 %', '67.0 67.0 0 %', '67.0 110.0 40 %', '67.0 110.0 2 %'], 2, 'Quick errors embellish the figure. Report successes and error rate separately.'],
  ['o', `int perHour = 90_000;
double average = perHour / 3600.0;
System.out.println(average + " " + average * 3);`, ['1500.0 4500.0', '25.0 75.0', '25.0 50.0', '250.0 750.0'], 1, 'Convert the strongest hour into seconds, then a factor for peaks within the hour.'],
  ['o', `double best = 0; int at = 0;
for (int n = 1; n <= 64; n *= 2) {
  double x = n * 100 / (1 + 0.1 * (n - 1) + 0.01 * n * (n - 1));
  if (x > best) { best = x; at = n; }
}
System.out.println(at + " " + Math.round(best));`, ['64 640', '16 348', '4 282', '8 354'], 3, 'With strong contention, the peak is reached early; more users harm.'],
  ['t', 'How do you proceed when load-testing a service?', 'I begin with the goal: which operation, which load, which percentile, which limit for errors. I derive the load from the access log of the strongest hour plus a factor for peaks and growth, and I adopt the mix of operations. Then I build a scenario with pauses and varying data, in an environment with the same limits per instance and a realistic amount of data. Foreign services are replaced with realistic delays.\nI warm up, raise the load in steps with an open model and hold each step for some minutes. I observe percentiles, errors, CPU, garbage collection, connection pool and database. Where the throughput no longer rises and p95 takes off, the capacity lies. I look for the cause, change one thing and repeat. At the end the test with its assertions goes into the pipeline.'],
  ['t', 'Why percentiles instead of the average?', 'Response times are not distributed symmetrically: most are short, a few are very long. The average mixes both and yields a value that perhaps no user has experienced. With 97 requests of 20 milliseconds and three of several seconds it is just under 100 milliseconds and looks harmless. The percentile says which part of the requests was at most this slow: p50 is the typical user, p95 and p99 describe the bad cases.\nThese are not marginal: a page with 20 calls hits a one percent case in 18 percent of cases, and frequent customers meet it often. Percentiles cannot be averaged across servers or time ranges; one needs the combined distribution, for example histogram buckets. I always state them together with the load and the error rate.'],
  ['t', 'Explain the open and closed load model and coordinated omission.', 'In the closed model a fixed number of virtual users work: send, wait, think, send again. If the server becomes slower, each user sends less often, so the load falls just when things become difficult. In the open model new requests arrive at a specified rate, regardless of whether old ones are finished. That is what a public website experiences.\nIf the server stands still for a second, the closed model with one user measures one slow request. In reality many would have arrived in this second and also waited. That these are missing in the statistics is called coordinated omission: generator and server coordinate unintentionally. The remedy is an open model, or measuring from the planned instead of the actual start. A closed model is right where the number of users really is limited.'],
  ['t', 'What does Little’s law tell you, and how do you use it?', 'It connects three quantities of a stable system: the average number of requests in the system equals the arrival rate multiplied by the average time spent. With 200 per second and 250 milliseconds, 50 are in progress at the same time. It needs no assumption about the distribution.\nI use it for sizes. The number of busy database connections is the rate multiplied by the time a transaction holds the connection; so I see at once why a slow foreign call within a transaction exhausts the pool. For threads it is the same. In load tests it shows how many virtual users are needed for a rate, and whether the generator can create it at all. And it exposes contradictory reports: if throughput, response time and concurrency do not fit together, something was measured wrongly.'],
  ['t', 'Response times explode although the CPU is not fully used. How do you find the cause?', 'If the CPU is idle, the threads are waiting. First I look at the metrics of the connection pool: active at the maximum and many pending means that connections are held too long or there are too few. Then the thread pool of the server, the response times of foreign services and the slow queries of the database. Three thread dumps at intervals of ten seconds show where many threads are standing: in getConnection, in a socket read or at a lock.\nFrequent causes are an HTTP call within a transaction, a missing index, N+1 queries, a client without a timeout or a central synchronized block. I change one thing and measure again. Simply enlarging the pool is rarely the solution, because the queue then forms in the database. Tracing helps to see the share of each step for individual slow requests.'],
  ['t', 'Which kinds of performance tests are there, and what do they answer?', 'A load test applies the expected peak and answers whether the goal is met. A stress test goes beyond, until something gives way, and shows what breaks first and whether the system recovers. A spike test jumps within seconds to a multiple and tests scaling, queues and rejection. A soak test runs with normal load for hours and finds leaks, growing tables and full disks.\nA small smoke test with a few users runs with every build and finds gross regressions such as a missing index. All of these consider the entire system. A micro-benchmark with JMH, on the other hand, measures a single method and only helps when a profile has already shown that this method matters. I begin with the load test for the most important business path.'],
  ['t', 'Why does the response time rise so steeply at high utilisation, and what follows from this?', 'Requests arrive irregularly and need different amounts of time. The busier the worker, the more probable it is that a new request has to queue. In the simplest model the response time is the service time divided by one minus the utilisation: at 50 percent double, at 90 percent tenfold, at 99 percent a hundredfold. Nothing is faulty here, it is pure queueing.\nIt follows that I plan for 60 to 70 percent, so that fluctuations and the failure of an instance can be absorbed. Scaling must begin before the bend, not at 95 percent. Queues need a limit: it is better to reject some requests quickly with 503 than to let all wait for a minute. And reducing the service time is worth double, since it shortens the work and the queue at the same time.'],
  ['t', 'Which mistakes falsify load tests?', 'The generator runs on the same machine as the application or is itself at its limit. The database contains a few rows, so that a missing index goes unnoticed. All users ask for the same product, which comes from the cache. The warm-up is included in the result. Errors are not evaluated, although a quick 500 improves the times. The load model is closed although the reality is open.\nAdded to these are organisational errors: a goal is missing, only one run was carried out, several things were changed between two runs, or a foreign service was tested along. I therefore check the test itself first: does the generator reach the planned rate, are the answers right, do two runs agree? Only then do I interpret the numbers. And I never test foreign systems without permission.'],
  ['t', 'Gatling, k6 or JMeter: how do you choose?', 'All three can generate load, know open and closed models, percentiles and limits that let the build fail. Gatling fits a Java team: the simulation is Java or Kotlin code, lies in the same repository, runs with Maven or Gradle and provides very good reports. k6 is a single program with tests in JavaScript, quickly installed and simple in every pipeline, good for teams with several languages.\nJMeter has a graphical interface and supports many protocols, such as JDBC or JMS. Its plans are XML and hard to review, and measurements must run on the command line. I would decide by what the team can read and maintain. More important than the tool are a clear goal, a suitable model and realistic data.'],
  ['t', 'How do you integrate performance tests into the delivery process?', 'In stages. With each merge a short run with low load, one or two minutes, which finds gross regressions, with generous limits so that it does not fail at random. At night or weekly the real load test in a stable environment, with assertions for percentiles and errors. Before major events a stress and spike test by hand.\nBecause environments fluctuate, I compare not only with the fixed limit but also with the course of the last weeks; a slow deterioration is thus visible. The results are stored together with version and configuration. In production I measure the same percentiles with Micrometer, since the truth is there, and use a gradual rollout that stops automatically if p95 or the error rate gets worse. The test then checks above all the changes that would be dangerous.'],
  ['c', 'Percentiles', 'Write class `Stats` with `static long percentile(List<Long> values, double p)` by the nearest-rank method (smallest value for which at least p % of the values are less than or equal; p = 0 gives the minimum, p = 100 the maximum) and `static String report(List<Long> values)` with the form `n=4 p50=2 p95=9 max=9`. The list handed over must **not** be changed. An empty list leads to `IllegalArgumentException`, likewise p outside of 0 to 100.', `import java.util.*;
class Stats {
  static long percentile(List<Long> values, double p) {
    Collections.sort(values);
    return values.get((int) (p / 100 * values.size()));
  }
  static String report(List<Long> v) { return "n=" + v.size(); }
}`, `var v = List.of(9L, 1L, 3L, 2L);
checkEq(2L, Stats.percentile(v, 50), "p50");
checkEq(3L, Stats.percentile(v, 75), "p75");
checkEq(9L, Stats.percentile(v, 75.1), "just above");
checkEq(1L, Stats.percentile(v, 0), "minimum");
checkEq(9L, Stats.percentile(v, 100), "maximum");
checkEq("n=4 p50=2 p95=9 max=9", Stats.report(v), "report");
checkEq(7L, Stats.percentile(List.of(7L), 99), "one value");
int bad = 0;
try { Stats.percentile(List.of(), 50); } catch (IllegalArgumentException e) { bad++; }
try { Stats.percentile(v, 101); } catch (IllegalArgumentException e) { bad++; }
checkEq(2, bad, "refused");`, `import java.util.*;
class Stats {
  static long percentile(List<Long> values, double p) {
    if (values.isEmpty() || p < 0 || p > 100) throw new IllegalArgumentException("no values or p out of range");
    var s = values.stream().sorted().toList();
    return s.get(Math.max(0, (int) Math.ceil(p / 100 * s.size()) - 1));
  }
  static String report(List<Long> v) {
    return "n=" + v.size() + " p50=" + percentile(v, 50) + " p95=" + percentile(v, 95) + " max=" + percentile(v, 100);
  }
}`],
  ['c', 'Simulate an open load', 'Write class `Queue1` with `static List<Long> times(int requests, long every, long service, int workers)`. Request `i` arrives at the time `i * every`, is taken by the worker that is free **first**, and needs `service` ms. The result contains, for each request, the time from arrival to completion (waiting time included), in the order of arrival.', `import java.util.*;
class Queue1 {
  static List<Long> times(int requests, long every, long service, int workers) {
    return Collections.nCopies(requests, service);
  }
}`, `checkEq(List.of(10L, 10L, 10L), Queue1.times(3, 20, 10, 1), "enough time");
checkEq(List.of(15L, 20L, 25L, 30L), Queue1.times(4, 10, 15, 1), "the queue grows");
checkEq(List.of(15L, 15L, 15L, 15L), Queue1.times(4, 10, 15, 2), "two workers suffice");
checkEq(List.of(10L, 10L, 20L, 20L, 30L), Queue1.times(5, 0, 10, 2), "all at once");
checkEq(List.of(), Queue1.times(0, 1, 1, 1), "none");
checkEq(100_000, Queue1.times(100_000, 1, 3, 4).size(), "large");`, `import java.util.*;
class Queue1 {
  static List<Long> times(int requests, long every, long service, int workers) {
    var free = new PriorityQueue<Long>();
    for (int i = 0; i < workers; i++) free.add(0L);
    var out = new ArrayList<Long>();
    for (int i = 0; i < requests; i++) {
      long arrival = i * every, end = Math.max(arrival, free.remove()) + service;
      free.add(end);
      out.add(end - arrival);
    }
    return out;
  }
}`],
  ['c', 'Find the capacity', 'Write class `Capacity` with `record Step(int rate, double p95, double errors)` and `static int find(List<Step> steps, double maxP95, double maxErrors)`. The result is the highest rate at which **this and all lower** rates meet both limits (less than or equal). The steps come in any order. If even the lowest one does not meet them, or the list is empty, 0.', `import java.util.*;
class Capacity {
  record Step(int rate, double p95, double errors) { }
  static int find(List<Step> steps, double maxP95, double maxErrors) {
    return steps.stream().filter(s -> s.p95() < maxP95).mapToInt(Step::rate).max().orElse(0);
  }
}`, `var s = List.of(new Capacity.Step(100, 900, 0), new Capacity.Step(25, 80, 0), new Capacity.Step(50, 120, 0), new Capacity.Step(75, 300, 0.1));
checkEq(75, Capacity.find(s, 300, 0.1), "limits included");
checkEq(50, Capacity.find(s, 299, 0.1), "p95 decides");
checkEq(50, Capacity.find(s, 300, 0.05), "errors decide");
checkEq(0, Capacity.find(s, 10, 1), "nothing meets the goal");
checkEq(0, Capacity.find(List.of(), 10, 1), "empty");
var fastErrors = List.of(new Capacity.Step(10, 50, 0), new Capacity.Step(20, 500, 0), new Capacity.Step(30, 5, 0));
checkEq(10, Capacity.find(fastErrors, 100, 1), "a later good step does not count");`, `import java.util.*;
class Capacity {
  record Step(int rate, double p95, double errors) { }
  static int find(List<Step> steps, double maxP95, double maxErrors) {
    int best = 0;
    for (Step s : steps.stream().sorted(Comparator.comparingInt(Step::rate)).toList()) {
      if (s.p95() > maxP95 || s.errors() > maxErrors) break;
      best = s.rate();
    }
    return best;
  }
}`],
],
};
