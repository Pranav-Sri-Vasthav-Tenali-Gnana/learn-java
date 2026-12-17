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
};
