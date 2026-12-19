export default {
'boot-basics': [
  ['m', 'What is the relation between Spring Boot and the Spring Framework?', ['Boot replaces the framework', 'Boot is a faster rewrite', 'Boot configures the framework with defaults and adds start-up, starters and operation', 'They are two names for the same thing'], 2, 'The container, MVC and transactions still come from the framework.'],
  ['m', 'What does a starter such as `spring-boot-starter-webmvc` contain?', ['A list of dependencies, no code', 'The DispatcherServlet', 'An installed Tomcat', 'Your main class'], 0, 'The behaviour comes from the auto-configurations in the modules it brings.'],
  ['m', 'Which three annotations make up `@SpringBootApplication`?', ['@Configuration, @EnableWebMvc, @Bean', '@SpringBootConfiguration, @EnableAutoConfiguration, @ComponentScan', '@Component, @Service, @Repository', '@Import, @Profile, @ComponentScan'], 1, 'Main configuration, automatic configuration, scan.'],
  ['m', 'A controller in `com.acme.web` is not found; the main class is `com.acme.app.ShopApplication`. Why?', ['Controllers must be in the same file', 'The controller needs @Bean', 'Boot only scans for services', 'The scan starts at com.acme.app and goes downwards only'], 3, 'Move the main class to com.acme.'],
  ['m', 'Why do managed dependencies have no version in the pom?', ['The BOM spring-boot-dependencies determines a tested version', 'Maven always takes the latest one', 'The version is in the starter’s name', 'It is found out at run time'], 0, 'One Boot version determines all the others.'],
  ['m', 'How do you patch Tomcat before the next Boot release?', ['By editing the jar', 'By setting the property `tomcat.version`', 'By adding a second Tomcat dependency', 'It is impossible'], 1, 'For a limited time only; remove it at the next update.'],
  ['m', 'Which server starts by default with `spring-boot-starter-webmvc`?', ['Jetty', 'Undertow', 'Tomcat', 'Netty'], 2, 'Through spring-boot-starter-tomcat.'],
  ['m', 'What happened to Undertow in Boot 4?', ['It became the default', 'It was renamed', 'It is only for WebFlux', 'Support was removed, since it does not support Servlet 6.1'], 3, 'Change to Tomcat or Jetty.'],
  ['m', 'What does `contextLoads()` test?', ['Nothing, it can be deleted', 'That the whole container can start', 'That the database is empty', 'That the port is 8080'], 1, 'Missing beans, wrong configuration and cycles fail here.'],
  ['m', 'Which effect does `server.port=0` have?', ['The server does not start', 'Port 8080', 'A free port is chosen', 'An exception'], 2, 'The actual one is in local.server.port.'],
  ['m', 'In Boot 4 you add only `flyway-core`. What happens?', ['No migration runs, since the Boot module for Flyway is missing', 'Everything as before', 'A compile error', 'Boot downloads the starter'], 0, 'Use spring-boot-starter-flyway.'],
  ['m', 'What does `spring-boot-starter-parent` add compared with the BOM?', ['Only the versions', 'An embedded database', 'Nothing', 'Plugin settings, encoding, `-parameters`, resource filtering'], 3, 'The BOM contains versions only.'],
  ['m', 'What is the naming rule for third-party starters?', ['spring-boot-starter-acme', 'acme-spring-boot-starter', 'starter-acme-boot', 'There is none'], 1, 'The prefix spring-boot- is reserved for the project itself.'],
  ['m', 'What happens if the main class has no `package` line?', ['Nothing special', 'A compile error', 'Spring scans all classes of all jars, with a warning, and usually fails', 'Only this class is found'], 2, 'The default package is above everything.'],
  ['m', 'Which is the minimum Java version of Spring Boot 4?', ['17', '8', '11', '25'], 0, 'As with Boot 3; 21 or 25 is recommended.'],
  ['m', 'Where does the JSON body of an unknown path come from?', ['Tomcat', 'The browser', 'Jackson', 'From BasicErrorController at /error'], 3, 'An auto-configured bean.'],
  ['m', 'How do you exchange Logback for Log4j 2?', ['With a property', 'Exclude starter-logging and add starter-log4j2', 'By deleting a jar', 'Impossible in Boot'], 1, 'Both at the same time lead to conflicts.'],
  ['m', 'Which command shows why a jar is in your application?', ['java -version', 'mvn clean', 'mvn dependency:tree', 'jar tf'], 2, 'Gradle: dependencies or dependencyInsight.'],
  ['m', 'What is the main advantage of the embedded server?', ['Application and server are one unit, the same on the laptop and in production', 'It needs no memory', 'It runs several applications', 'It needs no JVM'], 0, 'java -jar is enough.'],
  ['m', 'Which attribute switches one auto-configuration off?', ['disable', 'without', 'scanBasePackages', 'exclude'], 3, 'Or the property spring.autoconfigure.exclude.'],
  ['o', `import java.util.*;
public class Main {
  static Map<String, List<String>> needs = Map.of("web", List.of("json", "tomcat"), "json", List.of("core"), "tomcat", List.of("core"));
  static void collect(String s, Set<String> found) {
    if (found.add(s)) needs.getOrDefault(s, List.of()).forEach(n -> collect(n, found));
  }
  public static void main(String[] args) {
    Set<String> found = new LinkedHashSet<>();
    collect("web", found);
    System.out.println(found);
  }
}`, ['[web, json, tomcat, core]', '[web, json, core, tomcat]', '[web, json, core, tomcat, core]', '[core, json, tomcat, web]'], 1, 'Depth first; core is only added once.'],
  ['o', `Map<String, String> bom = new TreeMap<>(Map.of("jackson", "3.1.9", "tomcat", "11.0.30"));
Map<String, String> own = Map.of("tomcat", "11.0.31");
bom.putAll(own);
System.out.println(bom);`, ['{jackson=3.1.9, tomcat=11.0.30}', '{tomcat=11.0.31}', '{jackson=3.1.9, tomcat=11.0.31}', 'An exception: duplicate key'], 2, 'This is the effect of a version property: one entry is replaced.'],
  ['o', `package shop;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;
@Component class Till {}
@Configuration
public class Main {
  public static void main(String[] args) {
    var app = new SpringApplication(Main.class);
    app.setWebApplicationType(WebApplicationType.NONE);
    try (var c = app.run()) { System.out.println(c.containsBean("main") + " " + c.containsBean("till")); }
  }
}`, ['true true', 'false true', 'An exception', 'true false'], 3, 'Without @ComponentScan nobody searches for Till.', { lib: 'Spring Boot 4.2' }],
  ['o', `package shop;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.stereotype.Component;
@Component class Till {}
@SpringBootApplication
public class Main {
  public static void main(String[] args) {
    var app = new SpringApplication(Main.class);
    app.setWebApplicationType(WebApplicationType.NONE);
    try (var c = app.run()) { System.out.println(c.containsBean("till") + " " + c.containsBean("applicationTaskExecutor")); }
  }
}`, ['true true', 'true false', 'false true', 'false false'], 0, 'The scan finds yours, the auto-configuration adds its own.', { lib: 'Spring Boot 4.2' }],
  ['o', `package shop;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.task.TaskExecutionAutoConfiguration;
@SpringBootApplication(exclude = TaskExecutionAutoConfiguration.class)
public class Main {
  public static void main(String[] args) {
    var app = new SpringApplication(Main.class);
    app.setWebApplicationType(WebApplicationType.NONE);
    try (var c = app.run()) { System.out.println(c.containsBean("applicationTaskExecutor")); }
  }
}`, ['true', 'false', 'null', 'An exception'], 1, 'Excluded, so its beans are missing.', { lib: 'Spring Boot 4.2' }],
  ['o', `package shop;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.AnnotatedElementUtils;
@SpringBootApplication
public class Main {
  public static void main(String[] args) {
    System.out.println(Main.class.isAnnotationPresent(Configuration.class) + " "
        + AnnotatedElementUtils.hasAnnotation(Main.class, Configuration.class));
  }
}`, ['true true', 'false false', 'false true', 'true false'], 2, 'Java does not see meta-annotations, Spring searches for them.', { lib: 'Spring Boot 4.2' }],
  ['o', `package shop;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
@SpringBootApplication
public class Main {
  public static void main(String[] args) {
    try (var c = SpringApplication.run(Main.class, "--server.port=0")) {
      System.out.println(c.getEnvironment().getProperty("server.port") + " "
          + (c.getEnvironment().getProperty("local.server.port", Integer.class) > 0));
    }
  }
}`, ['8080 true', '0 false', 'null true', '0 true'], 3, 'server.port stays 0; the chosen port is in local.server.port.', { lib: 'Spring Boot 4.2' }],
  ['o', `String main = "com.acme.shop", found = "";
for (String p : List.of("com.acme.shop", "com.acme.shop.web", "com.acme.shopping", "com.acme"))
  if (p.equals(main) || p.startsWith(main + ".")) found += p.substring(p.lastIndexOf('.') + 1) + " ";
System.out.println(found);`, ['shop web ', 'shop web shopping ', 'shop web shopping acme ', 'shop '], 0, 'The package and everything below it; shopping is a neighbour.'],
  ['o', `import java.lang.annotation.*;
@Retention(RetentionPolicy.RUNTIME) @interface Scan { String value() default "here"; }
@Retention(RetentionPolicy.RUNTIME) @Scan("all") @interface App {}
@App class Shop {}
public class Main {
  public static void main(String[] args) {
    Scan direct = Shop.class.getAnnotation(Scan.class);
    Scan meta = Shop.class.getAnnotation(App.class).annotationType().getAnnotation(Scan.class);
    System.out.println((direct == null) + " " + meta.value());
  }
}`, ['false here', 'true all', 'true here', 'false all'], 1, 'This is how a composed annotation works: look one level higher.'],
  ['o', `package shop;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.web.bind.annotation.*;
@RestController class Hello { @GetMapping("/") String hi() { return "hi"; } }
@SpringBootApplication
public class Main {
  public static void main(String[] args) {
    var app = new SpringApplication(Main.class);
    app.setWebApplicationType(WebApplicationType.NONE);
    try (var c = app.run()) { System.out.println(c.containsBean("hello") + " " + c.containsBean("dispatcherServlet")); }
  }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'The controller is a normal component; without a web application nobody calls it.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
public class Main {
  public static void main(String[] args) {
    System.out.println(SpringBootVersion.getVersion().startsWith("4.") + " " + org.springframework.core.SpringVersion.getVersion().charAt(0));
  }
}`, ['true 4', 'false 7', 'true 6', 'true 7'], 3, 'Boot 4 is built on Framework 7.', { lib: 'Spring Boot 4.2' }],
  ['o', `package shop;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
@SpringBootApplication
public class Main {
  public static void main(String[] args) {
    System.out.print("a ");
    var app = new SpringApplication(Main.class);
    System.out.print(app.getWebApplicationType() + " ");
    System.out.println("b");
  }
}`, ['a SERVLET b', 'a NONE b', 'a REACTIVE b', 'a null b'], 0, 'Derived from the class path: servlet API and Spring MVC are there.', { lib: 'Spring Boot 4.2' }],
  ['t', 'What is Spring Boot and which problem does it solve?', 'Spring Boot is a layer above the Spring Framework which reduces configuration. It supplies starters (coherent lists of dependencies), a BOM with tested versions, auto-configuration that creates beans depending on the class path, properties and existing beans, and an executable jar with an embedded server.\nBefore that each project had to choose the libraries, find fitting versions and configure dispatcher servlet, data source and transaction manager by hand. Boot takes these decisions by convention and gives each one back as soon as you define your own bean or property. At run time it is still Spring.'],
  ['t', 'Explain `@SpringBootApplication` in detail.', 'It is a composed annotation consisting of `@SpringBootConfiguration`, a specialized `@Configuration` which test classes can find, `@EnableAutoConfiguration`, which loads the classes listed in the AutoConfiguration.imports files and evaluates their conditions, and `@ComponentScan`, which searches for components from the package of the annotated class downwards.\nAttributes such as exclude, scanBasePackages and proxyBeanMethods are passed on. From this follows the rule to put the class into the root package. Entities and repositories use the same package as their base, via AutoConfigurationPackages.'],
  ['t', 'What is a starter, and how does it differ from an auto-configuration?', 'A starter is a module without code whose pom lists dependencies: libraries plus the matching Boot modules. It answers the question which jars I need for a topic. Versions come from the BOM.\nAn auto-configuration is a configuration class with conditions in such a module. It answers which beans are created when these jars are present. In Boot 4 both are more closely linked: since each technology has its own module, the bare library no longer triggers anything, and one should always take the starter. For your own libraries you often build both, starter and autoconfigure module.'],
  ['t', 'How does Spring Boot manage versions, and how do you deal with a security hole in a library?', 'The BOM `spring-boot-dependencies` contains one tested version for each managed artifact. It comes in through the parent, or as an import in dependencyManagement; with Gradle through the plugin or platform(). My own dependencies therefore have no version.\nWith a vulnerability I first look for a newer patch release of Boot, since it usually already contains the fix. If not, I override the version property, for example tomcat.version, with the fixed patch version, note it with a ticket and remove it at the next Boot update. Major versions should not be overridden: the auto-configuration is built against a certain API.'],
  ['t', 'Why should the main class be in the root package?', 'The component scan of `@SpringBootApplication` starts at the package of this class and goes down. Entities and Spring Data repositories also take this package as their base. If the class lies in a side branch, controllers, services or entities outside are not found, and since a missing component is not an error, you only notice by a 404 or a NoSuchBeanDefinitionException.\nscanBasePackages would repair it, but then @EntityScan and @EnableJpaRepositories must be adjusted too, and test slices behave differently. In the default package, on the other hand, the scan covers all jars and fails. The convention costs nothing.'],
  ['t', 'What are the advantages of an embedded server over a WAR deployment?', 'The application is a process of its own that starts with java -jar. Server version and configuration are part of the project, are versioned and tested with it, and are the same on every machine. Each application can be updated, restarted and limited in memory independently, which fits containers well.\nWith a shared application server several applications share JVM, class loaders and settings; redeployments caused class-loader leaks, and the operations team had to keep the server version in step. A WAR makes sense where a company prescribes such a server; then SpringBootServletInitializer and the runtime-provided Tomcat starter are used.'],
  ['t', 'What changed with the modularization in Spring Boot 4?', 'Formerly spring-boot-autoconfigure contained the automatic configuration of all technologies, with hundreds of optional dependencies. In Boot 4 each technology has a module, for instance spring-boot-webmvc or spring-boot-flyway, with its own package names and starters, including test starters.\nThe consequences: a library without its starter is no longer configured, imports of some auto-configuration classes change, and spring-boot-starter-web is now called spring-boot-starter-webmvc. Advantages are a smaller class path, less to evaluate, better IDE proposals and clearer boundaries. spring-boot-starter-classic helps in migration by bringing the old full set.'],
  ['t', 'A new endpoint returns 404 although the controller compiles. How do you proceed?', 'First the package: is the class below the package of the main class? Then the annotation: @RestController, or only @Controller or none? Then the path: class-level @RequestMapping plus method path, context path, HTTP method and trailing slash, which has no longer been matched since Spring 6.\nTo look at facts instead of guessing: at log level debug for org.springframework.web the mappings are counted, Actuator’s /mappings lists them, and context.containsBean or a test shows whether the bean exists. If a filter such as Security replies, you would rather see 401 or 403. Finally check that the newly built version is really the one running.'],
  ['t', 'When would you not use Spring Boot?', 'For a small command-line tool or a library: a library should at most depend on the framework, best on nothing, so that it does not force a Boot version on its users. Where start-up time and memory count most, for instance for rarely called serverless functions, Quarkus, Micronaut or a native image are worth a comparison.\nAnd if a team is not willing to learn the automatism: whoever does not understand conditions and property precedence loses the saved time again when debugging. In ordinary services, however, the advantages usually outweigh: a common standard, starters for nearly everything, Actuator and a large community.'],
  ['t', 'What do you find in a freshly generated Initializr project?', 'The build file with parent or plugin, Java version and chosen starters; the Maven or Gradle wrapper, so that everyone builds with the same tool version; the main class with @SpringBootApplication; application.properties with the application name; static/ and templates/ when web was chosen; a .gitignore and a HELP file.\nAlso a test class with @SpringBootTest and an empty contextLoads. It should stay, as it checks the complete wiring in every build. With Docker Compose or Testcontainers support chosen there are also a compose.yaml and a test main class that starts the containers for development.'],
  ['c', 'Which classes are scanned?', 'Write class `Scan` with `static List<String> found(String mainClass, List<String> classes)`: return those fully qualified class names whose package is the package of the main class or below it, sorted. If the main class has no package, throw `IllegalStateException`.', `import java.util.*;
class Scan {
  static List<String> found(String mainClass, List<String> classes) {
    String base = mainClass.substring(0, Math.max(0, mainClass.lastIndexOf('.')));
    return classes.stream().filter(c -> c.startsWith(base)).sorted().toList();
  }
}`, `List<String> all = List.of("com.acme.shop.web.Prices", "com.acme.shop.Till", "com.acme.shopping.Cart", "com.acme.Base", "Loose");
checkEq(List.of("com.acme.shop.Till", "com.acme.shop.web.Prices"), Scan.found("com.acme.shop.App", all), "below shop");
checkEq(List.of("com.acme.Base", "com.acme.shop.Till", "com.acme.shop.web.Prices", "com.acme.shopping.Cart"), Scan.found("com.acme.App", all), "below acme");
boolean failed = false;
try { Scan.found("App", all); } catch (IllegalStateException e) { failed = true; }
check(failed, "default package is refused");`, `import java.util.*;
class Scan {
  static List<String> found(String mainClass, List<String> classes) {
    int dot = mainClass.lastIndexOf('.');
    if (dot < 0) throw new IllegalStateException("main class in the default package");
    String base = mainClass.substring(0, dot + 1);          // with the dot: shop. is not shopping.
    return classes.stream().filter(c -> c.startsWith(base)).sorted().toList();
  }
}`],
  ['c', 'Resolve a starter', 'Write class `Resolver` with `static Map<String, String> resolve(String root, Map<String, List<String>> needs, Map<String, String> bom, Map<String, String> overrides)`: all libraries reachable from `root` (including it), as a sorted map name → version. Names beginning with `starter` are not in the result, but their dependencies are. Version: override before BOM; if neither exists, throw `IllegalStateException` with the name in the message.', `import java.util.*;
class Resolver {
  static Map<String, String> resolve(String root, Map<String, List<String>> needs, Map<String, String> bom, Map<String, String> overrides) {
    Map<String, String> result = new TreeMap<>();
    for (String n : needs.getOrDefault(root, List.of())) result.put(n, bom.get(n));
    return result;
  }
}`, `Map<String, List<String>> needs = Map.of("starter-web", List.of("starter", "mvc", "tomcat"), "starter", List.of("logback"),
    "mvc", List.of("context"), "context", List.of("core"), "core", List.of("context"));
Map<String, String> bom = Map.of("mvc", "7.1", "context", "7.1", "core", "7.1", "logback", "1.6", "tomcat", "11.0.30");
checkEq("{context=7.1, core=7.1, logback=1.6, mvc=7.1, tomcat=11.0.30}", Resolver.resolve("starter-web", needs, bom, Map.of()).toString(), "all, also with a cycle");
checkEq("11.0.31", Resolver.resolve("starter-web", needs, bom, Map.of("tomcat", "11.0.31")).get("tomcat"), "override");
checkEq("{context=7.1, core=7.1}", Resolver.resolve("context", needs, bom, Map.of()).toString(), "the root counts too");
String m = ""; try { Resolver.resolve("gson", needs, bom, Map.of()); } catch (IllegalStateException e) { m = e.getMessage(); }
check(m.contains("gson"), "unmanaged library");`, `import java.util.*;
class Resolver {
  static Map<String, String> resolve(String root, Map<String, List<String>> needs, Map<String, String> bom, Map<String, String> overrides) {
    Map<String, String> result = new TreeMap<>();
    Set<String> seen = new HashSet<>();
    Deque<String> open = new ArrayDeque<>(List.of(root));
    while (!open.isEmpty()) {
      String name = open.pop();
      if (!seen.add(name)) continue;
      open.addAll(needs.getOrDefault(name, List.of()));
      if (name.startsWith("starter")) continue;
      String version = overrides.getOrDefault(name, bom.get(name));
      if (version == null) throw new IllegalStateException("no version for " + name);
      result.put(name, version);
    }
    return result;
  }
}`],
  ['c', 'Outdated overrides', 'Overrides that were meant for a short time are forgotten. Write class `Audit` with `static List<String> superfluous(Map<String, String> bom, Map<String, String> overrides)`: return, sorted by name, every override whose version is **not newer** than that in the BOM, as `"name 1.2.3 <= 1.2.10"`. Versions consist of numbers separated by dots; missing parts count as 0. Overrides that are not in the BOM are ignored.', `import java.util.*;
class Audit {
  static List<String> superfluous(Map<String, String> bom, Map<String, String> overrides) {
    List<String> r = new ArrayList<>();
    for (var e : new TreeMap<>(overrides).entrySet())
      if (e.getValue().compareTo(bom.getOrDefault(e.getKey(), "")) <= 0) r.add(e.getKey() + " " + e.getValue() + " <= " + bom.get(e.getKey()));
    return r;
  }
}`, `Map<String, String> bom = Map.of("tomcat", "11.0.30", "jackson", "3.1.9", "logback", "1.6", "snake", "2.7");
checkEq(List.of("jackson 3.1.9 <= 3.1.9", "tomcat 11.0.9 <= 11.0.30"), Audit.superfluous(bom, Map.of("tomcat", "11.0.9", "jackson", "3.1.9", "snake", "2.10")), "compare as numbers");
checkEq(List.of("logback 1.6.0 <= 1.6"), Audit.superfluous(bom, Map.of("logback", "1.6.0", "own", "1.0")), "missing parts are 0");
checkEq(List.of(), Audit.superfluous(bom, Map.of("logback", "1.6.1")), "newer is fine");`, `import java.util.*;
class Audit {
  static List<String> superfluous(Map<String, String> bom, Map<String, String> overrides) {
    List<String> r = new ArrayList<>();
    for (var e : new TreeMap<>(overrides).entrySet()) {
      String managed = bom.get(e.getKey());
      if (managed != null && compare(e.getValue(), managed) <= 0) r.add(e.getKey() + " " + e.getValue() + " <= " + managed);
    }
    return r;
  }
  static int compare(String a, String b) {
    String[] x = a.split("\\\\."), y = b.split("\\\\.");
    for (int i = 0; i < Math.max(x.length, y.length); i++) {
      int c = Integer.compare(i < x.length ? Integer.parseInt(x[i]) : 0, i < y.length ? Integer.parseInt(y[i]) : 0);
      if (c != 0) return c;
    }
    return 0;
  }
}`],
],

'auto-configuration': [
  ['m', 'What is an auto-configuration technically?', ['A code generator', 'A Maven plugin', 'An ordinary configuration class that is named in a list and has conditions', 'An XML file'], 2, 'It uses the normal mechanisms of the Spring Framework.'],
  ['m', 'Which file lists the auto-configurations of a jar since Boot 3?', ['META-INF/spring.factories', 'META-INF/MANIFEST.MF', 'application.properties', 'META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports'], 3, 'One fully qualified class name per line.'],
  ['m', 'What does `@ConditionalOnMissingBean` achieve in an auto-configuration?', ['The bean is only created if the user has not defined one', 'An exception if the bean is missing', 'The bean is created twice', 'The bean becomes lazy'], 0, 'This makes it an offer.'],
  ['m', 'Why are auto-configurations processed after your configuration classes?', ['Because of their names', 'Alphabetical order', 'They are imported by a DeferredImportSelector', 'Because of @Order(LOWEST)'], 2, 'Only so can OnMissingBean see your beans.'],
  ['m', 'How can `@ConditionalOnClass(X.class)` be evaluated if X is not there?', ['The JVM creates an empty class', 'Spring reads the annotation from the bytecode without loading the class', 'It leads to an error', 'X must always be there'], 1, 'ASM reads names as text.'],
  ['m', 'Why should you not put `@ConditionalOnMissingBean` on a scanned `@Service`?', ['It does not compile', 'It is too slow', 'It only works with interfaces', 'The result depends on the order of registration'], 3, 'It only sees the beans registered so far.'],
  ['m', 'Which switch prints the condition report at start?', ['--debug', '--verbose', '--report', '--trace-beans'], 0, 'Or debug=true, or /actuator/conditions.'],
  ['m', 'What does `@EnableWebMvc` do in a Boot application?', ['Nothing', 'It is required for REST', 'It turns WebMvcAutoConfiguration off', 'It starts Tomcat'], 2, 'It defines a WebMvcConfigurationSupport, whose absence is the condition.'],
  ['m', 'You want to change one Jackson setting. What is the best means, if there is no property?', ['Your own JsonMapper bean', 'A JsonMapperBuilderCustomizer bean', 'Excluding JacksonAutoConfiguration', '@EnableWebMvc'], 1, 'All the other defaults remain.'],
  ['m', 'Which annotation determines the order of two auto-configurations?', ['@Order', '@Priority', '@DependsOn', '`@AutoConfiguration(after = …)`'], 3, '@Order does not affect the registration of beans.'],
  ['m', 'Which tool tests an auto-configuration in many situations?', ['MockMvc', 'ApplicationContextRunner', 'TestRestTemplate', 'WireMock'], 1, 'A small context per case, in milliseconds.'],
  ['m', 'What does `FilteredClassLoader` simulate?', ['A missing library', 'A slow disk', 'A second JVM', 'A wrong property'], 0, 'OnClass then becomes false.'],
  ['m', 'An internal starter has had no effect since the update from Boot 2.7 to 3. Most probable cause?', ['Java version', 'Wrong port', 'The class is still registered in spring.factories', 'Missing @Service'], 2, 'Move it into the .imports file.'],
  ['m', 'Which `@Conditional` is a good main switch for a starter?', ['@ConditionalOnJava', '@ConditionalOnBooleanProperty(name = "sms.enabled", matchIfMissing = true)', '@ConditionalOnBean(Object.class)', '@ConditionalOnExpression("true")'], 1, 'On by default, and can be switched off.'],
  ['m', 'What does the attribute `matchIfMissing = true` mean?', ['The property is required', 'The bean may be missing', 'The class may be missing', 'The condition is also true if the property is not set'], 3, 'Without it a missing property counts as no.'],
  ['m', 'Which of these is **not** a sensible content of a company starter?', ['The price calculation of the shop', 'JSON log format', 'Trace headers', 'A common error format'], 0, 'Business logic binds all teams to one release.'],
  ['m', 'What is `@AutoConfiguration` compared with `@Configuration`?', ['It is for tests', 'It is processed at compile time', 'A `@Configuration(proxyBeanMethods = false)` with before/after attributes', 'It is lazy'], 2, 'It marks a class for the .imports file.'],
  ['m', 'Where should an auto-configuration class **not** be?', ['In a jar', 'In a package that is found by the application’s component scan', 'In its own module', 'In a package of the library'], 1, 'It would then be registered too early, as a normal configuration.'],
  ['m', 'How do you switch off an auto-configuration without changing code?', ['spring.main.lazy-initialization', 'spring.profiles.active=none', 'server.port=-1', 'spring.autoconfigure.exclude'], 3, 'It takes the fully qualified class name.'],
  ['m', 'What happens when a library is on the class path but `OnClass` finds all classes and a property is missing?', ['All conditions must be met, so the bean is not created', 'One condition is enough', 'Boot asks at start', 'The bean is null'], 0, 'Conditions are combined with AND.'],
  ['o', `import java.util.*;
import java.util.function.*;
public class Main {
  record Auto(String name, Predicate<Map<String, String>> when, Supplier<String> make) {}
  public static void main(String[] args) {
    Map<String, String> beans = new TreeMap<>(Map.of("mail", "mine"));
    for (Auto a : List.of(new Auto("mail", b -> !b.containsKey("mail"), () -> "boot"), new Auto("json", b -> !b.containsKey("json"), () -> "boot")))
      if (a.when().test(beans)) beans.put(a.name(), a.make().get());
    System.out.println(beans);
  }
}`, ['{json=boot, mail=boot}', '{mail=mine}', '{json=boot, mail=mine}', '{json=boot}'], 2, 'The offer for mail steps back, the one for json is accepted.'],
  ['o', `static boolean onClass(String name) {
  try { Class.forName(name, false, ClassLoader.getSystemClassLoader()); return true; }
  catch (ClassNotFoundException e) { return false; }
}
System.out.println(onClass("java.util.List") + " " + onClass("com.zaxxer.hikari.HikariDataSource"));`, ['true false', 'true true', 'false false', 'An exception'], 0, 'This is the idea of @ConditionalOnClass.'],
  ['o', `import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
@AutoConfiguration 
class Auto { @Bean @ConditionalOnMissingBean CharSequence text() { return "default"; } }
@Configuration 
class Mine { @Bean String own() { return "mine"; } }
public class Main {
  public static void main(String[] args) {
    new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(Auto.class)).withUserConfiguration(Mine.class)
        .run(c -> System.out.println(c.getBeansOfType(CharSequence.class)));
  }
}`, ['{text=default}', '{own=mine, text=default}', '{}', '{own=mine}'], 3, 'A String is a CharSequence: the type fits, so the offer is dropped.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
@Configuration 
class C {
  @Bean @ConditionalOnProperty("a.on") String a() { return "a"; }
  @Bean @ConditionalOnProperty(name = "b.on", matchIfMissing = true) String b() { return "b"; }
  @Bean @ConditionalOnProperty(name = "c.mode", havingValue = "fast") String c() { return "c"; }
}
public class Main {
  public static void main(String[] args) {
    new ApplicationContextRunner().withUserConfiguration(C.class).withPropertyValues("c.mode=slow")
        .run(x -> System.out.println(x.getBeansOfType(String.class).keySet()));
  }
}`, ['[a, b]', '[b]', '[b, c]', '[a, b, c]'], 1, 'a: missing = no. b: missing = yes. c: wrong value.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
@Configuration 
class C { @Bean @ConditionalOnProperty("a.on") String a() { return "a"; } }
public class Main {
  public static void main(String[] args) {
    for (String v : new String[]{"true", "yes", "false", "FALSE"})
      new ApplicationContextRunner().withUserConfiguration(C.class).withPropertyValues("a.on=" + v)
          .run(x -> System.out.print(x.containsBean("a") + " "));
  }
}`, ['true false false false ', 'true true true true ', 'true true false false ', 'true true false true '], 2, 'Without havingValue anything counts except false (in any spelling).', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
@AutoConfiguration(after = Pool.class) 
class Template {
  @Bean @ConditionalOnBean(name = "pool") String template() { return "template"; } }
@AutoConfiguration 
class Pool { @Bean String pool() { return "pool"; } }
public class Main {
  public static void main(String[] args) {
    new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(Template.class, Pool.class))
        .run(c -> System.out.println(c.getBeansOfType(String.class).keySet()));
  }
}`, ['[pool, template]', '[pool]', '[template]', '[template, pool]'], 0, 'after puts Pool first, and only then can OnBean find it.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
@Configuration 
class First { @Bean @ConditionalOnMissingBean(name = "real") String fallback() { return "f"; } }
@Configuration 
class Second { @Bean String real() { return "r"; } }
public class Main {
  public static void main(String[] args) {
    new ApplicationContextRunner().withUserConfiguration(First.class, Second.class)
        .run(c -> System.out.println(c.getBeansOfType(String.class).keySet()));
  }
}`, ['[real]', '[fallback]', '[]', '[fallback, real]'], 3, 'When asked, real did not exist yet: the condition in ordinary configuration depends on the order.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
class Lib {}
@Configuration @ConditionalOnClass(name = "Lib") 
class C { @Bean Lib lib() { return new Lib(); } }
public class Main {
  public static void main(String[] args) {
    var r = new ApplicationContextRunner().withUserConfiguration(C.class);
    r.run(c -> System.out.print(c.containsBean("lib") + " "));
    r.withClassLoader(new FilteredClassLoader(Lib.class)).run(c -> System.out.println(c.containsBean("lib")));
  }
}`, ['true true', 'true false', 'false false', 'A NoClassDefFoundError'], 1, 'With the class hidden the configuration is skipped without an error.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.jackson.autoconfigure.JacksonAutoConfiguration;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import tools.jackson.databind.json.JsonMapper;
import java.util.*;
public class Main {
  public static void main(String[] args) {
    new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(JacksonAutoConfiguration.class))
        .withPropertyValues("spring.jackson.property-naming-strategy=SNAKE_CASE")
        .run(c -> System.out.println(c.getBean(JsonMapper.class).writeValueAsString(new P("Ada", 3))));
  }
  record P(String firstName, int itemCount) {}
}`, ['{"firstName":"Ada","itemCount":3}', '{"FirstName":"Ada","ItemCount":3}', '{"first_name":"Ada","item_count":3}', '{"first-name":"Ada","item-count":3}'], 2, 'Level two: a property changes a detail of the offered bean.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.core.type.AnnotatedTypeMetadata;
class OnWindows implements Condition {
  public boolean matches(ConditionContext c, AnnotatedTypeMetadata m) { return "win".equals(c.getEnvironment().getProperty("os")); }
}
@Configuration 
class C {
  @Bean @Conditional(OnWindows.class) String backslash() { return "b"; }
  @Bean String slash() { return "s"; }
}
public class Main {
  public static void main(String[] args) {
    System.setProperty("os", "linux");
    try (var c = new AnnotationConfigApplicationContext(C.class)) { System.out.println(c.getBeansOfType(String.class).keySet()); }
  }
}`, ['[slash]', '[backslash, slash]', '[backslash]', '[]'], 0, '@Conditional belongs to the Spring Framework; a condition is one method.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
@AutoConfiguration 
class Auto { @Bean Integer size() { return 1; } }
@Configuration 
class Mine { @Bean Integer size() { return 2; } }
public class Main {
  public static void main(String[] args) {
    new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(Auto.class)).withUserConfiguration(Mine.class)
        .run(c -> System.out.println(c.getStartupFailure() == null ? c.getBean("size") : c.getStartupFailure().getClass().getSimpleName()));
  }
}`, ['1', '2', 'NullPointerException', 'BeanDefinitionOverrideException'], 3, 'The condition was forgotten: in Boot two definitions with the same name stop the start.', { lib: 'Spring Boot 4.2' }],
  ['o', `Set<String> candidates = new LinkedHashSet<>(List.of("Jackson", "Mvc", "Jackson", "Jmx", "Redis"));
candidates.removeAll(Set.of("Jmx"));
candidates.removeIf(c -> c.equals("Redis"));
System.out.println(candidates);`, ['[Jackson, Mvc, Jackson]', '[Jackson, Mvc]', '[Mvc]', '[Jackson, Mvc, Jmx]'], 1, 'The steps of the selector: remove duplicates, exclusions, then those without their class.'],
  ['t', 'How does Spring Boot auto-configuration work internally?', '`@EnableAutoConfiguration`, part of `@SpringBootApplication`, imports the AutoConfigurationImportSelector. It reads from every jar the file META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports, removes duplicates and exclusions, and filters quickly by OnClass conditions using metadata generated at build time.\nAs a DeferredImportSelector it takes effect only after all configuration classes of the application. The remaining classes are sorted by before/after and processed like ordinary @Configuration. Each class and each @Bean is subject to conditions such as OnClass, OnMissingBean, OnProperty. So beans come into being that fit the class path, unless the user has defined them already.'],
  ['t', 'Name the most important conditional annotations and give a use for each.', '`@ConditionalOnClass`: only with a library, for example the JsonMapper for Jackson. `@ConditionalOnMissingBean`: offer a default only if the user has none. `@ConditionalOnProperty` or `@ConditionalOnBooleanProperty`: a switch, such as sms.enabled. `@ConditionalOnBean`: a JdbcTemplate only if there is a DataSource.\n`@ConditionalOnWebApplication` separates servlet, reactive and other applications; `@ConditionalOnSingleCandidate` asks for exactly one or a primary bean. Several are combined with AND; for OR there is AnyNestedCondition. For your own rules you implement Condition or extend SpringBootCondition, which also supplies a message for the report.'],
  ['t', 'Why may `@ConditionalOnMissingBean` not be used in ordinary application classes?', 'The condition is evaluated while the definitions are being registered and only sees what is registered up to then. With component scanning and several configuration classes the order is not guaranteed: it depends on file names, package structure and imports. So the fallback may be registered although the real implementation comes later, and then two beans exist.\nAuto-configurations are processed after the application’s classes and among themselves in a defined order, hence the question is reliable there. In applications use profiles, property conditions, @Primary or @Fallback, or an explicit @Bean method with an if.'],
  ['t', 'How do you write your own Spring Boot starter?', 'A module with the code contains a class with `@AutoConfiguration`, conditions (OnClass for the library, a property as a switch, OnMissingBean on each bean) and a `@ConfigurationProperties` class with its own prefix. Its name goes into META-INF/spring/…AutoConfiguration.imports. The configuration processor generates metadata so that the IDE suggests the properties.\nA second module, the starter, only contains the dependencies. I test with ApplicationContextRunner: default, changed properties, switched off, own bean, missing library. Names: acme-spring-boot-starter, never with the prefix spring-boot. And a short README with properties and the way to override each bean.'],
  ['t', 'A bean you expect is not there. How do you find the reason?', 'First I clarify whether it is my own bean or one by Boot. With my own I check annotation, package and profile. With one by Boot I start with --debug and search the condition report for the auto-configuration: in the negative matches the failed condition is written in plain text, such as a missing class, a missing property, or an existing bean.\nFrom this follows the remedy: add the starter, correct the property, or find my own bean which displaced it. In a running system /actuator/conditions and /actuator/beans help. If the class does not appear in the report at all, the module is missing from the class path or it has been excluded.'],
  ['t', 'How can you change an auto-configured bean without losing its defaults?', 'First look for a property; the configuration properties of the module are listed in the documentation’s appendix. If there is none, Boot offers customizer interfaces for many beans: JsonMapperBuilderCustomizer, RestClientCustomizer, WebServerFactoryCustomizer, WebMvcConfigurer. Several customizers can coexist and be ordered.\nOnly then comes a bean of my own, possibly with the help of a builder provided by Boot, for example injecting JsonMapper.Builder, which already contains the settings. A BeanPostProcessor is the last resort. With an entirely new bean I lose everything set by Boot, now and in later versions.'],
  ['t', 'What does `@EnableWebMvc` cause in a Spring Boot application?', 'It imports DelegatingWebMvcConfiguration, a subclass of WebMvcConfigurationSupport. WebMvcAutoConfiguration is subject to the condition that no bean of this type exists, and thus steps back entirely. Static resources from static/, the welcome page, the converters configured by Boot, formatters and the spring.mvc properties then no longer have an effect.\nThat can be intended if somebody wants full control. Normally a class that implements WebMvcConfigurer and has no @EnableWebMvc is right: its settings are added to those of Boot. I like this example because it shows how a single bean switches off a whole set of defaults.'],
  ['t', 'How can Spring evaluate a condition on a class which is not on the class path?', 'Configuration classes are first read as metadata: ASM parses the class file and supplies annotation attributes as names, without loading or linking the class. `@ConditionalOnClass(RedisClient.class)` is thus a string in the bytecode, whose existence is checked with the class loader. If the result is no, the configuration class is never loaded.\nFor this reason the condition should be on the class and not on a @Bean method: there the method’s return type could already cause the loading of the missing class through reflection. Where necessary, a nested static @Configuration class with the condition is used. An optional dependency in the build makes this compile.'],
  ['t', 'When does a company-wide starter make sense, and what are the dangers?', 'It makes sense for technical things that must be the same in many services: log format, tracing, error responses, security defaults, client settings. Instead of copying, the teams add one dependency and get corrections by a version update.\nDangers: coupling all services to one release cycle, hidden behaviour, conflicts with other Boot versions, and creeping business logic. Countermeasures: each bean can be overridden, each function has a switch, properties are documented, the starter is tested against several Boot versions and only contains technology. For two or three services a small library with an @Import class is sufficient.'],
  ['t', 'What is the difference between `exclude`, defining your own bean, and a property switch?', 'exclude removes the whole auto-configuration class with all its beans; what depended on it must be supplied by me. It is right if I do not want a feature at all, for instance no DataSource although the driver is there for tests.\nMy own bean replaces exactly one offer while other beans of the same class remain, as each has its own OnMissingBean. A property switch is defined by the author of the starter and can be set per environment without rebuilding. I prefer property, then bean, then exclude, as the later ones cut off more and are harder to see for colleagues.'],
  ['c', 'Evaluate the conditions', 'Write class `Auto` with `static List<String> active(List<String> rules, Set<String> classes, Set<String> beans, Map<String, String> props)`. A rule reads e.g. `"mail: class=Smtp missing=mailer prop=mail.enabled"` (each part optional, any order). `class=` must be in `classes`, `missing=` must not be in `beans`, `prop=` is true unless the value is `false` (missing = true). Return the active names in order. A rule that applies registers its name as a bean for the following rules.', `import java.util.*;
class Auto {
  static List<String> active(List<String> rules, Set<String> classes, Set<String> beans, Map<String, String> props) {
    List<String> r = new ArrayList<>();
    for (String rule : rules) r.add(rule.split(":")[0]);
    return r;
  }
}`, `var rules = List.of("pool: class=Hikari missing=dataSource", "dataSource: missing=dataSource", "mail: class=Smtp missing=mailer prop=mail.enabled", "extra: missing=dataSource", "plain:");
checkEq(List.of("pool", "dataSource", "mail", "plain"), Auto.active(rules, Set.of("Hikari", "Smtp"), Set.of(), Map.of()), "registered for the following");
checkEq(List.of("plain"), Auto.active(rules, Set.of("Hikari"), Set.of("dataSource"), Map.of()), "user bean wins");
checkEq(List.of("dataSource", "plain"), Auto.active(rules, Set.of("Smtp"), Set.of(), Map.of("mail.enabled", "FALSE")), "switched off");`, `import java.util.*;
class Auto {
  static List<String> active(List<String> rules, Set<String> classes, Set<String> beans, Map<String, String> props) {
    Set<String> present = new HashSet<>(beans);
    List<String> r = new ArrayList<>();
    for (String rule : rules) {
      int colon = rule.indexOf(':');
      String name = rule.substring(0, colon);
      boolean ok = true;
      for (String part : rule.substring(colon + 1).trim().split("\\\\s+")) {
        if (part.isEmpty()) continue;
        String value = part.substring(part.indexOf('=') + 1);
        ok &= switch (part.substring(0, part.indexOf('='))) {
          case "class" -> classes.contains(value);
          case "missing" -> !present.contains(value);
          case "prop" -> !"false".equalsIgnoreCase(props.get(value));
          default -> throw new IllegalArgumentException(part);
        };
      }
      if (ok) { r.add(name); present.add(name); }
    }
    return r;
  }
}`],
  ['c', 'Sort by after', 'Write class `Sorter` with `static List<String> sort(Map<String, List<String>> after)`: the value contains the configurations that must come **before** the key. Start from the alphabetical order (as Boot does) and move dependencies forward only as far as necessary (depth first). Names which only occur in values and are no keys are ignored.', `import java.util.*;
class Sorter {
  static List<String> sort(Map<String, List<String>> after) {
    return new ArrayList<>(new TreeMap<>(after).keySet());
  }
}`, `checkEq(List.of("A", "B", "C"), Sorter.sort(Map.of("C", List.of(), "A", List.of(), "B", List.of())), "alphabetical");
checkEq(List.of("DataSource", "Batch", "Jpa", "Tx"), Sorter.sort(Map.of("Jpa", List.of("DataSource"), "Batch", List.of("DataSource"), "DataSource", List.of(), "Tx", List.of("Jpa", "Unknown"))), "DataSource moves forward");
checkEq(List.of("C", "B", "A"), Sorter.sort(Map.of("A", List.of("B"), "B", List.of("C"), "C", List.of())), "chain");`, `import java.util.*;
class Sorter {
  static List<String> sort(Map<String, List<String>> after) {
    Set<String> done = new LinkedHashSet<>();
    for (String name : new TreeSet<>(after.keySet())) visit(name, after, done, new HashSet<>());
    return new ArrayList<>(done);
  }
  private static void visit(String name, Map<String, List<String>> after, Set<String> done, Set<String> path) {
    if (done.contains(name) || !after.containsKey(name)) return;
    if (!path.add(name)) throw new IllegalStateException("cycle at " + name);
    for (String before : new TreeSet<>(after.get(name))) visit(before, after, done, path);
    done.add(name);
  }
}`],
  ['c', 'Read the report', 'The text of a condition report has lines `"+ Name"` (applied) or `"- Name"`, followed by indented reasons `"    yes: …"` or `"    no: …"`. Write class `Reader` with `static Map<String, String> missing(String report)`: for each configuration that was **not** applied the first `no` reason (without prefix, trimmed), sorted by name.', `import java.util.*;
class Reader {
  static Map<String, String> missing(String report) {
    Map<String, String> r = new TreeMap<>();
    for (String line : report.split("\\n")) if (line.startsWith("- ")) r.put(line.substring(2), "");
    return r;
  }
}`, `String report = String.join("\\n", "+ Jackson", "    yes: class found", "- Mvc", "    yes: class found", "    no: not a servlet application", "    no: second", "- Jmx", "    no:  property missing", "+ Task", "    no: nested only");
checkEq("{Jmx=property missing, Mvc=not a servlet application}", Reader.missing(report).toString(), "first reasons");
checkEq(Map.of(), Reader.missing("+ A\\n    yes: x"), "nothing missing");`, `import java.util.*;
class Reader {
  static Map<String, String> missing(String report) {
    Map<String, String> r = new TreeMap<>();
    String current = null;
    for (String line : report.split("\\n")) {
      if (line.startsWith("+ ")) current = null;
      else if (line.startsWith("- ")) current = line.substring(2).trim();
      else if (current != null && line.trim().startsWith("no:")) r.putIfAbsent(current, line.trim().substring(3).trim());
    }
    return r;
  }
}`],
],

