export default {
'test-pyramid': [
  ['m', 'What does a unit test prove?', ['That one behaviour in memory gives the expected result', 'That the application starts', 'That the SQL is valid', 'That the customer is satisfied'], 0, 'It says nothing about databases, wiring or requirements.'],
  ['m', 'Which bug can a unit test with a fake repository never find?', ['A wrong discount', 'A column that is too short in the real schema', 'A missing null check', 'An off-by-one error'], 1, 'The fake shares the wrong assumption about the database.'],
  ['m', 'What is a narrow integration test?', ['A test of one class with mocks', 'A test of the whole system', 'A test of my code with exactly one real neighbour', 'A test with one assertion'], 2, 'For example a repository against a real PostgreSQL.'],
  ['m', 'What is the main argument for the shape of the pyramid?', ['Unit tests are more realistic', 'System tests are forbidden in CI', 'It looks good in reports', 'Lower tests are faster, more precise and cheaper to maintain'], 3, 'It is about the cost of a proof.'],
  ['m', '100 system tests are each stable in 98 % of the runs. How often is the whole suite green?', ['About 13 %', 'About 98 %', 'About 50 %', 'About 2 %'], 0, '0.98 to the power of 100 is about 0.13.'],
  ['m', 'What is the “ice-cream cone”?', ['Many unit tests, few UI tests', 'Many UI and manual tests, few unit tests', 'Only integration tests', 'A suite without assertions'], 1, 'The pyramid on its head: slow and imprecise.'],
  ['m', 'What is the difference between verification and validation?', ['None', 'Verification is manual', 'Verification: built right; validation: built the right thing', 'Validation is done by the compiler'], 2, 'Acceptance tests belong to validation.'],
  ['m', 'Which values does boundary value analysis choose for “free from 5000”?', ['0 and 10000', '5000 random values', 'Only 5000', '4999, 5000 and 5001'], 3, 'The values directly left and right of the edge.'],
  ['m', 'What is an equivalence class?', ['A group of inputs that the program treats alike', 'A class with equals()', 'Two tests with the same name', 'A set of equal mocks'], 0, 'One representative per class is enough.'],
  ['m', 'What does the I in FIRST stand for?', ['Integrated', 'Isolated: independent of other tests and their order', 'Incremental', 'Inherited'], 1, 'Every test must be able to run alone.'],
  ['m', 'Which Maven plugin runs classes named `*IT`?', ['Surefire', 'Compiler', 'Failsafe', 'Enforcer'], 2, 'In the phases integration-test and verify.'],
  ['m', 'Why does Failsafe not stop at once when a test fails?', ['It is a bug', 'It ignores failures', 'It repeats them three times', 'So that post-integration-test can clean up; verify then fails the build'], 3, 'Containers and servers must be stopped in any case.'],
  ['m', 'A system test finds a wrong tax rounding. What is the best reaction?', ['Write a unit test that shows it, then repair', 'Add five more system tests', 'Repair it without a test', 'Delete the system test'], 0, 'The proof belongs on the lowest level that can show the bug.'],
  ['m', 'What does a smoke test check?', ['Performance under load', 'Whether the deployed system runs at all', 'Every branch of the code', 'The security of the login'], 1, 'Short, after the deployment, and it can stop the rollout.'],
  ['m', 'What is a regression test?', ['A test at the lowest level', 'A statistical test', 'A test that guards against the return of a bug or loss of behaviour', 'A test with old Java versions'], 2, 'It is a purpose, not a level.'],
  ['m', 'What does the classic (Detroit) school regard as a unit?', ['Exactly one class', 'Exactly one method', 'One package', 'One behaviour, possibly of several real classes in memory'], 3, 'Such tests survive a refactoring better.'],
  ['m', 'For which kind of application does the “trophy” or “honeycomb” fit better than the pyramid?', ['A service with little logic that moves data between HTTP and SQL', 'A mathematics library', 'A parser', 'A pricing engine'], 0, 'There the risk lies in the boundaries.'],
  ['m', 'Which statement about Given/When/Then with Cucumber is sensible?', ['It is always better than JUnit', 'It pays off if non-programmers really read the sentences', 'It replaces unit tests', 'It works only with browsers'], 1, 'Otherwise it is one more layer without benefit.'],
  ['m', 'What does `mvn test` do with `VoucherRepositoryIT`?', ['It runs it last', 'It runs it in parallel', 'It does not run it with the default configuration', 'It reports an error'], 2, 'Surefire’s default patterns do not include IT.'],
  ['m', 'What does a decision table help with?', ['Choosing a database', 'Ordering tests', 'Measuring coverage', 'Finding all combinations of conditions'], 3, 'Each condition doubles the columns; impossible ones are removed.'],
  ['o', `int[] totals = {4999, 5000, 5001};
StringBuilder a = new StringBuilder(), b = new StringBuilder();
for (int t : totals) {
    a.append(t > 5000 ? "F" : "p");
    b.append(t >= 5000 ? "F" : "p");
}
System.out.println(a + " " + b);`, ['ppF pFF', 'pFF ppF', 'ppF ppF', 'pFF pFF'], 0, 'Only the value exactly on the boundary shows the difference.'],
  ['o', `double p = 1;
for (int i = 0; i < 100; i++) p *= 0.98;
System.out.println(Math.round(p * 100) + "%");`, ['98%', '13%', '2%', '50%'], 1, 'Independent probabilities multiply.'],
  ['o', `static String test(Runnable r) {
    try { r.run(); return "ok"; }
    catch (AssertionError e) { return "FAIL " + e.getMessage(); }
    catch (RuntimeException e) { return "ERROR " + e.getMessage(); }
}
System.out.println(test(() -> { if (1 + 1 != 2) throw new AssertionError("sum"); }));
System.out.println(test(() -> { throw new AssertionError("sum"); }));
System.out.println(test(() -> { Integer.parseInt("x"); }).startsWith("ERROR"));`, ['ok\nFAIL sum\nfalse', 'FAIL sum\nFAIL sum\ntrue', 'ok\nFAIL sum\ntrue', 'ok\nERROR sum\ntrue'], 2, 'A runner distinguishes a wrong expectation (failure) from an unexpected exception (error).'],
  ['o', `List<String> shared = new ArrayList<>();
Supplier<Boolean> testA = () -> { shared.add("a"); return shared.size() == 1; };
Supplier<Boolean> testB = () -> shared.isEmpty();
System.out.print(testB.get() + " " + testA.get() + " | ");
shared.clear();
System.out.println(testA.get() + " " + testB.get());`, ['true true | true true', 'false true | true false', 'true true | false true', 'true true | true false'], 3, 'The tests share state, so the result depends on the order: not isolated.'],
  ['o', `int conditions = 3, tests = 1;
for (int i = 0; i < conditions; i++) tests *= 2;
System.out.println(tests + " " + (1 << 10));`, ['8 1024', '6 20', '9 100', '8 100'], 0, 'n yes/no conditions give 2 to the power n columns.'],
  ['o', `long unit = 1200 * 1L, integration = 180 * 100L, system = 25 * 10_000L;
long all = unit + integration + system;
System.out.println(unit / 1000.0 + "s " + integration / 1000 + "s " + system / 1000 + "s, share of system " + system * 100 / all + "%");`, ['1.2s 18s 250s, share of system 33%', '1.2s 18s 250s, share of system 92%', '1.2s 180s 25s, share of system 12%', '12.0s 18s 250s, share of system 89%'], 1, '25 of 1405 tests need more than nine tenths of the time.'],
  ['o', `Map<String, Integer> fake = new HashMap<>();
fake.put("TEN", 10);
fake.put("TEN", 15);
System.out.println(fake.size() + " " + fake.get("TEN"));`, ['2 10', '1 10', '1 15', 'an exception'], 2, 'A map overwrites silently; a primary key in a database would refuse the second row.'],
  ['o', `static int grade(int points) {
    if (points < 0 || points > 100) return -1;
    return points >= 50 ? 1 : 0;
}
StringBuilder sb = new StringBuilder();
for (int p : new int[]{-1, 0, 49, 50, 100, 101}) sb.append(grade(p)).append(' ');
System.out.println(sb.toString().trim());`, ['-1 0 0 0 1 -1', '0 0 0 1 1 1', '-1 0 1 1 1 -1', '-1 0 0 1 1 -1'], 3, 'Six values cover both sides of all three boundaries.'],
  ['o', `String[] classes = {"PricingTest", "TestCart", "OrderTests", "VoucherIT", "Helper"};
StringBuilder fast = new StringBuilder(), slow = new StringBuilder();
for (String c : classes) {
    if (c.matches("Test.*|.*Test|.*Tests|.*TestCase")) fast.append(c.charAt(0));
    else if (c.matches("IT.*|.*IT|.*ITCase")) slow.append(c.charAt(0));
}
System.out.println(fast + " " + slow);`, ['PTO V', 'PTOV H', 'PO TV', 'PTOH V'], 0, 'These are the default patterns of Surefire and Failsafe.'],
  ['o', `try (var db = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = db.createStatement()) {
    st.execute("create table v(code varchar(5))");
    for (String s : new String[]{"TEN", "TWENTY"})
        try { st.execute("insert into v values ('" + s + "')"); System.out.print("ok "); }
        catch (java.sql.SQLException e) { System.out.print(e.getSQLState() + " "); }
    System.out.println();
}`, ['ok ok', 'ok 22001', '22001 22001', 'ok 23505'], 1, 'SQL state 22001: the string is too long. Only the real schema knows this.', { lib: 'JDBC (H2 database)' }],
  ['o', `int now = 23;                                  // the clock says 23:00
IntPredicate open = hour -> hour >= 8 && hour < 20;
System.out.print(open.test(now) + " ");        // depends on when the test runs
for (int h : new int[]{7, 8, 19, 20}) System.out.print(open.test(h) ? "o" : "c");
System.out.println();`, ['true cooc', 'false cooo', 'false cooc', 'false ooco'], 2, 'Passing the hour in makes the test repeatable; the four values are the boundaries.'],
  ['o', `List<String> log = new ArrayList<>();
String[] phases = {"pre-integration-test", "integration-test", "post-integration-test", "verify"};
boolean failed = false;
for (String p : phases) {
    if (p.equals("integration-test")) failed = true;          // an IT fails
    if (p.equals("verify") && failed) { log.add("BUILD FAILURE"); break; }
    log.add(p.substring(0, 4));
}
System.out.println(log);`, ['[pre-, BUILD FAILURE]', '[pre-, inte, BUILD FAILURE]', '[pre-, inte, post, veri]', '[pre-, inte, post, BUILD FAILURE]'], 3, 'Failsafe reports the failure only in verify, after the clean-up phase.'],
  ['t', 'Explain unit, integration, system and acceptance tests with one example feature.', 'Take a voucher in a shop. Unit tests check the calculation: 10 % of 100 euros, an expired voucher, a discount above the price. They run in memory in a millisecond, and a failure names the rule. An integration test saves a voucher in a real PostgreSQL and reads it again; it finds column lengths, constraints and wrong SQL.\nA system test starts the complete application and orders something over HTTP with a voucher; it proves that security, configuration and wiring work. The acceptance test has the sentence of the customer as its source: given a cart of 100 euros, when TEN is entered, then 90 are due. It is a purpose and can run at any of the other levels.'],
  ['t', 'Why is the test pyramid a pyramid? When would you choose another shape?', 'Because of cost. From bottom to top the run time grows from milliseconds to seconds or minutes, the failure message becomes less precise, and the number of parts that can fail without a bug grows. So each proof should happen at the lowest level that can give it, which automatically produces many small tests and few large ones.\nThe shape follows from the risk. In a service that only moves data from HTTP to SQL there is hardly any logic, and mocks around everything would prove nothing. There most tests should be narrow integration tests, the trophy or honeycomb. A parser or pricing engine, on the other hand, is almost entirely unit tests.'],
  ['t', 'Your team has 300 browser tests, two hours of run time and daily random failures. What do you do?', 'First restore trust: measure which tests fail without a code change, put those into quarantine with an owner and a date, and find the common causes, mostly fixed waiting times and shared data. At the same time find the slowest tests and run the rest in parallel.\nThen turn the shape step by step. For each browser test ask which rule it proves. Extract the rule into a class without I/O, write unit tests with boundary values, add one narrow integration test for the boundary, and keep only one browser test per path that earns money. New bugs get a test at the lowest level that shows them. I would not stop feature work for a big rewrite; the suite improves along the places that are being changed anyway.'],
  ['t', 'How do you derive test cases systematically instead of guessing?', 'I divide the inputs into equivalence classes, groups that the program should treat alike, including the invalid ones, and take one value from each. Then I add the boundary values, because confusion of < and <= is the most frequent error: for “from 50 euros” that is 49.99, 50.00 and 50.01.\nFor several conditions I draw a decision table and cross out impossible combinations; if too many remain, I test all pairs. Finally the special values from experience: null, empty, one element, duplicates, very large numbers, Unicode, 29 February, change to summer time. A mutation test later shows whether the cases really notice changes in the code.'],
  ['t', 'What makes a test good? Use the FIRST acronym and give a violation for each letter.', 'Fast: a test that starts a Spring context to check an addition is not. Isolated: a test that reads the row that another test has written fails as soon as the order changes. Repeatable: a test with LocalDate.now() fails at the turn of the year. Self-validating: a test that prints a result which somebody must read proves nothing in a pipeline. Timely: a test written half a year later is shaped by the implementation, not by the promise.\nI would add: one behaviour per test, a name that states the promise, and a message that explains the failure without a debugger. A test must also be able to fail; I look at it red once.'],
  ['t', 'Can H2 replace PostgreSQL in integration tests?', 'For very simple SQL it often works, but it proves the wrong thing. The compatibility mode imitates the syntax and not the behaviour: types such as JSONB, arrays, partial indexes, the locking rules, isolation levels, error codes and the sorting of text are different. A query can be green on H2 and fail in production, and the reverse happens too, when correct PostgreSQL syntax is refused.\nToday the usual answer is Testcontainers: the same image in the same version as in production, started once for the whole suite. That costs a few seconds. H2 remains reasonable for examples, for teaching and for tools that really use H2.'],
  ['t', 'What is the difference between Surefire and Failsafe, and what goes wrong in practice?', 'Surefire runs in the phase test and takes classes such as *Test and *Tests. Failsafe is bound to integration-test and verify and takes *IT. If an integration test fails, Failsafe only notes it, so that post-integration-test can still stop servers and containers; the goal verify then makes the build red.\nTwo typical mistakes: the pipeline calls mvn integration-test instead of mvn verify, so the environment is not cleaned up and failures are not reported. Or Failsafe is not configured at all, the class is called VoucherRepositoryIT, and nobody notices that it has never been executed. I check the number of executed tests in the report.'],
  ['t', 'What are London school and Detroit school, and which one do you prefer?', 'The London school (mockist) isolates each class: all collaborators are replaced by mocks, and the test checks which calls are made. It gives very exact failures and supports design from outside to inside. The price is that tests know the structure: splitting a class breaks tests although the behaviour is the same.\nThe Detroit or classic school tests a behaviour with real objects as long as they stay in memory, and uses doubles only for slow or uncontrollable things such as databases, clocks and networks. I prefer the second style as a default because refactoring stays cheap, and use mocks at the boundary, where the call itself is the result, for example that an e-mail is sent once.'],
  ['t', 'What is a contract test and where does it stand in the pyramid?', 'It checks the promise between two services without starting both together. The consumer writes down which request it sends and which fields of the answer it needs. From this a stub for the consumer’s tests is generated, and the provider’s build replays the requests against the real provider. If the provider renames a field, its own build becomes red before the release.\nIt stands in the middle, next to the integration tests, and replaces many end-to-end tests that existed only to notice such misunderstandings. It does not prove that the network, the configuration or the business process works; a few system tests stay.'],
  ['t', 'How would you test a new REST endpoint “create order” completely but economically?', 'The rules, such as minimum quantity, discount and stock, as unit tests with boundary values, perhaps twenty of them. The repository against a real PostgreSQL in a container: saving, reading, the unique constraint on the idempotency key. A web slice for the edge: 201 with Location, 400 with a problem document for invalid input, 401 and 403.\nThen one system test over real HTTP that creates an order and reads it again, and a smoke test after the deployment. I would not repeat the twenty rules over HTTP; one example that shows the translation of a rule violation into a status code is enough. If another service calls the endpoint, a contract test is added.'],
  ['c', 'A small test runner', 'Write `class MiniRunner` with `static String run(Map<String, Runnable> tests)`. Run **all** tests in the order of the map, even after a failure. An `AssertionError` counts as failure, any other `Throwable` as error. Return for example `"3 tests, 1 failures, 1 errors"`, and after it, for each test that did not pass, a new line with `FAIL name: message` or `ERROR name: SimpleClassName`.',
    `import java.util.*;

class MiniRunner {
    static String run(Map<String, Runnable> tests) {
        for (Runnable r : tests.values()) r.run();
        return tests.size() + " tests, 0 failures, 0 errors";
    }
}`,
    `Map<String, Runnable> t = new LinkedHashMap<>();
t.put("good", () -> {});
checkEq("1 tests, 0 failures, 0 errors", MiniRunner.run(t), "one green test");
int[] ran = {0};
t.put("sum", () -> { throw new AssertionError("expected 2 but was 3"); });
t.put("parse", () -> { throw new IllegalStateException("boom"); });
t.put("last", () -> ran[0]++);
checkEq("4 tests, 1 failures, 1 errors\\nFAIL sum: expected 2 but was 3\\nERROR parse: IllegalStateException", MiniRunner.run(t), "report");
checkEq(1, ran[0], "continues after a failure");
checkEq("0 tests, 0 failures, 0 errors", MiniRunner.run(Map.of()), "empty suite");
checkEq("1 tests, 0 failures, 1 errors\\nERROR deep: StackOverflowError", MiniRunner.run(Map.of("deep", () -> { throw new StackOverflowError(); })), "errors of the JVM too");`,
    `import java.util.*;

class MiniRunner {
    static String run(Map<String, Runnable> tests) {
        int failures = 0, errors = 0;
        StringBuilder details = new StringBuilder();
        for (Map.Entry<String, Runnable> t : tests.entrySet()) {
            try {
                t.getValue().run();
            } catch (AssertionError e) {
                failures++;
                details.append("\\nFAIL ").append(t.getKey()).append(": ").append(e.getMessage());
            } catch (Throwable e) {
                errors++;
                details.append("\\nERROR ").append(t.getKey()).append(": ").append(e.getClass().getSimpleName());
            }
        }
        return tests.size() + " tests, " + failures + " failures, " + errors + " errors" + details;
    }
}`],
  ['c', 'Boundary values', 'Write `class Boundary` with `static List<Integer> values(int min, int max)`: the test inputs for a valid range `min..max` (inclusive): `min-1, min, min+1, max-1, max, max+1`, sorted and without duplicates. Values that do not fit into an `int` are left out. `min > max` → `IllegalArgumentException`.',
    `import java.util.*;

class Boundary {
    static List<Integer> values(int min, int max) {
        return List.of(min - 1, min, min + 1, max - 1, max, max + 1);
    }
}`,
    `checkEq(List.of(0, 1, 2, 99, 100, 101), Boundary.values(1, 100), "normal range");
checkEq(List.of(4, 5, 6), Boundary.values(5, 5), "range with one value");
checkEq(List.of(4, 5, 6, 7), Boundary.values(5, 6), "two values");
checkEq(List.of(Integer.MIN_VALUE, Integer.MIN_VALUE + 1, -1, 0, 1), Boundary.values(Integer.MIN_VALUE, 0), "no underflow");
checkEq(List.of(-1, 0, 1, Integer.MAX_VALUE - 1, Integer.MAX_VALUE), Boundary.values(0, Integer.MAX_VALUE), "no overflow");
boolean refused = false;
try { Boundary.values(2, 1); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "min > max refused");`,
    `import java.util.*;

class Boundary {
    static List<Integer> values(int min, int max) {
        if (min > max) throw new IllegalArgumentException("min > max");
        TreeSet<Integer> out = new TreeSet<>();
        for (long base : new long[]{min, max})
            for (long v = base - 1; v <= base + 1; v++)
                if (v >= Integer.MIN_VALUE && v <= Integer.MAX_VALUE) out.add((int) v);
        return List.copyOf(out);
    }
}`],
  ['c', 'Which shape does the suite have?', 'Write `class Suite` with `static String shape(int unit, int integration, int system)`: `"pyramid"` if unit > integration > system; `"cone"` if system > integration and system > unit; `"hourglass"` if integration is smaller than both others and it is no cone; `"trophy"` if integration is larger than both others; otherwise `"unclear"`. Check in this order. Negative numbers → `IllegalArgumentException`.',
    `class Suite {
    static String shape(int unit, int integration, int system) {
        return unit > system ? "pyramid" : "cone";
    }
}`,
    `checkEq("pyramid", Suite.shape(1200, 180, 25), "pyramid");
checkEq("cone", Suite.shape(40, 15, 300), "cone");
checkEq("hourglass", Suite.shape(500, 3, 60), "hourglass");
checkEq("trophy", Suite.shape(50, 200, 10), "trophy");
checkEq("unclear", Suite.shape(10, 10, 10), "all equal");
checkEq("hourglass", Suite.shape(100, 5, 100), "unit = system");
checkEq("unclear", Suite.shape(100, 100, 5), "unit = integration");
boolean refused = false;
try { Suite.shape(1, -1, 0); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "negative refused");`,
    `class Suite {
    static String shape(int unit, int integration, int system) {
        if (unit < 0 || integration < 0 || system < 0) throw new IllegalArgumentException("negative count");
        if (unit > integration && integration > system) return "pyramid";
        if (system > integration && system > unit) return "cone";
        if (integration < unit && integration < system) return "hourglass";
        if (integration > unit && integration > system) return "trophy";
        return "unclear";
    }
}`],
],
'junit5': [
  ['m', 'How many instances of a test class does JUnit create by default?', ['One for each test method', 'One per class', 'One per package', 'One per thread'], 0, 'PER_METHOD is the default and isolates the fields.'],
  ['m', 'What is the task of the JUnit Platform?', ['It contains the assertions', 'It offers a launcher for tools and finds test engines', 'It executes only JUnit 4 tests', 'It measures coverage'], 1, 'Jupiter is one of several engines on the Platform.'],
  ['m', 'What is JUnit Vintage?', ['The mocking library', 'The newest API', 'An engine that runs old JUnit 3 and 4 tests', 'A reporting tool'], 2, 'A bridge during migration; deprecated in JUnit 6.'],
  ['m', 'Which Java version does JUnit 6 need at least?', ['8', '11', '21', '17'], 3, 'JUnit 5 was content with Java 8.'],
  ['m', 'Why must `@BeforeAll` be static by default?', ['No instance of the class exists yet at that time', 'Static methods are faster', 'Because of the inheritance', 'Because it returns nothing'], 0, 'With PER_CLASS the restriction disappears.'],
  ['m', 'What is the parameter order of `assertEquals` in Jupiter?', ['actual, expected, message', 'expected, actual, message', 'message, expected, actual', 'It does not matter'], 1, 'JUnit 4 had the message first.'],
  ['m', 'What does `assertAll` do?', ['It repeats a test', 'It stops at the first failure', 'It executes all assertions and reports all failures together', 'It runs all tests of the package'], 2, 'You see every wrong property in one run.'],
  ['m', 'What is the advantage of `assertThrows` over `@Test(expected = …)`?', ['It is shorter', 'It is faster', 'It needs no lambda', 'It limits the expectation to one call and returns the exception'], 3, 'The old form was satisfied by any line of the method.'],
  ['m', '`assertThrows(RuntimeException.class, …)` and the code throws `IllegalStateException`. Result?', ['Passed, subclasses are accepted', 'Failed', 'Aborted', 'Compile error'], 0, 'Only assertThrowsExactly demands the exact class.'],
  ['m', 'What is the advantage of a parameterized test over a loop inside one test?', ['It uses less memory', 'Every row is a test of its own, and one failure does not hide the others', 'It works without annotations', 'It can only take numbers'], 1, 'A loop ends at the first failing assertion.'],
  ['m', 'Which source provides real objects as arguments?', ['`@ValueSource`', '`@NullSource`', '`@MethodSource`', '`@EnumSource`'], 2, 'A static method returns a Stream of Arguments.'],
  ['m', 'In what order do the `@BeforeEach` methods of an outer class and its `@Nested` class run?', ['Only the inner one', 'Inner, then outer', 'At random', 'Outer, then inner'], 3, 'Each level adds its step to the preparation.'],
  ['m', 'How often does `@BeforeEach` run for a `@TestFactory` with ten dynamic tests?', ['Once', 'Ten times', 'Eleven times', 'Never'], 0, 'The lifecycle belongs to the factory method.'],
  ['m', 'What replaced `@RunWith` and `@Rule`?', ['`@Tag`', '`@ExtendWith` with extensions', '`@Nested`', '`@TestInstance`'], 1, 'And several extensions can be combined.'],
  ['m', 'Which interface does an extension implement to provide method parameters?', ['`BeforeEachCallback`', '`ExecutionCondition`', '`ParameterResolver`', '`TestWatcher`'], 2, 'supportsParameter decides, resolveParameter delivers.'],
  ['m', 'What happens if `assumeTrue(false)` is called?', ['The test fails', 'The test passes', 'The whole suite stops', 'The test is aborted, not failed'], 3, 'The precondition is missing, so there is no statement about the code.'],
  ['m', 'What is dangerous about `assertTimeoutPreemptively`?', ['The code runs in another thread and loses ThreadLocals and transactions', 'It never interrupts', 'It works only on Linux', 'It ignores exceptions'], 0, 'A Spring test transaction is not visible in that thread.'],
  ['m', 'What does `assertTimeout(ofSeconds(1), …)` do with an endless loop?', ['Interrupts it after one second', 'It hangs, because it waits for the end', 'It aborts the JVM', 'It passes'], 1, 'It measures only after the code has finished.'],
  ['m', 'Which statement about the default order of test methods is right?', ['Alphabetical', 'Order in the source', 'Deterministic, but deliberately not obvious', 'Different in every run'], 2, 'Nobody should rely on it.'],
  ['m', 'Where should an extension keep state between callbacks?', ['In a static field', 'In a file', 'In a system property', 'In the ExtensionContext.Store'], 3, 'One extension object serves many tests, possibly in parallel.'],
  ['o', `class T {
    static int shared = 0;
    int own = 0;
    void test() { own++; shared++; }
}
public class Main {
    public static void main(String[] args) {
        T last = null;
        for (int i = 0; i < 3; i++) { last = new T(); last.test(); }   // what the runner does
        System.out.println(last.own + " " + T.shared);
    }
}`, ['1 3', '3 3', '1 1', '3 1'], 0, 'A new instance for each test; only static state survives.'],
  ['o', `import org.junit.jupiter.api.*;
public class Main {
    public static void main(String[] args) {
        try {
            Assertions.assertAll(
                () -> Assertions.assertEquals(1, 2),
                () -> System.out.print("second "),
                () -> Assertions.assertTrue(false));
        } catch (org.opentest4j.MultipleFailuresError e) {
            System.out.println(e.getFailures().size());
        }
    }
}`, ['1', 'second 2', 'second 3', 'second 1'], 1, 'All three lambdas run; two of them fail.', { lib: 'JUnit 6.1' }],
  ['o', `import org.junit.jupiter.api.*;
public class Main {
    public static void main(String[] args) {
        try { Assertions.assertEquals(2 + 2, 5, "sum"); }
        catch (AssertionError e) { System.out.println(e.getMessage()); }
    }
}`, ['sum: expected: <5> but was: <4>', 'expected: <4> but was: <5>', 'sum ==> expected: <4> but was: <5>', 'sum'], 2, 'The first argument counts as expected; swapped arguments make the message lie.', { lib: 'JUnit 6.1' }],
  ['o', `import org.junit.jupiter.api.*;
public class Main {
    public static void main(String[] args) {
        var e = Assertions.assertThrows(RuntimeException.class, () -> { throw new IllegalStateException("closed"); });
        System.out.print(e.getClass().getSimpleName() + " " + e.getMessage() + " ");
        try {
            Assertions.assertThrowsExactly(RuntimeException.class, () -> { throw new IllegalStateException("closed"); });
            System.out.println("ok");
        } catch (AssertionError x) { System.out.println("failed"); }
    }
}`, ['RuntimeException closed ok', 'IllegalStateException closed ok', 'RuntimeException closed failed', 'IllegalStateException closed failed'], 3, 'assertThrows accepts subclasses, assertThrowsExactly does not.', { lib: 'JUnit 6.1' }],
  ['o', `import org.junit.jupiter.api.*;
public class Main {
    static String test(Runnable r) {
        try { r.run(); return "same"; } catch (AssertionError e) { return "different"; }
    }
    public static void main(String[] args) {
        int[] a = {1, 2}, b = {1, 2};
        System.out.println(test(() -> Assertions.assertEquals(a, b)) + " " + test(() -> Assertions.assertArrayEquals(a, b))
            + " " + test(() -> Assertions.assertEquals(0.3, 0.1 + 0.2)) + " " + test(() -> Assertions.assertEquals(0.3, 0.1 + 0.2, 1e-9)));
    }
}`, ['different same different same', 'same same different same', 'different same same same', 'different different different same'], 0, 'Arrays have no equals of their own; double needs a tolerance.', { lib: 'JUnit 6.1' }],
  ['o', `import java.util.*;
import org.junit.jupiter.api.*;
public class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        Assertions.assertEquals(1, 1, () -> { log.add("built"); return "expensive"; });
        try { Assertions.assertEquals(1, 2, () -> { log.add("built"); return "expensive"; }); }
        catch (AssertionError e) { log.add("failed"); }
        System.out.println(log);
    }
}`, ['[built, built, failed]', '[built, failed]', '[failed]', '[failed, built]'], 1, 'The supplier for the message is called only when the assertion fails.', { lib: 'JUnit 6.1' }],
  ['o', `import org.junit.jupiter.api.*;
public class Main {
    public static void main(String[] args) {
        try { Assumptions.assumeTrue(false, "no docker"); System.out.println("go"); }
        catch (AssertionError e) { System.out.println("failure"); }
        catch (org.opentest4j.TestAbortedException e) { System.out.println("aborted"); }
    }
}`, ['go', 'failure', 'aborted', 'nothing'], 2, 'Its own exception type tells the engine that the test is not a failure.', { lib: 'JUnit 6.1' }],
  ['o', `import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.launcher.listeners.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
class RowsTest {
    static int before = 0;
    @BeforeEach void b() { before++; }
    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(ints = {1, 2, 3})
    void row(int x) { Assertions.assertTrue(x != 2); }
}
public class Main {
    public static void main(String[] args) {
        var l = new SummaryGeneratingListener();
        LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(RowsTest.class)).build(), l);
        System.out.println(l.getSummary().getTestsFoundCount() + " " + l.getSummary().getTestsFailedCount() + " " + RowsTest.before);
    }
}`, ['1 1 1', '3 2 2', '1 1 3', '3 1 3'], 3, 'Each row is a test with its own @BeforeEach; the third row still runs.', { lib: 'JUnit 6.1' }],
  ['o', `import java.util.stream.*;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.launcher.listeners.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
class FactoryTest {
    static int before = 0;
    @BeforeEach void b() { before++; }
    @TestFactory Stream<DynamicTest> all() {
        return IntStream.range(0, 5).mapToObj(i -> DynamicTest.dynamicTest("t" + i, () -> {}));
    }
}
public class Main {
    public static void main(String[] args) {
        var l = new SummaryGeneratingListener();
        LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(FactoryTest.class)).build(), l);
        System.out.println(l.getSummary().getTestsSucceededCount() + " tests, before " + FactoryTest.before);
    }
}`, ['5 tests, before 1', '5 tests, before 5', '1 tests, before 1', '6 tests, before 6'], 0, 'The lifecycle callbacks belong to the factory method.', { lib: 'JUnit 6.1' }],
  ['o', `import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
class OuterTest {
    @BeforeEach void o() { System.out.print("O "); }
    @AfterEach void p() { System.out.print("P "); }
    @Nested class Inner {
        @BeforeEach void i() { System.out.print("I "); }
        @AfterEach void j() { System.out.print("J "); }
        @Test void t() { System.out.print("T "); }
    }
}
public class Main {
    public static void main(String[] args) {
        LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(OuterTest.class)).build());
        System.out.println("end");
    }
}`, ['I O T P J end', 'O I T J P end', 'O I T P J end', 'I T J end'], 1, 'Like brackets: outside in before, inside out after.', { lib: 'JUnit 6.1' }],
  ['o', `import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@TestMethodOrder(MethodOrderer.MethodName.class)
class StateTest {
    int n = 0;
    @BeforeAll void start() { n = 10; }
    @Test void a() { System.out.print(++n + " "); }
    @Test void b() { System.out.print(++n + " "); }
}
public class Main {
    public static void main(String[] args) {
        LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(StateTest.class)).build());
        System.out.println();
    }
}`, ['11 11', '1 1', '11 12', '1 2'], 2, 'One instance for the class: @BeforeAll may be an instance method, and the field keeps its value.', { lib: 'JUnit 6.1' }],
  ['o', `import java.lang.annotation.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Test {}
class Suite {
    @Test void one() {}
    @Test void two() {}
    void helper() {}
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.stream(Suite.class.getDeclaredMethods())
            .filter(m -> m.isAnnotationPresent(Test.class)).map(m -> m.getName()).sorted().toList());
    }
}`, ['[helper, one, two]', '[]', '[one]', '[one, two]'], 3, 'This is how a framework finds tests: reflection plus a RUNTIME annotation.'],
  ['t', 'Describe the lifecycle of a JUnit test class and why it is designed this way.', 'For each test method Jupiter creates a new object of the class, calls the @BeforeEach methods, then the test, then the @AfterEach methods, and the last also when the test has failed. @BeforeAll and @AfterAll frame the class once and must be static, because no instance exists at that time.\nThe design guarantees isolation: a field changed by one test cannot influence another, so the order is irrelevant. What escapes this protection is everything outside the object: static fields, files, databases, system properties. With @TestInstance(PER_CLASS) there is one object for all tests; that is practical for expensive resources, but the responsibility for resetting state is then mine.'],
  ['t', 'Explain the architecture Platform, Jupiter, Vintage. What was the problem before?', 'JUnit 4 was one jar. IDEs and build tools used internal classes, even private fields by reflection, so that nobody could change anything, and alternatives such as Spock had to disguise themselves as JUnit runners. JUnit 5 separated the roles: the Platform defines how tools start tests (Launcher) and how an engine offers tests (TestEngine).\nJupiter is the engine and the API for new tests. Vintage is an engine that runs JUnit 3 and 4 tests, so old and new tests run in the same build during a migration. jqwik or Cucumber plug in as further engines. In JUnit 6 all parts have the same version number, need Java 17, and Vintage is deprecated.'],
  ['t', 'How do you test that a method throws the right exception?', 'With assertThrows(Type.class, () -> call()). The lambda contains exactly the one call; all preparation stays outside, otherwise an exception from the preparation could satisfy the test. The method returns the exception, and I check what matters to a caller: an error code, a field, a characteristic part of the message.\nassertThrows accepts subclasses; assertThrowsExactly does not. The old form @Test(expected = …) of JUnit 4 was satisfied by an exception from any line and could not check anything further. I also check the state afterwards: after a refused withdrawal the balance must be unchanged.'],
  ['t', 'When do you use parameterized tests, when dynamic tests?', 'Parameterized tests for a fixed table of inputs and expected results, for example boundary values with @CsvSource, all constants with @EnumSource, objects with @MethodSource. Each row is a complete test: own instance, @BeforeEach, own line in the report, and a red row does not stop the others.\nDynamic tests when the number or structure is only known at run time, such as one test for each file in a folder or a tree of containers. The price is the lifecycle: @BeforeEach runs once for the factory method and not for each dynamic test, so I create fresh objects inside each executable. If a table is enough, I take the parameterized form because it is more familiar.'],
  ['t', 'What are JUnit extensions? Name examples and compare them with a base class.', 'An extension implements callback interfaces that the engine calls at defined points: BeforeEachCallback and AfterEachCallback, ParameterResolver for method parameters, ExecutionCondition for skipping, TestExecutionExceptionHandler, InvocationInterceptor. It is registered with @ExtendWith or as a @RegisterExtension field. SpringExtension provides the context and injects beans, MockitoExtension creates mocks and checks strict stubs, @TempDir is built in.\nA base class can do similar things, but Java allows only one superclass, and such classes grow until every test inherits things it does not need. Extensions are composition: a test takes exactly those it needs, and several work together. State goes into the store of the ExtensionContext.'],
  ['t', 'How do you switch on parallel test execution, and what can go wrong?', 'With junit.jupiter.execution.parallel.enabled=true and mode.default=concurrent in junit-platform.properties; alternatively Surefire or Gradle start several JVMs (forks), which isolates static state but costs start-up time. Then all shared things become a risk: static fields, System.setProperty, Locale and TimeZone defaults, fixed ports and file names, rows in a common database.\nI would first run the suite in random order, which reveals most dependencies reproducibly. Tests that need the same resource get @ResourceLock, very delicate ones @Isolated. Database tests get their own schema or work with unique keys. The gain is worthwhile mainly for tests that wait; for pure calculation the start of the JVM dominates.'],
  ['t', 'What is the difference between assertTimeout, assertTimeoutPreemptively and @Timeout?', 'assertTimeout runs the code in the test thread, waits for its end and then compares the time. An endless loop therefore hangs the build. assertTimeoutPreemptively runs the code in another thread, and at the limit the test fails at once while the thread is interrupted. But everything bound to the thread is missing there: ThreadLocals, the security context, the transaction of a Spring test, which then is not rolled back.\n@Timeout stays in the test thread by default and interrupts it at the limit; code that reacts to interruption ends. It can be set for a class or globally by a configuration parameter, and I like a generous global limit as protection against hanging pipelines. None of them is a performance test.'],
  ['t', 'How do you migrate a large project from JUnit 4 to the current version?', 'In steps. First put the Platform with Jupiter and the Vintage engine into the build: all old tests still run, new ones are written with Jupiter. Then migrate module by module, best with OpenRewrite, which changes imports and annotations automatically: @Before to @BeforeEach, @Ignore to @Disabled, expected to assertThrows.\nManual work remains with rules and runners: SpringRunner becomes SpringExtension (already contained in @SpringBootTest), MockitoJUnitRunner becomes MockitoExtension, own rules become extensions. A trap is the message parameter, which moved from the first to the last place; with three strings the wrong order still compiles. At the end Vintage and JUnit 4 leave the class path, so that nobody imports org.junit.Test by mistake. JUnit 6 additionally needs Java 17.'],
  ['t', 'Your CI says “0 tests executed”, but the build is green. How do you search?', 'I check the usual causes in order. Is an engine on the test runtime class path, not just the API? Does Gradle have useJUnitPlatform()? Is the import org.junit.jupiter.api.Test and not org.junit.Test from JUnit 4? Does the class name match the pattern of Surefire (*Test, *Tests), or is it called *IT and Failsafe is not configured?\nThen the filters: are tags or a profile excluding everything? Are the methods private or do they return a value? Jupiter reports or ignores those. Finally I make the situation impossible for the future: let the build fail if no tests are found (failIfNoTests in Surefire) and look at the number of tests in the report, not only at the colour.'],
  ['t', 'What is the difference between failed, aborted and skipped?', 'Failed means the statement about the code is wrong: an AssertionError or an unexpected exception. Many reports distinguish failure (assertion) from error (other exception). Aborted means that a precondition was not met during the test: assumeTrue threw a TestAbortedException, so there is no statement about the code. Skipped or disabled means the test was not started, by @Disabled or a condition such as @EnabledOnOs.\nThis matters in the pipeline: aborted and skipped tests are green. If Docker is missing on the build server, all database tests may be aborted for weeks. So in CI missing preconditions should be a failure, and the number of skipped tests should be watched. @Disabled gets a reason and a ticket.'],
  ['c', 'Your own assertAll', 'Write `class Soft` with `static void all(Runnable... checks)`: execute **all** checks, collect every `AssertionError`, and at the end throw one `AssertionError` with the message `"2 failures: first | second"` (messages joined with ` | `). No failure → nothing happens. Any other exception passes through immediately.',
    `class Soft {
    static void all(Runnable... checks) {
        for (Runnable c : checks) c.run();
    }
}`,
    `int[] n = {0};
Soft.all(() -> n[0]++, () -> n[0]++);
checkEq(2, n[0], "all executed");
String msg = null;
try { Soft.all(() -> { throw new AssertionError("city"); }, () -> n[0]++, () -> { throw new AssertionError("zip"); }); }
catch (AssertionError e) { msg = e.getMessage(); }
checkEq("2 failures: city | zip", msg, "message");
checkEq(3, n[0], "continues after a failure");
boolean through = false;
try { Soft.all(() -> { throw new IllegalStateException("broken"); }, () -> n[0]++); }
catch (IllegalStateException e) { through = true; }
check(through && n[0] == 3, "other exceptions pass through at once");
Soft.all();
check(true, "no checks");`,
    `import java.util.*;

class Soft {
    static void all(Runnable... checks) {
        List<String> failures = new ArrayList<>();
        for (Runnable c : checks) {
            try { c.run(); }
            catch (AssertionError e) { failures.add(e.getMessage()); }
        }
        if (!failures.isEmpty())
            throw new AssertionError(failures.size() + " failures: " + String.join(" | ", failures));
    }
}`],
  ['c', 'Your own assertThrows', 'Write `class Expect` with `static <T extends Throwable> T thrown(Class<T> type, Action a)` and the nested interface `interface Action { void run() throws Throwable; }`. Returns the exception if it is of the type or a subtype. Nothing thrown → `AssertionError("expected X but nothing was thrown")`; another type → `AssertionError("expected X but was Y")` with the original as **cause** (simple class names).',
    `class Expect {
    interface Action { void run() throws Throwable; }
    static <T extends Throwable> T thrown(Class<T> type, Action a) {
        try { a.run(); } catch (Throwable t) { return type.cast(t); }
        return null;
    }
}`,
    `var e = Expect.thrown(IllegalArgumentException.class, () -> Integer.parseInt("x"));
check(e instanceof NumberFormatException, "subclass accepted and returned");
String m1 = null, m2 = null; Throwable cause = null;
try { Expect.thrown(IllegalStateException.class, () -> {}); } catch (AssertionError x) { m1 = x.getMessage(); }
checkEq("expected IllegalStateException but nothing was thrown", m1, "nothing thrown");
try { Expect.thrown(IllegalStateException.class, () -> { throw new java.io.IOException("disk"); }); }
catch (AssertionError x) { m2 = x.getMessage(); cause = x.getCause(); }
checkEq("expected IllegalStateException but was IOException", m2, "other type");
check(cause != null && "disk".equals(cause.getMessage()), "original kept as cause");
AssertionError ae = Expect.thrown(AssertionError.class, () -> { throw new AssertionError("inner"); });
checkEq("inner", ae.getMessage(), "AssertionError can be expected too");
String m3 = null;
try { Expect.thrown(AssertionError.class, () -> {}); } catch (AssertionError x) { m3 = x.getMessage(); }
checkEq("expected AssertionError but nothing was thrown", m3, "own failure is not swallowed");`,
    `class Expect {
    interface Action { void run() throws Throwable; }

    static <T extends Throwable> T thrown(Class<T> type, Action a) {
        Throwable caught = null;
        try { a.run(); } catch (Throwable t) { caught = t; }
        if (caught == null)
            throw new AssertionError("expected " + type.getSimpleName() + " but nothing was thrown");
        if (!type.isInstance(caught))
            throw new AssertionError("expected " + type.getSimpleName() + " but was " + caught.getClass().getSimpleName(), caught);
        return type.cast(caught);
    }
}`],
  ['c', 'CSV rows as arguments', 'Write `class Csv` with `static List<Object[]> rows(Class<?>[] types, String... lines)`: split each line at commas, trim, and convert to `int.class`, `boolean.class` or `String.class`. An empty column is `null` for `String` and an error for the others. Wrong number of columns or unconvertible values → `IllegalArgumentException` whose message starts with `"row 2: "` (rows counted from 1).',
    `import java.util.*;

class Csv {
    static List<Object[]> rows(Class<?>[] types, String... lines) {
        List<Object[]> out = new ArrayList<>();
        for (String l : lines) out.add(l.split(","));
        return out;
    }
}`,
    `Class<?>[] types = {int.class, String.class, boolean.class};
List<Object[]> r = Csv.rows(types, "4999, small , true", "5000,,false");
checkEq(2, r.size(), "two rows");
checkEq(List.of(4999, "small", true), Arrays.asList(r.get(0)), "converted and trimmed");
checkEq(Arrays.asList(5000, null, false), Arrays.asList(r.get(1)), "empty column is null");
checkEq(Arrays.asList(1, null), Arrays.asList(Csv.rows(new Class<?>[]{int.class, String.class}, "1,").get(0)), "empty last column");
String[] msgs = new String[3]; int i = 0;
for (String bad : new String[]{"1,a", "x,a,true", "1,a,maybe"})
    try { Csv.rows(types, "1,a,true", bad); } catch (IllegalArgumentException e) { msgs[i++] = e.getMessage(); }
checkEq(3, i, "three errors");
for (String m : msgs) check(m.startsWith("row 2: "), "message names the row: " + m);
boolean refused = false;
try { Csv.rows(types, ",a,true"); } catch (IllegalArgumentException e) { refused = e.getMessage().startsWith("row 1: "); }
check(refused, "empty int refused");`,
    `import java.util.*;

class Csv {
    static List<Object[]> rows(Class<?>[] types, String... lines) {
        List<Object[]> out = new ArrayList<>();
        for (int i = 0; i < lines.length; i++) {
            String[] parts = lines[i].split(",", -1);
            if (parts.length != types.length)
                throw new IllegalArgumentException("row " + (i + 1) + ": " + parts.length + " columns, expected " + types.length);
            Object[] row = new Object[types.length];
            for (int k = 0; k < types.length; k++) {
                try { row[k] = convert(parts[k].trim(), types[k]); }
                catch (IllegalArgumentException e) { throw new IllegalArgumentException("row " + (i + 1) + ": " + e.getMessage(), e); }
            }
            out.add(row);
        }
        return out;
    }

    private static Object convert(String s, Class<?> type) {
        if (type == String.class) return s.isEmpty() ? null : s;
        if (type == int.class) return Integer.parseInt(s);
        if (type == boolean.class && (s.equals("true") || s.equals("false"))) return s.equals("true");
        throw new IllegalArgumentException("cannot convert '" + s + "' to " + type);
    }
}`],
],
'assertj': [
  ['m', 'Why is `assertTrue(names.contains("Dora"))` a weak assertion?', ['The message does not show the list or the missing element', 'It is slower', 'It works only with lists', 'It throws the wrong exception'], 0, 'You only learn that false was not true.'],
  ['m', 'How does AssertJ offer only checks that suit the type?', ['By reflection at run time', 'Through overloads of assertThat, chosen at compile time', 'With annotations', 'Through a configuration file'], 1, 'A String gives a string assert, a List a list assert.'],
  ['m', 'Which check demands exactly these elements in exactly this order?', ['`contains`', '`containsOnly`', '`containsExactly`', '`containsExactlyInAnyOrder`'], 2, 'It includes size, duplicates and order.'],
  ['m', 'What does `containsOnly(1, 2)` say about the list `[2, 1, 1]`?', ['Fails because of the order', 'Fails because of the duplicate', 'Throws a NullPointerException', 'It passes'], 3, 'Order and repetition are irrelevant, only foreign elements are forbidden.'],
  ['m', 'A method returns the contents of a HashSet as a list. Which check is right?', ['`containsExactlyInAnyOrder`', '`containsExactly`', '`containsSequence`', '`isSameAs`'], 0, 'No order is promised, so the test must not demand one.'],
  ['m', 'What does `usingRecursiveComparison()` do?', ['It calls equals recursively', 'It compares field by field through the object graph', 'It compares hash codes', 'It serialises both objects'], 1, 'Practical for entities and DTOs without equals.'],
  ['m', 'How do you leave a generated id out of the comparison?', ['`skip("id")`', 'Set the id to 0', '`ignoringFields("id")`', 'It is not possible'], 2, 'The reader also sees what is regarded as unimportant.'],
  ['m', 'Why does `assertThat(new BigDecimal("1.0")).isEqualTo(new BigDecimal("1.00"))` fail?', ['Rounding error', 'BigDecimal has no equals', 'They are different objects', 'equals of BigDecimal includes the scale'], 3, 'isEqualByComparingTo compares the numerical value.'],
  ['m', 'What do soft assertions do?', ['Collect all failures and report them at the end', 'Turn failures into warnings', 'Repeat failed checks', 'Ignore null values'], 0, 'Useful for several properties of one result.'],
  ['m', 'What happens if `assertAll()` is forgotten with `new SoftAssertions()`?', ['A compile error', 'The test is always green', 'The test always fails', 'Only the first failure is reported'], 1, 'assertSoftly calls it automatically.'],
  ['m', 'What does the statement `assertThat(a.equals(b));` check?', ['Equality', 'Identity', 'Nothing', 'That a is not null'], 2, 'The actual check after the bracket is missing.'],
  ['m', 'Where must `as("description")` stand?', ['At the end of the chain', 'In the constructor', 'Anywhere', 'Before the check that it describes'], 3, 'Later it never takes effect, because the check has already thrown.'],
  ['m', '`assertThat(emptyList).allSatisfy(x -> …)`. Result?', ['Passes', 'Fails', 'Throws NoSuchElementException', 'Is skipped'], 0, 'For all elements of an empty set everything is true; add isNotEmpty().'],
  ['m', 'Which form checks an exception and its message?', ['`assertThat(exception)`', '`assertThatThrownBy(() -> …).isInstanceOf(X.class).hasMessageContaining("…")`', '`assertThat(() -> …).throws(X)`', '`verify(exception)`'], 1, 'Without a further check any exception would satisfy the test.'],
  ['m', 'What does `catchThrowable` make possible?', ['Suppressing errors', 'Checked exceptions in tests', 'Separating the act from the assertions', 'Faster tests'], 2, 'The exception goes into a variable and is examined afterwards.'],
  ['m', 'Why is `extracting(Person::name)` better than `extracting("name")`?', ['It is faster to type', 'Only this one works with records', 'It ignores null', 'The compiler checks it, and renaming works'], 3, 'The text form uses reflection and breaks only at run time.'],
  ['m', 'What do you extend to write your own assertion?', ['`AbstractAssert<SELF, ACTUAL>`', '`TestExecutionListener`', '`Matcher<T>`', '`Assertions`'], 0, 'SELF ensures that inherited methods return your type.'],
  ['m', 'How do you check `0.1 + 0.2` against 0.3?', ['`isEqualTo(0.3)`', '`isCloseTo(0.3, within(1e-9))`', '`isSameAs(0.3)`', '`hasToString("0.3")`'], 1, 'Floating-point results need a tolerance.'],
  ['m', 'What is the difference between `allMatch` and `allSatisfy`?', ['None', 'allMatch is for maps', 'allSatisfy runs assertions per element and explains why one failed', 'allSatisfy stops at the first element'], 2, 'A predicate can only say yes or no.'],
  ['m', 'Is it superfluous to write `isNotNull().hasSize(2).containsExactly("a", "b")`?', ['No, all three are needed', 'Only hasSize is needed', 'It does not compile', 'Yes, containsExactly already covers null and size'], 3, 'A check on null fails with its own clear message.'],
  ['o', `import static org.assertj.core.api.Assertions.*;
import java.util.*;
public class Main {
    static String t(Runnable r) { try { r.run(); return "ok"; } catch (AssertionError e) { return "FAIL"; } }
    public static void main(String[] args) {
        List<Integer> l = List.of(1, 1, 2);
        System.out.println(t(() -> assertThat(l).contains(2)) + " " + t(() -> assertThat(l).containsOnly(2, 1))
            + " " + t(() -> assertThat(l).containsExactlyInAnyOrder(2, 1)) + " " + t(() -> assertThat(l).containsExactly(1, 1, 2)));
    }
}`, ['ok ok FAIL ok', 'ok FAIL FAIL ok', 'ok ok ok ok', 'FAIL ok FAIL ok'], 0, 'containsOnly ignores the duplicate, containsExactlyInAnyOrder counts it.', { lib: 'AssertJ 3.27' }],
  ['o', `import static org.assertj.core.api.Assertions.*;
import java.math.*;
public class Main {
    static String t(Runnable r) { try { r.run(); return "ok"; } catch (AssertionError e) { return "FAIL"; } }
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal("2.50"), b = new BigDecimal("2.5");
        System.out.println(t(() -> assertThat(a).isEqualTo(b)) + " " + t(() -> assertThat(a).isEqualByComparingTo(b)) + " " + t(() -> assertThat(a.equals(b))));
    }
}`, ['ok ok ok', 'FAIL ok ok', 'FAIL ok FAIL', 'FAIL FAIL ok'], 1, 'The last statement has no check and is therefore always green.', { lib: 'AssertJ 3.27' }],
  ['o', `import static org.assertj.core.api.Assertions.*;
import org.assertj.core.api.*;
public class Main {
    static String t(Runnable r) { try { r.run(); return "ok"; } catch (AssertionError e) { return "FAIL"; } }
    public static void main(String[] args) {
        System.out.println(t(() -> { SoftAssertions s = new SoftAssertions(); s.assertThat(1).isEqualTo(2); })
            + " " + t(() -> { SoftAssertions s = new SoftAssertions(); s.assertThat(1).isEqualTo(2); s.assertAll(); })
            + " " + t(() -> SoftAssertions.assertSoftly(s -> s.assertThat(1).isEqualTo(2))));
    }
}`, ['FAIL FAIL FAIL', 'ok ok FAIL', 'ok FAIL FAIL', 'ok FAIL ok'], 2, 'Without assertAll the collected failure is lost.', { lib: 'AssertJ 3.27', vm: ['--sun-misc-unsafe-memory-access=allow'] }],
  ['o', `import static org.assertj.core.api.Assertions.*;
import java.util.*;
public class Main {
    static String t(Runnable r) { try { r.run(); return "ok"; } catch (AssertionError e) { return "FAIL"; } }
    public static void main(String[] args) {
        List<Integer> none = List.of(), one = List.of(5);
        System.out.println(t(() -> assertThat(none).allMatch(x -> x < 0)) + " " + t(() -> assertThat(none).anyMatch(x -> x > 0))
            + " " + t(() -> assertThat(one).allMatch(x -> x < 0)) + " " + t(() -> assertThat(none).isNotEmpty()));
    }
}`, ['FAIL FAIL FAIL FAIL', 'ok ok FAIL FAIL', 'FAIL FAIL FAIL ok', 'ok FAIL FAIL FAIL'], 3, '“All” of nothing is true, “any” of nothing is false.', { lib: 'AssertJ 3.27' }],
  ['o', `import static org.assertj.core.api.Assertions.*;
public class Main {
    static class Money { int cents; String currency; Money(int c, String w) { cents = c; currency = w; } }
    static String t(Runnable r) { try { r.run(); return "ok"; } catch (AssertionError e) { return "FAIL"; } }
    public static void main(String[] args) {
        Money a = new Money(5, "EUR"), b = new Money(5, "EUR"), c = new Money(5, "CHF");
        System.out.println(t(() -> assertThat(a).isEqualTo(b)) + " " + t(() -> assertThat(a).usingRecursiveComparison().isEqualTo(b))
            + " " + t(() -> assertThat(a).usingRecursiveComparison().isEqualTo(c)) + " " + t(() -> assertThat(a).usingRecursiveComparison().ignoringFields("currency").isEqualTo(c)));
    }
}`, ['FAIL ok FAIL ok', 'ok ok FAIL ok', 'FAIL ok ok ok', 'FAIL FAIL FAIL ok'], 0, 'Without equals, isEqualTo compares identity; the recursive comparison looks at the fields.', { lib: 'AssertJ 3.27' }],
  ['o', `import static org.assertj.core.api.Assertions.*;
import java.util.*;
public class Main {
    record P(String name, int age) {}
    public static void main(String[] args) {
        List<P> l = List.of(new P("Ana", 31), new P("Ben", 17), new P("Cleo", 45));
        assertThat(l).filteredOn(p -> p.age() >= 18).extracting(P::name).containsExactly("Ana", "Cleo");
        assertThat(l).extracting(P::name, P::age).contains(tuple("Ben", 17));
        try { assertThat(l).filteredOn(p -> p.age() < 18).singleElement().extracting(P::name).isEqualTo("Cleo"); System.out.println("green"); }
        catch (AssertionError e) { System.out.println("red"); }
    }
}`, ['green', 'red', 'an exception before that', 'nothing'], 1, 'The two first checks pass; the only one under 18 is Ben.', { lib: 'AssertJ 3.27' }],
  ['o', `import static org.assertj.core.api.Assertions.*;
public class Main {
    static String t(Runnable r) { try { r.run(); return "ok"; } catch (AssertionError e) { return "FAIL"; } }
    public static void main(String[] args) {
        System.out.println(t(() -> assertThatThrownBy(() -> Integer.parseInt("x")).isInstanceOf(IllegalArgumentException.class))
            + " " + t(() -> assertThatThrownBy(() -> Integer.parseInt("x")).isExactlyInstanceOf(IllegalArgumentException.class))
            + " " + t(() -> assertThatThrownBy(() -> Integer.parseInt("7")).isInstanceOf(Exception.class)));
    }
}`, ['ok ok FAIL', 'FAIL FAIL FAIL', 'ok FAIL FAIL', 'ok FAIL ok'], 2, 'NumberFormatException is a subclass; and in the third case nothing is thrown.', { lib: 'AssertJ 3.27' }],
  ['o', `class Fluent {
    private final int v;
    Fluent(int v) { this.v = v; }
    Fluent positive() { System.out.print("p "); if (v <= 0) throw new AssertionError("positive"); return this; }
    Fluent even()     { System.out.print("e "); if (v % 2 != 0) throw new AssertionError("even"); return this; }
}
public class Main {
    public static void main(String[] args) {
        try { new Fluent(-3).even().positive(); }
        catch (AssertionError e) { System.out.println(e.getMessage()); }
    }
}`, ['p positive', 'e p positive', 'e p even', 'e even'], 3, 'The first failing link of the chain throws; the rest is not executed.'],
  ['o', `List<String> actual = List.of("a", "b", "b"), expected = List.of("b", "c", "a");
List<String> missing = new ArrayList<>(expected), extra = new ArrayList<>();
for (String s : actual) if (!missing.remove(s)) extra.add(s);
System.out.println("missing " + missing + " unexpected " + extra);`, ['missing [c] unexpected [b]', 'missing [c] unexpected []', 'missing [] unexpected [b]', 'missing [b, c] unexpected [b]'], 0, 'Every element may be used only once, so the second b is unexpected.'],
  ['o', `import java.util.*;
class Kind {
    static String that(Object o) { return "object"; }
    static String that(String s) { return "text"; }
    static String that(List<?> l) { return "list"; }
}
public class Main {
    public static void main(String[] args) {
        Object x = "abc";
        System.out.println(Kind.that("abc") + " " + Kind.that(x) + " " + Kind.that(java.util.List.of()));
    }
}`, ['text text list', 'text object list', 'object object object', 'text object object'], 1, 'Overloads are resolved by the declared type, so an Object variable gets only general checks.'],
  ['o', `import static org.assertj.core.api.Assertions.*;
import java.util.*;
public class Main {
    static String t(Runnable r) { try { r.run(); return "ok"; } catch (AssertionError e) { return "FAIL"; } }
    public static void main(String[] args) {
        List<Integer> l = List.of(1, 2, 3, 4);
        System.out.println(t(() -> assertThat(l).containsSequence(2, 3)) + " " + t(() -> assertThat(l).containsSequence(1, 3))
            + " " + t(() -> assertThat(l).containsSubsequence(1, 3)) + " " + t(() -> assertThat(l).containsSubsequence(3, 1)));
    }
}`, ['ok ok ok FAIL', 'ok FAIL FAIL FAIL', 'ok FAIL ok FAIL', 'ok FAIL ok ok'], 2, 'A sequence is adjacent, a subsequence may have gaps, but both keep the order.', { lib: 'AssertJ 3.27' }],
  ['o', `import static org.assertj.core.api.Assertions.*;
public class Main {
    public static void main(String[] args) {
        try { assertThat(3).as("rooms").isEqualTo(4); }
        catch (AssertionError e) { System.out.println(e.getMessage().strip().lines().findFirst().get()); }
        try { assertThat(3).isEqualTo(4).as("rooms"); }
        catch (AssertionError e) { System.out.println(e.getMessage().contains("rooms")); }
    }
}`, ['rooms\ntrue', '[rooms]\ntrue', 'rooms\nfalse', '[rooms] \nfalse'], 3, 'The description must be set before the check, otherwise it comes too late.', { lib: 'AssertJ 3.27' }],
  ['t', 'Why do many teams prefer AssertJ to the assertions of JUnit?', 'Because of the messages and the discoverability. assertTrue(list.contains(x)) only says that false was not true; assertThat(list).contains(x) shows the complete list, the expected and the missing element. That often saves repeating the run with a debugger, which matters most for failures in the pipeline.\nSecondly the entry point is overloaded: for a String, a List, an Optional or a Path I get different check methods, and the IDE suggests them. The actual value is always in the brackets, so expected and actual cannot be mixed up. In Spring Boot AssertJ is contained in the test starter anyway. For a tiny library JUnit’s own methods are enough.'],
  ['t', 'Explain contains, containsOnly, containsExactly and containsExactlyInAnyOrder.', 'contains demands that the given elements are present; others may be there too. containsOnly forbids foreign elements, but ignores order and repetition, so [1, 1, 2] passes containsOnly(2, 1). containsExactlyInAnyOrder additionally counts repetitions. containsExactly demands the same elements, the same number and the same order.\nI choose the weakest check that expresses the promise of the method. If a query has no ORDER BY, containsExactly will fail one day without any bug. If the method promises sorting, contains would let a sorting error pass. The message lists missing and unexpected elements separately.'],
  ['t', 'How do you compare an entity with the expected object if there is no equals?', 'With usingRecursiveComparison().isEqualTo(expected). AssertJ walks through the fields of both objects, also nested ones and collections, and names every different field with its path, for example address.city. Generated values are left out with ignoringFields("id", "createdAt"), and the order of collections with ignoringCollectionOrder().\nBy default the types need not be the same, so an entity can be compared with a DTO that has the same field names; withStrictTypeChecking is stricter. I would not write an equals only for the test, because for JPA entities it has consequences for sets and proxies. The alternative for a few fields is extracting with a tuple.'],
  ['t', 'What are soft assertions, when do you use them, and what is the trap?', 'They collect failures instead of throwing at the first one, and report all of them at the end. That is useful when one result has many independent properties: an invoice with net, tax, gross and date. With one run I see everything that is wrong, instead of repairing, restarting and finding the next.\nThe trap is the manual form: new SoftAssertions() without assertAll() never fails, so the test is worthless and green. I use assertSoftly(s -> …), the JUnit extension or the AutoCloseable variant. For steps that depend on each other they are unsuitable: if the list is empty, all following messages are only consequences.'],
  ['t', 'Name three ways in which a test with AssertJ can be green although it checks nothing.', 'First, the check is missing: assertThat(list.isEmpty()); or assertThat(a.equals(b)); only creates an assertion object. Static analysis such as Error Prone or SonarQube reports the ignored return value. Second, soft assertions without assertAll().\nThird, a statement about all elements of an empty collection: allSatisfy and allMatch are true there, so a query that finds nothing by mistake keeps the test green; I add isNotEmpty or hasSize. A fourth case is assertThatThrownBy without type or message, which accepts even a NullPointerException from my own test. As a habit I let every new test fail once.'],
  ['t', 'When is it worthwhile to write your own assertion class, and how is it built?', 'When several tests repeat the same group of checks and the domain has its own words for them. OrderAssert extends AbstractAssert<OrderAssert, Order>, passes the object and its own class to super, and offers methods such as isPaid() and hasTotal(4900). Each begins with isNotNull(), checks, calls failWithMessage with a message in the language of the business, and returns this.\nThe gain is a test that reads like a sentence and a failure that the product owner could understand. The first type parameter (SELF) ensures that the inherited methods also return OrderAssert, so chaining works. For a single place a Condition or satisfies is enough; an assertion class that is used once is only more code.'],
  ['t', 'How many assertions should a test contain?', 'As many as are needed to describe one behaviour. The rule “one assertion per test” is meant well: a test should have one reason to fail. But five checks on one returned invoice describe one behaviour and belong together, best as a soft assertion or a recursive comparison, so that all deviations are visible.\nFive different calls, each with its check, are five tests: after the first failure the others are not executed, and the name can no longer say what is promised. So I count the acts and not the assertions: one act, then everything that must be true afterwards, including what must not have changed.'],
  ['t', 'How do you check exceptions with AssertJ, and what do you look at?', 'assertThatThrownBy(() -> account.withdraw(500)) executes only this one call; then isInstanceOf gives the type, hasMessageContaining a characteristic part of the text, and hasCause or hasRootCauseInstanceOf the chain. For own fields such as an error code I use asInstanceOf or extracting. If I want to separate act and assert, catchThrowable stores the exception in a variable.\nI do not compare the whole message, because texts change, and I never leave the assertion without a type. Usually I also check the state after the failure: the balance is unchanged and nothing was sent. The positive form is assertThatNoException, but a plain call expresses the same.'],
  ['t', 'Compare AssertJ with Hamcrest. Where will you still meet Hamcrest?', 'Hamcrest works with matcher objects: assertThat(list, hasItem(startsWith("A"))). Matchers can be nested and combined as values, which is elegant for libraries that take a matcher as a parameter. The disadvantage is discoverability: after the comma the IDE cannot suggest what fits, and generic errors are hard to read.\nAssertJ puts the methods on the object, so completion does the work. I meet Hamcrest in older test code and in APIs that accept matchers, above all the classic MockMvc style with jsonPath("$.name", is("Ana")) and in Awaitility. In new code I use AssertJ and, for MockMvc, MockMvcTester. Both in one class is confusing, since both have a method called assertThat.'],
  ['t', 'A colleague checks `assertThat(result.toString()).isEqualTo("Order[id=17, created=2026-12-22T…]")`. What do you say?', 'The test compares a representation and not a promise. toString is meant for logs; a new field or a different order breaks the test without any bug, and the message shows two long lines in which one has to search for the difference. Besides, it contains generated values: the id and the current time, so it will fail in the next run.\nI would compare the fields that matter: recursive comparison with ignoringFields for id and created, or extracting with a tuple. The time gets a fixed clock and can then be checked exactly, or at least with isCloseTo. If a text really is the product, such as a CSV line or an e-mail, comparing the text is right, best with a text block.'],
  ['c', 'A fluent assertion for amounts', 'Write `class MoneyAssert` with `static MoneyAssert assertThat(java.math.BigDecimal actual)` and the chainable methods `isEqualTo(String)` (value, not scale), `isPositive()`, `hasAtMostDecimals(int)` (trailing zeros do not count) and `as(String)` (description for the following checks). A failure throws `AssertionError`; with a description the message starts with `[description] `. A check on `null` is an `AssertionError`, not a `NullPointerException`.',
    `import java.math.BigDecimal;

class MoneyAssert {
    private final BigDecimal actual;
    MoneyAssert(BigDecimal actual) { this.actual = actual; }
    static MoneyAssert assertThat(BigDecimal actual) { return new MoneyAssert(actual); }
    MoneyAssert as(String text) { return this; }
    MoneyAssert isEqualTo(String expected) {
        if (!actual.equals(new BigDecimal(expected))) throw new AssertionError("not equal");
        return this;
    }
    MoneyAssert isPositive() { return this; }
    MoneyAssert hasAtMostDecimals(int n) { return this; }
}`,
    `var d = new java.math.BigDecimal("12.50");
MoneyAssert.assertThat(d).isEqualTo("12.5").isPositive().hasAtMostDecimals(1).isEqualTo("12.500");
check(true, "chain passes");
List<Consumer<MoneyAssert>> bad = List.of(a -> a.isEqualTo("12.51"), a -> a.hasAtMostDecimals(0), a -> a.as("net").isEqualTo("0"));
List<String> msgs = new ArrayList<>();
for (var b : bad) try { b.accept(MoneyAssert.assertThat(d)); } catch (AssertionError e) { msgs.add(e.getMessage()); }
checkEq(3, msgs.size(), "three failures");
check(msgs.get(0).contains("12.51") && msgs.get(0).contains("12.50"), "both values in the message: " + msgs.get(0));
check(msgs.get(2).startsWith("[net] "), "description in front: " + msgs.get(2));
int n = 0;
for (String s : new String[]{"0", "-1"}) try { MoneyAssert.assertThat(new java.math.BigDecimal(s)).isPositive(); } catch (AssertionError e) { n++; }
checkEq(2, n, "zero and negative are not positive");
try { MoneyAssert.assertThat(null).isPositive(); } catch (AssertionError e) { n++; }
checkEq(3, n, "null is a failure, not an NPE");`,
    `import java.math.BigDecimal;

class MoneyAssert {
    private final BigDecimal actual;
    private String description;

    private MoneyAssert(BigDecimal actual) { this.actual = actual; }
    static MoneyAssert assertThat(BigDecimal actual) { return new MoneyAssert(actual); }

    MoneyAssert as(String text) { description = text; return this; }

    MoneyAssert isEqualTo(String expected) {
        return verify(value().compareTo(new BigDecimal(expected)) == 0, "expected " + expected + " but was " + actual);
    }
    MoneyAssert isPositive() { return verify(value().signum() > 0, actual + " is not positive"); }
    MoneyAssert hasAtMostDecimals(int n) {
        return verify(value().stripTrailingZeros().scale() <= n, actual + " has more than " + n + " decimals");
    }

    private BigDecimal value() { verify(actual != null, "amount is null"); return actual; }
    private MoneyAssert verify(boolean ok, String message) {
        if (!ok) throw new AssertionError((description == null ? "" : "[" + description + "] ") + message);
        return this;
    }
}`],
  ['c', 'Explain the difference between two lists', 'Write `class Diff` with `static <T> String inAnyOrder(List<T> actual, List<T> expected)`: `"ok"` if both contain the same elements equally often, otherwise `"missing [..], unexpected [..]"`. `missing` in the order of `expected`, `unexpected` in the order of `actual`. `null` elements are allowed. The arguments must not be changed.',
    `import java.util.*;

class Diff {
    static <T> String inAnyOrder(List<T> actual, List<T> expected) {
        return new HashSet<>(actual).equals(new HashSet<>(expected)) ? "ok" : "different";
    }
}`,
    `checkEq("ok", Diff.inAnyOrder(List.of(1, 2, 2), List.of(2, 1, 2)), "same elements");
checkEq("missing [3], unexpected [2]", Diff.inAnyOrder(List.of(1, 2, 2), List.of(2, 1, 3)), "one wrong");
checkEq("missing [], unexpected [1]", Diff.inAnyOrder(List.of(1, 1), List.of(1)), "duplicates count");
checkEq("missing [b, a], unexpected []", Diff.inAnyOrder(List.of(), List.of("b", "a")), "order of expected");
checkEq("ok", Diff.inAnyOrder(Arrays.asList(null, 1), Arrays.asList(1, null)), "null allowed");
checkEq("missing [null], unexpected [1]", Diff.inAnyOrder(List.of(1), Arrays.asList((Integer) null)), "null missing");
List<Integer> e = new ArrayList<>(List.of(1, 2));
Diff.inAnyOrder(List.of(1), e);
checkEq(List.of(1, 2), e, "arguments unchanged");
checkEq("missing [100, 200], unexpected [1]", Diff.inAnyOrder(List.of(1), List.of(100, 200)), "Integer elements are no indexes");`,
    `import java.util.*;

class Diff {
    static <T> String inAnyOrder(List<T> actual, List<T> expected) {
        List<T> missing = new LinkedList<>(expected), unexpected = new ArrayList<>();
        for (T t : actual)
            if (!missing.remove((Object) t)) unexpected.add(t);      // remove(Object), never remove(int)
        return missing.isEmpty() && unexpected.isEmpty() ? "ok"
                : "missing " + missing + ", unexpected " + unexpected;
    }
}`],
  ['c', 'Recursive comparison with maps', 'Write `class Deep` with `static List<String> differences(Map<String, Object> actual, Map<String, Object> expected, Set<String> ignored)`. Compare nested maps recursively and return the paths of all differing leaves, sorted, such as `"address.city"`. A key that exists on one side only is a difference (its own path, without descending). `ignored` contains complete paths; an ignored path is not examined, including everything below it.',
    `import java.util.*;

class Deep {
    static List<String> differences(Map<String, Object> actual, Map<String, Object> expected, Set<String> ignored) {
        List<String> out = new ArrayList<>();
        for (String k : actual.keySet()) if (!Objects.equals(actual.get(k), expected.get(k))) out.add(k);
        return out;
    }
}`,
    `Map<String, Object> a = Map.of("id", 17, "name", "Ana", "address", Map.of("city", "Berlin", "zip", "10115"));
Map<String, Object> b = Map.of("id", 18, "name", "Ana", "address", Map.of("city", "Bern", "zip", "10115"));
checkEq(List.of("address.city", "id"), Deep.differences(a, b, Set.of()), "paths, sorted");
checkEq(List.of("address.city"), Deep.differences(a, b, Set.of("id")), "ignored field");
checkEq(List.of("id"), Deep.differences(a, b, Set.of("address")), "ignored subtree");
checkEq(List.of("id"), Deep.differences(a, b, Set.of("address.city")), "ignored nested field");
checkEq(List.of(), Deep.differences(a, a, Set.of()), "equal");
checkEq(List.of("address", "x"), Deep.differences(Map.of("address", Map.of("city", "B")), Map.of("x", 1), Set.of()), "missing on either side");
Map<String, Object> n = new HashMap<>(); n.put("k", null);
checkEq(List.of("k"), Deep.differences(n, Map.of(), Set.of()), "null value is not the same as a missing key");
checkEq(List.of("a"), Deep.differences(Map.of("a", Map.of("b", 1)), Map.of("a", 1), Set.of()), "map against leaf");`,
    `import java.util.*;

class Deep {
    static List<String> differences(Map<String, Object> actual, Map<String, Object> expected, Set<String> ignored) {
        List<String> out = new ArrayList<>();
        walk("", actual, expected, ignored, out);
        Collections.sort(out);
        return out;
    }

    private static void walk(String prefix, Map<?, ?> a, Map<?, ?> b, Set<String> ignored, List<String> out) {
        Set<Object> keys = new HashSet<>(a.keySet());
        keys.addAll(b.keySet());
        for (Object k : keys) {
            String path = prefix + k;
            if (ignored.contains(path)) continue;
            if (!a.containsKey(k) || !b.containsKey(k)) { out.add(path); continue; }
            Object x = a.get(k), y = b.get(k);
            if (x instanceof Map<?, ?> mx && y instanceof Map<?, ?> my) walk(path + ".", mx, my, ignored, out);
            else if (!Objects.equals(x, y)) out.add(path);
        }
    }
}`],
],
'mockito': [
  ['m', 'What is a stub?', ['A double that gives prepared answers', 'A real object that is observed', 'An object that is only passed along', 'A test without assertions'], 0, 'It supplies the input that the code under test needs.'],
  ['m', 'An `InMemoryOrders` with a `HashMap` is a …', ['mock', 'fake', 'spy', 'dummy'], 1, 'It really works, but in a simpler way than the original.'],
  ['m', 'Which calls should you check with `verify`?', ['All of them', 'Only getters', 'Outgoing commands that are a result of the behaviour', 'Calls to private methods'], 2, 'Reading calls are details; their effect is seen in the result.'],
  ['m', 'What does an untaught mock method with return type `List` return?', ['`null`', 'An exception', 'A list with one null', 'An empty list'], 3, 'Mockito returns empty values for collections, optionals and streams.'],
  ['m', 'What is wrong with `verify(m).send("ana", any())`?', ['With one matcher, all arguments must be matchers', 'any() needs a type', 'verify needs times(1)', 'Strings cannot be checked'], 0, 'Correct: send(eq("ana"), any()).'],
  ['m', 'What does `verify(mailer).send(m)` check without a further argument?', ['At least one call', 'Exactly one call', 'Any number', 'No call'], 1, 'The default is times(1).'],
  ['m', 'What is an `ArgumentCaptor` for?', ['To teach answers', 'To count calls', 'To catch an argument that the code created itself and check it', 'To convert types'], 2, 'After that ordinary assertions with good messages follow.'],
  ['m', 'What is the difference between mock and spy?', ['A spy is faster', 'A mock records nothing', 'A spy works only with interfaces', 'With a spy the real methods run unless they are replaced'], 3, 'A mock has no behaviour of its own.'],
  ['m', 'Why `doReturn("x").when(spy).get(0)` instead of `when(spy.get(0)).thenReturn("x")`?', ['The second form calls the real method while teaching', 'The first is shorter', 'The second does not compile', 'There is no difference'], 0, 'On an empty list that throws an IndexOutOfBoundsException.'],
  ['m', 'How do you teach a `void` method to throw?', ['`when(m.send(x)).thenThrow(e)`', '`doThrow(e).when(m).send(x)`', '`verify(m).throws(e)`', 'It is not possible'], 1, 'when(…) needs a value, and void has none.'],
  ['m', 'What does the inline mock maker (default since Mockito 5) do?', ['It generates a subclass', 'It uses java.lang.reflect.Proxy only', 'It instruments the class, so that final classes can be mocked as well', 'It needs an interface'], 2, 'The bytecode asks for each object whether it is a mock.'],
  ['m', 'Why should Mockito be started with `-javaagent`?', ['It becomes faster', 'Otherwise verify does not work', 'Because of the licence', 'Dynamic loading of agents causes a warning since JDK 21 and is to be forbidden'], 3, 'JEP 451 prepares the change.'],
  ['m', 'When does `UnnecessaryStubbingException` appear?', ['A taught answer was never used (strict stubs)', 'A mock was called twice', 'A matcher is missing', 'A mock was not closed'], 0, 'A sign of copied preparation.'],
  ['m', 'What must you observe with `mockStatic`?', ['It works only with JUnit 4', 'It is valid only in the current thread and must be closed', 'It needs a spy', 'It changes the source'], 1, 'So use it in try-with-resources.'],
  ['m', 'What is the best way to control the current time in a test?', ['Mock LocalDate.now() statically', 'Change the system time', 'Pass a `Clock`', 'Thread.sleep'], 2, 'Clock.fixed makes the test repeatable without tricks.'],
  ['m', 'Why should you not mock the HTTP client of a library directly?', ['It is final', 'It is too slow', 'It is forbidden by the licence', 'The mock only repeats your own idea of its behaviour'], 3, 'Better an own adapter, tested against a real test server.'],
  ['m', 'What does `any(String.class)` match?', ['Every String, but not null', 'Everything including null', 'Only the empty String', 'Every object'], 0, 'Only any() without a type accepts null.'],
  ['m', 'What does `@MockitoBean` do in a Spring test?', ['The same as @Mock', 'It replaces a bean in the context by a mock and leads to a context of its own', 'It creates a spy', 'It starts a mail server'], 1, 'Every other combination costs a new context.'],
  ['m', 'Which method cannot be mocked with Mockito?', ['a final method', 'a static method', 'a private method', 'a method of a record'], 2, 'Test it through the public method, or extract a class.'],
  ['m', 'A mock returns a mock that returns a mock. What does this tell you?', ['The test is thorough', 'Mockito is configured wrongly', 'A spy is missing', 'The code reaches through its neighbours (Law of Demeter)'], 3, 'RETURNS_DEEP_STUBS hides the smell instead of removing it.'],
  ['o', `import static org.mockito.Mockito.*;
import java.util.*;
public class Main {
    interface S { String name(); int size(); boolean ok(); Optional<String> opt(); List<String> list(); Integer boxed(); }
    public static void main(String[] args) {
        S s = mock(S.class);
        System.out.println(s.name() + " " + s.size() + " " + s.ok() + " " + s.opt() + " " + s.list() + " " + s.boxed());
    }
}`, ['null 0 false Optional.empty [] 0', 'null 0 false null null null', '"" 0 false Optional.empty [] 0', 'null 0 false Optional.empty [] null'], 0, 'Wrappers get the zero value as well; a String stays null.', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
public class Main {
    interface S { int next(); }
    public static void main(String[] args) {
        S s = mock(S.class);
        when(s.next()).thenReturn(1, 2).thenThrow(new IllegalStateException("end"));
        try { for (int i = 0; i < 4; i++) System.out.print(s.next() + " "); }
        catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}`, ['1 2 2 2', '1 2 end', '1 end', '1 2 0 end'], 1, 'Consecutive answers; the last one would repeat for ever.', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
public class Main {
    interface S { String get(int id); }
    public static void main(String[] args) {
        S s = mock(S.class);
        when(s.get(anyInt())).thenReturn("any");
        when(s.get(7)).thenReturn("seven");
        System.out.print(s.get(7) + " " + s.get(8) + " ");
        when(s.get(anyInt())).thenReturn("new");
        System.out.println(s.get(7));
    }
}`, ['any any new', 'seven any seven', 'seven any new', 'any any any'], 2, 'The latest matching teaching wins, so the general one belongs first.', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> real = new ArrayList<>(List.of("a"));
        List<String> s = spy(real);
        s.add("b");
        real.add("c"); real.add("d");
        doReturn(99).when(s).size();
        System.out.println(real.size() + " " + s.size() + " " + s.get(1));
    }
}`, ['4 99 b', '3 2 b', '3 99 c', '3 99 b'], 3, 'The spy is a copy; the original is independent. Only size() was replaced.', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
public class Main {
    interface M { void send(String to, String text); }
    public static void main(String[] args) {
        M m = mock(M.class);
        m.send("ana", "hello");
        try { verify(m).send("ana", anyString()); System.out.println("ok"); }
        catch (org.mockito.exceptions.misusing.InvalidUseOfMatchersException e) { System.out.println("misuse"); }
    }
}`, ['misuse', 'ok', 'an AssertionError', 'nothing'], 0, 'One recorded matcher for two parameters: eq("ana") is missing.', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
public class Main {
    interface S { String f(String x); }
    public static void main(String[] args) {
        S s = mock(S.class);
        when(s.f(any(String.class))).thenReturn("typed");
        System.out.print(s.f("a") + " " + s.f(null) + " ");
        when(s.f(any())).thenReturn("any");
        System.out.println(s.f(null));
    }
}`, ['typed typed any', 'typed null any', 'typed null null', 'null null any'], 1, 'any(String.class) refuses null, any() accepts everything.', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
import java.util.*;
import org.mockito.*;
public class Main {
    interface M { void send(List<String> l); }
    public static void main(String[] args) {
        M m = mock(M.class);
        List<String> l = new ArrayList<>(List.of("a"));
        m.send(l);
        l.clear();
        ArgumentCaptor<List<String>> c = ArgumentCaptor.captor();
        verify(m).send(c.capture());
        System.out.println(c.getValue());
    }
}`, ['[a]', 'null', '[]', 'an exception'], 2, 'Mockito stores the reference, not a copy; a later change is visible.', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
public class Main {
    static class Tax { static int rate() { return 19; } }
    public static void main(String[] args) throws Exception {
        try (var t = mockStatic(Tax.class)) {
            t.when(Tax::rate).thenReturn(7);
            System.out.print(Tax.rate() + " ");
            Thread other = new Thread(() -> System.out.print(Tax.rate() + " "));
            other.start(); other.join();
        }
        System.out.println(Tax.rate());
    }
}`, ['7 7 19', '7 7 7', '7 0 19', '7 19 19'], 3, 'A static mock is valid only in its thread and until close().', { lib: 'Mockito 5' }],
  ['o', `import static org.mockito.Mockito.*;
public class Main {
    interface P { void pay(); } interface M { void send(); }
    public static void main(String[] args) {
        P p = mock(P.class); M m = mock(M.class);
        m.send(); p.pay();
        verify(p).pay(); verify(m).send();
        var o = inOrder(p, m);
        o.verify(p).pay();
        try { o.verify(m).send(); System.out.println("in order"); }
        catch (AssertionError e) { System.out.println("wrong order"); }
    }
}`, ['wrong order', 'in order', 'an exception at the first verify', 'nothing'], 0, 'Ordinary verify ignores the order; InOrder looks for send after pay.', { lib: 'Mockito 5' }],
  ['o', `import java.lang.reflect.*;
import java.util.*;
interface Mail { void send(String to); int count(); }
public class Main {
    public static void main(String[] args) {
        List<String> calls = new ArrayList<>();
        Mail m = (Mail) Proxy.newProxyInstance(Mail.class.getClassLoader(), new Class<?>[]{Mail.class}, (p, method, a) -> {
            calls.add(method.getName() + (a == null ? "" : Arrays.toString(a)));
            return method.getReturnType() == int.class ? 0 : null;
        });
        m.send("ana"); m.count(); m.send("ben");
        System.out.println(calls);
    }
}`, ['[send, count, send]', '[send[ana], count, send[ben]]', '[send[ana], send[ben]]', '[]'], 1, 'A dynamic proxy that records calls is a mock in its simplest form.'],
  ['o', `import java.util.*;
class Fake {
    private final Map<Integer, String> map = new HashMap<>();
    void save(int id, String s) { map.put(id, s); }
    Optional<String> find(int id) { return Optional.ofNullable(map.get(id)); }
}
public class Main {
    public static void main(String[] args) {
        Fake f = new Fake();
        f.save(1, "OPEN"); f.save(1, "PAID");
        System.out.println(f.find(1).orElse("-") + " " + f.find(2).orElse("-"));
    }
}`, ['OPEN -', 'PAID OPEN', 'PAID -', 'OPEN PAID'], 2, 'A fake has state: the test looks at the result and not at the calls.'],
  ['o', `import static org.mockito.Mockito.*;
public class Main {
    static class Price { int net() { return 100; } int gross() { return net() + tax(); } int tax() { return 19; } }
    public static void main(String[] args) {
        Price m = mock(Price.class), s = spy(new Price());
        when(m.net()).thenReturn(50);
        doReturn(7).when(s).tax();
        System.out.println(m.gross() + " " + s.gross());
    }
}`, ['50 119', '69 107', '50 107', '0 107'], 3, 'On a mock gross() does not run at all; on a spy it calls the replaced tax().', { lib: 'Mockito 5' }],
  ['t', 'Explain dummy, stub, fake, spy and mock with examples.', 'A dummy only fills a parameter and is never used. A stub returns fixed answers, such as an exchange rate of 1.1, and thus provides the input. A fake has real but simplified behaviour: a repository on a HashMap. A spy is a real object that records calls and in which single methods can be replaced. A mock has expectations: after the test one checks which calls it received, for example that a mail was sent exactly once.\nThe distinction leads to two ways of checking. State: look at the result or the content of the fake. Interaction: look at the calls. State tests survive a refactoring better, so I verify calls only where the call itself is the result.'],
  ['t', 'When is using a mock the wrong decision?', 'With values: a real Order or List is shorter to build and behaves correctly. With types I do not own, such as an HTTP client or a JDBC driver: the mock repeats my assumption, and if this is wrong, the test is green and production is not. I put an adapter in front, mock that, and test the adapter against WireMock or a real database.\nWith code that only passes data along: the test then repeats the implementation line by line. And in the class under test itself: whoever needs a spy to replace an own method has two responsibilities in one class. The warning signs are mocks that return mocks, long preparation, and tests that break in every refactoring. Often a fake is better.'],
  ['t', 'How does Mockito create a mock technically, and why can it mock final classes?', 'Until version 4 the default was a subclass generated by Byte Buddy, which overrides all methods. Final classes and final or static methods cannot be overridden, so they could not be mocked. The inline mock maker, default since version 5, uses the Instrumentation API instead: it changes the bytecode of the class itself and inserts at the beginning of each method the question whether this object is a mock. If so, the handler answers, otherwise the original code runs.\nThe object is created without running a constructor. For instrumentation an agent is needed. Attaching it to the running JVM leads to a warning since JDK 21, and it will be forbidden by default later, so the agent should be given with -javaagent in the build.'],
  ['t', 'Why must all arguments be matchers as soon as one is?', 'Because a matcher does not pass itself to the method. any() returns null or 0 and registers a matcher object on a stack that belongs to the thread. When the method on the mock is called, Mockito sees only the ordinary values and the stack. If the stack has as many entries as the method has parameters, they can be assigned; with one entry for two parameters it is unknown to which it belongs, so InvalidUseOfMatchersException is thrown.\nTherefore fixed values are wrapped in eq(…). The mechanism also explains other rules: matchers must be written directly in the call, not stored in a variable first, and not used outside when and verify, since an unused matcher disturbs the next call, perhaps in another test.'],
  ['t', 'Would you mock the repository in the test of a service?', 'In the unit test of the service I replace it, because I want to test rules without a database. Preferably with a fake, an in-memory implementation of my own repository interface: the test then says “after placing the order it is stored as paid” and does not say which methods were called. With only one or two methods a stub by Mockito is quicker.\nThis does not prove that the repository works. For that there is a separate narrow integration test with the real database. And the fake must not lie: I let the same contract test run against the fake and the real implementation. With a Spring Data interface, which has dozens of inherited methods, I put my own small interface in between.'],
  ['t', 'What are strict stubs and why are they useful?', 'In strict mode, the default of MockitoExtension, Mockito reports two situations. If a taught answer is never used, the test ends with UnnecessaryStubbingException: the preparation was copied or the code no longer makes this call. If a method is called with other arguments than those taught, PotentialStubbingProblem is thrown at that place, instead of null being returned and a NullPointerException occurring much later.\nSo tests remain short and honest. If a common preparation in @BeforeEach is not needed by every test, lenient() marks it as optional; if this is needed often, the class should be split. With @MockitoBean in Spring tests the mode is lenient by default, so there I have to watch it myself.'],
  ['t', 'How do you test legacy code that calls `LocalDate.now()` and a static `MailUtil.send()` everywhere?', 'First I need a safety net without changing much. For the static method mockStatic in a try-with-resources block works; it applies only to the current thread and must be closed. With that I write a few characterization tests which record the present behaviour, including its oddities.\nThen I create seams. The class gets a Clock in the constructor, with a second constructor that passes Clock.systemDefaultZone(), so callers stay unchanged; LocalDate.now(clock) replaces the call. For the mail I introduce a small interface Mailer whose production implementation calls MailUtil. After that the static mocks can be removed. I do not mock LocalDate statically, because the test framework and libraries use the same class.'],
  ['t', 'What does `@InjectMocks` do, and which problems does it have?', 'It creates the object under test and passes the mocks of the test class to it: first through the largest constructor, otherwise through setters, otherwise directly into fields. That saves one line. The problems lie in its silence: if a parameter has no suitable mock, null is passed, and with field injection it is simply left out. If a dependency is added to the class, all tests still compile and fail with a NullPointerException.\nI prefer to call the constructor myself: new OrderService(orders, pay, mailer). Then the compiler reports a new dependency, the reader sees which neighbours exist, and I can mix fakes, stubs and real objects. A constructor with eight parameters then hurts in the test too, which is a useful signal.'],
  ['t', 'Your refactoring changed no behaviour, but 40 tests are red. What does this say?', 'The tests describe the implementation and not the behaviour. Typical causes are verify for every call, verifyNoMoreInteractions, exact arguments of internal calls and a mock for each class although all of them live in memory. Such tests make every improvement expensive and give no safety, because they are changed together with the code.\nI would not repair the forty tests one by one. I look for the public behaviour behind a group, write a few tests against this with real collaborators and fakes at the edge, and delete the ones that have become superfluous. For the future: verify only outgoing commands, use the smallest number of doubles, and test through the interface that callers use.'],
  ['t', 'How do you check with Mockito that nothing happens in an error case?', 'verifyNoInteractions(mailer) states that the object was not touched at all; verify(mailer, never()).send(any()) concerns one method. I take the first form if any contact would be wrong, and the second if other calls are allowed. It is important that the matcher is wide: never().send(order17) would be satisfied even if a mail had been sent to someone else.\nMoreover, such a test needs a counterpart that proves that the mail is sent in the good case, otherwise it would also be green if the service did nothing at all. For state I look at the fake: the order is not stored. For asynchronous code never() is dangerous, because the check may be made before the call happens; there I wait for a defined end first.'],
  ['c', 'A recording mail double', 'Write `class RecordingMailer implements Mailer` with `interface Mailer { void send(String to, String subject); }` (declare it too). Methods: `void failFor(String to)` (from then on `send` to this address throws `IllegalStateException("smtp: " + to)` and records nothing), `int count()`, `List<String> subjectsFor(String to)` in order, and `void verifySent(int times, String to)`, which throws `AssertionError("wanted 2 mails to ana, but was 1")` if the number is wrong.',
    `import java.util.*;

interface Mailer { void send(String to, String subject); }

class RecordingMailer implements Mailer {
    public void send(String to, String subject) { }
    void failFor(String to) { }
    int count() { return 0; }
    List<String> subjectsFor(String to) { return List.of(); }
    void verifySent(int times, String to) { }
}`,
    `RecordingMailer m = new RecordingMailer();
Mailer asInterface = m;
asInterface.send("ana", "one"); asInterface.send("ben", "two"); asInterface.send("ana", "three");
checkEq(3, m.count(), "all recorded");
checkEq(List.of("one", "three"), m.subjectsFor("ana"), "subjects in order");
checkEq(List.of(), m.subjectsFor("cleo"), "nobody");
m.verifySent(2, "ana"); m.verifySent(0, "cleo");
String msg = null;
try { m.verifySent(2, "ben"); } catch (AssertionError e) { msg = e.getMessage(); }
checkEq("wanted 2 mails to ben, but was 1", msg, "message");
m.failFor("ben");
String err = null;
try { m.send("ben", "four"); } catch (IllegalStateException e) { err = e.getMessage(); }
checkEq("smtp: ben", err, "taught failure");
checkEq(3, m.count(), "failed mail not recorded");
m.send("ana", "five");
checkEq(4, m.count(), "others still work");`,
    `import java.util.*;

interface Mailer { void send(String to, String subject); }

class RecordingMailer implements Mailer {
    private record Mail(String to, String subject) {}
    private final List<Mail> sent = new ArrayList<>();
    private final Set<String> broken = new HashSet<>();

    @Override public void send(String to, String subject) {
        if (broken.contains(to)) throw new IllegalStateException("smtp: " + to);
        sent.add(new Mail(to, subject));
    }
    void failFor(String to) { broken.add(to); }
    int count() { return sent.size(); }
    List<String> subjectsFor(String to) {
        return sent.stream().filter(m -> m.to().equals(to)).map(Mail::subject).toList();
    }
    void verifySent(int times, String to) {
        int n = subjectsFor(to).size();
        if (n != times) throw new AssertionError("wanted " + times + " mails to " + to + ", but was " + n);
    }
}`],
  ['c', 'A stub with consecutive answers', 'Write `class Answers<T> implements java.util.function.Supplier<T>` with the chainable methods `thenReturn(T value)` and `thenThrow(RuntimeException e)`. `get()` gives the answers one after another; the **last** one repeats for ever. Without any answer `get()` returns `null`. `int calls()` counts all calls of `get()`, including the throwing ones.',
    `import java.util.*;
import java.util.function.*;

class Answers<T> implements Supplier<T> {
    private T value;
    Answers<T> thenReturn(T value) { this.value = value; return this; }
    Answers<T> thenThrow(RuntimeException e) { return this; }
    public T get() { return value; }
    int calls() { return 0; }
}`,
    `Answers<String> a = new Answers<String>().thenReturn("a").thenThrow(new IllegalStateException("x")).thenReturn("b");
checkEq("a", a.get(), "first");
boolean thrown = false;
try { a.get(); } catch (IllegalStateException e) { thrown = true; }
check(thrown, "second throws");
checkEq("b", a.get(), "third"); checkEq("b", a.get(), "last repeats");
checkEq(4, a.calls(), "calls counted");
checkEq(null, new Answers<String>().get(), "untaught");
Answers<Integer> e = new Answers<Integer>().thenReturn(1).thenThrow(new IllegalStateException());
int n = 0; e.get();
for (int i = 0; i < 3; i++) try { e.get(); } catch (IllegalStateException x) { n++; }
checkEq(3, n, "last exception repeats");
checkEq(null, new Answers<String>().thenReturn(null).thenReturn("z").get(), "null is a real answer");
Answers<Integer> late = new Answers<Integer>().thenReturn(1); late.get(); late.thenReturn(2);
checkEq(2, late.get(), "answers can be added later");`,
    `import java.util.*;
import java.util.function.*;

class Answers<T> implements Supplier<T> {
    private final List<Supplier<T>> answers = new ArrayList<>();
    private int next = 0, calls = 0;

    Answers<T> thenReturn(T value) { answers.add(() -> value); return this; }
    Answers<T> thenThrow(RuntimeException e) { answers.add(() -> { throw e; }); return this; }

    @Override public T get() {
        calls++;
        if (answers.isEmpty()) return null;
        Supplier<T> answer = answers.get(Math.min(next, answers.size() - 1));
        if (next < answers.size()) next++;
        return answer.get();
    }
    int calls() { return calls; }
}`],
  ['c', 'A mock from a dynamic proxy', 'Write `class Mocks` with `static <T> T mock(Class<T> type, List<String> calls)`: a `java.lang.reflect.Proxy` for the interface that adds every call as `"name(arg1, arg2)"` to `calls` and returns default values: 0 for the numeric primitives `int`, `long`, `double`, `false` for `boolean`, `Optional.empty()`, an empty list for `List`, otherwise `null`. `toString()` gives `"Mock of Name"`, `equals` compares identity, `hashCode` works; these three are **not** recorded.',
    `import java.lang.reflect.*;
import java.util.*;

class Mocks {
    @SuppressWarnings("unchecked")
    static <T> T mock(Class<T> type, List<String> calls) {
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type},
                (proxy, method, args) -> { calls.add(method.getName()); return null; });
    }
}`,
    `interface Shop { int stock(String item, int branch); long big(); double price(); boolean open(); Optional<String> owner(); List<String> items(); String name(); void close(); }
