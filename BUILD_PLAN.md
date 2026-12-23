# Build plan & resume notes: Bytecode (Java in depth, 8 → 27)

Static site, no build step, same family/engine as Dunder (learn-python) and Fanout (learn-system-design).
Syllabus: `SYLLABUS.md` (Parts A–O, 65 modules, ~450 lessons, 7 guided projects).
Status: **engine built 2026-12-17 (S01); visualizer + published 2026-12-17 (S02)**: live at https://pranav-sri-vasthav-tenali-gnana.github.io/learn-java/ (sign-in gate), hub card “Bytecode”. Engine: 70 modules / 453 lessons indexed. Content: M01–M02 complete (16 lessons, READY) 2026-12-18 (S03); M04–M05 complete (13 lessons, READY) 2026-12-18 (S04); M06–M07 complete (17 lessons, READY) 2026-12-18 (S05); M08–M09 complete (14 lessons, READY) 2026-12-18 (S06). M10–M12 complete (17 lessons, READY) 2026-12-18 (S07). M13–M14 complete (12 lessons, READY) 2026-12-18 (S08). M15–M16 complete (14 lessons, READY) 2026-12-18 (S09). M17–M18 complete (12 lessons, READY) 2026-12-19 (S10). M19–M21 complete (16 lessons, READY) 2026-12-19 (S11). M22–M24 complete (17 lessons, READY) 2026-12-19 (S12). M25–M27 complete (17 lessons, READY) 2026-12-19 (S13). M28–M29 complete (13 lessons, READY) 2026-12-19 (S14). M39–M40 complete (15 lessons, READY) 2026-12-19 (S15). M41 complete (7 lessons, READY) and M42 lessons 1–7 written 2026-12-19 (S16). M42 complete (14 lessons, READY) 2026-12-20 and M43 complete (9 lessons, READY) 2026-12-22 (S17). M44 complete (11 lessons, READY) 2026-12-22 (S18). M45–M46 complete (13 lessons, READY) 2026-12-22 (S19); M59–M60 complete (13 lessons, READY) 2026-12-22 (S20). M33a–M33c complete (18 lessons, READY) 2026-12-22 (S21). M33d–M33e, M32 and M30 complete (16 lessons, READY) 2026-12-22 (S22). Work queue: `SESSIONS.md` (S01–S37, run in order). M35 + M65 complete (14 lessons, READY) 2026-12-22 (S23). M31 + M36 complete (13 lessons, READY) 2026-12-22 (S24). M37–M38 complete (14 lessons, READY) 2026-12-22 (S25). M34a + M61 complete (13 lessons, READY) 2026-12-22 (S26). M34b + M63 complete (14 lessons, READY) 2026-12-22 (S27). M62 + M47 complete (25 lessons, READY) 2026-12-23 (S28–S29). M48–M49 complete (11 lessons, READY) 2026-12-23 (S30, partial: M50 open).

## Session routine (every session follows this; it is how tokens stay low)
1. **Read only**: this file, `SESSIONS.md`, `STYLE.md` (once S01 has written it) and the `SYLLABUS.md` lines for your modules.
   Do not read old lessons, other courses or the curriculum docs. Copy engine files with `cp`; open only the part you edit.
   For hub links, grep `../learn-system-design/js/hub.js` for the lesson id instead of reading it.
2. **Do the first unticked session** in SESSIONS.md (a `⏸ partial` line first).
3. **Write straight to files**, one lesson at a time: lesson (13–15 steps) → its 45-question bank → compile and run its code.
   Never echo lesson text or bank content into chat.
4. **Verify with scripts that print only failures**: `node tools/check.mjs <ids>`, `node tools/checktests.mjs <ids>`,
   `node tools/verify-java.mjs <ids>`. One quick browser check per module (Claude in Chrome, own tab, read_page text, not screenshots);
   screenshots only in S37.
5. **Stop at a module boundary** when the session has written about 10 lessons and its context feels heavy. Mark the line
   `⏸ partial: <remaining lessons>` and let the next run finish.
6. **Finish**: run `node tools/trace.mjs <module ids>` (records visualizer traces; must print 0 problems), add module ids to `READY` in js/course.js,
   bump the hub card counts (`lessons`/`modules` of `id:'java'` in ../pranav-sri-vasthav-tenali-gnana.github.io/index.html, commit + push there too), commit and push with Git Bash, tick the line
   in SESSIONS.md, and add any new gotcha below (one line). Report in 3–5 lines: what was built, checks passed, the next session.

## User requirements (2026-12-17)
- Model on Dunder (Python) and Fanout (system design). Cover **every** concept in both curriculum docs
  (`Downloads/Java_Full_Stack_Master_Curriculum.docx`, `…_v2.0.docx`) and the Java/Spring/LLD/HLD/coding/CS-core tabs of the
  “Interview Roadmap” Google Doc (Chrome bookmark; doc id 1HTOxXK2jZXa6WB4Bj8ZaThaTegv7OOCHI7ve3vzLplY). Add anything important that is missing.
- **Skip frontend only.** Everything else in. If a hub course already covers a concept in depth, link that exact lesson
  (hub index: learn-system-design/tools/hub-index.mjs) and teach only the Java side; otherwise teach it here.