'externalized-config': [
  ['m', 'Which source has the highest priority outside of tests?', ['application.yaml in the jar', 'Environment variables', 'Command-line arguments', 'System properties'], 2, 'The closer to the start command, the stronger.'],
  ['m', 'Which environment variable corresponds to `spring.datasource.max-size`?', ['SPRING_DATASOURCE_MAXSIZE', 'SPRING_DATASOURCE_MAX_SIZE', 'SPRING.DATASOURCE.MAXSIZE', 'spring_datasource_max-size'], 0, 'Hyphens are dropped and not replaced.'],
  ['m', 'What is the order of precedence between `application-prod.yaml` inside the jar and `application.yaml` outside?', ['The profile file always wins', 'Outside wins', 'The larger one', 'An error'], 1, 'First the place counts, and only within a place the profile.'],
  ['m', 'What does `country: NO` in YAML give?', ['The text NO', 'null', 'An exception', 'The boolean false'], 3, 'Put quotation marks around it.'],
  ['m', 'What does `timeout: 5` mean for a `Duration` property without further annotations?', ['5 seconds', '5 milliseconds', '5 minutes', 'An error'], 1, 'Always write the unit: 5s.'],
  ['m', 'Both `application.properties` and `application.yaml` exist in the same place. Which wins?', ['The properties file', 'The YAML file', 'The newer one', 'The start fails'], 0, 'Better use just one format.'],
  ['m', 'Which file encoding does Boot assume for `.properties` files?', ['UTF-8', 'UTF-16', 'ISO-8859-1', 'That of the system'], 2, 'YAML is read as UTF-8.'],
  ['m', 'What does `--spring.profiles.active=a,b` mean if both define the same key?', ['a wins', 'An exception', 'Both values become a list', 'b wins'], 3, 'The last active profile wins.'],
  ['m', 'What happens with a misspelled key such as `sever.port`?', ['The start fails', 'It is ignored silently', 'Boot corrects it', 'A compile error'], 1, 'The default stays; the IDE marks it at most.'],
  ['m', 'What is an advantage of `@ConfigurationProperties` over `@Value`?', ['It supports SpEL', 'It works in static fields', 'It reads values again on each access', 'Groups, types, validation and relaxed names'], 3, 'SpEL can only be used with @Value.'],
  ['m', 'What is needed so that constraints in a `@ConfigurationProperties` record are checked?', ['@Validated and a Bean Validation implementation', 'Nothing', '@Service', '@Transactional'], 0, 'spring-boot-starter-validation brings Hibernate Validator.'],
  ['m', 'What happens to a list that is defined in the general and in the profile file?', ['Both are appended', 'The general one wins', 'The stronger source replaces it entirely', 'An exception'], 2, 'Maps, on the other hand, are merged per key.'],
  ['m', 'What does `spring.config.import=configtree:/run/secrets/` do?', ['It encrypts files', 'It reads each file as a property: name = key, content = value', 'It imports a Git repository', 'It starts Vault'], 1, 'Fits Docker and Kubernetes secrets.'],
  ['m', 'A password was pushed to Git by mistake. What is the most important step?', ['Delete the file', 'Make the repository private', 'Rename the branch', 'Change the password'], 3, 'It must be regarded as known.'],
  ['m', 'Why does `logging.level.root` in a `@PropertySource` have no effect?', ['The source is read only at refresh, after logging has been configured', 'It is misspelled', 'Logging only reads YAML', '@PropertySource is deprecated'], 0, 'Use application.yaml or spring.config.import.'],
  ['m', 'How can you see which source supplied a value in the running system?', ['In the manifest', 'With jstack', 'With /actuator/env/<key>', 'Impossible'], 2, 'It lists all sources in their order.'],
  ['m', 'What does `spring.config.location` do compared with `additional-location`?', ['The same', 'It replaces the default places, additional adds one', 'It only applies to YAML', 'It is for tests'], 1, 'With location the file in the jar is no longer read.'],
  ['m', 'What is the effect of `spring.profiles.active` inside `application-prod.yaml`?', ['It activates another profile', 'It is ignored', 'It has the highest priority', 'The start fails'], 3, 'Not allowed in profile-specific documents.'],
  ['m', 'Where does `-Dserver.port=9000` have to be in `java … -jar shop.jar …`?', ['Before -jar', 'After shop.jar', 'It does not matter', 'In the manifest'], 0, 'After the jar name it is an argument of main and not of the JVM.'],
  ['m', 'What belongs in profiles and what in environment variables?', ['Everything in profiles', 'Passwords in profiles', 'Kinds of environment in profiles, values of an installation in variables', 'Nothing in variables'], 2, 'Otherwise the number of profiles grows with every customer.'],
  ['o', `Map<String, String> file = Map.of("port", "8080", "name", "shop"), env = Map.of("port", "8090"), args2 = Map.of();
for (String key : List.of("port", "name"))
  for (var source : List.of(args2, env, file))
    if (source.containsKey(key)) { System.out.print(source.get(key) + " "); break; }`, ['8080 shop ', '8090 shop ', '8090 ', '8090 8080 shop '], 1, 'The search is done per key, from the strongest to the weakest source.'],
  ['o', `static String env(String key) { return key.replace(".", "_").replace("-", "").toUpperCase(); }
System.out.println(env("spring.jpa.open-in-view"));`, ['SPRING_JPA_OPEN_IN_VIEW', 'SPRING.JPA.OPENINVIEW', 'spring_jpa_openinview', 'SPRING_JPA_OPENINVIEW'], 3, 'Exactly the rule of Spring Boot.'],
  ['o', `import java.time.Duration;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Configuration;
@ConfigurationProperties("job")
record Job(Duration pause, Duration limit) {}
@Configuration @EnableConfigurationProperties(Job.class)
public class Main {
  public static void main(String[] args) {
    try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run("--job.pause=3", "--job.limit=2m")) {
      System.out.println(c.getBean(Job.class));
    }
  }
}`, ['Job[pause=PT0.003S, limit=PT2M]', 'Job[pause=PT3S, limit=PT2M]', 'Job[pause=PT3S, limit=PT0.002S]', 'An exception: unit missing'], 0, 'Without a unit it is milliseconds; m means minutes.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Configuration;
@Configuration
public class Main {
  public static void main(String[] args) {
    System.setProperty("shop.name", "B");
    for (String[] a : new String[][]{{}, {"--shop.name=C"}})
      try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).properties("shop.name=A").run(a)) {
        System.out.print(c.getEnvironment().getProperty("shop.name"));
      }
  }
}`, ['AC', 'BB', 'BC', 'AB'], 2, '-D beats the default, the argument beats both.', { lib: 'Spring Boot 4.2' }],
  ['o', `import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.*;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.context.annotation.Configuration;
