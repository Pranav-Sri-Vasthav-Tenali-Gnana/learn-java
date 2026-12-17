import { lesson } from '../mk.js';
export default {
'java-history-releases': lesson({
  min: 25,
  learn: ['Tell the story of Java from Oak (1991) to Java 27 (2026) and name the release that brought each big feature', 'Explain the six-month cadence: feature releases every March and September, quarterly update releases', 'Name the LTS releases (8, 11, 17, 21, 25) and say why teams pick an LTS', 'Tell final, preview and incubator features apart and turn preview features on', 'Read a JEP and a Java version string such as 21.0.5+11-LTS', 'Answer the interview question “which Java version do you use and why?”'],
  met: ['Release', 'Status', 'Year'],
  boxes: [['jep', 'JEP', 'doc', 'proposal → integrated'], ['feat', 'Feature release', 'flag', 'every March & September'], ['lts', 'LTS release', 'shield', 'every two years'], ['upd', 'Update release', 'gear', 'quarterly fixes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TIMELINE', c: ['1996 Java 1.0', '2014 Java 8', '2017 Java 9', '2021 Java 17', '2023 Java 21', '2025 Java 25'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does every Java interview ask “which version do you use”?',
      p: ['Java is thirty years old and still changes twice a year. Code written for Java 8 looks different from code written for Java 21: no `var`, no records, no `switch` expressions, no virtual threads. When an interviewer asks which version you use, they are really asking whether you know what modern Java offers and whether you understand why companies stay on older versions.',
        'This lesson builds the map you need for the rest of the course: where Java came from, how releases are planned today, what **LTS** means, how a feature moves from **preview** to **final**, and how to read a **JEP** and a version string like `21.0.5+11-LTS`. Every later lesson tags its features with the version that introduced them, so this is the legend for those badges.'],
      c: ['key', 'A good answer names a version, the features you rely on from it, and the support reason for choosing it.'], on: ['feat', 'lts'], note: 'java -version   →   openjdk version "21.0.5" 2024-10-15 LTS', m: ['21', 'LTS', '2023'] },
    { tag: 'THEORY', n: 'Origins', h: 'Theory: from Oak to Java 1.0',
      p: ['In 1991 James Gosling’s **Green Project** at Sun Microsystems designed a language for set-top boxes and embedded devices, first called **Oak**. The goals were set by that hardware: portable across many CPUs, safe (no pointer arithmetic, no manual `free`), and robust enough for consumer devices. The set-top market never arrived, but the web did, and in 1995 Oak was renamed **Java** and shown running applets inside the Netscape browser.',
        '**Java 1.0** shipped on 23 January 1996 with the slogan “write once, run anywhere”. The trick was the one from the previous module: compile to **bytecode** for a virtual machine instead of native code, and ship a JVM for every platform. Garbage collection, a large standard library and built-in threads made it attractive for servers, which is where Java ended up living.'],
      c: ['tip', 'The design goals of 1991 (portable, safe, garbage-collected, threads built in) still explain most of Java’s character today.'], on: ['feat'], o: { mem: { c: ['1991 Oak', '1996 Java 1.0'], hl: [1] } }, note: '1991 Oak (Green Project)  →  1995 renamed Java  →  1996 JDK 1.0', m: ['1.0', 'final', '1996'] },
    { tag: 'THEORY', n: 'The Sun era', h: 'Theory: the big releases before the cadence',
      p: ['Before 2017 Java shipped when a release was ready, often years apart. **1.2** (1998) added the Collections framework and Swing, and Sun rebranded the platform as J2SE. **1.4** (2002) added `assert`, NIO and regular expressions. **Java 5** (2004) was the biggest language change ever: generics, annotations, enums, autoboxing, varargs, the enhanced `for` loop and `java.util.concurrent`.',
        '**Java 7** (2011, the first release under Oracle, which bought Sun in 2010) added try-with-resources, the diamond `<>`, NIO.2 and `invokedynamic`. **Java 8** (March 2014) added lambdas, streams, `Optional`, default methods and `java.time`, and became the release a whole industry standardised on. **Java 9** (September 2017) added the module system (JPMS) and JShell after long delays, and that delay is why the release model changed.'],
      table: [['Release', 'Year', 'Headline features'], ['1.2', '1998', 'Collections, Swing, JIT'], ['5', '2004', 'generics, annotations, enums, autoboxing, `java.util.concurrent`'], ['7', '2011', 'try-with-resources, diamond, NIO.2'], ['8', '2014', 'lambdas, streams, `java.time`, default methods'], ['9', '2017', 'modules, JShell, `List.of`']],
      c: ['key', 'Java 5 and Java 8 were the two releases that changed how everyday Java is written.'], on: ['feat'], o: { mem: { c: ['2004 Java 5', '2014 Java 8', '2017 Java 9'], hl: [1] } }, note: '1.2 Collections · 5 generics · 7 try-with-resources · 8 lambdas · 9 modules', m: ['8', 'final', '2014'] },
    { tag: 'CONCEPT', n: 'Six-month cadence', h: 'Since Java 10: a feature release every March and September',
      p: ['From Java 10 (March 2018) the OpenJDK project ships a **feature release** every six months, like a train: whatever is finished when the train leaves is in, everything else waits for the next one. Java 10 came in March 2018, 11 in September 2018, and so on: even numbers in March, odd numbers in September. Java 25 shipped on 16 September 2025, Java 26 in March 2026 and Java 27 on 15 September 2026.',
        'The cadence removed the pressure to cram half-finished work into a release. A feature can be developed over several releases as a **preview**, and a release with only a handful of changes is fine. In between, **update releases** ship every quarter (January, April, July, October) with security and bug fixes only: `21.0.1`, `21.0.2` and so on.'],
      c: ['key', 'Feature releases: March and September. Update releases: every quarter. No feature is ever added in an update.'], on: ['feat', 'upd'], f: [['feat', 'upd', 'good', 'then quarterly']], v: 'Java 10', note: 'year = 2018 + (N − 10) / 2   ·   even N → March, odd N → September', m: ['10', 'final', '2018'] },
    { tag: 'CONCEPT', n: 'LTS', h: 'Long-term support: the releases companies actually run',
      p: ['Every feature release gets updates from the OpenJDK project only until the next one ships, six months later. A few releases are designated **long-term support (LTS)**: vendors such as Oracle, Eclipse Adoptium, Amazon, Microsoft, Red Hat and Azul keep shipping security updates for them for years. The LTS releases so far are **8, 11, 17, 21 and 25**.',
        'Until Java 17 an LTS came every three years (11 in 2018, 17 in 2021). In 2021 Oracle shortened that to **every two years**, so 21 (2023), 25 (2025) and next 29 (2027). Most companies move from LTS to LTS and skip the releases in between. Libraries do the same: Spring Boot 3 requires **Java 17** as a minimum, and many frameworks set their baseline to an LTS.'],
      table: [['LTS', 'Released', 'Why it matters'], ['8', 'March 2014', 'lambdas; still in many legacy systems'], ['11', 'September 2018', 'first LTS of the new cadence, `HttpClient`'], ['17', 'September 2021', 'records, sealed classes; Spring Boot 3 baseline'], ['21', 'September 2023', 'virtual threads, pattern matching for `switch`'], ['25', 'September 2025', 'compact source files, scoped values, module imports']],
      c: ['key', 'LTS is a support promise from vendors, not a different kind of Java. The code and the JDK are built the same way.'], on: ['lts'], f: [['feat', 'lts', 'good', 'every 4th']], note: 'LTS: 8 · 11 · 17 · 21 · 25 · (29 in 2027)', m: ['25', 'LTS', '2025'] },
    { tag: 'PROBLEM', n: 'Stuck on 8', h: 'Why so many systems stayed on Java 8 for a decade',
      p: ['Java 9 was the first release that broke a lot of old code. The module system hid JDK internals such as `sun.misc.BASE64Encoder`, and Java 11 removed the Java EE modules (`javax.xml.bind`, JAX-WS, CORBA) and JavaFX from the JDK. Old libraries that used reflection on internals printed “illegal reflective access” warnings, and from Java 16 and 17 that access was denied by default.',
        'At the same time Oracle changed its licence: from April 2019 the Oracle JDK 8 updates required a paid subscription for commercial use. Many teams decided not to touch anything. The cure is the same every time: upgrade dependencies first, add the removed APIs back as ordinary Maven dependencies (Jakarta XML Binding, for example), run `jdeps` to find internal API use, then move one LTS at a time.'],
      c: ['warn', 'The hard part of an upgrade is rarely your code. It is old libraries that reached into JDK internals.'], bad: ['feat'], on: ['lts'], note: 'Java 11 removed java.xml.bind, java.xml.ws, java.corba → add jakarta.xml.bind as a dependency', m: ['8', 'LTS', '2014'] },
    { tag: 'CONCEPT', n: 'JEPs', h: 'A JEP is the design document for one change',
      p: ['Every significant change to the JDK is described by a **JDK Enhancement Proposal (JEP)**: a numbered page on openjdk.org with a summary, goals, non-goals, motivation, description and risks. JEP 286 introduced `var`, JEP 395 made records final, JEP 444 delivered virtual threads, JEP 512 made compact source files final in Java 25. A JEP moves through states: **Draft → Candidate → Proposed to Target → Targeted → Integrated → Completed**.',
        'Reading the JEP is the fastest way to learn a new feature properly: it says what problem the authors were solving and, just as useful, what they decided not to do. The specification side (the Java Language Specification and the Java SE API) is approved through the **Java Community Process (JCP)**, with one umbrella JSR per Java SE release.'],
      c: ['tip', 'In an interview, quoting the JEP number is not needed, but knowing the motivation section of a feature is impressive.'], on: ['jep'], f: [['jep', 'feat', 'good', 'targeted to']], note: 'JEP 444: Virtual Threads   ·   Status: Closed / Delivered   ·   Release: 21', m: ['21', 'JEP 444', '2023'] },
    { tag: 'CONCEPT', n: 'Preview', h: 'Preview features: complete, but not yet permanent',
      p: ['A **preview feature** (JEP 12) is a new language or VM feature that is fully specified and implemented but can still change. It ships in a release so that developers can try it and give feedback, typically for one to four releases, and then becomes **final** (permanent) or is withdrawn. String templates were previewed in 21 and 22, then removed in 23: preview really means “may change or disappear”.',
        'Preview features are off by default. You must opt in at compile time and at run time: `javac --release 25 --enable-preview Main.java`, then `java --enable-preview Main`. The compiler marks the class file (minor version `0xFFFF`) so that it only runs on exactly that release with the flag. Never ship preview features to production.'],
      c: ['warn', 'Code that uses a preview feature compiles and runs only on that exact Java release, and only with --enable-preview.'], on: ['jep', 'feat'], v: 'Java 12: JEP 12', note: 'javac --release 25 --enable-preview Main.java   ·   java --enable-preview Main', m: ['25', 'preview', '2025'] },
    { tag: 'CONCEPT', n: 'Incubator', h: 'Incubator modules: experimental APIs in jdk.incubator.*',
      p: ['Preview is for language and VM features. New **APIs** that need real-world feedback ship as **incubator modules** (JEP 11) with names starting `jdk.incubator`. The HTTP client incubated in Java 9 and 10 and became `java.net.http` in Java 11. The **Vector API** (`jdk.incubator.vector`) has incubated since Java 16 and is still incubating, waiting for Project Valhalla’s value classes.',
        'An incubator module is not resolved by default: compile and run with `--add-modules jdk.incubator.vector`, and the JVM prints a warning that you are using an incubating module. Its package name changes when it graduates, so incubator code always needs edits later. The third label is **experimental**, used for VM features such as early versions of the ZGC collector behind `-XX:+UnlockExperimentalVMOptions`.'],
      table: [['Label', 'Applies to', 'Turn on with', 'Example'], ['Final', 'anything', 'nothing', 'records (16)'], ['Preview', 'language & VM features', '`--enable-preview`', 'string templates (21–22, removed)'], ['Incubator', 'APIs (modules)', '`--add-modules jdk.incubator.x`', 'Vector API (16 →)'], ['Experimental', 'VM features', '`-XX:+UnlockExperimentalVMOptions`', 'ZGC in 11']],
      c: ['key', 'Preview = language feature, needs --enable-preview. Incubator = API module, needs --add-modules.'], on: ['jep'], note: 'java --add-modules jdk.incubator.vector App.java   → WARNING: Using incubator modules', m: ['16', 'incubator', '2021'] },
    { tag: 'CASE', n: 'Modern Java', h: 'Case: what each release since 10 gave you',
      p: ['The releases since 10 are smaller, but together they rebuilt the language. **10**: `var`. **11**: `HttpClient`, `String.isBlank/strip/lines`, single-file launch. **14**: `switch` expressions, helpful `NullPointerException` messages. **15**: text blocks. **16**: records, pattern matching for `instanceof`. **17**: sealed classes. **21**: virtual threads, record patterns, pattern matching for `switch`, sequenced collections.',
        '**22**: unnamed variables `_`, the foreign function and memory API, multi-file source launch. **24**: stream gatherers, and virtual threads no longer pin carriers inside `synchronized`. **25**: compact source files with instance `main`, module import declarations, flexible constructor bodies, scoped values. Module M17 walks every release one by one with runnable code.'],
      table: [['Release', 'Language', 'Library & VM'], ['10–11', '`var`, `var` in lambdas', '`HttpClient`, `String` helpers'], ['14–17', 'switch expressions, text blocks, records, sealed', 'helpful NPEs'], ['21', 'record patterns, pattern `switch`', 'virtual threads, sequenced collections'], ['22–25', '`_`, compact source files, module imports', 'FFM API, gatherers, scoped values']],
      c: ['tip', 'For an interview, know the headline features of 8, 11, 17, 21 and 25 cold. The releases in between can be looked up.'], on: ['feat', 'lts'], note: '10 var · 14 switch expr · 15 text blocks · 16 records · 17 sealed · 21 virtual threads · 25 compact source', m: ['21', 'final', '2023'] },
    { tag: 'CONCEPT', n: 'Version strings', h: 'Reading 21.0.5+11-LTS',
      p: ['Since Java 9 (JEP 223, refined by JEP 322 in Java 10) a version string has the form `$FEATURE.$INTERIM.$UPDATE.$PATCH+$BUILD-$OPT`. In `21.0.5+11-LTS`: feature release **21**, interim **0** (always 0 so far), update **5** (the fifth quarterly update), build **11**, and optional text `LTS`. Trailing zero parts are dropped, so the first release of 21 is plain `21`. Before Java 9 the scheme was `1.8.0_412`: “1.8” meant Java 8.',
        'Code can read and compare versions with `Runtime.version()` and `Runtime.Version.parse`, which return a `Runtime.Version` with `feature()`, `interim()`, `update()` and `patch()`. Compare versions with `compareTo` on that object, never as strings: as text `"17.0.13"` sorts before `"17.0.9"` because the character `1` is less than `9`.'],
      c: ['warn', 'Never compare version strings with String.compareTo. Parse them and compare the numbers.'], on: ['upd'], v: 'Java 9: JEP 223', note: 'Runtime.Version.parse("21.0.5+11-LTS") → feature 21, update 5, build 11', m: ['21.0.5', 'update', '2024'] },
    { tag: 'TRADE-OFF', n: 'Which version', h: 'Trade-off: newest release or latest LTS?',
      p: ['A **non-LTS** release (22, 23, 24, 26, 27) gets the newest features and performance work, but you must upgrade every six months to keep receiving security fixes. That is realistic for a team with good tests and a container build, and some companies do exactly that. An **LTS** release lets you upgrade every two to four years, at the cost of waiting for features.',
        'For a new service in late 2026 the default answer is **Java 25**, the newest LTS, unless a framework you depend on does not support it yet; **Java 21** is the safe choice for conservative environments. Staying on 8 or 11 is a risk, not a strategy: free updates from most vendors end, and libraries drop support (Spring Boot 3 already requires 17).'],
      c: ['key', 'Choose the newest LTS that your frameworks support, and plan the next upgrade before support ends.'], on: ['lts'], dim: ['feat'], note: 'new service, late 2026: Java 25 LTS   ·   conservative: Java 21   ·   legacy: plan off 8/11', m: ['25', 'LTS', '2025'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “Which Java version do you use and why?”',
      p: ['A strong answer has three parts. **What**: “We run Java 21 in production, built with Temurin.” **Why**: “It is an LTS, so we get quarterly security updates without changing versions, and Spring Boot 3 supports it.” **What we use from it**: “Records for DTOs, pattern matching for `switch` on sealed types, and virtual threads for our blocking I/O services.”',
        'Then show you know the road ahead: “Java 25 is the current LTS; we are testing our services on it because of compact object headers and scoped values.” If you are on Java 8, say so honestly and describe the migration plan. Interviewers value knowing why far more than being on the newest version.'],
      c: ['tip', 'Version + support reason + three features you actually use + the upgrade plan. That is the whole answer.'], on: ['lts', 'feat'], note: 'Java 21 (LTS, Temurin) → records, pattern switch, virtual threads → testing 25', m: ['21', 'LTS', '2023'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the release model in one table',
      p: ['Java started as Oak in 1991 and shipped as 1.0 in 1996. Java 5 and 8 changed everyday code the most; 9 added modules and ended the era of multi-year releases. Since Java 10 there is a feature release every March and September, update releases every quarter, and an LTS every two years: **8, 11, 17, 21, 25**.',
        'New language features arrive as **preview** (`--enable-preview`), new APIs as **incubator** modules (`--add-modules`), each described by a **JEP**. Version strings read `feature.interim.update.patch+build`; compare them with `Runtime.Version`, never as text.'],
      table: [['Term', 'Meaning'], ['Feature release', 'every March & September since Java 10'], ['Update release', 'quarterly fixes only: `21.0.5`'], ['LTS', 'years of vendor updates: 8, 11, 17, 21, 25'], ['Preview', 'finished but changeable; `--enable-preview`'], ['Incubator', 'experimental API module `jdk.incubator.*`'], ['JEP', 'numbered design document for one change']],
      c: ['key', 'Pick the newest LTS your stack supports, and know the headline features of 8, 11, 17, 21 and 25.'], on: ['jep', 'feat', 'lts', 'upd'], note: 'JEP → preview → final in a feature release → LTS → quarterly updates', m: ['25', 'LTS', '2025'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `public class Main {
    static boolean isLts(int v) {
        return v == 8 || v == 11 || (v >= 17 && (v - 17) % 4 == 0);
    }

    static String released(int v) {          // six-month cadence since Java 10
        int year = 2018 + (v - 10) / 2;
        return (v % 2 == 0 ? "March " : "September ") + year;
    }

    public static void main(String[] args) {
        for (int v : new int[] {10, 11, 17, 21, 24, 25, 26, 27, 29}) {
            System.out.printf("Java %-3d %-15s %s%n", v, released(v), isLts(v) ? "LTS" : "");
        }

        Runtime.Version v = Runtime.Version.parse("21.0.5+11-LTS");
        System.out.println("feature=" + v.feature() + " interim=" + v.interim()
                + " update=" + v.update() + " build=" + v.build().orElse(0)
                + " opt=" + v.optional().orElse("-"));

        String a = "17.0.13", b = "17.0.9";
        System.out.println("as text:    " + a + (a.compareTo(b) > 0 ? " > " : " < ") + b);
        int cmp = Runtime.Version.parse(a).compareTo(Runtime.Version.parse(b));
        System.out.println("as version: " + a + (cmp > 0 ? " > " : " < ") + b);
    }
}`, out: `Java 10  March 2018
Java 11  September 2018  LTS
Java 17  September 2021  LTS
Java 21  September 2023  LTS
Java 24  March 2025
Java 25  September 2025  LTS
Java 26  March 2026
Java 27  September 2026
Java 29  September 2027  LTS
feature=21 interim=0 update=5 build=11 opt=LTS
as text:    17.0.13 < 17.0.9
as version: 17.0.13 > 17.0.9` },
  codes: [
    { title: 'SHELL', name: 'preview.sh', note: 'Turning on preview features and incubator modules. Both flags are needed at compile time and at run time.', src: `# which Java is on the PATH?
java -version
#   openjdk version "25.0.1" 2025-10-21 LTS

# preview feature: opt in when compiling AND when running
javac --release 25 --enable-preview Main.java
java --enable-preview Main

# single-file launch with a preview feature
java --enable-preview --source 25 Main.java

# incubator API module
java --add-modules jdk.incubator.vector VectorDemo.java
#   WARNING: Using incubator modules: jdk.incubator.vector` },
  ],
  quiz: [
    ['How often does OpenJDK ship a feature release since Java 10?', ['Every year', 'Every six months', 'Every three years'], 1, 'March and September, every year.'],
    ['Which of these is an LTS release?', ['Java 22', 'Java 23', 'Java 21'], 2, 'LTS releases: 8, 11, 17, 21, 25.'],
    ['What must you pass to compile and run code that uses a preview feature?', ['--enable-preview', '--add-modules preview', 'Nothing, preview is on by default'], 0, 'Preview features are off by default; opt in at compile time and run time.'],
  ],
  cheat: ['1991 Oak → 1996 Java 1.0 → 2004 Java 5 (generics) → 2014 Java 8 (lambdas) → 2017 Java 9 (modules).', 'Since Java 10: feature release every March (even) and September (odd); updates every quarter.', 'LTS: 8, 11, 17, 21, 25; every two years since 17 (next 29 in 2027).', 'Preview (JEP 12): language/VM feature, `--enable-preview` at javac and java; may change or be removed.', 'Incubator (JEP 11): API module `jdk.incubator.*`, `--add-modules`.', 'JEP = design doc for one change: Draft → Candidate → Targeted → Integrated → Completed.', 'Version `21.0.5+11-LTS` = feature.interim.update+build-opt; compare with `Runtime.Version`, not strings.'],
}),
'jdk-jre-jvm': lesson({
  min: 22,
  learn: ['Define the JVM, the JRE and the JDK and say what each contains', 'Separate the Java SE specification from implementations such as HotSpot, OpenJ9 and GraalVM', 'Compare the main distributions (Temurin, Oracle JDK, Corretto, Zulu, GraalVM) and their support terms', 'Explain why there is no separate JRE download since Java 11 and what jlink replaced it with', 'Install and switch between several JDKs with SDKMAN, jenv or winget, and fix JAVA_HOME mix-ups', 'Answer “JDK vs JRE vs JVM” in an interview in under a minute'],
  met: ['Layer', 'Contains', 'Used by'],
  boxes: [['jvm', 'JVM', 'chip', 'runs bytecode'], ['jre', 'JRE', 'layers', 'JVM + class library'], ['jdk', 'JDK', 'tool', 'JRE + javac, jar, jlink …'], ['dist', 'Distribution', 'folder', 'Temurin, Corretto, Oracle …']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'JDK ⊃ JRE ⊃ JVM', c: ['JVM: HotSpot', 'JRE: + java.base, java.sql …', 'JDK: + javac, jar, jshell'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Do you install the JDK, the JRE or “Java”?',
      p: ['A beginner downloads “Java”, and an interviewer asks for the difference between the **JDK**, the **JRE** and the **JVM**. The three names describe layers that nest inside each other. The **JVM** runs bytecode. The **JRE** is a JVM plus the standard class library, which is everything needed to *run* a program. The **JDK** is a JRE plus the tools to *build* one: `javac`, `jar`, `jshell`, `jlink` and many more.',
        'Then there are **distributions**: Eclipse Temurin, Oracle JDK, Amazon Corretto, Azul Zulu, Microsoft, Red Hat, GraalVM. They are builds of the same OpenJDK source with different licences and support terms. This lesson sorts out the layers, the vendors, and how to keep several JDKs on one machine without confusing your build.'],
      c: ['key', 'JDK ⊃ JRE ⊃ JVM. Developers install a JDK; a server only needs a runtime.'], on: ['jvm', 'jre', 'jdk'], f: [['jdk', 'jre', 'good', 'contains'], ['jre', 'jvm', 'good', 'contains']], note: 'JDK = JRE + tools   ·   JRE = JVM + class library   ·   JVM = runs bytecode', m: ['JDK', 'all three', 'developers'] },
    { tag: 'THEORY', n: 'The JVM', h: 'Theory: the JVM is a specification and many implementations',
      p: ['The **Java Virtual Machine Specification** (JVMS) defines an abstract machine: the class-file format, the bytecode instruction set, the runtime data areas, loading, linking and initialisation. It says nothing about which garbage collector or JIT compiler to use. Any program that loads class files and executes them with the specified behaviour is a JVM.',
        'The JVM everyone means by default is **HotSpot**, the OpenJDK implementation, named after its strategy of finding hot code and compiling it. Others exist: **Eclipse OpenJ9** (from IBM, smaller memory footprint), **GraalVM** (HotSpot with the Graal JIT, plus native images), and embedded or browser JVMs such as the CheerpJ runtime this course runs in. The JVM does not know about Java the language: Kotlin, Scala and Groovy compile to the same class files.'],
      c: ['key', 'The JVM runs class files, not Java source. Any language that compiles to class files runs on it.'], on: ['jvm'], note: 'JVMS: class-file format + bytecode + runtime areas   ·   HotSpot, OpenJ9, GraalVM implement it', m: ['JVM', 'interpreter + JIT + GC', 'every app'] },
    { tag: 'CONCEPT', n: 'The JRE', h: 'The JRE: a JVM plus the Java SE class library',
      p: ['A JVM alone cannot run `System.out.println`: that call needs `java.lang.System`, `java.io.PrintStream` and hundreds of other classes. The **Java Runtime Environment** is the JVM plus the **Java SE class library** (`java.base`, `java.sql`, `java.net.http`, `java.logging` …), plus native libraries and configuration such as the security policy and the time-zone database.',
        'Historically you installed a JRE on every desktop and server that ran Java, and the JDK only on developer machines. In JDK 8 the JDK even contained a complete JRE in a `jre/` subfolder. The launcher `java` lives in the JRE, because running a program is a runtime job; `javac` does not, because compiling is a development job.'],
      c: ['tip', 'If a machine only runs a prebuilt JAR, it needs a runtime, not a JDK.'], on: ['jre', 'jvm'], f: [['jre', 'jvm', 'good', 'contains']], o: { mem: { c: ['JVM: HotSpot', 'JRE: + java.base, java.sql …'], hl: [1] } }, note: 'JRE = JVM + java.base + java.sql + java.logging + … + launcher `java`', m: ['JRE', 'JVM + library', 'servers'] },
    { tag: 'CONCEPT', n: 'The JDK', h: 'The JDK: everything in the JRE plus the developer tools',
      p: ['The **Java Development Kit** adds the tools in its `bin` folder. `javac` compiles, `jar` packages, `javadoc` builds API docs, `jshell` is the REPL, `javap` disassembles class files, `jdb` is a command-line debugger, `jlink` builds custom runtimes, `jpackage` builds installers. For production diagnosis there are `jcmd`, `jstack`, `jmap`, `jstat` and `jfr` (Flight Recorder), which you will meet in module M28.',
        'The JDK also ships the `jdk.*` modules those tools are built from, such as `jdk.compiler` (the javac API, usable from code via `ToolProvider`) and `jdk.jshell`. Because the JDK is a superset, you can run every program with it. The reason not to ship it to production is size and attack surface, not compatibility.'],
      table: [['Tool', 'Job', 'Lesson'], ['`javac`', 'compile .java → .class', 'first-program'], ['`java`', 'launch the JVM', 'first-program'], ['`jar`', 'package classes into a JAR', 'jar-javap-jshell'], ['`javap`', 'disassemble class files', 'jar-javap-jshell'], ['`jshell`', 'interactive REPL', 'jar-javap-jshell'], ['`jlink`, `jpackage`', 'custom runtime, installer', 'jar-javap-jshell'], ['`jdb`', 'command-line debugger', 'ide-debugging'], ['`jcmd`, `jstack`, `jfr`', 'diagnose a running JVM', 'M28']],
      c: ['key', 'Everything you need to build Java is in the JDK’s bin folder; the IDE just calls these tools for you.'], on: ['jdk'], f: [['jdk', 'jre', 'good', 'contains']], o: { mem: { c: ['JVM: HotSpot', 'JRE: + java.base, java.sql …', 'JDK: + javac, jar, jshell'], hl: [2] } }, note: 'JAVA_HOME/bin: java javac jar javadoc javap jshell jlink jpackage jdb jcmd jstack jfr …', m: ['JDK', 'JRE + tools', 'developers'] },
    { tag: 'VERSION', n: 'No more JRE', h: 'Since Java 11 there is no official JRE download: you jlink one',
      p: ['Java 9 split the platform into **modules** (`java.base`, `java.sql`, `java.desktop` …) and replaced the old `rt.jar` with a compressed `lib/modules` image. That made a fixed, one-size JRE pointless: an application can declare exactly which modules it needs and **`jlink`** can assemble a runtime containing only those. From Java 11 Oracle stopped offering a separate JRE download, and the JDK no longer contains a `jre/` folder.',
        'Some vendors still publish JRE-style packages for convenience: Eclipse Temurin has `jre` builds and container images such as `eclipse-temurin:21-jre`. Those are simply a JDK with the development tools left out. For the smallest image, run `jdeps --print-module-deps app.jar` and feed the result to `jlink --add-modules`.'],
      c: ['tip', 'The modern “JRE” is whatever runtime jlink builds for your app, or a vendor’s jre package.'], on: ['jdk', 'jre'], dim: ['jvm'], v: 'Java 9: modules · Java 11: no Oracle JRE', note: 'jlink --add-modules java.base,java.sql --output myruntime  → a runtime with just those modules', m: ['runtime', 'chosen modules', 'containers'] },
    { tag: 'THEORY', n: 'Spec vs build', h: 'Theory: specification, reference implementation, certified builds',
      p: ['Java SE is defined by three specifications: the **Java Language Specification** (what source code means), the **JVM Specification** (what class files mean) and the **Java SE API specification** (the class library contract), approved per release through the Java Community Process. **OpenJDK** is the open-source project that implements them; it is the reference implementation, licensed under GPLv2 with the Classpath Exception.',
        'A vendor builds the OpenJDK source, adds packaging, installers and support, and runs the **TCK** (Technology Compatibility Kit, also called the JCK), tens of thousands of tests that prove the build conforms. A TCK-certified build may call itself Java SE compatible. That is why Temurin, Corretto and Oracle JDK behave the same for your code: same source, same tests.'],
      c: ['key', 'OpenJDK is the source; distributions are certified builds of it. Your code does not care which one runs it.'], on: ['dist'], f: [['dist', 'jdk', 'good', 'builds']], note: 'JLS + JVMS + API spec  →  OpenJDK source  →  vendor build  →  TCK passed  →  distribution', m: ['spec', 'JLS · JVMS · API', 'vendors'] },
    { tag: 'CONCEPT', n: 'Distributions', h: 'The distributions you will meet',
      p: ['**Eclipse Temurin** (from the Adoptium working group, formerly AdoptOpenJDK) is the most common free choice. **Amazon Corretto** is free with long support and is the default on AWS. **Azul Zulu**, the **Microsoft Build of OpenJDK**, the **Red Hat build of OpenJDK**, **BellSoft Liberica** and **SapMachine** are other free builds, with paid support available from their vendors.',
        '**Oracle JDK** has been free to use under the No-Fee Terms and Conditions licence since Java 17, for each release until a year after the next LTS; after that, updates need an Oracle subscription. **Oracle’s OpenJDK builds** on jdk.java.net are GPL but only updated for six months. The practical rule: pick one free LTS build with a clear update policy, usually Temurin or Corretto, and use it everywhere.'],
      table: [['Distribution', 'From', 'Cost', 'Note'], ['Temurin', 'Eclipse Adoptium', 'free', 'most common; JDK and JRE builds'], ['Corretto', 'Amazon', 'free', 'default on AWS'], ['Zulu', 'Azul', 'free / paid support', 'many platforms and old versions'], ['Oracle JDK', 'Oracle', 'free (NFTC) for a while, then paid', 'commercial support'], ['jdk.java.net', 'Oracle', 'free (GPL)', 'only 6 months of updates'], ['GraalVM', 'Oracle / community', 'free', 'Graal JIT + native-image']],
      c: ['tip', 'For a team, the important choice is not the vendor but having one vendor and a routine for quarterly updates.'], on: ['dist'], note: 'winget install EclipseAdoptium.Temurin.21.JDK   ·   sdk install java 21.0.5-amzn', m: ['Temurin', 'OpenJDK build', 'most teams'] },
    { tag: 'CONCEPT', n: 'GraalVM & OpenJ9', h: 'GraalVM and OpenJ9: different engines, same Java',
      p: ['**GraalVM** replaces HotSpot’s C2 JIT with the **Graal compiler**, written in Java, and adds **`native-image`**: ahead-of-time compilation of an application and the parts of the JDK it uses into a single native executable. A native image starts in milliseconds and uses far less memory, which suits serverless functions and CLI tools. The cost: a long build, and a **closed-world** assumption, so reflection, dynamic proxies and resources must be declared at build time. Spring Boot 3 and Quarkus generate that configuration for you.',
        '**Eclipse OpenJ9** (shipped by IBM as Semeru) is a different JVM implementation with its own garbage collectors and JIT, known for a smaller footprint and fast startup through shared class caches. Your bytecode runs unchanged on it, but tuning flags differ: HotSpot `-XX:` options do not all apply.'],
      c: ['warn', 'A native image does not run bytecode at all, so reflection it cannot see at build time fails at run time.'], on: ['jvm', 'dist'], note: 'native-image -jar app.jar   →   ./app (starts in ~50 ms, no JIT warm-up)', m: ['GraalVM', 'Graal JIT + AOT', 'serverless'] },
    { tag: 'PROBLEM', n: 'Two Javas', h: 'Problem: `java -version` says 17, but Maven builds with 21',
      p: ['A machine with several JDKs has two independent settings. **`PATH`** decides which `java` and `javac` run when you type them in a shell. **`JAVA_HOME`** is read by Maven, Gradle, IDEs and many scripts to find the JDK. If they point at different installs, `java -version` and `mvn -v` disagree, and you get errors such as `UnsupportedClassVersionError: class file version 65.0, this version only recognizes up to 61.0`: compiled for 21, run on 17.',
        'Diagnose in three commands: `java -version` (what PATH finds), `where java` on Windows or `which -a java` on Linux and macOS (every java on the PATH, in order), and `mvn -v` (which shows the Java home Maven uses). Fix by setting `JAVA_HOME` to the JDK folder and putting `%JAVA_HOME%\\bin` (or `$JAVA_HOME/bin`) first on PATH.'],
      c: ['warn', 'UnsupportedClassVersionError always means: compiled with a newer Java than the one running it.'], bad: ['jdk'], on: ['dist'], note: 'class file version 65.0 (Java 21) vs runtime up to 61.0 (Java 17) → UnsupportedClassVersionError', m: ['17 vs 21', 'PATH ≠ JAVA_HOME', 'build'] },
    { tag: 'SOLUTION', n: 'Version managers', h: 'Solution: let a version manager switch JDKs',
      p: ['**SDKMAN!** (Linux, macOS, WSL) installs and switches JDKs: `sdk list java`, `sdk install java 21.0.5-tem`, `sdk use java 25.0.1-tem` for this shell, `sdk default java 21.0.5-tem` for all shells. A `.sdkmanrc` file in a project records the version, and `sdk env` applies it. **jenv** manages JDKs you installed yourself: `jenv add /path/to/jdk`, then `jenv local 21` writes `.java-version` for that directory.',
        'On Windows use `winget install EclipseAdoptium.Temurin.25.JDK` (or Scoop) and set `JAVA_HOME`. Inside builds, prefer **toolchains**: Gradle’s `java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }` or Maven’s toolchains plugin, so the build picks the right JDK no matter what the shell has. Combined with `javac --release 21`, the output is the same on every machine.'],
      c: ['key', 'Pin the JDK in the project (toolchain, .sdkmanrc or .java-version), not in each developer’s memory.'], on: ['dist', 'jdk'], note: 'sdk install java 21.0.5-tem   ·   sdk use java 25.0.1-tem   ·   jenv local 21', m: ['SDKMAN', 'per shell / project', 'developers'] },
    { tag: 'CASE', n: 'Containers', h: 'Case: choosing a base image for a container',
      p: ['A Spring Boot service is built in CI with a full JDK, but the image that runs in production needs only a runtime. A common pattern is a **multi-stage Dockerfile**: stage one uses `eclipse-temurin:21-jdk` to run the build, stage two copies the JAR onto `eclipse-temurin:21-jre`. The runtime image is smaller, pulls faster, and has no compiler for an attacker to use.',
        'To go further, add a `jlink` step: `jdeps --print-module-deps` lists the modules the app uses, `jlink --add-modules … --strip-debug --no-man-pages --no-header-files` builds a runtime with only those, and the final stage copies it onto a minimal OS image. Module M54 builds such images; here the point is that the JRE idea survives as “the smallest runtime your app needs”.'],
      c: ['tip', 'Build with a JDK, run with a runtime: a JRE image or a jlinked one.'], on: ['jre', 'jdk'], f: [['jdk', 'jre', 'good', 'build → run']], note: 'FROM eclipse-temurin:21-jdk AS build … FROM eclipse-temurin:21-jre  COPY --from=build app.jar', m: ['JRE image', 'runtime only', 'production'] },
    { tag: 'TRADE-OFF', n: 'Which build', h: 'Trade-off: JIT on HotSpot or a native image?',
      p: ['**HotSpot with JIT** starts slower (class loading, interpretation, warm-up) but reaches excellent **peak performance**, because the JIT optimises using real run-time profiles. It supports everything: reflection, dynamic class loading, agents. That is the right default for long-running services.',
        'A **GraalVM native image** starts almost instantly and needs much less memory, but peak throughput is usually lower without profile-guided optimisation, builds take minutes, and dynamic features need configuration. Choose it for short-lived processes (functions, CLIs) or very dense deployments. Java’s own answer to startup, **Project Leyden**, adds ahead-of-time class loading and linking caches to HotSpot from Java 24 (JEP 483), keeping full compatibility.'],
      c: ['key', 'Long-running service: HotSpot. Starts thousands of times a day: consider native image or AOT caches.'], on: ['jvm', 'dist'], v: 'Java 24: JEP 483 AOT cache', note: 'HotSpot: slow start, best peak   ·   native-image: instant start, smaller peak, closed world', m: ['HotSpot', 'JIT', 'services'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “JDK vs JRE vs JVM?”',
      p: ['Say it in layers. “The **JVM** is the virtual machine that loads class files and executes bytecode, with an interpreter, JIT compilers and a garbage collector. The **JRE** is the JVM plus the Java SE class library: what you need to run Java programs. The **JDK** is the JRE plus development tools such as `javac`, `jar`, `jshell` and `jlink`: what you need to build them.”',
        'Then add the modern detail that shows you are current: “Since Java 9 the platform is modular and since 11 there is no separate JRE download from Oracle; you use `jlink` to build a runtime with just the modules you need, or a vendor’s JRE image. All the distributions, Temurin, Corretto, Oracle JDK, are builds of OpenJDK that pass the TCK.”'],
      c: ['tip', 'Three layers, one sentence each, then jlink and distributions: that answer covers every follow-up.'], on: ['jvm', 'jre', 'jdk', 'dist'], note: 'JVM runs bytecode · JRE = JVM + library · JDK = JRE + tools · jlink builds runtimes', m: ['all', 'layers', 'interview'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: layers, vendors and versions',
      p: ['The JVM executes class files; HotSpot, OpenJ9 and GraalVM are implementations of one specification. The JRE adds the class library; the JDK adds the tools. Since Java 9 the library is modular, and since 11 runtimes are assembled with `jlink` or taken from a vendor’s JRE package.',
        'Distributions are TCK-certified builds of OpenJDK: Temurin, Corretto, Zulu, Microsoft, Red Hat, Oracle JDK, GraalVM. Keep several JDKs sane with `JAVA_HOME`, a version manager and build toolchains, and recognise `UnsupportedClassVersionError` as a compile-newer, run-older mismatch.'],
      table: [['Term', 'Contains', 'You need it to'], ['JVM', 'class loader, runtime areas, interpreter, JIT, GC', 'execute bytecode'], ['JRE', 'JVM + Java SE class library', 'run programs'], ['JDK', 'JRE + javac, jar, jshell, jlink, jcmd …', 'build programs'], ['Distribution', 'a certified OpenJDK build + support', 'install any of the above'], ['jlink runtime', 'only the modules your app uses', 'ship small images']],
      c: ['key', 'Build with a JDK, run on the smallest runtime that has your modules, and pin the version in the project.'], on: ['jvm', 'jre', 'jdk', 'dist'], note: 'JDK ⊃ JRE ⊃ JVM   ·   Temurin / Corretto / Oracle = builds of OpenJDK', m: ['JDK', 'all three', 'everyone'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Reads specification properties that every certified JVM reports identically, then parses version strings in the styles vendors use.', src: `import java.util.List;

public class Main {
    enum Layer { JVM, JRE, JDK }
    record Tool(String name, Layer from, String job) {}

    public static void main(String[] args) {
        System.out.println(System.getProperty("java.vm.specification.name"));
        System.out.println(System.getProperty("java.specification.name"));
        System.out.println("vendor reported: " + (System.getProperty("java.vendor") != null));

        List<Tool> tools = List.of(
            new Tool("java", Layer.JRE, "launch a program"),
            new Tool("keytool", Layer.JRE, "manage keys and certificates"),
            new Tool("javac", Layer.JDK, "compile source to bytecode"),
            new Tool("jar", Layer.JDK, "package classes"),
            new Tool("jshell", Layer.JDK, "try code interactively"),
            new Tool("jlink", Layer.JDK, "build a custom runtime"));
        for (Tool t : tools) System.out.printf("%-8s %-4s %s%n", t.name(), t.from(), t.job());

        for (String s : List.of("21.0.5+11-LTS", "21.0.5.11.1", "25")) {
            Runtime.Version v = Runtime.Version.parse(s);
            System.out.println(s + " -> feature " + v.feature() + ", update " + v.update() + ", parts " + v.version());
        }
    }
}`, out: `Java Virtual Machine Specification
Java Platform API Specification
vendor reported: true
java     JRE  launch a program
keytool  JRE  manage keys and certificates
javac    JDK  compile source to bytecode
jar      JDK  package classes
jshell   JDK  try code interactively
jlink    JDK  build a custom runtime
21.0.5+11-LTS -> feature 21, update 5, parts [21, 0, 5]
21.0.5.11.1 -> feature 21, update 5, parts [21, 0, 5, 11, 1]
25 -> feature 25, update 0, parts [25]` },
  codes: [
    { title: 'SHELL', name: 'jdks.sh', note: 'Finding which Java runs, and switching between installed JDKs.', src: `# which java does the shell find, and which does Maven use?
java -version
which -a java          # Windows: where java
mvn -v                 # prints "Java version: …, runtime: <JAVA_HOME>"

# SDKMAN (Linux, macOS, WSL)
sdk list java
sdk install java 21.0.5-tem
sdk use java 25.0.1-tem        # this shell only
sdk default java 21.0.5-tem    # every new shell
sdk env init                   # writes .sdkmanrc for the project

# Windows
winget install EclipseAdoptium.Temurin.25.JDK
setx JAVA_HOME "C:\\Program Files\\Eclipse Adoptium\\jdk-25.0.1.8-hotspot"` },
  ],
  quiz: [
    ['What does the JDK add on top of the JRE?', ['A faster JVM', 'Development tools such as javac, jar and jshell', 'The garbage collector'], 1, 'JDK = JRE + tools.'],
    ['What does UnsupportedClassVersionError mean?', ['The class was compiled for a newer Java than the one running it', 'The class has a syntax error', 'The JAR is corrupted'], 0, 'The class-file major version is higher than the JVM supports.'],
    ['Which tool builds a custom runtime containing only chosen modules?', ['jar', 'jpackage', 'jlink'], 2, 'jlink assembles a runtime image from modules.'],
  ],
  cheat: ['JVM: runs class files (interpreter + JIT + GC). Implementations: HotSpot, OpenJ9, GraalVM.', 'JRE = JVM + Java SE class library. JDK = JRE + javac, jar, javadoc, jshell, javap, jlink, jpackage, jdb, jcmd, jfr.', 'Java 9 modules; since 11 no Oracle JRE: build one with `jlink`, or use a vendor jre image.', 'Distributions = TCK-certified OpenJDK builds: Temurin, Corretto, Zulu, Microsoft, Red Hat, Oracle JDK (NFTC since 17), GraalVM.', 'GraalVM native-image: AOT, instant start, closed world (declare reflection).', 'PATH picks `java` in the shell; JAVA_HOME is used by Maven, Gradle, IDEs. Mismatch → UnsupportedClassVersionError.', 'SDKMAN: `sdk install/use/default java 21.0.5-tem`; jenv: `jenv local 21`; Gradle/Maven toolchains pin the JDK per build.'],
}),
'first-program': lesson({
  min: 25,
  learn: ['Compile with `javac` and run with `java`, and say what each step produces and reads', 'Write a correct `main` method and explain every word of its signature', 'Lay out packages in folders and compile into a separate output folder with `-d`', 'Explain the classpath: default, `-cp`, `CLASSPATH`, separators, wildcards and first-match-wins', 'Fix “Could not find or load main class” and “cannot find symbol” from the cause up', 'Use `--release N` to build for an older Java correctly'],
  met: ['Files', 'Classes', 'Classpath entries'],
  boxes: [['src', 'Source', 'doc', 'Main.java'], ['javac', 'javac', 'gear', 'compiler'], ['cls', 'Class files', 'folder', 'out/com/acme/…'], ['jvm', 'java', 'play', 'loads via classpath']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BUILD', c: ['src/com/acme/app/Main.java', 'out/com/acme/app/Main.class'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What happens between typing `Main.java` and seeing output?',
      p: ['An IDE hides it behind a green arrow, but every Java program goes through the same two commands. **`javac Main.java`** reads source and writes **`Main.class`**, a file of bytecode. **`java Main`** starts a JVM, finds the class `Main` on the **classpath**, loads it, and calls its `main` method. Two programs, two different inputs: the compiler reads files, the launcher looks up classes by name.',
        'Nearly every “it works in the IDE but not on the command line” problem comes from not knowing what those commands look for. This lesson does it by hand: one class, then packages and folders, then the classpath with libraries, and finally `--release` for building against an older Java. Build tools in module M30 automate exactly these steps.'],
      c: ['key', 'javac turns files into class files; java turns a class name into a running program.'], on: ['src', 'javac', 'cls', 'jvm'], f: [['src', 'javac', 'good', 'read'], ['javac', 'cls', 'good', 'write'], ['cls', 'jvm', 'good', 'load']], note: 'javac Main.java   →   Main.class   →   java Main   →   Hello, world!', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Source files', h: 'A source file: the public class gives the file its name',
      p: ['A `.java` file is a **compilation unit**: an optional `package` line, then `import` lines, then type declarations. At most one top-level type may be `public`, and if one is, the file must be named after it exactly, including case: `public class Main` lives in `Main.java`. Otherwise javac reports “class Main is public, should be declared in a file named Main.java”.',
        'A file may hold several non-public top-level classes, and each class may contain nested classes. Names are case-sensitive everywhere: on Windows the file system may not care that you saved `main.java`, but javac does. The convention every codebase follows is one top-level class per file, named in UpperCamelCase.'],
      c: ['warn', 'public class Main must be in Main.java: same spelling, same case.'], on: ['src'], note: 'Main.java:  package …;  import …;  public class Main { … }  class Helper { … }', m: ['1', '2', '0'] },
    { tag: 'CONCEPT', n: 'javac', h: '`javac` writes one class file per class, nested ones included',
      p: ['`javac Main.java` parses the file, resolves every name, type-checks, and writes bytecode. Each class gets its own file: `Main.class`, a nested `static class Greeter` becomes `Main$Greeter.class`, an anonymous class becomes `Main$1.class`, and a lambda gets no file at all (it is spun up at run time through `invokedynamic`). Without options, class files land next to the source.',
        'javac stops on **errors** (no class files for broken code) and continues on **warnings**. Turn on more warnings with `-Xlint:all`, and make them fatal with `-Werror` in CI. If `Main` uses a class `Util` from `Util.java` in the same folder, javac finds and compiles it automatically, because it searches the **sourcepath** (by default the classpath) for sources too.'],
      c: ['tip', 'Seeing Main$1.class or Main$Greeter.class is normal: the JVM has no nested classes, so javac flattens them into separate files.'], on: ['javac', 'cls'], f: [['javac', 'cls', 'good', '1 file per class']], o: { mem: { c: ['Main.class', 'Main$Greeter.class', 'Main$1.class (anonymous)'], hl: [1] } }, note: 'javac -Xlint:all Main.java   →   Main.class  Main$Greeter.class  Main$1.class', m: ['1', '3', '0'] },
    { tag: 'CONCEPT', n: 'java', h: '`java` takes a class name, not a file name',
      p: ['`java Main` means: start a JVM, find the class named `Main`, load it, and invoke `public static void main(String[] args)`. Everything after the class name becomes `args`: `java Main Ada "two words"` gives `args = ["Ada", "two words"]`. Unlike C, `args[0]` is the first argument, not the program name. Options for the JVM itself, such as `-Xmx512m` or `-cp`, go **before** the class name.',
        '`java Main.class` fails, because the launcher looks for a class called `Main.class` (a class `class` in package `Main`). The program ends when `main` returns and no non-daemon threads are left, with exit status 0, or earlier with `System.exit(n)`. An uncaught exception prints a stack trace and exits with status 1.'],
      c: ['warn', 'java Main, never java Main.class. JVM options go before the class name, program arguments after it.'], on: ['jvm'], f: [['cls', 'jvm', 'good', 'by class name']], note: 'java -Xmx256m Main Ada "two words"   →   args = [Ada, two words]', m: ['1', '1', '1'] },
    { tag: 'THEORY', n: 'main', h: 'Theory: every word of `public static void main(String[] args)`',
      p: ['**`public`**: the launcher calls it from outside the class. **`static`**: it is called before any object exists, so it belongs to the class. **`void`**: the program’s result is its exit status, set with `System.exit`, not a return value. **`main`**: the name the launcher looks for. **`String[] args`**: the command-line arguments; `String... args` is equivalent, and the parameter name is free.',
        'Get one word wrong and javac is happy but the launcher complains: “Main method not found in class Main, please define the main method as: public static void main(String[] args)”. Java 21 began relaxing these rules as a preview, and Java 25 made **instance main methods** final: `void main()` with no `public`, `static` or parameter is allowed. The lesson after next covers that; libraries and frameworks still use the classic form.'],
      table: [['Word', 'Why', 'If wrong'], ['`public`', 'callable by the launcher', 'main method not found (before 25)'], ['`static`', 'no object needed', 'main method not found (before 25)'], ['`void`', 'exit code via `System.exit`', 'main method not found'], ['`String[] args`', 'command-line arguments', 'main method not found (before 25)']],
      c: ['key', 'The compiler does not check main; the launcher does, when you run the class.'], on: ['jvm'], v: 'Java 25: instance main', note: 'public static void main(String[] args)   ≡   public static void main(String... args)', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Packages', h: 'Packages: a namespace that must match the folder',
      p: ['`package com.acme.app;` at the top of a file puts its classes in that package. The class’s real name is now the **fully qualified name** `com.acme.app.Main`, and that is the name `java` needs. Package names are lowercase reversed domains, so two companies’ `Main` classes never collide. Classes without a `package` line are in the **unnamed package**, fine for experiments, never for real code: other packages cannot import from it.',
        'Packages map to directories: the class `com.acme.app.Main` must be found at `com/acme/app/Main.class` under a classpath root. For source, the convention (enforced by build tools) is the same structure: `src/main/java/com/acme/app/Main.java`. Packages also control access: members without `public`, `protected` or `private` are visible only inside their package.'],
      c: ['key', 'The fully qualified name com.acme.app.Main means file com/acme/app/Main.class under a classpath root.'], on: ['src', 'cls'], o: { mem: { c: ['src/com/acme/app/Main.java', 'out/com/acme/app/Main.class', 'name: com.acme.app.Main'], hl: [2] } }, note: 'package com.acme.app;  →  com/acme/app/Main.class  →  java -cp out com.acme.app.Main', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Output with -d', h: '`-d out` keeps class files out of the source tree',
      p: ['`javac -d out src/com/acme/app/Main.java src/com/acme/app/Util.java` writes `out/com/acme/app/Main.class` and `out/com/acme/app/Util.class`: javac creates the package folders under `out` for you. Source and output stay separate, so cleaning is `rm -r out` and version control never sees class files.',
        'To compile a whole tree, list the files: `javac -d out $(find src -name "*.java")` on Linux, or put the file names in a text file and pass `@sources.txt` (an **argument file**, which also works on Windows). Then run with the output folder as the classpath: `java -cp out com.acme.app.Main`. Maven does the same with `target/classes`, Gradle with `build/classes/java/main`.'],
      c: ['tip', 'Always compile with -d into a separate folder; the classpath then points at that folder.'], on: ['javac', 'cls'], f: [['javac', 'cls', 'good', '-d out']], note: 'javac -d out @sources.txt   →   out/com/acme/app/*.class', m: ['2', '2', '1'] },
    { tag: 'THEORY', n: 'Classpath', h: 'Theory: the classpath is a search list of folders and JARs',
      p: ['The **classpath** tells the JVM (and javac) where to look for classes that are not part of the JDK. It is a list of entries: directories (roots of package trees) and JAR files. To load `com.acme.app.Main`, the application class loader tries each entry **in order**, looking for `com/acme/app/Main.class`, and takes the **first** match. JDK classes such as `java.util.List` come from the runtime image, not the classpath.',
        'Set it with `-cp`, `-classpath` or `--class-path`. If none is given, the `CLASSPATH` environment variable is used, and if that is unset the default is `.`, the current directory. Entries are separated by **`;` on Windows** and **`:` on Linux and macOS**. A `lib/*` entry means every JAR in `lib` (quote it so the shell does not expand it).'],
      table: [['Form', 'Meaning'], ['`-cp out`', 'one directory root'], ['`-cp out;lib/gson.jar`', 'Windows: folder, then a JAR'], ['`-cp out:lib/gson.jar`', 'Linux/macOS: same'], ['`-cp "out:lib/*"`', 'folder plus every JAR in lib'], ['no `-cp`, no `CLASSPATH`', 'current directory `.`']],
      c: ['key', 'The classpath is searched in order and the first match wins: two versions of a class means the earlier one silently loads.'], on: ['cls', 'jvm'], f: [['cls', 'jvm', 'good', 'search in order']], o: { mem: { c: ['1. out/', '2. lib/gson.jar', '3. lib/old-utils.jar'], hl: [0] } }, note: 'java -cp "out;lib/*" com.acme.app.Main      (Windows ;   Linux/macOS :)', m: ['2', '5', '3'] },
    { tag: 'PROBLEM', n: 'Main not found', h: 'Problem: “Error: Could not find or load main class”',
      p: ['This message means the launcher could not find a class file matching the name you gave, using the classpath it had. Four causes cover almost every case. You typed a file name (`java Main.class` or `java src/Main`). You left out the package (`java Main` for a class in `com.acme.app`). The classpath points to the wrong folder (you are inside `out/com/acme/app` and running from there). Or `CLASSPATH` is set globally and `.` is not in it.',
        'Work through it mechanically: what is the fully qualified name (look at the `package` line)? Which folder is the package root (the one containing `com`)? Then run `java -cp <root> <fully.qualified.Name>`. A different message, “Main method not found in class”, means the class loaded fine and the problem is the `main` signature.'],
      c: ['warn', 'Could not find or load main class = wrong name or wrong classpath. Main method not found = wrong signature.'], bad: ['jvm'], on: ['cls'], note: 'cd out/com/acme/app && java Main   ✗      java -cp out com.acme.app.Main   ✓', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Libraries', h: 'Compiling and running against a library JAR',
      p: ['Using a library means putting its JAR on the classpath **twice**: when compiling, so javac can check your calls (`javac -cp lib/gson-2.11.0.jar -d out …`), and when running, so the JVM can load its classes (`java -cp "out;lib/gson-2.11.0.jar" com.acme.app.Main`). Forget it at compile time and you get `error: package com.google.gson does not exist`; forget it at run time and you get `NoClassDefFoundError: com/google/gson/Gson`.',
        'An `import` statement does not load or include anything: it only lets you write `Gson` instead of `com.google.gson.Gson` in this file. `java.lang` is imported automatically. If two imports offer the same simple name, such as `java.util.Date` and `java.sql.Date`, import one and fully qualify the other. Managing dozens of JARs and their versions by hand is what Maven and Gradle exist for.'],
      c: ['key', 'Compile-time classpath and run-time classpath are separate: a library must be on both.'], on: ['javac', 'jvm'], f: [['cls', 'javac', 'good', 'compile cp'], ['cls', 'jvm', 'good', 'run cp']], note: 'compile: package does not exist   ·   run: NoClassDefFoundError → JAR missing from that classpath', m: ['2', '40', '2'] },
    { tag: 'VERSION', n: '--release', h: '`--release N`: build on a new JDK for an older Java',
      p: ['A library that must run on Java 17 can still be built with JDK 25: `javac --release 17 …`. The flag does three things. It rejects language features newer than 17, writes class files with major version 61, and, most importantly, compiles against the **Java 17 API**, so calling a method added later (such as `List.getFirst()` from 21) is a compile error instead of a `NoSuchMethodError` in production.',
        'The older flags `-source 17 -target 17` only do the first two, which is why javac warns “bootstrap class path not set in conjunction with -source 17”. Always use `--release` (Java 9+). In Maven that is `<maven.compiler.release>17</maven.compiler.release>`; in Gradle, `options.release = 17` or a toolchain.'],
      c: ['key', '--release N checks language, bytecode version and API. -source/-target check only the first two.'], on: ['javac'], v: 'Java 9: --release', note: 'javac --release 17 Main.java   →   List.getFirst() is a compile error (added in 21)', m: ['1', '1', '1'] },
    { tag: 'CASE', n: 'Build tool layout', h: 'Case: the same steps inside Maven and Gradle',
      p: ['Open any Maven project and you will recognise everything above. Sources live in `src/main/java/<package folders>`, tests in `src/test/java`. `mvn compile` runs javac with `-d target/classes`, `--release` from the POM, and a classpath built from the declared dependencies in `~/.m2/repository`. `mvn exec:java` or the packaged JAR then runs it with the runtime classpath.',
        'Knowing the raw commands pays off when something breaks: `mvn dependency:build-classpath` prints the exact classpath, and `mvn -X` shows the javac command line. When an IDE says a class is not found but the command line works, compare the two classpaths. Module M30 goes deep on Maven and Gradle.'],
      c: ['tip', 'Build tools generate javac and java command lines. When a build misbehaves, ask it to print them.'], on: ['src', 'javac', 'cls'], note: 'src/main/java/com/acme/app/Main.java  →  mvn compile  →  target/classes/com/acme/app/Main.class', m: ['many', 'many', '30'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What happens when you run `java -cp out com.acme.app.Main`?”',
      p: ['Walk the pipeline. “The launcher starts a JVM and creates the system class loader with `out` as the classpath. It asks the loader for `com.acme.app.Main`; the loader delegates to its parents (platform, bootstrap), which do not have it, then looks for `out/com/acme/app/Main.class`. The class is loaded, verified, linked and initialised, which runs static initialisers.”',
        '“Then the launcher looks up `public static void main(String[])` and calls it on the main thread with the remaining arguments. Classes `main` uses are loaded lazily, the first time they are needed, from the same classpath. The JVM exits when the last non-daemon thread ends or `System.exit` is called.” The last lesson of this module draws that pipeline as the JVM architecture.'],
      c: ['tip', 'Classpath → class loader → load, link, initialise → find main → run → exit. Mention lazy loading.'], on: ['cls', 'jvm'], f: [['cls', 'jvm', 'good', 'load → link → init → main']], note: 'start JVM → app class loader(cp=out) → load com.acme.app.Main → static init → main(args)', m: ['1', '1', '1'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the commands and their errors',
      p: ['`javac` reads files and writes one class file per class; `-d` chooses the output root and builds the package folders; `--release N` targets an older Java safely. `java` reads a fully qualified class name, searches the classpath in order, and calls `public static void main(String[] args)`.',
        'Packages are namespaces that must match folders. The classpath defaults to `.`, is set with `-cp`, uses `;` on Windows and `:` elsewhere, and is needed at both compile time and run time. Each common error points at one of these facts.'],
      table: [['Message', 'Cause'], ['class X is public, should be declared in a file named X.java', 'file name ≠ public class name'], ['cannot find symbol / package does not exist', 'library missing from compile classpath, or typo'], ['Could not find or load main class', 'wrong class name, missing package, wrong `-cp`'], ['Main method not found in class', 'wrong `main` signature'], ['NoClassDefFoundError', 'class present at compile time, missing at run time'], ['UnsupportedClassVersionError', 'compiled for newer Java than the runtime']],
      c: ['key', 'Know which command reads files and which reads class names, and every error message tells you what to fix.'], on: ['src', 'javac', 'cls', 'jvm'], note: 'javac --release 21 -d out -cp lib/* @sources.txt   ·   java -cp "out:lib/*" com.acme.app.Main', m: ['2', '2', '2'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'One source file, three class files. The program prints the names the JVM uses for each class.', src: `import java.util.Arrays;

public class Main {
    static class Greeter {
        String greet(String who) { return "Hello, " + who + "!"; }
    }

    public static void main(String[] args) {
        System.out.println(new Greeter().greet(args.length > 0 ? args[0] : "world"));
        System.out.println("args:    " + Arrays.toString(args));

        Runnable task = new Runnable() {
            public void run() { }
        };
        System.out.println("class:   " + Main.class.getName());
        System.out.println("package: \\"" + Main.class.getPackageName() + "\\"");
        System.out.println("nested:  " + Greeter.class.getName());
        System.out.println("anon:    " + task.getClass().getName());
        System.out.println("String:  " + String.class.getName() + " in " + String.class.getPackageName());
    }
}`, out: `Hello, world!
args:    []
class:   Main
package: ""
nested:  Main$Greeter
anon:    Main$1
String:  java.lang.String in java.lang` },
  codes: [
    { title: 'SHELL', name: 'build.sh', note: 'A packaged program compiled into out/ and run with a library on the classpath. On Windows use ; instead of : between entries.', src: `# layout
#   src/com/acme/app/Main.java     (package com.acme.app;)
#   src/com/acme/app/Util.java
#   lib/gson-2.11.0.jar

javac --release 21 -d out -cp lib/gson-2.11.0.jar src/com/acme/app/*.java
ls out/com/acme/app            # Main.class  Util.class

java -cp "out:lib/*" com.acme.app.Main Ada
# Windows:  java -cp "out;lib/*" com.acme.app.Main Ada

# common mistakes
java Main.class                # Could not find or load main class Main.class
java -cp out Main              # Could not find or load main class Main (package missing)
java -cp out com.acme.app.Main # NoClassDefFoundError: com/google/gson/Gson (lib missing)` },
  ],
  quiz: [
    ['Which command runs the class `Main` in package `com.acme`, compiled into `out`?', ['java out/com/acme/Main.class', 'java -cp out com.acme.Main', 'java com/acme/Main.java'], 1, 'java takes a fully qualified class name and a classpath root.'],
    ['What is the classpath when neither -cp nor CLASSPATH is set?', ['The JDK’s lib folder', 'The current directory', 'Empty'], 1, 'The default is `.`.'],
    ['Why prefer `--release 17` over `-source 17 -target 17`?', ['It also checks you only use the Java 17 API', 'It is faster', 'It enables preview features'], 0, '--release compiles against the target release’s API signatures.'],
  ],
  cheat: ['`javac -d out --release 21 -cp lib/* @sources.txt` → one .class per class (Outer$Inner, Outer$1).', '`java [jvm options] -cp out com.acme.app.Main [args]`: class name, never a file name.', '`public static void main(String[] args)`; args[0] is the first argument. Instance `void main()` final in 25.', 'Public class X ↔ file X.java. Package com.acme.app ↔ folder com/acme/app.', 'Classpath: dirs + JARs, searched in order, first match wins; default `.`; `;` Windows, `:` Unix; `lib/*` = all JARs.', 'Library must be on the compile classpath (else “package does not exist”) and the run classpath (else NoClassDefFoundError).', 'import = naming shortcut only; java.lang is imported automatically.'],
}),
'jar-javap-jshell': lesson({
  min: 25,
  learn: ['Package classes into a JAR, list and extract it, and explain what a JAR really is', 'Write a manifest with Main-Class and Class-Path, and know what `java -jar` ignores', 'Read bytecode with `javap -c -p -v` to see what javac generated', 'Use JShell to try APIs quickly, with its main commands', 'Find dependencies and JDK-internal use with `jdeps`', 'Build a custom runtime with `jlink` and a native installer with `jpackage`'],
  met: ['Files', 'Modules', 'Tool'],
  boxes: [['cls', 'Class files', 'folder', 'out/com/acme/…'], ['jar', 'JAR', 'layers', 'ZIP + manifest'], ['tool', 'JDK tools', 'tool', 'javap · jshell · jdeps'], ['rt', 'Runtime image', 'chip', 'jlink · jpackage']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'app.jar', c: ['META-INF/MANIFEST.MF', 'com/acme/app/Main.class', 'com/acme/app/Util.class', 'config.properties'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'You have a folder of class files. How do you ship it?',
      p: ['After `javac -d out` you have a tree of `.class` files. Nobody ships a folder: you package it as a **JAR**, perhaps with its libraries, perhaps with a trimmed Java runtime, perhaps as a native installer. Along the way you want to look inside class files, try an API without writing a whole program, and find out which modules and JDK internals your code depends on.',
        'The JDK has a tool for each job, all in `$JAVA_HOME/bin`: **`jar`** packages, **`javap`** disassembles, **`jshell`** is an interactive REPL, **`jdeps`** analyses dependencies, **`jlink`** builds runtimes and **`jpackage`** builds installers. Maven and Gradle wrap most of them, but the raw tools are how you debug what the wrappers produced.'],
      c: ['key', 'jar packages, javap inspects, jshell experiments, jdeps analyses, jlink and jpackage ship.'], on: ['cls', 'jar', 'tool', 'rt'], f: [['cls', 'jar', 'good', 'jar'], ['jar', 'rt', 'good', 'jlink / jpackage']], note: 'out/ → jar → app.jar → jlink → runtime → jpackage → App.msi', m: ['3', '1', 'all'] },
    { tag: 'CONCEPT', n: 'A JAR', h: 'A JAR is a ZIP file with a manifest',
      p: ['A **Java ARchive** is an ordinary ZIP file: you can open `app.jar` with any unzip tool. Inside are class files in their package folders, resources such as `config.properties` or templates, and an optional `META-INF/` folder with the **manifest** (`META-INF/MANIFEST.MF`) plus, for signed JARs, signature files. A JAR on the classpath behaves exactly like a folder: the loader looks up `com/acme/app/Main.class` inside it.',
        'The `jar` tool uses long options (`--create`, `--file`, `--list`, `--extract`, `--update`) or the classic tar-like letters: `jar cf app.jar -C out .` creates from the contents of `out`, `jar tf app.jar` lists, `jar xf app.jar` extracts. The `-C out .` part means “change into out and add everything”, so paths inside the JAR start at the package root, not at `out/`.'],
      table: [['Command', 'Does'], ['`jar --create --file app.jar -C out .`', 'create from the contents of out'], ['`jar cf app.jar -C out .`', 'same, short form'], ['`jar tf app.jar`', 'list entries'], ['`jar xf app.jar`', 'extract here'], ['`jar uf app.jar extra.txt`', 'add or replace a file']],
      c: ['warn', 'Forget -C out and every entry starts with out/, so no class is found at its package path.'], on: ['cls', 'jar'], f: [['cls', 'jar', 'good', '-C out .']], o: { mem: { c: ['META-INF/MANIFEST.MF', 'com/acme/app/Main.class', 'com/acme/app/Util.class', 'config.properties'], hl: [1, 2] } }, note: 'jar --create --file app.jar -C out .   ·   jar tf app.jar', m: ['4', '1', 'jar'] },
    { tag: 'CONCEPT', n: 'Manifest', h: 'The manifest: Main-Class, Class-Path and friends',
      p: ['`MANIFEST.MF` is a text file of `Name: value` lines. **`Main-Class: com.acme.app.Main`** makes the JAR executable: `java -jar app.jar` starts that class. **`Class-Path: lib/gson-2.11.0.jar lib/slf4j-api.jar`** adds space-separated JARs, resolved relative to the JAR’s own location. Others: `Manifest-Version`, `Created-By`, `Implementation-Version` (readable via `Package.getImplementationVersion()`), `Multi-Release`, `Add-Opens`, `Launcher-Agent-Class`.',
        'The format is fussy: lines are at most 72 bytes (longer values continue on the next line, which starts with one space) and the file must end with a newline, or the last attribute is silently ignored. Let the tool write it: `jar --create --file app.jar --main-class com.acme.app.Main -C out .`, or pass your own with `--manifest my.mf`.'],
      c: ['warn', 'A hand-written manifest without a final newline loses its last line, often the Main-Class.'], on: ['jar'], o: { mem: { c: ['Manifest-Version: 1.0', 'Main-Class: com.acme.app.Main', 'Class-Path: lib/gson-2.11.0.jar'], hl: [1] } }, note: 'jar --create --file app.jar --main-class com.acme.app.Main -C out .   ·   java -jar app.jar', m: ['4', '1', 'jar'] },
    { tag: 'PROBLEM', n: 'java -jar', h: 'Problem: `java -jar` ignores `-cp` and `CLASSPATH`',
      p: ['With `java -jar app.jar`, the JAR itself **is** the classpath, plus whatever its manifest’s `Class-Path` lists. Any `-cp` option and the `CLASSPATH` variable are ignored without a warning. So `java -cp lib/gson.jar -jar app.jar` still fails with `NoClassDefFoundError: com/google/gson/Gson` if the manifest does not mention Gson.',
        'There are four fixes. List the libraries in `Class-Path` and ship them next to the JAR. Run without `-jar`: `java -cp "app.jar:lib/*" com.acme.app.Main`. Build a **fat (uber) JAR** that unpacks every dependency into one JAR (Maven Shade, Gradle Shadow), watching for clashing `META-INF/services` files. Or use **Spring Boot’s executable JAR**, which nests the library JARs under `BOOT-INF/lib/` and starts through its own `JarLauncher` class loader.'],
      c: ['key', 'java -jar uses only the JAR and its manifest Class-Path. -cp is silently ignored.'], bad: ['jar'], on: ['cls'], note: 'java -cp lib/gson.jar -jar app.jar   →   NoClassDefFoundError (the -cp is ignored)', m: ['1', '1', 'java'] },
    { tag: 'CONCEPT', n: 'javap', h: '`javap`: read what javac actually generated',
      p: ['`javap` prints a class file in readable form. Plain `javap -cp out com.acme.app.Main` lists public members. **`-p`** includes private members, **`-c`** shows the bytecode of each method, **`-v`** (verbose) adds the constant pool, flags, `max_stack`, `max_locals` and the class-file version, and **`-s`** shows internal type signatures such as `(Ljava/lang/String;)I`.',
        'It works on class files, JARs and JDK classes alike: `javap java.lang.Record` shows the methods every record inherits. When a language feature feels like magic, `javap -c -p` shows the trick: compiler-generated (synthetic) methods, bridge methods for generics, the `values()` method of an enum, and the private `lambda$main$0` methods that hold lambda bodies.'],
      c: ['tip', 'When you wonder what a feature costs, compile a three-line example and read javap -c -p.'], on: ['tool', 'cls'], f: [['cls', 'tool', 'good', 'javap -c -p']], note: 'javap -c -p -cp out com.acme.app.Main   ·   javap -v … | findstr major', m: ['1', '0', 'javap'] },
    { tag: 'CASE', n: 'javap reveals', h: 'Case: three things javap shows you',
      p: ['**Autoboxing**: `List<Integer> xs; xs.add(5);` compiles to `invokestatic Integer.valueOf(int)`, and `int y = xs.get(0);` to `invokevirtual Integer.intValue()`. That is where the hidden `NullPointerException` from unboxing comes from. **Strings in `switch`**: javac switches on `hashCode()` first, then confirms with `equals()`.',
        '**String concatenation**: since Java 9 (JEP 280) `"a" + x + "b"` compiles to a single `invokedynamic makeConcatWithConstants`, so the JVM picks the concatenation strategy at run time, instead of a hard-coded `StringBuilder` chain. **Lambdas** compile to a private static method plus an `invokedynamic` to `LambdaMetafactory`, which is why lambdas create no `Main$1.class` file.'],
      table: [['Source', 'javap -c shows'], ['`xs.add(5)`', '`Integer.valueOf(int)` (boxing)'], ['`switch (s) { case "a" … }`', '`hashCode()` lookup, then `equals()`'], ['`"n=" + n`', '`invokedynamic makeConcatWithConstants`'], ['`x -> x * 2`', '`lambda$main$0` + `invokedynamic LambdaMetafactory`']],
      c: ['key', 'javap turns “Java magic” into concrete method calls, which is exactly what interviewers probe.'], on: ['tool'], v: 'Java 9: JEP 280', note: '"n=" + n   →   invokedynamic #7, 0  // makeConcatWithConstants:(I)Ljava/lang/String;', m: ['1', '0', 'javap'] },
    { tag: 'CONCEPT', n: 'JShell', h: 'JShell: the Java REPL',
      p: ['**JShell** (Java 9, JEP 222) runs Java snippets interactively: type `jshell`, then `2 + 3` and see `$1 ==> 5`. No class, no `main`, and semicolons are optional for single expressions. Results without a name are stored in scratch variables `$1`, `$2` …; you can declare variables, methods and whole classes, and redefine them later. Common packages such as `java.util`, `java.io` and `java.util.stream` are imported at startup.',
        'Commands start with a slash: `/vars`, `/methods`, `/types`, `/imports`, `/list` (your snippets), `/edit 3`, `/save s.jsh`, `/open s.jsh`, `/reset`, `/exit`. Tab completes names and shows signatures; Shift+Tab then `i` adds an import. `jshell --class-path lib/gson.jar` makes a library available, and `jshell --enable-preview` lets you try preview features.'],
      table: [['Command', 'Does'], ['`/vars`, `/methods`, `/types`', 'list what you declared'], ['`/list`', 'show snippets with ids'], ['`/edit 3`', 'edit snippet 3'], ['`/save f.jsh`, `/open f.jsh`', 'save or load a session'], ['`/env --class-path x.jar`', 'add a library'], ['`/reset`, `/exit`', 'start over, quit']],
      c: ['tip', 'Use JShell to check an API’s behaviour in seconds: "a,b,,c".split(",") answers itself.'], on: ['tool'], v: 'Java 9: JEP 222', note: 'jshell> "a,b,,c".split(",")   $1 ==> String[4] { "a", "b", "", "c" }', m: ['0', '1', 'jshell'] },
    { tag: 'CONCEPT', n: 'jdeps', h: '`jdeps`: who depends on what',
      p: ['`jdeps` reads class files or JARs and reports their dependencies by package or module. `jdeps -summary app.jar` prints one line per dependency (`app.jar -> java.base`, `app.jar -> gson-2.11.0.jar`). **`jdeps --jdk-internals app.jar`** lists uses of internal JDK APIs such as `sun.misc.Unsafe` together with the suggested replacement: the first command to run before a Java upgrade.',
        '**`jdeps --print-module-deps --ignore-missing-deps app.jar`** prints a comma-separated list of the JDK modules the application needs, for example `java.base,java.logging,java.sql`. That list is exactly the input `jlink --add-modules` wants. Add `--multi-release 21` for multi-release JARs and `--class-path "lib/*"` so that library dependencies are analysed too.'],
      c: ['key', 'jdeps --jdk-internals before an upgrade; jdeps --print-module-deps before jlink.'], on: ['tool', 'jar'], f: [['jar', 'tool', 'good', 'jdeps']], note: 'jdeps --print-module-deps --ignore-missing-deps app.jar   →   java.base,java.logging,java.sql', m: ['1', '3', 'jdeps'] },
    { tag: 'CONCEPT', n: 'jlink', h: '`jlink`: a runtime with only the modules you need',
      p: ['`jlink` assembles a **runtime image**: a folder with `bin/java`, the JVM and only the modules you name, plus the modules they require. `jlink --add-modules java.base,java.logging,java.sql --output runtime --strip-debug --no-man-pages --no-header-files` builds one. Run your app with `runtime/bin/java -jar app.jar`. A runtime with just `java.base` is several times smaller than a full JDK.',
        'For a **modular** application you can link your own modules in too and add a launcher script: `jlink --module-path mods --add-modules com.acme.app --launcher app=com.acme.app/com.acme.app.Main --output image`. A non-modular JAR still works with a runtime built from the `jdeps` module list. `--compress zip-6` (Java 21+ syntax) shrinks the image further, at a small startup cost.'],
      c: ['tip', 'jdeps tells jlink what to include; the result is the modern replacement for a JRE.'], on: ['rt'], f: [['tool', 'rt', 'good', 'jlink']], v: 'Java 9: JEP 282', note: 'jlink --add-modules $(jdeps --print-module-deps app.jar) --output runtime --strip-debug', m: ['1', '3', 'jlink'] },
    { tag: 'CONCEPT', n: 'jpackage', h: '`jpackage`: a native installer with its own Java inside',
      p: ['`jpackage` (incubator in Java 14, final in **Java 16**, JEP 392) turns an application into a platform installer: `.msi` or `.exe` on Windows (needs the WiX toolset installed), `.dmg` or `.pkg` on macOS, `.deb` or `.rpm` on Linux. It runs `jlink` internally, so the user does not need Java installed. `--type app-image` produces just the folder, without an installer.',
        'A typical call: `jpackage --input target --main-jar app.jar --main-class com.acme.app.Main --name Invoicer --app-version 1.2.0 --type msi --win-shortcut`. It builds only for the platform it runs on, so CI needs one job per operating system. For desktop and internal tools this replaces the old Java Web Start; servers use containers instead.'],
      c: ['warn', 'jpackage builds for the OS it runs on only: a Windows installer needs a Windows build machine.'], on: ['rt'], v: 'Java 16: JEP 392', note: 'jpackage --input target --main-jar app.jar --name Invoicer --type msi', m: ['1', '3', 'jpackage'] },
    { tag: 'VERSION', n: 'Multi-release JARs', h: 'Multi-release JARs: one JAR, version-specific classes',
      p: ['A library that wants to use a newer API on newer Javas, but still run on older ones, can ship a **multi-release JAR** (Java 9, JEP 238). The manifest says `Multi-Release: true`; the normal classes sit at the root, and replacements live under `META-INF/versions/21/com/acme/Util.class`. Running on Java 21 or later, the loader picks the versioned class; older JVMs ignore the folder.',
        'Create one with `jar --create --file lib.jar -C classes . --release 21 -C classes21 .`. Tools must be told about it (`jdeps --multi-release 21`, `javap --multi-release 21`). Multi-release JARs are mostly a library author’s tool; application JARs simply target one release.'],
      c: ['tip', 'META-INF/versions/N lets one JAR carry Java-N-specific classes; older JVMs never see them.'], on: ['jar'], v: 'Java 9: JEP 238', note: 'META-INF/versions/21/com/acme/Util.class   overrides   com/acme/Util.class   on Java 21+', m: ['2', '1', 'jar'] },
    { tag: 'TRADE-OFF', n: 'How to ship', h: 'Trade-off: thin JAR, fat JAR, jlink image or installer?',
      p: ['A **thin JAR** plus a `lib/` folder is simple and makes Docker layers efficient (libraries change rarely, your code often), but needs a correct classpath. A **fat JAR** is one file to copy, at the cost of duplicate-file clashes and slower rebuilds. A **Spring Boot JAR** is a fat JAR done safely, and it can be unpacked into layers for containers.',
        'A **jlink image** ships the runtime too, so the target needs no Java; size and patching (you must rebuild for every Java update) are the costs. A **jpackage installer** adds the native install experience for desktop users. Servers: thin or Boot JAR in a container. Desktop and CLI tools: jlink or jpackage.'],
      table: [['Format', 'Needs Java on target?', 'Good for'], ['thin JAR + lib/', 'yes', 'containers with layers'], ['fat / Boot JAR', 'yes', 'simple deploys, Spring Boot'], ['jlink image', 'no', 'CLIs, small containers'], ['jpackage installer', 'no', 'desktop apps']],
      c: ['key', 'Servers: JAR in a container. Users’ machines: bring your own runtime with jlink or jpackage.'], on: ['jar', 'rt'], note: 'thin JAR · fat JAR · Boot JAR · jlink image · jpackage installer', m: ['1', 'all', 'choice'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What is inside a JAR and how does `java -jar` start it?”',
      p: ['“A JAR is a ZIP file of class files in package folders plus resources, with `META-INF/MANIFEST.MF`. `java -jar app.jar` opens the manifest, reads `Main-Class`, builds the classpath from the JAR itself plus any `Class-Path` entries, ignoring `-cp` and `CLASSPATH`, then loads the main class and calls `main`.”',
        'Follow-ups you should expect: how dependencies get in (Class-Path, fat JAR, Spring Boot nested JARs), how to see what is inside (`jar tf`), how to see what the compiler generated (`javap -c -p`), and how to ship without requiring Java on the target (`jlink`, `jpackage`). Mentioning `jdeps --jdk-internals` for upgrades shows real experience.'],
      c: ['tip', 'ZIP + manifest; Main-Class + Class-Path; -cp ignored; then the dependency strategies.'], on: ['jar', 'cls'], f: [['jar', 'cls', 'good', 'Main-Class']], note: 'java -jar app.jar → MANIFEST.MF → Main-Class + Class-Path → load → main()', m: ['4', '1', 'java'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the JDK tool belt',
      p: ['`jar` packages class files and resources into a ZIP with a manifest; `Main-Class` makes it runnable with `java -jar`, which uses only the JAR and its `Class-Path`. `javap -c -p -v` reveals the bytecode, constant pool and class-file version. JShell runs snippets interactively.',
        '`jdeps` finds internal-API use and the modules you need; `jlink` builds a trimmed runtime from them; `jpackage` wraps everything in a native installer. Multi-release JARs carry version-specific classes for libraries.'],
      table: [['Tool', 'Since', 'Key flags'], ['`jar`', '1.1', '`--create --file x.jar --main-class C -C out .`, `tf`, `xf`'], ['`javap`', '1.0', '`-c` code, `-p` private, `-v` verbose, `-s` signatures'], ['`jshell`', '9', '`/vars /list /edit /save /open /reset /exit`'], ['`jdeps`', '8', '`-summary`, `--jdk-internals`, `--print-module-deps`'], ['`jlink`', '9', '`--add-modules`, `--output`, `--strip-debug`, `--launcher`'], ['`jpackage`', '16', '`--input --main-jar --type msi|dmg|deb`']],
      c: ['key', 'Know one command line for each tool; that is enough to package, inspect and ship any Java app.'], on: ['cls', 'jar', 'tool', 'rt'], note: 'jar → javap → jshell → jdeps → jlink → jpackage', m: ['4', '3', 'all'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Builds a small JAR in memory with java.util.jar, reads it back, and prints the manifest text the jar tool would write.', src: `import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.jar.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Manifest mf = new Manifest();
        Attributes attrs = mf.getMainAttributes();
        attrs.put(Attributes.Name.MANIFEST_VERSION, "1.0");
        attrs.put(Attributes.Name.MAIN_CLASS, "com.acme.app.Main");
        attrs.put(Attributes.Name.CLASS_PATH, "lib/gson-2.11.0.jar lib/slf4j-api.jar");

        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (JarOutputStream jar = new JarOutputStream(bytes, mf)) {
            for (String name : new String[] {"com/acme/app/Main.class", "com/acme/app/Util.class", "config.properties"}) {
                jar.putNextEntry(new JarEntry(name));
                jar.write(name.getBytes());          // stand-in content
                jar.closeEntry();
            }
        }

        try (JarInputStream in = new JarInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
            Attributes main = in.getManifest().getMainAttributes();
            System.out.println("Main-Class -> " + main.getValue("Main-Class"));
            System.out.println("Class-Path -> " + String.join(" | ", main.getValue("Class-Path").split(" ")));
            for (JarEntry e; (e = in.getNextJarEntry()) != null; ) System.out.println("entry " + e.getName());
        }

        ByteArrayOutputStream text = new ByteArrayOutputStream();
        mf.write(text);
        System.out.print(text.toString().replace("\\r\\n", "\\n"));
    }
}`, out: `Main-Class -> com.acme.app.Main
Class-Path -> lib/gson-2.11.0.jar | lib/slf4j-api.jar
entry com/acme/app/Main.class
entry com/acme/app/Util.class
entry config.properties
Manifest-Version: 1.0
Main-Class: com.acme.app.Main
Class-Path: lib/gson-2.11.0.jar lib/slf4j-api.jar` },
  codes: [
    { title: 'SHELL', name: 'tools.sh', note: 'The tool belt end to end, for a non-modular app in out/ with libraries in lib/. Use ; instead of : on Windows.', src: `# package and run
jar --create --file app.jar --main-class com.acme.app.Main -C out .
jar tf app.jar
java -jar app.jar                      # -cp would be ignored here
java -cp "app.jar:lib/*" com.acme.app.Main

# inspect
javap -c -p -cp out com.acme.app.Main
javap -v -cp out com.acme.app.Main | grep major     # major version: 65

# experiment
jshell --class-path "lib/*"
#   jshell> var gson = new com.google.gson.Gson()
#   jshell> /vars
#   jshell> /exit

# analyse, trim, ship
jdeps --jdk-internals --class-path "lib/*" app.jar
MODS=$(jdeps --print-module-deps --ignore-missing-deps --class-path "lib/*" app.jar)
jlink --add-modules "$MODS" --output runtime --strip-debug --no-man-pages --no-header-files
runtime/bin/java -cp "app.jar:lib/*" com.acme.app.Main
jpackage --input dist --main-jar app.jar --main-class com.acme.app.Main --name Invoicer --type app-image` },
  ],
  quiz: [
    ['What is a JAR file technically?', ['A ZIP archive with class files, resources and an optional manifest', 'A native executable', 'A compressed Java source file'], 0, 'Any unzip tool can open it.'],
    ['What does `java -jar app.jar` do with a `-cp` option?', ['Adds it before the JAR', 'Ignores it', 'Fails with an error'], 1, 'With -jar the classpath is the JAR plus its manifest Class-Path.'],
    ['Which command lists the JDK modules an application needs, for jlink?', ['jlink --list-modules', 'javap -modules', 'jdeps --print-module-deps'], 2, 'Its output feeds jlink --add-modules.'],
  ],
  cheat: ['JAR = ZIP: classes in package folders + resources + META-INF/MANIFEST.MF.', '`jar --create --file app.jar --main-class com.acme.Main -C out .` · `jar tf` list · `jar xf` extract.', 'Manifest: Main-Class, Class-Path (space-separated, relative to the JAR), 72-byte lines, end with a newline.', '`java -jar` ignores -cp and CLASSPATH. Dependencies: Class-Path, fat JAR (Shade), Spring Boot nested JARs, or java -cp.', '`javap -c -p -v`: bytecode, private members, constant pool, class version.', 'JShell (9): `/vars /methods /list /edit /save /open /reset /exit`, `$1` scratch vars, `--class-path`, `--enable-preview`.', '`jdeps --jdk-internals` before upgrades; `--print-module-deps` → `jlink --add-modules … --output rt --strip-debug`.', '`jpackage` (16): msi/exe/dmg/pkg/deb/rpm or app-image, bundles a jlinked runtime, builds for its own OS only.'],
}),
'single-file-compact': lesson({
  min: 22,
  learn: ['Run a program straight from source with `java Hello.java` (Java 11) and know its rules', 'Write a shebang script in Java and run it like a shell script', 'Launch a program spread over several source files without javac (Java 22)', 'Write a compact source file with an instance `void main()` (Java 25) and say what the compiler generates', 'Apply the launch protocol: which `main` runs when there are several', 'Use `IO.println` and `IO.readln`, and grow a compact file into a normal class'],
  met: ['Files', 'Ceremony words', 'Java'],
  boxes: [['file', 'Source file', 'doc', 'Main.java'], ['launch', 'Source launcher', 'play', 'compiles in memory'], ['cls', 'Implicit class', 'layers', 'named after the file'], ['main', 'main()', 'flag', 'launch protocol']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MAIN.JAVA', c: ['void main() {', '    IO.println("Hello");', '}'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does Hello World need seven concepts?',
      p: ['The classic first program is `public class Hello { public static void main(String[] args) { System.out.println("Hello"); } }`, then `javac Hello.java` and `java Hello`. Before printing one line a beginner meets classes, access modifiers, `static`, `void`, arrays, a static field `out`, and two separate tools. Experienced developers paid a smaller price: no quick scripts, a build step for a ten-line utility.',
        'Over four releases the JDK removed that ceremony step by step. **Java 11** runs a source file directly. **Java 22** runs programs spread over several source files. **Java 25** lets a file contain just methods and fields, with an instance `void main()` and a simple `IO` class. None of it changes the language for large programs: it is an on-ramp that grows into ordinary Java.'],
      c: ['key', 'Java 11: java File.java. Java 22: several files. Java 25: void main() in a compact source file.'], on: ['file', 'launch'], f: [['file', 'launch', 'good', 'java Main.java']], note: 'Java 8: javac + java + class + public static void main(String[] args) + System.out.println', m: ['1', '7', '8'] },
    { tag: 'VERSION', n: 'Source launch', h: 'Java 11: `java Hello.java` compiles in memory and runs',
      p: ['Since Java 11 (JEP 330) the `java` launcher accepts a **source file** in place of a class name: `java Hello.java Ada`. It compiles the file in memory, writes no `.class` files, loads the result and runs the **first top-level class** declared in the file, which must have a suitable `main`. Everything after the file name becomes `args`, exactly as before.',
        'The file may contain several classes, records and interfaces, and may use libraries: `java -cp lib/gson.jar Report.java`. Options go before the file name: `--source 21` to pick the language level, `--enable-preview` for preview features. The compile happens on every run, so a script pays roughly half a second to a second of start-up for javac.'],
      c: ['key', 'java Hello.java = compile in memory + run the first top-level class. No class files are written.'], on: ['file', 'launch'], f: [['file', 'launch', 'good', 'compile in memory']], v: 'Java 11: JEP 330', note: 'java Hello.java Ada   →   args = [Ada]   (no Hello.class on disk)', m: ['1', '7', '11'] },
    { tag: 'CONCEPT', n: 'Shebang', h: 'Java scripts with a shebang line',
      p: ['On Linux and macOS a source file can be an executable script. Put `#!/usr/bin/java --source 21` (or `#!/usr/bin/env -S java --source 21`) on the first line, save it **without** the `.java` extension, `chmod +x` it, and run `./report data.csv`. The launcher strips the `#!` line before compiling. `--source` is required because the file name no longer ends in `.java`.',
        'This makes Java usable for the small automation jobs usually written in Bash or Python: parsing logs, calling an HTTP API with `java.net.http.HttpClient`, renaming files with `java.nio.file`. You get static types and the whole standard library. Third-party tools such as JBang go further, adding dependency declarations in comments, but the JDK feature alone needs nothing installed beyond Java.'],
      c: ['tip', 'A shebang script must not end in .java, and needs --source N in the shebang line.'], on: ['file', 'launch'], note: '#!/usr/bin/env -S java --source 21   ·   chmod +x report   ·   ./report data.csv', m: ['1', '7', '11'] },
    { tag: 'VERSION', n: 'Multi-file launch', h: 'Java 22: a source program can span several files',
      p: ['Up to Java 21 source launch compiled exactly one file. Since **Java 22** (JEP 458) `java Prog.java` also finds other source files: when `Prog` uses a class `Helper`, the launcher looks for `Helper.java` next to it (or in package folders below the root, `com/acme/Util.java` for `com.acme.Util`) and compiles it **on demand**, in memory. Only classes actually referenced are compiled.',
        'Libraries still come from the class path: `java --class-path "libs/*" Prog.java`. This lets a small project grow from one file to a handful without introducing a build tool. When you need tests, dependency management or packaging, that is the moment to move to Maven or Gradle (module M30); the source layout you used already fits.'],
      c: ['key', 'Java 22 source launch compiles referenced classes from sibling files on demand.'], on: ['file', 'launch'], f: [['file', 'launch', 'good', 'Prog.java + Helper.java']], v: 'Java 22: JEP 458', note: 'java Prog.java   →   compiles Prog.java, then Helper.java when Prog first uses Helper', m: ['3', '7', '22'] },
    { tag: 'THEORY', n: 'Compact files', h: 'Theory: compact source files and the implicit class',
      p: ['Since **Java 25** (JEP 512, after previews in 21–24) a source file may declare methods and fields at the top level without any enclosing class. That is a **compact source file**. The compiler wraps everything in an **implicitly declared class**: `final`, extending `Object`, in the unnamed package, with a default constructor, and named after the file (so `Main.java` gives class `Main`).',
        'You cannot refer to the implicit class by name from other code, and it cannot be a library: it exists to be launched. A compact source file also **imports the whole `java.base` module** automatically, so `List`, `Map`, `Path`, `Files`, `BigDecimal` and the rest of java.base are usable without `import` lines. Normal classes, records and interfaces may still be declared in the same file and are nested in the implicit class.'],
      c: ['key', 'A compact source file is compiled into a final class named after the file, which imports all of java.base.'], on: ['cls'], f: [['file', 'cls', 'good', 'implicit class']], v: 'Java 25: JEP 512', o: { mem: { c: ['final class Main {', '    void main() { … }', '}'], hl: [0] } }, note: 'Main.java: void main() { … }   →   final class Main extends Object { void main() { … } }', m: ['1', '2', '25'] },
    { tag: 'CONCEPT', n: 'Instance main', h: 'Instance main methods: `void main()` with no static, no args',
      p: ['Java 25 also relaxed `main` itself, for **every** class, not only compact files. A main method may be an **instance** method, need not be `public` (only not `private`), and may omit the `String[]` parameter. `void main()` is the shortest. When the chosen main is an instance method, the launcher creates an object with the class’s non-private no-argument constructor and calls `main` on it.',
        'Because main is an instance method, it can call other instance methods and read instance fields directly, so a compact file reads like a script: fields at the top, helper methods, then `void main()`. Code that needs the arguments keeps the parameter: `void main(String[] args)`. The classic `public static void main(String[] args)` still works everywhere, and libraries keep using it.'],
      c: ['key', 'From Java 25 main may be non-public, non-static and parameterless; it just must not be private.'], on: ['main'], f: [['cls', 'main', 'good', 'new Main().main()']], v: 'Java 25', note: 'void main()   ·   void main(String[] args)   ·   static void main()   ·   public static void main(String[] args)', m: ['1', '2', '25'] },
    { tag: 'THEORY', n: 'Launch protocol', h: 'Theory: which `main` does the launcher choose?',
      p: ['The Java 25 **launch protocol** looks for a non-private method named `main` in the launched class (including inherited ones). If there is a `main` with a **`String[]` parameter**, it is chosen; otherwise a `main` with **no parameters** is chosen. Static or instance makes no difference to the choice. If the chosen method is static it is simply called; if it is an instance method, the class must have a non-private no-argument constructor, an instance is created, and `main` is called on it.',
        'So a class declaring both `static void main()` and `void main(String[] args)` runs the instance one with the array, which surprises people. On Java 21 to 24 the same rules needed `--enable-preview`; on Java 17 only `public static void main(String[])` is accepted, and the others give “Main method not found”.'],
      table: [['Declared', 'Java 17', 'Java 25'], ['`public static void main(String[] a)`', 'runs', 'runs'], ['`static void main()`', 'not found', 'runs'], ['`void main()`', 'not found', 'runs (new instance)'], ['both `main()` and `main(String[])`', 'only the classic one counts', '`main(String[])` wins'], ['`private void main()`', 'not found', 'not found']],
      c: ['warn', 'The String[] parameter decides, not static: main(String[]) always beats main().'], on: ['main'], v: 'Java 25: JEP 512', note: 'has main(String[])? → it   else main()   ·   instance? → new C() first', m: ['1', '2', '25'] },
    { tag: 'CONCEPT', n: 'The IO class', h: '`java.lang.IO`: println and readln without System',
      p: ['Java 25 adds the class **`java.lang.IO`** with static methods `IO.println(obj)`, `IO.print(obj)`, `IO.println()` and `IO.readln(prompt)`, plus `IO.readln()`. Because it is in `java.lang`, it needs no import anywhere. `IO.readln("Name: ")` prints the prompt, then reads one line from standard input and returns it, or `null` at end of input.',
        'Earlier previews (Java 23 and 24) imported these methods statically so you could write plain `println`. The final design dropped that: you write `IO.println`, which keeps one rule for every file. `IO` writes to `System.out` and reads `System.in`, so it combines freely with existing code. For serious console programs, `Scanner` or `BufferedReader` remain the tools.'],
      c: ['tip', 'In Java 25 it is IO.println("…"), not println("…"): the static import from the previews was removed.'], on: ['main', 'cls'], v: 'Java 25', note: 'String name = IO.readln("Name: ");   IO.println("Hello, " + name);', m: ['1', '1', '25'] },
    { tag: 'PROBLEM', n: 'Growing up', h: 'Problem: the compact file has outgrown itself',
      p: ['A compact file is perfect for a 50-line tool. At 500 lines you want a package, tests, other classes calling yours, and maybe a library from Maven Central. None of that works with an implicit class: it has no name others can use, no package, and only java.base is imported automatically.',
        'The upgrade is mechanical and deliberate: wrap the file’s contents in `class Main { … }`, add the imports you were getting from java.base (`import java.util.*;` or `import module java.base;`, which is final in Java 25), add a `package` line and move the file into its folder, then compile with `javac -d out` or a build tool. Nothing else changes, because the compact file was ordinary Java all along.'],
      c: ['key', 'Converting a compact file to a normal class is: wrap in a class, add imports, add a package.'], bad: ['cls'], on: ['file'], v: 'Java 25: JEP 511 module imports', note: 'class Main { /* old file contents */ }   +   import module java.base;   +   package com.acme.tool;', m: ['1', '7', '25'] },
    { tag: 'CASE', n: 'A real script', h: 'Case: a log summary script in one file',
      p: ['An operations engineer wants counts of `ERROR` lines per service from a log file. The compact version: `void main(String[] args) throws IOException { Map<String, Long> counts = Files.lines(Path.of(args[0])).filter(l -> l.contains(" ERROR ")).collect(Collectors.groupingBy(l -> l.split(" ")[2], TreeMap::new, Collectors.counting())); counts.forEach((s, n) -> IO.println(s + " " + n)); }`.',
        'No imports (java.base is implicit), no class, no build. `java Summary.java app.log` runs it on any machine with JDK 25. Compared with a Bash pipeline it is longer, but it handles edge cases with real types, and the same engineer can read it next year. With a shebang line it becomes `./summary app.log`.'],
      c: ['tip', 'For small file and HTTP utilities, a compact Java file plus java File.java is a real alternative to a shell script.'], on: ['file', 'launch', 'main'], note: 'java Summary.java app.log   →   billing 3   ·   orders 12   ·   search 1', m: ['1', '2', '25'] },
    { tag: 'TRADE-OFF', n: 'Launch or build', h: 'Trade-off: source launch or compile once?',
      p: ['Source launch recompiles on **every** run, adding javac’s start-up and compile time, and writes nothing to disk, so there is no incremental build and no packaged artifact. It is ideal for scripts, teaching, demos, and quick experiments where the edit-run loop matters more than milliseconds.',
        'Anything deployed, tested in CI, or run thousands of times should be compiled once and packaged: `javac` or a build tool, a JAR, maybe a container image. The good news is that the code does not change between the two worlds; only the way it is launched does.'],
      c: ['key', 'Source launch for scripts and learning; compiled and packaged for anything that ships.'], on: ['launch'], dim: ['cls'], note: 'java Tool.java: compile every run   ·   javac + jar: compile once, run many', m: ['1', '7', '22'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What changed about `main` in recent Java?”',
      p: ['“Java 11 let you run a source file directly with `java File.java`, and Java 22 extended that to multi-file programs, compiling referenced files on demand. Java 25 finalised compact source files and instance main methods (JEP 512): a file can contain just methods and fields, which the compiler wraps in an implicit final class named after the file that imports all of java.base.”',
        '“`main` can now be an instance method, non-public and without the `String[]` parameter. The launch protocol prefers a `main(String[])` over `main()`, and for an instance main it creates the object with the no-arg constructor. There is also `java.lang.IO` with `println` and `readln`. It is an on-ramp for beginners and scripts; production code keeps classes and packages.”'],
      c: ['tip', 'Name the three releases (11, 22, 25), the implicit class, the launch protocol and IO.'], on: ['file', 'launch', 'cls', 'main'], note: '11 java File.java · 22 multi-file · 25 compact source + instance main + IO', m: ['1', '2', '25'] },
    { tag: 'BRIDGE', n: 'The on-ramp', h: 'Bridge: the same program at four sizes',
      p: ['Think of one program growing. **Stage 1**: `Hello.java` containing `void main() { IO.println("Hello"); }`, run with `java Hello.java`. **Stage 2**: a few helper methods and a record in the same file, still launched from source. **Stage 3**: a second file `Parser.java` next to it, picked up by the Java 22 launcher.',
        '**Stage 4**: a `package`, a class wrapper, `javac -d out` and a JAR, which is the world of the next modules. Each stage is valid Java and nothing learned is thrown away. The rest of the course uses full programs and snippets, and the badge “Run on JDK 25+” marks examples that rely on the Java 25 features from this lesson.'],
      c: ['tip', 'Start compact, grow into classes and packages when the program asks for it.'], on: ['file', 'cls'], f: [['file', 'cls', 'good', 'grows into']], note: 'void main() → helpers + record → Prog.java + Parser.java → package + javac + jar', m: ['4', '2', '25'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: launching Java without ceremony',
      p: ['Java 11 runs a single source file in memory (`java Hello.java`), also as a shebang script with `--source`. Java 22 compiles referenced sibling files on demand. Java 25 adds compact source files, compiled into an implicit final class named after the file that imports java.base, and instance main methods with a launch protocol that prefers `main(String[])`.',
        '`IO.println` and `IO.readln` live in `java.lang`. When a compact file grows, wrap it in a class, add imports and a package, and compile it like any other code.'],
      table: [['Release', 'Feature', 'JEP'], ['11', '`java File.java` single-file launch, shebang', '330'], ['21–24', 'previews of unnamed / implicit classes', '445, 463, 477, 495'], ['22', 'multi-file source programs', '458'], ['25', 'compact source files, instance main, `IO`', '512'], ['25', '`import module java.base;`', '511']],
      c: ['key', 'Launch protocol: non-private main; main(String[]) beats main(); instance main needs a no-arg constructor.'], on: ['file', 'launch', 'cls', 'main'], note: 'java Main.java   ·   void main() { IO.println("Hi"); }', m: ['1', '2', '25'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', jdk: 25, note: 'A compact source file: no class, no imports, no static. Run it with java Main.java on JDK 25 or later.', src: `// fields and methods at the top level of the file
final List<String> names = List.of("Ada", "Linus", "Grace");

String greet(String who) {
    return "Hello, " + who + "!";
}

void main() {
    for (String n : names) IO.println(greet(n));
    IO.println("implicit class: " + getClass().getName());
    IO.println("final: " + java.lang.reflect.Modifier.isFinal(getClass().getModifiers()));
    IO.println("java.base imported: " + (names instanceof List<?>));
}`, out: `Hello, Ada!
Hello, Linus!
Hello, Grace!
implicit class: Main
final: true
java.base imported: true` },
  codes: [
    { title: 'JAVA', name: 'Main.java', jdk: 25, stdin: 'Ada\n', note: 'IO.readln prints the prompt and reads one line of standard input (here: Ada).', src: `void main() {
    String name = IO.readln("Your name: ");
    IO.println("Hello, " + name + " (" + name.length() + " letters)");
}`, out: `Your name: Hello, Ada (3 letters)` },
    { title: 'JAVA', name: 'Main.java', jdk: 25, note: 'Launch protocol: main(String[]) is preferred over main(), even though the parameterless one is static.', src: `class Main {
    static void main() {
        System.out.println("static main()");
    }

    void main(String[] args) {
        System.out.println("instance main(String[]) with " + args.length + " args");
    }
}`, out: `instance main(String[]) with 0 args` },
    { title: 'SHELL', name: 'launch.sh', note: 'Source-launch modes from Java 11 to 25.', src: `# Java 11+: single source file, compiled in memory
java Hello.java Ada
java --source 21 --enable-preview Experiment.java

# shebang script (Linux/macOS): file "report" has no .java extension
#   #!/usr/bin/env -S java --source 21
chmod +x report
./report data.csv

# Java 22+: Prog.java uses Helper (Helper.java) and com.acme.Util (com/acme/Util.java)
java --class-path "libs/*" Prog.java

# Java 25+: compact source file with void main()
java Main.java` },
  ],
  quiz: [
    ['What does `java Hello.java` do (Java 11+)?', ['Compiles the file in memory and runs its first top-level class', 'Runs an existing Hello.class', 'Creates Hello.jar'], 0, 'Source-file mode writes no class files.'],
    ['In Java 25, which `main` runs if a class declares `static void main()` and `void main(String[] args)`?', ['static void main()', 'void main(String[] args)', 'Neither: it is ambiguous'], 1, 'The String[] parameter is preferred; static or not does not matter.'],
    ['What is the class generated from a compact source file `Tool.java` called?', ['Main', 'Tool', 'It has no name at all'], 1, 'The implicit class is named after the file but cannot be referenced from code.'],
  ],
  cheat: ['Java 11 (JEP 330): `java File.java args` compiles in memory, runs the first top-level class; options before the file.', 'Shebang: `#!/usr/bin/env -S java --source 21`, file without .java, chmod +x.', 'Java 22 (JEP 458): source launch compiles referenced sibling/package files on demand; libs via --class-path.', 'Java 25 (JEP 512): compact source file = top-level methods/fields → implicit final class named after the file, imports all of java.base.', 'Instance main: non-private, may be non-static and parameterless; needs a non-private no-arg constructor.', 'Launch protocol: main(String[]) beats main(); static or instance does not matter.', '`IO.println`, `IO.print`, `IO.readln(prompt)` in java.lang (no static import in 25).', 'Grow up: wrap in a class, add imports (or `import module java.base;`), add a package, compile.'],
}),
'ide-debugging': lesson({
  min: 22,
  learn: ['Start a debug session in IntelliJ IDEA or VS Code and step through code with the keyboard', 'Read the call stack and variables, add watches and evaluate expressions while paused', 'Use conditional breakpoints, logpoints, exception breakpoints and field watchpoints', 'Change code during a session with HotSwap and Reset Frame, and know their limits', 'Attach to a remote JVM over JDWP safely', 'Explain JPDA (JVMTI, JDWP, JDI) and choose between the debugger, logs and tests'],
  met: ['Breakpoints', 'Threads paused', 'Port'],
  boxes: [['ide', 'IDE', 'code', 'IntelliJ / VS Code'], ['jdwp', 'JDWP', 'route', 'debug wire protocol'], ['jvm', 'Target JVM', 'chip', 'JVMTI agent'], ['bp', 'Breakpoint', 'flag', 'pause & inspect']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PAUSED AT total() LINE 12', c: ['frames: main → total', 'o = Order[id=A-1003, qty=50000 …]', 'line = 704982704', 'sum = 48998'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why use a debugger when `println` works?',
      p: ['Everyone starts by adding `System.out.println("here " + x)`, recompiling and rerunning. It works for small things, but each question costs an edit and a restart, the prints must be removed afterwards, and you only see what you guessed to print. A **debugger** pauses the running program at a line and lets you look at **everything**: every frame on the call stack, every local, every field, and any expression you type.',
        'This lesson covers the debuggers in **IntelliJ IDEA** and **VS Code** (with the Extension Pack for Java), which share the same ideas and even the same underlying protocol. You will step through code, stop only when a condition holds, log without editing code, break on exceptions, change code mid-session, and attach to a JVM on another machine.'],
      c: ['key', 'A debugger answers questions you did not think to print, without editing or restarting the program.'], on: ['ide', 'bp'], f: [['ide', 'jvm', 'good', 'pause at line']], note: 'println: edit → compile → run → read → repeat   ·   debugger: pause → inspect anything', m: ['1', 'main', '—'] },
    { tag: 'CONCEPT', n: 'Start a session', h: 'Starting a debug session',
      p: ['Click in the gutter left of a line to set a **line breakpoint** (a red dot), then start the program in debug mode: in IntelliJ the bug icon or **Shift+F9**; in VS Code **F5** or “Debug” above `main`, which creates a `launch.json` configuration on first use. The IDE starts the JVM with a debug agent and connects to it; execution stops **before** the marked line runs.',
        'While paused, the debug view shows three things. The **Frames** (call stack) list: `total` called from `main`. The **Variables** panel: locals and parameters of the selected frame, with objects expandable into their fields. And the source with the current line highlighted, often with inline values printed next to the code. Other threads keep their own stacks; a thread selector switches between them.'],
      c: ['tip', 'Execution stops before the breakpoint line executes: the value assigned on that line is not there yet.'], on: ['ide', 'bp', 'jvm'], f: [['ide', 'jvm', 'good', 'launch with agent']], note: 'IntelliJ: Shift+F9 debug · Ctrl+F8 toggle breakpoint   ·   VS Code: F5 debug · F9 toggle breakpoint', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: 'Stepping', h: 'Stepping: over, into, out, resume',
      p: ['**Step Over** runs the current line, including any calls it makes, and stops at the next line. **Step Into** enters the method called on the current line; IntelliJ’s **Smart Step Into** lets you pick which call when a line has several, such as `total(load(file))`. **Step Out** finishes the current method and stops in the caller right after the call. **Resume** runs until the next breakpoint. **Run to Cursor** runs to the line under the caret without setting a breakpoint.',
        'By default the debuggers skip JDK and library code when stepping into (IntelliJ’s “Do not step into the classes” list, VS Code’s step filters), so Step Into on `list.add(x)` stays in your code. You can still step into a library to understand it, which is one of the best ways to learn how a framework actually works.'],
      table: [['Action', 'IntelliJ (Windows/Linux)', 'VS Code'], ['Step Over', 'F8', 'F10'], ['Step Into', 'F7 (Smart: Shift+F7)', 'F11'], ['Step Out', 'Shift+F8', 'Shift+F11'], ['Resume', 'F9', 'F5'], ['Run to Cursor', 'Alt+F9', 'context menu'], ['Evaluate', 'Alt+F8', 'Debug Console']],
      c: ['key', 'Over = run this line. Into = enter the call. Out = finish this method. Resume = to the next breakpoint.'], on: ['ide', 'bp'], note: 'F8 over · F7 into · Shift+F8 out · F9 resume   (IntelliJ)', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: 'Inspect', h: 'Frames, variables, watches and Evaluate Expression',
      p: ['The Frames list is the JVM stack from module M01 made visible: click `main` to see `main`’s locals at the moment it called `total`. **Watches** are expressions re-evaluated at every pause, such as `orders.size()` or `sum / 100.0`. **Evaluate Expression** (IntelliJ **Alt+F8**, VS Code’s Debug Console) runs any Java expression or statement block in the context of the selected frame: call methods, build objects, test a hypothesis such as `o.qty() * o.priceCents()`.',
        'You can also **set a value** (right-click a variable, Set Value) to try a path without changing code. Be careful: evaluating an expression really executes it, so `iterator.next()` or a method with side effects changes program state. Object views use `toString()` by default; IntelliJ marks objects with an id such as `Order@1234`, which tells you whether two variables refer to the same object.'],
      c: ['warn', 'Evaluate Expression runs real code: calling a method with side effects in a watch changes the program you are debugging.'], on: ['ide', 'jvm'], o: { mem: { c: ['frames: main → total', 'o = Order[id=A-1003, qty=50000 …]', 'line = 704982704', 'sum = 48998'], hl: [0] } }, note: 'Evaluate (Alt+F8):  o.qty() * o.priceCents()   →   4999950000', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: 'Conditions', h: 'Conditional breakpoints and hit counts',
      p: ['A breakpoint inside a loop over 100,000 orders is useless if it stops every time. Right-click it and add a **condition**, a boolean Java expression evaluated in that frame: `o.id().equals("A-1003")` or `sum < 0`. The program pauses only when it is true. IntelliJ also offers **pass count** (stop on the Nth hit) and dependent breakpoints (“enable only after breakpoint X was hit”); VS Code offers a **hit count** expression such as `> 1000`.',
        'Conditions are not free: the debugger evaluates them on every pass, which involves a round trip through the debug agent, so a tight loop can slow down by orders of magnitude. If that hurts, add a temporary `if (o.id().equals("A-1003")) { int stop = 0; }` and put a plain breakpoint inside it.'],
      c: ['tip', 'Condition on the data that identifies the bad case, such as an id or a negative total.'], on: ['bp'], f: [['bp', 'jvm', 'good', 'only when true']], note: 'breakpoint condition:  o.id().equals("A-1003")   ·   hit count: 1000', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: 'Logpoints', h: 'Logpoints: print debugging without editing code',
      p: ['A **logpoint** (VS Code) or **non-suspending breakpoint** (IntelliJ: untick Suspend, tick “Evaluate and log”) prints a message when reached and keeps running. In VS Code type a message with expressions in braces: `order {o.id()} line={line}`. In IntelliJ enter an expression such as `"order " + o.id() + " line=" + line`.',
        'You get the benefits of `println` (a trace of values over time, threads not paused) with none of the costs: no edit, no rebuild, nothing to clean up, nothing accidentally committed. They are also safe for timing-sensitive code where pausing would change behaviour, such as a network timeout or a concurrency bug.'],
      c: ['key', 'Logpoints give you println output without touching the source, and the program never pauses.'], on: ['bp', 'ide'], dim: ['jvm'], note: 'logpoint:  order {o.id()} line={line}   →   order A-1003 line=704982704', m: ['1', '0', '—'] },
    { tag: 'CONCEPT', n: 'Other breakpoints', h: 'Exception breakpoints, method breakpoints and watchpoints',
      p: ['An **exception breakpoint** pauses where an exception is **thrown**, not where it is finally caught and logged, so you see the exact state that caused it. Choose a type (`NullPointerException`, or Any exception) and whether to stop on caught, uncaught or both; filter by class to skip the JDK’s internal ones. A **field watchpoint** pauses whenever a field is read or modified, which finds the unexpected code that changes `status` behind your back.',
        'A **method breakpoint** pauses on entry or exit of a method, useful for interfaces where you do not know which implementation runs. It is notoriously slow in IntelliJ because the JVM must check every method entry; prefer a line breakpoint on the first line of the implementation. In IntelliJ, `Ctrl+Shift+F8` opens the list of all breakpoints with these options.'],
      table: [['Kind', 'Stops when', 'Use for'], ['Line', 'a line is reached', 'everyday'], ['Exception', 'an exception is thrown', 'NPEs swallowed by a catch'], ['Field watchpoint', 'a field is read / written', 'who changes this value?'], ['Method', 'a method is entered / exited', 'which implementation runs (slow)']],
      c: ['tip', 'Exception breakpoints find bugs that a catch block hides: you stop at the throw, with the guilty state still alive.'], on: ['bp', 'jvm'], note: 'Ctrl+Shift+F8 → + Java Exception Breakpoint → NullPointerException (caught + uncaught)', m: ['3', '1', '—'] },
    { tag: 'CASE', n: 'The overflow', h: 'Case: finding the wrong total in the example',
      p: ['The example program prints a total of 705,031,702 cents, far too small for 50,000 items at 999.99. Set a breakpoint on the `int line = …` line with condition `o.id().equals("A-1003")`, debug, and the Variables panel shows `line = 704982704`. Evaluate `o.qty() * o.priceCents()`: it gives `4999950000`. The difference is the cast: `(int) o.priceCents()` forces `int * int`, and 4,999,950,000 does not fit in 32 bits, so it wrapped around (module M04 explains why).',
        'The fix is to keep the arithmetic in `long` (`o.qty() * o.priceCents()`, as `totalFixed` does) or use `Math.multiplyExact`, which throws instead of wrapping. Three minutes with a conditional breakpoint and one evaluated expression replaced guessing where to put print statements.'],
      c: ['key', 'Pause where the data is wrong, evaluate the suspicious expression, compare: that loop finds most bugs.'], bad: ['jvm'], on: ['bp', 'ide'], o: { mem: { c: ['frames: main → total', 'o = Order[id=A-1003, qty=50000 …]', 'line = 704982704', 'sum = 48998'], hl: [2] } }, note: '50000 * 99999 = 4999950000 > Integer.MAX_VALUE (2147483647)  →  wraps to 704982704', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: 'HotSwap', h: 'Changing code mid-session: HotSwap and Reset Frame',
      p: ['When you spot the bug while paused, you can often fix it without restarting. Edit the method body and rebuild (IntelliJ: **Ctrl+F9** then accept “Reload changed classes”; VS Code applies changes on save). The JVM’s **HotSwap** (class redefinition through the debug agent) replaces the method’s bytecode. Code already running in the old version finishes in the old version; new calls use the new one.',
        'Standard HotSwap only allows changes **inside method bodies**: adding or removing methods, fields, or changing signatures or the class hierarchy is rejected. Pair it with **Reset Frame** (formerly Drop Frame), which pops the current frame so the method runs again from its start, with the new code. Side effects already done, such as a database write or a mutated object, are **not** undone.'],
      c: ['warn', 'HotSwap = method bodies only. Reset Frame re-runs a method but does not undo its side effects.'], on: ['ide', 'jvm'], f: [['ide', 'jvm', 'good', 'redefine class']], note: 'edit body → Ctrl+F9 → “Reload changed classes” → Reset Frame → step again', m: ['1', '1', '—'] },
    { tag: 'THEORY', n: 'JPDA', h: 'Theory: how debuggers talk to the JVM',
      p: ['Java debugging is built on the **Java Platform Debugger Architecture (JPDA)**, three layers. **JVMTI** (JVM Tool Interface) is a native interface inside the JVM that lets an agent set breakpoints, read frames and receive events. The **JDWP** agent (`-agentlib:jdwp`) uses JVMTI and speaks the **Java Debug Wire Protocol** over a socket. **JDI** (Java Debug Interface, module `jdk.jdi`) is a Java API on the debugger side that speaks JDWP.',
        'IntelliJ, VS Code’s Java debugger, Eclipse and the command-line `jdb` are all JDI clients, which is why their features are so similar. When you click Debug, the IDE simply starts your program with `-agentlib:jdwp=…` and connects. This course’s own visualizer records its traces with a small JDI program that steps through each example.'],
      table: [['Layer', 'Where', 'Role'], ['JVMTI', 'inside the target JVM (native)', 'breakpoints, frames, events'], ['JDWP', 'socket between the two', 'wire protocol'], ['JDI', 'in the debugger (Java API)', 'what IDEs and jdb are written against']],
      c: ['key', 'Debugger (JDI) ⇄ JDWP over a socket ⇄ agent in the JVM (JVMTI). Every Java IDE uses this stack.'], on: ['ide', 'jdwp', 'jvm'], f: [['ide', 'jdwp', 'good', 'JDI'], ['jdwp', 'jvm', 'good', 'JVMTI']], note: 'IDE (JDI) ⇄ JDWP socket ⇄ jdwp agent (JVMTI) in the target JVM', m: ['—', '—', '5005'] },
    { tag: 'CONCEPT', n: 'Remote debug', h: 'Remote debugging: attach to a JVM somewhere else',
      p: ['Start the target JVM with the agent listening: `java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005 -jar app.jar`. **`server=y`** means the JVM listens; **`suspend=n`** means it starts normally (use `suspend=y` to wait for the debugger, needed for bugs during start-up); **`address=*:5005`** listens on all interfaces. Since Java 9, plain `address=5005` binds only to localhost.',
        'In the IDE create a “Remote JVM Debug” (IntelliJ) or an `"request": "attach"` configuration (VS Code) with host and port, and connect. For a container, publish the port (`-p 5005:5005`); for Kubernetes, `kubectl port-forward pod/app 5005:5005` and attach to localhost. The source in your IDE must match the deployed version, or breakpoints land on the wrong lines.'],
      c: ['tip', 'Use suspend=y to debug start-up code; it waits for the debugger before running main.'], on: ['jdwp', 'jvm'], f: [['ide', 'jdwp', 'good', 'attach :5005']], v: 'Java 9: localhost by default', note: '-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005', m: ['1', '0', '5005'] },
    { tag: 'PROBLEM', n: 'Debugger risks', h: 'Problem: an open debug port and paused threads',
      p: ['A JDWP port is **remote code execution as a service**: anyone who can connect can evaluate arbitrary code inside your JVM, with no authentication. Never enable it on production, never with `*` on a public interface, and prefer `address=localhost:5005` plus an SSH tunnel or `kubectl port-forward`. Security scanners actively look for open JDWP ports.',
        'Pausing also has side effects. By default a breakpoint suspends **all** threads, so a paused web server stops answering health checks and gets restarted, other services time out, and connection pools expire. Set the suspend policy to **Thread** where that matters, or use logpoints. And a debugger changes timing, so race conditions often vanish while you watch (a “Heisenbug”); module M22 covers better tools for those.'],
      c: ['warn', 'Never expose JDWP: a debugger connection can run any code in the JVM.'], bad: ['jdwp'], on: ['jvm'], note: 'address=*:5005 on a public host = anyone can run code in your JVM', m: ['1', 'all', '5005'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “How do you debug a problem that only happens in production?”',
      p: ['Start from what does not change the system: **logs** (with correlation ids), **metrics and traces** (module M53), a **thread dump** (`jcmd <pid> Thread.print`) for hangs, a **heap dump** for memory, and **Java Flight Recorder** (`jcmd <pid> JFR.start`), which is cheap enough to run in production. Then **reproduce** the input locally or in staging and capture it as a failing test.',
        'Use the interactive debugger where it is safe: locally, or remote-attached to a staging instance through a tunnel, with logpoints and Thread suspend policy so you do not freeze it. Production debugging over JDWP is a last resort that most companies forbid. Finish with the fix plus the regression test, so the bug cannot return.'],
      c: ['tip', 'Observe first (logs, dumps, JFR), reproduce second, debug interactively third, and end with a test.'], on: ['ide', 'jvm'], dim: ['jdwp'], note: 'logs → metrics/traces → jcmd Thread.print / JFR → reproduce → debugger → regression test', m: ['0', '0', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the debugging toolkit',
      p: ['Set breakpoints, start in debug mode, and step with over, into, out and resume. Read the call stack and variables, add watches and evaluate expressions, remembering that evaluation runs real code. Narrow pauses with conditions and hit counts, log without editing via logpoints, and stop at the throw with exception breakpoints.',
        'Fix method bodies in place with HotSwap and Reset Frame. Underneath, IDEs are JDI clients talking JDWP to a JVMTI agent; attach remotely with `-agentlib:jdwp`, but never expose that port. Assertions (`assert`) are off unless you run with `-ea`.'],
      table: [['Need', 'Tool'], ['stop at a line', 'line breakpoint'], ['stop only for one record', 'condition / hit count'], ['trace values without pausing', 'logpoint (non-suspending)'], ['find where it is thrown', 'exception breakpoint'], ['who changes this field?', 'field watchpoint'], ['fix without restart', 'HotSwap + Reset Frame'], ['debug another machine', '`-agentlib:jdwp=…,address=localhost:5005` + tunnel']],
      c: ['key', 'Pause where the data goes wrong, evaluate, fix, and lock it in with a test.'], on: ['ide', 'jdwp', 'jvm', 'bp'], note: 'breakpoint → step → inspect → evaluate → fix (HotSwap) → test', m: ['many', '1', '5005'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'A bug to hunt with a conditional breakpoint: set it on the marked line with condition o.id().equals("A-1003") and inspect line.', src: `import java.util.List;

public class Main {
    record Order(String id, int qty, long priceCents) { }

    static long total(List<Order> orders) {
        long sum = 0;
        for (Order o : orders) {
            int line = o.qty() * (int) o.priceCents();   // breakpoint here
            sum += line;
        }
        return sum;
    }

    static long totalFixed(List<Order> orders) {
        long sum = 0;
        for (Order o : orders) sum += o.qty() * o.priceCents();   // long arithmetic
        return sum;
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
            new Order("A-1001", 2, 1_999),
            new Order("A-1002", 1, 45_000),
            new Order("A-1003", 50_000, 99_999));
        System.out.println("buggy total: " + total(orders));
        System.out.println("fixed total: " + totalFixed(orders));

        assert orders.size() == 99 : "only checked when run with -ea";
        System.out.println("assertions " + (Main.class.desiredAssertionStatus() ? "on" : "off"));
    }
}`, out: `buggy total: 705031702
fixed total: 4999998998
assertions off` },
  codes: [
    { title: 'SHELL', name: 'remote-debug.sh', note: 'Starting a JVM for remote debugging, attaching from the command line with jdb, and tunnelling safely.', src: `# listen on localhost only, start immediately
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=localhost:5005 -jar app.jar

# wait for the debugger before main runs (debug start-up code)
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=y,address=localhost:5005 -jar app.jar

# reach it from your laptop without opening the port
ssh -L 5005:localhost:5005 user@staging-host
kubectl port-forward pod/orders-7d9f 5005:5005

# command-line debugger (also a JDI client)
jdb -attach localhost:5005
#   > stop at com.acme.Main:9
#   > cont
#   > locals
#   > print o.qty() * o.priceCents()

# assertions are off by default
java -ea -jar app.jar` },
    { title: 'JSON', name: 'launch.json', note: 'VS Code configurations: launch the current file, or attach to a JVM listening on port 5005.', src: `{
  "version": "0.2.0",
  "configurations": [
    { "type": "java", "name": "Debug Main", "request": "launch", "mainClass": "com.acme.Main" },
    { "type": "java", "name": "Attach :5005", "request": "attach", "hostName": "localhost", "port": 5005 }
  ]
}` },
  ],
  quiz: [
    ['Which action enters the method called on the current line?', ['Step Over', 'Step Into', 'Step Out'], 1, 'Step Into (IntelliJ F7, VS Code F11).'],
    ['What does a logpoint (non-suspending breakpoint) do?', ['Pauses all threads', 'Prints a message and keeps running', 'Writes a heap dump'], 1, 'println-style tracing without editing code.'],
    ['Why should a JDWP debug port never be exposed publicly?', ['It slows the JVM', 'Anyone connecting can execute arbitrary code in the JVM', 'It leaks the source code'], 1, 'JDWP has no authentication; a debugger can evaluate any code.'],
  ],
  cheat: ['IntelliJ: Shift+F9 debug · Ctrl+F8 breakpoint · F8 over · F7 into · Shift+F7 smart into · Shift+F8 out · F9 resume · Alt+F9 to cursor · Alt+F8 evaluate.', 'VS Code: F5 start/continue · F9 breakpoint · F10 over · F11 into · Shift+F11 out.', 'Breakpoints: line, conditional (`o.id().equals("X")`), hit count, logpoint, exception (caught/uncaught), field watchpoint, method (slow).', 'Evaluate Expression and watches execute real code: beware side effects.', 'HotSwap: method bodies only. Reset Frame re-runs a method, side effects stay.', 'JPDA: JDI (debugger) ⇄ JDWP (socket) ⇄ JVMTI agent (JVM).', '`-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=localhost:5005`; suspend=y for start-up; tunnel, never expose.', 'Suspend policy All pauses every thread (health checks fail); use Thread or logpoints. `assert` needs `-ea`.'],
}),
'jvm-architecture-overview': lesson({
  min: 25,
  learn: ['Draw the JVM as three subsystems: class loaders, runtime data areas and the execution engine', 'Name the built-in class loaders and explain parent delegation', 'Walk a class through loading, linking (verify, prepare, resolve) and initialisation', 'Predict exactly when a class is initialised, and when it is not', 'Describe the interpreter, the C1 and C2 JIT compilers, tiered compilation and the garbage collectors', 'Use this map to place every later JVM topic: class loading, memory, GC, JIT, virtual threads'],
  met: ['Classes loaded', 'Threads', 'Tier'],
  boxes: [['cl', 'Class loaders', 'folder', 'bootstrap → platform → app'], ['areas', 'Runtime data areas', 'grid', 'heap · stacks · metaspace'], ['engine', 'Execution engine', 'bolt', 'interpreter · JIT · GC'], ['native', 'Native interface', 'chip', 'JNI · FFM API']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CLASS LIFECYCLE', c: ['load', 'verify', 'prepare', 'resolve', 'initialise', 'use', 'unload'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is inside the `java` process?',
      p: ['So far the JVM has been a box that takes class files and runs them. Interviews, performance work and production incidents need the inside view: **who finds and loads classes**, **where data lives** while the program runs, and **what actually executes** the bytecode. Questions such as “why did this static block run twice?”, “why is the first request slow?” or “what is Metaspace?” all have answers on one diagram.',
        'This lesson draws that diagram, the standard picture of the HotSpot JVM. It is the map for Parts F and G of the course: module M25 (virtual threads), M26 (class loading and bytecode), M27 (memory and garbage collection) and M28 (JIT and profiling) each zoom into one box. Here you learn the boxes, the arrows between them, and the class lifecycle that ties them together.'],
      c: ['key', 'Three subsystems: class loaders bring code in, runtime areas hold data, the execution engine runs and cleans up.'], on: ['cl', 'areas', 'engine'], f: [['cl', 'areas', 'good', 'classes'], ['areas', 'engine', 'good', 'bytecode + data']], note: 'class files → class loaders → runtime data areas → execution engine (interpreter · JIT · GC)', m: ['0', '1', '—'] },
    { tag: 'THEORY', n: 'Big picture', h: 'Theory: the JVM in four parts',
      p: ['The **class loader subsystem** finds class files (in the runtime image, on the classpath, in JARs, or generated at run time), checks them and turns them into runtime classes. The **runtime data areas** are the memory the program uses: the shared heap and method area (Metaspace) and, per thread, a stack and program counter, exactly as drawn in module M01.',
        'The **execution engine** runs bytecode: an **interpreter** for code that runs rarely, **JIT compilers** that turn hot methods into machine code, and the **garbage collector** that frees unreachable objects. The **native interface** (JNI, and since Java 22 the Foreign Function & Memory API) lets Java call C libraries, which the JDK itself does for files, sockets and the OS.'],
      table: [['Subsystem', 'Parts', 'Deep dive'], ['Class loaders', 'bootstrap, platform, application, custom', 'M26'], ['Runtime data areas', 'heap, Metaspace, code cache, stacks, PC', 'M01, M27'], ['Execution engine', 'interpreter, C1, C2, GC', 'M27, M28'], ['Native interface', 'JNI, FFM API, native libraries', 'M17, M28']],
      c: ['key', 'Every JVM question lands in one of four boxes: loading, memory, execution, or native.'], on: ['cl', 'areas', 'engine', 'native'], f: [['cl', 'areas', 'good', 'define classes'], ['engine', 'areas', 'good', 'read / write'], ['engine', 'native', 'good', 'calls']], note: 'loaders → areas ← engine → native', m: ['500+', '10+', '0–4'] },
    { tag: 'CONCEPT', n: 'Class loaders', h: 'Three built-in class loaders',
      p: ['The **bootstrap** loader is part of the JVM itself (written in C++) and loads the core modules such as `java.base`: `String.class.getClassLoader()` returns `null` to represent it. The **platform** loader loads the other Java SE and JDK modules, such as `java.sql` and `java.net.http`. The **application** (system) loader, named `app`, loads your classes and libraries from the classpath (and module path).',
        'Frameworks add their own: Tomcat gives each web application a loader, Spring Boot’s `JarLauncher` loads nested JARs, test runners and IDEs create loaders for hot reload. A class at run time is identified by its **name plus its defining loader**: the same `com.acme.Order` loaded by two loaders is two different classes, which explains the infamous “`Order` cannot be cast to `Order`”.'],
      table: [['Loader', 'Loads', '`getClassLoader()` / name'], ['Bootstrap', '`java.base`, core modules', '`null`'], ['Platform', '`java.sql`, `java.net.http`, other SE/JDK modules', '`platform`'], ['Application', 'classpath and module path', '`app`'], ['Custom', 'web apps, plugins, Boot JARs', 'framework-defined']],
      c: ['key', 'Class identity = fully qualified name + defining class loader.'], on: ['cl'], o: { mem: { c: ['load', 'verify', 'prepare', 'resolve', 'initialise', 'use', 'unload'], hl: [0] } }, note: 'String → bootstrap (null) · java.sql.Connection → platform · Main → app', m: ['3', '1', '—'] },
    { tag: 'CONCEPT', n: 'Delegation', h: 'Parent delegation: ask the parent first',
      p: ['Loaders form a chain: app → platform → bootstrap. When the app loader is asked for a class, it first **delegates to its parent**, which delegates to its own parent; only if the parents cannot find the class does the child look in its own sources. Since Java 9 the delegation also takes modules into account: a class in a JDK module is always found by the loader that owns that module.',
        'Delegation is a security and consistency rule. You cannot put your own `java/lang/String.class` on the classpath and have it replace the real one, because the bootstrap loader is always asked first (and since Java 9 the `java.*` packages are reserved anyway). Web containers deliberately invert the rule for application JARs (child-first), so each web app can use its own library versions.'],
      c: ['warn', 'Parent-first means a library on the classpath can never override a JDK class.'], on: ['cl'], f: [['cl', 'cl', 'good', 'app → platform → bootstrap']], note: 'loadClass("com.acme.Main"): app asks platform → asks bootstrap → not found → app finds it on the classpath', m: ['3', '1', '—'] },
    { tag: 'CONCEPT', n: 'Linking', h: 'Linking: verify, prepare, resolve',
      p: ['After loading reads the bytes and creates the class, **linking** makes it runnable in three steps. **Verification** checks that the bytecode is type-safe and well formed: no stack underflow, no jumping into the middle of an instruction, no using an `int` as a reference. It is why a corrupted or malicious class file throws `VerifyError` instead of crashing the JVM.',
        '**Preparation** allocates the class’s static fields and sets them to **default values** (`0`, `false`, `null`); no Java code runs yet. **Resolution** turns symbolic references in the constant pool (“method `total` in class `Order`”) into direct references, and HotSpot does it lazily, the first time each instruction runs. A missing method found at that moment throws `NoSuchMethodError`, which is how mixed library versions fail.'],
      c: ['tip', 'NoSuchMethodError and NoSuchFieldError come from resolution: the code was compiled against a different version of a class than the one loaded.'], on: ['cl', 'areas'], o: { mem: { c: ['load', 'verify', 'prepare', 'resolve', 'initialise', 'use', 'unload'], hl: [1, 2, 3] } }, note: 'verify: type-safe bytecode · prepare: statics = 0/null · resolve: symbolic → direct (lazily)', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: 'Initialisation', h: 'Initialisation: static code runs once, on first active use',
      p: ['**Initialisation** runs the class’s `<clinit>` method: static field initialisers and `static { }` blocks, in source order. The JVM runs it **exactly once**, the first time the class is **actively used**: creating an instance with `new`, calling a static method, reading or writing a static field that is not a constant, `Class.forName("X")`, initialising a subclass (the superclass goes first), or being the main class.',
        'Some uses do **not** initialise: reading a `static final` **compile-time constant** (javac copies the value into the caller), creating an array `new X[3]`, using `X.class`, or `Class.forName("X", false, loader)`. Initialisation is thread-safe, which is why the lazy “holder class” singleton works. If `<clinit>` throws, the first use gets `ExceptionInInitializerError` and every later use `NoClassDefFoundError`.'],
      table: [['Triggers initialisation', 'Does not'], ['`new X()`', '`X.CONSTANT` (compile-time constant)'], ['`X.staticMethod()`', '`new X[10]`'], ['`X.nonConstantField`', '`X.class`'], ['`Class.forName("X")`', '`Class.forName("X", false, loader)`'], ['subclass initialised, main class', 'declaring a variable of type `X`']],
      c: ['key', 'Static initialisers run once, lazily, on first active use; compile-time constants do not count.'], on: ['cl', 'engine'], o: { mem: { c: ['load', 'verify', 'prepare', 'resolve', 'initialise', 'use', 'unload'], hl: [4] } }, note: 'Config.NAME (constant) → no init   ·   Config.STARTED (computed) → <clinit> runs first', m: ['1', '1', '—'] },
    { tag: 'THEORY', n: 'Runtime areas', h: 'Theory: the runtime data areas again, with HotSpot extras',
      p: ['Module M01 introduced the areas the specification defines: per thread a **program counter** and a **JVM stack** of frames (plus a native method stack); shared, the **heap** with every object and array, and the **method area**, which HotSpot implements as **Metaspace** in native memory, holding class metadata, method bytecode and runtime constant pools.',
        'HotSpot adds areas the specification does not name. The **code cache** stores machine code produced by the JIT (fill it and compilation stops with a warning). Each class loader has its own Metaspace chunk, freed only when the loader and all its classes become unreachable, which is how class-loader leaks in redeployed web apps exhaust Metaspace. Threads also get **TLABs**, private slices of the heap for fast allocation.'],
      table: [['Area', 'Shared?', 'Holds', 'Tuned with'], ['Heap', 'yes', 'objects, arrays', '`-Xms`, `-Xmx`'], ['Metaspace', 'yes', 'class metadata, bytecode', '`-XX:MaxMetaspaceSize`'], ['Code cache', 'yes', 'JIT-compiled machine code', '`-XX:ReservedCodeCacheSize`'], ['JVM stack', 'per thread', 'frames', '`-Xss`'], ['PC register', 'per thread', 'next instruction', '—']],
      c: ['tip', 'OutOfMemoryError tells you which area filled up: Java heap space, Metaspace, or unable to create native thread.'], on: ['areas'], note: 'heap (-Xmx) · metaspace · code cache · per thread: stack (-Xss) + PC', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: 'Execution engine', h: 'Interpreter, C1, C2: tiered compilation',
      p: ['Every method starts in the **interpreter**, which executes bytecode instruction by instruction and records **profiles**: how often branches are taken, which types appear at each call. After a few hundred invocations (or loop iterations) a method is compiled by **C1**, a fast compiler that produces decent code and keeps profiling. After thousands more, **C2** recompiles it with aggressive optimisations based on the profile: inlining, escape analysis, loop unrolling, eliminating checks.',
        'This **tiered compilation** (levels 0 to 4, default since Java 8) is why Java warms up: the first requests run interpreted and slow, later ones run optimised native code. If a C2 assumption breaks (a new subclass appears at a call site it assumed had one type), the JVM **deoptimises** back to the interpreter and recompiles later. `-XX:+PrintCompilation` shows it happening.'],
      c: ['key', 'Interpret and profile → C1 → C2 with profile-guided optimisation → deoptimise if a guess breaks.'], on: ['engine'], f: [['areas', 'engine', 'good', 'hot methods']], note: 'tier 0 interpreter → tier 3 C1 + profiling → tier 4 C2   ·   -XX:+PrintCompilation', m: ['1', '1', '4'] },
    { tag: 'CONCEPT', n: 'Garbage collector', h: 'The garbage collector is part of the engine',
      p: ['The **garbage collector** reclaims heap objects no longer reachable from **GC roots** (thread stacks, static fields, JNI references). Most collectors are **generational**: most objects die young, so new objects go to a young generation that is collected often and cheaply, and survivors are promoted to an old generation. Collection needs the application threads to reach a **safepoint**, a point where their state is known.',
        'HotSpot ships several collectors: **Serial** (single-threaded, small heaps), **Parallel** (throughput), **G1** (the default since Java 9, balanced pause times), **ZGC** (sub-millisecond pauses on huge heaps, generational since Java 21 and only generational since 24) and **Shenandoah** (low pause, in OpenJDK builds). Module M27 covers how each works and how to choose.'],
      table: [['Collector', 'Flag', 'Good for'], ['Serial', '`-XX:+UseSerialGC`', 'small heaps, one CPU'], ['Parallel', '`-XX:+UseParallelGC`', 'batch throughput'], ['G1', 'default (Java 9+)', 'general purpose'], ['ZGC', '`-XX:+UseZGC`', 'very low pauses, large heaps'], ['Shenandoah', '`-XX:+UseShenandoahGC`', 'low pauses']],
      c: ['tip', 'Default to G1; consider ZGC when pause times matter more than a few percent of throughput.'], on: ['engine', 'areas'], f: [['engine', 'areas', 'good', 'reclaim heap']], v: 'Java 9: G1 default', note: 'GC roots → reachable objects survive · young gen collected often · G1 default', m: ['1', 'all', '—'] },
    { tag: 'CONCEPT', n: 'Native interface', h: 'Native code: JNI and the FFM API',
      p: ['Java code sometimes needs the operating system or a C library directly. The classic route is **JNI** (Java Native Interface): declare a `native` method, write C glue against `jni.h`, build a shared library and load it with `System.loadLibrary`. The JDK itself uses JNI for files, sockets, time and threads, and those calls run on the thread’s **native method stack**.',
        'JNI is verbose and unsafe (a bug in C crashes the whole JVM). Java 22 finalised the **Foreign Function & Memory API** (`java.lang.foreign`, JEP 454): call C functions and manage off-heap memory from pure Java, with `Linker`, `SymbolLookup`, `MemorySegment` and `Arena`, no C glue required. Module M17 shows it running.'],
      c: ['warn', 'Native code runs outside the JVM’s safety checks: a crash there takes down the whole process.'], on: ['native', 'engine'], f: [['engine', 'native', 'good', 'downcall']], v: 'Java 22: FFM API final', note: 'JNI: native method + C glue + System.loadLibrary   ·   FFM: Linker.nativeLinker().downcallHandle(…)', m: ['1', '1', '—'] },
    { tag: 'CASE', n: 'One call', h: 'Case: follow `new Order(…)` through the JVM',
      p: ['`main` executes `new Order("A-1", 2)`. The interpreter meets a reference to class `Order` that is not loaded: the app loader delegates to platform and bootstrap, then reads `com/acme/Order.class` from the classpath. The class is verified, its statics prepared, the reference resolved, and `<clinit>` run. Its metadata now lives in Metaspace.',
        'Then the object is allocated in the thread’s TLAB in the heap’s young generation, the constructor’s frame is pushed on the stack and executed by the interpreter. If `Order.total()` is called thousands of times, C1 and then C2 compile it into the code cache, perhaps inlining it into its caller. When nothing references the order any more, the next young collection reclaims its memory.'],
      c: ['tip', 'One line of Java touches every box: loader, Metaspace, heap, stack, interpreter, JIT, GC.'], on: ['cl', 'areas', 'engine'], f: [['cl', 'areas', 'good', 'load Order'], ['engine', 'areas', 'good', 'allocate + run']], o: { mem: { c: ['load', 'verify', 'prepare', 'resolve', 'initialise', 'use', 'unload'], hl: [5] } }, note: 'load → link → init → allocate (TLAB) → interpret → C1 → C2 → GC', m: ['1', '1', '4'] },
    { tag: 'PROBLEM', n: 'Loader trouble', h: 'Problem: errors that come from class loading',
      p: ['**`ClassNotFoundException`**: code asked a loader for a class by name and no loader found it (a JDBC driver missing from the classpath). **`NoClassDefFoundError`**: a class compiled against is missing at run time, or its initialisation failed earlier. **`NoSuchMethodError`** / **`IncompatibleClassChangeError`**: resolution found a different version of a class than the one compiled against, usually two library versions on the classpath.',
        '**`ClassCastException: com.acme.Order cannot be cast to com.acme.Order`**: two loaders each defined their own `Order`, common with plugins, hot reload and app servers. **`OutOfMemoryError: Metaspace`** after many redeploys: a class loader is still referenced (a thread, a static cache, a JDBC driver registration), so none of its classes can be unloaded.'],
      c: ['warn', 'Same name, different loader = different class. Many “impossible” casting errors are loader problems.'], bad: ['cl'], on: ['areas'], note: 'Order cannot be cast to Order  →  two loaders defined it   ·   Metaspace OOM → leaked loader', m: ['2', '1', '—'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “Explain the JVM architecture.”',
      p: ['“The JVM has three main parts. The **class loader subsystem**, with bootstrap, platform and application loaders using parent delegation, loads classes, then links them (verification, preparation, resolution) and initialises them lazily on first active use. The **runtime data areas** are the shared heap and Metaspace, plus a stack and PC register per thread.”',
        '“The **execution engine** interprets bytecode while profiling, compiles hot methods with the C1 and C2 JIT compilers (tiered compilation) into the code cache, and deoptimises when assumptions break. The **garbage collector**, G1 by default, reclaims unreachable objects generationally. Native code is reached through JNI or the FFM API.” Then offer a detail the interviewer cares about: class-loader leaks, warm-up, or GC choice.'],
      c: ['tip', 'Loaders (+ delegation, lifecycle) → areas (shared vs per thread) → engine (interpreter, C1/C2, GC) → native.'], on: ['cl', 'areas', 'engine', 'native'], note: 'loaders · link · init · heap/metaspace/stack · interpreter · C1/C2 · GC · JNI/FFM', m: ['500+', '10+', '4'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the map for Parts F and G',
      p: ['Class loaders (bootstrap, platform, app, custom) load classes with parent delegation; a class is identified by its name and loader. Linking verifies bytecode, prepares statics with defaults and resolves references lazily; initialisation runs static code once, on first active use, and not for compile-time constants, arrays or `X.class`.',
        'Runtime areas: heap, Metaspace and code cache shared; stack and PC per thread. The execution engine interprets, profiles, compiles hot code with C1 then C2, deoptimises when needed, and collects garbage (G1 default, ZGC for low pauses). JNI and FFM reach native code.'],
      table: [['Box', 'Key facts', 'Module'], ['Class loaders', 'bootstrap/platform/app, delegation, name + loader identity', 'M26'], ['Lifecycle', 'load → verify → prepare → resolve → initialise', 'M26'], ['Areas', 'heap, Metaspace, code cache; stack + PC per thread', 'M27'], ['Engine', 'interpreter → C1 → C2, deoptimisation', 'M28'], ['GC', 'generational, G1 default, ZGC, safepoints', 'M27'], ['Threads', 'platform and virtual threads', 'M21, M25']],
      c: ['key', 'Whenever the JVM surprises you, first ask which box it happened in.'], on: ['cl', 'areas', 'engine', 'native'], note: 'loaders → areas → engine (+ GC) → native   ·   the map for M25–M28', m: ['500+', '10+', '4'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Shows which loader defines each class, and exactly when static initialisers run.', src: `public class Main {
    static class Config {
        static final String NAME = "orders";                     // compile-time constant
        static final long STARTED = System.nanoTime() > 0 ? 1 : 0; // computed at init
        static { System.out.println("   [Config initialised]"); }
    }

    static class Plugin {
        static { System.out.println("   [Plugin initialised]"); }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("String loaded by:     " + String.class.getClassLoader());
        System.out.println("java.sql loaded by:   " + java.sql.Connection.class.getClassLoader().getName());
        System.out.println("Main loaded by:       " + Main.class.getClassLoader().getName());
        System.out.println("app loader's parent:  " + Main.class.getClassLoader().getParent().getName());

        System.out.println("1. constant: " + Config.NAME);
        System.out.println("2. computed: " + Config.STARTED);
        System.out.println("3. array of Plugin: " + new Plugin[3].length);
        Class<?> p = Class.forName("Main$Plugin", false, Main.class.getClassLoader());
        System.out.println("4. loaded without init: " + p.getSimpleName());
        Class.forName("Main$Plugin");
        System.out.println("5. forName done");
        Class.forName("Main$Plugin");
        System.out.println("6. second forName: no init");
    }
}`, out: `String loaded by:     null
java.sql loaded by:   platform
Main loaded by:       app
app loader's parent:  platform
1. constant: orders
   [Config initialised]
2. computed: 1
3. array of Plugin: 3
4. loaded without init: Plugin
   [Plugin initialised]
5. forName done
6. second forName: no init` },
  codes: [
    { title: 'SHELL', name: 'jvm-flags.sh', note: 'Flags for watching each box of the architecture at work.', src: `# class loading
java -Xlog:class+load:file=classes.txt -jar app.jar        # every class and where it came from
java -verbose:class -jar app.jar                            # older, shorter form

# runtime areas
java -Xms512m -Xmx512m -Xss1m -XX:MaxMetaspaceSize=256m -jar app.jar
jcmd <pid> VM.native_memory summary                         # needs -XX:NativeMemoryTracking=summary

# execution engine
java -XX:+PrintCompilation -jar app.jar                     # JIT compilations as they happen
java -Xint -jar app.jar                                     # interpreter only (very slow)

# garbage collector
java -XX:+UseZGC -Xlog:gc -jar app.jar` },
  ],
  quiz: [
    ['What does `String.class.getClassLoader()` return?', ['The app loader', 'null, meaning the bootstrap loader', 'The platform loader'], 1, 'Core classes are loaded by the bootstrap loader, represented as null.'],
    ['Does reading a `static final String NAME = "x"` constant initialise its class?', ['Yes, always', 'No, javac inlines the constant', 'Only the first time'], 1, 'Compile-time constants are copied into the caller.'],
    ['Which component compiles hot methods with aggressive, profile-guided optimisations?', ['The interpreter', 'C1', 'C2'], 2, 'C2 is the optimising JIT at tier 4.'],
  ],
  cheat: ['JVM = class loaders + runtime data areas + execution engine (interpreter, C1, C2, GC) + native interface (JNI, FFM).', 'Loaders: bootstrap (null; java.base) → platform (java.sql …) → app (classpath); parent delegation; identity = name + loader.', 'Lifecycle: load → link (verify, prepare statics = defaults, resolve lazily) → initialise (<clinit>, once, thread-safe) → use → unload.', 'Initialise on: new, static method, non-constant static field, Class.forName, subclass init, main class. Not on: constants, arrays, X.class, forName(…, false, …).', 'Areas: heap (-Xmx), Metaspace, code cache shared; stack (-Xss) + PC per thread.', 'Tiered: interpreter + profiling → C1 → C2; deoptimise when assumptions break; -XX:+PrintCompilation.', 'GC: generational, safepoints; G1 default (9+), ZGC low pause (generational 21+), Parallel, Serial, Shenandoah.', 'Errors: ClassNotFoundException, NoClassDefFoundError, NoSuchMethodError (version mix), “X cannot be cast to X” (two loaders), Metaspace OOM (loader leak).'],
}),
};
