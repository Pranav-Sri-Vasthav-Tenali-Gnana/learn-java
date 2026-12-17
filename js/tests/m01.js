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
'floating-point': [
  ['m', 'How are the 64 bits of a `double` divided?', ['1 sign, 8 exponent, 55 fraction', '1 sign, 15 exponent, 48 fraction', '32 integer part, 32 fraction', '1 sign, 11 exponent, 52 fraction'], 3, 'IEEE 754 binary64: 1 + 11 + 52, with an implicit leading 1 giving 53 significant bits.'],
  ['m', 'About how many significant decimal digits does a `double` carry?', ['6–9', '32', 'Unlimited', '15–17'], 3, '53 bits × log10(2) ≈ 15.95.'],
  ['m', 'Which of these decimals is stored exactly in a double?', ['0.1', '0.2', '0.375', '0.3'], 2, '0.375 = 3/8, a power-of-two denominator.'],
  ['m', 'What is `Double.MIN_VALUE`?', ['The most negative double', 'Zero', 'Negative infinity', 'The smallest positive double, about 4.9E-324'], 3, 'A classic trap: the most negative finite double is -Double.MAX_VALUE.'],
  ['m', 'What does `1.0 / 0` evaluate to in Java?', ['ArithmeticException', 'NaN', '0.0', 'Infinity'], 3, 'Floating-point division by zero gives ±Infinity; only integer division throws.'],
  ['m', 'How do you test whether a double `x` is NaN?', ['x == Double.NaN', 'x.equals(NaN)', 'Double.isNaN(x)', 'x < 0 && x > 0'], 2, 'NaN is not equal to itself, so == can never detect it.'],
  ['m', 'Why should you not use `==` on computed doubles?', ['== is slow on doubles', '== compares references', 'It does not compile', 'Rounding errors make mathematically equal results differ in the last bits'], 3, 'Compare with a tolerance appropriate to the magnitude.'],
  ['m', 'What does `(int) -3.99` evaluate to?', ['-4', '-3.99', '-3', '4'], 2, 'Casting truncates toward zero.'],
  ['m', 'What does `Math.round(-2.5)` return?', ['-3', '-2.0', '2', '-2'], 3, 'Math.round rounds halves toward positive infinity: floor(-2.5 + 0.5) = -2.'],
  ['m', 'What does `(int) Double.NaN` evaluate to?', ['It throws', 'Integer.MIN_VALUE', '0', '-1'], 2, 'The language specification maps NaN to 0 in narrowing conversions.'],
  ['m', 'Which `BigDecimal` construction gives exactly 0.1?', ['new BigDecimal(0.1)', 'new BigDecimal(1 / 10)', 'new BigDecimal("0.1")', 'BigDecimal.ONE.divide(BigDecimal.TEN, RoundingMode.FLOOR) with scale 0'], 2, 'The String constructor is exact. (BigDecimal.valueOf(0.1) also gives 0.1.)'],
  ['m', 'Why does `BigDecimal.ONE.divide(new BigDecimal("3"))` throw?', ['Division by zero', 'BigDecimal cannot divide', 'ONE is immutable', 'The exact result has a non-terminating decimal expansion and no rounding was specified'], 3, 'Pass a scale and RoundingMode (or a MathContext).'],
  ['m', 'Which comparison treats `2.0` and `2.00` as equal BigDecimals?', ['compareTo(...) == 0', 'equals', 'hashCode equality', '=='], 0, 'equals also compares the scale; compareTo compares numeric value only.'],
  ['m', 'What is HALF_EVEN rounding of 2.5 and 3.5 to integers?', ['3 and 4', '2 and 3', '2 and 4', '3 and 3'], 2, 'Ties go to the even neighbour, which removes systematic bias.'],
  ['m', 'Which representation is most appropriate for an account balance?', ['double', 'float', 'BigDecimal or long minor units', 'String'], 2, 'Money needs exact decimal arithmetic.'],
  ['m', 'Why does `1e16 + 1.0 == 1e16` hold?', ['A JVM bug', 'Overflow', '1e16 is a float', 'The gap between adjacent doubles at 10¹⁶ is 2, so adding 1 rounds back'], 3, 'Precision is relative: one ulp at 1e16 is 2.0.'],
  ['m', 'What does `Double.compare(-0.0, 0.0)` return?', ['0', '-1', '1', 'It throws'], 1, 'compare uses a total order where -0.0 < 0.0 (while -0.0 == 0.0 is true).'],
  ['m', 'What changed for floating point in Java 17 (JEP 306)?', ['double became 128 bits', 'All floating-point operations became strict IEEE 754, making strictfp redundant', 'BigDecimal became the default', 'NaN was removed'], 1, 'Java 17 restored always-strict semantics on every platform.'],
  ['m', 'Which is a sound way to compare two doubles of arbitrary magnitude?', ['Math.abs(a - b) < 1e-9 always', 'A relative tolerance: Math.abs(a - b) <= eps * Math.max(Math.abs(a), Math.abs(b))', 'a == b', 'Double.toString(a).equals(Double.toString(b))'], 1, 'An absolute tolerance is meaningless for very large or very small values.'],
  ['m', 'Why can a parallel stream’s `sum()` of doubles differ slightly between runs?', ['Threads corrupt the values', 'Floating-point addition is not associative, and the grouping of additions varies', 'Parallel streams use float', 'It cannot; results are always identical'], 1, '(a + b) + c may differ from a + (b + c) in the last bits.'],
  ['o', `System.out.println(0.1 + 0.2 == 0.3);
System.out.println(0.1f + 0.2f == 0.3f);`, ['false\nfalse', 'false\ntrue', 'true\ntrue', 'true\nfalse'], 1, 'In float precision the rounded sum happens to equal the float nearest 0.3; in double it does not. Never rely on either.'],
  ['o', `double d = 0;
for (int i = 0; i < 10; i++) d += 0.1;
System.out.println(d);`, ['1.0', '0.9999999999999999', '1.0000000000000002', '0.1'], 1, 'The ten rounding errors accumulate just below 1.0.'],
  ['o', `System.out.println(1.0 / 0 + " " + -1.0 / 0 + " " + 0.0 / 0);`, ['Infinity -Infinity NaN', 'Infinity Infinity NaN', 'NaN NaN NaN', 'It throws ArithmeticException'], 0, 'Non-zero over zero gives signed infinity; 0/0 is NaN.'],
  ['o', `double nan = 0.0 / 0;
System.out.println((nan == nan) + " " + Double.valueOf(nan).equals(nan));`, ['true true', 'false false', 'false true', 'true false'], 2, '== follows IEEE (NaN != NaN); Double.equals compares bit patterns so NaN equals NaN.'],
  ['o', `System.out.println((int) 7.9 + " " + (int) -7.9 + " " + Math.round(7.5) + " " + Math.round(-7.5));`, ['7 -7 8 -7', '8 -8 8 -8', '7 -8 8 -7', '7 -7 8 -8'], 0, 'Casts truncate toward zero; Math.round rounds halves toward +∞.'],
  ['o', `System.out.println(Math.floor(-2.5) + " " + Math.ceil(-2.5) + " " + Math.rint(-2.5));`, ['-3.0 -2.0 -2.0', '-2.0 -3.0 -2.0', '-3.0 -2.0 -3.0', '-3 -2 -2'], 0, 'floor → −∞, ceil → +∞, rint → nearest even; all return double.'],
  ['o', `System.out.println((long) 1e19 == Long.MAX_VALUE);
System.out.println((int) Float.NaN);`, ['true\n0', 'false\n0', 'true\n-1', 'It throws'], 0, 'Out-of-range values saturate to the max; NaN converts to 0.'],
  ['o', `java.math.BigDecimal a = new java.math.BigDecimal("1.10");
a.add(new java.math.BigDecimal("2.20"));
System.out.println(a);`, ['3.30', '1.10', '3.3', '1.1'], 1, 'java.math.BigDecimal is immutable; the result of add is discarded.'],
  ['o', `java.math.BigDecimal x = new java.math.BigDecimal("1.10").add(new java.math.BigDecimal("2.205"));
System.out.println(x + " " + x.scale());`, ['3.305 3', '3.31 2', '3.30 2', '3.3050 4'], 0, 'The scale of a sum is the larger of the two scales.'],
  ['o', `java.math.BigDecimal v = new java.math.BigDecimal("2.345");
System.out.println(v.setScale(2, java.math.RoundingMode.HALF_UP) + " " + v.setScale(2, java.math.RoundingMode.HALF_EVEN) + " " + v.setScale(2, java.math.RoundingMode.DOWN));`, ['2.35 2.34 2.34', '2.35 2.35 2.34', '2.34 2.34 2.34', '2.35 2.34 2.35'], 0, 'A tie at the third digit: HALF_UP goes up, HALF_EVEN goes to the even 4, DOWN truncates.'],
  ['o', `System.out.println(new java.math.BigDecimal("2.0").equals(new java.math.BigDecimal("2.00")) + " " + new java.math.BigDecimal("2.0").compareTo(new java.math.BigDecimal("2.00")) + " " + new java.math.BigDecimal("2.00").stripTrailingZeros());`, ['false 0 2', 'true 0 2.0', 'false 1 2', 'false 0 2.0'], 0, 'equals is scale-sensitive, compareTo is not; stripTrailingZeros gives 2.'],
  ['o', `float f = 16_777_217;
System.out.println((int) f + " " + (f == 16_777_216f));`, ['16777217 false', '16777216 true', '16777218 true', '16777217 true'], 1, 'A float has 24 significant bits, so 2²⁴ + 1 rounds to 2²⁴.'],
  ['t', 'Why is 0.1 + 0.2 not equal to 0.3 in Java?', 'double is IEEE 754 binary floating point: a value is ±1.fraction × 2^exponent with 53 significant bits. Only numbers of the form k / 2ⁿ are exact; 0.1 = 1/10 has a factor 5 in the denominator, so its binary expansion repeats forever and the double stores the nearest value, 0.1000000000000000055511…. The same is true of 0.2 and 0.3.\nAdding the stored 0.1 and 0.2 gives a binary result that rounds to the double one ulp above the double nearest 0.3, which Double.toString prints as 0.30000000000000004. The behaviour is identical in every language using IEEE doubles. The fix is to compare with a tolerance, or to use BigDecimal (from strings) when exact decimal results are required.'],
  ['t', 'How should money be represented in Java, and why not double?', 'Monetary amounts are exact decimals, but double stores binary approximations, so sums drift (ten 0.10s make 0.9999999999999999), subtractions show artefacts (1.03 − 0.42 = 0.6100000000000001) and rounding a total in different places gives different cents. Regulators, auditors and other systems expect exact results.\nUse BigDecimal created from strings, with an explicit scale and RoundingMode on every division and final rounding, compareTo for equality, and DECIMAL/NUMERIC columns in the database. Alternatively store long minor units (cents) for speed, handling currencies with different minor-unit counts and rounding divisions deliberately. Libraries such as JSR 354 Moneta add currency-aware Money types on top of BigDecimal.'],
  ['t', 'Explain NaN, Infinity and negative zero and the comparison rules around them.', 'IEEE 754 reserves exponent patterns for specials. ±Infinity results from overflow or a non-zero value divided by zero (1.0 / 0). NaN results from undefined operations such as 0.0 / 0, Infinity − Infinity or Math.sqrt(−1), and propagates through further arithmetic. −0.0 arises from results that underflow from the negative side or explicit negation; it compares == to 0.0 but 1 / −0.0 is −Infinity.\nThe primitive comparison operators follow IEEE: every comparison involving NaN is false, including NaN == NaN, so use Double.isNaN. Double.compare and Double.equals impose a total order instead: NaN equals NaN and sorts above +Infinity, and −0.0 sorts below 0.0. That makes sorting, HashMap keys and TreeSet work, but means boxed and primitive comparisons can disagree.'],
  ['t', 'What are the common pitfalls of BigDecimal?', 'First, construction: new BigDecimal(0.1) captures the binary error of the double (0.1000000000000000055…); use new BigDecimal("0.1") or BigDecimal.valueOf(0.1). Second, immutability: a.add(b) returns a new object, so a bare a.add(b); does nothing. Third, division: divide without a scale or MathContext throws ArithmeticException for non-terminating results such as 1/3.\nFourth, equality: equals compares unscaled value and scale, so 2.0 and 2.00 are not equal and behave as different HashMap/HashSet keys; use compareTo == 0, or stripTrailingZeros before hashing. Fifth, forgetting an explicit RoundingMode when setting scale (setScale(2) throws if rounding is needed). Finally, performance: it allocates and is much slower than primitives, which is usually acceptable next to I/O.'],
  ['t', 'Compare HALF_UP and HALF_EVEN rounding. When would you use each?', 'Both round to the nearest value and differ only on exact ties. HALF_UP rounds a tie away from zero (2.5 → 3, −2.5 → −3), as taught in school; many invoices, tax rules and user-facing displays specify it. HALF_EVEN, banker’s rounding, rounds a tie to the neighbour whose last digit is even (2.5 → 2, 3.5 → 4).\nOver many rounded values HALF_UP introduces a small systematic upward bias because ties always go up; HALF_EVEN’s tie errors cancel on average, so it is preferred for statistics, accumulated interest and large aggregations, and IEEE 754 uses it by default. In business code the mode is a domain rule set by regulation or contract: make it explicit and test the tie cases.'],
  ['t', 'Why is floating-point addition not associative, and what does it mean in practice?', 'Each operation rounds its exact result to the nearest representable double, so the rounding error depends on the operands’ magnitudes. (a + b) + c rounds after a + b, while a + (b + c) rounds after b + c, and the two can differ in the last bits; with values of very different size a small addend can be lost completely (1e16 + 1.0 == 1e16).\nIn practice results depend on evaluation order: parallel reductions, different loop orders, or compiler vectorisation (where allowed) can change the last digits, so tests must use tolerances. Summing many values benefits from compensated (Kahan) summation, which DoubleStream.sum uses, from summing small values first, or from exact types when the domain needs exactness.'],
  ['t', 'How do casts and rounding functions treat floating-point values in Java?', 'Narrowing a double to an integer type truncates toward zero ((int) 3.9 is 3, (int) −3.9 is −3), saturates out-of-range values to MIN_VALUE or MAX_VALUE, and maps NaN to 0, never throwing. Converting long to double can lose precision above 2⁵³, and int to float above 2²⁴.\nMath.floor and Math.ceil round toward −∞ and +∞ and return double. Math.round returns a long (int for float) and rounds halves toward +∞, so Math.round(−2.5) is −2. Math.rint rounds to the nearest double with ties to even. For decimal places use BigDecimal.setScale with a RoundingMode, or String.format/DecimalFormat for display only.'],
  ['t', 'When is double the right choice, and when is float?', 'double is the default for approximate quantities: measurements, physics, geometry, statistics, finance models that are inherently approximate (risk, pricing with continuous rates), and machine learning. Its 15–17 significant digits exceed the accuracy of almost any input, and hardware does it in a cycle or two. Java’s Math functions and literals default to double.\nfloat halves the memory and bandwidth, which matters for very large arrays, graphics buffers, GPU interop and ML weights, but 24 significant bits (about 7 digits) run out fast: integers above 16,777,216 are no longer exact and accumulated sums drift quickly. Neither is right for money or counting; use BigDecimal, long or BigInteger there.'],
  ['t', 'What is an ulp, and how can it guide floating-point comparisons?', 'An ulp (unit in the last place) is the distance between a double and the next representable one; Math.ulp(x) returns it. Because doubles have constant relative precision, the ulp grows with magnitude: about 2.2e−16 at 1.0, 2.0 at 1e16. A correctly rounded single operation is within half an ulp of the exact result.\nComparisons should therefore scale their tolerance with the operands: a relative tolerance like |a − b| ≤ k × ulp(max(|a|, |b|)) or ≤ 1e−9 × max(|a|, |b|), combined with a small absolute tolerance for values near zero. A fixed 1e−9 tolerance is too strict for large numbers and too loose for tiny ones. Math.nextUp and nextDown step through neighbouring doubles when testing edge cases.'],
  ['t', 'Why can a double not represent every long, and when does that matter?', 'A double has 53 significant bits (52 stored plus the implicit leading 1). Every integer up to 2⁵³ = 9,007,199,254,740,992 is exact, but above that the gap between neighbouring doubles is 2, then 4, and so on, so odd numbers and then more are rounded away. A long has 63 value bits, so converting a large long to double silently loses its low-order digits; float runs out even earlier, at 2²⁴ = 16,777,216.\nIt matters for IDs, timestamps in nanoseconds, and money in minor units: storing them in a double, or in JSON consumed by JavaScript (whose numbers are doubles), can corrupt values above 2⁵³. That is why Twitter returns IDs as strings and why JSON APIs often encode 64-bit IDs as text. Keep such values in long, BigInteger or String.'],
  ['c', 'Nearly equal', 'Write class `Fp` with `static boolean nearlyEqual(double a, double b, double relTol, double absTol)`: true if `a == b` (handles infinities), false if either is NaN, otherwise true when `|a − b| <= max(relTol × max(|a|, |b|), absTol)`.', `class Fp {
    static boolean nearlyEqual(double a, double b, double relTol, double absTol) {
        return a == b;
    }
}`, `check(Fp.nearlyEqual(0.1 + 0.2, 0.3, 1e-9, 0), "0.1 + 0.2 ~ 0.3");
check(Fp.nearlyEqual(1e16, 1e16 + 2, 1e-9, 0), "large values use the relative tolerance");
check(!Fp.nearlyEqual(1.0, 1.1, 1e-9, 1e-12), "clearly different");
check(Fp.nearlyEqual(1e-20, 0.0, 1e-9, 1e-12), "near zero the absolute tolerance applies");
check(!Fp.nearlyEqual(Double.NaN, Double.NaN, 1e-9, 1e-12), "NaN is never nearly equal");
check(Fp.nearlyEqual(Double.POSITIVE_INFINITY, Double.POSITIVE_INFINITY, 1e-9, 0), "equal infinities");
check(!Fp.nearlyEqual(Double.POSITIVE_INFINITY, Double.MAX_VALUE, 1e-9, 0), "infinity is not near MAX_VALUE");`, `class Fp {
    static boolean nearlyEqual(double a, double b, double relTol, double absTol) {
        if (a == b) return true;
        if (Double.isNaN(a) || Double.isNaN(b)) return false;
        if (Double.isInfinite(a) || Double.isInfinite(b)) return false;
        double diff = Math.abs(a - b);
        return diff <= Math.max(relTol * Math.max(Math.abs(a), Math.abs(b)), absTol);
    }
}`],
  ['c', 'Split a bill', 'Write class `Bill` with `static long[] split(long totalCents, int people)` that splits an amount in cents into `people` shares that differ by at most one cent and add up exactly to the total; the first shares get the extra cents. Also write `static String format(long cents)` returning `"12.05"` style text (negative amounts like `"-0.07"`).', `class Bill {
    static long[] split(long totalCents, int people) {
        double each = totalCents / (double) people;
        long[] out = new long[people];
        for (int i = 0; i < people; i++) out[i] = Math.round(each);
        return out;
    }
    static String format(long cents) { return String.valueOf(cents / 100.0); }
}`, `checkEq("[334, 333, 333]", Arrays.toString(Bill.split(1000, 3)), "10.00 over 3 people");
checkEq("[25, 25, 25, 25]", Arrays.toString(Bill.split(100, 4)), "even split");
checkEq("[1, 1, 0, 0, 0]", Arrays.toString(Bill.split(2, 5)), "fewer cents than people");
long sum = 0; for (long s : Bill.split(999_999, 7)) sum += s;
checkEq(999_999L, sum, "shares add up exactly");
checkEq("12.05", Bill.format(1205), "format 1205");
checkEq("0.50", Bill.format(50), "two decimals");
checkEq("-0.07", Bill.format(-7), "negative amount");`, `class Bill {
    static long[] split(long totalCents, int people) {
        long[] out = new long[people];
        long base = totalCents / people, extra = totalCents % people;
        for (int i = 0; i < people; i++) out[i] = base + (i < extra ? 1 : 0);
        return out;
    }

    static String format(long cents) {
        String sign = cents < 0 ? "-" : "";
        long abs = Math.abs(cents);
        return sign + abs / 100 + "." + (abs % 100 < 10 ? "0" : "") + abs % 100;
    }
}`],
  ['c', 'Invoice with BigDecimal', 'Write class `Invoice` with `static BigDecimal total(String[] prices, int[] qty, String taxRate)`: the sum of price × quantity per line, plus tax computed on that subtotal at `taxRate` (e.g. `"0.0825"`), with the tax rounded to 2 decimals using `RoundingMode.HALF_EVEN`. Return the total with scale 2. Use only `BigDecimal` arithmetic.', `class Invoice {
    static java.math.BigDecimal total(String[] prices, int[] qty, String taxRate) {
        double sub = 0;
        for (int i = 0; i < prices.length; i++) sub += Double.parseDouble(prices[i]) * qty[i];
        return java.math.BigDecimal.valueOf(sub * (1 + Double.parseDouble(taxRate)));
    }
}`, `checkEq("64.92", Invoice.total(new String[]{"19.99"}, new int[]{3}, "0.0825").toString(), "3 x 19.99 + 8.25% tax");
checkEq("0.33", Invoice.total(new String[]{"0.10", "0.20"}, new int[]{1, 1}, "0.10").toString(), "0.30 + tax 0.03");
checkEq("10.00", Invoice.total(new String[]{"2.50"}, new int[]{4}, "0").toString(), "zero tax keeps scale 2");
checkEq("1.02", Invoice.total(new String[]{"1.00"}, new int[]{1}, "0.025").toString(), "tax 0.025 rounds half-even to 0.02");
checkEq("3.04", Invoice.total(new String[]{"3.00"}, new int[]{1}, "0.0125").toString(), "tax 0.0375 rounds to 0.04");`, `import java.math.BigDecimal;
import java.math.RoundingMode;

class Invoice {
    static BigDecimal total(String[] prices, int[] qty, String taxRate) {
        BigDecimal sub = BigDecimal.ZERO;
        for (int i = 0; i < prices.length; i++) {
            sub = sub.add(new BigDecimal(prices[i]).multiply(BigDecimal.valueOf(qty[i])));
        }
        BigDecimal tax = sub.multiply(new BigDecimal(taxRate)).setScale(2, RoundingMode.HALF_EVEN);
        return sub.add(tax).setScale(2, RoundingMode.HALF_EVEN);
    }
}`],
],
'text-encoding': [
  ['m', 'How many characters does ASCII define?', ['127', '256', '65,536', '128'], 3, 'ASCII is a 7-bit code: values 0–127.'],
  ['m', 'What is the largest Unicode code point?', ['U+FFFF', 'U+7FFFFFFF', 'U+FFFFFF', 'U+10FFFF'], 3, 'Unicode stops at U+10FFFF: 17 planes of 65,536.'],
  ['m', 'What is the Basic Multilingual Plane?', ['All emoji', 'The ASCII range', 'Plane 0: code points U+0000–U+FFFF', 'Code points that need surrogates'], 2, 'Plane 0 holds almost all modern scripts; supplementary planes start at U+10000.'],
  ['m', 'What is a Java `char`?', ['One Unicode character', 'One byte', 'One code point (21 bits)', 'One UTF-16 code unit (16 bits)'], 3, 'Code points above U+FFFF need two chars (a surrogate pair).'],
  ['m', 'Which statement about UTF-8 is true?', ['It always uses 2 bytes per character', 'It needs a BOM', 'ASCII text is byte-for-byte identical in UTF-8', 'It cannot encode emoji'], 2, 'Code points below 128 are single bytes equal to ASCII.'],
  ['m', 'How many bytes does “€” (U+20AC) take in UTF-8?', ['1', '2', '3', '4'], 2, 'U+0800–U+FFFF take three bytes: E2 82 AC.'],
  ['m', 'How many bytes does an emoji such as U+1F600 take in UTF-8 and in UTF-16?', ['2 and 4', '4 and 2', '3 and 4', '4 and 4'], 3, 'Supplementary code points take 4 bytes in UTF-8 and a 2-unit (4-byte) surrogate pair in UTF-16.'],
  ['m', 'Which range holds UTF-16 high surrogates?', ['U+DC00–U+DFFF', 'U+E000–U+F8FF', 'U+D800–U+DBFF', 'U+FE00–U+FEFF'], 2, 'High (leading) surrogates are D800–DBFF; low (trailing) are DC00–DFFF.'],
  ['m', 'What did JEP 400 change in Java 18?', ['Strings became UTF-8 internally', 'char became 32 bits', 'The BOM is stripped automatically', 'UTF-8 became the default charset on every platform'], 3, 'file.encoding defaults to UTF-8; -Dfile.encoding=COMPAT restores the old locale-based default.'],
  ['m', 'What did compact strings (Java 9) change?', ['Strings became mutable', 'String.length() counts bytes', 'Strings whose chars all fit in Latin-1 store one byte per char', 'Strings use UTF-8 internally'], 2, 'A coder flag selects LATIN1 (1 byte per char) or UTF16 (2 bytes).'],
  ['m', 'Text saved as UTF-8 displays “Ã©” instead of “é”. What happened?', ['The bytes were decoded as UTF-16', 'The font is missing', 'The text was normalised', 'The bytes were decoded as Latin-1 or Windows-1252'], 3, 'C3 A9 read one byte per character gives Ã and ©.'],
  ['m', 'Why should MySQL tables use `utf8mb4` rather than `utf8`?', ['utf8 is slower', 'utf8mb4 is ASCII only', 'MySQL’s utf8 stores at most 3 bytes per character and cannot hold emoji', 'JDBC rejects utf8'], 2, 'utf8 in MySQL is an alias for utf8mb3; 4-byte characters fail or become ????.'],
  ['m', 'What does a UTF-8 file starting with `EF BB BF` contain?', ['A ZIP header', 'A null terminator', 'A Latin-1 marker', 'A byte order mark (U+FEFF) used as a UTF-8 signature'], 3, 'Java’s UTF-8 decoder keeps it as \\uFEFF at the start of the first string.'],
  ['m', 'Which call is safe for converting a String to bytes on any JDK?', ['s.getBytes()', '(byte[]) s', 's.getBytes(StandardCharsets.UTF_8)', 's.toCharArray()'], 2, 'An explicit charset gives the same result regardless of platform defaults.'],
  ['m', 'Two strings both show “é” but `equals` is false. What is the likely cause?', ['Different fonts', 'One is interned', 'Hash collision', 'One is precomposed U+00E9, the other e + combining U+0301'], 3, 'Normalise both with Normalizer.Form.NFC before comparing.'],
  ['m', 'Why can `"TITLE".toLowerCase()` fail to equal `"title"`?', ['Strings are immutable', 'With a Turkish default locale, I lowercases to dotless ı', 'toLowerCase only works on ASCII', 'It returns a new object'], 1, 'Use toLowerCase(Locale.ROOT) for machine strings.'],
  ['m', 'Which API iterates the code points of a String?', ['s.chars()', 's.codePoints()', 's.toCharArray()', 's.bytes()'], 1, 'codePoints() (Java 8) yields ints that combine surrogate pairs; chars() yields UTF-16 units.'],
  ['m', 'What does the regex `\\X` match in Java 9+?', ['Any hex digit', 'One extended grapheme cluster (a user-perceived character)', 'Any non-ASCII char', 'A surrogate pair only'], 1, 'Useful for counting or truncating text as users see it.'],
  ['m', 'How should human-readable names be sorted for a given language?', ['String.compareTo', 'Collator.getInstance(locale)', 'Arrays.sort on bytes', 'equalsIgnoreCase'], 1, 'compareTo orders by UTF-16 code units; Collator applies language rules.'],
  ['m', 'What does `InputStream.read()` return to avoid signed-byte confusion?', ['A byte', 'A char', 'An int 0–255, or −1 at end of stream', 'A String'], 2, 'Returning int lets it represent all 256 byte values plus the end-of-stream marker.'],
  ['o', `String s = "a\\uD83D\\uDE00b";
System.out.println(s.length() + " " + s.codePointCount(0, s.length()));`, ['3 3', '4 3', '4 4', '6 3'], 1, 'The emoji is a surrogate pair: four UTF-16 units, three code points.'],
  ['o', `System.out.println("h\\u00e9".getBytes(java.nio.charset.StandardCharsets.UTF_8).length + " " + "h\\u00e9".getBytes(java.nio.charset.StandardCharsets.ISO_8859_1).length + " " + "h\\u00e9".getBytes(java.nio.charset.StandardCharsets.UTF_16BE).length);`, ['3 2 4', '2 2 2', '3 3 4', '4 2 4'], 0, 'UTF-8: 1 + 2; Latin-1: 1 + 1; UTF-16BE: 2 + 2.'],
  ['o', `System.out.println((int) 'A' + " " + (char) 98 + " " + ('7' - '0') + " " + (char) ('a' - 32));`, ['65 b 7 A', '65 98 7 A', 'A b 7 a', '65 b 55 A'], 0, 'ASCII values: A = 65, 98 = b, digits are consecutive, lowercase − 32 = uppercase.'],
  ['o', `System.out.println('a' + 'b' + "c" + 'd');`, ['abcd', '195cd', 'abc100', '195c100'], 1, 'char + char is int addition (97 + 98 = 195), then string concatenation.'],
  ['o', `String s = "\\uD83D\\uDE00";
System.out.println(Character.isHighSurrogate(s.charAt(0)) + " " + Integer.toHexString(s.codePointAt(0)) + " " + Integer.toHexString(s.codePointAt(1)));`, ['true 1f600 de00', 'true d83d de00', 'false 1f600 1f600', 'true 1f600 1f600'], 0, 'codePointAt(0) combines the pair; at index 1 it sees only the lone low surrogate.'],
  ['o', `byte[] b = "Jos\\u00e9".getBytes(java.nio.charset.StandardCharsets.UTF_8);
String wrong = new String(b, java.nio.charset.StandardCharsets.ISO_8859_1);
System.out.println(wrong.length() + " " + b.length);`, ['4 4', '5 5', '4 5', '5 4'], 1, 'UTF-8 encodes é as two bytes (5 total), and Latin-1 decodes each byte as one char (5 chars).'],
  ['o', `byte[] b = {(byte) 0xEF, (byte) 0xBB, (byte) 0xBF, 'o', 'k'};
String s = new String(b, java.nio.charset.StandardCharsets.UTF_8);
System.out.println(s.length() + " " + s.equals("ok") + " " + (s.charAt(0) == '\\uFEFF'));`, ['2 true false', '3 false true', '5 false false', '3 true true'], 1, 'The UTF-8 decoder keeps the BOM as the character U+FEFF.'],
  ['o', `String a = "\\u00e9", b = "e\\u0301";
System.out.println(a.length() + " " + b.length() + " " + a.equals(java.text.Normalizer.normalize(b, java.text.Normalizer.Form.NFC)));`, ['1 2 true', '1 1 true', '1 2 false', '2 2 true'], 0, 'Precomposed vs decomposed forms; NFC composes e + U+0301 into U+00E9.'],
  ['o', `System.out.println("I".toLowerCase(Locale.ROOT) + " " + "I".toLowerCase(Locale.forLanguageTag("tr")).equals("i") + " " + "stra\\u00dfe".toUpperCase(Locale.ROOT));`, ['i false STRASSE', 'i true STRASSE', 'i false STRAßE', 'ı false STRASSE'], 0, 'Turkish lowercases I to dotless ı; ß uppercases to SS.'],
  ['o', `System.out.println("Zebra".compareTo("apple") < 0);
System.out.println("Zebra".compareToIgnoreCase("apple") < 0);`, ['true\nfalse', 'false\ntrue', 'true\ntrue', 'false\nfalse'], 0, 'Uppercase Z (90) is below lowercase a (97) in code-unit order; ignoring case, apple comes first.'],
  ['o', `String s = "ab\\uD83D\\uDE00";
System.out.println(new StringBuilder(s).reverse().codePointAt(0) == 0x1F600);`, ['true', 'false', 'It throws', 'It prints garbage'], 0, 'StringBuilder.reverse keeps surrogate pairs in their original order.'],
  ['o', `String s = "x\\uD83D\\uDE00y";
System.out.println(s.chars().count() + " " + s.codePoints().count());`, ['4 3', '3 3', '4 4', '3 4'], 0, 'chars() streams UTF-16 units; codePoints() combines the pair.'],
  ['t', 'Explain the difference between a character, a code point, a code unit and a byte.', 'A character is what a reader perceives, which may be one or several Unicode code points (a grapheme cluster, such as e + combining accent or a family emoji). A code point is Unicode’s number for an abstract character, U+0000 to U+10FFFF. A code unit is the fixed-size unit an encoding works in: 8 bits in UTF-8, 16 bits in UTF-16. A byte is what is stored or transmitted.\nIn Java, a String is a sequence of UTF-16 code units (char); BMP code points take one char, supplementary ones (emoji) take two. getBytes(UTF_8) yields 1–4 bytes per code point. So "😀" has 1 grapheme, 1 code point, 2 chars and 4 UTF-8 bytes, and length() reports 2.'],
  ['t', 'How does UTF-8 encode a code point? Walk through an example.', 'UTF-8 chooses the length from the code point: below U+0080 one byte 0xxxxxxx; up to U+07FF two bytes 110xxxxx 10xxxxxx; up to U+FFFF three bytes 1110xxxx 10xxxxxx 10xxxxxx; up to U+10FFFF four bytes 11110xxx followed by three 10xxxxxx. The code point’s bits fill the x positions from the left. Leading-byte patterns reveal the length, and continuation bytes start with 10, so decoders can resynchronise.\nExample: é is U+00E9 = 000 1110 1001 (11 bits) → 110 00011, 10 101001 → C3 A9. € U+20AC = 0010 0000 1010 1100 → 1110 0010, 10 000010, 10 101100 → E2 82 AC. Properties: ASCII compatible, no byte-order issue, self-synchronising, and byte-wise sorting matches code-point order.'],
  ['t', 'What are surrogate pairs and how do they affect Java String methods?', 'UTF-16 represents code points above U+FFFF with two 16-bit units: subtract 0x10000, put the high 10 bits into a high surrogate (D800–DBFF) and the low 10 bits into a low surrogate (DC00–DFFF). U+1F600 becomes D83D DE00. The surrogate ranges are reserved so a lone unit can never be mistaken for a character.\nBecause a Java char is one UTF-16 unit, length(), charAt, substring, toCharArray and chars() all work in units: an emoji counts as 2, charAt can return half of it, and substring(0, n) can cut a pair and produce an invalid string. Code-point-aware APIs are codePointAt, codePointCount, offsetByCodePoints, codePoints(), Character.toChars and StringBuilder.appendCodePoint. For user-visible characters use \\X or BreakIterator.'],
  ['t', 'What is mojibake and how do you find and fix its cause in a Java application?', 'Mojibake is text decoded with a different charset from the one used to encode it. UTF-8 é (C3 A9) decoded as Latin-1 or Windows-1252 becomes Ã©; Latin-1 é (E9) decoded as UTF-8 is invalid and becomes the replacement character �. The shape of the garbage tells you the direction of the mistake.\nTo fix it, follow the bytes through every boundary where they become text: HTTP request and response charset (Content-Type, Spring’s encoding filter), JDBC URL and database/column collation (utf8mb4 in MySQL), file readers and writers, Kafka/JMS (de)serialisers, logs and the terminal. Make every conversion explicit with StandardCharsets.UTF_8 and fix the wrong boundary; do not patch strings afterwards with re-encoding tricks, which lose data when the round trip is not reversible.'],
  ['t', 'Why did Java choose UTF-16 for char, and what are compact strings?', 'Java was designed in 1995, when Unicode 1.x had fewer than 65,536 characters, so a 16-bit char could hold any character (the encoding then called UCS-2). Unicode 2.0 (1996) extended the range to U+10FFFF, and Java 5 adapted by treating char as a UTF-16 code unit and adding code-point APIs, keeping compatibility. Windows, JavaScript and .NET share the same history.\nCompact strings (Java 9, JEP 254) changed the storage, not the API: String holds a byte[] and a coder. If all chars are below U+0100 the coder is LATIN1 and each char takes one byte; otherwise UTF16 with two bytes per char. Since most strings in real applications are Latin-1, this reduces heap usage substantially, and many string operations got faster.'],
  ['t', 'What changed with JEP 400 (UTF-8 by default) and why should you still pass charsets explicitly?', 'Before Java 18 the default charset came from the OS locale: UTF-8 on most Linux and macOS systems, but often windows-1252 on Windows (or something else for other locales). APIs without a charset, such as String.getBytes(), new String(byte[]), FileReader, FileWriter, InputStreamReader and PrintStream, behaved differently per machine. Java 18 made UTF-8 the default everywhere; -Dfile.encoding=COMPAT restores the old behaviour, and native.encoding exposes the OS charset.\nExplicit charsets remain best practice: libraries may run on Java 8, 11 or 17 where defaults still vary; the code documents its format; and some interfaces (console output, which uses stdout.encoding, or legacy files) are not UTF-8. Use StandardCharsets.UTF_8 and the Files methods that take a Charset.'],
  ['t', 'What is a byte order mark and how should Java code handle it?', 'A byte order mark is U+FEFF placed at the start of a text stream. In UTF-16 and UTF-32 it shows byte order (FE FF big-endian, FF FE little-endian). In UTF-8 it has no byte-order meaning but is used as a signature: EF BB BF, added by some Windows tools and Excel’s CSV UTF-8 export.\nJava’s UTF_16 charset consumes a BOM on decode and writes one on encode, while UTF_16BE/LE do neither. The UTF-8 decoder does not strip it, so the first string read starts with \\uFEFF; header comparisons and number parsing on the first field then fail mysteriously. Detect and remove it (startsWith("\\uFEFF")), or use a BOM-aware stream such as Commons IO BOMInputStream. Only write a UTF-8 BOM when a consumer like Excel requires it.'],
  ['t', 'What is Unicode normalisation and when do you need it?', 'Unicode allows several code-point sequences for the same visible text: precomposed é (U+00E9) or e followed by combining acute (U+0301); Hangul syllables or their jamo; ligatures and full-width forms. Canonical equivalents look identical but are different strings, so equals, hashCode, indexes and database uniqueness treat them as different.\nNormalisation maps text to a standard form: NFC composes (preferred for storage and interchange), NFD decomposes (useful for stripping accents), and NFKC/NFKD also apply compatibility mappings such as ﬁ → fi and full-width digits → ASCII. In Java use java.text.Normalizer. Normalise user input at the boundary, especially usernames, passwords before hashing, search keys and file names (macOS file systems historically used NFD).'],
  ['t', 'Why can locale-sensitive case conversion break programs, and what should you do?', 'String.toUpperCase() and toLowerCase() without arguments use Locale.getDefault(). Some languages have special rules: in Turkish and Azerbaijani, uppercase I lowercases to dotless ı and lowercase i uppercases to İ. On a server with a Turkish default locale, "TITLE".toLowerCase() is "tıtle", so lookups of config keys, enum names, HTTP headers or SQL keywords suddenly fail. Case mapping can also change length (ß → SS).\nFor machine-readable strings call toLowerCase(Locale.ROOT) or toUpperCase(Locale.ROOT), or use equalsIgnoreCase, which compares per char without locale rules. Use the user’s locale only for text shown to that user. For ordering human text use Collator.getInstance(locale) rather than compareTo, which orders by UTF-16 code units.'],
  ['t', 'How do you limit a user’s input to 20 characters correctly?', 'First decide what “character” means. String.length() counts UTF-16 code units, so an emoji uses 2 and a family emoji up to 11; codePointCount counts code points, but “é” may be 2 code points and a flag is 2 regional indicators. What users perceive is a grapheme cluster, which Java matches with the regex \\X (Java 9+) or BreakIterator.getCharacterInstance().\nSo for a UI limit, normalise to NFC and count graphemes, and truncate only at grapheme boundaries so you never split a surrogate pair or detach an accent. Storage limits are different: a VARCHAR(20) in a UTF-8 database may count characters or bytes depending on the database, so also check the UTF-8 byte length (getBytes(UTF_8).length) against byte-based limits.'],
  ['c', 'Code-point reverse', 'Write class `Text` with `static String reverse(String s)` that reverses by **code point** (an emoji stays intact) without using `StringBuilder.reverse`, and `static int countCodePoints(String s)` without using `codePointCount` or `codePoints()` (walk the chars and treat a high surrogate followed by a low surrogate as one).', `class Text {
    static String reverse(String s) {
        String r = "";
        for (int i = s.length() - 1; i >= 0; i--) r += s.charAt(i);
        return r;
    }
    static int countCodePoints(String s) { return s.length(); }
}`, `checkEq("cba", Text.reverse("abc"), "ASCII");
checkEq("b\\uD83D\\uDE00a", Text.reverse("a\\uD83D\\uDE00b"), "emoji stays a valid pair");
checkEq("", Text.reverse(""), "empty");
checkEq(3, Text.countCodePoints("a\\uD83D\\uDE00b"), "pair counts once");
checkEq(2, Text.countCodePoints("\\uD83D\\uDE00\\uD83D\\uDE00"), "two emoji");
checkEq(1, Text.countCodePoints("\\uD83D"), "a lone surrogate counts as one");
checkEq(0, Text.countCodePoints(""), "empty");`, `class Text {
    static String reverse(String s) {
        StringBuilder out = new StringBuilder();
        int i = s.length();
        while (i > 0) {
            int cp = s.codePointBefore(i);
            out.appendCodePoint(cp);
            i -= Character.charCount(cp);
        }
        return out.toString();
    }

    static int countCodePoints(String s) {
        int n = 0;
        for (int i = 0; i < s.length(); i++) {
            if (Character.isHighSurrogate(s.charAt(i)) && i + 1 < s.length() && Character.isLowSurrogate(s.charAt(i + 1))) i++;
            n++;
        }
        return n;
    }
}`],
  ['c', 'Encode UTF-8 by hand', 'Write class `Utf8` with `static byte[] encode(int codePoint)` that returns the UTF-8 bytes of one code point (1–4 bytes) using shifts and masks only, and throws `IllegalArgumentException` for values below 0, above `0x10FFFF`, or in the surrogate range `0xD800`–`0xDFFF`.', `class Utf8 {
    static byte[] encode(int cp) {
        return new byte[] {(byte) cp};
    }
}`, `checkEq("[65]", Arrays.toString(Utf8.encode('A')), "ASCII is one byte");
checkEq("[-61, -87]", Arrays.toString(Utf8.encode(0xE9)), "é = C3 A9");
checkEq("[-30, -126, -84]", Arrays.toString(Utf8.encode(0x20AC)), "€ = E2 82 AC");
checkEq("[-16, -97, -104, -128]", Arrays.toString(Utf8.encode(0x1F600)), "😀 = F0 9F 98 80");
checkEq(Arrays.toString(new String(Character.toChars(0x10FFFF)).getBytes(java.nio.charset.StandardCharsets.UTF_8)), Arrays.toString(Utf8.encode(0x10FFFF)), "max code point");
int bad = 0;
for (int cp : new int[]{-1, 0x110000, 0xD800, 0xDFFF}) { try { Utf8.encode(cp); } catch (IllegalArgumentException e) { bad++; } }
checkEq(4, bad, "invalid code points are rejected");`, `class Utf8 {
    static byte[] encode(int cp) {
        if (cp < 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) throw new IllegalArgumentException("bad code point " + cp);
        if (cp < 0x80) return new byte[] {(byte) cp};
        if (cp < 0x800) return new byte[] {(byte) (0xC0 | cp >> 6), (byte) (0x80 | cp & 0x3F)};
        if (cp < 0x10000) return new byte[] {(byte) (0xE0 | cp >> 12), (byte) (0x80 | cp >> 6 & 0x3F), (byte) (0x80 | cp & 0x3F)};
        return new byte[] {(byte) (0xF0 | cp >> 18), (byte) (0x80 | cp >> 12 & 0x3F), (byte) (0x80 | cp >> 6 & 0x3F), (byte) (0x80 | cp & 0x3F)};
    }
}`],
  ['c', 'Clean CSV header', 'Write class `Header` with `static List<String> parse(byte[] firstLine)` that decodes the bytes as UTF-8, strips a leading BOM if present, splits on commas, trims each name, normalises it to NFC and lowercases it with `Locale.ROOT`. Return a `java.util.List<String>`.', `class Header {
    static java.util.List<String> parse(byte[] firstLine) {
        return java.util.Arrays.asList(new String(firstLine).split(","));
    }
}`, `byte[] withBom = "\\uFEFFId, Name ,E\\u0301mail".getBytes(java.nio.charset.StandardCharsets.UTF_8);
checkEq("[id, name, \\u00e9mail]", Header.parse(withBom).toString(), "BOM stripped, trimmed, NFC, lowercase");
checkEq("[title]", Header.parse("TITLE".getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString(), "Locale.ROOT lowercase");
checkEq("[a, b]", Header.parse("a,b".getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString(), "no BOM");
checkEq("[caf\\u00e9]", Header.parse("Caf\\u00e9".getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString(), "decoded as UTF-8");`, `import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

class Header {
    static List<String> parse(byte[] firstLine) {
        String s = new String(firstLine, StandardCharsets.UTF_8);
        if (s.startsWith("\\uFEFF")) s = s.substring(1);
        List<String> out = new ArrayList<>();
        for (String part : s.split(",")) {
            out.add(Normalizer.normalize(part.trim(), Normalizer.Form.NFC).toLowerCase(Locale.ROOT));
        }
        return out;
    }
}`],
],
'os-concepts': [
  ['m', 'What does a preemptive scheduler do when a thread’s time slice expires?', ['Kills the thread', 'Waits until the thread yields', 'Doubles its priority', 'Moves it back to the ready queue and runs another thread'], 3, 'Preemption lets the kernel interleave threads without their cooperation.'],
  ['m', 'What is the convoy effect?', ['Threads moving between cores', 'Too many context switches', 'Starvation of high-priority threads', 'Short jobs stuck behind a long job under FCFS'], 3, 'First-come-first-served makes everyone wait for the long job in front.'],
  ['m', 'What is the main risk of shortest-job-first scheduling?', ['High average wait', 'No preemption possible', 'Starvation of long jobs', 'It needs a semaphore'], 2, 'If short jobs keep arriving, long ones may never run.'],
  ['m', 'How does priority scheduling avoid starvation?', ['Using FIFO inside each priority', 'Shorter time slices', 'Disabling interrupts', 'Aging: gradually raising the priority of waiting threads'], 3, 'Aging guarantees that a waiting thread eventually becomes the highest priority.'],
  ['m', 'What is the trade-off when choosing the round-robin quantum?', ['None', 'Too small → starvation', 'Too small → many context switches; too large → behaves like FCFS', 'Too large → deadlock'], 2, 'The quantum balances responsiveness against switching overhead.'],
  ['m', 'Which Java thread state means “waiting to enter a synchronized block”?', ['WAITING', 'TIMED_WAITING', 'RUNNABLE', 'BLOCKED'], 3, 'BLOCKED is specific to monitor entry; wait()/join()/park() give WAITING.'],
  ['m', 'A thread blocked in a native socket read usually shows which state in a thread dump?', ['BLOCKED', 'WAITING', 'RUNNABLE', 'TERMINATED'], 2, 'From the JVM’s point of view it is running native code, so it is RUNNABLE.'],
  ['m', 'What is a race condition?', ['Two threads with the same priority', 'A thread that runs too fast', 'A result that depends on the timing of interleaved operations on shared state', 'A deadlock between two locks'], 2, 'Unprotected read-modify-write sequences are the typical cause.'],
  ['m', 'Which property does a mutex have that a semaphore lacks?', ['A counter', 'Fairness', 'Timeouts', 'Ownership: only the locking thread may unlock'], 3, 'A semaphore can be released by any thread; a mutex is owned.'],
  ['m', 'Which tool limits a service to 10 concurrent calls to a downstream API?', ['synchronized', 'volatile', 'Semaphore with 10 permits', 'ThreadLocal'], 2, 'Each call acquires a permit and releases it in finally.'],
  ['m', 'What is a monitor in Java?', ['A JMX bean', 'A garbage collector thread', 'A profiling tool', 'An object’s intrinsic lock combined with wait/notify condition signalling'], 3, 'synchronized gives mutual exclusion; wait/notifyAll give condition variables.'],
  ['m', 'Which is NOT one of the four Coffman deadlock conditions?', ['Mutual exclusion', 'Hold and wait', 'Starvation', 'Circular wait'], 2, 'The fourth condition is no preemption; starvation is a different problem.'],
  ['m', 'How does `tryLock(timeout)` help against deadlock?', ['It breaks the no-preemption condition by letting a thread give up', 'It removes mutual exclusion', 'It orders locks', 'It detects cycles'], 0, 'A thread that cannot get the second lock releases the first and retries.'],
  ['m', 'How can you detect a Java deadlock in a running service?', ['Increase the heap', 'Enable GC logging', 'Take a thread dump (jstack) or call ThreadMXBean.findDeadlockedThreads()', 'Restart it'], 2, 'jstack prints “Found one Java-level deadlock” with the cycle.'],
  ['m', 'In the Banker’s algorithm, what is Need?', ['Max + Allocation', 'Available − Allocation', 'Allocation − Max', 'Max − Allocation'], 3, 'Need is the remaining demand a process may still request.'],
  ['m', 'What does an unsafe state mean in the Banker’s algorithm?', ['The system is deadlocked', 'A process has crashed', 'No completion order is guaranteed, so deadlock is possible', 'Resources are exhausted'], 2, 'Unsafe ≠ deadlocked; it means the system can no longer guarantee avoiding deadlock.'],
  ['m', 'What does the TLB cache?', ['Disk blocks', 'Thread stacks', 'Lock owners', 'Recent virtual-to-physical page translations'], 3, 'The translation lookaside buffer avoids a page-table walk for most memory accesses.'],
  ['m', 'What is a major page fault?', ['A fault that needs a disk read to load the page', 'A segmentation fault', 'Any first touch of memory', 'A fault inside the kernel'], 0, 'Minor faults map memory already in RAM or zeroed pages; major faults go to storage.'],
  ['m', 'Which kind of fragmentation does paging eliminate?', ['Internal', 'External', 'Both', 'Neither'], 1, 'Fixed-size frames mean any free frame can hold any page; some space is wasted inside the last page.'],
  ['m', 'What is Bélády’s anomaly?', ['LRU being slower than FIFO', 'FIFO producing more page faults with more frames', 'Optimal replacement being impossible', 'Thrashing under low load'], 1, 'For some reference strings FIFO gets worse when given more memory; LRU and OPT never do.'],
  ['o', `java.util.concurrent.Semaphore s = new java.util.concurrent.Semaphore(3);
s.acquire(2);
s.release(5);
System.out.println(s.availablePermits());`, ['3', '6', '1', 'It throws IllegalStateException'], 1, 'A semaphore is just a counter with no owner: 3 − 2 + 5 = 6.'],
  ['o', `java.util.concurrent.locks.ReentrantLock l = new java.util.concurrent.locks.ReentrantLock();
l.lock();
l.lock();
System.out.print(l.getHoldCount() + " ");
l.unlock();
System.out.println(l.isLocked());`, ['2 true', '1 false', '2 false', 'It deadlocks'], 0, 'The lock is reentrant: two holds, and one unlock leaves it held once.'],
  ['o', `Object lock = new Object();
synchronized (lock) {
    synchronized (lock) {
        System.out.println("inner " + Thread.holdsLock(lock));
    }
}
System.out.println("outer " + Thread.holdsLock(lock));`, ['inner true\nouter false', 'It deadlocks', 'inner true\nouter true', 'inner false\nouter false'], 0, 'Intrinsic locks are reentrant, and the lock is released after the outer block.'],
  ['o', `java.util.concurrent.locks.ReentrantLock l = new java.util.concurrent.locks.ReentrantLock();
l.lock();
Thread t = new Thread(() -> System.out.println("other got it: " + l.tryLock()));
t.start();
t.join();
System.out.println("main holds: " + l.isHeldByCurrentThread());`, ['other got it: true\nmain holds: true', 'other got it: false\nmain holds: true', 'other got it: false\nmain holds: false', 'It blocks forever'], 1, 'tryLock returns false immediately when another thread owns the lock.'],
  ['o', `try {
    new Object().wait();
} catch (IllegalMonitorStateException | InterruptedException e) {
    System.out.println(e.getClass().getSimpleName());
}`, ['InterruptedException', 'IllegalMonitorStateException', 'Nothing: it waits forever', 'NullPointerException'], 1, 'wait() requires holding the object’s monitor; calling it outside synchronized throws.'],
  ['o', `String[] names = {"A", "B", "C"};
int[] left = {5, 3, 1};
int q = 2, time = 0;
Deque<Integer> ready = new ArrayDeque<>(List.of(0, 1, 2));
StringBuilder out = new StringBuilder();
while (!ready.isEmpty()) {
    int p = ready.poll();
    int run = Math.min(q, left[p]);
    time += run;
    left[p] -= run;
    if (left[p] > 0) ready.add(p); else out.append(names[p]).append('@').append(time).append(' ');
}
System.out.println(out.toString().trim());`, ['C@5 B@8 A@9', 'A@5 B@8 C@9', 'C@1 B@4 A@9', 'C@5 A@8 B@9'], 0, 'Round robin with quantum 2: A2 B2 C1 (C done at 5), A2 B1 (B done at 8), A1 (A done at 9).'],
  ['o', `int[] fcfs = {5, 3, 1};
int[] sjf = {1, 3, 5};
double wf = 0, ws = 0, t1 = 0, t2 = 0;
for (int i = 0; i < 3; i++) { wf += t1; t1 += fcfs[i]; ws += t2; t2 += sjf[i]; }
System.out.printf("FCFS %.2f SJF %.2f%n", wf / 3, ws / 3);`, ['FCFS 4.33 SJF 1.67', 'FCFS 3.00 SJF 3.00', 'FCFS 1.67 SJF 4.33', 'FCFS 13.00 SJF 5.00'], 0, 'Waits are 0, 5, 8 for FCFS and 0, 1, 4 for SJF; averages 13/3 and 5/3.'],
  ['o', `int address = 0x12345;
int pageSize = 4096;
System.out.println((address >>> 12) + " " + (address & (pageSize - 1)));`, ['18 837', '74565 0', '12 345', '18 345'], 0, 'With 4 KB pages the low 12 bits are the offset (0x345 = 837) and the rest the page number (0x12 = 18).'],
  ['o', `int size = 10 * 1024, page = 4096;
int pages = (size + page - 1) / page;
System.out.println(pages + " " + (pages * page - size));`, ['2 0', '3 2048', '3 0', '2 2048'], 1, 'Three pages are needed and the last one wastes 2048 bytes: internal fragmentation.'],
  ['o', `Map<Integer, String> lru = new LinkedHashMap<>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<Integer, String> e) { return size() > 2; }
};
lru.put(1, "a");
lru.put(2, "b");
lru.get(1);
lru.put(3, "c");
System.out.println(lru.keySet());`, ['[2, 3]', '[1, 3]', '[1, 2, 3]', '[3, 1]'], 1, 'Access order moves 1 to the end, so 2 is the least recently used and is evicted.'],
  ['o', `java.util.concurrent.CountDownLatch latch = new java.util.concurrent.CountDownLatch(2);
latch.countDown();
latch.countDown();
latch.countDown();
System.out.println(latch.getCount() + " " + latch.await(0, java.util.concurrent.TimeUnit.SECONDS));`, ['-1 true', '0 true', '0 false', 'It throws'], 1, 'The count stops at zero; await returns true immediately once it is zero.'],
  ['o', `java.util.concurrent.atomic.AtomicInteger n = new java.util.concurrent.atomic.AtomicInteger();
Thread[] ts = new Thread[3];
for (int i = 0; i < 3; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 1000; k++) n.incrementAndGet(); }); ts[i].start(); }
for (Thread t : ts) t.join();
System.out.println(n.get());`, ['3000', 'Some number up to 3000', '1000', '0'], 0, 'incrementAndGet is an atomic read-modify-write, and join makes the final value visible.'],
  ['t', 'Compare FCFS, SJF, round robin and priority scheduling.', 'FCFS runs threads in arrival order without preemption: simple and fair in order, but a long job delays all short ones behind it (convoy effect), giving poor average waiting time. SJF picks the shortest next burst (SRTF is its preemptive form); it provably minimises average waiting time but needs burst estimates and can starve long jobs.\nRound robin gives each ready thread a fixed quantum in turn, giving good response time and fairness; a tiny quantum wastes time on context switches and a huge one degenerates to FCFS. Priority scheduling runs the most important work first but can starve low priorities unless aging raises them over time. Real kernels combine ideas: multilevel feedback queues, Linux CFS (fair share by virtual runtime) and its successor EEVDF.'],
  ['t', 'What is the difference between a mutex and a semaphore? Give Java examples.', 'A mutex provides mutual exclusion with ownership: one thread holds it, and only that thread may release it; Java’s intrinsic locks (synchronized) and ReentrantLock are reentrant mutexes. It protects a critical section, such as updating a shared map or account balance.\nA counting semaphore holds N permits with no owner: acquire() takes one and blocks at zero, release() returns one from any thread. java.util.concurrent.Semaphore is used to cap concurrency (10 database connections, 4 parallel downloads) or to signal between threads. A binary semaphore resembles a lock but, lacking ownership, cannot detect release by the wrong thread or support reentrancy, so it is not a substitute for a mutex around shared state.'],
  ['t', 'State the four conditions for deadlock and how to prevent each in Java.', 'Coffman’s conditions, all required: mutual exclusion (a resource can be held by one thread), hold and wait (a thread holds resources while waiting for more), no preemption (resources are released only voluntarily), and circular wait (a cycle of threads each waiting for the next).\nIn Java: reduce mutual exclusion with immutable objects, concurrent collections and lock-free atomics; avoid hold-and-wait by acquiring all needed locks together or not calling out (listeners, I/O, remote calls) while holding a lock; break no-preemption with ReentrantLock.tryLock(timeout) and back-off; and prevent circular waits with a global lock order, for example always locking the account with the smaller id first. Detection: jstack or ThreadMXBean.findDeadlockedThreads().'],
  ['t', 'Explain the Banker’s algorithm with its data structures.', 'The Banker’s algorithm (Dijkstra) is a deadlock-avoidance scheme. For n processes and m resource types it keeps Available[m], Max[n][m] (declared maximum demand), Allocation[n][m] and Need = Max − Allocation. The safety algorithm starts with Work = Available and repeatedly finds an unfinished process whose Need ≤ Work; it pretends that process runs to completion and adds its Allocation to Work. If all processes can finish this way, the found order is a safe sequence and the state is safe.\nWhen a process requests resources, the system checks Request ≤ Need and Request ≤ Available, tentatively grants it, runs the safety check, and keeps the grant only if the state remains safe; otherwise the process waits. It needs maximum demands in advance and costs O(m·n²) per check, which is why general-purpose OSes rarely use it.'],
  ['t', 'What is virtual memory and why is it useful?', 'Virtual memory gives each process its own address space, mapped by the kernel through page tables to physical frames, with the MMU translating every access and the TLB caching translations. Pages are mapped lazily on first touch (page faults) and can be backed by files or swap, so the sum of address spaces can exceed physical RAM.\nBenefits: isolation and protection (a process cannot address another’s memory, and pages carry read/write/execute permissions), simple programming model (contiguous addresses regardless of physical layout), sharing (libraries and memory-mapped files share frames, fork uses copy-on-write), and efficient use of RAM. For Java it explains why -Xmx is reserved but not committed, why RSS grows over time, and why AlwaysPreTouch and huge pages matter.'],
  ['t', 'Compare paging and segmentation.', 'Segmentation divides a process’s memory into variable-sized logical segments (code, data, stack, heap), each described by a base and limit, with addresses given as segment plus offset. It matches program structure and allows per-segment protection, but variable sizes cause external fragmentation and require compaction or careful allocation.\nPaging divides virtual and physical memory into fixed-size pages and frames (typically 4 KB), mapped through page tables. Any free frame can hold any page, eliminating external fragmentation; the cost is internal fragmentation in the last page of each region and the size of page tables, mitigated by multi-level tables, the TLB and huge pages. Modern x86-64 and ARM64 systems rely on paging; segmentation survives only in vestigial forms.'],
  ['t', 'Compare FIFO, LRU and optimal page replacement. What is thrashing?', 'Optimal (MIN) evicts the page whose next use is furthest in the future; it gives the fewest faults but requires future knowledge, so it is a benchmark. FIFO evicts the oldest resident page; it is cheap but may evict heavily used pages and suffers Bélády’s anomaly. LRU evicts the least recently used page, assuming the recent past predicts the near future; it never shows the anomaly and is close to optimal, but exact tracking is expensive, so kernels use approximations like the clock algorithm.\nThrashing happens when the combined working sets of running processes exceed physical memory: almost every access faults, the CPU waits on disk, and throughput collapses. Remedies are reducing the number of processes or their memory, adding RAM, or for JVMs sizing heaps so nothing swaps.'],
  ['t', 'How do OS scheduling and container CPU limits affect a Java service?', 'In Kubernetes a CPU limit is enforced by the CFS quota: per 100 ms period the container may use limit × 100 ms of CPU across all threads. A JVM with many busy threads (application, GC, JIT) can exhaust the quota early in the period and is then throttled until the next one, producing latency spikes even when average CPU looks low. The JVM’s container support makes availableProcessors() reflect the limit, which sizes GC threads, ForkJoinPool and many frameworks’ pools.\nPractical consequences: watch throttling metrics (container_cpu_cfs_throttled_seconds_total), avoid very small limits for latency-sensitive JVMs, size thread pools for the cores you actually have, and prefer requests with generous or no limits where policy allows. Thread priorities have little effect; scheduling is the kernel’s job.'],
  ['t', 'What is the difference between deadlock, livelock and starvation?', 'Deadlock: a set of threads each holding a resource and waiting for one held by another in the set; none can ever proceed, and they are typically BLOCKED or WAITING with no CPU use. Livelock: threads are active and keep changing state in response to each other (for example both back off and retry in lockstep) but make no progress; CPU is busy, work is not.\nStarvation: a thread is perpetually denied a resource it needs while others proceed, for example a low-priority thread under strict priority scheduling, or a writer that never gets an unfair read-write lock because readers keep arriving. Fixes differ: lock ordering or timeouts for deadlock, randomised back-off for livelock, and fairness (fair locks, aging, bounded queues) for starvation.'],
  ['t', 'Why must a JVM heap never be swapped, and how do you prevent it?', 'Garbage collection touches large parts of the heap: marking follows references across the whole live set, and compaction copies objects. If heap pages have been swapped out, each touch becomes a major page fault costing tens or hundreds of microseconds, so a GC that normally takes milliseconds can take seconds, stalling all threads and causing timeouts and cascading failures.\nPrevention: size -Xmx (or MaxRAMPercentage) so the whole process RSS, not just the heap, fits in RAM with headroom; disable swap or set vm.swappiness low on dedicated JVM hosts; in containers set memory limits so the kernel OOM-kills rather than swaps; use -XX:+AlwaysPreTouch to commit pages at startup; and monitor major faults and swap usage alongside GC pause times.'],
  ['c', 'Banker’s algorithm', 'Write class `Banker` with `static boolean isSafe(int[] available, int[][] max, int[][] alloc)` and `static boolean canGrant(int[] available, int[][] max, int[][] alloc, int p, int[] request)`. `canGrant` returns false if the request exceeds process p’s need or the available resources, otherwise it tentatively grants it and returns whether the resulting state is safe. Do not modify the input arrays.', `class Banker {
    static boolean isSafe(int[] available, int[][] max, int[][] alloc) {
        return true;
    }
    static boolean canGrant(int[] available, int[][] max, int[][] alloc, int p, int[] request) {
        return true;
    }
}`, `int[] av = {3, 3, 2};
int[][] max = {{7, 5, 3}, {3, 2, 2}, {9, 0, 2}, {2, 2, 2}, {4, 3, 3}};
int[][] al = {{0, 1, 0}, {2, 0, 0}, {3, 0, 2}, {2, 1, 1}, {0, 0, 2}};
check(Banker.isSafe(av, max, al), "textbook state is safe");
check(!Banker.isSafe(new int[]{0, 0, 0}, max, al), "nothing available: unsafe");
check(Banker.canGrant(av, max, al, 1, new int[]{1, 0, 2}), "P1 requests (1,0,2): safe, grant");
int[] av2 = {2, 3, 0};
int[][] al2 = {{0, 1, 0}, {3, 0, 2}, {3, 0, 2}, {2, 1, 1}, {0, 0, 2}};
check(Banker.isSafe(av2, max, al2), "state after granting P1 is safe");
check(!Banker.canGrant(av2, max, al2, 4, new int[]{3, 3, 0}), "P4 requests (3,3,0): more than available");
check(!Banker.canGrant(av2, max, al2, 0, new int[]{0, 2, 0}), "P0 requests (0,2,0): would be unsafe");
check(!Banker.canGrant(av, max, al, 3, new int[]{0, 2, 0}), "exceeds P3’s need of (0,1,1)");
checkEq("[3, 3, 2]", Arrays.toString(av), "inputs unchanged");
checkEq("[0, 1, 0]", Arrays.toString(al[0]), "allocation unchanged");`, `class Banker {
    static boolean isSafe(int[] available, int[][] max, int[][] alloc) {
        int n = max.length, m = available.length;
        int[] work = available.clone();
        boolean[] done = new boolean[n];
        int finished = 0;
        boolean progress = true;
        while (progress) {
            progress = false;
            for (int p = 0; p < n; p++) {
                if (done[p]) continue;
                boolean fits = true;
                for (int r = 0; r < m; r++) if (max[p][r] - alloc[p][r] > work[r]) { fits = false; break; }
                if (fits) {
                    for (int r = 0; r < m; r++) work[r] += alloc[p][r];
                    done[p] = true;
                    finished++;
                    progress = true;
                }
            }
        }
        return finished == n;
    }

    static boolean canGrant(int[] available, int[][] max, int[][] alloc, int p, int[] request) {
        int m = available.length;
        int[] av = available.clone();
        int[][] al = new int[alloc.length][];
        for (int i = 0; i < alloc.length; i++) al[i] = alloc[i].clone();
        for (int r = 0; r < m; r++) {
            if (request[r] > max[p][r] - alloc[p][r] || request[r] > available[r]) return false;
            av[r] -= request[r];
            al[p][r] += request[r];
        }
        return isSafe(av, max, al);
    }
}`],
  ['c', 'Count page faults', 'Write class `Paging` with `static int fifo(int[] refs, int frames)` and `static int lru(int[] refs, int frames)` returning the number of page faults for each policy, starting with empty frames.', `class Paging {
    static int fifo(int[] refs, int frames) { return refs.length; }
    static int lru(int[] refs, int frames) { return refs.length; }
}`, `int[] refs = {7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1};
checkEq(15, Paging.fifo(refs, 3), "FIFO, 3 frames");
checkEq(12, Paging.lru(refs, 3), "LRU, 3 frames");
int[] b = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};
checkEq(9, Paging.fifo(b, 3), "Belady string, 3 frames");
checkEq(10, Paging.fifo(b, 4), "Belady anomaly: 4 frames fault more");
checkEq(8, Paging.lru(b, 4), "LRU with 4 frames");
checkEq(1, Paging.lru(new int[]{5, 5, 5}, 1), "repeated page faults once");`, `class Paging {
    static int fifo(int[] refs, int frames) {
        java.util.ArrayDeque<Integer> q = new java.util.ArrayDeque<>();
        int faults = 0;
        for (int p : refs) {
            if (q.contains(p)) continue;
            faults++;
            if (q.size() == frames) q.poll();
            q.add(p);
        }
        return faults;
    }

    static int lru(int[] refs, int frames) {
        java.util.LinkedHashSet<Integer> s = new java.util.LinkedHashSet<>();
        int faults = 0;
        for (int p : refs) {
            if (s.remove(p)) { s.add(p); continue; }
            faults++;
            if (s.size() == frames) s.remove(s.iterator().next());
            s.add(p);
        }
        return faults;
    }
}`],
  ['c', 'Round-robin scheduler', 'Write class `RoundRobin` with `static List<String> run(String[] names, int[] bursts, int quantum)` that simulates round robin (all jobs arrive at time 0 in array order; a preempted job goes to the back of the queue) and returns the completion events in order as `"NAME@time"`. Do not modify `bursts`.', `class RoundRobin {
    static java.util.List<String> run(String[] names, int[] bursts, int quantum) {
        java.util.List<String> out = new java.util.ArrayList<>();
        int t = 0;
        for (int i = 0; i < names.length; i++) { t += bursts[i]; out.add(names[i] + "@" + t); }
        return out;
    }
}`, `checkEq("[C@5, B@8, A@9]", RoundRobin.run(new String[]{"A", "B", "C"}, new int[]{5, 3, 1}, 2).toString(), "quantum 2");
checkEq("[A@5, B@8, C@9]", RoundRobin.run(new String[]{"A", "B", "C"}, new int[]{5, 3, 1}, 10).toString(), "a huge quantum is FCFS");
checkEq("[B@4, A@5]", RoundRobin.run(new String[]{"A", "B"}, new int[]{3, 2}, 1).toString(), "quantum 1 alternates");
int[] bursts = {4, 4};
RoundRobin.run(new String[]{"X", "Y"}, bursts, 3);
checkEq("[4, 4]", Arrays.toString(bursts), "input not modified");`, `class RoundRobin {
    static java.util.List<String> run(String[] names, int[] bursts, int quantum) {
        int[] left = bursts.clone();
        java.util.ArrayDeque<Integer> ready = new java.util.ArrayDeque<>();
        for (int i = 0; i < names.length; i++) ready.add(i);
        java.util.List<String> out = new java.util.ArrayList<>();
        int t = 0;
        while (!ready.isEmpty()) {
            int p = ready.poll();
            int run = Math.min(quantum, left[p]);
            t += run;
            left[p] -= run;
            if (left[p] > 0) ready.add(p); else out.add(names[p] + "@" + t);
        }
        return out;
    }
}`],
],
'networking-basics': [
  ['m', 'How many layers does the TCP/IP model have?', ['7', '5', '3', '4'], 3, 'Link, internet, transport and application; OSI has seven.'],
  ['m', 'At which layer do routers forward traffic?', ['Application', 'Transport', 'Network (IP)', 'Presentation'], 2, 'Routers read IP headers; switches work at the link layer.'],
  ['m', 'What does an L7 load balancer understand that an L4 one does not?', ['IP addresses', 'TCP ports', 'HTTP paths and headers', 'MAC addresses'], 2, 'Layer 7 parses the application protocol; layer 4 only routes TCP/UDP connections.'],
  ['m', 'How many addresses does the CIDR block `10.0.0.0/8` contain?', ['256', '65,536', '16,777,216', '4,294,967,296'], 2, '32 − 8 = 24 free bits: 2²⁴ addresses.'],
  ['m', 'Which address range is private (not routed on the Internet)?', ['8.8.8.0/24', '93.184.0.0/16', '1.1.1.0/24', '192.168.0.0/16'], 3, 'The RFC 1918 private ranges are 10/8, 172.16/12 and 192.168/16.'],
  ['m', 'What identifies a single TCP connection?', ['The server port', 'The client IP', 'The 4-tuple: client IP, client port, server IP, server port', 'The process id'], 2, 'That is why one server port can serve many clients at once.'],
  ['m', 'What is the TCP three-way handshake?', ['SYN, SYN-ACK, ACK', 'HELLO, CERT, FINISHED', 'GET, 200, CLOSE', 'FIN, ACK, FIN'], 0, 'It costs one round trip before data can flow.'],
  ['m', 'What does TCP give the application?', ['Messages with boundaries', 'Encrypted datagrams', 'Multicast', 'A reliable, ordered byte stream'], 3, 'Message framing is the application protocol’s job.'],
  ['m', 'Which protocol does HTTP/3 run on?', ['TCP', 'SCTP', 'QUIC over UDP', 'Raw IP'], 2, 'QUIC implements reliable streams and TLS 1.3 over UDP.'],
  ['m', 'Which DNS record maps a name to an IPv6 address?', ['A', 'CNAME', 'MX', 'AAAA'], 3, 'A is IPv4, AAAA is IPv6, CNAME is an alias, MX is mail.'],
  ['m', 'How long does the JVM cache successful DNS lookups by default (no security manager)?', ['Forever', '1 hour', 'Never', '30 seconds'], 3, 'networkaddress.cache.ttl defaults to 30 s; negative answers 10 s.'],
  ['m', 'What does forward secrecy in TLS guarantee?', ['Faster handshakes', 'No certificates are needed', 'Data is compressed', 'Past sessions stay secret even if the server’s private key leaks later'], 3, 'Ephemeral Diffie–Hellman keys are discarded after each session.'],
  ['m', 'Java reports `PKIX path building failed`. What is wrong?', ['DNS failure', 'The port is closed', 'TLS 1.3 is disabled', 'The server certificate chain is not trusted by the JVM’s truststore'], 3, 'Import the issuing CA into a truststore; never trust all certificates.'],
  ['m', 'Which Java version added `java.net.http.HttpClient`?', ['9 (incubator only) and final in 11', '8', '17', '21'], 0, 'JEP 321 standardised it in Java 11 after incubation in 9 and 10.'],
  ['m', 'What is the default read timeout of a plain `java.net.Socket`?', ['5 seconds', '30 seconds', 'Infinite (0)', '1 minute'], 2, 'setSoTimeout(0) means block forever; always set one.'],
  ['m', '`SocketTimeoutException: Connect timed out` usually points to…', ['A typo in the host name', 'A missing certificate', 'Nothing listening on the port', 'Packets being dropped (firewall, security group) or an unreachable host'], 3, 'Refused is an active reply; a connect timeout means silence.'],
  ['m', 'Why should an application reuse one `HttpClient` instance?', ['It is a singleton anyway', 'It pools connections, avoiding repeated DNS, TCP and TLS setup', 'Creating one needs root', 'Each instance opens a port'], 1, 'Connection reuse removes round trips and ephemeral-port churn.'],
  ['m', 'In Docker Compose, how should an app container reach a database container named `db`?', ['localhost:5432', '127.0.0.1:5432', 'db:5432', '0.0.0.0:5432'], 2, 'localhost is the app container itself; Compose provides DNS for service names.'],
  ['m', 'What does binding a server to `0.0.0.0` mean?', ['Only loopback connections', 'Listen on all network interfaces', 'Pick a random port', 'Disable IPv4'], 1, 'Binding to 127.0.0.1 would make it unreachable from outside the host or container.'],
  ['m', 'Which state keeps a closed TCP connection’s 4-tuple reserved for a while?', ['ESTABLISHED', 'SYN_SENT', 'TIME_WAIT', 'LISTEN'], 2, 'The side that closes first waits so delayed segments cannot confuse a new connection.'],
  ['o', `java.net.URI u = java.net.URI.create("https://shop.example.com/cart?id=7");
System.out.println(u.getHost() + " " + u.getPort() + " " + u.getQuery());`, ['shop.example.com 443 id=7', 'shop.example.com -1 id=7', 'shop.example.com 0 ?id=7', 'https://shop.example.com -1 id=7'], 1, 'getPort returns -1 when the URI has no explicit port; the scheme default is not filled in.'],
  ['o', `java.net.URI base1 = java.net.URI.create("https://a.com/api/v1/");
java.net.URI base2 = java.net.URI.create("https://a.com/api/v1");
System.out.println(base1.resolve("orders") + " " + base2.resolve("orders"));`, ['https://a.com/api/v1/orders https://a.com/api/v1/orders', 'https://a.com/api/v1/orders https://a.com/api/orders', 'https://a.com/orders https://a.com/orders', 'https://a.com/api/v1orders https://a.com/api/v1/orders'], 1, 'Relative resolution replaces the last path segment unless the base ends with a slash.'],
  ['o', `System.out.println(java.net.URLEncoder.encode("a b&c=d", java.nio.charset.StandardCharsets.UTF_8));`, ['a%20b%26c%3Dd', 'a+b%26c%3Dd', 'a b&c=d', 'a+b&c=d'], 1, 'URLEncoder does HTML form encoding: space becomes +, & and = are percent-encoded.'],
  ['o', `byte[] b = java.net.InetAddress.getByName("192.168.1.10").getAddress();
System.out.println(b.length + " " + b[0] + " " + (b[0] & 0xFF) + " " + b[3]);`, ['4 192 192 10', '4 -64 192 10', '16 -64 192 10', '4 -64 -64 10'], 1, 'Bytes are signed: 192 is stored as −64; mask with 0xFF to read it unsigned.'],
  ['o', `System.out.println((1 << (32 - 20)) + " " + (1 << (32 - 30)));`, ['4096 4', '1024 2', '4096 2', '2048 4'], 0, 'A /20 leaves 12 host bits (4096 addresses), a /30 leaves 2 bits (4).'],
  ['o', `java.net.http.HttpRequest r = java.net.http.HttpRequest.newBuilder(java.net.URI.create("https://x.io/a"))
        .POST(java.net.http.HttpRequest.BodyPublishers.ofString("{}"))
        .build();
System.out.println(r.method() + " " + r.uri().getPath() + " " + r.timeout().isPresent());`, ['GET /a false', 'POST /a false', 'POST /a true', 'POST https://x.io/a false'], 1, 'Building a request sends nothing; no timeout was set, so the Optional is empty.'],
  ['o', `java.net.InetSocketAddress a = java.net.InetSocketAddress.createUnresolved("db", 5432);
System.out.println(a.getHostString() + " " + a.getPort() + " " + a.isUnresolved());`, ['db 5432 true', 'db 5432 false', 'null 5432 true', '127.0.0.1 5432 false'], 0, 'createUnresolved skips DNS; resolution happens later (for example when a proxy resolves it).'],
  ['o', `String req = "GET / HTTP/1.1\\r\\n\\r\\n";
System.out.println(req.length() + " " + req.split("\\r\\n").length);`, ['18 1', '16 2', '18 2', '14 1'], 0, '14 characters plus two CRLF pairs; split drops trailing empty strings, leaving one element.'],
  ['o', `int mtu = 1500, ip = 20, tcp = 20, udp = 8;
System.out.println((mtu - ip - tcp) + " " + (mtu - ip - udp));`, ['1460 1472', '1480 1492', '1460 1480', '1500 1500'], 0, 'Minimum IPv4 and TCP headers are 20 bytes each; UDP’s header is 8.'],
  ['o', `byte[] b = java.nio.ByteBuffer.allocate(2).putShort((short) 443).array();
System.out.println(b[0] + " " + b[1] + " " + ((b[0] & 0xFF) * 256 + (b[1] & 0xFF)));`, ['1 -69 443', '-69 1 443', '1 187 443', '0 443 443'], 0, 'Network byte order is big-endian: 443 = 0x01BB, and 0xBB is −69 as a signed byte.'],
  ['o', `java.net.URI u = java.net.URI.create("http://[::1]:8080/health");
System.out.println(u.getHost() + " " + u.getPort() + " " + u.getPath());`, ['::1 8080 /health', '[::1] 8080 /health', 'localhost 8080 /health', '[::1]:8080 -1 /health'], 1, 'IPv6 literals are written in brackets in URIs, and getHost keeps them.'],
  ['o', `java.net.InetAddress a = java.net.InetAddress.getByName("127.0.0.1");
java.net.InetAddress b = java.net.InetAddress.getByName("10.1.2.3");
System.out.println(a.isLoopbackAddress() + " " + b.isLoopbackAddress() + " " + b.isSiteLocalAddress());`, ['true false true', 'true true false', 'false false true', 'true false false'], 0, '127.x is loopback; 10.x is a private (site-local) address.'],
  ['t', 'What happens when a Java service calls https://api.example.com/orders/42?', 'The client resolves api.example.com: the JVM checks its DNS cache, then asks the OS resolver, which queries a recursive resolver (root → .com → authoritative) and returns an A/AAAA record with a TTL. It then opens a TCP connection to the IP on port 443 with the SYN, SYN-ACK, ACK handshake, from an ephemeral client port.\nNext comes the TLS handshake: ClientHello with SNI and key shares, the server’s certificate chain, which Java validates against its truststore and checks against the host name, and key agreement giving an encrypted channel (one round trip in TLS 1.3). Finally the HTTP request is sent (HTTP/2 if negotiated via ALPN), the server responds with status, headers and body, and the connection is kept alive in the pool for reuse. Each step has its own timeout and failure exception.'],
  ['t', 'Compare TCP and UDP and give use cases for each.', 'TCP is connection-oriented: a three-way handshake, sequence numbers, acknowledgements and retransmissions give a reliable, ordered byte stream, with flow control and congestion control. The cost is setup latency, head-of-line blocking when a segment is lost, larger headers and per-connection state. Use it for HTTP/1.1 and HTTP/2, database protocols, Kafka, SSH and anything where every byte matters.\nUDP sends independent datagrams with an 8-byte header and no handshake, ordering, retransmission or congestion control; each datagram arrives whole or not at all. Use it for DNS lookups, real-time voice/video and games where late data is useless, telemetry, multicast, and as the base for QUIC/HTTP/3, which rebuilds reliability per stream in user space. In Java: Socket/ServerSocket for TCP, DatagramSocket for UDP.'],
  ['t', 'Explain the TCP connection lifecycle including TIME_WAIT, and why it matters for clients.', 'A connection opens with SYN, SYN-ACK, ACK; data flows with sequence numbers and acknowledgements; it closes with a FIN and ACK in each direction (four segments, possibly combined). The side that sends the first FIN enters TIME_WAIT for twice the maximum segment lifetime (often 60 seconds on Linux), keeping the 4-tuple reserved so delayed packets from the old connection cannot be mistaken for a new one.\nClients that open and close a connection per request accumulate thousands of TIME_WAIT entries; since each uses a client ephemeral port toward the same server IP and port, the client can exhaust its roughly 28,000 ports and fail with BindException or “Cannot assign requested address”. The fix is connection reuse: keep-alive, HTTP/2 multiplexing and pooled JDBC connections.'],
  ['t', 'How does DNS resolution work and how does the JVM cache results?', 'An application asks the OS stub resolver, which queries a recursive resolver. If the resolver has no cached answer it walks the hierarchy: a root server refers it to the TLD servers (.com), which refer it to the domain’s authoritative servers, which return the record (A, AAAA, CNAME chain, and so on). Every answer has a TTL that bounds caching in resolvers and clients. Queries use UDP port 53, falling back to TCP for large responses.\nIn Java, InetAddress.getByName and everything built on it consults the JVM’s own cache first: positive results are kept for networkaddress.cache.ttl seconds (30 by default without a security manager) and failures for networkaddress.cache.negative.ttl (10). The properties live in java.security or can be set with Security.setProperty early at startup. Too long a TTL breaks failover; too short adds lookup latency.'],
  ['t', 'What does TLS provide, and how does Java decide whether to trust a server?', 'TLS provides confidentiality (encryption), integrity (authenticated encryption detects tampering) and server authentication (a certificate proves the server owns the name). TLS 1.3 negotiates keys with ephemeral Diffie–Hellman in one round trip and offers forward secrecy. Clients send SNI so one IP can host many certificates, and ALPN to negotiate HTTP/2.\nJava validates the server’s certificate chain up to a trusted root in the truststore (by default $JAVA_HOME/lib/security/cacerts, or one configured with javax.net.ssl.trustStore or a custom SSLContext), checks validity dates and revocation where configured, and verifies the host name matches a subject alternative name. Failures raise SSLHandshakeException, such as PKIX path building failed. For internal CAs, add the CA to a truststore; for mutual TLS, also configure a keystore with the client certificate.'],
  ['t', 'Why must every network call have timeouts? Which timeouts exist?', 'Without timeouts a call can block indefinitely: java.net.Socket reads, HttpURLConnection and several drivers default to infinite waits. When a dependency hangs, request threads pile up waiting on it, thread pools and connection pools are exhausted, and the caller becomes unavailable too, a cascading failure that spreads through a microservice graph.\nDistinguish the connect timeout (TCP and often TLS handshake: Socket.connect(addr, ms), HttpClient.Builder.connectTimeout), the read or socket timeout (maximum wait for data: setSoTimeout), the request or response timeout (HttpRequest.Builder.timeout until headers arrive), and pool acquisition timeouts (HikariCP connectionTimeout). Choose them from the dependency’s latency SLO and your own budget, and combine them with retries with back-off, circuit breakers and bulkheads.'],
  ['t', 'How do you diagnose a Java service that cannot reach another service?', 'Start from the exception, which names the failing layer. UnknownHostException means DNS: check the name, the resolver and Kubernetes service names (dig or nslookup from the same pod). ConnectException: Connection refused means the host replied but nothing listens: wrong port, service down, or bound to 127.0.0.1. A connect timeout means packets are dropped: firewalls, security groups, network policies, routing.\nRead timed out means the connection worked but the server is slow: check its latency and your timeout. SSLHandshakeException means TLS trust or host-name problems: inspect with openssl s_client -connect host:443 -servername host. Connection reset means an abrupt close, often a proxy idle timeout or a crash. Reproduce from the same network namespace with nc -vz host port and curl -v, and enable -Djavax.net.debug=ssl,handshake for TLS details.'],
  ['t', 'Explain IP addressing: IPv4, IPv6, CIDR and private ranges.', 'An IPv4 address is 32 bits, written as four decimal bytes; its 4.3 billion values are exhausted, which led to NAT and private ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) reused behind gateways, plus loopback 127.0.0.0/8. IPv6 addresses are 128 bits, written as eight hex groups with :: compressing zeros; ::1 is loopback and fe80::/10 link-local.\nCIDR notation a.b.c.d/n means the first n bits are the network prefix and the remaining 32 − n bits address hosts: a /24 has 256 addresses, a /16 65,536. Membership is tested by masking: (ip & mask) == (network & mask). Cloud VPCs, Kubernetes pod and service ranges, firewall rules and allow-lists are all written in CIDR. Java exposes addresses as InetAddress (Inet4Address, Inet6Address) and raw bytes via getAddress().'],
  ['t', 'Why does TCP not preserve message boundaries, and how do protocols frame messages?', 'TCP presents a byte stream: the sender’s writes are split, merged and retransmitted as segments according to the MSS, window and Nagle’s algorithm, and the receiver’s reads return whatever bytes are available. One write of 100 bytes may arrive as two reads of 60 and 40, and two writes may arrive in one read. Code that assumes one read equals one message works on localhost and breaks on real networks.\nProtocols therefore frame messages explicitly: delimiters (lines ending in \\n as in SMTP and Redis’s RESP, or the blank line ending HTTP headers), length prefixes (HTTP Content-Length, gRPC’s 5-byte prefix, Kafka’s 4-byte size), or chunked encoding. Readers must loop until a complete frame is buffered, for example DataInputStream.readFully for a length-prefixed body.'],
  ['t', 'What changes for networking when a Java app runs in a container or Kubernetes?', 'Each container has its own network namespace: localhost is the container itself, so dependencies must be addressed by service name (Docker Compose DNS, Kubernetes Service names such as orders.prod.svc.cluster.local) rather than localhost. Servers must bind to 0.0.0.0 to accept traffic from outside the container, and ports must be published or exposed through a Service.\nKubernetes Services provide stable virtual IPs and DNS names over changing pods; kube-proxy or eBPF load-balances connections, which interacts with long-lived pooled connections (load can stick to old pods). Ingress controllers or gateways terminate TLS and route by HTTP path at layer 7. NetworkPolicies can silently drop packets, appearing as connect timeouts. DNS caching in the JVM and in CoreDNS affects how quickly clients see new endpoints.'],
  ['c', 'CIDR membership', 'Write class `Cidr` with `static boolean contains(String cidr, String ip)` for IPv4 (for example `contains("10.0.0.0/8", "10.42.7.1")`) and `static long size(String cidr)`. Parse the dotted quads yourself with `split`; do not use `InetAddress`. `/0` contains everything and `/32` exactly one address.', `class Cidr {
    static boolean contains(String cidr, String ip) {
        return ip.startsWith(cidr.split("/")[0].split("\\\\.")[0]);
    }
    static long size(String cidr) { return 256; }
}`, `check(Cidr.contains("10.0.0.0/8", "10.42.7.1"), "inside /8");
check(!Cidr.contains("10.0.0.0/8", "100.1.1.1"), "100.x is not in 10/8");
check(Cidr.contains("192.168.1.0/24", "192.168.1.255"), "last address of /24");
check(!Cidr.contains("192.168.1.0/24", "192.168.2.1"), "next /24");
check(Cidr.contains("172.16.0.0/12", "172.31.255.1"), "/12 boundary inside");
check(!Cidr.contains("172.16.0.0/12", "172.32.0.1"), "/12 boundary outside");
check(Cidr.contains("0.0.0.0/0", "8.8.8.8"), "/0 contains everything");
check(Cidr.contains("8.8.8.8/32", "8.8.8.8") && !Cidr.contains("8.8.8.8/32", "8.8.8.9"), "/32 is one address");
checkEq(16777216L, Cidr.size("10.0.0.0/8"), "size of /8");
checkEq(4294967296L, Cidr.size("0.0.0.0/0"), "size of /0");
checkEq(1L, Cidr.size("1.2.3.4/32"), "size of /32");`, `class Cidr {
    static long toLong(String ip) {
        long v = 0;
        for (String part : ip.split("\\\\.")) v = v << 8 | Integer.parseInt(part);
        return v;
    }

    static boolean contains(String cidr, String ip) {
        String[] p = cidr.split("/");
        int bits = Integer.parseInt(p[1]);
        long mask = bits == 0 ? 0 : (0xFFFFFFFFL << (32 - bits)) & 0xFFFFFFFFL;
        return (toLong(ip) & mask) == (toLong(p[0]) & mask);
    }

    static long size(String cidr) {
        return 1L << (32 - Integer.parseInt(cidr.split("/")[1]));
    }
}`],
  ['c', 'Parse an HTTP request head', 'Write class `HttpHead` with `static String path(String raw)` (the request target from the first line, e.g. `/orders/42?x=1`) and `static Map<String, String> headers(String raw)` returning header names lowercased and values trimmed, reading lines separated by `\\r\\n` and stopping at the first empty line. Return a `java.util.Map<String, String>`.', `class HttpHead {
    static String path(String raw) { return raw.split(" ")[0]; }
    static java.util.Map<String, String> headers(String raw) {
        java.util.Map<String, String> m = new java.util.HashMap<>();
        for (String line : raw.split("\\n")) {
            String[] kv = line.split(":");
            if (kv.length == 2) m.put(kv[0], kv[1]);
        }
        return m;
    }
}`, `String raw = "GET /orders/42?x=1 HTTP/1.1\\r\\nHost: api.example.com\\r\\nAccept:  application/json \\r\\nX-Trace: a:b:c\\r\\n\\r\\nBody: not-a-header";
checkEq("/orders/42?x=1", HttpHead.path(raw), "request target");
Map<String, String> h = HttpHead.headers(raw);
checkEq("api.example.com", h.get("host"), "names are lowercased");
checkEq("application/json", h.get("accept"), "values trimmed");
checkEq("a:b:c", h.get("x-trace"), "split only at the first colon");
check(!h.containsKey("body"), "stop at the blank line");
checkEq(3, h.size(), "three headers");`, `import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

class HttpHead {
    static String path(String raw) {
        String first = raw.substring(0, raw.indexOf("\\r\\n"));
        return first.split(" ")[1];
    }

    static Map<String, String> headers(String raw) {
        Map<String, String> m = new LinkedHashMap<>();
        String[] lines = raw.split("\\r\\n", -1);
        for (int i = 1; i < lines.length; i++) {
            if (lines[i].isEmpty()) break;
            int c = lines[i].indexOf(':');
            m.put(lines[i].substring(0, c).trim().toLowerCase(Locale.ROOT), lines[i].substring(c + 1).trim());
        }
        return m;
    }
}`],
  ['c', 'Length-prefixed framing', 'TCP has no message boundaries. Write class `Frames` with `static byte[] encode(List<String> messages)` that writes each message as a 4-byte big-endian length followed by its UTF-8 bytes, and `static List<String> decode(byte[] stream)` that reads them back. `decode` must ignore an incomplete final frame (as if more bytes had not arrived yet). Use `java.util.List`.', `class Frames {
    static byte[] encode(java.util.List<String> messages) {
        return String.join("\\n", messages).getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }
    static java.util.List<String> decode(byte[] stream) {
        return java.util.Arrays.asList(new String(stream, java.nio.charset.StandardCharsets.UTF_8).split("\\n"));
    }
}`, `byte[] s = Frames.encode(List.of("hi", "", "line\\nbreak", "caf\\u00e9"));
checkEq(4 + 2 + 4 + 0 + 4 + 10 + 4 + 5, s.length, "length prefixes plus UTF-8 bytes");
checkEq(0, s[0] + s[1] + s[2], "big-endian length: high bytes zero");
checkEq(2, (int) s[3], "first length is 2");
checkEq(List.of("hi", "", "line\\nbreak", "caf\\u00e9"), Frames.decode(s), "round trip keeps newlines and empty messages");
checkEq(List.of("hi"), Frames.decode(Arrays.copyOf(s, 9)), "incomplete second frame is ignored");
checkEq(List.of(), Frames.decode(new byte[0]), "empty stream");`, `import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

class Frames {
    static byte[] encode(List<String> messages) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        for (String m : messages) {
            byte[] body = m.getBytes(StandardCharsets.UTF_8);
            out.writeBytes(ByteBuffer.allocate(4).putInt(body.length).array());
            out.writeBytes(body);
        }
        return out.toByteArray();
    }

    static List<String> decode(byte[] stream) {
        List<String> out = new ArrayList<>();
        ByteBuffer buf = ByteBuffer.wrap(stream);
        while (buf.remaining() >= 4) {
            int len = buf.getInt(buf.position());
            if (buf.remaining() < 4 + len) break;
            buf.getInt();
            byte[] body = new byte[len];
            buf.get(body);
            out.add(new String(body, StandardCharsets.UTF_8));
        }
        return out;
    }
}`],
],
'paradigms-sdlc': [
  ['m', 'Which statement best describes declarative programming?', ['It describes the steps to perform', 'It always uses classes', 'It forbids functions', 'It describes the desired result and leaves the steps to the runtime'], 3, 'SQL, regex and stream pipelines say what, not how.'],
  ['m', 'Which paradigm organises code as procedures operating on shared data?', ['Functional', 'Logic', 'Object-oriented', 'Procedural'], 3, 'Procedural code separates data structures from the procedures that change them.'],
  ['m', 'What does encapsulation achieve?', ['Faster code', 'Multiple inheritance', 'Automatic persistence', 'Hiding state behind methods so the object can enforce its invariants'], 3, 'Private fields plus methods let an Account guarantee, for example, a non-negative balance.'],
  ['m', 'What does polymorphism allow?', ['Calling the same operation on different types, each with its own behaviour', 'Changing a variable’s type at run time', 'Sharing fields between unrelated classes', 'Overloading operators'], 0, 'Callers use an interface; implementations supply behaviour, so new types need no caller changes.'],
  ['m', 'Which function is pure?', ['One that logs its input', 'One that reads the current time', 'One whose result depends only on its arguments and that has no side effects', 'One that increments a static counter'], 2, 'Logging, clocks and shared counters are side effects or hidden inputs.'],
  ['m', 'What is a higher-order function?', ['A function with many parameters', 'A static method', 'A recursive function', 'A function that takes or returns other functions'], 3, 'Stream.map, filter and Comparator.comparing are higher-order functions.'],
  ['m', 'Which Java release introduced lambdas and streams?', ['Java 5', 'Java 7', 'Java 8', 'Java 11'], 2, 'Java 8 (2014) added lambdas, method references, streams and Optional.'],
  ['m', 'What does “functional core, imperative shell” recommend?', ['Avoid objects', 'Use only streams', 'Write all code in static methods', 'Keep business logic pure and push I/O and mutation to the edges'], 3, 'Pure logic is easy to test; side effects are concentrated where they are visible.'],
  ['m', 'The expression problem says OOP makes which change easy?', ['Adding operations to all types', 'Changing method signatures', 'Removing inheritance', 'Adding new types (subclasses)'], 3, 'New types are easy in OOP; new operations are easy with data + functions (or sealed types with pattern matching).'],
  ['m', 'Which SDLC model runs each phase once, in order, with sign-offs?', ['Scrum', 'Kanban', 'Waterfall', 'Spiral'], 2, 'Waterfall is predictable for fixed scope but expensive when requirements change late.'],
  ['m', 'What characterises the V-model?', ['No testing', 'Two-week sprints', 'Risk-driven loops', 'Each development phase is paired with a corresponding test level'], 3, 'Requirements ↔ acceptance tests, design ↔ integration tests, code ↔ unit tests.'],
  ['m', 'Which is NOT a value of the Agile Manifesto?', ['Working software over comprehensive documentation', 'Responding to change over following a plan', 'Comprehensive documentation over working software', 'Customer collaboration over contract negotiation'], 2, 'The manifesto prefers working software to documentation, not the reverse.'],
  ['m', 'Who orders the Product Backlog in Scrum?', ['The Product Owner', 'The Scrum Master', 'The Developers', 'The architect'], 0, 'The Product Owner is accountable for maximising value through backlog ordering.'],
  ['m', 'How long is the Daily Scrum?', ['1 hour', 'As long as needed', '15 minutes', '5 minutes'], 2, 'A 15-minute timebox for the Developers to plan the next day toward the Sprint Goal.'],
  ['m', 'What does a Kanban WIP limit do?', ['Sets sprint length', 'Limits team size', 'Counts story points', 'Caps how many items may be in a column at once, exposing bottlenecks'], 3, 'Limiting work in progress shortens lead time and makes blockers visible.'],
  ['m', 'Which is a non-functional requirement?', ['Users can reset their password', 'p99 latency under 300 ms at 500 requests per second', 'Admins can export orders', 'Customers can cancel unpaid orders'], 1, 'Quality attributes such as performance, availability and security are non-functional.'],
  ['m', 'What does INVEST describe?', ['A deployment strategy', 'Qualities of good user stories', 'A testing pyramid', 'An ADR template'], 1, 'Independent, Negotiable, Valuable, Estimable, Small, Testable.'],
  ['m', 'What is the usual format of acceptance criteria in BDD style?', ['Arrange/Act/Assert', 'Given/When/Then', 'Input/Process/Output', 'Context/Decision/Consequences'], 1, 'Given a state, When an action, Then an outcome; they translate directly into tests.'],
  ['m', 'What do you do when an accepted ADR’s decision changes?', ['Edit the original ADR', 'Delete it', 'Write a new ADR that supersedes it and mark the old one superseded', 'Nothing'], 2, 'ADRs are immutable history; the chain of supersessions explains how thinking evolved.'],
  ['m', 'Which is one of the four DORA metrics?', ['Lines of code per day', 'Story points per sprint', 'Change failure rate', 'Number of meetings'], 2, 'Deployment frequency, lead time for changes, change failure rate, time to restore service.'],
  ['o', `Function<Integer, Integer> plusOne = x -> x + 1;
Function<Integer, Integer> twice = x -> x * 2;
System.out.println(plusOne.andThen(twice).apply(3) + " " + plusOne.compose(twice).apply(3));`, ['8 7', '7 8', '8 8', '7 7'], 0, 'andThen applies plusOne first ((3+1)×2 = 8); compose applies twice first (3×2+1 = 7).'],
  ['o', `Stream.of(1, 2, 3).peek(x -> System.out.print(x)).map(x -> x * 2);
System.out.println("done");`, ['123done', '246done', 'done', '123'], 2, 'Streams are lazy: without a terminal operation, peek and map never run.'],
  ['o', `List<Integer> a = new ArrayList<>(List.of(1));
List<Integer> view = Collections.unmodifiableList(a);
List<Integer> copy = List.copyOf(a);
a.add(2);
System.out.println(view + " " + copy);`, ['[1] [1]', '[1, 2] [1]', '[1, 2] [1, 2]', 'It throws UnsupportedOperationException'], 1, 'unmodifiableList is a read-only view of a mutable list; copyOf takes an immutable snapshot.'],
  ['o', `public class Main {
    static abstract class Animal { String sound() { return "..."; } }
    static class Dog extends Animal { @Override String sound() { return "woof"; } }
    static class Cat extends Animal { @Override String sound() { return "meow"; } }
    static class Fish extends Animal { }
    public static void main(String[] args) {
        Animal[] zoo = { new Dog(), new Cat(), new Fish() };
        StringBuilder sb = new StringBuilder();
        for (Animal a : zoo) sb.append(a.sound()).append(' ');
        System.out.println(sb.toString().trim());
    }
}`, ['... ... ...', 'woof meow ...', 'woof meow', 'It does not compile'], 1, 'Dynamic dispatch picks each object’s override; Fish inherits the default.'],
  ['o', `public class Main {
    static int calls = 0;
    static int impure(int x) { calls++; return x + calls; }
    static int pure(int x) { return x + 1; }
    public static void main(String[] args) {
        System.out.println(pure(1) + " " + pure(1) + " " + impure(1) + " " + impure(1));
    }
}`, ['2 2 2 2', '2 2 2 3', '2 3 2 3', '2 2 1 2'], 1, 'The pure function returns the same value for the same input; the impure one depends on hidden state.'],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4).reduce(0, (a, b) -> a - b));`, ['-10', '10', '-2', '2'], 0, '((((0 − 1) − 2) − 3) − 4) = −10. Subtraction is not associative, so it is unsafe for parallel reduce.'],
  ['o', `import java.util.*;