@ConfigurationProperties("shop")
record Shop(@DefaultValue("x") String name, List<String> tags, @DefaultValue List<String> hosts, int size) {}
@Configuration @EnableConfigurationProperties(Shop.class)
public class Main {
  public static void main(String[] args) {
    try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run()) { System.out.println(c.getBean(Shop.class)); }
  }
}`, ['Shop[name=x, tags=[], hosts=[], size=0]', 'Shop[name=null, tags=null, hosts=null, size=0]', 'An exception: values missing', 'Shop[name=x, tags=null, hosts=[], size=0]'], 3, 'Missing lists are null unless an empty @DefaultValue is given.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Configuration;
@ConfigurationProperties("shop")
record Shop(int size) {}
@Configuration @EnableConfigurationProperties(Shop.class)
public class Main {
  public static void main(String[] args) {
    try { new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run("--shop.size=ten"); System.out.println("started"); }
    catch (Exception e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['started', 'ConfigurationPropertiesBindException', 'NumberFormatException', 'NullPointerException'], 1, 'The wrong type stops the start; the NumberFormatException is only the cause.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Configuration;
@ConfigurationProperties("shop")
record Shop(String maxSize) {}
@Configuration @EnableConfigurationProperties(Shop.class)
public class Main {
  public static void main(String[] args) {
    for (String k : new String[]{"max-size", "maxSize", "max_size", "max.size"})
      try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run("--shop." + k + "=1")) {
        System.out.print(c.getBean(Shop.class).maxSize() + " ");
      }
  }
}`, ['1 1 1 null ', '1 null null null ', '1 1 1 1 ', '1 1 null null '], 0, 'Hyphen, capital letter and underscore do not matter; a dot begins a new level.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
@Configuration
public class Main {
  @Bean @Profile("prod") String bank() { return "real"; }
  @Bean("bank") @Profile("!prod") String fake() { return "fake"; }
  public static void main(String[] args) {
    for (String p : new String[]{"prod", "test", "prod,test"})
      try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run("--spring.profiles.active=" + p)) {
        System.out.print(c.getBean("bank") + " ");
      }
  }
}`, ['real fake fake ', 'fake fake real ', 'real fake real ', 'real real real '], 2, '!prod is true only if prod is not among the active profiles.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Configuration;
import java.util.List;
@ConfigurationProperties("shop")
record Shop(List<String> hosts) {}
@Configuration @EnableConfigurationProperties(Shop.class)
public class Main {
  public static void main(String[] args) {
    System.setProperty("shop.hosts[0]", "a"); System.setProperty("shop.hosts[1]", "b");
    try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run("--shop.hosts[0]=z")) { System.out.println(c.getBean(Shop.class)); }
  }
}`, ['Shop[hosts=[z, b]]', 'Shop[hosts=[a, b]]', 'Shop[hosts=[z, a, b]]', 'Shop[hosts=[z]]'], 3, 'The strongest source supplies the entire list.', { lib: 'Spring Boot 4.2' }],
  ['o', `Map<String, Integer> general = new TreeMap<>(Map.of("red", 1, "blue", 2)), prod = Map.of("red", 9);
general.putAll(prod);
List<String> hosts = List.of("a", "b"), prodHosts = List.of("c");
System.out.println(general + " " + (prodHosts.isEmpty() ? hosts : prodHosts));`, ['{red=9} [c]', '{blue=2, red=9} [c]', '{blue=2, red=9} [a, b, c]', '{blue=2, red=1} [c]'], 1, 'Maps are merged, lists replaced: this is how Boot binds.'],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Configuration;
@Configuration
public class Main {
  public static void main(String[] args) {
    String url = "https://$" + "{bank.host}/$" + "{bank.page:pay}";          // dollar sign + brace = placeholder
    try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run("--bank.host=b1", "--bank.url=" + url)) {
      System.out.println(c.getEnvironment().getProperty("bank.url"));
    }
  }
}`, ['https://b1/pay', 'https://b1/', 'https://bank.host/pay', 'An exception'], 0, 'Values can refer to others; after the colon stands the default.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Configuration;
@Configuration
@org.springframework.boot.autoconfigure.EnableAutoConfiguration
public class Main {
  @Value("$" + "{shop.motto}") String motto;                     // no default
  public static void main(String[] args) {
    try { new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run(); System.out.println("started"); }
    catch (Exception e) { System.out.println("start refused"); }
  }
}`, ['started', 'null', 'start refused', 'A compile error'], 2, 'The auto-configured placeholder configurer refuses it; without auto-configuration the literal text would be injected.', { lib: 'Spring Boot 4.2' }],
  ['t', 'Explain the order of the configuration sources in Spring Boot.', 'From weak to strong: default properties in code, @PropertySource, the config files, environment variables, system properties, command-line arguments, and in tests the properties of the test. Among the files, those outside the jar beat those inside, and in one place the profile-specific ones beat the general ones.\nThe rule of thumb is that the closer a value is to the start command, the stronger it is. It is decided per key, so that one variable overrides exactly one value. This allows the team to deliver sensible defaults in the jar and operations to change single values without building again. In doubt I look at /actuator/env/<key>.'],
  ['t', 'When do you use `@Value` and when `@ConfigurationProperties`?', '`@Value("${x}")` is for a single value at one place, and it is the only one that can do SpEL. With several related settings it scatters strings across the code, repeats defaults, and errors occur one by one.\n`@ConfigurationProperties` binds a whole prefix to a record: types such as Duration and DataSize, lists, nested structures, relaxed names, validation of all values at start-up, metadata for the IDE. The object can be created in tests with new. I therefore use a record per topic and @Value only exceptionally.'],
  ['t', 'How do you make sure that an application with a wrong configuration does not go live?', 'All settings are in @ConfigurationProperties records with @Validated and constraints: required URLs, ranges for pools and timeouts, patterns. If one is violated, the context does not start, and Boot’s failure analysis names property, value and origin.\nIn a rolling update the new instance thus never becomes ready and the old one goes on serving. In addition there is a test per environment that binds the delivered files. For conditions between several values I use an assertion in the compact constructor of the record. What cannot be checked statically, such as whether a password is right, is covered by the readiness check.'],
  ['t', 'How do you handle secrets in a Spring Boot application?', 'They never go into the repository or the image. They are supplied at run time: in Kubernetes as a secret that is mounted as a file and read with spring.config.import=configtree, or from Vault or a cloud secret manager. Environment variables are possible but appear in process listings, dumps and docker inspect.\nFor local development there is a file that is ignored by Git, or Docker Compose with harmless passwords. Scanners such as gitleaks in the pipeline notice mistakes. If something has been pushed nevertheless, the secret is changed at once, since history and clones remain. And Actuator hides values by default; that should stay so.'],
  ['t', 'What are profiles, and what are their limits?', 'A profile is a name that activates additional files application-<profile> and beans with @Profile. With it one distinguishes kinds of environment: local, test, prod. Several can be active, the last wins for the same key, and groups bundle them.\nThe limit is the number: whoever makes a profile for each customer, region and feature gets combinations nobody has tested, and logic distributed over @Profile annotations. An additional risk: forgotten activation, so that production runs with default. I therefore make the default safe, keep few profiles and supply single values by environment variable. For switches a property condition is clearer than a profile.'],
  ['t', 'An environment variable is ignored by the application. Which causes do you check?', 'First the name: hyphens are dropped, dots become underscores, list indices get underscores around them. SHOP_MAX_SIZE would be shop.max.size. Then whether the variable arrives at the process at all: in the container with env, in systemd or the compose file, and whether it was exported.\nThen the priority: is there a -D or an argument in the start script that overrides it? /actuator/env/<key> shows the winner. Then the use: @Value("${shop.maxSize}") in camel case does not find the relaxed form. Finally, whether the value is read at all, or a constant in the code is used. And the process has to be restarted after a change.'],
  ['t', 'Compare properties files and YAML.', 'Properties: one full key per line, no structure, hence easy to search and to override, with lists as comma-separated text or index. Encoding by default ISO-8859-1. YAML: hierarchical, real lists, several documents in one file with on-profile, UTF-8, more readable with many nested settings.\nYAML has traps: automatic types (NO becomes false, 1.10 becomes 1.1), indentation decides the meaning, and @PropertySource cannot read it. Both can do the same in Boot. What matters is to use one of them consistently, since with both in the same place the properties file wins and confuses everybody.'],
  ['t', 'How can configuration be changed without restarting?', 'Normally not: @Value fields and properties objects are bound once at start-up, and that has advantages, since the state is known. With containers a restart by rolling update is cheap and traceable, so it is usually the right way.\nFor exceptions: log levels can be changed at run time through the loggers endpoint. Spring Cloud Config with @RefreshScope creates certain beans anew after a refresh event. SSL bundles can be reloaded when files change. Feature flags that are switched often belong in a dedicated system with its own client. In all cases one must consider that several values may change together and instances differ for a while.'],
  ['t', 'What does “build once, deploy many” mean, and how does Boot support it?', 'One artifact is built, tested and then carried unchanged through all environments. If one built a separate jar per environment, something that had never been tested would go into production.\nBoot supports this with externalized configuration: defaults in the jar, additional files next to it, environment variables and arguments above. Maven profiles that filter properties during the build are the opposite and should be avoided. In a container world the same image gets different variables, secrets and configuration files per environment. The factor “config” of the twelve-factor app describes the same thing.'],
  ['t', 'Why should configuration records be immutable and injected by constructor?', 'Settings are read once and then used by many threads. A record has final fields; nobody can change it by mistake at run time, and it is safely published. With setters, a service could change the timeout for all others.\nConstructor binding also makes defaults visible directly at the component with @DefaultValue, and the canonical constructor can check combinations. For tests I write new PaymentProperties(…) without Spring. Injected by constructor, the dependency on these settings is visible in the signature of the service. JavaBeans with setters are only necessary if a library expects them or the object is changed by a customizer.'],
  ['c', 'Find the winner', 'Write class `Winner` with `static String explain(String key, List<Map.Entry<String, Map<String, String>>> sources)`: the sources are sorted **from weak to strong**. Return `"value (source), overrides: a, b"` with the overridden sources from strong to weak; without any the part from the comma on is left out. Unknown key: `"not set"`.', `import java.util.*;
class Winner {
  static String explain(String key, List<Map.Entry<String, Map<String, String>>> sources) {
    for (var s : sources) if (s.getValue().containsKey(key)) return s.getValue().get(key) + " (" + s.getKey() + ")";
    return "not set";
  }
}`, `var s = List.of(Map.entry("default", Map.of("port", "1", "name", "x")), Map.entry("file", Map.of("port", "2")), Map.entry("env", Map.of("color", "red")), Map.entry("args", Map.of("port", "3")));
checkEq("3 (args), overrides: file, default", Winner.explain("port", s), "strongest last");
checkEq("x (default)", Winner.explain("name", s), "only one");
checkEq("red (env)", Winner.explain("color", s), "middle");
checkEq("not set", Winner.explain("size", s), "unknown");`, `import java.util.*;
class Winner {
  static String explain(String key, List<Map.Entry<String, Map<String, String>>> sources) {
    List<String> names = new ArrayList<>();
    String value = null;
    for (int i = sources.size() - 1; i >= 0; i--) {
      Map<String, String> m = sources.get(i).getValue();
      if (!m.containsKey(key)) continue;
      if (value == null) value = m.get(key);
      names.add(sources.get(i).getKey());
    }
    if (value == null) return "not set";
    String rest = names.size() > 1 ? ", overrides: " + String.join(", ", names.subList(1, names.size())) : "";
    return value + " (" + names.get(0) + ")" + rest;
  }
}`],
  ['c', 'Resolve placeholders', 'Write class `Placeholders` with `static String resolve(String text, Map<String, String> values)`: replace `#{name}` by the value (which may itself contain placeholders) and `#{name:default}` by the default if there is no value. Missing value without default: `IllegalArgumentException` with the name in the message. A cycle (`a` → `b` → `a`) also leads to `IllegalArgumentException`. (Here with # instead of the dollar sign; defaults contain no braces.)', `import java.util.*;
class Placeholders {
  static String resolve(String text, Map<String, String> values) {
    for (var e : values.entrySet()) text = text.replace("#{" + e.getKey() + "}", e.getValue());
    return text;
  }
}`, `var v = Map.of("host", "bank", "url", "https://#{host}:#{port:443}", "a", "#{b}", "b", "#{a}");
checkEq("https://bank:443/pay", Placeholders.resolve("#{url}/pay", v), "nested with default");
checkEq("bank and bank", Placeholders.resolve("#{host} and #{host:x}", v), "value before default");
checkEq("[]", Placeholders.resolve("[#{none:}]", v), "empty default");
String m = ""; try { Placeholders.resolve("#{color}", v); } catch (IllegalArgumentException e) { m = e.getMessage(); }
check(m.contains("color"), "missing value");
boolean cycle = false; try { Placeholders.resolve("#{a}", v); } catch (IllegalArgumentException e) { cycle = true; }
check(cycle, "cycle");`, `import java.util.*;
import java.util.regex.*;
class Placeholders {
  private static final Pattern P = Pattern.compile("#\\\\{([^:}]+)(?::([^}]*))?}");
  static String resolve(String text, Map<String, String> values) { return resolve(text, values, new ArrayDeque<>()); }
  private static String resolve(String text, Map<String, String> values, Deque<String> path) {
    StringBuilder out = new StringBuilder();
    Matcher m = P.matcher(text);
    while (m.find()) {
      String name = m.group(1), value = values.getOrDefault(name, m.group(2));
      if (value == null) throw new IllegalArgumentException("no value for " + name);
      if (path.contains(name)) throw new IllegalArgumentException("cycle at " + name);
      path.push(name);
      m.appendReplacement(out, Matcher.quoteReplacement(resolve(value, values, path)));
      path.pop();
    }
    return m.appendTail(out).toString();
  }
}`],
  ['c', 'Parse durations', 'Write class `Durations` with `static java.time.Duration parse(String text)`: number plus unit `ms`, `s`, `m`, `h`, `d`; without a unit milliseconds; spaces around it are permitted; ISO format (`PT20S`) as well. Everything else, also negative values: `IllegalArgumentException`.', `class Durations {
  static java.time.Duration parse(String text) {
    return java.time.Duration.ofSeconds(Long.parseLong(text.replaceAll("\\\\D", "")));
  }
}`, `checkEq(Duration.ofMillis(750), Durations.parse("750ms"), "ms");
checkEq(Duration.ofMillis(3), Durations.parse("3"), "without a unit");
checkEq(Duration.ofMinutes(2), Durations.parse(" 2m "), "m is minutes");
checkEq(Duration.ofDays(1), Durations.parse("1d"), "day");
checkEq(Duration.ofSeconds(20), Durations.parse("PT20S"), "ISO");
for (String bad : new String[]{"", "x", "5 years", "-3s"}) {
  boolean refused = false; try { Durations.parse(bad); } catch (IllegalArgumentException e) { refused = true; }
  check(refused, "refuse " + bad);
}`, `import java.time.*;
import java.util.regex.*;
class Durations {
  private static final Pattern SIMPLE = Pattern.compile("(\\\\d+)(ms|s|m|h|d)?");
  static Duration parse(String text) {
    String t = text.trim();
    Matcher m = SIMPLE.matcher(t);
    if (m.matches()) {
      long n = Long.parseLong(m.group(1));
      return switch (m.group(2) == null ? "ms" : m.group(2)) {
        case "s" -> Duration.ofSeconds(n);
        case "m" -> Duration.ofMinutes(n);
        case "h" -> Duration.ofHours(n);
        case "d" -> Duration.ofDays(n);
        default -> Duration.ofMillis(n);
      };
    }
    try {
      Duration d = Duration.parse(t);
      if (!d.isNegative()) return d;
    } catch (java.time.format.DateTimeParseException e) { /* refused below */ }
    throw new IllegalArgumentException("not a duration: " + text);
  }
}`],
],

