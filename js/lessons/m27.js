import { lesson } from '../mk.js';
export default {
'runtime-areas': lesson({
  min: 21,
  learn: ['Name the memory areas of the JVM and what lies in them', 'Say for each variable where it lives', 'Tell the OutOfMemoryError messages apart', 'Explain why a container needs more than -Xmx', 'Read the memory pools of a running JVM', 'Reason about stack depth and StackOverflowError'],
  met: ['Area', 'Shared by', 'When full'],
  boxes: [['stack', 'Stacks', 'layers', 'one per thread'], ['heap', 'Heap', 'db', 'all objects'], ['meta', 'Metaspace', 'folder', 'class data'], ['native', 'Native', 'chip', 'code cache, buffers']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MEMORY', c: ['one process'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The heap is half empty, and yet the container is killed',
      p: ['A service runs with `-Xmx1g` in a container with a limit of 1 GB. The heap graph never rises above 600 MB. Nevertheless the container disappears every few hours with exit code 137, “OOMKilled”. There is no `OutOfMemoryError` in the log and no heap dump. The team doubles the heap to be on the safe side, and now it dies even sooner.',
        'The mistake: `-Xmx` limits only **one** of several areas. Threads, class data, machine code, buffers and the garbage collector itself need memory as well, and the operating system counts everything together. Whoever knows the areas can read such a situation, and knows which of six different error messages belongs to which area.'],
      c: ['key', 'The memory of a Java process = heap + metaspace + thread stacks + code cache + direct buffers + JVM itself.'], bad: ['native'], on: ['heap'], o: { mem: { c: ['heap 1024 MB (max)', 'metaspace 120', 'stacks 80', 'code 60', 'GC 50', 'buffers 64', '= 1.4 GB'], hl: [6] } }, note: 'exit code 137 = 128 + 9 (SIGKILL)   ·   killed by the kernel, not by Java', m: ['the process', 'everything', 'SIGKILL'] },
    { tag: 'THEORY', n: 'Overview', h: 'Shared areas and areas per thread',
      p: ['The JVM specification names the runtime data areas. **Shared** by all threads: the heap with all objects and arrays, and the method area with the data of the classes; in HotSpot it is called metaspace. **Per thread**: the stack with one frame per running method, the PC register with the address of the current bytecode instruction, and the native stack for C code. In HotSpot both stacks are one.',
        'HotSpot adds areas which the specification does not know: the code cache with the machine code of the JIT, the memory for direct buffers, and the working data of the garbage collector. What is only in a thread’s stack belongs to this thread alone, so it needs no synchronization. What lies on the heap can be seen by everybody who has a reference.'],
      c: ['key', 'Per thread: stack and PC. Shared: heap, metaspace, code cache.'], on: ['stack', 'heap', 'meta', 'native'], o: { mem: { c: ['thread 1: frames + PC', 'thread 2: frames + PC', 'shared: heap', 'shared: metaspace', 'shared: code cache'], hl: [2, 3, 4] } }, note: 'JVMS §2.5: pc register · stacks · heap · method area · constant pool · native stacks', m: ['all', 'mixed', '-'] },
    { tag: 'CONCEPT', n: 'Stack', h: 'One frame per call',
      p: ['Each method call puts a frame on the stack of its thread: the local variables and parameters, the operand stack, and the return address. On `return` the frame disappears, with everything in it; that costs nothing, and the garbage collector has nothing to do with it. A local variable of type `int` contains the number. A variable of type `Order` contains only a **reference**, the object itself is on the heap.',
        'A platform thread gets 1 MB of stack on 64-bit Linux and Windows, which you can change with `-Xss` or in the constructor of `Thread`. This is address space; memory is only used for pages that have been touched. Too deep a recursion ends with `StackOverflowError`. How deep, depends on the size of the frames: some ten thousand simple calls, and more once the method is compiled.'],
      c: ['key', 'Primitive local variable: the value is in the frame. Object: only the reference is in the frame.'], on: ['stack'], f: [['stack', 'heap', 'good', 'reference']], o: { mem: { c: ['main()', 'load(id = 7)', 'parse(s = ref)'], hl: [2] } }, note: 'int n = 5;         // frame\nOrder o = new Order();   // frame: reference · heap: object', m: ['frames', 'one thread', 'StackOverflowError'] },
    { tag: 'CONCEPT', n: 'Heap', h: 'Everything made with new',
      p: ['Objects, arrays, strings, boxed numbers, lambdas with captured variables, and the `Class` objects with their **static fields** are on the heap. The garbage collector looks after it. Its size varies between `-Xms` and `-Xmx`; without options the maximum is a quarter of the memory of the machine or container.',
        'The string pool is on the heap as well, since Java 7; only older books place it in the “PermGen”. Static fields too: since Java 8 they are in the `Class` object, not in the metaspace. So a static map which grows fills the heap. If nothing can be freed any more, you get `OutOfMemoryError: Java heap space`.'],
      c: ['warn', 'Static fields and the string pool are on the heap, not in the metaspace.'], on: ['heap'], o: { mem: { c: ['new Order()', 'int[1000]', '"text" (string pool)', 'Order.class + static fields'], hl: [2, 3] } }, note: 'default: -Xmx = 1/4 of the memory', m: ['objects', 'all threads', 'OOME: Java heap space'], v: 'string pool on the heap: 7' },
    { tag: 'CONCEPT', n: 'Metaspace', h: 'What the JVM knows about your classes',
      p: ['For each loaded class the JVM keeps its structure outside the heap: methods with their bytecode, the constant pool, annotations, tables for virtual calls. This is the metaspace, native memory that grows as needed. A typical Spring application with 15 000 classes needs 80 to 150 MB. It has no limit by default; one part of it, the compressed class space, reserves 1 GB of address space, but uses only a little of it.',
        'The memory is freed when a class loader dies together with its classes, see the previous module. If it grows for ever, somebody keeps generating classes or loaders are leaking: proxies, scripts, repeated redeployments. With `-XX:MaxMetaspaceSize=256m` you set a limit; then the fault appears as `OutOfMemoryError: Metaspace` and does not silently eat up the container.'],
      c: ['tip', 'Set -XX:MaxMetaspaceSize, so that a leak of classes gets a clear message.'], on: ['meta'], o: { mem: { c: ['Order: methods, bytecode', 'Order: constant pool', 'Order: vtable'], hl: [0] } }, note: '-XX:MaxMetaspaceSize=256m   ·   before Java 8: PermGen', m: ['class data', 'all threads', 'OOME: Metaspace'], v: 'metaspace instead of PermGen: 8' },
    { tag: 'CONCEPT', n: 'Code cache and more', h: 'The rest of the native memory',
      p: ['The **code cache** contains the machine code of the JIT, up to 240 MB, usually 50 to 100. When it is full, the JVM writes “CodeCache is full. Compiler has been disabled” and runs slowly from then on. **Direct buffers** (`ByteBuffer.allocateDirect`) are used by NIO and Netty in order to pass data to the system without copying; their limit is `-XX:MaxDirectMemorySize`, which equals `-Xmx` if not set.',
        'The **garbage collector** needs its own tables and mark bitmaps: with G1 some 5 % of the heap or more. Then there are the JVM’s symbol tables, the compiler threads, and C libraries which call `malloc` themselves, such as compression. None of this appears in a heap dump.'],
      c: ['warn', 'Direct buffers can grow to the size of -Xmx, in addition to the heap.'], on: ['native'], o: { mem: { c: ['code cache ≤ 240 MB', 'direct buffers ≤ Xmx', 'GC tables', 'symbols, malloc'], hl: [1] } }, note: 'OutOfMemoryError: Cannot reserve 1048576 bytes of direct buffer memory (…)', m: ['native', 'all threads', 'OOME or OOMKilled'] },
    { tag: 'CODE', n: 'A look inside', h: 'The pools of a running JVM',
      p: ['`ManagementFactory.getMemoryPoolMXBeans()` lists all pools with type, current size and maximum. Monitoring systems such as Micrometer read precisely this. With G1 you see the three parts of the heap (Eden, Survivor, Old), and as “non-heap” the metaspace, the compressed class space and three parts of the code cache. With another garbage collector the names of the heap pools are different.',
        'What is **not** there: thread stacks, GC tables, and what C libraries take. For the direct buffers there is a separate bean, `BufferPoolMXBean`. The complete list is given by Native Memory Tracking: start with `-XX:NativeMemoryTracking=summary`, then `jcmd <pid> VM.native_memory summary`. It costs a few percent, so turn it on when needed.'],
      c: ['tip', 'Native Memory Tracking explains the difference between the heap and the size of the process.'], on: ['heap', 'meta', 'native'], o: { mem: { c: ['HEAP: G1 Eden, Survivor, Old', 'NON_HEAP: Metaspace', 'NON_HEAP: CodeHeap …', 'missing: stacks, GC'], hl: [3] } }, note: 'jcmd 4711 VM.native_memory summary', m: ['8 pools', 'JVM', '-'] },
    { tag: 'CONCEPT', n: 'Where does it live?', h: 'One method, seven variables',
      p: ['`static int count` is on the heap, in the `Class` object. The instance field `int qty` is on the heap, within its object. The parameter `int n` is in the frame. `int[] a = new int[3]`: the reference is in the frame, the array on the heap, **including its three numbers**. `"abc"` is an object on the heap. The method’s bytecode is in the metaspace, its machine code in the code cache.',
        'So the popular rule “primitives are on the stack, objects on the heap” is wrong in its first half: it depends on where the variable is declared. And the second half is the model, not a promise: the JIT may break up objects that do not leave the method and not create them at all. That is the subject of the lesson after the next.'],
      c: ['key', 'Ask not for the type but for the declaration: local variable → frame, field → heap.'], on: ['stack', 'heap', 'meta'], note: 'class A { static int count; int qty;  void f(int n) { int[] a = new int[3]; } }', m: ['variables', 'frame / heap', '-'],
      table: [['Declaration', 'Where is the value?'], ['static int count', 'heap, in the Class object'], ['int qty (field)', 'heap, within the object'], ['int n (parameter)', 'frame of the thread'], ['int[] a (local)', 'reference: frame · array: heap'], ['captured by a lambda', 'copied into the lambda object, heap'], ['ThreadLocal value', 'heap, reachable from the Thread']] },
    { tag: 'PROBLEM', n: 'Six messages', h: 'Which OutOfMemoryError is it?',
      p: ['`Java heap space`: the heap is full of reachable objects. `GC overhead limit exceeded`: almost all the time goes into collecting, hardly anything is freed; practically the same cause. `Requested array size exceeds VM limit`: an array of about two billion elements, nearly always a calculation gone wrong. `Metaspace`: too many classes.',
        '`unable to create native thread`: not the heap, but the number of threads or processes the system permits. `Cannot reserve … bytes of direct buffer memory`: NIO buffers. And the seventh case has no message: the kernel kills the process. If you get a heap dump for “Metaspace” or “native thread”, you are looking in the wrong area.'],
      c: ['key', 'The text after the colon names the area. Read it before you change -Xmx.'], bad: ['heap', 'meta', 'native'], note: 'java.lang.OutOfMemoryError: Metaspace', m: ['one area', 'full', 'OOME'],
      table: [['Message', 'Area', 'First step'], ['Java heap space', 'heap', 'heap dump, then -Xmx'], ['GC overhead limit exceeded', 'heap', 'same'], ['Requested array size exceeds VM limit', 'heap', 'find the calculation'], ['Metaspace', 'metaspace', 'count classes and loaders'], ['unable to create native thread', 'system', 'count threads, ulimit, pids limit'], ['Cannot reserve … direct buffer memory', 'native', 'who allocates buffers?'], ['(none, exit 137)', 'whole process', 'lower the heap, NMT']] },
    { tag: 'CASE', n: 'Container', h: 'How much heap for 1 GB?',
      p: ['Back to the killed container. The JVM recognizes the limit of the container and by default takes a quarter for the heap, 256 MB out of 1 GB, which is wasteful. The team had set `-Xmx1g`, all of it, which is deadly. In between there is `-XX:MaxRAMPercentage=70`: 700 MB of heap, 300 MB for the rest.',
        'The rest is calculated roughly: metaspace 100 to 150 MB, code cache 50 to 100, GC 30 to 50, 100 threads with some 100 KB of touched stack each, 10 MB, plus buffers. This is a fixed amount and hardly a percentage: with a container of 512 MB 70 % is too much, with 8 GB you can go to 80 or 85. Measure the process (RSS) under load, then set the value.'],
      c: ['tip', 'Small container: reserve 250 to 300 MB for everything outside the heap. Large one: 15 to 25 %.'], on: ['heap', 'meta', 'stack', 'native'], o: { mem: { c: ['limit 1024', 'heap 70 % = 716', 'rest = 308'], hl: [2] } }, note: '-XX:MaxRAMPercentage=70   ·   docker run -m 1g', m: ['the process', 'limit', 'OOMKilled'], hub: [['docker', 'container-lifecycle'], ['docker', 'containers-vs-vms']] },
    { tag: 'CONCEPT', n: 'Virtual threads', h: 'Stacks which lie on the heap',
      p: ['A virtual thread runs on the stack of its carrier. When it waits, its frames are copied to the **heap** as stack chunk objects, and copied back on continuing. So 100 000 waiting virtual threads need a few hundred megabytes of heap instead of 100 GB of address space, and the garbage collector frees them. Their size shows in the heap, not in the thread area.',
        'As a consequence, after changing to virtual threads the share of the heap must usually rise, and the native part becomes smaller. How deep a virtual thread may recurse is limited as well, by default similar to a platform thread. Deep recursion is no reason for virtual threads.'],
      c: ['tip', 'Waiting virtual threads are heap objects. Plan the heap accordingly.'], on: ['heap', 'stack'], f: [['stack', 'heap', 'good', 'unmount']], o: { mem: { c: ['carrier stack: 8 threads', 'heap: 100 000 stack chunks'], hl: [1] } }, note: 'jdk.internal.vm.StackChunk', m: ['frames', 'heap', 'waiting'], v: 'virtual threads: 21' },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about the memory areas',
      p: ['“Stack or heap?” Local variables and references on the stack, objects and fields on the heap. “Where are static variables?” On the heap in the `Class` object, since Java 8. “What replaced the PermGen, and why?” The metaspace; native memory, grows as needed, so no longer the eternal error with a fixed size.',
        '“Can you pass an object so that another thread does not see it?” Only references are passed; what nobody else has a reference to, nobody sees (thread confinement). “StackOverflowError: raise -Xss or not?” Usually the recursion is endless or the algorithm unsuitable; use a loop with an `ArrayDeque`. Raise it only for known depths, and then for one thread, with the `stackSize` of its constructor.'],
      c: ['key', 'Name the area, who shares it, and what happens when it is full. These three points answer nearly every question.'], on: ['stack', 'heap', 'meta', 'native'], o: { mem: { c: ['what is in it?', 'who shares it?', 'what when full?'], hl: [0, 1, 2] } }, note: 'new Thread(null, task, "deep", 64L << 20).start();', m: ['each', 'shared?', 'full?'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The areas in one table',
      p: ['One process, several areas, one limit of the container. `-Xmx` sets only the largest of them.',
        'So far we have treated an object as a thing “on the heap”. How many bytes does it have there, and what do they contain? The next lesson takes an object apart.'],
      c: ['key', 'Leave room next to the heap: the operating system counts everything.'], on: ['stack', 'heap', 'meta', 'native'], note: 'process = heap + metaspace + stacks + code + direct + GC', m: ['all', '-', '-'],
      table: [['Area', 'Contents', 'Shared', 'Limit'], ['Heap', 'objects, arrays, static fields', 'yes', '-Xmx, MaxRAMPercentage'], ['Stack', 'frames', 'per thread', '-Xss (1 MB)'], ['PC register', 'current instruction', 'per thread', '-'], ['Metaspace', 'class data, bytecode', 'yes', 'MaxMetaspaceSize (none)'], ['Code cache', 'machine code', 'yes', 'ReservedCodeCacheSize (240 MB)'], ['Direct buffers', 'NIO data', 'yes', 'MaxDirectMemorySize (= Xmx)']] },
  ],
  code: { title: 'JAVA', name: 'Areas.java', noviz: true, local: 'memory pools and stack sizes are specific to HotSpot', src: `import java.lang.management.*;
import java.nio.ByteBuffer;
import java.util.*;

public class Main {
    static int depth;
    static void recurse() { depth++; recurse(); }

    static int depthWith(long stackSize) throws InterruptedException {
        depth = 0;
        Thread t = new Thread(null, () -> {
            try { recurse(); } catch (StackOverflowError e) { /* this thread's stack is full */ }
        }, "deep", stackSize);
        t.start();
        t.join();
        return depth;
    }

    public static void main(String[] args) throws Exception {
        // 1. the pools the JVM reports
        Map<MemoryType, Set<String>> pools = new TreeMap<>();
        for (MemoryPoolMXBean p : ManagementFactory.getMemoryPoolMXBeans()) {
            String name = p.getName().startsWith("CodeHeap") || p.getName().startsWith("CodeCache") ? "Code cache" : p.getName();
            pools.computeIfAbsent(p.getType(), k -> new TreeSet<>()).add(name);
        }
        System.out.println("non-heap: " + pools.get(MemoryType.NON_HEAP));
        System.out.println("heap pools: " + pools.get(MemoryType.HEAP).size());

        // 2. each thread has its own stack, and its size decides the depth
        int small = depthWith(1 << 20), large = depthWith(16 << 20);
        System.out.println("1 MB: more than 5000 calls: " + (small > 5_000));
        System.out.println("16 MB goes deeper: " + (large > small));

        // 3. direct buffers are outside the heap
        BufferPoolMXBean direct = ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class).stream()
            .filter(b -> b.getName().equals("direct")).findFirst().orElseThrow();
        long before = direct.getMemoryUsed();
        ByteBuffer buffer = ByteBuffer.allocateDirect(8 << 20);
        System.out.println("direct: +" + (direct.getMemoryUsed() - before) / (1 << 20) + " MB, isDirect " + buffer.isDirect());
    }
}`, out: `non-heap: [Code cache, Compressed Class Space, Metaspace]
heap pools: 3
1 MB: more than 5000 calls: true
16 MB goes deeper: true
direct: +8 MB, isDirect true` },
  codes: [
    { title: 'JAVA', name: 'Messages.java', noviz: true, local: 'the messages are those of HotSpot', src: `import java.nio.ByteBuffer;

public class Main {
    static int endless(int n) { return endless(n + 1) + 1; }

    static void attempt(String what, Runnable r) {
        try { r.run(); }
        catch (VirtualMachineError e) { System.out.println(what + " → " + e.getClass().getSimpleName() + ": " + e.getMessage()); }
        catch (RuntimeException e) { System.out.println(what + " → " + e); }
    }

    public static void main(String[] args) {
        attempt("recursion", () -> endless(0));
        attempt("new int[MAX_VALUE]", () -> { int[] a = new int[Integer.MAX_VALUE]; });
        attempt("new int[-1]", () -> { int[] a = new int[-1]; });
        System.out.println("the program goes on");
    }
}`, out: `recursion → StackOverflowError: null
new int[MAX_VALUE] → OutOfMemoryError: Requested array size exceeds VM limit
new int[-1] → java.lang.NegativeArraySizeException: -1
the program goes on` },
    { title: 'SHELL', name: 'container.sh', src: `# what does the JVM see?
docker run -m 1g my-app java -XX:+PrintFlagsFinal -version | grep MaxHeapSize      # 268435456 = 256 MB

# 70 % heap, a limit for the metaspace, a dump in the right case
java -XX:MaxRAMPercentage=70 -XX:MaxMetaspaceSize=200m \\
     -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps -jar app.jar

# where does the rest go?
java -XX:NativeMemoryTracking=summary -jar app.jar &
jcmd $! VM.native_memory summary` },
  ],
  quiz: [
    ['Where does the value of `static int count` live (Java 8 and later)?', ['In the metaspace', 'On the heap, in the Class object', 'On the stack of main', 'In the code cache'], 1, 'Only the description of the class is in the metaspace.'],
    ['Container limit 1 GB, `-Xmx1g`, exit code 137, no exception. What happened?', ['A heap leak', 'A StackOverflowError', 'The garbage collector crashed', 'Heap plus the other areas exceeded the limit, the kernel killed the process'], 3, 'Leave some 300 MB for the rest.'],
    ['`OutOfMemoryError: Metaspace`. What do you look for?', ['Many classes being generated, or leaking class loaders', 'Large lists', 'Too deep a recursion', 'Too many threads'], 0, 'A heap increase does not help here.'],
  ],
  cheat: ['Per thread: stack, PC register. Shared: heap, metaspace, code cache, direct buffers.', 'Local variable → frame; field and array element → heap.', 'Static fields and string pool: heap.', 'Process > -Xmx. Leave 250 MB or 15–25 %.', 'The text after “OutOfMemoryError:” names the area.', 'Exit 137 without a message: killed by the kernel.', 'NMT: -XX:NativeMemoryTracking=summary + jcmd VM.native_memory.'],
}),
'object-layout': lesson({
  min: 21,
  learn: ['Take an object apart into header, fields and padding', 'Calculate the size of an object in bytes', 'Explain compressed oops and the 32 GB limit', 'Say what compact object headers change (25, default in 27)', 'Compare the memory needs of int[], Integer[] and collections', 'Measure sizes instead of guessing'],
  met: ['Object', 'Bytes', 'Header'],
  boxes: [['mark', 'Mark word', 'key', 'hash, age, lock'], ['klass', 'Class pointer', 'folder', 'which class?'], ['fields', 'Fields', 'db', 'largest first'], ['pad', 'Padding', 'layers', 'up to 8 bytes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BYTES', c: ['new Point(1, 2)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Ten million numbers need 40 MB, or 200',
      p: ['A service keeps ten million customer numbers in memory. As `int[]` they need 40 MB. As `List<Integer>` they need 200 MB, and as keys in a `HashMap<Integer, Boolean>` well over 500. The numbers are the same; what costs so much is the packaging: each `Integer` is an object with 4 bytes of payload and 12 bytes of administration.',
        'If you know how an object is laid out, you can calculate such things in your head, before the bill for the cloud arrives. And you understand two magic numbers: why a heap of 33 GB may hold less than one of 31, and why Java 27 needs some 10 to 20 % less memory with no change to your code.'],
      c: ['key', 'An object = header + fields + padding to a multiple of 8 bytes.'], bad: ['mark', 'klass'], on: ['fields'], o: { mem: { c: ['int[]: 4 bytes per number', 'Integer[]: 4 + 16 = 20', 'HashMap: over 50'], hl: [1, 2] } }, note: 'Integer = 12 header + 4 value = 16 bytes', m: ['Integer', '16', '12 bytes'] },
    { tag: 'THEORY', n: 'The parts', h: 'Header, fields, padding',
      p: ['Each object starts with a **header**. Up to Java 26 by default it is 12 bytes: the mark word with 8, and the class pointer with 4. Arrays add 4 bytes for the length. Then the fields follow. Finally the size is rounded up to a multiple of 8, since objects start only at addresses divisible by 8.',
        'For `class Point { int x; int y; }`: 12 + 4 + 4 = 20, rounded up 24 bytes. A `new Object()` has only the header, 12, so 16. An `Integer`: 12 + 4 = 16, exactly. The numbers apply to a 64-bit HotSpot with the usual settings. They are not part of the language; another JVM may do it differently.'],
      c: ['key', '12 bytes of header, then the fields, then rounding up to 8.'], on: ['mark', 'klass', 'fields', 'pad'], f: [['mark', 'klass', 'good', ''], ['klass', 'fields', 'good', ''], ['fields', 'pad', 'good', '']], o: { mem: { c: ['0–7 mark', '8–11 class', '12–15 x', '16–19 y', '20–23 padding'], hl: [4] } }, note: 'class Point { int x, y; }   →   8 + 4 + 4 + 4 = 20 → 24', m: ['Point', '24', '12 bytes'] },
    { tag: 'CONCEPT', n: 'Mark word', h: 'Hash, age, lock',
      p: ['The mark word is used several times over. It contains the **identity hash** (31 bits) as soon as somebody has called `System.identityHashCode` or the inherited `hashCode()`; it is stored since the object may be moved and the number must remain. It contains the **age** in 4 bits: how many collections the object has survived. That is why 15 is the maximum tenuring threshold.',
        'And it contains the **lock state** in the last 2 bits. With `synchronized` the JVM notes there that the object is locked; in case of contention, it refers to a monitor in native memory. This is why one can synchronize on every object in Java: the place is reserved in each, whether used or not.'],
      c: ['key', 'Four bits for the age: therefore an object is promoted after 15 collections at the latest.'], on: ['mark'], o: { mem: { c: ['identity hash 31 bits', 'age 4 bits', 'lock 2 bits', 'rest unused'], hl: [0, 1, 2] } }, note: 'System.identityHashCode(o)   ·   synchronized (o) { … }', m: ['each object', '8', 'mark word'] },
    { tag: 'CONCEPT', n: 'Field order', h: 'The JVM sorts your fields',
      p: ['The order in the source does not matter. HotSpot arranges by size: first `long` and `double`, then `int` and `float`, `short` and `char`, `byte` and `boolean`, and references. The reason is alignment: a `long` must start at an address divisible by 8. If it came after a 12-byte header, 4 bytes would remain unused; the JVM fills this gap with a smaller field if there is one.',
        '`class A { boolean b; int i; long l; byte c; }`: 12 header, `i` into the gap at 12, `l` at 16, `b` and `c` at 24 and 25, total 26, so 32 bytes. Fields of the superclass come first, and since Java 15 a subclass may use gaps left there. In C you must sort by hand; in Java you need not bother.'],
      c: ['tip', 'Do not sort your fields for the sake of memory. Sort them for the reader.'], on: ['fields', 'pad'], o: { mem: { c: ['0–11 header', '12 int i', '16 long l', '24 boolean b', '25 byte c', '26–31 padding'], hl: [1, 5] } }, note: 'class A { boolean b; int i; long l; byte c; }   →   32 bytes', m: ['A', '32', '12 bytes'], v: 'gaps of the superclass are used: 15' },
    { tag: 'CONCEPT', n: 'Compressed oops', h: 'A reference with 4 bytes instead of 8',
      p: ['A 64-bit address needs 8 bytes. But since all objects start at multiples of 8, the last three bits are always zero. HotSpot omits them and stores addresses divided by 8 in 32 bits. That reaches up to 2³² × 8 bytes = **32 GB**. “Oop” means ordinary object pointer. The processor multiplies by 8 when reading, practically free.',
        'If the maximum heap is larger than about 32 GB, the JVM turns compression off, and each reference needs 8 bytes. Programs with many small linked objects then need 20 to 40 % more memory. So a heap of 33 GB may hold **less** than one of 31. Either stay under 32, or go well beyond, to 48 and more. ZGC never uses compressed oops, since it needs bits of the pointer itself.'],
      c: ['warn', 'Never set -Xmx32g. Use 31g, or considerably more.'], on: ['klass', 'fields'], bad: ['pad'], o: { mem: { c: ['-Xmx31g: 4 bytes per reference', '-Xmx33g: 8 bytes', 'ZGC: always 8'], hl: [0] } }, note: '-XX:+PrintFlagsFinal | grep UseCompressedOops', m: ['reference', '4 or 8', '-'] },
    { tag: 'CODE', n: 'Measure', h: 'The size, seen from within the program',
      p: ['You do not need a tool in order to check the calculation. HotSpot counts for each thread the bytes allocated: `getCurrentThreadAllocatedBytes()` of `com.sun.management.ThreadMXBean`. Create 1000 objects, take the difference, divide by 1000. The objects must be stored, otherwise the JIT may not create them at all.',
        'This way the program measures everything, including what an object creates itself: an empty `HashMap` has 48 bytes, one with one entry 160, since the table with 16 places and a node are added. For the detailed layout with offsets there is **JOL** (Java Object Layout) from OpenJDK: `ClassLayout.parseClass(A.class).toPrintable()`, `GraphLayout.parseInstance(map).totalSize()`.'],
      c: ['tip', 'org.openjdk.jol:jol-core prints every field with its offset and the padding.'], on: ['mark', 'klass', 'fields', 'pad'], o: { mem: { c: ['Object 16', 'Point 24', 'HashMap 48', 'HashMap + 1 entry 160'], hl: [3] } }, note: 'ClassLayout.parseClass(Point.class).toPrintable()', m: ['1000 ×', 'measured', '12 bytes'] },
    { tag: 'CONCEPT', n: 'Arrays', h: 'Header, length, then closely packed',
      p: ['An array has 12 bytes of header and 4 bytes of length, 16 in total, then the elements without gaps. `int[1000]` = 16 + 4000 = 4016. `byte[5]` = 21, so 24. `boolean[100]` needs **one byte** per element, not one bit; a `BitSet` packs eight times as tightly. A `char` has 2 bytes.',
        'An `Integer[1000]` contains references: 16 + 4000, plus the objects of 16 bytes each, in total 20 016 bytes, five times as much as `int[1000]`. With two dimensions each row is an array of its own: `int[1000][2]` has 1000 headers, while `int[2][1000]` has two. Put the long dimension last.'],
      c: ['key', 'Large amounts of numbers belong in primitive arrays, not in List<Integer>.'], on: ['fields'], o: { mem: { c: ['int[1000] = 4016', 'Integer[1000] = 20 016', 'boolean[100] = 120', 'byte[5] = 24'], hl: [0, 1] } }, note: 'int[1000][2]: 28 KB   ·   int[2][1000]: 8 KB', m: ['int[1000]', '4016', '16 bytes'] },
    { tag: 'CONCEPT', n: 'Strings', h: 'A String is two objects',
      p: ['A `String` has a header, the reference to a `byte[]`, the cached hash and two small fields: 24 bytes. The array comes on top: “hello” needs 16 + 5 = 21, so 24. Total 48 bytes for five letters. Since Java 9 (compact strings) a string whose characters are all in Latin-1 uses one byte per character; a single other character, such as “ć” or “€”, makes it two bytes for all.',
        'Strings are often a third to a half of the heap, and many have the same content. With `-XX:+UseStringDeduplication` the garbage collector lets equal strings share their `byte[]`; the 24 bytes remain. Better is not to create them twice: use an `enum` or a small map of your own for status texts and country codes.'],
      c: ['tip', 'A heap dump with 2 million times “ACTIVE” calls for an enum.'], on: ['fields', 'pad'], o: { mem: { c: ['String: 24 bytes', 'byte[5]: 24 bytes', '“hello” = 48'], hl: [2] } }, note: 'private final byte[] value; private final byte coder; private int hash;', m: ['"hello"', '24 + 24', '12 + 16'], v: 'compact strings: 9' },
    { tag: 'CONCEPT', n: 'Compact headers', h: 'Java 25 to 27: from 12 to 8 bytes',
      p: ['Project Lilliput has put the class pointer, shortened to 22 bits, **into** the mark word. The header then has 8 bytes. Product option since Java 25 (`-XX:+UseCompactObjectHeaders`), default since **27**. Your code does not notice; the limit of about four million classes is a theoretical one.',
        'Due to rounding, not every object becomes smaller. `Point` with two `int`s: from 24 to **16**. `Object` and `Long`: 16 to 8, 24 to 16. `Integer`: 12 + 4 was 16 and 8 + 4 becomes 16, so no gain. `ArrayList`: no gain, `HashMap` 48 to 40. On average 10 to 20 % less heap, so less work for the garbage collector and more objects per cache line.'],
      c: ['key', '8-byte header: default in 27, an option in 25 and 26.'], on: ['mark'], dim: ['klass'], o: { mem: { c: ['Point 24 → 16', 'Object 16 → 8', 'Long 24 → 16', 'Integer 16 → 16'], hl: [0, 1, 2] } }, note: 'java -XX:+UseCompactObjectHeaders -jar app.jar   // 25, 26', m: ['Point', '16', '8 bytes'], v: 'option: 25 (JEP 519) · default: 27 (JEP 534)' },
    { tag: 'PROBLEM', n: 'Collections', h: 'What an entry really costs',
      p: ['An entry in a `HashMap<Integer, Integer>`: a node with hash, key, value, next (32 bytes), two `Integer`s (32), and at least one place in the table (4 to 8). That is about 70 bytes for 8 bytes of payload. A `LinkedList` node costs 24 bytes plus the element; an `ArrayList` 4 to 6 per reference. `List.of("a")` has 24 bytes, an `ArrayList` with one element 80.',
        'For most applications this does not matter. With millions of elements you choose differently: primitive arrays, an `EnumMap`, `List.of` or `trimToSize`, or a library such as fastutil or Eclipse Collections with `IntIntMap`. First count and calculate, then optimize: ten thousand entries at 70 bytes are less than one megabyte.'],
      c: ['tip', 'Number × bytes per entry. Below 10 MB do not think about it any further.'], bad: ['mark', 'klass', 'pad'], on: ['fields'], note: '10 000 000 × 70 bytes = 700 MB   ·   int[20_000_000] = 80 MB', m: ['HashMap entry', 'about 70', '3 objects'],
      table: [['Object', 'Java 25', 'Java 27 (8-byte header)'], ['Object', '16', '8'], ['Integer', '16', '16'], ['Long', '24', '16'], ['record P(int, int)', '24', '16'], ['Optional', '16', '16'], ['ArrayList, empty', '24', '24'], ['HashMap, empty', '48', '40'], ['HashMap with one entry', '160', '144']] },
    { tag: 'CASE', n: 'Order cache', h: 'From 1.9 GB to 600 MB',
      p: ['A cache holds five million price points: `Map<Long, PricePoint>` with `record PricePoint(LocalDate day, BigDecimal price)`. The calculation: node 32, key `Long` 24, record 24, `LocalDate` 24, `BigDecimal` 40, table 8, so 152 bytes, with some spare capacity 800 MB, and with a second index, 1.9 GB.',
        'The data class becomes primitive: `record PricePoint(int epochDay, long cents)` with 24 bytes. The second index refers to the same objects. The keys are consecutive, so an array of the records replaces the map: 28 bytes per point instead of 152. The interface to the outside still offers `LocalDate` and `BigDecimal`, created when asked. The garbage collection became shorter too, since there are fewer objects to visit.'],
      c: ['tip', 'Compact inside, comfortable outside: convert at the boundary of the cache.'], on: ['fields'], o: { mem: { c: ['before: 5 objects, 152 bytes', 'after: 1 object, 28 bytes'], hl: [1] } }, note: 'LocalDate 24   ·   BigDecimal 40   ·   int + long 12', m: ['PricePoint', '24', '12 bytes'], hub: [['sys', 'cache-patterns'], ['py', 'memory-gc']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about the layout',
      p: ['“How many bytes does an empty object have?” 16, in Java 27 8. “And an Integer compared with int?” 16 plus 4 for the reference, compared with 4. “What is in the header?” Mark word with identity hash, age, lock; class pointer. “Why does the heap suddenly hold less beyond 32 GB?” Compressed oops are no longer possible.',
        '“What about Valhalla?” Value classes give up their identity; then the JVM may store their fields directly in an array or another object, without header and reference. As of Java 27 this is not part of a release. “Does Java have `sizeof`?” No; `Instrumentation.getObjectSize`, JOL, or measuring the allocation.'],
      c: ['key', 'Give the number together with the condition: 64 bit, heap under 32 GB, header of 12 bytes.'], on: ['mark', 'klass', 'fields', 'pad'], o: { mem: { c: ['Object 16 (8)', 'Integer 16', 'reference 4', '> 32 GB: 8'], hl: [0] } }, note: 'Instrumentation.getObjectSize(o)', m: ['Object', '16 (8)', '12 (8)'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The layout in one table',
      p: ['Header, fields, padding: with three numbers you can estimate any data structure, and decide whether it is worth thinking about.',
        'We have said “a new object is created on the heap”. How quickly that happens, and why sometimes nothing is created at all, is shown in the next lesson.'],
      c: ['key', '12 (8) + fields, rounded up to 8. References have 4 bytes below 32 GB.'], on: ['mark', 'klass', 'fields', 'pad'], note: 'size = ceil8(header + Σ fields)', m: ['-', '-', '-'],
      table: [['Part', 'Bytes'], ['Header', '12 · compact 8'], ['Array header', '16 · compact 12'], ['boolean, byte', '1'], ['char, short', '2'], ['int, float', '4'], ['long, double', '8'], ['Reference', '4 · heap over 32 GB or ZGC: 8'], ['Padding', 'to a multiple of 8']] },
  ],
  code: { title: 'JAVA', name: 'Sizes.java', noviz: true, local: 'measures HotSpot’s allocation counter', src: `import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.function.Supplier;

public class Main {
    static final com.sun.management.ThreadMXBean COUNTER =
        (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final Object[] KEEP = new Object[1000];        // stored, so that the JIT cannot omit them

    static long size(Supplier<Object> s) {
        for (int i = 0; i < 1000; i++) KEEP[i] = s.get();  // load classes first
        long before = COUNTER.getCurrentThreadAllocatedBytes();
        for (int i = 0; i < 1000; i++) KEEP[i] = s.get();
        return (COUNTER.getCurrentThreadAllocatedBytes() - before) / 1000;
    }

    record Point(int x, int y) { }
    static class Mixed { boolean b; int i; long l; byte c; }

    public static void main(String[] args) {
        Map<String, Supplier<Object>> what = new LinkedHashMap<>();
        what.put("Object", Object::new);
        what.put("Integer", () -> Integer.valueOf(100_000));
        what.put("Long", () -> Long.valueOf(100_000));
        what.put("Point(int, int)", () -> new Point(1, 2));
        what.put("boolean, int, long, byte", Mixed::new);
        what.put("int[1000]", () -> new int[1000]);
        what.put("boolean[100]", () -> new boolean[100]);
        what.put("ArrayList, empty", ArrayList::new);
        what.put("HashMap, empty", HashMap::new);
        what.put("HashMap, one entry", () -> { var m = new HashMap<String, String>(); m.put("a", "b"); return m; });
        what.put("List.of(one)", () -> List.of("a"));
        what.forEach((name, s) -> System.out.printf("%-26s %5d bytes%n", name, size(s)));
    }
}`, out: `Object                        16 bytes
Integer                       16 bytes
Long                          24 bytes
Point(int, int)               24 bytes
boolean, int, long, byte      32 bytes
int[1000]                   4016 bytes
boolean[100]                 120 bytes
ArrayList, empty              24 bytes
HashMap, empty                48 bytes
HashMap, one entry           160 bytes
List.of(one)                  24 bytes` },
  codes: [
    { title: 'JAVA', name: 'Calculate.java', src: `import java.util.*;

public class Main {
    static final Map<String, Integer> BYTES = Map.of("boolean", 1, "byte", 1, "char", 2, "short", 2,
        "int", 4, "float", 4, "long", 8, "double", 8, "ref", 4);

    /** HotSpot's rule, simplified: large fields first; one small field may fill the gap behind the header. */
    static int size(int header, String... fields) {
        List<Integer> sizes = new ArrayList<>(Arrays.stream(fields).map(BYTES::get).sorted(Comparator.reverseOrder()).toList());
        int at = header;
        while (!sizes.isEmpty()) {
            int pos = at;
            Integer next = sizes.stream().filter(s -> pos % s == 0).findFirst().orElse(null);
            if (next == null) { at++; continue; }        // gap
            at += next;
            sizes.remove(next);
        }
        return (at + 7) / 8 * 8;
    }

    static void show(String name, String... fields) {
        System.out.println(name + ": " + size(12, fields) + " → " + size(8, fields));
    }

    public static void main(String[] args) {
        System.out.println("bytes with a 12-byte header → 8-byte header (default in Java 27)");
        show("Object");
        show("Integer", "int");
        show("Long", "long");
        show("Point", "int", "int");
        show("Mixed", "boolean", "int", "long", "byte");
        show("String", "ref", "int", "byte", "boolean");
        show("HashMap.Node", "int", "ref", "ref", "ref");
    }
}`, out: `bytes with a 12-byte header → 8-byte header (default in Java 27)
Object: 16 → 8
Integer: 16 → 16
Long: 24 → 16
Point: 24 → 16
Mixed: 32 → 24
String: 24 → 24
HashMap.Node: 32 → 24` },
  ],
  quiz: [
    ['How large is `record Point(int x, int y)` with a 12-byte header?', ['8 bytes', '20 bytes', '24 bytes', '32 bytes'], 2, '12 + 8 = 20, rounded up to a multiple of 8.'],
    ['Why is `-Xmx32g` usually a poor choice?', ['The JVM accepts 16 GB at most', 'Compressed oops are turned off, references need 8 bytes', 'G1 does not work there', 'Arrays become slower'], 1, 'Stay at 31 GB or go well beyond.'],
    ['What changes with the default in Java 27?', ['Object headers have 8 instead of 12 bytes', 'Objects no longer have a hash', 'References have 2 bytes', 'Integer has 8 bytes'], 0, 'Compact object headers, an option since Java 25.'],
  ],
  cheat: ['Object = header 12 (compact 8) + fields, rounded up to 8.', 'Array: +4 length; elements closely packed.', 'Object 16, Integer 16, Long 24, Point 24, String 24 + byte[].', 'Reference 4 bytes; 8 with a heap over 32 GB or ZGC.', 'Mark word: identity hash, age (4 bits), lock.', 'HashMap entry about 70 bytes; int[] 4 per number.', 'Compact headers: option 25, default 27.'],
}),
'allocation': lesson({
  min: 20,
  learn: ['Explain why `new` takes only about ten instructions', 'Describe what a TLAB is and why threads do not wait for each other', 'Follow an object from TLAB to the old generation', 'Say what escape analysis and scalar replacement do', 'Recognize what makes an object escape', 'Find the places with the most allocation'],
  met: ['Object', 'Place', 'Cost'],
  boxes: [['thread', 'Thread', 'user', 'calls new'], ['tlab', 'TLAB', 'folder', 'private piece of Eden'], ['eden', 'Eden', 'layers', 'shared'], ['none', 'No object', 'spark', 'scalar replacement']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'EDEN', c: ['empty'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The pool that made everything slower',
      p: ['A developer reads that the garbage collector costs time, and builds an object pool for `Point`s: borrow, use, return. Afterwards the program is slower by a factor of five, has a race condition, and the pauses have become **longer**. Without the pool the JVM had created the points practically free of charge, and most of them not at all.',
        'Creating objects in Java works differently from `malloc` in C. Two ideas make it so cheap: each thread has its own piece of memory, where it only moves a pointer, and the JIT omits objects that nobody outside sees. Whoever knows both writes simple code with small objects, and looks for allocations where they really hurt.'],
      c: ['key', 'A short-lived object costs about ten instructions, or nothing. A pooled object costs more.'], bad: ['eden'], on: ['thread', 'tlab'], o: { mem: { c: ['new Point(1, 2)', 'or pool.borrow()?'], hl: [0] } }, note: 'Point p = pool.borrow();  try { … } finally { pool.giveBack(p); }   // ✗', m: ['Point', 'heap', '≈ 10 instructions'] },
    { tag: 'THEORY', n: 'Bump the pointer', h: 'Allocating means adding',
      p: ['New objects are created in **Eden**, a region without gaps. A pointer marks where the free part begins. `new Point(1, 2)` means: pointer plus 24, compare with the end, write the header, set the fields. No search for a hole of the right size and no list of free blocks, as with `malloc`.',
        'This is possible because the garbage collector always empties Eden **completely**: it copies the survivors out, and everything else is free at once, without touching a dead object. Cheap allocation and copying collection are two sides of one idea. In return the JVM sets all memory to zero beforehand, so every field has its default value.'],
      c: ['key', 'Eden has no gaps. So a new object only needs a pointer moved forward.'], on: ['eden', 'thread'], f: [['thread', 'eden', 'good', 'top += 24']], o: { mem: { c: ['A', 'B', 'C', '← top: free from here'], hl: [3] } }, note: 'obj = top;  top += size;  if (top > end) slowPath();', m: ['24 bytes', 'Eden', 'pointer += 24'] },
    { tag: 'CONCEPT', n: 'TLAB', h: 'Each thread has its own piece',
      p: ['If all threads moved the same pointer, they would need an atomic operation for each object and would get in each other’s way. Therefore each thread gets a **TLAB**, a thread-local allocation buffer: a piece of Eden, from a few kilobytes to several megabytes, in which it alone creates objects. Only fetching a new piece needs synchronization.',
        'The JVM adapts the size per thread to how much it allocates. At the end of a TLAB a remainder stays empty, about one percent of Eden on average. The objects themselves are not private: as soon as another thread gets a reference, it can read them. Only the **right to create** in this piece is private.'],
      c: ['tip', 'TLAB is about creating, not about access. Other threads can read objects in it.'], on: ['thread', 'tlab'], f: [['thread', 'tlab', 'good', 'no lock']], o: { mem: { c: ['TLAB of T1: A B C …', 'TLAB of T2: X Y …', 'free'], hl: [0, 1] } }, note: '-Xlog:gc+tlab=debug   ·   -XX:TLABSize (default: automatic)', m: ['per thread', 'TLAB', 'no synchronization'] },
    { tag: 'CONCEPT', n: 'The slow path', h: 'When it does not fit',
      p: ['If the rest of the TLAB is too small, there are two possibilities: discard the remainder and fetch a new TLAB, or create this one larger object directly in Eden. If Eden is full, a young collection starts. The thread which asked waits for it, and that is the moment when allocation becomes noticeable.',
        'Very large objects take a special route. With G1 everything from **half a region** upwards is *humongous*: such arrays get whole regions in the old generation. With 256 MB of heap and regions of 1 MB that concerns arrays of 512 KB. Many of them trigger collections early and waste the rest of the last region. Remedy: process in pieces, reuse buffers, or use larger regions.'],
      c: ['warn', 'G1: an object from half a region upwards is “humongous” and bypasses Eden.'], on: ['tlab', 'eden'], bad: ['thread'], o: { mem: { c: ['TLAB full → new TLAB', 'Eden full → young GC', 'huge → old generation'], hl: [1, 2] } }, note: 'Pause Young (Concurrent Start) (G1 Humongous Allocation)', m: ['byte[1 MB]', 'old generation', 'slow path'] },
    { tag: 'THEORY', n: 'Escape analysis', h: 'Who can see this object?',
      p: ['When the C2 compiler translates a hot method, it examines each `new`: can a reference to the object leave the method? Three answers. **No escape**: only local variables. **Argument escape**: it is passed to another method, but does not go any further. **Global escape**: it is returned, stored in a field or array, or captured by another thread.',
        'In the first case nobody outside could find out whether the object exists at all. So the compiler may leave it out. It also removes locks on such objects (lock elision): `synchronized` on an object only one thread can see has no effect. The analysis is on by default; the interpreter and C1 do not do it, so it only takes effect after warm-up.'],
      c: ['key', 'An object that does not escape is an implementation detail which the compiler may remove.'], on: ['thread', 'none'], o: { mem: { c: ['no escape → omit', 'argument escape → remove locks', 'global escape → heap'], hl: [0] } }, note: '-XX:+DoEscapeAnalysis (default)', m: ['p', 'no escape', 'C2'] },
    { tag: 'CONCEPT', n: 'Scalar replacement', h: 'The object becomes two registers',
      p: ['“Java puts such objects on the stack” is often read, but it is not true. HotSpot does **scalar replacement**: it takes the object apart and keeps each field as a variable of its own, usually in a register. `Point p = new Point(i, 1); sum += p.x() + p.y();` becomes `sum += i + 1;`. No header, no memory, nothing for the garbage collector.',
        'The measurement: one million runs of the loop allocate 24 MB in the interpreter, and **zero** after compilation. The same happens with iterators of the for-each loop, with boxed sums such as `Long s; s += i`, with `Optional.of(x).map(…).orElse(…)`, small records as return values of inlined methods, and arrays up to 64 elements with a constant length.'],
      c: ['key', 'Not “on the stack”, but not at all: the fields become local variables.'], on: ['none'], dim: ['eden', 'tlab'], o: { mem: { c: ['before: new Point(i, 1) → 24 bytes', 'after: x = i, y = 1', 'sum += i + 1'], hl: [1] } }, note: 'local: 0 bytes per iteration', m: ['Point', 'registers', '0 bytes'] },
    { tag: 'CODE', n: 'Measured', h: 'Four loops, one million times',
      p: ['The program warms up each loop and then measures how many bytes the thread allocates per iteration. The local `Point`: 0. A `Point` that depends on a condition (`i % 2 == 0 ? new … : new …`): 0 too, though before Java 22 that did not work. The boxed sum: 0. But the `Point` stored in a static field: 24 bytes in each iteration, as it escapes.',
        'Interesting is the fold `acc = acc.plus(new Point(i, 1))`: the summand disappears, but the accumulator remains, 24 bytes per iteration, since the object from the last iteration is merged with the new one at the head of the loop. So escape analysis is not a promise. If a hot spot depends on it, measure it, and measure again after changing the JDK.'],
      c: ['tip', 'Escape analysis is an optimization without a guarantee: never rely on it, be glad of it.'], on: ['thread', 'none', 'eden'], o: { mem: { c: ['local 0', 'boxed sum 0', 'static field 24', 'acc.plus(…) 24'], hl: [2, 3] } }, note: 'getCurrentThreadAllocatedBytes() before and after', m: ['1 000 000 ×', '-', '0 or 24 bytes'], v: 'merging branches: 22' },
    { tag: 'PROBLEM', n: 'What prevents it', h: 'Escape through the back door',
      p: ['Analysis only sees what has been **inlined**. If the object is passed to a method that is too large for inlining or has many implementations, it counts as escaped. Further reasons: storing in a field, a collection or array; capture by a lambda that itself escapes; return from a method that was not inlined; arrays with variable length or access with an unknown index.',
        'Logging is a classic: `log.debug("p={}", p)` passes the object on, even if debug is switched off, as long as the JIT cannot inline the call. In practice you do not fight for this. Small methods, few implementations at one call site, and local variables are good style anyway, and they are exactly what helps the compiler.'],
      c: ['tip', 'Small methods get inlined, and only inlined code is examined. Good style is fast here.'], bad: ['none'], on: ['tlab', 'eden'], note: 'list.add(p);   cache = p;   other(p); // not inlined   return p;', m: ['p', 'escapes', '24 bytes'],
      table: [['Code', 'Escapes?'], ['Point p = new Point(…); use p.x()', 'no'], ['for (var x : list) → iterator', 'no, if inlined'], ['return new Point(…) from a small method', 'no, if inlined'], ['this.last = p; list.add(p)', 'yes'], ['executor.submit(() -> p.x())', 'yes'], ['big.method(p), not inlined', 'yes']] },
    { tag: 'CONCEPT', n: 'What it really costs', h: 'Allocation rate and survival',
      p: ['An object that dies young costs almost nothing: moving the pointer, zeroing the memory, and a share of the next young collection. A service may allocate 500 MB to several GB per second without problems. What costs is **surviving**: each survivor is copied, perhaps several times, then promoted, and must be marked in the old generation.',
        'So two figures are interesting: the allocation rate (it determines how **often** a collection happens) and the promotion rate (it determines how **long** it takes, and when the old generation is full). Doubling the size of Eden halves the number of collections and hardly changes their length, as they contain just as many survivors.'],
      c: ['key', 'Dead objects cost nothing, living ones do. Short life is cheaper than a pool.'], on: ['eden', 'tlab'], o: { mem: { c: ['1 GB/s allocated', 'Eden 500 MB → 2 GCs per second', 'survivors 5 MB → 3 ms'], hl: [2] } }, note: 'GC frequency = allocation rate / size of Eden', m: ['1 GB/s', 'Eden', '0.6 % of the time'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'CASE', n: 'Finding', h: 'Who allocates 3 GB per second?',
      p: ['A service shows 12 young collections per second, and p99 is restless. JDK Flight Recorder provides the event `jdk.ObjectAllocationSample`: a sample of allocations with class and stack, with hardly any overhead, so usable in production. The flame graph “Allocations” in JDK Mission Control shows the result: 60 % `byte[]` below a method `toAuditString`.',
        'The method builds a text for the audit log with JSON for each request, even if auditing is off, since the argument is computed before the call. With `if (audit.enabled())` or a lambda (`audit.log(() -> toJson(o))`) the rate falls to 1.2 GB per second, with one line of change. This is the normal case: not the many small objects of your domain, but a few places with texts, buffers and logging.'],
      c: ['tip', 'Look at the allocation profile before optimizing. One or two lines are usually responsible for half of it.'], on: ['thread', 'eden'], bad: ['tlab'], o: { mem: { c: ['byte[] 60 % ← toAuditString', 'String 12 %', 'HashMap$Node 6 %'], hl: [0] } }, note: 'jcmd <pid> JFR.start duration=60s filename=a.jfr\njfr summary a.jfr', m: ['byte[]', 'young', '3 → 1.2 GB/s'] },
    { tag: 'CONCEPT', n: 'When a pool is right', h: 'Pools are for expensive things',
      p: ['Pools are justified where **creating** is expensive or the number is limited: database connections, platform threads, TLS sessions, large direct buffers. There creation takes microseconds to milliseconds. For ordinary objects it takes nanoseconds, and the pool is at a disadvantage in every respect: synchronization, forgotten returns, old contents, and long-lived objects in the old generation that point to young ones.',
        'In between there are large arrays: one `byte[1 << 20]` per request costs zeroing and, with G1, humongous regions. Here reusing within a thread or request is worthwhile, or processing as a stream with a small buffer. And with virtual threads `ThreadLocal` is no longer a suitable place for a pool: there are too many of them.'],
      c: ['key', 'Pool connections, not objects. Exception: large buffers.'], on: ['thread'], dim: ['none'], note: 'HikariCP ✓   ·   Netty PooledByteBufAllocator ✓   ·   PointPool ✗', m: ['connection', 'long-lived', '10 ms to create'], hub: [['sys', 'lld-thread-pool']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about allocation',
      p: ['“Is `new` expensive?” No: in the TLAB a pointer is moved, without a lock. “Are objects ever on the stack in Java?” Not in HotSpot; scalar replacement splits them into local variables. “What is a TLAB?” A piece of Eden in which one thread alone creates objects. “What happens if Eden is full?” Young collection.',
        '“Does string concatenation in a loop create garbage?” Yes, one new string per iteration, quadratic in total; `StringBuilder` helps. “Boxing in streams?” `mapToInt` avoids it; whether the JIT removes it otherwise depends on inlining. “How do you reduce GC load?” Find the place with a profiler first, then avoid the object or let it die earlier.'],
      c: ['key', 'TLAB for the quick creation, escape analysis for none at all, a profiler for the rest.'], on: ['thread', 'tlab', 'eden', 'none'], o: { mem: { c: ['fast path: TLAB', 'slow path: new TLAB, GC', 'no path: scalar replacement'], hl: [0, 2] } }, note: 'jdk.ObjectAllocationSample', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Allocation in one table',
      p: ['Write small, short-lived, immutable objects without a bad conscience. Look for allocation only where the profile shows it.',
        'An object lives as long as somebody holds it. Java knows several kinds of holding, and some of them do not prevent collection. They are the subject of the next lesson.'],
      c: ['key', 'Creating is cheap, surviving is expensive.'], on: ['thread', 'tlab', 'eden', 'none'], note: 'TLAB → Eden → survivor → old', m: ['-', '-', '-'],
      table: [['Case', 'What happens', 'Cost'], ['Fits in the TLAB', 'move a pointer', '≈ 10 instructions'], ['TLAB full', 'fetch a new one', 'one atomic operation'], ['Eden full', 'young collection', 'a pause of milliseconds'], ['≥ half a G1 region', 'directly in the old generation', 'whole regions'], ['Does not escape, hot', 'scalar replacement', 'nothing']] },
  ],
  code: { title: 'JAVA', name: 'Escape.java', noviz: true, local: 'depends on HotSpot’s C2 compiler', src: `import java.lang.management.ManagementFactory;
import java.util.function.IntToLongFunction;

public class Main {
    record Point(int x, int y) {
        Point plus(Point o) { return new Point(x + o.x, y + o.y); }
    }
    static Point last;                                  // everybody can see this

    static long local(int n) {
        long sum = 0;
        for (int i = 0; i < n; i++) { Point p = new Point(i, 1); sum += p.x() + p.y(); }
        return sum;
    }
    static long stored(int n) {
        long sum = 0;
        for (int i = 0; i < n; i++) { Point p = new Point(i, 1); last = p; sum += p.x() + p.y(); }
        return sum;
    }
    static long boxed(int n) {
        Long sum = 0L;
        for (int i = 0; i < n; i++) sum += i;            // looks like a million Longs
        return sum;
    }
    static long fold(int n) {
        Point acc = new Point(0, 0);
        for (int i = 0; i < n; i++) acc = acc.plus(new Point(i, 1));
        return acc.x();
    }

    static final com.sun.management.ThreadMXBean COUNTER =
        (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();

    static void measure(String name, IntToLongFunction f) {
        for (int i = 0; i < 300; i++) f.applyAsLong(20_000);      // warm up: let C2 compile it
        long before = COUNTER.getCurrentThreadAllocatedBytes();
        f.applyAsLong(1_000_000);
        long bytes = COUNTER.getCurrentThreadAllocatedBytes() - before;
        System.out.printf("%-8s %d bytes per iteration%n", name, Math.round(bytes / 1e6));
    }

    public static void main(String[] args) {
        measure("local", Main::local);
        measure("stored", Main::stored);
        measure("boxed", Main::boxed);
        measure("fold", Main::fold);
    }
}`, out: `local    0 bytes per iteration
stored   24 bytes per iteration
boxed    0 bytes per iteration
fold     24 bytes per iteration` },
  codes: [
    { title: 'JAVA', name: 'MiniTlab.java', src: `import java.util.*;

/** A model of Eden with TLABs: addresses only, no real memory. */
class Eden {
    final int size, tlabSize;
    int top = 0, refills = 0, wasted = 0, direct = 0;
    final Map<String, int[]> tlabs = new TreeMap<>();     // thread → {top, end}

    Eden(int size, int tlabSize) { this.size = size; this.tlabSize = tlabSize; }

    /** @return the address, or -1 if a young collection is needed */
    int allocate(String thread, int bytes) {
        int n = (bytes + 7) / 8 * 8;
        int[] t = tlabs.computeIfAbsent(thread, k -> new int[2]);
        if (t[0] + n <= t[1]) { int at = t[0]; t[0] += n; return at; }      // fast path
        if (n > tlabSize / 4) { direct++; return bump(n); }                 // large: not into a TLAB
        int start = bump(tlabSize);                                         // slow path: a new TLAB
        if (start < 0) return -1;
        refills++;
        wasted += t[1] - t[0];
        t[0] = start + n;
        t[1] = start + tlabSize;
        return start;
    }

    private int bump(int n) {
        if (top + n > size) return -1;
        int at = top;
        top += n;
        return at;
    }
}

public class Main {
    public static void main(String[] args) {
        Eden eden = new Eden(4096, 1024);
        System.out.println("T1 24 bytes → " + eden.allocate("T1", 24));
        System.out.println("T2 24 bytes → " + eden.allocate("T2", 24));
        System.out.println("T1 20 bytes → " + eden.allocate("T1", 20));
        System.out.println("T1 600 bytes → " + eden.allocate("T1", 600) + " (its TLAB has room)");
        System.out.println("T1 600 bytes → " + eden.allocate("T1", 600) + " (directly in Eden)");

        int objects = 0;
        while (eden.allocate("T2", 48) >= 0) objects++;
        System.out.println(objects + " more objects of 48 bytes, then: young collection");
        System.out.println("TLABs " + eden.refills + ", direct " + eden.direct + ", wasted " + eden.wasted + " bytes");
    }
}`, out: `T1 24 bytes → 0
T2 24 bytes → 1024
T1 20 bytes → 24
T1 600 bytes → 48 (its TLAB has room)
T1 600 bytes → 2048 (directly in Eden)
41 more objects of 48 bytes, then: young collection
TLABs 3, direct 1, wasted 40 bytes` },
  ],
  quiz: [
    ['Why can threads create objects without waiting for each other?', ['Each has its own heap', 'Each has its own TLAB in Eden', 'new is an atomic instruction', 'The GC creates the objects'], 1, 'Only fetching a new TLAB needs synchronization.'],
    ['What does scalar replacement do?', ['It puts the object on the stack', 'It compresses the object', 'It moves the object to the old generation', 'It omits the object and keeps its fields as local variables'], 3, 'Provided that the object does not escape.'],
    ['A service allocates a lot. What do you do first?', ['Find the places with JFR', 'Introduce object pools', 'Double the heap', 'Switch off escape analysis'], 0, 'Usually few lines are responsible for most of it.'],
  ],
  cheat: ['new = move a pointer in the thread’s TLAB.', 'TLAB full → new TLAB; Eden full → young GC; huge → old generation.', 'No escape + inlined + C2 → no object at all.', 'Escapes: field, collection, other thread, not inlined call.', 'Allocation rate → how often GC; survivors → how long.', 'Pools only for connections, threads, large buffers.', 'JFR: jdk.ObjectAllocationSample.'],
}),
'reference-types': lesson({
  min: 20,
  learn: ['Explain reachability and what a GC root is', 'Tell strong, soft, weak and phantom references apart', 'Use WeakHashMap, and avoid its trap', 'Say why soft references make poor caches', 'Release native resources with Cleaner and AutoCloseable', 'Find the typical leaks through a forgotten reference'],
  met: ['Object', 'Held by', 'After GC'],
  boxes: [['root', 'GC root', 'key', 'stack, static'], ['ref', 'Reference', 'bell', 'soft, weak, phantom'], ['obj', 'Object', 'db', 'the referent'], ['queue', 'Queue', 'queue', 'notification']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REACHABLE', c: ['strongly'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A map that never forgets anything',
      p: ['A UI framework stores additional data for each window: `static Map<Window, State> states = new HashMap<>()`. Windows are opened and closed, but the memory grows. Nobody uses the closed windows any more, and yet they are **reachable**: static field → map → entry → window. The garbage collector does not know what you still need. It only knows what you can still reach.',
        'So one would like a reference saying: “I know this object, but do not keep it alive for my sake.” Java has three kinds of it, in the package `java.lang.ref`. They are tools for special cases, and each has a trap. Anyone who uses `WeakReference` without knowing them gets caches that are empty at the wrong time, or leaks as before.'],
      c: ['key', 'Garbage is not what you no longer need, but what can no longer be reached.'], bad: ['obj'], on: ['root'], f: [['root', 'obj', 'bad', 'static map']], o: { mem: { c: ['static states', '→ HashMap', '→ Entry', '→ closed window'], hl: [3] } }, note: 'static Map<Window, State> states = new HashMap<>();', m: ['Window', 'static map', 'stays'] },
    { tag: 'THEORY', n: 'Reachability', h: 'From the roots along the references',
      p: ['The collector begins at the **GC roots**: local variables and operands in the frames of all threads, static fields of loaded classes, running threads themselves, references from native code (JNI). Everything that can be reached from there via fields and array elements is alive. The rest is garbage, even if the objects refer to each other: cycles are no problem, unlike with reference counting.',
        '“Reachable” is not tied to the block in the source. After the last use of a local variable the JIT may regard it as dead, even before the end of the method. This is good for memory, and only matters when an object has a cleaner; then `Reference.reachabilityFence(this)` keeps it alive up to this line.'],
      c: ['key', 'Roots: stacks, static fields, threads, JNI. Cycles without a root are garbage.'], on: ['root', 'obj'], f: [['root', 'obj', 'good', 'strong']], o: { mem: { c: ['main: order →', 'Config.CACHE →', 'Thread-7 →', 'A ⇄ B (no root)'], hl: [3] } }, note: 'a.next = b;  b.next = a;  a = b = null;   // both garbage', m: ['A ⇄ B', 'nobody', 'gone'] },
    { tag: 'CONCEPT', n: 'Four strengths', h: 'Strong, soft, weak, phantom',
      p: ['**Strong** is each ordinary variable and each field. **Soft** (`SoftReference`): the collector may remove the object when memory becomes scarce; before an `OutOfMemoryError` all softly held objects are removed. **Weak** (`WeakReference`): the object disappears with the next collection that looks at it. **Phantom** (`PhantomReference`): `get()` always returns `null`; you only learn that the object is gone.',
        'What counts is the **strongest** path. If an object is held by a weak reference and in addition by a local variable, nothing happens. The reference object itself is an ordinary object with a field that the collector treats specially: if it removes the referent, it sets this field to `null`.'],
      c: ['key', 'Soft: until memory is scarce. Weak: until the next GC. Phantom: only a notification.'], on: ['ref'], f: [['ref', 'obj', 'idle', 'soft, weak']], note: 'var w = new WeakReference<>(obj);   Object o = w.get();   // maybe null', m: ['obj', 'only a reference', 'depends'],
      table: [['Kind', 'get()', 'Removed', 'Used for'], ['strong', '-', 'never while reachable', 'everything'], ['SoftReference', 'object or null', 'when memory is scarce', 'rarely: caches'], ['WeakReference', 'object or null', 'at the next collection', 'additional data, listeners'], ['PhantomReference', 'always null', 'after removal: notification', 'release of native resources']] },
    { tag: 'CODE', n: 'Weak', h: 'Get, check, use',
      p: ['There is only one right way to read: first copy into a local variable, then check. `T t = ref.get(); if (t != null) t.use();`. The local variable is a strong reference, so from then on nothing can happen. `if (ref.get() != null) ref.get().use()` is wrong, since a collection may take place between the two calls.',
        'If you pass a `ReferenceQueue` to the constructor, the collector puts the reference object into it after clearing. Then a thread can tidy up: remove the entry from a map, count, or close something. `refersTo(null)` (since Java 16) asks whether the object is gone, without creating a strong reference for a moment, as `get()` does.'],
      c: ['warn', 'Never call get() twice. Copy, check for null, then use the copy.'], on: ['ref', 'obj', 'queue'], f: [['obj', 'ref', 'idle', 'cleared'], ['ref', 'queue', 'good', '']], o: { mem: { c: ['before GC: w.get() = object', 'after GC: w.get() = null', 'queue: w'], hl: [1, 2] } }, note: 'T t = ref.get();  if (t != null) t.use();  else reload();', m: ['obj', 'w (weak)', 'null'], v: 'refersTo: 16' },
    { tag: 'CONCEPT', n: 'WeakHashMap', h: 'Weak keys, strong values',
      p: ['`WeakHashMap` holds its **keys** weakly. If nobody else refers to the key any more, the entry disappears by itself with the next access after a collection. This solves the example with the windows: `new WeakHashMap<Window, State>()`. It compares with `equals`, so suitable are keys for which the object itself counts. With strings or `Integer`s as keys the behaviour is arbitrary: literals never disappear, others at once.',
        'The trap: the **values** are held strongly. If the value refers to the key, for instance `State` with a field `window`, the key remains reachable via the map, and nothing is ever freed. Then the value must hold the key weakly too. Better still is putting the data directly into the object where that is possible. The map is not thread-safe.'],
      c: ['warn', 'If the value refers to the key, WeakHashMap leaks just like HashMap.'], on: ['ref', 'obj'], bad: ['root'], f: [['ref', 'obj', 'idle', 'key weak']], o: { mem: { c: ['key: weak ✓', 'value: strong', 'value → key: leak ✗'], hl: [2] } }, note: 'Map<Window, State> m = Collections.synchronizedMap(new WeakHashMap<>());', m: ['Window', 'key, weakly', 'entry gone'] },
    { tag: 'PROBLEM', n: 'Soft caches', h: 'Why SoftReference makes a poor cache',
      p: ['It sounds ideal: the cache uses what is free, and shrinks when it gets tight. In reality the heap runs full first, because the collector only removes soft references then. HotSpot’s rule: an object stays for as many seconds since its last use as there are megabytes of free heap. So with much free memory everything remains for hours, the old generation grows, and collections become more expensive.',
        'When it becomes tight, very much disappears at the same time, the hit rate falls to zero, all requests go to the database, and the load creates even more garbage. You can neither control size nor lifetime nor order. Take a cache with a **maximum size**, such as Caffeine, and calculate what an entry costs.'],
      c: ['warn', 'Not a SoftReference but a bounded cache: size and expiry are your decision, not the GC’s.'], bad: ['ref'], on: ['obj'], o: { mem: { c: ['heap 95 % full', 'all soft entries cleared', 'hit rate 0 %'], hl: [2] } }, note: 'Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(…)', m: ['cache entry', 'softly', 'all or nothing'], hub: [['sys', 'lld-lru-cache'], ['sys', 'cache-stampede']] },
    { tag: 'CONCEPT', n: 'Cleaner', h: 'A safety net for native resources',
      p: ['An object holds something outside the heap: a file handle, native memory. The rule is `AutoCloseable` with try-with-resources. As a safety net for a forgotten `close()` there is `Cleaner` (Java 9): you register an object with an action; the action runs when the object has become phantom reachable, or earlier on an explicit call `cleanable.clean()`, in all cases only **once**.',
        'The most important rule: the action must **not** refer to the object. A lambda that uses a field captures `this`, and then the object is never unreachable. So put the state into a static nested class or a record of its own. `finalize()`, the predecessor, is deprecated for removal since Java 18: unpredictable, slow, and it could bring objects back to life.'],
      c: ['warn', 'The cleaning action must not capture the object itself, or it will never run.'], on: ['obj', 'queue'], f: [['obj', 'queue', 'good', 'unreachable → action']], o: { mem: { c: ['close() → clean() → once', 'forgotten: the GC triggers it', 'when? unknown'], hl: [0] } }, note: 'cleanable = CLEANER.register(this, new State(handle));', m: ['Res', 'phantom', 'State.run()'], v: 'Cleaner: 9 · finalize deprecated for removal: 18' },
    { tag: 'PROBLEM', n: 'Typical leaks', h: 'Five references which are forgotten',
      p: ['One: a static collection into which is added and never removed. Two: a **listener** registered at a long-lived object; the publisher holds the subscriber. Three: `ThreadLocal` in a pool, whose threads never end. Four: an inner, non-static class or a lambda: it holds the outer object, with everything attached. Five: an unbounded cache or an unbounded queue.',
        'A sixth is subtle: changing a key in a `HashMap` after inserting. The entry can no longer be found, so no longer removed. In all cases the cure is not a `WeakReference`, but a clear lifetime: whoever registers must also deregister, `remove()` in `finally`, `static` nested classes, and bounds. Weak references only when nobody knows the end.'],
      c: ['key', 'Most leaks are a missing remove(). A weak reference is the second-best solution.'], bad: ['root'], on: ['obj'], f: [['root', 'obj', 'bad', 'forgotten']], o: { mem: { c: ['static List', 'listener', 'ThreadLocal in a pool', 'inner class → outer', 'cache without a bound'], hl: [0, 1, 2, 3, 4] } }, note: 'button.addListener(this);   …   button.removeListener(this);', m: ['listener', 'publisher', 'stays'] },
    { tag: 'CONCEPT', n: 'In the JDK', h: 'Where the JDK uses them itself',
      p: ['`ThreadLocalMap` holds the `ThreadLocal` weakly as its key, but the value strongly: hence the famous leak when `remove()` is missing and the thread lives on. `ClassValue`, the caches of reflection, and `Proxy` hold classes weakly or softly, so that a class loader can be unloaded. Direct `ByteBuffer`s free their memory with a cleaner.',
        '`ResourceBundle` caches with soft references. The string pool holds its strings weakly, so interned strings can be collected. And `HttpClient` since Java 21 is closeable, but in older code it relies on a cleaner, which stops its threads when nobody refers to it any more.'],
      c: ['tip', 'ThreadLocal: key weak, value strong. So call remove() in finally.'], on: ['ref', 'obj'], o: { mem: { c: ['Thread → ThreadLocalMap', 'key: weak → ThreadLocal', 'value: strong → your object'], hl: [2] } }, note: 'try { CTX.set(ctx); … } finally { CTX.remove(); }', m: ['value', 'Thread', 'stays'] },
    { tag: 'CASE', n: 'Heap dump', h: 'The path to the root tells everything',
      p: ['Back to a growing service. A heap dump (`jcmd <pid> GC.heap_dump app.hprof`) is opened in Eclipse MAT. The “dominator tree” shows: one `ArrayList` holds 1.4 GB. The decisive step is “Path to GC Roots, exclude weak and soft references”: `static EventBus.INSTANCE → listeners → ReportView$1 → this$0 → ReportView → data`.',
        'Read aloud: the static event bus holds an anonymous class, it holds its outer object through `this$0`, and that holds the data of a report closed long ago. The cure is one line in `close()`: `bus.unsubscribe(this)`. Excluding weak references in the search is important, since these never hold anything, but would fill the list.'],
      c: ['tip', 'Heap dump → largest dominator → path to the GC root without weak references. The leak is on this path.'], on: ['root', 'obj'], f: [['root', 'obj', 'bad', 'path']], o: { mem: { c: ['static EventBus.INSTANCE', 'listeners[412]', 'ReportView$1.this$0', 'ReportView.data 3 MB'], hl: [1] } }, note: 'jcmd <pid> GC.heap_dump /dumps/app.hprof', m: ['ReportView', 'EventBus', '1.4 GB'] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Proving that something is released',
      p: ['Can you test that a class does not hold its objects? Yes: create the object, keep only a `WeakReference` to it, set the strong variable to `null`, call `System.gc()` and wait until `ref.refersTo(null)`, with a time limit. With HotSpot and its standard settings `System.gc()` runs a full collection; the specification promises nothing, and `-XX:+DisableExplicitGC` switches it off.',
        'Such tests are worthwhile for plugins, caches with listeners, and class loaders. In application code `System.gc()` has no place: it stops everything for a full collection, at a time when you do not know better than the collector whether it is worthwhile. Libraries which do so are the reason for the option just mentioned.'],
      c: ['tip', 'In the test: WeakReference + System.gc() + wait with a limit. Never in production.'], on: ['ref', 'queue'], o: { mem: { c: ['ref = new WeakReference<>(view)', 'view.close(); view = null', 'gc → refersTo(null)?'], hl: [2] } }, note: 'for (int i = 0; i < 50 && !ref.refersTo(null); i++) { System.gc(); Thread.sleep(20); }', m: ['view', 'only ref', 'null ✓'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about references',
      p: ['“Can Java have memory leaks?” Yes: objects that remain reachable without being needed. “Does the GC handle cycles?” Yes, it goes from the roots. “Weak and soft, the difference?” At the next collection, compared with when memory is scarce. “What is a phantom reference for?” For actions after the end of an object, via a queue; `Cleaner` is the convenient form.',
        '“Does setting a variable to `null` help?” With local variables almost never, as the JIT sees when they are no longer used. With fields and array elements of long-living objects yes, as `ArrayList.remove` does with `elementData[size] = null`. “`finalize`?” Deprecated for removal; `AutoCloseable` plus `Cleaner`.'],
      c: ['key', 'A leak in Java = an unwanted strong path from a root. Name the root, then you have the solution.'], on: ['root', 'ref', 'obj', 'queue'], o: { mem: { c: ['weak: next GC', 'soft: memory scarce', 'phantom: notification'], hl: [0, 1, 2] } }, note: 'elementData[--size] = null;   // let the GC work', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'References in one table',
      p: ['Think about lifetime first: who registers, who deregisters? Only where nobody knows the end do you need the special references.',
        'So far the collector has been a black box that “removes unreachable objects”. How it finds them, and why it must stop the application for it, is the subject of the next lesson.'],
      c: ['key', 'The strongest path from a root decides about the life of an object.'], on: ['root', 'ref', 'obj', 'queue'], note: 'root → … → object', m: ['-', '-', '-'],
      table: [['Situation', 'Means'], ['Data for a foreign object', 'WeakHashMap (value without a reference to the key)'], ['Cache', 'Caffeine with a maximum size'], ['File, native memory', 'AutoCloseable + Cleaner as a net'], ['Listener', 'deregister in close()'], ['ThreadLocal', 'remove() in finally, or ScopedValue'], ['Finding a leak', 'heap dump, path to the GC root']] },
  ],
  code: { title: 'JAVA', name: 'References.java', noviz: true, local: 'relies on System.gc() of HotSpot', src: `import java.lang.ref.*;
import java.util.*;

public class Main {
    static class Window { final String name; Window(String n) { name = n; } }
    record Plain(String title) { }
    record WithBackReference(Window window) { }            // the value refers to the key

    public static void main(String[] args) throws Exception {
        var queue = new ReferenceQueue<Window>();
        Window w = new Window("main");
        var weak = new WeakReference<>(w, queue);
        var soft = new SoftReference<>(new Window("soft"));
        var phantom = new PhantomReference<>(w, queue);

        System.gc();
        System.out.println("still held strongly: " + weak.get().name + ", phantom.get() = " + phantom.get());
        Reference.reachabilityFence(w);

        w = null;                                          // the last strong reference
        System.gc();
        System.out.println("weak: " + weak.get() + ", soft: " + soft.get().name);
        Set<Reference<?>> arrived = new HashSet<>(List.of(queue.remove(2000), queue.remove(2000)));
        System.out.println("queue got both: " + arrived.equals(Set.of(weak, phantom)));

        Map<Window, Object> good = new WeakHashMap<>(), leaking = new WeakHashMap<>();
        for (int i = 0; i < 100; i++) {
            Window a = new Window("a" + i), b = new Window("b" + i);
            good.put(a, new Plain(a.name));
            leaking.put(b, new WithBackReference(b));
        }
        System.gc();
        Thread.sleep(100);
        System.out.println("WeakHashMap: " + good.size() + " entries, with back reference: " + leaking.size());
    }
}`, out: `still held strongly: main, phantom.get() = null
weak: null, soft: soft
queue got both: true
WeakHashMap: 0 entries, with back reference: 100` },
  codes: [
    { title: 'JAVA', name: 'NativeHandle.java', noviz: true, local: 'relies on System.gc() of HotSpot', src: `import java.lang.ref.Cleaner;

class Handle implements AutoCloseable {
    private static final Cleaner CLEANER = Cleaner.create();

    /** Everything needed for the release; it must not refer to the Handle. */
    private record State(int id) implements Runnable {
        public void run() { System.out.println("  released " + id); }
    }

    private final Cleaner.Cleanable cleanable;
    private final int id;

    Handle(int id) {
        this.id = id;
        this.cleanable = CLEANER.register(this, new State(id));
    }
    void use() { System.out.println("  using " + id); }
    @Override public void close() { cleanable.clean(); }       // runs the action at most once
}

public class Main {
    static void forgotten() { new Handle(2).use(); }           // no close()

    public static void main(String[] args) throws Exception {
        System.out.println("try-with-resources:");
        try (var h = new Handle(1)) { h.use(); h.close(); }    // twice, released once
        System.out.println("forgotten:");
        forgotten();
        System.gc();
        Thread.sleep(200);                                     // the cleaner has its own thread
        System.out.println("end");
    }
}`, out: `try-with-resources:
  using 1
  released 1
forgotten:
  using 2
  released 2
end` },
  ],
  quiz: [
    ['When does the object of a `WeakReference` disappear, if nothing else holds it?', ['When memory is scarce', 'At the end of the method', 'Never', 'With the next collection that examines it'], 3, 'Scarce memory is the rule for soft references.'],
    ['When does a `WeakHashMap` leak?', ['When the value refers to the key', 'When it has too many entries', 'When the key is a record', 'Never'], 0, 'The value is held strongly and then holds the key.'],
    ['What must the action of a `Cleaner` not do?', ['Use a record', 'Print something', 'Refer to the cleaned object', 'Run only once'], 2, 'Otherwise the object remains reachable for ever.'],
  ],
  cheat: ['Alive = reachable from a root: stack, static, thread, JNI.', 'Weak: next GC · soft: memory scarce · phantom: notification only.', 'T t = ref.get(); if (t != null) …', 'WeakHashMap: keys weak, values strong.', 'Bounded cache instead of SoftReference.', 'AutoCloseable first, Cleaner as a safety net; its state without `this`.', 'Leak: heap dump → path to the GC root.'],
}),
'gc-fundamentals': lesson({
  min: 22,
  learn: ['Describe mark, sweep, compact and copy', 'Justify why the heap is divided into generations', 'Follow an object from Eden to the old generation', 'Explain card tables and write barriers', 'Say what stop-the-world and a safepoint are', 'Tell throughput, pause and memory need apart'],
  met: ['Object', 'Area', 'Age'],
  boxes: [['eden', 'Eden', 'spark', 'new objects'], ['surv', 'Survivor', 'users', 'two halves'], ['old', 'Old', 'db', 'long-lived'], ['app', 'App threads', 'play', 'run or stand still']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['Eden 0 %'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Every few minutes everything stands still for 800 ms',
      p: ['The response times of a service are 20 ms, except that every few minutes all running requests take 800 ms, at the same moment, on all threads. The processor was not overloaded, the database neither. In the GC log there is a line for exactly this moment: `Pause Full (Allocation Failure) 3891M->2410M(4096M) 812.440ms`.',
        'In order to understand such a line, you need four ideas: how a collector finds living objects, what it does with the gaps, why it treats young and old objects differently, and why the application has to stand still for some of this. All collectors of the JVM are made of these building blocks. The next lesson compares them.'],
      c: ['key', 'A collector finds the living objects. The garbage is simply what is left.'], bad: ['app', 'old'], on: ['eden'], o: { mem: { c: ['Pause Full', '3891M → 2410M', '812 ms'], hl: [2] } }, note: 'GC(418) Pause Full (Allocation Failure) 3891M->2410M(4096M) 812.440ms', m: ['all', 'whole heap', '-'] },
    { tag: 'THEORY', n: 'Marking', h: 'Start at the roots, colour everything reachable',
      p: ['**Mark**: from the roots the collector follows all references and marks each object reached. A useful picture has three colours: white (not yet seen), grey (seen, but its references not yet followed), black (done). In the beginning everything is white, the roots make the first objects grey. When there are no more grey ones, white is garbage.',
        'The effort depends on the number of **living** objects and references, not on the size of the heap or the amount of garbage. A heap of 10 GB with 50 MB of living data is marked quickly; one with 9 GB of small linked objects is not. Several threads do this in parallel.'],
      c: ['key', 'Marking costs time in proportion to what lives, not to what is thrown away.'], on: ['eden', 'surv', 'old'], o: { mem: { c: ['black: done', 'grey: references open', 'white at the end: garbage'], hl: [2] } }, note: 'while (!grey.isEmpty()) { o = grey.pop(); for (r : o.refs) if (white(r)) grey.push(r); }', m: ['all living', 'all', '-'] },
    { tag: 'CONCEPT', n: 'Sweep, compact, copy', h: 'Three ways to get free space',
      p: ['**Sweep**: put the gaps into a free list. Quick, but the heap becomes full of holes: 100 MB free, yet no room for an array of 10 MB. Allocation must search. **Compact**: push all living objects together to one end and correct every reference to them. No holes, but expensive, since everything is moved. **Copy**: copy the living into an empty area and then declare the old area as free.',
        'Copying is compacting and collecting in one, and its cost depends only on the survivors; but the target area must be available. So it is ideal where almost everything dies. Where almost everything survives, marking with occasional compaction pays. That is exactly the division into young and old.'],
      c: ['key', 'Copying is ideal when little survives. Compacting is necessary when much lives long.'], on: ['eden', 'surv', 'old'], note: 'sweep: A _ C _ _ F   ·   compact: A C F _ _ _', m: ['A, C, F', '-', '-'],
      table: [['Method', 'Cost depends on', 'Holes', 'Additional room'], ['Mark + sweep', 'heap size', 'yes', 'no'], ['Mark + compact', 'living data, moved', 'no', 'no'], ['Copy', 'survivors only', 'no', 'yes, target area']] },
    { tag: 'THEORY', n: 'Generations', h: 'Most objects die young',
      p: ['Measurements of nearly all programs give the same picture: 90 % and more of the objects are garbage within milliseconds: temporary texts, iterators, response objects. What has survived several collections usually stays for long: caches, configuration, connection pools. This is the **weak generational hypothesis**.',
        'So the heap is divided. In the **young generation**, about a third by default in the simple collectors, new objects are created; it is collected often and quickly by copying. The **old generation** is collected rarely. So one gets most of the garbage with a small part of the work. G1, Serial, Parallel and ZGC do so, and Shenandoah optionally.'],
      c: ['key', 'Collect often where much dies: in the young generation.'], on: ['eden', 'surv'], dim: ['old'], o: { mem: { c: ['young: 95 % dies', 'old: 5 % dies per cycle'], hl: [0] } }, note: '-XX:NewRatio=2   // old : young = 2 : 1 (Serial, Parallel)', m: ['new', 'young', '0'] },
    { tag: 'CONCEPT', n: 'Young collection', h: 'Eden and two survivor areas',
      p: ['The young generation consists of **Eden** and two **survivor** areas, one of which is always empty. If Eden is full, a young collection copies everything living from Eden and the used survivor area into the empty one, and increases the age of each object by one. Then Eden and the old survivor area are free, and the two exchange roles.',
        'An object that has reached the age limit (`MaxTenuringThreshold`, at most 15) is **promoted** to the old generation. Earlier, if the survivor area becomes too full. Two areas are needed because the target of the copying must be empty. In G1 all these areas are not contiguous, but sets of regions; the principle is the same.'],
      c: ['key', 'Eden → survivor → survivor → … → old. With each step the age increases by one.'], on: ['eden', 'surv', 'old'], f: [['eden', 'surv', 'good', 'copy'], ['surv', 'old', 'good', 'age 15']], o: { mem: { c: ['Eden: free', 'S0: A(3) B(1)', 'S1: empty', 'Old: C'], hl: [1] } }, note: 'Pause Young (Normal) (G1 Evacuation Pause) 254M->62M(256M) 1.9ms', m: ['A', 'S0 → S1', '3 → 4'] },
    { tag: 'CONCEPT', n: 'Card table', h: 'Old objects that point to young ones',
      p: ['A young collection must not look through the old generation, otherwise the advantage is gone. But an old object may hold a young one: `cache.put(k, new Value())`. So the JVM keeps a list: the heap is divided into **cards** of 512 bytes, and whenever a reference is stored in an old object, its card is marked as dirty. In the young collection the dirty cards are additional roots.',
        'This marking is a **write barrier**: a few additional machine instructions which the JIT adds to each assignment of a reference in a field. It costs a few percent of throughput, with each collector a little differently. G1 additionally keeps remembered sets per region. Assigning `int` values needs no barrier.'],
      c: ['tip', 'An old, large, constantly changing map makes young collections longer: many dirty cards.'], on: ['old', 'eden'], f: [['old', 'eden', 'warn', 'dirty card']], o: { mem: { c: ['old object.field = young', '→ card 4711 dirty', 'young GC: look there too'], hl: [1] } }, note: 'cache.value = new Value();   // + write barrier', m: ['Value', 'Eden', '0'] },
    { tag: 'THEORY', n: 'Stop-the-world', h: 'Why the application must stand still',
      p: ['If objects are copied while the application runs, a thread could read the old copy and write to it, while another already uses the new one. If it changes references while marking takes place, a living object could be overlooked. The simple solution: stop all application threads, do the work, let them continue. This is a **stop-the-world** pause.',
        'Modern collectors do most of it **concurrently**, at the same time as the application. For this they need additional barriers: G1 records overwritten references (snapshot at the beginning), ZGC checks each loaded reference and corrects it if the object has been moved. Short pauses remain, but for ZGC below a millisecond, independent of the heap size. The price: more processor time and more free memory while working.'],
      c: ['key', 'Concurrent does not mean free: shorter pauses cost throughput and memory.'], bad: ['app'], on: ['eden', 'old'], o: { mem: { c: ['application ■■■■□□■■■■', 'GC           ■■', '□ = pause'], hl: [2] } }, note: 'stop-the-world   ·   parallel (several GC threads)   ·   concurrent (next to the application)', m: ['all', 'moving', '-'] },
    { tag: 'CONCEPT', n: 'Safepoint', h: 'The places where a thread can be stopped',
      p: ['A thread cannot be stopped anywhere; the collector must know in which registers and stack slots there are references. The JIT knows this at certain places, the **safepoints**: at the return of methods, at the end of loops, when calling. There the code checks, very cheaply, whether it is supposed to stop. Threads which wait or run native code count as stopped already.',
        'Before each pause the JVM must therefore wait until the last thread has reached a safepoint: **time to safepoint**. Normally microseconds. If one thread copies an enormous array or the machine is swapping, all others wait for it, and you see long stops though the GC line shows a short one. `-Xlog:safepoint` separates the two. Not only the GC uses safepoints, thread dumps and deoptimization do as well.'],
      c: ['warn', 'A long stop with a short GC line: look at “Reaching safepoint” in -Xlog:safepoint.'], on: ['app'], o: { mem: { c: ['T1: at the safepoint', 'T2: at the safepoint', 'T3: still running …'], hl: [2] } }, note: 'Safepoint "G1CollectForAllocation", Reaching safepoint: 6700 ns, At safepoint: 1550600 ns', m: ['threads', '-', 'µs'] },
    { tag: 'CONCEPT', n: 'Kinds of collection', h: 'Young, mixed, full',
      p: ['**Young**: only the young generation; milliseconds, frequent, normal. **Mixed** (G1): the young generation plus some old regions with much garbage, after a concurrent marking cycle. **Full**: the whole heap, with compaction, everything stands still; with G1, ZGC and Shenandoah it is an **emergency**, since the concurrent work was not quick enough. In the log with its reason.',
        'Reasons for a full collection: the old generation is full, humongous objects find no contiguous regions, `System.gc()`, the metaspace reached its threshold, or a heap dump. With Serial and Parallel full collections belong to normal operation. If one brings hardly anything, `3990M->3960M`, then the heap is too small or there is a leak.'],
      c: ['key', 'Full GC with G1 or ZGC = a symptom. Always look for the reason in brackets.'], bad: ['old', 'app'], on: ['eden', 'surv'], note: 'Pause Full (System.gc())   ·   Pause Full (G1 Compaction Pause)', m: ['all', 'whole heap', '-'],
      table: [['Kind', 'Area', 'Typical duration', 'Frequency'], ['Young', 'Eden + survivor', '1–20 ms', 'several per second to minute'], ['Mixed (G1)', 'young + some old', '5–50 ms', 'after a marking cycle'], ['Concurrent cycle', 'old, next to the application', 'pauses of 1–5 ms', 'minutes to hours'], ['Full', 'everything', '0.1–10 s', 'ideally never']] },
    { tag: 'THEORY', n: 'The triangle', h: 'Throughput, pause, memory',
      p: ['Three qualities compete. **Throughput**: what share of the time remains for the application. **Pause**: how long does the longest stop take. **Footprint**: how much memory is needed in addition to the living data. You can have two of them cheaply. If you want short pauses, the collector works concurrently and needs processor time and reserve. If you want little memory, it must work more often.',
        'The most important lever is the simplest: more heap. If the living data needs 1 GB, then 1.2 GB means constant collecting, 2 GB is usual, 3 to 4 GB is comfortable. A rough rule: heap about **three times** the living data after a full collection. Batch jobs need throughput, services need short pauses, functions in the cloud need little memory.'],
      c: ['key', 'Fast, without pauses, small: choose two. More heap improves the first two.'], on: ['app', 'old'], o: { mem: { c: ['throughput', 'pause', 'footprint'], hl: [0, 1, 2] } }, note: 'throughput = 1 − GC time / total time', m: ['-', '-', '-'], hub: [['sys', 'latency-percentiles'], ['py', 'memory-gc']] },
    { tag: 'CASE', n: 'The 800 ms', h: 'Premature promotion',
      p: ['Back to the service with the 812 ms. The log shows young collections every 400 ms, and after each the old generation has grown by 15 MB. The requests take up to 900 ms, so their objects survive two or three collections. The survivor area is too small for all these requests, so they are promoted at once; and there they are garbage soon after.',
        'So the old generation fills with short-lived objects, until a full collection clears it. The cure was not another collector, but a larger heap: 4 GB became 6, Eden doubled, collections took place every 900 ms, and most requests were finished by then. The promotion fell to 1 MB per collection, and the full ones disappeared. In addition a slow call was shortened, which was the real cause.'],
      c: ['tip', 'Objects should die before the second young collection. Otherwise give them time (Eden) or make the requests faster.'], on: ['eden', 'surv'], bad: ['old'], f: [['surv', 'old', 'bad', 'too early']], o: { mem: { c: ['old +15 MB per young GC', 'after: +1 MB'], hl: [0] } }, note: '-Xms6g -Xmx6g', m: ['request data', 'old', '2 → too early'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about GC basics',
      p: ['“How does a GC work?” Roots, marking, then copying or compacting; young often, old rarely. “Why two survivor spaces?” Because the target of the copying must be empty, and the survivors have no gaps afterwards. “When does an object reach the old generation?” At the age limit, if the survivor area overflows, or as a very large object.',
        '“Minor, major, full?” Minor = young. Major is used for the old generation, not precisely defined. Full = everything. “Can one switch the GC off?” Epsilon only allocates. “Why are there pauses with concurrent collectors at all?” In order to record the roots consistently and to change phases. “Is the GC slower with more garbage?” No, with more living data.'],
      c: ['key', 'The living costs, the dead are free. From this sentence you can derive half the answers.'], on: ['eden', 'surv', 'old', 'app'], o: { mem: { c: ['minor = young', 'major ≈ old', 'full = everything'], hl: [0, 2] } }, note: '-Xlog:gc*', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The basics in one table',
      p: ['Mark what lives, copy the young, compact the old, and stop the application as briefly as possible. All collectors vary these four.',
        'Which of them does it how, and which one do you take? Serial, Parallel, G1, ZGC, Shenandoah and Epsilon follow in the next lesson.'],
      c: ['key', 'Cost = living data. Frequency = allocation rate / free space.'], on: ['eden', 'surv', 'old', 'app'], note: 'mark → copy / compact → continue', m: ['-', '-', '-'],
      table: [['Term', 'Meaning'], ['Root', 'starting point: stack, static, thread, JNI'], ['Young GC', 'copies survivors, empties Eden'], ['Promotion', 'moving to the old generation'], ['Card table', 'remembers old → young references'], ['Write barrier', 'additional instructions when storing a reference'], ['Safepoint', 'place where a thread can stop'], ['Stop-the-world', 'all application threads stand still'], ['Full GC', 'everything, with compaction; often an alarm signal']] },
  ],
  code: { title: 'JAVA', name: 'MiniGc.java', noviz: true, src: `import java.util.*;

/** A heap of 12 cells. An object occupies one or more cells and refers to others by name. */
class Heap {
    record Obj(String name, int size, List<String> refs) { }
    final Obj[] cells = new Obj[12];                        // each cell of an object points to it

    boolean allocate(String name, int size, String... refs) {
        for (int at = 0; at + size <= cells.length; at++) {
            boolean free = true;
            for (int i = at; i < at + size; i++) if (cells[i] != null) free = false;
            if (!free) continue;
            Obj o = new Obj(name, size, List.of(refs));
            for (int i = at; i < at + size; i++) cells[i] = o;
            return true;
        }
        return false;
    }

    Set<String> mark(String... roots) {
        Set<String> black = new TreeSet<>();
        Deque<String> grey = new ArrayDeque<>(List.of(roots));
        while (!grey.isEmpty()) {
            String name = grey.pop();
            if (!black.add(name)) continue;
            for (Obj o : cells) if (o != null && o.name().equals(name)) { grey.addAll(o.refs()); break; }
        }
        return black;
    }

    void sweep(Set<String> alive) {
        for (int i = 0; i < cells.length; i++)
            if (cells[i] != null && !alive.contains(cells[i].name())) cells[i] = null;
    }

    void compact() {
        int to = 0;
        for (int i = 0; i < cells.length; i++)
            if (cells[i] != null) { Obj o = cells[i]; cells[i] = null; cells[to++] = o; }
    }

    @Override public String toString() {
        StringBuilder sb = new StringBuilder();
        for (Obj o : cells) sb.append(o == null ? "." : o.name());
        return sb.toString();
    }
}

public class Main {
    public static void main(String[] args) {
        Heap h = new Heap();
        h.allocate("A", 2, "C");
        h.allocate("B", 3, "D");
        h.allocate("C", 2);
        h.allocate("D", 2, "B");                            // B and D refer to each other
        h.allocate("E", 2);
        System.out.println("full:      " + h);

        Set<String> alive = h.mark("A", "E");               // the roots
        System.out.println("alive:     " + alive);
        h.sweep(alive);
        System.out.println("swept:     " + h);
        System.out.println("F (5)?     " + h.allocate("F", 5) + ", although 6 cells are free");
        h.compact();
        System.out.println("compacted: " + h);
        System.out.println("F (5)?     " + h.allocate("F", 5) + " → " + h);
    }
}`, out: `full:      AABBBCCDDEE.
alive:     [A, C, E]
swept:     AA...CC..EE.
F (5)?     false, although 6 cells are free
compacted: AACCEE......
F (5)?     true → AACCEEFFFFF.` },
  codes: [
    { title: 'JAVA', name: 'Generations.java', noviz: true, src: `import java.util.*;

/** Young generation with ages. An object is alive until a certain point in time. */
public class Main {
    static final class Obj { final int diesAt; int age; Obj(int diesAt) { this.diesAt = diesAt; } }

    static String run(int edenSize, int survivorSize, int maxAge) {
        List<Obj> eden = new ArrayList<>(), survivor = new ArrayList<>(), old = new ArrayList<>();
        int collections = 0, copied = 0, promoted = 0;
        Random random = new Random(42);
        for (int time = 0; time < 100_000; time++) {
            if (eden.size() == edenSize) {
                collections++;
                List<Obj> to = new ArrayList<>();                 // the empty survivor area
                for (List<Obj> from : List.of(survivor, eden))
                    for (Obj o : from) {
                        if (o.diesAt <= time) continue;           // dead: not even looked at
                        copied++;
                        if (++o.age > maxAge || to.size() == survivorSize) { old.add(o); promoted++; }
                        else to.add(o);
                    }
                eden.clear();
                survivor = to;
            }
            int life = random.nextInt(100) < 95 ? random.nextInt(300) : 5_000 + random.nextInt(50_000);
            eden.add(new Obj(time + life));
        }
        long garbageInOld = old.stream().filter(o -> o.diesAt < 100_000).count();
        return String.format("%4d collections, %6d copied, %5d promoted, of these %5d dead", collections, copied, promoted, garbageInOld);
    }

    public static void main(String[] args) {
        System.out.println("Eden  500, survivor   50: " + run(500, 50, 4));
        System.out.println("Eden  500, survivor 1500: " + run(500, 1500, 4));
        System.out.println("Eden 4000, survivor 1500: " + run(4000, 1500, 4));
    }
}`, out: `Eden  500, survivor   50:  199 collections,  42098 copied, 32148 promoted, of these 30704 dead
Eden  500, survivor 1500:  199 collections,  52703 copied,  4930 promoted, of these  3531 dead
Eden 4000, survivor 1500:   24 collections,  23136 copied,  2944 promoted, of these  2322 dead` },
  ],
  quiz: [
    ['On what does the duration of a young collection mainly depend?', ['On the size of Eden', 'On the amount of garbage', 'On the number of classes', 'On the surviving objects'], 3, 'Only they are marked and copied.'],
    ['What is the card table needed for?', ['To find references from the old to the young generation', 'To count objects', 'To store the age', 'To compress the heap'], 0, 'So the old generation need not be searched completely.'],
    ['With G1 there is a “Pause Full” several times a day. What does this mean?', ['Normal operation', 'An alarm signal: find the reason in the log', 'The young generation is too large', 'The JIT is active'], 1, 'The concurrent work was not quick enough, or someone called System.gc().'],
  ],
  cheat: ['Mark from the roots; the rest is garbage.', 'Copy where little survives, compact where much lives.', 'Eden → survivor (age +1) → old (≤ 15).', 'Card table + write barrier: old → young.', 'Stop-the-world needs a safepoint; time to safepoint counts too.', 'Young ms · mixed ms · full: look for the reason.', 'Throughput, pause, memory: choose two. Heap ≈ 3 × living data.'],
}),
'gc-collectors': lesson({
  min: 23,
  learn: ['Describe the six collectors of HotSpot', 'Explain the regions and the pause target of G1', 'Say how ZGC keeps pauses under a millisecond', 'Recognize an allocation stall', 'Choose a collector for a service, a batch job, a small container', 'Know which one the JVM picks by itself'],
  met: ['Collector', 'Work', 'Pause'],
  boxes: [['stw', 'Serial, Parallel', 'bolt', 'everything in the pause'], ['g1', 'G1', 'layers', 'regions, pause target'], ['conc', 'ZGC, Shenandoah', 'spark', 'next to the application'], ['choice', 'Your goal', 'user', 'pause, throughput, memory']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'COLLECTOR', c: ['-XX:+Use…GC'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'ZGC promised one millisecond and delivered 440',
      p: ['A team reads “pauses under a millisecond”, turns on ZGC, leaves the heap at 1 GB, and measures: total time doubled, and the worst request took 440 ms. With G1 it had been 44. After that somebody raises the heap to 3 GB. Now the worst request takes 4.6 ms, better than with any other collector.',
        'These are real measurements, and you will see them again below. They show that there is no “best” collector. Each was built for a goal and has its conditions. If you know the goal and the conditions, the choice takes one minute, and mostly the result is: leave the default as it is.'],
      c: ['key', 'A collector is a decision about pause, throughput and memory. Not a speed setting.'], on: ['choice'], bad: ['conc'], o: { mem: { c: ['ZGC, 1 GB: max 440 ms', 'G1, 1 GB: max 44 ms', 'ZGC, 3 GB: max 4.6 ms'], hl: [0, 2] } }, note: '-XX:+UseZGC -Xmx1g   // ✗ too tight', m: ['ZGC', 'concurrent', '< 1 ms … if …'] },
    { tag: 'CONCEPT', n: 'Serial', h: 'One thread, no luxury',
      p: ['**Serial** (`-XX:+UseSerialGC`) works with one thread and stops the application for everything: copying in the young generation, mark-compact in the old one. It needs the least additional memory, no tables per region, no additional threads. With a heap up to about 100 MB, or with a single processor, it is often the best choice.',
        'Up to Java 26 the JVM chose Serial by itself if it saw fewer than two processors or less than about 1.8 GB of memory. Many small containers therefore ran with it without anybody knowing. Since **Java 27** G1 is the default everywhere. If you want the old behaviour in a tiny container, you must say so.'],
      c: ['tip', 'Functions, command-line tools, sidecars with 128 MB: consider Serial.'], on: ['stw'], o: { mem: { c: ['1 GC thread', 'young: copy', 'old: mark-compact', 'lowest memory need'], hl: [3] } }, note: 'Using Serial   ·   Pause Young (Allocation Failure) 69M->66M(247M)', m: ['Serial', '1 thread, STW', 'grows with the data'], v: 'G1 as the default everywhere: 27 (JEP 523)' },
    { tag: 'CONCEPT', n: 'Parallel', h: 'The same with all cores',
      p: ['**Parallel** (`-XX:+UseParallelGC`) does the same work with many threads, and also with the application standing still. Nothing runs next to the application, the barriers are the simplest there are. So it has the highest throughput when the processors are busy. It was the default up to Java 8.',
        'The price are the full collections: if the old generation is full, everything stands still until the whole heap has been compacted; with many gigabytes that takes seconds. For a nightly job, which only cares about the end time, this does not matter. For a service with users it does.'],
      c: ['tip', 'Batch, ETL, builds: Parallel. The finish counts, not the single stop.'], on: ['stw'], o: { mem: { c: ['8 GC threads', 'no work next to the application', 'full GC: s'], hl: [1] } }, note: 'PS Scavenge   ·   PS MarkSweep', m: ['Parallel', 'n threads, STW', 'ms … s'] },
    { tag: 'THEORY', n: 'G1', h: 'Regions instead of three large areas',
      p: ['**G1** (default since Java 9) divides the heap into about 2048 **regions** of 1 to 32 MB. Each is Eden, survivor, old, humongous or free at the moment, and its role can change. So a collection can take *as many regions as it likes*. G1 measures how long a region takes, and picks as many as fit into the **pause target** `-XX:MaxGCPauseMillis=200`.',
        'The old generation is marked concurrently as soon as it occupies about 45 % of the heap (adapted during operation). Then G1 knows the share of garbage in each region and takes those with the most garbage first, hence the name: *garbage first*. They are cleaned in several mixed collections, by copying, so without gaps.'],
      c: ['key', 'G1 = regions + pause target + the dirtiest first.'], on: ['g1'], o: { mem: { c: ['E', 'E', 'S', 'O 90 %', 'O 10 %', 'H', 'H', 'free'], hl: [0, 1, 2, 3] } }, note: 'Eden regions: 61->0   ·   Old regions: 14->9   ·   Humongous regions: 2->2', m: ['G1', 'marking concurrently, copying in the pause', 'target 200 ms'], v: 'default since 9 · less synchronization: 26 (JEP 522)' },
    { tag: 'CONCEPT', n: 'The G1 cycle', h: 'Young, mark, remark, mixed',
      p: ['Normally only young collections run. If the threshold is reached, one of them also records the roots (“Concurrent Start”). Then marking runs next to the application. The short pauses *Remark* and *Cleanup* conclude it. After that the next collections are **mixed**: the young generation plus a portion of old regions, until less than 5 % of the heap is garbage that would be worth it.',
        'Two ways lead to an emergency. “Evacuation Failure”: while copying, no free region was left. And if marking does not finish before the heap is full: `Pause Full (G1 Compaction Pause)`. Both mean: too little reserve. Cure: more heap, earlier marking, less allocation, and no humongous objects.'],
      c: ['tip', 'Do not set the size of the young generation (-Xmn) with G1; it takes away its means of meeting the target.'], on: ['g1'], bad: ['stw'], note: 'Pause Young (Concurrent Start) → Concurrent Mark Cycle → Pause Remark → Pause Cleanup → Pause Young (Mixed) × n', m: ['G1', 'cycle', '1–50 ms'],
      table: [['Line in the log', 'Meaning'], ['Pause Young (Normal)', 'only the young generation'], ['Pause Young (Concurrent Start)', 'and marking begins'], ['Pause Remark, Pause Cleanup', 'end of marking, short'], ['Pause Young (Mixed)', 'and old regions too'], ['(Evacuation Failure)', 'no room when copying'], ['Pause Full', 'emergency']] },
    { tag: 'THEORY', n: 'ZGC', h: 'Moving objects while the application uses them',
      p: ['**ZGC** (`-XX:+UseZGC`) does practically everything concurrently: marking, moving and correcting references. The trick: some bits in each pointer (*coloured pointers*) say what state it is in. When loading a reference, a **load barrier** checks these bits. If the object was moved, the thread itself gets the new address and corrects the place. So nobody ever sees an old address.',
        'The pauses only switch between phases and last well below a millisecond, whether the heap has 1 GB or 16 TB. Since Java 21 ZGC has generations, and since 24 only this variant exists. The price: barriers and concurrent threads cost some 5 to 15 % throughput, references always have 8 bytes, and above all it needs **reserve**: the application continues to allocate while the collector is working.'],
      c: ['key', 'ZGC: pauses independent of the heap size, paid for with processor time and free memory.'], on: ['conc'], o: { mem: { c: ['load the reference', 'check colour bits', 'moved? → correct it', 'use'], hl: [1, 2] } }, note: 'Major Collection (Warmup) 26M(10%)->32M(12%) 0.005s   // duration of the work, not a pause', m: ['ZGC', 'everything concurrently', '< 1 ms'], v: 'final 15 · generational 21 · only generational since 24' },
    { tag: 'CONCEPT', n: 'Shenandoah, Epsilon', h: 'The relative, and the one that does nothing',
      p: ['**Shenandoah** (`-XX:+UseShenandoahGC`) has the same goal as ZGC: moving concurrently. It uses a forwarding address in the object header and works with compressed oops, so it suits heaps below 32 GB. By default without generations; with `-XX:ShenandoahGCMode=generational`, a product feature since Java 25, it handles high allocation rates far better. It is not included in Oracle’s builds, but for example in Temurin and Red Hat.',
        '**Epsilon** only allocates and never collects. If the heap is full, the JVM ends. It serves for measurements (how much does the GC cost?), and for programs of seconds. It needs `-XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC`. CMS, known from many old articles, was removed in Java 14.'],
      c: ['tip', 'Old tips with -XX:+UseConcMarkSweepGC prevent the start: “Unrecognized VM option”.'], on: ['conc'], dim: ['g1'], o: { mem: { c: ['Shenandoah: concurrent', 'Epsilon: nothing', 'CMS: removed in 14'], hl: [0] } }, note: '-XX:+UseShenandoahGC -XX:ShenandoahGCMode=generational', m: ['Shenandoah', 'concurrent', '< 10 ms'], v: 'generational Shenandoah: 25 (JEP 521)' },
    { tag: 'PROBLEM', n: 'Allocation stall', h: 'When the concurrent one is overtaken',
      p: ['A concurrent collector races against the application. If threads allocate more quickly than it frees, the heap becomes full. ZGC then makes the threads **wait** until a page is free: `Allocation Stall (main) 505.761ms`. This is not a GC pause, so it is not in the pause statistics, but the request stands still for just as long. Shenandoah slows the threads down little by little and finally stops everything.',
        'That explains the beginning. Living data of 300 MB in a heap of 1 GB, with several gigabytes of allocation per second: not enough reserve. With 3 GB there is enough. Rule for ZGC: heap at least two to three times the living data, some free cores, and an alarm on allocation stalls instead of pauses.'],
      c: ['warn', 'With ZGC watch “Allocation Stall”. The pause figures look perfect even when requests are waiting.'], bad: ['conc'], on: ['choice'], o: { mem: { c: ['application: +4 GB/s', 'ZGC: frees 3 GB/s', 'heap full → wait'], hl: [2] } }, note: '-Xlog:gc   →   Allocation Stall (http-nio-8080-exec-7) 438.201ms', m: ['thread', 'waiting for a page', 'stall'] },
    { tag: 'CODE', n: 'Measured', h: 'The same program with five collectors',
      p: ['The program holds a tree with four million nodes (about 300 MB), exchanges parts of it, and creates about 45 KB of waste in each of 200 000 steps. Measured on a laptop with 8 cores and JDK 25. Parallel and G1 are ahead in total time. ZGC and Shenandoah are behind with 1 GB; with 3 GB ZGC has by far the smallest maximum, but still the longest total time.',
        'Do not take these numbers as a general result. Another program, another machine, and the order changes. Take the **pattern**: concurrent collectors need reserve and cost throughput; stopping ones are efficient, but the maximum grows with the living data. And take the method: your own application, your own load, percentiles instead of averages.'],
      c: ['tip', 'Measure with your load. Compare p99.9 and maximum, not the average.'], on: ['stw', 'g1', 'conc'], note: 'java -XX:+UseZGC -Xms3g -Xmx3g Bench', m: ['Bench', '-', 'table'],
      table: [['Collector, heap', 'Total time', 'p99.9 of a step', 'Maximum'], ['Serial, 1 GB', '1.3 s', '0.03 ms', '98 ms'], ['Parallel, 1 GB', '1.2 s', '0.05 ms', '44 ms'], ['G1, 1 GB', '1.2 s', '0.05 ms', '44 ms'], ['ZGC, 1 GB', '2.8 s', '0.23 ms', '441 ms (stall)'], ['Shenandoah generational, 1 GB', '2.9 s', '0.31 ms', '23 ms'], ['G1, 3 GB', '1.7 s', '0.09 ms', '14 ms'], ['ZGC, 3 GB', '2.5 s', '0.19 ms', '4.6 ms']] },
    { tag: 'CONCEPT', n: 'Choosing', h: 'Four questions',
      p: ['**Is there a problem at all?** If not, keep the default, G1. **What is the goal?** Finish early: Parallel. A strict p99 or p99.9 with a large heap: ZGC, or Shenandoah. Little memory: Serial. **Is there reserve?** Concurrent collectors want a heap of two to three times the living data and free cores. In a container with one processor they compete with the application.',
        '**Which version?** With Java 21 and later, ZGC has generations (in 21 and 22 only with `-XX:+ZGenerational`, since 23 by default), before that it was worse with high allocation rates. After each change of Java, measure again: G1 from 26 and 27 is noticeably better than that of 11, without any setting. The upgrade is often the best tuning.'],
      c: ['key', 'G1 until the measurement says something else. Then one change at a time.'], on: ['choice', 'g1'], note: 'java -Xlog:gc -version   →   Using G1', m: ['-', '-', '-'],
      table: [['Situation', 'Choice'], ['Normal service, 1–32 GB', 'G1 (default)'], ['p99.9 under 10 ms, reserve available', 'ZGC'], ['The same, heap < 32 GB, compressed oops important', 'Shenandoah generational'], ['Batch, ETL, build', 'Parallel'], ['< 100–200 MB or one processor', 'Serial'], ['Measurement without GC', 'Epsilon']] },
    { tag: 'CASE', n: 'Price service', h: 'When changing was worthwhile',
      p: ['A price service with a 24 GB heap and 12 GB of cache has a target: p99.9 under 20 ms. G1 achieves p99 = 8 ms, but mixed collections of 60 ms spoil p99.9. First attempt: pause target 20 ms. Result: smaller collections, more often, a longer marking backlog, in the end a full GC with 9 s. The target was not feasible, as copying the old regions took its time.',
        'Second attempt: ZGC with a heap of 32 GB on the same machine. p99.9 = 6 ms, processor load from 45 to 55 %, no stalls at peak. The memory need of the cache rose by 20 %, as references became 8 bytes long. The team accepted this deliberately. The price service has the goal, the memory and the cores. The other forty services remained with G1.'],
      c: ['tip', 'Changing the collector is worthwhile for the few services that really have a tail latency target.'], on: ['conc', 'choice'], o: { mem: { c: ['G1: p99.9 = 60 ms, CPU 45 %', 'ZGC: p99.9 = 6 ms, CPU 55 %'], hl: [1] } }, note: '-XX:+UseZGC -Xms32g -Xmx32g', m: ['price service', 'ZGC', '< 1 ms'], hub: [['sys', 'latency-percentiles'], ['sys', 'availability-slos']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about the collectors',
      p: ['“What is the default?” G1 since Java 9; since 27 also on tiny machines. “Why *garbage first*?” It takes the regions with the most garbage first. “How does ZGC manage under one millisecond?” It moves objects concurrently and corrects references with load barriers; only the roots are handled in a pause, and even these mostly concurrently.',
        '“When not ZGC?” With little memory, one or two cores, or if only throughput counts. “What is CMS?” The predecessor, with gaps and full GCs, removed in 14. “What would you choose for a Spring service with 2 GB?” G1, measure, and first look at allocation and heap size before changing the collector.'],
      c: ['key', 'Name the goal first, then the collector. And add what it costs.'], on: ['stw', 'g1', 'conc', 'choice'], o: { mem: { c: ['goal', 'collector', 'price'], hl: [0, 1, 2] } }, note: 'jcmd <pid> VM.flags | grep Use.*GC', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The collectors in one table',
      p: ['G1 for nearly everything, Parallel for the finish, ZGC and Shenandoah for the tail, Serial for small.',
        'But how do you know whether you have a problem? From the log. How to read it, how to size the heap, and which five options are worth knowing: next lesson.'],
      c: ['key', 'No collector repairs a heap that is too small or a leak.'], on: ['stw', 'g1', 'conc', 'choice'], note: '-XX:+UseSerialGC | UseParallelGC | UseG1GC | UseZGC | UseShenandoahGC', m: ['-', '-', '-'],
      table: [['Collector', 'Moves objects', 'Pause depends on', 'Strength', 'Price'], ['Serial', 'in the pause, 1 thread', 'living data', 'little memory', 'long pauses'], ['Parallel', 'in the pause, n threads', 'living data', 'throughput', 'full GC'], ['G1', 'in the pause, in portions', 'target, chosen regions', 'balanced', 'tables, some %'], ['ZGC', 'concurrently', 'hardly anything', '< 1 ms', 'CPU, reserve, 8-byte refs'], ['Shenandoah', 'concurrently', 'hardly anything', 'short, compressed oops', 'CPU, reserve'], ['Epsilon', 'never', '-', 'comparison', 'ends when full']] },
  ],
  code: { title: 'JAVA', name: 'WhichGc.java', noviz: true, local: 'asks HotSpot for its collector', src: `import java.lang.management.*;
import java.util.*;

public class Main {
    static String collector(List<String> beans) {
        String all = String.join(" ", beans);
        if (all.contains("G1")) return "G1";
        if (all.contains("ZGC")) return "ZGC";
        if (all.contains("Shenandoah")) return "Shenandoah";
        if (all.contains("PS ")) return "Parallel";
        if (all.contains("MarkSweepCompact")) return "Serial";
        return "unknown: " + all;
    }

    public static void main(String[] args) {
        List<String> beans = ManagementFactory.getGarbageCollectorMXBeans().stream().map(MemoryManagerMXBean::getName).toList();
        System.out.println("this JVM: " + collector(beans) + " " + beans);

        // the bean names of the others, as printed on JDK 25
        System.out.println(collector(List.of("Copy", "MarkSweepCompact")));
        System.out.println(collector(List.of("PS MarkSweep", "PS Scavenge")));
        System.out.println(collector(List.of("ZGC Minor Cycles", "ZGC Minor Pauses", "ZGC Major Cycles", "ZGC Major Pauses")));
        System.out.println(collector(List.of("Shenandoah Pauses", "Shenandoah Cycles")));

        Object[] waste = new Object[1000];
        for (int i = 0; i < 3_000_000; i++) waste[i % 1000] = new byte[1000];        // 3 GB of garbage
        long count = 0;
        for (var g : ManagementFactory.getGarbageCollectorMXBeans()) count += g.getCollectionCount();
        System.out.println("collections took place: " + (count > 0));
    }
}`, out: `this JVM: G1 [G1 Young Generation, G1 Concurrent GC, G1 Old Generation]
Serial
Parallel
ZGC
Shenandoah
collections took place: true` },
  codes: [
    { title: 'JAVA', name: 'GarbageFirst.java', noviz: true, src: `import java.util.*;

/** How G1 chooses: the regions with the most garbage first, as many as fit into the pause target. */
public class Main {
    record Region(String name, int liveMb, int sizeMb) {
        int garbage() { return sizeMb - liveMb; }
        double millis() { return 0.5 + liveMb * 2.0; }            // only the living data costs time
    }

    static List<Region> choose(List<Region> old, double budgetMs) {
        List<Region> chosen = new ArrayList<>();
        double used = 0;
        for (Region r : old.stream().sorted(Comparator.comparingInt(Region::garbage).reversed()).toList()) {
            if (used + r.millis() > budgetMs) break;
            used += r.millis();
            chosen.add(r);
        }
        return chosen;
    }

    public static void main(String[] args) {
        List<Region> old = List.of(new Region("O1", 4, 4), new Region("O2", 0, 4), new Region("O3", 1, 4),
            new Region("O4", 3, 4), new Region("O5", 1, 4));
        for (double budget : new double[]{2, 5, 12, 50}) {
            List<Region> c = choose(old, budget);
            System.out.printf(Locale.ROOT, "budget %4.1f ms: %-22s frees %2d MB in %.1f ms%n", budget,
                c.stream().map(Region::name).toList(), c.stream().mapToInt(Region::garbage).sum(),
                c.stream().mapToDouble(Region::millis).sum());
        }
    }
}`, out: `budget  2.0 ms: [O2]                   frees  4 MB in 0.5 ms
budget  5.0 ms: [O2, O3]               frees  7 MB in 3.0 ms
budget 12.0 ms: [O2, O3, O5, O4]       frees 11 MB in 12.0 ms
budget 50.0 ms: [O2, O3, O5, O4, O1]   frees 11 MB in 20.5 ms` },
  ],
  quiz: [
    ['How does G1 try to meet its pause target?', ['It interrupts the copying after 200 ms', 'It moves objects concurrently', 'It chooses only as many regions as fit into the time', 'It uses one thread'], 2, 'And those with the most garbage first.'],
    ['What does “Allocation Stall” mean with ZGC?', ['Threads wait, since no memory is free', 'A pause below a millisecond', 'A full collection', 'An error in the JVM'], 0, 'More heap or less allocation helps.'],
    ['A nightly job runs for two hours, only the end time counts. Which collector?', ['ZGC', 'Epsilon', 'Shenandoah', 'Parallel'], 3, 'The highest throughput; single pauses do not matter.'],
  ],
  cheat: ['Default: G1 (since 9; since 27 also on small machines).', 'G1: regions, pause target 200 ms, marking at 45 %, mixed collections.', 'ZGC: load barrier, coloured pointers, < 1 ms, needs reserve.', 'Shenandoah: same goal, compressed oops; generational since 25.', 'Parallel: batch. Serial: tiny. Epsilon: measurements.', 'ZGC alarm: Allocation Stall, not pauses.', 'CMS: removed in 14.'],
}),
'gc-tuning-logs': lesson({
  min: 22,
  learn: ['Turn on GC logging so that it costs nothing and is there when needed', 'Read a GC log line from left to right', 'Determine throughput, pauses, allocation rate and living data', 'Size the heap from the living data', 'Set the memory options in a container', 'Tune in the right order and know when to stop'],
  met: ['Figure', 'From the log', 'Good?'],
  boxes: [['log', 'GC log', 'file', '-Xlog:gc*'], ['nums', 'Four figures', 'db', 'pause, rate, live, share'], ['heap', 'Heap size', 'layers', '2–4 × living data'], ['goal', 'Goal', 'user', 'p99 or end time']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LOG', c: ['GC(0) …'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Twenty-three options which nobody understands any more',
      p: ['The start script of a service contains 23 JVM options, collected over eight years. One comes from a blog about Java 7, one prevents the start after the upgrade, two contradict each other. Nobody dares to remove one. The service has pauses of two seconds, and somebody proposes a twenty-fourth.',
        'Tuning the GC is not collecting options. It is a short process: set a goal, turn on the log, read four figures, change one thing, compare. In most cases the result is a suitable heap size, one line of code, and an empty options file. This lesson shows the process.'],
      c: ['key', 'First measure, then one change. The best GC configuration is short.'], bad: ['goal'], on: ['log'], o: { mem: { c: ['-XX:NewRatio=1 ?', '-XX:SurvivorRatio=6 ?', '-XX:+UseParNewGC ✗', '… 20 more'], hl: [2] } }, note: 'JAVA_OPTS="-XX:NewRatio=1 -Xmn2g -XX:SurvivorRatio=6 -XX:+UseParNewGC …"', m: ['options', '-', '?'] },
    { tag: 'CONCEPT', n: 'Turning it on', h: 'One option, always',
      p: ['`-Xlog:gc*:file=/logs/gc.log:time,uptime,level,tags:filecount=5,filesize=20m`. Four parts, separated by colons: **what** (`gc*`: all topics beginning with gc), **where to** (a file), **which details** per line, and rotation. The cost cannot be measured; a missing log after an incident costs a week. So it belongs in every start script.',
        '`-Xlog:gc` without an asterisk gives one line per collection, enough for a first look. Further topics: `safepoint` (all stops), `gc+age=trace` (age distribution), `gc+humongous=debug`. At runtime you can change it with `jcmd <pid> VM.log what=gc*`. The old options `-XX:+PrintGCDetails` and `-Xloggc` have been replaced since Java 9.'],
      c: ['tip', 'Write the GC log always and everywhere, with rotation. It is free.'], on: ['log'], o: { mem: { c: ['gc*', 'file=gc.log', 'time,uptime,level,tags', 'filecount=5,filesize=20m'], hl: [0, 1, 2, 3] } }, note: '-Xlog:gc*,safepoint:file=gc.log:time,uptime,level,tags:filecount=5,filesize=20m', m: ['-', '-', '-'], v: 'unified logging: 9' },
    { tag: 'CODE', n: 'One line', h: 'Reading from left to right',
      p: ['`[2.414s][info][gc] GC(37) Pause Young (Normal) (G1 Evacuation Pause) 254M->62M(256M) 1.904ms`. Time since the start. Number of the collection; all lines with `GC(37)` belong together. Kind. In brackets the subtype and the **reason**. Then the occupancy before and after, in brackets the current size of the heap. Finally the duration of the pause.',
        'From two consecutive lines you get the **allocation rate**: (before of the second − after of the first) divided by the time between. Lines with `Concurrent` contain durations that are not pauses. And with ZGC the line `Major Collection … 0.012s` is the duration of the work; its pauses are in the detailed topics.'],
      c: ['key', 'before → after (size) duration. “after” is the interesting figure, it approaches the living data.'], on: ['log', 'nums'], o: { mem: { c: ['GC(37)', 'Pause Young (Normal)', '(G1 Evacuation Pause)', '254M → 62M', '(256M)', '1.904 ms'], hl: [3, 5] } }, note: 'rate = (before₂ − after₁) / (t₂ − t₁)', m: ['GC(37)', '254 → 62', '1.9 ms ✓'] },
    { tag: 'THEORY', n: 'Four figures', h: 'All you need from the log',
      p: ['**Pauses**: p99 and maximum, separately for young, mixed and full. **Share of GC time**: sum of the pauses divided by the total time; below 5 % is good, above 10 % you should act. **Allocation rate** in MB per second: it determines the frequency. **Living data**: the occupancy after a full collection, or with G1 the lowest values after mixed collections.',
        'You do not have to calculate them by hand. GCeasy and GCViewer read the log, JDK Mission Control shows the same from a JFR recording. If you upload a log to a website, think about what is in it: usually only numbers, but paths and host names may be included. For monitoring, Micrometer provides `jvm.gc.pause` and `jvm.gc.live.data.size`.'],
      c: ['tip', 'Pause, share, rate, living data. Every decision below follows from these four.'], on: ['nums'], note: 'jstat -gcutil <pid> 1000   ·   GCeasy   ·   GCViewer   ·   JMC', m: ['-', '-', '-'],
      table: [['Figure', 'Good', 'Act when'], ['Share of GC time', '< 5 %', '> 10 %'], ['p99 of the pauses', 'below your target', 'above'], ['Full GC with G1', 'none', 'any not requested'], ['Occupancy after GC', 'level', 'rises for hours'], ['Allocation rate', '< 1 GB/s', 'depends on the share']] },
    { tag: 'CONCEPT', n: 'Heap size', h: 'Derived from the living data',
      p: ['The most important setting by far. Measure the living data under full load, for example with `jcmd <pid> GC.run` followed by the value after the full collection. Then: maximum heap = **two to four times** that. With 800 MB of living data, 2 to 3 GB. If the heap is smaller, the share of GC time rises rapidly, as the same living data must be marked more and more often.',
        'For servers set `-Xms` equal to `-Xmx`: the heap does not have to grow under load, and a lack of memory shows at the start instead of at night. With `-XX:+AlwaysPreTouch` the pages are really claimed at the start, which makes it some seconds longer but avoids hesitation later. For several small services on one machine, or tools, leave `-Xms` small instead.'],
      c: ['key', 'Living data × 3 is a good start. Then measure the share of GC time.'], on: ['heap', 'nums'], o: { mem: { c: ['live 800 MB', '× 3', '-Xmx2400m'], hl: [2] } }, note: '-Xms2400m -Xmx2400m', m: ['live 800 MB', '-Xmx 2400m', '✓'] },
    { tag: 'CONCEPT', n: 'In the container', h: 'Percent instead of megabytes',
      p: ['The JVM reads the limits of the container (cgroups) and derives from them heap, GC threads and the size of its pools. The default, 25 % for the heap, wastes most of it. `-XX:MaxRAMPercentage=70` moves with the limit if somebody changes it. The rest, as calculated in the first lesson of this module, belongs to metaspace, stacks, code cache and buffers.',
        'Processors matter too. A limit of 500m means half a core: the JVM sees **one** processor, so one GC thread and one thread for the common pool. If a collection uses up its share, the kernel throttles the container, and a pause of 20 ms becomes 100 ms. So for the CPU set rather a request without a tight limit, and check with `jcmd <pid> VM.info` or `-Xlog:os+container` what the JVM sees.'],
      c: ['warn', 'Long pauses in the log with little work in them: look at CPU throttling, not at the GC.'], on: ['heap'], bad: ['goal'], o: { mem: { c: ['limit 2 GB', 'MaxRAMPercentage=70 → 1.4 GB', 'cpu: 500m → 1 processor'], hl: [2] } }, note: 'User=0.02s Sys=0.00s Real=0.11s   // Real ≫ User: the thread had to wait', m: ['container', '70 %', '-'], hub: [['docker', 'container-lifecycle'], ['rest', 'slos-monitoring']] },
    { tag: 'THEORY', n: 'The order', h: 'What to change first',
      p: ['One: **is it the GC at all?** Lay the latency and the pauses over each other. Two: **a leak?** Occupancy after collections over days. Three: **the code**: reduce the allocation rate where the profile shows the largest place. Four: **the heap size**. Five: **the Java version**. Six: **the collector**. Seven, last and rarely: single options of the collector.',
        'The order follows the effect. One avoided JSON conversion or a doubled heap typically brings 30 to 80 %, a fine option 2 to 5. And always one change at a time, with the same load, compared with the previous figures. If the goal has been reached, stop. Each further option is something that somebody will have to understand in five years.'],
      c: ['key', 'Cause → leak → code → heap → version → collector → options. Stop when the goal is reached.'], on: ['goal', 'nums', 'heap'], o: { mem: { c: ['1 GC at all?', '2 leak?', '3 code', '4 heap', '5 version', '6 collector', '7 options'], hl: [2, 3] } }, note: 'goal: p99 < 50 ms, GC share < 5 %', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'G1 options', h: 'Four that are worth knowing',
      p: ['`-XX:MaxGCPauseMillis` (200): lower means a smaller Eden, more frequent collections, less throughput; below 50 it is usually counterproductive. For batch with G1 raise it. `-XX:InitiatingHeapOccupancyPercent` (45, adapts itself): lower it if marking comes too late. `-XX:G1HeapRegionSize`: larger with many humongous objects. `-XX:ConcGCThreads`: more, if marking is too slow and cores are free.',
        'Hands off: `-Xmn`, `NewRatio`, `SurvivorRatio` with G1, since they take away its control. `MaxTenuringThreshold`, `G1MixedGCCountTarget` and the like: only with a precise hypothesis. Also `-XX:+DisableExplicitGC` deserves a thought: direct buffers rely on `System.gc()` in need; better is `-XX:+ExplicitGCInvokesConcurrent`.'],
      c: ['warn', 'A pause target of 10 ms with G1 does not make it faster, only busier.'], on: ['goal', 'heap'], note: '-XX:MaxGCPauseMillis=100', m: ['-', '-', '-'],
      table: [['Seen in the log', 'Option or measure'], ['To-space exhausted, Evacuation Failure', 'more heap; G1ReservePercent'], ['Pause Full (G1 Compaction Pause)', 'more heap; lower IHOP'], ['G1 Humongous Allocation, often', 'larger regions; smaller arrays'], ['Pause Full (System.gc())', 'find the caller'], ['(Metadata GC Threshold)', 'raise MetaspaceSize, look for a class leak'], ['Real ≫ User + Sys', 'CPU limit, swapping'], ['Young pauses grow', 'many survivors: cache? long requests?']] },
    { tag: 'CONCEPT', n: 'In case of emergency', h: 'Options that help after the crash',
      p: ['`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps` writes a heap dump at the moment when it is needed; the directory must be a volume with enough room, as the file is as large as the living data, and it contains personal data. `-XX:+ExitOnOutOfMemoryError` ends the process, so that the orchestrator restarts it, instead of leaving it half alive.',
        'After an `OutOfMemoryError`, some thread or other has died, possibly that of the connection pool or a scheduler. The process still answers the health check but no longer does its work. Ending it is the safer choice. The heap dump is written before. Together with the GC log and a JFR recording (`-XX:StartFlightRecording=maxsize=200m,dumponexit=true`) you have everything for an analysis.'],
      c: ['tip', 'GC log, heap dump, exit: three options for every service in production.'], on: ['log'], o: { mem: { c: ['HeapDumpOnOutOfMemoryError', 'ExitOnOutOfMemoryError', 'GC log'], hl: [0, 1, 2] } }, note: '-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps -XX:+ExitOnOutOfMemoryError', m: ['process', '-', 'restart'] },
    { tag: 'PROBLEM', n: 'False conclusions', h: 'Five ways of misreading a log',
      p: ['“The heap is at 90 %, alarm!” No, before a collection that is normal; what counts is the value after it. “The heap has grown to 4 GB, so we need 4 GB.” No, the JVM uses what it is allowed to. “Concurrent Mark Cycle 900 ms, terrible!” That ran next to the application. “The average pause is 3 ms.” And the maximum? “Since we changed X, it is better.” With the same load?',
        'A sixth: increasing the heap although there is a leak. It only makes the failure later and the pause longer. And a seventh: `System.gc()` in your own code “to help”. That triggers a full collection, moves the living data, and throws the statistics of G1 overboard.'],
      c: ['warn', 'Alarm on the occupancy after a collection and on the share of GC time, not on the current heap use.'], bad: ['nums'], on: ['log'], o: { mem: { c: ['before GC 95 %: normal', 'after GC 85 %, rising: alarm'], hl: [1] } }, note: 'alert: gc_share > 10 %  or  live_after_gc > 80 % of max', m: ['after GC', '85 % ↑', '✗'] },
    { tag: 'CASE', n: 'From 23 to 5', h: 'Cleaning up the start script',
      p: ['Back to the 23 options. The team starts a test instance with only `-Xmx` and the log. Result: the same as before, pauses of two seconds. So the options achieved nothing. The log: 3.1 GB of living data in 4 GB; a share of GC time of 14 %; `Pause Full` every 20 minutes; `G1 Humongous Allocation` as the reason for half of the cycles.',
        'The profile shows a report that reads a 60 MB file as a `byte[]` for each request. It is now processed as a stream: the humongous cycles disappear. An unbounded map gets a limit: living data 1.2 GB. Now 4 GB are comfortable, more than three times as much. Share of GC time 1.5 %, maximum pause 35 ms. The script has five options left, and each has a comment.'],
      c: ['tip', 'Test without all the options first. Often nothing becomes worse.'], on: ['log', 'nums', 'heap', 'goal'], o: { mem: { c: ['live 3.1 → 1.2 GB', 'share 14 → 1.5 %', 'max 2000 → 35 ms', 'options 23 → 5'], hl: [0, 1, 2, 3] } }, note: '-XX:MaxRAMPercentage=70 -Xlog:gc*:file=… -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=… -XX:+ExitOnOutOfMemoryError', m: ['service', '5 options', '✓'], hub: [['fast', 'profiling-load'], ['sys', 'latency-percentiles']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about tuning',
      p: ['“How would you tune the GC?” Goal, log, four figures, one change; in the order code, heap, version, collector, options. “Which options do you always set?” Share of the heap, GC log, heap dump, exit on OOM. “-Xms = -Xmx?” On servers yes: no growing under load, errors show early.',
        '“What does `3890M->3850M(4096M)` tell you?” A full heap of living data: leak or too small. “How do you find the allocation rate?” Difference between before and the previous after, divided by the time. “Throughput or latency?” Ask back: service or batch. “How large should the heap be?” Two to four times the living data, measured under load.'],
      c: ['key', 'Answer with the process, not with a list of options.'], on: ['log', 'nums', 'heap', 'goal'], o: { mem: { c: ['goal', 'measure', 'one change', 'compare'], hl: [0, 1, 2, 3] } }, note: '3890M->3850M(4096M) 1980.2ms', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'GC tuning in one table',
      p: ['Little, measured, documented. With this the module on memory is complete: areas, layout, allocation, references, collection.',
        'Memory is one half of performance. The other is the code itself: how the JIT makes it fast, how to measure it correctly, and how to find the hot spot. That is the next module.'],
      c: ['key', 'Goal → log → four figures → one change → compare → stop.'], on: ['log', 'nums', 'heap', 'goal'], note: 'less is more', m: ['-', '-', '-'],
      table: [['Option', 'What for'], ['-XX:MaxRAMPercentage=70', 'heap relative to the container'], ['-Xms = -Xmx', 'server without growing'], ['-Xlog:gc*:file=…', 'always'], ['-XX:+HeapDumpOnOutOfMemoryError', 'evidence'], ['-XX:+ExitOnOutOfMemoryError', 'restart instead of half alive'], ['-XX:MaxMetaspaceSize', 'make class leaks visible'], ['-XX:MaxGCPauseMillis', 'only with a measured reason']] },
  ],
  code: { title: 'JAVA', name: 'GcLog.java', src: `import java.util.*;
import java.util.regex.*;

public class Main {
    record Pause(double at, String kind, String cause, int before, int after, int size, double ms) { }

    static final Pattern LINE = Pattern.compile(
        "\\\\[([\\\\d.]+)s\\\\].*GC\\\\(\\\\d+\\\\) Pause (\\\\w+)(?: \\\\((?:Normal|Mixed|Prepare Mixed|Concurrent Start)\\\\))? ?(?:\\\\((.+?)\\\\) )?(\\\\d+)M->(\\\\d+)M\\\\((\\\\d+)M\\\\) ([\\\\d.]+)ms");

    static List<Pause> parse(String log) {
        List<Pause> out = new ArrayList<>();
        for (String line : log.split("\\n")) {
            Matcher m = LINE.matcher(line);
            if (m.find()) out.add(new Pause(Double.parseDouble(m.group(1)), m.group(2), m.group(3), Integer.parseInt(m.group(4)),
                Integer.parseInt(m.group(5)), Integer.parseInt(m.group(6)), Double.parseDouble(m.group(7))));
        }
        return out;
    }

    public static void main(String[] args) {
        String log = """
            [10.000s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 1200M->410M(2048M) 6.200ms
            [11.000s][info][gc] GC(1) Pause Young (Concurrent Start) (G1 Humongous Allocation) 1310M->430M(2048M) 7.100ms
            [11.002s][info][gc] GC(2) Concurrent Mark Cycle
            [11.140s][info][gc] GC(2) Pause Remark 560M->560M(2048M) 2.300ms
            [11.170s][info][gc] GC(2) Concurrent Mark Cycle 168.000ms
            [12.000s][info][gc] GC(3) Pause Young (Mixed) (G1 Evacuation Pause) 1330M->380M(2048M) 9.400ms
            [20.000s][info][gc] GC(4) Pause Full (System.gc()) 1180M->350M(2048M) 810.000ms
            """;
        List<Pause> pauses = parse(log);
        for (Pause p : pauses)
            System.out.printf(Locale.ROOT, "%5.1f s  %-6s %4d → %4d MB  %7.1f ms  %s%n", p.at(), p.kind(), p.before(), p.after(), p.ms(), p.cause() == null ? "-" : p.cause());

        double stopped = pauses.stream().mapToDouble(Pause::ms).sum(), span = 10_000;
        System.out.printf(Locale.ROOT, "share of GC: %.1f %%, longest: %.0f ms%n", stopped / span * 100,
            pauses.stream().mapToDouble(Pause::ms).max().orElse(0));
        Pause a = pauses.get(0), b = pauses.get(1);
        System.out.printf(Locale.ROOT, "allocation rate: %.0f MB/s%n", (b.before() - a.after()) / (b.at() - a.at()));
        int live = pauses.stream().filter(p -> p.kind().equals("Full")).mapToInt(Pause::after).findFirst().orElse(0);
        System.out.println("living data: " + live + " MB → heap of " + 2 * live + " to " + 4 * live + " MB");
    }
}`, out: ` 10.0 s  Young  1200 →  410 MB      6.2 ms  G1 Evacuation Pause
 11.0 s  Young  1310 →  430 MB      7.1 ms  G1 Humongous Allocation
 11.1 s  Remark  560 →  560 MB      2.3 ms  -
 12.0 s  Young  1330 →  380 MB      9.4 ms  G1 Evacuation Pause
 20.0 s  Full   1180 →  350 MB    810.0 ms  System.gc()
share of GC: 8.4 %, longest: 810 ms
allocation rate: 900 MB/s
living data: 350 MB → heap of 700 to 1400 MB` },
  codes: [
    { title: 'SHELL', name: 'start.sh', src: `# everything a service needs
java -XX:MaxRAMPercentage=70 \\
     -Xlog:gc*,safepoint:file=/logs/gc.log:time,uptime,level,tags:filecount=5,filesize=20m \\
     -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps \\
     -XX:+ExitOnOutOfMemoryError \\
     -jar app.jar

# looking into the running process
jcmd <pid> GC.heap_info
jcmd <pid> VM.flags                                  # which options are really in force?
jcmd <pid> GC.class_histogram | head -20             # attention: triggers a full collection
jstat -gcutil <pid> 1000                             # occupancy in percent, every second
jcmd <pid> VM.log output=gc.log what=gc*=debug       # more detail without a restart` },
  ],
  quiz: [
    ['`Pause Full (G1 Compaction Pause) 3990M->3960M(4096M)`. What does it say?', ['Everything is all right', 'The pause target is too high', 'The heap is full of living data: leak or too small', 'The log is too detailed'], 2, 'A full collection has freed almost nothing.'],
    ['Living data 800 MB. Which maximum heap is a good start?', ['About 2.4 GB', '900 MB', '32 GB', '800 MB'], 0, 'Two to four times the living data.'],
    ['What do you change first if the share of GC time is too high and there is no leak?', ['MaxTenuringThreshold', 'The size of the card table', 'The collector', 'The largest source of allocation in the code, then the heap size'], 3, 'The greatest effects come first.'],
  ],
  cheat: ['-Xlog:gc*:file=gc.log:time,uptime,level,tags:filecount=5,filesize=20m', 'before->after(size) duration; “after” ≈ living data.', 'Figures: pauses, share (< 5 %), allocation rate, living data.', 'Heap = 2–4 × living data; servers: -Xms = -Xmx.', 'Container: MaxRAMPercentage=70; watch CPU throttling.', 'Order: cause, leak, code, heap, version, collector, options.', 'Always: GC log, heap dump, ExitOnOutOfMemoryError.'],
}),
};
