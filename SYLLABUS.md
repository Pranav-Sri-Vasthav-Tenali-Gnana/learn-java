# Java course: master syllabus (draft 1, 2026-12-17)

Working name: **Bytecode** (Java in depth, Java 8 → 27). Same family as Dunder, Joinery, Fanout, Offset.

Sources merged: *Java Full-Stack Master Curriculum* v1.0 (75 chapters) and v2.0 (74 chapters + Appendix A), the
**Interview Roadmap** Google Doc (Java Topics, Java Multithreading, Spring Boot, LLD case studies, HLD questions,
SBC coding questions, CS core, Maven & Git tabs), plus additions marked ➕.

## Rules agreed with the user
- Frontend (HTML/CSS/JS, TypeScript, React, Angular, frontend tooling) is **out**. Everything else is **in**.
- If another hub course already covers a concept **in depth**, the Java lesson links to that exact lesson
  (`→ sql:jdbc` = Joinery lesson `jdbc`, `→ rest:oauth2`, `→ sys:…`, `→ kafka:…`, `→ docker:…`, `→ ai:…`, `→ py:…`)
  and teaches only the Java/Spring side. Otherwise it is taught here in full.
- Hierarchy: **Part** (track) → **Module** → **Lesson**. Every lesson has **13–15 steps**, a diagram per step,
  runnable Java, many worked examples, and a **Test Yourself bank of 45 questions**
  (20 MCQ · 12 predict-the-output · 10 theory · 3 write-the-code).
- Versions: every lesson marks features with the version that introduced them (8, 9, 10, 11 … 25 LTS, 26, 27)
  and whether they are final, preview or incubator. Module 17 is the version-by-version reference.
- Code runs offline in the browser (CheerpJ 5, Java 8/11/17/21). Code needing Java 22–27 shows a
  “Run on JDK 25+” badge, its verified output, and a *paste your output* box so the reader can compare.

Counts below are targets; lesson ids are kebab-case and final once the module is built.

---

## PART A · Foundations & Toolchain

### M01 How Computers Run Programs
1. `cpu-memory-os` CPU, RAM, storage, OS, processes vs threads, system calls
2. `compile-interpret-bytecode` Compilation, interpretation, bytecode, JIT: where Java sits
3. `number-systems` Binary, hex, two’s complement, bit tricks, endianness
4. `floating-point` IEEE 754, why 0.1 + 0.2 ≠ 0.3, rounding, money
5. `text-encoding` ASCII, Unicode, UTF-8/16, code points, BOM
6. `stack-heap-references` Stack frames, heap, references, pointers vs references
7. `os-concepts` ➕ (roadmap CS core) scheduling, mutex vs semaphore, deadlock conditions & Banker’s, paging, virtual memory, segmentation
8. `networking-basics` OSI/TCP-IP layers, TCP vs UDP, ports, DNS, TLS → rest:dns-tcp-tls, rest:client-server, docker:net-basics
9. `paradigms-sdlc` Procedural, OO, functional; SDLC, Agile/Scrum, requirements, ADRs (v2 ch.20)

### M02 The Java Platform & Toolchain
1. `java-history-releases` History, six-month cadence, LTS (8, 11, 17, 21, 25), preview/incubator, JEPs
2. `jdk-jre-jvm` JDK vs JRE vs JVM, distributions (Temurin, Oracle, Corretto, GraalVM), SDKMAN/jenv
3. `first-program` javac, java, class files, `main`, packages, classpath, `-cp`, `-d`
4. `jar-javap-jshell` jar, manifest, javap, JShell, jdeps, jlink, jpackage
5. `single-file-compact` Single-file launch (11), multi-file launch (22), compact source files & instance main (25)
6. `ide-debugging` IntelliJ/VS Code, breakpoints, watches, conditional breakpoints, remote debug (JDWP)
7. `jvm-architecture-overview` Class loader → runtime areas → execution engine: the map for Parts F–G

### M03 Git & the Command Line for Java Developers
1. `git-model` Objects, refs, index, working tree, commits
2. `git-branching` Branch, merge, fast-forward, rebase, conflicts
3. `git-undo` reset (soft/mixed/hard), revert, reflog, stash, cherry-pick (roadmap Git tab)
4. `git-collaboration` Remotes, PRs, reviews, protected branches, GitFlow vs trunk, conventional & signed commits
5. `git-hygiene` .gitignore for Java, secrets, large files, line endings
6. `linux-for-java` Running a JAR on Linux, env vars, ps/top/kill/jcmd, logs → docker:shell-basics, docker:processes, docker:systemd

---

## PART B · Core Language

### M04 Types, Variables & Operators
1. `primitive-types` 8 primitives, sizes, ranges, defaults, literals (_ separators, hex/binary)
2. `type-conversion` Widening, narrowing, casting, promotion in expressions, compound-assignment hidden casts
3. `operators-precedence` Arithmetic, relational, logical, short-circuit, ternary, precedence & associativity
4. `bitwise-operators` &, |, ^, ~, <<, >>, >>> with masks and flags
5. `integer-overflow` Overflow, Math.addExact, Integer.MIN_VALUE quirks, division & modulo of negatives
6. `bigdecimal-biginteger` BigDecimal for money, scale, RoundingMode, equals vs compareTo, BigInteger
7. `var-and-keywords` `var` (10), all 67 keywords incl. contextual ones (record, sealed, yield, permits)

### M05 Control Flow & Methods
1. `if-loops` if/else, for, enhanced for, while, do-while, labeled break/continue
2. `switch-evolution` Classic switch & fall-through → arrow (14) → expression & yield → patterns (21)
3. `methods-params` Signatures, return, **pass-by-value always** (objects too), final params
4. `overloading-resolution` Overload resolution phases, boxing & varargs ambiguity
5. `varargs-recursion` Varargs, recursion, stack depth, tail calls (none in Java)
6. `scope-lifetime` Block scope, shadowing, effectively final

