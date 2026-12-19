export default {
'runtime-areas': [
  ['m', 'Which areas exist once **per thread**?', ['Heap and metaspace', 'Code cache and stack', 'Stack and PC register', 'Metaspace and PC register'], 2, 'Everything else is shared by all threads.'],
  ['m', 'What does `-Xmx` limit?', ['Only the heap', 'The whole process', 'Heap and stacks', 'Heap and metaspace'], 0, 'The other areas come on top of it.'],
  ['m', 'Where is an instance field `int qty` of an object?', ['On the stack, as it is a primitive', 'In the metaspace', 'In the constant pool', 'On the heap, within the object'], 3, 'The place of declaration decides, not the type.'],
  ['m', 'What replaced the PermGen in Java 8?', ['The old generation', 'The metaspace in native memory', 'The code cache', 'The string pool'], 1, 'It grows as needed and has no limit by default.'],
  ['m', 'Where are interned strings since Java 7?', ['On the heap', 'In the PermGen', 'In the metaspace', 'In the code cache'], 0, 'So the garbage collector can free them.'],
  ['m', 'What does a stack frame contain?', ['The objects of the method', 'The bytecode', 'Local variables, operand stack and return address', 'The static fields'], 2, 'It disappears on return.'],
  ['m', 'How large is the stack of a platform thread by default on 64-bit Linux?', ['64 KB', '8 MB', '256 KB', '1 MB'], 3, 'Can be changed with -Xss or per thread.'],
  ['m', 'A container with exit code 137 and no exception in the log: what was it?', ['System.exit(137)', 'The kernel killed the process, usually for exceeding the memory limit', 'A deadlock', 'A StackOverflowError'], 1, '128 plus signal 9.'],
  ['m', 'Which setting gives the heap a share of the container’s memory?', ['-Xss', '-XX:MaxMetaspaceSize', '-XX:ReservedCodeCacheSize', '-XX:MaxRAMPercentage'], 3, 'The default is 25 percent.'],
  ['m', 'What is the default maximum for direct buffers?', ['No limit', '64 MB', 'As much as the maximum heap', 'A quarter of the heap'], 2, 'So they can double the size of the process.'],
  ['m', '`OutOfMemoryError: unable to create native thread`. What helps?', ['Fewer threads or a higher limit of the system', 'A larger heap', 'A larger metaspace', 'Another garbage collector'], 0, 'A larger heap would even leave less for the stacks.'],
  ['m', 'What does the code cache contain?', ['Bytecode', 'Machine code produced by the JIT', 'Source code', 'Class files'], 1, 'Bytecode is in the metaspace.'],
  ['m', 'What happens when the code cache is full?', ['The JVM ends', 'The heap is used instead', 'The classes are unloaded', 'The JIT stops compiling and the program becomes slow'], 3, 'A warning appears in the output.'],
  ['m', 'Which tool lists all native areas of the JVM?', ['jmap -histo', 'jstack', 'Native Memory Tracking with jcmd', 'javap'], 2, 'It must be turned on at the start.'],
  ['m', 'Where are the frames of a **waiting** virtual thread?', ['On the heap, as stack chunks', 'On its own 1 MB stack', 'In the metaspace', 'On the stack of main'], 0, 'They are copied back when it continues.'],
  ['m', 'Which memory does the garbage collector clean when a method returns?', ['The frame', 'None; the frame simply disappears', 'The heap', 'The metaspace'], 1, 'Objects are freed later, when a collection runs.'],
  ['m', 'When is metaspace memory freed?', ['At each young collection', 'When a method returns', 'Never', 'When a class loader and all its classes are unreachable'], 3, 'Classes of the built-in loaders stay.'],
  ['m', 'What is true about `int[] a = new int[1000]` in a method?', ['All numbers are on the stack', 'Array and reference are on the heap', 'The reference is in the frame, the array on the heap', 'The numbers are in the constant pool'], 2, 'Arrays are objects.'],
  ['m', 'Which message points to an endless recursion?', ['OutOfMemoryError: Java heap space', 'StackOverflowError', 'OutOfMemoryError: Metaspace', 'IllegalStateException'], 1, 'The stack trace shows the same lines repeatedly.'],
  ['m', 'A container of 512 MB and one of 8 GB. Is MaxRAMPercentage=80 right for both?', ['No, the rest is a nearly fixed amount, too little remains in the small one', 'Yes, percentages scale', 'No, too much remains in the small one', 'Yes, the heap adapts by itself'], 0, 'In the small one only about 100 MB would remain.'],
  ['o', `public class Main {
    static int depth = 0;
    static void f() { depth++; f(); }
    public static void main(String[] args) {
        try { f(); } catch (StackOverflowError e) { System.out.println((depth > 1000) + " " + e.getMessage()); }
    }
}`, ['The program ends', 'false null', 'true null', 'true Stack overflow'], 2, 'It can be caught, and it has no message.'],
  ['o', `int[] a = {1, 2, 3};
int[] b = a;
b[0] = 9;
int x = a[0];
x = 5;
System.out.println(a[0] + " " + b[0] + " " + x);`, ['9 9 5', '1 9 5', '5 5 5', '1 9 9'], 0, 'a and b are two references to one array, x is a separate number.'],
  ['o', `public class Main {
    static int s = 0;
    int f = 0;
    void inc() { int l = 0; s++; f++; l++; System.out.print(s + "" + f + l + " "); }
    public static void main(String[] args) {
        Main a = new Main(), b = new Main();
        a.inc(); a.inc(); b.inc();
        System.out.println();
    }
}`, ['111 111 111', '111 222 333', '111 222 331', '111 221 311'], 3, 'One per class, one per object, one per call.'],
  ['o', `import java.util.*;
public class Main {
    static void change(int n, StringBuilder sb, int[] a) { n = 9; sb.append("!"); sb = new StringBuilder("new"); a = new int[]{7}; }
    public static void main(String[] args) {
        int n = 1; StringBuilder sb = new StringBuilder("old"); int[] a = {1};
        change(n, sb, a);
        System.out.println(n + " " + sb + " " + a[0]);
    }
}`, ['9 new 7', '1 old! 1', '1 new 1', '1 old! 7'], 1, 'The frame of the called method has its own copies of number and references.'],
  ['o', `try { long[] a = new long[Integer.MAX_VALUE]; System.out.println("ok"); }
catch (OutOfMemoryError e) { System.out.println(e.getMessage().contains("VM limit")); }`, ['ok', 'false', 'true', 'NegativeArraySizeException'], 2, 'Requested array size exceeds VM limit.'],
  ['o', `String a = "java", b = "ja" + "va", c = new String("java");
System.out.println((a == b) + " " + (a == c) + " " + (a == c.intern()));`, ['true false true', 'true true true', 'false false true', 'true false false'], 0, 'Literals and constants come from the pool, new creates a second object.'],
  ['o', `import java.nio.ByteBuffer;
public class Main {
    public static void main(String[] args) {
        ByteBuffer h = ByteBuffer.allocate(16), d = ByteBuffer.allocateDirect(16);
        System.out.println(h.isDirect() + " " + d.isDirect() + " " + h.hasArray() + " " + d.hasArray());
    }
}`, ['false true false true', 'true false true false', 'false true true true', 'false true true false'], 3, 'A direct buffer has no array on the heap.'],
  ['o', `import java.lang.management.*;
public class Main {
    public static void main(String[] args) {
        for (var p : ManagementFactory.getMemoryPoolMXBeans())
            if (p.getName().equals("Metaspace")) System.out.println(p.getType() + " " + p.getUsage().getMax());
    }
}`, ['Heap memory 0', 'Non-heap memory -1', 'Non-heap memory 0', 'Heap memory -1'], 1, 'Minus one means: no maximum defined.'],
  ['o', `long max = Runtime.getRuntime().maxMemory(), total = Runtime.getRuntime().totalMemory(), free = Runtime.getRuntime().freeMemory();
System.out.println((free <= total) + " " + (total <= max) + " " + (total - free > 0));`, ['true true false', 'false true true', 'true true true', 'true false true'], 2, 'Used is total minus free; total can grow up to max.'],
  ['o', `public class Main {
    static int f(int n) { return n == 0 ? 0 : 1 + f(n - 1); }
    public static void main(String[] args) throws Exception {
        int[] r = new int[1];
        Thread t = new Thread(null, () -> r[0] = f(200_000), "deep", 256L << 20);
        t.start(); t.join();
        System.out.println(r[0]);
    }
}`, ['200000', 'StackOverflowError', '0', '1'], 0, 'With 256 MB of stack the recursion fits.'],
  ['o', `public class Main {
    static class A { static int x = 1; }
    public static void main(String[] args) {
        A a = new A(), b = new A();
        a.x = 7;
        A n = null;
        System.out.println(b.x + " " + n.x);
    }
}`, ['1 7', 'NullPointerException', '1 1', '7 7'], 3, 'A static field exists once and needs no object, so null does no harm.'],
  ['o', `try { int[] a = new int[-5]; } catch (NegativeArraySizeException e) { System.out.println(e.getMessage()); }`, ['null', '-5', 'Java heap space', '5'], 1, 'The message contains the requested size.'],
  ['t', 'Describe the runtime data areas of the JVM.', 'Shared by all threads are the heap, with all objects and arrays, and the method area, which HotSpot implements as the metaspace in native memory: structure of the classes, bytecode, constant pools. Each thread has a PC register and a stack. On the stack there is one frame per running method with local variables, operand stack and return address; a native stack is needed for C code, in HotSpot it is the same one.\nHotSpot adds the code cache for the machine code of the JIT, direct buffers, and the working memory of the garbage collector. Each area has its own limit and its own error when it is full: StackOverflowError for the stack, OutOfMemoryError with the text “Java heap space” or “Metaspace” for the others.'],
  ['t', 'A Java container is killed with exit code 137, although the heap is far below its maximum. How do you proceed?', '137 means SIGKILL, and with containers nearly always that the memory limit was exceeded; `kubectl describe pod` shows OOMKilled. So it is not about the heap, but about the sum. First I compare -Xmx or MaxRAMPercentage with the limit. If little remains, the cause is clear: metaspace, stacks, code cache, GC and buffers need some 250 to 400 MB.\nThen I measure: Native Memory Tracking with summary and a baseline shows which area grows, the number of threads, the direct buffers through their MXBean. If NMT adds up to clearly less than the size of the process, a C library or the fragmentation of malloc is responsible. Cure: lower the heap or raise the limit, set limits for metaspace and direct memory, so that next time there is an exception with a message.'],
  ['t', 'Where do static variables, local variables, instance fields and string literals live?', 'Local variables and parameters are in the frame of the method, on the stack of the thread; with object types this is the reference. Instance fields are part of the object on the heap, including primitive ones. Static fields have been in the Class object on the heap since Java 8, not in the metaspace, where only the description of the class is. String literals are String objects on the heap; the pool is a table with references to them.\nSo “primitives on the stack, objects on the heap” is not precise: the declaration decides. In addition the JIT may take objects apart that never leave a method, and keep their fields in registers. This changes nothing in the behaviour, only in the number of allocations.'],
  ['t', 'What is the difference between StackOverflowError and OutOfMemoryError?', 'StackOverflowError concerns the stack of one thread. It occurs when the frames no longer fit, nearly always because of an endless or very deep recursion. Only this thread is affected, the stack becomes free again when the error propagates, and the others continue. The trace shows the repeated methods.\nOutOfMemoryError means that an area shared by all could not supply memory: heap, metaspace, direct buffers, or the system cannot create a thread. It hits the thread that happens to ask next, not necessarily the guilty one. Afterwards the state of the application is uncertain, since threads may have died in the middle. Therefore one usually ends the process with ExitOnOutOfMemoryError, writes a heap dump, and lets the orchestrator restart it.'],
  ['t', 'Why was the PermGen removed, and what is better about the metaspace?', 'The permanent generation was a part of the heap with a fixed maximum, 64 or 85 MB by default. Class data was there, and up to Java 6 the interned strings too. With application servers and many libraries it overflowed regularly, and nobody knew the right value in advance. Collecting it was tied to full collections.\nThe metaspace, since Java 8, uses native memory, grows as needed, and is organized by class loader: if a loader dies, all its blocks can be returned. The error with the fixed limit has disappeared. The downside: a leak of classes now grows without a limit, until the container is killed. So in production one sets MaxMetaspaceSize, generously above the normal value.'],
  ['t', 'How do you determine the heap size for a container of 1 GB?', 'I start with what is outside the heap: metaspace about 100 to 150 MB for a Spring application, code cache 50 to 100, the garbage collector a few dozen, thread stacks by their number, and direct buffers if Netty or NIO are used. That is about 300 MB. So 70 % for the heap, MaxRAMPercentage=70, plus a limit for the metaspace.\nThen I measure under realistic load: the heap after a collection shows what is really needed, RSS of the process shows the total. A reserve of some 10 % to the limit remains. The container’s request and limit for memory should be equal, since a JVM rarely returns memory. With smaller containers the percentage must be lower, with larger ones it may be higher, since the rest hardly grows.'],
  ['t', 'A recursive function throws StackOverflowError for large inputs. What possibilities are there?', 'First check whether the recursion ends at all: is there a base case, and does each call come closer to it? If yes, and the depth depends on the input, recursion is the wrong means in Java, because the JVM does not optimize tail calls. I rewrite it with a loop, and with an ArrayDeque as my own stack, which is on the heap and can grow to millions of entries.\nSometimes dividing in halves instead of “one less” helps, since the depth is then only logarithmic. If the depth is bounded but large, for example for a parser, I can run the work in a thread of its own with a larger stackSize. Raising -Xss for everything is a poor choice: it applies to all threads, and only moves the limit.'],
  ['t', 'What are direct buffers, and when do they cause problems?', 'A direct ByteBuffer has its memory outside the heap. The operating system can read and write it directly, while data of a heap buffer must first be copied, as the garbage collector could move the array. NIO channels, Netty and database drivers therefore use them. Allocation is expensive, so one keeps and reuses them in pools.\nProblems: the memory is only freed when the small Java object is collected and its cleaner runs. With a large heap and few collections this can take long, while native memory grows. The limit is by default as high as -Xmx, so together twice the heap is possible. I set MaxDirectMemorySize explicitly, watch the buffer pool bean, and for my own cases use the Arena of the foreign memory API, which frees at a defined moment.'],
  ['t', 'Explain with an example what happens on the stack and heap when a method with an object parameter is called.', 'Take `Order o = new Order(5); raise(o, 2);` with `void raise(Order x, int by) { x.qty += by; x = null; by = 0; }`. The first line creates an object on the heap, and the frame of the caller contains the reference o. On the call a new frame is created, in which x is a copy of the reference and by a copy of the number 2.\n`x.qty += by` follows the reference and changes the one object, so the caller sees 7. `x = null` changes only the variable in the new frame, o is unaffected. On return the frame disappears. Java always passes by value, and with objects the value is the reference. The object lives on as long as something reachable refers to it.'],
  ['t', 'How do you find out which area of a JVM grows for days?', 'I let the monitoring record all areas, not only the heap: memory pools, number of threads, direct buffers, loaded classes, and the size of the process from the system. After two days it can usually be seen which curve rises. Micrometer provides these values without additional work.\nThen go into detail. If the heap after each full or mixed collection rises, I compare two heap dumps. If metaspace and the number of classes rise, jcmd VM.classloader_stats shows which loaders multiply. With rising threads a thread dump shows their names. If only the process size rises, I start with Native Memory Tracking, set a baseline, and look at summary.diff after some hours. If that does not show it either, the cause is in native code, and a tool such as jemalloc profiling is needed.'],
  ['c', 'Recursion without recursion', 'Write `class Depth` with `static int of(Node n)`: the depth of a tree (`null` → 0, leaf → 1), **without recursion**, as the tests use a chain of 1 000 000 nodes. `Node` is given.', `import java.util.*;

class Node { Node left, right; Node(Node l, Node r) { left = l; right = r; } }

class Depth {
    static int of(Node n) { return n == null ? 0 : 1 + Math.max(of(n.left), of(n.right)); }
}`, `checkEq(0, Depth.of(null), "empty");
checkEq(1, Depth.of(new Node(null, null)), "leaf");
checkEq(3, Depth.of(new Node(new Node(null, new Node(null, null)), new Node(null, null))), "uneven");
Node chain = null;
for (int i = 0; i < 1_000_000; i++) chain = i % 2 == 0 ? new Node(chain, null) : new Node(null, chain);
checkEq(1_000_000, Depth.of(chain), "a million levels, no StackOverflowError");`, `import java.util.*;

class Node { Node left, right; Node(Node l, Node r) { left = l; right = r; } }

class Depth {
    static int of(Node n) {
        if (n == null) return 0;
        Deque<Node> level = new ArrayDeque<>();
        level.add(n);
        int depth = 0;
        while (!level.isEmpty()) {
            depth++;
            for (int i = level.size(); i > 0; i--) {
                Node x = level.remove();
                if (x.left != null) level.add(x.left);
                if (x.right != null) level.add(x.right);
            }
        }
        return depth;
    }
}`],
  ['c', 'Heap for a container', 'Write `class Budget` with `static long heapMb(long limitMb, int threads, long directMb)`: reserve 250 MB fixed, plus 0.2 MB per thread (rounded up to whole MB), plus `directMb`, plus 5 % of the limit (rounded down) as reserve; the rest is the heap. If less than 64 MB would remain: `IllegalArgumentException` with a message containing the **smallest** limit (in MB) that is sufficient.', `class Budget {
    static long heapMb(long limitMb, int threads, long directMb) { return limitMb * 70 / 100; }
}`, `java.util.function.BiPredicate<Class<?>, Runnable> throwsE = (c, r) -> { try { r.run(); return false; } catch (Throwable t) { return c.isInstance(t); } };
checkEq(1024 - 250 - 20 - 64 - 51L, Budget.heapMb(1024, 100, 64), "1 GB");
checkEq(8192 - 250 - 41 - 0 - 409L, Budget.heapMb(8192, 201, 0), "8 GB, rounding up");
checkEq(64L, Budget.heapMb(332, 10, 0), "just enough");
check(throwsE.test(IllegalArgumentException.class, () -> Budget.heapMb(331, 10, 0)), "just too little");
String m = "";
try { Budget.heapMb(100, 10, 0); } catch (IllegalArgumentException e) { m = e.getMessage(); }
check(m.contains("332"), "the message names 332: " + m);`, `class Budget {
    static long heapMb(long limitMb, int threads, long directMb) {
        long heap = rest(limitMb, threads, directMb);
        if (heap < 64) {
            long need = limitMb;
            while (rest(need, threads, directMb) < 64) need++;
            throw new IllegalArgumentException("limit " + limitMb + " MB is too small, at least " + need + " MB needed");
        }
        return heap;
    }

    private static long rest(long limitMb, int threads, long directMb) {
        return limitMb - 250 - (threads + 4) / 5 - directMb - limitMb * 5 / 100;
    }
}`],
  ['c', 'A stack machine with frames', 'Write `class Frames` with `void call(String method)`, `void set(String var, int v)`, `Integer get(String var)` (only the **current** frame, `null` if unknown), `void ret()` and `String trace()` (the current method first, separated by `" < "`). More than `max` frames (constructor) → `StackOverflowError`; the frame is then not created. `ret`, `set` and `get` without a frame: `IllegalStateException`.', `import java.util.*;

class Frames {
    Frames(int max) { }
    void call(String method) { }
    void set(String var, int v) { }
    Integer get(String var) { return null; }
    void ret() { }
    String trace() { return ""; }
}`, `java.util.function.BiPredicate<Class<?>, Runnable> throwsE = (c, r) -> { try { r.run(); return false; } catch (Throwable t) { return c.isInstance(t); } };
var f = new Frames(3);
f.call("main"); f.set("n", 1);
f.call("a");
checkEq(null, f.get("n"), "a new frame does not see the variables of the caller");
f.set("n", 2);
f.call("b");
checkEq("b < a < main", f.trace(), "trace");
check(throwsE.test(StackOverflowError.class, () -> f.call("c")), "max 3 frames");
checkEq("b < a < main", f.trace(), "unchanged after the error");
f.ret();
checkEq(2, f.get("n"), "the variables of a");
f.ret();
checkEq(1, f.get("n"), "the variables of main");
f.ret();
checkEq("", f.trace(), "empty");
check(throwsE.test(IllegalStateException.class, () -> f.ret()), "ret without a frame");
check(throwsE.test(IllegalStateException.class, () -> f.get("n")), "get without a frame");`, `import java.util.*;

class Frames {
    private record Frame(String method, Map<String, Integer> vars) { }
    private final Deque<Frame> stack = new ArrayDeque<>();
    private final int max;

    Frames(int max) { this.max = max; }

    void call(String method) {
        if (stack.size() == max) throw new StackOverflowError();
        stack.push(new Frame(method, new HashMap<>()));
    }

    void set(String var, int v) { top().vars().put(var, v); }
    Integer get(String var) { return top().vars().get(var); }
    void ret() { top(); stack.pop(); }

    String trace() {
        StringJoiner j = new StringJoiner(" < ");
        for (Frame f : stack) j.add(f.method());
        return j.toString();
    }

    private Frame top() {
        if (stack.isEmpty()) throw new IllegalStateException("no frame");
        return stack.peek();
    }
}`],
],
'object-layout': [
  ['m', 'Of what does an object in HotSpot consist?', ['Fields and methods', 'Header, fields and padding', 'Header and bytecode', 'Fields only'], 1, 'Methods are stored once per class in the metaspace.'],
  ['m', 'How large is the header of a normal object in Java 25 by default?', ['4 bytes', '8 bytes', '12 bytes', '16 bytes'], 2, 'Mark word 8, class pointer 4.'],
  ['m', 'How large is the header with compact object headers?', ['8 bytes', '4 bytes', '10 bytes', '12 bytes'], 0, 'The class pointer is inside the mark word.'],
  ['m', 'In which version are compact object headers the default?', ['21', '25', '27', '24'], 2, 'In 25 and 26 they must be turned on.'],
  ['m', 'To a multiple of how many bytes is the size rounded up?', ['4', '8', '12', '16'], 1, 'Objects start only at addresses divisible by 8.'],
  ['m', 'What is **not** in the mark word?', ['Identity hash', 'Lock state', 'Age of the object', 'Number of references to the object'], 3, 'The JVM does not count references.'],
  ['m', 'Why is the maximum tenuring threshold 15?', ['The age has 4 bits', 'A historical accident', 'The heap has 15 regions', 'More is not allowed by the language'], 0, 'The largest number in 4 bits is 15.'],
  ['m', 'Up to which heap size do compressed oops work by default?', ['4 GB', '16 GB', 'About 32 GB', '64 GB'], 2, '2 to the power 32, times 8 bytes.'],
  ['m', 'How can 32 bits address 32 GB?', ['Addresses are divided by 8, as the last three bits are always zero', 'Two registers are used', 'Objects are compressed', 'Only the old generation is addressed'], 0, 'The processor multiplies by 8 when accessing.'],
  ['m', 'What happens when going from `-Xmx31g` to `-Xmx33g`?', ['Nothing but 2 GB more room', 'The JVM does not start', 'The GC becomes faster', 'References need 8 bytes, so possibly fewer objects fit'], 3, 'Stay below 32 or go well beyond.'],
  ['m', 'Which collector never uses compressed oops?', ['G1', 'ZGC', 'Serial', 'Parallel'], 1, 'It stores its own marks in the pointer.'],
  ['m', 'How many bytes does one element of a `boolean[]` need?', ['1 bit', '4 bytes', '1 byte', '2 bytes'], 2, 'A BitSet needs one bit.'],
  ['m', 'How much more memory does `Integer[1000]` with values need than `int[1000]`?', ['About five times as much', 'The same', 'Twice as much', 'Ten percent more'], 0, 'About 20 KB compared with 4 KB.'],
  ['m', 'Must you sort the fields of a class by size, in order to save memory?', ['Yes, from large to small', 'Yes, from small to large', 'Only with records', 'No, the JVM arranges them itself'], 3, 'The order in the source is for the reader.'],
  ['m', 'What does a `String` consist of?', ['One object with the characters inside', 'An object of 24 bytes and a byte[]', 'A char[] only', 'A list of characters'], 1, 'Since Java 9 the array has bytes.'],
  ['m', 'When does a string need two bytes per character?', ['Always', 'Never since Java 9', 'As soon as one character is outside Latin-1', 'From 256 characters on'], 2, 'One “€” is enough, then it applies to all characters.'],
  ['m', 'With which tool do you see the offsets of all fields?', ['JOL', 'jstack', 'jlink', 'javac -g'], 0, 'Java Object Layout, an OpenJDK project.'],
  ['m', 'Which of these objects becomes **smaller** with 8-byte headers?', ['Integer', 'ArrayList', 'String', 'Long'], 3, 'From 24 to 16; the others stay because of rounding.'],
  ['m', 'What is approximately the cost of an entry in `HashMap<Integer, Integer>`?', ['8 bytes', 'About 70 bytes', 'About 20 bytes', 'About 500 bytes'], 1, 'Node, two Integers, place in the table.'],
  ['m', 'Why does the JVM store the identity hash in the object?', ['For faster equals', 'For the garbage collector', 'The object can be moved, but the hash must stay the same', 'Because it is computed from the fields'], 2, 'An address would change with every copy.'],
  ['o', `public class Main {
    static int ceil8(int n) { return (n + 7) / 8 * 8; }
    public static void main(String[] args) {
        System.out.println(ceil8(12) + " " + ceil8(12 + 4) + " " + ceil8(12 + 8) + " " + ceil8(16 + 5));
    }
}`, ['12 16 20 21', '16 24 24 24', '8 16 16 16', '16 16 24 24'], 3, 'Object, Integer, two ints, byte[5] with a 12-byte header.'],
  ['o', `Object a = new Object();
int h = a.hashCode();
System.gc();
System.out.println((h == a.hashCode()) + " " + (h == System.identityHashCode(a)));`, ['true false', 'true true', 'false false', 'false true'], 1, 'The hash is stored in the mark word and survives moving.'],
  ['o', `String a = new String("hi"), b = new String("hi");
System.out.println((a.hashCode() == b.hashCode()) + " " + (a == b) + " " + a.hashCode());`, ['true false 3329', 'true true 3329', 'false false 3329', 'true false 0'], 0, 'String computes its hash from the content: 104 · 31 + 105.'],
  ['o', `boolean[] flags = new boolean[1000];
java.util.BitSet bits = new java.util.BitSet(1000);
System.out.println(flags.length + " " + bits.size() + " " + bits.length() + " " + bits.toLongArray().length);`, ['1000 1000 1000 16', '1000 1024 1000 16', '1000 1024 0 0', '1000 0 0 0'], 2, 'size is the reserved bits, length the highest set bit plus one.'],
  ['o', `long payload = 10_000_000L * 4, boxed = 10_000_000L * (4 + 16);
System.out.println(payload / 1_000_000 + " " + boxed / 1_000_000);`, ['40 160', '4 20', '400 2000', '40 200'], 3, 'int[] compared with Integer[]: 40 MB and 200 MB.'],
  ['o', `System.out.println((1L << 32) * 8 / (1L << 30) + " " + (1L << 32) * 16 / (1L << 30));`, ['4 8', '32 64', '16 32', '8 16'], 1, 'The range of compressed oops in GB with an alignment of 8 and of 16.'],
  ['o', `int[][] a = new int[1000][2], b = new int[2][1000];
System.out.println((1000 * 24 + 16 + 4000) + " " + (2 * 4016 + 24) + " " + (a.length * a[0].length == b.length * b[0].length));`, ['28016 8056 true', '8056 28016 true', '28016 8056 false', '8016 8016 true'], 0, 'As many numbers, but 1000 array headers instead of two.'],
  ['o', `Integer a = 127, b = 127, c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));`, ['true true true', 'false false true', 'true false true', 'true false false'], 2, 'Small values come from a cache and cost no new object.'],
  ['o', `byte[] latin = "abc".getBytes(java.nio.charset.StandardCharsets.UTF_16LE), utf = "ab€".getBytes(java.nio.charset.StandardCharsets.UTF_8);
System.out.println("ab€".length() + " " + latin.length + " " + utf.length);`, ['3 3 3', '5 6 5', '3 6 3', '3 6 5'], 3, 'The euro sign has three bytes in UTF-8.'],
  ['o', `import java.util.function.Supplier;
public class Main {
    static final com.sun.management.ThreadMXBean B = (com.sun.management.ThreadMXBean) java.lang.management.ManagementFactory.getThreadMXBean();
    static final Object[] K = new Object[1000];
    static long size(Supplier<Object> s) {
        for (int i = 0; i < 1000; i++) K[i] = s.get();
        long a = B.getCurrentThreadAllocatedBytes();
        for (int i = 0; i < 1000; i++) K[i] = s.get();
        return (B.getCurrentThreadAllocatedBytes() - a) / 1000;
    }
    static class Empty { }
    static class One { long a; }
    static class Two { int a; int b; int c; }
    public static void main(String[] args) {          // Java 25, default options
        System.out.println(size(Empty::new) + " " + size(One::new) + " " + size(Two::new));
    }
}`, ['0 8 12', '16 24 24', '12 20 24', '8 16 24'], 1, '12, 12+gap+8 and 12+12, each rounded up.', { jdk: 25 }],
  ['o', `import java.util.function.Supplier;
public class Main {
    static final com.sun.management.ThreadMXBean B = (com.sun.management.ThreadMXBean) java.lang.management.ManagementFactory.getThreadMXBean();
    static final Object[] K = new Object[1000];
    static long size(Supplier<Object> s) {
        for (int i = 0; i < 1000; i++) K[i] = s.get();
        long a = B.getCurrentThreadAllocatedBytes();
        for (int i = 0; i < 1000; i++) K[i] = s.get();
        return (B.getCurrentThreadAllocatedBytes() - a) / 1000;
    }
    public static void main(String[] args) {
        System.out.println(size(() -> Integer.valueOf(5)) + " " + size(() -> Integer.valueOf(5000)) + " " + size(() -> "x"));
    }
}`, ['16 16 24', '0 16 24', '4 16 1', '0 16 0'], 3, 'Cached Integers and literals are not created anew.'],
  ['o', `Object o = new Object();
synchronized (o) { synchronized (o) { System.out.print(Thread.holdsLock(o) + " "); } }
System.out.println(Thread.holdsLock(o));`, ['true false', 'true true', 'false false', 'a deadlock'], 0, 'Each object can serve as a lock; the state is in its header.'],
  ['t', 'Calculate the size of `class User { long id; String name; boolean active; int age; }` on a heap below 32 GB.', 'Header with 12 bytes in Java 25. Fields: long 8, reference 4, boolean 1, int 4, together 17. 12 + 17 = 29, rounded up 32 bytes. The arrangement: after the header at offset 12 there is a gap of 4 until the long may begin at 16; age fits there. Then id at 16, name at 24, active at 28, and three bytes of padding; the JVM may choose a somewhat different order.\nWith the 8-byte header, default in Java 27: 8 + 17 = 25, also 32 rounded up, so no gain here. On top comes the string: 24 bytes plus a byte array with 16 plus the number of letters, rounded up, for “Anna” 24, so 48. A User therefore costs 80 bytes in total, and not the 17 that one sees in the source.'],
  ['t', 'What are compressed oops, and which rule for the heap size follows from them?', 'References on a 64-bit JVM would really need 8 bytes. As objects are aligned to 8 bytes, the lowest three bits of each address are zero. HotSpot therefore stores the address shifted right by three bits in 32 bits, and shifts back when reading. With this 4 billion times 8 bytes, 32 GB, can be addressed.\nIf -Xmx is above about 32 GB, this does not work, and all references double in size. Depending on the application the data then needs 20 to 40 % more, so a heap of 33 to 40 GB has no advantage, or even a disadvantage, compared with 31 GB. The rule: at most 31 GB, or clearly more than 40 to 48. ObjectAlignmentInBytes=16 would extend the limit to 64 GB, at the price of more padding. ZGC works without compressed oops anyway.'],
  ['t', 'What do compact object headers change, and who benefits from them?', 'Up to now the header consisted of a mark word of 8 bytes and a class pointer of 4. With compact headers the class pointer is shortened to 22 bits and placed in the mark word, next to the identity hash, the age and the lock bits. So the header has 8 bytes. It is an experiment in 24, a product option in 25 and the default in 27.\nPrograms with many small objects benefit: records with two ints shrink from 24 to 16, nodes of a HashMap from 32 to 24. Others stay equal because of rounding, such as Integer. On average 10 to 20 % less live data are reported, therefore fewer collections and better use of the processor caches. The code need not be changed. Only tools that read the memory layout directly must be adapted.'],
  ['t', 'Why does a `List<Integer>` need so much more memory than an `int[]`, and when does it matter?', 'An int[] has one header and then 4 bytes per number. An ArrayList<Integer> has an array of references, 4 bytes each, with up to 50 % of free places after growing, and for each number outside −128 to 127 an Integer object of 16 bytes. So some 20 to 22 bytes instead of 4. In addition, there is an indirection when reading: the numbers are scattered across the heap, the processor must load more cache lines, and the garbage collector must visit each object.\nIt matters from some hundred thousand elements, or in tight loops. With a list of 200 ids readability and the API of collections count more. For large amounts I use int[], IntStream, or libraries with primitive collections. Value classes from project Valhalla shall reduce the difference one day, but they are not in Java 27.'],
  ['t', 'How would you measure how much memory a data structure takes?', 'For an estimate I calculate: header, fields, padding, per element, times the number. To check it, JOL is the best tool: GraphLayout.parseInstance(map).totalSize() follows all references, and toFootprint() shows a table per class. Without a library, one can create many copies and compare the allocated bytes of the thread before and after; this also counts temporary objects.\nIn a running system I use a heap dump with Eclipse MAT, or jcmd GC.class_histogram: number and bytes per class. One must distinguish between **shallow size**, the object alone, and **retained size**, all that would become free with it; a HashMap has a shallow size of 48 bytes and possibly a gigabyte retained. Methods with Runtime.totalMemory minus freeMemory are too imprecise for single structures.'],
  ['t', 'What is in the mark word, and why is it used for several purposes?', 'It contains the identity hash code, as soon as it has been asked for; the age, that is the number of young collections survived, in four bits; and the lock state in two bits. While the object is locked or being copied by the garbage collector, the JVM needs the place for other information: a pointer to the monitor or to the new address. Then the original content is stored elsewhere, for instance in the monitor.\nThe reason for the double use is saving: every object carries this word, with 100 million objects 8 more bytes would be almost a gigabyte. With compact headers even the class pointer is in it. A consequence that one sometimes notices: objects used as a lock with contention, or whose identity hash was requested, cause additional work.'],
  ['t', 'A cache with 20 million entries needs too much memory. Which steps do you take, in which order?', 'First measure: a class histogram shows which classes account for the most bytes. Typical is a ranking of byte[], String, HashMap$Node, Long and LocalDate. Then calculate what one entry costs, and what of it is payload. After that, the simplest steps: remove what nobody reads, use an enum or shared instances for repeated strings, long instead of Long and an epoch day instead of LocalDate in the record of the cache.\nThen consider the structure: arrays sorted by key with binary search, or primitive maps from fastutil. On the JVM side: compact object headers in 25 and 26, string deduplication, a heap under 32 GB. If all this is insufficient, the data does not belong in the heap: off-heap store, Redis, or a smaller cache with a good hit rate. I check each step by measuring again.'],
  ['t', 'How does the JVM arrange the fields of a class, and what can a developer influence?', 'It sorts by size, because each field must be aligned to its own size: longs and doubles first, then ints, shorts, bytes and references. Gaps, for example between the 12-byte header and the first long, are filled with smaller fields. Fields of the superclass remain together before those of the subclass; since Java 15 remaining gaps there can be filled too. The order in the source does not count.\nThe developer influences the number and types of fields: int instead of long when the range is enough, no boxed types, no reference to an optional object if one does not need it. A single additional boolean may cost 8 bytes or nothing, depending on the padding. And with @Contended, which is meant for the JDK, fields are deliberately moved apart to avoid false sharing between threads.'],
  ['t', 'Explain why many small objects cost more than their bytes.', 'Each object has a header, 12 or 8 bytes, and padding. With small payloads this is often more than half. Each reference to it needs another 4 or 8 bytes. That is the visible part. The invisible part is access: the processor loads 64 bytes at a time. With an int[] 16 numbers come with one load, with Integer objects perhaps one or two, and the next address is only known after the previous load.\nThird, the garbage collector: the time for marking depends on the number of living objects and references, not only on bytes. A hundred million small objects are much more work than one large array of the same size. So combining objects, and primitive arrays for large amounts, improves memory, throughput and pauses at the same time. For short-lived objects this matters far less.'],
  ['t', 'What do Java strings need in memory, and how can it be reduced?', 'A String object has 24 bytes: header, reference to the array, hash, coder and a flag. The byte[] has 16 bytes plus one byte per character with Latin-1, otherwise two, rounded up to 8. So even a one-letter text costs 48 bytes. In business applications strings are often 30 to 50 % of the living data.\nMeasures: do not store the same text many times; status values as an enum, frequent texts through a map of canonical instances, or intern() for a limited amount. The option UseStringDeduplication lets the garbage collector merge equal arrays in the background, without changing code, though it does not save the 24 bytes of the String. Numbers, dates and UUIDs should not be kept as text: a UUID has 32 bytes as an object, about 80 as a string.'],
  ['c', 'Calculate the size', 'Write `class Layout` with `static int size(int header, java.util.List<String> types)`: the size of an object with the given fields, by the simple rule header + sum, rounded up to 8, where the sum counts `boolean, byte` 1, `char, short` 2, `int, float` 4, `long, double` 8, everything else 4 (reference). An additional rule: if there is a `long` or `double`, the first one starts at a multiple of 8; the gap before it can be filled by other fields.', `import java.util.*;

class Layout {
    static int size(int header, List<String> types) { return header; }
}`, `checkEq(16, Layout.size(12, List.of()), "Object");
checkEq(8, Layout.size(8, List.of()), "Object, compact");
checkEq(16, Layout.size(12, List.of("int")), "Integer");
checkEq(24, Layout.size(12, List.of("long")), "Long: gap of 4");
checkEq(16, Layout.size(8, List.of("long")), "Long, compact");
checkEq(24, Layout.size(12, List.of("long", "int")), "the int fills the gap");
checkEq(32, Layout.size(12, List.of("boolean", "int", "long", "byte")), "mixed");
checkEq(32, Layout.size(12, List.of("long", "String", "boolean", "int")), "User");
checkEq(32, Layout.size(12, List.of("long", "double")), "two large ones");
checkEq(24, Layout.size(12, List.of("long", "short")), "a short in the gap");`, `import java.util.*;

class Layout {
    static int size(int header, List<String> types) {
        int large = 0, small = 0;
        for (String t : types) {
            switch (t) {
                case "long", "double" -> large += 8;
                case "boolean", "byte" -> small += 1;
                case "char", "short" -> small += 2;
                default -> small += 4;
            }
        }
        int gap = large > 0 ? (8 - header % 8) % 8 : 0;
        int inGap = Math.min(gap, small);
        int total = header + (large > 0 ? gap : 0) + large + (small - inGap);
        return (total + 7) / 8 * 8;
    }
}`],
  ['c', 'A map without objects', 'Write `class IntIntMap` with open addressing on two or three primitive arrays: `void put(int k, int v)`, `int getOrDefault(int k, int d)`, `int size()`. It must grow by itself, support the key `0`, and the tests store 300 000 entries. Do not use any collection of the JDK.', `class IntIntMap {
    void put(int k, int v) { }
    int getOrDefault(int k, int d) { return d; }
    int size() { return 0; }
}`, `var m = new IntIntMap();
checkEq(-1, m.getOrDefault(0, -1), "0 is not in it yet");
m.put(0, 7); m.put(-5, 8); m.put(0, 9);
checkEq(9, m.getOrDefault(0, -1), "key 0, overwritten");
checkEq(8, m.getOrDefault(-5, -1), "negative key");
checkEq(2, m.size(), "overwriting does not count");
for (int i = 1; i <= 300_000; i++) m.put(i * 16, i);
checkEq(300_002, m.size(), "size after growing");
boolean ok = true;
for (int i = 1; i <= 300_000; i++) ok &= m.getOrDefault(i * 16, -1) == i;
check(ok, "all values found");
checkEq(-1, m.getOrDefault(17, -1), "missing key");
for (var f : IntIntMap.class.getDeclaredFields()) check(f.getType().isPrimitive() || f.getType().isArray() && f.getType().getComponentType().isPrimitive(), "only primitives: " + f.getName());`, `class IntIntMap {
    private int[] keys = new int[16], vals = new int[16];
    private boolean[] used = new boolean[16];
    private int size;

    void put(int k, int v) {
        if (size * 2 >= keys.length) grow();
        int i = slot(k);
        if (!used[i]) { used[i] = true; keys[i] = k; size++; }
        vals[i] = v;
    }

    int getOrDefault(int k, int d) { int i = slot(k); return used[i] ? vals[i] : d; }
    int size() { return size; }

    private int slot(int k) {
        int h = k * 0x9E3779B9;                       // spreads multiples of 16
        int i = (h ^ h >>> 16) & keys.length - 1;
        while (used[i] && keys[i] != k) i = i + 1 & keys.length - 1;
        return i;
    }

    private void grow() {
        int[] k = keys, v = vals;
        boolean[] u = used;
        keys = new int[k.length * 2]; vals = new int[k.length * 2]; used = new boolean[k.length * 2];
        size = 0;
        for (int i = 0; i < k.length; i++) if (u[i]) put(k[i], v[i]);
    }
}`],
  ['c', 'Pack it into a long', 'Like the mark word: `class Mark` with `static long of(int hash, int age, int lock)` (hash 31 bits, age 4 bits, lock 2 bits, from top to bottom directly one after the other, lock in the lowest bits) and `static int hash(long m)`, `age(long m)`, `lock(long m)`, and `static long older(long m)`: age + 1, at most 15, everything else unchanged. Values that do not fit: `IllegalArgumentException`.', `class Mark {
    static long of(int hash, int age, int lock) { return 0; }
    static int hash(long m) { return 0; }
    static int age(long m) { return 0; }
    static int lock(long m) { return 0; }
    static long older(long m) { return m; }
}`, `java.util.function.BiPredicate<Class<?>, Runnable> throwsE = (c, r) -> { try { r.run(); return false; } catch (Throwable t) { return c.isInstance(t); } };
long m = Mark.of(0x7fffffff, 15, 3);
checkEq((1L << 37) - 1, m, "all bits set: 37 bits");
checkEq(0x7fffffff, Mark.hash(m), "hash");
checkEq(1L, Mark.of(0, 0, 1), "lock is at the bottom");
checkEq(4L, Mark.of(0, 1, 0), "age follows");
checkEq(64L, Mark.of(1, 0, 0), "then the hash");
long x = Mark.of(123456789, 14, 2);
x = Mark.older(x);
checkEq(15, Mark.age(x), "older");
x = Mark.older(x);
checkEq(15, Mark.age(x), "stays at 15");
checkEq(123456789, Mark.hash(x), "hash unchanged");
checkEq(2, Mark.lock(x), "lock unchanged");
check(throwsE.test(IllegalArgumentException.class, () -> Mark.of(1, 16, 0)), "age does not fit");
check(throwsE.test(IllegalArgumentException.class, () -> Mark.of(-1, 0, 0)), "negative hash");
check(throwsE.test(IllegalArgumentException.class, () -> Mark.of(1, 0, 4)), "lock does not fit");`, `class Mark {
    static long of(int hash, int age, int lock) {
        if (hash < 0 || age < 0 || age > 15 || lock < 0 || lock > 3) throw new IllegalArgumentException("does not fit");
        return (long) hash << 6 | age << 2 | lock;
    }
    static int hash(long m) { return (int) (m >>> 6); }
    static int age(long m) { return (int) (m >>> 2) & 15; }
    static int lock(long m) { return (int) m & 3; }
    static long older(long m) { return of(hash(m), Math.min(15, age(m) + 1), lock(m)); }
}`],
],
'allocation': [
  ['m', 'What happens in the normal case with `new Point(1, 2)`?', ['A search in the list of free blocks', 'A system call', 'A pointer in the TLAB is moved forward', 'A lock on the heap'], 2, 'Plus writing the header and the fields.'],
  ['m', 'What is a TLAB?', ['A piece of Eden in which only one thread creates objects', 'A table of threads', 'A part of the stack', 'A cache for strings'], 0, 'Thread-local allocation buffer.'],
  ['m', 'Can another thread read an object in my TLAB?', ['No, never', 'Only with synchronized', 'Only after a collection', 'Yes, if it has a reference'], 3, 'Private is only the right to create in it.'],
  ['m', 'Why does Eden have no gaps?', ['Objects are never freed', 'The collector copies survivors out and empties it completely', 'It is defragmented after each allocation', 'All objects have the same size'], 1, 'So a pointer is enough for allocating.'],
  ['m', 'What happens if Eden is full?', ['OutOfMemoryError', 'A full collection', 'The heap grows without limit', 'A young collection'], 3, 'Afterwards Eden is empty again.'],
  ['m', 'When does an object escape **globally**?', ['When it is a record', 'When it has fields', 'When it is stored in a static field', 'When it is created in a loop'], 2, 'Then any thread can reach it.'],
  ['m', 'What does HotSpot do with an object that does not escape?', ['Scalar replacement: its fields become local variables', 'It is placed on the stack', 'It is freed at the end of the method', 'It goes to the old generation'], 0, 'The object is never created.'],
  ['m', 'Which part of the JVM does escape analysis?', ['javac', 'The interpreter', 'The garbage collector', 'The C2 compiler'], 3, 'So it only works for hot code.'],
  ['m', 'On what does escape analysis depend most?', ['On the heap size', 'On inlining', 'On the number of threads', 'On the garbage collector'], 1, 'What is passed to a call that is not inlined counts as escaped.'],
  ['m', 'What is a **humongous** object in G1?', ['Any array', 'An object over 1 GB', 'An object of at least half a region', 'An object with more than 100 fields'], 2, 'It gets regions of its own in the old generation.'],
  ['m', 'What determines how **often** young collections take place?', ['Allocation rate and size of Eden', 'The number of classes', 'The number of surviving objects', 'The stack size'], 0, 'Rate divided by size.'],
  ['m', 'What determines mainly how **long** a young collection takes?', ['The number of dead objects', 'The surviving objects', 'The size of Eden', 'The size of the metaspace'], 1, 'Dead objects are not touched.'],
  ['m', 'For what is a pool sensible?', ['Small records', 'Strings', 'Iterators', 'Database connections'], 3, 'Creating them takes milliseconds.'],
  ['m', 'Why is a pool of small objects usually slower than `new`?', ['Pools are forbidden', 'The JIT is switched off', 'It needs synchronization and keeps objects alive long', 'Because of the reflection'], 2, 'The TLAB needs neither.'],
  ['m', 'Which JFR event shows who allocates most?', ['jdk.ObjectAllocationSample', 'jdk.ThreadPark', 'jdk.ClassLoad', 'jdk.CPULoad'], 0, 'With class and stack trace, at low overhead.'],
  ['m', 'What is lock elision?', ['Replacing synchronized by ReentrantLock', 'Removing a lock on an object which only one thread can see', 'Locking several objects at once', 'A deadlock detector'], 1, 'Made possible by escape analysis.'],
  ['m', '`log.debug("x={}", build())` with debug turned off. What is true?', ['Nothing is executed', 'build() is removed by javac', 'Only the string is created', 'build() is executed all the same'], 3, 'Arguments are evaluated before the call. Use a guard or a lambda.'],
  ['m', 'How can you raise the time between young collections without changing the code?', ['With a smaller TLAB', 'With more threads', 'With a larger young generation', 'With -Xss'], 2, 'Their duration hardly changes as long as as few objects survive.'],
  ['m', 'Why do fields have default values such as 0 and null?', ['The JVM zeroes the memory in advance', 'The constructor sets them', 'javac writes assignments', 'The garbage collector sets them'], 0, 'The specification requires it, zeroing implements it.'],
  ['m', 'What is true about scalar replacement in practice?', ['It is guaranteed by the specification', 'It may work differently with other code or another JDK version', 'It must be turned on', 'It applies to every record'], 1, 'Measure if something depends on it.'],
  ['o', `public class Main {
    static int top = 0;
    static int alloc(int bytes) { int at = top; top += (bytes + 7) / 8 * 8; return at; }
    public static void main(String[] args) {
        System.out.println(alloc(12) + " " + alloc(20) + " " + alloc(24) + " " + top);
    }
}`, ['0 12 32 56', '16 40 64 64', '0 16 40 64', '0 16 32 48'], 2, 'Sizes 16, 24, 24; the address is the old pointer.'],
  ['o', `String s = "";
long chars = 0;
for (int i = 0; i < 1000; i++) { s += "x"; chars += s.length(); }
System.out.println(chars);`, ['500500', '1000', '1000000', '2000'], 0, 'So many characters are copied for a text of 1000: 1 + 2 + … + 1000.'],
  ['o', `int made = 0;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) { sb.append(i); if (sb.length() == 3) made++; }
System.out.println(sb + " " + made + " " + sb.length());`, ['01234 5 5', '43210 1 5', '012 1 3', '01234 1 5'], 3, 'One builder grows, no new object per step.'],
  ['o', `public class Main {
    static int created = 0;
    record P(int x) { P { created++; } P next() { return new P(x + 1); } }
    public static void main(String[] args) {
        P p = new P(0);
        for (int i = 0; i < 4; i++) p = p.next();
        System.out.println(p.x() + " " + created);
    }
}`, ['4 4', '4 5', '5 5', '0 1'], 1, 'One at the beginning and one per step, whatever the JIT does with them.'],
  ['o', `class Res { static int live = 0; Res() { live++; } }
public class Main {
    static final java.util.ArrayDeque<Res> pool = new java.util.ArrayDeque<>();
    static Res borrow() { Res r = pool.poll(); return r != null ? r : new Res(); }
    public static void main(String[] args) {
        Res a = borrow(), b = borrow();
        pool.add(a);
        Res c = borrow(), d = borrow();
        System.out.println(Res.live + " " + (a == c) + " " + (b == d));
    }
}`, ['4 false false', '2 true true', '3 true false', '3 false false'], 2, 'a is returned and used again as c; for d the pool is empty.'],
  ['o', `public class Main {
    static int calls = 0;
    static String build() { calls++; return "big"; }
    static void debug(boolean on, String s) { if (on) System.out.print(s); }
    static void debug(boolean on, java.util.function.Supplier<String> s) { if (on) System.out.print(s.get()); }
    public static void main(String[] args) {
        debug(false, build());
        debug(false, () -> build());
        debug(false, Main::build);
        System.out.println(calls);
    }
}`, ['1', '0', '3', '2'], 0, 'Only the first variant computes the text although it is not needed.'],
  ['o', `Integer a = 5, b = 5;
Long c = 5L;
System.out.println((a == b) + " " + c.equals(a) + " " + (c == 5));`, ['false true true', 'true true true', 'true false false', 'true false true'], 3, 'A Long is never equal to an Integer with equals; with == 5 it is unboxed.'],
  ['o', `public class Main {
    static final com.sun.management.ThreadMXBean B = (com.sun.management.ThreadMXBean) java.lang.management.ManagementFactory.getThreadMXBean();
    static Object keep;
    public static void main(String[] args) {
        B.getCurrentThreadAllocatedBytes();
        long a = B.getCurrentThreadAllocatedBytes();
        keep = new byte[1_000_000];
        long d = B.getCurrentThreadAllocatedBytes() - a;
        System.out.println(d >= 1_000_000 && d < 1_010_000);
    }
}`, ['false', 'true', '1000016', '0'], 1, 'The counter is exact, with a small overhead for the header.'],
  ['o', `int[] evens = java.util.stream.IntStream.range(0, 10).filter(i -> i % 2 == 0).toArray();
int sum = java.util.stream.Stream.of(1, 2, 3).mapToInt(Integer::intValue).sum();
System.out.println(evens.length + " " + sum);`, ['5 6', '10 6', '5 123', '4 6'], 0, 'IntStream works with int values and without boxing.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        long rate = 1000, eden = 250, pauseMs = 5;             // MB per s, MB
        long perSecond = rate / eden;
        System.out.println(perSecond + " " + perSecond * pauseMs / 10.0 + "%");
    }
}`, ['4 20.0%', '0 0.0%', '4 2.0%', '250 5.0%'], 2, 'Four collections of 5 ms per second are 20 ms of 1000.'],
  ['o', `java.util.List<Integer> l = new java.util.ArrayList<>();
for (int i = 0; i < 3; i++) { int[] t = {i}; l.add(t[0]); t[0] = 9; }
System.out.println(l);`, ['[9, 9, 9]', '[0, 1, 2]', '[0, 9, 9]', '[0, 0, 0]'], 1, 'The number is copied, the array does not escape.'],
  ['o', `java.util.List<int[]> l = new java.util.ArrayList<>();
int[] t = new int[1];
for (int i = 0; i < 3; i++) { t[0] = i; l.add(t); }
System.out.println(l.get(0)[0] + " " + l.get(1)[0] + " " + (l.get(0) == l.get(2)));`, ['0 1 false', '0 1 true', '2 2 false', '2 2 true'], 3, 'A “reused” object in a collection is one and the same: the typical mistake when avoiding allocations.'],
  ['t', 'How does HotSpot allocate an object, and why is this so fast?', 'New objects are created in Eden, which is always filled without gaps. A thread has its own section there, the TLAB, with a pointer to the first free address. For an object of 24 bytes the compiled code increases the pointer by 24, compares it with the end of the TLAB, writes the header and runs the constructor. That is about ten instructions, without a lock or atomic operation.\nOnly if the TLAB is used up does the thread get a new one, with one atomic operation on the pointer of Eden. If Eden is full, a young collection follows. It is fast because the copying collector leaves empty areas without holes, so nobody needs to search for a suitable free block, as malloc does. The price is paid later, in proportion to what survives.'],
  ['t', 'What is escape analysis? What optimizations does it enable?', 'C2 examines for each object created in a compiled method whether a reference can leave the method or the thread. If it is stored in a field or returned, it escapes globally. If it is only passed to a called method, it is an argument escape. If neither, it does not escape.\nObjects that do not escape can be replaced by their fields, as single variables in registers: scalar replacement. Then there is no allocation at all. Locks on objects that only one thread sees are removed. The precondition is inlining, as only what has been inlined can be seen. It is not guaranteed: a large method, a virtual call with several implementations, or merging at the head of a loop can prevent it. I therefore write clear code, measure hot spots, and do not rely on it.'],
  ['t', 'A colleague wants to introduce an object pool to relieve the garbage collector. How do you respond?', 'I first ask for the measurement: how much time is spent in GC, and which classes make up most of the allocation? Short-lived small objects cost almost nothing; a pool makes of them long-lived objects in the old generation, which must be marked in every cycle and whose references to young objects need additional tracking. In addition come synchronization, the danger of returning twice or never, and old values in a reused object.\nPools are useful where creation is really expensive or the resource is limited: connections, platform threads, direct buffers, very large arrays. If the profile shows a hot spot, there are usually better means: avoid unnecessary texts for logging, primitive instead of boxed types, processing as a stream, a larger young generation. And if a pool is still needed, use a tested library.'],
  ['t', 'How do you find out which code allocates most in production?', 'With Java Flight Recorder: `jcmd <pid> JFR.start duration=60s filename=a.jfr`, the overhead is about one percent. The event jdk.ObjectAllocationSample records samples with class, size and stack trace. In JDK Mission Control I look at the view of memory allocations by class and then as a flame graph by method. async-profiler with -e alloc provides the same as a flame graph directly.\nThen I look for the widest bars in our own code. Typical finds: JSON or toString for logging which is switched off, string concatenation in loops, reading whole files as byte arrays, boxing in large collections, regular expressions compiled again with each call. I change one thing, measure the allocation rate again, for example from the GC log, and check whether the latency has really improved.'],
  ['t', 'What are humongous objects, what problems do they cause and what helps?', 'G1 divides the heap into regions of 1 to 32 MB. An object of at least half a region is humongous: it does not go into Eden, but gets its own contiguous regions, assigned to the old generation. The rest of the last region stays unused. With regions of 4 MB this concerns arrays of 2 MB and more, for instance whole files, large JSON texts, or the table of a growing HashMap.\nConsequences: waste of memory, a marking cycle that begins early (“G1 Humongous Allocation” in the log), and in fragmented heaps a full collection, because no contiguous regions can be found. What helps: process data in pieces, set the capacity of collections from the start, reuse buffers, or enlarge the regions with -XX:G1HeapRegionSize. ZGC handles large objects differently and has less trouble with them.'],
  ['t', 'Are objects in Java ever placed on the stack?', 'As far as the language is concerned: the question is left open, the specification only says that objects are on the heap, and a program cannot tell the difference. In HotSpot the precise answer is: no, there is no stack allocation of whole objects. What C2 does is scalar replacement. An object that does not escape is split into its fields, and each becomes an independent variable in a register or a stack slot. A contiguous object with a header never exists.\nThe difference matters in practice: as soon as the object as a whole is needed, for example as an argument of a method that was not inlined, it must be created on the heap. Other virtual machines, such as GraalVM with partial escape analysis, go further and create it only in the branch where it escapes.'],
  ['t', 'How do allocation rate, size of the young generation, and pauses relate to each other?', 'The interval between two young collections is the size of Eden divided by the allocation rate. With 600 MB and 300 MB/s one takes place every two seconds. Its duration depends on the number of surviving objects, because only these are copied; the dead ones cost nothing. The share of time is duration divided by interval.\nFrom this follow two levers. Reduce the rate: fewer collections, and it also relieves the memory bus. Enlarge Eden: the interval becomes longer, more requests finish in the meantime, so relatively fewer objects survive, and the duration remains about the same. The limit is when much really lives long, or when the heap becomes too small for the old generation. With G1 one does not set the size by hand, but a pause target, and G1 chooses Eden accordingly.'],
  ['t', 'Why can avoiding allocation make code worse?', 'A common pattern is reusing mutable objects: one buffer, one “current row”, one formatter in a field. This saves a few nanoseconds per object, but the code gets states that live longer than the operation. If somebody stores the object in a list, all entries point to the same one; if two threads use it, the data mix. Such errors are rare, depend on timing, and are expensive.\nImmutable small objects avoid all this, and the JVM is built for them: TLAB, copying collector, escape analysis. Often the manual optimization even prevents scalar replacement, since the object is now in a field and escapes. So: first write clearly, then measure, and only in the proven hot spot reuse something, limited to one method, with a comment giving the measured gain.'],
  ['t', 'Which objects of everyday code does the JIT typically remove completely?', 'The iterator of a for-each loop over an ArrayList: hasNext and next are small and are inlined, the iterator stays in the method. Boxed sums and counters, whose box is immediately opened again. Small records as intermediate results or as a return value of an inlined method, for example a Range or Point. Optional in a short chain with map and orElse. Lambdas that are passed to an inlined method, and varargs arrays with few elements.\nThe condition is always that the method is hot and everything is inlined. It often does not work with streams with many steps, since the pipeline objects pass through several virtual calls; with interfaces with three or more implementations at one call site; and with very large methods. And nothing of it applies in the first seconds after the start, when the code is interpreted.'],
  ['t', 'What is the difference between allocation rate and promotion rate, and which is the more serious sign?', 'The allocation rate says how many megabytes per second are newly created in Eden. A high value leads to frequent but usually short young collections. The promotion rate says how much of it is moved to the old generation, because it has survived long enough or there was no room in the survivor area. The old generation must be marked and cleaned at much greater expense.\nSo a high promotion rate is the more serious sign: it shows that objects live a little too long for the young generation. Typical causes are requests that take long, large batches held in memory, caches with a short lifetime, or a young generation that is too small. Both can be seen in the GC log: occupancy before and after the collection, and the growth of the old regions. If the old generation after each mixed cycle keeps rising, it is a leak.'],
  ['c', 'Build a TLAB', 'Write `class Tlab` with constructor `Tlab(java.util.concurrent.atomic.AtomicInteger edenTop, int edenSize, int size)` and `int allocate(int bytes)`: addresses rounded to 8; fast path within its own buffer **without** touching `edenTop`; otherwise fetch a new buffer of `size` bytes with a CAS loop; -1 if Eden has no room. Objects larger than `size` go directly into Eden and leave the buffer unchanged. Each thread has its own `Tlab`.', `import java.util.concurrent.atomic.*;

class Tlab {
    Tlab(AtomicInteger edenTop, int edenSize, int size) { }
    int allocate(int bytes) { return -1; }
}`, `var top = new java.util.concurrent.atomic.AtomicInteger();
var a = new Tlab(top, 4096, 256); var b = new Tlab(top, 4096, 256);
checkEq(0, a.allocate(20), "first object");
checkEq(256, b.allocate(8), "the second thread has its own buffer");
checkEq(24, a.allocate(8), "20 was rounded up to 24");
checkEq(512, top.get(), "Eden pointer moved only twice");
checkEq(512, a.allocate(1000), "large: directly in Eden");
checkEq(32, a.allocate(8), "the buffer is still in use");
checkEq(1512, a.allocate(232), "does not fit any more: new buffer");
checkEq(-1, a.allocate(4000), "Eden full");
var t2 = new java.util.concurrent.atomic.AtomicInteger();
var seen = java.util.concurrent.ConcurrentHashMap.<Integer>newKeySet();
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { var t = new Tlab(t2, 1 << 20, 1024); int at; while ((at = t.allocate(16)) >= 0) seen.add(at); }); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq((1 << 20) / 16, seen.size(), "four threads: every address exactly once");`, `import java.util.concurrent.atomic.*;

