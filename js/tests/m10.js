export default {
'exception-hierarchy': [
  ['m', 'What is the root class of everything that can be thrown in Java?', ['Exception', 'Error', 'Throwable', 'Object'], 2, '`throw` accepts only Throwable and its subclasses; Exception and Error are its two main branches.'],
  ['m', 'Which rule decides whether an exception class is checked?', ['Whether it is declared in java.lang', 'Whether it has a message', 'Whether it is annotated @Checked', 'Whether it extends RuntimeException or Error (unchecked) or not (checked)'], 3, 'JLS 11.1.1: RuntimeException, Error and their subclasses are unchecked; every other Throwable is checked.'],
  ['m', 'Which of these is an unchecked exception?', ['IOException', 'SQLException', 'IllegalStateException', 'InterruptedException'], 2, 'IllegalStateException extends RuntimeException; the other three extend Exception directly or via IOException.'],
  ['m', 'Who enforces the catch-or-declare rule for checked exceptions?', ['The JVM bytecode verifier', 'The class loader', 'The garbage collector', 'The Java compiler (javac) only'], 3, 'The throws clause is metadata; the JVM will throw any Throwable from any method.'],
  ['m', '`class MyFail extends Throwable {}`: is `MyFail` checked?', ['Yes: it is neither a RuntimeException nor an Error', 'No: only Exception subclasses can be checked', 'It does not compile', 'Only if it has a cause'], 0, 'Any Throwable outside the RuntimeException and Error subtrees is checked, even one extending Throwable directly.'],
  ['m', 'What is `NumberFormatException`’s direct superclass?', ['RuntimeException', 'Exception', 'ArithmeticException', 'IllegalArgumentException'], 3, 'NumberFormatException extends IllegalArgumentException, so catch (IllegalArgumentException e) also catches it.'],
  ['m', 'What kind of Throwable is `NoClassDefFoundError`?', ['A checked Exception', 'A RuntimeException', 'An Error (a LinkageError)', 'A ReflectiveOperationException'], 2, 'It signals that a class available at compile time is missing at run time; it extends LinkageError extends Error.'],
  ['m', 'What kind of Throwable is `ClassNotFoundException`?', ['A checked exception (ReflectiveOperationException)', 'An Error', 'A RuntimeException', 'An IOException'], 0, 'It is thrown by Class.forName and class loaders when a class requested by name is not found; it is checked.'],
  ['m', 'Which statement about an overriding method is true?', ['It must declare the same throws clause', 'It may declare broader checked exceptions', 'It may not declare any unchecked exceptions', 'It may declare the same or narrower checked exceptions, or none'], 3, 'Callers using the supertype must still be able to handle everything; unchecked exceptions are unrestricted.'],
  ['m', 'What does `try { int x = 1; } catch (java.io.IOException e) { }` do?', ['Compile error: IOException is never thrown in the try body', 'Compiles and runs', 'Throws IOException', 'Compiles with a warning'], 0, 'Catching a checked exception that the try body cannot throw is a compile error; catch (Exception e) would be allowed.'],
  ['m', 'When is an exception’s stack trace captured?', ['When it is constructed (fillInStackTrace in the constructor)', 'When it is thrown', 'When it is caught', 'When printStackTrace is called'], 0, 'An exception built in a factory method shows the factory as its top frame, regardless of where it is thrown.'],
  ['m', 'What happens when no frame in a thread has a matching handler?', ['The exception is silently dropped', 'The JVM restarts the thread', 'The thread’s UncaughtExceptionHandler runs; the default prints the trace and the thread ends', 'The exception is converted to an Error'], 2, 'The handler chain is thread, thread group, then default; the default one prints “Exception in thread …”.'],
  ['m', 'Why should application code usually not catch `OutOfMemoryError`?', ['It cannot be caught', 'It is checked', 'It is deprecated', 'The heap is nearly full, so the handler may fail too, and the state may be inconsistent'], 3, 'Errors signal conditions the application cannot reliably recover from; log at the top level and let the process restart.'],
  ['m', 'Which exception does `List.of(1, 2).add(3)` throw?', ['IllegalStateException', 'ArrayStoreException', 'ConcurrentModificationException', 'UnsupportedOperationException'], 3, 'List.of returns an unmodifiable list; mutators throw UnsupportedOperationException.'],
  ['m', 'Why is `catch (Exception e)` around a file read risky?', ['It does not catch IOException', 'It is a compile error', 'It also catches unchecked bugs such as NPE and reports them as file problems', 'It catches Errors too'], 2, 'RuntimeException extends Exception, so programming errors are swallowed and misreported.'],
  ['m', 'Which Java 8 class lets a lambda wrap an `IOException` as unchecked?', ['UncheckedIOException', 'RuntimeIOException', 'IOError', 'WrappedException'], 0, 'java.io.UncheckedIOException (Java 8) wraps an IOException; Files.lines streams use it.'],
  ['m', 'What does the JVM consult to find a handler inside a method?', ['The constant pool', 'The method’s exception table (from, to, target, type rows)', 'The throws clause', 'The stack map table'], 1, 'Each row covers a bytecode range and a catch type; finally blocks compile into catch-all rows.'],
  ['m', 'In a trace with several `Caused by:` sections, which usually names the root problem?', ['The first line', 'The last “Caused by:”', 'The line with the most frames', 'The “... n more” line'], 1, 'Each wrapper adds context above; the deepest cause is the original failure.'],
  ['m', 'Why can a generic method like `<E extends Throwable> void sneaky(Throwable t) throws E` throw an IOException without declaring it?', ['E is inferred as RuntimeException at the call site and the JVM does not check throws', 'IOException becomes unchecked inside generics', 'The cast converts it to RuntimeException', 'It cannot: it fails at run time'], 0, 'The cast to E is unchecked (erased), so the real IOException propagates though the compiler thinks it is a RuntimeException.'],
  ['m', 'Which is the best description of `IllegalStateException`?', ['A bad argument was passed', 'The object is not in a state that allows this call (e.g. already closed)', 'An index is out of range', 'A checked I/O failure'], 1, 'IllegalArgumentException blames the argument; IllegalStateException blames the object’s current state.'],
  ['o', `Throwable t = new java.io.FileNotFoundException("x");
System.out.println(t instanceof Exception);
System.out.println(t instanceof RuntimeException);`, ['true\nfalse', 'true\ntrue', 'false\nfalse', 'false\ntrue'], 0, 'FileNotFoundException → IOException → Exception; it is not a RuntimeException.'],
  ['o', `Throwable t = new StackOverflowError();
System.out.println(t instanceof Exception);
System.out.println(t instanceof Error);`, ['true\nfalse', 'false\ntrue', 'true\ntrue', 'false\nfalse'], 1, 'StackOverflowError → VirtualMachineError → Error; Errors are not Exceptions.'],
  ['o', `Class<?> c = NumberFormatException.class;
int depth = 0;
while (c != Throwable.class) { c = c.getSuperclass(); depth++; }
System.out.println(depth);`, ['3', '2', '4', '5'], 2, 'NumberFormatException → IllegalArgumentException → RuntimeException → Exception → Throwable: 4 steps.'],
  ['o', `try {
    Integer.parseInt("x1");
    System.out.println("A");
} catch (IllegalArgumentException e) {
    System.out.println("B");
}
System.out.println("C");`, ['A\nC', 'C', 'B\nC', 'B'], 2, 'NumberFormatException is an IllegalArgumentException, so the catch runs, then execution continues after the try.'],
  ['o', `Exception e = new IllegalStateException("closed");
System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());`, ['Exception: closed', 'IllegalStateException: closed', 'IllegalStateException', 'closed'], 1, 'getClass() is the runtime class; the static type Exception does not matter.'],
  ['o', `Exception e = new RuntimeException("outer", new java.io.IOException("inner"));
System.out.println(e.getCause().getMessage());
System.out.println(e.getCause() instanceof RuntimeException);`, ['outer\nfalse', 'inner\ntrue', 'inner\nfalse', 'null\nfalse'], 2, 'The cause is the IOException passed to the constructor; it is checked, not a RuntimeException.'],
  ['o', `static Exception make() { return new Exception("m"); }
Exception e = make();
System.out.println(e.getStackTrace()[0].getMethodName());`, ['main', 'make', '<init>', 'fillInStackTrace'], 1, 'The trace is captured in the constructor, called inside make(), so make is the top frame.'],
  ['o', `static void c() { throw new IllegalStateException("c"); }
static void b() { c(); System.out.println("b done"); }
try { b(); } catch (IllegalStateException e) { System.out.println("caught " + e.getMessage()); }
System.out.println("end");`, ['b done\ncaught c\nend', 'caught c\nend', 'caught c\nb done\nend', 'end'], 1, 'The throw pops c and b; the print in b never runs. main catches it and continues.'],
  ['o', `try {
    Object o = "text";
    Integer i = (Integer) o;
    System.out.println(i);
} catch (RuntimeException e) {
    System.out.println(e.getClass().getSimpleName());
}`, ['ClassCastException', 'IllegalArgumentException', 'text', 'RuntimeException'], 0, 'Casting a String to Integer fails at run time with ClassCastException, a RuntimeException.'],
  ['o', `try {
    List.of("a").set(0, "b");
} catch (UnsupportedOperationException e) {
    System.out.println("immutable");
} catch (RuntimeException e) {
    System.out.println("runtime");
}`, ['runtime', 'immutable\nruntime', 'b', 'immutable'], 3, 'The first matching catch wins; UnsupportedOperationException is caught by the first clause only.'],
  ['o', `try {
    Iterator<String> it = new ArrayList<String>().iterator();
    it.next();
} catch (NoSuchElementException e) {
    System.out.println("NSEE " + (e instanceof RuntimeException));
}`, ['NSEE false', 'NSEE true', 'nothing printed', 'null'], 1, 'next() on an exhausted iterator throws NoSuchElementException, a RuntimeException.'],
  ['o', `Throwable[] ts = { new InterruptedException(), new ArithmeticException(), new AssertionError() };
int checked = 0;
for (Throwable t : ts) if (!(t instanceof RuntimeException) && !(t instanceof Error)) checked++;
System.out.println(checked);`, ['0', '2', '3', '1'], 3, 'Only InterruptedException is checked; ArithmeticException is runtime, AssertionError is an Error.'],
  ['t', 'Explain the difference between checked and unchecked exceptions, and how the compiler decides which is which.', 'A checked exception is any Throwable that is not a RuntimeException or an Error (or a subclass of those). For checked ones, javac enforces catch-or-declare: every method that can throw one must catch it or list it in its throws clause, and so on up the call chain. RuntimeException, Error and their subclasses are unchecked and need neither.\nThe decision is purely structural: walk the superclass chain. IOException → Exception → Throwable is checked; NumberFormatException → IllegalArgumentException → RuntimeException is unchecked. The JVM does not enforce any of this: it is a compile-time contract, which is why Kotlin ignores it and why tricks like sneaky throw work.'],
  ['t', 'What is the difference between Error and Exception? Should you ever catch an Error?', 'Exception and its subclasses represent conditions an application might reasonably handle: a missing file, a closed connection, a bad argument. Error represents serious problems in the JVM or the environment, such as OutOfMemoryError, StackOverflowError, NoClassDefFoundError or ExceptionInInitializerError; the Javadoc says a reasonable application should not try to catch them.\nYou may catch one at a boundary: a top-level handler that logs and exits, a server worker loop that must survive one bad request, or a test framework catching AssertionError. Catching it around a single call and continuing is dangerous because the heap or class state may be broken, and the handler itself might fail (an OOM handler that allocates).'],
  ['t', 'Walk through what the JVM does when a method executes `throw new IOException()` and no handler exists in that method.', 'First the constructor runs and fillInStackTrace records the current frames. Then athrow searches the current method’s exception table for a row whose bytecode range covers the throwing instruction and whose type is IOException or a supertype. Finding none, the JVM pops the frame (its locals are discarded) and repeats the search in the caller at the call instruction.\nThis continues until a matching row is found, where the operand stack is cleared, the exception is pushed and control jumps to the handler. finally blocks run on the way because they are compiled as catch-all rows that rethrow. If the bottom of the stack is reached, the thread’s UncaughtExceptionHandler runs (default: print the trace) and the thread terminates; the JVM exits with status 1 if it was the last non-daemon thread.'],
  ['t', 'ClassNotFoundException versus NoClassDefFoundError: what is the difference and when do you see each?', 'ClassNotFoundException is a checked exception (a ReflectiveOperationException) thrown when code explicitly asks for a class by name, with Class.forName, ClassLoader.loadClass or similar, and no loader can find it. Typical cause: a JDBC driver or plugin jar missing from the classpath, or a typo in a configured class name.\nNoClassDefFoundError is an Error thrown when the JVM tries to link a class that was present at compile time but is now missing, or whose static initialiser already failed (the first failure is ExceptionInInitializerError, later uses give NoClassDefFoundError: Could not initialize class X). Typical causes: dependency version conflicts, a jar dropped from the runtime classpath, or a static block that threw.'],
  ['t', 'Why does the overriding rule forbid an override from declaring broader checked exceptions?', 'Callers often hold a reference typed as the supertype. If Reader.read() declares only IOException, a caller wrote catch (IOException e) and nothing else; if a subclass override could throw SQLException, that checked exception would reach code the compiler had promised was safe, breaking the substitution principle.\nSo an override may declare the same checked exceptions, narrower ones (FileNotFoundException instead of IOException), or none at all. Unchecked exceptions are not part of the contract and may be added freely. The same reasoning is why an interface method with no throws clause, like Runnable.run or Function.apply, cannot be implemented by a lambda that throws a checked exception.'],
  ['t', 'Make the case for and against checked exceptions. What rule would you use in a new codebase?', 'For: they make failure part of the method’s type, so the compiler reminds callers that I/O, timeouts or interruption can happen, and the documentation cannot go stale. For genuinely recoverable conditions such as InterruptedException or TimeoutException that nudge is useful.\nAgainst: they leak implementation details (a repository throwing SQLException), they force throws clauses through every layer, they encourage empty catch blocks, and they do not work with lambdas and streams because functional interfaces declare no exceptions. Spring, JPA and most modern libraries translate them into unchecked hierarchies. A practical rule: use checked only when the immediate caller can realistically recover; otherwise throw unchecked with a good message and cause.'],
  ['t', 'How do you read a long stack trace from a production log?', 'Start at the bottom-most “Caused by:” section: wrappers add context above, but the deepest cause is usually the original failure. In that section, read the first line (class and message) and then scan down to the first frame in your own package; that line number is where your code was when it failed.\nThen read upward to understand how the failure was translated, for example a FileNotFoundException wrapped into an IllegalStateException by a config loader. “... 12 more” means those frames are identical to the enclosing trace and were omitted. Remember the trace shows where the exception was constructed, which is normally but not always where it was thrown.'],
  ['t', 'What is a sneaky throw, and why is it considered dangerous?', 'A sneaky throw smuggles a checked exception out of a method that does not declare it. The classic form is a generic helper `<E extends Throwable> void sneaky(Throwable t) throws E { throw (E) t; }` called with E inferred as RuntimeException; the cast is erased, so the real checked exception propagates. Lombok’s @SneakyThrows generates the same thing. It works because the JVM never checks throws clauses.\nIt is dangerous because callers lose the ability to handle the exception by type: javac rejects catch (IOException e) around the call since the method “cannot” throw it, so callers must catch Exception and test instanceof. It also hides failure modes from readers. Use it only where nobody would handle the exception anyway, such as tests.'],
  ['t', 'Name the common unchecked exceptions and what each usually tells you about the bug.', 'NullPointerException: a reference was null where an object was required. IllegalArgumentException (and its child NumberFormatException): a caller passed an invalid value. IllegalStateException: the object is in the wrong state for the call, e.g. a closed resource or an iterator remove() before next(). IndexOutOfBoundsException: an off-by-one or bad index.\nClassCastException: a wrong assumption about a runtime type. ArithmeticException: integer division by zero. UnsupportedOperationException: mutating an unmodifiable collection or calling an unimplemented optional method. ConcurrentModificationException: a collection changed during iteration. NoSuchElementException: next() or Optional.get() with nothing left. All are signs to fix code rather than catch.'],
  ['t', 'Is InterruptedException checked, and what must code that catches it do?', 'Yes. InterruptedException extends Exception directly, so Thread.sleep, Object.wait, BlockingQueue.take and Future.get force callers to catch or declare it. It is thrown when another thread calls interrupt() on a thread that is blocked in one of those methods, and throwing it clears the thread’s interrupted flag.\nThe catcher therefore holds the only record that someone asked the thread to stop. It must either propagate it (declare throws InterruptedException) or restore the flag with Thread.currentThread().interrupt() and then stop the current work, so that code higher up, such as an executor shutting down, sees the request. Swallowing it with an empty catch is a classic bug that makes threads impossible to cancel.'],
  ['c', 'Classify throwables', 'Write `class Classify` with `static String kind(Throwable t)` returning `"checked"`, `"unchecked"` or `"error"`: `"error"` for any `Error`, `"unchecked"` for any `RuntimeException`, and `"checked"` for everything else (including direct `Throwable` subclasses).', `class Classify {
    static String kind(Throwable t) {
        if (t instanceof Exception) return "checked";
        return "unchecked";
    }
}`, `checkEq("checked", Classify.kind(new java.io.IOException()), "IOException");
checkEq("unchecked", Classify.kind(new IllegalStateException()), "IllegalStateException");
checkEq("unchecked", Classify.kind(new NumberFormatException()), "NumberFormatException");
checkEq("error", Classify.kind(new StackOverflowError()), "StackOverflowError");
checkEq("error", Classify.kind(new AssertionError()), "AssertionError");
checkEq("checked", Classify.kind(new InterruptedException()), "InterruptedException");
checkEq("checked", Classify.kind(new Throwable()), "plain Throwable");`, `class Classify {
    static String kind(Throwable t) {
        if (t instanceof Error) return "error";
        if (t instanceof RuntimeException) return "unchecked";
        return "checked";
    }
}`],
  ['c', 'Superclass chain', 'Write `class Chain` with `static String of(Class<?> c)` returning the simple names from `c` up to and including `Throwable`, joined with `" > "`. Example: `Chain.of(java.io.IOException.class)` → `"IOException > Exception > Throwable"`. Also write `static int depth(Class<?> c)` = number of `getSuperclass()` steps from `c` to `Throwable` (0 for `Throwable` itself).', `class Chain {
    static String of(Class<?> c) {
        return c.getSimpleName();
    }
    static int depth(Class<?> c) {
        return 0;
    }
}`, `checkEq("IOException > Exception > Throwable", Chain.of(java.io.IOException.class), "IOException chain");
checkEq("Throwable", Chain.of(Throwable.class), "Throwable alone");
checkEq("StackOverflowError > VirtualMachineError > Error > Throwable", Chain.of(StackOverflowError.class), "SOE chain");
checkEq(4, Chain.depth(NumberFormatException.class), "NFE depth");
checkEq(0, Chain.depth(Throwable.class), "Throwable depth");
checkEq(2, Chain.depth(RuntimeException.class), "RTE depth");`, `class Chain {
    static String of(Class<?> c) {
        StringBuilder sb = new StringBuilder(c.getSimpleName());
        while (c != Throwable.class) {
            c = c.getSuperclass();
            sb.append(" > ").append(c.getSimpleName());
        }
        return sb.toString();
    }
    static int depth(Class<?> c) {
        int d = 0;
        while (c != Throwable.class) { c = c.getSuperclass(); d++; }
        return d;
    }
}`],
  ['c', 'Safe port parser', 'Write `class Ports` with `static int parse(String s, int fallback)` that returns the port number in `s` (trimmed), or `fallback` when `s` is null, not a number, or outside 1..65535. Catch only `NumberFormatException`; do not catch `Exception`.', `class Ports {
    static int parse(String s, int fallback) {
        return Integer.parseInt(s);
    }
}`, `checkEq(8080, Ports.parse("8080", 80), "plain");
checkEq(443, Ports.parse("  443 ", 80), "trimmed");
checkEq(80, Ports.parse("80x", 80), "not a number");
checkEq(80, Ports.parse(null, 80), "null");
checkEq(80, Ports.parse("70000", 80), "too big");
checkEq(80, Ports.parse("0", 80), "zero");
checkEq(1, Ports.parse("1", 80), "min");`, `class Ports {
    static int parse(String s, int fallback) {
        if (s == null) return fallback;
        try {
            int p = Integer.parseInt(s.trim());
            return (p >= 1 && p <= 65535) ? p : fallback;
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}`],
],
'try-catch-finally': [
  ['m', 'What does `static int f() { try { return 1; } finally { return 2; } }` return?', ['1', 'It does not compile', 'It throws', '2'], 3, 'The finally block’s return replaces the pending return of 1.'],
  ['m', 'How many catch clauses run when an exception matches two of them?', ['All matching ones, top to bottom', 'The most specific one, wherever it is', 'None: it is ambiguous', 'Only the first one whose type matches'], 3, 'Catch clauses are tested in order and only the first assignable one runs.'],
  ['m', 'What happens with `catch (Exception e) {…} catch (IOException e) {…}`?', ['Compile error: IOException has already been caught', 'Both run', 'Only the IOException clause runs for IOExceptions', 'A warning only'], 0, 'A subclass clause after its superclass is unreachable, which javac rejects.'],
  ['m', 'What is the static type of `e` in `catch (FileNotFoundException | TimeoutException e)`?', ['Object', 'FileNotFoundException', 'Throwable', 'Exception (their least upper bound)'], 3, 'The multi-catch parameter has the least upper bound of the alternatives.'],
  ['m', 'Which multi-catch is a compile error?', ['catch (IOException | SQLException e)', 'catch (IllegalStateException | IllegalArgumentException e)', 'catch (TimeoutException | InterruptedException e)', 'catch (IOException | FileNotFoundException e)'], 3, 'FileNotFoundException is a subclass of IOException, so the alternatives overlap.'],
  ['m', 'Can you assign a new value to a multi-catch parameter?', ['Yes, like any local', 'Only to null', 'Only inside a nested try', 'No: it is implicitly final'], 3, 'Multi-catch parameters are implicitly final.'],
  ['m', 'In which case does `finally` not run?', ['The try block executes return', 'The catch block throws', 'The try block calls System.exit(0)', 'The try block executes break'], 2, 'System.exit stops the JVM; finally blocks do not run (shutdown hooks do).'],
  ['m', 'How does javac compile a finally block?', ['As a copy on each exit path plus an `any` exception-table handler that rethrows', 'With the jsr/ret instructions', 'As a separate method', 'As a shutdown hook'], 0, 'jsr/ret are forbidden in class files from version 51 (Java 7) on; javac inlines finally.'],
  ['m', '`int x = 1; try { return x; } finally { x = 10; }` returns?', ['1', '10', '11', 'It does not compile'], 0, 'The value of x is saved in a hidden local before finally runs.'],
  ['m', '`StringBuilder sb = new StringBuilder("a"); try { return sb; } finally { sb.append("z"); }` the caller sees?', ['"a"', 'null', 'A compile error', '"az"'], 3, 'The saved value is a reference; finally mutates the object it refers to.'],
  ['m', 'What happens to an exception from `try` when `finally` executes `return`?', ['It is rethrown after the return', 'It is attached as suppressed', 'It is discarded', 'It becomes the cause'], 2, 'An abrupt completion of finally replaces the pending throw; the exception is silently lost.'],
  ['m', 'The try body throws A; the finally block throws B. What propagates?', ['A, with B suppressed', 'Both', 'A; B is ignored', 'B; A is lost'], 3, 'Plain finally has no suppression; only try-with-resources attaches close failures as suppressed.'],
  ['m', 'Which compiler flag warns about `return` inside finally?', ['-Xlint:finally', '-Werror', '-g', '-parameters'], 0, 'javac -Xlint:finally reports “finally clause cannot complete normally”.'],
  ['m', 'What is precise rethrow (Java 7)?', ['Rethrowing keeps the original stack trace', 'Catching Exception and rethrowing an effectively final parameter lets the method declare only the checked types the try can throw', 'A way to rethrow checked exceptions as unchecked', 'Rethrowing from finally'], 1, 'javac tracks which checked exceptions can reach the catch and uses that set instead of Exception.'],
  ['m', 'Precise rethrow stops working when…', ['the catch parameter is reassigned', 'the method is static', 'the exception has a cause', 'the try has a finally'], 0, 'Once e is assigned it could be any Exception, so the method must declare Exception.'],
  ['m', 'An exception is thrown inside a catch block. Which handlers can catch it?', ['Sibling catch clauses of the same try', 'Only an enclosing try statement', 'The same catch clause again', 'None: it is fatal'], 1, 'Sibling catches only cover the try body; the new exception propagates after finally runs.'],
  ['m', 'Where should `lock.lock()` go relative to the try/finally that unlocks?', ['Inside the try, first line', 'Inside finally', 'Before the try statement', 'After the try statement'], 2, 'If lock() failed inside try, finally would unlock a lock never acquired and mask the failure.'],
  ['m', 'What does entering a try block cost when nothing is thrown?', ['A full stack walk', 'Nothing: handlers live in the exception table', 'One allocation', 'A memory barrier'], 1, 'The cost is paid only on throw, mostly for capturing the stack trace.'],
  ['m', 'Why might a frequent production NPE be logged with no stack trace?', ['The logger truncates it', 'HotSpot’s OmitStackTraceInFastThrow replaced it with a preallocated exception', 'NPEs never have traces', 'The code used multi-catch'], 1, 'After many throws at the same site, C2 may reuse a trace-less exception; look for the first occurrence.'],
  ['m', 'Which is a legal try statement?', ['try { } alone', 'try { } finally { }', 'try { } catch { }', 'finally { } alone'], 1, 'A try needs at least one catch or a finally, unless it is a try-with-resources.'],
  ['o', `static int f() {
    try { return 1; }
    finally { System.out.println("f"); }
}
System.out.println(f());`, ['1\nf', 'f', 'f\n1', '1'], 2, 'finally prints during the return, before the caller prints the value.'],
  ['o', `static int f() {
    int x = 10;
    try { return x; }
    finally { x += 5; }
}
System.out.println(f());`, ['15', '10', '5', 'Compile error'], 1, 'The returned value was saved before finally changed x.'],
  ['o', `static int f() {
    try { throw new RuntimeException("x"); }
    finally { return 7; }
}
System.out.println(f());`, ['7', 'RuntimeException: x', '0', 'x'], 0, 'finally’s return discards the pending exception.'],
  ['o', `static List<String> f() {
    List<String> l = new ArrayList<>();
    try { l.add("a"); return l; }
    finally { l.add("b"); }
}
System.out.println(f());`, ['[a, b]', '[a]', '[b]', '[]'], 0, 'The saved reference points to the same list that finally mutates.'],
  ['o', `try {
    System.out.println("A");
    throw new IllegalStateException();
} catch (IllegalStateException e) {
    System.out.println("B");
} finally {
    System.out.println("C");
}
System.out.println("D");`, ['A\nC\nD', 'A\nB\nD', 'A\nB\nC', 'A\nB\nC\nD'], 3, 'catch handles it, finally runs, then execution continues after the statement.'],
  ['o', `for (int i = 0; i < 3; i++) {
    try {
        if (i == 1) break;
        System.out.print("t" + i + " ");
    } finally {
        System.out.print("f" + i + " ");
    }
}`, ['t0 f0 ', 't0 f0 t1 f1 ', 't0 f0 f1 ', 't0 f0 f1 t2 f2 '], 2, 'break still runs finally for i = 1, then leaves the loop.'],
  ['o', `try {
    try { throw new IllegalStateException("inner"); }
    finally { System.out.println("inner finally"); }
} catch (RuntimeException e) {
    System.out.println("outer caught " + e.getMessage());
}`, ['outer caught inner\ninner finally', 'inner finally\nouter caught inner', 'inner finally', 'outer caught inner'], 1, 'The inner finally runs first as the exception leaves the inner try.'],
  ['o', `try {
    try { throw new IllegalStateException("A"); }
    finally { throw new IllegalArgumentException("B"); }
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + " " + e.getSuppressed().length);
}`, ['B 0', 'A 1', 'B 1', 'A 0'], 0, 'B from finally replaces A; plain finally records no suppressed exceptions.'],
  ['o', `try {
    throw new java.io.FileNotFoundException("x");
} catch (java.io.FileNotFoundException | IllegalStateException e) {
    System.out.println(e instanceof java.io.IOException);
}`, ['false', 'Compile error', 'true', 'x'], 2, 'The runtime object is a FileNotFoundException, which is an IOException.'],
  ['o', `try {
    throw new IllegalStateException("first");
} catch (IllegalStateException e) {
    try {
        throw new RuntimeException("second", e);
    } catch (RuntimeException r) {
        System.out.println(r.getMessage() + " <- " + r.getCause().getMessage());
    }
}`, ['first <- second', 'second <- first', 'second', 'first'], 1, 'The new exception carries the first as its cause.'],
  ['o', `StringBuilder log = new StringBuilder();
try {
    log.append("1");
    Integer.parseInt("z");
    log.append("2");
} catch (NumberFormatException e) {
    log.append("3");
} finally {
    log.append("4");
}
System.out.println(log);`, ['1234', '124', '134', '34'], 2, 'parseInt throws before "2" is appended; catch then finally run.'],
  ['o', `static String f(int n) {
    try {
        if (n < 0) throw new IllegalArgumentException();
        return "ok";
    } catch (IllegalArgumentException e) {
        return "neg";
    } finally {
        System.out.print("[f]");
    }
}
System.out.println(f(-1) + f(1));`, ['neg[f]ok[f]', '[f]neg[f]ok', '[f][f]negok', 'negok'], 2, 'Both calls finish (printing [f]) before the concatenation is printed.'],
  ['t', 'State the rule that determines how a try/finally statement completes, and use it to explain why `try { return 1; } finally { return 2; }` returns 2.', 'When control leaves the try block (or a catch), the statement records a pending completion: return with a value, throw an exception, break or continue to a target, or normal completion. Then finally runs. If finally completes normally, the pending completion goes ahead. If finally completes abruptly (its own return, throw, break or continue), that action replaces the pending one.\nIn the example, the try records “return 1” (the value 1 is stored in a hidden local), then finally executes return 2, which is an abrupt completion, so it wins and the 1 is discarded. The same rule explains why a return in finally swallows an exception: the pending throw is replaced.'],
  ['t', 'When does a finally block not run?', 'finally runs for every way control leaves the try or catch: normal end, exception, return, break and continue. It does not run if the JVM stops before control leaves: System.exit or Runtime.halt called in the try or catch, a JVM crash, the process killed with SIGKILL, or a power loss.\nIt also does not run if control never leaves the try: an infinite loop, a deadlock, or a blocking call that never returns. A daemon thread that is inside a try when the last non-daemon thread ends is abandoned without running its finally. Shutdown hooks do run on System.exit, which is where last-chance cleanup belongs.'],
  ['t', 'How does javac implement finally in bytecode, and what does that imply?', 'The JVM has no finally construct. javac copies the finally block’s code onto every normal exit path of the try and each catch, before each return, break, continue and fall-through. It also adds an exception-table entry of type any covering the try and catch ranges; that handler stores the exception in a local, runs another copy of finally, and rethrows with athrow.\nImplications: the finally code may appear three or more times in the class file, so huge finally blocks bloat methods; a return value is computed and saved in a hidden local before the inlined finally runs, which explains the return puzzles. Old compilers used jsr/ret subroutines, which class files from Java 7 on may not contain.'],
  ['t', 'Explain multi-catch, its restrictions, and when you would not use it.', 'Multi-catch, added in Java 7, lets one handler cover several types: catch (FileNotFoundException | TimeoutException e). The compiler emits one handler and several exception-table rows, so there is no duplicated code. The parameter’s static type is the least upper bound of the alternatives, and the parameter is implicitly final.\nThe alternatives may not be related by subclassing, since that would be redundant. Do not use it when the types need different handling, for example retrying a timeout but failing fast on a missing file; then write separate clauses, specific types first. And do not replace it with catch (Exception e), which would also catch unchecked bugs.'],
  ['t', 'Why is an exception thrown from finally dangerous, and how did Java 7 address it?', 'If the try block throws exception A and the finally block then throws B (typically from close()), B becomes the completion of the statement and A is lost. A is usually the real problem, such as corrupt data, while B is a side effect, such as closing an already broken stream. The logs then point at the wrong thing.\nBefore Java 7 people wrapped close() in its own try/catch and ignored the failure, losing B instead. Java 7 introduced try-with-resources together with Throwable.addSuppressed: if the body throws A and close throws B, A propagates and B is attached to A as a suppressed exception, visible in the stack trace as “Suppressed:”. Nothing is lost.'],
  ['t', 'What is precise rethrow, and why is it useful?', 'Since Java 7, if a catch parameter is effectively final and the handler rethrows it with throw e, javac treats the thrown type as the set of checked exceptions the try body can actually throw, not the declared type of e. So you can write catch (Exception e) { log(e); throw e; } in a method declaring only throws FileNotFoundException, TimeoutException.\nIt is useful for cross-cutting handling such as logging, metrics or cleanup that is identical for all types, while still letting callers catch the precise checked types. It stops working if you assign to e, because then the compiler cannot know what it holds.'],
  ['t', 'Write the correct pattern for using a java.util.concurrent.locks.Lock, and explain each choice.', 'lock.lock(); try { criticalSection(); } finally { lock.unlock(); }. The acquire comes before try because if lock() itself failed inside the try, finally would call unlock() on a lock this thread does not hold, which throws IllegalMonitorStateException and hides the original failure.\nThe release is in finally so that it happens whether the critical section returns normally, returns early or throws; otherwise one exception would leave the lock held forever and deadlock every later caller. Lock is not AutoCloseable, so try-with-resources does not apply; some teams wrap it in a small AutoCloseable helper, but plain try/finally is the standard idiom.'],
  ['t', 'Why are exceptions considered expensive, and what can you do about it?', 'Entering a try block costs nothing; the cost is on throw. Constructing an exception calls fillInStackTrace, which walks every frame of the current thread, and framework stacks can be 100+ frames deep. Unwinding through JIT-compiled frames may also force deoptimisation. Thrown thousands of times per second this dominates CPU.\nMitigations: do not use exceptions for normal control flow or for validating mostly-bad input in hot loops (check first, e.g. with a regex or a tryParse helper); for genuine control-flow exceptions use the constructor with writableStackTrace = false or a preallocated instance. Be aware that HotSpot may already omit traces for hot implicit exceptions (OmitStackTraceInFastThrow).'],
  ['t', 'An exception is thrown inside a catch block of a try that also has finally. Describe exactly what happens.', 'The new exception becomes the pending completion of the try statement. The sibling catch clauses do not get a chance to handle it, because they only cover exceptions from the try body. The finally block then runs. If finally completes normally, the new exception propagates to the enclosing try or the caller; if finally throws or returns, that replaces it.\nThe original exception that the catch was handling is lost unless the new one was constructed with it as the cause, for example throw new DataException("load failed", e). That is why exception translation should always pass the cause: the stack trace then shows both, with “Caused by:”.'],
  ['t', 'Is it good practice to catch Exception in a try around a single method call? What should you do instead?', 'Usually not. catch (Exception e) also catches RuntimeExceptions, which are mostly programming errors: NPEs, index errors, class-cast errors. The handler was written for, say, a missing file, so it misreports bugs as expected failures and often hides their stack traces.\nCatch the narrowest checked types the call declares, or a multi-catch of the specific types that share handling. Let unchecked exceptions propagate to a boundary handler (request filter, thread run loop, message listener) that logs once with the full trace and turns the failure into a 500 response, a retry or a dead-letter message. That boundary is the one legitimate place for catch (Exception e).'],
  ['c', 'Cleanup log', 'Write `class Steps` with `static String run(int failAt)`. It appends `"open "`, then tries the three steps `"a "`, `"b "`, `"c "` in order; if the step number (1, 2 or 3) equals `failAt`, that step throws `IllegalStateException` instead of appending. A failure appends `"fail "` in a catch. Whatever happens, `"close"` is appended last (use finally). Return the log.', `class Steps {
    static String run(int failAt) {
        StringBuilder log = new StringBuilder("open ");
        log.append("a ").append("b ").append("c ");
        return log.toString();
    }
}`, `checkEq("open a b c close", Steps.run(0), "no failure");
checkEq("open fail close", Steps.run(1), "fail at a");
checkEq("open a fail close", Steps.run(2), "fail at b");
checkEq("open a b fail close", Steps.run(3), "fail at c");`, `class Steps {
    static String run(int failAt) {
        StringBuilder log = new StringBuilder("open ");
        try {
            String[] names = {"a ", "b ", "c "};
            for (int i = 1; i <= 3; i++) {
                if (i == failAt) throw new IllegalStateException("step " + i);
                log.append(names[i - 1]);
            }
        } catch (IllegalStateException e) {
            log.append("fail ");
        } finally {
            log.append("close");
        }
        return log.toString();
    }
}`],
  ['c', 'Fix the swallowed exception', 'The starter’s `Config.port(String s)` has a `return` in `finally` that swallows errors. Rewrite it: return `Integer.parseInt(s)`; if that throws `NumberFormatException`, throw `IllegalArgumentException` with message `"bad port: " + s` and the original as cause. Count every call (success or failure) in a `static int calls` field, using finally.', `class Config {
    static int calls = 0;
    static int port(String s) {
        int p = -1;
        try {
            p = Integer.parseInt(s);
        } finally {
            return p;
        }
    }
}`, `Config.calls = 0;
checkEq(8080, Config.port("8080"), "valid");
boolean threw = false;
try { Config.port("80x"); } catch (IllegalArgumentException e) {
    threw = true;
    checkEq("bad port: 80x", e.getMessage(), "message");
    check(e.getCause() instanceof NumberFormatException, "cause is the NumberFormatException");
}
check(threw, "invalid port must throw IllegalArgumentException");
checkEq(2, Config.calls, "both calls counted");`, `class Config {
    static int calls = 0;
    static int port(String s) {
        try {
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("bad port: " + s, e);
        } finally {
            calls++;
        }
    }
}`],
  ['c', 'First successful parse', 'Write `class Parse` with `static int firstInt(java.util.List<String> items)` that returns the first item that parses as an int (use `Integer.parseInt` and catch `NumberFormatException` per item), and `static int failures` counting how many items failed before success in the last call. If none parse, throw `java.util.NoSuchElementException`.', `class Parse {
    static int failures;
    static int firstInt(java.util.List<String> items) {
        return Integer.parseInt(items.get(0));
    }
}`, `checkEq(42, Parse.firstInt(List.of("x", "y", "42", "7")), "skips bad ones");
checkEq(2, Parse.failures, "two failures");
checkEq(7, Parse.firstInt(List.of("7")), "first is good");
checkEq(0, Parse.failures, "reset per call");
boolean threw = false;
try { Parse.firstInt(List.of("a", "b")); } catch (NoSuchElementException e) { threw = true; }
check(threw, "no ints -> NoSuchElementException");`, `class Parse {
    static int failures;
    static int firstInt(java.util.List<String> items) {
        failures = 0;
        for (String s : items) {
            try {
                return Integer.parseInt(s);
            } catch (NumberFormatException e) {
                failures++;
            }
        }
        throw new java.util.NoSuchElementException("no int in " + items);
    }
}`],
],
'try-with-resources': [
  ['m', 'Which interface must a type implement to be used in a try-with-resources header?', ['Closeable only', 'Disposable', 'Runnable', 'AutoCloseable (Closeable extends it)'], 3, 'Any AutoCloseable works; every Closeable is an AutoCloseable since Java 7.'],
  ['m', 'In which Java version did try-with-resources appear?', ['Java 5', 'Java 6', 'Java 8', 'Java 7'], 3, 'Java 7 (Project Coin) added try-with-resources and suppressed exceptions.'],
  ['m', 'In what order are resources closed in `try (A a = …; B b = …; C c = …)`?', ['A, B, C', 'Any order', 'Only C is closed', 'C, B, A'], 3, 'Reverse order of declaration, so later resources (which may depend on earlier ones) close first.'],
  ['m', 'When do the resources close relative to the statement’s own catch block?', ['Before the catch block runs', 'After the catch block runs', 'After finally', 'Only if no catch matches'], 0, 'The resource block is wrapped inside your catch/finally, so they see closed resources.'],
  ['m', 'The body throws X and `close()` throws Y. What reaches the caller?', ['Y, with X lost', 'Y, with X as cause', 'Both, as a MultipleException', 'X, with Y in X.getSuppressed()'], 3, 'The body exception is primary; the close failure is attached with addSuppressed.'],
  ['m', 'The body completes normally but `close()` throws Y. What happens?', ['Y is suppressed and lost', 'Y is printed and ignored', 'The JVM exits', 'Y propagates as the exception of the try statement'], 3, 'With no primary exception, the close failure simply propagates.'],
  ['m', 'What is required of `Closeable.close()` that is only recommended for `AutoCloseable.close()`?', ['Being synchronized', 'Throwing IOException', 'Being idempotent', 'Returning a boolean'], 2, 'Closeable.close must have no effect when called a second time; AutoCloseable only encourages it.'],
  ['m', 'Can a catch clause of a try-with-resources use the resource variable?', ['Yes, it is still open', 'Yes, but it is closed', 'No: the variable is out of scope there', 'Only if declared with var'], 2, 'Resource variables are scoped to the try block; by the time catch runs they are closed anyway.'],
  ['m', 'What does Java 9 add to try-with-resources?', ['Using an existing final or effectively final variable: try (in)', 'Closing in declaration order', 'Async close', 'Resources in catch'], 0, 'Java 9 accepts effectively final variables and fields in the header.'],
  ['m', 'What happens when a resource initialiser evaluates to null?', ['NullPointerException at the end of the block', 'Compile error', 'The block is skipped', 'close() is skipped for it'], 3, 'The generated code checks r != null before close().'],
  ['m', '`try (A a = new A(); B b = new B())`: `new B()` throws. What happens to `a`?', ['It leaks', 'It is closed only if there is a finally', 'Nothing: a is never opened', 'It is closed, and the exception from new B() propagates'], 3, 'Each resource gets a try around everything after it, so a, already initialised, is closed.'],
  ['m', 'Why can `try (var r = new BufferedReader(new FileReader(f)))` leak?', ['BufferedReader is not AutoCloseable', 'If the outer constructor throws, the inner FileReader is not a declared resource and is never closed', 'FileReader cannot be closed', 'It cannot leak'], 1, 'Only declared resources are closed; declare the inner stream separately when the outer constructor can fail.'],
  ['m', 'Which of these must be closed to avoid a file-handle leak?', ['list.stream()', 'Stream.of(1, 2)', 'Files.lines(path)', 'IntStream.range(0, 5)'], 2, 'Files.lines, list and walk hold an open directory or file handle until closed.'],
  ['m', 'Since Java 19, what does closing an `ExecutorService` do?', ['Nothing', 'shutdownNow() and return immediately', 'shutdown() and wait for submitted tasks to finish', 'Interrupt the calling thread'], 2, 'ExecutorService.close() shuts down and awaits termination.'],
  ['m', 'Why is `java.util.concurrent.locks.Lock` usually used with try/finally instead?', ['Locks cannot throw', 'Lock does not implement AutoCloseable', 'try-with-resources is slower', 'Lock.close() is deprecated'], 1, 'There is no close() on Lock; write lock(); try { … } finally { unlock(); }.'],
  ['m', 'Why does `try (AutoCloseable c = open()) { }` force you to handle `Exception`?', ['AutoCloseable.close() declares throws Exception, and the implicit close counts as thrown by the try', 'Because open() is generic', 'Because the body is empty', 'It does not'], 0, 'Use the concrete type, or an interface that overrides close() without throws.'],
  ['m', 'How is a suppressed exception shown when a trace is printed?', ['It is not shown', 'Under a “Suppressed:” heading', 'As “Caused by:”', 'As a separate log line'], 1, 'printStackTrace prints suppressed exceptions indented under “Suppressed:”.'],
  ['m', 'Which method adds a suppressed exception to a Throwable?', ['setCause', 'initCause', 'addSuppressed', 'fillInStackTrace'], 2, 'Throwable.addSuppressed(Throwable) is public; try-with-resources calls it for close failures.'],
  ['m', 'Are resource variables in the header reassignable?', ['Yes', 'Only with var', 'Only in the body', 'No: they are implicitly final'], 3, 'Resources declared in the header are implicitly final.'],
  ['m', 'Which is the best way to give a lambda-based cleanup a close() without checked exceptions?', ['Use Runnable', 'Declare interface Scope extends AutoCloseable { void close(); } and use a lambda', 'Catch Exception in the lambda', 'Use finalize()'], 1, 'Narrowing close() in a sub-interface removes the checked exception from the try statement.'],
  ['o', `class R implements AutoCloseable {
    final String n;
    R(String n) { this.n = n; System.out.print("open " + n + " "); }
    public void close() { System.out.print("close " + n + " "); }
}
public class Main {
    public static void main(String[] args) {
        try (R a = new R("a"); R b = new R("b")) {
            System.out.print("body ");
        }
    }
}`, ['open a open b body close a close b ', 'open a open b body close b close a ', 'open a body close a open b close b ', 'body close b close a '], 1, 'Opened left to right, closed right to left after the body.'],
  ['o', `class R implements AutoCloseable {
    public void close() { System.out.print("close "); }
}
public class Main {
    public static void main(String[] args) {
        try (R r = new R()) {
            throw new IllegalStateException("x");
        } catch (IllegalStateException e) {
            System.out.print("catch ");
        } finally {
            System.out.print("finally");
        }
    }
}`, ['catch close finally', 'close finally catch', 'close catch finally', 'catch finally close'], 2, 'Resources close before the statement’s catch and finally run.'],
  ['o', `class R implements AutoCloseable {
    public void close() { throw new IllegalStateException("close"); }
}
public class Main {
    public static void main(String[] args) {
        try (R r = new R()) {
            throw new IllegalArgumentException("body");
        } catch (RuntimeException e) {
            System.out.println(e.getMessage() + " " + e.getSuppressed()[0].getMessage());
        }
    }
}`, ['close body', 'body close', 'body', 'close'], 1, 'The body exception is primary; the close failure is suppressed onto it.'],
  ['o', `class R implements AutoCloseable {
    public void close() { throw new IllegalStateException("close"); }
}
public class Main {
    public static void main(String[] args) {
        try (R r = new R()) {
            System.out.print("ok ");
        } catch (RuntimeException e) {
            System.out.println(e.getMessage() + " " + e.getSuppressed().length);
        }
    }
}`, ['ok close 0', 'ok', 'close 1', 'ok close 1'], 0, 'With no body exception, the close failure itself propagates, with nothing suppressed.'],
  ['o', `class R implements AutoCloseable {
    public void close() { System.out.println("closed"); }
}
public class Main {
    public static void main(String[] args) {
        try (R r = null) {
            System.out.println("body");
        }
    }
}`, ['body\nclosed', 'NullPointerException', 'body', 'closed'], 2, 'A null resource is skipped at close time.'],
  ['o', `class R implements AutoCloseable {
    final String n;
    R(String n) {
        if (n.equals("x")) throw new IllegalStateException("bad " + n);
        this.n = n;
        System.out.print("open " + n + " ");
    }
    public void close() { System.out.print("close " + n + " "); }
}
public class Main {
    public static void main(String[] args) {
        try (R a = new R("a"); R b = new R("x")) {
            System.out.print("body ");
        } catch (IllegalStateException e) {
            System.out.print(e.getMessage());
        }
    }
}`, ['open a close a bad x', 'open a bad x', 'open a body close a', 'bad x'], 0, 'a was opened, so it is closed; the body never runs.'],
  ['o', `class R implements AutoCloseable {
    final String n;
    R(String n) { this.n = n; }
    public void close() { throw new IllegalStateException(n); }
}
public class Main {
    public static void main(String[] args) {
        try (R a = new R("a"); R b = new R("b")) {
            System.out.print("");
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage() + " " + e.getSuppressed()[0].getMessage());
        }
    }
}`, ['a b', 'b a', 'b', 'a'], 1, 'b closes first and its failure becomes primary; a’s close failure is suppressed onto it.'],
  ['o', `class Tx implements AutoCloseable {
    boolean ok;
    public void close() { System.out.println(ok ? "commit" : "rollback"); }
}
public class Main {
    public static void main(String[] args) {
        try (Tx t = new Tx()) {
            Integer.parseInt("12");
            t.ok = true;
        }
        try (Tx t = new Tx()) {
            Integer.parseInt("1x");
            t.ok = true;
        } catch (NumberFormatException e) {
            System.out.println("error");
        }
    }
}`, ['commit\nerror\nrollback', 'commit\nrollback\nerror', 'commit\ncommit\nerror', 'rollback\nrollback\nerror'], 1, 'The second parse fails before ok is set: rollback on close, then the catch prints.'],
  ['o', `class R implements AutoCloseable {
    int closes;
    public void close() { if (closes++ == 0) System.out.println("released"); }
}
public class Main {
    public static void main(String[] args) {
        R r = new R();
        try (r) { System.out.println("use"); }
        r.close();
        System.out.println(r.closes);
    }
}`, ['use\nreleased\n2', 'use\nreleased\nreleased\n2', 'use\nreleased\n1', 'use\n2'], 0, 'Java 9 form closes r once; the manual second close only increments the counter.'],
  ['o', `interface Scope extends AutoCloseable { void close(); }
public class Main {
    public static void main(String[] args) {
        try (Scope s1 = () -> System.out.print("1 "); Scope s2 = () -> System.out.print("2 ")) {
            System.out.print("body ");
        }
    }
}`, ['body 1 2 ', '1 2 body ', 'body 2 1 ', 'body '], 2, 'Lambdas are resources too; closed in reverse order.'],
  ['o', `class R implements AutoCloseable {
    public void close() { System.out.print("close "); }
}
public class Main {
    static int f() {
        try (R r = new R()) {
            return 5;
        } finally {
            System.out.print("finally ");
        }
    }
    public static void main(String[] args) {
        System.out.println(f());
    }
}`, ['close finally 5', 'finally close 5', '5 close finally', 'close 5'], 0, 'The return value is saved, the resource closes, finally runs, then the caller prints.'],
  ['o', `Throwable t = new IllegalStateException("main");
t.addSuppressed(new RuntimeException("s1"));
t.addSuppressed(new RuntimeException("s2"));
System.out.println(t.getSuppressed().length + " " + t.getSuppressed()[1].getMessage());`, ['2 s2', '2 s1', '1 s2', '0 null'], 0, 'addSuppressed appends in order; index 1 is s2.'],
  ['t', 'Explain what try-with-resources does and why it was added in Java 7.', 'try-with-resources declares one or more AutoCloseable resources in parentheses after try; when the block ends, normally or by an exception, each non-null resource is closed automatically in reverse order of declaration. Resource variables are implicitly final and scoped to the block.\nIt was added because correct manual cleanup was verbose and error-prone: nested try/finally blocks with null checks, and a close() exception in finally could mask the original exception. With try-with-resources, a close failure that happens while another exception is propagating is attached to it as a suppressed exception, so nothing is lost and nothing leaks.'],
  ['t', 'What are suppressed exceptions? How do you read them?', 'A suppressed exception is one that occurred while another exception was already propagating, typically a failure in close() after the body threw. Rather than replace the primary exception, try-with-resources calls primary.addSuppressed(closeFailure). Throwable keeps a list of them, returned by getSuppressed().\nprintStackTrace prints them indented under a “Suppressed:” heading, and logging frameworks print them too. Your own code can use addSuppressed, for example when cleaning up several items in a loop: keep the first failure as primary and suppress the rest. A Throwable created with enableSuppression = false ignores addSuppressed calls.'],
  ['t', 'Describe roughly the code javac generates for a single-resource try-with-resources.', 'javac evaluates the initialiser into a final variable r, then runs the body inside a try. A catch (Throwable t) records the primary exception and rethrows it. In the finally part, if r is not null, it calls r.close(); if a primary exception exists, that close is wrapped in its own try and any Throwable it throws is added to the primary with addSuppressed; otherwise a close failure simply propagates.\nWith several resources the structure nests: each resource has its own such block around the rest. If the statement has catch or finally clauses of its own, the whole generated block is wrapped by them, which is why those clauses see the resources already closed.'],
  ['t', 'Closeable versus AutoCloseable: what are the differences, and which should your own class implement?', 'AutoCloseable is in java.lang (Java 7); its close() throws Exception and is only encouraged to be idempotent. Closeable is in java.io (Java 5); its close() throws IOException and must be idempotent, and since Java 7 it extends AutoCloseable so all I/O types work with try-with-resources.\nImplement Closeable for I/O-like resources whose close can raise IOException. For anything else implement AutoCloseable and override close() with the narrowest exception, ideally none, so that users do not need a catch. Make close idempotent with a closed flag regardless, and avoid throwing InterruptedException from it.'],
  ['t', 'What happens when the second resource’s initialiser throws? What about wrapper streams declared as one resource?', 'If try (A a = …; B b = …) and the B initialiser throws, a has been fully initialised, so it is closed, and the exception from B’s initialiser propagates (with a’s close failure suppressed if there was one). b does not exist and is not closed.\nWith new BufferedReader(new FileReader(f)) there is only one declared resource, the outer one. If the outer constructor throws (InputStreamReader with an unsupported charset, ObjectInputStream or GZIPInputStream reading a bad header), the inner stream was opened but is not a resource, so it leaks. Declare each layer separately when the outer constructor can fail.'],
  ['t', 'Which everyday JDK APIs need try-with-resources, and which do not?', 'Anything holding an operating-system or pool resource: InputStream/OutputStream/Reader/Writer, RandomAccessFile, channels, sockets, ZipFile, Scanner over a file, JDBC Connection/Statement/ResultSet, and the streams returned by Files.lines, Files.list, Files.walk and Files.newDirectoryStream. Since Java 19 ExecutorService is AutoCloseable (close shuts down and waits), and since Java 21 HttpClient is too.\nOrdinary collection streams (list.stream(), Stream.of) hold nothing and need no closing, although Stream implements AutoCloseable. Lock is not AutoCloseable, so it keeps the lock(); try { } finally { unlock(); } idiom.'],
  ['t', 'Why is a resource not usable in the catch block of its try-with-resources, and how do you roll back a transaction on failure?', 'The resource variable’s scope is only the try block, and by the semantics of the statement the resources are closed before any catch or finally clause of the same statement runs. So even if you could reach it, it would already be closed.\nTo roll back you need the connection while it is still open, so nest: try (Connection c = ds.getConnection()) { c.setAutoCommit(false); try { work(c); c.commit(); } catch (SQLException e) { c.rollback(); throw e; } }. Alternatively, make a transaction resource whose close() rolls back unless commit() was called, so the failure path is automatic.'],
  ['t', 'What did Java 9 change in try-with-resources, and what ownership question does it raise?', 'Java 9 allows a resource in the header to be an existing variable or field that is final or effectively final: try (in) or try (in; out), instead of redeclaring it as try (InputStream in2 = in). The variable is closed at the end of the block exactly as a declared one would be.\nThe question is who owns the resource. Code that opened a resource should close it; code that was merely given a resource by its caller usually should not, because the caller may continue using it. So the Java 9 form fits a resource you just obtained from a factory or a constructor parameter whose ownership was explicitly transferred, not an arbitrary stream passed in.'],
  ['t', 'Why should you not rely on finalize() or the garbage collector to close resources?', 'The GC runs when memory is short, not when file handles or database connections are short, so a program can run out of descriptors or pool connections long before any collection happens. finalize() also runs on an unspecified thread at an unspecified time, may never run, slows allocation and collection, and can resurrect objects; it was deprecated in Java 9 and is deprecated for removal (JEP 421, Java 18).\njava.lang.ref.Cleaner (Java 9) is the replacement for a safety net that releases native memory if the user forgot, but it has the same timing problems. Deterministic release with try-with-resources or an owner’s close() is the only reliable strategy.'],
  ['t', 'How would you design a custom resource such as a timer or a temporary directory?', 'Implement AutoCloseable (or a sub-interface that overrides close() without a throws clause) and do the “begin” in the constructor or factory and the “end” in close(): record the elapsed time to a metric, delete the directory recursively, restore a thread-local or a setting. Use it as try (var t = Timer.start("db.query")) { … } so the end happens on every path.\nMake close() idempotent with a closed flag, quick, and non-blocking, and avoid throwing from it when possible; if it must throw, let try-with-resources suppress it. For “undo unless confirmed” semantics, add a method such as commit() that sets a flag, and have close() roll back when the flag is not set.'],
  ['c', 'Close everything in reverse', 'Write `class Pool` with `static java.util.List<String> log = new java.util.ArrayList<>()` and a nested `static class Conn implements AutoCloseable` whose constructor `Conn(String id)` logs `"open " + id` and whose `close()` logs `"close " + id` (declare no checked exception). Then write `static void use(String a, String b)` that opens `Conn(a)` and `Conn(b)` in one try-with-resources and logs `"use"` in the body.', `class Pool {
    static java.util.List<String> log = new java.util.ArrayList<>();
    static class Conn {
        Conn(String id) { log.add("open " + id); }
    }
    static void use(String a, String b) {
        Conn x = new Conn(a);
        Conn y = new Conn(b);
        log.add("use");
    }
}`, `Pool.log.clear();
Pool.use("a", "b");
checkEq(List.of("open a", "open b", "use", "close b", "close a"), Pool.log, "reverse close order");
check(AutoCloseable.class.isAssignableFrom(Pool.Conn.class), "Conn must be AutoCloseable");`, `class Pool {
    static java.util.List<String> log = new java.util.ArrayList<>();
    static class Conn implements AutoCloseable {
        private final String id;
        Conn(String id) { this.id = id; log.add("open " + id); }
        @Override public void close() { log.add("close " + id); }
    }
    static void use(String a, String b) {
        try (Conn x = new Conn(a); Conn y = new Conn(b)) {
            log.add("use");
        }
    }
}`],
  ['c', 'Transaction that rolls back', 'Write `class Tx implements AutoCloseable` with `static java.util.List<String> log` (an ArrayList), a method `void commit()` that logs `"commit"`, and an idempotent `close()` (no checked exception) that logs `"rollback"` only if `commit()` was not called and only once. Then `static void run(boolean fail)` opens a Tx, logs `"work"`, throws `IllegalStateException("fail")` if `fail`, else commits.', `class Tx {
    static java.util.List<String> log = new java.util.ArrayList<>();
    void commit() { log.add("commit"); }
    static void run(boolean fail) {
        Tx t = new Tx();
        log.add("work");
        t.commit();
    }
}`, `Tx.log.clear();
Tx.run(false);
checkEq(List.of("work", "commit"), Tx.log, "success path");
Tx.log.clear();
boolean threw = false;
try { Tx.run(true); } catch (IllegalStateException e) { threw = true; }
check(threw, "failure must propagate");
checkEq(List.of("work", "rollback"), Tx.log, "failure path rolls back");
Tx.log.clear();
Tx t = new Tx();
t.close(); t.close();
checkEq(List.of("rollback"), Tx.log, "close is idempotent");`, `class Tx implements AutoCloseable {
    static java.util.List<String> log = new java.util.ArrayList<>();
    private boolean committed, closed;
    void commit() { committed = true; log.add("commit"); }
    @Override public void close() {
        if (closed) return;
        closed = true;
        if (!committed) log.add("rollback");
    }
    static void run(boolean fail) {
        try (Tx t = new Tx()) {
            log.add("work");
            if (fail) throw new IllegalStateException("fail");
            t.commit();
        }
    }
}`],
  ['c', 'Close all, keep every failure', 'Write `class Closer` with `static void closeAll(java.util.List<? extends AutoCloseable> items)` that calls `close()` on every item in order even if some throw. If any failed, throw the **first** failure wrapped as `IllegalStateException("close failed", first)`, with every later failure added via `addSuppressed` to that IllegalStateException. If none failed, return normally.', `class Closer {
    static void closeAll(java.util.List<? extends AutoCloseable> items) throws Exception {
        for (AutoCloseable c : items) c.close();
    }
}`, `List<String> seen = new ArrayList<>();
AutoCloseable ok = () -> seen.add("ok");
AutoCloseable bad1 = () -> { seen.add("bad1"); throw new java.io.IOException("one"); };
AutoCloseable bad2 = () -> { seen.add("bad2"); throw new RuntimeException("two"); };
Closer.closeAll(List.of(ok, ok));
checkEq(List.of("ok", "ok"), seen, "all closed, no failure");
seen.clear();
try {
    Closer.closeAll(List.of(bad1, ok, bad2));
    check(false, "should throw");
} catch (IllegalStateException e) {
    checkEq(List.of("bad1", "ok", "bad2"), seen, "every item closed");
    checkEq("one", e.getCause().getMessage(), "first failure is the cause");
    checkEq(1, e.getSuppressed().length, "later failure suppressed");
    checkEq("two", e.getSuppressed()[0].getMessage(), "suppressed message");
}`, `class Closer {
    static void closeAll(java.util.List<? extends AutoCloseable> items) {
        IllegalStateException failure = null;
        for (AutoCloseable c : items) {
            try {
                c.close();
            } catch (Exception e) {
                if (failure == null) failure = new IllegalStateException("close failed", e);
                else failure.addSuppressed(e);
            }
        }
        if (failure != null) throw failure;
    }
}`],
],
'custom-exceptions': [
  ['m', 'Which superclass makes a custom exception unchecked?', ['Exception', 'Throwable', 'Error', 'RuntimeException'], 3, 'Subclasses of RuntimeException are unchecked; Error is reserved for JVM problems.'],
  ['m', 'Which constructor pair should almost every custom exception offer?', ['() and (int code)', '(Object o) only', '(Throwable cause) only', '(String message) and (String message, Throwable cause)'], 3, 'Message plus a cause-taking variant lets callers chain the original failure.'],
  ['m', 'Why do custom exceptions often declare `serialVersionUID`?', ['Throwable implements Serializable', 'To make them checked', 'To enable stack traces', 'It is required by javac'], 0, 'Exceptions are serializable (e.g. over RMI); a fixed UID avoids the lint warning and version mismatches.'],
  ['m', 'A method receives a null argument that is not allowed. What should it throw?', ['A custom NullArgumentException', 'RuntimeException("null")', 'Exception', 'NullPointerException via Objects.requireNonNull(arg, "arg")'], 3, 'Standard exceptions are preferred; requireNonNull gives a clear message.'],
  ['m', 'Which Java 9 method throws `IndexOutOfBoundsException` for a bad index?', ['Objects.checkIndex(i, length)', 'Arrays.check(i)', 'List.validate(i)', 'Math.floorMod(i, n)'], 0, 'Objects.checkIndex returns the index or throws IOOBE with a standard message.'],
  ['m', 'According to the usual rule, when should a custom exception be checked?', ['Always', 'When it is rare', 'When it has fields', 'When the immediate caller can reasonably recover from it'], 3, 'Effective Java: checked for recoverable conditions, runtime for programming errors.'],
  ['m', 'What is wrong with `throw new OrderException(e.getMessage());` inside a catch?', ['The original exception and its stack trace are lost', 'Nothing', 'It does not compile', 'It makes the exception checked'], 0, 'Pass e as the cause: new OrderException("…", e).'],
  ['m', 'What does exception translation mean?', ['Translating messages into other languages', 'Converting checked to unchecked by casting', 'Logging in another format', 'Catching a lower-level exception and throwing one in the current layer’s vocabulary, with the original as cause'], 3, 'Effective Java Item 73; for example SQLException → RepositoryException.'],
  ['m', 'How many times can `initCause` be called on a Throwable?', ['At most once, and not at all if a cause was passed to the constructor', 'Unlimited', 'Twice', 'Never: it is private'], 0, 'A second call throws IllegalStateException.'],
  ['m', 'What does `new X(cause)` (cause only) use as its message?', ['null', 'An empty string', 'cause.toString()', 'cause.getMessage() only'], 2, 'Throwable(Throwable cause) sets the message to cause == null ? null : cause.toString().'],
  ['m', 'What do the last two arguments of `super(msg, cause, false, false)` control?', ['Checked-ness and serialization', 'Logging and printing', 'Retry and rollback', 'Suppression and whether the stack trace is captured'], 3, 'enableSuppression and writableStackTrace.'],
  ['m', 'Which is a business exception?', ['Database connection refused', 'Disk full', 'Coupon expired', 'Socket timeout'], 2, 'Business exceptions report domain-rule violations; the others are infrastructure failures.'],
  ['m', 'By default, Spring’s `@Transactional` rolls back on…', ['Any exception', 'Checked exceptions only', 'RuntimeException and Error, not checked exceptions', 'Nothing unless configured'], 2, 'Use rollbackFor to include checked exceptions.'],
  ['m', 'Which HTTP status best fits “order not found” for GET /orders/42?', ['404', '500', '400', '302'], 0, 'A missing resource is 404; 500 is for unexpected server failures.'],
  ['m', 'What should an API client switch on to handle a specific failure?', ['The message text', 'The Java class name', 'The stack trace', 'A stable error code in the response body'], 3, 'Messages change; codes are part of the contract.'],
  ['m', 'Why is mutable state on an exception object risky?', ['Exceptions cannot have fields', 'They are shared across threads and logged later, so mutation races', 'It breaks serialization always', 'It makes them checked'], 1, 'Futures and executors hand exceptions between threads; keep fields final.'],
  ['m', 'What is the main downside of business exceptions without stack traces?', ['They cannot be caught', 'If one escapes unexpectedly, you cannot see where it came from', 'They are slower', 'They are checked'], 1, 'The speed gain costs debuggability; use them only for high-volume, well-understood failures.'],
  ['m', 'What does Spring’s `SQLExceptionTranslator` do?', ['Logs SQL', 'Maps vendor SQLExceptions to unchecked DataAccessException subclasses', 'Retries queries', 'Converts SQL to JPQL'], 1, 'For example a unique-key violation becomes DuplicateKeyException.'],
  ['m', 'When is returning `Optional<Order>` better than throwing `OrderNotFoundException`?', ['Never', 'When absence is an expected outcome the caller must decide about', 'When the order is large', 'Only in Java 21'], 1, 'The caller can still orElseThrow where absence really is an error.'],
  ['m', 'Which should never appear in an exception message?', ['An order id', 'A password or access token', 'The requested amount', 'The operation name'], 1, 'Messages reach logs and sometimes clients; secrets and PII must stay out.'],
  ['o', `class AppEx extends RuntimeException {
    AppEx(String m, Throwable c) { super(m, c); }
}
public class Main {
    public static void main(String[] args) {
        AppEx e = new AppEx("save failed", new IllegalStateException("db down"));
        System.out.println(e.getMessage() + " / " + e.getCause().getMessage());
    }
}`, ['db down / save failed', 'save failed / db down', 'save failed', 'db down'], 1, 'getMessage is the wrapper’s message, getCause the original exception.'],
  ['o', `RuntimeException e = new RuntimeException(new IllegalStateException("closed"));
System.out.println(e.getMessage());`, ['closed', 'java.lang.IllegalStateException: closed', 'null', 'RuntimeException'], 1, 'With only a cause, the message is cause.toString().'],
  ['o', `Throwable t = new RuntimeException("a", new IllegalStateException("b", new IllegalArgumentException("c")));
while (t.getCause() != null) t = t.getCause();
System.out.println(t.getMessage());`, ['a', 'b', 'c', 'null'], 2, 'The loop walks to the root cause.'],
  ['o', `RuntimeException e = new RuntimeException("x");
e.initCause(new IllegalStateException("y"));
try {
    e.initCause(new IllegalStateException("z"));
} catch (IllegalStateException ise) {
    System.out.print("second initCause rejected ");
}
System.out.println(e.getCause().getMessage());`, ['second initCause rejected z', 'y', 'second initCause rejected y', 'z'], 2, 'The cause can be set only once; the first stays.'],
  ['o', `class Quiet extends RuntimeException {
    Quiet(String m) { super(m, null, false, false); }
}
public class Main {
    public static void main(String[] args) {
        Quiet q = new Quiet("q");
        q.addSuppressed(new RuntimeException("s"));
        System.out.println(q.getStackTrace().length + " " + q.getSuppressed().length);
    }
}`, ['0 1', '1 1', '0 0', '1 0'], 2, 'Both the stack trace and suppression were disabled.'],
  ['o', `class NotFound extends RuntimeException {
    final String id;
    NotFound(String id) { super("order " + id + " not found"); this.id = id; }
}
public class Main {
    public static void main(String[] args) {
        try { throw new NotFound("42"); }
        catch (NotFound e) { System.out.println(e.id + " | " + e.getMessage()); }
    }
}`, ['42 | order 42 not found', 'order 42 not found', '42', 'null | order 42 not found'], 0, 'The field and the message were built from the same value.'],
  ['o', `class Base extends RuntimeException { Base(String m) { super(m); } }
class Sub extends Base { Sub(String m) { super(m); } }
public class Main {
    public static void main(String[] args) {
        try { throw new Sub("s"); }
        catch (Base b) { System.out.println("Base handler: " + b.getClass().getSimpleName()); }
    }
}`, ['Base handler: Base', 'Sub', 'Base handler: Sub', 'Compile error'], 2, 'A catch for the base catches subclasses; getClass returns the runtime class.'],
  ['o', `class E1 extends Exception { E1(String m) { super(m); } }
public class Main {
    static void f(int x) throws E1 { if (x < 0) throw new E1("neg " + x); }
    public static void main(String[] args) {
        try { f(1); f(-2); f(-3); }
        catch (E1 e) { System.out.println(e.getMessage()); }
    }
}`, ['neg -2\nneg -3', 'neg -3', 'nothing', 'neg -2'], 3, 'The first failing call throws; later calls never run.'],
  ['o', `Optional<String> found = Optional.empty();
try {
    String s = found.orElseThrow(() -> new IllegalStateException("missing order"));
    System.out.println(s);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`, ['missing order', 'null', 'NoSuchElementException', 'Optional.empty'], 0, 'orElseThrow with a supplier throws the supplied exception.'],
  ['o', `class Wrap extends RuntimeException { Wrap(String m, Throwable c) { super(m, c); } }
public class Main {
    public static void main(String[] args) {
        try {
            try { Integer.parseInt("x"); }
            catch (NumberFormatException e) { throw new Wrap("bad config", e); }
        } catch (Wrap w) {
            System.out.println(w.getMessage() + " <- " + w.getCause().getClass().getSimpleName());
        }
    }
}`, ['bad config <- Wrap', 'bad config <- NumberFormatException', 'NumberFormatException', 'bad config'], 1, 'The translated exception keeps the NumberFormatException as its cause.'],
  ['o', `enum Code { NOT_FOUND(404), CONFLICT(409); final int s; Code(int s) { this.s = s; } }
class AppEx extends RuntimeException {
    final Code code;
    AppEx(Code c, String m) { super(m); code = c; }
}
public class Main {
    public static void main(String[] args) {
        AppEx e = new AppEx(Code.CONFLICT, "already shipped");
        System.out.println(e.code.s + " " + e.code + " " + e.getMessage());
    }
}`, ['CONFLICT 409 already shipped', '404 NOT_FOUND already shipped', '409 CONFLICT already shipped', '409 already shipped'], 2, 'The enum carries the status; the message is separate.'],
  ['o', `sealed interface R permits Ok, Err {}
record Ok(int v) implements R {}
record Err(String why) implements R {}
public class Main {
    static R div(int a, int b) { return b == 0 ? new Err("div by zero") : new Ok(a / b); }
    public static void main(String[] args) {
        for (int b : new int[] { 2, 0 }) {
            String s = switch (div(10, b)) { case Ok o -> "ok " + o.v(); case Err e -> "err " + e.why(); };
            System.out.println(s);
        }
    }
}`, ['ok 5\nerr div by zero', 'ok 5\nArithmeticException', 'err div by zero\nok 5', 'ok 5'], 0, 'The failure is a value; the exhaustive switch handles both cases.'],
  ['t', 'How do you decide whether a custom exception should be checked or unchecked?', 'Ask whether the immediate caller can reasonably recover and is expected to do something specific: retry, choose another file, ask the user again. If yes, a checked exception (extends Exception) makes the compiler remind every caller. If the failure is a programming error, or will only be handled far away at a boundary such as a web error handler, make it unchecked (extends RuntimeException).\nIn modern application code most custom exceptions are unchecked: frameworks such as Spring and JPA use unchecked hierarchies, checked exceptions do not work in lambdas and streams, and they leak implementation details through signatures. Document unchecked exceptions with @throws so callers still know about them.'],
  ['t', 'What makes a well-designed custom exception class?', 'It extends the right base (RuntimeException or Exception), has a clear name ending in Exception that names the failure, and provides constructors for a message and for a message plus cause (and often cause only). It declares serialVersionUID since Throwable is Serializable, and stores context as final, immutable fields with getters, such as orderId or requested and available amounts.\nIts message is built from those fields in the constructor, describes what failed with identifiers, and never contains secrets or personal data. Optionally it carries a stable error code for clients. It is placed in the package of the layer that throws it, and it is part of a small hierarchy rather than one of hundreds of single-use classes.'],
  ['t', 'What is exception chaining, and why does dropping the cause hurt?', 'Chaining means storing the original exception as the cause of a new one, via the constructor (msg, cause) or initCause. getCause() returns it, and printStackTrace prints each level under “Caused by:”, so you see both what the application was doing and what actually broke, with the original stack trace.\nIf you write throw new ServiceException(e.getMessage()), the new exception has its own stack trace starting in the catch block, and the original trace, which pointed at the actual failing line deep in a driver or parser, is gone. Debugging production failures then becomes guesswork. Always pass e itself.'],
  ['t', 'Explain exception translation with an example from a layered application.', 'Each layer should throw exceptions that make sense in its own abstraction. A repository using JDBC catches SQLException and throws RepositoryException("could not save order 42", e), or with Spring, the template translates it into DataAccessException subclasses like DuplicateKeyException. The service layer sees a data-access failure, not JDBC, so swapping JDBC for a REST client does not change service code or signatures.\nThe service may translate again into domain terms, for example a DuplicateKeyException into OrderAlreadyExistsException, which the web layer maps to 409. Each translation adds context and keeps the cause. Translation should not be done needlessly: if a lower exception already means the right thing, let it pass.'],
  ['t', 'How would you design exception handling for a REST API?', 'Define a small hierarchy: an abstract AppException extends RuntimeException with an ErrorCode enum (stable string plus HTTP status), and category subclasses such as NotFoundException, ConflictException, ValidationException and ForbiddenException. Services throw these with context; lower layers translate infrastructure exceptions with the cause attached.\nAt the boundary, one @RestControllerAdvice maps AppException to its status and a ProblemDetail body (RFC 9457: type, title, status, detail, plus the error code), maps validation errors to 400 with field details, and maps anything else to 500 with a generic message and a correlation id that also appears in the logs. Stack traces never go to the client.'],
  ['t', 'Business exceptions versus infrastructure exceptions: how should each be treated?', 'Business exceptions report violated domain rules: insufficient funds, order already shipped, invalid state transition. They are expected, caused by the request, map to 4xx, must not be retried, and their stack traces add little, so they can be logged at INFO or WARN without a trace, or built without a trace for speed.\nInfrastructure exceptions report something outside failing: database down, timeout, broker unreachable. They are unexpected, map to 5xx or 503, may be retried with backoff and circuit breakers, and must be logged at ERROR with the full trace and cause. Retry policies and alerts should target only this category.'],
  ['t', 'When should you return Optional or a result type instead of throwing?', 'When the outcome is an expected part of normal operation that the caller must decide about. A lookup that may find nothing returns Optional<T>; the caller writes orElseThrow where absence is an error, or orElse where it is fine. For operations with several expected outcomes, a Java 17 sealed interface with records (Done, Rejected, Pending) makes every case explicit, and an exhaustive switch will not compile if a case is missing.\nExceptions remain right for broken invariants, programming errors and infrastructure failures, which callers cannot meaningfully handle at each call site. Result types are more verbose and must be handled at every level, so they fit the domain core rather than every method.'],
  ['t', 'Why might you create an exception without a stack trace, and what is the risk?', 'Constructing an exception calls fillInStackTrace, which walks all frames; in deep framework stacks this costs microseconds and dominates when a business exception such as a validation failure is thrown thousands of times per second. Using the protected constructor super(message, null, false, false), or overriding fillInStackTrace to return this, skips the capture and makes the exception cheap.\nThe risk is that if such an exception escapes to a place nobody expected, the log shows only its type and message, with no clue where it came from. So reserve it for high-volume, well-understood business failures whose message identifies the situation, and never use it for infrastructure or programming errors.'],
  ['t', 'List common anti-patterns in custom exception design.', 'A single generic ServiceException for every failure, so callers cannot catch selectively. Wrapping without the cause, or copying only the message. Making programming errors checked, forcing pointless try/catch everywhere. Messages without context (“error occurred”) or with secrets. Callers parsing getMessage() to decide behaviour because the exception lacks a field or a subtype.\nAlso: mutable exception state, hundreds of one-off exception classes, exceptions used for normal control flow, web-layer exceptions thrown from domain code, and catching, logging and rethrowing at every layer so one failure appears five times in the log. Each is easy to avoid when the hierarchy is designed up front.'],
  ['t', 'Why should you prefer standard exceptions, and which ones cover most cases?', 'Standard exceptions are already understood by every Java developer and tool, need no extra classes, and keep APIs consistent with the JDK. Effective Java Item 72 recommends them whenever their semantics fit.\nThe common set: IllegalArgumentException for a bad argument, NullPointerException via Objects.requireNonNull for a forbidden null, IllegalStateException when the object’s state forbids the call, IndexOutOfBoundsException via Objects.checkIndex for bad indices, UnsupportedOperationException for unsupported operations, ConcurrentModificationException for concurrent changes, and ArithmeticException for arithmetic errors. Create a custom type only when callers must distinguish the failure or it carries data.'],
  ['c', 'Insufficient funds', 'Write a checked exception `class InsufficientFundsException extends Exception` with constructor `(String account, long requested, long available)`, message `"<account>: requested <requested>, available <available>"`, and getter `long shortfall()`. Then `class Account` with `Account(String id, long balance)`, `long balance()` and `void withdraw(long amount) throws InsufficientFundsException` that leaves the balance unchanged on failure.', `class InsufficientFundsException extends RuntimeException {
    InsufficientFundsException(String account, long requested, long available) { super("insufficient"); }
    long shortfall() { return 0; }
}
class Account {
    private long balance;
    Account(String id, long balance) { this.balance = balance; }
    long balance() { return balance; }
    void withdraw(long amount) { balance -= amount; }
}`, `check(!RuntimeException.class.isAssignableFrom(InsufficientFundsException.class), "must be checked");
Account a = new Account("AC-1", 100);
a.withdraw(30);
checkEq(70L, a.balance(), "withdraw 30");
try {
    a.withdraw(100);
    check(false, "should throw");
} catch (InsufficientFundsException e) {
    checkEq("AC-1: requested 100, available 70", e.getMessage(), "message");
    checkEq(30L, e.shortfall(), "shortfall");
}
checkEq(70L, a.balance(), "unchanged after failure");`, `class InsufficientFundsException extends Exception {
    private static final long serialVersionUID = 1L;
    private final long requested, available;
    InsufficientFundsException(String account, long requested, long available) {
        super(account + ": requested " + requested + ", available " + available);
        this.requested = requested;
        this.available = available;
    }
    long shortfall() { return requested - available; }
}
class Account {
    private final String id;
    private long balance;
    Account(String id, long balance) { this.id = id; this.balance = balance; }
    long balance() { return balance; }
    void withdraw(long amount) throws InsufficientFundsException {
        if (amount > balance) throw new InsufficientFundsException(id, amount, balance);
        balance -= amount;
    }
}`],
  ['c', 'Translate with the cause', 'Write `class ConfigException extends RuntimeException` with a `(String message, Throwable cause)` constructor, and `class Config` with `static int port(java.util.Map<String, String> props)`. It reads key `"port"`: missing → throw `ConfigException("missing port", null)`; not a number → throw `ConfigException("bad port: <value>", e)` with the `NumberFormatException` as cause; otherwise return it.', `class ConfigException extends RuntimeException {
    ConfigException(String message, Throwable cause) { super(message); }
}
class Config {
    static int port(java.util.Map<String, String> props) {
        try {
            return Integer.parseInt(props.get("port"));
        } catch (NumberFormatException e) {
            throw new ConfigException(e.getMessage(), null);
        }
    }
}`, `checkEq(8080, Config.port(Map.of("port", "8080")), "valid");
try { Config.port(Map.of()); check(false, "missing should throw"); }
catch (ConfigException e) { checkEq("missing port", e.getMessage(), "missing message"); checkEq(null, e.getCause(), "no cause"); }
try { Config.port(Map.of("port", "80x")); check(false, "bad should throw"); }
catch (ConfigException e) {
    checkEq("bad port: 80x", e.getMessage(), "bad message");
    check(e.getCause() instanceof NumberFormatException, "cause kept");
}`, `class ConfigException extends RuntimeException {
    ConfigException(String message, Throwable cause) { super(message, cause); }
}
class Config {
    static int port(java.util.Map<String, String> props) {
        String v = props.get("port");
        if (v == null) throw new ConfigException("missing port", null);
        try {
            return Integer.parseInt(v);
        } catch (NumberFormatException e) {
            throw new ConfigException("bad port: " + v, e);
        }
    }
}`],
  ['c', 'Error codes to HTTP', 'Write `enum ErrorCode { NOT_FOUND, CONFLICT, INVALID }` with an `int status()` method returning 404, 409 and 422, `class AppException extends RuntimeException` with constructor `(ErrorCode code, String message)` and `ErrorCode code()`, and `class Http` with `static String respond(RuntimeException e)` returning `"<status> <CODE>: <message>"` for an AppException and `"500 INTERNAL"` for anything else.', `enum ErrorCode { NOT_FOUND, CONFLICT, INVALID; int status() { return 500; } }
class AppException extends RuntimeException {
    AppException(ErrorCode code, String message) { super(message); }
    ErrorCode code() { return null; }
}
class Http {
    static String respond(RuntimeException e) { return "500 INTERNAL"; }
}`, `checkEq("404 NOT_FOUND: order 9", Http.respond(new AppException(ErrorCode.NOT_FOUND, "order 9")), "not found");
checkEq("409 CONFLICT: shipped", Http.respond(new AppException(ErrorCode.CONFLICT, "shipped")), "conflict");
checkEq("422 INVALID: qty", Http.respond(new AppException(ErrorCode.INVALID, "qty")), "invalid");
checkEq("500 INTERNAL", Http.respond(new IllegalStateException("bug")), "unknown");
checkEq(ErrorCode.CONFLICT, new AppException(ErrorCode.CONFLICT, "x").code(), "code getter");`, `enum ErrorCode {
    NOT_FOUND(404), CONFLICT(409), INVALID(422);
    private final int status;
    ErrorCode(int status) { this.status = status; }
    int status() { return status; }
}
class AppException extends RuntimeException {
    private final ErrorCode code;
    AppException(ErrorCode code, String message) { super(message); this.code = code; }
    ErrorCode code() { return code; }
}
class Http {
    static String respond(RuntimeException e) {
        if (e instanceof AppException a) return a.code().status() + " " + a.code() + ": " + a.getMessage();
        return "500 INTERNAL";
    }
}`],
],
'exception-best-practices': [
  ['m', 'What is wrong with `catch (Exception e) { }`?', ['Nothing if the code is simple', 'It does not compile', 'It rethrows automatically', 'It turns every failure, including bugs, into silent success'], 3, 'Swallowing hides failures; a later symptom appears far from the cause.'],
  ['m', 'Why is `e.printStackTrace()` a poor substitute for logging in a service?', ['It is slow', 'It loses the message', 'It is deprecated', 'It writes to stderr, bypassing the logging pipeline, levels and context'], 3, 'In containers stderr may be unread or unstructured; use the logger with the exception object.'],
  ['m', 'Which SLF4J call prints the full stack trace?', ['log.error("failed: " + e)', 'log.error(e.getMessage())', 'log.error("order {} failed", id, e)', 'log.error("failed {}", e.toString())'], 2, 'A Throwable as the last argument, beyond the placeholders, is printed with its trace.'],
  ['m', 'What is the “log and rethrow” anti-pattern?', ['Logging only at the boundary', 'Logging business failures at INFO', 'Rethrowing with a cause', 'Catching, logging and rethrowing at each layer, duplicating the same failure in the log'], 3, 'Only the handler should log; others propagate.'],
  ['m', 'Which is a legitimate reason for a catch block?', ['To log and rethrow unchanged', 'To make the method compile without thinking', 'To retry a transient failure', 'To convert every exception to null'], 2, 'Recover, retry, translate, clean up or report at a boundary.'],
  ['m', 'How does Java 22 let you mark an intentionally unused catch parameter?', ['catch (Exception ignored!)', '@Unused catch', 'catch (var)', 'catch (NumberFormatException _)'], 3, 'Unnamed variables and patterns (JEP 456) were finalised in Java 22.'],
  ['m', 'What does “fail fast” mean for a constructor?', ['Return null on bad input', 'Catch all exceptions inside', 'Use assertions only', 'Validate arguments at entry and throw immediately, so invalid objects never exist'], 3, 'The trace then points at the caller that broke the contract.'],
  ['m', 'What does `Objects.requireNonNull(name, "name")` return when name is non-null?', ['void', 'true', 'name itself', 'Optional.of(name)'], 2, 'Returning the argument lets it be used inline: this.name = requireNonNull(name, "name").'],
  ['m', 'Which Java 9 method returns a default when the value is null?', ['Objects.requireNonNullElse(x, dflt)', 'Objects.orElse(x, dflt)', 'Optional.nullable(x)', 'Objects.defaultIfNull(x, dflt)'], 0, 'requireNonNullElse and requireNonNullElseGet were added in Java 9.'],
  ['m', 'When are `assert` statements evaluated?', ['Always', 'Only in debug builds compiled with -g', 'Only in tests annotated @Test', 'Only when assertions are enabled with -ea (or -ea:package)'], 3, 'The JVM skips them by default.'],
  ['m', 'Why must assertions not validate public method arguments?', ['They are too slow', 'They throw checked exceptions', 'They cannot have messages', 'They may be disabled, so the check would not happen in production'], 3, 'Public contracts need checks that always run: throw IAE/NPE instead.'],
  ['m', 'What happens to `assert queue.remove(x);` in a default production JVM?', ['x is not removed: the whole expression is skipped', 'x is removed', 'AssertionError', 'Compile error'], 0, 'Side effects in assertions disappear when they are disabled.'],
  ['m', 'What does throwing `InterruptedException` do to the thread’s interrupted flag?', ['Sets it', 'Leaves it unchanged', 'Kills the thread', 'Clears it'], 3, 'The flag is cleared when the exception is thrown, so the catcher must restore or propagate it.'],
  ['m', 'Inside `Runnable.run()`, what is the minimum correct handling of InterruptedException?', ['Empty catch', 'Thread.currentThread().interrupt() and stop the work', 'Loop and sleep again', 'System.exit(1)'], 1, 'run() cannot declare it, so restore the flag for code above you.'],
  ['m', 'A task passed to `executor.submit` throws. What happens if nobody calls `get()`?', ['The exception is printed by the pool', 'The exception is stored in the Future and never seen', 'The executor shuts down', 'The JVM exits'], 1, 'submit captures the failure in the Future; execute would reach the uncaught handler instead.'],
  ['m', 'What does `future.get()` throw if the task failed?', ['The original exception', 'ExecutionException with the original as cause', 'CompletionException', 'TimeoutException'], 1, 'Unwrap with getCause().'],
  ['m', 'Which failures should be retried?', ['Validation errors', 'NullPointerException', 'Transient timeouts and 503 responses on idempotent operations', 'Insufficient funds'], 2, 'Retrying deterministic failures only repeats them.'],
  ['m', 'Three layers each retry 3 times. How many calls can one request cause?', ['3', '9', '27', '6'], 2, 'Retries multiply: 3 × 3 × 3.'],
  ['m', 'What is the MDC used for?', ['Measuring memory', 'Thread-local diagnostic context (request id, tenant) printed on every log line', 'Mapping exceptions to HTTP', 'Message deduplication'], 1, 'A filter puts the request id in the MDC so all lines can be correlated.'],
  ['m', 'In a batch import, which exception types should the per-row catch handle?', ['Exception', 'Throwable', 'The specific validation exceptions the row parser throws', 'None'], 2, 'Bugs and infrastructure failures should stop the batch, not become thousands of row errors.'],
  ['o', `record Qty(int v) {
    Qty { if (v <= 0) throw new IllegalArgumentException("qty must be > 0: " + v); }
}
public class Main {
    public static void main(String[] args) {
        try { new Qty(-3); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
        System.out.println(new Qty(2));
    }
}`, ['qty must be > 0: -3\nQty[v=2]', 'Qty[v=-3]\nQty[v=2]', 'qty must be > 0: -3', 'Qty[v=2]'], 0, 'The compact constructor validates every instance; the valid one prints with the record toString.'],
  ['o', `try {
    Objects.requireNonNull(null, "customer");
} catch (NullPointerException e) {
    System.out.println(e.getMessage());
}`, ['null', 'customer', 'NullPointerException', 'customer is null'], 1, 'The message is exactly the string passed in.'],
  ['o', `String s = null;
System.out.println(Objects.requireNonNullElse(s, "guest"));
System.out.println(Objects.checkIndex(2, 5));`, ['guest\n2', 'null\n2', 'guest\n5', 'guest\ntrue'], 0, 'requireNonNullElse returns the default; checkIndex returns the index when valid.'],
  ['o', `try {
    Objects.checkIndex(5, 3);
} catch (IndexOutOfBoundsException e) {
    System.out.println(e.getMessage());
}`, ['Index 5 out of bounds for length 3', '5', 'Index out of range: 5', 'null'], 0, 'checkIndex throws IOOBE with the standard JDK message.'],
  ['o', `int x = -1;
assert x >= 0 : "negative";
System.out.println("done " + Main.class.desiredAssertionStatus());`, ['AssertionError: negative', 'done true', 'done false', 'negative'], 2, 'Without -ea assertions are skipped and desiredAssertionStatus is false.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
assert l.remove(Integer.valueOf(2));
System.out.println(l);`, ['[1, 3]', '[1, 2, 3]', 'AssertionError', '[1, 2]'], 1, 'The remove call is inside a disabled assertion, so it never runs.'],
  ['o', `Thread.currentThread().interrupt();
try {
    Thread.sleep(10);
    System.out.println("slept");
} catch (InterruptedException e) {
    System.out.println("flag " + Thread.currentThread().isInterrupted());
}
Thread.interrupted();`, ['slept', 'flag true', 'flag false', 'slept\nflag false'], 2, 'sleep throws immediately because the flag was set, and clears the flag.'],
  ['o', `List<String> errors = new ArrayList<>();
List<Integer> ok = new ArrayList<>();
for (String s : List.of("1", "x", "3", "", "5")) {
    try { ok.add(Integer.parseInt(s)); }
    catch (NumberFormatException e) { errors.add("'" + s + "'"); }
}
System.out.println(ok + " " + errors);`, ["[1, 3, 5] ['x', '']", "[1, 3, 5] ['x']", "[1] ['x']", "[1, 3, 5] []"], 0, 'Each bad item is collected while the loop continues; the empty string also fails to parse.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        ExecutorService ex = Executors.newSingleThreadExecutor();
        Future<Integer> f = ex.submit(() -> Integer.parseInt("z"));
        try { f.get(); }
        catch (ExecutionException e) { System.out.println(e.getCause().getClass().getSimpleName()); }
        ex.shutdown();
    }
}`, ['ExecutionException', 'NumberFormatException', 'RuntimeException', 'nothing'], 1, 'get() wraps the task’s exception; getCause() is the NumberFormatException.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) {
        String r = CompletableFuture.supplyAsync(() -> { if (true) throw new IllegalStateException("down"); return "x"; })
            .exceptionally(t -> "fallback: " + t.getCause().getMessage())
            .join();
        System.out.println(r);
    }
}`, ['x', 'fallback: down', 'fallback: null', 'CompletionException'], 1, 'exceptionally receives a CompletionException whose cause is the original.'],
  ['o', `static int attempts = 0;
static String call() {
    attempts++;
    if (attempts < 3) throw new IllegalStateException("timeout");
    return "ok";
}
String result = null;
for (int i = 0; i < 5 && result == null; i++) {
    try { result = call(); } catch (IllegalStateException e) { }
}
System.out.println(result + " after " + attempts);`, ['ok after 3', 'ok after 5', 'null after 5', 'ok after 1'], 0, 'Two failures then success on the third attempt; the loop stops once result is set.'],
  ['o', `static String parse(String s) {
    try { return "n=" + Integer.parseInt(s); }
    catch (NumberFormatException e) { return null; }
}
String v = parse("abc");
System.out.println(v == null ? "swallowed" : v.length());`, ['swallowed', '3', 'n=abc', 'NumberFormatException'], 0, 'Returning null from a catch pushes the failure to the caller, which must check for null.'],
  ['t', 'Why is swallowing exceptions so harmful, and how do you ignore one correctly when you must?', 'An empty or null-returning catch converts a failure into apparent success. The program continues with missing data, and the symptom (a later NPE, a wrong total, a missing record) appears far away and much later, with no trace pointing at the cause. If the catch is broad, real bugs are hidden permanently.\nWhen ignoring is genuinely correct, such as a close failure during cleanup or an optional setting that falls back to a default, catch the narrowest type, name the variable ignored or use the Java 22 unnamed variable _, and write a comment explaining why ignoring is safe. If it is ever unexpected, log at DEBUG so it can be found.'],
  ['t', 'Explain the “log once” rule and where the logging should happen.', 'An exception should be logged exactly once, by the code that handles it. Code that only translates or rethrows must not log, otherwise one failure produces a trace at every layer and incident logs become unreadable, and alerting counts the same failure several times.\nThe handler is usually a boundary: a REST exception handler (@RestControllerAdvice), a message-listener error handler, a scheduled job’s top-level catch, or a thread’s UncaughtExceptionHandler. It logs with the exception object as the last argument so the trace, causes and suppressed exceptions are printed, plus context such as a request id from the MDC, and then converts the failure into a response, a nack or a failed job status.'],
  ['t', 'What does fail-fast validation mean and how do you implement it in Java?', 'Fail-fast means detecting invalid input at the entry of public constructors and methods and throwing immediately, rather than storing bad state that fails later. The stack trace then points at the caller that broke the contract, and objects are never half-valid.\nTools: Objects.requireNonNull(x, "x") for nulls (returning x for inline use), Objects.checkIndex and checkFromToIndex (Java 9) for indices, explicit if checks throwing IllegalArgumentException or IllegalStateException with the offending value in the message, record compact constructors that validate every instance, and Bean Validation annotations with @Valid at the web boundary. Immutable classes with validating constructors guarantee validity for the object’s whole life.'],
  ['t', 'When should you use assert, and what are its pitfalls?', 'assert condition : message throws AssertionError when the condition is false and assertions are enabled with -ea. Use it for internal invariants that can only fail if your own code is wrong: preconditions of private methods, postconditions after a calculation, “cannot happen” branches. They document assumptions and catch regressions in tests, which usually run with -ea.\nPitfalls: assertions are disabled by default, so they must never validate public arguments or anything a user can control; and the condition must have no side effects, because when disabled it is not evaluated at all, so assert list.remove(x) removes nothing in production. For checks that must always run, throw exceptions.'],
  ['t', 'How should InterruptedException be handled, and why?', 'Interruption is Java’s cooperative cancellation mechanism: executors call interrupt() on worker threads on shutdownNow or Future.cancel(true). Blocking methods respond by throwing InterruptedException and clearing the interrupted flag. Whoever catches it holds the only record of the request.\nCorrect handling is either to propagate it by declaring throws InterruptedException, or, where the signature forbids that (Runnable.run, a lambda), to restore the flag with Thread.currentThread().interrupt() and stop the current work promptly, possibly by throwing an unchecked exception such as CancellationException. Swallowing it or retrying the blocking call makes the thread impossible to cancel and causes hangs on shutdown.'],
  ['t', 'Why do exceptions thrown in executor tasks sometimes disappear, and how do you prevent it?', 'ExecutorService.submit wraps the task in a FutureTask, which catches anything the task throws and stores it in the Future. Nothing is printed. Only Future.get() reveals it, as an ExecutionException whose cause is the original. Fire-and-forget code that never calls get() never sees the failure. CompletableFuture behaves the same until you attach exceptionally, handle or whenComplete, or call join, which throws CompletionException.\nPrevention: keep and check every Future, or catch and log at the top of the task body, or use execute() with a ThreadFactory that sets an UncaughtExceptionHandler, or override afterExecute in a ThreadPoolExecutor. Always unwrap ExecutionException and CompletionException before classifying the failure.'],
  ['t', 'What rules make retries safe?', 'Retry only transient failures, such as timeouts, connection resets, HTTP 503 or database deadlocks; never business failures or bugs, which fail identically every time. Use exponential backoff with jitter so that many clients do not retry in lockstep, cap the number of attempts and the total time, and when giving up, throw an exception that says how many attempts were made, with the last failure as cause.\nOnly retry idempotent operations, or make them idempotent with a request or idempotency key, because the first attempt may have succeeded before the timeout. Retry at one layer only, since nested retries multiply. Combine with a circuit breaker so a dead dependency is not hammered. Libraries such as Resilience4j and Spring Retry implement these rules.'],
  ['t', 'How do you make a production failure easy to diagnose from logs?', 'Add context while the exception propagates: wrap at levels that know something with messages containing identifiers and the offending values (“row 812 of orders.csv: qty must be > 0: -3”), always keeping the cause. Put request-wide facts such as request id, user id and tenant in the MDC so every log line carries them.\nLog once at the boundary with the exception object so the full chain of causes and suppressed exceptions is printed, at a level matching severity. Return the same correlation id to the client in the error response. Avoid secrets and PII in messages. With these, support can go from a customer’s error id to the exact trace in seconds.'],
  ['t', 'Give your top exception-handling best practices for a Java service.', 'Catch the most specific type, never swallow, and catch only to recover, retry, translate with the cause, clean up, or report at a boundary. Log once, where handled, with the exception object and context; keep secrets out. Prefer unchecked exceptions for application failures, organised in a small hierarchy with error codes and mapped to HTTP statuses in one @RestControllerAdvice.\nValidate inputs fail-fast with standard exceptions and validating constructors; use assertions only for internal invariants. Use try-with-resources for cleanup and never return or throw from finally. Restore the interrupt flag. Check every Future. Retry only transient failures on idempotent operations at one layer. Treat business failures (4xx, no trace) differently from infrastructure failures (5xx, full trace, alert).'],
  ['t', 'In a batch job, how do you decide which exceptions to catch per item and which to let stop the job?', 'Catch per item only the failures you expect from bad data and can describe: validation exceptions from constructors, NumberFormatException wrapped with the row number, domain rule violations. Collect them into a report (row, reason) and continue, because the business wants all bad rows at once and the rest of the data is fine.\nLet everything else propagate: infrastructure failures (database down, disk full) mean the whole run is compromised and should fail, be logged once and be retried by the scheduler; unexpected RuntimeExceptions such as NPE indicate a bug in the job, which would otherwise produce thousands of identical row errors and possibly corrupt output. A catch (Exception e) per row erases that distinction.'],
  ['c', 'Fail-fast value object', 'Write `record Email(String value)` whose compact constructor throws `NullPointerException` with message `"value"` for null (use `java.util.Objects.requireNonNull`), trims and lower-cases the value, and throws `IllegalArgumentException("invalid email: " + value)` (using the trimmed value) when it does not contain exactly one `@` with at least one character on each side.', `record Email(String value) {
}`, `checkEq("ann@x.io", new Email("  Ann@X.io ").value(), "normalised");
try { new Email(null); check(false, "null must throw"); } catch (NullPointerException e) { checkEq("value", e.getMessage(), "npe message"); }
for (String bad : List.of("annx.io", "@x.io", "ann@", "a@b@c")) {
    try { new Email(bad); check(false, bad + " must throw"); }
    catch (IllegalArgumentException e) { checkEq("invalid email: " + bad, e.getMessage(), "message for " + bad); }
}`, `record Email(String value) {
    Email {
        java.util.Objects.requireNonNull(value, "value");
        value = value.trim().toLowerCase();
        int at = value.indexOf('@');
        if (at <= 0 || at != value.lastIndexOf('@') || at == value.length() - 1)
            throw new IllegalArgumentException("invalid email: " + value);
    }
}`],
  ['c', 'Collect row errors', 'Write `class Importer` with `static java.util.List<Integer> ok` and `static java.util.List<String> errors` (both reset at each call) and `static void run(java.util.List<String> rows)`. Each row must parse as a positive int: on `NumberFormatException` add `"row N: not a number"`, on a value ≤ 0 add `"row N: must be positive"` (N counts from 1), otherwise add it to `ok`. Rows that are `null` are a bug: let the `NullPointerException` propagate.', `class Importer {
    static java.util.List<Integer> ok = new java.util.ArrayList<>();
    static java.util.List<String> errors = new java.util.ArrayList<>();
    static void run(java.util.List<String> rows) {
        for (String r : rows) {
            try { ok.add(Integer.parseInt(r)); } catch (Exception e) { }
        }
    }
}`, `Importer.run(List.of("4", "x", "-2", "7"));
checkEq(List.of(4, 7), Importer.ok, "ok rows");
checkEq(List.of("row 2: not a number", "row 3: must be positive"), Importer.errors, "errors");
Importer.run(List.of("1"));
checkEq(List.of(1), Importer.ok, "reset ok");
checkEq(List.of(), Importer.errors, "reset errors");
List<String> withNull = new ArrayList<>(); withNull.add("1"); withNull.add(null);
boolean npe = false;
try { Importer.run(withNull); } catch (NullPointerException e) { npe = true; }
check(npe, "null row must propagate as NullPointerException");`, `class Importer {
    static java.util.List<Integer> ok = new java.util.ArrayList<>();
    static java.util.List<String> errors = new java.util.ArrayList<>();
    static void run(java.util.List<String> rows) {
        ok = new java.util.ArrayList<>();
        errors = new java.util.ArrayList<>();
        int n = 0;
        for (String r : rows) {
            n++;
            java.util.Objects.requireNonNull(r, "row " + n);
            try {
                int v = Integer.parseInt(r);
                if (v <= 0) errors.add("row " + n + ": must be positive");
                else ok.add(v);
            } catch (NumberFormatException e) {
                errors.add("row " + n + ": not a number");
            }
        }
    }
}`],
  ['c', 'Retry transient failures only', 'Write `class Retry` with `static <T> T call(java.util.function.Supplier<T> op, int maxAttempts)`. Retry only when `op` throws `java.util.concurrent.CompletionException` (our “transient” type); any other exception propagates immediately. After `maxAttempts` failed attempts, throw `IllegalStateException("gave up after N attempts", lastFailure)`.', `class Retry {
    static <T> T call(java.util.function.Supplier<T> op, int maxAttempts) {
        return op.get();
    }
}`, `int[] n = {0};
String r = Retry.call(() -> { if (++n[0] < 3) throw new java.util.concurrent.CompletionException(new RuntimeException("blip")); return "ok"; }, 5);
checkEq("ok", r, "succeeds on third attempt");
checkEq(3, n[0], "three attempts");
n[0] = 0;
try {
    Retry.call(() -> { n[0]++; throw new java.util.concurrent.CompletionException(new RuntimeException("down")); }, 4);
    check(false, "should give up");
} catch (IllegalStateException e) {
    checkEq("gave up after 4 attempts", e.getMessage(), "message");
    check(e.getCause() instanceof java.util.concurrent.CompletionException, "last failure as cause");
    checkEq(4, n[0], "four attempts");
}
n[0] = 0;
try {
    Retry.call(() -> { n[0]++; throw new IllegalArgumentException("bad input"); }, 4);
    check(false, "should propagate");
} catch (IllegalArgumentException e) {
    checkEq(1, n[0], "business failure not retried");
}`, `class Retry {
    static <T> T call(java.util.function.Supplier<T> op, int maxAttempts) {
        java.util.concurrent.CompletionException last = null;
        for (int i = 1; i <= maxAttempts; i++) {
            try {
                return op.get();
            } catch (java.util.concurrent.CompletionException e) {
                last = e;
            }
        }
        throw new IllegalStateException("gave up after " + maxAttempts + " attempts", last);
    }
}`],
],
'errors-in-practice': [
  ['m', 'What does `StackOverflowError` mean?', ['The heap is full', 'Too many threads exist', 'A stack data structure overflowed', 'A thread’s call stack has no room for another frame'], 3, 'Each thread has a fixed-size stack (-Xss); deep recursion exhausts it.'],
  ['m', 'Which JVM option sets the default thread stack size?', ['-Xmx', '-Xms', '-Xss', '-XX:MaxMetaspaceSize'], 2, '-Xss sets the stack size of new threads; Thread’s constructor can also take a stackSize.'],
  ['m', 'Does the HotSpot JVM eliminate tail calls?', ['Yes, always', 'Yes, with -XX:+TailCalls', 'No, so tail-recursive Java code still uses one frame per call', 'Only for static methods'], 2, 'Rewrite deep recursion as a loop or use an explicit stack instead.'],
  ['m', 'Why can a JPA entity pair cause StackOverflowError on logging?', ['JPA forbids toString', 'Entities are too large', 'Hibernate uses recursion internally', 'Bidirectional references with generated toString/equals/hashCode recurse forever'], 3, 'Order prints Customer which prints its Orders… Exclude the back-reference.'],
  ['m', 'What is the best fix for a tree walk that overflows on very deep trees?', ['Catch StackOverflowError and retry', 'Raise -Xmx', 'Make the method static', 'Use an explicit ArrayDeque as a stack on the heap'], 3, 'The heap holds millions of entries; the thread stack holds thousands of frames.'],
  ['m', 'Which OOM message points at too many loaded classes?', ['Java heap space', 'Direct buffer memory', 'GC overhead limit exceeded', 'Metaspace'], 3, 'Class metadata lives in Metaspace, in native memory.'],
  ['m', 'What does “GC overhead limit exceeded” mean?', ['The GC crashed', 'Metaspace is full', 'The collector spent over 98% of time in GC and recovered under 2% of the heap', 'Too many GC threads'], 2, 'The JVM gives up early instead of crawling; it is effectively a heap-space problem.'],
  ['m', 'Which OOM is typical of thread-per-request servers under very high concurrency?', ['Metaspace', 'Requested array size exceeds VM limit', 'Compressed class space', 'unable to create native thread'], 3, 'Each platform thread needs a native stack and an OS thread; limits are reached.'],
  ['m', 'What does `new long[Integer.MAX_VALUE]` throw on HotSpot?', ['OutOfMemoryError: Requested array size exceeds VM limit', 'NegativeArraySizeException', 'IllegalArgumentException', 'Nothing: it works'], 0, 'The VM caps array length slightly below Integer.MAX_VALUE.'],
  ['m', 'What is the default maximum heap when no -Xmx is given (server-class machine)?', ['64 MB', 'Half of physical memory', 'One quarter of physical (or container) memory', 'Unlimited'], 2, 'In containers the JVM reads the cgroup limit; tune with MaxRAMPercentage.'],
  ['m', 'Which flag writes a heap snapshot when the first OOM happens?', ['-XX:+PrintGC', '-XX:+UseG1GC', '-verbose:class', '-XX:+HeapDumpOnOutOfMemoryError'], 3, 'Combine with -XX:HeapDumpPath; analyse the .hprof in Eclipse MAT.'],
  ['m', 'Why use `-XX:+ExitOnOutOfMemoryError` in containers?', ['The JVM exits on the first OOM so the orchestrator restarts a clean process', 'It prevents OOMs', 'It doubles the heap', 'It disables GC'], 0, 'After an OOM the process may be half-broken; a restart is safer.'],
  ['m', 'Which JEP introduced helpful NullPointerException messages?', ['JEP 358 (Java 14)', 'JEP 286 (Java 10)', 'JEP 395 (Java 16)', 'JEP 444 (Java 21)'], 0, 'Enabled by default since Java 15.'],
  ['m', 'A helpful NPE message says `because "<local4>" is null`. Why no variable name?', ['The variable was a field', 'Helpful NPEs are disabled', 'The class was compiled without local-variable debug info (-g)', 'The variable was final'], 2, 'Fields and return values are always named; locals need -g.'],
  ['m', 'Which line throws an NPE when `map` has no key "a"?', ['Integer x = map.get("a");', 'Object o = map.get("a");', 'String s = "v" + map.get("a");', 'int x = map.get("a");'], 3, 'Assigning to int auto-unboxes null via intValue().'],
  ['m', 'Which of these does NOT throw an NPE when s is null?', ['s.length()', 'switch (s) { case "a" -> 1; default -> 0; }', 's instanceof String', 'synchronized (s) { }'], 2, 'instanceof on null is simply false.'],
  ['m', 'A static initialiser of class X threw. What do later uses of X get?', ['NoClassDefFoundError: Could not initialize class X', 'The same exception again', 'ClassNotFoundException', 'Nothing; X is retried'], 0, 'The class is marked erroneous after the first ExceptionInInitializerError.'],
  ['m', 'What usually causes `NoSuchMethodError` at run time?', ['A typo in source code', 'Reflection misuse', 'A library version on the runtime classpath differs from the one compiled against', 'Missing -g flag'], 2, 'javac would catch a typo; a binary mismatch shows up only when linking.'],
  ['m', 'Where is catching `StackOverflowError` reasonably acceptable?', ['In every recursive method', 'Never, it cannot be caught', 'Only in static initialisers', 'At a request boundary where the request’s state is discarded'], 3, 'The stack has unwound; state the recursion was mutating must be thrown away.'],
  ['m', 'Which tool can take a heap dump of a running JVM?', ['javac', 'jcmd <pid> GC.heap_dump file.hprof', 'javap', 'jshell'], 1, 'jcmd (and jmap) can dump a live process; MAT or VisualVM read the file.'],
  ['o', `static String name;
try { System.out.println(name.length()); }
catch (NullPointerException e) { System.out.println(e.getMessage()); }`, ['null', 'Cannot invoke "String.length()" because "Main.name" is null', 'Cannot invoke "String.length()" because "name" is null', 'NullPointerException'], 1, 'Static fields are named with their class in helpful NPE messages.'],
  ['o', `static int[] data;
try { System.out.println(data.length); }
catch (NullPointerException e) { System.out.println(e.getMessage()); }`, ['Cannot read the array length because "Main.data" is null', 'Cannot load from int array because "Main.data" is null', 'null', 'data is null'], 0, 'Reading .length of a null array has its own message.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
try { int x = m.get("k"); System.out.println(x); }
catch (NullPointerException e) { System.out.println("unboxing NPE"); }
System.out.println(m.getOrDefault("k", -1));`, ['null\n-1', 'unboxing NPE\n-1', '0\n-1', 'unboxing NPE\nnull'], 1, 'Unboxing a missing value throws; getOrDefault avoids it.'],
  ['o', `String s = null;
System.out.println("v=" + s);
System.out.println(s instanceof String);
System.out.println(Objects.equals(s, null));`, ['NullPointerException', 'v=null\nfalse\ntrue', 'v=\nfalse\ntrue', 'v=null\ntrue\ntrue'], 1, 'Concatenation prints "null", instanceof is false, Objects.equals handles null.'],
  ['o', `String status = null;
try {
    switch (status) { case "A" -> System.out.println("a"); default -> System.out.println("other"); }
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['other', 'NPE', 'a', 'nothing'], 1, 'Switching on null throws unless there is a case null (Java 21).'],
  ['o', `String status = null;
String r = switch (status) {
    case null -> "missing";
    case "A" -> "active";
    default -> "other";
};
System.out.println(r);`, ['NPE', 'other', 'missing', 'Compile error'], 2, 'Java 21 pattern switch allows an explicit case null.'],
  ['o', `static long sum(int n) { return n == 0 ? 0 : n + sum(n - 1); }
System.out.println(sum(100));`, ['5050', 'StackOverflowError', '5000', '4950'], 0, 'Depth 100 is far below the stack limit.'],
  ['o', `static int calls;
static void f() { calls++; f(); }
try { f(); } catch (StackOverflowError e) { System.out.println(calls > 100 ? "overflow after many calls" : "few"); }
System.out.println("still running");`, ['overflow after many calls\nstill running', 'few\nstill running', 'StackOverflowError', 'still running'], 0, 'The error unwinds to main, which catches it and continues.'],
  ['o', `class Cfg { static final int P = Integer.parseInt("x"); }
public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 2; i++) {
            try { System.out.println(Cfg.P); }
            catch (Throwable t) { System.out.println(t.getClass().getSimpleName()); }
        }
    }
}`, ['NumberFormatException\nNumberFormatException', 'ExceptionInInitializerError\nNoClassDefFoundError', 'ExceptionInInitializerError\nExceptionInInitializerError', 'NoClassDefFoundError\nNoClassDefFoundError'], 1, 'The first use wraps the real failure; afterwards the class is erroneous.'],
  ['o', `try {
    int[] a = new int[Integer.MAX_VALUE];
} catch (OutOfMemoryError e) {
    System.out.println(e.getMessage());
}`, ['Java heap space', 'Requested array size exceeds VM limit', 'NegativeArraySizeException', 'GC overhead limit exceeded'], 1, 'Arrays near Integer.MAX_VALUE exceed the VM limit regardless of heap size.'],
  ['o', `Deque<Integer> stack = new ArrayDeque<>();
