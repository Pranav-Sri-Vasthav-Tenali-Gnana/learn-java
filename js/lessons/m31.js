import { lesson } from '../mk.js';
export default {
'test-pyramid': lesson({
  min: 20,
  learn: ['Say what a unit, integration, system and acceptance test each prove, and what they cannot', 'Explain why the pyramid is a statement about cost and not about numbers', 'Choose the lowest level at which a given bug can be caught', 'Recognise the ice-cream cone and repair it step by step', 'Derive test cases with equivalence classes and boundary values', 'Name the properties of a good test (FIRST) and argue about them in an interview'],
  met: ['Typical run time', 'What fails with it', 'Finds'],
  boxes: [['unit', 'Unit', 'chip', 'one behaviour, in memory'], ['integ', 'Integration', 'db', 'code + one real neighbour'], ['system', 'System', 'server', 'the running application'], ['accept', 'Acceptance', 'user', 'does the customer agree?']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TESTS IN THE SUITE', c: ['1200 unit', '180 integration', '25 system', '12 acceptance'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'All 1200 tests are green. Why is the shop down?',
      p: ['The discount rules have 100 % coverage, every test runs in milliseconds, and the build is green. After the release every order fails: the column `code` in the database is ten characters wide, and marketing invented the voucher `CHRISTMAS2026`. No test had ever talked to a real database. The rule was right, the **connection** between two right parts was wrong.',
        'The opposite exists too. Another team has 300 tests that click through a browser. They would have found the bug, but they need two hours, and every day four of them fail for no reason. Nobody looks at them any more. So the question of this lesson is not “do we have tests?”, but **which test at which level proves what, and what does it cost?**'],
      c: ['key', 'Each kind of test answers a different question. A green answer to one says nothing about the others.'], on: ['unit'], bad: ['integ'], f: [['unit', 'integ', 'bad', 'never tested together']], note: 'voucher.code VARCHAR(10)   ←   "CHRISTMAS2026"   → Value too long for column', m: ['3 s', 'nothing', 'rule bugs only'] },
    { tag: 'THEORY', n: 'Unit', h: 'Unit test: one behaviour, everything in memory',
      p: ['A unit test calls a small piece of code directly and compares the result. No network, no disk, no database, no framework start. It runs in about a millisecond, so you can execute thousands after every change. When it fails you know the place almost exactly, because few lines took part. That **precision** is its greatest value.',
        'What is a “unit”? Two schools answer differently. The *London* school isolates each class and replaces all neighbours with mocks. The *Detroit* (classic) school takes a **behaviour** as the unit and lets several real classes work together, as long as everything stays in memory. The second style survives refactoring better: splitting a class into two does not break a test that only knows the public method.'],
      c: ['key', 'The unit is a behaviour, not a class. In memory, fast, and independent of all other tests.'], on: ['unit'], dim: ['integ', 'system', 'accept'], note: 'assertEquals(900, new Pricing().price(1000, "TEN"));   // ~1 ms, no context, no I/O', m: ['1 ms', 'one rule', 'wrong logic'] },
    { tag: 'THEORY', n: 'Integration', h: 'Integration test: my code and one real neighbour',
      p: ['An integration test checks a **boundary**: your repository with a real PostgreSQL, your HTTP client with a real server, your controller with the real JSON mapping. It finds what no unit test can find: a wrong column name, a missing migration, a constraint, a transaction that does not roll back, a date that arrives in a different zone.',
        'The word is used for two things. *Narrow* integration tests take exactly one neighbour (a repository against a database in a container) and need 10 to 200 ms once the neighbour runs. *Broad* ones start half the system. Prefer narrow ones and say in a discussion which you mean, otherwise two people argue about different things. In Spring the slices `@DataJpaTest` and `@WebMvcTest` are narrow tests.'],
      c: ['tip', 'Test each boundary with the real technology once, narrowly. Do not repeat the business rules there.'], on: ['integ'], dim: ['system', 'accept'], f: [['unit', 'integ', 'good', 'real SQL']], note: 'repository.save(new Voucher("CHRISTMAS2026"))   // real PostgreSQL in Testcontainers', m: ['10–200 ms', 'mapping, SQL, config', 'wrong assumptions about the neighbour'] },
    { tag: 'THEORY', n: 'System', h: 'System (end-to-end) test: the application from outside',
      p: ['Here the packaged application runs with its configuration, its database and possibly other services, and the test uses it like a client: over HTTP or in a browser. It proves that the parts are **wired together**: security rules, environment variables, reverse proxy, message broker. It is the most realistic test, and it is the most expensive.',
        'The costs are easy to calculate. If a test touches 20 components, and each works in 99.9 % of cases, then 2 % of the runs fail without a bug. With 100 such tests a completely green run happens in only about 13 % of the cases. In addition a failure says merely “the order did not appear”; the search begins afterwards. So keep a few: the paths that earn money.'],
      c: ['warn', 'Flakiness multiplies. A hundred tests that are each 98 % stable are green together only 13 % of the time.'], on: ['system'], dim: ['unit', 'integ'], note: '0.98 ^ 100 = 0.13', m: ['1–60 s', 'anything', 'wiring, configuration'] },
    { tag: 'THEORY', n: 'Acceptance', h: 'Acceptance test: is it what was asked for?',
      p: ['The first three levels ask “did we build it right?” (verification). The acceptance test asks “did we build the **right thing**?” (validation). Its text comes from the requirement: *Given* a cart of 100 euros, *when* the customer enters TEN, *then* she pays 90. The customer or product owner can read it and object.',
        'Acceptance describes a **purpose**, not a technical level. Such a test can run through the browser, over HTTP, or directly against the service class; the lower the better. Tools like Cucumber translate Given/When/Then sentences into Java methods. That is worthwhile only if non-programmers really read or write the sentences. Otherwise a well-named JUnit test does the same with one layer less.'],
      c: ['key', 'Verification: built right. Validation: built the right thing. Acceptance tests are about the second.'], on: ['accept'], note: 'Given a cart of 100 €   When the voucher TEN is entered   Then 90 € are due', m: ['any', 'a requirement', 'misunderstandings'] },
    { tag: 'CONCEPT', n: 'The pyramid', h: 'The pyramid is an argument about cost',
      p: ['Mike Cohn drew the pyramid in 2009: many unit tests at the base, fewer service tests above, very few through the user interface. The reason is not beauty. From bottom to top the run time grows by a factor of ten to a thousand per level, the failure becomes less precise, and maintenance becomes more expensive. So the same proof should happen **as low as possible**.',
        'There is no correct ratio. A library is almost all unit tests. A service that mainly passes data from HTTP to SQL has little logic, and there the *testing trophy* or *honeycomb* fits: mostly narrow integration tests. Good to say in an interview: the shape follows from **where the risk is**. The pyramid is right for code with rules, and most teams underestimate how many rules they have.'],
      table: [['Level', 'Time', 'Precision', 'Realism', 'Rough share'], ['Unit', '~1 ms', 'very high', 'low', '70–80 %'], ['Integration', '10–200 ms', 'medium', 'medium', '15–25 %'], ['System', 'seconds', 'low', 'high', 'a few'], ['Acceptance', 'any', 'by requirement', 'by level', 'one per rule of the customer']],
      c: ['key', 'Prove each thing at the lowest level that can prove it.'], on: ['unit', 'integ', 'system', 'accept'], note: '1200 × 1 ms = 1.2 s     180 × 100 ms = 18 s     25 × 10 s = 250 s', m: ['1.2 s / 18 s / 250 s', '-', '-'] },
    { tag: 'PROBLEM', n: 'Ice-cream cone', h: 'The pyramid on its head',
      p: ['In the *ice-cream cone* there are hundreds of UI tests, few integration tests and hardly any unit tests, with a thick layer of manual testing on top. It arises naturally: the code has no seams (everything is `new` and `static`), so the only place where you can get hold of it is the browser. Each bug then produces another UI test.',
        'The way out is not deleting everything. Take the **next failing** UI test and ask: which rule did it want to prove? Extract this rule into a class without I/O, write five unit tests for it, and reduce the UI tests to one. The *hourglass* is a related shape: units and UI tests but nothing in the middle, which is exactly the shop from the first step.'],
      c: ['warn', 'Many UI tests are usually a symptom: the code could not be tested any lower.'], bad: ['system', 'accept'], dim: ['unit'], o: { mem: { c: ['40 unit', '15 integration', '300 system', '2 days of clicking'], hl: [2, 3] } }, note: 'every bug → one more UI test → 2 h suite → nobody runs it → more bugs', m: ['2 h', 'something, somewhere', 'late and vaguely'] },
    { tag: 'SOLUTION', n: 'Which level?', h: 'Choosing the level for one concrete risk',
      p: ['Ask for each risk: **what is the smallest set of real things that must be present for this bug to occur?** A discount above 100 %: only the calculation, so a unit test. A `UNIQUE` constraint: a real database, so an integration test. A missing role in the security configuration: the web layer with its filters. A wrong URL in the production profile: only the deployed system, so a smoke test.',
        'The second rule is **do not prove twice**. If ten unit tests cover the discount rules, the HTTP test does not need ten cases, but one that shows that the rule is called and the error becomes a 400. If a system test finds a bug that a lower test should have found, write the missing lower test first and then repair the code.'],
      table: [['Risk', 'Smallest proof'], ['rounding of 19 % tax', 'unit'], ['`findByEmail` generates wrong SQL', 'integration with the real database'], ['`403` for a normal user', 'web slice with security'], ['two services disagree about a field', 'contract test'], ['login, order, pay works at all', 'one system test'], ['environment variable missing', 'smoke test after the deployment']],
      c: ['tip', 'When a high-level test finds a bug, add the low-level test that should have found it.'], on: ['unit', 'integ'], note: 'bug found at level n  →  write a test at the lowest level that shows it  →  fix', m: ['as low as possible', 'exactly one risk', 'what you aimed at'] },
    { tag: 'THEORY', n: 'Test cases', h: 'Equivalence classes and boundary values',
      p: ['You cannot test all `int` values. **Equivalence partitioning** divides the inputs into groups that the program treats alike: for “free shipping from 50 euros” the groups are below 50, from 50, and invalid (negative). One value per group is enough. **Boundary value analysis** adds the edges, because that is where `<` and `<=` are confused: 4999, 5000 and 5001 cents.',
        'For combinations of conditions draw a **decision table**: each condition doubles the number of columns, and impossible columns are crossed out. If too many remain, *pairwise testing* checks every pair of values once. Then come the special values from experience: `null`, empty, one element, duplicates, very large, Unicode, 29 February. These names belong to classic testing theory (ISTQB) and are asked in interviews.'],
      c: ['key', 'One value per class, plus the values left and right of every boundary.'], on: ['unit'], o: { mem: { c: ['−1 invalid', '0', '4999 pays', '5000 free', '5001 free'], hl: [2, 3] } }, note: 'free from 50 €:   4999 → 490 cents   5000 → 0   5001 → 0   −1 → exception', m: ['1 ms', 'the boundary', 'off by one'] },
    { tag: 'CONCEPT', n: 'FIRST', h: 'What a good test looks like',
      p: ['The acronym **FIRST**: *Fast*; *Isolated* (independent of other tests and their order); *Repeatable* (same result on every machine, at every hour); *Self-validating* (pass or fail, nobody reads a log); *Timely* (written together with the code). If one letter is missing, the test loses trust, and a test without trust is worse than none, because it still costs time.',
        'The inner structure is **Arrange, Act, Assert**, or Given, When, Then: prepare, call once, check. One *behaviour* per test, not necessarily one assertion. The name says what is promised: `rejectsVoucherAfterExpiry`, not `test3`. A good test fails for exactly one reason, and the message shows which one without a debugger.'],
      c: ['key', 'Fast, isolated, repeatable, self-validating, timely. One behaviour per test.'], on: ['unit'], note: '// arrange  var cart = cartOf(100_00);   // act  int due = pricing.price(cart, "TEN");   // assert  assertEquals(90_00, due);', m: ['ms', 'one promise', 'and names it'] },
    { tag: 'CONCEPT', n: 'More words', h: 'Smoke, regression, contract, functional: words from another axis',
      p: ['Some terms do not name levels, but **purposes**. A *smoke test* checks after a deployment whether the thing runs at all. A *regression test* protects against the return of an old bug; every test becomes one on the day after it was written. *Functional* tests check what the system does, *non-functional* ones how: load, security, accessibility.',
        'Other words describe **knowledge**: a black-box test knows only the interface, a white-box test knows the code. *Contract tests* check a promise between two services without starting both. *Exploratory testing* is a person who searches with intent and without a script, and it remains useful. In the V-model each level mirrors a phase: units the detailed design, integration the architecture, system the specification, acceptance the requirement.'],
      c: ['tip', 'Level, purpose and knowledge are three different axes. A regression test can sit at any level.'], on: ['system', 'accept'], note: 'smoke: curl -f https://shop.example/actuator/health   → exit code 0 or stop the rollout', m: ['-', '-', '-'], hub: [['rest', 'contract-testing'], ['rest', 'load-testing']] },
    { tag: 'CASE', n: 'In the pipeline', h: 'Where the levels run in Maven and CI',
      p: ['Maven has two plugins for two phases. **Surefire** runs in the phase `test` and by default takes classes such as `*Test`, `Test*` and `*Tests`. **Failsafe** runs in `integration-test` and `verify` and takes `*IT`. The point of Failsafe: a failure does not stop the build immediately, so that `post-integration-test` can still stop containers; only `verify` makes the build red. So call `mvn verify`, not `mvn integration-test`.',
        'In the pipeline the fast tests run first: a developer should know after two or three minutes whether the change is wrong. Then the integration tests, in parallel if possible, then a deployment into a test environment with few system tests, and after the production deployment a smoke test. JUnit tags (`@Tag("slow")`) allow the same selection in Gradle. The rule is: **fail early and cheaply**.'],
      c: ['warn', '`mvn test` never runs `*IT` classes. A project without Failsafe can have integration tests that no pipeline has ever executed.'], on: ['unit', 'integ', 'system'], note: 'PricingTest → surefire (mvn test)     VoucherRepositoryIT → failsafe (mvn verify)', m: ['2 min → 10 min', '-', 'early'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions and good answers',
      p: ['The question “how do you test a feature?” is about judgement. Take one feature and walk through the levels: rules as unit tests with boundary values, the repository against the real database, one web test for status codes, one system test for the main path. Then say what you **leave out** and why. That is more convincing than a percentage.',
        'Be ready for follow-ups about failures: what if the suite takes forty minutes, what if tests fail at random, what if the code is untestable? The answers in the table are short; add an example from your own work to each.'],
      table: [['Question', 'Short answer'], ['Unit or integration test?', 'in memory and precise, or one real boundary; you need both'], ['Why a pyramid?', 'cost, speed and precision per level'], ['Is H2 enough instead of PostgreSQL?', 'no, dialect, types and locking differ; Testcontainers'], ['Which coverage do you demand?', 'coverage shows what is untested, not what is tested well'], ['Suite takes 40 minutes', 'measure, move proofs down, share contexts, run in parallel'], ['Verification or validation?', 'built right, built the right thing']],
      c: ['tip', 'Name what you would not test. Leaving things out deliberately shows experience.'], on: ['unit', 'integ', 'system', 'accept'], note: 'risk → smallest real set of parts → level → test', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The code tabs show both halves of the story. The first program is a tiny test suite in plain Java: boundary values find an error in the shipping rule that a “typical” value never touches. The second one is the shop from the beginning: the test with a fake repository is green, and the same test with a real database fails twice.',
        'The next lessons fill in the tools: JUnit as the runner, AssertJ for readable checks, Mockito for neighbours, then the way of working (TDD), the measurement (coverage and mutation) and the difficult subjects (time, chance, threads).'],
      table: [['Rule', 'Reason'], ['Prove at the lowest possible level', 'fast and precise'], ['Test every real boundary at least once', 'fakes share your errors'], ['Few system tests, for the money paths', 'flakiness multiplies'], ['Boundaries, not typical values', 'errors live at `<` and `<=`'], ['One behaviour per test', 'one reason to fail'], ['`mvn verify` in the pipeline', 'otherwise `*IT` never runs']],
      c: ['key', 'Rules in unit tests, boundaries in integration tests, wiring in very few system tests.'], on: ['unit', 'integ', 'system', 'accept'], note: 'many fast · some real · few complete', m: ['1 ms / 100 ms / 10 s', 'rule / boundary / wiring', '-'] },
  ],
  code: { title: 'JAVA', name: 'Boundaries.java', note: 'A test suite in plain Java. Typical values are green for both versions; only the boundary finds the bug.', src: `import java.util.*;
import java.util.function.*;

public class Boundaries {
    /** Rule: shipping costs 490 cents, free FROM 5000 cents. Negative totals are invalid. */
    static int shippingWrong(int total) {
        if (total < 0) throw new IllegalArgumentException("negative total");
        return total > 5000 ? 0 : 490;            // bug: > instead of >=
    }
    static int shippingRight(int total) {
        if (total < 0) throw new IllegalArgumentException("negative total");
        return total >= 5000 ? 0 : 490;
    }

    record Case(String name, int input, String expected) {}

    static int run(String title, IntUnaryOperator unit, List<Case> cases) {
        int failed = 0;
        System.out.println(title);
        for (Case c : cases) {
            String actual;
            try { actual = String.valueOf(unit.applyAsInt(c.input())); }
            catch (IllegalArgumentException e) { actual = "refused"; }
            boolean ok = actual.equals(c.expected());
            if (!ok) failed++;
            System.out.println((ok ? "  ok    " : "  FAIL  ") + c.name() + " " + c.input()
                    + (ok ? "" : ": expected " + c.expected() + " but was " + actual));
        }
        return failed;
    }

    public static void main(String[] args) {
        List<Case> typical = List.of(new Case("small cart", 2000, "490"), new Case("large cart", 9000, "0"));
        List<Case> boundary = List.of(new Case("below", 4999, "490"), new Case("exactly", 5000, "0"),
                new Case("above", 5001, "0"), new Case("zero", 0, "490"), new Case("invalid", -1, "refused"));

        int a = run("typical values, wrong code", Boundaries::shippingWrong, typical);
        int b = run("boundary values, wrong code", Boundaries::shippingWrong, boundary);
        int c = run("boundary values, right code", Boundaries::shippingRight, boundary);
        System.out.println("failures: " + a + ", " + b + ", " + c);

        // Flakiness multiplies: chance that a whole suite is green
        for (int n : new int[]{10, 50, 100})
            System.out.printf(Locale.ROOT, "%3d tests, each 98%% stable: suite green %.0f%%%n", n, 100 * Math.pow(0.98, n));
    }
}
`, out: `typical values, wrong code
  ok    small cart 2000
  ok    large cart 9000
boundary values, wrong code
  ok    below 4999
  FAIL  exactly 5000: expected 0 but was 490
  ok    above 5001
  ok    zero 0
  ok    invalid -1
boundary values, right code
  ok    below 4999
  ok    exactly 5000
  ok    above 5001
  ok    zero 0
  ok    invalid -1
failures: 0, 1, 0
 10 tests, each 98% stable: suite green 82%
 50 tests, each 98% stable: suite green 36%
100 tests, each 98% stable: suite green 13%` },
  codes: [{ title: 'JAVA', name: 'FakeAndReal.java', lib: 'JDBC (H2 database)', note: 'The same test against a fake and against a real database. Both failures are invisible in the unit test.', src: `import java.sql.*;
import java.util.*;

interface Vouchers {
    void save(String code, int percent) throws Exception;
    Integer find(String code) throws Exception;
}

class FakeVouchers implements Vouchers {                  // what the unit test uses
    private final Map<String, Integer> map = new HashMap<>();
    public void save(String code, int percent) { map.put(code, percent); }
    public Integer find(String code) { return map.get(code); }
}

class JdbcVouchers implements Vouchers {                  // what production uses
    private final Connection db;
    JdbcVouchers(Connection db) { this.db = db; }
    public void save(String code, int percent) throws SQLException {
        try (var ps = db.prepareStatement("insert into voucher(code, percent) values (?, ?)")) {
            ps.setString(1, code); ps.setInt(2, percent); ps.executeUpdate();
        }
    }
    public Integer find(String code) throws SQLException {
        try (var ps = db.prepareStatement("select percent from voucher where code = ?")) {
            ps.setString(1, code);
            try (var rs = ps.executeQuery()) { return rs.next() ? rs.getInt(1) : null; }
        }
    }
}

public class FakeAndReal {
    interface Step { void run(Vouchers v) throws Exception; }

    static void test(String name, Vouchers v, Step step) {
        try { step.run(v); System.out.println("  ok    " + name); }
        catch (SQLException e) { System.out.println("  FAIL  " + name + ": SQL state " + e.getSQLState()); }
        catch (Exception | AssertionError e) { System.out.println("  FAIL  " + name + ": " + e.getMessage()); }
    }

    static void suite(String title, Vouchers v) {
        System.out.println(title);
        test("saves and finds", v, r -> { r.save("TEN", 10); if (r.find("TEN") != 10) throw new AssertionError("not found"); });
        test("long code", v, r -> r.save("CHRISTMAS2026", 20));
        test("same code twice", v, r -> r.save("TEN", 15));
    }

    public static void main(String[] args) throws Exception {
        suite("fake repository", new FakeVouchers());
        try (Connection db = DriverManager.getConnection("jdbc:h2:mem:shop"); Statement st = db.createStatement()) {
            st.execute("create table voucher(code varchar(10) primary key, percent int not null)");
            suite("real database", new JdbcVouchers(db));
        }
    }
}
`, out: `fake repository
  ok    saves and finds
  ok    long code
  ok    same code twice
real database
  ok    saves and finds
  FAIL  long code: SQL state 22001
  FAIL  same code twice: SQL state 23505` },
  { title: 'XML', name: 'pom.xml (excerpt)', note: 'Surefire for *Test, Failsafe for *IT. Without the two goals Failsafe does nothing.', src: `<build>
  <plugins>
    <plugin>                                    <!-- phase test: PricingTest -->
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-surefire-plugin</artifactId>
    </plugin>
    <plugin>                                    <!-- phase integration-test: VoucherRepositoryIT -->
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-failsafe-plugin</artifactId>
      <executions>
        <execution>
          <goals>
            <goal>integration-test</goal>
            <goal>verify</goal>                 <!-- only this one makes the build red -->
          </goals>
        </execution>
      </executions>
    </plugin>
  </plugins>
</build>
` }],
  quiz: [['A `UNIQUE` constraint is missing in the migration. Which test finds it at the lowest cost?', ['A unit test with a fake repository', 'A narrow integration test with the real database', 'A browser test'], 1, 'The bug needs the real schema, and nothing more.'], ['Why does the pyramid have a broad base?', ['Unit tests are the most realistic', 'Maven demands it', 'They are fast, precise and cheap to maintain'], 2, 'It is an argument about cost.'], ['The rule is “free from 5000”. Which values matter most?', ['4999, 5000, 5001', '100, 2000, 9000', '5000 random numbers'], 0, 'Errors sit at the boundary.']],
  cheat: ['Unit: in memory, ~1 ms, precise. Integration: one real neighbour. System: the running application. Acceptance: the requirement.', 'Prove each thing at the lowest level that can prove it, and only once.', 'Flakiness multiplies: 0.98^100 ≈ 13 %.', 'Ice-cream cone = symptom of code without seams.', 'Equivalence classes plus boundary values (4999, 5000, 5001).', 'FIRST: fast, isolated, repeatable, self-validating, timely. Arrange, Act, Assert.', 'Surefire: `*Test` in `test`. Failsafe: `*IT` in `verify`.', 'Verification: built right. Validation: built the right thing.'],
}),
'junit5': lesson({
  min: 24,
  learn: ['Explain Platform, Jupiter and Vintage and what changed from JUnit 4 to 5 to 6', 'Predict the order of lifecycle methods and the number of test instances', 'Use `assertThrows`, `assertAll` and timeouts correctly', 'Replace copied tests by parameterized, nested and dynamic tests', 'Write an extension instead of a base class', 'Run tests in parallel without shared state'],
  met: ['Test instances', 'Tests reported', 'After a failure'],
  boxes: [['tool', 'IDE / Maven', 'play', 'starts the launcher'], ['platform', 'Platform', 'layers', 'finds engines'], ['jupiter', 'Jupiter engine', 'gear', 'runs @Test'], ['test', 'Test class', 'code', 'your code']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LIFECYCLE', c: ['@BeforeAll', '@BeforeEach', '@Test', '@AfterEach', '@AfterAll'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does the counter start at zero again?',
      p: ['A class has a field `int counter = 0` and two tests; each calls `counter++` and expects 1. Both are green, in any order. In a normal Java object the second call would give 2. JUnit creates **a new object of the test class for each test method**, so that the fields of one test can never influence the next.',
        'Such details distinguish “I have used JUnit” from “I know JUnit”: when is `@BeforeAll` allowed not to be static, what does a parameterized test count as, why does `assertThrows` return something, how do Spring and Mockito hook themselves in? This lesson goes through the machine from outside to inside, with JUnit 6, the current version; nearly everything also applies to JUnit 5.'],
      c: ['key', 'One new instance per test method is the default. Isolation is built in, unless you make things static.'], on: ['test'], note: 'class CounterTest { int counter = 0;  @Test void a() { assertEquals(1, ++counter); }  @Test void b() { assertEquals(1, ++counter); } }', m: ['2', '2', 'the others still run'], hub: [['py', 'testing-deep']] },
    { tag: 'THEORY', n: 'Architecture', h: 'Platform, engines, API',
      p: ['JUnit 4 was one jar that IDEs, build tools and extensions all reached into. Since 2017 it is split. The **Platform** offers a *Launcher* API: Maven, Gradle and IntelliJ call it and do not know what a test looks like. An **engine** finds and executes tests. *Jupiter* is the engine for `@Test` from `org.junit.jupiter.api`; *Vintage* executes old JUnit 3 and 4 tests; jqwik, Cucumber and Spock bring their own engines.',
        'So in the build you need three things: the API to compile (`junit-jupiter-api`), the engine at run time (`junit-jupiter-engine`) and the launcher. The aggregate `junit-jupiter` contains API, parameters and engine. The classic error “no tests found” usually means: the engine is missing, or the imported annotation is `org.junit.Test` from JUnit 4.'],
      c: ['warn', 'Wrong import `org.junit.Test`: it compiles if JUnit 4 is on the class path, but Jupiter does not execute it.'], on: ['tool', 'platform', 'jupiter'], f: [['tool', 'platform', 'good', 'Launcher'], ['platform', 'jupiter', 'good', 'discover, execute']], note: 'IDE → Launcher (Platform) → TestEngine (Jupiter | Vintage | jqwik) → test class', m: ['-', '-', '-'] },
    { tag: 'VERSION', n: '4, 5, 6', h: 'JUnit 4 → 5 → 6: what really changed',
      p: ['From 4 to 5 the names and the extension model changed: `@Before` became `@BeforeEach`, `@BeforeClass` became `@BeforeAll`, `@Ignore` became `@Disabled`, `@Category` became `@Tag`. `@RunWith` (only one per class!) and `@Rule` became `@ExtendWith`, which can be repeated. `expected = …` became `assertThrows`. Classes and methods need not be `public` any more. And the **message moved to the end** of the assertion.',
        'JUnit 6 appeared in September 2025. It requires **Java 17**, gives Platform, Jupiter and Vintage the same version number, carries JSpecify null annotations, and removes things that had been deprecated for a long time. Vintage is deprecated and only meant for a transition. For a project with modern JUnit 5 code the update is mostly a change of version.'],
      table: [['JUnit 4', 'JUnit 5 and 6'], ['`@Before` / `@BeforeClass`', '`@BeforeEach` / `@BeforeAll`'], ['`@Ignore`', '`@Disabled`'], ['`@RunWith`, `@Rule`', '`@ExtendWith`, `@RegisterExtension`'], ['`@Test(expected = X.class)`', '`assertThrows(X.class, () -> …)`'], ['`assertEquals("msg", a, b)`', '`assertEquals(a, b, "msg")`'], ['`@Category`', '`@Tag`']],
      c: ['warn', 'With three strings the old order `assertEquals("msg", a, b)` still compiles and now compares the message with `a`.'], on: ['jupiter'], v: 'JUnit 6: Java 17+', note: 'JUnit 5.0: 2017, Java 8     JUnit 6.0: 2025, Java 17', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'Lifecycle', h: 'Before, test, after, and their order',
      p: ['`@BeforeAll` runs once before all tests of the class, `@BeforeEach` before each one, `@AfterEach` after each one **even if it failed**, `@AfterAll` once at the end. Because there is a new instance for each test, `@BeforeAll` and `@AfterAll` must be `static`: at that moment no object exists to which they could belong.',
        '`@TestInstance(Lifecycle.PER_CLASS)` changes that: one object for the whole class. Then `@BeforeAll` need not be static, and fields keep their values between tests, which you have to reset yourself. It is useful for expensive resources and in Kotlin. With inheritance the methods of the superclass run first before a test and last after it, like constructors and destructors.'],
      c: ['key', 'Default `PER_METHOD`: `@BeforeAll` static, one object per test. `PER_CLASS`: one object, your own responsibility for its state.'], on: ['jupiter', 'test'], o: { mem: { c: ['@BeforeAll', 'new → @BeforeEach → a → @AfterEach', 'new → @BeforeEach → b → @AfterEach', '@AfterAll'], hl: [1, 2] } }, note: '@BeforeAll static void open() {…}   @BeforeEach void fill() {…}   @Test void a() {…}', m: ['1 per test', '2', '@AfterEach still runs'] },
    { tag: 'CONCEPT', n: 'Assertions', h: 'Expected first, and all at once',
      p: ['The order is `assertEquals(expected, actual, message)`. If you swap the first two, the test still works, but the failure message lies: “expected: <3> but was: <2>”. For `double` there is a variant with a tolerance. `assertSame` compares identity, `assertIterableEquals` and `assertArrayEquals` compare contents: `assertEquals` on two arrays compares only references.',
        'A failed assertion ends the method. If you want to check several properties of **one** result, use `assertAll`: it executes all lambdas and reports all failures together, so you do not have to repair and restart three times. A message that is expensive to build should be a `Supplier<String>`: `() -> "state: " + dump()`; it is evaluated only when the assertion fails.'],
      c: ['tip', '`assertAll` reports every wrong property in one run. Without it you see only the first.'], on: ['test'], note: 'assertAll("address", () -> assertEquals("Berlin", a.city()), () -> assertEquals("10115", a.zip()));', m: ['1', '1', 'all failures listed'] },
    { tag: 'SOLUTION', n: 'Exceptions', h: '`assertThrows` marks the place and returns the exception',
      p: ['`@Test(expected = X.class)` in JUnit 4 was satisfied if the exception came from **any** line, even from the preparation. `assertThrows(X.class, () -> cart.add(null))` limits it to one call. It returns the exception, so that you can check message, cause or an error code. It also accepts subclasses; `assertThrowsExactly` does not.',
        'Two rules follow. Only the one call belongs in the lambda; prepare everything outside, otherwise you are back in the old problem. And check something about the exception that matters to a caller, such as an error code, rather than the complete text. `assertDoesNotThrow` exists, but a test that simply calls the method says the same: an unexpected exception makes it red anyway.'],
      c: ['key', 'One call in the lambda, then assertions on the returned exception.'], on: ['test'], note: 'var e = assertThrows(IllegalArgumentException.class, () -> cart.add(null));  assertEquals("item", e.getMessage());', m: ['1', '1', 'wrong type → failure'] },
    { tag: 'SOLUTION', n: 'Parameterized', h: 'One test, many rows',
      p: ['`@ParameterizedTest` plus a source replaces five copied methods. `@ValueSource` gives single values, `@CsvSource` rows with conversion into the parameter types (including enums and `LocalDate`), `@EnumSource` all or selected constants, `@NullAndEmptySource` the notorious two, and `@MethodSource` a static method that returns a `Stream<Arguments>` for real objects. Since 5.13 `@ParameterizedClass` does the same for a whole class.',
        'Each row is **its own test**: own instance, own `@BeforeEach`, own line in the report, and one failing row does not stop the others. That is the advantage over a loop inside one test, which ends at the first error. Give the rows names: `name = "{0} cents → {1}"` (JUnit 6 puts the text arguments of a CSV row in quotes there). In `@CsvSource` an empty column is `null`, and quotes \'\' mean the empty string.'],
      c: ['key', 'A row is a complete test of its own. A `for` loop stops at the first failure and hides the rest.'], on: ['jupiter', 'test'], o: { mem: { c: ['4999 → 490', '5000 → 0', '5001 → 0', '0 → 490'], hl: [1] } }, note: '@ParameterizedTest(name = "{0} → {1}")  @CsvSource({"4999, 490", "5000, 0"})  void shipping(int total, int cost)', m: ['1 per row', '1 per row', 'other rows still run'] },
    { tag: 'CONCEPT', n: 'Nested', h: '`@Nested`: tests that read like a specification',
      p: ['Inner (non-static) classes with `@Nested` group tests by **state**: `class WhenEmpty`, `class AfterPush`. The outer `@BeforeEach` runs first, then the inner one, so that each level adds one step to the preparation. In the report a tree appears: “A stack › when empty › pop throws”. With `@DisplayName` this becomes readable for people outside the team.',
        'Because an inner class may contain static members only since Java 16, `@BeforeAll` in nested classes needed `PER_CLASS` earlier; with Java 17 as the minimum this is over. Two or three levels are the limit of readability. If the preparation of the outermost level is used by half of the tests only, you have two test classes in one.'],
      c: ['tip', 'One `@Nested` class per state, and its `@BeforeEach` creates precisely this state.'], on: ['test'], note: '@Nested class AfterPush { @BeforeEach void push() { stack.push("a"); }  @Test void isNotEmpty() {…} }', m: ['outer + inner', '1 per method', 'the others run'] },
    { tag: 'CONCEPT', n: 'Dynamic', h: '`@TestFactory`: tests that arise at run time',
      p: ['A factory method returns a stream or list of `DynamicTest`: `dynamicTest("file " + f, () -> check(f))`. The number of tests is known only at run time, for example one for each JSON file in a folder or each implementation of an interface. Several levels are possible with `dynamicContainer`.',
        'The difference to parameterized tests lies in the lifecycle: `@BeforeEach` and `@AfterEach` run **once for the factory method**, not for each dynamic test. State would leak from one to the next. So the rule is: parameterized if the rows are fixed data; dynamic if structure or number has to be calculated. `@RepeatedTest(100)` is the third in the group, and useful when hunting flaky tests.'],
      c: ['warn', '`@BeforeEach` does not run between dynamic tests. Create fresh objects inside each executable.'], on: ['jupiter', 'test'], note: '@TestFactory Stream<DynamicTest> all() { return impls().map(s -> dynamicTest(s.name(), () -> contract(s))); }', m: ['1 for the factory', 'n', 'the others run'] },
    { tag: 'THEORY', n: 'Extensions', h: 'Extensions: how Spring and Mockito get in',
      p: ['An extension is a class that implements callback interfaces: `BeforeEachCallback`, `AfterEachCallback`, `ParameterResolver` (provides method parameters), `ExecutionCondition` (skip or run), `TestExecutionExceptionHandler`, `InvocationInterceptor`. You register it with `@ExtendWith(X.class)` or, if it needs a constructor, as a field with `@RegisterExtension`. `SpringExtension` and `MockitoExtension` are nothing else.',
        'The important quality compared with JUnit 4: a class may have **several** extensions, whereas `@RunWith` allowed only one, so Spring and parameterized tests excluded each other. Extensions replace base classes as well. State belongs in the `ExtensionContext.Store` and not in fields, because one extension object serves many tests. `@TempDir` is a built-in example: a parameter that is created before and deleted after the test.'],
      c: ['key', 'Extensions are composition for tests. Prefer them to an inheritance chain of `AbstractIntegrationTest` classes.'], on: ['jupiter', 'test'], f: [['jupiter', 'test', 'good', 'callbacks, parameters']], note: 'class Watch implements BeforeEachCallback, AfterEachCallback { … }      @ExtendWith(Watch.class) class SlowTest { … }', m: ['-', '-', 'after callbacks still run'] },
    { tag: 'CONCEPT', n: 'Select and skip', h: 'Assumptions, conditions, tags, timeouts',
      p: ['`assumeTrue(dockerIsRunning())` **aborts** a test instead of failing it: the precondition is not met, so nothing is known. `@EnabledOnOs`, `@EnabledForJreRange` and `@EnabledIfEnvironmentVariable` decide this earlier. `@Disabled("JIRA-123")` always needs a reason. `@Tag("slow")` lets the build choose groups: in Maven `-Dgroups=slow`, in Gradle `useJUnitPlatform { includeTags("slow") }`.',
        'There are two timeouts. `assertTimeout(ofSeconds(1), …)` waits until the code has finished and then complains; an endless loop hangs forever. `assertTimeoutPreemptively` runs the code in **another thread** and interrupts it, and so loses everything that is bound to the thread: the Spring transaction, a `ThreadLocal`. The annotation `@Timeout(2)` stays in the test thread and interrupts it; that is usually the right choice.'],
      c: ['warn', '`assertTimeoutPreemptively` changes the thread: a transaction started by the test is not visible there and is not rolled back.'], on: ['jupiter'], note: 'assumeTrue(System.getenv("CI") != null, "only in the pipeline");      @Timeout(2) @Test void answers() {…}', m: ['-', 'successful, failed, aborted, skipped', '-'] },
    { tag: 'TRADE-OFF', n: 'Order and parallel', h: 'Order and parallel execution',
      p: ['Jupiter sorts methods by an algorithm that is deterministic but **deliberately not obvious**, so that nobody relies on it. `@TestMethodOrder(OrderAnnotation.class)` fixes an order; it is justified for a long scenario in system tests and suspicious in unit tests. `MethodOrderer.Random` shuffles and prints the seed: a cheap way to find hidden dependencies.',
        'Parallel execution is off by default. `junit.jupiter.execution.parallel.enabled=true` plus `mode.default=concurrent` in `junit-platform.properties` switch it on. Then everything that is shared becomes a danger: static fields, system properties, the default time zone, files with fixed names, a common database. `@ResourceLock("db")` serialises tests that need the same resource, `@Isolated` runs a class alone.'],
      c: ['tip', 'Run the suite once in random order before you switch on parallel execution. It finds the same bugs, but reproducibly.'], on: ['jupiter'], bad: ['test'], note: 'junit.jupiter.execution.parallel.enabled = true      @ResourceLock(Resources.SYSTEM_PROPERTIES)', m: ['1 per test', '-', '-'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['The favourite is the lifecycle: the candidate gets a class with a field, a static field and two tests and has to say what is printed. Remember: a new instance for each test, static fields survive, and the order of the methods is not guaranteed. The second favourite is “what does `@ExtendWith` do?”.',
        'The code tabs contain a miniature JUnit built with reflection. If you can explain its forty lines (find annotations, create an object, call before, test and after in `finally`), you have explained what a test framework is.'],
      table: [['Question', 'Short answer'], ['Why is `@BeforeAll` static?', 'no instance exists yet; not needed with `PER_CLASS`'], ['`assertAll` or several asserts?', 'reports all failures instead of the first'], ['Loop or parameterized test?', 'each row is a test of its own'], ['`@BeforeEach` with dynamic tests?', 'once for the factory, not for each test'], ['Failure, error, aborted?', 'wrong result; unexpected exception; assumption not met'], ['How do you migrate from 4?', 'Vintage as a bridge, OpenRewrite for the imports, then remove Vintage']],
      c: ['tip', 'Explain an extension by an example that everybody knows: `MockitoExtension` creates the mocks before each test.'], on: ['platform', 'jupiter', 'test'], note: '@ExtendWith(MockitoExtension.class) = BeforeEachCallback + AfterEachCallback + ParameterResolver', m: ['1 per test', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['Three programs belong to this lesson. The miniature shows the mechanism in plain Java and runs in the browser. The second one starts real JUnit through its Launcher and logs the lifecycle. The third one shows parameterized, nested and dynamic tests and a small extension with their output.',
        'JUnit finds and runs; it deliberately offers only simple assertions. The next lesson replaces those by AssertJ, whose messages save you the debugger, and after that Mockito provides the neighbours.'],
      table: [['Rule', 'Reason'], ['No state in static fields', 'instances are separate, statics are not'], ['`assertEquals(expected, actual)`', 'otherwise the message lies'], ['One call inside `assertThrows`', 'otherwise the wrong line satisfies it'], ['Parameterized instead of a loop', 'all rows are reported'], ['Extension instead of base class', 'several can be combined'], ['`@Disabled` with a reason', 'otherwise it stays forever']],
      c: ['key', 'New instance, before, test, after: for each method and each parameter row.'], on: ['tool', 'platform', 'jupiter', 'test'], note: 'discover → instantiate → beforeEach → test → afterEach → report', m: ['1 per test', '1 per row', 'others still run'] },
  ],
  code: { title: 'JAVA', name: 'MiniJUnit.java', note: 'JUnit in forty lines: reflection, one instance per test, after in finally. The field starts at zero each time, the static one does not.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Before {}
@Retention(RetentionPolicy.RUNTIME) @interface After {}
@Retention(RetentionPolicy.RUNTIME) @interface Check { Class<? extends Throwable> expected() default None.class; }
class None extends Throwable {}

class CounterTests {
    static int shared = 0;
    int own = 0;

    @Before void prepare() { own++; shared++; }
    @After  void clean()   { System.out.println("    after: own=" + own + " shared=" + shared); }

    @Check void a() { if (own != 1) throw new AssertionError("own is " + own); }
    @Check void b() { if (shared != 1) throw new AssertionError("shared is " + shared); }
    @Check(expected = ArithmeticException.class) void c() { System.out.println(1 / (own - 1)); }
}

public class MiniJUnit {
    static void run(Class<?> type) throws Exception {
        int ok = 0, bad = 0;
        Method[] methods = type.getDeclaredMethods();
        Arrays.sort(methods, Comparator.comparing(Method::getName));     // reflection promises no order
        for (Method test : methods) {
            Check check = test.getAnnotation(Check.class);
            if (check == null) continue;
            Constructor<?> c = type.getDeclaredConstructor();
            Object instance = c.newInstance();                           // a new object for each test
            Throwable problem = null;
            try {
                call(methods, Before.class, instance);
                test.invoke(instance);
                if (check.expected() != None.class) problem = new AssertionError("nothing thrown");
            } catch (InvocationTargetException e) {
                Throwable cause = e.getCause();                          // reflection wraps the exception
                if (!check.expected().isInstance(cause)) problem = cause;
            } finally {
                call(methods, After.class, instance);                    // even after a failure
            }
            if (problem == null) ok++; else bad++;
            System.out.println((problem == null ? "ok   " : "FAIL ") + test.getName() + (problem == null ? "" : ": " + problem.getMessage()));
        }
        System.out.println(ok + " passed, " + bad + " failed");
    }

    static void call(Method[] methods, Class<? extends Annotation> marker, Object instance) throws Exception {
        for (Method m : methods) if (m.isAnnotationPresent(marker)) m.invoke(instance);
    }

    public static void main(String[] args) throws Exception { run(CounterTests.class); }
}
`, out: `    after: own=1 shared=1
ok   a
    after: own=1 shared=2
FAIL b: shared is 2
    after: own=1 shared=3
ok   c
2 passed, 1 failed` },
  codes: [{ title: 'JAVA', name: 'Lifecycle.java', lib: 'JUnit 6.1', note: 'Real JUnit, started through the Launcher as an IDE does it.', src: `import org.junit.jupiter.api.*;
import org.junit.platform.engine.*;
import org.junit.platform.launcher.*;
import org.junit.platform.launcher.core.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

@TestMethodOrder(MethodOrderer.MethodName.class)
class CartTest {
    static int instances = 0;
    int counter = 0;

    CartTest() { instances++; }
    @BeforeAll static void open()  { System.out.println("beforeAll"); }
    @BeforeEach void fill()        { counter++; System.out.println("  beforeEach, instance " + instances); }
    @AfterEach void clean()        { System.out.println("  afterEach,  counter " + counter); }
    @AfterAll static void close()  { System.out.println("afterAll"); }

    @Test void a_first()  { assertEquals(1, counter); }
    @Test void b_all() {
        assertAll("address",
                () -> assertEquals("Berlin", "berlin"),
                () -> assertTrue("10115".length() == 5),
                () -> assertEquals(3, 1 + 1, "sum"));
    }
    @Test void c_throws() {
        var e = assertThrows(IllegalArgumentException.class, () -> Integer.parseInt("x"));   // subclass is accepted
        assertEquals(NumberFormatException.class, e.getClass());
    }
    @Test void d_assume() { Assumptions.assumeTrue(false, "no docker here"); }
    @Disabled("SHOP-12") @Test void e_disabled() { fail(); }
}

public class Lifecycle {
    public static void main(String[] args) {
        var request = LauncherDiscoveryRequestBuilder.request().selectors(selectClass(CartTest.class)).build();
        LauncherFactory.create().execute(request, new TestExecutionListener() {
            @Override public void executionFinished(TestIdentifier id, TestExecutionResult r) {
                if (id.isTest()) System.out.println("  " + r.getStatus() + " " + id.getDisplayName()
                        + r.getThrowable().map(t -> " → " + t.getMessage().replaceAll("\\\\s*\\\\R\\\\s*", " | ")).orElse(""));
            }
            @Override public void executionSkipped(TestIdentifier id, String reason) {
                System.out.println("  SKIPPED " + id.getDisplayName() + " → " + reason.lines().findFirst().orElse(""));
            }
        });
    }
}
`, out: `beforeAll
  beforeEach, instance 1
  afterEach,  counter 1
  SUCCESSFUL a_first()
  beforeEach, instance 2
  afterEach,  counter 1
  FAILED b_all() → address (2 failures) | org.opentest4j.AssertionFailedError: expected: <Berlin> but was: <berlin> | org.opentest4j.AssertionFailedError: sum ==> expected: <3> but was: <2>
  beforeEach, instance 3
  afterEach,  counter 1
  SUCCESSFUL c_throws()
  beforeEach, instance 4
  afterEach,  counter 1
  ABORTED d_assume() → Assumption failed: no docker here
  SKIPPED e_disabled() → SHOP-12
afterAll` },
  { title: 'JAVA', name: 'ManyTests.java', lib: 'JUnit 6.1', note: 'Parameterized, nested and dynamic tests, and an extension that resolves a parameter.', src: `import java.util.*;
import java.util.stream.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.*;
import org.junit.jupiter.params.*;
import org.junit.jupiter.params.provider.*;
import org.junit.platform.engine.*;
import org.junit.platform.launcher.*;
import org.junit.platform.launcher.core.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

class Shipping {
    static int cost(int total) { return total >= 5000 ? 0 : 490; }
}

/** Gives every test that asks for a Deque a fresh one. */
class FreshStack implements ParameterResolver {
    public boolean supportsParameter(ParameterContext p, ExtensionContext x) { return p.getParameter().getType() == Deque.class; }
    public Object resolveParameter(ParameterContext p, ExtensionContext x)   { return new ArrayDeque<String>(); }
}

class ShippingTest {
    @ParameterizedTest(name = "{0} cents → {1}")
    @CsvSource({"4999, 490", "5000, 0", "5001, 1"})             // the last row is wrong on purpose
    void costs(int total, int expected) { assertEquals(expected, Shipping.cost(total)); }

    @ParameterizedTest(name = "blank: <{0}>")
    @NullAndEmptySource @ValueSource(strings = " ")
    void blank(String s) { assertTrue(s == null || s.isBlank()); }
}

@ExtendWith(FreshStack.class)
@DisplayName("A stack")
class StackTest {
    Deque<String> stack;
    @BeforeEach void create(Deque<String> fresh) { stack = fresh; }

    @Test @DisplayName("is empty at first") void empty() { assertTrue(stack.isEmpty()); }

    @Nested @DisplayName("after a push")
    class AfterPush {
        @BeforeEach void push() { stack.push("a"); }             // runs after the outer create()
        @Test @DisplayName("returns the element") void pop() { assertEquals("a", stack.pop()); }
    }
}

class DynamicTests {
    int prepared = 0;
    @BeforeEach void prepare() { prepared++; }
    @TestFactory Stream<DynamicTest> contract() {
        return Stream.of(new ArrayList<Integer>(), new LinkedList<Integer>()).map(list ->
                DynamicTest.dynamicTest(list.getClass().getSimpleName() + ", prepared " + prepared, () -> { list.add(1); assertEquals(1, list.size()); }));
    }
}

public class ManyTests {
    public static void main(String[] args) {
        for (Class<?> type : List.of(ShippingTest.class, StackTest.class, DynamicTests.class)) {
            System.out.println(type.getSimpleName());
            List<String> lines = new ArrayList<>();
            var request = LauncherDiscoveryRequestBuilder.request().selectors(selectClass(type)).build();
            LauncherFactory.create().execute(request, new TestExecutionListener() {
                @Override public void executionFinished(TestIdentifier id, TestExecutionResult r) {
                    if (id.isTest()) lines.add("  " + r.getStatus() + " " + id.getDisplayName() + r.getThrowable().map(t -> " → " + t.getMessage()).orElse(""));
                }
            });
            lines.stream().sorted().forEach(System.out::println);
        }
    }
}
`, out: `ShippingTest
  FAILED "5001" cents → "1" → expected: <1> but was: <0>
  SUCCESSFUL "4999" cents → "490"
  SUCCESSFUL "5000" cents → "0"
  SUCCESSFUL blank: <" ">
  SUCCESSFUL blank: <"">
  SUCCESSFUL blank: <null>
StackTest
  SUCCESSFUL is empty at first
  SUCCESSFUL returns the element
DynamicTests
  SUCCESSFUL ArrayList, prepared 1
  SUCCESSFUL LinkedList, prepared 1` }],
  quiz: [['A class has three `@Test` methods. How many objects of it does JUnit create by default?', ['One', 'Three', 'None, methods are static'], 1, 'The default lifecycle is PER_METHOD.'], ['What does `assertThrows` return?', ['The exception', 'true', 'Nothing'], 0, 'So you can check its message or code.'], ['How often does `@BeforeEach` run for a `@TestFactory` that returns five dynamic tests?', ['Five times', 'Never', 'Once'], 2, 'It belongs to the factory method, not to each dynamic test.']],
  cheat: ['Platform = launcher, Jupiter = engine for `@Test`, Vintage = old tests (deprecated).', 'JUnit 6: Java 17+, one version number for all modules.', 'New instance per test; `@BeforeAll` static unless `PER_CLASS`.', '`assertEquals(expected, actual, message)`; `assertAll` reports all failures.', '`assertThrows`: one call in the lambda, returns the exception.', 'Parameterized: every row is a test with its own lifecycle. Dynamic: lifecycle once per factory.', 'Extensions are combinable callbacks: `ParameterResolver`, `BeforeEachCallback` …', '`@Timeout` keeps the thread, `assertTimeoutPreemptively` changes it.', 'Parallel is off by default; shared state needs `@ResourceLock`.'],
}),
'assertj': lesson({
  min: 20,
  learn: ['Explain why `assertThat(x)` gives better messages and better auto-completion', 'Check collections with `extracting`, `containsExactly` and their relatives', 'Compare objects without `equals` by recursive comparison', 'Check exceptions, optionals, numbers and times', 'Collect several failures with soft assertions', 'Write your own domain assertion and avoid assertions that check nothing'],
  met: ['Failure message', 'Order matters', 'Reports'],
  boxes: [['actual', 'Actual value', 'code', 'what the code returned'], ['assert', 'assertThat', 'filter', 'picks the assert type'], ['check', 'Checks', 'check', 'chained methods'], ['msg', 'Message', 'chat', 'read without a debugger']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ACTUAL LIST', c: ['Ana 31', 'Ben 17', 'Cleo 45'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“expected: <true> but was: <false>”',
      p: ['At seven in the evening the pipeline is red, and the only information is `expected: <true> but was: <false>`. The line in the test says `assertTrue(names.contains("Dora"))`. Which names were in the list? Was it empty? Was it called `dora`? You must repeat the run locally with a debugger. The test noticed the error, but it **did not explain** it.',
        'AssertJ answers the same check with the complete list, the expected element and the missing one. The code reads `assertThat(names).contains("Dora")`. The idea goes back to FEST and Hamcrest; today AssertJ is the usual choice and is included in `spring-boot-starter-test`. This lesson shows the parts you need daily and the traps, because a fluent assertion can also check **nothing at all**.'],
      c: ['key', 'A test is read most often when it fails. The message is part of its quality.'], on: ['actual'], bad: ['msg'], note: 'assertTrue(names.contains("Dora"))   →   expected: <true> but was: <false>', m: ['useless', '-', 'one fact'] },
    { tag: 'THEORY', n: 'The mechanism', h: 'How `assertThat` knows what you may ask',
      p: ['`Assertions.assertThat` is **overloaded** for many types. For a `String` it returns an `AbstractStringAssert` with `startsWith` and `matches`; for a `List` a `ListAssert` with `containsExactly`; for an `Optional` an `OptionalAssert`. So the IDE offers only checks that make sense for the type. Each method returns `this`, so checks can be chained, and it throws an `AssertionError` when it fails.',
        'The static type decides, because Java resolves overloads at compile time. If the variable is declared as `Object`, you get only the general methods; `asInstanceOf(LIST)` or `isInstanceOf(X.class)` help. In contrast to JUnit there is no danger of confusing the order: the actual value is always in the brackets, the expected one in the method.'],
      c: ['key', 'Overload resolution chooses the assertion class at compile time. That is where the good auto-completion comes from.'], on: ['actual', 'assert', 'check'], f: [['actual', 'assert', 'good', 'overload'], ['assert', 'check', 'good', 'returns this']], note: 'assertThat("abc") → StringAssert     assertThat(List.of(1)) → ListAssert<Integer>     assertThat(opt) → OptionalAssert', m: ['type-specific', '-', 'first failure'] },
    { tag: 'CONCEPT', n: 'Basics', h: 'Equality, null, text, numbers',
      p: ['`isEqualTo` uses `equals`, for arrays the contents, `isSameAs` uses identity. For `BigDecimal` that is a trap: `new BigDecimal("1.0")` and `new BigDecimal("1.00")` are not `equals`, because the scale differs. `isEqualByComparingTo("1.00")` compares the value. For `double` use `isCloseTo(0.3, within(1e-9))`.',
        'Text has `containsIgnoringCase`, `startsWith`, `matches`, `isBlank`, `isEqualToIgnoringWhitespace` and others. Times have `isBefore`, `isCloseTo(…, within(1, SECONDS))`. `isNotNull()` before other checks is superfluous: every check on `null` fails with a clear message. The same goes for `hasSize` before `containsExactly`, which includes the size.'],
      c: ['warn', '`BigDecimal`: `isEqualTo` compares the scale too. Use `isEqualByComparingTo` for amounts.'], on: ['assert', 'check'], note: 'assertThat(new BigDecimal("1.0")).isEqualByComparingTo("1.00")   // isEqualTo would fail', m: ['value + expectation', '-', 'first failure'] },
    { tag: 'SOLUTION', n: 'Collections', h: 'Five verbs for lists',
      p: ['The names are precise, and the differences are asked in interviews. `contains` : these elements are present, others allowed. `containsOnly` : only these, in any order, **duplicates ignored**. `containsExactly` : exactly these in this order. `containsExactlyInAnyOrder` : exactly these including the number, order irrelevant. `containsSequence` : directly one after another; `containsSubsequence` : in this order with gaps.',
        'Choose the weakest check that states the promise. If the method does not promise an order, `containsExactly` on the result of a `HashSet` is a flaky test in waiting. If it does promise one, `contains` lets an error through. A failed check lists **missing** and **unexpected** elements separately, which usually explains the bug.'],
      table: [['Check', 'Order', 'Extra elements', 'Duplicates count'], ['`contains`', 'no', 'allowed', 'no'], ['`containsOnly`', 'no', 'forbidden', 'no'], ['`containsExactly`', 'yes', 'forbidden', 'yes'], ['`containsExactlyInAnyOrder`', 'no', 'forbidden', 'yes'], ['`containsSequence`', 'yes, adjacent', 'around it', 'yes']],
      c: ['key', '`containsExactlyInAnyOrder` for “the same elements”, `containsExactly` for “the same list”.'], on: ['check'], note: 'assertThat(List.of(1, 1, 2)).containsOnly(2, 1)  ✓      .containsExactlyInAnyOrder(2, 1)  ✗', m: ['missing / unexpected', 'depends on the verb', 'one message'] },
    { tag: 'SOLUTION', n: 'extracting', h: 'Looking at one property of many objects',
      p: ['`assertThat(people).extracting(Person::name).containsExactly("Ana", "Ben")` compares only the names. With several functions you get tuples: `.extracting(Person::name, Person::age).contains(tuple("Ana", 31))`. `filteredOn(p -> p.age() < 18)` looks at a part, `first()`, `last()` and `element(2)` at one element, `singleElement()` demands that there is exactly one.',
        'There is also `extracting("name")` with text; it works by reflection, even on private fields, and breaks silently when renaming, so prefer the method reference. For every element at once: `allSatisfy(p -> assertThat(p.age()).isPositive())`. Its message shows which elements violated the condition and why; `allMatch(predicate)` only knows which one.'],
      c: ['tip', 'Extract what the test is about. A test about order does not need to compare whole objects.'], on: ['actual', 'check'], o: { mem: { c: ['Ana', 'Ben', 'Cleo'], hl: [0, 1, 2] } }, note: 'assertThat(people).filteredOn(p -> p.age() >= 18).extracting(Person::name).containsExactly("Ana", "Cleo")', m: ['only the relevant part', 'yes', 'one message'] },
    { tag: 'SOLUTION', n: 'Recursive', h: 'Comparing objects without `equals`',
      p: ['A class without `equals` (a JPA entity, a generated DTO) cannot be compared with `isEqualTo`: the identity would decide. `usingRecursiveComparison()` compares field by field through the whole object graph. `ignoringFields("id", "createdAt")` leaves out generated values, `ignoringCollectionOrder()` the order, `withComparatorForType(…)` sets a comparison for one type, for example `BigDecimal`.',
        'The message names the path: `field/property \'address.city\' differ`. By default the **types** are not compared strictly, so an entity can be compared with a DTO if the names fit; `withStrictTypeChecking()` changes that. With an overridden `equals` the recursive comparison still goes into the fields; it does not use `equals` of your classes, but of the classes of the JDK.'],
      c: ['key', 'Recursive comparison: field by field, with a path in the message and a list of ignored fields.'], on: ['actual', 'check', 'msg'], note: 'assertThat(saved).usingRecursiveComparison().ignoringFields("id", "createdAt").isEqualTo(expected)', m: ['path of the field', 'can be ignored', 'all differing fields'] },
    { tag: 'SOLUTION', n: 'Exceptions', h: 'Exceptions, fluently',
      p: ['`assertThatThrownBy(() -> account.withdraw(500))` runs the lambda and offers checks: `.isInstanceOf(InsufficientFunds.class).hasMessageContaining("500")`, `.hasCauseInstanceOf(…)`, `.hasRootCauseMessage(…)`. The variant `assertThatExceptionOfType(X.class).isThrownBy(…)` reads the other way round. `assertThatNoException().isThrownBy(…)` is the positive form.',
        '`catchThrowable(() -> …)` separates *act* and *assert*: the exception is stored in a variable and checked later, which fits the Given/When/Then style. `extracting` gets at own fields: `.asInstanceOf(type(ShopException.class)).extracting(ShopException::code).isEqualTo("NO_STOCK")`. As with JUnit: only the one call belongs in the lambda.'],
      c: ['warn', '`assertThatThrownBy(…)` without a further check only proves that something was thrown, perhaps a `NullPointerException`.'], on: ['assert', 'check'], note: 'assertThatThrownBy(() -> account.withdraw(500)).isInstanceOf(IllegalStateException.class).hasMessageContaining("500")', m: ['type, text, stack trace', '-', 'first failure'] },
    { tag: 'SOLUTION', n: 'Soft', h: 'Soft assertions: all errors in one run',
      p: ['Normally the first failure ends the test. For **one** result with many properties, such as an invoice or a page, that is a nuisance. `SoftAssertions.assertSoftly(s -> { s.assertThat(inv.net()).isEqualTo(100); s.assertThat(inv.tax()).isEqualTo(19); })` collects all failures and reports them together at the end.',
        'The classic trap: create a `SoftAssertions` object by hand and forget `assertAll()`. Then the test is **always green**. Use `assertSoftly`, the JUnit extension `SoftAssertionsExtension` or a parameter that is closed automatically (`AutoCloseableSoftAssertions`). Do not use soft assertions for steps that build on each other: if the list is empty, the ten following messages are only noise.'],
      c: ['warn', '`new SoftAssertions()` without `assertAll()` never fails. Prefer `assertSoftly(…)`.'], on: ['check', 'msg'], bad: ['assert'], note: 'assertSoftly(s -> { s.assertThat(net).isEqualTo(100); s.assertThat(tax).isEqualTo(19); });   // assertAll is called for you', m: ['a list of messages', '-', 'all failures'] },
    { tag: 'PROBLEM', n: 'Checks nothing', h: 'Assertions that look good and check nothing',
      p: ['`assertThat(result.isEmpty());` compiles, is green and says **nothing**: the check is missing after the bracket. `assertThat(a.equals(b));` is the same error. The return value is ignored; SpotBugs, Error Prone (`CheckReturnValue`) and SonarQube report it. The second trap: `assertThat(x).as("text")` **after** the check. `as` describes the following checks, so it belongs before them.',
        'A third one: checks on an empty collection. `assertThat(list).allSatisfy(…)` and `allMatch` are true for an empty list, as in logic “for all”. If the query returns nothing by mistake, the test stays green. Add `isNotEmpty()` or `hasSize(3)`. Look at each new test red once: change the expectation or the code and watch it fail.'],
      c: ['warn', '`allSatisfy` on an empty list is true. Combine it with `isNotEmpty()`.'], bad: ['assert', 'check'], note: 'assertThat(list.isEmpty());        // checks nothing!       assertThat(list).isEmpty();        // correct', m: ['none', '-', 'always green'] },
    { tag: 'CONCEPT', n: 'Own assertions', h: 'Your own assertion in the language of the domain',
      p: ['If ten tests contain the same five lines, write `class OrderAssert extends AbstractAssert<OrderAssert, Order>` with methods such as `isPaid()` and `hasTotal(int cents)`. A static `assertThat(Order o)` provides the entrance. Then a test reads `assertThat(order).isPaid().hasTotal(4900)`, and the message is in the language of the shop: “expected order 17 to be paid but it was OPEN”.',
        'In the method you call `isNotNull()`, check, and in case of an error call `failWithMessage("…", …)`; at the end `return this`. The generic parameter `SELF` guarantees that also inherited methods return your type, so that chaining works. For smaller cases a `Condition` is enough: `assertThat(order).is(paid)`, or `satisfies(o -> …)`.'],
      c: ['tip', 'Write a domain assertion when the third test repeats the same checks, not earlier.'], on: ['assert', 'check', 'msg'], note: 'OrderAssert isPaid() { isNotNull(); if (actual.status() != PAID) failWithMessage("Expected order %s to be paid", actual.id()); return this; }', m: ['domain language', '-', 'first failure'] },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'JUnit, Hamcrest, AssertJ, Truth',
      p: ['JUnit’s own assertions are sufficient for small libraries and have no dependency. **Hamcrest** (`assertThat(list, hasItem("a"))`) builds matchers that can be nested; you meet it in old projects and in classic MockMvc (`jsonPath("$.name", is("Ana"))`). You must know the matcher by heart, because auto-completion after the comma does not know the type. **Truth** by Google resembles AssertJ.',
        'AssertJ 3.27 is the current stable line and needs Java 8; version 4 is in the milestone phase and raises the minimum. Do not mix three libraries in one class: the name `assertThat` exists in all of them, and a static import of the wrong one leads to strange errors. One line in the team rules is enough: “AssertJ, except for `assertAll`-free JUnit basics”.'],
      table: [['', 'Style', 'Auto-completion', 'Where you meet it'], ['JUnit', '`assertEquals(e, a)`', 'little', 'everywhere'], ['Hamcrest', '`assertThat(a, matcher)`', 'poor', 'MockMvc, old code'], ['AssertJ', '`assertThat(a).check()`', 'very good', 'Spring Boot projects'], ['Truth', '`assertThat(a).check()`', 'good', 'Google, Android']],
      c: ['tip', 'One assertion library per project. All have an `assertThat`.'], on: ['assert'], note: 'import static org.assertj.core.api.Assertions.assertThat;     // not org.hamcrest.MatcherAssert', m: ['-', '-', '-'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['Interviewers seldom ask for method names, but they do show a test and ask what is bad about it. Look for four things: a boolean in `assertTrue` that hides the values; an assertion without a check; an exact order that nobody promised; a comparison of generated values such as ids and times.',
        'The second subject is “how many assertions per test?”. The sensible answer: one **behaviour**. Five checks on one returned invoice are one behaviour, five calls with a check each are five tests.'],
      table: [['Question', 'Short answer'], ['`contains` or `containsExactly`?', 'present, or exactly this list in this order'], ['How do you compare entities without `equals`?', '`usingRecursiveComparison().ignoringFields("id")`'], ['What do soft assertions do?', 'collect all failures; `assertAll()` must not be forgotten'], ['`BigDecimal` 1.0 and 1.00?', '`isEqualByComparingTo`'], ['`allSatisfy` on an empty list?', 'green; add `isNotEmpty()`'], ['One assertion per test?', 'one behaviour, several checks on its result']],
      c: ['tip', 'When you see `assertTrue(a.equals(b))`, say at once what the message will look like.'], on: ['check', 'msg'], note: 'assertTrue(list.size() == 3)   →   assertThat(list).hasSize(3)   // shows the list', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first program builds a small fluent assertion library itself: overloads, `return this`, messages with missing and unexpected elements, soft mode. It shows that there is no magic behind it. The second one uses the real AssertJ and prints its messages, including the wrong assertions that never fail.',
        'Good assertions make a test into documentation: what is promised is written there, and what went wrong is in the message. In the next lesson the neighbours are added, whose calls are checked by Mockito.'],
      table: [['Rule', 'Reason'], ['`assertThat(x).check()` instead of `assertTrue(…)`', 'message with values'], ['Weakest check that states the promise', 'no false alarms'], ['`extracting` with method references', 'survives renaming'], ['`assertSoftly` for one result', 'all failures in one run'], ['Check that it can turn red', 'finds empty assertions'], ['Ignore generated fields explicitly', 'the reader sees what is unimportant']],
      c: ['key', 'Actual in the brackets, promise in the method, explanation in the message.'], on: ['actual', 'assert', 'check', 'msg'], note: 'assertThat(actual).as("why").check(expected)', m: ['explains the bug', 'only if promised', 'first or all'] },
  ],
  code: { title: 'JAVA', name: 'MiniAssertJ.java', note: 'A fluent assertion library in miniature: overloading, return this, good messages, soft mode.', src: `import java.util.*;
import java.util.function.*;

class Check {
    static TextCheck that(String actual) { return new TextCheck(actual); }                  // overload 1
    static <T> ListCheck<T> that(List<T> actual) { return new ListCheck<>(actual); }        // overload 2

    static void softly(Runnable... checks) {
        List<String> problems = new ArrayList<>();
        for (Runnable r : checks) try { r.run(); } catch (AssertionError e) { problems.add(e.getMessage()); }
        if (!problems.isEmpty()) throw new AssertionError(problems.size() + " problems:\\n  - " + String.join("\\n  - ", problems));
    }
}

class TextCheck {
    private final String actual;
    TextCheck(String actual) { this.actual = actual; }
    TextCheck startsWith(String prefix) {
        if (actual == null || !actual.startsWith(prefix)) throw new AssertionError("\\"" + actual + "\\" does not start with \\"" + prefix + "\\"");
        return this;                                       // this makes it fluent
    }
    TextCheck hasLength(int n) {
        if (actual.length() != n) throw new AssertionError("\\"" + actual + "\\" has length " + actual.length() + ", expected " + n);
        return this;
    }
}

class ListCheck<T> {
    private final List<T> actual;
    ListCheck(List<T> actual) { this.actual = actual; }

    <R> ListCheck<R> extracting(Function<? super T, ? extends R> f) {
        List<R> values = new ArrayList<>();
        for (T t : actual) values.add(f.apply(t));
        return new ListCheck<>(values);
    }
    @SafeVarargs final ListCheck<T> containsExactlyInAnyOrder(T... expected) {
        List<T> missing = new ArrayList<>(Arrays.asList(expected)), unexpected = new ArrayList<>();
        for (T t : actual) if (!missing.remove((Object) t)) unexpected.add(t);
        if (!missing.isEmpty() || !unexpected.isEmpty())
            throw new AssertionError(actual + " → missing " + missing + ", unexpected " + unexpected);
        return this;
    }
}

public class MiniAssertJ {
    record Person(String name, int age) {}

    static void attempt(String title, Runnable test) {
        try { test.run(); System.out.println("ok    " + title); }
        catch (AssertionError e) { System.out.println("FAIL  " + title + "\\n  " + e.getMessage()); }
    }

    public static void main(String[] args) {
        List<Person> people = List.of(new Person("Ana", 31), new Person("Ben", 17), new Person("Ana", 45));

        attempt("chained", () -> Check.that("invoice-7").startsWith("inv").hasLength(9));
        attempt("names", () -> Check.that(people).extracting(Person::name).containsExactlyInAnyOrder("Ana", "Ana", "Ben"));
        attempt("duplicates count", () -> Check.that(people).extracting(Person::name).containsExactlyInAnyOrder("Ana", "Ben", "Cleo"));
        attempt("plain boolean", () -> { if (!people.contains(new Person("Dora", 3))) throw new AssertionError("expected true but was false"); });
        attempt("soft", () -> Check.softly(
                () -> Check.that("order-7").startsWith("inv"),
                () -> Check.that("order-7").hasLength(7),
                () -> Check.that("order-7").hasLength(9)));
    }
}
`, out: `ok    chained
ok    names
FAIL  duplicates count
  [Ana, Ben, Ana] → missing [Cleo], unexpected [Ana]
FAIL  plain boolean
  expected true but was false
FAIL  soft
  2 problems:
  - "order-7" does not start with "inv"
  - "order-7" has length 7, expected 9` },
  codes: [{ title: 'JAVA', name: 'RealAssertJ.java', lib: 'AssertJ 3.27', vm: ['--sun-misc-unsafe-memory-access=allow'], note: 'The real library: its messages, recursive comparison, a domain assertion, and tests that can never fail. (The JVM flag only silences a warning about Byte Buddy on JDK 24+.)', src: `import java.math.BigDecimal;
import java.util.*;
import org.assertj.core.api.*;
import static org.assertj.core.api.Assertions.*;

class Address { String city; String zip; Address(String c, String z) { city = c; zip = z; } }
class Customer { Long id; String name; Address address; Customer(Long i, String n, Address a) { id = i; name = n; address = a; } }
record Order(int id, String status, int cents) {}

class OrderAssert extends AbstractAssert<OrderAssert, Order> {
    OrderAssert(Order o) { super(o, OrderAssert.class); }
    static OrderAssert assertThatOrder(Order o) { return new OrderAssert(o); }
    OrderAssert isPaid() {
        isNotNull();
        if (!actual.status().equals("PAID")) failWithMessage("Expected order %s to be paid but it was %s", actual.id(), actual.status());
        return this;
    }
    OrderAssert hasTotal(int cents) {
        isNotNull();
        if (actual.cents() != cents) failWithMessage("Expected order %s to cost %s but it costs %s", actual.id(), cents, actual.cents());
        return this;
    }
}

public class RealAssertJ {
    static void attempt(String title, Runnable test) {
        try { test.run(); System.out.println("ok    " + title); }
        catch (AssertionError e) {
            System.out.println("FAIL  " + title);
            e.getMessage().lines().map(l -> l.strip().replaceAll("@[0-9a-f]+", "@…")).filter(l -> !l.isEmpty() && !l.startsWith("at "))
                    .limit(9).forEach(l -> System.out.println("      | " + l));
        }
    }

    public static void main(String[] args) {
        List<String> names = List.of("Ana", "Ben", "Ana");
        attempt("contains", () -> assertThat(names).contains("Ben"));
        attempt("containsOnly ignores duplicates", () -> assertThat(names).containsOnly("Ben", "Ana"));
        attempt("containsExactlyInAnyOrder", () -> assertThat(names).containsExactlyInAnyOrder("Ben", "Ana"));

        attempt("BigDecimal isEqualTo", () -> assertThat(new BigDecimal("1.0")).isEqualTo(new BigDecimal("1.00")));
        attempt("BigDecimal by value", () -> assertThat(new BigDecimal("1.0")).isEqualByComparingTo("1.00"));

        Customer saved = new Customer(17L, "Ana", new Address("Berlin", "10115"));
        Customer expected = new Customer(null, "Ana", new Address("Bern", "10115"));
        attempt("recursive", () -> assertThat(saved).usingRecursiveComparison().ignoringFields("id").isEqualTo(expected));

        attempt("exception", () -> assertThatThrownBy(() -> List.of(1).add(2)).isInstanceOf(UnsupportedOperationException.class));
        attempt("domain", () -> OrderAssert.assertThatOrder(new Order(17, "OPEN", 4900)).hasTotal(4900).isPaid());

        System.out.println("--- these can never fail ---");
        attempt("no check", () -> assertThat(names.isEmpty()));
        attempt("allSatisfy on nothing", () -> assertThat(List.<Integer>of()).allSatisfy(n -> assertThat(n).isNegative()));
        attempt("soft without assertAll", () -> { var s = new SoftAssertions(); s.assertThat(1).isEqualTo(2); });
        attempt("assertSoftly", () -> SoftAssertions.assertSoftly(s -> { s.assertThat(1).as("net").isEqualTo(2); s.assertThat("a").as("name").isEqualTo("b"); }));
    }
}
`, out: `ok    contains
ok    containsOnly ignores duplicates
FAIL  containsExactlyInAnyOrder
      | Expecting actual:
      | ["Ana", "Ben", "Ana"]
      | to contain exactly in any order:
      | ["Ben", "Ana"]
      | but the following elements were unexpected:
      | ["Ana"]
FAIL  BigDecimal isEqualTo
      | expected: 1.00
      | but was: 1.0
ok    BigDecimal by value
FAIL  recursive
      | Expecting actual:
      | Customer@…
      | to be equal to:
      | Customer@…
      | when recursively comparing field by field, but found the following difference:
      | field/property 'address.city' differ:
      | - actual value  : "Berlin"
      | - expected value: "Bern"
      | Compared objects have java types and were thus compared with equals method
ok    exception
FAIL  domain
      | Expected order 17 to be paid but it was OPEN
--- these can never fail ---
ok    no check
ok    allSatisfy on nothing
ok    soft without assertAll
FAIL  assertSoftly
      | The following 2 assertions failed:
      | 1) [net]
      | expected: 2
      | but was: 1
      | 2) [name]
      | expected: "b"
      | but was: "a"` }],
  quiz: [['`assertThat(List.of(1, 1, 2))`: which check passes?', ['`containsExactlyInAnyOrder(1, 2)`', '`containsOnly(2, 1)`', '`containsExactly(1, 2)`'], 1, 'containsOnly ignores the number of duplicates.'], ['What does `assertThat(list.isEmpty());` prove?', ['Nothing, the check is missing', 'That the list is empty', 'That the list is not null'], 0, 'Correct: `assertThat(list).isEmpty()`.'], ['How do you compare two objects without `equals`?', ['`isSameAs`', '`isEqualTo`', '`usingRecursiveComparison().isEqualTo(…)`'], 2, 'Field by field, optionally with ignored fields.']],
  cheat: ['`assertThat(actual).check(expected)`: the overload gives type-specific checks and messages.', '`contains` ⊂ `containsOnly` (no extras, duplicates ignored) ⊂ `containsExactlyInAnyOrder` ⊂ `containsExactly`.', '`extracting(Person::name)`, `filteredOn`, `singleElement`, `tuple(…)`.', '`usingRecursiveComparison().ignoringFields("id")` without `equals`.', '`BigDecimal`: `isEqualByComparingTo`. `double`: `isCloseTo(x, within(…))`.', '`assertThatThrownBy(…).isInstanceOf(…).hasMessageContaining(…)`.', '`assertSoftly` collects; `new SoftAssertions()` needs `assertAll()`.', '`as("…")` stands before the check. `allSatisfy` on an empty list is green.', 'Own `AbstractAssert` for the language of the domain.'],
}),
'mockito': lesson({
  min: 25,
  learn: ['Tell dummy, stub, fake, spy and mock apart', 'Stub answers and verify calls with Mockito', 'Use argument matchers and captors without the classic mistakes', 'Explain how a mock is made and why the agent is needed', 'Know when a mock harms: values, foreign types, chains', 'Replace static mocks by a better seam'],
  met: ['Real code runs', 'Test checks', 'Breaks on refactoring'],
  boxes: [['test', 'Test', 'check', 'prepares and verifies'], ['sut', 'OrderService', 'gear', 'code under test'], ['mock', 'Mock', 'eye', 'answers and records'], ['real', 'Real mail server', 'server', 'not touched']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RECORDED CALLS', c: ['(none)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you test that a mail is sent, without sending one?',
      p: ['`OrderService.place(order)` saves the order, charges the card and sends a confirmation. In a unit test there is no database, no card and no mail server. But the mail is the very result that interests you: it must be sent **once**, to the right address, and **not at all** if the payment fails. A return value that you could check does not exist.',
        'The solution is a stand-in for the neighbour, a *test double*, like a stunt double in a film. It gives prepared answers and notes how it was called. Mockito creates such objects at run time from an interface or class. The tool is learned in an hour. The hard part, and the content of good interviews, is knowing **when not to use it**.'],
      c: ['key', 'A mock answers two needs: it supplies inputs that are hard to get, and it makes outgoing calls visible.'], on: ['test', 'sut', 'mock'], dim: ['real'], f: [['test', 'sut', 'good', 'place(order)'], ['sut', 'mock', 'good', 'send(…)']], note: 'verify(mailer).send(eq("ana@example.com"), contains("order 17"));', m: ['service only', 'the call', 'if the call changes'], hub: [['py', 'testing-deep']] },
    { tag: 'THEORY', n: 'Five doubles', h: 'Dummy, stub, fake, spy, mock',
      p: ['The names come from Gerard Meszaros. A **dummy** is only passed and never used. A **stub** gives fixed answers: “the rate is 1.1”. A **fake** really works, but more simply: a repository with a `HashMap`. A **spy** is a stub that additionally records calls. A **mock** in the strict sense contains the expectations: which calls must arrive.',
        'In everyday speech everything is called “mock”, and in Mockito one object can be a stub and a mock. The distinction is still useful, because it leads to two kinds of checking. **State**: call, then look at the result or the content of the fake. **Interaction**: check which calls were made. State tests survive a refactoring; interaction tests know the inside of the method.'],
      table: [['Double', 'Does', 'Example', 'Check'], ['Dummy', 'nothing', '`new Order(null)`', '-'], ['Stub', 'fixed answers', '`when(rates.of("USD")).thenReturn(1.1)`', 'result'], ['Fake', 'works, simplified', 'repository with a `Map`', 'state'], ['Spy', 'real, records', '`spy(new ArrayList<>())`', 'both'], ['Mock', 'expects calls', '`verify(mailer).send(…)`', 'interaction']],
      c: ['key', 'Stubs for incoming data, mocks for outgoing commands.'], on: ['mock'], note: 'query (returns something) → stub     command (changes something outside) → verify', m: ['fake: a little', 'state or calls', 'mock most'] },
    { tag: 'CONCEPT', n: 'Stubbing', h: 'Teaching answers: `when … thenReturn`',
      p: ['`PaymentGateway pay = mock(PaymentGateway.class)` creates an object whose methods do nothing. Without teaching they return “empty” values: 0, `false`, `null`, but an empty `List`, `Optional.empty()` for collections and optionals. `when(pay.charge(4900)).thenReturn("OK")` teaches an answer, `thenThrow(…)` an exception, `thenReturn("A", "B")` several one after another (the last one repeats), `thenAnswer(inv -> …)` calculates it from the arguments.',
        'For `void` methods `when(…)` does not compile. There the other form is used: `doThrow(new IOException()).when(mailer).send(any())`. It is also needed for spies, because `when(spy.get(0))` first calls the **real** method. With `@Mock` fields and `@ExtendWith(MockitoExtension.class)` the creation is shorter, and `@InjectMocks` calls the largest constructor.'],
      c: ['warn', 'An untaught method returns `null`, 0 or empty. Many a green test is based on such a default value.'], on: ['test', 'mock'], f: [['test', 'mock', 'good', 'teach']], note: 'when(pay.charge(anyInt())).thenReturn("OK").thenThrow(new Timeout());     doNothing().when(mailer).send(any());', m: ['none in the mock', 'result', 'little'] },
    { tag: 'CONCEPT', n: 'Verifying', h: 'Checking calls: `verify`',
      p: ['`verify(mailer).send(order)` demands exactly **one** call with this argument. `times(2)`, `never()`, `atLeastOnce()` and `timeout(500)` (for asynchronous code) vary that. `verifyNoInteractions(mailer)` says: not touched at all. `inOrder(pay, mailer)` checks a sequence, if it is important: first charge, then send.',
        'Check only calls that are a **result** of the behaviour. `verify(repository).findById(17)` is noise: that the order was read is seen in the result anyway, and as soon as someone uses a cache, the test breaks without a bug. For the same reason `verifyNoMoreInteractions` everywhere is a bad habit: every harmless extension turns ten tests red.'],
      c: ['key', 'Verify commands, not queries. Calls that only read are visible in the result.'], on: ['test', 'mock'], o: { mem: { c: ['charge(4900) ×1', 'send(order 17) ×1'], hl: [1] } }, f: [['mock', 'test', 'good', 'recorded calls']], note: 'InOrder o = inOrder(pay, mailer);  o.verify(pay).charge(4900);  o.verify(mailer).send(order);', m: ['service only', 'number and arguments', 'if calls change'] },
    { tag: 'CONCEPT', n: 'Matchers', h: 'Argument matchers: all or none',
      p: ['`any()`, `anyInt()`, `eq(5)`, `argThat(o -> o.total() > 0)`, `contains("17")` describe arguments. The rule everybody violates once: if **one** argument is a matcher, **all** must be. `verify(m).send("ana", any())` ends with `InvalidUseOfMatchersException`; correct is `send(eq("ana"), any())`.',
        'The reason is the mechanism: a matcher returns `null` or 0 and puts itself on a hidden stack belonging to the thread. When the mock is called, Mockito compares the size of the stack with the number of parameters. So a matcher must stand directly in the call; `var x = any();` two lines earlier confuses everything. Note as well: `any(Foo.class)` does not match `null`, whereas `any()` does. Unlike in version 1, the type is checked.'],
      c: ['warn', 'One matcher, all matchers: `eq(…)` around the fixed values.'], on: ['test', 'mock'], bad: [], note: 'verify(mailer).send(eq("ana@example.com"), argThat(t -> t.contains("17")));', m: ['-', 'pattern instead of value', 'less'] },
    { tag: 'SOLUTION', n: 'Captor', h: '`ArgumentCaptor`: catch and then examine',
      p: ['If the service creates an object itself, the test does not have it. `ArgumentCaptor<Mail> c = ArgumentCaptor.forClass(Mail.class); verify(mailer).send(c.capture()); Mail m = c.getValue();` catches it. Then normal assertions follow, with their good messages. `getAllValues()` returns all calls. As a field it is `@Captor`, which avoids the generic warning.',
        'Compare: `argThat(…)` says in case of failure only that the arguments were different; a captor plus AssertJ says that the subject was “Order 18” instead of “Order 17”. Since Mockito 5.3 there is `verify(mailer).send(assertArg(m -> assertThat(m.subject()).contains("17")))`, which combines both. Captors belong in `verify`, not in `when`.'],
      c: ['tip', '`assertArg` (Mockito 5.3+) puts normal assertions directly into `verify`.'], on: ['test', 'mock'], o: { mem: { c: ['send(Mail[to=ana, subject=Order 17])'], hl: [0] } }, note: 'verify(mailer).send(captor.capture());   assertThat(captor.getValue().subject()).isEqualTo("Order 17");', m: ['-', 'fields of the argument', 'little'] },
    { tag: 'CONCEPT', n: 'Spy', h: 'Spies: a real object with an observer',
      p: ['`spy(new PriceService())` makes a **copy** whose methods run for real unless they were taught otherwise. `doReturn(0.19).when(spy).taxRate()` replaces one method. Because it is a copy, changes to the original afterwards are not visible in the spy, and the reverse.',
        'If a class can be tested only by replacing one of its **own** methods, it has two responsibilities. `taxRate()` belongs into a neighbour that can be passed in. So spies are a tool for old code that you do not dare to change yet, not for new designs. A typical accident: `when(spyList.get(0)).thenReturn("x")` on an empty list throws `IndexOutOfBoundsException`, since the real method is called while teaching.'],
      c: ['warn', 'With spies always `doReturn(x).when(spy).method()`. The form `when(spy.method())` executes the real method.'], bad: ['mock'], note: 'List<String> s = spy(new ArrayList<>());   doReturn("x").when(s).get(0);   // ok', m: ['nearly everything', 'both', 'much'] },
    { tag: 'THEORY', n: 'How it works', h: 'What is a mock technically?',
      p: ['Mockito uses **Byte Buddy**. Since version 5 the *inline mock maker* is the default: it does not make a subclass, but changes the bytecode of the class itself with an agent (`Instrumentation`). At the beginning of each method a query is inserted: “is this object a mock?” If yes, the handler answers, otherwise the real code runs. The object itself is created without calling a constructor (by Instrumentation or Objenesis).',
        'Therefore `final` classes, records, `final` and `static` methods can be mocked too. `private` methods and `equals`/`hashCode` cannot be taught. The price is the agent: from JDK 21 on, the JVM warns if an agent is loaded **dynamically**, and in future this will be forbidden by default (JEP 451). So put it on the command line: `-javaagent:mockito-core.jar` in the `argLine` of Surefire.'],
      c: ['key', 'Inline mock maker: the class is instrumented, and the object decides whether it answers as a mock.'], on: ['mock'], v: 'Mockito 5', note: '<argLine>-javaagent:${org.mockito:mockito-core:jar}</argLine>      // with maven-dependency-plugin:properties', m: ['none', '-', '-'] },
    { tag: 'CONCEPT', n: 'Strictness', h: 'Strict stubs: Mockito tidies up',
      p: ['With `MockitoExtension` the mode is `STRICT_STUBS`. Two things then fail. A **taught answer that nobody used** gives `UnnecessaryStubbingException`: rubbish copied from another test. A call with **other arguments** than taught gives `PotentialStubbingProblem`: instead of silently returning `null` and causing a `NullPointerException` thirty lines later.',
        'If one preparation in `@BeforeEach` is not needed by all tests, you can mark it with `lenient().when(…)`. If that happens often, the tests are too different for one class. In Spring tests with `@MockitoBean` the strictness is lenient by default, so there superfluous teaching remains unnoticed.'],
      c: ['tip', 'Strict stubs find dead preparation. Do not switch them off; clean up.'], on: ['test', 'mock'], note: 'UnnecessaryStubbingException: Unnecessary stubbings detected. Clean & maintainable test code requires zero unnecessary code.', m: ['-', 'unused teaching', '-'] },
    { tag: 'PROBLEM', n: 'Static mocks', h: 'Static methods can be mocked. Should they?',
      p: ['`try (MockedStatic<IdGenerator> m = mockStatic(IdGenerator.class)) { m.when(IdGenerator::next).thenReturn("id-1"); … }` replaces static methods, but only in this **thread** and only until `close()`. If you forget to close it, the next test in this thread gets the mock. `mockConstruction(Mailer.class)` does the same for objects that the code creates with `new`.',
        'Both are crutches for code without a seam. For your own code the repair is short: pass a `Supplier<String> ids` or a `Clock` into the constructor. Mocking `LocalDate.now()` statically in particular is a bad idea: the classes of the JDK are used by everything, including the test framework. Use static mocks to get old code under test, and remove them after the refactoring.'],
      c: ['warn', '`MockedStatic` applies to one thread and must be closed. For time use `Clock`, not a static mock.'], bad: ['mock'], note: 'class OrderService { OrderService(Supplier<String> ids, Clock clock) … }     // no static mock needed', m: ['all but the static one', '-', 'much'] },
    { tag: 'TRADE-OFF', n: 'Not mocking', h: 'When a mock does harm',
      p: ['**Values**: a mocked `Order` or `List` is longer than a real one and behaves wrongly. Build real ones. **Types you do not own**: `when(httpClient.send(…))` repeats your *idea* of the library; if it is wrong, the test is green and production is red. Write a small adapter, mock this, and test the adapter against a real server (WireMock). **Everything**: if a method only passes data from A to B, a test with two mocks repeats the implementation line by line.',
        'Warning signs: a mock returns a mock (`RETURNS_DEEP_STUBS`), the preparation is longer than the test, a refactoring without a change in behaviour breaks twenty tests. The remedy is often a **fake**: an `InMemoryOrders` with a `Map`, written once, used in fifty tests. So that it does not lie, the same contract test runs against the fake and the real repository.'],
      c: ['key', 'Mock your own interfaces at the edge. Use real values, fakes for storage, and real servers for foreign libraries.'], on: ['sut'], bad: ['mock'], note: 'class InMemoryOrders implements Orders { private final Map<Integer, Order> map = new HashMap<>(); … }', m: ['as much as possible', 'behaviour', 'hardly'] },
    { tag: 'CASE', n: 'One service', h: 'One service, tested completely',
      p: ['`OrderService(Orders orders, PaymentGateway pay, Mailer mailer)`. The storage is a fake, the payment is a stub, the mail is a mock. Test 1: payment OK → order stored as PAID, one mail with the number. Test 2: payment refused → nothing stored, `verifyNoInteractions(mailer)`. Test 3: payment throws a timeout → order stored as UNKNOWN, no mail. Test 4: mail fails → the order **stays** paid.',
        'The fourth case is the one that is missing in most projects: `doThrow(…).when(mailer).send(any())`. Here mocks show their real strength, because no real mail server fails on demand. None of these tests checks that `charge` was called before `save`, unless that is a requirement. The code tab contains all four.'],
      c: ['tip', 'The best use of a stub is an error that you cannot produce otherwise.'], on: ['test', 'sut', 'mock'], o: { mem: { c: ['charge → "OK"', 'orders: 17 PAID', 'send ×1'], hl: [1, 2] } }, note: 'doThrow(new IllegalStateException("smtp down")).when(mailer).send(any());   service.place(order);   assertThat(orders.find(17)).isPresent();', m: ['service + fake', 'state and one call', 'little'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['The opening question is nearly always “mock or spy?”, followed by “stub or mock?”. After that experienced interviewers ask for an opinion: “do you mock the repository?”. A good answer distinguishes: in the unit test of the service a fake or stub, and additionally one real integration test for the repository.',
        'Technically popular: why could Mockito not mock `final` classes earlier, why does `any()` return `null`, what does `@InjectMocks` do if two constructors exist. And in Spring projects: `@MockitoBean` replaces a bean in the context and creates a new context for each combination, which makes the suite slow.'],
      table: [['Question', 'Short answer'], ['Mock or spy?', 'mock: nothing runs; spy: the real object runs, single methods replaced'], ['Stub or mock?', 'supplies data; is checked for calls'], ['`@Mock` or `@MockitoBean`?', 'plain object; replaces a Spring bean, new context'], ['Can final be mocked?', 'yes, inline mock maker, default since version 5'], ['Private methods?', 'no; test through the public one or extract a class'], ['`when` or `doReturn`?', '`doReturn` for spies and `void`']],
      c: ['tip', 'Say voluntarily what you do not mock: values, foreign libraries, the class under test.'], on: ['mock'], note: '@InjectMocks: largest constructor, otherwise setters, otherwise fields. It never reports if nothing fits.', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first program is a mocking library in fifty lines: a `java.lang.reflect.Proxy` that records calls and gives taught answers, including the trick by which `when(mock.call())` knows which call is meant. It runs in the browser. The second one shows the order service with real Mockito, the third the traps: matchers, spies, strictness.',
        'In the next lesson test and code grow together: test-driven development, in which doubles appear only when a neighbour is really needed.'],
      table: [['Rule', 'Reason'], ['Stub queries, verify commands', 'reading calls are details'], ['Real values, never mocked ones', 'shorter and correct'], ['Do not mock foreign types', 'you mock your own error'], ['All arguments as matchers or none', 'hidden stack'], ['`doReturn` with spies', 'otherwise the real method runs'], ['Pass `Clock` and `Supplier`', 'no static mocks']],
      c: ['key', 'As few doubles as possible, at the edge of your own code, with your own interfaces.'], on: ['test', 'sut', 'mock'], dim: ['real'], note: 'values: real · storage: fake · input: stub · outgoing command: mock', m: ['as much as possible', 'behaviour', 'as little as possible'] },
  ],
  code: { title: 'JAVA', name: 'MiniMockito.java', note: 'A mocking library in fifty lines. The trick: the mock remembers its last call, and when() attaches the answer to it.', src: `import java.lang.reflect.*;
import java.util.*;

class Mini {
    record Call(String method, List<Object> args) {
        public String toString() { return method + args; }
    }
    static class Recorder implements InvocationHandler {
        final List<Call> calls = new ArrayList<>();
        final Map<Call, Object> answers = new HashMap<>();
        boolean verifying; int expected;

        public Object invoke(Object proxy, Method m, Object[] args) {
            Call c = new Call(m.getName(), args == null ? List.of() : Arrays.asList(args));
            if (verifying) {
                verifying = false;
                int n = Collections.frequency(calls, c);
                if (n != expected) throw new AssertionError("wanted " + expected + "x " + c + " but was " + n + "x, calls: " + calls);
                return empty(m.getReturnType());
            }
            calls.add(c);
            last = this; lastCall = c;                       // when(...) will need this
            Object a = answers.get(c);
            if (a instanceof RuntimeException e) throw e;
            return a != null ? a : empty(m.getReturnType());
        }
        static Object empty(Class<?> t) { return t == int.class ? (Object) 0 : t == boolean.class ? (Object) false : t == List.class ? List.of() : null; }
    }
    static Recorder last; static Call lastCall;

    @SuppressWarnings("unchecked") static <T> T mock(Class<T> type) {
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, new Recorder());
    }
    record Stubbing<T>(Recorder r, Call c) {
        void thenReturn(T value) { r.answers.put(c, value); }
        void thenThrow(RuntimeException e) { r.answers.put(c, e); }
    }
    static <T> Stubbing<T> when(T ignored) {                 // the argument was a call on the mock
        last.calls.remove(last.calls.size() - 1);            // teaching does not count as a call
        return new Stubbing<>(last, lastCall);
    }
    static <T> T verify(T mock, int times) {
        Recorder r = (Recorder) Proxy.getInvocationHandler(mock);
        r.verifying = true; r.expected = times;
        return mock;                                         // the next call is a check
    }
}

public class MiniMockito {
    interface Rates { int cents(String currency); String name(int id); List<String> all(); }

    public static void main(String[] args) {
        Rates rates = Mini.mock(Rates.class);
        System.out.println("untaught: " + rates.cents("USD") + " " + rates.name(1) + " " + rates.all());

        Mini.when(rates.cents("USD")).thenReturn(110);
        Mini.when(rates.cents("XXX")).thenThrow(new IllegalArgumentException("unknown currency"));
        System.out.println("taught:   " + rates.cents("USD") + ", other argument: " + rates.cents("CHF"));
        try { rates.cents("XXX"); } catch (IllegalArgumentException e) { System.out.println("thrown:   " + e.getMessage()); }

        Mini.verify(rates, 2).cents("USD");
        System.out.println("verified: cents(USD) twice");
        try { Mini.verify(rates, 1).cents("EUR"); }
        catch (AssertionError e) { System.out.println(e.getMessage()); }
    }
}
`, out: `untaught: 0 null []
taught:   110, other argument: 0
thrown:   unknown currency
verified: cents(USD) twice
wanted 1x cents[EUR] but was 0x, calls: [cents[USD], name[1], all[], cents[USD], cents[CHF], cents[XXX]]` },
  codes: [{ title: 'JAVA', name: 'OrderServiceTest.java', lib: 'Mockito 5, AssertJ', note: 'Fake for the storage, stub for the payment, mock for the mail. The four cases that matter.', src: `import java.util.*;
import org.mockito.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

record Order(int id, String email, int cents) {}
record Mail(String to, String subject) {}
interface Orders { void save(Order o, String status); Optional<String> status(int id); }
interface PaymentGateway { boolean charge(int cents); }
interface Mailer { void send(Mail m); }

class OrderService {
    private final Orders orders; private final PaymentGateway pay; private final Mailer mailer;
    OrderService(Orders orders, PaymentGateway pay, Mailer mailer) { this.orders = orders; this.pay = pay; this.mailer = mailer; }

    String place(Order o) {
        boolean paid;
        try { paid = pay.charge(o.cents()); }
        catch (IllegalStateException timeout) { orders.save(o, "UNKNOWN"); return "UNKNOWN"; }
        if (!paid) return "REFUSED";
        orders.save(o, "PAID");
        try { mailer.send(new Mail(o.email(), "Order " + o.id())); }
        catch (RuntimeException e) { /* logged in reality: the order stays valid */ }
        return "PAID";
    }
}

class InMemoryOrders implements Orders {                       // a fake: works, but simpler
    private final Map<Integer, String> map = new HashMap<>();
    public void save(Order o, String status) { map.put(o.id(), status); }
    public Optional<String> status(int id) { return Optional.ofNullable(map.get(id)); }
}

public class OrderServiceTest {
    Orders orders = new InMemoryOrders();
    PaymentGateway pay = mock(PaymentGateway.class);
    Mailer mailer = mock(Mailer.class);
    OrderService service = new OrderService(orders, pay, mailer);
    Order order = new Order(17, "ana@example.com", 4900);

    void paid() {
        when(pay.charge(4900)).thenReturn(true);
        assertThat(service.place(order)).isEqualTo("PAID");
        assertThat(orders.status(17)).contains("PAID");
        ArgumentCaptor<Mail> mail = ArgumentCaptor.forClass(Mail.class);
        verify(mailer).send(mail.capture());
        assertThat(mail.getValue()).isEqualTo(new Mail("ana@example.com", "Order 17"));
    }
    void refused() {
        when(pay.charge(anyInt())).thenReturn(false);
        assertThat(service.place(order)).isEqualTo("REFUSED");
        assertThat(orders.status(17)).isEmpty();
        verifyNoInteractions(mailer);
    }
    void timeout() {
        when(pay.charge(anyInt())).thenThrow(new IllegalStateException("timeout"));
        assertThat(service.place(order)).isEqualTo("UNKNOWN");
        verify(mailer, never()).send(any());
    }
    void mailServerDown() {
        when(pay.charge(anyInt())).thenReturn(true);
        doThrow(new IllegalStateException("smtp down")).when(mailer).send(any());
        assertThat(service.place(order)).isEqualTo("PAID");
        assertThat(orders.status(17)).contains("PAID");
    }

    public static void main(String[] args) {                   // JUnit would do this: a new instance per test
        new OrderServiceTest().paid();           System.out.println("paid            ok");
        new OrderServiceTest().refused();        System.out.println("refused         ok");
        new OrderServiceTest().timeout();        System.out.println("timeout         ok");
        new OrderServiceTest().mailServerDown(); System.out.println("mailServerDown  ok");
    }
}
`, out: `paid            ok
refused         ok
timeout         ok
mailServerDown  ok` },
  { title: 'JAVA', name: 'Traps.java', lib: 'Mockito 5', note: 'Defaults, consecutive answers, mixed matchers, spies, final and static, strict stubs.', src: `import java.util.*;
import org.mockito.*;
import org.mockito.quality.Strictness;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

interface Store { String get(String key, int version); Optional<String> find(String key); List<String> keys(); int size(); }
final class Tax { int percent() { return 19; } static String next() { return "real"; } }

public class Traps {
    static void show(String title, Runnable r) {
        try { r.run(); System.out.println(title + ": ok"); }
        catch (Throwable t) { System.out.println(title + ": " + t.getClass().getSimpleName()); }
    }

    public static void main(String[] args) {
        Store s = mock(Store.class);
        System.out.println("defaults: " + s.get("a", 1) + " " + s.find("a") + " " + s.keys() + " " + s.size());

        when(s.size()).thenReturn(1, 2);
        System.out.println("consecutive: " + s.size() + s.size() + s.size());

        when(s.get(anyString(), anyInt())).thenAnswer(inv -> inv.getArgument(0) + "@" + inv.getArgument(1));
        System.out.println("answer: " + s.get("k", 7) + ", null key: " + s.get(null, 7));

        show("matcher mixed with value", () -> verify(s).get("k", anyInt()));
        Mockito.reset(s);

        List<String> list = spy(new ArrayList<>());
        show("when on a spy", () -> when(list.get(0)).thenReturn("x"));
        show("doReturn on a spy", () -> doReturn("x").when(list).get(0));
        list.add("real");
        System.out.println("spy: get(0)=" + list.get(0) + " size=" + list.size());

        Tax tax = mock(Tax.class);
        when(tax.percent()).thenReturn(7);
        System.out.println("final class: " + tax.percent());
        try (MockedStatic<Tax> st = mockStatic(Tax.class)) {
            st.when(Tax::next).thenReturn("mocked");
            System.out.print("static: " + Tax.next());
        }
        System.out.println(", after close: " + Tax.next());

        MockitoSession strict = mockitoSession().strictness(Strictness.STRICT_STUBS).startMocking();
        Store unused = mock(Store.class);
        when(unused.size()).thenReturn(5);                     // nobody calls it
        show("unused stubbing", strict::finishMocking);
    }
}
`, out: `defaults: null Optional.empty [] 0
consecutive: 122
answer: k@7, null key: null
matcher mixed with value: InvalidUseOfMatchersException
when on a spy: IndexOutOfBoundsException
doReturn on a spy: ok
spy: get(0)=x size=1
final class: 7
static: mocked, after close: real
unused stubbing: UnnecessaryStubbingException` }],
  quiz: [['A repository with a `HashMap` for tests is a …', ['mock', 'fake', 'dummy'], 1, 'It really works, only more simply.'], ['`verify(m).send("ana", any())` leads to …', ['`InvalidUseOfMatchersException`', 'a match for “ana” only', 'a compile error'], 0, 'If one argument is a matcher, all must be: `eq("ana")`.'], ['What does an untaught method of a mock with return type `Optional` return?', ['`null`', 'An exception', '`Optional.empty()`'], 2, 'Mockito returns empty values for collections and optionals.']],
  cheat: ['Dummy, stub (answers), fake (works), spy (real + records), mock (expected calls).', 'Stub queries, `verify` commands.', 'Untaught: `null`, 0, `false`, empty collection, `Optional.empty()`.', 'Matchers: all or none; `any(X.class)` does not match `null`.', '`ArgumentCaptor` or `assertArg` for objects created inside.', 'Spy and `void`: `doReturn/doThrow(…).when(x).m()`.', 'Inline mock maker (5+): final, records, static; not private. Set `-javaagent`.', 'Strict stubs: `UnnecessaryStubbingException` = clean up.', 'Do not mock values, foreign types, the class under test.'],
}),
'tdd': lesson({
  min: 22,
  learn: ['Carry out red, green, refactor in steps of minutes', 'Choose the next test and use fake it, obvious implementation and triangulation', 'Explain what TDD does for the design, and what it does not', 'Build test data with builders and Object Mothers', 'Get legacy code under test with characterization tests', 'Discuss honestly when TDD fits and when it does not'],
  met: ['Step', 'State of the suite', 'Lines of code'],
  boxes: [['red', 'Red', 'bug', 'a failing test'], ['green', 'Green', 'check', 'simplest code'], ['refactor', 'Refactor', 'sparkle', 'better structure'], ['list', 'Test list', 'doc', 'what comes next']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TEST LIST', c: ['one tea', 'two teas', 'tea + coffee', '3 for 2', 'voucher'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Write the test first, for code that does not exist?',
      p: ['It sounds backwards: a test calls `new Cart().add("tea", 390)`, and there is no `Cart`. The file does not even compile. But exactly in this minute you decide what the thing is called, what it needs and what it returns, **from the point of view of the caller**. Whoever writes the class first decides from the point of view of the data that happen to be there.',
        'Test-driven development was described by Kent Beck around 2002. It is a **way of working**, not a testing technique: the tests are a by-product, the goal is code that always works and whose structure grows in small steps. In interviews you get two sorts of tasks from this field: the theoretical question about the three steps, and a live kata in which they watch **how** you proceed.'],
      c: ['key', 'TDD is a design technique with tests as a by-product.'], on: ['red'], note: 'assertEquals(390, new Cart().add("tea", 390).total());     // cannot find symbol: class Cart', m: ['0', 'does not compile', '0'] },
    { tag: 'THEORY', n: 'Three steps', h: 'Red, green, refactor',
      p: ['**Red**: write one small test and see it fail, for the expected reason. **Green**: make it pass with the simplest code; ugly is allowed. **Refactor**: improve the structure with all tests green, code and tests alike, without new behaviour. Then the next test. One round lasts between one and ten minutes. If you are red for longer, the step was too large: go back to green and take a smaller one.',
        'Each step has its purpose. Red proves that the test **can** fail; otherwise it may check nothing. Green separates “it works” from “it is beautiful”, two problems that one should not solve at the same time. And refactoring is not an extra for quiet days but a part of each round. If it is left out, you get well-tested bad code, and this is the most frequent form of failed TDD.'],
      c: ['key', 'Never write new behaviour while refactoring, never refactor while red.'], on: ['red', 'green', 'refactor'], f: [['red', 'green', 'good', 'simplest code'], ['green', 'refactor', 'good', 'clean up']], note: 'RED 1 test fails → GREEN all pass → REFACTOR all still pass → next test', m: ['1–10 min', 'red → green → green', 'few'] },
    { tag: 'CONCEPT', n: 'Test list', h: 'First a list, then the first test',
      p: ['Before the first test you write down in two minutes which cases there are: empty cart, one article, two of the same, different ones, three for the price of two, voucher, negative quantity. That is the **test list**. It takes the pressure off your head: everything that occurs to you on the way goes onto the list and not immediately into the code.',
        'Then you choose the next test. It should teach you something **and** be reachable with a small step. Start with the simplest case that forces the interface into existence, not with the hardest rule and not with ten cases for `null`. A useful order is described by the word ZOMBIES: zero, one, many, boundaries, interface, exceptions, simple scenarios.'],
      c: ['tip', 'New ideas go onto the list, not into the code that is being worked on.'], on: ['list'], f: [['list', 'red', 'good', 'choose one']], note: '[ ] empty = 0   [ ] one article   [ ] two articles   [ ] 3 for 2   [ ] voucher   [ ] negative quantity', m: ['2 min', '-', '0'] },
    { tag: 'CONCEPT', n: 'Ways to green', h: 'Fake it, obvious implementation, triangulation',
      p: ['Beck names three ways. **Obvious implementation**: if the solution is clear, write it down. **Fake it**: return the constant the test expects (`return 390;`) and replace it step by step by variables. **Triangulation**: only a second example forces the generalisation; with `total()` for 390 and for 780 the constant no longer works.',
        'Faking looks childish, and yet it has a purpose: it separates the question “is my test right?” from “is my algorithm right?”. In practice you change gear: for simple things obvious implementation, and as soon as an unexpected red appears, down to smaller steps. In a live interview say it aloud: “I return a constant for now, the next test will force the sum.” Otherwise it looks like ignorance.'],
      c: ['tip', 'Unexpected red means: change into a lower gear, take smaller steps.'], on: ['green'], note: 'return 390;   →   test with two articles   →   return items.stream().mapToInt(Item::cents).sum();', m: ['1 min', 'green', '1 → 3'] },
    { tag: 'CASE', n: 'Rounds 1–3', h: 'A till, from the first to the third round',
      p: ['Round 1: the test expects 390 for a tea. `Till` arises with `scan` and `total`, containing `return 390`. Round 2: tea and coffee make 890; now the sum is needed, and the prices come from a `Map<String, Integer>` in the constructor. Refactoring: the test had the prices in three places, so a helper `till()` is created.',
        'Round 3: three teas cost as much as two. The simplest idea is an `if (count == 3)` in the sum. The next test (six teas) refutes that and leads to `count / 3 * 2 + count % 3`. So the rule grows from examples. Note what does **not** exist so far: an interface `DiscountStrategy`, a factory, a database. No test has asked for them.'],
      c: ['key', 'Each line of code exists because a test demanded it. That is YAGNI with proof.'], on: ['red', 'green', 'refactor'], o: { mem: { c: ['✓ one tea', '✓ tea + coffee', '✓ 3 for 2', '✓ 6 teas', 'voucher'], hl: [2, 3] } }, note: 'pay = count / 3 * 2 + count % 3      // 3 → 2, 4 → 3, 6 → 4', m: ['3 rounds', 'green', '15'] },
    { tag: 'CASE', n: 'Rounds 4–5', h: 'The refactoring that makes the next feature simple',
      p: ['Now marketing wants a second rule: two coffees for 800. In the present code this means another `if`. Beck’s advice: *make the change easy, then make the easy change*. So first, **with green tests and no new behaviour**, the rule “3 for 2” becomes an object: `Offer(item, quantity, price)`. All tests still pass. Only then comes the red test for the coffee, and it needs one line of data.',
        'Here you see what the tests are good for. Without them you would hardly touch working pricing code before a release. With them you change the structure in five minutes and know within a second whether something is broken. The design was not planned on the first day, but it did not arise by itself either: the refactoring step is where you **think** about it.'],
      c: ['key', 'First refactor so that the new thing fits in easily, then add it. Two separate steps.'], on: ['refactor', 'red', 'green'], f: [['refactor', 'red', 'good', 'now easy']], note: 'record Offer(String item, int quantity, int cents) {}     new Offer("coffee", 2, 800)', m: ['5 min', 'green → red → green', '25'] },
    { tag: 'THEORY', n: 'Design', h: 'What TDD does for the design, and what not',
      p: ['Whoever writes the test first feels bad design at once: if the preparation is long, the class has too many dependencies; if you cannot check the result, there is no return value or seam; if a test needs the time, a parameter is missing. So the test is the **first user** of the interface, and the complaint comes before the code exists. The results are usually small classes, passed-in neighbours and few `static`s.',
        'But TDD does not replace knowledge. It finds no good algorithm (a well-known attempt to develop a Sudoku solver by TDD alone failed), no architecture, no security holes and no races. Studies at Microsoft and IBM (Nagappan et al., 2008) report 40 to 90 % fewer defects with 15 to 35 % more initial development time; other studies see less difference. An honest answer mentions both.'],
      c: ['warn', 'TDD gives feedback on the design. It does not give you the idea.'], on: ['red', 'refactor'], note: 'long arrange block = too many dependencies      cannot assert = missing seam', m: ['+15–35 % time', '-', '-'] },
    { tag: 'CONCEPT', n: 'Two schools', h: 'Inside-out or outside-in',
      p: ['**Inside-out** (classic, Detroit, Beck): begin with the core, the pricing rules, and work outwards; mocks are rarely needed. The risk is building parts that nobody needs in this form. **Outside-in** (London, Freeman and Pryce): begin with an acceptance test at the edge, discover the neighbours that are needed, and replace them by mocks until it is their turn. The risk is tests glued to the structure.',
        'With outside-in there are two loops: an outer acceptance test stays red for hours or days, and inside it the short red-green-refactor rounds run. When the outer one turns green, the feature is finished. **BDD** takes up this idea and writes the outer tests in the language of the business. You do not have to be a disciple of one school; for rules the first suits, for processes between systems the second.'],
      c: ['tip', 'Rules: from the inside out. Processes between systems: from the outside in, with one acceptance test as a frame.'], on: ['list', 'red'], note: 'outer loop: acceptance test (red for a day)   ⟳ inner loop: unit tests (red for minutes)', m: ['-', '-', '-'] },
    { tag: 'SOLUTION', n: 'Builder', h: 'Test data builder: name only what matters',
      p: ['`new Customer(17, "Ana", "Berlin", "10115", true, null, 0, LocalDate.of(1990, 1, 1))`: which of the eight values is important for this test? And when a ninth is added, eighty tests do not compile. A **test data builder** has sensible default values for everything, and the test overrides only what matters: `aCustomer().vip().livingIn("Bern").build()`.',
        'The building plan: a class with fields and defaults, methods that set one thing and return `this`, and `build()`. Builders can be nested: `anOrder().by(aCustomer().vip()).with(3, "tea")`. A mutable builder that is shared by several tests is a trap; methods that return a **new** builder avoid that. With records you can write a `with…` method for each field. Libraries such as Instancio fill objects at random, which is useful for “all other fields do not matter”.'],
      c: ['key', 'The test mentions exactly the values on which the result depends. Everything else is a default.'], on: ['red', 'refactor'], note: 'Order o = anOrder().by(aCustomer().vip()).with(3, "tea").build();   // the reader sees: VIP and 3 teas matter', m: ['-', '-', '1 line per test'] },
    { tag: 'SOLUTION', n: 'Object Mother', h: 'Object Mother: named examples',
      p: ['An **Object Mother** is a class with factory methods for well-known cases: `Customers.ana()`, `Orders.paidOrder()`, `Orders.expiredVoucher()`. The whole team knows these figures, and tests read like stories. The weakness: each new variation needs another method, and soon there is `paidOrderWithVoucherAndTwoItemsAbroad()`.',
        'Therefore one combines them: the mother returns a **builder** in a known state: `Orders.paid().with(5, "tea").build()`. A second danger is the magic value: the test expects 4900 because `paidOrder()` happens to contain it. If somebody changes the mother, twenty tests break. Rule: every value that is checked must be visible in the test itself.'],
      table: [['', 'Object Mother', 'Test data builder'], ['Call', '`Orders.paid()`', '`anOrder().paid().build()`'], ['Good for', 'a few well-known figures', 'many variations'], ['Weakness', 'explosion of methods', 'a class to be written'], ['Together', 'mother returns a prepared builder', '']],
      c: ['warn', 'A value that you assert must be visible in the test, not hidden in the mother.'], on: ['red'], note: 'static OrderBuilder paid() { return anOrder().status(PAID).paidAt(NOON); }', m: ['-', '-', '-'] },
    { tag: 'SOLUTION', n: 'Legacy', h: 'Old code: characterization tests first',
      p: ['Code without tests cannot be developed test-first, since it already exists. Michael Feathers’ approach: write a **characterization test**. Call the method, let the test fail with any expected value, and copy the actual result into the test. It does not say what is right, but **what is**. For large outputs there is the *golden master* or approval test: the complete text is stored in a file and compared.',
        'With such a net you make careful changes (extract a method, pass in a dependency), and then real TDD begins for the new behaviour. If a characterization test records an evident bug, do not repair it in passing: somebody may rely on it. Note it, clarify it, and change it as a separate step with a test that turns red first.'],
      c: ['key', 'A characterization test records what the code does today, including its errors.'], on: ['green', 'refactor'], note: 'assertEquals("?", legacy.format(order));   → but was: "17;ANA;49,00"   → copy it into the test', m: ['-', 'green by definition', '-'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When test-first does not fit',
      p: ['TDD needs an idea of what the result should be. For **exploring** (does this library do what I need? what does the data look like?) you write a *spike*: throw-away code without tests, with a time limit. Afterwards you delete it and build it properly. For user interfaces, layouts, one-off scripts and code that only calls others, the benefit is small; an integration test afterwards does more.',
        'Common misunderstandings: TDD does not mean writing **all** tests first; it is one at a time. It does not mean 100 % coverage, though much coverage arises. And it does not replace tests at other levels, because the bug between two parts remains invisible. “We have no time” is usually wrong for rules with many cases, since otherwise you test the same cases by hand, again and again.'],
      c: ['tip', 'Spike: learn without tests, throw away, then build test-first.'], bad: ['red'], note: 'git switch -c spike/pdf   → 2 hours → notes → git branch -D spike/pdf', m: ['-', '-', '-'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The live kata and typical questions',
      p: ['In a pair-programming interview (Bowling, FizzBuzz, String Calculator, Roman Numerals) the result is half of the mark. The other half: do you ask about unclear rules, do you write a list, are the steps small, do you run the tests after each step, do you tidy up when green? Think aloud. If you are stuck, go back to the last green state; that is a strength and not a defeat.',
        'For the theory have a personal example ready: a case in which writing the test first changed the interface. And one in which you did not work that way, with the reason.'],
      table: [['Question', 'Short answer'], ['Why look at red?', 'proves that the test can fail'], ['TDD or tests afterwards?', 'feedback on the design before the code; afterwards you test what you built'], ['Does TDD mean 100 % coverage?', 'no goal, but a frequent consequence'], ['What if the test is hard to write?', 'a design signal: too many dependencies'], ['Builder or Mother?', 'variations or well-known figures; can be combined'], ['Bug report arrives?', 'first a red test that shows it, then the repair']],
      c: ['tip', 'In the kata: list, small steps, run after each, refactor when green, and speak.'], on: ['red', 'green', 'refactor', 'list'], note: 'git commit after each green      → you can always go back', m: ['minutes', 'always near green', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first code tab contains the till in its final state with its list of tests, as it arose from the five rounds; the version after round 3 stands next to it, so that you can see what the refactoring changed. The second tab shows builder and Object Mother, also the shared mutable builder as a trap.',
        'Work through the String Calculator in the exercises in real TDD: hide the hidden tests from yourself and write your own list first. The next lesson asks how good a finished suite really is.'],
      table: [['Rule', 'Reason'], ['One test at a time', 'small steps, quick feedback'], ['See it red', 'the test can fail'], ['Simplest code to green', 'separates working from beautiful'], ['Refactor in every round', 'otherwise tested chaos'], ['Bug → red test first', 'it never returns'], ['Defaults in builders', 'the test shows what matters']],
      c: ['key', 'Red, green, refactor; one step at a time; the design is thought about when green.'], on: ['red', 'green', 'refactor', 'list'], note: 'list → red → green → refactor → list', m: ['1–10 min', 'green', 'only demanded ones'] },
  ],
  code: { title: 'JAVA', name: 'Till.java', note: 'The till after round 3 and after the refactoring of round 4, with the same list of tests for both.', src: `import java.util.*;
import java.util.function.*;

interface Till {
    void scan(String item);
    int total();
}

/** After round 3: the rule "3 teas for the price of 2" sits in the loop. */
class TillRound3 implements Till {
    private final Map<String, Integer> prices;
    private final Map<String, Integer> counts = new TreeMap<>();
    TillRound3(Map<String, Integer> prices) { this.prices = prices; }

    public void scan(String item) { counts.merge(item, 1, Integer::sum); }
    public int total() {
        int sum = 0;
        for (var e : counts.entrySet()) {
            int n = e.getValue();
            int pay = e.getKey().equals("tea") ? n / 3 * 2 + n % 3 : n;
            sum += pay * prices.get(e.getKey());
        }
        return sum;
    }
}

/** After round 5: the rule became data. The second offer needed one more line in the shop, none here. */
class TillRound5 implements Till {
    record Offer(String item, int quantity, int cents) {}

    private final Map<String, Integer> prices;
    private final Map<String, Offer> offers = new HashMap<>();
    private final Map<String, Integer> counts = new TreeMap<>();

    TillRound5(Map<String, Integer> prices, List<Offer> offers) {
        this.prices = Map.copyOf(prices);
        for (Offer o : offers) this.offers.put(o.item(), o);
    }
    public void scan(String item) {
        if (!prices.containsKey(item)) throw new IllegalArgumentException("unknown item " + item);
        counts.merge(item, 1, Integer::sum);
    }
    public int total() { return counts.entrySet().stream().mapToInt(e -> price(e.getKey(), e.getValue())).sum(); }

    private int price(String item, int n) {
        Offer o = offers.get(item);
        if (o == null) return n * prices.get(item);
        return n / o.quantity() * o.cents() + n % o.quantity() * prices.get(item);
    }
}

public class TillDemo {
    static final Map<String, Integer> PRICES = Map.of("tea", 390, "coffee", 500);

    static void test(String name, Supplier<Till> till, String scans, int expected) {
        Till t = till.get();                                           // a fresh till for each test
        for (String s : scans.split(" ")) if (!s.isEmpty()) t.scan(s);
        int actual = t.total();
        System.out.println((actual == expected ? "green  " : "RED    ") + name + (actual == expected ? "" : ": expected " + expected + " but was " + actual));
    }
    static void suite(Supplier<Till> till) {
        test("empty", till, "", 0);
        test("one tea", till, "tea", 390);
        test("tea and coffee", till, "tea coffee", 890);
        test("3 teas for 2", till, "tea tea tea", 780);
        test("6 teas for 4", till, "tea tea tea tea tea tea", 1560);
        test("order does not matter", till, "tea coffee tea tea", 1280);
        test("2 coffees for 800", till, "coffee coffee", 800);
    }

    public static void main(String[] args) {
        System.out.println("--- round 3, plus the new test (red first!)");
        suite(() -> new TillRound3(PRICES));
        System.out.println("--- round 5");
        suite(() -> new TillRound5(PRICES, List.of(new TillRound5.Offer("tea", 3, 780), new TillRound5.Offer("coffee", 2, 800))));
    }
}
`, out: `--- round 3, plus the new test (red first!)
green  empty
green  one tea
green  tea and coffee
green  3 teas for 2
green  6 teas for 4
green  order does not matter
RED    2 coffees for 800: expected 800 but was 1000
--- round 5
green  empty
green  one tea
green  tea and coffee
green  3 teas for 2
green  6 teas for 4
green  order does not matter
green  2 coffees for 800`, noviz: true },
  codes: [{ title: 'JAVA', name: 'TestData.java', note: 'Test data builder and Object Mother. The immutable builder can be shared, the mutable one cannot.', src: `import java.util.*;

record Customer(int id, String name, String city, boolean vip) {}
record Line(String item, int quantity, int cents) {}
record Order(int id, Customer customer, List<Line> lines, String status) {
    int total() {
        int sum = lines.stream().mapToInt(l -> l.quantity() * l.cents()).sum();
        return customer.vip() ? sum * 90 / 100 : sum;
    }
}

/** Every method returns a NEW builder, so a prepared one can be reused safely. */
record OrderBuilder(int id, Customer customer, List<Line> lines, String status) {
    static OrderBuilder anOrder() { return new OrderBuilder(1, new Customer(1, "Ana", "Berlin", false), List.of(), "OPEN"); }

    OrderBuilder byVip()            { return new OrderBuilder(id, new Customer(customer.id(), customer.name(), customer.city(), true), lines, status); }
    OrderBuilder status(String s)   { return new OrderBuilder(id, customer, lines, s); }
    OrderBuilder with(int n, String item, int cents) {
        List<Line> more = new ArrayList<>(lines);
        more.add(new Line(item, n, cents));
        return new OrderBuilder(id, customer, List.copyOf(more), status);
    }
    Order build() { return new Order(id, customer, lines, status); }
}

/** Object Mother: well-known figures, returned as builders so that a test can vary them. */
class Orders {
    static OrderBuilder paid() { return OrderBuilder.anOrder().status("PAID").with(1, "tea", 390); }
}

class MutableBuilder {
    final List<String> items = new ArrayList<>();
    MutableBuilder with(String item) { items.add(item); return this; }
    int build() { return items.size(); }
}

public class TestData {
    public static void main(String[] args) {
        Order plain = OrderBuilder.anOrder().with(2, "tea", 500).build();
        Order vip = OrderBuilder.anOrder().byVip().with(2, "tea", 500).build();
        System.out.println("normal " + plain.total() + ", vip " + vip.total());

        OrderBuilder base = Orders.paid();
        Order one = base.with(1, "coffee", 500).build();
        Order two = base.with(1, "cake", 300).build();
        System.out.println("immutable builder: " + one.lines().size() + " and " + two.lines().size() + " lines, " + two.status());

        MutableBuilder shared = new MutableBuilder().with("tea");
        int first = shared.with("coffee").build(), second = shared.with("cake").build();
        System.out.println("mutable builder:   " + first + " and " + second + " lines (the second test sees the coffee)");
    }
}
`, out: `normal 1000, vip 900
immutable builder: 2 and 2 lines, PAID
mutable builder:   2 and 3 lines (the second test sees the coffee)` }],
  quiz: [['Why do you watch a new test fail first?', ['To save time', 'To prove that it can fail, for the expected reason', 'Because JUnit demands it'], 1, 'A test that was never red may check nothing.'], ['What belongs to the refactoring step?', ['Better structure with green tests, no new behaviour', 'New features', 'Deleting tests'], 0, 'New behaviour starts with a red test.'], ['What does a characterization test record?', ['What the code should do', 'How fast the code is', 'What the code does today'], 2, 'Including its errors, as a net for changes.']],
  cheat: ['Red (see it fail) → green (simplest code) → refactor (no new behaviour).', 'Test list first; ideas go onto the list.', 'Fake it, obvious implementation, triangulation.', '“Make the change easy, then make the easy change.”', 'Hard-to-write test = design signal.', 'Inside-out for rules, outside-in with an acceptance test for processes.', 'Builder: defaults plus what matters. Mother: named figures. Together: the mother returns a builder.', 'Legacy: characterization test, seam, then TDD.', 'Spike: learn, throw away, build properly.'],
}),
'coverage-mutation': lesson({
  min: 23,
  learn: ['Say what line, branch and path coverage measure, and what they do not', 'Read a JaCoCo report and set a sensible threshold', 'Explain mutation testing with PIT and interpret surviving mutants', 'Find properties for property-based tests with jqwik', 'Guard the architecture by tests with ArchUnit', 'Argue in an interview why 100 % coverage is not the goal'],
  met: ['Question answered', 'Cost', 'Can be fooled by'],
  boxes: [['cov', 'Coverage', 'eye', 'was it executed?'], ['mut', 'Mutation', 'bug', 'would an error be noticed?'], ['prop', 'Property', 'sparkle', 'does it hold for all inputs?'], ['arch', 'Architecture', 'layers', 'who may use whom?']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'if (age >= 18 && member) price = price / 2;', c: ['line ✓', 'branch 1 of 4', 'mutants alive: 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '100 % coverage, and not a single check',
      p: ['A team must reach 80 % coverage. Shortly before the deadline somebody writes a test that calls every public method with some values, and no assertions. The report shows 93 %. The tool is right: 93 % of the lines were **executed**. It never claimed that anybody looked at the results. If you now replace a `+` by a `-` in the invoice, everything stays green.',
        'So how good is a test suite? This lesson has four tools with four different questions. Coverage: *what was not executed at all?* Mutation testing: *would an error be noticed?* Property-based testing: *does the rule hold for inputs that did not occur to me?* Architecture tests: *does the code still keep to our structure?*'],
      c: ['key', 'Coverage proves what is untested. It never proves what is tested.'], on: ['cov'], bad: ['mut'], note: '@Test void all() { service.a(); service.b(null); service.c(5); }      // 93 %, worthless', m: ['executed?', 'nearly nothing', 'tests without assertions'] },
    { tag: 'THEORY', n: 'Kinds', h: 'Line, branch, condition, path',
      p: ['Take `if (age >= 18 && member) price = price / 2;` on one line. One test with an adult member gives 100 % **line coverage**. **Branch coverage** counts both outcomes of each decision; in the bytecode `a && b` consists of two jumps, so there are four branches, and JaCoCo says “2 of 4 missed”. **Path coverage** would demand every combination of all decisions: with ten independent `if`s 1024 paths, so nobody demands it.',
        'In aviation (DO-178C, level A) *MC/DC* is required: each single condition must be shown to change the result on its own. For normal projects **branch coverage** is the more useful figure. JaCoCo also shows *instructions* (independent of formatting) and *complexity*, which is the number of independent paths: `branches − decisions + 1` per method.'],
      table: [['Kind', 'Question', 'For the example with one test'], ['Line', 'line touched?', '100 %'], ['Branch', 'each outcome of each jump?', '2 of 4'], ['Condition (MC/DC)', 'each condition decisive once?', 'needs 3 tests'], ['Path', 'each route through the method?', '1 of 3']],
      c: ['key', 'Look at branches, not lines. A one-line `if` without `else` looks completely covered after one test.'], on: ['cov'], note: 'if (a && b) …   →   branches: a false · a true · b false · b true', m: ['which outcomes?', 'nearly nothing', 'missing assertions'] },
    { tag: 'CONCEPT', n: 'JaCoCo', h: 'How JaCoCo measures',
      p: ['JaCoCo runs as a **Java agent**. When a class is loaded, it inserts *probes* into the bytecode: a `boolean[]` per class, and at selected points `probes[i] = true`. At the end the data are written to `jacoco.exec`; the report combines them with class files and sources. The costs are small, about ten per cent run time.',
        'In Maven two goals are enough: `prepare-agent` puts the agent into `argLine`, `report` writes HTML and XML (for SonarQube). `check` with a rule lets the build fail. Traps: whoever sets `<argLine>` in Surefire overwrites the agent, so write `@{argLine} -Xmx1g`. Code compiled by Lombok is excluded by `lombok.addLombokGeneratedAnnotation = true`. Exceptions leave the probe behind them unset, so a line that throws may look red.'],
      c: ['warn', 'An own `<argLine>` without `@{argLine}` removes the JaCoCo agent: 0 % coverage without any error message.'], on: ['cov'], note: 'green: all branches     yellow: some branches     red: not executed', m: ['executed?', '~10 % time', 'missing assertions'] },
    { tag: 'TRADE-OFF', n: 'A target?', h: 'Which percentage should one demand?',
      p: ['*When a measure becomes a target, it ceases to be a good measure* (Goodhart’s law). If 80 % is demanded, tests for getters arise, because they are the cheapest. The remaining 20 % then contain precisely the difficult part: error handling, concurrency, the old tax module. A high number with a hole in the most important place is worse than a low number that everybody understands.',
        'Three uses that work. **Look at the red parts** of the code you have just written: did you forget the error case? Demand coverage for **new code** (in SonarQube “new code”, often 80 %) instead of for the old total. And a **ratchet**: the value must not fall. Exclude generated code and configuration, so that the figure says something. 60 % in one module can be good and 95 % in the pricing module too little.'],
      c: ['tip', 'Use coverage as a searchlight for gaps, not as a school mark.'], on: ['cov'], note: 'rule: branch coverage of NEW code ≥ 80 %, total must not fall, pricing module ≥ 95 % + mutation', m: ['what is missing?', '-', 'people who optimise it'] },
    { tag: 'THEORY', n: 'Mutation', h: 'Mutation testing: building in errors on purpose',
      p: ['The idea tests the tests: change the code in one place, a **mutant**, and run the suite. If a test becomes red, the mutant is **killed**. If everything remains green, it **survives**: here an error would not have been noticed. The *mutation score* is the share of killed mutants. The test without assertions from the first step gets nearly 0 %.',
        'For Java the tool is **PIT** (pitest). It mutates the bytecode, so nothing is recompiled; typical mutators: `>=` becomes `>` (*conditionals boundary*), `==` becomes `!=` (*negate conditionals*), `+` becomes `-` (*math*), a return value becomes 0, `null` or empty, a `void` call is removed. For each mutant only those tests run that cover the line, and the fastest first. That makes it bearable: minutes instead of days.'],
      c: ['key', 'Killed: a test noticed the change. Survived: nobody would notice this error.'], on: ['mut'], f: [['mut', 'cov', 'good', 'uses coverage to choose tests']], o: { mem: { c: ['>= → >   survived', '&& → ||  killed', '/ 2 → * 2  killed'], hl: [0] } }, note: 'mvn org.pitest:pitest-maven:mutationCoverage      // pitest-junit5-plugin on the plugin class path', m: ['error noticed?', 'minutes', 'equivalent mutants'] },
    { tag: 'CASE', n: 'Survivors', h: 'Reading the report: what does a survivor say?',
      p: ['*Survived: changed conditional boundary* in `total >= 5000`: the test with exactly 5000 is missing. *Survived: removed call to mailer.send*: nobody checks that the mail is sent. *Survived: replaced return value with 0*: the result is not checked. *No coverage*: nobody runs the line. Each survivor is a concrete suggestion for a test; that is what makes the report so much more useful than a percentage.',
        '**Equivalent mutants** cannot be killed, because the behaviour is the same: `i < n` and `i != n` in a counting loop. *Timed out* counts as killed: the mutant produced an endless loop. So 100 % is not reachable and no goal. Use PIT where the logic is, not on DTOs and controllers, and in the pipeline only for changed code (incremental analysis, `scmMutationCoverage`).'],
      c: ['tip', 'Read survivors, do not count them. Each one says exactly which test is missing.'], on: ['mut'], note: 'Pricing.java:14  changed conditional boundary → SURVIVED      ⇒ add the test for exactly 5000', m: ['which test is missing?', 'minutes', 'equivalent mutants'] },
    { tag: 'THEORY', n: 'Properties', h: 'Property-based tests: rules instead of examples',
      p: ['An example test says: `sort([3, 1, 2])` gives `[1, 2, 3]`. A **property** says: for **every** list the result is sorted, has the same length and contains the same elements. The library generates a thousand lists (including the empty one, one with duplicates and `Integer.MIN_VALUE`) and looks for a counterexample. The idea comes from Haskell (QuickCheck, 1999); for Java there is **jqwik**, an engine on the JUnit Platform.',
        'When it finds one, **shrinking** begins: the library looks for a smaller input that fails as well. Instead of a list with 87 numbers it reports `[0, -1]`. It also reports the *seed*, with which the run can be repeated exactly. So a random test stays reproducible, and the counterexample goes into the suite as an ordinary example test.'],
      c: ['key', 'Generate, check the property, shrink the counterexample, report the seed.'], on: ['prop'], note: '@Property boolean twiceReversed(@ForAll List<Integer> l) { return reverse(reverse(l)).equals(l); }', m: ['holds for all?', '1000 calls', 'too weak properties'] },
    { tag: 'CONCEPT', n: 'Finding them', h: 'Six patterns for finding properties',
      p: ['The hard part is finding a statement without programming the solution a second time. **Round trip**: `parse(format(x)) == x`. **Invariant**: the sum of all accounts stays the same after a transfer. **Idempotence**: `normalise(normalise(s)) == normalise(s)`. **Oracle**: the quick algorithm gives the same as the simple, slow one. **Commutativity**: the order of two filters is irrelevant. **Robustness**: no input leads to anything but a result or an `IllegalArgumentException`.',
        'Example discount: “the price is never negative”, “more goods never cost less”. The second sentence often fails with quantity discounts: 100 pieces cost less than 99. That is no error in the test, but a question for the business side, found by a machine. So properties complement examples: the example explains the rule, the property finds the case that nobody thought of.'],
      c: ['tip', 'Round trip and oracle are the two patterns you can use almost at once.'], on: ['prop'], o: { mem: { c: ['decode(encode(x)) = x', 'sum stays the same', 'f(f(x)) = f(x)', 'fast = slow'], hl: [0, 3] } }, note: 'price(99) = 9900   price(100) = 9000    → “more never costs less” is refuted', m: ['holds for all?', '1000 calls', 'solution copied into the test'] },
    { tag: 'CONCEPT', n: 'jqwik', h: 'jqwik: generators, limits, preconditions',
      p: ['`@Property` methods get parameters with `@ForAll`; constraints are `@IntRange(min = 0)`, `@Size(max = 5)`, `@AlphaChars`, `@NotEmpty`. Own types come from an `Arbitrary<T>`, provided by a method with `@Provide`: `Combinators.combine(names, ages).as(Person::new)`. `Assume.that(b != 0)` discards unsuitable inputs; if too many are discarded, the run ends as “exhausted”, so it is better to generate suitable ones.',
        'jqwik mixes in **edge cases** (0, 1, −1, MIN, MAX, empty) with preference and combines them. By default a property runs 1000 times (`tries`), and a failed seed is stored in `.jqwik-database` and tried again first. `Statistics.collect(…)` shows what was generated, so that you notice if 95 % of the lists are empty. Properties belong to pure functions; with a database every try costs too much.'],
      c: ['warn', 'Too many discarded inputs by `Assume.that` make a property worthless. Generate only valid ones.'], on: ['prop'], note: '@Provide Arbitrary<String> iban() { return Arbitraries.strings().numeric().ofLength(20).map(n -> "DE" + n); }', m: ['holds for all?', '1000 calls', 'poor generators'] },
    { tag: 'SOLUTION', n: 'ArchUnit', h: 'ArchUnit: the architecture as a test',
      p: ['Diagrams grow old; a test does not. **ArchUnit** reads the compiled classes and checks rules: `noClasses().that().resideInAPackage("..domain..").should().dependOnClassesThat().resideInAPackage("..web..")`. It runs as an ordinary JUnit test, in a second or two. Ready-made rules exist for layers (`layeredArchitecture()`), onion architecture, and cycles between packages (`slices()…beFreeOfCycles()`).',
        'It can also check conventions: `@Transactional` only in services, no `java.util.Date`, no field injection, no `System.out`. For old projects there is **freezing**: `FreezingArchRule.freeze(rule)` stores today’s violations and complains only about new ones, a ratchet again. A rule needs a reason (`because("…")`), so that the person whose build breaks understands it. Spring Modulith builds on ArchUnit.'],
      c: ['key', 'What is important in the architecture should be able to break the build.'], on: ['arch'], note: 'classes().that().haveSimpleNameEndingWith("Controller").should().resideInAPackage("..web..").because("…")', m: ['who uses whom?', 'seconds', 'reflection, configuration'] },
    { tag: 'TRADE-OFF', n: 'Where each fits', h: 'Which tool where?',
      p: ['Coverage runs with every build and costs almost nothing. Mutation tests belong to the modules with rules and run at night or for the changed lines of a pull request. Properties fit parsers, formatters, calculations, data structures and state machines. Architecture tests are written once per project and grow by one rule for each discussion that has been held twice.',
        'Static analysis is a neighbour: SonarQube, SpotBugs and Error Prone find errors without running. And **fuzzing** (Jazzer) is related to properties: it feeds bytes and uses coverage to find new paths; it is good for security-relevant parsers. None of the tools replaces thinking about cases; they show where thinking was incomplete.'],
      table: [['Tool', 'Question', 'When it runs', 'Best target'], ['JaCoCo', 'not executed?', 'every build', 'everything'], ['PIT', 'error unnoticed?', 'nightly, pull request', 'business rules'], ['jqwik', 'counterexample?', 'every build', 'pure functions'], ['ArchUnit', 'forbidden dependency?', 'every build', 'package structure']],
      c: ['tip', 'Start with PIT on one class with rules. One surviving mutant convinces a team more than ten talks.'], on: ['cov', 'mut', 'prop', 'arch'], note: 'JaCoCo → where is nothing?   PIT → where is it weak?   jqwik → what did I forget?   ArchUnit → does it stay so?', m: ['four questions', '-', '-'] },
    { tag: 'PROBLEM', n: 'Fooling yourself', h: 'How one fools oneself with numbers',
      p: ['Four patterns. **Integration tests inflate coverage**: one HTTP test runs through 40 % of the code and checks a status code. **Exclusions grow**: whatever is red goes into `<excludes>`. **Copied solution**: the test calculates the expected value with the same formula as the code, so both are wrong together. **Snapshot tests**: a changed output is accepted with one click, nobody reads the difference.',
        'The countermeasure is always the same question: *which error would this test find?* You can answer it by hand without any tool: delete a line, turn a comparison round, and see whether something turns red. Do that for five minutes in the most important class of your project. The result is a good topic for the next team meeting.'],
      c: ['warn', 'An expected value that is calculated with the formula of the code proves nothing. Write the number down.'], bad: ['cov'], note: 'assertEquals(net * 19 / 100, tax(net));    // same formula, same error      → assertEquals(19, tax(100));', m: ['-', '-', 'yourself'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['“What coverage do you aim for?” is a trap for those who answer with a number. Better: branch coverage of new code around 80 % as a warning light, the value of the total must not fall, for business rules I look at mutants. And: I am more interested in **what** is uncovered than in how much.',
        'If the interviewer digs deeper: how does JaCoCo count (probes in the bytecode), what is an equivalent mutant, what is shrinking. A story helps: a surviving mutant that revealed a missing boundary value, or a property that refuted a rule of the business side.'],
      table: [['Question', 'Short answer'], ['Does 100 % coverage mean no bugs?', 'no, only executed, nothing about checks or missing code'], ['Line or branch coverage?', 'branch; sees the missing `else`'], ['What is a mutant?', 'a small deliberate change; survives if no test fails'], ['Why is PIT slow?', 'suite runs once per mutant; only covering tests, incremental'], ['Property or example?', 'example explains, property searches; both'], ['How do you protect the architecture?', 'ArchUnit rule in the build, freezing for old violations']],
      c: ['tip', 'Missing code is invisible to coverage: a forgotten check has no line that could be red.'], on: ['cov', 'mut'], note: 'requirement not implemented → no line → 100 % coverage', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first program builds mutation testing by hand: three suites with the same 100 % line coverage against six mutants. After that a miniature of property-based testing with shrinking finds a counterexample to “more never costs less”. The other tabs run the real tools: JaCoCo’s core, jqwik and ArchUnit.',
        'What remains is the last group of problems, which none of these tools solves: tests that depend on time, chance, files and threads, and that sometimes fail. That is the next lesson.'],
      table: [['Rule', 'Reason'], ['Coverage: look for red parts', 'it shows only what is missing'], ['Branches instead of lines', 'the missing `else` becomes visible'], ['Mutation for rules', 'tests the tests'], ['Properties for pure functions', 'finds forgotten inputs'], ['Counterexample → example test', 'stays reproducible'], ['Architecture rules in the build', 'diagrams grow old']],
      c: ['key', 'Executed, noticed, holds for all, stays in structure: four questions, four tools.'], on: ['cov', 'mut', 'prop', 'arch'], note: 'JaCoCo · PIT · jqwik · ArchUnit', m: ['four', 'small to medium', 'each by something else'] },
  ],
  code: { title: 'JAVA', name: 'Mutants.java', note: 'Mutation testing by hand: three suites with the same line coverage and very different scores. Then a miniature property test with shrinking.', src: `import java.util.*;
import java.util.function.*;

public class Mutants {
    interface Price { int of(int age, boolean member, int cents); }

    /** The real rule: adults who are members pay half. All on one line: one call = 100 % line coverage. */
    static int price(int age, boolean member, int cents) { return age >= 18 && member ? cents / 2 : cents; }

    static final Map<String, Price> MUTANTS = new LinkedHashMap<>();
    static {
        MUTANTS.put("boundary  >= → >", (a, m, c) -> a > 18 && m ? c / 2 : c);
        MUTANTS.put("negated   >= → <", (a, m, c) -> a < 18 && m ? c / 2 : c);
        MUTANTS.put("logic     && → ||", (a, m, c) -> a >= 18 || m ? c / 2 : c);
        MUTANTS.put("math      /  → *", (a, m, c) -> a >= 18 && m ? c * 2 : c);
        MUTANTS.put("return    → 0", (a, m, c) -> 0);
        MUTANTS.put("condition → true", (a, m, c) -> m ? c / 2 : c);
    }

    static void score(String suite, Predicate<Price> tests) {
        if (!tests.test(Mutants::price)) throw new AssertionError("the original must be green");
        List<String> alive = new ArrayList<>();
        MUTANTS.forEach((name, mutant) -> { if (tests.test(mutant)) alive.add(name.replaceAll(" +", " ")); });
        System.out.println(suite + ": killed " + (MUTANTS.size() - alive.size()) + "/" + MUTANTS.size() + ", alive " + alive);
    }

    /** Property test: search for a counterexample, then make it smaller. */
    static void property(String name, IntPredicate holds, Random random) {
        for (int i = 0; i < 1000; i++) {
            int n = random.nextInt(200);
            if (holds.test(n)) continue;
            int smallest = n;
            for (boolean smaller = true; smaller; ) {                  // shrinking: try half, then one less
                smaller = false;
                for (int candidate : new int[]{smallest / 2, smallest - 1})
                    if (candidate >= 0 && !holds.test(candidate)) { smallest = candidate; smaller = true; break; }
            }
            System.out.println(name + ": refuted, smallest counterexample " + smallest);
            return;
        }
        System.out.println(name + ": holds for 1000 inputs");
    }
    static int bulk(int pieces) { return pieces >= 100 ? pieces * 90 : pieces * 100; }

    public static void main(String[] args) {
        score("no assertions  ", p -> { p.of(30, true, 1000); return true; });
        score("one example    ", p -> p.of(30, true, 1000) == 500);
        score("with boundaries", p -> p.of(18, true, 1000) == 500 && p.of(17, true, 1000) == 1000 && p.of(18, false, 1000) == 1000);

        Random random = new Random(42);
        property("price is never negative ", n -> bulk(n) >= 0, random);
        property("one more never costs less", n -> bulk(n + 1) >= bulk(n), random);
    }
}
`, out: `no assertions  : killed 0/6, alive [boundary >= → >, negated >= → <, logic && → ||, math / → *, return → 0, condition → true]
one example    : killed 3/6, alive [boundary >= → >, logic && → ||, condition → true]
with boundaries: killed 6/6, alive []
price is never negative : holds for 1000 inputs
one more never costs less: refuted, smallest counterexample 99`, noviz: true },
  codes: [{ title: 'JAVA', name: 'Coverage.java', lib: 'JaCoCo 0.8', note: 'The core of JaCoCo without the agent: insert probes, run, analyse. The same class with one and with three calls.', src: `import java.io.InputStream;
import java.util.*;
import org.jacoco.core.analysis.*;
import org.jacoco.core.data.*;
import org.jacoco.core.instr.Instrumenter;
import org.jacoco.core.runtime.*;

public class Coverage {
    public interface Price { int of(int age, boolean member, int cents); }

    public static class HalfPrice implements Price {
        public int of(int age, boolean member, int cents) {
            if (cents < 0) throw new IllegalArgumentException();
            return age >= 18 && member ? cents / 2 : cents;
        }
    }

    static class Memory extends ClassLoader {
        private final String name; private final byte[] code;
        Memory(String name, byte[] code) { super(Coverage.class.getClassLoader()); this.name = name; this.code = code; }
        @Override protected Class<?> loadClass(String n, boolean resolve) throws ClassNotFoundException {
            return n.equals(name) ? defineClass(n, code, 0, code.length) : super.loadClass(n, resolve);
        }
    }

    static void measure(String title, java.util.function.Consumer<Price> tests) throws Exception {
        String name = HalfPrice.class.getName(), file = "/" + name.replace('.', '/') + ".class";
        byte[] original;
        try (InputStream in = Coverage.class.getResourceAsStream(file)) { original = in.readAllBytes(); }

        IRuntime runtime = new LoggerRuntime();
        byte[] withProbes = new Instrumenter(runtime).instrument(original, name);       // what the agent does at class loading
        RuntimeData data = new RuntimeData();
        runtime.startup(data);
        tests.accept((Price) new Memory(name, withProbes).loadClass(name).getDeclaredConstructor().newInstance());

        ExecutionDataStore executed = new ExecutionDataStore();
        data.collect(executed, new SessionInfoStore(), false);
        runtime.shutdown();
        CoverageBuilder report = new CoverageBuilder();
        new Analyzer(executed, report).analyzeClass(original, name);
        for (IClassCoverage c : report.getClasses()) {
            ICounter lines = c.getLineCounter(), branches = c.getBranchCounter();
            System.out.println(title + ": lines " + lines.getCoveredCount() + "/" + lines.getTotalCount()
                    + ", branches " + branches.getCoveredCount() + "/" + branches.getTotalCount()
                    + ", complexity " + c.getComplexityCounter().getTotalCount());
        }
    }

    public static void main(String[] args) throws Exception {
        measure("one call, no assertion", p -> p.of(30, true, 1000));
        measure("three calls           ", p -> { p.of(30, true, 1000); p.of(30, false, 1000); p.of(10, true, 1000); });
        measure("plus the exception    ", p -> {
            p.of(30, true, 1000); p.of(30, false, 1000); p.of(10, true, 1000);
            try { p.of(30, true, -1); } catch (IllegalArgumentException e) { /* expected */ }
        });
    }
}
`, out: `one call, no assertion: lines 3/3, branches 3/6, complexity 5
three calls           : lines 3/3, branches 5/6, complexity 5
plus the exception    : lines 3/3, branches 6/6, complexity 5` },
  { title: 'JAVA', name: 'Properties.java', lib: 'jqwik 1.10', note: 'Real property-based tests. The counterexample is already shrunk; the seed makes the run repeatable.', src: `import java.util.*;
import net.jqwik.api.*;
import net.jqwik.api.constraints.*;
import org.junit.platform.engine.*;
import org.junit.platform.launcher.*;
import org.junit.platform.launcher.core.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

class Rle {                                                         // run-length encoding: aaab → 3a1b
    static String encode(String s) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < s.length(); ) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
            out.append(j - i).append(s.charAt(i));
            i = j;
        }
        return out.toString();
    }
    static String decode(String s) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < s.length(); i += 2) out.append(String.valueOf(s.charAt(i + 1)).repeat(s.charAt(i) - '0'));
        return out.toString();                                      // bug: assumes one digit
    }
}

class RleProperties {
    @Property(seed = "42") @Report(Reporting.FALSIFIED)
    boolean roundTrip(@ForAll @CharRange(from = 'a', to = 'b') @StringLength(max = 30) String s) {
        return Rle.decode(Rle.encode(s)).equals(s);
    }
    @Property(seed = "42")
    boolean sortedTwiceIsSortedOnce(@ForAll List<Integer> l) {
        List<Integer> once = l.stream().sorted().toList();
        return once.stream().sorted().toList().equals(once);
    }
    @Property(seed = "42")
    boolean absIsNeverNegative(@ForAll int x) { return Math.abs(x) >= 0; }
}

public class Properties {
    public static void main(String[] args) {
        java.io.PrintStream console = System.out;
        System.setOut(new java.io.PrintStream(java.io.OutputStream.nullOutputStream()));   // jqwik prints a long report
        List<String> lines = new ArrayList<>();
        var request = LauncherDiscoveryRequestBuilder.request().selectors(selectClass(RleProperties.class))
                .configurationParameter("jqwik.database", "").build();
        LauncherFactory.create().execute(request, new TestExecutionListener() {
            @Override public void executionFinished(TestIdentifier id, TestExecutionResult r) {
                if (id.isTest()) lines.add(r.getStatus() + " " + id.getDisplayName()
                        + r.getThrowable().map(t -> " → " + t.getMessage().lines().map(String::strip).filter(s -> !s.isEmpty()).reduce("", (a, b) -> a + " " + b).strip()).orElse(""));
            }
        });
        lines.stream().sorted().forEach(console::println);
        console.println("smallest failing text: " + "a".repeat(10) + " → " + Rle.encode("a".repeat(10)));
    }
}
`, out: `FAILED absIsNeverNegative → Property [RleProperties:absIsNeverNegative] failed with sample {0=-2147483648}
FAILED roundTrip → Index 3 out of bounds for length 3
SUCCESSFUL sortedTwiceIsSortedOnce
smallest failing text: aaaaaaaaaa → 10a` },
  { title: 'JAVA', name: 'Architecture.java', lib: 'ArchUnit 1.5', note: 'Two architecture rules, checked against the classes of this program. Names stand in for packages here.', src: `import com.tngtech.archunit.core.domain.*;
import com.tngtech.archunit.core.importer.*;
import com.tngtech.archunit.lang.*;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;

record Order(int id, int cents) {}
interface OrderRepository { void save(Order o); }
class SqlOrderRepository implements OrderRepository { public void save(Order o) {} }
class OrderService {
    private final OrderRepository orders;
    OrderService(OrderRepository orders) { this.orders = orders; }
    void place(Order o) { orders.save(o); new OrderController().log(o); }       // the core calls the web layer!
}
class OrderController {
    void log(Order o) { System.out.println(o); }
}

public class Architecture {
    static void check(ArchRule rule, JavaClasses classes) {
        EvaluationResult r = rule.evaluate(classes);
        System.out.println((r.hasViolation() ? "VIOLATED  " : "ok        ") + rule.getDescription());
        r.getFailureReport().getDetails().stream().sorted().limit(2)
                .forEach(d -> System.out.println("            " + d.replaceAll(" in \\\\(.*\\\\)", "")));
    }

    public static void main(String[] args) {
        JavaClasses classes = new ClassFileImporter().importClasses(Order.class, OrderRepository.class,
                SqlOrderRepository.class, OrderService.class, OrderController.class);

        check(noClasses().that().haveSimpleNameEndingWith("Service")
                .should().dependOnClassesThat().haveSimpleNameEndingWith("Controller")
                .because("the core must not know the web"), classes);
        check(noClasses().that().haveSimpleNameEndingWith("Service")
                .should().dependOnClassesThat().haveSimpleNameStartingWith("Sql"), classes);
        check(classes().that().haveSimpleNameEndingWith("Repository").and().areNotInterfaces()
                .should().implement(OrderRepository.class), classes);
    }
}
`, out: `VIOLATED  no classes that have simple name ending with 'Service' should depend on classes that have simple name ending with 'Controller', because the core must not know the web
            Method <OrderService.place(Order)> calls constructor <OrderController.<init>()>
            Method <OrderService.place(Order)> calls method <OrderController.log(Order)>
ok        no classes that have simple name ending with 'Service' should depend on classes that have simple name starting with 'Sql'
ok        classes that have simple name ending with 'Repository' and are not interfaces should implement OrderRepository` }],
  quiz: [['What does 100 % line coverage prove?', ['That there are no errors', 'That every line was executed at least once', 'That every line is checked'], 1, 'Nothing about assertions, branches or missing code.'], ['A mutant “`>=` → `>`” survives. What is missing?', ['A test with exactly the boundary value', 'A test with a very large value', 'More coverage'], 0, 'Only the value on the boundary distinguishes the two.'], ['What is shrinking?', ['Compressing the report', 'Deleting tests', 'Finding a smaller input that still fails'], 2, 'So the counterexample becomes readable.']],
  cheat: ['Coverage shows what is not executed, never what is checked.', 'Branch > line: `a && b` has four branches in the bytecode.', 'JaCoCo: agent + probes; keep `@{argLine}`.', 'PIT: mutant killed = noticed; survived = missing test; equivalent = not killable.', 'Property patterns: round trip, invariant, idempotence, oracle.', 'jqwik: `@Property`, `@ForAll`, 1000 tries, shrinking, seed.', 'ArchUnit: rules on compiled classes; `freeze` for old violations.', 'Goodhart: a measure as a target loses its value. Demand it for new code.', 'Write expected values as numbers, not as the formula of the code.'],
}),
'testing-hard-things': lesson({
  min: 23,
  learn: ['Make time a parameter with `Clock` and test midnight, month ends and summer time', 'Control randomness by seeds and passed-in generators', 'Test file code with temporary directories and real encodings', 'Wait for asynchronous results without `sleep`', 'Provoke race conditions deliberately and know the limits', 'Hunt a flaky test systematically and treat it honestly'],
  met: ['Depends on', 'Cure', 'Typical symptom'],
  boxes: [['time', 'Time', 'clock', 'now(), zones'], ['chance', 'Chance', 'sparkle', 'Random, UUID, order'], ['world', 'Outside world', 'folder', 'files, network, locale'], ['threads', 'Threads', 'layers', 'scheduling']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LAST 8 RUNS', c: ['✓', '✓', '✗', '✓', '✓', '✓', '✗', '✓'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Green, green, red, green, and nobody changed anything',
      p: ['A test fails in two of ten runs. Somebody presses “re-run”, it becomes green, everybody goes on. After half a year thirty such tests exist, each build is started three times, and when a real error turns up, it is pressed away as well. A test that sometimes fails without a change is called **flaky**. Google reported that about 16 % of its tests showed some flakiness, and that most transitions from green to red came from it.',
        'The cause is always the same: the result depends on something the test does not **control**. There are four groups: time, chance, the outside world and the order of threads. For each there is a proven construction that brings the thing under control. Whoever knows it does not need `sleep`, `@RepeatedTest` or luck.'],
      c: ['key', 'A flaky test has an uncontrolled input. Find it, and make it a parameter.'], bad: ['time', 'chance', 'world', 'threads'], note: 'same code + same test + different result = an input that you do not control', m: ['something hidden', 'make it a parameter', 'sometimes red'] },
    { tag: 'SOLUTION', n: 'Clock', h: 'Time: `Clock` instead of `now()`',
      p: ['`LocalDate.now()` in a method is a hidden parameter. The test “voucher is valid until 31 December” becomes red on 1 January. Since Java 8 the cure is built in: `java.time.Clock`. The class gets a `Clock` in its constructor and calls `LocalDate.now(clock)` or `clock.instant()`. In production it is `Clock.systemUTC()` (a bean in Spring), in the test `Clock.fixed(Instant.parse("2026-12-31T22:59:59Z"), zone)`.',
        'For processes such as “the session expires after 30 minutes” you need a clock that can be **moved forward**: a tiny class `MutableClock extends Clock` with `advance(Duration)`. Then the test is ready in a millisecond instead of 30 minutes. `Clock.offset` and `Clock.tick` exist too. Do not confuse this with `System.nanoTime()` for measuring durations; there a `LongSupplier` is passed in, as Caffeine does with its `Ticker`.'],
      c: ['key', 'No `now()` without an argument in the business code. Pass a `Clock`.'], on: ['time'], v: 'Java 8', note: 'new VoucherService(Clock.fixed(Instant.parse("2026-12-31T22:59:59Z"), ZoneId.of("Europe/Berlin")))', m: ['now()', 'Clock', 'red after midnight'] },
    { tag: 'CASE', n: 'Days and zones', h: 'The dates you must test',
      p: ['With a movable clock you can test precisely the bad days. **Midnight in the right zone**: 23:30 UTC is already the next day in Berlin; a server in UTC and a developer’s laptop give different results. **Month ends**: 31 January plus one month is 28 or 29 February. **Leap day**. **Change of year**: the pattern `YYYY` means the week-based year: with US rules it gives 2027 for 29 December 2026, with ISO rules 2026 for 1 January 2027.',
        '**Summer time**: in Berlin 29 March 2026 has 23 hours. `plusDays(1)` and `plus(Duration.ofHours(24))` then differ by an hour. Tests must not depend on the default zone of the machine: set `-Duser.timezone=UTC` in the build for equal conditions, and in one run deliberately something unusual such as `Pacific/Kiritimati` (UTC+14), which uncovers hidden dependencies.'],
      c: ['warn', 'A test that is green on the laptop and red in CI often depends on the zone or the locale.'], on: ['time'], o: { mem: { c: ['23:30 UTC', '31 Jan + 1 month', '29 Feb', '29 Mar: 23 h', '31 Dec: YYYY'], hl: [0, 3] } }, note: 'Instant 2026-12-31T23:30Z   → Berlin: 1 January 2027   → New York: 31 December 2026', m: ['zone', 'explicit ZoneId', 'red in CI only'] },
    { tag: 'SOLUTION', n: 'Chance', h: 'Chance: pass in the generator, print the seed',
      p: ['Three cases. **The code needs chance** (dice, shuffling, jitter when repeating): pass a `RandomGenerator` in the constructor and in the test `new Random(42)`; the same seed always gives the same sequence. **The code creates ids**: pass a `Supplier<String>`, in the test a counter `id-1, id-2`. **The test wants random data**: allowed, but the seed must be printed in the failure message, otherwise the error is lost.',
        'Test statistical statements (“about 10 % of the users see the new page”) with a fixed seed and a tolerance, or test the decision itself: `bucket(userId) < 10` is a pure function. `SecureRandom` ignores the idea of repeatability: `setSeed` only **adds** entropy after the first use. So security code gets its bytes from outside in the test.'],
      c: ['tip', 'Seed in the message: “failed with seed 8841”. Then a random test can be repeated.'], on: ['chance'], v: 'RandomGenerator: Java 17', note: 'new Backoff(new Random(42))      new OrderService(orders, () -> "id-" + ++n)', m: ['seed', 'pass generator', 'not repeatable'] },
    { tag: 'PROBLEM', n: 'Hidden chance', h: 'Hidden chance: order that nobody promised',
      p: ['`HashMap`, `HashSet` and `Set.of` promise no order. `Set.of` and `Map.of` even use a random salt for each JVM start, so that nobody relies on it. A test that compares `set.toString()` is green today and red tomorrow. The same goes for SQL without `ORDER BY`, `Files.list`, `Class.getDeclaredMethods()` and `parallelStream().forEach`.',
        'The cure is either to compare without order (`containsExactlyInAnyOrder`, comparing sets) or, if users see the order, to **promise** it: sort in the code and test it. Other hidden chance: `hashCode()` of objects in texts, ports that happen to be free, and rows that another test has left behind. Random order of the tests themselves (`MethodOrderer.Random`) reveals the last case.'],
      c: ['warn', '`Set.of` changes its iteration order from JVM start to JVM start, on purpose.'], bad: ['chance'], note: 'Set.of("a", "b", "c").toString()   → [b, c, a] today, [c, a, b] tomorrow', m: ['iteration order', 'compare as a set, or sort', 'red after a JVM restart'] },
    { tag: 'SOLUTION', n: 'Files', h: 'Files: temporary, real and explicit',
      p: ['`@TempDir Path dir` in JUnit gives each test an empty directory and deletes it afterwards. No fixed paths such as `C:/temp/test.csv`, since two parallel builds get in each other’s way. A mock of `Files` is pointless; the real file system is fast enough. If you want to be independent of the disk, take Jimfs, a file system in memory. This only works if your code accepts `Path` and does not build one from text itself.',
        'Test what goes wrong with files: file missing, empty, without a line break at the end, with a BOM, with umlauts, with `\\r\\n`. Always name the **charset**: since Java 18 UTF-8 is the default (JEP 400), before that the operating system decided. On Windows an open stream prevents deletion; `@TempDir` then reports an error, which is a free test for leaks.'],
      c: ['tip', 'Separate reading from calculating: `parse(List<String> lines)` needs no file in the test at all.'], on: ['world'], note: '@Test void imports(@TempDir Path dir) throws IOException { Path f = Files.writeString(dir.resolve("a.csv"), "Zoë;5\\r\\n"); … }', m: ['paths, charset', '@TempDir', 'red on Windows only'] },
    { tag: 'CONCEPT', n: 'Global state', h: 'Global state: locale, properties, static fields',
      p: ['`String.format("%.2f", 1.5)` gives `1.50` or `1,50`, depending on the default `Locale` of the machine. `System.setProperty`, `Locale.setDefault`, `TimeZone.setDefault` and static caches apply to the whole JVM: a test that sets them and does not reset them poisons all that follow. The culprit is green, the victim is red. That is why such errors are so confusing.',
        'Give locale and zone explicitly in the code. If a test must change global state, reset it in `@AfterEach` or in `finally`; JUnit Pioneer offers `@DefaultLocale` and `@SetSystemProperty` for this, and `@ResourceLock` prevents parallel neighbours. In databases the leftover row is the equivalent: each test creates its own data and expects no empty table.'],
      c: ['key', 'The polluter is green, the victim is red. Look for what ran before.'], bad: ['world'], note: 'String.format(Locale.ROOT, "%.2f", 1.5)   → 1.50 everywhere', m: ['what ran before', 'explicit, reset', 'alone green, together red'] },
    { tag: 'PROBLEM', n: 'sleep', h: 'Waiting: why `Thread.sleep` is always wrong',
      p: ['`service.sendAsync(); Thread.sleep(500); assertTrue(received)`: too short on a busy build server, so it is flaky; too long everywhere else, so 200 such tests take 100 seconds of doing nothing. Whoever raises the value to 2000 has made both worse. There is no right number.',
        'Wait for an **event**, with a generous upper limit. If you control the code: `latch.await(5, SECONDS)`, `future.get(5, SECONDS)`, `queue.poll(5, SECONDS)`. If you can only observe: ask repeatedly, with **Awaitility**: `await().atMost(5, SECONDS).untilAsserted(() -> assertThat(repo.count()).isEqualTo(1))`. In the good case this takes 20 ms, and the limit costs time only if something is really broken.'],
      c: ['warn', 'A long time limit for waiting costs nothing in the green case. A long sleep always costs.'], bad: ['threads'], on: ['time'], note: 'await().atMost(ofSeconds(5)).until(() -> received.get());      // returns after 20 ms', m: ['speed of the machine', 'latch, future, Awaitility', 'red under load'] },
    { tag: 'SOLUTION', n: 'Executor', h: 'Better: take the thread out of the test',
      p: ['Most “asynchronous” tests want to check logic and not threads. Then pass the `Executor` in: in production a pool, in the test `Runnable::run`, which executes everything at once in the calling thread. The test is ordinary sequential code. For scheduled tasks you pass a scheduler that you move forward by hand, similar to the clock: `scheduler.advance(ofMinutes(10))`.',
        'So separate **what** is done from **when and where**. The logic gets many quick tests with the direct executor. In addition there is one single test with the real pool that shows that the wiring works. In Spring you test the method behind `@Scheduled` or `@Async` directly, and once with the context that the annotation takes effect.'],
      c: ['key', '`Runnable::run` is an `Executor`. With it asynchronous logic becomes testable sequentially.'], on: ['threads'], note: 'new Importer(Runnable::run, repo)      // production: new Importer(pool, repo)', m: ['nothing any more', 'pass the Executor', '-'] },
    { tag: 'CASE', n: 'Races', h: 'Provoking a race deliberately',
      p: ['If a class promises to be thread-safe, the test must create **contention**: N threads wait at a `CountDownLatch` or `CyclicBarrier`, start at the same moment and each call `increment()` ten thousand times. At the end check an invariant: `count == N * 10_000`. With `count++` without synchronisation a number of updates gets lost almost always. Collect exceptions from the threads; `Future.get()` passes them on, a bare `Thread` swallows them.',
        'Such a test can **show** an error but never prove its absence. A race in two instructions may appear once in a million runs, and memory visibility behaves differently on ARM than on x86. For low-level code there is **jcstress**, which tries all interleavings systematically; for the rest use classes from `java.util.concurrent` and immutable data. The lesson *Testing Concurrency* in module M25 goes deeper.'],
      c: ['warn', 'A green concurrency test is a hint and not a proof. The proof is in the design.'], on: ['threads'], note: 'ready.countDown(); start.await(); for (…) counter.increment();      → assertEquals(8 * 10_000, counter.get())', m: ['scheduling', 'start together, check invariant', 'once in 1000 runs'] },
    { tag: 'SOLUTION', n: 'The hunt', h: 'Hunting a flaky test in five steps',
      p: ['**1. Read the failure**: message, time, machine, neighbours. A failure shortly after midnight or on the first of the month says a lot. **2. Reproduce**: run it 200 times (`@RepeatedTest`), alone, then with the class, then in random order with the seed from the log, then under CPU load. **3. Sort it**: alone red → time, chance, thread. Red only in company → shared state.',
        '**4. Find the polluter**: halve the list of tests that ran before it until one is left; with 1000 tests ten runs are enough. **5. Repair the cause** and prove it: the same procedure that made it red before is now green 1000 times. A calculation to go with it: a test that fails in 1 % of the runs is green 100 times in a row with a probability of 37 %. So ten green runs prove nothing.'],
      table: [['Symptom', 'Suspicion'], ['red only in CI', 'zone, locale, fewer CPUs, slow disk'], ['red only together', 'static state, database rows, system properties'], ['red alone, green together', 'relies on preparation by another test'], ['red around midnight or month end', '`now()`'], ['red under load', '`sleep`, time limits too tight'], ['red after a JVM start', 'order of `Set.of`, `HashMap`']],
      c: ['tip', 'Search for the polluter by halving: with 1000 predecessors ten runs suffice.'], on: ['time', 'chance', 'world', 'threads'], o: { mem: { c: ['1000', '500', '250', '125', '…', '1 polluter'], hl: [5] } }, note: '0.99 ^ 100 = 0.37   → 100 green runs do not yet acquit a 1 % test', m: ['one of four', 'reproduce, halve', 'see table'] },
    { tag: 'TRADE-OFF', n: 'Quarantine', h: 'Retry, quarantine, delete?',
      p: ['Automatic **retry** (`rerunFailingTestsCount` in Surefire) keeps the pipeline moving, but hides errors: a race in the *production code* looks exactly like a flaky test. If you use it, at least count the repeated tests and show them. **Quarantine** means: the test runs but does not block; it gets an owner and a date. After two weeks it is repaired or deleted. Without a date the quarantine is a cemetery.',
        'Deleting is legitimate if the same is proven at a lower level. What costs most is the middle way: leaving it in and pressing “re-run”. Then people learn that red means nothing, and this is the real damage. Some teams therefore apply a simple rule: a flaky test has the same priority as a broken build.'],
      c: ['warn', 'About a flaky test there are always two suspects: the test and the program.'], bad: ['threads'], note: '<rerunFailingTestsCount>2</rerunFailingTestsCount>     // reports “Flakes”: look at them!', m: ['habit', 'owner and date', '“just press re-run”'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['“How do you test code that depends on the current time?” is one of the most frequent testing questions of all. Answer: `Clock` through the constructor, `Clock.fixed` in the test, and name a boundary, such as midnight in another zone. Mentioning a static mock only as an emergency solution for old code shows experience.',
        'The second classic is “you have a flaky test, what do you do?”. Interviewers want to hear a **procedure**: collect data, reproduce, classify, halve, repair, prove. Not: “I would add a retry.”'],
      table: [['Question', 'Short answer'], ['How do you test time?', '`Clock` as a parameter'], ['What instead of `sleep`?', 'latch, future, Awaitility with an upper limit'], ['How do you test random things?', 'seed or passed-in generator'], ['How do you prove thread safety?', 'you do not; stress test, jcstress, and design'], ['Green alone, red in the suite?', 'shared state; halve to find the polluter'], ['Retry in the build?', 'only visible and temporary']],
      c: ['tip', 'Tell a real case: cause, how you found it, what you changed.'], on: ['time', 'threads'], note: 'collect → reproduce → classify → halve → repair → prove', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first program shows the four inputs under control: a movable clock, a seed, an id supplier and a direct executor, all without a framework. The second contains the hunt: a suite with a polluter, found by halving. The third needs a real JVM with several cores: lost updates and waiting without `sleep`.',
        'This completes the module. You have the levels, the runner, assertions, doubles, a way of working, a measurement, and the cure for unreliable tests. In M46 you find the same for Spring; the next modules turn to data.'],
      table: [['Input', 'Under control through'], ['time', '`Clock`, `MutableClock`, explicit zone'], ['chance', 'seed, `Supplier<String>` for ids'], ['order', 'compare as a set, or sort and promise it'], ['files', '`@TempDir`, explicit charset'], ['global state', 'explicit locale, reset, own data'], ['threads', '`Executor` passed in, latch instead of `sleep`']],
      c: ['key', 'Every hidden input becomes a parameter. Then the test is repeatable, and the design is better too.'], on: ['time', 'chance', 'world', 'threads'], note: 'new Service(clock, random, ids, executor, dir)', m: ['nothing hidden', 'parameters', 'none'] },
  ],
  code: { title: 'JAVA', name: 'UnderControl.java', note: 'Time, chance, ids and threads as parameters. Every test runs in an instant and always gives the same result.', src: `import java.time.*;
import java.util.*;
import java.util.concurrent.Executor;
import java.util.function.*;

class MutableClock extends Clock {
    private Instant now; private final ZoneId zone;
    MutableClock(String start, String zone) { this(Instant.parse(start), ZoneId.of(zone)); }
    private MutableClock(Instant now, ZoneId zone) { this.now = now; this.zone = zone; }
    void advance(Duration d) { now = now.plus(d); }
    @Override public Instant instant() { return now; }
    @Override public ZoneId getZone() { return zone; }
    @Override public Clock withZone(ZoneId z) { return new MutableClock(now, z); }
}

class Sessions {
    private final Clock clock; private final Supplier<String> ids; private final Executor executor;
    private final Map<String, Instant> lastUse = new LinkedHashMap<>();
    final List<String> audit = new ArrayList<>();

    Sessions(Clock clock, Supplier<String> ids, Executor executor) { this.clock = clock; this.ids = ids; this.executor = executor; }

    String open() {
        String id = ids.get();
        lastUse.put(id, clock.instant());
        executor.execute(() -> audit.add("opened " + id + " on " + LocalDate.now(clock)));   // asynchronous in production
        return id;
    }
    boolean active(String id) {
        return Duration.between(lastUse.get(id), clock.instant()).compareTo(Duration.ofMinutes(30)) < 0;
    }
}

public class UnderControl {
    public static void main(String[] args) {
        int[] n = {0};
        MutableClock clock = new MutableClock("2026-12-31T22:45:00Z", "Europe/Berlin");
        Sessions s = new Sessions(clock, () -> "id-" + ++n[0], Runnable::run);      // runs at once, in this thread

        String a = s.open();
        clock.advance(Duration.ofMinutes(29));
        System.out.println("after 29 min: " + s.active(a));
        clock.advance(Duration.ofMinutes(1));
        System.out.println("after 30 min: " + s.active(a));
        s.open();
        System.out.println(s.audit);                                                // midnight in Berlin lies in between

        ZonedDateTime before = ZonedDateTime.of(2026, 3, 28, 12, 0, 0, 0, ZoneId.of("Europe/Berlin"));
        System.out.println("plusDays(1): " + before.plusDays(1).toLocalTime() + ", plus 24 h: " + before.plus(Duration.ofHours(24)).toLocalTime());
        System.out.println("31 Jan + 1 month: " + LocalDate.of(2026, 1, 31).plusMonths(1));

        List<Integer> x = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6)), y = new ArrayList<>(x);
        Collections.shuffle(x, new Random(42)); Collections.shuffle(y, new Random(42));
        System.out.println("same seed, same shuffle: " + x.equals(y));
    }
}
`, out: `after 29 min: true
after 30 min: false
[opened id-1 on 2026-12-31, opened id-2 on 2027-01-01]
plusDays(1): 12:00, plus 24 h: 13:00
31 Jan + 1 month: 2026-02-28
same seed, same shuffle: true` },
  codes: [{ title: 'JAVA', name: 'Polluter.java', note: 'A test is green alone and red in the suite. Halving finds the culprit among 64 tests in a few runs.', src: `import java.util.*;

public class Polluter {
    static Locale shownIn;                                   // global state, as Locale.setDefault would be
    static int runs = 0;

    record Test(String name, Runnable body) {}

    static List<Test> suite() {
        List<Test> tests = new ArrayList<>();
        for (int i = 0; i < 64; i++) {
            int k = i;
            tests.add(new Test("test" + k, () -> { if (k == 41) shownIn = Locale.GERMANY; }));      // forgets to reset it
        }
        return tests;
    }
    static void victim() {
        String s = String.format(shownIn, "%.2f", 1.5);
        if (!s.equals("1.50")) throw new AssertionError("expected 1.50 but was " + s);
    }

    /** Runs the given tests in a fresh "JVM" and then the victim. */
    static boolean victimFailsAfter(List<Test> before) {
        runs++;
        shownIn = Locale.ROOT;                               // fresh start
        before.forEach(t -> t.body().run());
        try { victim(); return false; } catch (AssertionError e) { return true; }
    }

    public static void main(String[] args) {
        System.out.println("alone:    " + (victimFailsAfter(List.of()) ? "red" : "green"));
        List<Test> suspects = suite();
        System.out.println("in suite: " + (victimFailsAfter(suspects) ? "red" : "green"));

        while (suspects.size() > 1) {
            List<Test> half = suspects.subList(0, suspects.size() / 2);
            suspects = victimFailsAfter(half) ? half : suspects.subList(suspects.size() / 2, suspects.size());
            System.out.println("  " + suspects.size() + " suspects left, " + suspects.get(0).name() + " … " + suspects.get(suspects.size() - 1).name());
        }
        System.out.println("polluter: " + suspects.get(0).name() + " after " + runs + " runs");

        for (double p : new double[]{0.10, 0.01})
            System.out.printf(Locale.ROOT, "fails in %.0f%% of runs: green 100 times in a row with probability %.4f%%%n", p * 100, 100 * Math.pow(1 - p, 100));
    }
}
`, out: `alone:    green
in suite: red
  32 suspects left, test32 … test63
  16 suspects left, test32 … test47
  8 suspects left, test40 … test47
  4 suspects left, test40 … test43
  2 suspects left, test40 … test41
  1 suspects left, test41 … test41
polluter: test41 after 8 runs
fails in 10% of runs: green 100 times in a row with probability 0.0027%
fails in 1% of runs: green 100 times in a row with probability 36.6032%`, noviz: true },
  { title: 'JAVA', name: 'Races.java', local: 'needs several real CPU cores and real threads', noviz: true, note: 'Provoking lost updates, and waiting for an event instead of sleeping.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.function.*;

public class Races {
    static class Unsafe { int n; void increment() { n++; } }

    /** All threads start at the same moment; exceptions are passed on by get(). */
    static void hammer(int threads, int rounds, Runnable action) throws Exception {
        CyclicBarrier start = new CyclicBarrier(threads);
        try (ExecutorService pool = Executors.newFixedThreadPool(threads)) {
            List<Future<?>> all = new ArrayList<>();
            for (int t = 0; t < threads; t++)
                all.add(pool.submit(() -> { start.await(); for (int i = 0; i < rounds; i++) action.run(); return null; }));
            for (Future<?> f : all) f.get(10, TimeUnit.SECONDS);
        }
    }

    /** A miniature of Awaitility: ask again and again, up to a limit. */
    static boolean await(long limitMillis, BooleanSupplier condition) throws InterruptedException {
        long end = System.nanoTime() + limitMillis * 1_000_000;
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > end) return false;
            Thread.sleep(5);                                     // only the pause between two questions
        }
        return true;
    }

    public static void main(String[] args) throws Exception {
        boolean lost = false;
        for (int attempt = 0; attempt < 50 && !lost; attempt++) {     // one attempt may be lucky
            Unsafe counter = new Unsafe();
            hammer(4, 100_000, counter::increment);
            lost = counter.n < 400_000;
        }
        System.out.println("n++ lost updates: " + lost);

        AtomicInteger safe = new AtomicInteger();
        hammer(4, 100_000, safe::incrementAndGet);
        System.out.println("AtomicInteger: " + safe.get());

        try { hammer(2, 1, () -> { throw new IllegalStateException("inside a thread"); }); }
        catch (ExecutionException e) { System.out.println("passed on: " + e.getCause().getMessage()); }

        AtomicBoolean arrived = new AtomicBoolean();
        long t0 = System.nanoTime();
        Thread worker = new Thread(() -> { try { Thread.sleep(50); } catch (InterruptedException e) { return; } arrived.set(true); });
        worker.start();
        boolean ok = await(5_000, arrived::get);
        System.out.println("arrived: " + ok + ", far below the limit: " + (System.nanoTime() - t0 < 3_000_000_000L));
        System.out.println("never happens: " + await(50, () -> false));
    }
}
`, out: `n++ lost updates: true
AtomicInteger: 400000
passed on: inside a thread
arrived: true, far below the limit: true
never happens: false` }],
  quiz: [['How do you test “expires after 30 minutes”?', ['`Thread.sleep` with a shorter time', 'A passed-in clock that the test moves forward', 'Change the system time'], 1, 'The test takes milliseconds and hits the boundary exactly.'], ['A test is green alone and red in the suite. What do you suspect?', ['Shared state left by another test', 'A compiler bug', 'Too little memory'], 0, 'Halving the predecessors finds the polluter.'], ['What replaces `Thread.sleep(500)` before an assertion?', ['`Thread.sleep(2000)`', 'A retry of the test', 'Waiting for an event with an upper limit'], 2, 'Latch, future or Awaitility: fast when green, tolerant under load.']],
  cheat: ['Flaky = an uncontrolled input: time, chance, outside world, threads.', '`Clock` in the constructor; `Clock.fixed` or a movable clock in the test.', 'Test midnight in the zone, month end, leap day, summer time.', 'Chance: pass the generator, print the seed; ids from a `Supplier`.', '`Set.of` iterates in a different order after each JVM start.', '`@TempDir`, explicit charset, explicit `Locale.ROOT`.', 'No `sleep`: latch, `future.get(5, SECONDS)`, Awaitility.', '`Runnable::run` as an `Executor` makes logic sequential.', 'Hunt: reproduce, classify, halve, repair, prove (0.99^100 = 37 %).', 'Quarantine with owner and date; retries must be visible.'],
}),
};
