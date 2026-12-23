export default {
'dockerize-spring': [
  ['m', 'What names an image layer uniquely?', ['Its tag', 'The digest of its content', 'Its position', 'Its build time'], 1, 'Same content, same SHA-256 digest, nothing to transfer.'],
  ['m', 'Why is `COPY target/shop.jar app.jar` expensive at every release?', ['The jar is one layer, so all libraries are transferred again', 'Jars cannot be compressed', 'Docker unpacks the jar', 'The registry refuses jars'], 0, 'One changed class gives the whole file a new digest.'],
  ['m', 'Which layer order suits a Boot application?', ['application, dependencies, loader', 'application, loader, dependencies', 'dependencies, loader, snapshot-dependencies, application', 'The order does not matter'], 2, 'What changes rarely comes first, your classes last.'],
  ['m', 'Which command splits a Boot 4 jar into layers?', ['`jar --split-layers app.jar`', '`docker split app.jar`', '`java -jar app.jar --layers`', '`java -Djarmode=tools -jar app.jar extract --layers`'], 3, 'The tool is inside every Boot jar since 3.3.'],
  ['m', 'What does `COPY --from=build` do?', ['Copies from the host directory `build`', 'Takes files from an earlier build stage', 'Downloads from the registry only', 'Copies the build cache'], 1, 'All other contents of that stage are discarded.'],
  ['m', 'Why use a JRE image instead of a JDK image in production?', ['It is smaller and has no compiler to misuse', 'It runs the code faster', 'A JDK cannot run jars', 'It contains Maven'], 0, 'The JIT is the same in both; only tools are missing.'],
  ['m', 'What is the typical trap of Alpine images for Java?', ['No Java exists for it', 'It is larger', 'It uses musl instead of glibc, so native libraries may fail', 'It always runs as root'], 2, 'The failure often appears only at run time.'],
  ['m', 'Which form makes Java PID 1?', ['`ENTRYPOINT java -jar app.jar`', '`CMD java -jar app.jar`', '`RUN java -jar app.jar`', '`ENTRYPOINT ["java", "-jar", "app.jar"]`'], 3, 'The exec form starts the program without a shell.'],
  ['m', 'A start script ends with `java -jar app.jar`. What is missing?', ['`sudo`', '`exec` in front, so that Java replaces the shell', '`&` at the end', '`wait` in front'], 1, 'Without exec the shell stays PID 1 and gets the SIGTERM.'],
  ['m', 'Why use a numeric id in `USER 10001`?', ['Kubernetes can only verify `runAsNonRoot` with a number', 'Names are slower', 'Docker knows no names', 'It gives more rights'], 0, 'With a name the kubelet cannot know whether it is root.'],
  ['m', 'A secret file is copied in layer 3 and deleted in layer 4. Is it safe?', ['Yes, it is gone', 'Yes, if the image is private', 'No, it is still contained in layer 3', 'Only with Alpine'], 2, 'Layers are only stacked; earlier ones remain readable.'],
  ['m', 'What do you need for `spring-boot:build-image`?', ['A Dockerfile', 'A Kubernetes cluster', 'Jib', 'A running Docker-compatible daemon'], 3, 'The buildpacks run in containers themselves.'],
  ['m', 'What can Jib not do?', ['Push without a daemon', 'Execute `RUN` instructions', 'Separate dependencies from classes', 'Create reproducible images'], 1, 'Extra packages need a prepared base image.'],
  ['m', 'When is an AOT cache silently ignored?', ['When the JVM build or the class path differs', 'When the container runs as non-root', 'On weekends', 'When there are several pods'], 0, 'The JVM then loads classes in the normal way.'],
  ['m', 'What does `-Dspring.context.exit=onRefresh` do?', ['Refreshes the context every minute', 'Restarts on changes', 'Ends the program as soon as the context has been refreshed', 'Skips all beans'], 2, 'Exactly what a training run in the image build needs.'],
  ['m', 'Where do JVM options that operations may change belong?', ['Into the source code', 'Into the `FROM` line', 'Into the manifest', 'Into the variable `JAVA_TOOL_OPTIONS`'], 3, 'Every JVM reads it, no new image is needed.'],
  ['m', 'What is the most reliable reference for a deployment?', ['`shop:latest`', '`shop@sha256:…`', '`shop:1`', '`shop`'], 1, 'A tag can be moved, a digest names one content.'],
  ['m', 'Why build the image only once for all environments?', ['You deploy exactly the bytes you tested', 'Registries allow only one', 'It saves passwords', 'Because of the time zone'], 0, 'A second build may contain other library or base versions.'],
  ['m', 'What is `.dockerignore` for?', ['Hiding errors', 'Ignoring containers', 'Keeping `.git`, `target` and secrets out of the build context', 'Switching the cache off'], 2, 'Smaller context, fewer cache misses, no accidental copies.'],
  ['m', 'Why does a Spring web application with a read-only file system still need `/tmp`?', ['For the JIT compiler', 'For the class files', 'For the logs of Docker', 'For Tomcat’s working directory and uploads'], 3, 'A small tmpfs is enough.'],
  ['o', `List<String> steps = List.of("FROM", "COPY pom", "libs", "COPY src", "compile");
int first = steps.indexOf("COPY src");
System.out.println(first + " cached, " + (steps.size() - first) + " repeated");`, ['3 cached, 2 repeated', '4 cached, 1 repeated', '0 cached, 5 repeated', '2 cached, 3 repeated'], 0, 'Everything from the first changed step on is repeated.'],
  ['o', `List<String> steps = List.of("FROM", "COPY src", "libs", "compile");
System.out.println(steps.subList(steps.indexOf("COPY src"), steps.size()).contains("libs"));`, ['false', '1', 'true', '[libs]'], 2, 'With the sources first, the libraries are downloaded every time.'],
  ['o', `Set<String> registry = new HashSet<>(List.of("jre", "libs"));
int pushed = 0;
for (String layer : List.of("jre", "libs", "app-v2")) if (registry.add(layer)) pushed++;
System.out.println(pushed + " " + registry.size());`, ['3 3', '1 2', '0 2', '1 3'], 3, 'Only the unknown layer is transferred.'],
  ['o', `int libs = 60, app = 1, releases = 10;
System.out.println(releases * (libs + app) + " " + (libs + releases * app));`, ['610 610', '610 70', '70 610', '601 70'], 1, 'Fat jar against layers over ten releases, in MB.'],
  ['o', `import java.security.MessageDigest;
import java.util.Arrays;
public class Main {
    static byte[] d(String s) throws Exception { return MessageDigest.getInstance("SHA-256").digest(s.getBytes("UTF-8")); }
    public static void main(String[] args) throws Exception {
        System.out.println(Arrays.equals(d("lib"), d("lib")) + " " + Arrays.equals(d("lib"), d("lib ")) + " " + d("x").length);
    }
}`, ['true false 32', 'true true 32', 'false false 64', 'true false 64'], 0, 'Same content, same digest; SHA-256 has 32 bytes.'],
  ['o', `Map<String, String> tags = new HashMap<>();
tags.put("1.4", "sha256:aa");
String deployed = tags.get("1.4");
tags.put("1.4", "sha256:bb");
System.out.println(deployed.equals(tags.get("1.4")));`, ['true', 'sha256:bb', 'false', 'null'], 2, 'The tag was moved: the same name is another image.'],
  ['o', `String shell = "sh -c java -jar app.jar", exec = "java -jar app.jar";
for (String pid1 : List.of(shell, exec))
    System.out.print((pid1.split(" ")[0].equals("java") ? "graceful" : "killed") + " ");`, ['graceful graceful ', 'graceful killed ', 'killed killed ', 'killed graceful '], 3, 'Only the process with number 1 gets the signal.'],
  ['o', `Map<String, Integer> kb = new LinkedHashMap<>();
kb.put("dependencies", 60000); kb.put("loader", 200); kb.put("application", 1000);
System.out.println(kb.keySet().stream().reduce((a, b) -> b).get() + " " + kb.values().stream().mapToInt(Integer::intValue).sum());`, ['dependencies 61200', 'application 61200', 'application 1000', 'loader 61200'], 1, 'The last layer is the one that changes daily.'],
  ['o', `String image = "reg.example.com/shop:git-3f9c1ab";
System.out.println(image.substring(image.lastIndexOf(':') + 1) + " " + image.contains("@sha256"));`, ['git-3f9c1ab false', 'shop false', '3f9c1ab true', 'git-3f9c1ab true'], 0, 'This is a tag with the commit, not a digest.'],
  ['o', `Set<String> changed = Set.of("src/Main.java");
String key = changed.contains("pom.xml") ? "download libraries" : "libraries from the cache";
System.out.println(key);`, ['download libraries', 'null', 'libraries from the cache', 'src/Main.java'], 2, 'Only a changed POM makes the download necessary.'],
  ['o', `double before = 6.8, after = 3.1;
System.out.println(Math.round((1 - after / before) * 100) + " % faster start");`, ['46 % faster start', '37 % faster start', '119 % faster start', '54 % faster start'], 3, '3.1 / 6.8 is about 0.456, so 54 % less.'],
  ['o', `int nodes = 20, mbitPerNode = 100, imageMB = 61;
System.out.println(nodes * imageMB + " MB, " + imageMB * 8 / mbitPerNode + " s per node");`, ['1220 MB, 5 s per node', '1220 MB, 4 s per node', '61 MB, 4 s per node', '1220 MB, 0 s per node'], 1, '488 Mbit / 100 with integer division is 4.'],
  ['t', 'Improve this Dockerfile: `FROM openjdk:latest`, `COPY . .`, `RUN mvn package`, `ENTRYPOINT java -jar target/app.jar`.', 'Several problems at once. The base is not pinned and is a full JDK; I use a fixed JRE version, better its digest. `COPY . .` before the build means that every change of any file downloads the libraries again, and `.git` or secrets may get in; so a .dockerignore, and the POM before the sources, or the jar is built in the pipeline.\nThen two stages: the first extracts the layers with jarmode=tools, the second copies dependencies, loader, snapshots and application. The entry point gets the exec form, so that Java receives SIGTERM. A numeric non-root user, JVM options through JAVA_TOOL_OPTIONS, and optionally an AOT cache from a training run. The result transfers about 1 MB per release instead of 60.'],
  ['t', 'Why does a fat jar not fit well with image layers?', 'A layer is addressed by the digest of its content. A fat jar packs the application classes and all libraries in one file, so the smallest change gives a new digest for the entire file. Build, push and pull then always move the full size, and the registry stores the same libraries again for each version.\nIf the jar is split, the libraries form a layer of their own, which stays the same until the POM changes. A normal release transfers only the application layer of about one MB. With many nodes and frequent releases this is a noticeable gain in pipeline time and in scaling out, as a new node must pull the image before it can help.'],
  ['t', 'Compare a Dockerfile, Buildpacks and Jib for a Spring Boot service.', 'A Dockerfile gives full control: packages, a training run for the AOT cache, special users. You must know and maintain the good practices yourself, in every repository.\nBuildpacks, through spring-boot:build-image, need no Dockerfile. They choose the JRE, create layers, a non-root user, an SBOM and memory settings, and the base can be exchanged by rebase. They need a daemon and are a black box, controlled by variables. Jib builds from Maven or Gradle without a daemon and pushes only changed layers, reproducibly and very fast, but knows no RUN. I would choose Jib or Buildpacks for many similar services, and a Dockerfile for special requirements. Mixing all three in one company is the worst option.'],
  ['t', 'What happens at `docker stop`, and what must the image do right?', 'Docker sends SIGTERM to process 1 in the container and SIGKILL after a grace period, ten seconds by default; Kubernetes uses thirty. If Java is process 1, its shutdown hooks run, and Spring Boot closes the context: the web server accepts nothing new, running requests end, pools close.\nWith the shell form of ENTRYPOINT a shell is process 1. It may not forward the signal, so Java notices nothing and is killed hard after the grace period; requests are cut and connections remain open at the database. So use the exec form, or `exec java` at the end of a script. I check it with docker stop: the log must show the graceful shutdown, and the stop must not take the full ten seconds.'],
  ['t', 'How do you keep secrets out of an image?', 'First by not needing them there: passwords for the database are given at run time as mounted files or environment variables from a secret store. The same image then works in every environment.\nIf the build itself needs a secret, such as a token for the private Maven repository, I use `RUN --mount=type=secret`, which is visible only during that instruction and does not land in a layer. ARG and ENV are wrong, since docker history shows them. Deleting in a later layer does not help either, because the earlier one stays readable. A .dockerignore prevents .env files from getting in with COPY, and a secret scan in the pipeline checks the result. A leaked secret must be changed, not just removed.'],
  ['t', 'What is an AOT cache, and how do you use it in an image?', 'At start the JVM reads, verifies and links thousands of classes. An AOT cache, since Java 24 and as the successor of CDS archives, stores this work from a training run in a file, and the next start maps it into memory. With Spring Boot I let the application start in the image build with spring.context.exit=onRefresh, so that it ends after the refresh, and write the cache with -XX:AOTCacheOutput.\nAt run time -XX:AOTCache points to the file. JVM build and class path must be the same, therefore the training runs in the final stage of the Dockerfile, using the extracted layout. If something does not match, the cache is ignored and only the start is slower. The training run must work without a database. The gain is typically a third to a half of the start time.'],
  ['t', 'Which base image do you choose for Java, and why?', 'As a rule a JRE of a well-maintained distribution such as Temurin on Ubuntu or Debian, with a fixed version. It uses glibc, so native libraries work, and has a shell for diagnosis. If size matters, I examine Alpine, but its musl library can break native code, and this is often noticed only at run time.\nDistroless images contain no shell and no package manager, which reduces findings in scans and the possibilities of an attacker; for debugging you then need ephemeral containers. A runtime with jlink is worthwhile for small programs without much reflection. More important than the choice is maintenance: pin the digest, let a bot propose updates, and rebuild regularly, because an image from last year contains last year’s holes.'],
  ['t', 'Tags or digests: what do you use for deployments?', 'A tag is a movable label. If somebody pushes a new image under the same tag, two nodes can run different code under the same name, and a rollback to the tag brings back something else. A digest is the hash of the content and always means the same bytes.\nIn practice I give every build a unique tag such as the commit id and forbid overwriting in the registry. The deployment refers to this tag, or directly to the digest, which GitOps tools can enter automatically. `latest` has no place in production. The image is built once and promoted through the environments; only the configuration differs. So it is always clear which source code is running.'],
  ['t', 'Is it better to run Maven inside or outside the Docker build?', 'Outside, in the pipeline: the job has a cache for the local repository, the tests produce reports that the platform displays, Testcontainers works without tricks, and the image build only packs the finished jar. The disadvantage is that the build environment must be described elsewhere, for example by the wrapper and the setup step.\nInside: everyone needs only Docker, and the environment is the same everywhere. For this I must handle the cache deliberately, with the POM first and a cache mount, and get the reports out. Tests that need Docker themselves are awkward. I usually choose outside with a Dockerfile that only extracts. Important is that the jar is not built twice, once for the tests and again for the image.'],
  ['t', 'How do you find out why an image is so large?', 'I start with `docker history`, which shows the size for each layer and the instruction behind it, or a tool such as dive, which also shows files that later layers delete or overwrite. Typical findings: a JDK instead of a JRE, the Maven repository in the image, package lists of apt, the build context with .git and target, and a `chown -R` that duplicates all files in a new layer.\nThen I look at the jar itself: `jarmode=tools list-layers` and the dependency tree show unnecessary or duplicate libraries. Finally I ask whether size is the real problem. For deployments what counts is how much changes per release; a 300 MB image with 1 MB of new content is faster than a 150 MB image that is transferred completely every time.'],
  ['c', 'What has to be pushed?', 'Write `class Push` with `static List<String> missing(List<String> image, Set<String> registry)`: the digests of the image that the registry does not know, in order, each only once. Neither argument may be changed.', `import java.util.*;
class Push {
    static List<String> missing(List<String> image, Set<String> registry) { return image; }
}`, `Set<String> reg = new HashSet<>(Set.of("jre", "libs"));
checkEq(List.of("app2"), Push.missing(List.of("jre", "libs", "app2"), reg), "only the new layer");
checkEq(2, reg.size(), "registry unchanged");
checkEq(List.of(), Push.missing(List.of("jre"), reg), "nothing to do");
checkEq(List.of("x", "y"), Push.missing(List.of("x", "y", "x"), Set.of()), "each only once, in order");`, `import java.util.*;
class Push {
    static List<String> missing(List<String> image, Set<String> registry) {
        Set<String> out = new LinkedHashSet<>(image);
        out.removeAll(new HashSet<>(registry));
        return new ArrayList<>(out);
    }
}`],
  ['c', 'Build cache', 'Write `class Cache` with `static int repeated(List<String> before, List<String> now)`. Each entry stands for an instruction with the hash of its inputs. Return how many instructions of `now` must be executed: all from the first position that differs from `before` (or is missing there).', `import java.util.*;
class Cache {
    static int repeated(List<String> before, List<String> now) {
        int n = 0;
        for (int i = 0; i < now.size(); i++) if (!before.contains(now.get(i))) n++;
        return n;
    }
}`, `List<String> old = List.of("FROM", "pom#1", "libs", "src#1", "compile");
checkEq(0, Cache.repeated(old, old), "nothing changed");
checkEq(2, Cache.repeated(old, List.of("FROM", "pom#1", "libs", "src#2", "compile")), "src and all after it");
checkEq(4, Cache.repeated(old, List.of("FROM", "pom#2", "libs", "src#1", "compile")), "pom changed");
checkEq(1, Cache.repeated(old, List.of("FROM", "pom#1", "libs", "src#1", "compile", "USER")), "a new last line");
checkEq(1, Cache.repeated(List.of(), List.of("FROM")), "first build");`, `import java.util.*;
class Cache {
    static int repeated(List<String> before, List<String> now) {
        int i = 0;
        while (i < now.size() && i < before.size() && before.get(i).equals(now.get(i))) i++;
        return now.size() - i;
    }
}`],
  ['c', 'Dockerfile check', 'Write `class Lint` with `static List<String> check(List<String> lines)`. Findings, in this order if they apply: `"base not pinned"` (a `FROM` line whose image has no tag or `:latest` and no `@sha256:`), `"shell form"` (an `ENTRYPOINT` line without `[`), `"root"` (no `USER` line, or the last one is `root` or `0`).', `import java.util.*;
class Lint {
    static List<String> check(List<String> lines) { return new ArrayList<>(); }
}`, `checkEq(List.of("base not pinned", "shell form", "root"), Lint.check(List.of("FROM openjdk", "ENTRYPOINT java -jar a.jar")), "all three");
checkEq(List.of(), Lint.check(List.of("FROM temurin:25-jre AS x", "USER 10001", "ENTRYPOINT [\\"java\\"]")), "clean");
checkEq(List.of("base not pinned"), Lint.check(List.of("FROM temurin:latest", "USER app")), "latest");
checkEq(List.of(), Lint.check(List.of("FROM reg.example.com:5000/jre@sha256:ab", "USER 1")), "a digest is enough");
checkEq(List.of("base not pinned", "root"), Lint.check(List.of("FROM reg.example.com:5000/jre", "USER 1", "USER root")), "the port is not a tag, the last USER counts");`, `import java.util.*;
class Lint {
    static List<String> check(List<String> lines) {
        boolean unpinned = false, shell = false; String user = "root";
        for (String line : lines) {
            String[] w = line.trim().split("\\\\s+");
            switch (w[0]) {
                case "FROM" -> {
                    String name = w[1].substring(w[1].lastIndexOf('/') + 1);
                    if (!name.contains("@sha256:") && (!name.contains(":") || name.endsWith(":latest"))) unpinned = true;
                }
                case "ENTRYPOINT" -> shell |= !line.contains("[");
                case "USER" -> user = w[1];
                default -> { }
            }
        }
        List<String> out = new ArrayList<>();
        if (unpinned) out.add("base not pinned");
        if (shell) out.add("shell form");
        if (user.equals("root") || user.equals("0")) out.add("root");
        return out;
    }
}`],
],
'jvm-in-containers': [
  ['m', 'Where does the JVM find the memory limit of its container?', ['In /proc/meminfo', 'In the cgroup files', 'In the image', 'In the manifest of the jar'], 1, '/proc/meminfo shows the memory of the whole host.'],
  ['m', 'What is the default maximum heap with a 2 GB limit?', ['512 MB', '1 GB', '2 GB', '1.5 GB'], 0, '25 % of the limit.'],
  ['m', 'What does `MinRAMPercentage` mean?', ['The smallest heap', 'The heap at start', 'The heap share for very small memory sizes', 'The free share after a collection'], 2, 'It replaces MaxRAMPercentage below about 250 MB.'],
  ['m', 'Both `-Xmx512m` and `-XX:MaxRAMPercentage=75` are set. What applies?', ['The larger', 'The percentage', 'The JVM refuses to start', '`-Xmx`'], 3, 'The absolute value wins, without a warning.'],
  ['m', 'What does exit code 137 mean?', ['An exception in main', 'Ended by SIGKILL', 'Ended by SIGTERM', 'A wrong option'], 1, '128 + 9; often the kernel because of the memory limit.'],
  ['m', 'What does exit code 143 mean?', ['Ended by SIGTERM, normal on a stop', 'Out of memory', 'Stack overflow', 'Port occupied'], 0, '128 + 15, the polite request to stop.'],
  ['m', 'A container is OOMKilled with a calm heap. What makes it worse?', ['Measuring with NMT', 'A higher limit', 'A higher MaxRAMPercentage', 'Fewer threads'], 2, 'Then even less remains for native memory.'],
  ['m', 'Which memory is **not** part of the heap?', ['Strings', 'Arrays', 'Lambda objects', 'Metaspace'], 3, 'Class metadata lies in native memory.'],
  ['m', 'How large may direct buffers become if nothing is set?', ['64 MB', 'About as large as the maximum heap', 'Unlimited', 'They are part of the heap'], 1, 'So set MaxDirectMemorySize in small containers.'],
  ['m', 'CPU limit 1500m: what does `availableProcessors()` return?', ['2', '1', '1.5', 'The number of the node'], 0, 'The limit is rounded up.'],
  ['m', 'No CPU limit on a node with 64 cores: what does the JVM see?', ['1', 'The CPU request', '64', '2'], 2, 'So set ActiveProcessorCount yourself.'],
  ['m', 'What is CPU throttling?', ['Lower clock speed because of heat', 'A GC phase', 'A lower thread priority', 'The process stands still until the next period because its budget is used up'], 3, 'The budget applies per 100 ms to all threads together.'],
  ['m', 'Which collector does Java 25 choose with one processor and 4 GB?', ['G1', 'Serial', 'ZGC', 'Parallel'], 1, 'Two processors are needed for G1 up to version 26.'],
  ['m', 'What changed about this in Java 27?', ['G1 is always the default', 'Serial was removed', 'ZGC is the default', 'Nothing'], 0, 'The special treatment of small machines was dropped.'],
  ['m', 'Why set the memory request equal to the limit?', ['It is cheaper', 'Kubernetes demands it', 'So that the node is not overbooked with memory', 'For faster GC'], 2, 'Memory in use cannot be taken away without killing.'],
  ['m', 'What does `-XX:+ExitOnOutOfMemoryError` achieve?', ['It prevents the error', 'It enlarges the heap', 'It writes a log line only', 'The JVM ends at the first error, so the platform can start a fresh one'], 3, 'A half-broken process is worse than a restart.'],
  ['m', 'What must be true of `HeapDumpPath` in a container?', ['It must be `/tmp`', 'It lies on a volume with enough room', 'It must be in the image', 'It must be a URL'], 1, 'Otherwise the dump disappears with the container.'],
  ['m', 'In which order do several shutdown hooks run?', ['In no defined order, at the same time', 'In the order of registration', 'In reverse order', 'Alphabetically'], 0, 'Spring uses one hook and orders the rest itself.'],
  ['m', 'What does `System.exit()` do inside a shutdown hook?', ['It ends faster', 'It is ignored', 'It blocks forever', 'It restarts the JVM'], 2, 'It waits for the shutdown that it is itself a part of.'],
  ['m', 'Which tool shows native memory by area?', ['A heap dump', '`jstack`', '`javap`', '`jcmd <pid> VM.native_memory`'], 3, 'It requires a start with NativeMemoryTracking.'],
  ['o', `for (int milli : new int[]{500, 1000, 1001})
    System.out.print(Math.max(1, (milli + 999) / 1000) + " ");`, ['1 1 2 ', '0 1 1 ', '1 1 1 ', '1 2 2 '], 0, 'Rounding up, at least one processor.'],
  ['o', `int limit = 1024;
System.out.println(limit * 25 / 100 + " " + limit * 75 / 100);`, ['256 1024', '25 75', '256 768', '250 750'], 2, 'Default heap and heap with 75 %.'],
  ['o', `int limit = 512, heap = 512 * 75 / 100, rest = 90 + 50 + 25 + 40;
System.out.println(heap + rest <= limit ? "fits" : "OOMKilled by " + (heap + rest - limit));`, ['fits', 'OOMKilled by 205', 'OOMKilled by 589', 'OOMKilled by 77'], 3, '384 + 205 = 589, which is 77 more than allowed.'],
  ['o', `int code = 137;
System.out.println(code > 128 ? "signal " + (code - 128) : "exit " + code);`, ['exit 137', 'signal 9', 'signal 15', 'signal 137'], 1, 'Signal 9 is SIGKILL.'],
  ['o', `int cpus = 1, mb = 4096;
System.out.println(cpus >= 2 && mb >= 1792 ? "G1" : "Serial");`, ['Serial', 'G1', 'ZGC', 'true'], 0, 'Both conditions must be met (up to Java 26).'],
  ['o', `double quota = 100, threads = 8;
double runs = quota / threads;
System.out.println(runs + " " + (100 - runs));`, ['100.0 0.0', '8.0 92.0', '12.5 87.5', '12 88'], 2, 'After 12.5 ms the budget of the period is used up.'],
  ['o', `int left = 250, periods = 0;
while (left > 0) { left -= 100; periods++; }
System.out.println(periods);`, ['2', '1', '250', '3'], 3, '250 ms of computing time with a limit of one CPU touch three periods.'],
  ['o', `Map<String, Integer> mb = new TreeMap<>(Map.of("heap", 500, "direct", 350, "metaspace", 110));
String largest = mb.entrySet().stream().filter(e -> !e.getKey().equals("heap")).max(Map.Entry.comparingByValue()).get().getKey();
System.out.println(largest + " " + mb.values().stream().mapToInt(i -> i).sum());`, ['heap 960', 'direct 960', 'metaspace 460', 'direct 460'], 1, 'Outside the heap the direct buffers are the largest item.'],
  ['o', `long bytes = 1L << 30;
System.out.println(bytes / 1024 / 1024 + " MB " + (1_000_000_000L < bytes));`, ['1024 MB true', '1000 MB true', '1024 MB false', '1 MB true'], 0, '1Gi has 2^30 bytes, a little more than 1G.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        Runtime.getRuntime().addShutdownHook(new Thread(() -> System.out.println("hook")));
        try { System.out.println("work"); System.exit(0); }
        finally { System.out.println("finally"); }
    }
}`, ['work\nfinally\nhook', 'work\nhook\nfinally', 'work\nhook', 'work'], 2, 'System.exit never returns, so finally is not executed; the hook is.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        Thread t = new Thread(() -> { try { Thread.sleep(100_000); } catch (InterruptedException e) { } });
        t.setDaemon(true);
        t.start();
        System.out.println("end " + t.isDaemon());
    }
}`, ['(runs for 100 s)', 'end false', 'an exception', 'end true'], 3, 'A daemon thread does not keep the JVM alive.'],
  ['o', `int threads = 200, stackKb = 1024, touchedKb = 128;
System.out.println(threads * stackKb / 1024 + " MB reserved, " + threads * touchedKb / 1024 + " MB used");`, ['200 MB reserved, 200 MB used', '200 MB reserved, 25 MB used', '25 MB reserved, 200 MB used', '1 MB reserved, 1 MB used'], 1, 'Only touched pages count towards the limit.'],
  ['t', 'A pod restarts with OOMKilled. How do you proceed?', 'First I confirm the reason: `kubectl describe pod` shows OOMKilled and exit code 137. So the kernel ended the process since heap plus native memory exceeded the limit; there was no OutOfMemoryError. Raising the heap share would be wrong, as it leaves even less for the rest.\nThen I compare the heap graph and the container memory. If the heap can grow up to 85 % of the limit, I first lower the share to 70. If the heap is calm, I look with Native Memory Tracking at metaspace, threads, direct buffers and code cache, and compare two moments. Typical causes are direct buffers, too many threads or a native library. After that I set limits for the individual areas, or raise the container limit with a calculated reason.'],
  ['t', 'Why is `MaxRAMPercentage` better than `-Xmx` in containers?', 'With -Xmx there are two numbers that must fit each other: the limit in the deployment and the heap in the start options. If someone changes one, the other becomes wrong: a larger limit brings nothing, a smaller one leads to OOMKilled. The percentage refers to the limit that the JVM reads from the cgroup, so the heap moves along, and the same image fits every size.\nThe percentage is not a constant, though. The memory outside the heap is largely fixed, some 200 MB for a Spring Boot application. For 512 MB, 50 to 60 % is right, for 1 to 2 GB 70 to 75, above that 80. If -Xmx is also set somewhere, for example in an old base image, it wins silently; I check with PrintFlagsFinal.'],
  ['t', 'Your service is slow although CPU usage is only 50 %. What can be the reason in a container?', 'CPU throttling. A CPU limit is a budget of computing time per period of 100 ms for all threads together. If eight threads become active at the same moment, a limit of one CPU is used up after 12.5 ms, and the process is stopped for the rest of the period. Averaged over a minute this looks like moderate use, but single requests wait almost 90 ms, and GC pauses become longer.\nI check the metric of the throttled periods. Remedies: raise or remove the limit and rely on the request, reduce the number of parallel threads, set ActiveProcessorCount to match, choose Serial GC for small heaps. Of course other causes are possible too, such as waiting for locks, a connection pool or a slow dependency; a thread dump separates these cases.'],
  ['t', 'Should you set CPU limits for Java services?', 'There are two schools. Without a limit a service can use idle processors, which helps at start, when the JIT compiles, and with short bursts; there is no throttling. If the node is full, the requests decide on the distribution, so everybody gets at least their share. The disadvantage is that performance varies with the neighbours and measurements are less comparable, and that the JVM sees all processors of the node.\nWith a limit the behaviour is predictable, but it must be generous, otherwise throttling harms latency. I set a realistic request always, a limit either not at all or two to four times higher, and ActiveProcessorCount explicitly. For memory the discussion does not arise: a limit always, equal to the request.'],
  ['t', 'How do OutOfMemoryError and OOMKilled differ?', 'An OutOfMemoryError comes from the JVM: the heap, the metaspace or the direct memory has reached its own maximum. There is a message, a stack trace, and if configured a heap dump. The process can even continue, which is usually undesirable. The cause is a heap that is too small or a leak.\nOOMKilled comes from the kernel: the entire process has used more than the limit of the cgroup. It ends with SIGKILL, exit code 137, without a log and without shutdown hooks. The cause is that heap maximum plus everything outside is larger than the limit. In the first case a larger heap or searching for the leak helps, in the second a smaller heap share, limits for native areas, or a higher container limit. So the exit code decides the direction.'],
  ['t', 'Which JVM options would you set for a Spring Boot service with 1 GB?', '`-XX:MaxRAMPercentage=70`, so about 700 MB heap, which leaves 300 MB for metaspace, code cache, threads and buffers. The collector explicitly: G1, or Serial if the service has only one processor and is not sensitive to latency. `-XX:ActiveProcessorCount` if no CPU limit is set, so that pools do not follow the size of the node.\n`-XX:+ExitOnOutOfMemoryError`, so that a damaged process is replaced, and a heap dump to a mounted volume. All of this in JAVA_TOOL_OPTIONS next to the limits in the deployment. In addition I would switch on Native Memory Tracking at least in the test environment. Then a load test: heap after collections, container memory, throttled periods. I do not add further options without a measurement.'],
  ['t', 'What does the JVM derive from the number of processors?', 'At start it reads the CPU limit of the cgroup and rounds it up; since Java 19 the request is no longer taken into account. From this number it derives the choice of the collector, up to version 26, the number of GC and compiler threads, the parallelism of the common ForkJoinPool, thus of parallel streams and CompletableFuture, and the number of carrier threads for virtual threads. Libraries use it as well, such as Netty for its event loops.\nTwo extremes are awkward: without a limit on a node with 64 cores far too many threads are created, which costs memory and context switches. With one processor the common pool has only one worker, and up to Java 24 supplyAsync creates a thread per task. ActiveProcessorCount sets the number by hand in such cases.'],
  ['t', 'What happens in a JVM when SIGTERM arrives?', 'The JVM begins the shutdown: all registered shutdown hooks are started as threads, at the same time and without a defined order. Other threads continue to run meanwhile. When all hooks have ended, the JVM exits, even if non-daemon threads are still running; the exit code is 143. If the hooks take longer than the grace period of the platform, SIGKILL follows, and everything still open is lost.\nSpring registers a single hook that closes the context, and orders the steps itself: first the web server drains, then beans are closed in reverse order of their dependencies. Prerequisites are that Java is process 1 in the container and that the phase timeout is shorter than the grace period. In a hook one must never call System.exit, as this blocks.'],
  ['t', 'How do you estimate the memory requirement of a new Java service?', 'I calculate from the inside out. The live heap: how much is still occupied after a full collection under load, times two to three, so that the collector has room. In addition metaspace, which depends on the number of classes, about 100 MB for Spring Boot; code cache 50 to 80; stacks for the expected number of threads; direct buffers, depending on the libraries; the structures of the collector, a few per cent of the heap.\nThe sum plus 10 to 15 % reserve is the limit, equal to the request. Then I check it with a load test of at least an hour, since metaspace, code cache and pools grow only gradually. I compare the container metric with Native Memory Tracking. The numbers are kept with the service, so that later changes can be compared.'],
  ['t', 'Why did old Java versions fail in containers?', 'They took memory and processors from the host, from /proc/meminfo and the number of cores, since a container is just a process with restrictions and those files show the whole machine. On a host with 64 GB the JVM planned 16 GB of heap, though the container only had 1 GB. As soon as the heap grew, the kernel killed the process, without an exception. Thread pools were too large as well.\nSince Java 10, and 8u191, the JVM reads the limits of cgroups version 1. Version 2, which newer Linux distributions use, was added in Java 15 and backported to 11.0.16 and 8u372. An older update on a new node thus has the old problem again. You can see what was recognised with -Xlog:os+container=info or -XshowSettings:system.'],
  ['c', 'Memory budget', 'Write `class Fit` with `static int maxPercent(int limitMb, int fixedMb)`: the largest heap share in whole per cent (a multiple of 5, at most 80) for which heap + `fixedMb` still fits into the limit. The heap is `limitMb * percent / 100` (rounded down). If even 5 % does not fit: 0.', `class Fit {
    static int maxPercent(int limitMb, int fixedMb) { return 75; }
}`, `checkEq(60, Fit.maxPercent(512, 200), "small container");
checkEq(80, Fit.maxPercent(1024, 200), "80 is the limit");
checkEq(80, Fit.maxPercent(4096, 300), "large container");
checkEq(20, Fit.maxPercent(256, 200), "very small");
checkEq(0, Fit.maxPercent(200, 200), "nothing left");`, `class Fit {
    static int maxPercent(int limitMb, int fixedMb) {
        for (int p = 80; p > 0; p -= 5) if (limitMb * p / 100 + fixedMb <= limitMb) return p;
        return 0;
    }
}`],
  ['c', 'Exit codes', 'Write `class Exit` with `static String explain(int code, boolean oomKilled)`: 0 → `"finished"`, 143 → `"SIGTERM"`, 137 → `"memory limit"` if `oomKilled`, otherwise `"SIGKILL"`; other codes above 128 → `"signal N"`; the rest → `"error N"`.', `class Exit {
    static String explain(int code, boolean oomKilled) { return "error " + code; }
}`, `checkEq("finished", Exit.explain(0, false), "0");
checkEq("SIGTERM", Exit.explain(143, false), "143");
checkEq("memory limit", Exit.explain(137, true), "OOMKilled");
checkEq("SIGKILL", Exit.explain(137, false), "for example after a failed liveness probe");
checkEq("signal 11", Exit.explain(139, false), "139");
checkEq("error 1", Exit.explain(1, false), "1");
checkEq("error 128", Exit.explain(128, false), "128 is not a signal");`, `class Exit {
    static String explain(int code, boolean oomKilled) {
        return switch (code) {
            case 0 -> "finished";
            case 143 -> "SIGTERM";
            case 137 -> oomKilled ? "memory limit" : "SIGKILL";
            default -> code > 128 ? "signal " + (code - 128) : "error " + code;
        };
    }
}`],
  ['c', 'Throttling', 'Write `class Cfs` with `static int throttled(int[] demandMs, int quotaMs)`. `demandMs[i]` is the CPU time that newly arises in period i. In each period at most `quotaMs` is worked off; the rest is carried over to the next. Return in how many of the given periods the process was throttled (work was left over at the end).', `class Cfs {
    static int throttled(int[] demandMs, int quotaMs) {
        int n = 0;
        for (int d : demandMs) if (d > quotaMs) n++;
        return n;
    }
}`, `checkEq(0, Cfs.throttled(new int[]{50, 100, 80}, 100), "always enough");
checkEq(1, Cfs.throttled(new int[]{150, 20, 20}, 100), "one burst");
checkEq(4, Cfs.throttled(new int[]{250, 80, 90, 0}, 100), "the rest is carried along");
checkEq(0, Cfs.throttled(new int[]{}, 100), "empty");`, `class Cfs {
    static int throttled(int[] demandMs, int quotaMs) {
        int n = 0, open = 0;
        for (int d : demandMs) {
            open = Math.max(0, open + d - quotaMs);
            if (open > 0) n++;
        }
        return n;
    }
}`],
],
'kubernetes-core': [
  ['m', 'What does `kubectl apply` do directly?', ['It starts containers on a node', 'It stores the desired state through the API server', 'It logs in to every node', 'It builds the image'], 1, 'Everything after that is done by controllers.'],
  ['m', 'What does a controller do?', ['It compares desired and actual state and corrects', 'It serves web requests', 'It stores images', 'It encrypts secrets'], 0, 'It repeats this endlessly for one kind of object.'],
  ['m', 'Who selects the node for a new pod?', ['The kubelet', 'etcd', 'The scheduler', 'The Service'], 2, 'It considers requests, taints and distribution rules.'],
  ['m', 'Who actually starts the containers?', ['The API server', 'The scheduler', 'The deployment controller', 'The kubelet on the node'], 3, 'It uses a runtime such as containerd.'],
  ['m', 'What do containers in the same pod share?', ['Nothing', 'The IP address and, if mounted, volumes', 'The heap', 'The image'], 1, 'They reach each other through localhost.'],
  ['m', 'What does a Deployment manage directly?', ['ReplicaSets', 'Nodes', 'Services', 'Images'], 0, 'One per version of the pod template.'],
  ['m', 'Which change does **not** trigger a rollout?', ['A new image tag', 'Another environment variable', 'Changed content of a referenced ConfigMap', 'Another memory limit'], 2, 'The template stays the same, so nothing happens.'],
  ['m', 'Why do old ReplicaSets remain with 0 pods?', ['It is a bug', 'For statistics', 'Because of the quota', 'For `rollout undo`'], 3, 'The old template is stored in them.'],
  ['m', 'How does a Service find its pods?', ['By name', 'By a label selector', 'By IP list in the YAML', 'By image'], 1, 'And only ready pods get traffic.'],
  ['m', 'A selector contains a typing error. What do you see?', ['No message, but a Service without endpoints', 'An error on apply', 'The pod crashes', 'The cluster corrects it'], 0, 'An empty result of a query is not an error.'],
  ['m', 'Which Service type is reachable only inside the cluster?', ['LoadBalancer', 'NodePort', 'ClusterIP', 'Ingress'], 2, 'It is the default.'],
  ['m', 'What does a headless Service return through DNS?', ['Nothing', 'A virtual IP', 'The IP of the node', 'The IP addresses of the pods'], 3, 'The client can then distribute by itself.'],
  ['m', 'What does an HTTPRoute describe?', ['Certificates of the cluster', 'Which host and path lead to which Service', 'The IP of a node', 'The probes'], 1, 'Address and certificates belong to the Gateway.'],
  ['m', 'Does a namespace separate the network?', ['No, only a NetworkPolicy does', 'Yes, completely', 'Only for UDP', 'Only in the cloud'], 0, 'By default every pod reaches every other.'],
  ['m', 'A pod stays `Pending`. Where is the likely cause?', ['In the Java code', 'In the readiness probe', 'In the requests: no node has room', 'In the Service'], 2, 'The events in `describe` say which resource is missing.'],
  ['m', 'What does `kubectl logs --previous` show?', ['The log of yesterday', 'The log of another pod', 'The log of the node', 'The log of the container instance that ended before'], 3, 'Exactly the one with the reason of the crash.'],
  ['m', 'What does `CrashLoopBackOff` mean?', ['The node is broken', 'The container keeps ending, and Kubernetes waits longer and longer before restarting', 'The image is missing', 'The pod is waiting for traffic'], 1, 'The pause grows up to five minutes.'],
  ['m', '`@Scheduled` in a service with three replicas: what happens?', ['The job runs in all three pods', 'Kubernetes runs it once', 'It never runs', 'It runs in the oldest pod'], 0, 'Use ShedLock or a CronJob.'],
  ['m', 'What happens to running pods if the control plane is away?', ['They stop at once', 'They restart', 'They keep working, but nothing is repaired or changed', 'They move to another cluster'], 2, 'The kubelets keep their containers running.'],
  ['m', 'How do you get a shell-like view into a distroless container?', ['`kubectl ssh`', '`kubectl exec bash`', 'Not at all', '`kubectl debug` with a debug image'], 3, 'It adds an ephemeral container to the pod.'],
  ['o', `int desired = 3;
List<String> pods = new ArrayList<>(List.of("a", "b"));
while (pods.size() < desired) pods.add("new" + pods.size());
System.out.println(pods);`, ['[a, b, new2]', '[a, b, new3]', '[a, b]', '[new0, new1, new2]'], 0, 'The loop only creates the difference.'],
  ['o', `Map<String, String> selector = Map.of("app", "shop"), pod = Map.of("app", "shop", "tier", "web");
System.out.println(pod.entrySet().containsAll(selector.entrySet()) + " " + selector.entrySet().containsAll(pod.entrySet()));`, ['true true', 'false true', 'true false', 'false false'], 2, 'A pod may carry more labels than the selector demands.'],
  ['o', `Map<String, String> selector = Map.of("app", "shop"), pod = Map.of("app", "Shop");
System.out.println(pod.entrySet().containsAll(selector.entrySet()) ? "traffic" : "no endpoints");`, ['traffic', 'an exception', 'true', 'no endpoints'], 3, 'Labels distinguish upper and lower case.'],
  ['o', `String service = "stock", namespace = "prod";
System.out.println("http://" + String.join(".", service, namespace, "svc", "cluster.local"));`, ['http://stock.svc.prod.cluster.local', 'http://stock.prod.svc.cluster.local', 'http://prod.stock.svc.cluster.local', 'http://stock.prod.cluster.local'], 1, 'The full DNS name of a Service: name, namespace, svc, cluster domain.'],
  ['o', `int seconds = 10, restarts = 0;
while (seconds < 300) { seconds *= 2; restarts++; }
System.out.println(Math.min(seconds, 300) + " after " + restarts);`, ['300 after 5', '320 after 5', '300 after 4', '160 after 4'], 0, 'Backoff 10, 20, 40, 80, 160, then capped at five minutes.'],
  ['o', `int freeCpu = 1500;
List<String> state = new ArrayList<>();
for (int request : new int[]{500, 500, 1000}) {
    if (request <= freeCpu) { freeCpu -= request; state.add("Running"); } else state.add("Pending");
}
System.out.println(state + " " + freeCpu);`, ['[Running, Running, Running] -500', '[Running, Pending, Pending] 1000', '[Running, Running, Pending] 500', '[Pending, Running, Running] 0'], 2, 'The scheduler counts requests, not actual consumption.'],
  ['o', `Map<String, Integer> replicaSets = new TreeMap<>(Map.of("v1", 3, "v2", 0));
while (replicaSets.get("v1") > 0) { replicaSets.merge("v2", 1, Integer::sum); replicaSets.merge("v1", -1, Integer::sum); }
System.out.println(replicaSets);`, ['{v2=3}', '{v1=3, v2=3}', '{v1=0}', '{v1=0, v2=3}'], 3, 'The old ReplicaSet is kept with 0 pods; merge only removes on null.'],
  ['o', `List<String> pods = List.of("p1", "p2", "p3");
int connection = 0;                       // one long connection, opened once
Map<String, Integer> calls = new TreeMap<>();
for (int i = 0; i < 9; i++) calls.merge(pods.get(connection), 1, Integer::sum);
System.out.println(calls);`, ['{p1=3, p2=3, p3=3}', '{p1=9}', '{p1=9, p2=0, p3=0}', '{}'], 1, 'With one connection all calls stay with one pod.'],
  ['o', `List<String> pods = List.of("p1", "p2", "p3");
Map<String, Integer> calls = new TreeMap<>();
for (int i = 0; i < 7; i++) calls.merge(pods.get(i % pods.size()), 1, Integer::sum);
System.out.println(calls);`, ['{p1=3, p2=2, p3=2}', '{p1=2, p2=2, p3=3}', '{p1=7}', '{p1=2, p2=2, p3=2}'], 0, 'Round robin per call distributes evenly.'],
  ['o', `Map<String, Boolean> ready = new TreeMap<>(Map.of("a", true, "b", false, "c", true));
System.out.println(ready.entrySet().stream().filter(Map.Entry::getValue).map(Map.Entry::getKey).toList());`, ['[a, b, c]', '[b]', '[a, c]', '[true, true]'], 2, 'Only ready pods are in the endpoint list.'],
  ['o', `String image = "shop:1.5", old = "shop:1.4";
int replicas = 5, before = 3;
System.out.println((image.equals(old) ? "scale" : "rollout") + " " + (replicas - before));`, ['scale 2', 'rollout 5', 'scale 5', 'rollout 2'], 3, 'A new image is a new template, the number changes as well.'],
  ['o', `TreeMap<String, Integer> podsPerNode = new TreeMap<>(Map.of("n1", 2, "n2", 0, "n3", 1));
String best = Collections.min(podsPerNode.entrySet(), Map.Entry.comparingByValue()).getKey();
System.out.println(best);`, ['n1', 'n2', 'n3', '0'], 1, 'A simple spreading rule: the node with the fewest pods.'],
  ['t', 'What happens after `kubectl apply -f deployment.yaml`?', 'kubectl sends the object to the API server, which authenticates the caller, checks permissions and the schema, and stores it in etcd. The deployment controller notices the new or changed object and creates a ReplicaSet for the pod template. The ReplicaSet controller sees that pods are missing and creates pod objects, still without a node.\nThe scheduler assigns a node to each on the basis of requests and rules. The kubelet of that node pulls the image, sets up network and volumes, runs init containers and starts the container. When startup and readiness probes succeed, the pod is entered into the EndpointSlice of the Service and gets traffic. If the deployment existed already, this happens step by step with a new and an old ReplicaSet. Every part only reacts to the state in the API server.'],
  ['t', 'Explain Pod, ReplicaSet and Deployment.', 'A pod is the smallest unit: one or a few containers with a common IP, on one node. It is disposable; if it dies, it is not repaired but replaced by a new one with another name and address. A ReplicaSet keeps a certain number of identical pods alive and creates missing ones.\nA Deployment adds the change of versions. For each new pod template it creates a new ReplicaSet, raises this and lowers the old one within the limits maxSurge and maxUnavailable. The old one remains with zero pods, so that an undo is possible. In practice I only write deployments; I look at the other two when searching for errors, for example when a ReplicaSet cannot create pods because of a quota.'],
  ['t', 'What is a Service, and how does it balance load?', 'A Service gives a changing set of pods a stable virtual IP and a DNS name. A selector over labels determines the pods, and the EndpointSlice contains the addresses of those that are ready. On every node, kube-proxy or the network plug-in sets up rules that redirect connections to the virtual IP to one of these pods.\nThe distribution happens when a connection is opened, not per request. With HTTP keep-alive or HTTP/2, and thus gRPC, many requests travel through one connection and always reach the same pod. Then one limits the age of connections, distributes in the client through a headless Service, or uses a proxy at layer 7. For Java clients it also matters to refresh DNS results if pod addresses are used directly.'],
  ['t', 'What is the difference between Ingress and the Gateway API?', 'Both route HTTP traffic from outside to Services by host and path, and both are only a description that needs a controller. Ingress is the older, frozen object. It only knows hosts, paths and TLS; everything else, such as rewriting or splitting traffic, is in product-specific annotations, so a change of controller is laborious.\nThe Gateway API distributes responsibility over several objects: the platform team defines the GatewayClass and Gateway with address, ports and certificates, and application teams attach HTTPRoutes from their namespace. Weights, header matching and filters belong to the standard, as does gRPC. For new projects I choose the Gateway API, above all since the popular ingress-nginx controller has been retired. Existing Ingress objects can be migrated step by step.'],
  ['t', 'A pod is in CrashLoopBackOff. How do you proceed?', 'The status says that the container starts and ends again and again, and that Kubernetes extends the pause between the attempts. First `kubectl describe pod`: the last state with exit code and reason, and the events. 137 with OOMKilled leads to memory, 137 without it often to a liveness probe that fails during a slow start, 1 to an exception.\nThen `kubectl logs --previous`, as the current instance may not have written anything yet. Common with Spring Boot: missing configuration, database not reachable at start, wrong profile, port occupied by a sidecar. I compare with the last change, and if production is affected I first do `rollout undo`. With rolling updates the old pods are still serving, so there is usually time to look calmly.'],
  ['t', 'What must a Spring Boot application fulfil to run well in Kubernetes?', 'It must be stateless: sessions in Redis or in tokens, files in object storage, as every pod can disappear and requests go to any of them. Configuration comes from environment variables or mounted files, not from the image. It logs to the console, preferably structured with a trace id.\nIt offers separate health groups for liveness and readiness, without shared dependencies in liveness, and ends properly on SIGTERM. It starts quickly or has a startup probe. It copes with several instances: scheduled jobs with a lock, migrations of the database only once, compatible schema changes, because during a rollout two versions are running. JVM settings match the limits. A special Kubernetes library is not necessary for any of this.'],
  ['t', 'How do labels and selectors work, and what typically goes wrong?', 'Labels are key-value pairs on objects. Selectors are queries over them, and they connect things that otherwise do not know each other: a deployment and its pods, a Service and its targets, a NetworkPolicy and those affected. An object may carry more labels than the query demands.\nWhat goes wrong is the silent empty result: a typing error or another case, and the Service has no endpoints without any message. The opposite is worse: if two deployments use the same labels, a Service distributes to both, for instance to the shop and to its test version. So I use the recommended labels app.kubernetes.io/name and instance, generate them from a template, and check the EndpointSlice. The selector of a deployment cannot be changed afterwards.'],
  ['t', 'When would you advise against Kubernetes?', 'When the problem it solves does not exist: a few services, one team, moderate load. Then a managed container service or a virtual machine with a good pipeline gives the same benefit, that is restarts, rolling releases and scaling, at a fraction of the learning effort.\nThe real cost is operation: three versions per year with removed interfaces, network plug-ins, certificates, permissions, monitoring of the cluster itself. This binds people. It is worth it with many services and teams who share a platform, with special network or hardware requirements, or when several providers or your own data centre must be served in the same way. If it is needed, then as a managed offer and with a small standard set. Since our applications are normal containers, a later move remains possible.'],
  ['t', 'When do you put two containers into one pod?', 'Only if they must live on the same node, start and end together and scale together. Typical sidecars are a proxy for mutual TLS, an agent that renews certificates, or a collector that reads files of the application. They talk through localhost or a shared volume. Since version 1.29 sidecars have been declared as init containers with restartPolicy Always, so that they start before the application and end after it, which earlier caused problems with jobs.\nTwo services that call each other do not belong in one pod, even if they always work together, because one may need ten copies and the other two. A database belongs there even less. If I am in doubt, I ask: would it be wrong if they ran on different nodes? If not, separate pods.'],
  ['t', 'What do namespaces give you, and what not?', 'They give a scope for names, so that several teams can each have a `shop`; a place to which permissions through roles can be bound; quotas and default limits; and a simple way to delete everything belonging together, for example an environment per pull request.\nThey do not separate the network: without a NetworkPolicy, a pod in test reaches the database in prod. They do not separate computing power; pods share the nodes. Some objects such as nodes, cluster roles and resource definitions are not in a namespace at all. So I use them for order within an environment and separate production from test by different clusters, or at least accounts. In addition I set a policy per namespace that forbids everything and then allows individual connections.'],
  ['c', 'Endpoints', 'Write `class Ep` with a `record Pod(String ip, Map<String, String> labels, boolean ready)` inside it and `static List<String> of(Map<String, String> selector, List<Pod> pods)`: the sorted IPs of all **ready** pods that carry all labels of the selector. An **empty** selector matches nothing.', `import java.util.*;
class Ep {
    record Pod(String ip, Map<String, String> labels, boolean ready) { }
    static List<String> of(Map<String, String> selector, List<Pod> pods) { return pods.stream().map(Pod::ip).toList(); }
}`, `List<Ep.Pod> pods = List.of(new Ep.Pod("10.0.0.3", Map.of("app", "shop", "v", "2"), true),
    new Ep.Pod("10.0.0.1", Map.of("app", "shop"), true), new Ep.Pod("10.0.0.2", Map.of("app", "shop"), false),
    new Ep.Pod("10.0.0.9", Map.of("app", "stock"), true));
checkEq(List.of("10.0.0.1", "10.0.0.3"), Ep.of(Map.of("app", "shop"), pods), "ready and matching, sorted");
checkEq(List.of("10.0.0.3"), Ep.of(Map.of("app", "shop", "v", "2"), pods), "all labels must match");
checkEq(List.of(), Ep.of(Map.of("app", "shopp"), pods), "typing error");
checkEq(List.of(), Ep.of(Map.of(), pods), "empty selector");`, `import java.util.*;
class Ep {
    record Pod(String ip, Map<String, String> labels, boolean ready) { }
    static List<String> of(Map<String, String> selector, List<Pod> pods) {
        if (selector.isEmpty()) return List.of();
        return pods.stream().filter(p -> p.ready() && p.labels().entrySet().containsAll(selector.entrySet())).map(Pod::ip).sorted().toList();
    }
}`],
  ['c', 'Reconcile', 'Write `class Rec` with `static List<String> steps(int desired, List<String> actual)`: the steps that a ReplicaSet takes. Too few: `"create"` for each missing pod. Too many: `"delete X"` for the pods from the **end** of the list. Equal: empty list. A negative `desired` counts as 0.', `import java.util.*;
class Rec {
    static List<String> steps(int desired, List<String> actual) { return List.of(); }
}`, `checkEq(List.of("create", "create"), Rec.steps(3, List.of("a")), "two are missing");
checkEq(List.of("delete c", "delete b"), Rec.steps(1, List.of("a", "b", "c")), "two too many, from the end");
checkEq(List.of(), Rec.steps(2, List.of("a", "b")), "nothing to do");
checkEq(List.of("delete a"), Rec.steps(-1, List.of("a")), "negative");`, `import java.util.*;
class Rec {
    static List<String> steps(int desired, List<String> actual) {
        int want = Math.max(0, desired);
        List<String> out = new ArrayList<>();
        for (int i = actual.size(); i < want; i++) out.add("create");
        for (int i = actual.size() - 1; i >= want; i--) out.add("delete " + actual.get(i));
        return out;
    }
}`],
  ['c', 'Longest prefix', 'Write `class Route` with `Route(Map<String, String> rules)` (path prefix → Service) and `String find(String path)`. The **longest** matching prefix wins. A prefix only matches whole path segments: `/api` matches `/api` and `/api/x`, but not `/apis`. `/` matches everything. Nothing found: `null`.', `import java.util.*;
class Route {
    final Map<String, String> rules;
    Route(Map<String, String> rules) { this.rules = rules; }
    String find(String path) {
        for (var e : rules.entrySet()) if (path.startsWith(e.getKey())) return e.getValue();
        return null;
    }
}`, `Route r = new Route(Map.of("/", "web", "/api", "api", "/api/stock", "stock"));
checkEq("web", r.find("/"), "root"); checkEq("api", r.find("/api"), "exact"); checkEq("api", r.find("/api/orders"), "below");
checkEq("stock", r.find("/api/stock/7"), "longest prefix"); checkEq("web", r.find("/apis"), "whole segments only");
checkEq("api", r.find("/api/stocks"), "again whole segments");
checkEq(null, new Route(Map.of("/api", "api")).find("/x"), "nothing found");`, `import java.util.*;
class Route {
    private final Map<String, String> rules;
    Route(Map<String, String> rules) { this.rules = rules; }
    String find(String path) {
        return rules.keySet().stream()
                .filter(p -> p.equals("/") || path.equals(p) || path.startsWith(p + "/"))
                .max(Comparator.comparingInt(String::length)).map(rules::get).orElse(null);
    }
}`],
],
'kubernetes-config': [
  ['m', 'What belongs in a ConfigMap?', ['Passwords', 'Non-confidential settings that differ between environments', 'The jar', 'Uploads by users'], 1, 'Confidential values go into a Secret or a store.'],
  ['m', 'How does Boot call the property for `SHOP_MAX_ITEMS`?', ['`shop.max-items`', '`SHOP.MAX.ITEMS` only', '`shopMaxItems.value`', 'It ignores variables'], 0, 'Relaxed binding also accepts shop.maxItems in the class.'],
  ['m', 'When does a running process see a changed environment variable?', ['At once', 'After a minute', 'Never; only after a restart', 'After the next request'], 2, 'The environment is copied when the process starts.'],
  ['m', 'Which mounted ConfigMap files are **not** renewed?', ['Those larger than 1 KB', 'All of them', 'YAML files', 'Those mounted with `subPath`'], 3, 'The kubelet renews only whole directories.'],
  ['m', 'What wins in Spring Boot: mounted `application.yaml` or environment variable?', ['The file', 'The environment variable', 'The newer one', 'The start fails'], 1, 'Environment variables stand above configuration files.'],
  ['m', 'Why does a ConfigMap get a hash in its name?', ['So that a change becomes a new pod template and thus a rollout', 'For encryption', 'For faster access', 'Because names must be unique in the world'], 0, 'And the old configuration remains available for a rollback.'],
  ['m', 'Is a Secret encrypted?', ['Yes, with AES', 'Yes, by base64', 'Not by itself: base64 is only a notation', 'Only the name'], 2, 'Encryption at rest in etcd has to be configured.'],
  ['m', 'Who can read a Secret besides those with `get secrets`?', ['Nobody', 'Everybody on the Internet', 'Only the kubelet', 'Whoever may create pods in the same namespace'], 3, 'They can mount it in a pod of their own.'],
  ['m', 'What is in Git with the External Secrets Operator?', ['The password in base64', 'A reference to the entry in the secret store', 'The key of the store', 'Nothing at all'], 1, 'The operator fetches the value and creates the Secret.'],
  ['m', 'What is the advantage of workload identity?', ['No long-lived key has to be stored in the cluster', 'It is faster', 'It replaces TLS', 'It works without permissions'], 0, 'The pod gets short-lived tokens for its service account.'],
  ['m', 'How long does an `emptyDir` live?', ['For ever', 'As long as the container', 'As long as the pod', 'As long as the node'], 2, 'It survives a container restart but not the pod.'],
  ['m', 'What does `ReadWriteOnce` mean?', ['Written only once', 'One pod in the cluster', 'Read-only after the first write', 'Mounted writable by one node at a time'], 3, 'Several pods on the same node are possible.'],
  ['m', 'What does a StatefulSet give its pods?', ['Automatic backups', 'Fixed names and their own persistent disk', 'Replication of data', 'More memory'], 1, 'Replication is the task of the software or an operator.'],
  ['m', 'What happens to the PVCs if you delete a StatefulSet?', ['By default they remain', 'They are deleted at once', 'They become ConfigMaps', 'They are encrypted'], 0, 'Data should not disappear by mistake.'],
  ['m', 'When is a Job successful?', ['When the log contains no error', 'After its time limit', 'When enough pods ended with exit code 0', 'When readiness succeeds'], 2, 'A swallowed exception thus counts as success.'],
  ['m', 'What is the default of `concurrencyPolicy`?', ['Forbid', 'Replace', 'Queue', 'Allow'], 3, 'Runs may then overlap.'],
  ['m', 'How many fields does the schedule of a CronJob have?', ['Four', 'Five', 'Six', 'Seven'], 1, 'Spring’s @Scheduled has six, with seconds first.'],
  ['m', 'What does a DaemonSet do?', ['One pod on every (selected) node', 'One pod per namespace', 'Runs at night', 'Restarts nodes'], 0, 'Typical for log and metric agents.'],
  ['m', 'Where should uploads of a service with three replicas go?', ['Into the container', 'Into a ConfigMap', 'Into object storage', 'Into an emptyDir'], 2, 'Then every replica sees them, and the service stays stateless.'],
  ['m', 'Why validate configuration at start?', ['It saves memory', 'Kubernetes demands it', 'It encrypts the values', 'A wrong value stops the rollout while the old pods keep working'], 3, 'Later the error would hit customers.'],
  ['o', `System.out.println(new String(Base64.getDecoder().decode("cGFzcw==")));`, ['pass', 'cGFzcw==', 'an exception', 'word'], 0, 'No key is needed: base64 is not encryption.'],
  ['o', `Map<String, String> jar = Map.of("limit", "10", "mode", "a"), file = Map.of("limit", "50"), env = Map.of("mode", "b");
Map<String, String> result = new TreeMap<>(jar);
result.putAll(file);
result.putAll(env);
System.out.println(result);`, ['{limit=10, mode=a}', '{limit=50, mode=a}', '{limit=50, mode=b}', '{limit=10, mode=b}'], 2, 'The weaker sources first, the stronger ones overwrite.'],
  ['o', `String variable = "SHOP_MAX_ITEMS";
System.out.println(variable.toLowerCase().replace('_', '.'));`, ['shop.max-items', 'SHOP.MAX.ITEMS', 'shop_max_items', 'shop.max.items'], 3, 'The simple replacement gives dots; Boot’s relaxed binding also finds max-items.'],
  ['o', `Map<String, String> env = Map.of("LIMIT", "10");
Map<String, String> process = Map.copyOf(env);        // start of the process
env = Map.of("LIMIT", "20");                          // changed ConfigMap
System.out.println(process.get("LIMIT") + " " + env.get("LIMIT"));`, ['20 20', '10 20', '10 10', '20 10'], 1, 'The running process keeps its copy.'],
  ['o', `int interval = 10, duration = 25;
System.out.println((duration + interval - 1) / interval);`, ['3', '2', '2.5', '25'], 0, 'So many runs overlap with Allow.'],
  ['o', `int nextFree = 0;
List<Integer> starts = new ArrayList<>();
for (int t = 0; t <= 60; t += 10) if (t >= nextFree) { starts.add(t); nextFree = t + 25; }
System.out.println(starts);`, ['[0, 10, 20, 30, 40, 50, 60]', '[0, 25, 50]', '[0, 30, 60]', '[0, 20, 40, 60]'], 2, 'Forbid: the run starts at the first scheduled time that is free.'],
  ['o', `public class Main {
    static int job() {
        try { throw new IllegalStateException("export failed"); }
        catch (Exception e) { return 0; }
    }
    public static void main(String[] args) {
        System.out.println(job() == 0 ? "Job: Complete" : "Job: Failed");
    }
}`, ['Job: Failed', 'an exception', 'export failed', 'Job: Complete'], 3, 'The swallowed exception looks like success.'],
  ['o', `String[] fields = "0 30 2 * * *".split(" ");
System.out.println(fields.length + " " + String.join(" ", Arrays.copyOfRange(fields, 1, fields.length)));`, ['5 30 2 * * *', '6 30 2 * * *', '6 0 30 2 * *', '5 2 * * *'], 1, 'Spring’s expression without the seconds is the one for the CronJob.'],
  ['o', `List<String> names = new ArrayList<>();
for (int i = 0; i < 3; i++) names.add("db-" + i);
Collections.reverse(names);
System.out.println(names);`, ['[db-2, db-1, db-0]', '[db-0, db-1, db-2]', '[db-3, db-2, db-1]', '[db-1, db-0, db-2]'], 0, 'A StatefulSet updates in this order, from the highest number.'],
  ['o', `String a = "limit=10", b = "limit=20";
System.out.println(("shop-" + a.hashCode()).equals("shop-" + b.hashCode()) ? "no rollout" : "rollout");`, ['no rollout', 'limit=20', 'rollout', 'an exception'], 2, 'Other content, other name, other template.'],
  ['o', `Set<String> nodesWithDisk = new HashSet<>();
int running = 0;
for (String node : List.of("n1", "n2", "n1")) {
    if (nodesWithDisk.isEmpty() || nodesWithDisk.contains(node)) { nodesWithDisk.add(node); running++; }
}
System.out.println(running + " of 3");`, ['3 of 3', '1 of 3', '0 of 3', '2 of 3'], 3, 'ReadWriteOnce: both pods on n1 can use the disk, the one on n2 cannot.'],
  ['o', `String file = "s3cret\\n";
System.out.println(file.length() + " " + file.strip().length() + " " + file.equals("s3cret"));`, ['6 6 true', '7 6 false', '7 7 false', '8 6 false'], 1, 'A line break at the end of a secret file is a classic cause of failed logins.'],
  ['t', 'How do you bring configuration into a Spring Boot application on Kubernetes?', 'Defaults that apply everywhere are in the application.yaml in the jar. What differs per environment is in a ConfigMap and comes either as environment variables, for a few simple values, or as a mounted file or directory, which Boot reads with spring.config.import and configtree or an additional location. Boot’s order ensures that external values override internal ones; variables stand above files.\nI bind the values to a class with ConfigurationProperties and validation, so a wrong value already stops the rollout. The ConfigMap gets a hash in its name, or the deployment gets a checksum annotation, so that a change is a proper rollout which can be undone. Secrets come separately, as files from a secret store. Spring Cloud Kubernetes is not needed for this.'],
  ['t', 'How secure is a Kubernetes Secret, and how do you handle passwords?', 'The object itself only separates confidential from ordinary values: base64 is a notation, and in etcd the content is unencrypted unless encryption at rest is configured. Protection comes from permissions; one must remember that whoever can create pods in the namespace can also read its Secrets.\nSo the source of truth is a secret store such as Vault or the one of the cloud. The External Secrets Operator creates the Secret from it, and Git contains only references. The application gets it as a file in memory rather than as a variable, because variables appear more easily in dumps and logs. Best of all is no password: with workload identity the pod logs in with a short-lived token. For remaining passwords a change is practised, including the connection pool.'],
  ['t', 'Environment variables or mounted files: how do you decide?', 'Environment variables are simple, work with every technology, and Boot maps their names. But they are fixed when the process starts, are inherited by child processes, and easily end up in error reports or diagnostic pages. Large or structured content is awkward in them.\nFiles can be of any size and structure, suit certificates and keystores, and are renewed by the kubelet about a minute after a change, except with subPath. The application must then notice the change, for example through a reloading SSL bundle. For Secrets I prefer files, for two or three switches variables. For normal configuration I do not use the renewal anyway: I want every change to go through a rollout, with a hash in the name, so that all pods have the same state.'],
  ['t', 'Deployment, StatefulSet, DaemonSet, Job: when do you use which?', 'The question is whether the instances are interchangeable. A web service without its own state is: Deployment, any number, any names, rolling update. If every instance has its own data and must be recognisable, like a broker or database node, a StatefulSet gives fixed names, ordered start and a disk of its own per pod.\nIf exactly one copy per node is needed, for example for collecting logs, a DaemonSet is right; it follows when nodes are added. If the work ends, it is a Job, regularly a CronJob. For databases, the StatefulSet alone is not enough since it knows nothing of replication and failover; there I use an operator or a managed service. In practice more than 90 per cent of what application teams write are Deployments, plus a few CronJobs.'],
  ['t', 'What must you consider with CronJobs?', 'First time: the schedule has five fields, and without timeZone it is interpreted in the controller’s zone, usually UTC, so the run shifts with summer time. Second overlap: the default Allow starts the next run even if the previous is still working; for data processing I set Forbid. Third missed runs: startingDeadlineSeconds determines how late one may catch up.\nThen the Job itself: limit attempts and total time, clean up finished ones. The program must report errors by exit code, otherwise a failure counts as success. As a run can happen twice in rare cases, the work must be idempotent, for example with a conditional update per record. Finally monitoring: I alert if the last success is too long ago, not only when a run fails, because a job that never starts reports nothing.'],
  ['t', 'Would you run a database in Kubernetes?', 'It is possible, and with a good operator such as CloudNativePG it is also reasonable: this handles replication, failover, backups and updates. A bare StatefulSet with a PostgreSQL image, on the other hand, only provides a process with a disk; when the node fails, somebody must act by hand.\nThe decisive question is who operates it. For most teams a managed database is the better choice, because backups with point-in-time recovery, patches and failover are included and work outside the cluster, so the cluster can be replaced without moving data. In favour of running it in the cluster are own data centres, cost with very many small databases, or test environments, where a short-lived database per pull request is practical. For production I would demand a practised restore in any case.'],
  ['t', 'A ConfigMap was changed, but only one of three pods behaves differently. Why?', 'Changing a ConfigMap does not change the pod template, so the deployment does nothing. Running pods keep their environment variables; mounted files are renewed, but most applications read them only at start. One pod has been restarted in the meantime, perhaps because of a node change or a failed probe, and it read the new values at its start.\nThis state is dangerous, as a configuration is spreading by chance and without a release. At once I trigger `kubectl rollout restart`, or undo the ConfigMap. Permanently, I give each version of the ConfigMap its own name with a hash, through Kustomize, or place a checksum annotation in the template with Helm. Then every change is a rolling update with probes, and the old version still exists for a rollback.'],
  ['t', 'How do you run a database migration when deploying to Kubernetes?', 'The simple way is Flyway or Liquibase at application start. With several replicas the tool’s lock ensures that only one migrates, while the others wait. The disadvantages: a long migration exceeds the startup probe, the pod is killed and may leave a lock behind, and the application needs permission to change the schema.\nSo for larger systems I use a separate Job with its own user that runs before the rollout, with Helm as a pre-upgrade hook, with Argo CD as a PreSync hook or earlier wave. If it fails, the rollout does not begin. In both cases the change must be compatible with the old version, since during the rolling update both versions are working and a rollback must remain possible: first add, then use, and remove only in a later release.'],
  ['t', 'When do you use `@Scheduled` in the service, when a CronJob?', 'With @Scheduled the task runs in the already warm application, without a start time and with access to caches and beans. It suits short, frequent tasks, for example every ten seconds. But it runs in every replica, so it needs a lock such as ShedLock or must be harmless when done several times. It shares memory and processor with the requests, and a rollout interrupts it.\nA CronJob starts its own pod: own resources, own time limit, visible history, repetition on failure, and it runs once instead of per replica. In exchange there is the start of the JVM and a second artefact, or a second start mode of the same image. I use it for nightly, long or memory-hungry work. In both cases the task has to be idempotent, since neither guarantees exactly one run.'],
  ['t', 'What are init containers and volumes good for in connection with configuration?', 'An init container runs before the main container and must end successfully. With it you can prepare things the application expects: fetch a file, convert a certificate into a keystore, wait for a condition. The result is put into a shared emptyDir, which both containers mount. The tools needed for this do not have to be in the application image.\nI use it sparingly: waiting for the database, for example, is better done by the application with retries, since the database can also fail later. For certificates Boot can read PEM files directly through SSL bundles, so converting is no longer necessary. Volumes in general connect the pod with its surroundings: configMap and secret for settings, emptyDir for temporary files, and a PVC for data that must survive the pod.'],
  ['c', 'Order of sources', 'Write `class Env` with `static String find(String property, List<Map<String, String>> sources)`. The sources are ordered from strong to weak. In every source first the exact name is sought, then the form of an environment variable: capital letters, `.` becomes `_`, `-` is dropped (`shop.max-items` → `SHOP_MAXITEMS`). Nothing found: `null`.', `import java.util.*;
class Env {
    static String find(String property, List<Map<String, String>> sources) { return sources.get(0).get(property); }
}`, `var env = Map.of("SHOP_MAXITEMS", "50"); var file = Map.of("shop.max-items", "20", "shop.mode", "a");
checkEq("50", Env.find("shop.max-items", List.of(env, file)), "variable beats the file");
checkEq("20", Env.find("shop.max-items", List.of(file, env)), "order decides");
checkEq("a", Env.find("shop.mode", List.of(env, file)), "only in the file");
checkEq(null, Env.find("shop.x", List.of(env, file)), "nowhere");
checkEq(null, Env.find("shop.x", List.of()), "no sources");`, `import java.util.*;
class Env {
    static String find(String property, List<Map<String, String>> sources) {
        String variable = property.replace("-", "").replace('.', '_').toUpperCase(Locale.ROOT);
        for (var s : sources) {
            if (s.containsKey(property)) return s.get(property);
            if (s.containsKey(variable)) return s.get(variable);
        }
        return null;
    }
}`],
  ['c', 'Read a config directory', 'Write `class Tree` with `static Map<String, String> read(java.nio.file.Path dir)`: like Boot’s `configtree`. Each regular file gives an entry: name = path relative to `dir` with `.` instead of the separators, value = content without **one** line break (`\\n` or `\\r\\n`) at the end. Files and directories whose name starts with `..` are skipped (Kubernetes puts its links there). Sorted by name.', `import java.nio.file.*;
import java.util.*;
class Tree {
    static Map<String, String> read(Path dir) throws java.io.IOException { return new TreeMap<>(); }
}`, `java.nio.file.Path d = java.nio.file.Files.createTempDirectory("tree");
java.nio.file.Files.writeString(d.resolve("shop.limit"), "50\\n");
java.nio.file.Files.createDirectory(d.resolve("db"));
java.nio.file.Files.writeString(d.resolve("db").resolve("password"), "a b\\n\\n");
java.nio.file.Files.createDirectory(d.resolve("..data"));
java.nio.file.Files.writeString(d.resolve("..data").resolve("x"), "no");
checkEq(Map.of("shop.limit", "50", "db.password", "a b\\n"), Tree.read(d), "names, values, skipped links");
checkEq("[db.password, shop.limit]", Tree.read(d).keySet().toString(), "sorted");`, `import java.nio.file.*;
import java.util.*;
class Tree {
    static Map<String, String> read(Path dir) throws java.io.IOException {
        Map<String, String> out = new TreeMap<>();
        try (var files = Files.walk(dir)) {
            for (Path p : files.filter(Files::isRegularFile).toList()) {
                List<String> parts = new ArrayList<>();
                dir.relativize(p).forEach(x -> parts.add(x.toString()));
                if (parts.stream().anyMatch(x -> x.startsWith(".."))) continue;
                String v = Files.readString(p);
                if (v.endsWith("\\n")) v = v.substring(0, v.length() - (v.endsWith("\\r\\n") ? 2 : 1));
                out.put(String.join(".", parts), v);
            }
        }
        return out;
    }
}`, { local: 'reads real files' }],
  ['c', 'Concurrency policy', 'Write `class Sched` with `static List<Integer> starts(String policy, int interval, int duration, int until)`: the start times (0, interval, 2·interval … up to and including `until`) at which a run really begins. `Forbid`: not if the previous run is still working (a run that ends exactly now is finished). `Allow` and `Replace`: always.', `import java.util.*;
class Sched {
    static List<Integer> starts(String policy, int interval, int duration, int until) { return List.of(0); }
}`, `checkEq(List.of(0, 10, 20, 30), Sched.starts("Allow", 10, 25, 30), "Allow");
checkEq(List.of(0, 30, 60), Sched.starts("Forbid", 10, 25, 60), "Forbid skips");
checkEq(List.of(0, 10, 20), Sched.starts("Forbid", 10, 10, 20), "ends exactly on time");
checkEq(List.of(0, 10), Sched.starts("Replace", 10, 99, 15), "Replace");`, `import java.util.*;
class Sched {
    static List<Integer> starts(String policy, int interval, int duration, int until) {
        List<Integer> out = new ArrayList<>();
        int busyUntil = 0;
        for (int t = 0; t <= until; t += interval) {
            if (policy.equals("Forbid") && t < busyUntil) continue;
            out.add(t);
            busyUntil = t + duration;
        }
        return out;
    }
}`],
],
'probes-scaling': [
  ['m', 'What happens when a readiness probe fails?', ['The container is restarted', 'The pod is taken out of the endpoint list', 'The pod is deleted', 'The node is marked as broken'], 1, 'As soon as it succeeds again, traffic returns.'],
  ['m', 'What is the startup probe for?', ['It pauses the other probes until the application has started', 'It starts the pod', 'It measures the start time', 'It replaces readiness'], 0, 'So liveness does not kill a slowly starting JVM.'],
  ['m', 'A container has no readiness probe. When does it get traffic?', ['Never', 'After 30 seconds', 'As soon as the process is running', 'After the first request'], 2, 'For Java that is long before it can answer.'],
  ['m', 'When does Boot’s readiness become positive?', ['As soon as the JVM is running', 'When the port is open', 'After the first request', 'After all ApplicationRunners have finished'], 3, 'So warming up in a runner delays the traffic.'],
  ['m', 'What does `AvailabilityChangeEvent.publish(ctx, ReadinessState.REFUSING_TRAFFIC)` do?', ['Ends the JVM', 'Sets the readiness state, so the probe fails', 'Closes the port', 'Informs the database'], 1, 'The process goes on working without new traffic.'],
  ['m', 'liveness: period 10 s, 3 failures. After what time roughly is there a restart?', ['30 seconds', '3 seconds', '10 seconds', '5 minutes'], 0, 'Three questions in a row must fail.'],
  ['m', 'What is dangerous about `timeoutSeconds: 1` in liveness?', ['Nothing', 'It costs CPU', 'A GC pause or throttling can lead to the restart of healthy pods', 'It is not allowed'], 2, 'Under high load this hits all pods at once.'],
  ['m', 'The shared database is in readiness and fails. What happens?', ['Only writes fail', 'The pods restart', 'Nothing', 'All pods become unready and the Service has no targets'], 3, 'Users then see the error of the entrance instead of yours.'],
  ['m', 'What do requests influence?', ['Only the bill', 'Scheduling and the percentage of the HPA', 'The size of the image', 'The number of threads'], 1, '70 % refers to the request.'],
  ['m', '5 pods at 90 %, target 60 %: how many does the HPA want?', ['8', '7', '6', '10'], 0, 'ceil(5 × 1.5) = ceil(7.5) = 8.'],
  ['m', 'Why does the HPA wait five minutes before scaling down by default?', ['The API is slow', 'Pods end slowly', 'So that short dips do not remove pods that are needed again soon', 'Because of the licence'], 2, 'The highest recommendation in the window counts.'],
  ['m', 'What does `<unknown>` for a CPU target in the HPA usually mean?', ['Too much load', 'Wrong image', 'Too many pods', 'Missing CPU requests or missing metrics server'], 3, 'Without a request there is no percentage.'],
  ['m', 'Which metric suits a service that mostly waits for a partner?', ['CPU', 'Requests in progress per pod', 'Memory', 'Disk'], 1, 'CPU stays low although all places are taken.'],
  ['m', 'Up to what number is it useful to scale consumers of a Kafka topic?', ['The number of partitions', 'The number of brokers', 'Without limit', 'The number of topics'], 0, 'Further consumers in the group get nothing.'],
  ['m', 'What can KEDA do beyond a classic HPA with CPU?', ['Build images', 'Replace probes', 'Scale by queues and events, down to zero', 'Speed up the JVM'], 2, 'It has ready-made connections to Kafka, SQS and others.'],
  ['m', 'A pod is given more memory while running. What does the JVM do?', ['It enlarges the heap at once', 'It restarts itself', 'It throws an error', 'Nothing: the maximum heap is fixed at the start'], 3, 'In-place resize helps Java only partly.'],
  ['m', 'What does a PodDisruptionBudget protect against?', ['Crashes', 'Too many pods being moved at the same time during maintenance', 'High cost', 'Attacks'], 1, 'It applies to voluntary disruptions such as draining a node.'],
  ['m', 'What should limit `maxReplicas`?', ['The weakest shared resource, for example database connections', 'The number of developers', 'The size of the image', 'Always 100'], 0, 'Otherwise autoscaling overloads the database.'],
  ['m', 'Deployment with `replicas: 3` in Git and an active HPA. What is the problem?', ['None', 'The HPA is ignored', 'Every apply sets the number back to 3', 'The pods double'], 2, 'Leave the field out when an HPA is in charge.'],
  ['m', 'Best use of the VPA for Java services?', ['Together with the HPA on CPU', 'As a replacement for limits', 'In automatic mode in production', 'In mode Off as a recommendation for requests'], 3, 'It measures without restarting anything.'],
  ['o', `System.out.println((int) Math.ceil(4 * 90 / 60.0) + " " + (int) Math.ceil(3 * 70 / 60.0));`, ['6 4', '6 3', '7 4', '5 3'], 0, '6.0 and 3.5, rounded up.'],
  ['o', `int current = 4, measured = 63, target = 60;
double ratio = (double) measured / target;
System.out.println(Math.abs(ratio - 1) <= 0.1 ? current : Math.ceil(current * ratio));`, ['5', '4', '4.0', '5.0'], 2, 'Within the tolerance; the conditional expression with int and double gives a double.'],
  ['o', `int period = 5, failures = 30, start = 160;
System.out.println(start <= period * failures ? "started" : "killed while starting");`, ['started', '150', 'true', 'killed while starting'], 3, 'The startup probe allows only 150 seconds.'],
  ['o', `Deque<Integer> window = new ArrayDeque<>(List.of(8, 6, 3, 3));
System.out.println(Collections.max(window));`, ['3', '8', '5', '20'], 1, 'The highest recommendation in the window applies when scaling down.'],
  ['o', `int connections = 100, reserve = 10, pool = 20;
System.out.println((connections - reserve) / pool);`, ['4', '5', '4.5', '9'], 0, 'Integer division: four pods with 20 connections each.'],
  ['o', `int request = 100, used = 90;                 // millicores
System.out.println(used * 100 / request + " % " + (used * 100 / request > 60 ? "scale up" : "calm"));`, ['90 % calm', '9 % calm', '90 % scale up', '60 % calm'], 2, 'A tiny request makes little work look like high load.'],
  ['o', `int[] recommendations = {5, 8, 4};             // CPU, requests, queue
System.out.println(Math.min(6, Arrays.stream(recommendations).max().getAsInt()));`, ['8', '4', '5', '6'], 3, 'The largest metric wins, then maxReplicas limits it.'],
  ['o', `Map<String, Boolean> health = new LinkedHashMap<>();
health.put("readinessState", true); health.put("db", false);
System.out.println(health.values().stream().allMatch(b -> b) ? "UP" : "OUT_OF_SERVICE");`, ['UP', 'OUT_OF_SERVICE', 'true', 'DOWN and restart'], 1, 'One member that is not healthy makes the whole group unhealthy.'],
  ['o', `int partitions = 6, lag = 5000, perPod = 500;
System.out.println(Math.min(partitions, (lag + perPod - 1) / perPod));`, ['6', '10', '11', '5'], 0, 'Ten would be calculated, but only six can work.'],
  ['o', `int failures = 0, threshold = 3;
String result = "ok";
for (boolean ok : new boolean[]{false, false, true, false, false}) {
    failures = ok ? 0 : failures + 1;
    if (failures == threshold) result = "restart";
}
System.out.println(result + " " + failures);`, ['restart 3', 'restart 4', 'ok 2', 'ok 4'], 2, 'A success resets the counter.'],
  ['o', `for (int target : new int[]{50, 80})
    System.out.print(Math.round((100.0 / target - 1) * 100) + " ");`, ['50 20 ', '50 80 ', '200 125 ', '100 25 '], 3, 'Reserve until 100 %: twice the load at 50 %, only a quarter more at 80 %.'],
  ['o', `int free = 1000, pods = 0;
while (free >= 300) { free -= 300; pods++; }
System.out.println(pods + " pods, " + free + "m unused");`, ['4 pods, 0m unused', '3 pods, 100m unused', '3 pods, 300m unused', '2 pods, 400m unused'], 1, 'The scheduler does not divide requests.'],
  ['t', 'Explain the difference between liveness, readiness and startup probes.', 'Readiness answers the question whether the pod should get traffic now. If it fails, the pod is removed from the endpoints but goes on living, and comes back when it succeeds. Liveness answers whether the process is hopelessly stuck; if it fails repeatedly, the container is restarted. The startup probe runs first and pauses the other two until it succeeds, so that a slow start is not taken for a hang.\nFor Spring Boot I use the health groups readiness and liveness of Actuator. Both only contain the state of the application itself: a shared database in liveness would restart all pods when it fails, in readiness it would take all of them offline. Periods and failure numbers follow from the desired reaction time, with liveness being more patient than readiness.'],
  ['t', 'How does the HorizontalPodAutoscaler calculate, and why does it often react too late?', 'Every 15 seconds it takes the average of the metric over the pods and calculates desired = ceil(current × measured / target). Deviations below ten per cent are ignored, and with several metrics the largest result applies. Going up is immediate within a certain speed; going down considers the highest recommendation of the last five minutes.\nIt is late because of the chain behind it: collecting metrics, scheduling, pulling the image, starting the JVM and Spring, warm-up. That takes one to two minutes, longer if a node has to be added. The existing pods must carry the load during this time, so the target is a reserve: 60 per cent rather than 85. For known peaks I scale up in advance, and I shorten the start with smaller images and an AOT cache.'],
  ['t', 'Users are waiting, but the HPA does not scale. What do you check?', '`kubectl describe hpa` shows the metric, the target and the conditions. If the value is unknown, CPU requests or the metrics server are missing. If the maximum has been reached, a condition says so. If the desired number is higher than the current one, pods are perhaps Pending because no node has room, or they do not become ready.\nIf the HPA considers everything fine, the metric is wrong: the service waits for a database or a partner, so CPU is low while threads or connections are used up. Then requests in progress per pod are a better measure. Before scaling, however, I check whether more pods help at all: if the database is the bottleneck, they aggravate the problem. A trace of a slow request shows where the time goes.'],
  ['t', 'How do you determine CPU and memory requests for a Java service?', 'By measurement. In a load test with a realistic mix I look for the number of requests at which one pod still reaches its latency goal, and note CPU and memory. The CPU request is set such that this normal load corresponds to the target utilisation of the HPA, for example 60 per cent. For memory I add up the maximum heap and everything outside it; request and limit are equal.\nIn production I compare after some weeks with real consumption, for instance with the recommendations of the VPA in mode Off. Requests that are too high leave nodes half empty and cost money; too low ones lead to crowded nodes, throttled neighbours, and an HPA that already reacts to the CPU of a JVM start. The values belong in Git next to the service, with a note on where they came from.'],
  ['t', 'Which metric do you use for autoscaling, and which not?', 'The metric must be proportional to work and must fall when pods are added. For services that calculate, CPU is good and simple. For services that wait for others, I use requests in progress or requests per second per pod; for consumers the lag or the length of the queue, limited by the number of partitions.\nNot suitable is memory: a Java heap grows and rarely shrinks, so the number of pods would only go up. Latency is treacherous, as it also rises if the database is slow, and more pods then make it worse. Metrics that jump because of a pod’s start, such as CPU during JIT compilation, need a warm-up before readiness. I test the choice with a load test in both directions, up and down.'],
  ['t', 'Is it right to include the database in the readiness check?', 'Usually not. Readiness decides per pod, but the database is shared. If it fails, all pods report unready at the same time, the Service has no endpoints, and clients get a bare 503 or connection errors from the entrance. The application could have answered better: with a clear message, data from the cache, or functions that do not need the database. After the recovery all come back at once and hit it with full force.\nIt makes sense for conditions that affect only this pod, such as a sidecar or its own disk. At the start it may also be justified to wait until a first connection exists, so that a rollout with a wrong password stops; this is achieved with a runner that ends with an error. During operation, circuit breakers, timeouts and metrics take care of dependencies.'],
  ['t', 'The number of pods swings back and forth every few minutes. What could be the reason?', 'Typically feedback: new pods increase the metric by which they were ordered. After the start the JIT compiles, CPU is at 100 per cent, the average rises, and the HPA adds more. After warming up the CPU falls, and after the stabilisation window everything is dismantled again. A CPU request that is much too small strengthens this, since even little work is a high percentage.\nI set a realistic request, make readiness wait for a warm-up, and choose a metric that measures incoming work instead of CPU. In addition windows for scaling up and down and a limited step size. If the load itself swings, such as from a job every ten minutes, a longer window or a higher minimum is cheaper than constant movement. Finally I check with a graph that shows load, desired and ready pods together.'],
  ['t', 'How do horizontal, vertical and node scaling work together?', 'The HPA, or KEDA for events, changes the number of pods and is the normal case for stateless services. The VPA changes the size: requests and limits. For Java I use it as an adviser, because a change usually means a restart, and even with resizing in the running pod the JVM keeps its heap and thread numbers. Both must not act on the same metric, otherwise they work against each other.\nIf the pods find no room, they stay Pending, and the Cluster Autoscaler or Karpenter orders nodes; that takes minutes. When nodes are removed, pods are moved, which a PodDisruptionBudget limits. For fast reactions one keeps some reserve, for example placeholder pods with low priority that are displaced immediately. The order of planning is: size of a pod, then number, then nodes.'],
  ['t', 'How do you prepare for a predictable load peak, such as a sale?', 'First I calculate: expected requests per second divided by the measured capacity of one pod at 60 per cent, plus reserve for a failed zone. Then I check the shared resources, because they do not scale by themselves: connections of the database, partitions, rate limits of partners, address ranges, quota of the cloud.\nShortly before the start I raise minReplicas by schedule, so that pods and nodes are running and warm, instead of trusting the autoscaler; it remains active for surprises. A load test with the expected steepness, not only with the final height, shows whether the start holds. In addition switches to turn off expensive side features, load shedding with a clear message, and somebody at the dashboard. Afterwards the minimum goes back automatically, and we record measured and expected values.'],
  ['t', 'What does Spring Boot offer for health checks in Kubernetes?', 'Actuator provides two health groups, liveness and readiness, which are switched on automatically when Kubernetes is recognised. They reflect the availability states of the application: liveness is CORRECT after the context has been refreshed, readiness is ACCEPTING_TRAFFIC after all runners have finished, and REFUSING_TRAFFIC as soon as the graceful shutdown begins.\nOwn code can publish an AvailabilityChangeEvent, for example if a pod has lost its partition. The members of the groups can be configured, but I leave shared dependencies out. If Actuator runs on a separate port, I activate the additional paths livez and readyz on the main port, so that the probe checks the server customers really use. The complete health display with all components remains for people and dashboards.'],
  ['c', 'HPA', 'Write `class Hpa` with `static int desired(int current, int measured, int target, int min, int max)`: `ceil(current * measured / target)`; if the deviation of `measured/target` from 1 is at most 10 %, `current` remains. The result always lies between `min` and `max`. Calculate with integers, without rounding errors.', `class Hpa {
    static int desired(int current, int measured, int target, int min, int max) { return current * measured / target; }
}`, `checkEq(6, Hpa.desired(4, 90, 60, 2, 20), "up");
checkEq(4, Hpa.desired(3, 70, 60, 2, 20), "rounded up");
checkEq(4, Hpa.desired(4, 66, 60, 2, 20), "exactly 10 % is tolerated");
checkEq(4, Hpa.desired(4, 54, 60, 2, 20), "10 % below as well");
checkEq(2, Hpa.desired(4, 10, 60, 2, 20), "minimum");
checkEq(10, Hpa.desired(8, 100, 50, 2, 10), "maximum");
checkEq(3, Hpa.desired(1, 60, 60, 3, 10), "minimum also applies when calm");`, `class Hpa {
    static int desired(int current, int measured, int target, int min, int max) {
        int want = Math.abs(measured - target) * 10 <= target ? current : (current * measured + target - 1) / target;
        return Math.max(min, Math.min(max, want));
    }
}`],
  ['c', 'Probe', 'Write `class Probe` with `Probe(int failureThreshold, int successThreshold)` and `boolean report(boolean ok)`: returns the state after this result. Start: `false` (not ready). It becomes `true` after `successThreshold` successes **in a row**, `false` after `failureThreshold` failures in a row.', `class Probe {
    Probe(int failureThreshold, int successThreshold) { }
    boolean report(boolean ok) { return ok; }
}`, `Probe p = new Probe(3, 2);
check(!p.report(true), "one success is not enough"); check(p.report(true), "two are");
check(p.report(false), "1st failure"); check(p.report(false), "2nd failure"); check(p.report(true), "success resets");
check(p.report(false), "1"); check(p.report(false), "2"); check(!p.report(false), "3 in a row");
check(!p.report(true), "back 1"); check(!p.report(false), "interrupted"); check(!p.report(true), "1 again"); check(p.report(true), "ready");`, `class Probe {
    private final int fail, succeed;
    private int row;
    private boolean ready, last;
    Probe(int failureThreshold, int successThreshold) { fail = failureThreshold; succeed = successThreshold; }
    boolean report(boolean ok) {
        row = ok == last ? row + 1 : 1;
        last = ok;
        if (ok && row >= succeed) ready = true;
        if (!ok && row >= fail) ready = false;
        return ready;
    }
}`],
  ['c', 'Scheduler', 'Write `class Place` with `static Map<String, List<Integer>> pods(Map<String, Integer> free, List<Integer> requests)`. In the given order each pod goes to the node with the **most** free capacity (equal: name that comes first alphabetically) if it fits there; otherwise it goes under the key `"Pending"`. Only keys with at least one pod appear in the result; sorted by key. `free` must not be changed.', `import java.util.*;
class Place {
    static Map<String, List<Integer>> pods(Map<String, Integer> free, List<Integer> requests) { return new TreeMap<>(Map.of("Pending", requests)); }
}`, `Map<String, Integer> free = Map.of("n1", 1000, "n2", 1500);
checkEq("{n1=[600], n2=[700, 500]}", Place.pods(free, List.of(700, 600, 500)).toString(), "always the emptiest node");
checkEq("{Pending=[2000], n2=[500]}", Place.pods(free, List.of(2000, 500)).toString(), "too large");
checkEq("{n1=[100], n2=[100]}", Place.pods(Map.of("n2", 500, "n1", 500), List.of(100, 100)).toString(), "a tie is decided by name");
checkEq("{}", Place.pods(free, List.of()).toString(), "nothing");`, `import java.util.*;
class Place {
    static Map<String, List<Integer>> pods(Map<String, Integer> free, List<Integer> requests) {
        TreeMap<String, Integer> left = new TreeMap<>(free);
        Map<String, List<Integer>> out = new TreeMap<>();
        for (int r : requests) {
            String best = null;
            for (String n : left.keySet()) if (best == null || left.get(n) > left.get(best)) best = n;
            boolean fits = best != null && left.get(best) >= r;
            if (fits) left.merge(best, -r, Integer::sum);
            out.computeIfAbsent(fits ? best : "Pending", k -> new ArrayList<>()).add(r);
        }
        return out;
    }
}`],
],
'helm-rbac': [
  ['m', 'What is a Helm release?', ['A version of Helm', 'An installed chart with its values and a revision number', 'A Docker image', 'A Git tag'], 1, 'Each upgrade creates a new revision.'],
  ['m', 'Which source of values is the strongest?', ['`--set`', '`values.yaml` of the chart', 'The first `-f` file', 'The last `-f` file'], 0, 'The command line overrides all files.'],
  ['m', 'What does Helm do with **lists** in several value files?', ['It appends them', 'It sorts them', 'The later replaces the earlier entirely', 'It reports an error'], 2, 'Only maps are merged key by key.'],
  ['m', 'Which command shows the finished YAML without changing the cluster?', ['`helm install`', '`helm history`', '`helm status`', '`helm template`'], 3, 'It renders locally.'],
  ['m', 'Why `quote` for an image tag such as 1.20?', ['For beauty', 'YAML would otherwise read the number 1.2', 'Helm requires it for all values', 'Because of the colon'], 1, 'Without quotes the trailing zero disappears.'],
  ['m', 'What does `required` do in a template?', ['It stops rendering with a message if the value is missing', 'It sets a default', 'It encrypts the value', 'It creates a Secret'], 0, 'Better than an empty image tag in the cluster.'],
  ['m', 'What is the basic idea of Kustomize?', ['Templates with gaps', 'A programming language', 'Complete YAML plus patches per environment', 'A registry for charts'], 2, 'The base is valid YAML without placeholders.'],
  ['m', 'For what is a Helm chart the best choice?', ['A single ConfigMap', 'Building images', 'Watching logs', 'Software that others install and configure'], 3, 'It has versions, dependencies and documented values.'],
  ['m', '4 replicas, `maxSurge: 1`, `maxUnavailable: 0`. How many pods exist at most?', ['4', '5', '6', '8'], 1, 'One additional during the change.'],
  ['m', 'How is `maxUnavailable: 25%` rounded with 3 replicas?', ['Down to 0', 'Up to 1', 'To 0.75', 'To 3'], 0, 'Surge is rounded up, unavailable down.'],
  ['m', 'New pods never become ready. What does the deployment do?', ['It rolls back by itself', 'It deletes all pods', 'It stops; the old pods keep working', 'It ignores readiness'], 2, 'Going back is up to you or the pipeline.'],
  ['m', 'What does `helm rollback` **not** bring back?', ['The ConfigMap', 'The image tag', 'The number of replicas', 'The database schema'], 3, 'So migrations must be compatible with the previous version.'],
  ['m', 'How do you express “forbidden” in RBAC?', ['With a deny rule', 'Not at all: what no role permits is forbidden', 'With the verb `never`', 'With a negative role'], 1, 'Permissions only add up.'],
  ['m', 'What is a RoleBinding?', ['It gives a role to a person, group or ServiceAccount', 'It connects two pods', 'It connects Service and pod', 'It is a list of rights'], 0, 'The role says what, the binding who.'],
  ['m', 'Which right indirectly allows reading the Secrets of a namespace?', ['`get services`', '`list nodes`', '`create pods`', '`get events`'], 2, 'The pod mounts the Secret and prints it.'],
  ['m', 'What does a normal web service need the ServiceAccount token for?', ['For HTTPS', 'For the database', 'For DNS', 'For nothing; do not mount it'], 3, 'It never speaks with the Kubernetes API.'],
  ['m', 'What applies without any NetworkPolicy?', ['No pod reaches another', 'Every pod reaches every other, across namespaces', 'Only pods in the same namespace', 'Only through Services'], 1, 'The network is flat and open.'],
  ['m', 'After an egress policy nothing works any more. The usual mistake?', ['DNS on port 53 was not allowed', 'Too little memory', 'Wrong image', 'Missing role'], 0, 'Names can then no longer be resolved.'],
  ['m', 'A NetworkPolicy exists but has no effect. Why possible?', ['It needs a restart', 'It works only at night', 'The network plug-in does not support policies', 'It needs a ClusterRole'], 2, 'The object is stored but nobody implements it.'],
  ['m', 'What does `kubectl auth can-i delete pods --as=ana` do?', ['Deletes ana’s pods', 'Creates a role', 'Logs in as ana', 'Checks the permission without doing anything'], 3, 'You need the right to impersonate for `--as`.'],
  ['o', `for (int r : new int[]{3, 4, 10})
    System.out.print((r * 25 + 99) / 100 + "/" + r * 25 / 100 + " ");`, ['1/0 1/1 3/2 ', '0/0 1/1 2/2 ', '1/1 1/1 3/3 ', '1/0 1/1 2/3 '], 0, 'Surge rounded up, unavailable rounded down.'],
  ['o', `Map<String, Object> chart = new TreeMap<>(Map.of("replicas", 2, "env", List.of("A", "B")));
chart.putAll(Map.of("env", List.of("C")));
System.out.println(chart);`, ['{env=[A, B, C], replicas=2}', '{env=[C]}', '{env=[C], replicas=2}', '{env=[A, B], replicas=2}'], 2, 'The list is replaced, the other key stays.'],
  ['o', `Map<String, String> env = new TreeMap<>(Map.of("LOG", "info", "MODE", "a"));
env.putAll(Map.of("LOG", "warn"));
System.out.println(env);`, ['{LOG=warn}', '{LOG=info, MODE=a}', '{LOG=info, LOG=warn, MODE=a}', '{LOG=warn, MODE=a}'], 3, 'As a map, single entries can be overridden.'],
  ['o', `System.out.println(Double.parseDouble("1.20") + " " + "1.20");`, ['1.20 1.20', '1.2 1.20', '1.2 1.2', '1.20 1.2'], 1, 'The number loses the zero, the text keeps it.'],
  ['o', `Set<String> verbs = Set.of("get", "list");
System.out.println(verbs.contains("get") + " " + verbs.contains("delete"));`, ['true false', 'true true', 'false false', 'get delete'], 0, 'What is not listed is forbidden.'],
  ['o', `List<Set<String>> roles = List.of(Set.of("get"), Set.of("get", "delete"));
Set<String> sum = new TreeSet<>();
roles.forEach(sum::addAll);
System.out.println(sum);`, ['[get]', '[get, get, delete]', '[delete, get]', '[delete]'], 2, 'The union of all bindings applies.'],
  ['o', `Set<String> allowedFrom = Set.of("gateway");
for (String from : List.of("gateway", "report"))
    System.out.print(from + (allowedFrom.isEmpty() || allowedFrom.contains(from) ? "+ " : "- "));`, ['gateway+ report+ ', 'gateway- report+ ', 'gateway- report- ', 'gateway+ report- '], 3, 'As soon as a policy applies, only those named are allowed.'],
  ['o', `List<Integer> revisions = new ArrayList<>(List.of(1, 2, 3));
int back = 2;
revisions.add(revisions.get(revisions.size() - 1) + 1);        // helm rollback shop 2
System.out.println("revision " + revisions.get(revisions.size() - 1) + " = content of " + back);`, ['revision 2 = content of 2', 'revision 4 = content of 2', 'revision 3 = content of 2', 'revision 1 = content of 2'], 1, 'A rollback is a new revision with old content.'],
  ['o', `int old = 4, fresh = 0, max = 0, min = 4;
while (old > 0) { fresh++; max = Math.max(max, old + fresh); old--; min = Math.min(min, old + fresh); }
System.out.println(max + " " + min + " " + fresh);`, ['5 4 4', '4 3 4', '5 3 4', '8 4 4'], 0, 'maxSurge 1, maxUnavailable 0: between four and five pods.'],
  ['o', `String t = "image: {{ repo }}:{{ tag }}";
String s = t.replace("{{ repo }}", "shop");
System.out.println(s.contains("{{") ? "missing: " + s.substring(s.indexOf("{{")) : s);`, ['image: shop:', 'image: shop:{{ tag }}', 'missing: {{ tag }}', 'missing: {{ repo }}'], 2, 'One gap was not filled.'],
  ['o', `String indent = " ".repeat(4), yaml = "cpu: 1\\nmemory: 2";
System.out.println(yaml.lines().map(l -> indent + l).toList());`, ['[cpu: 1, memory: 2]', '[    cpu: 1, memory: 2]', '[    cpu: 1\\n    memory: 2]', '[    cpu: 1,     memory: 2]'], 3, 'This is what nindent does: every line is indented.'],
  ['o', `record P(String ns, String verb) { }
public class Main {
    public static void main(String[] args) {
        var rights = java.util.List.of(new P("test", "*"), new P("prod", "get"));
        for (String ns : new String[]{"test", "prod"})
            System.out.print(rights.stream().anyMatch(p -> p.ns().equals(ns) && (p.verb().equals("*") || p.verb().equals("delete"))) + " ");
    }
}`, ['true true ', 'true false ', 'false false ', 'false true '], 1, 'Deleting is permitted in test, not in prod.'],
  ['t', 'What is Helm, and how do you use it for your own services?', 'Helm is a package manager for Kubernetes. A chart consists of templates and default values; Helm merges values from the chart, files and the command line, renders YAML, and applies it as a release with a revision, so that upgrades and rollbacks concern all objects together. Charts are versioned and can be stored in a registry.\nFor many similar services I use one common chart that contains the rules: probes, security context, disruption budget, checksum of the configuration. Each service only has a short values file per environment. Values are maps so that they can be merged, mandatory ones are marked with required, and a schema checks them. In the pipeline helm lint, helm template and a check against the API schemas run before anything reaches the cluster. I keep logic in templates to a minimum.'],
  ['t', 'Helm or Kustomize: how do you decide?', 'Helm fills gaps in templates and manages releases. Kustomize starts with complete YAML and describes differences per environment as patches, without a language of its own and built into kubectl. For software that others install, Helm is almost without alternative: versions, dependencies, documented parameters.\nFor own services both work. With few services and small differences, Kustomize is easier to read, and Git is the history. With many equal services, a common chart avoids repetition. The weakness of Helm is text templates with indentation and conditions, that of Kustomize are long chains of patches. With GitOps tools both can be used, also together, for example an external chart with a small patch. Consistency within the company is more important than the choice itself.'],
  ['t', 'Describe a rolling update and its parameters.', 'With a new pod template the deployment creates a new ReplicaSet and exchanges pods step by step. maxSurge determines how many pods may exist in addition, maxUnavailable how many may be missing; both are 25 per cent by default, the first rounded up, the second down. For services with few replicas I set surge 1 and unavailable 0, so capacity never falls below the desired value.\nEach step waits for the readiness of the new pod, with minReadySeconds also for a while afterwards. If it does not become ready, the rollout stops and is marked as failed after the progress deadline, but is not undone automatically. During the change both versions are active, so interfaces, messages and database schema must be compatible in both directions. Otherwise there remains Recreate with an interruption, or blue-green.'],
  ['t', 'How does RBAC work in Kubernetes?', 'After the API server knows who is asking, RBAC checks whether that person may. A Role in a namespace, or a ClusterRole, lists verbs on resources. A RoleBinding or ClusterRoleBinding assigns them to users, groups or ServiceAccounts. There are only permissions; several add up, and without a permission the request is refused. A ClusterRole can be bound in a single namespace, which is useful as a template.\nI follow the principle of least privilege: groups instead of individuals, read access in production, changes by the pipeline’s account. No stars, since these include future resources. Special care applies to secrets, creating pods, impersonate, bind and escalate, as they lead to more rights indirectly. With `kubectl auth can-i` I check the result, and the audit log shows who really did what.'],
  ['t', 'How do you secure a namespace for production?', 'First people: read rights for the team, changes only through GitOps, an emergency role with a time limit and a log. Then pods: Pod Security Admission at level restricted, so no root, no host paths, no additional capabilities; own ServiceAccount per service without a mounted token.\nThen the network: a policy that forbids everything, followed by single permissions for entrance, database, DNS and partners. Then resources: quotas and default limits so that one service does not use everything. Secrets come from a store by reference. Finally admission rules, for example only images from our registry, signed and without `latest`. I introduce these things one after another, first in warning mode, with tests that prove what is forbidden, because a policy without effect gives a false feeling of security.'],
  ['t', 'What does a NetworkPolicy do, and which mistakes are common?', 'It limits which connections pods may accept or open, selected by labels, namespaces or address ranges. Without a policy everything is open. As soon as one policy selects a pod for a direction, only what is explicitly allowed in that direction works; several policies add up. So one starts with an empty policy for all pods and then allows the necessary connections.\nCommon mistakes: closing egress without allowing DNS, after which every connection seems to fail; allowing the way out at the caller but not the way in at the target; confusing a list entry containing both namespaceSelector and podSelector, which means AND, with two entries, which mean OR. And the network plug-in must support policies, otherwise they are ignored silently. So I test with a pod that has to be refused, not only with one that works.'],
  ['t', 'A deployment went wrong. Which ways back are there, and when does each apply?', 'If only the pod template is wrong, `kubectl rollout undo` activates the previous ReplicaSet within seconds. If the release was made with Helm, `helm rollback` is better, because it also returns ConfigMaps, Services and other objects of the revision. If a GitOps tool manages the cluster, both would be overwritten: then one reverts the commit in Git, or pauses synchronisation in an emergency.\nNone of these ways undoes the database. That is why migrations are made compatible beforehand, by first adding and removing only later. A feature flag is the quickest way of all if the new behaviour is behind it. It is important that the team knows which way applies in its environment, that it has been practised, and that the pipeline triggers it automatically if the new version does not become ready.'],
  ['t', 'What is a ServiceAccount, and what do you watch out for?', 'It is the identity of a pod towards the API server, and with workload identity also towards the cloud. Without a specification the pod uses the account `default` of the namespace, and a token is mounted into the container. If an attacker gets into the service, for example through a vulnerable library, they can use this token.\nSo every service gets its own account. If it does not need the API, which is the normal case, I switch off mounting the token. If it does, for example for leases or for reading ConfigMaps, it gets a role with exactly these resources, if possible limited to names. `default` never receives rights, since every pod without a specification would inherit them. For access to the cloud the account is linked to a role there, which replaces stored access keys by short-lived tokens.'],
  ['t', 'How do you test Helm charts and Kubernetes manifests in the pipeline?', 'In several stages from cheap to expensive. `helm lint` and `helm template` with the values of every environment find missing values and broken templates. kubeconform checks the result against the schemas of the Kubernetes version we use, which also reveals removed API versions. A policy tool such as Conftest or Kyverno checks rules: limits present, no `latest`, no root.\nThen I compare the rendered output with the state in the main branch and show the difference in the pull request, because reviewers recognise more in finished YAML than in templates. For the common chart an installation in a short-lived kind cluster follows, with a small test that calls the service. Finally `--dry-run=server` against the real cluster asks admission rules too. After the rollout the pipeline waits for its status and rolls back in case of failure.'],
  ['t', 'Why should developers not have write access in the production cluster?', 'Not out of distrust but because mistakes happen: a wrong context in the terminal is enough to delete everything in the wrong place. In addition a change by hand is not reproducible; it is in no commit, was not reviewed, and is overwritten by the next release or, worse, silently remains until nobody knows why something works.\nIf changes go through Git and a pipeline, there is a review, a history and a way back, and the cluster can be rebuilt from the repository. Developers need good read access instead: logs, metrics, events, state of the objects, so that they can find errors themselves. For emergencies there is an access that can be requested quickly, expires and is logged. Auditors also ask for this separation, but the greatest benefit is the calm at night.'],
  ['c', 'Merge values', 'Write `class Values` with `static Map<String, Object> merge(Map<String, Object> weak, Map<String, Object> strong)`: like Helm. Maps are merged recursively, everything else (also lists) is taken from `strong`. A value `null` in `strong` **removes** the key. The arguments are not changed; the result is a `TreeMap` (also inside).', `import java.util.*;
class Values {
    static Map<String, Object> merge(Map<String, Object> weak, Map<String, Object> strong) {
        Map<String, Object> out = new TreeMap<>(weak);
        out.putAll(strong);
        return out;
    }
}`, `Map<String, Object> weak = Map.of("a", 1, "image", Map.of("repo", "r", "tag", "1"), "list", List.of(1, 2));
Map<String, Object> strong = new HashMap<>();
strong.put("image", Map.of("tag", "2")); strong.put("list", List.of(3)); strong.put("a", null); strong.put("new", Map.of("x", 1));
checkEq("{image={repo=r, tag=2}, list=[3], new={x=1}}", Values.merge(weak, strong).toString(), "nested, list, null, new");
checkEq(3, weak.size(), "unchanged");
checkEq("{a=1}", Values.merge(Map.of("a", 1), Map.of()).toString(), "nothing stronger");
checkEq("{a={b=1}}", Values.merge(Map.of("a", 5), Map.of("a", Map.of("b", 1))).toString(), "other type is replaced");`, `import java.util.*;
class Values {
    @SuppressWarnings("unchecked")
    static Map<String, Object> merge(Map<String, Object> weak, Map<String, Object> strong) {
        Map<String, Object> out = new TreeMap<>(weak);
        for (var e : strong.entrySet()) {
            Object old = out.get(e.getKey()), v = e.getValue();
            if (v == null) out.remove(e.getKey());
            else if (old instanceof Map<?, ?> o && v instanceof Map<?, ?> n) out.put(e.getKey(), merge((Map<String, Object>) o, (Map<String, Object>) n));
            else out.put(e.getKey(), v);
        }
        return out;
    }
}`],
  ['c', 'RBAC', 'Write `class Rbac` with `void allow(String subject, String namespace, String verb, String resource)` and `boolean can(String subject, String namespace, String verb, String resource)`. In `allow`, `"*"` as namespace, verb or resource stands for everything. Permissions add up; without a permission: `false`.', `class Rbac {
    void allow(String subject, String namespace, String verb, String resource) { }
    boolean can(String subject, String namespace, String verb, String resource) { return true; }
}`, `Rbac r = new Rbac();
check(!r.can("ana", "prod", "get", "pods"), "nothing permitted yet");
r.allow("ana", "prod", "get", "pods"); r.allow("ana", "test", "*", "*"); r.allow("bot", "*", "update", "deployments");
check(r.can("ana", "prod", "get", "pods"), "explicit"); check(!r.can("ana", "prod", "delete", "pods"), "other verb");
check(!r.can("ana", "prod", "get", "secrets"), "other resource"); check(r.can("ana", "test", "delete", "secrets"), "star");
check(r.can("bot", "prod", "update", "deployments"), "all namespaces"); check(!r.can("bot", "prod", "delete", "deployments"), "but only update");
check(!r.can("ben", "test", "get", "pods"), "other person");`, `import java.util.*;
class Rbac {
    private record Rule(String subject, String ns, String verb, String resource) { }
    private final List<Rule> rules = new ArrayList<>();
    void allow(String subject, String namespace, String verb, String resource) { rules.add(new Rule(subject, namespace, verb, resource)); }
    private static boolean fits(String rule, String asked) { return rule.equals("*") || rule.equals(asked); }
    boolean can(String subject, String namespace, String verb, String resource) {
        return rules.stream().anyMatch(r -> r.subject().equals(subject) && fits(r.ns(), namespace) && fits(r.verb(), verb) && fits(r.resource(), resource));
    }
}`],
  ['c', 'Rolling update', 'Write `class Roll` with `static List<String> states(int replicas, int surge, int unavailable)`: the sequence of states `"old/new"`, beginning with `replicas/0`, until `0/replicas`. Repeat: first create as many new ones as allowed (total at most `replicas + surge`, new at most `replicas`), record the state **if something changed**; then remove as many old ones as allowed (total at least `replicas - unavailable`), record if something changed. `surge` and `unavailable` are not both 0.', `import java.util.*;
class Roll {
    static List<String> states(int replicas, int surge, int unavailable) { return List.of(replicas + "/0", "0/" + replicas); }
}`, `checkEq(List.of("2/0", "2/1", "1/1", "1/2", "0/2"), Roll.states(2, 1, 0), "surge 1, never fewer than 2");
checkEq(List.of("2/0", "1/0", "1/1", "0/1", "0/2"), Roll.states(2, 0, 1), "without additional pods");
checkEq(List.of("3/0", "3/3", "0/3"), Roll.states(3, 3, 0), "everything twice: blue-green");
checkEq(List.of("4/0", "4/1", "3/1", "3/2", "2/2", "2/3", "1/3", "1/4", "0/4"), Roll.states(4, 1, 0), "four pods");`, `import java.util.*;
class Roll {
    static List<String> states(int replicas, int surge, int unavailable) {
        int old = replicas, fresh = 0;
        List<String> out = new ArrayList<>(List.of(old + "/" + fresh));
        while (old > 0 || fresh < replicas) {
            int add = Math.max(0, Math.min(replicas - fresh, replicas + surge - old - fresh));
            if (add > 0) { fresh += add; out.add(old + "/" + fresh); }
            int remove = Math.max(0, Math.min(old, old + fresh - (replicas - unavailable)));
            if (remove > 0) { old -= remove; out.add(old + "/" + fresh); }
        }
        return out;
    }
}`],
],
};