public class Main {
    record Cart(List<String> items) { }
    public static void main(String[] args) {
        List<String> list = new ArrayList<>();
        Cart c = new Cart(list);
        list.add("book");
        System.out.println(c.items().size() + " " + c.equals(new Cart(List.of("book"))));
    }
}`, ['0 false', '1 true', '1 false', '0 true'], 1, 'Records are shallowly immutable: the component refers to the same mutable list. Copy with List.copyOf in a compact constructor to protect it.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 10).filter(n -> n % 2 == 0).map(n -> n * n).sum());`, ['220', '385', '110', '30'], 0, '4 + 16 + 36 + 64 + 100 = 220.'],
  ['o', `String name = null;
System.out.println(Optional.ofNullable(name).map(String::length).orElse(-1) + " " + Optional.of("abc").map(String::length).orElse(-1));`, ['-1 3', 'null 3', '0 3', 'It throws NullPointerException'], 0, 'ofNullable(null) is empty, so map is skipped and orElse supplies −1.'],
  ['o', `System.out.println(Stream.of("b", "a", "c").sorted(Comparator.reverseOrder()).collect(Collectors.joining()));`, ['abc', 'cba', 'bac', '[c, b, a]'], 1, 'Declarative sort in reverse natural order, joined into one string.'],
  ['o', `int[] velocity = {21, 18, 24};
int avg = Arrays.stream(velocity).sum() / velocity.length;
int backlog = 105;
System.out.println(avg + " " + (backlog + avg - 1) / avg);`, ['21 5', '21 6', '20 6', '63 2'], 0, 'Average velocity 63 / 3 = 21 points; 105 points need ⌈105 / 21⌉ = 5 sprints.'],
  ['o', `double minutes = 30 * 24 * 60 * (1 - 0.999);
System.out.printf("%.1f%n", minutes);`, ['43.2', '4.3', '432.0', '43.8'], 0, 'A 99.9% monthly availability target allows about 43 minutes of downtime in 30 days.'],
  ['t', 'Compare procedural, object-oriented and functional programming.', 'Procedural programming structures a program as procedures that run statements in sequence and operate on data passed to them or shared globally; it is direct and efficient for algorithms but scatters invariants as programs grow. Object-oriented programming bundles data with behaviour in objects, hides state (encapsulation), exposes abstractions, reuses through inheritance or composition and varies behaviour through polymorphism, which suits rich domains and extensible frameworks.\nFunctional programming composes pure functions over immutable values, treats functions as values and avoids side effects, which makes code easy to test, reason about and parallelise. Java supports all three: procedural method bodies and static utilities, classes and interfaces, and since Java 8 lambdas, streams, Optional, records and pattern matching. Good Java code chooses per problem rather than following one paradigm dogmatically.'],
  ['t', 'What is functional programming, and how far does Java support it?', 'Functional programming builds software from pure functions (same input, same output, no side effects), immutable data, and higher-order functions that take or return functions, composing small transformations instead of mutating state. Benefits include referential transparency, easy unit testing, safe sharing between threads and declarative pipelines.\nJava supports the style without enforcing it: lambdas and method references implement functional interfaces (Function, Predicate, Supplier); streams provide map/filter/reduce with laziness; Optional models absence; records, List.of and Map.of give concise immutable data; sealed types with switch patterns (Java 21) model algebraic data types. Missing pieces are enforced purity, persistent collections in the JDK and tail-call optimisation, so deep recursion still risks StackOverflowError. The practical pattern is a functional core with an imperative shell.'],
  ['t', 'Explain the four pillars of OOP with Java examples.', 'Encapsulation: hide fields and expose behaviour, so the object maintains its invariants; an Account with private balance and deposit/withdraw methods that reject overdrafts. Abstraction: present what an object does through interfaces or abstract classes, such as PaymentGateway.charge(amount), hiding HTTP calls and retries.\nInheritance: derive a class from another to reuse and specialise behaviour (class SavingsAccount extends Account), used sparingly because deep hierarchies are rigid; composition is often preferred. Polymorphism: code written against a supertype works with any subtype, chosen at run time by dynamic dispatch (List<Shape> where each Shape computes its own area), plus compile-time overloading. Together they let systems grow by adding types instead of editing existing code.'],
  ['t', 'What is the expression problem and how do Java’s sealed types help?', 'The expression problem describes a trade-off in extending software along two axes: adding new data variants and adding new operations, without modifying existing code. Classic OOP makes new variants easy (a new subclass implements the interface) but new operations hard (every class needs a new method). The data-plus-functions style makes new operations easy (a new function switches on the variants) but new variants hard (every function must be updated).\nJava 17’s sealed interfaces and Java 21’s pattern matching for switch give a checked version of the second style: sealed interface Shape permits Circle, Square, then a switch over Shape with record patterns is exhaustive, so adding a new permitted type produces compile errors in every switch that must handle it. Choose OO dispatch when variants grow, sealed types plus switch when operations grow.'],
  ['t', 'Compare waterfall and agile development.', 'Waterfall runs requirements, design, implementation, testing and deployment once, in sequence, with documents and sign-offs between phases. It gives predictability, upfront budgets and traceability, which suits fixed-scope, regulated or contract-driven work, but feedback from real users arrives late, and requirement changes or integration problems discovered in testing are expensive.\nAgile methods deliver working software in short iterations (Scrum sprints of one to four weeks, or continuous flow in Kanban), with close customer collaboration, frequent inspection and adaptation, and evolving requirements in a prioritised backlog. They reduce the risk of building the wrong thing and surface integration problems early, but need an engaged product owner, disciplined engineering practices (automated tests, CI) and can struggle with fixed-price contracts. Many organisations blend the two.'],
  ['t', 'Describe Scrum: roles, events and artifacts.', 'Scrum has three accountabilities: the Product Owner maximises value by ordering the Product Backlog; the Developers create a usable Increment each Sprint; the Scrum Master helps the team and organisation use Scrum effectively and removes impediments. Work happens in Sprints of one month or less.\nThe events are the Sprint itself, Sprint Planning (choose the Sprint Goal and the items forming the Sprint Backlog), the 15-minute Daily Scrum, the Sprint Review (inspect the Increment with stakeholders and adapt the backlog) and the Sprint Retrospective (improve the process). The artifacts are the Product Backlog, the Sprint Backlog and the Increment, with commitments to the Product Goal, the Sprint Goal and the Definition of Done respectively.'],
  ['t', 'What is the difference between functional and non-functional requirements? Why do non-functional ones matter so much?', 'Functional requirements state what the system must do: behaviours, features and business rules, such as “a customer can cancel an unpaid order” or “invoices include VAT”. Non-functional requirements state qualities the system must have: performance, scalability, availability, durability, security, privacy, usability, maintainability, observability and compliance.\nNon-functional requirements drive architecture: a 50 ms p99 latency, 99.99% availability, or data residency in one region decides caching, replication, deployment topology and technology choices far more than any single feature. They must be made measurable (“p99 under 300 ms at 500 requests per second”, “RPO 5 minutes”) or they cannot be designed for or tested. They are commonly expressed as SLOs and verified by load tests, chaos tests and monitoring.'],
  ['t', 'How do you write a good user story with acceptance criteria?', 'Use the template “As a <role>, I want <capability> so that <benefit>”, focusing on user value rather than implementation, and keep it INVEST: independent, negotiable, valuable, estimable, small enough for one sprint, and testable. Split large stories by workflow step, business rule or data variation rather than by technical layer.\nAdd acceptance criteria that define done for that story, ideally in Given/When/Then form: “Given an unpaid order, when the customer cancels it, then its status is CANCELLED and no payment is captured”, plus edge cases such as already-paid orders or another customer’s order. These criteria become automated acceptance tests, and the team’s Definition of Done adds the cross-cutting checks (code review, tests, documentation, deployment to staging).'],
  ['t', 'What is an Architecture Decision Record and why use one?', 'An ADR is a short document capturing one architecturally significant decision: its title and number, status (proposed, accepted, deprecated, superseded), the context and forces at the time, the decision taken (often with options considered), and its consequences, both positive and negative. The format was popularised by Michael Nygard in 2011.\nADRs live in the code repository (for example docs/adr/0007-use-postgresql-for-orders.md), are reviewed in pull requests, and are never rewritten: a changed decision gets a new ADR that supersedes the old one. They preserve the reasoning that code cannot show, help new team members understand constraints, prevent repeated debates, and make trade-offs explicit. They also give a ready structure for interview answers about technical decisions.'],
  ['t', 'What are the DORA metrics and how do engineering practices improve them?', 'The DORA metrics, from the DevOps Research and Assessment programme, measure software delivery performance: deployment frequency (how often you release to production), lead time for changes (from commit to production), change failure rate (share of deployments causing incidents or rollbacks) and time to restore service (how quickly you recover from failures).\nResearch shows speed and stability improve together through small batches, trunk-based development with short-lived branches, comprehensive automated testing in CI, continuous delivery pipelines, feature flags to separate deploy from release, infrastructure as code, monitoring and fast rollback. For a Java team this means quick, reliable Maven or Gradle builds, good unit and integration tests (Testcontainers), containerised artifacts, automated deployments and observability with metrics, logs and traces.'],
  ['c', 'Pure pricing functions', 'Write class `Pricing` with pure static methods: `long subtotal(List<Long> items)` (sum of cents), `long discounted(long cents, int percentOff)` (round down), and `List<Long> withTax(List<Long> items, int percent)` returning a **new unmodifiable** list where each item is increased by `percent`% rounded down. None may modify its input. Use `java.util.List`.', `class Pricing {
    static long subtotal(java.util.List<Long> items) {
        long s = 0;
        for (long i : items) s += i;
        return s;
    }
    static long discounted(long cents, int percentOff) { return cents - percentOff; }
    static java.util.List<Long> withTax(java.util.List<Long> items, int percent) {
        for (int i = 0; i < items.size(); i++) items.set(i, items.get(i) * (100 + percent) / 100);
        return items;
    }
}`, `List<Long> items = new ArrayList<>(List.of(1000L, 250L));
checkEq(1250L, Pricing.subtotal(items), "subtotal");
checkEq(1125L, Pricing.discounted(1250, 10), "10% off");
checkEq(999L, Pricing.discounted(1110, 10), "rounds down");
List<Long> taxed = Pricing.withTax(items, 20);
checkEq("[1200, 300]", taxed.toString(), "20% tax per item");
checkEq("[1000, 250]", items.toString(), "input not modified");
boolean threw = false;
try { taxed.add(1L); } catch (UnsupportedOperationException e) { threw = true; }
check(threw, "result is unmodifiable");
checkEq(Pricing.withTax(items, 20), Pricing.withTax(items, 20), "same input, same output");`, `import java.util.List;

class Pricing {
    static long subtotal(List<Long> items) {
        return items.stream().mapToLong(Long::longValue).sum();
    }

    static long discounted(long cents, int percentOff) {
        return cents * (100 - percentOff) / 100;
    }

    static List<Long> withTax(List<Long> items, int percent) {
        return items.stream().map(c -> c * (100 + percent) / 100).toList();
    }
}`],
  ['c', 'Sealed shapes', 'Model shapes as data: write `sealed interface Shape permits Circle, Rect` with records `Circle(double r)` and `Rect(double w, double h)`, and class `Geometry` with `static double area(Shape s)` and `static String describe(Shape s)` (`"circle r=1.0"` / `"rect 2.0x3.0"`), both using a `switch` with type patterns (no `instanceof` chains, no default branch).', `interface Shape { }
record Circle(double r) implements Shape { }
record Rect(double w, double h) implements Shape { }
class Geometry {
    static double area(Shape s) { return 0; }
    static String describe(Shape s) { return s.toString(); }
}`, `checkEq(Math.PI, Geometry.area(new Circle(1)), "unit circle");
checkEq(6.0, Geometry.area(new Rect(2, 3)), "rectangle");
checkEq("circle r=1.0", Geometry.describe(new Circle(1)), "describe circle");
checkEq("rect 2.0x3.0", Geometry.describe(new Rect(2, 3)), "describe rect");
check(Shape.class.isSealed(), "Shape is sealed");
checkEq(2, Shape.class.getPermittedSubclasses().length, "two permitted shapes");`, `sealed interface Shape permits Circle, Rect { }
record Circle(double r) implements Shape { }
record Rect(double w, double h) implements Shape { }

class Geometry {
    static double area(Shape s) {
        return switch (s) {
            case Circle c -> Math.PI * c.r() * c.r();
            case Rect r -> r.w() * r.h();
        };
    }

    static String describe(Shape s) {
        return switch (s) {
            case Circle c -> "circle r=" + c.r();
            case Rect r -> "rect " + r.w() + "x" + r.h();
        };
    }
}`],
  ['c', 'Kanban board with a WIP limit', 'Write class `Board` with constructor `Board(int wipLimit)` and methods `boolean start(String task)` (moves a task into progress; returns false if the WIP limit is reached or the task is already in progress or done), `boolean finish(String task)` (moves an in-progress task to done; false otherwise), `int inProgress()` and `List<String> done()` (in finishing order, unmodifiable).', `class Board {
    private final java.util.List<String> doing = new java.util.ArrayList<>();
    private final java.util.List<String> done = new java.util.ArrayList<>();
    Board(int wipLimit) { }
    boolean start(String task) { doing.add(task); return true; }
    boolean finish(String task) { done.add(task); return true; }
    int inProgress() { return doing.size(); }
    java.util.List<String> done() { return done; }
}`, `Board b = new Board(2);
check(b.start("login"), "start first");
check(b.start("search"), "start second");
check(!b.start("cart"), "WIP limit of 2 reached");
check(!b.start("login"), "already in progress");
checkEq(2, b.inProgress(), "two in progress");
check(b.finish("search"), "finish search");
check(!b.finish("search"), "cannot finish twice");
check(!b.finish("cart"), "cart was never started");
check(b.start("cart"), "a slot is free again");
check(b.finish("login") && b.finish("cart"), "finish the rest");
checkEq("[search, login, cart]", b.done().toString(), "done in finishing order");
check(!b.start("login"), "done tasks cannot restart");
boolean threw = false;
try { b.done().add("x"); } catch (UnsupportedOperationException e) { threw = true; }
check(threw, "done() is unmodifiable");`, `import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

class Board {
    private final int wipLimit;
    private final Set<String> doing = new LinkedHashSet<>();
    private final List<String> done = new ArrayList<>();

    Board(int wipLimit) { this.wipLimit = wipLimit; }

    boolean start(String task) {
        if (doing.size() >= wipLimit || doing.contains(task) || done.contains(task)) return false;
        return doing.add(task);
    }

    boolean finish(String task) {
        if (!doing.remove(task)) return false;
        done.add(task);
        return true;
    }

    int inProgress() { return doing.size(); }

    List<String> done() { return List.copyOf(done); }
}`],
],
};
