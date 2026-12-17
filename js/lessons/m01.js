import { lesson } from '../mk.js';
export default {
'stack-heap-references': lesson({
  min: 25,
  learn: ['Name the JVM’s runtime memory areas and say which are per-thread and which are shared', 'Draw the stack frame of a method call: locals, operand stack, return', 'Predict where a value lives: primitives in frames, objects and arrays on the heap', 'Explain why Java is always pass-by-value, even for objects', 'Tell a Java reference from a C pointer', 'Diagnose StackOverflowError vs OutOfMemoryError and know when an object becomes garbage'],
  met: ['Frames', 'Heap objects', 'References'],
  boxes: [['stack', 'Thread stack', 'layers', 'one frame per call'], ['heap', 'Heap', 'grid', 'every object & array'], ['meta', 'Metaspace', 'folder', 'classes & methods'], ['gc', 'Garbage collector', 'gear', 'frees the unreachable']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FRAMES → HEAP', c: ['main: p → Point#1', 'Point#1 { x=1, y=2 }'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Where does `Point p = new Point(1, 2)` actually live?',
      p: ['One line, two very different things. `new Point(1, 2)` builds an **object** somewhere in memory. `Point p` is a **local variable** that ends up holding a **reference** to that object. The object and the variable live in different places, have different lifetimes, and are cleaned up by different mechanisms.',
        'Almost every “why did that change?” bug in Java, and half the classic interview questions (pass-by-value, `==` on strings, swap methods, memory leaks, StackOverflowError), come from blurring these two. This lesson builds the picture precisely: **stack frames hold primitives and references; the heap holds objects.** Keep the diagram in mind: arrows always point from a frame (or another object) into the heap.'],
      c: ['key', 'A variable of a class type never contains an object. It contains a reference to an object on the heap.'], on: ['stack', 'heap'], note: 'Point p = new Point(1, 2);   // object on the heap, reference in main’s frame', f: [['stack', 'heap', 'good', 'p refers to']], m: ['1', '1', '1'] },
    { tag: 'THEORY', n: 'Runtime areas', h: 'Theory: the JVM’s runtime data areas',
      p: ['The JVM specification (chapter 2.5) defines the memory a running program uses. **Per thread**: a **program counter** (which bytecode instruction is next), a **JVM stack** of frames, and a native method stack for C code. **Shared by all threads**: the **heap**, where every object and array is allocated, and the **method area**, which holds per-class data: the runtime constant pool, field and method metadata, and bytecode.',
        'In HotSpot the method area is implemented as **Metaspace**, native memory outside the Java heap. Before Java 8 it was the **PermGen**, a fixed-size part of the heap that famously ran out (`java.lang.OutOfMemoryError: PermGen space`). Java 8 removed PermGen. Interned strings and static field values moved to the ordinary heap in Java 7 and 8.'],
      table: [['Area', 'One per', 'Holds', 'Error when full'], ['PC register', 'thread', 'address of the next instruction', '—'], ['JVM stack', 'thread', 'frames: locals, operand stack', '`StackOverflowError`'], ['Heap', 'JVM', 'objects, arrays, interned strings', '`OutOfMemoryError: Java heap space`'], ['Metaspace (method area)', 'JVM', 'class metadata, bytecode, constant pools', '`OutOfMemoryError: Metaspace`']],
      c: ['key', 'Stacks are per thread and private. The heap and Metaspace are shared by every thread.'], on: ['stack', 'heap', 'meta'], v: 'Java 8: Metaspace', note: 'per thread: PC + stack   ·   shared: heap + metaspace', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Stack frames', h: 'A frame per call: locals, operand stack, return address',
      p: ['Each method call pushes a **frame** onto the calling thread’s stack; returning (or throwing out of the method) pops it. A frame has three parts. The **local variable array** holds `this` (for instance methods), the parameters, then the locals, each in a numbered slot. The **operand stack** is where bytecode does its arithmetic: `iload`, `iadd`, `istore` push and pop it. **Frame data** links to the class’s runtime constant pool and records where to return to.',
        'The compiler knows the exact size of both arrays for every method; they are written into the class file (`max_locals`, `max_stack`, visible with `javap -v`). So pushing a frame is cheap: a fixed-size block, no searching, no garbage collection. When `main` calls `area(p)`, a second frame sits on top of `main`’s; when `area` returns, its frame and every local in it are gone instantly.'],
      c: ['tip', 'Locals cost nothing to free: they disappear when their frame is popped. That is why short-lived primitives are so cheap in Java.'], on: ['stack'], o: { mem: { c: ['main: args, p', 'area: s (top frame)', 'Point#1 { x=1, y=2 }'], hl: [1] } }, note: 'main() → area(p): frames [main | area]; return pops area', m: ['2', '1', '2'] },
    { tag: 'CONCEPT', n: 'Primitives', h: 'Primitives live inside the frame, and assignment copies them',
      p: ['A local of a primitive type (`int`, `long`, `double`, `boolean`, `char`, `byte`, `short`, `float`) stores the **value itself** in its slot. `long` and `double` take two slots, everything else one. `int b = a;` copies the 32 bits from slot `a` to slot `b`. After that the two variables have nothing to do with each other: `b++` changes only `b`.',
        'Primitives are not objects: they have no header, no identity and cannot be `null`. That is why `int` is fast and why collections, which can only hold references, need wrapper objects (`Integer`, `Long` …) and autoboxing. Primitive *fields* of an object live inside that object on the heap. Only primitive *locals* live in the frame.'],
      c: ['key', 'int b = a copies the value. There is no way to make two int variables share storage.'], on: ['stack'], o: { mem: { c: ['main: a = 5', 'main: b = 6 (its own copy)'], hl: [1] } }, note: 'int a = 5; int b = a; b++;   →   a == 5, b == 6', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Objects & new', h: 'Objects live on the heap; `new` returns a reference',
      p: ['`new Point(1, 2)` does four things. It makes sure class `Point` is loaded and initialised. It **allocates** enough heap memory for the object, usually by bumping a pointer inside the thread’s own **TLAB** (thread-local allocation buffer), so allocation is a few instructions. It **zeroes** the fields and writes the **object header**. Then it runs the constructor, and the expression’s value is a **reference** to the new object.',
        'The header is how the JVM knows what the object is. On 64-bit HotSpot it has a **mark word** (identity hash code, lock state, GC age) and a **class pointer**: 12 bytes with compressed class pointers. Sizes are padded to a multiple of 8, so `new Object()` takes 16 bytes and a `Point` with two `int` fields takes 24. Java 25 made **compact object headers** a product feature: with `-XX:+UseCompactObjectHeaders` the header shrinks to 8 bytes.'],
      c: ['key', 'new = ensure class loaded → allocate (TLAB) → zero + header → constructor → reference.'], on: ['heap'], v: 'Java 25: compact headers', o: { mem: { c: ['main: p → Point#1', 'Point#1 [header 12 B | x=1 | y=2] = 24 B'], hl: [1] } }, note: 'Point p = new Point(1, 2);   // 12-byte header + 2 × 4-byte ints, padded to 24', f: [['stack', 'heap', 'good', 'new returns a reference']], m: ['1', '1', '1'] },
    { tag: 'THEORY', n: 'References', h: 'Theory: a reference is not a pointer',
      p: ['A C pointer is an address you can print, add to, cast and dereference anywhere. A Java **reference** is an opaque handle. You cannot see its numeric value (`hashCode()` is *not* an address), do arithmetic on it, or cast it to an unrelated type. It is either `null` or refers to a live object of a compatible type, and the JVM checks every dereference: using `null` throws `NullPointerException` instead of reading random memory.',
        'Because references are opaque, the garbage collector is free to **move** objects (compacting collectors do this all the time) and update every reference afterwards. On a 64-bit JVM with a heap under about 32 GB, references are **compressed oops**: 32-bit values the JVM scales into addresses, which saves memory and cache space. None of this is visible to your code, which is exactly the point.'],
      table: [['', 'C pointer', 'Java reference'], ['Arithmetic', 'p + 1', 'not allowed'], ['See the address', 'printf("%p")', 'no (hashCode is not an address)'], ['Dangling / wild', 'possible', 'impossible: GC frees only unreachable objects'], ['Null dereference', 'undefined behaviour', 'NullPointerException'], ['Object may move', 'no', 'yes: GC compacts and updates references']],
      c: ['tip', 'If someone says “Java has pointers”, the precise answer is: Java has references, typed and checked handles that the GC may relocate.'], on: ['stack', 'heap', 'gc'], note: 'Point p = null;  p.x  →  NullPointerException (checked, never a wild read)', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Aliasing', h: 'Copying a reference gives two names for one object',
      p: ['`Point q = p;` copies the **reference**, exactly as `int b = a` copies an int. Now `p` and `q` refer to the **same** object: they are **aliases**. A change made through one (`q.x = 9`) is visible through the other, because there is only one `x`. `p == q` is `true`: on references, `==` compares **identity** (same object?), never contents.',
        'To get an independent object you must create one: a copy constructor `new Point(p)`, a factory, or `clone()` for arrays. Aliasing is how Java passes data around cheaply; bugs come from mutating an object you did not realise was shared, such as a list handed to you by a caller or returned from a getter.'],
      c: ['warn', 'Point q = p never copies the object. q.x = 9 changes what p sees.'], on: ['stack', 'heap'], o: { mem: { c: ['main: p → Point#1', 'main: q → Point#1 (same object)', 'Point#1 { x=9, y=2 }'], hl: [1, 2] } }, note: 'Point q = p;  q.x = 9;   →   p.x == 9,  p == q', f: [['stack', 'heap', 'good', 'p and q → same object']], m: ['1', '1', '2'] },
    { tag: 'PROBLEM', n: 'Pass-by-value', h: 'Java is always pass-by-value, and the value can be a reference',
      p: ['A call copies each argument into the new frame’s parameter slots. For an `int` the copy is the number; for an object the copy is the **reference**. So a method **can** mutate the caller’s object through its copy (`p.x = 100` is seen by the caller), but it **cannot** make the caller’s variable point somewhere else: `p = new Point(-1, -1)` rebinds only the method’s own slot, which vanishes on return.',
        'That is why a `swap(Point a, Point b)` method that swaps its parameters does nothing for the caller, and why “Java passes objects by reference” is wrong: in true pass-by-reference (C++ `Point&`, C# `ref`) assigning to the parameter would change the caller’s variable. Java has no such mode. To “return two things”, return an object, a record or an array, or mutate a holder.'],
      c: ['key', 'Mutating through a parameter is visible to the caller. Reassigning a parameter never is.'], bad: ['stack'], on: ['heap'], o: { mem: { c: ['main: p → Point#1', 'replace: p → Point#2 (local copy only)', 'Point#1 { x=100, y=2 }', 'Point#2 { x=-1, y=-1 } (garbage on return)'], hl: [1, 3] } }, note: 'move(p): p.x = 100 → caller sees it   ·   replace(p): p = new Point(-1, -1) → caller does not', m: ['2', '2', '3'] },
    { tag: 'CONCEPT', n: 'Arrays', h: 'Arrays are objects too, and arrays of objects hold references',
      p: ['Every array is a heap object with a header and a `length`, whatever its element type. `int[] nums = {3, 1, 2}` puts one object on the heap holding three ints; `nums` in the frame is a reference. `int[] alias = nums; Arrays.sort(alias);` sorts the one shared array, so `nums` prints sorted too.',
        'An array of a class type is an array of **references**. `new Point[2]` allocates one array object with two slots, both `null`; no `Point` objects exist until you create them. A 2-D array `int[3][4]` is an array of 3 references to separate `int[4]` arrays, which is why rows can have different lengths (jagged arrays) and why `grid.clone()` copies only the outer array.'],
      c: ['warn', 'new Point[2] creates zero Points: you get one array of two null references.'], on: ['heap'], o: { mem: { c: ['main: nums → int[3]#1', 'main: alias → int[3]#1', 'int[3]#1 { 1, 2, 3 }', 'Point[2]#2 { null, null }'], hl: [2, 3] } }, note: 'int[] alias = nums; Arrays.sort(alias);  →  nums is sorted too', m: ['1', '2', '3'] },
    { tag: 'CONCEPT', n: 'Strings', h: 'Strings: immutable heap objects, a pool, and the `==` trap',
      p: ['A `String` is an immutable object on the heap. Every string **literal** in your classes is **interned**: the JVM keeps one shared `String` per distinct literal in the **string pool** (on the heap since Java 7). So `"java" == "java"` is `true`, both are the same pooled object. `new String("java")` always makes a new object, so comparing it with `==` gives `false` even though the characters are equal.',
        'Use `equals` to compare text, always. `==` on strings only tells you whether two references are the same object, which depends on how the strings were produced: literals and compile-time constants (`"ja" + "va"`) are pooled; strings built at run time (concatenation with a variable, `substring`, reading input) are not, unless you call `intern()`. Immutability is what makes sharing safe: no one can change a pooled string under you.'],
      c: ['key', '== on references is identity. For strings (and every other object) compare contents with equals.'], on: ['heap'], o: { mem: { c: ['s1 → "java" (pooled)', 's2 → "java" (same pooled object)', 's3 → String#7 "java" (new object)'], hl: [2] } }, note: 's1 == s2 → true   ·   s1 == s3 → false   ·   s1.equals(s3) → true', m: ['1', '2', '3'] },
    { tag: 'PROBLEM', n: 'Overflow vs OOM', h: 'StackOverflowError and OutOfMemoryError are different failures',
      p: ['Each thread’s stack has a fixed maximum size, typically 512 KB to 1 MB on 64-bit systems, set with `-Xss` (or per thread with the `Thread` constructor’s `stackSize`). Recursion without a reachable base case pushes frames until there is no room: **`StackOverflowError`**. Deep but legitimate recursion (walking a degenerate tree of 100 000 nodes) can hit it too: rewrite it as a loop with an explicit `Deque`.',
        'The heap has its own limit, set with `-Xmx`. When the collector cannot free enough space for a new object you get **`OutOfMemoryError: Java heap space`**. Usually it means something keeps references alive too long (a leak) or the data really is too big. Both are `Error`s, not `Exception`s: you normally let them crash the program and fix the cause, using a heap dump (`-XX:+HeapDumpOnOutOfMemoryError`) for OOM and the stack trace’s repeating frames for overflow.'],
      table: [['', 'StackOverflowError', 'OutOfMemoryError'], ['Region', 'one thread’s stack', 'the shared heap (or Metaspace)'], ['Typical cause', 'runaway or very deep recursion', 'leak or oversized data'], ['Limit flag', '-Xss', '-Xmx (heap), -XX:MaxMetaspaceSize'], ['Diagnose', 'repeating frames in the trace', 'heap dump + dominator tree']],
      c: ['warn', 'Do not catch StackOverflowError or OutOfMemoryError to “recover”. Fix the recursion or the retention.'], bad: ['stack', 'heap'], note: 'dive() calls dive() forever → StackOverflowError (see the second code tab)', m: ['!∞', '1', '1'] },
    { tag: 'THEORY', n: 'Escape analysis', h: 'Theory: “objects live on the heap” is the language model; the JIT may do better',
      p: ['The Java language promises *semantics*, not placement. HotSpot’s C2 JIT compiler runs **escape analysis**: if an object never escapes the method (not stored in a field, not returned, not passed to code it cannot see), the JIT may apply **scalar replacement**, keeping the fields in registers or the stack frame and never allocating the object at all. It can also remove locks on objects no other thread can see.',
        'This is why small, short-lived objects (an iterator in a for-each loop, a temporary `Point`) often cost almost nothing once the code is hot. It is an optimisation you cannot rely on or observe from Java code; reason with the heap model, measure with a profiler or JMH (Module 28). Escape analysis is on by default in HotSpot (`-XX:+DoEscapeAnalysis`).'],
      c: ['tip', 'Reason about correctness with “objects on the heap”. Reason about speed with a profiler: the JIT may have removed the allocation.'], on: ['stack'], dim: ['heap'], note: 'for (Point q : points) { … }  // the hidden Iterator may never touch the heap once JIT-compiled', m: ['1', '0', '0'] },
    { tag: 'CASE', n: 'Lifetimes & GC', h: 'When does an object die? When nothing can reach it',
      p: ['A frame’s locals vanish the moment it is popped. An object dies later: when it becomes **unreachable**. The garbage collector starts from **GC roots** (references in every thread’s live frames, static fields, JNI handles, locks held) and marks everything reachable through references. Whatever is not marked is garbage and its memory can be reused. You never free objects yourself, and you cannot get a dangling reference.',
        'The classic Java “memory leak” is therefore not a lost pointer but a reference you forgot about: a `static List<Order> cache` that only grows, listeners never removed, a `ThreadLocal` in a pooled thread. Each object stays reachable from a root, so the GC must keep it. Module 27 goes deep on collectors (G1, ZGC, Shenandoah) and on finding leaks with heap dumps.'],
      c: ['key', 'Objects are freed when unreachable from GC roots: live frames, static fields, thread-locals. A leak is an unwanted path from a root.'], on: ['gc', 'heap'], o: { mem: { c: ['roots: frames · statics · threads', 'reachable → kept', 'unreachable → reclaimed'], hl: [2] } }, note: 'static List<Order> cache = new ArrayList<>();   // reachable forever: a leak if it only grows', f: [['gc', 'heap', 'good', 'mark from roots, sweep the rest']], m: ['1', '3', '2'], hub: [['py', 'memory-gc']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: frames hold values and references; the heap holds objects',
      p: ['Every Java memory question reduces to three facts. **Primitives** in locals live in the frame and are copied on assignment and on calls. **Objects and arrays** live on the heap, and variables hold **references** to them, which are also copied. **Lifetimes differ**: frames die on return; objects die when unreachable.',
        'With that model you can now predict aliasing, explain pass-by-value, avoid the `==` trap, and tell a stack overflow from a heap exhaustion. Open the **Build it** panel to run the program in your browser, then try the StackOverflowError tab and the Java 25 compact-source tab. Python developers: the same names-and-objects idea is covered in Dunder’s first lesson.'],
      table: [['Idea', 'Rule'], ['Primitive local', 'value stored in the frame; = copies it'], ['Object', 'always on the heap (unless the JIT removes it)'], ['Reference', 'typed, opaque, maybe null; = copies the reference'], ['Call', 'pass-by-value: copies of primitives and references'], ['==', 'identity for references; use equals for contents'], ['Errors', 'StackOverflowError (-Xss) vs OutOfMemoryError (-Xmx)']],
      c: ['key', 'Primitives in frames, objects on the heap, references in between: always copied, never the object.'], on: ['stack', 'heap', 'meta', 'gc'], note: 'frames: values + references   ·   heap: objects   ·   GC: frees the unreachable', m: ['1', '1', '1'], hub: [['py', 'names-objects']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.Arrays;

public class Main {
    static class Point {
        int x, y;
        Point(int x, int y) { this.x = x; this.y = y; }
        @Override public String toString() { return "(" + x + ", " + y + ")"; }
    }

    static void bump(int n) { n = n + 1; }                  // gets a copy of the int
    static void move(Point p) { p.x = 100; }                // copy of the reference: same object
    static void replace(Point p) { p = new Point(-1, -1); } // rebinds the local copy only
    static void swap(Point a, Point b) { Point t = a; a = b; b = t; }

    public static void main(String[] args) {
        int a = 5;
        int b = a;               // copies the value
        b++;
        System.out.println("a=" + a + " b=" + b);

        Point p = new Point(1, 2);
        Point q = p;             // copies the reference: one object, two names
        q.x = 9;
        System.out.println("p=" + p + " q=" + q + " same=" + (p == q));

        bump(a);
        move(p);
        replace(p);
        System.out.println("after calls: a=" + a + " p=" + p);

        Point r = new Point(0, 0);
        swap(p, r);
        System.out.println("after swap: p=" + p + " r=" + r);

        int[] nums = {3, 1, 2};
        int[] alias = nums;
        Arrays.sort(alias);      // sorts the one shared array
        System.out.println("nums=" + Arrays.toString(nums));
        System.out.println("new Point[2] = " + Arrays.toString(new Point[2]));

        String s1 = "java", s2 = "java", s3 = new String("java");
        System.out.println((s1 == s2) + " " + (s1 == s3) + " " + s1.equals(s3));
    }
}`, out: `a=5 b=6
p=(9, 2) q=(9, 2) same=true
after calls: a=5 p=(100, 2)
after swap: p=(100, 2) r=(0, 0)
nums=[1, 2, 3]
new Point[2] = [null, null]
true false true` },
  codes: [
    { title: 'JAVA', name: 'StackOverflow.java', local: 'the browser JVM reports a stack overflow as an uncatchable error', note: 'Each call pushes a frame until the thread’s stack is full. The exact depth depends on -Xss and frame size, so the program prints only whether it got past a thousand.', src: `public class StackOverflow {
    static int depth = 0;

    static void dive() {
        depth++;
        dive();               // no base case: one more frame every call
    }

    public static void main(String[] args) {
        try {
            dive();
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError after " + (depth > 1000 ? "more than 1000" : "fewer than 1000") + " frames");
        }
        depth = 0;
        System.out.println("the stack unwound; main is still running");
    }
}`, out: `StackOverflowError after more than 1000 frames
the stack unwound; main is still running` },
    { title: 'JAVA', name: 'Java 25: compact file', jdk: 25, note: 'Java 25 compact source files (JEP 512): no class declaration, an instance void main(), and IO.println. Same memory model underneath.', src: `record Point(int x, int y) {}

void main() {
    Point p = new Point(1, 2);
    Point q = p;                        // same object
    IO.println(p == q);
    IO.println(p.equals(new Point(1, 2)) + " " + (p == new Point(1, 2)));
}`, out: `true
true false` },
  ],
  quiz: [
    ['After `Point q = p; q.x = 9;` what is `p.x`?', ['Unchanged', '9', 'It does not compile'], 1, 'q and p hold copies of the same reference, so there is one object and one x.'],
    ['Where does a local `int count` inside a method live?', ['On the heap', 'In the method’s stack frame', 'In Metaspace'], 1, 'Primitive locals live in the frame’s local variable array.'],
    ['A method does `p = new Point(0, 0)` on its parameter. What does the caller see?', ['Its variable now refers to the new Point', 'Nothing changes for the caller', 'A compile error'], 1, 'Java is pass-by-value: only the method’s copy of the reference is rebound.'],
  ],
  cheat: ['Per thread: PC + JVM stack (frames). Shared: heap (objects, arrays, string pool) + Metaspace (classes).', 'Frame = locals array + operand stack + frame data; popped on return.', 'Primitive locals hold values; object variables hold references. = copies either.', 'Java is pass-by-value: mutate through a parameter = visible; reassign a parameter = invisible.', '`==` on references is identity; compare contents with `equals`.', 'StackOverflowError: too many frames (-Xss). OutOfMemoryError: heap full (-Xmx).', 'Objects die when unreachable from GC roots; leaks are forgotten references.'],
}),
'cpu-memory-os': lesson({
  min: 25,
  learn: ['Describe what a CPU core does each cycle: fetch, decode, execute, with registers and caches', 'Rank the memory hierarchy by latency and explain why locality makes code fast', 'Say what the operating system provides: processes, threads, files, sockets, protection', 'Tell a process from a thread and say what each one shares and owns', 'Trace a Java call such as `System.out.println` down to a system call', 'Explain why a JVM process uses more memory than `-Xmx`'],
  met: ['Cores', 'Processes', 'Threads'],
  boxes: [['cpu', 'CPU', 'chip', 'cores, registers, caches'], ['ram', 'RAM', 'grid', 'bytes by address'], ['disk', 'Storage', 'db', 'SSD, files'], ['os', 'Operating system', 'shield', 'kernel, syscalls']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MACHINE STATE', c: ['java process: pid, address space', 'threads: main, GC, JIT …'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What really happens when you type `java Main`?',
      p: ['You press Enter. A shell asks the **operating system** to start a program: `/usr/bin/java` (or `java.exe`). The OS creates a **process**, maps the JVM’s machine code into memory, gives it a first **thread**, and lets a **CPU core** start executing it. The JVM then reserves a heap, loads `Main.class` from **storage**, and starts running your bytecode.',
        'Four pieces of hardware and software cooperate on every line you write: the CPU executes instructions, RAM holds the bytes they work on, storage keeps files when the power is off, and the OS shares all three safely between hundreds of programs. Java hides most of this, but performance, concurrency and memory questions only make sense once you can see it.'],
      c: ['key', 'A running Java program is an ordinary OS process whose machine code happens to be the JVM.'], on: ['cpu', 'ram', 'disk', 'os'], note: '$ java Main   →   OS: new process (pid) → load JVM → thread "main" → your main()', f: [['os', 'cpu', 'good', 'schedules'], ['disk', 'ram', 'good', 'loads classes']], m: ['1', '1', '1'] },
    { tag: 'THEORY', n: 'CPU cycle', h: 'Theory: a core fetches, decodes and executes instructions',
      p: ['A **core** repeats one loop billions of times a second: **fetch** the next instruction from memory (its address is in the program counter), **decode** it, **execute** it, write the result. Instructions are tiny: add two registers, load 8 bytes from an address, compare, jump. **Registers** are a few dozen named slots inside the core, the only storage an instruction can use directly; x86-64 has 16 general-purpose 64-bit registers.',
        'A 3 GHz core ticks 3 billion times per second, and modern cores **pipeline** and run several instructions per tick out of order, guessing branches ahead (**branch prediction**). A machine has several cores, each running its own instruction stream: that is real parallelism. Hyper-threading (SMT) lets one core interleave two streams, so the OS may report 16 “processors” on an 8-core chip.'],
      c: ['tip', '`Runtime.getRuntime().availableProcessors()` returns logical processors (cores × SMT), which is what thread-pool sizing uses.'], on: ['cpu'], o: { mem: { c: ['PC → next instruction', 'registers: rax rbx … (16 × 64-bit)', 'fetch → decode → execute → write back'], hl: [2] } }, note: 'mov rax, [rbp-8]   ;  add rax, 1   ;  mov [rbp-8], rax   // count++ in machine code', m: ['1', '0', '1'] },
    { tag: 'THEORY', n: 'Hierarchy', h: 'Theory: the memory hierarchy, from 1 ns to 10 ms',
      p: ['A core can add two registers in under a nanosecond, but fetching a value from RAM takes about **100 ns**: hundreds of wasted cycles. Hardware hides this with **caches**: small, fast memories on the chip. **L1** (32–64 KB per core) answers in about 1 ns, **L2** (around 1 MB) in about 4 ns, the shared **L3** (tens of MB) in about 15 ns. Only a miss in all three goes out to RAM.',
        'Below RAM sits storage: an NVMe SSD read takes tens to a hundred **microseconds**, a spinning disk seek about **10 milliseconds**, and a network round trip across a data centre about half a millisecond. Each level is roughly 10× bigger and 10× slower than the one above. Scaled so that one L1 hit is one second, a RAM access is almost two minutes and a disk seek is four months.'],
      table: [['Level', 'Typical size', 'Latency', 'If L1 = 1 s'], ['Register', '~1 KB', '< 1 ns', '—'], ['L1 cache', '32–64 KB / core', '~1 ns', '1 s'], ['L2 cache', '~1 MB / core', '~4 ns', '4 s'], ['L3 cache', '8–64 MB shared', '~15 ns', '15 s'], ['RAM', '8–512 GB', '~100 ns', '~2 min'], ['NVMe SSD read', 'TBs', '~100 µs', '~1 day'], ['Disk seek', 'TBs', '~10 ms', '~4 months']],
      c: ['key', 'Memory is not uniform: where a value happens to be (L1, RAM, disk) can change its cost by a factor of a million.'], on: ['cpu', 'ram', 'disk'], note: 'register < 1 ns · L1 1 ns · L2 4 ns · L3 15 ns · RAM 100 ns · SSD 100 µs · disk 10 ms', f: [['ram', 'cpu', 'good', '~100 ns'], ['disk', 'ram', 'bad', '~100 µs']], m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Locality', h: 'Caches move 64-byte lines, so neighbours come for free',
      p: ['Caches never fetch a single byte. They fetch a **cache line**, 64 bytes on x86 and most ARM chips. Read `a[0]` of an `int[]` and `a[1]`…`a[15]` arrive with it. This rewards **spatial locality** (touch memory in order) and **temporal locality** (touch the same data again soon). The hardware **prefetcher** also spots sequential walks and loads the next lines before you ask.',
        'This is why an `ArrayList<Integer>` scan is slower than an `int[]` scan (each element is a reference to a separate `Integer` object somewhere on the heap), why a `LinkedList` walk is slower still, and why iterating a 2-D array row by row (`grid[i][j]` with `j` inner) beats column by column. Same big-O, very different constants. The Build it panel counts the misses for both orders.'],
      c: ['tip', 'For hot loops prefer primitive arrays walked in order. Big-O hides constant factors of 10× or more caused by cache misses.'], on: ['cpu', 'ram'], o: { mem: { c: ['line 0: a[0] … a[15] (64 bytes)', 'line 1: a[16] … a[31]', 'grid[i][j], j inner → 1 miss per 16 ints'], hl: [2] } }, note: 'for (int i…) for (int j…) sum += grid[i][j];   // row-major: sequential, cache-friendly', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'RAM vs storage', h: 'RAM forgets, storage remembers, and the OS caches between them',
      p: ['**RAM** is volatile and byte-addressable: every byte has an address the CPU can load directly. **Storage** (SSD, disk) is persistent and block-addressable: the OS reads and writes it in blocks of 4 KB, through a driver, never by a plain CPU load. A file is the OS’s name for a sequence of blocks plus metadata.',
        'Because storage is so slow, the kernel keeps recently used file blocks in spare RAM: the **page cache**. A `write` usually just copies bytes into the page cache and returns; the kernel flushes them to the device later. A crash before that flush loses the data, which is why databases call `fsync` (Java: `FileChannel.force(true)`) before they report a commit as durable.'],
      c: ['warn', 'Returning from `write()` does not mean the bytes are on disk. Durability needs an explicit `force`/`fsync`.'], on: ['ram', 'disk', 'os'], o: { mem: { c: ['write(): bytes → page cache (RAM)', 'later: kernel flushes → SSD', 'force(true) / fsync: wait for the SSD'], hl: [2] } }, note: 'channel.write(buf);  channel.force(true);   // only now is it durable', f: [['ram', 'disk', 'good', 'flush']], m: ['0', '1', '1'] },
    { tag: 'THEORY', n: 'The OS', h: 'Theory: the kernel shares the machine and protects programs from each other',
      p: ['The **kernel** is the part of the OS that runs with full hardware privilege (**kernel mode**). Ordinary programs run in **user mode**, where the CPU forbids touching devices, other programs’ memory or the page tables. The kernel provides four big abstractions: **processes** (a running program with private memory), **threads** (schedulable streams of execution), **files** and **sockets** (byte streams to storage and network).',
        'It also **schedules**: dozens of cores, thousands of threads; a timer interrupt fires every few milliseconds and the scheduler decides who runs next. Linux, Windows and macOS all follow this design, which is why the JVM can run on each: HotSpot has a small OS layer (`os_linux.cpp`, `os_windows.cpp`) that maps its needs to each kernel’s calls.'],
      c: ['key', 'User mode cannot touch hardware. Every file, socket, thread or memory request goes through the kernel.'], on: ['os'], o: { mem: { c: ['user mode: JVM, your code', 'kernel mode: scheduler, drivers, page tables', 'abstractions: process · thread · file · socket'], hl: [1] } }, note: 'user mode (JVM)  ──syscall──▶  kernel mode (scheduler, file system, TCP/IP)', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Processes', h: 'A process is a program plus a private address space',
      p: ['A **process** has a PID, a **virtual address space** (its own view of memory, mapped to physical RAM by the kernel), open **file descriptors** (files, sockets, pipes), environment variables, a current directory and one or more threads. Two processes cannot read each other’s memory: a pointer value in one means nothing in the other.',
        'In Java, `ProcessHandle.current().pid()` (Java 9) returns your PID, and `ProcessBuilder` starts child processes: `new ProcessBuilder("git", "status").inheritIO().start().waitFor()`. A child gets a copy of the environment but none of the parent’s heap; they talk through pipes, files or sockets. That isolation is why a crashed process cannot corrupt another.'],
      c: ['tip', 'Processes communicate only through the kernel: pipes, files, sockets, shared-memory mappings. There is no shared heap.'], on: ['os', 'ram'], v: 'Java 9: ProcessHandle', o: { mem: { c: ['pid 4120: java Main (heap, stacks, fds)', 'pid 4188: git status (own memory)', 'link: pipe via the kernel'], hl: [0] } }, note: 'Process p = new ProcessBuilder("git", "status").inheritIO().start();  p.waitFor();', m: ['1', '2', '1'] },
    { tag: 'CONCEPT', n: 'Threads', h: 'Threads share the heap and each has its own stack',
      p: ['A **thread** is a stream of execution inside a process: its own program counter, registers and **stack**, but the **same heap**, the same static fields and the same open files as every other thread in the process. That sharing is what makes threads cheap to communicate and dangerous to get wrong: two threads doing `count++` on one field can lose updates.',
        'A classic `new Thread(...)` in Java is a **platform thread**: one Java thread maps 1:1 to an OS thread that the kernel schedules, with a stack reserved up front (about 1 MB by default, `-Xss`). Java 21 added **virtual threads** (JEP 444), which the JVM schedules onto a few platform threads; millions can exist. Module 25 covers them; the stack and heap rules here still hold.'],
      c: ['key', 'Same process → shared heap, statics and files. Each thread → own stack, PC and registers.'], on: ['cpu', 'ram'], v: 'Java 21: virtual threads', o: { mem: { c: ['thread main: own stack', 'thread worker-1: own stack', 'shared heap: counter object'], hl: [2] } }, note: 'Thread t = new Thread(() -> counter.incrementAndGet());  t.start();  t.join();', f: [['cpu', 'ram', 'good', 'shared heap']], m: ['4', '1', '2'] },
    { tag: 'TRADE-OFF', n: 'Process vs thread', h: 'Isolation or sharing: choosing between processes and threads',
      p: ['Processes buy **isolation**: a crash, a memory leak or a security bug stays inside one. The price is weight: creating one takes milliseconds and each needs its own memory, and communication must be serialised through the kernel. Threads buy **sharing**: they start in tens of microseconds and pass objects by reference, but one bad thread (an `OutOfMemoryError`, a deadlock, a corrupted shared map) can take down all of them.',
        'Real systems mix both. A Spring Boot service is one JVM process with a pool of hundreds of threads; Kubernetes runs many such processes in containers for isolation and scaling. Chrome runs one process per site for safety. Python’s `multiprocessing` exists because the GIL blocks thread parallelism; Java threads run truly in parallel, so Java rarely needs that trick.'],
      table: [['', 'Process', 'Thread'], ['Memory', 'private address space', 'shares the process heap'], ['Start cost', 'ms, MBs', '~tens of µs, stack only'], ['Communication', 'pipes, sockets, files', 'shared objects (needs synchronisation)'], ['Failure', 'isolated', 'can corrupt or kill the process'], ['Java API', '`ProcessBuilder`, `ProcessHandle`', '`Thread`, `ExecutorService`']],
      c: ['tip', 'Interview one-liner: a process is a unit of isolation and resource ownership; a thread is a unit of scheduling.'], on: ['os'], note: 'process = isolation + resources   ·   thread = scheduling inside a process', m: ['1', '2', '3'], hub: [['py', 'threads-processes']] },
    { tag: 'CONCEPT', n: 'System calls', h: 'System calls: how `System.out.println` reaches your terminal',
      p: ['A **system call** is a controlled jump from user mode into the kernel: the program puts a call number and arguments in registers and executes a special instruction (`syscall` on x86-64). The kernel checks the request, does the work and returns. `System.out.println("hi")` encodes the string to bytes, the `PrintStream` hands them to a `FileOutputStream` for descriptor 1, and native code finally calls `write(1, buf, 3)`.',
        'Common ones: `open`, `read`, `write`, `close` for files; `socket`, `connect`, `send`, `recv` for networks; `mmap` for memory (the JVM reserves its heap this way); `clone`/`fork` and `exit` for processes and threads. On Linux you can watch them live with `strace -f java Main`; macOS has `dtruss` and Windows has Process Monitor.'],
      c: ['tip', 'Run `strace -f -e trace=write java Main` on Linux to see every println become a write(1, …) call.'], on: ['os', 'cpu'], o: { mem: { c: ['println("hi") → PrintStream → FileOutputStream', 'native: write(1, "hi\\n", 3)', 'kernel: terminal driver shows it'], hl: [1] } }, note: 'System.out.println("hi")  →  … →  write(fd=1, "hi\\n", 3)   // user → kernel → user', f: [['cpu', 'os', 'good', 'syscall']], m: ['1', '1', '1'] },
    { tag: 'PROBLEM', n: 'Hidden costs', h: 'Problem: syscalls and context switches are not free',
      p: ['Each system call costs roughly 100 ns to a microsecond: the mode switch, argument checks and cache disruption. Writing a 1 MB file one byte at a time through an unbuffered `FileOutputStream` makes a million `write` calls; wrapping it in a `BufferedOutputStream` (8 KB buffer) makes about 128. That is often a 100× speed-up for one line of code.',
        'A **context switch** (the scheduler moving a core from one thread to another) costs a few microseconds plus cold caches for the new thread. A server with 2,000 busy platform threads on 8 cores spends real time just switching. That is the motivation for thread pools sized to the cores for CPU work, for non-blocking I/O, and for Java 21 virtual threads, which switch in user space without the kernel.'],
      c: ['warn', 'Unbuffered I/O and oversized thread counts are classic hidden costs: the CPU is busy, but not with your code.'], bad: ['os'], on: ['cpu'], o: { mem: { c: ['1 MB byte-by-byte: ~1,000,000 write() calls', 'BufferedOutputStream: ~128 write() calls', '2,000 threads / 8 cores: constant switching'], hl: [0] } }, note: 'new BufferedOutputStream(new FileOutputStream(f))   // 8 KB buffer: one syscall per 8 KB', m: ['8', '1', '2000'] },
    { tag: 'CASE', n: 'JVM process', h: 'Case: why `java -Xmx512m` uses 800 MB of RAM',
      p: ['`-Xmx` caps only the **Java heap**. The JVM process also holds **Metaspace** (class metadata), the **code cache** (JIT-compiled machine code, up to 240 MB reserved), one **stack per thread** (200 threads × 1 MB reserved), GC data structures, direct `ByteBuffer`s, and the JVM’s own C++ memory. The OS reports all of it as the process’s **resident set size (RSS)**.',
        'Containers make this bite: a pod with a 512 MiB limit and `-Xmx512m` gets killed by the kernel’s OOM killer, not by a Java `OutOfMemoryError`. The fix is to leave headroom, for example `-XX:MaxRAMPercentage=75`, and to inspect the breakdown with `-XX:NativeMemoryTracking=summary` plus `jcmd <pid> VM.native_memory`. Part G covers each area in depth.'],
      table: [['JVM memory area', 'Controlled by'], ['Java heap', '`-Xms`, `-Xmx`, `MaxRAMPercentage`'], ['Thread stacks', '`-Xss` × number of threads'], ['Metaspace', '`-XX:MaxMetaspaceSize`'], ['Code cache', '`-XX:ReservedCodeCacheSize`'], ['Direct buffers', '`-XX:MaxDirectMemorySize`'], ['GC + JVM internals', 'collector choice, NMT to inspect']],
      c: ['warn', 'Container memory limit ≠ heap size. Budget about 25% (often more) for everything that is not the heap.'], bad: ['ram'], on: ['os'], o: { mem: { c: ['heap ≤ -Xmx 512 MB', '+ metaspace, code cache, stacks, GC', '= RSS ≈ 800 MB → container OOM-kill'], hl: [2] } }, note: 'java -XX:NativeMemoryTracking=summary -Xmx512m -jar app.jar   ;   jcmd <pid> VM.native_memory', m: ['8', '1', '30'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “What is the difference between a process and a thread?”',
      p: ['Strong answer in four beats. **Ownership**: a process owns an address space, file descriptors and other resources; a thread owns only its stack, registers and program counter. **Sharing**: threads in one process share the heap and statics, so they need synchronisation; processes share nothing unless they set up IPC. **Cost**: threads are cheaper to create and switch. **Failure**: one thread can crash the whole process; a process crash is contained.',
        'Then connect it to Java: one JVM is one process; `new Thread` creates an OS thread (a platform thread); Java 21 virtual threads are JVM-managed and mounted on a few carrier threads; `ProcessBuilder` creates a new process. Follow-ups to expect: what a context switch is, why too many threads hurt, and how two processes communicate (pipes, sockets, shared memory, files).'],
      c: ['tip', 'Always end with a concrete Java mapping: JVM = process, Thread = OS thread, virtual thread = JVM-scheduled task.'], on: ['cpu', 'os'], note: 'process: address space + resources   ·   thread: stack + PC + registers, shares the heap', m: ['8', '1', '3'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: CPU executes, memory is a hierarchy, the OS shares and protects',
      p: ['A **core** runs fetch-decode-execute on registers; caches hide the 100 ns trip to RAM, so **locality** matters as much as big-O. **Storage** is persistent but slow, and writes need `fsync` for durability. The **kernel** runs privileged, schedules threads and exposes processes, threads, files and sockets through **system calls**.',
        'A **JVM is one process**; its threads share one heap and each has a stack. Its memory footprint is the heap plus much more. Run the Build it panel to see threads sharing a counter, your PID and the latency table; the second tab simulates a cache and counts the misses of row-major and column-major loops.'],
      table: [['Idea', 'Rule'], ['Core', 'fetch → decode → execute on registers'], ['Cache line', '64 bytes: walk memory in order'], ['RAM vs storage', 'volatile bytes vs persistent blocks; fsync for durability'], ['Kernel', 'privileged; everything else goes through syscalls'], ['Process', 'private address space + resources'], ['Thread', 'own stack, shares the heap'], ['JVM memory', 'RSS = heap + metaspace + code cache + stacks + native']],
      c: ['key', 'Locality, syscall counts and thread counts explain most performance surprises below the Java level.'], on: ['cpu', 'ram', 'disk', 'os'], note: 'CPU executes · caches hide RAM latency · kernel shares the machine · JVM = one process', m: ['8', '1', '3'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        // One process: the JVM. Its PID is assigned by the OS.
        long pid = ProcessHandle.current().pid();
        System.out.println("running in a process with a pid: " + (pid > 0));

        // Threads share the heap: all four update the same counter object.
        AtomicInteger counter = new AtomicInteger();
        Thread[] workers = new Thread[4];
        for (int i = 0; i < workers.length; i++) {
            workers[i] = new Thread(() -> {
                for (int k = 0; k < 1000; k++) counter.incrementAndGet();
            }, "worker-" + i);
            workers[i].start();
        }
        for (Thread t : workers) t.join();          // wait for each to finish
        System.out.println("4 threads x 1000 increments = " + counter.get());
        System.out.println("current thread: " + Thread.currentThread().getName());

        // The memory hierarchy, scaled so that one L1 hit takes one second.
        String[] level = {"L1 cache", "L2 cache", "L3 cache", "RAM", "SSD read", "disk seek"};
        long[] nanos = {1, 4, 15, 100, 100_000, 10_000_000};
        for (int i = 0; i < level.length; i++) {
            System.out.printf("%-9s %,12d ns  ->  %s%n", level[i], nanos[i], human(nanos[i]));
        }
    }

    static String human(long seconds) {
        if (seconds < 60) return seconds + " s";
        if (seconds < 3600) return (seconds / 60) + " min";
        if (seconds < 86_400) return (seconds / 3600) + " h";
        long d = seconds / 86_400;
        return d + (d == 1 ? " day" : " days");
    }
}`, out: `running in a process with a pid: true
4 threads x 1000 increments = 4000
current thread: main
L1 cache             1 ns  ->  1 s
L2 cache             4 ns  ->  4 s
L3 cache            15 ns  ->  15 s
RAM                100 ns  ->  1 min
SSD read       100,000 ns  ->  1 day
disk seek   10,000,000 ns  ->  115 days` },
  codes: [
    { title: 'JAVA', name: 'CacheSim.java', noviz: true, note: 'A tiny simulated cache (128 lines of 64 bytes, least-recently-used eviction) counts misses for the two loop orders over a 256 × 256 int grid. Same work, 16× more misses for the column-major walk.', src: `import java.util.LinkedHashMap;
import java.util.Map;

public class CacheSim {
    static final int N = 256, LINE_BYTES = 64, CACHE_LINES = 128;

    // LRU cache of line numbers: an access-ordered LinkedHashMap that evicts the eldest entry.
    static class Cache {
        int misses;
        final Map<Long, Boolean> lines = new LinkedHashMap<>(256, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<Long, Boolean> e) {
                return size() > CACHE_LINES;
            }
        };
        void touch(long address) {
            long line = address / LINE_BYTES;
            if (lines.get(line) == null) { misses++; lines.put(line, true); }
        }
    }

    // Each row is its own array; give row i a base address like the heap would (row after row).
    static long addr(int i, int j) { return (long) i * (N * 4 + 64) + j * 4L; }

    public static void main(String[] args) {
        Cache rowMajor = new Cache(), colMajor = new Cache();
        for (int i = 0; i < N; i++) for (int j = 0; j < N; j++) rowMajor.touch(addr(i, j));
        for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) colMajor.touch(addr(i, j));
        System.out.println("accesses each:  " + N * N);
        System.out.println("row-major misses:    " + rowMajor.misses);
        System.out.println("column-major misses: " + colMajor.misses);
        System.out.println("ratio: " + colMajor.misses / rowMajor.misses + "x");
    }
}`, out: `accesses each:  65536
row-major misses:    4096
column-major misses: 65536
ratio: 16x` },
  ],
  quiz: [
    ['What do two threads of the same Java process share?', ['Their stacks', 'The heap and static fields', 'Nothing; they communicate through pipes'], 1, 'Threads share the process’s heap and statics; each has its own stack and program counter.'],
    ['Roughly how much slower is a RAM access than an L1 cache hit?', ['About 2×', 'About 100×', 'About 1,000,000×'], 1, 'L1 ≈ 1 ns, RAM ≈ 100 ns.'],
    ['Why can a JVM started with `-Xmx512m` use 800 MB?', ['-Xmx is ignored in containers', 'Metaspace, code cache, thread stacks and native memory sit outside the heap', 'The GC doubles the heap'], 1, '-Xmx limits only the Java heap; the process needs memory for much more.'],
  ],
  cheat: ['Core: fetch → decode → execute on registers; GHz × instructions per cycle.', 'Latency: L1 1 ns · L2 4 ns · L3 15 ns · RAM 100 ns · SSD 100 µs · disk 10 ms.', 'Caches load 64-byte lines: walk arrays in order (row-major).', 'Kernel mode vs user mode; files, sockets, threads, memory all go through syscalls.', 'Process = address space + fds + threads; thread = stack + PC + registers, shares the heap.', '`ProcessHandle.current().pid()`, `ProcessBuilder` for child processes.', 'Buffer I/O: each write() syscall costs; BufferedOutputStream batches 8 KB.', 'JVM RSS = heap + metaspace + code cache + stacks + native (NMT: jcmd VM.native_memory).'],
}),
'compile-interpret-bytecode': lesson({
  min: 25,
  learn: ['Contrast ahead-of-time compilation, interpretation and just-in-time compilation', 'Explain what Java bytecode is and why `javac` targets a virtual machine, not a CPU', 'Read simple `javap -c` output: loads, stores, arithmetic on the operand stack', 'Map class-file major versions to Java releases (52 = 8 … 65 = 21, 69 = 25)', 'Describe HotSpot’s tiered compilation (interpreter, C1, C2) and deoptimisation', 'Weigh JIT against AOT: warm-up, peak speed, GraalVM native image, CDS and AOT caches'],
  met: ['Source files', 'Class files', 'Native code'],
  boxes: [['src', 'Main.java', 'doc', 'source text'], ['javac', 'javac', 'gear', 'compiler'], ['cls', 'Main.class', 'layers', 'bytecode'], ['jvm', 'JVM', 'chip', 'interpreter + JIT']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'OPERAND STACK', c: ['iload_0  → [a]', 'iload_1  → [a, b]', 'iadd     → [a+b]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Your CPU cannot run Java. So who does?',
      p: ['A processor executes only its own machine code: x86-64 instructions on most laptops and servers, ARM64 on Apple silicon, phones and Graviton servers. `int c = a + b;` means nothing to it. Something must translate. Languages differ in **when** and **into what** they translate, and that choice decides startup speed, peak speed and portability.',
        'Java’s answer is two-stage. `javac` translates source into **bytecode** for an imaginary machine, the JVM, and stores it in `.class` files. At run time the JVM **interprets** that bytecode and **compiles the hot parts** to real machine code while the program runs. This lesson builds that pipeline piece by piece and shows the bytecode itself.'],
      c: ['key', 'Java is compiled twice: to bytecode ahead of time by javac, and to machine code at run time by the JIT.'], on: ['src', 'javac', 'cls', 'jvm'], note: 'Main.java ──javac──▶ Main.class (bytecode) ──JVM: interpret, then JIT──▶ x86-64 / ARM64', f: [['src', 'javac', 'good', 'parse'], ['javac', 'cls', 'good', 'emit'], ['cls', 'jvm', 'good', 'load']], m: ['1', '1', '0'] },
    { tag: 'THEORY', n: 'AOT compiling', h: 'Theory: ahead-of-time compilation produces machine code for one platform',
      p: ['A classic **compiler** (C, C++, Rust, Go) reads the whole program before it runs, checks it, optimises it and writes a native **executable** for one target: one CPU architecture and one operating system. Running it costs nothing extra; the CPU executes the instructions directly. Startup is instant and the compiler had all the time it wanted to optimise.',
        'The cost is portability and flexibility. A Linux x86-64 binary will not run on Windows or on ARM: you ship one build per platform. The compiler also has to guess at run-time behaviour: it cannot know which branch is hot or which of ten interface implementations is the only one ever loaded, so it must generate code that handles every case.'],
      c: ['tip', 'AOT = fast start, no warm-up, one binary per OS/CPU pair, optimisations based on guesses rather than measurements.'], on: ['src', 'javac'], dim: ['jvm'], note: 'gcc -O2 main.c -o main   // native x86-64 ELF: runs only on Linux x86-64', m: ['1', '0', '1'] },
    { tag: 'THEORY', n: 'Interpreting', h: 'Theory: an interpreter executes a program one instruction at a time',
      p: ['An **interpreter** is itself a program (written in C, say) that reads your program’s instructions and performs each one: a loop of fetch, decode, dispatch to a handler. Nothing is translated to the CPU’s own code, so the same program runs wherever the interpreter runs. Development is fast: edit and rerun, no build step.',
        'The price is speed. Every `a + b` costs a fetch, a decode and a jump to a handler, typically 10 to 100 machine instructions where compiled code needs one. CPython works this way: it compiles source to its own bytecode (`.pyc`) and interprets it, which is why pure-Python loops are slow. The Build it panel runs a tiny interpreter for a stack machine so you can watch the loop work.'],
      c: ['key', 'Interpreting is portable and simple but pays a dispatch cost on every single instruction.'], on: ['jvm'], o: { mem: { c: ['loop: fetch next instruction', 'decode: which handler?', 'execute: push / pop / add'], hl: [0] } }, note: 'while (pc < code.length) { switch (code[pc++]) { case ADD -> push(pop() + pop()); … } }', m: ['1', '1', '0'], hub: [['py', 'bytecode']] },
    { tag: 'CONCEPT', n: 'Bytecode', h: 'Bytecode: machine code for a machine that does not exist',
      p: ['Java takes the middle path. `javac` compiles ahead of time, but its target is the **Java Virtual Machine**, a specified abstract computer with about 200 one-byte **opcodes** (hence “bytecode”): `iload`, `iadd`, `invokevirtual`, `new`, `getfield`, `areturn`. Bytecode is typed (`iadd` adds ints, `dadd` doubles), compact, and identical on every platform.',
        'Because the compiler already did parsing, name resolution, type checking, overload resolution and constant folding, the JVM gets a clean, verified, easy-to-optimise form. The class file is also self-describing: names, types and signatures are kept, which is what makes reflection, debuggers, decompilers and bytecode tools (ASM, ByteBuddy, used by Spring and Hibernate) possible.'],
      c: ['key', 'javac does the language work once; the JVM gets a portable, typed, verifiable instruction set.'], on: ['javac', 'cls'], o: { mem: { c: ['iload_0, iload_1: push ints', 'iadd: pop 2, push sum', 'ireturn: pop and return'], hl: [1] } }, note: 'javac Main.java   →   Main.class: bytecode + constant pool + metadata', f: [['javac', 'cls', 'good', 'bytecode']], m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Class files', h: 'Inside a class file: CAFEBABE, a version, a constant pool',
      p: ['Every class file starts with the magic number `0xCAFEBABE`, then a **minor** and **major version**. The major version says which Java release can load it: **52** = Java 8, **55** = 11, **61** = 17, **65** = 21, **69** = 25 (major − 44 = Java version). An older JVM refuses newer files with `UnsupportedClassVersionError`. `javac --release 17` produces version 61 files and checks you used only Java 17 APIs.',
        'Next comes the **constant pool**: every class name, method reference, string literal and large number the code mentions, stored once and referred to by index. Then access flags, the class and its superclass, interfaces, fields, and methods with their `Code` attributes (the bytecode plus `max_stack`, `max_locals` and the exception table). The second Build it tab reads its own class file and prints the header.'],
      table: [['Java', 'Major version', 'LTS?'], ['8', '52', 'yes'], ['11', '55', 'yes'], ['17', '61', 'yes'], ['21', '65', 'yes'], ['25', '69', 'yes'], ['26 / 27', '70 / 71', 'no']],
      c: ['warn', '`UnsupportedClassVersionError: … class file version 65.0` means the code was built for Java 21 and you ran it on an older JVM.'], on: ['cls'], o: { mem: { c: ['CA FE BA BE (magic)', '00 00 00 41 (minor 0, major 65 = Java 21)', 'constant pool, fields, methods, attributes'], hl: [1] } }, note: 'javac --release 17 Main.java   →   major version 61: runs on Java 17+', m: ['1', '1', '0'] },
    { tag: 'CODE', n: 'Reading javap', h: 'Reading `javap -c`: the operand stack at work',
      p: ['`javap -c Main` disassembles a class. For `static int add(int a, int b) { return a + b; }` it prints `iload_0`, `iload_1`, `iadd`, `ireturn`. Read it as stack operations: push local 0 (`a`), push local 1 (`b`), pop both and push the sum, pop and return it. The `i` prefix means int; `l`, `f`, `d` and `a` mean long, float, double and reference.',
        'A slightly bigger method shows the rest of the vocabulary: `bipush 10` pushes a small constant, `istore_2` pops into local 2, `if_icmpge 20` compares and jumps (loops are just jumps backwards), `getfield`/`putfield` read and write fields, `invokevirtual` calls an instance method, `new` + `dup` + `invokespecial <init>` is a constructor call. Add `-v` to see the constant pool and stack sizes.'],
      table: [['Bytecode', 'Effect on the stack'], ['`iload_1`', 'push int local 1'], ['`bipush 10` / `ldc "hi"`', 'push a constant'], ['`iadd` / `imul`', 'pop two ints, push result'], ['`istore_2`', 'pop into local 2'], ['`if_icmpge L`', 'pop two, jump if ≥'], ['`invokevirtual`', 'pop receiver + args, push result'], ['`ireturn` / `areturn`', 'pop and return']],
      c: ['tip', 'Run `javap -c -p MyClass` whenever you wonder what a language feature compiles to: string concatenation, lambdas, switch on strings, records.'], on: ['cls'], o: { mem: { c: ['iload_0  → [a]', 'iload_1  → [a, b]', 'iadd     → [a+b]', 'ireturn  → returns a+b'], hl: [2] } }, note: 'static int add(int a, int b): iload_0 · iload_1 · iadd · ireturn', m: ['1', '1', '0'] },
    { tag: 'TRADE-OFF', n: 'Stack machine', h: 'Why a stack machine and not registers?',
      p: ['Real CPUs are **register machines**: `add rax, rbx` names its operands. The JVM is a **stack machine**: `iadd` names nothing; operands are implicit on the operand stack. That makes instructions tiny (most are one byte), makes code independent of how many registers a CPU has (x86-64 has 16, ARM64 has 31), and makes the verifier’s job tractable: it can prove type safety by tracking stack types.',
        'The cost is that naive interpretation does lots of pushing and popping. It does not matter much in practice, because the JIT compiler converts the stack code into an internal graph (SSA form) and allocates real registers. Android’s Dalvik/ART chose a register-based bytecode instead; WebAssembly, like the JVM, chose a stack machine for the same compactness and verification reasons.'],
      c: ['tip', 'Stack bytecode is about portability and verification; the JIT turns it into register code anyway.'], on: ['cls', 'jvm'], note: 'JVM: iload_0 · iload_1 · iadd      x86-64: mov eax, edi · add eax, esi', m: ['1', '1', '1'] },
    { tag: 'THEORY', n: 'JIT', h: 'Theory: HotSpot interprets first, then compiles what is hot',
      p: ['HotSpot starts every method in the **interpreter**, which also **profiles**: it counts invocations and loop iterations and records which branches are taken and which classes appear at each call site. When a method gets hot (about 200 calls by default in tiered mode), the fast **C1** compiler produces decent machine code with profiling counters. When it gets very hot (thousands of calls), the optimising **C2** compiler recompiles it using the profile.',
        'This is **tiered compilation**, on by default since Java 8: level 0 interpreter, levels 1–3 C1 (with increasing profiling), level 4 C2. Compiled code lives in the **code cache**. Long loops are compiled while running via **on-stack replacement (OSR)**. Watch it with `-XX:+PrintCompilation`: each line shows a method, its tier, and `made not entrant` when code is thrown away.'],
      table: [['Tier', 'Who', 'Purpose'], ['0', 'Interpreter', 'run immediately, gather profile'], ['1', 'C1, no profiling', 'trivial methods'], ['2–3', 'C1 with profiling', 'fast code soon, keep measuring'], ['4', 'C2', 'peak code built from the profile']],
      c: ['key', 'The JIT optimises from measurements of this run, which an ahead-of-time compiler can only guess.'], on: ['jvm'], o: { mem: { c: ['tier 0: interpret + count', 'tier 3: C1 code + profile', 'tier 4: C2 optimised code'], hl: [2] } }, note: 'java -XX:+PrintCompilation Main   //  "  312   45   3   Main::add (4 bytes)"', f: [['cls', 'jvm', 'good', 'hot → native']], m: ['1', '1', '3'] },
    { tag: 'CONCEPT', n: 'Optimisations', h: 'What C2 does with a profile, and when it has to back out',
      p: ['With a profile, C2 can be aggressive. **Inlining** copies small or hot callees into the caller, removing call overhead and exposing more optimisation. If a call site has only ever seen one class, a virtual call becomes a direct, inlined call (**monomorphic inlining**). **Escape analysis** removes allocations of objects that never leave a method. Loops are unrolled, bounds checks hoisted, dead branches deleted.',
        'These optimisations rest on assumptions (“only `ArrayList` reaches here”, “this branch is never taken”). The JVM guards them, and when one breaks (a new subclass is loaded, the cold branch runs) it **deoptimises**: it discards the compiled code, rebuilds the interpreter frame and continues interpreting until it can recompile. Correctness never depends on the guess; only speed does.'],
      c: ['key', 'Speculate, guard, deoptimise: the JIT may assume, because it can always fall back to the interpreter.'], on: ['jvm'], bad: [], o: { mem: { c: ['inline hot callees', 'devirtualise monomorphic calls', 'guard fails → deoptimise → interpreter'], hl: [2] } }, note: 'list.size()   // only ArrayList seen → inlined field read; a LinkedList arrives → deoptimise', m: ['1', '1', '2'] },
    { tag: 'TRADE-OFF', n: 'JIT vs AOT', h: 'Warm-up versus peak: JIT, AOT caches and native images',
      p: ['JIT gives excellent **peak** performance but needs **warm-up**: the first seconds run interpreted or C1 code, and the JIT threads use CPU and memory. That hurts serverless functions, CLIs and autoscaling. Options: **CDS** (Class Data Sharing) archives parsed classes; Project Leyden’s **AOT cache** (JEP 483 in Java 24, extended in Java 25 by JEP 514 ergonomics and JEP 515 method profiles) records a training run so later starts skip loading, linking and some profiling.',
        '**GraalVM Native Image** goes all the way: it compiles the application and the JDK into one native executable. Startup drops to milliseconds and memory to a fraction, but builds are slow, reflection and dynamic class loading need configuration (closed-world assumption), and peak throughput is usually a bit lower without profile data. Spring Boot 3 supports both CDS/AOT caches and native images.'],
      table: [['Approach', 'Startup', 'Peak speed', 'Catch'], ['Interpreter only', 'fast', 'slow', '10–100× slower loops'], ['JIT (HotSpot)', 'slower (warm-up)', 'excellent', 'CPU + memory for compiling'], ['CDS / AOT cache', 'faster', 'excellent', 'needs a training run, same JDK'], ['Native image', 'ms', 'good', 'closed world, long builds']],
      c: ['tip', 'Long-running services: JIT. Short-lived processes: AOT cache or native image.'], on: ['jvm'], v: 'Java 24–25: AOT cache', note: 'java -XX:AOTCacheOutput=app.aot -jar app.jar   // Java 25: train once, then -XX:AOTCache=app.aot', m: ['1', '1', '2'] },
    { tag: 'CASE', n: 'Run anywhere', h: 'Case: one jar, every platform, many languages',
      p: ['Because the contract is bytecode, the same `app.jar` runs on Windows x64, Linux ARM64 and macOS: only the JVM is platform-specific. This is “write once, run anywhere”, and it is why Maven Central can ship one artifact for every platform. The exceptions are native libraries loaded through JNI or the Java 22 Foreign Function & Memory API, which do need per-platform builds.',
        'The same contract lets other languages target the JVM: **Kotlin**, **Scala**, **Groovy** and **Clojure** compile to class files and call Java libraries directly. They all benefit from the same JIT and garbage collectors. When Kotlin code is slow or surprising, `javap` on its class files often explains why, for example the hidden objects a lambda or a default parameter generates.'],
      c: ['key', 'The class file is the contract: any language that emits it, on any OS with a JVM, gets the whole ecosystem.'], on: ['cls', 'jvm'], o: { mem: { c: ['Java / Kotlin / Scala → .class', 'JVM for Windows x64 · Linux ARM64 · macOS', 'JNI / FFM libraries: per platform'], hl: [0] } }, note: 'java -jar app.jar   // same jar on Windows, Linux, macOS, x64 or ARM64', m: ['3', '3', '0'] },
    { tag: 'PROBLEM', n: 'Benchmarking', h: 'Problem: why your stopwatch benchmark lies',
      p: ['Time a method with `System.nanoTime()` around one call and you measure the interpreter, class loading and maybe a JIT compile, not steady-state speed. Time it in a loop whose result you ignore and C2 may delete the loop as dead code, reporting an impossible 0 ns. Runs differ because of GC pauses, CPU frequency scaling and other processes.',
        'The fix is **JMH** (Java Microbenchmark Harness, from the OpenJDK team): it forks fresh JVMs, runs warm-up iterations, consumes results with a `Blackhole` so nothing is dead code, and reports statistics with error bars. For whole services, measure after warm-up and under realistic load. The same warm-up effect explains why the first request to a new instance is slow.'],
      c: ['warn', 'Never trust a microbenchmark without warm-up and a result the JIT cannot eliminate. Use JMH.'], bad: ['jvm'], o: { mem: { c: ['call 1: interpreted + class loading', 'call 500: C1 code', 'call 20,000: C2 code (or the loop deleted!)'], hl: [2] } }, note: '@Benchmark public void sum(Blackhole bh) { bh.consume(compute()); }   // JMH', m: ['1', '1', '2'] },
    { tag: 'BRIDGE', n: 'Other runtimes', h: 'Where Java sits among other language runtimes',
      p: ['**CPython** compiles to bytecode and interprets it (an experimental JIT arrived in 3.13). **JavaScript** engines such as V8 interpret, then JIT, much like HotSpot. **C#** compiles to IL bytecode that the .NET runtime JIT-compiles, the closest relative of Java. **Go**, **Rust** and **C** compile ahead of time to native code. **GraalVM** lets Java join that last group when needed.',
        'So the interview answer to “Is Java compiled or interpreted?” is **both**: compiled to bytecode by `javac`, then interpreted and JIT-compiled to native code by the JVM. Saying “Java is interpreted” is twenty years out of date; saying “Java is compiled like C” misses the virtual machine. The interesting part is that the JIT can beat static compilers because it optimises for the actual run.'],
      table: [['Runtime', 'Ahead of time', 'At run time'], ['Java (HotSpot)', 'javac → bytecode', 'interpret + C1/C2 JIT'], ['C# (.NET)', 'csc → IL', 'JIT (tiered)'], ['CPython', 'source → .pyc', 'interpret (JIT experimental)'], ['JavaScript (V8)', '—', 'interpret + JIT'], ['Go / Rust / C', 'native binary', '—']],
      c: ['tip', '“Both: compiled to bytecode, then interpreted and JIT-compiled” is the precise answer.'], on: ['src', 'cls', 'jvm'], note: 'Java = javac (AOT to bytecode) + JVM (interpret + JIT to native)', m: ['1', '1', '1'], hub: [['py', 'bytecode']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: compile to bytecode, interpret, then compile what is hot',
      p: ['**AOT compilers** emit native code for one platform; **interpreters** execute portable code slowly; Java combines both. `javac` emits verified, typed **bytecode** for a **stack machine** into class files (magic `CAFEBABE`, major version = Java + 44). HotSpot **interprets and profiles**, compiles hot code with **C1**, then **C2**, and **deoptimises** when a speculation fails.',
        'Warm-up is the price of the JIT; CDS, Leyden AOT caches and GraalVM native images trade some flexibility for faster starts. Run the Build it panel to watch a tiny stack machine evaluate `(a + b) * 4` the way the JVM’s interpreter does, and the second tab to read a real class-file header.'],
      table: [['Idea', 'Rule'], ['javac', 'source → bytecode (.class), checks types'], ['Bytecode', '~200 stack-machine opcodes, typed, portable'], ['Major version', 'Java N → N + 44 (21 → 65, 25 → 69)'], ['Interpreter', 'tier 0, profiles as it runs'], ['C1 / C2', 'quick code / optimised from the profile'], ['Deopt', 'guard fails → back to the interpreter'], ['Startup', 'CDS, AOT cache (24+), native image']],
      c: ['key', 'Java is compiled twice: once for portability (javac), once for speed (the JIT).'], on: ['src', 'javac', 'cls', 'jvm'], note: 'source → javac → bytecode → interpreter (profile) → C1 → C2 → native', m: ['1', '1', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;
import java.util.List;

public class Main {
    // A tiny stack machine: the same idea as the JVM interpreter and its operand stack.
    enum Op { LOAD, STORE, PUSH, ADD, MUL, RETURN }

    record Ins(Op op, int arg) {
        @Override public String toString() {
            return op == Op.ADD || op == Op.MUL || op == Op.RETURN ? op.name().toLowerCase()
                                                                    : op.name().toLowerCase() + " " + arg;
        }
    }

    static int run(List<Ins> code, int[] locals) {
        Deque<Integer> stack = new ArrayDeque<>();   // top of stack printed first
        for (Ins in : code) {                         // fetch
            switch (in.op()) {                        // decode + dispatch
                case LOAD   -> stack.push(locals[in.arg()]);
                case STORE  -> locals[in.arg()] = stack.pop();
                case PUSH   -> stack.push(in.arg());
                case ADD    -> stack.push(stack.pop() + stack.pop());
                case MUL    -> stack.push(stack.pop() * stack.pop());
                case RETURN -> { return stack.pop(); }
            }
            System.out.printf("%-8s stack=%-8s locals=%s%n", in, stack, Arrays.toString(locals));
        }
        throw new IllegalStateException("no return");
    }

    public static void main(String[] args) {
        // int c = (a + b) * 4; return c;   with a = 2, b = 3
        // javac emits: iload_0 iload_1 iadd iconst_4 imul istore_2 iload_2 ireturn
        List<Ins> code = List.of(
            new Ins(Op.LOAD, 0), new Ins(Op.LOAD, 1), new Ins(Op.ADD, 0),
            new Ins(Op.PUSH, 4), new Ins(Op.MUL, 0), new Ins(Op.STORE, 2),
            new Ins(Op.LOAD, 2), new Ins(Op.RETURN, 0));
        int result = run(code, new int[] {2, 3, 0});
        System.out.println("returned " + result);
    }
}`, out: `load 0   stack=[2]      locals=[2, 3, 0]
load 1   stack=[3, 2]   locals=[2, 3, 0]
add      stack=[5]      locals=[2, 3, 0]
push 4   stack=[4, 5]   locals=[2, 3, 0]
mul      stack=[20]     locals=[2, 3, 0]
store 2  stack=[]       locals=[2, 3, 20]
load 2   stack=[20]     locals=[2, 3, 20]
returned 20` },
  codes: [
    { title: 'JAVA', name: 'ClassFile.java', note: 'Reads its own .class file from the class path and decodes the first 8 bytes: the magic number and the class-file version.', src: `import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;

public class ClassFile {
    public static void main(String[] args) throws IOException {
        try (InputStream raw = ClassFile.class.getResourceAsStream("ClassFile.class");
             DataInputStream in = new DataInputStream(raw)) {
            int magic = in.readInt();
            int minor = in.readUnsignedShort();
            int major = in.readUnsignedShort();
            System.out.printf("magic:   %X%n", magic);
            System.out.println("version: " + major + "." + minor + " -> Java " + (major - 44));
        }
        System.out.println("running on Java " + (Runtime.version().feature() >= 21 ? "21 or later" : "older"));
    }
}`, out: `magic:   CAFEBABE
version: 65.0 -> Java 21
running on Java 21 or later` },
  ],
  quiz: [
    ['What does `javac` produce?', ['Native x86-64 code', 'Bytecode in .class files', 'Java source for another JVM'], 1, 'javac compiles to JVM bytecode; the JVM turns hot bytecode into native code at run time.'],
    ['Which class-file major version corresponds to Java 21?', ['61', '65', '69'], 1, 'Major version = Java version + 44.'],
    ['What happens when a JIT speculation turns out wrong?', ['The program crashes', 'The JVM deoptimises and falls back to the interpreter', 'The result is silently wrong'], 1, 'Compiled code is guarded; a failed guard deoptimises and recompiles later.'],
  ],
  cheat: ['Java = javac (source → bytecode) + JVM (interpret → C1 → C2 native).', 'Class file: CAFEBABE · minor · major (Java N = N + 44) · constant pool · fields · methods.', 'javap -c: iload/istore, iadd, invokevirtual, ireturn; prefixes i l f d a.', 'Stack machine: compact, portable, verifiable; JIT allocates registers.', 'Tiered: 0 interpreter, 1–3 C1, 4 C2; -XX:+PrintCompilation.', 'JIT tricks: inlining, devirtualisation, escape analysis; deoptimise on failed guards.', 'Benchmark with JMH (warm-up, Blackhole), never a single nanoTime.', 'Faster start: CDS, AOT cache (Java 24/25), GraalVM native image.'],
}),
'number-systems': lesson({
  min: 25,
  learn: ['Convert between decimal, binary, octal and hex by hand and with `Integer.toString(n, radix)`', 'Explain two’s complement: why `-1` is all ones and why `Integer.MAX_VALUE + 1` is `MIN_VALUE`', 'Know the size and range of every Java integer type', 'Use the bitwise operators `& | ^ ~ << >> >>>` and classic bit tricks', 'Spot and prevent overflow with `Math.addExact` and wider types', 'Explain endianness and why Java’s `ByteBuffer` defaults to big-endian'],
  met: ['Bits', 'Bytes', 'Hex digits'],
  boxes: [['dec', 'Decimal', 'chart', 'base 10'], ['bin', 'Binary', 'chip', 'base 2: bits'], ['hex', 'Hex', 'code', 'base 16: 4 bits a digit'], ['twos', 'Two’s complement', 'scale', 'signed integers']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BITS OF AN int', c: ['  42 = 0000 0000 … 0010 1010', ' -42 = 1111 1111 … 1101 0110'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does `Integer.MAX_VALUE + 1` print a negative number?',
      p: ['Add one to the largest `int` and Java prints `-2147483648`. No exception, no warning. Shift `1 << 32` and you get `1`, not four billion. `(byte) 200` is `-56`. These are not bugs in Java: they follow directly from how integers are stored, as a fixed number of **bits** in **two’s complement**.',
        'Every value in a computer is a pattern of bits. Interviewers love this area (overflow, bit manipulation, “count the set bits”, “is it a power of two?”), and production bugs hide in it: a 32-bit timestamp, a hash that goes negative, a byte read from a network packet that should have been unsigned. This lesson makes the bit patterns visible.'],
      c: ['key', 'Java integers are fixed-width bit patterns; arithmetic wraps around silently when it runs out of bits.'], on: ['bin', 'twos'], note: 'Integer.MAX_VALUE + 1 == Integer.MIN_VALUE   // 0x7FFFFFFF + 1 = 0x80000000', m: ['32', '4', '8'] },
    { tag: 'THEORY', n: 'Positional', h: 'Theory: positional number systems',
      p: ['In base 10 the digits of `472` mean 4×10² + 7×10¹ + 2×10⁰. Every base works the same way with its own radix. In **base 2** the only digits are 0 and 1 and the places are powers of two: `101010₂` = 32 + 8 + 2 = **42**. Each binary digit is a **bit**; 8 bits make a **byte**, which holds 2⁸ = 256 different patterns.',
        'To convert decimal to binary, divide by 2 repeatedly and read the remainders bottom-up: 42 → 21 r0 → 10 r1 → 5 r0 → 2 r1 → 1 r0 → 0 r1, so `101010`. In Java, `Integer.toBinaryString(42)` gives `"101010"`, `Integer.toString(42, 2)` does any radix from 2 to 36, and `Integer.parseInt("101010", 2)` goes back. Since Java 7 you can write binary literals directly: `0b101010`.'],
      c: ['tip', 'n bits hold 2ⁿ patterns: 8 bits = 256, 16 = 65,536, 32 ≈ 4.3 billion, 64 ≈ 1.8 × 10¹⁹.'], on: ['dec', 'bin'], v: 'Java 7: 0b literals', o: { mem: { c: ['42 = 32 + 8 + 2', '= 1·2⁵ + 0·2⁴ + 1·2³ + 0·2² + 1·2¹ + 0·2⁰', '= 0b101010'], hl: [2] } }, note: 'Integer.toBinaryString(42) → "101010"   ·   Integer.parseInt("101010", 2) → 42', f: [['dec', 'bin', 'good', '÷2']], m: ['6', '1', '2'] },
    { tag: 'CONCEPT', n: 'Hex & octal', h: 'Hex: four bits per digit, so humans can read bytes',
      p: ['Binary is unreadable at length, so programmers use **hexadecimal** (base 16, digits 0–9 and A–F). One hex digit is exactly four bits (a **nibble**), so a byte is always two hex digits: `0x2A` = `0010 1010` = 42, `0xFF` = 255. A 32-bit `int` is eight hex digits: `0x7FFFFFFF` is `Integer.MAX_VALUE`. Memory addresses, colours (`#FF8800`), hashes and UUIDs are all printed in hex.',
        '**Octal** (base 8, three bits per digit) survives mainly in Unix file permissions: `chmod 755`. In Java a literal with a leading zero is octal, which is a trap: `int x = 010;` is **8**, and `09` does not compile. Since Java 7 underscores make long literals readable: `1_000_000`, `0xFF_FF`, `0b1010_1010`.'],
      table: [['Decimal', 'Binary', 'Hex', 'Octal'], ['0', '0000', '0x0', '0'], ['9', '1001', '0x9', '011'], ['10', '1010', '0xA', '012'], ['15', '1111', '0xF', '017'], ['16', '1 0000', '0x10', '020'], ['255', '1111 1111', '0xFF', '0377']],
      c: ['warn', 'A leading zero makes a Java literal octal: `010 == 8`. Never pad integer literals with zeros.'], on: ['bin', 'hex'], o: { mem: { c: ['0x2A = 0010 1010 = 42', '0xFF = 1111 1111 = 255', '010 (octal) = 8, not 10'], hl: [2] } }, note: 'Integer.toHexString(255) → "ff"   ·   0x7FFF_FFFF == Integer.MAX_VALUE', f: [['bin', 'hex', 'good', '4 bits → 1 digit']], m: ['8', '1', '2'] },
    { tag: 'THEORY', n: 'Two’s complement', h: 'Theory: two’s complement stores negative numbers',
      p: ['A signed integer needs negative values. Java (like every modern CPU) uses **two’s complement**: the top bit has a **negative** weight. For a byte the places are −128, 64, 32, 16, 8, 4, 2, 1. So `1000 0000` = −128 and `1111 1111` = −128 + 127 = **−1**. Zero has one representation, and the same adder circuit handles signed and unsigned numbers.',
        'To negate: **invert every bit and add one**. 42 = `0010 1010` → invert `1101 0101` → add 1 → `1101 0110` = −42. Hence the Java identity `-x == ~x + 1`. The range is lopsided: a byte holds −128…127, an int −2³¹…2³¹−1. That is why `Math.abs(Integer.MIN_VALUE)` returns `Integer.MIN_VALUE` itself: +2³¹ does not fit.'],
      c: ['key', 'Negate = invert all bits + 1. The top bit carries weight −2ⁿ⁻¹, so all ones means −1.'], on: ['twos'], o: { mem: { c: ['  42 = 0010 1010', '  ~42 = 1101 0101 (= -43)', ' -42 = 1101 0110 (~42 + 1)'], hl: [2] } }, note: '-x == ~x + 1   ·   Math.abs(Integer.MIN_VALUE) == Integer.MIN_VALUE', m: ['8', '1', '2'] },
    { tag: 'CONCEPT', n: 'Java types', h: 'Java’s integer types: fixed sizes on every platform',
      p: ['Unlike C, where `int` may be 16, 32 or 64 bits, Java fixes every size in the language specification: `byte` 8 bits, `short` 16, `int` 32, `long` 64, all signed two’s complement. `char` is 16 bits **unsigned** (0…65,535), because it holds a UTF-16 code unit. Integer literals are `int` unless suffixed with `L`: `3_000_000_000L`.',
        'Arithmetic on `byte`, `short` and `char` is done in `int` (**binary numeric promotion**), so `byte b = 10; b = b + 1;` does not compile without a cast, while `b += 1` does (compound assignment casts implicitly). Java has no unsigned types except `char`, but since Java 8 `Integer.toUnsignedString`, `Integer.divideUnsigned`, `Byte.toUnsignedInt` and friends treat the same bits as unsigned.'],
      table: [['Type', 'Bits', 'Range', 'Wrapper constant'], ['`byte`', '8', '−128 … 127', '`Byte.MAX_VALUE`'], ['`short`', '16', '−32,768 … 32,767', '`Short.MAX_VALUE`'], ['`char`', '16 (unsigned)', '0 … 65,535', '`Character.MAX_VALUE`'], ['`int`', '32', '−2,147,483,648 … 2,147,483,647', '`Integer.MAX_VALUE`'], ['`long`', '64', '≈ ±9.22 × 10¹⁸', '`Long.MAX_VALUE`']],
      c: ['tip', 'byte, short and char arithmetic happens in int. Use `Byte.toUnsignedInt(b)` to read a byte as 0…255.'], on: ['twos', 'bin'], v: 'Java 8: unsigned helpers', note: 'byte b = (byte) 200;   // -56      Byte.toUnsignedInt(b) → 200', m: ['64', '8', '16'] },
    { tag: 'PROBLEM', n: 'Overflow', h: 'Problem: overflow wraps silently',
      p: ['Integer arithmetic in Java is modulo 2³² (or 2⁶⁴ for `long`): results that do not fit **wrap around** with no error. `Integer.MAX_VALUE + 1` is `MIN_VALUE`. The famous binary-search bug (in the JDK until 2006) computed `mid = (low + high) / 2`, which overflows when `low + high` exceeds 2³¹−1 and gives a negative index. The fix is `low + (high - low) / 2` or `(low + high) >>> 1`.',
        'Other classics: `int millis = days * 24 * 60 * 60 * 1000` overflows at 25 days; `long x = a * b` with two `int`s multiplies in `int` before widening. Defences: use `long` (and long literals: `1000L`), use `Math.addExact`, `multiplyExact` and `toIntExact` (Java 8), which throw `ArithmeticException` on overflow, or `BigInteger` for unbounded values.'],
      c: ['warn', '`long r = a * b;` with int operands overflows before the widening. Make one operand long first: `(long) a * b`.'], bad: ['twos'], o: { mem: { c: ['0x7FFFFFFF + 1', '= 0x80000000', '= -2147483648 (no exception)'], hl: [2] } }, note: 'int mid = (low + high) >>> 1;   ·   Math.multiplyExact(days, 86_400_000) // throws on overflow', m: ['32', '4', '8'] },
    { tag: 'CONCEPT', n: 'Bitwise ops', h: 'The bitwise operators: & | ^ ~',
      p: ['`&` (AND) keeps bits set in both operands, `|` (OR) bits set in either, `^` (XOR) bits set in exactly one, `~` (NOT) inverts every bit. On `boolean`s, `&` and `|` work too but do **not** short-circuit, unlike `&&` and `||`. Bitwise operators are how you pack several flags into one `int`: `int READ = 1, WRITE = 2, EXEC = 4; int perms = READ | WRITE;`.',
        'The masks follow: test a flag with `(perms & WRITE) != 0`, set it with `perms |= EXEC`, clear it with `perms &= ~WRITE`, toggle with `perms ^= READ`. The JDK does this everywhere: `Modifier.isStatic(m.getModifiers())`, `Pattern.CASE_INSENSITIVE | Pattern.MULTILINE`, the `Spliterator` characteristics. For enum-shaped flags in your own code, `EnumSet` is the readable alternative backed by exactly such a bit mask.'],
      table: [['Operation', 'Idiom'], ['test bit k', '`(x & (1 << k)) != 0`'], ['set bit k', '`x |= 1 << k`'], ['clear bit k', '`x &= ~(1 << k)`'], ['toggle bit k', '`x ^= 1 << k`'], ['lowest set bit', '`x & -x`  (`Integer.lowestOneBit`)'], ['clear lowest set bit', '`x & (x - 1)`']],
      c: ['tip', 'EnumSet is a bit mask with a type-safe API: prefer it to raw int flags in new code.'], on: ['bin'], o: { mem: { c: ['perms = READ | WRITE = 011', 'perms & WRITE = 010 → set', 'perms &= ~WRITE → 001'], hl: [1] } }, note: 'int perms = READ | WRITE;   if ((perms & WRITE) != 0) …   perms &= ~WRITE;', m: ['3', '1', '1'] },
    { tag: 'CONCEPT', n: 'Shifts', h: 'Shifts: `<<`, `>>` and the unsigned `>>>`',
      p: ['`x << k` moves bits left, filling with zeros: multiplication by 2ᵏ (while it fits). `x >> k` is the **arithmetic** right shift: it copies the sign bit in, so `-16 >> 2` is `-4` (division by 2ᵏ rounding toward negative infinity). `x >>> k` is the **logical** right shift: it fills with zeros, so `-16 >>> 28` is `15`. Java needs `>>>` because it has no unsigned `int`.',
        'Trap: the shift distance is taken **mod 32** for `int` (mod 64 for `long`). `1 << 32` is `1`, not 0, and `1 << 31` is `Integer.MIN_VALUE`. For a 64-bit mask write `1L << 40`. Also note `-7 / 2` is `-3` (division truncates toward zero) but `-7 >> 1` is `-4`, so shifting is not a drop-in replacement for dividing negative numbers.'],
      c: ['warn', 'Shift distances are masked: `1 << 32 == 1`. Use `1L << k` whenever k can reach 31 or more.'], on: ['bin', 'twos'], o: { mem: { c: ['-16      = 1111 … 1111 0000', '-16 >> 2  = 1111 … 1111 1100 (-4)', '-16 >>> 28 = 0000 … 0000 1111 (15)'], hl: [2] } }, note: '1 << 32 == 1   ·   -16 >> 2 == -4   ·   -16 >>> 28 == 15', m: ['32', '4', '8'] },
    { tag: 'CASE', n: 'Bit tricks', h: 'Case: the bit tricks interviewers ask for',
      p: ['**Power of two**: a positive `n` has exactly one set bit, so `n > 0 && (n & (n - 1)) == 0`. **Count set bits**: loop `n &= n - 1` until zero (Kernighan’s trick: one iteration per set bit) or call `Integer.bitCount(n)`, which the JIT turns into a single `popcnt` instruction. **Odd or even**: `(n & 1) == 1` works for negatives too, unlike `n % 2 == 1`.',
        '**Single number** (every element appears twice except one): XOR everything, because `a ^ a == 0` and `a ^ 0 == a`. **Swap without a temp**: `a ^= b; b ^= a; a ^= b;` (cute, but write the temp version in real code). **Round up to a power of two**: `HashMap` does it for its table size with `Integer.highestOneBit` / `numberOfLeadingZeros`, and picks a bucket with `hash & (n - 1)` instead of the slower `%`.'],
      table: [['Task', 'Expression', 'JDK method'], ['Power of two?', '`n > 0 && (n & (n - 1)) == 0`', '`Integer.bitCount(n) == 1`'], ['Set bits', '`n &= n - 1` loop', '`Integer.bitCount`'], ['Highest bit', 'smear right, then `x - (x >>> 1)`', '`Integer.highestOneBit`'], ['Leading zeros', '—', '`Integer.numberOfLeadingZeros`'], ['Bucket index', '`hash & (n - 1)`, n a power of two', 'used by `HashMap`']],
      c: ['tip', '`n % 2 == 1` is false for negative odd numbers (−3 % 2 is −1). Use `(n & 1) == 1` or `n % 2 != 0`.'], on: ['bin'], o: { mem: { c: ['n = 0110 1000', 'n - 1 = 0110 0111', 'n & (n-1) = 0110 0000 (lowest bit cleared)'], hl: [2] } }, note: 'Integer.bitCount(0b1011) == 3   ·   (64 & 63) == 0 → power of two', m: ['8', '1', '2'] },
    { tag: 'CONCEPT', n: 'Endianness', h: 'Endianness: which byte comes first',
      p: ['An `int` occupies four bytes; **endianness** is the order they are stored or sent in. **Big-endian** puts the most significant byte first: `0x12345678` → `12 34 56 78`. **Little-endian** puts the least significant first: `78 56 34 12`. x86-64 and (in practice) ARM64 CPUs are little-endian; network protocols (TCP/IP headers) are big-endian, called **network byte order**.',
        'Java hides the CPU’s order: `DataOutputStream`, class files and serialization are always big-endian, and `ByteBuffer` defaults to `ByteOrder.BIG_ENDIAN` whatever the hardware. When you read a little-endian format (BMP and WAV headers, many binary protocols, Protocol Buffers fixed fields), call `buf.order(ByteOrder.LITTLE_ENDIAN)` or `Integer.reverseBytes`. `ByteOrder.nativeOrder()` tells you the CPU’s order.'],
      c: ['key', 'Java’s own formats and ByteBuffer default to big-endian; set the order explicitly when parsing little-endian data.'], on: ['hex'], o: { mem: { c: ['0x12345678', 'big-endian:    12 34 56 78', 'little-endian: 78 56 34 12'], hl: [1, 2] } }, note: 'ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN).putInt(0x12345678)  →  78 56 34 12', m: ['32', '4', '8'] },
    { tag: 'PROBLEM', n: 'Signed bytes', h: 'Problem: bytes are signed in Java',
      p: ['Read a byte from a file or socket and you get a `byte`: −128…127. A byte of `0xC8` (200) arrives as `-56`. Mix it into arithmetic and sign extension spreads ones through the high bits: `int x = b;` gives `0xFFFFFFC8`. This breaks checksums, image decoding and hex dumps. `InputStream.read()` avoids the problem by returning an `int` 0…255, with −1 meaning end of stream.',
        'The fix is to mask: `b & 0xFF` (or `Byte.toUnsignedInt(b)`) promotes to `int` and clears the 24 copied sign bits, leaving 0…255. Building a 32-bit value from four bytes therefore reads `((b0 & 0xFF) << 24) | ((b1 & 0xFF) << 16) | ((b2 & 0xFF) << 8) | (b3 & 0xFF)`. Hex formatting has its own helper since Java 17: `HexFormat.of().formatHex(bytes)`.'],
      c: ['warn', 'Always mask bytes with `& 0xFF` before combining or comparing them as unsigned values.'], bad: ['twos'], v: 'Java 17: HexFormat', o: { mem: { c: ['byte b = (byte) 0xC8 → -56', 'int x = b → 0xFFFFFFC8 (sign-extended)', 'b & 0xFF → 0x000000C8 = 200'], hl: [2] } }, note: 'int unsigned = b & 0xFF;   ·   HexFormat.of().formatHex(new byte[]{(byte) 0xCA, (byte) 0xFE}) → "cafe"', m: ['8', '1', '2'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “Why does `Math.abs` sometimes return a negative number?”',
      p: ['Answer from the bits. `int` is 32-bit two’s complement with range −2³¹ … 2³¹−1. The absolute value of `Integer.MIN_VALUE` is 2³¹, which does not fit; negating it (invert + add one) wraps back to `MIN_VALUE`. So `Math.abs(Integer.MIN_VALUE) < 0`. Java 15 added `Math.absExact`, which throws instead.',
        'Then give the real-world consequence: `Math.abs(key.hashCode()) % buckets` can produce a **negative index** for the one key whose hash is `MIN_VALUE` (for example the string `"polygenelubricants"`) and crash with `ArrayIndexOutOfBoundsException`. Correct alternatives: `Math.floorMod(hash, buckets)` (always non-negative for positive divisors), or `(hash & 0x7FFFFFFF) % buckets`, or a power-of-two table with `hash & (n - 1)` as `HashMap` does.'],
      c: ['tip', 'Use `Math.floorMod(h, n)` to map any hash to 0…n−1; `Math.abs(h) % n` has a negative corner case.'], bad: ['twos'], v: 'Java 15: absExact', note: 'Math.abs(Integer.MIN_VALUE) == Integer.MIN_VALUE   ·   Math.floorMod(-7, 3) == 2', m: ['32', '4', '8'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: fixed-width bits, two’s complement, masks and shifts',
      p: ['Numbers are bit patterns: binary is base 2, hex packs 4 bits per digit, and a leading `0` in a Java literal means octal. Java integers are fixed-size **two’s complement** (negate = invert + 1), so arithmetic wraps silently; use `long`, `Math.*Exact` or `BigInteger` when values can grow. Bytes are signed: mask with `& 0xFF`.',
        'Bitwise operators pack flags and power the classic tricks: `n & (n - 1)`, XOR cancellation, `hash & (n - 1)`. Shifts mask their distance (`1 << 32 == 1`) and `>>>` is the unsigned shift. Byte order is big-endian in Java’s formats and the network, little-endian on most CPUs. Run the Build it panel to print the bit patterns of this lesson’s examples.'],
      table: [['Idea', 'Rule'], ['Radix', '`Integer.toString(n, r)`, `parseInt(s, r)`, `0b`, `0x`, octal `0`'], ['Two’s complement', '`-x == ~x + 1`; MIN_VALUE has no positive twin'], ['Sizes', 'byte 8, short 16, char 16 unsigned, int 32, long 64'], ['Overflow', 'wraps; `Math.addExact` / `multiplyExact` throw'], ['Shifts', '`<<`, `>>` keeps sign, `>>>` zero-fills; distance mod 32/64'], ['Tricks', '`n & (n-1)`, `x & -x`, XOR pairs, `hash & (n-1)`'], ['Bytes', 'signed: `b & 0xFF`; ByteBuffer big-endian by default']],
      c: ['key', 'When an integer result looks impossible, write out the bits: it is almost always overflow, sign extension or a shift.'], on: ['dec', 'bin', 'hex', 'twos'], note: 'bits are bits: the type decides how they are read', m: ['64', '8', '16'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.HexFormat;

public class Main {
    static String bits(int x) {           // 32 bits, grouped by bytes
        String s = String.format("%32s", Integer.toBinaryString(x)).replace(' ', '0');
        return s.substring(0, 8) + " " + s.substring(8, 16) + " " + s.substring(16, 24) + " " + s.substring(24);
    }

    public static void main(String[] args) {
        System.out.println("42  = " + bits(42) + "  hex " + Integer.toHexString(42));
        System.out.println("~42 = " + bits(~42) + "  = " + ~42);
        System.out.println("-42 = " + bits(-42) + "  = ~42 + 1");
        System.out.println("parse: " + Integer.parseInt("101010", 2) + " " + 0x2A + " " + 052 + " " + 0b10_1010);

        int max = Integer.MAX_VALUE;
        System.out.println("MAX + 1 = " + (max + 1));
        System.out.println("abs(MIN) = " + Math.abs(Integer.MIN_VALUE) + ", floorMod(-7, 3) = " + Math.floorMod(-7, 3));
        try {
            Math.addExact(max, 1);
        } catch (ArithmeticException e) {
            System.out.println("addExact: " + e.getMessage());
        }

        System.out.println("1 << 31 = " + (1 << 31) + ", 1 << 32 = " + (1 << 32) + ", 1L << 32 = " + (1L << 32));
        System.out.println("-16 >> 2 = " + (-16 >> 2) + ", -16 >>> 28 = " + (-16 >>> 28));

        int n = 104;                       // 0110 1000
        System.out.println("bitCount(104) = " + Integer.bitCount(n) + ", lowest bit = " + (n & -n)
                + ", n & (n-1) = " + (n & (n - 1)) + ", power of two? " + (n > 0 && (n & (n - 1)) == 0));

        byte b = (byte) 200;
        System.out.println("(byte) 200 = " + b + ", unsigned = " + (b & 0xFF));

        byte[] big = ByteBuffer.allocate(4).putInt(0x12345678).array();
        byte[] little = ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN).putInt(0x12345678).array();
        HexFormat hex = HexFormat.ofDelimiter(" ");
        System.out.println("big-endian:    " + hex.formatHex(big));
        System.out.println("little-endian: " + hex.formatHex(little));
    }
}`, out: `42  = 00000000 00000000 00000000 00101010  hex 2a
~42 = 11111111 11111111 11111111 11010101  = -43
-42 = 11111111 11111111 11111111 11010110  = ~42 + 1
parse: 42 42 42 42
MAX + 1 = -2147483648
abs(MIN) = -2147483648, floorMod(-7, 3) = 2
addExact: integer overflow
1 << 31 = -2147483648, 1 << 32 = 1, 1L << 32 = 4294967296
-16 >> 2 = -4, -16 >>> 28 = 15
bitCount(104) = 3, lowest bit = 8, n & (n-1) = 96, power of two? false
(byte) 200 = -56, unsigned = 200
big-endian:    12 34 56 78
little-endian: 78 56 34 12` },
  quiz: [
    ['What is `0x1F` in decimal?', ['15', '31', '17'], 1, '1 × 16 + 15 = 31.'],
    ['What is `Integer.MAX_VALUE + 1`?', ['An ArithmeticException', 'Integer.MIN_VALUE', '2147483648'], 1, 'int arithmetic wraps silently in two’s complement.'],
    ['How do you read a `byte b` as an unsigned value 0…255?', ['(int) b', 'b & 0xFF', 'Math.abs(b)'], 1, 'Masking clears the sign-extended high bits.'],
  ],
  cheat: ['n bits → 2ⁿ patterns; hex digit = 4 bits; byte = 2 hex digits.', 'Literals: 0b1010, 0x2A, 052 (octal!), 1_000_000, 10L.', 'Two’s complement: -x == ~x + 1; range −2ⁿ⁻¹ … 2ⁿ⁻¹−1.', 'byte 8 · short 16 · char 16 unsigned · int 32 · long 64 (fixed everywhere).', 'Overflow wraps: Math.addExact / multiplyExact / toIntExact throw; (long) a * b.', '& | ^ ~ ; set x |= m, clear x &= ~m, test (x & m) != 0.', '<< , >> (sign), >>> (zero fill); distance mod 32: 1 << 32 == 1.', 'n & (n-1) clears lowest bit; Integer.bitCount; Math.floorMod for hash buckets; b & 0xFF.'],
}),
'floating-point': lesson({
  min: 25,
  learn: ['Describe the IEEE 754 layout of `float` and `double`: sign, exponent, fraction', 'Explain why `0.1 + 0.2 != 0.3` and which decimals are exact in binary', 'Handle the special values: ±Infinity, NaN, −0.0 and the `Double.MIN_VALUE` trap', 'Compare floating-point numbers safely (tolerance, `Double.compare`, ulp)', 'Represent money correctly with `BigDecimal` or integer cents, with the right `RoundingMode`', 'Predict casts and rounding: `(int) 3.99`, `Math.round(-2.5)`, `(int) NaN`'],
  met: ['Bits', 'Significant digits', 'Error'],
  boxes: [['sign', 'Sign', 'flag', '1 bit'], ['exp', 'Exponent', 'chart', '11 bits (double)'], ['frac', 'Fraction', 'grid', '52 bits (double)'], ['bd', 'BigDecimal', 'dollar', 'exact decimals']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT IS STORED', c: ['0.1 → 0.1000000000000000055511151231257827…', '0.1 + 0.2 → 0.30000000000000004'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does `0.1 + 0.2` print `0.30000000000000004`?',
      p: ['Type `System.out.println(0.1 + 0.2);` and Java prints `0.30000000000000004`. `0.1 + 0.2 == 0.3` is `false`. Python, JavaScript, C# and C give the same answer, because they all use the same hardware format: **IEEE 754 binary floating point**. Nothing is broken; the number `0.1` simply cannot be stored exactly in binary, just as ⅓ cannot be written exactly in decimal.',
        'This matters far beyond trivia. Money computed in `double` drifts by cents; a loop `for (double x = 0; x != 1.0; x += 0.1)` never ends; sorting with `NaN` breaks comparisons; and an interviewer will ask why you should not use `double` for currency. This lesson shows what is actually stored and how to choose between `double`, `BigDecimal` and `long`.'],
      c: ['key', 'double stores the nearest binary fraction, not your decimal. Most decimals with a fractional part are approximations.'], on: ['sign', 'exp', 'frac'], note: 'System.out.println(0.1 + 0.2);   // 0.30000000000000004', m: ['64', '15–17', '4e-17'] },
    { tag: 'THEORY', n: 'Scientific notation', h: 'Theory: binary scientific notation',
      p: ['A floating-point number is scientific notation in base 2: **±1.fraction × 2^exponent**. A `double` (64 bits) spends **1 bit** on the sign, **11 bits** on the exponent (stored with a bias of 1023) and **52 bits** on the fraction; the leading `1.` is implicit, giving 53 significant bits, about **15–17 decimal digits**. A `float` (32 bits) has 1 + 8 + 23 bits, about **6–9 digits**.',
        'The exponent lets the same 64 bits describe 10⁻³⁰⁸ and 10³⁰⁸, but the precision is **relative**: the gap between neighbouring doubles (one **ulp**, unit in the last place) grows with the magnitude. Near 1.0 the gap is 2.2 × 10⁻¹⁶; near 10¹⁶ it is 2.0. Above 2⁵³ (about 9 × 10¹⁵) doubles cannot even represent every integer.'],
      table: [['Type', 'Bits (sign / exponent / fraction)', 'Digits', 'Max', 'Smallest positive'], ['`float`', '1 / 8 / 23', '6–9', '≈ 3.4 × 10³⁸', '≈ 1.4 × 10⁻⁴⁵'], ['`double`', '1 / 11 / 52', '15–17', '≈ 1.8 × 10³⁰⁸', '≈ 4.9 × 10⁻³²⁴']],
      c: ['key', 'Floating point has constant relative precision, not constant absolute precision: big numbers have big gaps.'], on: ['sign', 'exp', 'frac'], o: { mem: { c: ['value = (−1)^sign × 1.fraction × 2^(exponent − 1023)', '53 significant bits ≈ 15–17 digits', 'ulp(1.0) = 2.2e-16 · ulp(1e16) = 2.0'], hl: [0] } }, note: 'Math.ulp(1.0) == 2.220446049250313E-16   ·   (double) (1L << 53) + 1 == (double) (1L << 53)', m: ['64', '15–17', '2e-16'] },
    { tag: 'CONCEPT', n: 'Why 0.1', h: 'Why 0.1 cannot be exact, but 0.5 and 0.25 can',
      p: ['A binary fraction can only represent numbers of the form **k / 2ⁿ**. 0.5 = 1/2, 0.25 = 1/4 and 0.375 = 3/8 are exact. But 0.1 = 1/10, and 10 has a factor of 5, so in binary it repeats forever: `0.0001100110011…₂`. The double stores the nearest 53-bit value, which is `0.1000000000000000055511151231257827…`, and the same goes for 0.2 and 0.3.',
        'When you add the stored 0.1 and the stored 0.2, the exact sum of those two binary values rounds to a double that is **one ulp above** the double nearest 0.3. `Double.toString` prints the shortest decimal that identifies a double uniquely, so the error that was hidden in `0.1` (which prints as `0.1`) becomes visible in the sum. `new BigDecimal(0.1)` reveals the exact stored value.'],
      c: ['tip', '`new BigDecimal(0.1)` prints the exact binary value stored in a double: the quickest way to see the error.'], on: ['frac'], bad: ['exp'], o: { mem: { c: ['0.5 = 1/2 → exact', '0.1 = 1/10 → 0.000110011001100…₂ (repeats)', 'stored: 0.1000000000000000055511…'], hl: [1] } }, note: 'new BigDecimal(0.1)  →  0.1000000000000000055511151231257827021181583404541015625', m: ['64', '17', '5.6e-18'] },
    { tag: 'PROBLEM', n: 'Equality', h: 'Problem: never compare doubles with `==`',
      p: ['Because results carry rounding error, `==` on computed doubles is fragile: `0.1 + 0.2 == 0.3` is false, `0.1 * 3 == 0.3` is false, and a loop `for (double x = 0; x != 1.0; x += 0.1)` steps over 1.0 and runs forever. Errors also **accumulate**: adding 0.1 ten times gives `0.9999999999999999`.',
        'Compare with a **tolerance** instead: `Math.abs(a - b) <= 1e-9` for values near 1, or a relative tolerance `Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b))` for values of any size. Loop over integers and compute the double (`x = i / 10.0`). JUnit’s `assertEquals(expected, actual, delta)` exists for exactly this reason.'],
      c: ['warn', 'Use an integer loop counter and a tolerance for comparisons. Floating-point `==` is almost always a bug.'], bad: ['frac'], o: { mem: { c: ['0.1 + 0.2 == 0.3 → false', 'sum of ten 0.1 → 0.9999999999999999', '|a − b| ≤ 1e-9 → true'], hl: [2] } }, note: 'boolean close = Math.abs(a - b) <= 1e-9 * Math.max(1.0, Math.max(Math.abs(a), Math.abs(b)));', m: ['64', '16', '1e-16'] },
    { tag: 'CONCEPT', n: 'Special values', h: 'Infinity, NaN and negative zero',
      p: ['IEEE 754 reserves exponent patterns for special values. Overflow or dividing a non-zero number by zero gives **±Infinity**: `1.0 / 0` is `Infinity`, while integer `1 / 0` throws `ArithmeticException`. Undefined results give **NaN** (“not a number”): `0.0 / 0`, `Math.sqrt(-1)`, `Infinity - Infinity`. NaN spreads through every calculation it touches.',
        'NaN is **not equal to anything, including itself**: `Double.NaN == Double.NaN` is false, so test with `Double.isNaN(x)`. There is also **−0.0**: `-0.0 == 0.0` is true, but `1 / -0.0` is `-Infinity`. `Double.compare` and `Double.equals` use a total order instead: NaN equals NaN and is greater than everything, and `-0.0` is less than `0.0`. That is why `List.sort` and `HashSet` work with NaN keys.'],
      table: [['Expression', 'Result'], ['`1.0 / 0`', '`Infinity`'], ['`1 / 0` (ints)', '`ArithmeticException`'], ['`0.0 / 0`, `Math.sqrt(-1)`', '`NaN`'], ['`NaN == NaN`', '`false`'], ['`Double.valueOf(Double.NaN).equals(Double.NaN)`', '`true`'], ['`-0.0 == 0.0`', '`true`'], ['`Double.compare(-0.0, 0.0)`', '`-1`']],
      c: ['warn', '`x == Double.NaN` is always false. Use `Double.isNaN(x)`.'], on: ['exp'], o: { mem: { c: ['exponent all 1s, fraction 0 → ±Infinity', 'exponent all 1s, fraction ≠ 0 → NaN', 'NaN != NaN'], hl: [2] } }, note: 'double r = 0.0 / 0;   Double.isNaN(r) → true   ·   r == r → false', m: ['64', '—', 'NaN'] },
    { tag: 'CONCEPT', n: 'Casts & rounding', h: 'Casts and rounding: truncate, round, floor, rint',
      p: ['A cast `(int) 3.99` **truncates** toward zero: 3, and `(int) -3.99` is −3. Out-of-range values **saturate**: `(int) 1e20` is `Integer.MAX_VALUE`, and `(int) Double.NaN` is 0. `Math.floor` and `Math.ceil` round toward −∞ and +∞ and return a `double`. `Math.round(x)` returns a `long` (an `int` for a `float`) and rounds halves **up toward +∞**: `Math.round(2.5)` is 3 but `Math.round(-2.5)` is −2.',
        '`Math.rint` rounds halves to the **even** neighbour (`rint(2.5)` is 2.0), which avoids the upward bias of always rounding halves up. For display use `String.format("%.2f", x)`; for anything that must be correct to the cent, round a `BigDecimal` with an explicit `RoundingMode`. Converting `long` → `double` silently loses precision above 2⁵³.'],
      table: [['Call', '2.5', '−2.5', '3.7'], ['`(int) x`', '2', '−2', '3'], ['`Math.floor`', '2.0', '−3.0', '3.0'], ['`Math.ceil`', '3.0', '−2.0', '4.0'], ['`Math.round`', '3', '−2', '4'], ['`Math.rint`', '2.0', '−2.0', '4.0']],
      c: ['tip', '`(int)` truncates and saturates; `Math.round` rounds halves toward +∞; `Math.rint` rounds halves to even.'], on: ['frac'], note: '(int) 3.99 → 3   ·   Math.round(-2.5) → -2   ·   (int) Double.NaN → 0   ·   (int) 1e20 → 2147483647', m: ['64', '—', '0.5'] },
    { tag: 'PROBLEM', n: 'Money', h: 'Problem: money in `double` loses cents',
      p: ['Prices like 0.10 or 19.99 are not exact in binary, so totals drift: adding `0.10` ten times gives `0.9999999999999999`, and `1.03 - 0.42` prints `0.6100000000000001`. Rounding at the end usually hides it, until a report adds a million rows, a tax rule rounds per line, or two systems compare totals and disagree by one cent. Auditors and payment networks require exact decimal results.',
        'Two correct representations exist. **Integer minor units**: store `long cents = 1999` and do integer arithmetic; fast and exact, but you handle currencies with different decimal places and rounding of divisions yourself. **`BigDecimal`**: exact decimal digits with an explicit scale and rounding mode; slower and more verbose, but the standard in banking code and what JPA maps to `NUMERIC`/`DECIMAL` columns.'],
      c: ['warn', 'Never use `float` or `double` for money. Use `long` minor units or `BigDecimal`, and store `DECIMAL` in the database.'], bad: ['frac'], on: ['bd'], o: { mem: { c: ['double: 1.03 − 0.42 = 0.6100000000000001', 'long cents: 103 − 42 = 61', 'BigDecimal: 1.03 − 0.42 = 0.61'], hl: [1, 2] } }, note: 'long cents = 103 - 42;   // 61, exact      new BigDecimal("1.03").subtract(new BigDecimal("0.42"))  // 0.61', m: ['64', '—', '1e-16'] },
    { tag: 'CONCEPT', n: 'BigDecimal', h: '`BigDecimal`: unscaled value × 10^−scale',
      p: ['A `BigDecimal` is an arbitrary-precision integer (the **unscaled value**) plus a **scale**: `new BigDecimal("19.99")` is 1999 × 10⁻². Arithmetic is exact in decimal. Construct it from a **String** (`new BigDecimal("0.1")`) or `BigDecimal.valueOf(0.1)` (which goes through `Double.toString` and gives `0.1`), never with `new BigDecimal(0.1)`, which captures the binary error in 55 digits.',
        'It is immutable: `a.add(b)` returns a new value and `a.add(b);` alone does nothing. Division can be non-terminating: `ONE.divide(new BigDecimal("3"))` throws `ArithmeticException`, so pass a scale and rounding mode: `divide(three, 2, RoundingMode.HALF_EVEN)`. And `equals` compares the scale too: `2.0` and `2.00` are not `equals`, but `compareTo` returns 0. Use `compareTo` for numeric equality, and `stripTrailingZeros()` before using one as a map key.'],
      table: [['Pitfall', 'Do this'], ['`new BigDecimal(0.1)`', '`new BigDecimal("0.1")` or `BigDecimal.valueOf(0.1)`'], ['`a.add(b);` (result ignored)', '`a = a.add(b);`'], ['`divide` without rounding', '`divide(b, 2, RoundingMode.HALF_EVEN)`'], ['`equals` (2.0 vs 2.00 false)', '`compareTo(...) == 0`'], ['`double` arithmetic then convert', 'stay in BigDecimal end to end']],
      c: ['key', 'BigDecimal: build from strings, reassign results, give division a scale and rounding mode, compare with compareTo.'], on: ['bd'], o: { mem: { c: ['19.99 = unscaled 1999, scale 2', '2.0 vs 2.00: equals false, compareTo 0', 'divide(three, 2, HALF_EVEN) → 0.33'], hl: [0] } }, note: 'BigDecimal total = price.multiply(qty).setScale(2, RoundingMode.HALF_EVEN);', m: ['—', 'unlimited', '0'] },
    { tag: 'CONCEPT', n: 'Rounding modes', h: 'Rounding modes: HALF_UP, HALF_EVEN and friends',
      p: ['`RoundingMode` names how to drop digits. **HALF_UP** rounds 2.5 → 3 and −2.5 → −3 (away from zero on a tie): what most people learned in school and what many invoices use. **HALF_EVEN** (banker’s rounding) rounds a tie to the even neighbour: 2.5 → 2, 3.5 → 4. Over many values its errors cancel instead of drifting upward, so it is the default for statistics and many financial calculations.',
        '**DOWN** truncates toward zero, **FLOOR** toward −∞, **UP** away from zero, **CEILING** toward +∞, **HALF_DOWN** breaks ties toward zero, and **UNNECESSARY** throws if rounding would be needed (an assertion that the value is exact). The right choice is a **business rule**: tax authorities and payment schemes specify it, so make it explicit in code and in tests, never rely on a default.'],
      table: [['Mode', '2.5', '3.5', '−2.5', '2.4'], ['HALF_UP', '3', '4', '−3', '2'], ['HALF_EVEN', '2', '4', '−2', '2'], ['HALF_DOWN', '2', '3', '−2', '2'], ['DOWN', '2', '3', '−2', '2'], ['FLOOR', '2', '3', '−3', '2'], ['CEILING', '3', '4', '−2', '3']],
      c: ['tip', 'HALF_EVEN removes the systematic upward bias of HALF_UP; pick the mode your domain specifies and write it down.'], on: ['bd'], note: 'new BigDecimal("2.5").setScale(0, RoundingMode.HALF_EVEN) → 2   ·   HALF_UP → 3', m: ['—', '—', '0.5'] },
    { tag: 'TRADE-OFF', n: 'Which type', h: 'Choosing: double, float, long cents or BigDecimal',
      p: ['**`double`** is the default for measurements, science, graphics, statistics and machine learning: fast (hardware), compact, and its relative error of 10⁻¹⁶ is far below any measurement error. **`float`** halves memory, which matters in huge arrays, GPU code and ML weights, but its 7 digits run out quickly; never use it for counters or money.',
        '**`long` minor units** suit high-volume money code with a single currency precision: exact, fast and easy to store. **`BigDecimal`** suits money with varying scales, tax and interest calculations, and anything an accountant will reconcile; it is roughly 10–100× slower than `double` and allocates, which rarely matters next to a database round trip. Java 8’s time API made the same choice for durations: integer nanoseconds, never doubles.'],
      table: [['Need', 'Use'], ['Measurements, physics, statistics', '`double`'], ['Huge arrays of approximate values', '`float`'], ['Money, one currency precision, hot path', '`long` cents'], ['Money, tax, interest, reports', '`BigDecimal` + explicit `RoundingMode`'], ['Exact huge integers', '`BigInteger`']],
      c: ['key', 'Approximate quantities → double. Exact decimal quantities → BigDecimal or integer minor units.'], on: ['frac', 'bd'], note: 'double for measurements · long cents or BigDecimal for money', m: ['64', '15–17', 'varies'] },
    { tag: 'CASE', n: 'Accumulation', h: 'Case: summing a million numbers',
      p: ['Adding many doubles in a loop accumulates rounding error, especially when a large running total swallows small values: `1e16 + 1.0 == 1e16`, because the gap between doubles at 10¹⁶ is 2. Summing a million values of 0.1 naively gives `100000.00000133288` instead of 100000. The order of addition changes the result, so floating-point addition is **not associative**: `(a + b) + c` can differ from `a + (b + c)`.',
        '**Kahan (compensated) summation** tracks the lost low-order part in a second variable and adds it back. `DoubleStream.sum()` and `Collectors.summingDouble` use compensated summation, so `DoubleStream.generate(() -> 0.1).limit(1_000_000).sum()` is far closer to the true value than a simple loop. Non-associativity also means parallel streams can give slightly different sums from run to run.'],
      c: ['tip', 'Use `DoubleStream.sum()` (compensated) rather than a hand loop when precision matters, and never expect parallel floating-point sums to be bit-identical.'], bad: ['frac'], o: { mem: { c: ['loop: 100000.00000133288', 'DoubleStream.sum(): 100000.0', '1e16 + 1.0 == 1e16'], hl: [1] } }, note: 'double s = 0; for (…) s += 0.1;   vs   DoubleStream.generate(() -> 0.1).limit(1_000_000).sum()', m: ['64', '16', '1e-11'] },
    { tag: 'VERSION', n: 'strictfp', h: 'Version note: `strictfp` and floating-point consistency',
      p: ['Early x87 FPUs computed with 80-bit intermediates, so Java 1.2 relaxed the rules: by default intermediate results could use extended precision, and the `strictfp` modifier forced exact IEEE 754 double semantics everywhere. Results could differ slightly between machines unless you opted in.',
        'Modern CPUs use SSE2 registers that compute exactly in IEEE double, so **Java 17 (JEP 306)** made all floating-point operations strict again and `strictfp` became redundant (javac warns about it). Since then a Java floating-point expression gives bit-identical results on every platform. `Math` methods may still use platform intrinsics within documented error bounds; `StrictMath` guarantees bit-for-bit reproducible results everywhere.'],
      c: ['tip', 'Since Java 17 all floating-point arithmetic is strict IEEE 754; use StrictMath only when transcendental functions must be bit-reproducible.'], on: ['exp', 'frac'], v: 'Java 17: always strict', note: 'strictfp class Physics { … }   // since Java 17: redundant, javac warns', m: ['64', '15–17', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: approximate by design, exact when you ask for it',
      p: ['`double` is ±1.fraction × 2^exponent with 53 significant bits; only fractions with power-of-two denominators are exact, so `0.1 + 0.2 != 0.3`. Compare with tolerances, loop over integers, and use `Double.isNaN` and `Double.compare` for the special values. Casts truncate and saturate; `Math.round` rounds halves up; `rint` and HALF_EVEN round halves to even.',
        'For money use `long` minor units or `BigDecimal` built from strings, with explicit scales and rounding modes, compared with `compareTo`. Run the Build it panel to see the stored value of 0.1, the special values, rounding modes and an exact invoice total.'],
      table: [['Idea', 'Rule'], ['double', '1 + 11 + 52 bits, 15–17 digits, relative precision'], ['Exact fractions', 'k / 2ⁿ only; 0.1 is approximate'], ['Compare', 'tolerance, never `==`; `Double.isNaN`'], ['Special', '±Infinity, NaN (≠ itself), −0.0'], ['Casts', 'truncate toward 0, saturate, NaN → 0'], ['Money', '`long` cents or `BigDecimal("…")` + RoundingMode'], ['BigDecimal equality', '`compareTo`, not `equals`']],
      c: ['key', 'Use double for measurements, exact types for money, and never == on computed doubles.'], on: ['sign', 'exp', 'frac', 'bd'], note: 'double ≈ · BigDecimal = · compare with tolerance · round explicitly', m: ['64', '15–17', '≤ ½ ulp'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.math.BigDecimal;
import java.math.RoundingMode;

public class Main {
    public static void main(String[] args) {
        System.out.println("0.1 + 0.2       = " + (0.1 + 0.2));
        System.out.println("== 0.3?           " + (0.1 + 0.2 == 0.3));
        System.out.println("stored 0.1      = " + new BigDecimal(0.1));
        System.out.println("close to 0.3?     " + (Math.abs(0.1 + 0.2 - 0.3) <= 1e-9));

        double sum = 0;
        for (int i = 0; i < 10; i++) sum += 0.1;
        System.out.println("ten times 0.1   = " + sum);

        System.out.println("1.0 / 0 = " + (1.0 / 0) + ", 0.0 / 0 = " + (0.0 / 0)
                + ", NaN == NaN: " + (Double.NaN == Double.NaN) + ", isNaN: " + Double.isNaN(0.0 / 0));
        System.out.println("(int) 3.99 = " + (int) 3.99 + ", (int) -3.99 = " + (int) -3.99
                + ", (int) 1e20 = " + (int) 1e20 + ", (int) NaN = " + (int) Double.NaN);
        System.out.println("round(2.5) = " + Math.round(2.5) + ", round(-2.5) = " + Math.round(-2.5)
                + ", rint(2.5) = " + Math.rint(2.5));

        // An invoice in exact decimals: 3 x 19.99, plus 8.25% tax, rounded to cents.
        BigDecimal price = new BigDecimal("19.99");
        BigDecimal subtotal = price.multiply(BigDecimal.valueOf(3));
        BigDecimal tax = subtotal.multiply(new BigDecimal("0.0825")).setScale(2, RoundingMode.HALF_EVEN);
        System.out.println("subtotal " + subtotal + " + tax " + tax + " = " + subtotal.add(tax));

        BigDecimal two = new BigDecimal("2.0"), twoo = new BigDecimal("2.00");
        System.out.println("2.0 equals 2.00: " + two.equals(twoo) + ", compareTo: " + two.compareTo(twoo));
        for (RoundingMode m : new RoundingMode[] {RoundingMode.HALF_UP, RoundingMode.HALF_EVEN, RoundingMode.FLOOR}) {
            System.out.println(m + ": 2.5 -> " + new BigDecimal("2.5").setScale(0, m)
                    + ", 3.5 -> " + new BigDecimal("3.5").setScale(0, m)
                    + ", -2.5 -> " + new BigDecimal("-2.5").setScale(0, m));
        }
        long cents = 103 - 42;
        System.out.println("double 1.03 - 0.42 = " + (1.03 - 0.42) + ", cents: " + cents / 100 + "." + cents % 100);
    }
}`, out: `0.1 + 0.2       = 0.30000000000000004
== 0.3?           false
stored 0.1      = 0.1000000000000000055511151231257827021181583404541015625
close to 0.3?     true
ten times 0.1   = 0.9999999999999999
1.0 / 0 = Infinity, 0.0 / 0 = NaN, NaN == NaN: false, isNaN: true
(int) 3.99 = 3, (int) -3.99 = -3, (int) 1e20 = 2147483647, (int) NaN = 0
round(2.5) = 3, round(-2.5) = -2, rint(2.5) = 2.0
subtotal 59.97 + tax 4.95 = 64.92
2.0 equals 2.00: false, compareTo: 0
HALF_UP: 2.5 -> 3, 3.5 -> 4, -2.5 -> -3
HALF_EVEN: 2.5 -> 2, 3.5 -> 4, -2.5 -> -2
FLOOR: 2.5 -> 2, 3.5 -> 3, -2.5 -> -3
double 1.03 - 0.42 = 0.6100000000000001, cents: 0.61` },
  codes: [
    { title: 'JAVA', name: 'Summation.java', noviz: true, note: 'A million additions of 0.1: the naive loop drifts, the compensated (Kahan) sum and DoubleStream.sum() stay close to 100000.', src: `import java.util.stream.DoubleStream;

public class Summation {
    public static void main(String[] args) {
        int n = 1_000_000;
        double naive = 0;
        for (int i = 0; i < n; i++) naive += 0.1;

        double kahan = 0, c = 0;               // c holds the lost low-order bits
        for (int i = 0; i < n; i++) {
            double y = 0.1 - c;
            double t = kahan + y;
            c = (t - kahan) - y;
            kahan = t;
        }
        double stream = DoubleStream.generate(() -> 0.1).limit(n).sum();

        System.out.println("naive loop:  " + naive);
        System.out.println("Kahan:       " + kahan);
        System.out.println("stream sum:  " + stream);
        System.out.println("1e16 + 1.0 == 1e16: " + (1e16 + 1.0 == 1e16));
        System.out.println("(0.1 + 0.2) + 0.3 = " + ((0.1 + 0.2) + 0.3));
        System.out.println("0.1 + (0.2 + 0.3) = " + (0.1 + (0.2 + 0.3)));
    }
}`, out: `naive loop:  100000.00000133288
Kahan:       100000.0
stream sum:  100000.0
1e16 + 1.0 == 1e16: true
(0.1 + 0.2) + 0.3 = 0.6000000000000001
0.1 + (0.2 + 0.3) = 0.6` },
  ],
  quiz: [
    ['Why is `0.1 + 0.2 == 0.3` false in Java?', ['A Java bug', '0.1, 0.2 and 0.3 are stored as nearest binary fractions and the rounded sum differs from the stored 0.3', 'double has only 7 digits'], 1, 'Only fractions with power-of-two denominators are exact.'],
    ['How should you build a BigDecimal for 0.1?', ['new BigDecimal(0.1)', 'new BigDecimal("0.1")', '(BigDecimal) 0.1'], 1, 'The double constructor captures the binary error; the String constructor is exact.'],
    ['What does `Double.NaN == Double.NaN` return?', ['true', 'false', 'It throws'], 1, 'NaN is unequal to everything, itself included; use Double.isNaN.'],
  ],
  cheat: ['double = sign 1 + exponent 11 + fraction 52 bits; 15–17 digits; float 1/8/23, 6–9 digits.', 'Exact only for k / 2ⁿ: 0.5 yes, 0.1 no. new BigDecimal(0.1) shows the stored value.', 'Compare with tolerance; loop with ints; Double.isNaN; Double.compare for total order.', '1.0/0 = Infinity, 0.0/0 = NaN, int 1/0 throws; -0.0 == 0.0.', '(int) truncates + saturates, NaN → 0; Math.round(-2.5) = -2; rint/HALF_EVEN → even.', 'Money: long cents or BigDecimal("…"), explicit scale + RoundingMode; compareTo not equals.', 'Double.MIN_VALUE is the smallest positive double; most negative is -Double.MAX_VALUE.', 'DoubleStream.sum() is compensated; FP addition is not associative. Java 17: always strictfp.'],
}),
'text-encoding': lesson({
  min: 25,
  learn: ['Separate characters, code points, code units and bytes', 'Explain ASCII, Latin-1, Unicode and why there are 1,114,112 code points', 'Encode text by hand in UTF-8 and UTF-16, including surrogate pairs', 'Predict `String.length()` versus `codePointCount()` for emoji and accents', 'Always pass a `Charset` when converting between bytes and text, and diagnose mojibake', 'Know Java’s defaults: compact strings (9), UTF-8 by default (18), BOM handling'],
  met: ['Code points', 'chars', 'Bytes'],
  boxes: [['chr', 'Character', 'chat', 'what a reader sees'], ['cp', 'Code point', 'key', 'U+0000 … U+10FFFF'], ['unit', 'Code units', 'layers', 'UTF-16 chars in a String'], ['bytes', 'Bytes', 'chip', 'UTF-8 on disk & wire']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: '“é€😀” THREE WAYS', c: ['code points: U+00E9 U+20AC U+1F600', 'UTF-16: 00E9 20AC D83D DE00 (4 chars)', 'UTF-8: C3 A9 · E2 82 AC · F0 9F 98 80 (9 bytes)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does `"😀".length()` return 2?',
      p: ['One emoji, and Java says the string has length **2**. A customer named “José” is saved as “JosÃ©”. A CSV exported from Excel starts with three invisible bytes that break the header check. A username check passes `"é"` but a second `"é"` that looks identical is not `equals`. All four are **text-encoding** bugs, and all four are common in production.',
        'The root cause is that “a character” means four different things: what a human reads, the Unicode **code point** that names it, the **code units** a Java `String` stores, and the **bytes** written to a file or socket. Conversions between them follow precise rules. Learn the rules once and these bugs become easy to predict and fix.'],
      c: ['key', 'Text has layers: characters → code points → UTF-16 code units (Java chars) → bytes. Bugs happen at the boundaries.'], on: ['chr', 'cp', 'unit', 'bytes'], note: '"😀".length() == 2   ·   "😀".codePointCount(0, 2) == 1   ·   "😀".getBytes(UTF_8).length == 4', f: [['chr', 'cp', 'good', 'named by'], ['cp', 'unit', 'good', 'UTF-16'], ['cp', 'bytes', 'good', 'UTF-8']], m: ['1', '2', '4'] },
    { tag: 'THEORY', n: 'ASCII & friends', h: 'Theory: ASCII, Latin-1 and the code-page era',
      p: ['**ASCII** (1963) assigned 128 characters to the numbers 0–127: control codes (0–31, such as `\\n` = 10), digits (`\'0\'` = 48), uppercase (`\'A\'` = 65) and lowercase (`\'a\'` = 97). Seven bits per character. That covered English and nothing else, so vendors filled the eighth bit with 128 more characters, each in its own way: **ISO-8859-1 (Latin-1)** for Western Europe, Windows-1252, KOI8-R for Russian, Shift-JIS for Japanese.',
        'With code pages the same byte meant different characters on different machines: `0xE9` is “é” in Latin-1 and “й” in Windows-1251. A file carried no record of which page was used, so text moved between systems turned to garbage. Many old databases and email systems still hold Latin-1 or Windows-1252 data, which is why charset bugs persist.'],
      table: [['Encoding', 'Bits', 'Characters', 'Notes'], ['ASCII', '7', '128', '`\'A\'` = 65, `\'a\'` = 97, `\'0\'` = 48'], ['ISO-8859-1', '8', '256', 'first 256 Unicode code points'], ['Windows-1252', '8', '256', 'Latin-1 plus “smart quotes” and €'], ['Shift-JIS, GBK …', 'variable', 'thousands', 'one per language family']],
      c: ['tip', '`\'a\' - \'A\' == 32` and `\'7\' - \'0\' == 7`: Java char arithmetic is ASCII arithmetic for these ranges.'], on: ['chr', 'bytes'], o: { mem: { c: ['ASCII: 7 bits, 128 chars', 'code pages: 8 bits, 256, different per region', '0xE9 = é (Latin-1) or й (Windows-1251)'], hl: [2] } }, note: '(int) \'A\' == 65   ·   (char) (\'a\' + 2) == \'c\'   ·   \'7\' - \'0\' == 7', m: ['128', '1', '1'] },
    { tag: 'THEORY', n: 'Unicode', h: 'Theory: Unicode gives every character one number',
      p: ['**Unicode** is one catalogue for every writing system: each character gets a **code point**, written `U+` plus hex: `U+0041` is “A”, `U+00E9` is “é”, `U+20AC` is “€”, `U+1F600` is “😀”. The range is `U+0000` to `U+10FFFF`: **1,114,112** code points in 17 **planes** of 65,536. Plane 0, the **Basic Multilingual Plane (BMP)**, holds almost every living script; emoji and rarer scripts live in the supplementary planes.',
        'Unicode is a numbering, not a storage format. How code points become bytes is the job of an **encoding**: UTF-8, UTF-16 or UTF-32. The first 256 code points equal Latin-1, so `U+00E9` is still “é”. Unicode also defines properties (letter, digit, uppercase), case mappings, normalisation forms and sorting rules, which Java exposes through `Character`, `Normalizer` and `Collator`.'],
      c: ['key', 'A code point is a number from U+0000 to U+10FFFF. An encoding decides how that number is written as bytes.'], on: ['cp'], o: { mem: { c: ['U+0041 A · U+00E9 é · U+20AC €', 'U+1F600 😀 (plane 1)', '17 planes × 65,536 = 1,114,112'], hl: [1] } }, note: '"é".codePointAt(0) == 0xE9   ·   Character.toChars(0x1F600) → 2 chars', m: ['1,114,112', '—', '—'] },
    { tag: 'CONCEPT', n: 'UTF-8', h: 'UTF-8: 1 to 4 bytes, ASCII-compatible',
      p: ['**UTF-8** writes each code point in 1–4 bytes. Code points below 128 take **one byte**, identical to ASCII, so English text and every ASCII protocol (HTTP headers, JSON syntax, source code) are unchanged. U+0080–U+07FF take two bytes (`110xxxxx 10xxxxxx`), up to U+FFFF three, and the supplementary planes four. Continuation bytes always start with `10`, so a decoder can resynchronise in the middle of a stream.',
        'Worked example: “é” is U+00E9 = `000 1110 1001` in 11 bits, split 5 + 6 into `110 00011` `10 101001` = `C3 A9`. “€” U+20AC becomes `E2 82 AC`, and “😀” U+1F600 becomes `F0 9F 98 80`. UTF-8 is used by about 98% of web pages, is the default in JSON (RFC 8259), and has been Java’s default charset since Java 18.'],
      table: [['Code points', 'Bytes', 'Bit pattern', 'Example'], ['U+0000 – U+007F', '1', '`0xxxxxxx`', 'A → 41'], ['U+0080 – U+07FF', '2', '`110xxxxx 10xxxxxx`', 'é → C3 A9'], ['U+0800 – U+FFFF', '3', '`1110xxxx 10xxxxxx 10xxxxxx`', '€ → E2 82 AC'], ['U+10000 – U+10FFFF', '4', '`11110xxx` + 3 × `10xxxxxx`', '😀 → F0 9F 98 80']],
      c: ['key', 'UTF-8 is ASCII for ASCII, variable-length for everything else, and the right default for files, HTTP and databases.'], on: ['cp', 'bytes'], o: { mem: { c: ['A → 41', 'é → C3 A9', '😀 → F0 9F 98 80'], hl: [1] } }, note: '"é".getBytes(StandardCharsets.UTF_8) → [C3, A9]   (as signed bytes: -61, -87)', f: [['cp', 'bytes', 'good', 'UTF-8']], m: ['3', '4', '9'] },
    { tag: 'CONCEPT', n: 'UTF-16', h: 'UTF-16 and surrogate pairs: what a Java `char` is',
      p: ['**UTF-16** uses 16-bit **code units**: one for any BMP code point, two (a **surrogate pair**) for the supplementary planes. To encode U+1F600, subtract 0x10000 to get 20 bits, put the top 10 into a **high surrogate** (`D800`–`DBFF`) and the low 10 into a **low surrogate** (`DC00`–`DFFF`): `D83D DE00`. Those 2,048 values are reserved and never characters on their own.',
        'Java was designed in 1995 when Unicode fitted in 16 bits, so a `char` is a **UTF-16 code unit**, not a character. `String.length()` counts code units, `charAt(i)` can return half a surrogate pair, and `substring` can split an emoji into garbage. Windows, JavaScript and .NET made the same choice. Since Java 5, `codePointAt`, `codePointCount`, `offsetByCodePoints` and (Java 8) `codePoints()` work in code points.'],
      c: ['warn', '`length()`, `charAt` and `substring` count UTF-16 code units. Use code-point methods for user-visible characters.'], on: ['unit'], o: { mem: { c: ['U+1F600 − 0x10000 = 0xF600 (20 bits)', 'high: D800 + (bits >> 10) = D83D', 'low: DC00 + (bits & 0x3FF) = DE00'], hl: [1, 2] } }, note: '"😀".charAt(0) == \'\\uD83D\'   ·   Character.isHighSurrogate(\'\\uD83D\') → true', f: [['cp', 'unit', 'good', 'UTF-16']], m: ['1', '2', '4'] },
    { tag: 'CONCEPT', n: 'Java Strings', h: 'Inside `java.lang.String`: compact strings',
      p: ['Logically a `String` is an immutable sequence of UTF-16 code units. Physically, since **Java 9 (JEP 254, compact strings)**, it is a `byte[]` plus a **coder** flag: if every char fits in Latin-1 (below U+0100) the string stores **one byte per char**; otherwise it stores two. Most strings in typical applications (identifiers, JSON keys, English text) are Latin-1, so this roughly halved the memory used by strings, often the biggest consumer of the heap.',
        'You never see the internal form: `charAt` and `length` behave identically. But it explains two things you can measure: a single non-Latin-1 character (an emoji, a “€”) doubles that string’s storage, and conversions to and from bytes are cheapest for Latin-1 and UTF-8 data. `String.getBytes(UTF_8)` and `new String(bytes, UTF_8)` have fast paths for the common all-ASCII case.'],
      c: ['tip', 'Compact strings: Latin-1-only strings cost one byte per char since Java 9. One emoji switches the whole string to two bytes per char.'], on: ['unit'], v: 'Java 9: compact strings', o: { mem: { c: ['"hello": coder LATIN1, 5 bytes', '"héllo": coder LATIN1, 5 bytes (é is U+00E9)', '"h€llo": coder UTF16, 10 bytes'], hl: [2] } }, note: 'String s = "h€llo";   // stored as UTF-16 internally: 5 chars × 2 bytes', m: ['5', '5', '10'] },
    { tag: 'PROBLEM', n: 'Default charsets', h: 'Problem: `getBytes()` and `new String(bytes)` without a charset',
      p: ['Every conversion between bytes and text uses a **charset**. Methods that omit one, such as `"é".getBytes()`, `new String(bytes)`, `new FileReader(file)` before Java 11 overloads, and `new InputStreamReader(in)`, use the **default charset**. Before Java 18 that was the operating system’s locale: UTF-8 on most Linux and macOS machines, but often **Windows-1252** on Windows. The same program produced different files on a developer laptop and a server.',
        '**Java 18 (JEP 400)** made UTF-8 the default everywhere (`file.encoding=UTF-8`), keeping the old behaviour behind `-Dfile.encoding=COMPAT`; the OS charset is still available as the `native.encoding` property. Even so, write the charset explicitly: `getBytes(StandardCharsets.UTF_8)`, `Files.readString(path, UTF_8)`, `new InputStreamReader(in, UTF_8)`. It documents intent and works on older JDKs.'],
      c: ['warn', 'Always pass a Charset (`StandardCharsets.UTF_8`) when converting bytes ↔ text. Defaults differ across JDK versions and machines.'], bad: ['bytes'], v: 'Java 18: UTF-8 default', o: { mem: { c: ['Java 17 on Windows: getBytes() → windows-1252', 'Java 18+: getBytes() → UTF-8', 'explicit: getBytes(UTF_8) → same everywhere'], hl: [2] } }, note: 'byte[] b = text.getBytes(StandardCharsets.UTF_8);   String t = new String(b, StandardCharsets.UTF_8);', m: ['—', '—', '—'] },
    { tag: 'CASE', n: 'Mojibake', h: 'Case: “José” became “JosÃ©”',
      p: ['**Mojibake** is text decoded with the wrong charset. “é” was written as UTF-8 bytes `C3 A9`; something read them as Latin-1 or Windows-1252, where `C3` is “Ã” and `A9` is “©”, giving “Ã©”. Decode in the other direction (Latin-1 bytes read as UTF-8) and you get the replacement character “�” (U+FFFD), because `E9` alone is not valid UTF-8. The pattern of garbage tells you which mistake happened.',
        'Find the boundary where bytes became text: HTTP (`Content-Type: text/html; charset=UTF-8`), the JDBC connection and database column encoding (MySQL’s `utf8` is a 3-byte subset; use `utf8mb4` for emoji), file readers, message queues, and the terminal itself. Fix the decode at that boundary; never “repair” strings afterwards with chains of `getBytes`/`new String`, which only works sometimes.'],
      table: [['Symptom', 'Cause'], ['“é” shows as “Ã©”', 'UTF-8 bytes decoded as Latin-1/Windows-1252'], ['“é” shows as “�”', 'Latin-1 bytes decoded as UTF-8 (invalid sequence)'], ['Emoji become “????” in MySQL', 'column uses 3-byte `utf8`, not `utf8mb4`'], ['“ï»¿” before the first header', 'UTF-8 BOM read as Latin-1']],
      c: ['tip', '“Ã” followed by a symbol almost always means UTF-8 bytes were decoded as Latin-1 or Windows-1252.'], bad: ['bytes', 'chr'], o: { mem: { c: ['write: é → UTF-8 → C3 A9', 'read as Latin-1: C3 → Ã, A9 → ©', 'result: “JosÃ©”'], hl: [1] } }, note: 'new String("José".getBytes(UTF_8), ISO_8859_1)  →  "JosÃ©"', m: ['4', '4', '5'] },
    { tag: 'CONCEPT', n: 'BOM', h: 'The byte order mark',
      p: ['UTF-16 and UTF-32 need a byte order, so a file may start with **U+FEFF**, the **byte order mark**: `FE FF` means big-endian, `FF FE` little-endian. UTF-8 has no byte order, but Windows tools (Notepad in older versions, Excel’s “CSV UTF-8”) still prepend `EF BB BF` as a signature. Java’s `UTF_16` charset reads and writes a BOM; `UTF_16BE` and `UTF_16LE` do not.',
        'Java’s **UTF-8 decoder does not strip a BOM**: reading such a CSV gives a first string starting with `\\uFEFF`, so `header.equals("id")` fails although it prints as `id`. Strip it explicitly (`if (s.startsWith("\\uFEFF")) s = s.substring(1);`) or use a library such as Apache Commons IO `BOMInputStream`. When writing UTF-8 for other systems, do not add a BOM unless the consumer (often Excel) needs it.'],
      c: ['warn', 'A UTF-8 BOM survives decoding as `\\uFEFF`. Strip it before comparing the first field of a CSV.'], bad: ['bytes'], o: { mem: { c: ['UTF-8 BOM: EF BB BF', 'decoded: "\\uFEFFid"', '"\\uFEFFid".equals("id") → false'], hl: [2] } }, note: 'if (line.startsWith("\\uFEFF")) line = line.substring(1);', m: ['3', '3', '5'] },
    { tag: 'PROBLEM', n: 'Normalisation', h: 'Problem: two “é”s that are not equal',
      p: ['Unicode often has two ways to write the same visible character. “é” can be the single **precomposed** code point U+00E9, or “e” U+0065 followed by the **combining** acute accent U+0301. They render identically but `"\\u00e9".equals("e\\u0301")` is false and their lengths are 1 and 2. macOS file names, copy-pasted text and some keyboards produce the decomposed form.',
        '**Normalisation** fixes this: `Normalizer.normalize(s, Normalizer.Form.NFC)` composes to the shortest form (the usual choice for storage and comparison), NFD decomposes. The compatibility forms NFKC/NFKD also fold look-alikes such as “ﬁ” → “fi” and full-width digits, which is useful for search and identifiers. Normalise at input boundaries before you compare, hash or store user text, especially usernames.'],
      c: ['tip', 'Normalise user text to NFC before storing or comparing it; use NFKC for identifiers and search keys.'], bad: ['cp'], o: { mem: { c: ['"\\u00e9" → é (1 code point)', '"e\\u0301" → é (2 code points)', 'NFC: both become U+00E9'], hl: [2] } }, note: 'Normalizer.normalize("e\\u0301", Normalizer.Form.NFC).equals("\\u00e9")  →  true', m: ['1', '2', '2'] },
    { tag: 'CONCEPT', n: 'Case & locale', h: 'Case mapping and the Turkish i',
      p: ['`toUpperCase()` and `toLowerCase()` without arguments use the **default locale**, and in Turkish (`tr`) the dotted and dotless i differ: `"TITLE".toLowerCase()` becomes `"tıtle"` with a dotless ı, so `"TITLE".toLowerCase().equals("title")` is false on a Turkish server. This has broken real products: config keys, HTTP header names and enum lookups that suddenly failed for Turkish users.',
        'Use `toLowerCase(Locale.ROOT)` for machine strings (keys, protocols, identifiers) and the user’s locale only for display text. `equalsIgnoreCase` compares char by char without locale rules. Case mapping can also change length: `"ß".toUpperCase()` is `"SS"`. For sorting human text use `Collator.getInstance(locale)`, because `String.compareTo` compares UTF-16 code units and puts “Z” before “a” and “é” after “z”.'],
      c: ['warn', 'Machine strings: `toLowerCase(Locale.ROOT)`. Human sorting: `Collator`, not `compareTo`.'], on: ['chr'], o: { mem: { c: ['"TITLE".toLowerCase(tr) → "tıtle"', '"TITLE".toLowerCase(Locale.ROOT) → "title"', '"ß".toUpperCase() → "SS"'], hl: [1] } }, note: 'key.toLowerCase(Locale.ROOT)   ·   Collator.getInstance(Locale.FRENCH).compare(a, b)', m: ['5', '5', '5'] },
    { tag: 'CODE', n: 'Code points', h: 'Working in code points: `codePoints()`, `Character`, `\\X`',
      p: ['To iterate characters correctly, iterate **code points**: `s.codePoints().forEach(...)` (Java 8) yields `int`s, and `Character.toChars(cp)` or `new StringBuilder().appendCodePoint(cp)` turns them back into text. `Character.isLetter(cp)`, `isDigit`, `getName(cp)` (Java 7) and `Character.toString(int)` (Java 11) all accept code points. Reversing a string with emoji? `new StringBuilder(s).reverse()` already keeps surrogate pairs together.',
        'Even a code point is not always what a user calls a character: “👍🏽” (thumb + skin tone) is two code points, a family emoji is up to seven joined with U+200D, and “é” may be two. These are **grapheme clusters**. Java regex supports `\\X` (Java 9) to match one grapheme, and `BreakIterator.getCharacterInstance()` walks them; use these for cursor movement, truncation (“show first 20 characters”) and length limits shown to users.'],
      table: [['Want', 'Use'], ['UTF-16 units', '`length()`, `charAt`'], ['Code points', '`codePointCount`, `codePoints()`, `codePointAt`'], ['Code point → text', '`Character.toString(cp)` (11), `appendCodePoint`'], ['User-perceived chars', 'regex `\\X` (9), `BreakIterator`'], ['Bytes', '`getBytes(UTF_8).length`']],
      c: ['tip', 'For limits users see (“max 20 characters”) count graphemes; for storage limits count UTF-8 bytes.'], on: ['cp', 'unit'], v: 'Java 9: \\X graphemes', note: '"a😀b".codePoints().count() == 3   ·   "a😀b".length() == 4', m: ['3', '4', '6'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: characters, code points, code units, bytes',
      p: ['**Unicode** numbers characters as code points U+0000–U+10FFFF. **UTF-8** stores them in 1–4 bytes and is ASCII-compatible: use it for files, HTTP, JSON and databases (`utf8mb4` in MySQL). **UTF-16** uses 2 or 4 bytes; a Java `char` is one UTF-16 code unit, so emoji take two chars and `length()` counts units. Compact strings (Java 9) store Latin-1 text in one byte per char.',
        'Pass a `Charset` on every bytes↔text conversion (UTF-8 is the default since Java 18), recognise mojibake patterns, strip BOMs, normalise to NFC before comparing, and use `Locale.ROOT` for machine strings. Run the Build it panel to see the code points, UTF-16 units and UTF-8 bytes of “é€😀”, a mojibake round trip, a BOM and normalisation.'],
      table: [['Idea', 'Rule'], ['Code point', 'U+0000 … U+10FFFF, 17 planes'], ['UTF-8', '1–4 bytes, ASCII-compatible, default since Java 18'], ['UTF-16', '2 or 4 bytes; surrogates D800–DFFF'], ['Java char', 'one UTF-16 code unit; emoji = 2 chars'], ['Conversions', 'always `StandardCharsets.UTF_8`'], ['Mojibake “Ã©”', 'UTF-8 decoded as Latin-1'], ['Compare', 'NFC normalise; `Locale.ROOT` for keys']],
      c: ['key', 'Decode bytes once at the boundary with an explicit charset, and think in code points, not chars.'], on: ['chr', 'cp', 'unit', 'bytes'], note: 'bytes ─(charset)→ String (UTF-16 units) ─codePoints()→ code points ─\\X→ graphemes', m: ['3', '4', '9'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.HexFormat;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String s = "\\u00e9\\u20ac\\uD83D\\uDE00";       // é € 😀
        HexFormat hex = HexFormat.ofDelimiter(" ").withUpperCase();

        System.out.println("length (UTF-16 units): " + s.length());
        System.out.println("code points:           " + s.codePointCount(0, s.length()));
        s.codePoints().forEach(cp -> System.out.printf("  U+%04X %s%n", cp, Character.getName(cp)));

        StringBuilder units = new StringBuilder();
        for (char c : s.toCharArray()) units.append(String.format("%04X ", (int) c));
        System.out.println("UTF-16 units: " + units.toString().trim());
        byte[] utf8 = s.getBytes(StandardCharsets.UTF_8);
        System.out.println("UTF-8 bytes:  " + hex.formatHex(utf8) + "  (" + utf8.length + " bytes)");
        System.out.println("high surrogate? " + Character.isHighSurrogate(s.charAt(2)));

        String jose = "Jos\\u00e9";
        String broken = new String(jose.getBytes(StandardCharsets.UTF_8), StandardCharsets.ISO_8859_1);
        System.out.println("mojibake: " + broken + " (" + broken.length() + " chars)");

        String withBom = new String(new byte[] {(byte) 0xEF, (byte) 0xBB, (byte) 0xBF, 'i', 'd'}, StandardCharsets.UTF_8);
        System.out.println("BOM kept: length " + withBom.length() + ", equals(\\"id\\")? " + withBom.equals("id")
                + ", stripped: " + withBom.substring(1).equals("id"));

        String composed = "\\u00e9", decomposed = "e\\u0301";
        System.out.println("composed equals decomposed? " + composed.equals(decomposed)
                + ", after NFC? " + composed.equals(Normalizer.normalize(decomposed, Normalizer.Form.NFC)));

        System.out.println("TITLE in Turkish: " + "TITLE".toLowerCase(Locale.forLanguageTag("tr"))
                + ", in ROOT: " + "TITLE".toLowerCase(Locale.ROOT));
        System.out.println("\\u00df upper: " + "\\u00df".toUpperCase(Locale.ROOT) + ", 'a' - 'A' = " + ('a' - 'A'));
    }
}`, out: `length (UTF-16 units): 4
code points:           3
  U+00E9 LATIN SMALL LETTER E WITH ACUTE
  U+20AC EURO SIGN
  U+1F600 GRINNING FACE
UTF-16 units: 00E9 20AC D83D DE00
UTF-8 bytes:  C3 A9 E2 82 AC F0 9F 98 80  (9 bytes)
high surrogate? true
mojibake: JosÃ© (5 chars)
BOM kept: length 3, equals("id")? false, stripped: true
composed equals decomposed? false, after NFC? true
TITLE in Turkish: tıtle, in ROOT: title
ß upper: SS, 'a' - 'A' = 32` },
  quiz: [
    ['What does `"😀".length()` return in Java?', ['1', '2', '4'], 1, 'length counts UTF-16 code units; the emoji needs a surrogate pair.'],
    ['How many bytes does “é” (U+00E9) take in UTF-8?', ['1', '2', '3'], 1, 'Code points U+0080–U+07FF take two bytes: C3 A9.'],
    ['“José” shows up as “JosÃ©”. What happened?', ['The data was truncated', 'UTF-8 bytes were decoded as Latin-1/Windows-1252', 'Latin-1 bytes were decoded as UTF-8'], 1, 'C3 A9 read as Latin-1 is “Ã©”.'],
  ],
  cheat: ['Character (seen) → code point (U+XXXX) → UTF-16 units (Java chars) → bytes.', 'Unicode: U+0000…U+10FFFF, 17 planes; BMP = plane 0.', 'UTF-8: 1–4 bytes, ASCII-compatible (é C3 A9, € E2 82 AC, 😀 F0 9F 98 80).', 'UTF-16: surrogate pairs D800–DBFF + DC00–DFFF for code points above U+FFFF.', 'length()/charAt count units; codePointCount, codePoints(), \\X for graphemes.', 'Always pass StandardCharsets.UTF_8; Java 18 default is UTF-8; MySQL: utf8mb4.', 'Mojibake “Ã©” = UTF-8 read as Latin-1; “�” = invalid UTF-8.', 'Strip \\uFEFF BOM; Normalizer NFC before compare; toLowerCase(Locale.ROOT).'],
}),
'os-concepts': lesson({
  min: 30,
  learn: ['Describe thread states and the main CPU scheduling algorithms (FCFS, SJF, round robin, priority, MLFQ)', 'Explain race conditions, critical sections, and mutex vs semaphore vs monitor, with their Java equivalents', 'State the four Coffman conditions for deadlock and break each one', 'Run the Banker’s algorithm to decide whether a state is safe', 'Explain virtual memory, paging, the TLB, page faults and segmentation', 'Compare FIFO, LRU and optimal page replacement, and recognise thrashing'],
  met: ['Threads', 'Locks', 'Page faults'],
  boxes: [['sched', 'Scheduler', 'clock', 'who runs next'], ['sync', 'Synchronisation', 'lock', 'mutex, semaphore'], ['dead', 'Deadlock', 'x', 'circular wait'], ['vm', 'Virtual memory', 'layers', 'pages, TLB, faults']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'KERNEL VIEW', c: ['ready queue: T3 T7 T1', 'lock A held by T1 · T2 waits', 'page 0x7f3a… → frame 812'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Eight cores, three thousand threads: who decides, and what can go wrong?',
      p: ['Open a task manager and count: a laptop typically has a few thousand threads and a few gigabytes of RAM shared by hundreds of processes, all pretending they own the machine. The kernel makes that illusion work with three mechanisms: a **scheduler** that shares cores, **synchronisation primitives** that let threads share data safely, and **virtual memory** that gives every process its own address space backed by limited physical RAM.',
        'These are the “CS core” questions interviewers ask (scheduling algorithms, mutex vs semaphore, the four deadlock conditions, Banker’s algorithm, paging, LRU), and they are not academic for Java developers: thread pools, `synchronized`, deadlocked services, GC pauses caused by swapping and CPU throttling in containers are all the same ideas wearing Java clothes.'],
      c: ['key', 'The OS multiplexes cores (scheduling), protects shared data (synchronisation) and multiplexes memory (virtual memory).'], on: ['sched', 'sync', 'dead', 'vm'], note: '3,000 threads → 8 cores (scheduler)   ·   16 GB RAM → 200 processes × 128 TB address spaces (virtual memory)', m: ['3000', '—', '—'] },
    { tag: 'THEORY', n: 'Scheduling', h: 'Theory: thread states and scheduling algorithms',
      p: ['A thread is **new**, **ready** (runnable, waiting for a core), **running**, **blocked/waiting** (on I/O, a lock, a sleep) or **terminated**. The scheduler picks among ready threads. **Preemptive** schedulers interrupt a running thread when its **time slice** (a few ms) expires; cooperative ones wait for it to yield. Every modern OS is preemptive, which is why your loops get interleaved with other threads at arbitrary points.',
        'Classic algorithms trade throughput, latency and fairness. **FCFS** is simple but a long job delays everyone (the convoy effect). **SJF** minimises average waiting time but needs to know lengths and can starve long jobs. **Round robin** gives each a quantum in turn: fair and responsive. **Priority** scheduling needs **aging** to prevent starvation. **MLFQ** demotes CPU-heavy threads and favours interactive ones. Linux used CFS (fair share by virtual runtime) and moved to **EEVDF** in kernel 6.6.'],
      table: [['Algorithm', 'Picks', 'Strength', 'Weakness'], ['FCFS', 'earliest arrival', 'simple', 'convoy effect'], ['SJF / SRTF', 'shortest (remaining) burst', 'min average wait', 'starvation, needs estimates'], ['Round robin', 'next in queue, quantum q', 'fair, responsive', 'context switches if q small'], ['Priority', 'highest priority', 'urgent work first', 'starvation without aging'], ['MLFQ', 'top non-empty queue', 'adapts to behaviour', 'tuning'], ['CFS / EEVDF (Linux)', 'least virtual runtime / earliest deadline', 'fairness at scale', 'complex']],
      c: ['tip', 'Average waiting time is minimised by shortest-job-first; fairness and response time by round robin.'], on: ['sched'], o: { mem: { c: ['new → ready → running', 'running → waiting (I/O, lock) → ready', 'time slice ends → back to ready'], hl: [2] } }, note: 'ready → running → (slice expires) → ready   ·   running → (I/O) → waiting → ready', m: ['3000', '—', '—'] },
    { tag: 'CONCEPT', n: 'Java threads', h: 'Java thread states and what the scheduler sees',
      p: ['`Thread.getState()` reports Java’s own states: `NEW`, `RUNNABLE`, `BLOCKED` (waiting to enter a `synchronized` block), `WAITING` (`wait()`, `join()`, `LockSupport.park`), `TIMED_WAITING` (`sleep`, timed waits) and `TERMINATED`. `RUNNABLE` covers both “ready” and “running” and even a thread blocked inside a native socket read, which is why thread dumps of a stuck server often show many `RUNNABLE` threads doing I/O.',
        'Platform threads are scheduled by the OS, not the JVM, so `Thread.setPriority` is only a hint (ignored by default on Linux) and `Thread.yield()` is advisory. Never rely on priorities or sleeps for correctness. Virtual threads (Java 21) add a second level: the JVM schedules them onto carrier threads in a `ForkJoinPool`, and the OS schedules the carriers.'],
      table: [['Java state', 'Meaning', 'Typical cause'], ['`RUNNABLE`', 'ready, running, or in native I/O', 'computing, socket read'], ['`BLOCKED`', 'waiting for a monitor', 'contended `synchronized`'], ['`WAITING`', 'waiting indefinitely', '`wait()`, `join()`, `park()`'], ['`TIMED_WAITING`', 'waiting with a timeout', '`sleep(ms)`, `wait(ms)`, `poll(t)`']],
      c: ['warn', 'Thread priorities and `yield()` are hints. Correctness must come from synchronisation, never from scheduling order.'], on: ['sched'], note: 'jstack <pid>   // "worker-3" #41 … java.lang.Thread.State: BLOCKED (on object monitor)', m: ['200', '—', '—'] },
    { tag: 'PROBLEM', n: 'Race condition', h: 'Problem: `count++` is three steps, and the scheduler can cut between them',
      p: ['`count++` compiles to read, add, write (`getfield`, `iadd`, `putfield`). Two threads can both read 41, both add one and both write 42: one increment is lost. This is a **race condition**: the result depends on the timing of the interleaving. The code that touches the shared state is a **critical section**, and correctness requires **mutual exclusion**: at most one thread inside at a time.',
        'Races are intermittent: a test may pass a thousand times and fail in production under load on more cores. Besides atomicity, there is **visibility**: without synchronisation one thread may never see another’s write because of CPU caches and compiler reordering. Java’s answer to both is the Java Memory Model’s happens-before rules (module 22); the primitives below provide them.'],
      c: ['warn', 'Any read-modify-write of shared state (`count++`, `if (!map.containsKey(k)) map.put(k, v)`) is a race unless protected.'], bad: ['sync'], o: { mem: { c: ['T1 reads 41 · T2 reads 41', 'T1 writes 42 · T2 writes 42', 'two increments, +1 recorded'], hl: [2] } }, note: 'count++  →  getfield count · iconst_1 · iadd · putfield count   // not atomic', m: ['2', '0', '—'] },
    { tag: 'CONCEPT', n: 'Mutex vs semaphore', h: 'Mutex, semaphore, monitor: three tools for mutual exclusion',
      p: ['A **mutex** (mutual-exclusion lock) has an **owner**: the thread that locks it must unlock it, and only one thread can hold it. In Java, every object’s intrinsic lock used by `synchronized` is a mutex, as is `ReentrantLock`; both are **reentrant** (the owner can lock again). A **semaphore** is a counter of **permits** with no owner: `acquire()` takes one (blocking at zero), `release()` adds one, from any thread. A binary semaphore behaves like a lock but without ownership checks.',
        'Use a mutex to protect a critical section; use a semaphore to **limit concurrency** to N (a pool of 10 database connections, at most 4 parallel downloads) or for signalling between threads. A **monitor** bundles a mutex with **condition variables**: in Java, `synchronized` plus `wait()`/`notifyAll()`, or `ReentrantLock` plus `Condition.await()/signal()`. Higher-level classes in `java.util.concurrent` (`BlockingQueue`, `CountDownLatch`) are built on these.'],
      table: [['', 'Mutex', 'Semaphore'], ['State', 'locked / unlocked + owner', 'count of permits'], ['Who releases', 'only the owner', 'any thread'], ['Holders at once', '1', 'up to N'], ['Use for', 'critical sections', 'limiting concurrency, signalling'], ['Java', '`synchronized`, `ReentrantLock`', '`java.util.concurrent.Semaphore`']],
      c: ['key', 'Mutex = ownership + exclusion (one holder). Semaphore = N permits, no owner. Monitor = mutex + condition variables.'], on: ['sync'], o: { mem: { c: ['mutex: owner T1, waiters T2 T3', 'semaphore(3): permits 1, holders T4 T5', 'monitor: lock + wait/notify'], hl: [0, 1] } }, note: 'Semaphore slots = new Semaphore(10);  slots.acquire(); try { useConnection(); } finally { slots.release(); }', m: ['5', '2', '—'] },
    { tag: 'THEORY', n: 'Deadlock', h: 'Theory: the four Coffman conditions for deadlock',
      p: ['A **deadlock** is a set of threads each waiting for a resource held by another in the set, so none can proceed. Classic Java example: thread 1 locks `accountA` then wants `accountB`; thread 2 locks `accountB` then wants `accountA`. Both wait forever; CPU usage drops to zero and requests pile up.',
        'Coffman (1971) showed deadlock requires **all four** conditions at once: **mutual exclusion** (resources cannot be shared), **hold and wait** (a thread holds one resource while waiting for another), **no preemption** (resources cannot be taken away), and **circular wait** (a cycle in the wait-for graph). Prevent any one and deadlock is impossible. **Livelock** (threads keep reacting to each other without progress) and **starvation** (one thread never gets the resource) are related but different failures.'],
      table: [['Condition', 'How to break it'], ['Mutual exclusion', 'share instead: immutable data, lock-free structures'], ['Hold and wait', 'acquire all locks at once, or none'], ['No preemption', '`tryLock(timeout)`, back off and retry'], ['Circular wait', 'global lock ordering (e.g. by account id)']],
      c: ['key', 'Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait. Break one and it cannot happen.'], bad: ['dead'], o: { mem: { c: ['T1 holds A, wants B', 'T2 holds B, wants A', 'cycle: T1 → B → T2 → A → T1'], hl: [2] } }, note: 'T1: lock(A); lock(B)    T2: lock(B); lock(A)    → circular wait', f: [['sync', 'dead', 'bad', 'cycle']], m: ['2', '2', '—'] },
    { tag: 'SOLUTION', n: 'Handling deadlock', h: 'Prevention, avoidance, detection and recovery',
      p: ['**Prevention** removes a condition by design. In Java the workhorse is **lock ordering**: always lock two accounts in id order, so no cycle can form. `ReentrantLock.tryLock(100, ms)` breaks “no preemption” by giving up and retrying. Holding locks for short, non-blocking sections and never calling unknown code (listeners, remote calls) while holding a lock removes most risk.',
        '**Avoidance** grants requests only if the system stays in a **safe state** (Banker’s algorithm, next step); it needs to know maximum demands in advance, so it suits OS resource allocation more than application code. **Detection** looks for cycles: the JVM does it for you, since `jstack` prints “Found one Java-level deadlock” and `ThreadMXBean.findDeadlockedThreads()` returns the ids. **Recovery** means killing or rolling back a victim, which is what databases do: they detect lock cycles and abort one transaction.'],
      c: ['tip', 'Order your locks, keep critical sections short, and let `jstack` or `ThreadMXBean` confirm a suspected deadlock.'], on: ['sync'], bad: ['dead'], o: { mem: { c: ['prevent: lock in id order', 'avoid: Banker’s safe-state check', 'detect: jstack / findDeadlockedThreads'], hl: [0] } }, note: 'Account first = a.id < b.id ? a : b, second = first == a ? b : a;  synchronized (first) { synchronized (second) { … } }', m: ['2', '2', '—'], hub: [['sql', 'locking-deadlocks']] },
    { tag: 'CONCEPT', n: 'Banker’s algorithm', h: 'Banker’s algorithm: only grant requests that keep the system safe',
      p: ['Dijkstra’s Banker’s algorithm treats resources like a bank’s cash. Each process declares its **Max** need; the system tracks **Allocation**, **Need = Max − Allocation** and **Available**. A state is **safe** if there is an order in which every process can obtain its remaining need from `Available`, finish, and return its allocation. A request is granted only if, after pretending to grant it, the state is still safe.',
        'Textbook example: 5 processes, resources (A, B, C), Available = (3, 3, 2). Needs are P0 (7, 4, 3), P1 (1, 2, 2), P2 (6, 0, 0), P3 (0, 1, 1), P4 (4, 3, 1). P1 fits, finishes and returns (2, 0, 0), making (5, 3, 2); then P3 → (7, 4, 3); P4 → (7, 4, 5); P0 → (7, 5, 5); P2 → (10, 5, 7). The safe sequence `<P1, P3, P4, P0, P2>` exists, so the state is safe. The Build it panel runs exactly this check. Unsafe does not mean deadlocked, only that deadlock is possible.'],
      table: [['Process', 'Allocation', 'Max', 'Need'], ['P0', '0 1 0', '7 5 3', '7 4 3'], ['P1', '2 0 0', '3 2 2', '1 2 2'], ['P2', '3 0 2', '9 0 2', '6 0 0'], ['P3', '2 1 1', '2 2 2', '0 1 1'], ['P4', '0 0 2', '4 3 3', '4 3 1']],
      c: ['key', 'Safe = some completion order exists using only Available plus what finishing processes give back.'], on: ['dead'], o: { mem: { c: ['Available (3,3,2)', 'P1 → (5,3,2) · P3 → (7,4,3) · P4 → (7,4,5)', 'P0 → (7,5,5) · P2 → (10,5,7): SAFE'], hl: [2] } }, note: 'safe sequence: P1 → P3 → P4 → P0 → P2', m: ['5', '3', '—'] },
    { tag: 'THEORY', n: 'Virtual memory', h: 'Theory: virtual memory, pages and the TLB',
      p: ['Each process sees a huge private **virtual address space** (128 TB of user space on x86-64 Linux). The kernel divides it into **pages** (usually 4 KB) and maps each used page to a **frame** of physical RAM through a per-process **page table**. The CPU’s **MMU** translates every address on the fly; a **TLB** caches recent translations, because walking a four-level page table for every load would be ruinously slow.',
        'Touch a page that is not mapped to RAM and the CPU raises a **page fault**. A **minor** fault just maps a fresh zeroed frame or one already in memory (first touch of a new heap page). A **major** fault must read the page from disk (swap or a memory-mapped file), costing a hundred microseconds or more. This lazy mapping is why `-Xmx8g` does not consume 8 GB up front, and why `-XX:+AlwaysPreTouch` exists: it touches every heap page at startup so faults do not happen during requests.'],
      c: ['key', 'Virtual addresses → page table (cached by the TLB) → physical frames. Unmapped pages fault in lazily, from RAM (minor) or disk (major).'], on: ['vm'], o: { mem: { c: ['virtual 0x7f3a_1234_5678', 'page number → page table / TLB → frame 812', 'offset within the 4 KB page unchanged'], hl: [1] } }, note: 'virtual address = page number + offset  →  frame number + offset   (TLB hit ≈ free, miss ≈ page walk)', f: [['vm', 'sched', 'good', 'per process']], m: ['—', '—', '1'] },
    { tag: 'CONCEPT', n: 'Paging vs segmentation', h: 'Paging versus segmentation, and fragmentation',
      p: ['**Segmentation** divides memory into variable-size logical segments (code, data, stack), each with a base and a limit. It matches how programs think, but variable sizes cause **external fragmentation**: free memory splits into holes too small to use, needing compaction. **Paging** uses fixed-size pages and frames, so any free frame fits any page: no external fragmentation, at the cost of **internal fragmentation** (on average half a page wasted at the end of each region).',
        'x86 once combined both (segments on top of pages); x86-64 essentially disables segmentation and relies on paging, keeping segment registers only for special uses like thread-local storage. **Huge pages** (2 MB or 1 GB) reduce page-table size and TLB misses for big heaps; the JVM supports them with `-XX:+UseLargePages` or transparent huge pages. The same fragmentation trade-off reappears inside the JVM heap, which is why collectors compact.'],
      table: [['', 'Segmentation', 'Paging'], ['Unit', 'variable-size segment', 'fixed-size page (4 KB)'], ['Address', 'segment + offset', 'page number + offset'], ['Fragmentation', 'external', 'internal (last page)'], ['Sharing / protection', 'per logical segment', 'per page'], ['Today', 'vestigial on x86-64', 'universal']],
      c: ['tip', 'External fragmentation: free memory in unusable holes. Internal fragmentation: waste inside allocated units.'], on: ['vm'], note: 'paging: any frame fits any page   ·   segmentation: holes between variable-size blocks', m: ['—', '—', '—'] },
    { tag: 'CASE', n: 'Page replacement', h: 'Case: FIFO, LRU and optimal page replacement',
      p: ['When RAM is full and a page must be loaded, the OS evicts a victim. **Optimal** (Bélády’s MIN) evicts the page used furthest in the future: unbeatable, but it needs to see the future, so it serves as the benchmark. **FIFO** evicts the oldest page, which is simple but can evict hot pages and suffers **Bélády’s anomaly**: adding frames can increase faults. **LRU** evicts the least recently used page, a good approximation of optimal; kernels use cheap approximations (the clock algorithm, active/inactive lists).',
        'On the textbook reference string `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1` with 3 frames, FIFO causes **15** faults, LRU **12** and optimal **9**; the Build it panel counts them. When the working set of running processes exceeds RAM, the system **thrashes**: it spends its time paging instead of computing. For a JVM, any swapping of the heap is disastrous, because a GC pass touches the whole heap and each major fault costs milliseconds.'],
      table: [['Policy (3 frames)', 'Faults', 'Note'], ['Optimal (MIN)', '9', 'needs the future'], ['LRU', '12', 'good, costly to track exactly'], ['FIFO', '15', 'Bélády’s anomaly possible']],
      c: ['warn', 'Never let a JVM heap swap. Size -Xmx to fit in RAM with headroom, and disable or minimise swap on JVM servers.'], on: ['vm'], bad: ['sched'], o: { mem: { c: ['FIFO: 15 faults', 'LRU: 12 faults', 'OPT: 9 faults'], hl: [1] } }, note: 'refs 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1, 3 frames: FIFO 15 · LRU 12 · OPT 9', m: ['—', '—', '12'] },
    { tag: 'BRIDGE', n: 'JVM & OS', h: 'Bridge: where these ideas show up in a Java service',
      p: ['**Scheduling**: in containers, a CPU limit of 2 is enforced by the kernel’s CFS quota; a JVM with 40 busy threads gets throttled every 100 ms period, causing latency spikes, and `availableProcessors()` reports 2 so GC and `ForkJoinPool` size themselves accordingly. **Synchronisation**: `synchronized`, `ReentrantLock` and `Semaphore` map onto these concepts; contended locks park threads through the OS (futexes on Linux).',
        '**Deadlock**: a deadlocked connection pool or two `synchronized` blocks in opposite orders show up in a thread dump. **Virtual memory**: the heap is reserved with `mmap` and committed lazily; RSS grows as pages are touched; `AlwaysPreTouch`, large pages and `vm.swappiness` tune it. Python developers know the same ideas from the GIL and multiprocessing; the Python course compares them.'],
      c: ['tip', 'Thread dump for stuck services, CPU throttling metrics for container latency, RSS vs heap for memory: the OS view explains the JVM view.'], on: ['sched', 'sync', 'vm'], note: 'container_cpu_cfs_throttled_seconds_total   ·   jstack <pid>   ·   -XX:+AlwaysPreTouch', m: ['40', '—', '—'], hub: [['py', 'threads-processes']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: share cores, protect data, avoid cycles, page wisely',
      p: ['The **scheduler** moves threads between ready, running and waiting; FCFS, SJF, round robin, priority and MLFQ trade fairness, latency and throughput. **Races** come from unprotected read-modify-write; a **mutex** gives owned exclusion, a **semaphore** counts permits, a **monitor** adds condition variables. **Deadlock** needs all four Coffman conditions; order locks, use timeouts, and detect with thread dumps. **Banker’s algorithm** grants only requests that leave a safe sequence.',
        '**Virtual memory** maps pages to frames through page tables cached by the TLB; faults load pages lazily; paging avoids external fragmentation; LRU approximates optimal replacement and thrashing means the working set does not fit. Run the Build it panel for the Banker’s check, page-fault counts and a semaphore, and the second tab for a real detected deadlock.'],
      table: [['Idea', 'Rule'], ['Scheduling', 'preemptive time slices; SJF min wait, RR fair'], ['Race', 'unprotected read-modify-write of shared state'], ['Mutex vs semaphore', 'owner + 1 holder vs N permits, no owner'], ['Deadlock', 'mutual exclusion + hold & wait + no preemption + circular wait'], ['Banker’s', 'grant only if a safe completion order remains'], ['Virtual memory', 'pages → frames, TLB, minor/major faults'], ['Replacement', 'OPT ≤ LRU ≤ FIFO (usually); thrashing']],
      c: ['key', 'Most production concurrency and memory incidents are these textbook ideas in disguise.'], on: ['sched', 'sync', 'dead', 'vm'], note: 'schedule · synchronise · avoid cycles · page', m: ['—', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.util.*;
import java.util.concurrent.Semaphore;

public class Main {
    // Banker's safety check: returns a safe sequence, or null if the state is unsafe.
    static List<String> safeSequence(int[] available, int[][] max, int[][] alloc) {
        int n = max.length, m = available.length;
        int[] work = available.clone();
        boolean[] done = new boolean[n];
        List<String> order = new ArrayList<>();
        boolean progress = true;
        while (progress) {
            progress = false;
            for (int p = 0; p < n; p++) {
                if (done[p]) continue;
                boolean fits = true;
                for (int r = 0; r < m; r++) if (max[p][r] - alloc[p][r] > work[r]) fits = false;
                if (fits) {
                    for (int r = 0; r < m; r++) work[r] += alloc[p][r];   // it finishes and gives back
                    done[p] = true;
                    order.add("P" + p);
                    progress = true;
                }
            }
        }
        return order.size() == n ? order : null;
    }

    static int faults(int[] refs, int frames, String policy) {
        List<Integer> mem = new ArrayList<>();          // FIFO: arrival order; LRU: recency order
        int count = 0;
        for (int i = 0; i < refs.length; i++) {
            int page = refs[i];
            if (mem.contains(page)) {
                if (policy.equals("LRU")) { mem.remove(Integer.valueOf(page)); mem.add(page); }
                continue;
            }
            count++;
            if (mem.size() == frames) {
                if (policy.equals("OPT")) mem.remove(Integer.valueOf(furthest(mem, refs, i)));
                else mem.remove(0);
            }
            mem.add(page);
        }
        return count;
    }

    static int furthest(List<Integer> mem, int[] refs, int now) {
        int victim = mem.get(0), best = -1;
        for (int page : mem) {
            int next = Integer.MAX_VALUE;
            for (int j = now + 1; j < refs.length; j++) if (refs[j] == page) { next = j; break; }
            if (next > best) { best = next; victim = page; }
        }
        return victim;
    }

    public static void main(String[] args) throws InterruptedException {
        int[] available = {3, 3, 2};
        int[][] max   = {{7, 5, 3}, {3, 2, 2}, {9, 0, 2}, {2, 2, 2}, {4, 3, 3}};
        int[][] alloc = {{0, 1, 0}, {2, 0, 0}, {3, 0, 2}, {2, 1, 1}, {0, 0, 2}};
        System.out.println("safe sequence: " + safeSequence(available, max, alloc));
        System.out.println("with only (2,1,0) available: " + safeSequence(new int[] {2, 1, 0}, max, alloc));

        int[] refs = {7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1};
        for (String p : List.of("FIFO", "LRU", "OPT")) {
            System.out.println(p + " page faults with 3 frames: " + faults(refs, 3, p));
        }
        int[] belady = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};
        System.out.println("Belady: FIFO 3 frames = " + faults(belady, 3, "FIFO") + ", 4 frames = " + faults(belady, 4, "FIFO"));

        Semaphore slots = new Semaphore(2);
        System.out.println("tryAcquire: " + slots.tryAcquire() + " " + slots.tryAcquire() + " " + slots.tryAcquire()
                + ", permits left " + slots.availablePermits());
        slots.release();
        System.out.println("after release: " + slots.availablePermits());
    }
}`, out: `safe sequence: [P1, P3, P4, P0, P2]
with only (2,1,0) available: null
FIFO page faults with 3 frames: 15
LRU page faults with 3 frames: 12
OPT page faults with 3 frames: 9
Belady: FIFO 3 frames = 9, 4 frames = 10
tryAcquire: true true false, permits left 0
after release: 1` },
  codes: [
    { title: 'JAVA', name: 'Deadlock.java', noviz: true, local: 'needs real platform threads and ThreadMXBean deadlock detection', note: 'Two threads lock A and B in opposite orders. A latch makes sure each holds its first lock before trying the second, so the deadlock is certain; the JVM’s ThreadMXBean then finds the cycle.', src: `import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.lang.management.ThreadMXBean;
import java.util.Arrays;
import java.util.concurrent.CountDownLatch;

public class Deadlock {
    public static void main(String[] args) throws InterruptedException {
        Object a = new Object(), b = new Object();
        CountDownLatch bothHoldOne = new CountDownLatch(2);

        Thread t1 = new Thread(() -> {
            synchronized (a) {
                bothHoldOne.countDown();
                await(bothHoldOne);
                synchronized (b) { System.out.println("t1 got both"); }
            }
        }, "transfer-A-to-B");
        Thread t2 = new Thread(() -> {
            synchronized (b) {
                bothHoldOne.countDown();
                await(bothHoldOne);
                synchronized (a) { System.out.println("t2 got both"); }
            }
        }, "transfer-B-to-A");
        t1.setDaemon(true);   // let the JVM exit although they never finish
        t2.setDaemon(true);
        t1.start();
        t2.start();

        ThreadMXBean mx = ManagementFactory.getThreadMXBean();
        long[] ids = null;
        for (int i = 0; i < 200 && ids == null; i++) { Thread.sleep(10); ids = mx.findDeadlockedThreads(); }
        System.out.println("deadlocked threads: " + (ids == null ? 0 : ids.length));
        if (ids != null) {
            String[] names = Arrays.stream(mx.getThreadInfo(ids)).map(ThreadInfo::getThreadName).sorted().toArray(String[]::new);
            System.out.println("names: " + String.join(", ", names));
            System.out.println("state: " + t1.getState() + " / " + t2.getState());
        }
    }

    static void await(CountDownLatch l) {
        try { l.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}`, out: `deadlocked threads: 2
names: transfer-A-to-B, transfer-B-to-A
state: BLOCKED / BLOCKED` },
  ],
  quiz: [
    ['Which scheduling algorithm minimises average waiting time when burst lengths are known?', ['FCFS', 'Shortest job first', 'Round robin'], 1, 'Running short jobs first reduces the total time others wait.'],
    ['What distinguishes a mutex from a counting semaphore?', ['A mutex has an owner and one holder; a semaphore has N permits and no owner', 'A semaphore is faster', 'They are identical'], 0, 'Use a mutex for critical sections and a semaphore to limit concurrency.'],
    ['Which Coffman condition does a global lock ordering break?', ['Mutual exclusion', 'No preemption', 'Circular wait'], 2, 'If every thread acquires locks in the same order, no cycle can form.'],
  ],
  cheat: ['States: new → ready ⇄ running → waiting → ready → terminated; preemptive time slices.', 'FCFS (convoy), SJF (min avg wait, starvation), RR (fair), priority + aging, MLFQ; Linux CFS → EEVDF.', 'Java: RUNNABLE, BLOCKED (monitor), WAITING, TIMED_WAITING; priorities are hints.', 'Race = unprotected read-modify-write; critical section needs mutual exclusion + visibility.', 'Mutex (owner, 1) vs Semaphore (N permits, no owner) vs monitor (lock + wait/notify).', 'Deadlock = mutual exclusion + hold & wait + no preemption + circular wait; order locks, tryLock, jstack.', 'Banker’s: Need = Max − Alloc; safe if a completion order exists from Available.', 'Paging 4 KB + page tables + TLB; minor vs major faults; OPT ≤ LRU ≤ FIFO; thrashing; never swap a heap.'],
}),
'networking-basics': lesson({
  min: 25,
  learn: ['Map the OSI and TCP/IP layers and say which layer a Java API works at', 'Explain IPv4/IPv6 addresses, CIDR, ports and what identifies a TCP connection', 'Contrast TCP and UDP and describe the TCP handshake and teardown', 'Describe DNS resolution and the JVM’s DNS cache', 'Explain what TLS adds and how Java trusts certificates', 'Write a socket client/server and an `HttpClient` call with timeouts, and read common network exceptions'],
  met: ['Layers', 'Round trips', 'Ports'],
  boxes: [['app', 'Application', 'globe', 'HTTP, DNS, your code'], ['tls', 'TLS', 'lock', 'encryption, identity'], ['tcp', 'TCP / UDP', 'route', 'ports, reliability'], ['ip', 'IP', 'graph', 'addresses, routing']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE HTTPS CALL', c: ['DNS: api.example.com → 93.184.215.14', 'TCP: SYN · SYN-ACK · ACK', 'TLS 1.3 handshake → HTTP request'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What happens between `client.send(request)` and the response?',
      p: ['A Java service calls `https://api.example.com/orders/42`. Before a single byte of JSON comes back, the JVM asks **DNS** for the server’s IP address, opens a **TCP** connection with a three-way handshake, negotiates **TLS** to encrypt it and verify the server’s identity, then sends an **HTTP** request. Each step costs at least one network round trip, and each can fail with its own exception.',
        'Backend interviews and production incidents both live here: “what happens when you type a URL?”, TCP vs UDP, why a call hangs forever, `UnknownHostException`, `Connection refused`, `PKIX path building failed`. The REST and Docker courses cover HTTP and container networking in depth; this lesson builds the layer model and the Java APIs that sit on each layer.'],
      c: ['key', 'An HTTPS call is DNS lookup + TCP handshake + TLS handshake + HTTP exchange. Each layer adds latency and failure modes.'], on: ['app', 'tls', 'tcp', 'ip'], note: 'HttpClient.send(GET https://api.example.com/orders/42)  →  DNS · TCP · TLS · HTTP', f: [['app', 'tls', 'good', 'request'], ['tls', 'tcp', 'good', 'encrypted'], ['tcp', 'ip', 'good', 'segments']], m: ['4', '3', '443'], hub: [['rest', 'client-server']] },
    { tag: 'THEORY', n: 'Layers', h: 'Theory: the OSI and TCP/IP layer models',
      p: ['Networking is built in **layers**, each using the one below and serving the one above. The **OSI model** names seven: physical, data link, network, transport, session, presentation, application. The Internet actually runs the simpler **TCP/IP model** with four: **link** (Ethernet, Wi-Fi), **internet** (IP), **transport** (TCP, UDP) and **application** (HTTP, DNS, SMTP, gRPC). TLS sits between transport and application.',
        'Sending data **encapsulates** it: your HTTP bytes become the payload of a TCP **segment**, which becomes the payload of an IP **packet**, which becomes the payload of an Ethernet **frame**. Routers look only at IP headers; switches only at Ethernet headers; load balancers work at layer 4 (TCP) or layer 7 (HTTP). Java APIs map onto layers too: `Socket` is layer 4, `HttpClient` layer 7.'],
      table: [['OSI layer', 'TCP/IP layer', 'Examples', 'Java API'], ['7 Application (+6, 5)', 'Application', 'HTTP, DNS, SMTP, gRPC', '`HttpClient`, `InetAddress`'], ['— (between 4 and 7)', '—', 'TLS', '`SSLSocket`, `SSLContext`'], ['4 Transport', 'Transport', 'TCP, UDP, QUIC', '`Socket`, `DatagramSocket`'], ['3 Network', 'Internet', 'IPv4, IPv6, ICMP', '`InetAddress`, `NetworkInterface`'], ['2 Data link / 1 Physical', 'Link', 'Ethernet, Wi-Fi', '— (OS and drivers)']],
      c: ['tip', '“L4 load balancer” routes TCP connections; “L7” understands HTTP paths and headers. Same layer numbers as OSI.'], on: ['app', 'tcp', 'ip'], o: { mem: { c: ['HTTP bytes', '→ TCP segment (ports) → IP packet (addresses)', '→ Ethernet frame (MAC addresses)'], hl: [1] } }, note: 'frame[ packet[ segment[ TLS record[ HTTP request ] ] ] ]', m: ['4', '—', '—'], hub: [['docker', 'net-basics']] },
    { tag: 'CONCEPT', n: 'Addresses & ports', h: 'IP addresses, CIDR and ports',
      p: ['An **IPv4** address is 32 bits written as four bytes: `192.168.1.10`. **CIDR** notation `10.0.0.0/8` means “the first 8 bits are fixed”: 2²⁴ addresses. Private ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) are not routed on the Internet; `127.0.0.1` is **loopback**. IPv4’s 4.3 billion addresses ran out, hence NAT and **IPv6**: 128 bits written in hex groups, `::1` for loopback. Java’s `InetAddress` has subclasses `Inet4Address` and `Inet6Address`.',
        'An IP address finds a machine; a 16-bit **port** (0–65,535) finds a process on it. Servers listen on well-known ports (80 HTTP, 443 HTTPS, 5432 PostgreSQL, 8080 a typical Spring Boot app); clients get a random **ephemeral port** (Linux: 32768–60999). A TCP connection is identified by the **4-tuple** (client IP, client port, server IP, server port), so one server port can serve thousands of connections.'],
      table: [['Range / port', 'Meaning'], ['`127.0.0.0/8`, `::1`', 'loopback (this machine)'], ['`10/8`, `172.16/12`, `192.168/16`', 'private networks'], ['0 – 1023', 'well-known (need privileges on Unix)'], ['80 / 443', 'HTTP / HTTPS'], ['8080', 'common app-server default (Spring Boot, Tomcat)'], ['32768 – 60999', 'Linux ephemeral client ports']],
      c: ['key', 'IP finds the host, the port finds the process, and the 4-tuple identifies one connection.'], on: ['ip', 'tcp'], o: { mem: { c: ['client 10.0.0.5:54012', '→ server 93.184.215.14:443', '4-tuple = one TCP connection'], hl: [2] } }, note: 'new InetSocketAddress("api.example.com", 443)   ·   10.0.0.0/8 = 16,777,216 addresses', m: ['4', '1', '65,536'] },
    { tag: 'CONCEPT', n: 'TCP', h: 'TCP: a reliable, ordered byte stream over an unreliable network',
      p: ['IP delivers packets **best effort**: they can be lost, duplicated or reordered. **TCP** builds a reliable connection on top. It starts with the **three-way handshake**: client sends `SYN`, server answers `SYN-ACK`, client sends `ACK`, one round trip before any data. Every byte gets a **sequence number**; the receiver acknowledges what arrived, and the sender retransmits what was not acknowledged. The application sees an ordered **byte stream**, not messages.',
        '**Flow control** (the receive window) stops a fast sender from overrunning a slow reader; **congestion control** (slow start, CUBIC, BBR) backs off when the network is congested, which is why a new connection starts slowly. Closing uses `FIN`/`ACK` in each direction, and the side that closes first keeps the 4-tuple in **TIME_WAIT** for up to a few minutes. Because the stream has no message boundaries, protocols must frame messages themselves: HTTP uses headers and `Content-Length`.'],
      c: ['warn', 'TCP is a byte stream: one `write` of 100 bytes may arrive as several `read`s. Always loop until you have a full message.'], on: ['tcp'], o: { mem: { c: ['SYN →', '← SYN-ACK', 'ACK → (connection open after 1 RTT)'], hl: [1] } }, note: 'SYN → · ← SYN-ACK · ACK →   …data…   FIN → · ← ACK · ← FIN · ACK →  (TIME_WAIT)', m: ['4', '1', '—'], hub: [['rest', 'dns-tcp-tls']] },
    { tag: 'CONCEPT', n: 'UDP', h: 'UDP: datagrams, no promises',
      p: ['**UDP** sends independent **datagrams**: no connection, no handshake, no acknowledgements, no ordering, no retransmission, no congestion control. Each datagram arrives whole or not at all (up to about 65 KB, in practice under ~1,400 bytes to avoid fragmentation). The header is just 8 bytes: ports, length, checksum. What you gain is latency and control.',
        'It suits traffic where a late packet is useless or the application handles loss itself: **DNS** queries (one small request, one answer, retry on timeout), voice and video calls, online games, metrics (StatsD), and **QUIC**, the transport under **HTTP/3**, which reimplements reliability and encryption over UDP to avoid TCP’s head-of-line blocking. In Java, `DatagramSocket` and `DatagramPacket` send and receive UDP; `DatagramChannel` is the NIO version.'],
      c: ['tip', 'UDP means you own loss, ordering and congestion. Use it when latency beats completeness or you build a protocol like QUIC on top.'], on: ['tcp'], o: { mem: { c: ['no handshake', 'each datagram: whole or lost', 'DNS, video, games, QUIC/HTTP/3'], hl: [1] } }, note: 'socket.send(new DatagramPacket(data, data.length, address, 53));   // one datagram, maybe lost', m: ['4', '0', '53'] },
    { tag: 'TRADE-OFF', n: 'TCP vs UDP', h: 'TCP versus UDP',
      p: ['Pick TCP when every byte must arrive in order and you prefer simplicity: HTTP/1.1 and HTTP/2, database protocols (JDBC drivers), Kafka, SSH, SMTP, gRPC. Its costs are the handshake latency, head-of-line blocking (one lost segment stalls everything behind it) and per-connection state on both ends.',
        'Pick UDP when low latency and independence matter more than completeness, when messages are small and idempotent (DNS), or when multicast is needed. Modern protocols blur the line: QUIC gives TCP-like reliability per stream with faster handshakes (0-RTT or 1-RTT including TLS), which is why HTTP/3 uses it. Java’s `HttpClient` speaks HTTP/1.1 and HTTP/2; HTTP/3 support is being added in recent JDKs.'],
      table: [['', 'TCP', 'UDP'], ['Connection', 'yes, 3-way handshake', 'no'], ['Reliability / order', 'retransmits, in order', 'none'], ['Boundaries', 'byte stream', 'datagrams'], ['Flow / congestion control', 'yes', 'no (application’s job)'], ['Header', '20–60 bytes', '8 bytes'], ['Used by', 'HTTP/1–2, JDBC, Kafka, SSH', 'DNS, VoIP, games, QUIC (HTTP/3)'], ['Java', '`Socket`, `ServerSocket`, `SocketChannel`', '`DatagramSocket`, `DatagramChannel`']],
      c: ['key', 'TCP: reliable ordered stream, higher latency. UDP: fast independent datagrams, no guarantees.'], on: ['tcp'], note: 'TCP for correctness · UDP for latency · QUIC = reliability over UDP', m: ['4', '1', '—'] },
    { tag: 'CONCEPT', n: 'DNS', h: 'DNS: names to addresses, with caches everywhere',
      p: ['**DNS** maps names to records. Your OS asks a **recursive resolver** (from your ISP, a cloud VPC, or 8.8.8.8), which, if it has no cached answer, asks a **root** server, then the **TLD** server for `.com`, then the domain’s **authoritative** server. Records include **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail), **TXT** and **SRV**. Each answer carries a **TTL** saying how long it may be cached. Queries normally use UDP port 53.',
        'Java resolves names through `InetAddress.getByName`, which the `HttpClient`, JDBC drivers and `Socket` all call. The JVM keeps its **own cache**: successful lookups for 30 seconds by default (`networkaddress.cache.ttl`), failures for 10 seconds. Very old setups with a security manager cached forever, which broke failover when an IP changed. In Kubernetes, service names like `orders.default.svc.cluster.local` are resolved by CoreDNS.'],
      c: ['warn', 'The JVM caches DNS answers itself. Tune `networkaddress.cache.ttl` (in java.security or via Security.setProperty) when IPs change during failover.'], on: ['app'], o: { mem: { c: ['resolver → root → .com TLD → authoritative', 'A api.example.com 93.184.215.14 TTL 300', 'JVM cache: 30 s by default'], hl: [1] } }, note: 'InetAddress.getByName("api.example.com")   // OS resolver + JVM cache (networkaddress.cache.ttl)', m: ['4', '1', '53'], hub: [['rest', 'dns-tcp-tls']] },
    { tag: 'CONCEPT', n: 'TLS', h: 'TLS: encryption, integrity and identity',
      p: ['**TLS** turns a TCP connection into a secure channel. The handshake agrees on keys using ephemeral Diffie–Hellman (so past traffic stays safe if a key leaks later: **forward secrecy**), and the server proves its identity with a **certificate** signed by a **certificate authority** the client trusts. Afterwards every record is encrypted and authenticated (AES-GCM or ChaCha20-Poly1305). **TLS 1.3** (in Java since 11, JEP 332) needs one round trip, versus two for TLS 1.2.',
        'Java trusts the CA certificates in the JDK’s **truststore** (`$JAVA_HOME/lib/security/cacerts`). An internal service signed by a company CA fails with `SSLHandshakeException: PKIX path building failed` until you add that CA to a truststore (`keytool -importcert`) or configure an `SSLContext`. The client also checks that the certificate’s name matches the host (**hostname verification**) and sends the host name in **SNI**. Never “fix” errors by trusting all certificates.'],
      c: ['warn', 'PKIX path building failed = Java does not trust the certificate chain. Import the right CA; never install a trust-all TrustManager.'], on: ['tls'], v: 'Java 11: TLS 1.3', o: { mem: { c: ['ClientHello (key share, SNI)', 'ServerHello + certificate + Finished', 'encrypted HTTP after 1 RTT (TLS 1.3)'], hl: [1] } }, note: 'keytool -importcert -alias corp-ca -file corp-ca.pem -keystore truststore.p12   ;   -Djavax.net.ssl.trustStore=truststore.p12', m: ['4', '1', '443'], hub: [['rest', 'dns-tcp-tls']] },
    { tag: 'CODE', n: 'Sockets', h: 'Sockets in Java: `ServerSocket`, `Socket` and streams',
      p: ['A server binds a `ServerSocket` to a port and calls `accept()`, which blocks until a client connects and returns a `Socket` for that connection. A client creates a `Socket` and connects to host and port. Each `Socket` gives an `InputStream` and an `OutputStream`: the TCP byte stream. Wrap them for text (`BufferedReader`, `PrintWriter` with an explicit UTF-8 charset) and close them with try-with-resources.',
        'Always set timeouts: `socket.connect(address, 2_000)` bounds the handshake and `socket.setSoTimeout(5_000)` bounds each `read`, which otherwise blocks forever. A blocking server needs a thread per connection; virtual threads (Java 21) make that style cheap again, and NIO selectors or Netty handle many connections per thread. The second Build it tab runs an echo server and client over loopback.'],
      c: ['tip', 'Port 0 asks the OS for any free port: `new ServerSocket(0)` is the standard trick in tests.'], on: ['tcp', 'app'], o: { mem: { c: ['server: new ServerSocket(port).accept()', 'client: new Socket().connect(addr, 2000)', 'streams: bytes both ways'], hl: [1] } }, note: 'try (Socket s = new Socket()) { s.connect(new InetSocketAddress(host, 8080), 2_000); s.setSoTimeout(5_000); … }', m: ['4', '1', '8080'] },
    { tag: 'CODE', n: 'HttpClient', h: '`java.net.http.HttpClient`: HTTP/1.1 and HTTP/2 with timeouts',
      p: ['Java 11 (JEP 321) added `HttpClient`, replacing the awkward `HttpURLConnection`. Build one client and reuse it: it pools connections, negotiates HTTP/2 over TLS (ALPN), and supports synchronous `send` and asynchronous `sendAsync` returning a `CompletableFuture`. Set a `connectTimeout` on the client and a `timeout` on each request; the request timeout covers waiting for the response headers.',
        '`HttpRequest.newBuilder(URI.create(url)).header("Accept", "application/json").timeout(Duration.ofSeconds(5)).GET().build()` then `client.send(request, BodyHandlers.ofString())` returns an `HttpResponse<String>` with `statusCode()`, `headers()` and `body()`. A 404 or 500 is a normal response, not an exception; exceptions mean the exchange itself failed. Spring’s `RestClient`/`WebClient` and OkHttp are alternatives covered later.'],
      c: ['key', 'Reuse one HttpClient, set connect and request timeouts, and check statusCode(): HTTP errors are not exceptions.'], on: ['app', 'tls'], v: 'Java 11: HttpClient', note: 'HttpResponse<String> r = client.send(HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(5)).build(), BodyHandlers.ofString());', m: ['4', '3', '443'], hub: [['rest', 'client-server']] },
    { tag: 'PROBLEM', n: 'Timeouts & pools', h: 'Problem: the call that hangs forever',
      p: ['A plain `Socket` read, `HttpURLConnection` without timeouts, and many JDBC drivers wait **forever** by default. When a downstream service stalls, every request thread that calls it blocks, the pool fills, and your service stops answering too: a **cascading failure**. Every network call needs a connect timeout and a read/response timeout chosen from the downstream’s latency budget.',
        'Connection setup is expensive (DNS + TCP + TLS can be 3 round trips, tens of milliseconds across regions), so clients **pool** connections and reuse them (HTTP keep-alive, JDBC pools such as HikariCP). Opening a new connection per request also burns **ephemeral ports**: each closed connection sits in TIME_WAIT, and a busy client can run out of its ~28,000 ports, failing with `BindException: Address already in use` or `Cannot assign requested address`.'],
      c: ['warn', 'No timeout = an infinite timeout. Set connect and read timeouts on every client, and pool connections instead of opening one per call.'], bad: ['tcp'], o: { mem: { c: ['downstream stalls', 'threads block on read() with no timeout', 'pool exhausted → your service stalls too'], hl: [2] } }, note: 'HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()   // + request.timeout(…)', m: ['4', '3', '28k'] },
    { tag: 'CASE', n: 'Exceptions', h: 'Case: reading network exceptions like a diagnosis',
      p: ['Each layer fails differently, and the exception names the layer. `UnknownHostException`: DNS could not resolve the name (typo, wrong DNS server, missing Kubernetes service). `ConnectException: Connection refused`: the host answered but nothing listens on that port (service down, wrong port, bound to `127.0.0.1` only). `SocketTimeoutException: Connect timed out`: no answer at all, often a firewall or security group silently dropping packets.',
        '`SocketTimeoutException: Read timed out`: connected, but the server did not respond in time. `SSLHandshakeException: PKIX path building failed`: untrusted certificate; `No subject alternative names matching`: wrong host name. `Connection reset`: the peer closed abruptly (crash, proxy idle timeout). Reproduce from the same host with `dig`/`nslookup`, `nc -vz host port`, `curl -v` and `openssl s_client -connect host:443`.'],
      table: [['Exception', 'Layer', 'Usual cause'], ['`UnknownHostException`', 'DNS', 'bad name, DNS config'], ['`ConnectException: Connection refused`', 'TCP', 'nothing listening on that port'], ['`SocketTimeoutException: Connect timed out`', 'IP/TCP', 'firewall dropping packets'], ['`SocketTimeoutException: Read timed out`', 'application', 'slow server'], ['`SSLHandshakeException: PKIX …`', 'TLS', 'untrusted CA'], ['`SocketException: Connection reset`', 'TCP', 'peer or proxy closed abruptly']],
      c: ['tip', 'Refused means a host said no; timed out means nobody answered. That one distinction saves hours.'], bad: ['ip', 'tcp'], note: 'nc -vz orders 8080   ·   curl -v https://api.example.com   ·   openssl s_client -connect api.example.com:443', m: ['4', '—', '—'] },
    { tag: 'BRIDGE', n: 'Containers', h: 'Bridge: localhost is not what you think in containers',
      p: ['Inside a container, `localhost` is the container itself, so a Spring Boot app connecting to `localhost:5432` will not find a PostgreSQL container running beside it; use the service name (`db:5432` in Docker Compose, a Kubernetes Service DNS name). A server bound to `127.0.0.1` inside a container is unreachable from outside; bind to `0.0.0.0` (Spring Boot does by default) and publish the port.',
        'Kubernetes adds layers of indirection: Services get virtual IPs and DNS names, kube-proxy or eBPF routes connections to pods, and Ingresses or gateways terminate TLS at layer 7. The Docker course explains these networks in depth; for Java code the rules are the same: resolve names, set timeouts, and read the exception to find the failing layer.'],
      c: ['tip', 'In containers, call other services by their service name, and bind servers to 0.0.0.0.'], on: ['app', 'ip'], note: 'spring.datasource.url=jdbc:postgresql://db:5432/app   // not localhost inside Docker Compose', m: ['4', '—', '5432'], hub: [['docker', 'net-basics']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: DNS, TCP, TLS, then your protocol',
      p: ['The **TCP/IP stack** has link, internet (IP), transport (TCP/UDP) and application layers, with TLS between transport and application; data is encapsulated layer by layer. **IP addresses** find hosts (IPv4 32-bit, IPv6 128-bit, CIDR ranges), **ports** find processes, and a 4-tuple identifies a TCP connection. **TCP** gives a reliable ordered byte stream after a handshake; **UDP** gives fast, unreliable datagrams.',
        '**DNS** maps names to addresses with TTL caches, including the JVM’s own. **TLS** encrypts and authenticates using certificates trusted through the JDK truststore. In Java, use `Socket`/`ServerSocket` for raw TCP, `DatagramSocket` for UDP and `HttpClient` for HTTP, always with timeouts. Run the Build it panel for URI parsing, address maths and a raw HTTP request, and the second tab for a loopback echo server.'],
      table: [['Idea', 'Rule'], ['Layers', 'link · IP · TCP/UDP · (TLS) · application'], ['Addressing', 'IP finds host, port finds process, 4-tuple = connection'], ['TCP', 'handshake, reliable ordered stream, no message boundaries'], ['UDP', 'datagrams, no guarantees: DNS, media, QUIC'], ['DNS', 'A/AAAA/CNAME, TTL, JVM cache 30 s'], ['TLS', 'certificates + truststore; TLS 1.3 in Java 11+'], ['Java', 'timeouts on every call; reuse HttpClient']],
      c: ['key', 'Name → address → connection → secure channel → request: know which step failed and you know where to look.'], on: ['app', 'tls', 'tcp', 'ip'], note: 'DNS → TCP → TLS → HTTP   ·   timeouts everywhere', m: ['4', '3', '443'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;

public class Main {
    static int toInt(byte[] ip) {
        return (ip[0] & 0xFF) << 24 | (ip[1] & 0xFF) << 16 | (ip[2] & 0xFF) << 8 | (ip[3] & 0xFF);
    }

    static boolean inCidr(String ip, String cidr) throws UnknownHostException {
        String[] parts = cidr.split("/");
        int bits = Integer.parseInt(parts[1]);
        int mask = bits == 0 ? 0 : -1 << (32 - bits);
        int net = toInt(InetAddress.getByName(parts[0]).getAddress());
        int addr = toInt(InetAddress.getByName(ip).getAddress());
        return (addr & mask) == (net & mask);
    }

    public static void main(String[] args) throws Exception {
        URI uri = URI.create("https://api.example.com/orders/42?expand=items#top");
        System.out.println("scheme=" + uri.getScheme() + " host=" + uri.getHost() + " port=" + uri.getPort()
                + " path=" + uri.getPath() + " query=" + uri.getQuery() + " fragment=" + uri.getFragment());
        int port = uri.getPort() != -1 ? uri.getPort() : uri.getScheme().equals("https") ? 443 : 80;
        System.out.println("effective port: " + port);

        // Literal addresses are parsed locally: no DNS lookup happens.
        InetAddress loop = InetAddress.getByName("127.0.0.1");
        InetAddress v6 = InetAddress.getByName("::1");
        System.out.println("127.0.0.1 loopback? " + loop.isLoopbackAddress() + ", IPv4? " + (loop instanceof Inet4Address));
        System.out.println("::1 loopback? " + v6.isLoopbackAddress() + ", bytes: " + v6.getAddress().length);
        System.out.println("10.42.7.1 private? " + InetAddress.getByName("10.42.7.1").isSiteLocalAddress());

        System.out.println("10.42.7.1 in 10.0.0.0/8? " + inCidr("10.42.7.1", "10.0.0.0/8"));
        System.out.println("192.168.2.9 in 192.168.1.0/24? " + inCidr("192.168.2.9", "192.168.1.0/24"));
        System.out.println("addresses in a /8: " + (1L << (32 - 8)) + ", in a /24: " + (1L << (32 - 24)));

        String request = "GET " + uri.getRawPath() + "?" + uri.getRawQuery() + " HTTP/1.1\\r\\n"
                + "Host: " + uri.getHost() + "\\r\\n"
                + "Accept: application/json\\r\\n"
                + "Connection: close\\r\\n\\r\\n";
        System.out.print(request.replace("\\r\\n", "\\\\r\\\\n\\n"));
        System.out.println("request bytes: " + request.length());
    }
}`, out: `scheme=https host=api.example.com port=-1 path=/orders/42 query=expand=items fragment=top
effective port: 443
127.0.0.1 loopback? true, IPv4? true
::1 loopback? true, bytes: 16
10.42.7.1 private? true
10.42.7.1 in 10.0.0.0/8? true
192.168.2.9 in 192.168.1.0/24? false
addresses in a /8: 16777216, in a /24: 256
GET /orders/42?expand=items HTTP/1.1\\r\\n
Host: api.example.com\\r\\n
Accept: application/json\\r\\n
Connection: close\\r\\n
\\r\\n
request bytes: 108` },
  codes: [
    { title: 'JAVA', name: 'Echo.java', noviz: true, local: 'opens real TCP sockets on the loopback interface', note: 'A tiny TCP echo server on an OS-chosen port and a client that talks to it over loopback. Note the timeouts on both connect and read.', src: `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

public class Echo {
    public static void main(String[] args) throws Exception {
        try (ServerSocket server = new ServerSocket(0)) {           // port 0: any free port
            int port = server.getLocalPort();
            Thread serverThread = new Thread(() -> {
                try (Socket conn = server.accept();
                     BufferedReader in = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
                     PrintWriter out = new PrintWriter(conn.getOutputStream(), true, StandardCharsets.UTF_8)) {
                    String line;
                    while ((line = in.readLine()) != null) out.println("echo: " + line.toUpperCase());
                } catch (Exception e) {
                    System.out.println("server error: " + e);
                }
            });
            serverThread.start();

            try (Socket client = new Socket()) {
                client.connect(new InetSocketAddress("127.0.0.1", port), 2_000);   // connect timeout
                client.setSoTimeout(5_000);                                          // read timeout
                PrintWriter out = new PrintWriter(client.getOutputStream(), true, StandardCharsets.UTF_8);
                BufferedReader in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
                for (String msg : new String[] {"hello", "tcp is a byte stream"}) {
                    out.println(msg);
                    System.out.println(in.readLine());
                }
                System.out.println("ephemeral server port above 1023? " + (port > 1023));
                System.out.println("client local port differs from server port? " + (client.getLocalPort() != port));
            }
            serverThread.join();
        }
        System.out.println("closed");
    }
}`, out: `echo: HELLO
echo: TCP IS A BYTE STREAM
ephemeral server port above 1023? true
client local port differs from server port? true
closed` },
  ],
  quiz: [
    ['Which layer does `java.net.Socket` work at?', ['Application (HTTP)', 'Transport (TCP)', 'Link (Ethernet)'], 1, 'Socket gives a TCP byte stream; HttpClient works at the application layer.'],
    ['`ConnectException: Connection refused` most likely means…', ['DNS failed', 'The host is reachable but nothing listens on that port', 'The certificate is untrusted'], 1, 'Refused = an active rejection; a timeout means no answer at all.'],
    ['Why does DNS usually use UDP?', ['UDP is encrypted', 'Queries are small, independent and retried on timeout, so a handshake would only add latency', 'TCP cannot carry names'], 1, 'One small question, one answer; DNS falls back to TCP for large responses.'],
  ],
  cheat: ['TCP/IP: link · IP · TCP/UDP · (TLS) · application; OSI has 7 layers.', 'IPv4 32-bit, IPv6 128-bit; CIDR /n fixes n bits; 127.0.0.1, ::1 loopback; 10/8, 172.16/12, 192.168/16 private.', 'Port 16-bit: 80, 443, 8080; ephemeral 32768–60999; connection = 4-tuple.', 'TCP: SYN, SYN-ACK, ACK; reliable ordered byte stream; TIME_WAIT. UDP: datagrams, no guarantees.', 'DNS: A/AAAA/CNAME/MX, TTL; JVM cache networkaddress.cache.ttl (30 s).', 'TLS: certs + cacerts truststore; PKIX error = untrusted CA; TLS 1.3 since Java 11.', 'Socket.connect(addr, timeout) + setSoTimeout; HttpClient (11) with connectTimeout + request timeout.', 'Refused = nothing listening; timed out = dropped/slow; UnknownHost = DNS; in containers use service names.'],
}),
'paradigms-sdlc': lesson({
  min: 25,
  learn: ['Contrast procedural, object-oriented and functional programming, and the imperative vs declarative split', 'Write the same Java task in all three styles and say when each fits', 'Name the SDLC phases and compare waterfall, V-model, iterative and agile models', 'Describe Scrum’s roles, events and artifacts, and Kanban’s WIP limits', 'Write requirements: functional vs non-functional, user stories with acceptance criteria', 'Record a decision as an Architecture Decision Record (ADR)'],
  met: ['Paradigms', 'Phases', 'Decisions'],
  boxes: [['proc', 'Procedural', 'code', 'steps on data'], ['oo', 'Object-oriented', 'layers', 'objects + messages'], ['fp', 'Functional', 'filter', 'pure functions'], ['sdlc', 'SDLC', 'route', 'how software ships']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE TASK, THREE STYLES', c: ['loop + mutable total', 'order.total() polymorphism', 'stream().map().reduce()'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Same task, three styles: which is “right”?',
      p: ['Compute the revenue of paid orders. A **procedural** programmer writes a loop with a running total. An **object-oriented** programmer asks each `Order` for its `total()` and lets subclasses decide how discounts work. A **functional** programmer writes `orders.stream().filter(Order::paid).mapToLong(Order::total).sum()`. All three are valid Java, and modern Java code mixes them in the same class.',
        'Paradigms are ways of organising thought: what is the unit of code, where does state live, how does change happen. The second half of this lesson zooms out from code to process: how teams decide what to build (requirements), in what rhythm (SDLC models, Scrum, Kanban) and how they remember why (ADRs). Interviews ask both: “what is functional programming?” and “describe your team’s development process”.'],
      c: ['key', 'Java is multi-paradigm: procedural inside methods, object-oriented in structure, functional in data pipelines.'], on: ['proc', 'oo', 'fp'], note: 'for (Order o : orders) if (o.paid()) sum += o.total();   ≡   orders.stream().filter(Order::paid).mapToLong(Order::total).sum()', m: ['3', '6', '1'] },
    { tag: 'THEORY', n: 'Paradigm map', h: 'Theory: imperative versus declarative',
      p: ['**Imperative** code says **how**: a sequence of statements that change state (`sum += x`). Procedural and object-oriented programming are imperative. **Declarative** code says **what**: the result you want, leaving the steps to the runtime. SQL (`SELECT SUM(total) FROM orders WHERE paid`), regular expressions, HTML, build files and functional pipelines are declarative.',
        'Most languages are multi-paradigm. C is procedural; Smalltalk is purely object-oriented; Haskell is purely functional; Java started object-oriented with procedural method bodies and gained functional features in Java 8 (lambdas, streams), then data-oriented ones (records in 16, sealed types in 17, pattern matching in 21). Knowing the paradigms lets you pick the clearest tool for each part of a program.'],
      table: [['Paradigm', 'Unit of code', 'State', 'Examples'], ['Procedural', 'procedure / function', 'shared, mutable', 'C, Pascal, Java static methods'], ['Object-oriented', 'object (data + behaviour)', 'encapsulated in objects', 'Java, C#, Smalltalk'], ['Functional', 'pure function', 'immutable values', 'Haskell, Clojure, Java streams'], ['Declarative (other)', 'expression of the goal', 'hidden', 'SQL, regex, CSS']],
      c: ['tip', 'Imperative = how (statements, mutation). Declarative = what (expressions, results).'], on: ['proc', 'oo', 'fp'], v: 'Java 8: lambdas', note: 'imperative: for (…) sum += x;     declarative: SELECT SUM(x) …  /  stream().mapToInt(…).sum()', m: ['3', '—', '—'] },
    { tag: 'CONCEPT', n: 'Procedural', h: 'Procedural: data structures plus procedures',
      p: ['Procedural programming splits a program into **procedures** that operate on **data passed to them** or on shared variables, refined top-down: `main` calls `loadOrders`, then `computeRevenue`, then `printReport`. Control flow is explicit: sequence, selection (`if`), iteration (`for`). It is easy to follow for small, linear tasks, and maps directly to how the CPU works.',
        'Its weakness appears as programs grow: data and the functions that change it are separate, so any procedure can modify any structure, invariants are scattered, and a change to a data layout ripples everywhere. In Java, procedural code lives in `static` utility methods (`Math.max`, `Collections.sort`, `Arrays.fill`) and in the bodies of every method; it is the right tool for algorithms and small scripts.'],
      c: ['tip', 'Procedural code is fine for algorithms and scripts; the trouble starts when many procedures share mutable data.'], on: ['proc'], o: { mem: { c: ['data: Order[] orders', 'proc: long revenue(Order[] o)', 'proc: void print(long revenue)'], hl: [1] } }, note: 'static long revenue(List<Order> orders) { long sum = 0; for (Order o : orders) if (o.paid()) sum += o.total(); return sum; }', m: ['1', '—', '—'] },
    { tag: 'CONCEPT', n: 'Object-oriented', h: 'Object-oriented: objects that own their data and behaviour',
      p: ['OOP bundles state and the operations on it into **objects** and hides the state behind methods (**encapsulation**), so an `Account` can guarantee its balance never goes negative. **Abstraction** exposes what an object does, not how. **Inheritance** lets a class reuse and extend another. **Polymorphism** lets callers use an interface (`Shape.area()`) while each implementation (`Circle`, `Square`) supplies its own behaviour, so new types can be added without changing callers.',
        'OOP shines when a domain has many kinds of things with shared behaviour and rules to protect (banking, UIs, frameworks with plug-in points). Its failure modes are deep inheritance trees, “anaemic” objects that are only getters and setters, and hidden shared mutable state. Modules 7 and 8 cover classes and OOP in depth; SOLID and the design patterns (Part H) are the craft of OOP.'],
      table: [['Pillar', 'Meaning', 'Java tool'], ['Encapsulation', 'hide state, enforce invariants', '`private` fields, methods'], ['Abstraction', 'expose what, hide how', 'interfaces, abstract classes'], ['Inheritance', 'reuse and specialise', '`extends`'], ['Polymorphism', 'one call, many behaviours', 'overriding, interfaces']],
      c: ['key', 'OOP’s main value is protecting invariants and extending behaviour by adding types, not by editing callers.'], on: ['oo'], o: { mem: { c: ['Order.total() (abstract)', 'StandardOrder: items sum', 'DiscountedOrder: sum × (1 − rate)'], hl: [0] } }, note: 'long revenue = orders.stream().filter(Order::paid).mapToLong(Order::total).sum();   // total() is polymorphic', m: ['1', '—', '—'] },
    { tag: 'CONCEPT', n: 'Functional', h: 'Functional: pure functions, immutable values, functions as values',
      p: ['Functional programming builds programs from **pure functions**: the result depends only on the arguments, and there are no side effects (no mutation, no I/O). Pure code is easy to test, reason about and run in parallel. Data is **immutable**: instead of changing a list you produce a new one. Functions are **first-class** values, passed to and returned from **higher-order functions** such as `map`, `filter` and `reduce`.',
        'Java supports this style since Java 8: lambdas and method references implement functional interfaces (`Function`, `Predicate`), streams express pipelines, `Optional` replaces null checks, records (16) give concise immutable data, and `List.of` creates unmodifiable lists. Java is not a pure functional language (no enforced purity, no tail calls), so the practical rule is a **functional core, imperative shell**: pure logic inside, side effects at the edges.'],
      c: ['tip', 'Functional core, imperative shell: keep calculations pure and push I/O and mutation to the boundaries.'], on: ['fp'], v: 'Java 8: streams', o: { mem: { c: ['pure: f(x) depends only on x', 'immutable: records, List.of', 'higher-order: map, filter, reduce'], hl: [0] } }, note: 'Function<Order, Long> total = Order::total;   orders.stream().filter(Order::paid).map(total).reduce(0L, Long::sum)', m: ['1', '—', '—'], hub: [['py', 'functools']] },
    { tag: 'TRADE-OFF', n: 'Choosing', h: 'Choosing a paradigm for each part of the code',
      p: ['A useful lens is the **expression problem**: OOP makes it easy to add new **types** (a new `Shape` subclass) but hard to add new **operations** (every class needs a new method); functional style with data plus functions makes new operations easy and new types hard. Java 21’s sealed interfaces with pattern-matching `switch` give a functional-style option where the compiler checks every case is handled.',
        'In practice: model the domain with objects that protect invariants, write transformations of collections as streams or loops (whichever reads better), keep calculations pure, and use plain procedural code for algorithms. Avoid dogma: a stream with side effects in `forEach`, or a class hierarchy for a single implementation, is worse than either style done simply.'],
      table: [['Situation', 'Good fit'], ['Rules that must always hold (balance ≥ 0)', 'object with encapsulated state'], ['New variants added over time', 'interface + implementations (OO)'], ['New operations over a fixed set of variants', 'sealed types + pattern matching'], ['Transforming collections', 'streams (or a clear loop)'], ['Tight algorithm, performance', 'procedural loop over arrays'], ['Concurrency', 'immutable data, pure functions']],
      c: ['key', 'Pick per problem: objects for invariants and extension, functions for transformations, loops for algorithms.'], on: ['proc', 'oo', 'fp'], v: 'Java 21: sealed + switch patterns', note: 'sealed interface Shape permits Circle, Square {}   double area(Shape s) { return switch (s) { case Circle c -> …; case Square q -> …; }; }', m: ['3', '—', '—'] },
    { tag: 'THEORY', n: 'SDLC', h: 'Theory: the software development life cycle',
      p: ['Every project, however informal, passes through the same **SDLC** activities: **requirements** (what problem, for whom), **design** (architecture, data, interfaces), **implementation** (code and code review), **testing** (unit, integration, acceptance), **deployment** (release to users) and **maintenance** (fixes, monitoring, evolution). Maintenance usually costs more than the initial build over a system’s lifetime.',
        'Process **models** differ in how they sequence these activities. **Waterfall** does each phase once, in order, with sign-offs: predictable when requirements are stable and costly when they change late. The **V-model** pairs each design phase with a test phase. **Iterative/incremental** and **spiral** models repeat the cycle in small loops, managing risk early. **Agile** methods use very short loops with working software at the end of each.'],
      table: [['Model', 'Flow', 'Works well when', 'Risk'], ['Waterfall', 'phases once, in order', 'fixed scope, regulation', 'late feedback, change is costly'], ['V-model', 'each phase has a test level', 'safety-critical systems', 'rigid'], ['Spiral', 'risk-driven loops', 'large, risky projects', 'heavy process'], ['Iterative / agile', 'short cycles, working increments', 'changing requirements', 'needs discipline and an engaged customer']],
      c: ['tip', 'The phases always exist; the models only change how big each loop through them is.'], on: ['sdlc'], o: { mem: { c: ['requirements → design → build', '→ test → deploy → maintain', 'waterfall: once · agile: every 1–4 weeks'], hl: [2] } }, note: 'requirements → design → implement → test → deploy → maintain → (repeat)', m: ['—', '6', '—'] },
    { tag: 'CONCEPT', n: 'Agile & Scrum', h: 'Agile, Scrum and Kanban',
      p: ['The **Agile Manifesto** (2001) values individuals and interactions over processes and tools, working software over comprehensive documentation, customer collaboration over contract negotiation, and responding to change over following a plan. **Scrum** is the most common framework: a **Product Owner** orders the **Product Backlog**, the **Developers** build, and a **Scrum Master** coaches the process. Work happens in fixed **Sprints** of one to four weeks.',
        'Each Sprint has **Sprint Planning** (choose a goal and items: the **Sprint Backlog**), a 15-minute **Daily Scrum**, a **Sprint Review** with stakeholders to inspect the **Increment**, and a **Retrospective** to improve the process. **Kanban** instead visualises flow on a board and limits **work in progress** per column; it has no sprints and measures lead time and throughput. Many teams blend the two.'],
      table: [['Scrum', 'Items'], ['Roles (accountabilities)', 'Product Owner, Scrum Master, Developers'], ['Events', 'Sprint, Planning, Daily Scrum, Review, Retrospective'], ['Artifacts', 'Product Backlog, Sprint Backlog, Increment'], ['Commitments', 'Product Goal, Sprint Goal, Definition of Done']],
      c: ['key', 'Scrum: fixed sprints, three accountabilities, five events, three artifacts. Kanban: continuous flow with WIP limits.'], on: ['sdlc'], o: { mem: { c: ['Backlog → Sprint Planning → Sprint (1–4 weeks)', 'Daily Scrum · build · Definition of Done', 'Review (product) · Retrospective (process)'], hl: [0] } }, note: 'Kanban: To do | In progress (WIP ≤ 3) | Review (WIP ≤ 2) | Done', m: ['—', '5', '—'] },
    { tag: 'CONCEPT', n: 'Requirements', h: 'Requirements: functional, non-functional, user stories',
      p: ['**Functional requirements** say what the system does: “a customer can cancel an unpaid order”. **Non-functional requirements** (quality attributes) say how well: latency (“p99 under 300 ms”), availability (“99.9% monthly”), throughput, security, scalability, maintainability, compliance. Non-functional requirements drive architecture far more than functional ones, and are the ones most often left vague; make them measurable.',
        'Agile teams capture needs as **user stories**: “As a **customer**, I want **to cancel an unpaid order** so that **I am not charged**.” Each story has **acceptance criteria**, often in Given/When/Then form, which become automated tests. Good stories are **INVEST**: Independent, Negotiable, Valuable, Estimable, Small, Testable. A **Definition of Done** (reviewed, tested, documented, deployed to staging) applies to every story.'],
      table: [['Kind', 'Example', 'Measured by'], ['Functional', 'cancel an unpaid order', 'acceptance test passes'], ['Performance', 'p99 latency < 300 ms at 500 req/s', 'load test'], ['Availability', '99.9% per month (≈ 43 min downtime)', 'SLO monitoring'], ['Security', 'only the owner can cancel', 'authorisation tests, review'], ['Maintainability', 'new payment provider in < 1 week', 'design review']],
      c: ['tip', 'A requirement without a number (“fast”, “scalable”) is a wish. Ask “how fast, at what load, measured where?”'], on: ['sdlc'], o: { mem: { c: ['As a customer, I want to cancel an unpaid order', 'Given an unpaid order, When I cancel, Then status = CANCELLED', 'And no payment is captured'], hl: [1] } }, note: 'Given an unpaid order  When the customer cancels it  Then its status is CANCELLED and no charge is made', m: ['—', '1', '—'] },
    { tag: 'CONCEPT', n: 'ADRs', h: 'Architecture Decision Records: remembering why',
      p: ['Six months later nobody remembers why the team chose PostgreSQL over MongoDB or Kafka over RabbitMQ, and a new hire proposes to undo it. An **Architecture Decision Record** (Michael Nygard, 2011) is a short text file per significant decision: **Title**, **Status** (proposed, accepted, superseded by ADR-0012), **Context** (forces and constraints), **Decision** (what we will do) and **Consequences** (what becomes easier and harder).',
        'ADRs live in the repository next to the code (`docs/adr/0007-use-postgresql-for-orders.md`), are reviewed in pull requests like code, and are never edited after acceptance: a changed mind is a new ADR that supersedes the old one. They are cheap, searchable and invaluable in interviews too: “tell me about a technical decision you made” is answered best in ADR shape: context, options, decision, consequences.'],
      table: [['Section', 'Content'], ['Title', '0007: Use PostgreSQL for the orders service'], ['Status', 'Accepted (2026-03-02)'], ['Context', 'relational data, transactions across order lines, team knows SQL'], ['Decision', 'PostgreSQL 17 with Flyway migrations'], ['Consequences', '+ ACID, joins · − horizontal write scaling needs sharding later']],
      c: ['key', 'An ADR records context, decision and consequences, lives in the repo, and is superseded rather than edited.'], on: ['sdlc'], o: { mem: { c: ['docs/adr/0007-use-postgresql.md', 'Status: Accepted', 'Superseded by 0012? → new ADR'], hl: [0] } }, note: 'docs/adr/0007-use-postgresql-for-orders.md   ·   Status: Accepted   ·   Supersedes: —', m: ['—', '—', '7'] },
    { tag: 'CASE', n: 'Modern delivery', h: 'Case: from sprints to continuous delivery',
      p: ['Many teams now release far more often than once per sprint. **Continuous integration** merges small changes to the main branch several times a day, each verified by an automated build and tests; **continuous delivery** keeps main always releasable; **continuous deployment** releases every green change automatically. Feature flags separate deploying code from releasing a feature, and trunk-based development keeps branches short-lived.',
        'The **DORA metrics** measure delivery performance: **deployment frequency**, **lead time for changes**, **change failure rate** and **time to restore service**. High performers deploy on demand with lead times under a day and recover within an hour. **Shift-left** testing and security (tests and scans in every pipeline run) make that safe. Part L covers CI/CD pipelines for Java with GitHub Actions, Maven and Docker.'],
      table: [['DORA metric', 'Measures', 'Elite (typical)'], ['Deployment frequency', 'how often you release', 'on demand, many per day'], ['Lead time for changes', 'commit → production', '< 1 day'], ['Change failure rate', 'releases causing incidents', '~5%'], ['Time to restore', 'incident → recovered', '< 1 hour']],
      c: ['tip', 'Small batches, automated tests and fast recovery beat big careful releases on both speed and stability.'], on: ['sdlc'], note: 'commit → CI (build + tests + scans) → artifact → staging → production (flagged)', m: ['—', '6', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “Walk me through how your team builds a feature”',
      p: ['Answer as a short story through the SDLC with concrete artefacts: the product owner wrote a story with acceptance criteria; the team refined and estimated it; for a non-trivial change you wrote a short design or ADR; you developed on a short-lived branch with unit and integration tests; a pull request was reviewed and CI ran tests, static analysis and a container build; it was deployed behind a feature flag, monitored, then released.',
        'Then add one honest reflection: a retrospective action you took, a non-functional requirement you had to clarify, or a decision you documented. For paradigm questions, define the term, give a Java example and a trade-off: “Functional programming composes pure functions over immutable data; in Java I use streams and records for transformations but keep domain invariants in objects.”'],
      c: ['tip', 'Concrete artefacts (story, ADR, PR, pipeline, dashboard) make a process answer credible.'], on: ['sdlc', 'oo', 'fp'], note: 'story + acceptance criteria → design/ADR → branch + tests → PR + CI → deploy (flag) → monitor → retro', m: ['3', '6', '1'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ways of coding, ways of working',
      p: ['**Procedural** code sequences steps over data; **object-oriented** code bundles state with behaviour, protects invariants and extends by adding types; **functional** code composes pure functions over immutable values. Java mixes all three; choose per problem and keep a functional core with an imperative shell. The Build it panel computes the same revenue in all three styles.',
        'The **SDLC** (requirements, design, build, test, deploy, maintain) is run in big loops (waterfall, V-model) or small ones (iterative, agile). **Scrum** has three accountabilities, five events and three artifacts; **Kanban** limits WIP. Write measurable **non-functional requirements** and testable **user stories**, and record significant decisions as **ADRs** in the repository.'],
      table: [['Idea', 'Rule'], ['Imperative vs declarative', 'how (statements) vs what (expressions)'], ['Procedural', 'procedures over shared data'], ['OOP', 'encapsulation, abstraction, inheritance, polymorphism'], ['Functional', 'pure functions, immutability, higher-order functions'], ['SDLC', 'requirements → design → build → test → deploy → maintain'], ['Scrum', 'PO, SM, Developers · 5 events · 3 artifacts'], ['ADR', 'context · decision · consequences, superseded not edited']],
      c: ['key', 'Choose the paradigm per problem, and make requirements and decisions explicit and versioned.'], on: ['proc', 'oo', 'fp', 'sdlc'], note: 'loops · objects · functions   |   stories · sprints · ADRs', m: ['3', '6', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.List;

public class Main {
    // --- Object-oriented: each kind of order knows how to compute its own total.
    interface Order {
        boolean paid();
        long total();                       // in cents
    }
    record StandardOrder(boolean paid, List<Long> items) implements Order {
        public long total() { long s = 0; for (long i : items) s += i; return s; }
    }
    record DiscountedOrder(boolean paid, List<Long> items, int percentOff) implements Order {
        public long total() {
            long s = 0;
            for (long i : items) s += i;
            return s * (100 - percentOff) / 100;
        }
    }

    // --- Procedural: a loop with a mutable running total.
    static long revenueProcedural(List<Order> orders) {
        long sum = 0;
        for (Order o : orders) {
            if (o.paid()) sum += o.total();
        }
        return sum;
    }

    // --- Functional: a declarative pipeline of pure functions.
    static long revenueFunctional(List<Order> orders) {
        return orders.stream().filter(Order::paid).mapToLong(Order::total).sum();
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
            new StandardOrder(true, List.of(1999L, 500L)),
            new DiscountedOrder(true, List.of(10000L), 10),
            new StandardOrder(false, List.of(700L)));

        orders.forEach(o -> System.out.println(o.getClass().getSimpleName() + " paid=" + o.paid() + " total=" + o.total()));
        System.out.println("procedural: " + revenueProcedural(orders));
        System.out.println("functional: " + revenueFunctional(orders));

        // Immutability: List.of cannot be changed, so a pure function cannot break it.
        try {
            orders.add(new StandardOrder(true, List.of(1L)));
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of is unmodifiable: " + e.getClass().getSimpleName());
        }
        System.out.println("records are values: " + new StandardOrder(true, List.of(5L)).equals(new StandardOrder(true, List.of(5L))));
    }
}`, out: `StandardOrder paid=true total=2499
DiscountedOrder paid=true total=9000
StandardOrder paid=false total=700
procedural: 11499
functional: 11499
List.of is unmodifiable: UnsupportedOperationException
records are values: true` },
  quiz: [
    ['What makes a function pure?', ['It is static', 'Its result depends only on its arguments and it has no side effects', 'It uses streams'], 1, 'Purity = deterministic and side-effect free, which makes it easy to test and parallelise.'],
    ['Which Scrum event inspects the process rather than the product?', ['Sprint Review', 'Sprint Retrospective', 'Daily Scrum'], 1, 'The Review inspects the increment with stakeholders; the Retrospective improves how the team works.'],
    ['What does an ADR record?', ['Daily stand-up notes', 'The context, decision and consequences of a significant architectural choice', 'Test results'], 1, 'Architecture Decision Records preserve the “why” next to the code.'],
  ],
  cheat: ['Imperative (how: statements, mutation) vs declarative (what: SQL, regex, streams).', 'Procedural: procedures over shared data; good for algorithms and scripts.', 'OOP: encapsulation, abstraction, inheritance, polymorphism; protects invariants.', 'FP: pure functions, immutable values, higher-order functions; Java 8 lambdas/streams, records.', 'Functional core, imperative shell; sealed + switch (21) for new operations on fixed types.', 'SDLC: requirements → design → build → test → deploy → maintain; waterfall vs V vs spiral vs agile.', 'Scrum: PO, SM, Developers; Sprint, Planning, Daily, Review, Retro; Product/Sprint Backlog, Increment. Kanban: WIP limits.', 'Requirements: functional vs measurable non-functional; user story + Given/When/Then; INVEST; ADR = context/decision/consequences.'],
}),
};
