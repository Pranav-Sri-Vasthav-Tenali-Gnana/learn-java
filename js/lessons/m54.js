import { lesson } from '../mk.js';
export default {
'dockerize-spring': lesson({
  min: 24,
  learn: ['Write a small, cache-friendly Dockerfile for a Boot service', 'Explain why a fat jar is a bad image layer', 'Split the jar with `jarmode=tools`', 'Choose between Dockerfile, Jib and Buildpacks', 'Run as a non-root user with PID 1 as Java', 'Shorten the start with an AOT cache'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['src', 'Source + POM', 'code', 'changes daily'], ['build', 'Build stage', 'gear', 'JDK + Maven'], ['img', 'Image', 'layers', 'JRE + layers'], ['reg', 'Registry', 'db', 'stores by digest'], ['node', 'Server', 'server', 'pulls what is new']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'LAYERS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'You have a jar. Production wants an image.',
      p: ['`java -jar shop.jar` works on your laptop, where the right JDK, the right locale and the right time zone happen to be installed. An **image** packs all of that with the program: a small Linux file system, a Java runtime, the application and the start command. The same bytes run in the test, in the pipeline and in production.',
          'The simplest Dockerfile has four lines and works. It is also slow to build, slow to ship, larger than needed and runs as root. This lesson improves it step by step, and each step has a measurable reason. How images and layers work in general is covered in the Docker course; here we look only at what is special for Java and Spring Boot.'],
      c: ['key', 'An image is the program plus everything it silently relied on.'], on: ['src', 'img'], note: 'FROM eclipse-temurin:25-jre · COPY app.jar · ENTRYPOINT ["java","-jar","app.jar"]', m: ['how to ship?', 'one image, all stages', '“works on my machine”'], hub: [['docker', 'why-containers']] },
    { tag: 'THEORY', n: 'Layers', h: 'Every instruction is a layer, addressed by its content',
      p: ['An image is a stack of read-only layers. Each `COPY` or `RUN` makes one, and its name is the SHA-256 **digest** of its content. If the content is the same, the digest is the same, and nobody has to build, push or pull it again. That is the whole trick behind fast deployments.',
          'The build cache follows a second rule: as soon as one instruction has to be repeated, **all later ones** are repeated too. So the order of a Dockerfile is an order of change: what seldom changes at the top (base image, libraries), what changes with each commit at the bottom (your classes).'],
      c: ['key', 'Order by frequency of change: rare first, daily last.'], on: ['img', 'reg'], o: { mem: { c: ['base JRE', 'dependencies', 'loader', 'your classes'], hl: [3] } }, note: 'same content → same digest → nothing to transfer', m: ['what is transferred?', 'only new digests', 'COPY . . at the top'], hub: [['docker', 'layer-caching'], ['docker', 'images-layers']] },
    { tag: 'PROBLEM', n: 'Fat jar', h: 'A fat jar turns a 2 KB change into a 60 MB layer',
      p: ['A Boot jar contains your classes, perhaps 1 MB, and the libraries, perhaps 60 MB, in **one** file. Change a single line, and the digest of the whole file changes. Each build pushes 60 MB, each of your 20 nodes pulls 60 MB, and the registry stores 60 MB per version, although 99 % of it is unchanged.',
          'The code tab calculates it with real digests: ten releases of a fat jar move ten times the libraries. With separate layers the libraries travel once, and afterwards only the small application layer. The saving is not cosmetic: it is time in every pipeline run and in every scale-up, when a new node has to fetch the image first.'],
      c: ['warn', 'One jar = one layer = everything is new on every commit.'], bad: ['img'], f: [['img', 'reg', 'bad', '60 MB']], o: { mem: { c: ['base JRE ✓', 'app.jar 61 MB ✗ new'], hl: [1] } }, note: 'COPY target/shop.jar app.jar   # new digest after every commit', m: ['how much per release?', 'about 1 MB', '61 MB each time'] },
    { tag: 'SOLUTION', n: 'jarmode', h: 'Let Boot take its own jar apart',
      p: ['Every Boot jar carries a tool that knows its layers: `java -Djarmode=tools -jar app.jar extract --layers --destination extracted`. This creates four directories: `dependencies`, `spring-boot-loader`, `snapshot-dependencies` and `application`. Each gets its own `COPY`, in this order, from rare to frequent.',
          'The extracted form has a second advantage: the application is now a small jar whose manifest points at a `lib/` directory with ordinary jars. The JVM loads classes from them directly, without the nested-jar loader. This starts a little faster and is the layout that CDS and AOT caches need. The older `-Djarmode=layertools` from Boot 2.3 was replaced by `tools` in 3.3.'],
      c: ['tip', '`java -Djarmode=tools -jar app.jar list-layers` shows the layers.'], on: ['build', 'img'], o: { mem: { c: ['dependencies', 'spring-boot-loader', 'snapshot-dependencies', 'application'], hl: [3] } }, note: 'java -Djarmode=tools -jar app.jar extract --layers --destination extracted', m: ['how to split?', 'jarmode=tools', 'unzip by hand'], v: 'Boot 3.3+' },
    { tag: 'CONCEPT', n: 'Multi-stage', h: 'Build with a JDK, ship with a JRE',
      p: ['Maven, the sources, the JDK compiler and the local repository are needed to **build**, not to run. A multi-stage Dockerfile has two `FROM` lines: the first stage compiles, the second starts from a small JRE image and takes over only the result with `COPY --from=build`. Everything else is thrown away.',
          'Whether to compile in Docker at all is a choice. Many teams build and test the jar in the pipeline and use the first stage only to extract the layers. This avoids building twice and keeps test reports outside the image. If you do compile inside, copy `pom.xml` first and use a cache mount (`RUN --mount=type=cache,target=/root/.m2`), otherwise Maven downloads the world on every change.'],
      c: ['key', 'No compiler, no Maven and no sources in the production image.'], on: ['build', 'img'], f: [['build', 'img', 'good', 'COPY --from']], o: { mem: { c: ['build stage: JDK, Maven, src → discarded', 'final stage: JRE + 4 layers'], hl: [1] } }, note: 'FROM …25-jdk AS build   …   FROM …25-jre', m: ['what is shipped?', 'only the last stage', 'JDK in production'], hub: [['docker', 'multi-stage']] },
    { tag: 'CONCEPT', n: 'Base image', h: 'The base image decides size, patches and surprises',
      p: ['`eclipse-temurin:25-jre` on Ubuntu is the uncomplicated choice: glibc, a shell for debugging. The Alpine variant is much smaller but uses **musl** instead of glibc; libraries with native code (Netty’s native transport, some compression libraries, fonts for PDF) may fail there, and usually only at run time. Distroless images contain no shell and no package manager: less to attack, harder to debug.',
          'With `jlink` you can build a runtime from only the modules you need, about 40 to 60 MB. It pays off for small programs; a Spring application uses many modules by reflection, so the list must be found and maintained. Whatever you choose: fix the version, better still the digest, and rebuild regularly, because security fixes arrive only with a **new** base image.'],
      table: [['Base', 'Good', 'Careful'], ['Temurin JRE (Ubuntu)', 'compatible, shell', 'larger'], ['Temurin JRE Alpine', 'small', 'musl, native libraries'], ['distroless Java', 'few packages', 'no shell'], ['jlink + small Linux', 'only needed modules', 'find the modules']],
      c: ['warn', 'Never `latest`: tomorrow it may be another Java version.'], on: ['img'], note: 'FROM eclipse-temurin:25-jre@sha256:…', m: ['which base?', 'JRE, pinned', ':latest'], hub: [['docker', 'image-size']] },
    { tag: 'CONCEPT', n: 'ENTRYPOINT', h: 'Java must be PID 1, or nobody hears SIGTERM',
      p: ['The platform stops a container by sending SIGTERM to process number 1. `ENTRYPOINT ["java", "-jar", "app.jar"]` (the **exec form**, a JSON array) makes Java that process, and Spring’s graceful shutdown starts. `ENTRYPOINT java -jar app.jar` (the **shell form**) starts `/bin/sh` as PID 1. The shell may not pass the signal on; after the grace period SIGKILL cuts all requests.',
          'If you need a start script, end it with `exec java …`, which replaces the shell by Java. JVM options do not belong in the entry point either: set `JAVA_TOOL_OPTIONS` as an environment variable, which every JVM reads by itself. So operations can change the heap without building a new image.'],
      c: ['warn', 'Shell form without `exec` = no graceful shutdown.'], on: ['node'], bad: ['img'], o: { mem: { l: 'PID 1', c: ['exec form: java ← SIGTERM ✓', 'shell form: sh ← SIGTERM ✗'], hl: [0] } }, note: 'ENTRYPOINT ["java", "-jar", "application.jar"]', m: ['who gets SIGTERM?', 'PID 1', 'sh -c java …'] },
    { tag: 'CONCEPT', n: 'Non-root', h: 'Not as root, nothing writable, no secrets',
      p: ['Without a `USER` line the process runs as root. If somebody breaks in through a library, they are root in the container, and one kernel hole or a mounted directory away from the host. Create a user with a **numeric** id, `USER 10001`: Kubernetes can only check `runAsNonRoot` if the id is a number.',
          'The application needs no write access to its own files. Run it with a read-only file system and give it a small writable `/tmp`, because Tomcat and file uploads need one. And never put secrets in the image: a file deleted in a later layer is still in the earlier one, and `docker history` shows build arguments. Secrets arrive at run time, or during the build with `--mount=type=secret`.'],
      c: ['warn', 'A secret that was ever in a layer is public to everyone who can pull.'], on: ['img'], bad: ['reg'], note: 'USER 10001   ·   docker run --read-only --tmpfs /tmp shop', m: ['which rights?', 'as few as possible', 'root by default'], hub: [['docker', 'container-security'], ['docker', 'build-args-secrets']] },
    { tag: 'CONCEPT', n: 'Buildpacks', h: 'Buildpacks: an image without a Dockerfile',
      p: ['`./mvnw spring-boot:build-image` (Gradle: `bootBuildImage`) hands your jar to **Cloud Native Buildpacks**. They recognise a Boot application, choose a JRE, create the layers, a non-root user and an entry point, and write a list of components (SBOM). A memory calculator sets heap, metaspace and thread stacks from the container limit at start.',
          'The gain: no Dockerfile in 60 repositories, and a new base image can be exchanged under a finished application (**rebase**) without a new build. The price: a running Docker daemon, slower first builds, and a black box that you influence through environment variables such as `BP_JVM_VERSION`. Good for many similar services, less so for special wishes.'],
      c: ['key', 'Buildpacks move the knowledge from 60 Dockerfiles into one place.'], on: ['src', 'img'], dim: ['build'], f: [['src', 'img', 'good', 'build-image']], note: './mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=reg.example.com/shop:1.4', m: ['no Dockerfile?', 'build-image', 'needs a daemon'] },
    { tag: 'CONCEPT', n: 'Jib', h: 'Jib: straight from Maven into the registry',
      p: ['**Jib** (a Google plugin for Maven and Gradle) needs neither a Dockerfile nor a Docker daemon. It knows the project from the build tool, puts dependencies, resources and classes into separate layers and pushes them directly to the registry with `mvn jib:build`. If only classes changed, only this layer is uploaded, often within seconds.',
          'Because Jib sets timestamps to a fixed value, the same source gives the same digest: the build is **reproducible**. It is useful in pipelines where a Docker daemon is not allowed. Its limits: no `RUN`, so you cannot install packages; if you need fonts or tools, prepare your own base image. An AOT cache created by a training run does not fit well either.'],
      table: [['', 'Dockerfile', 'Buildpacks', 'Jib'], ['daemon needed', 'yes (or BuildKit)', 'yes', 'no'], ['control', 'full', 'by variables', 'limited, no RUN'], ['layers', 'write them yourself', 'automatic', 'automatic'], ['good for', 'special wishes, AOT', 'many similar services', 'fast pipelines']],
      c: ['tip', '`mvn jib:build` in the pipeline, `jib:dockerBuild` for local tests.'], on: ['src', 'reg'], f: [['src', 'reg', 'good', 'push layers']], note: 'mvn compile jib:build -Dimage=reg.example.com/shop:1.4', m: ['without a daemon?', 'Jib', 'RUN apt-get'] },
    { tag: 'VERSION', n: 'AOT cache', h: 'A training run in the build halves the start time',
      p: ['A Boot application spends most of its start loading and linking some ten thousand classes. A **CDS archive** (Java 13+) or, since Java 24, an **AOT cache** stores them already parsed and linked. You start the application once during the image build, let it end after the context refresh (`-Dspring.context.exit=onRefresh`), and keep the file. With Java 25 a single flag is enough: `-XX:AOTCacheOutput=app.aot`.',
          'Typically the start becomes 30 to 60 % shorter; measure it with your own application. Conditions: exactly the **same** JVM, same class path and a compatible garbage collector at run time, or the cache is silently ignored. That is why the training belongs in the final image stage. The file adds some ten to a hundred MB, and the training run must not need the real database.'],
      c: ['warn', 'Another JVM build or class path → the cache is ignored, without an error.'], on: ['build', 'img'], o: { mem: { c: ['JRE', 'dependencies', 'application', 'app.aot'], hl: [3] } }, note: 'java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar application.jar', m: ['faster start?', 'training run', 'other JDK at run time'], v: 'Java 24+' },
    { tag: 'CONCEPT', n: 'Tags', h: 'Tags move, digests do not',
      p: ['`shop:1.4` is a label that somebody can move to another image tomorrow. `shop@sha256:ab12…` names exactly one content. For deployments use a unique tag per build, for example the Git commit, and make tags in the registry immutable. Then you always know which source is running, and a rollback really brings back the old bytes.',
          'Build **once** and carry the same image through test, staging and production. Whoever builds again for each environment tests one image and deploys another. What differs between environments is configuration, which comes from outside. On Apple or Graviton machines also watch the architecture: `docker buildx build --platform linux/amd64,linux/arm64` creates both.'],
      c: ['key', 'Build once, promote the same digest.'], on: ['reg', 'node'], f: [['reg', 'node', 'good', '@sha256']], note: 'shop:git-3f9c1ab → test → staging → production', m: ['which version runs?', 'commit tag or digest', 'overwriting 1.4'], hub: [['docker', 'registries']] },
    { tag: 'CASE', n: 'Case', h: 'Case: from 9 minutes to 70 seconds',
      p: ['A team has 14 services, each with the four-line Dockerfile: `COPY . .`, then `mvn package`, a full JDK as base. An image is 780 MB. Each commit downloads all dependencies again, the pipeline takes nine minutes. At a scale-up new nodes pull for two minutes while customers wait.',
          'The changes, in the order of their effect: `.dockerignore` for `target/` and `.git`; the jar is built outside with a Maven cache; layers with `jarmode=tools`; JRE instead of JDK; AOT cache. Result: 310 MB, of which a normal release transfers 1.2 MB; pipeline 70 seconds; start 3.1 s instead of 6.8 s. None of it needed a change in the application.'],
      table: [['Measure', 'Effect'], ['.dockerignore', 'small build context, no accidental secrets'], ['Maven cache', 'no download per commit'], ['layers', '1.2 MB instead of 62 MB per release'], ['JRE', 'image less than half'], ['AOT cache', 'start halved']],
      c: ['tip', 'First cache and order, then image size, then start time.'], on: ['build', 'img', 'node'], note: '780 MB → 310 MB   ·   per release 62 MB → 1.2 MB', m: ['where is the time?', 'order of layers', 'tuning the heap'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['A good Java image follows few rules, and each has a reason that you can now name. Copy the Dockerfile from the code tab as a start, and check it against this table.',
          'In interviews the question is often “How would you improve this Dockerfile?”, with a four-line example. Go through it in this order: cache (order, layers), contents (JRE, multi-stage), security (user, secrets, pinned base), operation (exec form, options from outside), and finally start time. If you mention the shell form and SIGTERM, you show that you have operated containers and not only built them.'],
      table: [['Rule', 'Because'], ['rare layers first', 'the cache ends at the first change'], ['split the fat jar', '1 MB instead of 60 MB per release'], ['JRE, no JDK', 'smaller, less to attack'], ['exec form', 'SIGTERM reaches Java'], ['USER with a number', 'no root, checkable'], ['pin the base', 'reproducible'], ['build once', 'you deploy what you tested']],
      c: ['key', 'Cache, contents, security, operation, start time: in this order.'], on: ['src', 'build', 'img', 'reg', 'node'], note: 'order · jarmode=tools · JRE · exec form · USER 10001 · digest', m: ['improve it?', '7 rules', 'only the size'] },
  ],
  code: { title: 'JAVA', name: 'LayerCache.java', noviz: true, src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class LayerCache {
    record Layer(String name, String content, int kb) {
        String digest() {
            try {
                byte[] d = MessageDigest.getInstance("SHA-256").digest(content.getBytes(StandardCharsets.UTF_8));
                return HexFormat.of().formatHex(d, 0, 4);
            } catch (Exception e) { throw new IllegalStateException(e); }
        }
    }

    // A registry keeps every digest once; a push transfers only unknown ones.
    static class Registry {
        final Set<String> known = new HashSet<>();
        int push(String title, List<Layer> image) {
            int sent = 0;
            StringBuilder line = new StringBuilder();
            for (Layer l : image) {
                boolean fresh = known.add(l.digest());
                if (fresh) sent += l.kb();
                line.append(' ').append(l.name()).append(fresh ? "=PUSH" : "=ok");
            }
            System.out.printf("  %-9s%7d KB %s%n", title, sent, line);
            return sent;
        }
    }

    static final Layer BASE = new Layer("jre", "temurin 25", 95_000);
    static final String LIBS = "spring 7.1.1, tomcat 11.0.30";

    static List<Layer> fat(String libs, String code) { return List.of(BASE, new Layer("app.jar", libs + code, 61_200)); }
    static List<Layer> layered(String libs, String code) {
        return List.of(BASE, new Layer("dependencies", libs, 60_000), new Layer("loader", "loader 4.2", 200), new Layer("application", code, 1_000));
    }

    // Build cache: after the first changed instruction everything is repeated.
    static String rebuild(List<String> steps, String changed) {
        int first = steps.indexOf(changed);
        return "cached " + steps.subList(0, first) + ", repeated " + steps.subList(first, steps.size());
    }

    public static void main(String[] args) {
        String[] commits = {"commit 1", "commit 2", "commit 3"};
        System.out.println("fat jar:");
        Registry a = new Registry(); int fat = 0;
        for (String c : commits) fat += a.push(c, fat(LIBS, c));
        System.out.println("layers:");
        Registry b = new Registry(); int layers = 0;
        for (String c : commits) layers += b.push(c, layered(LIBS, c));
        layers += b.push("new lib", layered(LIBS + ", jackson 3", "commit 3"));
        System.out.println("fat " + fat / 1000 + " MB for 3 releases, layers " + layers / 1000 + " MB for 4");

        System.out.println("order of a Dockerfile, a class changes:");
        System.out.println("  bad:  " + rebuild(List.of("FROM", "COPY src", "download libs", "compile"), "COPY src"));
        System.out.println("  good: " + rebuild(List.of("FROM", "COPY pom.xml", "download libs", "COPY src", "compile"), "COPY src"));
    }
}`, out: `fat jar:
  commit 1  156200 KB  jre=PUSH app.jar=PUSH
  commit 2   61200 KB  jre=ok app.jar=PUSH
  commit 3   61200 KB  jre=ok app.jar=PUSH
layers:
  commit 1  156200 KB  jre=PUSH dependencies=PUSH loader=PUSH application=PUSH
  commit 2    1000 KB  jre=ok dependencies=ok loader=ok application=PUSH
  commit 3    1000 KB  jre=ok dependencies=ok loader=ok application=PUSH
  new lib    60000 KB  jre=ok dependencies=PUSH loader=ok application=ok
fat 278 MB for 3 releases, layers 218 MB for 4
order of a Dockerfile, a class changes:
  bad:  cached [FROM], repeated [COPY src, download libs, compile]
  good: cached [FROM, COPY pom.xml, download libs], repeated [COPY src, compile]`, note: 'Real SHA-256 digests decide what has to be transferred: with a fat jar everything on every release, with layers only the application. The sizes are typical values.' },
  codes: [
    { title: 'DOCKERFILE', name: 'Dockerfile', src: `# syntax=docker/dockerfile:1
FROM eclipse-temurin:25-jre AS extract
WORKDIR /work
COPY target/shop-*.jar app.jar                 # built and tested by the pipeline
RUN java -Djarmode=tools -jar app.jar extract --layers --destination extracted

FROM eclipse-temurin:25-jre                    # in real life: pinned with @sha256:…
WORKDIR /app
COPY --from=extract /work/extracted/dependencies/ ./
COPY --from=extract /work/extracted/spring-boot-loader/ ./
COPY --from=extract /work/extracted/snapshot-dependencies/ ./
COPY --from=extract /work/extracted/application/ ./
# Training run: starts the context, writes the cache, ends. Needs settings that work without a database.
RUN java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:AOTCache=app.aot", "-jar", "app.jar"]`, note: 'Extract, copy in the order of change, train, run without root. The file name after extraction is the name of the jar that was extracted. Not built here; try it with your own Boot 4 project.' },
    { title: 'XML', name: 'pom.xml (Jib)', src: `<plugin>
  <groupId>com.google.cloud.tools</groupId>
  <artifactId>jib-maven-plugin</artifactId>
  <configuration>
    <from><image>eclipse-temurin:25-jre</image></from>
    <to>
      <image>reg.example.com/shop</image>
      <tags><tag>\${git.commit.id.abbrev}</tag></tags>
    </to>
    <container>
      <user>10001</user>
      <ports><port>8080</port></ports>
    </container>
  </configuration>
</plugin>`, note: '`mvn compile jib:build` pushes without Docker. Add a `<version>`; the property for the commit comes from the git-commit-id plugin.' },
    { title: 'SHELL', name: 'commands.sh', src: `docker build -t shop:dev .
docker history shop:dev                                 # size of every layer
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp \\
  -m 512m -e JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70" shop:dev
docker exec <container> cat /proc/1/cmdline | tr '\\0' ' '  # is PID 1 java?
docker stop <container>                                 # SIGTERM; look for "Graceful shutdown" in the log

./mvnw spring-boot:build-image                          # Buildpacks instead
java -Djarmode=tools -jar target/shop.jar list-layers`, note: 'Commands to check your own image: layers, PID 1, read-only run and orderly stop.' },
  ],
  quiz: [
    ['Why split a Boot jar into layers?', ['It compresses better', 'Only the changed small layer has to be transferred', 'Java cannot read fat jars', 'It is safer'], 1, 'The libraries keep their digest and stay in the cache.'],
    ['What does the shell form of ENTRYPOINT break?', ['The class path', 'The port', 'Graceful shutdown, because the shell is PID 1', 'The build cache'], 2, 'SIGTERM goes to the shell instead of Java.'],
    ['Which tool needs no Docker daemon?', ['Jib', 'spring-boot:build-image', 'docker build', 'docker compose'], 0, 'Jib pushes the layers to the registry itself.'],
  ],
  cheat: ['Order: base → dependencies → loader → snapshots → application', 'java -Djarmode=tools -jar app.jar extract --layers --destination extracted', 'Multi-stage: JDK builds, JRE runs', 'ENTRYPOINT ["java", …] in exec form; scripts end with exec', 'USER 10001, read-only file system, tmpfs for /tmp', 'JVM options via JAVA_TOOL_OPTIONS', 'Jib: no daemon; Buildpacks: no Dockerfile', 'One build, one digest for all environments'],
}),
'jvm-in-containers': lesson({
  min: 25,
  learn: ['Say what the JVM reads from the container limits', 'Set the heap as a percentage and budget the rest', 'Tell an OutOfMemoryError from an OOMKilled container', 'Explain CPU limits, throttling and `availableProcessors`', 'Choose the garbage collector deliberately', 'Stop the JVM in an orderly way'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['lim', 'Container limits', 'scale', 'cgroup: memory, CPU'], ['jvm', 'JVM ergonomics', 'gear', 'reads them at start'], ['heap', 'Heap', 'db', 'MaxRAMPercentage'], ['nat', 'Everything else', 'chip', 'metaspace, threads …'], ['ker', 'Kernel', 'shield', 'kills, throttles']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'MEMORY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Same jar, 64 GB laptop, 512 MB container',
      p: ['On your laptop the JVM finds 16 processors and 64 GB and makes itself comfortable: 16 GB heap, G1, a common pool with 15 threads. In production the same program gets a box with half a processor and 512 MB. Who tells the JVM? And what happens if it wants more than it may have?',
          'These two questions explain most mysterious container problems: pods that disappear without an exception, services that are slow at 40 % CPU, and a heap that uses only a quarter of the memory you pay for. The answers are few numbers and four or five options, and it is worth being able to calculate them in your head.'],
      c: ['key', 'The JVM sizes itself once, at start, from what it believes the machine is.'], on: ['jvm'], bad: ['lim'], note: 'Runtime.getRuntime().maxMemory()   ·   availableProcessors()', m: ['how large am I?', 'read the limits', 'laptop defaults'] },
    { tag: 'THEORY', n: 'cgroups', h: 'A container is a process with limits, not a small machine',
      p: ['A container is an ordinary Linux process. **Namespaces** restrict what it sees, **cgroups** restrict what it may use. `free` and `/proc/cpuinfo` inside the container still show the whole host. Early Java 8 believed them, planned a heap from 64 GB and was killed. Since Java 10 (and 8u191) the JVM reads the cgroup files; support for cgroups v2 came with 15 and was carried back to 11.0.16 and 8u372.',
          'You see what it found with `java -Xlog:os+container=info -version` or `java -XshowSettings:system -version`. If an old Java 8 or 11 runs on a new Linux with cgroups v2, it does not recognise the limits and we are back at the beginning. This is one of the quiet reasons for updating.'],
      c: ['warn', 'Old update versions do not understand cgroups v2 and see the whole host.'], on: ['lim', 'jvm'], f: [['lim', 'jvm', 'good', 'read at start']], note: '/sys/fs/cgroup/memory.max   ·   /sys/fs/cgroup/cpu.max', m: ['who tells the JVM?', 'cgroup files', '/proc/meminfo'], v: 'Java 10 / 8u191', hub: [['docker', 'resources'], ['docker', 'containers-vs-vms']] },
    { tag: 'CONCEPT', n: '25 percent', h: 'By default the heap is only a quarter of the limit',
      p: ['Without options the maximum heap is 25 % of the memory limit. With 1 GB these are 256 MB: the container is three quarters empty, while the garbage collector fights for every megabyte. The reason is history: on a shared server a quarter was polite. In a container the JVM is usually alone.',
          'With very small limits (below about 250 MB) `MinRAMPercentage` applies, 50 % by default. Despite its name it is **not** a minimum but the percentage for small machines. The first code tab really starts a JVM with 1 GB, two processors and 75 %, and prints what it made of this. Try it with your own limits: the program is ten lines long.'],
      table: [['Limit', 'Default heap', 'With 75 %'], ['200 MB', '100 MB (50 %)', '100 MB (other option!)'], ['512 MB', '128 MB', '384 MB'], ['1 GB', '256 MB', '768 MB'], ['4 GB', '1 GB', '3 GB']],
      c: ['warn', 'Without a setting you pay for four times the heap you use.'], on: ['heap'], bad: ['jvm'], o: { mem: { l: '1 GB LIMIT', c: ['heap 256 MB', 'unused ~500 MB', 'rest ~250 MB'], hl: [1] } }, note: 'default: MaxRAMPercentage=25.0', m: ['how much heap?', '25 % by default', 'MinRAMPercentage'] },
    { tag: 'SOLUTION', n: 'Percentage', h: '`MaxRAMPercentage` instead of `-Xmx`',
      p: ['`-Xmx768m` is clear, but it is a second number that must fit the limit. If somebody raises the limit to 2 GB, the heap stays small; if somebody lowers it to 700 MB, the container dies. `-XX:MaxRAMPercentage=75` moves along. If both are given, `-Xmx` wins without a warning.',
          'Set it as `JAVA_TOOL_OPTIONS` in the deployment, so that limit and percentage stand next to each other. Should `InitialRAMPercentage` be equal? For services with a constant load yes: the heap does not grow under pressure, and a lack of memory shows at the start instead of on Friday evening. With G1 also consider that freed heap is returned to the system only hesitantly.'],
      c: ['key', 'One number in the deployment: the limit. The heap follows.'], on: ['lim', 'heap'], f: [['lim', 'heap', 'good', '75 %']], note: 'JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=75', m: ['fixed or relative?', 'percentage', '-Xmx overrides it'] },
    { tag: 'CONCEPT', n: 'The rest', h: 'What lives outside the heap',
      p: ['The limit counts the **whole** process. Besides the heap there are: metaspace for classes (Spring Boot 80 to 150 MB), the code cache of the JIT (up to 240 MB, usually 50 to 80), thread stacks (up to 1 MB per platform thread, only touched pages count), direct buffers (Netty, NIO), the data structures of the garbage collector, and libraries with native code.',
          'So 75 % is not a law. At 512 MB a quarter leaves 128 MB, which is not enough for a Boot application: choose 50 to 60 %. At 4 GB 80 % is fine. Measure with Native Memory Tracking: `-XX:NativeMemoryTracking=summary`, then `jcmd 1 VM.native_memory summary`. The second code tab calculates such a budget and says whether it fits.'],
      table: [['Area', 'Typical', 'Limit option'], ['metaspace', '80–150 MB', 'MaxMetaspaceSize'], ['code cache', '50–80 MB', 'ReservedCodeCacheSize'], ['200 thread stacks', '20–60 MB', 'Xss'], ['direct buffers', '10–… MB', 'MaxDirectMemorySize (default: = heap)'], ['GC and rest', '30–100 MB', '—']],
      c: ['warn', 'The smaller the container, the smaller the possible heap share.'], on: ['nat', 'heap'], o: { mem: { l: '512 MB LIMIT', c: ['heap 60 % = 307', 'metaspace 90', 'code 50', 'threads 25', 'GC + rest 35'], hl: [1, 2, 3, 4] } }, note: 'jcmd 1 VM.native_memory summary', m: ['what else?', 'about 200 MB fixed', 'heap = limit'] },
    { tag: 'PROBLEM', n: 'OOMKilled', h: 'Two deaths: OutOfMemoryError and exit code 137',
      p: ['If the **heap** is full, Java throws an `OutOfMemoryError`: with a message, a stack trace and, if you want, a heap dump. If the **process** exceeds the container limit, the kernel ends it with SIGKILL. No exception, no log line, no shutdown hook. Kubernetes reports `OOMKilled`, exit code **137** (128 + signal 9).',
          'The treatment is opposite. With an OutOfMemoryError the heap is too small or something leaks: a larger heap share or a heap dump helps. With OOMKilled the heap was allowed too **much**, or native memory grows: a larger `MaxRAMPercentage` makes it worse. So first look at the exit code, then turn the knob.'],
      table: [['', 'OutOfMemoryError', 'OOMKilled'], ['who?', 'the JVM', 'the Linux kernel'], ['trace', 'message, heap dump', 'only exit 137'], ['cause', 'heap too small or leak', 'heap + native > limit'], ['helps', 'more heap, find the leak', 'less heap share or higher limit']],
      c: ['key', '137 without a log line: the kernel did it, not Java.'], bad: ['ker', 'nat'], f: [['ker', 'jvm', 'bad', 'SIGKILL']], o: { mem: { l: 'LIMIT 1 GB', c: ['heap 900', 'metaspace 120', '= 1,020 → more → 137'], hl: [2] } }, note: 'kubectl describe pod → Last State: Terminated, Reason: OOMKilled, Exit Code: 137', m: ['who killed it?', 'exit code', 'raise the heap'] },
    { tag: 'CONCEPT', n: 'After OOM', h: 'After an OutOfMemoryError: end and start again',
      p: ['An `OutOfMemoryError` hits whichever thread asks for memory next, perhaps the one that renews database connections. The process then lives on half broken: the health check answers, orders do not. `-XX:+ExitOnOutOfMemoryError` ends the JVM at the first one, and the platform starts a fresh container.',
          'If you want evidence, add `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps`; the dump is written before the exit. The path must be a volume that survives the container, with room for a file as large as the heap. Remember that a heap dump contains passwords and customer data: protect it as you would the database.'],
      c: ['tip', 'ExitOnOutOfMemoryError + HeapDumpPath on a volume.'], on: ['jvm', 'ker'], note: '-XX:+ExitOnOutOfMemoryError -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps', m: ['go on or stop?', 'exit, restart', 'half-dead process'] },
    { tag: 'CONCEPT', n: 'CPU limit', h: 'CPU limits brake in slices of 100 milliseconds',
      p: ['A limit of `1` does not mean “one processor of your own” but: 100 ms of computing time per period of 100 ms, over **all** threads. If eight threads work at once, the budget is used up after 12.5 ms, and the process then stands still for 87.5 ms. This is **throttling**. The average shows harmless 50 % CPU, while requests wait again and again for almost 90 ms.',
          'JIT compiler and garbage collector take from the same budget. That is why a Java service with a small limit starts slowly, and a GC pause of 10 ms can become 100. The metric to watch is `container_cpu_cfs_throttled_periods_total`. The second code tab plays the slices through.'],
      c: ['warn', 'Slow at low CPU? Look at the throttled periods first.'], bad: ['ker'], on: ['lim'], o: { mem: { l: '100 MS PERIOD', c: ['8 threads run: 12.5 ms', 'stopped: 87.5 ms'], hl: [1] } }, note: 'cpu.max: 100000 100000   # quota period (µs)', m: ['why slow at 50 %?', 'throttling', 'looking at the average'] },
    { tag: 'CONCEPT', n: 'Processors', h: '`availableProcessors()` decides more than you think',
      p: ['From the CPU limit the JVM calculates the number of processors, **rounded up**: 500m gives 1, 1500m gives 2. From this follow the number of GC threads, JIT threads, the size of the common ForkJoinPool (parallel streams, `CompletableFuture`), of virtual-thread carriers and of Netty’s event loops. The CPU **request** no longer plays a part since Java 19.',
          'Without a limit the JVM sees all processors of the node, say 64, and creates pools to match, although your share is perhaps two. Then state it yourself: `-XX:ActiveProcessorCount=2`. With one processor there are further surprises: up to Java 24 `CompletableFuture.supplyAsync` starts a new thread per task, as the common pool has a parallelism of only one (since 25 it always uses the pool).'],
      table: [['Limit', 'availableProcessors', 'Collector up to 26'], ['500m', '1', 'Serial'], ['1000m', '1', 'Serial'], ['1500m', '2', 'G1 if ≥ 1792 MB'], ['none, 64-core node', '64', 'G1']],
      c: ['key', 'No limit → set ActiveProcessorCount yourself.'], on: ['jvm', 'lim'], note: 'ceil(quota / period)   ·   -XX:ActiveProcessorCount=2', m: ['how many threads?', 'limit rounded up', '64 on a big node'], v: 'Java 19: requests ignored' },
    { tag: 'CONCEPT', n: 'Collector', h: 'The JVM silently chooses Serial GC in small containers',
      p: ['Up to Java 26 the JVM takes G1 only if it finds at least **two processors and 1792 MB**; otherwise Serial, which cleans with a single thread and stops everything meanwhile. For 300 MB heap this is a sensible choice, as Serial has the least overhead. For 3 GB of heap with a CPU limit of 1 it means pauses of seconds. Java 27 always takes G1 unless told otherwise.',
          'So state the collector explicitly; then an update or a changed limit does not change it by itself. Rule of thumb: below about 512 MB heap and one processor `-XX:+UseSerialGC`; in between G1; for large heaps with strict latency requirements ZGC, which needs additional memory and processors.'],
      c: ['tip', 'Write the collector into the options, then nobody has to guess.'], on: ['jvm', 'heap'], note: 'java -XX:+PrintFlagsFinal -version | grep -E "Use(Serial|G1|Z)GC"', m: ['which collector?', 'state it', '1 CPU → Serial'], v: 'Java 27: always G1' },
    { tag: 'TRADE-OFF', n: 'Limit or not', h: 'Memory limit always, CPU limit: it depends',
      p: ['Memory cannot be taken back: whoever has it, has it. So memory **request = limit**; otherwise the node is overbooked and the kernel ends somebody. CPU, on the other hand, can be shared: if the node is busy, everyone gets a share in proportion to their **request**; if it is idle, everybody may take more.',
          'Many teams therefore set only a CPU request and no limit: starts are quick because the JIT may use idle processors, and there is no throttling. The price: performance depends on the neighbours, and load tests are less comparable. With a limit you get predictability. A good compromise is a generous limit, two to four times the request. Whatever you decide, set `ActiveProcessorCount` to match.'],
      table: [['', 'Request', 'Limit'], ['memory', '= limit', 'always'], ['CPU', 'normal need', 'generous or none']],
      c: ['key', 'Memory kills, CPU brakes. So treat them differently.'], on: ['lim', 'ker'], note: 'requests: {cpu: 500m, memory: 1Gi}   limits: {memory: 1Gi}', m: ['CPU limit?', 'generous or none', 'memory without a limit'] },
    { tag: 'CONCEPT', n: 'Stopping', h: 'SIGTERM, shutdown hooks, and the time limit',
      p: ['On SIGTERM the JVM starts its **shutdown hooks**, all at the same time and in no order. Spring registers one that closes the context: the web server drains, beans are closed in reverse order. The JVM ends when all hooks have finished, with exit code **143** (128 + 15). That is normal and no error. On SIGKILL no hook runs.',
          'Common mistakes: Java is not PID 1 and receives nothing; the phase timeout is longer than the grace period; a non-daemon thread that never ends keeps `main` alive but does **not** prevent a SIGTERM exit. Do not call `System.exit` inside a hook: it blocks forever. The third code tab shows the order with a real hook.'],
      c: ['warn', '143 = asked politely. 137 = killed.'], on: ['jvm', 'ker'], f: [['ker', 'jvm', 'good', 'SIGTERM']], note: 'Runtime.getRuntime().addShutdownHook(new Thread(…))', m: ['how does it end?', 'hooks, then 143', 'System.exit in a hook'], hub: [['docker', 'processes']] },
    { tag: 'CASE', n: 'Case', h: 'Case: three pods die every night at two',
      p: ['A service with a 1 GB limit and `MaxRAMPercentage=85` runs for weeks. Then a nightly export is added, and pods disappear at two o’clock: `OOMKilled`, 137, no log line. The first reaction is 90 % heap. Now they die at half past one. The heap graph is calm, at 500 MB, so it cannot be the heap.',
          'Native Memory Tracking shows the culprit: direct buffers grow to 350 MB, because the export writes through NIO channels with large heap arrays, and the JDK keeps a direct buffer per thread for this. Limit for direct memory: not set, so as large as the heap. Repair: write in blocks of 64 KB, `-Djdk.nio.maxCachedBufferSize=262144`, `MaxDirectMemorySize=64m`, heap back to 70 %. The heap was never the problem; the exit code had said so on the first night.'],
      c: ['key', 'Heap calm and 137: search outside the heap.'], bad: ['nat', 'ker'], on: ['heap'], o: { mem: { l: 'LIMIT 1 GB', c: ['heap 500 (max 870)', 'direct 350 ↑', 'metaspace 110', 'rest 90'], hl: [1] } }, note: 'jcmd 1 VM.native_memory summary.diff', m: ['which memory?', 'NMT', 'more heap'] },
    { tag: 'RECAP', n: 'Settings', h: 'A starting point for a Boot service',
      p: ['Take the table as a start, then measure under load: heap after a full collection, native memory, throttled periods, start time. Change one number at a time. Two of the settings are worth more than all the others: a heap percentage that suits the size, and a collector that you chose yourself.',
          'A popular interview question: “Your pod is restarted again and again, what do you do?” Begin with `kubectl describe pod` and the exit code. 137 with OOMKilled leads to the memory budget, 137 without it to a failed liveness probe followed by a hard kill, 143 to an orderly stop, 1 to an exception at start, which the log shows. So you work with evidence instead of guessing.'],
      table: [['Setting', 'Start value'], ['memory request = limit', '1 Gi'], ['MaxRAMPercentage', '60 (512 MB) · 70–75 (1–2 GB) · 80 (4 GB+)'], ['collector', 'Serial below 512 MB heap, otherwise G1'], ['CPU', 'request 500m, limit none or 2'], ['ActiveProcessorCount', '2 if there is no limit'], ['on OOM', 'ExitOnOutOfMemoryError + dump on a volume']],
      c: ['key', 'Exit code first, then heap or native, then change one number.'], on: ['lim', 'jvm', 'heap', 'nat'], note: '137 killed · 143 asked · 1 exception', m: ['what do I set?', 'percentage + GC', 'copying options'] },
  ],
  code: { title: 'JAVA', name: 'WhatDoISee.java', noviz: true, local: 'prints the settings of its own JVM', vm: ['-XX:MaxRAM=1g', '-XX:ActiveProcessorCount=2', '-XX:MaxRAMPercentage=75', '-XX:+UseSerialGC'], src: `import java.lang.management.*;
import java.util.concurrent.ForkJoinPool;

public class WhatDoISee {
    public static void main(String[] args) {
        Runtime rt = Runtime.getRuntime();
        MemoryUsage heap = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage();
        System.out.println("processors:        " + rt.availableProcessors());
        System.out.println("common pool:       " + ForkJoinPool.getCommonPoolParallelism() + " worker(s)");
        // Serial does not count one of the two survivor areas, so a little less than 768 MB is shown.
        long mb = heap.getMax() / (1024 * 1024);
        System.out.println("max heap:          " + (mb > 700 && mb <= 768 ? "about 750 of 1024 MB (75 %)" : mb + " MB"));
        System.out.println("collectors:        " + ManagementFactory.getGarbageCollectorMXBeans().stream().map(GarbageCollectorMXBean::getName).toList());
        System.out.println("areas outside heap:");
        ManagementFactory.getMemoryPoolMXBeans().stream().filter(p -> p.getType() == MemoryType.NON_HEAP)
                .map(p -> p.getName().startsWith("CodeHeap") ? "CodeHeap" : p.getName()).distinct().sorted()
                .forEach(n -> System.out.println("  " + n));
    }
}`, out: `processors:        2
common pool:       1 worker(s)
max heap:          about 750 of 1024 MB (75 %)
collectors:        [Copy, MarkSweepCompact]
areas outside heap:
  CodeHeap
  Compressed Class Space
  Metaspace`, note: 'Started with `-XX:MaxRAM=1g -XX:ActiveProcessorCount=2 -XX:MaxRAMPercentage=75 -XX:+UseSerialGC`, which imitates a container on Java 25. `MaxRAM` was deprecated in 26 and removed in 27: there use a real container (`docker run -m 1g --cpus 2`).' },
  codes: [
    { title: 'JAVA', name: 'Budget.java', src: `import java.util.*;

public class Budget {
    // What the JVM makes of the limits (Java 21–26).
    static int processors(int milliCpu) { return Math.max(1, (milliCpu + 999) / 1000); }
    static int defaultHeap(int limitMb) { return limitMb <= 250 ? limitMb / 2 : limitMb / 4; }
    static String collector(int cpus, int limitMb) { return cpus >= 2 && limitMb >= 1792 ? "G1" : "Serial"; }

    static void budget(int limit, int percent) {
        int heap = limit * percent / 100;
        Map<String, Integer> rest = new LinkedHashMap<>();
        rest.put("metaspace", 90); rest.put("code", 50); rest.put("threads", 25); rest.put("gc+other", 25 + heap / 20);
        int used = heap + rest.values().stream().mapToInt(Integer::intValue).sum(), free = limit - used;
        System.out.println("  " + limit + " MB, " + percent + " %: heap " + heap + " + " + rest + " = " + used
                + (free < 0 ? "  -> OOMKilled at full heap" : "  -> ok, " + free + " free"));
    }

    // CFS quota: all threads share quotaMs of CPU time in every period of 100 ms.
    static double wallTime(double workMs, int threads, double quotaMs) {
        double time = 0, left = workMs;
        while (true) {
            double inPeriod = Math.min(quotaMs, threads * 100.0);
            if (left <= inPeriod) return time + left / threads;
            left -= inPeriod;
            time += 100;
        }
    }

    public static void main(String[] args) {
        System.out.println("ergonomics");
        for (int[] c : new int[][]{{500, 512}, {1000, 4096}, {1500, 2048}, {4000, 1024}})
            System.out.println("  " + c[0] + "m, " + c[1] + " MB -> cpus " + processors(c[0]) + ", heap " + defaultHeap(c[1]) + " MB, " + collector(processors(c[0]), c[1]));
        System.out.println("budget");
        budget(512, 75);
        budget(512, 55);
        budget(1024, 75);
        budget(4096, 80);
        System.out.println("160 ms of work on 8 threads");
        for (int quota : new int[]{100, 200, 800})
            System.out.println("  limit " + quota * 10 + "m: finished after " + wallTime(160, 8, quota) + " ms");
    }
}`, out: `ergonomics
  500m, 512 MB -> cpus 1, heap 128 MB, Serial
  1000m, 4096 MB -> cpus 1, heap 1024 MB, Serial
  1500m, 2048 MB -> cpus 2, heap 512 MB, G1
  4000m, 1024 MB -> cpus 4, heap 256 MB, Serial
budget
  512 MB, 75 %: heap 384 + {metaspace=90, code=50, threads=25, gc+other=44} = 593  -> OOMKilled at full heap
  512 MB, 55 %: heap 281 + {metaspace=90, code=50, threads=25, gc+other=39} = 485  -> ok, 27 free
  1024 MB, 75 %: heap 768 + {metaspace=90, code=50, threads=25, gc+other=63} = 996  -> ok, 28 free
  4096 MB, 80 %: heap 3276 + {metaspace=90, code=50, threads=25, gc+other=188} = 3629  -> ok, 467 free
160 ms of work on 8 threads
  limit 1000m: finished after 107.5 ms
  limit 2000m: finished after 20.0 ms
  limit 8000m: finished after 20.0 ms`, note: 'The rules as a calculation: processors, default heap, collector, a memory budget, and what CPU slices do to a burst of parallel work.' },
    { title: 'JAVA', name: 'Hooks.java', noviz: true, local: 'ends the JVM from a second process', src: `import java.util.concurrent.TimeUnit;

public class Hooks {
    public static void main(String[] args) throws Exception {
        if (args.length == 0) {                            // parent: starts itself as a child and reads its end
            Process child = new ProcessBuilder(ProcessHandle.current().info().command().orElseThrow(),
                    "-cp", System.getProperty("java.class.path"), "Hooks", "child").redirectErrorStream(true).start();
            System.out.print(new String(child.getInputStream().readAllBytes()).replace("\\r", ""));
            child.waitFor(10, TimeUnit.SECONDS);
            System.out.println("exit code " + child.exitValue());
            return;
        }
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            System.out.println("hook: finish requests, close pools");
        }));
        Thread worker = new Thread(() -> {
            try { Thread.sleep(60_000); } catch (InterruptedException e) { }
            System.out.println("never printed");
        });
        worker.start();                                    // non-daemon, still running
        System.out.println("asked to stop");
        System.exit(143);                                  // SIGTERM ends the JVM in the same way: 128 + 15
    }
}`, out: `asked to stop
hook: finish requests, close pools
exit code 143`, note: 'The hook runs, the still running worker is not waited for, and the exit code reports the reason. A real SIGTERM follows the same path (`docker stop`).' },
    { title: 'YAML', name: 'resources.yaml', src: `containers:
  - name: shop
    image: reg.example.com/shop:git-3f9c1ab
    resources:
      requests: { cpu: 500m, memory: 1Gi }
      limits:   { memory: 1Gi }              # deliberately no CPU limit
    env:
      - name: JAVA_TOOL_OPTIONS
        value: >-
          -XX:MaxRAMPercentage=70
          -XX:ActiveProcessorCount=2
          -XX:+UseG1GC
          -XX:+ExitOnOutOfMemoryError
          -XX:+HeapDumpOnOutOfMemoryError
          -XX:HeapDumpPath=/dumps
    volumeMounts:
      - { name: dumps, mountPath: /dumps }`, note: 'Limits and JVM options side by side. The volume `dumps` must be defined in the pod and be larger than the heap.' },
  ],
  quiz: [
    ['How large is the heap by default with a limit of 1 GB?', ['1 GB', '768 MB', '256 MB', '64 MB'], 2, '25 % of the limit, unless you set MaxRAMPercentage.'],
    ['Exit code 137, no log line, calm heap graph. What now?', ['Raise MaxRAMPercentage', 'Look at native memory', 'Change the collector', 'Add a try/catch'], 1, 'The process exceeded the limit, not the heap.'],
    ['CPU limit 1, eight busy threads. What happens?', ['The process stands still for most of each 100 ms period', 'The pod is killed', 'Only one thread may exist', 'Nothing'], 0, 'After 12.5 ms the budget is used up.'],
  ],
  cheat: ['Default heap = 25 % of the limit; MinRAMPercentage = small containers', 'Limit ≥ heap + metaspace + code + threads + direct + GC', '137 = killed (kernel), 143 = SIGTERM, 1 = exception', 'CPU limit = budget per 100 ms over all threads', 'processors = limit rounded up; none → whole node', 'Up to 26: < 2 CPUs or < 1792 MB → Serial; 27: G1', 'Memory request = limit; CPU limit generous or none', 'NMT: jcmd 1 VM.native_memory summary'],
}),
'kubernetes-core': lesson({
  min: 26,
  learn: ['Explain desired state and the control loop', 'Tell Pod, ReplicaSet and Deployment apart', 'Connect pods with labels, selectors and Services', 'Follow a request from the Internet to the JVM', 'Read a failing pod with four kubectl commands', 'Use namespaces for order, not as a wall'],
  met: ['Question', 'Object', 'Trap'],
  boxes: [['yaml', 'Your YAML', 'doc', 'desired state'], ['api', 'API server', 'server', 'stores in etcd'], ['ctl', 'Controllers', 'gear', 'compare, correct'], ['node', 'Node', 'chip', 'kubelet runs pods'], ['svc', 'Service', 'route', 'stable address']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CLUSTER', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three copies of the shop, and one server dies at night',
      p: ['You have an image. Production needs three copies, on different machines, behind one address. At three in the morning a machine dies. Who notices? Who starts the missing copy somewhere else, and how do callers learn the new address? You could write scripts for this. **Kubernetes** is what came out when many people had written such scripts.',
          'The good news for Java developers: for daily work you need about six kinds of objects and one idea. The idea is that you do not give orders (“start a container there”) but describe a **state** (“there shall be three of these”), and programs work continuously to make it true.'],
      c: ['key', 'You describe what should be. The cluster works out how.'], on: ['yaml'], bad: ['node'], note: 'kubectl apply -f shop.yaml', m: ['who repairs it?', 'a control loop', 'a script at night'], hub: [['docker', 'intro-kubernetes']] },
    { tag: 'THEORY', n: 'Control loop', h: 'Desired state, actual state, and a loop between them',
      p: ['`kubectl apply` only writes a text into the database of the cluster (etcd), through the **API server**. Then **controllers** come into play. Each watches one kind of object and repeats forever: read the desired state, look at the actual state, do one step to reduce the difference. If a pod is missing, one is created; if there is one too many, one is deleted.',
          'It does not matter why something differs: a crash, a dead node, a new number in the YAML or somebody who deleted a pod by hand. There is only one repair path, and it runs all the time. The code tab contains such a loop in forty lines of Java, and it survives a node failure without a special case for it.'],
      c: ['key', 'No event is needed for the repair: the difference is the event.'], on: ['api', 'ctl'], f: [['yaml', 'api', 'good', 'apply'], ['api', 'ctl', 'good', 'watch']], o: { mem: { l: 'LOOP', c: ['desired: 3', 'actual: 2', '→ create 1'], hl: [2] } }, note: 'while (true) { diff(desired, actual).forEach(this::fix); }', m: ['how does it heal?', 'compare and correct', 'thinking in commands'] },
    { tag: 'CONCEPT', n: 'Cluster', h: 'Who does what: control plane and nodes',
      p: ['The **control plane** decides: the API server (the only one that talks to etcd), the **scheduler**, which picks a node for every new pod, and the controller manager with the loops. The **nodes** work: on each runs a **kubelet**, which starts containers through a runtime such as containerd and reports their health.',
          'What happens if the control plane fails? The running pods go on serving requests; only changes and repairs wait. In managed clusters (EKS, AKS, GKE) the provider looks after it, and you only see nodes. Kubernetes releases three minor versions a year (1.37 in August 2026), each supported for about 14 months: updates are part of normal work.'],
      table: [['Part', 'Task'], ['API server', 'checks and stores objects'], ['etcd', 'the database'], ['scheduler', 'pod → node'], ['controller manager', 'the loops'], ['kubelet', 'starts containers, probes'], ['kube-proxy or CNI', 'Service rules on the node']],
      c: ['tip', 'Everything talks to the API server; nobody talks to anybody else directly.'], on: ['api', 'ctl', 'node'], note: 'kubectl get nodes   ·   kubectl get pods -o wide', m: ['who decides?', 'control plane', 'docker on the node'] },
    { tag: 'CONCEPT', n: 'Pod', h: 'The pod: the smallest unit, and disposable',
      p: ['A **pod** is one or more containers that always live together: same node, same IP address, `localhost` between them, shared volumes. As a rule it contains one container with your service. A second one, a **sidecar**, is only right if it must live and die with the first, for example a proxy. Shop and database do not belong together in a pod: they scale differently.',
          '**Init containers** run before the main container, one after the other, for preparations. An init container with `restartPolicy: Always` is the official form of a sidecar: it starts before the application and ends after it. Pods are not repaired but replaced, and the new one has another name and another IP. So never store anything in a pod that you still need tomorrow.'],
      c: ['warn', 'A pod IP is valid until the next deployment. Never write it down.'], on: ['node'], o: { mem: { l: 'POD', c: ['IP 10.1.4.7', 'container: shop', 'sidecar: proxy', 'volume /tmp'], hl: [1] } }, note: 'kubectl get pod shop-6d9f-x2x -o yaml', m: ['one or two containers?', 'one, rarely a sidecar', 'app + DB'] },
    { tag: 'CONCEPT', n: 'Deployment', h: 'Deployment → ReplicaSet → Pods',
      p: ['You practically never create pods yourself. A **ReplicaSet** ensures that N identical pods exist. A **Deployment** manages ReplicaSets: every change of the pod template (image, variable, limit) creates a **new** ReplicaSet, and the deployment lets the new one grow and the old one shrink, step by step.',
          'The old ReplicaSet stays with 0 pods. This is the memory for `kubectl rollout undo`. From this follows a point that surprises many: changing the content of a ConfigMap does not change the template, so nothing restarts. And if you scale by hand and the YAML says 3, the next `apply` sets it back to 3.'],
      table: [['You change', 'What happens'], ['image tag', 'new ReplicaSet, rolling update'], ['replicas', 'same ReplicaSet, more pods'], ['content of a ConfigMap', 'no restart'], ['delete a pod', 'a new one appears']],
      c: ['key', 'Only a change of the pod template triggers a rollout.'], on: ['ctl'], o: { mem: { l: 'ROLLOUT', c: ['RS v1: 3 → 0', 'RS v2: 0 → 3'], hl: [1] } }, note: 'kubectl rollout status deploy/shop   ·   kubectl rollout undo deploy/shop', m: ['who replaces pods?', 'ReplicaSet', 'creating bare pods'] },
    { tag: 'CONCEPT', n: 'Labels', h: 'Labels are the glue, and nobody checks spelling',
      p: ['Objects do not know each other by name but by **labels**: pairs such as `app: shop`. A deployment finds its pods, a Service its targets, and a NetworkPolicy its rules by a **selector**, that is by a query over labels. This is loose coupling, like topics in messaging.',
          'The trap is the same as there: a typing error is not an error message but an empty result. If the Service looks for `app: shop` and the pods are called `app: shopp`, everything is green, and every request fails. The check is one command: `kubectl get endpointslices -l kubernetes.io/service-name=shop`. No addresses means: wrong selector, or no pod is ready.'],
      c: ['warn', 'Service without endpoints: selector or readiness.'], on: ['svc', 'node'], f: [['svc', 'node', 'good', 'app=shop']], o: { mem: { l: 'SELECTOR app=shop', c: ['a: app=shop ✓', 'b: app=shop ✓', 'c: app=shopp ✗'], hl: [2] } }, note: 'selector: { app: shop }   ==   metadata.labels: { app: shop }', m: ['who belongs together?', 'labels', 'typing errors'] },
    { tag: 'CONCEPT', n: 'Service', h: 'A Service is a stable name for changing pods',
      p: ['A **Service** gets a fixed virtual IP and a DNS name: `http://shop` in the same namespace, `http://shop.prod.svc.cluster.local` from everywhere. Behind it stands the list of **ready** pods that match the selector. In Java you simply write the name into the URL. A registry such as Eureka is no longer needed for this.',
          'Two details for Java. The distribution happens per **connection**, not per request: an HTTP client with keep-alive or a gRPC channel stays with one pod, and new pods get nothing. Limit the lifetime of connections, or distribute in the client. And DNS: the JVM caches names for 30 seconds, which is harmless with a stable Service IP, but not with **headless** Services, which return pod addresses directly.'],
      table: [['Type', 'Reachable from'], ['ClusterIP', 'inside the cluster (default)'], ['NodePort', 'a port on every node'], ['LoadBalancer', 'outside, through the cloud'], ['headless (clusterIP: None)', 'DNS returns the pod IPs']],
      c: ['warn', 'gRPC and keep-alive: balancing per connection, not per call.'], on: ['svc'], f: [['svc', 'node', 'good', 'ready only']], note: 'spring.http.serviceclient.stock.base-url=http://stock:8080', m: ['which address?', 'Service name', 'one long connection'], hub: [['sys', 'load-balancing']] },
    { tag: 'CONCEPT', n: 'Way in', h: 'From outside: Ingress yesterday, Gateway API today',
      p: ['A LoadBalancer per service would be expensive. So **one** entrance distributes by host and path: `shop.example.com/api` to the API, `/` to the web server. The classic object is **Ingress**. It is stable but frozen: all special wishes are in annotations that differ for every product. The widely used ingress-nginx controller was retired in March 2026.',
          'The successor is the **Gateway API**. It separates roles: the platform team owns the `Gateway` (address, port, certificates), each application team owns its `HTTPRoute` (host, path, weights, headers). Splitting traffic 95 to 5 is part of the standard. For new projects take the Gateway API with an implementation such as Envoy Gateway, Istio, Cilium or that of your cloud. Both only describe: without a controller nothing happens.'],
      c: ['key', 'Gateway belongs to the platform, HTTPRoute to your team.'], on: ['svc'], f: [['yaml', 'svc', 'good', 'HTTPRoute']], note: 'Internet → Gateway → HTTPRoute → Service → Pod', m: ['how do users come in?', 'Gateway + HTTPRoute', 'nginx annotations'], v: 'Gateway API v1' , hub: [['rest', 'api-gateway']] },
    { tag: 'CONCEPT', n: 'Namespace', h: 'Namespaces are folders with quotas, not walls',
      p: ['A **namespace** groups objects: names must be unique only within it, permissions and quotas can be set per namespace, and `kubectl delete ns test-42` cleans up everything. Typical divisions are per team, per application, or a short-lived one per pull request.',
          'It does **not** separate the network: every pod can call every other in all namespaces, until a NetworkPolicy forbids it. Nor does it separate nodes: a hungry neighbour in another namespace shares your processor. So test and production belong in different clusters. And set the default namespace in your context, otherwise you will one day look for your pods in `default`, or worse, delete something in the wrong place.'],
      c: ['warn', 'Namespace ≠ security boundary.'], on: ['api'], note: 'kubectl config set-context --current --namespace=shop', m: ['separated?', 'names, rights, quotas', 'not the network'] },
    { tag: 'PROBLEM', n: 'It fails', h: 'The pod does not run: read its status',
      p: ['`kubectl get pods` shows a word, and the word says who has the problem. **Pending**: the scheduler finds no node, usually too large requests. **ImagePullBackOff**: name, tag or access to the registry. **CreateContainerConfigError**: a ConfigMap or Secret is missing. **CrashLoopBackOff**: the container starts and ends again; the pause between attempts grows up to five minutes. **Running but 0/1**: readiness fails.',
          'Four commands in this order solve most cases: `kubectl get pods`, `kubectl describe pod` (events at the bottom), `kubectl logs --previous` (the log of the instance that **died**, not of the one just starting), `kubectl get events`. For images without a shell: `kubectl debug -it <pod> --image=busybox --target=shop`.'],
      table: [['Status', 'Look at'], ['Pending', 'describe → events: requests, taints'], ['ImagePullBackOff', 'image name, pull secret'], ['CrashLoopBackOff', 'logs --previous, exit code'], ['Running 0/1', 'readiness path, port'], ['OOMKilled', 'memory budget']],
      c: ['tip', '`--previous` shows why it died.'], bad: ['node'], on: ['api'], note: 'get → describe → logs --previous → events', m: ['why not?', 'status, then events', 'deleting the pod'] },
    { tag: 'CONCEPT', n: 'Java view', h: 'What a Spring service needs for this world',
      p: ['Few things, but they have to be right. **Stateless**: no session in memory, no files on the local disk, since every request can go to another pod. **Configuration from outside**. **Health groups** for liveness and readiness. **Logs to the console**, as JSON if possible. An orderly **stop**. **Idempotent** jobs, because `@Scheduled` runs in all three pods at once.',
          'On your machine, `kind` or `minikube` run a cluster in Docker, `kubectl port-forward svc/shop 8080:80` brings a Service to localhost. What you should do without in the beginning: operators of your own, a service mesh and Spring Cloud Kubernetes. The application should run without knowing that Kubernetes exists; that also keeps the tests simple.'],
      c: ['key', 'The best Kubernetes integration is an application that does not know it.'], on: ['yaml', 'node'], note: 'kubectl port-forward svc/shop 8080:80', m: ['what do I change?', 'state, config, health, stop', '@Scheduled × 3'] },
    { tag: 'TRADE-OFF', n: 'Needed?', h: 'Do you need Kubernetes at all?',
      p: ['Kubernetes solves the problems of **many** services on **many** machines. For one service and a database a managed container service (Cloud Run, ECS with Fargate, Azure Container Apps) or even a single machine with Compose is cheaper, and there is less to learn, to update and to secure.',
          'Reasons for it: a dozen services or more, several teams, own requirements for network and operation, the same platform at several providers. Reasons against: nobody in the team wants to operate it. The cost is not the control plane for about 70 dollars a month, but the knowledge: updates three times a year, certificates, network, permissions. “Everybody does it” is not a reason that helps at night.'],
      table: [['Situation', 'Sensible start'], ['one service', 'VM or managed container service'], ['3–10 services', 'ECS/Fargate, Cloud Run, Container Apps'], ['many teams and services', 'managed Kubernetes'], ['own data centre', 'Kubernetes with a platform team']],
      c: ['key', 'Managed containers first; Kubernetes when there are many of them.'], on: ['yaml'], dim: ['api', 'ctl', 'node'], note: 'cost = knowledge + updates, not the control plane', m: ['do we need it?', 'many services, many teams', 'fashion'] },
    { tag: 'CASE', n: 'Case', h: 'Case: “The new pods get no traffic”',
      p: ['Before the sale a team scales the stock service from 3 to 12 pods. The three old ones stay at 95 % CPU, the nine new ones idle. The Service is right, all endpoints are there. A look at the caller explains it: the shop uses gRPC with one channel per instance. The channel was opened hours ago, and HTTP/2 sends all calls through this **one** connection.',
          'Kubernetes distributed correctly, namely the connection at the time it was opened. Three remedies: `maxConnectionAge` on the server (the connection is renewed every few minutes, a one-line change), a headless Service with `round_robin` in the client, or a proxy or mesh that distributes each call. They took the first the same evening and the second later. The same effect appears with HTTP connection pools and with database proxies.'],
      c: ['warn', 'Scaling helps only if the callers open new connections.'], bad: ['node'], on: ['svc'], o: { mem: { l: 'CPU', c: ['old 1–3: 95 %', 'new 4–12: 2 %'], hl: [0] } }, note: 'NettyServerBuilder.maxConnectionAge(5, MINUTES)', m: ['why idle?', 'one HTTP/2 connection', '“Service is broken”'] },
    { tag: 'RECAP', n: 'Map', h: 'The map: from YAML to the request',
      p: ['Going down: Deployment creates ReplicaSet, this creates Pods, the scheduler assigns nodes, the kubelet starts containers. Coming in: Gateway, HTTPRoute, Service, ready pods. In between are labels. If you can draw this from memory, you can place any error.',
          'In interviews “What happens after `kubectl apply`?” is the classic. Answer with the chain: the API server checks and stores; the deployment controller creates a ReplicaSet; that one creates pod objects without a node; the scheduler enters a node; the kubelet there pulls the image and starts; after a successful readiness probe the pod is entered in the EndpointSlice and gets traffic. Each step is a loop that only looks at its own difference.'],
      table: [['Object', 'In one sentence'], ['Pod', 'containers that live together, disposable'], ['ReplicaSet', 'keeps N pods'], ['Deployment', 'changes versions step by step'], ['Service', 'stable name for ready pods'], ['Gateway / HTTPRoute', 'way in from outside'], ['Namespace', 'names, rights, quotas']],
      c: ['key', 'apply → store → loop → schedule → start → ready → traffic.'], on: ['yaml', 'api', 'ctl', 'node', 'svc'], note: 'every arrow is a controller comparing two states', m: ['what after apply?', '7 steps', '“it starts the container”'] },
  ],
  code: { title: 'JAVA', name: 'ControlLoop.java', noviz: true, src: `import java.util.*;

public class ControlLoop {
    record Pod(String name, String version, String node) { }
    static class Cluster {
        int replicas; String version;                          // desired state
        final List<Pod> pods = new ArrayList<>();              // actual state
        final Set<String> nodes = new TreeSet<>(Set.of("n1", "n2", "n3"));
        int counter;

        // One round: compare and do ONE step. It never asks why there is a difference.
        boolean reconcile() {
            if (pods.removeIf(p -> !nodes.contains(p.node()))) return log("pods of the dead node are written off");
            List<Pod> old = pods.stream().filter(p -> !p.version().equals(version)).toList();
            long fresh = pods.size() - old.size();
            if (fresh < replicas && pods.size() <= replicas) return create();                // at most one extra pod
            if (!old.isEmpty() && pods.size() > replicas) return delete(old.get(0));
            if (old.isEmpty() && fresh > replicas) return delete(pods.get(pods.size() - 1));
            return false;                                                                      // nothing to do
        }
        boolean create() {
            // The scheduler: the node with the fewest pods.
            String node = nodes.stream().min(Comparator.comparingLong((String n) -> pods.stream().filter(p -> p.node().equals(n)).count()).thenComparing(n -> n)).orElseThrow();
            Pod p = new Pod("shop-" + ++counter, version, node);
            pods.add(p);
            return log("create " + p.name() + " " + p.version() + " on " + node);
        }
        boolean delete(Pod p) { pods.remove(p); return log("delete " + p.name() + " " + p.version()); }
        boolean log(String s) { System.out.println("    " + s); return true; }
        void settle(String title) {
            System.out.println(title);
            while (reconcile()) { }
            System.out.println("  = " + pods.stream().map(p -> p.name() + "@" + p.node()).toList());
        }
    }

    public static void main(String[] args) {
        Cluster c = new Cluster();
        c.replicas = 3; c.version = "v1";
        c.settle("apply: 3 x v1");
        c.nodes.remove("n2");
        c.settle("node n2 dies");
        c.version = "v2";
        c.settle("apply: image v2");
        c.replicas = 1;
        c.settle("apply: replicas 1");

        System.out.println("service selector app=shop");
        Map<String, Map<String, String>> labels = new TreeMap<>(Map.of(
                "pod-a", Map.of("app", "shop", "ready", "true"), "pod-b", Map.of("app", "shop", "ready", "false"), "pod-c", Map.of("app", "shopp", "ready", "true")));
        labels.forEach((name, l) -> System.out.println("  " + name + " " + (!"shop".equals(l.get("app")) ? "no match (typing error, no message)"
                : l.get("ready").equals("true") ? "gets traffic" : "matches, but not ready")));
    }
}`, out: `apply: 3 x v1
    create shop-1 v1 on n1
    create shop-2 v1 on n2
    create shop-3 v1 on n3
  = [shop-1@n1, shop-2@n2, shop-3@n3]
node n2 dies
    pods of the dead node are written off
    create shop-4 v1 on n1
  = [shop-1@n1, shop-3@n3, shop-4@n1]
apply: image v2
    create shop-5 v2 on n3
    delete shop-1 v1
    create shop-6 v2 on n1
    delete shop-3 v1
    create shop-7 v2 on n3
    delete shop-4 v1
  = [shop-5@n3, shop-6@n1, shop-7@n3]
apply: replicas 1
    delete shop-7 v2
    delete shop-6 v2
  = [shop-5@n3]
service selector app=shop
  pod-a gets traffic
  pod-b matches, but not ready
  pod-c no match (typing error, no message)`, note: 'Creating, repairing after a node failure, a rolling update and scaling down are the same loop. Below, a Service finds its pods by label and readiness.' },
  codes: [
    { title: 'YAML', name: 'shop.yaml', src: `apiVersion: apps/v1
kind: Deployment
metadata: { name: shop, labels: { app: shop } }
spec:
  replicas: 3
  selector: { matchLabels: { app: shop } }        # must match the labels below
  template:
    metadata: { labels: { app: shop } }
    spec:
      containers:
        - name: shop
          image: reg.example.com/shop:git-3f9c1ab
          ports: [ { name: http, containerPort: 8080 } ]
          resources: { requests: { cpu: 500m, memory: 1Gi }, limits: { memory: 1Gi } }
          readinessProbe: { httpGet: { path: /actuator/health/readiness, port: http } }
---
apiVersion: v1
kind: Service
metadata: { name: shop }
spec:
  selector: { app: shop }
  ports: [ { port: 80, targetPort: http } ]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: shop }
spec:
  parentRefs: [ { name: public, namespace: infra } ]   # the platform team's Gateway
  hostnames: [ shop.example.com ]
  rules:
    - matches: [ { path: { type: PathPrefix, value: /api } } ]
      backendRefs: [ { name: shop, port: 80 } ]`, note: 'The three objects of a normal service. The Gateway must allow routes from your namespace.' },
    { title: 'SHELL', name: 'debug.sh', src: `kubectl apply -f shop.yaml
kubectl rollout status deploy/shop
kubectl get pods -l app=shop -o wide
kubectl describe pod shop-6d9f-x2x            # events at the very bottom
kubectl logs shop-6d9f-x2x --previous         # the instance that died
kubectl get endpointslices -l kubernetes.io/service-name=shop
kubectl port-forward svc/shop 8080:80         # then http://localhost:8080
kubectl debug -it shop-6d9f-x2x --image=busybox --target=shop
kubectl rollout undo deploy/shop`, note: 'The commands for everyday work, in the order in which you need them when something is wrong.' },
  ],
  quiz: [
    ['What triggers a rolling update?', ['A change of the pod template', 'A change of the replica number', 'A new ConfigMap content', 'A deleted pod'], 0, 'Only then does the deployment create a new ReplicaSet.'],
    ['A Service has no endpoints. Most likely cause?', ['etcd is full', 'The image is too large', 'The selector matches no ready pod', 'The namespace has no quota'], 2, 'Labels do not match, or readiness fails.'],
    ['Why do new gRPC pods get no traffic?', ['gRPC is not supported', 'The clients keep their old connection', 'The Service must be restarted', 'DNS is off'], 1, 'Distribution happens per connection.'],
  ],
  cheat: ['Desired state in etcd; controllers reduce the difference', 'Deployment → ReplicaSet → Pod → node → container', 'Template changed = rollout; ConfigMap changed = nothing', 'Service = name + ready pods with matching labels', 'Outside: Gateway → HTTPRoute → Service', 'Namespace: names, rights, quotas; no network wall', 'get → describe → logs --previous → events', 'Balancing per connection: watch gRPC and keep-alive'],
}),
'kubernetes-config': lesson({
  min: 25,
  learn: ['Bring ConfigMaps and Secrets into a Spring application', 'Choose between environment variables and mounted files', 'Say what a Secret protects and what it does not', 'Make a configuration change restart the pods', 'Use volumes and StatefulSets for data', 'Run Jobs, CronJobs and DaemonSets correctly'],
  met: ['Question', 'Object', 'Trap'],
  boxes: [['cm', 'ConfigMap', 'doc', 'plain settings'], ['sec', 'Secret', 'key', 'base64, not encrypted'], ['pod', 'Pod', 'server', 'env or files'], ['vol', 'Volume', 'db', 'outlives the pod'], ['job', 'Job / CronJob', 'clock', 'runs to the end']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One image, three environments, and a password',
      p: ['The image is the same everywhere, but the database address differs in test and production, and the password must not be in Git. Besides the shop there is a nightly export that runs once and ends, and somebody asks whether the database could run in the cluster as well.',
          'So this lesson is about everything around the web service: settings (**ConfigMap**), confidential settings (**Secret**), data that survives a pod (**volumes**, **StatefulSet**), and work that ends (**Job**, **CronJob**). For each there is a simple standard way in Spring Boot, and for each a trap that shows only in operation.'],
      c: ['key', 'The image contains the program; everything that differs comes from outside.'], on: ['pod'], note: 'same digest + other ConfigMap = other environment', m: ['what differs?', 'configuration', 'an image per stage'] },
    { tag: 'CONCEPT', n: 'ConfigMap', h: 'A ConfigMap is a small map of texts',
      p: ['A **ConfigMap** holds pairs of names and texts, together at most 1 MiB. A value can be short (`LOG_LEVEL: info`) or a whole file (`application.yaml: |` …). It lives in a namespace, and only pods of this namespace can use it. It knows no types and no checks: `"true"` is a text, and a typing error is noticed only by the application.',
          'That is why in Spring you bind the values to a class with `@ConfigurationProperties` and `@Validated`: a missing or wrong value then ends the start with a clear message, the rollout stops, and the old pods go on working. A late failure at the first request would be much worse.'],
      c: ['tip', 'Validate configuration at start: a failed rollout is harmless.'], on: ['cm', 'pod'], f: [['cm', 'pod', 'good', 'env / file']], note: 'kubectl create configmap shop --from-file=application.yaml', m: ['where do settings live?', 'ConfigMap', 'no type check'] },
    { tag: 'CONCEPT', n: 'Env or file', h: 'As variables or as files: two ways into the pod',
      p: ['**Environment variables** (`env`, `envFrom`): simple, and Boot translates names, `SHOP_MAX_ITEMS` becomes `shop.max-items`. They are fixed at the start of the process and visible in `kubectl describe` and to every child process. **Files** through a volume: Boot reads a mounted `application.yaml` if you give `spring.config.additional-location`, or a directory with one file per value through `spring.config.import=configtree:/etc/config/`.',
          'Mounted files are updated by the kubelet after about a minute; variables never. This does not apply to a mount with `subPath`: such a file remains old for ever. Rule: a few simple values as variables, whole configuration files and secrets as files.'],
      table: [['', 'Variable', 'File'], ['update without restart', 'no', 'yes, after about 1 min (not with subPath)'], ['visible in describe', 'value of env: yes', 'no'], ['good for', 'single values', 'yaml files, secrets, certificates']],
      c: ['key', 'Variables are fixed at start; files are renewed, but somebody must read them again.'], on: ['cm', 'pod'], o: { mem: { l: 'INTO THE POD', c: ['SHOP_MAX_ITEMS=50', '/etc/config/shop.max-items'], hl: [0, 1] } }, note: 'spring.config.import=configtree:/etc/config/', m: ['variable or file?', 'secrets as files', 'subPath'] },
    { tag: 'THEORY', n: 'Order', h: 'Who wins? The order in Spring Boot',
      p: ['If the same property is set several times, Boot has a fixed order. From strong to weak, shortened: command line, Java system properties, **environment variables**, configuration files outside the jar, configuration files inside the jar. So the defaults are in the jar, and the cluster overrides them without a new image.',
          'The code tab shows it with a real Boot application: a value in the program’s defaults, one from a mounted directory, one from a variable. In a dispute `/actuator/env/shop.max-items` tells you which source won (protect this end point). A popular error: a leftover `SPRING_DATASOURCE_URL` in the deployment silently beats the beautiful new ConfigMap file.'],
      c: ['warn', 'An environment variable beats every configuration file.'], on: ['pod', 'cm'], o: { mem: { l: 'STRONG → WEAK', c: ['--args', '-D', 'ENV', 'file outside', 'file in the jar'], hl: [2] } }, note: 'args > system properties > env > external files > jar', m: ['which value applies?', 'the order', 'a forgotten variable'] },
    { tag: 'PROBLEM', n: 'No restart', h: 'Changed ConfigMap, and nothing happens',
      p: ['You change the ConfigMap, `apply` says `configured`, and the pods go on with the old values. That is correct: the pod template has not changed, so there is no rollout. Worse: the next pod that happens to restart gets the **new** values. Now two configurations run side by side, and nobody made a release.',
          'The solution is a name with a hash. Kustomize’s `configMapGenerator` creates `shop-7f2k9`, and with new content a new name, therefore a new template and a normal rollout with the possibility to go back. With Helm the same effect comes from an annotation `checksum/config` with the hash of the file. In addition `immutable: true` protects against changes by hand and relieves the API server.'],
      c: ['key', 'Hash in the name or annotation: then configuration is a release.'], bad: ['pod'], on: ['cm'], o: { mem: { l: 'CONFIG CHANGED', c: ['pod a: old', 'pod b: old', 'pod c (restarted): NEW'], hl: [2] } }, note: 'checksum/config: {{ include … | sha256sum }}', m: ['why the old value?', 'template unchanged', 'mixed configuration'] },
    { tag: 'CONCEPT', n: 'Secret', h: 'A Secret is base64, and base64 is not encryption',
      p: ['A **Secret** looks like a ConfigMap with values in base64. This is only a way of writing for binary data: `echo cGFzcw== | base64 -d`, and everybody can read it. So a Secret manifest does **not** belong in Git. What the object gives you: its own permissions, no output in `describe`, a mount in memory (tmpfs) instead of on disk.',
          'In etcd it is stored unencrypted unless the cluster is configured with encryption at rest (managed clusters often offer this with a KMS key). And whoever may create pods in the namespace can mount any Secret there and read it. So limit who gets `get secrets`, and `create pods` in production.'],
      c: ['warn', 'base64 hides from tired eyes, not from attackers.'], bad: ['sec'], on: ['pod'], note: 'echo cGFzcw== | base64 -d   →   pass', m: ['protected?', 'by permissions only', 'base64 in Git'] },
    { tag: 'SOLUTION', n: 'Secret store', h: 'Where the passwords really belong',
      p: ['The truth lies in a **secret store**: Vault, AWS Secrets Manager, Azure Key Vault. The **External Secrets Operator** reads it and creates ordinary Kubernetes Secrets; in Git there is only a reference (“take `prod/shop/db`”). Alternatively the CSI driver mounts the value directly without a Secret object. If you want everything in Git, use encrypted files: Sealed Secrets or SOPS.',
          'The best secret is none. With **workload identity** a pod gets a short-lived token for its service account, which the cloud accepts: no access key in the cluster. Databases increasingly support this too. Where a password remains, plan its change: read the file again, two valid passwords during the change, and connection pools that renew their connections.'],
      table: [['Way', 'In Git'], ['External Secrets Operator', 'reference to the store'], ['CSI driver', 'reference to the store'], ['Sealed Secrets, SOPS', 'encrypted value'], ['workload identity', 'nothing: no secret exists']],
      c: ['key', 'Reference in Git, value in the store, identity instead of a key.'], on: ['sec', 'pod'], f: [['sec', 'pod', 'good', 'tmpfs file']], note: 'ExternalSecret → Secret → /etc/secrets/db/password', m: ['where is the password?', 'secret store', 'in values.yaml'] },
    { tag: 'CONCEPT', n: 'Volumes', h: 'Volumes: from scratch paper to a real disk',
      p: ['The file system of a container disappears with it. **emptyDir** lives as long as the pod and is good for `/tmp` or for exchange with a sidecar. A **PersistentVolumeClaim** (PVC) asks for real storage: “10 GiB, writable by one node”. A StorageClass creates the matching disk automatically, and it survives the pod.',
          'The access mode decides about your architecture. `ReadWriteOnce` means one **node**: a deployment with three replicas on different nodes cannot share such a disk; two pods stay in `ContainerCreating`. `ReadWriteMany` needs a network file system, which is slow and has peculiar locks. For uploads use object storage instead: then the service stays stateless.'],
      table: [['Volume', 'Lives as long as'], ['emptyDir', 'the pod'], ['configMap, secret', 'the object, renewed'], ['PVC ReadWriteOnce', 'you want, one node at a time'], ['PVC ReadWriteMany', 'you want, many nodes, slow']],
      c: ['warn', 'Deployment with 3 replicas + ReadWriteOnce = 2 stuck pods.'], on: ['vol', 'pod'], f: [['pod', 'vol', 'good', 'mount']], note: 'accessModes: [ReadWriteOnce]   ·   storage: 10Gi', m: ['survives a restart?', 'PVC', 'files in the container'], hub: [['docker', 'volumes']] },
    { tag: 'CONCEPT', n: 'StatefulSet', h: 'StatefulSet: pods with a name and their own disk',
      p: ['The pods of a deployment are interchangeable. A database or a Kafka broker is not: each instance has its own data and must be found again by the others. A **StatefulSet** gives fixed names (`db-0`, `db-1`), a fixed DNS name for each through a headless Service, and a PVC of its own that is attached again after a restart. Start in order 0, 1, 2; updates in reverse.',
          'What it does **not** do: replication, backups, choosing a new leader. For that you need an **operator** (CloudNativePG, Strimzi) that knows the software. Without such knowledge in the team a managed database is the better choice. Two more surprises: PVCs remain after deletion of the StatefulSet, and a pod on a node that no longer answers is deliberately not replaced at once, since otherwise two could write.'],
      c: ['key', 'StatefulSet = identity + disk. Database knowledge comes from an operator.'], on: ['vol', 'pod'], o: { mem: { l: 'STATEFULSET', c: ['db-0 ↔ disk-0', 'db-1 ↔ disk-1', 'db-2 ↔ disk-2'], hl: [0] } }, note: 'db-0.db.prod.svc.cluster.local', m: ['database here?', 'operator or managed', 'Deployment + PVC'] },
    { tag: 'CONCEPT', n: 'Job', h: 'A Job runs until it succeeds, perhaps twice',
      p: ['A **Job** starts pods until the desired number has ended with exit code 0. `backoffLimit` limits the attempts, `activeDeadlineSeconds` the total time, `ttlSecondsAfterFinished` cleans up. Good for migrations, imports, exports. In Spring Boot: an application without a web server that ends, with `SpringApplication.exit(...)` for the right exit code.',
          'If your program catches an exception, writes it to the log and ends with 0, the job counts as **successful**, and nobody notices that the export is missing. And: a node can fail when the work is done but the success has not been reported. Then the job runs a second time. So the same rule applies as for messages: at least once, therefore idempotent.'],
      c: ['warn', 'Exception logged, exit code 0 = “successful” failure.'], on: ['job'], note: 'restartPolicy: Never · backoffLimit: 3 · activeDeadlineSeconds: 1800', m: ['when finished?', 'exit code 0', 'swallowed exception'] },
    { tag: 'CONCEPT', n: 'CronJob', h: 'A CronJob: time zone, overlap, missed runs',
      p: ['A **CronJob** creates a Job according to a schedule with **five** fields (Spring has six, with seconds in front). Three settings decide about calm nights. `timeZone: Europe/Berlin`, otherwise the time zone of the controller applies, usually UTC. `concurrencyPolicy`: `Allow` (default) starts a second run although the first is still working; `Forbid` skips; `Replace` cancels the old one.',
          'And `startingDeadlineSeconds`: how late may a missed run still start? The second code tab plays the three policies through with a job that takes longer than its interval. Compared with `@Scheduled` in the service: the CronJob runs once rather than per replica, has its own resources and a visible history, but it needs a start of the JVM. Every five seconds is a matter for the application, every night one for the CronJob.'],
      table: [['Policy', 'Job takes 25 min, every 10 min'], ['Allow', 'three at the same time'], ['Forbid', 'the next free time'], ['Replace', 'never finishes']],
      c: ['tip', 'Default for data jobs: timeZone + Forbid + deadline.'], on: ['job'], o: { mem: { l: 'EVERY 10, TAKES 25', c: ['Allow: 3 parallel', 'Forbid: 0, 30, 60', 'Replace: never done'], hl: [1] } }, note: 'schedule: "30 2 * * *"   timeZone: Europe/Berlin', m: ['when and how often?', 'Forbid + timeZone', 'Allow by default'] },
    { tag: 'CONCEPT', n: 'DaemonSet', h: 'DaemonSet: one pod per node',
      p: ['A **DaemonSet** starts one pod on every node (or on every node with a certain label) and also on new ones that join later. It is the tool of the platform: collecting logs, metrics of the machine, network, storage drivers. As an application developer you rarely write one, but you benefit from it: your service writes to the console, and an agent on the node takes it from there.',
          'It matters for planning, though: every DaemonSet costs resources on **each** node. Five agents with 200 MB each are 1 GB, before your first pod is running. With many small nodes this is a considerable share. So few larger nodes are often cheaper than many small ones, as long as the failure of one of them remains bearable.'],
      c: ['key', 'Deployment: N in total. DaemonSet: one per node.'], on: ['pod'], note: 'kubectl get daemonsets -A', m: ['one per node?', 'DaemonSet', 'agents cost memory'] },
    { tag: 'CASE', n: 'Case', h: 'Case: the invoice run that was sent twice',
      p: ['An invoice job runs every night at 2:00, normally for twenty minutes. At the end of the quarter there are ten times as many invoices, and it takes 26 hours. `concurrencyPolicy` was not set, so `Allow`: the next night a second job starts, reads the same “open” invoices and sends them again. 4,100 customers get two invoices.',
          'The repair has three layers. `concurrencyPolicy: Forbid` prevents the overlap. Each invoice gets the state `sending` with a conditional update (`UPDATE … WHERE state = ’open’`), so that only one process gets it, even if two are running. The mail service gets the invoice number as idempotency key. And an alert: “no successful run for 26 hours”. The first alone would have been enough that night; the other two also help when somebody starts the job by hand.'],
      c: ['warn', 'Overlap is a matter of time: every job gets slower one day.'], bad: ['job'], on: ['vol'], o: { mem: { l: 'QUARTER END', c: ['job Mon: 26 h', 'job Tue: starts too', '4,100 × 2'], hl: [1] } }, note: 'Forbid + conditional UPDATE + idempotency key', m: ['why twice?', 'Allow', 'it was always fast'] },
    { tag: 'RECAP', n: 'Which one?', h: 'Which object for which task?',
      p: ['The table is worth learning by heart, since the question “Deployment, StatefulSet or DaemonSet?” appears in almost every interview. The core of the answer is always: are the instances interchangeable, do they have their own data, is it about each node, or does the work end?',
          'For configuration remember three sentences. What differs between environments does not belong in the image. A change of configuration is a release, therefore a hash. And a Secret is protected by permissions and the store behind it, never by base64. With these three you avoid most of the incidents in this area.'],
      table: [['Task', 'Object'], ['web service', 'Deployment'], ['database, broker', 'StatefulSet with an operator, or managed'], ['agent per node', 'DaemonSet'], ['migration, import', 'Job'], ['every night', 'CronJob with Forbid'], ['setting', 'ConfigMap with a hash'], ['password', 'secret store → Secret as a file'], ['uploads', 'object storage, not a volume']],
      c: ['key', 'Interchangeable? Own data? Per node? Does it end?'], on: ['cm', 'sec', 'pod', 'vol', 'job'], note: 'Deployment · StatefulSet · DaemonSet · Job · CronJob', m: ['which one?', '4 questions', 'everything as a Deployment'] },
  ],
  code: { title: 'JAVA', name: 'ConfigSources.java', lib: 'Spring Boot 4.2', src: `import java.nio.file.*;
import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.*;

public class ConfigSources {
    @ConfigurationProperties("shop")
    record Shop(int maxItems, String dbPassword, String greeting) { }

    @Configuration
    @EnableConfigurationProperties(Shop.class)
    static class App { }

    public static void main(String[] args) throws Exception {
        // What Kubernetes mounts: one file per key, the content is the value.
        Path dir = Files.createTempDirectory("config");
        Files.writeString(dir.resolve("shop.max-items"), "50");
        Files.writeString(dir.resolve("shop.db-password"), "s3cret\\n");          // a line break at the end, as from an editor
        Files.writeString(dir.resolve("shop.greeting"), "from the ConfigMap");

        SpringApplication app = new SpringApplication(App.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setDefaultProperties(Map.of("shop.max-items", "10", "shop.greeting", "default in the program",
                "spring.config.import", "configtree:" + dir.toString().replace('\\\\', '/') + "/"));
        // The environment variable SHOP_GREETING of the pod, imitated under the name Boot uses for it.
        app.addInitializers(ctx -> ctx.getEnvironment().getPropertySources().addFirst(
                new SystemEnvironmentPropertySource("test-systemEnvironment", Map.of("SHOP_GREETING", "from the variable"))));
        try (var ctx = app.run()) {
            Shop shop = ctx.getBean(Shop.class);
            System.out.println("max items: " + shop.maxItems() + "   (default 10, mounted file 50)");
            System.out.println("greeting:  " + shop.greeting());
            System.out.println("password:  " + shop.dbPassword().length() + " characters, line break removed: " + !shop.dbPassword().endsWith("\\n"));
        }
        try (var files = Files.walk(dir)) { for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p); }
    }
}`, out: `max items: 50   (default 10, mounted file 50)
greeting:  from the variable
password:  6 characters, line break removed: true`, note: 'A real Boot context reads a directory as Kubernetes mounts it (`configtree:`), and a variable with relaxed name wins over the file. Boot removes the trailing line break of a file by itself.' },
  codes: [
    { title: 'JAVA', name: 'Cron.java', src: `import java.nio.charset.StandardCharsets;
import java.util.*;

public class Cron {
    // One job every 'interval' minutes that runs 'duration' minutes; the first one at minute 0.
    static void play(String policy, int interval, int duration, int until) {
        List<int[]> running = new ArrayList<>();                 // {start, end}
        List<Integer> starts = new ArrayList<>(), skipped = new ArrayList<>();
        int finished = 0, cancelled = 0, max = 0;
        for (int t = 0; t <= until; t += interval) {
            for (Iterator<int[]> it = running.iterator(); it.hasNext(); ) if (it.next()[1] <= t) { it.remove(); finished++; }
            if (!running.isEmpty() && policy.equals("Forbid")) { skipped.add(t); continue; }
            if (policy.equals("Replace")) { cancelled += running.size(); running.clear(); }
            running.add(new int[]{t, t + duration});
            starts.add(t);
            max = Math.max(max, running.size());
        }
        System.out.println("  " + policy + ": starts " + starts + (skipped.isEmpty() ? "" : ", skipped " + skipped)
                + ", at most " + max + " at once, finished " + finished + ", cancelled " + cancelled);
    }

    public static void main(String[] args) {
        System.out.println("every 10 minutes, takes 25");
        for (String p : List.of("Allow", "Forbid", "Replace")) play(p, 10, 25, 60);

        System.out.println("a Secret is only written differently");
        String yaml = Base64.getEncoder().encodeToString("s3cret".getBytes(StandardCharsets.UTF_8));
        System.out.println("  in the manifest: " + yaml);
        System.out.println("  for everybody:   " + new String(Base64.getDecoder().decode(yaml), StandardCharsets.UTF_8));

        System.out.println("hash in the name");
        for (String content : List.of("limit=10", "limit=10", "limit=20"))
            System.out.println("  " + content + " -> shop-" + Integer.toHexString(content.hashCode()));
    }
}`, out: `every 10 minutes, takes 25
  Allow: starts [0, 10, 20, 30, 40, 50, 60], at most 3 at once, finished 4, cancelled 0
  Forbid: starts [0, 30, 60], skipped [10, 20, 40, 50], at most 1 at once, finished 2, cancelled 0
  Replace: starts [0, 10, 20, 30, 40, 50, 60], at most 1 at once, finished 0, cancelled 6
a Secret is only written differently
  in the manifest: czNjcmV0
  for everybody:   s3cret
hash in the name
  limit=10 -> shop-456ac181
  limit=10 -> shop-456ac181
  limit=20 -> shop-456ac1a0`, note: 'The three concurrency policies with a job that is slower than its interval, base64 as what it is, and a name that changes with the content.' },
    { title: 'YAML', name: 'config.yaml', src: `apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata: { name: shop-db }
spec:
  refreshInterval: 1h
  secretStoreRef: { name: vault, kind: ClusterSecretStore }
  target: { name: shop-db }                          # this Secret is created
  data:
    - { secretKey: shop.db-password, remoteRef: { key: prod/shop/db, property: password } }
---
# part of the Deployment
spec:
  template:
    spec:
      containers:
        - name: shop
          env:
            - { name: SPRING_CONFIG_IMPORT, value: "configtree:/etc/config/,configtree:/etc/secrets/" }
          volumeMounts:
            - { name: config, mountPath: /etc/config, readOnly: true }
            - { name: secrets, mountPath: /etc/secrets, readOnly: true }
      volumes:
        - { name: config, configMap: { name: shop-7f2k9 } }      # name with a hash, from Kustomize
        - { name: secrets, secret: { secretName: shop-db } }
---
apiVersion: batch/v1
kind: CronJob
metadata: { name: invoices }
spec:
  schedule: "30 2 * * *"
  timeZone: Europe/Berlin
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600
  jobTemplate:
    spec:
      backoffLimit: 3
      activeDeadlineSeconds: 14400
      ttlSecondsAfterFinished: 86400
      template:
        spec:
          restartPolicy: Never
          containers: [ { name: invoices, image: "reg.example.com/invoices:git-91ab3c" } ]`, note: 'Git holds only the reference to the password. Configuration and secrets arrive as files; the CronJob has a time zone, no overlap, and limits.' },
  ],
  quiz: [
    ['You change a ConfigMap that is used as environment variables. What do running pods see?', ['The new values at once', 'The new values after a minute', 'The old values until they restart', 'An error'], 2, 'Variables are fixed at the start of the process.'],
    ['What does base64 in a Secret protect against?', ['Nothing, it is only a notation', 'Attackers in the cluster', 'Administrators', 'Reading in etcd'], 0, 'Protection comes from permissions and encryption at rest.'],
    ['Which object suits a Kafka broker?', ['Deployment', 'StatefulSet, preferably through an operator', 'CronJob', 'DaemonSet'], 1, 'Each broker has its own identity and its own disk.'],
  ],
  cheat: ['Variables: fixed at start; files: renewed (not with subPath)', 'Boot order: args > -D > env > files outside > jar', 'spring.config.import=configtree:/etc/config/', 'Config change = release: hash in name or annotation', 'Secret = base64 + permissions; value belongs in a store', 'ReadWriteOnce = one node; uploads → object storage', 'Job: exit code 0 = success; at least once → idempotent', 'CronJob: timeZone, Forbid, startingDeadlineSeconds'],
}),
'probes-scaling': lesson({
  min: 25,
  learn: ['Configure startup, readiness and liveness with Actuator', 'Calculate how long a probe takes to react', 'Set requests from measurements', 'Work out what the HPA will do', 'Choose a metric that really means load', 'Know when HPA, VPA, KEDA or more nodes help'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['kl', 'kubelet', 'eye', 'asks the probes'], ['pod', 'Pod', 'server', 'Actuator health'], ['svc', 'Service', 'route', 'only ready pods'], ['hpa', 'HPA', 'chart', 'number of pods'], ['node', 'Nodes', 'chip', 'room for requests']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Monday, 9:00: five times the load, and pods that need 40 seconds',
      p: ['At nine the customers arrive. The autoscaler sees the CPU rise and orders more pods. These need 40 seconds until Spring is ready, but Kubernetes sends them traffic after two: errors. Others are killed while starting, because a health check is impatient. After five minutes everything is calm, and at ten it starts again in the other direction.',
          'Two mechanisms work together here: **probes** decide whether a pod gets traffic or is restarted, and the **autoscaler** decides how many there are. Both are simple formulas with few numbers. Anyone who can calculate them can predict what will happen on Monday, instead of finding out.'],
      c: ['key', 'Probes and autoscaling are arithmetic: you can calculate them in advance.'], on: ['pod'], bad: ['svc'], note: 'ready in 40 s   ·   traffic after 2 s   =   errors', m: ['what happens at 9:00?', 'calculate', 'hope'] },
    { tag: 'CONCEPT', n: 'Three probes', h: 'Startup, readiness, liveness: three different consequences',
      p: ['The **kubelet** on the node asks regularly. The **startup probe** runs first; until it succeeds the other two are paused. If it fails too often, the container is restarted. The **readiness probe** decides whether the pod is in the endpoint list of the Service; it keeps running for the whole life. The **liveness probe** restarts the container if it fails repeatedly.',
          'Without probes Kubernetes considers a container ready as soon as the process has started, which for Java is long before the first request can be answered. So readiness is **mandatory**. Liveness is optional: only useful if your program can get stuck in a way that a restart cures. A crash is noticed without a probe.'],
      table: [['Probe', 'When', 'Failure means'], ['startup', 'until the first success', 'restart'], ['readiness', 'always', 'no traffic'], ['liveness', 'after startup', 'restart']],
      c: ['key', 'Readiness is mandatory, startup makes sense for Java, liveness only with care.'], on: ['kl', 'pod', 'svc'], f: [['kl', 'pod', 'good', 'GET /readiness']], note: 'startup ✓ → readiness + liveness begin', m: ['which consequence?', 'traffic or restart', 'no probe at all'] },
    { tag: 'CONCEPT', n: 'Actuator', h: 'What Spring Boot reports at the two addresses',
      p: ['Boot recognises Kubernetes and switches on two health groups: `/actuator/health/liveness` and `/actuator/health/readiness`. Behind them are states of the application itself: `LivenessState` CORRECT or BROKEN, `ReadinessState` ACCEPTING_TRAFFIC or REFUSING_TRAFFIC. Readiness becomes positive after all `ApplicationRunner`s have finished, so a runner that warms a cache delays traffic: often exactly right.',
          'Your own code can change the state with an event: `AvailabilityChangeEvent.publish(ctx, ReadinessState.REFUSING_TRAFFIC)`. If Actuator runs on a separate management port, the probes check another server than your customers use: an overloaded main port then remains undiscovered. `management.endpoint.health.probes.add-additional-paths=true` offers `/livez` and `/readyz` on the main port.'],
      c: ['tip', 'Warm caches in an ApplicationRunner: readiness waits for it.'], on: ['pod'], o: { mem: { l: 'STATES', c: ['LivenessState.CORRECT', 'ReadinessState.ACCEPTING_TRAFFIC'], hl: [1] } }, note: 'AvailabilityChangeEvent.publish(context, ReadinessState.REFUSING_TRAFFIC)', m: ['who answers?', 'health groups', 'separate port'], v: 'Boot 2.3+' },
    { tag: 'THEORY', n: 'Reaction time', h: 'How long until the platform notices? A multiplication',
      p: ['`periodSeconds: 10`, `failureThreshold: 3`, `timeoutSeconds: 1`: a dead pod is noticed after 20 to 30 seconds, since three questions in a row must fail. For so long it still gets traffic. For readiness choose shorter periods, 5 seconds and 2 failures for example; for liveness longer ones, because the consequence is harder.',
          'The most dangerous default is `timeoutSeconds: 1`. During a long GC pause or with CPU throttling, a healthy service does not answer within one second. If load is high, this affects **all** pods at the same time, liveness restarts them, and the rest gets even more load. For liveness 3 to 5 seconds and several failures are sensible. The startup probe needs `period × threshold` to be larger than the slowest start.'],
      table: [['Setting', 'Result'], ['startup 5 s × 30', 'up to 150 s to start'], ['readiness 5 s × 2', 'out after 5–10 s'], ['liveness 10 s × 6', 'restart after about 1 min']],
      c: ['warn', 'timeoutSeconds: 1 + long GC pause = restart of a healthy pod.'], on: ['kl'], bad: ['pod'], note: 'reaction ≈ periodSeconds × failureThreshold', m: ['when does it act?', 'period × failures', '1 s timeout'] },
    { tag: 'PROBLEM', n: 'Dependencies', h: 'Should readiness check the database?',
      p: ['By default Boot’s readiness contains only the own state. You can add the database: `management.endpoint.health.group.readiness.include=readinessState,db`. If the database fails, **all** pods become unready at once; the Service has no targets left, and users see a naked error from the entrance instead of your message. Also, functions that do not need the database are gone as well.',
          'It makes sense only for a dependency that concerns **this one** pod: a local sidecar, its own disk, a consumer partition. For everything shared: be ready, answer quickly with 503 or a substitute, and use a circuit breaker. In liveness a dependency is always wrong; the lesson Production Readiness shows the restart storm that follows.'],
      c: ['warn', 'Shared dependency in readiness: one error takes everything offline.'], bad: ['svc'], on: ['pod'], o: { mem: { l: 'DB AWAY', c: ['pod 1 unready', 'pod 2 unready', 'pod 3 unready', '→ 0 endpoints'], hl: [3] } }, note: 'group.readiness.include=readinessState   # and nothing shared', m: ['DB in readiness?', 'usually no', '0 endpoints'] },
    { tag: 'CONCEPT', n: 'Requests', h: 'Requests are the unit in which everything else counts',
      p: ['A **request** is a reservation: the scheduler places a pod only on a node where enough unreserved resources remain, regardless of what is really used. If the requests are too large, nodes stand half empty and pods are `Pending`. If they are too small, too many share a node, and at the peak everyone gets less.',
          'Requests also decide who goes first when memory runs short: pods whose usage is above their request are evicted first. And they are the **basis of the autoscaler**: 70 % means 70 % of the request, not of the limit. Take the value from measurements: CPU request about what one pod needs under normal load at its target utilisation, memory request = limit. Measure again after big changes.'],
      c: ['key', 'A wrong request falsifies scheduling and scaling at the same time.'], on: ['node', 'pod'], o: { mem: { l: 'NODE 4 CPU', c: ['pod 1.5', 'pod 1.5', 'free 1.0', 'pod 1.5 Pending'], hl: [3] } }, note: 'kubectl top pod   ·   kubectl describe node', m: ['how much to reserve?', 'measured', 'copied from the neighbour'] },
    { tag: 'CONCEPT', n: 'HPA', h: 'The HPA in one line: a rule of three',
      p: ['The **HorizontalPodAutoscaler** calculates every 15 seconds: `desired = ceil(current × measured / target)`. With 4 pods at 90 % and a target of 60 % these are ceil(4 × 1.5) = 6. If the deviation is below 10 %, nothing happens. With several metrics, the largest result counts. The metric is the average over the pods; those not ready yet are treated cautiously.',
          'Going down it waits: the default is five minutes (`stabilizationWindowSeconds: 300`), in which the highest recommendation counts, so a short dip does not remove pods that are needed a moment later. Going up is immediate, at most doubling or 4 pods per 15 seconds. The code tab plays a Monday morning. Remove `replicas` from the deployment’s YAML, otherwise every `apply` sets the number back.'],
      c: ['key', 'ceil(current × measured / target), up at once, down after 5 minutes.'], on: ['hpa', 'pod'], f: [['hpa', 'pod', 'good', '4 → 6']], o: { mem: { l: 'TARGET 60 %', c: ['4 pods at 90 %', '4 × 90 / 60 = 6'], hl: [1] } }, note: 'minReplicas: 3 · maxReplicas: 20 · averageUtilization: 60', m: ['how many pods?', 'rule of three', 'replicas in the YAML'] },
    { tag: 'THEORY', n: 'Delay', h: 'Autoscaling is always too late, so plan reserves',
      p: ['Add up the chain: metric collected (15 s) + HPA round (15 s) + scheduling and pulling the image (5 to 60 s) + JVM and Spring start (10 to 40 s) + warm-up of the JIT. That is **one to two minutes**, and if a new node has to come, two to four more. During this time the existing pods must carry the additional load.',
          'So the target value is a statement about reserves: 60 % leaves room for a growth of two thirds, 90 % leaves none. With predictable peaks scale beforehand, by a schedule. And shorten the chain: small images, AOT cache, readiness only after warm-up. A target of 80 % saves machines and costs you Monday morning.'],
      table: [['Part', 'Seconds'], ['metric + HPA', '15–30'], ['image', '5–60'], ['start + readiness', '10–40'], ['JIT warm-up', '30–60'], ['new node, if needed', '60–180']],
      c: ['warn', 'Target 90 % = no reserve for the two minutes until help arrives.'], bad: ['pod'], on: ['hpa'], note: 'reserve = 100 / target − 1   →   60 %: +67 %', m: ['quick enough?', '1–2 min', 'target 90 %'], hub: [['sys', 'autoscaling-multi-dc']] },
    { tag: 'CONCEPT', n: 'Right metric', h: 'CPU is a good metric only if CPU is the bottleneck',
      p: ['A service that mostly waits for a database or a partner uses 20 % CPU while all threads or connections are occupied. The HPA sees no reason to act. The opposite: the JIT compiles after the start, CPU jumps to 100 %, and the HPA orders pods because pods have started. A **memory** metric is almost always wrong for Java, because the heap does not shrink when load falls.',
          'Better is a metric that is proportional to the **work**: requests per second and pod, requests in progress, length of the queue. It must become **smaller** when pods are added. Latency does not fulfil this reliably: if the database is slow, more pods make it worse. A consumer of messages is scaled by the lag, and at most up to the number of partitions.'],
      table: [['Service', 'Metric'], ['calculates', 'CPU'], ['waits for I/O', 'requests in progress per pod'], ['consumer', 'lag or queue length'], ['any Java service', 'never memory']],
      c: ['key', 'Does the metric fall when pods are added? Otherwise it is the wrong one.'], on: ['hpa'], note: 'type: Pods · http_server_requests_active · averageValue: 20', m: ['which metric?', 'work per pod', 'memory'] },
    { tag: 'CONCEPT', n: 'KEDA', h: 'KEDA: scale by events, down to zero',
      p: ['The HPA only knows metrics that the cluster offers. **KEDA** is an extension with ready connections: Kafka lag, RabbitMQ and SQS queues, Prometheus queries, schedules. It creates an HPA behind the scenes and adds something: 0 to 1. If the queue is empty, no pod runs. Since Kubernetes 1.37 the HPA itself can also scale to zero with external metrics (beta).',
          'For Java zero has a price: the first message waits for the start of the JVM. For night-time imports or test environments this does not matter; for a web request it does. An AOT cache or a native image shortens it. With Kafka remember rebalancing: every change in the number of consumers interrupts the group for a moment, so scale in calm steps and not every 15 seconds.'],
      c: ['tip', 'Queues: scale by lag, not by CPU. Zero only if somebody can wait.'], on: ['hpa'], f: [['hpa', 'pod', 'good', '0 → 1 → n']], note: 'triggers: [{ type: kafka, metadata: { lagThreshold: "500" } }]', m: ['by events?', 'KEDA', '0 pods for the web'], v: 'K8s 1.37: HPA to zero (beta)' },
    { tag: 'CONCEPT', n: 'VPA and nodes', h: 'Larger instead of more: VPA, and who brings the nodes',
      p: ['The **VerticalPodAutoscaler** observes consumption and recommends requests. In the mode `Off` it only gives advice: this is its best use, as a measuring instrument. If it changes values itself, pods are normally restarted; since 1.35 resources can be changed in the running pod, but the JVM does **not** notice: heap and thread numbers are fixed at the start. HPA and VPA must not both react to CPU.',
          'If pods are `Pending`, nodes are missing. **Cluster Autoscaler** or **Karpenter** order machines and remove empty ones. When removing, pods are moved: a `PodDisruptionBudget` (`minAvailable: 2`) prevents too many from disappearing at once. `topologySpreadConstraints` distributes replicas over zones, so that the failure of one does not take all of them.'],
      table: [['Tool', 'Changes'], ['HPA / KEDA', 'number of pods'], ['VPA', 'size of the pods'], ['Karpenter, Cluster Autoscaler', 'number of nodes'], ['PodDisruptionBudget', 'nothing: protects during moves']],
      c: ['warn', 'A resized pod does not give the JVM a larger heap.'], on: ['node', 'hpa'], note: 'updateMode: "Off"   →   kubectl describe vpa shop', m: ['more or larger?', 'HPA; VPA as adviser', 'both on CPU'], v: 'K8s 1.35: in-place resize' },
    { tag: 'TRADE-OFF', n: 'Limits of it', h: 'What more pods cannot cure',
      p: ['More pods help only if the pods are the bottleneck. Twenty pods with a pool of 20 open 400 connections; PostgreSQL has 100 by default. Then autoscaling is what brings the database down. So `maxReplicas` follows from the **weakest shared resource**: connections, licences, partitions, rate limits of a partner.',
          'Calculate: (connections of the database − reserve) / pool size = maxReplicas. If that is too few, make the pool smaller or use PgBouncer. And set `minReplicas` to at least 2, better 3 over three zones, so that a failed node is not an outage. An alert on “HPA has been at maximum for 10 minutes” is worth more than a maximum of 100.'],
      c: ['key', 'maxReplicas = what the database can bear, not what the budget allows.'], bad: ['node'], on: ['hpa'], o: { mem: { l: '100 CONNECTIONS', c: ['20 pods × 20 = 400 ✗', '(100 − 10) / 15 = 6 pods ✓'], hl: [1] } }, note: 'maxReplicas = (max_connections − reserve) / poolSize', m: ['how many at most?', 'weakest resource', '100'] },
    { tag: 'CASE', n: 'Case', h: 'Case: the autoscaler that pumps',
      p: ['A service swings every few minutes between 4 and 16 pods. The graph looks like a saw. The course: load rises a little, the HPA adds four pods. Their JVMs compile, use 100 % CPU for a minute and pull the average up. The HPA sees even more load and adds again. Then the JIT is finished, the CPU falls to 15 %, and after five minutes everything is dismantled. Then again from the front.',
          'What helped: readiness only after a warm-up in the `ApplicationRunner`; a CPU request that corresponds to real consumption (it had been 100m, so 60 % were 60m); as metric the requests in progress per pod instead of CPU; for scaling up a window of 60 seconds. Afterwards the service had 5 pods in the morning and 7 at noon, and the bill fell by a third.'],
      c: ['warn', 'A tiny CPU request makes every start look like a rush.'], bad: ['hpa', 'pod'], o: { mem: { l: 'PODS', c: ['4', '8', '16', '16', '4', '8 …'], hl: [2] } }, note: 'request 100m · target 60 % → scaling from 60m on', m: ['why the saw?', 'start-up CPU', 'request 100m'] },
    { tag: 'RECAP', n: 'Numbers', h: 'Start values and the calculation for Monday',
      p: ['Take these values as a start and adapt them with a load test. The test should include the case that everyone forgets: load doubles within a minute. Watch errors, p99, the time until new pods are ready, and the connections at the database.',
          'In interviews you like to be asked for the difference between readiness and liveness, and then: “Your HPA does not scale although users are waiting. Why?” Possible answers: CPU is not the bottleneck; requests are missing (then the HPA cannot calculate a percentage and shows `<unknown>`); the maximum is reached; pods are Pending since nodes are missing; new pods do not become ready. `kubectl describe hpa` tells you which of them it is.'],
      table: [['Setting', 'Start value'], ['startup', '5 s × 30, liveness path'], ['readiness', '5 s × 2, timeout 2 s, own state only'], ['liveness', '10 s × 6, timeout 5 s, own state only'], ['HPA target', '60 % CPU or requests in progress'], ['min / max', '3 / from the database'], ['down', 'window 300 s'], ['disruption', 'PDB minAvailable 2']],
      c: ['key', 'Readiness = traffic. Liveness = restart. HPA = rule of three.'], on: ['kl', 'pod', 'svc', 'hpa', 'node'], note: 'kubectl describe hpa shop', m: ['does it hold?', 'load × 2 in 1 min', 'only average load'] },
  ],
  code: { title: 'JAVA', name: 'MondayMorning.java', noviz: true, src: `import java.util.*;

public class MondayMorning {
    static int desired(int current, double measured, double target, int min, int max) {
        double ratio = measured / target;
        int want = Math.abs(ratio - 1) <= 0.1 ? current : (int) Math.ceil(current * ratio - 1e-9);   // 10 % tolerance
        return Math.max(min, Math.min(max, want));
    }

    // load in "pods at 100 %"; every line is 30 s; a new pod is ready after 2 rounds; going down only after 'window' rounds
    static void day(String title, double[] load, double target, int max, int window) {
        System.out.println(title);
        int ready = 3, overload = 0;
        Deque<Integer> starting = new ArrayDeque<>(List.of(0, 0));       // becomes ready in the next / the one after next round
        Deque<Integer> history = new ArrayDeque<>();
        StringBuilder pods = new StringBuilder("  pods:"), cpu = new StringBuilder("  cpu: ");
        for (double l : load) {
            ready += starting.poll();
            double use = l / ready * 100;
            if (use > 100) overload++;
            int total = ready + starting.stream().mapToInt(i -> i).sum();
            int want = desired(ready, Math.min(use, 100), target, 3, max);
            history.add(want);
            if (history.size() > window) history.poll();
            int stable = Collections.max(history);                       // the highest recommendation in the window counts
            starting.add(Math.max(0, want - total));
            if (stable < ready) ready = stable;
            pods.append(String.format("%4d", ready));
            cpu.append(String.format("%4d", Math.round(use)));
        }
        System.out.println(pods);
        System.out.println(cpu + "  -> overloaded in " + overload + " of " + load.length + " rounds");
    }

    static int notice(int period, int failures) { return period * failures; }

    public static void main(String[] args) {
        System.out.println("4 pods at 90 %, target 60 %: " + desired(4, 90, 60, 2, 20));
        System.out.println("4 pods at 64 %, target 60 %: " + desired(4, 64, 60, 2, 20) + " (tolerance)");
        System.out.println("4 pods at 20 %, target 60 %: " + desired(4, 20, 60, 2, 20));

        double[] load = {1.5, 1.5, 4, 5, 5, 5, 5, 5, 2, 2, 2, 2};
        day("target 60 %, down after 5 rounds", load, 60, 20, 5);
        day("target 85 %, down after 5 rounds", load, 85, 20, 5);

        System.out.println("startup 5 s x 30: up to " + notice(5, 30) + " s for the start");
        System.out.println("liveness 10 s x 3: restart after about " + notice(10, 3) + " s");
        int connections = 100, reserve = 10, pool = 15;
        System.out.println("maxReplicas from the database: " + (connections - reserve) / pool);
    }
}`, out: `4 pods at 90 %, target 60 %: 6
4 pods at 64 %, target 60 %: 4 (tolerance)
4 pods at 20 %, target 60 %: 2
target 60 %, down after 5 rounds
  pods:   3   3   3   3   5   5   9   9   9   9   9   9
  cpu:   50  50 133 167 100 100  56  56  22  22  22  22  -> overloaded in 2 of 12 rounds
target 85 %, down after 5 rounds
  pods:   3   3   3   3   4   4   5   5   6   6   6   6
  cpu:   50  50 133 167 125 125 100 100  33  33  33  33  -> overloaded in 4 of 12 rounds
startup 5 s x 30: up to 150 s for the start
liveness 10 s x 3: restart after about 30 s
maxReplicas from the database: 6`, note: 'The HPA formula with tolerance, delay until new pods are ready, and the window for scaling down. Compare the overloaded rounds with a target of 60 and 85 %.' },
  codes: [
    { title: 'JAVA', name: 'Availability.java', lib: 'Spring Boot 4.2', src: `import org.springframework.boot.*;
import org.springframework.boot.availability.*;
import org.springframework.context.annotation.*;
import org.springframework.context.ApplicationContext;

public class Availability {
    static ApplicationAvailability state;
    static void show(String when) { System.out.println(when + ": " + state.getLivenessState() + ", " + state.getReadinessState()); }

    @Configuration
    static class App {
        @Bean ApplicationAvailabilityBean availability() { return new ApplicationAvailabilityBean(); }   // Boot's auto-configuration does this
        @Bean ApplicationRunner warmUp(ApplicationContext ctx) {
            return args -> {
                state = ctx.getBean(ApplicationAvailability.class);
                show("while the cache is being warmed");
            };
        }
    }

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(App.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (var ctx = app.run()) {
            show("after the start");
            AvailabilityChangeEvent.publish(ctx, ReadinessState.REFUSING_TRAFFIC);
            show("own partition lost");
            AvailabilityChangeEvent.publish(ctx, LivenessState.BROKEN);
            show("cannot recover by itself");
        }
    }
}`, out: `while the cache is being warmed: CORRECT, REFUSING_TRAFFIC
after the start: CORRECT, ACCEPTING_TRAFFIC
own partition lost: CORRECT, REFUSING_TRAFFIC
cannot recover by itself: BROKEN, REFUSING_TRAFFIC`, note: 'The states behind the two health groups. Traffic is refused until all runners have finished, and your own code can change the state by an event.' },
    { title: 'YAML', name: 'scaling.yaml', src: `# container
startupProbe:
  httpGet: { path: /livez, port: 8080 }
  periodSeconds: 5
  failureThreshold: 30
readinessProbe:
  httpGet: { path: /readyz, port: 8080 }
  periodSeconds: 5
  failureThreshold: 2
  timeoutSeconds: 2
livenessProbe:
  httpGet: { path: /livez, port: 8080 }
  periodSeconds: 10
  failureThreshold: 6
  timeoutSeconds: 5
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: shop }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: shop }
  minReplicas: 3
  maxReplicas: 6                       # (100 connections - 10) / pool of 15
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }
  behavior:
    scaleUp:   { stabilizationWindowSeconds: 30 }
    scaleDown: { stabilizationWindowSeconds: 300 }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: shop }
spec:
  minAvailable: 2
  selector: { matchLabels: { app: shop } }`, note: 'Probes on the main port need `management.endpoint.health.probes.add-additional-paths=true`. No `replicas` in the deployment when an HPA is active.' },
  ],
  quiz: [
    ['6 pods at 80 %, target 60 %. What does the HPA want?', ['6', '7', '8', '12'], 2, 'ceil(6 × 80 / 60) = 8.'],
    ['Which probe decides on traffic?', ['Readiness', 'Liveness', 'Startup', 'None'], 0, 'Only ready pods are in the endpoint list.'],
    ['Why is memory a bad metric for Java?', ['It cannot be measured', 'The heap hardly shrinks when load falls', 'It is too precise', 'The HPA forbids it'], 1, 'So the HPA never scales down again.'],
  ],
  cheat: ['startup: pauses the others; readiness: traffic; liveness: restart', 'Reaction ≈ periodSeconds × failureThreshold', 'No shared dependency in liveness, usually none in readiness', 'Requests: basis for scheduler and HPA percentage', 'desired = ceil(current × measured / target), ±10 % tolerance', 'Up at once, down after 300 s', 'New capacity takes 1–2 min: target about 60 %', 'maxReplicas = (connections − reserve) / pool size'],
}),
'helm-rbac': lesson({
  min: 25,
  learn: ['Read and write a small Helm chart', 'Predict which value wins', 'Choose between Helm and Kustomize', 'Calculate a rolling update and undo it', 'Give people and pods the fewest rights', 'Close the network with policies'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['chart', 'Chart', 'folder', 'templates + values'], ['rel', 'Release', 'flag', 'revision 1, 2, 3 …'], ['api', 'API server', 'server', 'RBAC: may you?'], ['pods', 'Pods', 'layers', 'rolling update'], ['net', 'NetworkPolicy', 'shield', 'who talks to whom']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Fourteen services, four environments, 200 YAML files',
      p: ['Every service needs a deployment, a Service, a route, an HPA, a budget and a policy. Times fourteen services, times four environments. If this is copied, a correction in one place is forgotten in thirty others. And who is allowed to apply all this? At the moment everyone in the team has administrator rights, “because it was quicker”.',
          'This lesson orders both. **Helm** and **Kustomize** make one template out of many copies. **Rolling updates** with rollback bring changes in without a gap. **RBAC** determines who may do what, and **NetworkPolicies** determine who may talk to whom. The last two are missing by default, and no warning tells you so.'],
      c: ['key', 'Templates against copies, rights against accidents.'], on: ['chart'], bad: ['api'], note: '14 services × 6 objects × 4 environments', m: ['how to keep order?', 'chart + RBAC', 'copy and admin'] },
    { tag: 'CONCEPT', n: 'Chart', h: 'A chart is a folder with templates and default values',
      p: ['A **chart** contains `Chart.yaml` (name, version), `values.yaml` (defaults) and `templates/` (YAML with gaps). `helm upgrade --install shop ./chart -f prod.yaml --set image.tag=git-3f9c1ab` fills the gaps, sends the result to the API server and stores it as a **release** with a revision number. `helm rollback shop 7` goes back.',
          'You also use finished charts by others: Prometheus, PostgreSQL operators, ingress controllers. They come from registries like images (`oci://…`). Helm **4** has been out since November 2025; it applies new releases with server-side apply. Helm 3 only gets security fixes until February 2027. Charts for version 3 generally go on working.'],
      table: [['Part', 'Content'], ['Chart.yaml', 'name, chart version, appVersion'], ['values.yaml', 'defaults, documentation'], ['templates/', 'YAML with {{ … }}'], ['templates/_helpers.tpl', 'reusable pieces'], ['values.schema.json', 'checks the values']],
      c: ['tip', '`helm template` shows the finished YAML without touching a cluster.'], on: ['chart', 'rel'], f: [['chart', 'rel', 'good', 'upgrade --install']], note: 'helm template shop ./chart -f prod.yaml | less', m: ['what is in it?', 'templates + values', 'installing unread'], v: 'Helm 4' },
    { tag: 'THEORY', n: 'Values', h: 'Which value wins? From general to special',
      p: ['Values are merged from weak to strong: `values.yaml` of the chart, then each `-f` file in order, then `--set`. **Maps** are merged key by key; **lists** are replaced as a whole. This is the most frequent surprise: if the default contains three environment variables as a list and `prod.yaml` mentions one, only this one is left.',
          'So design values as maps (`env: { LOG_LEVEL: info }`) and turn them into a list in the template. The code tab contains a small renderer that merges and fills in like Helm, including the list trap. And use `helm upgrade` with complete files: with `--reuse-values` old values from earlier commands survive that are not in Git.'],
      c: ['warn', 'Maps are merged, lists are replaced.'], on: ['chart'], o: { mem: { l: 'WEAK → STRONG', c: ['values.yaml', '-f base.yaml', '-f prod.yaml', '--set'], hl: [3] } }, note: 'default env: [A, B, C]  +  prod env: [D]  =  [D]', m: ['which value?', 'the last source', 'lists'] },
    { tag: 'CONCEPT', n: 'Template', h: 'Templates produce text, and text has indentation',
      p: ['Helm’s template language works with **text**; it does not know that YAML comes out. That is why the functions `toYaml` and `nindent` appear everywhere: `{{- toYaml .Values.resources | nindent 12 }}` inserts a block with the correct indentation. `quote` prevents a tag such as `1.20` or a value `yes` from becoming a number or a truth value.',
          'Three functions are worth knowing: `required "image.tag is missing" .Values.image.tag` stops with a clear message, `default` gives a substitute value, and `include … | sha256sum` in an annotation triggers a rollout when the ConfigMap changes. Keep the logic small. A template with ten nested conditions is a program without tests; in the pipeline run at least `helm lint`, `helm template` and a schema check with kubeconform.'],
      c: ['warn', '`tag: 1.20` becomes the number 1.2. So always `quote`.'], on: ['chart'], note: 'image: "{{ .Values.image.repo }}:{{ required "tag!" .Values.image.tag }}"', m: ['why nindent?', 'text, not YAML', 'logic in templates'] },
    { tag: 'TRADE-OFF', n: 'Kustomize', h: 'Helm or Kustomize? Gaps or patches',
      p: ['**Kustomize** (built into kubectl: `kubectl apply -k`) does without gaps. A `base` contains complete valid YAML, and an `overlay` per environment describes the differences as patches: other replicas, other tag, another prefix. It also generates ConfigMaps with a hash in the name. What you read is ordinary YAML.',
          'Rule of thumb: software that **others** install gets a chart, since it has versions, dependencies and documented parameters. For your **own** services with few differences Kustomize is easier to read. With many similar services one common chart for all of them is ideal: each service only keeps a `values.yaml` with 20 lines. Avoid mixing both without need, and never build a chart that offers every field as a value; then you have only written YAML twice.'],
      table: [['', 'Helm', 'Kustomize'], ['idea', 'template with gaps', 'base + patches'], ['release, rollback', 'yes', 'no (Git does this)'], ['conditions, loops', 'yes', 'no'], ['good for', 'publishing, many equal services', 'own services, few differences']],
      c: ['key', 'Publish: Helm. Adapt your own: Kustomize or one common chart.'], on: ['chart'], note: 'kubectl apply -k overlays/prod', m: ['which one?', 'who installs it?', 'every field a value'] },
    { tag: 'CONCEPT', n: 'Rolling update', h: 'Rolling update: `maxSurge` and `maxUnavailable`',
      p: ['With 4 replicas, `maxSurge: 1` and `maxUnavailable: 0` there are at most 5 pods and never fewer than 4 ready ones: start a new one, wait for readiness, stop an old one, and so on. The default is 25 % for both; surge is rounded **up**, unavailable **down**. With 3 replicas this means +1 and −0, with 8 it is +2 and −2, so in the meantime only 6 are working.',
          '`minReadySeconds: 20` demands that a pod be ready for a while before it counts; this catches the ones that die after ten seconds. During the rollout **both versions** answer at the same time. API, messages, sessions and database must cope with that. Whoever cannot, takes `strategy: Recreate`, with an interruption.'],
      table: [['Replicas', '25 % surge', '25 % unavailable'], ['3', '+1', '−0'], ['4', '+1', '−1'], ['8', '+2', '−2'], ['10', '+3', '−2']],
      c: ['key', 'During every rollout two versions are working at once.'], on: ['pods', 'rel'], f: [['rel', 'pods', 'good', 'v1 → v2']], o: { mem: { l: 'SURGE 1, UNAVAILABLE 0', c: ['v1 v1 v1 v1', 'v1 v1 v1 v1 v2', 'v1 v1 v1 v2', '… v2 v2 v2 v2'], hl: [1] } }, note: 'maxSurge rounds up, maxUnavailable down', m: ['how many at least?', '4 − 0', 'two versions'] },
    { tag: 'CONCEPT', n: 'Rollback', h: 'A bad version: stop, look, go back',
      p: ['If the new pods never become ready, the rollout **stops**, and the old ones continue to work. After `progressDeadlineSeconds` (600) Kubernetes reports the failure, but it does not roll back by itself. In the pipeline `kubectl rollout status --timeout=5m` or `helm upgrade --rollback-on-failure --timeout 5m` (Helm 3: `--atomic`) make sure of that.',
          '`kubectl rollout undo` takes the previous ReplicaSet, `helm rollback` the entire earlier release including ConfigMap and route. Neither brings back the **database**. And if a GitOps tool is active, it sets the cluster to the state in Git again within minutes: there the rollback is a `git revert`. So everybody on call must know which of the three ways applies in your company.'],
      c: ['warn', 'A rollback does not undo a migration.'], on: ['rel', 'pods'], bad: ['api'], note: 'helm history shop   ·   helm rollback shop 7', m: ['way back?', 'undo, rollback, revert', 'database'] },
    { tag: 'THEORY', n: 'RBAC', h: 'RBAC: who may do what with which objects?',
      p: ['Every request to the API server goes through three gates: **authentication** (who?), **authorisation** (may they?), **admission** (is the object acceptable?). The second is RBAC. A **Role** lists rights: verbs (`get`, `list`, `create`, `delete`) on resources (`pods`, `secrets`). A **RoleBinding** gives them to somebody: a person, a group, a ServiceAccount.',
          'There are only permissions, no prohibitions. The rights of all bindings add up, and what is not permitted is forbidden. `Role` applies in one namespace, `ClusterRole` everywhere, or as a template that you bind in one namespace. `kubectl auth can-i delete pods --as=ana -n prod` answers the question without trying it. The second half of the code tab contains such an evaluation in 15 lines.'],
      table: [['Object', 'Says'], ['Role / ClusterRole', 'WHAT may be done'], ['RoleBinding / ClusterRoleBinding', 'WHO may do it'], ['ServiceAccount', 'identity of a pod']],
      c: ['key', 'Only permissions that add up; there is no “deny”.'], on: ['api'], o: { mem: { l: 'BINDING', c: ['who: group shop-team', 'what: get, list pods', 'where: ns prod'], hl: [1] } }, note: 'kubectl auth can-i list secrets --as=ana -n prod', m: ['may they?', 'sum of the roles', 'no deny'], hub: [['rest', 'authorization']] },
    { tag: 'PROBLEM', n: 'Too many rights', h: 'Rights that are larger than they look',
      p: ['`create pods` sounds harmless. But whoever may create pods can mount **every Secret** of the namespace, use every ServiceAccount there and, if nothing prevents it, mount the directory of the host. `list secrets` shows the contents too, not only names. `escalate`, `bind` and `impersonate` make a small role into an administrator. `*` for verbs or resources also includes everything that will be added in the future.',
          'So: people get read access in production, changes go through the pipeline or GitOps. `cluster-admin` is an emergency access with a protocol. **Pod Security Admission** on the namespace (`pod-security.kubernetes.io/enforce: restricted`) refuses pods with root or host access. Check once per quarter who has which rights; `kubectl get rolebindings,clusterrolebindings -A -o wide` is a start.'],
      c: ['warn', 'create pods ≈ read all Secrets of the namespace.'], bad: ['api'], note: 'enforce: restricted   ·   verbs: ["*"] = everything, also tomorrow', m: ['harmless?', 'create pods', 'cluster-admin for all'] },
    { tag: 'CONCEPT', n: 'ServiceAccount', h: 'The rights of your pod',
      p: ['Each pod runs as a **ServiceAccount**, without a specification as `default`, and gets its token as a file mounted in the container. If your Java service is broken into, the attacker has this token. A normal web service never talks to the Kubernetes API; therefore: `automountServiceAccountToken: false`, and the token is not even there.',
          'Give each service its own account anyway. It is the identity for the cloud (**workload identity**: this account may read this bucket) and for a service mesh. If you really need the API, for example for leader election with leases, write a role for exactly these objects, with `resourceNames` if possible. The `default` account should never have rights, because everyone gets it who forgot to state one.'],
      c: ['tip', 'automountServiceAccountToken: false for every normal web service.'], on: ['pods', 'api'], f: [['pods', 'api', 'bad', 'token']], note: 'serviceAccountName: shop   ·   automountServiceAccountToken: false', m: ['identity of the pod?', 'own account, no token', 'default with rights'] },
    { tag: 'CONCEPT', n: 'NetworkPolicy', h: 'By default everyone talks to everyone',
      p: ['Without a **NetworkPolicy** the test tool in another namespace reaches your production database. As soon as at least one policy selects a pod, everything not mentioned is forbidden for this direction (`Ingress` or `Egress`). So begin with an empty policy for all pods (**default deny**) and then allow each connection individually: entrance → shop, shop → database.',
          'Two traps. If you close **egress**, name resolution no longer works, because it is a connection to kube-dns too: allow port 53. And a policy only has an effect if the network plug-in supports it (Calico, Cilium); otherwise it is stored and ignored, without a message. So test it with a pod that must **not** get through.'],
      c: ['warn', 'A policy without a suitable network plug-in is only text.'], on: ['net', 'pods'], f: [['net', 'pods', 'good', 'only from the gateway']], o: { mem: { l: 'INGRESS TO DB', c: ['shop ✓', 'report ✗', 'other namespace ✗'], hl: [0] } }, note: 'podSelector: {}   policyTypes: [Ingress, Egress]', m: ['who may connect?', 'deny, then allow', 'forgot DNS'], hub: [['docker', 'container-networking']] },
    { tag: 'CASE', n: 'Case', h: 'Case: deleted in the wrong window',
      p: ['A developer cleans up the test environment: `kubectl delete deployment --all`. The context of the terminal still points to production. All fourteen services are gone within a second. Restoring takes 50 minutes, because three of them had been changed by hand and the YAML in Git no longer corresponded to what was running.',
          'The review asked: why was it possible? Measures: people have only `get`, `list`, `watch` and `logs` in production; changes are made by the GitOps account. For emergencies there is a role that must be requested, is valid for one hour and is logged. Every night a comparison with Git reports deviations. The prompt shows the cluster in red. The first measure alone would have been enough: “forbidden” instead of 50 minutes.'],
      c: ['key', 'Do not rely on attention if a role can prevent it.'], bad: ['api', 'pods'], on: ['rel'], o: { mem: { l: 'CONTEXT', c: ['thought: test', 'was: prod', '14 deployments deleted'], hl: [1] } }, note: 'Error from server (Forbidden): deployments.apps is forbidden', m: ['why possible?', 'admin for all', '“be careful”'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Typical questions on this topic',
      p: ['These questions come again and again, usually to see whether you have really operated a cluster. The short answers in the table are enough as a beginning; then add an example from your own practice.',
          'If you are asked about something you have never used, say so and explain how you would proceed: read the finished YAML with `helm template`, check the rights with `auth can-i`, test the policy with a second pod. A comprehensible procedure convinces more than a memorised list of options.'],
      table: [['Question', 'Short answer'], ['Helm upgrade fails halfway?', 'release “failed”; rollback, or --rollback-on-failure'], ['Role or ClusterRole?', 'one namespace, or everywhere / as a template'], ['Two policies on one pod?', 'permissions add up'], ['Why is a pod not terminated?', 'finalizer, grace period, node away'], ['Rollout stands still?', 'readiness, quota, Pending, PDB'], ['Who changed this?', 'audit log, managedFields, Git']],
      c: ['tip', 'Name the command with which you would check it.'], on: ['chart', 'rel', 'api', 'pods', 'net'], note: 'helm history · auth can-i · rollout status · describe', m: ['practice?', 'command + example', 'lists of terms'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of the module',
      p: ['With this lesson the Kubernetes module is complete: image, limits, objects, configuration, scaling, and now delivery and rights. Most of these rules cost one line of YAML each. They have an effect only if they are part of the common template and not of the memory of individual people.',
          'If you introduce them in an existing cluster, choose the order by effect: first rights of people in production, then `default deny` in one namespace after another, then Pod Security, then the common chart. After each step wait for a week. A policy that breaks something on day one is switched off on day two and never comes back.'],
      table: [['Rule', 'Line'], ['one template for all', 'common chart, small values.yaml'], ['no gap in the rollout', 'maxUnavailable: 0'], ['failure → back', 'rollout status --timeout, rollback'], ['people only read in prod', 'Role with get, list, watch'], ['pod without a token', 'automountServiceAccountToken: false'], ['network closed', 'default deny + DNS'], ['no root', 'enforce: restricted']],
      c: ['key', 'Security belongs in the template, not in the memory.'], on: ['chart', 'rel', 'api', 'pods', 'net'], note: 'template → release → rollout → rights → network', m: ['is it in order?', '7 lines', 'all at once'] },
  ],
  code: { title: 'JAVA', name: 'MiniHelm.java', noviz: true, src: `import java.util.*;
import java.util.regex.*;

public class MiniHelm {
    // Maps are merged key by key, everything else (also lists) is replaced.
    @SuppressWarnings("unchecked")
    static Map<String, Object> merge(Map<String, Object> weak, Map<String, Object> strong) {
        Map<String, Object> out = new TreeMap<>(weak);
        strong.forEach((k, v) -> out.merge(k, v, (a, b) -> a instanceof Map<?, ?> x && b instanceof Map<?, ?> y ? merge((Map<String, Object>) x, (Map<String, Object>) y) : b));
        return out;
    }
    static Object get(Map<String, Object> values, String path) {
        Object o = values;
        for (String key : path.split("\\\\.")) o = o instanceof Map<?, ?> m ? m.get(key) : null;
        return o;
    }
    static String render(String template, Map<String, Object> values) {
        Matcher m = Pattern.compile("\\\\{\\\\{ (required )?\\\\.Values\\\\.([\\\\w.]+)( \\\\| quote)? }}").matcher(template);
        return m.replaceAll(r -> {
            Object v = get(values, r.group(2));
            if (v == null && r.group(1) != null) throw new IllegalArgumentException(r.group(2) + " is missing");
            return Matcher.quoteReplacement(r.group(3) != null ? "\\"" + v + "\\"" : String.valueOf(v));
        });
    }

    static String update(int replicas, int percent) {
        int surge = (replicas * percent + 99) / 100, unavailable = replicas * percent / 100;       // up, down
        return replicas + " replicas, 25 %: at most " + (replicas + surge) + " pods, at least " + (replicas - unavailable) + " ready";
    }

    // RBAC: only permissions, they add up; no rule means no.
    record Rule(Set<String> verbs, Set<String> resources) {
        boolean allows(String verb, String resource) {
            return (verbs.contains("*") || verbs.contains(verb)) && (resources.contains("*") || resources.contains(resource));
        }
    }
    record Binding(String subject, String namespace, Rule rule) { }
    static boolean can(List<Binding> all, String who, String verb, String resource, String ns) {
        return all.stream().anyMatch(b -> b.subject().equals(who) && (b.namespace().equals("*") || b.namespace().equals(ns)) && b.rule().allows(verb, resource));
    }

    public static void main(String[] args) {
        Map<String, Object> chart = Map.of("replicas", 2, "image", Map.of("repo", "reg/shop"), "env", List.of("A", "B", "C"));
        Map<String, Object> prod = Map.of("replicas", 4, "env", List.of("D"));
        Map<String, Object> set = Map.of("image", Map.of("tag", "1.20"));
        var values = merge(merge(chart, prod), set);
        System.out.println(values);
        String template = "replicas: {{ .Values.replicas }}\\nimage: {{ .Values.image.repo }}:{{ required .Values.image.tag }}\\nversion: {{ .Values.image.tag | quote }}";
        System.out.println(render(template, values));
        try { render(template, merge(chart, prod)); }
        catch (IllegalArgumentException e) { System.out.println("without --set: " + e.getMessage()); }

        System.out.println();
        for (int r : new int[]{3, 4, 10}) System.out.println(update(r, 25));

        System.out.println();
        var read = new Rule(Set.of("get", "list", "watch"), Set.of("pods", "deployments"));
        var all = List.of(new Binding("ana", "prod", read), new Binding("ana", "test", new Rule(Set.of("*"), Set.of("*"))),
                new Binding("gitops", "*", new Rule(Set.of("*"), Set.of("*"))));
        for (String q : List.of("ana get pods prod", "ana delete deployments prod", "ana delete deployments test", "ana get secrets prod", "gitops delete deployments prod")) {
            String[] p = q.split(" ");
            System.out.println("can-i " + q + ": " + (can(all, p[0], p[1], p[2], p[3]) ? "yes" : "no"));
        }
    }
}`, out: `{env=[D], image={repo=reg/shop, tag=1.20}, replicas=4}
replicas: 4
image: reg/shop:1.20
version: "1.20"
without --set: image.tag is missing

3 replicas, 25 %: at most 4 pods, at least 3 ready
4 replicas, 25 %: at most 5 pods, at least 3 ready
10 replicas, 25 %: at most 13 pods, at least 8 ready

can-i ana get pods prod: yes
can-i ana delete deployments prod: no
can-i ana delete deployments test: yes
can-i ana get secrets prod: no
can-i gitops delete deployments prod: yes`, note: 'Merging values with the list trap, filling a template with `required` and `quote`, the rounding of a rolling update, and an RBAC evaluation without prohibitions.' },
  codes: [
    { title: 'YAML', name: 'templates/deployment.yaml', src: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
  labels: {{- include "service.labels" . | nindent 4 }}
spec:
  {{- if not .Values.autoscaling.enabled }}
  replicas: {{ .Values.replicas }}
  {{- end }}
  minReadySeconds: 20
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  selector:
    matchLabels: {{- include "service.selector" . | nindent 6 }}
  template:
    metadata:
      labels: {{- include "service.selector" . | nindent 8 }}
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      serviceAccountName: {{ .Release.Name }}
      automountServiceAccountToken: false
      securityContext: { runAsNonRoot: true, seccompProfile: { type: RuntimeDefault } }
      containers:
        - name: app
          image: "{{ .Values.image.repo }}:{{ required "image.tag is missing" .Values.image.tag }}"
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
          env:
            {{- range $name, $value := .Values.env }}
            - { name: {{ $name }}, value: {{ $value | quote }} }
            {{- end }}
          resources: {{- toYaml .Values.resources | nindent 12 }}`, note: 'The core of a common chart: the rules are in the template, so every service gets them. `env` is a map and can therefore be merged per environment.' },
    { title: 'YAML', name: 'access.yaml', src: `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: viewer, namespace: prod }
rules:
  - { apiGroups: ["", apps], resources: [pods, pods/log, services, deployments], verbs: [get, list, watch] }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: shop-team-viewer, namespace: prod }
subjects: [ { kind: Group, name: shop-team, apiGroup: rbac.authorization.k8s.io } ]
roleRef: { kind: Role, name: viewer, apiGroup: rbac.authorization.k8s.io }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny, namespace: prod }
spec: { podSelector: {}, policyTypes: [Ingress, Egress] }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: shop, namespace: prod }
spec:
  podSelector: { matchLabels: { app: shop } }
  policyTypes: [Ingress, Egress]
  ingress:
    - from: [ { namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: infra } } } ]
      ports: [ { port: 8080 } ]
  egress:
    - to: [ { podSelector: { matchLabels: { app: db } } } ]
      ports: [ { port: 5432 } ]
    - to: [ { namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } } } ]
      ports: [ { port: 53, protocol: UDP }, { port: 53, protocol: TCP } ]      # DNS, otherwise nothing works`, note: 'Read-only access for the team, a closed network, and exactly the connections that the shop needs. The database also needs a policy that lets the shop in.' },
  ],
  quiz: [
    ['The default has a list of three variables, `prod.yaml` a list with one. Result?', ['Four', 'Three', 'One', 'An error'], 2, 'Helm merges maps but replaces lists.'],
    ['4 replicas, maxSurge 1, maxUnavailable 0: how many are ready at least?', ['4', '3', '5', '0'], 0, 'An old one goes only when a new one is ready.'],
    ['Why is `create pods` a strong right?', ['It costs money', 'Such a pod can mount every Secret of the namespace', 'It changes the network', 'It is not'], 1, 'The pod then reads what the person may not.'],
  ],
  cheat: ['values.yaml < -f files < --set; maps merge, lists replace', 'helm template / lint before every upgrade', 'quote tags and booleans; required for mandatory values', 'surge rounds up, unavailable rounds down (25 % default)', 'kubectl rollout undo · helm rollback · git revert', 'RBAC: only permissions, they add up; auth can-i', 'automountServiceAccountToken: false', 'NetworkPolicy: default deny, then allow; do not forget DNS'],
}),
};
