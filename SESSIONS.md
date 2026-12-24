# Session queue: Bytecode (Java course)

**How to run a session.** Open a **new** session (never continue an old one) with the working folder
`C:\Users\tgpra\Documents\learn-java` and paste this one line. It is always the same line:

> Java course: read BUILD_PLAN.md and do the next unticked session in SESSIONS.md.

The session reads only BUILD_PLAN.md, this file, STYLE.md and the syllabus lines for its modules. It does the work, verifies,
commits and pushes, then ticks its line here. Run sessions **in order**, one at a time. Any session may stop early and leave a
`⏸ partial: <what remains>` note on its line. The next run of the same line finishes it before moving on.

Model hint: **O** = use Opus (engine, hard internals, Spring), **S** = Sonnet is fine. Lesson counts are approximate.

## Setup
- [x] **S01** · O · Engine T1: repo skeleton (copy from learn-python / learn-system-design), CheerpJ 5 playground (compile + run + stdin + Stop),
  paste-your-output box, JDK badges, Java highlighter, tools (check.mjs, checktests.mjs, verify-java.mjs, hub-link check),
  **STYLE.md** (one model step, one model question of each kind, code conventions), one prototype lesson end to end, checked in Chrome. Commit locally only (the GitHub repo is created in S02).
- [x] **S02** · O · Visualizer T2 (JDI tracer → JSON, replay viewer) + publish early: GitHub repo learn-java (via Chrome), Pages,
  shared hub sign-in (lock-sites.mjs), hub card “Bytecode” with module count 0 → updated by every later session.

## Tier 1: what interviews test (about 3 weeks)
- [x] **S03** · S · M01–M02 Computers & the Java platform (16; `stack-heap-references` already written in S01) · done 2026-12-18
- [x] **S04** · S · M04–M05 Types, operators, control flow, methods (13) · done 2026-12-18
- [x] **S05** · S · M06–M07 Arrays & strings, classes & objects (17) · done 2026-12-18
- [x] **S06** · O · M08–M09 OOP in depth, enums/records/sealed/patterns (14) · done 2026-12-18
- [x] **S07** · S · M10–M12 Exceptions, generics, collections I (17) · done 2026-12-18
- [x] **S08** · O · M13–M14 Collections II (HashMap internals …), lambdas (12) · done 2026-12-18
- [x] **S09** · S · M15–M16 Streams & Optional, date/time/regex/i18n (14) · done 2026-12-18
- [x] **S10** · O · M17–M18 Java 8 → 27 version by version, I/O & NIO (12) · done 2026-12-19
- [x] **S11** · S · M19–M21 Serialization & formats, networking, threads & synchronization (16) · done 2026-12-19
- [x] **S12** · O · M22–M24 Java Memory Model, java.util.concurrent, executors & CompletableFuture (17) · done 2026-12-19
- [x] **S13** · O · M25–M27 Virtual threads & structured concurrency, class loading & bytecode, memory & GC (17) · done 2026-12-19
- [x] **S14** · O · M28–M29 JIT/profiling/troubleshooting, reflection/annotations/proxies/modules (13) · done 2026-12-19
- [x] **S15** · O · M39–M40 Servlets & Jakarta EE, Spring Core & IoC (15) · done 2026-12-19
- [x] **S16** · O · M41 + M42 lessons 1–7 Spring Boot, Spring MVC part 1 (14) · done 2026-12-19
- [x] **S17** · O · M42 lessons 8–14 + M43 Spring MVC part 2, Spring Data & transactions (16) · done 2026-12-22
- [x] **S18** · O · M44 Spring Security & identity (11) · done 2026-12-22
- [x] **S19** · O · M45–M46 AOP/events/scheduling/async, testing Spring (13) · done 2026-12-22
- [x] **S20** · O · M59–M60 Spring AI, LangChain4j & agents (13) · done 2026-12-22
- [x] **S21** · S · M33a–c Design patterns: creational, structural, behavioural I (18) · done 2026-12-22
- [x] **S22** · S · M33d–e + M32 + M30 Behavioural II & enterprise patterns, SOLID, Maven/Gradle (16) · done 2026-12-22
- [x] **S23** · S · M35 + M65 Classic coding questions, interview mastery (14) · done 2026-12-22

