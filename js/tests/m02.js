export default {
'java-history-releases': [
  ['m', 'What was Java called during the Green Project at Sun in 1991?', ['Coffee', 'Green', 'J++', 'Oak'], 3, 'James Gosling’s team called the language Oak; it was renamed Java in 1995.'],
  ['m', 'When did Java 1.0 ship?', ['1991', '2000', '1996', '1994'], 2, 'JDK 1.0 was released on 23 January 1996.'],
  ['m', 'Which release introduced generics, annotations, enums and autoboxing?', ['Java 1.4', 'Java 7', 'Java 8', 'Java 5'], 3, 'Java 5 (2004) was the biggest language change before Java 8.'],
  ['m', 'Which release introduced lambdas, streams and java.time?', ['Java 7', 'Java 9', 'Java 11', 'Java 8'], 3, 'Java 8 (March 2014).'],
  ['m', 'Which release introduced the module system (JPMS) and JShell?', ['Java 9', 'Java 8', 'Java 10', 'Java 11'], 0, 'Java 9, September 2017, after long delays that motivated the new cadence.'],
  ['m', 'Since Java 10, when are feature releases shipped?', ['Every January', 'Whenever a big feature is ready', 'Every March and September', 'Every three years'], 2, 'A time-based train every six months: March and September.'],
  ['m', 'Which list contains only LTS releases?', ['8, 11, 17, 21, 25', '8, 9, 11, 17, 21', '11, 15, 17, 21, 23', '8, 11, 16, 21, 24'], 0, 'LTS: 8, 11, 17, 21, 25; next is 29.'],
  ['m', 'Since Java 17, how often does a new LTS release come?', ['Every year', 'Every three years', 'Every two years', 'Every release'], 2, 'Oracle moved LTS to every two years in 2021: 17, 21, 25, 29.'],
  ['m', 'What do quarterly update releases such as 21.0.5 contain?', ['New language features', 'Preview features that became final', 'New APIs only', 'Security and bug fixes only'], 3, 'Features only arrive in feature releases; updates fix bugs and vulnerabilities.'],
  ['m', 'What is a JEP?', ['A Java licence', 'A JVM performance flag', 'A JDK Enhancement Proposal: the design document for one change', 'A Java certification exam'], 2, 'JEPs are numbered design documents such as JEP 444 (virtual threads).'],
  ['m', 'What is required to use a preview language feature?', ['--enable-preview at javac and at java', '--add-modules jdk.preview', 'Nothing in an LTS release', 'A commercial licence'], 0, 'Preview features are off by default and must be enabled at both compile time and run time.'],
  ['m', 'How is an incubator API such as the Vector API enabled?', ['--enable-preview', '-XX:+UnlockExperimentalVMOptions', '--add-modules jdk.incubator.vector', 'It is always available'], 2, 'Incubator modules are not resolved by default; add them with --add-modules.'],
  ['m', 'What happened to string templates after previewing in Java 21 and 22?', ['They became final in 23', 'They became an incubator module', 'They became LTS-only', 'They were removed in 23'], 3, 'Preview really can mean withdrawn: string templates were dropped in Java 23 for a redesign.'],
  ['m', 'In the version string `21.0.5+11-LTS`, what is 5?', ['The build number', 'The interim release', 'The patch level', 'The update release'], 3, 'feature.interim.update: 21 feature, 0 interim, 5th update, build 11.'],
  ['m', 'Before Java 9, how was Java 8 update 412 written?', ['8.0.412', '1.8.0_412', '8u412-LTS', '18.412'], 1, 'The old scheme used 1.x; java -version printed 1.8.0_412.'],
  ['m', 'Why did many teams stay on Java 8 for years?', ['Java 9 removed lambdas', 'Java 9+ hid JDK internals and 11 removed Java EE modules, breaking old libraries', 'Java 11 was not free under any vendor', 'Java 8 is faster than every later release'], 1, 'Strong encapsulation and removed modules broke libraries; licensing worries added to the inertia.'],
  ['m', 'Which Java version is the minimum for Spring Boot 3?', ['8', '11', '17', '21'], 2, 'Spring Framework 6 and Spring Boot 3 require Java 17.'],
  ['m', 'Which modules were removed from the JDK in Java 11?', ['java.sql and java.logging', 'java.net.http', 'java.base', 'Java EE modules such as java.xml.bind and java.xml.ws, plus CORBA'], 3, 'JEP 320 removed the Java EE and CORBA modules; use Jakarta dependencies instead.'],
  ['m', 'Which body approves the Java SE specification for each release?', ['The Java Community Process (JCP), via an umbrella JSR', 'The Eclipse Foundation', 'ECMA', 'The OpenJDK Governing Board alone'], 0, 'JEPs describe implementation work; the Java SE spec is approved through a JSR in the JCP.'],
  ['m', 'Which release made virtual threads final?', ['Java 19', 'Java 21', 'Java 17', 'Java 25'], 1, 'Virtual threads were preview in 19 and 20 and final in 21 (JEP 444).'],
  ['o', `Runtime.Version v = Runtime.Version.parse("17.0.9");
System.out.println(v.feature() + " " + v.update());`, ['17 0', '17 9', '0 9', '9 17'], 1, 'feature() is 17, interim() is 0, update() is 9.'],
  ['o', `Runtime.Version v = Runtime.Version.parse("21");
System.out.println(v.interim() + v.update());`, ['0', '00', '21', 'IllegalArgumentException'], 0, 'Missing parts are 0, and int + int is addition: 0 + 0 = 0.'],
  ['o', `String a = "17.0.13", b = "17.0.9";
System.out.println(a.compareTo(b) > 0);`, ['true', 'false', '4', 'It does not compile'], 1, 'As text "1" < "9" at the first difference, so "17.0.13" sorts before "17.0.9".'],
  ['o', `Runtime.Version a = Runtime.Version.parse("11.0.2");
Runtime.Version b = Runtime.Version.parse("11.0.10");
System.out.println(a.compareTo(b) < 0);`, ['false', 'IllegalArgumentException', 'true', '0'], 2, 'Runtime.Version compares numerically: update 2 < update 10.'],
  ['o', `int count = 0;
for (int v = 8; v <= 30; v++)
    if (v == 8 || v == 11 || (v >= 17 && (v - 17) % 4 == 0)) count++;
System.out.println(count);`, ['5', '7', '4', '6'], 3, '8, 11, 17, 21, 25, 29: six LTS releases.'],
  ['o', `int v = 23;
String when = (v % 2 == 0 ? "March " : "September ") + (2018 + (v - 10) / 2);
System.out.println(when);`, ['March 2024', 'September 2024', 'September 2023', 'March 2025'], 1, '(23 − 10) / 2 = 6 with integer division, so 2024; odd → September.'],
  ['o', `Runtime.Version v = Runtime.Version.parse("21.0.5+11-LTS");
System.out.println(v.build() + " " + v.optional());`, ['11 LTS', 'Optional[11] Optional[LTS]', 'Optional[11] LTS', '11 Optional[LTS]'], 1, 'build() and optional() return Optionals, and Optional.toString prints Optional[...].'],
  ['o', `try {
    Runtime.Version.parse("1.8.0_412");
    System.out.println("parsed");
} catch (IllegalArgumentException e) {
    System.out.println("rejected");
}`, ['parsed', 'rejected', '8', '1.8'], 1, 'The old 1.8.0_412 format is not a valid Java 9+ version string.'],
  ['o', `List<Runtime.Version> vs = new ArrayList<>();
for (String s : List.of("17.0.10", "17.0.2", "11.0.22")) vs.add(Runtime.Version.parse(s));
Collections.sort(vs);
System.out.println(vs);`, ['[11.0.22, 17.0.2, 17.0.10]', '[11.0.22, 17.0.10, 17.0.2]', '[17.0.10, 17.0.2, 11.0.22]', '[17.0.2, 17.0.10, 11.0.22]'], 0, 'Runtime.Version is Comparable and compares numerically.'],
  ['o', `List<String> vs = new ArrayList<>(List.of("17.0.10", "17.0.2", "11.0.22"));
Collections.sort(vs);
System.out.println(vs);`, ['[11.0.22, 17.0.2, 17.0.10]', '[17.0.2, 17.0.10, 11.0.22]', '[11.0.22, 17.0.10, 17.0.2]', '[17.0.10, 11.0.22, 17.0.2]'], 2, 'String sort is character by character: "17.0.1…" < "17.0.2".'],
  ['o', `Runtime.Version v = Runtime.Version.parse("17.0.2");
System.out.println(v.feature() + 44);`, ['61', '17.044', '1744', '65'], 0, 'Class-file major version = feature release + 44.'],
  ['o', `int[] lts = {8, 11, 17, 21, 25};
int gaps = 0;
for (int i = 1; i < lts.length; i++) gaps += lts[i] - lts[i - 1];
System.out.println(gaps / (lts.length - 1));`, ['4', '5', '3', '4.25'], 0, 'Gaps 3 + 6 + 4 + 4 = 17; 17 / 4 = 4 with integer division.'],
  ['t', 'What does LTS mean in Java, and why do most companies run an LTS release?', 'LTS (long-term support) is a promise by JDK vendors such as Oracle, Adoptium, Amazon, Microsoft, Red Hat and Azul to keep shipping security and bug-fix updates for a release for several years. Non-LTS releases only get updates for six months, until the next feature release ships. The code is built the same way; the difference is support.\nCompanies prefer LTS because they can stay on one version for years while still receiving quarterly security patches, and frameworks set their baselines to LTS releases (Spring Boot 3 requires 17). The LTS releases are 8, 11, 17, 21 and 25, now one every two years.'],
  ['t', 'Explain Java’s six-month release cadence and why it replaced the old model.', 'Since Java 10 the OpenJDK project ships a feature release every March and September, like a train that leaves on time: finished features are in, unfinished ones wait six months. Between feature releases, update releases ship every quarter with fixes only.\nThe old model shipped when big features were ready, which meant multi-year gaps (Java 8 in 2014, Java 9 delayed to 2017 by the module system). The cadence makes releases small and predictable, and big features can be developed across several releases as previews or incubator modules instead of blocking a release.'],
  ['t', 'What is the difference between a preview feature and an incubator module?', 'A preview feature (JEP 12) is a fully specified language or VM feature, such as record patterns in Java 19 and 20, that may still change. You enable it with --enable-preview at both javac and java time, and the class file then only runs on that exact release. It becomes final or is withdrawn, as string templates were in Java 23.\nAn incubator module (JEP 11) is an experimental API, packaged as a module named jdk.incubator.*, such as the Vector API. You enable it with --add-modules, and the JVM warns at startup. When it graduates, its package name changes (the HTTP client moved from jdk.incubator.http to java.net.http in 11), so incubator code needs edits.'],
  ['t', 'Why did so many systems stay on Java 8, and how would you migrate one to Java 21?', 'Java 9 introduced strong encapsulation of JDK internals and Java 11 removed the Java EE and CORBA modules and JavaFX, so old libraries that used sun.* classes or javax.xml.bind broke. Oracle’s 2019 licence change for Oracle JDK 8 updates added uncertainty, and many teams chose not to touch working systems.\nA migration: switch to a free OpenJDK build (Temurin or Corretto), upgrade build plugins and dependencies to versions that support 21, run jdeps --jdk-internals to find internal API use, add removed APIs back as Maven dependencies (Jakarta XML Binding), fix --add-opens warnings properly rather than permanently, run the full test suite on 11, then 17, then 21, and only then start using new language features.'],
  ['t', 'What is a JEP and why is it worth reading one?', 'A JEP (JDK Enhancement Proposal) is the numbered design document for a significant change to the JDK: summary, goals, non-goals, motivation, description, alternatives and risks. It moves from Draft to Candidate, Proposed to Target, Targeted, Integrated and Completed. Examples: JEP 286 (var), JEP 395 (records), JEP 444 (virtual threads).\nReading the JEP explains why a feature exists and what the designers deliberately left out, which prevents misuse. For example JEP 444 explains that virtual threads are for high-throughput blocking code, not for speeding up CPU-bound work, and that they should not be pooled.'],
  ['t', 'Read the version string 21.0.5+11-LTS and explain how you would compare two versions in code.', 'Since Java 9 versions follow feature.interim.update.patch+build-optional. In 21.0.5+11-LTS the feature release is 21, interim 0, update 5 (the fifth quarterly update), build 11, and the optional text LTS. Trailing zeros are omitted, so the GA release is just 21. Before 9 the scheme was 1.8.0_412.\nIn code use Runtime.version() for the running JVM, or Runtime.Version.parse(s), and compare with compareTo, which compares the numbers. Comparing the strings is wrong: "17.0.13".compareTo("17.0.9") is negative because the character 1 sorts before 9.'],
  ['t', 'Name the headline features of Java 8, 11, 17, 21 and 25.', 'Java 8: lambdas, streams, Optional, default methods, java.time. Java 11: the standard HttpClient, String helpers (isBlank, strip, lines, repeat), var in lambda parameters, single-file source launch, removal of Java EE modules. Java 17: sealed classes final, plus everything since 11 such as records, text blocks, switch expressions and pattern matching for instanceof.\nJava 21: virtual threads, record patterns, pattern matching for switch, sequenced collections. Java 25: compact source files with instance main methods, module import declarations, flexible constructor bodies, scoped values, compact object headers as a product feature.'],
  ['t', 'You are starting a new Spring Boot service in late 2026. Which Java version do you pick and why?', 'The default is the newest LTS that the framework supports, which is Java 25: it gets years of quarterly security updates from vendors, and it brings features such as scoped values, module imports and compact object headers. If the organisation or a key library is not ready for 25, Java 21 is the conservative choice; it is still an LTS and has virtual threads and pattern matching.\nA non-LTS release such as 27 is viable only if the team can upgrade every six months, which needs good tests and an automated container build. Java 8 or 11 would be a mistake for new work: Spring Boot 3 needs at least 17.'],
  ['t', 'What changed about Oracle JDK licensing, and why did it push people to other distributions?', 'From April 2019 Oracle JDK 8 updates required a paid subscription for commercial production use, and Oracle JDK 11 was released under the Oracle Technology Network licence with the same restriction. Many organisations did not want a licence audit risk, so they switched to free OpenJDK builds such as Eclipse Temurin, Amazon Corretto, Azul Zulu, Microsoft and Red Hat builds, which are built from the same source code.\nSince Java 17 Oracle JDK is again free to use under the No-Fee Terms and Conditions licence, until a year after the next LTS. The key point for interviews: OpenJDK is the open-source project, and the distributions are builds of it with different support offers.'],
  ['t', 'Why does a class compiled with --enable-preview not run on a newer Java release?', 'When javac compiles code that uses a preview feature it marks the class file with minor version 0xFFFF and the major version of that exact release. The JVM refuses to load such a class unless it is the same release and --enable-preview is passed at run time.\nThis is deliberate: a preview feature may change syntax or semantics, or be removed, in the next release, so bytecode compiled against one preview must never silently run with another. It is also why preview features must not reach production: you would be locked to one six-month release with no long-term updates.'],
  ['c', 'Release calendar', 'Write class `Releases` with `static boolean isLts(int v)` (true for 8, 11, and every fourth release from 17: 17, 21, 25, 29 …) and `static String released(int v)` for v ≥ 10 returning e.g. "March 2018" for 10 and "September 2025" for 25 (even releases in March, odd in September, two per year starting 2018).', `class Releases {
    static boolean isLts(int v) {
        return v == 8 || v == 11 || v == 17 || v == 21;
    }
    static String released(int v) {
        return "March " + (2018 + v - 10);
    }
}`, `check(Releases.isLts(8) && Releases.isLts(11) && Releases.isLts(17), "8, 11, 17 are LTS");
check(Releases.isLts(25) && Releases.isLts(29), "25 and 29 are LTS");
check(!Releases.isLts(22) && !Releases.isLts(23) && !Releases.isLts(9), "22, 23, 9 are not LTS");
checkEq("March 2018", Releases.released(10), "released(10)");
checkEq("September 2025", Releases.released(25), "released(25)");
checkEq("March 2026", Releases.released(26), "released(26)");`, `class Releases {
    static boolean isLts(int v) {
        return v == 8 || v == 11 || (v >= 17 && (v - 17) % 4 == 0);
    }
    static String released(int v) {
        int year = 2018 + (v - 10) / 2;
        return (v % 2 == 0 ? "March " : "September ") + year;
    }
}`],
  ['c', 'Compare dotted versions', 'Write class `Versions` with `static int compare(String a, String b)` that compares dotted version numbers such as "17.0.13" and "17.0.9" numerically, part by part, treating missing parts as 0 ("21" equals "21.0.0"). Return a negative number, zero or a positive number.', `class Versions {
    static int compare(String a, String b) {
        return a.compareTo(b);
    }
}`, `check(Versions.compare("17.0.13", "17.0.9") > 0, "17.0.13 > 17.0.9");
check(Versions.compare("11.0.2", "11.0.10") < 0, "11.0.2 < 11.0.10");
checkEq(0, Versions.compare("21", "21.0.0"), "21 == 21.0.0");
check(Versions.compare("8", "11") < 0, "8 < 11");
check(Versions.compare("25.0.1", "25") > 0, "25.0.1 > 25");`, `class Versions {
    static int compare(String a, String b) {
        String[] x = a.split("\\\\."), y = b.split("\\\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int p = i < x.length ? Integer.parseInt(x[i]) : 0;
            int q = i < y.length ? Integer.parseInt(y[i]) : 0;
            if (p != q) return Integer.compare(p, q);
        }
        return 0;
    }
}`],
  ['c', 'Feature release from any version string', 'Write class `Legacy` with `static int feature(String version)` that returns the feature release from both the old and new schemes: "1.8.0_412" → 8, "1.7.0" → 7, "11.0.2" → 11, "21" → 21, "17-ea" → 17, "21.0.5+11-LTS" → 21.', `class Legacy {
    static int feature(String version) {
        return Integer.parseInt(version.split("\\\\.")[0]);
    }
}`, `checkEq(8, Legacy.feature("1.8.0_412"), "1.8.0_412");
checkEq(7, Legacy.feature("1.7.0"), "1.7.0");
checkEq(11, Legacy.feature("11.0.2"), "11.0.2");
checkEq(21, Legacy.feature("21"), "21");
checkEq(17, Legacy.feature("17-ea"), "17-ea");
checkEq(21, Legacy.feature("21.0.5+11-LTS"), "21.0.5+11-LTS");`, `class Legacy {
    static int feature(String version) {
        String[] parts = version.split("[.+_-]");
        int first = Integer.parseInt(parts[0]);
        return first == 1 ? Integer.parseInt(parts[1]) : first;
    }
}`],
],
'jdk-jre-jvm': [
  ['m', 'Which statement about JDK, JRE and JVM is correct?', ['The JVM contains the JDK', 'The JRE contains the JDK', 'They are three unrelated products', 'The JDK contains a JRE, which contains a JVM'], 3, 'JDK ⊃ JRE ⊃ JVM.'],
  ['m', 'What does the JRE add to the JVM?', ['The Java SE class library and runtime configuration', 'The javac compiler', 'An IDE', 'A second garbage collector'], 0, 'A JVM without java.base and friends cannot even print a line.'],
  ['m', 'Which tool is part of the JDK but not of a runtime image?', ['java', 'keytool', 'javac', 'The garbage collector'], 2, 'Compiling is a development job; javac lives only in the JDK.'],
  ['m', 'What is HotSpot?', ['A Java IDE', 'A JDK distribution from Amazon', 'The OpenJDK implementation of the JVM', 'A garbage collector'], 2, 'HotSpot is OpenJDK’s JVM, named after finding and compiling hot code.'],
  ['m', 'Which document defines the class-file format and the bytecode instructions?', ['The Java Language Specification', 'The JEP index', 'The TCK', 'The Java Virtual Machine Specification'], 3, 'The JVMS defines class files, bytecode, runtime areas, loading and linking.'],
  ['m', 'Why can Kotlin and Scala run on the JVM?', ['They are translated to Java source first', 'They compile to class files containing bytecode', 'The JVM includes their interpreters', 'They require GraalVM'], 1, 'The JVM runs class files; it does not care which language produced them.'],
  ['m', 'Since which release does Oracle no longer offer a separate JRE download?', ['Java 8', 'Java 9', 'Java 17', 'Java 11'], 3, 'From Java 11; build runtimes with jlink or use a vendor jre package.'],
  ['m', 'What does `jlink` produce?', ['A runtime image containing only the chosen modules', 'An executable JAR', 'A native executable', 'Javadoc HTML'], 0, 'jlink assembles a custom runtime from modules.'],
  ['m', 'What is OpenJDK?', ['Oracle’s paid JDK', 'A JDK fork by Red Hat', 'A Java IDE', 'The open-source reference implementation of Java SE'], 3, 'Distributions such as Temurin and Oracle JDK are builds of OpenJDK.'],
  ['m', 'What is the TCK?', ['A tuning toolkit for the JIT', 'The test suite a build must pass to claim Java SE compatibility', 'A licence for commercial use', 'A container image'], 1, 'The Technology Compatibility Kit (JCK) proves conformance to the spec.'],
  ['m', 'Which distribution comes from the Eclipse Adoptium working group?', ['Corretto', 'Zulu', 'Temurin', 'Liberica'], 2, 'Temurin, formerly AdoptOpenJDK.'],
  ['m', 'Which statement about Oracle JDK since Java 17 is correct?', ['It is free under the No-Fee Terms and Conditions licence for a limited time per release', 'It is always paid', 'It is not TCK-certified', 'It contains features missing from OpenJDK'], 0, 'NFTC: free until a year after the next LTS, then updates need a subscription.'],
  ['m', 'What does GraalVM’s native-image do?', ['Compiles Java to JavaScript', 'Compiles the app and needed JDK parts ahead of time into a native executable', 'Speeds up javac', 'Packages a JAR with a JRE'], 1, 'AOT compilation with a closed-world assumption.'],
  ['m', 'What is a native image’s main weakness?', ['It cannot use the standard library', 'It starts slowly', 'It only runs on Linux', 'Dynamic features such as reflection need build-time configuration'], 3, 'The closed world means anything not seen at build time is missing.'],
  ['m', 'Which tool reads `JAVA_HOME` to find the JDK?', ['Maven and Gradle', 'The Windows kernel', 'javac', 'The CPU'], 0, 'Build tools and IDEs use JAVA_HOME; the shell uses PATH.'],
  ['m', '`java.lang.UnsupportedClassVersionError: … class file version 65.0 … up to 61.0` means:', ['Compiled for 17, running on 21', 'Compiled for 21, running on 17', 'The JAR is signed incorrectly', 'A preview feature is missing'], 1, '65 − 44 = 21 compiled, 61 − 44 = 17 running.'],
  ['m', 'Which command installs Temurin 21 with SDKMAN?', ['sdk install java 21.0.5-tem', 'sdkman add temurin 21', 'jenv install 21', 'apt get jdk-tem'], 0, 'SDKMAN identifiers are version-vendor, e.g. 21.0.5-tem.'],
  ['m', 'What does `jenv local 21` do?', ['Downloads JDK 21', 'Changes JAVA_HOME system-wide', 'Writes .java-version so this directory uses JDK 21', 'Compiles with --release 21'], 2, 'jenv switches between JDKs already registered with jenv add.'],
  ['m', 'What is Eclipse OpenJ9?', ['A Java IDE', 'An alternative JVM implementation with a small footprint', 'A build tool', 'A preview feature'], 1, 'OpenJ9 (IBM Semeru) is a different JVM; HotSpot -XX flags do not all apply.'],
  ['m', 'For a production container running a prebuilt JAR, the best base is:', ['A full JDK image, to be safe', 'Any image with Java source code', 'A JRE or jlinked runtime image', 'An image with Maven installed'], 2, 'Build with a JDK, run with the smallest runtime that has your modules.'],
  ['o', `int major = 65;
System.out.println("Java " + (major - 44));`, ['Java 6544', 'Java 21', 'Java 65', 'Java 19'], 1, 'Parentheses force the subtraction first: 65 − 44 = 21.'],
  ['o', `String msg = "class file version 65.0, this version only recognizes up to 61.0";
String[] w = msg.split(" ");
int compiled = (int) Double.parseDouble(w[3].replace(",", "")) - 44;
int runtime = (int) Double.parseDouble(w[w.length - 1]) - 44;
System.out.println(compiled + " > " + runtime);`, ['17 > 21', '65 > 61', '21 > 17', '21 > 61'], 2, 'Class-file versions 65 and 61 are Java 21 and Java 17.'],
  ['o', `System.out.println(Runtime.Version.parse("21.0.5.11.1").version().size());`, ['3', '4', '1', '5'], 3, 'version() lists every numeric part: [21, 0, 5, 11, 1].'],
  ['o', `String spec = System.getProperty("java.vm.specification.name");
System.out.println(spec.startsWith("Java Virtual"));`, ['true', 'false', 'null', 'NullPointerException'], 0, 'Every certified JVM reports "Java Virtual Machine Specification".'],
  ['o', `System.out.println(System.getProperty("no.such.key") + " " + System.getProperty("no.such.key", "default"));`, ['default default', ' default', 'null default', 'NullPointerException'], 2, 'A missing property is null unless you pass a default.'],
  ['o', `public class Main {
    enum Layer { JVM, JRE, JDK }
    static boolean contains(Layer outer, Layer inner) { return outer.compareTo(inner) >= 0; }
    public static void main(String[] args) {
        System.out.println(contains(Layer.JDK, Layer.JVM) + " " + contains(Layer.JRE, Layer.JDK));
    }
}`, ['true true', 'true false', 'false true', 'false false'], 1, 'Enum compareTo uses declaration order: JDK ⊇ JVM, but JRE does not contain JDK.'],
  ['o', `List<String> path = List.of("C:/jdk-17/bin", "C:/jdk-21/bin");
Set<String> files = Set.of("C:/jdk-17/bin/java", "C:/jdk-21/bin/java", "C:/jdk-21/bin/javac");
String java = null, javac = null;
for (String dir : path) {
    if (java == null && files.contains(dir + "/java")) java = dir;
    if (javac == null && files.contains(dir + "/javac")) javac = dir;
}
System.out.println(java + " " + javac);`, ['C:/jdk-21/bin C:/jdk-21/bin', 'C:/jdk-17/bin C:/jdk-17/bin', 'C:/jdk-17/bin null', 'C:/jdk-17/bin C:/jdk-21/bin'], 3, 'PATH lookup takes the first directory that has the tool, so java and javac can come from different JDKs.'],
  ['o', `String[] parts = "21.0.5-tem".split("-");
System.out.println(parts[1] + " " + parts[0]);`, ['tem 21.0.5', '21.0.5 tem', '21 tem', 'tem 21'], 0, 'split("-") gives ["21.0.5", "tem"].'],
  ['o', `String home = "/opt/jdk-21";
System.out.println(home + "/bin/javac".length());`, ['/opt/jdk-21/bin/javac', '/opt/jdk-2110', '21', '/opt/jdk-21 10'], 1, 'Method calls bind tighter than +: "/bin/javac".length() is 10, then appended.'],
  ['o', `Runtime.Version a = Runtime.Version.parse("21.0.5+11-LTS");
Runtime.Version b = Runtime.Version.parse("21.0.5+11");
System.out.println(a.equals(b) + " " + a.equalsIgnoreOptional(b));`, ['true true', 'false false', 'true false', 'false true'], 3, 'equals includes the optional "LTS" text; equalsIgnoreOptional does not.'],
  ['o', `System.out.println(String.class.getModule().getName() + " " + java.sql.Connection.class.getModule().getName());`, ['java.base java.sql', 'java.lang java.sql', 'null null', 'unnamed unnamed'], 0, 'String lives in java.base; JDBC in java.sql.'],
  ['o', `String deps = "java.base,java.logging,java.sql";
System.out.println(deps.split(",").length + " " + deps.contains("java.desktop"));`, ['2 false', '3 true', '3 false', '4 false'], 2, 'Three modules; java.desktop is not among them, so a jlinked runtime would leave it out.'],
  ['t', 'Explain the difference between the JDK, the JRE and the JVM.', 'The JVM is the virtual machine: it loads class files, verifies them, and executes bytecode with an interpreter and JIT compilers while a garbage collector manages the heap. HotSpot, OpenJ9 and GraalVM are implementations of the JVM specification. The JRE is the JVM plus the Java SE class library (java.base, java.sql, java.net.http …) and runtime configuration: everything needed to run a program.\nThe JDK is the JRE plus development tools: javac, jar, javadoc, jshell, javap, jlink, jpackage, jdb, and diagnostic tools such as jcmd and jfr. Developers install a JDK; production machines only need a runtime. Since Java 11 there is no separate Oracle JRE; you build one with jlink or use a vendor JRE image.'],
  ['t', 'Why is there no separate JRE download since Java 11, and what replaced it?', 'Java 9 split the platform into modules and replaced rt.jar with a modular runtime image. Once an application can say exactly which modules it needs, a fixed one-size JRE is wasteful, and desktop applets and Web Start, which needed a system-wide JRE, were on their way out. Oracle stopped shipping a JRE with Java 11.\nThe replacement is jlink: run jdeps --print-module-deps on the application, pass the module list to jlink --add-modules with --strip-debug and --no-man-pages, and you get a runtime containing only those modules, often a fraction of the JDK’s size. Vendors such as Temurin still publish JRE-style builds and container images for convenience.'],
  ['t', 'What is the relationship between OpenJDK, Oracle JDK, Temurin and Corretto?', 'OpenJDK is the open-source project and reference implementation of Java SE, licensed GPLv2 with the Classpath Exception. Oracle JDK, Eclipse Temurin, Amazon Corretto, Azul Zulu, Microsoft and Red Hat builds are all distributions: builds of the OpenJDK source, packaged with installers and an update policy, and certified with the TCK.\nFor your code they behave the same. The differences are licence and support: Temurin and Corretto are free with long LTS updates; Oracle JDK is free under NFTC for a limited period per release and otherwise needs a subscription. Teams should pick one distribution and a routine for applying quarterly updates.'],
  ['t', 'What is the TCK and why does it matter when choosing a distribution?', 'The Technology Compatibility Kit (also called the JCK) is a large test suite, licensed from Oracle, that checks a Java implementation against the Java SE specifications: the language, the JVM and the APIs. A build that passes it may be called Java SE compatible.\nIt matters because it is the reason you can switch between Temurin, Corretto, Zulu or Oracle JDK without changing code: they implement the same specification and pass the same tests. When evaluating a less common distribution, checking that it is TCK-certified is the first step; the next are update frequency and support terms.'],
  ['t', 'What are the trade-offs of a GraalVM native image compared with running on HotSpot?', 'A native image is compiled ahead of time into a standalone executable that includes the application and the parts of the JDK it uses. It starts in tens of milliseconds and uses much less memory because there is no class loading, interpretation or JIT warm-up. That suits serverless functions, CLI tools and dense deployments.\nThe costs are long build times, usually lower peak throughput than the C2 or Graal JIT with real profiles, and the closed-world assumption: reflection, dynamic proxies, resources and serialization must be known at build time, so frameworks have to generate configuration (Spring Boot 3 AOT, Quarkus). Long-running services usually stay on HotSpot, and Java 24+ AOT caches (Project Leyden) improve HotSpot startup without those restrictions.'],
  ['t', 'Your build fails with UnsupportedClassVersionError on a colleague’s machine. How do you diagnose and fix it?', 'The error means a class was compiled for a newer Java than the JVM running it: class file version 65 is Java 21, 61 is Java 17 (version minus 44). Typically the shell’s PATH finds one JDK while JAVA_HOME, used by Maven, Gradle or the IDE, points at another, or a dependency was built for a newer release.\nDiagnose with java -version, where java or which -a java, and mvn -v or gradle -version, which print the Java home they use. Fix by making JAVA_HOME and PATH agree, and stop it recurring by pinning the JDK in the project: Gradle or Maven toolchains, .sdkmanrc or .java-version, and javac --release set to the oldest version you must support.'],
  ['t', 'How do you manage several JDK versions on one developer machine?', 'Use a version manager rather than editing environment variables by hand. SDKMAN on Linux, macOS or WSL installs JDKs by identifier (sdk install java 21.0.5-tem), switches per shell (sdk use) or globally (sdk default), and reads a project’s .sdkmanrc with sdk env. jenv registers JDKs you installed yourself and switches per directory with a .java-version file. On Windows, install with winget or Scoop and set JAVA_HOME.\nIn the build itself, Gradle or Maven toolchains choose the JDK for compilation regardless of the shell, and javac --release N guarantees the bytecode and API level. That way every developer and CI produce the same output.'],
  ['t', 'Why can the same JAR run on HotSpot, OpenJ9 and GraalVM?', 'All three implement the Java Virtual Machine Specification, which defines the class-file format, bytecode semantics, loading, linking and initialisation, and all ship the same Java SE class library from OpenJDK. A JAR contains only class files and resources, so any conforming JVM can load and execute them with the same observable behaviour.\nWhat differs is the engine: garbage collectors, JIT compilers, startup tricks, memory footprint and command-line flags. Code that relies on internal JDK classes (sun.*), on a specific GC flag or on timing can behave differently, which is one more reason to stick to the public API.'],
  ['t', 'What is a JVM in the abstract, and what does the specification deliberately leave out?', 'Abstractly, a JVM is a machine that loads class files, verifies them, links them, initialises classes and executes bytecode on a stack-based instruction set, with per-thread stacks and a shared heap. The specification defines those behaviours precisely so that any implementation runs any valid class file the same way.\nIt deliberately leaves out how memory is managed (which garbage collector, heap layout), whether and how code is compiled to native instructions (interpreter, JIT, AOT), object layout, and thread scheduling details. That freedom is why HotSpot can have several collectors and tiered JIT, OpenJ9 can use shared class caches, and GraalVM can compile ahead of time.'],
  ['t', 'Which base image and runtime would you use to containerise a Spring Boot service, and why?', 'Use a multi-stage build. The build stage uses a JDK image such as eclipse-temurin:21-jdk to run Maven or Gradle. The runtime stage copies only the JAR onto a runtime image such as eclipse-temurin:21-jre, so the final image is smaller, pulls faster, and contains no compiler or build tools that increase the attack surface.\nFor even smaller images, add a jlink stage: jdeps --print-module-deps lists the modules, jlink builds a runtime with only those, and the final stage copies it onto a minimal OS image. Pin the exact JDK version, rebuild regularly for quarterly security updates, and make sure the JVM respects container memory limits (it does by default since Java 10).'],
  ['c', 'Class-file versions', 'Write class `ClassVersions` with `static int javaFor(int major)` (major version → Java feature release, e.g. 65 → 21, 52 → 8), `static int majorFor(int java)` (21 → 65) and `static boolean canRun(int compiledMajor, int runtimeJava)` (true when the runtime is at least as new as the compiled class).', `class ClassVersions {
    static int javaFor(int major) { return major - 40; }
    static int majorFor(int java) { return java + 40; }
    static boolean canRun(int compiledMajor, int runtimeJava) { return true; }
}`, `checkEq(21, ClassVersions.javaFor(65), "javaFor(65)");
checkEq(8, ClassVersions.javaFor(52), "javaFor(52)");
checkEq(61, ClassVersions.majorFor(17), "majorFor(17)");
check(ClassVersions.canRun(61, 21), "17 class on Java 21");
check(!ClassVersions.canRun(65, 17), "21 class on Java 17");
check(ClassVersions.canRun(69, 25), "25 class on Java 25");`, `class ClassVersions {
    static int javaFor(int major) { return major - 44; }
    static int majorFor(int java) { return java + 44; }
    static boolean canRun(int compiledMajor, int runtimeJava) { return javaFor(compiledMajor) <= runtimeJava; }
}`],
  ['c', 'Which JDK does PATH find?', 'Write class `JavaPath` with `static String firstWith(java.util.List<String> path, java.util.Set<String> files, String tool)` that returns the first directory in `path` for which `files` contains `dir + "/" + tool`, or `null` if none does.', `class JavaPath {
    static String firstWith(java.util.List<String> path, java.util.Set<String> files, String tool) {
        String found = null;
        for (String dir : path) if (files.contains(dir + "/" + tool)) found = dir;
        return found;
    }
}`, `List<String> path = List.of("/a/bin", "/b/bin", "/c/bin");
Set<String> files = Set.of("/a/bin/java", "/b/bin/java", "/b/bin/javac", "/c/bin/javac", "/c/bin/jshell");
checkEq("/a/bin", JavaPath.firstWith(path, files, "java"), "java");
checkEq("/b/bin", JavaPath.firstWith(path, files, "javac"), "javac");
checkEq("/c/bin", JavaPath.firstWith(path, files, "jshell"), "jshell");
checkEq(null, JavaPath.firstWith(path, files, "jlink"), "jlink missing");`, `class JavaPath {
    static String firstWith(java.util.List<String> path, java.util.Set<String> files, String tool) {
        for (String dir : path) if (files.contains(dir + "/" + tool)) return dir;
        return null;
    }
}`],
  ['c', 'SDKMAN identifiers', 'Write class `Sdk` with `static String version(String id)` and `static String vendor(String id)` for SDKMAN identifiers of the form `<version>-<code>`, e.g. "21.0.5-tem". The code is everything after the **last** `-`. `vendor` maps tem → "Temurin", amzn → "Corretto", zulu → "Zulu", oracle → "Oracle", graal → "GraalVM", anything else → "unknown".', `class Sdk {
    static String version(String id) { return id.split("-")[0]; }
    static String vendor(String id) { return "Temurin"; }
}`, `checkEq("21.0.5", Sdk.version("21.0.5-tem"), "version tem");
checkEq("Temurin", Sdk.vendor("21.0.5-tem"), "vendor tem");
checkEq("Corretto", Sdk.vendor("17.0.13-amzn"), "vendor amzn");
checkEq("GraalVM", Sdk.vendor("25-graal"), "vendor graal");
checkEq("25.ea.3", Sdk.version("25.ea.3-open"), "version with letters");
checkEq("unknown", Sdk.vendor("25.ea.3-open"), "unknown vendor");
checkEq("8.0.432.fx", Sdk.version("8.0.432.fx-zulu"), "version with suffix");`, `class Sdk {
    static String version(String id) { return id.substring(0, id.lastIndexOf('-')); }
    static String vendor(String id) {
        return switch (id.substring(id.lastIndexOf('-') + 1)) {
            case "tem" -> "Temurin";
            case "amzn" -> "Corretto";
            case "zulu" -> "Zulu";
            case "oracle" -> "Oracle";
            case "graal" -> "GraalVM";
            default -> "unknown";
        };
    }
}`],
],
'first-program': [
  ['m', 'What does `javac Main.java` produce for a file declaring `Main` with a static nested class `Node`?', ['Main.class only', 'Main.jar', 'Main.exe', 'Main.class and Main$Node.class'], 3, 'Every class, nested ones included, gets its own class file.'],
  ['m', 'Which command correctly runs a compiled class `Main` in the unnamed package from the current folder?', ['java Main.class', 'java Main.java.class', 'javac Main', 'java Main'], 3, 'java takes a class name. (java Main.java is source launch, a different mode.)'],
  ['m', 'A file contains `public class Report`. What must the file be called?', ['report.java', 'Report.class', 'Report.java', 'Any name ending in .java'], 2, 'The public top-level class name and the file name must match exactly, case included.'],
  ['m', 'In `java Main Ada Lovelace`, what is `args[0]`?', ['"Main"', '"java"', '"Ada Lovelace"', '"Ada"'], 3, 'Unlike C, the program name is not in args; arguments are split on spaces unless quoted.'],
  ['m', 'Why is `main` declared `static`?', ['So the launcher can call it without creating an object', 'So it runs faster', 'So it can be overridden', 'Because void methods must be static'], 0, 'No instance exists when the program starts (instance main in Java 25 changes the launcher, not this reasoning).'],
  ['m', 'Which signature is also accepted as a classic entry point?', ['public void main(String[] args) in Java 17', 'public static int main(String[] args)', 'public static void main(String... args)', 'static void Main(String[] args)'], 2, 'Varargs is the same as an array parameter at the bytecode level.'],
  ['m', 'Where must the class `com.acme.app.Main` be found under a classpath directory root?', ['com.acme.app/Main.class', 'com/acme/app/Main.class', 'Main.class at the root', 'app/Main.class'], 1, 'Package segments map to nested folders.'],
  ['m', 'What does `javac -d out src/com/acme/app/Main.java` do with the class file?', ['Writes out/Main.class', 'Deletes old class files', 'Writes it next to the source', 'Writes out/com/acme/app/Main.class, creating the folders'], 3, '-d sets the output root; javac builds the package folders below it.'],
  ['m', 'What is the classpath if no -cp option and no CLASSPATH variable are set?', ['The current directory', 'Empty', 'The JDK installation folder', 'The user’s home folder'], 0, 'The default classpath is `.`.'],
  ['m', 'Which separator do classpath entries use on Linux and macOS?', [';', ',', ':', '|'], 2, 'Colon on Unix-like systems, semicolon on Windows.'],
  ['m', 'Two JARs on the classpath both contain `org/util/Strings.class`. Which is used?', ['The newer one', 'The one listed first on the classpath', 'The larger one', 'The JVM refuses to start'], 1, 'The class loader takes the first match: the later copy is silently shadowed.'],
  ['m', 'What does `-cp "lib/*"` mean?', ['Every .class file in lib', 'Every subfolder of lib', 'The lib folder as a package root', 'Every JAR file directly in lib'], 3, 'The wildcard expands to all JARs in that folder, not subfolders or class files.'],
  ['m', '“Error: Could not find or load main class Main” most likely means:', ['The class name or classpath is wrong', 'main has the wrong signature', 'The class threw an exception', 'The JDK is too old'], 0, 'The launcher could not locate that class name on its classpath.'],
  ['m', '“Main method not found in class Main” means:', ['The class could not be found', 'The class was found but main has the wrong signature', 'The classpath is empty', 'The file name is wrong'], 1, 'Loading succeeded; the launcher could not find a suitable main.'],
  ['m', 'The code compiles, but running it throws `NoClassDefFoundError: com/google/gson/Gson`. Why?', ['Gson has a bug', 'An import is missing', 'The Gson JAR is missing from the run-time classpath', 'main is not public'], 2, 'It was on the compile classpath but not when running.'],
  ['m', 'What does an `import` statement do?', ['Loads the class into memory', 'Copies the class into your JAR', 'Adds the JAR to the classpath', 'Lets you use a simple name instead of the fully qualified name in this file'], 3, 'Imports are compile-time naming shortcuts only.'],
  ['m', 'Which package is imported automatically into every file?', ['java.lang', 'java.util', 'java.io', 'none'], 0, 'String, System, Math, Integer … need no import.'],
  ['m', 'What does `javac --release 17` check that `-source 17 -target 17` does not?', ['Syntax errors', 'That only APIs present in Java 17 are used', 'Code style', 'Unused imports'], 1, '--release compiles against the Java 17 API signatures.'],
  ['m', 'Where should JVM options such as `-Xmx512m` go on the java command line?', ['After the program arguments', 'Anywhere', 'Before the main class name', 'In the source file'], 2, 'Everything after the class name is passed to main as args.'],
  ['m', 'Which statement about the unnamed (default) package is true?', ['Classes in named packages cannot import from it', 'It is required for main classes', 'It is faster', 'It is java.lang'], 0, 'You cannot import a class from the unnamed package, so real code always uses packages.'],
  ['o', `System.out.println(args.length);`, ['0', '1', 'null', 'ArrayIndexOutOfBoundsException'], 0, 'With no command-line arguments args is an empty array, never null.'],
  ['o', `public class Main {
    static class Inner { }
    public static void main(String[] args) {
        System.out.println(Inner.class.getName() + " " + Inner.class.getSimpleName() + " " + Inner.class.getCanonicalName());
    }
}`, ['Main.Inner Inner Main.Inner', 'Main$Inner Inner Main.Inner', 'Main$Inner Main$Inner Main$Inner', 'Inner Inner Inner'], 1, 'The binary name uses $, the canonical (source) name uses a dot.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        Runnable a = new Runnable() { public void run() { } };
        Runnable b = new Runnable() { public void run() { } };
        System.out.println(a.getClass().getName() + " " + b.getClass().getName());
    }
}`, ['Main$1 Main$1', 'Runnable Runnable', 'Main$1 Main$2', 'Main$a Main$b'], 2, 'Anonymous classes are numbered in order of appearance in the source.'],
  ['o', `String fqcn = "com.acme.app.Main";
System.out.println(fqcn.replace('.', '/') + ".class");`, ['com/acme/app/Main.class', 'com.acme.app.Main.class', 'com/acme/app/Main/class', 'Main.class'], 0, 'That is the path the class loader looks for under each classpath root.'],
  ['o', `String cp = "out;lib/a.jar;lib/b.jar";
System.out.println(cp.split(";").length + " " + cp.split(":").length);`, ['3 3', '1 3', '3 0', '3 1'], 3, 'There is no colon in the string, so split(":") returns one element.'],
  ['o', `List<String> cp = List.of("out", "lib/new-utils.jar", "lib/old-utils.jar");
Map<String, Set<String>> jars = Map.of(
    "out", Set.of("com/acme/Main.class"),
    "lib/new-utils.jar", Set.of("org/u/Strings.class"),
    "lib/old-utils.jar", Set.of("org/u/Strings.class", "org/u/Dates.class"));
for (String cls : List.of("org/u/Strings.class", "org/u/Dates.class"))
    for (String e : cp)
        if (jars.get(e).contains(cls)) { System.out.println(cls + " <- " + e); break; }`, ['org/u/Strings.class <- lib/old-utils.jar\norg/u/Dates.class <- lib/old-utils.jar', 'org/u/Strings.class <- lib/new-utils.jar\norg/u/Dates.class <- lib/old-utils.jar', 'org/u/Strings.class <- lib/new-utils.jar', 'org/u/Dates.class <- lib/old-utils.jar'], 1, 'First match wins per class, so Strings comes from new-utils and Dates from old-utils: a mixed library.'],
  ['o', `System.out.println(java.util.Map.Entry.class.getName() + " " + java.util.Map.Entry.class.getPackageName());`, ['java.util.Map.Entry java.util', 'java.util.Map$Entry java.util.Map', 'java.util.Map$Entry java.util', 'Entry java.util'], 2, 'Nested types use $ in the binary name; the package is java.util.'],
  ['o', `public class Main {
    public static void main(String... args) {
        System.out.println("ok " + args.length);
    }
}`, ['ok 0', 'Main method not found', 'It does not compile', 'ok null'], 0, 'String... args is an array at run time, so the launcher accepts it.'],
  ['o', `public class Main {
    static { System.out.println("static init"); }
    public static void main(String[] args) {
        System.out.println("main");
    }
}`, ['main', 'main\nstatic init', 'static init', 'static init\nmain'], 3, 'The class is initialised before main is invoked, so its static initialiser runs first.'],
  ['o', `try {
    System.out.println("a");
    System.exit(0);
} finally {
    System.out.println("b");
}`, ['a\nb', 'a', 'b', 'a\nb\nb'], 1, 'System.exit stops the JVM; the finally block never runs.'],
  ['o', `System.out.println(java.sql.Date.class.getSuperclass().getName());`, ['java.sql.Timestamp', 'java.lang.Object', 'java.util.Date', 'java.time.LocalDate'], 2, 'java.sql.Date extends java.util.Date; the same simple name in two packages is why one must be fully qualified.'],
  ['o', `String fqcn = "com.acme.app.Main";
int i = fqcn.lastIndexOf('.');
System.out.println(fqcn.substring(0, i) + " | " + fqcn.substring(i + 1));`, ['com | acme.app.Main', 'com.acme.app | Main', 'com.acme.app. | Main', 'com.acme.app | .Main'], 1, 'Split at the last dot: package name, then simple name.'],
  ['t', 'What is the difference between what `javac` reads and what `java` reads?', 'javac reads source files by path: you give it Main.java (or an argument file listing sources), it parses and type-checks them, finds other sources it needs on the sourcepath, and writes one .class file per class into the -d folder, laid out by package.\njava reads a class name, not a file: java -cp out com.acme.app.Main starts a JVM, asks the application class loader to find com/acme/app/Main.class on the classpath, loads it and calls main. That is why java Main.class fails, and why the classpath matters only at run time for java but at compile time for javac’s resolution of library classes.'],
  ['t', 'Explain each part of `public static void main(String[] args)`.', 'public makes the method callable by the launcher, which is outside the class. static means it belongs to the class, so the launcher can call it before any object exists. void: a Java program reports its result through the exit status, set by System.exit(n), not by returning a value. main is the name the launcher looks up, and String[] args holds the command-line arguments after the class name (String... args is equivalent).\nThe compiler does not enforce any of this; the launcher does, reporting “Main method not found” if the signature is wrong. Java 25 relaxed the launcher (JEP 512): a non-private instance void main() is accepted, but the classic form remains the norm in libraries and frameworks.'],
  ['t', 'How do you troubleshoot “Error: Could not find or load main class com.acme.app.Main”?', 'The launcher could not find that class with the classpath it used. Check the name first: it must be the fully qualified name from the package line, not a file name (no .class, no slashes). Then find the package root: the folder containing com/acme/app/Main.class. Run java -cp <that root> com.acme.app.Main.\nOther causes: running from inside the package folder with the default classpath, a global CLASSPATH variable that does not include the needed folder, the wrong separator (; vs :), or the class failing to compile so no class file exists. If the message is “Main method not found” instead, loading worked and the signature of main is wrong.'],
  ['t', 'What is the classpath, and why does the order of its entries matter?', 'The classpath is the list of directories and JAR files where the application class loader (and javac) look for classes that are not part of the JDK. It is set with -cp, --class-path or the CLASSPATH environment variable and defaults to the current directory. Entries are separated by ; on Windows and : on Unix, and lib/* means all JARs in lib.\nOrder matters because the loader searches entries in order and uses the first match. If two JARs contain different versions of the same class, the one listed first wins silently, which can produce NoSuchMethodError or strange behaviour when classes from both versions are mixed. This “classpath hell” is a big reason for build tools’ dependency mediation and for the module system.'],
  ['t', 'What is the difference between NoClassDefFoundError and ClassNotFoundException?', 'ClassNotFoundException is a checked exception thrown when code explicitly asks for a class by name, for example Class.forName("com.mysql.cj.jdbc.Driver") or a class loader’s loadClass, and the class is not found. The program can catch it and react.\nNoClassDefFoundError is an Error thrown by the JVM when a class that was present at compile time cannot be found or initialised when the code that references it runs: a JAR missing from the run-time classpath, or a static initialiser that failed earlier. The fix is usually the classpath or the earlier initialisation failure, not a try-catch.'],
  ['t', 'How do packages relate to folders, and why should real code never use the unnamed package?', 'A class in package com.acme.app has the fully qualified name com.acme.app.Main and must be stored as com/acme/app/Main.class under a classpath root; javac -d creates that structure. By convention the sources mirror it (src/main/java/com/acme/app/Main.java). Package names use the reversed domain of the owner to avoid collisions.\nThe unnamed package has no name, so classes in named packages cannot import from it, it cannot be part of a module, and everything in it shares one namespace. It is fine for a one-file experiment; any code that others will use belongs in a named package.'],
  ['t', 'Why should you use `--release` instead of `-source` and `-target`?', '-source N makes javac accept only language features of Java N and -target N writes class files for that version, but javac still compiles against the API of the JDK running it. Code can therefore call a method that does not exist in Java N, compile fine, and fail at run time with NoSuchMethodError.\n--release N (Java 9+) sets the language level and class-file version and also compiles against the recorded API signatures of release N, so using List.getFirst() with --release 17 is a compile error. It is the single correct flag; Maven’s maven.compiler.release and Gradle’s options.release or toolchains map to it.'],
  ['t', 'Why must a library be on both the compile-time and the run-time classpath?', 'At compile time javac must see the library’s class files to resolve names, check method signatures and types, and record references in your bytecode. Without it you get “package com.google.gson does not exist” or “cannot find symbol”.\nAt run time the JVM loads classes lazily as code first uses them, so the library’s classes must be loadable from the run-time classpath; otherwise the first use throws NoClassDefFoundError. Build tools model this with scopes: Maven compile scope is on both, provided only at compile time (the server supplies it), runtime only at run time (such as a JDBC driver).'],
  ['t', 'What does an import statement do, and what does it not do?', 'An import lets a source file refer to a type by its simple name: after import java.util.List you write List instead of java.util.List. Wildcard imports (java.util.*) make all public types of a package available, and static imports bring static members into scope. java.lang is imported implicitly. When two packages have the same simple name, such as java.util.Date and java.sql.Date, import one and fully qualify the other.\nIt does not load, copy or link anything, unlike #include in C. The bytecode always contains fully qualified names, imports leave no trace in the class file, and unused imports cost nothing at run time. Whether a class can be found is decided only by the classpath or module path.'],
  ['t', 'Describe step by step what happens when you run `java -cp out com.acme.app.Main hello`.', 'The launcher starts the JVM with default or given options, creates the built-in class loaders (bootstrap, platform, application) and sets the application loader’s classpath to out. It asks for com.acme.app.Main; the application loader delegates to its parents, which do not have it, then finds out/com/acme/app/Main.class, reads the bytes and defines the class.\nThe class is linked (verified, its static fields prepared, references resolved as needed) and initialised, which runs static initialisers. The launcher finds main(String[]) and invokes it on the main thread with args = ["hello"]. Other classes are loaded lazily on first use. The JVM exits when the last non-daemon thread finishes or System.exit is called, with exit status 0, the System.exit value, or 1 after an uncaught exception.'],
  ['c', 'Class names and files', 'Write class `Names` with `static String classFile(String fqcn)` ("com.acme.app.Main" → "com/acme/app/Main.class"), `static String packageOf(String fqcn)` ("com.acme.app") and `static String simpleName(String fqcn)` ("Main"). A class in the unnamed package ("Main") has package "".', `class Names {
    static String classFile(String fqcn) { return fqcn + ".class"; }
    static String packageOf(String fqcn) { return fqcn.substring(0, fqcn.indexOf('.')); }
    static String simpleName(String fqcn) { return fqcn; }
}`, `checkEq("com/acme/app/Main.class", Names.classFile("com.acme.app.Main"), "classFile");
checkEq("Main.class", Names.classFile("Main"), "classFile unnamed");
checkEq("com.acme.app", Names.packageOf("com.acme.app.Main"), "packageOf");
checkEq("", Names.packageOf("Main"), "packageOf unnamed");
checkEq("Main", Names.simpleName("com.acme.app.Main"), "simpleName");
checkEq("Main", Names.simpleName("Main"), "simpleName unnamed");`, `class Names {
    static String classFile(String fqcn) { return fqcn.replace('.', '/') + ".class"; }
    static String packageOf(String fqcn) {
        int i = fqcn.lastIndexOf('.');
        return i < 0 ? "" : fqcn.substring(0, i);
    }
    static String simpleName(String fqcn) { return fqcn.substring(fqcn.lastIndexOf('.') + 1); }
}`],
  ['c', 'Who provides this class?', 'Write class `ClassPath` with `static java.util.List<String> entries(String classpath, char separator)` that splits a classpath string and drops empty entries, and `static String provider(java.util.List<String> entries, java.util.Map<String, java.util.Set<String>> contents, String fqcn)` that returns the first entry whose content set contains the class file path for `fqcn` (e.g. "org/u/Strings.class"), or `null`. Entries missing from `contents` (a JAR that does not exist) are skipped.', `class ClassPath {
    static java.util.List<String> entries(String classpath, char separator) {
        return java.util.List.of(classpath.split(String.valueOf(separator)));
    }
    static String provider(java.util.List<String> entries, java.util.Map<String, java.util.Set<String>> contents, String fqcn) {
        String last = null;
        for (String e : entries) if (contents.containsKey(e) && contents.get(e).contains(fqcn)) last = e;
        return last;
    }
}`, `checkEq(List.of("out", "lib/a.jar", "lib/b.jar"), ClassPath.entries("out;lib/a.jar;;lib/b.jar", ';'), "split and drop empty");
checkEq(List.of("out", "lib/a.jar"), ClassPath.entries("out:lib/a.jar:", ':'), "unix separator");
List<String> cp = List.of("out", "missing.jar", "lib/a.jar", "lib/b.jar");
Map<String, Set<String>> c = Map.of("out", Set.of("com/acme/Main.class"), "lib/a.jar", Set.of("org/u/Strings.class"), "lib/b.jar", Set.of("org/u/Strings.class", "org/u/Dates.class"));
checkEq("lib/a.jar", ClassPath.provider(cp, c, "org.u.Strings"), "first match wins");
checkEq("lib/b.jar", ClassPath.provider(cp, c, "org.u.Dates"), "only in b");
checkEq("out", ClassPath.provider(cp, c, "com.acme.Main"), "own classes");
checkEq(null, ClassPath.provider(cp, c, "org.u.Missing"), "not found");`, `class ClassPath {
    static java.util.List<String> entries(String classpath, char separator) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String e : classpath.split(java.util.regex.Pattern.quote(String.valueOf(separator))))
            if (!e.isEmpty()) out.add(e);
        return out;
    }
    static String provider(java.util.List<String> entries, java.util.Map<String, java.util.Set<String>> contents, String fqcn) {
        String path = fqcn.replace('.', '/') + ".class";
        for (String e : entries) {
            java.util.Set<String> files = contents.get(e);
            if (files != null && files.contains(path)) return e;
        }
        return null;
    }
}`],
  ['c', 'Program arguments from a command line', 'Write class `Args` with `static java.util.List<String> programArgs(String commandLine)` for a `java …` command line. Split on spaces, but keep text in double quotes together (without the quotes). Skip `java`, then options starting with `-` (the options `-cp`, `-classpath` and `--class-path` also consume the next token), then the main class name; return everything after it.', `class Args {
    static java.util.List<String> programArgs(String commandLine) {
        String[] t = commandLine.split(" ");
        return java.util.Arrays.asList(t).subList(2, t.length);
    }
}`, `checkEq(List.of(), Args.programArgs("java Main"), "no args");
checkEq(List.of("a", "b"), Args.programArgs("java -Xmx1g -cp out com.acme.Main a b"), "options then class");
checkEq(List.of("two words", "x"), Args.programArgs("java Main \\"two words\\" x"), "quoted arg");
checkEq(List.of("-v"), Args.programArgs("java --class-path \\"out;lib/*\\" app.Main -v"), "dash after class is an arg");`, `class Args {
    static java.util.List<String> programArgs(String commandLine) {
        java.util.List<String> tokens = new java.util.ArrayList<>();
        StringBuilder cur = new StringBuilder();
        boolean quoted = false, has = false;
        for (char ch : commandLine.toCharArray()) {
            if (ch == '"') { quoted = !quoted; has = true; }
            else if (ch == ' ' && !quoted) { if (has) tokens.add(cur.toString()); cur.setLength(0); has = false; }
            else { cur.append(ch); has = true; }
        }
        if (has) tokens.add(cur.toString());
        int i = 1;
        while (i < tokens.size() && tokens.get(i).startsWith("-")) {
            String opt = tokens.get(i);
            i += opt.equals("-cp") || opt.equals("-classpath") || opt.equals("--class-path") ? 2 : 1;
        }
        return new java.util.ArrayList<>(tokens.subList(Math.min(i + 1, tokens.size()), tokens.size()));
    }
}`],
],
'jar-javap-jshell': [
  ['m', 'What is a JAR file?', ['A native executable', 'A ZIP archive of class files and resources with an optional manifest', 'A Java source bundle', 'A compressed JVM'], 1, 'Any unzip tool can open it; the class loader reads it like a folder.'],
  ['m', 'Where is the manifest stored inside a JAR?', ['MANIFEST.MF at the root', 'META-INF/MANIFEST.MF', 'BOOT-INF/manifest', 'manifest.json'], 1, 'Always META-INF/MANIFEST.MF.'],
  ['m', 'Which manifest attribute makes `java -jar app.jar` work?', ['Main-Class', 'Start-Class', 'Launcher', 'Class-Path'], 0, 'Main-Class names the class whose main is called.'],
  ['m', 'How are entries in the manifest `Class-Path` separated?', ['Commas', 'Semicolons on Windows, colons elsewhere', 'New lines only', 'Spaces'], 3, 'Class-Path is a space-separated list of relative URLs, independent of the OS.'],
  ['m', 'Relative to what are `Class-Path` entries resolved?', ['The current directory', 'JAVA_HOME', 'The user home', 'The location of the JAR itself'], 3, 'So lib/x.jar means a lib folder next to app.jar.'],
  ['m', 'What happens to `-cp` when you run `java -cp lib/x.jar -jar app.jar`?', ['It is prepended', 'It is ignored', 'It replaces the JAR', 'The JVM refuses to start'], 1, 'With -jar the classpath is the JAR plus its manifest Class-Path; -cp and CLASSPATH are ignored.'],
  ['m', 'What is a fat (uber) JAR?', ['A JAR with all dependency classes unpacked into it', 'A JAR larger than 100 MB', 'A JAR with debug info', 'A signed JAR'], 0, 'Built by Maven Shade or Gradle Shadow; watch for clashing META-INF files.'],
  ['m', 'How does a Spring Boot executable JAR hold its dependencies?', ['Unpacked into the root', 'Downloaded at start-up', 'In the manifest Class-Path only', 'As nested JARs under BOOT-INF/lib, loaded by its own launcher'], 3, 'JarLauncher reads BOOT-INF/classes and BOOT-INF/lib/*.jar.'],
  ['m', 'What does `jar cf app.jar -C out .` do?', ['Extracts app.jar into out', 'Lists out', 'Compiles out', 'Creates app.jar from the contents of out, with paths starting at the package root'], 3, '-C changes into out first, so entries are com/acme/… not out/com/acme/….'],
  ['m', 'Which `javap` option shows bytecode instructions?', ['-c', '-p', '-s', '-l'], 0, '-c disassembles code; -p adds private members; -v adds the constant pool.'],
  ['m', 'Which option makes `javap` include private members?', ['-c', '-v', '-private only', '-p'], 3, '-p (or -private) shows all members.'],
  ['m', 'Since Java 9, `"n=" + n` compiles to:', ['A StringBuilder chain', 'String.concat calls', 'invokedynamic makeConcatWithConstants', 'String.format'], 2, 'JEP 280 lets the JVM choose the concatenation strategy at run time.'],
  ['m', 'How is a lambda body compiled?', ['Into an anonymous class file Main$1.class', 'Into a private method plus invokedynamic to LambdaMetafactory', 'Interpreted from source at run time', 'Into a static nested class'], 1, 'No class file is written; the implementing class is spun up at run time.'],
  ['m', 'Which release introduced JShell?', ['Java 8', 'Java 11', 'Java 10', 'Java 9'], 3, 'JEP 222, Java 9.'],
  ['m', 'In JShell, what is `$3`?', ['A scratch variable holding the result of an unnamed expression', 'The third command', 'An error code', 'A shell variable'], 0, 'Unnamed results are stored in $1, $2 ….'],
  ['m', 'Which JShell command lists the variables you declared?', ['/list', '/vars', '/env', '/types'], 1, '/list shows snippets, /vars shows variables, /methods methods, /types classes.'],
  ['m', 'Which command finds uses of internal JDK APIs before an upgrade?', ['javap -internal', 'jlink --check', 'jdeps --jdk-internals', 'jcmd VM.internals'], 2, 'It also suggests replacements.'],
  ['m', 'What does `jlink` need to know above all?', ['Which modules to include', 'Which JAR is main', 'The target OS installer type', 'The heap size'], 0, '--add-modules plus --output; jdeps --print-module-deps supplies the list.'],
  ['m', 'Which statement about `jpackage` is true?', ['It produces a JAR', 'It needs Java installed on the user’s machine', 'It only builds for the OS it runs on', 'It was added in Java 8'], 2, 'Final in Java 16; one build per platform.'],
  ['m', 'In a multi-release JAR, where do Java 21-specific classes go?', ['META-INF/versions/21/', 'BOOT-INF/21/', 'versions/java21/', 'META-INF/21.jar'], 0, 'With Multi-Release: true in the manifest (JEP 238).'],
  ['o', `String text = "Manifest-Version: 1.0\\nMain-Class: com.acme.Main";
java.util.jar.Manifest m = new java.util.jar.Manifest(new java.io.ByteArrayInputStream(text.getBytes()));
System.out.println(m.getMainAttributes().getValue("Main-Class"));`, ['com.acme.Main', 'null', 'IOException', 'Main-Class'], 1, 'The last line has no newline, so the manifest parser drops it: the classic hand-written manifest bug.'],
  ['o', `String text = "Manifest-Version: 1.0\\nMain-Class: com.acme.Main\\n";
java.util.jar.Manifest m = new java.util.jar.Manifest(new java.io.ByteArrayInputStream(text.getBytes()));
System.out.println(m.getMainAttributes().getValue("Main-Class"));`, ['null', 'Main-Class: com.acme.Main', 'com.acme.Main', 'IOException'], 2, 'With the final newline the attribute is read.'],
  ['o', `java.util.jar.Attributes a = new java.util.jar.Attributes();
a.putValue("main-class", "com.acme.Main");
System.out.println(a.getValue("Main-Class"));`, ['null', 'com.acme.Main', 'main-class', 'IllegalArgumentException'], 1, 'Manifest attribute names are case-insensitive.'],
  ['o', `java.net.URI jar = java.net.URI.create("file:/opt/app/app.jar");
System.out.println(jar.resolve("lib/gson.jar"));`, ['file:/opt/app/app.jar/lib/gson.jar', 'lib/gson.jar', 'file:/opt/app/lib/gson.jar', 'file:/lib/gson.jar'], 2, 'Class-Path entries resolve relative to the JAR’s folder, like a relative link.'],
  ['o', `System.out.println(new java.util.zip.ZipEntry("com/acme/").isDirectory() + " " + new java.util.zip.ZipEntry("com/acme/Main.class").isDirectory());`, ['true false', 'false false', 'true true', 'false true'], 0, 'In a ZIP, a directory entry is simply a name ending in /.'],
  ['o', `TreeSet<Integer> versions = new TreeSet<>(List.of(9, 17, 21));
System.out.println(versions.floor(19) + " " + versions.floor(8));`, ['21 9', '17 9', '17 null', '19 8'], 2, 'On Java 19 the highest versioned folder ≤ 19 is 17; on Java 8 none applies, so the root class is used.'],
  ['o', `String s = "a" + 1 + 2;
String t = 1 + 2 + "a";
System.out.println(s + " " + t);`, ['a3 3a', 'a12 12a', 'a3 12a', 'a12 3a'], 3, 'Left to right: "a"+1 is a string; 1+2 is int addition before meeting "a".'],
  ['o', `System.out.println("Aa".hashCode() + " " + "BB".hashCode() + " " + "Aa".equals("BB"));`, ['2112 2112 false', '2112 2144 false', '2112 2112 true', '65 66 false'], 0, 'Different strings can share a hash code, which is why a string switch checks equals() after the hashCode lookup.'],
  ['o', `Integer a = 127, b = 127, c = 128, d = 128;
System.out.println((a == b) + " " + (c == d));`, ['true true', 'false false', 'true false', 'false true'], 2, 'Boxing compiles to Integer.valueOf, which caches −128..127; 128 creates two objects.'],
  ['o', `Runnable r = () -> { };
System.out.println(r.getClass().isHidden() + " " + r.getClass().getName().startsWith("Main$$Lambda"));`, ['false true', 'true true', 'false false', 'true false'], 1, 'Lambda classes are hidden classes generated at run time, named Outer$$Lambda/0x….'],
  ['o', `System.out.println("a,b,,c".split(",").length + " " + "a,b,,c,,".split(",").length);`, ['4 6', '3 3', '4 4', '4 5'], 2, 'Inner empty strings are kept, trailing ones removed: the kind of question JShell answers in a second.'],
  ['o', `String out = "app.jar -> java.base\\napp.jar -> java.sql\\napp.jar -> lib/gson.jar";
System.out.println(out.lines().filter(l -> l.contains("-> java.")).count());`, ['3', '1', '0', '2'], 3, 'Two JDK modules (java.base, java.sql) and one library JAR.'],
  ['t', 'What is inside a JAR, and how does `java -jar` start the application?', 'A JAR is a ZIP archive containing class files in their package folders, resources such as properties files and templates, and META-INF/MANIFEST.MF, a text file of Name: value attributes (plus signature files for signed JARs). On the classpath a JAR behaves like a directory root.\njava -jar app.jar reads the manifest, takes Main-Class as the entry point and builds the classpath from the JAR itself plus the space-separated, JAR-relative Class-Path entries. -cp and CLASSPATH are ignored. It then loads the main class, initialises it and calls main(String[]).'],
  ['t', 'Your executable JAR fails with NoClassDefFoundError for a library class. What are your options?', 'With java -jar only the JAR and its manifest Class-Path are on the classpath, so a library passed with -cp is ignored. Options: list the library JARs in the manifest Class-Path and ship them in a lib folder next to the JAR; run without -jar using java -cp "app.jar:lib/*" com.acme.Main; or build a single deployable.\nFor a single file, a fat JAR (Maven Shade, Gradle Shadow) unpacks all dependencies into one JAR, with care for clashing META-INF/services files and signatures; a Spring Boot executable JAR nests the library JARs under BOOT-INF/lib and uses its own launcher class loader, which avoids those clashes.'],
  ['t', 'What problems can a fat JAR cause?', 'Unpacking every dependency into one archive means files with the same path collide: META-INF/services/* service registrations (only one survives unless merged), META-INF/spring.factories or similar framework files, license files, and module-info.class. Signed dependencies break because their signature files no longer match the merged JAR. Two libraries containing different versions of the same class silently keep only one.\nMitigations: use the Shade plugin’s transformers to merge service files, relocate (shade) conflicting packages into a private namespace, exclude signature files, or prefer a Spring Boot style nested JAR or a thin JAR plus lib folder. In containers a thin JAR also gives better layer caching.'],
  ['t', 'Give two examples of what `javap -c -p` reveals about compiled Java code.', 'Autoboxing: list.add(5) compiles to Integer.valueOf(5), and int x = list.get(0) to a call to intValue(). That shows where unboxing NullPointerExceptions come from and why Integer values in −128..127 are cached and == works only for them.\nLambdas: a lambda body becomes a private synthetic method lambda$main$0 and the lambda expression becomes an invokedynamic call to LambdaMetafactory, so there is no Main$1.class. Similarly, string concatenation since Java 9 is one invokedynamic makeConcatWithConstants, and a switch on strings uses hashCode() then equals(). javap -v also shows the class-file major version and the constant pool.'],
  ['t', 'When would you use JShell, and what are its most useful commands?', 'JShell is the REPL added in Java 9. It is ideal for checking how an API behaves (what does split return for trailing separators? how does a DateTimeFormatter pattern format a date?), trying a preview feature with --enable-preview, exploring a library with --class-path, or teaching. Snippets need no class or main, and unnamed results go into $1, $2 ….\nUseful commands: /vars, /methods and /types list declarations; /list shows snippets; /edit n edits one; /save and /open store and load sessions; /env --class-path adds libraries; /reset clears everything; /exit quits. Tab completion shows method signatures and documentation.'],
  ['t', 'What is `jdeps` used for? Give two concrete commands.', 'jdeps statically analyses class files and JARs and reports their dependencies at the package or module level. It answers “what does this code need?” without running it.\njdeps --jdk-internals --class-path "lib/*" app.jar lists uses of internal JDK APIs such as sun.misc.BASE64Encoder or sun.misc.Unsafe, with suggested replacements: the first step of a Java upgrade. jdeps --print-module-deps --ignore-missing-deps app.jar prints the JDK modules the application requires (for example java.base,java.logging,java.sql), which is the input for jlink --add-modules. -summary gives a one-line-per-dependency overview.'],
  ['t', 'What does `jlink` do, and why is it useful for containers and CLI tools?', 'jlink (Java 9) builds a runtime image: a folder with bin/java, the JVM and only the named modules plus those they require. Typical flags are --add-modules, --output, --strip-debug, --no-man-pages, --no-header-files and --compress. For modular applications it can include the application modules and generate a launcher script.\nBecause the image contains only what the application uses, it is much smaller than a JDK, has fewer components to patch, and needs no Java installed on the target. That makes small container images and self-contained command-line tools. The trade-off is that you must rebuild the image to pick up each Java security update.'],
  ['t', 'What does `jpackage` produce and what are its limitations?', 'jpackage (incubator in 14, final in 16) packages an application into a native installer or app image: msi and exe on Windows, dmg and pkg on macOS, deb and rpm on Linux. It runs jlink internally so the installed application carries its own Java runtime, and it can add shortcuts, file associations and icons.\nLimitations: it only builds for the platform it runs on, so CI needs a job per OS; Windows installers need the WiX toolset; macOS distribution needs signing and notarisation; installers are large because they include a runtime; and updates require shipping a new installer. It targets desktop and internal tools, not servers.'],
  ['t', 'What is a multi-release JAR and who needs one?', 'A multi-release JAR (Java 9, JEP 238) has Multi-Release: true in its manifest and stores version-specific replacements of classes under META-INF/versions/N/. When running on Java N or later, the class loader picks the highest versioned copy that does not exceed the running version; older JVMs ignore the folder and use the root classes.\nIt is mainly for library authors who must support an old baseline (say Java 8) but want to use a newer API (say a Java 21 feature) when available, from one artifact. Tools need to be told about it (jdeps --multi-release, javap --multi-release). Applications normally target a single release and do not need it.'],
  ['t', 'Compare shipping a thin JAR, a fat JAR, a jlink image and a jpackage installer.', 'A thin JAR plus a lib folder is simple and container-friendly: dependencies go in a layer that rarely changes, the application JAR in one that changes often. It needs Java on the target and a correct classpath. A fat or Spring Boot JAR is one file to deploy, convenient for simple servers; Spring Boot’s layout avoids the duplicate-file problems of a plain fat JAR.\nA jlink image bundles a trimmed runtime, so no Java is needed on the target, ideal for CLIs and minimal containers, but every Java update means a rebuild. A jpackage installer adds the native install experience for desktop users. Servers: thin or Boot JAR in a container. Users’ machines: jlink or jpackage.'],
  ['c', 'Parse a manifest', 'Write class `Manifests` with `static java.util.Map<String, String> parse(String text)` that reads `Name: value` lines into an insertion-ordered map. A line that starts with a single space continues the previous value (append the rest of the line without that space). Blank lines are ignored. Values are trimmed of the one space after the colon.', `class Manifests {
    static java.util.Map<String, String> parse(String text) {
        java.util.Map<String, String> m = new java.util.LinkedHashMap<>();
        for (String line : text.split("\\n")) {
            String[] kv = line.split(": ");
            if (kv.length == 2) m.put(kv[0], kv[1]);
        }
        return m;
    }
}`, `Map<String, String> m = Manifests.parse("Manifest-Version: 1.0\\nMain-Class: com.acme.Main\\nClass-Path: lib/a.jar lib/b\\n .jar lib/c.jar\\n\\n");
checkEq("1.0", m.get("Manifest-Version"), "version");
checkEq("com.acme.Main", m.get("Main-Class"), "main class");
checkEq("lib/a.jar lib/b.jar lib/c.jar", m.get("Class-Path"), "continuation line");
checkEq(List.of("Manifest-Version", "Main-Class", "Class-Path"), new ArrayList<>(m.keySet()), "order");
checkEq("x: y", Manifests.parse("Note: x: y\\n").get("Note"), "colon inside value");`, `class Manifests {
    static java.util.Map<String, String> parse(String text) {
        java.util.Map<String, String> m = new java.util.LinkedHashMap<>();
        String last = null;
        for (String line : text.split("\\n")) {
            if (line.isEmpty()) continue;
            if (line.startsWith(" ") && last != null) { m.put(last, m.get(last) + line.substring(1)); continue; }
            int i = line.indexOf(": ");
            last = line.substring(0, i);
            m.put(last, line.substring(i + 2));
        }
        return m;
    }
}`],
  ['c', 'Fat JAR conflicts', 'Write class `FatJar` with `static java.util.List<String> conflicts(java.util.Map<String, java.util.List<String>> jars)` that returns, sorted, every entry path found in more than one JAR. Ignore directory entries (ending in `/`) and `META-INF/MANIFEST.MF`, which every JAR has.', `class FatJar {
    static java.util.List<String> conflicts(java.util.Map<String, java.util.List<String>> jars) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (java.util.List<String> entries : jars.values()) out.addAll(entries);
        java.util.Collections.sort(out);
        return out;
    }
}`, `Map<String, List<String>> jars = new LinkedHashMap<>();
jars.put("a.jar", List.of("META-INF/MANIFEST.MF", "org/", "org/x/A.class", "META-INF/services/x.Spi"));
jars.put("b.jar", List.of("META-INF/MANIFEST.MF", "org/", "org/y/B.class", "META-INF/services/x.Spi", "LICENSE"));
jars.put("c.jar", List.of("META-INF/MANIFEST.MF", "LICENSE", "org/x/A.class"));
checkEq(List.of("LICENSE", "META-INF/services/x.Spi", "org/x/A.class"), FatJar.conflicts(jars), "conflicts");
checkEq(List.of(), FatJar.conflicts(Map.of("only.jar", List.of("a/B.class"))), "single jar");`, `class FatJar {
    static java.util.List<String> conflicts(java.util.Map<String, java.util.List<String>> jars) {
        java.util.Map<String, Integer> count = new java.util.TreeMap<>();
        for (java.util.List<String> entries : jars.values())
            for (String e : new java.util.HashSet<>(entries))
                if (!e.endsWith("/") && !e.equals("META-INF/MANIFEST.MF")) count.merge(e, 1, Integer::sum);
        java.util.List<String> out = new java.util.ArrayList<>();
        count.forEach((e, n) -> { if (n > 1) out.add(e); });
        return out;
    }
}`],
  ['c', 'Multi-release lookup', 'Write class `MultiRelease` with `static String pick(java.util.Set<String> entries, String path, int runtime)` returning the entry a multi-release JAR loads for `path` on Java `runtime`: the `META-INF/versions/N/` + path with the highest N such that 9 ≤ N ≤ runtime, otherwise `path` itself if present, otherwise `null`.', `class MultiRelease {
    static String pick(java.util.Set<String> entries, String path, int runtime) {
        return entries.contains(path) ? path : null;
    }
}`, `Set<String> e = Set.of("com/a/U.class", "META-INF/versions/11/com/a/U.class", "META-INF/versions/21/com/a/U.class", "META-INF/versions/17/com/a/V.class");
checkEq("com/a/U.class", MultiRelease.pick(e, "com/a/U.class", 8), "Java 8 uses root");
checkEq("META-INF/versions/11/com/a/U.class", MultiRelease.pick(e, "com/a/U.class", 17), "Java 17 uses 11");
checkEq("META-INF/versions/21/com/a/U.class", MultiRelease.pick(e, "com/a/U.class", 25), "Java 25 uses 21");
checkEq("META-INF/versions/17/com/a/V.class", MultiRelease.pick(e, "com/a/V.class", 21), "only versioned copy");
checkEq(null, MultiRelease.pick(e, "com/a/V.class", 11), "too old, no root copy");`, `class MultiRelease {
    static String pick(java.util.Set<String> entries, String path, int runtime) {
        for (int n = runtime; n >= 9; n--) {
            String v = "META-INF/versions/" + n + "/" + path;
            if (entries.contains(v)) return v;
        }
        return entries.contains(path) ? path : null;
    }
}`],
],
'single-file-compact': [
  ['m', 'Which release added `java Hello.java` (single-file source launch)?', ['Java 9', 'Java 17', 'Java 22', 'Java 11'], 3, 'JEP 330, Java 11.'],
  ['m', 'What does source-file mode write to disk?', ['Hello.class next to the source', 'A JAR in the temp folder', 'Nothing: it compiles in memory', 'A .jsh file'], 2, 'No class files are produced.'],
  ['m', 'Which class runs when a source-launched file declares several top-level classes?', ['The public one', 'The last one', 'The one named Main', 'The first top-level class in the file'], 3, 'The first declared top-level class must have the main method.'],
  ['m', 'Where do JVM options go when launching a source file?', ['Before the file name', 'After the file name', 'Inside the file', 'In a manifest'], 0, 'Everything after the file name becomes args.'],
  ['m', 'What must a shebang Java script do?', ['End in .java', 'Have no main method', 'Be compiled first', 'Pass --source N and not end in .java'], 3, 'Without the .java extension the launcher needs --source to know it is source.'],
  ['m', 'What did Java 22 (JEP 458) add to source launch?', ['Programs spread over several source files, compiled on demand', 'Preview features without flags', 'Native compilation', 'JAR creation'], 0, 'Referenced classes in sibling or package folders are found and compiled.'],
  ['m', 'Under Java 22 multi-file launch, where is `com.acme.Util` looked for?', ['In the JDK', 'In ~/.m2', 'Only on the class path', 'In com/acme/Util.java under the launched file’s folder'], 3, 'Package names map to folders relative to the root file’s directory.'],
  ['m', 'Which release made compact source files and instance main methods final?', ['Java 21', 'Java 23', 'Java 25', 'Java 24'], 2, 'JEP 512, Java 25, after previews in 21–24.'],
  ['m', 'What does the compiler generate from a compact source file `Tool.java`?', ['A public class Tool in package tool', 'An interface Tool', 'Nothing until run', 'A final class Tool in the unnamed package'], 3, 'The implicitly declared class is final, extends Object and is named after the file.'],
  ['m', 'Which imports does a compact source file get automatically?', ['None', 'Every package of the java.base module', 'java.util only', 'Every JDK module'], 1, 'It implicitly imports module java.base.'],
  ['m', 'Can other classes refer to the implicit class of a compact file by name?', ['No', 'Yes, by its file name', 'Yes, via an import', 'Only in the same package'], 0, 'It is designed to be launched, not used as a library.'],
  ['m', 'In Java 25, which of these main methods is never accepted?', ['void main()', 'static void main()', 'private void main(String[] args)', 'protected void main(String[] args)'], 2, 'Any non-private main qualifies; private ones are ignored.'],
  ['m', 'What does the launcher need to call an instance `main`?', ['A public static factory', 'A non-private no-argument constructor', 'A main thread pool', 'An interface'], 1, 'It instantiates the class, then calls main on the instance.'],
  ['m', 'A Java 25 class has `static void main()` and `void main(String[] args)`. Which runs?', ['static void main()', 'Both, in order', 'Compile error', 'void main(String[] args)'], 3, 'A main with a String[] parameter is preferred, whether static or not.'],
  ['m', 'What happens if you run a class with only `void main()` on Java 17?', ['It runs', 'Error: main method not found', 'It runs with a warning', 'Compile error in javac'], 1, 'Before 21 only public static void main(String[]) is accepted; 21–24 need --enable-preview.'],
  ['m', 'Where does the class `IO` live in Java 25?', ['java.lang', 'java.io', 'java.util', 'jdk.io'], 0, 'java.lang.IO, so it needs no import.'],
  ['m', 'In Java 25, how do you print a line in a compact source file?', ['println("hi") via automatic static import', 'print.line("hi")', 'IO.println("hi")', 'Console.out("hi")'], 2, 'The preview-era static import of IO methods was removed in the final version.'],
  ['m', 'What does `IO.readln("Name: ")` return at end of input?', ['""', 'null', '"Name: "', 'It throws EOFException'], 1, 'Like BufferedReader.readLine, it returns null at end of stream.'],
  ['m', 'What is the main cost of running programs with source launch?', ['They run with less memory', 'Recompiling on every run', 'They cannot use the standard library', 'They need a JAR'], 1, 'javac runs each time, adding start-up time.'],
  ['m', 'Your compact file has grown to 600 lines and needs tests. What do you do?', ['Keep it compact', 'Split it into several compact files', 'Wrap it in a class, add imports and a package, and build it normally', 'Convert it to JShell'], 2, 'The compact file is ordinary Java; promoting it is mechanical.'],
  ['o', `void main() {
    IO.println(getClass().getName());
}`, ['Main', 'Implicit', '$Main', 'main'], 0, 'The implicit class takes the file name, Main.java.', { jdk: 25 }],
  ['o', `int count = 0;

void bump() { count++; }

void main() {
    bump();
    bump();
    IO.println(count);
}`, ['0', '1', '2', 'Compile error: count is not static'], 2, 'Top-level fields and methods are instance members of the implicit class; main is an instance method.', { jdk: 25 }],
  ['o', `class Main {
    static void main() {
        System.out.println("no args");
    }

    public static void main(String[] args) {
        System.out.println("args " + args.length);
    }
}`, ['no args', 'args 0', 'no args\nargs 0', 'Compile error'], 1, 'main(String[]) is preferred over main().', { jdk: 25 }],
  ['o', `class Main {
    Main() { System.out.println("constructed"); }

    void main() {
        System.out.println("main");
    }
}`, ['main', 'constructed', 'main\nconstructed', 'constructed\nmain'], 3, 'An instance main needs an object: the no-arg constructor runs first.', { jdk: 25 }],
  ['o', `class Main {
    static { System.out.println("static"); }
    { System.out.println("instance"); }

    void main() {
        System.out.println("main");
    }
}`, ['static\ninstance\nmain', 'instance\nstatic\nmain', 'static\nmain', 'main'], 0, 'Class initialisation, then the instance initialiser while constructing, then main.', { jdk: 25 }],
  ['o', `void main() {
    var xs = new ArrayList<>(List.of(3, 1, 2));
    Collections.sort(xs);
    IO.println(xs);
}`, ['[3, 1, 2]', 'Compile error: ArrayList not imported', '[1, 2, 3]', '[3, 2, 1]'], 2, 'java.util is part of java.base, which a compact file imports automatically.', { jdk: 25 }],
  ['o', `void main() {
    IO.print("a");
    IO.print("b");
    IO.println("c");
    IO.println("d");
}`, ['a\nb\nc\nd', 'abc\nd', 'abcd', 'ab\ncd'], 1, 'print adds no line break; println does.', { jdk: 25 }],
  ['o', `record Point(int x, int y) { }

void main() {
    IO.println(new Point(1, 2) + " " + Point.class.getName());
}`, ['Point[x=1, y=2] Main$Point', 'Point[x=1, y=2] Point', '(1, 2) Main.Point', 'Point@1 Main$Point'], 0, 'Types declared in a compact file become members of the implicit class, hence Main$Point.', { jdk: 25 }],
  ['o', `class Base {
    void main() {
        System.out.println("from " + getClass().getSimpleName());
    }
}

class Main extends Base { }`, ['from Base', 'main method not found', 'from Main', 'Compile error'], 2, 'The launch protocol also considers inherited main methods; the object is a Main.', { jdk: 25 }],
  ['o', `void main(String[] args) {
    IO.println(args.length + " " + (args == null));
}`, ['0 true', 'null true', '1 false', '0 false'], 3, 'With no arguments the array is empty, never null.', { jdk: 25 }],
  ['o', `void main() {
    String line = IO.readln();
    IO.println(line == null ? "end of input" : "got " + line);
}`, ['got ', 'end of input', 'got null', 'NullPointerException'], 1, 'Standard input is empty here, so readln returns null.', { jdk: 25 }],
  ['o', `void main() {
    var path = java.nio.file.Path.of("a", "b.txt");
    IO.println(path.getFileName() + " " + path.getNameCount());
}`, ['b.txt 2', 'a/b.txt 2', 'b.txt 1', 'a 2'], 0, 'Path lives in java.base; getFileName is the last element and there are two name elements.', { jdk: 25 }],
  ['t', 'How does `java Hello.java` work, and what are its limits?', 'Since Java 11 (JEP 330) the launcher accepts a source file. It compiles the file in memory with the built-in compiler, writes no class files, and runs the first top-level class declared in the file, which must have a main method. Arguments after the file name become args; launcher options such as --source, --enable-preview and --class-path go before it.\nLimits: up to Java 21 only that one file is compiled (Java 22 adds other source files on demand), the code is recompiled on every run, which costs start-up time, and there is no packaged artifact. It is aimed at scripts, learning and quick experiments, not deployed services.'],
  ['t', 'How do you write an executable Java script with a shebang line?', 'Put a shebang as the first line, for example #!/usr/bin/env -S java --source 21 (the -S lets env pass several arguments), save the file without the .java extension, make it executable with chmod +x, and run ./script args. The launcher removes the #! line before compiling.\nThe --source option is mandatory because, without a .java extension, the launcher would otherwise treat the name as a class name. The script can use the whole JDK, such as java.nio.file and java.net.http, and libraries via --class-path. On Windows the shebang is meaningless; run java --source 21 script instead.'],
  ['t', 'What does Java 22’s multi-file source launch add, and when should you switch to a build tool instead?', 'JEP 458 lets java Prog.java run a program made of several source files. When Prog refers to a class that is not in its file, the launcher looks for the source next to it, or in package folders under the root (com/acme/Util.java for com.acme.Util), and compiles it on demand in memory. Libraries come from --class-path.\nSwitch to Maven or Gradle when you need dependency management, tests, packaging, reproducible builds, or many files: the launcher recompiles on every run and offers no incremental build or artifact. Because the layout already follows package folders, the move is straightforward.'],
  ['t', 'What does the compiler generate from a compact source file?', 'A compact source file (Java 25, JEP 512) contains top-level fields and methods, and possibly nested types, without an enclosing class. The compiler wraps them in an implicitly declared class: final, extending Object, in the unnamed package, with a default constructor, and named after the file. Fields and methods become instance members, and declared types become member types (Main$Point).\nThe implicit class cannot be referenced by name from other code, so it cannot serve as a library. The file implicitly imports every exported package of the java.base module, which is why List, Map, Path and Files work without import statements.'],
  ['t', 'Explain the Java 25 launch protocol for choosing a main method.', 'The launcher considers non-private methods named main in the launched class, including inherited ones. If one takes a String[] parameter, it is chosen; otherwise a main with no parameters is chosen. Whether the method is static does not affect the choice.\nIf the chosen method is static it is invoked directly. If it is an instance method, the class must have a non-private no-argument constructor: the launcher creates an instance (running initialisers and the constructor) and calls main on it. The classic public static void main(String[] args) therefore keeps working unchanged, and a class with both main() and main(String[]) runs the latter.'],
  ['t', 'What is the `java.lang.IO` class and how did it change between preview and final?', 'IO is a small console helper added in Java 25: IO.println(obj), IO.print(obj), IO.println() and IO.readln(prompt) or readln(), which prints an optional prompt and reads a line from standard input, returning null at end of input. It writes through System.out and reads System.in.\nIn the Java 23 and 24 previews its methods were statically imported into compact source files, so you could write println directly, and the class lived in java.io. The final design moved it to java.lang and removed the automatic static import, so every file uses the same rule: IO.println(...), with no import needed.'],
  ['t', 'Why did Java add compact source files and instance main methods, and what did it deliberately not change?', 'The goal (“paving the on-ramp”) was to let beginners and script writers start with a few lines, without first meeting classes, access modifiers, static, arrays and System.out. A first program can be void main() { IO.println("Hello"); }, and a quick utility can be a single file launched from source.\nIt deliberately did not create a separate dialect: compact files are ordinary Java compiled into an ordinary class, with the same semantics for everything inside. Large programs still use named classes, packages and modules, and the classic main signature remains valid. Growing a compact program into a normal one is a mechanical change.'],
  ['t', 'When is source launch the wrong choice?', 'Source launch recompiles on every run, so anything started frequently, such as a service, a CLI invoked thousands of times or a scheduled job with tight start-up limits, pays the compile cost repeatedly. It produces no artifact to version, sign, scan or deploy, and gives no incremental build or dependency management.\nIt is also wrong when other code must use your classes (the implicit class of a compact file cannot be referenced) or when you need tests in a standard layout. Use it for scripts, demos, learning and one-off tools; compile with javac or a build tool and package as a JAR or image for everything that ships.'],
  ['t', 'How do you convert a compact source file into a normal class in a package?', 'Wrap the existing fields, methods and nested types in a class declaration named as you like (class Main { … }). Add the imports the file relied on, because only compact files import java.base automatically: either specific imports such as import java.util.*; and import java.nio.file.*;, or import module java.base; (final in Java 25). Then add a package line and move the file into the matching folder.\nmain can stay an instance void main() on Java 25+, or become public static void main(String[] args) if the code must run on older releases. Compile with javac -d out or add the file to a Maven or Gradle project; nothing in the method bodies needs to change.'],
  ['t', 'What happens if you run a class whose only main is `void main()` on Java 21, 24 and 25?', 'On Java 21 to 24 instance main methods were a preview feature (JEP 445, 463, 477, 495). The class only compiles with --enable-preview --release N and only runs with java --enable-preview on that same release; without the flag the launcher reports that no suitable main method was found.\nOn Java 25 the feature is final (JEP 512), so the class compiles and runs with no flags: the launcher creates an instance with the no-argument constructor and calls main. On Java 17 or earlier only public static void main(String[]) is recognised, so it fails with “Main method not found”.'],
  ['c', 'Pick the main method', 'Write class `Launch` with `static String choose(java.util.List<String> mains)`. Each string is a declaration such as `"public static void main(String[] args)"`, `"void main()"` or `"private void main(String[] args)"`. Apply the Java 25 launch protocol: ignore private ones; return the first non-private one with a `String[]` parameter, else the first non-private one with `()`, else `null`.', `class Launch {
    static String choose(java.util.List<String> mains) {
        return mains.isEmpty() ? null : mains.get(0);
    }
}`, `checkEq("void main(String[] args)", Launch.choose(List.of("static void main()", "void main(String[] args)")), "String[] beats ()");
checkEq("void main()", Launch.choose(List.of("private void main(String[] args)", "void main()")), "private ignored");
checkEq("public static void main(String[] args)", Launch.choose(List.of("public static void main(String[] args)")), "classic");
checkEq(null, Launch.choose(List.of("private void main()")), "only private");
checkEq(null, Launch.choose(List.of()), "none");`, `class Launch {
    static String choose(java.util.List<String> mains) {
        String noArgs = null;
        for (String m : mains) {
            if (m.startsWith("private ")) continue;
            if (m.contains("String[]") || m.contains("String...")) return m;
            if (noArgs == null && m.contains("main()")) noArgs = m;
        }
        return noArgs;
    }
}`],
  ['c', 'Shebang handling', 'Write class `Shebang` with `static String strip(String source)` that removes the first line (including its line break) if the source starts with `#!`, and returns other sources unchanged; and `static boolean needsSourceFlag(String fileName)` that is true when the file name does not end with `.java`.', `class Shebang {
    static String strip(String source) {
        return source.replace("#!", "");
    }
    static boolean needsSourceFlag(String fileName) {
        return false;
    }
}`, `checkEq("void main() { }\\n", Shebang.strip("#!/usr/bin/env -S java --source 25\\nvoid main() { }\\n"), "strip shebang");
checkEq("class A { }", Shebang.strip("class A { }"), "no shebang");
checkEq("", Shebang.strip("#!/usr/bin/java"), "only a shebang");
checkEq("x\\n#!not first", Shebang.strip("x\\n#!not first"), "not on first line");
check(Shebang.needsSourceFlag("report"), "script without extension");
check(!Shebang.needsSourceFlag("Report.java"), "java file");`, `class Shebang {
    static String strip(String source) {
        if (!source.startsWith("#!")) return source;
        int nl = source.indexOf('\\n');
        return nl < 0 ? "" : source.substring(nl + 1);
    }
    static boolean needsSourceFlag(String fileName) {
        return !fileName.endsWith(".java");
    }
}`],
  ['c', 'Compile on demand', 'Model Java 22 multi-file launch. Write class `OnDemand` with `static String fileFor(String fqcn)` ("com.acme.Util" → "com/acme/Util.java"; a nested binary name "com.acme.Util$Node" → "com/acme/Util.java") and `static java.util.List<String> compileOrder(String root, java.util.Map<String, java.util.List<String>> uses)` returning the classes compiled, breadth-first from `root` through `uses` (class → classes it references), each once.', `class OnDemand {
    static String fileFor(String fqcn) {
        return fqcn + ".java";
    }
    static java.util.List<String> compileOrder(String root, java.util.Map<String, java.util.List<String>> uses) {
        return java.util.List.of(root);
    }
}`, `checkEq("com/acme/Util.java", OnDemand.fileFor("com.acme.Util"), "package path");
checkEq("com/acme/Util.java", OnDemand.fileFor("com.acme.Util$Node"), "nested class");
checkEq("Prog.java", OnDemand.fileFor("Prog"), "unnamed package");
Map<String, List<String>> uses = Map.of("Prog", List.of("Helper", "com.acme.Util"), "Helper", List.of("com.acme.Util", "Model"), "com.acme.Util", List.of(), "Model", List.of("Helper"));
checkEq(List.of("Prog", "Helper", "com.acme.Util", "Model"), OnDemand.compileOrder("Prog", uses), "breadth-first, no repeats");
checkEq(List.of("Model", "Helper", "com.acme.Util"), OnDemand.compileOrder("Model", uses), "from Model");`, `class OnDemand {
    static String fileFor(String fqcn) {
        int d = fqcn.indexOf('$');
        String top = d < 0 ? fqcn : fqcn.substring(0, d);
        return top.replace('.', '/') + ".java";
    }
    static java.util.List<String> compileOrder(String root, java.util.Map<String, java.util.List<String>> uses) {
        java.util.List<String> order = new java.util.ArrayList<>();
        java.util.Set<String> seen = new java.util.HashSet<>(java.util.List.of(root));
        java.util.ArrayDeque<String> queue = new java.util.ArrayDeque<>(java.util.List.of(root));
        while (!queue.isEmpty()) {
            String c = queue.poll();
            order.add(c);
            for (String u : uses.getOrDefault(c, java.util.List.of()))
                if (seen.add(u)) queue.add(u);
        }
        return order;
    }
}`],
],
'ide-debugging': [
  ['m', 'When execution stops at a line breakpoint, has that line run yet?', ['Yes, completely', 'Half of it', 'Depends on the IDE', 'No, it stops before the line executes'], 3, 'The highlighted line is the next one to run.'],
  ['m', 'Which action runs the current line, including its calls, and stops at the next line?', ['Step Into', 'Step Out', 'Run to Cursor', 'Step Over'], 3, 'Step Over (IntelliJ F8, VS Code F10).'],
  ['m', 'Which action finishes the current method and stops in its caller?', ['Resume', 'Step Over', 'Reset Frame', 'Step Out'], 3, 'Step Out (IntelliJ Shift+F8, VS Code Shift+F11).'],
  ['m', 'What does IntelliJ’s Smart Step Into add?', ['Stepping into JDK code', 'Skipping all calls', 'Stepping backwards', 'Choosing which of several calls on the line to enter'], 3, 'Useful for lines like total(load(file)).'],
  ['m', 'Clicking a lower frame (e.g. `main`) in the Frames list shows:', ['The locals of that frame at the moment it made its call', 'The heap', 'A new thread', 'The bytecode of main'], 0, 'Each frame keeps its own locals; you are looking at the JVM stack.'],
  ['m', 'Why is a watch on `iterator.next()` dangerous?', ['It is not allowed', 'It slows the IDE only', 'It causes a compile error', 'It runs at every pause and advances the iterator'], 3, 'Watches and Evaluate Expression execute real code with real side effects.'],
  ['m', 'What does a conditional breakpoint do?', ['Pauses only when its boolean expression is true in that frame', 'Pauses every time', 'Never pauses', 'Logs a message'], 0, 'For example o.id().equals("A-1003").'],
  ['m', 'Why can a conditional breakpoint inside a hot loop make the program very slow?', ['The condition is compiled to native code', 'It disables the JIT permanently', 'The condition is evaluated through the debugger on every pass', 'It allocates large arrays'], 2, 'Each pass costs a round trip through the debug agent.'],
  ['m', 'What is a logpoint?', ['A breakpoint that prints a message and does not pause', 'A breakpoint in a logging library', 'A log file viewer', 'A watch'], 0, 'VS Code logpoint or IntelliJ non-suspending breakpoint with Evaluate and log.'],
  ['m', 'Where does an exception breakpoint pause?', ['In the catch block', 'In main', 'Where the exception is thrown', 'After the program exits'], 2, 'You see the state at the throw, even if a catch later swallows it.'],
  ['m', 'Which breakpoint answers “which code changes this field?”', ['Method breakpoint', 'Field watchpoint', 'Exception breakpoint', 'Logpoint'], 1, 'Watchpoints pause on field access or modification.'],
  ['m', 'What can standard HotSwap change in a running JVM?', ['Method bodies only', 'Fields and methods', 'The class hierarchy', 'Anything'], 0, 'Adding methods, fields or changing signatures is rejected.'],
  ['m', 'What does Reset Frame (Drop Frame) not undo?', ['The method’s local variables', 'The current line', 'The frame itself', 'Side effects already performed, such as writes'], 3, 'It re-runs the method from the start; changed objects and external writes stay.'],
  ['m', 'Which layer of JPDA lives inside the target JVM?', ['JDI', 'JVMTI (used by the jdwp agent)', 'The IDE', 'JShell'], 1, 'JVMTI is the native tool interface; JDI is on the debugger side.'],
  ['m', 'What is JDWP?', ['A Java logging format', 'The JIT compiler', 'The wire protocol between debugger and debuggee', 'A profiler'], 2, 'Java Debug Wire Protocol, usually over a socket.'],
  ['m', 'In `-agentlib:jdwp=transport=dt_socket,server=y,suspend=y,address=localhost:5005`, what does `suspend=y` do?', ['The JVM waits for a debugger before running main', 'Threads are suspended at each line', 'The debugger cannot pause threads', 'The JVM exits after main'], 0, 'Needed to debug code that runs during start-up.'],
  ['m', 'Since Java 9, what does `address=5005` (no host) bind to?', ['All interfaces', 'localhost only', 'A random port', 'Nothing: it is an error'], 1, 'Use *:5005 to listen on all interfaces, which is rarely wise.'],
  ['m', 'Why is an exposed JDWP port a severe vulnerability?', ['It leaks logs', 'It makes the JVM slower', 'It allows anyone connecting to execute arbitrary code in the JVM', 'It disables garbage collection'], 2, 'JDWP has no authentication.'],
  ['m', 'A paused breakpoint in a staging web server makes Kubernetes restart the pod. What helps?', ['Suspend policy Thread, or logpoints', 'A bigger heap', 'More replicas only', 'Disabling the JIT'], 0, 'Suspend-all also freezes health-check threads.'],
  ['m', 'How do you turn on `assert` statements?', ['They are always on', 'Run with -ea', 'Compile with -g', 'Run with -Xdebug'], 1, 'Assertions are disabled by default at run time.'],
  ['o', `int a = 50_000 * 99_999;
long b = 50_000L * 99_999;
System.out.println(a + " " + b);`, ['4999950000 4999950000', '704982704 4999950000', '704982704 704982704', '-2147483648 4999950000'], 1, 'int * int overflows and wraps; making one operand long gives long arithmetic.'],
  ['o', `long c = 50_000 * 99_999;
System.out.println(c);`, ['4999950000', '0', '704982704', 'It does not compile'], 2, 'The multiplication happens in int before the result is widened to long.'],
  ['o', `try {
    System.out.println(Math.multiplyExact(50_000, 99_999));
} catch (ArithmeticException e) {
    System.out.println(e.getClass().getSimpleName());
}`, ['704982704', '4999950000', 'NumberFormatException', 'ArithmeticException'], 3, 'multiplyExact throws instead of silently wrapping.'],
  ['o', `Iterator<String> it = List.of("a", "b", "c").iterator();
it.next();   // what a watch on it.next() would do
System.out.println(it.next());`, ['a', 'b', 'c', 'NoSuchElementException'], 1, 'Each next() advances the iterator, which is why side-effecting watches change the program.'],
  ['o', `assert false : "boom";
System.out.println("after assert");`, ['AssertionError: boom', 'boom', 'after assert', 'It does not compile'], 2, 'Without -ea assertions are not evaluated.'],
  ['o', `static int parse(String s) {
    try { return Integer.parseInt(s); }
    catch (NumberFormatException e) { return -1; }
}
System.out.println(parse("42") + parse("x"));`, ['41', '42-1', '42', 'NumberFormatException'], 0, 'The exception is swallowed and -1 returned: only an exception breakpoint on caught exceptions would stop here.'],
  ['o', `static String caller() {
    return StackWalker.getInstance().walk(s -> s.skip(1).findFirst()).get().getMethodName();
}
static void checkout() { System.out.println(caller()); }
checkout();`, ['caller', 'main', 'walk', 'checkout'], 3, 'Frame 0 is caller itself; skipping it leaves checkout on top: the same list the Frames panel shows.'],
  ['o', `static String top() { return new Throwable().getStackTrace()[0].getMethodName(); }
static String outer() { return top(); }
System.out.println(outer());`, ['outer', 'top', 'main', '<init>'], 1, 'Element 0 of a stack trace is the method where the Throwable was created.'],
  ['o', `int hits = 0;
for (int i = 0; i < 10; i++)
    if (i % 3 == 0) hits++;      // a breakpoint with condition i % 3 == 0
System.out.println(hits);`, ['3', '4', '10', '0'], 1, 'i = 0, 3, 6, 9: the debugger would pause four times.'],
  ['o', `int x = 0;
x += 3.7;
x += 3.7;
System.out.println(x);`, ['7', '7.4', '6', 'It does not compile'], 2, 'Compound assignment casts back to int each time: 3, then 6.7 → 6. The debugger’s variable view shows it step by step.'],
  ['o', `static void save(List<String> db, String row) { db.add(row); }
List<String> db = new ArrayList<>();
save(db, "order-1");
save(db, "order-1");   // as if Reset Frame re-ran the method
System.out.println(db);`, ['[order-1]', '[]', '[order-1, order-1]', '[order-1, null]'], 2, 'Re-running a method repeats its side effects; nothing is rolled back.'],
  ['o', `System.out.println(Thread.currentThread().getName());`, ['main', 'Thread-0', 'debug', 'null'], 0, 'main runs on the thread named main, the one the Threads view shows first.'],
  ['t', 'Why use a debugger instead of print statements?', 'Print statements need an edit, rebuild and rerun per question, show only what you guessed to print, and must be removed afterwards. A debugger pauses the real program at a line and shows every frame on the call stack, every local and field, and lets you evaluate any expression in that context, so you test hypotheses immediately.\nIt also offers conditional breakpoints to stop only on the bad record, exception breakpoints that stop at the throw, field watchpoints, and HotSwap to try a fix without restarting. Logpoints keep the one advantage of println, an output trace without pausing, without editing the code. Prints still have a place, as structured logging, for production.'],
  ['t', 'Explain Step Over, Step Into, Step Out and Resume.', 'Step Over executes the current line completely, including any methods it calls, and pauses at the next line of the same method. Step Into enters the first method called on the current line (Smart Step Into lets you choose among several calls). Step Out runs the rest of the current method and pauses in the caller just after the call returned.\nResume continues until the next breakpoint or the end of the program, and Run to Cursor continues to the line under the caret. By default debuggers do not step into JDK or library classes, but you can, which is a good way to learn a framework. In IntelliJ these are F8, F7, Shift+F8 and F9; in VS Code F10, F11, Shift+F11 and F5.'],
  ['t', 'What are conditional breakpoints and when can they hurt?', 'A conditional breakpoint carries a boolean Java expression evaluated in the paused frame, such as o.id().equals("A-1003") or total < 0; the program only stops when it is true. Hit or pass counts stop on the Nth hit. They let you jump straight to the one bad iteration among thousands.\nThe cost is that the debugger evaluates the condition every time the line runs, with a round trip between the JVM agent and the IDE, so a hot loop can become orders of magnitude slower and timing-sensitive code may behave differently. A temporary if statement with a plain breakpoint inside avoids that.'],
  ['t', 'What is an exception breakpoint and why is it so useful?', 'An exception breakpoint pauses at the point where an exception of a chosen type is thrown, optionally only for caught or uncaught ones and filtered by class. Normal breakpoints only help if you know where to look; an exception breakpoint takes you to the exact statement and state that caused the failure.\nIt is especially valuable when code catches and swallows or rewraps exceptions: the log shows only a generic error far from the cause, while the exception breakpoint stops at the original throw with the offending values still in the frames. Filtering is important because the JDK throws and catches many exceptions internally.'],
  ['t', 'What can HotSwap and Reset Frame do, and what are their limits?', 'HotSwap uses the JVM’s class redefinition (through JVMTI) to replace the bytecode of a class while it is being debugged. After editing and rebuilding, new calls run the new method bodies; frames already executing finish with the old code. Reset Frame (Drop Frame) pops the current frame so that the method starts again from its first line, now with the new code.\nStandard HotSwap only supports changes inside method bodies: adding or removing methods or fields, changing signatures or the class hierarchy fail. Reset Frame does not undo side effects, so objects already mutated, rows written or messages sent stay as they are. For bigger changes, restart.'],
  ['t', 'Describe the Java Platform Debugger Architecture.', 'JPDA has three layers. JVMTI, the JVM Tool Interface, is a native interface inside the JVM that lets an agent set breakpoints, inspect frames and variables, redefine classes and receive events. The jdwp agent, loaded with -agentlib:jdwp, uses JVMTI and exposes the Java Debug Wire Protocol over a socket or shared memory.\nOn the debugger side, JDI (the Java Debug Interface in module jdk.jdi) is a Java API that speaks JDWP. IntelliJ, Eclipse, VS Code’s Java debugger and jdb are all JDI clients, which is why they support the same breakpoint kinds and limitations. Profilers and agents use JVMTI directly.'],
  ['t', 'How do you remote-debug a Java service running in a container?', 'Start the JVM with -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005 (inside a container * is needed so the mapped port works; use suspend=y to debug start-up), for example through JAVA_TOOL_OPTIONS. Make the port reachable only to you: docker run -p 127.0.0.1:5005:5005, or kubectl port-forward pod/name 5005:5005, or an SSH tunnel.\nIn the IDE create a Remote JVM Debug or attach configuration for localhost:5005 and connect. Make sure your local source matches the deployed version, prefer logpoints and the Thread suspend policy so health checks keep answering, and remove the agent option when done.'],
  ['t', 'What are the risks of attaching a debugger to a shared or production system?', 'Security: JDWP has no authentication, and a connected debugger can evaluate arbitrary code inside the JVM, so an exposed port is remote code execution. Never open it on public interfaces; bind to localhost and tunnel, and keep it off in production.\nOperational: a breakpoint with the default suspend-all policy freezes every thread, so requests time out, health checks fail and orchestrators restart the instance, and other services see errors. Evaluating expressions can change state. And the debugger changes timing, hiding race conditions. Use logs, metrics, thread dumps and JFR in production, and interactive debugging on a reproduction.'],
  ['t', 'How would you investigate a bug that only appears in production?', 'Start with non-intrusive evidence: logs with correlation ids around the failing requests, metrics and distributed traces to see where time or errors occur, a thread dump with jcmd <pid> Thread.print for hangs, a heap dump or histogram for memory problems, and a Java Flight Recorder recording, which is designed to run in production with low overhead.\nUse that to build a reproduction: the same input, configuration and data shape, locally or in staging, captured as a failing automated test. Then use the debugger on the reproduction, fix the bug, and keep the test so it cannot regress. Attaching a debugger to production is a last resort, usually forbidden.'],
  ['t', 'When do logpoints and the Thread suspend policy matter?', 'Logpoints matter when pausing would change what you are observing: timing-dependent code such as timeouts, retries and concurrency bugs, or servers where a paused thread breaks clients. They print the values you want at a line and let execution continue, with no code edit or rebuild.\nThe suspend policy decides what a breakpoint freezes. All (the default in many IDEs) stops every thread, which is easiest to reason about but stalls servers, schedulers and health checks. Thread stops only the thread that hit the breakpoint, so the rest of the application keeps working while you inspect one request.'],
  ['c', 'Build a JDWP option', 'Write class `Jdwp` with `static String agent(int port, boolean suspend, boolean anyHost)` returning e.g. `-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=localhost:5005` (`*:` instead of `localhost:` when anyHost, `suspend=y` when suspend), and `static java.util.Map<String, String> options(String agentArg)` that parses the part after `-agentlib:jdwp=` into an insertion-ordered map.', `class Jdwp {
    static String agent(int port, boolean suspend, boolean anyHost) {
        return "-agentlib:jdwp=address=" + port;
    }
    static java.util.Map<String, String> options(String agentArg) {
        return new java.util.HashMap<>();
    }
}`, `checkEq("-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=localhost:5005", Jdwp.agent(5005, false, false), "default");
checkEq("-agentlib:jdwp=transport=dt_socket,server=y,suspend=y,address=*:8000", Jdwp.agent(8000, true, true), "suspend, any host");
Map<String, String> o = Jdwp.options("-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005");
checkEq(List.of("transport", "server", "suspend", "address"), new ArrayList<>(o.keySet()), "keys in order");
checkEq("*:5005", o.get("address"), "address");
checkEq("n", o.get("suspend"), "suspend");`, `class Jdwp {
    static String agent(int port, boolean suspend, boolean anyHost) {
        return "-agentlib:jdwp=transport=dt_socket,server=y,suspend=" + (suspend ? "y" : "n")
            + ",address=" + (anyHost ? "*" : "localhost") + ":" + port;
    }
    static java.util.Map<String, String> options(String agentArg) {
        java.util.Map<String, String> m = new java.util.LinkedHashMap<>();
        String body = agentArg.substring(agentArg.indexOf('=') + 1);
        for (String kv : body.split(",")) {
            int i = kv.indexOf('=');
            m.put(kv.substring(0, i), kv.substring(i + 1));
        }
        return m;
    }
}`],
  ['c', 'Fix the overflowing total', 'Write class `Totals` with `static long total(int[] qty, long[] priceCents)` that returns the exact sum of qty[i] × priceCents[i] (no int overflow), and `static int firstOverflow(int[] qty, int[] priceCents)` that returns the first index where `qty[i] * priceCents[i]` would overflow an `int`, or -1.', `class Totals {
    static long total(int[] qty, long[] priceCents) {
        long sum = 0;
        for (int i = 0; i < qty.length; i++) sum += qty[i] * (int) priceCents[i];
        return sum;
    }
    static int firstOverflow(int[] qty, int[] priceCents) {
        return -1;
    }
}`, `checkEq(4999998998L, Totals.total(new int[] {2, 1, 50_000}, new long[] {1_999, 45_000, 99_999}), "exact total");
checkEq(0L, Totals.total(new int[0], new long[0]), "empty");
checkEq(2, Totals.firstOverflow(new int[] {2, 1, 50_000, 70_000}, new int[] {1_999, 45_000, 99_999, 99_999}), "first overflow");
checkEq(-1, Totals.firstOverflow(new int[] {2, 46_340}, new int[] {1_999, 46_340}), "46340 squared fits");
checkEq(0, Totals.firstOverflow(new int[] {46_341}, new int[] {46_341}), "46341 squared does not");`, `class Totals {
    static long total(int[] qty, long[] priceCents) {
        long sum = 0;
        for (int i = 0; i < qty.length; i++) sum += qty[i] * priceCents[i];
        return sum;
    }
    static int firstOverflow(int[] qty, int[] priceCents) {
        for (int i = 0; i < qty.length; i++) {
            long p = (long) qty[i] * priceCents[i];
            if (p != (int) p) return i;
        }
        return -1;
    }
}`],
  ['c', 'Simulate a conditional breakpoint', 'Write class `Breakpoints` with `static java.util.List<Integer> pauses(int n, java.util.function.IntPredicate condition, int skip)`: a loop runs i = 0 … n−1; the breakpoint’s condition is evaluated each pass; the debugger ignores the first `skip` passes where the condition holds and pauses at every later one. Return the values of i where it pauses.', `class Breakpoints {
    static java.util.List<Integer> pauses(int n, java.util.function.IntPredicate condition, int skip) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        for (int i = skip; i < n; i++) if (condition.test(i)) out.add(i);
        return out;
    }
}`, `checkEq(List.of(0, 3, 6, 9), Breakpoints.pauses(10, i -> i % 3 == 0, 0), "no skip");
checkEq(List.of(6, 9), Breakpoints.pauses(10, i -> i % 3 == 0, 2), "skip two matching passes");
checkEq(List.of(), Breakpoints.pauses(5, i -> i > 10, 0), "never true");
checkEq(List.of(4), Breakpoints.pauses(5, i -> true, 4), "hit count 5");`, `class Breakpoints {
    static java.util.List<Integer> pauses(int n, java.util.function.IntPredicate condition, int skip) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        int matched = 0;
        for (int i = 0; i < n; i++)
            if (condition.test(i) && ++matched > skip) out.add(i);
        return out;
    }
}`],
],
'jvm-architecture-overview': [
  ['m', 'Which three subsystems make up the classic JVM architecture diagram?', ['Compiler, linker, loader', 'Heap, stack, registers', 'JDK, JRE, JVM', 'Class loader subsystem, runtime data areas, execution engine'], 3, 'Plus the native interface to C libraries.'],
  ['m', 'Which loader loads `java.lang.String`?', ['The bootstrap loader', 'The platform loader', 'The application loader', 'A custom loader'], 0, 'Core java.base classes come from the bootstrap loader, shown as null.'],
  ['m', 'Which loader loads your classes from the classpath?', ['Bootstrap', 'Platform', 'The JIT', 'The application (system) loader, named app'], 3, 'ClassLoader.getSystemClassLoader() is the app loader.'],
  ['m', 'What does parent delegation mean?', ['A loader asks its parent before looking itself', 'A child loader always loads first', 'Parents load only interfaces', 'Classes are loaded in parallel'], 0, 'app → platform → bootstrap, then back down if not found.'],
  ['m', 'Why can a JAR on the classpath not replace `java.lang.String`?', ['It is too large', 'Strings are final', 'The JIT ignores it', 'The bootstrap loader is asked first and java.* packages are reserved'], 3, 'Delegation plus the module system protect core classes.'],
  ['m', 'What identifies a class at run time?', ['Its simple name', 'Its file path', 'Its fully qualified name and its defining class loader', 'Its hash code'], 2, 'The same name in two loaders gives two distinct classes.'],
  ['m', 'Which linking step checks that bytecode is type-safe?', ['Preparation', 'Resolution', 'Initialisation', 'Verification'], 3, 'A bad class file fails with VerifyError.'],
  ['m', 'What happens to static fields during preparation?', ['They are set to default values (0, false, null)', 'Their initialisers run', 'They are inlined', 'Nothing'], 0, 'No Java code runs during preparation.'],
  ['m', 'Which error typically comes from resolution against a different library version?', ['NoSuchMethodError', 'StackOverflowError', 'ArithmeticException', 'OutOfMemoryError'], 0, 'The class compiled against had the method; the one loaded does not.'],
  ['m', 'Which of these triggers initialisation of class X?', ['new X[5]', 'X.class', 'Reading a compile-time constant X.MAX', 'Calling a static method X.create()'], 3, 'Arrays, class literals and constants do not initialise X.'],
  ['m', 'How many times does a class’s static initialiser run in one class loader?', ['Once per thread', 'Once per instance', 'Exactly once', 'Every time a static method is called'], 2, 'Initialisation is done once and is thread-safe.'],
  ['m', 'A static initialiser throws. What do the first and second uses of the class get?', ['ExceptionInInitializerError, then NoClassDefFoundError', 'The same exception twice', 'NoClassDefFoundError, then ClassNotFoundException', 'Nothing: it retries'], 0, 'The class is marked erroneous after the first failure.'],
  ['m', 'Where does HotSpot store JIT-compiled machine code?', ['The heap', 'Metaspace', 'The code cache', 'The thread stack'], 2, 'Size it with -XX:ReservedCodeCacheSize.'],
  ['m', 'Which areas are per thread?', ['Heap and Metaspace', 'Code cache and heap', 'Metaspace only', 'JVM stack and program counter'], 3, 'Plus the native method stack.'],
  ['m', 'What is tiered compilation?', ['Interpreting, then compiling hot code with C1 and later C2', 'Compiling everything ahead of time', 'Running several JVMs', 'Compiling only on the first call'], 0, 'Levels 0–4, default since Java 8.'],
  ['m', 'What happens when a C2 optimisation’s assumption turns out wrong?', ['The method is deoptimised back to the interpreter and may be recompiled', 'The JVM crashes', 'The result is wrong', 'GC runs'], 0, 'Deoptimisation keeps speculative optimisation safe.'],
  ['m', 'Which garbage collector is the default since Java 9?', ['Serial', 'Parallel', 'ZGC', 'G1'], 3, 'JEP 248 made G1 the default.'],
  ['m', 'What are GC roots?', ['The oldest objects', 'The first objects allocated', 'Classes in java.base', 'References from thread stacks, static fields and JNI from which reachability starts'], 3, 'Anything not reachable from a root can be reclaimed.'],
  ['m', 'Which API, final in Java 22, calls C functions without JNI glue code?', ['JNA', 'JVMTI', 'The Foreign Function & Memory API', 'java.lang.invoke'], 2, 'java.lang.foreign, JEP 454.'],
  ['m', '`ClassCastException: com.acme.Order cannot be cast to com.acme.Order` usually means:', ['A generics bug', 'Two class loaders each defined Order', 'Order is an interface', 'The JIT is broken'], 1, 'Same name, different defining loader, different class.'],
  ['o', `public class Main {
    static class A {
        static final int X = 5;
        static { System.out.println("A init"); }
    }
    public static void main(String[] args) {
        System.out.println(A.X);
    }
}`, ['A init\n5', '5', '5\nA init', '0'], 1, 'X is a compile-time constant, inlined by javac: A is never initialised.'],
  ['o', `public class Main {
    static class A {
        static final Integer X = 5;
        static { System.out.println("A init"); }
    }
    public static void main(String[] args) {
        System.out.println(A.X);
    }
}`, ['5', 'A init\n5', '5\nA init', 'null'], 1, 'An Integer is not a compile-time constant, so reading it initialises A first.'],
  ['o', `public class Main {
    static class P { static { System.out.println("P"); } }
    static class C extends P {
        static int v = 1;
        static { System.out.println("C"); }
    }
    public static void main(String[] args) {
        System.out.println(C.v);
    }
}`, ['C\nP\n1', '1', 'P\nC\n1', 'C\n1'], 2, 'A superclass is initialised before its subclass.'],
  ['o', `public class Main {
    static class P {
        static int pv = 1;
        static { System.out.println("P"); }
    }
    static class C extends P { static { System.out.println("C"); } }
    public static void main(String[] args) {
        System.out.println(C.pv);
    }
}`, ['P\nC\n1', 'P\n1', 'C\nP\n1', '1'], 1, 'pv is declared in P, so only P is initialised, even when accessed through C.'],
  ['o', `public class Main {
    static class A { static { System.out.println("A init"); } }
    public static void main(String[] args) {
        A[] arr = new A[2];
        Class<?> c = A.class;
        System.out.println(arr.length + " " + c.getSimpleName());
    }
}`, ['A init\n2 A', '2 A', '2 null', 'A init\nA init\n2 A'], 1, 'Creating an array and using a class literal do not initialise A.'],
  ['o', `public class Main {
    static int a = 1;
    static int b = a + 1;
    static { a = 10; }
    public static void main(String[] args) {
        System.out.println(a + " " + b);
    }
}`, ['10 11', '1 2', '10 2', '1 11'], 2, 'Static initialisers run in source order: b is computed before a becomes 10.'],
  ['o', `public class Main {
    static int x = y();
    static int z = 5;
    static int y() { return z; }
    public static void main(String[] args) {
        System.out.println(x + " " + z);
    }
}`, ['5 5', '0 5', '0 0', 'It does not compile'], 1, 'When x is initialised, z still has its prepared default 0.'],
  ['o', `System.out.println((Integer.class.getClassLoader() == null) + " " + (Main.class.getClassLoader() == ClassLoader.getSystemClassLoader()));`, ['true true', 'false true', 'true false', 'false false'], 0, 'Integer comes from the bootstrap loader; Main from the app (system) loader.'],
  ['o', `System.out.println(Class.forName("java.lang.String") == String.class);`, ['false', 'true', 'ClassNotFoundException', 'It does not compile'], 1, 'One loader, one Class object per class name.'],
  ['o', `public class Main {
    static class Bad {
        static int v = 1 / zero();
        static int zero() { return 0; }
    }
    public static void main(String[] args) {
        for (int i = 0; i < 2; i++) {
            try { System.out.println(Bad.v); }
            catch (Throwable t) { System.out.println(t.getClass().getSimpleName()); }
        }
    }
}`, ['ArithmeticException\nArithmeticException', 'ExceptionInInitializerError\nExceptionInInitializerError', 'ExceptionInInitializerError\nNoClassDefFoundError', 'NoClassDefFoundError\nNoClassDefFoundError'], 2, 'The failing initialiser is wrapped once; afterwards the class is unusable.'],
  ['o', `public class Main {
    static class Lazy {
        static { System.out.println("Lazy loaded"); }
        static class Holder {
            static final Lazy INSTANCE = new Lazy();
            static { System.out.println("Holder init"); }
        }
        static Lazy get() { return Holder.INSTANCE; }
        static void hello() { System.out.println("hello"); }
    }
    public static void main(String[] args) {
        Lazy.hello();
        Lazy.get();
        Lazy.get();
    }
}`, ['Lazy loaded\nHolder init\nhello', 'Lazy loaded\nhello\nHolder init', 'hello\nLazy loaded\nHolder init', 'Lazy loaded\nhello\nHolder init\nHolder init'], 1, 'The holder is initialised only on the first get(), and only once: the lazy singleton idiom.'],
  ['o', `public class Main {
    static class Plugin { static { System.out.println("init"); } }
    public static void main(String[] args) throws Exception {
        Class.forName("Main$Plugin", false, Main.class.getClassLoader());
        System.out.println("loaded");
        Class.forName("Main$Plugin");
        Class.forName("Main$Plugin");
        System.out.println("done");
    }
}`, ['init\nloaded\ndone', 'loaded\ninit\ninit\ndone', 'loaded\ninit\ndone', 'loaded\ndone'], 2, 'initialize=false only loads; the first plain forName initialises, the second does nothing.'],
  ['t', 'Explain the JVM architecture at a high level.', 'The JVM has a class loader subsystem, runtime data areas and an execution engine, plus a native interface. Class loaders (bootstrap, platform, application and custom) find class files, using parent delegation, and the JVM links (verifies, prepares, resolves) and initialises classes lazily on first active use.\nThe runtime data areas are the shared heap (objects) and Metaspace (class metadata), the code cache for JIT output, and per thread a JVM stack and PC register. The execution engine interprets bytecode while profiling, compiles hot methods with C1 and then C2 (tiered compilation), deoptimises when assumptions break, and runs the garbage collector (G1 by default). JNI and the FFM API connect to native code.'],
  ['t', 'What is parent delegation and why does it exist? When is it inverted?', 'When a class loader is asked for a class, it first delegates to its parent (app → platform → bootstrap); only if the parent chain cannot find it does the loader search its own sources. This ensures that core classes always come from the JDK, so application code cannot replace java.lang.String or other platform classes, and that each class is defined by one consistent loader.\nWeb containers such as Tomcat invert it for web applications (child-first): a web app’s own WEB-INF/lib JARs are searched before the shared libraries, so each app can use its own library versions. Even then, java.* classes are always delegated to the parent.'],
  ['t', 'Describe the phases of the class lifecycle.', 'Loading reads the class bytes (from the runtime image, a JAR, a folder or memory) and creates the runtime class in Metaspace. Linking has three steps: verification checks the bytecode is well formed and type-safe; preparation allocates static fields with default values; resolution replaces symbolic references in the constant pool with direct references, lazily in HotSpot.\nInitialisation runs <clinit>, the static initialisers and static field assignments in source order, exactly once and thread-safely, on first active use. The class is then used, and it can be unloaded when its defining class loader and all its classes and instances become unreachable, which never happens for the built-in loaders.'],
  ['t', 'When exactly is a class initialised? Give cases that do not trigger it.', 'A class is initialised on its first active use: creating an instance with new, invoking a static method, reading or writing a static field that is not a compile-time constant, reflective calls such as Class.forName(name) with initialisation, initialising a subclass (superclasses first), or being the class whose main method starts the program.\nIt is not initialised by reading a static final compile-time constant (javac copies the value into the using class), by creating an array of the type, by using the class literal X.class, by Class.forName(name, false, loader), or by accessing a static field through a subclass when the field is declared in the superclass (only the superclass is initialised).'],
  ['t', 'Why is the holder-class idiom a thread-safe lazy singleton?', 'The idiom puts the instance in a static field of a private nested class: class Holder { static final Service INSTANCE = new Service(); } and get() returns Holder.INSTANCE. The nested class is not initialised until get() first reads that field, so the instance is created lazily.\nThe JVM specification guarantees that class initialisation happens exactly once and that other threads trying to use the class wait until it completes, with the results visible to them. So no synchronized block, volatile field or double-checked locking is needed. An enum with a single element gives the same guarantees and is also serialisation-safe.'],
  ['t', 'Explain tiered compilation, profiling and deoptimisation.', 'HotSpot starts every method in the interpreter, which also collects profiles: invocation counts, branch frequencies and the receiver types seen at call sites. Hot methods are compiled by C1, which produces reasonable code quickly, and later by C2, which uses the profile for aggressive optimisations such as inlining, escape analysis, removing checks and unrolling loops. These are tiers 0 to 4.\nC2’s optimisations are speculative: for example it may inline the only implementation seen so far. If a new class breaks that assumption, the JVM deoptimises, discarding the compiled code and continuing in the interpreter, then recompiles with updated profiles. This is why Java needs warm-up and why benchmarks need warm-up iterations.'],
  ['t', 'What is Metaspace, and how can it run out?', 'Metaspace is HotSpot’s implementation of the method area since Java 8, replacing PermGen. It lives in native memory and holds class metadata: method bytecode, field and method descriptions, and runtime constant pools. Memory is organised per class loader and is freed only when a loader and all its classes become unreachable.\nIt runs out (OutOfMemoryError: Metaspace) when an application generates or loads ever more classes, for example a framework creating proxies in a loop, or when class loaders leak: after a web app is redeployed, something such as a thread, a ThreadLocal, a static cache or a registered JDBC driver still references the old loader, so none of its classes can be unloaded. Cap it with -XX:MaxMetaspaceSize to fail fast and find the leak with a heap dump.'],
  ['t', 'Compare ClassNotFoundException, NoClassDefFoundError and NoSuchMethodError.', 'ClassNotFoundException is a checked exception thrown when code explicitly requests a class by name, through Class.forName or ClassLoader.loadClass, and no loader can find it, for instance a JDBC driver missing from the classpath.\nNoClassDefFoundError is an Error raised when the JVM itself needs a class that code was compiled against, but it is missing at run time or its static initialisation failed earlier. NoSuchMethodError (and NoSuchFieldError, IncompatibleClassChangeError) appears during resolution when the loaded class differs from the one compiled against, typically two versions of a library on the classpath. The fixes are the classpath, the failed initialiser, and dependency versions respectively.'],
  ['t', 'What role does the garbage collector play in the architecture, and which collectors does HotSpot offer?', 'The GC is part of the execution engine and manages the heap: it finds objects reachable from GC roots (thread stacks, static fields, JNI references) and reclaims the rest. Most collectors are generational, collecting the young generation often because most objects die young, and need threads to pause at safepoints for some phases.\nHotSpot offers Serial (single-threaded, small heaps), Parallel (maximum throughput for batch jobs), G1 (default since Java 9, region-based with pause-time goals), ZGC (concurrent with sub-millisecond pauses, generational since Java 21) and Shenandoah (concurrent, low pause, in OpenJDK builds). Module M27 covers how they work and how to tune them.'],
  ['t', 'How does Java call native code, and what changed in Java 22?', 'Traditionally through JNI: declare a native method in Java, implement it in C or C++ against jni.h with the matching mangled name, compile a shared library, and load it with System.loadLibrary. Native frames run on the thread’s native method stack. JNI is verbose, needs a C toolchain per platform, and a bug in native code can crash the JVM.\nJava 22 finalised the Foreign Function & Memory API (java.lang.foreign, JEP 454). It describes a C function’s signature with FunctionDescriptor, finds it with SymbolLookup, and calls it through a MethodHandle from Linker.nativeLinker(), with no C glue; off-heap memory is handled safely with MemorySegment and Arena. jextract can generate the bindings from C headers.'],
  ['c', 'Delegation, parent-first and child-first', 'Write class `Loaders` with `static String find(java.util.List<String> chain, java.util.Map<String, java.util.Set<String>> contents, String cls, boolean childFirst)`. `chain` lists loaders from the root (bootstrap) to the requesting loader. Parent-first: return the first loader in chain order whose contents include `cls`. Child-first: search from the requesting loader towards the root, **except** that classes starting with `java.` are always resolved parent-first. Return `null` if no loader has it.', `class Loaders {
    static String find(java.util.List<String> chain, java.util.Map<String, java.util.Set<String>> contents, String cls, boolean childFirst) {
        for (String l : chain) if (contents.get(l).contains(cls)) return l;
        return null;
    }
}`, `List<String> chain = List.of("bootstrap", "platform", "app", "webapp");
Map<String, Set<String>> c = Map.of(
    "bootstrap", Set.of("java.lang.String"),
    "platform", Set.of("java.sql.Connection"),
    "app", Set.of("org.lib.Json", "com.acme.Main"),
    "webapp", Set.of("org.lib.Json", "com.acme.Servlet", "java.lang.String"));
checkEq("app", Loaders.find(chain, c, "org.lib.Json", false), "parent-first library");
checkEq("webapp", Loaders.find(chain, c, "org.lib.Json", true), "child-first library");
checkEq("bootstrap", Loaders.find(chain, c, "java.lang.String", true), "java.* always parent-first");
checkEq("platform", Loaders.find(chain, c, "java.sql.Connection", true), "platform class");
checkEq("webapp", Loaders.find(chain, c, "com.acme.Servlet", false), "only in webapp");
checkEq(null, Loaders.find(chain, c, "com.acme.Missing", true), "missing");`, `class Loaders {
    static String find(java.util.List<String> chain, java.util.Map<String, java.util.Set<String>> contents, String cls, boolean childFirst) {
        java.util.List<String> order = new java.util.ArrayList<>(chain);
        if (childFirst && !cls.startsWith("java.")) java.util.Collections.reverse(order);
        for (String l : order) if (contents.getOrDefault(l, java.util.Set.of()).contains(cls)) return l;
        return null;
    }
}`],
  ['c', 'Initialisation order', 'Write class `Init` with `static java.util.List<String> onFirstUse(String cls, java.util.Map<String, String> superOf, java.util.Set<String> initialised)`. `superOf` maps a class to its superclass (absent for a root). Return the classes that get initialised when `cls` is first actively used, superclasses first, skipping those already in `initialised`, and add them to `initialised`.', `class Init {
    static java.util.List<String> onFirstUse(String cls, java.util.Map<String, String> superOf, java.util.Set<String> initialised) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String c = cls; c != null; c = superOf.get(c)) if (!initialised.contains(c)) out.add(c);
        initialised.addAll(out);
        return out;
    }
}`, `Map<String, String> sup = Map.of("C", "B", "B", "A");
Set<String> done = new HashSet<>();
checkEq(List.of("A", "B", "C"), Init.onFirstUse("C", sup, done), "root first");
checkEq(List.of(), Init.onFirstUse("B", sup, done), "already initialised");
Set<String> done2 = new HashSet<>(Set.of("A"));
checkEq(List.of("B"), Init.onFirstUse("B", sup, done2), "skip initialised super");
checkEq(List.of("C"), Init.onFirstUse("C", sup, done2), "then only C");
checkEq(List.of("X"), Init.onFirstUse("X", sup, new HashSet<>()), "no superclass");`, `class Init {
    static java.util.List<String> onFirstUse(String cls, java.util.Map<String, String> superOf, java.util.Set<String> initialised) {
        java.util.ArrayDeque<String> stack = new java.util.ArrayDeque<>();
        for (String c = cls; c != null; c = superOf.get(c)) if (!initialised.contains(c)) stack.push(c);
        java.util.List<String> out = new java.util.ArrayList<>(stack);
        initialised.addAll(out);
        return out;
    }
}`],
  ['c', 'A minor collection', 'Model a young-generation GC. Write class `YoungGen` with `static java.util.Map<String, Integer> minorGc(java.util.Map<String, Integer> ages, java.util.Set<String> live, int threshold, java.util.List<String> old)`. `ages` maps young objects to their age. Unreachable objects (not in `live`) are dropped. Live ones age by one; those reaching `threshold` are appended to `old` (in key order) and leave the young generation. Return the new young ages as a sorted map.', `class YoungGen {
    static java.util.Map<String, Integer> minorGc(java.util.Map<String, Integer> ages, java.util.Set<String> live, int threshold, java.util.List<String> old) {
        return new java.util.TreeMap<>(ages);
    }
}`, `Map<String, Integer> ages = Map.of("a", 0, "b", 1, "c", 2, "d", 0);
List<String> old = new ArrayList<>();
Map<String, Integer> next = YoungGen.minorGc(ages, Set.of("a", "c", "d"), 3, old);
checkEq(Map.of("a", 1, "d", 1), next, "dead b dropped, a and d aged");
checkEq(List.of("c"), old, "c promoted at age 3");
List<String> old2 = new ArrayList<>(List.of("x"));
checkEq(Map.of(), YoungGen.minorGc(Map.of("p", 0, "q", 0), Set.of("p", "q"), 1, old2), "threshold 1 promotes all");
checkEq(List.of("x", "p", "q"), old2, "appended in key order");`, `class YoungGen {
    static java.util.Map<String, Integer> minorGc(java.util.Map<String, Integer> ages, java.util.Set<String> live, int threshold, java.util.List<String> old) {
        java.util.Map<String, Integer> young = new java.util.TreeMap<>();
        for (String k : new java.util.TreeSet<>(ages.keySet())) {
            if (!live.contains(k)) continue;
            int age = ages.get(k) + 1;
            if (age >= threshold) old.add(k); else young.put(k, age);
        }
        return young;
    }
}`],
],
};