### M06 Arrays & Strings
1. `arrays-basics` Declaration, default values, length, array covariance & ArrayStoreException
2. `multidim-arrays` 2-D and jagged arrays, matrix traversal
3. `arrays-utility` Arrays.sort/binarySearch/fill/copyOf/equals/deepEquals/asList pitfalls
4. `string-immutability` Why String is immutable, string pool, intern, `==` vs equals (roadmap)
5. `string-api` Core methods + 11 (strip, isBlank, lines, repeat), 12 (indent, transform), 15 (text blocks, formatted)
6. `stringbuilder-buffer` StringBuilder vs StringBuffer, capacity growth, concatenation compilation (indy, 9)
7. `chars-codepoints` char vs code point, surrogate pairs, Character API, compact strings (9)
8. `formatting-output` printf, String.format, Formatter flags, console I/O with Scanner & BufferedReader

### M07 Classes & Objects
1. `class-anatomy` Fields, methods, constructors, `this`, object creation step by step
2. `static-members` static fields/methods/blocks, class vs instance, static import
3. `initialization-order` Static blocks → instance blocks → constructors, inheritance order puzzles
4. `access-packages` Access modifiers, packages, imports, package-private design
5. `final-keyword` final variables, methods, classes; blank finals
6. `nested-classes` Static nested, inner, local, anonymous classes; outer-instance capture, memory leaks
7. `object-class` Object methods: equals, hashCode, toString, clone, getClass, finalize (deprecated)
8. `equals-hashcode-contract` The contracts, symmetric/transitive traps, getClass vs instanceof
9. `immutable-classes` Making a class immutable, defensive copies (roadmap)

### M08 OOP in Depth
1. `encapsulation` Invariants, getters/setters debate, tell-don’t-ask
2. `inheritance` extends, super, constructor chaining, method hiding, `protected` traps
3. `polymorphism` Compile-time vs runtime, dynamic dispatch, vtables, covariant returns, field hiding
4. `abstraction-abstract-classes` Abstract classes, template methods
5. `interfaces-deep` Default/static (8), private (9) methods, constants are public static final (roadmap)
6. `abstract-vs-interface` When to choose which; diamond problem with default methods (roadmap)
7. `composition-relationships` Association, aggregation, composition, IS-A vs HAS-A, composition over inheritance
8. `coupling-cohesion` Coupling, cohesion, Law of Demeter, designing a small domain (Customer, Account, Order)

### M09 Enums, Records, Sealed Types & Wrappers
1. `enums-deep` Fields, constructors, abstract methods, switch, values/valueOf, EnumSet/EnumMap, enum singleton
2. `enum-state-machines` Enums as strategies and state machines
3. `records` Records (16): canonical/compact constructors, accessors, restrictions, local records
4. `sealed-types` Sealed classes/interfaces (17), permits, exhaustive switches, algebraic data types
5. `pattern-matching` instanceof patterns (16), record patterns (21), switch patterns & guards (21), unnamed `_` (22), primitive patterns (preview 23–27)
6. `wrappers-autoboxing` Wrapper classes, caching (-128..127), NPE on unboxing, `==` traps

### M10 Exceptions
1. `exception-hierarchy` Throwable, Error, Exception, RuntimeException; checked vs unchecked
2. `try-catch-finally` Control flow incl. return in finally, multi-catch, rethrow precision
3. `try-with-resources` AutoCloseable, close order, suppressed exceptions, effectively-final resources (9)
4. `custom-exceptions` Designing checked vs unchecked, chaining, business vs infrastructure
5. `exception-best-practices` Swallowing, logging once, context, fail-fast, assertions & invariants
6. `errors-in-practice` StackOverflowError, OutOfMemoryError kinds, helpful NullPointerExceptions (14)

---

## PART C · Generics & Collections

### M11 Generics
1. `generics-basics` Generic classes, interfaces, methods, diamond (7), inference
2. `bounded-types` Upper bounds, multiple bounds, recursive bounds (`<T extends Comparable<T>>`)
3. `wildcards-pecs` `?`, `? extends`, `? super`, PECS, invariance, capture
4. `type-erasure` Erasure, bridge methods, no `new T()`, no generic arrays, heap pollution, @SafeVarargs
5. `generics-in-frameworks` Type tokens, TypeReference, ParameterizedTypeReference, Repository<T, ID>, Page<T>

### M12 Collections I: Lists, Iteration & Ordering
1. `collections-hierarchy` Collection/List/Set/Queue/Map map, choosing a collection
2. `arraylist-internals` Backing array, growth 1.5×, modCount, removal costs
3. `linkedlist-vector-stack` LinkedList, Vector, Stack, Arrays vs ArrayList vs LinkedList (roadmap)
4. `iterators-fail-fast` Iterator, ListIterator, ConcurrentModificationException, fail-fast vs fail-safe, removeIf
5. `comparable-comparator` Comparable vs Comparator (roadmap), comparing/thenComparing/nullsFirst
6. `collections-utility` Collections class, unmodifiable vs immutable (List.of, 9), copyOf (10), toList (16)

### M13 Collections II: Sets, Maps & Queues
1. `hashmap-internals` hash spreading, buckets, load factor, resize, Java 8 treeify (list → red-black tree) (roadmap)
2. `hashset-linked-tree` HashSet, LinkedHashSet, TreeSet (roadmap)
3. `linkedhashmap-lru` Insertion vs access order, removeEldestEntry, LRU cache
4. `treemap-navigable` Red-black trees, NavigableMap/Set, floor/ceiling/subMap
5. `special-maps` EnumMap, IdentityHashMap, WeakHashMap, Properties, Map API (8: merge, compute, getOrDefault)
6. `queues-deques` Queue, Deque, ArrayDeque, PriorityQueue (binary heap), BitSet
7. `sequenced-collections` SequencedCollection/Map (21), reversed views, complexity cheat sheet

---

## PART D · Functional & Modern Java

### M14 Lambdas & Functional Interfaces
1. `lambda-basics` Syntax, target typing, effectively final capture
2. `functional-interfaces` @FunctionalInterface, java.util.function (Predicate, Function, Consumer, Supplier, Bi*, primitive)
3. `method-references` Four kinds, constructor refs
4. `function-composition` andThen, compose, Predicate.and/or/not (11), currying
5. `lambdas-under-the-hood` invokedynamic, LambdaMetafactory, lambdas vs anonymous classes (roadmap)

