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
};
