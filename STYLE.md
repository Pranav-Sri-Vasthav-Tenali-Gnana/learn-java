# Bytecode style guide (read once per session; the model lesson is `stack-heap-references` in js/lessons/m01.js)

## Files
- Lessons: `js/lessons/<module>.js` → `export default { '<lesson-id>': lesson({...}) }` (helper `js/mk.js`).
- Banks: `js/tests/<module>.js` → `export default { '<lesson-id>': [ ...45 questions ] }`.
- A module split over several files (`m33a`…) is already its own module id in `js/course.js`; edit lesson titles there
  (the generator gave placeholder titles from the ids: fix the title of every lesson you write, e.g. ‘Stack, Heap & References’).
- When a module is complete: add its id to `READY` in js/course.js.

## Lesson shape
- `learn` (5–6 outcomes), `met` (3 metric labels), `boxes` (4 diagram boxes: [key, label, icon, sub]),
  `extra.mem` chips node for memory/state pictures, `steps` (**13–15**), `code` (+ optional `codes` tabs), `quiz` (3), `cheat` (5–8 lines).
- Icons: server user doc db llm tool search gear shield chart bolt graph code chat clock lock globe layers filter check x chip cut grid eye dollar route brain flag key folder play bug scale sparkle.
- Step tags: SETUP, THEORY, CONCEPT, PROBLEM, SOLUTION, TRADE-OFF, CASE, BRIDGE, RECAP (also CODE, VERSION, INTERVIEW).
  Start with SETUP (“the question”), end with RECAP (a rule table). Mix in at least two THEORY and one PROBLEM or CASE.
- Every step: `n` (2–3 word timeline name), `h` (headline), `p` (2 paragraphs, 60–110 words each, concrete, with code in backticks),
  `c` callout `['key'|'warn'|'tip', one sentence]`, `note` (one code line for the diagram), `m` (3 metric values), and diagram state
  (`on`/`bad`/`dim`, `o: { mem: { c: [...], hl: [...] } }`, `f: [[from, to, 'good'|'bad', label]]`). Optional: `table`, `v`, `hub`.
- `v`: the Java version that introduced what the step teaches, e.g. `'Java 16'`, `'Java 21: final'`, `'Java 25 preview'`.
  Lesson-level `v` shows a badge in the header when the whole lesson is about one version’s feature.
- `hub: [['sql', 'jdbc']]` links a step to a lesson in another hub course (ids in js/hub.js; check.mjs validates). Link where the
  other course covers the concept in depth, and teach only the Java side here (SYLLABUS.md `→ course:id`).

### Model step (copy the shape)
```js
{ tag: 'PROBLEM', n: 'Pass-by-value', h: 'Java is always pass-by-value, and the value can be a reference',
  p: ['A call copies each argument into the new frame’s parameter slots. … cannot make the caller’s variable point somewhere else …',
      'That is why a `swap(Point a, Point b)` method … To “return two things”, return an object, a record or an array.'],
  c: ['key', 'Mutating through a parameter is visible to the caller. Reassigning a parameter never is.'],
  bad: ['stack'], on: ['heap'], o: { mem: { c: ['main: p → Point#1', 'replace: p → Point#2 (local copy only)'], hl: [1] } },
  note: 'move(p): p.x = 100 → caller sees it   ·   replace(p): p = new Point(-1, -1) → caller does not', m: ['2', '2', '3'] },
```