## Tier 2: everything else (about 2–3 weeks)
- [x] **S24** · S · M31 + M36 Testing, databases from Java/JDBC (13) · done 2026-12-22
- [x] **S25** · O · M37–M38 JPA & Hibernate, NoSQL/cache/search from Java (14) · done 2026-12-22
- [x] **S26** · S · M34a + M61 DSA foundations, LLD foundations (13) · done 2026-12-22
- [x] **S27** · S · M34b + M63 DSA advanced, HLD for Java engineers (14) · done 2026-12-22
- [x] **S28** · S · M62 LLD case studies 1–10 (10) · done 2026-12-22
- [x] **S29** · S · M62 case studies 11–19 + M47 reactive Spring (15) · done 2026-12-23
- [x] **S30** · O · M48–M50 Microservices & DDD, Spring Cloud, messaging (17) · done 2026-12-23
- [x] **S31** · S · M51–M53 + M57 API styles, batch & EIP, observability, performance & reliability (16) · done 2026-12-23
- [x] **S32** · S · M54–M55 + M58 Containers & Kubernetes, CI/CD & IaC, security engineering (15) · done 2026-12-23
- [x] **S33** · S · M56 + M64 + M03 AWS, wider ecosystem, Git & Linux (18) · done 2026-12-24

## Guided projects & finish
- [x] **S34** · O · Projects engine + P1 Employee management + P2 Employee REST API (102 steps, 58 tasks) · done 2026-12-24
- [x] **S35** · O · P3 Auth service + P4 E-commerce monolith (103 steps, 66 tasks) · done 2026-12-24
- [x] **S36** · O · P5 Microservices commerce + P6 AI knowledge assistant (96 steps, 65 tasks) · done 2026-12-24
- [x] **S37** · O · P7 Capstone timesheet platform (56 steps, 40 tasks) + final examiner pass in Chrome (every Part), hub counts, Fanout hub-index refresh · done 2026-12-24

