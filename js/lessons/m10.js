import { lesson } from '../mk.js';
export default {
'exception-hierarchy': lesson({
  min: 22,
  learn: ['Draw the `Throwable` tree: `Error`, `Exception`, `RuntimeException` and the common classes under each', 'State the exact rule that makes an exception checked or unchecked, and who enforces it', 'Explain catch-or-declare, `throws` clauses and the overriding rule for checked exceptions', 'Describe what the JVM does on `throw`: unwinding frames, the exception table, uncaught handlers', 'Read a stack trace, including `Caused by:` and `... n more`, and know when it is captured', 'Argue both sides of the checked-exception debate and show why “checked” is a compiler fiction'],
  met: ['Classes', 'Checked?', 'Frames'],
  boxes: [['thr', 'Throwable', 'layers', 'message · cause · trace'], ['err', 'Error', 'x', 'JVM is in trouble'], ['exc', 'Exception', 'flag', 'checked'], ['rte', 'RuntimeException', 'bug', 'unchecked']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE THROWABLE TREE', c: ['Throwable', '├─ Error  (unchecked): OutOfMemoryError, StackOverflowError, AssertionError', '└─ Exception  (checked): IOException, SQLException, InterruptedException', '    └─ RuntimeException  (unchecked): NPE, IAE, ISE, IndexOutOfBounds'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why must you handle `IOException` but not `NumberFormatException`?',
      p: ['Call `Files.readString(path)` without a `try` or a `throws` clause and javac refuses: “unreported exception IOException; must be caught or declared to be thrown”. Call `Integer.parseInt("12x")` the same way and it compiles happily, even though it throws `NumberFormatException` at run time just as surely. Both are exceptions, both end the method early, both print a stack trace if nobody catches them.',
        'The difference is not in the JVM at all. It is one rule in the Java Language Specification about **where a class sits in the `Throwable` tree**. This lesson draws that tree, states the rule precisely, shows what actually happens in the JVM when something is thrown, and ends with the argument every senior interview asks about: are checked exceptions a good idea?'],
      c: ['key', 'Whether an exception is checked depends only on its class’s position in the hierarchy, never on how serious it is.'], on: ['exc', 'rte'], note: 'Files.readString(p);   // error: unreported exception IOException   ·   Integer.parseInt("12x");   // compiles', m: ['2', '1 of 2', '1'] },
    { tag: 'THEORY', n: 'Throwable', h: 'Theory: only `Throwable` objects can be thrown, and each carries four things',
      p: ['`throw` accepts any expression whose type is `java.lang.Throwable` or a subclass; `throw "oops"` does not compile. A `Throwable` is an ordinary heap object with four pieces of state: a **detail message** (`getMessage()`), an optional **cause** (`getCause()`, another Throwable), a **stack trace** (an array of `StackTraceElement`) and a list of **suppressed** exceptions added by try-with-resources.',
        'Throwable has exactly two direct subclasses in the JDK that matter: `Error` and `Exception`. You may extend `Throwable` directly, but nobody does, because every catch block and framework expects one of the two branches. Everything else in this lesson hangs off those two classes, with one more pivot inside `Exception`: the `RuntimeException` subtree.'],
      c: ['key', 'Message, cause, stack trace, suppressed list: every Throwable carries these four, and good handling preserves all of them.'], on: ['thr'], f: [['thr', 'err', 'good', 'extends'], ['thr', 'exc', 'good', 'extends']], o: { mem: { c: ['Throwable#1 { message="disk full", cause=null }', 'stackTrace → [save:42, main:10]', 'suppressed → []'], hl: [0] } }, note: 'throw new IllegalStateException("closed");   // throw takes any Throwable expression', m: ['3', '—', '1'] },
    { tag: 'CONCEPT', n: 'Error branch', h: '`Error` means the JVM or its environment is in trouble',
      p: ['Subclasses of `Error` report conditions an application is not expected to recover from: `OutOfMemoryError` and `StackOverflowError` (both `VirtualMachineError`), `LinkageError` and its children `NoClassDefFoundError`, `UnsatisfiedLinkError` and `ExceptionInInitializerError`, and `AssertionError` from a failed `assert`. The Javadoc says a reasonable application “should not try to catch” them.',
        'The reason is practical. After an `OutOfMemoryError` the heap is nearly full, so the handler itself may fail to allocate. After a `NoClassDefFoundError` a class your code needs is missing, so retrying will fail again. The right response is usually to let the thread die, log it at the top level, and let the process be restarted. Catching `Error` is legitimate only in that top-level handler or in frameworks that must keep a worker alive.'],
      c: ['warn', '`NoClassDefFoundError` is an Error, `ClassNotFoundException` is a checked Exception: interviewers love that pair.'], on: ['err'], bad: ['err'], o: { mem: { c: ['VirtualMachineError → OutOfMemoryError, StackOverflowError', 'LinkageError → NoClassDefFoundError, ExceptionInInitializerError', 'AssertionError ← failed assert'], hl: [0] } }, note: 'catch (OutOfMemoryError e) { … }   // the handler may itself run out of memory', m: ['6', 'no', '1'] },
    { tag: 'THEORY', n: 'The rule', h: 'Theory: unchecked = `RuntimeException` or `Error` (and their subclasses); everything else is checked',
      p: ['JLS §11.1.1 defines the **unchecked exception classes** as `RuntimeException` and its subclasses plus `Error` and its subclasses. **All other** Throwable classes are checked: `Exception` itself, `IOException`, `SQLException`, `InterruptedException`, `TimeoutException`, and even a class you write that extends `Throwable` directly. There is no annotation, no keyword and no flag: the superclass chain decides.',
        'The check is done by **javac only**. The `throws` clause is recorded in the class file as an attribute, but the JVM verifier ignores it, and the `athrow` instruction will throw any Throwable from any method. So “checked” is a compile-time contract between a method and its callers, not a runtime property. Other JVM languages (Kotlin, Scala, Groovy) simply do not enforce it.'],
      c: ['key', 'Walk up the superclass chain: hit RuntimeException or Error → unchecked; reach Throwable without either → checked.'], on: ['exc', 'rte', 'err'], bad: ['exc'], f: [['exc', 'rte', 'good', 'extends']], o: { mem: { c: ['FileNotFoundException → IOException → Exception → Throwable   = checked', 'NumberFormatException → IllegalArgumentException → RuntimeException   = unchecked', 'StackOverflowError → VirtualMachineError → Error   = unchecked'], hl: [1] } }, note: 'class MyProblem extends Exception {}   // checked   ·   class MyBug extends RuntimeException {}   // unchecked', m: ['∞', '1 rule', '0'] },
    { tag: 'CONCEPT', n: 'Catch or declare', h: 'A checked exception must be caught or declared, all the way up',
      p: ['If a statement can throw a checked exception, the enclosing method must either **catch** it in a `try` whose `catch` covers the type, or **declare** it with `throws IOException` (or a supertype) in its signature. Declaring pushes the same obligation onto every caller. `main` may declare `throws Exception`, in which case an uncaught one ends the program with a stack trace.',
        'Two compiler rules follow. A `catch (IOException e)` around code that cannot throw it is an **error** (“exception IOException is never thrown in body of corresponding try statement”), while `catch (Exception e)` is always allowed because it also covers unchecked ones. And an **overriding method may not declare broader checked exceptions** than the method it overrides: it may declare the same, narrower ones, or none. Unchecked exceptions are free in both directions.'],
      c: ['tip', 'An override can drop `throws IOException` entirely; callers holding the subclass type then need no try at all.'], on: ['exc'], o: { mem: { c: ['read() throws IOException', 'load() calls read() → must catch or declare', 'main() throws Exception → uncaught = stack trace, exit code 1'], hl: [1] } }, note: 'void load() throws IOException { read(); }   ·   @Override void close() { }   // may throw less, never more', m: ['3', 'yes', '3'] },
    { tag: 'CONCEPT', n: 'Runtime family', h: 'The unchecked exceptions you will meet every week',
      p: ['`NullPointerException`: you dereferenced null. `IllegalArgumentException`: a caller passed a bad argument (its subclass `NumberFormatException` comes from `parseInt`). `IllegalStateException`: the object is in the wrong state for this call, such as a closed stream. `IndexOutOfBoundsException` with `ArrayIndexOutOfBoundsException` and `StringIndexOutOfBoundsException`. `ClassCastException`, `ArithmeticException` (“/ by zero”).',
        'Add `UnsupportedOperationException` (writing to `List.of(…)`), `ConcurrentModificationException` (changing a list while iterating) and `NoSuchElementException` (`iterator.next()` past the end, `Optional.get()` on empty). Almost all of these signal a **programming error**: the fix is to change the code, not to catch them. That is exactly why Java leaves them unchecked: forcing a `try` around every array access would bury real logic.'],
      c: ['key', 'Unchecked usually means “bug or contract violation”: fix the cause rather than catching it.'], on: ['rte'], o: { mem: { c: ['IllegalArgumentException ← NumberFormatException', 'IndexOutOfBounds ← ArrayIndex…, StringIndex…', 'NPE, IllegalState, ClassCast, Arithmetic, UnsupportedOperation, ConcurrentModification'], hl: [0] } }, note: 'List.of(1).add(2);   // UnsupportedOperationException   ·   new int[2][5]   // AIOOBE: Index 5 out of bounds for length 2', m: ['10', 'no', '1'] },
    { tag: 'CONCEPT', n: 'Checked family', h: 'The checked exceptions: things that go wrong outside your code',
      p: ['Checked exceptions model failures a correct program can still hit because the outside world misbehaves. `IOException` and its children (`FileNotFoundException`, `NoSuchFileException`, `EOFException`, `SocketTimeoutException`) for files and networks. `SQLException` for databases. `InterruptedException` when another thread asks yours to stop waiting. `TimeoutException` and `ExecutionException` from futures.',
        'Reflection adds `ReflectiveOperationException` with `ClassNotFoundException`, `NoSuchMethodException`, `IllegalAccessException` and `InvocationTargetException` (which wraps whatever the invoked method threw). `CloneNotSupportedException` and `URISyntaxException` round out the list. The idea is that a caller can **do something** about each one: retry, choose another file, report a clean message, restore the interrupt flag.'],
      c: ['tip', '`InterruptedException` is checked on purpose: whoever catches it must decide to stop or to restore the flag with `Thread.currentThread().interrupt()`.'], on: ['exc'], o: { mem: { c: ['IOException ← FileNotFound, NoSuchFile, EOF, SocketTimeout', 'SQLException, InterruptedException, TimeoutException, ExecutionException', 'ReflectiveOperationException ← ClassNotFound, NoSuchMethod, InvocationTarget'], hl: [0] } }, note: 'Thread.sleep(100);   // error: unreported exception InterruptedException', m: ['12', 'yes', '1'] },
    { tag: 'THEORY', n: 'Unwinding', h: 'Theory: `throw` pops frames until an exception-table entry matches',
      p: ['Every compiled method has an **exception table**: rows of `from, to, target, type` saying “if an exception of `type` (or a subclass) is thrown while executing bytecode in `[from, to)`, jump to `target`”. When `athrow` runs, the JVM searches the current method’s table top to bottom. If a row matches it clears the operand stack, pushes the exception and jumps. If none matches it **pops the frame** and repeats in the caller.',
        'Frames popped this way discard their locals; `finally` blocks run on the way because javac compiles them into catch-all rows. If the search runs off the bottom of the thread’s stack, the thread’s `UncaughtExceptionHandler` (or the group’s, or the default) is called; the standard one prints `Exception in thread "main"` and the stack trace to stderr. The thread then ends; if it was the last non-daemon thread, the JVM exits with status 1.'],
      c: ['key', 'No matching handler in this frame means the frame is destroyed; the search continues in the caller.'], on: ['thr'], bad: ['rte'], f: [['rte', 'thr', 'bad', 'unwind']], o: { mem: { c: ['main  [try … catch IOException]   ← handler found here', 'load  (no table entry: frame popped)', 'read  athrow FileNotFoundException   ← thrown here'], hl: [2] } }, note: 'Exception table:  from 0  to 12  target 15  type java/io/IOException', m: ['3', '—', '3 → 1'] },
    { tag: 'CONCEPT', n: 'Stack traces', h: 'Reading a stack trace: top frame first, causes below, “... n more” is shared frames',
      p: ['A trace lists frames innermost first: `at App.read(App.java:12)` is where it was created, the lines below are its callers. When an exception wraps another, the trace continues with `Caused by: java.io.FileNotFoundException: …` and the cause’s frames. Frames identical to the enclosing trace are abbreviated as `... 3 more`. Read the **last** `Caused by` first: it is usually the root problem.',
        'The trace is captured when the exception is **constructed**, by `fillInStackTrace()` in the Throwable constructor, not when it is thrown. So an exception created in a factory method shows the factory as its top frame, and rethrowing a stored exception later shows the old stack. Capturing a trace walks every frame and is the costly part of an exception; the four-argument constructor with `writableStackTrace = false` skips it for control-flow exceptions.'],
      c: ['tip', 'Start reading at the deepest `Caused by:`, then find the first frame in your own package.'], on: ['thr'], o: { mem: { c: ['IllegalStateException: config failed  at App.load(App.java:20)', 'Caused by: FileNotFoundException: app.yml  at App.read(App.java:12)', '... 2 more   // frames shared with the enclosing trace'], hl: [1] } }, note: 'new Exception("x")   // fillInStackTrace() runs here, not at throw', m: ['3', '—', '5'] },
    { tag: 'PROBLEM', n: 'Over-catching', h: 'Problem: `catch (Exception e)` also catches every bug',
      p: ['Because `RuntimeException` extends `Exception`, a handler written for “the file might be missing” as `catch (Exception e)` also swallows a `NullPointerException` from a typo, an `IndexOutOfBoundsException` from an off-by-one, and a `ClassCastException` from a bad assumption. The code then reports “could not read file” for a bug that has nothing to do with files, and the real stack trace is gone.',
        '`catch (Throwable t)` is worse: it also catches `OutOfMemoryError` and `StackOverflowError`, and on older code `ThreadDeath`. Catch the **narrowest type** you can actually handle, or a multi-catch of specific types. Broad catches belong only at boundaries: the top of a request handler, a thread’s run loop, a message consumer. There, log it once with the full trace and turn it into a 500 or a retry.'],
      c: ['warn', 'Broad catches belong at boundaries (request, thread, consumer), never around a single risky call.'], bad: ['rte', 'err'], on: ['exc'], f: [['rte', 'exc', 'bad', 'also caught']], o: { mem: { c: ['try { parse(cfg.get("port")); }', 'catch (Exception e) → “bad config file”', 'actual cause: NullPointerException (key missing)'], hl: [2] } }, note: 'catch (Exception e) { log("file missing"); }   // also hides NPE, IOOBE, CCE', m: ['1', 'both', '1'] },
    { tag: 'TRADE-OFF', n: 'The debate', h: 'Trade-off: checked exceptions document failure, but they do not compose',
      p: ['For: a checked exception is part of the method’s type, so the compiler reminds every caller that the network can fail, and the Javadoc cannot drift out of date. For library APIs with genuinely recoverable failures (`InterruptedException`, `TimeoutException`) that reminder is valuable. Against: they leak implementation detail (`SQLException` from a repository), they spread through every layer, and they **do not fit lambdas**, because `Function.apply` declares no exceptions.',
        'Java is the only mainstream language that enforces them; C#, Kotlin and Scala chose not to. The ecosystem drifted toward unchecked: Spring translates `SQLException` into its unchecked `DataAccessException` tree, Java 8 added `UncheckedIOException` for streams such as `Files.lines`, and JPA and Hibernate throw `PersistenceException`. The common modern rule: checked only when the **immediate caller** can reasonably recover; otherwise unchecked.'],
      c: ['tip', 'Inside a lambda, wrap: `catch (IOException e) { throw new UncheckedIOException(e); }`.'], on: ['exc', 'rte'], v: 'Java 8', o: { mem: { c: ['Repository.find() throws SQLException   // leaks JDBC', 'Spring: DataAccessException extends RuntimeException', 'lines.map(l -> parse(l))   // parse throws IOException → does not compile'], hl: [2] } }, note: 'list.forEach(f -> Files.delete(f));   // error: unreported exception IOException', m: ['4', 'mixed', '1'] },
    { tag: 'CASE', n: 'Sneaky throw', h: 'Case: a checked exception thrown from a method that declares none',
      p: ['Since the JVM does not enforce `throws`, a generic trick can smuggle a checked exception past javac: `static <E extends Throwable> void sneaky(Throwable t) throws E { throw (E) t; }`. Calling `Main.<RuntimeException>sneaky(new IOException())` makes the compiler infer `E = RuntimeException`, so no `throws` is needed, but at run time a real `IOException` flies out. Lombok’s `@SneakyThrows` generates exactly this.',
        'The catch: a caller cannot write `catch (IOException e)` around that call, because javac says it is never thrown. It must catch `Exception` and test the type. `Class.newInstance()` (deprecated since 9) had the same flaw, which is why `getDeclaredConstructor().newInstance()` wraps failures in `InvocationTargetException`. Know the trick for interviews; avoid it in code others must handle.'],
      c: ['warn', 'Sneaky throws break callers’ ability to catch the exception by type: use them only where nobody would catch it anyway.'], on: ['exc'], bad: ['thr'], o: { mem: { c: ['sneaky<RuntimeException>(new IOException("disk"))', 'javac: no throws needed (E inferred as RuntimeException)', 'runtime: java.io.IOException propagates'], hl: [2] } }, note: 'static <E extends Throwable> void sneaky(Throwable t) throws E { throw (E) t; }', m: ['1', 'hidden', '2'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: the five hierarchy questions and crisp answers',
      p: ['“Checked vs unchecked?” Checked: `Exception` subclasses outside `RuntimeException`; the compiler forces catch-or-declare. Unchecked: `RuntimeException`, `Error` and subclasses. “Is NPE checked?” No, it extends RuntimeException. “Can you catch an Error?” Yes, it is a Throwable, but you should only do so at a top-level boundary. “Exception vs Error?” Exception: the application can handle it; Error: the JVM or environment failed.',
        '“`ClassNotFoundException` vs `NoClassDefFoundError`?” The first is checked, thrown by `Class.forName` or a class loader when you ask for a class by name; the second is an Error when a class present at compile time is missing (or failed static initialisation) at run time. “Can an override throw more?” Not more checked exceptions; any unchecked ones. Each answer: the rule, then one example.'],
      c: ['tip', 'Always answer with the rule plus one concrete class from each side.'], on: ['thr', 'err', 'exc', 'rte'], note: 'Class.forName("x.Y") → ClassNotFoundException   ·   new Y() with Y.class missing → NoClassDefFoundError', m: ['5', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the hierarchy in one table',
      p: ['Everything thrown is a `Throwable`. `Error` is for the JVM’s problems, `Exception` for the application’s, and `RuntimeException` carves the unchecked bugs out of `Exception`. The compiler alone enforces catch-or-declare, the JVM unwinds frames through exception tables, and the stack trace is taken when the object is built.',
        'Next lesson: the exact control flow of `try`, `catch` and `finally`, including what happens when `finally` returns, multi-catch, and the precise rethrow rule.'],
      c: ['key', 'Position in the tree decides checked-ness; seriousness and package do not.'], on: ['thr', 'err', 'exc', 'rte'],
      table: { head: ['Branch', 'Checked?', 'Means', 'Examples'], rows: [['Error', 'No', 'JVM/environment failure', 'OutOfMemoryError, StackOverflowError, NoClassDefFoundError'], ['Exception (non-runtime)', 'Yes', 'Recoverable outside failure', 'IOException, SQLException, InterruptedException'], ['RuntimeException', 'No', 'Bug or contract violation', 'NPE, IllegalArgumentException, IndexOutOfBounds'], ['Your class', 'By superclass', 'Extends Exception → checked', 'extends RuntimeException → unchecked']] },
      note: 'unchecked ⇔ instanceof RuntimeException || instanceof Error', m: ['4', '1 rule', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Classify throwables by walking their superclass chain; catch a NumberFormatException.', src: `static String kind(Throwable t) {
    return (t instanceof RuntimeException || t instanceof Error) ? "unchecked" : "checked";
}
static String chain(Class<?> c) {
    StringBuilder sb = new StringBuilder(c.getSimpleName());
    while ((c = c.getSuperclass()) != Object.class) sb.append(" > ").append(c.getSimpleName());
    return sb.toString();
}

List<Throwable> samples = List.of(
    new java.io.FileNotFoundException("app.yml"),
    new NumberFormatException("bad"),
    new StackOverflowError(),
    new InterruptedException(),
    new IllegalStateException("closed"));
for (Throwable t : samples)
    System.out.printf("%-9s %s%n", kind(t), chain(t.getClass()));

try {
    int port = Integer.parseInt("80x");
    System.out.println("port " + port);
} catch (NumberFormatException e) {
    System.out.println("caught: " + e.getMessage());
    System.out.println("is IAE? " + (e instanceof IllegalArgumentException));
}`, out: `checked   FileNotFoundException > IOException > Exception > Throwable
unchecked NumberFormatException > IllegalArgumentException > RuntimeException > Exception > Throwable
unchecked StackOverflowError > VirtualMachineError > Error > Throwable
checked   InterruptedException > Exception > Throwable
unchecked IllegalStateException > RuntimeException > Exception > Throwable
caught: For input string: "80x"
is IAE? true` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Where a stack trace is captured, unwinding through frames, and a sneaky throw.', local: 'stack-trace method names and frames differ in the browser JVM', src: `static Exception make(String msg) { return new IllegalStateException(msg); }

static void level3() { throw new UnsupportedOperationException("deep"); }
static void level2() { try { level3(); } finally { System.out.println("finally in level2"); } }
static void level1() { level2(); System.out.println("never printed"); }

static <E extends Throwable> void sneaky(Throwable t) throws E { throw (E) t; }

Exception e = make("built in make()");
System.out.println("top frame: " + e.getStackTrace()[0].getMethodName());

try {
    level1();
} catch (UnsupportedOperationException ex) {
    StackTraceElement[] st = ex.getStackTrace();
    System.out.println("caught in main, trace: " + st[0].getMethodName() + " < " + st[1].getMethodName() + " < " + st[2].getMethodName());
}

try {
    Main.<RuntimeException>sneaky(new java.io.IOException("disk"));
} catch (Exception ex) {   // catch (IOException ex) here would not compile
    System.out.println("sneaky: " + ex.getClass().getName() + ": " + ex.getMessage());
}`, out: `top frame: make
finally in level2
caught in main, trace: level3 < level2 < level1
sneaky: java.io.IOException: disk` },
  ],
  quiz: [
    ['Which exception is checked?', ['NumberFormatException', 'InterruptedException', 'StackOverflowError'], 1, 'InterruptedException extends Exception but not RuntimeException.'],
    ['Who enforces catch-or-declare?', ['The JVM verifier', 'javac only', 'The class loader'], 1, 'The JVM ignores throws clauses; it is a compile-time rule.'],
    ['When is a stack trace captured?', ['At throw', 'When the exception is constructed', 'When it is caught'], 1, 'fillInStackTrace runs in the Throwable constructor.'],
  ],
  cheat: ['Throwable → Error (unchecked) | Exception (checked) → RuntimeException (unchecked).', 'Unchecked ⇔ RuntimeException or Error subclass; all else checked (JLS 11.1.1).', 'Checked: catch or declare; catching a checked type that cannot be thrown is a compile error.', 'Override may throw fewer/narrower checked exceptions, never broader.', 'throw → exception table search → pop frame → caller … → UncaughtExceptionHandler.', 'Stack trace captured at construction (fillInStackTrace); read the deepest Caused by first.', 'ClassNotFoundException (checked, by name) vs NoClassDefFoundError (Error, missing at run time).', 'Checked is compile-time only: sneaky throw, Lombok @SneakyThrows.'],
}),
'try-catch-finally': lesson({
  min: 22,
  learn: ['Trace control flow through `try`, `catch` and `finally` for normal completion, exceptions, `return`, `break` and `continue`', 'Order catch clauses correctly and use multi-catch (Java 7) with its restrictions', 'Explain when `finally` does not run, and how javac compiles it', 'Predict what a method returns when `try` returns a value and `finally` changes it or returns', 'Spot exceptions lost by `finally` and exceptions thrown from `catch`', 'Use precise rethrow (Java 7) to catch broadly and still declare narrow types'],
  met: ['Blocks', 'Exits', 'Lost'],
  boxes: [['try', 'try { }', 'play', 'the work'], ['catch', 'catch (T e)', 'filter', 'first match wins'], ['fin', 'finally { }', 'check', 'every exit path'], ['out', 'caller', 'route', 'value or exception']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PENDING COMPLETION (what leaves the try statement)', c: ['try: return 1   → pending = return 1', 'finally: runs, completes normally → pending kept', 'caller receives 1'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does `try { return 1; } finally { return 2; }` return?',
      p: ['It returns **2**. The `try` block computes the value 1 and starts to leave the method, but before it can, the `finally` block runs, and its own `return 2` replaces the pending return. Change `return 2` to `throw new RuntimeException()` and the method throws instead, silently discarding the 1. Put the `return 1` in a `catch` and the answer is the same.',
        'These puzzles show up in interviews because they test whether you know the real rule: a `try` statement records a **pending completion** (a value to return, an exception to throw, a `break` or `continue` target), runs `finally`, and then completes with that pending action **unless `finally` itself completes abruptly**. This lesson walks every path through the three blocks with that one rule.'],
      c: ['key', '`finally` runs on every way out of `try`; if it returns or throws, its action replaces whatever was pending.'], on: ['try', 'fin'], bad: ['fin'], note: 'static int f() { try { return 1; } finally { return 2; } }   // f() == 2', m: ['2', '1', '0'] },
    { tag: 'THEORY', n: 'Three blocks', h: 'Theory: catch clauses are tested in order, and the first assignable one wins',
      p: ['A `try` has one or more `catch` clauses, a `finally`, or both. When the body throws, the JVM tests the catch types top to bottom and runs the **first** one whose type is the exception’s class or a superclass. Only one catch runs; an exception thrown inside a catch is not handled by its sibling catches. If no catch matches, the exception keeps propagating after `finally` runs.',
        'Because the first match wins, a superclass placed before its subclass makes the later clause unreachable, and javac rejects it: `catch (Exception e) {…} catch (IOException e) {…}` fails with “exception IOException has already been caught”. Put specific types first, general ones last. A catch parameter is a local variable scoped to its block; you can reassign it unless it is a multi-catch parameter, which is implicitly final.'],
      c: ['key', 'Specific catch types first; a superclass above its subclass is a compile error, not a warning.'], on: ['try', 'catch'], f: [['try', 'catch', 'bad', 'throw']], o: { mem: { c: ['throw FileNotFoundException', 'catch (FileNotFoundException e)   ← tested first, matches', 'catch (IOException e)   ← skipped'], hl: [1] } }, note: 'catch (Exception e) { } catch (IOException e) { }   // error: has already been caught', m: ['3', '1', '0'] },
    { tag: 'CONCEPT', n: 'Multi-catch', h: 'Multi-catch: one handler for unrelated types',
      p: ['Java 7 added `catch (FileNotFoundException | TimeoutException e)`. The handler runs for either type, and the static type of `e` is the **least upper bound** of the alternatives, here `Exception`, so you can call only methods they share. The compiler emits one handler with two exception-table rows, so there is no code duplication in the class file.',
        'Two restrictions: the parameter is implicitly `final` (assigning to `e` is an error), and the alternatives may not be subclasses of each other: `catch (IOException | FileNotFoundException e)` is rejected because the second is already covered. Multi-catch is the right tool when the handling is truly identical; when one type needs different treatment, write separate clauses, specific first.'],
      c: ['tip', 'Use multi-catch instead of `catch (Exception e)` when two or three specific types share a handler.'], on: ['catch'], v: 'Java 7', o: { mem: { c: ['catch (FileNotFoundException | TimeoutException e)', 'static type of e: Exception (least upper bound)', 'e = other;   // error: multi-catch parameter is final'], hl: [1] } }, note: 'catch (IOException | FileNotFoundException e)   // error: alternatives related by subclassing', m: ['2', '1', '0'] },
    { tag: 'THEORY', n: 'Always runs', h: 'Theory: `finally` runs on normal exit, exception, `return`, `break` and `continue`',
      p: ['Whatever way control leaves the `try` (or a `catch`), the `finally` block runs first: falling off the end, throwing, `return`, or `break` and `continue` out of a loop that encloses the try. That is what makes it the right place for cleanup such as `lock.unlock()`, closing a stream, or resetting a flag. Code after the whole statement runs only if it completed normally.',
        '“Always” has limits. `finally` does **not** run if the JVM stops first: `System.exit()` or `Runtime.halt()` in the try, a JVM crash or `kill -9`, the try never finishing (an infinite loop or a deadlock), or a daemon thread still inside try when the last non-daemon thread ends. `Thread.stop` (removed as a throwing operation in Java 20) used to cause half-run finally blocks.'],
      c: ['warn', '`System.exit(0)` inside try ends the JVM immediately: the finally block never runs (shutdown hooks do).'], on: ['fin'], f: [['try', 'fin', 'good', 'return'], ['catch', 'fin', 'good', 'end']], o: { mem: { c: ['normal end → finally → next statement', 'throw / return / break / continue → finally → then that action', 'System.exit, halt, crash, endless try → finally skipped'], hl: [2] } }, note: 'try { System.exit(0); } finally { System.out.println("never"); }', m: ['3', '5', '0'] },
    { tag: 'THEORY', n: 'How javac does it', h: 'Theory: javac copies `finally` onto every exit path and adds a catch-all handler',
      p: ['There is no “finally” instruction in the JVM. javac **inlines a copy** of the finally block before every normal exit of the try and of each catch (before each `return`, `break`, falling off the end), and adds an exception-table row of type `any` covering the try and catches. That handler stores the exception in a local, runs another copy of finally, and rethrows it with `athrow`.',
        'Older compilers used the `jsr` and `ret` subroutine instructions instead; class files from Java 7 (version 51) onward may not use them, because they made bytecode verification hard. Two consequences of inlining: a big finally block is duplicated several times in the bytecode, and a `return` inside the try first stores its value in a hidden local, then runs the inlined finally, then returns that stored value.'],
      c: ['key', 'The try’s return value is saved in a hidden local before finally runs: that is the whole secret of the return puzzles.'], on: ['try', 'fin'], o: { mem: { c: ['iload x → istore tmp   // return value saved', '<copy of finally>', 'iload tmp → ireturn   ·   any-handler: astore t, <finally>, aload t, athrow'], hl: [0] } }, note: 'javap -c: Exception table … type any   // the compiled finally', m: ['3', '3 copies', '0'] },
    { tag: 'PROBLEM', n: 'Return in finally', h: 'Problem: `return` in `finally` overrides results and swallows exceptions',
      p: ['If `finally` executes `return`, the pending completion is discarded. A pending return value is replaced, which is merely confusing. A pending **exception** is thrown away entirely, which is a real bug: `try { throw new IllegalStateException("db down"); } finally { return "ok"; }` returns `"ok"` and nothing is logged. The same happens with `break` or `continue` in finally inside a loop.',
        'javac accepts it and warns only with `-Xlint:finally` (“finally clause cannot complete normally”); IDEs and Sonar flag it too. The rule is simple: **never transfer control out of finally**. Keep it to cleanup that cannot fail, or wrap risky cleanup in its own try/catch so that it cannot replace the primary exception. Java 7’s try-with-resources (next lesson) does exactly this for you.'],
      c: ['warn', 'No `return`, `break`, `continue` or `throw` in finally: each one can erase the real exception.'], bad: ['fin'], on: ['try'], f: [['try', 'fin', 'bad', 'exception pending'], ['fin', 'out', 'good', 'return "ok"']], o: { mem: { c: ['try: throw ISE("db down") → pending = throw', 'finally: return "ok" → pending discarded', 'caller sees "ok"; the ISE is gone'], hl: [1] } }, note: 'javac -Xlint:finally → warning: [finally] finally clause cannot complete normally', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Value saved', h: 'The value is saved, the object is not: primitives vs references in the return puzzle',
      p: ['`int x = 1; try { return x; } finally { x = 99; }` returns **1**: the value of `x` was copied into the hidden local before finally ran, and changing `x` afterwards does not touch the copy. The same holds for a `String`, which is immutable: reassigning the variable in finally does not change the returned reference.',
        'With a mutable object it is different: `StringBuilder sb = …; try { return sb; } finally { sb.append("b"); }` saves the **reference**, then finally mutates the object it points to, so the caller sees `"ab"`. This is pass-by-value of references again (M02). Interviewers chain the two cases to check you understand that the saved thing is a value, and a reference is a value too.'],
      c: ['key', 'Reassigning in finally never changes the result; mutating the returned object does.'], on: ['fin', 'out'], o: { mem: { c: ['return x → tmp = 1;  finally: x = 99  → caller gets 1', 'return sb → tmp = ref#1;  finally: sb.append("b") → caller sees "ab"'], hl: [1] } }, note: 'try { return x; } finally { x = 99; }   // returns the old x', m: ['2', '1', '0'] },
    { tag: 'PROBLEM', n: 'Lost exceptions', h: 'Problem: an exception thrown in `finally` replaces the one from `try`',
      p: ['The classic pre-Java-7 cleanup is `InputStream in = open(); try { read(in); } finally { in.close(); }`. If `read` throws “corrupt data” and then `close()` throws “stream already broken”, the second exception propagates and the first, the one that explains the problem, is **lost**. Logs show a close failure; the real cause never appears.',
        'The same happens when a `catch` block throws: finally runs, and if finally also throws, the catch’s exception is lost too. The pre-7 fix was a nested `try { in.close(); } catch (IOException ignored) {}` inside finally, which loses the close failure instead. Java 7 solved it properly with **suppressed exceptions**: the primary exception keeps the close failure attached via `addSuppressed`. That is the next lesson.'],
      c: ['warn', 'Risky cleanup in finally can mask the primary failure; prefer try-with-resources, which records it as suppressed.'], bad: ['fin', 'try'], f: [['try', 'fin', 'bad', 'IOException A'], ['fin', 'out', 'bad', 'IOException B']], o: { mem: { c: ['try: read → throws A ("corrupt data")', 'finally: close → throws B ("already broken")', 'caller sees B; A is lost'], hl: [2] } }, note: 'try { read(in); } finally { in.close(); }   // close failure hides the read failure', m: ['2', '1', '1'] },
    { tag: 'CONCEPT', n: 'Precise rethrow', h: 'Precise rethrow: catch `Exception`, declare only what can really be thrown',
      p: ['Before Java 7, `catch (Exception e) { log(e); throw e; }` forced the method to declare `throws Exception`, because the static type of `e` is `Exception`. Since Java 7 the compiler performs **more precise rethrow analysis**: if the catch parameter is effectively final and you rethrow it, javac knows it can only be one of the checked types the try body can throw, plus unchecked ones.',
        'So a method whose try calls something declaring `throws FileNotFoundException, TimeoutException` may catch `Exception`, log, rethrow, and declare just those two. The trick fails the moment you assign to `e`, because then it could be anything. Use it for cross-cutting handling such as logging or metrics where the handler is identical for every type and you still want callers to see the exact checked types.'],
      c: ['tip', 'Precise rethrow works only while the catch parameter is effectively final: never reassign `e`.'], on: ['catch', 'out'], v: 'Java 7', o: { mem: { c: ['try body throws: FileNotFoundException, TimeoutException', 'catch (Exception e) { log(e); throw e; }', 'method may declare: throws FileNotFoundException, TimeoutException'], hl: [2] } }, note: 'void wrapper() throws FileNotFoundException, TimeoutException { try { call(); } catch (Exception e) { throw e; } }', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'Throw in catch', h: 'An exception thrown from `catch` still runs `finally`, then propagates',
      p: ['A handler that translates exceptions, `catch (SQLException e) { throw new DataException("load failed", e); }`, leaves the catch abruptly. The new exception becomes the pending completion, finally runs, and then the new exception propagates to the caller. Sibling catch clauses of the same try never see it; only an **enclosing** try can catch it.',
        'Always pass the original as the **cause** (`new DataException(msg, e)`); otherwise the original stack trace is gone and the log shows only where the translation happened. In nested tries, each level’s finally runs as the exception passes through it, innermost first. Tracing nested try statements on paper is a good way to master this: write down the pending completion at each step.'],
      c: ['key', 'Translate exceptions with the original as cause, and remember sibling catches never handle a throw from a catch.'], on: ['catch', 'fin', 'out'], f: [['catch', 'fin', 'good', 'pending: DataException'], ['fin', 'out', 'bad', 'propagates']], o: { mem: { c: ['try: SQLException', 'catch: throw new DataException(msg, e)   // cause kept', 'finally runs → caller gets DataException(cause = SQLException)'], hl: [1] } }, note: 'catch (SQLException e) { throw new DataException("load failed", e); }', m: ['3', '1', '0'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Trade-off: try is free, throwing is not',
      p: ['A try block costs nothing at run time when no exception is thrown: the handler lives in the exception table and no instruction runs on entry. Throwing is the expensive part, mostly because the constructor captures the **stack trace** by walking every frame; deep stacks in frameworks make that tens of microseconds. Unwinding and deoptimising JIT-compiled frames add more.',
        'So exceptions are for exceptional paths, not loop control or validation of every input in a hot path (`try { Integer.parseInt(s) } catch` in a tight loop over mostly bad data is slow). When a control-flow exception is truly needed, reuse a preallocated instance or construct it with `writableStackTrace = false`. HotSpot also has `-XX:+OmitStackTraceInFastThrow`, which can make hot NPEs appear with no trace at all in production logs.'],
      c: ['tip', 'If a production NPE has no stack trace, OmitStackTraceInFastThrow fired: search the log for the first occurrence.'], on: ['try'], bad: ['catch'], o: { mem: { c: ['enter try: 0 instructions', 'new Exception(): walks N frames (fillInStackTrace)', 'unwind + deoptimise compiled frames'], hl: [1] } }, note: 'new MyFlowException(msg, null, false, false)   // no suppression, no stack trace', m: ['0', '—', 'N frames'] },
    { tag: 'CASE', n: 'Lock & flags', h: 'Case: the canonical try/finally for locks and state flags',
      p: ['`lock.lock(); try { update(); } finally { lock.unlock(); }` is the textbook use of finally. `lock()` goes **before** `try`: if it threw inside try, finally would call `unlock()` on a lock this thread never acquired, raising `IllegalMonitorStateException` and hiding the real failure. The same shape restores state: `busy = true; try { … } finally { busy = false; }`.',
        '`Lock` is not `AutoCloseable`, so try-with-resources does not apply directly; this try/finally is the standard. The other place finally still appears in modern code is timing and tracing: `long t0 = System.nanoTime(); try { … } finally { metrics.record(System.nanoTime() - t0); }`, which records the duration whether the call succeeded or failed.'],
      c: ['tip', 'Acquire before try, release in finally: the acquire must not be inside the block it protects.'], on: ['try', 'fin'], o: { mem: { c: ['lock.lock();   // outside try', 'try { update(); }', 'finally { lock.unlock(); }   // runs on success and failure'], hl: [0] } }, note: 'lock.lock(); try { update(); } finally { lock.unlock(); }', m: ['3', '2', '0'] },
    { tag: 'INTERVIEW', n: 'Puzzlers', h: 'Interview: four classic finally puzzlers',
      p: ['1) `try { return 1; } finally { return 2; }` → 2. 2) `int x = 1; try { return x; } finally { x++; }` → 1. 3) `try { System.exit(0); } finally { print("f"); }` → nothing printed. 4) `try { throw new A(); } catch (A e) { throw new B(); } finally { print("f"); }` → prints f, then B propagates and A is lost unless passed as cause.',
        'Also expect “Can a try have no catch?” (yes, with finally, or as try-with-resources), “Can finally be skipped?” (exit, halt, crash, never-ending try, daemon thread at shutdown) and “Why not catch Exception everywhere?” (hides bugs). Answer each with the pending-completion rule rather than memorised results: it generalises to any variant the interviewer invents.'],
      c: ['tip', 'Explain with “pending completion, then finally, then the pending action unless finally completes abruptly”.'], on: ['try', 'catch', 'fin'], note: 'try { throw new A(); } catch (A e) { throw new B(e); } finally { print("f"); }', m: ['4', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: try, catch, finally in one table',
      p: ['Catch clauses are tested in order and only the first match runs. Multi-catch shares a handler between unrelated types. Finally runs on every exit except a dying JVM, and javac implements it by copying it onto each path. A return value is saved before finally runs; any abrupt exit from finally replaces the pending one.',
        'Next: try-with-resources, which handles the close-order and lost-exception problems automatically.'],
      c: ['key', 'Pending completion → finally → pending action, unless finally completes abruptly.'], on: ['try', 'catch', 'fin', 'out'],
      table: { head: ['Situation', 'Result'], rows: [['try returns 1, finally returns 2', '2'], ['try returns x, finally changes x', 'old value of x'], ['try returns sb, finally mutates sb', 'caller sees the mutation'], ['try throws, finally returns', 'exception discarded'], ['try throws A, finally throws B', 'B propagates, A lost'], ['System.exit in try', 'finally never runs']] },
      note: 'catch order: specific → general   ·   multi-catch param is final', m: ['3', '5', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Every path through try/catch/finally, and the return-value puzzles.', src: `static String flow(int mode) {
    StringBuilder log = new StringBuilder();
    try {
        log.append("try ");
        if (mode == 1) throw new IllegalArgumentException("bad");
        if (mode == 2) return log.append("return ").toString();
    } catch (IllegalArgumentException e) {
        log.append("catch ");
    } finally {
        log.append("finally");
    }
    return log.toString();
}
static int overridden() { try { return 1; } finally { return 2; } }
static int saved() { int x = 1; try { return x; } finally { x = 99; } }
static StringBuilder mutated() { StringBuilder sb = new StringBuilder("a"); try { return sb; } finally { sb.append("b"); } }
static String swallowed() { try { throw new IllegalStateException("db down"); } finally { return "ok"; } }
static void masked() {
    try { throw new IllegalStateException("primary"); }
    finally { throw new UnsupportedOperationException("from finally"); }
}

System.out.println("normal:    " + flow(0));
System.out.println("exception: " + flow(1));
System.out.println("return:    " + flow(2));
System.out.println("overridden " + overridden() + ", saved " + saved() + ", mutated " + mutated());
System.out.println("swallowed: " + swallowed());
try { masked(); } catch (RuntimeException e) { System.out.println("caller sees: " + e.getMessage()); }
for (int i = 0; i < 3; i++) {
    try {
        if (i == 1) continue;
        System.out.println("body " + i);
    } finally {
        System.out.println("finally " + i);
    }
}`, out: `normal:    try finally
exception: try catch finally
return:    try return
overridden 2, saved 1, mutated ab
swallowed: ok
caller sees: from finally
body 0
finally 0
finally 1
body 2
finally 2` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Multi-catch, precise rethrow, and catch-clause order.', src: `import java.io.FileNotFoundException;
import java.util.concurrent.TimeoutException;

public class Main {
    static void call(int i) throws FileNotFoundException, TimeoutException {
        if (i == 0) throw new FileNotFoundException("cfg.yml");
        if (i == 1) throw new TimeoutException("db 2s");
        System.out.println("call " + i + " ok");
    }

    // Precise rethrow (Java 7): catch Exception, declare only the two checked types.
    static void wrapper(int i) throws FileNotFoundException, TimeoutException {
        try {
            call(i);
        } catch (Exception e) {
            System.out.println("log: " + e.getClass().getSimpleName());
            throw e;
        }
    }

    public static void main(String[] args) {
        for (int i = 0; i < 3; i++) {
            try {
                wrapper(i);
            } catch (FileNotFoundException | TimeoutException e) {   // multi-catch
                System.out.println("handled: " + e.getMessage());
            }
        }
        try {
            Object o = null;
            o.hashCode();
        } catch (IllegalArgumentException e) {
            System.out.println("IAE handler");
        } catch (RuntimeException e) {
            System.out.println("RuntimeException handler: " + e.getClass().getSimpleName());
        } finally {
            System.out.println("finally");
        }
    }
}`, out: `log: FileNotFoundException
handled: cfg.yml
log: TimeoutException
handled: db 2s
call 2 ok
RuntimeException handler: NullPointerException
finally` },
  ],
  quiz: [
    ['What does `try { return 1; } finally { return 2; }` return?', ['1', '2', 'Compile error'], 1, 'An abrupt completion of finally replaces the pending return.'],
    ['`int x = 1; try { return x; } finally { x = 5; }` returns?', ['1', '5', '6'], 0, 'The return value is saved before finally runs.'],
    ['Which stops finally from running?', ['return in try', 'An exception in catch', 'System.exit(0) in try'], 2, 'exit halts the JVM before finally can run.'],
  ],
  cheat: ['Catch clauses: first assignable type wins; superclass before subclass = compile error.', 'Multi-catch (7): A | B, unrelated types, parameter implicitly final, type = LUB.', 'finally runs on normal, throw, return, break, continue; not on exit/halt/crash/endless try.', 'javac inlines finally on each exit + an `any` handler that rethrows.', 'Return value saved before finally: reassigning has no effect, mutating does.', 'return/throw/break in finally replaces the pending action: swallows exceptions.', 'Throw from catch: finally runs, then it propagates; pass the original as cause.', 'Precise rethrow (7): catch (Exception e) { throw e; } declares only the real checked types.'],
}),
'try-with-resources': lesson({
  min: 22,
  learn: ['Write try-with-resources (Java 7) for one or several resources, and the Java 9 form with an existing variable', 'Explain `AutoCloseable` vs `Closeable` and the idempotence contract', 'Predict close order (reverse of declaration) and when close runs relative to catch and finally', 'Read suppressed exceptions and explain how `addSuppressed` stops close failures hiding the real one', 'Describe the desugared code javac generates, including null resources and failing constructors', 'Apply it to JDBC, streams from `Files.lines`, executors (Java 19) and your own resource types'],
  met: ['Resources', 'Closed', 'Suppressed'],
  boxes: [['res', 'try (A a; B b)', 'key', 'declared resources'], ['body', 'body', 'play', 'may throw'], ['close', 'close()', 'x', 'reverse order'], ['sup', 'suppressed', 'layers', 'attached, not lost']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CLOSE ORDER', c: ['open A → open B → body', 'close B → close A   // reverse', 'then catch → then finally'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you close two resources correctly, even when everything fails?',
      p: ['Copying a file needs an input stream and an output stream. Before Java 7 the correct code was a nest of `try`/`finally` blocks with null checks, and even then a failure in `close()` could hide the real error (previous lesson). Most real code got it wrong: one `finally` closing both streams, where the first `close()` throwing skipped the second and leaked a file handle.',
        'Java 7 made the correct version one line: `try (var in = open(src); var out = create(dst)) { in.transferTo(out); }`. Both are closed, in the right order, exactly once, and no exception is lost. This lesson shows the exact semantics, what javac generates, the corner cases (null resources, failing constructors, wrapped streams) and where you meet it every day.'],
      c: ['key', 'Any object that holds an OS or pool resource and implements AutoCloseable belongs in a try-with-resources header.'], on: ['res', 'body'], note: 'try (var in = Files.newInputStream(src); var out = Files.newOutputStream(dst)) { in.transferTo(out); }', m: ['2', '2', '0'] },
    { tag: 'THEORY', n: 'Two interfaces', h: 'Theory: `AutoCloseable` (Java 7) and `Closeable` (Java 5)',
      p: ['`java.lang.AutoCloseable` has one method, `void close() throws Exception`, and any type implementing it can appear in a try-with-resources header. `java.io.Closeable` is older: `void close() throws IOException`. In Java 7 it was retrofitted to **extend** AutoCloseable, so every stream, reader, writer and channel works in the new syntax without change.',
        'The contracts differ. `Closeable.close()` must be **idempotent**: calling it twice has no further effect. `AutoCloseable.close()` is only encouraged to be. AutoCloseable also advises implementers to declare narrower exceptions (or none) and not to throw `InterruptedException`, because the try-with-resources machinery will call it on every path and its exception may be suppressed. Implement Closeable for I/O types, AutoCloseable for everything else.'],
      c: ['tip', 'Override `close()` with no throws clause when it cannot fail: users then need no catch at all.'], on: ['res'], v: 'Java 7', o: { mem: { c: ['interface AutoCloseable { void close() throws Exception; }   // Java 7', 'interface Closeable extends AutoCloseable { void close() throws IOException; }', 'Closeable.close must be idempotent'], hl: [1] } }, note: 'class Conn implements AutoCloseable { @Override public void close() { … } }   // no throws', m: ['2', '—', '0'] },
    { tag: 'CONCEPT', n: 'Syntax', h: 'The header declares resources; they are final and scoped to the try',
      p: ['Resources are declared in parentheses, separated by semicolons: `try (Reader r = …; Writer w = …)`. Each is implicitly `final`, and its scope is the try block only: the catch and finally clauses cannot see `r`, because by then it is already closed. `var` works in the header since Java 10. A trailing semicolon after the last resource is allowed.',
        'A try-with-resources may have **no catch and no finally**: `try (var s = lines(p)) { return s.count(); }` is complete. If the resource type’s `close()` declares a checked exception (`IOException`, or `Exception` for plain AutoCloseable), that exception counts as thrown by the try statement, so you must catch it or declare it, even if the body throws nothing.'],
      c: ['warn', 'A plain `AutoCloseable` variable forces you to handle `Exception`, because its close() declares it; use the concrete type.'], on: ['res', 'body'], o: { mem: { c: ['try (BufferedReader r = …; var w = …;) { … }', 'r, w: implicitly final, visible only in the try block', 'close() throws IOException → try statement throws IOException'], hl: [1] } }, note: 'try (AutoCloseable c = open()) { }   // error: unreported exception Exception from implicit close()', m: ['2', '2', '0'] },
    { tag: 'THEORY', n: 'Close order', h: 'Theory: resources close in reverse order, before any catch or finally runs',
      p: ['Resources are initialised left to right and closed **right to left**: the last one opened is closed first, so a `PreparedStatement` closes before its `Connection`, and a writer wrapping a stream closes before the stream. This mirrors how nested `try` blocks would behave, and it means a resource may depend on any resource declared before it.',
        'Closing happens **as the try block ends**, whether it finished normally or threw, and before control reaches any `catch` or `finally` clause of the same statement. So inside your catch the resources are already closed: you cannot use them to log or roll back. If you need the connection in the error handler (for `rollback()`), use an inner try/catch inside the resource block.'],
      c: ['key', 'Close order is reverse declaration order, and catch/finally always see closed resources.'], on: ['close'], f: [['body', 'close', 'good', 'block ends'], ['close', 'sup', 'good', 'if close throws']], o: { mem: { c: ['open Connection → open Statement → body', 'close Statement → close Connection', 'catch (SQLException e) → resources already closed'], hl: [1] } }, note: 'try (Connection c = ds.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) { … }', m: ['2', '2', '0'] },
    { tag: 'THEORY', n: 'Desugaring', h: 'Theory: what javac generates for one resource (JLS 14.20.3)',
      p: ['`try (R r = init()) { body }` becomes roughly: `final R r = init(); Throwable primary = null; try { body } catch (Throwable t) { primary = t; throw t; } finally { if (r != null) { if (primary != null) { try { r.close(); } catch (Throwable s) { primary.addSuppressed(s); } } else { r.close(); } } }`. Several resources nest one such block per resource.',
        'Read the important lines. If the body failed, a failing `close()` is **added as suppressed** to the body’s exception, which keeps propagating. If the body succeeded, a failing `close()` simply propagates. A **null** resource is skipped, not an NPE. An extended form with your own catch/finally wraps this whole block, which is why your catch sees closed resources.'],
      c: ['key', 'Body failed + close failed → body exception propagates, close exception is in getSuppressed().'], on: ['body', 'close', 'sup'], f: [['body', 'sup', 'bad', 'primary'], ['close', 'sup', 'bad', 'addSuppressed']], o: { mem: { c: ['primary = exception from body (or null)', 'close() throws s → primary.addSuppressed(s)', 'throw primary   // nothing lost'], hl: [1] } }, note: 'catch (Throwable s) { primary.addSuppressed(s); }   // generated code', m: ['1', '1', '1'] },
    { tag: 'PROBLEM', n: 'Masking fixed', h: 'Problem solved: the close failure no longer hides the real one',
      p: ['Take a resource whose `close()` throws `IllegalStateException("close failed")` and a body that throws `IllegalStateException("body failed")`. With a hand-written `finally { r.close(); }` the caller would see only “close failed”. With try-with-resources the caller sees “body failed”, and `e.getSuppressed()` returns an array holding “close failed”. A printed stack trace shows it under a `Suppressed:` heading.',
        'With two resources that both fail to close, both failures are suppressed onto the body exception, in close order. If the body succeeds, the first `close()` failure becomes the primary exception and the second resource’s close failure is suppressed onto it. Your own code can use the same mechanism: `Throwable.addSuppressed` is public, and any Throwable created with `enableSuppression = true` (the default) records them.'],
      c: ['tip', 'When debugging a resource leak or a flaky close, print `e.getSuppressed()`: the clue is often there.'], on: ['sup'], bad: ['close'], o: { mem: { c: ['primary: ISE("body failed")', 'suppressed[0]: ISE("close B failed")', 'suppressed[1]: ISE("close A failed")'], hl: [0] } }, note: 'for (Throwable s : e.getSuppressed()) System.out.println("suppressed: " + s.getMessage());', m: ['2', '2', '2'] },
    { tag: 'CONCEPT', n: 'Java 9 form', h: 'Java 9: put an existing effectively-final variable in the header',
      p: ['Java 7 required a declaration in the header, so a resource received from a caller had to be redeclared: `try (InputStream in2 = in)`. Java 9 lets you write `try (in)` or `try (in; out)` as long as each variable is **final or effectively final**, and fields work too as `this.conn`. The resource is closed at the end exactly as before.',
        'This is handy when a resource is created in a constructor or passed in, but think about ownership: closing a stream you did not open is usually wrong, because the caller may still need it. A method that receives a resource should normally not close it; a method that opens one should. The Java 9 form is for when ownership was transferred to you, such as a factory method you just called.'],
      c: ['warn', 'Close what you open; closing a resource you were only lent breaks the caller.'], on: ['res'], v: 'Java 9', o: { mem: { c: ['Connection c = pool.borrow();', 'try (c) { … }   // Java 9: effectively final variable', 'c = other;   // would make it illegal in the header'], hl: [1] } }, note: 'final var out = Files.newBufferedWriter(p);  try (out) { out.write("x"); }', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Failing init', h: 'If a later resource’s initialiser throws, earlier ones are still closed',
      p: ['`try (A a = new A(); B b = new B())`: if `new B()` throws, `a` is closed (it was fully initialised) and `b` is not, because it never existed. The exception from `B`’s constructor propagates with `a`’s close failure, if any, suppressed onto it. This is the nested-block structure at work: each resource gets its own try around everything after it.',
        'The trap is **wrapping in one expression**: `try (var r = new BufferedReader(new FileReader(f)))` has only one resource. If the `BufferedReader` constructor threw (rare, but `InputStreamReader` with a bad charset or an `ObjectInputStream` reading a bad header does), the inner `FileReader` is never closed. Declare each layer separately when the outer constructor can fail: `try (var fr = new FileReader(f); var r = new BufferedReader(fr))`.'],
      c: ['tip', 'Wrapping constructors that read (ObjectInputStream, GZIPInputStream) can throw: give the inner stream its own declaration.'], on: ['res'], bad: ['close'], o: { mem: { c: ['A a = new A()   ✓ opened', 'B b = new B()   ✗ throws', 'close a → exception from new B() propagates'], hl: [1] } }, note: 'try (var in = Files.newInputStream(p); var gz = new GZIPInputStream(in)) { … }   // gz ctor reads the header', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'Null is fine', h: 'A null resource is skipped, not an error',
      p: ['If a resource initialiser evaluates to `null`, try-with-resources does not call `close()` on it, so there is no `NullPointerException` at the end of the block. This allows code such as `try (var lock = maybeLock ? acquire() : null) { … }`. Of course, using the null variable inside the body still throws an NPE in the usual way.',
        'This differs from a hand-written `finally { r.close(); }`, which needs an explicit null check. It also hides bugs if a factory method unexpectedly returns null: the block runs, nothing is closed, and the first use fails far from the cause. Prefer factories that throw rather than return null, and use the null-resource trick only deliberately, for an optional resource.'],
      c: ['key', 'The generated code checks `if (r != null)` before calling close().'], on: ['close'], o: { mem: { c: ['try (Res r = null) { print("body"); }', 'body runs', 'close skipped: no NPE'], hl: [2] } }, note: 'try (Res r = optional ? open() : null) { … }   // close() only if r != null', m: ['1', '0', '0'] },
    { tag: 'CASE', n: 'Everyday uses', h: 'Case: JDBC, `Files.lines`, executors and locks',
      p: ['JDBC is the classic: `try (Connection c = ds.getConnection(); PreparedStatement ps = c.prepareStatement(sql); ResultSet rs = ps.executeQuery())` returns the connection to the pool even when mapping a row throws. `Files.lines(p)` and `Files.list(dir)` return **streams that hold an open file handle**: `Stream` implements AutoCloseable, and forgetting the try leaks descriptors until GC, eventually “Too many open files”.',
        'Java 19 made `ExecutorService` AutoCloseable: `close()` calls `shutdown()` and waits for submitted tasks, which pairs well with virtual threads: `try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { … }`. `Lock` is not AutoCloseable, so keep try/finally there. `Scanner`, `ZipFile`, `HttpClient` (Java 21), sockets and channels all are; check the Javadoc for “All Implemented Interfaces”.'],
      c: ['warn', '`Files.lines`, `Files.list`, `Files.walk` streams must be closed; collection streams need not be.'], on: ['res', 'close'], v: 'Java 19', o: { mem: { c: ['try (var lines = Files.lines(p)) { return lines.count(); }', 'try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { … }   // close waits', 'Lock: not AutoCloseable → try/finally'], hl: [0] } }, hub: [['sql', 'jdbc']], note: 'try (Connection c = ds.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) { … }', m: ['3', '3', '0'] },
    { tag: 'CONCEPT', n: 'Your own', h: 'Writing your own AutoCloseable: scopes, timers and guards',
      p: ['Anything with a “begin” and an “end” fits: a timer that records a metric on close, a temporary directory deleted on close, a guard that resets a thread-local, a transaction that rolls back unless `commit()` was called. Implement `AutoCloseable`, declare `close()` with **no checked exceptions** if it cannot fail, and make it idempotent with a `closed` flag.',
        'A neat trick for a single cleanup lambda: `AutoCloseable` is a functional interface, so `try (AutoCloseable undo = () -> config.restore()) { … }` works, but its `close()` declares `Exception`. Define your own `interface Scope extends AutoCloseable { void close(); }` and the try needs no catch. Spring’s `TransactionTemplate` and OpenTelemetry’s `Scope` follow exactly this pattern.'],
      c: ['tip', '`interface Scope extends AutoCloseable { void close(); }` gives a lambda-friendly, exception-free resource.'], on: ['res', 'close'], o: { mem: { c: ['interface Scope extends AutoCloseable { void close(); }', 'try (Scope s = () -> log("restore")) { … }', 'close(): no checked exception → no catch needed'], hl: [0] } }, note: 'try (Scope s = () -> System.out.println("undo")) { System.out.println("work"); }', m: ['1', '1', '0'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'Trade-off: when try-with-resources is not enough',
      p: ['It closes on scope exit, so it fits resources whose lifetime matches a block. A resource that lives longer, such as a connection pool or a long-lived client, belongs to an owner object that is itself closed (a Spring bean’s `@PreDestroy`, or a `close()` that closes its parts). Do not use finalizers: they are deprecated for removal (JEP 421), and `Cleaner` (Java 9) is only a safety net.',
        'It also cannot express “close only on failure”. A builder that returns an open resource to its caller must close it if setup fails halfway but not on success; write that with a catch that closes and rethrows, or a `committed` flag checked in `close()`. Finally, `close()` should be quick and should not block indefinitely, because it runs on every path, including during exception propagation.'],
      c: ['warn', 'Never rely on finalize() or the GC to close resources; Cleaner is a backstop, not a strategy.'], on: ['res'], dim: ['sup'], v: 'Java 9', o: { mem: { c: ['block-scoped → try-with-resources', 'object-scoped → owner.close() / @PreDestroy', 'safety net → java.lang.ref.Cleaner (finalize deprecated, JEP 421)'], hl: [0] } }, note: 'catch (Exception e) { conn.close(); throw e; }   // close only on failure', m: ['3', '—', '0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: the questions and the one-line answers',
      p: ['“What is try-with-resources?” A Java 7 statement that closes `AutoCloseable` resources automatically, in reverse order, with close failures added as suppressed exceptions. “What are suppressed exceptions?” Exceptions from `close()` attached to the primary exception via `addSuppressed`, readable with `getSuppressed()`. “Difference between Closeable and AutoCloseable?” Closeable is the I/O one (IOException, idempotent) and extends AutoCloseable.',
        '“Can you use a resource in catch?” No: it is out of scope and already closed. “What changed in Java 9?” Effectively final variables may be used in the header. “What if the resource is null?” close() is skipped. “Is finally still needed?” Only for non-AutoCloseable cleanup such as locks, or for actions unrelated to resources.'],
      c: ['tip', 'Mention order, suppression and the null check: those three show you know the generated code.'], on: ['res', 'close', 'sup'], note: 'e.getSuppressed()   ·   Throwable.addSuppressed(t)   ·   try (existingVar) { }', m: ['6', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: try-with-resources rules',
      p: ['Declare every block-scoped resource in the header. They open left to right, close right to left, before your catch and finally run. A failing close is suppressed onto the body’s exception rather than replacing it, null resources are skipped, and earlier resources are closed if a later initialiser fails.',
        'Next: designing your own exception classes, checked or unchecked, with causes and context.'],
      c: ['key', 'Open in the header, close in reverse, suppress close failures: nothing leaks and nothing is lost.'], on: ['res', 'body', 'close', 'sup'],
      table: { head: ['Rule', 'Detail'], rows: [['Interface', 'AutoCloseable (7); Closeable extends it'], ['Order', 'close in reverse declaration order'], ['Timing', 'before catch and finally of the same try'], ['Body + close fail', 'body exception wins; close one suppressed'], ['Null resource', 'close skipped'], ['Java 9', 'try (effectivelyFinalVar)'], ['Java 19', 'ExecutorService is AutoCloseable']] },
      note: 'try (A a = …; B b = …) { }  →  close b, close a, then catch/finally', m: ['2', '2', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Close order, suppressed exceptions, failing initialiser and a null resource.', src: `class Res implements AutoCloseable {
    private final String name;
    private final boolean failOnClose;

    Res(String name, boolean failOnClose) {
        if (name.equals("BAD")) throw new IllegalArgumentException("cannot open BAD");
        this.name = name;
        this.failOnClose = failOnClose;
        System.out.println("open " + name);
    }

    @Override
    public void close() {
        System.out.println("close " + name);
        if (failOnClose) throw new IllegalStateException("close " + name + " failed");
    }
}

public class Main {
    public static void main(String[] args) {
        try (Res a = new Res("A", false); Res b = new Res("B", false)) {
            System.out.println("body");
        } finally {
            System.out.println("finally (both already closed)");
        }

        System.out.println("--- body and both closes fail");
        try (Res a = new Res("A", true); Res b = new Res("B", true)) {
            throw new IllegalStateException("body failed");
        } catch (IllegalStateException e) {
            System.out.println("caught: " + e.getMessage());
            for (Throwable s : e.getSuppressed()) System.out.println("  suppressed: " + s.getMessage());
        }

        System.out.println("--- second initialiser throws");
        try (Res a = new Res("A", false); Res b = new Res("BAD", false)) {
            System.out.println("not reached");
        } catch (IllegalArgumentException e) {
            System.out.println("caught: " + e.getMessage());
        }

        System.out.println("--- null resource");
        try (Res none = null) {
            System.out.println("body with null resource");
        }
    }
}`, out: `open A
open B
body
close B
close A
finally (both already closed)
--- body and both closes fail
open A
open B
close B
close A
caught: body failed
  suppressed: close B failed
  suppressed: close A failed
--- second initialiser throws
open A
close A
caught: cannot open BAD
--- null resource
body with null resource` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Java 9 effectively-final resource, an exception-free Scope lambda, and a clean body with a failing close.', src: `interface Scope extends AutoCloseable {
    @Override void close();   // no checked exception: no catch needed
}

class Tx implements AutoCloseable {
    private boolean committed, closed;
    void commit() { committed = true; System.out.println("commit"); }
    @Override public void close() {
        if (closed) return;                       // idempotent
        closed = true;
        System.out.println(committed ? "close (committed)" : "rollback");
    }
}

public class Main {
    static Tx begin() { System.out.println("begin"); return new Tx(); }

    public static void main(String[] args) {
        Tx tx = begin();
        try (tx) {                                // Java 9 form
            tx.commit();
        }
        tx.close();                               // second close does nothing

        try (Tx t2 = begin()) {
            System.out.println("work, then fail before commit");
            throw new IllegalStateException("boom");
        } catch (IllegalStateException e) {
            System.out.println("caught " + e.getMessage());
        }

        try (Scope s = () -> System.out.println("restore settings")) {
            System.out.println("temporary settings");
        }

        try (Scope s = () -> { throw new IllegalStateException("close only"); }) {
            System.out.println("body ok");
        } catch (IllegalStateException e) {
            System.out.println("primary: " + e.getMessage() + ", suppressed " + e.getSuppressed().length);
        }
    }
}`, out: `begin
commit
close (committed)
begin
work, then fail before commit
rollback
caught boom
temporary settings
restore settings
body ok
primary: close only, suppressed 0` },
  ],
  quiz: [
    ['In which order are `try (A a = …; B b = …)` resources closed?', ['A then B', 'B then A', 'Unspecified'], 1, 'Reverse order of declaration.'],
    ['The body throws X and close() throws Y. What does the caller get?', ['Y, X lost', 'X with Y suppressed', 'Y with X suppressed'], 1, 'The close failure is added to the primary exception with addSuppressed.'],
    ['What happens if a resource initialiser returns null?', ['NullPointerException at close', 'close is skipped', 'Compile error'], 1, 'The generated code checks for null before calling close().'],
  ],
  cheat: ['try (A a = …; B b = …) { } closes b then a, even on exceptions.', 'AutoCloseable (7): close() throws Exception; Closeable extends it, IOException, idempotent.', 'Resources are final and scoped to the try block; catch/finally see them closed.', 'Body fails + close fails → body exception propagates, close one in getSuppressed().', 'Null resource → close skipped. Later initialiser throws → earlier ones closed.', 'Java 9: try (existingEffectivelyFinalVar). Java 19: ExecutorService is AutoCloseable.', 'Close Files.lines/list/walk streams; Lock is not AutoCloseable (use finally).', 'Own resource: interface Scope extends AutoCloseable { void close(); } for lambdas.'],
}),
'custom-exceptions': lesson({
  min: 22,
  learn: ['Decide between a standard exception, a custom checked one and a custom unchecked one', 'Write a custom exception with the standard constructors, context fields and a `serialVersionUID`', 'Chain exceptions with a cause and translate low-level failures into your layer’s vocabulary', 'Design a small exception hierarchy with error codes that a web layer can map to HTTP statuses', 'Separate business exceptions from infrastructure exceptions and treat each correctly', 'Know when to return a value (`Optional`, a sealed `Result`) instead of throwing'],
  met: ['Classes', 'Context', 'Layers'],
  boxes: [['repo', 'Repository', 'db', 'SQLException'], ['svc', 'Service', 'gear', 'domain exceptions'], ['web', 'Controller advice', 'globe', 'maps to HTTP'], ['client', 'Client', 'user', 'status + code']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'EXCEPTION OBJECT', c: ['InsufficientFundsException { accountId="AC-7", requested=500, available=120 }', 'message = "AC-7: requested 500, available 120"', 'cause = null'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Your transfer fails for lack of funds: which exception do you throw?',
      p: ['A banking service must refuse `transfer(from, to, 500)` when the balance is 120. Options: return `false`, throw `IllegalArgumentException("insufficient funds")`, throw `RuntimeException`, or write `InsufficientFundsException`. If you write one, should it extend `Exception` (checked) or `RuntimeException`? Should it carry the account and amounts, or just a message? Should the controller turn it into HTTP 409 or 422?',
        'These are design decisions with real consequences: what callers are forced to handle, what lands in the logs, what the API client sees, and how many stack traces you capture per second under load. This lesson gives a decision procedure, the code shape of a well-built exception, chaining and translation between layers, and the alternatives to throwing at all.'],
      c: ['key', 'A custom exception is an API: its type, fields and checked-ness are part of your module’s contract.'], on: ['svc'], note: 'throw new InsufficientFundsException("AC-7", 500, 120);', m: ['1', '3', '3'] },
    { tag: 'THEORY', n: 'Anatomy', h: 'Theory: the shape of a custom exception class',
      p: ['Extend `Exception` or `RuntimeException` (never `Throwable` or `Error`). Provide the constructors your callers need, usually `(String message)` and `(String message, Throwable cause)`, and pass them to `super`. The superclass also offers `(Throwable cause)` and a protected four-argument form `(message, cause, enableSuppression, writableStackTrace)`. Name it `…Exception`.',
        '`Throwable` implements `Serializable`, so every exception is serializable; declare `private static final long serialVersionUID = 1L;` to silence the lint warning and keep a stable version, and make context fields serializable or `transient`. Keep fields `final` and immutable: exceptions travel across threads (futures, executors) and get logged long after they were thrown, so mutable state on them is a race.'],
      c: ['tip', 'Always offer a constructor that takes a cause, even if today nobody passes one.'], on: ['svc'], o: { mem: { c: ['class InsufficientFundsException extends Exception', '  (String msg) · (String msg, Throwable cause)', '  serialVersionUID = 1L · final fields'], hl: [1] } }, note: 'public class OrderNotFoundException extends RuntimeException { public OrderNotFoundException(String id) { super("order " + id + " not found"); } }', m: ['1', '—', '1'] },
    { tag: 'CONCEPT', n: 'Standard first', h: 'Reuse standard exceptions before inventing new ones',
      p: ['Effective Java (Item 72) says to favour standard exceptions: readers already know them and they need no new code. Bad argument → `IllegalArgumentException`; null where forbidden → `NullPointerException` via `Objects.requireNonNull(x, "x")`; wrong state → `IllegalStateException`; bad index → `IndexOutOfBoundsException` via `Objects.checkIndex(i, n)` (Java 9); unsupported call → `UnsupportedOperationException`.',
        'Write a custom type when callers need to **distinguish** this failure from others (catch it specifically, map it to a status code, retry it) or when it must **carry data** (which account, how much). `OrderNotFoundException` mapped to 404 earns its place; `MyIllegalArgumentException` does not. Never throw raw `Exception`, `RuntimeException` or `Throwable`: callers cannot tell your failure from any other.'],
      c: ['key', 'New exception type only when callers must catch it specifically or it carries data; otherwise use a standard one.'], on: ['svc'], o: { mem: { c: ['Objects.requireNonNull(order, "order")   → NPE with message', 'Objects.checkIndex(i, size)   → IndexOutOfBoundsException (Java 9)', 'if (closed) throw new IllegalStateException("closed")'], hl: [0] } }, note: 'this.name = Objects.requireNonNull(name, "name");', m: ['5', '—', '1'] },
    { tag: 'CONCEPT', n: 'Checked?', h: 'Checked or unchecked: can the immediate caller recover?',
      p: ['The classic rule (Effective Java Item 70): **checked** for conditions the caller can reasonably be expected to recover from, **unchecked** for programming errors. In practice ask one question: will the *direct* caller do something specific with it? A file picker that catches `FileNotFoundException` and asks again: checked fits. A service that can only let “order not found” bubble to the web layer: unchecked.',
        'Modern Java leans unchecked for application exceptions: Spring, JPA, Hibernate, Jackson (since 2.x mostly) and most frameworks use unchecked hierarchies, and checked exceptions do not work inside lambdas and streams. Keep checked exceptions for library boundaries where recovery is genuinely local, such as parsers, I/O helpers and retryable remote calls, and document unchecked ones with `@throws` in Javadoc.'],
      c: ['tip', 'If every caller would just wrap or rethrow it, make it unchecked.'], on: ['svc', 'web'], o: { mem: { c: ['caller can recover locally? → checked (extends Exception)', 'programming error / handled far away? → unchecked (extends RuntimeException)', 'document both with @throws'], hl: [1] } }, note: 'class OrderNotFoundException extends RuntimeException   // handled by the web layer, not the caller', m: ['2', 'mostly no', '2'] },
    { tag: 'CONCEPT', n: 'Context', h: 'Carry context as fields and build a precise message',
      p: ['“Insufficient funds” tells an on-call engineer nothing. `InsufficientFundsException("AC-7", 500, 120)` with message “AC-7: requested 500, available 120” tells them everything. Store the values in **final fields with getters** so handlers can use them programmatically (put `available` in the API response), and build the message in the constructor from the same values so the two never disagree.',
        'Two cautions. Never put **secrets or personal data** in messages: passwords, tokens, card numbers and often emails end up in logs and error responses; log an id instead. And keep the message about *what* failed, not *how to fix it in code*: the class name already says the category. A good test is whether the log line alone is enough to open the right ticket.'],
      c: ['warn', 'Exception messages end up in logs and sometimes responses: ids yes, secrets and PII no.'], on: ['svc'], o: { mem: { c: ['accountId = "AC-7"', 'requested = 500, available = 120', 'getMessage() → "AC-7: requested 500, available 120"'], hl: [2] } }, note: 'super(accountId + ": requested " + requested + ", available " + available);', m: ['1', '3', '1'] },
    { tag: 'THEORY', n: 'Chaining', h: 'Theory: a cause turns two stack traces into one story',
      p: ['Since Java 1.4 every Throwable can hold a **cause**: pass it to the constructor or set it once with `initCause` (a second call throws `IllegalStateException`). `getCause()` walks one level down; a loop `while (t.getCause() != null) t = t.getCause();` finds the root. The printed trace shows each level under `Caused by:` with shared frames collapsed to `... n more`.',
        'Chaining is what makes translation safe: the high-level exception says what the application was doing (“could not load order 42”), the cause says what actually broke (“Connection refused”). Dropping the cause, `throw new OrderException(e.getMessage())`, destroys the root stack trace and is one of the most common review comments. Wrapping without a message, `new OrderException(e)`, uses `cause.toString()` as the message.'],
      c: ['key', 'Always pass the original exception as the cause when you wrap; never copy only its message.'], on: ['repo', 'svc'], f: [['repo', 'svc', 'bad', 'cause']], o: { mem: { c: ['OrderLoadException: could not load order 42', 'Caused by: SQLException: Connection refused', 'root = loop getCause() until null'], hl: [1] } }, note: 'throw new OrderLoadException("could not load order " + id, e);   // e = the SQLException', m: ['2', '2', '2'] },
    { tag: 'CONCEPT', n: 'Translation', h: 'Exception translation: each layer throws its own vocabulary',
      p: ['A service method `findOrder(id)` should not throw `SQLException`: callers would depend on JDBC, and switching to a REST client would change the signature. Effective Java Item 73: higher layers **catch lower-level exceptions and throw ones explained in terms of their own abstraction**, with the original as cause. Repository → `DataAccessException`; HTTP client → `PaymentGatewayException`; parser → `InvalidOrderFileException`.',
        'Spring does this automatically for data access: its `SQLExceptionTranslator` maps vendor error codes to `DuplicateKeyException`, `DataIntegrityViolationException`, `CannotAcquireLockException` and so on, all unchecked under `DataAccessException`. Do not translate needlessly though: if the lower exception already means the right thing to your caller (`IllegalArgumentException`), let it pass.'],
      c: ['tip', 'Translate at layer boundaries, keep the cause, and do not translate twice in the same layer.'], on: ['repo', 'svc'], f: [['repo', 'svc', 'good', 'translate']], o: { mem: { c: ['repo: catch (SQLException e)', '  throw new RepositoryException("save order 42", e)', 'service sees RepositoryException, not JDBC'], hl: [1] } }, note: 'catch (SQLException e) { throw new RepositoryException("save order " + id, e); }', m: ['3', '—', '3'] },
    { tag: 'CONCEPT', n: 'Hierarchy', h: 'A small hierarchy with error codes maps cleanly to HTTP',
      p: ['A practical design: one abstract base `AppException extends RuntimeException` holding an `ErrorCode` enum, and a few subclasses by **category**: `NotFoundException`, `ConflictException`, `ValidationException`, `ForbiddenException`. Each `ErrorCode` constant (`ORDER_NOT_FOUND`, `INSUFFICIENT_FUNDS`) carries an HTTP status and a stable string that clients can switch on, independent of message wording.',
        'At the boundary, a single handler maps the category to a status: in Spring, a `@RestControllerAdvice` with `@ExceptionHandler(AppException.class)` returning a `ProblemDetail` (RFC 9457, built into Spring 6). Unknown exceptions become 500 with a generic message and a correlation id. Resist one class per failure: a dozen categories plus error codes scale; three hundred exception classes do not.'],
      c: ['tip', 'Clients should switch on a stable error code, never on the message text.'], on: ['svc', 'web', 'client'], f: [['svc', 'web', 'bad', 'AppException'], ['web', 'client', 'good', '404 + code']], o: { mem: { c: ['AppException(code) extends RuntimeException', '├─ NotFoundException → 404', '├─ ConflictException → 409 · ValidationException → 400/422'], hl: [1] } }, note: '@ExceptionHandler(AppException.class) ProblemDetail handle(AppException e) { … e.code().status() … }', m: ['4', '—', '3'] },
    { tag: 'TRADE-OFF', n: 'Business vs infra', h: 'Trade-off: business exceptions and infrastructure exceptions are different animals',
      p: ['**Business** exceptions say a domain rule was violated: insufficient funds, order already shipped, coupon expired. They are expected, caused by the request, map to 4xx, must not be retried, and the stack trace is rarely useful. **Infrastructure** exceptions say something outside broke: database down, timeout, disk full. They are unexpected, map to 5xx or 503, may be retried, and the full trace and cause are essential.',
        'Treat them differently in code. Log business failures at INFO or WARN without a stack trace, or not at all; log infrastructure failures at ERROR with the trace. Retry policies (Spring Retry, Resilience4j) should list infrastructure types only. Transactions: Spring rolls back on unchecked exceptions by default but **not on checked ones**, which is one more reason business exceptions are usually unchecked or explicitly listed in `rollbackFor`.'],
      c: ['warn', 'Spring’s @Transactional does not roll back on checked exceptions unless you set rollbackFor.'], on: ['svc'], bad: ['repo'], o: { mem: { c: ['business: InsufficientFunds → 4xx, no retry, no trace', 'infra: DB timeout → 5xx/503, retry, full trace', '@Transactional: rollback on RuntimeException/Error only'], hl: [2] } }, note: '@Retryable(retryFor = TransientDataAccessException.class)   // never for business exceptions', m: ['2', '—', '2'] },
    { tag: 'CONCEPT', n: 'Cheap exceptions', h: 'Business exceptions can skip the stack trace',
      p: ['Capturing a stack trace is the expensive part of an exception. For a business exception thrown thousands of times per minute (validation, “not found”), the trace is noise anyway. Call the protected constructor `super(message, null, false, false)`: the third argument disables suppression, the fourth disables the stack trace, so `getStackTrace()` returns an empty array and construction is cheap.',
        'Older code overrides `fillInStackTrace()` to return `this`, with the same effect. The cost is debuggability: if such an exception escapes unexpectedly you will not know where it came from. Use it only for well-understood, high-volume business failures whose type and message say everything, never for infrastructure failures.'],
      c: ['warn', 'Without a stack trace an unexpected escape is hard to debug: reserve this for high-volume business failures.'], on: ['svc'], o: { mem: { c: ['super(msg, null, false, false)', 'enableSuppression = false, writableStackTrace = false', 'getStackTrace().length == 0'], hl: [1] } }, note: 'protected RuleViolation(String msg) { super(msg, null, false, false); }', m: ['1', '1', '0 frames'] },
    { tag: 'PROBLEM', n: 'Anti-patterns', h: 'Problem: the custom-exception anti-patterns reviewers flag',
      p: ['**One exception for everything**: `throw new ServiceException("error")` for not-found, validation and outages alike, so nobody can catch selectively. **Lost cause**: `throw new X(e.getMessage())`. **Checked for bugs**: `InvalidStateException extends Exception` forcing every caller to catch a programming error. **Mutable state** set after construction. **Message-only design**: callers parse `getMessage()` to decide what to do.',
        'Also: exceptions for normal control flow (`throw new FoundException()` to exit a search), exception classes in the wrong package (a `web` exception thrown from the domain), and log-and-throw, which prints the same failure at every layer (next lesson). Each of these is cheap to avoid when the exception is designed, and expensive to fix once callers depend on it.'],
      c: ['warn', 'If callers parse `getMessage()`, the exception is missing a field or a type.'], bad: ['svc'], on: ['web'], o: { mem: { c: ['throw new ServiceException("error")   // no type, no context', 'throw new X(e.getMessage())   // cause lost', 'if (e.getMessage().contains("not found"))   // parsing messages'], hl: [2] } }, note: 'if (e.getMessage().startsWith("ORDER_NOT_FOUND"))   // add a field or a subclass instead', m: ['6', '—', '—'] },
    { tag: 'CASE', n: 'Return a value', h: 'Case: when an outcome is expected, return it instead of throwing',
      p: ['“Not found” in a lookup is not exceptional: `Optional<Order> findById(id)` makes the absence part of the return type, and the caller chooses `orElseThrow(() -> new OrderNotFoundException(id))` where absence *is* an error. For operations with several expected failure modes, Java 17’s **sealed interfaces** and records give a typed result: `sealed interface Transfer permits Done, Rejected`.',
        'A `switch` over a sealed result must cover every case or it does not compile, which is stronger than any checked exception, and it works inside lambdas and streams. The cost is verbosity and that callers cannot ignore the failure by letting it propagate. Use results for expected domain outcomes in the core, and exceptions for broken invariants and infrastructure failures.'],
      c: ['tip', 'Expected outcome → Optional or a sealed result; broken invariant or outage → exception.'], on: ['svc'], v: 'Java 17', o: { mem: { c: ['sealed interface Transfer permits Done, Rejected', 'record Rejected(String reason, long available)', 'switch (r) { case Done d -> …; case Rejected x -> …; }   // exhaustive'], hl: [0] } }, note: 'Order o = repo.findById(id).orElseThrow(() -> new OrderNotFoundException(id));', m: ['2', '2', '0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: designing exceptions, answered',
      p: ['“How do you create a custom exception?” Extend Exception (checked) or RuntimeException (unchecked), add constructors for message and cause, add final context fields, serialVersionUID. “Checked or unchecked?” Checked if the immediate caller can recover; otherwise unchecked, which is the common modern choice. “What is exception chaining?” Wrapping the original as the cause so both traces survive.',
        '“How do you handle exceptions in a REST API?” A hierarchy with error codes, translated at layer boundaries, mapped once in a `@RestControllerAdvice` to status codes and a ProblemDetail body; 500 with a correlation id for unknown errors, never a stack trace to the client. “Business vs technical exceptions?” 4xx/no retry/no trace versus 5xx/retry/full trace.'],
      c: ['tip', 'Close with how the exception reaches the client: that shows you have designed a real API.'], on: ['repo', 'svc', 'web', 'client'], note: 'Repository → translate → Service → AppException(code) → @RestControllerAdvice → ProblemDetail', m: ['4', '—', '4'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: custom exception checklist',
      p: ['Prefer standard exceptions; create a type only when callers must distinguish it or it carries data. Default to unchecked for application exceptions. Give it message and cause constructors, final context fields, a precise message without secrets. Translate at boundaries and always chain the cause. Map categories and error codes to statuses in one place.',
        'Next: exception best practices across a whole codebase: where to catch, logging once, fail-fast validation and assertions.'],
      c: ['key', 'Type for catching, fields for context, cause for history, code for clients.'], on: ['repo', 'svc', 'web', 'client'],
      table: { head: ['Question', 'Answer'], rows: [['Standard one fits?', 'Use IAE / ISE / NPE / UOE'], ['Caller recovers locally?', 'Checked (extends Exception)'], ['Otherwise', 'Unchecked (extends RuntimeException)'], ['Wrapping?', 'Pass the cause, add context'], ['Many failure kinds?', 'Base class + categories + ErrorCode enum'], ['Expected outcome?', 'Optional or sealed result instead']] },
      note: 'class X extends RuntimeException { X(String m) { super(m); } X(String m, Throwable c) { super(m, c); } }', m: ['6', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'A checked business exception with context, translation with a cause, and finding the root cause.', src: `class InsufficientFundsException extends Exception {
    private static final long serialVersionUID = 1L;
    private final String accountId;
    private final long requested, available;

    InsufficientFundsException(String accountId, long requested, long available) {
        super(accountId + ": requested " + requested + ", available " + available);
        this.accountId = accountId;
        this.requested = requested;
        this.available = available;
    }
    long shortfall() { return requested - available; }
}

class RepositoryException extends RuntimeException {
    RepositoryException(String message, Throwable cause) { super(message, cause); }
}

public class Main {
    static long balance = 120;

    static void withdraw(String id, long amount) throws InsufficientFundsException {
        if (amount > balance) throw new InsufficientFundsException(id, amount, balance);
        balance -= amount;
    }

    static void save(int orderId) {
        try {
            throw new java.io.IOException("Connection refused");   // pretend the database failed
        } catch (java.io.IOException e) {
            throw new RepositoryException("could not save order " + orderId, e);
        }
    }

    static Throwable root(Throwable t) {
        while (t.getCause() != null) t = t.getCause();
        return t;
    }

    public static void main(String[] args) {
        try {
            withdraw("AC-7", 100);
            withdraw("AC-7", 500);
        } catch (InsufficientFundsException e) {
            System.out.println(e.getMessage() + " (short by " + e.shortfall() + ")");
        }
        try {
            save(42);
        } catch (RepositoryException e) {
            System.out.println(e.getMessage());
            System.out.println("cause: " + e.getCause());
            System.out.println("root:  " + root(e).getClass().getSimpleName());
        }
        RuntimeException noCause = new RepositoryException("x", null);
        System.out.println("root of itself: " + (root(noCause) == noCause));
    }
}`, out: `AC-7: requested 500, available 20 (short by 480)
could not save order 42
cause: java.io.IOException: Connection refused
root:  IOException
root of itself: true` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'An error-code hierarchy mapped to HTTP statuses, a trace-less business exception, and a sealed result instead of throwing.', src: `import java.util.List;

enum ErrorCode {
    ORDER_NOT_FOUND(404), ORDER_SHIPPED(409), BAD_QUANTITY(422);
    final int status;
    ErrorCode(int status) { this.status = status; }
}

abstract class AppException extends RuntimeException {
    private final ErrorCode code;
    AppException(ErrorCode code, String message, boolean trace) {
        super(message, null, false, trace);       // trace = false: no stack capture
        this.code = code;
    }
    ErrorCode code() { return code; }
}

class NotFoundException extends AppException {
    NotFoundException(String what) { super(ErrorCode.ORDER_NOT_FOUND, what + " not found", true); }
}

class RuleViolation extends AppException {
    RuleViolation(ErrorCode code, String message) { super(code, message, false); }
}

sealed interface Transfer permits Done, Rejected {}
record Done(long newBalance) implements Transfer {}
record Rejected(String reason) implements Transfer {}

public class Main {
    static String toHttp(RuntimeException e) {
        if (e instanceof AppException a) return a.code().status + " " + a.code() + ": " + a.getMessage();
        return "500 INTERNAL: see logs";
    }

    static Transfer transfer(long balance, long amount) {
        if (amount <= 0) return new Rejected("amount must be positive");
        if (amount > balance) return new Rejected("insufficient funds");
        return new Done(balance - amount);
    }

    public static void main(String[] args) {
        List<RuntimeException> failures = List.of(
            new NotFoundException("order 42"),
            new RuleViolation(ErrorCode.ORDER_SHIPPED, "order 7 already shipped"),
            new IllegalStateException("bug"));
        for (RuntimeException e : failures) System.out.println(toHttp(e));

        RuleViolation rv = new RuleViolation(ErrorCode.BAD_QUANTITY, "qty -1");
        System.out.println("rule trace frames: " + rv.getStackTrace().length);

        for (long amount : new long[] { 50, 500, -5 }) {
            String msg = switch (transfer(120, amount)) {
                case Done d -> "ok, balance " + d.newBalance();
                case Rejected r -> "rejected: " + r.reason();
            };
            System.out.println(amount + " -> " + msg);
        }
    }
}`, out: `404 ORDER_NOT_FOUND: order 42 not found
409 ORDER_SHIPPED: order 7 already shipped
500 INTERNAL: see logs
rule trace frames: 0
50 -> ok, balance 70
500 -> rejected: insufficient funds
-5 -> rejected: amount must be positive` },
  ],
  quiz: [
    ['When should you write a custom exception instead of using IllegalArgumentException?', ['Always', 'When callers must catch it specifically or it carries data', 'Never'], 1, 'Otherwise a standard exception is clearer.'],
    ['How should a repository wrap an SQLException?', ['new RepoException(e.getMessage())', 'new RepoException("save order 42", e)', 'Let SQLException escape'], 1, 'Translate with context and keep the cause.'],
    ['What does `super(msg, null, false, false)` turn off?', ['Message and cause', 'Suppression and the stack trace', 'Serialization'], 1, 'The last two arguments are enableSuppression and writableStackTrace.'],
  ],
  cheat: ['Prefer IAE, ISE, NPE (requireNonNull), UOE, IOOBE (checkIndex) when they fit.', 'Custom type when callers catch it specifically or it carries data.', 'Checked only if the immediate caller can recover; default unchecked.', 'Constructors (msg) and (msg, cause); final fields; serialVersionUID; no secrets in messages.', 'Translate at layer boundaries and always pass the cause.', 'Base AppException + categories + ErrorCode enum → one @RestControllerAdvice.', 'Business: 4xx, no retry, maybe no trace. Infra: 5xx, retry, full trace.', 'Expected outcomes: Optional or sealed result types instead of throwing.'],
}),
'exception-best-practices': lesson({
  min: 22,
  learn: ['Recognise swallowed exceptions and handle deliberate ignores explicitly (Java 22 unnamed `_`)', 'Decide where to catch: only where you can act, otherwise propagate to a boundary', 'Log each failure exactly once, at the boundary, with context and the exception object', 'Validate inputs fail-fast with `Objects.requireNonNull`, `checkIndex` and compact constructors', 'Use `assert` for internal invariants and know that it is off by default', 'Handle `InterruptedException` and exceptions from executor tasks correctly'],
  met: ['Catches', 'Log lines', 'Lost'],
  boxes: [['entry', 'Entry checks', 'shield', 'fail fast'], ['core', 'Core logic', 'gear', 'propagate'], ['edge', 'Boundary', 'flag', 'catch + log once'], ['log', 'Log / metrics', 'chart', 'one line, full trace']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE FAILURE, ONE LOG LINE', c: ['repo: throw RepositoryException(…, cause)', 'service: (no catch)', 'controller advice: log.error("…", e) → 500 + correlation id'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does one database outage produce four stack traces, and one bug produce none?',
      p: ['A typical incident log: the repository logs “save failed” with a trace and rethrows, the service logs “order failed” with the same trace and rethrows, the controller logs again, and the framework logs a fourth time. Meanwhile, a different bug never appears at all, because someone wrote `catch (Exception e) {}` around a call two years ago, and the method has silently returned `null` ever since.',
        'Both are failures of **policy**, not syntax. This lesson is the policy: catch only where you can act, log exactly once at the boundary, never swallow, validate inputs early so failures happen next to their cause, use assertions for internal invariants, and get the two concurrency cases right: `InterruptedException` and exceptions thrown inside executor tasks.'],
      c: ['key', 'Each failure should produce exactly one log entry with the full trace, and nothing should fail silently.'], bad: ['core'], on: ['edge'], note: 'repo: log+throw → service: log+throw → controller: log+throw → framework: log   // 4 traces', m: ['4', '4', '1'] },
    { tag: 'PROBLEM', n: 'Swallowing', h: 'Problem: the swallowed exception',
      p: ['`try { save(o); } catch (Exception e) { }` turns every failure, including bugs, into silent success. Variants are just as bad: `catch (…) { return null; }` moves the failure to a later NPE far away; `e.printStackTrace()` writes to stderr that nobody reads in a container and bypasses the logging pipeline; `catch (…) { log.error(e.getMessage()); }` loses the stack trace and logs “null” for many exceptions.',
        'Sometimes ignoring is right: closing a resource during cleanup after another failure, or a cache refresh that may fail. Then make it **explicit**: name the variable `ignored`, add a comment saying why, and catch the narrowest type. Java 22 finalised unnamed variables (JEP 456), so `catch (NumberFormatException _)` documents the intent in the language itself.'],
      c: ['warn', 'An empty catch block needs a comment explaining why ignoring is correct, or it is a bug.'], bad: ['core', 'log'], v: 'Java 22: `_` final', o: { mem: { c: ['catch (Exception e) { }   // bug becomes silent success', 'catch (Exception e) { return null; }   // NPE later, elsewhere', 'catch (NumberFormatException _) { /* default used: optional setting */ }'], hl: [0] } }, note: 'catch (Exception e) { log.error(e.getMessage()); }   // no trace, often "null"', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'Catch to act', h: 'Catch only where you can do something; otherwise propagate',
      p: ['A catch block is justified when it **does** something: recovers (fallback value, alternative source), retries a transient failure, translates into the layer’s vocabulary with the cause, adds context and rethrows, cleans up (better: try-with-resources), or is a **boundary** that converts the failure into a response, a nack or a log line. Anything else should let the exception propagate untouched.',
        'Propagating is not laziness; it keeps the stack trace intact and leaves the decision to the code that has enough context to make it. In practice most methods in a well-designed service have **no** try/catch at all, a few translate at layer edges, and a handful of boundary handlers do the catching and logging for everything.'],
      c: ['key', 'Recover, retry, translate, clean up or report at a boundary: if a catch does none of these, delete it.'], on: ['core', 'edge'], f: [['core', 'edge', 'good', 'propagate']], o: { mem: { c: ['recover: return cached value', 'retry: transient TimeoutException', 'translate: SQLException → RepositoryException(cause)', 'boundary: request / thread / consumer'], hl: [3] } }, note: 'try { return remote.fetch(id); } catch (TimeoutException e) { return cache.get(id); }   // recover', m: ['5', '1', '0'] },
    { tag: 'CONCEPT', n: 'Log once', h: 'Log once, at the boundary, with the exception as the last argument',
      p: ['**Log-and-throw** duplicates every failure at every layer and makes incident logs unreadable. The rule: whoever **handles** the exception logs it; whoever rethrows it does not. That is normally a single boundary: a Spring `@RestControllerAdvice`, a message-listener error handler, a scheduled job’s top-level catch, or a thread’s `UncaughtExceptionHandler`.',
        'With SLF4J, pass the exception object as the **last argument**, after the placeholders: `log.error("order {} failed", id, e)`. SLF4J detects the trailing Throwable and prints the full trace with causes and suppressed exceptions. Logging `e.getMessage()` or `e.toString()` drops the trace; string-concatenating `"failed: " + e` does too. Business failures (4xx) usually deserve INFO or WARN without a trace.'],
      c: ['tip', '`log.error("order {} failed", id, e)`: placeholders first, Throwable last, never `e.getMessage()` alone.'], on: ['edge', 'log'], f: [['edge', 'log', 'good', 'once']], o: { mem: { c: ['repository: translate, no log', 'service: no catch', 'advice: log.error("order {} failed", id, e) → 1 trace'], hl: [2] } }, note: 'log.error("order {} failed", orderId, e);   // SLF4J prints the full trace', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Context', h: 'Add context where it is known, carry it to where it is logged',
      p: ['The boundary that logs often does not know the details (which file, which row, which tenant), and the deep code that knows them does not log. Two tools bridge the gap. Wrap with context as the exception passes a level that knows something: `throw new ImportException("row " + n + " of " + file, e)`. And put request-wide facts in the **MDC** (Mapped Diagnostic Context), a thread-local map the log pattern prints on every line.',
        'A filter sets `MDC.put("requestId", id)` at the start of a request and clears it at the end, so every log line, including the single error line, carries the id and can be correlated with the client’s error response. With virtual threads and async code the MDC must be propagated explicitly (or replaced by OpenTelemetry context), because it is thread-local.'],
      c: ['tip', 'Return the same correlation id to the client that you put in the log: support can then find the trace in seconds.'], on: ['core', 'log'], o: { mem: { c: ['MDC: requestId=7f3a, tenant=acme', 'ImportException: row 812 of orders.csv', 'Caused by: NumberFormatException: For input string: "1O0"'], hl: [1] } }, note: 'MDC.put("requestId", requestId);  try { chain.doFilter(req, res); } finally { MDC.clear(); }', m: ['2', '1', '0'] },
    { tag: 'THEORY', n: 'Fail fast', h: 'Theory: fail fast, close to the cause',
      p: ['A null accepted by a constructor and stored in a field explodes later, maybe in another thread, with a stack trace that points at the **use**, not at the code that passed the null. Failing fast means checking preconditions at the entry of public methods and constructors and throwing immediately, so the trace points at the caller that broke the contract and the object is never in a half-valid state.',
        'This is also why immutable objects with validating constructors are robust: if construction succeeds, every instance is valid for its whole life. Records make it cheap with a **compact constructor**: `record Order(String id, int qty) { Order { Objects.requireNonNull(id, "id"); if (qty <= 0) throw new IllegalArgumentException("qty must be > 0: " + qty); } }`.'],
      c: ['key', 'Validate at the boundary of every public constructor and method, so invalid objects can never exist.'], on: ['entry'], bad: ['core'], f: [['entry', 'core', 'good', 'valid only']], o: { mem: { c: ['new Order(null, 2) → NPE: id   (trace points at caller)', 'vs storing null → NPE 3 calls later in another class', 'record compact constructor validates every instance'], hl: [0] } }, note: 'record Order(String id, int qty) { Order { Objects.requireNonNull(id, "id"); if (qty <= 0) throw new IllegalArgumentException(…); } }', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Preconditions', h: 'The JDK’s precondition helpers',
      p: ['`Objects.requireNonNull(x, "x")` (Java 7) throws NPE with a message and returns `x`, so it fits in assignments: `this.name = requireNonNull(name, "name")`. Java 8 added a `Supplier<String>` overload for expensive messages; Java 9 added `requireNonNullElse(x, dflt)` and `requireNonNullElseGet`, plus `checkIndex(i, n)`, `checkFromToIndex(from, to, n)` and `checkFromIndexSize(from, size, n)`, which throw `IndexOutOfBoundsException`.',
        'For other conditions write the `if` yourself: `if (qty <= 0) throw new IllegalArgumentException("qty must be > 0: " + qty)`, always including the offending value. Guava’s `Preconditions.checkArgument` and `checkState`, and Spring’s `Assert.notNull`, are shorthand for the same. Bean Validation (`@NotNull`, `@Positive` with `@Valid`) moves request validation to the web boundary declaratively.'],
      c: ['tip', 'Put the bad value in the message: “qty must be > 0: -3” saves a debugging session.'], on: ['entry'], v: 'Java 9', o: { mem: { c: ['requireNonNull(x, "x")   → NPE "x"', 'requireNonNullElse(x, dflt)   (9)', 'checkIndex(i, n) · checkFromToIndex(f, t, n)   (9) → IOOBE'], hl: [2] } }, note: 'int i = Objects.checkIndex(index, size);   // IOOBE: Index 5 out of bounds for length 3', m: ['5', '—', '0'] },
    { tag: 'THEORY', n: 'Assertions', h: 'Theory: `assert` checks internal invariants and is off by default',
      p: ['`assert balance >= 0 : "negative balance " + balance;` throws `AssertionError` with that message if the condition is false, **but only when assertions are enabled** with `java -ea` (or `-ea:com.acme...` for a package). By default the JVM skips the check entirely, so it costs nothing in production. The class’s `desiredAssertionStatus()` tells you which mode is in effect.',
        'Because they can be off, assertions must **never** validate arguments of public methods (use exceptions, which always run) and must **never** have side effects: `assert list.remove(x);` removes nothing in production. Use them for things that can only be false if your own code is wrong: a private method’s precondition, a postcondition after a calculation, an unreachable `default` branch. Test suites usually run with `-ea` (Maven Surefire enables it by default).'],
      c: ['warn', 'Never put side effects in an assert: with assertions disabled (the default), they do not happen.'], on: ['core'], dim: ['entry'], o: { mem: { c: ['assert cond : message;', 'java -ea → AssertionError when false', 'java (default) → condition not even evaluated'], hl: [2] } }, note: 'assert list.remove(x);   // removes nothing unless -ea', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Interrupts', h: '`InterruptedException`: restore the flag or propagate',
      p: ['When a thread blocked in `sleep`, `wait`, `join` or a blocking queue is interrupted, the method throws `InterruptedException` and **clears** the thread’s interrupted flag. Whoever catches it now holds the only record that someone (an executor shutting down, a cancelled future) asked this thread to stop. Swallowing it makes the thread uncancellable: `shutdownNow()` returns, but the task keeps running.',
        'Two correct responses. Propagate: declare `throws InterruptedException`. Or, where the signature cannot change (inside `Runnable.run`), **restore the flag** with `Thread.currentThread().interrupt()` and return or wrap promptly, so the code above you can see the request. Never `catch (InterruptedException e) {}` and never loop back into another blocking call as if nothing happened.'],
      c: ['key', 'catch (InterruptedException e) { Thread.currentThread().interrupt(); return; }   // the minimum'], on: ['core'], bad: ['log'], o: { mem: { c: ['interrupt() → flag = true', 'sleep() throws InterruptedException, flag = false', 'catch: Thread.currentThread().interrupt() → flag = true again'], hl: [2] } }, note: 'catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new CancellationException("stopped"); }', m: ['1', '0', '0'] },
    { tag: 'PROBLEM', n: 'Executor traps', h: 'Problem: exceptions inside executor tasks vanish',
      p: ['`executor.submit(() -> process(order))` returns a `Future`. If `process` throws, the exception is **stored in the Future** and nothing is printed. If nobody calls `get()`, the failure is invisible. `get()` rethrows it wrapped in `ExecutionException`, so the real exception is `e.getCause()`. `execute(runnable)` instead lets it reach the thread’s uncaught handler, which prints it and replaces the worker thread.',
        '`CompletableFuture` behaves like `submit`: failures stay inside until you attach `exceptionally`, `handle` or `whenComplete`, or call `join()` (which wraps in `CompletionException`). Rules: keep every Future you submit and check it, or catch and log inside the task at its top level, or use `execute` with a configured `UncaughtExceptionHandler`. Unwrap `ExecutionException` and `CompletionException` before deciding what happened.'],
      c: ['warn', 'A submitted task’s exception sits in the Future until someone calls get(): fire-and-forget submits hide failures.'], bad: ['core'], on: ['edge'], o: { mem: { c: ['submit(task) → task throws → stored in Future', 'nobody calls get() → failure invisible', 'get() → ExecutionException, getCause() = real one'], hl: [1] } }, note: 'try { f.get(); } catch (ExecutionException e) { Throwable real = e.getCause(); }', m: ['1', '0', '1'] },
    { tag: 'TRADE-OFF', n: 'Retry', h: 'Trade-off: retry only transient failures, and only idempotent work',
      p: ['A retry turns a brief network blip into success, but retrying the wrong thing multiplies damage. Retry **transient** infrastructure failures (timeouts, 503, deadlocks, `TransientDataAccessException`), never business failures (validation, insufficient funds) or bugs (NPE), which will fail identically every time. Use exponential backoff with jitter and a small cap, and give up into a clear exception that says how many attempts were made.',
        'Retry only **idempotent** operations, or make them idempotent with a request key, because the first attempt may have succeeded before the timeout. And retry at one layer only: three layers each retrying three times turns one request into 27. Libraries such as Resilience4j and Spring Retry encode these rules; a hand-written `while` loop around `catch (Exception e)` usually gets all of them wrong.'],
      c: ['warn', 'Retrying at every layer multiplies attempts: 3 × 3 × 3 = 27 calls for one request.'], on: ['edge'], bad: ['core'], o: { mem: { c: ['retry: TimeoutException, 503, deadlock (transient)', 'never: validation, InsufficientFunds, NPE', 'idempotency key · backoff + jitter · one layer only'], hl: [0] } }, note: 'Retry.of("payments", RetryConfig.custom().maxAttempts(3).retryExceptions(TimeoutException.class).build())', m: ['3', '1', '0'] },
    { tag: 'CASE', n: 'A batch import', h: 'Case: a CSV import that reports every bad row and still fails loudly on outages',
      p: ['Importing 10 000 order rows, the business wants every **bad row** reported, not the first one only. So the row loop catches the row-level exceptions it understands (`IllegalArgumentException` from a validating constructor, `NumberFormatException` wrapped with the row number) and collects them into a report, while the import continues. That is a legitimate boundary: per row.',
        'An **infrastructure** failure, such as the database going away, is different: the loop does not catch it, it propagates, the job’s top-level handler logs it once with the trace and marks the run failed, and a scheduler retries later. Note what is *not* caught per row: `RuntimeException` in general. A bug in the mapper should stop the import, not produce 10 000 identical “bad row” entries.'],
      c: ['tip', 'Collect expected per-item failures; let unexpected ones stop the batch.'], on: ['entry', 'edge'], bad: ['core'], o: { mem: { c: ['row 3: qty must be > 0: -1   (collected)', 'row 7: bad number "1O"   (collected)', 'SQLException → propagates → job failed, one log line'], hl: [2] } }, note: 'catch (IllegalArgumentException e) { errors.add("row " + n + ": " + e.getMessage()); }', m: ['2', '1', '0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “What are your exception-handling best practices?”',
      p: ['A crisp list of ten: 1) catch the most specific type; 2) never swallow, document deliberate ignores; 3) catch only to recover, retry, translate or report; 4) log once at the boundary with the exception object; 5) always keep the cause when wrapping; 6) add context (ids, values) to messages, never secrets.',
        '7) Validate inputs fail-fast with standard exceptions; 8) use try-with-resources for cleanup, never return or throw from finally; 9) restore the interrupt flag; 10) prefer unchecked exceptions for application code and map them to statuses in one place. Then give one war story, such as the silent `catch` that hid a bug, because interviewers remember stories.'],
      c: ['tip', 'Ten rules plus one real incident beats a long theoretical answer.'], on: ['entry', 'core', 'edge', 'log'], note: 'specific · no swallow · act or propagate · log once · keep cause · context · fail fast · TWR · interrupt · unchecked', m: ['10', '1', '0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the exception-handling policy',
      p: ['Validate early, propagate by default, catch only to act, log once at the boundary with the full trace and context, never swallow without saying why. Assertions guard your own invariants in tests; exceptions guard public contracts always. Restore interrupts and check every Future.',
        'Next: the Errors you meet in practice: StackOverflowError, the kinds of OutOfMemoryError, and Java 14’s helpful NullPointerException messages.'],
      c: ['key', 'Fail fast at entry, propagate through the core, catch and log once at the edge.'], on: ['entry', 'core', 'edge', 'log'],
      table: { head: ['Do', 'Don’t'], rows: [['catch specific types', 'catch (Exception e) around one call'], ['log.error("msg {}", id, e) once', 'log and rethrow at every layer'], ['new X("context", e)', 'new X(e.getMessage())'], ['requireNonNull / IAE at entry', 'store nulls and fail later'], ['assert for internal invariants', 'assert for public arguments or with side effects'], ['interrupt() in the catch', 'empty catch for InterruptedException'], ['check every Future', 'fire-and-forget submit']] },
      note: 'entry: validate  →  core: propagate  →  boundary: handle + log once', m: ['7', '1', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Fail-fast record validation, a per-row boundary, assertions off by default, and restoring the interrupt flag.', src: `import java.util.*;

record Order(String id, int qty) {
    Order {
        Objects.requireNonNull(id, "id");
        if (qty <= 0) throw new IllegalArgumentException("qty must be > 0: " + qty);
    }
}

public class Main {
    static Order parse(int row, String line) {
        String[] f = line.split(",");
        try {
            return new Order(f[0].isBlank() ? null : f[0], Integer.parseInt(f[1].trim()));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("bad number " + f[1].trim(), e);
        }
    }

    public static void main(String[] args) {
        List<String> csv = List.of("A1, 2", "A2, -1", "A3, 1O", ", 5", "A5, 3");
        List<Order> ok = new ArrayList<>();
        List<String> errors = new ArrayList<>();
        for (int i = 0; i < csv.size(); i++) {
            try {
                ok.add(parse(i + 1, csv.get(i)));
            } catch (IllegalArgumentException | NullPointerException e) {   // expected per-row failures only
                errors.add("row " + (i + 1) + ": " + e.getMessage());
            }
        }
        System.out.println("imported " + ok.size() + ": " + ok);
        errors.forEach(System.out::println);

        System.out.println("assertions enabled? " + Main.class.desiredAssertionStatus());
        int balance = -5;
        assert balance >= 0 : "negative balance " + balance;   // skipped without -ea
        System.out.println("after assert");

        Thread.currentThread().interrupt();          // someone asked us to stop
        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            System.out.println("interrupted, flag now " + Thread.currentThread().isInterrupted());
            Thread.currentThread().interrupt();      // restore it
            System.out.println("restored, flag now " + Thread.currentThread().isInterrupted());
        }
        Thread.interrupted();                        // clear for the rest of the demo
    }
}`, out: `imported 2: [Order[id=A1, qty=2], Order[id=A5, qty=3]]
row 2: qty must be > 0: -1
row 3: bad number 1O
row 4: id
assertions enabled? false
after assert
interrupted, flag now false
restored, flag now true` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A submitted task’s exception hides in its Future until get(); CompletableFuture needs exceptionally.', noviz: true, src: `import java.util.concurrent.*;

public class Main {
    static int risky(int n) {
        if (n == 2) throw new IllegalStateException("order " + n + " failed");
        return n * 10;
    }

    public static void main(String[] args) throws InterruptedException {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<Integer> ok = pool.submit(() -> risky(1));
            Future<Integer> bad = pool.submit(() -> risky(2));   // nothing printed when it fails
            for (Future<Integer> f : new Future[] { ok, bad }) {
                try {
                    System.out.println("result " + f.get());
                } catch (ExecutionException e) {
                    Throwable real = e.getCause();             // unwrap
                    System.out.println("task failed: " + real.getClass().getSimpleName() + ": " + real.getMessage());
                }
            }
        }

        String r = CompletableFuture.supplyAsync(() -> risky(2))
            .thenApply(v -> "value " + v)
            .exceptionally(t -> "fallback after " + t.getCause().getMessage())
            .join();
        System.out.println(r);
    }
}`, out: `result 10
task failed: IllegalStateException: order 2 failed
fallback after order 2 failed` },
  ],
  quiz: [
    ['Who should log an exception?', ['Every layer it passes', 'The code that handles it (usually one boundary)', 'Nobody'], 1, 'Log-and-rethrow duplicates traces.'],
    ['What does `assert x > 0;` do when the JVM runs without -ea?', ['Throws AssertionError', 'Nothing: not even evaluated', 'Logs a warning'], 1, 'Assertions are disabled by default.'],
    ['After catching InterruptedException in Runnable.run, you should…', ['Ignore it', 'Restore the flag with Thread.currentThread().interrupt()', 'Call System.exit'], 1, 'The catch cleared the flag; restoring it keeps the cancellation request visible.'],
  ],
  cheat: ['Never swallow; deliberate ignore → narrow type, comment, `_` (Java 22).', 'Catch only to recover, retry, translate, clean up or report at a boundary.', 'Log once where handled: log.error("msg {}", id, e) (Throwable last).', 'Add context while propagating; MDC for request-wide ids.', 'Fail fast: requireNonNull, checkIndex (9), IAE with the bad value, record compact constructors.', 'assert = internal invariants, off by default (-ea), no side effects.', 'InterruptedException: propagate or Thread.currentThread().interrupt().', 'submit() hides failures in the Future: get() → ExecutionException.getCause().'],
}),
'errors-in-practice': lesson({
  min: 22,
  learn: ['Explain why `StackOverflowError` happens, its common causes (including cyclic `toString`/`equals`) and how to remove recursion', 'Name the kinds of `OutOfMemoryError` from their messages and what each one points at', 'Apply the first-response flags: heap dumps on OOM, exit on OOM, sizing heap in containers', 'Read Java 14’s helpful NullPointerException messages, including `<local1>` and return values', 'List the hidden sources of NPEs (unboxing, switch, map lookups) and the null-safe idioms', 'Diagnose `ExceptionInInitializerError` followed by `NoClassDefFoundError`, and `NoSuchMethodError` from version conflicts'],
  met: ['Errors', 'Regions', 'Flags'],
  boxes: [['stack', 'Thread stack', 'layers', '-Xss, frames'], ['heap', 'Heap', 'grid', '-Xmx, objects'], ['meta', 'Metaspace / native', 'chip', 'classes, threads, buffers'], ['npe', 'Null reference', 'bug', 'helpful messages (14)']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHERE EACH ERROR LIVES', c: ['StackOverflowError → one thread’s stack (default ≈ 1 MB)', 'OutOfMemoryError: Java heap space → heap (-Xmx)', 'OOM: Metaspace / unable to create native thread / Direct buffer memory → native memory'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three production messages: what does each one tell you?',
      p: ['`Exception in thread "main" java.lang.StackOverflowError` followed by 1 024 identical frames. `java.lang.OutOfMemoryError: Java heap space` in one service and `OutOfMemoryError: Metaspace` in another. `NullPointerException: Cannot invoke "String.length()" because the return value of "Customer.getEmail()" is null`. Each points at a different memory area and a different class of bug.',
        'This lesson is the field guide. It explains where each error comes from in the JVM’s memory layout (M02 covered the layout itself), the usual causes, the flags that turn a crash into a diagnosable crash, and the null-safety habits that prevent the most common exception in Java. The deep GC and memory tuning comes later in M27; here the goal is to recognise and react.'],
      c: ['key', 'The error type and its message name the memory region; the region narrows the cause to a short list.'], on: ['stack', 'heap', 'npe'], note: 'StackOverflowError · OutOfMemoryError: Java heap space · NPE: Cannot invoke "String.length()" because …', m: ['3', '3', '0'] },
    { tag: 'THEORY', n: 'Stack overflow', h: 'Theory: each thread has a fixed-size stack, and every call needs a frame',
      p: ['Every Java thread gets its own stack when it starts, sized by `-Xss` (default 1 MB on 64-bit Linux, macOS and Windows) or by the `stackSize` argument of the `Thread` constructor. Each method call pushes a frame holding its locals, operand stack and return address. When a call would push past the end, the JVM throws `StackOverflowError` in that thread; other threads are unaffected.',
        'How deep you can go depends on frame size: a tiny recursive method may reach 10 000 to 50 000 levels in 1 MB, while a method with many locals, or one running in the interpreter before the JIT compiles it, goes far less deep. So the exact depth is not a constant and differs from run to run. The JVM keeps guard pages so it can throw the error safely instead of crashing.'],
      c: ['key', 'Stack depth is limited per thread by -Xss; the reachable depth varies with frame size and JIT state.'], on: ['stack'], bad: ['stack'], o: { mem: { c: ['frame: sum(n=1)', '… 20 000 frames …', 'frame: sum(n=1000000) → no room → StackOverflowError'], hl: [2] } }, note: 'java -Xss4m App   ·   new Thread(null, task, "deep", 64L << 20)   // 64 MB stack', m: ['1', '1 MB', '≈ 20 000'] },
    { tag: 'CASE', n: 'SOE causes', h: 'Case: the usual suspects behind a StackOverflowError',
      p: ['**Missing or wrong base case**: `factorial(n)` called with a negative number never reaches `n == 0`. **Recursion proportional to input size**: summing a 1 000 000-element linked list recursively, a recursive descent parser on deeply nested JSON, quicksort’s worst case. **Accidental self-calls**: a getter that calls itself, `toString()` that prints `this` via string concatenation.',
        'The classic in enterprise code is **cyclic object graphs**: a JPA `Order` holds its `Customer`, the `Customer` holds its orders, and Lombok’s `@Data` or an IDE-generated `toString`, `equals` or `hashCode` follows both directions forever. Jackson serialising the same pair recurses until the stack overflows. The fix there is to exclude the back-reference (`@ToString.Exclude`, `@JsonIgnore` or `@JsonManagedReference`/`@JsonBackReference`).'],
      c: ['warn', 'Bidirectional entities + generated toString/equals/hashCode = StackOverflowError on the first log line.'], on: ['stack'], bad: ['stack'], o: { mem: { c: ['Order.toString() → customer.toString()', 'Customer.toString() → orders.toString() → Order.toString()', '… until the stack is exhausted'], hl: [1] } }, note: '@ToString.Exclude private Customer customer;   // break the cycle', m: ['4', '1', '∞'] },
    { tag: 'SOLUTION', n: 'Remove recursion', h: 'Solution: iterate, use an explicit stack, or bound the depth',
      p: ['The JVM does **not** eliminate tail calls, so rewriting `return n + sum(n - 1)` into an accumulator style does not help in Java. What does: a **loop** for linear recursion (`for (int i = 1; i <= n; i++) total += i`), and an **explicit stack** (`ArrayDeque<Node>`) for tree and graph walks. The heap-allocated deque can hold millions of entries where the thread stack holds thousands.',
        'Raising `-Xss` or creating a thread with a big `stackSize` is a valid stop-gap for a known-bounded depth, such as a parser for a format with a nesting limit, but it multiplies memory for every thread if set globally. Catching `StackOverflowError` is possible and the thread usually survives, but the code that was running may have left locks held or state half-updated, so treat it as fatal for that request.'],
      c: ['tip', 'Depth that grows with input size belongs on the heap (ArrayDeque), not on the call stack.'], on: ['heap'], dim: ['stack'], f: [['stack', 'heap', 'good', 'move work']], o: { mem: { c: ['Deque<Node> todo = new ArrayDeque<>(); todo.push(root);', 'while (!todo.isEmpty()) { Node n = todo.pop(); … push children … }', 'depth limited by heap, not by -Xss'], hl: [0] } }, note: 'long total = 0; for (int i = 1; i <= n; i++) total += i;   // no frames', m: ['1', 'heap', '0'] },
    { tag: 'THEORY', n: 'OOM kinds', h: 'Theory: the message after `OutOfMemoryError:` names the exhausted region',
      p: ['`Java heap space`: an allocation could not fit in the heap even after a full GC. `GC overhead limit exceeded`: the Parallel collector spent over 98% of time in GC recovering under 2% of the heap, so it gave up early. `Metaspace` (or `Compressed class space`): too much class metadata. `Requested array size exceeds VM limit`: an array longer than the VM supports, close to `Integer.MAX_VALUE`.',
        '`unable to create native thread`: the OS refused a new thread (ulimit, container pid limit, or no memory left for its stack). `Direct buffer memory`: `ByteBuffer.allocateDirect` hit `-XX:MaxDirectMemorySize`, common with Netty and NIO. Only the first two are about the heap; the others are **native** memory, so raising `-Xmx` does not help and can make them worse by taking memory away from native areas.'],
      c: ['warn', 'Raising -Xmx fixes none of Metaspace, native thread or direct buffer OOMs, and can make them worse.'], on: ['heap', 'meta'], bad: ['heap'], o: { mem: { c: ['heap: Java heap space · GC overhead limit exceeded', 'class metadata: Metaspace · Compressed class space', 'native: unable to create native thread · Direct buffer memory'], hl: [0] } }, note: 'java.lang.OutOfMemoryError: Requested array size exceeds VM limit   // new long[Integer.MAX_VALUE]', m: ['7', '4', '—'] },
    { tag: 'CONCEPT', n: 'Heap space', h: 'Heap space: a leak or simply too small?',
      p: ['Two very different causes produce the same message. An **undersized heap**: the live data legitimately needs more than `-Xmx` (a big report loaded into memory, a cache sized for a bigger box). A **leak**: objects stay reachable when they should not, typically an ever-growing static `Map`, a cache without eviction, listeners never removed, `ThreadLocal` values in pooled threads, or a huge query result loaded at once.',
        'Tell them apart with GC logs (`-Xlog:gc`): after each full GC, does the used heap return to a flat baseline (undersized under load) or keep climbing (leak)? Default max heap is **one quarter of physical RAM**; in containers the JVM reads the cgroup limit (since Java 10, backported to 8u191), so set `-XX:MaxRAMPercentage=75` rather than a fixed `-Xmx` that does not follow the container size.'],
      c: ['tip', 'In containers use -XX:MaxRAMPercentage, not a hard-coded -Xmx that ignores the pod’s memory limit.'], on: ['heap'], bad: ['heap'], o: { mem: { c: ['after full GC: 400 MB, 410 MB, 405 MB … → undersized under load', 'after full GC: 400 MB, 600 MB, 800 MB … → leak', 'static Map<String, Session> sessions   // never removed'], hl: [2] } }, note: 'java -XX:MaxRAMPercentage=75 -Xlog:gc*:file=gc.log -jar app.jar', m: ['2', '1', '¼ RAM'] },
    { tag: 'CONCEPT', n: 'First response', h: 'Flags that turn an OOM into evidence: heap dumps and exit on OOM',
      p: ['`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps` writes an `.hprof` snapshot of the heap at the moment of the first OOM. Open it in Eclipse MAT or VisualVM and look at the **dominator tree**: the few objects that retain most of the heap usually name the leak in minutes. A live process can be dumped with `jcmd <pid> GC.heap_dump file.hprof`.',
        '`-XX:+ExitOnOutOfMemoryError` (or `CrashOnOutOfMemoryError`) makes the JVM exit on the first OOM instead of limping on. After an OOM some threads may have died mid-update and caches may be half-filled; a clean restart by Kubernetes or systemd is safer than a zombie that still answers health checks. Catching OOM in application code is almost never right; let it reach the process boundary.'],
      c: ['key', 'HeapDumpOnOutOfMemoryError + ExitOnOutOfMemoryError: capture the evidence, then restart cleanly.'], on: ['heap'], o: { mem: { c: ['-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps', '-XX:+ExitOnOutOfMemoryError', 'MAT → dominator tree → HashMap$Node[] retained 1.8 GB by SessionRegistry'], hl: [2] } }, note: 'jcmd 4242 GC.heap_dump /tmp/app.hprof', m: ['1', 'heap', '2'] },
    { tag: 'CONCEPT', n: 'Native OOMs', h: 'Metaspace, threads and direct buffers live outside the heap',
      p: ['**Metaspace** holds class metadata in native memory and is unlimited by default. It fills when classes are generated without end (runaway dynamic proxies, a scripting engine compiling a class per request) or when **class loaders leak** across hot redeploys in an application server, so old versions of every class stay loaded. Cap it with `-XX:MaxMetaspaceSize` to fail early, and look for the loader that should have been collected.',
        '**Native threads**: every platform thread reserves its stack (≈ 1 MB) outside the heap, and the OS caps thread counts. A thread per request at 10 000 concurrent requests hits that wall; the fixes are bounded pools or virtual threads (Java 21), which are not OS threads. **Direct buffers** are freed only when their owning `ByteBuffer` is collected, so a busy NIO server with a large heap and few GCs can run out; set `-XX:MaxDirectMemorySize` and reuse buffers.'],
      c: ['tip', '“unable to create native thread” at high load is the classic case for bounded pools or virtual threads.'], on: ['meta'], bad: ['meta'], v: 'Java 21: virtual threads', o: { mem: { c: ['Metaspace: classes × loaders (leaked loader keeps all its classes)', 'threads: N × ≈1 MB stack + OS limit', 'direct buffers: freed only when the ByteBuffer is GC’d'], hl: [1] } }, note: 'Executors.newVirtualThreadPerTaskExecutor()   // no OS thread per task', m: ['3', 'native', '2'] },
    { tag: 'THEORY', n: 'Helpful NPEs', h: 'Theory: Java 14’s helpful NullPointerException messages (JEP 358)',
      p: ['Before Java 14 an NPE in `a.b().c().d()` said only the line number, leaving you to guess which reference was null. JEP 358 makes the JVM analyse the failing bytecode and build a message: `Cannot invoke "String.length()" because "Main.name" is null`, or `Cannot read field "city" because the return value of "Customer.getAddress()" is null`, or `Cannot load from int array because "Main.data" is null`. Enabled by default since Java 15.',
        'Fields and method return values are always named. **Local variables** and parameters are named only if the class was compiled with `-g` (or `-parameters` for parameters); otherwise you see `"<local4>"`, the slot number. Maven and Gradle compile with debug information by default, so production code usually shows real names. The message is computed lazily, only when `getMessage()` is called, so it costs nothing for NPEs that are caught silently.'],
      c: ['key', 'Read the “because …” part: it names the exact null expression, so most NPEs are diagnosable from the log line alone.'], on: ['npe'], v: 'Java 14', o: { mem: { c: ['Cannot invoke "String.length()" because "Main.name" is null', 'Cannot read field "city" because the return value of "Customer.getAddress()" is null', 'local without -g → because "<local4>" is null'], hl: [1] } }, note: '-XX:-ShowCodeDetailsInExceptionMessages   // turns them off (default on since 15)', m: ['1', '—', '0'] },
    { tag: 'CONCEPT', n: 'Hidden NPEs', h: 'Where NPEs hide: unboxing, switch, map lookups, string concatenation is safe',
      p: ['**Auto-unboxing**: `int qty = stock.get("pen");` throws when the key is absent, because `null.intValue()` is called invisibly; the message says `Cannot invoke "java.lang.Integer.intValue()"`. **switch on a null** String or enum throws (before Java 21’s `case null`). **Enhanced for** over a null collection, `synchronized (null)`, `throw null`, and calling a method on the result of `map.get` all do too.',
        'Not everything null is fatal: string concatenation prints `"null"`, `String.valueOf(null obj)` returns `"null"`, `instanceof` on null is `false`, and `Objects.equals(a, b)` handles nulls. Prevention habits: return `Optional` or empty collections instead of null, use `getOrDefault`, write `"ACTIVE".equals(status)`, validate with `requireNonNull` at entry, and annotate with `@Nullable` (JSpecify) so tools like NullAway can check.'],
      c: ['warn', '`int x = map.get(k)` hides an NPE in the unboxing; use getOrDefault or Integer.'], on: ['npe'], bad: ['npe'], o: { mem: { c: ['int qty = stock.get("pen");   // NPE in Integer.intValue()', 'switch (status) { … }   // NPE if status == null (unless case null, Java 21)', '"null" + x  ·  x instanceof T → false  ·  Objects.equals → safe'], hl: [0] } }, note: 'int qty = stock.getOrDefault("pen", 0);   ·   if ("ACTIVE".equals(status))', m: ['6', '—', '0'] },
    { tag: 'CONCEPT', n: 'Init failures', h: '`ExceptionInInitializerError`, then `NoClassDefFoundError: Could not initialize class`',
      p: ['If a static initialiser throws (a `static final int PORT = Integer.parseInt(System.getenv("PORT"))` with the variable missing), the first use of the class gets `ExceptionInInitializerError` whose cause is the real exception. The class is then marked **erroneous**, and every later use anywhere in the JVM gets `NoClassDefFoundError: Could not initialize class Config`, without the original cause (Java 17+ adds it as a chained `ExceptionInInitializerError` with a short summary).',
        'So the log line people see first is often the misleading `NoClassDefFoundError`, minutes after startup; the real cause is in the **first** occurrence. A related family, `LinkageError`s such as `NoSuchMethodError` and `IncompatibleClassChangeError`, comes from **dependency version conflicts**: code compiled against library 2.x runs with 1.x on the classpath. `mvn dependency:tree` or `gradle dependencies` finds the duplicate.'],
      c: ['tip', 'NoClassDefFoundError “Could not initialize class” means: search the log for the first ExceptionInInitializerError.'], on: ['meta'], bad: ['meta'], o: { mem: { c: ['1st use: ExceptionInInitializerError, cause NumberFormatException', 'class Config marked erroneous', '2nd use: NoClassDefFoundError: Could not initialize class Config'], hl: [2] } }, note: 'NoSuchMethodError: \'void com.lib.Client.send(java.lang.String)\'   // compiled vs runtime version mismatch', m: ['3', '1', '0'] },
    { tag: 'TRADE-OFF', n: 'Catch or not', h: 'Trade-off: which errors may you catch?',
      p: ['`StackOverflowError`: catching it at a request boundary is acceptable; the stack has unwound, so the thread is fine, but anything the recursion was mutating may be inconsistent. `OutOfMemoryError`: almost never; the handler may itself fail to allocate, and other threads may already be broken. `AssertionError`: test frameworks catch it by design. `LinkageError`: plugin loaders catch it to skip a broken plugin.',
        'The common thread is that only code that can **discard** the affected state may catch an Error: a request that is thrown away, a plugin that is unloaded, a test that is reported. Server frameworks catch `Throwable` at the very top of a worker loop for exactly this reason, log it, and continue with a fresh request. Business code catching `Error` or `Throwable` is a review red flag.'],
      c: ['warn', 'Catch an Error only where all the state it might have corrupted is thrown away.'], on: ['stack', 'heap'], o: { mem: { c: ['SOE: OK at a request boundary', 'OOM: let it exit (ExitOnOutOfMemoryError)', 'AssertionError: test frameworks · LinkageError: plugin loaders'], hl: [1] } }, note: 'catch (StackOverflowError e) { return badRequest("document nested too deeply"); }', m: ['4', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: errors questions with sharp answers',
      p: ['“StackOverflowError vs OutOfMemoryError?” SOE: one thread’s stack is full, usually unbounded recursion; OOM: an allocation failed in the heap or a native area. “How do you debug an OOM?” Read the message to find the region, take a heap dump (`HeapDumpOnOutOfMemoryError` or `jcmd`), open the dominator tree in MAT, compare GC logs for leak versus undersizing.',
        '“What are helpful NPE messages?” Java 14’s JEP 358: the message names the null expression. “Can you catch an OOM?” Technically yes, practically no. “What is `NoClassDefFoundError: Could not initialize class`?” A previous static initialiser failure. “How can a JPA entity cause SOE?” Bidirectional relations with generated `toString`/`equals`/`hashCode` or JSON serialisation.'],
      c: ['tip', 'For every error, name the region, the top two causes and the first diagnostic step.'], on: ['stack', 'heap', 'meta', 'npe'], note: 'SOE → recursion · OOM → region from message → heap dump → MAT dominator tree', m: ['6', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: errors you meet in practice',
      p: ['StackOverflowError means unbounded or input-sized recursion: iterate or use an explicit stack. OutOfMemoryError’s message names the region; heap problems need a dump, native ones need limits on classes, threads or buffers. Helpful NPEs name the null expression. A failed static initialiser shows up first as ExceptionInInitializerError, later as NoClassDefFoundError.',
        'That completes exceptions. Next module: generics, starting with generic classes, methods and inference.'],
      c: ['key', 'Read the message, map it to the region, then take the region’s first diagnostic step.'], on: ['stack', 'heap', 'meta', 'npe'],
      table: { head: ['Error / message', 'Region', 'Usual cause', 'First step'], rows: [['StackOverflowError', 'thread stack', 'recursion, cyclic toString', 'read repeating frames'], ['OOM: Java heap space', 'heap', 'leak or undersized', 'heap dump + GC log'], ['OOM: GC overhead limit', 'heap', 'nearly full heap', 'same as heap space'], ['OOM: Metaspace', 'native', 'class/loader leak', 'class histogram, loaders'], ['OOM: native thread', 'native/OS', 'too many threads', 'thread dump, pools / virtual threads'], ['NPE (helpful)', '—', 'null reference', 'read the “because …”'], ['NoClassDefFoundError: Could not initialize', 'class init', 'static init failed', 'find first EIIE']] },
      note: 'region → cause → evidence', m: ['7', '4', '3'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'StackOverflowError and its iterative fix, an OOM message, and helpful NPE messages.', local: 'StackOverflowError and exception messages behave differently in the browser JVM', noviz: true, src: `static long sumRec(int n) { return n == 0 ? 0 : n + sumRec(n - 1); }
static long sumLoop(int n) { long t = 0; for (int i = 1; i <= n; i++) t += i; return t; }
static int depth;
static void dive() { depth++; dive(); }

static String name;                       // null
static int[] data;                        // null
static Map<String, Integer> stock = new HashMap<>();
static String findEmail(int id) { return null; }

try {
    System.out.println(sumRec(1_000_000));
} catch (StackOverflowError e) {
    System.out.println("recursive sum: StackOverflowError");
}
System.out.println("loop sum: " + sumLoop(1_000_000));
try { dive(); } catch (StackOverflowError e) { System.out.println("depth over 1000: " + (depth > 1000)); }

try {
    long[] huge = new long[Integer.MAX_VALUE];
} catch (OutOfMemoryError e) {
    System.out.println("OOM: " + e.getMessage());
}

List<Runnable> npes = List.of(
    () -> System.out.println(name.length()),
    () -> System.out.println(data[0]),
    () -> { int qty = stock.get("pen"); },
    () -> System.out.println(findEmail(7).toLowerCase()));
for (Runnable r : npes) {
    try { r.run(); } catch (NullPointerException e) { System.out.println("NPE: " + e.getMessage()); }
}
System.out.println("safe: " + stock.getOrDefault("pen", 0) + " " + ("x" + name) + " " + Objects.equals(name, null));`, out: `recursive sum: StackOverflowError
loop sum: 500000500000
depth over 1000: true
OOM: Requested array size exceeds VM limit
NPE: Cannot invoke "String.length()" because "Main.name" is null
NPE: Cannot load from int array because "Main.data" is null
NPE: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
NPE: Cannot invoke "String.toLowerCase()" because the return value of "Main.findEmail(int)" is null
safe: 0 xnull true` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A failing static initialiser: ExceptionInInitializerError first, NoClassDefFoundError afterwards; and a cyclic toString.', src: `import java.util.*;

class Config {
    static final int PORT = Integer.parseInt("80x");   // fails during class initialisation
    static int port() { return PORT; }
}

class Customer {
    final String name;
    final List<Order> orders = new ArrayList<>();
    Customer(String name) { this.name = name; }
    @Override public String toString() { return "Customer(" + name + ", " + orders + ")"; }
}

class Order {
    final int id;
    final Customer customer;
    Order(int id, Customer c) { this.id = id; this.customer = c; c.orders.add(this); }
    @Override public String toString() { return "Order(" + id + ")"; }   // does NOT print customer
}

public class Main {
    public static void main(String[] args) {
        for (int attempt = 1; attempt <= 2; attempt++) {
            try {
                System.out.println(Config.port());
            } catch (Throwable t) {
                String cause = t.getCause() == null ? "-" : t.getCause().getClass().getSimpleName();
                System.out.println("attempt " + attempt + ": " + t.getClass().getSimpleName() + ", cause " + cause);
            }
        }
        Customer ann = new Customer("Ann");
        new Order(1, ann);
        new Order(2, ann);
        System.out.println(ann);   // safe: Order.toString breaks the cycle
    }
}`, out: `attempt 1: ExceptionInInitializerError, cause NumberFormatException
attempt 2: NoClassDefFoundError, cause ExceptionInInitializerError
Customer(Ann, [Order(1), Order(2)])` },
  ],
  quiz: [
    ['Which OOM is NOT fixed by raising -Xmx?', ['Java heap space', 'GC overhead limit exceeded', 'unable to create native thread'], 2, 'Threads live in native memory; a bigger heap leaves less for them.'],
    ['Since which Java version do NPE messages name the null expression?', ['Java 8', 'Java 14', 'Java 21'], 1, 'JEP 358, on by default since Java 15.'],
    ['What does `NoClassDefFoundError: Could not initialize class X` usually mean?', ['X.class is missing', 'X’s static initialiser failed earlier', 'X is abstract'], 1, 'Look for the first ExceptionInInitializerError.'],
  ],
  cheat: ['SOE: per-thread stack (-Xss, ≈1 MB); recursion depth varies; no tail-call elimination.', 'Fix SOE: loop or ArrayDeque; break cyclic toString/equals/JSON (@ToString.Exclude, @JsonBackReference).', 'OOM message = region: heap space / GC overhead / Metaspace / array size / native thread / direct buffer.', 'Heap: leak vs undersized via GC logs; containers → MaxRAMPercentage.', '-XX:+HeapDumpOnOutOfMemoryError + ExitOnOutOfMemoryError; jcmd GC.heap_dump; MAT dominator tree.', 'Helpful NPE (14): “because …” names the null; locals need -g, else <localN>.', 'Hidden NPEs: unboxing map.get, switch on null, for over null; use getOrDefault, "lit".equals(x).', 'EIIE first, then NoClassDefFoundError “Could not initialize class”; NoSuchMethodError = version conflict.'],
}),
};