List<String> calls = new ArrayList<>();
Shop s = Mocks.mock(Shop.class, calls);
checkEq(0, s.stock("tea", 3), "int");
checkEq(0L, s.big(), "long"); checkEq(0.0, s.price(), "double"); checkEq(false, s.open(), "boolean");
checkEq(Optional.empty(), s.owner(), "Optional"); checkEq(List.of(), s.items(), "List"); checkEq(null, s.name(), "null");
s.close();
checkEq(List.of("stock(tea, 3)", "big()", "price()", "open()", "owner()", "items()", "name()", "close()"), calls, "recorded calls");
checkEq("Mock of Shop", s.toString(), "toString");
check(s.equals(s) && !s.equals(Mocks.mock(Shop.class, calls)), "equals by identity");
check(new HashSet<>(List.of(s)).contains(s), "hashCode usable");
checkEq(8, calls.size(), "Object methods not recorded");`,
    `import java.lang.reflect.*;
import java.util.*;

class Mocks {
    @SuppressWarnings("unchecked")
    static <T> T mock(Class<T> type, List<String> calls) {
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (proxy, method, args) -> {
            if (method.getDeclaringClass() == Object.class)
                return switch (method.getName()) {
                    case "toString" -> "Mock of " + type.getSimpleName();
                    case "equals" -> proxy == args[0];
                    default -> System.identityHashCode(proxy);
                };
            StringJoiner text = new StringJoiner(", ", method.getName() + "(", ")");
            if (args != null) for (Object a : args) text.add(String.valueOf(a));
            calls.add(text.toString());
            return empty(method.getReturnType());
        });
    }

    private static Object empty(Class<?> t) {
        if (t == int.class) return 0;
        if (t == long.class) return 0L;
        if (t == double.class) return 0.0;
        if (t == boolean.class) return false;
        if (t == Optional.class) return Optional.empty();
        if (t == List.class) return List.of();
        return null;
    }
}`],
],
'tdd': [
  ['m', 'What is the right order in TDD?', ['Red, green, refactor', 'Green, red, refactor', 'Refactor, red, green', 'Design, code, test'], 0, 'First a failing test, then the simplest code, then a better structure.'],
  ['m', 'Why should you see the test fail first?', ['It trains patience', 'It proves that the test can detect the missing behaviour', 'The IDE needs it', 'It warms up the JIT'], 1, 'Otherwise it may check nothing at all.'],
  ['m', 'What is forbidden during the refactoring step?', ['Renaming', 'Extracting methods', 'Adding new behaviour', 'Changing tests'], 2, 'New behaviour begins with a new red test.'],
  ['m', 'What does “fake it” mean?', ['Using mocks', 'Skipping the test', 'Falsifying the coverage', 'Returning a constant at first and generalising step by step'], 3, 'So the test itself is checked before the algorithm.'],
  ['m', 'What is triangulation?', ['A second example that forces the generalisation', 'Three tests per method', 'Testing with three people', 'A coverage metric'], 0, 'With two different examples the constant no longer works.'],
  ['m', 'You have been red for twenty minutes. What is advisable?', ['Go on until it works', 'Return to the last green state and take a smaller step', 'Delete the test', 'Write more tests'], 1, 'The step was too large.'],
  ['m', 'What is a test list?', ['The report of the build', 'All tests written in advance', 'A note of the cases that are still to be done', 'A JUnit suite'], 2, 'New ideas are put there instead of into the code.'],
  ['m', 'A test is hard to write because it needs nine objects. What does it say?', ['TDD does not work here', 'A better mocking library is needed', 'The test is too short', 'The class has too many dependencies'], 3, 'The pain in the test is feedback on the design.'],
  ['m', 'What did the study by Nagappan et al. (Microsoft, IBM) report about TDD?', ['Clearly fewer defects and more initial development time', 'No defects any more', 'Half the development time', 'No difference at all'], 0, '40–90 % fewer defects, 15–35 % more time at the beginning.'],
  ['m', 'What is typical of outside-in TDD?', ['Beginning with the database', 'An outer acceptance test and mocks for neighbours that are not built yet', 'No tests at the edge', 'Tests after the code'], 1, 'The London school discovers interfaces from the outside.'],
  ['m', 'What is the advantage of a test data builder?', ['It is faster than a constructor', 'It checks the data', 'The test names only the values that matter', 'It replaces assertions'], 2, 'Everything else has sensible defaults, and new fields break nothing.'],
  ['m', 'What is an Object Mother?', ['The superclass of all tests', 'A mock with defaults', 'A bean factory', 'A class with factory methods for well-known example objects'], 3, 'For example Orders.paid().'],
  ['m', 'What is the risk of an Object Mother?', ['Values that the test asserts are hidden in it', 'It is slow', 'It needs reflection', 'It only works with records'], 0, 'If somebody changes the mother, tests break in distant places.'],
  ['m', 'What is a characterization test?', ['A test of characters', 'A test that records the present behaviour of old code', 'A test for toString', 'A test of performance'], 1, 'The safety net before changes in legacy code.'],
  ['m', 'During characterization you find an obvious bug. What do you do?', ['Repair it at once in passing', 'Ignore it for ever', 'Record it, clarify it, and change it in a separate step', 'Delete the method'], 2, 'Someone may rely on the present behaviour.'],
  ['m', 'What is a spike?', ['A performance test', 'A failing test', 'A production problem', 'Short throw-away code for learning, without tests'], 3, 'Afterwards it is deleted and built properly.'],
  ['m', 'What does “make the change easy, then make the easy change” mean?', ['Refactor first with green tests, then add the feature', 'Only do easy tasks', 'Copy code first', 'Change the tests first'], 0, 'Two separate steps, each of them safe.'],
  ['m', 'A customer reports a bug. What is the first step in TDD?', ['Repair and deploy', 'Write a test that shows the bug and is red', 'Restart the server', 'Increase the coverage'], 1, 'Then you know that the repair works and the bug stays away.'],
  ['m', 'Which claim about TDD is wrong?', ['It gives feedback on the interface', 'Tests are written one at a time', 'All tests are written before the first line of code', 'Refactoring is part of every round'], 2, 'That would be a specification in advance, not TDD.'],
  ['m', 'For which work does strict test-first bring least?', ['Tax rules', 'A parser', 'Pricing', 'Exploring an unknown library'], 3, 'There you do not know yet what the result should be.'],
  ['o', `static int pay(int n) { return n / 3 * 2 + n % 3; }