### M15 Streams & Optional
1. `stream-pipeline` Sources, intermediate vs terminal, laziness, one-shot streams
2. `stream-operations` filter, map, flatMap, mapMulti (16), distinct, sorted, peek, limit, skip, takeWhile/dropWhile (9)
3. `reduce-collect` reduce identity/combiner, collect, toList (16)
4. `collectors-deep` groupingBy with downstream, partitioningBy, toMap merge, mapping, teeing (12), joining
5. `primitive-streams` IntStream/LongStream/DoubleStream, boxing cost, statistics
6. `parallel-streams` Spliterator, ForkJoin common pool, when parallel hurts
7. `stream-gatherers` Gatherers (24): windowFixed, windowSliding, fold, scan, custom gatherers
8. `optional` Optional API, orElse vs orElseGet, anti-patterns (fields, params)
9. `streams-interview-problems` 30 classic stream exercises (group, count, second highest, frequency …)

### M16 Date, Time, Text & Internationalisation
1. `java-time` LocalDate/Time, Instant, ZonedDateTime, OffsetDateTime, legacy Date/Calendar problems
2. `duration-period-zones` Duration vs Period, time zones & DST, Clock for testable time
3. `formatting-parsing` DateTimeFormatter, NumberFormat, MessageFormat
4. `regex` Pattern/Matcher, groups, named groups, lookarounds, catastrophic backtracking
5. `i18n` Locale, ResourceBundle, collation, UTF-8 by default (18)

### M17 Java Version by Version (8 → 27)
1. `java-8` Lambdas, streams, Optional, java.time, default methods, CompletableFuture, Nashorn, PermGen → Metaspace
2. `java-9-11` JPMS, JShell, factories, private interface methods, var, HttpClient, String API, ZGC/Epsilon, removed Java EE modules
3. `java-12-17` Switch expressions, text blocks, records, sealed, pattern instanceof, helpful NPE, strong encapsulation
4. `java-18-21` UTF-8 default, simple web server, virtual threads, record & switch patterns, sequenced collections, generational ZGC
5. `java-22-25` Unnamed variables, FFM API, stream gatherers, class-file API, flexible constructor bodies, module imports, compact source files, scoped values, AOT cache, compact object headers, Shenandoah generational
6. `java-26-27` 26: HTTP/3 client, lazy constants (preview), applet API removal, G1 throughput … 27: G1 default everywhere (JEP 523), compact headers default (534), post-quantum TLS (527), JFR redaction (536), still-preview features
7. `migration-guide` 8 → 11 → 17 → 21 → 25 migration: javax → jakarta, removed APIs, jdeps, OpenRewrite, preview policy

---

## PART E · I/O, Data Formats & Networking

### M18 I/O & NIO
1. `io-streams` Byte vs character streams, decorators, buffering
2. `files-paths` Path, Files (readString 11, lines, walk, find), attributes
3. `nio-channels-buffers` ByteBuffer, channels, direct buffers, memory-mapped files
4. `watch-zip-temp` WatchService, zip/jar streams, temp files, resource cleanup
5. `file-import-export` Large-file streaming, CSV import/export utility

### M19 Serialization & Data Formats
1. `java-serialization` Serializable, serialVersionUID, transient, Externalizable, custom readObject (roadmap)
2. `serialization-security` Deserialization attacks, filters (9/17), why records serialize safely
3. `json-jackson` ObjectMapper, annotations, tree model, polymorphic types, Jackson 3 changes
4. `xml-processing` DOM, SAX, StAX, JAXB, XXE prevention
5. `ids-and-protobuf` UUID (v4/v7), ULID, Snowflake IDs, Protobuf/Avro intro → kafka:serialization

### M20 Networking in Java
1. `sockets-tcp-udp` ServerSocket, Socket, DatagramSocket, a chat server
2. `nio-selectors` Non-blocking server with Selector (the idea behind Netty)
3. `http-client` HttpClient (11): sync, async, HTTP/2, HTTP/3 (26), timeouts, retries
4. `tls-keystores` TLS in Java, keystores/truststores, keytool, mTLS
5. `simple-web-server` jwebserver (18), embedded HTTP server, URL/URI

---

## PART F · Concurrency

### M21 Threads & Synchronization
1. `threads-basics` Process vs thread, Thread vs Runnable (roadmap), lifecycle states
2. `thread-control` sleep, join, interrupt, daemon threads, priorities, `Thread.sleep` vs `wait` (roadmap)
3. `synchronized` Methods vs blocks, object lock vs class lock (roadmap), reentrancy
4. `wait-notify` Guarded blocks, spurious wakeups, notify vs notifyAll, producer–consumer
5. `liveness` Deadlock, livelock, starvation, lock ordering, detecting with jstack
6. `threadlocal` ThreadLocal, InheritableThreadLocal, leaks in pools

### M22 The Java Memory Model
1. `visibility-reordering` CPU caches, reordering, why programs see stale data
2. `happens-before` JMM rules, volatile, synchronized, thread start/join edges
3. `safe-publication` final-field semantics, immutability, double-checked locking done right
4. `atomics-cas` AtomicInteger/Long/Reference, CAS loops, ABA, LongAdder
5. `varhandles-false-sharing` VarHandle access modes, false sharing, @Contended

### M23 java.util.concurrent
1. `locks` ReentrantLock, fairness, tryLock, Condition
2. `read-write-stamped` ReadWriteLock, StampedLock optimistic reads
3. `synchronizers` Semaphore, CountDownLatch, CyclicBarrier, Phaser, Exchanger
4. `concurrent-hashmap` CHM internals (Java 7 segments vs 8 CAS + bins), compute atomics
5. `concurrent-collections` CopyOnWrite*, ConcurrentSkipListMap, ConcurrentLinkedQueue
6. `blocking-queues` ArrayBlockingQueue, LinkedBlockingQueue, SynchronousQueue, DelayQueue, TransferQueue

