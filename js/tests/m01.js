export default {
'stack-heap-references': [
  ['m', 'Which JVM runtime areas are created once per thread?', ['Heap and Metaspace', 'Heap and string pool', 'Metaspace and code cache', 'Program counter and JVM stack'], 3, 'Each thread gets its own PC register and JVM stack (plus a native stack). The heap and method area are shared.'],
  ['m', 'Where does a local variable `int total` declared inside a method live?', ['In the method’s stack frame (local variable array)', 'On the heap, boxed as an Integer', 'In Metaspace with the method’s bytecode', 'In the string pool'], 0, 'Primitive locals are stored directly in a slot of the frame’s local variable array.'],
  ['m', 'Where does the object created by `new StringBuilder()` live?', ['On the heap', 'In the calling frame', 'In Metaspace', 'In a CPU register, always'], 0, 'Every object and array is allocated on the heap in the language model (the JIT may optimise non-escaping objects away, but you cannot observe that).'],
  ['m', 'A stack frame contains which three parts?', ['Header, fields, padding', 'Class pointer, mark word, locals', 'Heap pointer, TLAB, return value', 'Local variable array, operand stack, frame data'], 3, 'Locals, the operand stack used by bytecode arithmetic, and frame data (constant-pool link, return info).'],
  ['m', 'After `Point q = p;` with `p` referring to a Point, how many Point objects exist?', ['One, referred to by both p and q', 'Two: q is a copy', 'Zero until q is used', 'It depends on escape analysis'], 0, 'Assignment copies the reference, not the object.'],
  ['m', 'What does `==` compare when both operands are object references?', ['The objects’ contents via equals()', 'Their hash codes', 'Their toString() output', 'Whether they refer to the same object'], 3, 'On references `==` is identity. Use equals() for logical equality.'],
  ['m', 'Which statement about Java argument passing is correct?', ['Everything is passed by value; for objects the value is a reference', 'Objects are passed by reference, primitives by value', 'Everything is passed by reference', 'Only final parameters are passed by value'], 0, 'The parameter receives a copy of the argument’s value. For a class type that value is a reference.'],
  ['m', 'A method receives `List<String> items` and calls `items.add("x")`. What does the caller observe?', ['Nothing; the list was copied', 'A compile error', 'An UnsupportedOperationException, always', 'The caller’s list now contains "x"'], 3, 'The parameter is a copy of the reference to the same list object, so the mutation is visible (unless the list itself is immutable).'],
  ['m', 'A method does `items = new ArrayList<>()` on its parameter. What does the caller observe?', ['Nothing changes for the caller', 'Its variable now points to the empty list', 'Its list is cleared', 'A NullPointerException'], 0, 'Reassigning the parameter changes only the method’s local copy of the reference.'],
  ['m', 'What does `new Point[3]` create?', ['Three Point objects with default fields', 'Three arrays of length one', 'Nothing until the elements are assigned', 'One array object with three null references'], 3, 'An array of a class type holds references; all start as null.'],
  ['m', 'Which error does unbounded recursion produce?', ['StackOverflowError', 'OutOfMemoryError: Java heap space', 'IllegalStateException', 'OutOfMemoryError: Metaspace'], 0, 'Each call pushes a frame until the thread’s stack limit (-Xss) is reached.'],
  ['m', 'Which JVM flag sets the maximum heap size?', ['-Xss', '-XX:MaxMetaspaceSize', '-Xmn', '-Xmx'], 3, '-Xmx is the maximum heap. -Xss is the thread stack size, -Xmn the young generation size.'],
  ['m', 'What replaced PermGen in Java 8?', ['Metaspace, in native memory', 'The string pool', 'The code cache', 'A larger old generation'], 0, 'Java 8 removed PermGen; class metadata lives in Metaspace outside the Java heap.'],
  ['m', 'On 64-bit HotSpot with compressed class pointers (the default), how big is `new Object()`?', ['8 bytes', '12 bytes', '16 bytes', '24 bytes'], 2, 'A 12-byte header (8-byte mark word + 4-byte class pointer) padded to the 8-byte alignment: 16 bytes.'],
  ['m', 'What does Java 25’s `-XX:+UseCompactObjectHeaders` change?', ['Removes the object header entirely', 'Stores headers in Metaspace', 'Turns off compressed oops', 'Shrinks the object header to 8 bytes'], 3, 'JEP 519 made compact object headers a product feature in Java 25: the mark word and class pointer share 64 bits.'],
  ['m', 'Which is true of a Java reference but not of a C pointer?', ['It can be null', 'It refers to memory', 'The object it refers to may be moved by the GC, transparently', 'It has a size'], 2, 'References are opaque handles; compacting collectors relocate objects and update every reference.'],
  ['m', 'What is a TLAB?', ['A lock table for synchronized blocks', 'A thread-local allocation buffer inside the heap for fast bump-pointer allocation', 'The thread’s local variable array', 'A cache of loaded classes'], 1, 'Each thread allocates small objects in its own chunk of the young generation, so `new` needs no locking.'],
  ['m', 'What can escape analysis allow the C2 JIT to do?', ['Move objects into Metaspace', 'Scalar-replace a non-escaping object so it is never allocated on the heap', 'Skip running constructors', 'Turn references into raw pointers your code can use'], 1, 'If an object never escapes the method, its fields can live in registers or the frame.'],
  ['m', 'When does an object become eligible for garbage collection?', ['When the method that created it returns', 'When its reference count reaches zero, immediately', 'When no chain of references from any GC root reaches it', 'When System.gc() is called'], 2, 'HotSpot collectors trace reachability from roots (live frames, static fields, thread-locals …), not reference counts.'],
  ['m', 'Which of these is a classic Java memory leak?', ['Forgetting to call free()', 'A static Map used as a cache that only ever grows', 'A local variable that goes out of scope', 'Using new inside a loop'], 1, 'Objects in the map stay reachable from a static field (a GC root), so they can never be collected.'],
  ['o', `int a = 1;
int b = a;
b += 2;
System.out.println(a + " " + b);`, ['3 3', '1 3', '1 1', '3 1'], 1, 'int b = a copies the value; changing b leaves a alone.'],
  ['o', `int[] x = {1, 2};
int[] y = x;
y[0] = 9;
System.out.println(x[0] + " " + (x == y));`, ['1 false', '9 false', '9 true', '1 true'], 2, 'y is a second reference to the same array object.'],
  ['o', `static void reset(int[] a) { a = new int[] {7}; }
int[] x = {1};
reset(x);
System.out.println(x[0]);`, ['7', '1', '0', 'ArrayIndexOutOfBoundsException'], 1, 'reset rebinds its own copy of the reference; the caller’s array is untouched.'],
  ['o', `static void set(int[] a) { a[0] = 7; }
int[] x = {1};
set(x);
System.out.println(x[0]);`, ['1', '0', '7', 'compile error'], 2, 'The method mutates the shared array through its copy of the reference.'],
  ['o', `StringBuilder sb = new StringBuilder("a");
StringBuilder t = sb;
t.append("b");
System.out.println(sb + " " + t);`, ['a ab', 'ab ab', 'a b', 'ab a'], 1, 'One StringBuilder, two references to it.'],
  ['o', `String s = "a";
String t = s;
t = t + "b";
System.out.println(s + " " + t);`, ['ab ab', 'a b', 'a ab', 'ab a'], 2, 'Strings are immutable: t + "b" builds a new String and rebinds t; s still refers to "a".'],
  ['o', `String a = "hi";
String b = "h" + "i";
System.out.println(a == b);`, ['false', 'true', 'compile error', 'hi'], 1, '"h" + "i" is a compile-time constant, folded to the pooled literal "hi".'],
  ['o', `String h = "h";
String b = h + "i";
System.out.println(("hi" == b) + " " + ("hi" == b.intern()));`, ['true true', 'false false', 'false true', 'true false'], 2, 'Concatenation with a variable happens at run time and creates a new String; intern() returns the pooled one.'],
  ['o', `Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println((a == b) + " " + (c == d));`, ['true true', 'false false', 'false true', 'true false'], 3, 'Autoboxing uses Integer.valueOf, which caches -128..127; 128 gives two different objects.'],
  ['o', `Object[] arr = new Object[3];
System.out.println(arr.length + " " + arr[0]);`, ['3 null', '0 null', '3 java.lang.Object', 'NullPointerException'], 0, 'One array object of three null references.'],
  ['o', `static void swap(StringBuilder a, StringBuilder b) {
    StringBuilder t = a; a = b; b = t;
    a.append("!");
}
StringBuilder x = new StringBuilder("x"), y = new StringBuilder("y");
swap(x, y);
System.out.println(x + " " + y);`, ['y! x', 'x! y', 'x y!', 'x y'], 2, 'Inside swap, a now refers to y’s object, so "!" is appended to y. The caller’s x and y are not swapped.'],
  ['o', `int[][] g = new int[2][2];
int[] row = g[0];
row[1] = 5;
System.out.println(Arrays.deepToString(g));`, ['[[0, 0], [0, 0]]', '[[0, 5], [0, 0]]', '[[5, 0], [0, 0]]', '[[0, 5], [0, 5]]'], 1, 'g[0] is a reference to the first row array; row is an alias of it.'],
  ['t', 'Explain what lives on the JVM stack and what lives on the heap, and how they are connected.', 'Each thread has its own JVM stack made of frames, one per active method call. A frame holds the local variable array (this, parameters, locals), the operand stack used by the bytecode, and frame data. Primitive locals store their values directly in the frame; locals of class or array type store references.\nThe heap is shared by all threads and holds every object and array (including string-pool strings since Java 7). The connection is the reference: an arrow from a frame slot, a static field or another object’s field into the heap. Frames disappear when the method returns; heap objects disappear only when the GC finds them unreachable from the roots.'],
  ['t', 'Is Java pass-by-value or pass-by-reference? Justify with an example involving objects.', 'Java is strictly pass-by-value. On a call, each argument’s value is copied into the callee’s parameter slot. For a primitive that value is the number; for an object it is the reference, so the callee gets a copy of the reference to the same object.\nTherefore a method can mutate the caller’s object through that copy (list.add(x) is visible), but cannot change which object the caller’s variable refers to: assigning param = new ArrayList<>() rebinds only the local copy. A swap(a, b) that swaps its parameters has no effect on the caller, which proves there is no pass-by-reference (as in C++ T& or C# ref).'],
  ['t', 'How does a Java reference differ from a C pointer, and why does that matter for garbage collection?', 'A C pointer is a raw address: you can print it, do arithmetic, cast it freely and dereference freed or random memory. A Java reference is a typed, opaque handle: no arithmetic, no address exposure (hashCode is not an address), casts are checked, and dereferencing null throws NullPointerException instead of reading memory.\nBecause programs cannot see or forge addresses, the GC can move objects (compaction, copying between generations) and fix up every reference, and it can safely free anything unreachable without creating dangling pointers. On 64-bit heaps under about 32 GB the JVM even stores references as 32-bit compressed oops, invisibly.'],
  ['t', 'Walk through what the JVM does when it executes `new Point(1, 2)`.', 'First it resolves the class reference and ensures Point is loaded, linked and initialised (static initialisers run once). Then it allocates the instance: on HotSpot usually by bumping a pointer in the thread’s TLAB, a private chunk of the young generation, so no lock is needed; a slower shared path is used if the TLAB is full.\nThe memory is zeroed, so fields start as 0, false or null, and the object header (mark word plus class pointer) is written. Then the constructor chain runs (super constructors first, field initialisers, then the constructor body), and finally the expression evaluates to a reference to the initialised object, which is stored in the frame or wherever the code puts it.'],
  ['t', 'Compare StackOverflowError and OutOfMemoryError: causes, limits and how you diagnose each.', 'StackOverflowError happens when one thread’s stack runs out of room for new frames, almost always runaway or very deep recursion. Its size is fixed per thread (-Xss, or the Thread constructor’s stackSize). The stack trace shows the same frames repeating; fix the base case or turn deep recursion into iteration with an explicit Deque.\nOutOfMemoryError: Java heap space happens when the shared heap (-Xmx) has no room for a new object even after GC, because of a leak (objects kept reachable) or genuinely too much data. Other variants exist (Metaspace, GC overhead limit, unable to create native thread). Diagnose with a heap dump (-XX:+HeapDumpOnOutOfMemoryError) and a tool like Eclipse MAT, looking at the dominator tree and paths to GC roots. Neither should normally be caught.'],
  ['t', 'Do all Java objects really live on the heap? Explain escape analysis and scalar replacement.', 'In the language and JVM-specification model, yes: every object and array is allocated on the heap, and you should reason about correctness with that model. In practice HotSpot’s C2 compiler performs escape analysis on hot code. If it proves an object never escapes the compiled method (not stored in a field or static, not returned, not passed to code it cannot inline), it can scalar-replace it: its fields become locals in registers or the frame and no heap allocation happens.\nEscape analysis also enables lock elision for objects only one thread can see. These optimisations are invisible to program semantics and not guaranteed, so performance claims must be measured with a profiler or JMH.'],
  ['t', 'Estimate the memory footprint of an object with two int fields on 64-bit HotSpot, and explain compressed oops and compact object headers.', 'With compressed class pointers (default) the header is 12 bytes: an 8-byte mark word (identity hash, lock bits, GC age) plus a 4-byte class pointer. Two ints add 8 bytes, giving 20, padded to the 8-byte alignment: 24 bytes. A reference field would add 4 bytes with compressed oops, which the JVM uses when the heap is below about 32 GB: references are 32-bit values scaled by 8 to address the heap.\nJava 25 (JEP 519) made compact object headers a product option (-XX:+UseCompactObjectHeaders), merging mark word and class pointer into 8 bytes, so the same object would take 16 bytes. Arrays add a 4-byte length field to the header.'],
  ['t', 'Explain the string pool and why `==` sometimes “works” for strings.', 'String literals and compile-time constant expressions are interned: the JVM keeps one canonical String object per distinct value in the string pool (a heap table since Java 7), and every occurrence of the literal refers to it. So two literals "java" are the same object and == returns true.\nStrings created at run time, by concatenation with a non-constant, substring, StringBuilder.toString or reading input, are new objects, so == returns false even when the characters match; intern() returns the pooled instance. Because the result depends on how a string was produced, == on strings is a bug waiting to happen: always compare text with equals (or equalsIgnoreCase, compareTo). Immutability is what makes sharing pooled strings safe.'],
  ['t', 'When is an object eligible for garbage collection, and how can a Java program leak memory without pointers?', 'HotSpot collectors trace from GC roots: references held in live stack frames of every thread, static fields of loaded classes, thread-locals of live threads, JNI handles and monitors in use. Everything reachable by following references from roots is live; everything else is garbage and its memory may be reclaimed at the collector’s convenience. Cycles of objects that nothing reaches are collected too (no reference counting).\nA leak in Java is an unintended path from a root: a static collection used as a cache without eviction, listeners or callbacks never deregistered, ThreadLocal values left in pooled threads, or long-lived objects holding references to big temporary data. The GC must keep all of it, until OutOfMemoryError.'],
  ['t', 'Why are local variables automatically thread-safe while objects may not be?', 'Each thread has its own stack, and a frame belongs to exactly one call on one thread. Local variables, including primitive locals and the reference slots themselves, can only be read and written by the thread executing that frame, so no other thread can race on them.\nThe objects those references point to live on the shared heap, though. If a reference escapes (stored in a field, a static, a shared collection, or passed to another thread), several threads can reach the same object, and its fields need synchronisation, volatile, atomics or immutability. A local reference to an object created in the method and never published (thread confinement) is safe. This is the basis of the Java Memory Model discussion in Module 22.'],
  ['c', 'Deep copy a grid', 'Write `static int[][] deepCopy(int[][] grid)` in class `Grids` that returns a completely independent copy: changing any cell of the copy must not change the original. Rows may have different lengths, and `null` input returns `null`.', `class Grids {
    static int[][] deepCopy(int[][] grid) {
        return grid.clone();
    }
}`, `int[][] a = {{1, 2}, {3}};
int[][] b = Grids.deepCopy(a);
check(b != a, "outer array is a new object");
check(b[0] != a[0] && b[1] != a[1], "each row is a new array");
b[0][0] = 9;
checkEq(1, a[0][0], "original unchanged after editing the copy");
checkEq("[[9, 2], [3]]", Arrays.deepToString(b), "copy has the edit");
checkEq(1, b[1].length, "jagged rows keep their lengths");
check(Grids.deepCopy(null) == null, "null stays null");
checkEq(0, Grids.deepCopy(new int[0][]).length, "empty grid");`, `class Grids {
    static int[][] deepCopy(int[][] grid) {
        if (grid == null) return null;
        int[][] copy = new int[grid.length][];
        for (int i = 0; i < grid.length; i++) {
            copy[i] = grid[i] == null ? null : grid[i].clone();
        }
        return copy;
    }
}`],
  ['c', 'A swap that works', 'Java cannot swap two of the caller’s variables. Write `static void swap(int[] arr, int i, int j)` in class `Swaps` that swaps two elements of an array (visible to the caller), and `static String[] swapped(String a, String b)` that returns a new two-element array `{b, a}`.', `class Swaps {
    static void swap(int[] arr, int i, int j) {
        int t = i;
        i = j;
        j = t;
    }
    static String[] swapped(String a, String b) {
        String t = a; a = b; b = t;
        return new String[] {b, a};
    }
}`, `int[] xs = {1, 2, 3};
Swaps.swap(xs, 0, 2);
checkEq("[3, 2, 1]", Arrays.toString(xs), "swap(xs, 0, 2)");
Swaps.swap(xs, 1, 1);
checkEq("[3, 2, 1]", Arrays.toString(xs), "swapping an element with itself");
String[] p = Swaps.swapped("left", "right");
checkEq("[right, left]", Arrays.toString(p), "swapped(left, right)");`, `class Swaps {
    static void swap(int[] arr, int i, int j) {
        int t = arr[i];
        arr[i] = arr[j];
        arr[j] = t;
    }
    static String[] swapped(String a, String b) {
        return new String[] {b, a};
    }
}`],
  ['c', 'Defensive copies', 'Class `Range` stores two bounds in an `int[]`. Make it safe from aliasing: changing the array passed to the constructor, or the array returned by `bounds()`, must never change the Range. Keep the constructor `Range(int[] bounds)` and the method `int[] bounds()`.', `class Range {
    private final int[] bounds;
    Range(int[] bounds) { this.bounds = bounds; }
    int[] bounds() { return bounds; }
}`, `int[] in = {1, 5};
Range r = new Range(in);
in[0] = 99;
checkEq(1, r.bounds()[0], "constructor must copy its argument");
r.bounds()[1] = 0;
checkEq(5, r.bounds()[1], "getter must return a copy");
check(r.bounds() != r.bounds(), "each call returns a fresh copy");`, `class Range {
    private final int[] bounds;
    Range(int[] bounds) { this.bounds = bounds.clone(); }
    int[] bounds() { return bounds.clone(); }
}`],
],
'cpu-memory-os': [
  ['m', 'What does a CPU core repeat for every machine instruction?', ['Compile, link, load', 'Allocate, mark, sweep', 'Open, read, close', 'Fetch, decode, execute (and write back)'], 3, 'The instruction cycle: fetch from the address in the program counter, decode, execute, store the result.'],
  ['m', 'Which storage can a machine instruction use directly as operands?', ['Registers', 'Files', 'The L3 cache by name', 'Swap space'], 0, 'Instructions operate on registers (and on memory through load/store); caches are transparent to the program.'],
  ['m', 'Roughly how long does a main-memory (RAM) access take on a modern server?', ['About 1 ns', 'About 100 µs', 'About 10 ms', 'About 100 ns'], 3, 'About 100 ns: hundreds of CPU cycles, which is why caches exist.'],
  ['m', 'How many bytes does a typical x86-64 cache line hold?', ['8', '16', '64', '4096'], 2, 'Caches move 64-byte lines; 4096 is a typical page size.'],
  ['m', 'Why is summing an `int[]` usually faster than summing an `ArrayList<Integer>` of the same size?', ['ArrayList is synchronised', 'ArrayList.get is O(n)', 'The JIT never compiles ArrayList code', 'The int[] stores values contiguously; the list stores references to scattered Integer objects'], 3, 'Contiguous primitives give spatial locality; boxed elements need an extra pointer chase per element.'],
  ['m', 'Which loop order over `int[][] grid` is cache-friendly in Java?', ['Outer loop over columns, inner over rows', 'Both are identical', 'Outer loop over rows, inner over columns (`grid[i][j]`, j inner)', 'Random order'], 2, 'Each row is a contiguous array, so walking j inside a row touches consecutive addresses.'],
  ['m', 'What does `Runtime.getRuntime().availableProcessors()` report?', ['Physical sockets', 'The number of running threads', 'The number of NUMA nodes', 'Logical processors available to the JVM (cores × SMT, limited by container quotas)'], 3, 'It counts logical CPUs the JVM may use; since JDK 10 it respects container CPU limits.'],
  ['m', 'What is the main difference between kernel mode and user mode?', ['Kernel mode is faster for arithmetic', 'User mode cannot use registers', 'Only kernel mode may access hardware, page tables and other processes’ memory', 'Kernel mode runs only Java code'], 2, 'Privilege: user code must ask the kernel (via syscalls) for anything touching devices or protection.'],
  ['m', 'Which of these does a process own that its threads share?', ['The program counter', 'The register set', 'The virtual address space and open file descriptors', 'The call stack'], 2, 'PC, registers and stack are per thread; address space and descriptors belong to the process.'],
  ['m', 'Two threads in one JVM each declare a local `int i` in the same method. How many `i` variables exist?', ['One, on the heap', 'One, in Metaspace', 'Zero until the JIT runs', 'Two, one in each thread’s stack frame'], 3, 'Each call has its own frame on its own thread’s stack.'],
  ['m', 'What is a system call?', ['A call to a static method', 'A JNI call to any C library', 'A controlled transition from user mode into the kernel to request a service', 'A call made by the garbage collector'], 2, 'Programs request kernel services (read, write, mmap, clone…) through the syscall interface.'],
  ['m', '`System.out.println("hi")` eventually becomes which system call on Linux?', ['open', 'mmap', 'fork', 'write on file descriptor 1'], 3, 'Standard output is descriptor 1; the bytes are written with write(2).'],
  ['m', 'Why does wrapping a `FileOutputStream` in a `BufferedOutputStream` speed up byte-by-byte writes?', ['It compresses the data', 'It writes on another thread', 'It batches bytes into 8 KB chunks, so far fewer write syscalls are made', 'It skips the page cache'], 2, 'Fewer syscalls: one write per buffer instead of one per byte.'],
  ['m', 'After `channel.write(buf)` returns, where are the bytes guaranteed to be?', ['On the SSD', 'In the CPU L1 cache', 'Nowhere until close()', 'In the OS page cache (RAM), not necessarily on the device'], 3, 'Durability requires force(true)/fsync; write only copies into the kernel’s cache.'],
  ['m', 'A Java `new Thread(r).start()` (platform thread) corresponds to what at the OS level?', ['One OS thread scheduled by the kernel', 'Nothing: the JVM simulates threads', 'A new process', 'A coroutine on the main thread'], 0, 'Platform threads are 1:1 with OS threads; virtual threads (Java 21) are the JVM-scheduled alternative.'],
  ['m', 'Which Java API starts a child process?', ['Thread', 'Runtime.gc', 'ProcessBuilder', 'ClassLoader'], 2, 'ProcessBuilder (or the older Runtime.exec) starts a child process; ProcessHandle (Java 9) inspects processes.'],
  ['m', 'A container has a 1 GiB memory limit and the JVM runs with `-Xmx1g`. What is the likely outcome under load?', ['Nothing: -Xmx includes everything', 'The JVM shrinks Metaspace to zero', 'GC switches to Serial', 'The kernel OOM-kills the process because non-heap memory pushes it over the limit'], 3, 'Heap = limit leaves no room for metaspace, stacks, code cache and native memory.'],
  ['m', 'What does a context switch cost, roughly?', ['Nothing on modern CPUs', 'A few microseconds plus cache disruption', 'About a second', 'Exactly one cycle'], 1, 'Saving/restoring state and refilling caches costs microseconds; thousands per second add up.'],
  ['m', 'Which statement about processes vs threads is correct?', ['A crash in one thread cannot affect others', 'Processes communicate by sharing heap objects', 'Threads are cheaper to create and share memory; processes are isolated', 'A process cannot have more than one thread'], 2, 'That is the core trade-off: sharing and cheapness vs isolation.'],
  ['m', 'Which tool shows the JVM’s native memory breakdown (heap, metaspace, threads, code cache…)?', ['javap', 'jcmd <pid> VM.native_memory with -XX:NativeMemoryTracking enabled', 'jshell', 'jar tf'], 1, 'Native Memory Tracking plus jcmd prints each area’s reserved and committed memory.'],
  ['o', `int ghz = 3;
long cycles = ghz * 1_000_000_000;
System.out.println(cycles);`, ['3000000000', '-1294967296', '3.0E9', 'It does not compile'], 1, 'ghz * 1_000_000_000 is computed in int and overflows before widening to long. Write 1_000_000_000L.'],
  ['o', `System.out.println(64 / Integer.BYTES + " ints per line, " + 64 / Long.BYTES + " longs");`, ['16 ints per line, 8 longs', '8 ints per line, 4 longs', '64 ints per line, 64 longs', '16 ints per line, 4 longs'], 0, 'An int is 4 bytes and a long 8, so a 64-byte line holds 16 ints or 8 longs.'],
  ['o', `Thread t = new Thread(() -> System.out.println("in " + Thread.currentThread().getName()), "w1");
t.run();`, ['in w1', 'in main', 'in Thread-0', 'Nothing is printed'], 1, 'run() is a normal method call on the current thread; only start() creates a new thread.'],
  ['o', `Thread t = new Thread(() -> System.out.println("in " + Thread.currentThread().getName()), "w1");
t.start();
t.join();
System.out.println("back in " + Thread.currentThread().getName());`, ['in w1\nback in main', 'in main\nback in main', 'back in main\nin w1', 'in w1\nback in w1'], 0, 'start() runs the lambda on thread w1; join() waits for it before main continues.'],
  ['o', `Thread t = new Thread(() -> {});
System.out.print(t.getState() + " ");
t.start();
t.join();
System.out.println(t.getState());`, ['NEW TERMINATED', 'RUNNABLE TERMINATED', 'NEW RUNNABLE', 'NEW WAITING'], 0, 'Before start() a thread is NEW; after join() returns it has TERMINATED.'],
  ['o', `int[] shared = new int[1];
Thread t = new Thread(() -> shared[0] = 42);
t.start();
t.join();
System.out.println(shared[0]);`, ['0', '42', 'It does not compile', 'It depends on timing'], 1, 'Threads share the heap; join() guarantees the write is visible to main afterwards.'],
  ['o', `Thread t = new Thread(() -> {});
System.out.println(t.isDaemon() + " " + Thread.currentThread().isDaemon());`, ['true true', 'false false', 'true false', 'false true'], 1, 'Threads inherit daemon status from their creator; main is a non-daemon thread.'],
  ['o', `System.out.println(ProcessHandle.current().pid() == ProcessHandle.current().pid());`, ['true', 'false', 'It throws UnsupportedOperationException', 'It depends on the OS'], 0, 'Both calls describe the same process, so the PIDs are equal.'],
  ['o', `int width = 4;
int row = 2, col = 3;
System.out.println(row * width + col);`, ['9', '11', '14', '20'], 1, 'Row-major flattening: index = row × width + col = 2 × 4 + 3 = 11.'],
  ['o', `java.io.ByteArrayOutputStream sink = new java.io.ByteArrayOutputStream();
java.io.BufferedOutputStream out = new java.io.BufferedOutputStream(sink);
out.write(new byte[]{1, 2, 3});
System.out.print(sink.size() + " ");
out.flush();
System.out.println(sink.size());`, ['3 3', '0 3', '0 0', '3 0'], 1, 'The bytes wait in the buffer until flush() (or the buffer fills), just like batching syscalls.'],
  ['o', `long ns = 100_000;
System.out.println(ns / 1_000 + " us = " + ns / 1_000_000.0 + " ms");`, ['100 us = 0.1 ms', '100 us = 0 ms', '100000 us = 100.0 ms', '0 us = 0.1 ms'], 0, '100,000 ns is 100 µs; dividing by a double keeps the fraction: 0.1 ms.'],
  ['o', `Runnable r = () -> System.out.print(Thread.currentThread().getName() + " ");
Thread a = new Thread(r, "A");
a.start(); a.join();
Thread b = new Thread(r, "B");
b.start(); b.join();
r.run();
System.out.println();`, ['A B main ', 'main main main ', 'A B ', 'B A main '], 0, 'Each join() forces the order; r.run() runs on main.'],
  ['t', 'What is the difference between a process and a thread? Relate it to the JVM.', 'A process is the OS unit of isolation and resource ownership: it has a private virtual address space, file descriptors, environment and at least one thread. A thread is the unit of scheduling: it has its own program counter, registers and stack, and shares the heap, statics and descriptors of its process. Threads are cheap to create and communicate through shared objects (needing synchronisation); processes are isolated and must use IPC such as pipes or sockets.\nA running JVM is one process. Each platform java.lang.Thread maps 1:1 to an OS thread with its own stack; all of them share the one Java heap. Java 21 virtual threads are scheduled by the JVM on a small pool of carrier threads. ProcessBuilder starts a separate child process that shares nothing with the JVM.'],
  ['t', 'Explain the memory hierarchy and why it matters for Java performance.', 'Registers answer in under a nanosecond, L1 cache in about 1 ns, L2 in about 4 ns, L3 in about 15 ns, RAM in about 100 ns, an SSD in about 100 µs and a disk seek in about 10 ms. Each level is larger and slower. Caches load 64-byte lines and reward spatial and temporal locality, and the prefetcher rewards sequential access.\nFor Java this means data layout matters as much as big-O: an int[] is contiguous, while a List<Integer> or LinkedList forces a pointer chase per element, often 10× slower. Walking 2-D arrays row by row, using primitive arrays in hot loops and keeping working sets small all exploit the hierarchy. JDK work such as Project Valhalla value classes exists largely to improve layout.'],
  ['t', 'What is a system call, and how does a Java println reach the terminal?', 'A system call is a controlled entry into the kernel: user code places a syscall number and arguments in registers and executes a trap instruction; the kernel validates the request in privileged mode, performs it and returns. Files, sockets, memory mappings, threads and process creation are all requested this way, because user-mode code cannot touch hardware.\nSystem.out.println encodes the string with the stdout charset, passes the bytes through PrintStream and BufferedOutputStream to a FileOutputStream for descriptor 1, and native JDK code calls write(1, buf, len). The kernel hands the bytes to the terminal or pipe driver. strace -f java Main on Linux shows these write calls.'],
  ['t', 'Why can a JVM run with -Xmx512m use far more than 512 MB, and how do you size a container for it?', 'Xmx limits only the Java heap. The process also needs Metaspace for class metadata, the code cache for JIT-compiled code, a stack per thread, GC bookkeeping (remembered sets, mark bitmaps), direct and mapped ByteBuffers, and the JVM’s own native allocations. All of this counts toward the resident set size that the OS and container limits see.\nIn containers, prefer -XX:MaxRAMPercentage (for example 70–75) over a hard -Xmx equal to the limit, leave headroom for non-heap memory, and measure with -XX:NativeMemoryTracking=summary and jcmd <pid> VM.native_memory. If the container is OOM-killed there is no Java OutOfMemoryError, just exit code 137.'],
  ['t', 'What is a context switch and why do thousands of platform threads hurt throughput?', 'A context switch is the kernel saving one thread’s registers and state and restoring another’s so a core can run it. It costs a few microseconds directly, plus indirect costs: the new thread finds L1/L2 caches and TLB entries cold. It happens when a time slice ends, a thread blocks on I/O or a lock, or a higher-priority thread wakes.\nWith thousands of busy platform threads on a few cores, the scheduler switches constantly, memory fills with reserved stacks (around 1 MB each), and lock contention grows. That is why CPU-bound pools are sized near the core count, why servers moved to non-blocking I/O, and why Java 21 virtual threads, which switch in user space and use small growable stacks, help blocking-style code scale.'],
  ['t', 'Explain why returning from write() does not make data durable, and what a database does about it.', 'Storage is far slower than RAM, so the kernel keeps file data in the page cache: write() copies the bytes into kernel memory and returns immediately, and the kernel flushes dirty pages to the device later. If power fails before the flush, the data is lost even though the program saw a successful write. Some devices also have volatile write caches.\nDatabases therefore append to a write-ahead log and call fsync (in Java, FileChannel.force(true), or open with StandardOpenOption.SYNC/DSYNC) before acknowledging a commit. Because fsync is expensive, they batch many commits into one flush (group commit). The trade-off between durability and latency is configurable in most databases.'],
  ['t', 'What is cache locality? Give a Java example of good and bad locality.', 'Caches fetch whole 64-byte lines and hardware prefetchers predict sequential access, so code that touches neighbouring addresses (spatial locality) or reuses recent data (temporal locality) mostly hits in L1/L2. Code that jumps around memory misses and waits about 100 ns per RAM access.\nGood: summing an int[] in index order, or iterating int[][] grid with the column index in the inner loop, because each row is one contiguous array. Bad: the same grid walked column by column, a LinkedList traversal, or a HashMap<Integer, Integer> whose boxed keys and entries live in separate heap objects. Same big-O, often 5–20× different speed.'],
  ['t', 'How does the OS protect one process from another?', 'Each process gets a virtual address space: the kernel’s page tables map its virtual addresses to physical frames, and the memory management unit checks every access. A process cannot form an address that reaches another process’s frames, and an invalid access raises a fault (a segmentation fault on Unix). User mode also forbids privileged instructions, so a process cannot rewrite page tables or talk to devices directly.\nAll shared resources go through system calls where the kernel checks permissions: file modes and ACLs, socket ports, signals to other processes. Processes communicate only through kernel-mediated channels (pipes, sockets, shared memory mappings they both opt into). This is why a crashed JVM cannot corrupt another process.'],
  ['t', 'What happens, step by step, when you run java Main?', 'The shell forks and execs the java launcher; the kernel creates a process with a fresh address space, maps the launcher and libjvm, and starts its main thread. The launcher parses options, creates the JVM: it reserves the heap with mmap, creates GC, JIT compiler and other service threads, and boots the system classes from the runtime image (lib/modules).\nThe application class loader then finds Main.class on the class path, loads, links and initialises it, and the launcher calls public static void main(String[]) on the main thread. Bytecode starts in the interpreter; hot methods get JIT-compiled. When main returns and no non-daemon threads remain, the JVM runs shutdown hooks and the process exits with a status code.'],
  ['t', 'When would you use multiple processes instead of multiple threads in a Java system?', 'Use separate processes when you need isolation: untrusted or crash-prone native code, plugins that could leak memory, workloads with different memory or security settings, or tools you just invoke (git, ffmpeg) through ProcessBuilder. A crash, OOM or memory leak then stays inside that process and can be restarted independently.\nUse threads when tasks share data and must communicate cheaply, such as request handling in one service. Modern architectures combine both: each service is one JVM process with thread or virtual-thread concurrency inside, and containers or Kubernetes run many processes for isolation and scaling. Unlike CPython, Java does not need processes for CPU parallelism, because its threads run in parallel.'],
  ['c', 'Count cache misses', 'Write class `LineCache` with a constructor `LineCache(int lines, int lineBytes)` and methods `boolean access(long address)` (returns true on a hit, false on a miss) and `int misses()`. The cache holds at most `lines` lines and evicts the **least recently used** line when full. An address belongs to line `address / lineBytes`.', `class LineCache {
    LineCache(int lines, int lineBytes) { }
    boolean access(long address) { return true; }
    int misses() { return 0; }
}`, `LineCache c = new LineCache(2, 64);
check(!c.access(0), "first access to line 0 misses");
check(c.access(63), "address 63 is on line 0: hit");
check(!c.access(64), "line 1 misses");
check(c.access(0), "line 0 still cached");
check(!c.access(128), "line 2 misses and evicts line 1 (least recently used)");
check(c.access(10), "line 0 was used recently, so it stayed");
check(!c.access(70), "line 1 was evicted");
checkEq(4, c.misses(), "four misses in total");
LineCache seq = new LineCache(4, 64);
for (long a = 0; a < 1024; a += 4) seq.access(a);
checkEq(16, seq.misses(), "sequential ints: one miss per 64-byte line");`, `class LineCache {
    private final int lineBytes;
    private final java.util.LinkedHashMap<Long, Boolean> lines;
    private int misses;

    LineCache(int capacity, int lineBytes) {
        this.lineBytes = lineBytes;
        this.lines = new java.util.LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(java.util.Map.Entry<Long, Boolean> e) {
                return size() > capacity;
            }
        };
    }

    boolean access(long address) {
        long line = address / lineBytes;
        if (lines.get(line) != null) return true;
        misses++;
        lines.put(line, true);
        return false;
    }

    int misses() { return misses; }
}`],
  ['c', 'Count the write calls', 'Write class `Batching` with `static int writes(int totalBytes, int bufferSize)`: the number of `write` system calls needed to send `totalBytes` one byte at a time through a buffer of `bufferSize` bytes that is flushed whenever it is full and once at the end. A `bufferSize` of 0 or 1 means unbuffered (one call per byte). Zero bytes need zero calls.', `class Batching {
    static int writes(int totalBytes, int bufferSize) {
        return totalBytes / bufferSize;
    }
}`, `checkEq(1000, Batching.writes(1000, 0), "unbuffered: one call per byte");
checkEq(1000, Batching.writes(1000, 1), "a 1-byte buffer is unbuffered");
checkEq(128, Batching.writes(1_048_576, 8192), "1 MiB through 8 KiB");
checkEq(2, Batching.writes(8193, 8192), "one full buffer plus a final partial flush");
checkEq(1, Batching.writes(5, 8192), "small data: one flush at the end");
checkEq(0, Batching.writes(0, 8192), "nothing to write");`, `class Batching {
    static int writes(int totalBytes, int bufferSize) {
        if (totalBytes == 0) return 0;
        if (bufferSize <= 1) return totalBytes;
        return (totalBytes + bufferSize - 1) / bufferSize;
    }
}`],
  ['c', 'Parallel sum with threads', 'Write class `ParSum` with `static long sum(int[] a, int threads)` that splits the array into `threads` contiguous chunks, sums each chunk on its own `Thread`, waits for all of them with `join()`, and returns the total. It must work when the array length is not a multiple of `threads` and when `threads` exceeds the length. Declare `throws InterruptedException`.', `class ParSum {
    static long sum(int[] a, int threads) throws InterruptedException {
        long total = 0;
        for (int i = 0; i < a.length / threads; i++) total += a[i];
        return total;
    }
}`, `int[] a = new int[1001];
for (int i = 0; i < a.length; i++) a[i] = i;
checkEq(500500L, ParSum.sum(a, 4), "1001 elements over 4 threads");
checkEq(500500L, ParSum.sum(a, 1), "single thread");
checkEq(6L, ParSum.sum(new int[]{1, 2, 3}, 8), "more threads than elements");
checkEq(0L, ParSum.sum(new int[0], 3), "empty array");
int[] big = new int[100_000];
Arrays.fill(big, 1_000_000);
checkEq(100_000_000_000L, ParSum.sum(big, 3), "sum uses long, no int overflow");`, `class ParSum {
    static long sum(int[] a, int threads) throws InterruptedException {
        long[] partial = new long[threads];
        Thread[] ts = new Thread[threads];
        int chunk = (a.length + threads - 1) / threads;
        for (int t = 0; t < threads; t++) {
            final int id = t, from = Math.min(a.length, t * chunk), to = Math.min(a.length, from + chunk);
            ts[t] = new Thread(() -> {
                long s = 0;
                for (int i = from; i < to; i++) s += a[i];
                partial[id] = s;
            });
            ts[t].start();
        }
        long total = 0;
        for (int t = 0; t < threads; t++) { ts[t].join(); total += partial[t]; }
        return total;
    }
}`],
],
'compile-interpret-bytecode': [
  ['m', 'What is the precise answer to “Is Java compiled or interpreted?”', ['Interpreted, like Python', 'Compiled to native code, like C', 'Both: compiled to bytecode by javac, then interpreted and JIT-compiled by the JVM', 'Neither: it is transpiled to C'], 2, 'Two stages: AOT to bytecode, then interpretation plus JIT compilation at run time.'],
  ['m', 'What is the main drawback of a classic ahead-of-time native binary?', ['Slow startup', 'It needs an interpreter', 'It cannot be optimised', 'It runs only on the OS and CPU it was built for'], 3, 'A native binary targets one platform; you ship one build per OS/CPU pair.'],
  ['m', 'Why is a pure interpreter slower than compiled code?', ['It cannot use the heap', 'It must run on one core', 'It garbage-collects after every instruction', 'Each instruction pays fetch, decode and dispatch overhead'], 3, 'The dispatch loop costs many machine instructions per interpreted instruction.'],
  ['m', 'Why is it called “bytecode”?', ['Every instruction is exactly 8 bytes', 'It is stored as a byte[] in the heap', 'Opcodes are one byte long', 'It encodes bytes only'], 2, 'Each JVM opcode is one byte (about 200 are defined), possibly followed by operands.'],
  ['m', 'What are the first four bytes of every class file?', ['0xDEADBEEF', '0x7F454C46', '0x504B0304', '0xCAFEBABE'], 3, 'CAFEBABE is the class-file magic; 7F 45 4C 46 is ELF and 50 4B 03 04 is ZIP (jar).'],
  ['m', 'A class file has major version 61. Which is the oldest Java that can run it?', ['Java 8', 'Java 11', 'Java 17', 'Java 21'], 2, 'Major version minus 44: 61 − 44 = 17, so Java 17 or later.'],
  ['m', 'What does `UnsupportedClassVersionError` indicate?', ['A missing dependency', 'A corrupted jar', 'The class was compiled for a newer Java than the running JVM', 'A class with no main method'], 2, 'An older JVM refuses class files whose major version it does not know.'],
  ['m', 'What does `javac --release 11` guarantee that `-source 11 -target 11` alone does not?', ['Faster code', 'Native output', 'Preview features enabled', 'Only Java 11 APIs are used (it compiles against the Java 11 API signatures)'], 3, '--release also checks the platform API, so you cannot accidentally call a newer method.'],
  ['m', 'In `javap -c` output, what does `iadd` do?', ['Pops two ints from the operand stack and pushes their sum', 'Adds a local variable to the constant pool', 'Increments local 1', 'Adds two longs'], 0, 'Typed stack arithmetic: i = int; ladd, fadd, dadd handle the other types.'],
  ['m', 'What does the JVM’s constant pool hold?', ['Only string literals', 'All static fields’ values', 'Class and member references, literals and other constants the class uses, each stored once', 'The bytecode itself'], 2, 'Names, descriptors, method/field references, strings and numeric constants, referenced by index.'],
  ['m', 'Why is JVM bytecode stack-based rather than register-based?', ['Stacks are faster in hardware', 'Registers are not available in Java', 'Because of garbage collection', 'Compact, CPU-independent instructions that are easy to verify'], 3, 'No assumption about register counts, one-byte instructions, tractable type verification.'],
  ['m', 'In HotSpot’s tiered compilation, what is tier 4?', ['The interpreter', 'C1 without profiling', 'C1 with full profiling', 'C2 optimised code'], 3, '0 = interpreter, 1–3 = C1 variants, 4 = C2.'],
  ['m', 'Where does the JIT store compiled machine code?', ['In the code cache', 'In the heap', 'In the class file', 'In Metaspace'], 0, 'The code cache (ReservedCodeCacheSize) holds nmethods produced by C1 and C2.'],
  ['m', 'What is on-stack replacement (OSR)?', ['Replacing a thread’s stack with a bigger one', 'Garbage collecting stack frames', 'Switching a long-running loop from interpreted to compiled code while it runs', 'Moving locals to the heap'], 2, 'OSR lets a hot loop in a method called once (like main) get compiled mid-execution.'],
  ['m', 'What triggers deoptimisation?', ['A GC cycle', 'Calling System.gc()', 'Too many threads', 'A failed assumption, such as a new subclass reaching a devirtualised call'], 3, 'Speculative optimisations are guarded; when a guard fails the JVM falls back to the interpreter.'],
  ['m', 'Which optimisation lets C2 avoid allocating an object that never leaves its method?', ['Escape analysis with scalar replacement', 'Inlining', 'Loop unrolling', 'Constant folding'], 0, 'Non-escaping objects can be broken into scalars in registers.'],
  ['m', 'Why is a single `nanoTime()` around one call a poor benchmark?', ['nanoTime is inaccurate', 'It disables the JIT', 'It measures interpretation, class loading and JIT activity instead of steady state', 'It only measures GC'], 2, 'Warm-up dominates early calls; use JMH with warm-up iterations.'],
  ['m', 'What is the main trade-off of GraalVM Native Image?', ['Slower startup', 'It requires a JVM at run time', 'It cannot run Spring', 'Fast startup and low memory, but a closed-world build that needs reflection configuration and slow builds'], 3, 'AOT native executables start in milliseconds; dynamic features need metadata.'],
  ['m', 'What does Project Leyden’s AOT cache (Java 24/25) speed up?', ['Garbage collection', 'Startup and warm-up, by reusing class loading, linking and profiles from a training run', 'Network I/O', 'Compilation by javac'], 1, 'JEP 483 (24) caches loaded and linked classes; JEPs 514/515 (25) simplify it and add method profiles.'],
  ['m', 'Which language runtime is closest in design to the JVM?', ['Go', 'Rust', '.NET (C# compiled to IL, JIT at run time)', 'C'], 2, 'C# compiles to IL bytecode that the CLR JIT-compiles, like Java.'],
  ['o', `String s = "ja" + "va";
System.out.println(s == "java");`, ['true', 'false', 'It does not compile', 'It depends on the JIT'], 0, 'javac folds the constant expression to "java" at compile time, so both refer to the same pooled literal.'],
  ['o', `String a = "ja";
String s = a + "va";
System.out.println(s == "java");`, ['true', 'false', 'It throws NullPointerException', 'It depends on the JIT'], 1, 'a is not a constant variable, so the concatenation runs at run time and creates a new String.'],
  ['o', `final String a = "ja";
String s = a + "va";
System.out.println(s == "java");`, ['true', 'false', 'It does not compile', 'Only on Java 21+'], 0, 'A final local initialised with a constant is a compile-time constant, so javac folds the expression.'],
  ['o', `System.out.println(Integer.toHexString(0xCAFEBABE) + " " + (0xCAFEBABE < 0));`, ['CAFEBABE false', 'cafebabe true', 'cafebabe false', '-35014542 true'], 1, 'The literal fits in 32 bits with the top bit set, so as an int it is negative; toHexString prints lowercase.'],
  ['o', `System.out.println("Java " + 21 + 44);`, ['Java 65', 'Java 2144', 'Java 21 44', 'It does not compile'], 1, 'Left to right: "Java " + 21 is a String, then + 44 appends "44".'],
  ['o', `System.out.println("Java " + (65 - 44));`, ['Java 21', 'Java 6544', 'Java 65-44', 'Java 65'], 0, 'The parentheses compute 21 first.'],
  ['o', `Deque<Integer> s = new ArrayDeque<>();
s.push(2);
s.push(3);
s.push(s.pop() - s.pop());
System.out.println(s);`, ['[1]', '[-1]', '[5]', '[3, 2]'], 0, 'The first pop() returns 3 (top), the second 2, so 3 − 2 = 1. JVM isub computes second-from-top minus top, i.e. 2 − 3.'],
  ['o', `int i = 10;
i = i++ + ++i;
System.out.println(i);`, ['21', '22', '20', '23'], 1, 'i++ pushes 10 and makes i 11; ++i makes i 12 and pushes 12; 10 + 12 = 22 is stored into i.'],
  ['o', `long big = Integer.MAX_VALUE + 1;
System.out.println(big);`, ['2147483648', '-2147483648', '0', 'It does not compile'], 1, 'The int addition overflows (folded by javac) before widening to long.'],
  ['o', `final boolean DEBUG = false;
if (DEBUG) System.out.println("debug");
System.out.println("done");`, ['debug\ndone', 'done', 'It does not compile: unreachable code', 'Nothing'], 1, 'if (constant false) is allowed for conditional compilation; javac drops the branch.'],
  ['o', `System.out.println("Aa".hashCode() == "BB".hashCode());`, ['true', 'false', 'It depends on the JVM', 'It throws an exception'], 0, 'Both hash to 2112. switch on strings compiles to a hashCode switch followed by equals checks, so collisions are handled.'],
  ['o', `public class Main {
    static class Lazy {
        static { System.out.println("Lazy initialised"); }
        static int value = 7;
    }
    public static void main(String[] args) {
        System.out.println("main starts");
        System.out.println(Lazy.value);
    }
}`, ['Lazy initialised\nmain starts\n7', 'main starts\nLazy initialised\n7', 'main starts\n7', 'main starts\n7\nLazy initialised'], 1, 'The JVM loads and initialises a class lazily, on first active use (here reading a non-constant static field).'],
  ['t', 'Is Java compiled or interpreted? Explain the full pipeline.', 'Both. javac compiles source code ahead of time into platform-neutral bytecode stored in class files; it does parsing, type checking, overload resolution and constant folding. The class file contains bytecode for a stack-based virtual machine plus a constant pool and metadata.\nAt run time the JVM loads and verifies the classes, starts executing methods in the interpreter while profiling them, and compiles hot methods to native machine code with the JIT: C1 first for quick code, C2 later for optimised code based on the profile (tiered compilation). Failed speculations are undone by deoptimisation. So the answer is compiled to bytecode, then interpreted and JIT-compiled.'],
  ['t', 'Why did Java choose bytecode and a virtual machine instead of compiling straight to native code?', 'Portability: one class file runs on every OS and CPU with a JVM, so libraries ship once (Maven Central) and code can move between Windows, Linux, x64 and ARM64 unchanged. Safety: the bytecode verifier proves type safety and stack discipline before execution, which mattered for applets and still matters for loading code dynamically.\nIt also enables run-time features: dynamic class loading, reflection, bytecode generation (Spring, Hibernate, Mockito proxies), debuggers and agents. And the JIT can optimise using the actual run’s profile, sometimes beating static compilers. The costs are warm-up time and runtime memory, which CDS, AOT caches and native images address.'],
  ['t', 'Explain HotSpot tiered compilation and what the JIT does with profiling data.', 'Methods start in the interpreter (tier 0), which counts invocations and backedges and records branch and type profiles. When counters cross thresholds the method is compiled by C1, usually at tier 3 with profiling code, giving fast-enough native code quickly. If it stays hot, C2 recompiles it at tier 4 using the collected profile. Trivial methods may go to tier 1 directly.\nWith the profile C2 inlines hot callees, devirtualises call sites that only ever saw one or two receiver classes, prunes branches never taken, removes allocations via escape analysis, and hoists checks out of loops. All speculative assumptions are guarded; a failure triggers deoptimisation back to the interpreter and later recompilation.'],
  ['t', 'What is deoptimisation and why is it essential to the JIT?', 'Deoptimisation is the JVM discarding compiled code and continuing execution in the interpreter. It happens when an assumption baked into the compiled code becomes false: a class hierarchy changes (a second implementation of an interface is loaded), an untaken branch is taken, or a type check speculated to always pass fails. The JVM rebuilds interpreter frames from the compiled frame’s state and resumes.\nIt is essential because it lets C2 speculate aggressively using profiles from this run, which a static compiler cannot safely do. Correctness never depends on a guess, only performance. You can see it in -XX:+PrintCompilation as “made not entrant”. Frequent deopt cycles can indicate megamorphic or unstable code paths.'],
  ['t', 'How do you read javap -c output? Walk through a simple method.', 'javap -c disassembles the bytecode of each method; -v adds the constant pool, stack sizes and attributes, and -p includes private members. Instructions are stack operations with a type prefix: i int, l long, f float, d double, a reference. Loads push a local slot, stores pop into one, arithmetic pops operands and pushes a result, invoke* pops a receiver and arguments.\nFor static int add(int a, int b) { return a + b; } the output is iload_0, iload_1, iadd, ireturn: push a, push b, add them, return the top. A constructor call appears as new, dup, arguments, invokespecial <init>. String concatenation since Java 9 appears as invokedynamic makeConcatWithConstants, and lambdas as invokedynamic with LambdaMetafactory.'],
  ['t', 'What is a class-file version and how do --release and UnsupportedClassVersionError relate to it?', 'Each class file records a major version: Java N produces N + 44, so 52 for Java 8, 55 for 11, 61 for 17, 65 for 21 and 69 for 25. A JVM accepts class files up to its own version and rejects newer ones with UnsupportedClassVersionError, whose message names the version found.\njavac --release N compiles for Java N: it sets the target version and also compiles against Java N’s API signatures, so using a newer method fails at compile time instead of at run time with NoSuchMethodError. Libraries use it to support older runtimes, and multi-release jars ship extra versioned classes under META-INF/versions/N.'],
  ['t', 'Why can Java beat C++ in some benchmarks yet lose in others?', 'The JIT optimises with information a static compiler lacks: which classes actually appear at call sites (allowing inlining of virtual calls), which branches are hot, which loops matter, and the exact CPU features available (AVX-512 and so on). It can also recompile when the workload changes. Allocation in the JVM is a pointer bump in a thread-local buffer, often cheaper than malloc.\nIt loses on warm-up time, memory footprint (heap headroom, JIT data, object headers), GC pauses or barriers, and data layout: objects are reached through references and arrays of objects are arrays of pointers, hurting cache locality, whereas C++ can store values inline. Project Valhalla’s value classes aim to close that gap.'],
  ['t', 'How would you reduce the startup time of a Java service or CLI?', 'First measure: class loading, Spring context creation, and JIT warm-up usually dominate. Cheap wins are fewer dependencies and less classpath scanning, lazy initialisation, and Class Data Sharing: the default CDS archive is on since Java 12, and AppCDS archives your own classes.\nThen the Leyden AOT cache (Java 24 JEP 483, Java 25 JEPs 514/515): run once with -XX:AOTCacheOutput=app.aot to train, then start with -XX:AOTCache=app.aot to skip loading, linking and some profiling. For the extreme, compile a GraalVM native image (Spring Boot supports it): millisecond startup and low memory, at the cost of slow builds, reflection metadata, and usually lower peak throughput than C2.'],
  ['t', 'How should you benchmark Java code correctly?', 'Use JMH, the OpenJDK microbenchmark harness. It runs each benchmark in forked JVMs to isolate JIT decisions, performs warm-up iterations so measurements reflect compiled steady-state code, and repeats measurement iterations to report mean and error. Results must be returned or consumed by a Blackhole so the JIT cannot eliminate the work as dead code, and inputs should come from @State fields so they are not constant-folded.\nAvoid hand-written nanoTime loops: they measure interpretation and compilation, are distorted by dead-code elimination, GC pauses and CPU frequency scaling, and often report impossible numbers. For whole services, warm up, use realistic load and percentiles, and profile (async-profiler, JFR) rather than guess.'],
  ['t', 'What is the bytecode verifier and why does the JVM need it?', 'Before a class is linked, the verifier checks its bytecode: every instruction gets operands of the right type, the operand stack never underflows or overflows its declared max_stack, locals are initialised before use, jumps land on instruction boundaries, objects are constructed before use, and access rules (private, final) are respected. Since Java 6/7 javac emits StackMapTable frames so verification is a fast linear type check.\nThe JVM needs it because class files can come from anywhere: other compilers, bytecode generators, network downloads or hand-edited files. Verified code cannot forge pointers or corrupt the heap, which is what makes Java memory-safe at run time, not just at compile time. Errors surface as VerifyError when the class is loaded.'],
  ['c', 'Evaluate reverse Polish notation', 'Write class `Rpn` with `static int eval(String expr)` that evaluates integer RPN with tokens separated by single spaces: numbers (possibly negative, like `-3`) and the operators `+ - * /` (integer division). Use a stack, as the JVM does: for `a b -` the result is `a - b`. Throw `IllegalArgumentException` if the stack does not end with exactly one value.', `class Rpn {
    static int eval(String expr) {
        java.util.Deque<Integer> st = new java.util.ArrayDeque<>();
        for (String t : expr.split(" ")) {
            switch (t) {
                case "+" -> st.push(st.pop() + st.pop());
                case "-" -> st.push(st.pop() - st.pop());
                case "*" -> st.push(st.pop() * st.pop());
                case "/" -> st.push(st.pop() / st.pop());
                default -> st.push(Integer.parseInt(t));
            }
        }
        return st.pop();
    }
}`, `checkEq(20, Rpn.eval("2 3 + 4 *"), "(2 + 3) * 4");
checkEq(-1, Rpn.eval("2 3 -"), "operand order: 2 - 3");
checkEq(3, Rpn.eval("7 2 /"), "integer division 7 / 2");
checkEq(-6, Rpn.eval("-3 2 *"), "negative numbers");
checkEq(42, Rpn.eval("42"), "a single number");
boolean threw = false;
try { Rpn.eval("1 2"); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "two values left on the stack is an error");`, `class Rpn {
    static int eval(String expr) {
        java.util.Deque<Integer> st = new java.util.ArrayDeque<>();
        for (String t : expr.split(" ")) {
            switch (t) {
                case "+", "-", "*", "/" -> {
                    int b = st.pop(), a = st.pop();
                    st.push(switch (t) {
                        case "+" -> a + b;
                        case "-" -> a - b;
                        case "*" -> a * b;
                        default -> a / b;
                    });
                }
                default -> st.push(Integer.parseInt(t));
            }
        }
        if (st.size() != 1) throw new IllegalArgumentException("malformed: " + expr);
        return st.pop();
    }
}`],
  ['c', 'Class-file versions', 'Write class `Versions` with `static int major(int java)` (Java 5 and later: `java + 44`) and `static String java(int major)`: returns `"Java N"` for majors 49 and up (`"Java 21"` for 65), `"Java 1.N"` for 45–48 (45 → `"Java 1.1"`, 48 → `"Java 1.4"`), and throws `IllegalArgumentException` below 45.', `class Versions {
    static int major(int java) { return java + 45; }
    static String java(int major) { return "Java " + (major - 45); }
}`, `checkEq(52, Versions.major(8), "Java 8");
checkEq(65, Versions.major(21), "Java 21");
checkEq(69, Versions.major(25), "Java 25");
checkEq("Java 21", Versions.java(65), "65");
checkEq("Java 17", Versions.java(61), "61");
checkEq("Java 5", Versions.java(49), "49");
checkEq("Java 1.4", Versions.java(48), "48");
checkEq("Java 1.1", Versions.java(45), "45");
boolean threw = false;
try { Versions.java(44); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "44 is not a class-file version");`, `class Versions {
    static int major(int java) { return java + 44; }

    static String java(int major) {
        if (major < 45) throw new IllegalArgumentException("not a class-file version: " + major);
        if (major <= 48) return "Java 1." + (major - 44);
        return "Java " + (major - 44);
    }
}`],
  ['c', 'A mini bytecode interpreter', 'Write class `Vm` with `static int run(String[] code, int[] locals)` that interprets these instructions on an int operand stack: `iconst N` (push N), `iload N` (push local N), `istore N` (pop into local N), `iadd`, `isub`, `imul` (pop b, pop a, push a op b) and `ireturn` (pop and return). Throw `IllegalStateException` if the code ends without `ireturn`.', `class Vm {
    static int run(String[] code, int[] locals) {
        return 0;
    }
}`, `int[] loc = {2, 3, 0};
String[] prog = {"iload 0", "iload 1", "iadd", "iconst 4", "imul", "istore 2", "iload 2", "ireturn"};
checkEq(20, Vm.run(prog, loc), "(a + b) * 4");
checkEq(20, loc[2], "istore wrote local 2");
checkEq(-1, Vm.run(new String[]{"iconst 2", "iconst 3", "isub", "ireturn"}, new int[0]), "isub is a - b");
checkEq(7, Vm.run(new String[]{"iconst 7", "ireturn", "iconst 9", "ireturn"}, new int[0]), "returns at the first ireturn");
boolean threw = false;
try { Vm.run(new String[]{"iconst 1"}, new int[0]); } catch (IllegalStateException e) { threw = true; }
check(threw, "missing ireturn");`, `class Vm {
    static int run(String[] code, int[] locals) {
        int[] stack = new int[code.length];
        int sp = 0;
        for (String line : code) {
            String[] p = line.split(" ");
            switch (p[0]) {
                case "iconst" -> stack[sp++] = Integer.parseInt(p[1]);
                case "iload" -> stack[sp++] = locals[Integer.parseInt(p[1])];
                case "istore" -> locals[Integer.parseInt(p[1])] = stack[--sp];
                case "iadd" -> { int b = stack[--sp], a = stack[--sp]; stack[sp++] = a + b; }
                case "isub" -> { int b = stack[--sp], a = stack[--sp]; stack[sp++] = a - b; }
                case "imul" -> { int b = stack[--sp], a = stack[--sp]; stack[sp++] = a * b; }
                case "ireturn" -> { return stack[--sp]; }
                default -> throw new IllegalArgumentException(line);
            }
        }
        throw new IllegalStateException("no ireturn");
    }
}`],
],
'number-systems': [
  ['m', 'What is `0b101010` in decimal?', ['40', '52', '21', '42'], 3, '32 + 8 + 2 = 42.'],
  ['m', 'How many bits does one hexadecimal digit represent?', ['2', '3', '4', '8'], 2, '16 = 2⁴, so each hex digit is exactly one nibble.'],
  ['m', 'What is the value of the Java literal `010`?', ['10', '2', 'It does not compile', '8'], 3, 'A leading zero makes the literal octal: 1 × 8 = 8.'],
  ['m', 'How many distinct values can a `byte` hold?', ['127', '128', '255', '256'], 3, '2⁸ = 256 patterns, mapped to −128 … 127.'],
  ['m', 'In two’s complement, what is the 8-bit pattern `1111 1111`?', ['255', '−127', '−1', '−128'], 2, 'The top bit weighs −128; −128 + 127 = −1.'],
  ['m', 'How do you negate an integer in two’s complement?', ['Flip the top bit', 'Subtract it from 0xFF', 'Reverse the bit order', 'Invert all bits and add one'], 3, 'That is why -x == ~x + 1 holds for every int.'],
  ['m', 'Which Java integer type is unsigned?', ['byte', 'short', 'char', 'long'], 2, 'char is a 16-bit unsigned UTF-16 code unit; all other integer types are signed.'],
  ['m', 'What is the range of `int`?', ['−2³¹ … 2³¹', '0 … 2³² − 1', '−2³² … 2³² − 1', '−2³¹ … 2³¹ − 1'], 3, '32-bit two’s complement: one more negative value than positive.'],
  ['m', 'Why does `byte b = 1; b = b + 1;` fail to compile?', ['byte has no + operator', '1 is a long literal', 'b is final', 'b + 1 is an int (numeric promotion) and needs a cast to byte'], 3, 'Arithmetic on byte/short/char is done in int. b += 1 compiles because compound assignment casts.'],
  ['m', 'Which call throws instead of overflowing?', ['Math.abs', 'Integer.sum', 'Math.addExact', 'Math.floorMod'], 2, 'The *Exact methods (Java 8) throw ArithmeticException on overflow.'],
  ['m', 'Why is `(low + high) / 2` unsafe in binary search over a huge array?', ['It rounds the wrong way', 'It is slower than a shift', 'It is not allowed on indexes', 'low + high can overflow int and go negative'], 3, 'Use low + (high - low) / 2 or (low + high) >>> 1.'],
  ['m', 'What does `x >>> 1` do differently from `x >> 1` for negative x?', ['It fills the top bit with 0 instead of copying the sign bit', 'Nothing', 'It shifts left', 'It rotates the bits'], 0, '>>> is the logical (unsigned) shift; >> is arithmetic and preserves the sign.'],
  ['m', 'What is `1 << 32` for an int?', ['0', '4294967296', '1', 'It throws'], 2, 'The shift distance is masked to 5 bits (mod 32), so it is 1 << 0.'],
  ['m', 'Which expression tests whether a positive int `n` is a power of two?', ['n % 2 == 0', '(n | (n - 1)) == 0', '(n & (n - 1)) == 0', '(n ^ 1) == 0'], 2, 'A power of two has one set bit; n − 1 flips it and sets all lower bits, so the AND is zero.'],
  ['m', 'What does `n & (n - 1)` compute?', ['n with its lowest set bit cleared', 'The lowest set bit', 'n rounded up to a power of two', 'n with all bits inverted'], 0, 'Kernighan’s trick: subtracting one flips the lowest set bit and the zeros below it.'],
  ['m', 'Why is `n % 2 == 1` a buggy odd test in Java?', ['% is slow', 'It fails for zero', 'It overflows', 'For negative odd n the remainder is −1'], 3, 'Java’s % takes the sign of the dividend: −3 % 2 == −1.'],
  ['m', 'What is network byte order?', ['Little-endian', 'Big-endian', 'Whatever the sender’s CPU uses', 'UTF-8'], 1, 'TCP/IP headers send the most significant byte first.'],
  ['m', 'What byte order does a new `ByteBuffer` use?', ['The CPU’s native order', 'Little-endian', 'Big-endian', 'It must be set before use'], 2, 'ByteBuffer defaults to BIG_ENDIAN regardless of hardware; ByteOrder.nativeOrder() reports the CPU’s.'],
  ['m', 'A byte with bits `1100 1000` is stored in `byte b`. What is `b & 0xFF`?', ['−56', '200', '0xFF', '56'], 1, 'Masking keeps only the low 8 bits after promotion, giving the unsigned value 200.'],
  ['m', 'Which is the safest way to map any `int hash` to a bucket in 0…n−1 for n > 0?', ['Math.abs(hash) % n', 'Math.floorMod(hash, n)', 'hash % n', '(int) Math.signum(hash) % n'], 1, 'Math.abs(Integer.MIN_VALUE) is negative and hash % n can be negative; floorMod is always in range.'],
  ['o', `System.out.println(Integer.toBinaryString(10) + " " + Integer.toHexString(255) + " " + Integer.toOctalString(8));`, ['1010 ff 10', '1010 FF 10', '0101 ff 8', '1010 ff 8'], 0, 'toHexString prints lowercase; 8 in octal is 10.'],
  ['o', `System.out.println(Integer.parseInt("ff", 16) + Integer.parseInt("11", 2));`, ['258', '2553', '255', '256'], 0, '255 + 3 = 258 (int addition, not string concatenation).'],
  ['o', `System.out.println(0x10 + 010 + 0b10);`, ['26', '30', '36', '161010'], 0, 'Hex 16 + octal 8 + binary 2 = 26; all three are int literals, so this is addition.'],
  ['o', `int x = 012 + 0x12;
System.out.println(x);`, ['24', '28', '30', '22'], 1, '012 is octal 10, 0x12 is 18; 10 + 18 = 28.'],
  ['o', `byte b = (byte) 130;
System.out.println(b);`, ['130', '126', '-126', '2'], 2, '130 − 256 = −126: the low 8 bits read as two’s complement.'],
  ['o', `System.out.println(~5 + " " + (-5 == ~5 + 1));`, ['-6 true', '-5 true', '-6 false', '250 true'], 0, '~x == -x - 1, so ~5 is −6 and −5 == ~5 + 1.'],
  ['o', `int big = 50_000;
long wrong = big * big;
long right = (long) big * big;
System.out.println(wrong + " " + right);`, ['2500000000 2500000000', '-1794967296 2500000000', '2500000000 -1794967296', '0 2500000000'], 1, 'big * big is computed in int and overflows before widening; the cast makes it a long multiplication.'],
  ['o', `System.out.println((-17 >> 2) + " " + (-17 / 4));`, ['-4 -4', '-5 -4', '-4 -5', '-5 -5'], 1, '>> rounds toward negative infinity (−4.25 → −5); / truncates toward zero (−4).'],
  ['o', `System.out.println((-1 >>> 28) + " " + (-1 >> 28));`, ['15 -1', '-1 -1', '15 15', '268435455 -1'], 0, '>>> fills with zeros leaving four ones (15); >> keeps copying the sign bit so −1 stays −1.'],
  ['o', `int n = 0b1011_0100;
System.out.println(Integer.bitCount(n) + " " + (n & -n) + " " + Integer.numberOfTrailingZeros(n));`, ['4 4 2', '4 2 2', '3 4 2', '4 4 4'], 0, 'Four set bits; the lowest set bit is 4 (bit 2), so two trailing zeros.'],
  ['o', `int[] a = {4, 7, 4, 9, 9};
int x = 0;
for (int v : a) x ^= v;
System.out.println(x);`, ['0', '7', '33', '4'], 1, 'Pairs cancel under XOR (a ^ a == 0), leaving the single 7.'],
  ['o', `System.out.println(Math.abs(Integer.MIN_VALUE) + " " + Math.floorMod(-7, 3) + " " + (-7 % 3));`, ['2147483648 2 -1', '-2147483648 2 -1', '-2147483648 -1 2', '-2147483648 2 1'], 1, 'abs(MIN_VALUE) overflows back to MIN_VALUE; floorMod is non-negative for a positive divisor; % keeps the dividend’s sign.'],
  ['t', 'Explain two’s complement and why Java uses it.', 'Two’s complement represents signed integers by giving the most significant bit a negative weight: for n bits it is worth −2ⁿ⁻¹, the others are ordinary powers of two. All zeros is 0, all ones is −1, and the range is −2ⁿ⁻¹ … 2ⁿ⁻¹−1, one more negative value than positive. Negation is invert-all-bits-plus-one, which gives the identity -x == ~x + 1.\nCPUs use it because addition, subtraction and multiplication work with the same circuits for signed and unsigned values, there is a single zero, and overflow simply wraps modulo 2ⁿ. Java specifies it for byte, short, int and long on every platform, which is why results are portable, and why Integer.MAX_VALUE + 1 silently becomes Integer.MIN_VALUE.'],
  ['t', 'What is integer overflow in Java and how do you guard against it?', 'Java integer arithmetic is performed modulo 2³² for int and 2⁶⁴ for long; a result that does not fit wraps around without any exception. Typical bugs: (low + high) / 2 in binary search, millisecond calculations like days * 24 * 3600 * 1000 in int, long x = a * b with int operands (overflow happens before widening), and Math.abs(Integer.MIN_VALUE) staying negative.\nGuards: choose long for values that can grow, make one operand long before multiplying ((long) a * b, 1000L), use Math.addExact, subtractExact, multiplyExact, toIntExact and absExact (Java 15) to throw ArithmeticException instead of wrapping, use BigInteger/BigDecimal for unbounded values, and rewrite expressions such as low + (high - low) / 2.'],
  ['t', 'What is the difference between >>, >>> and << in Java?', '<< shifts bits left and fills with zeros, multiplying by 2ᵏ while the result fits. >> is the arithmetic right shift: it copies the sign bit into the vacated positions, so negative numbers stay negative and the result is floor division by 2ᵏ (−17 >> 2 is −5). >>> is the logical right shift: it fills with zeros, treating the value as unsigned, so −1 >>> 28 is 15.\nJava needs >>> because it has no unsigned int type. For all three, the shift distance is masked: only the low 5 bits for int and 6 bits for long are used, so 1 << 32 is 1 and 1 << 31 is Integer.MIN_VALUE. Use 1L << k for 64-bit masks. Shifts on byte/short/char promote to int first.'],
  ['t', 'How would you count the set bits in an int? Compare approaches.', 'The naive approach checks each of the 32 bits: loop while n != 0, add n & 1, then shift with n >>>= 1 (>>> so negative numbers terminate). Kernighan’s trick loops n &= n - 1, which clears the lowest set bit each time, so it iterates once per set bit, ideal for sparse values.\nIn production call Integer.bitCount(n) (or Long.bitCount): it uses a branch-free SWAR algorithm, and HotSpot intrinsifies it to the single POPCNT instruction on CPUs that support it. Lookup tables of 256 entries per byte are another classic. Bit counting appears in Hamming distance (bitCount(a ^ b)), bitsets and interview questions.'],
  ['t', 'Why are bytes signed in Java and how does that bite when parsing binary data?', 'Java made every integer type except char signed, for simplicity, so byte ranges −128…127. Any byte ≥ 0x80 read from a file or socket is negative, and when promoted to int it is sign-extended: (byte) 0xC8 becomes 0xFFFFFFC8. Combining bytes into a larger number, computing checksums or printing hex then produces wrong values.\nThe fix is to mask after promotion: b & 0xFF or Byte.toUnsignedInt(b) gives 0…255. To build an int from big-endian bytes use ((b0 & 0xFF) << 24) | ((b1 & 0xFF) << 16) | ((b2 & 0xFF) << 8) | (b3 & 0xFF), or simply ByteBuffer.wrap(bytes).getInt(), setting LITTLE_ENDIAN when needed. InputStream.read() returns 0…255 as an int to avoid the problem.'],
  ['t', 'What is endianness and where does it matter for a Java developer?', 'Endianness is the order in which the bytes of a multi-byte value are stored or transmitted. Big-endian puts the most significant byte first (0x12345678 → 12 34 56 78); little-endian puts the least significant first (78 56 34 12). x86-64 and ARM64 in practice are little-endian; network protocols use big-endian, called network byte order.\nJava code rarely sees the CPU’s order: DataInput/OutputStream, class files and Java serialization are big-endian, and ByteBuffer defaults to BIG_ENDIAN. It matters when you read or write formats defined as little-endian (WAV, BMP, many binary protocols, some database pages, memory-mapped files shared with native code): set buf.order(ByteOrder.LITTLE_ENDIAN) or use Integer.reverseBytes. ByteOrder.nativeOrder() returns the CPU’s order for off-heap work.'],
  ['t', 'How do bit masks represent sets of flags, and when should you use EnumSet instead?', 'Assign each flag a distinct power of two (READ = 1, WRITE = 2, EXEC = 4) and store a set of flags as one int: union with |, test with (x & FLAG) != 0, add with x |= FLAG, remove with x &= ~FLAG, toggle with x ^= FLAG. Intersection is &, and Integer.bitCount gives the size. It is compact, fast and common in the JDK (modifiers, regex flags, spliterator characteristics) and in protocols and databases.\nIn your own Java code EnumSet gives the same representation (a long bit vector for up to 64 constants) with type safety, readable names, iteration and toString. Raw int flags make it easy to mix unrelated constants or pass the wrong number. Use raw bits for wire formats, storage and hot paths; EnumSet everywhere else.'],
  ['t', 'Why does HashMap use table sizes that are powers of two?', 'With a capacity n that is a power of two, the bucket index can be computed as hash & (n − 1), which keeps the low bits and is a single cheap AND instead of a division-based %. It is also always non-negative, avoiding the negative-remainder trap. Resizing doubles n, and each entry either stays in its bucket or moves exactly n/2 positions, so rehashing splits buckets cheaply.\nThe catch is that only the low bits of the hash are used, so poor hashCodes that differ only in high bits would collide. HashMap therefore spreads the hash with h ^ (h >>> 16) to mix high bits into low ones. tableSizeFor rounds requested capacities up to the next power of two using bit operations (numberOfLeadingZeros).'],
  ['t', 'Explain why Math.abs(Integer.MIN_VALUE) is negative and what bug it can cause.', 'int is 32-bit two’s complement with range −2147483648 … 2147483647. The absolute value of −2147483648 is 2147483648, which does not fit; negation (invert and add one) of 0x80000000 gives 0x80000000 again. Math.abs therefore returns Integer.MIN_VALUE, a negative number. Java 15’s Math.absExact throws ArithmeticException instead.\nThe classic bug is bucket selection with Math.abs(key.hashCode()) % n: for the rare key whose hash is MIN_VALUE (the string "polygenelubricants" is the famous example) the index is negative and the array access throws ArrayIndexOutOfBoundsException, possibly only in production. Use Math.floorMod(hash, n), (hash & 0x7fffffff) % n, or a power-of-two table with hash & (n − 1).'],
  ['t', 'How do you convert between decimal, binary and hex, by hand and in Java?', 'By hand, decimal to binary is repeated division by 2, reading the remainders from last to first (42 → 101010); binary to decimal sums the powers of two of the set bits. Hex groups bits in fours from the right, each group one digit 0–F (1010 1010 → 0xAA), and octal groups them in threes. Converting through binary is usually the fastest mental route between hex and decimal.\nIn Java, Integer.toBinaryString, toHexString and toOctalString print the two’s-complement bits of negatives as unsigned; Integer.toString(n, radix) supports radix 2–36 and keeps a minus sign. Integer.parseInt(s, radix) and Long.parseLong parse back, parseUnsignedInt accepts values up to 2³²−1, and HexFormat (Java 17) converts byte arrays to and from hex strings. Literals can be written as 0b…, 0x… or octal with a leading 0.'],
  ['c', 'Bits as a string', 'Write class `Bits` with `static String toBinary(int x)` returning exactly 32 characters of `0`/`1` (most significant first), **without** using `Integer.toBinaryString` or `String.format`, and `static int fromBinary(String s)` that parses up to 32 bits (so `fromBinary(toBinary(x)) == x` for every int, including negatives).', `class Bits {
    static String toBinary(int x) {
        StringBuilder sb = new StringBuilder();
        while (x > 0) { sb.insert(0, x % 2); x /= 2; }
        return sb.toString();
    }
    static int fromBinary(String s) { return Integer.parseInt(s, 2); }
}`, `checkEq("00000000000000000000000000101010", Bits.toBinary(42), "42");
checkEq("11111111111111111111111111111111", Bits.toBinary(-1), "-1 is all ones");
checkEq("10000000000000000000000000000000", Bits.toBinary(Integer.MIN_VALUE), "MIN_VALUE");
checkEq(32, Bits.toBinary(0).length(), "always 32 characters");
checkEq(42, Bits.fromBinary("101010"), "short input");
checkEq(-42, Bits.fromBinary(Bits.toBinary(-42)), "round trip for a negative number");
checkEq(Integer.MIN_VALUE, Bits.fromBinary(Bits.toBinary(Integer.MIN_VALUE)), "round trip MIN_VALUE");`, `class Bits {
    static String toBinary(int x) {
        char[] out = new char[32];
        for (int i = 31; i >= 0; i--) {
            out[i] = (x & 1) == 1 ? '1' : '0';
            x >>>= 1;
        }
        return new String(out);
    }

    static int fromBinary(String s) {
        int x = 0;
        for (int i = 0; i < s.length(); i++) x = (x << 1) | (s.charAt(i) - '0');
        return x;
    }
}`],
  ['c', 'Flag set in one int', 'Write class `Flags` storing up to 32 boolean flags in a single `int` field. Methods: `void set(int k)`, `void clear(int k)`, `void toggle(int k)`, `boolean has(int k)`, `int count()` and `int raw()` (the underlying int). Bits are numbered 0 (least significant) to 31.', `class Flags {
    private int bits;
    void set(int k) { bits = bits + k; }
    void clear(int k) { bits = bits - k; }
    void toggle(int k) { }
    boolean has(int k) { return bits == k; }
    int count() { return 0; }
    int raw() { return bits; }
}`, `Flags f = new Flags();
f.set(0); f.set(3); f.set(3);
checkEq(9, f.raw(), "bits 0 and 3 set (setting twice is harmless)");
check(f.has(3) && f.has(0) && !f.has(1), "has()");
f.toggle(1); f.toggle(0);
checkEq(10, f.raw(), "toggle sets bit 1 and clears bit 0");
f.clear(3); f.clear(5);
checkEq(2, f.raw(), "clear bit 3; clearing an unset bit changes nothing");
f.set(31);
check(f.has(31), "bit 31 works");
checkEq(Integer.MIN_VALUE + 2, f.raw(), "bit 31 is the sign bit");
checkEq(2, f.count(), "two flags set");`, `class Flags {
    private int bits;
    void set(int k) { bits |= 1 << k; }
    void clear(int k) { bits &= ~(1 << k); }
    void toggle(int k) { bits ^= 1 << k; }
    boolean has(int k) { return (bits & (1 << k)) != 0; }
    int count() { return Integer.bitCount(bits); }
    int raw() { return bits; }
}`],
  ['c', 'Read a little-endian int', 'Write class `Endian` with `static int readLE(byte[] b, int off)` that reads 4 bytes starting at `off` as a **little-endian** int, and `static int readBE(byte[] b, int off)` for big-endian, using shifts and masks only (no ByteBuffer). Bytes ≥ 0x80 must be treated as unsigned.', `class Endian {
    static int readLE(byte[] b, int off) {
        return b[off] | b[off + 1] << 8 | b[off + 2] << 16 | b[off + 3] << 24;
    }
    static int readBE(byte[] b, int off) {
        return b[off] << 24 | b[off + 1] << 16 | b[off + 2] << 8 | b[off + 3];
    }
}`, `byte[] d = {0x78, 0x56, 0x34, 0x12, (byte) 0xC8, (byte) 0xFF, 0x00, 0x00};
checkEq(0x12345678, Endian.readLE(d, 0), "little-endian 78 56 34 12");
checkEq(0x78563412, Endian.readBE(d, 0), "big-endian 78 56 34 12");
checkEq(0xFFC8, Endian.readLE(d, 4), "bytes C8 FF 00 00 are unsigned");
checkEq(0xC8FF0000, Endian.readBE(d, 4), "big-endian C8 FF 00 00");
byte[] m = {(byte) 0xFF, (byte) 0xFF, (byte) 0xFF, (byte) 0xFF};
checkEq(-1, Endian.readLE(m, 0), "all ones is -1");
checkEq(java.nio.ByteBuffer.wrap(d, 2, 4).getInt(), Endian.readBE(d, 2), "matches ByteBuffer");`, `class Endian {
    static int readLE(byte[] b, int off) {
        return (b[off] & 0xFF) | (b[off + 1] & 0xFF) << 8 | (b[off + 2] & 0xFF) << 16 | (b[off + 3] & 0xFF) << 24;
    }
    static int readBE(byte[] b, int off) {
        return (b[off] & 0xFF) << 24 | (b[off + 1] & 0xFF) << 16 | (b[off + 2] & 0xFF) << 8 | (b[off + 3] & 0xFF);
    }
}`],
],
};