- Very deep on Java, JVM, Spring, Spring Boot, Spring Security, Spring AI.
- Modules → sub-modules → lessons; **every lesson 13–15 steps**, plenty of examples, plenty of questions
  (45 per lesson: 20 m / 12 o / 10 t / 3 c, as in Dunder).
- All versions Java 8 → 21 → 25 LTS → 26 → 27 (27 released 2026-09-15; verified JEP list: 523, 527, 531, 532, 533, 534, 536, 537, 538).
- Run code **offline in the browser** where possible; where not (Java 22+ features), tell the reader to run it in an online
  compiler or their local JDK and **paste their output** into a box that compares it with the verified output and logs it.
- Work task by task; parallel sessions allowed. Push with **Git Bash**.

## Decisions
- Runtime: **CheerpJ 5.0** from the CDN (`https://cjrtnc.leaningtech.com/5.0/loader.js`), `cheerpjInit({version: 21})`.
  **Confirmed in S01:** `com.sun.tools.javac.Main` is inside the Java 21 runtime (no tools.jar needed); stdout+stderr land in
  `#console`; boot ≈ 9 s (first visit also downloads ≈ 20 MB), then ≈ 5–8 s per compile+run. Runs in a hidden iframe
  (`runner.html`, API `js/jrun.js`) so **Stop** = throw the iframe away and boot a fresh JVM. **stdin**: a launcher class
  `BcRun` does `System.setIn(/str/stdin.txt)` then calls `main` reflectively (precompiled once at boot).
  **Licence**: Community licence (free) covers a personal/educational site loading from the CheerpJ CDN; a “non-commercial”
  notice may show. **Self-hosting is not covered** (paid add-on), so true offline use is not possible: the course needs the CDN.
  Snippet wrapping, main-class detection and hidden-test harness live in `js/jwrap.js`, shared by the browser and verify-java.
- Verification JDK: Temurin **25.0.5.1 LTS** installed via winget 2026-12-17 (`C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot`).
  Add Temurin 26 and 27 (winget) before the Java 26/27 lessons. Compile every snippet with `javac --release N` for the version it claims.
- Lesson code that needs > Java 21 gets `code.jdk: 22..27` → “Run on JDK N+” badge + verified output + paste-your-output box.
- Visualizer: traces generated **offline** by a JDI-based tracer (tools/trace) and stored as JSON per code block; the browser
  only replays them (no in-browser debugger needed).
- Hub links use Fanout’s notation `['h', course, lessonId]`; checker validates them against js/hub.js.

## Tasks (T-numbers; the runnable queue is SESSIONS.md: T1 = S01, T2 = S02, T3–T12 = S03–S33, T13–T14 = S34–S37)
- ✅ **T0 Plan**: read both docs + roadmap, inventory the 8 hub courses, write SYLLABUS.md and this file, install JDK 25.
- ✅ **T1 Engine** (S01, 2026-12-17): repo skeleton from learn-python (course.js, mk.js, app.js, scene.js, test.js, gate), rename to `bytecode:` keys;
      Java syntax highlighter; CheerpJ playground (compile + run + stdin + Stop); paste-your-output box; version badges;
      tools: check.mjs (13–15 steps), checktests.mjs, verify-java.mjs (extract → javac → java → compare output), hub-link check.
      Prototype first: one lesson end to end, checked in Chrome.
- ✅ **T2 Visualizer** (S02): `tools/trace/Tracer.java` (JDI) + `tools/trace.mjs` → `traces/<id>.<k>.json` + `js/traces.js`; replay in `js/viz.js`
      (Visualizer tab, 12 presets in tools/trace/presets/, “👁 Visualize” on lesson code with a trace). Repo + Pages + gate + hub card done.
- [ ] **T3 Part A + B** (M01–M10) Foundations & core language.
- [ ] **T4 Part C + D** (M11–M17) Generics, collections, functional, version-by-version.
- [ ] **T5 Part E + F** (M18–M25) I/O, networking, concurrency.
- [ ] **T6 Part G** (M26–M29) JVM internals.
- [ ] **T7 Part H** (M30–M35) Build, testing, SOLID, 23 patterns, DSA, classic coding questions.
- [ ] **T8 Part I** (M36–M38) Data access.
- [ ] **T9 Part J** (M39–M47) Spring (the biggest task; may split per module).
- [ ] **T10 Part K** (M48–M52) Distributed & integration.
- [ ] **T11 Part L** (M53–M58) Production, cloud, security.
- [ ] **T12 Part M + N + O** (M59–M65) AI, design, ecosystem, interview mastery.
- [ ] **T13 Guided projects** P1–P7 (40–60 steps each, Fanout projects engine).
- [ ] **T14 Ship**: Chrome examiner pass (own tab, Claude in Chrome), lock with the shared hub sign-in
      (interview-prep/tools/lock-sites.mjs), GitHub repo learn-java + Pages, hub card, Fanout hub-index refresh.

Every content task: write lessons (13–15 steps) → banks (45/lesson) → verify all code on the right JDK → both checkers 0 problems →
step through in Chrome → commit and push (Git Bash) → tick here.
Parallel: after T1–T2, content tasks T3–T12 touch separate files (`js/lessons/mXX.js`, `js/tests/mXX.js`) and can run as
separate sessions; only `js/course.js` (READY list) is shared, so merge it last.

## Gotchas inherited from the family (and found while building)
- CheerpJ quirks: a stack overflow is not a catchable `StackOverflowError` (the program dies with an ArithmeticException);
  some exception messages are missing (`/ by zero`); stack traces say `Unknown Source`. Mark such code `local: '…'`.