### M24 Executors & Asynchronous Java
1. `executor-service` Executors, shutdown, invokeAll/Any, Future, Callable (roadmap)
2. `thread-pool-executor` Core/max size, queues, rejection policies, sizing formulas
3. `scheduled-executors` Fixed rate vs fixed delay, timers
4. `fork-join` Work stealing, RecursiveTask, common pool; ForkJoin vs ExecutorService vs CountDownLatch (roadmap link)
5. `completable-future` thenApply/Compose/Combine, allOf/anyOf, exception handling, timeouts, custom executors
6. `concurrency-vs-parallelism` Concurrency vs parallelism (roadmap), Amdahl’s law

### M25 Virtual Threads & Structured Concurrency
1. `virtual-threads` Loom, carriers, continuations, creating virtual threads (21)
2. `pinning` Pinning, synchronized fix in 24 (JEP 491), blocking I/O, thread-locals at scale
3. `structured-concurrency` StructuredTaskScope (preview → 27), joiners, cancellation
4. `scoped-values` ScopedValue (final 25) vs ThreadLocal
5. `testing-concurrency` jcstress, deterministic tests, thread dumps for virtual threads

---

## PART G · JVM Internals & Performance

### M26 Class Loading & Bytecode
1. `class-file-format` Constant pool, descriptors, javap -v walkthrough
2. `bytecode-instructions` Stack machine, invoke* family, invokedynamic
3. `class-loading` Loading, linking, initialization, lazy init, NoClassDefFoundError vs ClassNotFoundException
4. `classloader-hierarchy` Bootstrap/platform/app, delegation, custom & isolating classloaders
5. `class-file-api-cds` Class-File API (24), CDS, AOT cache (24–25)

### M27 Memory & Garbage Collection
1. `runtime-areas` Heap, stacks, metaspace, PC register, native stacks, code cache
2. `object-layout` Headers, compressed oops, compact object headers (25, default 27), JOL
3. `allocation` TLABs, escape analysis, scalar replacement
4. `reference-types` Strong, soft, weak, phantom, Cleaner (roadmap)
5. `gc-fundamentals` Mark/sweep/compact, generations, stop-the-world, safepoints
6. `gc-collectors` Serial, Parallel, G1, ZGC (generational), Shenandoah, Epsilon; choosing one
7. `gc-tuning-logs` -Xlog:gc, heap sizing, container-aware flags, pause vs throughput

### M28 JIT, Profiling & Troubleshooting
1. `jit-tiered` Interpreter, C1/C2, tiered compilation, inlining, deoptimization
2. `jmh-benchmarking` JMH, benchmark pitfalls
3. `jfr-jmc-profiling` JFR, JMC, async-profiler, VisualVM, JConsole, jcmd
4. `memory-leaks` Leak patterns, heap dumps, MAT, OOM investigation
5. `thread-dumps-cpu` Thread dumps, high CPU, lock contention diagnosis
6. `graalvm-native` GraalVM native image, CRaC, startup/footprint trade-offs

### M29 Reflection, Annotations, Proxies & Modules
1. `reflection` Class, Field, Method, Constructor, setAccessible, performance
2. `annotations` Retention, targets, repeatable, custom annotations, meta-annotations
3. `annotation-processing` Processors, code generation (how Lombok/MapStruct work)
4. `dynamic-proxies` java.lang.reflect.Proxy, InvocationHandler, CGLIB/ByteBuddy, proxy limitations
5. `method-handles` MethodHandles, VarHandles, ServiceLoader
6. `jpms-modules` module-info, requires/exports/opens, --add-opens, jlink
7. `agents-ffm` Java agents & instrumentation, FFM API (22) vs JNI

---

## PART H · Engineering Practice

### M30 Build Tools & Dependencies
1. `maven-basics` POM, coordinates, lifecycle, phases vs goals, `mvn clean install` (roadmap)
2. `maven-dependencies` Scopes, transitive deps, exclusions, conflicts, BOMs, dependencyManagement
3. `maven-advanced` Plugins, profiles, multi-module, settings.xml, repositories, Artifactory/Nexus (roadmap)
4. `gradle` Kotlin DSL, tasks, configurations, wrapper, build cache
5. `supply-chain` Reproducible builds, dependency locking, SBOM, OWASP dependency-check, signing

### M31 Testing
1. `test-pyramid` Unit/integration/system/acceptance, what each proves
2. `junit5` Lifecycle, assertions, parameterized, nested, dynamic tests, extensions
3. `assertj` Fluent assertions, soft assertions
4. `mockito` Mocks, stubs, spies, verification, captors, static mocks, when not to mock
5. `tdd` Red-green-refactor on a real feature, test data builders, Object Mother
6. `coverage-mutation` JaCoCo, PIT mutation testing, ArchUnit, property-based (jqwik)
7. `testing-hard-things` Time, randomness, files, concurrency, flaky-test hunting

### M32 Clean Code & SOLID
1. `solid` SRP, OCP, LSP, ISP, DIP with Java refactors
2. `design-principles` DRY, KISS, YAGNI, separation of concerns, Effective Java highlights
3. `code-smells-refactoring` Smells catalogue and refactoring moves
4. `clean-hexagonal` Layered, clean and hexagonal architecture in Java packages

### M33 Design Patterns in Java (all 23 GoF + enterprise)
- 33a Creational: `dp-singleton` (6 implementations incl. enum, Bill Pugh, DCL), `dp-factory-method`, `dp-abstract-factory`, `dp-builder`, `dp-prototype`
- 33b Structural: `dp-adapter`, `dp-bridge`, `dp-composite`, `dp-decorator`, `dp-facade`, `dp-flyweight`, `dp-proxy`
- 33c Behavioural I: `dp-chain`, `dp-command`, `dp-interpreter`, `dp-iterator`, `dp-mediator`, `dp-memento`
- 33d Behavioural II: `dp-observer`, `dp-state`, `dp-strategy`, `dp-template-method`, `dp-visitor`
- 33e Enterprise & JDK: `dp-enterprise` (Repository, Unit of Work, DTO, Service Layer, Specification, Front Controller), `dp-in-jdk-spring` (where the JDK and Spring use each pattern)
(theory cross-link → py:creational-patterns etc.; Java code is complete here)

