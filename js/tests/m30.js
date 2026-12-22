export default {
'maven-basics': [
  ['m', 'What does the command `mvn package` execute?', ['All phases of the default lifecycle up to `package`', 'Only the goal `jar:jar`', 'The clean and default lifecycles', 'Only the tests'], 0, 'A phase always takes its predecessors with it.'],
  ['m', 'Why does `mvn install` not delete `target/`?', ['It lacks permission', '`clean` belongs to another lifecycle', 'It only happens on Linux', 'It does delete it'], 1, 'Therefore one writes `mvn clean install` if that is wanted.'],
  ['m', 'What is a goal?', ['A phase of the build', 'A milestone of the project', 'A single task of a plugin', 'A target directory'], 2, 'Goals are bound to phases and do the work.'],
  ['m', 'What does `mvn jar:jar` do in a fresh checkout?', ['Compiles, tests, packs', 'Downloads all dependencies', 'Runs `package`', 'Packs what is in `target/classes`, i.e. nothing useful'], 3, 'A goal called directly runs without a lifecycle.'],
  ['m', 'Which three details identify an artifact?', ['groupId, artifactId, version', 'name, author, date', 'package, class, method', 'URL, size, hash'], 0, 'They are called GAV for short.'],
  ['m', 'Where does `mvn install` copy the artifact?', ['To Maven Central', 'To the local repository `~/.m2/repository`', 'To the application server', 'To `src/main/resources`'], 1, 'Only projects on this computer can then use it.'],
  ['m', 'What does `mvn deploy` do in addition to `install`?', ['It starts the application', 'It creates a container', 'It uploads the artifact to a remote repository', 'It deletes the local copy'], 2, 'The word does not mean a deployment to a server here.'],
  ['m', 'What does the suffix `-SNAPSHOT` mean?', ['The file is compressed', 'The version is the newest release', 'It contains test classes', 'The version is in development and may change'], 3, 'Maven looks for a newer one, by default once a day.'],
  ['m', 'Which classes does Surefire run by default?', ['`*Test`, `Test*`, `*Tests`, `*TestCase`', 'All classes with a main method', '`*IT`', 'All classes in `src/main/java`'], 0, 'Others are ignored without a message.'],
  ['m', 'Why should one call `mvn verify` and not `mvn integration-test`?', ['verify is shorter', 'After `integration-test` neither cleaning up nor the evaluation of the results would take place', 'integration-test does not exist', 'verify skips tests'], 1, 'post-integration-test and verify come afterwards.'],
  ['m', 'What is the difference between `-DskipTests` and `-Dmaven.test.skip=true`?', ['There is none', 'The first deletes the tests', 'The first compiles the tests but does not run them, the second does not compile them either', 'The second skips only integration tests'], 2, 'So the second also hides compile errors in tests.'],
  ['m', 'What does `mvn help:effective-pom` show?', ['The last error', 'All plugins of Central', 'The Java version', 'The POM after all inheritance'], 3, 'It contains the values from parent and Super POM.'],
  ['m', 'Why is `maven.compiler.release` better than `source` and `target`?', ['It also checks that only the API of this Java version is used', 'It compiles faster', 'It works without a JDK', 'It creates smaller classes'], 0, 'With source/target, a call to a newer API could slip through.'],
  ['m', 'What is the purpose of the Maven Wrapper?', ['It encrypts the POM', 'The project defines its Maven version, nobody has to install it', 'It speeds up tests', 'It replaces the POM'], 1, 'Developers and CI use the same version.'],
  ['m', 'What belongs in `.gitignore`?', ['`pom.xml`', '`mvnw`', '`target/`', '`src/test`'], 2, 'It is generated and can be recreated.'],
  ['m', 'In which order does Maven look for a dependency?', ['Central, then local', 'Only Central', 'Only in the project', 'Local repository, then remote repositories'], 3, 'What was downloaded is stored locally.'],
  ['m', 'Which phase comes directly before `install`?', ['`verify`', '`package`', '`test`', '`deploy`'], 0, 'package … integration-test … verify, install, deploy.'],
  ['m', '“release version 25 not supported”: what is the likely cause?', ['The POM is damaged', 'Maven runs with an older JDK', 'No internet', 'Too little memory'], 1, '`mvn -v` shows which JDK is in use.'],
  ['m', 'Why can the executable Spring Boot JAR not be used as a dependency?', ['It is encrypted', 'It is too large', 'Its classes are in `BOOT-INF/classes`', 'It has no manifest'], 2, 'Shared code belongs in a module of its own.'],
  ['m', 'Which statement about release versions is true?', ['They may be overwritten in Central', 'They expire after a year', 'They must contain a date', 'Once published they never change'], 3, 'That is why a local copy never needs to be checked again.'],
  ['o', `List<String> phases = List.of("validate", "compile", "test", "package", "verify", "install", "deploy");
System.out.println(phases.subList(0, phases.indexOf("package") + 1));`, ['[package]', '[validate, compile, test, package]', '[validate, compile, test]', '[package, verify, install, deploy]'], 1, 'Exactly this is the rule for a phase.'],
  ['o', `String gav = "org.junit.jupiter:junit-jupiter:6.1.3";
String[] p = gav.split(":");
System.out.println(String.join("/", p[0].replace('.', '/'), p[1], p[2]) + "/" + p[1] + "-" + p[2] + ".jar");`, ['org.junit.jupiter/junit-jupiter/6.1.3.jar', 'org/junit/jupiter/junit/jupiter/6/1/3.jar', 'org/junit/jupiter/junit-jupiter/6.1.3/junit-jupiter-6.1.3.jar', 'org/junit/jupiter/6.1.3/junit-jupiter.jar'], 2, 'Only the dots of the groupId become directories.'],
  ['o', `for (String a : List.of("clean", "surefire:test", "verify", "dependency:tree"))
    System.out.print(a.contains(":") ? "G" : "P");
System.out.println();`, ['PPPP', 'GPGP', 'PGGP', 'PGPG'], 3, 'With a colon it is a goal, without one a phase.'],
  ['o', `java.util.function.Predicate<String> surefire = n -> n.startsWith("Test") || n.endsWith("Test") || n.endsWith("Tests") || n.endsWith("TestCase");
System.out.println(Stream.of("OrderTest", "OrderIT", "TestOrder", "OrderChecks", "OrderTests").filter(surefire).toList());`, ['[OrderTest, TestOrder, OrderTests]', '[OrderTest, OrderIT, TestOrder, OrderTests]', '[OrderTest]', '[OrderTest, TestOrder, OrderChecks, OrderTests]'], 0, 'OrderChecks is not run at all, and nobody tells you.'],
  ['o', `Set<String> local = new HashSet<>(Set.of("a:1"));
Set<String> central = Set.of("a:1", "b:1");
List<String> log = new ArrayList<>();
for (String want : List.of("a:1", "b:1", "b:1", "c:1")) {
    if (local.contains(want)) log.add("local");
    else if (central.contains(want)) { local.add(want); log.add("download"); }
    else log.add("missing");
}
System.out.println(log);`, ['[local, download, download, missing]', '[local, download, local, missing]', '[download, download, local, missing]', '[local, local, local, missing]'], 1, 'After the first download b is in the local repository.'],
  ['o', `Map<String, String> superPom = Map.of("source", "src/main/java", "packaging", "jar");
Map<String, String> parent = Map.of("release", "21", "encoding", "UTF-8");
Map<String, String> pom = Map.of("release", "25");
Map<String, String> effective = new TreeMap<>(superPom);
effective.putAll(parent); effective.putAll(pom);
System.out.println(effective);`, ['{release=25}', '{encoding=UTF-8, packaging=jar, release=21, source=src/main/java}', '{encoding=UTF-8, packaging=jar, release=25, source=src/main/java}', '{encoding=UTF-8, release=25}'], 2, 'The nearer POM wins, the rest is inherited.'],
  ['o', `static String run(boolean testsFail, String... phases) {
    StringBuilder sb = new StringBuilder();
    for (String p : phases) { sb.append(p.charAt(0)); if (p.equals("test") && testsFail) return sb + "!"; }
    return sb.toString();
}
System.out.println(run(true, "compile", "test", "package") + " " + run(false, "compile", "test", "package"));`, ['ctp ctp', 'c! ctp', 'ctp! ctp', 'ct! ctp'], 3, 'After a failed test there is no JAR.'],
  ['o', `String v = "2.1.0-SNAPSHOT";
String release = v.replace("-SNAPSHOT", "");
String[] n = release.split("\\\\.");
System.out.println(release + " -> " + n[0] + "." + (Integer.parseInt(n[1]) + 1) + ".0-SNAPSHOT");`, ['2.1.0 -> 2.2.0-SNAPSHOT', '2.1.0 -> 2.11.0-SNAPSHOT', '2.1.0-SNAPSHOT -> 2.2.0-SNAPSHOT', '2.1.0 -> 2.1.1-SNAPSHOT'], 0, 'The usual procedure for a release: remove the suffix, then open the next version.'],
  ['o', `Map<String, List<String>> bound = new LinkedHashMap<>();
bound.put("test", new ArrayList<>(List.of("surefire:test")));
bound.put("package", new ArrayList<>(List.of("jar:jar")));
bound.put("verify", new ArrayList<>());
bound.get("package").add("spring-boot:repackage");
System.out.println(bound.get("package") + " " + bound.get("verify").size() + " " + bound.values().stream().mapToInt(List::size).sum());`, ['[spring-boot:repackage] 0 2', '[jar:jar, spring-boot:repackage] 0 3', '[spring-boot:repackage, jar:jar] 0 3', '[jar:jar, spring-boot:repackage] 1 4'], 1, 'Several goals may be bound to a phase, and a phase may be empty.'],
  ['o', `import java.util.*;
record Gav(String g, String a, String v) {}
public class Main {
    public static void main(String[] args) {
        Set<Gav> s = new HashSet<>(List.of(new Gav("com.shop", "api", "1.0"), new Gav("com.shop", "api", "1.1")));
        s.add(new Gav("com.shop", "api", "1.0"));
        s.add(new Gav("org.shop", "api", "1.0"));
        System.out.println(s.size());
    }
}`, ['1', '2', '3', '4'], 2, 'Group, artifact and version together identify it; the fourth is equal to the first.'],
  ['o', `List<String> def = List.of("compile", "test", "package", "install");
List<String> done = new ArrayList<>();
for (String arg : List.of("test", "install"))
    done.addAll(def.subList(0, def.indexOf(arg) + 1));
System.out.println(done.size() + " " + Collections.frequency(done, "test"));`, ['4 1', '5 1', '5 2', '6 2'], 3, 'In this model `mvn test install` walks the lifecycle twice: a redundant command.'],
  ['o', `List<String> log = new ArrayList<>();
for (String s : List.of("a.jar", "a.pom", "b.jar.lastUpdated"))
    log.add(s.endsWith(".lastUpdated") ? "failed" : s.endsWith(".jar") ? "jar" : "pom");
System.out.println(log);`, ['[jar, pom, failed]', '[jar, pom, jar]', '[jar, jar, failed]', '[pom, pom, failed]'], 0, 'With `.lastUpdated` Maven remembers a failed download; `-U` tries again.'],
  ['t', 'What happens in detail when you run `mvn clean install`?', 'Maven reads the POM, forms the effective POM and runs two lifecycles. First the clean lifecycle up to the phase clean, which deletes the target directory. Then the default lifecycle up to install: resources are copied, the production code is compiled, then the test code, Surefire runs the unit tests, the JAR plugin builds the artifact, in verify integration tests are evaluated if Failsafe is configured.\nFinally the install plugin copies JAR and POM to the local repository, so that other projects on this computer can use them. Missing dependencies are downloaded beforehand. If a test fails, the build stops there. For daily work mvn verify is usually sufficient.'],
  ['t', 'Explain the difference between lifecycle, phase and goal.', 'A lifecycle is an ordered list of phases. Maven has three: clean, default and site. A phase is a step in that list, for example compile or package. It does nothing itself. If I call a phase, all previous phases in the same lifecycle are executed as well.\nA goal is a concrete task of a plugin, for example compiler:compile. Goals are bound to phases, partly by default depending on the packaging, partly by my configuration. During the build Maven walks through the phases and executes the bound goals. I can also call a goal directly, such as mvn dependency:tree; then only this goal runs and no lifecycle.'],
  ['t', 'What is the difference between `install` and `deploy`?', 'install copies the artifact and its POM to the local repository on my computer, usually .m2/repository in the home directory. That is useful if another local project depends on it and I want to try a change. deploy, the last phase, additionally uploads the artifact to a remote repository, for example the Nexus of the company, whose address is in distributionManagement and whose credentials are in settings.xml.\nNormally only the CI server deploys, so that it is clear from which commit an artifact was built. In spite of the name, deploy does not start an application on a server. That is the task of other tools.'],
  ['t', 'What are SNAPSHOT versions, and what must you watch out for?', 'A version ending in -SNAPSHOT is under development. It may be uploaded again and again with the same name; the repository stores each upload with a timestamp, and Maven looks for a newer one, by default once a day, or at once with -U. A release version, on the other hand, is final and never changes.\nThe danger is that a build with snapshot dependencies is not reproducible: the same commit may give another result tomorrow. Therefore a release must not contain any, which the Enforcer plugin can check. Within a multi-module project they are normal, because all modules are built together. Many teams today avoid them by giving each build a unique version.'],
  ['t', 'What does convention over configuration mean in Maven?', 'Maven assumes sensible defaults: sources in src/main/java, tests in src/test/java, results in target, packaging jar, fixed phases with standard plugins. If I keep to this, a POM needs hardly more than coordinates, the Java version and dependencies. Only deviations have to be configured.\nThe advantage is less for the author than for everybody else: each Maven project has the same structure and the same commands. IDEs, CI servers and new colleagues find their way immediately. The price is reduced flexibility; unusual procedures need a plugin or the wrong tool. In my experience one should adapt the project to the convention and not the reverse.'],
  ['t', 'How do unit tests and integration tests differ in a Maven build?', 'Unit tests are run by Surefire in the phase test, before packaging. By default it selects classes such as OrderTest. If one fails, the build stops immediately. Integration tests are run by Failsafe, by convention with names such as OrderIT, in the phase integration-test after packaging. Its goals have to be configured.\nFailsafe does not stop at a failure but evaluates the results in the phase verify. In between lies post-integration-test, where servers or containers that were started can be stopped. For this reason one calls mvn verify. The separation gives quick feedback: mvn test takes seconds, the slower tests run in verify, at the latest in CI.'],
  ['t', 'A build works on your computer but not on the CI server. How do you proceed?', 'First I compare the environment: mvn -v on both shows Maven and Java version. A wrapper and a toolchain or a fixed JDK in CI prevent differences. Then the most frequent cause: my local repository contains something that CI does not have, such as an artifact that I installed locally and never deployed. I simulate the server with an empty local repository, by setting maven.repo.local to a temporary directory.\nOther causes are files that are not committed, upper and lower case in file names on Linux, time zone, encoding, or the order of tests. I look at the first error in the log and the Surefire reports. Finally I correct the cause so that it cannot occur again.'],
  ['t', 'Why should plugin versions be stated in the POM?', 'Without a version, Maven takes the default of its own version or searches for the newest release. Then the result depends on which Maven version somebody has installed, and an update can suddenly break the build or change the artifact. With fixed versions, the build of an old commit still works in two years, and an update is a visible change that can be reviewed.\nIn practice the versions are in pluginManagement of a parent, for instance in the Spring Boot starter parent, so that the individual POMs stay short. Together with the wrapper, which fixes the Maven version, and a fixed JDK this makes the build repeatable. Tools such as Renovate propose updates automatically.'],
  ['t', 'What does the `spring-boot-starter-parent` give you?', 'It is a parent POM. By dependencyManagement it supplies matching versions for the Spring libraries and many others such as Jackson, Hibernate or JUnit, so that I need not state versions for them. It also sets the encoding, the option for parameter names, resource filtering and plugin versions, and configures the Spring Boot plugin so that package produces an executable JAR.\nIf the project already has a company parent, I can import the BOM spring-boot-dependencies instead and configure the plugin myself. I override a single version through its property, for example for a security update, but only with care, since the combination was tested by the Spring team as it stands.'],
  ['t', 'Which Maven commands do you use for finding errors?', 'mvn -v shows which JDK and which Maven are used. mvn dependency:tree shows where a library comes from; with the parameter includes I filter for one artifact, and verbose shows omitted versions. mvn help:effective-pom shows the configuration after inheritance, and help:active-profiles which profiles are active.\nWith -e I get the stack trace, with -X the complete log including the class path. -U forces a new attempt after failed downloads. With -pl and -am I build only one module and what it needs. A single test runs with -Dtest. I always start at the first ERROR line, since the following ones are usually consequences.'],
  ['c', 'Order of the goals', 'Write `class Mvn` with constructor `Mvn(List<List<String>> lifecycles)`, `void bind(String phase, String goal)` (several goals per phase in the order of binding; unknown phase → `IllegalArgumentException`) and `List<String> run(String... args)`: arguments with a colon are goals and run alone; a phase runs the goals of all phases of its lifecycle up to and including itself; unknown phase → `IllegalArgumentException("Unknown lifecycle phase X")`, and this is checked for **all** arguments before anything is run.',
    `import java.util.*;

class Mvn {
    private final List<List<String>> lifecycles;
    private final Map<String, String> bound = new HashMap<>();
    Mvn(List<List<String>> lifecycles) { this.lifecycles = lifecycles; }
    void bind(String phase, String goal) { bound.put(phase, goal); }
    List<String> run(String... args) {
        List<String> out = new ArrayList<>();
        for (String a : args) if (bound.containsKey(a)) out.add(bound.get(a));
        return out;
    }
}`,
    `Mvn m = new Mvn(List.of(List.of("pre-clean", "clean"), List.of("compile", "test", "package", "verify", "install")));
m.bind("clean", "clean:clean"); m.bind("compile", "compiler:compile"); m.bind("test", "surefire:test");
m.bind("package", "jar:jar"); m.bind("package", "shade:shade"); m.bind("install", "install:install");
checkEq(List.of("clean:clean", "compiler:compile", "surefire:test", "jar:jar", "shade:shade"), m.run("clean", "verify"), "clean verify");
checkEq(List.of("jar:jar"), m.run("jar:jar"), "a goal runs alone");
checkEq(List.of("compiler:compile", "dependency:tree", "compiler:compile", "surefire:test"), m.run("compile", "dependency:tree", "test"), "mixed");
checkEq(List.of(), m.run("pre-clean"), "phase without goals");
String msg = "";
try { m.run("compile", "instal"); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("Unknown lifecycle phase instal", msg, "typing error");
boolean ill = false;
try { m.bind("nope", "x:y"); } catch (IllegalArgumentException e) { ill = true; }
check(ill, "bind checks the phase");`,
    `import java.util.*;

class Mvn {
    private final List<List<String>> lifecycles;
    private final Map<String, List<String>> bound = new HashMap<>();

    Mvn(List<List<String>> lifecycles) { this.lifecycles = lifecycles; }

    void bind(String phase, String goal) {
        lifecycleOf(phase);
        bound.computeIfAbsent(phase, p -> new ArrayList<>()).add(goal);
    }

    List<String> run(String... args) {
        List<String> goals = new ArrayList<>();
        for (String arg : args) {
            if (arg.contains(":")) { goals.add(arg); continue; }
            for (String phase : lifecycleOf(arg)) {
                goals.addAll(bound.getOrDefault(phase, List.of()));
                if (phase.equals(arg)) break;
            }
        }
        return goals;                     // an unknown phase has thrown before anything was returned
    }

    private List<String> lifecycleOf(String phase) {
        for (List<String> l : lifecycles) if (l.contains(phase)) return l;
        throw new IllegalArgumentException("Unknown lifecycle phase " + phase);
    }
}`],
  ['c', 'Compare versions', 'Write `class Versions` with `static int compare(String a, String b)` for versions such as `1.10.0`, `2.0.0-SNAPSHOT`, `2.0.0-rc-1`: number parts separated by points are compared **numerically**, missing parts count as 0 (`1.0` = `1.0.0`). With equal numbers, a version without a suffix is newer than one with a suffix; order of suffixes: `alpha…` < `beta…` < `rc…` < `SNAPSHOT` < none, within the same kind compare the number at the end (`rc-2` < `rc-10`, no number = 0). And `static Optional<String> latestRelease(List<String> all)`: the newest version without a suffix.',
    `import java.util.*;

class Versions {
    static int compare(String a, String b) { return a.compareTo(b); }
    static Optional<String> latestRelease(List<String> all) { return all.stream().max(Versions::compare); }
}`,
    `check(Versions.compare("1.10.0", "1.9.0") > 0, "numeric, not alphabetical");
checkEq(0, Versions.compare("1.0", "1.0.0"), "missing parts are 0");
List<String> l = new ArrayList<>(List.of("2.0.0", "2.0.0-SNAPSHOT", "2.0.0-rc-10", "2.0.0-rc-2", "2.0.0-beta-1", "2.0.0-alpha", "1.99", "2.0.0-alpha-3", "10.0"));
Collections.shuffle(l, new Random(3));
l.sort(Versions::compare);
checkEq(List.of("1.99", "2.0.0-alpha", "2.0.0-alpha-3", "2.0.0-beta-1", "2.0.0-rc-2", "2.0.0-rc-10", "2.0.0-SNAPSHOT", "2.0.0", "10.0"), l, "sorted");
checkEq(Optional.of("3.10.3"), Versions.latestRelease(List.of("3.9.11", "4.0.0-rc-7", "3.10.3", "3.10.0-rc-1")), "latest release");
checkEq(Optional.empty(), Versions.latestRelease(List.of("1.0-SNAPSHOT")), "no release");`,
    `import java.util.*;

class Versions {
    private static final List<String> KINDS = List.of("alpha", "beta", "rc", "SNAPSHOT");

    static int compare(String a, String b) {
        String[] x = a.split("-", 2), y = b.split("-", 2);
        int[] n = numbers(x[0]), m = numbers(y[0]);
        for (int i = 0; i < Math.max(n.length, m.length); i++) {
            int c = Integer.compare(i < n.length ? n[i] : 0, i < m.length ? m[i] : 0);
            if (c != 0) return c;
        }
        String s = x.length > 1 ? x[1] : "", t = y.length > 1 ? y[1] : "";
        int c = Integer.compare(kind(s), kind(t));
        return c != 0 ? c : Integer.compare(trailing(s), trailing(t));
    }

    static Optional<String> latestRelease(List<String> all) {
        return all.stream().filter(v -> !v.contains("-")).max(Versions::compare);
    }

    private static int[] numbers(String s) {
        return Arrays.stream(s.split("\\\\.")).mapToInt(Integer::parseInt).toArray();
    }
    private static int kind(String suffix) {
        if (suffix.isEmpty()) return KINDS.size();
        for (int i = 0; i < KINDS.size(); i++) if (suffix.startsWith(KINDS.get(i))) return i;
        return -1;
    }
    private static int trailing(String suffix) {
        String digits = suffix.replaceAll("^.*?(\\\\d*)$", "$1");
        return digits.isEmpty() ? 0 : Integer.parseInt(digits);
    }
}`],
  ['c', 'A local repository', 'Write `class Resolver` with constructor `Resolver(Set<String> local, List<Map<String, String>> remotes)`; a remote maps `group:artifact:version` to its content. `String resolve(String gav)`: take it from the local store if it is known; otherwise ask the remotes in order, store the result and return `gav`’s content; not found → `NoSuchElementException("Could not find artifact " + gav)`. A failure is **remembered**: later calls throw without asking the remotes until `forceUpdate()` is called. Artifacts ending in `-SNAPSHOT` are fetched again after `forceUpdate()`, releases are not. `int requests()` = number of remotes asked so far. Initial local artifacts have the content `"local"`.',
    `import java.util.*;

class Resolver {
    private final Set<String> local;
    private final List<Map<String, String>> remotes;
    private int requests;
    Resolver(Set<String> local, List<Map<String, String>> remotes) { this.local = local; this.remotes = remotes; }
    String resolve(String gav) {
        if (local.contains(gav)) return "local";
        for (Map<String, String> r : remotes) { requests++; if (r.containsKey(gav)) return r.get(gav); }
        throw new NoSuchElementException("Could not find artifact " + gav);
    }
    void forceUpdate() { }
    int requests() { return requests; }
}`,
    `Map<String, String> nexus = new HashMap<>(Map.of("g:own:1-SNAPSHOT", "v1")), central = new HashMap<>(Map.of("g:lib:1", "lib"));
Resolver r = new Resolver(Set.of("g:old:1"), List.of(nexus, central));
checkEq("local", r.resolve("g:old:1"), "local first");
checkEq(0, r.requests(), "no network");
checkEq("lib", r.resolve("g:lib:1"), "second remote");
checkEq(2, r.requests(), "asked in order");
checkEq("lib", r.resolve("g:lib:1"), "now local");
checkEq("v1", r.resolve("g:own:1-SNAPSHOT"), "snapshot");
checkEq(3, r.requests(), "one more request");
String msg = "";
for (int i = 0; i < 3; i++) try { r.resolve("g:new:1"); } catch (NoSuchElementException e) { msg = e.getMessage(); }
checkEq("Could not find artifact g:new:1", msg, "message");
checkEq(5, r.requests(), "failure is remembered");
nexus.put("g:own:1-SNAPSHOT", "v2"); central.put("g:new:1", "new"); central.put("g:lib:1", "manipulated");
checkEq("v1", r.resolve("g:own:1-SNAPSHOT"), "still the old snapshot");
r.forceUpdate();
checkEq("v2", r.resolve("g:own:1-SNAPSHOT"), "new snapshot");
checkEq("new", r.resolve("g:new:1"), "retry after -U");
checkEq("lib", r.resolve("g:lib:1"), "release stays");
checkEq(8, r.requests(), "requests in total");`,
    `import java.util.*;

class Resolver {
    private final Map<String, String> local = new HashMap<>();
    private final Set<String> failed = new HashSet<>();
    private final List<Map<String, String>> remotes;
    private int requests;

    Resolver(Set<String> local, List<Map<String, String>> remotes) {
        for (String gav : local) this.local.put(gav, "local");
        this.remotes = remotes;
    }

    String resolve(String gav) {
        String known = local.get(gav);
        if (known != null) return known;
        if (!failed.contains(gav)) {
            for (Map<String, String> remote : remotes) {
                requests++;
                String content = remote.get(gav);
                if (content != null) {
                    local.put(gav, content);
                    return content;
                }
            }
            failed.add(gav);
        }
        throw new NoSuchElementException("Could not find artifact " + gav);
    }

    void forceUpdate() {
        failed.clear();
        local.keySet().removeIf(gav -> gav.endsWith("-SNAPSHOT"));
    }

    int requests() { return requests; }
}`],
],
'maven-dependencies': [
  ['m', 'Which scope is used if none is stated?', ['`compile`', '`runtime`', '`provided`', '`test`'], 0, 'It is available everywhere and is passed on.'],
  ['m', 'Which scope suits the servlet API in a WAR for Tomcat?', ['`compile`', '`provided`', '`runtime`', '`import`'], 1, 'The container supplies it at runtime.'],
  ['m', 'Which scope prevents classes of the JDBC driver from being imported by mistake?', ['`compile`', '`provided`', '`runtime`', '`optional`'], 2, 'The driver is then missing on the compile class path.'],
  ['m', 'How does Maven decide between two versions of a transitive dependency?', ['The highest wins', 'The oldest wins', 'It aborts', 'The one nearest to the root wins, at equal depth the one declared first'], 3, 'The version number is irrelevant.'],
  ['m', 'What does `dependencyManagement` do?', ['It defines versions for artifacts that occur, without adding them', 'It adds dependencies to all modules', 'It downloads updates', 'It deletes unused JARs'], 0, 'It also applies to transitive ones.'],
  ['m', 'How is a BOM included?', ['As a plugin', 'In `dependencyManagement` with `type` pom and `scope` import', 'As a `runtime` dependency', 'By a system property'], 1, 'Afterwards versions can be omitted.'],
  ['m', 'What is the usual cause of `NoSuchMethodError`?', ['A typing error in the source', 'Too little memory', 'At runtime there is another version of a library than at compile time', 'A missing test'], 2, 'The compiler would have found a typing error.'],
  ['m', 'Your project has A with scope `test`, A has B with scope `compile`. Which scope does B have for you?', ['`compile`', '`runtime`', 'None', '`test`'], 3, 'What a test dependency brings is only for tests.'],
  ['m', 'A (compile) has a dependency B with scope `provided`. What do you get?', ['B is not passed on', 'B as `compile`', 'B as `provided`', 'B as `runtime`'], 0, 'provided and test are never transitive.'],
  ['m', 'What does `mvn dependency:tree -Dverbose` show in addition?', ['The sizes', 'Versions omitted because of a conflict', 'The licences', 'The source code'], 1, 'This is how you see who wanted what.'],
  ['m', 'When is an exclusion the right tool?', ['To get a newer version', 'To speed up the build', 'If an artifact should not arrive at all by this path', 'To change the scope'], 2, 'For another version use dependencyManagement.'],
  ['m', 'What does `<optional>true</optional>` mean?', ['The test may fail', 'The version is free', 'The dependency is loaded lazily', 'It is used by this library but not passed on to users'], 3, 'Whoever needs the function declares it.'],
  ['m', 'Two imported BOMs name different versions of the same artifact. Which applies?', ['That of the first BOM', 'That of the last', 'The higher', 'Neither'], 0, 'An own direct entry would beat both.'],
  ['m', 'Why does `<jackson.version>` have no effect if `spring-boot-dependencies` is imported as a BOM?', ['Properties are prohibited', 'The properties of an imported BOM are already evaluated', 'Jackson has no versions', 'It works only on Linux'], 1, 'With the starter parent as `<parent>` it works.'],
  ['m', 'Which Enforcer rule reports that an older version won against a requested newer one?', ['`requireJavaVersion`', '`bannedDependencies`', '`requireUpperBoundDeps`', '`requireOS`'], 2, 'It turns a later runtime error into a build error.'],
  ['m', 'What does shading with relocation achieve?', ['Smaller JARs', 'Encrypted classes', 'Automatic updates', 'A library is copied under another package name, so two versions can coexist'], 3, 'For the JVM they are different classes.'],
  ['m', 'Why should versions such as `LATEST` or open ranges be avoided?', ['The same commit may give another result tomorrow', 'They are slower', 'Maven rejects them', 'They need Java 21'], 0, 'Fixed versions plus automatic update requests are better.'],
  ['m', 'What does `mvn dependency:analyze` report?', ['Security holes', 'Used but undeclared, and declared but unused dependencies', 'The licence of each JAR', 'The size of the class path'], 1, 'With false alarms where reflection is used.'],
  ['m', 'How does Gradle resolve a version conflict by default?', ['First declared wins', 'Nearest wins', 'The highest version wins', 'It always aborts'], 2, 'This is an important difference when migrating.'],
  ['m', 'A direct dependency states version 1.2, `dependencyManagement` says 1.5. Which one applies?', ['1.5', 'Both', 'The build fails', '1.2'], 3, 'An explicit version in the direct declaration wins.'],
  ['o', `Map<String, String> chosen = new LinkedHashMap<>();
for (String d : List.of("core:1.0", "core:2.0", "util:5", "core:3.0")) {
    String[] p = d.split(":");
    chosen.putIfAbsent(p[0], p[1]);
}
System.out.println(chosen);`, ['{core=3.0, util=5}', '{core=1.0, util=5}', '{core=2.0, util=5}', '{util=5, core=1.0}'], 1, 'The list is sorted by depth and declaration: the first one wins, as in Maven.'],
  ['o', `Map<String, Integer> chosen = new TreeMap<>();
for (String d : List.of("core:1", "core:3", "util:5", "core:2")) {
    String[] p = d.split(":");
    chosen.merge(p[0], Integer.valueOf(p[1]), Math::max);
}
System.out.println(chosen);`, ['{core=1, util=5}', '{core=2, util=5}', '{core=3, util=5}', '{core=6, util=5}'], 2, 'This is Gradle’s rule: the highest wins.'],
  ['o', `enum S { COMPILE, PROVIDED, RUNTIME, TEST;
    S then(S b) { return b == PROVIDED || b == TEST ? null : this == COMPILE ? b : this; } }
public class Main {
    public static void main(String[] args) {
        System.out.println(S.COMPILE.then(S.RUNTIME) + " " + S.TEST.then(S.COMPILE) + " " + S.COMPILE.then(S.TEST));
    }
}`, ['COMPILE TEST TEST', 'RUNTIME COMPILE null', 'RUNTIME TEST TEST', 'RUNTIME TEST null'], 3, 'test and provided dependencies of others do not concern you.'],
  ['o', `Map<String, String> managed = Map.of("core", "2.0");
List<String> out = new ArrayList<>();
for (String d : List.of("core", "core:1.5", "util:1")) {
    String[] p = d.split(":");
    out.add(p[0] + "=" + (p.length > 1 ? p[1] : managed.get(p[0])));
}
System.out.println(out);`, ['[core=2.0, core=1.5, util=1]', '[core=2.0, core=2.0, util=1]', '[core=null, core=1.5, util=1]', '[core=2.0, core=1.5, util=null]'], 0, 'For direct dependencies an explicit version beats the managed one.'],
  ['o', `Map<String, String> bomA = Map.of("json", "2.1", "http", "5");
Map<String, String> bomB = Map.of("json", "2.9", "sql", "42");
Map<String, String> managed = new TreeMap<>(Map.of("http", "6"));
for (Map<String, String> bom : List.of(bomA, bomB)) bom.forEach(managed::putIfAbsent);
System.out.println(managed);`, ['{http=5, json=2.9, sql=42}', '{http=6, json=2.1, sql=42}', '{http=6, json=2.9, sql=42}', '{http=5, json=2.1, sql=42}'], 1, 'The own entry beats the BOMs, the first BOM beats the second.'],
  ['o', `Map<String, List<String>> poms = Map.of("app", List.of("a", "b"), "a", List.of("log"), "b", List.of("log", "x"), "x", List.of("log"));
Set<String> all = new LinkedHashSet<>();
Deque<String> todo = new ArrayDeque<>(List.of("app"));
while (!todo.isEmpty()) for (String d : poms.getOrDefault(todo.remove(), List.of())) if (all.add(d)) todo.add(d);
System.out.println(all);`, ['[a, log, b, x]', '[a, b, log, log, x]', '[a, b, log, x]', '[a, b, x, log]'], 2, 'Breadth first: direct ones, then the second level, each only once.'],
  ['o', `Map<String, List<String>> poms = Map.of("a", List.of("log", "x"), "b", List.of("log"));
Map<String, Set<String>> excluded = Map.of("a", Set.of("log"));
Set<String> path = new TreeSet<>();
for (String d : List.of("a", "b"))
    for (String t : poms.get(d)) if (!excluded.getOrDefault(d, Set.of()).contains(t)) path.add(t);
System.out.println(path);`, ['[x]', '[log]', '[]', '[log, x]'], 3, 'The exclusion cuts only the path through a; log still arrives through b.'],
  ['o', `class Core1 { }
class Core2 { String strip(String s) { return s.strip(); } }
public class Main {
    static String call(Object core) {
        try { return (String) core.getClass().getDeclaredMethod("strip", String.class).invoke(core, " x "); }
        catch (NoSuchMethodException e) { return "no method"; }
        catch (ReflectiveOperationException e) { return "other"; }
    }
    public static void main(String[] args) { System.out.println(call(new Core2()) + ", " + call(new Core1())); }
}`, ['x, no method', ' x , no method', 'x, other', 'no method, no method'], 0, 'With the older version the class is there but the method is missing.'],
  ['o', `Map<String, String> requested = Map.of("a", "2", "b", "3", "c", "1");
int chosen = 2;
System.out.println(requested.entrySet().stream().filter(e -> Integer.parseInt(e.getValue()) > chosen)
    .map(e -> e.getKey() + " needs " + e.getValue()).toList());`, ['[]', '[b needs 3]', '[a needs 2, b needs 3]', '[c needs 1]'], 1, 'This is the idea of requireUpperBoundDeps.'],
  ['o', `try { Class.forName("org.example.Driver"); }
catch (ClassNotFoundException e) { System.out.print("missing " + e.getMessage().length() + " "); }
System.out.println(java.util.ArrayList.class.getProtectionDomain().getCodeSource() == null);`, ['missing 18 false', 'missing 6 true', 'missing 18 true', 'missing 0 true'], 2, 'The name has 18 characters; JDK classes from the boot loader have no code source, classes from a JAR do.'],
  ['o', `import java.util.*;
record Dep(String id, int depth, int order, String v) {}
public class Main {
    public static void main(String[] args) {
        var l = List.of(new Dep("core", 3, 1, "9"), new Dep("core", 2, 4, "1"), new Dep("core", 2, 3, "5"));
        System.out.println(l.stream().min(Comparator.comparingInt(Dep::depth).thenComparingInt(Dep::order)).get().v());
    }
}`, ['9', '1', '3', '5'], 3, 'Smallest depth is 2, and within it order 3 comes before 4.'],
  ['o', `Set<String> compile = Set.of("spring", "servlet"), run = Set.of("spring", "driver");
Set<String> onlyCompile = new TreeSet<>(compile); onlyCompile.removeAll(run);
Set<String> onlyRun = new TreeSet<>(run); onlyRun.removeAll(compile);
System.out.println("provided " + onlyCompile + " runtime " + onlyRun);`, ['provided [servlet] runtime [driver]', 'provided [driver] runtime [servlet]', 'provided [spring] runtime [driver]', 'provided [servlet] runtime [spring]'], 0, 'provided: only for compiling; runtime: only for running.'],
  ['t', 'Explain the Maven scopes with an example for each.', 'compile is the default: the library is needed for compiling, testing and running, and it is passed on to users of my artifact, for example Jackson. provided is available when compiling and testing, but at runtime the environment supplies it, such as the servlet API in a WAR on Tomcat. runtime is not on the compile class path, but is present when running and testing, for instance a JDBC driver.\ntest is only for compiling and running tests, such as JUnit or Mockito, and never ends up in the artifact. system points to a file on the disk and should be avoided. import is not a real scope but includes a BOM within dependencyManagement. I always choose the narrowest one.'],
  ['t', 'How does Maven resolve version conflicts, and what can go wrong?', 'Maven builds the dependency tree and chooses for every group and artifact the version with the shortest distance from my project. If two have the same distance, the one that is declared first in the POM wins. The size of the version number is irrelevant. Entries in dependencyManagement override this for transitive dependencies.\nThe result may be an older version than one of the libraries needs. The project compiles, since my code does not use the missing method, and at runtime there is a NoSuchMethodError. I find it with dependency:tree in verbose mode, pin a suitable version in dependencyManagement, and use the Enforcer rule requireUpperBoundDeps so that the build reports such cases in future.'],
  ['t', 'What is the difference between `dependencies` and `dependencyManagement`?', 'Entries in dependencies are really added to the project, and inherited by all child modules. Entries in dependencyManagement add nothing. They only define version, scope and exclusions in case the artifact occurs, either because a module declares it without a version or because it arrives transitively.\nIn a multi-module project I put the versions in the dependencyManagement of the parent, and each module lists only what it needs. So there is one place for versions, and no module gets libraries that it does not use. If a module nevertheless states its own version, that one wins, which I would question in a review.'],
  ['t', 'What is a BOM, and why is it useful?', 'A bill of materials is a POM that consists mainly of dependencyManagement: a list of artifacts with versions that were tested together. I import it with type pom and scope import and can then declare the individual libraries without versions. Well-known examples are spring-boot-dependencies, the Jackson BOM or the JUnit BOM.\nThe benefit is consistency. Families of libraries such as Jackson consist of several artifacts, and mixing their versions leads to errors that are hard to find. With several BOMs the first one that names an artifact wins, and own entries beat them. One difference from a parent is that the properties of an imported BOM cannot be overridden.'],
  ['t', 'In production a `NoSuchMethodError` occurs, although all tests were green. How do you proceed?', 'The error says that a class was found but in a different version from the one against which the calling code was compiled. First I find out from which JAR the class comes, for example with -verbose:class or through its code source. Then I look at dependency:tree with verbose for this artifact and find all paths and the omitted versions.\nI choose a version that suits all callers and pin it in dependencyManagement, or update the library that drags in the old one. Then I check why the tests did not find it: perhaps the call is not covered, or the test class path differs. Finally requireUpperBoundDeps goes into the build. If tree and artifact differ, a server library may interfere.'],
  ['t', 'When do you use an exclusion, and which alternatives do you check first?', 'I use an exclusion when an artifact should not arrive at all through a certain library, for example commons-logging when the project logs through SLF4J, or an old javax artifact that now has a jakarta successor under different coordinates. Maven does not recognise such duplicates as a conflict.\nIf it is only about the version, dependencyManagement is the right place. If an exclusion is necessary because a library is old, I first look for a newer version. An exclusion works only for the one path, so I check the tree afterwards, and I write a comment with the reason. If something must never appear, the Enforcer rule bannedDependencies is more reliable.'],
  ['t', 'What do you pay attention to with the dependencies of a library that others use?', 'Each compile dependency is imposed on all users and can collide with their versions. I therefore keep the number small and sometimes write ten lines myself. I choose the scope carefully: test for tests, provided for what the environment supplies, optional for integrations that only some users need.\nTypes of other libraries should not appear in my public API, since otherwise their version becomes part of my compatibility promise. I compile against the oldest version that I want to support, and test against several. If I need a library internally that often leads to conflicts, relocation by shading is possible, but then I have to take care of its security updates.'],
  ['t', 'How do you keep the dependencies of a project up to date?', 'Versions are fixed in the POM, mostly through the BOM of the framework. A tool such as Renovate or Dependabot opens a pull request for each new version, CI runs the tests, and small updates are merged quickly, some even automatically. In this way each step is small and it is clear which update caused a problem.\nOpen ranges or LATEST I avoid, because the same commit would give different results. In addition a scanner reports known vulnerabilities, and here speed counts, which is possible only if the project is not far behind. I regularly check manual version overrides to see whether they are still needed, because an old one can hold back the version of the BOM.'],
  ['t', 'What does it mean to use a dependency that is only transitive, and why is it a problem?', 'My code imports a class from library B, although only library A is in my POM and brings B along. It compiles, because compile dependencies are passed on. But I rely on an implementation detail of A. If A replaces B by something else in a minor version, or changes it to runtime, my build breaks, and the version of B is determined by A and not by me.\nThe rule is therefore to declare directly what I use directly. mvn dependency:analyze reports used undeclared dependencies. Starters of Spring Boot are an accepted exception, because they exist precisely to bring a group of libraries. Gradle prevents the problem partly by separating api and implementation.'],
  ['t', 'Compare the dependency resolution of Maven and Gradle.', 'Both use the same repositories and coordinates. In a conflict Maven takes the version nearest to the root and at equal depth the one declared first. Gradle takes the highest version requested by anybody, which avoids missing methods more often but may bring in an incompatible major version unnoticed.\nIn Gradle I can influence it with constraints, strict versions, platforms, which correspond to BOMs, or failOnVersionConflict. Maven has dependencyManagement and Enforcer rules. Gradle also separates api from implementation, so that internal dependencies do not appear on the compile class path of users. When migrating from one tool to the other I therefore compare the resolved lists, since the same declarations can give different versions.'],
  ['c', 'Nearest wins', 'Write `class Tree` with `static Map<String, String> resolve(List<String> direct, Map<String, List<String>> poms, Map<String, String> managed)`. Dependencies are written `id:version`; `poms` maps `id:version` to the ordered list of its dependencies. The smallest depth wins, then the order. `managed` overrides the version of **transitive** dependencies only (direct ones state their version). Dependencies of a version that lost are not followed. Cycles must not lead to an endless loop. Result sorted by id.',
    `import java.util.*;

class Tree {
    static Map<String, String> resolve(List<String> direct, Map<String, List<String>> poms, Map<String, String> managed) {
        Map<String, String> chosen = new TreeMap<>();
        for (String d : direct) visit(d, poms, chosen);
        return chosen;
    }
    private static void visit(String d, Map<String, List<String>> poms, Map<String, String> chosen) {
        String[] p = d.split(":");
        if (chosen.putIfAbsent(p[0], p[1]) != null) return;
        for (String t : poms.getOrDefault(d, List.of())) visit(t, poms, chosen);
    }
}`,
    `Map<String, List<String>> poms = Map.of(
    "a:1", List.of("x:1", "core:1"), "x:1", List.of("deep:1"), "b:1", List.of("deep:2", "core:2"),
    "deep:1", List.of("old:1"), "deep:2", List.of("a:1", "neu:1"), "core:3", List.of("extra:1"));
checkEq("{a=1, b=1, core=1, deep=2, neu=1, x=1}", Tree.resolve(List.of("a:1", "b:1"), poms, Map.of()).toString(), "nearest, then first; the loser's dependencies are missing");
checkEq("{a=1, b=1, core=2, deep=2, neu=1, x=1}", Tree.resolve(List.of("b:1", "a:1"), poms, Map.of()).toString(), "order decides");
checkEq("{a=1, core=3, deep=1, extra=1, old=1, x=1}", Tree.resolve(List.of("a:1"), poms, Map.of("core", "3")).toString(), "managed version with its own dependencies");
checkEq("{a=1, core=2, deep=1, old=1, x=1}", Tree.resolve(List.of("a:1", "core:2"), poms, Map.of("core", "3")).toString(), "direct beats management");
checkEq("{p=1, q=1}", Tree.resolve(List.of("p:1"), Map.of("p:1", List.of("q:1"), "q:1", List.of("p:2")), Map.of()).toString(), "cycle");`,
    `import java.util.*;

class Tree {
    static Map<String, String> resolve(List<String> direct, Map<String, List<String>> poms, Map<String, String> managed) {
        Map<String, String> chosen = new TreeMap<>();
        Deque<String> queue = new ArrayDeque<>();
        for (String d : direct) {
            String[] p = d.split(":");
            choose(p[0], p[1], chosen, queue);
        }
        while (!queue.isEmpty())                                   // breadth first = by depth
            for (String t : poms.getOrDefault(queue.remove(), List.of())) {
                String[] p = t.split(":");
                choose(p[0], managed.getOrDefault(p[0], p[1]), chosen, queue);
            }
        return chosen;
    }

    private static void choose(String id, String version, Map<String, String> chosen, Deque<String> queue) {
        if (chosen.putIfAbsent(id, version) == null) queue.add(id + ":" + version);
    }
}`],
  ['c', 'Class paths by scope', 'Given `enum Scope { COMPILE, PROVIDED, RUNTIME, TEST }` and `record Dep(String id, Scope scope)`. Write `class Paths` with `static Set<String> classPath(String kind, List<Dep> direct, Map<String, List<Dep>> poms)` for kind `"compile"`, `"runtime"` or `"test"` (otherwise `IllegalArgumentException`). Follow transitive dependencies to any depth according to Maven’s table: PROVIDED and TEST ones of others are not passed on, otherwise COMPILE → scope of the next, any other scope is retained. If an artifact is reached by several paths, it is on the class path if **one** of them leads there. Result sorted.',
    `import java.util.*;

enum Scope { COMPILE, PROVIDED, RUNTIME, TEST }
record Dep(String id, Scope scope) {}
class Paths {
    static Set<String> classPath(String kind, List<Dep> direct, Map<String, List<Dep>> poms) {
        Set<String> out = new TreeSet<>();
        for (Dep d : direct) if (d.scope().name().equalsIgnoreCase(kind)) out.add(d.id());
        return out;
    }
}`,
    `List<Dep> direct = List.of(new Dep("web", Scope.COMPILE), new Dep("servlet", Scope.PROVIDED), new Dep("driver", Scope.RUNTIME), new Dep("junit", Scope.TEST));
Map<String, List<Dep>> poms = Map.of(
    "web", List.of(new Dep("json", Scope.COMPILE), new Dep("log-impl", Scope.RUNTIME), new Dep("mock", Scope.TEST), new Dep("lombok", Scope.PROVIDED)),
    "log-impl", List.of(new Dep("log-api", Scope.COMPILE)),
    "junit", List.of(new Dep("log-api", Scope.COMPILE), new Dep("assert", Scope.RUNTIME)),
    "servlet", List.of(new Dep("el", Scope.COMPILE)),
    "json", List.of(new Dep("web", Scope.COMPILE)));
checkEq("[el, json, servlet, web]", Paths.classPath("compile", direct, poms).toString(), "compile");
checkEq("[driver, json, log-api, log-impl, web]", Paths.classPath("runtime", direct, poms).toString(), "runtime");
checkEq("[assert, driver, el, json, junit, log-api, log-impl, servlet, web]", Paths.classPath("test", direct, poms).toString(), "test");
boolean ill = false;
try { Paths.classPath("system", direct, poms); } catch (IllegalArgumentException e) { ill = true; }
check(ill, "unknown kind");`,
    `import java.util.*;

enum Scope { COMPILE, PROVIDED, RUNTIME, TEST }
record Dep(String id, Scope scope) {}

class Paths {
    static Set<String> classPath(String kind, List<Dep> direct, Map<String, List<Dep>> poms) {
        Set<Scope> visible = switch (kind) {
            case "compile" -> EnumSet.of(Scope.COMPILE, Scope.PROVIDED);
            case "runtime" -> EnumSet.of(Scope.COMPILE, Scope.RUNTIME);
            case "test" -> EnumSet.allOf(Scope.class);
            default -> throw new IllegalArgumentException(kind);
        };
        Set<String> out = new TreeSet<>();
        Set<Dep> seen = new HashSet<>(direct);                     // id AND scope: other paths count, too
        Deque<Dep> queue = new ArrayDeque<>(direct);
        while (!queue.isEmpty()) {
            Dep d = queue.remove();
            if (visible.contains(d.scope())) out.add(d.id());
            for (Dep t : poms.getOrDefault(d.id(), List.of())) {
                if (t.scope() == Scope.PROVIDED || t.scope() == Scope.TEST) continue;
                Dep next = new Dep(t.id(), d.scope() == Scope.COMPILE ? t.scope() : d.scope());
                if (seen.add(next)) queue.add(next);
            }
        }
        return out;
    }
}`],
  ['c', 'Upper bounds', 'Write `class UpperBounds` with `static List<String> check(Map<String, String> chosen, Map<String, List<String>> requests)`. `chosen` maps id → chosen version; `requests` maps a requester to its wishes `id:version`. Report each wish that is **newer** than the chosen version as `"id: chosen C, but R needs V"`, sorted by id, then by requester. Versions consist of numbers with points and are compared numerically (missing parts = 0). A wish for an artifact without a chosen version → `"id: missing, but R needs V"`.',
    `import java.util.*;

class UpperBounds {
    static List<String> check(Map<String, String> chosen, Map<String, List<String>> requests) {
        List<String> out = new ArrayList<>();
        requests.forEach((r, wishes) -> {
            for (String w : wishes) {
                String[] p = w.split(":");
                if (chosen.get(p[0]).compareTo(p[1]) < 0) out.add(p[0] + ": chosen " + chosen.get(p[0]) + ", but " + r + " needs " + p[1]);
            }
        });
        return out;
    }
}`,
    `checkEq(List.of(), UpperBounds.check(Map.of("core", "2.10"), Map.of("a", List.of("core:2.9"), "b", List.of("core:2.10.0"))), "numeric comparison, equal versions");
checkEq(List.of("core: chosen 1.9, but b needs 1.10", "core: chosen 1.9, but z needs 2", "json: missing, but z needs 1.0"),
    UpperBounds.check(Map.of("core", "1.9"), Map.of("z", List.of("json:1.0", "core:2"), "b", List.of("core:1.10"), "c", List.of("core:1.8"))), "sorted by id, then requester");
checkEq(List.of(), UpperBounds.check(Map.of(), Map.of()), "empty");`,
    `import java.util.*;

class UpperBounds {
    static List<String> check(Map<String, String> chosen, Map<String, List<String>> requests) {
        record Finding(String id, String requester, String text) {}
        List<Finding> found = new ArrayList<>();
        requests.forEach((requester, wishes) -> {
            for (String wish : wishes) {
                String[] p = wish.split(":");
                String have = chosen.get(p[0]);
                String need = ", but " + requester + " needs " + p[1];
                if (have == null) found.add(new Finding(p[0], requester, p[0] + ": missing" + need));
                else if (compare(have, p[1]) < 0) found.add(new Finding(p[0], requester, p[0] + ": chosen " + have + need));
            }
        });
        return found.stream()
                .sorted(Comparator.comparing(Finding::id).thenComparing(Finding::requester))
                .map(Finding::text).toList();
    }

    private static int compare(String a, String b) {
        String[] x = a.split("\\\\."), y = b.split("\\\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int c = Integer.compare(i < x.length ? Integer.parseInt(x[i]) : 0, i < y.length ? Integer.parseInt(y[i]) : 0);
            if (c != 0) return c;
        }
        return 0;
    }
}`],
],
'maven-advanced': [
  ['m', 'What does an `<execution>` in a plugin define?', ['Which goal runs in which phase with which configuration', 'The operating system', 'The order of the modules', 'The version of Maven'], 0, 'A plugin can have several executions.'],
  ['m', 'What does `<pluginManagement>` do?', ['It runs all plugins', 'It provides versions and settings in case a plugin is used', 'It deletes old plugins', 'It installs plugins in the IDE'], 1, 'The plugin is activated only under `<plugins>`.'],
  ['m', 'Which packaging does a root POM with `<modules>` need?', ['`jar`', '`war`', '`pom`', '`zip`'], 2, 'It creates no artifact of its own except the POM.'],
  ['m', 'What is the difference between `<parent>` and `<modules>`?', ['There is none', '`<modules>` inherits, `<parent>` builds', 'Both build in parallel', '`<parent>` inherits settings, `<modules>` builds together'], 3, 'One POM often does both jobs.'],
  ['m', 'What determines the order in the reactor?', ['The dependencies between the modules', 'The alphabet', 'The size of the modules', 'Only the order in `<modules>`'], 0, 'The list counts only among independent modules.'],
  ['m', 'What does `mvn verify -pl web` do without `-am`?', ['It builds all modules', 'It builds only web and takes neighbours from the repository, possibly old ones', 'It always fails', 'It skips tests'], 1, 'Therefore usually with -am.'],
  ['m', 'What does `-amd` mean?', ['Build for AMD processors', 'All modules in debug mode', 'Also build the modules that depend on the chosen one', 'No deployment'], 2, 'Also make dependents: useful to check the effects of a change.'],
  ['m', 'What is the trap with `activeByDefault`?', ['It is always active', 'It works only on Windows', 'It deletes other profiles', 'It is switched off as soon as another profile in the same POM is active'], 3, '`mvn help:active-profiles` shows the state.'],
  ['m', 'Why is `mvn package -Pprod` with production settings in the JAR a mistake?', ['The tested artifact is then not the delivered one', 'The JAR gets too large', 'Profiles are obsolete', 'Production does not know Maven'], 0, 'Settings of an environment belong outside the artifact.'],
  ['m', 'How does Maven find the password for a repository named in the POM?', ['It asks every time', 'By the same id in `<servers>` of `settings.xml`', 'By the URL', 'From the manifest'], 1, 'So the POM contains no secret.'],
  ['m', 'What is a proxy repository in Nexus?', ['A firewall', 'A repository for own releases', 'A cache in front of a remote repository such as Central', 'A backup'], 2, 'Every file is fetched only once.'],
  ['m', 'What is a group repository?', ['A repository for one team', 'A list of users', 'A repository with one groupId', 'Several repositories under a common address'], 3, 'Clients need to know only one URL.'],
  ['m', 'Why must releases in a hosted repository not be overwritable?', ['Otherwise different contents would exist under the same version', 'To save space', 'Because of the licence', 'Because Maven uses only HTTP GET'], 0, 'Local copies would never be renewed.'],
  ['m', 'What does `<mirrorOf>*</mirrorOf>` achieve?', ['It copies all artifacts', 'All requests go through this address', 'It turns off the cache', 'It mirrors the POM'], 1, 'Even repositories named in transitive POMs are redirected.'],
  ['m', 'What is dependency confusion?', ['A cycle between modules', 'A wrong scope', 'An attacker publishes an internal name with a higher version publicly', 'Two versions of a library'], 2, 'Routing rules for the own groupId help.'],
  ['m', 'Why does `${revision}` in Maven 3 need the flatten plugin?', ['For faster builds', 'For smaller JARs', 'For Java 25', 'Otherwise the published POM would contain the unresolved placeholder'], 3, 'Maven 4 resolves it by itself.'],
  ['m', 'What does `-rf :web` do?', ['It resumes the build at this module', 'It removes the folder', 'It renames the module', 'It runs only failed tests'], 0, 'Useful after a failure late in the build.'],
  ['m', 'Which plugin stops the build if the Java version is wrong?', ['Surefire', 'Enforcer', 'Shade', 'Versions'], 1, 'With the rule requireJavaVersion.'],
  ['m', 'What is required for Maven Central in addition to the JAR?', ['A Docker image', 'A video', 'Sources, Javadoc, PGP signatures and complete POM metadata', 'A Spring application'], 2, 'And a verified namespace.'],
  ['m', 'The reactor reports a cyclic reference between `order` and `customer`. What helps?', ['`-T 1C`', 'A higher version', 'Swapping the modules', 'Moving the common part into a third module or inverting a dependency'], 3, 'A cycle is a problem of design and not of the order.'],
  ['o', `static void visit(String m, Map<String, List<String>> d, Set<String> out) {
    for (String x : d.getOrDefault(m, List.of())) visit(x, d, out);
    out.add(m);
}
Map<String, List<String>> deps = Map.of("web", List.of("app"), "app", List.of("domain"));
Set<String> order = new LinkedHashSet<>();
for (String m : List.of("web", "domain", "app")) visit(m, deps, order);
System.out.println(order);`, ['[web, domain, app]', '[domain, app, web]', '[web, app, domain]', '[app, domain, web]'], 1, 'The dependencies come first, in spite of the order in the list.'],
  ['o', `static boolean m(String of, String id) {
    boolean r = false;
    for (String p : of.split(",")) { if (p.equals("!" + id)) return false; if (p.equals("*") || p.equals(id)) r = true; }
    return r;
}
System.out.println(m("*", "x") + " " + m("*,!x", "x") + " " + m("central", "x"));`, ['true true false', 'false false false', 'true false false', 'true false true'], 2, 'The exclusion with ! has priority over the asterisk.'],
  ['o', `Map<String, String> props = Map.of("revision", "2.2.0", "project.version", "1.0");
String s = "a-@revision@-@unknown@";
for (var e : props.entrySet()) s = s.replace("@" + e.getKey() + "@", e.getValue());
System.out.println(s);`, ['a-2.2.0-', 'a-@revision@-@unknown@', 'a-2.2.0-null', 'a-2.2.0-@unknown@'], 3, 'Maven too leaves unknown placeholders as they are; that is how they end up in published POMs.'],
  ['o', `List<String> modules = List.of("domain", "app", "db", "web");
String resumeFrom = "db";
System.out.println(modules.subList(modules.indexOf(resumeFrom), modules.size()));`, ['[db, web]', '[web]', '[domain, app, db]', '[db]'], 0, 'This is what -rf :db does.'],
  ['o', `static Set<String> active(Map<String, Boolean> profiles, Set<String> requested) {
    Set<String> on = new TreeSet<>(requested);
    if (on.isEmpty()) profiles.forEach((p, byDefault) -> { if (byDefault) on.add(p); });
    return on;
}
Map<String, Boolean> p = Map.of("dev", true, "it", false);
System.out.println(active(p, Set.of()) + " " + active(p, Set.of("it")));`, ['[dev] [dev, it]', '[dev] [it]', '[] [it]', '[dev, it] [it]'], 1, 'activeByDefault disappears as soon as another profile is active.'],
  ['o', `Map<String, String> parent = new HashMap<>(Map.of("java", "21", "junit", "5"));
Map<String, String> child = new HashMap<>(parent);
child.put("java", "25");
Map<String, String> sibling = new HashMap<>(parent);
System.out.println(child.get("java") + child.get("junit") + " " + sibling.get("java"));`, ['255 25', '215 21', '255 21', '25null 21'], 2, 'A child overrides only for itself.'],
  ['o', `Set<String> hosted = new HashSet<>();
List<String> log = new ArrayList<>();
for (String v : List.of("1.0", "1.1-SNAPSHOT", "1.1-SNAPSHOT", "1.0")) {
    if (v.endsWith("-SNAPSHOT")) log.add("ok");
    else log.add(hosted.add(v) ? "ok" : "409");
}
System.out.println(log);`, ['[ok, ok, 409, 409]', '[ok, ok, ok, ok]', '[409, ok, ok, ok]', '[ok, ok, ok, 409]'], 3, 'Snapshots may be uploaded again, releases not.'],
  ['o', `Map<String, List<String>> deps = new TreeMap<>(Map.of("app", List.of("domain"), "web", List.of("app"), "db", List.of("app"), "domain", List.of()));
Set<String> wanted = new TreeSet<>(Set.of("app"));
boolean more = true;
while (more) { more = false; for (var e : deps.entrySet()) if (!Collections.disjoint(e.getValue(), wanted)) more |= wanted.add(e.getKey()); }
System.out.println(wanted);`, ['[app, db, web]', '[app, domain]', '[app, db, domain, web]', '[app]'], 0, '-amd: app and everything that depends on it.'],
  ['o', `record Repo(String id, java.util.Map<String, String> content) {}
public class Main {
    static String find(java.util.List<Repo> group, String gav) {
        for (Repo r : group) if (r.content().containsKey(gav)) return r.id();
        return "404";
    }
    public static void main(String[] args) {
        var hosted = new Repo("hosted", java.util.Map.of("shop:api:1", "x"));
        var proxy = new Repo("proxy", java.util.Map.of("shop:api:1", "evil", "lib:1", "y"));
        var g = java.util.List.of(hosted, proxy);
        System.out.println(find(g, "shop:api:1") + " " + find(g, "lib:1") + " " + find(g, "lib:2"));
    }
}`, ['proxy proxy 404', 'hosted proxy 404', 'hosted proxy proxy', 'hosted hosted 404'], 1, 'In a group the order counts: own artifacts before foreign ones.'],
  ['o', `Map<String, Integer> minutes = Map.of("domain", 1, "app", 2, "db", 4, "web", 3);
int serial = minutes.values().stream().mapToInt(x -> x).sum();
int parallel = minutes.get("domain") + minutes.get("app") + Math.max(minutes.get("db"), minutes.get("web"));
System.out.println(serial + " " + parallel);`, ['10 4', '10 10', '10 7', '7 10'], 2, 'db and web are independent; the longest chain determines the time.'],
  ['o', `Map<String, String> servers = Map.of("releases", "tok1", "nexus", "tok2");
for (String id : List.of("releases", "release"))
    System.out.print(servers.getOrDefault(id, "401") + " ");
System.out.println();`, ['tok1 tok1 ', 'tok1 tok2 ', '401 401 ', 'tok1 401 '], 3, 'If the ids differ by one letter, Maven sends no credentials and gets 401.'],
  ['o', `List<String> log = new ArrayList<>();
boolean itFailed = true;
log.add("pre"); log.add("it");
log.add("post");
try { if (itFailed) throw new IllegalStateException("verify"); log.add("install"); }
catch (IllegalStateException e) { log.add("FAIL in " + e.getMessage()); }
System.out.println(log);`, ['[pre, it, post, FAIL in verify]', '[pre, it, FAIL in verify]', '[pre, it, post, install]', '[pre, FAIL in verify]'], 0, 'Failsafe reports the failure only in verify, so that post-integration-test can tidy up.'],
  ['t', 'What is the difference between inheritance and aggregation in Maven?', 'Inheritance is written in the child: with the element parent it takes over groupId, version, properties, dependencyManagement, plugins and more. The parent does not know its children. Aggregation is written in the root: with the element modules it lists subdirectories which are built together in one run. The modules do not have to know about it.\nIn most projects the root POM does both. But a company parent, for example, is only inherited, and a pure aggregator that builds several independent projects together only aggregates. The distinction helps when looking for errors: if a setting is missing, I check the parent relation and relativePath; if a module is not built, the list of modules.'],
  ['t', 'How do you structure a multi-module project, and when is it worth it?', 'Modules are worthwhile if the border should be enforced by the compiler, if several artifacts are published, or if parts can be built separately. A frequent structure is a domain module without a framework, an application module with the use cases, adapters, and one module that assembles everything to an executable JAR. The root contains versions and plugins centrally.\nFor a small service I would stay with one module and separate packages, checked by ArchUnit, because each module costs maintenance. What I avoid is a module common, where everything gathers, and cycles, which Maven rejects anyway. In everyday work I build with -pl and -am only what is needed.'],
  ['t', 'What are good and bad uses of Maven profiles?', 'Profiles change the build. Good uses are switching on slow tests, building a native image, signing for publication, or adapting to a JDK version. The result for users stays the same, or it is an additional artifact.\nBad is a profile per environment which packs addresses and settings into the artifact. Then there are several artifacts for a commit, and exactly the one for production was not tested. Settings of the environment belong outside, as environment variables or Spring profiles, which are chosen at start-up. I also avoid profiles that a developer must know in order to build at all; without any option the build should work and do what is usual.'],
  ['t', 'What does a repository manager such as Nexus or Artifactory do for a company?', 'It is a cache in front of public repositories, so that builds are faster and still work if the source is unavailable. It takes in the company’s own artifacts, separated into releases and snapshots. And it is a point of control: one sees which libraries are used, can block vulnerable or very new versions, and check licences.\nTechnically there are proxy, hosted and group repositories; developers and CI only use the address of the group. In settings.xml a mirror for everything is entered, so that no build bypasses it. Important settings are that releases cannot be overwritten, that own group names never come from outside, and that old snapshots are deleted.'],
  ['t', 'Where do you keep credentials for the repository, locally and in CI?', 'Never in the POM, since it is in version control. Locally they are in settings.xml in my home directory under servers; the id corresponds to the one in distributionManagement or of the mirror. I use a personal token with few rights rather than my password.\nIn CI the settings file contains only references to environment variables, and the CI system provides the secret, masked in the log. Better still are short-lived tokens that the CI job obtains through its identity. The right to upload releases only the pipeline of the main branch has. If a secret has got into Git, deleting the line is not enough: it has to be revoked and replaced at once.'],
  ['t', 'You changed a class in `domain`, but `web` still behaves as before. What is the reason?', 'Probably only web was built, with mvn -pl web or from its directory. Then Maven takes domain not from the source directory but from the local repository, and there is the version of the last install. The change is therefore missing, although it is visible in the editor.\nThe solution is to build from the root with -pl web -am, so that the required modules take part in the reactor. Then nothing has to be installed. mvn install of domain would also help but leaves a state in the local repository that later causes confusion again. For the same reason I use verify rather than install every day. In the IDE one should check whether the modules are linked as projects.'],
  ['t', 'How do integration tests run in Maven, and why does Failsafe have two goals?', 'Failsafe has the goals integration-test and verify, which are bound to the phases of the same name. The first runs classes such as OrderIT after the artifact has been packaged and records the result but does not stop the build if a test fails. The second reads the result and lets the build fail.\nIn between is the phase post-integration-test. There servers or containers that were started in pre-integration-test are stopped. If the build aborted at once, they would remain running. That is why one calls mvn verify and never mvn integration-test. With Testcontainers starting and stopping happens in the test itself, but the separation from the quick unit tests is still useful.'],
  ['t', 'How do you speed up a slow Maven build?', 'I measure first, with the times in the reactor summary or a profiler extension. Mostly the tests take the largest part. There parallel execution, reuse of the Spring context, shared containers and removing sleeps help. Then I build with several threads, -T 1C, which presupposes that the modules are independent of each other.\nFurther measures are building only affected modules with -pl and -am, a cache of the local repository in CI, the Maven Daemon for local work, and the build cache extension, which skips unchanged modules. I remove plugins nobody needs, and reports run only at night. Only if all this is not enough would I think about Gradle, because the change costs a lot.'],
  ['t', 'How does a release of a library work in your team?', 'The version is set by the pipeline, for example with the CI-friendly property revision or from a Git tag. The job starts from a clean checkout, runs verify with all tests, checks with the Enforcer that no snapshots are included, and then deploys once to the hosted release repository. After that the commit is tagged, and release notes are created.\nThe repository refuses a second upload of the same version. If something is wrong, there is a new version, never a changed old one. In a multi-module build all modules are uploaded at the end, so that no half release arises. For Maven Central signatures, sources and Javadoc are added, and because nothing can be deleted there, a manual approval.'],
  ['t', 'Parent POM or BOM: which do you use for company-wide defaults?', 'A parent can pass on everything: versions, plugin configuration, properties, repositories. But each project has only one parent, and many already use the Spring Boot starter parent. A BOM contains only versions of dependencies, but I can import as many as I like, and the project stays free in all other respects.\nFor libraries that belong together I therefore offer a BOM. For common build rules such as Enforcer, reports and plugin versions a small parent makes sense, which itself inherits from the Spring Boot parent or imports its BOM. I keep it short and version it like a library, so that projects update it deliberately. Large parents with opinions about everything lead to projects that stay on old versions for years.'],
  ['c', 'The reactor', 'Write `class Reactor` with `static List<String> order(LinkedHashMap<String, List<String>> modules)`: each module after its dependencies; if several are possible, the one that is **first in the list** comes next. Dependencies that are not modules are ignored. Cycle → `IllegalStateException`. And `static List<String> select(LinkedHashMap<String, List<String>> modules, Set<String> pl, boolean am, boolean amd)`: the selected modules in reactor order; unknown module in `pl` → `IllegalArgumentException`; with `am` also (transitively) what they need, with `amd` what needs them; with both, `am` applies to the dependents as well.',
    `import java.util.*;

class Reactor {
    static List<String> order(LinkedHashMap<String, List<String>> modules) { return new ArrayList<>(modules.keySet()); }
    static List<String> select(LinkedHashMap<String, List<String>> modules, Set<String> pl, boolean am, boolean amd) {
        return new ArrayList<>(pl);
    }
}`,
    `LinkedHashMap<String, List<String>> m = new LinkedHashMap<>();
m.put("web", List.of("app", "spring")); m.put("tools", List.of()); m.put("app", List.of("domain")); m.put("db", List.of("app", "driver")); m.put("domain", List.of()); m.put("driver", List.of());
checkEq(List.of("tools", "domain", "app", "web", "driver", "db"), Reactor.order(m), "first possible module of the list");
checkEq(List.of("web"), Reactor.select(m, Set.of("web"), false, false), "-pl");
checkEq(List.of("domain", "app", "web"), Reactor.select(m, Set.of("web"), true, false), "-am");
checkEq(List.of("app", "web", "db"), Reactor.select(m, Set.of("app"), false, true), "-amd");
checkEq(List.of("domain", "app", "web", "driver", "db"), Reactor.select(m, Set.of("app"), true, true), "-am -amd");
int errors = 0;
try { Reactor.select(m, Set.of("nope"), true, false); } catch (IllegalArgumentException e) { errors++; }
m.put("domain", List.of("web"));
try { Reactor.order(m); } catch (IllegalStateException e) { errors++; }
checkEq(2, errors, "unknown module and cycle");`,
    `import java.util.*;

class Reactor {
    static List<String> order(LinkedHashMap<String, List<String>> modules) {
        List<String> done = new ArrayList<>();
        while (done.size() < modules.size()) {
            String next = null;
            for (String m : modules.keySet())
                if (!done.contains(m) && ready(m, modules, done)) { next = m; break; }
            if (next == null) throw new IllegalStateException("cyclic reference");
            done.add(next);
        }
        return done;
    }

    private static boolean ready(String m, Map<String, List<String>> modules, List<String> done) {
        for (String d : modules.get(m)) if (modules.containsKey(d) && !done.contains(d)) return false;
        return true;
    }

    static List<String> select(LinkedHashMap<String, List<String>> modules, Set<String> pl, boolean am, boolean amd) {
        if (!modules.keySet().containsAll(pl)) throw new IllegalArgumentException("unknown module in " + pl);
        List<String> order = order(modules);
        Set<String> wanted = new HashSet<>(pl);
        if (amd)                                            // forwards: dependents come later
            for (String m : order) if (!Collections.disjoint(modules.get(m), wanted)) wanted.add(m);
        if (am)                                             // backwards: dependencies come earlier
            for (String m : order.reversed()) if (wanted.contains(m)) wanted.addAll(modules.get(m));
        return order.stream().filter(wanted::contains).toList();
    }
}`],
  ['c', 'Resolve placeholders', 'Write `class Props` with `static String resolve(String text, Map<String, String> user, Map<String, String> pom, Map<String, String> env)`: replace `${name}`; priority: `user` (from the command line, `-D`) before `pom`; `${env.X}` comes only from `env`. Values may contain placeholders themselves. Unknown ones remain literally. A cycle → `IllegalStateException` whose message contains the name. A `$` without a complete `{…}` stays unchanged.',
    `import java.util.*;

class Props {
    static String resolve(String text, Map<String, String> user, Map<String, String> pom, Map<String, String> env) {
        for (var e : pom.entrySet()) text = text.replace("\${" + e.getKey() + "}", e.getValue());
        return text;
    }
}`,
    `Map<String, String> pom = Map.of("revision", "1.0-SNAPSHOT", "name", "shop-\${revision}", "a", "\${b}", "b", "x\${a}", "cost", "5$");
Map<String, String> env = Map.of("TOKEN", "s3", "revision", "wrong");
checkEq("v1.0-SNAPSHOT", Props.resolve("v\${revision}", Map.of(), pom, env), "from the POM");
checkEq("shop-2.0!", Props.resolve("\${name}!", Map.of("revision", "2.0"), pom, env), "command line wins, nested");
checkEq("s3 \${TOKEN} \${env.NOPE}", Props.resolve("\${env.TOKEN} \${TOKEN} \${env.NOPE}", Map.of(), pom, env), "env and unknown ones");
checkEq("5$ and \${open and $x {y}", Props.resolve("\${cost} and \${open and $x {y}", Map.of(), pom, env), "stray characters");
checkEq("1.0-SNAPSHOT/1.0-SNAPSHOT", Props.resolve("\${revision}/\${revision}", Map.of(), pom, env), "twice is no cycle");
String msg = "";
try { Props.resolve("\${a}", Map.of(), pom, env); } catch (IllegalStateException e) { msg = e.getMessage(); }
check(msg != null && (msg.contains("a") || msg.contains("b")) && !msg.isEmpty(), "cycle");`,
    `import java.util.*;

class Props {
    static String resolve(String text, Map<String, String> user, Map<String, String> pom, Map<String, String> env) {
        return resolve(text, user, pom, env, new ArrayDeque<>());
    }

    private static String resolve(String text, Map<String, String> user, Map<String, String> pom,
                                  Map<String, String> env, Deque<String> path) {
        StringBuilder out = new StringBuilder();
        int pos = 0;
        while (true) {
            int start = text.indexOf("\${", pos);
            int end = start < 0 ? -1 : text.indexOf('}', start);
            if (end < 0) return out.append(text.substring(pos)).toString();
            out.append(text, pos, start);
            String name = text.substring(start + 2, end);
            String value = name.startsWith("env.") ? env.get(name.substring(4))
                    : user.containsKey(name) ? user.get(name) : pom.get(name);
            if (value == null) {
                out.append("\${");                          // unknown: copy the two characters and go on behind them
                pos = start + 2;
                continue;
            }
            if (path.contains(name)) throw new IllegalStateException("cycle in property " + name);
            path.push(name);
            out.append(resolve(value, user, pom, env, path));
            path.pop();
            pos = end + 1;
        }
    }
}`],
  ['c', 'A small repository manager', 'Write `class Nexus` with constructor `Nexus(Map<String, String> central, String ownGroup)`. `void deploy(String gav, String content)`: releases only once (`IllegalStateException("exists " + gav)`), `-SNAPSHOT` as often as you like; a groupId that is neither `ownGroup` nor below it (`ownGroup + "."`) → `IllegalArgumentException`. `Optional<String> get(String gav)`: own groups come **only** from the hosted part (protection against dependency confusion), others from Central through a cache: what has been fetched once remains available and unchanged, even if Central changes or fails. `int fetched()` = successful downloads from Central.',
    `import java.util.*;

class Nexus {
    private final Map<String, String> central;
    private final Map<String, String> hosted = new HashMap<>();
    Nexus(Map<String, String> central, String ownGroup) { this.central = central; }
    void deploy(String gav, String content) { hosted.put(gav, content); }
    Optional<String> get(String gav) {
        return Optional.ofNullable(central.containsKey(gav) ? central.get(gav) : hosted.get(gav));
    }
    int fetched() { return 0; }
}`,
    `Map<String, String> central = new HashMap<>(Map.of("org.lib:core:1", "core", "com.shop:api:9", "evil", "com.shopping:x:1", "x"));
Nexus n = new Nexus(central, "com.shop");
n.deploy("com.shop:api:1", "api1"); n.deploy("com.shop.web:ui:1-SNAPSHOT", "a"); n.deploy("com.shop.web:ui:1-SNAPSHOT", "b");
checkEq(Optional.of("api1"), n.get("com.shop:api:1"), "hosted");
checkEq(Optional.of("b"), n.get("com.shop.web:ui:1-SNAPSHOT"), "snapshot replaced");
checkEq(Optional.empty(), n.get("com.shop:api:9"), "own name never from outside");
checkEq(Optional.of("x"), n.get("com.shopping:x:1"), "a similar name is foreign");
checkEq(Optional.of("core"), n.get("org.lib:core:1"), "proxy");
central.put("org.lib:core:1", "changed");
checkEq(Optional.of("core"), n.get("org.lib:core:1"), "cache");
central.clear();
checkEq(Optional.of("core"), n.get("org.lib:core:1"), "Central fails");
checkEq(Optional.empty(), n.get("org.lib:core:2"), "unknown");
checkEq(2, n.fetched(), "downloads");
String msg = ""; boolean ill = false;
try { n.deploy("com.shop:api:1", "again"); } catch (IllegalStateException e) { msg = e.getMessage(); }
try { n.deploy("com.shopping:x:2", "?"); } catch (IllegalArgumentException e) { ill = true; }
checkEq("exists com.shop:api:1", msg, "no redeploy");
checkEq(Optional.of("api1"), n.get("com.shop:api:1"), "content unchanged");
check(ill, "foreign group");`,
    `import java.util.*;

class Nexus {
    private final Map<String, String> central;
    private final String ownGroup;
    private final Map<String, String> hosted = new HashMap<>();
    private final Map<String, String> cache = new HashMap<>();

    Nexus(Map<String, String> central, String ownGroup) {
        this.central = central;
        this.ownGroup = ownGroup;
    }

    void deploy(String gav, String content) {
        if (!own(gav)) throw new IllegalArgumentException("foreign group: " + gav);
        if (!gav.endsWith("-SNAPSHOT") && hosted.containsKey(gav)) throw new IllegalStateException("exists " + gav);
        hosted.put(gav, content);
    }

    Optional<String> get(String gav) {
        if (own(gav)) return Optional.ofNullable(hosted.get(gav));
        return Optional.ofNullable(cache.computeIfAbsent(gav, central::get));     // null is not stored
    }

    int fetched() { return cache.size(); }

    private boolean own(String gav) {
        String group = gav.substring(0, gav.indexOf(':'));
        return group.equals(ownGroup) || group.startsWith(ownGroup + ".");
    }
}`],
],
'gradle': [
  ['m', 'What is the central model of Gradle?', ['A directed graph of tasks without cycles', 'A fixed list of phases', 'A list of shell scripts', 'A database'], 0, 'Only what the requested task needs is run.'],
  ['m', 'In which phase are the build scripts executed?', ['Initialization', 'Configuration', 'Execution', 'Deployment'], 1, 'And this for each call, unless the configuration cache applies.'],
  ['m', 'What is the most frequent beginner’s error with own tasks?', ['Too many comments', 'A missing semicolon', 'Work is written directly into the configuration block and not into `doLast`', 'A name in lower case'], 2, 'It then runs even if the task is not requested.'],
  ['m', 'What is the difference between `implementation` and `api`?', ['`api` is faster', '`implementation` is only for tests', '`api` is for REST', '`api` is visible to users when compiling, `implementation` is not'], 3, 'That avoids accidental use and unnecessary recompilation.'],
  ['m', 'Which configuration corresponds to the Maven scope `provided`?', ['`compileOnly`', '`runtimeOnly`', '`api`', '`testImplementation`'], 0, 'Available when compiling, not packed.'],
  ['m', 'Which version wins in a conflict in Gradle by default?', ['The nearest', 'The highest', 'The first declared', 'The lowest'], 1, 'Maven decides by distance.'],
  ['m', 'What does `UP-TO-DATE` mean behind a task?', ['It uses the newest library', 'It was successful', 'Inputs and outputs are unchanged since the last run, so it was skipped', 'It came from the remote cache'], 2, 'Contents are compared, not dates.'],
  ['m', 'What does `FROM-CACHE` mean?', ['The task ran twice', 'The class path was cached', 'The daemon was running', 'The outputs were taken from the build cache under the hash of the inputs'], 3, 'They may have been created on another machine.'],
  ['m', 'Which command explains why a certain version was chosen?', ['`dependencyInsight`', '`tasks`', '`projects`', '`wrapper`'], 0, '`dependencies` shows only the tree.'],
  ['m', 'How do you import a Maven BOM?', ['`include(...)`', '`implementation(platform(...))`', '`apply(...)`', '`exclude(...)`'], 1, 'With `enforcedPlatform` its versions are forced.'],
  ['m', 'What does `gradle/libs.versions.toml` contain?', ['The JVM options', 'The task graph', 'The version catalog', 'The local cache'], 2, 'Names and versions of libraries and plugins.'],
  ['m', 'Why should `gradle-wrapper.jar` be examined in a pull request?', ['It is large', 'It is outdated', 'It contains the version number', 'It is a program that runs on every developer’s and CI computer'], 3, 'CI should compare it with the published checksums.'],
  ['m', 'Does `./gradlew jar` run the tests?', ['No, because `jar` does not depend on `test`', 'Yes, as with Maven', 'Only failed ones', 'Only with JUnit 4'], 0, '`build` includes `check` and thus the tests.'],
  ['m', 'What must be true for the build cache to deliver correct results?', ['All tasks have the same name', 'All inputs are declared and the task is deterministic', 'The project has one module', 'The tests are switched off'], 1, 'An undeclared input leads to a wrong hit.'],
  ['m', 'Why is `tasks.register` better than `tasks.create`?', ['It is shorter', 'It runs in parallel', 'The task is configured only when it is needed', 'It creates a log'], 2, 'This keeps the configuration phase short.'],
  ['m', 'What does the configuration cache store?', ['Downloaded JARs', 'Test results', 'Passwords', 'The result of the configuration phase'], 3, 'It is a different thing from the build cache.'],
  ['m', 'What does a toolchain define?', ['The JDK for compiling and testing, independently of the one that runs Gradle', 'The IDE', 'The operating system', 'The order of plugins'], 0, 'So the project does not depend on JAVA_HOME.'],
  ['m', 'What should be considered with `--scan`?', ['It deletes the cache', 'Details of the build are uploaded to a server', 'It needs Java 8', 'It runs only on Linux'], 1, '`--profile` creates a local report.'],
  ['m', 'Who should have write access to a shared remote build cache?', ['Everyone', 'Nobody', 'Only CI', 'Only the newest member of the team'], 2, 'Whoever writes there can influence foreign artifacts.'],
  ['m', 'What does *compile avoidance* mean?', ['Compiling at night', 'Writing less code', 'Using an interpreter', 'Dependent modules are not recompiled if the public signatures of a module are unchanged'], 3, 'A change within a method body does not affect them.'],
  ['o', `static void collect(String t, Map<String, List<String>> g, Set<String> out) {
    for (String d : g.getOrDefault(t, List.of())) collect(d, g, out);
    out.add(t);
}
Map<String, List<String>> g = Map.of("build", List.of("jar", "test"), "jar", List.of("classes"), "test", List.of("classes"));
Set<String> a = new LinkedHashSet<>(), b = new LinkedHashSet<>();
collect("jar", g, a); collect("build", g, b);
System.out.println(a + " " + b);`, ['[classes, jar] [classes, jar, classes, test, build]', '[classes, jar] [classes, jar, test, build]', '[jar, classes] [build, jar, test, classes]', '[classes, jar, test] [classes, jar, test, build]'], 1, 'Each task runs once, and jar needs no tests.'],
  ['o', `Map<String, Integer> last = new HashMap<>();
List<String> log = new ArrayList<>();
for (String content : List.of("a", "a", "b", "a")) {
    int key = content.hashCode();
    log.add(Integer.valueOf(key).equals(last.get("compile")) ? "skip" : "run");
    last.put("compile", key);
}
System.out.println(log);`, ['[run, skip, run, skip]', '[run, run, run, run]', '[run, skip, run, run]', '[run, skip, skip, skip]'], 2, 'The up-to-date check only knows the last run; going back means running again.'],
  ['o', `Map<String, String> cache = new HashMap<>();
int[] runs = {0};
for (String content : List.of("a", "a", "b", "a"))
    cache.computeIfAbsent(content, c -> { runs[0]++; return "out-" + c; });
System.out.println(runs[0] + " " + cache.get("a"));`, ['4 out-a', '3 out-a', '1 out-a', '2 out-a'], 3, 'The build cache also knows older results.'],
  ['o', `List<String> log = new ArrayList<>();
List<Runnable> doLast = new ArrayList<>();
log.add("configured"); doLast.add(() -> log.add("hi"));
log.add("graph ready");
doLast.forEach(Runnable::run);
System.out.println(log);`, ['[configured, graph ready, hi]', '[configured, hi, graph ready]', '[hi, configured, graph ready]', '[configured, graph ready]'], 0, 'What is registered in doLast runs only in the execution phase.'],
  ['o', `int[] calls = {0};
Supplier<String> expensive = () -> { calls[0]++; return "v"; };
String eager = expensive.get();
Supplier<String> lazy = expensive;
boolean taskRequested = false;
if (taskRequested) System.out.print(eager + lazy.get());
System.out.println(calls[0]);`, ['0', '1', '2', 'v1'], 1, 'The eager value was calculated in vain, the lazy one not at all.'],
  ['o', `List<String> wanted = List.of("1.9", "1.10", "1.2");
String text = Collections.max(wanted);
String numeric = wanted.stream().max(Comparator.comparingInt(v -> Integer.parseInt(v.split("\\\\.")[1]))).get();
System.out.println(text + " " + numeric);`, ['1.10 1.10', '1.9 1.9', '1.9 1.10', '1.2 1.10'], 2, 'As text 1.9 would be larger; versions have to be compared numerically.'],
  ['o', `Map<String, String> abi = new HashMap<>();
List<String> log = new ArrayList<>();
for (String[] v : new String[][]{{"int f()", "return 1"}, {"int f()", "return 2"}, {"long f()", "return 2"}}) {
    log.add(v[0].equals(abi.get("domain")) ? "web skipped" : "web compiled");
    abi.put("domain", v[0]);
}
System.out.println(log);`, ['[web compiled, web compiled, web compiled]', '[web skipped, web skipped, web compiled]', '[web compiled, web skipped, web skipped]', '[web compiled, web skipped, web compiled]'], 3, 'Only a change to the signature affects dependent modules.'],
  ['o', `Map<String, String> cache = new HashMap<>();
String[] env = {"DE"};
Function<String, String> task = in -> cache.computeIfAbsent(in, i -> i + "-" + env[0]);
String first = task.apply("src");
env[0] = "FR";
System.out.println(first + " " + task.apply("src"));`, ['src-DE src-DE', 'src-DE src-FR', 'src-FR src-FR', 'src-DE null'], 0, 'The undeclared input is not part of the key, so the cache delivers a wrong result.'],
  ['o', `Set<String> api = Set.of("money"), implementation = Set.of("guava");
Set<String> compileForUser = new TreeSet<>(api);
Set<String> runtimeForUser = new TreeSet<>(api); runtimeForUser.addAll(implementation);
System.out.println(compileForUser + " " + runtimeForUser);`, ['[guava, money] [guava, money]', '[money] [guava, money]', '[money] [money]', '[guava] [guava, money]'], 1, 'implementation is there at runtime but hidden when compiling.'],
  ['o', `Map<String, List<String>> g = Map.of("a", List.of("b"), "b", List.of("c"), "c", List.of("a"));
Set<String> path = new LinkedHashSet<>();
String at = "a";
while (path.add(at)) at = g.get(at).get(0);
System.out.println("cycle at " + at + " after " + path.size());`, ['cycle at c after 3', 'cycle at b after 3', 'cycle at a after 3', 'cycle at a after 4'], 2, 'Gradle aborts with “Circular dependency between the following tasks”.'],
  ['o', `String alias = "jackson-databind";
Map<String, String> versions = Map.of("jackson", "2.23.1");
String accessor = "libs." + alias.replace('-', '.');
System.out.println(accessor + " " + versions.get(alias.split("-")[0]));`, ['libs.jackson-databind 2.23.1', 'libs.jackson.databind null', 'jackson.databind 2.23.1', 'libs.jackson.databind 2.23.1'], 3, 'Hyphens in the catalog become dots in the script.'],
  ['o', `Map<String, Integer> ms = new LinkedHashMap<>(Map.of("compile", 40));
ms.put("test", 100); ms.put("jar", 5);
Set<String> skipped = Set.of("compile", "jar");
int run = 0;
for (var e : ms.entrySet()) if (!skipped.contains(e.getKey())) run += e.getValue();
System.out.println(run + " of " + ms.values().stream().mapToInt(x -> x).sum());`, ['100 of 145', '45 of 145', '145 of 145', '100 of 100'], 0, 'Only the test task remains.'],
  ['t', 'What are the three phases of a Gradle build, and why does the distinction matter?', 'In the initialization phase Gradle reads the settings file and determines which projects take part. In the configuration phase it executes the build scripts, creates and configures the tasks and calculates the graph. In the execution phase the required tasks run in the right order.\nThe distinction matters, because the configuration takes place for every call. If somebody reads files there, starts a process or accesses the network, every command becomes slower, even gradle help. Work therefore belongs in the actions of a task, that is in doLast or a method with TaskAction, and values are passed as providers. The configuration cache can even skip this phase if the scripts keep to these rules.'],
  ['t', 'Explain `implementation` versus `api` with an example.', 'Both add a dependency that I need for compiling and running. With api it is also placed on the compile class path of the projects that use mine; with implementation only on their runtime class path. If my library has a public method that returns Money from the library Moneta, users need this type, so it is api. If I use Guava only inside a method, it is implementation.\nThe advantages of implementation are that nobody relies on my internal libraries by mistake, so I can exchange them, and that Gradle does not have to recompile dependent modules when they change. I therefore start with implementation and change to api only if the compiler of a user would need the type.'],
  ['t', 'Why is Gradle often faster than Maven?', 'Gradle knows inputs and outputs of each task. If their contents are unchanged, the task is skipped. Java is compiled incrementally, and if only method bodies change in a module, dependent modules are not compiled again. With the build cache results can be reused from other branches or computers, for instance those of CI.\nIn addition there are the daemon, which keeps a warm JVM, parallel execution of independent projects, and the configuration cache. Maven has parallel builds as well, a daemon as a separate project and a build cache as an extension, but its phases do not know what they need. For a small project with slow tests the difference is small, since both have to run changed tests.'],
  ['t', 'What is the difference between the up-to-date check and the build cache?', 'The up-to-date check compares the fingerprints of inputs and outputs with those of the last run in the same directory. If they are equal, nothing happens, and the existing files stay where they are. After changing the branch or deleting the build directory it does not help.\nThe build cache stores outputs under a key calculated from all inputs, locally or on a server. If the same inputs occur again, the results are copied, even if they were created by another computer. It has to be switched on, and tasks must be marked as cacheable. Both presuppose completely declared inputs. For the shared cache only CI should have write access.'],
  ['t', 'How do you manage versions in a Gradle project with many modules?', 'What I declare myself is in the version catalog, the file libs.versions.toml in the directory gradle. All modules refer to it with names such as libs.jackson.databind, and an update is a change of one line. For families of libraries and for transitive versions I import a platform, that is a BOM, or define constraints, because the catalog alone does not influence transitive versions.\nCommon settings such as toolchain, test configuration and compiler options are in convention plugins in an included build, not in a subprojects block of the root, which couples the modules. In addition dependency locking can record the resolved versions. Updates are proposed by a robot, and CI checks them.'],
  ['t', 'How do you examine a version conflict in Gradle?', 'With gradlew dependencies for the configuration in question, usually runtimeClasspath, I see the tree. A version that was raised is shown with an arrow. With dependencyInsight and the name of the library I get all requesters and the reason for the choice, for example by conflict resolution or by constraint.\nBy default the highest version wins. If it does not suit, for instance because it is a new major version, I set a constraint with strictly and a reason, or import the BOM that fits. With failOnVersionConflict I can force conflicts to be decided explicitly. If I migrate from Maven, I compare the resolved lists of both, since Maven chooses the nearest version and not the highest.'],
  ['t', 'What does the Gradle Wrapper do, and what are the security aspects?', 'The wrapper consists of scripts, a properties file and a small JAR in the repository. It downloads the stated Gradle version and starts it. So all developers and CI use the same version without an installation, and an update is a commit.\nThe JAR is a binary program that everybody executes without looking. A manipulated one in a pull request would be an attack on all developers and the CI server. Therefore I compare it in CI with the published checksums, for which there is a ready-made action, and enter distributionSha256Sum so that the downloaded distribution is checked as well. I update the wrapper with the wrapper task and not by copying files from anywhere.'],
  ['t', 'What do you pay attention to when writing your own Gradle task?', 'I write a class with annotated properties: Input for values, InputFiles for files, OutputFile or OutputDirectory for results, and one method with TaskAction. Then Gradle can skip the task, cache it, and derive dependencies if I connect the output of one task with the input of another. I register it with tasks.register, so that it is configured only when required.\nThe action must not access the project object, otherwise the configuration cache does not work. Results must be deterministic, without timestamps or absolute paths. If the logic is longer than a few lines, it moves from the script to a plugin in build-logic, where it can be tested with TestKit.'],
  ['t', 'When would you choose Maven and when Gradle?', 'For a normal service of moderate size I would take what the team and the company know. Maven has the advantage of uniformity: every project looks the same, there is little to configure and hardly any breaking changes. This is valuable if many people change between projects.\nGradle I would choose for large projects with many modules, where skipping and caching save much time every day, for Android, or if the build has special steps such as code generation. The price is a longer learning phase, more freedom for mistakes and regular adaptation to new major versions. I would not migrate a running project just because of taste. First I would measure where the time in the build goes.'],
  ['t', 'Why is `./gradlew clean build` usually a bad habit?', 'clean deletes all outputs, and with them the basis for skipping tasks. Everything has to be compiled, tested and packed again, although only one class may have changed. In a large project that means minutes instead of seconds. With the build cache part of it is caught, but the files still have to be copied.\nThe habit comes from tools which do not reliably recognise changes. In Gradle the comparison of contents is reliable if all inputs are declared. If a clean is necessary to get a correct result, this points to a faulty task that has undeclared inputs, and that should be corrected. In CI the checkout is usually fresh anyway, so that clean has no effect there.'],
  ['c', 'A task graph', 'Write `class Graph` with `void task(String name, String... dependsOn)` (twice the same name → `IllegalArgumentException`), and `List<String> plan(Set<String> excluded, String... requested)`: order of execution, each task once, dependencies before the task in the order declared; excluded tasks (`-x`) are omitted **together with** what only they need. Unknown task (requested or as a dependency that is reached) → `NoSuchElementException("Task x not found")`, cycle → `IllegalStateException("Circular dependency: a -> b -> a")` with the actual path.',
    `import java.util.*;

class Graph {
    private final Map<String, List<String>> tasks = new HashMap<>();
    void task(String name, String... dependsOn) { tasks.put(name, List.of(dependsOn)); }
    List<String> plan(Set<String> excluded, String... requested) {
        List<String> out = new ArrayList<>();
        for (String r : requested) { out.addAll(tasks.get(r)); out.add(r); }
        return out;
    }
}`,
    `Graph g = new Graph();
g.task("build", "assemble", "check"); g.task("assemble", "jar"); g.task("check", "test"); g.task("jar", "classes");
g.task("test", "classes", "testClasses"); g.task("classes", "compileJava"); g.task("compileJava"); g.task("testClasses", "classes");
checkEq(List.of("compileJava", "classes", "jar"), g.plan(Set.of(), "jar"), "jar without tests");
checkEq(List.of("compileJava", "classes", "jar", "assemble", "testClasses", "test", "check", "build"), g.plan(Set.of(), "build"), "each task once");
checkEq(List.of("compileJava", "classes", "jar", "assemble", "check", "build"), g.plan(Set.of("test"), "build"), "-x test also removes testClasses");
checkEq(List.of("compileJava", "classes", "testClasses", "jar"), g.plan(Set.of(), "testClasses", "jar", "classes"), "several tasks");
List<String> msgs = new ArrayList<>();
g.task("a", "b"); g.task("b", "c"); g.task("c", "b"); g.task("d", "ghost");
for (String t : List.of("nope", "a", "d")) try { g.plan(Set.of(), t); } catch (NoSuchElementException | IllegalStateException e) { msgs.add(e.getMessage()); }
checkEq(List.of("Task nope not found", "Circular dependency: b -> c -> b", "Task ghost not found"), msgs, "errors");
boolean ill = false;
try { g.task("a"); } catch (IllegalArgumentException e) { ill = true; }
check(ill, "duplicate name");`,
    `import java.util.*;

class Graph {
    private final Map<String, List<String>> tasks = new HashMap<>();

    void task(String name, String... dependsOn) {
        if (tasks.putIfAbsent(name, List.of(dependsOn)) != null) throw new IllegalArgumentException("duplicate " + name);
    }

    List<String> plan(Set<String> excluded, String... requested) {
        Set<String> done = new LinkedHashSet<>();
        for (String r : requested) visit(r, excluded, done, new ArrayList<>());
        return List.copyOf(done);
    }

    private void visit(String name, Set<String> excluded, Set<String> done, List<String> path) {
        if (excluded.contains(name) || done.contains(name)) return;
        int before = path.indexOf(name);
        if (before >= 0)
            throw new IllegalStateException("Circular dependency: "
                    + String.join(" -> ", path.subList(before, path.size())) + " -> " + name);
        List<String> deps = tasks.get(name);
        if (deps == null) throw new NoSuchElementException("Task " + name + " not found");
        path.add(name);
        for (String d : deps) visit(d, excluded, done, path);
        path.removeLast();
        done.add(name);
    }
}`],
  ['c', 'Up to date, from cache or executed', 'Write `class Runner` with constructor `Runner(Map<String, String> cache)` (shared between runners) and `String run(String task, Map<String, String> inputs, Supplier<String> action)`. Return `"UP-TO-DATE"` if the inputs are the same as in the last call of this task in **this** runner and the output is still there; otherwise `"FROM-CACHE"` if the cache has a result for the same task and inputs; otherwise execute the action, store the result and return `"EXECUTED"`. If the action throws, the exception is passed on and **nothing** is stored, not even the state of the inputs. `String output(String task)` (or `null`), `void clean()` deletes all outputs. The order of the map entries is irrelevant, and `{a=b;c}` must not be confused with `{a=b, …}`: keys must be unambiguous.',
    `import java.util.*;
import java.util.function.*;

class Runner {
    private final Map<String, String> cache;
    private final Map<String, String> outputs = new HashMap<>();
    Runner(Map<String, String> cache) { this.cache = cache; }
    String run(String task, Map<String, String> inputs, Supplier<String> action) {
        outputs.put(task, action.get());
        return "EXECUTED";
    }
    String output(String task) { return outputs.get(task); }
    void clean() { outputs.clear(); }
}`,
    `Map<String, String> shared = new HashMap<>();
Runner ci = new Runner(shared), laptop = new Runner(shared);
int[] n = {0};
Supplier<String> act = () -> "out" + ++n[0];
Map<String, String> v1 = Map.of("src", "a", "jdk", "25"), v2 = Map.of("src", "b", "jdk", "25");
checkEq("EXECUTED", ci.run("compile", v1, act), "first time");
LinkedHashMap<String, String> same = new LinkedHashMap<>(); same.put("jdk", "25"); same.put("src", "a");
checkEq("UP-TO-DATE", ci.run("compile", same, act), "same inputs, other order");
checkEq("FROM-CACHE", laptop.run("compile", v1, act), "other machine");
checkEq("out1", laptop.output("compile"), "same output");
checkEq("EXECUTED", laptop.run("compile", v2, act), "changed");
checkEq("FROM-CACHE", laptop.run("compile", v1, act), "back again");
laptop.clean();
checkEq("FROM-CACHE", laptop.run("compile", v1, act), "after clean");
checkEq("EXECUTED", laptop.run("jar", v1, act), "another task with the same inputs");
int before = n[0]; String err = "";
for (int i = 0; i < 2; i++) try { ci.run("test", v1, () -> { n[0]++; throw new IllegalStateException("red"); }); } catch (IllegalStateException e) { err += e.getMessage(); }
checkEq("redred", err, "failure is not up to date");
checkEq(before + 2, n[0], "ran twice");
checkEq(null, ci.output("test"), "no output");
checkEq("EXECUTED", ci.run("x", Map.of("a", "b, c=d"), act), "tricky 1");
checkEq("EXECUTED", ci.run("x", Map.of("a", "b", "c", "d"), act), "tricky 2 is different");`,
    `import java.util.*;
import java.util.function.*;

class Runner {
    private final Map<String, String> cache;
    private final Map<String, String> outputs = new HashMap<>();
    private final Map<String, String> lastKey = new HashMap<>();

    Runner(Map<String, String> cache) { this.cache = cache; }

    String run(String task, Map<String, String> inputs, Supplier<String> action) {
        String key = key(task, inputs);
        if (key.equals(lastKey.get(task)) && outputs.containsKey(task)) return "UP-TO-DATE";
        String state = "FROM-CACHE", result = cache.get(key);
        if (result == null) {
            result = action.get();                  // may throw: nothing has been changed yet
            cache.put(key, result);
            state = "EXECUTED";
        }
        outputs.put(task, result);
        lastKey.put(task, key);
        return state;
    }

    private static String key(String task, Map<String, String> inputs) {
        StringBuilder sb = new StringBuilder();
        append(sb, task);
        new TreeMap<>(inputs).forEach((k, v) -> { append(sb, k); append(sb, v); });
        return sb.toString();                       // length in front of each part: unambiguous
    }
    private static void append(StringBuilder sb, String s) { sb.append(s.length()).append(':').append(s); }

    String output(String task) { return outputs.get(task); }
    void clean() { outputs.clear(); }
}`],
  ['c', 'Resolve versions the Gradle way', 'Write `class Resolution` with `static Map<String, String> resolve(List<String> requests, Map<String, String> strictly)`. Requests are `id:version` or `id` without a version. For each id the numerically highest requested version wins; `strictly` forces a version for ids that are requested (even a lower one). An id for which there is no version at all → `NoSuchElementException(id)`. Result sorted by id. And `static List<String> majorJumps(List<String> requests, Map<String, String> resolved)`: each request whose **first** number differs from that of the resolved version, as `"id: 1.9 -> 2.0"`, in the order of the requests, without duplicates.',
    `import java.util.*;

class Resolution {
    static Map<String, String> resolve(List<String> requests, Map<String, String> strictly) {
        Map<String, String> out = new TreeMap<>();
        for (String r : requests) { String[] p = r.split(":"); out.merge(p[0], p[1], (a, b) -> a.compareTo(b) > 0 ? a : b); }
        return out;
    }
    static List<String> majorJumps(List<String> requests, Map<String, String> resolved) { return List.of(); }
}`,
    `List<String> req = List.of("core:1.9", "json", "core:1.10.1", "json:2.0", "core:2.0", "json:1.4", "core:1.9", "util:3");
Map<String, String> r = Resolution.resolve(req, Map.of());
checkEq("{core=2.0, json=2.0, util=3}", r.toString(), "highest");
checkEq(List.of("core: 1.9 -> 2.0", "core: 1.10.1 -> 2.0", "json: 1.4 -> 2.0"), Resolution.majorJumps(req, r), "jumps");
checkEq("{core=1.10}", Resolution.resolve(List.of("core:1.9", "core:1.10"), Map.of()).toString(), "numeric");
checkEq("{core=1.9, json=5}", Resolution.resolve(List.of("core:2.0", "json"), Map.of("core", "1.9", "json", "5", "unused", "1")).toString(), "strictly");
String msg = "";
try { Resolution.resolve(List.of("ghost"), Map.of()); } catch (NoSuchElementException e) { msg = e.getMessage(); }
checkEq("ghost", msg, "no version");`,
    `import java.util.*;

class Resolution {
    static Map<String, String> resolve(List<String> requests, Map<String, String> strictly) {
        Map<String, String> out = new TreeMap<>();
        Set<String> ids = new LinkedHashSet<>();
        for (String r : requests) {
            String[] p = r.split(":");
            ids.add(p[0]);
            if (p.length > 1) out.merge(p[0], p[1], (a, b) -> compare(a, b) >= 0 ? a : b);
        }
        for (String id : ids) {
            if (strictly.containsKey(id)) out.put(id, strictly.get(id));
            if (!out.containsKey(id)) throw new NoSuchElementException(id);
        }
        return out;
    }

    static List<String> majorJumps(List<String> requests, Map<String, String> resolved) {
        Set<String> out = new LinkedHashSet<>();
        for (String r : requests) {
            String[] p = r.split(":");
            if (p.length < 2) continue;
            String now = resolved.get(p[0]);
            if (numbers(p[1])[0] != numbers(now)[0]) out.add(p[0] + ": " + p[1] + " -> " + now);
        }
        return List.copyOf(out);
    }

    private static int[] numbers(String v) {
        return Arrays.stream(v.split("\\\\.")).mapToInt(Integer::parseInt).toArray();
    }
    private static int compare(String a, String b) {
        int[] x = numbers(a), y = numbers(b);
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int c = Integer.compare(i < x.length ? x[i] : 0, i < y.length ? y[i] : 0);
            if (c != 0) return c;
        }
        return 0;
    }
}`],
],
'supply-chain': [
  ['m', 'What is the software supply chain?', ['Everything that contributes to the artifact: sources, dependencies, plugins, build, repository', 'The delivery of laptops', 'Only the own source code', 'The list of customers'], 0, 'An attacker needs only the weakest link.'],
  ['m', 'What was the essence of Log4Shell (CVE-2021-44228)?', ['A stolen password', 'Log4j 2 executed code that was triggered by the content of a log message', 'A slow logger', 'A faulty disk'], 1, 'Many needed weeks to find out where they used it.'],
  ['m', 'What is typosquatting?', ['A bug in the compiler', 'A slow repository', 'A malicious package with a name similar to that of a well-known one', 'A naming convention'], 2, 'A review of new dependencies helps.'],
  ['m', 'Why is a build plugin a risk even before the program is started?', ['It makes the JAR larger', 'It changes the licence', 'It needs an internet connection', 'It executes code with the rights of the one who builds'], 3, 'This applies to annotation processors and wrapper JARs too.'],
  ['m', 'What does a Gradle lock file record?', ['The resolved versions of all dependencies including transitive ones', 'The passwords', 'The order of the tasks', 'The test results'], 0, 'Changes become visible in the diff.'],
  ['m', 'What does `gradle/verification-metadata.xml` contain?', ['The versions of the plugins only', 'Expected checksums or signatures of the artifacts', 'The build duration', 'The licence texts'], 1, 'It is in Git, i.e. it comes by another way than the JAR.'],
  ['m', 'What is a reproducible build?', ['One that runs every night', 'One that never fails', 'One that gives byte for byte the same result from the same source and tools', 'One with a cache'], 2, 'So a third party can verify the origin.'],
  ['m', 'Which of these prevents reproducibility?', ['A fixed version number', 'Sorted entries', 'A commit hash in the manifest', 'The current time in the ZIP entries'], 3, 'The commit hash is the same for the same source.'],
  ['m', 'What is a CVE?', ['The identifier of a published vulnerability', 'A severity from 0 to 10', 'A signature format', 'A licence'], 0, 'The severity is CVSS.'],
  ['m', 'dependency-check runs without `failBuildOnCVSS`. What happens for a finding with 9.8?', ['The build fails', 'The report shows it, but the build stays green', 'The library is updated', 'The finding is deleted'], 1, 'The default is 11, more than the maximum of 10.'],
  ['m', 'Why should you scan daily and not only on a commit?', ['The scanner needs exercise', 'Git forgets', 'New vulnerabilities in unchanged code become known', 'Builds are cheaper at night'], 2, 'The code stays the same, the knowledge grows.'],
  ['m', 'What is an SBOM?', ['A backup', 'A build script', 'A test report', 'A machine-readable list of all components with versions'], 3, 'Common formats are CycloneDX and SPDX.'],
  ['m', 'What is `pkg:maven/org.slf4j/slf4j-api@2.0.17`?', ['A package URL (purl), the unique name of a component', 'A download address', 'A Docker image', 'A Java package'], 0, 'SBOMs and vulnerability databases use it.'],
  ['m', 'What does a signature prove beyond a checksum?', ['That the code has no errors', 'That the owner of a certain key signed it', 'That it is free of charge', 'That it is new'], 1, 'You must still know which key is the right one.'],
  ['m', 'What does provenance say?', ['The licence', 'The number of downloads', 'From which source and by which build the artifact was created', 'The severity of a hole'], 2, 'SLSA describes levels for it.'],
  ['m', 'What is the advantage of Sigstore over PGP keys?', ['Longer keys', 'No internet needed', 'Smaller files', 'Short-lived certificates for an identity, so there is no long-lived key to steal'], 3, 'The signatures are recorded in a public log.'],
  ['m', 'What is VEX for?', ['To state that and why a product is not affected by a vulnerability', 'To encrypt JARs', 'To compress reports', 'To measure build times'], 0, 'It makes evaluated findings machine-readable.'],
  ['m', 'Which finding is most urgent?', ['9.8 in a test library', '7.5 in the JSON parser of the public API, already being exploited', '9.1 in a tool that is not delivered', '4.0 in a build plugin without input from outside'], 1, 'Reachability and exposure count, not only the number.'],
  ['m', 'How should actions of third parties be referenced in CI?', ['By the tag `@v6`', 'By the branch `@main`', 'By the full commit hash', 'Without a version'], 2, 'Tags can be moved to other content.'],
  ['m', 'What does Maven offer in place of a lock file?', ['Nothing helps', 'A daily backup', 'The file `mvn.lock`', 'Fixed versions without ranges and snapshots, enforced by rules'], 3, 'Published POMs do not change, so the resolution is the same.'],
  ['o', `static String hash(String s) throws Exception {
    return HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(s.getBytes())).substring(0, 8);
}
try {
    System.out.println(hash("a").equals(hash("a")) + " " + hash("a").equals(hash("b")) + " " + hash("").length());
} catch (Exception e) { System.out.println("error"); }`, ['true true 8', 'true false 8', 'true false 0', 'false false 8'], 1, 'Same content, same hash; even the empty input has one.'],
  ['o', `Map<String, String> lock = new TreeMap<>(Map.of("a", "1.0", "b", "2.0"));
Map<String, String> now = new TreeMap<>(Map.of("a", "1.1", "b", "2.0", "c", "3.0"));
List<String> diff = new ArrayList<>();
now.forEach((k, v) -> { if (!lock.containsKey(k)) diff.add("+" + k); else if (!lock.get(k).equals(v)) diff.add("~" + k); });
System.out.println(diff);`, ['[+c]', '[~a, ~b, +c]', '[~a, +c]', '[+a, +c]'], 2, 'The lock file makes both the change and the new library visible.'],
  ['o', `double limit = 11;
List<Double> scores = List.of(9.8, 7.5, 3.1);
boolean fails = scores.stream().anyMatch(s -> s >= limit);
boolean fails7 = scores.stream().anyMatch(s -> s >= 7);
System.out.println(fails + " " + fails7);`, ['true true', 'true false', 'false false', 'false true'], 3, 'With the default of 11 the build never fails.'],
  ['o', `int[] v = {2, 14, 1}, from = {2, 0}, fixed = {2, 15, 0};
System.out.println((Arrays.compare(v, from) >= 0 && Arrays.compare(v, fixed) < 0) + " " + ("2.9".compareTo("2.15.0") < 0));`, ['true false', 'true true', 'false false', 'false true'], 0, 'Compared as numbers 2.14.1 is in the range; as text 2.9 would be larger than 2.15.0.'],
  ['o', `String purl = "pkg:maven/org.slf4j/slf4j-api@2.0.17";
String rest = purl.substring(purl.indexOf('/') + 1);
int at = rest.lastIndexOf('@');
System.out.println(rest.substring(0, at).replace('/', ':') + " " + rest.substring(at + 1));`, ['org.slf4j/slf4j-api 2.0.17', 'org.slf4j:slf4j-api 2.0.17', 'maven:org.slf4j:slf4j-api 2.0.17', 'org.slf4j:slf4j-api@2.0.17'], 1, 'A purl contains type, group, name and version.'],
  ['o', `List<String> laptop = List.of("A", "C", "B"), server = List.of("B", "A", "C");
String a = String.join("", laptop), b = String.join("", server);
String c = String.join("", new TreeSet<>(laptop)), d = String.join("", new TreeSet<>(server));
System.out.println(a.equals(b) + " " + c.equals(d) + " " + c);`, ['false true ACB', 'true true ABC', 'false true ABC', 'false false ABC'], 2, 'Sorting the entries removes the dependence on the file system.'],
  ['o', `record F(String id, double cvss, boolean inArtifact, boolean reachable) {}
public class Main {
    public static void main(String[] args) {
        var all = java.util.List.of(new F("test", 9.8, false, true), new F("json", 7.5, true, true), new F("xml", 8.1, true, false));
        System.out.println(all.stream().filter(f -> f.inArtifact() && f.reachable()).map(F::id).toList());
    }
}`, ['[test]', '[test, json]', '[xml, json]', '[json]'], 3, 'The highest number is not the greatest risk.'],
  ['o', `java.time.LocalDate today = java.time.LocalDate.of(2026, 12, 22);
Map<String, java.time.LocalDate> until = new TreeMap<>(Map.of("CVE-1", today.plusDays(10), "CVE-2", today.minusDays(1)));
List<String> open = new ArrayList<>();
for (String cve : List.of("CVE-1", "CVE-2", "CVE-3"))
    if (!until.containsKey(cve) || until.get(cve).isBefore(today)) open.add(cve);
System.out.println(open);`, ['[CVE-2, CVE-3]', '[CVE-3]', '[CVE-1, CVE-2, CVE-3]', '[CVE-1]'], 0, 'An expired suppression makes the finding appear again.'],
  ['o', `try {
    var g = java.security.KeyPairGenerator.getInstance("Ed25519");
    var k = g.generateKeyPair(); var other = g.generateKeyPair();
    byte[] data = {1, 2, 3};
    var s = java.security.Signature.getInstance("Ed25519");
    s.initSign(k.getPrivate()); s.update(data); byte[] sig = s.sign();
    s.initVerify(k.getPublic()); s.update(data); boolean a = s.verify(sig);
    s.initVerify(other.getPublic()); s.update(data); boolean b = s.verify(sig);
    System.out.println(a + " " + b + " " + sig.length);
} catch (java.security.GeneralSecurityException e) { System.out.println("error"); }`, ['true true 64', 'true false 64', 'false false 64', 'true false 3'], 1, 'Only the matching public key confirms it; Ed25519 signatures always have 64 bytes.'],
  ['o', `Map<String, List<String>> sboms = Map.of("shop", List.of("log4j@2.14", "slf4j@2"), "billing", List.of("log4j@2.17"), "search", List.of("logback@1"));
System.out.println(new TreeMap<>(sboms).entrySet().stream()
    .filter(e -> e.getValue().stream().anyMatch(c -> c.startsWith("log4j@"))).map(Map.Entry::getKey).toList());`, ['[shop]', '[billing, search, shop]', '[billing, shop]', '[shop, billing]'], 2, 'The first search by name; after that the version decides who is really affected.'],
  ['o', `import java.util.stream.*;
record Rel(String v, int ageInDays, boolean security) {}
public class Main {
    public static void main(String[] args) {
        System.out.println(Stream.of(new Rel("1.1", 20, false), new Rel("1.2", 2, false), new Rel("1.3", 1, true))
            .filter(r -> r.security() || r.ageInDays() > 7).map(Rel::v).toList());
    }
}`, ['[1.1]', '[1.1, 1.2, 1.3]', '[1.3]', '[1.1, 1.3]'], 3, 'Ordinary updates wait a few days, security corrections do not.'],
  ['o', `Map<String, String> pinned = Map.of("a.jar", "h1", "b.jar", "h2");
Map<String, String> loaded = new TreeMap<>(Map.of("a.jar", "h1", "b.jar", "hX", "c.jar", "h3"));
StringBuilder sb = new StringBuilder();
loaded.forEach((f, h) -> sb.append(f.charAt(0)).append(!pinned.containsKey(f) ? "?" : pinned.get(f).equals(h) ? "+" : "!"));
System.out.println(sb);`, ['a+b!c?', 'a+b+c?', 'a+b!c+', 'a!b!c?'], 0, 'Changed and unknown files are two different alarms.'],
  ['t', 'How do you find out whether you are affected by a newly published vulnerability?', 'With an SBOM for each delivered version it is a search: I look for the package URL of the library and compare the version with the affected range. The SBOMs are collected centrally, together with the information about which version runs where. This takes minutes and includes transitive dependencies.\nWithout SBOMs I have to run dependency:tree in each project and in the right commit, and shaded copies in other JARs remain hidden; then I also search the finished artifacts for class names. After that I ask whether the vulnerable function is reachable and who can control the input. In parallel I prepare the update, because it is often faster than a complete analysis.'],
  ['t', 'What is an SBOM, how do you create it, and what is it good for?', 'It is a machine-readable list of all components of a piece of software with name, version, checksum and licence. The common formats are CycloneDX and SPDX. I create it during the build with a plugin, because only there is it known exactly what has been packed; a later scan of the image completes it with packages of the operating system.\nIt is stored with the release. Its purposes are the quick answer to the question whether we are affected, checking licences, and evidence for customers and authorities; the European Cyber Resilience Act requires it for products. It does not make software secure by itself. It is only useful if somebody compares it regularly with vulnerability data.'],
  ['t', 'What is a reproducible build, and how do you achieve it?', 'The same source with the same tools gives the same bytes, no matter when, where and by whom it is built. Then an independent party can check that the published artifact comes from the published source, and a manipulation of the build server would be noticed. As a bonus, build caches work better.\nObstacles are timestamps in archives, unsorted files, user names, absolute paths, generated random values and different tool versions. In Maven I set project.build.outputTimestamp, or rely on the default since 3.10; Gradle creates reproducible archives by default since version 9. The JDK version I fix with a toolchain. I check it by building twice in different environments and comparing the hashes, in Maven with artifact:compare.'],
  ['t', 'What is the difference between a checksum, a signature and provenance?', 'A checksum shows whether a file is unchanged compared with an expected value. If this value lies beside the file on the same server, it only protects against transmission errors, since an attacker would replace both. If it is in my Git repository, it protects against a later exchange.\nA signature additionally binds the file to the holder of a private key. That helps only if I know which key I should expect, which is the weak point of PGP in practice. Provenance is a signed statement about the origin: from which repository and commit, by which build system the file was created. So I can require that my artifact was built by our release workflow and not on somebody’s laptop.'],
  ['t', 'The scanner reports 200 findings. How do you proceed?', 'First I separate what is delivered from what is needed only for tests and the build. Then I group by library, because one update often removes dozens of findings, especially the one of the framework BOM. The rest I sort by risk: is the function reachable, does the input come from outside, is the hole already being exploited, is there a correction?\nUrgent things we repair at once. What does not affect us I suppress in a file with a reason and an expiry date, so that it is looked at again. Then the build gets a limit, so that no new serious findings are added, and automatic updates keep the list short. The aim is a list that is usually empty, because only then does somebody react.'],
  ['t', 'What is dependency confusion, and how do you protect yourself?', 'A company uses internal packages, for example com.shop:billing-api. An attacker learns the name and publishes a package of the same name with a higher version in a public repository. If the build tool asks both, it may take the foreign one, and its code is executed, possibly already on the build server.\nThe protection is that own names can come only from the own repository. In the repository manager I set a routing rule for our groupId, and all builds go through a single address by a mirror. In Gradle there is exclusiveContent for this. In addition I use a groupId under a domain that belongs to us and whose namespace we have registered at Maven Central. Fixed versions and pinned checksums are a second barrier.'],
  ['t', 'How do you protect the CI pipeline as part of the supply chain?', 'The pipeline has access to sources, secrets and the repository, so I treat it like production. Jobs for pull requests, above all from strangers, get no secrets and only read rights. Publishing is a separate job that runs only on protected branches or tags, with approval by a second person. Instead of stored passwords I use short-lived tokens through OIDC.\nExternal actions are referenced by commit hash, since tags can be moved. The Gradle or Maven wrapper is checked against official checksums. Builds run in fresh environments, so that one job cannot influence the next. At the end the pipeline signs the artifact and creates provenance. Changes to the pipeline files need a review like code.'],
  ['t', 'Would you always update to the newest version at once?', 'I distinguish. Security corrections for holes that affect us I install as quickly as possible, on the same day if they are being exploited. Ordinary updates I let a robot propose, but only after a waiting period of some days. Manipulated releases are often noticed within this time and withdrawn, and serious errors have been reported by others by then.\nWhat I do not do is to stay on old versions for years. The leap then becomes large, and in an emergency there is no correction for our version. Small, regular steps with good tests are the cheapest. For major versions I plan time and read the migration notes. The combination of these rules can be configured in Renovate.'],
  ['t', 'Which measures would you introduce first in a team that does nothing so far?', 'First automatic update requests, because known holes in old versions are by far the most frequent problem. For this the tests must be good enough to be trusted. Second a daily scan of the main branch and of the delivered versions, with a named person who gets the alarm. Both can be set up in a day.\nThen all builds go through one repository manager, own names are protected, and passwords disappear from the projects. Next an SBOM for each release, stored centrally. Only then come checksums in Git, signatures and provenance. I would do an exercise with an invented vulnerability early on, for it shows quickly where information about running versions or responsibility is missing.'],
  ['t', 'Why are build plugins and annotation processors relevant to security?', 'They are programs which are executed during the build, with the rights of the user or of the CI job. A manipulated plugin can read environment variables with tokens, change source files or insert code into the artifact without anything being visible in Git. It does not have to be delivered with the application for that.\nVulnerability scanners and SBOMs often consider only the dependencies of the application. I therefore state plugin versions explicitly, include plugins in the verification of checksums, which Gradle does automatically, and get them through the same repository manager. New plugins need a review like new libraries. Secrets are available only in the job which needs them, so that a build of a pull request has nothing worth stealing.'],
  ['c', 'Verify the downloads', 'Write `class Verifier` with constructor `Verifier(Map<String, String> pinned)` (file name → SHA-256 as lower-case hex) and `List<String> verify(Map<String, byte[]> files)`: for each file by name: wrong content → `"name: MISMATCH"`, not pinned → `"name: UNKNOWN"`; pinned files that are not in `files` are reported as `"name: MISSING"`. All sorted by name; correct files are not mentioned. Hex values in `pinned` may be written in capitals. And `static Map<String, String> pin(Map<String, byte[]> files)`: creates such a map, sorted by name.',
    `import java.util.*;

class Verifier {
    private final Map<String, String> pinned;
    Verifier(Map<String, String> pinned) { this.pinned = pinned; }
    List<String> verify(Map<String, byte[]> files) {
        List<String> out = new ArrayList<>();
        for (String f : files.keySet()) if (!pinned.containsKey(f)) out.add(f + ": UNKNOWN");
        return out;
    }
    static Map<String, String> pin(Map<String, byte[]> files) {
        Map<String, String> out = new TreeMap<>();
        files.forEach((f, b) -> out.put(f, "" + Arrays.hashCode(b)));
        return out;
    }
}`,
    `Map<String, String> p = Verifier.pin(Map.of("b.jar", new byte[]{1, 2}, "a.jar", "abc".getBytes()));
checkEq("[a.jar, b.jar]", p.keySet().toString(), "sorted");
checkEq("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", p.get("a.jar"), "SHA-256 of abc");
checkEq(List.of(), new Verifier(p).verify(Map.of("a.jar", "abc".getBytes(), "b.jar", new byte[]{1, 2})), "all correct");
checkEq(List.of("a.jar: MISMATCH", "b.jar: MISSING", "c.jar: UNKNOWN"),
    new Verifier(p).verify(Map.of("c.jar", new byte[0], "a.jar", "abd".getBytes())), "three kinds of alarm");
Map<String, String> upper = new HashMap<>(); p.forEach((k, v) -> upper.put(k, v.toUpperCase()));
checkEq(List.of(), new Verifier(upper).verify(Map.of("a.jar", "abc".getBytes(), "b.jar", new byte[]{1, 2})), "capital letters");`,
    `import java.security.*;
import java.util.*;

class Verifier {
    private final Map<String, String> pinned;
    Verifier(Map<String, String> pinned) { this.pinned = Map.copyOf(pinned); }

    List<String> verify(Map<String, byte[]> files) {
        List<String> out = new ArrayList<>();
        Set<String> names = new TreeSet<>(pinned.keySet());
        names.addAll(files.keySet());
        for (String name : names) {
            if (!files.containsKey(name)) out.add(name + ": MISSING");
            else if (!pinned.containsKey(name)) out.add(name + ": UNKNOWN");
            else if (!pinned.get(name).equalsIgnoreCase(sha256(files.get(name)))) out.add(name + ": MISMATCH");
        }
        return out;
    }

    static Map<String, String> pin(Map<String, byte[]> files) {
        Map<String, String> out = new TreeMap<>();
        files.forEach((name, bytes) -> out.put(name, sha256(bytes)));
        return out;
    }

    private static String sha256(byte[] data) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);      // every Java platform has SHA-256
        }
    }
}`],
  ['c', 'Search the SBOMs', 'Write `class Sbom` with `static List<String> affected(Map<String, List<String>> sboms, String name, String from, String fixedIn)`. Components are purls `pkg:maven/group/artifact@version`, optionally with qualifiers after `?` (`…@1.2?type=jar`); other types (`pkg:npm/…`) are ignored. `name` is `group/artifact`. Affected if `from ≤ version < fixedIn`, compared numerically (missing parts = 0; a suffix such as `-jre` after the numbers is ignored). `fixedIn == null`: there is no correction yet, all versions from `from`. Result `"service: version"`, sorted by service and then in the order of the SBOM.',
    `import java.util.*;

class Sbom {
    static List<String> affected(Map<String, List<String>> sboms, String name, String from, String fixedIn) {
        List<String> out = new ArrayList<>();
        sboms.forEach((service, purls) -> {
            for (String p : purls) if (p.contains(name)) out.add(service + ": " + p.substring(p.indexOf('@') + 1));
        });
        return out;
    }
}`,
    `String n = "org.x/core";
Map<String, List<String>> s = Map.of(
    "web", List.of("pkg:maven/org.x/core@2.9", "pkg:maven/org.x/core-ext@2.9", "pkg:maven/org.x/core@2.14.1?type=jar"),
    "api", List.of("pkg:maven/org.x/core@2.15.0", "pkg:maven/org.x/core@1.9"),
    "job", List.of("pkg:npm/org.x/core@2.5", "pkg:maven/com.org.x/core@2.5", "pkg:maven/org.x/core@2.0-jre"));
checkEq(List.of("job: 2.0-jre", "web: 2.9", "web: 2.14.1"), Sbom.affected(s, n, "2.0", "2.15"), "range, numeric");
checkEq(List.of("api: 2.15.0", "web: 2.14.1"), Sbom.affected(s, n, "2.10", null), "no correction yet");
checkEq(List.of(), Sbom.affected(s, n, "3", "4"), "nobody");`,
    `import java.util.*;

class Sbom {
    static List<String> affected(Map<String, List<String>> sboms, String name, String from, String fixedIn) {
        String prefix = "pkg:maven/" + name + "@";                  // with @: core-ext does not match
        List<String> out = new ArrayList<>();
        new TreeMap<>(sboms).forEach((service, purls) -> {
            for (String purl : purls) {
                if (!purl.startsWith(prefix)) continue;
                String version = purl.substring(prefix.length()).split("\\\\?")[0];
                if (compare(version, from) >= 0 && (fixedIn == null || compare(version, fixedIn) < 0))
                    out.add(service + ": " + version);
            }
        });
        return out;
    }

    private static int compare(String a, String b) {
        int[] x = numbers(a), y = numbers(b);
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int c = Integer.compare(i < x.length ? x[i] : 0, i < y.length ? y[i] : 0);
            if (c != 0) return c;
        }
        return 0;
    }
    private static int[] numbers(String version) {
        return Arrays.stream(version.split("-")[0].split("\\\\.")).mapToInt(Integer::parseInt).toArray();
    }
}`],
  ['c', 'Evaluate the findings', 'Given `record Finding(String cve, String library, double cvss, boolean delivered, boolean reachable, boolean exploited)` and `record Suppression(String cve, String reason, LocalDate until)`. Write `class Gate` with constructor `Gate(double limit, List<Suppression> suppressions)` and `List<String> blocking(List<Finding> findings, LocalDate today)`: a finding blocks if it is delivered and is either exploited or has `cvss ≥ limit` **and** is reachable. A suppression applies up to and including `until`, only with a non-blank reason, and **never** for exploited ones. Order: exploited first, then by CVSS descending, then by CVE; output `"CVE library"`. Limit outside 0–10 → `IllegalArgumentException`.',
    `import java.time.LocalDate;
import java.util.*;

record Finding(String cve, String library, double cvss, boolean delivered, boolean reachable, boolean exploited) {}
record Suppression(String cve, String reason, LocalDate until) {}
class Gate {
    private final double limit;
    private final List<Suppression> suppressions;
    Gate(double limit, List<Suppression> suppressions) { this.limit = limit; this.suppressions = suppressions; }
    List<String> blocking(List<Finding> findings, LocalDate today) {
        return findings.stream().filter(f -> f.cvss() > limit).map(f -> f.cve() + " " + f.library()).toList();
    }
}`,
    `LocalDate today = LocalDate.of(2026, 12, 22);
List<Finding> f = List.of(
    new Finding("CVE-1", "test-lib", 9.8, false, true, true),
    new Finding("CVE-2", "json", 7.0, true, true, false),
    new Finding("CVE-3", "xml", 9.1, true, false, false),
    new Finding("CVE-4", "log", 5.0, true, false, true),
    new Finding("CVE-5", "http", 8.2, true, true, false),
    new Finding("CVE-0", "yaml", 8.2, true, true, false),
    new Finding("CVE-6", "zip", 6.9, true, true, false));
checkEq(List.of("CVE-4 log", "CVE-0 yaml", "CVE-5 http", "CVE-2 json"), new Gate(7, List.of()).blocking(f, today), "order and limit");
Gate g = new Gate(7, List.of(new Suppression("CVE-5", "not used, SEC-1", today), new Suppression("CVE-0", "old", today.minusDays(1)),
    new Suppression("CVE-2", "  ", today.plusDays(9)), new Suppression("CVE-4", "please", today.plusDays(9))));
checkEq(List.of("CVE-4 log", "CVE-0 yaml", "CVE-2 json"), g.blocking(f, today), "suppressions");
int ill = 0;
for (double d : new double[]{11, -1, Double.NaN}) try { new Gate(d, List.of()); } catch (IllegalArgumentException e) { ill++; }
checkEq(3, ill, "a limit of 11 would never fail");`,
    `import java.time.LocalDate;
import java.util.*;

record Finding(String cve, String library, double cvss, boolean delivered, boolean reachable, boolean exploited) {}
record Suppression(String cve, String reason, LocalDate until) {}

class Gate {
    private final double limit;
    private final List<Suppression> suppressions;

    Gate(double limit, List<Suppression> suppressions) {
        if (!(limit >= 0 && limit <= 10)) throw new IllegalArgumentException("limit " + limit);   // catches NaN, too
        this.limit = limit;
        this.suppressions = List.copyOf(suppressions);
    }

    List<String> blocking(List<Finding> findings, LocalDate today) {
        return findings.stream()
                .filter(Finding::delivered)
                .filter(f -> f.exploited() || (f.cvss() >= limit && f.reachable() && !suppressed(f, today)))
                .sorted(Comparator.comparing(Finding::exploited).reversed()
                        .thenComparing(Comparator.comparingDouble(Finding::cvss).reversed())
                        .thenComparing(Finding::cve))
                .map(f -> f.cve() + " " + f.library())
                .toList();
    }

    private boolean suppressed(Finding f, LocalDate today) {
        return suppressions.stream().anyMatch(s ->
                s.cve().equals(f.cve()) && !s.reason().isBlank() && !today.isAfter(s.until()));
    }
}`],
],
};
