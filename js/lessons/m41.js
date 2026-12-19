import { lesson } from '../mk.js';

export default {
'boot-basics': lesson({
  min: 22,
  learn: ['Say what Spring Boot adds to the Spring Framework', 'Create a project with start.spring.io and read every file of it', 'Explain starters and the version table behind them', 'Take @SpringBootApplication apart into its three annotations', 'Place the main class correctly', 'Override a library version safely'],
  met: ['You write', 'Boot brings', 'Watch out for'],
  boxes: [['you', 'Your code', 'code', 'shop.*'], ['start', 'Starters', 'folder', 'lists of libraries'], ['bom', 'Version table', 'lock', 'spring-boot-dependencies'], ['boot', 'Auto-configuration', 'gear', 'beans by condition']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'IN THE PROJECT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A web service in twenty lines: who did the rest?',
      p: ['On the right there is a class with `main`, a record and a controller. It starts a web server, converts a record to JSON, answers unknown paths with a clean 404 in JSON, writes logs and shuts down in an orderly way. Ten years ago the same thing needed a Tomcat installation, a `web.xml`, a Spring XML file, a JSON library that fitted, and an afternoon.',
        'Nothing of it is magic, and interviewers like to find out whether you know that. Spring Boot consists of four things: **starters** (which libraries), a **version table** (which versions fit together), **auto-configuration** (which beans) and an **executable jar** with the server inside. This lesson covers the first two and the one annotation that switches the third on.'],
      c: ['key', 'Boot = starters + version table + auto-configuration + executable jar.'], on: ['you', 'boot'], f: [['start', 'boot', 'good', 'libraries'], ['boot', 'you', 'good', 'beans']], o: { mem: { c: ['Tomcat', 'DispatcherServlet', 'JsonMapper', 'logging', 'error page'], hl: [0, 1, 2] } }, note: 'SpringApplication.run(ShopApplication.class, args);', m: ['1 controller', 'server, JSON, logs', 'knowing why'] },
    { tag: 'THEORY', n: 'Spring and Boot', h: 'Boot is not a second framework',
      p: ['The **Spring Framework** supplies the container, Spring MVC, transactions, AOP. It can do everything but decides nothing: which server, which pool, which JSON library is up to you. **Spring Boot** is a layer on top which takes these decisions with sensible defaults, and withdraws each of them as soon as you decide otherwise. It is therefore called *opinionated*.',
        'So your controllers, services and `@Transactional` are Spring Framework. `application.properties`, starters, `SpringApplication`, Actuator and `@SpringBootTest` are Boot. The versions differ accordingly: Boot **4.2** builds on Framework **7.1**. Both need at least Java **17**; most teams run 21 or 25. “Is Spring Boot faster than Spring?” is a trap: at run time it is the same code.'],
      c: ['tip', 'In an interview: “Boot configures Spring, it does not replace it.”'], on: ['boot'], o: { mem: { c: ['Framework 7.1: IoC, MVC, AOP, TX', 'Boot 4.2: defaults, starters, server, Actuator'], hl: [1] } }, note: 'Boot 3.5 → Framework 6.2   ·   Boot 4.2 → Framework 7.1', m: ['decisions you care about', 'all the others', 'same run time'] },
    { tag: 'CONCEPT', n: 'Initializr', h: 'start.spring.io: a project in a zip file',
      p: ['At **start.spring.io** (or in the new-project dialog of IntelliJ, or with `curl`) you choose Maven or Gradle, the Boot version, Java version, packaging and dependencies, and get a zip. It contains: the build file, the wrapper `mvnw` (so nobody needs an installed Maven), `src/main/java/…/ShopApplication.java`, `src/main/resources/application.properties`, and one test.',
        'The test looks trivial, `@SpringBootTest class ShopApplicationTests { @Test void contextLoads() {} }`, but keep it: it starts the entire container and thus finds missing beans, wrong property names and cycles before deployment. In resources there are two more folders with a meaning: `static/` (files delivered as they are) and `templates/` (for Thymeleaf).'],
      c: ['tip', 'The empty test contextLoads() is one of the most valuable tests of the project.'], on: ['you', 'start'], o: { mem: { c: ['pom.xml', 'mvnw', 'ShopApplication.java', 'application.properties', 'contextLoads()'], hl: [4] } }, note: 'curl https://start.spring.io/starter.zip -d dependencies=web,actuator -o shop.zip', m: ['clicks', 'a project', 'keep the test'] },
    { tag: 'THEORY', n: 'Starters', h: 'A starter is a dependency without code',
      p: ['Open the jar of `spring-boot-starter-webmvc`: there is no class in it. It is only a list in a `pom.xml`: `spring-boot-starter`, `spring-boot-starter-jackson`, `spring-boot-starter-tomcat`, `spring-boot-http-converter`, `spring-boot-webmvc`. Each of these again has its list. One line in your build fetches more than **30 jars** that are known to work together.',
        'In Boot 4 the starter is called **webmvc**; the old name `spring-boot-starter-web` still exists but is deprecated. The rest is named after the technology: `-data-jpa`, `-security`, `-validation`, `-actuator`, `-restclient`, `-kafka`, `-cache`. For each there is a partner `-test`. Starters of third parties put their name **first**: `mybatis-spring-boot-starter`; the prefix `spring-boot-` is reserved.'],
      c: ['key', 'Starter = a named list of libraries. The behaviour comes from auto-configuration.'], on: ['start'], o: { mem: { c: ['starter-webmvc', '→ starter-jackson', '→ starter-tomcat', '→ spring-webmvc', '→ logback'], hl: [0] } }, note: '<artifactId>spring-boot-starter-webmvc</artifactId>   <!-- no version! -->', m: ['1 line', '30+ jars', 'new names in Boot 4'],
      table: [['Starter', 'For'], ['webmvc', 'REST and web with servlets (Tomcat)'], ['webflux', 'reactive web (Reactor Netty)'], ['data-jpa', 'Hibernate, Spring Data JPA, HikariCP'], ['validation', 'Bean Validation'], ['security', 'login, authorization, filters'], ['actuator', 'health, metrics, operation'], ['restclient / webclient', 'calling other services'], ['webmvc-test, data-jpa-test …', 'tests for that technology']] },
    { tag: 'CONCEPT', n: 'Versions', h: 'Why there is no version number in the pom',
      p: ['Library conflicts were the plague of Spring projects: Jackson 2.9 here, 2.6 there, and at run time a `NoSuchMethodError`. Boot solves this with a **BOM** (bill of materials), `spring-boot-dependencies`: a table with more than a thousand artifacts and one tested version each. With Maven it comes in through the parent `spring-boot-starter-parent`, with Gradle through the dependency-management plugin or `platform(…)`.',
        'So you write the dependency **without** a version, and updating everything means changing a single number. Is there a security hole in Tomcat and the new Boot version is not out yet? Override the property: `<tomcat.version>11.0.31</tomcat.version>`. Only use this for patch versions and delete it at the next Boot update; otherwise you end up with an old version forever.'],
      c: ['warn', 'An explicit version on a managed library silently wins over the table, also in three years.'], on: ['bom', 'start'], f: [['bom', 'start', 'good', 'versions']], o: { mem: { c: ['Jackson 3.1.9', 'Tomcat 11.0.30', 'Logback 1.6.8', 'Hibernate 7.4.18'], hl: [1] } }, note: '<tomcat.version>11.0.31</tomcat.version>   <!-- only until the next Boot release -->', m: ['Boot version', 'all the others', 'forgotten overrides'] },
    { tag: 'CONCEPT', n: 'One annotation', h: '@SpringBootApplication is three annotations',
      p: ['It is a composed annotation. **`@SpringBootConfiguration`** is a `@Configuration`, with the additional meaning “this is the main one”: tests search for it upwards through the packages. **`@EnableAutoConfiguration`** loads the auto-configurations from the jars. **`@ComponentScan`** searches for `@Component`, `@Service` and so on, from the package of this class downwards.',
        'The second tab proves it: with `@Configuration` alone Spring finds neither your bean nor those of Boot; with `@ComponentScan` only yours; with all three both. Attributes exist for the exceptions: `exclude = DataSourceAutoConfiguration.class` turns one auto-configuration off, `scanBasePackages` widens the scan. Both are rarely necessary in a well-cut project.'],
      c: ['key', 'Configuration + auto-configuration + component scan.'], on: ['you', 'boot'], o: { mem: { c: ['@SpringBootConfiguration', '@EnableAutoConfiguration', '@ComponentScan'], hl: [0, 1, 2] } }, note: '@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)', m: ['1 annotation', '3 meanings', 'package of the class'] },
    { tag: 'PROBLEM', n: 'Wrong package', h: 'The controller that nobody finds',
      p: ['`com.acme.shop.app.ShopApplication` and `com.acme.shop.web.PriceController`. The application starts without an error, and `/prices/7` gives **404**. The scan begins at `com.acme.shop.app`; `com.acme.shop.web` is beside it and not below. Since a missing controller is no error, there is no message. The same with entities and Spring Data repositories: “Not a managed type”.',
        'The rule: the main class lies in the **root package** of the application, above all others: `com.acme.shop.ShopApplication`. The opposite mistake is a main class in the **default package** (no `package` line): then Spring scans every class of every jar and fails at some foreign class, with a warning at the top of the log that everybody overlooks.'],
      c: ['warn', '404 although the controller exists? First compare the package lines.'], bad: ['you'], o: { mem: { c: ['shop.app.ShopApplication', 'shop.web.PriceController ✗', 'shop.app.OrderController ✓'], hl: [1] } }, note: 'com.acme.shop.ShopApplication   // root package: everything else is below', m: ['main class', 'scan from there', '404 without an error'] },
    { tag: 'CODE', n: 'It runs', h: 'What is in the output on the right',
      p: ['`--server.port=0` chooses a free port, which is practical for tests; the actual one is in `local.server.port`. The three beans beneath come from Boot, not from you: the Tomcat factory, the `DispatcherServlet` and Jackson’s `JsonMapper`. That the record becomes `{"article":7,"currency":"EUR","cents":1999}` is due to the latter.',
        'The second request shows something people usually only notice when it is missing: the **404** has a JSON body with time, status and path. This is done by the auto-configured `BasicErrorController` at `/error`. In a browser the same address gives the “Whitelabel Error Page”, since the browser asks for HTML. How to design your own error format is a lesson of the next module.'],
      c: ['tip', 'server.port=0 in tests: several builds can run on one machine at the same time.'], on: ['you', 'boot'], o: { mem: { c: ['GET /prices/7 → 200', 'GET /nothing → 404 + JSON'], hl: [1] } }, note: '@GetMapping("/prices/{article}") Price price(@PathVariable int article)', m: ['a record', 'JSON and errors', 'port 0 = free'], hub: [['rest', 'routing-handlers']] },
    { tag: 'THEORY', n: 'The server inside', h: 'The application contains Tomcat, and not the other way round',
      p: ['Formerly a server was installed and the application put in as a **WAR**. With Boot the application is an ordinary Java program which **starts** Tomcat as a library. Advantages: what you test on your laptop is exactly what runs in production, there is one process per application, and a container image only needs a JRE. `java -jar shop.jar` suffices.',
        'Tomcat is the default; Jetty can be exchanged for it (remove `starter-tomcat`, add `starter-jetty`). **Undertow** was removed in Boot 4, as it does not support Servlet 6.1. A WAR for an existing server is still possible: `SpringBootServletInitializer` plus the dependency `starter-tomcat-runtime` in scope `provided`. New projects hardly ever need it.'],
      c: ['tip', '“Make JAR, not WAR.” The server is a library.'], on: ['boot', 'you'], o: { mem: { c: ['java -jar shop.jar', '→ JVM', '→ Tomcat', '→ shop'], hl: [0] } }, note: 'java -jar shop.jar --server.port=9000', m: ['main()', 'Tomcat 11', 'no Undertow any more'] },
    { tag: 'VERSION', n: 'Boot 4 modules', h: 'One large jar became many small ones', v: 'Boot 4.0',
      p: ['Until 3.5 a single jar, `spring-boot-autoconfigure`, contained the automatic configuration for **all** technologies, from Kafka to LDAP. Since 4.0 every technology has its own module: `spring-boot-webmvc`, `spring-boot-jackson`, `spring-boot-restclient`, `spring-boot-flyway`. In version 4.2 only 12 general auto-configurations are left in the old jar.',
        'The practical consequence: a library alone is no longer enough. Whoever used to add only `flyway-core` now needs `spring-boot-starter-flyway`, otherwise nothing happens, without an error. The benefit is a smaller class path, quicker analysis when building native images, and IDE proposals only for things you have. For the transition there is `spring-boot-starter-classic`, which brings all modules back.'],
      c: ['warn', 'Boot 4: the library without its starter or module is not configured any more.'], on: ['start', 'boot'], o: { mem: { c: ['spring-boot-autoconfigure: 12 left', 'spring-boot-webmvc', 'spring-boot-jackson', 'spring-boot-flyway'], hl: [0] } }, note: 'flyway-core alone → nothing   ·   spring-boot-starter-flyway → migrations run', m: ['the starter', 'its module', 'silence without it'] },
    { tag: 'CODE', n: 'How starters work', h: 'Transitive dependencies in thirty lines',
      p: ['The third tab rebuilds what Maven does with a starter: a map “needs”, a version table, and a recursion. **One** declared dependency turns into seven libraries, each with the version from the table. The override affects precisely one library; all others keep theirs.',
        'In real life the command is `./mvnw dependency:tree` or `./gradlew dependencies`. Look at it once for your own project: there you see which starter brought in which jar, and why `snakeyaml` is in your application. For removing something there is `<exclusion>`: for instance `spring-boot-starter-logging` out, `spring-boot-starter-log4j2` in.'],
      c: ['tip', 'dependency:tree answers the question “where does this jar come from?”.'], on: ['start', 'bom'], o: { mem: { c: ['1 declared', '7 found', '1 overridden'], hl: [1] } }, note: './mvnw dependency:tree -Dincludes=org.yaml', m: ['1 line', 'recursion + table', 'exclusions'] },
    { tag: 'TRADE-OFF', n: 'What it costs', h: 'Convention saves decisions, not understanding',
      p: ['What you pay: more than 30 jars although you use twelve; a start of one to several seconds; and behaviour that is in no line of your code. If a bean appears that nobody wrote, or a default changes with an update, you must know where to look. Two examples: the Tomcat pool has 200 threads by default, the database pool 10 connections. Both are Boot decisions until you take them over.',
        'For a command-line tool with two classes Boot is too much. Alternatives with less run-time machinery are Quarkus and Micronaut, which do a large part of the work at build time. In practice Boot usually wins for a simple reason: everybody knows it, and for each technology there is a starter.'],
      c: ['warn', 'A default is a decision somebody took for you. Know the important ones.'], on: ['boot'], o: { mem: { c: ['200 Tomcat threads', '10 DB connections', 'port 8080', 'INFO logging'], hl: [0, 1] } }, note: 'server.tomcat.threads.max=200   spring.datasource.hikari.maximum-pool-size=10', m: ['little', 'a lot', 'unknown defaults'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What comes after “What is Spring Boot?”',
      p: ['“What does `@SpringBootApplication` do?” Three annotations, by name, and what each does. “Can you use Spring without Boot?” Of course, the whole last module did it. “What is a starter?” A list of dependencies, no code. “What is the difference between parent and BOM?” The parent additionally sets plugins, encoding, `-parameters` and resource filtering; the BOM only versions. A company with its own parent imports the BOM.',
        '“How do you change the port?” `server.port`, or an argument or environment variable: the following lesson but one. “How do you turn off an auto-configuration?” `exclude`, or better: define your own bean, whereupon most of them step back. This last answer shows that you have understood the principle, and it is the topic of the next lesson.'],
      c: ['key', 'The best answer explains the mechanism: conditions that look for your beans first.'], on: ['you', 'boot'], o: { mem: { c: ['3 annotations', 'starter = list', 'parent ⊃ BOM', 'own bean wins'], hl: [3] } }, note: '<scope>import</scope> <type>pom</type>   // BOM without the parent', m: ['your bean', 'steps back', 'next lesson'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Boot chooses libraries (starters), versions (BOM) and beans (auto-configuration), and packs them together with the server into one executable jar. All of this can be overridden, one decision at a time.',
        'For a new project: Initializr, main class in the root package, no version numbers on managed libraries, keep `contextLoads()`. Then have a look at `dependency:tree` and at the beans, so that nothing in your application is a surprise.'],
      c: ['key', 'Starters bring it, the table fixes it, auto-configuration connects it.'], on: ['you', 'start', 'bom', 'boot'], o: { mem: { c: ['starter', 'BOM', 'auto-configuration', 'executable jar'], hl: [0, 1, 2, 3] } }, note: '@SpringBootApplication in the root package', m: ['your domain', 'the rest', 'the defaults'],
      table: [['Symptom', 'Cause'], ['404, controller exists', 'package not below the main class'], ['NoSuchMethodError', 'own version next to the BOM'], ['library there, nothing happens (Boot 4)', 'starter or module missing'], ['start scans everything', 'main class in the default package']] },
  ],
  code: { title: 'JAVA', name: 'ShopApplication.java', lib: 'Spring Boot 4.2 (spring-boot-starter-webmvc)', src: `package shop;

import java.net.URI;
import java.net.http.*;
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class ShopApplication {
  public static void main(String[] args) throws Exception {
    var context = SpringApplication.run(ShopApplication.class, "--server.port=0");      // 0 = any free port
    String port = context.getEnvironment().getProperty("local.server.port");

    System.out.println("my beans: controller=" + context.containsBean("priceController"));
    for (String name : new String[]{"tomcatServletWebServerFactory", "dispatcherServlet", "jacksonJsonMapper"})
      System.out.println("from Boot: " + name + "=" + context.containsBean(name));

    var client = HttpClient.newHttpClient();
    for (String path : new String[]{"/prices/7", "/nothing"}) {
      var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build();
      var response = client.send(request, HttpResponse.BodyHandlers.ofString());
      System.out.println(path + " -> " + response.statusCode() + " " + response.body().replaceAll("\\"timestamp\\":\\"[^\\"]*\\"", "\\"timestamp\\":…"));
    }
    context.close();
  }
}

record Price(int article, String currency, int cents) {}

@RestController
class PriceController {
  @GetMapping("/prices/{article}")
  Price price(@PathVariable int article) { return new Price(article, "EUR", 1999); }
}`, out: `my beans: controller=true
from Boot: tomcatServletWebServerFactory=true
from Boot: dispatcherServlet=true
from Boot: jacksonJsonMapper=true
/prices/7 -> 200 {"article":7,"currency":"EUR","cents":1999}
/nothing -> 404 {"timestamp":…,"status":404,"error":"Not Found","path":"/nothing"}` },
  codes: [
    { title: 'JAVA', name: 'Main.java', lib: 'Spring Boot 4.2', note: 'The three parts of @SpringBootApplication, switched on one after the other.', src: `package shop;

import java.lang.annotation.Annotation;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;

@Component class Till {}

@Configuration class OnlyConfiguration {}

@Configuration
@ComponentScan(excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = ShopApplication.class))
class WithScan {}

@SpringBootApplication class ShopApplication {}

public class Main {
  public static void main(String[] args) {
    for (Annotation a : SpringBootApplication.class.getAnnotations())
      if (a.annotationType().getName().startsWith("org.springframework")) System.out.println("@" + a.annotationType().getSimpleName());
    show(OnlyConfiguration.class);
    show(WithScan.class);
    show(ShopApplication.class);
  }
  static void show(Class<?> source) {
    var app = new SpringApplication(source);
    app.setWebApplicationType(WebApplicationType.NONE);
    try (var context = app.run()) {
      System.out.println(source.getSimpleName() + ": till=" + (context.getBeanNamesForType(Till.class).length > 0)
          + ", auto-configured executor=" + context.containsBean("applicationTaskExecutor")
          + ", packages=" + (AutoConfigurationPackages.has(context) ? AutoConfigurationPackages.get(context) : "none"));
    }
  }
}`, out: `@SpringBootConfiguration
@EnableAutoConfiguration
@ComponentScan
OnlyConfiguration: till=false, auto-configured executor=false, packages=none
WithScan: till=true, auto-configured executor=false, packages=none
ShopApplication: till=true, auto-configured executor=true, packages=[shop]` },
    { title: 'JAVA', name: 'Starters.java', note: 'How one starter becomes many libraries with fitting versions.', src: `import java.util.*;

/** What a starter is: a name for a list of libraries, whose versions come from one table (the BOM). */
public class Starters {
  static final Map<String, List<String>> NEEDS = Map.of(
      "starter-webmvc", List.of("starter", "starter-jackson", "starter-tomcat", "spring-webmvc"),
      "starter", List.of("spring-boot-autoconfigure", "logback-classic", "snakeyaml"),
      "starter-jackson", List.of("starter", "jackson-databind"),
      "starter-tomcat", List.of("starter", "tomcat-embed-core"),
      "spring-webmvc", List.of("spring-context"),
      "spring-boot-autoconfigure", List.of("spring-context"));
  static final Map<String, String> BOM = Map.of("spring-webmvc", "7.1.1", "spring-context", "7.1.1", "jackson-databind", "3.1.9",
      "tomcat-embed-core", "11.0.30", "logback-classic", "1.6.8", "snakeyaml", "2.7", "spring-boot-autoconfigure", "4.2.1");

  static void collect(String library, Map<String, String> overrides, Map<String, String> found) {
    List<String> needs = NEEDS.getOrDefault(library, List.of());
    if (!library.startsWith("starter")) found.put(library, overrides.getOrDefault(library, BOM.get(library)));
    for (String n : needs) if (!found.containsKey(n)) collect(n, overrides, found);
  }
  public static void main(String[] args) {
    Map<String, String> found = new TreeMap<>();
    collect("starter-webmvc", Map.of(), found);
    System.out.println("1 dependency declared, " + found.size() + " libraries found");
    found.forEach((library, version) -> System.out.println("  " + library + " " + version));
    Map<String, String> patched = new TreeMap<>();
    collect("starter-webmvc", Map.of("tomcat-embed-core", "11.0.31"), patched);
    patched.forEach((library, version) -> { if (!version.equals(found.get(library))) System.out.println("overridden: " + library + " " + version); });
  }
}`, out: `1 dependency declared, 7 libraries found
  jackson-databind 3.1.9
  logback-classic 1.6.8
  snakeyaml 2.7
  spring-boot-autoconfigure 4.2.1
  spring-context 7.1.1
  spring-webmvc 7.1.1
  tomcat-embed-core 11.0.30
overridden: tomcat-embed-core 11.0.31` },
    { title: 'XML', name: 'pom.xml', src: `<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>      <!-- versions, plugins, -parameters, UTF-8 -->
  <version>4.2.1</version>
</parent>
<properties>
  <java.version>25</java.version>
</properties>
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>    <!-- no version: it comes from the table -->
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc-test</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>
<build>
  <plugins>
    <plugin>                                               <!-- makes the executable jar -->
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-maven-plugin</artifactId>
    </plugin>
  </plugins>
</build>` },
    { title: 'SHELL', name: 'terminal', src: `./mvnw spring-boot:run                          # start from the sources
./mvnw package && java -jar target/shop-0.0.1-SNAPSHOT.jar
./mvnw dependency:tree                           # who brought which jar?
./mvnw versions:display-property-updates         # what could be updated?` },
  ],
  quiz: [
    ['What is inside the jar of a starter?', ['The auto-configuration', 'Practically nothing: the list of dependencies is in its pom', 'An embedded Tomcat', 'The main class'], 1, 'A starter has no code.'],
    ['Where does the main class belong?', ['In the default package', 'In a package of its own called app', 'In the root package, above all others', 'It does not matter'], 2, 'The component scan goes downwards from there.'],
    ['Which annotation is **not** part of `@SpringBootApplication`?', ['@EnableWebMvc', '@ComponentScan', '@EnableAutoConfiguration', '@SpringBootConfiguration'], 0, 'It would even switch Boot’s MVC configuration off.'],
  ],
  cheat: ['Boot = starters + BOM + auto-configuration + executable jar.', 'Boot 4.2 → Framework 7.1, Java 17+.', 'Starter = list of dependencies without code; Boot 4: webmvc instead of web.', 'No version numbers on managed libraries; override by property, for a short time.', '@SpringBootApplication = configuration + auto-configuration + scan.', 'Main class in the root package.', 'Keep contextLoads().', 'server.port=0 = free port.'],
}),

'auto-configuration': lesson({
  min: 24,
  learn: ['Describe the path from a jar to a bean', 'Use and combine the @Conditional annotations', 'Explain why your own bean always wins', 'Read the condition report', 'Write and test your own starter', 'Avoid the classic mistakes with @ConditionalOnMissingBean'],
  met: ['Question', 'Condition', 'Result'],
  boxes: [['jar', 'Jar on the class path', 'folder', 'AutoConfiguration.imports'], ['auto', 'Auto-configuration', 'gear', '@Conditional…'], ['user', 'Your beans', 'user', 'always first'], ['ctx', 'Context', 'db', 'finished beans']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONDITIONS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'You add a jar, and a bean appears',
      p: ['Add `spring-boot-starter-data-redis` to the build, start, and you can inject a `StringRedisTemplate`. No `@Bean`, no XML. Write a `RedisTemplate` of your own, and the one from Boot disappears. Set `spring.data.redis.host`, and it connects somewhere else. Remove the jar, and everything is gone without an error.',
        'The mechanism behind this is the most frequently asked Boot question in interviews: “How does auto-configuration work internally?” The answer fits into one sentence: Boot reads a **list of configuration classes** from the jars and applies each one **only if its conditions are met**, after your own beans. The rest of the lesson is about the details of this sentence.'],
      c: ['key', 'Auto-configuration = ordinary @Configuration classes + a list + conditions.'], on: ['jar', 'ctx'], f: [['jar', 'auto', 'good', 'list'], ['auto', 'ctx', 'good', 'if conditions fit'], ['user', 'ctx', 'good', 'first']], o: { mem: { c: ['class there?', 'bean missing?', 'property set?'], hl: [0, 1, 2] } }, note: 'spring-boot-starter-data-redis → StringRedisTemplate', m: ['Who made it?', 'a jar', 'a bean'] },
    { tag: 'THEORY', n: 'Convention', h: 'Convention over configuration',
      p: ['The idea comes from Ruby on Rails: if 95% of all projects do the same thing, this should need no line of configuration; only a deviation should be written down. In Boot a convention has three levels. Level 1: you do nothing and get the default. Level 2: you change details with a **property** (`server.port`). Level 3: you define your own **bean** and take over responsibility completely.',
        'Between 2 and 3 there is something that many overlook: **customizers**. With a `JsonMapperBuilderCustomizer` or `RestClientCustomizer` bean you change one detail in code and keep all the other defaults. Always take the weakest means that suffices: property, then customizer, then your own bean.'],
      c: ['tip', 'Property → customizer → own bean. In this order.'], on: ['user', 'auto'], o: { mem: { c: ['default', 'property', 'customizer', 'own bean'], hl: [2] } }, note: '@Bean JsonMapperBuilderCustomizer c() { return b -> b.enable(…); }', m: ['How much do I change?', 'as little as possible', 'defaults remain'] },
    { tag: 'CONCEPT', n: 'The list', h: 'META-INF/spring/…AutoConfiguration.imports',
      p: ['`@EnableAutoConfiguration` contains `@Import(AutoConfigurationImportSelector.class)`. This selector reads from **every** jar the text file `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`: one class name per line. In a small web application with Boot 4.2 this gives about 40 candidates from nine jars; with a full class path there are well over a hundred.',
        'The class path is **not** scanned for auto-configurations; only what is in the list counts. Until Boot 2.6 the list was in `META-INF/spring.factories` under the key `EnableAutoConfiguration`; since 3.0 this is ignored there. Old internal starters that suddenly have no effect after an update nearly always have this cause. (Listeners and failure analyzers are still in `spring.factories`.)'],
      c: ['warn', 'Starter without effect since Boot 3? Its list is still in spring.factories.'], on: ['jar'], f: [['jar', 'auto', 'good', 'one class per line']], o: { mem: { c: ['JacksonAutoConfiguration', 'WebMvcAutoConfiguration', 'TomcatServletWebServer…', '… 41 candidates'], hl: [3] } }, note: 'META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports', m: ['Which classes?', 'text file per jar', 'candidates'] },
    { tag: 'CONCEPT', n: 'Conditions', h: '@Conditional: create only if …',
      p: ['`@Conditional` is a feature of the Spring Framework: a class with `boolean matches(…)` decides whether a `@Configuration` or `@Bean` is used. Boot supplies finished ones. The most important is **`@ConditionalOnClass`**: is this library on the class path? So the Redis configuration is in the jar without Redis having to be there.',
        'How can a class mention a type that does not exist? Spring reads the annotations from the bytecode with ASM **without loading** the class. If the condition is false, the class is never loaded, so there is no `NoClassDefFoundError`. On a `@Bean` method this trick does not work reliably, because the return type would have to be loaded; there you put the condition on a nested class.'],
      c: ['key', 'Conditions are checked in the bytecode before the class is loaded.'], on: ['auto'], o: { mem: { c: ['OnClass', 'OnMissingBean', 'OnProperty', 'OnWebApplication'], hl: [0] } }, note: '@ConditionalOnClass(JsonMapper.class) class JacksonAutoConfiguration { … }', m: ['Library there?', '@ConditionalOnClass', 'yes / no'],
      table: [['Annotation', 'True if'], ['@ConditionalOnClass / MissingClass', 'the class is (not) on the class path'], ['@ConditionalOnMissingBean', 'nobody has defined such a bean yet'], ['@ConditionalOnBean', 'there already is one'], ['@ConditionalOnProperty / OnBooleanProperty', 'the property has a value'], ['@ConditionalOnWebApplication', 'servlet or reactive context'], ['@ConditionalOnSingleCandidate', 'exactly one or one @Primary'], ['@ConditionalOnThreading', 'virtual or platform threads']] },
    { tag: 'CONCEPT', n: 'You win', h: '@ConditionalOnMissingBean: offer, do not impose',
      p: ['`@Bean @ConditionalOnMissingBean DataSource dataSource()`: only if there is **none** yet. This makes auto-configuration an offer. Define your own `DataSource`, and Boot’s never comes into existence, not even for a moment.',
        'This can only work if your beans are registered **before** the question is asked. Boot ensures this: the `AutoConfigurationImportSelector` is a `DeferredImportSelector` and runs after all other configuration classes have been processed. Within the auto-configurations the order is given by `@AutoConfiguration(after = …, before = …)`. `@Order` has no influence on it.'],
      c: ['key', 'First all your beans, then the offers. That is why your bean wins.'], on: ['user', 'ctx'], dim: ['auto'], f: [['user', 'ctx', 'good', '1.'], ['auto', 'ctx', 'bad', '2. already there']], o: { mem: { c: ['1. user DataSource', '2. OnMissingBean(DataSource) → no'], hl: [0] } }, note: '@AutoConfiguration(after = DataSourceAutoConfiguration.class)', m: ['Bean missing?', '@ConditionalOnMissingBean', 'yours, or the default'] },
    { tag: 'PROBLEM', n: 'In the application', h: 'The same annotation in your own code is a lottery',
      p: ['Someone writes in the application: `@Service @ConditionalOnMissingBean(Mailer.class) class LogMailer implements Mailer`, as a fallback. Sometimes it works, sometimes there are two mailers, sometimes none. The condition looks at the beans registered **so far**, and in an ordinary component scan this depends on the order of the files.',
        'So the rule in the documentation is: use `@ConditionalOnBean` and `@ConditionalOnMissingBean` **only in auto-configurations**. In the application itself there are better means: `@Profile`, `@ConditionalOnProperty` (does not depend on the order), or since Framework 6.2 `@Fallback` and `@Primary`, which decide at injection and not at registration.'],
      c: ['warn', '@ConditionalOnMissingBean on a scanned component: result depends on the order.'], bad: ['user'], o: { mem: { c: ['scan: LogMailer? → none yet → yes', 'scan: SmtpMailer → yes', '2 beans ✗'], hl: [2] } }, note: '@Bean @Fallback Mailer logMailer() { … }', m: ['Bean missing so far?', 'order', 'sometimes wrong'] },
    { tag: 'CODE', n: 'A starter', h: 'Your own auto-configuration in thirty lines',
      p: ['The first program contains a complete starter: a library (`HttpSmsSender`), a record for the properties, and `SmsAutoConfiguration` with three conditions. The output shows the five cases: default, changed by a property, switched off, replaced by the user’s bean, and library missing.',
        '`@AutoConfiguration` is `@Configuration(proxyBeanMethods = false)` plus the attributes for the order. In the real project the class name goes into the `.imports` file, and the class should be in a package that is **not** scanned by anybody. The properties get their own prefix: `sms.*`, never `spring.*` or `server.*`.'],
      c: ['tip', 'OnClass for the library, OnProperty as a switch, OnMissingBean for the user.'], on: ['auto', 'ctx'], o: { mem: { c: ['default ✓', 'sms.from ✓', 'enabled=false ✗', 'own bean', 'no library ✗'], hl: [0, 3] } }, note: '@Bean @ConditionalOnMissingBean(SmsSender.class) SmsSender smsSender(SmsProperties p)', m: ['5 situations', '3 conditions', 'offer or nothing'] },
    { tag: 'CODE', n: 'Testing it', h: 'ApplicationContextRunner: a context per line',
      p: ['An auto-configuration has many cases, and a full `@SpringBootTest` for each would be slow. `ApplicationContextRunner` starts a tiny context with exactly the classes mentioned, executes the lambda and closes it. `withPropertyValues`, `withUserConfiguration` and `withClassLoader(new FilteredClassLoader(…))` produce the situations; the last one pretends that a library is not there.',
        '`AutoConfigurations.of(…)` is important: it sorts the classes as Boot does and applies them after the user configuration. With `withUserConfiguration(SmsAutoConfiguration.class)` the test would check the wrong order. In a test class you write `assertThat(context).hasSingleBean(SmsSender.class)`.'],
      c: ['tip', 'Each condition needs two tests: one for yes and one for no.'], on: ['auto'], o: { mem: { c: ['runner', '.withPropertyValues', '.withUserConfiguration', '.withClassLoader'], hl: [0] } }, note: 'runner.withClassLoader(new FilteredClassLoader(HttpSmsSender.class)).run(context -> …)', m: ['each case', 'milliseconds', 'no mock'] },
    { tag: 'CASE', n: 'The report', h: 'Why is this bean there, or why not?',
      p: ['Start with `--debug` (or `debug=true`): Boot prints the **CONDITIONS EVALUATION REPORT** with *Positive matches*, *Negative matches*, *Exclusions* and *Unconditional classes*. With Actuator the same is at `/actuator/conditions`. The second program reads the report itself: `JacksonAutoConfiguration` applies, `WebMvcAutoConfiguration` has the classes, but “not a servlet web application”.',
        'Typical findings: “did not find required class” → starter missing. “found beans of type … ” with `OnMissingBean` → one of your own configurations, or another library, was quicker. “did not find property” → spelling mistake, or wrong profile. `--debug` does not set your own code to DEBUG, only some core loggers.'],
      c: ['key', '--debug first, search engine later.'], on: ['auto'], o: { mem: { c: ['+ JacksonAutoConfiguration', '− WebMvcAutoConfiguration', '− JmxAutoConfiguration'], hl: [0] } }, note: 'java -jar shop.jar --debug', m: ['Why not?', 'report', 'reason in plain text'] },
    { tag: 'PROBLEM', n: 'Too much taken over', h: '@EnableWebMvc turns off more than you think',
      p: ['Someone copies from an old tutorial `@Configuration @EnableWebMvc class WebConfig implements WebMvcConfigurer`. Afterwards dates look different in JSON, static files give 404, and the `spring.mvc.*` properties have no effect. The reason: `WebMvcAutoConfiguration` has the condition `@ConditionalOnMissingBean(WebMvcConfigurationSupport.class)`, and `@EnableWebMvc` defines exactly this bean.',
        'The general lesson: a single bean can switch off an entire class of defaults. So check before you define a bean of type `JsonMapper`, `SecurityFilterChain`, `DataSource` or `TaskExecutor`: what disappears as a result? Very often a customizer, or `WebMvcConfigurer` **without** `@EnableWebMvc`, is what you wanted.'],
      c: ['warn', 'In Boot: implement WebMvcConfigurer, but leave out @EnableWebMvc.'], bad: ['user'], dim: ['auto'], o: { mem: { c: ['@EnableWebMvc', '→ WebMvcConfigurationSupport', '→ WebMvcAutoConfiguration off'], hl: [2] } }, note: '@ConditionalOnMissingBean(WebMvcConfigurationSupport.class)', m: ['What is dropped?', 'a whole class', 'surprise'] },
    { tag: 'CODE', n: 'Rebuilt', h: 'The principle without Spring',
      p: ['The third program is auto-configuration in forty lines of plain Java: a list of recipes, each with conditions, and a `start` that first takes over the user’s beans and then goes through the offers. `onClass` tries `Class.forName`, `onMissingBean` looks into the map, `onProperty` into the settings.',
        'Run it, and change the order in `start`: if the offers come first, the user’s bean no longer prevents anything, and the two overwrite each other. This is the whole reason for the `DeferredImportSelector`. Here too, Hikari is simply not offered, since the class does not exist.'],
      c: ['tip', 'Whoever can write these forty lines can explain Boot.'], on: ['auto', 'user', 'ctx'], o: { mem: { c: ['1. userBeans', '2. for (Auto a : AUTO) if (conditions) …'], hl: [0, 1] } }, note: 'if (auto.conditions().stream().allMatch(p -> p.test(context))) …', m: ['3 predicates', 'in this order', 'map of beans'] },
    { tag: 'TRADE-OFF', n: 'Own starters', h: 'When a company starter is worthwhile',
      p: ['A platform team with thirty services has the same things everywhere: JSON log format, trace headers, error format, security rules. A starter `acme-starter-web` brings all this by one dependency, and an update distributes the correction to all. This is the right use: technical, generic, switchable.',
        'It becomes dangerous when **business logic** moves in, or when the starter imposes itself: beans without `@ConditionalOnMissingBean`, no switch, no documentation of the properties. Then thirty teams are tied to one release. Two modules are customary: `acme-spring-boot` with the code and the list, `acme-spring-boot-starter` with the dependencies. For few services a common `@Import` class is enough.'],
      c: ['warn', 'A starter that cannot be overridden is a framework nobody has chosen.'], on: ['jar', 'auto'], o: { mem: { c: ['logging ✓', 'tracing ✓', 'error format ✓', 'price calculation ✗'], hl: [3] } }, note: 'acme-spring-boot-starter → acme-spring-boot → AutoConfiguration.imports', m: ['Same everywhere?', 'technical', 'starter'] },
    { tag: 'INTERVIEW', n: 'Answer in a minute', h: 'How does auto-configuration work internally?',
      p: ['“`@SpringBootApplication` contains `@EnableAutoConfiguration`. This imports a deferred import selector that reads the file AutoConfiguration.imports from all jars. Duplicates and exclusions are removed, and a quick filter discards the classes whose `OnClass` condition is not met. The remaining ones are processed like configuration classes, after the application’s own, and each `@Bean` is again subject to its conditions.”',
        'Follow-ups: “How do you disable one?” `exclude`, `spring.autoconfigure.exclude`, or your own bean. “Where do the properties come from?” `@ConfigurationProperties` classes, enabled by the auto-configuration. “How do you find errors?” `--debug`. “How do you write one?” Class, imports file, conditions, `ApplicationContextRunner` test. Those who mention the **deferred** import stand out.'],
      c: ['key', 'List → filter → deferred processing → conditions per bean.'], on: ['jar', 'auto', 'ctx'], o: { mem: { c: ['1. list', '2. exclude', '3. filter OnClass', '4. after user beans', '5. conditions'], hl: [3] } }, note: '@EnableAutoConfiguration → AutoConfigurationImportSelector (deferred)', m: ['How?', '5 steps', 'understood'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Auto-configurations are normal configuration classes that are named in a file and protected by conditions. They come after your beans and therefore give way. Properties change details, customizers change behaviour, your own bean replaces.',
        'If something is missing or superfluous, do not guess: the condition report names the reason. And do not use the bean conditions in your own application code; there the order is not guaranteed.'],
      c: ['key', 'Offered under conditions, always replaceable, always explainable.'], on: ['jar', 'auto', 'user', 'ctx'], o: { mem: { c: ['.imports', '@Conditional…', 'deferred', '--debug'], hl: [0, 1, 2, 3] } }, note: 'class there + bean missing + not switched off → bean', m: ['3 questions', 'conditions', 'bean'],
      table: [['I want to …', 'Means'], ['change a value', 'property'], ['change one detail in code', 'customizer bean'], ['replace it', 'own @Bean'], ['switch it off', 'exclude / spring.autoconfigure.exclude'], ['know why', '--debug, /actuator/conditions'], ['offer it to others', 'starter with .imports']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Boot 4.2 (spring-boot-autoconfigure, spring-boot-test)', src: `import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.context.properties.*;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;

// --- the library -----------------------------------------------------------------
interface SmsSender { String send(String text); }
class HttpSmsSender implements SmsSender {
  private final String from;
  HttpSmsSender(String from) { this.from = from; }
  public String send(String text) { return from + ": " + text; }
}

// --- the starter: properties + auto-configuration ----------------------------------
@ConfigurationProperties("sms")
record SmsProperties(@DefaultValue("ACME") String from) {}

@AutoConfiguration
@ConditionalOnClass(HttpSmsSender.class)                                             // library there?
@ConditionalOnBooleanProperty(name = "sms.enabled", matchIfMissing = true)           // not switched off?
@EnableConfigurationProperties(SmsProperties.class)
class SmsAutoConfiguration {
  @Bean
  @ConditionalOnMissingBean(SmsSender.class)                                         // has the user none of their own?
  SmsSender smsSender(SmsProperties properties) { return new HttpSmsSender(properties.from()); }
}

// --- an application with its own bean -------------------------------------------
@Configuration class MyOwnSms {
  @Bean SmsSender testSender() { return text -> "(only logged) " + text; }
}

public class Main {
  public static void main(String[] args) {
    var runner = new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(SmsAutoConfiguration.class));
    show("default", runner);
    show("property", runner.withPropertyValues("sms.from=Shop"));
    show("switched off", runner.withPropertyValues("sms.enabled=false"));
    show("own bean", runner.withUserConfiguration(MyOwnSms.class));
    show("no library", runner.withClassLoader(new FilteredClassLoader(HttpSmsSender.class)));
  }
  static void show(String what, ApplicationContextRunner runner) {
    runner.run(context -> System.out.println(what + " -> " + (context.getBeanNamesForType(SmsSender.class).length == 0
        ? "no sender" : context.getBean(SmsSender.class).send("hello"))));
  }
}`, out: `default -> ACME: hello
property -> Shop: hello
switched off -> no sender
own bean -> (only logged) hello
no library -> no sender` },
  codes: [
    { title: 'JAVA', name: 'Report.java', lib: 'Spring Boot 4.2', note: 'Reads the condition report of a running context: the same information as --debug.', src: `package shop;

import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.condition.ConditionEvaluationReport;

@SpringBootApplication
public class Report {
  public static void main(String[] args) {
    var app = new SpringApplication(Report.class);
    app.setWebApplicationType(WebApplicationType.NONE);
    try (var context = app.run()) {
      var outcomes = ConditionEvaluationReport.get(context.getBeanFactory()).getConditionAndOutcomesBySource();
      for (String type : new String[]{"boot.jackson.autoconfigure.JacksonAutoConfiguration", "boot.webmvc.autoconfigure.WebMvcAutoConfiguration",
          "boot.autoconfigure.jmx.JmxAutoConfiguration"}) {
        var outcome = outcomes.get("org.springframework." + type);
        System.out.println((outcome.isFullMatch() ? "+ " : "- ") + type.substring(type.lastIndexOf('.') + 1));
        outcome.forEach(o -> System.out.println("    " + (o.getOutcome().isMatch() ? "yes: " : "no:  ") + o.getOutcome().getMessage()));
      }
    }
  }
}`, out: `+ JacksonAutoConfiguration
    yes: @ConditionalOnClass found required class 'tools.jackson.databind.json.JsonMapper'
- WebMvcAutoConfiguration
    yes: @ConditionalOnClass found required classes 'jakarta.servlet.Servlet', 'org.springframework.web.servlet.DispatcherServlet', 'org.springframework.web.servlet.config.annotation.WebMvcConfigurer'
    no:  not a servlet web application
- JmxAutoConfiguration
    yes: @ConditionalOnClass found required class 'org.springframework.jmx.export.MBeanExporter'
    no:  @ConditionalOnBooleanProperty (spring.jmx.enabled=true) did not find property 'spring.jmx.enabled'` },
    { title: 'JAVA', name: 'MiniBoot.java', note: 'Auto-configuration in plain Java.', src: `import java.util.*;
import java.util.function.*;

/** Auto-configuration without Spring: recipes with conditions, evaluated after the user's own beans. */
public class MiniBoot {
  record Context(Map<String, Object> beans, Map<String, String> properties) {}
  record Auto(String bean, List<Predicate<Context>> conditions, Function<Context, Object> recipe) {}

  static Predicate<Context> onClass(String name) {
    return c -> { try { Class.forName(name, false, MiniBoot.class.getClassLoader()); return true; } catch (ClassNotFoundException e) { return false; } };
  }
  static Predicate<Context> onMissingBean(String name) { return c -> !c.beans().containsKey(name); }
  static Predicate<Context> onProperty(String key, String value, boolean ifMissing) {
    return c -> c.properties().containsKey(key) ? c.properties().get(key).equals(value) : ifMissing;
  }

  static final List<Auto> AUTO = List.of(
      new Auto("random", List.of(onClass("java.util.random.RandomGenerator"), onMissingBean("random")), c -> "default random"),
      new Auto("pool", List.of(onClass("com.zaxxer.hikari.HikariDataSource")), c -> "Hikari"),
      new Auto("cache", List.of(onProperty("cache.enabled", "true", true)), c -> "cache of " + c.properties().getOrDefault("cache.size", "100")));

  static Map<String, Object> start(Map<String, Object> userBeans, Map<String, String> properties) {
    Context context = new Context(new TreeMap<>(userBeans), properties);                  // 1. the user's beans
    for (Auto auto : AUTO)                                                                // 2. then the offers
      if (auto.conditions().stream().allMatch(p -> p.test(context))) context.beans().put(auto.bean(), auto.recipe().apply(context));
    return context.beans();
  }
  public static void main(String[] args) {
    System.out.println(start(Map.of(), Map.of()));
    System.out.println(start(Map.of("random", "my random"), Map.of("cache.size", "5")));
    System.out.println(start(Map.of(), Map.of("cache.enabled", "false")));
  }
}`, out: `{cache=cache of 100, random=default random}
{cache=cache of 5, random=my random}
{random=default random}` },
    { title: 'SHELL', name: 'files of a starter', src: `acme-sms-spring-boot/                        # code
  src/main/java/com/acme/sms/boot/SmsAutoConfiguration.java
  src/main/java/com/acme/sms/boot/SmsProperties.java
  src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
      com.acme.sms.boot.SmsAutoConfiguration
  pom.xml   → spring-boot-autoconfigure, sms-library (optional), spring-boot-configuration-processor

acme-sms-spring-boot-starter/                # only dependencies
  pom.xml   → acme-sms-spring-boot, sms-library, spring-boot-starter` },
  ],
  quiz: [
    ['Where does Boot 4 find the names of the auto-configurations?', ['By scanning all packages', 'In META-INF/spring/…AutoConfiguration.imports', 'In application.properties', 'In spring.factories'], 1, 'spring.factories has not been read for this since 3.0.'],
    ['Why does your own bean win?', ['It has a higher @Order', 'Boot deletes its bean afterwards', 'Auto-configurations are processed after yours, with @ConditionalOnMissingBean', 'Chance'], 2, 'Deferred import.'],
    ['What do you use first to find out why a bean is missing?', ['--debug', 'A debugger', 'A new project', '@Order'], 0, 'The condition report contains the reason.'],
  ],
  cheat: ['.imports file per jar → candidates; spring.factories no longer.', 'OnClass, OnMissingBean, OnProperty, OnWebApplication.', 'Conditions are read from bytecode without loading the class.', 'Auto-configurations run after your beans (deferred).', 'OnBean / OnMissingBean only in auto-configurations.', 'Property → customizer → own bean.', 'No @EnableWebMvc in Boot.', '--debug or /actuator/conditions; test with ApplicationContextRunner.'],
}),

'externalized-config': lesson({
  min: 24,
  learn: ['Say from memory which source overrides which', 'Configure the same jar differently per environment', 'Read properties and YAML without falling into the known traps', 'Use profiles sparingly and correctly', 'Bind and validate settings with @ConfigurationProperties', 'Keep secrets out of the repository'],
  met: ['Source', 'Priority', 'Typical use'],
  boxes: [['file', 'application.yaml', 'doc', 'in the jar'], ['ext', 'Outside', 'globe', 'env, -D, args'], ['env', 'Environment', 'layers', 'ordered sources'], ['props', 'PaymentProperties', 'check', 'typed, validated']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PRIORITY (right wins)', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One jar, four environments',
      p: ['The same `shop.jar` runs on your laptop with a local database, in the test system with test data, in production with the real bank, and in a colleague’s container on port 9000. Nobody wants to build it four times: what was tested must be exactly what goes live. So everything that differs must come from **outside**: addresses, passwords, limits, switches.',
        'Spring Boot looks for settings in more than a dozen places and puts them in a fixed order. That is convenient until a value is not the one you have written in the file. Then there is only one question: **which source won?** This lesson gives you the order, the tool to look it up, and a way of noticing wrong values at start-up instead of at night.'],
      c: ['key', 'Build once, configure per environment.'], on: ['file', 'ext'], f: [['file', 'env', 'good', 'defaults'], ['ext', 'env', 'good', 'overrides'], ['env', 'props', 'good', 'bind']], o: { mem: { c: ['laptop', 'test', 'production', 'container'], hl: [2] } }, note: 'java -jar shop.jar --spring.profiles.active=prod', m: ['many', 'a fixed order', 'same jar'], hub: [['docker', 'config-env']] },
    { tag: 'CONCEPT', n: 'The file', h: 'application.properties or application.yaml',
      p: ['Both lie in `src/main/resources` and say the same thing. Properties: `spring.datasource.url=jdbc:postgresql://localhost/shop`. YAML: nested, without repeated prefixes, with real lists. YAML is more readable with many settings, properties are more robust: no indentation, and `grep` finds the whole key. Decide on **one** per project: if both exist in the same place, properties win.',
        'What belongs in it: `server.port`, `spring.application.name`, the data source, the pool size, log levels, and your own settings with your **own prefix** (`payment.*`). The most common properties are listed in the appendix “Common Application Properties”; the IDE proposes them with description and default value.'],
      c: ['tip', 'One format per project, and an own prefix for your own settings.'], on: ['file', 'env'], o: { mem: { c: ['server.port', 'spring.datasource.*', 'logging.level.*', 'payment.*'], hl: [3] } }, note: 'server.port=9000   ·   spring.datasource.hikari.maximum-pool-size=20', m: ['in the jar', 'low', 'defaults of the team'] },
    { tag: 'PROBLEM', n: 'YAML traps', h: 'no is not always “no”',
      p: ['YAML interprets values. `country: NO` becomes the boolean **false** and not Norway; `version: 1.10` becomes the number **1.1**; `code: 0123` is read as an octal number. Remedy: quotation marks as soon as it is text: `country: "NO"`. A tab as indentation is an error, and a block that has slipped by two spaces is **no** error but another key without effect.',
        'Properties files have a trap too: Boot reads them as **ISO-8859-1**, so `ü` in a UTF-8 file becomes `Ã¼`. YAML is always UTF-8. And spaces at the end of a value belong to the value: `password=secret ` with a blank costs half an hour. Unknown keys in both formats are ignored silently; a typo is therefore only noticed if somebody validates.'],
      c: ['warn', 'Typos in keys are not an error. The value just stays at its default.'], bad: ['file'], o: { mem: { c: ['NO → false', '1.10 → 1.1', '0123 → 83', '"NO" ✓'], hl: [3] } }, note: 'country: NO        # false!\\ncountry: "NO"      # Norway', m: ['YAML', 'types are guessed', 'quote text'] },
    { tag: 'THEORY', n: 'The order', h: 'Who overrides whom',
      p: ['Put simply: the **closer to the start command**, the stronger. Weakest: the defaults in the code. Then the config files, then the environment variables, then `-D` system properties, then the command-line arguments. In tests there is something even stronger: `@SpringBootTest(properties = …)` and `@DynamicPropertySource`.',
        'Within the files: inside the jar < outside the jar (next to it or in `./config/`), and in each place the profile-specific file beats the general one. Note the consequence: `application.yaml` **outside** beats `application.yaml` inside, but the profile file **inside** loses against the one outside as well. In the output on the right, you can see four sources for the same four keys.'],
      c: ['key', 'default < file < profile file < environment < -D < arguments < test.'], on: ['env'], f: [['file', 'env', 'good', 'weak'], ['ext', 'env', 'good', 'strong']], o: { mem: { c: ['defaults', 'application', 'application-prod', 'ENV', '-D', '--args'], hl: [5] } }, note: 'SHOP_NAME=A java -Dshop.name=B -jar shop.jar --shop.name=C   // C', m: ['all', 'right wins', 'look it up'],
      table: [['Weak → strong', 'Typical for'], ['setDefaultProperties', 'defaults in code'], ['@PropertySource', 'rare; too late for logging.*'], ['application.yaml in the jar', 'defaults of the team'], ['application-prod.yaml in the jar', 'non-secret settings per environment'], ['the same files outside the jar', 'set by operations'], ['environment variables', 'containers, Kubernetes'], ['-D system properties', 'local, scripts'], ['--arguments', 'one single start'], ['test properties', 'tests']] },
    { tag: 'CODE', n: 'Seeing the order', h: 'Four keys, five sources',
      p: ['The first program writes two files into a directory, sets a system property and starts three times. `motto` is only known to the defaults. `name` is in the file and loses only to the argument. `color` is overridden by the profile file. `size` is in four sources: `-D` beats both files, the argument beats `-D`.',
        'Debugging in a real project: with Actuator `/actuator/env/shop.size` shows **every** source with its value, and the winner. Without Actuator: `context.getEnvironment().getPropertySources()` in the debugger. Do this before you change files; in nine of ten cases an environment variable which someone set a year ago is the culprit.'],
      c: ['tip', '/actuator/env/<key> names the winner and the losers.'], on: ['file', 'ext', 'env'], o: { mem: { c: ['motto: default', 'name: file', 'color: prod', 'size: -D'], hl: [3] } }, note: '--spring.config.location=file:/etc/shop/   // replaces the default places', m: ['5 sources', 'per key!', 'key by key'] },
    { tag: 'CONCEPT', n: 'Relaxed names', h: 'SHOP_MAXSIZE is shop.max-size',
      p: ['Environment variables may not contain dots or hyphens. The conversion rule: dots become `_`, hyphens are **dropped**, everything in capitals: `spring.datasource.max-size` is `SPRING_DATASOURCE_MAXSIZE`, **not** `…_MAX_SIZE`. This one mistake explains most of the “the variable is ignored” questions. List elements: `SHOP_HOSTS_0` is `shop.hosts[0]`.',
        'When binding to `@ConfigurationProperties`, `max-size`, `maxSize` and `max_size` are the same in the files. The recommended spelling is **kebab-case**. `@Value` is stricter: write `@Value("\${shop.max-size}")` in kebab-case, then the variants also work; with `\${shop.maxSize}` they do not.'],
      c: ['warn', 'Hyphens disappear in environment variables; they do not become underscores.'], on: ['ext', 'env'], o: { mem: { c: ['shop.max-size', 'shop.maxSize', 'SHOP_MAXSIZE ✓', 'SHOP_MAX_SIZE ✗'], hl: [2] } }, note: 'SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE=20', m: ['environment', 'above files', '. → _   - → nothing'] },
    { tag: 'CONCEPT', n: 'Profiles', h: 'application-prod.yaml',
      p: ['A profile is a name for a set of settings and beans. `spring.profiles.active=prod` loads `application-prod.yaml` **in addition** to the general file and activates `@Profile("prod")` beans. Several are possible, the **last** wins: `--spring.profiles.active=prod,eu`. Without any there is the profile `default`. Groups combine: `spring.profiles.group.prod=db,monitoring`.',
        'In one YAML file, documents separated by `---` can be limited with `spring.config.activate.on-profile: prod`. Two warnings. `spring.profiles.active` may not be in a profile-specific file: the start fails. And profiles multiply: `prod`, `prod-eu`, `prod-eu-new` … Better: few profiles for **kinds** of environment, and single values by environment variable.'],
      c: ['tip', 'Few profiles. What differs per installation belongs in environment variables.'], on: ['file', 'env'], o: { mem: { c: ['application.yaml', '+ application-prod.yaml', '+ @Profile("prod") beans'], hl: [1] } }, note: 'spring.config.activate.on-profile: prod', m: ['profile file', 'above the general', 'kinds of environment'] },
    { tag: 'SOLUTION', n: 'Typed settings', h: '@ConfigurationProperties: one record instead of ten @Value',
      p: ['`@ConfigurationProperties("payment") record PaymentProperties(URI url, @DefaultValue("2s") Duration timeout, …)`. Boot binds everything below `payment.` to the record: `750ms` becomes a `Duration`, `10MB` a `DataSize`, `EUR,USD` a list, nested records become nested keys. It is activated by `@ConfigurationPropertiesScan` on the main class or `@EnableConfigurationProperties`.',
        'Advantages over `@Value`: a single place for all settings of a topic, real types, immutable, testable with `new`, relaxed names, validation, and proposals in the IDE if `spring-boot-configuration-processor` is in the build. `@Value` is all right for a single value. Beware of missing units: `timeout: 3` means **3 milliseconds**.'],
      c: ['key', 'A record per topic, injected by constructor. @Value only for single values.'], on: ['env', 'props'], f: [['env', 'props', 'good', 'bind + convert']], o: { mem: { c: ['750ms → Duration', '10MB → DataSize', 'EUR,USD → List', 'per-day → perDay'], hl: [0, 1] } }, note: 'payment.timeout=750ms   payment.limits.per-day=20', m: ['payment.*', 'bound once', 'immutable'] },
    { tag: 'SOLUTION', n: 'Validate', h: 'Refuse to start with a wrong value',
      p: ['`@Validated` on the record plus `@NotNull`, `@Min`, `@Positive` on the components: if a value is wrong, the application does not start, and Boot prints property, value, origin and reason. The second program shows three violations **at once**; with `@Value` you would find them one after the other. For nested records `@Valid` is necessary. The starter is `spring-boot-starter-validation`.',
        'This is the same idea as with the container: **fail at start-up**. During a rolling update the old version simply goes on running, and nobody is woken up. Without validation the missing URL shows up as a `NullPointerException` at the first payment, perhaps three hours later.'],
      c: ['key', 'Wrong configuration must prevent the start, not the third order.'], on: ['props'], bad: ['ext'], o: { mem: { c: ['url = null ✗', 'retries = 50 ✗', 'limits.perDay = 0 ✗'], hl: [0, 1, 2] } }, note: 'APPLICATION FAILED TO START … Property: payment.retries Value: "50"', m: ['any', 'checked after binding', 'start refused'] },
    { tag: 'CASE', n: 'Secrets', h: 'A password in Git is a published password',
      p: ['`spring.datasource.password=…` in `application-prod.yaml` is in the repository, in each clone, in the image and in the history **forever**, even after deletion. Secrets come from outside: environment variables, or better files. Kubernetes and Docker mount secrets as files, and Boot reads them with `spring.config.import=optional:configtree:/run/secrets/`: the file name is the key, the content the value.',
        'Files beat variables here, because variables appear in `docker inspect`, in crash dumps and in child processes. For larger installations there are Vault and the secret managers of the clouds, with `spring.config.import=vault://…`. Jasypt-encrypted properties only move the problem: where is the key? If a password has ever been pushed: **change** it, do not merely delete it.'],
      c: ['warn', 'Pushed once = compromised. Change the password.'], bad: ['file'], on: ['ext'], o: { mem: { c: ['application-prod.yaml ✗', 'ENV (acceptable)', 'configtree:/run/secrets/ ✓', 'Vault ✓'], hl: [2, 3] } }, note: 'spring.config.import=optional:configtree:/run/secrets/', m: ['secret files', 'imported', 'not in Git'], hub: [['docker', 'build-args-secrets']] },
    { tag: 'PROBLEM', n: 'Small traps', h: 'Five reasons for a value that does not arrive',
      p: ['**1.** The variable is called `SHOP_MAX_SIZE`. **2.** The object was made with `new`, so nobody fills `@Value`. **3.** A placeholder without a value: with `@Value("\${x}")` the start fails; in `@ConfigurationProperties`, on the other hand, the text `\${x}` arrives **literally**. Give a default: `\${x:fallback}`, and avoid names like `path` or `user`, which exist as environment variables. **4.** A list in a profile file **replaces** the general list, it is not appended; maps are merged.',
        '**5.** Your `@PropertySource` contains `logging.level.*` or `spring.main.*`: it is read only when the context is refreshed, which is too late. It also cannot read YAML. Use `spring.config.import` instead. And one thing that is no trap but a decision: changes to a file take effect only after a restart.'],
      c: ['warn', 'Lists are replaced, maps are merged.'], bad: ['env'], o: { mem: { c: ['name', 'new', '${…}', 'list', '@PropertySource'], hl: [3] } }, note: 'hosts: [a, b]  +  profile hosts: [c]  →  [c]', m: ['several', 'list: all or nothing', 'map: per key'] },
    { tag: 'CODE', n: 'Rebuilt', h: 'An Environment in forty lines',
      p: ['The third program is the core: a stack of sources, each a map, and `get` goes from top to bottom until one knows the key. The method `uniform` makes the names comparable: hyphens out, lower case, and in pure capitals `_` becomes a dot. This is why `SHOP_MAXSIZE` finds the entry `shop.max-size`.',
        'Two things can be seen well in it. The search is done **per key**, not per file: an override of one value leaves the rest alone. And each source has a name, so that the answer can contain where it came from. This origin is also in the error messages of Boot: “Origin: class path resource [application.yaml] - 12:14”, line and column.'],
      c: ['tip', 'Read the Origin line in the error message: file, line, column.'], on: ['env'], o: { mem: { c: ['command line', 'environment', 'application.properties', 'defaults'], hl: [0] } }, note: 'for (Source s : sources) if (s.has(key)) return s.get(key);', m: ['stack', 'first hit', 'per key'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about configuration',
      p: ['“`@Value` or `@ConfigurationProperties`?” Single value against group with types, validation and relaxed names; only `@Value` can do SpEL. “How do you change a property without rebuilding?” Environment variable, argument, or file next to the jar. “What is stronger, a file outside or an environment variable?” The environment variable. “What if both profiles `a,b` define the key?” The last, `b`.',
        '“How do you change configuration at run time?” In plain Boot by restarting; with Spring Cloud Config there is `@RefreshScope`, and log levels can be changed through Actuator. “Where does a feature flag belong?” If it is rarely changed, in the configuration; if product people switch it daily, in a feature-flag system.'],
      c: ['key', 'Always name the origin: which source, which priority.'], on: ['env', 'props'], o: { mem: { c: ['@Value', '@ConfigurationProperties', 'profiles', 'refresh'], hl: [1] } }, note: '@ConfigurationPropertiesScan on the main class', m: ['ask back', 'key by key', 'restart'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Defaults in the jar, differences from outside, secrets from files or a vault. The stronger source is the one closer to the start command, and it is decided key by key.',
        'Bundle your settings in validated records with their own prefix. Then a wrong value stops the start with a readable message, and nobody has to search the code for `@Value`.'],
      c: ['key', 'Outside beats inside, specific beats general, arguments beat all.'], on: ['file', 'ext', 'env', 'props'], o: { mem: { c: ['file', 'profile', 'ENV', '-D', '--args'], hl: [0, 1, 2, 3, 4] } }, note: '@Validated @ConfigurationProperties("payment") record PaymentProperties(…)', m: ['know them', 'in order', 'validate'],
      table: [['Symptom', 'Look at'], ['variable ignored', 'hyphen dropped? SHOP_MAXSIZE'], ['wrong value wins', '/actuator/env/<key>'], ['Norway is false', 'quotation marks in YAML'], ['timeout far too short', 'unit missing: ms'], ['Ã¼ instead of ü', '.properties is ISO-8859-1'], ['half the list missing', 'lists are replaced']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Boot 4.2', src: `import java.nio.file.*;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Configuration;

@Configuration
public class Main {
  public static void main(String[] args) throws Exception {
    Path dir = Files.createTempDirectory("config");                             // stands for ./config next to the jar
    Files.writeString(dir.resolve("application.properties"), "shop.name=from file\\nshop.color=from file\\nshop.size=from file\\n");
    Files.writeString(dir.resolve("application-prod.yaml"), """
        shop:
          color: from prod profile
          size: from prod profile
        """);
    System.setProperty("shop.size", "from -D");
    String location = "--spring.config.location=" + dir.toUri();

    show("no profile  ", location);
    show("prod        ", location, "--spring.profiles.active=prod");
    show("prod + args ", location, "--spring.profiles.active=prod", "--shop.name=from args", "--shop.size=from args");
    try (var files = Files.list(dir)) { for (Path p : files.toList()) Files.delete(p); }
    Files.delete(dir);
  }
  static void show(String what, String... args) {
    try (var context = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE)
        .properties("shop.name=default", "shop.motto=default").run(args)) {
      var env = context.getEnvironment();
      System.out.print(what);
      for (String key : List.of("motto", "name", "color", "size")) System.out.print(" | " + key + ": " + env.getProperty("shop." + key));
      System.out.println();
    }
  }
}`, out: `no profile   | motto: default | name: from file | color: from file | size: from -D
prod         | motto: default | name: from file | color: from prod profile | size: from -D
prod + args  | motto: default | name: from args | color: from prod profile | size: from args` },
  codes: [
    { title: 'JAVA', name: 'PaymentProperties.java', lib: 'Spring Boot 4.2 (spring-boot-starter-validation)', note: 'Binding to a record, with conversion, defaults and validation.', src: `import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.time.Duration;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.*;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.boot.context.properties.bind.validation.BindValidationException;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("payment")
record PaymentProperties(
    @NotNull URI url,
    @DefaultValue("2s") Duration timeout,
    @DefaultValue("10MB") DataSize maxUpload,
    @Min(1) @Max(10) @DefaultValue("3") int retries,
    @DefaultValue List<String> currencies,
    @Valid @DefaultValue Limits limits) {
  record Limits(@Positive @DefaultValue("500") int perDay) {}
}

@Configuration
@EnableConfigurationProperties(PaymentProperties.class)
public class Main {
  public static void main(String[] args) {
    start("--payment.url=https://bank.example", "--payment.timeout=750ms", "--payment.currencies=EUR,USD", "--payment.limits.per-day=20");
    start("--payment.url=https://bank.example", "--payment.maxUpload=2GB");
    start("--payment.retries=50", "--payment.limits.perDay=0");
  }
  static void start(String... args) {
    try (var context = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run(args)) {
      System.out.println(context.getBean(PaymentProperties.class));
    } catch (ConfigurationPropertiesBindException e) {
      for (Throwable t = e; t != null; t = t.getCause())
        if (t instanceof BindValidationException v)
          v.getValidationErrors().getAllErrors().stream().map(x -> ((org.springframework.validation.FieldError) x))
              .map(f -> "refused: payment." + f.getField() + " = " + f.getRejectedValue() + ", " + f.getDefaultMessage()).sorted().forEach(System.out::println);
    }
  }
}`, out: `PaymentProperties[url=https://bank.example, timeout=PT0.75S, maxUpload=10485760B, retries=3, currencies=[EUR, USD], limits=Limits[perDay=20]]
PaymentProperties[url=https://bank.example, timeout=PT2S, maxUpload=2147483648B, retries=3, currencies=[], limits=Limits[perDay=500]]
refused: payment.limits.perDay = 0, must be greater than 0
refused: payment.retries = 50, must be less than or equal to 10
refused: payment.url = null, must not be null` },
    { title: 'JAVA', name: 'Layers.java', note: 'The Environment in plain Java: layers, relaxed names and the origin of a value.', src: `import java.util.*;

/** Layers of configuration with relaxed names: the core of the Environment in forty lines. */
public class Layers {
  record Source(String name, Map<String, String> values) {}
  private final Deque<Source> sources = new ArrayDeque<>();                // first = highest priority

  Layers add(String name, Map<String, String> raw) {
    Map<String, String> values = new HashMap<>();
    raw.forEach((k, v) -> values.put(uniform(k), v));
    sources.addFirst(new Source(name, values));
    return this;
  }
  /** shop.max-size, shop.maxSize, shop.max_size and SHOP_MAXSIZE become the same key. */
  static String uniform(String key) {
    boolean environment = key.equals(key.toUpperCase(Locale.ROOT)) && !key.contains(".");
    String k = environment ? key.replace('_', '.') : key.replace("_", "");
    return k.replace("-", "").toLowerCase(Locale.ROOT);
  }
  String get(String key) {
    for (Source s : sources) {
      String v = s.values().get(uniform(key));
      if (v != null) return v + "   <- " + s.name();
    }
    throw new IllegalStateException("no value for " + key);
  }
  public static void main(String[] args) {
    Layers config = new Layers()
        .add("defaults", Map.of("server.port", "8080", "shop.max-size", "10"))
        .add("application.properties", Map.of("shop.maxSize", "20", "shop.name", "Bytecode"))
        .add("environment", Map.of("SHOP_MAXSIZE", "30"))
        .add("command line", Map.of("server.port", "9000"));
    for (String key : List.of("server.port", "shop.max-size", "shop.name")) System.out.println(key + " = " + config.get(key));
    try { config.get("shop.color"); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
  }
}`, out: `server.port = 9000   <- command line
shop.max-size = 30   <- environment
shop.name = Bytecode   <- application.properties
no value for shop.color` },
    { title: 'YAML', name: 'application.yaml', src: `spring:
  application.name: shop
  datasource:
    url: jdbc:postgresql://localhost:5432/shop
    username: shop                       # password: from outside
  config.import: optional:configtree:/run/secrets/
server:
  port: 8080
logging.level:
  com.acme.shop: debug
payment:
  url: https://sandbox.bank.example
  timeout: 2s                            # unit! 2 would be 2 milliseconds
  currencies: [EUR, USD]
---
spring.config.activate.on-profile: prod
logging.level.com.acme.shop: info
payment.url: https://bank.example` },
    { title: 'SHELL', name: 'overriding', src: `java -jar shop.jar --server.port=9000                         # argument
java -Dserver.port=9000 -jar shop.jar                         # system property: before -jar!
SERVER_PORT=9000 java -jar shop.jar                           # environment variable
SPRING_PROFILES_ACTIVE=prod java -jar shop.jar
SPRING_APPLICATION_JSON='{"payment":{"retries":5}}' java -jar shop.jar
java -jar shop.jar --spring.config.additional-location=optional:file:/etc/shop/` },
  ],
  quiz: [
    ['`server.port` is set in application.yaml (8080), as `SERVER_PORT=8090` and as `--server.port=9000`. Which port?', ['8080', '8090', 'An exception', '9000'], 3, 'Arguments beat environment variables, which beat files.'],
    ['Which variable sets `shop.max-size`?', ['SHOP_MAXSIZE', 'SHOP_MAX_SIZE', 'shop-max-size', 'SHOP.MAX-SIZE'], 0, 'Dots become underscores, hyphens are dropped.'],
    ['How should a production password get into the application?', ['In application-prod.yaml', 'From outside, for example as a secret file via configtree', 'As a constant', 'Base64 in Git'], 1, 'Base64 is not encryption.'],
  ],
  cheat: ['default < file < profile file < ENV < -D < --args < test.', 'Outside the jar beats inside.', 'ENV: . → _, hyphen dropped, capitals.', 'YAML: quote NO, 1.10, 0123; .properties is ISO-8859-1.', 'Last profile wins; lists replaced, maps merged.', '@ConfigurationProperties record + @Validated.', 'Duration without a unit = milliseconds.', 'Secrets: configtree, vault; never in Git.'],
}),

'boot-startup': lesson({
  min: 23,
  learn: ['Recite the phases of SpringApplication.run', 'Choose the right place for start-up work', 'Configure logging by property, also at run time', 'Read a failure analysis and write one', 'Use DevTools without misunderstanding it', 'Find out why a start is slow'],
  met: ['Phase', 'What exists', 'Who may act'],
  boxes: [['run', 'SpringApplication', 'play', 'run()'], ['env', 'Environment', 'layers', 'before any bean'], ['ctx', 'Context', 'gear', 'refresh()'], ['ready', 'Ready', 'check', 'accepts traffic']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'EVENTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Started ShopApplication in 3.2 seconds',
      p: ['One line of code, `SpringApplication.run(ShopApplication.class, args)`, and between it and “Started …” there is a lot: configuration is read, logging set up, 300 beans created, Tomcat started, a migration run. Sooner or later you need a place in between: load a cache **before** the first request, import a file once, or find out why the start has taken forty seconds since last week.',
        'Whoever does not know the phases puts such code in the first place that works, often a `@PostConstruct`, and gets strange effects: transactions missing, the port open too early, the container killed by Kubernetes. So this lesson is about the order, and at each point about what already exists and what does not.'],
      c: ['key', 'First ask which phase, then where the code belongs.'], on: ['run', 'ready'], f: [['run', 'env', 'good', '1'], ['env', 'ctx', 'good', '2'], ['ctx', 'ready', 'good', '3']], o: { mem: { c: ['starting', 'environment', 'context', 'started', 'ready'], hl: [4] } }, note: 'Started ShopApplication in 3.2 seconds (process running for 3.7)', m: ['run()', 'nothing yet', 'Boot'] },
    { tag: 'THEORY', n: 'The phases', h: 'What run() does, in order',
      p: ['**1** Determine the kind of application (servlet, reactive, none) from the class path. **2** Read the configuration: the `Environment` is ready, and no bean exists yet. **3** Set up logging and print the banner. **4** Create the context and load the definitions. **5** `refresh()`: all singletons are created, as the last thing the web server is started and the **port opened**.',
        '**6** Run the `ApplicationRunner`s and `CommandLineRunner`s. **7** Report “ready”. After each phase an event is published; the first program prints all of them. Remember the two ends: up to `ApplicationPreparedEvent` there are no beans, and between `ApplicationStartedEvent` and `ApplicationReadyEvent` the runners are working.'],
      c: ['key', 'Environment → context → beans and port → runners → ready.'], on: ['run', 'env', 'ctx', 'ready'], o: { mem: { c: ['Starting', 'EnvironmentPrepared', 'ContextInitialized', 'Prepared', 'Refreshed', 'Started', 'runners', 'Ready'], hl: [4, 6] } }, note: 'ContextRefreshedEvent → ApplicationStartedEvent → runners → ApplicationReadyEvent', m: ['7 phases', 'step by step', 'listeners'],
      table: [['Event', 'State'], ['ApplicationStartingEvent', 'nothing but listeners'], ['…EnvironmentPreparedEvent', 'properties and profiles known'], ['…ContextInitializedEvent', 'context there, no definitions'], ['ApplicationPreparedEvent', 'definitions loaded, no beans'], ['ContextRefreshedEvent', 'all singletons, port open'], ['ApplicationStartedEvent', 'before the runners'], ['ApplicationReadyEvent', 'after the runners'], ['ApplicationFailedEvent', 'something threw']] },
    { tag: 'CONCEPT', n: 'Runners', h: 'ApplicationRunner: after everything, before ready',
      p: ['`@Bean ApplicationRunner importer(Repo repo) { return args -> … }` is executed once, when all beans are finished. All proxies work, so `@Transactional` too. `CommandLineRunner` gets the raw `String[]`; `ApplicationRunner` gets parsed arguments: `--file=a.csv` is an option, `import` a non-option argument. Several are sorted with `@Order`.',
        'If a runner throws an exception, the application **stops**: `ApplicationFailedEvent`, context closed, exit code 1. Sometimes that is desired (no start without a licence), sometimes a surprise (no start because a nice-to-have cache failed). Catch what is optional. And a runner **blocks** the ready state: a ten-minute import means ten minutes not ready.'],
      c: ['warn', 'An exception in a runner ends the application.'], on: ['ctx'], o: { mem: { c: ['args: --file=a.csv import', 'option file=[a.csv]', 'rest [import]'], hl: [1] } }, note: '@Bean @Order(1) ApplicationRunner importer() { return args -> … }', m: ['after refresh', 'all beans, proxies', 'your job'] },
    { tag: 'CONCEPT', n: 'Where does it go?', h: 'Four places for start-up code',
      p: ['`@PostConstruct`: while **this** bean is created. Good for checking its own state. Bad for database work: there is no proxy yet, so no transaction, and other beans may not be ready. `ApplicationRunner`: the normal place for “once at start”. `ApplicationReadyEvent`: for things which should begin **after** traffic is accepted, for example warming up in the background.',
        'And the fourth place is **none of them**: work that only has to be done once for all instances. With five replicas every runner runs five times, at the same moment. Schema changes belong in Flyway (which takes a lock), one-off imports in a separate job. “Runs in each instance” is the sentence an interviewer is waiting for.'],
      c: ['warn', 'Five replicas = five runners at the same time.'], on: ['ctx', 'ready'], o: { mem: { c: ['@PostConstruct: one bean', 'Runner: all beans', 'ReadyEvent: with traffic', 'Job/Flyway: once for all'], hl: [1, 3] } }, note: '@EventListener(ApplicationReadyEvent.class) void warmUp() { … }', m: ['3 moments', 'more each time', 'choose the latest possible'] },
    { tag: 'CODE', n: 'In the output', h: 'Thirteen lines that explain everything',
      p: ['The listener is registered with `app.addListeners(…)` and not as a bean, for a simple reason: the first four events are fired **before there are beans**. An `@EventListener` method never sees `ApplicationStartingEvent`. Between `ApplicationPreparedEvent` and `ContextRefreshedEvent` the configuration class is created; with real applications nearly the whole start-up time is spent there.',
        '`AvailabilityChangeEvent CORRECT` means: alive (liveness). `ACCEPTING_TRAFFIC` comes only after the runners: ready (readiness). Kubernetes asks for exactly these two states, as you will see in the Actuator lesson. Note that the port is already open between them; it is the probe that keeps the traffic away.'],
      c: ['tip', 'For early events: addListeners or spring.factories, not a bean.'], on: ['run', 'ready'], o: { mem: { c: ['CORRECT (alive)', 'runner 1', 'runner 2', 'ACCEPTING_TRAFFIC (ready)'], hl: [0, 3] } }, note: 'app.addListeners(event -> System.out.println(event));', m: ['13 events', 'visible', 'listener, not bean'] },
    { tag: 'CONCEPT', n: 'Logging', h: 'logging.level.com.acme=debug',
      p: ['Boot uses **SLF4J** as the interface and **Logback** behind it; calls to other logging APIs are redirected to it. You write `private static final Logger log = LoggerFactory.getLogger(OrderService.class)` and control everything by properties: `logging.level.<logger>`, where the logger name is the class name and settings are **inherited** along the packages. The default is INFO for all.',
        'Useful loggers: `org.springframework.web=debug` (which controller?), `org.hibernate.SQL=debug`, `org.springframework.security=trace`. Write `log.debug("price is {}", price)` with placeholders and not with `+`: the text is only built if it is needed. With an exception: the last argument **without** `{}`, `log.error("order {} failed", id, e)`, otherwise the stack trace is missing.'],
      c: ['key', 'Placeholders instead of +, exception as the last argument.'], on: ['env'], o: { mem: { c: ['root = warn', 'shop = debug', 'shop.orders.OrderService → debug'], hl: [2] } }, note: 'log.error("order {} failed", id, exception);', m: ['phase 3', 'levels inherited', 'by property'], hub: [['rest', 'logging-tracing']] },
    { tag: 'CONCEPT', n: 'For machines', h: 'Structured logs and MDC', v: 'Boot 3.4',
      p: ['In production nobody reads log files with the eye; Loki, Elasticsearch or CloudWatch do. They want JSON. Since Boot 3.4 one line suffices: `logging.structured.format.console=ecs` (or `logstash`, `gelf`). Each event becomes one line of JSON with time, level, logger, message and stack trace.',
        'The **MDC** is a map per thread whose content appears in every line: put the order number or trace ID in at the beginning of a request, and you can filter by it later. As it is a `ThreadLocal`, remove it in `finally`: otherwise the next request in the same pool thread carries the number of the previous one. In containers: log to **stdout** only, with no files; the platform collects it.'],
      c: ['warn', 'Remove MDC values in finally: pool threads are reused.'], on: ['env'], o: { mem: { c: ['MDC.put("order", "4711")', 'every line [4711]', 'finally: remove'], hl: [2] } }, note: 'logging.structured.format.console=ecs', m: ['each request', 'context in each line', 'stdout'] },
    { tag: 'CASE', n: 'It does not start', h: 'APPLICATION FAILED TO START',
      p: ['Instead of 200 lines of stack trace Boot often prints two paragraphs: **Description** and **Action**. “Web server failed to start. Port 8080 was already in use. — Identify and stop the process …”. Behind this are **FailureAnalyzer**s: classes that recognize a certain exception in the chain of causes. There are ones for ports, missing beans, cycles, wrong properties, missing database URL.',
        'If there is none for your case, the rule for long stack traces is: scroll to the **last “Caused by”**; the real reason is there, and above it are the beans on the way. The third tab contains an analyzer of one’s own for a missing licence. For libraries of your company that is a small effort with a great effect: the message answers the question before it is asked.'],
      c: ['tip', 'No Description block? The last “Caused by” counts.'], bad: ['ctx'], o: { mem: { c: ['BeanCreationException', '→ BeanInstantiationException', '→ LicenceMissingException'], hl: [2] } }, note: 'Description: …   Action: …', m: ['refresh', 'half the beans', 'FailureAnalyzer'] },
    { tag: 'CONCEPT', n: 'Exit codes', h: 'A batch program must say how it went',
      p: ['Without a web server a Boot application ends when `main` and the runners are finished and no non-daemon thread is left. A scheduler such as cron or a Kubernetes job looks at the **exit code**: 0 is good, everything else bad. An exception in a runner gives 1. For your own codes: `ExitCodeGenerator` as a bean or on the exception.',
        'The customary line is `System.exit(SpringApplication.exit(SpringApplication.run(App.class, args)))`: close the context in an orderly way, ask all generators (the first one other than zero counts), end the JVM. Do not call `System.exit` in a service: the shutdown hook does close the context, but tests die with it and nobody expects it.'],
      c: ['key', 'System.exit(SpringApplication.exit(context)) in main, nowhere else.'], on: ['run'], o: { mem: { c: ['job done', 'ExitCodeGenerator → 3', 'cron: failed'], hl: [1] } }, note: 'System.exit(SpringApplication.exit(SpringApplication.run(Batch.class, args)));', m: ['end', 'context closed', 'code for the scheduler'] },
    { tag: 'CONCEPT', n: 'DevTools', h: 'Restart in one second, only in development',
      p: ['`spring-boot-devtools` watches the class path. If your IDE compiles a class, the context is restarted: two class loaders separate the **unchanged** jars from your classes, and only the second one is thrown away. So a restart takes one second instead of four. In addition template caches are switched off.',
        'What people get wrong: it is a **restart**, so sessions and in-memory data are lost. It only reacts to compiled classes, hence you must build (Ctrl+F9 in IntelliJ). Two class loaders can lead to the curious `ClassCastException: Order cannot be cast to Order`. In the executable jar it is left out automatically. The browser extension LiveReload is off by default since Boot 4.0 and deprecated since 4.1.'],
      c: ['warn', 'DevTools restarts, it does not replace code in the running object.'], on: ['run'], o: { mem: { c: ['base loader: jars (stay)', 'restart loader: your classes (new)'], hl: [1] } }, note: '<artifactId>spring-boot-devtools</artifactId> <optional>true</optional>', m: ['on each build', 'new context', 'not in production'] },
    { tag: 'CASE', n: 'Slow start', h: 'Forty seconds: where do they go?',
      p: ['Measure first. `app.setApplicationStartup(new BufferingApplicationStartup(4096))` records each step; Actuator’s `/startup` shows them with their duration. Without it: the time gaps in the log often suffice. Usual suspects are a data-base connection with a timeout, Hibernate with hundreds of entities, a runner that loads data, a component scan over the whole company package, remote configuration.',
        'Then the remedies: remove unnecessary starters, narrow the scan, move work out of `@PostConstruct`, let independent slow beans be created in the background (`@Bean(bootstrap = BACKGROUND)`). `spring.main.lazy-initialization=true` is a pleasure in development, but in production it moves errors to the first request. Structural gains come from the AOT cache and native images: next lesson.'],
      c: ['key', 'Measure, remove, then optimize. Lazy only in development.'], bad: ['ctx'], o: { mem: { c: ['pool: 30 s timeout', 'entities: 4 s', 'runner: 5 s', 'rest: 1 s'], hl: [0] } }, note: 'new BufferingApplicationStartup(4096)   →   GET /actuator/startup', m: ['refresh', 'steps measured', 'remedy by cause'] },
    { tag: 'CODE', n: 'Rebuilt', h: 'run() in thirty lines',
      p: ['The fourth tab imitates the skeleton: publish event, create beans one after another, run the runners, report ready; in case of an exception “failed”, with the beans created so far. You can see why the runner’s line comes **before** “ready”, and why an error in the third bean leaves the first two behind, which must then be closed.',
        'Precisely this is what the real class does: in the `catch` block it publishes `ApplicationFailedEvent`, closes the context (so that `@PreDestroy` methods of finished beans run), looks for a failure analyzer and throws the exception on. That is why the `main` method ends with an exit code other than zero.'],
      c: ['tip', 'An error in start-up closes what has already been created.'], on: ['run', 'ctx', 'ready'], o: { mem: { c: ['starting', 'environment prepared', 'failed: port 8080 …'], hl: [2] } }, note: 'catch (Exception e) { publish("failed"); close(); throw e; }', m: ['skeleton', 'map of beans', 'listeners'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'Questions about start-up',
      p: ['“`CommandLineRunner` or `ApplicationRunner`?” The same moment, raw or parsed arguments. “Difference from `@PostConstruct`?” One bean without proxies against the finished application. “What happens with two runners of which one fails?” The second is not executed, the application ends. “How do you run code only in one instance?” Not with a runner: a job, Flyway, or a lock in the database.',
        '“How do you change a log level in production without a restart?” `POST /actuator/loggers/com.acme` with `{"configuredLevel": "DEBUG"}`. “What does graceful shutdown mean?” On SIGTERM the server takes no new requests and lets the running ones finish; on by default since Boot 3.4, with 30 seconds per phase.'],
      c: ['key', 'Name the phase, then the state of the beans.'], on: ['run', 'ready'], o: { mem: { c: ['SIGTERM', 'no new requests', 'finish running ones', 'close beans'], hl: [1, 2] } }, note: 'spring.lifecycle.timeout-per-shutdown-phase=30s', m: ['begin and end', 'both ordered', 'shutdown too'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Environment first, then logging, context, beans, port, runners, ready. Start-up work goes into a runner, background warm-up into the ready event, and one-time work for all instances into a job.',
        'Log with SLF4J and placeholders to stdout, with structure in production. If the start fails: Description and Action, or the last “Caused by”. If it is slow: measure steps before you change anything.'],
      c: ['key', 'The right phase is half the solution.'], on: ['run', 'env', 'ctx', 'ready'], o: { mem: { c: ['@PostConstruct', 'Runner', 'ReadyEvent', 'Job'], hl: [1] } }, note: 'prepare → refresh → started → runners → ready', m: ['in order', 'more and more', 'choose well'],
      table: [['I want to …', 'Place'], ['check a bean’s settings', 'constructor, @PostConstruct'], ['load data before traffic', 'ApplicationRunner'], ['warm up in the background', 'ApplicationReadyEvent'], ['change the schema', 'Flyway'], ['react before beans exist', 'addListeners, EnvironmentPostProcessor'], ['end with a code', 'ExitCodeGenerator']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Boot 4.2', src: `import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.context.event.*;
import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.context.ApplicationEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.context.annotation.*;
import org.springframework.context.event.*;
import org.springframework.core.annotation.Order;

@Configuration
public class Main {
  Main() { System.out.println("    bean Main created"); }

  @Bean @Order(2) ApplicationRunner second() { return args -> System.out.println("    runner 2: file=" + args.getOptionValues("file") + " rest=" + args.getNonOptionArgs()); }
  @Bean @Order(1) CommandLineRunner first() { return args -> System.out.println("    runner 1: " + Arrays.toString(args)); }

  public static void main(String[] args) {
    var app = new SpringApplication(Main.class);
    app.setWebApplicationType(WebApplicationType.NONE);
    app.addListeners((ApplicationListener<ApplicationEvent>) event -> System.out.println(event.getClass().getSimpleName()
        + (event instanceof AvailabilityChangeEvent<?> a ? " " + a.getState() : "")));
    app.run("--file=a.csv", "import").close();
  }
}`, out: `ApplicationStartingEvent
ApplicationEnvironmentPreparedEvent
ApplicationContextInitializedEvent
ApplicationPreparedEvent
    bean Main created
ContextRefreshedEvent
ApplicationStartedEvent
AvailabilityChangeEvent CORRECT
    runner 1: [--file=a.csv, import]
    runner 2: file=[a.csv] rest=[import]
ApplicationReadyEvent
AvailabilityChangeEvent ACCEPTING_TRAFFIC
ContextClosedEvent` },
  codes: [
    { title: 'JAVA', name: 'Logging.java', lib: 'Spring Boot 4.2 with Logback', note: 'The same method at two log levels, with an MDC value in each line.', src: `import org.slf4j.*;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;

@Configuration
public class Main {
  private static final Logger log = LoggerFactory.getLogger("shop.orders.OrderService");

  public static void main(String[] args) {
    for (String level : new String[]{"info", "debug"}) {
      System.out.println("logging.level.shop=" + level);
      new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).properties("logging.pattern.console=%-5level [%X{order:-none}] %logger{20} : %msg%n")
          .run("--logging.level.root=warn", "--logging.level.shop=" + level).close();
      work();
    }
  }
  static void work() {
    MDC.put("order", "4711");                                  // visible in every line of this thread
    try {
      log.debug("price is {}", 1999);                          // no string is built when debug is off
      log.info("order {} placed by {}", 4711, "Ada");
      log.warn("stock low");
    } finally { MDC.remove("order"); }
    log.info("order finished");
  }
}`, out: `logging.level.shop=info
INFO  [4711] s.o.OrderService : order 4711 placed by Ada
WARN  [4711] s.o.OrderService : stock low
INFO  [none] s.o.OrderService : order finished
logging.level.shop=debug
DEBUG [4711] s.o.OrderService : price is 1999
INFO  [4711] s.o.OrderService : order 4711 placed by Ada
WARN  [4711] s.o.OrderService : stock low
INFO  [none] s.o.OrderService : order finished` },
    { title: 'JAVA', name: 'Failures.java', lib: 'Spring Boot 4.2', note: 'A failure analyzer of your own, and an exit code for the scheduler.', src: `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.diagnostics.*;
import org.springframework.context.annotation.*;

class LicenceMissingException extends RuntimeException implements ExitCodeGenerator {
  final String path;
  LicenceMissingException(String path) { super("no licence at " + path); this.path = path; }
  public int getExitCode() { return 42; }
}

/** In a real project registered in META-INF/spring.factories; Boot then prints the block by itself. */
class LicenceFailureAnalyzer extends AbstractFailureAnalyzer<LicenceMissingException> {
  protected FailureAnalysis analyze(Throwable root, LicenceMissingException cause) {
    return new FailureAnalysis("The licence file " + cause.path + " does not exist.", "Copy it there or set shop.licence.", cause);
  }
}

@Configuration class Broken {
  @Bean Object licence() { throw new LicenceMissingException("/etc/shop.lic"); }
}

@Configuration class Batch {
  @Bean CommandLineRunner job() { return args -> System.out.println("job done, 3 rows rejected"); }
  @Bean ExitCodeGenerator exitCode() { return () -> 3; }
}

public class Main {
  public static void main(String[] args) {
    try { start(Broken.class); }
    catch (Exception e) {
      System.out.println("stack trace starts with: " + e.getClass().getSimpleName());
      FailureAnalysis analysis = new LicenceFailureAnalyzer().analyze(e);
      System.out.println("Description: " + analysis.getDescription() + "\\nAction: " + analysis.getAction());
    }
    int code = SpringApplication.exit(start(Batch.class));            // closes the context, asks all generators
    System.out.println("exit code " + code + "   (a real main ends with System.exit(code))");
  }
  static org.springframework.context.ConfigurableApplicationContext start(Class<?> source) {
    return new SpringApplicationBuilder(source).web(WebApplicationType.NONE).run();
  }
}`, out: `stack trace starts with: BeanCreationException
Description: The licence file /etc/shop.lic does not exist.
Action: Copy it there or set shop.licence.
job done, 3 rows rejected
exit code 3   (a real main ends with System.exit(code))` },
    { title: 'JAVA', name: 'MiniRun.java', note: 'The skeleton of SpringApplication.run in plain Java.', src: `import java.util.*;

/** SpringApplication.run in miniature: phases, listeners, runners, and a failure that is announced. */
public class MiniRun {
  interface Runner { void run(List<String> args) throws Exception; }
  final List<java.util.function.Consumer<String>> listeners = new ArrayList<>();
  final Map<String, java.util.function.Supplier<Object>> recipes = new LinkedHashMap<>();
  final List<Runner> runners = new ArrayList<>();

  void run(String... args) {
    publish("starting");
    Map<String, Object> beans = new LinkedHashMap<>();
    try {
      publish("environment prepared");
      recipes.forEach((name, recipe) -> beans.put(name, recipe.get()));     // refresh
      publish("started");
      for (Runner r : runners) r.run(List.of(args));                        // before "ready"!
      publish("ready");
    } catch (Exception e) { publish("failed: " + e.getMessage() + " (beans so far: " + beans.keySet() + ")"); }
  }
  private void publish(String event) { listeners.forEach(l -> l.accept(event)); }

  static MiniRun app() { MiniRun app = new MiniRun(); app.listeners.add(System.out::println); return app; }

  public static void main(String[] args) {
    MiniRun good = app();
    good.recipes.put("repository", () -> "R");
    good.runners.add(a -> System.out.println("  import " + a));
    good.run("a.csv");
    System.out.println("---");
    MiniRun bad = app();
    bad.recipes.put("repository", () -> "R");
    bad.recipes.put("server", () -> { throw new IllegalStateException("port 8080 already in use"); });
    bad.run();
  }
}`, out: `starting
environment prepared
started
  import [a.csv]
ready
---
starting
environment prepared
failed: port 8080 already in use (beans so far: [repository])` },
    { title: 'PROPERTIES', name: 'application.properties', src: `logging.level.root=info
logging.level.com.acme.shop=debug
logging.level.org.hibernate.SQL=debug
logging.structured.format.console=ecs          # JSON for machines
logging.group.web=org.springframework.web,org.apache.tomcat
logging.level.web=debug                        # a whole group

spring.main.banner-mode=off
spring.main.lazy-initialization=false          # true only in development
server.shutdown=graceful                       # default since 3.4
spring.lifecycle.timeout-per-shutdown-phase=30s` },
  ],
  quiz: [
    ['When do ApplicationRunners run?', ['Before the beans are created', 'During @PostConstruct', 'After the context has been refreshed, before ApplicationReadyEvent', 'After the first request'], 2, 'All beans and proxies are ready.'],
    ['Why does an `@EventListener` not see the `ApplicationStartingEvent`?', ['No beans exist at that moment', 'It is private', 'It is asynchronous', 'It needs @Async'], 0, 'Register it with addListeners.'],
    ['A runner throws an exception. What happens?', ['It is logged only', 'The application ends with an error', 'The runner is repeated', 'Only the port is closed'], 1, 'ApplicationFailedEvent, context closed, exit code 1.'],
  ],
  cheat: ['run: environment → logging → context → beans + port → runners → ready.', 'Runner: after refresh, before ready; an exception ends the application.', '@PostConstruct has no proxy; each replica runs each runner.', 'SLF4J with {}; exception as the last argument.', 'MDC: remove in finally.', 'Structured logs: logging.structured.format.console.', 'Description/Action, else the last “Caused by”.', 'System.exit(SpringApplication.exit(ctx)) for batch.'],
}),

'packaging-deploy': lesson({
  min: 23,
  learn: ['Read the structure of an executable jar', 'Explain how classes are loaded from nested jars', 'Build small, quickly transferred container images', 'Decide between Dockerfile, Buildpacks and Jib', 'Shorten start-up with extraction and an AOT cache', 'Say what a native image gains and what it costs'],
  met: ['Form', 'Start (example)', 'Price'],
  boxes: [['jar', 'Executable jar', 'folder', 'app + libraries'], ['layers', 'Layers', 'layers', 'by rate of change'], ['img', 'Image', 'server', 'registry → node'], ['fast', 'Start-up', 'bolt', 'AOT cache, native']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONTENT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'From ./mvnw package to production',
      p: ['`./mvnw package` creates `shop-1.0.jar`, 60 MB in size, and `java -jar` starts it on every machine with a JVM. That is the simplest deployment there is. Then come the questions: why does each deployment push 60 MB to twenty nodes although you have changed three classes? Why does a new instance need five seconds, while the autoscaler wants to react at once? Who updates the JRE in the image?',
        'For each question there is an answer of increasing effort: **layers** for the transfer, **extraction and an AOT cache** for the start, **native images** for start and memory. In an interview you should be able to name this ladder, and to say which rung is worth climbing for which application. Most are fine with the second.'],
      c: ['key', 'Layers for the transfer, AOT cache for the start, native for the extremes.'], on: ['jar', 'img'], f: [['jar', 'layers', 'good', 'sort'], ['layers', 'img', 'good', 'copy'], ['img', 'fast', 'good', 'run']], o: { mem: { c: ['shop: 1 MB', 'libraries: 60 MB', 'JRE: 90 MB'], hl: [0] } }, note: './mvnw package && java -jar target/shop-1.0.jar', m: ['jar', '≈ 2 s', '60 MB each time'] },
    { tag: 'CONCEPT', n: 'Inside the jar', h: 'A jar full of jars',
      p: ['A normal jar contains only your classes; `java -jar` would fail, because the libraries are missing. The Boot plugin takes this jar after `package` and **repackages** it: your classes go to `BOOT-INF/classes/`, all libraries as whole jars to `BOOT-INF/lib/`, and at the root there are some classes of Boot itself: the **loader**. The original remains as `shop-1.0.jar.original`.',
        'The first program on the right does it with the same tool as the plugin. Look at the manifest: `Main-Class` is **not** your class but `…loader.launch.JarLauncher`; yours is under `Start-Class`. And the libraries are `stored`, i.e. not compressed once more, so that the loader can jump directly to the place inside.'],
      c: ['key', 'Main-Class: JarLauncher. Start-Class: yours.'], on: ['jar'], o: { mem: { c: ['org/springframework/boot/loader/', 'BOOT-INF/classes/', 'BOOT-INF/lib/*.jar', 'META-INF/MANIFEST.MF'], hl: [0, 2] } }, note: 'jar tf shop.jar | head   ·   unzip -p shop.jar META-INF/MANIFEST.MF', m: ['executable jar', '1 file', 'own structure'] },
    { tag: 'THEORY', n: 'The loader', h: 'Why Java needs help with this',
      p: ['The JVM’s class loader cannot read jars **within** jars. `JarLauncher` therefore sets up its own class loader whose URLs point into the outer file, `jar:nested:/shop.jar/!BOOT-INF/lib/x.jar!/`, and then calls the `main` of your `Start-Class` by reflection. The order of the libraries is in `BOOT-INF/classpath.idx`.',
        'The alternative is the **shaded** (uber) jar: unpack all libraries and mix the classes. It needs no loader, but files with the same name overwrite each other, for instance `META-INF/services/…` or precisely the `AutoConfiguration.imports` of Spring. Boot’s way keeps each library intact, so you can also see which versions are inside. The price: class loading through the nested files is somewhat slower.'],
      c: ['warn', 'Do not depend on a repackaged jar as a library: the classes are in BOOT-INF/classes.'], on: ['jar'], o: { mem: { c: ['JarLauncher', '→ class loader for nested jars', '→ shop.ShopApplication.main()'], hl: [1] } }, note: '<classifier>exec</classifier>   // if others need your jar as a library', m: ['nested', 'a little slower', 'no mixed files'] },
    { tag: 'PROBLEM', n: 'One big layer', h: 'COPY shop.jar: 60 MB for three classes',
      p: ['A container image consists of layers, and a layer is reused only if it is unchanged. `COPY target/shop.jar app.jar` produces **one** layer with everything. Change a character in a controller, and its checksum is different: 60 MB up to the registry, 60 MB down to each node. The second program counts: at 200 releases on 20 nodes 244 GB against 4 GB.',
        'The way out is obvious: the libraries change once a month, your classes ten times a day. So they belong in **different** layers, with the rarely changed ones at the bottom. It matters how often something changes, not what it is.'],
      c: ['warn', 'A changed layer makes all the layers above it new too.'], bad: ['img'], on: ['layers'], o: { mem: { c: ['JRE 90 MB (yearly)', 'libraries 60 MB (monthly)', 'application 1 MB (hourly)'], hl: [2] } }, note: 'COPY target/shop.jar app.jar   # 61 MB new with each commit', m: ['one layer', '≈ 2 s', '61 MB per release'], hub: [['docker', 'layer-caching']] },
    { tag: 'SOLUTION', n: 'Layers', h: 'layers.idx: the jar knows its own layers',
      p: ['Boot writes `BOOT-INF/layers.idx` into each jar: **dependencies** (released libraries), **spring-boot-loader**, **snapshot-dependencies** (what ends in `-SNAPSHOT`, since that changes more often) and **application**. You can see the file at the end of the first output. `java -Djarmode=tools -jar shop.jar list-layers` prints the names, `extract --layers --destination extracted` sorts the content into folders.',
        'In the Dockerfile these folders become four `COPY` lines, in exactly this order. A change of code then affects only the last: 1 MB. Old tutorials use `-Djarmode=layertools`; this mode was removed in Boot 4.1. For a company’s own libraries you can define an additional layer in the plugin.'],
      c: ['key', 'dependencies → loader → snapshots → application: from rare to frequent.'], on: ['layers', 'img'], f: [['layers', 'img', 'good', '4 × COPY']], o: { mem: { c: ['dependencies', 'spring-boot-loader', 'snapshot-dependencies', 'application'], hl: [3] } }, note: 'java -Djarmode=tools -jar shop.jar extract --layers --destination extracted', m: ['four layers', '≈ 2 s', '1 MB per release'] },
    { tag: 'CODE', n: 'The Dockerfile', h: 'Two stages, four layers, no root',
      p: ['The fourth tab has the file. Stage one unpacks the jar; stage two begins with a **JRE** (no JDK, no Maven, no sources) and copies the folders. `USER` switches to an unprivileged user. `ENTRYPOINT` in array form makes Java process number 1, so that it receives `SIGTERM` and can shut down gracefully; with `ENTRYPOINT java -jar …` a shell lies in between and swallows the signal.',
        'Memory: the JVM recognizes the container limit by itself and takes **25%** of it as the maximum heap. With a container that contains nothing but Java, `-XX:MaxRAMPercentage=75` is customary. Set options by the environment variable `JAVA_TOOL_OPTIONS`, so that operations can change them without a new image.'],
      c: ['tip', 'ENTRYPOINT as an array, otherwise SIGTERM never arrives.'], on: ['img'], o: { mem: { c: ['FROM …jre AS builder', 'extract --layers', 'FROM …jre', '4 × COPY', 'USER app'], hl: [3, 4] } }, note: 'ENTRYPOINT ["java", "-jar", "application.jar"]', m: ['JRE image', '≈ 2 s', 'you maintain the base'], hub: [['docker', 'multi-stage']] },
    { tag: 'CONCEPT', n: 'Buildpacks', h: 'An image without a Dockerfile',
      p: ['`./mvnw spring-boot:build-image` builds an OCI image with **Cloud Native Buildpacks**: a builder recognizes a Boot application, adds a fitting JRE, creates the layers, computes memory settings and sets a non-root user. No Dockerfile, but a Docker daemon is necessary. The build is reproducible; that is why images show a creation date of 1980.',
        'The great advantage is upkeep: with a hole in the base image, `pack rebase` exchanges only the lower layers, without a new build. Since Boot 4.2 the default builder is `paketobuildpacks/ubuntu-resolute-builder`. The drawbacks: first build slow, large builder image, and your own system packages are cumbersome. If a company has strict base images, a Dockerfile is often simpler.'],
      c: ['tip', 'For many similar services Buildpacks save many Dockerfiles.'], on: ['img'], o: { mem: { c: ['detect', 'JRE', 'layers', 'memory calculator', 'non-root'], hl: [2, 3] } }, note: './mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=acme/shop:1.0', m: ['Buildpacks', '≈ 2 s', 'less control'] },
    { tag: 'CONCEPT', n: 'Jib', h: 'An image without a Docker daemon',
      p: ['**Jib** (by Google, a Maven and Gradle plugin) goes one step further: it does not need Docker at all, but computes the layers itself and pushes them directly to the registry. That is ideal in a CI job without privileges. It does not pack a fat jar: libraries, resources and classes go in as separate layers and start with a normal class path.',
        'Rule of thumb: **Dockerfile** if you need full control or everyone in the company knows it; **Buildpacks** if you want standard images with little maintenance; **Jib** for quick builds in pipelines without a daemon. All three produce ordinary OCI images. What is important is not the tool but the result: separate layers, JRE instead of JDK, no root, a fixed base version.'],
      c: ['key', 'Judge the image, not the tool: layers, JRE, user, version.'], on: ['layers', 'img'], o: { mem: { c: ['Dockerfile: control', 'Buildpacks: upkeep', 'Jib: no daemon'], hl: [2] } }, note: './mvnw jib:build -Dimage=registry.acme.com/shop:1.0', m: ['Jib', '≈ 2 s', 'another plugin'],
      table: [['', 'Dockerfile', 'Buildpacks', 'Jib'], ['Docker daemon', 'yes', 'yes', 'no'], ['File to maintain', 'yes', 'no', 'no'], ['JRE update', 'new build', 'rebase', 'new build'], ['System packages', 'simple', 'difficult', 'through the base image'], ['Layers for Boot', 'by hand', 'automatic', 'automatic']] },
    { tag: 'SOLUTION', n: 'AOT cache', h: 'Half the start-up time for two commands', v: 'Java 25',
      p: ['At each start the JVM reads, checks and links thousands of classes, always the same ones. An **AOT cache** (JEP 483, 514) stores the result. Procedure: extract the jar (`extract`), make one **training run** with `-XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh`, which ends by itself after the context has started, and from then on start with `-XX:AOTCache=app.aot`.',
        'Measured for this lesson with a small web application on JDK 25: **2.1 s** without, **1.3 s** with the cache (process running); the file is 57 MB. It is the same JVM and the same code, with no restrictions. Conditions: the same JDK version, the same class path, hence the extracted form. Up to Java 24 there was class data sharing, with `-XX:ArchiveClassesAtExit` and less effect.'],
      c: ['key', 'The cheapest acceleration: no change to the code, no loss of features.'], on: ['fast', 'jar'], o: { mem: { c: ['extract', 'training run → app.aot', 'java -XX:AOTCache=app.aot'], hl: [1] } }, note: 'java -XX:AOTCache=app.aot -jar shop.jar', m: ['AOT cache', '≈ 1.3 s', '+57 MB, training in the build'] },
    { tag: 'THEORY', n: 'Spring AOT', h: 'Do at build time what always turns out the same',
      p: ['Not only the JVM but also Spring repeats itself: scanning, reading annotations, evaluating conditions. With `./mvnw spring-boot:process-aot` (or the profile `native`) Spring does this in the **build** and writes Java source code: `ShopApplication__BeanDefinitions.java` with the finished definitions, proxies as bytecode, and hints about reflection. At start, `-Dspring.aot.enabled=true` uses it.',
        'The price: the world is **fixed**. Profiles and `@ConditionalOnProperty` are decided at build time; a property can no longer switch a bean on or off later. Values such as URLs can still be changed. On a normal JVM this yields a modest further gain; its main purpose is the next step.'],
      c: ['warn', 'With Spring AOT, conditions are evaluated in the build and not at start.'], on: ['jar', 'fast'], o: { mem: { c: ['bean definitions as source', 'proxies as bytecode', 'reflection hints'], hl: [0] } }, note: 'target/spring-aot/main/sources/…__BeanDefinitions.java', m: ['Spring AOT', 'a bit quicker', 'conditions fixed'] },
    { tag: 'TRADE-OFF', n: 'Native image', h: 'GraalVM: 0.1 seconds, and what it costs',
      p: ['`./mvnw -Pnative native:compile` turns the application into a machine program without a JVM. It starts in tens of milliseconds and needs a fraction of the memory. The **closed world** makes it possible: everything reachable is determined at build time; whatever is not found is missing. Reflection, proxies, resources and serialization must be declared, by Spring AOT or your own `RuntimeHints`.',
        'The bill: a build of **minutes** with many gigabytes of memory, one program per platform, less peak throughput in long operation because no JIT optimizes, other debugging tools, and libraries that do not cooperate. Worthwhile for serverless functions, command-line tools, and services that scale to zero. For a service that runs for weeks the AOT cache is nearly always the better deal.'],
      c: ['key', 'Native: for short-lived processes. JVM + AOT cache: for long-running ones.'], on: ['fast'], bad: ['jar'], o: { mem: { c: ['start: ms', 'memory: small', 'build: minutes', 'peak: lower'], hl: [0, 2] } }, note: './mvnw -Pnative native:compile   ·   @ImportRuntimeHints(MyHints.class)', m: ['native', '≈ 0.1 s', 'build, peak, reflection'] },
    { tag: 'CASE', n: 'Deployment', h: 'What the platform expects from your jar',
      p: ['A good citizen in a container: **one** process, configuration from outside, logs to stdout, a fixed port, readiness and liveness, ends cleanly on `SIGTERM`, and stores nothing on its own disk. Boot covers nearly all of it if you leave it alone. What remains for you: sensible memory limits, image tags with a version instead of `latest`, and a pipeline that builds an image **once**.',
        'Without containers it works too: copy the jar, a `systemd` unit with `User=shop` and `SuccessExitStatus=143` (a JVM ended by SIGTERM returns 143). The “fully executable jar” with an embedded start script was removed in Boot 4. And platforms such as Cloud Foundry or Heroku accept the jar directly: Buildpacks again.'],
      c: ['tip', 'SIGTERM → 143: no error but an orderly end.'], on: ['img'], o: { mem: { c: ['config outside', 'stdout', 'SIGTERM', 'probes', 'no state'], hl: [2] } }, note: 'SuccessExitStatus=143', m: ['platform', 'any', 'twelve factors'], hub: [['rest', 'deployments'], ['sys', 'deployments']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'How does java -jar work with Boot?',
      p: ['“The manifest names the JarLauncher. It creates a class loader for `BOOT-INF/classes` and the nested jars in `BOOT-INF/lib` and calls the `main` method of the Start-Class.” Follow-ups: “Fat jar or thin image?” The fat jar is the form for delivery, in the image you unpack it. “Why can I not use the jar as a dependency?” Other structure; use a classifier, or better a module of its own.',
        '“How would you speed up the start?” Measure, remove superfluous things, AOT cache, native only with a reason. “Why is the image so large?” JDK instead of JRE, the jar copied twice, or cache files from the build in a layer; `docker history` shows it. Anybody who can cite figures here, even rough ones, sounds as if they have done it.'],
      c: ['key', 'JarLauncher, nested jars, Start-Class: three terms are enough.'], on: ['jar', 'layers', 'img', 'fast'], o: { mem: { c: ['JarLauncher', 'BOOT-INF/lib', 'Start-Class', 'layers.idx'], hl: [0, 1, 2] } }, note: 'docker history acme/shop:1.0', m: ['3 terms', 'figures', 'reasons'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['The executable jar is the delivery format: one file, all versions inside. In the image it is unpacked in layers, the rarely changed ones below. For a quicker start: an AOT cache; a native image only where milliseconds count.',
        'Check your image against five points: JRE and not JDK, non-root user, separate layers, entrypoint as an array, fixed version of the base. The tool that gets you there is a matter of taste.'],
      c: ['key', 'Sort by rate of change, build once, start often.'], on: ['jar', 'layers', 'img', 'fast'], o: { mem: { c: ['jar', 'layers', 'AOT cache', 'native'], hl: [0, 1, 2] } }, note: 'extract --layers → 4 × COPY → java -XX:AOTCache=app.aot', m: ['ladder', '2 → 1.3 → 0.1 s', 'effort rises'],
      table: [['Goal', 'Means'], ['simple delivery', 'executable jar'], ['small transfer', 'layers'], ['little upkeep', 'Buildpacks, rebase'], ['build without a daemon', 'Jib'], ['start in half the time', 'extract + AOT cache'], ['start in milliseconds', 'native image']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Spring Boot 4.2 (spring-boot-loader-tools)', note: 'Builds a small executable jar with the same class as the Maven and Gradle plugins, and looks inside.', src: `import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.jar.*;
import java.util.zip.*;
import org.springframework.boot.loader.tools.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Path dir = Files.createTempDirectory("fat");
    Path app = jar(dir.resolve("shop.jar"), "shop/ShopApplication.class", "application.properties");     // what \`jar\` makes
    Path library = jar(dir.resolve("jackson-databind-3.1.9.jar"), "tools/jackson/Databind.class");
    Path snapshot = jar(dir.resolve("prices-2.0-SNAPSHOT.jar"), "prices/Prices.class");

    var repackager = new Repackager(app.toFile());                      // what the Maven and Gradle plugins call
    repackager.setMainClass("shop.ShopApplication");
    repackager.setLayers(Layers.IMPLICIT);
    repackager.repackage(dir.resolve("app.jar").toFile(), callback -> {
      callback.library(new Library(library.toFile(), LibraryScope.COMPILE));
      callback.library(new Library(snapshot.toFile(), LibraryScope.COMPILE));
    });

    try (var fat = new JarFile(dir.resolve("app.jar").toFile())) {
      var manifest = fat.getManifest().getMainAttributes();
      for (String key : List.of("Main-Class", "Start-Class", "Spring-Boot-Classes", "Spring-Boot-Lib")) System.out.println(key + ": " + manifest.getValue(key));
      fat.stream().filter(e -> !e.isDirectory() && e.getName().startsWith("BOOT-INF"))
          .forEach(e -> System.out.println((e.getMethod() == ZipEntry.STORED ? "stored     " : "compressed ") + e.getName()));
      System.out.println("loader classes: " + (fat.stream().filter(e -> e.getName().startsWith("org/springframework/boot/loader/")).count() > 50));
      System.out.println("--- layers.idx");
      System.out.print(new String(fat.getInputStream(fat.getEntry("BOOT-INF/layers.idx")).readAllBytes()));
    }
    try (var files = Files.list(dir)) { for (Path p : files.toList()) Files.delete(p); }
    Files.delete(dir);
  }
  static Path jar(Path file, String... entries) throws IOException {
    var manifest = new Manifest();
    manifest.getMainAttributes().put(Attributes.Name.MANIFEST_VERSION, "1.0");
    try (var out = new JarOutputStream(Files.newOutputStream(file), manifest)) {
      for (String e : entries) { out.putNextEntry(new JarEntry(e)); out.write(1); out.closeEntry(); }
    }
    return file;
  }
}`, out: `Main-Class: org.springframework.boot.loader.launch.JarLauncher
Start-Class: shop.ShopApplication
Spring-Boot-Classes: BOOT-INF/classes/
Spring-Boot-Lib: BOOT-INF/lib/
compressed BOOT-INF/classes/shop/ShopApplication.class
compressed BOOT-INF/classes/application.properties
stored     BOOT-INF/lib/jackson-databind-3.1.9.jar
stored     BOOT-INF/lib/prices-2.0-SNAPSHOT.jar
stored     BOOT-INF/lib/spring-boot-jarmode-tools-4.2.1.jar
compressed BOOT-INF/classpath.idx
compressed BOOT-INF/layers.idx
loader classes: true
--- layers.idx
- "dependencies":
  - "BOOT-INF/lib/jackson-databind-3.1.9.jar"
  - "BOOT-INF/lib/spring-boot-jarmode-tools-4.2.1.jar"
- "spring-boot-loader":
  - "org/"
- "snapshot-dependencies":
  - "BOOT-INF/lib/prices-2.0-SNAPSHOT.jar"
- "application":
  - "BOOT-INF/classes/"
  - "BOOT-INF/classpath.idx"
  - "BOOT-INF/layers.idx"
  - "META-INF/"` },
  codes: [
    { title: 'JAVA', name: 'Layers.java', note: 'How many megabytes have to move after a change?', src: `import java.util.*;

/** Why layers matter: which bytes must be pushed and pulled again after a change? */
public class Layers {
  record Layer(String name, int megabytes, String content) {}

  static List<Layer> fatJar(String libs, String code) { return List.of(new Layer("jre", 90, "25"), new Layer("app.jar", 61, libs + code)); }
  static List<Layer> layered(String libs, String code) {
    return List.of(new Layer("jre", 90, "25"), new Layer("dependencies", 60, libs), new Layer("loader", 0, "4.2.1"),
        new Layer("snapshot-dependencies", 0, ""), new Layer("application", 1, code));
  }
  /** A layer is reused only if it and all the layers below it are unchanged. */
  static int transfer(List<Layer> before, List<Layer> after) {
    int megabytes = 0; boolean changed = false;
    for (int i = 0; i < after.size(); i++) {
      changed |= i >= before.size() || !before.get(i).content().equals(after.get(i).content());
      if (changed) megabytes += after.get(i).megabytes();
    }
    return megabytes;
  }
  public static void main(String[] args) {
    System.out.println("code changed,   fat jar: " + transfer(fatJar("libs1", "v1"), fatJar("libs1", "v2")) + " MB");
    System.out.println("code changed,   layered: " + transfer(layered("libs1", "v1"), layered("libs1", "v2")) + " MB");
    System.out.println("library update, layered: " + transfer(layered("libs1", "v2"), layered("libs2", "v2")) + " MB");
    int nodes = 20, releases = 200;
    System.out.println("per year, 20 nodes, 200 releases: " + 61 * nodes * releases / 1000 + " GB or " + 1 * nodes * releases / 1000 + " GB");
  }
}`, out: `code changed,   fat jar: 61 MB
code changed,   layered: 1 MB
library update, layered: 61 MB
per year, 20 nodes, 200 releases: 244 GB or 4 GB` },
    { title: 'SHELL', name: 'AOT cache', src: `./mvnw package
java -Djarmode=tools -jar target/shop.jar list-layers
# dependencies
# spring-boot-loader
# snapshot-dependencies
# application

java -Djarmode=tools -jar target/shop.jar extract --destination app     # app/shop.jar + app/lib/*.jar
cd app
java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar shop.jar      # training run, ends by itself
java -XX:AOTCache=app.aot -jar shop.jar
# Started ShopApplication in 1.0 seconds (process running for 1.3)      without the cache: 1.9 (2.1)` },
    { title: 'DOCKERFILE', name: 'Dockerfile', src: `FROM eclipse-temurin:25-jre AS builder
WORKDIR /builder
COPY target/*.jar application.jar
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

FROM eclipse-temurin:25-jre
WORKDIR /application
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./
RUN java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar application.jar
USER 1000
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
EXPOSE 8080
ENTRYPOINT ["java", "-XX:AOTCache=app.aot", "-jar", "application.jar"]` },
  ],
  quiz: [
    ['What is the `Main-Class` in the manifest of an executable Boot jar?', ['Your main class', 'SpringApplication', 'Tomcat', 'The JarLauncher'], 3, 'Your class is under Start-Class.'],
    ['Why are there several layers for the application in the image?', ['For security', 'So that a change of code does not transfer all the libraries again', 'Docker requires four', 'For a quicker JVM'], 1, 'Rarely changed things at the bottom.'],
    ['What is the mildest means of halving the start-up time?', ['An AOT cache with the extracted jar', 'A native image', 'lazy-initialization', 'More heap'], 0, 'Same JVM, same code.'],
  ],
  cheat: ['Executable jar: loader + BOOT-INF/classes + BOOT-INF/lib.', 'Main-Class = JarLauncher, Start-Class = yours.', 'layers.idx: dependencies, loader, snapshots, application.', '-Djarmode=tools … extract --layers (layertools is gone).', 'Image: JRE, non-root, ENTRYPOINT array, fixed version.', 'AOT cache: training run, about half the start-up time.', 'Spring AOT fixes conditions at build time.', 'Native: milliseconds, but closed world and long builds.'],
}),

'actuator': lesson({
  min: 23,
  learn: ['Say which endpoints there are and which are reachable', 'Design liveness and readiness correctly', 'Write a health indicator that does no harm', 'Count and time with Micrometer', 'Keep the number of time series small', 'Secure Actuator in three layers'],
  met: ['Who asks', 'Endpoint', 'Answer'],
  boxes: [['k8s', 'Platform', 'server', 'probes'], ['prom', 'Monitoring', 'chart', 'metrics'], ['act', 'Actuator', 'eye', '/actuator/*'], ['app', 'Application', 'gear', 'beans, pools, threads']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How are you? Says who?',
      p: ['The application is running. Is it? The process exists, but the database connection has been broken for five minutes. Or it is healthy, but a third of the memory is full of forgotten sessions. Or a colleague changed an environment variable yesterday, and nobody knows which value the instance really has. For operation you need answers **from inside**, without a debugger and without a restart.',
        '`spring-boot-starter-actuator` supplies them as HTTP endpoints: state of health, metrics, configuration, log levels, threads, conditions. It is one line in the build, and for the same reason one of the most common security holes: those who expose everything also give attackers a map of the application. Both sides belong together in this lesson.'],
      c: ['key', 'Actuator: the view from inside, for platform, monitoring and people.'], on: ['act', 'app'], f: [['k8s', 'act', 'good', 'health'], ['prom', 'act', 'good', 'metrics'], ['act', 'app', 'good', 'looks inside']], o: { mem: { c: ['alive?', 'ready?', 'how busy?', 'which configuration?'], hl: [0, 1] } }, note: 'GET /actuator/health → {"status":"UP"}', m: ['platform', '/health', 'UP or DOWN'] },
    { tag: 'CONCEPT', n: 'Endpoints', h: 'Present, accessible, exposed',
      p: ['About twenty endpoints exist, and three questions decide whether you can reach one. Is it **there** (is the bean created, is the library present)? Is it **accessible**: `management.endpoint.<id>.access` = `unrestricted`, `read-only` or `none`? Is it **exposed** over HTTP: `management.endpoints.web.exposure.include`?',
        'The defaults are strict: only **health** is exposed. `shutdown` and `heapdump` additionally have access `none`, so even `include=*` does not open them; you must allow them explicitly. Anything else answers with **404**, as if it did not exist. The page `/actuator` lists the reachable ones with links. Example for a normal service: `include=health,info,prometheus`.'],
      c: ['key', 'By default only /actuator/health is reachable.'], on: ['act'], o: { mem: { c: ['health ✓', 'info', 'metrics', 'env', 'heapdump ✗✗'], hl: [0] } }, note: 'management.endpoints.web.exposure.include=health,info,prometheus', m: ['everyone', '/actuator', 'list with links'],
      table: [['Endpoint', 'For'], ['health', 'state, probes'], ['info', 'version, commit, Java'], ['metrics / prometheus', 'figures'], ['loggers', 'read and change log levels'], ['env, configprops', 'configuration with origin'], ['conditions, beans, mappings', 'how is it wired?'], ['threaddump, heapdump', 'diagnosis'], ['startup, scheduledtasks, caches', 'special questions']] },
    { tag: 'CONCEPT', n: 'Health', h: 'Many indicators, the worst one counts',
      p: ['`/actuator/health` asks all `HealthIndicator` beans: disk space, data source, Redis, mail server, according to the libraries present. Each reports UP, DOWN, OUT_OF_SERVICE or UNKNOWN; the overall state is the **worst**. With DOWN and OUT_OF_SERVICE the HTTP status is **503**, otherwise 200. Load balancers only look at this number.',
        'By default only `{"status":"UP"}` is visible; the parts appear with `management.endpoint.health.show-details=when-authorized` (or `always` within a protected network). The path goes deeper: `/actuator/health/db` gives a single component.'],
      c: ['tip', 'The load balancer reads the status code, people read the details.'], on: ['act', 'app'], o: { mem: { c: ['db UP', 'disk UP', 'bank DOWN', '→ DOWN, 503'], hl: [2, 3] } }, note: 'management.endpoint.health.show-details=when-authorized', m: ['load balancer', '/health', '200 or 503'], hub: [['fast', 'health-observability']] },
    { tag: 'THEORY', n: 'Two probes', h: 'Liveness: restart me. Readiness: spare me',
      p: ['Kubernetes asks two different questions. **Liveness**: is the process beyond help? If it fails, the container is **killed and restarted**. **Readiness**: can you take requests at the moment? If it fails, the pod only gets **no traffic** until it is better. Since Boot 4.0 both exist without configuration: `/actuator/health/liveness` and `/actuator/health/readiness`.',
        'The distinction decides about outages. A restart helps against a deadlock or a full heap. It does **not** help when the database is gone. So the rule is: liveness contains **nothing external**, only the internal state. Readiness may contain what this instance really cannot work without.'],
      c: ['key', 'Liveness = restart helps. Readiness = waiting helps.'], on: ['k8s', 'act'], o: { mem: { c: ['liveness: internal state', 'readiness: + what is indispensable'], hl: [0] } }, note: 'livenessProbe: httpGet: { path: /actuator/health/liveness, port: 8080 }', m: ['Kubernetes', '/liveness /readiness', 'kill / no traffic'] },
    { tag: 'PROBLEM', n: 'The chain reaction', h: 'The database hiccups, and all the pods restart',
      p: ['Someone points the liveness probe at `/actuator/health`. The database is away for thirty seconds. The `db` indicator reports DOWN, the probe 503, and Kubernetes kills **all** pods of **all** services that use this database. When it is back, fifty applications start at once, each opens its pool, and the database collapses again. A hiccup has become an outage of an hour.',
        'Readiness has a milder variant: if every instance takes a **shared** dependency into readiness, they all disappear from the load balancer at once, and the user gets a 503 from the gateway instead of a meaningful answer. For shared things it is often better to stay ready and answer with a clean error or from the cache.'],
      c: ['warn', 'Never check the database in the liveness probe.'], bad: ['k8s', 'app'], o: { mem: { c: ['db 30 s away', 'liveness 503', '50 pods restart', 'db overloaded'], hl: [2, 3] } }, note: 'livenessProbe → /actuator/health   ✗', m: ['Kubernetes', '/health with db', 'all are killed'] },
    { tag: 'CODE', n: 'Your own indicator', h: 'The bank as a health component',
      p: ['`@Component("bank") class BankHealth implements HealthIndicator` returns `Health.up().withDetail(…)` or `Health.down()…`. In the first program it belongs to the readiness group by `management.endpoint.health.group.readiness.include=readinessState,bank`. The output shows: if the bank fails, readiness is 503, liveness remains 200.',
        'Three rules for real indicators. **Quick**: probes come every few seconds and have a timeout of often one second; check with a short time limit or report the result of a background task. **Harmless**: no test payment. **Robust**: an exception in a bare `HealthIndicator` gives **500** for the whole endpoint; extend `AbstractHealthIndicator`, which turns exceptions into DOWN.'],
      c: ['warn', 'An indicator that takes five seconds makes a healthy application look ill.'], on: ['act', 'app'], o: { mem: { c: ['bank up → 200', 'bank down → 503', 'liveness 200'], hl: [1, 2] } }, note: 'class BankHealth extends AbstractHealthIndicator { doHealthCheck(Health.Builder b) … }', m: ['Kubernetes', '/health/readiness', '200 → 503'] },
    { tag: 'CONCEPT', n: 'Metrics', h: 'Micrometer: SLF4J for figures',
      p: ['**Micrometer** is the interface, and behind it are Prometheus, Datadog, CloudWatch and others. Boot measures much without your doing anything: duration and status of each HTTP request (`http.server.requests`), the JVM’s memory and GC, connection pool, threads, log events by level. Your own: a **Counter** only goes up (orders), a **Gauge** shows a current value (queue length), a **Timer** counts and measures durations.',
        '`/actuator/metrics/http.server.requests?tag=status:500` is good for a quick look. For operation you take `/actuator/prometheus` (with `micrometer-registry-prometheus`): Prometheus fetches all values every 15 seconds and stores the history; Grafana draws. The application itself only keeps the current values; after a restart counters begin at 0, and `rate()` takes this into account.'],
      c: ['key', 'Counter: how many? Timer: how long? Gauge: how much at the moment?'], on: ['prom', 'act'], o: { mem: { c: ['Counter shop.orders', 'Timer http.server.requests', 'Gauge queue.size'], hl: [0, 1, 2] } }, note: 'registry.counter("shop.orders", "payment", "card").increment()', m: ['Prometheus', '/prometheus', 'every 15 s'], hub: [['rest', 'slos-monitoring'], ['sys', 'observability']] },
    { tag: 'PROBLEM', n: 'Tags', h: 'One tag too many, and the monitoring is full',
      p: ['Tags make figures useful: `payment=card` against `payment=paypal`. But every **combination** of tag values is its own time series. 5 payment types × 20 countries × 3 states = 300 series, fine. Add `userId` with 100 000 users: 30 million series. Prometheus runs out of memory, and the application too, since each series is an object in the heap which is never removed.',
        'So tags only have values from a **small, fixed** set. No IDs, no mail addresses, no raw URLs: Boot therefore uses the template `/prices/{article}` and not `/prices/7` as the `uri` tag. Identifiers belong in logs and traces. With `MeterFilter.maximumAllowableTags(…)` you can install a limit against mistakes.'],
      c: ['warn', 'Never use a user ID, order number or URL as a tag.'], bad: ['prom'], o: { mem: { c: ['5 × 20 × 3 = 300 ✓', '× 100 000 users = 30 M ✗'], hl: [1] } }, note: 'registry.counter("orders", "user", userId)   // memory leak', m: ['Prometheus', 'tags multiply', 'explosion'] },
    { tag: 'THEORY', n: 'Averages', h: 'The average lies: percentiles',
      p: ['99 requests take 10 ms, one takes 5 s. The average is 60 ms, everything looks good, and one in a hundred users has left. So you look at **percentiles**: p50 (typical), p95, p99 (the slow ones). `management.metrics.distribution.percentiles-histogram.http.server.requests=true` sends a histogram, from which Prometheus calculates the percentile over **all** instances.',
        'Percentiles computed in the application (`percentiles=0.95`) cannot be aggregated: the average of ten p95 values is meaningless. This is a favourite follow-up question. What to observe at a minimum are the four golden signals: latency, traffic, errors, saturation (pool, CPU, memory).'],
      c: ['key', 'Send histograms, compute percentiles in the monitoring.'], on: ['prom'], o: { mem: { c: ['mean 60 ms', 'p50 10 ms', 'p99 5000 ms'], hl: [2] } }, note: 'histogram_quantile(0.95, sum by (le) (rate(http_server_requests_seconds_bucket[5m])))', m: ['Grafana', 'histogram', 'p95 over all'], hub: [['sys', 'design-metrics']] },
    { tag: 'CASE', n: 'At run time', h: 'Debug for five minutes, without a restart',
      p: ['An error only occurs in production and only in this instance. `POST /actuator/loggers/com.acme.payment` with `{"configuredLevel":"DEBUG"}`, watch, and then reset it with `null`. `/actuator/threaddump` shows where threads are stuck. `/actuator/env/payment.url` shows the value and its origin. `/actuator/info` tells which commit is running, if `build-info` and the Git plugin are in the build.',
        'Your own operational functions can be an **endpoint** too: `@Endpoint(id = "features")` with `@ReadOperation` (GET), `@WriteOperation` (POST) and `@DeleteOperation`. The second program does this. It also shows `management.endpoints.access.max-permitted=read-only`: reading works, writing gives 404. Note that such a change affects **one** instance and is gone after a restart.'],
      c: ['tip', 'Changing log levels at run time is the most useful write operation.'], on: ['act', 'app'], o: { mem: { c: ['loggers: DEBUG', 'observe', 'loggers: null'], hl: [0, 2] } }, note: 'curl -X POST …/actuator/loggers/com.acme -H "Content-Type: application/json" -d \'{"configuredLevel":"DEBUG"}\'', m: ['you', '/loggers', 'effective at once'] },
    { tag: 'SOLUTION', n: 'Securing', h: 'A heap dump contains all the passwords',
      p: ['`include=*` on an application reachable from the internet has been the cause of real data leaks: `/heapdump` supplies the complete memory, with session tokens, keys and customer data; `/env` the configuration. Boot hides values with `******` by default, but this does not help against the heap dump.',
        'Three layers. **1. Expose little**: name the endpoints individually. **2. A port of its own**: `management.server.port=9090`, which is not published outside the cluster; on the main port `/actuator` is then 404. **3. Authorization**: with Spring Security everything except health requires a login; give the endpoints a filter chain of their own with `EndpointRequest.toAnyEndpoint()` and the role `OPS`.'],
      c: ['warn', 'Never include=* on a port that is reachable from outside.'], bad: ['act'], o: { mem: { c: ['1. expose little', '2. own port', '3. role OPS'], hl: [0, 1, 2] } }, note: 'management.server.port=9090', m: ['attackers', '/heapdump', 'tokens and data'] },
    { tag: 'CODE', n: 'Rebuilt', h: 'Groups and the worst state',
      p: ['The third program needs no library: checks as `Supplier<Status>`, groups as lists of names, the worst state through the order of the enum, and the translation into 200 or 503. Look at the four lines of output: a broken mail server does not concern either probe, a broken database only readiness, and only the application’s own state leads to a restart.',
        'This small table is worth drawing for every service: rows are the dependencies, columns the groups. Then discuss it with the team: can we still do something meaningful without the mail server? Without the search? Without the database? The answers are the configuration.'],
      c: ['tip', 'Draw the table “what is broken × which probe reacts” for your service.'], on: ['act'], o: { mem: { c: ['mail: none', 'db: readiness', 'app: both'], hl: [1, 2] } }, note: 'stream().min(Comparator.naturalOrder())   // DOWN < OUT_OF_SERVICE < UP', m: ['each probe', 'group', 'worst of its members'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about Actuator',
      p: ['“Liveness against readiness?” The example with the database, and why a restart does not help. “How do you get a metric for orders per minute?” Counter plus `rate()` in Prometheus, not your own calculation. “`@Timed` or `Timer`?” The annotation needs an aspect and only acts on calls through the proxy. **Observation** (`@Observed`) supplies metric and trace together, since Boot 3.',
        '“How do you secure Actuator?” The three layers. “Where would you look if the service is slow?” p99 of the requests, then saturation: are threads or connections exhausted (`hikaricp.connections.pending`)? Then the trace of a slow request. Answer in this order, from the symptom to the cause.'],
      c: ['key', 'Symptom (latency, errors) → saturation → trace → log.'], on: ['k8s', 'prom', 'act'], o: { mem: { c: ['p99', 'pool pending', 'trace', 'log'], hl: [0, 1] } }, note: 'hikaricp.connections.pending > 0   → pool exhausted', m: ['interviewer', 'orderly search', 'cause'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Health answers the platform, metrics answer the monitoring, the rest answers you. Liveness never looks outside; readiness only at what is indispensable; indicators are quick and catch their exceptions.',
        'Metrics have few tags with few values, and durations as histograms. Expose only what is used, on a separate port, with a role. Then Actuator is the first thing you open in an incident, and not the cause of one.'],
      c: ['key', 'Look inside, but do not let everybody look in.'], on: ['k8s', 'prom', 'act', 'app'], o: { mem: { c: ['liveness', 'readiness', 'metrics', 'own port'], hl: [0, 1, 2, 3] } }, note: 'include=health,info,prometheus   ·   management.server.port=9090', m: ['3 audiences', 'few endpoints', 'protected'],
      table: [['Question', 'Place'], ['restart?', '/health/liveness'], ['traffic?', '/health/readiness'], ['which version?', '/info'], ['which value wins?', '/env/<key>'], ['why is the bean missing?', '/conditions'], ['how many, how long?', '/prometheus'], ['more detail in the log', 'POST /loggers/<name>']] },
  ],
  code: { title: 'JAVA', name: 'ShopApplication.java', lib: 'Spring Boot 4.2 Actuator (spring-boot-starter-webmvc, -actuator)', src: `package shop;

import io.micrometer.core.instrument.*;
import java.net.URI;
import java.net.http.*;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.health.contributor.*;
import org.springframework.stereotype.Component;

@Component("bank") class BankHealth implements HealthIndicator {
  final AtomicBoolean reachable = new AtomicBoolean(true);
  public Health health() {
    return reachable.get() ? Health.up().withDetail("latencyMs", 12).build() : Health.down().withDetail("error", "timeout after 2 s").build();
  }
}

@Component class Orders {
  private final Counter card, paypal;
  Orders(MeterRegistry registry) {
    card = registry.counter("shop.orders", "payment", "card");               // one meter per tag value
    paypal = registry.counter("shop.orders", "payment", "paypal");
  }
  void place(boolean byCard) { (byCard ? card : paypal).increment(); }
}

@SpringBootApplication
public class ShopApplication {
  static String port;
  public static void main(String[] args) throws Exception {
    var app = new SpringApplication(ShopApplication.class);
    app.setDefaultProperties(Map.of("server.port", "0",
        "management.endpoints.web.exposure.include", "health,info,metrics",
        "management.endpoint.health.group.readiness.include", "readinessState,bank",
        "management.endpoint.health.group.readiness.show-details", "always",
        "management.info.env.enabled", "true", "info.team", "checkout"));
    var context = app.run();
    port = context.getEnvironment().getProperty("local.server.port");
    var orders = context.getBean(Orders.class);
    orders.place(true); orders.place(true); orders.place(false);

    get("/actuator/info");
    get("/actuator/health/readiness");
    context.getBean(BankHealth.class).reachable.set(false);
    get("/actuator/health/readiness");
    get("/actuator/health/liveness");                                        // the bank is none of its business
    get("/actuator/metrics/shop.orders?tag=payment:card");
    get("/actuator/env");                                                    // not exposed
    context.close();
  }
  static void get(String path) throws Exception {
    var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build();
    var r = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
    System.out.println(path.replace("/actuator", "") + " -> " + r.statusCode() + (r.statusCode() == 404 ? "" : " " + r.body()));
  }
}`, out: `/info -> 200 {"team":"checkout"}
/health/readiness -> 200 {"components":{"bank":{"details":{"latencyMs":12},"status":"UP"},"readinessState":{"status":"UP"}},"status":"UP"}
/health/readiness -> 503 {"components":{"bank":{"details":{"error":"timeout after 2 s"},"status":"DOWN"},"readinessState":{"status":"UP"}},"status":"DOWN"}
/health/liveness -> 200 {"status":"UP"}
/metrics/shop.orders?tag=payment:card -> 200 {"availableTags":[],"measurements":[{"statistic":"COUNT","value":2.0}],"name":"shop.orders"}
/env -> 404` },
  codes: [
    { title: 'JAVA', name: 'Features.java', lib: 'Spring Boot 4.2 Actuator', note: 'An endpoint of your own, and the global limit to read access.', src: `package shop;

import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.actuate.endpoint.annotation.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Component;

@Component
@Endpoint(id = "features")                                                   // → /actuator/features
class FeaturesEndpoint {
  private final Map<String, Boolean> features = new ConcurrentHashMap<>(new TreeMap<>(Map.of("new-checkout", false)));
  @ReadOperation Map<String, Boolean> all() { return features; }                                              // GET
  @WriteOperation void set(@Selector String name, boolean enabled) { features.put(name, enabled); }           // POST
}

@SpringBootApplication
public class Features {
  public static void main(String[] args) throws Exception {
    for (String access : new String[]{"unrestricted", "read-only"}) {
      var context = SpringApplication.run(Features.class, "--server.port=0", "--management.endpoints.web.exposure.include=features",
          "--management.endpoints.access.max-permitted=" + access);
      String url = "http://localhost:" + context.getEnvironment().getProperty("local.server.port") + "/actuator/features";
      var client = HttpClient.newHttpClient();
      var post = HttpRequest.newBuilder(URI.create(url + "/new-checkout")).header("Content-Type", "application/json")
          .POST(HttpRequest.BodyPublishers.ofString("{\\"enabled\\": true}")).build();
      System.out.println(access + ": POST -> " + client.send(post, HttpResponse.BodyHandlers.ofString()).statusCode());
      System.out.println(access + ": GET  -> " + client.send(HttpRequest.newBuilder(URI.create(url)).build(), HttpResponse.BodyHandlers.ofString()).body());
      context.close();
    }
  }
}`, out: `unrestricted: POST -> 204
unrestricted: GET  -> {"new-checkout":true}
read-only: POST -> 404
read-only: GET  -> {"new-checkout":false}` },
    { title: 'JAVA', name: 'Probes.java', note: 'Groups, the worst state and the status code in plain Java.', src: `import java.util.*;
import java.util.function.Supplier;

/** Health aggregation and the two probes of Kubernetes, without any library. */
public class Probes {
  enum Status { DOWN, OUT_OF_SERVICE, UP, UNKNOWN }                  // worst first, as in Spring Boot

  static Status worst(Collection<Status> all) { return all.stream().min(Comparator.naturalOrder()).orElse(Status.UNKNOWN); }
  static int http(Status s) { return s == Status.DOWN || s == Status.OUT_OF_SERVICE ? 503 : 200; }

  public static void main(String[] args) {
    Map<String, Supplier<Status>> checks = new TreeMap<>();
    Set<String> broken = new HashSet<>();
    for (String name : List.of("app", "db", "mail")) checks.put(name, () -> broken.contains(name) ? Status.DOWN : Status.UP);

    Map<String, List<String>> groups = new LinkedHashMap<>();
    groups.put("liveness", List.of("app"));                          // restart if this fails
    groups.put("readiness", List.of("app", "db"));                   // take out of the load balancer
    groups.put("everything", List.of("app", "db", "mail"));          // for people and dashboards

    for (String failure : List.of("nothing", "mail", "db", "app")) {
      broken.clear(); broken.add(failure);
      StringBuilder line = new StringBuilder(String.format("%-8s broken:", failure));
      groups.forEach((group, members) -> line.append("  ").append(group).append(' ')
          .append(http(worst(members.stream().map(m -> checks.get(m).get()).toList()))));
      System.out.println(line);
    }
  }
}`, out: `nothing  broken:  liveness 200  readiness 200  everything 200
mail     broken:  liveness 200  readiness 200  everything 503
db       broken:  liveness 200  readiness 503  everything 503
app      broken:  liveness 503  readiness 503  everything 503` },
    { title: 'YAML', name: 'application.yaml', src: `management:
  server.port: 9090                          # not published outside
  endpoints:
    web.exposure.include: health, info, prometheus, loggers
    access.max-permitted: unrestricted       # read-only where nobody may change anything
  endpoint:
    health:
      show-details: when-authorized
      group.readiness.include: readinessState, db
  metrics:
    tags: { application: shop }              # on every metric
    distribution.percentiles-histogram.http.server.requests: true
---
# deployment.yaml (extract)
livenessProbe:
  httpGet: { path: /actuator/health/liveness, port: 9090 }
  periodSeconds: 10
  failureThreshold: 3
readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 9090 }
  periodSeconds: 5
startupProbe:                                # gives slow starters time
  httpGet: { path: /actuator/health/liveness, port: 9090 }
  failureThreshold: 30
  periodSeconds: 2` },
  ],
  quiz: [
    ['Which endpoint is exposed over HTTP by default?', ['health', 'env', 'All of them', 'None'], 0, 'Everything else has to be named in exposure.include.'],
    ['What belongs in the liveness probe?', ['The database', 'All dependencies', 'Only the internal state of the application', 'The mail server'], 2, 'A restart does not repair a database.'],
    ['Why is `userId` a bad tag?', ['It is a string', 'Each value creates a new time series', 'Tags are not allowed', 'It slows the request by seconds'], 1, 'Memory explodes in application and monitoring.'],
  ],
  cheat: ['Default: only health; heapdump and shutdown have access none.', 'Worst state counts; DOWN → 503.', 'Liveness: internal only. Readiness: indispensable things.', 'Extend AbstractHealthIndicator; be quick.', 'Counter, Timer, Gauge; tags from small sets.', 'Percentiles from histograms, not averages.', 'POST /loggers/<name> changes levels at run time.', 'Own port + few endpoints + role.'],
}),

'boot-migration': lesson({
  min: 23,
  learn: ['Plan the way from Boot 2 to 4 in small steps', 'Carry out javax → jakarta without breaking the JDK packages', 'Name the changes of Boot 4: modules, starters, Jackson 3, null-safety', 'Find behaviour that changes without a compile error', 'Use OpenRewrite and the properties migrator', 'Develop with Docker Compose and Testcontainers support'],
  met: ['Step', 'Breaks', 'Tool'],
  boxes: [['b2', 'Boot 2.7', 'lock', 'javax, Java 8+'], ['b3', 'Boot 3.5', 'gear', 'jakarta, Java 17+'], ['b4', 'Boot 4.x', 'sparkle', 'modules, Jackson 3'], ['test', 'Tests', 'check', 'your safety net']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CHANGES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The service from 2021 has to be updated',
      p: ['Boot 2.7, Java 11, 120 000 lines. Free support ended in 2023; the last security reports on Tomcat and Spring are no longer fixed for this version. The boss asks: “How long will it take, and what can go wrong?” Nearly every company with Java has this question on its desk, so it is asked in interviews too, often as “Tell me about a migration”.',
        'The good news: a large part is mechanical, and tools do it. The bad news: the dangerous part is not what no longer compiles. It is what compiles, starts and behaves **differently**: a date in another format, a path with a slash at the end, an integer that may no longer be missing. This lesson sorts both.'],
      c: ['key', 'Compile errors are harmless. Changed behaviour is the risk.'], bad: ['b2'], on: ['b4'], f: [['b2', 'b3', 'good', 'jakarta'], ['b3', 'b4', 'good', 'modules']], o: { mem: { c: ['does not compile', 'does not start', 'behaves differently'], hl: [2] } }, note: '2.7 → 3.5 → 4.x, never in one leap', m: ['plan', 'everything a bit', 'tests first'] },
    { tag: 'THEORY', n: 'Versions', h: 'Support decides, not curiosity',
      p: ['Boot publishes a minor version every six months, in May and November, and each is supported free of charge for about **13 months**; the last minor of a major line gets longer. Boot 3 (November 2022) required Java 17 and Jakarta EE 9; Boot 4 (November 2025) builds on Spring Framework 7 and Jakarta EE 11, still with Java 17 as a minimum.',
        'The practical conclusion is dull and important: update **often and in small steps**. From 4.1 to 4.2 takes an hour, from 2.4 to 4.2 a quarter. Each minor version marks things as deprecated that disappear in the next but one. If the build shows no deprecation warnings, the next step is usually just a number.'],
      c: ['tip', 'Make minor updates a routine: twice a year, one hour each.'], on: ['b3', 'b4'], o: { mem: { c: ['2.7: 2022', '3.0: Nov 2022', '3.5: May 2025', '4.0: Nov 2025', '4.2: Nov 2026'], hl: [4] } }, note: 'endoflife.date/spring-boot', m: ['twice a year', 'little', 'deprecations'],
      table: [['', 'Boot 2.7', 'Boot 3.5', 'Boot 4.2'], ['Java at least', '8', '17', '17'], ['Framework', '5.3', '6.2', '7.1'], ['Namespace', 'javax', 'jakarta (EE 10)', 'jakarta (EE 11)'], ['Servlet', '4.0', '6.0', '6.1'], ['Jackson', '2', '2', '3'], ['Hibernate', '5.6', '6.6', '7.4'], ['Security', '5.7', '6.5', '7.2']] },
    { tag: 'CONCEPT', n: 'The route', h: 'Five stops, each one deployable',
      p: ['**1.** On 2.7: Java 17, remove deprecated calls, increase test coverage at the edges (HTTP, JSON, database). **2.** To the last 2.7.x, then to **3.0**: the jakarta leap. **3.** Through the 3.x line to **3.5**, removing deprecations again. **4.** To **4.0**: modules, starters, Jackson 3. **5.** To the current 4.x. Each stop goes to production before the next begins.',
        'Why not directly? With a leap over two major versions you see a thousand errors at the same time and do not know which belongs to which change. And the release notes always describe only one step. A long-lived migration branch, on which others go on working in the old version, is the second classic mistake: small steps on main are better.'],
      c: ['key', 'After every stop: green tests, production, next step.'], on: ['b2', 'b3', 'b4', 'test'], f: [['b2', 'b3', 'good', '1–3'], ['b3', 'b4', 'good', '4–5']], o: { mem: { c: ['2.7 + Java 17', '3.0', '3.5', '4.0', '4.2'], hl: [2] } }, note: 'git log: five small releases instead of one big bang', m: ['5 stops', 'one thing each', 'CI'] },
    { tag: 'CONCEPT', n: 'jakarta', h: 'javax.persistence → jakarta.persistence, but javax.sql stays', v: 'Boot 3.0',
      p: ['Oracle handed Java EE over to the Eclipse Foundation, but not the name `javax`. So since Jakarta EE 9 the packages are called `jakarta.*`. In the code this means: change imports for `persistence`, `servlet`, `validation`, `annotation`, `transaction`, `jms`, `mail`. The types are the same, only the names are different.',
        'Not everything that begins with `javax` is Java EE: `javax.sql.DataSource`, `javax.crypto`, `javax.net.ssl`, `javax.naming` belong to the **JDK** and stay. A blind search and replace breaks them. Harder are the **libraries**: each one that works with servlets or JPA needs a jakarta version. An old library with `javax.servlet.Filter` compiles, but fails at start with `ClassNotFoundException`, or is not called at all.'],
      c: ['warn', 'javax.sql, javax.crypto, javax.net stay: they belong to the JDK.'], on: ['b3'], bad: ['b2'], o: { mem: { c: ['javax.persistence → jakarta', 'javax.servlet → jakarta', 'javax.sql = javax.sql'], hl: [2] } }, note: 'import jakarta.persistence.Entity;   import javax.sql.DataSource;', m: ['2.7 → 3.0', 'each import', 'OpenRewrite'] },
    { tag: 'PROBLEM', n: 'Boot 3, silent', h: 'What compiles in Boot 3 and is different',
      p: ['**Trailing slash**: `/orders/` no longer matches `@GetMapping("/orders")`, and clients get 404. **Hibernate 6**: other SQL, other sequence names for `GenerationType.AUTO`, stricter HQL. **Parameter names**: `@RequestParam String name` without a value needs `-parameters` (the Boot plugin sets it; your own build perhaps not). **Security 6**: `authorizeRequests` disappeared, and `authorizeHttpRequests` also checks forwards and error pages.',
        'And properties: `spring.redis.*` became `spring.data.redis.*`, and the old one is simply **ignored**. The application starts, and connects to `localhost`. Against this there is `spring-boot-properties-migrator`: as a run-time dependency it reports every renamed key at start and maps it temporarily. Remove it when you are finished.'],
      c: ['warn', 'Renamed properties are ignored without an error. Use the properties migrator.'], bad: ['b3'], o: { mem: { c: ['/orders/ → 404', 'spring.redis.* ignored', 'other SQL'], hl: [1] } }, note: '<artifactId>spring-boot-properties-migrator</artifactId> <scope>runtime</scope>', m: ['3.0', 'behaviour', 'migrator, tests'] },
    { tag: 'CONCEPT', n: 'Boot 4: build', h: 'Modules and new starter names', v: 'Boot 4.0',
      p: ['`starter-web` → **`starter-webmvc`**, `starter-aop` → `starter-aspectj`, `starter-oauth2-client` → `starter-security-oauth2-client`. The old names still work but are deprecated. More important: every technology has its own module, so a bare `flyway-core` or `liquibase-core` no longer triggers anything; you need `starter-flyway`. The tests have partners of their own: `starter-webmvc-test`, `starter-data-jpa-test`.',
        'Package names of Boot classes changed accordingly; for your own auto-configurations with `after = …` the compiler complains. For a quick first start take `spring-boot-starter-classic` and `starter-test-classic`: they bring all modules, as before. Then replace them step by step. Undertow is gone: change to Tomcat or Jetty. Maven and Gradle need current versions (Gradle 8.14 or 9).'],
      c: ['tip', 'starter-classic gets you started, the single starters are the goal.'], on: ['b4'], o: { mem: { c: ['webmvc', 'aspectj', 'flyway', '*-test', 'classic (temporary)'], hl: [2, 4] } }, note: 'flyway-core → spring-boot-starter-flyway   // otherwise no migration runs', m: ['3.5 → 4.0', 'the build', 'classic starters'] },
    { tag: 'CONCEPT', n: 'Jackson 3', h: 'tools.jackson and an immutable JsonMapper', v: 'Boot 4.0',
      p: ['Jackson 3 lives in new packages: `com.fasterxml.jackson.databind` → `tools.jackson.databind`. Only the **annotations** remain where they were (`com.fasterxml.jackson.annotation.JsonProperty`), so your DTOs do not change. Instead of `new ObjectMapper().configure(…)` you build with `JsonMapper.builder()…build()`; the finished object is immutable. Exceptions are **unchecked** (`JacksonException`), so `try/catch` blocks disappear; but beware of a `catch (IOException e)` that no longer catches anything.',
        '`java.time` and `Optional` are built in, without extra modules. In Boot: `Jackson2ObjectMapperBuilderCustomizer` → `JsonMapperBuilderCustomizer`, `@JsonComponent` → `@JacksonComponent`. Jackson 2 may stay on the class path beside it, because other libraries need it; the packages do not conflict.'],
      c: ['key', 'databind and core move, annotations stay.'], on: ['b4'], o: { mem: { c: ['tools.jackson.databind', 'com.fasterxml.jackson.annotation', 'JsonMapper.builder()'], hl: [0, 1] } }, note: 'JsonMapper.builder().enable(DeserializationFeature.…).build()', m: ['4.0', 'imports, customizers', 'compiler'] },
    { tag: 'CODE', n: 'Jackson, silent', h: 'The same objects, other JSON',
      p: ['The first program builds one mapper with the defaults of version 2 and one with those of version 3. The differences: properties of classes are sorted **alphabetically**; enums are written with **toString()** and not with their name; times appear as ISO text and not as a number; unknown fields are ignored; a **missing `int`** in a record is an error instead of 0; and rubbish after the JSON is noticed.',
        'Boot had already changed some of these defaults itself before (ISO dates, unknown fields), so for a Boot application above all these are new: enum texts, strict primitives, order. Each one can break a client or a stored document. If you need time: `spring.jackson.use-jackson2-defaults=true` brings the old behaviour back. And write tests that compare the JSON as **text**.'],
      c: ['warn', 'An enum with its own toString() suddenly has another name in JSON.'], bad: ['b4'], on: ['test'], o: { mem: { c: ['"OPEN" → "still open"', '0.0 → "1970-…Z"', 'int missing → error'], hl: [0, 2] } }, note: 'spring.jackson.use-jackson2-defaults=true   // a bridge, not a goal', m: ['4.0', 'the interface', 'JSON text tests'] },
    { tag: 'CONCEPT', n: 'Null-safety', h: 'JSpecify: null becomes part of the type', v: 'Framework 7',
      p: ['Spring 7 marks its whole API with **JSpecify**: `@NullMarked` on the package means “nothing here is null unless it says so”, and `@Nullable` marks the exceptions. IntelliJ reads it directly; with **NullAway** in the build the compiler reports every place at which a possible null is used without a check. Kotlin sees real nullable types, which may produce new compile errors there.',
        'For your migration: `org.springframework.lang.Nullable` is deprecated, take `org.jspecify.annotations.Nullable`. It is a *type* annotation and therefore stands directly before the type: `public @Nullable Order find(…)`, for arrays `@Nullable String[]` (elements) against `String @Nullable []` (array). Introduce it in your own code package by package, via `package-info.java`; it costs nothing at run time.'],
      c: ['tip', '@NullMarked on the package, @Nullable where null is really possible.'], on: ['b4'], o: { mem: { c: ['@NullMarked package', 'Order find() → never null', '@Nullable Order find()'], hl: [2] } }, note: '@NullMarked package com.acme.shop;   // package-info.java', m: ['4.0', 'Kotlin, warnings', 'NullAway'] },
    { tag: 'CONCEPT', n: 'Tests', h: 'MockBean is gone, and MockMvc has to be ordered', v: 'Boot 4.0',
      p: ['`@MockBean` and `@SpyBean` were removed; their successors `@MockitoBean` and `@MockitoSpyBean` belong to the Spring Framework (since 6.2, so you can change **before** the leap). `@SpringBootTest` no longer supplies MockMvc by itself: add `@AutoConfigureMockMvc`. `TestRestTemplate` is deprecated since 4.2; the new client is `RestTestClient`, with one interface for MockMvc and for a real server.',
        '`RestTemplate` itself is deprecated too with Framework 7.1; use `RestClient`, a conversion that is worth doing calmly beforehand. `@WithMockUser` needs `starter-security-test`. JUnit 6 is the platform, JUnit 4 support is deprecated. In many projects the test code causes more work than the production code, so plan for it.'],
      c: ['tip', 'Change @MockBean → @MockitoBean while still on Boot 3.4 or 3.5.'], on: ['test', 'b4'], o: { mem: { c: ['@MockBean → @MockitoBean', '+ @AutoConfigureMockMvc', 'RestTemplate → RestClient'], hl: [0] } }, note: '@MockitoBean PaymentClient payment;', m: ['4.0', 'the tests', 'beforehand on 3.5'] },
    { tag: 'SOLUTION', n: 'OpenRewrite', h: 'Let the machine do the mechanical part',
      p: ['**OpenRewrite** reads the code as a syntax tree with types and applies recipes: `UpgradeSpringBoot_4_0` contains jakarta, starter names, properties in YAML, test annotations, and Java versions, hundreds of small rules. It changes files, you read the diff, the tests decide. Formatting stays. Because it knows types, it also distinguishes `javax.sql` from `javax.persistence`.',
        'The second program shows the idea with text: a list of packages that moved, and everything else remains. Text replacement is sufficient for a demonstration, but in a real project it fails with fully qualified names in strings, wildcard imports and reflection. Boot’s configuration with `"javax.persistence.jdbc.url"` in a string is a place that also tools sometimes miss: search for `javax.` at the end.'],
      c: ['key', 'A recipe per step, a commit per recipe, then read and test.'], on: ['b2', 'b3', 'b4'], o: { mem: { c: ['recipe', 'diff', 'tests', 'commit'], hl: [1, 2] } }, note: './mvnw org.openrewrite.maven:rewrite-maven-plugin:run -Drewrite.activeRecipes=…UpgradeSpringBoot_4_0', m: ['each', '80% mechanical', 'OpenRewrite'] },
    { tag: 'CONCEPT', n: 'Dev services', h: 'The database starts together with the application', v: 'Boot 3.1',
      p: ['A benefit you get on the way. With **`spring-boot-docker-compose`** in the build Boot finds `compose.yaml`, starts the containers at the start of the application and stops them afterwards. The connection data do **not** have to be configured: from the image `postgres` with its variables Boot derives URL, user and password (`ServiceConnection`). In the finished jar the module is missing, so production is not affected.',
        'In tests the same works with **Testcontainers**: a `@Bean @ServiceConnection PostgreSQLContainer` in a `@TestConfiguration`, and the test runs against a real database instead of H2 with its own dialect. With `./mvnw spring-boot:test-run` you can even start the application with these containers. For a migration this is gold: differences of Hibernate only show with the real database.'],
      c: ['tip', '@ServiceConnection replaces @DynamicPropertySource in most cases.'], on: ['test', 'b3'], o: { mem: { c: ['compose.yaml', 'postgres:17', '→ DataSource configured'], hl: [2] } }, note: '@Bean @ServiceConnection PostgreSQLContainer postgres() { return new PostgreSQLContainer("postgres:17"); }', m: ['3.1', 'nothing', 'real database in the test'], hub: [['docker', 'compose-dev']] },
    { tag: 'CASE', n: 'Going live', h: 'Old and new side by side',
      p: ['During the rollout both versions run at the same time, on the same database, with the same session store. So check: can the old version read what the new one writes? Java-serialized sessions or caches in Redis no longer fit after a change of Security or of a class (`InvalidClassException`); empty the cache, use another key prefix, or log users in again on purpose.',
        'Compare before switching: record real requests and play them against both versions, and compare status and JSON. Then a canary: 5% of the traffic, with error rate and p99 observed next to the old version. And a way back that has been **tried**. A migration that leaves the database untouched can be reversed at any time; one that changes the schema simultaneously cannot. Keep the two apart.'],
      c: ['warn', 'Never put the framework update and a schema change into the same release.'], on: ['b3', 'b4', 'test'], o: { mem: { c: ['sessions', 'caches', 'messages', 'JSON'], hl: [0, 1] } }, note: 'cache key prefix v4:   ·   canary 5 % → 50 % → 100 %', m: ['rollout', 'shared state', 'canary, way back'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Small steps: last 2.7, 3.0, 3.5, 4.0, current. In each step: remove deprecations beforehand, run the recipe, read the diff, test the edges, go live. Compile errors are the pleasant part.',
        'In an interview, tell it as a story with a risk and a measure: “The biggest danger was the JSON. We recorded requests and compared the answers of both versions, and found that an enum had been renamed.” This shows more experience than listing the new features.'],
      c: ['key', 'Update often, then it is never a project.'], on: ['b2', 'b3', 'b4', 'test'], o: { mem: { c: ['jakarta', 'properties', 'modules', 'Jackson 3', 'tests'], hl: [0, 2, 3] } }, note: 'deprecations → recipe → diff → edge tests → canary', m: ['always the same', 'the edges', '5 tools'],
      table: [['Change', 'How it shows'], ['javax → jakarta', 'compile error, old libraries at start'], ['renamed properties', 'silently ignored → migrator'], ['missing module (Boot 4)', 'silently nothing → starter'], ['Jackson 3 defaults', 'other JSON → text tests'], ['trailing slash', '404 for some clients'], ['@MockBean', 'compile error in tests'], ['serialized sessions', 'errors only in the rollout']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Jackson 3.1 (Spring Boot 4.2)', note: 'The defaults of Jackson 2 and 3 side by side.', src: `import java.time.*;
import java.util.concurrent.Callable;
import tools.jackson.databind.json.JsonMapper;

public class Main {
  enum State { OPEN; @Override public String toString() { return "still open"; } }
  public static class Bean { public String name = "Ada"; public int age = 36; public State state = State.OPEN; }
  record Item(String name, int count) {}

  public static void main(String[] args) {
    JsonMapper three = JsonMapper.builder().build();
    JsonMapper two = JsonMapper.builderWithJackson2Defaults().build();
    compare("order, enum    ", () -> two.writeValueAsString(new Bean()), () -> three.writeValueAsString(new Bean()));
    compare("time           ", () -> two.writeValueAsString(Instant.EPOCH), () -> three.writeValueAsString(Instant.EPOCH));
    compare("unknown field  ", () -> two.readValue("{\\"count\\":1,\\"x\\":1}", Item.class), () -> three.readValue("{\\"count\\":1,\\"x\\":1}", Item.class));
    compare("missing int    ", () -> two.readValue("{\\"name\\":\\"a\\"}", Item.class), () -> three.readValue("{\\"name\\":\\"a\\"}", Item.class));
    compare("text afterwards", () -> two.readValue("{\\"count\\":1} oops", Item.class), () -> three.readValue("{\\"count\\":1} oops", Item.class));
  }
  static void compare(String what, Callable<?> old, Callable<?> now) { System.out.println(what + " | 2: " + run(old) + " | 3: " + run(now)); }
  static String run(Callable<?> c) { try { return c.call().toString(); } catch (Exception e) { return e.getClass().getSimpleName(); } }
}`, out: `order, enum     | 2: {"name":"Ada","age":36,"state":"OPEN"} | 3: {"age":36,"name":"Ada","state":"still open"}
time            | 2: 0.0 | 3: "1970-01-01T00:00:00Z"
unknown field   | 2: UnrecognizedPropertyException | 3: Item[name=null, count=1]
missing int     | 2: Item[name=a, count=0] | 3: MismatchedInputException
text afterwards | 2: Item[name=null, count=1] | 3: StreamReadException` },
  codes: [
    { title: 'JAVA', name: 'Migrate.java', note: 'The mechanical part in small: what moves and what stays.', src: `import java.util.*;
import java.util.regex.*;

/** The mechanical part of a Boot 2 → 4 migration: what a recipe of OpenRewrite does, in small. */
public class Migrate {
  // Only these packages moved to jakarta. javax.sql, javax.crypto, javax.net … belong to the JDK and stay!
  static final List<String> MOVED = List.of("persistence", "servlet", "validation", "annotation.PostConstruct", "annotation.PreDestroy",
      "transaction.Transactional", "ws.rs", "jms", "mail", "inject");
  static final Map<String, String> OTHER = new LinkedHashMap<>();
  static {
    OTHER.put("org.springframework.boot.test.mock.mockito.MockBean", "org.springframework.test.context.bean.override.mockito.MockitoBean");
    OTHER.put("@MockBean", "@MockitoBean");
    OTHER.put("com.fasterxml.jackson.databind", "tools.jackson.databind");      // but: com.fasterxml.jackson.annotation stays
    OTHER.put("org.springframework.lang.Nullable", "org.jspecify.annotations.Nullable");
    OTHER.put("<artifactId>spring-boot-starter-web</artifactId>", "<artifactId>spring-boot-starter-webmvc</artifactId>");
    OTHER.put("<artifactId>spring-boot-starter-aop</artifactId>", "<artifactId>spring-boot-starter-aspectj</artifactId>");
  }
  static String migrate(String line) {
    for (String p : MOVED) line = line.replace("javax." + p, "jakarta." + p);
    for (var e : OTHER.entrySet()) line = line.replace(e.getKey(), e.getValue());
    return line;
  }
  public static void main(String[] args) {
    String old = """
        import javax.persistence.Entity;
        import javax.sql.DataSource;
        import javax.servlet.http.HttpServletRequest;
        import javax.crypto.Cipher;
        import com.fasterxml.jackson.annotation.JsonProperty;
        import com.fasterxml.jackson.databind.JsonNode;
        import org.springframework.lang.Nullable;
        <artifactId>spring-boot-starter-web</artifactId>""";
    for (String line : old.split("\\n")) {
      String now = migrate(line);
      System.out.println((now.equals(line) ? "  stays   " : "  changed ") + now);
    }
  }
}`, out: `  changed import jakarta.persistence.Entity;
  stays   import javax.sql.DataSource;
  changed import jakarta.servlet.http.HttpServletRequest;
  stays   import javax.crypto.Cipher;
  stays   import com.fasterxml.jackson.annotation.JsonProperty;
  changed import tools.jackson.databind.JsonNode;
  changed import org.jspecify.annotations.Nullable;
  changed <artifactId>spring-boot-starter-webmvc</artifactId>` },
    { title: 'JAVA', name: 'Jackson3.java', lib: 'Jackson 3.1 (Spring Boot 4.2)', note: 'Using the new API: builder, java.time, unchecked exceptions.', src: `import java.time.*;
import java.util.*;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.*;
import tools.jackson.databind.cfg.*;
import tools.jackson.databind.json.JsonMapper;

public class Main {
  record Order(String id, LocalDate day, Duration took, Optional<String> note) {}

  public static void main(String[] args) {
    JsonMapper mapper = JsonMapper.builder().build();                    // no new ObjectMapper() + configure(…)
    Order order = new Order("A-1", LocalDate.of(2026, 12, 19), Duration.ofSeconds(90), Optional.empty());
    String json = mapper.writeValueAsString(order);                      // no checked exception, java.time built in
    System.out.println(json);
    System.out.println(mapper.readValue(json, Order.class).equals(order));
    System.out.println(mapper.readValue("{\\"id\\": \\"B\\", \\"unknown\\": 1}", Order.class));

    JsonMapper strict = mapper.rebuild().enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();   // a new mapper
    try { strict.readValue("{\\"id\\": \\"B\\", \\"unknown\\": 1}", Order.class); }
    catch (JacksonException e) { System.out.println(e.getClass().getSimpleName() + ", unchecked: " + (RuntimeException.class.isInstance(e))); }

    JsonMapper like2 = JsonMapper.builderWithJackson2Defaults().build();
    System.out.println(like2.writeValueAsString(order));
  }
}`, out: `{"id":"A-1","day":"2026-12-19","took":"PT1M30S","note":null}
true
Order[id=B, day=null, took=null, note=Optional.empty]
UnrecognizedPropertyException, unchecked: true
{"id":"A-1","day":[2026,12,19],"took":90.000000000,"note":null}` },
    { title: 'YAML', name: 'compose.yaml', src: `# found by spring-boot-docker-compose at the start of the application
services:
  postgres:
    image: postgres:17
    environment: { POSTGRES_DB: shop, POSTGRES_USER: shop, POSTGRES_PASSWORD: local }
    ports: ["5432"]                 # any free port: Boot asks Docker which one
  redis:
    image: redis:8
    ports: ["6379"]` },
    { title: 'SHELL', name: 'migration', src: `# 1. on the old version: what is deprecated?
./mvnw clean verify -Dmaven.compiler.showDeprecation=true
# 2. let a recipe do the mechanical part, then read the diff
./mvnw org.openrewrite.maven:rewrite-maven-plugin:run \\
  -Drewrite.recipeArtifactCoordinates=org.openrewrite.recipe:rewrite-spring:LATEST \\
  -Drewrite.activeRecipes=org.openrewrite.java.spring.boot4.UpgradeSpringBoot_4_0
git diff --stat
# 3. what is left over?
grep -rn "javax\\.\\(persistence\\|servlet\\|validation\\)" src
# 4. renamed properties are reported at start by spring-boot-properties-migrator
./mvnw spring-boot:run 2>&1 | grep -A20 "properties-migrator"` },
  ],
  quiz: [
    ['Which import stays unchanged on the way to jakarta?', ['javax.persistence.Entity', 'javax.servlet.Filter', 'javax.validation.Valid', 'javax.sql.DataSource'], 3, 'It belongs to the JDK.'],
    ['Which package of Jackson did **not** move in version 3?', ['databind', 'annotation', 'core', 'dataformat'], 1, 'DTOs with @JsonProperty stay as they are.'],
    ['After the update to Boot 4 no Flyway migration runs, without an error. Why?', ['The module spring-boot-flyway (the starter) is missing', 'Flyway was removed', 'The database is full', 'Java is too old'], 0, 'The library alone triggers nothing any more.'],
  ],
  cheat: ['2.7 → 3.0 → 3.5 → 4.0 → current; each stop goes live.', 'javax EE → jakarta; javax.sql, crypto, net stay.', 'Renamed properties are ignored: properties migrator.', 'Boot 4: starter per technology, webmvc instead of web.', 'Jackson 3: tools.jackson, builder, unchecked, new defaults.', '@MockBean → @MockitoBean; @AutoConfigureMockMvc.', 'JSpecify: @NullMarked, @Nullable.', 'Compose and Testcontainers with @ServiceConnection.'],
}),
};