### M34 Data Structures & Algorithms in Java (two modules)
- 34a Foundations: `big-o`, `arrays-hashing`, `two-pointers`, `sliding-window`, `prefix-sums`, `binary-search`, `sorting-algorithms` (bubble, selection, insertion, merge, quick, heap, counting), `linked-lists`, `stacks-queues-monotonic`, `recursion`
- 34b Advanced: `trees-bst`, `heaps-top-k`, `tries`, `graphs-bfs-dfs`, `topo-sort-shortest-paths`, `union-find`, `backtracking`, `dynamic-programming` (1-D, 2-D, knapsack, LIS, LCS), `greedy-intervals`, `applied-structures` (LRU, rate limiter, ring buffer, consistent hashing)
- ➕ Each lesson lists the roadmap’s DSA tab problems + its own LeetCode-style set.

### M35 Classic Java Coding Questions (roadmap “SBC All Coding Questions” + “Coding”)
1. `coding-numbers` Palindrome, prime, Armstrong, perfect, strong, automorphic, Harshad, abundant, GCD/LCM, factorial, Fibonacci, power, digits …
2. `coding-number-systems` Binary/octal/decimal conversions, number to words
3. `coding-arrays` Smallest/largest, second largest, rotate (block swap), frequency, duplicates, equilibrium, symmetric pairs, rank replace, sort by frequency …
4. `coding-strings` Reverse, anagram, vowels, frequency, non-repeating, wildcard match, duplicates, largest word, reverse words …
5. `coding-sorting` Bubble, selection, insertion, quick, merge from scratch
6. `coding-with-streams` The same problems solved with streams (interview favourite)
(every program verified; each lesson’s bank is ~45 extra coding tasks)

---

## PART I · Data Access

### M36 Databases from Java
1. `db-fundamentals-recap` RDBMS, keys, normalization, ACID: quick recap → sql:what-is-a-database, sql:first-normal-form, sql:acid, sql:isolation-levels
2. `jdbc-deep` DriverManager vs DataSource, Connection/Statement/PreparedStatement/CallableStatement, ResultSet types, metadata → sql:jdbc
3. `jdbc-transactions-batch` Auto-commit, savepoints, isolation from JDBC, batch inserts, generated keys, SQL injection (→ sql:capstone-sql-injection)
4. `connection-pooling` HikariCP internals, pool sizing formula, leak detection
5. `postgres-mysql-for-java` PostgreSQL vs MySQL differences that matter to Java (JSONB, MVCC, locking, sequences, types) → sql:mvcc
6. `jooq-mybatis-jdbc-client` Alternatives: Spring JdbcClient, jOOQ, MyBatis, Spring Data JDBC

### M37 JPA & Hibernate
1. `jpa-entities` Entities, ids & generators, column mapping, embeddables → sql:jpa-hibernate
2. `persistence-context` EntityManager, lifecycle states (transient, managed, detached, removed), dirty checking, flush vs commit
3. `relationships` 1:1, 1:N, N:1, M:N, owning vs inverse side, mappedBy, join tables
4. `cascade-orphan-fetch` Cascade types, orphanRemoval, LAZY vs EAGER (roadmap), proxies, LazyInitializationException
5. `n-plus-one` N+1 detection and fixes: join fetch, entity graphs, batch size, DTO projections → rest:n-plus-one
6. `querying` JPQL, HQL, Criteria API, native queries, projections, pagination
7. `inheritance-mapping` SINGLE_TABLE, JOINED, TABLE_PER_CLASS, @MappedSuperclass
8. `caching-locking` L1/L2 cache, query cache, optimistic (@Version) vs pessimistic locks → rest:optimistic-locking
9. `hibernate-performance` Batching, statement logging, stateless sessions, bytecode enhancement, Hibernate 6/7 notes

### M38 NoSQL, Cache & Search from Java
1. `nosql-landscape` Document, key-value, wide-column, graph → sql:nosql-types, sys:… (data models)
2. `redis-java` Data types, TTL, persistence, Lettuce/Jedis/Redisson, caching patterns, stampede, distributed locks, Streams, Pub/Sub
3. `mongodb-java` Documents, BSON, CRUD, aggregation, indexes, Spring Data MongoDB, modelling trade-offs
4. `elasticsearch-java` Inverted index, analyzers, relevance, aggregations, Java client
5. `cassandra-dynamodb` Partition keys, query-first modelling, Java drivers, polyglot persistence

---

## PART J · Spring

### M39 Servlets & Jakarta EE
1. `servlet-api` HttpServlet, request/response, lifecycle
2. `web-containers` Tomcat/Jetty/Undertow, embedded vs WAR, thread-per-request model
3. `filters-listeners-sessions` Filters, listeners, cookies, HttpSession
4. `jakarta-ee-map` Servlet, CDI, JAX-RS, JPA, Bean Validation, MicroProfile; javax → jakarta
5. `server-side-rendering` JSP and Thymeleaf basics, form handling

### M40 Spring Core & IoC
1. `ioc-di` Inversion of control, DI types, why constructor injection
2. `application-context` BeanFactory vs ApplicationContext, bean definitions, startup sequence
3. `stereotypes-scanning` @Component/@Service/@Repository/@Controller, component scanning (roadmap)
4. `java-config` @Configuration, @Bean, full vs lite mode, @Import
5. `autowiring-qualifiers` @Autowired, @Qualifier, @Primary, collections of beans, Optional deps (roadmap)
6. `bean-scopes` Singleton (default) vs prototype, request/session, scoped proxies, prototype-in-singleton problem (roadmap)
7. `bean-lifecycle` Instantiation → population → Aware → BPP → init → destroy; @PostConstruct/@PreDestroy
8. `post-processors-events` BeanPostProcessor, BeanFactoryPostProcessor, ApplicationEvents
9. `environment-profiles` Environment, @Value, property sources, profiles, SpEL
10. `circular-deps-debugging` Circular dependencies, conditions report, reading startup failures