class Tlab {
    private final AtomicInteger edenTop;
    private final int edenSize, size;
    private int top, end;

    Tlab(AtomicInteger edenTop, int edenSize, int size) { this.edenTop = edenTop; this.edenSize = edenSize; this.size = size; }

    int allocate(int bytes) {
        int n = (bytes + 7) / 8 * 8;
        if (top + n <= end) { int at = top; top += n; return at; }
        if (n > size) return bump(n);
        int start = bump(size);
        if (start < 0) return -1;
        top = start + n;
        end = start + size;
        return start;
    }

    private int bump(int n) {
        while (true) {
            int at = edenTop.get();
            if (at + n > edenSize) return -1;
            if (edenTop.compareAndSet(at, at + n)) return at;
        }
    }
}`],
  ['c', 'Statistics without objects', 'Write `class Stats` with `static long sumOfSquares(int n)`: sum of i² for i in 0 … n−1 (as `long`), which allocates **nothing** per element, and `static int[] histogram(java.util.List<String> words)`: at index i the number of words of length i, as short as possible (length = longest word + 1; empty list → length 0), in a single array that is allocated once.', `import java.util.*;

class Stats {
    static long sumOfSquares(int n) { return java.util.stream.Stream.iterate(0L, x -> x + 1).limit(n).map(x -> x * x).reduce(0L, Long::sum); }
    static int[] histogram(List<String> words) { return new int[0]; }
}`, `checkEq(285L, Stats.sumOfSquares(10), "0 … 9");
checkEq(0L, Stats.sumOfSquares(0), "nothing");
checkEq(333332833333500000L, Stats.sumOfSquares(1_000_000), "large: needs long");
checkEq("[0, 1, 2, 0, 1]", Arrays.toString(Stats.histogram(List.of("a", "bb", "cc", "dddd"))), "histogram");
checkEq("[1]", Arrays.toString(Stats.histogram(List.of(""))), "an empty word");
checkEq(0, Stats.histogram(List.of()).length, "an empty list");`, `import java.util.*;