StringBuilder sb = new StringBuilder();
for (int n = 0; n <= 7; n++) sb.append(pay(n));
System.out.println(sb);`, ['01223445', '01234567', '01222444', '01233455'], 0, 'Every third one is free: 3 → 2, 6 → 4.'],
  ['o', `static int fake(int... cents) { return 390; }
static int real(int... cents) { return Arrays.stream(cents).sum(); }
System.out.println((fake(390) == 390) + " " + (fake(390, 500) == 890) + " " + (real(390, 500) == 890));`, ['true true true', 'true false true', 'false false true', 'true false false'], 1, 'The second example (triangulation) refutes the constant.'],
  ['o', `import java.util.*;
class B {
    private final List<String> items = new ArrayList<>();
    B with(String s) { items.add(s); return this; }
    List<String> build() { return items; }
}
public class Main {
    public static void main(String[] args) {
        B base = new B().with("tea");
        List<String> a = base.with("cake").build(), b = base.with("milk").build();
        System.out.println(a + " " + (a == b));
    }
}`, ['[tea, cake] false', '[tea, cake] true', '[tea, cake, milk] true', '[tea, milk] false'], 2, 'A mutable builder that is shared leaks state between tests; build() should copy.'],
  ['o', `record C(String name, String city, boolean vip) {
    static C aCustomer() { return new C("Ana", "Berlin", false); }
    C inCity(String c) { return new C(name, c, vip); }
    C asVip() { return new C(name, city, true); }
}
public class Main {
    public static void main(String[] args) {
        C base = C.aCustomer();
        C x = base.asVip().inCity("Bern");
        System.out.println(base + " " + x.vip() + x.city());
    }
}`, ['C[name=Ana, city=Bern, vip=true] trueBern', 'C[name=Ana, city=Berlin, vip=false] falseBern', 'C[name=Ana, city=Berlin, vip=true] trueBern', 'C[name=Ana, city=Berlin, vip=false] trueBern'], 3, 'Each method returns a new object; the base stays unchanged.'],
  ['o', `static String legacy(String name, int cents) {
    String s = name.toUpperCase().substring(0, Math.min(3, name.length()));
    return s + ";" + cents / 100 + "," + cents % 100;
}
System.out.println(legacy("Ana Maria", 4905) + " " + legacy("Bo", 100));`, ['ANA;49,5 BO;1,0', 'ANA;49,05 BO;1,00', 'Ana;49,5 Bo;1,0', 'ANA;49.05 BO;1.0'], 0, 'A characterization test records exactly this, including the missing zero in 49,05.'],
  ['o', `static int add(String s) {
    if (s.isEmpty()) return 0;
    int sum = 0;
    for (String p : s.split("[,\\n]")) sum += Integer.parseInt(p);
    return sum;
}
System.out.println(add("") + " " + add("7") + " " + add("1,2\\n3"));`, ['0 7 12', '0 7 6', '0 7 123', 'NumberFormatException'], 1, 'String Calculator after three rounds: empty, one number, two separators.'],
  ['o', `static String roman(int n) {
    int[] v = {10, 9, 5, 4, 1};
    String[] r = {"X", "IX", "V", "IV", "I"};
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < v.length; i++) while (n >= v[i]) { sb.append(r[i]); n -= v[i]; }
    return sb.toString();
}
System.out.println(roman(4) + " " + roman(8) + " " + roman(19));`, ['IIII VIII XVIIII', 'IV IIX XIX', 'IV VIII XIX', 'IV VIII IXX'], 2, 'The well-known kata: 4 and 9 become entries of the table instead of special cases.'],
  ['o', `List<String> list = new ArrayList<>(List.of("empty", "one", "many"));