'boot-startup': [
  ['m', 'What exists when the `ApplicationEnvironmentPreparedEvent` is fired?', ['All beans', 'Properties and profiles, but no beans', 'Only the web server', 'The database connection'], 1, 'The context is created only afterwards.'],
  ['m', 'What is the difference between `CommandLineRunner` and `ApplicationRunner`?', ['The moment', 'One is asynchronous', 'Only one can be ordered', 'Raw String[] against parsed ApplicationArguments'], 3, 'Both run at the same point.'],
  ['m', 'When is the port of the web server opened?', ['During refresh, before the runners', 'After the ApplicationReadyEvent', 'In the first phase', 'With the first request'], 0, 'Readiness says whether traffic should already come.'],
  ['m', 'What is the danger of database work in `@PostConstruct`?', ['It is executed twice', 'It is forbidden', 'The proxy does not exist yet, hence @Transactional has no effect', 'The log is off'], 2, 'Use a runner instead.'],
  ['m', 'A service runs with five replicas and imports a file in a runner. What happens?', ['One instance is chosen', 'Each of the five imports it', 'The second waits for the first', 'Boot prevents it'], 1, 'Runners know nothing about other instances.'],
  ['m', 'How do you register a listener for `ApplicationStartingEvent`?', ['@EventListener', '@Component', 'As a @Bean', 'SpringApplication.addListeners or spring.factories'], 3, 'There are no beans at this moment.'],
  ['m', 'What does `log.debug("a " + x)` cost when DEBUG is off?', ['The string is built nevertheless', 'Nothing', 'A file access', 'An exception'], 0, 'With {} it is only built when needed.'],
  ['m', 'Which call logs the exception with its stack trace?', ['log.error("failed " + e)', 'log.error("failed {}", e.getMessage())', 'log.error("order {} failed", id, e)', 'log.error(id)'], 2, 'The last argument without a placeholder is taken as a Throwable.'],
  ['m', 'What is the MDC?', ['A log file', 'A map per thread whose values can appear in each log line', 'A database', 'A log level'], 1, 'For instance for a trace ID.'],
  ['m', 'Why must MDC values be removed at the end of a request?', ['Memory is full otherwise', 'Logback requires it', 'Because of the GC', 'The thread goes back into the pool and would take them along'], 3, 'The same problem as with each ThreadLocal.'],
  ['m', 'What does a FailureAnalyzer do?', ['It turns a known exception into a readable description and action', 'It repairs the error', 'It restarts the application', 'It sends mails'], 0, 'For example for a port in use.'],
  ['m', 'Where is the real cause in a long start-up stack trace?', ['In the first line', 'In the middle', 'At the last “Caused by”', 'In the banner'], 2, 'Above it are the beans on the way there.'],
  ['m', 'How does DevTools make a restart quick?', ['It replaces methods in the running JVM', 'Two class loaders: only your classes are loaded again', 'It compiles faster', 'It skips the beans'], 1, 'The jars stay loaded; the context is nevertheless new.'],
  ['m', 'What is the drawback of `lazy-initialization=true` in production?', ['More memory', 'It does not work with JPA', 'It is deprecated', 'Errors and waiting times appear at the first request'], 3, 'The start no longer proves anything.'],
  ['m', 'Which logger name does `LoggerFactory.getLogger(OrderService.class)` have?', ['The fully qualified class name', 'OrderService', 'root', 'The name of the jar'], 0, 'That is why levels can be set per package.'],
  ['m', 'What does `logging.structured.format.console=ecs` do?', ['Colours the output', 'Writes to a file', 'Writes each event as one line of JSON', 'Turns logging off'], 2, 'Since Boot 3.4; also logstash and gelf.'],
  ['m', 'Where should an application in a container write its logs?', ['To /var/log', 'To stdout', 'Into the database', 'Into a volume per instance'], 1, 'The platform collects and stores them.'],
  ['m', 'What does `SpringApplication.exit(context)` return?', ['Always 0', 'The number of beans', 'null', 'The exit code from the ExitCodeGenerators'], 3, 'And it closes the context; System.exit is your task.'],
  ['m', 'Which state does `ReadinessState.ACCEPTING_TRAFFIC` follow?', ['The runners', 'The banner', 'The creation of the first bean', 'The reading of the configuration'], 0, 'Long runners delay readiness.'],
  ['m', 'What happens on SIGTERM with graceful shutdown?', ['The JVM ends at once', 'Nothing', 'No new requests are accepted, running ones may finish within a time limit', 'The port stays open forever'], 2, 'The default since Boot 3.4.'],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
@Configuration
public class Main {
  Main() { System.out.print("A "); }
  @Bean @Order(2) CommandLineRunner x() { return a -> System.out.print("B "); }
  @Bean @Order(1) CommandLineRunner y() { return a -> System.out.print("C "); }
  public static void main(String[] args) {
    new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run().close();
    System.out.println("D");
  }
}`, ['A B C D', 'C B A D', 'D A C B ', 'A C B D'], 3, 'First the beans, then the runners by @Order, then run returns.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
@Configuration
public class Main {
  @Bean CommandLineRunner r() { return a -> { throw new IllegalStateException("import"); }; }
  public static void main(String[] args) {
    try { new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run(); System.out.println("running"); }
    catch (IllegalStateException e) { System.out.println("stopped: " + e.getMessage()); }
  }
}`, ['running', 'stopped: import', 'stopped: null', 'running and a log line'], 1, 'An exception in a runner comes out of run().', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.DefaultApplicationArguments;
public class Main {
  public static void main(String[] args) {
    var a = new DefaultApplicationArguments("--a=1", "--a=2", "--b", "c=3");
    System.out.println(a.getOptionValues("a") + " " + a.getOptionValues("b") + " " + a.getOptionValues("c") + " " + a.getNonOptionArgs());
  }
}`, ['[1, 2] [] null [c=3]', '[2] null [3] []', '[1, 2] null [3] [c=3]', '[1] [true] null [c=3]'], 0, 'Only -- makes an option; without a value the list is empty, unknown options are null.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.event.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
@Configuration
public class Main {
  @EventListener void a(ApplicationStartingEvent e) { System.out.print("starting "); }
  @EventListener void b(ApplicationStartedEvent e) { System.out.print("started "); }
  @EventListener void c(ApplicationReadyEvent e) { System.out.print("ready "); }
  public static void main(String[] args) {
    new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run().close();
  }
}`, ['starting started ready ', 'ready started ', 'started ready ', 'ready '], 2, 'At the starting event the bean does not exist yet.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
@Configuration
public class Main {
  @Bean ExitCodeGenerator a() { return () -> 2; }
  @Bean ExitCodeGenerator b() { return () -> 5; }
  public static void main(String[] args) {
    var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run();
    System.out.println(SpringApplication.exit(c) + " " + c.isActive());
  }
}`, ['2 true', '7 false', '5 false', '2 false'], 3, 'The first code other than zero counts (in @Order sequence), and the context is closed.', { lib: 'Spring Boot 4.2' }],
  ['o', `import org.slf4j.*;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Configuration;
@Configuration
public class Main {
  public static void main(String[] args) {
    new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).properties("logging.pattern.console=%level %msg%n")
        .run("--logging.level.root=error", "--logging.level.shop=warn", "--logging.level.shop.pay=debug").close();
    LoggerFactory.getLogger("shop.Cart").info("1");
    LoggerFactory.getLogger("shop.Cart").warn("2");
    LoggerFactory.getLogger("shop.pay.Card").debug("3");
    LoggerFactory.getLogger("shopping.List").warn("4");
  }
}`, ['INFO 1\nWARN 2\nDEBUG 3', 'WARN 2\nDEBUG 3', 'WARN 2\nDEBUG 3\nWARN 4', 'WARN 2'], 1, 'The nearest setting up the package counts; shopping is not below shop.', { lib: 'Spring Boot 4.2 with Logback' }],
  ['o', `import org.slf4j.*;
import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Configuration;
@Configuration
public class Main {
  static String price() { System.out.print("computed "); return "5"; }
  public static void main(String[] args) {
    new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run("--logging.level.root=error").close();
    Logger log = LoggerFactory.getLogger("shop");
    log.debug("price {}", price());
    log.atDebug().addArgument(() -> price()).log("price {}");
    System.out.println("end");
  }
}`, ['end', 'computed computed end', 'computed end', 'price 5 end'], 2, 'The placeholder saves building the text, not the call of the argument; only the supplier is lazy.', { lib: 'Spring Boot 4.2 with Logback' }],
  ['o', `ThreadLocal<String> mdc = new ThreadLocal<>();