class Stats {
    static long sumOfSquares(int n) {
        long sum = 0;
        for (long i = 0; i < n; i++) sum += i * i;
        return sum;
    }

    static int[] histogram(List<String> words) {
        int longest = -1;
        for (String w : words) longest = Math.max(longest, w.length());
        int[] count = new int[longest + 1];
        for (String w : words) count[w.length()]++;
        return count;
    }
}`],
  ['c', 'Does it escape?', 'Write `class Escape` with `static String of(java.util.List<String> ops)`: classify what happens to an object `p`. `"return"`, `"field"`, `"collection"`, `"thread"` → `"global"`. `"call"` (not inlined) → `"argument"`. Everything else (`"read"`, `"write"`, `"inlined"`) → `"none"`. The worst case counts. And `static long bytes(java.util.List<String> ops, int size, long n)`: allocated bytes for n iterations (0 only with `"none"`), sizes rounded up to 8.', `import java.util.*;

class Escape {
    static String of(List<String> ops) { return "global"; }
    static long bytes(List<String> ops, int size, long n) { return size * n; }
}`, `checkEq("none", Escape.of(List.of("write", "read", "inlined")), "local");
checkEq("none", Escape.of(List.of()), "unused");
checkEq("argument", Escape.of(List.of("read", "call")), "passed on");
checkEq("global", Escape.of(List.of("call", "field", "read")), "the worst counts");
for (String g : List.of("return", "field", "collection", "thread")) checkEq("global", Escape.of(List.of(g)), g);
checkEq(0L, Escape.bytes(List.of("read"), 20, 1_000_000), "scalar replacement");
checkEq(24_000_000L, Escape.bytes(List.of("call"), 20, 1_000_000), "argument escape allocates too");
checkEq(72_000_000_000L, Escape.bytes(List.of("field"), 24, 3_000_000_000L), "no overflow");`, `import java.util.*;