### M41 Spring Boot
1. `boot-basics` Initializr, starters (roadmap list), @SpringBootApplication decomposed
2. `auto-configuration` How auto-config works (convention over configuration), @Conditional*, AutoConfiguration.imports, writing your own starter
3. `externalized-config` application.properties/yml (port, datasource…) (roadmap), precedence order, profiles, @ConfigurationProperties, validation
4. `boot-startup` SpringApplication run sequence, runners, logging, DevTools, startup diagnostics
5. `packaging-deploy` Executable & layered JARs, Buildpacks, Jib, AOT processing, native images
6. `actuator` Endpoints, health groups, info, metrics, securing actuator
7. `boot-migration` Boot 2 → 3 → 4 migration (jakarta, Spring Framework 7, Jackson 3, null-safety/JSpecify), Docker Compose & Testcontainers dev services

### M42 Spring MVC & REST Engineering (HTTP theory → rest course)
1. `dispatcher-servlet` Request lifecycle: DispatcherServlet, HandlerMapping, HandlerAdapter, ViewResolver
2. `controllers-mappings` @RestController, @GetMapping … (roadmap), path variables, params, headers, bodies → rest:http-methods
3. `message-converters` Jackson converters, content negotiation → rest:content-negotiation
4. `responses-status` ResponseEntity, status codes (200/201/404/409/5xx, roadmap) → rest:status-codes
5. `dtos-mapping` DTOs, records, MapStruct, layering
6. `validation` Bean Validation, @Valid vs @Validated, custom & cross-field constraints, groups, method validation → rest:validation
7. `error-handling` @ExceptionHandler, @RestControllerAdvice, ProblemDetail (RFC 9457) → rest:error-format
8. `pagination-sorting` Pageable, Slice, keyset pagination → rest:pagination
9. `api-versioning` Spring Framework 7 API versioning → rest:versioning
10. `filters-interceptors` Filters vs HandlerInterceptors vs argument resolvers vs AOP
11. `cors-multipart-async` CORS config, file upload/download, async requests, SSE
12. `http-clients` RestTemplate (legacy), RestClient, WebClient, HTTP interface clients
13. `openapi-springdoc` springdoc-openapi, Swagger UI → rest:openapi
14. `idempotency-etags` Idempotency keys, ETags, conditional requests → rest:idempotency-keys, rest:conditional-requests

### M43 Spring Data, Transactions, Caching & Migrations
1. `spring-data-repositories` CrudRepository vs JpaRepository (roadmap), PagingAndSorting, repository proxies → sql:spring-data-jpa
2. `query-methods` Derived queries, @Query, native, @Modifying, projections (interface, class, dynamic)
3. `specifications-auditing` Specifications, Querydsl, Query by Example, auditing
4. `transactional-deep` @Transactional: propagation (7 kinds), isolation, rollback rules, readOnly, timeouts
5. `transaction-pitfalls` Proxy self-invocation, private methods, checked exceptions, transaction boundaries, open-session-in-view
6. `migrations` Flyway and Liquibase, expand-contract migrations → sql:liquibase-flyway
7. `multiple-datasources` Multiple DataSources, read/write routing, multi-tenancy
8. `spring-cache` @Cacheable/@CachePut/@CacheEvict, Caffeine & Redis back ends, key design → sys caching
9. `spring-data-redis-mongo` Spring Data Redis & MongoDB

### M44 Spring Security & Identity (protocol theory → rest course)
1. `security-architecture` DelegatingFilterProxy, FilterChainProxy, SecurityFilterChain, SecurityContext
2. `authentication` AuthenticationManager, providers, UserDetailsService, PasswordEncoder (bcrypt/argon2)
3. `authorization` URL rules, roles vs authorities, method security (@PreAuthorize), domain object security
4. `sessions-csrf-cors` Sessions, CSRF, CORS in Security, security headers → rest:cors
5. `jwt-resource-server` JWT structure, access/refresh tokens, rotation, revocation, resource server → rest:jwt
6. `oauth2-oidc` OAuth 2.0 & OIDC, Authorization Code + PKCE, client credentials, OAuth2 login/client → rest:oauth2
7. `authorization-server` Spring Authorization Server, Keycloak, SSO
8. `enterprise-auth` LDAP, Active Directory, SAML 2.0, mTLS service identity
9. `mfa-passkeys` MFA, one-time tokens, passkeys/WebAuthn (Spring Security 6.4+/7)
10. `security-testing` @WithMockUser, testing JWT and method security
11. `owasp-java` OWASP Top 10 in Spring apps, secrets (Vault), rate limiting (Bucket4j) → rest:owasp-api, rest:injection

### M45 Spring AOP, Events, Scheduling & Async
1. `aop-concepts` Aspects, join points, pointcuts, advice types (roadmap AOP: logging, security, tx)
2. `aop-proxies` JDK vs CGLIB proxies, self-invocation, AspectJ weaving
3. `aop-real-uses` Logging, auditing, metrics, custom annotations
4. `scheduling` @Scheduled, cron, fixed rate/delay, TaskScheduler, Quartz, ShedLock
5. `async` @Async, executors, CompletableFuture, error handling, virtual threads in Boot
6. `events` ApplicationEvents, @TransactionalEventListener, Spring Modulith events
7. `retry-resilience-spring` Spring Framework 7 @Retryable/@ConcurrencyLimit, Spring Retry, backoff → rest:timeouts-retries

### M46 Testing Spring Applications
1. `spring-test-basics` @SpringBootTest, context caching, @MockitoBean (replaces @MockBean)
2. `test-slices` @WebMvcTest, @DataJpaTest, @JsonTest, @RestClientTest
3. `mockmvc-clients` MockMvc, MockMvcTester, WebTestClient, RestTestClient
4. `testcontainers` Postgres, Kafka, Redis, service connections
5. `wiremock-contracts` WireMock, Spring Cloud Contract, Pact → rest:contract-testing
6. `performance-tests` JMeter, Gatling, k6 → rest:load-testing

### M47 Reactive Spring
1. `reactive-streams` Publisher/Subscriber/Subscription, backpressure, Flow API (9)
2. `reactor-operators` Mono, Flux, map/flatMap/concatMap, zip, merge, error operators
3. `schedulers-context` Schedulers, context propagation, debugging, StepVerifier
4. `webflux` WebFlux, Reactor Netty, functional endpoints, WebClient
5. `r2dbc` Reactive data access
6. `reactive-vs-virtual-threads` MVC vs WebFlux vs virtual threads: when to use which

