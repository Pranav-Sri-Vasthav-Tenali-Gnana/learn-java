import { lesson } from '../mk.js';

export default {
'spring-test-basics': lesson({
  min: 25,
  learn: ['Decide which test needs a Spring context at all', 'Use @SpringBootTest with the right web environment', 'Explain the context cache and what its key consists of', 'Replace beans with @MockitoBean and know the price', 'Keep the database clean with rollback, and know its limits', 'Repair a test suite that takes twenty minutes'],
  met: ['Test class', 'Context', 'Cost'],
  boxes: [['test', 'Test class', 'check', '@SpringBootTest'], ['cache', 'Context cache', 'layers', 'key → context'], ['ctx', 'Context', 'gear', 'all beans, seconds'], ['mock', 'Replaced beans', 'cut', '@MockitoBean']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONTEXTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The test suite takes twenty minutes. Nobody runs it any more',
      p: ['A project has 150 test classes, all with `@SpringBootTest`. The logs show the Spring banner forty times: the application is started forty times, each time for twenty seconds. So the developers push without testing, the pipeline finds the errors half an hour later, and by then three other changes are on top.',
        'The tests themselves take almost no time; the starts do. Whoever knows when Spring **reuses** a context and when it starts a new one can often cut such a suite to a tenth without deleting a single test. The second program shows it with eight classes and counts the starts.'],
      c: ['key', 'Not the tests are slow, the context starts are. Count them.'], on: ['test'], bad: ['ctx'], o: { mem: { c: ['150 classes', '40 starts', '× 20 s = 13 min'], hl: [1] } }, note: 'grep -c "Starting ShopApplicationTests" build.log', m: ['150', '40 starts', '13 min'], hub: [['rest', 'api-testing']] },
    { tag: 'CONCEPT', n: 'Without Spring', h: 'Most tests need no Spring',
      p: ['Constructor injection has a pleasant consequence: `new PriceService(rates, 10)` works without a container. The calculation of a price, a discount or a state change is tested this way in a millisecond, with a mock or a small fake for the `RateClient`. A hundred of these run faster than a single context start.',
        'You need a context when Spring itself is part of the question: is the bean found, is the URL mapped, is the property bound, does the transaction roll back, does the query fit the database? The rule of thumb is a pyramid: many tests without Spring, fewer with a slice of the context, few with everything.'],
      c: ['tip', 'First ask: would new …() be enough here?'], on: ['test'], dim: ['ctx', 'cache'], o: { mem: { c: ['unit: 1 ms', 'slice: 1–3 s once', 'full: 5–20 s once'], hl: [0] } }, note: 'var service = new PriceService(currency -> 110, 10);', m: ['PriceServiceTest', 'none', '1 ms'], hub: [['py', 'testing-deep']],
      table: [['Question', 'Test'], ['Is the price right?', 'plain JUnit'], ['Is the URL mapped, is the JSON right?', '@WebMvcTest'], ['Does the query work?', '@DataJpaTest'], ['Do all parts fit together?', '@SpringBootTest'], ['Does it start in production?', 'smoke test after deployment']] },
    { tag: 'CONCEPT', n: '@SpringBootTest', h: 'Starts the real application inside the test',
      p: ['The annotation searches upwards from the package of the test for a class with `@SpringBootApplication` and starts it with all auto-configuration. The test instance then gets its fields from the context through `@Autowired`. The connection to JUnit is made by the `SpringExtension`, already contained in the annotation.',
        '`webEnvironment` decides about the server. `MOCK` (default) creates a web context without a port, for `MockMvc`. `RANDOM_PORT` starts a real Tomcat on a free port, so several builds can run side by side. `DEFINED_PORT` uses the configured one, usually a mistake in CI. `NONE` creates no web part, enough for services, as in the first program.'],
      c: ['tip', 'RANDOM_PORT instead of a fixed port: otherwise two builds on one machine collide.'], on: ['test', 'ctx'], f: [['test', 'ctx', 'good', 'start']], o: { mem: { c: ['MOCK', 'RANDOM_PORT', 'DEFINED_PORT', 'NONE'], hl: [0] } }, note: '@SpringBootTest(webEnvironment = RANDOM_PORT)', m: ['any', 'everything', 'seconds'],
      table: [['webEnvironment', 'Server', 'For'], ['MOCK', 'no', 'MockMvc, the default'], ['RANDOM_PORT', 'yes, free port', 'real HTTP'], ['DEFINED_PORT', 'yes, server.port', 'rarely'], ['NONE', 'no web part', 'services, jobs']] },
    { tag: 'THEORY', n: 'The cache', h: 'Equal configuration, same context',
      p: ['Spring keeps each started context in a static map until the JVM ends. The **key** is the merged configuration of the test class: configuration classes, active profiles, properties, initialisers, dynamic property sources and replaced beans. If the next class has an equal key, it gets the finished context, in microseconds.',
        'In the second program T1 and T2 have the same configuration and share context A. T3 sets a property: context B. T4 activates a profile: C. T5 replaces a bean: D. T6 has the same property as T3 and therefore gets B from the cache. So it is not the number of classes that counts but the number of **different** configurations.'],
      c: ['key', 'Any difference in properties, profiles or mocks means a new context.'], on: ['cache', 'ctx'], f: [['test', 'cache', 'good', 'key'], ['cache', 'ctx', 'good', 'only if new']], o: { mem: { c: ['A: T1 T2', 'B: T3 T6', 'C: T4', 'D: T5'], hl: [1] } }, note: 'key = classes + profiles + properties + mocks + …', m: ['T1, T2', 'A', '1 start'] },
    { tag: 'PROBLEM', n: 'Cache killers', h: 'What makes a suite slow',
      p: ['Four habits create ever new keys. Each class has its own combination of `@MockitoBean` fields. Each class sets its own `properties`. Profiles are activated here and there. And `@DirtiesContext` throws the context away: T7 uses A and marks it as dirty, so T8 with the same configuration has to start E.',
        'The third program calculates it: 60 classes with the same configuration need 8 seconds, with mixed mocks and properties 168. The cache also holds at most 32 contexts; with 40 variants in turn not a single hit remains. Every context additionally keeps its connection pool and its threads, so the build may even run out of database connections.'],
      c: ['warn', '@DirtiesContext is almost always a plaster on a test that does not clean up.'], on: ['cache'], bad: ['ctx', 'mock'], o: { mem: { c: ['1 variant: 8 s', '21 variants: 168 s'], hl: [1] } }, note: 'own mocks + properties: 60 test classes, 21 starts, 168 s', m: ['60', '21 starts', '168 s'] },
    { tag: 'SOLUTION', n: 'One base', h: 'A common base for all integration tests',
      p: ['Collect everything that integration tests need in **one** place: an abstract class or your own annotation `@IntegrationTest` with `@SpringBootTest`, the profile, the containers and the few mocks for foreign systems. All classes use exactly that. In the calculation, 21 starts turn into one.',
        'Whoever needs a special property should ask whether the test needs a context at all; usually an object created with `new` is enough. To find the culprits, switch on the log `org.springframework.test.context.cache=DEBUG`: it prints size, hits and misses after each class. A number in the build that may not exceed, say, five starts keeps the suite fast in the long term.'],
      c: ['tip', 'logging.level.org.springframework.test.context.cache=DEBUG shows hits and misses.'], on: ['test', 'cache', 'ctx'], f: [['test', 'cache', 'good', 'same key']], o: { mem: { c: ['@IntegrationTest', '→ 1 context', '60 classes'], hl: [1] } }, note: '@SpringBootTest @ActiveProfiles("test") @Import(Containers.class) @interface IntegrationTest { }', m: ['60', '1 start', '8 s'] },
    { tag: 'CONCEPT', n: '@MockitoBean', h: 'Replacing a bean inside the context',
      p: ['`@MockitoBean RateClient rates` replaces the bean of this type with a Mockito mock, in the context, for all beans that inject it. In the first program `HttpRateClient` would throw an exception; `PriceService` gets the mock instead. After each test method the mock is reset automatically: the second test sees 0 instead of 110.',
        '`@MockitoBean` is part of Spring Framework since 6.2 and replaces `@MockBean` of Boot, which was deprecated in 3.4 and **removed in Boot 4**. `@MockitoSpyBean` wraps the real bean, so that single methods can be changed or observed. `@TestBean` takes the replacement from a static method, without Mockito, good for a fake or a fixed `Clock`.'],
      v: 'Spring 6.2 · Boot 4: @MockBean removed', c: ['key', '@MockitoBean replaces in the context; @Mock is only a field without Spring.'], on: ['mock', 'ctx'], f: [['mock', 'ctx', 'good', 'replaces']], o: { mem: { c: ['HttpRateClient ✗', 'mock ✓', 'reset after each test'], hl: [1] } }, note: '@MockitoBean RateClient rates;   when(rates.cents("EUR")).thenReturn(110);', m: ['PriceServiceTest', 'own key', '1 more start'],
      table: [['Annotation', 'Effect'], ['@Mock', 'a mock, Spring knows nothing of it'], ['@MockitoBean', 'mock replaces the bean'], ['@MockitoSpyBean', 'real bean, observable'], ['@TestBean', 'replacement from a static method'], ['@MockBean', 'old, gone since Boot 4']] },
    { tag: 'CASE', n: 'Too many mocks', h: 'A context test in which everything is a mock',
      p: ['A test class with `@SpringBootTest` and seven `@MockitoBean` fields starts the whole application to replace it afterwards. What remains is one service and seven mocks: a unit test that takes ten seconds and has a context key of its own. With `new OrderService(…)` and seven Mockito mocks it would run in a millisecond.',
        'Replace beans only at the **border** of the system: the payment provider, the mail server, the clock. Everything of your own should be real in an integration test, because the interplay is what it checks. A mock of your own repository says nothing about whether the query works. For foreign HTTP services, WireMock is better, since your client is then tested as well.'],
      c: ['warn', 'Seven mocks in the context: write a unit test instead.'], on: ['test'], bad: ['mock', 'ctx'], o: { mem: { c: ['1 real', '7 mocks', '10 s'], hl: [1] } }, note: 'mock what you do not own and cannot start', m: ['OrderServiceTest', 'own context', '10 s for nothing'], hub: [['rest', 'contract-testing']] },
    { tag: 'CONCEPT', n: 'Configuration', h: 'Properties, profiles and test configuration',
      p: ['`src/test/resources/application.properties` **replaces** the file in `main` completely, since both have the same path in the class path. Usually `application-test.properties` with `@ActiveProfiles("test")` is meant: it only overrides individual values. `properties = "shop.fee=0"` applies to one class and has the highest precedence, but costs a context.',
        'Beans just for tests go into a class with `@TestConfiguration`. It is not found by the component scan and is included with `@Import`; as a nested static class it applies automatically. A nested `@Configuration` class, on the other hand, **replaces** the search for the application, and suddenly all beans are missing. Values that are known only at run time come through `@DynamicPropertySource`.'],
      c: ['warn', 'Same file name in test/resources: the one from main is ignored entirely.'], on: ['test', 'ctx'], o: { mem: { c: ['application.properties', 'application-test.properties', 'properties = …'], hl: [2] } }, note: '@SpringBootTest(properties = "shop.fee=0")', m: ['FreeShippingTest', 'own key', '1 start'] },
    { tag: 'CONCEPT', n: 'Rollback', h: '@Transactional on a test rolls back at the end',
      p: ['A test method with `@Transactional` runs in a transaction that is **rolled back** afterwards. The next test finds a clean database, without any deletion. That is quick and convenient, and `@DataJpaTest` does it by default.',
        'But it changes what you are testing. Without a commit no deferred constraint is checked and no `@TransactionalEventListener` runs. Lazy loading works in the test because the session is open, and fails in production. With `RANDOM_PORT` the request runs on another thread with a transaction of its own: nothing is rolled back there, and the test’s uncommitted data are invisible. So for full tests, clean up explicitly, for example with `@Sql` or a `TRUNCATE` before each test.'],
      c: ['warn', 'RANDOM_PORT + @Transactional: the server works in another transaction, nothing is rolled back.'], on: ['test'], bad: ['ctx'], o: { mem: { c: ['test thread: T1 (rollback)', 'Tomcat thread: T2 (commit)'], hl: [1] } }, note: '@Transactional class OrderIT { … }   // no commit, no AFTER_COMMIT', m: ['OrderIT', 'shared', 'clean or not?'], hub: [['fast', 'test-database']] },
    { tag: 'PROBLEM', n: 'Order', h: 'Tests that only fail together',
      p: ['Because the context is shared, its **state** is shared too: singletons with fields, caches, static variables, rows in the database, the system clock. Test A fills a cache, test B expects it empty. Alone both are green, together red, and on the build server the order is different. This is the most expensive kind of error, since nobody can reproduce it.',
        'The first reflex is `@DirtiesContext`. It helps and costs a start each time. Better: remove the state. Clear caches in `@BeforeEach`, use new ids for each test, inject a `Clock`, keep no fields in singletons. JUnit can run classes and methods in random order; whoever switches this on early finds such dependencies while they are small.'],
      c: ['tip', 'Random order in JUnit reveals hidden dependencies early.'], on: ['ctx'], bad: ['test'], o: { mem: { c: ['A fills the cache', 'B expects it empty'], hl: [1] } }, note: 'junit.jupiter.testmethod.order.default = org.junit.jupiter.api.MethodOrderer$Random', m: ['A then B', 'shared', 'red'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'What is asked about Spring tests',
      p: ['“What is the difference between `@Mock`, `@MockitoBean` and `@InjectMocks`?” `@Mock` and `@InjectMocks` belong to Mockito and need no Spring; `@MockitoBean` replaces a bean in the context. “When do you use `@SpringBootTest`, when `@WebMvcTest`?” Everything together against one layer, see the next lesson.',
        '“Your integration tests take 20 minutes. What do you do?” Measure starts, standardise the configuration, remove `@DirtiesContext`, turn context tests without need into unit tests, share containers, and only then parallelise. Name the context cache, and the question is won. Many candidates only say “more hardware”.'],
      c: ['tip', 'Say “context cache” and “key”. That is what the question is about.'], on: ['cache'], o: { mem: { c: ['measure', 'one base', 'no @DirtiesContext', 'unit tests', 'then parallel'], hl: [0] } }, note: 'starts × seconds = most of the build time', m: ['150', '40 → 3', '13 → 1 min'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program runs real JUnit tests from a `main` method and shows a replaced bean, the reset and a deliberately wrong expectation. The second makes the context cache visible, the third calculates what variants cost and runs in the browser: change the numbers to those of your project.',
        'If you remember one sentence: a Spring test is as expensive as the number of different configurations, not the number of tests.'],
      c: ['key', 'Few configurations, few mocks, no @DirtiesContext.'], on: ['test', 'cache', 'ctx', 'mock'], o: { mem: { c: ['unit', 'slice', 'full'], hl: [0] } }, note: 'new …()  >  slice  >  @SpringBootTest', m: ['many', 'few', 'fast'],
      table: [['Situation', 'Take'], ['Logic', 'new, without Spring'], ['Foreign system', '@MockitoBean or WireMock'], ['Fixed time', '@TestBean Clock'], ['Beans for tests', '@TestConfiguration + @Import'], ['Clean database', 'rollback, or @Sql with a real server'], ['Suite too slow', 'count contexts']] },
  ],
  code: { title: 'JAVA', name: 'BootTests.java', note: 'Two test classes with @MockitoBean, started from main; one expectation is wrong on purpose.', lib: 'Spring Boot 4.2 + JUnit 6 + Mockito',
    src: `package shop;

import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.launcher.listeners.*;
import org.springframework.beans.factory.annotation.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.stereotype.*;
import org.springframework.test.context.bean.override.mockito.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
import static org.mockito.Mockito.*;

@SpringBootApplication
class ShopApplication { }

interface RateClient { int cents(String currency); }
@Component class HttpRateClient implements RateClient {
  public int cents(String currency) { throw new IllegalStateException("no network in tests"); }
}
@Service class PriceService {
  static int created;
  private final RateClient rates; private final int fee;
  PriceService(RateClient rates, @Value("\${shop.fee:10}") int fee) { this.rates = rates; this.fee = fee; created++; }
  int price(int amount, String currency) { return amount * rates.cents(currency) / 100 + fee; }
}

@SpringBootTest(classes = ShopApplication.class, webEnvironment = SpringBootTest.WebEnvironment.NONE)
class PriceServiceTest {
  @Autowired PriceService prices;
  @MockitoBean RateClient rates;                                      // replaces the real bean in the context

  @Test void usesTheRate() {
    when(rates.cents("EUR")).thenReturn(110);
    assertThat(prices.price(1_000, "EUR")).isEqualTo(1_110);
    verify(rates).cents("EUR");
  }
  @Test void mocksAreResetAfterEachTest() {
    assertThat(prices.price(1_000, "EUR")).isEqualTo(10);              // no stubbing left: 0
  }
}

@SpringBootTest(classes = ShopApplication.class, webEnvironment = SpringBootTest.WebEnvironment.NONE, properties = "shop.fee=0")
class FreeShippingTest {
  @Autowired PriceService prices;
  @MockitoBean RateClient rates;
  @Test void withoutFee() {
    when(rates.cents("USD")).thenReturn(100);
    assertThat(prices.price(500, "USD")).isEqualTo(501);               // wrong on purpose
  }
}

public class Main {
  static void run(Class<?>... tests) {
    var summary = new SummaryGeneratingListener();
    var selectors = Arrays.stream(tests).map(c -> selectClass(c)).toList();
    LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectors).build(), summary);
    var s = summary.getSummary();
    System.out.println("tests " + s.getTestsStartedCount() + ", ok " + s.getTestsSucceededCount() + ", failed " + s.getTestsFailedCount());
    s.getFailures().forEach(f -> System.out.println(f.getTestIdentifier().getDisplayName() + ": " + f.getException().getMessage().strip().replaceAll("\\\\s+", " ")));
  }
  public static void main(String[] args) {
    run(PriceServiceTest.class, FreeShippingTest.class);
    System.out.println("PriceService was created " + PriceService.created + " times");
  }
}`,
    out: `tests 3, ok 2, failed 1
withoutFee(): expected: 501 but was: 500
PriceService was created 2 times` },
  codes: [
    { title: 'JAVA', name: 'ContextCacheTests.java', note: 'Eight test classes, five contexts: which one is reused?', lib: 'Spring Boot 4.2 + JUnit 6 + Mockito',
    src: `package shop;

import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.*;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.*;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

class Clock { }
class Started { static int count; Started() { count++; } }

@Configuration @Import({Clock.class, Started.class})
class Config { }

abstract class Base {
  static final Map<Integer, Character> SEEN = new LinkedHashMap<>();
  @Autowired ApplicationContext ctx;
  @Test void which() {
    char name = SEEN.computeIfAbsent(System.identityHashCode(ctx), k -> (char) ('A' + SEEN.size()));
    System.out.println(getClass().getSimpleName() + " runs in context " + name);
  }
}
@SpringJUnitConfig(Config.class) class T1 extends Base { }
@SpringJUnitConfig(Config.class) class T2 extends Base { }
@SpringJUnitConfig(Config.class) @TestPropertySource(properties = "x=1") class T3 extends Base { }
@SpringJUnitConfig(Config.class) @ActiveProfiles("test") class T4 extends Base { }
@SpringJUnitConfig(Config.class) class T5 extends Base { @MockitoBean Clock clock; }
@SpringJUnitConfig(Config.class) @TestPropertySource(properties = "x=1") class T6 extends Base { }
@SpringJUnitConfig(Config.class) @DirtiesContext class T7 extends Base { }
@SpringJUnitConfig(Config.class) class T8 extends Base { }

public class Main {
  public static void main(String[] args) {
    var launcher = LauncherFactory.create();
    for (Class<?> t : new Class<?>[] {T1.class, T2.class, T3.class, T4.class, T5.class, T6.class, T7.class, T8.class})
      launcher.execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(t)).build());
    System.out.println("contexts started: " + Started.count);
  }
}`,
    out: `T1 runs in context A
T2 runs in context A
T3 runs in context B
T4 runs in context C
T5 runs in context D
T6 runs in context B
T7 runs in context A
T8 runs in context E
contexts started: 5` },
    { title: 'JAVA', name: 'CacheModel.java', note: 'What different configurations cost, calculated in plain Java.', noviz: true,
    src: `import java.util.*;
import java.util.function.*;

class ContextCache {                                                 // the idea of Spring’s test context cache
  record Key(Set<String> classes, Set<String> profiles, Map<String, String> properties, Set<String> mocks) { }
  final Map<Key, Integer> cache; int started, hits;
  ContextCache(int maxSize) {
    cache = new LinkedHashMap<>(16, 0.75f, true) {                    // least recently used goes first
      @Override protected boolean removeEldestEntry(Map.Entry<Key, Integer> e) { return size() > maxSize; }
    };
  }
  int get(Key k) {
    Integer c = cache.get(k);
    if (c != null) { hits++; return c; }
    cache.put(k, ++started);
    return started;
  }
}

public class Main {
  static ContextCache.Key key(String mocks, String... properties) {
    var p = new TreeMap<String, String>();
    for (String s : properties) p.put(s.split("=")[0], s.split("=")[1]);
    return new ContextCache.Key(Set.of("ShopApplication"), Set.of("test"), p, mocks.isEmpty() ? Set.of() : Set.of(mocks.split(",")));
  }
  static void run(String label, int secondsPerStart, List<ContextCache.Key> classes, int size) {
    var c = new ContextCache(size);
    classes.forEach(c::get);
    System.out.println(label + ": " + classes.size() + " test classes, " + c.started + " starts, " + c.hits + " hits, " + c.started * secondsPerStart + " s");
  }
  public static void main(String[] args) {
    var same = Collections.nCopies(60, key(""));
    var mixed = new ArrayList<ContextCache.Key>();
    String[] mocks = {"mail", "rates", "mail,rates", "clock", "", "payment"};
    for (int i = 0; i < 60; i++) mixed.add(i % 4 == 0 ? key(mocks[i % 6], "port=" + i) : key(mocks[i % 6]));
    run("everybody the same    ", 8, same, 32);
    run("own mocks + properties", 8, mixed, 32);
    var base = mixed.stream().map(k -> key("clock,mail,payment,rates")).toList();
    run("one common base class ", 8, base, 32);
    var forty = new ArrayList<ContextCache.Key>();
    for (int round = 0; round < 2; round++) for (int i = 0; i < 40; i++) forty.add(key("", "n=" + i));
    run("40 variants, cache 32 ", 8, forty, 32);
  }
}`,
    out: `everybody the same    : 60 test classes, 1 starts, 59 hits, 8 s
own mocks + properties: 60 test classes, 21 starts, 39 hits, 168 s
one common base class : 60 test classes, 1 starts, 59 hits, 8 s
40 variants, cache 32 : 80 test classes, 80 starts, 0 hits, 640 s` },
  ],
  quiz: [
    ['Two test classes are identical except for `properties = "x=1"` in one of them. How many contexts are started?', ['1', '0', '2', 'It depends on the order'], 2, 'Properties are part of the cache key.'],
    ['What replaces `@MockBean` in Boot 4?', ['@MockitoBean', '@Mock', '@TestBean only', '@InjectMocks'], 0, 'From org.springframework.test.context.bean.override.mockito.'],
    ['A test with RANDOM_PORT and `@Transactional` posts an order. What about the row afterwards?', ['Rolled back', 'It stays in the database', 'It was never written', 'It is locked'], 1, 'The server thread commits its own transaction.'],
  ],
  cheat: ['Logic: test with new, no Spring.', 'webEnvironment: MOCK (default), RANDOM_PORT, NONE.', 'Cache key: classes, profiles, properties, mocks, dynamic sources; at most 32 contexts.', 'One base class or annotation for all integration tests.', '@MockitoBean (Spring 6.2) replaces @MockBean, reset after each test.', '@DirtiesContext = new start.', '@Transactional on tests: rollback, no AFTER_COMMIT.', 'application.properties in test hides the one in main.'],
}),
'test-slices': lesson({
  min: 25,
  learn: ['Say what a test slice loads and what it leaves out', 'Test a controller with @WebMvcTest, including errors and advice', 'Test queries with @DataJpaTest and avoid the traps of flush and first-level cache', 'Check JSON with @JsonTest and HTTP clients with @RestClientTest', 'Repair “no qualifying bean” in a slice', 'Choose between unit test, slice and full context'],
  met: ['Slice', 'Loaded', 'You supply'],
  boxes: [['web', '@WebMvcTest', 'globe', 'controller, advice, JSON'], ['data', '@DataJpaTest', 'db', 'repositories, transaction'], ['json', '@JsonTest', 'code', 'mapper, @JsonComponent'], ['client', '@RestClientTest', 'route', 'one HTTP client']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BEANS IN THE CONTEXT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Does it need the whole application to test one URL?',
      p: ['You want to know whether `GET /books/abc` returns 400 instead of 500. With `new BookController(…)` you cannot find out, because the conversion of the path, the JSON and the error handling lie outside of the class. With `@SpringBootTest` you start database, security, messaging and scheduler to test one line.',
        'In between are **test slices**: Boot starts only the part of the auto-configuration that belongs to one layer, plus your classes of this layer. The application under test is real where it matters, and absent elsewhere. This lesson shows the four most important slices with programs that print which beans are really there.'],
      c: ['key', 'A slice = one layer real, the rest missing.'], on: ['web'], dim: ['data', 'json', 'client'], o: { mem: { c: ['unit: 1 object', 'slice: 1 layer', 'full: everything'], hl: [1] } }, note: 'GET /books/abc → 400 or 500?', m: ['web layer', 'some beans', 'the rest'] },
    { tag: 'CONCEPT', n: '@WebMvcTest', h: 'Controller, advice, converters, but no service',
      p: ['`@WebMvcTest(BookController.class)` loads the MVC infrastructure, this controller, all `@ControllerAdvice` classes, converters, filters and web configuration. The output of the first program lists it: `BookController=true, Errors=true`, but `OtherController`, `BookRepository` and the `@Component` are missing. Without a class in the brackets, all controllers are loaded.',
        'The controller needs a `BookService`, which is not part of the slice. So you supply a mock with `@MockitoBean` and determine its answers. What is tested is everything between HTTP and the service call: URL, conversion, validation, status, JSON, headers, error format. This is quite a lot, and in most applications it is the place with the most small errors.'],
      c: ['tip', 'Always name the controller: otherwise you need mocks for all of them.'], on: ['web'], f: [['web', 'web', 'good', 'MockMvc']], o: { mem: { c: ['BookController ✓', 'Errors ✓', 'OtherController ✗', 'BookRepository ✗', 'Startup ✗'], hl: [0, 1] } }, note: '@WebMvcTest(BookController.class)', m: ['web', 'controller + advice', '@MockitoBean BookService'], hub: [['rest', 'api-testing']] },
    { tag: 'CASE', n: 'What to check', h: 'A good controller test asks unpleasant questions',
      p: ['The happy path is one test. More interesting are the others: unknown id gives 404 with a readable body, text instead of a number gives 400, missing required fields give 400 with the field name, wrong `Content-Type` gives 415, without rights 403. The first program checks the first three; the advice turns the exception into a `ProblemDetail`.',
        'Do not check that `books.find(7)` was called; the result already proves it. And do not repeat the business rules here: whether the price is right is tested in the unit test of the service. With Spring Security on the class path the slice also loads your filter chain, so a test without `@WithMockUser` gets 401 or 403. That is not a nuisance, it is the test of your rules.'],
      c: ['key', 'Test the translation: HTTP in, HTTP out, exceptions into status codes.'], on: ['web'], o: { mem: { c: ['/books/7 → 200', '/books/8 → 404', '/books/abc → 400'], hl: [1, 2] } }, note: 'mvc.perform(get("/books/8")).andExpect(status().isNotFound())', m: ['web', '3 answers', 'exceptions of the mock'] },
    { tag: 'CONCEPT', n: '@DataJpaTest', h: 'Repositories with a real database',
      p: ['This slice loads entities, repositories, Hibernate, `JdbcTemplate`, Flyway or Liquibase and a `TestEntityManager`. Services and controllers are missing. By default it **replaces your data source with an embedded database** such as H2, and each test method runs in a transaction that is rolled back: the second test in the program finds 0 rows.',
        'It is worthwhile for queries you have written yourself: JPQL, native SQL, derived methods with long names. There is no need to test `findById`, Spring Data has done that. For everything that depends on the database (JSON columns, upsert, locks), H2 is a stand-in that lies; the lesson on Testcontainers shows the right way with `replace = NONE`.'],
      c: ['warn', '@DataJpaTest silently swaps your database for H2 if it is on the class path.'], on: ['data'], o: { mem: { c: ['BookRepository ✓', 'TestEntityManager ✓', 'BookService ✗'], hl: [0] } }, note: '@AutoConfigureTestDatabase(replace = Replace.NONE)', m: ['data', 'repositories, Hibernate', 'test data'], hub: [['fast', 'test-database']] },
    { tag: 'PROBLEM', n: 'Flush', h: 'Saved twice, and no error',
      p: ['`isbn` is unique. The test stores two books with the same number, and `save` does not complain. With a sequence, Hibernate already knows the id and postpones the `INSERT` until the flush; at the end of the test comes the rollback, and the statement is never sent. A test that expects the exception from `save` is red, and one without this expectation is green **although the constraint is violated**.',
        'So call `flush()` or `saveAndFlush` whenever you want to check something in the database: constraints, triggers, default values, `@Version`. JPQL queries trigger a flush by themselves before they run, native ones in Hibernate as well when used through JPA in a transaction. The program shows it: the exception comes from `books.flush()`.'],
      c: ['key', 'No flush, no SQL, no constraint. End each writing test with a flush.'], on: ['data'], bad: ['json'], o: { mem: { c: ['save 111', 'save 111', 'flush → exception'], hl: [2] } }, note: 'assertThatThrownBy(() -> books.flush()).isInstanceOf(DataIntegrityViolationException.class)', m: ['data', 'persistence context', 'flush()'] },
    { tag: 'PROBLEM', n: 'First-level cache', h: 'You are reading your own object, not the database',
      p: ['Within a transaction Hibernate returns the same object for the same id. The fourth test changes all prices to 777 by a bulk update, then reads the book: still 100, since the object comes from the persistence context. Only after `em.clear()` does it come from the table with 777.',
        'This makes many tests worthless: store, `findById`, compare. You compare an object with itself; a forgotten column or a wrong converter is not noticed. The pattern is therefore always: write, `flush`, `clear`, read. `TestEntityManager` has `persistFlushFind` for exactly this, in one call.'],
      c: ['warn', 'Without clear() the test compares the object with itself.'], on: ['data'], bad: ['client'], o: { mem: { c: ['context: 100', 'table: 777'], hl: [0] } }, note: 'em.persistFlushFind(new Book("444", 100))', m: ['data', 'same object', 'flush() + clear()'] },
    { tag: 'CONCEPT', n: '@JsonTest', h: 'The JSON is a contract, so check it directly',
      p: ['`@JsonTest` loads only the configured `JsonMapper` with your modules and `@JsonComponent` classes, and offers `JacksonTester<Invoice>`. The third program prints `{"id":7,"total_amount":19.90,"due":"2027-01-31"}`: the renamed field, the amount with two decimal places, the date as text. If someone renames the record component, this test turns red before the partner calls.',
        'Test both directions. When reading, the interesting cases are unknown fields, missing fields and dates in the wrong format. For large structures compare with a file under `src/test/resources` using `isEqualToJson("invoice.json")`; the diff in the code review then shows precisely what changes for the clients.'],
      c: ['tip', 'One @JsonTest per public message protects against accidental renaming.'], on: ['json'], o: { mem: { c: ['id', 'total_amount', 'due'], hl: [1] } }, note: 'assertThat(json.write(invoice)).extractingJsonPathStringValue("$.due").isEqualTo("2027-01-31")', m: ['JSON', 'the mapper', 'nothing'] },
    { tag: 'CONCEPT', n: '@RestClientTest', h: 'Your client without a network',
      p: ['`@RestClientTest(RateClient.class)` loads the client, the JSON part and a `RestClient.Builder` that is connected to a `MockRestServiceServer`. This one compares the request (URL, method, headers) and supplies a prepared answer. So you test what your class really contains: the address, the mapping and the handling of 404 and 500.',
        'The interception takes place in the client library; no bytes go over a socket. Timeouts, broken connections and compression are therefore not covered; for these there is WireMock. The precondition is that your class gets the `RestClient.Builder` **injected**. With `RestClient.create()` inside, nothing can be exchanged, and the test calls the internet.'],
      c: ['key', 'Inject RestClient.Builder, never RestClient.create(): otherwise the client cannot be tested.'], on: ['client'], o: { mem: { c: ['200 → 110', '404 → −1', '500 → exception'], hl: [1] } }, note: 'server.expect(requestTo("https://rates.example/rates/EUR")).andRespond(withSuccess(…))', m: ['client', 'client + JSON', 'answers'] },
    { tag: 'PROBLEM', n: 'Missing bean', h: '“No qualifying bean” is the most frequent message in slices',
      p: ['The slice loads only its kinds of classes. If the controller needs a mapper with `@Component`, the start fails. Three solutions: `@MockitoBean` if the class is a border, `@Import(BookMapper.class)` if it should be real, which is right for mappers, or make the controller simpler. If you import more than three classes, a full context is more honest.',
        'The second trap is the main class. Slices use `@SpringBootApplication` as their configuration. If `@EnableJpaAuditing`, `@EnableScheduling` or a `@ComponentScan` is on it, **every** slice gets it as well, and `@WebMvcTest` suddenly complains about a missing `entityManagerFactory`. Move such annotations into separate `@Configuration` classes; slices do not scan those.'],
      c: ['warn', 'Keep the main class bare: @Enable… belongs into its own @Configuration.'], on: ['web'], bad: ['data'], o: { mem: { c: ['@SpringBootApplication', '@EnableJpaAuditing ✗'], hl: [1] } }, note: '@WebMvcTest(BookController.class) @Import(BookMapper.class)', m: ['web', 'by type', '@Import or mock'] },
    { tag: 'THEORY', n: 'How it works', h: 'Two filters: one for auto-configuration, one for your classes',
      p: ['Each slice annotation is composed. `@BootstrapWith` sets the bootstrapper, `@OverrideAutoConfiguration(enabled = false)` switches off all auto-configuration, `@AutoConfigure…` imports a fixed list again, and a `TypeExcludeFilter` tells the component scan which of your classes may take part. For `@WebMvcTest` these are `@Controller`, `@ControllerAdvice`, `Filter`, `WebMvcConfigurer` and some more.',
        'In Boot 4 the slices were moved into modules of their own, for instance `spring-boot-webmvc-test` with the package `org.springframework.boot.webmvc.test.autoconfigure`. If an import from an old project is not found, this is the reason; the matching dependencies are called `spring-boot-starter-webmvc-test`, `…-data-jpa-test` and so on. There are more than twenty slices, also for MongoDB, Redis, JDBC and GraphQL.'],
      v: 'Boot 4: modules per slice', c: ['tip', 'Boot 4: @WebMvcTest is in spring-boot-webmvc-test, @DataJpaTest in spring-boot-data-jpa-test.'], on: ['web', 'data', 'json', 'client'], o: { mem: { c: ['auto-configuration list', 'TypeExcludeFilter'], hl: [1] } }, note: 'org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest', m: ['any', '2 filters', 'the rest'],
      table: [['Slice', 'Real', 'Missing'], ['@WebMvcTest', 'controller, advice, security', 'services, data'], ['@DataJpaTest', 'entities, repositories, SQL', 'services, web'], ['@JdbcTest', 'JdbcTemplate, transactions', 'repositories'], ['@JsonTest', 'mapper', 'everything else'], ['@RestClientTest', 'one client, mapper', 'the network']] },
    { tag: 'TRADE-OFF', n: 'Speed', h: 'Slices are only faster if there are not too many',
      p: ['A slice starts in one to three seconds instead of ten. But each `@WebMvcTest(X.class)` with other controllers and mocks has **its own key** in the context cache. Fifty controller tests with fifty contexts take two minutes; one shared full context would have taken ten seconds.',
        'That is why some teams use only two kinds: unit tests without Spring and integration tests on a single shared context with a real database. Others group: one `@WebMvcTest` base class for all controllers with all mocks. Both work. What does not work is letting each class decide for itself. Measure the number of starts, as in the last lesson.'],
      c: ['key', 'Every slice with different mocks is a further context start.'], on: ['web'], bad: ['client'], o: { mem: { c: ['50 × 2 s = 100 s', '1 × 10 s = 10 s'], hl: [1] } }, note: '50 controller tests, 50 different @MockitoBean sets', m: ['50 slices', '50 contexts', '100 s'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: '@WebMvcTest or @SpringBootTest?',
      p: ['“What is the difference?” `@WebMvcTest` starts only the web layer, with mocks for the services; it answers questions about URL, JSON and status. `@SpringBootTest` starts everything and answers whether the parts fit together. “And `@SpringBootTest` with `@AutoConfigureMockMvc`?” The whole application without a server: the usual form of an integration test.',
        '“How do you test a repository?” `@DataJpaTest`, with the real database through Testcontainers, `flush` and `clear` before reading, and only for self-written queries. If you then say on your own that a green test on H2 proves little about PostgreSQL, the interviewer knows that you have already been burnt once.'],
      c: ['tip', 'Layer question: slice. Interplay question: full context. Logic question: neither.'], on: ['web', 'data'], o: { mem: { c: ['URL, JSON, status', 'SQL, mapping', 'interplay'], hl: [0] } }, note: '@SpringBootTest @AutoConfigureMockMvc', m: ['question first', 'then the slice', 'little'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The three programs contain four slices with twelve tests, all started from `main`, so that you can see what they print. Change something in between: remove the advice, delete the `flush`, rename a component of the record, and watch which test notices.',
        'Slices are magnifying glasses for one layer. Whoever only uses them has never seen the entire picture; whoever never uses them searches for a wrong comma with the whole application running.'],
      c: ['key', 'One layer real, borders mocked, flush and clear before reading.'], on: ['web', 'data', 'json', 'client'], o: { mem: { c: ['web', 'data', 'json', 'client'], hl: [0] } }, note: 'write → flush → clear → read', m: ['4 slices', '1 layer each', 'the neighbours'],
      table: [['Question', 'Take'], ['URL, status, validation, error format', '@WebMvcTest'], ['Own query, mapping, constraint', '@DataJpaTest + real database'], ['Field names, dates, amounts', '@JsonTest'], ['Calls to another service', '@RestClientTest or WireMock'], ['Missing bean', '@MockitoBean or @Import'], ['All layers', '@SpringBootTest']] },
  ],
  code: { title: 'JAVA', name: 'WebSlice.java', note: '@WebMvcTest: which beans are loaded, and three answers of a controller.', lib: 'Spring Boot 4.2 + JUnit 6 + Mockito + JsonPath',
    src: `package shop;

import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.ApplicationContext;
import org.springframework.http.*;
import org.springframework.stereotype.*;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootApplication
class ShopApplication { }

record Book(long id, String title) { }
class NoSuchBook extends RuntimeException { }

@Service class BookService { Book find(long id) { return new Book(id, "real"); } }
@Repository class BookRepository { }
@Component class Startup { }

@RestController class BookController {
  private final BookService books;
  BookController(BookService books) { this.books = books; }
  @GetMapping("/books/{id}") Book one(@PathVariable long id) { return books.find(id); }
}
@RestController class OtherController { @GetMapping("/other") String other() { return "x"; } }

@RestControllerAdvice class Errors {
  @ExceptionHandler ProblemDetail none(NoSuchBook e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "no such book"); }
}

@WebMvcTest(BookController.class)
class BookControllerTest {
  @Autowired MockMvc mvc;
  @Autowired ApplicationContext ctx;
  @MockitoBean BookService books;                                     // not part of the slice, so we supply it

  @Test void found() throws Exception {
    when(books.find(7)).thenReturn(new Book(7, "Dune"));
    mvc.perform(get("/books/7")).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Dune"));
  }
  @Test void adviceIsPartOfTheSlice() throws Exception {
    when(books.find(8)).thenThrow(new NoSuchBook());
    mvc.perform(get("/books/8")).andExpect(status().isNotFound()).andExpect(jsonPath("$.detail").value("no such book"));
  }
  @Test void badId() throws Exception { mvc.perform(get("/books/abc")).andExpect(status().isBadRequest()); }
  @Test void whatIsLoaded() {
    var out = new TreeMap<String, Boolean>();
    for (Class<?> c : List.of(BookController.class, OtherController.class, Errors.class, BookRepository.class, Startup.class))
      out.put(c.getSimpleName(), ctx.getBeanNamesForType(c).length > 0);
    System.out.println(out);
  }
}

public class Main {
  public static void main(String[] args) {
    var summary = new SummaryGeneratingListener();
    LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(BookControllerTest.class)).build(), summary);
    var s = summary.getSummary();
    s.getFailures().forEach(f -> System.out.println(f.getTestIdentifier().getDisplayName() + ": " + f.getException()));
    System.out.println("ok " + s.getTestsSucceededCount() + ", failed " + s.getTestsFailedCount());
  }
}`,
    out: `{BookController=true, BookRepository=false, Errors=true, OtherController=false, Startup=false}
ok 4, failed 0` },
  codes: [
    { title: 'JAVA', name: 'DataSlice.java', note: '@DataJpaTest: rollback, a constraint that needs a flush, and the first-level cache.', lib: 'Spring Boot 4.2 + JUnit 6 + Mockito + JPA + Spring Data + Test Slices',
    src: `package shop;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.jpa.repository.*;
import static org.assertj.core.api.Assertions.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

@SpringBootApplication
class ShopApplication { }

@Entity class Book {
  @Id @GeneratedValue Long id;
  @Column(nullable = false, unique = true) String isbn;
  int cents;
  protected Book() { }
  Book(String isbn, int cents) { this.isbn = isbn; this.cents = cents; }
}
interface BookRepository extends JpaRepository<Book, Long> {
  @Query("select b.isbn from Book b where b.cents < :max order by b.cents") List<String> cheaperThan(int max);
}

@DataJpaTest(showSql = false, properties = "spring.jpa.hibernate.ddl-auto=create-drop")
@TestMethodOrder(MethodOrderer.MethodName.class)
class BookRepositoryTest {
  @Autowired BookRepository books;
  @Autowired TestEntityManager em;

  @Test void a_query() {
    em.persist(new Book("111", 900)); em.persist(new Book("222", 300)); em.persist(new Book("333", 5_000));
    assertThat(books.cheaperThan(1_000)).containsExactly("222", "111");
  }
  @Test void b_rolledBackAfterEachTest() { System.out.println("rows from test a: " + books.count()); }

  @Test void c_constraintNeedsAFlush() {
    var twice = new Book("111", 1);
    books.save(new Book("111", 1));
    books.save(twice);                                               // with a sequence id: no INSERT yet, no error
    System.out.println("saved twice without an error");
    assertThatThrownBy(() -> books.flush()).isInstanceOf(DataIntegrityViolationException.class);
  }
  @Test void d_firstLevelCache() {
    var b = books.saveAndFlush(new Book("444", 100));
    em.getEntityManager().createQuery("update Book set cents = 777").executeUpdate();
    System.out.print("without clear " + books.findById(b.id).orElseThrow().cents);
    em.clear();
    System.out.println(", after clear " + books.findById(b.id).orElseThrow().cents);
  }
}

public class Main {
  public static void main(String[] args) {
    var summary = new SummaryGeneratingListener();
    LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(BookRepositoryTest.class)).build(), summary);
    var s = summary.getSummary();
    s.getFailures().forEach(f -> System.out.println(f.getTestIdentifier().getDisplayName() + ": " + f.getException()));
    System.out.println("ok " + s.getTestsSucceededCount() + ", failed " + s.getTestsFailedCount());
  }
}`,
    out: `rows from test a: 0
saved twice without an error
without clear 100, after clear 777
ok 4, failed 0` },
    { title: 'JAVA', name: 'JsonAndClient.java', note: '@JsonTest for the message format and @RestClientTest for an HTTP client.', lib: 'Spring Boot 4.2 + JUnit 6 + Mockito + JsonPath + Test Slices',
    src: `package shop;

import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.autoconfigure.json.JsonTest;
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest;
import org.springframework.boot.test.json.JacksonTester;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.*;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import static org.assertj.core.api.Assertions.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

@SpringBootApplication
class ShopApplication { }

record Invoice(long id, @JsonProperty("total_amount") BigDecimal total, LocalDate due) { }

@JsonTest
class InvoiceJsonTest {
  @Autowired JacksonTester<Invoice> json;
  @Test void writes() throws Exception {
    var out = json.write(new Invoice(7, new BigDecimal("19.90"), LocalDate.of(2027, 1, 31)));
    System.out.println(out.getJson());
    assertThat(out).extractingJsonPathStringValue("$.due").isEqualTo("2027-01-31");
  }
  @Test void reads() throws Exception {
    assertThat(json.parseObject("{\\"id\\":7,\\"total_amount\\":19.90,\\"due\\":\\"2027-01-31\\",\\"new\\":true}").total()).isEqualByComparingTo("19.9");
  }
}

record Rate(String code, int cents) { }
@Service class RateClient {
  private final RestClient http;
  RateClient(RestClient.Builder b) { http = b.baseUrl("https://rates.example").build(); }
  int cents(String code) {
    try { return http.get().uri("/rates/{c}", code).retrieve().body(Rate.class).cents(); }
    catch (HttpClientErrorException.NotFound e) { return -1; }
  }
}

@RestClientTest(RateClient.class)
class RateClientTest {
  @Autowired RateClient client;
  @Autowired MockRestServiceServer server;                            // answers instead of the network
  @Test void ok() {
    server.expect(requestTo("https://rates.example/rates/EUR")).andExpect(method(HttpMethod.GET))
        .andRespond(withSuccess("{\\"code\\":\\"EUR\\",\\"cents\\":110}", MediaType.APPLICATION_JSON));
    assertThat(client.cents("EUR")).isEqualTo(110);
    server.verify();
  }
  @Test void unknown() {
    server.expect(requestTo("https://rates.example/rates/XXX")).andRespond(withStatus(HttpStatus.NOT_FOUND));
    assertThat(client.cents("XXX")).isEqualTo(-1);
  }
  @Test void serverError() {
    server.expect(anything()).andRespond(withServerError());
    assertThatThrownBy(() -> client.cents("EUR")).isInstanceOf(HttpServerErrorException.class);
  }
}

public class Main {
  public static void main(String[] args) {
    for (Class<?> t : new Class<?>[] {InvoiceJsonTest.class, RateClientTest.class}) {
      var summary = new SummaryGeneratingListener();
      LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(t)).build(), summary);
      var s = summary.getSummary();
      s.getFailures().forEach(f -> System.out.println(f.getTestIdentifier().getDisplayName() + ": " + f.getException()));
      System.out.println(t.getSimpleName() + ": ok " + s.getTestsSucceededCount() + ", failed " + s.getTestsFailedCount());
    }
  }
}`,
    out: `{"id":7,"total_amount":19.90,"due":"2027-01-31"}
InvoiceJsonTest: ok 2, failed 0
RateClientTest: ok 3, failed 0` },
  ],
  quiz: [
    ['Which bean is **not** in the context of `@WebMvcTest(BookController.class)`?', ['BookController', 'A @RestControllerAdvice', 'A @Service', 'The JSON converter'], 2, 'Supply it with @MockitoBean.'],
    ['A test stores two rows that violate a unique constraint, and is green. What is missing?', ['A flush', 'A commit', 'An index', '@Transactional'], 0, 'Without a flush no INSERT is sent, and at the end comes the rollback.'],
    ['Why must the client class get `RestClient.Builder` injected?', ['For the logs', 'Because of HTTPS', 'It is faster', 'So that the test can connect the mock server to it'], 3, 'RestClient.create() cannot be intercepted.'],
  ],
  cheat: ['@WebMvcTest(X.class): controller, advice, filters, JSON; services as @MockitoBean.', '@DataJpaTest: rollback per test, H2 by default; replace = NONE for the real one.', 'write → flush → clear → read.', '@JsonTest + JacksonTester: names, dates, amounts.', '@RestClientTest: needs an injected RestClient.Builder.', 'Missing bean: mock at the border, @Import for helpers.', 'Main class without @Enable….', 'Each different slice is its own context.'],
}),
'mockmvc-clients': lesson({
  min: 25,
  learn: ['Send requests to a controller without a server', 'Read and write MockMvc, MockMvcTester and RestTestClient tests', 'Choose between a mock request and real HTTP', 'Check JSON with paths and with lenient comparison', 'Explain what happens to unhandled exceptions in each client', 'Test security, validation and streaming endpoints'],
  met: ['Client', 'Path', 'Server'],
  boxes: [['test', 'Test', 'check', 'request + expectation'], ['mock', 'MockMvc', 'layers', 'no socket'], ['tomcat', 'Tomcat', 'server', 'RANDOM_PORT'], ['ds', 'DispatcherServlet', 'route', 'your controller']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT THE TEST SEES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four clients for the same thing: which one do I take?',
      p: ['In one project you find `mvc.perform(get(…))`, in the next `assertThat(tester.get()…)`, in the third `webTestClient.get()`, and in old code `TestRestTemplate`. All of them send a request to a controller and check the answer. The difference lies in two questions: **does the request go through a real server**, and what do the expectations look like?',
        'The first program shows three clients for the same controller, the second one runs the same test once against a mock and once against a real Tomcat. There you see exactly where the results differ, and this is the point that decides which kind of test you need.'],
      c: ['key', 'Two decisions: with or without a server, and which style of assertion.'], on: ['test'], o: { mem: { c: ['MockMvc', 'MockMvcTester', 'RestTestClient', 'WebTestClient'], hl: [0] } }, note: 'GET /books/1 → 200, title "Dune"', m: ['?', '?', '?'], hub: [['rest', 'api-testing']] },
    { tag: 'CONCEPT', n: 'MockMvc', h: 'The DispatcherServlet, called directly',
      p: ['`MockMvc` creates a `MockHttpServletRequest` and hands it to the `DispatcherServlet`, in the same thread and without a socket. Everything Spring MVC does is real: mapping, conversion, validation, interceptors, advice, message converters, and filters such as those of Spring Security. That takes a few milliseconds per request.',
        'You get one in three ways: `@WebMvcTest` provides it, `@SpringBootTest` with `@AutoConfigureMockMvc` connects it to the full application, and `MockMvcBuilders.standaloneSetup(new BookController(…))` needs no Spring context at all, as in the first program. In the last case, advice, converters and validators must be registered by hand.'],
      c: ['tip', 'standaloneSetup is the quickest way, but it knows nothing of your configuration.'], on: ['test', 'mock', 'ds'], dim: ['tomcat'], f: [['test', 'mock', 'good', 'request'], ['mock', 'ds', 'good', 'method call']], o: { mem: { c: ['same thread', 'no port', 'real MVC'], hl: [2] } }, note: 'MockMvcBuilders.standaloneSetup(new BookController()).build()', m: ['MockMvc', 'direct call', 'none'],
      table: [['Set-up', 'Contains'], ['standaloneSetup(controller)', 'only this controller'], ['@WebMvcTest', 'the web layer'], ['@AutoConfigureMockMvc', 'the whole application'], ['webAppContextSetup(ctx)', 'any existing context']] },
    { tag: 'CODE', n: 'Classic style', h: 'perform, andExpect, andDo',
      p: ['`mvc.perform(get("/books/1")).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Dune"))`: request builders on the left, matchers on the right, both from static imports. `andDo(print())` writes the request and answer to the console and is the first step when a test is red for no visible reason.',
        'The style has two weaknesses. The methods throw checked exceptions, so each test needs `throws Exception`. And the first wrong expectation ends the chain; `andExpectAll` collects them. If the controller throws an exception that no advice handles, `perform` throws a `ServletException`, as line 3 shows, instead of returning 500.'],
      c: ['key', 'An unhandled exception comes out of perform() as a ServletException, not as a 500.'], on: ['test', 'mock'], bad: ['ds'], o: { mem: { c: ['1 ok', '2 expected 200 but was 404', '3 ServletException'], hl: [2] } }, note: 'mvc.perform(get("/books/crash"))  → ServletException: … bug', m: ['MockMvc', 'direct call', 'none'] },
    { tag: 'CONCEPT', n: 'MockMvcTester', h: 'The same machine with AssertJ',
      p: ['Since Spring 6.2 there is `MockMvcTester`. It wraps `MockMvc` and returns an object for `assertThat`: `assertThat(tester.get().uri("/books/1")).hasStatusOk().bodyJson().extractingPath("$.tags").asArray().containsExactly("sf", "classic")`. The IDE suggests what is possible, no static imports have to be searched for, and there is no checked exception.',
        'Unhandled exceptions are a result here, too: `hasFailed().failure().hasRootCauseMessage("bug")` tests them on purpose. Boot registers the tester automatically in `@WebMvcTest` when AssertJ is present, which it always is with the test starter. For new MVC tests without a server it is a good default; existing `perform` tests need not be rewritten.'],
      v: 'Spring 6.2', c: ['tip', 'New tests: MockMvcTester. Old ones may stay as they are.'], on: ['test', 'mock', 'ds'], o: { mem: { c: ['4 ok', '5 201 + Location', '6 failure: bug'], hl: [1] } }, note: 'assertThat(tester.post().uri("/books")…).hasStatus(CREATED).hasHeader("Location", "/books/2")', m: ['MockMvcTester', 'direct call', 'none'] },
    { tag: 'CONCEPT', n: 'RestTestClient', h: 'One API for a mock and for a real server',
      p: ['`RestTestClient` came with Spring 7. It looks like `RestClient`, adds expectations (`expectStatus().isOk()`, `expectBody(Book.class).isEqualTo(…)`) and can be **bound** to different things: to a controller, to a context, to an existing `MockMvc`, or with `bindToServer()` to a real address. The test itself remains the same.',
        'In a `@SpringBootTest`, `@AutoConfigureRestTestClient` provides it: with `MOCK` it talks to the mock, with `RANDOM_PORT` to the server on the right port. It is the successor of `TestRestTemplate` and does what `WebTestClient` did, without the dependency on WebFlux.'],
      v: 'Spring 7', c: ['key', 'bindTo(mvc) or bindToServer(): the rest of the test stays the same.'], on: ['test', 'mock', 'tomcat'], f: [['test', 'mock', 'good', 'bindTo'], ['test', 'tomcat', 'good', 'bindToServer']], o: { mem: { c: ['7 ok', '8 ok', '9 expected 200 OK but was 404 NOT_FOUND'], hl: [0] } }, note: 'client.get().uri("/books/{id}", 2).exchange().expectStatus().isOk()', m: ['RestTestClient', 'your choice', 'none or real'],
      table: [['Client', 'Since', 'Server', 'Style'], ['MockMvc', '3.2', 'no', 'andExpect'], ['MockMvcTester', '6.2', 'no', 'AssertJ'], ['RestTestClient', '7.0', 'both', 'expect…'], ['WebTestClient', '5.0', 'both', 'expect…, needs WebFlux'], ['TestRestTemplate', 'Boot 1.4', 'yes', 'no expectations, old']] },
    { tag: 'CASE', n: 'Mock against real', h: 'The same checks, two results',
      p: ['The second program starts an application and asks it twice. The greeting says `hello from main` with the mock, `http-nio-…` with the server: in the first case it is the thread of the test. For the exception both report 500, but only Tomcat supplies a body with `"status":500`, since the error page `/error` is reached through a forward **of the server**.',
        'Without a server there are also: no forwards to error pages, no compression, no limit for request sizes, no timeouts, no filters registered directly with the container, no HTTP/2, no TLS. If one of these belongs to your question, you need `RANDOM_PORT`. For everything else the mock is faster and gives exact error messages with a stack trace.'],
      c: ['warn', 'MockMvc does not call /error: the JSON for a 500 can only be tested with a real server.'], on: ['mock', 'tomcat', 'ds'], o: { mem: { c: ['mock: main, body –', 'Tomcat: http-nio, body ✓'], hl: [1] } }, note: 'crash: 500, body has a status: false | true', m: ['RestTestClient', 'both', 'random port'] },
    { tag: 'PROBLEM', n: 'Transactions', h: 'Why the data are not visible for the server',
      p: ['With MockMvc, test and controller share a thread. A `@Transactional` test can store data, call the endpoint, look into the database, and everything is rolled back at the end. With a real server, the request has another thread and another connection: it does not see the uncommitted rows of the test, so the answer is 404, and what it writes itself remains.',
        'So with `RANDOM_PORT` leave `@Transactional` off the test, store the data with a commit or, better, through the API itself, and clean up before each test. The same difference applies to everything bound to the thread: `SecurityContextHolder`, `MDC`, `LocaleContextHolder`. `@WithMockUser` works with MockMvc, but not against a real port; there you need a real token.'],
      c: ['warn', 'Another thread = another transaction and no @WithMockUser.'], on: ['test', 'tomcat'], bad: ['ds'], o: { mem: { c: ['test: INSERT (open)', 'server: SELECT → nothing'], hl: [1] } }, note: 'RANDOM_PORT + @Transactional → 404', m: ['real client', 'other thread', 'own transaction'] },
    { tag: 'CONCEPT', n: 'JSON', h: 'Path, lenient, strict or as an object',
      p: ['You can check JSON in four ways. **Paths** such as `$.tags[0]` look at a single field. A **lenient comparison** demands that everything expected is present and ignores additional fields. A **strict** one reports each additional field. And `expectBody(Book.class)` turns it into an object. The third program contains a small version of paths and lenient comparison.',
        'Deserialising into your own class has a catch: if you rename a field, both sides change, and the test remains green although every client breaks. For public interfaces, therefore, compare with literal JSON. Lenient suits most tests, since a new field is not a breaking change. Strict is right for security: it notices when a `passwordHash` suddenly appears.'],
      c: ['key', 'Compare public JSON with literals, not with your own record.'], on: ['test'], o: { mem: { c: ['$.price.cents', 'lenient', 'strict', 'object'], hl: [1] } }, note: '$.price.cents: expected 999 but was 990', m: ['any', 'body', 'any'],
      table: [['Way', 'Notices a renamed field', 'Notices an extra field'], ['path', 'yes', 'no'], ['lenient JSON', 'yes', 'no'], ['strict JSON', 'yes', 'yes'], ['own record', 'no', 'no']] },
    { tag: 'CASE', n: 'Security', h: 'Requests with a user, without one and with the wrong one',
      p: ['With `spring-security-test`, MockMvc gets a user: `@WithMockUser(roles = "ADMIN")` on the method, or `.with(user("anna"))`, `.with(jwt())` on the request. For POST, PUT and DELETE you add `.with(csrf())` if the CSRF protection is on; otherwise there is a 403 that you may search for a long time.',
        'Write at least three tests for each protected endpoint: without login 401, with the wrong role 403, with somebody **else’s** object 403 or 404. The last one is most often missing, and it is the most common serious gap in APIs. Do not switch the filters off with `addFilters = false`: the tests turn green, but nobody tests the locks any more.'],
      c: ['key', '401 without login, 403 with the wrong role, 404 for foreign objects: three tests per endpoint.'], on: ['mock', 'ds'], o: { mem: { c: ['no user → 401', 'USER → 403', 'other owner → 404'], hl: [2] } }, note: 'mvc.perform(delete("/orders/7").with(user("ben")).with(csrf()))', m: ['MockMvc', 'filter chain real', 'none'] },
    { tag: 'CONCEPT', n: 'Async and streams', h: 'When the controller returns later',
      p: ['If a method returns a `CompletableFuture`, a `Callable` or an `SseEmitter`, classic MockMvc gives back the first pass, with an empty body. You then need a second one: `mvc.perform(asyncDispatch(result))`. `MockMvcTester` waits by itself. `RestTestClient` on the mock does **not**: it returns an empty body, so use the tester or a real port there.',
        'For real streams such as Server-Sent Events, test the first few elements against a server and then close the connection. `WebTestClient` with `returnResult(…).getResponseBody()` gives a `Flux` which can be checked with `StepVerifier`. That is the case where it still pays to have WebFlux on the test class path, although the application uses Spring MVC.'],
      c: ['tip', 'Empty body although the controller returns something? Look for an async return type.'], on: ['mock', 'ds'], o: { mem: { c: ['1st pass: async started', '2nd pass: result'], hl: [1] } }, note: 'mvc.perform(asyncDispatch(first)).andExpect(content().string("done"))', m: ['MockMvc', 'two passes', 'none'], hub: [['fast', 'async-tests']] },
    { tag: 'BRIDGE', n: 'From Python', h: 'What FastAPI’s TestClient does',
      p: ['`TestClient(app)` in FastAPI calls the ASGI application directly in the process, without a port. That is exactly the idea of MockMvc: real routing and validation, no network. `app.dependency_overrides` corresponds to `@MockitoBean`. And `raise_server_exceptions=True` shows the exception itself instead of a 500, as `perform` does.',
        'In both worlds the same limit applies: whatever the server does around the application (uvicorn there, Tomcat here) is not covered. That is why both keep a few tests against a really started server, usually those that would also be run after a deployment.'],
      c: ['tip', 'MockMvc ≈ TestClient, @MockitoBean ≈ dependency_overrides.'], on: ['test', 'mock'], o: { mem: { c: ['TestClient(app)', 'dependency_overrides', 'uvicorn'], hl: [0] } }, note: 'client = TestClient(app); client.get("/books/1").json()', m: ['TestClient', 'in the process', 'none'], hub: [['fast', 'testclient-pytest']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'What is asked about MockMvc',
      p: ['“Does MockMvc start a server?” No, it calls the `DispatcherServlet` directly. “What does it not cover?” Everything the server does: error page, compression, timeouts, real connections. “Why does your test with RANDOM_PORT not roll back?” Because the request runs in another thread with its own transaction.',
        '“How do you test the error format?” The advice with MockMvc, the fallback `/error` with a server. A good addition: most tests with the mock, a handful with a real port, and both with the same client, since Spring 7 with `RestTestClient`. That shows you know the current state and are not merely repeating annotations.'],
      c: ['tip', 'Say what is not covered. That distinguishes experience from documentation.'], on: ['mock', 'tomcat'], o: { mem: { c: ['no socket', 'same thread', 'no /error'], hl: [2] } }, note: 'many with the mock, a handful with a port', m: ['both', 'on purpose', 'few real'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['Change the first program: let step 2 expect 404, add an advice for the exception with `setControllerAdvice` and watch step 3 change. Then extend the third program by a strict comparison; this is also one of the tasks in the question bank.',
        'The choice becomes easy if you write down what the test is to prove. “The controller translates correctly” means mock. “The server answers correctly” means a port.'],
      c: ['key', 'Controller question: mock. Server question: port.'], on: ['test', 'mock', 'tomcat', 'ds'], o: { mem: { c: ['mock', 'port'], hl: [0] } }, note: 'RestTestClient: the same test for both', m: ['1 API', '2 ways', '1 decision'],
      table: [['Question', 'Take'], ['Mapping, validation, advice', 'MockMvcTester or RestTestClient on the mock'], ['Roles, foreign objects', 'MockMvc + spring-security-test'], ['Error page, limits, timeouts', 'RANDOM_PORT'], ['Streams', 'WebTestClient or a real client'], ['Public JSON', 'literal comparison'], ['Red for no reason', 'andDo(print())']] },
  ],
  code: { title: 'JAVA', name: 'ThreeClients.java', note: 'MockMvc, MockMvcTester and RestTestClient for the same controller.', lib: 'Spring Boot 4.2 (Spring MVC) + JUnit 6 + JsonPath',
    src: `import java.util.*;
import org.assertj.core.api.*;
import org.springframework.http.*;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.assertj.*;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

record Book(long id, String title, List<String> tags) { }

@RestController
@RequestMapping("/books")
class BookController {
  private final Map<Long, Book> books = new TreeMap<>(Map.of(1L, new Book(1, "Dune", List.of("sf", "classic"))));

  @GetMapping("/{id}") ResponseEntity<Book> one(@PathVariable long id) { return ResponseEntity.of(Optional.ofNullable(books.get(id))); }
  @PostMapping ResponseEntity<Book> add(@RequestBody Book b) {
    var saved = new Book(books.size() + 1, b.title(), b.tags());
    books.put(saved.id(), saved);
    return ResponseEntity.created(java.net.URI.create("/books/" + saved.id())).body(saved);
  }
  @GetMapping("/crash") String crash() { throw new IllegalStateException("bug"); }
}

public class Main {
  static void step(String label, ThrowingCallable c) {
    try { c.call(); System.out.println(label + ": ok"); }
    catch (Throwable t) { System.out.println(label + ": " + t.getClass().getSimpleName() + " " + String.valueOf(t.getMessage()).strip().lines().filter(l -> !l.isBlank()).map(String::strip).limit(2).toList()); }
  }
  interface ThrowingCallable { void call() throws Throwable; }

  public static void main(String[] args) {
    MockMvc mvc = MockMvcBuilders.standaloneSetup(new BookController()).build();
    step("1 MockMvc", () -> mvc.perform(get("/books/1").accept(MediaType.APPLICATION_JSON))
        .andExpect(status().isOk()).andExpect(jsonPath("$.tags.length()").value(2)).andExpect(jsonPath("$.title").value("Dune")));
    step("2 MockMvc wrong", () -> mvc.perform(get("/books/9")).andExpect(status().isOk()));
    step("3 MockMvc crash", () -> mvc.perform(get("/books/crash")));

    MockMvcTester tester = MockMvcTester.create(mvc);                  // AssertJ: one fluent chain, no checked exceptions
    step("4 Tester", () -> assertThat(tester.get().uri("/books/1")).hasStatusOk().bodyJson().extractingPath("$.tags").asArray().containsExactly("sf", "classic"));
    step("5 Tester post", () -> assertThat(tester.post().uri("/books").contentType(MediaType.APPLICATION_JSON).content("{\\"id\\":0,\\"title\\":\\"Emma\\",\\"tags\\":[]}"))
        .hasStatus(HttpStatus.CREATED).hasHeader("Location", "/books/2"));
    step("6 Tester crash", () -> assertThat(tester.get().uri("/books/crash")).hasFailed().failure().hasRootCauseMessage("bug"));

    RestTestClient client = RestTestClient.bindTo(mvc).build();         // Spring 7: the same API against a mock or a real server
    step("7 Client", () -> client.get().uri("/books/{id}", 2).exchange().expectStatus().isOk()
        .expectBody(Book.class).isEqualTo(new Book(2, "Emma", List.of())));
    step("8 Client json", () -> client.get().uri("/books/1").exchange().expectBody().json("{\\"title\\":\\"Dune\\"}"));
    step("9 Client wrong", () -> client.get().uri("/books/9").exchange().expectStatus().isOk());
  }
}`,
    out: `1 MockMvc: ok
2 MockMvc wrong: AssertionError [Status expected:<200> but was:<404>]
3 MockMvc crash: ServletException [Request processing failed: java.lang.IllegalStateException: bug]
4 Tester: ok
5 Tester post: ok
6 Tester crash: ok
7 Client: ok
8 Client json: ok
9 Client wrong: AssertionError [Status expected:<200 OK> but was:<404 NOT_FOUND>]` },
  codes: [
    { title: 'JAVA', name: 'MockOrServer.java', note: 'The same requests against a mock and against a real Tomcat.', lib: 'Spring Boot 4.2 + Test Slices + JsonPath',
    src: `package shop;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.servlet.context.ServletWebServerApplicationContext;
import org.springframework.http.*;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;

@SpringBootApplication
class ShopApplication { }

@RestController
class Api {
  @GetMapping("/hello") String hello() { return "hello from " + Thread.currentThread().getName().replaceAll("[0-9]+", "N"); }
  @GetMapping("/crash") String crash() { throw new IllegalStateException("bug"); }
  @PostMapping("/numbers") int numbers(@RequestBody int[] n) { return n.length; }
}

public class Main {
  static void check(String label, RestTestClient c) {
    System.out.println(label);
    System.out.println("  " + c.get().uri("/hello").exchange().returnResult(String.class).getResponseBody());
    try {
      var r = c.get().uri("/crash").exchange().returnResult(String.class);
      System.out.println("  crash: " + r.getStatus().value() + ", body has a status: " + r.getResponseBody().contains("\\"status\\":500"));
    } catch (Exception e) { System.out.println("  crash: " + e.getClass().getSimpleName()); }
    System.out.println("  broken JSON: " + c.post().uri("/numbers").contentType(MediaType.APPLICATION_JSON).body("[1,").exchange().returnResult(String.class).getStatus().value());
  }
  public static void main(String[] args) {
    try (var ctx = new SpringApplicationBuilder(ShopApplication.class).properties("server.port=0").run()) {
      check("mock: DispatcherServlet without a server", RestTestClient.bindTo(MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).build()).build());
      int port = ((ServletWebServerApplicationContext) ctx).getWebServer().getPort();
      check("real: Tomcat on a random port", RestTestClient.bindToServer().baseUrl("http://localhost:" + port).build());
    }
  }
}`,
    out: `mock: DispatcherServlet without a server
  hello from main
  crash: 500, body has a status: false
  broken JSON: 400
real: Tomcat on a random port
  hello from http-nio-auto-N-exec-N
  crash: 500, body has a status: true
  broken JSON: 400` },
    { title: 'JAVA', name: 'JsonChecks.java', note: 'JSON paths and a lenient comparison in plain Java.', src: `import java.util.*;

public class Main {
  // A tiny JsonPath: $.a.b[1].c over maps and lists
  static Object path(Object root, String path) {
    Object now = root;
    for (String part : path.substring(1).split("(?=\\\\[)|\\\\.")) {
      if (part.isEmpty()) continue;
      if (part.startsWith("[")) {
        int i = Integer.parseInt(part.substring(1, part.length() - 1));
        if (!(now instanceof List<?> l) || i >= l.size()) throw new AssertionError("No value at " + path);
        now = l.get(i);
      } else {
        if (!(now instanceof Map<?, ?> m) || !m.containsKey(part)) throw new AssertionError("No value at " + path);
        now = m.get(part);
      }
    }
    return now;
  }
  // Lenient comparison: everything expected must be there, extra fields are fine
  static List<String> differences(Object want, Object got, String at) {
    var out = new ArrayList<String>();
    if (want instanceof Map<?, ?> w && got instanceof Map<?, ?> g)
      w.forEach((k, v) -> { if (g.containsKey(k)) out.addAll(differences(v, g.get(k), at + "." + k)); else out.add(at + "." + k + " is missing"); });
    else if (want instanceof List<?> w && got instanceof List<?> g && w.size() == g.size())
      for (int i = 0; i < w.size(); i++) out.addAll(differences(w.get(i), g.get(i), at + "[" + i + "]"));
    else if (!Objects.equals(want, got)) out.add(at + ": expected " + want + " but was " + got);
    return out;
  }
  public static void main(String[] args) {
    Object body = Map.of("id", 1, "title", "Dune", "authors", List.of(Map.of("name", "Herbert")), "price", Map.of("cents", 990));
    System.out.println(path(body, "$.title") + ", " + path(body, "$.authors[0].name") + ", " + path(body, "$.price.cents"));
    try { path(body, "$.authors[1].name"); } catch (AssertionError e) { System.out.println(e.getMessage()); }
    System.out.println(differences(Map.of("title", "Dune"), body, "$"));
    var strictOnPrice = new TreeMap<String, Object>(Map.of("price", Map.of("cents", 999), "isbn", "x"));
    differences(strictOnPrice, body, "$").forEach(System.out::println);
  }
}`,
    out: `Dune, Herbert, 990
No value at $.authors[1].name
[]
$.isbn is missing
$.price.cents: expected 999 but was 990` },
  ],
  quiz: [
    ['Which of these is **not** executed with MockMvc?', ['Validation', 'The @RestControllerAdvice', 'The forward to the error page of the server', 'The message converters'], 2, 'There is no server that could forward.'],
    ['A controller throws an exception that no advice handles. What does `mvc.perform(…)` do?', ['It throws a ServletException', 'It returns 500', 'It returns 404', 'It returns null'], 0, 'The original exception is the cause.'],
    ['Which client offers the same API for a mock and for a real server without WebFlux?', ['MockMvc', 'TestRestTemplate', 'MockMvcTester', 'RestTestClient'], 3, 'bindTo(mvc) or bindToServer().'],
  ],
  cheat: ['MockMvc: DispatcherServlet without a socket, on the thread of the test.', 'MockMvcTester (6.2): AssertJ, no checked exceptions.', 'RestTestClient (7.0): bindTo(mvc) or bindToServer().', 'perform(): unhandled exception = ServletException.', '/error, compression, limits: only with RANDOM_PORT.', 'Real port: other transaction, no @WithMockUser.', 'POST with security: .with(csrf()).', 'Public JSON: compare with literals.', 'Async: asyncDispatch for classic MockMvc.'],
}),
'testcontainers': lesson({
  min: 25,
  learn: ['Explain why H2 in tests proves little about PostgreSQL', 'Start a database, Redis or Kafka for tests with Testcontainers 2', 'Connect containers to Spring with @ServiceConnection', 'Share one container among all test classes', 'Choose the right wait strategy instead of a sleep', 'Use the same containers for local development and in CI'],
  met: ['Dependency', 'Where', 'Port'],
  boxes: [['test', 'Test', 'check', 'JUnit + Spring'], ['tc', 'Testcontainers', 'gear', 'starts, waits, removes'], ['pg', 'PostgreSQL', 'db', 'the real one'], ['more', 'Redis, Kafka', 'queue', 'same principle']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'All tests green, and the first statement in production fails',
      p: ['A team tests with H2 because it is quick and needs no installation. A colleague writes an upsert with `ON CONFLICT`. H2 refuses it, so the query is replaced by two statements that are correct in the test and lose updates under load. In another place a `JSONB` column is described as text for H2 only. The tests now shape the code, although nobody uses H2 in production.',
        '**Testcontainers** starts the real database in a Docker container, waits until it is ready, hands you the address and removes it afterwards. The test runs against the same version as production, on each machine with Docker, without any preparation. This lesson shows how it works and how it remains fast.'],
      c: ['key', 'Test with the database you use, in the version you use.'], on: ['test', 'pg'], o: { mem: { c: ['H2 ≠ PostgreSQL'], hl: [0] } }, note: 'INSERT … ON CONFLICT (sku) DO UPDATE …', m: ['database', 'H2 in memory', '–'], hub: [['fast', 'test-database']] },
    { tag: 'PROBLEM', n: 'H2 lies', h: 'Six statements that PostgreSQL accepts',
      p: ['The second program sends six ordinary PostgreSQL statements to H2. Upsert, partial index and `RETURNING` are refused, in the PostgreSQL mode as well. `JSONB` is only known there. The mode changes data types and some notations; it does not turn H2 into PostgreSQL.',
        'The refusals are still the harmless part, since you notice them. Worse are silent differences: another isolation behaviour, another sort order of text, other lock behaviour, other error codes for constraints, another query plan. A test for a race condition on H2 tells you nothing about PostgreSQL. And migrations with Flyway would need two versions of each script.'],
      c: ['warn', 'MODE=PostgreSQL changes spellings, not the behaviour.'], on: ['test'], bad: ['pg'], o: { mem: { c: ['upsert ✗', 'jsonb (✓)', 'partial index ✗', 'RETURNING ✗'], hl: [0] } }, note: 'jdbc:h2:mem:t;MODE=PostgreSQL', m: ['H2 mode', 'in the JVM', '–'] },
    { tag: 'CONCEPT', n: 'What happens', h: 'Create, start, wait, use, remove',
      p: ['`new PostgreSQLContainer("postgres:18-alpine")` only describes the container. `start()` pulls the image if necessary, starts it, publishes the internal port 5432 on a **random free port** of the host and waits until the database is ready. `getJdbcUrl()` then contains this port. So several builds run side by side, and a locally installed PostgreSQL is not in the way.',
        'A small companion container called **Ryuk** observes the connection to the JVM. If it is interrupted, even by a crash or by the red square in the IDE, it deletes all containers of this run. So nothing is left behind. The prerequisite is a Docker-compatible environment: Docker Desktop, Podman, Colima or a remote one such as Testcontainers Cloud.'],
      c: ['key', 'Never fix the host port: always ask for getJdbcUrl() or getMappedPort(…).'], on: ['test', 'tc', 'pg'], f: [['test', 'tc', 'good', 'start()'], ['tc', 'pg', 'good', '49153 → 5432']], o: { mem: { c: ['inside 5432', 'outside 49153'], hl: [1] } }, note: 'jdbc:postgresql://localhost:49153/test', m: ['PostgreSQL', 'container', 'random'], hub: [['docker', 'docker-run']] },
    { tag: 'SOLUTION', n: 'Service connection', h: '@ServiceConnection: no properties any more',
      p: ['Since Boot 3.1 it is enough to declare the container as a bean and mark it with `@ServiceConnection`. Boot recognises the type, creates `JdbcConnectionDetails` with URL, user and password, and these take precedence over `spring.datasource.*`. The first program shows this with PostgreSQL and Redis.',
        'For a `GenericContainer`, the type says nothing about the content, so you give the name: `@ServiceConnection(name = "redis")`. Supported are, among others, PostgreSQL, MySQL, MongoDB, Redis, Kafka, RabbitMQ, Elasticsearch and Zipkin. As a bean, the container belongs to the context: it is started before the data source and stopped when the context is closed.'],
      v: 'Boot 3.1+', c: ['tip', 'Container as a bean + @ServiceConnection: the shortest and quickest variant.'], on: ['tc', 'pg', 'more'], f: [['tc', 'pg', 'good', 'connection details']], o: { mem: { c: ['@Bean', '@ServiceConnection', 'DataSource ✓'], hl: [1] } }, note: '@Bean @ServiceConnection PostgreSQLContainer postgres() { … }', m: ['PostgreSQL + Redis', 'context beans', 'automatic'],
      table: [['Way', 'When'], ['@Bean + @ServiceConnection', 'Spring Boot, the standard'], ['@Container + @ServiceConnection', 'one class with its own container'], ['@DynamicPropertySource', 'no matching connection type'], ['jdbc:tc:postgresql:18:///db', 'only a URL can be changed']] },
    { tag: 'CONCEPT', n: 'By hand', h: '@Testcontainers, @Container and dynamic properties',
      p: ['The JUnit extension `@Testcontainers` searches the class for fields with `@Container`. A **static** field is started once for the class, an instance field again for **each method**: with a database of three seconds and twenty methods, a forgotten `static` costs a minute.',
        'The address gets to Spring with `@DynamicPropertySource`, a static method that registers suppliers. This is needed if there is no service connection for the product or you need additional values. But beware: a container per class with other values also means a new context per class, since the dynamic source is part of the cache key.'],
      c: ['warn', '@Container without static: a new container for every test method.'], on: ['test', 'tc', 'pg'], o: { mem: { c: ['static: 1 start', 'field: 20 starts'], hl: [1] } }, note: 'r.add("spring.datasource.url", DB::getJdbcUrl);', m: ['PostgreSQL', 'per class', 'DB::getJdbcUrl'] },
    { tag: 'PROBLEM', n: 'Stopped too early', h: 'Connection refused from the second class onwards',
      p: ['A base class contains a static `@Container`, and twenty test classes inherit from it. The first is green, from the second on you read “connection refused”. The reason: the extension stops the container **after each class**, while Spring keeps the context with the old port in its cache. The data source of the cached context points to a container that no longer exists.',
        'The solution is to let container and context have the same lifetime. Either the container is a bean, as above, or you use the **singleton pattern**: a static field without `@Container`, started in a static block and never stopped; Ryuk clears up at the end. Do not mix `@Container` with a shared context.'],
      c: ['key', 'Container and context must live equally long: container as a bean.'], on: ['tc'], bad: ['pg', 'test'], o: { mem: { c: ['context: port 49153', 'container: 49154'], hl: [0] } }, note: 'static { DB.start(); }   // singleton, no @Container', m: ['PostgreSQL', 'stopped', 'old port'] },
    { tag: 'CONCEPT', n: 'Waiting', h: 'Started does not mean ready',
      p: ['A container “runs” as soon as its process has started. PostgreSQL then needs a second or two to create the data directory, starts for a moment, stops and starts again. The third program simulates this: after a fixed sleep of 1000 ms, and also as soon as the port is open, the answer is “the database system is starting up”. Only the log line gives the right moment.',
        'Testcontainers offers wait strategies: `Wait.forListeningPort()`, `Wait.forLogMessage(".*ready to accept.*", 2)`, `Wait.forHttp("/health").forStatusCode(200)`, `Wait.forHealthcheck()`. The special classes such as `PostgreSQLContainer` have the right one built in. For a `GenericContainer` you choose it yourself; the default is only the open port.'],
      c: ['warn', 'Never Thread.sleep: too short on the build server, too long on your laptop.'], on: ['tc', 'pg'], o: { mem: { c: ['sleep 1000 ✗', 'port 200 ✗', 'log 1500 ✓'], hl: [2] } }, note: 'Wait.forLogMessage(".*ready to accept connections.*", 2)', m: ['PostgreSQL', 'starting', 'open too early'],
      table: [['Strategy', 'For'], ['forListeningPort', 'simple services, default'], ['forLogMessage', 'databases, brokers'], ['forHttp', 'web services with a health URL'], ['forHealthcheck', 'image with HEALTHCHECK']] },
    { tag: 'CASE', n: 'More than a database', h: 'Kafka, Redis, Keycloak, LocalStack',
      p: ['The principle is always the same. `KafkaContainer("apache/kafka-native:4.1.0")` starts a broker in about a second, Redis is a `GenericContainer` with port 6379, Keycloak supplies real tokens, LocalStack imitates S3 and SQS. If several containers must talk with one another, connect them to a `Network` with aliases; internally they use the internal port, not the published one.',
        'Do not start everything for each test. Repository tests need the database, not Kafka. And do not imitate services of your **own** company by containers of their whole world; for these WireMock and contracts are better, as in the next lesson. Containers suit infrastructure whose behaviour you cannot imitate honestly.'],
      c: ['tip', 'Containers for infrastructure, WireMock for services of others.'], on: ['tc', 'more'], f: [['tc', 'more', 'good', 'the same way']], o: { mem: { c: ['Kafka', 'Redis', 'Keycloak', 'LocalStack'], hl: [0] } }, note: 'new GenericContainer<>("redis:8-alpine").withExposedPorts(6379)', m: ['Kafka, Redis', 'container', '9092, 6379'] },
    { tag: 'CONCEPT', n: 'Clean data', h: 'One container, many tests',
      p: ['If all tests share a database, each must cope with what the others leave behind. Three ways: the rollback of `@Transactional` (simple, but without a commit), `TRUNCATE … RESTART IDENTITY CASCADE` before each test (a few milliseconds, everything real), or data with new keys for each test, so that nobody disturbs anybody, which also works in parallel.',
        'The schema is created by your **real migrations** when the context starts. So Flyway or Liquibase is tested at the same time, and `ddl-auto` stays off. Whoever wants to test a migration with old data starts an empty container, migrates to version N−1, inserts rows and then runs version N.'],
      c: ['tip', 'Clean up before the test, not after: then the data of a red test remain visible.'], on: ['test', 'pg'], o: { mem: { c: ['rollback', 'TRUNCATE', 'new keys'], hl: [1] } }, note: 'TRUNCATE orders, items RESTART IDENTITY CASCADE', m: ['PostgreSQL', 'shared', 'one'] },
    { tag: 'TRADE-OFF', n: 'Speed', h: 'Three seconds, not three minutes',
      p: ['A PostgreSQL container needs one to three seconds, once per build if it is shared. The initial download of the image is longer, so CI should cache it. Small images (`-alpine`), data in memory with `withTmpFs`, and switched-off `fsync`, which the PostgreSQL class sets itself, bring additional time.',
        'For local work there is **reuse**: `withReuse(true)` plus `testcontainers.reuse.enable=true` in the file `.testcontainers.properties` in your home directory. The container then survives the build and is found again next time. Only for your own machine: on the build server every run should start fresh. And be aware that old data are still in it.'],
      c: ['tip', 'withReuse(true) only locally; the switch belongs into your home directory, not into the project.'], on: ['tc', 'pg'], o: { mem: { c: ['shared: 3 s', 'per class: 60 s', 'reuse: 0 s'], hl: [2] } }, note: 'testcontainers.reuse.enable=true', m: ['PostgreSQL', 'stays running', 'the same'] },
    { tag: 'CASE', n: 'Development', h: 'Start the application with its containers',
      p: ['The third part of the first program is a `main` method in the test directory: `SpringApplication.from(ShopApplication::main).with(Containers.class).run(args)`. With one click you start your application including PostgreSQL and Redis, with the same definition as in the tests. New colleagues need only Docker and an IDE, no pages of set-up instructions. Maven has `spring-boot:test-run` for it, Gradle `bootTestRun`.',
        'With `@RestartScope` or reuse, the data survive a restart by the DevTools. The alternative is **Docker Compose** support: Boot finds a `compose.yaml`, starts the services and connects to them in the same way. Compose suits a fixed environment for the whole team, Testcontainers the tests; the two may exist side by side.'],
      c: ['tip', 'TestShopApplication in src/test: the application with its containers in one click.'], on: ['test', 'tc', 'pg', 'more'], o: { mem: { c: ['bootTestRun', 'compose.yaml'], hl: [0] } }, note: './mvnw spring-boot:test-run', m: ['all', 'developer’s machine', 'automatic'] },
    { tag: 'CASE', n: 'CI', h: 'On the build server',
      p: ['GitHub Actions with Linux runners has Docker ready: `./mvnw verify` is enough. If the build itself runs in a container, it needs access to a Docker daemon, through the socket of the host or Docker-in-Docker. Then the address is not always `localhost`, which is why your code always uses `getHost()` and never a fixed name.',
        'Give the images exact versions: `postgres:latest` makes a build red one morning without any change to the code. The best version is the one in production. And separate the fast tests from those with containers by names (`…IT` with the Failsafe plugin) or JUnit tags, so that the first feedback arrives after seconds.'],
      v: 'Testcontainers 2: other module and package names', c: ['warn', 'Never “latest”: the image version belongs to the test, like that of a library.'], on: ['tc', 'pg'], o: { mem: { c: ['postgres:18-alpine ✓', 'postgres:latest ✗'], hl: [1] } }, note: 'org.testcontainers:testcontainers-postgresql:2.0.5', m: ['pinned image', 'CI runner', 'getHost()'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'Why not simply H2?',
      p: ['“Why Testcontainers rather than H2?” Because the tests otherwise check another database: other SQL, other locks, other errors. “Is that not slow?” Three seconds per build, if the container is shared and the context cached. “How do you share it?” As a bean with `@ServiceConnection` in a common configuration.',
        '“What if there is no Docker?” Then a separately installed database for tests, with its own schema per build; H2 only for tests in which SQL does not matter. If you can also explain why a static `@Container` in a base class collides with the context cache, you have obviously done it yourself.'],
      c: ['tip', 'The story “connection refused from the second class” proves experience.'], on: ['test', 'tc', 'pg'], o: { mem: { c: ['same SQL', 'same locks', 'same errors'], hl: [1] } }, note: 'cost: 3 s per build, not per class', m: ['the real one', 'container', 'random'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['The first program needs Docker and is only shown here; copy it into a project created with start.spring.io and the dependencies PostgreSQL and Testcontainers. The two others run on their own: the second with H2, the third as a model of the wait strategies in the browser.',
        'If you want to change over in an existing project, begin with the repository tests: exchange the H2 dependency, add the container and see what turns red. Each red test was an error that nobody had seen before.'],
      c: ['key', 'Real database, one container, one context, a proper wait strategy.'], on: ['test', 'tc', 'pg', 'more'], o: { mem: { c: ['bean', '@ServiceConnection', 'pinned', 'shared'], hl: [1] } }, note: '@Import(Containers.class)', m: ['infrastructure', 'container', 'random'],
      table: [['Situation', 'Take'], ['Spring Boot', '@Bean + @ServiceConnection'], ['Unknown product', 'GenericContainer + wait strategy'], ['Many classes', 'one configuration, never @Container in a base class'], ['Clean data', 'TRUNCATE before each test'], ['Local speed', 'reuse'], ['Services of others', 'WireMock']] },
  ],
  code: { title: 'JAVA', name: 'BookRepositoryIT.java', note: 'Three ways to use containers with Spring Boot; needs Docker, so it is shown without an output.', lib: 'Spring Boot 4.2 + JUnit 6 + JPA + Spring Data + Test Slices + Testcontainers 2', norun: true,
    src: `package shop;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.*;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.junit.jupiter.*;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;
import static org.assertj.core.api.Assertions.assertThat;

// 1. The container belongs to the Spring context: one start for all test classes that share this configuration
@TestConfiguration(proxyBeanMethods = false)
class Containers {
  @Bean @ServiceConnection
  PostgreSQLContainer postgres() { return new PostgreSQLContainer("postgres:18-alpine"); }

  @Bean @ServiceConnection(name = "redis")                            // GenericContainer: say what is inside
  GenericContainer<?> redis() { return new GenericContainer<>(DockerImageName.parse("redis:8-alpine")).withExposedPorts(6379); }
}

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)   // keep PostgreSQL, no H2
@Import(Containers.class)
class BookRepositoryIT {
  @Autowired JdbcTemplate jdbc;
  @Test void onConflictIsPostgres() {                                 // H2 would refuse this statement
    jdbc.execute("CREATE TABLE stock(sku TEXT PRIMARY KEY, n INT, info JSONB)");
    String upsert = "INSERT INTO stock VALUES ('a', 1, '{\\"box\\": 7}') ON CONFLICT (sku) DO UPDATE SET n = stock.n + 1";
    jdbc.update(upsert);
    jdbc.update(upsert);
    assertThat(jdbc.queryForObject("SELECT n FROM stock WHERE info ->> 'box' = '7'", Integer.class)).isEqualTo(2);
  }
}

// 2. The JUnit extension starts and stops the container for this class; properties are set by hand
@Testcontainers
class PlainPostgresIT {
  @Container static final PostgreSQLContainer DB = new PostgreSQLContainer("postgres:18-alpine").withReuse(false);

  @DynamicPropertySource
  static void properties(DynamicPropertyRegistry r) {
    r.add("spring.datasource.url", DB::getJdbcUrl);                   // the port is known only after the start
    r.add("spring.datasource.username", DB::getUsername);
    r.add("spring.datasource.password", DB::getPassword);
  }
}

// 3. The same containers during development: run this main method instead of the real one
class TestShopApplication {
  public static void main(String[] args) {
    org.springframework.boot.SpringApplication.from(a -> { }).with(Containers.class).run(args);
  }
}` },
  codes: [
    { title: 'JAVA', name: 'H2IsNotPostgres.java', note: 'Six PostgreSQL statements tried on H2, with and without its PostgreSQL mode.', lib: 'Spring Framework 7.1 + JDBC',
    src: `import java.sql.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {                                                  // statements that PostgreSQL accepts, tried on H2
  public static void main(String[] args) {
    for (String mode : List.of("", ";MODE=PostgreSQL")) {
      var jdbc = new JdbcTemplate(new DriverManagerDataSource("jdbc:h2:mem:t" + mode.length() + ";DB_CLOSE_DELAY=-1" + mode));
      jdbc.execute("CREATE TABLE stock(sku VARCHAR(10) PRIMARY KEY, n INT)");
      jdbc.update("INSERT INTO stock VALUES ('a', 1)");
      System.out.println(mode.isEmpty() ? "H2" : "H2 in PostgreSQL mode");
      var statements = new LinkedHashMap<String, String>();
      statements.put("upsert ", "INSERT INTO stock VALUES ('a', 1) ON CONFLICT (sku) DO UPDATE SET n = stock.n + 1");
      statements.put("jsonb  ", "CREATE TABLE doc(id INT, info JSONB)");
      statements.put("partial", "CREATE UNIQUE INDEX one ON stock(n) WHERE n > 5");
      statements.put("cast   ", "SELECT '7'::int");
      statements.put("lock   ", "SELECT sku FROM stock FOR UPDATE SKIP LOCKED");
      statements.put("returns", "INSERT INTO stock VALUES ('b', 2) RETURNING sku");
      statements.forEach((name, sql) -> {
        try { jdbc.execute(sql); System.out.println("  " + name + " accepted"); }
        catch (RuntimeException e) { System.out.println("  " + name + " refused"); }
      });
    }
  }
}`,
    out: `H2
  upsert  refused
  jsonb   refused
  partial refused
  cast    accepted
  lock    accepted
  returns refused
H2 in PostgreSQL mode
  upsert  refused
  jsonb   accepted
  partial refused
  cast    accepted
  lock    accepted
  returns refused` },
    { title: 'JAVA', name: 'WaitStrategies.java', note: 'A container without Docker: when is it really ready?', noviz: true,
    src: `import java.util.*;
import java.util.function.*;

class FakeContainer {                                                // a container without Docker: states, port, log
  private static int nextPort = 49_152;
  final String image; final int inside; int outside; long now; private final long readyAfter;
  final List<String> log = new ArrayList<>();
  FakeContainer(String image, int inside, long readyAfter) { this.image = image; this.inside = inside; this.readyAfter = readyAfter; }
  void start() { outside = nextPort++; log.add("starting " + image); }
  void tick(long ms) { now += ms; if (now >= readyAfter && log.size() == 1) log.add("database system is ready to accept connections"); }
  boolean portOpen() { return now >= 200; }                           // open long before the database is ready
}

class Wait {
  static long until(FakeContainer c, Predicate<FakeContainer> ready, long timeout) {
    while (!ready.test(c)) {
      if (c.now >= timeout) throw new IllegalStateException("Timed out waiting for " + c.image);
      c.tick(100);
    }
    return c.now;
  }
}

public class Main {
  static void query(FakeContainer c) { System.out.println("  first query after " + c.now + " ms: " + (c.log.size() > 1 ? "ok" : "the database system is starting up")); }
  public static void main(String[] args) {
    var a = new FakeContainer("postgres", 5432, 1_500);
    a.start();
    System.out.println("fixed sleep of 1000 ms");
    a.tick(1_000); query(a);

    var b = new FakeContainer("postgres", 5432, 1_500);
    b.start();
    System.out.println("wait for the port: " + Wait.until(b, FakeContainer::portOpen, 5_000)); query(b);

    var c = new FakeContainer("postgres", 5432, 1_500);
    c.start();
    System.out.println("wait for the log line: " + Wait.until(c, x -> x.log.stream().anyMatch(l -> l.contains("ready to accept")), 5_000)); query(c);
    System.out.println("inside always " + c.inside + ", outside " + a.outside + ", " + b.outside + ", " + c.outside);

    var never = new FakeContainer("oracle", 1521, 60_000);
    never.start();
    try { Wait.until(never, x -> x.log.size() > 1, 3_000); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
  }
}`,
    out: `fixed sleep of 1000 ms
  first query after 1000 ms: the database system is starting up
wait for the port: 200
  first query after 200 ms: the database system is starting up
wait for the log line: 1500
  first query after 1500 ms: ok
inside always 5432, outside 49152, 49153, 49154
Timed out waiting for oracle` },
  ],
  quiz: [
    ['A base class has a static `@Container` field and all tests share a cached context. What happens from the second class on?', ['Everything is fine', 'The context points to a stopped container', 'Two containers run in parallel', 'JUnit reports a compile error'], 1, 'The extension stops the container after each class.'],
    ['What does `@ServiceConnection` do?', ['It hands address and login of the container to Boot', 'It starts Docker', 'It opens port 5432 on the host', 'It loads the schema'], 0, 'Connection details take precedence over the properties.'],
    ['Why is the open port a weak sign that PostgreSQL is ready?', ['PostgreSQL has no port', 'It is always closed', 'It may be open while the database is still starting', 'Docker hides it'], 2, 'Waiting for the log line is reliable.'],
  ],
  cheat: ['Real database in tests: Testcontainers instead of H2.', '@Bean @ServiceConnection PostgreSQLContainer postgres().', 'GenericContainer: @ServiceConnection(name = "redis") and withExposedPorts.', '@Container static = per class; without static = per method.', 'No @Container in a base class with a cached context.', 'Wait strategy instead of sleep.', 'Port and host always from the container.', 'Pin the image version, the one from production.', 'withReuse(true) only on your own machine.'],
}),
'wiremock-contracts': lesson({
  min: 25,
  learn: ['Test an HTTP client against a real server in the test', 'Simulate errors, delays and broken answers with WireMock', 'Verify retries and headers', 'Explain why your own stubs become outdated', 'Compare Spring Cloud Contract and Pact', 'Decide where contract tests are worthwhile'],
  met: ['Consumer', 'Provider', 'Agreement'],
  boxes: [['client', 'Your client', 'code', 'RateClient'], ['wm', 'WireMock', 'server', 'stubs, delays, errors'], ['contract', 'Contract', 'doc', 'example of request + answer'], ['prov', 'Provider', 'globe', 'the other team']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'EXCHANGE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The other service is slow today. What does your code do?',
      p: ['Your shop asks a foreign service for exchange rates. In the unit test the client is a mock that always returns 110. Production is more inventive: 503 during a deployment, an answer after eight seconds, HTML instead of JSON from a proxy, a renamed field after an update. None of this occurs in the tests, and each has already brought an application down.',
        'Two tools close the gap. **WireMock** plays the other service as a real HTTP server, including its bad days. **Contract tests** ensure that your picture of the other side is still correct. The first answers “does my client cope?”, the second “do we both still understand the same thing?”.'],
      c: ['key', 'WireMock tests your behaviour, a contract tests your assumptions.'], on: ['client', 'prov'], o: { mem: { c: ['503', '8 s', 'HTML', 'renamed field'], hl: [1] } }, note: 'when(rates.cents("EUR")).thenReturn(110);   // always sunny', m: ['shop', 'rates service', 'in somebody’s head'], hub: [['rest', 'contract-testing']] },
    { tag: 'CONCEPT', n: 'WireMock', h: 'A real server with prepared answers',
      p: ['`new WireMockServer(options().dynamicPort())` starts an HTTP server on a free port. With `stubFor(get("/rates/EUR").willReturn(okJson("…")))` you say what it answers. Your client gets `server.baseUrl()` as its address and notices no difference: sockets, headers, body, timeouts, everything is real.',
        'In contrast to `MockRestServiceServer`, it does not matter which HTTP client you use, nor how often you change it. In the first program the normal case returns 110; the stub demands the header `X-Client` and would not match without it. A request without a matching stub gets 404 with a detailed description of what was closest.'],
      c: ['tip', 'The base URL of a client must be configurable. That is all WireMock needs.'], on: ['client', 'wm'], f: [['client', 'wm', 'good', 'real HTTP']], o: { mem: { c: ['GET /rates/EUR', 'X-Client: shop', '200 cents 110'], hl: [2] } }, note: 'get("/rates/EUR").withHeader("X-Client", equalTo("shop")).willReturn(okJson(…))', m: ['shop', 'WireMock', 'your stub'],
      table: [['Tool', 'Real HTTP', 'Bound to'], ['@MockitoBean client', 'no', 'your interface'], ['MockRestServiceServer', 'no', 'RestClient, RestTemplate'], ['WireMock', 'yes', 'nothing'], ['MockWebServer (OkHttp)', 'yes', 'nothing, simpler']] },
    { tag: 'CODE', n: 'With Spring', h: 'Connecting it to a Boot test',
      p: ['The address of the foreign service is a property, say `rates.url`. In the test it is set to the port of WireMock, either with `@DynamicPropertySource` or with the library `wiremock-spring-boot`: `@EnableWireMock(@ConfigureWireMock(baseUrlProperties = "rates.url"))` starts the server and sets the property. Reset the stubs between tests with `server.resetAll()`; the extension does this by itself.',
        'Start one server for the whole suite, not one per class, since another address would mean another context. Longer answers belong into files under `src/test/resources/__files`, included with `withBodyFile("rate.json")`. Best are real, recorded answers of the partner with personal data removed, because they contain the oddities nobody thinks of.'],
      c: ['tip', 'Use recorded real answers as stubs; invented ones are always too tidy.'], on: ['client', 'wm'], o: { mem: { c: ['rates.url', '= server.baseUrl()'], hl: [1] } }, note: 'r.add("rates.url", server::baseUrl);', m: ['shop', 'WireMock', 'recorded JSON'] },
    { tag: 'CASE', n: 'Errors', h: 'First 503, then 200: does the retry work?',
      p: ['A **scenario** is a small state machine: in the state `STARTED` the stub returns 503 and sets the state to “up”; in this state it returns 200. The client in the program repeats server errors twice with the `RetryTemplate`, so the call yields 100. Then `verify(2, getRequestedFor(urlEqualTo("/rates/USD")))` proves that there really were two requests.',
        'Without this verification a green test would be ambiguous. Equally important is the opposite test: a 400 must **not** be repeated, and a POST only if it is idempotent. `verify(1, …)` says so. This is one of the rare cases in which counting calls is right, because the number of calls is the requirement.'],
      c: ['key', 'Test retries in both directions: 503 is repeated, 400 is not.'], on: ['client', 'wm'], f: [['client', 'wm', 'bad', '503'], ['client', 'wm', 'good', '200']], o: { mem: { c: ['1st: 503', '2nd: 200', 'verify(2)'], hl: [2] } }, note: 'whenScenarioStateIs(STARTED) … willSetStateTo("up")', m: ['shop', 'wobbly', 'retry on 5xx'] },
    { tag: 'CASE', n: 'Slow', h: 'The most dangerous answer comes too late',
      p: ['`withFixedDelay(6_000)` delays the answer. The client has a read timeout of two seconds and gets a `ResourceAccessException`. If your test hangs for six seconds here instead, you have found a serious error: a client **without** a timeout. In production every thread would then wait for the foreign service until your application stands still, too.',
        'There is also `withUniformRandomDelay` and `withChunkedDribbleDelay`, which sends the body in small pieces and so tests whether a limit applies to the whole answer or only between two pieces. `Fault.CONNECTION_RESET_BY_PEER` closes the connection hard. Keep the timeout in the test configurable, for example 200 ms, so the suite does not wait for seconds.'],
      c: ['warn', 'If this test hangs, your client has no timeout: the most frequent cause of cascading failures.'], on: ['client'], bad: ['wm'], o: { mem: { c: ['delay 6 s', 'timeout 2 s', 'ResourceAccessException'], hl: [1] } }, note: 'okJson("{}").withFixedDelay(6_000)', m: ['shop', 'too slow', 'timeout 2 s'] },
    { tag: 'CASE', n: 'Nonsense', h: 'Status 200 and a body that is not usable',
      p: ['Status 200 does not mean that the content is right. In the program the JSON ends in the middle; the client reports a `RestClientException`. Other cases from real life: an HTML login page from a proxy with status 200, an empty body, `null` in a field that was never empty, a number as text, an unknown enum value.',
        'Decide for each case what should happen and write it down as a test: use a default value, pass on a comprehensible error, take the last good value from a cache. Two or three such tests per client are enough. At the end, `findAllUnmatchedRequests()` shows whether the client has asked for something you did not expect; in the program that is the call for XXX.'],
      c: ['tip', 'One test each: 404, 5xx, timeout, unreadable body. That covers most failures.'], on: ['client'], bad: ['wm'], o: { mem: { c: ['{"code":', '<html>', 'empty', 'unknown enum'], hl: [0] } }, note: 'broken JSON: RestClientException', m: ['shop', 'talks nonsense', 'error or default'] },
    { tag: 'PROBLEM', n: 'Outdated stubs', h: 'Your stub is a photograph',
      p: ['Your stub says `{"code":"EUR","cents":110}`. In spring the other team renames `cents` to `minorUnits`. Your tests are still green, theirs too, and after the deployment nothing works. The stub contains **your idea** of the other side on the day you wrote it, and nobody compares it with reality.',
        'The usual answer is an end-to-end test with all services in a shared environment. It finds the error late, is slow, fails for a hundred foreign reasons, and blocks all teams. Contract tests find the same error earlier and individually: each side checks **alone** against the same written agreement.'],
      c: ['warn', 'Green tests on both sides, broken in between: stubs without a contract.'], on: ['client', 'prov'], bad: ['wm'], o: { mem: { c: ['stub: cents', 'reality: minorUnits'], hl: [1] } }, note: 'consumer green + provider green ≠ works', m: ['shop', 'changed', 'outdated'] },
    { tag: 'SOLUTION', n: 'Contract', h: 'An example that both sides check',
      p: ['A contract is a concrete example: for `GET /orders/7` the answer has status 200, a numeric `id` and a numeric `total`. It is used twice. On the consumer side it becomes a **stub** against which the client is tested. On the provider side it becomes a **test**: the request is sent to the real controller and the answer compared.',
        'The second program contains this idea in small form. Version 2 adds a field: nobody is bothered. Version 3 renames `total` and changes the type: the contract of `invoice` is broken, the one of `shipping`, which does not use this field, remains intact. The provider now knows **before** the deployment whom it would affect.'],
      c: ['key', 'One contract, two uses: stub for the consumer, test for the provider.'], on: ['client', 'contract', 'prov'], f: [['contract', 'client', 'good', 'stub'], ['contract', 'prov', 'good', 'test']], o: { mem: { c: ['v1 ok', 'v2 + country ok', 'v3 total missing'], hl: [2] } }, note: 'invoice: [total is missing] → can be deployed: false', m: ['invoice, shipping', 'orders', 'contract'] },
    { tag: 'CONCEPT', n: 'Spring Cloud Contract', h: 'Contracts in the repository of the provider',
      p: ['With Spring Cloud Contract the agreements lie as YAML, Groovy or Java files in the project of the **provider**. The build plugin creates a JUnit test from each one, which runs against your controllers through MockMvc. If all are green, it packs the WireMock stubs into a JAR of their own and publishes it with the version.',
        'The consumer adds `@AutoConfigureStubRunner(ids = "com.shop:orders:+:stubs:8090")`. This loads the JAR and starts WireMock with these stubs. They are guaranteed to be right, since the provider has tested them. Consumers propose changes through a pull request to the provider. It fits well if both sides use Spring and share a Maven repository.'],
      c: ['tip', 'Stubs from the build of the provider cannot be outdated: they have been tested there.'], on: ['contract', 'prov', 'client', 'wm'], f: [['contract', 'prov', 'good', 'generated test'], ['contract', 'wm', 'good', 'stub JAR']], o: { mem: { c: ['shouldReturnOrder.yml', 'generated test', 'orders-stubs.jar'], hl: [2] } }, note: 'request: { method: GET, url: /orders/7 }  response: { status: 200, body: { id: 7, total: 1990 } }', m: ['stub runner', 'generated tests', 'in the provider’s repo'] },
    { tag: 'CONCEPT', n: 'Pact', h: 'The consumer writes down what it needs',
      p: ['With Pact the **consumer** starts. Its test describes the request and the minimum answer, runs against the Pact mock server, and writes a JSON file, the pact. This goes to a **Pact Broker**. The provider fetches all pacts of all consumers and replays them against itself; with `@State("order 7 exists")` it prepares the necessary data.',
        'The broker knows which version of which service was tested with which. `can-i-deploy` answers in the pipeline whether a version fits with everything that is currently running in production. That works across languages: a consumer in TypeScript, a provider in Java. The price is an additional service and discipline on both sides.'],
      c: ['key', 'can-i-deploy: ask before the deployment, not after it.'], on: ['client', 'contract', 'prov'], f: [['client', 'contract', 'good', 'writes'], ['contract', 'prov', 'good', 'verifies']], o: { mem: { c: ['pact file', 'broker', 'can-i-deploy'], hl: [2] } }, note: 'pact-broker can-i-deploy --pacticipant orders --version 3 --to-environment production', m: ['writes the pact', 'verifies it', 'broker'],
      table: [['', 'Spring Cloud Contract', 'Pact'], ['Written by', 'provider’s repo, proposals by PR', 'consumer’s test'], ['Exchange', 'stub JAR in Maven', 'broker'], ['Languages', 'mainly JVM', 'many'], ['Who uses what', 'not visible', 'visible per consumer'], ['Messages (Kafka)', 'yes', 'yes']] },
    { tag: 'TRADE-OFF', n: 'What belongs in it', h: 'As little as possible, as much as necessary',
      p: ['A contract is not a functional test. It says: this address exists, these fields have these types. It does not say that the discount for seven items is 5 %. Only include fields that you **really use**; otherwise the provider may not change anything any more, although nobody would be disturbed. Match types and formats, not values.',
        'And it is not worthwhile everywhere. Between two teams in one company with frequent deployments the benefit is great. For a public API with unknown consumers you check compatibility with a **comparison of the OpenAPI documents** instead. With a payment provider you cannot negotiate; there you test regularly against its sandbox. Within a modular monolith the compiler does the work.'],
      c: ['warn', 'Whoever writes every field into the contract freezes the provider.'], on: ['contract'], bad: ['prov'], o: { mem: { c: ['used fields ✓', 'types ✓', 'values ✗', 'business rules ✗'], hl: [0] } }, note: 'total: any integer, not 1990', m: ['uses 2 fields', 'has 14', 'covers 2'],
      table: [['Situation', 'Take'], ['Teams in one company', 'Pact or Spring Cloud Contract'], ['Public API', 'OpenAPI diff in the pipeline'], ['Large external provider', 'sandbox + WireMock'], ['Modules in one application', 'compiler, Modulith']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'How do you test microservices without starting them all?',
      p: ['A good answer has three layers. Each service on its own with real infrastructure in containers and foreign services through WireMock. Contracts between the services, checked in both pipelines. And a handful of end-to-end tests, or rather monitoring in production, for the most important path.',
        '“What does WireMock not give you?” The certainty that the stubs are right. “And what does the contract not give you?” The correctness of the business logic. “Who is allowed to break a contract?” Nobody alone: first the provider offers old and new in parallel, then the consumers change, then the old one goes (expand and contract).'],
      c: ['tip', 'Name what each tool does not prove. That is what the question is after.'], on: ['client', 'wm', 'contract', 'prov'], o: { mem: { c: ['service + WireMock', 'contract', 'few end-to-end'], hl: [1] } }, note: 'total → add amount → consumers move → remove total', m: ['moves in step 2', 'offers both', 'changes last'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['Extend the first program: a stub that returns 400, and a `verify(1, …)` that proves that it is not repeated. Then remove the read timeout and watch how long the program takes. In the second program, let version 4 offer `total` and `amount` at the same time: all contracts are satisfied again.',
        'The next lesson asks the last question of this module: what happens if not one but a thousand users come?'],
      c: ['key', 'Bad days with WireMock, agreements with contracts, end-to-end only as an exception.'], on: ['client', 'wm', 'contract', 'prov'], o: { mem: { c: ['404', '5xx', 'timeout', 'broken body', 'contract'], hl: [4] } }, note: 'stub what they say, contract what you agreed', m: ['tested', 'tested', 'written down'],
      table: [['Question', 'Tool'], ['Does my mapping work?', '@RestClientTest or WireMock'], ['Retry, timeout, broken body?', 'WireMock'], ['Do we still understand each other?', 'contract test'], ['May I deploy version 3?', 'can-i-deploy'], ['Is the rule right?', 'unit test']] },
  ],
  code: { title: 'JAVA', name: 'WireMockClient.java', note: 'A client with timeout and retry against a server with good and bad days.', lib: 'Spring Framework 7.1 + WireMock 3 + Spring MVC',
    src: `import com.github.tomakehurst.wiremock.WireMockServer;
import com.github.tomakehurst.wiremock.stubbing.Scenario;
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.core.retry.*;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.*;
import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;

class RateClient {
  record Rate(String code, int cents) { }
  private final RestClient http;
  private final RetryTemplate retry = new RetryTemplate(RetryPolicy.builder().maxRetries(2).delay(Duration.ofMillis(10))
      .includes(HttpServerErrorException.class).build());
  RateClient(String url) {
    var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build());
    factory.setReadTimeout(Duration.ofSeconds(2));
    http = RestClient.builder().baseUrl(url).requestFactory(factory).build();
  }
  int cents(String code) {
    return retry.invoke(() -> http.get().uri("/rates/{c}", code).header("X-Client", "shop").retrieve().body(Rate.class).cents());
  }
}

public class Main {
  static void call(String label, RateClient c, String code) {
    try { System.out.println(label + ": " + c.cents(code)); }
    catch (RestClientException e) { System.out.println(label + ": " + e.getClass().getSimpleName()); }
  }
  public static void main(String[] args) {
    var server = new WireMockServer(options().dynamicPort());
    server.start();
    try {
      var client = new RateClient(server.baseUrl());
      server.stubFor(get("/rates/EUR").withHeader("X-Client", equalTo("shop")).willReturn(okJson("{\\"code\\":\\"EUR\\",\\"cents\\":110}")));
      call("normal", client, "EUR");
      call("no stub", client, "XXX");

      server.stubFor(get("/rates/USD").inScenario("wobbly").whenScenarioStateIs(Scenario.STARTED).willReturn(serviceUnavailable()).willSetStateTo("up"));
      server.stubFor(get("/rates/USD").inScenario("wobbly").whenScenarioStateIs("up").willReturn(okJson("{\\"code\\":\\"USD\\",\\"cents\\":100}")));
      call("503, then 200", client, "USD");
      server.verify(2, getRequestedFor(urlEqualTo("/rates/USD")));     // the retry really happened

      server.stubFor(get("/rates/GBP").willReturn(okJson("{}").withFixedDelay(6_000)));
      call("too slow", client, "GBP");
      server.stubFor(get("/rates/JPY").willReturn(okJson("{\\"code\\":")));
      call("broken JSON", client, "JPY");
      server.verify(0, postRequestedFor(anyUrl()));
      System.out.println("requests without a stub: " + server.findAllUnmatchedRequests().size());
    } finally { server.stop(); }
  }
}`,
    out: `normal: 110
no stub: NotFound
503, then 200: 100
too slow: ResourceAccessException
broken JSON: RestClientException
requests without a stub: 1` },
  codes: [
    { title: 'JAVA', name: 'ContractCheck.java', note: 'Which provider version breaks which consumer? Contract tests in small form.', src: `import java.util.*;

public class Main {
  // A contract written down by the consumer: this request, at least these fields with these types
  record Contract(String consumer, String request, int status, Map<String, String> fields) { }

  static Object provider(int version, String request) {               // the answers of the real service, by version
    if (!request.equals("GET /orders/7")) return Map.of("status", 404);
    return switch (version) {
      case 1 -> Map.of("status", 200, "id", 7, "total", 1990, "city", "Pune");
      case 2 -> Map.of("status", 200, "id", 7, "total", 1990, "city", "Pune", "country", "IN");   // a new field
      default -> Map.of("status", 200, "id", 7, "amount", "19.90", "city", "Pune");               // renamed, now text
    };
  }
  static List<String> verify(Contract c, int version) {
    var answer = (Map<?, ?>) provider(version, c.request());
    var broken = new ArrayList<String>();
    if (!answer.get("status").equals(c.status())) broken.add("status " + answer.get("status"));
    c.fields().forEach((name, type) -> {
      Object v = answer.get(name);
      if (v == null) broken.add(name + " is missing");
      else if (!v.getClass().getSimpleName().equals(type)) broken.add(name + " is " + v.getClass().getSimpleName());
    });
    return broken;
  }
  public static void main(String[] args) {
    var contracts = List.of(
        new Contract("invoice", "GET /orders/7", 200, new TreeMap<>(Map.of("id", "Integer", "total", "Integer"))),
        new Contract("shipping", "GET /orders/7", 200, new TreeMap<>(Map.of("id", "Integer", "city", "String"))));
    for (int version = 1; version <= 3; version++) {
      System.out.println("provider version " + version);
      boolean deploy = true;
      for (Contract c : contracts) {
        var broken = verify(c, version);
        deploy &= broken.isEmpty();
        System.out.println("  " + c.consumer() + ": " + (broken.isEmpty() ? "ok" : broken));
      }
      System.out.println("  can be deployed: " + deploy);
    }
  }
}`,
    out: `provider version 1
  invoice: ok
  shipping: ok
  can be deployed: true
provider version 2
  invoice: ok
  shipping: ok
  can be deployed: true
provider version 3
  invoice: [total is missing]
  shipping: ok
  can be deployed: false` },
  ],
  quiz: [
    ['What does WireMock **not** prove?', ['That the client has a timeout', 'That a 503 is repeated', 'That the real service still answers like the stub', 'That the header is sent'], 2, 'The stub is your idea; a contract test compares it with the provider.'],
    ['Who writes the agreement with Pact?', ['The consumer, in its test', 'The provider, as OpenAPI', 'The broker', 'The operations team'], 0, 'The provider then verifies all pacts.'],
    ['A provider adds a field to its answer. What do the contracts of the consumers say?', ['Broken, unknown field', 'Fulfilled, since only required fields are checked', 'They have to be rewritten', 'Only Pact is fulfilled'], 1, 'Additional fields are a compatible change.'],
  ],
  cheat: ['WireMockServer(options().dynamicPort()), client with server.baseUrl().', 'Scenario: 503, then 200; verify(2, …) proves the retry.', 'withFixedDelay: does your client have a timeout?', 'One test each: 404, 5xx, timeout, broken body.', 'Stubs age; contracts are checked by both sides.', 'Spring Cloud Contract: provider’s repo, stub JAR.', 'Pact: consumer writes, broker, can-i-deploy.', 'Only used fields, types instead of values.', 'Breaking change: offer both, switch over, remove.'],
}),
'performance-tests': lesson({
  min: 25,
  learn: ['Turn “it must be fast” into a testable goal', 'Read percentiles and distrust averages', 'Distinguish open and closed load models', 'Write a load test with Gatling, and know k6 and JMeter', 'Explain why response times explode at high utilisation', 'Find the bottleneck and avoid false measurements'],
  met: ['Load', 'p95 / p99', 'Bottleneck'],
  boxes: [['gen', 'Load generator', 'gear', 'Gatling, k6, JMeter'], ['app', 'Application', 'server', 'threads, pool, heap'], ['db', 'Database', 'db', 'connections, locks'], ['rep', 'Evaluation', 'chart', 'percentiles, errors']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MEASUREMENT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One user is happy. What about a thousand?',
      p: ['All functional tests are green. On the day of the campaign, 200 orders per second arrive, the response times rise from 50 milliseconds to eight seconds, and then the first instance fails. The code was correct the whole time; it had just never been asked what happens under load.',
        'A performance test answers this **before** the campaign: how many requests per second can the system take, how long do they take then, what gives way first? This lesson covers the few terms you need for it, the most frequent measurement errors, and a real test with Gatling. The first two programs run in plain Java, so that you can check the numbers yourself.'],
      c: ['key', 'Correct and fast are two properties. Each needs its own tests.'], on: ['gen', 'app'], f: [['gen', 'app', 'bad', '200 / s']], o: { mem: { c: ['1 user: 50 ms', '200 / s: 8 s'], hl: [1] } }, note: 'GET /products/42 → 50 ms (on my laptop, alone)', m: ['200 / s', '?', '?'], hub: [['rest', 'load-testing']] },
    { tag: 'CONCEPT', n: 'The goal', h: '“Fast” cannot be tested',
      p: ['A testable goal has four parts: which operation, at what load, which percentile, which limit. For example: “`POST /orders`, 50 per second for ten minutes, p95 below 300 ms, errors below 0.1 %”. Such a sentence is also called an SLO. Without it, each test ends in a discussion about whether the result is good.',
        'You obtain the load from reality: highest number per hour from the access log, divided by 3600, multiplied by a factor of two to four for peaks inside the hour and a reserve for growth. An example: 90,000 orders in the strongest hour are 25 per second on average; test with 75. Also adopt the mix of operations: nine times reading, once ordering.'],
      c: ['tip', 'Operation + load + percentile + limit. If one is missing, it is a wish.'], on: ['gen', 'rep'], o: { mem: { c: ['POST /orders', '50 / s', 'p95 < 300 ms', 'errors < 0.1 %'], hl: [2] } }, note: '90 000 per hour = 25 / s average → test 75 / s', m: ['50 / s, 10 min', '< 300 ms', 'unknown'] },
    { tag: 'CONCEPT', n: 'Percentiles', h: 'The average belongs to nobody',
      p: ['97 requests take 20 ms, three take 1.5, 2 and 4 seconds. The average is 94 ms, a value that **not one** user experienced. p50 is 20 ms (half were faster), p99 is 2000 ms: one in a hundred waited at least that long. The percentile describes people, the average only arithmetic.',
        'And a rare value is not rare. If a page triggers 20 calls of which 1 % are slow, then 18 % of all pages are slow, as the program calculates: `1 − 0.99²⁰`. That is why you look at p95 and p99, and never average percentiles: the mean of the p99 values of ten servers is not the p99 of the whole. You need the distribution for this, e.g. as a histogram.'],
      c: ['key', 'p99 = 2 s means: 1 % of requests take at least 2 seconds, and most users belong to it at some time.'], on: ['rep'], o: { mem: { c: ['average 94', 'p50 20', 'p95 20', 'p99 2000', 'max 4000'], hl: [3] } }, note: '20 calls per page, 1 % slow: 18 % of the pages are slow', m: ['100 requests', '20 / 2000 ms', '3 outliers'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'THEORY', n: 'Open or closed', h: 'Does the next user wait for the previous one?',
      p: ['In the **closed** model there is a fixed number of virtual users: each sends, waits for the answer, thinks, sends again. If the server becomes slow, the load automatically decreases. In the **open** model a certain number arrive per second, regardless of how the server is doing. That is how the internet behaves: nobody refrains from visiting your shop because somebody else is still waiting.',
        'The program lets a server stand still for one second. The closed model reports p99 = 10 ms, since only a single request was affected. The open one with 50 per second reports p95 = 890 ms, because everybody who arrived in this second had to wait. The omission in the first case is called **coordinated omission**, and is the most frequent error in home-made load tests.'],
      c: ['warn', 'A loop “send, wait, send” hides precisely the bad moments.'], on: ['gen', 'app'], f: [['gen', 'app', 'info', 'arrivals']], o: { mem: { c: ['closed: p99 10', 'open: p99 990'], hl: [1] } }, note: 'injectOpen(constantUsersPerSec(50).during(…))', m: ['1 user | 50 / s', '10 | 890 ms', '1 s standstill'],
      table: [['Model', 'Controls', 'Fits'], ['closed', 'number of users at the same time', 'call centre, batch with N workers'], ['open', 'arrivals per second', 'websites, public APIs']] },
    { tag: 'THEORY', n: 'Little’s law', h: 'How many requests are in the house at the same time?',
      p: ['Little’s law says: concurrent requests = arrivals per second × time spent. With 200 per second and 0.25 seconds, 50 are being processed at the same time. This holds for every stable system, without any assumption about the distribution, and is the most useful formula of the subject.',
        'With it you calculate sizes. If each request holds a database connection for 20 ms, 200 per second need four connections on average; a pool of ten is comfortable. If the database becomes slower and needs 100 ms, it is already 20, and the pool is exhausted. It also shows the reverse: 50 virtual users with 0.25 s and without a pause generate at most 200 requests per second, no matter what you hoped for.'],
      c: ['key', 'Concurrency = rate × duration. Calculate before you turn up the pool size.'], on: ['app', 'db'], o: { mem: { c: ['200 / s × 0.25 s = 50', '200 / s × 0.02 s = 4'], hl: [0] } }, note: 'L = λ × W', m: ['200 / s', '250 ms', '50 at once'] },
    { tag: 'THEORY', n: 'The bend', h: 'Why at 90 % everything suddenly becomes slow',
      p: ['A worker that needs 10 ms manages 100 requests per second. At 50 the response time is 20 ms, at 80 it is 50, at 90 it is 100, at 99 a full second. Nothing is broken here: since requests arrive irregularly, a queue forms, and its length grows with `1 / (1 − load)`. At 100 % it grows for ever.',
        'Two consequences. First, plan for a utilisation of 60 to 70 %, not 95; the reserve is not waste but the price of short response times. Second, limit queues. An unlimited queue turns overload into minute-long response times and finally an `OutOfMemoryError`; a limited one rejects with 503, and the rest are served quickly.'],
      c: ['warn', 'From about 80 % utilisation, every further percent costs disproportionately.'], on: ['app'], bad: ['app'], o: { mem: { c: ['50 %: 20 ms', '80 %: 50 ms', '90 %: 100 ms', '99 %: 1000 ms'], hl: [2] } }, note: 'response = service / (1 − load)', m: ['50 → 99 / s', '20 → 1000 ms', 'the queue'], hub: [['sys', 'backpressure']] },
    { tag: 'CONCEPT', n: 'More is less', h: 'Beyond the peak, throughput falls',
      p: ['The second part of the program raises the number of users step by step: 1 → 100 requests per second, 8 → 646, 32 → 1319, 64 → 1305, 128 → 989. Up to 32 it rises, ever more slowly, and then it **falls**. Contention for locks and connections limits, coordination between the workers makes it worse.',
        'So a load test looks for the **bend**, not for a single number. Raise the load in steps, hold each for some minutes, and note throughput and p95. Where the throughput stops rising and p95 takes off, the capacity is reached. Your limits for thread pool, connections and concurrent requests belong a little below this.'],
      c: ['tip', 'Raise the load in steps until the curve bends. That is the capacity.'], on: ['gen', 'app', 'db'], o: { mem: { c: ['8 → 646', '32 → 1319', '64 → 1305', '128 → 989'], hl: [1] } }, note: 'best measured step: 32 users', m: ['1 … 128 users', 'rises at 32', 'locks, pool'] },
    { tag: 'CODE', n: 'Gatling', h: 'A load test as Java code',
      p: ['The third program is a complete simulation. `scenario` describes what a user does: look at a product, think for one to three seconds, order. `feed(csv("skus.csv").random())` gives each user different data; with always the same product you only measure your cache. `injectOpen` warms up for two minutes and then holds 50 users per second for ten.',
        'The `assertions` contain the goal from the beginning: p95 below 300 ms, errors below 0.1 %. If it is missed, the Maven or Gradle build fails. So it can run automatically each night. The report shows percentiles over time; look at the course, not only at the total: a p95 that grows steadily for ten minutes indicates a leak.'],
      c: ['key', 'Checks and assertions: an error answer in 2 ms is not a success.'], on: ['gen', 'app', 'rep'], f: [['gen', 'app', 'good', '50 / s'], ['gen', 'rep', 'good', 'report']], o: { mem: { c: ['ramp 2 min', 'hold 10 min', 'p95 < 300', 'errors < 0.1 %'], hl: [2] } }, note: './mvnw gatling:test -Durl=https://staging.example', m: ['50 / s', 'assertion', 'report'] },
    { tag: 'CONCEPT', n: 'k6 and JMeter', h: 'Other tools, same terms',
      p: ['**k6** is a single program; tests are written in JavaScript. An open model is called `constant-arrival-rate` or `ramping-arrival-rate` there, goals are `thresholds: { http_req_duration: ["p(95)<300"] }`. It is popular in teams with several languages and good in pipelines. **JMeter** is older, has a graphical interface and speaks many protocols (JDBC, JMS, FTP).',
        'In JMeter, tests are clicked together in the interface but **executed** on the command line with `-n -t plan.jmx`, since the interface consumes resources itself. Its thread groups are a closed model; there is an Open Model Thread Group in addition. Tests are XML files, hard to compare in a review. Take the tool your team can read; the model and the goal decide over the value of the result.'],
      c: ['tip', 'k6: executor constant-arrival-rate. JMeter: never measure in the graphical interface.'], on: ['gen'], o: { mem: { c: ['Gatling: Java', 'k6: JavaScript', 'JMeter: interface + XML'], hl: [0] } }, note: 'k6 run --out json=result.json checkout.js', m: ['any tool', 'thresholds', 'same terms'],
      table: [['', 'Gatling', 'k6', 'JMeter'], ['Test in', 'Java, Kotlin, Scala, JS', 'JavaScript', 'XML via interface'], ['Model', 'open and closed', 'open and closed', 'closed, open possible'], ['Build', 'Maven, Gradle', 'any pipeline', 'plugin'], ['Strength', 'Java teams, reports', 'simple, many languages', 'many protocols']] },
    { tag: 'CONCEPT', n: 'Kinds', h: 'Load, stress, spike, soak',
      p: ['**Load test**: the expected peak load; is the goal met? **Stress test**: beyond it until something gives way; what fails first, and does the system recover by itself? **Spike**: from 10 to 500 within seconds, like after a push message; does the scaling react in time? **Soak**: normal load for hours; does memory grow, are connections leaking, does a disk fill up?',
        'A **smoke test** with a few users on every build finds gross errors such as a missing index. A micro-benchmark with JMH is something else: it measures a single method in nanoseconds and says little about the application. Begin with the load test for the most important path. One test that runs every week is worth more than five that ran once.'],
      c: ['tip', 'Soak tests find leaks that are never visible in ten minutes.'], on: ['gen', 'app', 'db'], o: { mem: { c: ['load', 'stress', 'spike', 'soak'], hl: [0] } }, note: 'rampUsersPerSec(10).to(500).during(Duration.ofSeconds(10))', m: ['4 profiles', 'depends', 'depends'],
      table: [['Kind', 'Question', 'Duration'], ['smoke', 'does the test itself work?', '1 min'], ['load', 'is the goal met?', '10–30 min'], ['stress', 'what breaks first?', 'until it breaks'], ['spike', 'does it survive jumps?', 'minutes'], ['soak', 'does something leak?', 'hours']] },
    { tag: 'PROBLEM', n: 'False measurements', h: 'Seven ways to measure nonsense',
      p: ['Load generator and application on the same computer take CPU away from each other. A database with 100 rows needs no index. Always the same id comes from the cache. The first minute measures the JIT compiler and not the application. Errors are not counted: a 500 in 3 ms improves the average. The generator itself is at its limit. And one run is not a measurement: repeat three times.',
        'Never run a load test against systems of **others**, and not against production without agreement; it looks like an attack, and cloud costs money. Replace foreign services with WireMock with realistic delays, otherwise you test the payment provider. The environment does not need to be as large as production, but it must have the same shape: the same limits per instance, a similar amount of data.'],
      c: ['warn', 'Real amounts of data, different keys, warmed up, generator on another machine.'], on: ['gen', 'db'], bad: ['rep'], o: { mem: { c: ['same machine', '100 rows', 'same id', 'cold JVM', 'errors ignored'], hl: [1] } }, note: 'status 500 in 3 ms: “faster than ever”', m: ['faked', 'too good', 'in the test'] },
    { tag: 'CASE', n: 'Bottleneck', h: 'Slow under load. Where do I look?',
      p: ['Proceed from outside to inside. Is the CPU of the application at 100 %? Then a profile with Java Flight Recorder helps. Is the CPU idle while response times are high? Then threads are **waiting**: for the connection pool, a lock, a foreign service. The metric `hikaricp.connections.pending` and three thread dumps ten seconds apart usually show it at once.',
        'The usual suspects in Spring applications, by frequency: missing index, N+1 queries, a pool that is too small **because** transactions are too long (an HTTP call inside), a missing timeout, too much logging, garbage collection with a small heap. Always change **one** thing and measure again. Enlarging the pool often only shifts the queue into the database.'],
      c: ['key', 'High CPU: profile. Low CPU and slow: look for what the threads are waiting for.'], on: ['app', 'db', 'rep'], f: [['app', 'db', 'bad', 'waiting']], o: { mem: { c: ['CPU 20 %', 'pending 180', 'active 10 / 10'], hl: [1] } }, note: 'hikaricp.connections.pending = 180', m: ['200 / s', '8 s', 'connection pool'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'How do you load-test a service?',
      p: ['A structured answer: goal with a percentile, load from real numbers, an open model, realistic data, warm-up, raising in steps, observing metrics, one change per run. Then an example: “p95 took off at 60 requests per second, CPU at 20 %, all connections busy; the cause was an HTTP call within the transaction.”',
        '“Why p99 and not the average?” Since the average hides the outliers. “What is coordinated omission?” The generator waits as well and does not measure the waiting time of those who would have arrived. “How many threads do you need?” Little’s law. Whoever can calculate this at the whiteboard stands out from those who only name tools.'],
      c: ['tip', 'Have one bottleneck story ready: symptom, metric, cause, effect.'], on: ['gen', 'app', 'db', 'rep'], o: { mem: { c: ['goal', 'open model', 'steps', 'metrics', 'one change'], hl: [1] } }, note: 'before: 60 / s   after: 210 / s', m: ['60 → 210 / s', '8 s → 120 ms', 'HTTP in the transaction'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['Play with the numbers in the first program: let the standstill last five seconds, or raise the rate to 90 per second and watch how long the queue needs to dissolve. In the second one, halve the contention and see where the peak moves to. The Gatling simulation needs a project with the Gatling plugin.',
        'This closes the module: logic without Spring, layers with slices, HTTP with MockMvc, databases with containers, foreign services with WireMock and contracts, and load with Gatling. Each kind answers a different question, and none replaces another.'],
      c: ['key', 'Goal, open model, percentiles, real data, one change at a time.'], on: ['gen', 'app', 'db', 'rep'], o: { mem: { c: ['p95', 'open', 'steps', 'Little'], hl: [0] } }, note: 'concurrency = rate × duration', m: ['known', 'known', 'known'],
      table: [['Question', 'Tool'], ['Is the goal met?', 'load test with assertions'], ['How much can it take?', 'raise in steps until the bend'], ['How large must the pool be?', 'Little’s law, then measure'], ['Why is it slow?', 'metrics, thread dumps, JFR'], ['Does something leak?', 'soak test'], ['Is this method faster?', 'JMH']] },
  ],
  code: { title: 'JAVA', name: 'Percentiles.java', note: 'Average against percentiles, closed against open load, and Little’s law.', noviz: true,
    src: `import java.util.*;

public class Main {
  static long percentile(List<Long> values, double p) {               // nearest rank
    var s = new ArrayList<>(values);
    Collections.sort(s);
    return s.get((int) Math.ceil(p / 100 * s.size()) - 1);
  }
  static double average(List<Long> v) { return v.stream().mapToLong(Long::longValue).average().orElse(0); }

  // One server that needs 10 ms per request, and stands still for 1000 ms in the middle.
  static final long STALL_FROM = 2_000, STALL_TO = 3_000;
  static long finish(long start) {
    long t = start >= STALL_FROM && start < STALL_TO ? STALL_TO : start;
    return t + 10;
  }
  static List<Long> closed(int requests) {                            // one user: the next request waits for the answer
    var out = new ArrayList<Long>();
    long now = 0;
    for (int i = 0; i < requests; i++) { long end = finish(now); out.add(end - now); now = end + 10; }
    return out;
  }
  static List<Long> open(int requests, int every) {                   // users arrive in any case
    var out = new ArrayList<Long>();
    long free = 0;
    for (int i = 0; i < requests; i++) {
      long arrival = (long) i * every, end = finish(Math.max(arrival, free));
      out.add(end - arrival);
      free = end;
    }
    return out;
  }
  static void report(String label, List<Long> v) {
    System.out.println(label + ": average " + Math.round(average(v)) + ", p50 " + percentile(v, 50) + ", p95 " + percentile(v, 95) + ", p99 " + percentile(v, 99) + ", max " + Collections.max(v));
  }
  public static void main(String[] args) {
    var mostlyFast = new ArrayList<Long>(Collections.nCopies(97, 20L));
    mostlyFast.addAll(List.of(1_500L, 2_000L, 4_000L));
    report("97 fast, 3 slow    ", mostlyFast);
    report("closed model       ", closed(250));
    report("open, 50 per second", open(250, 20));
    System.out.println("20 calls per page, 1 % slow: " + Math.round((1 - Math.pow(0.99, 20)) * 100) + " % of the pages are slow");
    System.out.println("Little: 200 per second x 0.25 s = " + Math.round(200 * 0.25) + " requests at the same time");
  }
}`,
    out: `97 fast, 3 slow    : average 94, p50 20, p95 20, p99 2000, max 4000
closed model       : average 14, p50 10, p95 10, p99 10, max 1010
open, 50 per second: average 212, p50 10, p95 890, p99 990, max 1010
20 calls per page, 1 % slow: 18 % of the pages are slow
Little: 200 per second x 0.25 s = 50 requests at the same time` },
  codes: [
    { title: 'JAVA', name: 'Saturation.java', note: 'Why response times explode near 100 % and throughput falls beyond the peak.', src: `import java.util.*;

public class Main {
  // Queueing: response time = service time / (1 - utilisation), for random arrivals at one worker (M/M/1)
  static double response(double serviceMs, double perSecond) {
    double load = perSecond * serviceMs / 1000;
    return load >= 1 ? Double.POSITIVE_INFINITY : serviceMs / (1 - load);
  }
  // Universal scalability law: contention and coordination eat the gain
  static double throughput(int users, double one, double contention, double crosstalk) {
    return users * one / (1 + contention * (users - 1) + crosstalk * users * (users - 1));
  }
  public static void main(String[] args) {
    for (int perSecond : new int[] {20, 50, 80, 90, 95, 99, 100}) {
      double r = response(10, perSecond);
      System.out.println(perSecond + " per second, load " + perSecond + " %: " + (Double.isInfinite(r) ? "the queue grows for ever" : Math.round(r) + " ms"));
    }
    int best = 0; double top = 0;
    var line = new StringJoiner(", ");
    for (int users = 1; users <= 128; users *= 2) {
      double x = throughput(users, 100, 0.03, 0.0005);
      line.add(users + " → " + Math.round(x));
      if (x > top) { top = x; best = users; }
    }
    System.out.println("users → requests per second: " + line);
    System.out.println("best measured step: " + best + " users; after that more load means less throughput");
  }
}`,
    out: `20 per second, load 20 %: 13 ms
50 per second, load 50 %: 20 ms
80 per second, load 80 %: 50 ms
90 per second, load 90 %: 100 ms
95 per second, load 95 %: 200 ms
99 per second, load 99 %: 1000 ms
100 per second, load 100 %: the queue grows for ever
users → requests per second: 1 → 100, 2 → 194, 4 → 365, 8 → 646, 16 → 1019, 32 → 1319, 64 → 1305, 128 → 989
best measured step: 32 users; after that more load means less throughput` },
    { title: 'JAVA', name: 'CheckoutSimulation.java', note: 'A Gatling simulation with an open model and goals; needs a running application, so it is shown without an output.', lib: 'Gatling 3 (Java DSL)', norun: true,
    src: `import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;
import java.time.Duration;

public class CheckoutSimulation extends Simulation {
  HttpProtocolBuilder shop = http.baseUrl(System.getProperty("url", "http://localhost:8080")).acceptHeader("application/json");
  FeederBuilder<String> skus = csv("skus.csv").random();              // different data, otherwise you only test the cache

  ScenarioBuilder checkout = scenario("Checkout")
      .feed(skus)
      .exec(http("product").get("/products/#{sku}").check(status().is(200), jsonPath("$.price").saveAs("price")))
      .pause(Duration.ofSeconds(1), Duration.ofSeconds(3))            // people read
      .exec(http("order").post("/orders").body(StringBody("{\\"sku\\":\\"#{sku}\\"}")).asJson().check(status().is(201)));

  {
    setUp(checkout.injectOpen(
            rampUsersPerSec(1).to(50).during(Duration.ofMinutes(2)),  // warm up
            constantUsersPerSec(50).during(Duration.ofMinutes(10))))
        .protocols(shop)
        .assertions(global().responseTime().percentile3().lt(300),    // p95 by default
            global().failedRequests().percent().lt(0.1));             // broken → the build fails
  }
}` },
  ],
  quiz: [
    ['200 requests per second take 0.1 s each. How many are being processed at the same time on average?', ['2', '20', '200', '2000'], 1, 'Little: 200 × 0.1.'],
    ['Why does a closed load model often report values that are too good?', ['It uses no HTTPS', 'It measures only the average', 'It sends less as soon as the server becomes slow', 'It runs too long'], 2, 'Those who would have arrived during the standstill are missing.'],
    ['Response times are high, the CPU is at 20 %. What do you suspect first?', ['Threads are waiting, for example for connections', 'Too little CPU', 'A slow algorithm', 'Too much memory'], 0, 'Look at the pool metrics and thread dumps.'],
  ],
  cheat: ['Goal = operation + load + percentile + limit.', 'p95/p99, never the average; never average percentiles.', 'Open model for websites; a closed one hides standstills.', 'Little: concurrency = rate × duration.', 'Response ≈ service / (1 − load): plan for 60–70 %.', 'Raise in steps until the curve bends.', 'Gatling: injectOpen, feed, check, assertions.', 'Real data, warm-up, separate generator, count errors.', 'Low CPU + slow = waiting: pool, lock, foreign service.'],
}),
};