class Escape {
    static String of(List<String> ops) {
        String worst = "none";
        for (String op : ops) {
            switch (op) {
                case "return", "field", "collection", "thread" -> { return "global"; }
                case "call" -> worst = "argument";
                default -> { }
            }
        }
        return worst;
    }

    static long bytes(List<String> ops, int size, long n) {
        return of(ops).equals("none") ? 0 : (size + 7L) / 8 * 8 * n;
    }
}`],
],
'reference-types': [
  ['m', 'When may the garbage collector remove an object?', ['When it has not been used for a long time', 'When it can no longer be reached strongly from a root', 'When its reference counter is zero', 'When close() was called'], 1, 'Reachability decides, not use.'],
  ['m', 'Which of these is **not** a GC root?', ['A local variable of a running method', 'A static field of a loaded class', 'A running thread', 'An object in the old generation'], 3, 'Being old does not keep an object alive.'],
  ['m', 'A and B refer to each other, nobody else refers to them. What happens?', ['Both are removed', 'Neither is ever removed', 'Only A is removed', 'OutOfMemoryError'], 0, 'Cycles without a path from a root are garbage.'],
  ['m', 'When are soft references cleared?', ['At each young collection', 'After 60 seconds', 'When memory is scarce, at the latest before an OutOfMemoryError', 'Never'], 2, 'So they survive for long with much free heap.'],
  ['m', 'What does `PhantomReference.get()` return?', ['Always null', 'The object until the next GC', 'A copy', 'An Optional'], 0, 'So the object cannot be brought back to life.'],
  ['m', 'What is a `ReferenceQueue` for?', ['For passing objects between threads', 'For the order of the collection', 'For delaying the GC', 'To learn which references have been cleared'], 3, 'The collector puts the reference object into it.'],
  ['m', 'Which part does `WeakHashMap` hold weakly?', ['The values', 'The keys', 'Both', 'The table'], 1, 'The values are held strongly.'],
  ['m', 'Why are string literals unsuitable as keys of a `WeakHashMap`?', ['They cannot be compared', 'They have no hash', 'They are held by their class and never disappear', 'They are too long'], 2, 'So the entry stays for ever.'],
  ['m', 'What is recommended for a cache?', ['HashMap<K, SoftReference<V>>', 'WeakHashMap<K, V>', 'A static HashMap', 'A cache with a maximum size, such as Caffeine'], 3, 'Then you decide about size and lifetime.'],
  ['m', 'What is wrong with `if (ref.get() != null) ref.get().use();`?', ['The object can be removed between the two calls', 'get() is slow', 'get() may be called only once', 'Nothing'], 0, 'Copy into a local variable first.'],
  ['m', 'Why must the action of a `Cleaner` not be a lambda that uses fields of the object?', ['Lambdas are not serializable', 'The lambda captures this, so the object stays reachable', 'Lambdas run only once', 'The compiler forbids it'], 1, 'Use a static class or record for the state.'],
  ['m', 'What is the state of `finalize()`?', ['Recommended for files', 'Removed in Java 9', 'Deprecated for removal since Java 18', 'Only for native methods'], 2, 'Alternatives are AutoCloseable and Cleaner.'],
  ['m', 'How is the entry for a `ThreadLocal` held in the thread?', ['Key strong, value weak', 'Both weak', 'Both soft', 'Key weak, value strong'], 3, 'Therefore remove() is needed with pools.'],
  ['m', 'A non-static inner class is registered as a listener. What else is held?', ['The outer object', 'Nothing', 'The thread', 'The class loader only'], 0, 'Through the hidden field this$0.'],
  ['m', 'What is the most useful function in a heap dump for a leak?', ['The list of threads', 'The path to the GC root without weak references', 'The size of the metaspace', 'The list of packages'], 1, 'It shows who holds the object.'],
  ['m', 'Does `x = null;` at the end of a method help the collector?', ['Yes, always', 'Yes, with large objects', 'Almost never, the JIT knows that x is no longer used', 'It is forbidden'], 2, 'With fields of long-lived objects it can help.'],
  ['m', 'What does `System.gc()` promise according to the specification?', ['A full collection', 'A young collection', 'That all weak references are cleared', 'Nothing definite, it is a suggestion'], 3, 'HotSpot runs a full collection, unless it is disabled.'],
  ['m', 'What does `Reference.reachabilityFence(obj)` do?', ['It keeps obj strongly reachable up to this point', 'It clears obj', 'It starts a collection', 'It makes obj immutable'], 0, 'Important with objects that have a cleaner.'],
  ['m', 'An object is held by a `WeakReference` and by a field of a static map. What happens at the next GC?', ['It is removed', 'It stays, the strongest path counts', 'Only the weak reference is cleared', 'An exception'], 1, 'Weak references neither hold nor release.'],
  ['m', 'How often does `cleanable.clean()` execute the action?', ['With each call', 'Never, only the GC does', 'At most once, however often it is called', 'Twice: by call and by GC'], 2, 'So close() can be called repeatedly.'],
  ['o', `import java.lang.ref.*;
public class Main {
    public static void main(String[] args) {
        Object o = new Object();
        var w = new WeakReference<>(o);
        System.gc();
        System.out.print((w.get() != null) + " ");
        Reference.reachabilityFence(o);
        o = null;
        System.gc();
        System.out.println(w.get() != null);
    }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'Strongly held first, afterwards only weakly.'],
  ['o', `import java.lang.ref.*;
public class Main {
    public static void main(String[] args) {
        var s = new SoftReference<>(new Object());
        var w = new WeakReference<>(new Object());
        var p = new PhantomReference<>(new Object(), new ReferenceQueue<>());
        System.gc();
        System.out.println((s.get() != null) + " " + (w.get() != null) + " " + (p.get() != null));
    }
}`, ['true true false', 'true false false', 'false false false', 'true false true'], 1, 'There is enough memory, so the soft one survives.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) throws Exception {
        Map<Object, String> m = new WeakHashMap<>();
        Object held = new Object();
        m.put(held, "a"); m.put(new Object(), "b"); m.put("literal", "c");
        System.gc(); Thread.sleep(50);
        System.out.println(m.size() + " " + m.get(held) + " " + m.containsValue("b"));
        java.lang.ref.Reference.reachabilityFence(held);
    }
}`, ['2 a false', '3 a true', '1 a false', '0 null false'], 0, 'Only the key without another reference has gone.'],
  ['o', `import java.util.*;
public class Main {
    static class K { }
    public static void main(String[] args) throws Exception {
        Map<K, Object> m = new WeakHashMap<>();
        for (int i = 0; i < 10; i++) { K k = new K(); m.put(k, List.of(k)); }
        System.gc(); Thread.sleep(50);
        System.out.println(m.size());
    }
}`, ['0', '1', '9', '10'], 3, 'Each value refers to its key, so all keys remain reachable.'],
  ['o', `import java.lang.ref.Cleaner;
public class Main {
    public static void main(String[] args) {
        Cleaner.Cleanable c = Cleaner.create().register(new Object(), () -> System.out.print("clean "));
        c.clean();
        c.clean();
        System.out.println("end");
    }
}`, ['end', 'clean end', 'clean clean end', 'end clean'], 1, 'The action runs at most once.'],
  ['o', `import java.lang.ref.*;
public class Main {
    static class Node { Node next; }
    public static void main(String[] args) {
        Node a = new Node(), b = new Node();
        a.next = b; b.next = a;
        var w = new WeakReference<>(a);
        a = null; b = null;
        System.gc();
        System.out.println(w.get());
    }
}`, ['The name of the object with a hash', 'an OutOfMemoryError', 'null', 'an endless loop'], 2, 'A cycle without a root is garbage.'],
  ['o', `import java.lang.ref.*;
public class Main {
    class Inner { }
    byte[] data = new byte[1000];
    public static void main(String[] args) {
        Main outer = new Main();
        var w = new WeakReference<>(outer);
        Runnable r = new Runnable() { int n = outer.data.length; public void run() { System.out.println(outer.data.length + n); } };
        System.gc();
        System.out.print((w.get() != null) + " ");
        r.run();
    }
}`, ['true 2000', 'false 2000', 'true 1000', 'false NullPointerException'], 0, 'The anonymous class has captured outer and keeps it alive.'],
  ['o', `import java.lang.ref.*;
public class Main {
    public static void main(String[] args) throws Exception {
        var q = new ReferenceQueue<Object>();
        var w = new WeakReference<>(new Object(), q);
        System.out.print((q.poll() == null) + " ");
        System.gc();
        System.out.println((q.remove(2000) == w) + " " + w.refersTo(null));
    }
}`, ['false true true', 'true false true', 'true true false', 'true true true'], 3, 'After the collection the reference object arrives in the queue.'],
  ['o', `import java.util.*;
public class Main {
    static class Key { int id; Key(int i) { id = i; } public int hashCode() { return id; } public boolean equals(Object o) { return o instanceof Key k && k.id == id; } }
    public static void main(String[] args) {
        Map<Key, String> m = new HashMap<>();
        Key k = new Key(1);
        m.put(k, "v");
        k.id = 2;
        System.out.println(m.get(k) + " " + m.remove(k) + " " + m.size());
    }
}`, ['v v 0', 'null null 1', 'null v 0', 'v null 1'], 1, 'The changed key is searched in another bucket; the entry leaks.'],
  ['o', `import java.util.*;
public class Main {
    interface Listener { void on(String s); }
    static class Bus { List<Listener> l = new ArrayList<>(); void add(Listener x) { l.add(x); } void remove(Listener x) { l.remove(x); } }
    static class View { void on(String s) { } }
    public static void main(String[] args) {
        Bus bus = new Bus(); View v = new View();
        bus.add(v::on);
        bus.remove(v::on);
        System.out.println(bus.l.size());
    }
}`, ['0', 'ConcurrentModificationException', '1', '2'], 2, 'Each v::on creates a new object, so nothing is removed. Keep the listener in a field.'],
  ['o', `import java.lang.ref.*;
public class Main {
    static class Res implements AutoCloseable {
        static final Cleaner C = Cleaner.create();
        final Cleaner.Cleanable c;
        Res() { c = C.register(this, () -> System.out.print("freed ")); }
        public void close() { System.out.print("close "); c.clean(); }
    }
    public static void main(String[] args) {
        try (var r = new Res()) { System.out.print("use "); }
        System.out.println("end");
    }
}`, ['use close freed end', 'use freed close end', 'use end close freed', 'use close end'], 0, 'This lambda uses no field of Res, so it does not capture the object.'],
  ['o', `ThreadLocal<String> t = ThreadLocal.withInitial(() -> "init");