## Animated scenes (hand-made, one per lesson step)
Every step already moves (automatic beats from its own data, S38). These sessions replace that with scenes that show the idea itself,
in the style of M05: `js/plays/<module>.js`, rules in STYLE.md “Animated scenes”. Done when `checkplays.mjs` and `walkplays.js` report 0 problems.
- [x] **S38** · O · Player engine, automatic beats for every step, Visualizer playback, M05 by hand (72 steps, 58 scenes) · done 2026-12-24
- [x] **S39** · O · Scenes for M01 How Computers Run Programs + M02 The Java Platform & Toolchain (16 lessons) · done 2026-12-24
- [x] **S40** · O · Scenes for M03 Git & the Command Line for Java Developers + M04 Types, Variables & Operators (13 lessons) · done 2026-12-24
- [x] **S41** · O · Scenes for M06 Arrays & Strings + M07 Classes & Objects (17 lessons) · done 2026-12-24
- [x] **S42** · O · Scenes for M08 OOP in Depth + M09 Enums, Records, Sealed Types & Wrappers (14 lessons) · done 2026-12-24
- [x] **S43** · O · Scenes for M10 Exceptions + M11 Generics + M12 Collections I: Lists, Iteration & Ordering (17 lessons) · done 2026-12-24
- [x] **S44** · O · Scenes for M14 Lambdas & Functional Interfaces (5 lessons; M13 done early, 2026-12-24) · done 2026-12-24
- [x] **S45** · O · Scenes for M15 Streams & Optional + M16 Date, Time, Text & Internationalisation (14 lessons) · done 2026-12-24
- [x] **S46** · O · Scenes for M17 Java Version by Version + M18 I/O & NIO (12 lessons; M19 done early, 2026-12-24) · done 2026-12-24
- [x] **S47** · O · Scenes for M20 Networking in Java + M21 Threads & Synchronization + M22 The Java Memory Model (16 lessons) · done 2026-12-24
- [x] **S48** · O · Scenes for M23 java.util.concurrent + M24 Executors & Asynchronous Java + M25 Virtual Threads & Structured Concurrency (17 lessons) · done 2026-12-24
- [x] **S49** · O · Scenes for M26 Class Loading & Bytecode + M27 Memory & Garbage Collection (12 lessons) · done 2026-12-24
- [x] **S50** · O · Scenes for M28 JIT, Profiling & Troubleshooting + M29 Reflection, Annotations, Proxies & Modules (13 lessons) · done 2026-12-24
- [x] **S51** · O · Scenes for M30 Build Tools & Dependencies + M31 Testing + M32 Clean Code & SOLID (16 lessons) · done 2026-12-24
- [x] **S52** · O · Scenes for M33a Design Patterns in Java: Creational + M33b Design Patterns in Java: Structural (12 lessons) · done 2026-12-24
- [x] **S53** · O · Scenes for M33c Design Patterns in Java: Behavioural I + M33d Design Patterns in Java: Behavioural II + M33e Design Patterns in Java: Enterprise & JDK (13 lessons) · done 2026-12-24
- [x] **S54** · O · Scenes for M34a Data Structures & Algorithms in Java: Foundations (10 lessons) · done early, 2026-12-24
- [x] **S55** · O · Scenes for M35 Classic Java Coding Questions (6 lessons; M34b done early, 2026-12-24) · done 2026-12-24
- [x] **S56** · O · Scenes for M36 Databases from Java + M37 JPA & Hibernate (15 lessons) · done 2026-12-24
- [x] **S57** · O · Scenes for M38 NoSQL, Cache & Search from Java + M39 Servlets & Jakarta EE (10 lessons) · done 2026-12-24
- [x] **S58** · O · Scenes for M40 Spring Core & IoC + M41 Spring Boot (17 lessons) · done 2026-12-24
- [x] **S59** · O · Scenes for M42 Spring MVC & REST Engineering (14 lessons) · done 2026-12-24
- [x] **S60** · O · Scenes for M43 Spring Data, Transactions, Caching & Migrations (9 lessons) · done 2026-12-24
- [x] **S61** · O · Scenes for M44 Spring Security & Identity (11 lessons) · done 2026-12-24
- [x] **S62** · O · Scenes for M45 Spring AOP, Events, Scheduling & Async + M46 Testing Spring Applications (13 lessons) · done 2026-12-24
- [x] **S63** · O · Scenes for M47 Reactive Spring + M48 Microservices & DDD in Java + M49 Spring Cloud (17 lessons) · done 2026-12-24
- [x] **S64** · O · Scenes for M50 Messaging: JMS, RabbitMQ & Kafka + M51 API Styles beyond REST + M52 Batch & Enterprise Integration (14 lessons) · done 2026-12-24
- [x] **S65** · O · Scenes for M53 Observability + M54 Containers & Kubernetes for Java + M55 CI/CD, IaC & Release Engineering (15 lessons) · done 2026-12-24
- [x] **S66** · O · Scenes for M56 AWS for Java Developers + M57 Performance & Reliability Engineering + M58 Security Engineering in Java (15 lessons) · done 2026-12-24
- [x] **S67** · O · Scenes for M59 Spring AI + M60 LangChain4j & Agents in Java + M61 Low-Level Design in Java: Foundations (16 lessons) · done 2026-12-24
- [x] **S68** · O · Scenes for M62 LLD Case Studies in Java (19 lessons) · done 2026-12-24
- [x] **S69** · O · Scenes for M63 High-Level Design for Java Engineers + M64 Beyond Spring: the Wider Java Ecosystem + M65 Java Interview Mastery (17 lessons) · done 2026-12-24
- [x] **S70** · O · Projects: scenes for P1 Employee management + P2 Employee REST API (102 steps; in `js/plays/<project id>.js`) · done 2026-12-24
- [x] **S71** · O · Projects: scenes for P3 Auth service + P4 E-commerce monolith (103 steps) · done 2026-12-24
- [x] **S72** · O · Projects: scenes for P5 Microservices commerce + P6 AI assistant (96 steps) · done 2026-12-24
- [x] **S73** · O · Projects: scenes for P7 Timesheet platform (56 steps) · done 2026-12-24