var pool = java.util.concurrent.Executors.newFixedThreadPool(1);
pool.submit(() -> mdc.set("order 1")).get();               // forgets remove()
String second = pool.submit(() -> "log of request 2: " + mdc.get()).get();
pool.shutdown();
System.out.println(second);`, ['log of request 2: order 1', 'log of request 2: null', 'log of request 2: order 2', 'An exception'], 0, 'The pool thread still carries the value of the previous request.', { local: 'threads' }],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
import jakarta.annotation.*;
class Pool {
  @PostConstruct void open() { System.out.print("open "); }
  @PreDestroy void close() { System.out.print("close "); }
}
@Configuration
public class Main {
  @Bean Pool pool() { return new Pool(); }
  @Bean CommandLineRunner r() { return a -> { throw new IllegalStateException(); }; }
  public static void main(String[] args) {
    try { new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).run(); }
    catch (IllegalStateException e) { System.out.println("failed"); }
  }
}`, ['open failed', 'failed', 'open failed close', 'open close failed'], 3, 'With an error the context is closed before the exception leaves run().', { lib: 'Spring Boot 4.2' }],
  ['o', `Throwable t = new RuntimeException("bean a", new RuntimeException("bean b", new java.net.BindException("port in use")));
while (t.getCause() != null) t = t.getCause();
System.out.println(t.getClass().getSimpleName() + ": " + t.getMessage());`, ['RuntimeException: bean a', 'BindException: port in use', 'RuntimeException: bean b', 'BindException: null'], 1, 'The last cause is the interesting one; failure analyzers search the chain in this way.'],
  ['o', `import org.springframework.boot.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
class Slow { Slow() { System.out.print("slow "); } }
@Configuration
public class Main {
  @Bean Slow slow() { return new Slow(); }
  public static void main(String[] args) {
    try (var c = new SpringApplicationBuilder(Main.class).web(WebApplicationType.NONE).lazyInitialization(true).run()) {
      System.out.print("ready ");
      c.getBean(Slow.class);
    }
    System.out.println();
  }
}`, ['slow ready ', 'ready ', 'ready slow ', 'slow ready slow '], 2, 'Created only at first use: that is also where its errors appear.', { lib: 'Spring Boot 4.2' }],
  ['o', `List<String> log = new ArrayList<>();
Runnable ready = () -> log.add("ready");
List<Runnable> runners = List.of(() -> log.add("import"), () -> { throw new IllegalStateException("x"); }, () -> log.add("mail"));
try { runners.forEach(Runnable::run); ready.run(); } catch (IllegalStateException e) { log.add("failed"); }
System.out.println(log);`, ['[import, failed]', '[import, mail, failed]', '[import, failed, mail, ready]', '[failed]'], 0, 'The runners after the failed one are no longer executed, and the state ready is never reached.'],
  ['t', 'What happens in `SpringApplication.run`?', 'First the type of application is derived from the class path, and initializers and listeners are loaded. Then the Environment is prepared from config files, variables and arguments, logging is configured and the banner printed. The context is created and the sources are registered as definitions.\nrefresh() processes the configuration classes including auto-configuration, creates all singletons and starts the web server. Then the runners are executed, and finally the application reports readiness. Events are published between the phases. In case of an exception the context is closed, ApplicationFailedEvent fired and a failure analysis printed.'],
  ['t', '`@PostConstruct`, `ApplicationRunner` or `ApplicationReadyEvent`: when do you use which?', '@PostConstruct belongs to a single bean: checking settings, building an internal structure. At this time other beans may be missing, and the proxy of one’s own bean does not exist yet, so transactions and @Async do not work.\nApplicationRunner comes after the complete start but before readiness. That is right for work without which the application should not receive traffic; an exception prevents the start. ApplicationReadyEvent is for things that may run alongside, such as warming up caches, best in a separate thread. None of them is suitable for tasks that may only happen once in the cluster.'],
  ['t', 'How do you run something exactly once although the application has several instances?', 'Not in a runner, since this is executed in each replica, usually at the same time. For schema changes there are Flyway and Liquibase, which take a lock in the database, so the other instances wait and then find nothing left to do.\nOne-off data jobs I start as a separate Kubernetes job or pipeline step with the same image and another profile. For repeated tasks there is a lock such as ShedLock or a clustered Quartz. In any case I make the work idempotent: a lock can expire and a job be restarted, so running twice must do no damage.'],
  ['t', 'The application does not start. How do you proceed?', 'I read the end of the log: is there a block APPLICATION FAILED TO START, then description and action are usually enough. Without it I go to the last “Caused by” in the stack trace, and then upwards, to see which bean was concerned and who requested it.\nThe phase limits the causes: before the banner configuration or class path, during refresh beans, database or port, afterwards runners. Then I check what is different from the last working version: dependency, property, profile, environment. --debug supplies the condition report. If it only fails in the target environment, I compare /actuator/env or the variables.'],
  ['t', 'Start-up takes forty seconds. How do you find out why, and what can you do?', 'I measure: BufferingApplicationStartup with the startup endpoint shows each step with its duration; alternatively a flight recording or simply the gaps between the timestamps in the log. Frequently it is a single thing, such as a connection timeout, DNS, remote configuration or a runner that loads data.\nMeasures by cause: move work to a job or behind readiness, reduce entities or repositories with bootstrap-mode, narrow the component scan, throw out superfluous starters, initialize slow independent beans in the background. Afterwards general means: more CPU during start, the AOT cache, and in extreme cases a native image. Lazy initialization only conceals it.'],
  ['t', 'How is logging organized in Spring Boot?', 'The code uses the SLF4J API. Logback is the implementation; bridges redirect java.util.logging and Log4j calls there, and Spring itself logs via commons-logging to SLF4J. Boot configures it from the Environment: levels per logger or group, pattern, files, structured JSON output.\nLevels are inherited along the package names. For special requirements there is logback-spring.xml, which supports profiles. In containers one writes to stdout. Context such as a trace ID goes into the MDC; Micrometer Tracing does this automatically. At run time levels can be changed via the loggers endpoint, without a restart and limited to one instance.'],
  ['t', 'What rules do you follow when writing log messages?', 'Placeholders instead of concatenation, the exception as the last argument so that the stack trace is there, and identifiers such as the order number in the message or in the MDC. Either log or throw, not both, otherwise each error is in the log three times.\nLevels have a meaning: ERROR requires action, WARN is unusual but handled, INFO marks business events, DEBUG is for developers. No personal data, passwords or tokens. Not a log line per element in a hot loop. And texts stay stable, since alarms and searches depend on them; numbers that should be evaluated belong in metrics and not in logs.'],
  ['t', 'What does DevTools do, and why is it not suitable for production?', 'It watches the class path and restarts the context when compiled classes change. Two class loaders make it quick: libraries stay in the base loader, only the project’s classes are loaded again. In addition caches for templates and static files are switched off and some log settings changed.\nFor production it is unsuitable since it costs performance, its remote functions would be a security hole, and a restart at run time is not desired. The build plugins therefore leave it out of the executable jar, and it is declared optional. For a class loader reason odd ClassCastExceptions may occur, for example with serialized objects in a cache.'],
  ['t', 'Explain graceful shutdown and the closing phase of a Boot application.', 'When the process receives SIGTERM, the JVM runs the shutdown hook registered by Boot. The readiness state changes to refusing traffic, the web server accepts no new requests and waits until running ones are finished, at most for the time in spring.lifecycle.timeout-per-shutdown-phase, by default 30 seconds.\nThen lifecycle beans are stopped in phases and singletons destroyed in the reverse order of their dependencies: first the services, then the connection pool. The grace period of Kubernetes must be longer than this limit, and a short wait before the end helps since the load balancer needs time to notice. With kill -9 nothing of this happens.'],
  ['t', 'How do you write a batch program with Spring Boot that a scheduler can rely on?', 'Without a web server (web-application-type none) with an ApplicationRunner that reads parsed arguments. Success and kinds of failure are expressed by exit codes: an ExitCodeGenerator bean or an exception which implements it. The main method ends with System.exit(SpringApplication.exit(run(…))).\nThe scheduler, such as a Kubernetes job, evaluates the code and repeats if necessary. So the work must be repeatable: process in sections, remember progress, use idempotent writes. Logs go to stdout with the run’s ID. Also make sure that no non-daemon thread of a pool keeps the JVM alive. For large amounts with restart there is Spring Batch.'],
  ['c', 'The startup in miniature', 'Write class `Starter` with `static List<String> run(Map<String, Runnable> beans, List<Runnable> runners)`: log `"starting"`, then create each bean in order (`Runnable.run()`, log `"+name"`), log `"started"`, execute the runners, log `"ready"`. If something throws a `RuntimeException`: log `"failed"`, and then close the beans created so far in **reverse** order (`"-name"`).', `import java.util.*;
class Starter {
  static List<String> run(Map<String, Runnable> beans, List<Runnable> runners) {
    List<String> log = new ArrayList<>(List.of("starting"));
    beans.forEach((n, b) -> { b.run(); log.add("+" + n); });
    log.add("started"); log.add("ready");
    runners.forEach(Runnable::run);
    return log;
  }
}`, `Runnable ok = () -> {}, bad = () -> { throw new IllegalStateException(); };
Map<String, Runnable> beans = new LinkedHashMap<>(); beans.put("db", ok); beans.put("repo", ok);
List<String> seen = new ArrayList<>();
checkEq(List.of("starting", "+db", "+repo", "started", "ready"), Starter.run(beans, List.of(() -> seen.add("r"))), "good");
checkEq(1, seen.size(), "runner executed");
checkEq(List.of("starting", "+db", "+repo", "started", "failed", "-repo", "-db"), Starter.run(beans, List.of(bad, () -> seen.add("never"))), "runner fails");
checkEq(1, seen.size(), "no further runner");
beans.put("server", bad);
checkEq(List.of("starting", "+db", "+repo", "failed", "-repo", "-db"), Starter.run(beans, List.of()), "bean fails");`, `import java.util.*;
class Starter {
  static List<String> run(Map<String, Runnable> beans, List<Runnable> runners) {
    List<String> log = new ArrayList<>(List.of("starting"));
    Deque<String> created = new ArrayDeque<>();
    try {
      beans.forEach((n, b) -> { b.run(); created.push(n); log.add("+" + n); });
      log.add("started");
      runners.forEach(Runnable::run);
      log.add("ready");
    } catch (RuntimeException e) {
      log.add("failed");
      while (!created.isEmpty()) log.add("-" + created.pop());
    }
    return log;
  }
}`],
  ['c', 'Log levels', 'Write class `Levels` with `static boolean enabled(Map<String, String> config, String logger, String level)`: the effective level of a logger is that of its longest configured prefix on package boundaries, otherwise `root`, otherwise `INFO`. Order: TRACE < DEBUG < INFO < WARN < ERROR < OFF. Upper and lower case of the levels does not matter.', `import java.util.*;
class Levels {
  static boolean enabled(Map<String, String> config, String logger, String level) {
    for (var e : config.entrySet()) if (logger.startsWith(e.getKey())) return e.getValue().equals(level);
    return false;
  }
}`, `var c = Map.of("root", "warn", "shop", "info", "shop.pay", "DEBUG", "shop.pay.Card", "off");
check(Levels.enabled(c, "shop.pay.Paypal", "debug"), "debug by package");
check(!Levels.enabled(c, "shop.pay.Card", "ERROR"), "off");
check(Levels.enabled(c, "shop.Cart", "WARN"), "more severe is enabled too");
check(!Levels.enabled(c, "shop.Cart", "DEBUG"), "less severe is not");
check(!Levels.enabled(c, "shopping.List", "INFO"), "shopping is not below shop");
check(Levels.enabled(Map.of(), "x", "INFO") && !Levels.enabled(Map.of(), "x", "DEBUG"), "default INFO");`, `import java.util.*;
class Levels {
  private static final List<String> ORDER = List.of("TRACE", "DEBUG", "INFO", "WARN", "ERROR", "OFF");
  static boolean enabled(Map<String, String> config, String logger, String level) {
    return rank(level) >= rank(effective(config, logger));
  }
  private static String effective(Map<String, String> config, String logger) {
    for (String name = logger; ; name = name.substring(0, name.lastIndexOf('.'))) {
      if (config.containsKey(name)) return config.get(name);
      if (name.lastIndexOf('.') < 0) return config.getOrDefault("root", "INFO");
    }
  }
  private static int rank(String level) { return ORDER.indexOf(level.toUpperCase(Locale.ROOT)); }
}`],
  ['c', 'Parse arguments', 'Write class `Args` with constructor `Args(String... raw)` and the methods `List<String> values(String option)` (all values of `--option=value` in order; `--option` without a value gives an empty list; unknown option: `null`) and `List<String> rest()` (everything that does not begin with `--`). A value may contain `=`.', `import java.util.*;
class Args {
  private final String[] raw;
  Args(String... raw) { this.raw = raw; }
  List<String> values(String option) {
    for (String r : raw) if (r.startsWith("--" + option)) return List.of(r.split("=")[1]);
    return null;
  }
  List<String> rest() { return List.of(); }
}`, `Args a = new Args("--file=a.csv", "import", "--file=b.csv", "--dry", "--query=x=1", "-v", "--filename=z");
checkEq(List.of("a.csv", "b.csv"), a.values("file"), "both, without filename");
checkEq(List.of(), a.values("dry"), "switch");
checkEq(List.of("x=1"), a.values("query"), "value with =");
checkEq(null, a.values("nope"), "unknown");
checkEq(List.of("import", "-v"), a.rest(), "rest");`, `import java.util.*;
class Args {
  private final Map<String, List<String>> options = new LinkedHashMap<>();
  private final List<String> rest = new ArrayList<>();
  Args(String... raw) {
    for (String r : raw) {
      if (!r.startsWith("--")) { rest.add(r); continue; }
      int eq = r.indexOf('=');
      List<String> values = options.computeIfAbsent(r.substring(2, eq < 0 ? r.length() : eq), k -> new ArrayList<>());
      if (eq >= 0) values.add(r.substring(eq + 1));
    }
  }
  List<String> values(String option) { return options.get(option); }
  List<String> rest() { return rest; }
}`],
],