## Writing rules
- Strings are single-quoted JS: use ’ (never a raw ') and “ ” for quotes. Bold with `**`, code with backticks.
- No em-dash clutter, no filler (“In this lesson we will…”). Precise numbers and versions; if unsure of a fact, check it.
- Explain the mechanism, then the consequence, then the interview angle. Contrast with the wrong mental model.
- Mark every version-specific feature (final/preview/incubator). Java 22+ code must say so via `jdk`.

## Code blocks
`code: { title: 'JAVA', name: 'Main.java', src, out, jdk?, stdin?, preview?, note?, local?, norun? }` (same for each `codes[]` tab).
- `src` is a template literal: escape backticks and `${` (Spring `@Value("\${x}")`).
- `out` is **required** for Java: the exact output, produced by `node tools/verify-java.mjs <id> --print` and pasted in.
  Output must be deterministic: no hash codes, timings, thread interleavings, random numbers, absolute paths or dates.
- `jdk` (default 21 = runs in the browser). 22–27 → “Run on JDK N+” badge + verified output + paste-your-output box.
  `preview: true` compiles with `--enable-preview --release <installed JDK>`.
- `local: 'reason'` when the code runs on Java ≤ 21 but the browser JVM (CheerpJ) misbehaves: deep recursion / StackOverflowError,
  exception messages (CheerpJ omits some, e.g. “/ by zero”), stack-trace line numbers, real parallelism or timing, files, sockets.
- `lib: 'Spring Framework 7.1'` (block key, or in the options item of an `o`/`c` question): the code needs the jars in tools/.libs
  (`node tools/libs.mjs` downloads the pinned versions). Verified like any other block, shown as “Needs …”, never run in the browser.
  Words in the `lib` text pick extra jars (`pick` in tools/libs.mjs): “Spring Boot”/“Spring MVC” → Boot + MockMvc + Jackson 3,
  “Spring Data”, “JDBC”, “JPA”, “springdoc”, “Actuator”, “MapStruct”, “XML”, “Logback”, “Flyway”, “Liquibase”, “Caffeine”, “Hikari”, “Reactor” (core + test + context-propagation), “WebFlux” (with Reactor Netty, WebTestClient, Jackson 3), “R2DBC” (Spring R2DBC + Spring Data R2DBC, H2 driver, pool), “Redis”, “MongoDB”, “Spring Security” (with Boot), “OAuth2”, “LDAP”, “WebAuthn”, “Bucket4j”, “Bouncy Castle”, “JUnit”, “AspectJ”, “Quartz”, “ShedLock”, “Modulith”, “Spring Retry”, “Mockito”, “JsonPath” (with JSONassert), “Test Slices”, “WireMock”, “JCache” (with Hibernate: second-level cache), “Jedis” (with jedis-mock), “mongo-java-server” (next to “MongoDB”), “Lucene”, “Elasticsearch” (Java client, requests only), “Spring AI”, “MCP” (with Spring AI), “LangChain4j”, “AssertJ”, “jqwik” (own JUnit Platform 1.x: never together with “JUnit”), “ArchUnit”, “JaCoCo”, “jOOQ”, “MyBatis”, “Spring Data JDBC”, “pgjdbc”, “Spring Cloud” (commons, context, loadbalancer), “Cloud Gateway” (WebMVC), “OpenFeign”, “Config Server” (server and client), “Cloud Stream” (with the test binder), “Resilience4j” (annotations also need “Spring Boot” and “AspectJ”), “JMS” (Artemis embedded), “AMQP” (Spring Rabbit + embedded Qpid broker), “Kafka” (clients + Spring Kafka), “Embedded Kafka”, “Kafka Streams” (+ TopologyTestDriver), “gRPC”, “GraphQL”, “WebSocket”, “JAX-WS”, “Spring Batch”, “Apache POI”, “AWS” (SDK 2.x + Lambda core/events), “Spring Cloud AWS” (with “Spring Boot”), “Netty …” (must stand at the start of the lib text), “Vert.x”, “Lombok” (alone or “MapStruct + Lombok”), “JasperReports”, “Helidon”, “Kotlin” (standard library only), “Spring Integration”, “Camel”, “Prometheus” (with Micrometer), “OpenTelemetry” (with Micrometer Tracing), “Log4j” (2, instead of Logback) add theirs. Annotations go on their own line above a class; `package shop;` for @SpringBootApplication.
  Full programs with their own imports; keep `c` tasks plain Java where possible so they run in the browser.
- Non-Java blocks: `title: 'XML' | 'YAML' | 'PROPERTIES' | 'SHELL' | 'SQL'` (not run). `norun: true` for Java that is
  illustrative only (Spring apps, fragments needing libraries); it still needs to compile in spirit, but is not verified.
- Full program = any top-level type; otherwise a **snippet**: statements wrapped in `public class Main { main }` with
  `java.util.*`, `java.util.function.*`, `java.util.stream.*` imported; helper methods start with `static` at column 0.
  A snippet cannot declare types: write a full program for records/classes.

## Question bank (45 per lesson: 20 m · 12 o · 10 t · 3 c)
```js
['m', 'Question with `code`?', ['A', 'B', 'C', 'D'], 1, 'Why B is right (and the trap in the others).'],
['o', `int a = 1;
int b = a;
b += 2;
System.out.println(a + " " + b);`, ['3 3', '1 3', '1 1', '3 1'], 1, 'int b = a copies the value.'],   // optional 6th item {jdk: 25}
['t', 'Open question an interviewer would ask.', 'Model answer, 2 paragraphs separated by \n, > 200 chars: mechanism, consequence, example.'],
['c', 'Title', 'Goal: name the class and exact method signatures.', `class Grids { /* buggy or empty starter */ }`,
  `int[][] a = {{1, 2}};          // hidden tests: statements, using
check(cond, "what");              // check(boolean, String)
checkEq(want, got, "what");`,     // checkEq(Object, Object, String)
  `class Grids { /* model solution */ }`],
```
- `o`: 4 options, distractors are the real mistakes (aliasing, integer division, pool vs new). Output must be deterministic.
- `c`: the user’s code must not be `public class BcTests`; tests run as class `BcTests` (java.util.* etc. imported).
  Optional 7th item: `{jdk: N}` (needs Java 22+) or `{local: 'reason'}` (real threads, sockets: not runnable in the browser JVM).
  The starter must compile and **fail** the tests; the solution must pass. Both are checked by verify-java.
- After writing a bank run `node tools/balance.mjs js/tests/<module>.js` (spreads answer positions).

## Guided projects (`js/projects/<id>.js`, engine `js/projects.js`; model: `p1-employees`)
- Catalogue: `js/projects/index.js`; `ready: true` only after both project checks below pass.
- Project: `{ min, ref, brief, met: [4 labels], files: {'Name.java': src}, lib?, pkg?, nodes, steps }`, 40–60 steps, more than half of them tasks.
  `files` is the finished program; tasks reuse it (`given: [names]`, `solution: files['X.java']`), so one source is shown, tested and shipped.
- Step: `{ ph, n, h, p, tag?, table?, code?, c?, learn?, show/add/hide, o, f/fa, m, task? }`. `show` replaces the visible nodes, `add`/`hide` change them;
  `f` replaces the flows, `fa` adds to them. After a `hide`, reset `f` too (a flow to a hidden node is an error).
- Task `{ k, q, learn, hint, answer, sol? }`: `mcq` {opts, ans, why} · `multi` · `num` {ans or calc, tol, unit} · `order` {items} · `text` ·
  `code` {code: {starter, tests, solution, given, imports?, lib?, local?, jdk?, pkg?}}. The starter compiles and fails, the solution passes.
  Without `lib`/`local` and up to JDK 21 it runs in the browser; otherwise the reader runs it at home and pastes “ALL n TESTS PASSED”.
- Shown code: `{ title?, name, src | file, out?, stdin?, lib?, given?, norun? }`. Write `out: '@OUT'` and let `--fill` insert the real output,
  then read the text around it again. Links: `['b', lessonId]` here, `['h', course, id]` in the hub, `['x', title, url, source]`.
- Java sources are `String.raw` templates: no backtick and no `${` inside.

## Animated scenes (`js/plays/<module>.js`; model: m05, building blocks in `js/plays/kit.js`)
- Goal: somebody who reads only the picture and its caption understands the step. Show the thing itself (a loop going round, a pointer moving
  along an array, frames piling up, two threads meeting), never four named boxes with dots between them.
- `export default { '<lesson-id>': { '<step n>': scene(nodes, [b(line, caption, changes, more), …]) } }`; add the module id to `PLAYS` in js/course.js.
  A step without a scene gets `autoPlay()` (js/play.js). Interview and recap steps may reuse a scene of the same lesson.
- Usual layout: the code panel top-left (its marker shows the running line), the picture on the right, a console for output. Canvas 1000 × 520.
- 4–10 beats. One change per beat, one short sentence per caption (≤ 125 characters, plain words). Values travel with `go: [[from, to, label, kind]]`.
  A state (`s: 'hot'`) stays until a later beat resets it (`s: ''`). End on the point of the step.
- Colours: green = works / result, amber = look here, red = the bug, violet = the second party, grey = not involved.
- Algorithms and data structures: write the scene with `play(r => …)` from js/plays/rec.js. Run the real algorithm and call `r.beat(caption, line)` after each
  change; `r.tree`, `r.heap`, `r.graph`, `r.arr` (`bar:` for heights), `r.list`, `r.stack`, `r.queue`, `r.map`, `r.grid` keep the picture in step. `hot()` lasts one beat, `mark()` stays.
  Shared scenes: trees.js (red-black, hash ring), recursion.js. A node that lies on another one on purpose gets `over: 1`.
- js/plays/lib.js has the shared small pictures: cell, dot, obj, belt, pipe, bars, bits, lanes, choose. Edge bends are small units (2 … 5), never pixels. out.add appends a line, out.line replaces the last one.
- Guided projects: `js/plays/<project id>.js`, default export `{ "<project id>": lesson([step names], [scenes]) }`; js/projects.js picks it up by itself. A task step shows the problem and ends on the question, never on the answer (checkplays wants a question there).
- Node kinds for pictures: `dot` (circle, `c: 'red'|'black'`), `bar`; edges `line, hot, ok, cut, ref` (a trailing `>` adds an arrowhead).
- Review sheet (dev): `(await import('/tools/sheet.js')).sheet('m13', { from: 0, n: 12, cols: 4, at: .6 })` draws many scenes at one beat.
- The scene must be true: line order, values and error messages as the real program would give them.

## Verify (print only failures)
```
node tools/check.mjs <ids>        # steps 13–15, nodes, tags, hub links, every Java block has out
node tools/checktests.mjs <ids>   # 45 = 20/12/10/3, options, explanations, answer spread
node tools/verify-java.mjs <ids>  # javac --release N + java on Temurin; lesson out, o answers, c solution/starter
node tools/trace.mjs <ids>       # record visualizer traces (JDI on JDK 25); trace output must equal `out`
node tools/checkplays.mjs <module ids>             # animations: names, captions, overlaps, text width, tokens
node tools/checkprojects.mjs <project ids>            # steps, links, nodes, flows, overlap, unfilled outputs
node tools/verify-projects.mjs <project id> [--fill] [--step N] [--jobs N]   # all project Java on a real JDK
#   browser: (await import('/tools/walkprojects.js')).walk('<project id>') in the console visits every step, unsolved and solved
#   browser: (await import('/tools/walklessons.js')).walk(['m01']) does the same for lessons; no ids = all of them
#   browser: (await import('/tools/walkplays.js')).walk(['m05']) draws every beat with the real fonts; no ids = all (about 40 s)
node tools/serve.mjs              # http://localhost:5181 (Range support, needed by CheerpJ)
```