---

## PART K · Distributed Systems & Integration

### M48 Microservices & DDD in Java
1. `distributed-fundamentals` Fallacies, CAP/PACELC, consistency, clocks, consensus → sys (m06–m09 lessons)
2. `monolith-to-microservices` Monolith, modular monolith (Spring Modulith), microservices, anti-patterns
3. `ddd-tactical-java` Entities, value objects (records), aggregates, domain events, repositories in Java
4. `ddd-strategic` Bounded contexts, context maps, anti-corruption layer, Conway’s law
5. `saga-outbox-cqrs-java` Saga (orchestration/choreography), outbox, CQRS, event sourcing in Spring → kafka:outbox, kafka:sagas, kafka:event-sourcing-cqrs
6. `service-contracts` Versioning, compatibility, consumer-driven contracts, service mesh awareness

### M49 Spring Cloud
1. `api-gateway` Spring Cloud Gateway: routes, predicates, filters, rate limiting → rest:api-gateway
2. `discovery-config` Eureka/Consul, Config Server, refresh, Kubernetes-native alternatives
3. `client-load-balancing` Spring Cloud LoadBalancer, OpenFeign vs HTTP interface clients
4. `resilience4j` Circuit breaker, retry, timeout, bulkhead, rate limiter, fallbacks
5. `spring-cloud-stream-contract` Spring Cloud Stream, Contract, Kubernetes, Vault

### M50 Messaging: JMS, RabbitMQ & Kafka
1. `messaging-fundamentals` Queues vs topics, competing consumers, acks, redelivery, poison messages, DLQ
2. `jms-artemis` JMS API, ActiveMQ Artemis, Spring JMS
3. `rabbitmq-amqp` Exchanges (direct/topic/fanout/headers), bindings, quorum queues, streams, Spring AMQP, retries + DLQ
4. `spring-kafka` KafkaTemplate, @KafkaListener, containers, error handlers, retry topics, transactions → kafka:* (internals)
5. `kafka-streams-java` Kafka Streams in Java code → kafka:streams-basics
6. `choosing-broker` RabbitMQ vs Kafka vs SQS/SNS → kafka:kafka-vs-queues

### M51 API Styles beyond REST
1. `grpc-java` Protobuf, stubs, streaming, deadlines, error model → rest:grpc
2. `graphql-spring` Schema, resolvers, DataLoader, pagination, security, federation → rest:graphql
3. `websockets-stomp` WebSocket, STOMP, SockJS, scaling with Redis/Kafka, SSE → rest:websockets-sse
4. `soap-legacy` SOAP, WSDL, JAX-WS, CXF (legacy integration awareness)

### M52 Batch & Enterprise Integration
1. `spring-batch` Jobs, steps, chunk vs tasklet, readers/processors/writers, JobRepository
2. `batch-advanced` Restartability, skip/retry, partitioning, scheduling, CSV/Excel imports (Apache POI)
3. `eip-patterns` Channels, routers, filters, translators, aggregators, splitters, request-reply
4. `spring-integration-camel` Spring Integration and Apache Camel

---

## PART L · Production, Cloud & Security

### M53 Observability
1. `logging` SLF4J, Logback/Log4j2, levels, structured JSON logs, MDC & correlation IDs
2. `metrics-micrometer` Micrometer, Actuator metrics, Prometheus, Grafana, alerting
3. `tracing-otel` OpenTelemetry, Micrometer Tracing, trace/span IDs, Jaeger/Zipkin/Tempo
4. `slos-alerting` SLI/SLO/SLA, error budgets → rest:slos-monitoring

### M54 Containers & Kubernetes for Java
1. `dockerize-spring` Dockerfile for Boot, layered jars, Jib, Buildpacks → docker:multi-stage, docker:dockerfile-basics
2. `jvm-in-containers` Container-aware JVM, MaxRAMPercentage, CPU limits, graceful shutdown
3. `kubernetes-core` Pods, Deployments, ReplicaSets, Services, Ingress/Gateway API, namespaces → docker:intro-kubernetes
4. `kubernetes-config` ConfigMaps, Secrets, volumes, StatefulSets, Jobs/CronJobs, DaemonSets
5. `probes-scaling` Liveness/readiness/startup probes with Actuator, requests/limits, HPA/VPA
6. `helm-rbac` Helm charts, RBAC, network policies, rolling updates & rollbacks

### M55 CI/CD, IaC & Release Engineering
1. `ci-pipelines` GitHub Actions / Jenkins / GitLab for Maven & Gradle, caching, test reports → docker:ci-cd-docker
2. `quality-gates` SonarQube, static analysis (SpotBugs, PMD, Checkstyle, Error Prone), artifact repos
3. `deployment-strategies` Blue-green, canary, rolling, feature flags, rollback → rest:deployments
4. `terraform` Providers, resources, state, modules, plan/apply
5. `gitops` Argo CD, Flux

### M56 AWS for Java Developers (+ Azure/GCP awareness)
1. `aws-foundations` IAM, VPC, subnets, security groups, regions/AZs
2. `aws-compute` EC2, ECS/Fargate, EKS, Lambda (Java SnapStart), Elastic Beanstalk
3. `aws-data` S3, RDS/Aurora, DynamoDB, ElastiCache
4. `aws-messaging` SQS, SNS, EventBridge, MSK
5. `aws-ops-security` CloudWatch, CloudTrail, Secrets Manager, Parameter Store, KMS
6. `aws-sdk-spring-cloud-aws` AWS SDK for Java 2.x, Spring Cloud AWS
7. `multi-cloud-awareness` Azure and GCP equivalents table, HA/DR, cost

### M57 Performance & Reliability Engineering
1. `perf-method` Latency, throughput, saturation, tail latency, USE/RED → sys:latency-percentiles
2. `tuning-the-stack` DB plans, pool sizes, HTTP client pools, caching, batching, compression
3. `load-testing-capacity` Load tests, capacity planning, bottleneck analysis
4. `production-readiness` Health checks, graceful shutdown, timeouts, retries, idempotency, runbooks, incident response → sys (reliability patterns)