'packaging-deploy': [
  ['m', 'Where are the libraries in an executable Boot jar?', ['Unpacked at the root', 'In META-INF', 'As whole jars in BOOT-INF/lib', 'In ~/.m2'], 2, 'Each library stays intact.'],
  ['m', 'What does the `JarLauncher` do?', ['It sets up a class loader for nested jars and calls the Start-Class', 'It compiles the application', 'It unpacks everything to /tmp', 'It starts Docker'], 0, 'The normal class loader cannot read jars within jars.'],
  ['m', 'Why can another project not simply use the executable jar as a library?', ['It is encrypted', 'It is too large', 'It has no manifest', 'The classes are in BOOT-INF/classes and not at the root'], 3, 'Deliver a normal jar, for example with the classifier exec for the executable one.'],
  ['m', 'What is the problem with a shaded jar for Spring?', ['It needs a JDK', 'Files of the same name, such as AutoConfiguration.imports, overwrite each other', 'It cannot be started', 'It is always larger'], 1, 'They would have to be merged by transformers.'],
  ['m', 'Which layer changes with practically every commit?', ['dependencies', 'spring-boot-loader', 'application', 'JRE'], 2, 'It should therefore be at the top.'],
  ['m', 'In which order are the layers copied into the image?', ['From rarely to frequently changed', 'Alphabetically', 'By size, largest at the top', 'It does not matter'], 0, 'A change renews all the layers above.'],
  ['m', 'Which command lists the layers in Boot 4.2?', ['jar tf shop.jar', 'java -Djarmode=layertools -jar shop.jar list', 'docker layers shop.jar', 'java -Djarmode=tools -jar shop.jar list-layers'], 3, 'layertools was removed in 4.1.'],
  ['m', 'Why `ENTRYPOINT ["java", …]` as an array?', ['It is quicker', 'Without it a shell is process 1 and does not pass SIGTERM on', 'Docker only knows arrays', 'For colours in the log'], 1, 'Otherwise no graceful shutdown takes place.'],
  ['m', 'What does `spring-boot:build-image` need?', ['A Dockerfile', 'Nothing', 'A Docker daemon', 'Kubernetes'], 2, 'The Dockerfile is superfluous; Buildpacks build in containers.'],
  ['m', 'What is special about Jib?', ['It builds and pushes images without a Docker daemon', 'It creates native images', 'It only works with Kotlin', 'It replaces Maven'], 0, 'Practical in CI jobs without privileges.'],
  ['m', 'How much of the container’s memory does the JVM use as maximum heap by default?', ['All of it', 'Half', '75%', 'A quarter'], 3, 'Adjust with -XX:MaxRAMPercentage.'],
  ['m', 'What does an AOT cache (JEP 483/514) contain?', ['Native machine code of the whole application', 'Loaded and linked classes of a training run', 'The HTTP cache', 'The bean instances'], 1, 'So the JVM need not read and check them again.'],
  ['m', 'What is `-Dspring.context.exit=onRefresh` for?', ['Restarting on changes', 'Faster shutdown', 'The program ends after the context has started: ideal for the training run', 'It prevents the start'], 2, 'No server process is left that one would have to stop.'],
  ['m', 'What is fixed at build time with Spring AOT?', ['Conditions and profiles that decide about beans', 'All property values', 'The port', 'The log level'], 0, 'Values can still be changed, the set of beans cannot.'],
  ['m', 'What is the main drawback of native images for a service that runs for weeks?', ['They cannot do HTTP', 'They need a JVM', 'They start slowly', 'Lower peak throughput without a JIT and long builds'], 3, 'The quick start hardly counts there.'],
  ['m', 'Why does GraalVM need hints about reflection?', ['For speed', 'Only what is recognized as reachable at build time gets into the program', 'For the licence', 'To save licences'], 1, 'The closed-world assumption.'],
  ['m', 'What is in the layer `snapshot-dependencies`?', ['Backups', 'Test libraries', 'Libraries whose version ends in -SNAPSHOT', 'Old versions'], 2, 'They change more often than released ones.'],
  ['m', 'What does exit code 143 mean?', ['The process was ended by SIGTERM (128 + 15)', 'Out of memory', 'Port in use', 'Wrong Java version'], 0, 'For a JVM a normal orderly end; 137 would be SIGKILL.'],
  ['m', 'Which is **not** a feature of a good image?', ['Non-root user', 'JRE instead of JDK', 'A fixed version of the base image', 'Sources and Maven in the final image'], 3, 'They belong in the build stage.'],
  ['m', 'What can Buildpacks do with a hole in the base image?', ['Nothing', 'Rebase: exchange the lower layers without a new build', 'Correct the Java code', 'Delete the image'], 1, 'Because the layers are separated by contract.'],
  ['o', `List<String> a = List.of("jre:25", "libs:1", "app:1"), b = List.of("jre:25", "libs:2", "app:1");
int i = 0; while (i < a.size() && a.get(i).equals(b.get(i))) i++;
System.out.println(b.subList(i, b.size()).stream().map(l -> l.split(":")[0]).toList());`, ['[libs]', '[jre, libs, app]', '[app]', '[libs, app]'], 3, 'app is unchanged, but lies above the changed layer.'],
  ['o', `import java.io.*;
import java.util.jar.*;
public class Main {
  public static void main(String[] args) throws IOException {
    var m = new Manifest(new ByteArrayInputStream("Manifest-Version: 1.0\\nMain-Class: x.JarLauncher\\nStart-Class: shop.App\\n".getBytes()));
    System.out.println(m.getMainAttributes().getValue(Attributes.Name.MAIN_CLASS) + " " + m.getMainAttributes().getValue("Start-Class"));
  }
}`, ['x.JarLauncher shop.App', 'shop.App shop.App', 'shop.App x.JarLauncher', 'null null'], 0, 'java -jar only looks at Main-Class; the launcher reads Start-Class.'],
  ['o', `import org.springframework.boot.loader.tools.*;
public class Main {
  public static void main(String[] args) {
    for (Layer l : Layers.IMPLICIT) System.out.print(l + " ");
  }
}`, ['application dependencies spring-boot-loader snapshot-dependencies ', 'dependencies spring-boot-loader snapshot-dependencies application ', 'dependencies snapshot-dependencies application ', 'application snapshot-dependencies spring-boot-loader dependencies '], 1, 'From rarely to frequently changed.', { lib: 'Spring Boot 4.2' }],
  ['o', `int signal = 15, kill = 9;
System.out.println((128 + signal) + " " + (128 + kill));`, ['15 9', '143 139', '143 137', '113 119'], 2, '143 = SIGTERM, 137 = SIGKILL, often by the OOM killer.'],
  ['o', `static String layer(String path) {
  if (path.startsWith("BOOT-INF/lib/")) return path.contains("SNAPSHOT") ? "snapshot" : "dependencies";
  return path.startsWith("org/springframework/boot/loader/") ? "loader" : "application";
}
System.out.println(layer("BOOT-INF/lib/x-1.0-SNAPSHOT.jar") + " " + layer("BOOT-INF/classes/a.class") + " " + layer("META-INF/MANIFEST.MF"));`, ['dependencies application loader', 'snapshot application loader', 'snapshot dependencies application', 'snapshot application application'], 3, 'What is neither library nor loader belongs to the application.'],
  ['o', `Map<String, String> shaded = new TreeMap<>();
for (var jar : List.of(Map.of("imports", "WebAuto"), Map.of("imports", "DataAuto"), Map.of("x.class", "X")))
  shaded.putAll(jar);                       // the naive fat jar: one folder for all
System.out.println(shaded);`, ['{imports=DataAuto, x.class=X}', '{imports=WebAuto, x.class=X}', '{imports=WebAuto,DataAuto, x.class=X}', 'An exception'], 0, 'One list of auto-configurations has silently disappeared.'],
  ['o', `import org.springframework.boot.loader.tools.*;
public class Main {
  public static void main(String[] args) {
    String a = new Layouts.Jar().getLauncherClassName(), b = new Layouts.War().getLauncherClassName();
    System.out.println(a.substring(a.lastIndexOf('.') + 1) + " " + b.substring(b.lastIndexOf('.') + 1) + " " + new Layouts.Jar().getLibraryLocation("x.jar", LibraryScope.COMPILE));
  }
}`, ['SpringApplication WarLauncher BOOT-INF/lib/', 'JarLauncher JarLauncher WEB-INF/lib/', 'JarLauncher WarLauncher BOOT-INF/lib/', 'JarLauncher WarLauncher lib/'], 2, 'An executable WAR has its own launcher and uses WEB-INF/lib.', { lib: 'Spring Boot 4.2' }],
  ['o', `long container = 2048;                      // MB
double percent = 75;
System.out.println(container / 4 + " " + (long) (container * percent / 100));`, ['2048 1536', '512 1536', '512 75', '1024 1536'], 1, 'The default is a quarter; with MaxRAMPercentage=75 it is 1.5 GB.'],
  ['o', `int size = 61, changed = 1, nodes = 10, releases = 50;
System.out.println(size * nodes * releases / 1000 + " GB, " + changed * nodes * releases + " MB");`, ['30500 GB, 500 MB', '30 GB, 500 MB', '61 GB, 50 MB', '3 GB, 500 MB'], 1, 'Layers save a factor of 61 here.'],
  ['o', `String v = System.getProperty("spring.context.exit", "not set");
System.setProperty("spring.context.exit", "onRefresh");
System.out.println(v + " " + Boolean.getBoolean("spring.aot.enabled"));`, ['onRefresh false', 'not set null', 'not set true', 'not set false'], 3, 'Both switches are ordinary system properties.'],
  ['o', `import java.util.*;
import java.util.zip.*;
import java.io.*;
public class Main {
  public static void main(String[] args) throws IOException {
    byte[] inner = new byte[10_000];                                         // stands for a library
    var bytes = new ByteArrayOutputStream();
    try (var zip = new ZipOutputStream(bytes)) {
      var e = new ZipEntry("BOOT-INF/lib/a.jar"); e.setMethod(ZipEntry.STORED); e.setSize(inner.length);
      var crc = new CRC32(); crc.update(inner); e.setCrc(crc.getValue());
      zip.putNextEntry(e); zip.write(inner); zip.closeEntry();
    }
    System.out.println(bytes.size() > 10_000);
  }
}`, ['true', 'false', 'A ZipException', 'An IOException'], 0, 'STORED means uncompressed: so the loader can jump into the nested jar.'],
  ['o', `String before = "libs:3.1.9|app:v1", after = "libs:3.1.9|app:v2";
String[] a = before.split("\\\\|"), b = after.split("\\\\|");
System.out.println(a[0].hashCode() == b[0].hashCode() ? "libs reused" : "libs new");
System.out.println(before.hashCode() == after.hashCode() ? "jar reused" : "jar new");`, ['libs new\njar new', 'libs reused\njar reused', 'libs reused\njar new', 'libs new\njar reused'], 2, 'One checksum for everything makes everything new; separated, only the changed part is.'],
  ['t', 'How does an executable Spring Boot jar work?', 'The plugin repackages the normal jar: its own classes are put in BOOT-INF/classes, the libraries as unchanged, uncompressed jars in BOOT-INF/lib, and the classes of the loader at the root. In the manifest JarLauncher is the Main-Class and the application’s class the Start-Class.\nWith java -jar the JVM starts the launcher. It creates a class loader that can read nested jars and calls the main method of the Start-Class. The order of the class path is in classpath.idx. So one file is enough for delivery, the libraries remain recognizable and nothing is mixed, in contrast to a shaded jar.'],
  ['t', 'How do you build a good container image for a Boot application?', 'Two stages: in the first the jar is unpacked with jarmode=tools and extract --layers; the second is based on a JRE with a fixed version and copies dependencies, loader, snapshots and application in four steps. So only the topmost layer changes with a new version of the code.\nThen: an unprivileged user, the entrypoint as an array so that SIGTERM reaches the JVM, MaxRAMPercentage for the heap, no secrets in the image, and possibly an AOT cache created in the build. Alternatively Buildpacks or Jib create the same without a Dockerfile. The image is built once and receives its configuration through the environment.'],
  ['t', 'Compare Dockerfile, Buildpacks and Jib.', 'A Dockerfile gives complete control and is understood by everybody, but must be maintained: base image, layers, user, security updates. Buildpacks recognize the application and produce a well-structured image with JRE, memory calculation and non-root user; updates of the base are possible by rebase for many images at once. They need a daemon and the first build is slow.\nJib needs neither Dockerfile nor daemon and pushes layers directly to the registry, which makes it quick and suitable for unprivileged pipelines. I choose by the environment: special packages or company rules → Dockerfile, many uniform services → Buildpacks, quick CI without Docker → Jib.'],
  ['t', 'How can you shorten the start-up time of a Boot application?', 'First measure with the startup endpoint or a flight recording and remove causes: connection timeouts, loading in runners, unused starters, wide scans. Then the JVM: unpack the jar and use an AOT cache from a training run, in my experience about half the time, without restrictions on the code. More CPU during start also helps.\nSpring AOT moves the evaluation of configuration to the build, but fixes conditions. GraalVM native reaches milliseconds with much less memory, at the price of long builds, reflection hints and lower peak throughput. CRaC, restoring a snapshot of a running JVM, is another option on Linux. The order follows the effort.'],
  ['t', 'What is a GraalVM native image, and when does it pay off?', 'It is a machine program produced ahead of time from the bytecode, without a JVM. A static analysis from main determines all reachable classes and methods; only these are included. Reflection, resources, proxies and serialization must be known through configuration, which Spring AOT creates to a large extent.\nAdvantages: starts in milliseconds, low memory, small attack surface. Disadvantages: builds of several minutes with a lot of memory, per platform, no JIT and thus often lower peak performance, limited tools, and libraries without support. It pays off for functions, command-line tools, and services scaled to zero. For long-running services I prefer the JVM with an AOT cache.'],
  ['t', 'What does Spring AOT do, and which restrictions follow from it?', 'During the build the application context is prepared without creating beans. Spring evaluates scanning, configuration classes and conditions, and generates Java code with bean definitions, bytecode for proxies, and hint files for GraalVM. At start this code is used instead of the reflective processing.\nIt follows that the bean structure is fixed: active profiles must be known in the build, @ConditionalOnProperty has been decided, beans cannot be registered later according to the environment. Values of properties can still vary. Reflection of one’s own must be declared by RuntimeHints or @RegisterReflection. So tests should also run in AOT mode, in order to find such cases.'],
  ['t', 'Why is the order of the layers in an image important?', 'A layer is identified by the checksum of its content and is based on the one below. If one changes, all following ones have to be built again and transferred, since they refer to it. Layers which are the same already exist in the registry and on the nodes.\nSo what changes rarely belongs at the bottom: operating system, JRE, libraries; and the application at the top. With a fat jar in one layer each commit transfers sixty megabytes or more to every node, with layers often less than one. This shortens builds, rollouts and the time until a new pod is ready. The same principle applies to the build: first the pom, then the sources.'],
  ['t', 'What must an application observe in order to run well in Kubernetes?', 'Configuration from environment and mounted files, no state on the local disk, logs to stdout. Liveness and readiness must be separated, and readiness should only be reported after start-up work is finished. On SIGTERM it finishes running requests; terminationGracePeriodSeconds has to be longer than the shutdown phase.\nThe JVM must fit its limits: heap as a percentage of the memory, reserve for metaspace, threads and buffers, otherwise the OOM killer ends it with 137. CPU limits slow down the start and the JIT. Several instances run at the same time: no work in runners that may only happen once, and migrations must be compatible with the old version.'],
  ['t', 'Someone wants to use your service’s jar as a library. What do you advise?', 'The repackaged jar is not suitable: the classes are in BOOT-INF/classes and are not found, and it would bring an entire server. Technically one can deliver both by configuring the classifier exec for the executable jar and publishing the normal one as the main artifact.\nBetter is the question what is really needed. If it is data types of the interface, they belong in a small module of their own without dependencies, or are generated from the OpenAPI description. If it is logic, a library module is suitable which both use. Binding services together through a complete application jar couples their releases and versions, precisely what one wants to avoid with separate services.'],
  ['t', 'How do AOT cache, Spring AOT and native image differ?', 'The AOT cache belongs to the JVM: it stores classes already parsed and linked, and since JDK 25 profiles as well, from a training run. The program stays the same; if the cache does not fit, the JVM simply starts normally. Spring AOT belongs to the framework: it generates code for bean definitions in the build and can be used on the JVM as well as for native images.\nA native image replaces the JVM with a machine program and needs Spring AOT as a preparation. Restrictions increase in this order: none, fixed conditions, closed world. So does the effort. The first two can be combined, and that is enough for most services.'],
  ['c', 'Assign layers', 'Write class `LayerIndex` with `static Map<String, List<String>> index(List<String> entries)`: assign the paths to the layers `dependencies`, `spring-boot-loader`, `snapshot-dependencies`, `application` (all four always present, in this order). Libraries are in `BOOT-INF/lib/`; those whose file name ends in `-SNAPSHOT.jar` are snapshots. Loader: below `org/springframework/boot/loader/`. Within a layer keep the order of input.', `import java.util.*;
class LayerIndex {
  static Map<String, List<String>> index(List<String> entries) {
    Map<String, List<String>> m = new TreeMap<>();
    for (String e : entries) m.computeIfAbsent(e.contains("lib") ? "dependencies" : "application", k -> new ArrayList<>()).add(e);
    return m;
  }
}`, `var r = LayerIndex.index(List.of("BOOT-INF/classes/lib/A.class", "BOOT-INF/lib/jackson-3.1.jar", "org/springframework/boot/loader/launch/JarLauncher.class", "BOOT-INF/lib/prices-2-SNAPSHOT.jar", "META-INF/MANIFEST.MF", "BOOT-INF/lib/SNAPSHOT-tools-1.0.jar"));
checkEq(List.of("dependencies", "spring-boot-loader", "snapshot-dependencies", "application"), new ArrayList<>(r.keySet()), "order of the layers");
checkEq(List.of("BOOT-INF/lib/jackson-3.1.jar", "BOOT-INF/lib/SNAPSHOT-tools-1.0.jar"), r.get("dependencies"), "released libraries");
checkEq(List.of("BOOT-INF/lib/prices-2-SNAPSHOT.jar"), r.get("snapshot-dependencies"), "snapshots");
checkEq(List.of("BOOT-INF/classes/lib/A.class", "META-INF/MANIFEST.MF"), r.get("application"), "rest");
checkEq(4, LayerIndex.index(List.of()).size(), "also when empty");`, `import java.util.*;
class LayerIndex {
  static Map<String, List<String>> index(List<String> entries) {
    Map<String, List<String>> m = new LinkedHashMap<>();
    for (String l : List.of("dependencies", "spring-boot-loader", "snapshot-dependencies", "application")) m.put(l, new ArrayList<>());
    for (String e : entries) m.get(layer(e)).add(e);
    return m;
  }
  private static String layer(String e) {
    if (e.startsWith("BOOT-INF/lib/")) return e.endsWith("-SNAPSHOT.jar") ? "snapshot-dependencies" : "dependencies";
    return e.startsWith("org/springframework/boot/loader/") ? "spring-boot-loader" : "application";
  }
}`],
  ['c', 'What must be transferred?', 'Write class `Push` with `static int megabytes(List<String> old, List<String> now)`: layers are strings `"name:checksum:megabytes"` from bottom to top. Return the sum of the megabytes of all layers of `now` that cannot be reused: from the first difference upwards everything is new.', `import java.util.*;
class Push {
  static int megabytes(List<String> old, List<String> now) {
    int sum = 0;
    for (String l : now) if (!old.contains(l)) sum += Integer.parseInt(l.split(":")[2]);
    return sum;
  }
}`, `var old = List.of("jre:a:90", "libs:b:60", "app:c:1");
checkEq(0, Push.megabytes(old, old), "nothing changed");
checkEq(1, Push.megabytes(old, List.of("jre:a:90", "libs:b:60", "app:d:1")), "only the app");
checkEq(61, Push.megabytes(old, List.of("jre:a:90", "libs:x:60", "app:c:1")), "app lies above");
checkEq(151, Push.megabytes(List.of(), old), "first time");
checkEq(5, Push.megabytes(old, List.of("jre:a:90", "libs:b:60", "app:c:1", "aot:e:5")), "additional layer");`, `import java.util.*;
class Push {
  static int megabytes(List<String> old, List<String> now) {
    int sum = 0;
    boolean changed = false;
    for (int i = 0; i < now.size(); i++) {
      changed |= i >= old.size() || !old.get(i).equals(now.get(i));
      if (changed) sum += Integer.parseInt(now.get(i).split(":")[2]);
    }
    return sum;
  }
}`],
  ['c', 'Merge service files', 'When shading, files with the same name must be merged. Write class `Shade` with `static Map<String, String> merge(List<Map<String, String>> jars)` (path → content): paths below `META-INF/services/` and those ending in `.imports` are joined line by line without duplicates and without empty lines (order of occurrence, separated by `\\n`). For all others: the same content is fine, different content leads to `IllegalStateException` with the path. Result sorted by path.', `import java.util.*;
class Shade {
  static Map<String, String> merge(List<Map<String, String>> jars) {
    Map<String, String> r = new TreeMap<>();
    for (var j : jars) r.putAll(j);
    return r;
  }
}`, `var a = Map.of("META-INF/spring/x.imports", "WebAuto\\nTaskAuto\\n", "a/A.class", "1", "LICENSE", "L");
var b = Map.of("META-INF/spring/x.imports", "DataAuto\\n\\nWebAuto", "b/B.class", "2", "LICENSE", "L", "META-INF/services/Driver", "Pg");
var r = Shade.merge(List.of(a, b));
checkEq("WebAuto\\nTaskAuto\\nDataAuto", r.get("META-INF/spring/x.imports"), "joined without duplicates");
checkEq(List.of("LICENSE", "META-INF/services/Driver", "META-INF/spring/x.imports", "a/A.class", "b/B.class"), new ArrayList<>(r.keySet()), "all files");
String m = ""; try { Shade.merge(List.of(Map.of("a/A.class", "1"), Map.of("a/A.class", "2"))); } catch (IllegalStateException e) { m = e.getMessage(); }
check(m.contains("a/A.class"), "conflict is reported");`, `import java.util.*;
class Shade {
  static Map<String, String> merge(List<Map<String, String>> jars) {
    Map<String, String> r = new TreeMap<>();
    for (var jar : jars) jar.forEach((path, content) -> {
      boolean list = path.startsWith("META-INF/services/") || path.endsWith(".imports");
      String old = r.get(path);
      if (list) r.put(path, lines(old == null ? content : old + "\\n" + content));
      else if (old != null && !old.equals(content)) throw new IllegalStateException("different versions of " + path);
      else r.put(path, content);
    });
    return r;
  }
  private static String lines(String text) {
    Set<String> set = new LinkedHashSet<>();
    for (String l : text.split("\\n")) if (!l.isBlank()) set.add(l.trim());
    return String.join("\\n", set);
  }
}`],
],