t.set("a");
String x = t.get();
t.remove();
System.out.println(x + " " + t.get());`, ['a a', 'a null', 'init a', 'a init'], 3, 'After remove the initial value is created again.'],
  ['t', 'Explain how the garbage collector decides what is garbage.', 'It starts at the GC roots: local variables in the stack frames of all threads, static fields of loaded classes, running threads, JNI references, and a few internal structures. From there it follows all references through fields and array elements and marks each object reached. What is not marked is garbage.\nThe consequence: objects which refer to each other but cannot be reached from a root are removed, unlike with pure reference counting. The reverse also holds: an object that is never used again remains as long as a path exists. That is the memory leak in Java. Special references from java.lang.ref do not count as strong paths; depending on the kind, they are cleared at once or only when memory is scarce.'],
  ['t', 'Compare strong, soft, weak and phantom references, with one sensible use for each.', 'Strong references are ordinary variables and fields; they keep objects alive without condition. Soft references are cleared when memory becomes scarce, and in any case before an OutOfMemoryError. They were intended for caches, but are only useful for data that is easily recomputed and where the size does not matter.\nWeak references are cleared at the next collection as soon as no strong or soft path exists. They are suitable for additional data on foreign objects, as with WeakHashMap, for listeners without a defined end, and for tests that prove a release. Phantom references never give the object, but report through a queue that it is gone. They are the basis of Cleaner, with which one frees native resources. In business code one needs the last three very rarely.'],
  ['t', 'Why is `SoftReference` not a good basis for a cache?', 'Because the garbage collector then makes decisions that belong to the application. HotSpot keeps soft objects depending on the free memory and the time since the last access, by default one second per free megabyte. With a large heap the cache therefore grows until the old generation is full, which makes collections longer. When memory becomes scarce, a large part is cleared at once; the hit rate collapses, and the load hits the database at the worst moment.\nIn addition, nothing can be configured per entry: no maximum size, no expiry, no statistics. A cache with a bound, such as Caffeine, removes single entries by use, can expire them, loads each key only once, and provides metrics. Its memory need can be calculated and considered in the heap size.'],
  ['t', 'How does `WeakHashMap` work, what is it suitable for, and what is its trap?', 'Each entry is itself a WeakReference to the key and is registered with a ReferenceQueue. If the key is no longer held anywhere else, the collector clears the reference and puts the entry into the queue. With the next access to the map these entries are removed. So the data of an object disappears together with it, for instance for additional data on objects of a library which one cannot extend.\nTrap one: the values are strong. If a value refers to its key directly or indirectly, the key stays reachable and nothing is freed. Trap two: equals and hashCode are used, so with keys such as strings the lifetime of the entry depends on which equal object was inserted. Literals never go. Trap three: no thread safety, and size() may shrink without any visible action.'],
  ['t', 'How do you correctly implement a class that holds a native resource?', 'It implements AutoCloseable, and the normal way is try-with-resources: deterministic, immediate, with clear errors. In addition I register a Cleaner as a safety net for callers who forget close(). For this there is a static Cleaner, and a private static class or record State with the handle, which implements Runnable and releases it. In the constructor I call CLEANER.register(this, state), and close() calls cleanable.clean(), so that the action runs at most once.\nThe important thing is that State does not refer to the object itself, so no lambda with this and no non-static inner class. Methods that work with the handle for some time can end with Reference.reachabilityFence(this), so that the object is not cleaned up during the call. In a debug mode the action may log that close() was forgotten. finalize I do not use any more.'],
  ['t', 'Name typical memory leaks in Java and the cure for each.', 'Static collections or caches without a bound: use a cache with a maximum size and expiry. Listeners that are registered but not removed: unsubscribe in close(), and keep the listener in a field, since a method reference creates a new object each time. ThreadLocal in pools: remove() in finally, or ScopedValue. Non-static inner classes and lambdas that hold a large outer object: static classes, and copy only the necessary values into local variables.\nUnbounded queues in executors: a bounded queue with a policy. Changed keys in a HashMap: immutable keys. Class loader leaks with redeployments: stop threads, deregister drivers. For all of them: in the heap dump one sees the path from the root, and the cure is nearly always to define the end of life, not to insert a WeakReference somewhere.'],
  ['t', 'How do you proceed if the heap of an application grows slowly over days?', 'First I confirm the leak: not the sawtooth itself, but the value **after** a mixed or full collection must rise. Then I take two heap dumps some hours apart, with jcmd GC.heap_dump; attention, this stops the application for a while, and the file contains personal data. A cheap first look is GC.class_histogram twice, comparing the number of objects.\nIn Eclipse MAT I look at the dominator tree: which object holds the most, and which class grows between the dumps. For an example I show the path to the GC roots, without weak and soft references. The path names the responsible field, for instance a static map or a list of listeners. I correct this, write a test that shows the release with a WeakReference, and check the curve after the deployment.'],
  ['t', 'What is wrong with `finalize()`, and what replaces it?', 'It is not certain when it runs, or whether it runs at all; there is no guarantee before the process ends. Objects with finalize need at least two collections: first they are put into a queue, a single thread calls the methods, and only then can they be freed. If this thread is slower than the creation, memory fills up. Exceptions are swallowed, and the method can store this somewhere and bring the object back to life, which is a source of security holes too.\nSince Java 18 it is deprecated for removal and can be switched off with --finalization=disabled. The replacement is AutoCloseable with try-with-resources for the normal case, and Cleaner as a safety net. With Cleaner no resurrection is possible, since the action does not get the object, and close() and the cleaner cannot both release.'],
  ['t', 'What does it mean that an object can be removed while one of its methods is still running?', 'Reachability refers to what the running program can still use, not to the block in the source. If a method of the object reads the field handle into a register at the beginning and does not use this any more afterwards, then the JIT regards the object as dead from this point. If nobody else holds it, the collector may remove it and the cleaner may release the handle, while the method is still working with it.\nFor ordinary objects this is invisible and only an advantage. It becomes dangerous with native resources: access to freed memory. The solution is Reference.reachabilityFence(this), usually in finally at the end of the method; it guarantees that the object is strongly reachable up to this line. The JDK does this in DirectByteBuffer, for example. With try-with-resources the variable is used at the end by close(), so the problem does not arise.'],
  ['t', 'How do you test that an object is released after `close()`?', 'I create the object in the test, put it in a WeakReference, perform the typical use including registering and close(), and then set the strong variable to null. Then I call System.gc() in a loop with short pauses until ref.refersTo(null) is true, with a limit of a few seconds. If the limit is exceeded, the test fails, and I can write a heap dump on failure in order to see the path.\nTo be observed: the object must not be held by something else in the test, for example by a captured variable or the parameter of a helper method in a running frame; so I create it in a method of its own. The test needs a JVM without DisableExplicitGC. It is useful for things with a lifecycle such as plugins, views and listeners, not for ordinary value objects.'],
  ['c', 'A weak set of listeners', 'Write `class Bus` with `void subscribe(java.util.function.Consumer<String> l)`, `void publish(String s)` (in order of subscription) and `int size()` (living ones). Listeners are held **weakly**: if the subscriber keeps no reference, the listener disappears after a collection and is removed at the next `publish` or `size`.', `import java.util.*;
import java.util.function.*;

class Bus {
    private final List<Consumer<String>> all = new ArrayList<>();
    void subscribe(Consumer<String> l) { all.add(l); }
    void publish(String s) { all.forEach(l -> l.accept(s)); }
    int size() { return all.size(); }
}`, `class Sub implements Consumer<String> { final List<String> got; final String n; Sub(List<String> g, String n) { got = g; this.n = n; } public void accept(String s) { got.add(n + s); } }
var got = new ArrayList<String>();
var bus = new Bus();
Sub a = new Sub(got, "a"), c = new Sub(got, "c");
bus.subscribe(a); bus.subscribe(new Sub(got, "b")); bus.subscribe(c);
for (int i = 0; i < 50 && bus.size() > 2; i++) { System.gc(); Thread.sleep(10); }
checkEq(2, bus.size(), "b is gone");
bus.publish("1");
checkEq("[a1, c1]", got.toString(), "the held ones, in order");
java.lang.ref.Reference.reachabilityFence(a);
a = null;
for (int i = 0; i < 50 && bus.size() > 1; i++) { System.gc(); Thread.sleep(10); }
bus.publish("2");
checkEq("[a1, c1, c2]", got.toString(), "a is gone too");
java.lang.ref.Reference.reachabilityFence(c);`, `import java.lang.ref.*;
import java.util.*;
import java.util.function.*;

class Bus {
    private final List<WeakReference<Consumer<String>>> all = new ArrayList<>();

    void subscribe(Consumer<String> l) { all.add(new WeakReference<>(l)); }

    void publish(String s) {
        for (Iterator<WeakReference<Consumer<String>>> it = all.iterator(); it.hasNext(); ) {
            Consumer<String> l = it.next().get();
            if (l == null) it.remove(); else l.accept(s);
        }
    }

    int size() {
        all.removeIf(r -> r.refersTo(null));
        return all.size();
    }
}`],
  ['c', 'Mark what is alive', 'Write `class Reach` with `static java.util.Set<String> garbage(java.util.Map<String, java.util.List<String>> refs, java.util.Set<String> roots)`: `refs` contains every object with the objects it refers to. Return all objects which are **not** reachable from the roots, sorted. Cycles and long chains (100 000) must work.', `import java.util.*;

class Reach {
    static Set<String> garbage(Map<String, List<String>> refs, Set<String> roots) { return new TreeSet<>(); }
}`, `Map<String, List<String>> g = new HashMap<>();
g.put("a", List.of("b")); g.put("b", List.of("a", "c")); g.put("c", List.of());
g.put("x", List.of("y")); g.put("y", List.of("x", "c"));
checkEq("[x, y]", Reach.garbage(g, Set.of("a")).toString(), "a cycle without a root is garbage");
checkEq("[]", Reach.garbage(g, Set.of("a", "x")).toString(), "two roots");
checkEq("[a, b, c, x, y]", Reach.garbage(g, Set.of()).toString(), "no roots");
checkEq("[a, b, x, y]", Reach.garbage(g, Set.of("c")).toString(), "references to c do not keep anybody alive");
Map<String, List<String>> chain = new HashMap<>();
for (int i = 0; i < 100_000; i++) chain.put("n" + i, i + 1 < 100_000 ? List.of("n" + (i + 1)) : List.of());
checkEq(0, Reach.garbage(chain, Set.of("n0")).size(), "a long chain without StackOverflowError");`, `import java.util.*;

class Reach {
    static Set<String> garbage(Map<String, List<String>> refs, Set<String> roots) {
        Set<String> marked = new HashSet<>(roots);
        Deque<String> todo = new ArrayDeque<>(roots);
        while (!todo.isEmpty())
            for (String to : refs.getOrDefault(todo.pop(), List.of()))
                if (marked.add(to)) todo.push(to);
        Set<String> rest = new TreeSet<>(refs.keySet());
        rest.removeAll(marked);
        return rest;
    }
}`],
  ['c', 'Release exactly once', 'Write `class Pool` with `Lease borrow()` and `int open()`. `Lease` (nested static class) implements `AutoCloseable` without a checked exception. `open()` is the number of leases not yet released. `close()` releases, any number of calls counts once. Forgotten leases are released by a `Cleaner` after a collection.', `class Pool {
    static class Lease implements AutoCloseable { public void close() { } }
    Lease borrow() { return new Lease(); }
    int open() { return 0; }
}`, `var p = new Pool();
var a = p.borrow(); var b = p.borrow();
checkEq(2, p.open(), "two are open");
a.close(); a.close();
checkEq(1, p.open(), "closing twice counts once");
b.close();
checkEq(0, p.open(), "all released");
for (int i = 0; i < 10; i++) p.borrow();
check(p.open() <= 10, "forgotten leases");
for (int i = 0; i < 100 && p.open() > 0; i++) { System.gc(); Thread.sleep(20); }
checkEq(0, p.open(), "released by the cleaner");
try (var c = p.borrow()) { checkEq(1, p.open(), "try-with-resources"); }
checkEq(0, p.open(), "after the block");`, `import java.lang.ref.Cleaner;
import java.util.concurrent.atomic.AtomicInteger;

class Pool {
    private static final Cleaner CLEANER = Cleaner.create();
    private final AtomicInteger open = new AtomicInteger();

    private record Release(AtomicInteger open) implements Runnable {
        public void run() { open.decrementAndGet(); }
    }

    static class Lease implements AutoCloseable {
        private final Cleaner.Cleanable cleanable;
        private Lease(AtomicInteger open) {
            open.incrementAndGet();
            cleanable = CLEANER.register(this, new Release(open));
        }
        @Override public void close() { cleanable.clean(); }
    }