stack.push(1);
long total = 0;
while (!stack.isEmpty()) {
    int n = stack.pop();
    total += n;
    if (n < 100000) stack.push(n + 1);
}
System.out.println(total);`, ['5000050000', 'StackOverflowError', '100000', '4999950000'], 0, 'An explicit heap stack handles 100 000 levels; the sum of 1..100000 is 5000050000.'],
  ['o', `static String email(int id) { return id == 1 ? "A@X.IO" : null; }
for (int id : new int[] { 1, 2 }) {
    try { System.out.println(email(id).toLowerCase()); }
    catch (NullPointerException e) { System.out.println(e.getMessage()); }
}`, ['a@x.io\nnull', 'a@x.io\nCannot invoke "String.toLowerCase()" because the return value of "Main.email(int)" is null', 'A@X.IO\nNPE', 'a@x.io\nCannot invoke "String.toLowerCase()" because "email" is null'], 1, 'Helpful NPEs name the method whose return value was null.'],
  ['t', 'What causes a StackOverflowError and how do you fix it?', 'Each thread has a fixed-size call stack (-Xss, about 1 MB by default on 64-bit platforms) and every method call pushes a frame. StackOverflowError is thrown when a call needs more room than is left. Causes: recursion without a reachable base case, recursion whose depth grows with input size (long linked lists, deeply nested JSON, naive quicksort), accidental self-calls, and cyclic object graphs traversed by generated toString, equals, hashCode or JSON serialisers.\nFixes: correct the base case; convert linear recursion to a loop; use an explicit ArrayDeque for tree and graph traversal so depth lives on the heap; break cycles with @ToString.Exclude or @JsonBackReference. The JVM does not optimise tail calls, so accumulator style alone does not help. Raising -Xss or giving one thread a larger stack is a stop-gap for bounded depths only.'],
  ['t', 'Name the different OutOfMemoryError messages and what each indicates.', '“Java heap space”: an allocation did not fit in the heap after a full GC, from a leak or an undersized heap. “GC overhead limit exceeded”: the collector spent almost all its time collecting and recovered almost nothing, effectively also a heap problem. “Requested array size exceeds VM limit”: an array length near Integer.MAX_VALUE.\n“Metaspace” or “Compressed class space”: too much class metadata, often from class-loader leaks on redeploy or runaway class generation. “unable to create native thread”: the OS refused a new thread because of process or container limits or native memory. “Direct buffer memory”: direct ByteBuffers exceeded MaxDirectMemorySize. Only the heap kinds are helped by a larger -Xmx; the others need limits or fixes in native usage.'],
  ['t', 'How would you investigate an OutOfMemoryError: Java heap space in production?', 'First make sure evidence exists: run with -XX:+HeapDumpOnOutOfMemoryError and a HeapDumpPath, GC logging (-Xlog:gc*), and -XX:+ExitOnOutOfMemoryError so the orchestrator restarts a clean process. If it is still running, take a dump with jcmd <pid> GC.heap_dump.\nThen open the .hprof in Eclipse MAT or VisualVM and check the dominator tree and leak suspects report: usually one collection or cache retains most of the heap, and its GC-root path names the owning class. Use the GC logs to separate a leak (heap after full GC keeps rising) from an undersized heap (flat baseline but peaks exceed the limit). Fix the leak (eviction, removing listeners, clearing ThreadLocals) or size the heap correctly, using MaxRAMPercentage in containers.'],
  ['t', 'What are helpful NullPointerException messages and when do they show variable names?', 'Since Java 14 (JEP 358, default on from Java 15), the JVM analyses the bytecode that failed and builds a message that names the null expression, for example Cannot invoke "String.length()" because the return value of "Customer.getEmail()" is null, or Cannot load from int array because "Main.data" is null. This makes chained calls diagnosable from a single log line.\nFields, array accesses and method return values are always described. Local variables and parameters are named only if the class has the local variable table, i.e. was compiled with -g (Maven and Gradle do this by default); otherwise the message shows <local4> with the slot number. The message is computed lazily when getMessage is called, and can be turned off with -XX:-ShowCodeDetailsInExceptionMessages.'],
  ['t', 'List hidden sources of NullPointerException and the idioms that avoid them.', 'Auto-unboxing a null wrapper, as in int qty = map.get(key) or arithmetic on an Integer field; switch on a null String or enum (before Java 21’s case null); enhanced for over a null collection; synchronized(null); throw null; calling a method on a chained getter result; and Optional.get misuse is a cousin (NoSuchElementException).\nIdioms: return empty collections and Optional instead of null, use map.getOrDefault and computeIfAbsent, write "CONST".equals(value), use Objects.equals and Objects.requireNonNullElse, validate with requireNonNull at constructors so nulls cannot get in, prefer primitives or non-null wrappers, and annotate APIs with JSpecify @Nullable so static checkers such as NullAway or IntelliJ can find problems before run time.'],
  ['t', 'Explain ExceptionInInitializerError and why it is often followed by NoClassDefFoundError.', 'When a class is initialised (first static access or instantiation), the JVM runs its static initialisers and static field assignments. If one throws, the JVM wraps the exception in ExceptionInInitializerError and throws that to the code that triggered initialisation; getCause() is the real problem, such as a NumberFormatException from a bad environment variable.\nThe class is then marked as being in an erroneous state and is never initialised again in that class loader. Every later attempt to use it throws NoClassDefFoundError: Could not initialize class X, which in older Java versions did not even carry the original cause. Because those later errors are frequent and appear later in the log, people chase a “missing class” when they should find the first ExceptionInInitializerError.'],
  ['t', 'When, if ever, is it acceptable to catch an Error?', 'Only where the code can throw away all state the error might have corrupted. A server’s top-level worker loop may catch Throwable, log it and move to the next request; a request handler may catch StackOverflowError from a parser fed a maliciously deep document and return 400; a plugin host may catch LinkageError and disable the broken plugin; test frameworks catch AssertionError by design.\nCatching OutOfMemoryError in business code is almost never right: the handler may fail to allocate, other threads may have died mid-update, and caches may be inconsistent. The usual production policy is to capture a heap dump and exit (HeapDumpOnOutOfMemoryError plus ExitOnOutOfMemoryError) so the process restarts cleanly.'],
  ['t', 'Why is “unable to create native thread” not fixed by giving the JVM more heap?', 'The error means the operating system refused to create another thread. Platform threads are OS threads: each needs kernel structures and a native stack (around 1 MB reserved by default) outside the Java heap, and the process is subject to limits such as ulimit -u, the container’s pids limit and total memory. Increasing -Xmx takes memory away from the native area and can make it worse.\nReal fixes: bound concurrency with thread pools sized to the workload instead of one thread per request; reduce -Xss if stacks are mostly idle; raise OS or container limits where justified; or switch blocking request handling to virtual threads (Java 21), which are scheduled onto a few carrier threads and do not each consume an OS thread.'],
  ['t', 'What causes Metaspace exhaustion and how do you diagnose it?', 'Metaspace stores class metadata in native memory and grows without limit by default. It is exhausted when the number of loaded classes keeps growing: application servers that hot-redeploy while something (a ThreadLocal, a JDBC driver registration, a static cache in a shared library) keeps the old class loader reachable, so every redeploy adds a full copy of the application’s classes; or frameworks generating proxy or lambda classes without bound.\nDiagnose with jcmd <pid> VM.classloader_stats and GC.class_histogram, -Xlog:class+load to watch loading, and a heap dump to find what references the old loader. Set -XX:MaxMetaspaceSize so the failure is early and explicit rather than consuming all native memory.'],
  ['t', 'What is a NoSuchMethodError and how do you resolve it?', 'It is a LinkageError thrown when bytecode calls a method that does not exist in the class actually loaded at run time. Since javac checked the call at compile time, the cause is a binary mismatch: the code was compiled against one version of a library and runs with another, typically because two dependencies pull different versions and the build tool picked the older one, or a container (application server) provides its own copy.\nResolve it by finding which jar the class is loaded from (-verbose:class or Class.getProtectionDomain().getCodeSource()), inspecting the dependency graph with mvn dependency:tree or gradle dependencies, and aligning versions with dependency management or a BOM, or excluding the stale transitive dependency. Related errors such as NoSuchFieldError and IncompatibleClassChangeError have the same root cause.'],
  ['c', 'Depth without recursion', 'Write `class Trees` with a nested `static class Node { final java.util.List<Node> kids = new java.util.ArrayList<>(); }` and `static int maxDepth(Node root)` returning the number of nodes on the longest root-to-leaf path (1 for a single node, 0 for null). It must handle a chain 200 000 nodes deep, so do not use recursion.', `class Trees {
    static class Node { final java.util.List<Node> kids = new java.util.ArrayList<>(); }
    static int maxDepth(Node root) {
        if (root == null) return 0;
        int best = 0;
        for (Node k : root.kids) best = Math.max(best, maxDepth(k));
        return best + 1;
    }
}`, `checkEq(0, Trees.maxDepth(null), "null");
Trees.Node a = new Trees.Node();
checkEq(1, Trees.maxDepth(a), "single");
Trees.Node b = new Trees.Node(), c = new Trees.Node(), d = new Trees.Node();
a.kids.add(b); a.kids.add(c); c.kids.add(d);
checkEq(3, Trees.maxDepth(a), "small tree");
Trees.Node root = new Trees.Node(), cur = root;
for (int i = 1; i < 200000; i++) { Trees.Node n = new Trees.Node(); cur.kids.add(n); cur = n; }
int deep = -1;
try { deep = Trees.maxDepth(root); } catch (StackOverflowError e) { check(false, "recursion overflowed"); }
checkEq(200000, deep, "deep chain");`, `class Trees {
    static class Node { final java.util.List<Node> kids = new java.util.ArrayList<>(); }
    static int maxDepth(Node root) {
        if (root == null) return 0;
        java.util.Deque<Object[]> todo = new java.util.ArrayDeque<>();
        todo.push(new Object[] { root, 1 });
        int best = 0;
        while (!todo.isEmpty()) {
            Object[] top = todo.pop();
            Node n = (Node) top[0];
            int d = (Integer) top[1];
            best = Math.max(best, d);
            for (Node k : n.kids) todo.push(new Object[] { k, d + 1 });
        }
        return best;
    }
}`],
  ['c', 'Null-safe stock lookup', 'Write `class Stock` with `static int qty(java.util.Map<String, Integer> stock, String item)` returning the quantity or 0 when the item is missing or mapped to null, and `static boolean isActive(String status)` returning true only for `"ACTIVE"` and false for null. Neither may throw for null inputs (a null map counts as empty).', `class Stock {
    static int qty(java.util.Map<String, Integer> stock, String item) {
        return stock.get(item);
    }
    static boolean isActive(String status) {
        return status.equals("ACTIVE");
    }
}`, `Map<String, Integer> m = new HashMap<>();
m.put("pen", 4);
m.put("ink", null);
checkEq(4, Stock.qty(m, "pen"), "present");
checkEq(0, Stock.qty(m, "cap"), "missing");
checkEq(0, Stock.qty(m, "ink"), "mapped to null");
checkEq(0, Stock.qty(null, "pen"), "null map");
check(Stock.isActive("ACTIVE"), "active");
check(!Stock.isActive("CLOSED"), "closed");
check(!Stock.isActive(null), "null status");`, `class Stock {
    static int qty(java.util.Map<String, Integer> stock, String item) {
        if (stock == null) return 0;
        Integer q = stock.get(item);
        return q == null ? 0 : q;
    }
    static boolean isActive(String status) {
        return "ACTIVE".equals(status);
    }
}`],
  ['c', 'Break the toString cycle', 'The starter’s `Team` and `Player` reference each other and both print the other in `toString`, so printing either overflows the stack. Fix it so `team.toString()` gives `"Team(Red, [Player(Ann), Player(Bo)])"` and `player.toString()` gives `"Player(Ann, team=Red)"`. Keep both references (`Player.team`, `Team.players`).', `class Team {
    final String name;
    final java.util.List<Player> players = new java.util.ArrayList<>();
    Team(String name) { this.name = name; }
    public String toString() { return "Team(" + name + ", " + players + ")"; }
}
class Player {
    final String name;
    final Team team;
    Player(String name, Team team) { this.name = name; this.team = team; team.players.add(this); }
    public String toString() { return "Player(" + name + ", team=" + team + ")"; }
}`, `Team red = new Team("Red");
Player ann = new Player("Ann", red);
new Player("Bo", red);
String t = null, p = null;
try { t = red.toString(); p = ann.toString(); } catch (StackOverflowError e) { check(false, "toString cycle overflowed"); }
checkEq("Team(Red, [Player(Ann), Player(Bo)])", t, "team");
checkEq("Player(Ann, team=Red)", p, "player");
check(ann.team == red, "reference kept");`, `class Team {
    final String name;
    final java.util.List<Player> players = new java.util.ArrayList<>();
    Team(String name) { this.name = name; }
    public String toString() {
        StringBuilder sb = new StringBuilder("Team(" + name + ", [");
        for (int i = 0; i < players.size(); i++) {
            if (i > 0) sb.append(", ");
            sb.append("Player(").append(players.get(i).name).append(")");
        }
        return sb.append("])").toString();
    }
}
class Player {
    final String name;
    final Team team;
    Player(String name, Team team) { this.name = name; this.team = team; team.players.add(this); }
    public String toString() { return "Player(" + name + ", team=" + team.name + ")"; }
}`],
],
};