'actuator': [
  ['m', 'Which endpoints are reachable over HTTP by default?', ['All', 'health and env', 'None', 'Only health'], 3, 'Extend the list with management.endpoints.web.exposure.include.'],
  ['m', 'What happens when the liveness probe fails repeatedly?', ['The container is restarted', 'The pod gets no traffic', 'A mail is sent', 'Nothing'], 0, 'So it may only fail if a restart helps.'],
  ['m', 'What happens when the readiness probe fails?', ['The container is restarted', 'The pod gets no traffic until it is ready again', 'The deployment is deleted', 'The JVM makes a heap dump'], 1, 'The process goes on running.'],
  ['m', 'Which HTTP status does `/actuator/health` give with DOWN?', ['200', '404', '503', '500'], 2, 'Load balancers evaluate the number.'],
  ['m', 'Why does the database not belong in the liveness probe?', ['It is too quick', 'It is not allowed technically', 'It has its own probe', 'If it fails, all instances are restarted in vain, and afterwards they overload it'], 3, 'A hiccup becomes an outage.'],
  ['m', 'A bean implements `HealthIndicator` directly and throws an exception. What does the health endpoint answer?', ['200 UP', '500', '404', '200 UNKNOWN'], 1, 'AbstractHealthIndicator would turn it into DOWN.'],
  ['m', 'Which meter is suitable for “number of orders placed”?', ['Counter', 'Gauge', 'Timer', 'Thread dump'], 0, 'It only goes up; the rate is calculated by the monitoring.'],
  ['m', 'Which meter is suitable for “current length of the queue”?', ['Counter', 'Timer', 'Gauge', 'Health'], 2, 'A value that goes up and down.'],
  ['m', 'What do tags with many different values cause?', ['Better statistics', 'A very large number of time series and lack of memory', 'An exception', 'Nothing'], 1, 'Each combination is a series of its own.'],
  ['m', 'Which `uri` tag does Boot use for a request to `/prices/7`?', ['/prices/7', '/prices', 'None', '/prices/{article}'], 3, 'The template keeps the number of values small.'],
  ['m', 'Why can p95 values of several instances not be averaged?', ['They are too large', 'They are strings', 'A percentile does not result from percentiles; histograms are needed', 'It is possible without problems'], 2, 'Send histograms and calculate over all.'],
  ['m', 'What does `include=*` do with `heapdump` in Boot 4?', ['It stays unreachable, because its access is none by default', 'It becomes reachable', 'It is deleted', 'The start fails'], 0, 'It additionally has to be allowed by management.endpoint.heapdump.access.'],
  ['m', 'What is the effect of `management.server.port=9090`?', ['The application changes to 9090', 'Metrics are sent to 9090', 'Nothing without Security', 'Actuator is reachable on 9090 only, no longer on the main port'], 3, 'This port is not published outside.'],
  ['m', 'How do you change a log level at run time?', ['GET /actuator/env', 'POST /actuator/loggers/<name> with configuredLevel', 'DELETE /actuator/info', 'Only with a restart'], 1, 'Effective in this one instance until it restarts.'],
  ['m', 'Which annotation makes a method of an `@Endpoint` reachable by POST?', ['@WriteOperation', '@PostMapping', '@ReadOperation', '@Selector'], 0, 'Read = GET, Write = POST, Delete = DELETE.'],
  ['m', 'Which state results from UP, UNKNOWN and OUT_OF_SERVICE?', ['UP', 'UNKNOWN', 'OUT_OF_SERVICE', 'DOWN'], 2, 'The worst one counts: DOWN, OUT_OF_SERVICE, UP, UNKNOWN.'],
  ['m', 'What is the startup probe in Kubernetes for?', ['It replaces readiness', 'It gives slowly starting applications time before liveness begins', 'It starts the container', 'It measures metrics'], 1, 'Otherwise liveness would kill the application while it starts.'],
  ['m', 'How does Prometheus get the figures?', ['Boot sends them every minute', 'From the log', 'Through the database', 'It fetches /actuator/prometheus regularly'], 3, 'The pull principle.'],
  ['m', 'What do you see at `/actuator/env/payment.password` by default?', ['The sources and ****** instead of the value', 'The password', '500', 'The encrypted value'], 0, 'show-values is never by default.'],
  ['m', 'Why should a health indicator be quick?', ['Otherwise it costs money', 'Because of the GC', 'Probes have a short timeout and are asked every few seconds', 'It is called only once'], 2, 'Slow checks make the application look ill.'],
  ['o', `enum S { DOWN, OUT_OF_SERVICE, UP, UNKNOWN }
public class Main {
  public static void main(String[] args) {
    S worst = java.util.stream.Stream.of(S.UP, S.UNKNOWN, S.OUT_OF_SERVICE).min(java.util.Comparator.naturalOrder()).get();
    System.out.println(worst + " " + (worst.compareTo(S.UP) < 0 ? 503 : 200));
  }
}`, ['UNKNOWN 200', 'OUT_OF_SERVICE 503', 'UP 200', 'DOWN 503'], 1, 'Enums are ordered by their declaration: worst first.'],
  ['o', `import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
public class Main {
  public static void main(String[] args) {
    var r = new SimpleMeterRegistry();
    r.counter("orders", "pay", "card").increment();
    r.counter("orders", "pay", "card").increment();
    r.counter("orders", "pay", "cash").increment();
    System.out.println(r.find("orders").counters().size() + " " + r.get("orders").tag("pay", "card").counter().count());
  }
}`, ['3 1.0', '1 3.0', '2 2.0', '2 1.0'], 2, 'Name plus tags identify the meter; the same call finds the same one.', { lib: 'Micrometer (Actuator)' }],
  ['o', `import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.time.Duration;
import java.util.concurrent.TimeUnit;
public class Main {
  public static void main(String[] args) {
    var t = new SimpleMeterRegistry().timer("call");
    t.record(Duration.ofMillis(10)); t.record(Duration.ofMillis(50));
    System.out.println(t.count() + " " + t.mean(TimeUnit.MILLISECONDS) + " " + t.max(TimeUnit.MILLISECONDS));
  }
}`, ['2 30.0 50.0', '2 60.0 50.0', '1 50.0 50.0', '2 10.0 50.0'], 0, 'A timer counts as well as adding up the durations.', { lib: 'Micrometer (Actuator)' }],
  ['o', `import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.util.*;
public class Main {
  public static void main(String[] args) {
    var r = new SimpleMeterRegistry();
    List<Integer> queue = new ArrayList<>(List.of(1, 2));
    Gauge.builder("queue", queue, List::size).register(r);
    queue.add(3); queue.add(4);
    System.out.println(r.get("queue").gauge().value());
  }
}`, ['2.0', '0.0', '3.0', '4.0'], 3, 'A gauge is read when it is asked, not when it is registered.', { lib: 'Micrometer (Actuator)' }],
  ['o', `import io.micrometer.core.instrument.*;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
public class Main {
  public static void main(String[] args) {
    var r = new SimpleMeterRegistry();
    for (int user = 0; user < 1000; user++) r.counter("login", "user", "" + user, "ok", "" + (user % 2 == 0)).increment();
    System.out.println(r.getMeters().size());
  }
}`, ['1', '1000', '2000', '2'], 1, 'One series per user: precisely what must not happen.', { lib: 'Micrometer (Actuator)' }],
  ['o', `import org.springframework.boot.health.contributor.*;
public class Main {
  public static void main(String[] args) {
    HealthIndicator bank = new AbstractHealthIndicator() {
      protected void doHealthCheck(Health.Builder b) { throw new IllegalStateException("timeout"); }
    };
    var h = bank.health();
    System.out.println(h.getStatus() + " " + h.getDetails().containsKey("error"));
  }
}`, ['UP false', 'An IllegalStateException', 'DOWN true', 'UNKNOWN true'], 2, 'The abstract class catches the exception and reports DOWN with the reason.', { lib: 'Spring Boot 4.2 Actuator' }],
  ['o', `List<Integer> ms = new ArrayList<>(Collections.nCopies(99, 10));
ms.add(5010);
Collections.sort(ms);
System.out.println(ms.stream().mapToInt(i -> i).average().getAsDouble() + " " + ms.get(49) + " " + ms.get(99));`, ['60.0 10 5010', '10.0 10 5010', '60.0 60 5010', '5010.0 10 10'], 0, 'Mean 60, median 10, maximum 5010: only the upper end shows the problem.'],
  ['o', `package shop;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import java.net.URI;
import java.net.http.*;
@SpringBootApplication
public class Main {
  public static void main(String[] args) throws Exception {
    try (var c = SpringApplication.run(Main.class, "--server.port=0")) {
      for (String p : new String[]{"health", "info", "env"}) {
        var u = URI.create("http://localhost:" + c.getEnvironment().getProperty("local.server.port") + "/actuator/" + p);
        System.out.print(HttpClient.newHttpClient().send(HttpRequest.newBuilder(u).build(), HttpResponse.BodyHandlers.ofString()).statusCode() + " ");
      }
    }
  }
}`, ['200 200 200 ', '200 200 404 ', '200 401 401 ', '200 404 404 '], 3, 'Not exposed means: as if it did not exist.', { lib: 'Spring Boot 4.2 Actuator' }],
  ['o', `int types = 5, countries = 20, states = 3, instances = 10;
System.out.println(types * countries * states * instances);`, ['38', '300', '3000', '30'], 2, 'Tag values multiply, and each instance adds its own.'],
  ['o', `Map<String, List<String>> groups = new TreeMap<>(Map.of("liveness", List.of("app"), "readiness", List.of("app", "db")));
Set<String> down = Set.of("db");
groups.forEach((g, m) -> System.out.print(g + "=" + (m.stream().anyMatch(down::contains) ? 503 : 200) + " "));`, ['liveness=503 readiness=503 ', 'liveness=200 readiness=503 ', 'liveness=200 readiness=200 ', 'liveness=503 readiness=200 '], 1, 'No traffic but no restart: the right reaction to a missing database.'],
  ['o', `double[] p95 = {100, 100, 1000};          // of three instances
long[] requests = {10_000, 10_000, 10};
System.out.println(Arrays.stream(p95).average().getAsDouble());`, ['100.0', '1000.0', '104.5', '400.0'], 3, '400 says nothing: the third instance hardly had any requests. Percentiles cannot be averaged.'],
  ['o', `import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
public class Main {
  public static void main(String[] args) {
    var r = new SimpleMeterRegistry();
    Counter c = Counter.builder("jobs").tag("result", "ok").register(r);
    c.increment(3);
    System.out.println(c.count() + " " + (r.find("jobs").tag("result", "failed").counter() == null));
  }
}`, ['3.0 true', '3 false', '1.0 true', '3.0 false'], 0, 'A series only exists after it has been registered; therefore create “failed” in advance for alarms.', { lib: 'Micrometer (Actuator)' }],
  ['t', 'What is Spring Boot Actuator and which endpoints do you use in practice?', 'Actuator adds endpoints for operation to an application: state, metrics, configuration, diagnosis. Only health is exposed by default. I use health with its groups liveness and readiness for the platform, prometheus for monitoring, info for version and commit, loggers to raise a level temporarily.\nFor debugging env, conditions, mappings, threaddump and startup help, usually only in test environments or behind a login. Endpoints of my own can be written with @Endpoint. I expose them individually on a separate management port and protect them with a role.'],
  ['t', 'Explain the difference between liveness and readiness with an example.', 'Liveness asks whether the process is so broken that only a restart helps, such as a deadlock or an exhausted heap. If it fails, Kubernetes kills the container. Readiness asks whether the instance can take requests now; if it fails, it only gets no traffic.\nExample: the database is unreachable for a minute. Restarting does not repair it; with the database in liveness all pods would restart simultaneously and overload the database when it returns. In readiness the pod pauses and comes back by itself. So liveness contains only internal state, and readiness only what is indispensable, and shared dependencies with caution.'],
  ['t', 'How do you write a good health indicator?', 'I extend AbstractHealthIndicator, so that exceptions become DOWN and the endpoint does not answer with 500. The check has a short timeout, clearly below that of the probe, or it only reads the result of a background task updated every few seconds, so many probes do not burden the remote system.\nIt has no side effects and reports helpful details, for example duration or error class, but nothing secret. Then I decide which group it belongs to: usually none of the probes but only the overall view, readiness if the instance is useless without it, never liveness. And I test both states.'],
  ['t', 'What is Micrometer, and which types of meters do you know?', 'Micrometer is an interface for metrics, comparable to SLF4J for logging. The code registers meters with a name and tags in a MeterRegistry; the implementation exports to Prometheus, Datadog and so on. Boot registers a lot itself: HTTP requests, JVM, pools, caches.\nCounter: grows only, for events. Gauge: reads a current value when asked, for sizes. Timer: number and duration of operations, optionally with histogram. DistributionSummary: the same for quantities such as payload size. LongTaskTimer: running long tasks. With the Observation API one instrumentation produces a metric and a trace at the same time.'],
  ['t', 'What is meant by cardinality of metrics, and why is it dangerous?', 'Cardinality is the number of different time series that result from the combinations of tag values. Each occupies memory in the application and in the monitoring system and slows down queries. With tags from small fixed sets, such as status, country or type of payment, this is harmless.\nIf someone puts in a user ID, an order number, a raw URL or an exception message, millions arise; the application has a memory leak, and Prometheus fails. Such details belong in logs and traces. Protection: use URL templates, review new tags, limit with a MeterFilter, and an alarm for the number of series per job.'],
  ['t', 'How do you secure Actuator endpoints?', 'First expose only what is used, named individually and never with an asterisk. heapdump and shutdown are closed by default, and should stay so, since a heap dump contains tokens, passwords and personal data. With access.max-permitted=read-only write operations can be forbidden globally.\nSecond a port of its own with management.server.port, which is neither in the ingress nor in the public service. Third authorization with Spring Security: a separate filter chain with EndpointRequest, health and info free, the rest only for a role. Details of health are shown when-authorized, and values in env stay masked.'],
  ['t', 'Your service is slow. How do you use metrics to find the cause?', 'I begin with the symptom: which endpoint, since when, p50 or only p99, all instances or one? http.server.requests by uri and status shows that. Then saturation: are Tomcat threads, the connection pool (active, pending), CPU or heap at their limit; how long are GC pauses?\nIf connections are waiting, I look for slow queries or long transactions; if an outgoing client is slow, its timer shows it. With a trace of a slow request I see in which section the time goes by. I correlate with deployments and traffic. Only then do I look into logs of the trace ID. So I go from outside to inside and do not change anything before the cause is known.'],
  ['t', 'Why are averages unsuitable for response times, and what do you use instead?', 'Response times are distributed asymmetrically: many quick ones and a few very slow ones. The average hides the latter, and nobody experiences the average value. One per cent of slow requests affects many more than one per cent of the users, since a page causes many requests.\nSo I look at percentiles: p50 for the typical, p95 and p99 for the slow ones. They are calculated in the monitoring from histograms, as percentiles of individual instances cannot be combined. Service level objectives are defined accordingly: 99% of the requests below 300 ms over 30 days, with the rest as an error budget.'],
  ['t', 'What are the consequences of checking a shared dependency in readiness?', 'If the dependency fails, all instances become unready at the same time. The service disappears from the load balancer, and callers get a connection error or a 503 from the gateway. Parts that would still work without this dependency are gone as well, and upstream services may also become unready: the failure spreads.\nOften it is better to remain ready and react per request: an answer from the cache, a reduced function, or a clean error with Retry-After, with a circuit breaker in front. In readiness belongs what concerns only this instance, for example a warmed-up cache or an own connection that has not yet been established.'],
  ['t', 'How do you write your own Actuator endpoint, and when does it make sense?', 'A bean with @Endpoint(id = "features") and methods with @ReadOperation, @WriteOperation or @DeleteOperation. Parameters come from the query or body, and path segments with @Selector. Exposure, access rules and JMX then work as with the built-in ones.\nIt makes sense for operational functions: showing or switching feature flags, emptying an internal cache, showing the state of a job. It is not a replacement for an API: business functions belong in controllers with proper authorization. And one must remember that a call reaches one instance only. If all are to change, a common store or message is necessary.'],
  ['c', 'Aggregate health', 'Write class `Health` with `static String overall(Map<String, String> parts, List<String> group)`: take only the components of the group (unknown names: `IllegalArgumentException` with the name), and determine the worst state in the order `DOWN`, `OUT_OF_SERVICE`, `UP`, `UNKNOWN`. Return `"<state> <http>"`: 503 for the first two, otherwise 200. Empty group: `"UNKNOWN 200"`.', `import java.util.*;
class Health {
  static String overall(Map<String, String> parts, List<String> group) {
    return parts.containsValue("DOWN") ? "DOWN 503" : "UP 200";
  }
}`, `var p = Map.of("app", "UP", "db", "DOWN", "mail", "OUT_OF_SERVICE", "x", "UNKNOWN");
checkEq("UP 200", Health.overall(p, List.of("app")), "liveness");
checkEq("DOWN 503", Health.overall(p, List.of("mail", "app", "db")), "worst");
checkEq("OUT_OF_SERVICE 503", Health.overall(p, List.of("app", "mail")), "out of service");
checkEq("UP 200", Health.overall(p, List.of("x", "app")), "unknown is milder than up");
checkEq("UNKNOWN 200", Health.overall(p, List.of()), "empty");
String m = ""; try { Health.overall(p, List.of("dbb")); } catch (IllegalArgumentException e) { m = e.getMessage(); }
check(m.contains("dbb"), "typo in the group");`, `import java.util.*;
class Health {
  private static final List<String> ORDER = List.of("DOWN", "OUT_OF_SERVICE", "UP", "UNKNOWN");
  static String overall(Map<String, String> parts, List<String> group) {
    int worst = ORDER.size() - 1;
    for (String name : group) {
      String state = parts.get(name);
      if (state == null) throw new IllegalArgumentException("unknown health component " + name);
      worst = Math.min(worst, ORDER.indexOf(state));
    }
    return ORDER.get(worst) + (worst < 2 ? " 503" : " 200");
  }
}`],
  ['c', 'Histogram and percentile', 'Write class `Histogram` with constructor `Histogram(int... limits)` (ascending upper limits in ms), `void record(int ms)`, `Histogram plus(Histogram other)` (a new one with the sums; same limits) and `int percentile(double p)`: the smallest limit up to which at least the share `p` of all values is included; `Integer.MAX_VALUE` if it lies above the last limit. Without values: 0.', `import java.util.*;
class Histogram {
  final int[] limits;
  final List<Integer> values = new ArrayList<>();
  Histogram(int... limits) { this.limits = limits; }
  void record(int ms) { values.add(ms); }
  Histogram plus(Histogram other) { return this; }
  int percentile(double p) { return (int) values.stream().mapToInt(i -> i).average().orElse(0); }
}`, `Histogram a = new Histogram(10, 50, 100, 1000), b = new Histogram(10, 50, 100, 1000);
checkEq(0, a.percentile(0.5), "empty");
for (int i = 0; i < 95; i++) a.record(10);
for (int i = 0; i < 5; i++) a.record(700);
checkEq(10, a.percentile(0.95), "95 of 100 are at most 10");
checkEq(1000, a.percentile(0.99), "p99");
for (int i = 0; i < 100; i++) b.record(60);
checkEq(100, a.plus(b).percentile(0.5), "over both instances");
checkEq(10, a.percentile(0.5), "a is unchanged");
b.record(5000); checkEq(Integer.MAX_VALUE, b.percentile(1.0), "above the last limit");`, `import java.util.*;
class Histogram {
  private final int[] limits;
  private final long[] counts;                 // the last one: above all limits
  Histogram(int... limits) { this.limits = limits; this.counts = new long[limits.length + 1]; }
  void record(int ms) {
    int i = 0;
    while (i < limits.length && ms > limits[i]) i++;
    counts[i]++;
  }
  Histogram plus(Histogram other) {
    Histogram r = new Histogram(limits);
    for (int i = 0; i < counts.length; i++) r.counts[i] = counts[i] + other.counts[i];
    return r;
  }
  int percentile(double p) {
    long total = Arrays.stream(counts).sum(), seen = 0;
    if (total == 0) return 0;
    for (int i = 0; i < limits.length; i++) {
      seen += counts[i];
      if (seen >= p * total - 1e-9) return limits[i];
    }
    return Integer.MAX_VALUE;
  }
}`],
  ['c', 'Limit the tags', 'Write class `Meters` with constructor `Meters(int maxSeries)` and the methods `void count(String name, String tag)` and `Map<String, Long> values()` (sorted, key `name{tag}`). Per name at most `maxSeries` different tag values get their own series; further new values are counted under `name{other}` (which does not count towards the limit).', `import java.util.*;
class Meters {
  private final Map<String, Long> m = new TreeMap<>();
  Meters(int maxSeries) {}
  void count(String name, String tag) { m.merge(name + "{" + tag + "}", 1L, Long::sum); }
  Map<String, Long> values() { return m; }
}`, `Meters m = new Meters(2);
for (String t : List.of("card", "cash", "u17", "card", "u18", "u17")) m.count("pay", t);
m.count("login", "u17");
checkEq("{login{u17}=1, pay{card}=2, pay{cash}=1, pay{other}=3}", m.values().toString(), "limit per name");
for (int i = 0; i < 1000; i++) m.count("login", "x" + i);
checkEq(6, m.values().size(), "does not grow without limit");
checkEq(999L, m.values().get("login{other}"), "nothing is lost");`, `import java.util.*;
class Meters {
  private final int max;
  private final Map<String, Set<String>> tags = new HashMap<>();
  private final Map<String, Long> values = new TreeMap<>();
  Meters(int maxSeries) { this.max = maxSeries; }
  void count(String name, String tag) {
    Set<String> known = tags.computeIfAbsent(name, k -> new HashSet<>());
    if (!known.contains(tag)) {
      if (known.size() < max) known.add(tag);
      else tag = "other";
    }
    values.merge(name + "{" + tag + "}", 1L, Long::sum);
  }
  Map<String, Long> values() { return values; }
}`],
],