- verify-java compiles with `--release N` on Temurin 25, 26 or 27 (all installed since S10; the lowest JDK ≥ `jdk` is used); JDK found under `C:/Program Files/Eclipse Adoptium`.
- Sign-in: index.html loads js/gate.js → app.js. js/gate.json is committed (ciphertext). Re-lock only this site with
  `node tools/lock-sites.mjs learn-java` from ../interview-prep (no args re-locks every course).
- Tracer: traces use JDK 25 regardless of `jdk`; blocks with `local`, `norun`, `preview`, `noviz` or jdk > 25 are skipped. Add `noviz: true` for
  code where a trace is noise (threads, long loops: the trace stops at 500 steps). Output offsets count `\n` line ends (Windows `\r\n` normalised).
- Branch is `main` (renamed from master in S02); push with `git push`.
- course.js was generated by tools/gen-course.mjs from SYLLABUS.md with placeholder titles: fix each title when writing its lesson.
  Re-running the generator keeps READY and hand-edited titles, but do not re-run it after editing module fields by hand.
- Lesson text: single-quoted JS strings, use ’ not raw apostrophes. Code tabs are template literals: escape backticks and `${`
  (Java text blocks and string templates use neither, but `${` appears in Spring `@Value("${…}")` — escape it as `\${`).