    Lease borrow() { return new Lease(open); }
    int open() { return open.get(); }
}`],
],
'gc-fundamentals': [
  ['m', 'On what does the time for marking depend?', ['On the amount of garbage', 'On the living objects and their references', 'On -Xmx', 'On the number of classes'], 1, 'Garbage is never visited.'],
  ['m', 'What is the disadvantage of sweeping without compacting?', ['The application must stand still twice', 'Living objects are lost', 'It needs a second heap', 'The free space is split into holes'], 3, 'Then a large object may not fit although enough is free.'],
  ['m', 'Why is copying suitable for the young generation?', ['Because hardly anything survives', 'Because the objects are large', 'Because no references have to be changed', 'Because it needs no additional memory'], 0, 'The cost depends only on the survivors.'],
  ['m', 'What does the weak generational hypothesis say?', ['Old objects refer to young ones', 'Weak references die first', 'Most objects die young', 'Each generation has the same size'], 2, 'The division of the heap is built on it.'],
  ['m', 'What happens at a young collection with Eden?', ['It is compacted', 'It is empty afterwards', 'It becomes the old generation', 'It is halved'], 1, 'Survivors are copied out of it.'],
  ['m', 'Why are there two survivor areas?', ['One per processor', 'One for large, one for small objects', 'For safety', 'The target of the copying must be empty'], 3, 'They exchange roles with each collection.'],
  ['m', 'When is an object promoted to the old generation?', ['At the age limit or if the survivor area is too full', 'After one second', 'When it is larger than 1 KB', 'When it has been used 15 times'], 0, 'The age counts survived collections.'],
  ['m', 'What does the card table store?', ['The ages', 'The free blocks', 'Where old objects may refer to young ones', 'The identity hashes'], 2, 'Each card stands for 512 bytes.'],
  ['m', 'What is a write barrier in the GC sense?', ['A lock', 'Additional instructions when storing a reference', 'A volatile field', 'A limit for writing to the heap'], 1, 'For example marking the card as dirty.'],
  ['m', 'What does “stop-the-world” mean?', ['The JVM is ended', 'Only the GC threads stop', 'The processor is stopped', 'All application threads stand still'], 3, 'During this phase references can be changed safely.'],
  ['m', 'What is the difference between parallel and concurrent?', ['Parallel: several GC threads. Concurrent: next to the running application', 'No difference', 'Parallel is slower', 'Concurrent needs only one processor'], 0, 'Serial is neither, Parallel only the first, ZGC both.'],
  ['m', 'What is a safepoint?', ['A backup of the heap', 'The end of a full GC', 'A place in the code where a thread can be stopped and its references are known', 'A transaction'], 2, 'For example at the return of a method.'],
  ['m', 'What is “time to safepoint”?', ['The duration of the GC', 'The time until the last thread has stopped', 'The time between two collections', 'The life of an object'], 1, 'It comes on top of the pause of the GC.'],
  ['m', 'What does a full collection mean with G1?', ['Normal, every few seconds', 'A young collection with many threads', 'The beginning of marking', 'An emergency, the reason is in brackets in the log'], 3, 'The whole heap is compacted with a standstill.'],
  ['m', 'What does a mixed collection of G1 contain?', ['The young generation and some old regions', 'Heap and metaspace', 'Only old regions', 'The code cache'], 0, 'Those with the most garbage first.'],
  ['m', 'Which rule of thumb applies to the heap size?', ['Exactly as large as the living data', 'Always half of the memory', 'About three times the living data', '1 GB per thread'], 2, 'Too little reserve means frequent collections.'],
  ['m', 'What is throughput with a garbage collector?', ['Bytes per second freed', 'The share of time left to the application', 'The longest pause', 'The number of collections'], 1, '1 minus GC time by total time.'],
  ['m', 'What is “premature promotion”?', ['Objects get old before they are used', 'A class is loaded too early', 'The JIT compiles too early', 'Short-lived objects reach the old generation and become garbage there'], 3, 'Cause: survivor area or Eden too small, or requests too long.'],
  ['m', 'What does white mean at the end of three-colour marking?', ['Garbage', 'Alive', 'Must be examined again', 'Locked'], 0, 'White objects were never reached.'],
  ['m', 'Doubling Eden with the same allocation rate: what happens?', ['Pauses double', 'Nothing', 'Half as many young collections of about the same duration', 'Twice as many collections'], 2, 'The number of survivors hardly changes.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, List<String>> refs = Map.of("A", List.of("B"), "B", List.of(), "C", List.of("D"), "D", List.of("C"));
        Set<String> alive = new TreeSet<>();
        Deque<String> grey = new ArrayDeque<>(List.of("A"));
        while (!grey.isEmpty()) { String o = grey.pop(); if (alive.add(o)) grey.addAll(refs.get(o)); }
        System.out.println(alive);
    }
}`, ['[A, B]', '[A, B, C, D]', '[A]', '[C, D]'], 0, 'C and D refer to each other, but no root leads there.'],
  ['o', `String heap = "AA..B..CC";
System.out.println(heap.replace(".", "") + " " + heap.chars().filter(c -> c == '.').count() + " " + heap.contains("..."));`, ['AABCC 4 true', 'ABC 4 false', 'AABCC 2 false', 'AABCC 4 false'], 3, 'Four cells are free, but nowhere three together. Compacting would help.'],
  ['o', `int age = 0, collections = 0;
boolean old = false;
while (!old) { collections++; if (++age > 4) old = true; }
System.out.println(collections + " " + age);`, ['4 4', '4 5', '5 5', '15 15'], 2, 'With a limit of four an object is promoted by the fifth collection.'],
  ['o', `String line = "GC(7) Pause Young (Normal) (G1 Evacuation Pause) 254M->62M(256M) 1.9ms";
var m = java.util.regex.Pattern.compile("(\\\\d+)M->(\\\\d+)M\\\\((\\\\d+)M\\\\)").matcher(line);
m.find();
System.out.println(Integer.parseInt(m.group(1)) - Integer.parseInt(m.group(2)) + " " + m.group(3));`, ['316 256', '192 256', '194 256', '2 62'], 1, 'Before, after, and in brackets the current size of the heap.'],
  ['o', `double gcMs = 12 * 5.0, total = 1000;
System.out.println(Math.round((1 - gcMs / total) * 100) + "%");`, ['94%', '60%', '6%', '99%'], 0, 'Twelve pauses of 5 ms per second: 6 % for the GC.'],
  ['o', `java.util.List<Integer> eden = new java.util.ArrayList<>(java.util.List.of(3, 12, 7, 20)), survivor = new java.util.ArrayList<>();
int now = 10;
for (int diesAt : eden) if (diesAt > now) survivor.add(diesAt);
eden.clear();
System.out.println(survivor + " " + eden.size());`, ['[3, 7] 0', '[12, 20] 4', '[3, 12, 7, 20] 0', '[12, 20] 0'], 3, 'Only the living are copied, Eden is empty afterwards.'],
  ['o', `int[] cards = new int[8];
int[] addresses = {100, 600, 700, 3000};
for (int a : addresses) cards[a / 512] = 1;
System.out.println(java.util.Arrays.stream(cards).sum() + " " + cards[1] + cards[5]);`, ['4 11', '3 11', '3 10', '4 01'], 1, '600 and 700 are in the same card of 512 bytes; 3000 is in card 5.'],
  ['o', `long live = 1000, heap = 1500, rate = 250;
long interval = (heap - live) / rate;
heap = 3000;
System.out.println(interval + " " + (heap - live) / rate);`, ['2 4', '6 12', '2 8', '4 8'], 2, 'Doubling the heap quadruples the interval here, as the living data stay the same.'],
  ['o', `import java.lang.management.*;
public class Main {
    public static void main(String[] args) {
        long before = 0, after = 0;
        for (var g : ManagementFactory.getGarbageCollectorMXBeans()) before += g.getCollectionCount();
        System.gc();
        for (var g : ManagementFactory.getGarbageCollectorMXBeans()) after += g.getCollectionCount();
        System.out.println(after > before);
    }
}`, ['true', 'false', '1', 'an exception'], 0, 'HotSpot really runs a collection, and the bean counts it.'],
  ['o', `java.util.ArrayDeque<String> free = new java.util.ArrayDeque<>(java.util.List.of("S0", "S1"));
String from = free.poll(), to = free.poll();
for (int gc = 1; gc <= 3; gc++) { String t = from; from = to; to = t; }
System.out.println(from + " " + to);`, ['S0 S1', 'S1 S1', 'S0 S0', 'S1 S0'], 3, 'The survivor areas exchange roles at each collection.'],
  ['o', `byte[][] old = new byte[3][];
Object young = new Object();
Object[] oldArray = new Object[2];
oldArray[0] = young;
young = null;
System.gc();
System.out.println((oldArray[0] != null) + " " + (old[0] == null));`, ['false true', 'true true', 'true false', 'false false'], 1, 'The array keeps the object alive, no matter in which generation each is.'],
  ['o', `int black = 0, white = 5, grey = 0;
white--; grey++;
while (grey > 0) { grey--; black++; if (white > 2) { white--; grey++; } }
System.out.println(black + " " + grey + " " + white);`, ['5 0 0', '2 1 2', '3 0 2', '3 1 1'], 2, 'Marking ends when nothing is grey; what is white is garbage.'],
  ['t', 'Explain the course of a young collection step by step.', 'It begins when Eden is full and a thread needs a new TLAB. The JVM asks all threads to go to a safepoint. Then the GC threads search the roots: stacks, static fields, and in addition the places in the old generation that may refer to young objects; these are found with the card table or the remembered sets.\nEach young object reached is copied to the empty survivor area, its age is increased, and a forwarding address is left at the old place, so that further references to it are corrected. Objects above the age limit, or which do not fit, are copied to the old generation. If nothing is left to copy, Eden and the old survivor area are free as a whole. The survivor areas exchange roles and the application continues. The duration depends on the number of survivors, not on the size of Eden.'],
  ['t', 'Why is the heap divided into generations? When does it bring nothing?', 'Because the life of objects is distributed very unequally: most die after milliseconds, a few live as long as the application. If one collects only the area with the new objects, one gets nearly all the garbage with very little work, since copying costs only the survivors. The old generation, with many living objects, is examined rarely.\nIt brings little if the hypothesis does not apply: with a large cache whose entries live for minutes and then are replaced, or with batch processing that holds large amounts for a while. Then many objects are copied several times, promoted, and die in the old generation. One sees it by a high promotion rate. The generations also cost something: card tables and write barriers. Nevertheless ZGC, which started without them, became faster with generations, and the variant without has been removed.'],
  ['t', 'What is a safepoint, and how can it cause long stops?', 'A safepoint is a place in the code where the JVM knows exactly which registers and stack slots contain references, and where a thread can be stopped. The JIT inserts checks, for example at method returns and loop ends. For a stop-the-world operation the JVM sets a signal and waits until every thread has arrived at such a place; threads waiting or running native code count as stopped.\nThe slowest thread decides. A long copy of an array, a loop without a check, memory pages that must be loaded from disk, or a container that gets no processor time may make this take long, although the GC itself only needs a millisecond. I recognize it in the log with -Xlog:safepoint: “Reaching safepoint” is large. Other operations than the GC also need safepoints, for instance thread dumps, heap dumps and redefining classes.'],
  ['t', 'What is the difference between minor, major, mixed and full GC?', 'Minor GC means a collection of the young generation, in the log “Pause Young”. It is frequent and short. Major GC is not clearly defined; usually the old generation is meant, and some people use it as a synonym for full. I therefore prefer the names from the log.\nMixed exists only with G1: after a concurrent marking cycle G1 knows how much garbage each old region contains, and takes the best ones along in the next young collections, in several portions. Full covers the whole heap including compaction, and the application stands still the entire time. For Serial and Parallel this is the normal way to clean the old generation. For G1, ZGC and Shenandoah it is the emergency solution if concurrent work did not finish in time, or if it was requested by System.gc() or a heap dump.'],
  ['t', 'Explain the conflict between throughput, latency and memory need.', 'Throughput is the share of time that the application can work. Latency is about the longest stops. Memory need is what the collector requires beyond the living data. A collector that stops everything and works with all cores is very efficient, as nobody changes anything in the meantime: good throughput, but long pauses with a large heap. A concurrent one has pauses below a millisecond, but needs processor time next to the application, barriers in the code, and free memory for what is allocated meanwhile.\nWith more memory both become better, since one collects less often. With little memory one must collect often. So first one decides what counts: a nightly batch only needs throughput; a service with a p99 target needs short pauses; a small tool needs little memory. Then one chooses collector and heap accordingly.'],
  ['t', 'How can a collector move objects while the application is running?', 'The problem: while an object is being copied, there are two versions, and references to the old one exist everywhere. ZGC solves it with a load barrier: whenever the program loads a reference from the heap, some additional instructions check bits in the pointer. If they show that the object was moved, or may have to be, the correct address is determined, and the reference is corrected at its place at the same time. So the application never sees an old address.\nShenandoah works similarly, with a forwarding pointer in the header of the old copy and a barrier when loading. G1 does not do that: it marks concurrently, but moves objects only during pauses. The price of barriers is some throughput, and the moved memory can only be reused when all references have been corrected. In return the pause no longer depends on the heap size.'],
  ['t', 'An application has a sawtooth pattern in its heap graph. How do you read it?', 'The sawtooth itself is normal and healthy: memory fills with allocations, a collection empties it, and so on. The slope is the allocation rate, the distance between the teeth the interval of the collections, and the height of the teeth the size of Eden or, with large teeth, of the old generation. The important line is the one connecting the **lowest** points: this is the living data plus garbage not yet collected.\nIf this line stays level, all is well, even if the peaks are at 90 %. If it keeps rising for hours and does not fall even after mixed or full collections, objects are being held: a leak or an unbounded cache. If it is close to the maximum, the heap is too small; the collections become more frequent, and the processor load rises. An alarm should therefore refer to the value after a collection and to the share of time for GC, not to the current use.'],
  ['t', 'What are card tables and write barriers for?', 'A young collection should not search the old generation. But references from old to young objects count as roots, otherwise living objects would be lost. So the JVM must note such references when they are created. The heap is divided into cards of 512 bytes, with one byte per card in a table. When the program stores a reference in an object, a write barrier, some instructions inserted by the JIT, marks the card as changed.\nAt the young collection only the marked cards are examined. That costs a little with each assignment of a reference, but saves the search of gigabytes. If an old structure is changed very often, such as a large HashMap that is always being written to, many cards are dirty and the young collections take longer. G1 keeps finer lists per region, and works on them partly in the background.'],
  ['t', 'What is premature promotion? How do you recognize and cure it?', 'An object is promoted although it will be garbage shortly afterwards. The causes: the survivor area is too small, then everything surplus goes directly into the old generation; Eden is so small that collections happen more often than a request takes; or requests hold their data long, for example while waiting for a slow service.\nI recognize it by the old generation growing with each young collection, and then falling sharply in a mixed or full collection: if it had been long-lived data, little would have been freed. In the log I compare the old regions before and after, and look at the age distribution with gc+age=trace. Cures: a larger heap or young generation, so that the intervals become longer than a request; with G1 a not too strict pause target; smaller batches, and no large objects held during remote calls.'],
  ['t', 'Is a garbage collector slower than manual memory management?', 'It depends on what is compared. Creating is cheaper in Java, since only a pointer is moved, whereas malloc searches for a block. Releasing costs nothing for dead objects, while free must be called for each one. In addition, compaction places objects close together, which helps the processor caches. In programs with many short-lived objects the JVM can keep up well or even be quicker.\nThe price lies elsewhere: more memory, usually two to three times the living data, so that collections are rare; pauses or concurrent threads; barriers in the code. If memory is scarce, a garbage collector becomes expensive quickly. And safety counts: no double free, no access to freed memory. For nearly all server applications this is a good trade; for hard real-time or very small devices other solutions are better.'],
  ['c', 'Mark and compact', 'Write `class MarkCompact` with `static String run(String heap, java.util.Map<Character, String> refs, String roots)`: the heap is a text (`"AA.BBC"`; a letter = one cell of the object, `.` = free; the cells of an object are adjacent), `refs` gives the references as a text (`\'A\' → "BC"`). Return the heap after marking and compacting, same length, order of the objects unchanged.', `import java.util.*;

class MarkCompact {
    static String run(String heap, Map<Character, String> refs, String roots) { return heap; }
}`, `checkEq("AACC....", MarkCompact.run("AA.BBCC.", Map.of('A', "C", 'B', "A"), "A"), "B is garbage");
checkEq("........", MarkCompact.run("AABBCC..", Map.of('A', "B", 'B', "A"), ""), "no roots");
checkEq("XYZ...", MarkCompact.run("X.Y.Z.", Map.of('Z', "Y", 'Y', "X"), "Z"), "the order stays");
checkEq("AB..", MarkCompact.run("ABCD", Map.of('A', "B", 'B', "A", 'C', "D", 'D', "C"), "B"), "two cycles");
checkEq("", MarkCompact.run("", Map.of(), ""), "an empty heap");`, `import java.util.*;

class MarkCompact {
    static String run(String heap, Map<Character, String> refs, String roots) {
        Set<Character> alive = new HashSet<>();
        Deque<Character> grey = new ArrayDeque<>();
        for (char c : roots.toCharArray()) grey.push(c);
        while (!grey.isEmpty()) {
            char o = grey.pop();
            if (!alive.add(o)) continue;
            for (char r : refs.getOrDefault(o, "").toCharArray()) grey.push(r);
        }
        StringBuilder out = new StringBuilder();
        for (char c : heap.toCharArray()) if (alive.contains(c)) out.append(c);
        while (out.length() < heap.length()) out.append('.');
        return out.toString();
    }
}`],
  ['c', 'Survivors and promotion', 'Write `class Young` with `Young(int survivorSize, int maxAge)` and `void collect(java.util.List<String> eden, java.util.Set<String> alive)`, `java.util.List<String> survivors()`, `java.util.List<String> old()`. At `collect` first the previous survivors, then Eden, in order: dead ones are dropped, the age of living ones rises by 1; if it is then **above** `maxAge` or the target area is full → old, otherwise target area. Eden is empty afterwards. Old objects are not examined.', `import java.util.*;

class Young {
    Young(int survivorSize, int maxAge) { }
    void collect(List<String> eden, Set<String> alive) { }
    List<String> survivors() { return List.of(); }
    List<String> old() { return List.of(); }
}`, `var y = new Young(2, 2);
var eden = new ArrayList<>(List.of("a", "b", "c"));
y.collect(eden, Set.of("a", "c"));
checkEq(0, eden.size(), "Eden is empty");
checkEq("[a, c]", y.survivors().toString(), "first collection");
eden.add("d");
y.collect(eden, Set.of("a", "c", "d"));
checkEq("[a, c]", y.survivors().toString(), "age 2 is still allowed");
checkEq("[d]", y.old().toString(), "no room: promoted at once");
eden.add("e");
y.collect(eden, Set.of("a", "e"));
checkEq("[e]", y.survivors().toString(), "a too old, c dead");
checkEq("[d, a]", y.old().toString(), "d remains although it is dead");`, `import java.util.*;

class Young {
    private record Obj(String name, int age) { }
    private final int size, maxAge;
    private List<Obj> survivor = new ArrayList<>();
    private final List<String> old = new ArrayList<>();

    Young(int survivorSize, int maxAge) { this.size = survivorSize; this.maxAge = maxAge; }

    void collect(List<String> eden, Set<String> alive) {
        List<Obj> all = new ArrayList<>(survivor);
        for (String s : eden) all.add(new Obj(s, 0));
        List<Obj> to = new ArrayList<>();
        for (Obj o : all) {
            if (!alive.contains(o.name())) continue;
            int age = o.age() + 1;
            if (age > maxAge || to.size() == size) old.add(o.name());
            else to.add(new Obj(o.name(), age));
        }
        eden.clear();
        survivor = to;
    }

    List<String> survivors() { return survivor.stream().map(Obj::name).toList(); }
    List<String> old() { return List.copyOf(old); }
}`],
  ['c', 'A card table', 'Write `class Cards` for an old area of `size` bytes: `void store(int address, boolean young)` (a reference is written at `address`; only references to young objects make the card of 512 bytes dirty), `java.util.List<Integer> scan()`: the numbers of the dirty cards in ascending order, and then they are clean. `int barrier()` = number of all `store` calls. Addresses outside: `IndexOutOfBoundsException`, not counted.', `import java.util.*;

class Cards {
    Cards(int size) { }
    void store(int address, boolean young) { }
    List<Integer> scan() { return List.of(); }
    int barrier() { return 0; }
}`, `java.util.function.BiPredicate<Class<?>, Runnable> throwsE = (c, r) -> { try { r.run(); return false; } catch (Throwable t) { return c.isInstance(t); } };
var c = new Cards(5000);
c.store(0, true); c.store(511, true); c.store(512, false); c.store(4999, true); c.store(1024, true);
checkEq("[0, 2, 9]", c.scan().toString(), "dirty cards, ascending");
checkEq("[]", c.scan().toString(), "clean after the scan");
checkEq(5, c.barrier(), "the barrier costs with every store");
check(throwsE.test(IndexOutOfBoundsException.class, () -> c.store(5000, true)), "outside");
check(throwsE.test(IndexOutOfBoundsException.class, () -> c.store(-1, false)), "negative");
checkEq(5, c.barrier(), "errors are not counted");
c.store(600, true);
checkEq("[1]", c.scan().toString(), "a new round");`, `import java.util.*;

class Cards {
    private final int size;
    private final BitSet dirty = new BitSet();
    private int stores;

    Cards(int size) { this.size = size; }

    void store(int address, boolean young) {
        Objects.checkIndex(address, size);
        stores++;
        if (young) dirty.set(address / 512);
    }

    List<Integer> scan() {
        List<Integer> cards = dirty.stream().boxed().toList();
        dirty.clear();
        return cards;
    }

    int barrier() { return stores; }
}`],
],
'gc-collectors': [
  ['m', 'Which collector is the default since Java 9 on a normal server?', ['Parallel', 'ZGC', 'G1', 'CMS'], 2, 'Before that it was Parallel.'],
  ['m', 'What changed about the default in Java 27?', ['G1 is now chosen on small machines as well', 'ZGC became the default', 'Serial became the default', 'There is no default any more'], 0, 'Before, one processor or little memory meant Serial.'],
  ['m', 'Into what does G1 divide the heap?', ['Two halves', 'Three contiguous areas', 'One area per thread', 'About 2048 regions of 1 to 32 MB'], 3, 'Their roles can change.'],
  ['m', 'What does the name “garbage first” refer to?', ['Garbage is created first', 'Regions with the most garbage are collected first', 'It collects before the program starts', 'It was the first collector'], 1, 'So little time brings much free memory.'],
  ['m', 'What is `-XX:MaxGCPauseMillis=200`?', ['A guaranteed upper limit', 'The minimum pause', 'A target by which G1 chooses its regions', 'The interval between collections'], 2, 'Full collections can take much longer.'],
  ['m', 'What does ZGC do when a reference is loaded from the heap?', ['A barrier checks the colour bits and corrects the reference if necessary', 'It locks the object', 'It copies the object', 'It increases a counter'], 0, 'So the application never sees old addresses.'],
  ['m', 'On what does the pause of ZGC depend?', ['On the heap size', 'On the number of objects', 'On the garbage', 'On hardly anything, it stays under a millisecond'], 3, 'Marking and moving take place concurrently.'],
  ['m', 'What is the price of ZGC?', ['Longer pauses', 'Throughput, free memory, and references of 8 bytes', 'No generations', 'It only runs on Linux'], 1, 'It must have reserve while working.'],
  ['m', '“Allocation Stall” appears in the ZGC log. What is the cause?', ['The disk is full', 'The thread is sleeping', 'More is allocated than is freed at the moment', 'A class is missing'], 2, 'More heap, more GC threads or less allocation.'],
  ['m', 'Which collector has the highest throughput with a batch job?', ['Parallel', 'ZGC', 'Shenandoah', 'Serial'], 0, 'It works with all cores and the simplest barriers.'],
  ['m', 'When is Serial sensible?', ['With 64 GB and 32 cores', 'For strict latency targets', 'Never', 'With a very small heap or one processor'], 3, 'It needs the least additional memory.'],
  ['m', 'What does Epsilon do?', ['Short pauses', 'It allocates and never collects', 'It collects only the old generation', 'It compresses objects'], 1, 'If the heap is full, the JVM ends.'],
  ['m', 'What happened to CMS?', ['It is the default', 'It was renamed G1', 'It was removed in Java 14', 'It became ZGC'], 2, 'The option prevents the start today.'],
  ['m', 'What does Shenandoah have in common with ZGC?', ['It moves objects concurrently with the application', 'It has no barriers', 'It uses coloured pointers of 8 bytes', 'It is the default'], 0, 'It uses a forwarding address in the header.'],
  ['m', 'Why should you not set `-Xmn` with G1?', ['It is not a valid option', 'It deletes the old generation', 'It makes the heap larger', 'G1 then cannot adapt the young generation to the pause target'], 3, 'Its size is the most important means of G1.'],
  ['m', 'What is a mixed collection of G1?', ['Young and full at the same time', 'The young generation plus chosen old regions', 'Two collectors together', 'Heap and metaspace'], 1, 'It follows a marking cycle.'],
  ['m', 'What does “Evacuation Failure” mean?', ['The server must be evacuated', 'A class could not be loaded', 'While copying, no free region was available', 'The log could not be written'], 2, 'The heap is too tight.'],
  ['m', 'A service with 2 GB of heap has no latency problem. What do you do about the collector?', ['Nothing, G1 remains', 'Turn on ZGC', 'Turn on Parallel', 'Set ten options'], 0, 'Change only when a measurement gives a reason.'],
  ['m', 'Which variant of ZGC exists since Java 24?', ['Only without generations', 'Both', 'None', 'Only with generations'], 3, 'The option ZGenerational is ignored.'],
  ['m', 'What do you compare when you test two collectors?', ['The average only', 'High percentiles, maximum, throughput and CPU under your own load', 'The number of GCs', 'The length of the log'], 1, 'The average hides what matters.'],
  ['o', `record R(String n, int live) { }
public class Main {
    public static void main(String[] args) {
        var l = new java.util.ArrayList<>(java.util.List.of(new R("a", 4), new R("b", 0), new R("c", 2)));
        l.sort(java.util.Comparator.comparingInt(R::live));
        int budget = 3; String chosen = "";
        for (R r : l) { if (budget < r.live()) break; budget -= r.live(); chosen += r.n(); }
        System.out.println(chosen + " " + budget);
    }
}`, ['bc 1', 'a 0', 'bca 0', 'b 3'], 0, 'Those with the least living data first: b costs 0, c costs 2, a no longer fits.'],
  ['o', `double heapGb = 1, live = 0.4, rate = 4, cycle = 0.2;
System.out.println((heapGb - live) / rate >= cycle ? "ok" : "stall");
heapGb = 3;
System.out.println((heapGb - live) / rate >= cycle ? "ok" : "stall");`, ['ok\nok', 'stall\nstall', 'stall\nok', 'ok\nstall'], 2, '0.6 GB last for 0.15 s, the cycle takes 0.2 s. With 3 GB 0.65 s remain.'],
  ['o', `long size = 6L * 1024, region = 1;
while (size / region > 2048 && region < 32) region *= 2;
System.out.println(region + " " + size / region);`, ['2 3072', '4 1536', '3 2048', '32 192'], 1, 'Doubled until at most 2048 regions remain: 4 MB for 6 GB.'],
  ['o', `int region = 4 * 1024 * 1024;
int[] lengths = {1_000_000, 2_000_000, 2_097_136, 5_000_000};
int n = 0;
for (int l : lengths) if (l + 16 >= region / 2) n++;
System.out.println(n);`, ['1', '0', '4', '2'], 3, 'From half a region, 2 097 152 bytes including the header, upwards an array is humongous.'],
  ['o', `import java.lang.management.*;
public class Main {
    public static void main(String[] args) {          // default options, 8 cores, Java 25
        System.out.println(ManagementFactory.getGarbageCollectorMXBeans().stream().anyMatch(g -> g.getName().startsWith("G1")));
    }
}`, ['true', 'false', 'null', 'an exception'], 0, 'G1 is the default.', { jdk: 25 }],
  ['o', `String flag = "-XX:+UseZGC";
String name = switch (flag.replaceAll("-XX:\\\\+Use|GC", "")) { case "Z" -> "ZGC"; case "G1" -> "G1"; default -> "?"; };
System.out.println(name);`, ['?', 'Z', 'ZGC', 'G1'], 2, 'After the replacement only Z remains.'],
  ['o', `long[] ms = {1, 1, 1, 1, 1, 1, 1, 1, 1, 441};
long sum = java.util.Arrays.stream(ms).sum();
java.util.Arrays.sort(ms);
System.out.println(sum / ms.length + " " + ms[ms.length / 2] + " " + ms[ms.length - 1]);`, ['441 1 1', '45 1 441', '45 45 441', '1 1 441'], 1, 'Average, median, maximum: only the last one shows the stall clearly.'],
  ['o', `double total = 2 * 60 * 60, gcParallel = 0.03, gcZ = 0.12;
System.out.println(Math.round(total * (1 + gcZ) - total * (1 + gcParallel)) / 60.0);`, ['1.2', '648.0', '7.2', '10.8'], 3, 'Nine percent of two hours: almost eleven minutes.'],
  ['o', `long ref = 4, refs = 500_000_000L;
System.out.println((refs * 8 - refs * ref) / 1_000_000_000.0 + " GB");`, ['2.0 GB', '4.0 GB', '0.5 GB', '8.0 GB'], 0, 'Half a billion references with 8 instead of 4 bytes: the price of ZGC.'],
  ['o', `String[] cycle = {"Young", "Young (Concurrent Start)", "Remark", "Cleanup", "Mixed", "Mixed", "Young"};
System.out.println(java.util.Arrays.stream(cycle).filter(s -> s.startsWith("Young")).count() + " " + java.util.Arrays.asList(cycle).indexOf("Mixed"));`, ['2 4', '3 5', '3 4', '4 4'], 2, 'The mixed ones come only after marking has ended.'],
  ['o', `import java.util.*;
public class Main {
    static String choose(int cores, int heapMb, boolean batch, boolean tail) {
        if (heapMb < 200 || cores == 1) return "Serial";
        if (batch) return "Parallel";
        return tail ? "ZGC" : "G1";
    }
    public static void main(String[] args) {
        System.out.println(choose(8, 2048, false, false) + " " + choose(1, 128, false, true) + " " + choose(16, 32000, false, true));
    }
}`, ['G1 ZGC ZGC', 'G1 Serial ZGC', 'Parallel Serial G1', 'G1 Serial G1'], 1, 'Conditions first, then the goal.'],
  ['o', `int live = 0, freed = 0;
for (int r : new int[]{0, 10, 90}) { if (100 - r >= 5 && r < 85) { live += r; freed += 100 - r; } }
System.out.println(live + " " + freed);`, ['100 200', '10 90', '0 100', '10 190'], 3, 'Two regions with much garbage: 10 copied, 190 freed. The third, with 90 % living data, is left alone.'],
  ['t', 'Explain G1: structure, course, and what its pause target means.', 'G1 divides the heap into about 2048 regions of equal size, each of which is Eden, survivor, old, humongous or free. Usually young collections run: all young regions are evacuated, that is their living objects are copied to free regions. If the old generation is above a threshold, adapted at run time and 45 % at the beginning, a concurrent marking determines how much lives in each old region.\nThen mixed collections follow, which take the old regions with the most garbage along in portions. G1 predicts from measurements how long a region takes, and chooses the number of Eden and old regions so that the target of 200 ms is probably met. It is a target and not a guarantee. If set too low, Eden becomes tiny, collections take place constantly, and throughput suffers. The emergency case is a full collection.'],
  ['t', 'How does ZGC achieve pauses below a millisecond, and what do you pay?', 'It does marking, moving and the correction of references while the application runs. Each reference carries some bits that show its state. Whenever a reference is loaded from the heap, a load barrier checks these bits. If they are not current, a slow path is taken: the object is marked or its new address determined, and the place in the heap is corrected. So a thread never works with an old address. The pauses only serve to change the phases.\nYou pay with some throughput for barriers and concurrent threads, with references that always have 8 bytes, and with reserve in the heap, since the application allocates during the cycle. If the reserve is insufficient, threads must wait, an allocation stall. Since Java 21 it has generations and copes better with high allocation rates; since 24 only this version exists.'],
  ['t', 'Which collector would you choose for a web service, a nightly batch, and a command-line tool, and why?', 'The web service gets G1, the default: balanced pauses and throughput, works well between one and some dozens of gigabytes. If there is a strict target for p99.9, and measurements show GC pauses as the cause, I test ZGC with a larger heap and watch allocation stalls and the processor load.\nFor the nightly batch Parallel is suitable. Only the total time counts, pauses of some seconds do not matter, and all cores are available for the collection. The command-line tool lives for seconds, with a small heap: Serial starts quickest and needs the least memory; additional gains come from a CDS or AOT cache. In all cases I check whether the JVM had chosen this by itself, and write it explicitly in the start script, so that another container size does not change it unnoticed.'],
  ['t', 'A team wants to switch from G1 to ZGC because the p99 is bad. Which questions do you ask first?', 'First: do the slow requests coincide with GC pauses at all? I compare the GC log or JFR with the latency over time. Often it is the database, a lock or the warm-up. If it is the GC: which kind of pause? Full collections point to a heap that is too small, a leak, or humongous objects; another collector would not cure this. Long young collections point to many surviving objects.\nThen the conditions: how large is the living data, how much memory may the container have, are there free cores? ZGC wants two to three times the living data, and references become larger. Which Java version, since before 21 the generations are missing? If all this fits, I test with real load on one instance and compare p99.9, the maximum, processor load and stalls, with G1 as the reference.'],
  ['t', 'What is an allocation stall, and why is it treacherous?', 'With a concurrent collector the application continues to allocate while memory is being cleaned. If it consumes the free part before the cycle has finished, ZGC must make the threads wait that want memory until pages are free again. This waiting is the allocation stall; in the log it appears with the name of the thread and its duration, which can be hundreds of milliseconds.\nIt is treacherous because it is not counted as a GC pause. Dashboards that only show pauses display 0.1 ms, while requests hang. So one needs an alarm on the stall, for example the JFR event jdk.ZAllocationStall, or the log. Cures: a larger heap, the most effective; reducing the allocation rate; more concurrent GC threads if cores are free; SoftMaxHeapSize in order to begin earlier. If nothing of this is possible, G1 is the better choice.'],
  ['t', 'Why does G1 perform a full collection, and what do you do about it?', 'Because it found no more free regions. The concurrent marking began too late or was too slow, so that the old regions with garbage were not known in time; copying failed for lack of room; or humongous objects needed contiguous regions which did not exist. Other reasons are System.gc(), a heap dump, and the metaspace threshold. The reason is in the log line.\nIf little is freed, then the heap is full of living data: more heap, or look for a leak. If much is freed, it came too late: a larger heap, a lower InitiatingHeapOccupancyPercent, or more ConcGCThreads. With humongous objects: larger regions or smaller arrays. With System.gc() find the caller, or use ExplicitGCInvokesConcurrent. Often a pause target that is too strict is also responsible; then remove this option first.'],
  ['t', 'What is the difference between Serial and Parallel, and why do both still exist?', 'Both stop the application for the whole work and use the same methods: copying in the young generation, mark and compact in the old one. Serial does it with a single thread, Parallel with one per core, at most. With a large heap and several cores Parallel is therefore several times quicker in the pause.\nSerial remains useful when there is only one core anyway: several threads would only cost coordination. It also has the smallest memory overhead and starts quickest, which matters in small containers, tools and functions. Parallel remains the choice for highest throughput: it has no concurrent phases, no remembered sets per region, and simple barriers. For calculations that run for hours the difference to G1 or ZGC is some percent, so minutes. Though since Java 26 the gap between G1 and Parallel has become smaller.'],
  ['t', 'How would you fairly compare two garbage collectors for your service?', 'With the same application, the same version, the same hardware, and a load like in production, recorded or generated with a constant arrival rate, so that pauses do not slow down the load generator. Long enough: after the warm-up at least an hour, so that the old generation is cleaned several times as well. Each variant several times, since runs vary.\nI measure p50, p99, p99.9 and the maximum at the client, throughput, processor time, RSS of the process, plus the GC log with pauses, stalls and full collections. For each collector I choose sensible conditions: the same memory limit of the container, not the same -Xmx at any price. I change only this one thing. And I write the result down with numbers and the decision, since with the next version of Java the question will come up again.'],
  ['t', 'What are coloured pointers and load barriers?', 'A 64-bit pointer has more bits than needed for an address. ZGC uses some of them to note the state of the reference: in which marking phase it was seen, and whether it already points to the new place after moving. The pointer is “coloured”. The current phase determines which colour is good.\nThe load barrier is a small piece of code that the JIT adds wherever a reference is loaded from the heap. It tests the bits in one or two instructions. If the colour is good, nothing else happens, which is nearly always the case. Otherwise the thread itself does the necessary work, marking or looking up the new address, and writes the corrected pointer back, so that the next one is quick again. In this way thousands of threads help with the correction, and no pause is needed for it. Compressed references do not fit this scheme.'],
  ['t', 'Is Java’s garbage collection suitable for a service with strict latency targets?', 'Yes, for targets in the range of milliseconds. With generational ZGC or Shenandoah the pauses are below one millisecond or a few, independent of the heap size. Then other things are usually responsible for the tail: the network, the scheduling of the container, locks, cold code, or a slow database. With G1 p99 values of some ten milliseconds are normal.\nThe preconditions are enough reserve in the heap and free cores, a moderate allocation rate, and a warm-up before traffic arrives. For microseconds, as in high-frequency trading, one goes further: avoid allocation on the critical path, bind threads to cores, and collect at night. For hard real-time, where a missed deadline is an error, a standard JVM is not suitable. So the answer begins with a number: which percentile, how many milliseconds, at what load?'],
  ['c', 'Choose the regions', 'Write `class G1` with `record Region(String name, int live, int size)` and `static java.util.List<String> mixed(java.util.List<Region> old, int budget, int wastePercent)`: candidates are regions whose garbage (`size - live`) is at least 15 % of `size`. If the garbage of **all candidates together** is at most `wastePercent` % of the total size of all regions: empty list. Otherwise the candidates with the most garbage first (ties by name), as long as the sum of `live` stays within the budget; stop at the first that does not fit.', `import java.util.*;

class G1 {
    record Region(String name, int live, int size) { }
    static List<String> mixed(List<Region> old, int budget, int wastePercent) { return List.of(); }
}`, `var rs = List.of(new G1.Region("a", 90, 100), new G1.Region("b", 10, 100), new G1.Region("c", 0, 100), new G1.Region("d", 50, 100), new G1.Region("e", 10, 100));
checkEq("[c, b, e, d]", G1.mixed(rs, 1000, 5).toString(), "a has only 10 % garbage");
checkEq("[c, b, e]", G1.mixed(rs, 69, 5).toString(), "d no longer fits");
checkEq("[c]", G1.mixed(rs, 5, 5).toString(), "a small budget");
checkEq("[]", G1.mixed(rs, 1000, 70).toString(), "330 of 500 is 66 %: not worth it");
checkEq("[c, b, e, d]", G1.mixed(rs, 1000, 65).toString(), "66 % is more than 65 %");
checkEq("[]", G1.mixed(List.of(), 10, 5).toString(), "no regions");`, `import java.util.*;

class G1 {
    record Region(String name, int live, int size) { int garbage() { return size - live; } }

    static List<String> mixed(List<Region> old, int budget, int wastePercent) {
        List<Region> candidates = old.stream().filter(r -> r.garbage() * 100 >= r.size() * 15)
            .sorted(Comparator.comparingInt(Region::garbage).reversed().thenComparing(Region::name)).toList();
        long garbage = candidates.stream().mapToLong(Region::garbage).sum();
        long total = old.stream().mapToLong(Region::size).sum();
        if (garbage * 100 <= total * wastePercent) return List.of();
        List<String> chosen = new ArrayList<>();
        int used = 0;
        for (Region r : candidates) {
            if (used + r.live() > budget) break;
            used += r.live();
            chosen.add(r.name());
        }
        return chosen;
    }
}`],
  ['c', 'A load barrier', 'A simplified ZGC: `class Barrier` with `void put(int address, String value)`, `void move(int from, int to)` (an object is moved; the old place is empty afterwards, a note remains), and `String load(int[] fields, int i)`: reads the reference (address) from `fields[i]`. If the object was moved (several times, too), the new address must be found **and written back** to `fields[i]`. `int slow()` = number of loads that had to correct something. An unknown address: `IllegalStateException`.', `import java.util.*;

class Barrier {
    private final Map<Integer, String> heap = new HashMap<>();
    void put(int address, String value) { heap.put(address, value); }
    void move(int from, int to) { heap.put(to, heap.remove(from)); }
    String load(int[] fields, int i) { return heap.get(fields[i]); }
    int slow() { return 0; }
}`, `java.util.function.BiPredicate<Class<?>, Runnable> throwsE = (c, r) -> { try { r.run(); return false; } catch (Throwable t) { return c.isInstance(t); } };
var b = new Barrier();
b.put(100, "x"); b.put(200, "y");
int[] f = {100, 200, 100};
checkEq("x", b.load(f, 0), "nothing moved");
checkEq(0, b.slow(), "fast path");
b.move(100, 300); b.move(300, 400);
checkEq("x", b.load(f, 0), "moved twice");
checkEq(400, f[0], "the field is healed");
checkEq(100, f[2], "another field is not yet healed");
checkEq("x", b.load(f, 0), "now fast");
checkEq(1, b.slow(), "only one slow load");
checkEq("y", b.load(f, 1), "not affected");
checkEq("x", b.load(f, 2), "the second field");
checkEq(2, b.slow(), "two slow loads");
check(throwsE.test(IllegalStateException.class, () -> b.load(new int[]{999}, 0)), "unknown address");`, `import java.util.*;

class Barrier {
    private final Map<Integer, String> heap = new HashMap<>();
    private final Map<Integer, Integer> forwarding = new HashMap<>();
    private int slow;

    void put(int address, String value) { heap.put(address, value); forwarding.remove(address); }

    void move(int from, int to) {
        heap.put(to, heap.remove(from));
        forwarding.remove(to);
        forwarding.put(from, to);
    }

    String load(int[] fields, int i) {
        int address = fields[i];
        if (!heap.containsKey(address)) {
            while (forwarding.containsKey(address)) address = forwarding.get(address);
            if (!heap.containsKey(address)) throw new IllegalStateException("no object at " + address);
            fields[i] = address;
            slow++;
        }
        return heap.get(address);
    }

    int slow() { return slow; }
}`],
  ['c', 'Will it stall?', 'Write `class Stall` with `static long stallMs(long heapMb, long liveMb, long rateMbPerS, long cycleMs)`: a concurrent cycle starts as soon as the heap (beyond the living data) is empty, and lasts `cycleMs`; only at its end is memory freed. The application allocates `rateMbPerS`. Return how long threads wait in this cycle (0 if the free memory is sufficient; times in whole ms, rounded **up**). And `static long minHeapMb(long liveMb, long rateMbPerS, long cycleMs)`: the smallest heap without a stall.', `class Stall {
    static long stallMs(long heapMb, long liveMb, long rateMbPerS, long cycleMs) { return 0; }
    static long minHeapMb(long liveMb, long rateMbPerS, long cycleMs) { return liveMb; }
}`, `checkEq(50L, Stall.stallMs(1000, 400, 4000, 200), "600 MB last for 150 ms");
checkEq(0L, Stall.stallMs(3000, 400, 4000, 200), "enough reserve");
checkEq(0L, Stall.stallMs(1200, 400, 4000, 200), "exactly enough");
checkEq(67L, Stall.stallMs(500, 400, 3000, 100), "33.3 ms free: 66.7 rounded up");
checkEq(1200L, Stall.minHeapMb(400, 4000, 200), "smallest heap");
checkEq(401L, Stall.minHeapMb(400, 1, 10), "rounded up to whole MB");
for (long h = 1100; h < 1300; h++) checkEq(h >= 1200, Stall.stallMs(h, 400, 4000, 200) == 0, "both methods agree at " + h);
checkEq(0L, Stall.stallMs(500, 400, 0, 100), "no allocation");`, `class Stall {
    static long stallMs(long heapMb, long liveMb, long rateMbPerS, long cycleMs) {
        long missing = rateMbPerS * cycleMs - (heapMb - liveMb) * 1000;      // in MB · ms / s
        if (missing <= 0) return 0;
        return (missing + rateMbPerS - 1) / rateMbPerS;
    }

    static long minHeapMb(long liveMb, long rateMbPerS, long cycleMs) {
        return liveMb + (rateMbPerS * cycleMs + 999) / 1000;
    }
}`],
],
'gc-tuning-logs': [
  ['m', 'Which option turns on detailed GC logging with a file?', ['-XX:+PrintGC', '-verbose:memory', '-Xloggc=all', '-Xlog:gc*:file=gc.log'], 3, 'Unified logging since Java 9.'],
  ['m', 'What does `254M->62M(256M)` mean?', ['Before, after, current size of the heap', 'Freed, used, maximum', 'Young, old, total', 'Start, end, limit of the container'], 0, '192 MB were freed.'],
  ['m', 'Which figure comes closest to the living data?', ['Occupancy before a young collection', '-Xmx', 'Occupancy after a full collection', 'The size of Eden'], 2, 'Then hardly any garbage is left.'],
  ['m', 'How large should the maximum heap roughly be?', ['Exactly as large as the living data', 'Two to four times the living data', 'Ten times the living data', 'Always 4 GB'], 1, 'Then check the share of GC time.'],
  ['m', 'From which share of GC time should you act?', ['0.1 %', '1 %', '50 %', 'About 10 %'], 3, 'Below 5 % is good.'],
  ['m', 'Why set `-Xms` equal to `-Xmx` on servers?', ['The heap need not grow under load, and a lack of memory shows at the start', 'It is mandatory', 'It saves memory', 'Because G1 otherwise does not start'], 0, 'For small tools a small Xms is better.'],
  ['m', 'What does the default in a container give the heap?', ['Everything', 'Half', 'A quarter of the memory limit', '1 GB'], 2, 'MaxRAMPercentage is 25.'],
  ['m', '`User=0.02s Real=0.11s` in a pause. What does this suggest?', ['A large heap', 'The GC threads had to wait for processor time', 'Many humongous objects', 'A leak'], 1, 'CPU throttling or swapping.'],
  ['m', 'What do you do first when the p99 is bad?', ['Turn on ZGC', 'Double the heap', 'Set MaxGCPauseMillis to 10', 'Check whether slow requests coincide with GC pauses at all'], 3, 'Often something else is the cause.'],
  ['m', 'What does `-XX:+ExitOnOutOfMemoryError` do?', ['It ends the process so that it can be restarted cleanly', 'It enlarges the heap', 'It ignores the error', 'It writes a thread dump'], 0, 'Better than a half-alive process.'],
  ['m', 'A pause target of 10 ms with G1: what usually happens?', ['All pauses take at most 10 ms', 'The JVM does not start', 'Eden becomes small, collections frequent, throughput falls', 'ZGC is used'], 2, 'It is a target, not a guarantee.'],
  ['m', 'Which line in the G1 log is an alarm signal?', ['Pause Young (Normal)', 'Pause Full (G1 Compaction Pause)', 'Concurrent Mark Cycle', 'Pause Remark'], 1, 'The concurrent work was not sufficient.'],
  ['m', '`Concurrent Mark Cycle 900ms`. Is that bad?', ['Yes, the application stood still', 'Yes, a leak', 'Yes, the disk is slow', 'No, it ran next to the application'], 3, 'Only lines with “Pause” are stops.'],
  ['m', 'How do you calculate the allocation rate from the log?', ['(before of the next − after of the previous) / time between', 'before − after', 'after / time', 'size of the heap / number of GCs'], 0, 'That is what was newly created in between.'],
  ['m', 'What should a memory alarm refer to?', ['The current use of the heap', 'The size of Eden', 'The occupancy after collections and the share of GC time', 'The number of young collections'], 2, 'Before a collection 90 % is normal.'],
  ['m', 'What does `System.gc()` in application code do by default?', ['Nothing', 'It triggers a full collection', 'It empties only Eden', 'It starts ZGC'], 1, 'With ExplicitGCInvokesConcurrent it becomes a concurrent one.'],
  ['m', 'Which tool shows the occupancy of a running JVM every second?', ['javap', 'jlink', 'jdeps', 'jstat -gcutil <pid> 1000'], 3, 'In percent per area.'],
  ['m', 'Which option should you **not** set with G1 without a very good reason?', ['-Xmn', '-Xmx', '-Xlog:gc*', '-XX:+HeapDumpOnOutOfMemoryError'], 0, 'It fixes the young generation, which G1 needs for control.'],
  ['m', 'Many cycles with “G1 Humongous Allocation”. What helps?', ['A smaller heap', 'More threads', 'Processing large arrays in pieces, or larger regions', 'A higher MaxTenuringThreshold'], 2, 'Arrays from half a region upwards are affected.'],
  ['m', 'What is the last step in tuning?', ['Measuring', 'Single options of the collector', 'The goal', 'The heap size'], 1, 'Their effect is usually only a few percent.'],
  ['o', `String s = "GC(3) Pause Young (Normal) (G1 Evacuation Pause) 900M->300M(1024M) 5.0ms";
String mem = s.replaceAll(".* (\\\\d+)M->(\\\\d+)M\\\\((\\\\d+)M\\\\).*", "$1 $2 $3");
System.out.println(mem);`, ['900 300 1024', '3 900 300', '900M 300M 1024M', '300 900 1024'], 0, 'The three groups: before, after, size.'],
  ['o', `double t1 = 10, t2 = 12; int after1 = 400, before2 = 1400;
System.out.println((before2 - after1) / (t2 - t1) + " MB/s");`, ['1000.0 MB/s', '700.0 MB/s', '500.0 MB/s', '900.0 MB/s'], 2, '1000 MB in two seconds.'],
  ['o', `double[] pauses = {5, 7, 6, 8, 74};
double sum = java.util.Arrays.stream(pauses).sum();
System.out.println(sum / 1000 * 100 + "% " + sum / pauses.length);`, ['100.0% 20.0', '10.0% 7.0', '1.0% 20.0', '10.0% 20.0'], 3, '100 ms in one second, the average of 20 hides the 74.'],
  ['o', `int limit = 2048, percent = 70;
int heap = limit * percent / 100;
System.out.println(heap + " " + (limit - heap));`, ['1434 614', '1433 615', '2048 0', '1400 648'], 1, 'Integer division rounds 1433.6 down.'],
  ['o', `int[] after = {400, 520, 390, 610, 405, 700, 395};
int n = 0;
for (int i = 3; i < after.length; i++) if (after[i] > after[i - 1]) n++;
System.out.println(java.util.Arrays.stream(after).min().getAsInt() + " " + n);`, ['390 2', '400 2', '390 3', '395 1'], 0, 'The lowest values stay around 400: no leak, only a sawtooth.'],
  ['o', `java.util.List<String> log = java.util.List.of("Pause Young 5.0ms", "Concurrent Mark Cycle 900.0ms", "Pause Remark 2.0ms", "Pause Full 800.0ms");
double max = log.stream().filter(l -> l.startsWith("Pause")).mapToDouble(l -> Double.parseDouble(l.replaceAll(".* |ms", ""))).max().orElse(0);
System.out.println(max);`, ['900.0', '5.0', '800.0', '0.0'], 2, 'The concurrent line is not a pause.'],
  ['o', `public class Main {
    static double share(double live, double heap) { return 1 / (heap / live - 1); }       // relative cost of marking
    public static void main(String[] args) {
        System.out.println(share(1, 1.25) + " " + share(1, 2) + " " + share(1, 3));
    }
}`, ['0.8 0.5 0.33', '1.25 2.0 3.0', '4.0 2.0 1.0', '4.0 1.0 0.5'], 3, 'From 1.25 to 3 times the living data the effort falls to an eighth.'],
  ['o', `import java.lang.management.*;
public class Main {
    public static void main(String[] args) {
        MemoryUsage u = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage();
        System.out.println((u.getUsed() <= u.getCommitted()) + " " + (u.getCommitted() <= u.getMax()) + " " + (u.getMax() == Runtime.getRuntime().maxMemory()));
    }
}`, ['true false true', 'true true true', 'false true true', 'true true false'], 1, 'Used, committed (obtained from the system), maximum.'],
  ['o', `String opts = "-Xmx2g -Xmn1g -Xlog:gc* -Xmx3g";
String max = null;
for (String o : opts.split(" ")) if (o.startsWith("-Xmx")) max = o.substring(4);
System.out.println(max);`, ['3g', '2g', 'null', '5g'], 0, 'As with the JVM: if an option is given twice, the last one counts.'],
  ['o', `long[] p = new long[100];
for (int i = 0; i < 100; i++) p[i] = i < 98 ? 5 : 300;
java.util.Arrays.sort(p);
System.out.println(p[49] + " " + p[94] + " " + p[98]);`, ['5 300 300', '5 5 5', '300 300 300', '5 5 300'], 3, 'Median and p95 look fine, only p99 shows the problem.'],
  ['o', `double milliCpu = 500, workMs = 40, periodMs = 100;
double quota = milliCpu / 1000 * periodMs;
double firstPeriod = Math.min(workMs * 2, quota);
System.out.println(quota + " " + (workMs * 2 > quota));`, ['500.0 false', '50.0 false', '50.0 true', '5.0 true'], 2, 'Two threads with 40 ms each need 80 ms of CPU; after 50 ms the container is throttled.'],
  ['o', `java.util.TreeMap<String, Integer> causes = new java.util.TreeMap<>();
for (String c : "Evac Humongous Evac Evac Humongous System".split(" ")) causes.merge(c, 1, Integer::sum);
System.out.println(causes);`, ['{Humongous=2, Evac=3, System=1}', '{Evac=3, Humongous=2, System=1}', '{Evac=1, Humongous=1, System=1}', '[Evac, Humongous, System]'], 1, 'Sorted by name; counting the causes is the first step with a long log.'],
  ['t', 'Describe your procedure when an application has GC problems.', 'First the goal in numbers: which percentile of the latency, or which end time. Then I check whether the GC is the cause, by comparing the times of slow requests with the pauses in the log. If so, I determine four figures: pauses by kind with p99 and maximum, share of GC time, allocation rate, and the living data after a full or mixed collection.\nFrom them follows the direction. Living data rising over hours: a leak, heap dump. High allocation rate: JFR profile, and remove the largest source. Living data close to the maximum: a larger heap. Only if all this is in order do I consider a newer Java version, another collector, or a single option. I change one thing at a time with comparable load, write down the result, and stop as soon as the goal has been reached.'],
  ['t', 'Which JVM options does a service of yours get in production, and why?', 'The share of the heap, -XX:MaxRAMPercentage=70, since the default of 25 % wastes memory in a container and the rest is needed for metaspace, stacks and buffers. The GC log with rotation, as it costs nothing and is irreplaceable after an incident. HeapDumpOnOutOfMemoryError with a path to a volume, so that I can find the cause of a failure at all. ExitOnOutOfMemoryError, so that a damaged process is restarted.\nOften in addition a limit for the metaspace, which makes class leaks visible, and a continuous JFR recording. I do not set anything for the collector without a measurement: no -Xmn, no NewRatio, no pause target. Each option beyond the standard gets a comment with a reason and a date, and with every major Java upgrade I test whether it is still needed.'],
  ['t', 'Read this line: `[2841.3s][info][gc] GC(912) Pause Young (Mixed) (G1 Evacuation Pause) 3480M->2210M(4096M) 48.2ms`.', 'About 47 minutes after the start, the 913th collection took place. It is a G1 collection of the young generation which also took some old regions along (mixed), so a concurrent marking had finished before. The trigger was the normal one: Eden was full. Before it 3480 MB were occupied, afterwards 2210; 1270 MB were freed. The heap has 4096 MB at the moment. The application stood still for 48 ms.\nIs that good? The pause is below the target of 200 ms. 2210 MB after a mixed collection is an upper limit for the living data; if further mixed collections follow and the value goes on falling, it is less. If it stays at 2.2 GB in the long run, then 4 GB is just sufficient. One line alone says little: I would look at the trend of the “after” values and the distance to the neighbouring collections.'],
  ['t', 'How do you determine the right heap size?', 'I need the living data under realistic load. For this I let the application run until caches are filled, trigger a full collection with jcmd GC.run, and read the occupancy afterwards; or I take the lowest values after mixed collections over a day. Two to four times that is the starting value: the larger the reserve, the less often the same living data must be marked.\nThen I check with load: share of GC time below 5 %, pauses within the target, no full collections. If there is plenty of room, I can reduce, until the share begins to rise, and keep a distance from that. The limit of the container must accommodate the remaining areas. Below 32 GB I stay at most at 31 because of compressed oops. And I repeat the measurement when the amount of data or the functions change clearly.'],
  ['t', 'What has to be observed about GC in Kubernetes?', 'Memory: the JVM sees the limit of the container and by default takes a quarter for the heap. I set MaxRAMPercentage to 60 to 75 depending on the size, and request equal to limit, since a JVM rarely returns memory and otherwise the node can become short of it. If the sum of all areas exceeds the limit, the kernel kills the process without an exception.\nProcessors: from the limit the JVM derives the number of GC threads and, up to Java 26, even the collector: with fewer than two processors it used Serial. During a collection several threads need CPU at the same time; with a tight limit the container is throttled, and the pause becomes a multiple. One recognizes that by Real being much larger than User plus Sys. So rather requests without a tight CPU limit. In addition: readiness after the warm-up, and volumes for logs and heap dumps.'],
  ['t', 'The GC log shows a full collection every 20 minutes. Which causes are possible and how do you distinguish them?', 'I look at the reason in brackets and at before and after. “System.gc()”: somebody calls it, often RMI at fixed intervals, a library or a tool; a fixed rhythm is typical. I find the caller with a stack trace or JFR. “Metadata GC Threshold”: the metaspace grows; either only at the start, then raise MetaspaceSize, or permanently, then a class loader leak.\n“G1 Compaction Pause” or “Allocation Failure”: the heap was full. If much is freed, marking came too late or humongous objects fragmented the heap: more heap, lower threshold, larger regions. If little is freed, the heap is full of living data: too small or a leak; the trend over days decides. “Heap Inspection” or “Heap Dump” comes from tools such as jcmd GC.class_histogram, in which case a monitoring script is responsible.'],
  ['t', 'Why is “more heap” often right, and when is it wrong?', 'The effort for collecting depends on the living data and on how often one collects. If the heap is doubled with the same living data, the free space more than doubles, and collections become correspondingly rarer, without taking longer, since only survivors count. So the share of GC time falls clearly. It costs money for memory, but no development time and creates no new errors.\nIt is wrong with a leak: then the failure only comes later, and a full collection takes longer. It is wrong if the container limit is not raised as well, as then the kernel kills the process. It is doubtful across the limit of 32 GB, where references become larger. And it does not help if the pauses come from many survivors or from a lack of CPU. So first look at the living data and its trend, then decide.'],
  ['t', 'Which mistakes do you see most often with GC tuning?', 'Adopting options from old articles: for other collectors, other versions, other programs. Some are ignored, some prevent the start, some interfere with the control of G1, like -Xmn. Second: no measurement before, so nobody can say whether something has improved. Third: changing several things at once. Fourth: looking at the average, whereas the maximum and p99 matter.\nFifth: misreading the log, taking concurrent phases for pauses or the occupancy before a collection for a lack of memory. Sixth: treating the symptom, for instance changing the collector when the code creates gigabytes of unnecessary strings, or raising the heap when there is a leak. And seventh: not testing again after a Java upgrade. Many old options can then be deleted, and the result is better without them.'],
  ['t', 'What would you monitor permanently about memory and GC, and when would you raise an alarm?', 'I record: pauses as a histogram by kind, total GC time, allocation rate, occupancy after a collection, promotion into the old generation, plus the non-heap areas, number of threads, and RSS of the container compared with its limit. With ZGC or Shenandoah the stalls as well. Micrometer provides most of it as jvm.gc.* and jvm.memory.*.\nAlarms only on what needs action: share of GC time above 10 % for several minutes; occupancy after collections above 80 to 85 % of the maximum; any full collection with G1; RSS above 90 % of the limit; a restart because of OOMKilled. For slow leaks a trend over days is suitable. No alarm on the current heap use, as this would report every sawtooth. In addition the GC log remains on a volume, so that an alarm can be followed by an analysis.'],
  ['t', 'A colleague reports: “I set MaxGCPauseMillis to 20, and now everything is slower.” Explain.', 'The value is a target for G1, and its main means is the number of regions per collection. In order to remain below 20 ms, it makes Eden very small. Then collections take place much more often. Each has fixed costs: stopping the threads, scanning the roots, starting the workers. Their share rises. In addition, objects have less time to die, so more survive, more is copied and promoted.\nFor the old generation, too, only a few regions per mixed collection can be taken, so the garbage there is cleaned too slowly, and in the worst case a full collection follows. So the total time in GC rises, throughput falls. I would remove the option and measure what the pauses look like at 200. If they are really too long, the levers are fewer survivors, more heap, or ZGC, if reserve is available.'],
  ['c', 'Evaluate a GC log', 'Write `class GcStats` with `static Result of(String log)` and `record Result(int pauses, double maxMs, double totalMs, int fullGcs, int liveMb)`. Pause lines contain `Pause <kind> … <before>M-><after>M(<size>M) <ms>ms`; ignore all other lines (`Concurrent …`). `fullGcs` = lines with `Pause Full`; `liveMb` = the smallest “after” value of all pauses (0 without pauses).', `class GcStats {
    record Result(int pauses, double maxMs, double totalMs, int fullGcs, int liveMb) { }
    static Result of(String log) { return new Result(0, 0, 0, 0, 0); }
}`, `String log = """
    [0.1s][info][gc] Using G1
    [1.0s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 100M->40M(256M) 1.500ms
    [1.5s][info][gc] GC(1) Concurrent Mark Cycle 99.000ms
    [2.0s][info][gc] GC(2) Pause Remark 60M->60M(256M) 0.500ms
    [3.0s][info][gc] GC(3) Pause Full (System.gc()) 120M->30M(256M) 50.000ms
    """;
checkEq(new GcStats.Result(3, 50.0, 52.0, 1, 30), GcStats.of(log), "three pauses, one of them full");
checkEq(new GcStats.Result(0, 0.0, 0.0, 0, 0), GcStats.of("[0.1s][info][gc] Using G1"), "no pauses");
checkEq(new GcStats.Result(1, 2.25, 2.25, 0, 1000), GcStats.of("GC(9) Pause Young (Mixed) (G1 Evacuation Pause) 2000M->1000M(4096M) 2.25ms"), "a single line");`, `import java.util.regex.*;

class GcStats {
    record Result(int pauses, double maxMs, double totalMs, int fullGcs, int liveMb) { }
    private static final Pattern PAUSE = Pattern.compile("Pause (\\\\w+).* \\\\d+M->(\\\\d+)M\\\\(\\\\d+M\\\\) ([\\\\d.]+)ms");

    static Result of(String log) {
        int n = 0, full = 0, live = Integer.MAX_VALUE;
        double max = 0, total = 0;
        Matcher m = PAUSE.matcher(log);
        while (m.find()) {
            n++;
            if (m.group(1).equals("Full")) full++;
            live = Math.min(live, Integer.parseInt(m.group(2)));
            double ms = Double.parseDouble(m.group(3));
            max = Math.max(max, ms);
            total += ms;
        }
        return new Result(n, max, total, full, n == 0 ? 0 : live);
    }
}`],
  ['c', 'Leak or sawtooth?', 'Write `class Trend` with `static boolean leak(int[] after)`: the values are the occupancy after each collection. Divide them into four consecutive blocks of equal size (a remainder at the end is ignored), take the **minimum** of each block. It is a leak if each minimum is at least 5 % higher than the previous one. Fewer than 8 values: `false`.', `class Trend {
    static boolean leak(int[] after) { return after.length > 0 && after[after.length - 1] > after[0]; }
}`, `check(!Trend.leak(new int[]{400, 600, 410, 700, 405, 650, 395, 900}), "sawtooth with a level bottom");
check(Trend.leak(new int[]{400, 600, 450, 700, 500, 650, 560, 900}), "the bottom rises: 400, 450, 500, 560");
check(!Trend.leak(new int[]{400, 600, 450, 700, 460, 650, 560, 900}), "450 → 460 is less than 5 %");
check(Trend.leak(new int[]{100, 100, 105, 105, 111, 111, 117, 117, 1}), "exactly 5 %, remainder ignored");
check(!Trend.leak(new int[]{100, 200, 300, 400, 500, 600, 700}), "too few values");
check(!Trend.leak(new int[]{}), "nothing");`, `class Trend {
    static boolean leak(int[] after) {
        if (after.length < 8) return false;
        int block = after.length / 4;
        int previous = 0;
        for (int b = 0; b < 4; b++) {
            int min = Integer.MAX_VALUE;
            for (int i = b * block; i < (b + 1) * block; i++) min = Math.min(min, after[i]);
            if (b > 0 && min * 100L < previous * 105L) return false;
            previous = min;
        }
        return true;
    }
}`],
  ['c', 'Clean up the options', 'Write `class Options` with `static java.util.List<String> clean(String line)`: splits at spaces and returns the options in order of their first appearance, with these rules: with options that set the same thing, the **last** value counts (same key: `-Xmx`, `-Xms`, `-Xmn`, `-Xss` the first four characters; `-XX:+Name`/`-XX:-Name` the name; `-XX:Name=value` the name; otherwise the whole text). If the result contains `-XX:+UseG1GC`, `-Xmn…`, `-XX:NewRatio=…` and `-XX:SurvivorRatio=…` are dropped.', `import java.util.*;

class Options {
    static List<String> clean(String line) { return List.of(line.split(" ")); }
}`, `checkEq("[-Xmx3g, -Xms1g]", Options.clean("-Xmx2g -Xms1g -Xmx3g").toString(), "the last one counts, the first position remains");
checkEq("[-XX:-UseX, -XX:Foo=2]", Options.clean("-XX:+UseX -XX:Foo=1 -XX:-UseX -XX:Foo=2").toString(), "switches and values");
checkEq("[-XX:+UseG1GC, -Xmx2g]", Options.clean("-Xmn1g -XX:+UseG1GC -XX:NewRatio=1  -XX:SurvivorRatio=6 -Xmx2g").toString(), "G1 wants to decide itself");
checkEq("[-Xmn1g, -XX:+UseParallelGC]", Options.clean("-Xmn1g -XX:+UseParallelGC").toString(), "with Parallel -Xmn is allowed");
checkEq("[-Xlog:gc*, -Dx=1, -Dx=2]", Options.clean("-Xlog:gc* -Dx=1 -Dx=2").toString(), "others only if completely equal");
checkEq("[]", Options.clean("").toString(), "empty");`, `import java.util.*;

class Options {
    static List<String> clean(String line) {
        Map<String, String> byKey = new LinkedHashMap<>();
        for (String o : line.trim().split("\\\\s+")) if (!o.isEmpty()) byKey.put(key(o), o);
        if (byKey.containsValue("-XX:+UseG1GC"))
            byKey.keySet().removeAll(Set.of("-Xmn", "NewRatio", "SurvivorRatio"));
        return new ArrayList<>(byKey.values());
    }

    private static String key(String o) {
        for (String p : List.of("-Xmx", "-Xms", "-Xmn", "-Xss")) if (o.startsWith(p)) return p;
        if (o.startsWith("-XX:+") || o.startsWith("-XX:-")) return o.substring(5);
        if (o.startsWith("-XX:") && o.contains("=")) return o.substring(4, o.indexOf('='));
        return o;
    }
}`],
],
};
