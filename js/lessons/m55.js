import { lesson } from '../mk.js';
export default {
'ci-pipelines': lesson({
  min: 24,
  learn: ['Explain what continuous integration really demands', 'Order stages so that errors show early', 'Write a GitHub Actions workflow for Maven', 'Use caches without wrong results', 'Shorten a pipeline by finding its critical path', 'Protect the pipeline, the most powerful account you have'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['git', 'Pull request', 'graph', 'small, often'], ['build', 'Build + unit', 'gear', 'under 5 minutes'], ['test', 'Integration', 'check', 'Testcontainers'], ['img', 'Image', 'layers', 'once, signed'], ['env', 'Environments', 'server', 'test → production']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'PIPELINE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“It works on my machine” is where the trouble starts',
      p: ['Five developers work for two weeks on their branches. On Friday everything is merged: conflicts, broken tests, and nobody knows which of the 180 commits is to blame. The release is built by hand on a laptop that has a slightly different JDK. This is how it was everywhere, and in some places it still is.',
          '**Continuous integration** turns it round: everybody merges small changes at least daily, and a machine builds and tests each of them. **Continuous delivery** goes on: every green state could go to production at the push of a button. The pipeline is the program that does this. It lies in the repository, is reviewed like code, and is the only way to production.'],
      c: ['key', 'CI is a habit (merge daily), the server only supports it.'], on: ['git'], bad: ['env'], note: 'merge daily → build → test → image → deploy', m: ['when do errors show?', 'within minutes', 'on Friday'] },
    { tag: 'CONCEPT', n: 'Stages', h: 'Cheap and fast first, expensive later',
      p: ['Arrange stages so that the most frequent errors show first: compile and unit tests (1 to 3 minutes), static analysis, integration tests with real databases, building the image, deployment to a test environment, a few end-to-end tests. An error in the first stage saves all the others.',
          'The goal for a pull request is **under ten minutes**. If it takes longer, people start something else, collect several changes, and the pull requests get larger, so again more errors: a circle. What does not fit in ten minutes (load tests, the complete browser test) runs after the merge or at night. There, however, somebody must look at the result, otherwise you can leave it out.'],
      table: [['Stage', 'Duration', 'Finds'], ['compile + unit', '1–3 min', 'most errors'], ['static analysis', '1–2 min', 'known patterns'], ['integration', '3–6 min', 'SQL, configuration, HTTP'], ['image + scan', '1–2 min', 'vulnerable packages'], ['smoke test', '1 min', 'does it start?']],
      c: ['key', 'Ten minutes for a pull request; everything else afterwards.'], on: ['build', 'test', 'img'], f: [['git', 'build', 'good', 'push']], note: 'fast feedback > complete feedback', m: ['which order?', 'cheap → expensive', 'E2E first'] },
    { tag: 'CONCEPT', n: 'Actions', h: 'GitHub Actions: workflow, job, step',
      p: ['A **workflow** is a YAML file under `.github/workflows/`, started by an event (`pull_request`, `push`, a schedule). It consists of **jobs** that run in parallel on fresh virtual machines (**runners**) unless `needs` puts them in order. A job consists of **steps**, one after another on the same machine: shell commands or ready-made **actions** such as `actions/setup-java`.',
          'Since every job gets a new machine, nothing from one is there in the next. Results are passed on as an **artifact** (the jar), and repeated downloads are avoided by a **cache**. Do not confuse them: an artifact must be there, a cache may be missing at any time, and the build has to work anyway.'],
      c: ['key', 'Artifact = result for the next job. Cache = shortcut that may be missing.'], on: ['git', 'build'], o: { mem: { l: 'JOB = NEW MACHINE', c: ['build → artifact shop.jar', 'image ← artifact shop.jar', 'cache ~/.m2'], hl: [0, 1] } }, note: 'on: pull_request   ·   jobs: build → image (needs: build)', m: ['what runs where?', 'job = new machine', 'files are gone'] },
    { tag: 'CONCEPT', n: 'The others', h: 'Jenkins and GitLab: same idea, other words',
      p: ['**GitLab CI** has one file `.gitlab-ci.yml` with `stages`; jobs of a stage run in parallel, the next stage begins when all are finished, or earlier with `needs`. **Jenkins** is the oldest: a `Jenkinsfile` in Groovy, plug-ins for everything, on your own servers. Powerful, but somebody must maintain it: plug-in updates are a frequent source of security holes and broken builds.',
          'If you know one, you learn the other in a day. More important than the tool is where the logic lives. Keep the pipeline **thin**: `./mvnw verify` must do the same on your laptop as on the server. Whoever writes 300 lines of shell into the YAML can only test them by pushing, and is tied to this provider.'],
      table: [['Term', 'GitHub', 'GitLab', 'Jenkins'], ['file', '.github/workflows/*.yml', '.gitlab-ci.yml', 'Jenkinsfile'], ['machine', 'runner', 'runner', 'agent'], ['unit', 'job → step', 'stage → job', 'stage → step'], ['reuse', 'reusable workflow, action', 'include, component', 'shared library']],
      c: ['tip', 'The build tool does the work, the pipeline only calls it.'], on: ['build'], note: './mvnw verify   # the same everywhere', m: ['which tool?', 'thin pipeline', '300 lines of shell'] },
    { tag: 'CONCEPT', n: 'Maven right', h: 'Maven in the pipeline: `verify`, wrapper, no surprises',
      p: ['`./mvnw -B -ntp verify` is the one command: the **wrapper** brings the right Maven version, `-B` asks no questions, `-ntp` leaves out the download bars. `verify` runs unit tests (Surefire) **and** integration tests (Failsafe, `*IT`). `mvn package` leaves the latter out, and `mvn install` writes into a local repository that nobody needs here.',
          'With Gradle: `./gradlew build --no-daemon` is not necessary any more; the action `gradle/actions/setup-gradle` provides cache and a report. Test on the Java version you ship, plus the next one as an early warning if you like (matrix). And fix versions: no `LATEST`, no version ranges, plug-in versions in the POM. The same commit should give the same result next year.'],
      c: ['warn', '`mvn package` does not run any integration tests.'], on: ['build', 'test'], note: './mvnw -B -ntp verify', m: ['which goal?', 'verify', 'package, install'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'THEORY', n: 'Caches', h: 'A cache is only as good as its key',
      p: ['The Maven repository is several hundred MB. `setup-java` with `cache: maven` stores it under a key made from the hash of all `pom.xml` files. If a POM changes, the key is different: then the new libraries are loaded, once. The first code tab calculates such keys.',
          'Two mistakes: a key without a hash is never renewed, so the cache becomes outdated and grows. And caching **results** instead of downloads (`target/`) can turn an error green, because old classes remain. Build caches such as Gradle’s or Develocity for Maven do it properly: they hash all inputs of a task, not only the POM. Rule: with an empty cache the build must give the same result, only later.'],
      c: ['warn', 'Never cache target/: old classes hide errors.'], on: ['build'], o: { mem: { l: 'KEY', c: ['Linux-maven-a91f…', 'POM changed → 7c02…'], hl: [1] } }, note: 'key = os + tool + hash(pom.xml files)', m: ['what may be cached?', 'downloads', 'target/'] },
    { tag: 'CONCEPT', n: 'Critical path', h: 'A pipeline is as long as its longest chain',
      p: ['If analysis (2 min), unit tests (3 min) and integration tests (6 min) run in parallel, the stage takes 6 minutes. Halving the analysis brings nothing at all. The **critical path** counts: the longest chain of dependencies. The code tab calculates it, and you see where work is worthwhile.',
          'The means in the order of their effect: run independent jobs in parallel; split a long test job over several machines (sharding by measured duration); start containers and Spring contexts only once per run; use caches; cancel outdated runs (`concurrency` with `cancel-in-progress`) as soon as a new commit arrives. Faster machines help too and are often cheaper than waiting developers.'],
      c: ['key', 'First find the longest chain, then shorten exactly that.'], on: ['build', 'test', 'img'], o: { mem: { l: 'CRITICAL PATH', c: ['build 3', 'integration 6', 'image 2', '= 11 min'], hl: [1] } }, note: 'build 3 → [analysis 2 | integration 6] → image 2', m: ['where to speed up?', 'longest chain', 'the wrong job'] },
    { tag: 'CONCEPT', n: 'Reports', h: 'Test reports: the reason for red in ten seconds',
      p: ['Surefire writes `target/surefire-reports/TEST-*.xml`, a format that every platform understands (JUnit XML). Have it displayed in the pull request, so that nobody has to scroll through 8,000 lines of log. Upload reports with `if: always()`, since by default the steps after a failure are skipped, exactly when you need the report.',
          'Two numbers are worth a graph: duration of the pipeline and the share of **flaky** tests, which are red and then green without a change. A flaky test is worse than none: after three weeks everyone presses “again”, even for a real error. So put it in quarantine at once with a ticket and a date, and repair or delete it. Automatic repetition may bridge the gap but must be visible.'],
      c: ['warn', 'Flaky tests teach the team to ignore red.'], on: ['test'], bad: ['build'], note: 'if: always()   ·   path: "**/target/surefire-reports/*.xml"', m: ['why is it red?', 'report in the PR', 'press “again”'] },
    { tag: 'CONCEPT', n: 'Artifact once', h: 'Build once, then only move it on',
      p: ['On the merge to `main` the image is created, once, with the commit as its tag. This same image goes to test, then to production. A pipeline that builds again for production delivers something nobody has tested: in between, a base image or a plug-in may have changed.',
          'The transitions are gates: automatic after green tests, or with a person’s approval (**environment** with required reviewers in GitHub). Whether the last step is automatic distinguishes continuous **deployment** from continuous **delivery**. With libraries it is similar: snapshots after each merge, a release from a tag, and a published version is never overwritten.'],
      c: ['key', 'Promote the digest; never build a second time.'], on: ['img', 'env'], f: [['img', 'env', 'good', 'same digest']], note: 'main → shop@sha256:… → test → approval → production', m: ['what is delivered?', 'the tested image', 'rebuilding'] },
    { tag: 'PROBLEM', n: 'Security', h: 'The pipeline has more rights than you do',
      p: ['It can write to production, knows the registry password and executes foreign code: every plug-in, every action, every test dependency. In March 2025 a popular action (`tj-actions/changed-files`) was manipulated, and the **tags** were moved to the malicious version; it printed secrets into the logs of thousands of projects. Whoever had pinned the commit hash was not affected.',
          'So: pin foreign actions with the full **commit SHA** and let Dependabot or Renovate renew them. `permissions: contents: read` at the top and more only per job. No stored cloud keys, but **OIDC**: the runner gets a short-lived token for exactly this repository and branch. And take care with `pull_request_target`: it runs with secrets and must never execute code from the foreign pull request.'],
      c: ['warn', 'A tag of an action can be moved; a commit SHA cannot.'], bad: ['build'], on: ['env'], note: 'uses: some/action@<40 characters SHA>  # v3.2.1   ·   permissions: { contents: read }', m: ['whom do you trust?', 'SHA, OIDC, few rights', '@v1 from strangers'] },
    { tag: 'CONCEPT', n: 'Merge', h: 'Protect `main`: branch rules and merge queue',
      p: ['`main` must always be deliverable. Rules in the platform ensure this: no direct pushes, green checks, at least one review, and resolved discussions. The rules also apply to administrators, otherwise they are only a request.',
          'Even so, `main` can become red: two pull requests are both green on their own but do not fit together (one renames a method, the other uses the old name). A **merge queue** tests each change together with those before it, exactly in the state that will arise, and merges only then. It pays off from about ten merges a day. And if `main` is red: undoing the last commit comes before every other work.'],
      c: ['key', 'Two green pull requests can be red together.'], on: ['git', 'build'], o: { mem: { l: 'MERGE', c: ['PR 1 ✓', 'PR 2 ✓', 'PR 1 + 2 ✗'], hl: [2] } }, note: 'main red → revert first, then search', m: ['always deliverable?', 'rules + queue', 'admins excepted'] },
    { tag: 'CASE', n: 'Case', h: 'Case: from 38 to 9 minutes',
      p: ['A pipeline takes 38 minutes, and developers merge twice a week in large packages. A look at the times: 6 minutes of downloads, 4 of unit tests, 21 of integration tests, 7 for the image including a second `mvn package`. The integration tests start a PostgreSQL container and a new Spring context for **every** class.',
          'The changes: Maven cache (−5 min); one container for all and three instead of 31 different contexts (21 → 8 min); split over two machines (→ 4.5); the image uses the finished jar instead of building again (−6). Nine minutes, without deleting a single test. After two months the average pull request had 90 instead of 600 lines, since waiting no longer had to pay off. That was the real gain.'],
      table: [['Part', 'Before', 'After'], ['downloads', '6', '1'], ['unit tests', '4', '2.5 (parallel)'], ['integration', '21', '4.5'], ['image', '7', '1']],
      c: ['tip', 'Measure the stages first. Usually one of them has two thirds of the time.'], on: ['build', 'test', 'img'], note: '31 Spring contexts → 3', m: ['where are 38 min?', 'integration tests', 'deleting tests'] },
    { tag: 'RECAP', n: 'Checklist', h: 'What a good pipeline does',
      p: ['Check yours against the table. If more than two answers are missing, begin with the duration: a fast pipeline makes everything else easier, since people like using it. DORA, the large study on software delivery, measures four things: frequency of deployment, time from commit to production, share of failed changes, time to recovery. All four depend on what this lesson describes.',
          'A typical interview question: “Describe your pipeline.” Do not list tools but tell the way of a change: from the push through the stages, with times, to production, and what happens if something is red. Then name one thing you improved and by how much. This shows more than any logo.'],
      table: [['Question', 'Good answer'], ['how long for a PR?', 'under 10 minutes'], ['same locally?', './mvnw verify'], ['how often built?', 'once per commit'], ['actions pinned?', 'commit SHA'], ['cloud access?', 'OIDC, no key'], ['main red?', 'revert at once'], ['flaky tests?', 'quarantine with a date']],
      c: ['key', 'Fast, thin, once, pinned, few rights.'], on: ['git', 'build', 'test', 'img', 'env'], note: 'push → 9 min → image → test → production', m: ['is it good?', '7 questions', 'list of tools'] },
  ],
  code: { title: 'JAVA', name: 'Pipeline.java', noviz: true, src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class Pipeline {
    record Job(String name, int minutes, List<String> needs) { }

    // Jobs without a common dependency run in parallel: a job starts when the last one it needs is finished.
    static Map<String, Integer> finish(List<Job> jobs) {
        Map<String, Integer> end = new LinkedHashMap<>();
        for (Job j : jobs) end.put(j.name(), j.minutes() + j.needs().stream().mapToInt(end::get).max().orElse(0));
        return end;
    }
    static List<String> criticalPath(List<Job> jobs) {
        Map<String, Integer> end = finish(jobs);
        LinkedList<String> path = new LinkedList<>();
        String at = Collections.max(end.entrySet(), Map.Entry.comparingByValue()).getKey();
        while (at != null) {
            path.addFirst(at);
            String now = at;
            List<String> needs = jobs.stream().filter(j -> j.name().equals(now)).findFirst().orElseThrow().needs();
            at = needs.stream().max(Comparator.comparing(end::get)).orElse(null);
        }
        return path;
    }
    static void show(String title, List<Job> jobs) {
        System.out.println(title + ": " + Collections.max(finish(jobs).values()) + " min, path " + criticalPath(jobs));
    }

    static String key(String... poms) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        for (String p : poms) md.update(p.getBytes(StandardCharsets.UTF_8));
        return "linux-maven-" + HexFormat.of().formatHex(md.digest(), 0, 4);
    }

    public static void main(String[] args) throws Exception {
        show("one after another", List.of(new Job("build", 3, List.of()), new Job("analysis", 2, List.of("build")),
                new Job("integration", 6, List.of("analysis")), new Job("image", 2, List.of("integration"))));
        show("in parallel      ", List.of(new Job("build", 3, List.of()), new Job("analysis", 2, List.of("build")),
                new Job("integration", 6, List.of("build")), new Job("image", 2, List.of("analysis", "integration"))));
        show("analysis halved  ", List.of(new Job("build", 3, List.of()), new Job("analysis", 1, List.of("build")),
                new Job("integration", 6, List.of("build")), new Job("image", 2, List.of("analysis", "integration"))));
        show("tests on 2 VMs   ", List.of(new Job("build", 3, List.of()), new Job("analysis", 2, List.of("build")),
                new Job("it-1", 3, List.of("build")), new Job("it-2", 3, List.of("build")), new Job("image", 2, List.of("analysis", "it-1", "it-2"))));

        String before = key("<v>1</v>"), same = key("<v>1</v>"), after = key("<v>2</v>");
        System.out.println("cache: same POM -> hit " + before.equals(same) + ", changed POM -> hit " + before.equals(after));
    }
}`, out: `one after another: 13 min, path [build, analysis, integration, image]
in parallel      : 11 min, path [build, integration, image]
analysis halved  : 11 min, path [build, integration, image]
tests on 2 VMs   : 8 min, path [build, it-1, image]
cache: same POM -> hit true, changed POM -> hit false`, note: 'The duration of a pipeline follows from the longest chain. Halving the analysis brings nothing, splitting the integration tests three minutes.' },
  codes: [
    { title: 'JAVA', name: 'Report.java', src: `import java.io.ByteArrayInputStream;
import java.util.*;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.*;

public class Report {
    // Surefire writes files like this one: target/surefire-reports/TEST-shop.CartTest.xml
    static final String XML = "<testsuite name='shop.CartTest' tests='4' time='1.9'>"
            + "<testcase name='adds' time='0.1'/>"
            + "<testcase name='total' time='1.5'><failure message='expected: 30 but was: 25'>at CartTest.java:41</failure></testcase>"
            + "<testcase name='empty' time='0.1'/>"
            + "<testcase name='discount' time='0.2'><skipped/></testcase></testsuite>";

    public static void main(String[] args) throws Exception {
        var factory = DocumentBuilderFactory.newInstance();
        factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);      // no XXE, also not in tools
        Document doc = factory.newDocumentBuilder().parse(new ByteArrayInputStream(XML.getBytes("UTF-8")));
        NodeList cases = doc.getElementsByTagName("testcase");
        int failed = 0, skipped = 0;
        String slowest = ""; double max = -1;
        for (int i = 0; i < cases.getLength(); i++) {
            Element c = (Element) cases.item(i);
            NodeList f = c.getElementsByTagName("failure");
            if (f.getLength() > 0) {
                failed++;
                System.out.println("FAILED " + doc.getDocumentElement().getAttribute("name") + "." + c.getAttribute("name")
                        + ": " + ((Element) f.item(0)).getAttribute("message") + " (" + f.item(0).getTextContent() + ")");
            }
            skipped += c.getElementsByTagName("skipped").getLength();
            double t = Double.parseDouble(c.getAttribute("time"));
            if (t > max) { max = t; slowest = c.getAttribute("name"); }
        }
        System.out.println(cases.getLength() + " tests, " + failed + " failed, " + skipped + " skipped; slowest: " + slowest + " " + max + " s");
        System.out.println(failed == 0 ? "merge allowed" : "merge blocked");
    }
}`, out: `FAILED shop.CartTest.total: expected: 30 but was: 25 (at CartTest.java:41)
4 tests, 1 failed, 1 skipped; slowest: total 1.5 s
merge blocked`, noviz: true, note: 'What a platform does with the JUnit XML: show the failure with message and line, count, and block the merge.' },
    { title: 'YAML', name: '.github/workflows/ci.yml', src: `name: ci
on:
  pull_request:
  push: { branches: [main] }
permissions: { contents: read }                    # more only where it is needed
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7                  # in real life: the full commit SHA with the version as a comment
      - uses: actions/setup-java@v6
        with: { distribution: temurin, java-version: 25, cache: maven }
      - run: ./mvnw -B -ntp verify
      - uses: actions/upload-artifact@v7
        if: always()                               # also after red tests
        with: { name: reports, path: "**/target/*-reports/*.xml" }
      - uses: actions/upload-artifact@v7
        with: { name: jar, path: target/*.jar }

  image:
    if: github.ref == 'refs/heads/main'
    needs: build
    runs-on: ubuntu-latest
    permissions: { contents: read, id-token: write }   # OIDC: a short-lived token instead of a stored key
    environment: test
    steps:
      - uses: actions/checkout@v7
      - uses: actions/download-artifact@v8
        with: { name: jar, path: target }
      - run: ./ci/login-registry.sh                # exchanges the OIDC token for registry access
      - run: |
          docker build -t reg.example.com/shop:git-\${GITHUB_SHA::7} .
          docker push reg.example.com/shop:git-\${GITHUB_SHA::7}`, note: 'Two jobs: check everything, then build the image once from the tested jar. Check the current major versions of the actions, and pin them by commit SHA.' },
  ],
  quiz: [
    ['What is the difference between cache and artifact?', ['None', 'A cache may be missing, an artifact is a result the next job needs', 'A cache is larger', 'Artifacts exist only in Jenkins'], 1, 'The build must also work with an empty cache.'],
    ['Why pin an action to a commit SHA?', ['A tag can be moved to other code', 'It is faster', 'SHAs are shorter', 'GitHub requires it'], 0, 'This is how the attack on tj-actions worked.'],
    ['Jobs of 2, 3 and 6 minutes run in parallel. What do you shorten?', ['The one with 2', 'All a little', 'The one with 6', 'None'], 2, 'Only the longest chain determines the duration.'],
  ],
  cheat: ['CI = merge daily, every change is built and tested', 'PR feedback under 10 minutes; cheap stages first', './mvnw -B -ntp verify (package skips *IT)', 'Cache downloads, never target/; key = hash of the POMs', 'Duration = critical path', 'Reports with if: always(); flaky → quarantine', 'Build once, promote the digest', 'SHA-pinned actions, permissions: read, OIDC instead of keys'],
}),
'quality-gates': lesson({
  min: 24,
  learn: ['Say what each static analysis tool is good at', 'Recognise the bugs that tools find reliably', 'Set a gate that acts on new code', 'Handle false alarms without silencing the tool', 'Use an artifact repository correctly', 'Introduce checks in an old code base'],
  met: ['Question', 'Tool', 'Trap'],
  boxes: [['code', 'Source', 'code', 'format, style'], ['comp', 'Compiler', 'gear', 'Error Prone, -Xlint'], ['byte', 'Bytecode', 'bug', 'SpotBugs'], ['gate', 'Quality gate', 'filter', 'new code only'], ['repo', 'Artifact repository', 'db', 'Nexus, Artifactory']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'FINDINGS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The review argues about brackets and overlooks the bug',
      p: ['A pull request gets 23 comments: 19 about line breaks and names, 3 questions, 1 about the logic. Nobody notices that two `Integer` objects are compared with `==`. It works in the test with 100, and fails in production with order number 128. People are bad at this kind of search, and machines are good at it.',
          'So divide the work: everything that a rule can recognise is checked by a tool, before a person looks. **Static analysis** reads code without running it. A **quality gate** turns findings into a decision: merge or not. The review is then free for what no tool can do: is this the right solution, is it understandable, what is missing?'],
      c: ['key', 'Rules to the machine, judgement to people.'], on: ['gate'], bad: ['code'], note: 'Integer a = 128, b = 128;   a == b   →   false', m: ['who checks what?', 'tool, then person', '19 comments on style'] },
    { tag: 'CONCEPT', n: 'Tools', h: 'Five tools, five different views',
      p: ['**Formatters** (Spotless with google-java-format or Palantir) change the code themselves and end every discussion. **Checkstyle** checks conventions in the source. **PMD** looks for suspicious patterns in the source: empty catch, unused variables, excessive complexity. **SpotBugs** analyses **bytecode** and finds real errors: null access, ignored return values, wrong synchronisation.',
          '**Error Prone** by Google is a plug-in of the compiler: it knows all types and stops the **compilation** in the case of clear errors, on every laptop, without an additional stage. With **NullAway** it checks nullness on the basis of JSpecify annotations, which Spring 7 uses throughout. If you want to begin with only one tool, take a formatter; with two, add Error Prone.'],
      table: [['Tool', 'Reads', 'Strength'], ['Spotless', 'source', 'formats by itself'], ['Checkstyle', 'source', 'conventions'], ['PMD', 'source', 'patterns, complexity, duplicates'], ['SpotBugs', 'bytecode', 'real bugs'], ['Error Prone + NullAway', 'compiler', 'bugs, null, at once'], ['SonarQube', 'source + reports', 'overview, history, gate']],
      c: ['tip', 'Start: Spotless + Error Prone. Everything else by need.'], on: ['code', 'comp', 'byte'], note: './mvnw spotless:apply   ·   ./mvnw verify', m: ['which one?', 'what does it read?', 'all of them on day one'] },
    { tag: 'THEORY', n: 'Limits', h: 'What analysis can know, and what not',
      p: ['A tool sees every path, even those no test runs through. But it does not know what the program is **supposed** to do. Whether a program is free of a certain error cannot be decided in general (Rice’s theorem), so each tool makes a compromise: report little and be right, or report much and be wrong now and then.',
          'A **false positive** is a finding that is not an error; a **false negative** is an error that is not reported. Error Prone’s errors are almost always real. Deep security scanners report more and need evaluation. Hence the rule: only what is practically always right may **block**; everything else is a hint. A tool with 30 % false alarms is ignored after a month, including its correct 70 %.'],
      c: ['key', 'Only checks that are practically always right may block.'], on: ['gate'], o: { mem: { l: 'FINDING', c: ['right: bug', 'false alarm: costs trust', 'not reported: silent'], hl: [1] } }, note: 'precision decides whether people believe the tool', m: ['may it block?', 'if nearly always right', '30 % false alarms'] },
    { tag: 'CODE', n: 'Real bugs', h: 'Bugs that tools find within seconds',
      p: ['The code tab contains eight small methods that compile and are all wrong: comparison of boxed numbers with `==`, a string method whose result is thrown away, `Math.abs(hashCode())` that can be negative, a `return` in `finally` that swallows an exception, a `BigDecimal` made from a `double`, `equals` between different types, an integer division before the conversion, and a date format with `YYYY`.',
          'Next to each is the name of the rule. Read the output first and look for the reason. Every one of these bugs has been in production somewhere, passed tests, and survived reviews. `YYYY` even waits until the last week of December: then the year is wrong for a few days, and afterwards the error is gone.'],
      c: ['warn', 'They all compile. And tests with small numbers are green.'], bad: ['code'], on: ['comp', 'byte'], o: { mem: { l: 'RULES', c: ['BoxedPrimitiveEquality', 'ReturnValueIgnored', 'Finally', 'MisusedWeekYear'], hl: [3] } }, note: 'YYYY = year of the week   ·   yyyy = year', m: ['does it compile?', 'yes, and it is wrong', 'trust in green'] },
    { tag: 'CONCEPT', n: 'Compiler', h: 'The compiler already warns, but nobody listens',
      p: ['`javac -Xlint:all -Werror` costs nothing: unchecked casts, deprecated calls marked for removal, missing `serialVersionUID`, a `try` that never closes. With `-Werror` a warning stops the build. In an old project this is thousands at once; then choose single groups, for example `-Xlint:removal,deprecation,fallthrough`.',
          '`forRemoval` is worth special attention: a method that will be missing in the next JDK costs a line today and an evening during the upgrade. `jdeprscan` and `jdeps --jdk-internals` look for the same thing in finished jars, therefore also in your libraries. Run both once a year before the change to the next LTS version.'],
      c: ['tip', 'Start with -Xlint:removal and treat it as an error.'], on: ['comp'], note: '<arg>-Xlint:all,-processing,-serial</arg> <arg>-Werror</arg>', m: ['what does it cost?', 'nothing', '4,000 warnings'] },
    { tag: 'CONCEPT', n: 'SonarQube', h: 'SonarQube: collect, display, decide',
      p: ['**SonarQube** (as a server or in the cloud) analyses the source and in addition reads reports from others: coverage by JaCoCo, findings of SpotBugs. It distinguishes reliability, security and maintainability and keeps the history. In the pull request it comments on the changed lines only.',
          'Its core is the **quality gate**, a list of conditions with a yes or no. The standard gate “Sonar way” looks at **new code** only: no new issues, all security hotspots reviewed, at least 80 % coverage on new lines, at most 3 % duplicates. The plug-in in the IDE (SonarQube for IDE) shows the same rules while typing; this is where a finding costs the least.'],
      c: ['key', 'The gate judges what you changed today, not the past ten years.'], on: ['gate'], f: [['code', 'gate', 'good', 'new lines']], o: { mem: { l: 'SONAR WAY', c: ['new issues 0', 'coverage new ≥ 80 %', 'duplicates new ≤ 3 %', 'hotspots reviewed 100 %'], hl: [0] } }, note: './mvnw verify sonar:sonar -Dsonar.qualitygate.wait=true', m: ['merge?', 'gate on new code', 'total coverage'] },
    { tag: 'SOLUTION', n: 'New code', h: 'Clean as you code: old debts do not block',
      p: ['An old project has 6,000 findings. A gate over everything is red for ever and will be switched off. A gate over **new and changed lines** is achievable from the first day. Since the lines that are changed are the ones that matter, the code improves exactly where work is done, without a cleaning project that nobody pays for.',
          'Each tool has a way for this: SonarQube “new code”, Spotless `ratchetFrom origin/main`, Checkstyle and SpotBugs a file with known exceptions (**baseline**), ArchUnit a `FreezingArchRule`. The first code tab contains a **ratchet**: the number of old findings may only fall. This is a rule that nobody can argue against.'],
      c: ['key', 'A ratchet: the number of old findings may only fall.'], on: ['gate', 'code'], o: { mem: { l: 'RATCHET', c: ['Monday 6,000', 'Tuesday 5,991 ✓', 'Wednesday 5,993 ✗'], hl: [2] } }, note: 'allowed = min(allowed, today)', m: ['6,000 old ones?', 'only new code', 'cleaning project'] },
    { tag: 'CONCEPT', n: 'Coverage', h: 'Coverage shows what is **not** tested. Nothing more.',
      p: ['80 % coverage means: 80 % of the lines were executed during tests. It does not mean that anybody checked the result. A test without `assert` covers just as well. As a **target** the number is harmful: people test getters, because this is easy, and leave the difficult branch alone.',
          'It is useful in the other direction: which changed lines did **no** test touch? Show precisely these in the pull request. If you want to know how good tests are, **mutation testing** with PIT helps: it changes the program on purpose (`>` becomes `>=`) and checks whether a test turns red. This is expensive; so run it on the changed classes or the core of the domain only.'],
      c: ['warn', 'As a goal, coverage is fulfilled. As a hint it is useful.'], bad: ['gate'], on: ['code'], note: 'line covered ≠ result checked', m: ['80 % = good?', 'read the gaps', 'tests without assert'], hub: [['rest', 'api-testing']] },
    { tag: 'CONCEPT', n: 'False alarms', h: 'Suppress, but with a reason and a place',
      p: ['A false alarm is suppressed at the **place** where it occurs: `@SuppressWarnings("java:S2077")` or `@SuppressFBWarnings(value = "…", justification = "…")`, with a sentence saying why it is right here. The next reader knows then that somebody thought about it. Suppressing in a central file affects places that do not exist yet.',
          'If a rule is wrong more often than right, switch it off for all, with a decision by the team. The set of rules belongs in the repository, versioned, the same in IDE, build and pipeline. Nothing annoys more than a finding that appears for the first time after ten minutes in the pipeline, though the editor could have shown it.'],
      c: ['tip', 'Suppression without a reason is rejected in the review.'], on: ['code', 'gate'], note: '@SuppressWarnings("ReferenceEquality") // same instance on purpose: cache marker', m: ['false alarm?', 'at the place, with a reason', 'global exception'] },
    { tag: 'CONCEPT', n: 'Artifact repo', h: 'The artifact repository: Nexus, Artifactory, packages',
      p: ['Finished jars and images need a place. An **artifact repository** has three kinds of areas: **hosted** for your own things, separated into snapshots and releases; **proxy**, a cache of Maven Central, so that builds also run when the Internet does not; and **group**, one address that contains both. Developers and the pipeline only know this one address (`mirrorOf *` in the `settings.xml`).',
          '**Releases are immutable**: `1.4.0` is published once and never replaced, or caches all over the company have different contents under the same name. Snapshots may change and are deleted after some weeks. Important for security: an internal group id such as `com.example` must never be sought outside (**dependency confusion**): somebody could publish a jar with a higher version there. Block this with routing rules.'],
      table: [['Area', 'Content', 'Overwrite?'], ['releases (hosted)', 'own versions', 'never'], ['snapshots (hosted)', 'intermediate states', 'yes, deleted soon'], ['central (proxy)', 'cache of outside', '—'], ['public (group)', 'one address for all', '—']],
      c: ['warn', 'Overwriting a release means: same name, different content.'], on: ['repo'], f: [['gate', 'repo', 'good', 'release 1.4.0']], note: '<mirrorOf>*</mirrorOf>   ·   deploy: jar + POM + sources + checksum', m: ['where are the jars?', 'one address', 'release overwritten'] },
    { tag: 'CONCEPT', n: 'Where', h: 'The same check at the cheapest place',
      p: ['A finding costs a second in the editor, a minute at the commit, ten in the pipeline, an hour in the review, a night in production. So move each check as far forward as possible, but **enforce** it only at one place: in the pipeline, since hooks on laptops can be bypassed and are often not installed.',
          'A sensible division: editor shows Sonar and Error Prone rules; compilation runs Error Prone; `./mvnw verify` everything that takes less than a few minutes; pipeline all that and deep security scans (CodeQL, Semgrep). Reviews by AI assistants are an additional pair of eyes; they find other things than rules do but are not reproducible, so they advise and do not block.'],
      table: [['Place', 'Check', 'Blocks?'], ['editor', 'hints while typing', 'no'], ['compile', 'Error Prone, -Xlint', 'yes'], ['mvn verify', 'format, SpotBugs, ArchUnit', 'yes'], ['pull request', 'gate, CodeQL', 'yes'], ['AI review', 'comments', 'no']],
      c: ['key', 'Show early, enforce once.'], on: ['code', 'comp', 'byte', 'gate'], note: '1 s → 1 min → 10 min → 1 h → a night', m: ['where to check?', 'as early as possible', 'only in the pipeline'] },
    { tag: 'CASE', n: 'Case', h: 'Case: a gate that everybody bypassed',
      p: ['A company introduces a central gate: 85 % total coverage, no findings, for all 40 services from Monday on. The result after four weeks: 31 services have an exemption, seven teams have tests without assertions (`callsAllGetters`), two have changed the threshold. Quality has not risen, but the mood has fallen.',
          'The second attempt: formatter for everyone in one commit at the weekend; Error Prone with only ten rules that are always right; gate on new code only; a central parent POM that brings all this. Teams may **add** rules but not remove any. After three months no service had an exemption, and in the list of incidents “NullPointerException” fell from place one to place five. The rules had become fewer and more effective.'],
      c: ['key', 'Ten rules that apply beat a hundred that are bypassed.'], bad: ['gate'], on: ['comp'], note: '85 % from Monday → 31 exemptions of 40', m: ['why did it fail?', 'everything at once', 'more rules'] },
    { tag: 'RECAP', n: 'Plan', h: 'Introduction in five steps',
      p: ['For an existing project this order has proved itself. Each step stands on its own and has a benefit before the next begins. Allow one to two weeks between them.',
          'In interviews you are asked: “How do you ensure code quality?” Do not answer with the name of a tool but with the chain: automatic formatting, compiler checks, tests, gate on new code, review for design, and feedback from production: which incident could a rule have prevented? This last question is the best source for the next rule.'],
      table: [['Step', 'What', 'Effect'], ['1', 'Spotless, once over everything', 'no more style debates'], ['2', 'Error Prone, few rules as errors', 'real bugs at compile time'], ['3', 'gate on new code', 'improves where work is done'], ['4', 'ratchet for old findings', 'debt can only fall'], ['5', 'a rule per incident', 'the same mistake not twice']],
      c: ['key', 'Few rules, always right, on new code, enforced once.'], on: ['code', 'comp', 'byte', 'gate', 'repo'], note: 'format → compile → gate → ratchet → learn', m: ['how to begin?', '5 steps', 'big bang'] },
  ],
  code: { title: 'JAVA', name: 'EightBugs.java', noviz: true, src: `import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

public class EightBugs {
    static boolean sameOrder(Integer a, Integer b) { return a == b; }                       // BoxedPrimitiveEquality
    static String clean(String s) { s.trim(); return s; }                                   // ReturnValueIgnored
    static int bucket(Object key, int n) { return Math.abs(key.hashCode()) % n; }           // RV_ABSOLUTE_VALUE_OF_HASHCODE
    @SuppressWarnings("finally")
    static String load() { try { throw new IllegalStateException("db away"); } finally { return "ok"; } }   // Finally
    static BigDecimal price() { return new BigDecimal(0.1); }                               // BigDecimalLiteralDouble
    static boolean known(Set<Long> ids, int id) { return ids.contains(id); }                // CollectionIncompatibleType
    static double share(int part, int all) { return part / all * 100.0; }                   // IntegerDivision
    static String year(LocalDate d) { return d.format(DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.GERMANY)); }   // MisusedWeekYear

    record Hash(int value) { @Override public int hashCode() { return value; } }

    public static void main(String[] args) {
        System.out.println("1 same order?   100: " + sameOrder(100, 100) + ", 128: " + sameOrder(128, 128));
        System.out.println("2 trimmed:      [" + clean(" a ") + "]");
        System.out.println("3 bucket:       " + bucket(new Hash(Integer.MIN_VALUE), 10));
        System.out.println("4 load:         " + load() + " (the exception is gone)");
        System.out.println("5 price:        " + price().toString().substring(0, 22) + "...");
        System.out.println("6 id 7 known?   " + known(Set.of(7L), 7));
        System.out.println("7 share:        " + share(1, 3) + " %");
        System.out.println("8 New Year eve: " + year(LocalDate.of(2025, 12, 31)));
    }
}`, out: `1 same order?   100: true, 128: false
2 trimmed:      [ a ]
3 bucket:       -8
4 load:         ok (the exception is gone)
5 price:        0.10000000000000000555...
6 id 7 known?   false
7 share:        0.0 %
8 New Year eve: 2026-12-31`, note: 'Eight methods that compile and are wrong. The comment names the rule of Error Prone or SpotBugs. Lines 1 and 8 work most of the time, which makes them so nasty.' },
  codes: [
    { title: 'JAVA', name: 'Gate.java', src: `import java.util.*;

public class Gate {
    record Finding(String rule, String file, int line, boolean newCode, boolean sure) { }
    record Result(List<String> reasons) { boolean passed() { return reasons.isEmpty(); } }

    static Result gate(List<Finding> findings, int newLines, int newCovered, int allowedOld) {
        List<String> reasons = new ArrayList<>();
        findings.stream().filter(f -> f.newCode() && f.sure()).forEach(f -> reasons.add(f.rule() + " in " + f.file() + ":" + f.line()));
        if (newLines >= 20 && newCovered * 100 < newLines * 80) reasons.add("coverage of new lines " + newCovered * 100 / newLines + " % < 80 %");
        long old = findings.stream().filter(f -> !f.newCode()).count();
        if (old > allowedOld) reasons.add("old findings rose from " + allowedOld + " to " + old);
        return new Result(reasons);
    }

    public static void main(String[] args) {
        var bug = new Finding("BoxedPrimitiveEquality", "Order.java", 41, true, true);
        var hint = new Finding("CognitiveComplexity", "Order.java", 60, true, false);
        var old1 = new Finding("EmptyCatch", "Legacy.java", 7, false, true);
        var old2 = new Finding("EmptyCatch", "Legacy.java", 99, false, true);

        System.out.println("PR 1 " + gate(List.of(bug, hint, old1, old2), 50, 30, 2).reasons());
        System.out.println("PR 2 " + gate(List.of(hint, old1, old2), 50, 45, 2).reasons() + " (a hint does not block, old ones neither)");
        System.out.println("PR 3 " + gate(List.of(old1, old2), 5, 0, 2).passed() + " (five lines: coverage says nothing)");

        // Ratchet: the permitted number follows downwards, never upwards.
        int allowed = 6000;
        for (int today : new int[]{5991, 5993, 5980}) {
            System.out.print("ratchet " + allowed + " -> today " + today + (today > allowed ? " BLOCKED" : " ok") + "; ");
            allowed = Math.min(allowed, today);
        }
        System.out.println("now " + allowed);
    }
}`, out: `PR 1 [BoxedPrimitiveEquality in Order.java:41, coverage of new lines 60 % < 80 %]
PR 2 [] (a hint does not block, old ones neither)
PR 3 true (five lines: coverage says nothing)
ratchet 6000 -> today 5991 ok; ratchet 5991 -> today 5993 BLOCKED; ratchet 5991 -> today 5980 ok; now 5980`, note: 'A quality gate as code: only certain findings on new lines block, coverage only from 20 new lines on, and old findings may only become fewer.' },
    { title: 'XML', name: 'pom.xml', src: `<plugin>
  <groupId>com.diffplug.spotless</groupId>
  <artifactId>spotless-maven-plugin</artifactId>
  <configuration>
    <ratchetFrom>origin/main</ratchetFrom>            <!-- only changed files -->
    <java><palantirJavaFormat/><removeUnusedImports/></java>
  </configuration>
  <executions><execution><goals><goal>check</goal></goals></execution></executions>
</plugin>
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-compiler-plugin</artifactId>
  <configuration>
    <fork>true</fork>
    <compilerArgs>
      <arg>-Xlint:removal</arg>
      <arg>-XDcompilePolicy=simple</arg>
      <arg>--should-stop=ifError=FLOW</arg>
      <arg>-Xplugin:ErrorProne -Xep:BoxedPrimitiveEquality:ERROR -Xep:NullAway:ERROR -XepOpt:NullAway:OnlyNullMarked=true</arg>
      <!-- plus the -J--add-exports lines from the Error Prone installation page -->
    </compilerArgs>
    <annotationProcessorPaths>
      <path><groupId>com.google.errorprone</groupId><artifactId>error_prone_core</artifactId><version>\${errorprone.version}</version></path>
      <path><groupId>com.uber.nullaway</groupId><artifactId>nullaway</artifactId><version>\${nullaway.version}</version></path>
    </annotationProcessorPaths>
  </configuration>
</plugin>`, note: 'Formatter with a ratchet and Error Prone in the compiler. Put this into a common parent POM. The required `--add-exports` options change with the version; take them from the documentation.' },
  ],
  quiz: [
    ['Which tool works on bytecode?', ['Checkstyle', 'SpotBugs', 'Spotless', 'google-java-format'], 1, 'It therefore needs a compiled project.'],
    ['An old project has 6,000 findings. Which gate makes sense?', ['No findings at all', 'None', 'Only new and changed code, plus a ratchet', 'At most 3,000 by Monday'], 2, 'It can be met from the first day.'],
    ['What does 90 % coverage prove?', ['That 90 % of the lines were executed', 'That 90 % of the errors were found', 'That the tests are good', 'Nothing can fail'], 0, 'Whether results were checked remains open.'],
  ],
  cheat: ['Formatter ends style debates (Spotless)', 'Error Prone: bugs at compile time; NullAway + JSpecify: null', 'SpotBugs reads bytecode, PMD and Checkstyle source', 'Block only on what is practically always right', 'Gate on new code; ratchet for old findings', 'Coverage shows gaps, not quality; PIT shows quality', 'Suppress at the place, with a reason', 'Releases are immutable; internal group ids never from outside'],
}),
'deployment-strategies': lesson({
  min: 25,
  learn: ['Compare rolling, blue-green, canary and shadow', 'Separate deployment from release', 'Evaluate a canary with numbers instead of feelings', 'Build a feature flag with a stable percentage', 'Change the database without breaking the way back', 'Decide quickly between back and forward'],
  met: ['Question', 'Strategy', 'Trap'],
  boxes: [['users', 'Users', 'user', '100 %'], ['lb', 'Router', 'route', 'weights'], ['v1', 'Version 1', 'server', 'proven'], ['v2', 'Version 2', 'sparkle', 'new'], ['db', 'Database', 'db', 'shared by both']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'TRAFFIC', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The new version is tested. Whom do you show it to first?',
      p: ['All tests are green, and yet nobody knows how the new version behaves with real customers, real data and real load. You can switch it on for everybody at once: then an error hits 100 % of the users, and the way back takes as long as the way there. Or you can take the risk in small portions.',
          'A **deployment strategy** answers three questions: how many users see an error, how quickly do you notice it, and how quickly can you go back? This lesson shows the usual strategies, their price, and the two things that decide in practice: **feature flags** and the **database**, which all versions share.'],
      c: ['key', 'Every strategy limits: how many, how long, how quickly back.'], on: ['v1'], bad: ['v2'], note: 'damage = users affected × minutes until noticed and undone', m: ['who sees it first?', 'few', 'everybody at once'] },
    { tag: 'CONCEPT', n: 'Recreate', h: 'Recreate and rolling: the simple ones',
      p: ['**Recreate** stops the old version and starts the new one. This means an interruption but never two versions at the same time. Right for internal tools, for consumers that do not tolerate a second version, and for licences that permit only one instance.',
          '**Rolling** replaces instance by instance and is the default in Kubernetes. No interruption, hardly any additional cost. The weakness: with 4 of 10 pods replaced, 40 % of the users are already on the new version, whether it is good or not. Readiness only notices pods that do not start, not wrong prices. And going back is another rolling update that takes minutes.'],
      table: [['', 'Recreate', 'Rolling'], ['interruption', 'yes', 'no'], ['two versions at once', 'no', 'yes'], ['additional machines', 'none', 'one pod'], ['way back', 'deploy again', 'rolling update back, minutes']],
      c: ['warn', 'Rolling checks “does it start?”, not “is it right?”.'], on: ['v1', 'v2', 'lb'], o: { mem: { l: 'ROLLING', c: ['v1 v1 v1 v1', 'v2 v1 v1 v1', 'v2 v2 v1 v1', 'v2 v2 v2 v2'], hl: [2] } }, note: 'strategy: RollingUpdate | Recreate', m: ['the default?', 'rolling', 'wrong prices, all green'], hub: [['rest', 'deployments'], ['docker', 'zero-downtime-docker']] },
    { tag: 'CONCEPT', n: 'Blue-green', h: 'Blue-green: two complete environments and one switch',
      p: ['**Blue** runs with all users, **green** is set up beside it with the new version, at full size. You test green with real addresses but without customers. Then the router switches: all users move at once. If something is wrong, you switch back, within seconds, since blue is still warm.',
          'The price is double capacity for the time of the change. And three details that are easily overlooked: running requests and sessions on blue must finish (draining); **scheduled jobs and consumers** of green begin to work as soon as they start, long before the switch; and both share the database. Switching back is only possible as long as green has not written anything blue cannot read.'],
      c: ['warn', 'Consumers in green process messages before the switch.'], on: ['v1', 'v2'], f: [['lb', 'v1', 'good', '100 % → 0'], ['lb', 'v2', 'good', '0 → 100 %']], o: { mem: { l: 'SWITCH', c: ['blue v1: 100 %', 'green v2: 0 %', '→ blue 0 / green 100'], hl: [2] } }, note: 'selector: { app: shop, slot: green }', m: ['how quickly back?', 'seconds', 'double capacity'] },
    { tag: 'CONCEPT', n: 'Canary', h: 'Canary: 5 % first, then look, then more',
      p: ['Miners took a canary with them that reacted to gas before people did. A **canary release** gives the new version 1 to 5 % of the traffic, compares its numbers with the old version, and increases step by step: 5, 25, 50, 100 %. An error only hits few users, and the decision is based on real traffic.',
          'Conditions: enough traffic (5 % of 10 requests per minute says nothing), metrics that are **separated by version**, and routing by weight through Gateway API, mesh or the load balancer. With a simple Service and 1 of 20 pods you get about 5 % too, but only roughly. Tools such as **Argo Rollouts** or **Flagger** do the steps and the evaluation automatically and go back by themselves.'],
      c: ['key', 'Small share, measured comparison, automatic way back.'], on: ['lb', 'v2'], f: [['lb', 'v1', 'good', '95 %'], ['lb', 'v2', 'good', '5 %']], o: { mem: { l: 'STEPS', c: ['5 %', '25 %', '50 %', '100 %'], hl: [0] } }, note: 'backendRefs: [ {name: shop-v1, weight: 95}, {name: shop-v2, weight: 5} ]', m: ['how many see it?', '5 %', 'too little traffic'] },
    { tag: 'THEORY', n: 'Evaluation', h: 'Is the canary worse, or was that chance?',
      p: ['Old version: 0.5 % errors in 20,000 requests. Canary: 6 errors in 1,000, so 0.6 %. Worse? Nobody can say; it lies within normal fluctuation. With 15 errors in 1,000 it is different. The code tab calculates it with a simple test for two shares: from a **z-value** above about 3 it stops, below that with enough requests it goes on, otherwise it waits.',
          'Compare with old pods of the **same time** (baseline), not with yesterday; best with some freshly started old pods, because new pods are slower at first (JIT, empty caches). Look at error rate and p99, and at one business number: orders per visitor. A version that shows an empty shopping basket has perfect technical values.'],
      c: ['warn', 'Technical metrics do not notice an empty basket. Add a business number.'], on: ['v1', 'v2'], o: { mem: { l: 'ERRORS', c: ['v1: 100 / 20,000', 'v2: 6 / 1,000 → chance', 'v2: 15 / 1,000 → stop'], hl: [2] } }, note: 'z = (p2 − p1) / √(p(1−p)(1/n1 + 1/n2))', m: ['worse or chance?', 'z > 3', '6 of 1,000'] },
    { tag: 'CONCEPT', n: 'Shadow', h: 'Shadow traffic: real requests, thrown-away answers',
      p: ['With **shadowing** (mirroring) the router sends a copy of each request to the new version. Users only ever get the answer of the old one. This way you see how the new one copes with real load, and you can compare answers: ideal for a rewritten calculation or a new search.',
          'The danger lies in the side effects: the shadow version also sends emails, books payments, writes into the database. So only for reading requests, or with replaced outgoing connections. And count the load on shared systems, since the database now gets every query twice. For libraries and algorithms there is the same thing on a small scale: calculate both, return the old one, and write differences to the log.'],
      c: ['warn', 'The shadow must not have side effects.'], on: ['v1'], bad: ['db'], dim: ['v2'], f: [['lb', 'v1', 'good', 'answer counts'], ['lb', 'v2', 'bad', 'copy']], note: 'old = v1(x); new = v2(x); if (!old.equals(new)) log(x, old, new); return old;', m: ['right with real data?', 'compare', 'double payments'] },
    { tag: 'SOLUTION', n: 'Flags', h: 'Feature flags: delivered is not switched on',
      p: ['A **feature flag** is a condition whose value comes from outside: `if (flags.isOn("new-checkout", user))`. The code is in production, but nobody sees it. Then the flag is switched on for your own team, for 5 % of customers, for Germany, for everyone. Switching off takes **seconds**, without build and deployment. This separates the technical act (deploy) from the business decision (release).',
          '**OpenFeature** is the common interface, behind it Unleash, Flagsmith, LaunchDarkly or a table of your own. Rules: decide once per request and pass the result on; define a safe default if the flag service does not answer; test both sides. And **clean up**: a flag at 100 % for four weeks is removed. In 2012 Knight Capital lost 440 million dollars in 45 minutes, partly because an old flag was reused.'],
      c: ['key', 'Deploy = code is there. Release = users see it.'], on: ['users', 'v2'], note: 'client.getBooleanValue("new-checkout", false, new MutableContext(userId))', m: ['quickly off?', 'seconds', 'dead flags'], v: 'OpenFeature' },
    { tag: 'THEORY', n: 'Percentage', h: '5 % means the same 5 % every time',
      p: ['`Math.random() < 0.05` would show a customer the new checkout now and the old one with the next click. Instead calculate a **bucket** from 0 to 99 from the user id: `hash(flag + ":" + userId) mod 100`. If it is below the percentage, the flag is on. The same customer always gets the same bucket, on every server, without storage. When you go from 5 to 20 %, the first 5 % stay in.',
          'The name of the flag belongs in the hash, otherwise it is always the **same** customers who get all new features first. Use a well-distributing hash such as SHA-256 or Murmur; `String.hashCode()` distributes badly for similar ids. The first code tab checks all three properties with 10,000 users.'],
      c: ['key', 'bucket = hash(flag + user) mod 100: stable, no storage, growing.'], on: ['users', 'lb'], o: { mem: { l: 'BUCKETS', c: ['ana → 37', 'ben → 3 (in at 5 %)', 'eva → 18 (in at 20 %)'], hl: [1] } }, note: 'on = floorMod(hash, 100) < percent', m: ['who is in?', 'stable bucket', 'Math.random()'] },
    { tag: 'PROBLEM', n: 'Database', h: 'All strategies share one database',
      p: ['Whether rolling, blue-green or canary: for a while old and new code work on the same tables. If the new version renames `name` to `full_name`, the old one breaks at once, and the way back is closed as well. The strategy of the application does not help here at all.',
          'So **expand and contract**, in several releases. 1: add `full_name`, optional. 2: the code writes both, reads the old. 3: fill in old rows in small portions. 4: the code reads the new one. 5: it no longer writes the old one. 6: remove `name`, weeks later. Between any two neighbouring steps you can go forward and **back**. The second code tab checks every pair of versions for compatibility.'],
      table: [['Release', 'Schema', 'Code'], ['1', '+ full_name (nullable)', 'as before'], ['2', '—', 'writes both, reads old'], ['3', 'fill in', '—'], ['4', '—', 'reads new, writes both'], ['5', '—', 'writes only new'], ['6', '− name', '—']],
      c: ['warn', 'RENAME COLUMN and a rolling update exclude each other.'], bad: ['db'], on: ['v1', 'v2'], f: [['v1', 'db', 'bad', 'name?'], ['v2', 'db', 'good', 'full_name']], note: 'expand → migrate → contract', m: ['way back open?', '6 small steps', 'RENAME'] },
    { tag: 'CONCEPT', n: 'Back or forward', h: 'Roll back or fix forward? Decide in advance',
      p: ['In an incident people like to say: “I know what it is, two minutes.” It becomes forty. The rule: **back first**, without discussion, if the numbers have become worse since the release and the way back is open. Forward only if going back is impossible (data already changed) or the repair is a switched-off flag.',
          'For the way back to be open: images of the last versions are available, the schema is compatible, messages of the new version can be read by the old one, and somebody has practised it. Record these three sentences for each release: how do I notice an error, how do I go back, from when on is that no longer possible? The last is the **point of no return**, for example the first write in a new format.'],
      c: ['key', 'Back first, understand later.'], on: ['v1'], bad: ['v2'], f: [['lb', 'v1', 'good', 'back']], note: 'signal? · way back? · point of no return?', m: ['repair now?', 'go back', '“two minutes”'] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'Which strategy for which service?',
      p: ['Do not choose the most demanding one but the simplest that suits the risk. For most services rolling plus feature flags is enough. Canary is worthwhile with a lot of traffic and high damage. Blue-green suits large monoliths with a slow start, or if everything has to switch at one moment.',
          'Mixed forms are normal: rolling for the technology, flags for functions, shadow for the new price calculation. The more automatic the evaluation, the more often you can deliver; and the more often you deliver, the smaller each change becomes, and the lower the risk. That is why teams with many releases per day do not have more incidents but fewer.'],
      table: [['Strategy', 'Affected by an error', 'Back in', 'Cost'], ['recreate', 'all', 'minutes', 'interruption'], ['rolling', 'growing share', 'minutes', 'little'], ['blue-green', 'all, briefly', 'seconds', 'double capacity'], ['canary', '1–5 %', 'seconds', 'metrics, routing'], ['flag', 'as many as you want', 'seconds', 'code, cleaning up'], ['shadow', 'nobody', '—', 'double load']],
      c: ['key', 'Rolling + flags for most; canary where an error is expensive.'], on: ['lb', 'v1', 'v2'], note: 'small changes, often = low risk', m: ['which one?', 'simplest that suits', 'fashion'] },
    { tag: 'CASE', n: 'Case', h: 'Case: 2 % fewer orders, all lights green',
      p: ['A shop releases a new checkout as canary with 10 %. Error rate and latency are perfect; after an hour the automation goes to 100 %. Two days later somebody in controlling notices: 2 % fewer orders. The new form did not accept postcodes with a leading zero, and the customers saw a friendly hint and left. For the server that was a normal 400.',
          'The way back took ten seconds, because the checkout was behind a flag. The two days before were expensive. Since then the canary evaluation has contained a business number (completed orders per started checkout, per version), rejected inputs as a metric, and a minimum duration that covers a whole day, because evening customers behave differently from morning customers.'],
      c: ['warn', 'A 400 may be your error too.'], bad: ['v2'], on: ['users'], o: { mem: { l: 'CANARY 10 %', c: ['errors 0.4 % ✓', 'p99 210 ms ✓', 'orders −2 % ?'], hl: [2] } }, note: 'orders_completed / checkout_started   by (version)', m: ['all green?', 'measure the business', 'only 5xx'] },
    { tag: 'RECAP', n: 'Plan', h: 'A release plan in six lines',
      p: ['Before each larger release fill in the table; after a while most lines are answered by the platform. If you cannot fill in the line “way back”, the release is not ready, no matter how green the tests are.',
          'In interviews the question “Blue-green or canary?” is only the entrance. Afterwards comes: “And the database?” Mention expand and contract without being asked, name the point of no return, and explain how you would evaluate a canary: compared with old pods of the same time, enough requests, and one business number. This distinguishes experience from vocabulary.'],
      table: [['Line', 'Example'], ['what changes?', 'new checkout'], ['who first?', 'team → 5 % → 50 % → all'], ['signal', 'errors, p99, orders per version'], ['way back', 'flag off (10 s), then undo'], ['point of no return', 'none until release 6'], ['cleaning up', 'remove flag by 1 March']],
      c: ['key', 'Few users, good signal, quick way back, compatible data.'], on: ['users', 'lb', 'v1', 'v2', 'db'], note: 'who? signal? back? data? cleaning up?', m: ['ready?', '6 lines', 'no way back'] },
  ],
  code: { title: 'JAVA', name: 'Canary.java', noviz: true, src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.stream.IntStream;

public class Canary {
    // The same user always gets the same bucket, on every server and without storage.
    static int bucket(String flag, String user) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest((flag + ":" + user).getBytes(StandardCharsets.UTF_8));
            return Math.floorMod(new java.math.BigInteger(d).intValue(), 100);
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
    static boolean on(String flag, String user, int percent) { return bucket(flag, user) < percent; }

    // Is the error rate of the canary really higher? Test for two shares.
    static String judge(int errors1, int n1, int errors2, int n2) {
        if (n2 < 500) return "wait, too few requests";
        double p1 = (double) errors1 / n1, p2 = (double) errors2 / n2, p = (double) (errors1 + errors2) / (n1 + n2);
        double z = (p2 - p1) / Math.sqrt(p * (1 - p) * (1.0 / n1 + 1.0 / n2));
        return String.format(Locale.ROOT, "z = %.1f -> %s", z, z > 3 ? "STOP, back to v1" : z > 1.5 ? "wait for more data" : "next step");
    }

    public static void main(String[] args) {
        List<String> users = IntStream.range(0, 10_000).mapToObj(i -> "user-" + i).toList();
        long five = users.stream().filter(u -> on("checkout", u, 5)).count(), twenty = users.stream().filter(u -> on("checkout", u, 20)).count();
        boolean stay = users.stream().filter(u -> on("checkout", u, 5)).allMatch(u -> on("checkout", u, 20));
        long both = users.stream().filter(u -> on("checkout", u, 5) && on("search", u, 5)).count();
        System.out.println("5 % of 10,000 is about 500: " + (Math.abs(five - 500) < 75) + ", 20 % about 2,000: " + (Math.abs(twenty - 2000) < 150));
        System.out.println("whoever was in at 5 % is in at 20 %: " + stay);
        System.out.println("in both flags at 5 % only a few (expected 25): " + (both > 5 && both < 50));

        System.out.println("v1: 100 errors in 20,000 requests");
        System.out.println("  canary   1 /   100: " + judge(100, 20_000, 1, 100));
        System.out.println("  canary   6 / 1,000: " + judge(100, 20_000, 6, 1_000));
        System.out.println("  canary  10 / 1,000: " + judge(100, 20_000, 10, 1_000));
        System.out.println("  canary  15 / 1,000: " + judge(100, 20_000, 15, 1_000));
    }
}`, out: `5 % of 10,000 is about 500: true, 20 % about 2,000: true
whoever was in at 5 % is in at 20 %: true
in both flags at 5 % only a few (expected 25): true
v1: 100 errors in 20,000 requests
  canary   1 /   100: wait, too few requests
  canary   6 / 1,000: z = 0.4 -> next step
  canary  10 / 1,000: z = 2.1 -> wait for more data
  canary  15 / 1,000: z = 4.2 -> STOP, back to v1`, note: 'A stable percentage by hash with its three properties, and a small statistical test that distinguishes a bad canary from chance.' },
  codes: [
    { title: 'JAVA', name: 'ExpandContract.java', src: `import java.util.*;

public class ExpandContract {
    record Code(String name, Set<String> reads, Set<String> writes) { }
    record Release(String title, Set<String> columns, Code code) { }

    // Code works with a schema if everything it touches exists.
    static boolean works(Code c, Set<String> columns) { return columns.containsAll(c.reads()) && columns.containsAll(c.writes()); }
    // Data written by one version must be found by the other one running at the same time.
    static boolean together(Code a, Code b) { return a.writes().containsAll(b.reads()) && b.writes().containsAll(a.reads()); }

    static void plan(String title, List<Release> releases) {
        System.out.println(title);
        for (int i = 1; i < releases.size(); i++) {
            Release before = releases.get(i - 1), now = releases.get(i);
            boolean ok = works(before.code(), now.columns()) && works(now.code(), now.columns()) && together(before.code(), now.code());
            System.out.println("  " + before.title() + " -> " + now.title() + ": " + (ok ? "both versions work, way back open" : "BREAKS " + before.code().name() + " or its data"));
        }
    }

    public static void main(String[] args) {
        Set<String> old = Set.of("name"), both = Set.of("name", "full_name"), neu = Set.of("full_name");
        Code v1 = new Code("v1", old, old), v2 = new Code("v2", old, both), v3 = new Code("v3", neu, both), v4 = new Code("v4", neu, neu);

        plan("rename in one step", List.of(new Release("today", old, v1), new Release("rename", neu, v4)));
        plan("expand and contract", List.of(new Release("today", old, v1), new Release("add column", both, v1), new Release("write both", both, v2),
                new Release("read new", both, v3), new Release("write new only", both, v4), new Release("drop name", neu, v4)));
        plan("one step skipped", List.of(new Release("add column", both, v1), new Release("read new", both, v3)));
    }
}`, out: `rename in one step
  today -> rename: BREAKS v1 or its data
expand and contract
  today -> add column: both versions work, way back open
  add column -> write both: both versions work, way back open
  write both -> read new: both versions work, way back open
  read new -> write new only: both versions work, way back open
  write new only -> drop name: both versions work, way back open
one step skipped
  add column -> read new: BREAKS v1 or its data`, note: 'Every release is checked against the one before: does the old code work with the new schema, and do both find each other’s data? (The backfill of old rows belongs before “read new”.)' },
    { title: 'YAML', name: 'rollout.yaml', src: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: shop }
spec:
  replicas: 10
  selector: { matchLabels: { app: shop } }
  strategy:
    canary:
      canaryService: shop-canary
      stableService: shop-stable
      trafficRouting:
        plugins:
          argoproj-labs/gatewayAPI: { httpRoute: shop, namespace: prod }
      steps:
        - setWeight: 5
        - pause: { duration: 30m }
        - analysis: { templates: [ { templateName: errors-and-orders } ] }   # Prometheus queries per version
        - setWeight: 50
        - pause: { duration: 1h }
  template:
    metadata: { labels: { app: shop } }
    spec: { containers: [ { name: shop, image: "reg.example.com/shop:git-3f9c1ab" } ] }`, note: 'Argo Rollouts takes the place of the Deployment: weights, pauses and an analysis that goes back by itself if a query fails. The AnalysisTemplate is defined separately.' },
  ],
  quiz: [
    ['Which strategy lets you go back within seconds but needs double capacity?', ['Rolling', 'Blue-green', 'Recreate', 'Canary'], 1, 'The old environment is still running, only the switch is changed.'],
    ['Why not `Math.random() < 0.05` for a flag?', ['It is too slow', 'The same user would see one version now and another later', 'It is not random enough', 'It needs a database'], 1, 'A hash of flag and user gives a stable bucket.'],
    ['A column is to be renamed during rolling updates. How?', ['RENAME at night', 'Expand and contract in several releases', 'Stop the canary', 'With a view only for v2'], 1, 'Old and new code must both work at every moment.'],
  ],
  cheat: ['Rolling = default; Recreate = interruption, never two versions', 'Blue-green: switch in seconds, double capacity, mind consumers', 'Canary: 1–5 %, compare with old pods of the same time', 'Shadow: no side effects', 'Flag: deploy ≠ release; off in seconds; remove it afterwards', 'bucket = hash(flag + user) mod 100', 'DB: expand → migrate → contract', 'Incident: back first; know the point of no return'],
}),
'terraform': lesson({
  min: 24,
  learn: ['Explain why infrastructure belongs in code', 'Read a plan and spot dangerous lines', 'Say what the state is and how to protect it', 'Write modules with sensible borders', 'Handle drift, renaming and import', 'Run Terraform in a pipeline'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['hcl', 'Code (.tf)', 'code', 'desired'], ['state', 'State', 'db', 'what Terraform knows'], ['plan', 'Plan', 'eye', 'the difference'], ['prov', 'Provider', 'gear', 'talks to the API'], ['cloud', 'Cloud', 'globe', 'real resources']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'PLAN', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who clicked this database together, and with which options?',
      p: ['The production database was created two years ago in the web console, by a colleague who has left. Now a test environment “exactly like production” is needed. Which version, which parameters, which network, which backups? Someone clicks through 40 pages and compares. Two differences are overlooked, and one of them will matter.',
          '**Infrastructure as Code** describes networks, databases and permissions in text files: versioned, reviewed, repeatable. **Terraform** is the most widely used tool for this. The idea is the one you know from Kubernetes: describe the desired state, and a program calculates the difference. The big difference: Terraform runs only when you call it, and it keeps its own memory, the **state**.'],
      c: ['key', 'If it is not in the code, nobody can rebuild it.'], on: ['hcl'], bad: ['cloud'], note: 'terraform init → plan → apply', m: ['how was it built?', 'read the code', 'clicked'] },
    { tag: 'CONCEPT', n: 'Language', h: 'Providers, resources, data sources',
      p: ['A **provider** is a plug-in that speaks the API of a cloud or a service (AWS, Azure, Kubernetes, GitHub, Datadog). A **resource** is something Terraform creates and manages: `resource "aws_db_instance" "shop" { … }`. A **data source** only reads something that exists. **Variables** come in, **outputs** go out. The language is called HCL.',
          'References connect everything: `subnet_id = aws_subnet.a.id`. From this Terraform recognises by itself that the subnet must come first; the order in the file does not matter. For several of the same kind take `for_each` with a map of names rather than `count` with numbers: if you remove the first entry with `count`, all others move up, and Terraform wants to rebuild them.'],
      table: [['Element', 'Meaning'], ['provider', 'plug-in for an API, version pinned'], ['resource', 'created and managed'], ['data', 'only read'], ['variable / output', 'input / result'], ['locals', 'named intermediate values']],
      c: ['tip', 'for_each with names instead of count with numbers.'], on: ['hcl', 'prov'], f: [['hcl', 'prov', 'good', 'resource']], note: 'resource "aws_s3_bucket" "invoices" { bucket = "example-invoices" }', m: ['what do I write?', 'resources + references', 'count'] },
    { tag: 'THEORY', n: 'Graph', h: 'References make a graph, and the graph makes the order',
      p: ['From the references a directed graph without cycles arises. Terraform processes it from the leaves: whatever has no open dependencies runs in parallel, ten at a time by default. When deleting, it goes in the opposite direction. A cycle is an error that `plan` reports.',
          'The code tab builds such a graph and derives the order. `depends_on` is only needed if a dependency is not visible in a value, for example a permission that must exist before a service starts. If you see it often, usually a reference is missing. The same principle, topological sorting, works in Maven modules, in Spring beans and in the pipeline of an earlier lesson.'],
      c: ['key', 'Dependencies arise from references, not from the order in the file.'], on: ['hcl', 'plan'], o: { mem: { l: 'WAVES', c: ['1: network', '2: subnet, security group', '3: database', '4: secret'], hl: [1] } }, note: 'network → subnet → database → secret with its address', m: ['what first?', 'the graph', 'depends_on everywhere'] },
    { tag: 'CONCEPT', n: 'State', h: 'The state: Terraform’s memory, and its weak point',
      p: ['The **state** is a JSON file: which resource in the code corresponds to which real id, with all attributes. Without it Terraform would not know that `aws_db_instance.shop` is the database `db-7XK2`, and would create a new one. `plan` compares three things: code, state, and the reality that the provider reads.',
          'It belongs in a shared **remote backend** (S3, Azure Storage, HCP Terraform), never in Git: two people would overwrite each other, and it contains **passwords in plain text**. The backend needs encryption, few readers, versioning and **locking**. With S3 since Terraform 1.11 `use_lockfile = true` is enough; the DynamoDB table used for this before is deprecated.'],
      c: ['warn', 'The state contains secrets. Whoever reads it reads your passwords.'], bad: ['state'], on: ['plan'], o: { mem: { l: 'STATE', c: ['aws_db_instance.shop → db-7XK2', 'password = "…" (plain)'], hl: [1] } }, note: 'backend "s3" { bucket = … key = "shop/prod.tfstate" use_lockfile = true }', m: ['what is known?', 'remote, locked, encrypted', 'state in Git'], v: 'Terraform 1.11: S3 lock file' },
    { tag: 'CONCEPT', n: 'Plan', h: 'Reading a plan: `+`, `~`, `-` and the dangerous `-/+`',
      p: ['`terraform plan` changes nothing and shows what would happen. `+` create, `~` change in place, `-` delete, `-/+` **replace**: delete and create anew, because an attribute cannot be changed afterwards. With a database this last one means: the data are gone. The line behind it says `# forces replacement`.',
          'So read the summary from the back: “Plan: 1 to add, 0 to change, **1 to destroy**”. Every “destroy” must be explained. `lifecycle { prevent_destroy = true }` makes a plan that deletes this resource fail, and the cloud’s own deletion protection is the second bolt. The code tab produces such a plan, including replacement and block.'],
      table: [['Sign', 'Meaning', 'Look closely?'], ['+', 'create', 'cost, public?'], ['~', 'change in place', 'restart?'], ['-', 'delete', 'always'], ['-/+', 'replace', 'always: data!']],
      c: ['warn', 'forces replacement on a database = data loss.'], on: ['plan'], bad: ['cloud'], note: 'Plan: 1 to add, 0 to change, 1 to destroy.', m: ['what will happen?', 'read from the back', '-/+ overlooked'] },
    { tag: 'CONCEPT', n: 'Apply', h: 'Apply exactly the plan you have read',
      p: ['`terraform plan -out=tf.plan` saves the plan, `terraform apply tf.plan` executes precisely this one. If something has changed in between, it is refused. Without the file, `apply` calculates a new plan, which can differ from the one your colleague approved an hour ago.',
          'If an error occurs in the middle, **nothing is rolled back**: what was created stays and is in the state. You repair the cause and call `apply` again; only the rest is done. There is no “undo” either: going back means applying the old code, which with a deleted database brings an empty one. So backups are not a matter for Terraform but for the resource.'],
      c: ['key', 'Not transactional: after an error repair and apply again.'], on: ['plan', 'prov', 'cloud'], f: [['plan', 'prov', 'good', 'apply'], ['prov', 'cloud', 'good', 'API']], note: 'plan -out=tf.plan   →   review   →   apply tf.plan', m: ['undo?', 'apply old code', 'no transaction'] },
    { tag: 'PROBLEM', n: 'Drift', h: 'Drift: somebody clicked during the night',
      p: ['During an incident someone enlarges the database in the console. The code still says `medium`. This is **drift**. The next `apply`, perhaps weeks later and for a completely different reason, makes it small again, in the middle of the day. Whoever does not read the plan notices it from the customers.',
          'Remedy: run `terraform plan -detailed-exitcode` every night; exit code 2 means a difference and gives a message. Then decide: take the change over into the code, or undo it. Values changed deliberately by others, such as the number of instances by an autoscaler, belong in `lifecycle { ignore_changes = [desired_count] }`. And in production people get read access only, then there is hardly any drift.'],
      c: ['warn', 'The next apply undoes the emergency repair.'], bad: ['cloud', 'state'], on: ['plan'], o: { mem: { l: 'DRIFT', c: ['code: medium', 'reality: large', 'apply → medium!'], hl: [2] } }, note: 'plan -detailed-exitcode: 0 same · 1 error · 2 difference', m: ['still the same?', 'plan every night', 'clicked repair'] },
    { tag: 'CONCEPT', n: 'Refactoring', h: 'Rename, import, let go: without destroying anything',
      p: ['If you rename `aws_db_instance.db` to `aws_db_instance.shop` in the code, Terraform sees: one is gone, one is new, so delete and create. A `moved { from = … to = … }` block tells it that this is the same. It is code, is reviewed, and works for everybody, unlike the older command `terraform state mv`.',
          'Existing things created by hand are taken over with an `import { to = … id = … }` block; `plan -generate-config-out=gen.tf` even writes a first draft of the code. The opposite, no longer managing but not deleting either, is `removed { from = … lifecycle { destroy = false } }`. After each of these steps the plan must say: “No changes” or only what you expect.'],
      table: [['Goal', 'Block'], ['rename, move into a module', 'moved'], ['take over existing', 'import'], ['no longer manage, keep', 'removed + destroy = false'], ['rebuild a broken one', 'apply -replace=…']],
      c: ['tip', 'After refactoring the plan must be empty.'], on: ['hcl', 'state'], note: 'moved { from = aws_db_instance.db  to = aws_db_instance.shop }', m: ['only a name?', 'moved', 'delete + create'], v: 'moved: 1.1 · import: 1.5' },
    { tag: 'CONCEPT', n: 'Modules', h: 'Modules: a function for infrastructure',
      p: ['A **module** is a folder with resources, variables and outputs, called like a function: `module "db" { source = "…", size = "medium" }`. A good one contains a decision by the company: “PostgreSQL as we operate it”, with encryption, backup, deletion protection and alerts, and offers only a few variables. A module that passes on every attribute of a single resource is superfluous.',
          'Give modules versions (`?ref=v2.3.0`), otherwise a change breaks all users at once. Separate the environments by **directories with their own state** (`env/test`, `env/prod`) that call the same module with other values. The built-in workspaces share code and backend, and with a wrong selection you meet production. Keep each state small: a team, an application, an environment. If something goes wrong, not everything is affected, and a plan takes seconds.'],
      c: ['key', 'One state per application and environment; common modules with versions.'], on: ['hcl', 'state'], note: 'env/prod/main.tf → module "db" { source = "git::…//postgres?ref=v2.3.0" }', m: ['how to divide?', 'small states', 'one for everything'] },
    { tag: 'CONCEPT', n: 'Secrets', h: 'Keep secrets out of code and state',
      p: ['`password = "…"` in the code is in Git for ever. A `sensitive` variable only hides the value in the **output**; in the state it remains readable. Newer versions help: **ephemeral** values (1.10) are never stored, and **write-only** arguments (1.11), for example `password_wo`, are sent to the provider without going into the state.',
          'It is even better if Terraform never knows the secret. Let the cloud create it: with AWS `manage_master_user_password = true` puts the password directly into Secrets Manager, and the application gets the right to read it. Terraform then only manages the reference and the permission. The same goes for its own login: OIDC from the pipeline instead of access keys.'],
      c: ['warn', 'sensitive = true hides on the screen, not in the state.'], bad: ['state'], on: ['cloud'], note: 'manage_master_user_password = true   ·   password_wo = …', m: ['where is the password?', 'in the store only', 'sensitive'], v: '1.10 ephemeral · 1.11 write-only' },
    { tag: 'CONCEPT', n: 'Pipeline', h: 'Terraform in the pipeline',
      p: ['Pull request: `fmt -check`, `validate`, a linter (tflint), a security check (Trivy or Checkov: open buckets, `0.0.0.0/0`), then `plan`, whose result appears as a comment. Reviewers read the **plan**, not only the code. After the merge: `apply` with the saved plan, for production after approval. Nobody applies from a laptop.',
          'The role for `plan` may only read, the one for `apply` may write, and both come through OIDC. Commit `.terraform.lock.hcl`: it fixes provider versions with checksums, like a lock file in npm. A tool for tests (`terraform test`) creates resources briefly and checks assertions; useful for modules, less so for whole environments.'],
      c: ['key', 'In the review you approve a plan, not a text.'], on: ['hcl', 'plan', 'prov'], note: 'PR: fmt · validate · scan · plan   —   main: apply tf.plan', m: ['who applies?', 'the pipeline', 'from the laptop'] },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'Terraform, OpenTofu, Pulumi, CDK?',
      p: ['HashiCorp put Terraform under the BUSL licence in 2023; it is free to use as long as you do not build a competing product. **OpenTofu** is the open continuation under the Linux Foundation, with almost the same language and some additions, such as encryption of the state. Both develop separately, so decide on one per company.',
          '**Pulumi** and the **AWS CDK** let you write infrastructure in a programming language, also in Java. That is tempting for loops, types and tests. But it also tempts you to build abstractions that nobody understands at night. Kubernetes objects are better handled by GitOps (next lesson); Terraform builds the ground underneath: network, cluster, databases, permissions.'],
      table: [['Tool', 'Language', 'Good for'], ['Terraform', 'HCL', 'many providers, most widespread'], ['OpenTofu', 'HCL', 'open licence, state encryption'], ['Pulumi', 'Java, TypeScript, Python …', 'developer teams, much logic'], ['AWS CDK', 'Java, TypeScript …', 'only AWS (via CloudFormation)'], ['Helm, GitOps', 'YAML', 'what runs inside the cluster']],
      c: ['key', 'Terraform builds the ground, GitOps what stands on it.'], on: ['hcl', 'cloud'], note: 'network, cluster, DB: Terraform   ·   apps: GitOps', m: ['which one?', 'one per company', 'mixing them'] },
    { tag: 'CASE', n: 'Case', h: 'Case: 1 to add, 1 to destroy',
      p: ['A developer wants to tidy up and changes the `identifier` of the database from `db1` to `shop-prod`. The plan has 180 lines, because a provider update changed many tags. The reviewer sees a lot of `~`, approves, and the pipeline applies. The line `-/+ aws_db_instance.shop # forces replacement` was on page four. The last backup is six hours old.',
          'The measures: `prevent_destroy` and deletion protection on everything that holds data. The pipeline counts deletions and demands a second approval if there is one, with the names of the resources at the very top of the comment. Provider updates are separate pull requests, so plans stay short. And renaming means `moved` for the name in the code; the real name of a database stays as it is, even if it is ugly.'],
      c: ['warn', 'A long plan hides the one line that matters.'], bad: ['cloud', 'plan'], o: { mem: { l: '180 LINES', c: ['~ tags', '~ tags', '~ tags', '-/+ aws_db_instance.shop', '~ tags'], hl: [3] } }, note: 'jq: .resource_changes[] | select(.change.actions | index("delete"))', m: ['who saw it?', 'the machine must', 'page four'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules in one table',
      p: ['As a Java developer you will usually not design whole networks, but you will read plans and adapt modules: a queue, a bucket, a permission. The most important skill is therefore to **read** a plan. Practise this on something harmless.',
          'In interviews three questions are usual: What is the state, and why is it critical? What is drift, and how do you deal with it? What happens if `apply` fails halfway? If you can also tell why the line “forces replacement” makes you nervous, you show practice.'],
      table: [['Rule', 'Because'], ['remote state with a lock', 'nobody overwrites anybody'], ['state is secret', 'passwords in plain text'], ['read “destroy” first', 'data'], ['prevent_destroy on data', 'second bolt'], ['small states', 'small damage'], ['plan every night', 'drift'], ['moved instead of renaming', 'otherwise delete + create'], ['pipeline applies', 'reviewed and traceable']],
      c: ['key', 'Code is what should be, state is what is known, plan is the difference.'], on: ['hcl', 'state', 'plan', 'prov', 'cloud'], note: 'code ↔ state ↔ reality', m: ['is it safe?', '8 rules', 'apply from a laptop'] },
  ],
  code: { title: 'JAVA', name: 'MiniTerraform.java', noviz: true, src: `import java.util.*;
import java.util.regex.*;

public class MiniTerraform {
    record Resource(String name, Map<String, String> attributes, boolean preventDestroy) { }
    static final Set<String> IMMUTABLE = Set.of("engine", "identifier");           // changing these forces replacement

    // References such as \${network.id} determine the order (topological sorting in waves).
    static List<List<String>> waves(List<Resource> code) {
        Map<String, Set<String>> needs = new TreeMap<>();
        for (Resource r : code) {
            Set<String> refs = new TreeSet<>();
            for (String v : r.attributes().values()) {
                Matcher m = Pattern.compile("\\\\$\\\\{(\\\\w+)\\\\.").matcher(v);
                while (m.find()) refs.add(m.group(1));
            }
            needs.put(r.name(), refs);
        }
        List<List<String>> out = new ArrayList<>();
        Set<String> done = new HashSet<>();
        while (done.size() < needs.size()) {
            List<String> wave = needs.keySet().stream().filter(n -> !done.contains(n) && done.containsAll(needs.get(n))).toList();
            if (wave.isEmpty()) throw new IllegalStateException("cycle");
            done.addAll(wave);
            out.add(wave);
        }
        return out;
    }

    static void plan(List<Resource> code, Map<String, Map<String, String>> state) {
        int add = 0, change = 0, destroy = 0;
        String error = null;
        for (Resource r : code) {
            Map<String, String> old = state.get(r.name());
            if (old == null) { System.out.println("  +   " + r.name()); add++; continue; }
            List<String> diff = r.attributes().keySet().stream().filter(k -> !r.attributes().get(k).equals(old.get(k))).sorted().toList();
            if (diff.isEmpty()) continue;
            boolean replace = diff.stream().anyMatch(IMMUTABLE::contains);
            System.out.println((replace ? "  -/+ " : "  ~   ") + r.name() + ": " + String.join(", ", diff.stream()
                    .map(k -> k + " " + old.get(k) + " -> " + r.attributes().get(k) + (IMMUTABLE.contains(k) ? "  # forces replacement" : "")).toList()));
            if (!replace) change++;
            else { add++; destroy++; if (r.preventDestroy()) error = r.name() + " has prevent_destroy"; }
        }
        Set<String> names = new HashSet<>(code.stream().map(Resource::name).toList());
        for (String n : new TreeSet<>(state.keySet())) if (!names.contains(n)) { System.out.println("  -   " + n); destroy++; }
        System.out.println(error != null ? "  Error: " + error : add + change + destroy == 0 ? "  No changes."
                : "  Plan: " + add + " to add, " + change + " to change, " + destroy + " to destroy.");
    }

    public static void main(String[] args) {
        var network = new Resource("network", Map.of("cidr", "10.0.0.0/16"), false);
        var subnet = new Resource("subnet", Map.of("net", "\${network.id}"), false);
        var firewall = new Resource("firewall", Map.of("net", "\${network.id}"), false);
        var db = new Resource("db", Map.of("identifier", "db1", "size", "medium", "subnet", "\${subnet.id}", "fw", "\${firewall.id}"), true);
        List<Resource> code = List.of(db, firewall, network, subnet);
        System.out.println("order: " + waves(code));

        System.out.println("first plan"); plan(code, Map.of());
        Map<String, Map<String, String>> state = new HashMap<>();
        code.forEach(r -> state.put(r.name(), new HashMap<>(r.attributes())));
        System.out.println("again"); plan(code, state);
        state.get("db").put("size", "large");
        System.out.println("somebody enlarged the database by hand (drift)"); plan(code, state);
        var renamed = new Resource("db", Map.of("identifier", "shop-prod", "size", "large", "subnet", "\${subnet.id}", "fw", "\${firewall.id}"), true);
        System.out.println("nicer identifier"); plan(List.of(renamed, firewall, network, subnet), state);
        System.out.println("firewall removed from the code"); plan(List.of(new Resource("db", state.get("db"), true), network, subnet), state);
    }
}`, out: `order: [[network], [firewall, subnet], [db]]
first plan
  +   db
  +   firewall
  +   network
  +   subnet
  Plan: 4 to add, 0 to change, 0 to destroy.
again
  No changes.
somebody enlarged the database by hand (drift)
  ~   db: size large -> medium
  Plan: 0 to add, 1 to change, 0 to destroy.
nicer identifier
  -/+ db: identifier db1 -> shop-prod  # forces replacement
  Error: db has prevent_destroy
firewall removed from the code
  -   firewall
  Plan: 0 to add, 0 to change, 1 to destroy.`, note: 'Order from references, a second plan without changes (idempotent), drift, a forced replacement stopped by prevent_destroy, and a deletion.' },
  codes: [
    { title: 'HCL', name: 'env/prod/main.tf', src: `terraform {
  required_version = ">= 1.11"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
  backend "s3" {
    bucket       = "example-terraform-state"
    key          = "shop/prod.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true                     # no DynamoDB table needed any more
  }
}

resource "aws_db_instance" "shop" {
  identifier                  = "shop-prod"
  engine                      = "postgres"
  engine_version              = "18"
  instance_class              = "db.m7g.large"
  allocated_storage           = 100
  storage_encrypted           = true
  username                    = "shop"
  manage_master_user_password = true        # AWS creates it in Secrets Manager; Terraform never sees it
  backup_retention_period     = 14
  deletion_protection         = true
  db_subnet_group_name        = data.aws_db_subnet_group.main.name

  lifecycle { prevent_destroy = true }
}

data "aws_db_subnet_group" "main" { name = "prod" }

moved {                                     # renamed in the code, not in the cloud
  from = aws_db_instance.db
  to   = aws_db_instance.shop
}

output "db_secret_arn" { value = aws_db_instance.shop.master_user_secret[0].secret_arn }`, note: 'A production database: remote state with a lock, no password in code or state, two bolts against deletion. Not executed here; check instance class and versions for your region.' },
    { title: 'SHELL', name: 'commands.sh', src: `terraform fmt -check -recursive
terraform init                              # downloads providers according to .terraform.lock.hcl
terraform validate
terraform plan -out=tf.plan
terraform show -json tf.plan | jq -r '.resource_changes[] | select(.change.actions | index("delete")) | .address'
terraform apply tf.plan                     # exactly the plan that was read

terraform plan -detailed-exitcode           # at night: exit code 2 = drift or open change
terraform state list
terraform plan -generate-config-out=gen.tf  # together with an import block`, note: 'The third block from the top lists everything that would be deleted or replaced. This line belongs in every pipeline.' },
  ],
  quiz: [
    ['What does `-/+` in a plan mean?', ['Change in place', 'Delete and create anew', 'Nothing', 'Only read'], 1, 'For anything with data this is an alarm signal.'],
    ['Why does the state not belong in Git?', ['It is binary', 'It is too small', 'It contains secrets, and there is no lock', 'Terraform forbids it'], 2, 'A remote backend with encryption and locking is the right place.'],
    ['`apply` fails halfway. What applies?', ['What was created stays; repair and apply again', 'Everything is rolled back', 'The state is deleted', 'Start from scratch'], 0, 'Terraform is not transactional.'],
  ],
  cheat: ['Code = desired, state = known, plan = difference', '+ create · ~ change · - delete · -/+ replace (data!)', 'Remote state: encrypted, locked (use_lockfile), few readers', 'sensitive hides only the output; use *_wo or managed passwords', 'moved, import, removed instead of delete + create', 'for_each with names, not count', 'prevent_destroy + deletion_protection on data', 'plan every night (-detailed-exitcode 2 = drift)'],
}),
'gitops': lesson({
  min: 23,
  learn: ['Explain the four principles of GitOps', 'Compare push and pull deployment', 'Set up an Argo CD application with sync, prune and self-heal', 'Order migrations and rollouts with waves', 'Promote through environments by commit', 'Go back, also in an emergency'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['ci', 'CI pipeline', 'gear', 'builds the image'], ['git', 'Config repository', 'doc', 'desired state'], ['agent', 'Argo CD / Flux', 'eye', 'compares, corrects'], ['k8s', 'Cluster', 'server', 'actual state'], ['dev', 'You', 'user', 'pull request']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'SYNC', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is running in production right now?',
      p: ['The pipeline of service A applies with `kubectl`, that of B with Helm, C was corrected by hand last week. If somebody asks what exactly is running, you have to look at the cluster; and if the cluster is lost, nobody can rebuild it with certainty. In addition, fourteen pipelines have administrator rights for production.',
          '**GitOps** answers the question with one sentence: production is what is in the repository. A program inside the cluster reads Git and makes the cluster the same, continuously. A deployment is a commit, a rollback is a revert, and the history is the audit log. The idea is the control loop of Kubernetes, extended by one stage outwards.'],
      c: ['key', 'What is in Git is running. Anything else is an error that repairs itself.'], on: ['git', 'agent'], bad: ['k8s'], note: 'deploy = git commit   ·   rollback = git revert', m: ['what is running?', 'look into Git', 'ask the cluster'] },
    { tag: 'THEORY', n: 'Principles', h: 'Four principles',
      p: ['The OpenGitOps project states them like this. **Declarative**: the desired state is described, not the way there. **Versioned and immutable**: it is stored so that every version is preserved, normally in Git. **Pulled automatically**: an agent fetches it by itself. **Continuously reconciled**: the agent compares permanently and corrects.',
          'The last two distinguish GitOps from “we have our YAML in Git and the pipeline applies it”. There, the comparison happens once, at the time of deployment. If somebody changes something by hand afterwards, nobody notices. With GitOps a difference is visible after a few minutes, and undone if you like.'],
      table: [['Principle', 'Counterexample'], ['declarative', 'a script with 40 kubectl commands'], ['versioned', 'values in the pipeline’s settings'], ['pulled', 'pipeline with admin rights'], ['reconciled', 'compared only at deployment']],
      c: ['key', 'YAML in Git is not GitOps yet. The loop makes the difference.'], on: ['git', 'agent', 'k8s'], note: 'declarative · versioned · pulled · reconciled', m: ['is it GitOps?', '4 principles', 'apply in the pipeline'] },
    { tag: 'CONCEPT', n: 'Push or pull', h: 'Push or pull: who has the key?',
      p: ['With **push** the pipeline has access to the cluster. Whoever takes over the pipeline takes over production, and the cluster’s API must be reachable from outside. With **pull** the agent is inside the cluster and only needs **read** access to the repository. No key leaves the cluster, and nothing must be opened to the outside.',
          'The pipeline’s work ends with the image in the registry and a commit in the configuration repository. That is a clean border: CI answers “is this version good?”, GitOps answers “which version runs where?”. The disadvantage: the pipeline no longer knows whether the rollout worked; this message must come from the agent, as a notification or a commit status.'],
      c: ['key', 'Pull: the cluster fetches; no key outside.'], on: ['agent', 'git'], f: [['ci', 'git', 'good', 'new tag'], ['agent', 'git', 'good', 'reads'], ['agent', 'k8s', 'good', 'applies']], o: { mem: { l: 'KEYS OUTSIDE', c: ['push: 14 pipelines × admin', 'pull: 0'], hl: [1] } }, note: 'CI: image → registry, tag → Git   ·   agent: Git → cluster', m: ['who has access?', 'only the agent', '14 pipelines'] },
    { tag: 'CONCEPT', n: 'Argo CD', h: 'Argo CD: an application is a pair of source and target',
      p: ['An **Application** says: take this path in this repository at this revision and bring it into this namespace of this cluster. Argo CD renders Helm or Kustomize, compares with the cluster, and shows two states: **Synced** or OutOfSync (is it the same?) and **Healthy**, Progressing or Degraded (does it work?). The web interface shows the tree down to each pod; for many teams this is the reason to choose it.',
          'It asks Git every few minutes, or immediately by webhook. Many applications come from an **ApplicationSet**, which generates one for each directory, cluster or pull request; so a preview environment per pull request takes ten lines. **AppProjects** limit which team may deliver from which repository into which namespace.'],
      table: [['State', 'Meaning'], ['Synced', 'cluster = Git'], ['OutOfSync', 'difference'], ['Healthy', 'rollout finished, pods ready'], ['Degraded', 'for example CrashLoopBackOff'], ['Synced + Degraded', 'Git itself contains the error']],
      c: ['warn', 'Synced does not mean healthy: a broken image can be perfectly in sync.'], on: ['agent'], o: { mem: { l: 'APPLICATION', c: ['source: repo, path, revision', 'target: cluster, namespace', 'Synced / Healthy'], hl: [2] } }, note: 'argocd app get shop   ·   argocd app diff shop', m: ['same? works?', 'two states', 'only Synced'], v: 'Argo CD 3' },
    { tag: 'CONCEPT', n: 'Flux', h: 'Flux: the same without an interface',
      p: ['**Flux** consists of small controllers, each with its own objects: `GitRepository` or `OCIRepository` (source), `Kustomization` (what is applied, with `dependsOn` and health checks), `HelmRelease` (a real Helm release). It is operated with kubectl and Git, uses the RBAC of the cluster, and has an automatic update of image tags as a component. A user interface is available separately.',
          'Which one? Argo CD if many developers want to see and understand deployments. Flux if the platform team works with YAML, manages many clusters, and wants few moving parts. Both are graduated projects of the CNCF, both can be operated for years. Do not run both on the same objects: they would take turns overwriting each other.'],
      table: [['', 'Argo CD', 'Flux'], ['interface', 'web, very good', 'kubectl, optional web'], ['unit', 'Application', 'Kustomization, HelmRelease'], ['rights', 'own model (projects)', 'RBAC of the cluster'], ['Helm', 'renders templates', 'real releases']],
      c: ['tip', 'Many viewers: Argo CD. Few operators, many clusters: Flux.'], on: ['agent'], note: 'flux get kustomizations   ·   flux reconcile kustomization shop', m: ['which one?', 'who looks at it?', 'both at once'], v: 'Flux 2' },
    { tag: 'CONCEPT', n: 'Self-heal, prune', h: 'Three switches: automatic, self-heal, prune',
      p: ['**Automated sync**: a new commit is applied without a click. **Self-heal**: a change by hand in the cluster is undone within seconds. **Prune**: objects that have disappeared from Git are deleted. All three are off by default in Argo CD. The code tab plays them through individually, and you see what remains without each of them.',
          'Switch on self-heal as soon as people know about it; otherwise somebody will scale up during an incident and wonder why the pods disappear. With prune take care: a wrongly moved directory deletes everything in it. So `Prune=false` (or `Delete=false`) on namespaces, volumes and databases, and `PruneLast`, so that new things are there before old ones go.'],
      c: ['warn', 'Prune + wrong path = everything deleted. Protect data with Prune=false.'], on: ['agent', 'k8s'], o: { mem: { l: 'BY HAND: 5 REPLICAS', c: ['Git: 3', 'cluster: 5', 'self-heal → 3'], hl: [2] } }, note: 'syncPolicy: { automated: { prune: true, selfHeal: true } }', m: ['changed by hand?', 'self-heal', 'prune without protection'] },
    { tag: 'CONCEPT', n: 'Repositories', h: 'Two repositories: code here, configuration there',
      p: ['Keep the configuration in a repository **of its own**, separate from the source code. Reasons: a change to the number of pods should not build an image; the pipeline’s commit “new tag” must not trigger the pipeline again; and other people may be allowed to approve. Inside, one directory per environment, **no branch** per environment: branches drift apart, and nobody can compare them.',
          'With directories you see the difference between test and production with `diff`. Common things are in a base (Kustomize) or a common chart, and the environments contain only differences. For several teams, one repository per team and one for the platform, with `CODEOWNERS` for the production directories. And tags are concrete: `git-3f9c1ab` or a digest, never `latest`, since otherwise Git no longer says what is running.'],
      c: ['key', 'Directories per environment, not branches.'], on: ['git'], o: { mem: { l: 'shop-config', c: ['base/', 'env/test/', 'env/prod/'], hl: [2] } }, note: 'diff -r env/test env/prod', m: ['where is what?', 'own repository, directories', 'branch prod'] },
    { tag: 'CONCEPT', n: 'Promotion', h: 'Promotion: a commit carries the version on',
      p: ['The pipeline builds `git-3f9c1ab` and writes the tag into `env/test` by itself. The agent rolls it out, tests run. For production somebody, or a bot, opens a pull request that enters the same tag in `env/prod`. Review, merge, finished: two eyes, a history, and a clear “who and when”.',
          'Tools such as **Kargo**, Argo CD Image Updater or the image automation in Flux take over the copying of tags, including conditions (“only after 24 hours in test without an alert”). The second code tab contains such a promotion with rules. What does not belong here is building: production always gets the **same** digest that was tested.'],
      c: ['key', 'Promotion = the same tag, one directory further.'], on: ['ci', 'git', 'dev'], f: [['ci', 'git', 'good', 'env/test'], ['dev', 'git', 'good', 'PR env/prod']], note: 'env/test: git-3f9c1ab   →   PR   →   env/prod: git-3f9c1ab', m: ['how to production?', 'pull request', 'new build'] },
    { tag: 'CONCEPT', n: 'Order', h: 'Hooks and waves: first the migration, then the pods',
      p: ['Normally everything is applied together. If the database must be migrated before, there are **sync waves**: `argocd.argoproj.io/sync-wave: "-1"`. Lower numbers come first, and the next wave waits until everything in the current one is healthy. A Job as a **PreSync hook** runs before each sync; if it fails, the rollout does not begin, and the old version goes on working.',
          'Flux does this with `dependsOn` between Kustomizations. Use order sparingly: services should be able to wait for each other and retry, otherwise the whole cluster depends on a chain that breaks after a restart, when no one keeps to the order. For databases before the application, and definitions (CRDs) before the objects that use them, it is right.'],
      table: [['Wave', 'What'], ['−2', 'namespace, CRDs'], ['−1', 'secrets, migration (Job)'], ['0', 'Deployment, Service'], ['1', 'route, smoke test (PostSync)']],
      c: ['tip', 'Migration as a PreSync hook: fails = nothing changes.'], on: ['agent', 'k8s'], o: { mem: { l: 'WAVES', c: ['−1 migration ✓', '0 pods', '1 smoke test'], hl: [0] } }, note: 'argocd.argoproj.io/hook: PreSync', m: ['what first?', 'waves', 'order everywhere'] },
    { tag: 'PROBLEM', n: 'Secrets', h: 'Everything in Git, but the passwords?',
      p: ['Secrets must not be in the repository, not even in base64. Three ways fit GitOps. **External Secrets**: Git contains a reference, the operator fetches the value from the store. This is the best choice if you have a store, since changing a password does not need a commit. **SOPS**: values are encrypted in Git with a key from KMS; Flux can decrypt by itself. **Sealed Secrets**: encrypted for precisely one cluster; simple, but if the key is lost, all of them must be created again.',
          'Consider two more things. The repository now describes your complete production, so read access is sensitive as well. And whoever may merge into `env/prod` may do **everything** in the cluster: branch protection, mandatory reviews and signed commits are now the lock on your front door.'],
      c: ['warn', 'Merge rights in the production directory = rights in production.'], bad: ['git'], on: ['agent'], note: 'ExternalSecret → store   ·   SOPS   ·   SealedSecret', m: ['where is the password?', 'reference in Git', 'base64'] },
    { tag: 'CONCEPT', n: 'Back', h: 'Rollback and emergency',
      p: ['The way back is `git revert`, a pull request with a quick approval, and after a minute the old version runs. `kubectl rollout undo` or `helm rollback` do not hold: the agent restores the state of Git. That surprises exactly once, usually at night. So everyone on call must know the way and have the right to merge.',
          'If Git itself is not reachable, or it has to go faster: pause the automatic sync of this **one** application (`argocd app set shop --sync-policy none`, `flux suspend kustomization shop`), act by hand, and enter the change in Git afterwards. Alert if a pause lasts longer than a day. And remember that the cluster continues to run when Git is down; only changes are not possible.'],
      c: ['key', 'Back = git revert. In an emergency: pause, act, enter it later.'], on: ['git', 'dev'], bad: ['k8s'], f: [['dev', 'git', 'good', 'revert']], note: 'git revert 91ab3c → merge → sync   (≈ 1–2 min)', m: ['way back?', 'revert', 'rollout undo'] },
    { tag: 'CASE', n: 'Case', h: 'Case: a cluster rebuilt in 50 minutes',
      p: ['A failed upgrade destroys the control plane of a cluster. Two years before, it would have been the end of the week. This time: Terraform creates an empty cluster (22 minutes), installs Argo CD and points it to the repository. This applies namespaces, operators, secrets by reference, then all 14 services in waves. After 50 minutes the DNS entry is switched.',
          'Not everything went smoothly. Two services were missing, because they had been created by hand at some point and never entered in Git. Sealed Secrets could not be decrypted, as the key had been in the old cluster; the backup of it saved the day. Since then the rebuild has been practised every six months in a second account, and a report shows all objects in the cluster that belong to no application.'],
      c: ['key', 'You only know that everything is in Git once you have rebuilt from it.'], on: ['git', 'agent', 'k8s'], o: { mem: { l: '50 MINUTES', c: ['cluster 22', 'operators 8', '14 services 15', 'DNS 5'], hl: [2] } }, note: 'databases are outside the cluster: that is why it was possible', m: ['rebuildable?', 'practise it', 'two were missing'] },
    { tag: 'RECAP', n: 'Overview', h: 'The module as one path',
      p: ['Now the parts fit together: the pipeline checks and builds once, quality gates decide about merging, the image goes into the registry, a commit carries the version through the environments, the agent applies it, the strategy limits the risk, and Terraform has built the ground underneath.',
          'For an interview: explain push against pull, name self-heal and prune with their dangers, and say how you go back. The popular trap question is: “Can’t the pipeline simply run `kubectl apply`?” Yes, for one cluster and one team this is enough. GitOps is worthwhile with several clusters, several teams, a duty to document, or the wish to be able to rebuild everything.'],
      table: [['Question', 'Answer'], ['deploy', 'commit with the new tag'], ['rollback', 'git revert'], ['who changed it?', 'git log'], ['changed by hand?', 'OutOfSync, self-heal'], ['object deleted in Git', 'prune, data protected'], ['migration first', 'PreSync, wave −1'], ['cluster lost', 'Terraform + repository']],
      c: ['key', 'Git is the only door to production. So guard this door.'], on: ['ci', 'git', 'agent', 'k8s', 'dev'], note: 'build once → commit → pull → reconcile', m: ['do we need it?', 'many clusters, teams', 'one service'] },
  ],
  code: { title: 'JAVA', name: 'GitOpsAgent.java', noviz: true, src: `import java.util.*;

public class GitOpsAgent {
    record Policy(boolean prune, boolean selfHeal, Set<String> keep) { }
    static class Agent {
        final Map<String, String> cluster = new TreeMap<>();
        Map<String, String> applied = Map.of();                  // what was last brought in from Git
        final Policy policy;
        Agent(Policy p) { policy = p; }

        // One round: compare Git and cluster and correct according to the policy.
        List<String> sync(Map<String, String> git) {
            List<String> log = new ArrayList<>();
            boolean newCommit = !git.equals(applied);
            for (var e : new TreeMap<>(git).entrySet()) {
                String is = cluster.get(e.getKey());
                if (e.getValue().equals(is)) continue;
                if (newCommit || policy.selfHeal()) { cluster.put(e.getKey(), e.getValue()); log.add("apply " + e.getKey() + " (" + is + " -> " + e.getValue() + ")"); }
                else log.add("OutOfSync " + e.getKey());
            }
            for (String name : applied.keySet().stream().sorted().toList()) {      // only things it created itself
                if (git.containsKey(name) || !cluster.containsKey(name)) continue;
                if (policy.prune() && !policy.keep().contains(name)) { cluster.remove(name); log.add("prune " + name); }
                else log.add("orphan " + name + (policy.keep().contains(name) ? " (protected)" : ""));
            }
            if (newCommit) applied = Map.copyOf(git);
            return log.isEmpty() ? List.of("Synced") : log;
        }
    }

    static void play(String title, Policy policy) {
        System.out.println(title);
        Agent a = new Agent(policy);
        Map<String, String> git = new HashMap<>(Map.of("shop", "v1 x3", "report", "v7 x1", "orders-disk", "100Gi"));
        System.out.println("  first sync:      " + a.sync(git));
        a.cluster.put("shop", "v1 x5");
        System.out.println("  scaled by hand:  " + a.sync(git));
        git.put("shop", "v2 x3");
        System.out.println("  commit v2:       " + a.sync(git));
        git.remove("report"); git.remove("orders-disk");
        System.out.println("  two removed:     " + a.sync(git));
        git.put("shop", "v1 x3");
        System.out.println("  git revert:      " + a.sync(git));
        System.out.println("  = " + a.cluster);
    }

    public static void main(String[] args) {
        play("automatic only", new Policy(false, false, Set.of()));
        play("prune + self-heal, disk protected", new Policy(true, true, Set.of("orders-disk")));
    }
}`, out: `automatic only
  first sync:      [apply orders-disk (null -> 100Gi), apply report (null -> v7 x1), apply shop (null -> v1 x3)]
  scaled by hand:  [OutOfSync shop]
  commit v2:       [apply shop (v1 x5 -> v2 x3)]
  two removed:     [orphan orders-disk, orphan report]
  git revert:      [apply shop (v2 x3 -> v1 x3)]
  = {orders-disk=100Gi, report=v7 x1, shop=v1 x3}
prune + self-heal, disk protected
  first sync:      [apply orders-disk (null -> 100Gi), apply report (null -> v7 x1), apply shop (null -> v1 x3)]
  scaled by hand:  [apply shop (v1 x5 -> v1 x3)]
  commit v2:       [apply shop (v1 x3 -> v2 x3)]
  two removed:     [orphan orders-disk (protected), prune report]
  git revert:      [apply shop (v2 x3 -> v1 x3)]
  = {orders-disk=100Gi, shop=v1 x3}`, note: 'An agent in forty lines. Without self-heal a manual change stays visible as OutOfSync, without prune deleted objects are left behind; the disk is protected in the second case.' },
  codes: [
    { title: 'JAVA', name: 'Promotion.java', src: `import java.util.*;

public class Promotion {
    record Env(String name, String tag, int hours, boolean healthy) { }

    // The version of 'from' may go to 'to' if it has proved itself there; it is the same tag, nothing is built.
    static String promote(Env from, Env to, int minHours) {
        if (!from.tag().matches("git-[0-9a-f]{7}")) return "refused: " + from.tag() + " is not a fixed version";
        if (from.tag().equals(to.tag())) return "nothing to do";
        if (!from.healthy()) return "refused: " + from.name() + " is not healthy";
        if (from.hours() < minHours) return "wait " + (minHours - from.hours()) + " h";
        return "pull request: env/" + to.name() + " " + to.tag() + " -> " + from.tag();
    }

    // Waves: smallest number first; the next one only if everything is healthy.
    static List<String> waves(Map<String, Integer> objects, Set<String> broken) {
        List<String> log = new ArrayList<>();
        for (var wave : new TreeMap<>(group(objects)).entrySet()) {
            log.add(wave.getKey() + ":" + wave.getValue());
            if (wave.getValue().stream().anyMatch(broken::contains)) { log.add("stopped, old version keeps running"); break; }
        }
        return log;
    }
    static Map<Integer, Set<String>> group(Map<String, Integer> objects) {
        Map<Integer, Set<String>> g = new HashMap<>();
        objects.forEach((n, w) -> g.computeIfAbsent(w, k -> new TreeSet<>()).add(n));
        return g;
    }

    public static void main(String[] args) {
        Env prod = new Env("prod", "git-91ab3c0", 200, true);
        System.out.println(promote(new Env("test", "git-3f9c1ab", 30, true), prod, 24));
        System.out.println(promote(new Env("test", "git-3f9c1ab", 5, true), prod, 24));
        System.out.println(promote(new Env("test", "git-3f9c1ab", 30, false), prod, 24));
        System.out.println(promote(new Env("test", "latest", 30, true), prod, 24));

        Map<String, Integer> objects = Map.of("crd", -2, "migration", -1, "secret", -1, "shop", 0, "service", 0, "smoke-test", 1);
        System.out.println(waves(objects, Set.of()));
        System.out.println(waves(objects, Set.of("migration")));
    }
}`, out: `pull request: env/prod git-91ab3c0 -> git-3f9c1ab
wait 19 h
refused: test is not healthy
refused: latest is not a fixed version
[-2:[crd], -1:[migration, secret], 0:[service, shop], 1:[smoke-test]]
[-2:[crd], -1:[migration, secret], stopped, old version keeps running]`, note: 'Rules for promotion between environments, and sync waves: if the migration fails, the new version never starts.' },
    { title: 'YAML', name: 'application.yaml', src: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop-prod
  namespace: argocd
spec:
  project: shop-team                       # limits repository, cluster and namespaces
  source:
    repoURL: https://git.example.com/shop/shop-config.git
    path: env/prod
    targetRevision: main
  destination: { server: https://kubernetes.default.svc, namespace: prod }
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions: [ PruneLast=true, ServerSideApply=true ]
  ignoreDifferences:                       # the HPA is in charge of this field
    - { group: apps, kind: Deployment, jsonPointers: [ /spec/replicas ] }
---
apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
  annotations:
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers: [ { name: flyway, image: "reg.example.com/shop-migrations:git-3f9c1ab" } ]`, note: 'One application per environment. The migration runs before each sync; if it fails, the deployment is not touched. With an HPA the field `replicas` is best left out of Git altogether.' },
  ],
  quiz: [
    ['What distinguishes GitOps from “the pipeline applies YAML from Git”?', ['The file format', 'An agent in the cluster compares and corrects continuously', 'The cloud', 'There is no pipeline'], 1, 'The reconciliation does not end after the deployment.'],
    ['With self-heal active you run `kubectl scale --replicas=10`. What happens?', ['10 pods remain', 'An error', 'Soon the number from Git applies again', 'Git is changed'], 2, 'The agent treats it as a deviation.'],
    ['How do you roll back?', ['git revert', 'kubectl rollout undo', 'helm rollback', 'Restart Argo CD'], 0, 'Everything else would be overwritten by the agent.'],
  ],
  cheat: ['declarative · versioned · pulled · continuously reconciled', 'CI ends with image + commit; the agent delivers', 'Synced = same as Git; Healthy = it works', 'prune deletes, selfHeal undoes manual changes', 'Prune=false on volumes, databases, namespaces', 'Directories per environment, not branches', 'Promotion = same tag, next directory, pull request', 'Back = git revert; emergency = pause, act, enter later'],
}),
};
