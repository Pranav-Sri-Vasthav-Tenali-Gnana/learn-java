import { lesson } from '../mk.js';
export default {
'interview-core-java': lesson({
  min: 40,
  learn: ['Answer 150 core Java questions in one or two sentences each', 'Build every answer from definition, reason and example', 'Recognise the follow-up question behind the question', 'Cover every item of the roadmap’s “Java Topics” list', 'Find your gaps and link them back to the lesson that explains them'],
  met: ['Questions', 'Seconds each', 'Topic'],
  boxes: [['q', 'Question', 'chat', 'often one word'], ['def', 'Definition', 'book', 'one sentence'], ['why', 'Reason', 'brain', 'how or why'], ['ex', 'Example', 'code', 'from your project']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TOPICS', c: ['platform', 'OOP', 'strings', 'memory', 'exceptions', 'generics', 'collections', 'Java 8+'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: '150 questions, 30 seconds each',
      p: ['A first technical round often begins with ten to twenty short questions. Not depth but certainty is being tested: does the answer come at once, is it precise, can you give a reason? Use this lesson as a drill: cover the right column, answer **aloud**, compare. Anything that takes you more than ten seconds goes on a list.',
        'A good short answer has three parts: **definition**, **reason**, **example**. “String is immutable: its content never changes after creation. This makes it safe to share in the pool, between threads and as a map key. `s.concat(“x”)` therefore returns a new object.” Then stop. If the interviewer wants more, they will ask.'],
      c: ['key', 'Definition, reason, example, stop. Thirty seconds.'], on: ['q', 'def', 'why', 'ex'], f: [['q', 'def', 'data', ''], ['def', 'why', 'data', ''], ['why', 'ex', 'good', '']], note: '“What is X?”  →  X is …  because …  for example …', m: ['150', '30', 'all'] },
    { tag: 'INTERVIEW', n: 'Platform', h: 'JVM, JDK, JRE, class path (1–12)',
      p: ['Roadmap topics: *JVM vs JDK vs JRE, Classpath*. The follow-up is nearly always “why is Java platform independent?”. The precise answer distinguishes: the **bytecode** is independent, the JVM is not.'],
      table: [['Question', 'Answer'], ['1. JVM, JRE, JDK?', 'JVM runs bytecode. JRE = JVM + libraries. JDK = that plus tools such as `javac`, `jar`, `jcmd`. Since 11 there is no separate JRE download from Oracle; `jlink` builds one.'], ['2. Why platform independent?', '`javac` produces bytecode; every platform has its own JVM that executes it.'], ['3. Is Java compiled or interpreted?', 'Both: compiled to bytecode, then interpreted, and hot methods compiled to machine code by the JIT.'], ['4. What is the class path?', 'The list of directories and JARs in which the class loader searches for classes: `-cp`.'], ['5. `ClassNotFoundException` vs `NoClassDefFoundError`?', 'Exception: loading by name failed (`Class.forName`). Error: a class present at compile time is missing or failed to initialise at run time.'], ['6. Why is `main` static?', 'The JVM can call it without an object. Since 25 (JEP 512) an instance `void main()` is allowed too.'], ['7. Can `main` be overloaded?', 'Yes, but the launcher starts only the standard form.'], ['8. What is an LTS version?', 'Supported for years: 8, 11, 17, 21, 25. The others get updates for six months.'], ['9. What is the module path?', 'Since 9: JARs as modules with `exports` and `requires`, checked at start.'], ['10. Is Java pass-by-reference?', 'No, always by value. For objects the value is the reference.'], ['11. Is Java purely object-oriented?', 'No: primitive types and static members are not objects.'], ['12. What does the class loader do?', 'It loads, links and initialises classes on first use, asking its parent first.']],
      c: ['warn', '“Java is platform independent” is half the answer. The JVM is platform dependent.'], on: ['q', 'def'], o: { mem: { hl: [0] } }, note: '.java —javac→ .class —JVM→ machine code', m: ['12', '30', 'platform'] },
    { tag: 'INTERVIEW', n: 'Types', h: 'Types and operators (13–24)',
      p: ['Small questions with a trap. If you get a program instead of a question, evaluate it step by step aloud: type of the operands, widening, order. Lesson 5 of this module contains a hundred of these.'],
      table: [['Question', 'Answer'], ['13. How many primitive types?', 'Eight: `byte short int long float double char boolean`.'], ['14. Default values?', 'Fields and array elements: 0, `false`, `null`. Local variables: none, the compiler demands assignment.'], ['15. `int` vs `Integer`?', 'Value vs object: the wrapper can be `null`, works in generics, costs memory.'], ['16. What is the Integer cache?', '`valueOf` shares −128 to 127, so `==` seems to work there. Use `equals`.'], ['17. What is the danger of unboxing?', '`null` leads to a `NullPointerException`.'], ['18. Why `0.1 + 0.2 != 0.3`?', 'Binary fractions cannot represent 0.1. Money: `BigDecimal` from a string.'], ['19. What happens on `int` overflow?', 'It wraps around silently. `Math.addExact` throws.'], ['20. `&` vs `&&`?', '`&&` skips the right side if the left is false; `&` always evaluates both.'], ['21. `==` vs `equals`?', '`==` compares values of primitives or references; `equals` compares as the class defines.'], ['22. `>>` vs `>>>`?', 'With the sign bit, or with zeros filled in.'], ['23. What is `var`?', 'Inference for local variables since 10. The type is still static.'], ['24. `short s = 1; s = s + 1;`?', 'Does not compile: the sum is an `int`. `s += 1` contains a cast.']],
      c: ['tip', 'State the type of every operand aloud. Most traps are in the promotion to `int`.'], on: ['q', 'def'], o: { mem: { hl: [0] } }, note: 'Integer a = 127, b = 127; a == b → true      128 → false', m: ['12', '30', 'types'] },
    { tag: 'INTERVIEW', n: 'OOP', h: 'The four pillars (25–36)',
      p: ['Roadmap topics: *Classes, Objects, OOP 4 pillars, Abstraction, Polymorphism (compile time and runtime), Encapsulation (access modifiers), Inheritance*. For each pillar have one sentence and one example from your own project, not “animal and dog”.'],
      table: [['Question', 'Answer'], ['25. The four pillars?', 'Encapsulation, abstraction, inheritance, polymorphism.'], ['26. Encapsulation?', 'Private state, access through methods that protect the rules of the object.'], ['27. Abstraction vs encapsulation?', 'Abstraction: show only the essential (what). Encapsulation: hide the inside (how).'], ['28. Compile-time vs runtime polymorphism?', 'Overloading, chosen by the static type; overriding, chosen by the object.'], ['29. Can static methods be overridden?', 'No, only hidden: the static type decides.'], ['30. Can private or final methods be overridden?', 'No. Private ones are invisible, final ones locked.'], ['31. What may change when overriding?', 'Wider access, a subtype as return type, fewer checked exceptions.'], ['32. Access levels?', '`private`, package (no word), `protected` (package + subclasses), `public`.'], ['33. Why no multiple inheritance of classes?', 'To avoid conflicts of state and implementation (diamond). Interfaces allow several types.'], ['34. Composition over inheritance?', 'Has-a is looser and exchangeable; inheritance ties you to the parent’s details.'], ['35. What does `super()` do?', 'Calls the parent’s constructor; inserted automatically if missing.'], ['36. Covariant return type?', 'The overriding method returns a more specific type.']],
      c: ['key', 'Overloading: compiler, static type. Overriding: JVM, actual object.'], on: ['def', 'ex'], o: { mem: { hl: [1] } }, note: 'Payment p = new UpiPayment();   p.pay();   // decided by the object', m: ['12', '30', 'OOP'] },
    { tag: 'INTERVIEW', n: 'Interfaces', h: 'Abstract class vs interface, diamond (37–47)',
      p: ['Roadmap topics: *Abstract classes vs Interfaces, Interface methods are public by default, Interface variables are public static final, Static and default methods, Diamond problem with same default methods*. The question “what is the difference?” has changed with Java 8: “interfaces have no implementation” is outdated.'],
      table: [['Question', 'Answer'], ['37. Abstract class vs interface?', 'Class: state, constructors, only one parent. Interface: a capability, no instance state, any number.'], ['38. When which?', 'Shared state and base code → abstract class. A role for unrelated classes → interface.'], ['39. Interface methods by default?', '`public abstract`. With a body: `default`, `static`, since 9 `private`.'], ['40. Interface fields?', '`public static final`, always constants.'], ['41. Why default methods?', 'To extend interfaces without breaking implementers, such as `List.sort`.'], ['42. Two interfaces, same default method?', 'Compile error until the class overrides; choose with `A.super.m()`.'], ['43. Class and interface supply the same method?', 'The class wins.'], ['44. Can an abstract class have a constructor?', 'Yes, called by subclasses. It cannot be instantiated itself.'], ['45. Abstract class without abstract methods?', 'Allowed: it only prevents instances.'], ['46. What is a marker interface?', 'Without methods, only a label: `Serializable`, `RandomAccess`.'], ['47. What is a sealed interface?', 'Since 17: only the classes listed in `permits` may implement it; `switch` can check completeness.']],
      c: ['warn', '“Interfaces have no implementation” has been wrong since 2014.'], on: ['def', 'why'], o: { mem: { hl: [1] } }, note: 'class C implements A, B { public void hi() { A.super.hi(); } }', m: ['11', '30', 'interfaces'], v: 'Java 8 / 17' },
    { tag: 'INTERVIEW', n: 'static, final', h: 'static, final, immutable classes (48–59)',
      p: ['Roadmap topics: *Static variables, Final variables, Final classes, How to make a class immutable, Anonymous class*. The recipe for the immutable class is asked in nearly every round, and the point most often forgotten is the **defensive copy**.'],
      table: [['Question', 'Answer'], ['48. Static variable?', 'Belongs to the class, one copy per class loader, shared by all objects.'], ['49. When does a static block run?', 'Once, at the initialisation of the class.'], ['50. `this` in a static method?', 'Impossible, there is no object.'], ['51. `final` on variable, method, class?', 'Assigned once; not overridable; not extendable.'], ['52. Is a `final List` immutable?', 'No, only the reference is fixed. `List.of` makes the content unmodifiable.'], ['53. How to make a class immutable?', 'Final class, private final fields, no setters, copies of mutable parts in and out.'], ['54. Benefits?', 'Thread-safe, good map keys, freely shareable.'], ['55. Is a record immutable?', 'Shallowly: fields are final, but a list inside can change. Copy it in the compact constructor.'], ['56. Order of initialisation?', 'Static of parent, static of child, then instance fields and constructor of parent, then of child.'], ['57. `final`, `finally`, `finalize`?', 'Modifier; block after `try`; deprecated hook before collection.'], ['58. Anonymous class vs lambda?', 'Own class with `this` and fields; a lambda is only a function, and `this` is the outer object.'], ['59. Static nested vs inner class?', 'The inner class holds a reference to the outer object; the static nested one does not.']],
      c: ['key', 'Immutable: final class, final fields, no setters, defensive copies.'], on: ['def', 'ex'], o: { mem: { hl: [1] } }, note: 'Order { items = List.copyOf(items); }   // compact constructor', m: ['12', '30', 'modifiers'] },
    { tag: 'INTERVIEW', n: 'Object', h: 'Object methods, comparing (60–70)',
      p: ['Roadmap topics: *Comparable vs Comparator, Hashcode and equals*. `equals` and `hashCode` are the most important pair in all of Java interviews: be able to say the contract, and what goes wrong if only one is overridden.'],
      table: [['Question', 'Answer'], ['60. Methods of `Object`?', '`equals hashCode toString getClass clone wait notify notifyAll finalize`.'], ['61. The `equals`/`hashCode` contract?', 'Equal objects must have equal hash codes. The reverse need not hold.'], ['62. Only `equals` overridden?', '`HashMap` and `HashSet` do not find the equal object: another bucket.'], ['63. Constant `hashCode`?', 'Allowed but slow: everything lands in one bucket.'], ['64. Properties of `equals`?', 'Reflexive, symmetric, transitive, consistent, false for `null`.'], ['65. `getClass` or `instanceof` in `equals`?', '`getClass` is strict; `instanceof` is fine for final classes and records.'], ['66. Comparable vs Comparator?', '`compareTo` inside the class: natural order. `Comparator`: outside, as many as needed.'], ['67. `compareTo` consistent with `equals`?', 'Recommended. `BigDecimal` is not: 1.0 and 1.00 are the same in a `TreeSet`, different in a `HashSet`.'], ['68. Shallow vs deep copy?', 'Shallow copies the references, deep the referenced objects as well.'], ['69. Why avoid `clone`?', 'Shallow, no constructor, awkward contract. Copy constructor instead.'], ['70. Changing a key in a `HashMap`?', 'It is no longer found: its hash code points to another bucket.']],
      c: ['warn', 'Override both or neither. A record does it for you.'], on: ['def', 'why'], o: { mem: { hl: [6] } }, note: 'a.equals(b)  ⇒  a.hashCode() == b.hashCode()', m: ['11', '30', 'Object'] },
    { tag: 'INTERVIEW', n: 'Strings', h: 'Strings and the pool (71–81)',
      p: ['Roadmap topics: *Why is String immutable, talk about string pool, String builder vs String Buffer*. The classic “how many objects does `new String(“a”)` create?” has the answer: up to two, the literal in the pool, if not there yet, and the new object.'],
      table: [['Question', 'Answer'], ['71. Why is `String` immutable?', 'Pool sharing, thread safety, cached hash code, security of paths and class names.'], ['72. What is the string pool?', 'A table in the heap with one object per literal.'], ['73. `"a" == new String("a")`?', 'false: `new` always creates an object.'], ['74. `intern()`?', 'Returns the pooled instance with the same content.'], ['75. `StringBuilder` vs `StringBuffer`?', 'Both mutable; `StringBuffer` is synchronised, and hence slower and rarely useful.'], ['76. `+` in a loop?', 'O(n²), each step copies. Use a `StringBuilder` or `String.join`.'], ['77. How is `+` compiled?', 'Constants by the compiler; otherwise since 9 with `invokedynamic`.'], ['78. How are strings stored?', 'Since 9 as `byte[]`: one byte per character for Latin-1, otherwise UTF-16.'], ['79. `isEmpty` vs `isBlank`?', 'Length 0; since 11 also true for white space only.'], ['80. `trim` vs `strip`?', '`strip` (11) knows Unicode spaces.'], ['81. Why `char[]` for passwords?', 'It can be overwritten; a string stays in memory until collected.']],
      c: ['key', 'Immutable, therefore shareable: pool, threads, map keys.'], on: ['def', 'why'], o: { mem: { hl: [2] } }, note: 'String a = "x", b = "x"; a == b → true (same pool entry)', m: ['11', '30', 'strings'] },
    { tag: 'INTERVIEW', n: 'Memory', h: 'Stack, heap, garbage collector (82–91)',
      p: ['Roadmap topics: *Stack memory vs Heap memory, Garbage Collector*. Here only the short answers; lesson 3 of this module goes deeper. A drawing helps: stack frames on the left, objects on the right, arrows between them.'],
      table: [['Question', 'Answer'], ['82. Stack vs heap?', 'Stack: per thread, frames with local variables. Heap: shared, all objects.'], ['83. Where are static variables?', 'In the `Class` object on the heap (since 8); metadata in metaspace.'], ['84. `StackOverflowError` vs `OutOfMemoryError`?', 'Too many frames, such as endless recursion; no space for a new object.'], ['85. When is an object collected?', 'When no live thread or static field can reach it any more.'], ['86. Can two objects that reference each other be collected?', 'Yes, reachability counts, not the number of references.'], ['87. `System.gc()`?', 'Only a suggestion; the JVM may ignore it.'], ['88. What are generations?', 'Young objects die early; they are collected often and cheaply, survivors move to the old generation.'], ['89. The default collector?', 'G1 since 9.'], ['90. Memory leak in Java?', 'Objects still reachable but no longer needed: static maps, listeners, `ThreadLocal`.'], ['91. Strong, soft, weak, phantom?', 'Never; when memory is short; at the next collection; after it, for clean-up.']],
      c: ['tip', 'Draw it: frames, heap, arrows. The picture answers three follow-ups.'], on: ['def', 'why'], o: { mem: { hl: [3] } }, note: 'reachable from a GC root = alive', m: ['10', '30', 'memory'] },
    { tag: 'INTERVIEW', n: 'Exceptions', h: 'Exceptions (92–102)',
      p: ['Roadmap topic: *Exception Handling (Checked, Unchecked Exceptions)*. Have a policy ready, since the last question is usually “how do you handle errors in your project?”: throw early, catch where you can react, log once, keep the cause.'],
      table: [['Question', 'Answer'], ['92. Hierarchy?', '`Throwable` → `Error` and `Exception` → `RuntimeException`.'], ['93. Checked vs unchecked?', 'Checked must be caught or declared; unchecked are `RuntimeException` and `Error`.'], ['94. Examples?', 'Checked: `IOException`, `SQLException`. Unchecked: `NullPointerException`, `IllegalArgumentException`.'], ['95. `throw` vs `throws`?', 'Throws an object; declares in the signature.'], ['96. Does `finally` always run?', 'Yes, except for `System.exit`, a crash or an endless loop.'], ['97. `return` in `finally`?', 'Overrides the result and swallows the exception. Never do it.'], ['98. try-with-resources?', 'Closes `AutoCloseable` resources in reverse order, also on exceptions.'], ['99. Suppressed exceptions?', 'Errors while closing are attached to the main one: `getSuppressed()`.'], ['100. Order of `catch` blocks?', 'Specific first, otherwise a compile error.'], ['101. Why keep the cause?', '`new ServiceException("…", e)`: otherwise the origin is lost.'], ['102. Why not catch `Throwable`?', 'It also swallows `OutOfMemoryError` and programming errors.']],
      c: ['key', 'Throw early, catch where you can react, log once, keep the cause.'], on: ['def', 'ex'], o: { mem: { hl: [4] } }, note: 'catch (SQLException e) { throw new OrderException("load " + id, e); }', m: ['11', '30', 'exceptions'] },
    { tag: 'INTERVIEW', n: 'Collections', h: 'Generics and collections (103–115)',
      p: ['Roadmap topics: *Arrays vs ArrayList vs LinkedList, HashSet, HashMap internals, Java 8 changes, LinkedHashSet, TreeSet, concurrent hash map*. The roadmap says “linked list to BST”; the exact answer is a **red-black tree**, that is, a balanced one. Lesson 2 goes deeper.'],
      table: [['Question', 'Answer'], ['103. Array vs `ArrayList`?', 'Fixed length and primitives; growing, objects only, methods.'], ['104. `ArrayList` vs `LinkedList`?', 'O(1) by index vs nodes; `ArrayList` is nearly always faster.'], ['105. How does `ArrayList` grow?', 'By 50 %: a new array, everything copied. Start 10.'], ['106. How does `HashMap` work?', 'Hash → bucket index → compare `equals` in the bucket. Resize at 75 %.'], ['107. What changed in 8?', 'A bucket with 8 or more entries becomes a red-black tree (from 64 buckets on): O(log n).'], ['108. How does `HashSet` work?', 'It is a `HashMap` with the elements as keys.'], ['109. Hash, LinkedHash, Tree?', 'No order; insertion order; sorted, O(log n).'], ['110. `HashMap` vs `ConcurrentHashMap`?', 'Not thread-safe, one `null` key; safe with locks per bucket, no `null`.'], ['111. Fail-fast?', 'The iterator throws `ConcurrentModificationException` if the collection changes meanwhile.'], ['112. Type erasure?', 'Generic types exist only for the compiler; at run time it is `List`.'], ['113. PECS?', 'Producer `extends`, consumer `super`.'], ['114. `List<Object>` = `List<String>`?', 'No, generics are invariant. `List<?>` accepts both.'], ['115. `List.of` vs `Arrays.asList`?', 'Immutable, no `null`; a view of an array with fixed length.']],
      c: ['warn', 'Since Java 8 it is a red-black tree, not just any BST.'], on: ['def', 'why'], o: { mem: { hl: [5, 6] } }, note: 'index = (n - 1) & (h ^ (h >>> 16))', m: ['13', '30', 'collections'] },
    { tag: 'INTERVIEW', n: 'Java 8', h: 'Lambdas, streams, Optional (116–129)',
      p: ['Roadmap topics: *Functional Interface, Lambda Expressions, Java 8 features, Stream APIs*. “Which Java 8 features do you know?” is an invitation: name five, then expand on the one you use every day.'],
      table: [['Question', 'Answer'], ['116. Java 8 features?', 'Lambdas, streams, `Optional`, default methods, `java.time`, method references, `CompletableFuture`.'], ['117. Functional interface?', 'Exactly one abstract method; `@FunctionalInterface` lets the compiler check.'], ['118. The four important ones?', '`Function` T→R, `Predicate` T→boolean, `Consumer` T→void, `Supplier` ()→T.'], ['119. Effectively final?', 'A captured local variable may not be changed after assignment.'], ['120. Why?', 'The lambda has a copy of the value and may run later or in another thread.'], ['121. Method reference?', 'Short form of a lambda that only calls a method: `String::length`.'], ['122. Collection vs stream?', 'Holds data; describes a calculation, is lazy and can be used once.'], ['123. Intermediate vs terminal?', '`map`, `filter` describe; `collect`, `count` start the work.'], ['124. `map` vs `flatMap`?', 'One to one; one to many, flattened.'], ['125. `findFirst` vs `findAny`?', 'The first in order; any one, faster in parallel.'], ['126. When `parallelStream`?', 'Much data, CPU work, no shared state, and after measuring.'], ['127. Purpose of `Optional`?', 'A return type that says “may be missing”. Not for fields or parameters.'], ['128. `orElse` vs `orElseGet`?', 'The argument is always evaluated; the supplier only if empty.'], ['129. Why `java.time`?', '`Date` was mutable and confusing; the new types are immutable and clear.']],
      c: ['tip', '`orElse(load())` calls `load()` every time. `orElseGet(() -> load())` does not.'], on: ['def', 'ex'], o: { mem: { hl: [7] } }, v: 'Java 8', note: 'orders.stream().filter(Order::open).map(Order::total).reduce(ZERO, BigDecimal::add)', m: ['14', '30', 'Java 8'] },
    { tag: 'INTERVIEW', n: 'Newer Java', h: 'Java 9 to 27, serialisation, enums (130–143)',
      p: ['Roadmap topics: *Serialisation and Deserialisation*, plus what the interviewer asks today: “which Java version do you use, and what is new in it?” Name the version of your project, one feature you use and what it replaced.'],
      table: [['Question', 'Answer'], ['130. Record?', 'Immutable data carrier with constructor, accessors, `equals`, `hashCode`, `toString` (16).'], ['131. Sealed class?', 'Limited list of subclasses (17).'], ['132. Pattern matching?', '`if (o instanceof String s)` (16), `switch` with types and records (21).'], ['133. Text block?', 'Multi-line string with `"""` (15).'], ['134. Virtual threads?', 'Light threads managed by the JVM (21) for many blocking tasks.'], ['135. Sequenced collections?', '`getFirst`, `getLast`, `reversed` (21).'], ['136. New in 25?', 'LTS. Scoped values, flexible constructor bodies, compact source files, module imports.'], ['137. Why enums instead of constants?', 'Type-safe, with fields and methods, usable in `switch`, `EnumMap`.'], ['138. Enum as singleton?', 'One instance, safe against reflection and serialisation.'], ['139. Serialisation?', 'Object ↔ byte stream with `Serializable`.'], ['140. `transient`?', 'The field is left out; after reading it has its default value.'], ['141. `serialVersionUID`?', 'Version of the class; a difference gives an `InvalidClassException`.'], ['142. Why avoid Java serialisation?', 'Attacks through manipulated data, close coupling. JSON or Protobuf instead.'], ['143. What does reflection do?', 'Reads and calls classes at run time; the basis of Spring and Jackson.']],
      c: ['key', 'Name the version you really use, and one feature you would miss.'], on: ['def', 'ex'], o: { mem: { hl: [7] } }, v: 'Java 9–27', note: 'switch (shape) { case Circle(var r) -> …; case Square(var s) -> …; }', m: ['14', '30', 'modern'] },
    { tag: 'INTERVIEW', n: 'Architecture', h: 'The last ones, and a rescue (144–150)',
      p: ['Roadmap topic: *Monolith vs Microservices*, plus the questions that end a core Java round. And if you do not know something? Say what you do know and how you would find out: “I have not used `Phaser`. I know `CountDownLatch`; I would look up whether it is reusable.” That is a good answer. Guessing is not.'],
      table: [['Question', 'Answer'], ['144. Monolith vs microservices?', 'One deployable, simple, local calls. Many small ones, scaled and released separately, with network errors and distributed data.'], ['145. Which first?', 'A modular monolith; split when teams or load demand it.'], ['146. SOLID?', 'Single responsibility, open/closed, Liskov, interface segregation, dependency inversion.'], ['147. Coupling and cohesion?', 'Few dependencies between classes, close relation within one.'], ['148. Singleton: how?', 'Enum, or static holder class. In Spring simply a bean.'], ['149. Which design patterns have you used?', 'Name two with the place in the project: Strategy for payment types, Builder for test data.'], ['150. How do you find a bug in production?', 'Logs with a trace id, metrics, thread or heap dump, a test that reproduces it, then the fix.']],
      c: ['tip', '“I do not know, but I know X and would check Y” beats every guess.'], on: ['why', 'ex'], note: 'unknown → what I know nearby → how I would find out', m: ['7', '30', 'design'] },
    { tag: 'RECAP', n: 'Drill', h: 'How to work with the 150',
      p: ['Round one: answer everything aloud, mark each question with ✓, ~ or ✗. Round two, the next day: only ~ and ✗. Round three: ask a friend to ask in random order and to follow up with “why?”. Three rounds take about four hours and are worth more than ten more videos.',
        'For each ✗ go back to the lesson and not to a list on the internet: an answer learnt by heart breaks at the first “why?”. The table shows where each block is explained in depth.'],
      table: [['Questions', 'In depth in'], ['1–12', 'M02 platform, M26 class loading'], ['13–24', 'M04 types and operators'], ['25–59', 'M07–M09 classes, OOP, records'], ['60–81', 'M06 strings, M08 `Object`'], ['82–91', 'M27 memory and GC'], ['92–102', 'M10 exceptions'], ['103–115', 'M11–M13 generics and collections'], ['116–129', 'M14–M16 lambdas, streams, time'], ['130–143', 'M17 versions, M19 serialisation'], ['144–150', 'M32–M33 SOLID and patterns']],
      c: ['key', 'Aloud, in three rounds, with “why?”.'], on: ['q', 'def', 'why', 'ex'], note: '✓ knows   ~ hesitates   ✗ back to the lesson', m: ['150', '≈ 75 min', 'done'] },
  ],
  code: { title: 'JAVA', name: 'Proof.java', note: 'Ten of the short answers, proved by a program.', src: `import java.util.*;

public class Proof {
    interface A { default String hi() { return "A"; } }
    interface B { default String hi() { return "B"; } }
    static class C implements A, B { public String hi() { return A.super.hi() + B.super.hi(); } }      // diamond, 42

    static class Parent { static String s() { return "parent"; } String v() { return "parent"; } }
    static class Child extends Parent { static String s() { return "child"; } @Override String v() { return "child"; } }

    static void change(StringBuilder sb) { sb.append("!"); sb = new StringBuilder("new"); }            // by value, 10

    @SuppressWarnings("finally")
    static int finallyWins() { try { throw new IllegalStateException(); } finally { return 1; } }      // 97

    static String load() { System.out.print("(load) "); return "x"; }

    public static void main(String[] args) {
        Integer a = 127, b = 127, c = 128, d = 128;
        System.out.println("16  cache       " + (a == b) + " " + (c == d) + " " + c.equals(d));
        Parent p = new Child();
        System.out.println("28  overriding  " + p.v() + ", static: " + Parent.s());
        System.out.println("42  diamond     " + new C().hi());
        StringBuilder sb = new StringBuilder("old");
        change(sb);
        System.out.println("10  by value    " + sb);
        System.out.println("73  pool        " + ("a" == new String("a")) + " " + ("a" == new String("a").intern()));
        System.out.println("97  finally     " + finallyWins());
        final List<Integer> list = new ArrayList<>();
        list.add(1);
        System.out.println("52  final list  " + list);
        System.out.println("67  BigDecimal  " + new java.math.BigDecimal("1.0").equals(new java.math.BigDecimal("1.00"))
                + " " + new java.math.BigDecimal("1.0").compareTo(new java.math.BigDecimal("1.00")));
        System.out.println("128 orElse      " + Optional.of("v").orElse(load()));
        System.out.println("128 orElseGet   " + Optional.of("v").orElseGet(Proof::load));
    }
}
`, out: `16  cache       true false true
28  overriding  child, static: parent
42  diamond     AB
10  by value    old!
73  pool        false true
97  finally     1
52  final list  [1]
67  BigDecimal  false 0
(load) 128 orElse      v
128 orElseGet   v` },
  codes: [{ title: 'JAVA', name: 'ImmutableOrder.java', note: 'Question 53: the complete recipe, and the record with the same effect.', src: `import java.util.*;

final class Order {                                             // 1. final class
    private final String id;                                    // 2. private final fields
    private final List<String> items;
    Order(String id, List<String> items) {
        this.id = Objects.requireNonNull(id);
        this.items = List.copyOf(items);                        // 3. copy on the way in
    }
    String id() { return id; }                                  // 4. no setters
    List<String> items() { return items; }                      //    unmodifiable, so safe to hand out
    Order with(String item) {                                   // 5. "change" = a new object
        List<String> more = new ArrayList<>(items);
        more.add(item);
        return new Order(id, more);
    }
}
record OrderRecord(String id, List<String> items) {
    OrderRecord { items = List.copyOf(items); }                 // without this line: only shallowly immutable
}
record Leaky(List<String> items) {}

public class ImmutableOrder {
    public static void main(String[] args) {
        List<String> source = new ArrayList<>(List.of("tea"));
        Order o = new Order("A1", source);
        OrderRecord r = new OrderRecord("A1", source);
        Leaky leaky = new Leaky(source);
        source.add("coffee");
        System.out.println(o.items() + " " + r.items() + " " + leaky.items());
        System.out.println(o.with("milk").items() + " " + o.items());
        try { o.items().add("x"); } catch (UnsupportedOperationException e) { System.out.println("unmodifiable"); }
    }
}
`, out: `[tea] [tea] [tea, coffee]
[tea, milk] [tea]
unmodifiable` }],
  quiz: [['What are the three parts of a good short answer?', ['Definition, reason, example', 'Joke, definition, code', 'History, details, opinion'], 0, 'Then stop and let the interviewer decide.'], ['What does a bucket in `HashMap` become from 8 entries on (with at least 64 buckets)?', ['A sorted array', 'A red-black tree', 'A second HashMap'], 1, 'Search in the bucket then costs O(log n).'], ['A record contains an `ArrayList` passed in from outside. Is it immutable?', ['Yes, records always are', 'No, only shallowly: copy the list in the compact constructor'], 1, 'The field is final, but the list can still change.']],
  cheat: ['Definition → reason → example → stop.', 'Bytecode is platform independent, the JVM is not.', 'Java is always pass-by-value.', 'Overloading: static type; overriding: object.', 'Interfaces: default and static methods since 8, private since 9.', 'Immutable: final class, final fields, no setters, copies.', 'equals ⇒ same hashCode; override both.', 'HashMap: hash, bucket, equals; tree from 8 entries.', 'Unknown: say what you do know and how you would find out.'],
}),
'interview-collections-concurrency': lesson({
  min: 36,
  learn: ['Answer the standard questions on collections with cost and reason', 'Explain `HashMap` and `ConcurrentHashMap` down to the bucket', 'Answer every item of the roadmap’s “Java Multithreading Topics”', 'Distinguish `sleep`, `wait`, `notify`, `join` and object lock from class lock', 'Choose pool, lock, atomic or concurrent collection for a scenario', 'Find the bug in short concurrent programs'],
  met: ['Questions', 'Area', 'Typical follow-up'],
  boxes: [['q', 'Question', 'chat', 'what is …?'], ['mech', 'Mechanism', 'gear', 'bucket, lock, queue'], ['cost', 'Cost / risk', 'chart', 'O(…), race, deadlock'], ['choice', 'Choice', 'check', 'which one, and why']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TOPICS', c: ['lists', 'maps', 'iterators', 'threads', 'locks', 'executors', 'atomics', 'scenarios'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: 'Mechanism, cost, choice',
      p: ['In this area “what is the difference between A and B?” is asked almost exclusively. A list of properties is a weak answer. A strong one goes: the **mechanism** (how is it built?), the **cost** or risk that follows from it, and the **choice** (when do I take which?). The mechanism explains the rest, so you have to remember less.',
        'Example: “`ArrayList` is an array, `LinkedList` consists of nodes. So access by index is O(1) versus O(n), and each node costs an extra object and a jump in memory. I take `ArrayList`, and for a queue `ArrayDeque`.” Three sentences, all complete. Use the tables as in the last lesson: cover, answer aloud, compare.'],
      c: ['key', 'Mechanism → cost → choice. The first explains the other two.'], on: ['q', 'mech', 'cost', 'choice'], f: [['q', 'mech', 'data', ''], ['mech', 'cost', 'data', ''], ['cost', 'choice', 'good', '']], note: 'A is built as … → therefore … costs … → I take it when …', m: ['100', 'all', '“why?”'] },
    { tag: 'INTERVIEW', n: 'Lists', h: 'Lists and queues (1–9)',
      p: ['The follow-up to “`LinkedList` is faster for inserting” is: “really?”. Inserting at a *known node* is O(1), but finding the place is O(n), and walking through nodes is slow for the processor cache. In practice `ArrayList` wins nearly every measurement.'],
      table: [['Question', 'Answer'], ['1. `ArrayList` vs `LinkedList`?', 'Array vs nodes. Index O(1) vs O(n); insert in the middle O(n) in both, as the place must be found.'], ['2. How does `ArrayList` grow?', 'New array of 1.5 times the size, copy. Appending is amortised O(1).'], ['3. `Vector`?', 'Old, every method synchronised. Do not use.'], ['4. Which queue?', '`ArrayDeque`: ring buffer, faster than `Stack` and `LinkedList`, no `null`.'], ['5. `PriorityQueue`?', 'Binary heap: `peek` O(1), `offer` and `poll` O(log n). Iteration is not sorted.'], ['6. `Arrays.asList`?', 'A view of the array: `set` works, `add` throws.'], ['7. `List.of` vs `unmodifiableList`?', 'Independent and without `null`; a view that shows changes of the original.'], ['8. Remove while iterating?', '`removeIf`, or `iterator.remove()`. `list.remove` in for-each throws.'], ['9. `remove(1)` on `List<Integer>`?', 'Removes by index. For the value: `remove(Integer.valueOf(1))`.']],
      c: ['warn', '“`LinkedList` is better for many inserts” is almost never true in practice.'], on: ['mech', 'cost'], o: { mem: { hl: [0] } }, note: 'list.removeIf(x -> x < 0);', m: ['9', 'lists', '“measured?”'] },
    { tag: 'INTERVIEW', n: 'HashMap', h: '`HashMap` in depth (10–20)',
      p: ['The most frequent collections question. Draw an array with sixteen boxes, and explain `put` with one key. If you mention the mixing of the hash, `equals` in the bucket, the tree from eight entries on and the resize at 75 %, the topic is usually over after two minutes.'],
      table: [['Question', 'Answer'], ['10. How is the index calculated?', '`(n - 1) & (h ^ (h >>> 16))`; the mixing brings the high bits into play.'], ['11. Why is the capacity a power of two?', 'So that `&` replaces the modulo, and on resizing an entry stays or moves by the old capacity.'], ['12. What is a collision?', 'Two keys in the same bucket: list, later tree; `equals` decides.'], ['13. When does it become a tree?', 'From 8 nodes and at least 64 buckets; back to a list at 6.'], ['14. How are keys ordered in the tree?', 'By hash, then by `compareTo` if they are `Comparable`.'], ['15. Load factor 0.75?', 'Compromise between memory and collisions; 16 × 0.75 = 12, the 13th entry triggers a resize.'], ['16. How large for 1000 entries?', '`HashMap.newHashMap(1000)` (19). `new HashMap<>(1000)` has 1024 buckets and resizes at 769.'], ['17. `null`?', 'One `null` key (bucket 0), any number of `null` values.'], ['18. Requirements for a key?', '`equals` and `hashCode` consistent, best immutable.'], ['19. Several threads?', 'Lost entries; before 8 even an endless loop when resizing. Use `ConcurrentHashMap`.'], ['20. Iterating in which order?', 'By bucket: undefined, and it changes on a resize.']],
      c: ['key', 'Mix, index, `equals`, tree from 8, resize at 75 %.'], on: ['mech'], o: { mem: { hl: [1] } }, note: 'hash("Aa") == hash("BB")   → same bucket, equals separates them', m: ['11', 'maps', '“and with 8 entries?”'] },
    { tag: 'INTERVIEW', n: 'Sets, sorted', h: 'Sets, sorted and special maps (21–29)',
      p: ['Roadmap: *HashSet, LinkedHashSet (ordered), TreeSet (sorted), LinkedHashMap, TreeMap*. The trap is `TreeSet`: it does not use `equals` but the comparator. Two elements for which it returns 0 count as the same one.'],
      table: [['Question', 'Answer'], ['21. `HashSet` internally?', 'A `HashMap` with a dummy value; `add` returns whether it was new.'], ['22. `LinkedHashMap`?', 'Hash table plus doubly linked list: insertion or access order.'], ['23. LRU cache in five lines?', '`LinkedHashMap(16, .75f, true)` and override `removeEldestEntry`.'], ['24. `TreeMap`?', 'Red-black tree: O(log n), plus `floorKey`, `ceilingKey`, `subMap`.'], ['25. When do two keys of a `TreeMap` count as equal?', 'When the comparator returns 0; `equals` is not asked.'], ['26. `null` in a `TreeSet`?', 'With natural order: `NullPointerException`.'], ['27. `EnumMap`?', 'An array indexed by `ordinal`: fast, small, in the order of the enum.'], ['28. `WeakHashMap`?', 'An entry disappears when the key is no longer referenced elsewhere.'], ['29. `Hashtable`?', 'Old, everything synchronised, no `null`. Replaced by `ConcurrentHashMap`.']],
      c: ['warn', 'A comparator only by age turns two people aged 30 into one in a `TreeSet`.'], on: ['mech', 'choice'], o: { mem: { hl: [1] } }, note: 'no order → Hash   insertion → LinkedHash   sorted, ranges → Tree', m: ['9', 'maps', '“and equals?”'] },
    { tag: 'INTERVIEW', n: 'Iterators', h: 'Iterators, comparators, generics (30–37)',
      p: ['“Fail-fast” and “fail-safe” are interview terms. The documentation knows *fail-fast* and *weakly consistent*; “fail-safe” is not in it. If you say so and add what the iterators of `ConcurrentHashMap` really guarantee, you stand out.'],
      table: [['Question', 'Answer'], ['30. Fail-fast?', 'The iterator compares `modCount` and throws `ConcurrentModificationException`. Best effort, not a guarantee.'], ['31. “Fail-safe”?', 'A snapshot (`CopyOnWriteArrayList`) or weakly consistent (`ConcurrentHashMap`): no exception.'], ['32. Can the exception occur with one thread?', 'Yes, by changing the list in a for-each loop.'], ['33. Iterator vs ListIterator?', 'Forwards with `remove`; both directions, plus `set` and `add`.'], ['34. Iterable vs Iterator?', 'Can be iterated (for-each); the current position of one run.'], ['35. Sort by two criteria?', '`comparing(Emp::dept).thenComparing(Emp::name)`.'], ['36. Why is `List<Integer>` not a `List<Number>`?', 'Otherwise a `Double` could be added. Read with `? extends Number`.'], ['37. Which copy is deep?', 'None of `new ArrayList<>(l)`, `List.copyOf`, `clone`: all are shallow.']],
      c: ['tip', 'Say “weakly consistent” instead of “fail-safe”, and explain it.'], on: ['mech', 'cost'], o: { mem: { hl: [2] } }, note: 'expectedModCount != modCount → ConcurrentModificationException', m: ['8', 'iterators', '“one thread?”'] },
    { tag: 'INTERVIEW', n: 'Threads', h: 'Threads and states (38–47)',
      p: ['Roadmap: *Different ways to create a thread (Thread vs Runnable), Parallelism vs Concurrency*. To “how do you create a thread?” do not only list: “I implement `Runnable` or `Callable` and hand it to an executor; I do not create threads directly” is the answer from practice.'],
      table: [['Question', 'Answer'], ['38. Process vs thread?', 'Own memory; shares the heap with other threads, own stack.'], ['39. Concurrency vs parallelism?', 'Several tasks in progress; several running at the same instant (needs cores).'], ['40. Ways to start a thread?', '`Thread` subclass, `Runnable`, `Callable` in an executor, `CompletableFuture`, virtual thread.'], ['41. Why `Runnable` instead of `extends Thread`?', 'Separates task and execution, keeps the superclass free, works with pools.'], ['42. `start()` vs `run()`?', '`start` creates a new thread; `run` is an ordinary call in the current one.'], ['43. `start()` twice?', '`IllegalThreadStateException`.'], ['44. Thread states?', '`NEW RUNNABLE BLOCKED WAITING TIMED_WAITING TERMINATED`.'], ['45. Daemon thread?', 'Does not keep the JVM alive.'], ['46. How do you stop a thread?', 'Cooperatively: `interrupt()` and check; or a `volatile` flag.'], ['47. What to do with `InterruptedException`?', 'Pass it on, or restore the flag: `Thread.currentThread().interrupt()`.']],
      c: ['key', '`BLOCKED` waits for a monitor; `WAITING` for another thread’s signal.'], on: ['mech'], o: { mem: { hl: [3] } }, note: 'new Thread(task).run()   // no new thread!', m: ['10', 'threads', '“and in the project?”'] },
    { tag: 'INTERVIEW', n: 'synchronized', h: 'Object lock and class lock (48–56)',
      p: ['Roadmap: *Synchronized block vs synchronized methods, Object level lock vs class level lock*. The key sentence: **every object has a monitor**. `synchronized` always locks an object; the only question is which. A static method locks the `Class` object, which is a different one from `this`, so both can run at the same time.'],
      table: [['Question', 'Answer'], ['48. What does `synchronized` guarantee?', 'Mutual exclusion **and** visibility of the changes.'], ['49. Method vs block?', 'Method: whole body, lock `this`. Block: smaller section, any lock object.'], ['50. Object lock vs class lock?', '`this` per instance; `X.class`, one for all, used by static synchronized methods.'], ['51. Static and instance method at the same time?', 'Yes: two different monitors.'], ['52. Two instance methods, same object?', 'No, one after the other. With different objects: yes.'], ['53. Reentrant?', 'A thread may take a lock it already holds again.'], ['54. Why a private lock object?', 'Nobody outside can lock on it.'], ['55. Why not lock on a `String` or `Integer`?', 'Pooled, so shared with unrelated code.'], ['56. `synchronized` vs `ReentrantLock`?', 'Automatic release; `tryLock`, timeout, fairness, several conditions, but `unlock` in `finally`.']],
      c: ['key', 'Always ask: which object is being locked?'], on: ['mech', 'cost'], o: { mem: { hl: [4] } }, note: 'synchronized void a() → this      static synchronized void b() → X.class', m: ['9', 'locks', '“both at once?”'] },
    { tag: 'INTERVIEW', n: 'sleep, wait', h: '`sleep`, `wait`, `notify`, `join` (57–64)',
      p: ['Roadmap: *Thread.sleep(1000) vs wait vs notify*. The difference that matters: `wait` **releases the lock**, `sleep` does not. And `wait` belongs in a `while` loop, never an `if`, since the thread may wake up without the condition being true.'],
      table: [['Question', 'Answer'], ['57. `sleep` vs `wait`?', '`Thread.sleep` pauses and keeps locks. `obj.wait` releases the monitor and waits for a signal.'], ['58. Where may `wait` be called?', 'Only within `synchronized` on the same object, otherwise `IllegalMonitorStateException`.'], ['59. Why in `Object`?', 'Because every object is a monitor.'], ['60. `notify` vs `notifyAll`?', 'Wakes one, any; wakes all. In doubt `notifyAll`.'], ['61. Why `while` instead of `if`?', 'Spurious wake-ups, and another thread may have been faster.'], ['62. `join()`?', 'Waits until the other thread has finished.'], ['63. `yield()`?', 'A hint without a guarantee; do not use it for logic.'], ['64. What do you use today instead?', '`BlockingQueue`, `CountDownLatch`, `Condition`.']],
      c: ['key', '`wait` gives the lock back, `sleep` keeps it.'], on: ['mech', 'choice'], o: { mem: { hl: [3, 4] } }, note: 'synchronized (q) { while (q.isEmpty()) q.wait(); … }', m: ['8', 'signals', '“why while?”'] },
    { tag: 'INTERVIEW', n: 'Visibility', h: '`volatile`, atomics, memory model (65–73)',
      p: ['Whoever says “`volatile` makes it thread-safe” has lost. `volatile` ensures that a write is **seen**, not that `count++` happens in one piece: that is read, add, write. For counters there is `AtomicInteger`, for heavy contention `LongAdder`.'],
      table: [['Question', 'Answer'], ['65. What does `volatile` do?', 'Visibility and order; no atomicity for compound steps.'], ['66. When is it enough?', 'One thread writes, others read: stop flags, published references.'], ['67. Is `count++` atomic?', 'No, not even with `volatile`.'], ['68. How does `AtomicInteger` work?', 'Compare-and-set in a loop, without a lock.'], ['69. ABA problem?', 'A value changes and changes back; CAS does not notice. `AtomicStampedReference`.'], ['70. Happens-before?', 'The rule for when one thread’s write is guaranteed visible: unlock→lock, volatile write→read, `start`, `join`.'], ['71. Double-checked locking?', 'Only correct with a `volatile` field. Simpler: static holder class.'], ['72. `ThreadLocal`?', 'One value per thread. In pools: `remove()` in `finally`.'], ['73. `LongAdder` vs `AtomicLong`?', 'Several cells, summed on reading: faster under contention.']],
      c: ['warn', '`volatile int count; count++;` still loses updates.'], bad: ['cost'], o: { mem: { hl: [6] } }, note: 'T1 reads 5 · T2 reads 5 · T1 writes 6 · T2 writes 6   → one is missing', m: ['9', 'memory', '“and count++?”'] },
    { tag: 'INTERVIEW', n: 'Executors', h: 'Executor service, Future, Callable (74–84)',
      p: ['Roadmap: *Executor Service; Future, Callable, Runnable; ForkJoinPool, ExecutorService and CountDownLatch*. The question that separates people: in which order does a `ThreadPoolExecutor` react? **Core threads → queue → more threads up to the maximum → rejection.** With an unbounded queue, the maximum is never reached.'],
      table: [['Question', 'Answer'], ['74. `Runnable` vs `Callable`?', 'No result, no checked exception; both possible.'], ['75. `Future`?', 'Handle for the result: `get` waits, `cancel` cancels.'], ['76. Why a pool?', 'Threads are expensive; reuse, limit, queue.'], ['77. `execute` vs `submit`?', 'Exception goes to the handler; exception is stored in the `Future` and vanishes if nobody calls `get`.'], ['78. How does the pool react to load?', 'Core, queue, maximum, rejection.'], ['79. Danger of `newFixedThreadPool`?', 'Unbounded queue: `OutOfMemoryError`. Of `newCachedThreadPool`: unlimited threads.'], ['80. How many threads?', 'CPU work ≈ cores. Waiting work: cores × (1 + wait/compute), or virtual threads.'], ['81. `shutdown` vs `shutdownNow`?', 'Finishes queued tasks; interrupts and returns the queue. `close()` since 19.'], ['82. `ForkJoinPool`?', 'Work stealing for tasks that split; behind parallel streams.'], ['83. `CompletableFuture`?', 'Chained and combined asynchronous steps: `thenApply`, `thenCompose`, `thenCombine`.'], ['84. Virtual threads and pools?', 'Do not pool them: one per task, limits with a `Semaphore`.']],
      c: ['key', 'Core → queue → maximum → rejection.'], on: ['mech', 'choice'], o: { mem: { hl: [5] } }, v: 'Java 21: virtual threads', note: 'new ThreadPoolExecutor(4, 8, 60, SECONDS, new ArrayBlockingQueue<>(100), new CallerRunsPolicy())', m: ['11', 'executors', '“queue full?”'] },
    { tag: 'INTERVIEW', n: 'Helpers', h: 'Latch, barrier, concurrent collections (85–93)',
      p: ['`ConcurrentHashMap` is more than a synchronised map: it locks only the affected bucket, and reads without a lock. The trap is not in the map but in the caller: `if (!map.containsKey(k)) map.put(k, v)` consists of two safe steps and is as a whole a race. `putIfAbsent`, `computeIfAbsent` and `merge` are one step.'],
      table: [['Question', 'Answer'], ['85. How does `ConcurrentHashMap` lock?', 'Empty bucket: CAS. Otherwise `synchronized` on its first node. Reading without locks.'], ['86. Why no `null` there?', '`get` = `null` would be ambiguous: missing or stored?'], ['87. vs `synchronizedMap`?', 'One lock for everything, and the caller must lock when iterating.'], ['88. `CountDownLatch` vs `CyclicBarrier`?', 'One-off, waits for n events; reusable, n threads wait for one another.'], ['89. `Semaphore`?', 'n permits: limits how many are in at once.'], ['90. `CopyOnWriteArrayList`?', 'Each write copies: many reads, few writes, e.g. listeners.'], ['91. `BlockingQueue`?', '`put` waits if full, `take` if empty: producer and consumer.'], ['92. `ReadWriteLock`?', 'Many readers or one writer.'], ['93. Is `Collections.synchronizedList` safe in a loop?', 'Only with your own `synchronized (list)` around it.']],
      c: ['warn', 'Two thread-safe calls in succession are not one thread-safe operation.'], on: ['mech', 'choice'], o: { mem: { hl: [1, 6] } }, note: 'map.computeIfAbsent(k, x -> new ArrayList<>())   // one atomic step', m: ['9', 'concurrent', '“check, then act?”'] },
    { tag: 'INTERVIEW', n: 'Problems', h: 'Deadlock, livelock, starvation (94–100)',
      p: ['For a deadlock four conditions must hold at once: mutual exclusion, hold and wait, no preemption, circular wait. In practice you break the **circle**: always take locks in the same order, for transfers for example by account number. Know how to find one as well: a thread dump names it.'],
      table: [['Question', 'Answer'], ['94. Race condition?', 'The result depends on the timing, such as check-then-act.'], ['95. Deadlock?', 'Two threads each wait for the lock the other holds.'], ['96. How do you avoid it?', 'Fixed order of locks, `tryLock` with timeout, hold only one lock.'], ['97. How do you find it?', '`jcmd <pid> Thread.print`: “Found one Java-level deadlock”.'], ['98. Livelock?', 'All react to each other without getting anywhere.'], ['99. Starvation?', 'A thread never gets its turn; a fair lock helps.'], ['100. How do you test concurrent code?', 'Many threads, a start latch, many repetitions, invariants; jcstress for the memory model.']],
      c: ['key', 'Same order everywhere = no circle = no deadlock.'], bad: ['cost'], on: ['choice'], o: { mem: { hl: [7] } }, note: 'Account first = a.id() < b.id() ? a : b;', m: ['7', 'problems', '“how do you find it?”'] },
    { tag: 'CASE', n: 'Scenarios', h: 'Scenario questions: which one do you take?',
      p: ['From two years of experience on the questions turn into situations. Answer with the choice **and the reason why not the obvious alternative**. “A counter for page views under high load: `LongAdder`, since with `AtomicLong` all threads fight for one memory cell.”',
        'If information is missing, ask: how many threads, more reads or writes, must the order be kept, may something be lost? Often the best answer is “no shared state at all”: immutable objects, one owner per item, or the database as the referee.'],
      table: [['Situation', 'Choice'], ['Cache with 1000 entries, oldest out', '`LinkedHashMap` in access order; shared: Caffeine'], ['Leaderboard, always sorted', '`TreeMap` / `ConcurrentSkipListMap`'], ['Load per key only once', '`computeIfAbsent` with a future as the value'], ['Three services in parallel, then combine', '`CompletableFuture.allOf` or structured concurrency'], ['At most 20 calls to a partner', '`Semaphore(20)`'], ['10 000 blocking requests', 'virtual threads'], ['Start only when 3 services are ready', '`CountDownLatch(3)`'], ['Transfer between accounts', 'locks ordered by id; in the DB a transaction']],
      c: ['tip', 'Name the obvious alternative and why it is worse here.'], on: ['cost', 'choice'], o: { mem: { hl: [7] } }, note: 'choice + reason + why not the other one', m: ['8', 'scenarios', '“why not X?”'] },
    { tag: 'RECAP', n: 'Drill', h: 'The ten you must not get wrong',
      p: ['If time is short, take these ten. They come up in practically every Java round, and each of them has one sentence that shows whether it has been understood.',
        'The in-depth lessons: M12–M13 collections, M21 threads, M22 memory model, M23 `java.util.concurrent`, M24 executors, M25 virtual threads.'],
      table: [['Question', 'The sentence that counts'], ['`HashMap` internals', 'mix, index, `equals`, tree from 8, resize at 75 %'], ['`equals`/`hashCode`', 'equal ⇒ same hash code'], ['`ArrayList` vs `LinkedList`', 'array vs nodes; nearly always `ArrayList`'], ['Fail-fast', '`modCount`; also with one thread'], ['`ConcurrentHashMap`', 'lock per bucket; compound steps with `merge`'], ['`sleep` vs `wait`', '`wait` releases the lock'], ['Object vs class lock', 'two different monitors'], ['`volatile`', 'visible, not atomic'], ['Pool order', 'core, queue, maximum, rejection'], ['Deadlock', 'same lock order everywhere']],
      c: ['key', 'Ten sentences. Say them aloud until they come without hesitation.'], on: ['q', 'mech', 'cost', 'choice'], note: 'mechanism → cost → choice', m: ['10', 'must', 'known'] },
  ],
  code: { title: 'JAVA', name: 'CollectionProof.java', note: 'Answers 6, 9, 16, 23, 25 and 32, proved.', src: `import java.util.*;

public class CollectionProof {
    record Person(String name, int age) {}

    static class Lru<K, V> extends LinkedHashMap<K, V> {
        private final int max;
        Lru(int max) { super(16, 0.75f, true); this.max = max; }                  // true = access order
        @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > max; }
    }
    public static void main(String[] args) {
        List<String> view = Arrays.asList("a", "b");
        view.set(0, "z");
        try { view.add("c"); } catch (UnsupportedOperationException e) { System.out.println("6  asList: set works " + view + ", add throws"); }

        List<Integer> numbers = new ArrayList<>(List.of(5, 1, 7));
        numbers.remove(1);
        numbers.remove(Integer.valueOf(7));
        System.out.println("9  by index, by value: " + numbers);

        int capacity = 16;
        while (capacity < 1000) capacity *= 2;
        System.out.println("16 capacity " + capacity + ", resize after " + (int) (capacity * 0.75) + " entries");
        System.out.println("12 collision: " + "Aa".hashCode() + " " + "BB".hashCode());

        Lru<String, Integer> cache = new Lru<>(2);
        cache.put("a", 1); cache.put("b", 2);
        cache.get("a");                                                            // a is used, b is now the eldest
        cache.put("c", 3);
        System.out.println("23 LRU: " + cache.keySet());

        Set<Person> byAge = new TreeSet<>(Comparator.comparingInt(Person::age));
        System.out.println("25 TreeSet: " + byAge.add(new Person("Asha", 30)) + " " + byAge.add(new Person("Ravi", 30)) + " size " + byAge.size());

        List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4));
        try { for (Integer x : list) if (x == 2) list.remove(x); }
        catch (ConcurrentModificationException e) { System.out.println("32 one thread, still a ConcurrentModificationException"); }
        list.removeIf(x -> x == 4);
        System.out.println("8  removeIf: " + list);
    }
}
`, out: `6  asList: set works [z, b], add throws
9  by index, by value: [5]
16 capacity 1024, resize after 768 entries
12 collision: 2112 2112
23 LRU: [a, c]
25 TreeSet: true false size 1
32 one thread, still a ConcurrentModificationException
8  removeIf: [1, 3]` },
  codes: [{ title: 'JAVA', name: 'ThreadProof.java', note: 'Class lock against object lock, the pool order, and a merge without lost updates.', local: 'real threads and locks', noviz: true, src: `import java.util.*;
import java.util.concurrent.*;

public class ThreadProof {
    static synchronized void classLock(CountDownLatch in, CountDownLatch out) throws InterruptedException { in.countDown(); out.await(); }
    synchronized String objectLock() { return "ran while the class lock was held"; }

    public static void main(String[] args) throws Exception {
        CountDownLatch in = new CountDownLatch(1), out = new CountDownLatch(1);
        Thread t = new Thread(() -> { try { classLock(in, out); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } });
        t.start();
        in.await();
        System.out.println("51 " + new ThreadProof().objectLock());          // two different monitors
        out.countDown();
        t.join();

        CountDownLatch gate = new CountDownLatch(1);
        ThreadPoolExecutor pool = new ThreadPoolExecutor(1, 2, 1, TimeUnit.SECONDS, new ArrayBlockingQueue<>(2));
        Runnable wait = () -> { try { gate.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } };
        for (int i = 1; i <= 5; i++) {
            try {
                pool.execute(wait);
                System.out.println("78 task " + i + ": threads " + pool.getPoolSize() + ", queue " + pool.getQueue().size());
            } catch (RejectedExecutionException e) { System.out.println("78 task " + i + ": rejected"); }
        }
        gate.countDown();
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);

        ConcurrentHashMap<String, Integer> hits = new ConcurrentHashMap<>();
        try (ExecutorService ex = Executors.newFixedThreadPool(4)) {
            for (int i = 0; i < 4; i++) ex.execute(() -> { for (int k = 0; k < 10_000; k++) hits.merge("home", 1, Integer::sum); });
        }
        System.out.println("85 merge: " + hits);
        Future<Integer> f = CompletableFuture.supplyAsync(() -> 20).thenCombine(CompletableFuture.supplyAsync(() -> 22), Integer::sum);
        System.out.println("83 thenCombine: " + f.get());
    }
}
`, out: `51 ran while the class lock was held
78 task 1: threads 1, queue 0
78 task 2: threads 1, queue 1
78 task 3: threads 1, queue 2
78 task 4: threads 2, queue 2
78 task 5: rejected
85 merge: {home=40000}
83 thenCombine: 42` }],
  quiz: [['What does `wait()` do that `Thread.sleep()` does not?', ['It pauses the thread', 'It releases the monitor', 'It ends the thread'], 1, 'Others can enter the synchronized block in the meantime.'], ['In which order does a `ThreadPoolExecutor` react to load?', ['Core threads, queue, more threads, rejection', 'All threads, then the queue', 'Queue, core threads, rejection'], 0, 'With an unbounded queue the maximum is never reached.'], ['A static and an instance method are both `synchronized`. Can two threads run them at the same time?', ['No', 'Yes, the locks are different objects'], 1, 'X.class and this.']],
  cheat: ['Mechanism → cost → choice.', 'HashMap: mix, index, equals, tree from 8 (64 buckets), resize at 75 %.', 'TreeSet: comparator 0 = same element.', 'ConcurrentModificationException also with one thread; `removeIf`.', '`start` ≠ `run`; `wait` releases the lock, `sleep` does not.', 'Instance lock `this`, class lock `X.class`.', '`volatile`: visible, not atomic; counter → `AtomicInteger`, `LongAdder`.', 'Pool: core → queue → maximum → rejection.', 'Compound steps: `putIfAbsent`, `computeIfAbsent`, `merge`.', 'Deadlock: same lock order.'],
}),
'interview-jvm': lesson({
  min: 32,
  learn: ['Draw the memory areas of the JVM and say what lies where', 'Explain garbage collection from roots to G1 and ZGC', 'Name the class-loading phases and the typical errors', 'Describe how the JIT makes code fast', 'Walk through a memory leak, a CPU spike and an `OutOfMemoryError` step by step', 'Read heap and GC settings, also in a container'],
  met: ['Questions', 'Area', 'Tool'],
  boxes: [['cl', 'Class loader', 'folder', 'load, link, initialise'], ['mem', 'Memory areas', 'db', 'heap, stacks, metaspace'], ['gc', 'Collector', 'filter', 'G1, ZGC, …'], ['jit', 'JIT compiler', 'bolt', 'C1 and C2']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RUNTIME AREAS', c: ['heap: young', 'heap: old', 'metaspace', 'code cache', 'thread stacks', 'direct memory'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: 'JVM questions are about diagnosis',
      p: ['Below three years of experience usually only “stack or heap?” and “what is garbage collection?” are asked. Above that the questions turn into situations: “The service uses more and more memory. What do you do?” Nobody expects you to know all flags. What is expected is an **order**: observe, form a hypothesis, choose a tool, confirm.',
        'So this lesson has two halves: the short questions as tables, and the scenarios as a sequence of steps. Draw the box picture above once by hand: class loader, memory areas, collector, JIT. Almost every JVM question can be placed in one of these four boxes, and placing it is already half of the answer.'],
      c: ['key', 'Place the question first: loading, memory, collection or execution?'], on: ['cl', 'mem', 'gc', 'jit'], f: [['cl', 'mem', 'data', 'classes'], ['mem', 'gc', 'data', ''], ['mem', 'jit', 'data', 'bytecode']], note: 'observe → hypothesis → tool → confirm → fix', m: ['60', 'all', '`jcmd`'] },
    { tag: 'INTERVIEW', n: 'Areas', h: 'Memory areas (1–9)',
      p: ['Say which areas are **per thread** (stack, program counter, native stack) and which are **shared** (heap, metaspace, code cache). The total memory of a Java process is always more than `-Xmx`: that explains why a container with a limit equal to the heap size is killed.'],
      table: [['Question', 'Answer'], ['1. Stack vs heap?', 'Frames with local variables per thread; objects for all.'], ['2. What is in a stack frame?', 'Local variables, operand stack, reference to the constant pool of the class.'], ['3. What is metaspace?', 'Class metadata in native memory, since 8 instead of PermGen; grows without limit by default.'], ['4. Where are static fields?', 'In the `Class` object on the heap.'], ['5. Where is the string pool?', 'In the heap, since 7.'], ['6. How large is an empty object?', '16 bytes: 12 header plus padding; with compact headers (default in 27) 8.'], ['7. Is every object on the heap?', 'Logically yes; the JIT can take small ones apart (scalar replacement).'], ['8. What is a TLAB?', 'A private piece of Eden per thread: allocating is moving a pointer.'], ['9. What does the process need besides the heap?', 'Metaspace, code cache, stacks, direct buffers, GC structures.']],
      c: ['warn', 'Container limit = `-Xmx` means: killed. Leave 25 to 50 % for the rest.'], on: ['mem'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'RSS = heap + metaspace + code cache + threads × stack + direct + GC', m: ['9', 'memory', 'NMT'] },
    { tag: 'INTERVIEW', n: 'GC basics', h: 'Garbage collection (10–19)',
      p: ['Start with **reachability**, not with “unused objects”: what can be reached from a root (stacks, static fields, JNI) lives, everything else is garbage, cycles included. Then the generational hypothesis: most objects die young. From these two statements the rest follows.'],
      table: [['Question', 'Answer'], ['10. When is an object garbage?', 'When it can no longer be reached from a GC root.'], ['11. What are GC roots?', 'Local variables of live threads, static fields, JNI references, held monitors.'], ['12. Why not reference counting?', 'Cycles would never be freed.'], ['13. How does a young collection work?', 'Survivors of Eden are copied to a survivor space; the rest is free without further work.'], ['14. When does an object become old?', 'After a number of survived collections (at most 15), or earlier if space is short.'], ['15. Minor, major, full?', 'Young; old; the whole heap, usually with a long pause.'], ['16. Stop-the-world?', 'All application threads wait at a safepoint.'], ['17. Mark, sweep, compact?', 'Mark the living, free the dead, move together against gaps.'], ['18. Why is a copying collector cheap when much dies?', 'The cost depends on the survivors, not on the garbage.'], ['19. `finalize`?', 'Deprecated: unpredictable. Use `Cleaner` or try-with-resources.']],
      c: ['key', 'The cost of a young collection grows with what survives, not with what dies.'], on: ['gc', 'mem'], o: { mem: { hl: [0, 1] } }, note: 'root → a → b ↔ c      d ↔ e  (cycle without root = garbage)', m: ['10', 'GC', '`-Xlog:gc`'] },
    { tag: 'INTERVIEW', n: 'Collectors', h: 'Which collector? (20–28)',
      p: ['Three goals pull in different directions: **throughput** (little CPU for the GC), **pause time** and **memory**. No collector wins all three. Name your goal first, then the collector, and say that you decide with a GC log and not by feeling.'],
      table: [['Question', 'Answer'], ['20. Serial?', 'One thread, small heaps, little overhead.'], ['21. Parallel?', 'Maximum throughput, long pauses: batch jobs.'], ['22. G1?', 'Default. Heap in regions, collects those with the most garbage first, pause goal 200 ms.'], ['23. ZGC?', 'Pauses below one millisecond, also with terabytes; needs more CPU and memory. Generational, and only so since 24.'], ['24. Shenandoah?', 'Same goal as ZGC, from Red Hat; not in Oracle’s builds.'], ['25. CMS?', 'Removed in 14.'], ['26. What does `MaxGCPauseMillis` do?', 'A goal, not a guarantee. Too small: many collections, less throughput.'], ['27. Humongous object?', 'In G1 larger than half a region: goes directly to old regions.'], ['28. When do you change the collector?', 'When the log shows that pauses violate the target and tuning the heap is not enough.']],
      c: ['key', 'Throughput → Parallel. Balance → G1. Shortest pauses → ZGC.'], on: ['gc'], o: { mem: { hl: [0, 1] } }, v: 'Java 24: ZGC generational only', note: '-XX:+UseZGC      -XX:+UseParallelGC      -Xlog:gc*:file=gc.log', m: ['9', 'GC', 'GC log'] },
    { tag: 'INTERVIEW', n: 'References', h: 'References and leaks (29–35)',
      p: ['“Java has a garbage collector, so there are no memory leaks” is a trick question. A leak in Java is an object that is **reachable but no longer needed**. The collector does its job correctly; the mistake is a forgotten reference.'],
      table: [['Question', 'Answer'], ['29. Typical leaks?', 'Static collections, caches without a limit, listeners not removed, `ThreadLocal` in pools, inner classes.'], ['30. How does `ThreadLocal` leak?', 'The pool thread lives on and holds the value: `remove()` in `finally`.'], ['31. Soft reference?', 'Cleared when memory is short; unsuitable as a cache strategy.'], ['32. Weak reference?', 'Cleared at the next collection; `WeakHashMap`.'], ['33. Phantom reference?', 'Reports that the object is gone, for cleaning up; `Cleaner` uses it.'], ['34. Class-loader leak?', 'After redeployment an old thread or driver still holds the old loader and all its classes.'], ['35. How do you recognise a leak in a graph?', 'The heap **after** full collections rises steadily; the sawtooth’s lower edge climbs.']],
      c: ['warn', 'Leak in Java = reachable but no longer needed.'], bad: ['mem'], o: { mem: { hl: [1] } }, note: 'static final Map<String, Session> CACHE = new HashMap<>();   // nobody removes', m: ['7', 'leaks', 'heap dump'] },
    { tag: 'INTERVIEW', n: 'Class loading', h: 'Class loading (36–43)',
      p: ['Three phases: **loading** (bytes to `Class` object), **linking** (verify, prepare, resolve), **initialisation** (static fields and blocks). Initialisation runs exactly once, at first active use, and is protected by a lock; the holder idiom for singletons depends on this.'],
      table: [['Question', 'Answer'], ['36. Which class loaders are there?', 'Bootstrap, platform, application; plus your own.'], ['37. Parent delegation?', 'Ask the parent first; nobody can replace `java.lang.String`.'], ['38. When is a class the same?', 'Same name **and** same loader; otherwise `ClassCastException` “X cannot be cast to X”.'], ['39. When is a class initialised?', 'On `new`, static method, non-constant static field. Not when an array of it is created.'], ['40. `ExceptionInInitializerError`?', 'Exception in a static block; afterwards every use gives `NoClassDefFoundError`.'], ['41. `NoSuchMethodError`?', 'Another version of the library at run time than at compile time.'], ['42. Who breaks the delegation?', 'Servlet containers: the web application’s own classes first.'], ['43. What does the verifier check?', 'Types on the stack, jumps, access rights: manipulated bytecode is rejected.']],
      c: ['tip', '`NoSuchMethodError` = version conflict. Look at `mvn dependency:tree`.'], on: ['cl'], o: { mem: { hl: [2] } }, note: 'load → verify → prepare → resolve → initialise', m: ['8', 'classes', '`-Xlog:class+load`'] },
    { tag: 'INTERVIEW', n: 'JIT', h: 'JIT compiler and start-up (44–52)',
      p: ['Code begins in the interpreter; hot methods are compiled by **C1** quickly and with counters, and later by **C2** with strong optimisation. The most important optimisation is **inlining**: only when the called method is copied in can the compiler see across calls. That is why small methods are fast, contrary to a widespread belief.'],
      table: [['Question', 'Answer'], ['44. What is hot?', 'Counters for calls and loops; C2 from about 5000 calls (tier 4).'], ['45. What is inlining?', 'The body of the called method replaces the call: up to 35 bytes always, hot ones up to 325.'], ['46. Escape analysis?', 'An object that does not leave the method need not be allocated.'], ['47. Deoptimisation?', 'An assumption no longer holds (new subclass): back to the interpreter.'], ['48. OSR?', 'Switches to compiled code in the middle of a running loop.'], ['49. Why is the first request slow?', 'Classes are loaded, code is interpreted. Warm-up.'], ['50. How do you measure correctly?', 'JMH: warm-up, forks, results used. Not `currentTimeMillis` around a loop.'], ['51. Faster start-up?', 'AOT cache (24+), CDS, Spring AOT, fewer beans; GraalVM native image.'], ['52. Native image: advantages and price?', 'Starts in milliseconds, less memory; long build, reflection must be declared, lower peak performance.']],
      c: ['key', 'Small methods are inlined. Splitting up code does not make it slow.'], on: ['jit'], o: { mem: { hl: [3] } }, note: 'interpreter → C1 (tier 3, counters) → C2 (tier 4)', m: ['9', 'JIT', 'JMH, JFR'] },
    { tag: 'INTERVIEW', n: 'Settings', h: 'Flags and containers (53–60)',
      p: ['Do not recite a list of flags; name five that you really set, with a reason. And know that a modern JVM recognises the container’s limits on its own: without a setting it takes only a **quarter** of the memory as maximum heap, which is a waste in a container with one process.'],
      table: [['Question', 'Answer'], ['53. `-Xms` and `-Xmx`?', 'Initial and maximum heap; often equal on servers.'], ['54. Heap in the container?', '`-XX:MaxRAMPercentage=70` instead of a fixed value.'], ['55. Default maximum heap?', 'A quarter of the available memory.'], ['56. `-Xss`?', 'Stack size per thread, 1 MB on 64-bit Linux.'], ['57. Always set?', '`-XX:+HeapDumpOnOutOfMemoryError`, `-XX:+ExitOnOutOfMemoryError`, GC log.'], ['58. Exit code 137?', 'Killed from outside by the kernel (memory limit); no Java exception, no dump.'], ['59. CPU limit in the container?', '`availableProcessors` follows it: fewer GC threads and smaller pools.'], ['60. Tools?', '`jcmd` (everything), JFR and Mission Control, Eclipse MAT for dumps, async-profiler.']],
      c: ['warn', '137 is not an `OutOfMemoryError`. The kernel was faster; look outside the heap.'], on: ['mem', 'gc'], o: { mem: { hl: [0, 1, 4] } }, note: 'jcmd <pid> VM.flags      jcmd <pid> GC.heap_info      jcmd <pid> Thread.print', m: ['8', 'operation', '`jcmd`'] },
    { tag: 'CASE', n: 'Memory rises', h: 'Scenario: “Memory rises until the service crashes”',
      p: ['**Observe**: is it the heap or the process? GC log or metric “heap after GC”. If the lower edge climbs, it is a heap leak. If the heap is flat but the process grows, look at metaspace, threads and direct buffers with Native Memory Tracking. **Narrow down**: two class histograms at an interval, `jcmd <pid> GC.class_histogram`: what is growing?',
        '**Prove**: a heap dump, opened in Eclipse MAT. The *dominator tree* shows who holds the most, “path to GC roots” why it lives. Typically it ends at a static map or a `ThreadLocal`. **Fix**: limit, expiry or `remove()`. **Safeguard**: a load test with the same curve, and an alarm on heap after GC. Restarting and doubling `-Xmx` only postpone it; say so.'],
      c: ['key', 'Heap after GC, histogram twice, dump, path to the root.'], bad: ['mem'], on: ['gc'], o: { mem: { hl: [1] } }, note: 'jcmd <pid> GC.class_histogram | head      jcmd <pid> GC.heap_dump /tmp/h.hprof', m: ['–', 'leak', 'MAT'] },
    { tag: 'CASE', n: 'CPU spike', h: 'Scenario: “CPU at 100 %”',
      p: ['**Which thread?** On Linux `top -H -p <pid>`; convert the thread number to hexadecimal and look for it as `nid=0x…` in the thread dump (newer dumps also show it in decimal). If they are GC threads, it is not a CPU problem but a memory problem: the heap is nearly full and the collector runs constantly.',
        'If it is an application thread, take **three dumps ten seconds apart**. If the same method is on top each time, you have the culprit: an endless loop, a regular expression with catastrophic backtracking, `list.contains` in a loop, JSON of enormous size. More convenient and safe in production: a one-minute JFR recording and the flame graph. Without load and everything hanging? Then the same dumps show `BLOCKED` threads.'],
      c: ['tip', 'One dump is a photo, three are a film. Always take three.'], bad: ['jit'], on: ['mem'], o: { mem: { hl: [4] } }, note: 'jcmd <pid> JFR.start duration=60s filename=/tmp/cpu.jfr', m: ['–', 'CPU', 'JFR'] },
    { tag: 'CASE', n: 'OutOfMemoryError', h: 'Scenario: “`OutOfMemoryError`: and now?”',
      p: ['First read the **text** behind it, since there are several errors with the same name. `Java heap space`: too little heap or a leak. `Metaspace`: too many classes, usually a class-loader leak or generated proxies. `GC overhead limit exceeded`: the collector uses 98 % of the time and frees almost nothing. `unable to create native thread`: too many threads or a system limit, not the heap.',
        'Then: is it a leak (rising over days) or a single large request (sudden)? An unlimited query that loads a million rows is more frequent than a real leak. The thread name and the stack trace of the error are only hints: it hits whoever asks for memory last, not whoever wasted it. That is why the dump written at the moment of the error is so valuable.'],
      table: [['Text', 'First suspicion'], ['`Java heap space`', 'leak or one huge result'], ['`GC overhead limit exceeded`', 'heap nearly full for a long time'], ['`Metaspace`', 'class-loader leak, proxies'], ['`unable to create native thread`', 'threads without a limit, ulimit'], ['`Requested array size exceeds VM limit`', 'absurd array size']],
      c: ['warn', 'The thread that gets the error is rarely the one that caused it.'], bad: ['mem', 'gc'], o: { mem: { hl: [0, 1, 2] } }, note: '-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps', m: ['5 texts', 'OOM', 'dump'] },
    { tag: 'CASE', n: 'Slow after deploy', h: 'Scenario: “Slow only after a deployment” and long pauses',
      p: ['**The first minutes slow**: warm-up. Classes are loaded, connections opened, caches filled, the JIT is still compiling. Remedies: a readiness probe only after some warm-up requests, shifting traffic gradually, an AOT cache. In a container with a tight CPU limit the JIT competes with your requests; more CPU for the start helps noticeably.',
        '**Individual requests of a second**: compare the times with the GC log. If a pause is at the same moment, look at the cause in brackets: `Evacuation Failure` or a `Full GC` indicates a heap that is too small, `Humongous Allocation` large arrays. If there is no pause, it was not the GC; then look at locks, the connection pool and the other side. Proof first, flags later.'],
      c: ['tip', 'Lay the GC log over the slow requests. Only then blame the collector.'], on: ['jit', 'gc'], o: { mem: { hl: [3] } }, note: '[12.345s][info][gc] GC(87) Pause Full (G1 Compaction Pause) 3980M->3702M(4096M) 1843.221ms', m: ['–', 'latency', 'GC log'] },
    { tag: 'PROBLEM', n: 'Wrong beliefs', h: 'Eight sentences you should not say',
      p: ['These statements are widespread, and an experienced interviewer reacts to each of them. In the table there is the correct version. If you hear one of them as a question (“is it true that …?”), answer with the mechanism.'],
      table: [['Often heard', 'Correct'], ['“`System.gc()` frees memory”', 'a request; can cause a full collection, usually harmful'], ['“Set the variable to `null` so that the GC takes it”', 'unnecessary for local variables; sensible only for long-lived fields'], ['“More heap is always better”', 'longer full collections, and above 32 GB no compressed pointers'], ['“Java is slow because it is interpreted”', 'hot code is compiled to machine code'], ['“Creating objects is expensive”', 'about ten instructions; surviving is what costs'], ['“Static variables are in the stack / metaspace”', 'on the heap, in the `Class` object'], ['“Java has no memory leaks”', 'reachable but not needed'], ['“ZGC is always better”', 'costs throughput and memory']],
      c: ['warn', 'Never call `System.gc()` in application code.'], bad: ['gc'], note: '-XX:+DisableExplicitGC   // ignores calls from libraries', m: ['8', 'myths', '–'] },
    { tag: 'RECAP', n: 'Rules', h: 'JVM on one page',
      p: ['In an interview, a calm sequence counts for more than exotic flags. Practise the three scenarios aloud, two minutes each: memory, CPU, `OutOfMemoryError`. If you have experienced one of them yourself, tell that instead: what you saw, what you suspected, how you proved it.',
        'In depth: M26 class loading, M27 memory and GC, M28 JIT, profiling and troubleshooting.'],
      table: [['Symptom', 'First look', 'Then'], ['heap after GC rises', 'histogram twice', 'dump, dominator tree'], ['process grows, heap flat', '`VM.native_memory`', 'threads, metaspace, direct'], ['CPU 100 %', 'which threads?', 'three dumps, JFR'], ['hangs without CPU', 'thread dump', 'deadlock, pool empty'], ['single slow requests', 'GC log', 'locks, connection pool'], ['exit code 137', 'container limit', 'memory outside the heap'], ['`NoSuchMethodError`', '`dependency:tree`', 'fix the version']],
      c: ['key', 'Symptom → area → tool → proof → fix.'], on: ['cl', 'mem', 'gc', 'jit'], note: 'jcmd is one tool for almost everything', m: ['60 + 4', 'all', '`jcmd`'] },
  ],
  code: { title: 'JAVA', name: 'JvmProof.java', note: 'Initialisation once and lazily, the holder idiom, failing initialisation, weak references.', local: 'garbage collection and error details differ in the browser JVM', noviz: true, src: `import java.lang.ref.*;
import java.util.*;

public class JvmProof {
    static class Lazy { static { System.out.println("   Lazy initialised"); } static final int CONST = 7; static int value = 8; }
    static class Single {
        private static class Holder { static { System.out.println("   Holder initialised"); } static final Single INSTANCE = new Single(); }
        static Single get() { return Holder.INSTANCE; }
    }
    static class Broken { static int v = Integer.parseInt("x"); }

    static int depth = 0;
    static void recurse() { depth++; recurse(); }

    public static void main(String[] args) throws Exception {
        System.out.println("39 array:    " + new Lazy[1].length);
        System.out.println("39 constant: " + Lazy.CONST);
        System.out.println("39 field:    " + Lazy.value);
        System.out.println("36 holder:   " + (Single.get() == Single.get()));

        for (int i = 0; i < 2; i++)
            try { System.out.println(Broken.v); } catch (Throwable t) { System.out.println("40 use " + (i + 1) + ":    " + t.getClass().getSimpleName()); }

        System.out.println("37 loaders:  String " + String.class.getClassLoader() + ", own class: " + (JvmProof.class.getClassLoader() == ClassLoader.getSystemClassLoader()));

        try { recurse(); } catch (StackOverflowError e) { System.out.println("   stack overflow after more than 1000 frames: " + (depth > 1000)); }

        Object key = new Object();
        WeakReference<Object> held = new WeakReference<>(key), loose = new WeakReference<>(new Object());
        for (int i = 0; i < 50 && loose.get() != null; i++) { System.gc(); Thread.sleep(10); }
        System.out.println("32 weak:     held " + (held.get() != null) + ", loose " + (loose.get() != null));
        Reference.reachabilityFence(key);
    }
}
`, out: `39 array:    1
39 constant: 7
   Lazy initialised
39 field:    8
   Holder initialised
36 holder:   true
40 use 1:    ExceptionInInitializerError
40 use 2:    NoClassDefFoundError
37 loaders:  String null, own class: true
   stack overflow after more than 1000 frames: true
32 weak:     held true, loose false` },
  codes: [{ title: 'JAVA', name: 'Reachability.java', note: 'Marking in twenty lines: cycles without a root are garbage.', src: `import java.util.*;

public class Reachability {
    final Map<String, List<String>> refs = new TreeMap<>();
    void ref(String from, String... to) { refs.computeIfAbsent(from, k -> new ArrayList<>()).addAll(List.of(to)); for (String t : to) refs.putIfAbsent(t, new ArrayList<>()); }

    Set<String> mark(String... roots) {                         // what the collector does: follow references from the roots
        Set<String> alive = new TreeSet<>();
        Deque<String> todo = new ArrayDeque<>(List.of(roots));
        while (!todo.isEmpty()) {
            String o = todo.pop();
            if (alive.add(o)) todo.addAll(refs.getOrDefault(o, List.of()));
        }
        return alive;
    }
    public static void main(String[] args) {
        Reachability heap = new Reachability();
        heap.ref("order", "customer", "item");
        heap.ref("customer", "order");                          // cycle, but reachable
        heap.ref("x", "y");
        heap.ref("y", "x");                                     // cycle without a root
        heap.ref("CACHE", "session1", "session2");              // static map: keeps everything alive
        Set<String> alive = heap.mark("order", "CACHE");
        Set<String> dead = new TreeSet<>(heap.refs.keySet());
        dead.removeAll(alive);
        System.out.println("alive   " + alive);
        System.out.println("garbage " + dead);
        System.out.println("after the method returns: " + heap.mark("CACHE"));
    }
}
`, out: `alive   [CACHE, customer, item, order, session1, session2]
garbage [x, y]
after the method returns: [CACHE, session1, session2]` }, { title: 'SHELL', name: 'first-aid.sh', note: 'The commands for the scenarios.', src: `jcmd                                          # which JVMs are running?
jcmd <pid> VM.flags                           # effective settings
jcmd <pid> GC.heap_info                       # how full?
jcmd <pid> GC.class_histogram | head -20      # what fills it? (twice, at an interval)
jcmd <pid> GC.heap_dump /tmp/heap.hprof       # for Eclipse MAT; stops the application for a moment
jcmd <pid> Thread.print > t1.txt              # three times, 10 s apart
top -H -p <pid>                               # Linux: which thread uses CPU?
jcmd <pid> JFR.start duration=60s filename=/tmp/rec.jfr
jcmd <pid> VM.native_memory summary           # needs -XX:NativeMemoryTracking=summary at start
` }],
  quiz: [['What is a memory leak in Java?', ['Memory that the collector forgot', 'Objects that are reachable but no longer needed', 'A too small stack'], 1, 'The forgotten reference is the bug.'], ['The container ends with exit code 137. What happened?', ['An `OutOfMemoryError`', 'A deadlock', 'The kernel killed the process at its memory limit'], 2, 'Memory outside the heap counts as well.'], ['Why is a young collection cheap although much dies?', ['Only the survivors are copied', 'It runs only at night', 'It does not stop any thread'], 0, 'The cost depends on what survives.']],
  cheat: ['Per thread: stack, PC. Shared: heap, metaspace, code cache.', 'Alive = reachable from a root; cycles do not matter.', 'G1 default; Parallel for throughput; ZGC for pauses below 1 ms.', 'Load → link → initialise, once, at first active use.', 'Class = name + loader. `NoSuchMethodError` = version conflict.', 'C1 → C2; inlining is the key; warm-up.', 'Leak: heap after GC, histogram, dump, path to root.', 'CPU: thread, three dumps, JFR.', 'Container: `MaxRAMPercentage`, 137 = killed.'],
}),
'interview-spring': lesson({
  min: 38,
  learn: ['Answer every item of the roadmap’s “Spring Boot Topics”', 'Explain dependency injection, scopes and life cycle in one minute each', 'Say how auto-configuration works instead of “Boot does it by magic”', 'Answer the proxy questions: `@Transactional`, `@Async`, AOP', 'Discuss N+1, lazy loading, transactions and isolation in Spring Data', 'Explain security, testing and operation of a Boot service'],
  met: ['Questions', 'Area', 'Typical follow-up'],
  boxes: [['web', 'Web layer', 'globe', 'controller, status codes'], ['svc', 'Service', 'gear', 'logic, transactions'], ['repo', 'Repository', 'db', 'Spring Data JPA'], ['ctx', 'Container', 'layers', 'beans, proxies, config']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TOPICS', c: ['DI', 'scopes', 'Boot', 'MVC', 'Data JPA', 'transactions', 'security', 'AOP', 'tests'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: 'The question behind “what does this annotation do?”',
      p: ['Spring interviews begin with annotations and end with proxies. “What does `@Transactional` do?” – “It opens a transaction.” – “And if I call the method from the same class?” Whoever has only learnt annotations by heart stops here. Therefore learn for each one: *who* reads it, *when*, and *what is created* as a result.',
        'Three ideas explain nearly everything. The **container** creates objects and connects them. **Post-processors** may replace a bean by a **proxy**. **Auto-configuration** registers beans if a condition is met. Whenever you do not know an answer, ask yourself which of the three is behind it; it usually leads to the answer.'],
      c: ['key', 'Container, proxy, condition: three mechanisms behind a hundred annotations.'], on: ['web', 'svc', 'repo', 'ctx'], f: [['web', 'svc', 'data', ''], ['svc', 'repo', 'data', '']], note: 'annotation → who reads it? → when? → what is created?', m: ['80', 'all', '“and how?”'] },
    { tag: 'INTERVIEW', n: 'DI', h: 'Dependency injection (1–10)',
      p: ['Roadmap: *@Autowired, @Qualifier, @Component, @Service, @Repository, @Controller*. The three stereotypes are technically nearly identical to `@Component`; the exception is worth mentioning: `@Repository` additionally translates persistence exceptions.'],
      table: [['Question', 'Answer'], ['1. Inversion of control?', 'The container creates and connects objects, not your code.'], ['2. Dependency injection?', 'The way it does so: dependencies come from outside, best through the constructor.'], ['3. Why constructor injection?', '`final` fields, nothing forgotten, testable without Spring, cycles become visible.'], ['4. `@Autowired`: when needed?', 'Not with a single constructor.'], ['5. `@Component`, `@Service`, `@Repository`, `@Controller`?', 'All are found by scanning. `@Repository` translates exceptions, `@Controller` is found by MVC.'], ['6. Two beans of one type?', '`NoUniqueBeanDefinitionException`; solve with `@Qualifier`, `@Primary` or the parameter name.'], ['7. `@Component` vs `@Bean`?', 'On your own class; on a method, for foreign classes or with logic.'], ['8. BeanFactory vs ApplicationContext?', 'Bare container; plus events, i18n, environment, eager singletons.'], ['9. Circular dependency?', 'Boot refuses it by default. Redesign: a third class or an event.'], ['10. All implementations at once?', 'Inject `List<PaymentMethod>` or `Map<String, PaymentMethod>`.']],
      c: ['key', 'Constructor injection, `final` fields, no `@Autowired` on fields.'], on: ['ctx'], o: { mem: { hl: [0] } }, note: 'OrderService(OrderRepository repo, Clock clock) { … }', m: ['10', 'DI', '“why not on the field?”'] },
    { tag: 'INTERVIEW', n: 'Scopes', h: 'Bean scopes and life cycle (11–18)',
      p: ['Roadmap: *Singleton scope (default), Prototype scope*. The best-known trap: a prototype injected into a singleton is created only **once**, since the singleton is only injected once. And singleton means one per **container**, not per JVM, and says nothing about thread safety.'],
      table: [['Question', 'Answer'], ['11. Which scopes?', 'singleton, prototype; web: request, session, application, websocket.'], ['12. Spring singleton vs pattern?', 'One per container and bean name; the class itself may be instantiated any number of times.'], ['13. Are singletons thread-safe?', 'No. No mutable fields; state belongs in parameters or the database.'], ['14. Prototype in a singleton?', 'Stays the same one. `ObjectProvider<T>` fetches a new one each time.'], ['15. Life cycle?', 'Constructor → injection → `@PostConstruct` → (proxy) → use → `@PreDestroy`.'], ['16. `@PreDestroy` with prototype?', 'Is never called; the container forgets the object.'], ['17. `BeanPostProcessor`?', 'Sees each bean after creation and may replace it, for example by a proxy.'], ['18. Eager or lazy?', 'Singletons at start; `@Lazy` on first use. Eager finds errors early.']],
      c: ['warn', 'Spring singletons are shared by all request threads. No request data in fields!'], on: ['ctx', 'svc'], o: { mem: { hl: [1] } }, note: 'private int count;   // in a @Service: a race condition', m: ['8', 'scopes', '“thread-safe?”'] },
    { tag: 'INTERVIEW', n: 'Boot', h: 'Spring Boot, starters, configuration (19–30)',
      p: ['Roadmap: *Auto-Configuration, starter dependencies, application.properties/yml, pom.xml, .m2*. The sentence for auto-configuration: “Boot reads a list of configuration classes from the JARs and activates those whose conditions are met, `@ConditionalOnClass` and `@ConditionalOnMissingBean`. My own bean therefore wins.”'],
      table: [['Question', 'Answer'], ['19. Spring vs Spring Boot?', 'Framework; plus auto-configuration, starters, embedded server, Actuator.'], ['20. `@SpringBootApplication`?', '`@SpringBootConfiguration` + `@EnableAutoConfiguration` + `@ComponentScan`.'], ['21. How does auto-configuration work?', 'List in `AutoConfiguration.imports`, each class with conditions.'], ['22. How do I override it?', 'With a bean of my own, or properties; exclude with `exclude`.'], ['23. How do I see what was activated?', 'Start with `--debug`: conditions report; Actuator `/conditions`.'], ['24. What is a starter?', 'A POM that brings matching dependencies: web, data-jpa, security, test.'], ['25. Properties vs YAML?', 'Same content; in the same place properties win.'], ['26. Order of sources?', 'Command line > environment variables > profile file > `application.properties` > defaults.'], ['27. `@Value` vs `@ConfigurationProperties`?', 'Single value; group with types, validation, relaxed names.'], ['28. Profiles?', '`application-prod.yml`, `@Profile`; activated with `spring.profiles.active`.'], ['29. Where do the versions come from?', 'From the BOM of the Boot parent; no version for known libraries.'], ['30. What does Maven do with the dependencies?', 'Loads them from Maven Central into `~/.m2`, from there to the class path.']],
      c: ['key', 'Condition met and no bean of yours: Boot creates one.'], on: ['ctx'], o: { mem: { hl: [2] } }, v: 'Spring Boot 4', note: '@AutoConfiguration @ConditionalOnClass(DataSource.class) … @ConditionalOnMissingBean', m: ['12', 'Boot', '“and how exactly?”'] },
    { tag: 'INTERVIEW', n: 'REST', h: 'Spring MVC and REST (31–42)',
      p: ['Roadmap: *@GetMapping, @PostMapping, status codes 200, 201, 404, 409, 5xx, controllers*. For “what happens with a request?” have the way ready: filters → `DispatcherServlet` → handler mapping → interceptors → controller → message converter → response.'],
      table: [['Question', 'Answer'], ['31. `@Controller` vs `@RestController`?', 'View name; plus `@ResponseBody`: the return value becomes JSON.'], ['32. `DispatcherServlet`?', 'Front controller: receives everything and distributes it.'], ['33. `@PathVariable`, `@RequestParam`, `@RequestBody`?', 'Part of the path; query parameter; body as an object.'], ['34. 200, 201, 204?', 'OK; created, with `Location`; success without a body.'], ['35. 400, 401, 403, 404, 409?', 'Bad request; not logged in; not allowed; missing; conflict.'], ['36. 500, 502, 503, 504?', 'Own error; bad answer from upstream; overloaded; upstream timeout.'], ['37. PUT vs PATCH vs POST?', 'Replace, idempotent; change part; create or trigger, not idempotent.'], ['38. Error handling?', '`@RestControllerAdvice` with `@ExceptionHandler`, `ProblemDetail` as the format.'], ['39. Validation?', '`@Valid` plus constraints on the DTO; 400 on violation.'], ['40. Why DTOs and not entities?', 'No lazy errors, no secret fields, API independent of the table.'], ['41. Filter vs interceptor?', 'Servlet level, before MVC; within MVC, knows the handler.'], ['42. Pagination?', '`Pageable` with a maximum size; for deep pages keyset.']],
      c: ['tip', '401: who are you? 403: I know you, but no.'], on: ['web'], o: { mem: { hl: [3] } }, note: 'return ResponseEntity.created(uri).body(dto);   // 201 + Location', m: ['12', 'web', '“which status?”'], hub: [['rest', 'status-codes']] },
    { tag: 'INTERVIEW', n: 'Data JPA', h: 'Spring Data JPA (43–54)',
      p: ['Roadmap: *CrudRepository, JpaRepository, @Entity, FetchType.LAZY vs EAGER*. From “lazy or eager?” the way leads directly to the N+1 problem. Correct answer: map everything lazily, and load per query exactly what is needed with `JOIN FETCH` or an entity graph.'],
      table: [['Question', 'Answer'], ['43. `CrudRepository` vs `JpaRepository`?', 'Basic operations; plus `flush`, batch deletion, lists, paging.'], ['44. Who implements the interface?', 'Spring creates a proxy at start.'], ['45. How does `findByEmail` work?', 'The method name is parsed at start; a typing mistake prevents the start.'], ['46. JPA, Hibernate, Spring Data?', 'Standard; implementation; layer above with repositories.'], ['47. `@Entity` needs?', '`@Id`, a no-arg constructor (not private), not final.'], ['48. LAZY vs EAGER?', 'On access; immediately. Default: `ToMany` lazy, `ToOne` eager.'], ['49. N+1 problem?', 'One query for the list plus one for each row. `JOIN FETCH`, `@EntityGraph`, batch size.'], ['50. `LazyInitializationException`?', 'Access after the session is closed. Load in the transaction, return a DTO.'], ['51. Dirty checking?', 'Changes to managed entities are written on commit, without `save`.'], ['52. Entity states?', 'transient, managed, detached, removed.'], ['53. `save`: insert or update?', '`persist` if new (id `null` or version `null`), otherwise `merge`.'], ['54. Open session in view?', 'Keeps the session open until the response: hides N+1. Turn it off.']],
      c: ['key', 'Everything LAZY, load per query with `JOIN FETCH`.'], on: ['repo'], o: { mem: { hl: [4] } }, note: '@Query("select o from Order o join fetch o.items where o.id = :id")', m: ['12', 'JPA', '“and N+1?”'], hub: [['sql', 'spring-data-jpa']] },
    { tag: 'INTERVIEW', n: 'Transactions', h: '`@Transactional` (55–63)',
      p: ['This is where the wheat is separated from the chaff. The annotation takes effect through a **proxy** in front of the bean. From this everything follows: self-invocation does not pass the proxy, private methods are not caught, and an exception you catch yourself never reaches it.'],
      table: [['Question', 'Answer'], ['55. How does it work?', 'The proxy opens before and commits or rolls back after the call.'], ['56. Call from the same class?', 'No effect: `this.save()` bypasses the proxy. Separate bean or `TransactionTemplate`.'], ['57. Rollback when?', '`RuntimeException` and `Error`. For checked ones `rollbackFor`.'], ['58. Exception caught inside?', 'Commit, as the proxy sees nothing.'], ['59. Propagation?', 'REQUIRED joins; REQUIRES_NEW suspends and opens a second one (second connection!).'], ['60. Inner REQUIRED fails, outer catches?', '`UnexpectedRollbackException` at commit.'], ['61. Isolation levels?', 'Read uncommitted, read committed, repeatable read, serializable: from dirty reads to none.'], ['62. `readOnly = true`?', 'No dirty checking, hint to driver and routing.'], ['63. Optimistic vs pessimistic?', '`@Version`: error on conflict; `SELECT … FOR UPDATE`: others wait.']],
      c: ['warn', 'Self-invocation and a caught exception: the two classics.'], on: ['svc', 'repo'], bad: ['ctx'], o: { mem: { hl: [5] } }, note: 'caller → [proxy: begin … commit] → service.save()', m: ['9', 'transactions', '“same class?”'], hub: [['sql', 'isolation-levels']] },
    { tag: 'INTERVIEW', n: 'AOP', h: 'AOP and asynchrony (64–70)',
      p: ['Roadmap: *Spring AOP: logging, security, transaction management*. AOP separates what cuts across all classes. If you explained `@Transactional` with the proxy, you have already explained AOP: `@Async`, `@Cacheable`, `@PreAuthorize` and `@Retryable` work the same way, with the same trap.'],
      table: [['Question', 'Answer'], ['64. Aspect, advice, pointcut, join point?', 'Module; what happens; where; the possible place (in Spring: method call).'], ['65. Kinds of advice?', '`@Before`, `@After`, `@AfterReturning`, `@AfterThrowing`, `@Around`.'], ['66. JDK proxy vs CGLIB?', 'Via interface; as a subclass. Boot takes CGLIB; final methods are not caught.'], ['67. Spring AOP vs AspectJ?', 'Proxies, only beans; woven into bytecode, everything.'], ['68. `@Async`?', 'Runs in another thread; return `void` or `CompletableFuture`; no transaction or security context by itself.'], ['69. `@Scheduled` on three instances?', 'Runs three times. ShedLock or a queue.'], ['70. `@Cacheable`?', 'Proxy asks the cache first; key from the parameters.']],
      c: ['tip', 'One explanation for all: a proxy in front of the bean, and self-invocation bypasses it.'], on: ['ctx', 'svc'], o: { mem: { hl: [7] } }, note: '@Around("@annotation(Timed)") Object time(ProceedingJoinPoint p) throws Throwable { … }', m: ['7', 'AOP', '“JDK or CGLIB?”'] },
    { tag: 'INTERVIEW', n: 'Security', h: 'Spring Security (71–78)',
      p: ['Begin with two words: **authentication** (who are you?) and **authorisation** (what may you do?). Then the mechanism: a chain of servlet filters *in front of* the `DispatcherServlet`. That is why exceptions there do not reach your `@ControllerAdvice`.'],
      table: [['Question', 'Answer'], ['71. How does Spring Security work?', '`SecurityFilterChain`: filters check before the controller.'], ['72. Where is the logged-in user?', 'In the `SecurityContextHolder`, by default per thread.'], ['73. How are passwords stored?', 'With bcrypt or Argon2: salted, slow. Never encrypted or as SHA-256.'], ['74. What does a JWT contain?', 'Header, claims, signature. Signed, **not encrypted**.'], ['75. Session vs JWT?', 'Server holds state, can revoke immediately; stateless, valid until it expires.'], ['76. When may CSRF protection be off?', 'If the browser sends no credentials automatically: a token in the header.'], ['77. OAuth 2 vs OpenID Connect?', 'Delegating access; plus identity (ID token).'], ['78. `hasRole` vs `hasAuthority`?', '`hasRole("ADMIN")` checks `ROLE_ADMIN`.']],
      c: ['warn', 'Anybody can read a JWT. Signed is not encrypted.'], on: ['web', 'ctx'], o: { mem: { hl: [6] } }, note: 'http.authorizeHttpRequests(a -> a.requestMatchers("/public/**").permitAll().anyRequest().authenticated())', m: ['8', 'security', '“how to revoke?”'], hub: [['rest', 'jwt']] },
    { tag: 'INTERVIEW', n: 'Tests', h: 'Tests and operation (79–86)',
      p: ['Roadmap: *spring-boot-starter-test*. A good answer describes a pyramid: many plain unit tests without Spring, some slices, a few with the whole context and a real database in a container. “I use `@SpringBootTest` for everything” is a warning sign.'],
      table: [['Question', 'Answer'], ['79. `@SpringBootTest` vs slices?', 'Whole context; only one layer: `@WebMvcTest`, `@DataJpaTest`.'], ['80. `@Mock` vs `@MockitoBean`?', 'Plain Mockito; replaces a bean in the context (until 3.3 `@MockBean`).'], ['81. Test a service?', 'Without Spring: constructor, mocks, done in milliseconds.'], ['82. H2 or the real database?', 'Testcontainers with the real one; H2 behaves differently.'], ['83. Actuator?', '`/health`, `/metrics`, …; expose only what is necessary.'], ['84. Liveness vs readiness?', 'Restart me; send me no traffic. No database check in liveness.'], ['85. Graceful shutdown?', 'No new requests, running ones finish.'], ['86. Virtual threads in Boot?', '`spring.threads.virtual.enabled=true`; then the connection pool becomes the limit.']],
      c: ['key', 'Many tests without Spring, some slices, few with everything.'], on: ['web', 'svc', 'repo'], o: { mem: { hl: [8] } }, note: 'new OrderService(repo, Clock.fixed(…))   // the fastest Spring test needs no Spring', m: ['8', 'tests', '“H2?”'] },
    { tag: 'CASE', n: 'Scenario: slow', h: 'Scenario: “This endpoint takes four seconds”',
      p: ['First measure, then change. A trace or the SQL log shows how many queries a request makes. **201 queries for 200 orders** is N+1: `JOIN FETCH` or an entity graph. **One slow query** needs an index; `EXPLAIN` shows it. **No query, but waiting** points to a full connection pool, often because a remote call is made within the transaction.',
        'After that comes the content: does the endpoint load all rows without paging? Does it load whole entities where a projection with three columns is enough? Only when the query is right does a cache make sense; a cache on top of N+1 hides the problem until the first restart. End the answer with a number: “from 4 s to 80 ms, checked with a load test, and a test that counts the queries.”'],
      c: ['key', 'Count the queries first. Cache last.'], bad: ['repo'], on: ['web'], o: { mem: { hl: [4, 5] } }, note: '201 queries → JOIN FETCH → 1 query', m: ['4 s', 'N+1', '80 ms'], hub: [['sql', 'explain-plans']] },
    { tag: 'CASE', n: 'Scenario: double', h: 'Scenario: “The order was placed twice”',
      p: ['The customer clicks twice, or the client repeats after a timeout. A disabled button in the browser does not help against the second case. The solution is an **idempotency key**: the client sends a unique key, the server stores it with the result in a table with a **unique constraint**, in the same transaction. The second request receives the stored answer.',
        '`if (!repo.existsByKey(key)) repo.save(…)` is a race: two threads both see “does not exist”. Only the constraint in the database decides reliably, also with several instances; `synchronized` works only within one JVM. For the last item in stock it is the same: `@Version`, or `UPDATE … SET stock = stock - 1 WHERE id = ? AND stock > 0` and check the number of rows.'],
      c: ['warn', '`exists` then `save` is a race. The unique constraint is the referee.'], bad: ['svc'], on: ['repo'], o: { mem: { hl: [5] } }, note: 'catch (DataIntegrityViolationException e) → return the stored result, or 409', m: ['2 requests', 'race', '1 order'], hub: [['rest', 'idempotency-keys']] },
    { tag: 'RECAP', n: 'Drill', h: 'Twelve sentences for the last evening',
      p: ['If these twelve sentences come without thinking and you can explain the “how” behind each one, you are prepared for the Spring part. In addition, have **one** service from your own project ready: purpose, layers, database, security, one problem and its solution. Two minutes.',
        'In depth: M40 container, M41 Boot, M42 MVC, M43 data and transactions, M44 security, M45 AOP and async, M46 tests.'],
      table: [['Topic', 'Sentence'], ['DI', 'constructor, `final`, no field injection'], ['Singleton', 'one per container, not thread-safe'], ['Auto-configuration', 'list + conditions; my bean wins'], ['Request', 'filter → DispatcherServlet → controller → converter'], ['Status', '201 with Location, 409 conflict, 401 ≠ 403'], ['Errors', '`@RestControllerAdvice` + ProblemDetail'], ['JPA', 'all LAZY, `JOIN FETCH`'], ['Transaction', 'proxy; self-invocation; only unchecked'], ['Concurrency', '`@Version`, unique constraint'], ['Security', 'filter chain; bcrypt; JWT signed, not encrypted'], ['Tests', 'plain, slices, Testcontainers'], ['Operation', 'readiness, metrics, traces']],
      c: ['key', 'One own project in two minutes beats twelve definitions.'], on: ['web', 'svc', 'repo', 'ctx'], note: 'purpose → layers → data → security → one problem and its solution', m: ['12', 'must', 'known'] },
  ],
  code: { title: 'JAVA', name: 'MiniSpring.java', note: 'The mechanism in plain Java: a tiny container, a transaction proxy, and why self-invocation bypasses it.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Tx {}

interface Orders { void place(String id); void placeAll(String... ids); }

class OrderService implements Orders {
    private final List<String> db;
    OrderService(List<String> db) { this.db = db; }                          // constructor injection
    @Tx public void place(String id) {
        if (id.isBlank()) throw new IllegalArgumentException("no id");
        db.add(id);
    }
    public void placeAll(String... ids) { for (String id : ids) place(id); }  // this.place(): not through the proxy
}

public class MiniSpring {
    final Map<Class<?>, Object> beans = new LinkedHashMap<>();
    final List<String> log = new ArrayList<>();

    @SuppressWarnings("unchecked")
    <T> T get(Class<T> type) {
        for (var e : beans.entrySet()) if (type.isAssignableFrom(e.getKey())) return (T) e.getValue();
        throw new NoSuchElementException("no bean of type " + type.getSimpleName());
    }
    void register(Class<?> c) throws Exception {
        Constructor<?> k = c.getDeclaredConstructors()[0];
        Object[] args = Arrays.stream(k.getParameterTypes()).map(this::get).toArray();
        beans.put(c, wrap(k.newInstance(args)));                              // post-processor: may return a proxy
    }
    Object wrap(Object target) {
        boolean tx = Arrays.stream(target.getClass().getMethods()).anyMatch(m -> m.isAnnotationPresent(Tx.class));
        if (!tx) return target;
        return Proxy.newProxyInstance(getClass().getClassLoader(), target.getClass().getInterfaces(), (p, m, a) -> {
            Method real = target.getClass().getMethod(m.getName(), m.getParameterTypes());
            if (!real.isAnnotationPresent(Tx.class)) return m.invoke(target, a);
            log.add("begin");
            try { Object r = m.invoke(target, a); log.add("commit"); return r; }
            catch (InvocationTargetException e) { log.add("rollback"); throw e.getCause(); }
        });
    }
    public static void main(String[] args) throws Exception {
        MiniSpring ctx = new MiniSpring();
        ctx.beans.put(ArrayList.class, new ArrayList<String>());
        ctx.register(OrderService.class);
        Orders orders = ctx.get(Orders.class);
        System.out.println("injected a proxy: " + Proxy.isProxyClass(orders.getClass()));
        orders.place("A1");
        try { orders.place(" "); } catch (IllegalArgumentException e) { System.out.println("caller sees: " + e.getMessage()); }
        System.out.println(ctx.log);
        ctx.log.clear();
        orders.placeAll("B1", "B2");
        System.out.println("self-invocation: " + ctx.log + ", saved " + ctx.get(List.class));
    }
}
`, noviz: true, out: `injected a proxy: true
caller sees: no id
[begin, commit, begin, rollback]
self-invocation: [], saved [A1, B1, B2]` },
  codes: [{ title: 'JAVA', name: 'ScopeProof.java', note: 'Questions 10, 14, 15 and 16 with the real container.', lib: 'Spring Framework 7.1', src: `import java.util.*;
import jakarta.annotation.*;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Scope;
import org.springframework.core.annotation.Order;

interface Payment { String name(); }
@Order(2)
class Card implements Payment { public String name() { return "card"; } }
@Order(1)
class Upi implements Payment { public String name() { return "upi"; } }

@Scope("prototype")
class Cart {
    static int created;
    final int no = ++created;
    @PreDestroy void bye() { System.out.println("never printed"); }
}
class Shop {
    final Cart fixed;
    final ObjectProvider<Cart> fresh;
    Shop(Cart fixed, ObjectProvider<Cart> fresh, List<Payment> all, Map<String, Payment> byName) {
        this.fixed = fixed;
        this.fresh = fresh;
        System.out.println("constructor, payments " + all.stream().map(Payment::name).toList() + " " + new TreeSet<>(byName.keySet()));
    }
    @PostConstruct void init() { System.out.println("@PostConstruct"); }
    @PreDestroy void close() { System.out.println("@PreDestroy"); }
}
public class ScopeProof {
    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(Cart.class, Card.class, Upi.class, Shop.class)) {
            Shop shop = ctx.getBean(Shop.class);
            System.out.println("same singleton: " + (shop == ctx.getBean(Shop.class)));
            System.out.println("injected prototype: " + shop.fixed.no + " " + shop.fixed.no);
            System.out.println("ObjectProvider:     " + shop.fresh.getObject().no + " " + shop.fresh.getObject().no);
        }
    }
}
`, out: `constructor, payments [upi, card] [card, upi]
@PostConstruct
same singleton: true
injected prototype: 1 1
ObjectProvider:     2 3
@PreDestroy` }],
  quiz: [['Why does `@Transactional` have no effect on `this.save()`?', ['`this` is null', 'The call does not go through the proxy', 'Transactions need an interface'], 1, 'The proxy only sees calls from outside.'], ['When does Boot’s auto-configuration step back?', ['When you define a bean of that type yourself', 'Never', 'Only in tests'], 0, '@ConditionalOnMissingBean.'], ['What is returned for a successful creation?', ['200 without a header', '204', '201 with a `Location` header'], 2, 'The header names the address of the new resource.']],
  cheat: ['Container, proxy, condition: three mechanisms.', 'Constructor injection; `@Qualifier`, `@Primary`; `List<T>` for all.', 'Singleton per container, no mutable state; prototype via `ObjectProvider`.', 'Auto-configuration: imports list + conditions; `--debug` shows it.', 'Filter → DispatcherServlet → controller → converter.', 'All LAZY, `JOIN FETCH`, DTOs.', '`@Transactional`: proxy, self-invocation, unchecked only.', 'Idempotency: unique constraint, not `exists`.', 'Security: filter chain, bcrypt, JWT signed.', 'Tests: plain → slices → Testcontainers.'],
}),
'interview-tricky-output': lesson({
  min: 50,
  learn: ['Solve 100 predict-the-output puzzles, each with a verified output', 'Read an expression in the order in which Java evaluates it', 'Recognise the dozen rules behind nearly all puzzles', 'Predict initialisation, overloading and dynamic binding', 'Know the traps of collections, streams and `finally`', 'Say aloud how you arrive at the answer'],
  met: ['Puzzles', 'Rule', 'Trap'],
  boxes: [['num', 'Numbers, 1–25', 'hash', 'overflow, casts, floating point'], ['str', 'Strings, 26–50', 'doc', 'pool, concatenation, finally'], ['oop', 'Objects, 51–75', 'box', 'overloading, init order'], ['col', 'Collections, 76–100', 'list', 'remove, streams, exceptions']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RULES', c: ['promotion', 'overflow', 'left to right', 'pool', 'cache', 'static type', 'dynamic type', 'init order', 'lazy', 'finally'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: 'Do not guess: evaluate',
      p: ['Nobody writes `i = i++ + ++i` in production. The puzzles are asked because they show whether you know *rules* or only patterns. There are surprisingly few rules: about a dozen explain all 100 puzzles on this page.',
        'Work like this: cover up the output. Open the code tab, take one line, write down your answer **and the rule**, and only then compare. A correct answer without a rule counts as wrong, because the interviewer changes one character and asks again. The tables in the following steps give the reason for each number.'],
      c: ['key', 'Answer + rule. Without the rule it was luck.'], on: ['num', 'str', 'oop', 'col'], note: 'cover → predict → name the rule → compare', m: ['100', '12', 'guessing'] },
    { tag: 'INTERVIEW', n: '1–13', h: 'Numbers I: arithmetic and types',
      p: ['Three rules are enough here. Operands smaller than `int` become `int` first (**promotion**). If both are `int`, the calculation is done in `int`, even if the target is `long`. And evaluation goes strictly from **left to right**, so that `+` can change its meaning in the middle.'],
      table: [['Puzzle', 'Why'], ['1. `0.1 + 0.2`', 'Neither has an exact binary form; the error becomes visible.'], ['2. the same with `float`', 'Here the rounding happens to land on the same `float`. Luck, not precision.'], ['3. `10 / 4 * 2.5`', '`10 / 4` is an int division: 2. Then 2 × 2.5.'], ['4. `-7 / 2`, `-7 % 2`, `floorMod`', 'Division truncates towards zero; `%` takes the sign of the left operand; `floorMod` that of the divisor.'], ['5. `\'a\' + 1`', '`char` is promoted to `int`: 97 + 1.'], ['6. `(char) (\'a\' + 1)`', 'The cast makes it a letter again.'], ['7. `"" + \'a\' + 1`', 'The String comes first, so everything is appended.'], ['8. `1 + 2 + "3" + 4 + 5`', 'Adds until the first String, then appends.'], ['9. `(byte) 200`', 'Only the lowest 8 bits remain: 200 − 256.'], ['10. `Integer.MAX_VALUE + 1`', 'Overflows silently to the smallest value.'], ['11. `Math.abs(Integer.MIN_VALUE)`', '+2147483648 does not fit in an `int`: it stays negative.'], ['12. `1 << 33`', 'For `int` only the lowest 5 bits of the distance count: 33 & 31 = 1.'], ['13. `-8 >> 1`, `-8 >>> 28`', '`>>` fills with the sign, `>>>` with zeros.']],
      c: ['key', '`+` is addition until the first String appears.'], on: ['num'], o: { mem: { hl: [0, 1, 2] } }, note: '1 + 2 + "3" + 4 + 5  →  ((3 + "3") + 4) + 5', m: ['13', 'promotion', 'silent overflow'] },
    { tag: 'INTERVIEW', n: '14–25', h: 'Numbers II: casts, special values, increments',
      p: ['For `i++` it helps to write down two columns: the value **of the expression** and the value of the **variable** afterwards. `x = x++` then loses its horror: the expression is 5, the variable briefly 6, and then the assignment writes the 5 back.'],
      table: [['Puzzle', 'Why'], ['14. `(int) 3.99`, `Math.round(-2.5)`', 'A cast cuts off; `round` rounds halves towards positive infinity.'], ['15. `(int) NaN`, `(int) 1e20`', 'NaN becomes 0, values that are too large become the maximum.'], ['16. `010 + 10`', 'A leading zero means octal: 8 + 10.'], ['17. `0.0 == -0.0`, `equals`', '`==` compares by value, `Double.equals` the bits.'], ['18. `NaN == NaN`, `equals`', 'The other way round: `==` is never true, `equals` is.'], ['19. `1.0 / 0`', 'No exception with floating point; only `1 / 0` throws.'], ['20. `i++ + ++i` with 5', '5, i becomes 6, then 7: 5 + 7.'], ['21. `x = x++`', 'The old value is written back.'], ['22. `b += 3.7` with 10', 'Contains a hidden cast: `(int) (10 + 3.7)`.'], ['23. `s += 40000` with a `short`', 'The same cast: 40001 − 65536.'], ['24. `long` microseconds of a day', 'All factors are `int`: overflow **before** the assignment. Write `24L`.'], ['25. `BigDecimal` 2.0 and 2.00', '`equals` compares the scale too, `compareTo` only the value.']],
      c: ['warn', '`long x = int * int` overflows first and is widened afterwards.'], on: ['num'], bad: ['str'], o: { mem: { hl: [1, 2] } }, note: 'long day = 24L * 60 * 60 * 1000 * 1000;', m: ['12', 'hidden cast', '`+=`'] },
    { tag: 'INTERVIEW', n: '26–38', h: 'Strings I: pool, cache, splitting',
      p: ['`==` on objects asks: “the same object?” The compiler joins constants together, so they come from the pool; anything calculated at run time is a new object. `Integer` has a similar effect: `valueOf` caches −128 to 127. In real code this never matters, because you use `equals`.'],
      table: [['Puzzle', 'Why'], ['26. `"ab" == "a" + "b"`', 'Constant expression: the same literal in the pool.'], ['27. with a variable `a`', 'Calculated at run time: a new object.'], ['28. with a `final` variable', 'A `final` variable with a constant value is a constant itself.'], ['29. `new String`, `intern`', '`new` always creates; `intern` returns the one from the pool.'], ['30. `Integer` 127 and 128', 'Cache up to 127, after that new objects.'], ['31. `Long.equals(1)`', 'The argument is an `Integer`: another type, so `false`.'], ['32. `true ? 1 : 2.0`', 'Both branches get a common type: `double`.'], ['33. `true ? \'a\' : 0` and `: i`', 'The constant 0 fits in `char`; the variable `i` forces `int`.'], ['34. `s.concat("!")` ignored', 'Strings are immutable; the result was thrown away.'], ['35. `"a,b,,".split(",")`', 'Empty strings at the end are dropped, except with limit −1.'], ['36. `"a.b".split(".")`', 'A regular expression: `.` matches everything, only empty parts remain.'], ['37. `"".split(",")`', 'No match: an array with the original, that is, one empty String.'], ['38. `substring(4, 8)`', 'From inclusive, to exclusive: length 8 − 4.']],
      c: ['key', '`==`: same object. `equals`: same content, **and** the same type.'], on: ['str'], o: { mem: { hl: [3, 4] } }, note: 'compile-time constant → pool   ·   calculated → heap', m: ['13', 'pool', '`split(".")`'] },
    { tag: 'INTERVIEW', n: '39–50', h: 'Strings II and control flow',
      p: ['The last three puzzles are about `finally` and belong together. `return x` first calculates the value and puts it aside, then `finally` runs, then the value is returned. A `return` in `finally` discards the one put aside, as well as any exception. If what was put aside is a *reference*, the object behind it can still be changed.'],
      table: [['Puzzle', 'Why'], ['39. `null + "x"`', 'Concatenation writes `null` as text.'], ['40. two equal `StringBuilder`s', 'Does not override `equals`; since Java 11 there is `compareTo`.'], ['41. `"10".compareTo("9")`', 'Compares characters: `\'1\' - \'9\'`.'], ['42. `"" + char[]`', 'Arrays have no `toString` of their own: type and hash.'], ['43. `new StringBuilder(\'a\')`', 'There is no constructor for `char`: 97 is taken as the capacity.'], ['44. `"Straße".toUpperCase()`', 'One letter becomes two; the length may change.'], ['45. length of an emoji', '`length` counts UTF-16 units, not characters.'], ['46. `switch` without `break`', 'Falls through to the next `break`.'], ['47. `continue outer`', 'Ends the inner loop as well: one hit per row.'], ['48. `return` in `finally`', 'Overwrites the `return` of the `try`.'], ['49. `finally` changes the variable', 'Too late: the value has already been put aside.'], ['50. `finally` changes the object', 'The reference was put aside, and the object behind it changes.']],
      c: ['warn', 'Never write `return` in `finally`: it also swallows exceptions.'], on: ['str'], o: { mem: { hl: [9] } }, note: 'evaluate → put aside → finally → return', m: ['12', 'put aside', 'finally'] },
    { tag: 'INTERVIEW', n: '51–63', h: 'Objects I: overloading, binding, initialisation',
      p: ['The most important distinction of all: the **compiler** chooses the signature by the *static* types; the **JVM** chooses the implementation by the *dynamic* type of the object. Overloading is decided early, overriding late. Fields and static methods are not overridden at all.',
        'When overloading, the compiler searches in three rounds: first without boxing (widening allowed), then with boxing, and only at the end varargs.'],
      table: [['Puzzle', 'Why'], ['51. `f(null)`', 'The more specific one wins: `String` before `Object`.'], ['52. `g(1)` with `long` and `Integer`', 'Widening comes before boxing.'], ['53. `h(1)` with `Object` and `int...`', 'Boxing comes before varargs.'], ['54. `g(\'a\')`', '`char` widens to `long`.'], ['55. field and method through `A a = new B()`', 'Field by static type, method by object.'], ['56. static method through a variable', 'Hidden, not overridden: the static type counts.'], ['57. static method on `null`', 'The object is not needed: no exception.'], ['58. constructor calls an overridden method', 'The fields of the subclass are not initialised yet: 0.'], ['59. order for two objects', 'Static once; then initialiser and constructor for each object.'], ['60. constant of a class', 'Is copied in by the compiler; the class is not initialised.'], ['61. reassigning a parameter', 'Java passes by value: only the copy points elsewhere.'], ['62. `equals(Pt)` instead of `equals(Object)`', 'Overloaded, not overridden: `contains` does not see it.'], ['63. `equals` without `hashCode`', 'Different hashes: the `HashSet` never asks `equals`.']],
      c: ['key', 'Overloading: compiler, static type. Overriding: JVM, object.'], on: ['oop'], o: { mem: { hl: [5, 6, 7] } }, note: 'widening → boxing → varargs', m: ['13', 'two phases', 'constructor'] },
    { tag: 'INTERVIEW', n: '64–75', h: 'Objects II: arrays, records, traps of types',
      p: ['Puzzle 69 is the most beautiful of all: `a[i] = i = 1`. The left side is evaluated **first**, that is, `a[0]`, and then the right side. Puzzle 75 comes from *Java Puzzlers*: `remove` accepts any `Object`, and so the compiler says nothing about the wrong type.'],
      table: [['Puzzle', 'Why'], ['64. `f(o)` with `Object o = "x"`', 'Overloading looks at the static type.'], ['65. `private` method with the same name', 'Private methods are not overridden.'], ['66. class and default method', 'The class always wins against the interface.'], ['67. `null instanceof String`', 'Always `false`, never an exception.'], ['68. two variables, one array', 'Both point to the same object.'], ['69. `a[i] = i = 1`', 'The index is evaluated first: `a[0] = 1`.'], ['70. records with an array', '`equals` compares the array component by reference.'], ['71. `Size.S.compareTo(Size.L)`', 'Difference of the ordinals: 0 − 2.'], ['72. `ArrayList<String>` and `<Integer>`', 'Type erasure: one class.'], ['73. `x = x` in a setter', 'The parameter is assigned to itself; `this.` is missing.'], ['74. `true ? n : 0` with `n = null`', 'The common type is `int`: unboxing of `null`.'], ['75. `Set<Short>`, `remove(i - 1)`', '`i - 1` is an `int`, thus an `Integer`: never contained.']],
      c: ['tip', 'Evaluation from left to right, even if the assignment works from right to left.'], on: ['oop'], bad: ['num'], o: { mem: { hl: [2, 5] } }, note: 'a[i] = i = 1   →   a[0] = (i = 1)', m: ['12', 'left first', 'unboxing'] },
    { tag: 'INTERVIEW', n: '76–88', h: 'Collections: remove, views, maps',
      p: ['`remove` exists twice in `List`: by index and by object. And removal in a for-each loop does not *always* throw: if the second-to-last element is removed, `hasNext` compares position 2 with size 2 and ends the loop quietly, without looking at the last element. That is worse than an exception.'],
      table: [['Puzzle', 'Why'], ['76. `list.remove(1)`', 'An `int` is an index.'], ['77. `remove(Integer.valueOf(1))`', 'An object: removes the value.'], ['78. `Arrays.asList(1, 2).add(3)`', 'Fixed size over an array.'], ['79. `Arrays.asList(int[]).size()`', 'One element: the array itself.'], ['80. `asList(arr).set(0, …)`', 'A view: writes into the array.'], ['81. `List.of((Object) null)`', 'Immutable collections forbid `null`.'], ['82. removing the second-to-last in for-each', 'No exception: `hasNext` is already `false`.'], ['83. removing the first', '`next` notices the change.'], ['84. `subList(0, 2).clear()`', 'A view: the original list becomes shorter.'], ['85. `TreeSet` by length', 'Comparator result 0 means “the same element”.'], ['86. `put` twice', 'Returns the previous value.'], ['87. `merge` with `null`', 'The result `null` removes the entry.'], ['88. `getOrDefault` with a stored `null`', 'The key exists, so the default is not used.']],
      c: ['warn', '`TreeSet` never asks `equals`, only the comparator.'], on: ['col'], note: 'list.removeIf(x -> …)   // instead of removing in the loop', m: ['13', 'views', 'silent skip'] },
    { tag: 'INTERVIEW', n: '89–100', h: 'Streams and exceptions',
      p: ['Streams are **lazy** and work **vertically**: without a terminal operation nothing happens, and each element goes through the whole chain before the next one starts. In puzzle 94 the chain does not run at all, since the number is known from the source. A `peek` with side effects is therefore never reliable.'],
      table: [['Puzzle', 'Why'], ['89. changed key in a `HashSet`', 'The hash is different, the search goes to the wrong place.'], ['90. printing a `PriorityQueue`', 'The order of the heap, not sorted; only `poll` is sorted.'], ['91. stream without a terminal operation', 'Nothing runs.'], ['92. filter, map, findFirst', 'Vertical, and ends at the first hit.'], ['93. using a stream twice', '`IllegalStateException`.'], ['94. `peek` and `count`', 'The size is known; since Java 9 the chain is skipped.'], ['95. `orElse(create())`', 'The argument is always evaluated; `orElseGet` only when needed.'], ['96. `range`, `rangeClosed`', 'End exclusive, inclusive.'], ['97. `toMap` with duplicate keys', 'Throws without a merge function.'], ['98. `sorted()` on a stream', 'The source remains unchanged.'], ['99. try-with-resources', 'Closes in reverse order.'], ['100. exception in `try` and `finally`', 'The second displaces the first; the original is lost.']],
      c: ['key', 'No terminal operation, no work. One element at a time.'], on: ['col'], o: { mem: { hl: [8, 9] } }, note: 'filter 1 · filter 2 · map 2 · done', m: ['12', 'lazy', '`peek`'] },
    { tag: 'CASE', n: 'Compiles?', h: 'The variation: “Does this compile at all?”',
      p: ['A favourite trick is a program without any output. Before evaluating, spend five seconds on the question whether the compiler accepts it. The reasons are nearly always the same ones.'],
      table: [['Code', 'Result'], ['`byte b = 10; b = b + 1;`', 'Error: `int` to `byte`. `b += 1` works.'], ['`long l = 3000000000;`', 'Error: the literal is an `int` that is too large; `L` missing.'], ['`float f = 1.5;`', 'Error: the literal is a `double`.'], ['`int x; System.out.println(x);`', 'Error: local variables have no default value.'], ['`while (false) { … }`', 'Error: unreachable. `if (false)` is allowed.'], ['`int n = 0; run(() -> n++);`', 'Error: not effectively final.'], ['`List<Object> l = new ArrayList<String>();`', 'Error: generics are invariant.'], ['`Object[] a = new String[1]; a[0] = 1;`', 'Compiles! `ArrayStoreException` at run time.'], ['`catch (Exception e) … catch (IOException e)`', 'Error: already caught.'], ['`final var l = new ArrayList<>(); l.add(1);`', 'Compiles: only the reference is final.']],
      c: ['tip', 'Ask first: does it compile? Then: does it throw? Only then: what does it print?'], on: ['num', 'oop'], bad: ['str'], note: 'compiles? → throws? → prints', m: ['10', 'compiler first', 'the 11th option'] },
    { tag: 'CASE', n: 'Threads', h: 'When “it depends” is the right answer',
      p: ['Two threads print “A” and “B”: `AB` or `BA`? Both are possible, and whoever names one of them has fallen into the trap. Say: “Not determined; without `join` or another happens-before relationship there is no order.” The same applies to the order of `HashMap` and `Set.of`, to `parallelStream().forEach` and to `hashCode` of an object.',
        'But there are also determined cases with threads: `t.run()` instead of `t.start()` runs in the **calling** thread, in order. A second `t.start()` throws `IllegalThreadStateException`. After `t.join()` everything the thread did is visible. The good answer separates: *this* is guaranteed, *that* is only frequent.'],
      c: ['key', '“Not determined” is an answer, provided you say why.'], on: ['col', 'oop'], note: 't.run() ≠ t.start()', m: ['2 orders', 'happens-before', '`HashMap` order'] },
    { tag: 'CASE', n: 'Aloud', h: 'Thinking aloud: an example',
      p: ['*“What does `int x = 5; x += x++ * 2 + x; ` give?”* A strong answer goes like this: “`+=` first remembers the left value, 5. Then the right side from left to right: `x++` gives 5, x is now 6. Times 2 is 10. Plus x, that is 6, makes 16. Then 5 + 16 = **21**.”',
        'If you are wrong, the interviewer hears *where*, and can help. If you say only “16”, there is nothing to help with. Close with a sentence from practice: “In a review I would ask for this to be split into two lines.” This is the attitude they want to see: knows the rule, and does not use it to show off.'],
      c: ['tip', 'Name the rule, calculate aloud, and say how you would write it instead.'], on: ['num'], o: { mem: { hl: [2] } }, note: '5 + ((5 * 2) + 6) = 21', m: ['1 minute', 'aloud', 'a bare number'] },
    { tag: 'CASE', n: 'Real bugs', h: 'Five puzzles that were real bugs',
      p: ['These puzzles are not academic. **24** (int overflow): timeouts that suddenly become negative after 25 days in milliseconds. **30** (Integer cache): a comparison of ids with `==` that passes all tests with small numbers and fails in production from 128 on. **82**: an entry is skipped when cleaning up a list.',
        '**11**: `Math.abs(hash) % n` becomes negative for one value in four billion and gives an `ArrayIndexOutOfBoundsException`; `Math.floorMod` solves it. **100**: an exception when closing hides the true cause for days; try-with-resources keeps both. If you can add “I have seen this” to a puzzle, it turns into a conversation.'],
      c: ['warn', '`Integer == Integer` is correct in tests and wrong in production.'], bad: ['num', 'str', 'col'], o: { mem: { hl: [1, 4] } }, note: 'Math.floorMod(key.hashCode(), n)', m: ['5', 'production', 'small test data'] },
    { tag: 'RECAP', n: 'Drill', h: 'The twelve rules',
      p: ['Mark every puzzle you got wrong and assign it to one of these rules. You will see that the mistakes gather around two or three of them. Read exactly those lessons again: M04 for types, M06 for strings, M07 to M09 for objects, M12 and M13 for collections, M15 for streams.',
        'Repeat the marked ones after two days, and once more before the interview. The questions below contain 12 new ones that are not on this page.'],
      table: [['Rule', 'Puzzles'], ['Smaller than `int` is promoted to `int`', '5, 33, 75'], ['`int` with `int` stays `int`, overflow is silent', '3, 10, 11, 24'], ['Evaluation from left to right', '8, 20, 21, 69'], ['`+=` contains a cast', '22, 23'], ['`==` compares objects', '26–30, 40, 70'], ['Mixed ternary has a common type', '32, 33, 74'], ['Overloading: static type', '51–54, 62, 64'], ['Overriding: object; not for fields, static, private', '55–57, 65'], ['Superclass first, static once', '58–60'], ['Views write through', '80, 84'], ['Streams are lazy and vertical', '91–94'], ['`finally` has the last word', '48–50, 100']],
      c: ['key', 'Twelve rules, 100 puzzles. Learn the rules.'], on: ['num', 'str', 'oop', 'col'], note: 'wrong → rule → lesson → again in two days', m: ['12', 'rules', 'repeat'] },
  ],
  code: { title: 'JAVA', name: 'Numbers.java', note: 'Puzzles 1–25. Cover the output first!', noviz: true, src: `import java.math.BigDecimal;

public class Numbers {
    static void p(int n, Object o) { System.out.printf("%3d  %s%n", n, o); }

    public static void main(String[] args) {
        p(1, 0.1 + 0.2);
        p(2, 0.1f + 0.2f == 0.3f);
        p(3, 10 / 4 * 2.5);
        p(4, -7 / 2 + " " + -7 % 2 + " " + Math.floorMod(-7, 2));
        p(5, 'a' + 1);
        p(6, (char) ('a' + 1));
        p(7, "" + 'a' + 1);
        p(8, 1 + 2 + "3" + 4 + 5);
        p(9, (byte) 200);
        p(10, Integer.MAX_VALUE + 1);
        p(11, Math.abs(Integer.MIN_VALUE));
        p(12, 1 << 33);
        p(13, (-8 >> 1) + " " + (-8 >>> 28));
        p(14, (int) 3.99 + " " + Math.round(-2.5));
        p(15, (int) Double.NaN + " " + (int) 1e20);
        p(16, 010 + 10);
        p(17, (0.0 == -0.0) + " " + Double.valueOf(0.0).equals(-0.0));
        p(18, (Double.NaN == Double.NaN) + " " + Double.valueOf(Double.NaN).equals(Double.NaN));
        p(19, 1.0 / 0);
        int i = 5;
        p(20, i++ + ++i);
        int x = 5;
        x = x++;
        p(21, x);
        int b = 10;
        b += 3.7;
        p(22, b);
        short s = 1;
        s += 40000;
        p(23, s);
        long day = 24 * 60 * 60 * 1000 * 1000;
        p(24, day);
        BigDecimal m = new BigDecimal("2.0"), k = new BigDecimal("2.00");
        p(25, m.equals(k) + " " + (m.compareTo(k) == 0));
    }
}
`, out: `  1  0.30000000000000004
  2  true
  3  5.0
  4  -3 -1 1
  5  98
  6  b
  7  a1
  8  3345
  9  -56
 10  -2147483648
 11  -2147483648
 12  2
 13  -4 15
 14  3 -2
 15  0 2147483647
 16  18
 17  true false
 18  false true
 19  Infinity
 20  12
 21  5
 22  13
 23  -25535
 24  500654080
 25  false true` },
  codes: [{ title: 'JAVA', name: 'Strings.java', note: 'Puzzles 26–50: strings, wrapper classes, ternary, control flow, finally.', noviz: true, src: `public class Strings {
    static void p(int n, Object o) { System.out.printf("%3d  %s%n", n, o); }

    @SuppressWarnings("finally")
    static int f48() { try { return 1; } finally { return 2; } }
    static int f49() { int x = 1; try { return x; } finally { x = 2; } }
    static StringBuilder f50() {
        StringBuilder sb = new StringBuilder("a");
        try { return sb; } finally { sb.append("b"); }
    }
    public static void main(String[] args) {
        String ab = "ab", a = "a";
        final String fa = "a";
        p(26, ab == "a" + "b");
        p(27, ab == a + "b");
        p(28, ab == fa + "b");
        p(29, (new String("ab") == ab) + " " + (new String("ab").intern() == ab));
        Integer i1 = 127, i2 = 127, i3 = 128, i4 = 128;
        p(30, (i1 == i2) + " " + (i3 == i4));
        p(31, Long.valueOf(1).equals(1));
        p(32, true ? 1 : 2.0);
        int i = 0;
        p(33, (true ? 'a' : 0) + " " + (true ? 'a' : i));
        String s = "java";
        s.concat("!");
        p(34, s);
        p(35, "a,b,,".split(",").length + " " + "a,b,,".split(",", -1).length);
        p(36, "a.b".split(".").length);
        p(37, "".split(",").length);
        p(38, "hamburger".substring(4, 8));
        String n = null;
        n += "x";
        p(39, n);
        StringBuilder s1 = new StringBuilder("a"), s2 = new StringBuilder("a");
        p(40, s1.equals(s2) + " " + (s1.compareTo(s2) == 0));
        p(41, "10".compareTo("9"));
        p(42, ("" + new char[]{'h', 'i'}).startsWith("[C@"));
        p(43, new StringBuilder('a').length());
        p(44, "Stra\\u00dfe".toUpperCase());
        String smile = "\\uD83D\\uDE00";
        p(45, smile.length() + " " + smile.codePointCount(0, smile.length()));
        String r = "";
        switch (2) {
            case 1: r += "a";
            case 2: r += "b";
            case 3: r += "c"; break;
            default: r += "d";
        }
        p(46, r);
        int count = 0;
        outer:
        for (int y = 0; y < 3; y++)
            for (int x = 0; x < 3; x++) {
                if (x == 1) continue outer;
                count++;
            }
        p(47, count);
        p(48, f48());
        p(49, f49());
        p(50, f50());
    }
}
`, out: ` 26  true
 27  false
 28  true
 29  false true
 30  true false
 31  false
 32  1.0
 33  a 97
 34  java
 35  2 4
 36  0
 37  1
 38  urge
 39  nullx
 40  false true
 41  -8
 42  true
 43  0
 44  STRASSE
 45  2 1
 46  bc
 47  3
 48  2
 49  1
 50  ab` }, { title: 'JAVA', name: 'Objects.java', note: 'Puzzles 51–75: overloading, binding, initialisation, arrays, types.', noviz: true, src: `import java.util.*;

public class Objects {
    static void p(int n, Object o) { System.out.printf("%3d  %s%n", n, o); }
    static StringBuilder log = new StringBuilder();

    static String f(Object o) { return "Object"; }
    static String f(String s) { return "String"; }
    static String g(long l) { return "long"; }
    static String g(Integer i) { return "Integer"; }
    static String h(Object o) { return "Object"; }
    static String h(int... i) { return "int..."; }

    static class A { String name = "A"; String get() { return "A"; } static String who() { return "A"; } }
    static class B extends A { String name = "B"; @Override String get() { return "B"; } static String who() { return "B"; } }

    static class Parent { Parent() { log.append(show()); } int show() { return 1; } }
    static class Child extends Parent { int x = 5; @Override int show() { return x; } }

    static class Init { static { log.append("S "); } { log.append("I "); } Init() { log.append("C "); } }
    static class Const { static final int SEVEN = 7; static { log.append("loaded"); } }

    static void change(StringBuilder sb) { sb = new StringBuilder("new"); }

    static class Pt { int x; Pt(int x) { this.x = x; } public boolean equals(Pt o) { return x == o.x; } }
    static class Id { int x; Id(int x) { this.x = x; } @Override public boolean equals(Object o) { return o instanceof Id i && i.x == x; } }

    static class Pa { private String hi() { return "Pa"; } String call() { return hi(); } }
    static class Ch extends Pa { String hi() { return "Ch"; } }

    interface Greets { default String greet() { return "interface"; } }
    static class Base { public String greet() { return "class"; } }
    static class Both extends Base implements Greets { }

    record Box(int[] data) { }
    enum Size { S, M, L }
    static class Bean { int x; void setX(int x) { x = x; } }

    public static void main(String[] args) {
        p(51, f(null));
        p(52, g(1));
        p(53, h(1));
        p(54, g('a'));
        A a = new B();
        p(55, a.name + " " + a.get());
        p(56, a.who());
        A none = null;
        p(57, none.who());
        new Child();
        p(58, log);
        log.setLength(0);
        new Init();
        new Init();
        p(59, log);
        log.setLength(0);
        p(60, Const.SEVEN + " [" + log + "]");
        StringBuilder sb = new StringBuilder("old");
        change(sb);
        p(61, sb);
        p(62, new Pt(1).equals(new Pt(1)) + " " + List.of(new Pt(1)).contains(new Pt(1)));
        Set<Id> ids = new HashSet<>();
        ids.add(new Id(1));
        ids.add(new Id(1));
        p(63, ids.size());
        Object o = "x";
        p(64, f(o));
        p(65, new Ch().call());
        p(66, new Both().greet());
        String nothing = null;
        p(67, nothing instanceof String);
        int[] one = {1, 2}, two = one;
        two[0] = 9;
        p(68, one[0]);
        int i = 0;
        int[] arr = {0, 0};
        arr[i] = i = 1;
        p(69, Arrays.toString(arr) + " " + i);
        p(70, new Box(new int[]{1}).equals(new Box(new int[]{1})));
        p(71, Size.S.compareTo(Size.L));
        p(72, new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass());
        Bean bean = new Bean();
        bean.setX(4);
        p(73, bean.x);
        Integer n = null;
        try { p(74, true ? n : 0); } catch (NullPointerException e) { p(74, "NullPointerException"); }
        Set<Short> set = new HashSet<>();
        for (short k = 0; k < 100; k++) { set.add(k); set.remove(k - 1); }
        p(75, set.size());
    }
}
`, out: ` 51  String
 52  long
 53  Object
 54  long
 55  A B
 56  A
 57  A
 58  0
 59  S I C I C 
 60  7 []
 61  old
 62  true false
 63  2
 64  Object
 65  Pa
 66  class
 67  false
 68  9
 69  [1, 0] 1
 70  false
 71  -2
 72  true
 73  0
 74  NullPointerException
 75  100` }, { title: 'JAVA', name: 'Collected.java', note: 'Puzzles 76–100: collections, streams, exceptions.', noviz: true, src: `import java.util.*;
import java.util.stream.*;

public class Collected {
    static void p(int n, Object o) { System.out.printf("%3d  %s%n", n, o); }
    static List<String> log = new ArrayList<>();
    static List<Integer> nums() { return new ArrayList<>(List.of(1, 2, 3)); }
    static String error(Runnable r) {
        try { r.run(); return "no exception"; } catch (RuntimeException e) { return e.getClass().getSimpleName(); }
    }
    static void removeInLoop(List<String> l, String gone) { for (String s : l) if (s.equals(gone)) l.remove(s); }
    static String create() { log.add("created"); return "new"; }
    record Res(String name) implements AutoCloseable {
        Res { log.add("open " + name); }
        public void close() { log.add("close " + name); }
    }
    static void both() { try { throw new IllegalStateException("cause"); } finally { throwIt(); } }
    static void throwIt() { throw new IllegalArgumentException("cleanup"); }

    public static void main(String[] args) {
        List<Integer> l = nums();
        l.remove(1);
        p(76, l);
        l = nums();
        l.remove(Integer.valueOf(1));
        p(77, l);
        p(78, error(() -> Arrays.asList(1, 2).add(3)));
        p(79, Arrays.asList(new int[]{1, 2, 3}).size());
        String[] arr = {"a", "b"};
        Arrays.asList(arr).set(0, "z");
        p(80, arr[0]);
        p(81, error(() -> List.of((Object) null)));
        List<String> abc = new ArrayList<>(List.of("a", "b", "c"));
        p(82, error(() -> removeInLoop(abc, "b")) + " " + abc);
        p(83, error(() -> removeInLoop(new ArrayList<>(List.of("a", "b", "c")), "a")));
        l = nums();
        l.subList(0, 2).clear();
        p(84, l);
        Set<String> byLength = new TreeSet<>(Comparator.comparingInt(String::length));
        Collections.addAll(byLength, "a", "b", "cc");
        p(85, byLength);
        Map<String, Integer> map = new HashMap<>();
        p(86, map.put("a", 1) + " " + map.put("a", 2));
        map.merge("a", 1, (x, y) -> null);
        p(87, map);
        map.put("n", null);
        p(88, map.getOrDefault("n", 7));
        Set<List<Integer>> keys = new HashSet<>();
        List<Integer> key = nums();
        keys.add(key);
        key.add(4);
        p(89, keys.contains(key));
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int v : new int[]{3, 1, 2}) pq.add(v);
        p(90, pq);
        Stream.of(1, 2, 3).peek(v -> log.add("seen"));
        p(91, log);
        Stream.of(1, 2, 3).filter(v -> { log.add("f" + v); return v > 1; }).map(v -> { log.add("m" + v); return v; }).findFirst();
        p(92, log);
        log.clear();
        Stream<Integer> once = Stream.of(1, 2);
        once.count();
        p(93, error(() -> once.count()));
        p(94, Stream.of(1, 2, 3).peek(v -> log.add("seen")).count() + " " + log);
        String got = Optional.of("there").orElse(create());
        p(95, got + " " + log);
        log.clear();
        p(96, IntStream.range(0, 3).sum() + " " + IntStream.rangeClosed(0, 3).sum());
        p(97, error(() -> Stream.of("a", "a").collect(Collectors.toMap(k -> k, k -> 1))));
        List<Integer> source = List.of(3, 1, 2);
        source.stream().sorted().toList();
        p(98, source);
        try (Res a = new Res("A"); Res b = new Res("B")) { log.add("body"); }
        p(99, log);
        try { both(); } catch (RuntimeException e) { p(100, e.getMessage() + " " + e.getSuppressed().length); }
    }
}
`, out: ` 76  [1, 3]
 77  [2, 3]
 78  UnsupportedOperationException
 79  1
 80  z
 81  NullPointerException
 82  no exception [a, c]
 83  ConcurrentModificationException
 84  [3]
 85  [a, cc]
 86  null 1
 87  {}
 88  null
 89  false
 90  [1, 3, 2]
 91  []
 92  [f1, f2, m2]
 93  IllegalStateException
 94  3 []
 95  there [created]
 96  3 6
 97  IllegalStateException
 98  [3, 1, 2]
 99  [open A, open B, body, close B, close A]
100  cleanup 0` }],
  quiz: [['What does `1 + 2 + "3" + 4` give?', ['`"334"`', '`"1234"`', '`10`'], 0, '3 + "3" is "33", then the 4 is appended.'], ['What decides which overloaded method is called?', ['The type of the object', 'The order in the source code', 'The static types of the arguments'], 2, 'The compiler decides; the object only counts for overriding.'], ['When does `finally` still influence the returned result of `return x`?', ['Always', 'If x refers to a mutable object that it changes', 'Never'], 1, 'The value is put aside; with a reference the object behind it can change.']],
  cheat: ['Compiles? Throws? Only then: what does it print?', 'Promotion to `int`; `int * int` overflows before the assignment.', 'Left to right; `+` appends from the first String on.', '`+=` contains a cast.', '`==` compares objects: pool and cache are not to be relied on.', 'Overloading static, overriding dynamic; fields never.', 'Superclass first; its constructor sees 0 and `null`.', '`remove(int)` is an index; views write through.', 'Streams: lazy, vertical, usable once.', '`finally` has the last word; no `return` in it.'],
}),
'interview-microservices-system': lesson({
  min: 42,
  learn: ['Lead a system design interview in five steps', 'Estimate requests, storage and bandwidth in two minutes', 'Answer all of the roadmap’s “HLD components” in one sentence each', 'Say when microservices are wrong', 'Explain consistency across services: outbox, saga, idempotency', 'Sketch the most frequent design questions with their core problem'],
  met: ['Questions', 'Core', 'Trap'],
  boxes: [['cli', 'Client, CDN', 'globe', 'DNS, cache at the edge'], ['gw', 'Gateway', 'shield', 'TLS, limits, routing'], ['svc', 'Services', 'gear', 'stateless, several instances'], ['data', 'Data, queue', 'db', 'replicas, shards, Kafka']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'COMPONENTS', c: ['requirements', 'estimate', 'API', 'data model', 'cache', 'queue', 'replication', 'sharding', 'resilience', 'observability'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: 'A conversation, not an exam paper',
      p: ['There is no model solution in system design. What is assessed is whether you ask, set priorities, justify decisions and know their *price*. Those who draw Kafka, Redis and ten services after 30 seconds have already lost, even if the picture is right.',
        'Five steps for 45 minutes. **1. Requirements** (5 min): three functions, and numbers for users, latency, availability. **2. Estimate** (3 min). **3. API and data model** (7 min). **4. Rough design** (10 min): client, gateway, service, storage. **5. Depth** (15 min): where does it break first? Leave the rest for questions.'],
      c: ['key', 'Every box in the drawing answers a requirement. If it doesn’t, leave it out.'], on: ['cli', 'gw', 'svc', 'data'], f: [['cli', 'gw', 'HTTPS', ''], ['gw', 'svc', '', ''], ['svc', 'data', '', '']], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'requirements → numbers → API + data → sketch → depth', m: ['5 steps', 'trade-offs', 'Kafka at 0:30'] },
    { tag: 'INTERVIEW', n: 'Estimate', h: 'Estimating capacity',
      p: ['You need only a few numbers. A day has about **100,000 seconds** (86,400). A million requests a day are therefore about **12 per second** on average, with a peak of three to five times that. Many a design with twenty services dissolves after this calculation: one instance and one database are enough.'],
      table: [['Question', 'Calculation'], ['10 million users, 10 reads a day each', '100 million/day ≈ 1,200/s, peak ≈ 5,000/s'], ['1 write per 100 reads', '12/s: one PostgreSQL is bored'], ['1 KB per record, 1 million/day', '1 GB/day, 365 GB/year, times 3 replicas'], ['How large must the cache be?', '20 % of the daily data often serve 80 % of the accesses'], ['Instances with 500 requests/s each?', '5,000 / 500 = 10, plus reserve for a failure'], ['Latency: memory, SSD, same data centre, other continent', '100 ns, 100 µs, 0.5 ms, 150 ms'], ['99.9 % and 99.99 % availability', '8.8 hours and 53 minutes of downtime a year'], ['Three services in a row with 99.9 % each', '99.7 %: dependencies multiply']],
      c: ['tip', 'Round generously and say so. Only the order of magnitude counts.'], on: ['cli', 'svc', 'data'], o: { mem: { hl: [1] } }, note: '1 million/day ≈ 12/s', m: ['100,000 s', 'per day', 'exact digits'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'INTERVIEW', n: 'Network', h: 'Communication (1–12)',
      p: ['Roadmap: *client-server, HTTP, TCP, UDP, WebRTC, WebSocket, SMTP, IMAP, TLS, DNS, CDN, SSE, polling, sync/async*. The question behind it is always: who begins, how often, and does the answer have to arrive at once?'],
      table: [['Question', 'Answer'], ['1. What happens when I enter a URL?', 'DNS → TCP → TLS → HTTP → load balancer → service → rendering.'], ['2. HTTP vs HTTPS?', 'Plus TLS: encryption, integrity, identity through the certificate.'], ['3. Polling, long polling, SSE, WebSocket?', 'Ask regularly; keep the request open; server pushes; both directions.'], ['4. When SSE, when WebSocket?', 'Notifications, progress; chat, games.'], ['5. WebRTC?', 'Audio, video and data directly between browsers, mostly over UDP.'], ['6. SMTP vs IMAP?', 'Send mail; read mail on the server.'], ['7. CDN?', 'Copies near the user; for images, scripts and cacheable responses.'], ['8. DNS?', 'Name to address, cached with a TTL; also for distribution by region.'], ['9. REST vs gRPC vs GraphQL?', 'Outside, simple; internal, fast, typed; the client chooses the fields.'], ['10. Synchronous vs asynchronous?', 'Answer needed now; or decoupled through a queue.'], ['11. P2P?', 'All are equal; no central server, difficult to control.'], ['12. Webhook?', 'You call me when something happens: signed, repeated, idempotent.']],
      c: ['key', 'Synchronous only where the caller truly needs the answer now.'], on: ['cli', 'gw'], f: [['cli', 'gw', 'TLS', '']], note: 'polling → long polling → SSE → WebSocket', m: ['12', 'who begins?', 'WebSocket for everything'], hub: [['rest', 'dns-tcp-tls']] },
    { tag: 'INTERVIEW', n: 'Scaling', h: 'Scaling and proxies (13–22)',
      p: ['Roadmap: *scaling, proxies, load balancers, caching, rate limiting, throughput, latency*. The order is important: first measure and repair (index, N+1), then a cache, then more instances, then read replicas, and sharding at the very end, since it can hardly be taken back.'],
      table: [['Question', 'Answer'], ['13. Vertical vs horizontal?', 'Larger machine, simple, with a limit; more machines, requires statelessness.'], ['14. Stateless?', 'No user state in the instance: session in Redis or a token.'], ['15. Forward vs reverse proxy?', 'Stands in front of clients; in front of servers.'], ['16. Load balancer L4 vs L7?', 'Connection by IP and port; request by path and header.'], ['17. Distribution methods?', 'Round robin, least connections, weighted, hash of a key.'], ['18. Latency vs throughput?', 'Time per request; requests per time. Look at p95 and p99, not the mean.'], ['19. Cache-aside?', 'Read cache; on a miss read DB and fill; on writing delete the entry.'], ['20. Cache stampede?', 'Popular key expires, all go to the DB: a single loader, TTL with jitter.'], ['21. Rate limiting?', 'Token bucket in the gateway, state in Redis; response 429 with `Retry-After`.'], ['22. API gateway?', 'One entrance: TLS, login, limits, routing. No business logic.']],
      c: ['tip', 'Index before cache, cache before replicas, replicas before shards.'], on: ['gw', 'svc'], o: { mem: { hl: [4] } }, note: 'read(k): cache ?? (db → cache, ttl + jitter)', m: ['10', 'p99', 'mean'], hub: [['sys', 'rate-limiting']] },
    { tag: 'INTERVIEW', n: 'Data', h: 'Storing data (23–34)',
      p: ['Roadmap: *SQL/NoSQL, replication, sharding, consistent hashing, indexing, CAP, consistency, availability, leader election, DB migration, backups*. For “SQL or NoSQL?” do not name a product first, but the access: which queries, which relationships, how much writing, which consistency?'],
      table: [['Question', 'Answer'], ['23. SQL or NoSQL?', 'SQL as the starting point; NoSQL for a fixed access pattern with very large volume.'], ['24. CAP?', 'During a network partition: consistent **or** available. Without one, both.'], ['25. Eventual consistency?', 'All copies become equal at some point; until then old values are read.'], ['26. Replication?', 'Copies for reading and failures; lag if asynchronous.'], ['27. Reading my own change?', 'For a short time read from the leader, or compare the position.'], ['28. Sharding?', 'Rows distributed by a key; joins and transactions across shards become expensive.'], ['29. A good shard key?', 'High cardinality, evenly distributed, contained in nearly every query.'], ['30. Consistent hashing?', 'A new node takes over only about 1/n of the keys instead of nearly all.'], ['31. Leader election?', 'Majority decides (Raft); a fencing token stops the old leader.'], ['32. Index: price?', 'Faster reading, slower writing, more space.'], ['33. Changing a schema without downtime?', 'Expand → write both → backfill → switch → contract.'], ['34. Backup?', 'Only a tested restore is a backup. RPO: data loss; RTO: duration.']],
      c: ['warn', 'CAP does not mean “choose two of three”: partitions happen without being asked.'], on: ['data'], o: { mem: { hl: [6, 7] } }, note: 'expand → migrate → contract', m: ['12', 'access first', 'product first'], hub: [['sys', 'consistent-hashing']] },
    { tag: 'INTERVIEW', n: 'Services', h: 'Microservices (35–44)',
      p: ['Roadmap: *monolith/microservices, decoupling, service routing, configuration*. The most mature answer to “How would you cut the services?” is often: not yet. A modular monolith has the same boundaries, but calls are methods and a transaction is one transaction.'],
      table: [['Question', 'Answer'], ['35. Advantages of microservices?', 'Teams deploy independently, scale individually, failures are bounded.'], ['36. Disadvantages?', 'Network, distributed data, operation, tests, tracing.'], ['37. When not?', 'Small team, unclear domain boundaries, no automation.'], ['38. How to cut?', 'By business capability (bounded context), not by technical layer.'], ['39. Distributed monolith?', 'Services that must be deployed together: all the disadvantages, no advantage.'], ['40. Database per service?', 'Yes. A shared one couples through the schema.'], ['41. Query across services?', 'API composition, or a read model of its own filled by events (CQRS).'], ['42. Service discovery?', 'Name instead of address: Kubernetes DNS, formerly Eureka.'], ['43. Replacing a monolith?', 'Strangler fig: a proxy in front, move one function after the other.'], ['44. Configuration and secrets?', 'Outside the image: environment, ConfigMap, vault.']],
      c: ['key', 'Microservices solve an organisational problem and create a technical one.'], on: ['svc'], bad: ['data'], note: 'modular monolith first; cut along real boundaries', m: ['10', 'teams', 'distributed monolith'], hub: [['sys', 'microservices']] },
    { tag: 'INTERVIEW', n: 'Messages', h: 'Events and distributed transactions (45–54)',
      p: ['Roadmap: *pub/sub (Kafka, RabbitMQ), async*. The key question reads: “You save the order and send an event. What happens if the process crashes between the two?” Whoever answers **outbox** here and mentions idempotent consumers in the same breath has passed this part.'],
      table: [['Question', 'Answer'], ['45. Queue vs pub/sub?', 'One consumer per message; each group receives all of them.'], ['46. Kafka vs RabbitMQ?', 'Log, replayable, high throughput; flexible routing, message gone after the ack.'], ['47. Order in Kafka?', 'Only within a partition: the same key, the same partition.'], ['48. At-least-once?', 'Nothing is lost, but duplicates are possible: consumers must be idempotent.'], ['49. Exactly once?', 'Within Kafka with transactions; towards the outside only the effect, through idempotency.'], ['50. Dual write problem?', 'DB and broker have no common transaction.'], ['51. Outbox?', 'Write the event into a table in the same transaction; a relay sends it.'], ['52. Saga?', 'Chain of local transactions, with compensations on failure.'], ['53. Orchestration vs choreography?', 'One controls; everybody reacts to events. From four steps on, orchestration is clearer.'], ['54. Dead letter queue?', 'Messages that fail repeatedly are put aside, with an alarm.']],
      c: ['warn', '“Save, then send” loses events. “Send, then save” invents some.'], on: ['svc', 'data'], f: [['svc', 'data', 'order + outbox', '']], o: { mem: { hl: [5] } }, note: 'BEGIN; insert order; insert outbox; COMMIT; → relay → Kafka', m: ['10', 'outbox', 'dual write'], hub: [['kafka', 'outbox'], ['sys', 'sagas-outbox']] },
    { tag: 'INTERVIEW', n: 'Resilience', h: 'Failures and operation (55–64)',
      p: ['Roadmap: *resiliency, fault tolerance, logging/monitoring, security*. Slow is worse than broken: a dead service answers at once with an error, a slow one occupies threads and connections until the caller is dead too. Therefore every chain of protection begins with a **timeout**.'],
      table: [['Question', 'Answer'], ['55. Cascading failure?', 'One slow service blocks the threads of its callers, and so on.'], ['56. Timeout: how long?', 'Slightly above p99 of the callee, and shorter the further inwards.'], ['57. Retry?', 'Only for temporary errors and idempotent calls; exponential with jitter.'], ['58. Retry storm?', 'Three levels with 3 attempts each: 27 requests. Repeat at one level only.'], ['59. Circuit breaker?', 'Closed → open after errors → half-open to test.'], ['60. Bulkhead?', 'Limited resources per dependency, so that one cannot use up all.'], ['61. Graceful degradation?', 'Without recommendations, but the shop sells.'], ['62. Logs, metrics, traces?', 'What happened; how much; where in the chain. Connected by the trace id.'], ['63. SLI, SLO, SLA?', 'Measured value; target; contract with a penalty.'], ['64. Security between services?', 'mTLS or tokens, least privilege, nothing trusted because of the network.']],
      c: ['key', 'Timeout, retry with jitter, breaker, fallback. In this order.'], bad: ['svc'], on: ['gw'], o: { mem: { hl: [8, 9] } }, note: '3 × 3 × 3 = 27 requests', m: ['10', 'timeout', 'retry storm'], hub: [['sys', 'circuit-breakers']] },
    { tag: 'CASE', n: 'URL shortener', h: 'Design: URL shortener',
      p: ['**Requirements:** shorten, forward, optional expiry. Read-heavy 100:1. **Core problem:** short, unique codes. Seven characters in Base62 give 62⁷ ≈ 3.5 trillion. A counter with number ranges per instance never collides; a hash does and needs a check. Codes that count up can be guessed: shuffle them if that matters.',
        '**Data:** `code → url`, a perfect key-value access; PostgreSQL is enough for a long time. **Reading:** Redis in front, CDN at the edge. **301 or 302?** 301 is cached by the browser: less load, but no click statistics. 302 counts every click. **Statistics** go asynchronously through Kafka, so that forwarding never waits for them.'],
      c: ['key', 'Counter with ranges + Base62; reads from the cache; clicks asynchronous.'], on: ['cli', 'svc', 'data'], o: { mem: { hl: [2, 3, 4] } }, note: 'POST /urls → 201 {code}   ·   GET /{code} → 302 Location', m: ['62⁷', '302', 'hash collisions'], hub: [['sys', 'design-url-shortener']] },
    { tag: 'CASE', n: 'Tickets', h: 'Design: ticket booking',
      p: ['**Core problem:** two people, one seat, and between choosing and paying five minutes pass. A lock in the database for five minutes is out of the question. Solution: a **reservation with an expiry time**: `UPDATE seat SET status = \'HELD\', held_by = ?, held_until = now() + 5 min WHERE id = ? AND (status = \'FREE\' OR (status = \'HELD\' AND held_until < now()))`. One row changed: the seat is yours.',
        'After payment, the status becomes `SOLD`, but only if the reservation is still yours. If the payment arrives after expiry, a refund follows: say this yourself before being asked. For the rush at the start of sales, a **waiting room** in front lets in only as many as the system can handle. The seat map may be a few seconds old; the reservation decides.'],
      c: ['warn', 'Never hold a database lock while a human is thinking.'], on: ['svc', 'data'], bad: ['cli'], note: 'FREE → HELD (5 min) → SOLD   ·   expired → FREE', m: ['1 seat', 'conditional UPDATE', '5-minute lock'], hub: [['rest', 'optimistic-locking']] },
    { tag: 'CASE', n: 'Six sketches', h: 'Six more questions with their core problem',
      p: ['You do not need to know a design by heart, but you should recognise the **core problem** straight away. That is where the depth of the conversation lies; the rest is the same everywhere: gateway, stateless services, storage, cache.'],
      table: [['Design', 'Core problem and solution'], ['News feed', 'Fan-out on write for ordinary users, on read for celebrities; mix both.'], ['Messenger', 'Connections by WebSocket, which server holds whom (registry), order per chat, offline storage.'], ['Payment gateway', 'No double booking: idempotency key, state machine, ledger with double entry, reconciliation.'], ['Rate limiter', 'Token bucket, atomic in Redis with a Lua script; what if Redis fails?'], ['Ad click aggregator', 'Kafka, windows by event time, late events, deduplication, raw data for recalculation.'], ['Trending hashtags', 'Sliding window, approximate counting (count-min sketch) and a heap for the top k.'], ['Distributed cache', 'Consistent hashing with virtual nodes, replicas, eviction, hot keys.'], ['Sending webhooks', 'Queue per recipient, retries with backoff, signature, switching off dead recipients.']],
      c: ['tip', 'Name the core problem in the first minute: “The difficult thing here is …”'], on: ['gw', 'svc', 'data'], o: { mem: { hl: [4, 5, 7] } }, note: '“The difficult thing here is the double booking.”', m: ['8', 'core problem', 'everything at once'], hub: [['sys', 'design-rate-limiter']] },
    { tag: 'TRADE-OFF', n: 'Trade-offs', h: 'How to formulate a trade-off',
      p: ['Pattern: *“I choose **X** because of requirement **Y**. The price is **Z**. If **W** changed, I would switch to **V**.”* Example: “I choose asynchronous replication, because reads should be fast and a second of delay is acceptable in the feed. The price: one second of lost writes if the leader fails. For payments I would replicate synchronously.”',
        'Roadmap, LLD: *optimistic/pessimistic locking, foreign key as id or object, lazy/eager*. The same pattern: “Optimistic, because conflicts are rare. Price: the caller must be able to repeat.” “Only the id as a reference between aggregates, because each is loaded and saved separately. Price: the join is up to me.”'],
      c: ['key', 'X because of Y, price Z, otherwise V.'], on: ['svc', 'data'], note: '“It depends” – and then you say on what.', m: ['1 sentence', 'price', '“best practice”'] },
    { tag: 'CASE', n: 'Question back', h: 'When the interviewer pushes',
      p: ['*“What if the traffic grows tenfold?”* Go through the chain and name the first bottleneck: services scale by number, the cache takes the reading load, writing in the leader is the limit. *“What if Redis fails?”* The database must survive the load: rate limit, local cache, a breaker. Do not say “Redis does not fail”.',
        '*“How do you notice that something is wrong?”* Name four signals: latency, traffic, errors, saturation; plus a business figure such as orders per minute. *“How do you roll this out?”* Canary with 5 %, feature flag, way back. And if you do not know something: “I have not used it. I would expect … and check …”. Interviewers know this sentence from good colleagues.'],
      c: ['tip', 'Take every question as an invitation to show the next bottleneck.'], bad: ['data'], on: ['svc', 'gw'], o: { mem: { hl: [8, 9] } }, note: 'latency · traffic · errors · saturation', m: ['×10', 'bottleneck', '“cannot happen”'], hub: [['sys', 'observability']] },
    { tag: 'RECAP', n: 'Drill', h: 'Summary and practice plan',
      p: ['Practise two designs a week, aloud, with a timer and a sheet of paper. Record yourself: most people notice that they start drawing after one minute without having asked anything. After that, compare your sketch with a published solution and note one difference.',
        'In depth: M48 and M49 for microservices and resilience, M50 for messaging, M53 for observability, M63 for high-level design; and the System Design course in the Hub for the designs.'],
      table: [['Minute', 'Do']  , ['0–5', 'three functions, numbers, what is **not** included'], ['5–8', 'requests/s, storage, ratio of reads to writes'], ['8–15', 'endpoints, tables, keys'], ['15–25', 'sketch, path of one request'], ['25–40', 'core problem, bottleneck, failures'], ['40–45', 'summary, what is still missing']],
      c: ['key', 'Ask, calculate, sketch, deepen, name the price.'], on: ['cli', 'gw', 'svc', 'data'], note: '“Is it OK if I start with the requirements?”', m: ['45 min', '5 steps', 'silence'] },
  ],
  code: { title: 'JAVA', name: 'DesignProof.java', note: 'Numbers for the interview: Base62, consistent hashing against modulo, retry storm and availability.', src: `import java.util.*;

public class DesignProof {
    static final String ABC = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    static String base62(long n) {
        StringBuilder sb = new StringBuilder();
        do { sb.append(ABC.charAt((int) (n % 62))); n /= 62; } while (n > 0);
        return sb.reverse().toString();
    }
    static int spread(String s) {                       // String.hashCode of similar names lies close together: mix it
        int h = s.hashCode();
        h = (h ^ (h >>> 16)) * 0x85ebca6b;
        h = (h ^ (h >>> 13)) * 0xc2b2ae35;
        return h ^ (h >>> 16);
    }
    static TreeMap<Integer, String> ring(int nodes, int virtual) {
        TreeMap<Integer, String> ring = new TreeMap<>();
        for (int n = 0; n < nodes; n++) for (int v = 0; v < virtual; v++) ring.put(spread("node" + n + "#" + v), "node" + n);
        return ring;
    }
    static String owner(TreeMap<Integer, String> ring, String key) {
        var e = ring.ceilingEntry(spread(key));
        return (e != null ? e : ring.firstEntry()).getValue();
    }
    public static void main(String[] args) {
        System.out.printf("1 million a day     = %.0f per second%n", 1e6 / 86_400);
        System.out.printf("codes of 7 letters  = %,.0f%n", Math.pow(62, 7));
        System.out.println("id 1,000,000,007    = " + base62(1_000_000_007L));

        int keys = 100_000, moduloMoved = 0, ringMoved = 0;
        var four = ring(4, 200);
        var five = ring(5, 200);
        for (int i = 0; i < keys; i++) {
            String k = "user" + i;
            int h = spread(k);
            if (Math.floorMod(h, 4) != Math.floorMod(h, 5)) moduloMoved++;
            if (!owner(four, k).equals(owner(five, k))) ringMoved++;
        }
        System.out.printf("4 -> 5 nodes, moved: modulo %d %%, consistent hashing %d %%%n", Math.round(100.0 * moduloMoved / keys), Math.round(100.0 * ringMoved / keys));

        int requests = 1;
        for (int level = 0; level < 3; level++) requests *= 3;
        System.out.println("3 levels, 3 attempts each: " + requests + " requests for 1 click");
        System.out.printf(Locale.ROOT, "5 services in a row, 99.9 %% each: %.2f %%%n", 100 * Math.pow(0.999, 5));
        System.out.printf(Locale.ROOT, "2 instances in parallel, 99 %% each: %.2f %%%n", 100 * (1 - Math.pow(0.01, 2)));
    }
}
`, noviz: true, out: `1 million a day     = 12 per second
codes of 7 letters  = 3,521,614,606,208
id 1,000,000,007    = 15ftgN
4 -> 5 nodes, moved: modulo 80 %, consistent hashing 20 %
3 levels, 3 attempts each: 27 requests for 1 click
5 services in a row, 99.9 % each: 99.50 %
2 instances in parallel, 99 % each: 99.99 %` },
  codes: [{ title: 'JAVA', name: 'OutboxProof.java', note: 'Crash between saving and sending: dual write loses the event, the outbox does not. The consumer handles duplicates.', src: `import java.util.*;

public class OutboxProof {
    static class Crash extends RuntimeException { }

    static List<String> orders = new ArrayList<>(), outbox = new ArrayList<>(), broker = new ArrayList<>();

    static void dualWrite(String id, boolean crash) {
        orders.add(id);
        if (crash) throw new Crash();          // process dies here
        broker.add(id);
    }
    static void withOutbox(String id, boolean crash) {
        orders.add(id);                        // both in ONE local transaction
        outbox.add(id);
        if (crash) throw new Crash();
    }
    static void relay(boolean crashBeforeDelete) {
        while (!outbox.isEmpty()) {
            broker.add(outbox.getFirst());     // at least once: sent, but perhaps not yet deleted
            if (crashBeforeDelete) throw new Crash();
            outbox.removeFirst();
        }
    }
    static void attempt(Runnable r) { try { r.run(); } catch (Crash e) { System.out.println("  crash!"); } }

    public static void main(String[] args) {
        System.out.println("dual write");
        attempt(() -> dualWrite("o1", true));
        System.out.println("  orders " + orders + ", events " + broker + "  -> o1 is never delivered");

        orders.clear();
        System.out.println("outbox");
        attempt(() -> withOutbox("o2", true));
        attempt(() -> relay(true));
        relay(false);                          // restart
        System.out.println("  orders " + orders + ", events " + broker);

        Set<String> processed = new HashSet<>();
        int shipped = 0;
        for (String e : broker) if (processed.add(e)) shipped++;
        System.out.println("  idempotent consumer: " + broker.size() + " messages, " + shipped + " parcel");
    }
}
`, out: `dual write
  crash!
  orders [o1], events []  -> o1 is never delivered
outbox
  crash!
  crash!
  orders [o2], events [o2, o2]
  idempotent consumer: 2 messages, 1 parcel` }],
  quiz: [['What does the outbox pattern solve?', ['Slow queries', 'The database and the broker have no common transaction', 'Too many services'], 1, 'The event is written with the data and sent afterwards.'], ['How many requests per second are 10 million a day, roughly?', ['about 12', 'about 1,200', 'about 120'], 2, '10,000,000 / 86,400 ≈ 116.'], ['Which protection comes first when calling another service?', ['A timeout', 'A circuit breaker', 'A fallback'], 0, 'Without a timeout the others never notice the slowness.']],
  cheat: ['Requirements → numbers → API and data → sketch → depth.', '1 million/day ≈ 12/s; peak ×3 to ×5.', 'Index → cache → instances → replicas → shards.', 'CAP: in a partition, consistent or available.', 'Modular monolith first; cut by business capability.', 'Outbox + idempotent consumer; saga with compensation.', 'Timeout → retry with jitter → breaker → fallback.', 'Never hold a lock while a human is thinking.', 'X because of Y, price Z, otherwise V.'],
}),
'interview-cs-core': lesson({
  min: 40,
  learn: ['Answer the roadmap’s operating system questions: mutex, semaphore, deadlock, scheduling, paging', 'Calculate waiting times, page faults and a safe state by hand', 'Explain OSI, TCP, UDP, DNS and TLS using one web request', 'Write joins, the second-highest salary and window functions', 'Explain normal forms, ACID, isolation and indexes with an example', 'Connect every concept with the JVM and your daily work'],
  met: ['Questions', 'Subject', 'Trap'],
  boxes: [['os', 'Operating system', 'cpu', 'processes, memory, locks'], ['net', 'Networks', 'globe', 'OSI, TCP, DNS, TLS'], ['db', 'Databases', 'db', 'joins, normal forms, ACID'], ['jvm', 'In Java', 'gear', 'threads, sockets, JDBC']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TOPICS', c: ['process', 'scheduling', 'mutex', 'deadlock', 'paging', 'OSI', 'TCP', 'joins', 'normal forms', 'isolation'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: 'Why Java developers are asked this',
      p: ['Computer science fundamentals are asked above all of graduates and in the first round of many companies in India. The good news: the set of questions is small and hardly changes. The roadmap lists it: joins, normal forms, second-highest salary, OSI, TCP and UDP, mutex and semaphore, deadlock, Banker’s algorithm, paging, segmentation.',
        'Give each answer in three layers: **definition** in one sentence, **example** from daily life or a small calculation, **connection to Java**. “A context switch costs a few microseconds; this is why a thousand platform threads are expensive and virtual threads cheap.” It is the third layer that distinguishes you from people who have learnt lists by heart.'],
      c: ['key', 'Definition, example, connection to Java.'], on: ['os', 'net', 'db', 'jvm'], note: 'what is it → small example → where do I meet it in Java?', m: ['3 layers', 'small set', 'lists by heart'] },
    { tag: 'INTERVIEW', n: 'Processes', h: 'OS I: processes, threads, scheduling (1–10)',
      p: ['Roadmap: *Job scheduling algorithms*. Learn to do the calculation for FCFS, SJF and round robin; the task is always the same. Three jobs with 24, 3 and 3 ms arrive at the same time: the code shows the average waiting times.'],
      table: [['Question', 'Answer'], ['1. Process vs thread?', 'Own address space; shares memory with the threads of the same process.'], ['2. What does a thread have of its own?', 'Stack, registers, program counter.'], ['3. Context switch?', 'Save registers, load others; caches become cold. Processes are more expensive than threads.'], ['4. States of a process?', 'New, ready, running, waiting, terminated.'], ['5. FCFS?', 'In order of arrival; a long job holds up all others (convoy effect).'], ['6. SJF?', 'Shortest first: minimal average waiting time, but long ones may starve.'], ['7. Round robin?', 'Everyone gets a time slice in turn: good response times.'], ['8. Preemptive?', 'The system may take the CPU away. Today’s systems do.'], ['9. Starvation, and the remedy?', 'Never gets a turn; ageing raises the priority with waiting time.'], ['10. User mode vs kernel mode?', 'Restricted; full access. The switch is made by a system call.']],
      c: ['tip', 'Waiting time = start − arrival (or finish − arrival − burst).'], on: ['os', 'jvm'], o: { mem: { hl: [0, 1] } }, note: 'FCFS: 0, 24, 27 → 17   ·   SJF: 0, 3, 6 → 3', m: ['10', 'scheduling', 'convoy effect'] },
    { tag: 'INTERVIEW', n: 'Sync', h: 'OS II: mutex, semaphore, deadlock (11–20)',
      p: ['Roadmap: *Mutex, Semaphore, Deadlock (prevention), Banker*. The difference most people miss: a mutex has an **owner**, who alone may release it; a semaphore is a **counter** that anybody may increase. In Java: `ReentrantLock` and `Semaphore`.'],
      table: [['Question', 'Answer'], ['11. Race condition?', 'The result depends on the timing of accesses to shared data.'], ['12. Critical section?', 'Code that only one may execute at a time.'], ['13. Mutex vs semaphore?', 'Lock with an owner; counter with n permits.'], ['14. Binary semaphore = mutex?', 'No: it has no owner, anyone may release it.'], ['15. Monitor?', 'Lock plus waiting condition: `synchronized` with `wait` and `notify`.'], ['16. Four conditions of a deadlock?', 'Mutual exclusion, hold and wait, no preemption, circular wait.'], ['17. Prevention?', 'Break one condition, usually the circle through a fixed order of locks.'], ['18. Avoidance?', 'Banker’s algorithm: grant only if a safe order remains.'], ['19. Detection?', 'Look for a cycle in the wait graph; a thread dump shows it in the JVM.'], ['20. Livelock?', 'All are active, reacting to each other, and nobody makes progress.']],
      c: ['key', 'All four conditions are needed. Break the circle and you are finished.'], bad: ['os'], on: ['jvm'], o: { mem: { hl: [2, 3] } }, note: 'mutual exclusion · hold and wait · no preemption · circular wait', m: ['4 conditions', 'lock order', 'owner'] },
    { tag: 'CASE', n: 'Banker', h: 'Banker’s algorithm, calculated',
      p: ['Each process states its **maximum** in advance. Need = maximum − allocated. A state is **safe** if there is an order in which all can finish: look for a process whose need fits into what is available, let it finish, take back all it had, and search again.',
        'The classic: available (3, 3, 2). P0 needs (7, 4, 3): no. P1 needs (1, 2, 2): yes, afterwards (5, 3, 2) are available. P3 needs (0, 1, 1): yes, (7, 4, 3). Then P4, P0, P2. **Safe.** Say in addition why hardly anybody uses it: no process knows its maximum in advance, and the number of processes changes constantly. Databases use detection instead and abort one transaction.'],
      c: ['warn', 'Unsafe does not mean deadlock, only that one is **possible**.'], on: ['os'], o: { mem: { hl: [3] } }, note: 'need ≤ available → finish → available += allocated → repeat', m: ['P1 P3 P4 P0 P2', 'safe', 'rare in practice'] },
    { tag: 'INTERVIEW', n: 'Memory', h: 'OS III: paging, virtual memory, segmentation (21–30)',
      p: ['Roadmap: *Paging, Virtual Memory, Segmentation*. Virtual memory gives each process the illusion of a large address space of its own. The page table translates; the TLB remembers recent translations; if a page is not in memory, a page fault follows. The favourite curiosity: with FIFO, **more** memory can cause more faults (Belady’s anomaly).'],
      table: [['Question', 'Answer'], ['21. Virtual memory?', 'Each process sees its own address space; pages are mapped to frames.'], ['22. Page and frame?', 'Fixed-size block, usually 4 KB: virtual; physical.'], ['23. Page table, TLB?', 'Maps pages to frames; cache for it.'], ['24. Page fault?', 'The page is not in memory: the kernel loads it, about 1,000 times slower than RAM.'], ['25. Paging vs segmentation?', 'Fixed size, internal fragmentation; logical parts of varying size, external.'], ['26. Page replacement?', 'FIFO, LRU, optimal (only as a yardstick), clock as an approximation.'], ['27. Belady’s anomaly?', 'FIFO: more frames, more faults. Does not occur with LRU.'], ['28. Thrashing?', 'More paging than calculating: too little memory for the working sets.'], ['29. Stack vs heap?', 'Frames per thread, automatic; shared, in Java managed by the GC.'], ['30. Connection to Java?', 'A swapped-out heap makes GC pauses endless: size the heap below the RAM.']],
      c: ['key', 'Paging: fixed size. Segmentation: by meaning.'], on: ['os', 'jvm'], o: { mem: { hl: [4] } }, note: 'virtual address = page number + offset', m: ['4 KB', 'TLB', 'thrashing'] },
    { tag: 'INTERVIEW', n: 'Layers', h: 'Networks I: OSI and TCP/IP (31–38)',
      p: ['Roadmap: *OSI models, Transport Layer, Network Layer, Presentation Layer*. Learn the seven layers with one example each, from bottom to top. In practice the TCP/IP model with four layers applies; the OSI model is the shared vocabulary: “a load balancer on layer 7”.'],
      table: [['Layer', 'Task and example'], ['7 Application', 'HTTP, DNS, SMTP: what the program speaks'], ['6 Presentation', 'Encoding, compression, encryption: UTF-8, JSON, usually TLS'], ['5 Session', 'Establishing and maintaining dialogues'], ['4 Transport', 'Port to port: TCP, UDP; unit: segment, datagram'], ['3 Network', 'Host to host across networks: IP, routers, ICMP; unit: packet'], ['2 Data link', 'Within a network: Ethernet, MAC, switch; unit: frame'], ['1 Physical', 'Bits as voltage, light, radio'], ['TCP/IP', 'Link, internet, transport, application: OSI 5–7 combined']],
      c: ['tip', 'IP finds the machine, the port finds the program.'], on: ['net'], o: { mem: { hl: [5] } }, note: 'frame [ packet [ segment [ HTTP ] ] ]', m: ['7', 'layers', 'TLS: between 4 and 7'] },
    { tag: 'INTERVIEW', n: 'TCP', h: 'Networks II: TCP, UDP, DNS, TLS (39–50)',
      p: ['Roadmap: *TCP vs UDP*. Do not stop at “reliable” and “fast”. TCP costs a handshake and waits for missing packets, even if later ones have already arrived (head-of-line blocking). This is precisely why HTTP/3 runs over QUIC, that is, over UDP: here is the example with which you surpass the standard answer.'],
      table: [['Question', 'Answer'], ['39. TCP vs UDP?', 'Connection, order, repetition; individual datagrams without a guarantee.'], ['40. When UDP?', 'DNS, video calls, games, QUIC: current rather than complete.'], ['41. Three-way handshake?', 'SYN → SYN-ACK → ACK: both sides know the start numbers.'], ['42. Closing?', 'FIN and ACK in each direction; then TIME_WAIT.'], ['43. Flow control vs congestion control?', 'Protects the receiver (window); protects the network.'], ['44. DNS?', 'Name to address: cache → resolver → root → TLD → authoritative.'], ['45. TLS handshake?', 'Check the certificate, agree on a key, then encrypt symmetrically.'], ['46. Symmetric vs asymmetric?', 'One key, fast; a pair, slow, for identity and key exchange.'], ['47. IPv4 vs IPv6?', '32 and 128 bits.'], ['48. Private addresses, NAT?', '10/8, 172.16/12, 192.168/16; the router translates to a public one.'], ['49. Switch vs router?', 'Within a network by MAC; between networks by IP.'], ['50. MAC vs IP address?', 'Of the network card, local; logical, routable.']],
      c: ['key', 'TCP waits for what is missing. UDP goes on.'], on: ['net', 'jvm'], f: [['net', 'jvm', 'Socket', '']], o: { mem: { hl: [6] } }, note: 'SYN → SYN-ACK → ACK → TLS → HTTP', m: ['12', 'handshake', 'QUIC'], hub: [['rest', 'dns-tcp-tls']] },
    { tag: 'INTERVIEW', n: 'Joins', h: 'Databases I: joins (51–58)',
      p: ['Roadmap: *Joins (inner, outer, left, right)*. The trap: a condition on the right table in `WHERE` turns a `LEFT JOIN` into an `INNER JOIN`, since `NULL` never fulfils it. It belongs in `ON`. The most important queries run in the code tab against a real database.'],
      table: [['Question', 'Answer'], ['51. INNER JOIN?', 'Only rows with a partner on both sides.'], ['52. LEFT / RIGHT JOIN?', 'All from the left / right, missing values `NULL`.'], ['53. FULL OUTER JOIN?', 'All from both sides. MySQL doesn’t have it: `UNION` of LEFT and RIGHT.'], ['54. CROSS JOIN?', 'Every combination: m × n.'], ['55. Self join?', 'A table with itself: employee and manager.'], ['56. Employees without a department?', '`LEFT JOIN … WHERE d.id IS NULL`, or `NOT EXISTS`.'], ['57. `NOT IN` with `NULL` in the subquery?', 'Returns nothing at all. Use `NOT EXISTS`.'], ['58. UNION vs UNION ALL?', 'Removes duplicates, costs sorting or hashing; does not.']],
      c: ['warn', 'Condition on the right table: `ON`, not `WHERE`.'], on: ['db'], o: { mem: { hl: [7] } }, note: 'FROM emp e LEFT JOIN dept d ON d.id = e.dept_id AND d.city = \'Pune\'', m: ['8', 'NULL', '`NOT IN`'], hub: [['sql', 'inner-join'], ['sql', 'outer-joins']] },
    { tag: 'INTERVIEW', n: 'Queries', h: 'Databases II: second-highest salary and more (59–66)',
      p: ['Roadmap: *Nested queries (2nd highest)*. The most frequently asked SQL question of all. Know three ways, and ask before writing: “What about equal salaries? What if there is no second one?” The window version is best, because it also solves “the third highest **per department**”.'],
      table: [['Question', 'Answer'], ['59. Second highest: subquery', '`SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)`'], ['60. with sorting', '`SELECT DISTINCT salary … ORDER BY salary DESC LIMIT 1 OFFSET 1`'], ['61. with a window', '`DENSE_RANK() OVER (ORDER BY salary DESC)`, then `WHERE r = 2`'], ['62. ROW_NUMBER, RANK, DENSE_RANK?', '1 2 3 4; 1 2 2 4; 1 2 2 3 for equal values.'], ['63. WHERE vs HAVING?', 'Rows before grouping; groups afterwards.'], ['64. Order of execution?', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.'], ['65. Correlated subquery?', 'Refers to the outer row; logically runs once for each.'], ['66. DELETE, TRUNCATE, DROP?', 'Rows, with `WHERE`; all rows, quickly; the whole table.']],
      c: ['key', '`DENSE_RANK` with `PARTITION BY` answers the follow-up question too.'], on: ['db'], o: { mem: { hl: [7] } }, note: 'DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)', m: ['3 ways', 'ties', 'only MAX'], hub: [['sql', 'ranking-functions'], ['sql', 'subqueries']] },
    { tag: 'INTERVIEW', n: 'Normal forms', h: 'Databases III: normalisation, procedures, triggers (67–74)',
      p: ['Roadmap: *Normalisation forms, Stored Procedures, Triggers*. Rule of thumb for 1NF to 3NF: every non-key column depends on **the key, the whole key, and nothing but the key**. Example: in `order_item(order_id, product_id, product_name, quantity)` the name depends only on `product_id`: this violates 2NF.'],
      table: [['Question', 'Answer'], ['67. Why normalise?', 'No anomalies on insertion, change, deletion: each fact in one place.'], ['68. 1NF?', 'One value per cell, no lists or repeated columns.'], ['69. 2NF?', 'Plus: no dependence on only part of a composite key.'], ['70. 3NF?', 'Plus: no dependence through another non-key column (zip code → city).'], ['71. BCNF?', 'Every determinant is a candidate key.'], ['72. Denormalising?', 'Deliberately for fast reading, with a plan for keeping it consistent.'], ['73. Stored procedure vs function?', 'Called on its own, may change data; returns a value within a query.'], ['74. Trigger: advantages and disadvantages?', 'Always takes effect, good for audit; invisible in the application, hard to test.']],
      c: ['key', 'The key, the whole key, and nothing but the key.'], on: ['db'], o: { mem: { hl: [8] } }, note: '1NF: atomic · 2NF: whole key · 3NF: only the key', m: ['8', '3NF is enough', 'hidden triggers'], hub: [['sql', 'third-normal-form'], ['sql', 'triggers']] },
    { tag: 'INTERVIEW', n: 'ACID', h: 'Databases IV: transactions and indexes (75–86)',
      p: ['This is where fundamentals meet daily work: your `@Transactional` begins exactly such a transaction. Know the three phenomena with an example each, and know that the defaults differ: PostgreSQL and Oracle use read committed, MySQL InnoDB repeatable read.'],
      table: [['Question', 'Answer'], ['75. ACID?', 'All or nothing; rules hold; concurrent ones do not disturb; committed stays.'], ['76. Dirty read?', 'Reads what another has not committed yet.'], ['77. Non-repeatable read?', 'The same row, read twice, with different values.'], ['78. Phantom read?', 'The same condition, suddenly more rows.'], ['79. The four levels?', 'Read uncommitted, read committed, repeatable read, serializable.'], ['80. MVCC?', 'Several versions of a row: readers do not block writers.'], ['81. Index?', 'Sorted additional structure, mostly a B+ tree: O(log n) instead of reading everything.'], ['82. Clustered vs non-clustered?', 'The table itself is sorted this way, only one; refers to the rows, many.'], ['83. Composite index (a, b)?', 'Helps for `a` and for `a, b`, not for `b` alone.'], ['84. When is it not used?', 'Function on the column, `LIKE \'%x\'`, low selectivity.'], ['85. Primary key vs unique?', 'One, never `NULL`; several, `NULL` usually allowed.'], ['86. Deadlock in the database?', 'Detected; one transaction is aborted, the application repeats it.']],
      c: ['tip', 'Composite index: like a phone book, by surname, then first name.'], on: ['db', 'jvm'], f: [['jvm', 'db', 'JDBC', '']], o: { mem: { hl: [9] } }, note: 'WHERE LOWER(email) = ?   → index on LOWER(email)', m: ['12', 'B+ tree', '`LIKE \'%x\'`'], hub: [['sql', 'acid'], ['sql', 'isolation-levels']] },
    { tag: 'CASE', n: 'One request', h: 'Everything in one question: from click to row',
      p: ['*“What happens when you open `https://shop.example/orders/42`?”* **Network:** DNS supplies the address, TCP and TLS build the connection, HTTP sends the request. **Operating system:** the kernel receives the packets, puts the bytes into the socket’s buffer and wakes a waiting thread; a context switch follows.',
        '**JVM:** Tomcat parses the request, Spring calls the controller, a connection comes from the pool. **Database:** the query uses the primary key index, three or four pages of the B+ tree, nearly all of them in memory; MVCC returns the visible version. **Back:** JSON, encrypted, in TCP segments, and the browser renders it. If you can tell this fluently in three minutes, you have repeated the whole lesson.'],
      c: ['key', 'One story contains all three subjects.'], on: ['net', 'os', 'jvm', 'db'], f: [['net', 'jvm', 'request', ''], ['jvm', 'db', 'SQL', '']], o: { mem: { hl: [0, 5, 6] } }, note: 'DNS → TCP → TLS → HTTP → thread → pool → index → JSON', m: ['3 min', 'all subjects', '“then the page loads”'], hub: [['sys', 'request-journey']] },
    { tag: 'CASE', n: 'In Java', h: 'The third layer: where you meet it in Java',
      p: ['Have one sentence ready for each concept that begins with “In Java …”. It shows the interviewer that you have not merely learnt a list, and it leads the conversation to your own territory.'],
      table: [['Concept', 'In Java'], ['Mutex, semaphore', '`synchronized`, `ReentrantLock`; `Semaphore` to limit calls'], ['Deadlock', '`jcmd <pid> Thread.print` names the threads and locks'], ['Context switch', 'Why virtual threads: thousands wait without an OS thread each'], ['Scheduling', 'Platform threads: the OS; virtual ones: a `ForkJoinPool` of the JVM'], ['Paging, swap', 'Heap plus metaspace plus stacks below the container limit'], ['LRU', '`LinkedHashMap` with `removeEldestEntry`; Caffeine'], ['TCP', '`Socket`, `HttpClient`; always set timeouts'], ['Transactions', '`@Transactional(isolation = …)`'], ['Index', '`EXPLAIN` of the query that Hibernate generates']],
      c: ['tip', 'End each answer with “In Java …”.'], on: ['jvm'], note: 'concept → API → experience', m: ['9', 'bridge', 'theory only'] },
    { tag: 'RECAP', n: 'Drill', h: 'Summary and practice plan',
      p: ['Four calculations you should be able to do on paper: average waiting time, page faults for FIFO and LRU, a safe order with Banker’s algorithm, and the result of a `LEFT JOIN`. Four queries you should write without help: second highest, highest per department, employees without a department, duplicates.',
        'For databases the SQL course in the Hub goes deeper, for networks the REST course and M20, for threads M21 to M25. The two programs in the code tabs check your results.'],
      table: [['Term', 'Sentence'], ['Deadlock', 'four conditions; fixed lock order'], ['Mutex / semaphore', 'owner / counter'], ['Paging / segmentation', 'fixed / logical'], ['Thrashing', 'paging instead of working'], ['TCP / UDP', 'waits / goes on'], ['LEFT JOIN', 'all from the left, `NULL` on the right'], ['3NF', 'nothing but the key'], ['Repeatable read', 'the same row stays the same'], ['Index (a, b)', 'not for b alone']],
      c: ['key', 'Four calculations, four queries, one story.'], on: ['os', 'net', 'db', 'jvm'], note: 'on paper, without help, aloud', m: ['4 + 4 + 1', 'practise', 'reading only'] },
  ],
  code: { title: 'JAVA', name: 'OsProof.java', note: 'The calculations: scheduling, page replacement with Belady’s anomaly, Banker’s algorithm.', noviz: true, src: `import java.util.*;

public class OsProof {
    static double fcfs(int... burst) {
        int start = 0, wait = 0;
        for (int b : burst) { wait += start; start += b; }
        return (double) wait / burst.length;
    }
    static double sjf(int... burst) {
        int[] s = burst.clone();
        Arrays.sort(s);
        return fcfs(s);
    }
    static double roundRobin(int slice, int... burst) {
        int[] left = burst.clone();
        Deque<Integer> ready = new ArrayDeque<>();
        for (int i = 0; i < burst.length; i++) ready.add(i);
        int time = 0, wait = 0;
        while (!ready.isEmpty()) {
            int p = ready.poll(), run = Math.min(slice, left[p]);
            time += run;
            left[p] -= run;
            if (left[p] > 0) ready.add(p);
            else wait += time - burst[p];                 // finish - arrival(0) - burst
        }
        return (double) wait / burst.length;
    }
    static int faults(boolean lru, int frames, int... pages) {
        LinkedHashMap<Integer, Boolean> memory = new LinkedHashMap<>(16, 0.75f, lru);
        int faults = 0;
        for (int p : pages) {
            if (memory.get(p) != null) continue;          // with lru = true, get moves the page to the end
            faults++;
            if (memory.size() == frames) memory.remove(memory.keySet().iterator().next());
            memory.put(p, true);
        }
        return faults;
    }
    static List<String> safeOrder(int[] available, int[][] allocated, int[][] max) {
        int[] free = available.clone();
        boolean[] done = new boolean[max.length];
        List<String> order = new ArrayList<>();
        for (boolean progress = true; progress; ) {
            progress = false;
            for (int p = 0; p < max.length; p++) {
                if (done[p]) continue;
                boolean fits = true;
                for (int r = 0; r < free.length; r++) if (max[p][r] - allocated[p][r] > free[r]) fits = false;
                if (!fits) continue;
                for (int r = 0; r < free.length; r++) free[r] += allocated[p][r];
                done[p] = progress = true;
                order.add("P" + p);
            }
        }
        return order.size() == max.length ? order : List.of("unsafe");
    }
    public static void main(String[] args) {
        System.out.printf(Locale.ROOT, "average wait: FCFS %.2f, SJF %.2f, round robin(4) %.2f%n", fcfs(24, 3, 3), sjf(24, 3, 3), roundRobin(4, 24, 3, 3));

        int[] pages = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};
        System.out.println("page faults FIFO: 3 frames " + faults(false, 3, pages) + ", 4 frames " + faults(false, 4, pages) + "  (Belady!)");
        System.out.println("page faults LRU:  3 frames " + faults(true, 3, pages) + ", 4 frames " + faults(true, 4, pages));

        int[][] alloc = {{0, 1, 0}, {2, 0, 0}, {3, 0, 2}, {2, 1, 1}, {0, 0, 2}};
        int[][] max = {{7, 5, 3}, {3, 2, 2}, {9, 0, 2}, {2, 2, 2}, {4, 3, 3}};
        System.out.println("Banker (3,3,2): " + safeOrder(new int[]{3, 3, 2}, alloc, max));
        System.out.println("Banker (1,0,0): " + safeOrder(new int[]{1, 0, 0}, alloc, max));
    }
}
`, out: `average wait: FCFS 17.00, SJF 3.00, round robin(4) 5.67
page faults FIFO: 3 frames 9, 4 frames 10  (Belady!)
page faults LRU:  3 frames 10, 4 frames 8
Banker (3,3,2): [P1, P3, P4, P0, P2]
Banker (1,0,0): [unsafe]` },
  codes: [{ title: 'JAVA', name: 'SqlProof.java', note: 'The SQL questions against a real database (H2 in memory).', lib: 'Spring JDBC 7.1 (spring-tx, H2)', src: `import java.sql.*;
import java.util.*;

public class SqlProof {
    static Connection db;
    static void show(String title, String sql) throws SQLException {
        try (Statement st = db.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            List<String> rows = new ArrayList<>();
            int n = rs.getMetaData().getColumnCount();
            while (rs.next()) {
                List<String> row = new ArrayList<>();
                for (int i = 1; i <= n; i++) row.add(rs.getString(i));
                rows.add(String.join("/", row.stream().map(String::valueOf).toList()));
            }
            System.out.println(title + ": " + String.join("  ", rows));
        }
    }
    public static void main(String[] args) throws SQLException {
        db = DriverManager.getConnection("jdbc:h2:mem:cs");
        try (Statement st = db.createStatement()) {
            st.execute("CREATE TABLE dept(id INT PRIMARY KEY, name VARCHAR(20))");
            st.execute("CREATE TABLE emp(id INT PRIMARY KEY, name VARCHAR(20), salary INT, dept_id INT)");
            st.execute("INSERT INTO dept VALUES (1,'IT'), (2,'HR'), (3,'Legal')");
            st.execute("INSERT INTO emp VALUES (1,'Asha',90,1), (2,'Ben',90,1), (3,'Chen',70,1), (4,'Dina',60,2), (5,'Eli',50,NULL)");
        }
        show("inner     ", "SELECT e.name, d.name FROM emp e JOIN dept d ON d.id = e.dept_id ORDER BY e.id");
        show("left      ", "SELECT e.name, d.name FROM emp e LEFT JOIN dept d ON d.id = e.dept_id ORDER BY e.id");
        show("right     ", "SELECT e.name, d.name FROM emp e RIGHT JOIN dept d ON d.id = e.dept_id ORDER BY d.id, e.id");
        show("ON        ", "SELECT e.name, d.name FROM emp e LEFT JOIN dept d ON d.id = e.dept_id AND d.name = 'HR' ORDER BY e.id");
        show("WHERE     ", "SELECT e.name, d.name FROM emp e LEFT JOIN dept d ON d.id = e.dept_id WHERE d.name = 'HR' ORDER BY e.id");
        show("no dept   ", "SELECT e.name FROM emp e WHERE NOT EXISTS (SELECT 1 FROM dept d WHERE d.id = e.dept_id)");
        show("empty dept", "SELECT d.name FROM dept d WHERE NOT EXISTS (SELECT 1 FROM emp e WHERE e.dept_id = d.id)");
        show("NOT IN    ", "SELECT d.name FROM dept d WHERE d.id NOT IN (SELECT dept_id FROM emp)");
        show("2nd, MAX  ", "SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)");
        show("2nd, LIMIT", "SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1");
        show("ranks     ", "SELECT name, ROW_NUMBER() OVER (ORDER BY salary DESC, id), RANK() OVER (ORDER BY salary DESC), "
                + "DENSE_RANK() OVER (ORDER BY salary DESC) FROM emp ORDER BY salary DESC, id");
        show("top/dept  ", "SELECT dept_id, name FROM (SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) r "
                + "FROM emp e WHERE dept_id IS NOT NULL) t WHERE r = 1 ORDER BY dept_id, name");
        db.close();
    }
}
`, noviz: true, out: `inner     : Asha/IT  Ben/IT  Chen/IT  Dina/HR
left      : Asha/IT  Ben/IT  Chen/IT  Dina/HR  Eli/null
right     : Asha/IT  Ben/IT  Chen/IT  Dina/HR  null/Legal
ON        : Asha/null  Ben/null  Chen/null  Dina/HR  Eli/null
WHERE     : Dina/HR
no dept   : Eli
empty dept: Legal
NOT IN    : 
2nd, MAX  : 70
2nd, LIMIT: 70
ranks     : Asha/1/1/1  Ben/2/1/1  Chen/3/3/2  Dina/4/4/3  Eli/5/5/4
top/dept  : 1/Asha  1/Ben  2/Dina` }],
  quiz: [['What does a mutex have that a semaphore does not?', ['A counter', 'An owner', 'A queue'], 1, 'Only the owner may release it.'], ['Which algorithm shows Belady’s anomaly?', ['LRU', 'Optimal', 'FIFO'], 2, 'More frames can cause more faults.'], ['Where does a condition on the right table belong in a `LEFT JOIN`?', ['In `ON`', 'In `WHERE`', 'In `HAVING`'], 0, 'In WHERE it removes the rows with NULL.']],
  cheat: ['Definition → example → “In Java …”.', 'SJF minimises the average waiting time; round robin responds quickly.', 'Mutex: owner. Semaphore: counter.', 'Deadlock: four conditions; fixed order of locks.', 'Paging: fixed size; segmentation: logical; FIFO: Belady.', 'IP finds the machine, the port the program.', 'TCP waits for what is missing, UDP goes on.', 'LEFT JOIN: condition in `ON`; `NOT EXISTS` instead of `NOT IN`.', 'Second highest: `DENSE_RANK`, also per department.', 'The key, the whole key, and nothing but the key.'],
}),
'career-portfolio': lesson({
  min: 30,
  learn: ['Build a portfolio project that survives questions', 'Write a README that is understood in one minute', 'Turn tasks into evidence for the résumé, with honest numbers', 'Answer behavioural questions with STAR', 'Prepare your questions, the offer and the follow-up', 'Stay up to date with Java without drowning in news'],
  met: ['Proof', 'Measure', 'Trap'],
  boxes: [['proj', 'Project', 'box', 'small, deployed, tested'], ['cv', 'Résumé', 'doc', 'action, result, number'], ['talk', 'Conversation', 'user', 'STAR, own questions'], ['learn', 'Learning', 'refresh', 'releases, JEPs, notes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'EVIDENCE', c: ['README', 'tests', 'CI', 'demo', 'decisions', 'numbers', 'STAR', 'questions', 'JEPs', 'mistakes log'] } },
  steps: [
    { tag: 'SETUP', n: 'The idea', h: 'Claims are cheap, evidence is not',
      p: ['“Good knowledge of Spring Boot” is written in every résumé. Nobody can check it, and therefore it has no effect. “Wrote an order service with Spring Boot and PostgreSQL, 40 integration tests with Testcontainers, runs at this address” can be checked in two minutes, and every word leads to a question that you can answer.',
        'This is the principle of the whole lesson: **replace adjectives by evidence**. A project, a pull request, a measurement, a decision with its reasons. And one rule stands above everything: only write what is true and what you can explain. An invented number collapses at the first follow-up question, and with it everything else.'],
      c: ['key', 'For every line in the résumé: which question does it trigger, and can I answer it?'], on: ['proj', 'cv', 'talk', 'learn'], f: [['proj', 'cv', 'evidence', ''], ['cv', 'talk', 'questions', '']], note: 'claim → evidence → question → story', m: ['1 rule', 'only the truth', 'adjectives'] },
    { tag: 'CONCEPT', n: 'Which project', h: 'One finished project beats ten beginnings',
      p: ['A good project solves a small real problem, preferably your own: splitting expenses in the flat share, attendance in the sports club, monitoring prices. This gives you something no tutorial has: *requirements you had to decide on yourself*. The tenth to-do list or a cloned shop from a course says only that you can type along.',
        'Depth instead of breadth. **One** service with a database, security, tests, CI, a deployment and a small load test shows more than six half-finished microservices. Choose one difficult point deliberately, such as concurrent bookings, idempotent payments, importing a million rows. It is what the conversation will be about.'],
      c: ['warn', 'Six services without a reason are not a plus. They provoke the question “why?”.'], on: ['proj'], bad: ['cv'], note: 'your own problem + one difficult point + finished', m: ['1 project', 'depth', 'tutorial clone'] },
    { tag: 'CONCEPT', n: 'Equipment', h: 'What makes a project look professional',
      p: ['Reviewers open three things: the README, the tests and one file in the middle. They look at whether someone works carefully here. Everything in this table has been covered in this course; for a small service it is a weekend’s work.'],
      table: [['Item', 'What it shows'], ['Tests: unit, slices, Testcontainers', 'You trust your code for a reason'], ['CI with GitHub Actions', 'Every push is built and tested'], ['Dockerfile and `compose.yaml`', 'Starts at a stranger’s with one command'], ['Migrations with Flyway', 'The schema is versioned'], ['OpenAPI page', 'The interface can be tried out'], ['`ProblemDetail`, validation, logs with an id', 'You think of errors'], ['No secrets in the repository', 'Basic hygiene; also check the history'], ['Small, well-named commits', 'This is what working with you looks like']],
      c: ['tip', 'Clone your repository into an empty folder and start it by the README alone. Does it work?'], on: ['proj'], o: { mem: { hl: [1, 2] } }, note: 'git clone … && docker compose up', m: ['1 command', 'to start', '`password=` in Git'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'CONCEPT', n: 'README', h: 'The README: one minute',
      p: ['Order: **one sentence** on what it does and for whom. A picture or a GIF. How to start it, copyable. The most important **decisions** with reasons, three to five of them. What is missing and what you would do next. That is all. A list of all annotations used interests nobody.',
        'The section “Decisions” is worth the most and is missing almost everywhere. For example: “Reservation with an expiry time instead of a database lock, because a payment takes minutes. Price: a job tidies up expired ones.” An interviewer who reads this will ask you exactly about it, and you have chosen the subject.'],
      c: ['key', 'The “Decisions” section steers the interview.'], on: ['proj', 'cv'], o: { mem: { hl: [0, 4] } }, note: 'what · picture · start · decisions · what is missing', m: ['60 s', 'decisions', 'list of technologies'] },
    { tag: 'CONCEPT', n: 'Résumé lines', h: 'From the task to the evidence',
      p: ['Pattern: **verb + what + with what + result**. The result is preferably a number, but only one that you have measured or can derive. If there is none, name a visible effect: “since then no manual correction at the end of the month”. Never invent a percentage because a guide demands one.'],
      table: [['Weak', 'Strong'], ['Responsible for the order service', 'Built the order service (Spring Boot, PostgreSQL) that takes all shop orders'], ['Improved performance', 'Reduced the order list from 4.1 s to 180 ms (p95) by removing an N+1 query'], ['Worked with Kafka', 'Introduced an outbox with Kafka; lost order events: from several a week to none'], ['Wrote tests', 'Raised the coverage of the payment module with Testcontainers; two bugs found before release'], ['Knowledge of Docker', 'Shrunk the image from 480 to 190 MB with a multi-stage build']],
      c: ['warn', 'The figures in the table are examples of the form. Put in your own, measured ones.'], on: ['cv'], o: { mem: { hl: [5] } }, note: 'verb + what + with what + result', m: ['1–2 lines', 'measured', 'invented'] },
    { tag: 'CONCEPT', n: 'Where numbers come from', h: 'Where honest numbers come from',
      p: ['Most people have no numbers because they did not write down the state **before**. Make a habit of it: before every improvement measure once, save the result, afterwards again. Sources: a load test with k6 or Gatling, `EXPLAIN ANALYZE`, Actuator metrics, the duration of the CI run, the size of the image, the number of support tickets.',
        'For a personal project the load test on your own laptop is enough, if you say so: “200 requests per second on my laptop, p95 40 ms”. This honesty is a plus: it shows you know what a measurement is worth. For work projects, take care: no customer names, no internal figures. Relative values are usually harmless (“to a quarter”); if in doubt, ask.'],
      c: ['tip', 'Keep a file `wins.md`: date, problem, before, after, proof. Five minutes every Friday.'], on: ['cv', 'proj'], o: { mem: { hl: [5] } }, note: '2026-11-20 | order list | 4.1 s → 180 ms | JOIN FETCH | k6 report', m: ['before', 'after', 'trade secrets'], hub: [['rest', 'load-testing']] },
    { tag: 'CONCEPT', n: 'Form', h: 'The form of the résumé',
      p: ['One page with up to about five years of experience, two at most. The most important things in the upper third: role, core skills, link to the project. Many companies read résumés into a system by machine first: single column, ordinary headings, real text, PDF. Tables, icons and skill bars confuse the machine and tell people nothing.',
        'Adapt it for each application: take the words of the job advertisement **where they are true**. If it says “Hibernate” and you wrote “JPA”, write “JPA (Hibernate)”. Skills in groups, without stars: languages, frameworks, databases, tools. And everything that stands there may be asked: strike out what you cannot explain for two minutes.'],
      c: ['key', 'If you cannot talk about it for two minutes, it does not belong there.'], on: ['cv'], note: 'Languages: Java 25, SQL · Frameworks: Spring Boot, JPA (Hibernate) · …', m: ['1 page', 'single column', 'skill bars'] },
    { tag: 'CASE', n: 'STAR', h: 'Behavioural questions with STAR',
      p: ['**S**ituation, **T**ask, **A**ction, **R**esult. The usual mistake is distributing the time badly: two minutes of situation, ten seconds of action. The other way round is right: 20 seconds of situation and task, one minute for what **you** did, 20 seconds for the result and what you learnt. Say “I” for your part and “we” for the team’s.',
        'You need about **six stories**, which fit most questions: a conflict, a mistake, a difficult bug, something you improved without being asked, tight time, something newly learnt. Write down five keywords for each, no text to recite. For the question about a mistake: a real one, with consequences, and what has been different since then. “I am too much of a perfectionist” is not an answer.'],
      c: ['tip', 'Six stories, five keywords each. Then practise aloud.'], on: ['talk'], o: { mem: { hl: [6] } }, note: '20 s S+T · 60 s A · 20 s R + lesson', m: ['6 stories', 'I, not we', 'reciting'] },
    { tag: 'CASE', n: 'Example', h: 'An example: the lost event',
      p: ['*“Tell me about a difficult bug.”* **S/T:** “In my booking project, bookings were sometimes without a confirmation email. It happened only during restarts, and I wanted to find the cause instead of sending again by hand.” **A:** “I searched the logs by booking number and saw: the booking was saved, the event was never sent. The process had ended between the two. I reproduced this in a test that aborts at exactly this point. Then I introduced an outbox table that is written in the same transaction, and made the recipient idempotent.”',
        '**R:** “The test is green, and in 10,000 bookings with random restarts not one has been missing. Since then I have asked at every second write: what if it crashes here?” Notice what is in it: a method, a test, a pattern, a check, a lesson. All of it true and explainable, and it invites the follow-up question about the outbox.'],
      c: ['key', 'Reproduce → cause → solution → proof → lesson.'], on: ['talk', 'proj'], f: [['proj', 'talk', 'story', '']], o: { mem: { hl: [6, 9] } }, note: '“… and since then I have always asked: what if it crashes here?”', m: ['90 s', 'method', '“it just worked again”'] },
    { tag: 'CASE', n: 'The interview', h: 'In the interview: seven habits',
      p: ['These habits have nothing to do with knowledge, and they often make the difference between two equally good candidates.'],
      table: [['Habit', 'For example'], ['Ask before you solve', '“May the list contain `null`?”'], ['Think aloud', '“I would begin with the simple solution, O(n²).”'], ['Say the price', '“This costs memory for the map.”'], ['Test yourself', '“I’ll go through it with an empty list.”'], ['Take up hints', '“Good point, then the key is not unique.”'], ['Admit gaps', '“I have not used it. I would expect …”'], ['Ask questions of your own', '“What does your path from commit to production look like?”']],
      c: ['tip', '“I don’t know, but this is how I would find out” is a good answer. Bluffing never is.'], on: ['talk'], o: { mem: { hl: [7] } }, note: 'ask → simple solution → improve → test → price', m: ['7', 'habits', 'silence'] },
    { tag: 'CASE', n: 'Your questions', h: 'Your questions, the offer, the follow-up',
      p: ['Your questions show what matters to you, and they protect you from the wrong job. Good ones: “What will the first three months look like?” “How are code reviews done?” “What happens when something breaks at night?” “What has annoyed the team most recently?” Do not ask what is on the website.',
        '**After the interview:** write down all questions on the same day, above all those you could not answer: this is your most precise learning plan. A short thank-you message is enough. **The offer:** thank them, ask for it in writing and for time to think. Compare the whole: base salary, variable part, notice period, learning opportunities, place. Negotiate politely with a reason and a concrete figure; do not claim offers you do not have. **A rejection** often says little about you; ask for one piece of feedback and carry on.'],
      c: ['key', 'Every interview supplies questions for the next one. Write them down the same day.'], on: ['talk', 'learn'], f: [['talk', 'learn', 'gaps', '']], o: { mem: { hl: [7, 9] } }, note: 'question | my answer | better answer | lesson', m: ['same day', 'log', 'only the salary'] },
    { tag: 'VERSION', n: 'Releases', h: 'Staying current: how Java develops', v: 'Java 25 LTS',
      p: ['A new Java version appears every six months, in **March and September**. Every two years the September one is an **LTS** version, which vendors support for years: 17, 21, 25, and 29 is planned for September 2027. Most companies jump from LTS to LTS, and new features often go through *preview* stages first.',
        'So you do not have to know everything. Three things are enough: at each release read the **list of JEPs** (about fifteen minutes), try one feature in JShell, and write one sentence about it: “What does it replace?” For interviews, know what came in 17, 21 and 25, and which version your project uses and why. M17 goes through all the versions.'],
      c: ['tip', 'JEP = JDK Enhancement Proposal. The sections “Motivation” and “Alternatives” are the best design lessons there are.'], on: ['learn'], o: { mem: { hl: [8] } }, note: 'openjdk.org/projects/jdk/27 → list of JEPs', m: ['2 a year', 'LTS every 2 years', 'chasing every preview'] },
    { tag: 'CONCEPT', n: 'Learning', h: 'A rhythm you can keep up',
      p: ['Little and regular beats a lot and rarely. A proposal for a week: two half-hours of repetition with questions from this course, one hour on the project, fifteen minutes of reading. Good sources are primary sources: the JEPs, *Inside Java*, the Spring blog, the release notes of the libraries you use. Read an article only if you can say afterwards what you will do differently.',
        'Learn in public if you like it: a short article about a bug you solved, an answer to a question, a small correction to the documentation of an open-source project. A first pull request may be tiny. With AI tools the same rule applies as in the project: they may suggest, you must be able to explain. In an interview nobody asks who typed the line, but why it is there.'],
      c: ['warn', 'Never submit code you cannot explain, whoever wrote it.'], on: ['learn', 'proj'], f: [['learn', 'proj', 'apply', '']], o: { mem: { hl: [8, 9] } }, note: '2 × 30 min repeat · 60 min build · 15 min read', m: ['2¼ h', 'a week', 'collecting bookmarks'] },
    { tag: 'BRIDGE', n: '30 days', h: 'A plan for the last 30 days before interviews',
      p: ['The order matters: first the areas asked in nearly every interview, and mock interviews from the second week, not only at the end. Explaining aloud is a skill of its own, and it needs practice like coding.'],
      table: [['Days', 'Content'], ['1–7', 'Core Java and collections; 10 puzzles a day; résumé finished'], ['8–14', 'Concurrency, JVM; two coding problems a day; first mock interview'], ['15–21', 'Spring, JPA, SQL; tidy up the project, README with decisions'], ['22–27', 'System design: four designs aloud; CS fundamentals; six STAR stories'], ['28–29', 'Only repeat: mistakes log and the recap steps'], ['30', 'Rest. Prepare the route, the camera, your questions']],
      c: ['key', 'From the second week on: one mock interview a week, aloud.'], on: ['talk', 'learn'], o: { mem: { hl: [6, 9] } }, note: 'learn → explain aloud → note the gap → close it', m: ['30', 'days', 'nothing new on day 29'] },
    { tag: 'RECAP', n: 'Checklist', h: 'The checklist, and the end of this module',
      p: ['Tick off honestly. What is missing is your next task, and it is smaller than it looks: a README takes one evening, a story twenty minutes.',
        'You have now gone through the questions for core Java, collections, concurrency, JVM, Spring, system design and CS fundamentals. Knowledge gets you into the conversation. Evidence and honesty get you through it.'],
      table: [['Check', 'Done when'], ['Project', 'starts with one command and is deployed'], ['README', 'a stranger understands it in one minute'], ['Résumé', 'every line has evidence and an answer'], ['Numbers', 'before and after, measured, true'], ['Stories', 'six, 90 seconds, spoken aloud'], ['Questions', 'five of your own for the interviewer'], ['Mistakes log', 'no entry older than two weeks and unanswered'], ['Java news', 'one sentence for each of the LTS versions 17, 21, 25']],
      c: ['key', 'Replace adjectives by evidence, and only write what is true.'], on: ['proj', 'cv', 'talk', 'learn'], note: 'evidence → conversation → feedback → better evidence', m: ['8', 'ticks', 'next week'] },
  ],
  code: { title: 'JAVA', name: 'LineCheck.java', note: 'A small checker for résumé lines: does the line begin with an action, name a technology, and contain a measured result?', src: `import java.util.*;
import java.util.regex.Pattern;

public class LineCheck {
    static final Set<String> VERBS = Set.of("built", "reduced", "introduced", "shrunk", "migrated", "automated", "fixed", "designed");
    static final Pattern EMPTY = Pattern.compile("(?i)responsible for|worked (on|with)|knowledge of|various|helped");
    static final Pattern TECH = Pattern.compile("Java|Spring|Kafka|PostgreSQL|Docker|JPA|N\\\\+1|Testcontainers");
    static final Pattern CHANGE = Pattern.compile("from [\\\\d.,]+ ?\\\\S* to [\\\\d.,]+");

    static List<String> hints(String line) {
        List<String> hints = new ArrayList<>();
        String first = line.split("\\\\s+")[0].toLowerCase(Locale.ROOT);
        if (!VERBS.contains(first)) hints.add("start with what you did");
        if (EMPTY.matcher(line).find()) hints.add("empty phrase");
        if (!TECH.matcher(line).find()) hints.add("with what?");
        if (!CHANGE.matcher(line).find()) hints.add("result: from ... to ...?");
        return hints;
    }
    public static void main(String[] args) {
        for (String line : List.of(
                "Responsible for various performance topics",
                "Worked with Kafka",
                "Built the order service with Spring Boot and PostgreSQL",
                "Reduced the order list from 4100 ms to 180 ms by removing an N+1 query")) {
            List<String> h = hints(line);
            System.out.println((h.isEmpty() ? "OK   " : "TODO ") + line);
            h.forEach(x -> System.out.println("       - " + x));
        }
    }
}
`, out: `TODO Responsible for various performance topics
       - start with what you did
       - empty phrase
       - with what?
       - result: from ... to ...?
TODO Worked with Kafka
       - start with what you did
       - empty phrase
       - result: from ... to ...?
TODO Built the order service with Spring Boot and PostgreSQL
       - result: from ... to ...?
OK   Reduced the order list from 4100 ms to 180 ms by removing an N+1 query` },
  codes: [{ title: 'JAVA', name: 'ReleaseCalendar.java', note: 'The rhythm of the releases: every six months, every fourth one LTS (since 17).', src: `import java.time.*;
import java.util.*;

public class ReleaseCalendar {
    static YearMonth releaseOf(int version) { return YearMonth.of(2018, 3).plusMonths(6L * (version - 10)); }   // Java 10: March 2018
    static boolean lts(int version) { return version == 11 || version >= 17 && (version - 17) % 4 == 0; }

    public static void main(String[] args) {
        for (int v = 17; v <= 29; v++) System.out.println("Java " + v + "  " + releaseOf(v) + (lts(v) ? "  LTS" : ""));
        YearMonth today = YearMonth.of(2026, 12);
        int newest = 10;
        while (!releaseOf(newest + 1).isAfter(today)) newest++;
        int newestLts = newest;
        while (!lts(newestLts)) newestLts--;
        System.out.println("In " + today + ": newest " + newest + ", newest LTS " + newestLts);
    }
}
`, out: `Java 17  2021-09  LTS
Java 18  2022-03
Java 19  2022-09
Java 20  2023-03
Java 21  2023-09  LTS
Java 22  2024-03
Java 23  2024-09
Java 24  2025-03
Java 25  2025-09  LTS
Java 26  2026-03
Java 27  2026-09
Java 28  2027-03
Java 29  2027-09  LTS
In 2026-12: newest 27, newest LTS 25` }],
  quiz: [['Which line in a résumé is strongest?', ['Very good knowledge of Spring', 'Reduced the p95 of the order list from 4.1 s to 180 ms by removing an N+1 query', 'Responsible for performance'], 1, 'Action, means and a measured result; and it leads to a question you can answer.'], ['Where should most of the time go in a STAR answer?', ['Into what you did yourself', 'Into the situation', 'Into the result'], 0, 'About one of the one and a half minutes.'], ['How often does a new Java version appear?', ['Every two years', 'Every year', 'Every six months'], 2, 'In March and September; every two years one of them is LTS.']],
  cheat: ['Replace adjectives by evidence; only the truth.', 'One finished project with one difficult point.', 'README: what, picture, start, decisions, what is missing.', 'Line: verb + what + with what + result.', 'Measure before **and** after; keep `wins.md`.', 'STAR: 20 s, 60 s, 20 s; six stories.', 'Same day: write down the questions you could not answer.', 'Java: March and September; LTS 17, 21, 25, (29).', 'Never submit code you cannot explain.'],
}),
};