'boot-migration': [
  ['m', 'What is the recommended way from Boot 2.7 to 4?', ['Directly to 4.2', 'Over 3.0 and the last 3.x, each step live', 'Rewrite the application', 'Only exchange the jar'], 1, 'So each error belongs to one change.'],
  ['m', 'Which package was renamed with Jakarta EE 9?', ['javax.crypto', 'javax.sql', 'javax.net.ssl', 'javax.persistence'], 3, 'The other three belong to the JDK.'],
  ['m', 'What happens to the property `spring.redis.host` in Boot 3?', ['It is ignored without an error', 'It works as before', 'The start fails', 'It is converted'], 0, 'It is called spring.data.redis.host; the properties migrator reports this.'],
  ['m', 'Where does Jackson 3 keep `ObjectMapper` and `JsonMapper`?', ['com.fasterxml.jackson.databind', 'jakarta.json', 'tools.jackson.databind', 'org.springframework.json'], 2, 'Only the annotations kept their old package.'],
  ['m', 'How do you change a setting on a finished Jackson 3 `JsonMapper`?', ['mapper.configure(…)', 'With `mapper.rebuild()…build()`: a new mapper', 'By reflection', 'Not at all'], 1, 'It is immutable and so safe to share.'],
  ['m', 'Which kind of exceptions does Jackson 3 throw?', ['Unchecked (JacksonException)', 'IOException', 'JsonProcessingException, checked', 'None'], 0, 'A catch for IOException no longer catches them.'],
  ['m', 'How does Jackson 3 write an enum with an overridden `toString()` by default?', ['As a number', 'With name()', 'As null', 'With toString()'], 3, 'A silent change of the interface.'],
  ['m', 'What does Jackson 3 do with a missing `int` component of a record?', ['Sets it to 0', 'Sets it to -1', 'Reports an error', 'Ignores the record'], 2, 'FAIL_ON_NULL_FOR_PRIMITIVES is on.'],
  ['m', 'What replaces `@MockBean` in Boot 4?', ['@Mock', '@MockitoBean from the Spring Framework', '@InjectMocks', '@FakeBean'], 1, 'Available since Framework 6.2, so change it before the leap.'],
  ['m', 'What does `spring-boot-starter-classic` do?', ['It brings all modules, as before 4.0, as a transitional help', 'It activates Boot 2', 'It starts Tomcat 9', 'It switches Jackson 2 on'], 0, 'The goal are the single starters.'],
  ['m', 'What does `@NullMarked` on a package mean?', ['Everything may be null', 'Null is checked at run time', 'Fields are initialized with null', 'Types are non-null unless marked with @Nullable'], 3, 'Tools such as NullAway check it when compiling.'],
  ['m', 'What does `String @Nullable []` mean in JSpecify?', ['The elements may be null', 'Both may be null', 'The array may be null, its elements not', 'A syntax error'], 2, 'The annotation belongs to the part it stands directly in front of.'],
  ['m', 'Why does `/orders/` give 404 since Boot 3 although `@GetMapping("/orders")` exists?', ['The trailing slash no longer matches', 'Tomcat forbids it', 'The controller is missing', 'Because of jakarta'], 0, 'Add the second path or redirect explicitly.'],
  ['m', 'What does OpenRewrite do better than search and replace?', ['It is quicker', 'It works on the syntax tree with type information', 'It needs no tests', 'It updates the database'], 1, 'So it distinguishes javax.sql from javax.persistence.'],
  ['m', 'What does `spring-boot-docker-compose` do at the start of the application?', ['It builds an image of the application', 'It deploys to production', 'It installs Docker', 'It starts the services of compose.yaml and configures the connections'], 3, 'In the packaged jar the module is missing.'],
  ['m', 'What is `@ServiceConnection` on a Testcontainers bean good for?', ['It opens a VPN', 'It starts the container more quickly', 'Boot takes URL, user and password from the container', 'It replaces the driver'], 2, 'No @DynamicPropertySource necessary.'],
  ['m', 'Which is the greatest risk of a framework migration?', ['Behaviour that changes without an error message', 'Compile errors', 'The new logo', 'Longer names'], 0, 'Tests at the edges find it: HTTP, JSON, SQL.'],
  ['m', 'Why should the framework update and a schema change not be in the same release?', ['Flyway forbids it', 'The way back would be blocked', 'It takes too long', 'Because of the licence'], 1, 'The old version must still work with the database.'],
  ['m', 'What happened to `RestTemplate` in Framework 7.1?', ['It was removed', 'It became reactive', 'Nothing', 'It is deprecated; use RestClient'], 3, 'RestClient has been there since 6.1.'],
  ['m', 'Which Java version does Boot 4 require at least?', ['21', '25', '17', '11'], 2, 'The same as Boot 3.'],
  ['o', `String code = "import javax.sql.DataSource; import javax.persistence.Entity;";
System.out.println(code.replace("javax.", "jakarta."));`, ['import javax.sql.DataSource; import jakarta.persistence.Entity;', 'import jakarta.sql.DataSource; import jakarta.persistence.Entity;', 'import jakarta.sql.DataSource; import javax.persistence.Entity;', 'A compile error'], 1, 'The blind replacement invents jakarta.sql, which does not exist.'],
  ['o', `import tools.jackson.databind.json.JsonMapper;
public class Main {
  public static class P { public String name = "x"; public int age = 1; }
  record R(String name, int age) {}
  public static void main(String[] args) {
    var m = JsonMapper.builder().build();
    System.out.println(m.writeValueAsString(new P()) + " " + m.writeValueAsString(new R("x", 1)));
  }
}`, ['{"name":"x","age":1} {"name":"x","age":1}', '{"age":1,"name":"x"} {"age":1,"name":"x"}', '{"name":"x","age":1} {"age":1,"name":"x"}', '{"age":1,"name":"x"} {"name":"x","age":1}'], 3, 'Classes are sorted alphabetically, records keep the order of their components.', { lib: 'Spring Boot 4.2, Jackson 3' }],
  ['o', `import tools.jackson.databind.json.JsonMapper;
public class Main {
  enum Pay { CARD { public String toString() { return "Card payment"; } }, CASH }
  public static void main(String[] args) {
    var m = JsonMapper.builder().build();
    System.out.println(m.writeValueAsString(Pay.CARD) + " " + m.writeValueAsString(Pay.CASH));
  }
}`, ['"Card payment" "CASH"', '"CARD" "CASH"', '0 1', '"Card payment" "Cash"'], 0, 'Jackson 3 uses toString(); Jackson 2 wrote CARD.', { lib: 'Spring Boot 4.2, Jackson 3' }],
  ['o', `import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;
public class Main {
  record R(String name, int count) {}
  public static void main(String[] args) {
    var m = JsonMapper.builder().build();
    for (String j : new String[]{"{\\"count\\":1}", "{\\"name\\":\\"a\\"}", "{\\"count\\":2,\\"x\\":0}"})
      try { System.out.print(m.readValue(j, R.class).count() + " "); } catch (JacksonException e) { System.out.print("error "); }
  }
}`, ['1 0 2 ', '1 error error ', '1 error 2 ', 'error error 2 '], 2, 'A missing object is null, a missing int is an error, unknown fields are ignored.', { lib: 'Spring Boot 4.2, Jackson 3' }],
  ['o', `import tools.jackson.databind.json.JsonMapper;
import java.io.IOException;
public class Main {
  public static void main(String[] args) {
    var m = JsonMapper.builder().build();
    try {
      try { read(m, "{broken"); } catch (IOException e) { System.out.println("old handler"); }
    } catch (RuntimeException e) { System.out.println("came through"); }
  }
  static void read(JsonMapper m, String json) throws IOException { m.readTree(json); }
}`, ['old handler', 'came through', 'null', 'A compile error'], 1, 'JacksonException is unchecked and no longer an IOException.', { lib: 'Spring Boot 4.2, Jackson 3' }],
  ['o', `import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.json.JsonMapper;
import java.util.Map;
public class Main {
  public static void main(String[] args) {
    var a = JsonMapper.builder().build();
    var b = a.rebuild().enable(SerializationFeature.INDENT_OUTPUT).build();
    System.out.println((a == b) + " " + a.writeValueAsString(Map.of("x", 1)) + " " + b.writeValueAsString(Map.of("x", 1)).lines().count());
  }
}`, ['true {"x":1} 3', 'false {"x":1} 1', 'true {"x":1} 1', 'false {"x":1} 3'], 3, 'rebuild creates a second mapper; the first stays as it was.', { lib: 'Spring Boot 4.2, Jackson 3' }],
  ['o', `import tools.jackson.databind.json.JsonMapper;
import java.time.*;
import java.util.*;
public class Main {
  record E(LocalDate day, Optional<String> note) {}
  public static void main(String[] args) {
    System.out.println(JsonMapper.builder().build().writeValueAsString(new E(LocalDate.of(2026, 3, 1), Optional.of("hi"))));
  }
}`, ['{"day":"2026-03-01","note":"hi"}', '{"day":[2026,3,1],"note":{"present":true}}', 'An exception: module missing', '{"day":"2026-03-01","note":{"value":"hi"}}'], 0, 'java.time and Optional are built in; no modules to register.', { lib: 'Spring Boot 4.2, Jackson 3' }],
  ['o', `Map<String, String> renamed = Map.of("spring.redis.host", "spring.data.redis.host");
Map<String, String> config = new TreeMap<>(Map.of("spring.redis.host", "cache1", "server.port", "80"));
for (String old : List.copyOf(config.keySet()))
  if (renamed.containsKey(old)) config.put(renamed.get(old), config.remove(old));
System.out.println(config);`, ['{server.port=80, spring.redis.host=cache1}', '{server.port=80}', '{server.port=80, spring.data.redis.host=cache1}', 'A ConcurrentModificationException'], 2, 'This is what the properties migrator does at start, with a report.'],
  ['o', `import java.util.*;
public class Main {
  static boolean matches(String pattern, String path, boolean optionalSlash) {
    return path.equals(pattern) || optionalSlash && path.equals(pattern + "/");
  }
  public static void main(String[] args) {
    System.out.println(matches("/orders", "/orders/", true) + " " + matches("/orders", "/orders/", false));
  }
}`, ['true true', 'true false', 'false false', 'false true'], 1, 'Boot 2 on the left, Boot 3 and 4 on the right.'],
  ['o', `List<String> steps = new ArrayList<>(List.of("4.2", "3.0", "2.7", "4.0", "3.5"));
steps.sort(Comparator.comparingDouble(Double::parseDouble));
System.out.println(String.join(" > ", steps));`, ['2.7 > 3.0 > 3.5 > 4.0 > 4.2', '2.7 > 3.5 > 3.0 > 4.0 > 4.2', '4.2 > 4.0 > 3.5 > 3.0 > 2.7', '2.7 > 4.2'], 0, 'Five stops, each one deployable.'],
  ['o', `import org.jspecify.annotations.*;
public class Main {
  static @Nullable String find(int id) { return id == 1 ? "Ada" : null; }
  public static void main(String[] args) throws Exception {
    var type = Main.class.getDeclaredMethod("find", int.class).getAnnotatedReturnType();
    System.out.println(type.isAnnotationPresent(Nullable.class) + " " + find(2));
  }
}`, ['false null', 'An exception: null not allowed', 'true ', 'true null'], 3, 'The annotation informs tools; at run time nothing is checked.', { lib: 'JSpecify (Spring Framework 7.1)' }],
  ['o', `String old = "{\\"state\\":\\"OPEN\\",\\"n\\":1}", now = "{\\"n\\":1,\\"state\\":\\"OPEN\\"}";
Set<String> a = new TreeSet<>(List.of(old.replaceAll("[{}]", "").split(","))), b = new TreeSet<>(List.of(now.replaceAll("[{}]", "").split(",")));
System.out.println(old.equals(now) + " " + a.equals(b));`, ['true true', 'false false', 'false true', 'true false'], 2, 'The order in an object has no meaning in JSON, but matters for text comparison, signatures and caches.'],
  ['t', 'How do you plan the migration of a larger application from Boot 2.7 to 4?', 'First the safety net: tests at the edges, that is HTTP responses as text, SQL against the real database, messages. Then small steps, each of which goes to production: Java 17 on 2.7, remove deprecations, 3.0 with jakarta, the last 3.5, again without deprecations, 4.0, and then the current version.\nThe mechanical part is done by OpenRewrite recipes; I read the diff. The properties migrator finds renamed keys. I check early whether all libraries exist for jakarta and Framework 7, because this is usually what blocks. Rollout as a canary with a comparison of error rate and latency, and no schema change in the same release.'],
  ['t', 'What does the change from javax to jakarta involve?', 'Jakarta EE 9 renamed the packages of the former Java EE specifications: persistence, servlet, validation, annotation, transaction, jms, mail and others. The types are nearly identical, but for the JVM they are different classes. So the code as well as each library which uses such types must be changed at the same time.\nPackages of the JDK, such as javax.sql, javax.crypto, javax.net and javax.naming, remain. Problem cases are libraries without a jakarta version, generated code (JAXB, QueryDSL), strings in configuration such as javax.persistence.jdbc.url, and reflection. For binary libraries there is the Eclipse Transformer as an emergency solution.'],
  ['t', 'What are the most important changes in Spring Boot 4?', 'It builds on Spring Framework 7 and Jakarta EE 11 with Servlet 6.1; Java 17 remains the minimum. The auto-configuration has been split into modules, one per technology, with new starters and test starters. Jackson 3 is the standard JSON library. The API carries JSpecify annotations.\nNew features are API versioning, HTTP service clients with automatic configuration and the RestTestClient. Removed were Undertow, the executable start scripts, @MockBean, and everything deprecated in 3.x. Liveness and readiness are on by default. In everyday life the new starter names, the Jackson defaults and the tests cause most of the work.'],
  ['t', 'What do you have to consider when changing from Jackson 2 to 3?', 'Visible: new packages tools.jackson for core and databind, while the annotations stay; mappers are built with a builder and immutable; exceptions are unchecked, so old catch blocks for IOException or JsonProcessingException must be revised. Boot renamed its customizers and annotations.\nInvisible: different defaults. Enums are written with toString, properties of classes sorted alphabetically, null or a missing value for primitives is an error, trailing text is rejected, dates are ISO texts. This affects clients, stored JSON documents and signatures. I therefore compare outputs of both versions as text and, if necessary, temporarily use spring.jackson.use-jackson2-defaults.'],
  ['t', 'Which changes do you find only at run time, and how do you look for them?', 'Renamed properties, which are ignored; modules that are missing so that something silently does not run; trailing slashes in paths; other JSON; other SQL and other sequences of Hibernate; changed security rules, for example for error pages; serialized sessions and caches that can no longer be read.\nI search with tests at the edges, with the properties migrator, by comparing the lists of beans and mappings before and after, and by replaying recorded requests against both versions. In the canary I watch error rate, 404 and 401 counts and latency. The release notes are worth reading with the project in mind: every paragraph that concerns a technology used becomes a check item.'],
  ['t', 'What does OpenRewrite do, and where are its limits?', 'OpenRewrite parses the sources to a lossless syntax tree with type information and applies recipes to it. For Spring Boot there are composed recipes that change the parent version, starters, imports, properties files and test annotations. The result is an ordinary diff that can be reviewed; the formatting is kept.\nLimits: it does not know your behaviour, so changed defaults remain undetected. Strings, reflection, templates and scripts are often not covered, nor are libraries without a recipe. Some changes are formally right but not nice. So I apply one recipe per commit, read it, let the tests run and search for leftovers by hand. It saves perhaps eighty per cent of the work, not the responsibility.'],
  ['t', 'What is JSpecify, and how do you introduce null-safety in an existing project?', 'JSpecify is a common standard for nullness annotations, used by Spring Framework 7, among others. @NullMarked on a package or class says that all types are non-null unless marked with @Nullable. These are type annotations, and so can distinguish elements of a list from the list itself. At run time they do nothing.\nI introduce it package by package by a package-info.java with @NullMarked, beginning with the domain code, and activate NullAway in the build for these packages. Then I deal with the reports: usually an Optional, a check or a correct @Nullable. New code begins null-marked. Thus the NullPointerException becomes a compile error step by step, without a large conversion.'],
  ['t', 'How do Docker Compose support and Testcontainers help in development?', 'With spring-boot-docker-compose the application starts the services from compose.yaml itself and obtains the connection data from the running containers through service connections. A new colleague only needs Docker and starts the main class. It is excluded from the packaged application.\nTestcontainers starts containers from the tests; with @ServiceConnection on the container bean Boot configures the data source. So tests run against the same database as production instead of H2, and they find dialect errors and wrong migrations. With test-run the same configuration can also be used for local running. Both replace instructions such as “first install PostgreSQL and create a user”.'],
  ['t', 'What can go wrong during the rollout of a migrated version, and how do you protect yourself?', 'Old and new instances run in parallel. State they share must be readable by both: HTTP sessions, caches with Java serialization, messages in queues, database content. If it is not, users see errors that occur only in this phase. Remedies are separate key prefixes, a neutral format such as JSON, or a conscious logout.\nI begin with a canary with a small share of traffic, compare metrics with the old version and wait for at least one daily cycle, so that scheduled jobs also run. The way back is tested and stays open since the schema is unchanged. Only after some days do I remove bridges such as the Jackson 2 defaults or the properties migrator.'],
  ['t', 'Management asks why the update costs time although no new function is created. What do you answer?', 'Without an update there are no security fixes after the end of support. A hole in Tomcat or Spring then has to be patched by ourselves or with expensive extended support, under time pressure. Customers and auditors ask about outdated components. And new libraries no longer support the old versions, so each new function becomes more expensive.\nThen I make it plannable: five steps, each of which goes live, with an estimate per step and the risks. The first step with the tests has a value of its own. Finally, the suggestion that keeps it from happening again: two fixed days a year for minor updates, plus automatic updates of dependencies by a bot. Then there is never a project again.'],
  ['c', 'Migrate imports', 'Write class `Imports` with `static List<String> migrate(List<String> lines)`: in lines that begin with `import ` (also `import static `), replace `javax.<p>` by `jakarta.<p>` if `<p>` begins with one of the packages `persistence`, `servlet`, `validation`, `annotation`, `transaction`, `inject` as a **whole** part, with two exceptions: `javax.annotation.processing` and `javax.transaction.xa` belong to the JDK and stay. All other lines remain untouched.', `import java.util.*;
class Imports {
  static List<String> migrate(List<String> lines) {
    return lines.stream().map(l -> l.replace("javax.", "jakarta.")).toList();
  }
}`, `checkEq(List.of("import jakarta.persistence.*;", "import static jakarta.persistence.CascadeType.ALL;", "import jakarta.annotation.PostConstruct;"),
    Imports.migrate(List.of("import javax.persistence.*;", "import static javax.persistence.CascadeType.ALL;", "import javax.annotation.PostConstruct;")), "moved");
List<String> stay = List.of("import javax.sql.DataSource;", "import javax.annotation.processing.Processor;", "import javax.transaction.xa.XAResource;", "String s = \\"javax.persistence\\";", "import javax.servletx.A;", "import java.util.List;");
checkEq(stay, Imports.migrate(stay), "stay");`, `import java.util.*;
import java.util.regex.*;
class Imports {
  private static final Pattern P = Pattern.compile(
      "^(import (?:static )?)javax\\\\.(?!annotation\\\\.processing\\\\.|transaction\\\\.xa\\\\.)((?:persistence|servlet|validation|annotation|transaction|inject)\\\\.)");
  static List<String> migrate(List<String> lines) {
    return lines.stream().map(l -> P.matcher(l).replaceFirst("$1jakarta.$2")).toList();
  }
}`],
  ['c', 'Plan the route', 'Write class `Route` with `static List<String> plan(String from, String to, List<String> released)`: versions are `"major.minor"`. From the start, first go to the **last** minor version of the same major, then to the `.0` of the next major, then to its last one, and so on up to `to`. No stop twice, the start is not included, nothing beyond `to`. `released` is unsorted.', `import java.util.*;
class Route {
  static List<String> plan(String from, String to, List<String> released) {
    return List.of(to);
  }
}`, `var r = List.of("2.4", "2.7", "3.0", "3.10", "3.5", "2.6", "4.0", "4.1", "4.2");
checkEq(List.of("2.7", "3.0", "3.10", "4.0", "4.2"), Route.plan("2.4", "4.2", r), "full way");
checkEq(List.of("3.0", "3.10", "4.0"), Route.plan("2.7", "4.0", r), "target is a .0");
checkEq(List.of("4.2"), Route.plan("4.0", "4.2", r), "within a major");
checkEq(List.of("3.0", "3.5"), Route.plan("2.7", "3.5", r), "target in the middle");
checkEq(List.of(), Route.plan("4.2", "4.2", r), "already there");`, `import java.util.*;
class Route {
  static List<String> plan(String from, String to, List<String> released) {
    TreeMap<Integer, TreeSet<Integer>> minors = new TreeMap<>();
    for (String v : released) minors.computeIfAbsent(major(v), k -> new TreeSet<>()).add(minor(v));
    Set<String> stops = new LinkedHashSet<>();
    for (int m = major(from); m < major(to); m++) {
      if (m > major(from)) stops.add(m + ".0");
      stops.add(m + "." + minors.get(m).last());
    }
    if (major(to) > major(from)) stops.add(major(to) + ".0");
    stops.add(to);
    stops.remove(from);
    return new ArrayList<>(stops);
  }
  private static int major(String v) { return Integer.parseInt(v.substring(0, v.indexOf('.'))); }
  private static int minor(String v) { return Integer.parseInt(v.substring(v.indexOf('.') + 1)); }
}`],
  ['c', 'Compare two versions of an interface', 'Write class `Diff` with `static List<String> compare(Map<String, Object> old, Map<String, Object> now)` for parsed JSON (nested maps; other values are compared with `equals`). Return, sorted, lines `"- path"` (missing now), `"+ path"` (new) and `"~ path: old -> new"` (changed), where nested paths are joined with a dot. Sort by path.', `import java.util.*;
class Diff {
  static List<String> compare(Map<String, Object> old, Map<String, Object> now) {
    return old.equals(now) ? List.of() : List.of("different");
  }
}`, `Map<String, Object> a = Map.of("state", "OPEN", "total", 5, "user", Map.of("id", 1, "name", "Ada")), b = Map.of("state", "still open", "total", 5, "user", Map.of("id", 1, "mail", "x"));
checkEq(List.of("~ state: OPEN -> still open", "+ user.mail", "- user.name"), Diff.compare(a, b), "nested");
checkEq(List.of(), Diff.compare(a, new TreeMap<>(a)), "the order does not matter");
checkEq(List.of("~ user: {id=1} -> none"), Diff.compare(Map.of("user", Map.of("id", 1)), Map.of("user", "none")), "other type");`, `import java.util.*;
class Diff {
  static List<String> compare(Map<String, Object> old, Map<String, Object> now) {
    TreeMap<String, String> found = new TreeMap<>();
    walk("", old, now, found);
    return new ArrayList<>(found.values());
  }
  private static void walk(String prefix, Map<?, ?> old, Map<?, ?> now, Map<String, String> found) {
    Set<Object> keys = new HashSet<>(old.keySet());
    keys.addAll(now.keySet());
    for (Object k : keys) {
      String path = prefix + k;
      Object a = old.get(k), b = now.get(k);
      if (!now.containsKey(k)) found.put(path, "- " + path);
      else if (!old.containsKey(k)) found.put(path, "+ " + path);
      else if (a instanceof Map<?, ?> x && b instanceof Map<?, ?> y) walk(path + ".", x, y, found);
      else if (!Objects.equals(a, b)) found.put(path, "~ " + path + ": " + a + " -> " + b);
    }
  }
}`],
],
};