- Git Bash heredocs collapse backslashes: patch JS with the Edit tool or a script file.
- `gh` CLI token is invalid; `git push` works via Git Credential Manager; create the repo through Chrome.
- Never commit the hub repo’s gate.json.
- c-question user code is compiled as its own file with **no imports**: write imports at the top of the solution, or fully qualify (java.util.LinkedHashMap). Tests and snippet o-questions get java.util.*, function, stream; full-program o-questions need their own imports. Qualify java.math / java.net / java.util.concurrent in snippets.
- Tracer writes JSON with Files.writeString, which fails on lone surrogates (UnmappableCharacterException): code that builds broken strings needs `noviz: true`.
- Banks keep coming out at 9 t-questions: count the 10 before splicing.
- Compact source files (`void main()` at column 0, jdk: 25) verify and trace fine; the browser launcher (BcRun) only calls static main(String[]), so such code must keep jdk ≥ 25.
- Local browser check hits the sign-in gate; without the user signing in, import js/lessons/<m>.js and js/tests/<m>.js in the page via javascript_tool to confirm they parse.
- Local enums/records count as top-level types for jwrap (its regex ignores indentation), so any o-question declaring one must be a full program. tools/balance.mjs never moves multi-line o-answers: vary them by hand.
- Classes in o-questions/lesson code: write full programs (top-level classes + `public class Main`); javac numbers anonymous classes by position, so print local-class names (Main$1Counter), not anonymous ones. checktests flags explanations shorter than ~20 characters as “missing explanation”; o-questions that throw must catch and print (verify compares stdout, the stack trace is not an option); full-program o-questions need `import java.util.*;` (and `java.util.function.*`).
- Python/PowerShell text writes on Windows add CRLF; tools/balance.mjs then skips that lesson (header regex). Strip \r from fragments before assembling; also `list.remove(x -> ...)` won't compile (remove(Object) has no target type) and `this instanceof X` in an anonymous class is a compile error when X is unrelated.
- Set.of/Map.of iteration order is randomised per JVM run: never print them in lesson code or o-questions (copy into a TreeSet/TreeMap first). Run tools/balance.mjs once, after the last bank is assembled: regenerating js/tests afterwards undoes it.
- Python helper scripts on Windows: open files with `newline='\n'` when writing, or the text mode writes CRLF and tools/balance.mjs (anchored regexes) silently stops seeing lessons.
- Coding questions accept an optional 7th item `{jdk: N}` (added S09): verify-java compiles them on that JDK; the test page shows “Run on JDK N+”, blocks the in-browser run and prints the hidden tests under the solution. Use it for Java 22+ APIs (gatherers).
- `System.out.println(stream.collect(groupingBy(..., TreeMap::new, ...)))` does not compile (println overloads break inference of the map factory): assign to `var` first or concatenate with a string. Same for teeing with `Comparator.naturalOrder()`: write `Comparator.<Integer>naturalOrder()`.
- tools/balance.mjs only moves single-line m-answers; spread o-answers by hand while writing (aim for some at 2 and 3).
- Snippets and tests now also import java.time.*, java.time.format.*, java.time.temporal.*, java.util.regex.*, java.text.* (S09, appended to the third import line of jwrap IMPORTS so line offsets and old traces stay valid; all 1628 older programs re-verified). java.nio.charset is not imported: qualify it.
- DecimalFormat/NumberFormat cannot do Indian lakh grouping (en-IN prints 1,234,567); JDK 25 accepts unbounded lookbehind (?<=\d+). Lessons that print locale-dependent text get local: so the browser (CheerpJ, other CLDR) is not trusted for them.
- trace.mjs is pinned to JDK 25 even though 26/27 are installed; keep it so old traces stay reproducible (S10).
- verify-java merges stderr into the output: code that triggers JVM warnings cannot be verified; show the warning in text instead.
- o-questions that declare a type or their own `main` must be full programs; `println(x.transform(...))` is ambiguous, assign to a variable first.
- Probe claims about JVM flags and versions on the installed JDKs before writing them down.
- A Bash command that carries whole banks is refused as too long on Windows: create lesson and bank fragments with the Write tool.
- File-touching programs: print paths with `/` only, use temp directories and delete them; java.io, java.nio and java.util.zip need qualifying in snippets.
- Serialization filters also see collection internals: ArrayList asks about Object[], HashMap about Map.Entry[]; allow them in allow-list examples.
- Never close a Selector from another thread (ConcurrentModificationException): volatile flag + wakeup(), and let the loop close everything.
- Network programs in banks: bind 127.0.0.1 port 0, give a backlog (200) when many clients connect at once, and leave wide margins in timeout questions (1 s against 4 s).
- With try-with-resources the resource closes before the catch block runs: a client may print before a server message in that catch. Print before throwing to keep output stable.
- Version facts probed in S11: HttpRequest timeout covers the body since 26; HttpServer contexts match whole path segments since 27 (25/26: text prefix); PEMEncoder is still preview in 27.
- Long banks: write one fragment file per lesson (lesson, bank), join them with a small script into js/lessons and js/tests, and fill `out` from real output.
- c-questions also accept `{local: 'reason'}` as 7th item (S11): the test page then shows “Run on your JDK”, blocks the in-browser run and prints the hidden tests under the solution. Use it for tasks with real threads, sockets or timing. M20’s five network tasks are tagged.
- CheerpJ can freeze the whole Chrome tab (not only the JVM frame) on programs with a thread pool (seen with threadlocal CurrentUser.java): test unmarked thread code in its own tab, or mark it `local`.
- Thread code with stable output: wait for a state with `while (t.getState() != …)` or a latch before interrupting or notifying, never with a sleep; run verify-java three times.
- Facts probed in S11: Thread.stop() is gone in JDK 26; jstack and findDeadlockedThreads miss virtual-thread deadlocks, `jcmd <pid> Thread.dump_to_file` shows them with lock lines (25+).
- Never assert a timing comparison in `out`: verify-java runs six programs in parallel and it fails now and then. Print counts, put typical times in a comment or the text (S12).
- Output from two threads (task prints, main prints) needs an order by latch, join or awaitTermination, otherwise it is a race even if it passes once. checkEq compares boxed values: `0L` for a long.
- Facts probed in S12: LazyConstant needs preview in 26/27, 27 remembers a failed computation (26 retries); Unsafe memory methods only warn up to 27; @Contended needs -XX:-RestrictContended; a skip-list or CHM iterator still shows the element it fetched ahead after its removal; ForkJoinPool has schedule() on 25+; CompletableFuture.cancel(true) and orTimeout do not interrupt the work; `exceptionally` gets the raw exception directly on a failed future, a CompletionException one stage later.
- `println(pool.invokeAny(List.of(…)))` is ambiguous: assign to a variable first. Simulations longer than about 500 traced steps need `noviz: true`, or trace.mjs reports “output differs”.
- Preview features in banks: o-questions take `{jdk: 27, preview: true}` as 6th item, c-questions as 7th (S13). Test blocks only have `check` and `checkEq`; for an expected exception define a small `throwsE` lambda in the block. Tests only import the usual packages: qualify `java.util.concurrent.atomic.*`.
- Object sizes and escape analysis: measure with `com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes` over 1000 stored objects (or 1M iterations after warm-up); such blocks are `local`. Sizes differ from 27 on (8-byte headers by default): give `{jdk: 25}` and say so.
- Facts probed in S13, concurrency: synchronized and Object.wait no longer pin since 24, class initializers still pin; StructuredTaskScope changed in 25, 26 and 27 (joiner names, List instead of Stream, ExecutionException in 27), so state the version.
- Facts probed in S13, JVM: compact object headers are an option in 25/26 and the default in 27; with one CPU 25/26 pick Serial, 27 picks G1; an AOT cache made with G1 is refused by ZGC; ZGC in a tight heap shows “Allocation Stall” (not a pause); G1 reports “Requested array size exceeds VM limit” for new int[MAX_VALUE].
- Snippet o-questions run in a `main(String[] args)` that throws Exception only: do not call a variable `args`, and write a full program with `throws Throwable` for `invokeExact`/`invokeWithArguments` (S14).
- verify-java: code blocks and question options accept `vm: ['--enable-native-access=ALL-UNNAMED']` (extra JVM flags); say so in the block’s `note`. It starts the **first** class that has a `main`, so put Main on top if a block holds a child program (S14).
- Facts probed in S14, modules and native: Temurin 25–27 ship no jmods, jlink works without them; javac says “package … is not visible” only on a clean build (with compiled classes present: “does not exist”); FFM downcalls without the flag print a warning on stderr; attaching an agent dynamically warns too; changing a final instance field by reflection warns from 26 on.
- Facts probed in S14, JIT: the tier thresholds (200/5000/15000), MaxInlineSize 35, FreqInlineSize 325 and the code cache of 240 MB are the same in 25–27.
- Library code (S15): `node tools/libs.mjs` downloads the pinned jars (Spring 7.1, Boot 4.2, Tomcat 11, Thymeleaf, Hibernate Validator …) to git-ignored tools/.libs; mark blocks and o-/c-questions with `lib: 'Spring Framework 7.1'` (see STYLE.md). New libraries are added in tools/libs.mjs. trace.mjs skips them; keep one plain-Java tab per lesson and plain-Java c-tasks so something runs in the browser.
- Spring programs: top-level classes (nested ones get bean names like `main.Card`); component scanning needs a `package` line; `java.util.*` + `context.event.*` makes EventListener ambiguous, `context.annotation.*` + `beans.factory.config.*` makes Scope ambiguous: import the needed one explicitly.
- `${` is not allowed in o-question code; in lesson code write `\${`. CGLIB, lambda and proxy class names are not stable: print booleans instead.
- Facts probed in S15: without Boot a missing `@Value("${x}")` injects the literal text, and List<Integer>/Duration need a ConversionService; a @Bean method must not have the bean name of its own configuration class; an empty `List<T>` dependency gives an empty list in a single constructor or @Bean method but an exception for an @Autowired field; a mixed constructor/field cycle starts or fails depending on which bean comes first.
- An embedded Tomcat without setBaseDir leaves an empty `tomcat.<port>/` folder in the working directory: delete it.
- Finishing a half-written module (M42 in S17): append lessons 8–14 to js/lessons/m42.js and js/tests/m42.js, run balance once at the end, add the id to READY, then raise the hub card by all 14 lessons and one module (S16 counted only M41).
- Web examples (S16): `MockMvcBuilders.standaloneSetup(new C())` runs real Spring MVC without a server; it passes unhandled exceptions on (ServletException) instead of giving 500, sorts advices by @Order, and uses ISO-8859-1 for strings. Custom ConstraintValidators must be public with a public constructor there (nest them in Main); in Boot the container creates them.
- @SpringBootApplication in the default package scans everything and dies silently: use `package shop;`. Import EventListener and Micrometer’s Timer explicitly (ambiguous with java.util.*).
- Facts probed in S16, MVC: `/{id}` next to `/{id:[0-9]+}` is ambiguous (500 at run time); Optional.empty() as return value gives 200 with body null; ResponseEntity beats @ResponseStatus; an @ExceptionHandler returning a plain value gives 200; a handler for Exception in the same advice hides handlers for wrapped causes; constraints directly on parameters throw HandlerMethodValidationException; `of(String)` converters must be public static.
- Facts probed in S16, Jackson 3: class properties alphabetical (records keep their order), enums by toString(), missing int = error, unknown fields ignored, ISO dates, cycles end at nesting depth 500. MapStruct: a forgotten target is only a warning, and a default String → String method is applied to every text field.
- Facts probed in S16, Boot 4.2: only health is exposed; heapdump/shutdown have access none even with include=*; a HealthIndicator that throws gives 500 (AbstractHealthIndicator: DOWN); Duration without a unit is ms; the first non-zero exit code generator wins; `spring.web.error.*` replaces `server.error.*`; problemdetails.enabled is false by default.
- Facts probed in S17, MVC: a `version` attribute without an ApiVersionStrategy prevents the start; unsupported or missing version = 400; headers set in postHandle arrive only if the body is not committed yet (small JSON yes, String no); filter exceptions never reach the advice, preHandle ones do; RestTemplate is deprecated for removal since 7.1; RestClient `retrieve()` alone sends nothing; `checkNotModified` also evaluates If-Match (412).
- Facts probed in S17, springdoc 3.3 (needs swagger-core 3.0.0 with the non-jakarta artifact names): OpenAPI 3.1.0; primitive int with @Min is not in `required`; duplicate method names become `one_1`; an advice with @ResponseStatus shows up on every operation.
- Library groups added in S17 (tools/libs.mjs): the words “Spring Data”, “JDBC”, “JPA”, “springdoc” in `lib` pick extra jars. Real-HTTP lesson programs need timeouts of at least 2 s, as verify-java runs six programs in parallel.
- Jar groups pinned for M43 (lib words): Flyway, Liquibase, Caffeine, Hikari, Redis, MongoDB, next to JPA/Data/JDBC. Flyway 12 needs Jackson 3 on the class path, @EnableJpaAuditing needs spring-aspects.
- Import single classes in Data programs: Query, EntityGraph, Cacheable and Field are ambiguous between jakarta.persistence.*, Spring Data and Spring Cache. Read proxied or lazy objects through getters, never fields.
- Facts probed in S17, Spring Data 4: `Specification.where(null)` throws (use `unrestricted()`); findByX(null) → IS NULL, In with an empty list → 1=0, Containing escapes %; deleteById(unknown) is silent; own @Modifying/deleteBy without a transaction → InvalidDataAccessApiUsageException; a Stream result needs one too; the Page count query is skipped when not needed.
- Facts probed in S17, transactions: protected and package-private @Transactional methods work with class proxies, final ones run on the proxy with null fields; readOnly is set after the connection is opened (routing needs LazyConnectionDataSourceProxy); JpaTransactionManager refuses NESTED by default; a returned CompletableFuture failed with a RuntimeException rolls back, with a checked one commits; a timeout is noticed only at the next statement.
- Facts probed in S17, migrations and cache: H2 DDL is not rolled back; Flyway ignores a file with a single underscore, fails on a late version unless outOfOrder, and disables clean; the default cache key has no method name and compares arrays deeply (SimpleKey), an array from `key = "#k"` never hits; null is cached and a void @CachePut stores null; Hikari pool size reads -1 before validation, 10 after.
- Facts probed in S17, Redis and MongoDB: RedisTemplate defaults to Java serialisation; only the `{tag}` counts for the cluster slot; SlotHash, serialisers, RedisCacheConfiguration, Query/Update/Aggregation and MappingMongoConverter all run without a server.
- Re-running trace.mjs may rewrite traces/dtos-mapping.2.json without a real change: `git checkout` it.
- Long modules (S18): keep one fragment per lesson and per bank plus finished programs with their output in the scratchpad and assemble js/lessons and js/tests by script. verify-java: one run at a time with about two library lessons (45–60 s); two runs in parallel hit the 20 s limit per program and report a false “OUTPUT MISMATCH … got <end>”: repeat it alone before changing anything.
- Library groups added in S18 (lib words): Spring Security (brings Boot), OAuth2, LDAP, WebAuthn, Bucket4j, Bouncy Castle, JUnit.
- Facts probed in S18, set-up: a controller class `Api` clashes with a `@Bean api()`; an AuthenticationManager bean from AuthenticationConfiguration without an own UserDetailsService gives StackOverflowError; Boot hides start-up exceptions when logging is off; `with(csrf())` replaces the token repository for good (no XSRF-TOKEN cookie afterwards); `@AutoConfigureMockMvc(print = MockMvcPrint.NONE)` keeps output quiet; TestSecurityContextHolder is in `security.test.context`.
- Facts probed in S18, login and rules: locked/disabled is checked before the password; bcrypt refuses more than 72 bytes; authentications contain FACTOR_… authorities (print getAuthority(), toString has a time); SpEL bean methods must be public; an empty context gives AuthenticationCredentialsNotFoundException; missing CSRF on /login ends as 302 to /login.
- Facts probed in S18, tokens and OAuth 2: 60 s clock skew, audience not checked by default; a bearer value must not contain `:`; PKCE is sent for confidential clients too; ClientRegistration without scopes has `[]`; RegisteredClient’s name falls back to the id; the authorization server needs a real login (a `user("ana")` post-processor lacks the authentication time); /ott/generate makes a token for unknown users as well; WebAuthn registration options without login = 400.
- trace.mjs: a program that prints nothing within 500 steps reports an empty output, and one that does EC/RSA or SecureRandom in the JDK needs over 100 s (tool limit 120 s) and fails at random: mark both `noviz: true` (S18).
- verify-java (S19): library programs and javac run with C1 + SerialGC; “Mockito” in `lib` adds its agent (no self-attach warning). Snippets for `o` must not start with a record (parsed as a class file); `c` tasks need a class and their own imports.
- Library groups added in S19 (lib words): AspectJ, Quartz, ShedLock, Modulith, Spring Retry, Mockito, JsonPath, Test Slices, WireMock. Testcontainers and Gatling code is `norun` (compiled only against jars outside the repo).
- Facts probed in S19, AOP: starter is spring-boot-starter-aspectj; CGLIB intercepts package-private methods; final methods run on the proxy with null fields (compile-time constants hide it); AspectJProxyFactory/ProxyFactory make short o-questions.
- Facts probed in S19, scheduling and async: 2:30 is skipped on the summer-time day; fixedRate catches up, cron drops; Quartz refuses `0 0 8 1 * *`; @Async with an int result → IllegalArgumentException; an own non-TaskExecutor Executor bean switches Boot’s pool off (@Async then unlimited).
- Facts probed in S19, events: @TransactionalEventListener + @Transactional REQUIRED is refused at start-up; listener order needs @Order.
- Facts probed in S19, retry (Spring 7.1): maxRetries=3 → 4 calls; RetryTemplate.execute → RetryException, invoke → the original; @Retryable on a CompletableFuture method isn’t repeated; @ConcurrencyLimit REJECT → InvocationRejectedException, not reentrant.
- Facts probed in S19, testing: plain MockMvc throws ServletException for an unhandled exception, RestTestClient on MockMvc gives 500 without a body; MockMvcTester waits for async results, RestTestClient on the mock returns an empty body; @DataJpaTest prints SQL (showSql = false); JUnit 6 has its own MediaType; `public` nested records confuse jwrap; missing primitive in JSON = 400.
- Library groups added in S20 (lib words): Spring AI (2.1.1), MCP, LangChain4j (1.25.0, agentic 1.25.0-beta35). Models are fakes (lambda/doChat), so programs are deterministic and never call a provider.
- S20 writing notes: o-questions that declare types need their own `import java.util.*;`; run verify-java for one lesson at a time and never in parallel (false “got <end>”); run balance.mjs last. RAG advisor in demos: `.taskExecutor(Runnable::run)`, otherwise its pool keeps the JVM alive. LangChain4j agent interfaces must be public.
- Facts probed in S20, Spring AI 2.1: 429 is not retried by default (`spring.ai.retry.on-http-codes`); second content() on the same call spec result → IllegalStateException; ChatMemory classes deprecated in favour of the Session API; tool RuntimeException → text to the model, checked → ToolExecutionException, unknown tool → IllegalStateException; vector topK 4, threshold 0; prompts are not logged by default; RelevancyEvaluator passes only on an exact yes; MCP default protocol STREAMABLE.
- Facts probed in S20, LangChain4j 1.25: two unannotated parameters → IllegalConfigurationException; unreadable enum/int → OutputParsingException; invented tool name → RuntimeException; 100 tool rounds by default; MessageWindowChatMemory keeps the system message; cosine is mapped to a score 0…1 (right angle = 0.5); ingest() only adds (random ids); default injector does not forbid general knowledge; @Tool(requiresApproval) returns Result with toolApprovalRequest.
- trace.mjs (S21): “TRACE OUTPUT DIFFERS” with the first lines correct = the 500-step limit; make loops smaller (8–12 rounds). Different lesson ids may be traced in parallel if one last run rebuilds js/traces.js.
- READY (S21): after adding a module, check the `export const READY` line itself; the module id also occurs in the module definition. Titles and descriptions of modules not yet written are placeholders (“DP Observer”).
- S21 workflow: one fragment per lesson/bank in the scratchpad with `out: '@OUT'`, a script fills the real output from `verify-java --print`; a plain-Java lesson verifies in about 10 s. Fake iterators in hidden tests must themselves throw NoSuchElementException at the end.
- S22 notes: `Map.of` with class and lambda values needs explicit type arguments (`Map.<String, Shipping>of(…)`); o-questions with a declared type AND loose statements don’t compile (use a full Main with imports); no raw ' and no `${` in question code; “why” needs at least a full sentence; re-assembling a bank from fragments undoes balance.mjs, so run it again.
- balance.mjs takes a file path (`js/tests/m30.js`), the other tools take a module or lesson id.
- Facts looked up in S22 (Dec 2026), build tools: Maven 3.10.3 is stable (Java 8+, reproducible by default), Maven 4 is at rc-7 (needs Java 17, not GA); Gradle 9.9.4 runs on JVM 17–27, configuration cache preferred, default announced for 10; dependency-check `failBuildOnCVSS` default is 11 (never fails). mvn and gradle are not installed here: build files are XML/KOTLIN/TOML/SHELL blocks (not run), the ideas are shown with small Java programs.
- S23 notes: `Stream.max` keeps the FIRST of ties in the current JDK (undocumented); c-task user code must be a class (`class X { static … }`), loose static methods don’t compile there; snippet questions that declare a record need a full Main; `cygpath` breaks scratchpad paths, pass `C:/…` to node.
- S23 format for interview lessons: rapid-fire Q&A as `table: [['Question','Answer'], …]` in INTERVIEW steps, numbered through the lesson; the 100 puzzles of interview-tricky-output are 4 code tabs with 25 numbered lines each, the tables explain them (change both together).
- S23 workflow: several code tabs use `out: '@OUT1'`, `'@OUT2'` … in the fragment; the fill script takes them from `verify-java --print`. SQL can really run in a lesson: `lib: 'Spring JDBC 7.1 (spring-tx, H2)'` and `jdbc:h2:mem:`. Module numbers in recap texts: check them against js/course.js.
- S24 notes: new lib words AssertJ, jqwik, ArchUnit, JaCoCo, jOOQ, MyBatis, Spring Data JDBC, pgjdbc (STYLE.md, tools/libs.mjs). jqwik has its own JUnit Platform 1.x: never write “JUnit” in the same `lib`. Mockito/AssertJ soft assertions (Byte Buddy) print Unsafe warnings on JDK 24+: `vm: ['--sun-misc-unsafe-memory-access=allow']`. Bank test blocks must not declare a variable `passed` (hides the harness counter). A snippet with a `record` anywhere at the start of a line needs a full Main + `import java.util.*;`.
- S24 facts: JUnit 6 puts CSV text arguments in quotes in `{0}` display names; H2 commits on DDL (like MySQL) and continues after an error (unlike PostgreSQL); H2 does not mark a Statement closed when its connection closes; HikariCP 7 keepalive default is 2 min, leak threshold minimum 2 s; `UUID.ofEpochMillis` exists since JDK 26. PostgreSQL/MySQL behaviour in M36 is from knowledge (no Docker on this machine), only H2 and the drivers were run.
- S25 facts, Hibernate 7.4: INSERT uses the state at persist, later changes add an UPDATE; @AttributeOverride replaces the whole @Column; proxy getId() avoids loading only if the getter is public; em.remove(child) still in a managed parent’s list is silently undone; SINGLE_TABLE subclass column nullable=false becomes NOT NULL for all rows; join fetch + maxResults now makes a subquery with limit (5/6: in memory); mappedBy @OneToOne is never lazy; a mappedBy list change does not raise the owner’s @Version; the statistics count prepared statements, not batches (one flush = one statement, several packets).
- S25 notes: import org.hibernate.* clashes with jakarta.persistence.Version/Cache; assign `emf.callInTransaction(…)` to a variable before println (ambiguous overload); field access on a Hibernate proxy gives null; information_schema also lists Hibernate’s HT_/HTE_ helper tables.
- S25 notes, NoSQL: real drivers run against servers inside the JVM: jedis-mock (no consumer groups, no BITCOUNT) and mongo-java-server (no transactions, no explain). The Elasticsearch client only prints its requests; Lucene shows analyzer and BM25. Cassandra and DynamoDB driver tabs are `norun`: they were compiled once against the real jars, never run. `println(stream.collect(groupingBy(…, TreeMap::new, …)))` does not compile (char[] overload): use a variable.
- Pages: a push can be live in git but fail to deploy (S25: GitHub’s artifact service answered with an HTML page). Check `https://api.github.com/repos/<owner>/learn-java/actions/runs?per_page=1` (works without a login) if a new module returns 404; the next push deploys everything.
- The roadmap Google Doc has tabs; it can be read through the Google Docs connector (Java Topics, Multithreading, Spring Boot, CS Core, HLD Components, LLD Tradeoffs).
- S26 notes: write code outputs as a placeholder and fill them from `verify-java --print` by script; run `balance.mjs` once, after the last assembly. The bank test harness only has `check` and `checkEq` (no checkThrows): use `try { …; check(false, "…"); } catch (X e) { check(true, "…"); }`.
- S26 notes: a full program (`public class Main`) in an o-question needs its own imports; snippets do not import java.util.concurrent.*. In snippets a method or field starting with `static` at column 0 becomes a member.
- The roadmap doc’s DSA tabs hold the user’s revision list; M34a marks those problems with ★ in each “Problem set” step, M34b should do the same (Trees, Heaps, Backtracking, DP, Graphs, Greedy tabs). The LLD tabs feed M61 and M62.
- S27 notes: write each lesson and bank as its own fragment and assemble the module by script; then run check, checktests and verify-java side by side, **always with the lesson ids** (a module without ids given to a wrapper verifies the whole course). One verify-java run per time for library lessons.
- S27 notes: tests of a c-question are a separate class, so the reader’s code must be a named class (`Retry.retry(…)`), never a bare `static` method. In o-questions a record or enum plus statements needs a full `public class Main`.
- S27 notes: box icons must exist in `js/scene.js` (no `users`, `trash`, `net`, `hash`, `zap`; nothing reports a missing one, the box just shows no icon). m27, m36 and m40 still use `users` or `trash`.
- S27 notes: opening the last step of lessons in the browser marks them as done; restore `bytecode:v1` in localStorage afterwards.
- S28 notes: M62 is half written (10 of 19), so it is **not** in READY and the hub card is unchanged. S29 appends lessons 11–19 to js/lessons/m62.js and js/tests/m62.js, adds `m62` to READY and raises the hub card by all 19 lessons and one module. The M62 list in js/course.js was cleaned to 19 real lessons (two bogus entries removed).
- S28 notes: keep code-tab outputs in files and let the assembly script insert them; a demo that compares with a brute-force scan must stay under a few seconds, since verify-java kills a program that runs too long (exit null).
- S29 notes: new `lib` words “Reactor”, “WebFlux”, “R2DBC” (tools/libs.mjs, STYLE.md). H2 entities for Spring Data R2DBC: leave out `@Table`, a lower-case name is quoted and not found.
- S29 notes: check claims about library behaviour by running them: Spring Data R2DBC 4.2 `save` with an own id updates 0 rows **without** an error (older versions threw).
- S29 notes: demos with short timeouts (< 1 s) fail on the first, cold call; use 2 s or warm up. An explanation under about 20 characters counts as missing in checktests.
- S29 notes: write lesson and bank files with the Write tool; a heredoc of 60 KB is refused by the shell on Windows.
- S30 notes: M48 and M49 are done and in READY, hub card raised by 11 lessons and 2 modules. M50 (6 lessons) is open; its titles in js/course.js and the jars in tools/libs.mjs are ready.
- S30 facts, gateway/config: Gateway WebMVC answers 500 for a dead or slow backend unless `onError` translates it, drops X-Forwarded-* without trusted-proxies, and a method mismatch falls through to later routes. With the Config Server on the classpath a client in the same program needs `spring.cloud.config.enabled=true`; refresh rebinds @ConfigurationProperties and @RefreshScope, a plain @Value stays old.
- S30 facts, resilience: Resilience4j breaker defaults: 100 calls minimum, 50 %, 60 s, OPEN stays until the next call; a fallback on the inner @CircuitBreaker switches off the outer @Retry. Beans behind CGLIB proxies: read counters through a method, never a field. `resilience4j-all` (Decorators) is not pinned.
- S30 facts for M50, Artemis: `EmbeddedActiveMQ` with ConfigurationImpl (persistence and security off, acceptor `vm://0`) works; end the program with `System.exit(0)`; `vm: ['--sun-misc-unsafe-memory-access=allow', '--enable-native-access=ALL-UNNAMED']` silences the warnings.
- S30 facts for M50, RabbitMQ: an embedded Qpid Broker-J starts in 1–3 s with `SystemLauncher.startup(Map.of(SystemConfig.TYPE, "Memory", SystemConfig.INITIAL_CONFIGURATION_LOCATION, <json uri>, SystemConfig.STARTUP_LOGGED_TO_SYSTEM_OUT, "false"))`; JSON: modelVersion 9.0, a Plain authentication provider (guest), a port with AMQP_0_9_1, a virtualhostnode of type Memory with `virtualHostInitialConfiguration` {"type":"Memory"}. A Spring AMQP client against it is **not tested yet** (pick a free port first).
- S30 facts for M50, Kafka: `EmbeddedKafkaKraftBroker` still fails here (“Failed to start test Kafka cluster after 3 attempts”, cause not looked at; Kafka 4.4 TestUtils is in the classifier `test-fixtures`). Alternatives: MockProducer/MockConsumer, KafkaTemplate over a MockProducer, TopologyTestDriver.
- S30 notes: o-snippets do not import java.net or java.util.concurrent; a snippet that begins with a record or interface needs a full Main. Icon names also checked: there is no `pool`. When adding to READY, edit only the READY line (the id also stands in the module definition).