List<String> done = new ArrayList<>();
while (!list.isEmpty()) {
    String t = list.remove(0);
    if (t.equals("one")) list.add("negative");       // an idea on the way
    done.add(t);
}
System.out.println(done);`, ['[empty, one, negative, many]', '[empty, one, many]', '[negative, empty, one, many]', '[empty, one, many, negative]'], 3, 'A new idea is written at the end of the list and does not interrupt the step.'],
  ['o', `Map<String, Integer> prices = Map.of("tea", 390, "coffee", 500);
Map<String, int[]> offers = Map.of("coffee", new int[]{2, 800});
int total = 0;
for (var e : Map.of("tea", 1, "coffee", 5).entrySet()) {
    int n = e.getValue(), p = prices.get(e.getKey());
    int[] o = offers.get(e.getKey());
    total += o == null ? n * p : n / o[0] * o[1] + n % o[0] * p;
}
System.out.println(total);`, ['2490', '2890', '2390', '2100'], 0, '390 + (2 × 800 + 500) = 2490: the rule is data and needs no further if.'],
  ['o', `int round = 0;
Integer[] versions = {null, 390, 780};                 // null = does not compile yet
StringBuilder log = new StringBuilder();
for (Integer v : versions) {
    round++;
    boolean one = v != null && v == 390 * 1, two = v != null && v == 390 * 2;
    log.append(round).append(one || two ? "g" : "r").append(' ');
}
System.out.println(log.toString().trim());`, ['1g 2g 3r', '1r 2g 3g', '1r 2r 3g', '1r 2g 3r'], 1, 'A test that does not compile counts as red.'],
  ['o', `static boolean leap(int y) { return y % 4 == 0 && (y % 100 != 0 || y % 400 == 0); }