### M58 Security Engineering in Java
1. `secure-coding` Input validation, output encoding, injection, deserialization, SSRF, path traversal
2. `jca-crypto` JCA/JCE: hashing, HMAC, AES-GCM, RSA/EC, KeyStore, SecureRandom, PQC (27)
3. `secrets-supply-chain` Secrets handling, dependency scanning, SBOM, signing
4. `threat-modelling` STRIDE, trust boundaries, Zero Trust, RBAC/ABAC, audit trails

---

## PART M · AI for Java Developers (concepts → ai course)

### M59 Spring AI
1. `llm-basics-for-java` Tokens, context, embeddings, temperature: just enough → ai (LLM foundations)
2. `chatclient` ChatModel, ChatClient, prompts, templates, providers (OpenAI, Anthropic, Bedrock, Ollama)
3. `structured-output` Entity mapping, JSON schema, validation
4. `advisors-memory` Advisors, chat memory, conversation history
5. `tool-calling` @Tool, tool permissions, human approval
6. `embeddings-vectorstore` EmbeddingModel, VectorStore, pgvector, document readers/transformers
7. `rag-spring-ai` RAG pipeline with citations, access control, evaluation → ai (RAG core)
8. `mcp-java` MCP Java SDK, Spring AI MCP server & client
9. `ai-observability-eval` Observability, token/cost tracking, evaluators, guardrails, prompt-injection defence → ai (security/eval)

### M60 LangChain4j & Agents in Java
1. `langchain4j-basics` AiServices, chat memory, tools
2. `langchain4j-rag` Ingestion, retrievers, reranking
3. `java-agents` Agent loops, workflows vs agents, multi-agent, human-in-the-loop in Java → ai (agents)
4. `ai-assisted-dev` Using AI coding tools responsibly: review, tests, verifying claimed APIs

---

## PART N · Design & Architecture

### M61 Low-Level Design in Java: Foundations
1. `lld-approach` Requirements → entities → relationships → class diagram → code (→ sys:lld-interview-framework)
2. `uml-java` Class, sequence, state, activity diagrams mapped to Java
3. `lld-concurrency-java` Thread-safe components: LRU cache, rate limiter, thread pool, logger, pub-sub in Java

### M62 LLD Case Studies in Java (roadmap list + doc list)
Tic-tac-toe · Chess · Snake & Ladders · Parking Lot · BookMyShow · Elevator · Hotel booking (OYO) · Flight booking
(MakeMyTrip) · Food ordering (Swiggy/Zomato) · Cab booking (Uber) · Notification service · Splitwise · Customer issue
resolution · Order & inventory management · Meeting scheduler · Library · ATM · Vending machine · Shopping cart &
payments — one lesson each, full Java implementation with tests (→ matching sys:lld-* lesson for the walkthrough)

### M63 High-Level Design for Java Engineers
1. `hld-for-java` How HLD components map to Java/Spring tech (→ sys m01–m13)
2. `building-blocks-java` Consistent hashing, Bloom filter, Snowflake IDs, token bucket implemented in Java
3. `hld-roadmap-designs` Roadmap HLD list (ticket booking, URL shortener, chat, payment gateway, ad-click aggregator, distributed cache, news feed, rate limiter, webhooks, trending hashtags) → links to sys designs + Java/Spring stack choices
4. `enterprise-architecture` Application/data/security architecture, governance → sys (operations & architecture)

---

## PART O · Ecosystem & Interview Mastery

### M64 Beyond Spring: the Wider Java Ecosystem
1. `quarkus-micronaut-helidon` Cloud-native frameworks compared
2. `lombok-mapstruct` Lombok trade-offs, MapStruct
3. `kotlin-interop` Kotlin on the JVM and Java interop
4. `netty-vertx` Low-level async networking
5. `reports-desktop` Apache POI, JasperReports, JavaFX/Swing awareness

### M65 Java Interview Mastery
1. `interview-core-java` 150 rapid-fire core Java Q&As (roadmap Java Topics list included verbatim as topics)
2. `interview-collections-concurrency` Collections + multithreading Q&As
3. `interview-jvm` JVM, GC, memory Q&As
4. `interview-spring` Spring/Boot/Data/Security Q&As (roadmap Spring Boot tab)
5. `interview-tricky-output` 100 predict-the-output puzzles
6. `interview-microservices-system` Microservices & design Q&As
7. `interview-cs-core` OS, CN, DBMS questions (roadmap CS core tab)
8. `career-portfolio` Portfolio, resume evidence, staying current (v2 ch.74)

---

## Guided projects (Projects tab, 40–60 steps each, like Fanout)
P1 Employee management (core Java, collections, JDBC) · P2 Employee REST API (Boot, JPA, validation, OpenAPI, tests) ·
P3 Auth service (Security, JWT, refresh tokens, OAuth2) · P4 E-commerce monolith (Redis, idempotent payments, Docker) ·
P5 Microservices commerce (Gateway, Kafka, outbox, saga, Resilience4j, tracing, K8s) · P6 AI knowledge assistant
(Spring AI, pgvector RAG, citations) · P7 Capstone: enterprise timesheet platform (all of it, deployed with runbooks)

## Size (target)
65 modules · ~450 lessons · 13–15 steps each · ~20,000 Test Yourself questions · 7 guided projects ·
Playground (offline JVM) · step-through visualizer · version tracker · cheat sheets.

## Additions beyond the two documents (➕)
OS internals for interviews, floating point & encoding lessons, the full switch/pattern-matching evolution, Gatherers,
Java 26/27 coverage (verified against JEP lists), JMM chapter of its own, JIT/JMH/JFR troubleshooting module, class-file API,
FFM, ScopedValue, compact object headers, a full classic-coding-questions module from the roadmap, 100 output puzzles,
crypto (JCA) and post-quantum TLS, Spring Framework 7 / Boot 4 specifics (API versioning, built-in retry, JSpecify, Jackson 3).
