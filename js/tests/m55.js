export default {
'ci-pipelines': [
  ['m', 'What is the core of continuous integration?', ['A Jenkins server', 'Everybody merges small changes at least daily, and each is built and tested', 'Deploying at night', 'Long branches with many tests'], 1, 'The tool only supports the habit.'],
  ['m', 'What distinguishes continuous deployment from continuous delivery?', ['The last step to production is automatic', 'It has no tests', 'It needs Kubernetes', 'It is slower'], 0, 'With delivery a person decides on the moment.'],
  ['m', 'Which stage belongs at the beginning?', ['End-to-end tests', 'Load tests', 'Compile and unit tests', 'Deployment'], 2, 'They are quick and find most errors.'],
  ['m', 'Which Maven goal also runs the integration tests of Failsafe?', ['`compile`', '`test`', '`package`', '`verify`'], 3, 'integration-test and verify come after package.'],
  ['m', 'Why do files from job A not exist in job B in GitHub Actions?', ['They are encrypted', 'Every job runs on a fresh machine', 'Because of missing rights', 'B starts too early'], 1, 'They are passed on as an artifact.'],
  ['m', 'What must be true of every cache?', ['With an empty cache the result is the same, only slower', 'It must always be there', 'It contains test results', 'It is never deleted'], 0, 'Otherwise it is an artifact in disguise.'],
  ['m', 'What is a good cache key for the Maven repository?', ['The date', 'A fixed name', 'Operating system plus hash of all POMs', 'The branch name only'], 2, 'New dependencies thus give a new key.'],
  ['m', 'Why should `target/` not be cached between runs?', ['It is too small', 'Maven forbids it', 'It contains secrets', 'Old classes can hide errors'], 3, 'A deleted class would still be there, for example.'],
  ['m', 'What determines the duration of a pipeline with parallel jobs?', ['The sum of all jobs', 'The longest chain of dependencies', 'The number of jobs', 'The shortest job'], 1, 'This critical path is the only place where shortening helps.'],
  ['m', 'What does `if: always()` do for the upload of test reports?', ['It also runs after failed steps', 'It repeats the upload', 'It ignores errors in tests', 'It uploads daily'], 0, 'By default later steps are skipped after a failure.'],
  ['m', 'What is a flaky test?', ['A slow test', 'A test without an assertion', 'A test that is sometimes red and sometimes green without a change', 'A skipped test'], 2, 'It destroys trust in red.'],
  ['m', 'What happened in the attack on `tj-actions/changed-files`?', ['GitHub was down', 'Maven Central was hacked', 'Passwords were guessed', 'Version tags were moved to malicious code'], 3, 'A pinned commit SHA would have protected.'],
  ['m', 'What does OIDC replace in a pipeline?', ['The tests', 'Long-lived cloud keys stored as secrets', 'The registry', 'The checkout'], 1, 'The runner gets a short-lived token tied to repository and branch.'],
  ['m', 'What is dangerous about `pull_request_target`?', ['It has access to secrets although the change comes from a stranger', 'It is slow', 'It works only on Windows', 'It deletes branches'], 0, 'Never check out and execute the foreign code there.'],
  ['m', 'Two pull requests are green, `main` is red after both. What helps?', ['More reviews', 'Longer branches', 'A merge queue that tests the combination', 'Fewer tests'], 2, 'It checks exactly the state that will arise.'],
  ['m', '`main` is red. What first?', ['Wait for the author', 'Open a ticket', 'Switch off the test', 'Undo the last change'], 3, 'Others are blocked as long as main is red.'],
  ['m', 'Why build the image only once?', ['Registries cost money', 'So that exactly the tested content goes to production', 'Docker allows only one', 'Because of the tag'], 1, 'A second build can contain other versions.'],
  ['m', 'What does “thin pipeline” mean?', ['The logic is in the build tool, the YAML only calls it', 'Few tests', 'A small machine', 'Only one job'], 0, 'So it can also be executed locally.'],
  ['m', 'What does `concurrency` with `cancel-in-progress` achieve?', ['Several runs share a machine', 'Tests run in parallel', 'Outdated runs are cancelled when a new commit comes', 'Deployments run twice'], 2, 'It saves waiting time and cost for pull requests.'],
  ['m', 'Which four values does DORA measure?', ['Coverage, bugs, smells, duplicates', 'Lines, commits, reviews, branches', 'CPU, memory, disk, network', 'Deployment frequency, lead time, failure rate of changes, recovery time'], 3, 'Two for speed, two for stability.'],
  ['o', `int build = 3, analysis = 2, integration = 6, image = 2;
System.out.println(build + Math.max(analysis, integration) + image + " of " + (build + analysis + integration + image));`, ['11 of 13', '13 of 13', '7 of 13', '11 of 11'], 0, 'Parallel jobs count only with the longest one.'],
  ['o', `int[] tests = {5, 4, 3, 3, 1};
int a = 0, b = 0;
for (int t : tests) if (a <= b) a += t; else b += t;
System.out.println(a + " " + b);`, ['16 0', '9 7', '8 8', '5 11'], 2, 'Longest first, always onto the emptier machine: 5+3, 4+3+1.'],
  ['o', `Map<String, String> cache = new HashMap<>(Map.of("maven-aa", "old libs"));
System.out.println(cache.getOrDefault("maven-bb", "download"));`, ['old libs', 'null', 'maven-bb', 'download'], 3, 'A changed POM gives another key, so no hit.'],
  ['o', `List<String> steps = List.of("checkout", "test", "report", "image");
boolean failed = false;
for (String s : steps) {
    if (failed && !s.equals("report")) continue;
    System.out.print(s + " ");
    if (s.equals("test")) failed = true;
}`, ['checkout test ', 'checkout test report ', 'checkout test report image ', 'checkout report '], 1, 'Only the step with `always()` runs after the failure.'],
  ['o', `String sha = "3f9c1ab77d0e";
System.out.println("shop:git-" + sha.substring(0, 7));`, ['shop:git-3f9c1ab', 'shop:git-3f9c1ab7', 'shop:git-77d0e', 'shop:git-3f9c1a'], 0, 'The usual short form has seven characters.'],
  ['o', `boolean unit = true, integration = true, flaky = false;
System.out.println(unit && integration && !flaky ? "merge" : "blocked");`, ['blocked', 'true', 'merge', 'false'], 2, 'All conditions are fulfilled.'],
  ['o', `double p = 0.99;                    // every test is right 99 % of the time
System.out.println(Math.round(Math.pow(p, 100) * 100) + " %");`, ['99 %', '1 %', '90 %', '37 %'], 3, 'With 100 slightly flaky tests only about a third of the runs are green.'],
  ['o', `Map<String, List<String>> needs = new LinkedHashMap<>();
needs.put("build", List.of()); needs.put("test", List.of("build")); needs.put("deploy", List.of("test"));
Set<String> failed = new HashSet<>(Set.of("test"));
for (var e : needs.entrySet()) if (e.getValue().stream().anyMatch(failed::contains)) failed.add(e.getKey());
System.out.println(new TreeSet<>(failed));`, ['[test]', '[deploy, test]', '[build, deploy, test]', '[deploy]'], 1, 'What depends on a failed job does not run either.'],
  ['o', `String uses = "some/action@v3";
System.out.println(uses.matches(".+@[0-9a-f]{40}") ? "pinned" : "movable");`, ['movable', 'pinned', 'true', 'v3'], 0, 'A version tag can point to something else tomorrow.'],
  ['o', `int developers = 8, runsPerDay = 5, before = 38, after = 9;
System.out.println(developers * runsPerDay * (before - after) / 60 + " h per day");`, ['29 h per day', '25 h per day', '19 h per day', '6 h per day'], 2, '40 runs × 29 minutes = 1,160 minutes.'],
  ['o', `List<String> main = new ArrayList<>(List.of("a", "b", "bad"));
if (main.contains("bad")) main.remove("bad");
main.add("c");
System.out.println(main);`, ['[a, b, bad, c]', '[a, b]', '[bad, c]', '[a, b, c]'], 3, 'Undo first, then everyone can continue.'],
  ['o', `for (String goal : List.of("test", "package", "verify"))
    System.out.print(List.of("test", "package", "integration-test", "verify").indexOf(goal) >= 2 ? "IT " : "no ");`, ['no IT IT ', 'no no IT ', 'IT IT IT ', 'no no no '], 1, 'Only verify goes beyond the integration-test phase.'],
  ['t', 'Describe a CI/CD pipeline for a Spring Boot service.', 'A pull request starts the pipeline. First stage: compile and unit tests with ./mvnw verify, using a cache for the dependencies; in parallel static analysis and a scan of the dependencies. Integration tests with Testcontainers follow, distributed over machines if they take long. The goal is feedback in less than ten minutes, and the reports appear in the pull request.\nAfter the merge to main, the tested jar becomes an image, exactly once, with the commit as a tag, a scan, an SBOM and a signature. This image goes to the test environment, a smoke test runs, and then it goes to production with approval or automatically, as a rolling update or canary, with an automatic way back if the error rate rises. Access to registry and cloud uses short-lived tokens.'],
  ['t', 'The pipeline takes 40 minutes. How do you make it faster?', 'I measure first: duration per job and step over several runs, then the critical path, since only shortening the longest chain has an effect. Usually it is the integration tests. There I look at how often containers and Spring contexts are started; a shared container and few different configurations often bring more than anything else.\nThen: run independent jobs in parallel, divide tests over several machines by measured duration, cache downloads, do not build twice, cancel outdated runs, larger runners. Slow end-to-end tests move behind the merge or are replaced by cheaper tests at a lower level. I also check whether there are waiting times for free machines. I keep the duration as a graph with a limit, because otherwise it creeps back up within a year.'],
  ['t', 'How do you deal with flaky tests?', 'I take them seriously, because they teach the team to ignore red results. First they must become visible: the platform or a report shows tests that gave different results for the same commit. Such a test is moved to quarantine immediately, runs separately without blocking, and gets a ticket with an owner and a date. After that date it is repaired or deleted.\nThe causes are usually time (sleep instead of waiting for a condition), shared data or order of tests, random ports, real external systems, and dates or time zones. Remedies are Awaitility, own data per test, a fixed clock, and WireMock. Automatic repetition is a bridge at best, and only if repetitions are counted. Sometimes the test is right, and the flakiness is a real race condition in the program.'],
  ['t', 'How do you secure a CI pipeline?', 'It executes foreign code and has access to production, so it is a worthwhile target. I give the token of the job only read rights and extend them per job. Cloud and registry are accessed through OIDC with short-lived tokens that are limited to repository and branch; there are no stored keys.\nForeign actions are pinned to the commit SHA and updated by a bot; the number of them is kept small. Workflows for pull requests from strangers get no secrets, and pull_request_target never executes their code. Runners are ephemeral, so that nothing remains from one run to the next. Changes to the workflow files need a review by certain people, the production environment an approval. Outputs do not contain secrets, and image, SBOM and signature document what was built from which commit.'],
  ['t', 'Trunk-based development or long feature branches: what do you prefer?', 'Trunk-based: branches live for hours or a few days, and everyone merges to main at least daily. Conflicts remain small, tests always check the common state, and errors can be attributed to a small change. Unfinished features are merged behind a flag, switched off.\nLong branches postpone integration, and the pain grows with the time: conflicts, contradictory changes, a large review that nobody does carefully. Release branches make sense if several versions have to be maintained, such as with products installed by customers. A precondition for trunk-based development is a fast and reliable pipeline and discipline with a red main: undo it at once. Studies such as DORA show a connection between short branches and good delivery figures.'],
  ['t', 'What is the difference between a cache and an artifact, and what can go wrong?', 'An artifact is a result of a job that a later one needs, for example the tested jar for the image. If it is missing, the pipeline fails. A cache is a shortcut, for example the downloaded Maven repository. It can disappear at any time, and the build must then give the same result, only more slowly.\nErrors arise if one is used as the other. If compiled classes are cached, a deleted class may still be found and the build is wrongly green. If a cache key contains no hash of the inputs, it is never renewed. If it is shared across branches, a manipulated pull request could under certain circumstances poison the cache of main. So I only cache downloads, with a key of operating system, tool and hash of the POM files, and let artifacts expire after a few days.'],
  ['t', 'How do you organise builds in a repository with many modules?', 'Not everything has to be built for every change. With Maven `-pl <module> -am` builds a module and what it depends on, `-amd` also those depending on it; from the changed paths you determine what is affected. `-T 1C` builds independent modules in parallel. Gradle and extensions for Maven use a build cache that recognises unchanged tasks by a hash of their inputs, also across machines.\nIn the pipeline I start jobs only for affected services, but run the full build regularly or on main, because path filters can be wrong. Common changes such as the parent POM deliberately trigger everything. One pitfall in GitHub: a required check whose workflow was not started because of a path filter never becomes green; so one uses a final job that always runs and evaluates the results of the others.'],
  ['t', 'Which tests run where in the pipeline?', 'In the pull request everything that is quick and reliable: unit tests, slice tests, integration tests with Testcontainers, contract tests, architecture rules. They must finish in a few minutes, because they decide about merging. After the merge the image is deployed to a test environment, and a small number of smoke tests checks whether it starts, reaches its dependencies and whether the most important path works.\nExpensive things follow a schedule: load tests, the complete browser suite, a scan of all dependencies, including those of code that has not changed for months. In production, tests continue in another form: canary with comparison of metrics, and synthetic requests. The rule is that a test runs as early as possible, but only blocks if it is reliable. What nobody looks at is removed.'],
  ['t', 'How do you compare GitHub Actions, GitLab CI and Jenkins?', 'All three run a pipeline described in the repository. GitHub Actions is closely tied to pull requests and has a large marketplace of actions, which is convenient and at the same time a security question. GitLab CI is part of a complete platform with registry, scans and environments, also for your own servers. Jenkins is free, runs anywhere and can be adapted to everything through plug-ins, but server, plug-ins and agents need care, and old installations are often a security risk.\nI choose what fits the place of the source code. To stay independent, I keep the pipelines thin: the build tool and a few scripts contain the logic, so that a change is a matter of days. Moving from Jenkins I would proceed service by service, starting with a common template instead of translating every old job one to one.'],
  ['t', 'What does “build once, deploy many” mean, and why is it important?', 'From each commit on main exactly one artefact is created, for instance an image with a digest. This passes unchanged through all environments; only the configuration that comes from outside differs. Tests in one stage thus make a statement about precisely what is delivered later.\nIf one builds separately for each environment, results can differ: a base image was updated meanwhile, a plug-in without a fixed version, another JDK on the machine. Then something untested runs in production, and a rollback builds yet another variant. In practice this means: no environment-specific profiles baked into the image, tag by commit, immutable tags in the registry, and a promotion by changing a reference. It also makes tracing easy: from the running digest I get to the commit, the SBOM and the test results.'],
  ['c', 'Distribute tests', 'Write `class Shard` with `static int longest(List<Integer> seconds, int machines)`: distribute the tests with the rule “longest first, always onto the machine with the least load so far” and return the duration of the fullest machine. The argument must not be changed.', `import java.util.*;
class Shard {
    static int longest(List<Integer> seconds, int machines) { return seconds.stream().mapToInt(i -> i).sum() / machines; }
}`, `checkEq(8, Shard.longest(List.of(3, 5, 1, 4, 3), 2), "8 + 8");
checkEq(16, Shard.longest(List.of(3, 5, 1, 4, 3), 1), "one machine");
checkEq(10, Shard.longest(List.of(10, 1, 1), 3), "the longest test is the limit");
checkEq(12, Shard.longest(List.of(5, 5, 4, 4, 3, 3), 2), "12 seconds");
checkEq(0, Shard.longest(List.of(), 4), "no tests");`, `import java.util.*;
class Shard {
    static int longest(List<Integer> seconds, int machines) {
        PriorityQueue<Integer> load = new PriorityQueue<>(Collections.nCopies(machines, 0));
        int max = 0;
        for (int s : seconds.stream().sorted(Comparator.reverseOrder()).toList()) {
            int now = load.poll() + s;
            load.add(now);
            max = Math.max(max, now);
        }
        return max;
    }
}`],
  ['c', 'Critical path', 'Write `class Path` with `static int minutes(Map<String, Integer> duration, Map<String, List<String>> needs)`: total duration if every job starts as soon as all jobs it needs are finished. Jobs without an entry in `needs` start at once. The order of the map is arbitrary. A cycle → `IllegalArgumentException`.', `import java.util.*;
class Path {
    static int minutes(Map<String, Integer> duration, Map<String, List<String>> needs) {
        return duration.values().stream().mapToInt(i -> i).sum();
    }
}`, `Map<String, Integer> d = Map.of("build", 3, "analysis", 2, "it", 6, "image", 2);
checkEq(11, Path.minutes(d, Map.of("analysis", List.of("build"), "it", List.of("build"), "image", List.of("it", "analysis"))), "parallel");
checkEq(6, Path.minutes(d, Map.of()), "everything at once");
checkEq(13, Path.minutes(d, Map.of("analysis", List.of("build"), "it", List.of("analysis"), "image", List.of("it"))), "a chain");
boolean refused = false; try { Path.minutes(Map.of("a", 1, "b", 1), Map.of("a", List.of("b"), "b", List.of("a"))); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "cycle");`, `import java.util.*;
class Path {
    static int minutes(Map<String, Integer> duration, Map<String, List<String>> needs) {
        Map<String, Integer> end = new HashMap<>();
        int max = 0;
        for (String j : duration.keySet()) max = Math.max(max, end(j, duration, needs, end, new HashSet<>()));
        return max;
    }
    private static int end(String j, Map<String, Integer> d, Map<String, List<String>> needs, Map<String, Integer> done, Set<String> open) {
        Integer known = done.get(j);
        if (known != null) return known;
        if (!open.add(j)) throw new IllegalArgumentException("cycle at " + j);
        int start = 0;
        for (String n : needs.getOrDefault(j, List.of())) start = Math.max(start, end(n, d, needs, done, open));
        done.put(j, start + d.get(j));
        return start + d.get(j);
    }
}`],
  ['c', 'Find flaky tests', 'Write `class Flaky` with a `record Run(String commit, String test, boolean green)` inside it and `static List<String> find(List<Run> runs)`: the sorted names of tests that were both green and red **for the same commit**. A test that is red with one commit and green with the next was simply repaired.', `import java.util.*;
class Flaky {
    record Run(String commit, String test, boolean green) { }
    static List<String> find(List<Run> runs) { return runs.stream().filter(r -> !r.green()).map(Run::test).distinct().sorted().toList(); }
}`, `List<Flaky.Run> r = List.of(new Flaky.Run("c1", "b", true), new Flaky.Run("c1", "b", false), new Flaky.Run("c1", "fixed", false),
    new Flaky.Run("c2", "fixed", true), new Flaky.Run("c2", "a", false), new Flaky.Run("c2", "a", true), new Flaky.Run("c2", "a", true), new Flaky.Run("c2", "ok", true));
checkEq(List.of("a", "b"), Flaky.find(r), "same commit, different result");
checkEq(List.of(), Flaky.find(List.of(new Flaky.Run("c1", "x", false), new Flaky.Run("c1", "x", false))), "always red is not flaky");`, `import java.util.*;
class Flaky {
    record Run(String commit, String test, boolean green) { }
    static List<String> find(List<Run> runs) {
        Map<String, Set<Boolean>> seen = new HashMap<>();
        Set<String> out = new TreeSet<>();
        for (Run r : runs) {
            Set<Boolean> s = seen.computeIfAbsent(r.commit() + "\\n" + r.test(), k -> new HashSet<>());
            s.add(r.green());
            if (s.size() == 2) out.add(r.test());
        }
        return new ArrayList<>(out);
    }
}`],
],
'quality-gates': [
  ['m', 'What does static analysis do?', ['It runs the program with random values', 'It examines code without running it', 'It measures response times', 'It replaces tests'], 1, 'So it also sees paths that no test uses.'],
  ['m', 'What does Error Prone hook into?', ['The Java compiler', 'The application server', 'Git', 'The class loader'], 0, 'Findings appear already when compiling.'],
  ['m', 'What does SpotBugs analyse?', ['Comments', 'The POM', 'Bytecode', 'Log files'], 2, 'The project must be compiled first.'],
  ['m', 'What is the main benefit of an automatic formatter?', ['Faster programs', 'Fewer bugs', 'Smaller jars', 'No more discussions about style in reviews'], 3, 'The review can concentrate on content.'],
  ['m', 'What is a false positive?', ['An overlooked bug', 'A finding that is not an error', 'A green test', 'A duplicate finding'], 1, 'Too many of them destroy trust in the tool.'],
  ['m', 'Which checks may block a merge?', ['Those that are practically always right', 'All', 'None', 'Only those by AI assistants'], 0, 'Uncertain findings are hints.'],
  ['m', 'What does the standard gate of SonarQube look at?', ['The total coverage', 'The age of the project', 'New code', 'The number of developers'], 2, 'So it can also be met in old projects.'],
  ['m', 'What does “ratchet” mean for findings?', ['They are deleted weekly', 'They double', 'They are hidden', 'Their number may fall but never rise'], 3, 'The permitted value follows downwards.'],
  ['m', 'What does line coverage of 100 % **not** say?', ['That every line was executed', 'That results were checked', 'That tests exist', 'That the build ran'], 1, 'A test without assertions covers lines as well.'],
  ['m', 'What does mutation testing (PIT) do?', ['It changes the program and checks whether a test turns red', 'It changes the tests at random', 'It mutates the database', 'It repeats flaky tests'], 0, 'Surviving mutants show weak tests.'],
  ['m', 'How should a false alarm be suppressed?', ['Switch the tool off', 'In a central file for all classes', 'At the place, with a reason', 'By rewriting the code until it is silent'], 2, 'The next reader sees the consideration.'],
  ['m', 'What does `DateTimeFormatter.ofPattern("YYYY")` give?', ['The calendar year', 'An error', 'The century', 'The year to which the week belongs'], 3, 'It is wrong around New Year only.'],
  ['m', 'What does a **proxy** repository in Nexus do?', ['It stores own releases', 'It caches artefacts from outside, for example Maven Central', 'It signs jars', 'It deletes snapshots'], 1, 'Builds then work even if the source is not reachable.'],
  ['m', 'What applies to published release versions?', ['They are never overwritten', 'They may be corrected within a week', 'They expire', 'They have the ending SNAPSHOT'], 0, 'Otherwise the same version has different contents.'],
  ['m', 'What is dependency confusion?', ['Two versions of a library', 'A cyclic dependency', 'The build takes a foreign artefact with an internal name from outside', 'A missing POM'], 2, 'So block internal group ids on external repositories.'],
  ['m', 'Where should a check be enforced?', ['Only in the editor', 'In a Git hook on the laptop', 'In the review', 'In the pipeline'], 3, 'Hooks can be bypassed; earlier places only show.'],
  ['m', 'What does `-Werror` do?', ['Hides warnings', 'Treats warnings as errors', 'Writes warnings to a file', 'Repairs warnings'], 1, 'The build stops at the first run with a warning.'],
  ['m', 'What does NullAway use to recognise nullness?', ['Annotations such as those of JSpecify', 'Tests', 'Comments', 'Naming conventions'], 0, 'Spring 7 is annotated with them throughout.'],
  ['m', 'Why is a target such as “85 % total coverage from Monday” harmful?', ['It is too low', 'Tools cannot measure it', 'It leads to meaningless tests and exemptions', 'It slows the program'], 2, 'People optimise the number instead of the quality.'],
  ['m', 'What is the best source for new rules?', ['Blogs', 'The default set of all tools', 'The oldest developer', 'Incidents that a rule would have prevented'], 3, 'The same mistake should not happen twice.'],
  ['o', `Integer a = 127, b = 127, c = 128, d = 128;
System.out.println((a == b) + " " + (c == d));`, ['true false', 'true true', 'false false', 'false true'], 0, 'Values from −128 to 127 come from the cache.'],
  ['o', `String s = " a ";
s.trim();
System.out.println("[" + s + "]");`, ['[a]', '[a ]', '[ a ]', '[]'], 2, 'Strings are immutable; the result was thrown away.'],
  ['o', `System.out.println(Math.abs(Integer.MIN_VALUE) < 0);`, ['false', '2147483648', 'an exception', 'true'], 3, 'There is no positive counterpart in int, so it stays negative.'],
  ['o', `public class Main {
    @SuppressWarnings("finally")
    static int f() { try { throw new RuntimeException("x"); } finally { return 1; } }
    public static void main(String[] args) { System.out.println(f()); }
}`, ['an exception', '1', '0', 'x'], 1, 'The return in finally swallows the exception.'],
  ['o', `Set<Long> ids = Set.of(7L);
System.out.println(ids.contains(7) + " " + ids.contains(7L));`, ['false true', 'true true', 'false false', 'true false'], 0, 'An Integer never equals a Long.'],
  ['o', `System.out.println(1 / 3 * 100.0 + " " + 100.0 / 3 * 0 );`, ['33.3 0.0', '0 0', '0.0 0.0', '33.333333333333336 0.0'], 2, '1 / 3 is calculated in int and gives 0.'],
  ['o', `System.out.println(new java.math.BigDecimal("0.1").equals(new java.math.BigDecimal(0.1)) + " "
    + new java.math.BigDecimal("0.1").equals(java.math.BigDecimal.valueOf(0.1)));`, ['true true', 'false false', 'true false', 'false true'], 3, 'new BigDecimal(double) takes the inexact binary value; valueOf goes through the text.'],
  ['o', `var f = DateTimeFormatter.ofPattern("yyyy YYYY", Locale.GERMANY);
System.out.println(LocalDate.of(2025, 12, 31).format(f));`, ['2025 2025', '2025 2026', '2026 2026', '2026 2025'], 1, 'The last days of December already belong to week 1 of 2026.'],
  ['o', `int allowed = 10;
for (int today : new int[]{8, 9, 7}) {
    System.out.print(today <= allowed ? "ok " : "blocked ");
    allowed = Math.min(allowed, today);
}`, ['ok blocked ok ', 'ok ok ok ', 'blocked blocked ok ', 'ok blocked blocked '], 0, 'After 8 a rise to 9 is no longer permitted.'],
  ['o', `int newLines = 50, covered = 39;
System.out.println(covered * 100 / newLines + " " + (covered * 100 >= newLines * 80));`, ['80 true', '78 true', '78 false', '39 false'], 2, '78 per cent is below the threshold of 80.'],
  ['o', `Map<String, String> repo = new TreeMap<>(Map.of("lib:1.4.0", "abc"));
String before = repo.putIfAbsent("lib:1.4.0", "xyz");
System.out.println(before == null ? "published" : "refused, still " + repo.get("lib:1.4.0"));`, ['published', 'refused, still xyz', 'null', 'refused, still abc'], 3, 'A release is immutable.'],
  ['o', `int real = 70, falseAlarms = 30;
System.out.println(100 * real / (real + falseAlarms) + " % precision");`, ['30 % precision', '70 % precision', '100 % precision', '233 % precision'], 1, 'Almost every third finding is wrong: too many for a blocking gate.'],
  ['t', 'How do you ensure code quality in a team?', 'With a chain in which each link does what it is good at. A formatter settles style without discussion. The compiler with Error Prone finds clear errors at once. Automatic tests check behaviour, ArchUnit the architecture. In the pull request a gate checks new code: no new certain findings, reasonable coverage of the changed lines. People then review what no tool can judge: design, comprehensibility, missing cases.\nThe rules are the same everywhere and come from a common parent POM. I start with few that are nearly always right and extend them after incidents: which rule would have prevented this? Above all, feedback must be fast, since a finding in the editor is corrected in a second, while one after two days is discussed.'],
  ['t', 'Compare Checkstyle, PMD, SpotBugs, Error Prone and SonarQube.', 'Checkstyle checks the source for conventions, such as names, Javadoc or order. Much of it is superfluous if a formatter is used. PMD looks for suspicious patterns in the source: empty catch blocks, high complexity, duplicates. SpotBugs analyses bytecode and finds errors such as possible null access, ignored return values or inconsistent synchronisation.\nError Prone is part of the compilation, knows all types and has very few false alarms; it can propose or carry out corrections. SonarQube is a platform: own rules, reports by others, history over time and a gate with comments in the pull request. I would not use all of them. A sensible combination is formatter, Error Prone and SonarQube, supplemented by a security scanner such as CodeQL.'],
  ['t', 'How do you introduce a quality gate in an old project with thousands of findings?', 'Not with a gate over everything, as it would be red for years and be switched off. I distinguish old and new code. For new and changed lines the full rules apply from the start; that is achievable and improves the places where people work. For the existing findings a ratchet applies: their number is recorded and may only fall.\nIn addition, I first run the formatter over everything in a single commit, announce this and enter it in .git-blame-ignore-revs, so that the history remains readable. Then few rules with a high hit rate as errors, the others as hints. Severe old findings, for example on security, are looked at separately and scheduled. After a few weeks we decide together which rules bring something. It is important that the first experience with the tool is not a wall of red.'],
  ['t', 'What does code coverage tell you, and how do you use it?', 'It tells which lines or branches were executed by tests. The reliable statement is the negative one: what was not executed is not tested. The positive one is weak, because execution does not mean checking; tests without assertions also give coverage.\nSo I use it as a tool for looking: in the pull request I want to see which changed lines no test reached, and then decide whether that is a gap. A moderate threshold on new code serves as a reminder. I reject a target for total coverage, because it leads to tests for getters. If I want to know the quality of the tests, I use mutation testing on important classes: small changes to the program must be noticed by a test. Branch coverage is more informative than line coverage, by the way.'],
  ['t', 'A static analysis tool reports many false alarms. What do you do?', 'I look at which rules cause them. Often two or three are responsible for most. If a rule is usually wrong in our code, I switch it off for everyone, as a team decision that is documented in the repository. If it is usually right, single cases are suppressed at the place with an annotation and a reason.\nSome false alarms are hints of unclear code: if the tool does not understand that a value cannot be null, a reader may not see it either; then a small rewrite helps both. I separate certain rules that block from uncertain ones that only comment. I also check whether the tool is outdated or lacks information, such as class path or nullness annotations. The goal is that a red result is believed again; without this the tool is worth nothing.'],
  ['t', 'What is an artifact repository for, and how do you set it up?', 'It stores built artefacts and passes on foreign ones. I set up hosted repositories for snapshots and releases, proxies for Maven Central and other sources, and a group that combines all under one address. Developers and the pipeline only use that address; direct access to outside is blocked. This makes builds faster and independent of outages, and there is one place where you can see what we use.\nRules: releases are immutable, snapshots are cleaned up automatically. Only the pipeline publishes. Internal group ids are never asked for in proxies, so that nobody can slip us a foreign package of the same name. A scanner checks new versions, and some companies block very fresh versions for a few days, since malicious packages are usually discovered quickly. Backup and permissions belong to it, because without it nothing can be built.'],
  ['t', 'What can a code review do that tools cannot, and the other way round?', 'Tools check consistently, at any time and without fatigue: format, known error patterns, forbidden dependencies, missing null checks. They also see paths that nobody thinks of. But they do not know the purpose.\nPeople judge whether the change solves the right problem, whether it fits the architecture, whether names say what is meant, and what is missing, for example a test for the failure of a partner or a thought about data protection. In addition, a review spreads knowledge. So the machine should be finished before a person looks, and comments on style should not occur in the review at all. Small pull requests are the most important condition: with 100 lines people find errors, with 1,000 they write “looks good”. Assistants with AI stand in between, as advisers without a right of veto.'],
  ['t', 'How do you check nullness in Java systematically?', 'The type system of Java does not distinguish between String and “String or null”. With JSpecify there are standardised annotations: @NullMarked on a package or module declares that everything is non-null unless @Nullable says otherwise. Spring 7, and more and more libraries, are annotated with it, and Kotlin and IDEs understand it as well.\nNullAway, a plug-in for Error Prone, checks this when compiling: whoever passes a nullable value to a non-null parameter or uses it without a check gets an error. In an existing project I introduce it package by package, starting with new ones. Supplementary are Optional as a return type, records with checks in the constructor, and validation at the border of the system, where data come from outside that no compiler knows. At run time NullPointerExceptions became noticeably rarer in this way.'],
  ['t', 'When should a finding stop the build, and when only warn?', 'It should stop if three conditions are met: the finding is practically always right, it is serious enough to be repaired immediately, and the person affected can repair it, meaning it concerns their own change. Examples are errors of Error Prone, a violated architecture rule, a leaked secret, a critical vulnerability with an available update in a dependency that was just added.\nEverything else warns: complexity, duplicates, uncertain security hints, new vulnerabilities in old dependencies. The latter would otherwise block a harmless change on the day somebody publishes a report; they belong in a separate process with deadlines. Warnings need somebody to look at them, or they become background noise. So there should be few, and it should be visible in the pull request which are new.'],
  ['t', 'Which typical Java bugs does static analysis find that tests often overlook?', 'Comparing boxed numbers with ==, which works up to 127 because of the cache, so tests with small values are green. Ignored results of immutable objects, such as String.trim or BigDecimal.add. A return in finally that swallows exceptions. contains with the wrong type, which is always false. Math.abs of a hash code that can be negative in one of four billion cases.\nThen the week-based year YYYY in date formats, only wrong around New Year; integer division before conversion; resources that are not closed on the error path; unsynchronised access to a field that is locked elsewhere; equals without hashCode. What they have in common: the code compiles, looks plausible, and the error only shows with special values, dates or concurrency. Exactly these cases are missing from tests, since whoever thinks of them does not write the bug.'],
  ['c', 'Eight bugs, three repairs', 'The class `Fixed` contains three errors that a tool would report. Repair them without changing the signatures: `same` compares the values (both may be `null`), `bucket` always returns a value from 0 to n−1, `sum` adds the prices correctly.', `import java.math.BigDecimal;
import java.util.*;
class Fixed {
    static boolean same(Integer a, Integer b) { return a == b; }
    static int bucket(Object key, int n) { return Math.abs(key.hashCode()) % n; }
    static BigDecimal sum(List<BigDecimal> prices) {
        BigDecimal s = BigDecimal.ZERO;
        for (BigDecimal p : prices) s.add(p);
        return s;
    }
}`, `check(Fixed.same(1000, 1000), "large numbers"); check(!Fixed.same(1, 2), "different"); check(Fixed.same(null, null), "both null"); check(!Fixed.same(null, 1), "one null");
Object nasty = new Object() { public int hashCode() { return Integer.MIN_VALUE; } };
int b = Fixed.bucket(nasty, 10); check(b >= 0 && b < 10, "never negative");
Object minus = new Object() { public int hashCode() { return -3; } };
int c = Fixed.bucket(minus, 10); check(c >= 0 && c < 10, "negative hash");
checkEq(new java.math.BigDecimal("0.30"), Fixed.sum(List.of(new java.math.BigDecimal("0.10"), new java.math.BigDecimal("0.20"))), "sum");`, `import java.math.BigDecimal;
import java.util.*;
class Fixed {
    static boolean same(Integer a, Integer b) { return Objects.equals(a, b); }
    static int bucket(Object key, int n) { return Math.floorMod(key.hashCode(), n); }
    static BigDecimal sum(List<BigDecimal> prices) {
        BigDecimal s = BigDecimal.ZERO;
        for (BigDecimal p : prices) s = s.add(p);
        return s;
    }
}`],
  ['c', 'Ratchet', 'Write `class Ratchet` with `Ratchet(Map<String, Integer> allowed)` and `List<String> check(Map<String, Integer> today)`: returns the sorted names of the rules with more findings than permitted (unknown rule: 0 permitted). **Only if nothing is exceeded** do the permitted values fall to those of today (rule missing today: 0). `Map<String, Integer> allowed()` returns a copy.', `import java.util.*;
class Ratchet {
    final Map<String, Integer> allowed;
    Ratchet(Map<String, Integer> allowed) { this.allowed = allowed; }
    List<String> check(Map<String, Integer> today) { return List.of(); }
    Map<String, Integer> allowed() { return allowed; }
}`, `Ratchet r = new Ratchet(Map.of("empty-catch", 5, "todo", 3));
checkEq(List.of(), r.check(Map.of("empty-catch", 4, "todo", 3)), "fell");
checkEq(List.of("empty-catch"), r.check(Map.of("empty-catch", 5, "todo", 1)), "5 is no longer permitted");
checkEq(3, r.allowed().get("todo"), "a failed run changes nothing");
checkEq(List.of("new-rule"), r.check(Map.of("new-rule", 1)), "unknown rule");
checkEq(List.of(), r.check(Map.of("todo", 2)), "all empty catches are gone");
checkEq(List.of("empty-catch"), r.check(Map.of("empty-catch", 1)), "and must not come back");
r.allowed().put("todo", 99); checkEq(2, r.allowed().get("todo"), "only a copy is given out");`, `import java.util.*;
class Ratchet {
    private final Map<String, Integer> allowed;
    Ratchet(Map<String, Integer> allowed) { this.allowed = new HashMap<>(allowed); }
    List<String> check(Map<String, Integer> today) {
        List<String> over = today.keySet().stream().filter(k -> today.get(k) > allowed.getOrDefault(k, 0)).sorted().toList();
        if (over.isEmpty()) allowed.replaceAll((k, v) -> today.getOrDefault(k, 0));
        return over;
    }
    Map<String, Integer> allowed() { return new HashMap<>(allowed); }
}`],
  ['c', 'A small analyser', 'Write `class Scan` with `static List<String> run(String source)`: per line (counted from 1) the finding `"N: empty catch"` if the line contains `catch (…) { }` (any spaces, also `{}`), and `"N: week year"` if a text in quotes contains `YYYY`. Lines containing `// NOSONAR` followed by **at least one further word** as a reason are skipped.', `import java.util.*;
class Scan {
    static List<String> run(String source) { return new ArrayList<>(); }
}`, `checkEq(List.of("1: empty catch"), Scan.run("try { x(); } catch (Exception e) { }"), "empty");
checkEq(List.of("2: empty catch"), Scan.run("a();\\n} catch(IOException | RuntimeException e){}"), "without spaces");
checkEq(List.of(), Scan.run("} catch (Exception e) { log(e); }"), "not empty");
checkEq(List.of("1: week year"), Scan.run("ofPattern(\\"dd.MM.YYYY\\")"), "week year");
checkEq(List.of(), Scan.run("int YYYY = 1;"), "not in quotes");
checkEq(List.of(), Scan.run("} catch (Exception e) { } // NOSONAR closing is optional"), "with a reason");
checkEq(List.of("1: empty catch"), Scan.run("} catch (Exception e) { } // NOSONAR"), "without a reason");`, `import java.util.*;
import java.util.regex.*;
class Scan {
    private static final Pattern EMPTY = Pattern.compile("catch\\\\s*\\\\([^)]*\\\\)\\\\s*\\\\{\\\\s*}");
    private static final Pattern WEEK = Pattern.compile("\\"[^\\"]*YYYY[^\\"]*\\"");
    private static final Pattern SKIP = Pattern.compile("// NOSONAR\\\\s+\\\\S+");
    static List<String> run(String source) {
        List<String> out = new ArrayList<>();
        String[] lines = source.split("\\n");
        for (int i = 0; i < lines.length; i++) {
            if (SKIP.matcher(lines[i]).find()) continue;
            if (EMPTY.matcher(lines[i]).find()) out.add(i + 1 + ": empty catch");
            if (WEEK.matcher(lines[i]).find()) out.add(i + 1 + ": week year");
        }
        return out;
    }
}`],
],
'deployment-strategies': [
  ['m', 'What is the main disadvantage of Recreate?', ['It needs double capacity', 'There is an interruption', 'Two versions run at the same time', 'It needs a service mesh'], 1, 'The old version is stopped before the new one starts.'],
  ['m', 'What does a rolling update check by itself?', ['Only whether new instances become ready', 'Whether prices are right', 'Whether customers are satisfied', 'The error rate'], 0, 'Functional errors pass through unnoticed.'],
  ['m', 'How quickly can you go back with blue-green?', ['In hours', 'Only with a new build', 'In seconds, by switching the router', 'Not at all'], 2, 'As long as the old environment is running and the data are compatible.'],
  ['m', 'What is often overlooked with blue-green?', ['The colour', 'That users notice it', 'DNS names', 'That consumers and scheduled jobs of the new environment work before the switch'], 3, 'They do not wait for the router.'],
  ['m', 'What is a canary release?', ['A release at night', 'A small share of the traffic gets the new version first', 'A test without users', 'A release with two databases'], 1, 'The share grows if the comparison is good.'],
  ['m', 'With what should the canary be compared?', ['With old instances at the same time', 'With last week', 'With the load test', 'With nothing, absolute limits are enough'], 0, 'So time of day and events affect both equally.'],
  ['m', 'A service gets 10 requests per minute. Is a 5 % canary useful?', ['Yes, always', 'Only at night', 'No, the numbers are too small for a statement', 'Yes, with two pods'], 2, 'That would be one request every two minutes.'],
  ['m', 'What do users see with shadow traffic?', ['The new version', 'Both answers', 'An error', 'Only the answers of the old version'], 3, 'The copy only serves for comparison.'],
  ['m', 'What is the greatest danger of shadow traffic?', ['Slow answers for users', 'Side effects such as double payments or emails', 'Too few data', 'Too many logs'], 1, 'The shadow version does everything the real one does.'],
  ['m', 'What does “deploy is not release” mean?', ['Code can be in production without users seeing it', 'You need two pipelines', 'Releases are made monthly', 'Deployments are forbidden'], 0, 'A flag separates the technical from the business step.'],
  ['m', 'Why does the flag name go into the hash of the percentage?', ['For security', 'For speed', 'So that it is not always the same users who get everything new first', 'Because of the length'], 2, 'Without it every flag would have the same 5 %.'],
  ['m', 'What happens to the first 5 % when a hash-based flag is raised to 20 %?', ['They are chosen anew', 'They fall out', 'Half remain', 'They all stay in'], 3, 'Their bucket is below 5 and therefore also below 20.'],
  ['m', 'What should happen if the flag service is not reachable?', ['The application stops', 'A safe default defined in the code applies', 'All flags are on', 'It waits'], 1, 'Usually this is the old behaviour.'],
  ['m', 'When is a flag removed?', ['Soon after it has been at 100 % for a while', 'Never', 'Only in a new major version', 'When it causes an error'], 0, 'Old flags are untested paths and a danger.'],
  ['m', 'Why is `RENAME COLUMN` during a rolling update a mistake?', ['It is slow', 'It needs a licence', 'The old version, still running, no longer finds the column', 'It deletes data'], 2, 'The way back is closed as well.'],
  ['m', 'What is the first step of expand and contract?', ['Remove the old column', 'Change reading', 'Stop the service', 'Add the new column as optional'], 3, 'The old code does not notice it.'],
  ['m', 'The error rate has doubled since the release. What first?', ['Look for the cause', 'Go back', 'Wait for an hour', 'Raise the canary'], 1, 'Limit the damage, then analyse.'],
  ['m', 'What is a point of no return in a release?', ['The moment from which the old version can no longer work with the data', 'The end of the working day', 'The merge', 'The first test'], 0, 'For example the first write in a new format.'],
  ['m', 'Why should a canary run for some hours or a whole day?', ['Because of the licence', 'For caching', 'Users behave differently depending on the time of day', 'It must not'], 2, 'Some paths are used only in the evening or on weekdays.'],
  ['m', 'Which metric notices a form that wrongly rejects postcodes?', ['CPU', 'Rate of 5xx', 'p99', 'Completed orders per started checkout'], 3, 'For the server it is a proper 400.'],
  ['o', `int bucket = 18;
for (int percent : new int[]{5, 18, 20})
    System.out.print((bucket < percent) + " ");`, ['false false true ', 'false true true ', 'true true true ', 'false false false '], 0, 'Buckets 0 to 17 are the first 18 per cent.'],
  ['o', `System.out.println(-7 % 100 + " " + Math.floorMod(-7, 100));`, ['7 93', '-7 7', '-7 93', '93 93'], 2, 'For a bucket the result must never be negative.'],
  ['o', `double old = 100.0 / 20_000, canary = 15.0 / 1_000;
System.out.println(canary / old);`, ['1.5', '0.15', '15.0', '3.0'], 3, '1.5 % against 0.5 %.'],
  ['o', `int users = 1_000_000, percent = 5, minutes = 10, errorShare = 20;
System.out.println(users * percent / 100 * errorShare / 100 + " instead of " + users / 100 * errorShare);`, ['1000 instead of 20000', '10000 instead of 200000', '50000 instead of 1000000', '10000 instead of 20000'], 1, 'The canary limits the damage to one twentieth.'],
  ['o', `Set<String> columns = Set.of("full_name");
Set<String> oldCodeReads = Set.of("name");
System.out.println(columns.containsAll(oldCodeReads) ? "way back open" : "way back closed");`, ['way back closed', 'way back open', 'true', 'name'], 0, 'The old version no longer finds its column.'],
  ['o', `Map<String, Integer> weights = new LinkedHashMap<>();
weights.put("v1", 95); weights.put("v2", 5);
int[] hits = new int[2];
for (int i = 0; i < 200; i++) hits[i % 100 < weights.get("v1") ? 0 : 1]++;
System.out.println(Arrays.toString(hits));`, ['[95, 5]', '[200, 0]', '[190, 10]', '[100, 100]'], 2, '95 of 100, twice.'],
  ['o', `Map<String, Boolean> flags = Map.of("search", true);
boolean on = flags.getOrDefault("checkout", false);
System.out.println(on ? "new" : "old");`, ['new', 'null', 'an exception', 'old'], 3, 'An unknown flag gives the safe default.'],
  ['o', `String active = "blue";
List<String> log = new ArrayList<>();
for (boolean healthy : new boolean[]{true, false}) {
    if (healthy) active = active.equals("blue") ? "green" : "blue";
    log.add(active);
}
System.out.println(log);`, ['[green, blue]', '[green, green]', '[blue, green]', '[blue, blue]'], 1, 'Switched only if the other side is healthy.'],
  ['o', `int old = 7, fresh = 7;                         // price calculation in the shadow
int result = old;
System.out.println(result + (old == fresh ? "" : " difference " + (fresh - old)));`, ['7', '14', '7 difference 0', '0'], 0, 'No difference, the old answer is returned.'],
  ['o', `List<String> steps = List.of("add", "write both", "backfill", "read new", "write new", "drop");
System.out.println(steps.indexOf("backfill") < steps.indexOf("read new") ? steps.size() : -1);`, ['-1', '3', '6', '5'], 2, 'Old rows must be filled in before the new column is read.'],
  ['o', `int[] steps = {5, 25, 50, 100};
int weight = 0;
boolean[] good = {true, true, false, true};
for (int i = 0; i < steps.length; i++) { weight = steps[i]; if (!good[i]) { weight = 0; break; } }
System.out.println(weight);`, ['100', '50', '25', '0'], 3, 'An error at 50 % leads back to 0.'],
  ['o', `double before = 0.040, now = 0.0392;                 // orders per visitor
System.out.println(Math.round((now / before - 1) * 100) + " %");`, ['2 %', '-2 %', '-8 %', '0 %'], 1, 'Small in appearance, expensive in total.'],
  ['t', 'Compare rolling, blue-green and canary deployments.', 'Rolling replaces instances one after another. It hardly costs additional capacity and is the default, but the share of affected users grows by itself, and the way back is another rollout of several minutes. Blue-green sets up the new version completely next to the old one and switches all users at once; back is a switch in seconds. It costs double capacity for a while, and an error hits everybody, though briefly.\nCanary directs a small share to the new version, compares metrics, and increases step by step. It limits the damage most but requires enough traffic, metrics per version and weighted routing. In all three cases two versions share the database, so schema changes must be compatible. For most services I take rolling plus feature flags, and canary where errors are expensive.'],
  ['t', 'How do you decide whether a canary is good?', 'I compare it with instances of the old version running at the same time, preferably freshly started ones, since new instances are slower at first. Metrics: error rate, latency at p99, resource consumption, and at least one business number such as completed orders per started checkout, all separated by version.\nThe question is whether a difference is more than chance. With 6 errors out of 1,000 against 0.5 per cent nothing can be said; with 15 out of 1,000 it is clearly worse. So a minimum number of requests is needed, and a simple statistical test or at least a clear distance. It runs long enough to include different times of day. A clear deterioration goes back automatically; if it is unclear, the share stays as it is until there are more data. What is not measured, such as a hint that puts customers off, no automation will notice.'],
  ['t', 'What are feature flags, and what do you watch out for?', 'A flag is a decision in the code whose value is controlled from outside at run time. It separates deployment from release: unfinished or risky code can be in production, switched off, and be activated for the team, for a percentage, or for a country. In an incident, switching off takes seconds.\nI watch for: evaluation once per request, so that behaviour does not change in the middle; a stable percentage by hash of flag and user; a safe default if the flag service is away; tests for both sides. Each flag has an owner and an end date, because old flags multiply the possible states and are untested paths. Permissions and long-term configuration are another kind and should be separated from release flags. Changes to flags are changes to production, so they are logged and appear in the dashboards.'],
  ['t', 'How do you change a database schema without interruption?', 'With expand and contract over several releases. For a renamed column: first add the new one as optional, which the old code does not notice. Then the code writes both and reads the old one. In portions I fill in the existing rows. Then the code reads the new column but still writes both, so that a rollback finds complete data. Later it writes only the new one, and at the very end the old column is removed.\nNeighbouring releases are compatible in both directions. In addition I watch for locks: creating an index concurrently, constraints first as not valid and checked later, short lock timeouts, no update of millions of rows in one transaction. Migrations run separately from the start of the application if they take long. That is more work than a rename, but it is spread over quiet days instead of being concentrated in one night.'],
  ['t', 'Rollback or fix forward?', 'As a rule I go back. If the metrics have become worse since a release, undoing is the quickest way to end the damage, and it does not require understanding the cause. A repair under pressure is a new, untested change, and “two minutes” usually become more.\nForward makes sense when the way back is closed, for example because data have been written in a new format or a migration cannot be undone, or when the repair is only switching off a flag. So that back remains possible, I plan for it: compatible schema, old images available, messages readable by both versions, and a practised procedure. For every release I know the point from which it is no longer possible, and delay this step until the version has proved itself. After the rollback comes the analysis, with a test that would have found the error.'],
  ['t', 'What is a shadow deployment good for?', 'The new version gets a copy of real requests, but its answers are discarded or only compared. This way I test performance and correctness with real data and real load without a user being affected. It suits rewritten logic, such as a new price calculation or search, or changing a database, where I compare the results of both queries.\nThe important thing is to rule out side effects: no emails, no payments, no writes in the common database, or only into a copy. The additional load on shared systems must be bearable, so one often starts with a sample. Differences are recorded and evaluated by category, because some are intended or are improvements. Afterwards a canary usually follows, since shadow traffic does not show how users react. The comparison is switched off again when it is no longer needed.'],
  ['t', 'Why do frequent small releases reduce risk?', 'A small change is easier to understand, to review and to test. If something goes wrong, the search is short, because only few lines are in question, and undoing hits no other features. With a large quarterly release, hundreds of changes come together, their interactions have never been tested, and nobody wants to go back, as so much depends on it.\nIn addition there is practice: whoever delivers ten times a day has automated and quick procedures, including the way back; whoever delivers four times a year does it by hand and nervously. The investigations by DORA confirm that teams with high frequency have lower failure rates and recover faster. Preconditions are a fast pipeline, good observability, flags for unfinished things, and compatible interfaces. A freeze before Christmas, by contrast, often only creates a large, risky release in January.'],
  ['t', 'How do you handle consumers and scheduled jobs with blue-green or canary?', 'Routers only control incoming requests. Consumers of queues and scheduled jobs become active as soon as an instance starts. With blue-green the new environment would process messages before the switch, and with a canary of 5 per cent the consumer takes a share according to its partitions, not the weight. So these parts must be controlled separately.\nPossibilities: run consumers as a separate deployment with their own rollout; start them in a paused state and activate them with a flag or on the switch; for Kafka use the same consumer group so that messages are not processed twice, and accept the rebalancing. Jobs get a lock, so that only one version executes them. Messages must remain readable in both directions, as the old version may receive those written by the new. And all processing is idempotent, since double processing cannot be ruled out during a change.'],
  ['t', 'How do you calculate a stable percentage for a feature flag?', 'I form a hash from the name of the flag and the id of the user, take it modulo 100 and get a bucket from 0 to 99. The flag is on if the bucket is less than the percentage. This is deterministic: the same user gets the same decision on every server, without storage. When the percentage is increased, everybody who was in stays in, and going down they leave in reverse order.\nThe name of the flag in the hash ensures that it is not always the same people who are affected. The hash must distribute well; the hashCode of strings is weak for similar ids, better Murmur or SHA-256, and floorMod because of negative numbers. For anonymous visitors I use a cookie id, for business customers the company, so that colleagues see the same. For fine steps one takes 10,000 buckets instead of 100.'],
  ['t', 'What belongs in a release plan for a risky change?', 'What changes and why, in two sentences. The order of recipients: team, small percentage, larger regions, everyone, with a minimum time per step. The signals by which I recognise success and failure, with limits, technical and business, and a link to the dashboard. The way back: which action, how long, by whom, tried out when.\nThen the point of no return and what is done before it, for example a backup. Dependencies: other teams, partners, order of services, migrations. Who is present, and who informs whom. A favourable time, that is with people at their desks and not before a weekend. And the cleaning up: removing the flag, old column, old code, with a date. Much of this is done by the platform for ordinary releases; for risky ones an hour spent on writing it down is cheap.'],
  ['c', 'Percentage flag', 'Write `class Flag` with `Flag(String name, int percent, Set<String> always, Set<String> never)` and `boolean on(String user)`: `never` wins over `always`, then the bucket `floorMod((name + ":" + user).hashCode(), 100) < percent` decides. `Flag withPercent(int p)` returns a new flag; values outside 0–100 → `IllegalArgumentException` (also in the constructor).', `import java.util.*;
class Flag {
    Flag(String name, int percent, Set<String> always, Set<String> never) { }
    boolean on(String user) { return false; }
    Flag withPercent(int p) { return this; }
}`, `Flag f = new Flag("x", 0, Set.of("ana", "ben"), Set.of("ben"));
check(f.on("ana"), "always"); check(!f.on("ben"), "never wins"); check(!f.on("eva"), "0 %");
Flag all = f.withPercent(100); check(all.on("eva"), "100 %"); check(!all.on("ben"), "never also at 100 %"); check(!f.on("eva"), "the old flag is unchanged");
int five = 0, both = 0; Flag a = f.withPercent(5), b = f.withPercent(30);
for (int i = 0; i < 2000; i++) { String u = "u" + i * 7919; if (a.on(u)) { five++; if (b.on(u)) both++; } }
check(five > 0, "somebody is in"); checkEq(five, both, "whoever was in stays in");
boolean refused = false; try { f.withPercent(101); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "101 %");`, `import java.util.*;
class Flag {
    private final String name; private final int percent; private final Set<String> always, never;
    Flag(String name, int percent, Set<String> always, Set<String> never) {
        if (percent < 0 || percent > 100) throw new IllegalArgumentException("percent " + percent);
        this.name = name; this.percent = percent; this.always = Set.copyOf(always); this.never = Set.copyOf(never);
    }
    boolean on(String user) {
        if (never.contains(user)) return false;
        return always.contains(user) || Math.floorMod((name + ":" + user).hashCode(), 100) < percent;
    }
    Flag withPercent(int p) { return new Flag(name, p, always, never); }
}`],
  ['c', 'Canary controller', 'Write `class Steps` with `Steps(int... weights)`, `int weight()` (first the first weight), and `void report(int errors, int requests)`: with fewer than 100 requests nothing happens; error rate above 2 % → weight 0 for ever; otherwise the next weight, at the end the last one remains.', `class Steps {
    Steps(int... weights) { }
    int weight() { return 100; }
    void report(int errors, int requests) { }
}`, `Steps s = new Steps(5, 50, 100);
checkEq(5, s.weight(), "start"); s.report(0, 99); checkEq(5, s.weight(), "too few requests");
s.report(2, 100); checkEq(50, s.weight(), "exactly 2 % is permitted"); s.report(0, 1000); s.report(0, 1000); checkEq(100, s.weight(), "end");
Steps t = new Steps(5, 100); t.report(3, 100); checkEq(0, t.weight(), "stopped"); t.report(0, 1000); checkEq(0, t.weight(), "for ever");
Steps u = new Steps(5, 100); u.report(50, 60); checkEq(5, u.weight(), "even then too few");`, `class Steps {
    private final int[] weights;
    private int at;
    private boolean stopped;
    Steps(int... weights) { this.weights = weights.clone(); }
    int weight() { return stopped ? 0 : weights[at]; }
    void report(int errors, int requests) {
        if (stopped || requests < 100) return;
        if (errors * 100 > requests * 2) stopped = true;
        else at = Math.min(at + 1, weights.length - 1);
    }
}`],
  ['c', 'Compare in the shadow', 'Write `class Shadow<I, O>` with `Shadow(Function<I, O> old, Function<I, O> neu)`, `O call(I in)` and `List<String> differences()`. `call` always returns the result of the old function (or its exception). The new one is called as well; if its result is different, `"in: old != new"` is recorded, for an exception `"in: failed X"` with the simple class name. If the old one throws, the new one is not called.', `import java.util.*;
import java.util.function.Function;
class Shadow<I, O> {
    final Function<I, O> neu;
    Shadow(Function<I, O> old, Function<I, O> neu) { this.neu = neu; }
    O call(I in) { return neu.apply(in); }
    List<String> differences() { return List.of(); }
}`, `Shadow<Integer, Integer> s = new Shadow<>(x -> { if (x < 0) throw new IllegalArgumentException(); return x * 2; }, x -> { if (x == 3) throw new IllegalStateException("bug"); return x + x + (x > 9 ? 1 : 0); });
checkEq(4, s.call(2), "same"); checkEq(20, s.call(10), "the old result counts"); checkEq(6, s.call(3), "an exception of the new one does no harm");
boolean thrown = false; try { s.call(-1); } catch (IllegalArgumentException e) { thrown = true; }
check(thrown, "an exception of the old one is passed on");
checkEq(List.of("10: 20 != 21", "3: failed IllegalStateException"), s.differences(), "recorded");`, `import java.util.*;
import java.util.function.Function;
class Shadow<I, O> {
    private final Function<I, O> old, neu;
    private final List<String> differences = new ArrayList<>();
    Shadow(Function<I, O> old, Function<I, O> neu) { this.old = old; this.neu = neu; }
    O call(I in) {
        O result = old.apply(in);
        try {
            O other = neu.apply(in);
            if (!Objects.equals(result, other)) differences.add(in + ": " + result + " != " + other);
        } catch (RuntimeException e) { differences.add(in + ": failed " + e.getClass().getSimpleName()); }
        return result;
    }
    List<String> differences() { return List.copyOf(differences); }
}`],
],
'terraform': [
  ['m', 'What is Infrastructure as Code?', ['Scripts that open the console', 'Infrastructure described in versioned files from which it is created', 'Documentation in a wiki', 'A programming language for servers'], 1, 'Repeatable, reviewable, traceable.'],
  ['m', 'What does a provider do?', ['It translates resources into calls to an API', 'It stores the state', 'It pays the bill', 'It checks the format'], 0, 'There is one for each cloud and for many services.'],
  ['m', 'What is the difference between `resource` and `data`?', ['None', '`data` is faster', '`resource` is managed, `data` only read', '`data` stores files'], 2, 'A data source never creates anything.'],
  ['m', 'How does Terraform determine the order?', ['By file name', 'From top to bottom', 'At random', 'From the references between resources'], 3, 'They form a graph without cycles.'],
  ['m', 'What is in the state?', ['Only the names of files', 'The assignment of code to real resources with their attributes', 'The source code', 'The bill'], 1, 'Without it Terraform would create everything anew.'],
  ['m', 'Why must access to the state be strictly limited?', ['It contains secrets in plain text', 'It is very large', 'It is slow', 'Because of the licence'], 0, '`sensitive` hides only the display.'],
  ['m', 'What prevents two people from applying at the same time?', ['Git', 'The provider', 'The lock of the backend', 'Nothing can prevent it'], 2, 'With S3 since 1.11 by use_lockfile.'],
  ['m', 'What does `# forces replacement` mean?', ['The value is ignored', 'An update in place', 'A warning without effect', 'The resource is deleted and created anew'], 3, 'The attribute cannot be changed afterwards.'],
  ['m', 'What does `terraform plan` change in the cloud?', ['Everything that differs', 'Nothing', 'Only tags', 'Only the state in the cloud'], 1, 'It only reads and calculates.'],
  ['m', 'Why save the plan with `-out` and apply this file?', ['Then exactly what was reviewed is executed', 'It is faster', 'It saves the state', 'Otherwise apply does not work'], 0, 'Without a file a new plan is calculated.'],
  ['m', '`apply` fails after 3 of 5 resources. What is the state of things?', ['Everything has been undone', 'The state is lost', 'Three exist and are in the state', 'All five exist'], 2, 'After the repair, apply does the rest.'],
  ['m', 'What is drift?', ['A slow network', 'An outdated provider', 'A cycle in the graph', 'Reality differs from the code, for example through changes by hand'], 3, 'The next apply undoes the manual change.'],
  ['m', 'What does exit code 2 of `plan -detailed-exitcode` mean?', ['Error', 'There are differences', 'Everything is the same', 'Cancelled'], 1, '0 means no changes, 1 an error.'],
  ['m', 'You rename a resource in the code only. How do you avoid deleting and creating?', ['With a `moved` block', 'With `depends_on`', 'With `sensitive`', 'That is not possible'], 0, 'It tells Terraform that both names mean the same thing.'],
  ['m', 'How do you take over a database that was created by hand?', ['Delete and create it anew', 'Edit the state in an editor', 'With an `import` block', 'With a data source and hope'], 2, 'Afterwards the plan should show no changes.'],
  ['m', 'Why `for_each` rather than `count` for several similar resources?', ['It is shorter', '`count` is deprecated', '`count` works only with 10', 'With count, removing one entry shifts the numbers of the others'], 3, 'Names stay stable, positions do not.'],
  ['m', 'What does `prevent_destroy = true` do?', ['It protects from hackers', 'A plan that would delete the resource fails', 'It makes backups', 'It locks the console'], 1, 'In addition switch on the cloud’s deletion protection.'],
  ['m', 'What is the advantage of write-only arguments (1.11)?', ['The value does not end up in the state', 'They are faster', 'They need no provider', 'They are shorter'], 0, 'For example password_wo for databases.'],
  ['m', 'How should environments be separated?', ['By comments', 'All in one state', 'By directories with their own state and a common module', 'By different programming languages'], 2, 'So a mistake in test cannot hit production.'],
  ['m', 'What is OpenTofu?', ['A graphical interface', 'A provider', 'A module collection', 'The open continuation of Terraform under the Linux Foundation'], 3, 'It arose after the change of licence in 2023.'],
  ['o', `Map<String, String> code = Map.of("size", "medium"), real = Map.of("size", "large");
System.out.println(code.equals(real) ? "No changes" : "~ size " + real.get("size") + " -> " + code.get("size"));`, ['~ size large -> medium', '~ size medium -> large', 'No changes', '-/+ size'], 0, 'The code wins, so the manual change is undone.'],
  ['o', `Set<String> code = new TreeSet<>(Set.of("db", "net")), state = new TreeSet<>(Set.of("net", "old"));
Set<String> add = new TreeSet<>(code); add.removeAll(state);
Set<String> destroy = new TreeSet<>(state); destroy.removeAll(code);
System.out.println("+" + add + " -" + destroy);`, ['+[old] -[db]', '+[db, net] -[old]', '+[db] -[old]', '+[] -[old]'], 2, 'In the code but not in the state: create; the other way round: delete.'],
  ['o', `List<String> names = new ArrayList<>(List.of("a", "b", "c"));
names.remove(0);
for (int i = 0; i < names.size(); i++) System.out.print("bucket[" + i + "]=" + names.get(i) + " ");`, ['bucket[1]=b bucket[2]=c ', 'bucket[0]=a bucket[1]=b ', 'bucket[0]=b bucket[2]=c ', 'bucket[0]=b bucket[1]=c '], 3, 'With count all numbers move up, and every bucket would change.'],
  ['o', `Map<String, List<String>> needs = new TreeMap<>(Map.of("db", List.of("subnet"), "subnet", List.of("net"), "net", List.of()));
List<String> order = new ArrayList<>();
while (order.size() < needs.size())
    for (var e : needs.entrySet())
        if (!order.contains(e.getKey()) && order.containsAll(e.getValue())) order.add(e.getKey());
System.out.println(order);`, ['[db, net, subnet]', '[net, subnet, db]', '[subnet, net, db]', '[net, db, subnet]'], 1, 'Whoever has no open dependencies comes first.'],
  ['o', `int add = 1, change = 0, destroy = 1;
String text = "Plan: " + add + " to add, " + change + " to change, " + destroy + " to destroy.";
System.out.println(destroy > 0 ? "second approval" : text);`, ['second approval', 'Plan: 1 to add, 0 to change, 1 to destroy.', '1', 'No changes.'], 0, 'Everything that deletes needs a second look.'],
  ['o', `int code = 2;
System.out.println(switch (code) { case 0 -> "same"; case 2 -> "drift"; default -> "error"; });`, ['same', 'error', 'drift', '2'], 2, 'The convention of plan -detailed-exitcode.'],
  ['o', `List<String> created = new ArrayList<>();
try {
    for (String r : List.of("net", "subnet", "db")) {
        if (r.equals("db")) throw new IllegalStateException("quota");
        created.add(r);
    }
} catch (IllegalStateException e) { System.out.println(e.getMessage() + " " + created); }`, ['quota []', 'quota [net, subnet, db]', '[net, subnet]', 'quota [net, subnet]'], 3, 'No transaction: what was created remains.'],
  ['o', `Map<String, String> state = new TreeMap<>(Map.of("db", "db-7XK2"));
state.put("shop", state.remove("db"));
System.out.println(state);`, ['{db=db-7XK2}', '{shop=db-7XK2}', '{db=null, shop=db-7XK2}', '{shop=null}'], 1, 'That is what `moved` does: other name, same real id.'],
  ['o', `Set<String> immutable = Set.of("engine", "identifier");
for (String changed : List.of("tags", "engine"))
    System.out.print((immutable.contains(changed) ? "-/+" : "~") + " ");`, ['~ -/+ ', '-/+ ~ ', '~ ~ ', '-/+ -/+ '], 0, 'Only unchangeable attributes force a replacement.'],
  ['o', `String lock = null;
List<String> out = new ArrayList<>();
for (String who : List.of("ana", "ben")) {
    if (lock == null) { lock = who; out.add(who + " applies"); } else out.add(who + " waits for " + lock);
}
System.out.println(out);`, ['[ana applies, ben applies]', '[ana waits for ben, ben applies]', '[ana applies, ben waits for ana]', '[ana applies]'], 2, 'The lock admits one at a time.'],
  ['o', `Map<String, String> before = new HashMap<>(Map.of("a", "1"));
int changes = 0;
for (int run = 0; run < 2; run++)
    if (!"2".equals(before.put("a", "2"))) changes++;
System.out.println(changes);`, ['0', '2', 'null', '1'], 3, 'The second run finds nothing to do: idempotent.'],
  ['o', `String version = "~> 6.0";
System.out.println(List.of("6.0.1", "6.9.0", "7.0.0").stream().filter(v -> v.startsWith("6.")).toList() + " for " + version);`, ['[6.0.1] for ~> 6.0', '[6.0.1, 6.9.0] for ~> 6.0', '[6.0.1, 6.9.0, 7.0.0] for ~> 6.0', '[7.0.0] for ~> 6.0'], 1, 'The last named position may rise, the major version may not.'],
  ['t', 'What is the Terraform state, and why is it critical?', 'The state records which resource in the code corresponds to which real object, with its id and all attributes. Terraform compares code, state and reality in order to calculate a plan. If the state is lost, Terraform knows nothing about existing resources and wants to create everything again; if two people work with different copies, they overwrite each other.\nSo it is stored in a remote backend with locking, encryption and versioning, for example S3 with a lock file. It contains passwords and keys in plain text, even if variables are marked as sensitive. Few people and roles may read it. I keep states small, per application and environment, which limits damage and accelerates plans. I never edit it by hand but use blocks such as moved, import and removed.'],
  ['t', 'How do you read a Terraform plan in a review?', 'From the back: first the summary, and there the number of deletions. Each line with minus or minus/plus must be explained, since a replacement of a database, a disk or an address means data loss or interruption. Behind the attribute is “forces replacement”; often it is a harmless-looking name.\nThen I look at security: openings to 0.0.0.0/0, public buckets, permissions with stars. Then changes that trigger a restart, and costs. If the plan is long because of a provider update or tags, I ask for a separate pull request, because the important line gets lost otherwise. The pipeline should put deletions at the top and demand a second approval. Finally I make sure that exactly this saved plan is applied and not a new one calculated later.'],
  ['t', 'What is drift, and how do you deal with it?', 'Drift is a difference between the code and reality, usually from a change by hand in the console, sometimes from automatic mechanisms such as an autoscaler. It is dangerous because the next apply undoes the change without anyone expecting it, possibly weeks later and in connection with something quite different.\nI find it with a nightly plan with detailed exit codes that reports differences. Then a decision follows: take the change over into the code or remove it. Attributes that others are allowed to change go into ignore_changes, such as the desired number of instances. The best prevention is that people have only read rights in production and changes run through the pipeline. For emergencies there is access with a log, and part of the emergency procedure is to add the change to the code on the following day.'],
  ['t', 'How do you structure Terraform code for several environments and teams?', 'Common building blocks are modules with versions, such as “PostgreSQL as we operate it”, including encryption, backup and alerts. They offer few variables and embody decisions. Each environment has its own directory with its own state and backend that calls the modules with its values. So it is visible what differs, and an error in test does not reach production.\nI cut states by application and speed of change: network and cluster change rarely and belong to the platform team, a queue belongs to the service that uses it. They are connected by data sources or published values, not by one huge state. Workspaces I use at most for short-lived copies, since a wrong selection is not visible in the code. Module versions are raised in test first and then in production, by pull request.'],
  ['t', 'How do you keep secrets out of Terraform?', 'First: no values in the code or in tfvars files that are in Git. `sensitive` only prevents them from being displayed; they are in the state all the same. So I avoid Terraform knowing the secret at all: the cloud generates the database password itself and stores it in its secret store, and the application gets the right to read it.\nIf a value has to pass through, since 1.10 there are ephemeral values that are not stored, and since 1.11 write-only arguments that go to the provider without appearing in the state. The state is encrypted nevertheless and readable by few. For the login of Terraform itself I use OIDC from the pipeline with short-lived rights instead of stored keys; the role for plan can only read. If a secret has ended up in the state or in Git, it must be changed.'],
  ['t', '`terraform apply` ends with an error halfway. What now?', 'No panic: Terraform is not transactional, but it remembers. Resources created before the error exist and are in the state; the one that failed may be marked as tainted and is then created again next time. I read the error message, which usually comes from the cloud API: quota, missing permission, name already used, dependency still being created.\nI repair the cause and run plan again. It shows only the remaining part, and then I apply. If the process was aborted hard, a lock may remain; I make sure that really nobody is working before I remove it with force-unlock. If a resource exists but is not in the state, I take it over with import. I do not delete by hand what was created, since that only produces the next difference. And I check whether an application depends on the unfinished part.'],
  ['t', 'Where do you draw the line between Terraform and Kubernetes tools?', 'Terraform manages what the cloud provides and what changes seldom: network, cluster, node groups, databases, buckets, permissions, DNS zones. What runs inside the cluster changes many times a day and is better handled by Helm or Kustomize with GitOps, since a controller there continuously compares and repairs, while Terraform only acts when called.\nTechnically Terraform can create Kubernetes objects, but this leads to problems: the provider needs a cluster that perhaps is only created in the same run, and two tools fight over the same fields, such as the number of replicas with an autoscaler. The handover takes place at a clear point: Terraform creates the cluster, the identity for workloads and the GitOps tool; from then on the tool takes over. Values such as the address of the database are passed on through the secret store.'],
  ['t', 'Terraform, OpenTofu, Pulumi or CDK: how do you choose?', 'Terraform has the widest distribution, providers for almost everything, and many people who know it. Its licence since 2023 is no longer open in the strict sense, but this rarely matters for users. OpenTofu is the open continuation with nearly the same language and its own additions such as encryption of the state; for companies with a preference for open source it is the natural choice.\nPulumi and the CDK use programming languages, also Java. This is pleasant for developers, allows tests and types, but it also allows complicated abstractions, and the actual result is less visible in the code. The CDK is tied to AWS. I would decide according to the people who will operate it, and choose one tool for the company. More important than the choice is discipline: remote state, reviews of the plan, small states, nobody applies by hand.'],
  ['t', 'How do you introduce Infrastructure as Code when everything was created by hand?', 'Step by step and without a new start. First I take new things into Terraform and define backend, structure and pipeline with them. Then existing resources, beginning with those that change often or that we would have to rebuild quickly. For this I write import blocks and have a first version of the code generated, clean it up, and am finished when the plan reports no changes.\nMeanwhile everything holding data gets prevent_destroy and deletion protection. After that, write access in the console is withdrawn step by step, so that the code remains true. A nightly plan reports differences. As proof I build a second environment from the same code: only then does it show what is missing. Not everything has to be taken over; old things that will be switched off soon stay as they are, documented in one place.'],
  ['t', 'What does a pipeline for Terraform look like?', 'In the pull request: check format, validate, lint, search for insecure settings, then a plan with a role that can only read. The result appears as a comment, deletions at the top. A reviewer approves plan and code. After the merge, the plan is calculated, saved and applied, in production with a further approval; the lock of the backend prevents simultaneous runs.\nThe login uses OIDC, so there are no keys stored. The lock file for providers is in the repository, and updates to it come as separate pull requests by a bot. Every night a run without changes reports drift. For modules there are tests that create resources in a separate account and delete them again. Nobody applies from a laptop; for emergencies there is a described exception. Thus the history in Git corresponds to what happened in the cloud.'],
  ['c', 'Calculate a plan', 'Write `class Plan` with `static List<String> of(Map<String, Map<String, String>> code, Map<String, Map<String, String>> state, Set<String> immutable)`: sorted by resource name `"+ x"` (only in the code), `"- x"` (only in the state), `"~ x"` (attributes differ), `"-/+ x"` (at least one different attribute is in `immutable`). Also attributes that exist on one side only count as different. Equal: no entry.', `import java.util.*;
class Plan {
    static List<String> of(Map<String, Map<String, String>> code, Map<String, Map<String, String>> state, Set<String> immutable) { return List.of(); }
}`, `var state = Map.of("db", Map.of("engine", "pg", "size", "m"), "net", Map.of("cidr", "10"), "old", Map.of("a", "1"));
var code = Map.of("db", Map.of("engine", "mysql", "size", "m"), "net", Map.of("cidr", "10", "tag", "x"), "queue", Map.of("b", "2"));
checkEq(List.of("-/+ db", "~ net", "- old", "+ queue"), Plan.of(code, state, Set.of("engine")), "all four kinds");
checkEq(List.of(), Plan.of(state, state, Set.of("engine")), "idempotent");
checkEq(List.of("~ db"), Plan.of(Map.of("db", Map.of()), Map.of("db", Map.of("size", "m")), Set.of("engine")), "attribute removed");`, `import java.util.*;
class Plan {
    static List<String> of(Map<String, Map<String, String>> code, Map<String, Map<String, String>> state, Set<String> immutable) {
        Set<String> names = new TreeSet<>(code.keySet());
        names.addAll(state.keySet());
        List<String> out = new ArrayList<>();
        for (String n : names) {
            var want = code.get(n); var is = state.get(n);
            if (is == null) out.add("+ " + n);
            else if (want == null) out.add("- " + n);
            else if (!want.equals(is)) {
                Set<String> keys = new HashSet<>(want.keySet());
                keys.addAll(is.keySet());
                boolean replace = keys.stream().anyMatch(k -> immutable.contains(k) && !Objects.equals(want.get(k), is.get(k)));
                out.add((replace ? "-/+ " : "~ ") + n);
            }
        }
        return out;
    }
}`],
  ['c', 'Order of deletion', 'Write `class Order` with `static List<String> create(Map<String, Set<String>> needs)` (dependencies first; among those possible at the same time alphabetically: always take the **smallest** possible name next) and `static List<String> destroy(Map<String, Set<String>> needs)` (exactly the reverse). A cycle → `IllegalStateException`.', `import java.util.*;
class Order {
    static List<String> create(Map<String, Set<String>> needs) { return new ArrayList<>(new TreeSet<>(needs.keySet())); }
    static List<String> destroy(Map<String, Set<String>> needs) { return create(needs); }
}`, `Map<String, Set<String>> n = Map.of("db", Set.of("subnet", "fw"), "subnet", Set.of("net"), "fw", Set.of("net"), "net", Set.of(), "bucket", Set.of());
checkEq(List.of("bucket", "net", "fw", "subnet", "db"), Order.create(n), "create");
checkEq(List.of("db", "subnet", "fw", "net", "bucket"), Order.destroy(n), "destroy");
boolean refused = false; try { Order.create(Map.of("a", Set.of("b"), "b", Set.of("a"))); } catch (IllegalStateException e) { refused = true; }
check(refused, "cycle");`, `import java.util.*;
class Order {
    static List<String> create(Map<String, Set<String>> needs) {
        List<String> out = new ArrayList<>();
        TreeSet<String> open = new TreeSet<>(needs.keySet());
        while (!open.isEmpty()) {
            String next = open.stream().filter(n -> out.containsAll(needs.get(n))).findFirst().orElseThrow(() -> new IllegalStateException("cycle"));
            open.remove(next);
            out.add(next);
        }
        return out;
    }
    static List<String> destroy(Map<String, Set<String>> needs) {
        List<String> out = create(needs);
        Collections.reverse(out);
        return out;
    }
}`],
  ['c', 'State lock', 'Write `class StateLock` with `boolean lock(String who, long now)`, `void unlock(String who)` and `Optional<String> owner(long now)`. A lock is valid for 100 time units (up to and excluding `start + 100`); after that another may take it. The owner may lock again, which renews the time. Unlocking by somebody who does not hold it → `IllegalStateException`.', `import java.util.*;
class StateLock {
    boolean lock(String who, long now) { return true; }
    void unlock(String who) { }
    Optional<String> owner(long now) { return Optional.empty(); }
}`, `StateLock l = new StateLock();
check(l.lock("ana", 0), "free"); check(!l.lock("ben", 99), "occupied"); checkEq(Optional.of("ana"), l.owner(99), "owner");
check(l.lock("ana", 50), "renew"); check(!l.lock("ben", 120), "valid until 149"); check(l.lock("ben", 150), "expired");
boolean refused = false; try { l.unlock("ana"); } catch (IllegalStateException e) { refused = true; }
check(refused, "ana no longer holds it"); checkEq(Optional.of("ben"), l.owner(151), "still ben");
l.unlock("ben"); checkEq(Optional.empty(), l.owner(152), "free again"); check(l.lock("ana", 153), "and again");`, `import java.util.*;
class StateLock {
    private String who;
    private long until;
    synchronized boolean lock(String who, long now) {
        if (this.who != null && now < until && !this.who.equals(who)) return false;
        this.who = who;
        until = now + 100;
        return true;
    }
    synchronized void unlock(String who) {
        if (!who.equals(this.who)) throw new IllegalStateException(who + " does not hold the lock");
        this.who = null;
    }
    synchronized Optional<String> owner(long now) { return who != null && now < until ? Optional.of(who) : Optional.empty(); }
}`],
],
'gitops': [
  ['m', 'What is the source of truth in GitOps?', ['The cluster', 'The Git repository with the desired state', 'The pipeline', 'The registry'], 1, 'Deviations in the cluster are errors.'],
  ['m', 'Which of these is a principle of GitOps?', ['Continuous reconciliation by an agent', 'One branch per environment', 'Deployments only at night', 'Manual approval of each pod'], 0, 'In addition: declarative, versioned, pulled.'],
  ['m', 'What does “pull” mean here?', ['Developers fetch images', 'The pipeline fetches the cluster', 'An agent in the cluster fetches the desired state', 'Users download a file'], 2, 'So no access to the cluster is needed from outside.'],
  ['m', 'Which security advantage does pull have?', ['Images are encrypted', 'Git is not needed', 'Passwords disappear', 'The pipeline needs no write access to the cluster'], 3, 'A hacked pipeline cannot act directly in production.'],
  ['m', 'What does `OutOfSync` in Argo CD mean?', ['The pods crash', 'Cluster and Git differ', 'Git is not reachable', 'The clock is wrong'], 1, 'Whether it works is told by the health state.'],
  ['m', 'Can an application be Synced and Degraded at the same time?', ['Yes, if Git itself contains the error', 'No', 'Only with Flux', 'Only during the start'], 0, 'For example an image that crashes at start.'],
  ['m', 'What does `selfHeal` do?', ['It restarts crashed pods', 'It repairs the code', 'It undoes manual changes in the cluster', 'It reverts commits'], 2, 'Crashed pods are the kubelet’s matter.'],
  ['m', 'What does `prune` do?', ['It removes old images', 'It compresses Git', 'It limits logs', 'It deletes objects that no longer exist in Git'], 3, 'So protect everything that holds data.'],
  ['m', 'Why does the configuration have its own repository?', ['Git allows no YAML next to Java', 'Changes of configuration should not build an image, and rights can be separated', 'It is faster', 'Because of the licence'], 1, 'And the commit with the new tag does not start the pipeline again.'],
  ['m', 'Why directories instead of branches per environment?', ['They can be compared easily and do not drift apart', 'Branches are slow', 'Argo CD knows no branches', 'Directories are encrypted'], 0, 'diff shows immediately what differs.'],
  ['m', 'What happens with `kubectl rollout undo` when the agent self-heals?', ['The rollback stays', 'The cluster stops', 'The agent restores the state from Git', 'Git is changed too'], 2, 'So the way back is git revert.'],
  ['m', 'How does a version get to production with GitOps?', ['By a new build', 'By copying the pods', 'By SSH', 'By a pull request that enters the tested tag for production'], 3, 'The same digest, one directory further.'],
  ['m', 'What is a PreSync hook good for?', ['Sending emails', 'A migration that must succeed before the rollout', 'Building images', 'Deleting logs'], 1, 'If it fails, the sync is stopped.'],
  ['m', 'What do sync waves determine?', ['The order in which objects are applied', 'The share of traffic', 'The number of pods', 'The time of day'], 0, 'Smaller numbers first, waiting until healthy.'],
  ['m', 'Which way of handling secrets fits GitOps?', ['base64 in the repository', 'A private repository with plain text', 'A reference in Git, the value in a secret store', 'Sending them by chat'], 2, 'With External Secrets, for example.'],
  ['m', 'Git is down. What happens to production?', ['It stops', 'The pods are deleted', 'It goes back to the first version', 'It keeps running; only changes are not possible'], 3, 'The agent works with the last known state.'],
  ['m', 'How do you act by hand in an emergency?', ['Delete the agent', 'Pause the sync of this one application and enter the change in Git afterwards', 'Not at all', 'Switch off Git'], 1, 'And monitor how long the pause lasts.'],
  ['m', 'What is an ApplicationSet?', ['It generates applications from a pattern, for example one per directory or pull request', 'A backup', 'A group of users', 'A Helm chart'], 0, 'Practical for many services and preview environments.'],
  ['m', 'HPA and `replicas: 3` in Git. What is the problem?', ['None', 'The HPA is faster', 'Agent and HPA keep overwriting each other', 'Git rejects it'], 2, 'Leave the field out or ignore the difference.'],
  ['m', 'What does the right to merge into `env/prod` mean?', ['Only the right to comment', 'Read access to production', 'Nothing special', 'Practically write access to production'], 3, 'So protect the branch and demand reviews.'],
  ['o', `Map<String, Integer> git = Map.of("shop", 3), cluster = new HashMap<>(Map.of("shop", 5));
boolean selfHeal = true;
if (!cluster.equals(git) && selfHeal) cluster.putAll(git);
System.out.println(cluster);`, ['{shop=3}', '{shop=5}', '{shop=8}', '{}'], 0, 'The manual change is undone.'],
  ['o', `Set<String> git = Set.of("a"), cluster = new TreeSet<>(Set.of("a", "b", "disk")), keep = Set.of("disk");
cluster.removeIf(x -> !git.contains(x) && !keep.contains(x));
System.out.println(cluster);`, ['[a]', '[a, b, disk]', '[a, disk]', '[disk]'], 2, 'Prune with an exception for data.'],
  ['o', `List<String> history = new ArrayList<>(List.of("v1", "v2"));
history.add(history.get(history.size() - 2));          // git revert
System.out.println(history + " " + history.get(history.size() - 1));`, ['[v1] v1', '[v1, v2] v1', '[v2, v1] v1', '[v1, v2, v1] v1'], 3, 'A revert is a new commit; the history stays complete.'],
  ['o', `TreeMap<Integer, String> waves = new TreeMap<>(Map.of(0, "shop", -1, "migration", 1, "smoke"));
System.out.println(waves.values());`, ['[shop, migration, smoke]', '[migration, shop, smoke]', '[smoke, shop, migration]', '[shop, smoke, migration]'], 1, 'Sorted by wave, negative numbers first.'],
  ['o', `for (String tag : List.of("git-3f9c1ab", "latest"))
    System.out.print(tag.matches("git-[0-9a-f]{7}") + " ");`, ['true false ', 'true true ', 'false false ', 'false true '], 0, 'latest does not say what is running.'],
  ['o', `String sync = "Synced", health = "Degraded";
System.out.println(sync.equals("Synced") && health.equals("Healthy") ? "good" : sync.equals("Synced") ? "error is in Git" : "difference");`, ['good', 'difference', 'error is in Git', 'Degraded'], 2, 'The cluster corresponds to Git but does not work.'],
  ['o', `List<String> done = new ArrayList<>();
for (String step : List.of("migration", "deployment", "route")) {
    done.add(step);
    if (step.equals("migration")) break;            // failed
}
System.out.println(done);`, ['[]', '[migration, deployment, route]', '[deployment, route]', '[migration]'], 3, 'The rollout never begins, the old version keeps running.'],
  ['o', `int pipelines = 14, clusters = 2;
System.out.println("push " + pipelines * clusters + " keys, pull " + 0);`, ['push 14 keys, pull 0', 'push 28 keys, pull 0', 'push 16 keys, pull 0', 'push 28 keys, pull 2'], 1, 'Each pipeline needs access to every cluster.'],
  ['o', `Map<String, String> test = new TreeMap<>(Map.of("tag", "git-bbb", "replicas", "1")), prod = new TreeMap<>(Map.of("tag", "git-aaa", "replicas", "3"));
prod.put("tag", test.get("tag"));
System.out.println(prod);`, ['{replicas=3, tag=git-bbb}', '{replicas=1, tag=git-bbb}', '{replicas=3, tag=git-aaa}', '{tag=git-bbb}'], 0, 'Only the version is carried on, not the size.'],
  ['o', `Map<String, String> git = new HashMap<>(Map.of("a", "1"));
Map<String, String> seen = Map.copyOf(git);
git.put("a", "2");
System.out.println(seen.equals(git) ? "Synced" : "OutOfSync");`, ['Synced', 'null', 'OutOfSync', 'an exception'], 2, 'A new commit makes a difference.'],
  ['o', `int replicas = 3;
StringBuilder log = new StringBuilder();
for (int round = 0; round < 2; round++) { replicas = 7; log.append("hpa7 "); replicas = 3; log.append("git3 "); }
System.out.println(log.toString().trim() + " = " + replicas);`, ['hpa7 git3 = 7', 'hpa7 hpa7 = 7', 'git3 git3 = 3', 'hpa7 git3 hpa7 git3 = 3'], 3, 'Two controllers for one field fight for ever.'],
  ['o', `int cluster = 22, operators = 8, services = 15, dns = 5;
System.out.println(cluster + operators + services + dns);`, ['45', '50', '37', '28'], 1, 'The minutes of a rebuild from the repository.'],
  ['t', 'What is GitOps?', 'A way of operating in which the desired state of the system is described declaratively in Git and an agent in the cluster continuously makes reality the same. A deployment is a commit, a rollback a revert, approval happens in a pull request, and the history is a complete log. Four principles: declarative, versioned and immutable, pulled automatically, continuously reconciled.\nThe difference from a pipeline that applies YAML from the repository is the loop: the comparison does not end after the deployment, so manual changes become visible or are undone. In addition, the pipeline needs no access to the cluster. The best-known tools are Argo CD and Flux. The greatest benefit shows in a disaster: a new cluster can be built from the repository, assuming that really everything is in it.'],
  ['t', 'Compare push-based and pull-based deployment.', 'With push the pipeline calls the cluster: simple, direct feedback, enough for one cluster and one team. But it needs far-reaching access rights that are stored outside, the API must be reachable, and after the deployment nobody watches whether the state remains.\nWith pull an agent runs inside the cluster, reads the repository and applies. No key is outside, the cluster can be closed off, several clusters fetch the same thing by themselves, and deviations are noticed. In exchange there is one more component to operate, and feedback to the pipeline is indirect: whether the rollout worked is reported by the agent through notifications. I choose pull as soon as there are several clusters or teams, or if proof of changes is required. Mixed forms on the same objects are to be avoided.'],
  ['t', 'Argo CD or Flux?', 'Both fulfil the same task and are mature projects of the CNCF. Argo CD has a very good web interface with a tree of all objects, differences and logs, its own model for users and projects, and with ApplicationSets a comfortable way of managing many applications. That suits organisations in which many developers want to see their deployments.\nFlux consists of individual controllers that are operated through Kubernetes objects, uses the RBAC of the cluster, handles Helm releases as real releases, has image automation built in, and needs fewer resources. This suits platform teams that live in YAML and serve many clusters. The decision depends less on functions than on who works with it. I would try both with a real service for a week. One should not run both for the same objects.'],
  ['t', 'What do prune and self-heal do, and which risks do they have?', 'Prune deletes objects from the cluster that have been removed from Git. Without it, remains accumulate, such as an old CronJob that still sends emails. The risk: a wrong path or a mistake when restructuring removes things that were needed. So volumes, databases and namespaces are marked as protected, large deletions need a confirmation, and the preview is part of the review.\nSelf-heal undoes changes by hand. This keeps the cluster equal to Git and ends silent deviations. The risk is surprise: in an incident somebody scales up, and the agent scales down again. So everybody must know how to pause the synchronisation of an application. Fields that others are in charge of, such as the number of replicas with an HPA, are excluded, otherwise two controllers work against each other. With these rules I switch both on.'],
  ['t', 'How do you promote a version from test to production with GitOps?', 'The pipeline builds the image once, checks and signs it, and enters the tag or digest in the directory of the test environment. The agent rolls it out there; automatic tests and metrics decide whether it is good. Then a pull request enters the same tag in the directory for production, created by a person or by a tool such as Kargo, with conditions like a minimum time without alerts.\nThe review shows precisely one changed line. After the merge the agent delivers, possibly as a canary. Nothing is built again, so what was tested runs. Environments are directories in one repository and not branches, so that differences can be compared. Configuration changes take the same path as versions. If something goes wrong, I revert the commit. The time from commit to production can be read off from the history.'],
  ['t', 'How do you do a rollback with GitOps, and what about an emergency at night?', 'The regular way is git revert of the commit that changed the version, a quick approval, and the agent restores the previous state within one or two minutes. Commands such as rollout undo or helm rollback only hold until the next comparison and confuse everyone. A feature flag is even faster if there is one.\nFor emergencies there is a described procedure: pause the synchronisation of the affected application, act by hand, announce it in the channel, and afterwards enter the state in Git and end the pause. A monitor reports paused applications after a few hours. People on call must have the right to merge, if necessary with later review. The database remains the limit: a revert does not undo a migration, so these are compatible with the previous version. All of this is practised before it is needed.'],
  ['t', 'How do you handle secrets in a GitOps repository?', 'Plain text and base64 are out of the question, also in private repositories, since the history keeps everything. My preferred way is a secret store with the External Secrets Operator: Git contains only the reference, and the operator creates the Kubernetes Secret and renews it. Changing a password does not need a commit, and access is logged in the store.\nWithout a store I use SOPS with a KMS key: values are encrypted, keys of the YAML remain readable, so differences can be reviewed; Flux decrypts by itself, Argo CD with an extension. Sealed Secrets are the simplest but are bound to the key of one cluster, which must be backed up. In all cases a scanner in the pull request checks for accidentally committed secrets. If one gets through, it is changed immediately; deleting the commit is not enough.'],
  ['t', 'How do you control the order when several things belong together?', 'Argo CD has phases and waves. A PreSync hook, for example a Job with the migration, runs before everything else; if it fails, the sync ends and the old version goes on running. Within the sync, objects are applied by wave, and the next wave waits until the current one is healthy. A PostSync hook can run a smoke test. Flux uses dependsOn between Kustomizations with health checks.\nI use this for real preconditions: definitions before the objects that use them, operators before their resources, migration before the application. I do not use it to line up services in the order in which they call each other. After a node failure they start in any order anyway, so each must be able to wait for others with retries. An order that is only true at deployment hides this weakness until the worst moment.'],
  ['t', 'What has to be in place so that a cluster can really be rebuilt from Git?', 'Everything that is needed must be in the repository or be reachable from it: namespaces, operators, policies, routes, all applications with fixed versions, references to secrets. The ground, meaning network, cluster and identities, is described in Terraform. Images are in a registry outside the cluster, and data are outside as well or have a backup with a tested restore. Keys, such as the one of Sealed Secrets, are backed up separately.\nWhether it is true shows only in practice. I would perform a rebuild in a separate account twice a year, measure the time and note what was missing; the first time something always is. A report on objects that belong to no application finds things created by hand. DNS and certificates are often forgotten, and limits of providers when everything starts at once. The result is a number that one can promise: rebuilt in one hour.'],
  ['t', 'When is GitOps not worth the effort?', 'With one service, one cluster and one team, a pipeline with helm upgrade does the same with fewer parts. The agent wants to be operated, updated and secured, a second repository means additional commits, and feedback on errors is less direct. Anyone who does not use Kubernetes has less benefit too, although the ideas can partly be transferred, for instance with Terraform and a nightly comparison.\nIt becomes worthwhile with several clusters or environments that drift apart, with several teams, with requirements for proof and separation of duties, or if access from outside to the cluster is not wanted. I would introduce it with one application first and learn the way back before anything else. If a team is not yet able to build once and to version its configuration, this should come first; GitOps does not cure this but only makes it visible.'],
  ['c', 'Agent', 'Write `class Agent` with `static Map<String, String> sync(Map<String, String> git, Map<String, String> cluster, Set<String> managed, Set<String> protect)`: returns the new state of the cluster (sorted). Everything from `git` is taken over. Objects not in `git` are deleted only if they are in `managed` and **not** in `protect`. Foreign objects stay. Arguments unchanged.', `import java.util.*;
class Agent {
    static Map<String, String> sync(Map<String, String> git, Map<String, String> cluster, Set<String> managed, Set<String> protect) { return new TreeMap<>(git); }
}`, `var git = Map.of("shop", "v2", "new", "v1");
var cluster = Map.of("shop", "v1", "old", "v9", "disk", "10Gi", "foreign", "x");
var r = Agent.sync(git, cluster, Set.of("shop", "old", "disk"), Set.of("disk"));
checkEq("{disk=10Gi, foreign=x, new=v1, shop=v2}", r.toString(), "updated, created, pruned, protected, foreign");
checkEq(r, Agent.sync(git, r, Set.of("shop", "disk", "new"), Set.of("disk")), "second run changes nothing");
checkEq(4, cluster.size(), "argument unchanged");`, `import java.util.*;
class Agent {
    static Map<String, String> sync(Map<String, String> git, Map<String, String> cluster, Set<String> managed, Set<String> protect) {
        Map<String, String> out = new TreeMap<>(cluster);
        out.keySet().removeIf(n -> !git.containsKey(n) && managed.contains(n) && !protect.contains(n));
        out.putAll(git);
        return out;
    }
}`],
  ['c', 'Waves', 'Write `class Waves` with `static List<String> run(Map<String, Integer> wave, Predicate<String> healthy)`: applies the objects in order of their wave, within a wave alphabetically, and returns the names of those applied. A wave is always applied completely; if one of its objects is not healthy, the later waves do not follow.', `import java.util.*;
import java.util.function.Predicate;
class Waves {
    static List<String> run(Map<String, Integer> wave, Predicate<String> healthy) { return new ArrayList<>(new TreeSet<>(wave.keySet())); }
}`, `var w = Map.of("shop", 0, "service", 0, "migration", -1, "secret", -1, "smoke", 5);
checkEq(List.of("migration", "secret", "service", "shop", "smoke"), Waves.run(w, x -> true), "all healthy");
checkEq(List.of("migration", "secret"), Waves.run(w, x -> !x.equals("migration")), "the wave is completed, then stop");
checkEq(List.of("migration", "secret", "service", "shop", "smoke"), Waves.run(w, x -> !x.equals("smoke")), "the last one");
checkEq(List.of(), Waves.run(Map.of(), x -> true), "nothing");`, `import java.util.*;
import java.util.function.Predicate;
class Waves {
    static List<String> run(Map<String, Integer> wave, Predicate<String> healthy) {
        TreeMap<Integer, TreeSet<String>> groups = new TreeMap<>();
        wave.forEach((n, w) -> groups.computeIfAbsent(w, k -> new TreeSet<>()).add(n));
        List<String> out = new ArrayList<>();
        for (var g : groups.values()) {
            out.addAll(g);
            if (!g.stream().allMatch(healthy)) break;
        }
        return out;
    }
}`],
  ['c', 'What was running?', 'Write `class History` with `void commit(long time, String env, String tag)` (times ascending), `String running(String env, long time)` (tag at this time, `null` if none yet) and `String revert(long time, String env)`: enters the previous **different** tag of this environment as a new commit and returns it; without one → `IllegalStateException`.', `import java.util.*;
class History {
    void commit(long time, String env, String tag) { }
    String running(String env, long time) { return null; }
    String revert(long time, String env) { return null; }
}`, `History h = new History();
h.commit(10, "prod", "a"); h.commit(20, "prod", "b"); h.commit(25, "test", "c"); h.commit(30, "prod", "b");
checkEq(null, h.running("prod", 9), "before the first"); checkEq("a", h.running("prod", 19), "at 19"); checkEq("b", h.running("prod", 20), "from exactly 20");
checkEq("c", h.running("test", 99), "other environment");
checkEq("a", h.revert(40, "prod"), "the last different one"); checkEq("a", h.running("prod", 41), "after the revert"); checkEq("b", h.running("prod", 39), "history stays");
boolean refused = false; try { h.revert(50, "test"); } catch (IllegalStateException e) { refused = true; }
check(refused, "nothing before it");`, `import java.util.*;
class History {
    private final Map<String, TreeMap<Long, String>> byEnv = new HashMap<>();
    void commit(long time, String env, String tag) { byEnv.computeIfAbsent(env, k -> new TreeMap<>()).put(time, tag); }
    String running(String env, long time) {
        var e = byEnv.getOrDefault(env, new TreeMap<>()).floorEntry(time);
        return e == null ? null : e.getValue();
    }
    String revert(long time, String env) {
        var log = byEnv.getOrDefault(env, new TreeMap<>());
        String now = log.isEmpty() ? null : log.lastEntry().getValue();
        for (String tag : log.descendingMap().values()) if (!tag.equals(now)) { commit(time, env, tag); return tag; }
        throw new IllegalStateException("no earlier version for " + env);
    }
}`],
],
};