StringBuilder sb = new StringBuilder();
for (int y : new int[]{2023, 2024, 1900, 2000}) sb.append(leap(y) ? "L" : "-");
System.out.println(sb);`, ['-LL-', '-LLL', '-L-L', '-L--'], 2, 'Four examples, four rules: exactly one test per rule in the kata Leap Year.'],
  ['o', `static String mother() { return "PAID:390"; }
String order = mother();
int expected = 390;                                     // where does this number come from?
System.out.print((Integer.parseInt(order.split(":")[1]) == expected) + " ");
order = order.replace("390", "490");                    // someone changes the mother
System.out.println(Integer.parseInt(order.split(":")[1]) == expected);`, ['true true', 'false false', 'false true', 'true false'], 3, 'The asserted value was hidden in the Object Mother: a change there breaks a distant test.'],
  ['t', 'Explain red-green-refactor and the purpose of each step.', 'Red: I write one small test for the next behaviour and let it run. It has to fail, and for the reason I expect; this proves that it checks something, and it forces me to decide on the name, parameters and return value from the caller’s side. Green: I write the simplest code that passes, even if it is ugly. So “does it work?” is separated from “is it well built?”.\nRefactor: with all tests green I improve names and structure and remove duplication, in the tests as well, without adding behaviour. Then the next test. A round takes minutes. If the third step is left out, the result is well-tested but bad code, and that is the most frequent way in which TDD fails in practice.'],
  ['t', 'What does TDD do for the design? What does it not do?', 'The test is the first user of the interface. If it needs a long preparation, the class has too many dependencies; if the result cannot be checked, a return value or a seam is missing; if it needs the current time, a Clock should be a parameter. So I get feedback before the code exists, and usually small classes with passed-in neighbours arise.\nIt does not supply the idea. An algorithm, an architecture or a data model must still be thought up; TDD only tells quickly whether it works in the small. It does not find races, security holes or misunderstandings with other systems. That is why design considerations before and during the refactoring step remain necessary, together with tests at other levels.'],
  ['t', 'A colleague says: “TDD doubles the development time.” How do you answer?', 'The initial time does rise; the study by Nagappan and others at Microsoft and IBM found about 15 to 35 percent, together with 40 to 90 percent fewer defects before release. Other studies are more cautious, so I would not promise a number. What matters is the total time: searching for errors, repeating manual checks, fear of changing code, and bugs in production.\nI would also differentiate. For rules with many cases, such as prices or permissions, test-first is often faster even in the short term, because otherwise I test the same cases by hand. For exploring a library or a layout it does not fit. A fair experiment is one feature with real rules in the next sprint, and afterwards looking at the bugs.'],
  ['t', 'How do you choose the next test?', 'From the test list, which I write before starting: empty, one, many, boundaries, errors, special rules. The next test should force something new and be reachable in a small step. I begin with the simplest case that brings the interface into being and not with the most complicated rule. The word ZOMBIES (zero, one, many, boundaries, interface, exceptions, simple) helps as a reminder.\nIf a test passes at once without any change, it was superfluous or the code is already more general than needed; I check then whether the test can fail at all. If it demands a great leap, I look for an intermediate step, or first refactor so that the new thing fits in easily. New ideas go onto the list and not into the present step.'],
  ['t', 'Compare test data builder and Object Mother.', 'An Object Mother offers named, complete examples: Orders.paid(), Customers.ana(). That is short and creates a common language in the team. With each variation a method is added, however, and values that a test asserts are hidden far away. A builder has defaults for everything, and the test overrides what it needs: anOrder().byVip().with(3, "tea").build(). The reader sees on what the result depends, and a new field needs one default instead of eighty changes.\nThey can be combined: the mother returns a builder in a known state, which the test varies. It is important that builders are immutable, or that each test creates its own, and that every checked value is visible in the test.'],
  ['t', 'You must change a 600-line method without tests. How do you proceed?', 'First I need a net. I write characterization tests: call the method with typical and strange inputs, let the test fail, and copy the actual result as the expected value. For large outputs I store the text in a file, a golden master. Coverage shows me which branches I have not reached yet. If a dependency is in the way, such as the time or a database, I create a seam with a tiny, mechanical change, for example an additional parameter.\nThen I extract the place that has to change into a small class. For this I work test-first: red test for the new behaviour, code, refactor. Errors that I find on the way are noted and clarified, not repaired in passing. I do not clean up the whole method, only the area around my change.'],
  ['t', 'What is the difference between inside-out and outside-in TDD?', 'Inside-out, the classic school, begins with the core of the domain, for example the price calculation, and builds outwards. Real objects are used, so few mocks are needed, and the tests check results. The danger is to build something that the outside does not need in this form. Outside-in, the London school, begins with an acceptance test at the edge. The first class needs neighbours that do not exist; their interfaces are designed from its needs and replaced by mocks, until they are built themselves.\nThis leads to interfaces that suit the caller, but the tests know the structure and break more easily during refactoring. I use the first for rules and algorithms and the second for processes between several systems, often with one acceptance test as a frame.'],
  ['t', 'What is the relationship between TDD and BDD?', 'BDD arose out of TDD: Dan North noticed that beginners stumble over the word test. So he speaks of behaviour and formulates examples as sentences: Given a cart of 100 euros, When the voucher TEN is entered, Then 90 euros are due. The emphasis is on the conversation: developers, testers and the business side find examples together before anything is built.\nTechnically BDD is usually the outer loop: an acceptance test in the language of the business, inside which the TDD rounds run. Cucumber can execute the sentences, but it is not the essence; without the conversation it is only one more layer of text to be maintained. A JUnit test with good names and Given/When/Then sections can be BDD as well.'],
  ['t', 'Describe how you would solve a kata such as “String Calculator” in an interview.', 'First I clarify the rules: which separators, what with the empty string, negative numbers, overflow. Then I write the list of cases where everybody can see it: empty, one number, two, many, line break as a separator, own separator, negatives. The first test is add("") equals 0; I run it, see it red, return 0. After each step I run all tests and say what I am doing and why, for example that a constant is enough for now.\nWhen green I tidy up: names, extracted methods, duplicated test code. If a test stays red for long, I go back and take a smaller step. At the end I mention what is missing and what I would do next. Clean small steps with half of the features are better than everything at once without tests.'],
  ['t', 'What can go wrong when a team introduces TDD?', 'The most frequent error is leaving out the refactoring, because green feels finished; the code gets worse in spite of many tests. The second is testing implementation details: one test class per class, everything mocked, so each change of structure breaks dozens of tests, and people conclude that TDD prevents changes. The third is steps that are too large, where someone is red for an hour.\nThe fourth is dogma: 100 percent coverage as a target, tests for getters, test-first even for layouts. I would begin with voluntary pairs, a kata per week and a module with real rules, treat test code like production code in reviews, and keep the suite fast. If it takes ten minutes, nobody works in minute-long rounds.'],
  ['c', 'String Calculator', 'Work test-first: write your own list before you look at the hidden tests. `class StringCalculator` with `static int add(String s)`: empty → 0; numbers separated by comma **or** line break; an optional first line `//;` sets a different single separator (then line breaks still count). Negative numbers → `IllegalArgumentException("negatives not allowed: -1, -3")` naming all of them. Numbers above 1000 are ignored.',
    `class StringCalculator {
    static int add(String s) {
        return s.isEmpty() ? 0 : Integer.parseInt(s);
    }
}`,
    `checkEq(0, StringCalculator.add(""), "empty");
checkEq(7, StringCalculator.add("7"), "one number");
checkEq(10, StringCalculator.add("1,2,3,4"), "many");
checkEq(6, StringCalculator.add("1\\n2,3"), "line break");
checkEq(3, StringCalculator.add("//;\\n1;2"), "own separator");
checkEq(6, StringCalculator.add("//.\\n1.2\\n3"), "separator with a meaning in regex");
checkEq(6, StringCalculator.add("//|\\n1|2|3"), "pipe");
checkEq(1002, StringCalculator.add("2,1000,1001"), "above 1000 ignored");
String m = null;
try { StringCalculator.add("4,-1,2,-3"); } catch (IllegalArgumentException e) { m = e.getMessage(); }
checkEq("negatives not allowed: -1, -3", m, "all negatives named");
checkEq(0, StringCalculator.add("//;\\n"), "separator without numbers");`,
    `import java.util.*;
import java.util.regex.*;

class StringCalculator {
    static int add(String s) {
        String separator = ",", numbers = s;
        if (s.startsWith("//")) {
            separator = s.substring(2, 3);
            numbers = s.substring(4);
        }
        if (numbers.isEmpty()) return 0;
        int sum = 0;
        List<String> negatives = new ArrayList<>();
        for (String part : numbers.split("\\n|" + Pattern.quote(separator))) {
            int n = Integer.parseInt(part);
            if (n < 0) negatives.add(part);
            else if (n <= 1000) sum += n;
        }
        if (!negatives.isEmpty())
            throw new IllegalArgumentException("negatives not allowed: " + String.join(", ", negatives));
        return sum;
    }
}`],
  ['c', 'An immutable test data builder', 'Given `record User(String name, int age, List<String> roles, boolean active)` (declare it too). Write `class UserBuilder` with `static UserBuilder aUser()` (defaults: `"Ana"`, 30, no roles, active), `named(String)`, `aged(int)`, `withRole(String)` (adds one), `inactive()` and `build()`. Every method returns a **new** builder; a prepared builder can be shared between tests. The roles of the built user are unmodifiable.',
    `import java.util.*;

record User(String name, int age, List<String> roles, boolean active) {}

class UserBuilder {
    private String name = "Ana"; private int age = 30; private boolean active = true;
    private final List<String> roles = new ArrayList<>();
    static UserBuilder aUser() { return new UserBuilder(); }
    UserBuilder named(String n) { name = n; return this; }
    UserBuilder aged(int a) { age = a; return this; }
    UserBuilder withRole(String r) { roles.add(r); return this; }
    UserBuilder inactive() { active = false; return this; }
    User build() { return new User(name, age, roles, active); }
}`,
    `checkEq(new User("Ana", 30, List.of(), true), UserBuilder.aUser().build(), "defaults");
checkEq(new User("Ben", 17, List.of("USER", "ADMIN"), false),
    UserBuilder.aUser().named("Ben").aged(17).withRole("USER").withRole("ADMIN").inactive().build(), "all set");
UserBuilder base = UserBuilder.aUser().withRole("USER");
User a = base.withRole("ADMIN").named("Cleo").build(), b = base.inactive().build();
checkEq(List.of("USER", "ADMIN"), a.roles(), "first variation");
checkEq(new User("Ana", 30, List.of("USER"), false), b, "second variation does not see the first");
checkEq(new User("Ana", 30, List.of("USER"), true), base.build(), "base unchanged");
boolean refused = false;
try { a.roles().add("ROOT"); } catch (UnsupportedOperationException e) { refused = true; }
check(refused, "roles are unmodifiable");`,
    `import java.util.*;

record User(String name, int age, List<String> roles, boolean active) {}

class UserBuilder {
    private final User u;                                  // the state is itself immutable
    private UserBuilder(User u) { this.u = u; }

    static UserBuilder aUser() { return new UserBuilder(new User("Ana", 30, List.of(), true)); }

    UserBuilder named(String name) { return new UserBuilder(new User(name, u.age(), u.roles(), u.active())); }
    UserBuilder aged(int age)      { return new UserBuilder(new User(u.name(), age, u.roles(), u.active())); }
    UserBuilder inactive()         { return new UserBuilder(new User(u.name(), u.age(), u.roles(), false)); }
    UserBuilder withRole(String role) {
        List<String> roles = new ArrayList<>(u.roles());
        roles.add(role);
        return new UserBuilder(new User(u.name(), u.age(), List.copyOf(roles), u.active()));
    }
    User build() { return u; }
}`],
  ['c', 'Bowling', 'The classic kata. `class Bowling` with `void roll(int pins)` and `int score()` for a complete game: 10 frames of up to two rolls; a *spare* (10 with two rolls) counts 10 plus the **next** roll, a *strike* (10 with the first roll) 10 plus the **next two**. After a spare or strike in the 10th frame there are one or two bonus rolls, which count only as a bonus. Suggested order of tests: gutter game, all ones, one spare, one strike, perfect game.',
    `class Bowling {
    private int score = 0;
    void roll(int pins) { score += pins; }
    int score() { return score; }
}`,
    `java.util.function.Function<int[], Integer> play = rolls -> { Bowling b = new Bowling(); for (int r : rolls) b.roll(r); return b.score(); };
checkEq(0, play.apply(new int[20]), "gutter game");
int[] ones = new int[20]; Arrays.fill(ones, 1);
checkEq(20, play.apply(ones), "all ones");
int[] spare = new int[20]; spare[0] = 5; spare[1] = 5; spare[2] = 3;
checkEq(16, play.apply(spare), "one spare");
int[] strike = new int[19]; strike[0] = 10; strike[1] = 3; strike[2] = 4;
checkEq(24, play.apply(strike), "one strike");
int[] perfect = new int[12]; Arrays.fill(perfect, 10);
checkEq(300, play.apply(perfect), "perfect game");
int[] fives = new int[21]; Arrays.fill(fives, 5);
checkEq(150, play.apply(fives), "all spares with fives");
checkEq(133, play.apply(new int[]{1, 4, 4, 5, 6, 4, 5, 5, 10, 0, 1, 7, 3, 6, 4, 10, 2, 8, 6}), "Uncle Bob’s example");
int[] tricky = new int[20]; tricky[1] = 10; tricky[2] = 3;
checkEq(16, play.apply(tricky), "0 and 10 is a spare, not a strike");`,
    `import java.util.*;

class Bowling {
    private final List<Integer> rolls = new ArrayList<>();

    void roll(int pins) { rolls.add(pins); }

    int score() {
        int score = 0, i = 0;
        for (int frame = 0; frame < 10; frame++) {
            if (pins(i) == 10) {                                   // strike
                score += 10 + pins(i + 1) + pins(i + 2);
                i += 1;
            } else {
                int two = pins(i) + pins(i + 1);
                score += two == 10 ? 10 + pins(i + 2) : two;       // spare or open frame
                i += 2;
            }
        }
        return score;
    }
    private int pins(int i) { return i < rolls.size() ? rolls.get(i) : 0; }
}`],
],
'coverage-mutation': [
  ['m', 'What does line coverage measure?', ['Which lines were executed by the tests', 'Which lines are checked by assertions', 'How many bugs remain', 'How many tests exist'], 0, 'A test without a single assertion raises it as well.'],
  ['m', 'Why is branch coverage more useful than line coverage?', ['It is faster to calculate', 'It shows that an outcome of a decision was never tested', 'It includes assertions', 'It is always higher'], 1, 'An `if` without `else` on one line looks complete in the line coverage.'],
  ['m', 'How many branches does JaCoCo count for `if (a && b)`?', ['1', '2', '4', '8'], 2, 'Two conditional jumps with two outcomes each.'],
  ['m', 'How does JaCoCo collect its data?', ['It reads the sources', 'It uses the debugger', 'It repeats every test', 'An agent inserts probes into the bytecode when classes are loaded'], 3, 'A boolean array per class records which places were reached.'],
  ['m', 'After adding `<argLine>-Xmx1g</argLine>` to Surefire the coverage is 0 %. Why?', ['The own argLine overwrote the one with the JaCoCo agent', 'JaCoCo needs 2 GB', 'Surefire ignores agents', 'The tests no longer run'], 0, 'Write @{argLine} in front of it.'],
  ['m', 'What is a mutant?', ['A flaky test', 'A copy of the program with one small deliberate change', 'A failing assertion', 'A generated input'], 1, 'For example >= instead of >.'],
  ['m', 'A mutant “survives”. What does it mean?', ['The program crashed', 'The mutant is equivalent in any case', 'No test noticed the change', 'The code is correct'], 2, 'A real error at this place would remain undiscovered too.'],
  ['m', 'What is an equivalent mutant?', ['One that is killed twice', 'One with a syntax error', 'One in the test code', 'One whose behaviour cannot be distinguished from the original'], 3, 'No test can kill it, so 100 % is not always reachable.'],
  ['m', 'How does PIT keep the run time bearable?', ['It runs only the tests that cover the mutated line', 'It mutates only one class', 'It skips slow tests', 'It uses the GPU'], 0, 'It mutates bytecode without recompiling, and puts the fastest tests first.'],
  ['m', 'PIT: “removed call to Mailer::send → SURVIVED”. What do you do?', ['Delete the call', 'Write a test that checks that the mail is sent', 'Exclude the class', 'Raise the coverage'], 1, 'Nobody checks this side effect so far.'],
  ['m', 'What is property-based testing?', ['Testing getters and setters', 'Testing of properties files', 'Checking a general rule with many generated inputs', 'Testing with fixed examples'], 2, 'The library looks for a counterexample.'],
  ['m', 'What is the purpose of shrinking?', ['It reduces memory', 'It shortens the test code', 'It deletes duplicates', 'It turns a found counterexample into the smallest possible one'], 3, 'A short input is understood at once.'],
  ['m', 'Which property is a round trip?', ['`parse(format(x))` equals `x`', '`f(f(x))` equals `f(x)`', 'The sum stays the same', 'The fast algorithm equals the slow one'], 0, 'There and back again gives the original.'],
  ['m', 'What does the test oracle pattern compare?', ['Two databases', 'The implementation with a simple, certainly correct one', 'Old and new logs', 'Two developers’ opinions'], 1, 'For example a clever sort against the one of the JDK.'],
  ['m', 'A property failed in CI. How do you repeat exactly this run?', ['Run it more often', 'Increase tries', 'Use the seed from the report', 'It is impossible, since it is random'], 2, 'The seed determines all generated values.'],
  ['m', 'What does ArchUnit check?', ['The run time', 'The sources with regular expressions', 'The database schema', 'Rules about dependencies between compiled classes'], 3, 'It reads the bytecode and runs as an ordinary test.'],
  ['m', 'What does `FreezingArchRule.freeze(rule)` do?', ['It accepts today’s violations and reports only new ones', 'It switches off the rule', 'It makes classes final', 'It repeats the check nightly'], 0, 'A way of introducing rules in old projects.'],
  ['m', 'What does Goodhart’s law say about a coverage target?', ['Higher is always better', 'As a target, the measure loses its value', 'Coverage must be 80 %', 'Tests are superfluous'], 1, 'People then optimise the number and not the tests.'],
  ['m', 'Which error does coverage never show?', ['An untested exception', 'A dead line', 'A requirement that was not implemented at all', 'A missing else case (branch coverage)'], 2, 'Missing code has no line that could be red.'],
  ['m', 'What is wrong with `assertEquals(net * 19 / 100, tax(net))`?', ['The order of the parameters', 'Integer division is forbidden', 'It is too slow', 'The expected value repeats the formula of the code'], 3, 'The same error in both places stays unnoticed; write the number.'],
  ['o', `static int price(int age, boolean member) { return age >= 18 && member ? 500 : 1000; }
static int mutant(int age, boolean member) { return age > 18 && member ? 500 : 1000; }
StringBuilder sb = new StringBuilder();
for (int age : new int[]{17, 18, 30}) sb.append(price(age, true) == mutant(age, true) ? "alive " : "killed ");
System.out.println(sb.toString().trim());`, ['alive killed alive', 'killed killed alive', 'alive alive killed', 'alive alive alive'], 0, 'Only the boundary value 18 distinguishes >= from >.'],
  ['o', `boolean[] probes = new boolean[4];
IntPredicate a = x -> { if (x > 0) { probes[0] = true; return true; } probes[1] = true; return false; };
IntPredicate b = x -> { if (x < 10) { probes[2] = true; return true; } probes[3] = true; return false; };
boolean r1 = a.test(5) && b.test(5);
boolean r2 = a.test(-1) && b.test(-1);
int n = 0; for (boolean p : probes) if (p) n++;
System.out.println(n + "/4 " + r1 + " " + r2);`, ['4/4 true false', '3/4 true false', '2/4 true true', '3/4 true true'], 1, 'With -1 the second condition is not evaluated; “b false” is still missing.'],
  ['o', `Map<String, IntBinaryOperator> mutants = new LinkedHashMap<>();
mutants.put("-", (x, y) -> x - y);
mutants.put("*", (x, y) -> x * y);
mutants.put("0", (x, y) -> 0);
List<String> alive = new ArrayList<>();
mutants.forEach((k, m) -> { if (m.applyAsInt(2, 2) == 4) alive.add(k); });      // test: add(2, 2) == 4
System.out.println(alive);`, ['[]', '[-]', '[*]', '[*, 0]'], 2, '2 + 2 = 2 * 2: an unlucky example lets a mutant live. add(2, 3) would kill it.'],
  ['o', `static String encode(String s) {
    StringBuilder o = new StringBuilder();
    for (int i = 0; i < s.length(); ) {
        int j = i;
        while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
        o.append(j - i).append(s.charAt(i));
        i = j;
    }
    return o.toString();
}
System.out.println(encode("aab") + " " + encode("a".repeat(10)) + " " + encode("").isEmpty());`, ['a2b1 a10 true', '2a1b 0a true', '2a1b 9a1a true', '2a1b 10a true'], 3, 'Two digits from ten on: the counterexample that breaks a one-digit decoder.'],
  ['o', `static int bulk(int n) { return n >= 100 ? n * 90 : n * 100; }
int first = -1;
for (int n = 0; n < 1000 && first < 0; n++) if (bulk(n + 1) < bulk(n)) first = n;
System.out.println(first + " " + bulk(first) + " " + bulk(first + 1));`, ['99 9900 9000', '100 9000 9090', '-1 0 0', '89 8900 9000'], 0, 'The property “more never costs less” is refuted at the discount limit.'],
  ['o', `System.out.println((Math.abs(Integer.MIN_VALUE) >= 0) + " " + (Math.abs(-5) >= 0) + " " + Math.abs(Integer.MIN_VALUE));`, ['true true 2147483648', 'false true -2147483648', 'false true 2147483647', 'true true 2147483647'], 1, 'A favourite of property tests: the edge case MIN_VALUE has no positive counterpart in int.'],
  ['o', `int n = 777, smallest = n;
IntPredicate fails = x -> x > 100;
boolean smaller = true;
while (smaller) {
    smaller = false;
    for (int c : new int[]{smallest / 2, smallest - 1})
        if (fails.test(c)) { smallest = c; smaller = true; break; }
}
System.out.println(smallest);`, ['777', '100', '101', '194'], 2, 'Halving first, then steps of one, down to the smallest failing value.'],
  ['o', `Random a = new Random(42), b = new Random(42), c = new Random(43);
int x = a.nextInt(1000), y = b.nextInt(1000);
boolean same = true, differs = false;
for (int i = 0; i < 20; i++) { int p = a.nextInt(1000), q = b.nextInt(1000), r = c.nextInt(1000); same &= p == q; differs |= p != r; }
System.out.println((x == y) + " " + same + " " + differs);`, ['true false true', 'false false true', 'true true false', 'true true true'], 3, 'The same seed gives the same sequence; that makes random tests repeatable.'],
  ['o', `UnaryOperator<String> clean = s -> s.trim().replace("  ", " ");
String s = "a    b";
String once = clean.apply(s), twice = clean.apply(once);
System.out.println(once.length() + " " + twice.length() + " " + once.equals(twice));`, ['4 3 false', '3 3 true', '6 6 true', '5 4 false'], 0, 'Four spaces become two and then one: not idempotent. The property f(f(x)) = f(x) finds this at once.'],
  ['o', `int decisions = 10;
System.out.println((1 << decisions) + " " + decisions * 2 + " " + (decisions + 1));`, ['100 20 10', '1024 20 11', '1024 10 11', '20 20 11'], 1, 'Ten independent ifs: 1024 paths, 20 branches, cyclomatic complexity 11.'],
  ['o', `Map<String, List<String>> uses = new TreeMap<>(Map.of(
    "OrderService", List.of("OrderRepository", "OrderController"),
    "OrderController", List.of("OrderService"),
    "SqlRepository", List.of("OrderRepository")));
uses.forEach((k, v) -> { for (String d : v) if (k.endsWith("Service") && d.endsWith("Controller")) System.out.println(k + " → " + d); });
System.out.println("done");`, ['done', 'OrderController → OrderService\ndone', 'OrderService → OrderController\ndone', 'OrderService → OrderRepository\ndone'], 2, 'An architecture rule is a question about the dependency graph.'],
  ['o', `static int max(List<Integer> l) { int m = 0; for (int x : l) if (x > m) m = x; return m; }
Random r = new Random(1);
int examples = 0, refuted = 0;
for (List<Integer> l : List.of(List.of(1, 3, 2), List.of(5))) if (max(l) == Collections.max(l)) examples++;
for (int i = 0; i < 200; i++) {
    List<Integer> l = r.ints(1 + r.nextInt(3), -100, 100).boxed().toList();
    if (max(l) != Collections.max(l)) refuted++;
}
System.out.println(examples + " " + (refuted > 0));`, ['1 true', '2 false', '0 true', '2 true'], 3, 'The examples are green; the oracle test finds lists with only negative numbers.'],
  ['t', 'What coverage do you demand in a project, and why?', 'I do not name one number for everything. Coverage says which code was not executed, and for that it is excellent: after writing a feature I look at the red and yellow lines and often find a forgotten error case. It does not say whether results are checked. As soon as a percentage becomes a target, people write tests that raise the number, and the difficult part stays untested.\nIn the build I use branch coverage of new code, about 80 percent, as a warning light, and a ratchet for the total so that it does not fall. For business rules such as prices I additionally look at the surviving mutants. Generated code and configuration are excluded so that the figure means something. And I say openly that a requirement which nobody implemented does not appear in any coverage report.'],
  ['t', 'Explain mutation testing. How do you read the results?', 'A tool such as PIT makes small changes in the bytecode: >= becomes >, + becomes -, a return value becomes 0, a call is removed. For each mutant the tests that cover this line are run. If one fails, the mutant is killed: the error would have been noticed. If all stay green, it survived, and I have a concrete hint: a boundary value, an unchecked side effect or a missing assertion.\nI read the survivors one by one and do not chase the percentage, because some mutants are equivalent: i != n instead of i < n in a normal loop behaves the same. No coverage means that no test reaches the line at all. Timeouts count as killed. I use it for modules with rules, at night or only for the lines changed in a pull request, because the run time is much greater than for normal tests.'],
  ['t', 'What is the difference between line, branch and path coverage? Give an example.', 'With `if (age >= 18 && member) price = price / 2;` on one line, a single call with an adult member gives 100 percent line coverage. Branch coverage asks whether each decision had both outcomes: in the bytecode there are two jumps with two outcomes each, and with this one call two of four are covered. That nobody tested the case without a discount becomes visible only here.\nPath coverage counts complete routes through the method; with ten independent decisions there are 1024, so it is not practical. For safety-critical software MC/DC is demanded: every single condition must be shown to influence the result on its own. In everyday life I look at branches.'],
  ['t', 'How do you find good properties for property-based tests?', 'I use patterns. Round trip: decode(encode(x)) gives x, useful for every format and mapping. Invariant: after a transfer the sum of all accounts is the same; after sorting the list has the same elements. Idempotence: cleaning twice is the same as cleaning once. Oracle: the optimised version gives the same as the naive one or the old one. Robustness: any input gives a result or the documented exception, never a NullPointerException.\nThe danger is programming the solution again in the test. If I notice that, I look for a weaker statement: not “the tax is net × 0.19” but “the tax is never negative and never falls when the net amount rises”. When such a sentence is refuted, it is sometimes not a bug but a question for the business side, and that is valuable too.'],
  ['t', 'Are random tests not flaky by definition? How does jqwik deal with it?', 'They would be, if a failure could not be repeated. A property-based library therefore uses a pseudo-random generator with a seed and prints it in the report; with the same seed the same thousand inputs arise. jqwik also stores the failed seed in a local database and runs it first next time. Thanks to shrinking I get a small counterexample, which I add to the suite as an ordinary example test, so that it is always checked.\nStill, a property may be green for weeks and then red without any change in the code. That is not flakiness in the bad sense: the bug was always there, and today it was found. If a team does not want surprises in pull requests, it can use a fixed seed there and a random one in the nightly build.'],
  ['t', 'How do you ensure that the architecture is still respected after two years?', 'With rules that can break the build. ArchUnit reads the compiled classes and checks sentences such as: classes in domain must not depend on web or on Spring; repositories are used only by services; there are no cycles between the slices. That runs as a normal unit test in a few seconds. Each rule gets a reason with because, so that the developer whose build fails understands it.\nIn an old project hundreds of violations would appear at once. There I freeze the rule: existing violations are stored, new ones are reported, and the list shrinks over time. What the tool does not see are dependencies through reflection, configuration or a shared database. For those and for the reasoning behind decisions I still need reviews and short decision records.'],
  ['t', 'Your report says 95 % coverage, yet a bug in the discount calculation reached production. How is that possible?', 'There are several explanations, and I would check them in this order. The line was executed but not checked: an integration test runs through the calculation and only looks at the status code. The value on the boundary was not tested: 100 pieces instead of 99. The code for the case is missing entirely, for example nobody thought of combining two vouchers; missing code has no line that could be red. Or the expected value in the test was calculated with the same wrong formula.\nAs a reaction I first write a test that shows the bug, then repair it. Then I run PIT for this module and look at the survivors, and add a property such as “the discount is never larger than the price”. I would not raise the coverage target, since the number was not the problem.'],
  ['t', 'How does JaCoCo work technically, and which problems do you know?', 'JaCoCo is a Java agent. When a class is loaded, it inserts probes into the bytecode at chosen points: assignments to a boolean array of the class. From these it can derive which instructions, branches and lines were executed. At the end the data are written to an exec file, and the report joins them with the class files and sources. The class files must be the same as at run time, otherwise it says that they do not match.\nKnown problems: an own argLine in Surefire replaces the agent; tests in several JVMs or modules need a merged report; code generated by Lombok or records needs filters; other tools that change bytecode at run time can lead to wrong results. And a line that throws an exception may appear uncovered, because the probe after it is never reached.'],
  ['t', 'When would you use example tests and when property tests?', 'Examples are the basis: they explain the rule to the reader, they are agreed with the business side, and each stands for a definite case. Everybody understands “three teas cost as much as two”. Properties are added where the space of inputs is large and the function is pure: parsers, formatters, calculations with money, date logic, data structures, sorting, state machines.\nThey find what I did not think of: empty strings, MIN_VALUE, emoji, duplicates. The effort lies in finding the statement and in generating valid inputs. For code with database or network they are too slow, since every property makes a thousand calls. A good combination: some examples as documentation, one or two properties as a search, and each counterexample found becomes a new example.'],
  ['t', 'How would you introduce mutation testing in a team with a large project?', 'Not for everything at once; the first run over a large code base takes hours and produces thousands of survivors that nobody reads. I choose one class with real rules that everybody knows, run PIT and show two or three survivors in the team meeting. This is usually convincing, because each one is a concrete bug that would not have been noticed.\nThen I configure it for a few packages with business logic, with target classes and target tests restricted, history for incremental analysis, and a nightly run. For pull requests only the changed lines are mutated and the survivors appear as comments, without breaking the build at first. A threshold comes only later, if at all, because equivalent mutants make a hard limit annoying.'],
  ['c', 'A small mutation tester', 'Write `class Mutation` with `static String report(IntBinaryOperator original, Map<String, IntBinaryOperator> mutants, List<int[]> inputs)`: each `int[]{a, b, expected}` is a test. If the original fails a test → `IllegalStateException`. A mutant is killed if at least one test gives another result **or throws a RuntimeException**. Return `"killed 2/3, alive: [name]"` with the names in the order of the map.',
    `import java.util.*;
import java.util.function.*;

class Mutation {
    static String report(IntBinaryOperator original, Map<String, IntBinaryOperator> mutants, List<int[]> inputs) {
        return "killed " + mutants.size() + "/" + mutants.size() + ", alive: []";
    }
}`,
    `Map<String, IntBinaryOperator> m = new LinkedHashMap<>();
m.put("minus", (a, b) -> a - b); m.put("times", (a, b) -> a * b); m.put("divide", (a, b) -> a / b);
checkEq("killed 2/3, alive: [times]", Mutation.report((a, b) -> a + b, m, List.of(new int[]{2, 2, 4})), "2 + 2 = 2 * 2");
checkEq("killed 3/3, alive: []", Mutation.report((a, b) -> a + b, m, List.of(new int[]{2, 2, 4}, new int[]{2, 3, 5})), "a better example");
checkEq("killed 0/3, alive: [minus, times, divide]", Mutation.report((a, b) -> a + b, m, List.of()), "no tests kill nothing");
checkEq("killed 1/3, alive: [minus, times]", Mutation.report((a, b) -> a + b, m, List.of(new int[]{0, 0, 0})), "exception kills");
boolean red = false;
try { Mutation.report((a, b) -> a + b, m, List.of(new int[]{1, 1, 3})); } catch (IllegalStateException e) { red = true; }
check(red, "suite must be green for the original");`,
    `import java.util.*;
import java.util.function.*;

class Mutation {
    static String report(IntBinaryOperator original, Map<String, IntBinaryOperator> mutants, List<int[]> inputs) {
        if (!passes(original, inputs)) throw new IllegalStateException("tests fail for the original");
        List<String> alive = new ArrayList<>();
        mutants.forEach((name, mutant) -> { if (passes(mutant, inputs)) alive.add(name); });
        return "killed " + (mutants.size() - alive.size()) + "/" + mutants.size() + ", alive: " + alive;
    }

    private static boolean passes(IntBinaryOperator f, List<int[]> inputs) {
        try {
            for (int[] t : inputs) if (f.applyAsInt(t[0], t[1]) != t[2]) return false;
            return true;
        } catch (RuntimeException e) {
            return false;                                  // a crash is noticed as well
        }
    }
}`],
  ['c', 'Property test with shrinking', 'Write `class Prop` with `static Optional<List<Integer>> counterexample(Predicate<List<Integer>> holds, long seed, int tries)`: generate `tries` lists with a `Random(seed)` (length 0 to 10, values −50 to 50). If one violates the property, **shrink** it: as long as possible, remove one element, or move one element one step towards 0, provided that it still fails. Return the shrunk list, or `Optional.empty()`.',
    `import java.util.*;
import java.util.function.*;

class Prop {
    static Optional<List<Integer>> counterexample(Predicate<List<Integer>> holds, long seed, int tries) {
        Random r = new Random(seed);
        for (int i = 0; i < tries; i++) {
            List<Integer> l = new ArrayList<>();
            for (int k = r.nextInt(11); k > 0; k--) l.add(r.nextInt(101) - 50);
            if (!holds.test(l)) return Optional.of(l);
        }
        return Optional.empty();
    }
}`,
    `checkEq(Optional.empty(), Prop.counterexample(l -> l.size() <= 10, 1, 500), "true property");
checkEq(Optional.of(List.of(-1)), Prop.counterexample(l -> l.stream().allMatch(x -> x >= 0), 1, 500), "smallest negative");
checkEq(Optional.of(List.of(0, 0, 0)), Prop.counterexample(l -> l.size() < 3, 2, 500), "smallest list of three");
checkEq(Optional.of(List.of(21)), Prop.counterexample(l -> l.stream().allMatch(x -> x <= 20), 3, 500), "just above the limit");
Optional<List<Integer>> unsorted = Prop.counterexample(l -> l.equals(l.stream().sorted().toList()), 4, 500);
check(unsorted.isPresent() && unsorted.get().size() == 2, "two elements suffice: " + unsorted);
check(unsorted.get().get(0) - unsorted.get().get(1) == 1, "neighbouring values: " + unsorted);
checkEq(Prop.counterexample(l -> l.size() < 5, 9, 300), Prop.counterexample(l -> l.size() < 5, 9, 300), "same seed, same result");`,
    `import java.util.*;
import java.util.function.*;

class Prop {
    static Optional<List<Integer>> counterexample(Predicate<List<Integer>> holds, long seed, int tries) {
        Random r = new Random(seed);
        for (int i = 0; i < tries; i++) {
            List<Integer> l = new ArrayList<>();
            for (int k = r.nextInt(11); k > 0; k--) l.add(r.nextInt(101) - 50);
            if (!holds.test(l)) return Optional.of(shrink(holds, l));
        }
        return Optional.empty();
    }

    private static List<Integer> shrink(Predicate<List<Integer>> holds, List<Integer> failing) {
        List<Integer> current = failing;
        while (true) {
            List<Integer> smaller = null;
            for (List<Integer> c : candidates(current)) if (!holds.test(c)) { smaller = c; break; }
            if (smaller == null) return List.copyOf(current);
            current = smaller;
        }
    }

    private static List<List<Integer>> candidates(List<Integer> l) {
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < l.size(); i++) { List<Integer> c = new ArrayList<>(l); c.remove(i); out.add(c); }
        for (int i = 0; i < l.size(); i++) {
            int v = l.get(i);
            if (v != 0) { List<Integer> c = new ArrayList<>(l); c.set(i, v - Integer.signum(v)); out.add(c); }
        }
        return out;
    }
}`],
  ['c', 'Architecture rules on a dependency graph', 'Write `class Arch` with `static List<String> violations(Map<String, Set<String>> uses, List<String> layers)`. `uses` maps class → used classes, names such as `"web.OrderController"`; the layer is the part before the first dot. `layers` lists the layers from top to bottom. Allowed: the same layer and **any lower** layer. Return violations as `"domain.Order -> web.Page"`, sorted. Classes in unknown layers are ignored (on both sides).',
    `import java.util.*;

class Arch {
    static List<String> violations(Map<String, Set<String>> uses, List<String> layers) {
        List<String> out = new ArrayList<>();
        uses.forEach((from, tos) -> { for (String to : tos) if (!from.equals(to)) out.add(from + " -> " + to); });
        return out;
    }
}`,
    `List<String> layers = List.of("web", "service", "domain");
Map<String, Set<String>> uses = Map.of(
    "web.Page", Set.of("service.Shop", "domain.Order", "web.Html"),
    "service.Shop", Set.of("domain.Order", "web.Page", "java.List"),
    "domain.Order", Set.of("web.Page", "service.Shop", "domain.Line"),
    "java.List", Set.of("web.Page"));
checkEq(List.of("domain.Order -> service.Shop", "domain.Order -> web.Page", "service.Shop -> web.Page"), Arch.violations(uses, layers), "upward dependencies");
checkEq(List.of(), Arch.violations(Map.of("web.A", Set.of("domain.B")), layers), "skipping a layer is allowed");
checkEq(List.of(), Arch.violations(Map.of(), layers), "empty");
checkEq(List.of("web.Page -> service.Shop"), Arch.violations(Map.of("web.Page", Set.of("service.Shop")), List.of("service", "web")), "order of the layers decides");`,
    `import java.util.*;

class Arch {
    static List<String> violations(Map<String, Set<String>> uses, List<String> layers) {
        List<String> out = new ArrayList<>();
        uses.forEach((from, targets) -> {
            int a = layers.indexOf(layer(from));
            for (String to : targets) {
                int b = layers.indexOf(layer(to));
                if (a >= 0 && b >= 0 && b < a) out.add(from + " -> " + to);
            }
        });
        Collections.sort(out);
        return out;
    }
    private static String layer(String name) {
        int dot = name.indexOf('.');
        return dot < 0 ? name : name.substring(0, dot);
    }
}`],
],
'testing-hard-things': [
  ['m', 'What is a flaky test?', ['One that gives different results without a change of the code', 'A slow test', 'A test without assertions', 'A disabled test'], 0, 'It depends on an input that nobody controls.'],
  ['m', 'What is the best way to test code that depends on the current date?', ['Change the system time', 'Pass a `java.time.Clock` in', 'Run the test only on weekdays', 'Mock `LocalDate`'], 1, 'Clock.fixed makes every moment repeatable.'],
  ['m', 'A session expires after 30 minutes. What does the test need?', ['Thread.sleep', 'A longer time limit', 'A clock that the test can move forward', 'A scheduler'], 2, 'So 29 and 30 minutes can be tested exactly, in milliseconds.'],
  ['m', 'Why is `Thread.sleep(500)` before an assertion wrong?', ['It is deprecated', 'It blocks the garbage collector', 'It only works in the main thread', 'It is too short under load and too long otherwise'], 3, 'Wait for the event itself, with a generous limit.'],
  ['m', 'What does Awaitility do?', ['It asks repeatedly until a condition is true or the limit is reached', 'It sleeps for a fixed time', 'It repeats failed tests', 'It moves the clock'], 0, 'In the good case it returns after a few milliseconds.'],
  ['m', 'How do you make a test with random values repeatable?', ['By more repetitions', 'By a known seed that is shown in the failure message', 'By SecureRandom', 'By sorting the values'], 1, 'The same seed gives the same sequence.'],
  ['m', 'Why does a test that compares `Set.of("a","b","c").toString()` fail sometimes?', ['Set.of is not thread-safe', 'toString is not implemented', 'The iteration order changes with each JVM start', 'Strings are compared by reference'], 2, 'A random salt is chosen on purpose, so that nobody relies on the order.'],
  ['m', 'A test is green alone and red in the suite. What is the most likely cause?', ['A compiler error', 'Too few assertions', 'A slow machine', 'State that another test left behind'], 3, 'The polluter is green, the victim is red.'],
  ['m', 'How do you find the polluter among 1000 preceding tests efficiently?', ['By halving the set again and again, about ten runs', 'By reading all of them', 'By running each one alone', 'By deleting tests'], 0, 'log2(1000) is about 10.'],
  ['m', 'What does JUnit’s `@TempDir` do?', ['It sets java.io.tmpdir', 'It gives the test an empty directory and deletes it afterwards', 'It mocks Files', 'It creates a RAM disk'], 1, 'No fixed paths, no left-over files.'],
  ['m', 'Which executor makes asynchronous logic run sequentially in a test?', ['`Executors.newCachedThreadPool()`', '`ForkJoinPool.commonPool()`', '`Runnable::run`', '`new Timer()`'], 2, 'execute() then runs the task at once in the calling thread.'],
  ['m', 'What does a green stress test prove about thread safety?', ['That the class is safe', 'That there are no deadlocks', 'That it is fast', 'Nothing for certain; it can only show errors'], 3, 'A race may appear once in a million runs or on another CPU only.'],
  ['m', 'Why do the threads of a stress test wait at a barrier first?', ['So that they start together and really compete', 'To save memory', 'Because of the thread names', 'To avoid exceptions'], 0, 'Otherwise the first thread may be finished before the last one starts.'],
  ['m', 'Where does an exception go that is thrown in a bare `Thread` during a test?', ['It makes the test fail', 'It is printed, but the test does not notice it', 'It stops the JVM', 'It is thrown by start()'], 1, 'Use a Future and get(), which passes it on.'],
  ['m', 'What prints `String.format("%.2f", 1.5)`?', ['Always 1.50', 'Always 1,50', 'It depends on the default locale of the JVM', '1.5'], 2, 'Give Locale.ROOT or the wanted locale explicitly.'],
  ['m', 'Since which Java version is UTF-8 the default charset on every platform?', ['8', '11', '17', '18'], 3, 'JEP 400; before that the operating system decided.'],
  ['m', 'A test fails in 1 % of the runs. How likely are 100 green runs in a row?', ['About 37 %', 'About 1 %', '0 %', 'About 99 %'], 0, '0.99 to the power of 100: many green runs do not prove a repair.'],
  ['m', 'What is a sensible quarantine for flaky tests?', ['Deleting them at once', 'They run without blocking, with an owner and a date', '@Disabled without comment', 'Retry until green'], 1, 'Without a date the quarantine becomes a cemetery.'],
  ['m', 'What is dangerous about automatic retries?', ['They need more memory', 'They are not supported by Maven', 'A real race in the production code is hidden', 'They change the seed'], 2, 'There are always two suspects: the test and the program.'],
  ['m', 'Which tool explores interleavings of low-level concurrent code systematically?', ['JMH', 'JaCoCo', 'Gatling', 'jcstress'], 3, 'It is written by the OpenJDK developers for memory model questions.'],
  ['o', `Clock c = Clock.fixed(Instant.parse("2026-12-31T23:30:00Z"), ZoneId.of("Europe/Berlin"));
System.out.println(LocalDate.now(c) + " " + LocalDate.now(c.withZone(ZoneId.of("America/New_York"))));`, ['2027-01-01 2026-12-31', '2026-12-31 2026-12-31', '2027-01-01 2027-01-01', '2026-12-31 2027-01-01'], 0, 'The same instant is two different days, depending on the zone.'],
  ['o', `ZonedDateTime z = ZonedDateTime.of(2026, 3, 28, 12, 0, 0, 0, ZoneId.of("Europe/Berlin"));
System.out.println(z.plusDays(1).getHour() + " " + z.plusHours(24).getHour());`, ['12 12', '12 13', '13 12', '11 12'], 1, 'The night to 29 March is an hour shorter: a calendar day is not 24 hours.'],
  ['o', `System.out.println(LocalDate.of(2026, 1, 31).plusMonths(1) + " " + LocalDate.of(2024, 2, 29).plusYears(1) + " " + LocalDate.of(2026, 1, 31).plusMonths(1).plusMonths(1));`, ['2026-02-28 2025-02-28 2026-03-31', '2026-03-03 2025-03-01 2026-04-03', '2026-02-28 2025-02-28 2026-03-28', '2026-03-01 2025-03-01 2026-04-01'], 2, 'The day is cut down to the end of the month, and the lost days do not return.'],
  ['o', `Random a = new Random(7), b = new Random(7);
List<Integer> x = new ArrayList<>(List.of(1, 2, 3, 4, 5)), y = new ArrayList<>(x);
Collections.shuffle(x, a); Collections.shuffle(y, b);
boolean first = x.equals(y);
Collections.shuffle(x, a);
Collections.sort(x);
System.out.println(first + " " + x);`, ['false [1, 2, 3, 4, 5]', 'true [5, 4, 3, 2, 1]', 'false [5, 4, 3, 2, 1]', 'true [1, 2, 3, 4, 5]'], 3, 'The same seed gives the same shuffle.'],
  ['o', `import java.util.concurrent.*;
import java.util.*;
class Importer {
    private final Executor ex; final List<String> log = new ArrayList<>();
    Importer(Executor ex) { this.ex = ex; }
    void start() { log.add("start"); ex.execute(() -> log.add("work")); log.add("end"); }
}
public class Main {
    public static void main(String[] args) {
        Importer direct = new Importer(Runnable::run);
        direct.start();
        List<Runnable> queue = new ArrayList<>();
        Importer later = new Importer(queue::add);
        later.start();
        System.out.print(direct.log + " " + later.log + " ");
        queue.forEach(Runnable::run);
        System.out.println(later.log);
    }
}`, ['[start, work, end] [start, end] [start, end, work]', '[start, end, work] [start, end] [start, end, work]', '[start, work, end] [start, work, end] [start, work, end]', '[start, work, end] [] [work]'], 0, 'Two test executors: one runs at once, one collects until the test wants it.'],
  ['o', `int suspects = 1000, runs = 0;
while (suspects > 1) { suspects = (suspects + 1) / 2; runs++; }
System.out.println(runs);`, ['9', '10', '500', '999'], 1, 'Halving finds one polluter among a thousand tests in ten runs.'],
  ['o', `static Locale shown = Locale.ROOT;
static String price() { return String.format(shown, "%.2f", 1.5); }
String before = price();
shown = Locale.GERMANY;                 // another test, without resetting
String after = price();
System.out.println(before + " " + after + " " + before.equals(after));`, ['1.50 1.50 true', '1,50 1.50 false', '1.50 1,50 false', '1,50 1,50 true'], 2, 'The first test is green, the second the victim of global state.'],
  ['o', `System.out.printf(Locale.ROOT, "%.0f %.0f%n", 100 * Math.pow(0.99, 100), 100 * Math.pow(0.99, 10));`, ['0 0', '1 10', '99 99', '37 90'], 3, 'Ten green runs of a 1 % flaky test happen in 90 % of all cases.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        CountDownLatch done = new CountDownLatch(1);
        String[] result = {null};
        new Thread(() -> { result[0] = "mail"; done.countDown(); }).start();
        boolean arrived = done.await(5, TimeUnit.SECONDS);
        System.out.println(arrived + " " + result[0] + " " + new CountDownLatch(1).await(10, TimeUnit.MILLISECONDS));
    }
}`, ['true mail false', 'true null false', 'false null false', 'true mail true'], 0, 'await returns as soon as the event occurs, and false if the limit passes.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
            Future<?> f = pool.submit(() -> { throw new IllegalStateException("lost?"); });
            try { f.get(5, TimeUnit.SECONDS); System.out.println("green"); }
            catch (ExecutionException e) { System.out.println(e.getCause().getMessage()); }
        }
    }
}`, ['green', 'lost?', 'null', 'java.lang.IllegalStateException: lost?'], 1, 'Only get() brings the exception from the other thread into the test.'],
  ['o', `Iterator<String> ids = List.of("id-1", "id-2").iterator();
Supplier<String> next = ids::next;
System.out.print(next.get() + " " + next.get() + " ");
try { next.get(); } catch (NoSuchElementException e) { System.out.println("too many ids"); }`, ['id-1 id-1 too many ids', 'id-1 id-2 null', 'id-1 id-2 too many ids', 'id-2 id-1 too many ids'], 2, 'A supplier for ids gives fixed values and even reports an unexpected third call.'],
  ['o', `DateTimeFormatter wrong = DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.US), right = DateTimeFormatter.ofPattern("uuuu-MM-dd", Locale.US);
LocalDate d = LocalDate.of(2026, 12, 29);
System.out.println(d.format(wrong) + " " + d.format(right));`, ['2026-12-29 2026-12-29', '2026-12-29 2027-12-29', '2027-01-01 2026-12-29', '2027-12-29 2026-12-29'], 3, 'YYYY is the week-based year; the error shows only in a few days around New Year.'],
  ['t', 'How do you test code that depends on the current time?', 'I make the time a parameter: the class gets a java.time.Clock in its constructor and calls LocalDate.now(clock) or clock.instant(). In production that is Clock.systemUTC() or a clock with the zone of the business, in Spring a bean. In the test Clock.fixed gives a definite moment, and for expiry times I use a small movable clock with advance(Duration), so that thirty minutes pass in no time.\nThen I test the uncomfortable moments: just before and after midnight in the zone that counts, month end, 29 February, the change to summer time, the turn of the year. For old code in which now() is called everywhere, I first put the clock in through a second constructor; a static mock of LocalDate.now would be an emergency solution.'],
  ['t', 'A test is red in about 5 % of the runs. Describe your procedure.', 'First I collect data: messages, times, machines, and what ran before. Red shortly after midnight suggests time, red only on the build server suggests zone, locale or load. Then I reproduce it: a few hundred repetitions alone, then with the class, then in random order with the seed from the log, then under CPU load. Alone red means time, chance or threads; red only in company means shared state, and I find the polluter by halving.\nI repair the cause, not the symptom: pass a clock, wait for an event, create own data. Afterwards I prove it with the same procedure that produced the failure; ten green runs are not enough at 5 percent, a few hundred are. And I always ask whether the error is in the test or in the program, since a race in production code looks exactly the same.'],
  ['t', 'Why is `Thread.sleep` in tests a bad idea, and what are the alternatives?', 'The value is a guess. On a loaded build server 500 milliseconds are too short, so the test is flaky; on every other machine they are wasted, and with 200 such tests the suite is almost two minutes longer. Raising the value makes one problem smaller and the other larger.\nIf I control the code, I wait for a signal: CountDownLatch.await(5, SECONDS), Future.get with a limit, poll on a BlockingQueue. If I can only observe the effect, for example a row in the database, I use Awaitility, which checks every few milliseconds and gives up after the limit. The limit may be generous because it costs time only in case of an error. The best alternative is often to remove the thread from the test: pass an Executor and use Runnable::run.'],
  ['t', 'How do you test that a class is thread-safe?', 'Strictly speaking, a test cannot prove it, only refute it. I first look at the design: is the state immutable, is each access protected by the same lock, are classes from java.util.concurrent used correctly? Then I write a stress test: several threads wait at a barrier, start together and call the methods many thousand times; at the end I check an invariant, such as the sum or the absence of duplicates. Exceptions from the threads are passed on through Future.get, and there is an upper time limit against deadlocks.\nFor low-level code with volatile or VarHandle I use jcstress, which tries interleavings systematically. It is good to verify the test with a deliberately broken version: if it does not find the missing synchronisation, it is worthless.'],
  ['t', 'What are the causes of “works on my machine, red in CI”?', 'Differences in the environment that the code does not name. The default time zone is often UTC on the server and local on the laptop; the default locale changes decimal points and month names; before Java 18 the charset depended on the operating system. File names are case-sensitive on Linux and not on Windows, line ends and path separators differ, and Files.list returns another order.\nAnother group is load: fewer cores and slower disks uncover sleeps and tight limits as well as real races. And parallel builds compete for fixed ports and files. The cure is to state such things explicitly in the code and to run the build locally in the same container image. I also like one CI run with an exotic time zone and random test order, so that hidden assumptions are found on purpose.'],
  ['t', 'How do you test code that uses random numbers or generates UUIDs?', 'I separate the source of chance from the logic. The class gets a RandomGenerator or a Supplier<String> through the constructor. In the test a Random with a fixed seed provides a repeatable sequence, or a counter supplies id-1 and id-2, so that I can compare results exactly. Decisions such as “10 percent of the users see the new page” I turn into a pure function of the user id, which can be tested without any chance.\nIf the test itself generates random data, the seed has to be in the failure message. For statistical properties I use a fixed seed and a tolerance that is wide enough. For SecureRandom I do not rely on seeds; security code receives its bytes as a parameter, and the production wiring uses the real source.'],
  ['t', 'How do you test code that reads and writes files?', 'I separate the two parts. Parsing gets lines, a Reader or a String and can be tested without a file, with all special cases: empty, no line break at the end, BOM, umlauts, Windows line ends. For the part that really touches the disk I use a temporary directory, @TempDir in JUnit, which is new for each test and is deleted afterwards; the class accepts a Path instead of building a fixed one.\nI do not mock Files, because the test would then only repeat my assumptions. If independence from the disk is needed, an in-memory file system such as Jimfs works. I name the charset explicitly and check the error cases: file missing, no permission, target exists. On Windows an unclosed stream prevents the deletion of the directory, which reveals resource leaks.'],
  ['t', 'What do you think of automatic retries for failed tests in the pipeline?', 'They are a painkiller. They keep the pipeline usable while a real cause is being looked for, and Surefire even reports repeated tests separately as flakes. But they hide two things: the growing number of unreliable tests, and real errors in the production code that occur rarely, such as a race. If a test passes at the second attempt, this is information and not a success.\nSo I accept retries only if the flakes are counted and shown, and preferably only for the few system tests with real networks. Unit tests are never repeated. A flaky test goes into quarantine with an owner and a date: it still runs but does not block, and after two weeks it is repaired, replaced by a lower-level test, or deleted. The worst reaction is the habit of pressing re-run without looking.'],
  ['t', 'What is test pollution, and how do you prevent it?', 'Pollution means that a test leaves state behind which changes the result of a later one: static fields and caches, system properties, default locale or zone, files, rows in a shared database, a mock that was not closed. The confusing part is that the polluter itself is green and the victim is red, often only in a certain order.\nPrevention: avoid mutable static state in the code; give locale and zone explicitly; reset changed global values in @AfterEach or in finally; roll back or create own data with unique keys in the database. The opposite also exists: a test that is green only because another one prepared something. Random order in CI finds both kinds early, and the polluter is then found by halving the list of predecessors.'],
  ['t', 'How do you test asynchronous code, for example a method that sends a mail in the background?', 'I separate the logic from the thread. The class gets the Executor passed in, and in most tests this is Runnable::run, so the task runs at once in the test thread and I can check the result like ordinary code. With an executor that only collects tasks I can even test what happens between submission and execution, or if the task is refused.\nIn addition there is one test with the real pool that proves the wiring. It waits with a latch or with Awaitility for the event and has an upper limit of a few seconds; no sleep. Checking that something does not happen is harder: I wait for a defined end, such as the shutdown of the pool, and then verify that no mail was sent. Exceptions in the background need their own test, because nobody sees them otherwise.'],
  ['c', 'A movable clock and a cache', 'Write `class Ttl<K, V>` with the constructor `Ttl(java.time.Clock clock, java.time.Duration ttl)`, `void put(K k, V v)`, `Optional<V> get(K k)` and `int size()`. An entry is valid for `ttl` after `put`, exactly at `ttl` it is **no longer** valid. `get` does not extend the time, a new `put` does. `size()` counts only valid entries, and expired ones are removed.',
    `import java.time.*;
import java.util.*;

class Ttl<K, V> {
    private final Map<K, V> map = new HashMap<>();
    Ttl(Clock clock, Duration ttl) { }
    void put(K k, V v) { map.put(k, v); }
    Optional<V> get(K k) { return Optional.ofNullable(map.get(k)); }
    int size() { return map.size(); }
}`,
    `Instant[] now = {Instant.parse("2026-01-01T00:00:00Z")};
Clock clock = new Clock() {
    public Instant instant() { return now[0]; }
    public ZoneId getZone() { return ZoneOffset.UTC; }
    public Clock withZone(ZoneId z) { return this; }
};
Ttl<String, Integer> c = new Ttl<>(clock, Duration.ofMinutes(30));
c.put("a", 1);
now[0] = now[0].plus(Duration.ofMinutes(20)); c.put("b", 2);
checkEq(Optional.of(1), c.get("a"), "after 20 minutes");
now[0] = now[0].plus(Duration.ofMinutes(10)).minusNanos(1);
checkEq(Optional.of(1), c.get("a"), "a nanosecond before the end");
now[0] = now[0].plusNanos(1);
checkEq(Optional.empty(), c.get("a"), "exactly 30 minutes: expired, get did not extend it");
checkEq(1, c.size(), "only b is valid");
c.put("b", 3);
now[0] = now[0].plus(Duration.ofMinutes(29));
checkEq(Optional.of(3), c.get("b"), "put started the time again");
checkEq(Optional.empty(), c.get("zzz"), "unknown key");
now[0] = now[0].plus(Duration.ofDays(1));
checkEq(0, c.size(), "all expired");`,
    `import java.time.*;
import java.util.*;

class Ttl<K, V> {
    private record Entry<V>(V value, Instant end) {}
    private final Map<K, Entry<V>> map = new HashMap<>();
    private final Clock clock;
    private final Duration ttl;

    Ttl(Clock clock, Duration ttl) { this.clock = clock; this.ttl = ttl; }

    void put(K k, V v) { map.put(k, new Entry<>(v, clock.instant().plus(ttl))); }

    Optional<V> get(K k) {
        removeExpired();
        return Optional.ofNullable(map.get(k)).map(Entry::value);
    }
    int size() { removeExpired(); return map.size(); }

    private void removeExpired() {
        Instant now = clock.instant();
        map.values().removeIf(e -> !now.isBefore(e.end()));
    }
}`],
  ['c', 'Find the polluter', 'Write `class Bisect` with `static String polluter(List<String> before, Predicate<List<String>> victimFails)`. `victimFails.test(list)` runs these tests in a fresh JVM and then the victim, and says whether the victim is **red**. Exactly one test pollutes. If the victim is already red with an empty list → return `"victim itself"`; if it is green after the whole list → `"none"`. For 1000 tests at most **13** calls are allowed.',
    `import java.util.*;
import java.util.function.*;

class Bisect {
    static String polluter(List<String> before, Predicate<List<String>> victimFails) {
        for (String t : before) if (victimFails.test(List.of(t))) return t;
        return "none";
    }
}`,
    `List<String> tests = new ArrayList<>();
for (int i = 0; i < 1000; i++) tests.add("t" + i);
for (String bad : new String[]{"t0", "t999", "t500", "t499", "t731"}) {
    int[] calls = {0};
    String found = Bisect.polluter(tests, l -> { calls[0]++; return l.contains(bad); });
    checkEq(bad, found, "polluter found");
    check(calls[0] <= 13, "at most 13 runs, but was " + calls[0]);
}
checkEq("victim itself", Bisect.polluter(tests, l -> true), "always red");
checkEq("none", Bisect.polluter(tests, l -> false), "never red");
checkEq("none", Bisect.polluter(List.of(), l -> false), "empty list");
checkEq("x", Bisect.polluter(List.of("x"), l -> l.contains("x")), "single test");`,
    `import java.util.*;
import java.util.function.*;

class Bisect {
    static String polluter(List<String> before, Predicate<List<String>> victimFails) {
        if (victimFails.test(List.of())) return "victim itself";
        if (!victimFails.test(before)) return "none";
        List<String> suspects = before;
        while (suspects.size() > 1) {
            int mid = suspects.size() / 2;
            List<String> first = suspects.subList(0, mid);
            suspects = victimFails.test(first) ? first : suspects.subList(mid, suspects.size());
        }
        return suspects.get(0);
    }
}`],
  ['c', 'Await with a clock of your own', 'Write `class Await` with `static boolean until(BooleanSupplier condition, long limitMillis, long pauseMillis, LongSupplier nowMillis, LongConsumer sleep)`. Check at once, then again after each pause. `true` as soon as the condition holds. When the limit is reached (`now − start >= limit`), `false`, but the condition is checked **one last time** at the limit. The last pause is shortened so that the limit is not exceeded. Time and sleeping are passed in, so the tests need no real time.',
    `import java.util.function.*;

class Await {
    static boolean until(BooleanSupplier condition, long limitMillis, long pauseMillis, LongSupplier nowMillis, LongConsumer sleep) {
        sleep.accept(limitMillis);
        return condition.getAsBoolean();
    }
}`,
    `long[] now = {1000}; List<Long> sleeps = new ArrayList<>();
LongSupplier clock = () -> now[0];
LongConsumer sleep = ms -> { sleeps.add(ms); now[0] += ms; };
check(Await.until(() -> true, 100, 10, clock, sleep), "already true");
checkEq(List.of(), sleeps, "no pause if it is true at once");
check(Await.until(() -> now[0] >= 1025, 100, 10, clock, sleep), "true after 25 ms");
checkEq(List.of(10L, 10L, 10L), sleeps, "three pauses");
sleeps.clear(); now[0] = 0;
check(!Await.until(() -> false, 25, 10, clock, sleep), "never");
checkEq(List.of(10L, 10L, 5L), sleeps, "last pause shortened");
sleeps.clear(); now[0] = 0;
check(Await.until(() -> now[0] >= 25, 25, 10, clock, sleep), "last check exactly at the limit");
sleeps.clear(); now[0] = 0; int[] asked = {0};
check(!Await.until(() -> { asked[0]++; return false; }, 0, 10, clock, sleep), "limit 0");
checkEq(1, asked[0], "limit 0 asks once"); checkEq(List.of(), sleeps, "and does not sleep");`,
    `import java.util.function.*;

class Await {
    static boolean until(BooleanSupplier condition, long limitMillis, long pauseMillis, LongSupplier nowMillis, LongConsumer sleep) {
        long end = nowMillis.getAsLong() + limitMillis;
        while (true) {
            if (condition.getAsBoolean()) return true;
            long left = end - nowMillis.getAsLong();
            if (left <= 0) return false;
            sleep.accept(Math.min(pauseMillis, left));
        }
    }
}`],
],
};
