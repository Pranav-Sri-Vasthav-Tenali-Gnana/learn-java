import { lesson } from '../mk.js';
export default {
'class-file-format': lesson({
  min: 22,
  learn: ['Name the sections of a class file in their order', 'Read the constant pool and follow its references', 'Translate descriptors such as `([Ljava/lang/String;I)V`', 'Use `javap -v -p` with a purpose', 'Explain UnsupportedClassVersionError and `--release`', 'Say what is lost in the class file and what is kept'],
  met: ['Section', 'Content', 'Bytes'],
  boxes: [['head', 'Header', 'key', 'CAFEBABE, 65'], ['pool', 'Constant pool', 'db', '#1 … #63'], ['members', 'Fields, methods', 'code', 'descriptors'], ['attrs', 'Attributes', 'layers', 'Code, lines …']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HELLO.CLASS', c: ['CA FE BA BE', '00 00', '00 41 (65 = Java 21)', 'pool …'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Class file version 69.0, this runtime only recognizes up to 65.0”',
      p: ['A new library, the first start on the server, and then: `UnsupportedClassVersionError: com/acme/Tool has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0`. Whoever knows that 65 stands for Java 21 and 69 for Java 25 reads the solution out of the message at once.',
        'The `.class` file is the contract between the compiler and the JVM. Kotlin, Scala and Groovy produce the same format, which is why they can use Java libraries. Frameworks read it, change it and generate it. In this lesson we take a small file apart byte by byte, first with `javap`, then with a program of our own.'],
      c: ['key', 'Version number = Java version + 44. So 52 = 8, 61 = 17, 65 = 21, 69 = 25, 71 = 27.'], bad: ['head'], note: 'java.lang.UnsupportedClassVersionError: … class file version 69.0 … up to 65.0', m: ['header', 'major 69', '2'] },
    { tag: 'THEORY', n: 'Overview', h: 'Ten sections, always in the same order',
      p: ['A class file is a sequence of bytes without gaps, in big-endian order: magic number `CAFEBABE`, minor and major version, **constant pool**, access flags, this class, superclass, interfaces, fields, methods, attributes. There is no table of contents; if you want to get to the methods, you must first read through the pool, as its entries have different lengths.',
        'One file contains exactly **one** class, interface, enum, record or annotation. Nested and anonymous classes get files of their own: `Outer$Inner.class`, `Outer$1.class`. The order of methods has no meaning, and the file knows nothing of the names of other files; it refers to other classes only by **name**, as text. They are looked up when the program runs.'],
      c: ['key', 'Other classes appear only as names. Linking happens at run time, not in the compiler.'], on: ['head', 'pool', 'members', 'attrs'], f: [['head', 'pool', 'good', ''], ['pool', 'members', 'good', ''], ['members', 'attrs', 'good', '']], o: { mem: { c: ['magic · minor · major', 'constant pool', 'flags · this · super · interfaces', 'fields · methods · attributes'], hl: [1] } }, note: 'javap -v -p Hello.class', m: ['all', '10 sections', '1121'] },
    { tag: 'CONCEPT', n: 'Version', h: 'major, minor and `--release`',
      p: ['The major version says which JVM is needed at least. A JVM runs all older files, down to 45 (Java 1.1), but no newer ones. Minor is normally 0. If it is 65535, the class was compiled with preview features: then it runs only on exactly this major version, and only with `--enable-preview`.',
        'Compile for an older server with `javac --release 21`. That sets the version **and** checks against the library of Java 21, so `List.getFirst()` is accepted and an API from 22 is not. The old pair `-source 21 -target 21` only sets the version: the code compiles with newer methods and fails on the server with a `NoSuchMethodError`. In Maven: `<maven.compiler.release>21</maven.compiler.release>`.'],
      c: ['warn', '`-target` without the right library is a trap. Always use `--release`.'], on: ['head'], o: { mem: { c: ['CA FE BA BE', 'minor 0 (65535 = preview)', 'major 65 = Java 21'], hl: [2] } }, note: 'javac --release 21 Tool.java', m: ['header', '65.0', '8'],
      table: [['major', 'Java', 'major', 'Java'], ['52', '8', '65', '21 LTS'], ['55', '11', '69', '25 LTS'], ['61', '17', '70', '26'], ['64', '20', '71', '27']] },
    { tag: 'CONCEPT', n: 'Constant pool', h: 'The table to which everything refers',
      p: ['The constant pool is a numbered list, starting at 1, of everything that has a name or is a constant: texts, class names, references to fields and methods, large numbers. Instructions and headers contain only the two-byte number. If `System.out` occurs a hundred times, its entry exists once. So the pool is at the same time dictionary and compression.',
        'The entries refer to each other. `Methodref #32` = class `#33` + name and type `#34`; `#33` points to the text `java/io/PrintStream`, `#34` to `println` and `(Ljava/lang/String;)V`. At the end there are always `Utf8` entries. `long` and `double` occupy **two** numbers, a historical oddity which the authors themselves regret in the specification.'],
      c: ['key', 'Everything is a number into the pool. javap resolves them in the comment behind //.'], on: ['pool'], o: { mem: { c: ['#32 Methodref #33.#34', '#33 Class #35 → java/io/PrintStream', '#34 NameAndType #36:#27', '#36 println   #27 (Ljava/lang/String;)V'], hl: [0] } }, note: '#32 = Methodref  #33.#34   // java/io/PrintStream.println:(Ljava/lang/String;)V', m: ['pool', '63 entries', 'the largest part'] },
    { tag: 'CONCEPT', n: 'Descriptors', h: 'Types in short form',
      p: ['Types are written as compact text: `I` int, `J` long (as `L` is taken), `Z` boolean (as `B` is byte), `C` char, `S` short, `F` float, `D` double, `V` void. Classes: `Ljava/lang/String;` with `L` in front, slashes, and a semicolon at the end. Arrays have a `[` per dimension: `[[I` is `int[][]`.',
        'A method descriptor has the parameters in brackets, then the return type: `int find(String s, long[] a)` is `(Ljava/lang/String;[J)I`. In the JVM a method is identified by **name plus descriptor**, including the return type. The language forbids two methods which differ only in the return type; the JVM allows it, and the compiler uses this for bridge methods with generics.'],
      c: ['tip', 'You meet descriptors in error messages: NoSuchMethodError: \'void a.B.f(int)\' means that exactly this combination is missing.'], on: ['members', 'pool'], o: { mem: { c: ['I J Z B C S F D V', 'Ljava/lang/String;', '[[I = int[][]', '(Ljava/lang/String;[J)I'], hl: [3] } }, note: 'int find(String s, long[] a)  →  find:(Ljava/lang/String;[J)I', m: ['method', 'descriptor', '-'] },
    { tag: 'CODE', n: 'javap', h: 'Reading a class file without a hex editor',
      p: ['`javap Hello` shows the public signatures. `-p` adds private members, `-c` the bytecode, `-v` everything: version, pool, flags, line numbers. `-s` prints the descriptors, which you need for JNI. It also reads from jars: `javap -cp lib.jar -p com.acme.Tool`, and from the JDK: `javap -c java.util.ArrayList`.',
        'Three everyday questions for it: For which Java version was this library built (`-v | findstr major`, on Linux `grep major`)? Which signature does the method really have in **this** jar? What has the compiler made of my `switch`, my `record`, my lambda? So `javap` is not a tool for specialists, but the quickest way to the truth about a jar.'],
      c: ['tip', 'NoSuchMethodError in production? javap on the jar which is really there ends the guessing.'], on: ['members', 'attrs'], o: { mem: { c: ['javap -p      members, private too', 'javap -c      bytecode', 'javap -s      descriptors', 'javap -v      everything'], hl: [3] } }, note: 'javap -v -cp tool.jar com.acme.Tool | findstr "major"', m: ['-v', 'everything', '-'] },
    { tag: 'CONCEPT', n: 'Flags', h: 'Access flags, and what the compiler adds',
      p: ['Modifiers are bits: `0x0001` public, `0x0002` private, `0x0008` static, `0x0010` final, `0x0400` abstract. `public static` is `0x0009`. Some have no keyword: `ACC_SYNTHETIC` (0x1000) marks what the compiler invented, such as the method of a lambda; `ACC_BRIDGE` a bridge method. `ACC_SUPER` is set on every class and is a remnant from 1996.',
        'The compiler writes more than you do. Each class without a constructor gets `<init>()V`. All static initializers become one method `<clinit>()V`. An enum contains `values`, `valueOf` and the array `$VALUES`; a record its constructor, accessors, `toString`, `hashCode` and `equals`. The angle brackets are intended: no Java method can be called that.'],
      c: ['key', '<init> = constructor, <clinit> = static initializer. In every stack trace you meet them.'], on: ['members'], o: { mem: { c: ['0x0009 = public static', '<init>  constructor', '<clinit> static { … }', 'lambda$main$0 (synthetic)'], hl: [1, 2] } }, note: 'flags: (0x0009) ACC_PUBLIC, ACC_STATIC', m: ['methods', 'flags', '2 each'] },
    { tag: 'CONCEPT', n: 'Attributes', h: 'The extensible part',
      p: ['Everything that did not fit into the first version hangs on a class, field, method or code block as an **attribute**: a name, a length, data. The JVM skips attributes it does not know. This is how the format has grown since 1996 without breaking. The most important is `Code`: maximum stack depth, number of local variables, the instructions, and the exception table.',
        'Others: `LineNumberTable` (line numbers for stack traces), `LocalVariableTable` (names of variables, only with `-g`), `ConstantValue` (value of a `static final` constant), `Signature` (generic types), `BootstrapMethods` (for `invokedynamic`), `Record`, `PermittedSubclasses`, `NestMembers`, `RuntimeVisibleAnnotations`.'],
      c: ['key', 'Attributes are the reason why records and sealed classes could be added without a new format.'], on: ['attrs'], o: { mem: { c: ['Code: stack=2, locals=2, instructions', 'LineNumberTable', 'Signature: Ljava/util/List<Ljava/lang/String;>;', 'PermittedSubclasses …'], hl: [0] } }, note: 'Code: stack=2, locals=2, args_size=2', m: ['attributes', 'Code, Signature …', 'length given'] },
    { tag: 'THEORY', n: 'What is lost', h: 'Erasure, names, comments',
      p: ['Generic types are erased in the **code**: `List<String>` is `List` in the descriptor, and a `checkcast` is added when reading. But declarations are kept in the `Signature` attribute: the compiler needs them when you use a library, and reflection can read them. That is why Jackson’s `TypeReference` works with a subclass, and why it cannot find out the type argument of a local variable.',
        'Local variable names disappear without `-g`, parameter names without `-parameters`. Spring and JPA need parameter names, so Spring Boot turns on `-parameters` in the build. Comments, formatting and the retention level `SOURCE` (`@Override`) are gone as well. Decompilers rebuild a remarkably good source from the rest, so a class file does not hide any secrets.'],
      c: ['warn', 'Passwords and keys in the code can be read from the constant pool with javap.'], on: ['attrs'], bad: ['members'], o: { mem: { c: ['kept: names of members, Signature, RUNTIME annotations', 'optional: -g, -parameters', 'lost: comments, @Override, type arguments of locals'], hl: [2] } }, note: 'descriptor: ()Ljava/util/List;   Signature: ()Ljava/util/List<Ljava/lang/String;>;', m: ['Signature', 'declarations', '-'] },
    { tag: 'PROBLEM', n: 'Copied constants', h: 'A changed constant, and nobody notices',
      p: ['`class Limits { public static final int MAX = 100; }` lives in library A; B uses `Limits.MAX`. Compile-time constants are **copied** into the class file of the user: B contains `bipush 100` and no reference to `Limits` at all. If A is changed to 200 and only A is replaced, B goes on working with 100. No error, no warning.',
        'This concerns `static final` fields of primitive types and `String` whose value is a constant expression. If a value may change, hide it behind a method `max()`, or initialize it so that it is no compile-time constant, such as `Integer.valueOf(100)`. With a complete rebuild of everything the problem does not arise; with libraries that are delivered separately it does.'],
      c: ['warn', 'public static final constants are part of every user’s class file. Change them only with a recompilation of all.'], bad: ['pool'], on: ['attrs'], o: { mem: { c: ['A: MAX, ConstantValue: 100 → 200', 'B: bipush 100   ← copied at compile time'], hl: [1] } }, note: 'B.class: bipush 100   // no Fieldref to Limits.MAX', m: ['ConstantValue', '100', '-'] },
    { tag: 'CASE', n: 'Binary compatibility', h: 'NoSuchMethodError after “only a small change”',
      p: ['A library changes `void log(Object o)` to `void log(Object... o)`. Source code which calls `log(x)` still compiles. But the already compiled application contains a reference to `log:(Ljava/lang/Object;)V`, and this descriptor no longer exists: `NoSuchMethodError`. The same with `int` → `long` as a return type, or `ArrayList` → `List` as a parameter.',
        'So there are two kinds of compatibility. **Source** compatible: recompiling works. **Binary** compatible: the old class file works without recompiling. Adding methods, classes, and default methods to interfaces is mostly harmless; changing a descriptor never is. In projects with several versions of a library on the class path this is the most frequent cause of `NoSuchMethodError`; tools such as japicmp or revapi check it in the build.'],
      c: ['key', 'Name + descriptor = identity of a method. Change a type in it, and for the JVM it is another method.'], bad: ['members'], on: ['pool'], f: [['pool', 'members', 'bad', 'not found']], o: { mem: { c: ['app:  Methodref log:(Ljava/lang/Object;)V', 'lib 2: log:([Ljava/lang/Object;)V', '→ NoSuchMethodError'], hl: [2] } }, note: 'mvn dependency:tree -Dincludes=com.acme:log', m: ['Methodref', 'old descriptor', '-'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about class files',
      p: ['“What is in a class file?” Version, constant pool, flags, fields, methods, attributes. “What does CAFEBABE mean?” The magic number by which the JVM recognises the format. “How does platform independence come about?” The file contains instructions for an abstract machine, with a fixed byte order and fixed sizes; every JVM translates them for its processor.',
        '“Can I run Java 21 classes on 17?” No, only upwards. “How do I find out for which version a jar was compiled?” `javap -v`, `major`. “What is a multi-release jar?” Versions of a class for newer Java in `META-INF/versions/21/`. “How large can a method be?” 65 535 bytes of bytecode, else “code too large”: this is sometimes hit by generated code.'],
      c: ['tip', 'Remember the limits: method 64 KB, pool 65 535 entries, 255 parameters.'], on: ['head', 'pool', 'members', 'attrs'], note: 'error: code too large', m: ['all', '-', '≤ 64 KB per method'], hub: [['py', 'bytecode']] },
    { tag: 'RECAP', n: 'Rule table', h: 'The class file in one table',
      p: ['Four ideas are enough: the version decides who may run it, the pool holds all names, descriptors identify methods, attributes extend the format. With `javap` you can check each of them in a minute.',
        'What is still missing is the inside of the `Code` attribute. The next lesson executes it: a stack machine with about two hundred instructions, five ways to call a method, and `invokedynamic`.'],
      c: ['key', 'If in doubt about a jar, ask the class file, not the documentation.'], on: ['head', 'pool', 'members', 'attrs'], note: 'javap -v -p', m: ['all', '-', '-'],
      table: [['Error or question', 'Look at'], ['UnsupportedClassVersionError', 'major version, --release'], ['NoSuchMethodError', 'descriptor in the jar really used'], ['Old value of a constant', 'copied ConstantValue, recompile'], ['Parameter names missing (arg0)', '-parameters'], ['No line numbers in the trace', 'LineNumberTable, -g:none'], ['Which type arguments?', 'Signature attribute']] },
  ],
  code: { title: 'JAVA', name: 'MiniJavap.java', noviz: true, src: `import java.io.*;
import java.util.*;

public class Main {
    static final int LIMIT = 100;
    static long find(String s, int[] a) { return s.length() + a.length; }

    public static void main(String[] args) throws IOException {
        try (DataInputStream in = new DataInputStream(new BufferedInputStream(Main.class.getResourceAsStream("Main.class")))) {
            System.out.println("magic   " + Integer.toHexString(in.readInt()).toUpperCase());
            in.readUnsignedShort();                                         // minor
            int major = in.readUnsignedShort();
            System.out.println("version " + major + " = Java " + (major - 44));

            int count = in.readUnsignedShort();                             // constant pool: 1 .. count - 1
            String[] utf8 = new String[count];
            int[] classAt = new int[count];
            Map<String, Integer> kinds = new TreeMap<>();
            for (int i = 1; i < count; i++) {
                int tag = in.readUnsignedByte();
                String kind = switch (tag) {
                    case 1 -> { utf8[i] = in.readUTF(); yield "Utf8"; }
                    case 3, 4 -> { in.readInt(); yield "Integer/Float"; }
                    case 5, 6 -> { in.readLong(); i++; yield "Long/Double"; }   // takes two numbers!
                    case 7 -> { classAt[i] = in.readUnsignedShort(); yield "Class"; }
                    case 8 -> { in.readUnsignedShort(); yield "String"; }
                    case 9, 10, 11 -> { in.readInt(); yield "Field/Method"; }
                    case 12 -> { in.readInt(); yield "NameAndType"; }
                    case 15 -> { in.readUnsignedByte(); in.readUnsignedShort(); yield "MethodHandle"; }
                    case 16 -> { in.readUnsignedShort(); yield "MethodType"; }
                    case 17, 18 -> { in.readInt(); yield "Dynamic"; }
                    default -> throw new IOException("tag " + tag);
                };
                kinds.merge(kind, 1, Integer::sum);
            }
            System.out.println("pool has Utf8, Class, Field/Method: " + kinds.keySet().containsAll(List.of("Utf8", "Class", "Field/Method")));

            System.out.println("flags   0x" + Integer.toHexString(in.readUnsignedShort()));
            System.out.println("this    " + utf8[classAt[in.readUnsignedShort()]]);
            System.out.println("super   " + utf8[classAt[in.readUnsignedShort()]]);
            in.skipBytes(2 * in.readUnsignedShort());                       // interfaces

            for (String what : List.of("field", "method"))
                for (int n = in.readUnsignedShort(); n > 0; n--) {
                    int flags = in.readUnsignedShort();
                    String name = utf8[in.readUnsignedShort()], desc = utf8[in.readUnsignedShort()];
                    List<String> attrs = new ArrayList<>();
                    for (int a = in.readUnsignedShort(); a > 0; a--) { attrs.add(utf8[in.readUnsignedShort()]); in.skipNBytes(in.readInt()); }
                    System.out.printf("%-6s  0x%04x %s %s %s%n", what, flags, name, desc, attrs);
                }
        }
    }
}`, out: `magic   CAFEBABE
version 65 = Java 21
pool has Utf8, Class, Field/Method: true
flags   0x21
this    Main
super   java/lang/Object
field   0x0018 LIMIT I [ConstantValue]
method  0x0001 <init> ()V [Code]
method  0x0008 find (Ljava/lang/String;[I)J [Code]
method  0x0009 main ([Ljava/lang/String;)V [Code, Exceptions]` },
  codes: [
    { title: 'JAVA', name: 'Descriptors.java', src: `import java.lang.invoke.MethodType;
import java.util.*;

public class Main {
    record Pair<A>(A a, List<String> names) { }

    public static void main(String[] args) throws Exception {
        for (Class<?> c : List.of(int.class, long.class, boolean.class, void.class, String.class, int[][].class, String[].class))
            System.out.println(c.getSimpleName() + " → " + c.descriptorString());

        MethodType find = MethodType.methodType(int.class, String.class, long[].class);
        System.out.println(find.toMethodDescriptorString());
        System.out.println(MethodType.fromMethodDescriptorString("(Ljava/util/List;[[D)V", null));

        // the code forgets type arguments, the declaration keeps them
        var names = Pair.class.getDeclaredMethod("names");
        System.out.println(names.getReturnType().getSimpleName() + " / " + names.getGenericReturnType());
        System.out.println(Pair.class.getDeclaredMethod("a").getReturnType().getSimpleName());
    }
}`, out: `int → I
long → J
boolean → Z
void → V
String → Ljava/lang/String;
int[][] → [[I
String[] → [Ljava/lang/String;
(Ljava/lang/String;[J)I
(List,double[][])void
List / java.util.List<java.lang.String>
Object` },
    { title: 'SHELL', name: 'javap', src: `javac --release 21 Hello.java
javap -v -p Hello.class

#   major version: 65
#   flags: (0x0021) ACC_PUBLIC, ACC_SUPER
#   this_class: #8         // Hello
# Constant pool:
#    #1 = Methodref   #2.#3      // java/lang/Object."<init>":()V
#    #7 = Fieldref    #8.#9      // Hello.name:Ljava/lang/String;
#   #32 = Methodref   #33.#34    // java/io/PrintStream.println:(Ljava/lang/String;)V
# {
#   int twice(int);
#     descriptor: (I)I
#     Code:
#       stack=2, locals=2, args_size=2
#          0: iload_1
#          1: iconst_2
#          2: imul
#          3: bipush   100       // MAX was copied, no reference to the field
#          5: iadd
#          6: ireturn` },
  ],
  quiz: [
    ['`UnsupportedClassVersionError: class file version 69.0 … up to 65.0`. What is the matter?', ['The file is damaged', 'It was compiled for Java 25 and runs on Java 21', 'Too little memory', 'A missing library'], 1, 'Version = Java + 44.'],
    ['Which method has the descriptor `([IJ)Z`?', ['int f(long j)', 'long f(int[] a)', 'void f(int i, long j)', 'boolean f(int[] a, long j)'], 3, '[I = int[], J = long, Z = boolean.'],
    ['A library changes the parameter type from `ArrayList` to `List`. The application is not recompiled. Result?', ['NoSuchMethodError', 'It works', 'ClassCastException', 'A warning'], 0, 'The reference contains the old descriptor.'],
  ],
  cheat: ['CAFEBABE, minor, major = Java + 44 (52=8, 61=17, 65=21, 69=25).', 'Everything refers to the constant pool by number.', 'I J Z B C S F D V, Lname;, [ per dimension.', 'Method identity = name + descriptor with the return type.', '<init> constructor, <clinit> static initializer.', 'Constants (static final) are copied into the user’s class.', 'javap -v -p shows everything; --release instead of -target.'],
}),
'bytecode-instructions': lesson({
  min: 25,
  learn: ['Execute a small method by hand with operand stack and locals', 'Read the prefixes and families of instructions', 'Tell the five invoke instructions apart', 'Explain what invokedynamic does for lambdas and strings', 'See what the compiler makes of switch, boxing, try/finally and synchronized', 'Judge which conclusions about speed bytecode permits'],
  met: ['Instruction', 'Stack', 'Locals'],
  boxes: [['code', 'Bytecode', 'code', 'iload_1'], ['stack', 'Operand stack', 'layers', 'top on the right'], ['locals', 'Local variables', 'grid', '0 this · 1 n'], ['pool', 'Constant pool', 'db', '#7, #28']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FRAME OF TWICE(21)', c: ['locals: this, 21', 'stack: empty'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why can `i = i++` leave i unchanged?',
      p: ['`int i = 5; i = i++; System.out.println(i);` prints 5. The explanation with “first use, then increase” leaves a doubt. The bytecode settles it in three lines: `iload_1` puts 5 on the stack, `iinc 1, 1` increases the variable to 6, `istore_1` writes the 5 from the stack back. No magic, only an order.',
        'The bytecode is the language the JVM really understands. Whoever can read it roughly, answers questions about boxing, string concatenation, lambdas, `finally` and `switch` by looking instead of believing. You need not learn 200 instructions: about twenty families, and one picture of how they work together.'],
      c: ['key', 'The JVM is a stack machine: instructions take their operands from the stack and put the result back.'], on: ['code', 'stack', 'locals'], o: { mem: { c: ['iload_1   stack: 5      i = 5', 'iinc 1,1  stack: 5      i = 6', 'istore_1  stack: –      i = 5'], hl: [2] } }, note: 'i = i++   →   iload_1 · iinc 1, 1 · istore_1', m: ['iinc', '5', 'i = 6'] },
    { tag: 'THEORY', n: 'The frame', h: 'Locals and operand stack',
      p: ['Each method call gets a **frame** with two areas. The **local variables** are numbered slots: for instance methods slot 0 is `this`, then come the parameters, then the variables. `long` and `double` take two slots. The **operand stack** is the desk: there, values are put down for the next instruction. The maximum size of both is fixed by the compiler and stands in the class file: `stack=2, locals=2`.',
        'Calling a method passes the arguments over the stack: the caller pushes them, the JVM makes them the first local variables of the new frame. The return value lies on the caller’s stack afterwards. Registers, as in real processors, do not exist; only the JIT compiler maps the slots to registers. That keeps bytecode independent of the processor and short.'],
      c: ['key', 'Slots for names, stack for intermediate results. Every expression is a sequence of push, compute, store.'], on: ['stack', 'locals'], o: { mem: { c: ['slot 0: this', 'slot 1: n', 'stack: at most 2 values'], hl: [2] } }, note: 'int twice(int n)   stack=2, locals=2, args_size=2', m: ['-', 'max 2', 'this, n'], hub: [['py', 'bytecode']] },
    { tag: 'CODE', n: 'Step by step', h: '`return n * 2 + 100`, executed by hand',
      p: ['`iload_1`: push slot 1, stack `[21]`. `iconst_2`: push the constant 2, stack `[21, 2]`. `imul`: take two, push the product, `[42]`. `bipush 100`: `[42, 100]`. `iadd`: `[142]`. `ireturn`: return the top value. Six instructions, seven bytes. The order is that of a pocket calculator with postfix notation: first the numbers, then the operation.',
        'The compiler does not optimize much. Constant expressions such as `60 * 60` are computed, dead branches behind `if (false)` left out. Everything else, such as pulling code out of loops or inlining, is left to the JIT, which at run time knows what is executed often. So the bytecode looks rather clumsy, and that is intended.'],
      c: ['tip', 'Write the stack next to each line once, for one method. After that you can read any bytecode.'], on: ['code', 'stack'], o: { mem: { c: ['iload_1    [21]', 'iconst_2   [21, 2]', 'imul       [42]', 'bipush 100 [42, 100]', 'iadd       [142]'], hl: [4] } }, note: 'iload_1 · iconst_2 · imul · bipush 100 · iadd · ireturn', m: ['iadd', '142', 'n = 21'] },
    { tag: 'CONCEPT', n: 'Families', h: 'The first letter is the type',
      p: ['`i` int, `l` long, `f` float, `d` double, `a` reference (address). So `iload`, `lload`, `aload` do the same for different types. `byte`, `short`, `char` and `boolean` have no arithmetic of their own: they are calculated as `int`. That is why `byte b = a + c` needs a cast, and why a `boolean` on the stack is simply 0 or 1.',
        'The families: **load/store** between slot and stack, **constants** (`iconst`, `bipush`, `sipush`, `ldc` from the pool), **arithmetic** (`iadd`, `imul`), **conversion** (`i2l`, `d2i`), **objects** (`new`, `getfield`, `putfield`, `checkcast`, `instanceof`), **arrays** (`iaload`, `aastore`, `arraylength`), **stack** (`dup`, `pop`), **jumps** (`if_icmpge`, `goto`), **calls** and **return**.'],
      c: ['key', 'a = reference, i = int, l = long, d = double, f = float. The rest can be guessed.'], on: ['code'], note: 'aload_0 · getfield #7 · areturn   →   return this.name;', m: ['families', '-', '-'],
      table: [['Family', 'Examples', 'Effect on the stack'], ['load / store', 'iload_1, astore_2', 'push / pop'], ['constants', 'iconst_2, bipush 100, ldc "x"', 'push'], ['arithmetic', 'iadd, ldiv, dmul', '2 pop, 1 push'], ['fields', 'getfield, putstatic', 'object → value'], ['jumps', 'ifeq, if_icmpge, goto', 'condition pop'], ['calls', 'invokevirtual …', 'arguments → result']] },
    { tag: 'CONCEPT', n: 'Creating an object', h: '`new` and the constructor are two steps',
      p: ['`new Hello("Asha")` becomes four instructions: `new #8` reserves memory and pushes a reference to an object whose fields are all 0. `dup` doubles the reference, as two are needed. `ldc "Asha"` pushes the argument. `invokespecial <init>` runs the constructor and uses up one reference and the argument. The other one remains as the result of the expression.',
        'So there is a moment in which an object exists, but its constructor has not run yet. The verifier makes sure that nobody uses such an uninitialized object. But between threads this distinction has consequences: without synchronization, another thread can see the reference **before** the fields, the well-known problem with double-checked locking.'],
      c: ['key', 'new = memory with zeros; <init> = your constructor. Between them lies the half-finished object.'], on: ['code', 'stack', 'pool'], o: { mem: { c: ['new #8            [ref]', 'dup               [ref, ref]', 'ldc "Asha"        [ref, ref, "Asha"]', 'invokespecial     [ref]'], hl: [3] } }, note: 'new #8 · dup · ldc #23 · invokespecial #25 <init>', m: ['invokespecial', 'ref', '-'] },
    { tag: 'THEORY', n: 'Five invokes', h: 'How a method is called',
      p: ['`invokestatic`: static method, the target is fixed. `invokespecial`: constructor and `super.m()`, fixed as well. `invokevirtual`: normal instance method; the JVM looks into the **vtable** of the class of the object, at a fixed index. `invokeinterface`: method of an interface; the position differs from class to class, so it has to be searched (itable). `invokedynamic`: the target is determined by a piece of Java code at the first execution.',
        'Virtual calls are the normal case, and yet not slow: the JIT notes which classes occur at each place. If it is always the same (**monomorphic**), it inlines the method and checks only the type. With two it still works well; from three on (**megamorphic**) a real lookup remains. So there is no reason to make methods `static` or `final` for speed.'],
      c: ['tip', 'In a call: static and special are fixed, virtual and interface depend on the object, dynamic decides itself.'], on: ['code', 'pool'], note: 'invokevirtual #28   // Method greet:()Ljava/lang/String;', m: ['invoke…', 'object, arguments', '-'],
      table: [['Instruction', 'Source', 'Target chosen by'], ['invokestatic', 'Math.max(a, b)', 'compiler'], ['invokespecial', 'new X(), super.m()', 'compiler'], ['invokevirtual', 'obj.m()', 'class of the object (vtable)'], ['invokeinterface', 'list.size()', 'class of the object (itable)'], ['invokedynamic', 'lambda, "a" + b', 'bootstrap method, once']] },
    { tag: 'CONCEPT', n: 'invokedynamic', h: 'Deciding at the first call how to call',
      p: ['For a lambda the compiler does not write a class. It creates a private method with the body, `lambda$main$0`, and an `invokedynamic` at the place of use. At the **first** execution the JVM calls the bootstrap method `LambdaMetafactory.metafactory`, which generates a small class and returns a `CallSite`. This stays linked to the place; from then on it is a normal, inlinable call.',
        'The advantage: the decision lies in the library and not in your class files. Since Java 9, `"Hi " + name` is an `invokedynamic` too, to `StringConcatFactory`. If a later JDK finds a faster way, all classes profit without being compiled again. Records (`ObjectMethods`) and pattern `switch` (`SwitchBootstraps`) work the same way.'],
      c: ['key', 'indy = the compiler writes what is wanted, the library decides at the first call how.'], v: 'Java 7; lambdas 8, strings 9', on: ['code', 'pool'], f: [['code', 'pool', 'good', 'bootstrap, once']], o: { mem: { c: ['1st call: LambdaMetafactory → CallSite', 'linked to this place', '2nd call: directly'], hl: [0] } }, note: 'invokedynamic #13, 0   // makeConcatWithConstants:(Ljava/lang/String;)Ljava/lang/String;', m: ['invokedynamic', 'arguments', '-'] },
    { tag: 'CODE', n: 'Loops and switch', h: 'All control flow is made of jumps',
      p: ['There is no `for` and no `while`, only conditional and unconditional jumps. A for-each loop over an array becomes an index variable, `arraylength`, `if_icmpge` to the end, and `goto` to the start. Over a list, it becomes calls of `iterator()`, `hasNext()` and `next()`, plus a `checkcast`. That is the reason for a `ConcurrentModificationException` in a loop in which no iterator is visible.',
        'A `switch` on `int` becomes `tableswitch` if the values are close together: an array of jump targets, one access. With gaps it becomes `lookupswitch`: a sorted list. A `switch` on `String` first jumps by `hashCode`, then compares with `equals`. On an `enum` it goes through a small table, with patterns through `invokedynamic`.'],
      c: ['tip', 'A for-each over a list is an iterator in disguise, also in the bytecode.'], on: ['code'], o: { mem: { c: ['dense values → tableswitch (index)', 'gaps → lookupswitch (search)', 'String → hashCode, then equals'], hl: [0] } }, note: 'if_icmpge 22 · … · iinc 4, 1 · goto 8', m: ['goto', '-', 'index'] },
    { tag: 'PROBLEM', n: 'Hidden calls', h: 'What the source does not show',
      p: ['`Long sum = 0L; for (int i = 0; i < n; i++) sum += i;`. In the bytecode you find, in each round: `Long.longValue`, `i2l`, `ladd`, `Long.valueOf`. One object per round. With `long sum` all that is gone. Autoboxing is convenient, but invisible; `javap -c` makes it visible. Look for `valueOf` inside loops.',
        '`try/finally`: the compiler **copies** the finally block to each exit, normal and exceptional. `synchronized` becomes `monitorenter` and two times `monitorexit`, once for the normal end and once in an exception handler, so that the lock is released in any case. And casts from generics appear as `checkcast`: there the `ClassCastException` of heap pollution is thrown, far away from its cause.'],
      c: ['warn', 'Look for Integer.valueOf / Long.valueOf within loops: each is potentially one object.'], bad: ['code'], o: { mem: { c: ['aload sum · longValue', 'iload i · i2l · ladd', 'Long.valueOf ← new object', 'astore sum'], hl: [2] } }, note: 'invokestatic java/lang/Long.valueOf:(J)Ljava/lang/Long;', m: ['valueOf', 'Long', 'sum'] },
    { tag: 'CONCEPT', n: 'Exceptions', h: 'A table instead of instructions',
      p: ['A `try` costs nothing as long as nothing is thrown: there is no instruction for it. Next to the code stands the **exception table**: from, to, target, type. If an exception is thrown at position 12, the JVM searches for the first line that covers 12 and matches the type, empties the operand stack, pushes the exception, and continues at the target. If there is none, the frame is dropped and the search goes on in the caller.',
        'That is why the order of the `catch` blocks matters. `finally` has an entry with type “any”. The expensive part of exceptions is filling in the stack trace on creation, not the mechanism of throwing. `return` in `finally` replaces the stored return value or the exception; the bytecode shows this simply as a second `ireturn` without `athrow`.'],
      c: ['key', 'try is free, throw is not. The table is only read when something is thrown.'], on: ['code'], o: { mem: { c: ['from 0 to 8 target 11 java/io/IOException', 'from 0 to 15 target 20 any'], hl: [1] } }, note: 'Exception table:  from  to  target  type', m: ['athrow', 'only the exception', 'kept'] },
    { tag: 'THEORY', n: 'Verifier', h: 'Why manipulated bytecode cannot crash the JVM',
      p: ['Before a class runs, the **verifier** checks each method: does every instruction find the right types on the stack? Is the stack equally high at a place which is reached by two ways? Does a jump lead to the start of an instruction? Are `final` and `private` respected? A `StackMapTable`, written by the compiler, contains the types at the jump targets, so that one pass is enough.',
        'If something is wrong: `VerifyError`. In ordinary projects you see it when a tool has generated or changed bytecode: agents, mocking libraries or obfuscators that do not know the new Java version. So update the tool, for example ByteBuddy or ASM, before looking for the error in your code. Classes of the JDK itself are trusted and skipped by default.'],
      c: ['tip', 'VerifyError = some tool has written wrong bytecode. Look for agents and old versions of ASM.'], on: ['stack', 'code'], o: { mem: { c: ['type on the stack right?', 'same height on both ways?', 'jump target valid?'], hl: [0] } }, note: 'java.lang.VerifyError: Bad type on operand stack', m: ['check', 'types', 'types'] },
    { tag: 'TRADE-OFF', n: 'Speed', h: 'What bytecode says about speed, and what not',
      p: ['Bytecode is the input of the JIT, not what the processor executes. Fewer instructions do not mean faster: the JIT inlines, removes dead code, unrolls loops and uses vector instructions. `i++` and `i += 1` give the same bytecode, and `++i` as a statement as well; so stop discussing them. The questions about microseconds are answered by JMH, not by `javap`.',
        'What bytecode does tell reliably: how many **calls** and **allocations** your source contains without your noticing, such as boxing, varargs arrays, iterators, capturing lambdas. And the size: methods above 325 bytes are inlined less readily, even if they are hot, and above 8000 bytes they are not compiled at all by default. Long generated methods thus stay slow.'],
      c: ['warn', 'Optimise by measurement. Bytecode explains results, it does not predict them.'], on: ['code'], note: '-XX:FreqInlineSize=325   ·   -XX:-DontCompileHugeMethods (8000 bytes)', m: ['any', '-', '-'],
      table: [['Question', 'Answered by'], ['Is something boxed here?', 'javap -c'], ['Which method is called?', 'javap -c'], ['Does it allocate in the end?', 'JFR, allocation profiler'], ['Which version is faster?', 'JMH'], ['Was it inlined?', '-XX:+PrintInlining']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about bytecode',
      p: ['“What happens to a lambda?” A private method plus `invokedynamic`; no anonymous class. “Is string concatenation with `+` slow?” No, one expression is one efficient call; only `s += x` in a loop creates a new string in each round. “What is the difference between invokevirtual and invokeinterface?” Fixed index against a search; hardly measurable after the JIT.',
        '“Why a stack machine?” Short code, a simple compiler, independence from registers. “What is the JVM doing with the bytecode?” First interpreting, then compiling hot methods with C1 and C2. “What is `<clinit>`?” The static initializer, executed once under a lock. “Can bytecode do things Java cannot?” Yes: methods that differ only in the return type, or `goto`.'],
      c: ['key', 'Explain with the instruction at hand: “that is an invokedynamic to LambdaMetafactory”.'], on: ['code', 'stack', 'locals', 'pool'], note: 'javap -c -p Main', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Bytecode in one table',
      p: ['Locals and stack, letters for types, five ways to call, jumps for everything else. This is enough to read the output of `javap -c` for your own methods.',
        'So far the class file was simply there. The next lesson asks how it gets into the JVM: when a class is loaded, linked and initialized, and why this happens only at the last moment.'],
      c: ['key', 'If you argue about what the compiler does: javap -c, ten seconds, end of the argument.'], on: ['code', 'stack', 'locals', 'pool'], note: 'push · compute · store', m: ['all', '-', '-'],
      table: [['Source', 'Bytecode'], ['new X(a)', 'new, dup, push a, invokespecial <init>'], ['a + b (String)', 'invokedynamic makeConcatWithConstants'], ['x -> …', 'invokedynamic metafactory + lambda$…'], ['Integer i = 5', 'iconst_5, Integer.valueOf'], ['for (T t : list)', 'iterator, hasNext, next, checkcast'], ['synchronized (o)', 'monitorenter, 2 × monitorexit'], ['try / catch', 'exception table'], ['switch (dense int)', 'tableswitch']] },
  ],
  code: { title: 'JAVA', name: 'StackMachine.java', src: `import java.util.*;

// A tiny interpreter for the instructions of this lesson: exactly what the JVM does before the JIT takes over.
public class Main {
    static int run(String program, int... args) {
        String[] code = program.split("; *");
        int[] locals = Arrays.copyOf(args, 4);
        Deque<Integer> stack = new ArrayDeque<>();
        for (int pc = 0; ; pc++) {
            String[] in = code[pc].split(" ");
            int x = in.length > 1 ? Integer.parseInt(in[1]) : 0;
            switch (in[0]) {
                case "iload" -> stack.push(locals[x]);
                case "istore" -> locals[x] = stack.pop();
                case "push" -> stack.push(x);
                case "iadd" -> stack.push(stack.pop() + stack.pop());
                case "imul" -> stack.push(stack.pop() * stack.pop());
                case "iinc" -> locals[x] += Integer.parseInt(in[2]);
                case "goto" -> pc = x - 1;
                case "if_icmpge" -> { int b = stack.pop(), a = stack.pop(); if (a >= b) pc = x - 1; }
                case "ireturn" -> { return stack.pop(); }
                default -> throw new IllegalArgumentException(in[0]);
            }
            if (code.length < 10) System.out.printf("%-10s stack %-10s locals %s%n", code[pc].trim(), stack, Arrays.toString(locals));
        }
    }

    public static void main(String[] args) {
        // return n * 2 + 100
        System.out.println("= " + run("iload 1; push 2; imul; push 100; iadd; ireturn", 0, 21));

        // int i = 5; i = i++; return i;
        System.out.println("= " + run("push 5; istore 1; iload 1; iinc 1 1; istore 1; iload 1; ireturn"));

        // int s = 0; for (int i = 0; i < n; i++) s += i; return s;      (n in slot 0)
        System.out.println("sum: " + run("push 0; istore 1; push 0; istore 2; "
            + "iload 2; iload 0; if_icmpge 13; iload 1; iload 2; iadd; istore 1; iinc 2 1; goto 4; iload 1; ireturn", 5));

        int i = 5;
        i = i++;
        System.out.println("real Java: " + i);
    }
}`, out: `iload 1    stack [21]       locals [0, 21, 0, 0]
push 2     stack [2, 21]    locals [0, 21, 0, 0]
imul       stack [42]       locals [0, 21, 0, 0]
push 100   stack [100, 42]  locals [0, 21, 0, 0]
iadd       stack [142]      locals [0, 21, 0, 0]
= 142
push 5     stack [5]        locals [0, 0, 0, 0]
istore 1   stack []         locals [0, 5, 0, 0]
iload 1    stack [5]        locals [0, 5, 0, 0]
iinc 1 1   stack [5]        locals [0, 6, 0, 0]
istore 1   stack []         locals [0, 5, 0, 0]
iload 1    stack [5]        locals [0, 5, 0, 0]
= 5
sum: 10
real Java: 5` },
  codes: [
    { title: 'JAVA', name: 'JavapInside.java', noviz: true, local: 'it needs the javap tool of a JDK', note: 'The program shows its own bytecode. Compiled with another JDK, details may differ.', src: `import java.io.*;
import java.util.*;
import java.util.spi.ToolProvider;

public class Main {
    static int addBoxed(Integer a, int b) { return a + b; }
    static int dense(int k) { return switch (k) { case 1 -> 10; case 2 -> 20; case 3 -> 30; default -> 0; }; }
    static int sparse(int k) { return switch (k) { case 1 -> 10; case 1000 -> 20; default -> 0; }; }
    static String hi(String n) { return "Hi " + n; }
    static Runnable task() { return () -> System.out.println("run"); }
    static int size(List<String> l, String s) { return l.size() + s.length(); }
    static void lock(Object o) { synchronized (o) { o.notify(); } }

    public static void main(String[] args) {
        StringWriter text = new StringWriter();
        ToolProvider.findFirst("javap").orElseThrow()
            .run(new PrintWriter(text), new PrintWriter(text), "-c", "-p", "-cp", System.getProperty("java.class.path"), "Main");
        boolean show = false;
        for (String line : text.toString().lines().toList()) {
            if (line.startsWith("  static") || line.startsWith("  public") || line.startsWith("  private")) {
                show = !line.contains("main(");
                if (show) System.out.println(line.strip());
            } else if (show && line.matches(" +\\\\d+: (invoke|.*switch|monitor|checkcast).*"))
                System.out.println("    " + line.strip().replaceAll("^\\\\d+: ", "").replaceAll(" +(#\\\\d+(, +\\\\d+)?)? +// +", "  ").replaceAll("\\\\{.*", "").strip());
        }
    }
}`, out: `public Main();
    invokespecial  Method java/lang/Object."<init>":()V
static int addBoxed(java.lang.Integer, int);
    invokevirtual  Method java/lang/Integer.intValue:()I
static int dense(int);
    tableswitch
static int sparse(int);
    lookupswitch
static java.lang.String hi(java.lang.String);
    invokedynamic  InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;)Ljava/lang/String;
static java.lang.Runnable task();
    invokedynamic  InvokeDynamic #1:run:()Ljava/lang/Runnable;
static int size(java.util.List<java.lang.String>, java.lang.String);
    invokeinterface  InterfaceMethod java/util/List.size:()I
    invokevirtual  Method java/lang/String.length:()I
static void lock(java.lang.Object);
    monitorenter
    invokevirtual  Method java/lang/Object.notify:()V
    monitorexit
    monitorexit
private static void lambda$task$0();
    invokevirtual  Method java/io/PrintStream.println:(Ljava/lang/String;)V` },
  ],
  quiz: [
    ['`int i = 5; i = i++;`: why is i still 5?', ['i++ does nothing', 'The old value on the stack is written back after iinc', 'The compiler removes it', 'An overflow'], 1, 'iload, iinc, istore in this order.'],
    ['Which instruction calls `list.size()` with `List<String> list`?', ['invokestatic', 'invokespecial', 'invokeinterface', 'invokedynamic'], 2, 'The static type is an interface.'],
    ['What becomes of a lambda?', ['An anonymous class in a file of its own', 'A loop', 'A native method', 'A private method plus invokedynamic'], 3, 'LambdaMetafactory generates the object at the first call.'],
  ],
  cheat: ['Frame = local slots (0 = this) + operand stack.', 'i int, l long, f float, d double, a reference.', 'new + dup + arguments + invokespecial <init>.', 'invokestatic, special: fixed. virtual, interface: by the object. dynamic: bootstrap.', 'Lambda: lambda$x$0 + LambdaMetafactory; "a" + b: StringConcatFactory.', 'try costs nothing; exception table.', 'Look for valueOf in loops.', 'VerifyError: a tool produced wrong bytecode.'],
}),
'class-loading': lesson({
  min: 23,
  learn: ['Name the phases loading, linking and initialization', 'List what initializes a class, and what does not', 'Predict the output of static initializers', 'Tell ClassNotFoundException and NoClassDefFoundError apart', 'Understand “Could not initialize class”', 'Use lazy initialization safely'],
  met: ['Class', 'Phase', 'Trigger'],
  boxes: [['load', 'Load', 'folder', 'bytes → Class'], ['link', 'Link', 'shield', 'verify, prepare'], ['init', 'Initialize', 'bolt', '<clinit>'], ['use', 'Use', 'play', 'new, static']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONFIG', c: ['not loaded'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The first request fails with one error, all others with a different one',
      p: ['After a deployment the log shows once `ExceptionInInitializerError`, caused by `NumberFormatException: For input string: ""`. After that, thousands of times, `NoClassDefFoundError: Could not initialize class com.acme.Config`. The team looks for a missing jar, as the name suggests “no class definition found”. But the class is there. It **broke** at the first attempt and is never tried again.',
        'In order to read such messages you must know the life of a class: when it is loaded, when it is checked, when its static block runs, and what happens if something goes wrong in it. The JVM does all this lazily, as late as possible. That is why errors appear not at the start, but at the first use, perhaps days later.'],
      c: ['key', 'A class whose static initializer fails is unusable until the JVM is restarted. Look for the first error in the log.'], bad: ['init', 'use'], on: ['load'], o: { mem: { c: ['1st use: ExceptionInInitializerError (with cause)', '2nd use: NoClassDefFoundError: Could not initialize class', '3rd use: the same …'], hl: [0] } }, note: 'static final int PORT = Integer.parseInt(System.getenv("PORT"));', m: ['Config', 'erroneous', 'first request'] },
    { tag: 'THEORY', n: 'Three phases', h: 'Loading, linking, initialization',
      p: ['**Loading**: a class loader finds the bytes by the name, and the JVM makes of them an internal structure in the metaspace and a `Class` object on the heap. The superclass and the interfaces are loaded too. **Linking** consists of verification (is the bytecode valid?), preparation (create static fields with the value 0, `false` or `null`), and resolution (turn names into direct references, usually only when an instruction is first executed).',
        '**Initialization** runs `<clinit>`: the initial values of static fields and the `static` blocks, in the order of the source. Only this phase executes your code. Loading may take place earlier, if the JVM wants; initialization is precisely defined and happens at the first **active use**, not before.'],
      c: ['key', 'Loaded is not initialized. Your static code only runs at the first active use.'], on: ['load', 'link', 'init'], f: [['load', 'link', 'good', ''], ['link', 'init', 'good', ''], ['init', 'use', 'good', '']], o: { mem: { c: ['load:    Class<Config>', 'prepare: PORT = 0', 'init:    PORT = 8080'], hl: [1, 2] } }, note: 'loading → verify → prepare → (resolve) → initialize', m: ['Config', 'all', '-'] },
    { tag: 'CONCEPT', n: 'Triggers', h: 'What initializes a class',
      p: ['Creating an instance with `new`; calling a static method; reading or writing a static field, unless it is a compile-time constant; `Class.forName(name)`; initializing a **subclass** (the superclass comes first); and the class with `main`. An interface is only initialized if it declares default methods and an implementing class is initialized, or if one of its non-constant fields is read.',
        'Nothing else. In particular a declaration `Config c;`, a parameter type, an import, or a cast do not trigger anything. If you want to enforce initialization, use `Class.forName("X")` or call a static method `X.init()`. Frameworks with “scan and register in the static block” rely on somebody doing so.'],
      c: ['key', 'new, static method, static non-constant field, forName, subclass, main.'], on: ['use', 'init'], f: [['use', 'init', 'good', 'trigger']], o: { mem: { c: ['new Config()  ✓', 'Config.port() ✓', 'Config.PORT   ✓ (not constant)', 'Class.forName("Config") ✓'], hl: [0, 1, 2, 3] } }, note: 'Class.forName("com.acme.Config")', m: ['Config', 'initialized', 'active use'] },
    { tag: 'CONCEPT', n: 'No trigger', h: 'Five uses that initialize nothing',
      p: ['`Config.MAX` with `static final int MAX = 5`: the compiler has copied the 5, the class is not even loaded. `new Config[10]`: creates an array, not a Config. `Config.class`: loads at most. `Child.x`, where `x` is declared in `Parent`: initializes only `Parent`, as only the class which declares the field counts. And `ClassLoader.loadClass("Config")` loads, but does not initialize.',
        'The last one is a favourite question: `Class.forName(name)` initializes, `loader.loadClass(name)` does not, and `Class.forName(name, false, loader)` does not either. Old JDBC code called `Class.forName("org.postgresql.Driver")` just for its static block, which registers the driver. Since JDBC 4.0 the `ServiceLoader` does that.'],
      c: ['tip', 'static final int MAX = 5 is a constant; static final Integer MAX = 5 is not, and triggers initialization.'], on: ['load'], dim: ['init'], o: { mem: { c: ['Config.MAX (constant) ✗', 'new Config[10] ✗', 'Config.class ✗', 'Child.x from Parent: only Parent', 'loadClass ✗'], hl: [0, 4] } }, note: 'Class.forName(n) → init   ·   loader.loadClass(n) → no init', m: ['Config', 'loaded at most', 'passive use'] },
    { tag: 'CODE', n: 'Order', h: 'The order within a class and a hierarchy',
      p: ['`<clinit>` runs the static parts from top to bottom. First the superclass, completely, then the subclass. A classic trap: `static Counter INSTANCE = new Counter(); static int n = 5; Counter() { n++; }`. The constructor runs while `n` still has the value 0 from the preparation and makes it 1; then the line `n = 5` is executed. The increase is lost.',
        'So the order of the lines decides. Put constants at the top, and instances that use them below. For instance initialization the same applies once more, per object: superclass constructor, then fields and blocks of the class, then the rest of its constructor. With three kinds of output in one program you can ask about this in an interview, and this is done gladly.'],
      c: ['warn', 'A static instance above the static fields it uses sees them as 0 or null.'], on: ['init'], bad: ['use'], o: { mem: { c: ['prepare: INSTANCE = null, n = 0', 'INSTANCE = new Counter() → n = 1', 'n = 5'], hl: [1] } }, note: 'static Counter INSTANCE = new Counter();  static int n = 5;', m: ['Counter', 'initializing', 'Counter.n'] },
    { tag: 'PROBLEM', n: 'Failure', h: 'ExceptionInInitializerError, and then for ever',
      p: ['If `<clinit>` throws an exception, the JVM wraps it in `ExceptionInInitializerError` and marks the class as **erroneous**. Every further active use throws `NoClassDefFoundError: Could not initialize class X`. Since Java 17 this contains the original as its cause: “Exception java.lang.NumberFormatException … [in thread "main"]”; before that it contained nothing, and whoever only saw the end of the log was lost.',
        'Both are `Error`s and not `Exception`s, so `catch (Exception e)` does not catch them; in a thread pool with `submit` they vanish in the future. Consequences: do nothing in static initializers that can fail for external reasons, so no files, no network, no environment variables. Load configuration in an object which is created at the start, so that the application fails at once and clearly.'],
      c: ['warn', 'Static initializer + external resource = one short failure breaks the class until the restart.'], bad: ['init'], on: ['load', 'link'], o: { mem: { c: ['state: being initialized', 'exception in <clinit>', 'state: erroneous, for good'], hl: [2] } }, note: 'NoClassDefFoundError: Could not initialize class Config', m: ['Config', 'erroneous', 'each further use'], v: 'cause in the error: Java 17' },
    { tag: 'CONCEPT', n: 'Two errors', h: 'ClassNotFoundException and NoClassDefFoundError',
      p: ['`ClassNotFoundException` is a checked **exception**: somebody asked for a class by its **name as text**, with `Class.forName`, `loadClass` or during deserialization, and no loader found it. The cause is usually a typing error, a missing dependency (driver!), or a wrong class loader.',
        '`NoClassDefFoundError` is an **error**: the JVM needs a class for an already compiled **reference** and cannot get it. The class was there when compiling, but is missing at run time: dependency with scope `provided`, incomplete jar, version conflict. Or, as just seen, its initialization failed; then the message says “Could not initialize class”. Read the message to the end, it distinguishes the two.'],
      c: ['key', 'CNFE: asked by name as text. NCDFE: the compiled code needs it, or its initializer failed.'], bad: ['load'], on: ['use'], note: 'java.lang.NoClassDefFoundError: com/fasterxml/jackson/databind/ObjectMapper', m: ['missing', 'not loaded', 'reference / name'],
      table: [['', 'ClassNotFoundException', 'NoClassDefFoundError'], ['Kind', 'checked exception', 'Error (LinkageError)'], ['Trigger', 'Class.forName("…"), loadClass', 'new X(), X.m() in compiled code'], ['Typical cause', 'driver not on the class path', 'missing at run time, or <clinit> failed'], ['Name in the message', 'com.acme.X', 'com/acme/X, or “Could not initialize class”']] },
    { tag: 'THEORY', n: 'Thread-safe', h: 'Initialization happens once, under a lock',
      p: ['Each class has an initialization lock. The first thread runs `<clinit>`, the others wait; afterwards everybody sees the finished values, since the end of the initialization happens-before each later access. This guarantee is free for you. It is the basis of the **holder idiom**: a nested class with a `static final` field is initialized only at the first access, exactly once, without `synchronized`.',
        'The same guarantee makes an `enum` singleton safe. After initialization the JIT removes the check, so access is as cheap as to any static field. The downside is the failure, which is permanent, as just seen. From Java 26 on, as a preview, `LazyConstant` offers the same for fields of objects, without needing a class for each.'],
      c: ['key', 'The holder idiom is lazy, thread-safe and free: the JVM does the locking.'], on: ['init', 'use'], o: { mem: { c: ['T1: runs <clinit>', 'T2, T3: wait for the lock', 'afterwards: no check any more'], hl: [0] } }, note: 'private static class Holder { static final Heavy INSTANCE = new Heavy(); }', m: ['Holder', 'once', 'getInstance()'] },
    { tag: 'PROBLEM', n: 'Deadlock', h: 'Two classes that initialize each other',
      p: ['`class A { static final B b = new B(); }` and `class B { static final A a = new A(); }`. In one thread that works, though surprisingly: the second class sees the first half finished, with `null`, since a thread may re-enter its own running initialization. If two threads start at the same time, thread 1 holds the lock of A and wants B, thread 2 holds B and wants A: a deadlock, for ever.',
        'It is nasty because `jstack` shows the threads as `RUNNABLE` with the note “in Object.wait()” or “waiting on the Class initialization monitor”, and no deadlock is reported. The common real case: a superclass whose static field creates an instance of a **subclass**. Avoid cycles between static initializers; pull the shared thing out into a third class.'],
      c: ['warn', 'Superclass with a static instance of its subclass: a deadlock waiting for two threads.'], bad: ['init', 'use'], o: { mem: { c: ['T1: init A → needs B', 'T2: init B → needs A', '→ deadlock without a report'], hl: [2] } }, note: 'abstract class Shape { static final Shape UNIT = new Square(1); }   // ✗', m: ['A, B', 'being initialized', 'two threads'] },
    { tag: 'CONCEPT', n: 'Observing', h: 'Seeing what is loaded, when and from where',
      p: ['`java -Xlog:class+load Main` prints each loaded class with its source: “shared objects file” means the CDS archive, `jrt:/java.sql` a JDK module, `file:/…/app.jar` your jar. Even a “Hello, World” loads about 450 classes. `-Xlog:class+init` shows initializations with durations, in order to find slow static blocks at the start.',
        'In the running process: `jcmd <pid> VM.class_hierarchy`, `VM.classloaders`, and `GC.class_histogram` for the number of objects. The question “from which jar does this class come?” is answered by one line of code: `X.class.getProtectionDomain().getCodeSource().getLocation()`. This ends many an argument about versions.'],
      c: ['tip', 'Two versions of a library? -Xlog:class+load shows which jar won.'], on: ['load', 'link', 'init'], o: { mem: { c: ['java.lang.String source: shared objects file', 'com.acme.Config source: file:/app/app.jar'], hl: [1] } }, note: '-Xlog:class+load   ·   -Xlog:class+init', m: ['about 450', 'loaded', 'JVM start'] },
    { tag: 'CASE', n: 'The start', h: 'Lazy loading and the first slow request',
      p: ['A Spring application starts in four seconds, and yet the first request takes 900 ms, all later ones 20. The reason: classes for JSON, validation and the database driver are only loaded, verified and initialized when they are first used, and the code still runs interpreted. Each of the 3000 classes costs a fraction of a millisecond.',
        'Cures: let the application do a few typical requests itself before it reports “ready” (warm-up in the readiness check), and use a CDS archive or the AOT cache, in which classes are stored loaded and linked; more about that in the last lesson of this module. Lazy loading remains a good default: a program uses only a small part of its libraries.'],
      c: ['tip', 'Report “ready” to Kubernetes only after the warm-up, then no user pays for the class loading.'], on: ['load', 'link', 'init', 'use'], o: { mem: { c: ['request 1: +3000 classes, 900 ms', 'request 2: 20 ms'], hl: [0] } }, note: 'readiness: UP only after the warm-up requests', m: ['3000', 'at the first use', 'request 1'], hub: [['docker', 'container-lifecycle']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about class loading',
      p: ['“When is a static block executed?” At the first active use, once, under a lock. “Does `Foo.class` initialize?” No. “Difference between `Class.forName` and `loadClass`?” The former initializes. “Are static fields 0 before the block?” Yes, through the preparation; constants with a `ConstantValue` already have their value then.',
        '“Can a class be unloaded?” Yes, when its **class loader** is unreachable, so with application servers and plugins; classes of the three built-in loaders never. “In which order: static blocks, instance blocks, constructors, in a hierarchy?” Static superclass, static subclass, then instance part and constructor of the superclass, then those of the subclass; with a second object only the last four.'],
      c: ['key', 'Static once from top to bottom, parents first. Instance parts per object, parents first.'], on: ['load', 'link', 'init', 'use'], o: { mem: { c: ['static P → static C', 'P {…} P() → C {…} C()', '2nd object: only the second line'], hl: [0] } }, note: 'new C(); new C();', m: ['P, C', '-', 'new'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Class loading in one table',
      p: ['Load, link, initialize, each as late as possible. Keep static initializers small and free of external things, then the whole subject remains invisible, as it should be.',
        'We have said “a class loader finds the bytes”. Which one, in what order, and why the same class can exist twice, is the subject of the next lesson.'],
      c: ['key', 'In case of NoClassDefFoundError: read the whole message, then look for the first occurrence in the log.'], on: ['load', 'link', 'init', 'use'], note: 'first active use → <clinit>, once', m: ['all', 'lazy', 'first use'],
      table: [['Action', 'Loads', 'Initializes'], ['new X(), X.staticMethod()', 'yes', 'yes'], ['X.CONSTANT (compile time)', 'no', 'no'], ['X.field (static)', 'yes', 'yes, the declaring class'], ['X.class, new X[3]', 'yes', 'no'], ['Class.forName("X")', 'yes', 'yes'], ['loader.loadClass("X")', 'yes', 'no'], ['new Sub()', 'yes, the parents too', 'parents first']] },
  ],
  code: { title: 'JAVA', name: 'Triggers.java', noviz: true, src: `public class Main {
    static class Parent {
        static { System.out.println("  Parent initialized"); }
        static int x = 1;
    }
    static class Child extends Parent {
        static { System.out.println("  Child initialized"); }
        static final int CONSTANT = 5;
        static final Integer BOXED = 7;
    }
    static class Lazy {
        static { System.out.println("  Lazy initialized"); }
        private static class Holder {
            static { System.out.println("  Holder initialized"); }
            static final Lazy INSTANCE = new Lazy();
        }
        static Lazy get() { return Holder.INSTANCE; }
        static void ping() { }
    }
    static class Counter {
        static final Counter INSTANCE = new Counter();    // runs before the next line!
        static int n = 5;
        Counter() { n++; }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("constant: " + Child.CONSTANT);
        System.out.println("array: " + new Child[2].length);
        System.out.println("class literal: " + Child.class.getSimpleName());
        ClassLoader loader = Main.class.getClassLoader();
        System.out.println("loadClass: " + loader.loadClass("Main$Child").getSimpleName());
        System.out.println("Child.x:");
        int x = Child.x;                                  // declared in Parent
        System.out.println("Child.BOXED:");
        Integer b = Child.BOXED;                          // not a compile-time constant

        System.out.println("Lazy.ping:");
        Lazy.ping();
        System.out.println("Lazy.get, twice:");
        System.out.println("  same: " + (Lazy.get() == Lazy.get()));

        System.out.println("Counter.n = " + Counter.n);
    }
}`, out: `constant: 5
array: 2
class literal: Child
loadClass: Child
Child.x:
  Parent initialized
Child.BOXED:
  Child initialized
Lazy.ping:
  Lazy initialized
Lazy.get, twice:
  Holder initialized
  same: true
Counter.n = 5` },
  codes: [
    { title: 'JAVA', name: 'BrokenForGood.java', noviz: true, local: 'the browser JVM words some messages differently', src: `public class Main {
    static class Config {
        static final int PORT = Integer.parseInt(System.getProperty("port", ""));
    }

    static void use(int nr) {
        try { System.out.println("port " + Config.PORT); }
        catch (ExceptionInInitializerError e) { System.out.println(nr + ": " + e.getClass().getSimpleName() + ", cause: " + e.getCause()); }
        catch (NoClassDefFoundError e) { System.out.println(nr + ": " + e.getMessage()); System.out.println("   cause: " + e.getCause().getMessage()); }
    }

    public static void main(String[] args) {
        use(1);
        System.setProperty("port", "8080");       // the reason is removed, but it is too late
        use(2);

        try { Class.forName("com.acme.Missing"); }
        catch (ClassNotFoundException e) { System.out.println(e); }
    }
}`, out: `1: ExceptionInInitializerError, cause: java.lang.NumberFormatException: For input string: ""
2: Could not initialize class Main$Config
   cause: Exception java.lang.NumberFormatException: For input string: "" [in thread "main"]
java.lang.ClassNotFoundException: com.acme.Missing` },
    { title: 'JAVA', name: 'Order.java', src: `class P {
    static { System.out.println("static P"); }
    { System.out.println("  instance P"); }
    P() { System.out.println("  constructor P"); }
}
class C extends P {
    static { System.out.println("static C"); }
    { System.out.println("  instance C"); }
    C() { System.out.println("  constructor C"); }
}
public class Main {
    public static void main(String[] args) {
        new C();
        System.out.println("second object");
        new C();
    }
}`, out: `static P
static C
  instance P
  constructor P
  instance C
  constructor C
second object
  instance P
  constructor P
  instance C
  constructor C` },
  ],
  quiz: [
    ['Which expression initializes the class `X`?', ['new X[5]', 'X.class', 'Class.forName("X")', 'X.MAX with static final int MAX = 1'], 2, 'forName initializes by default.'],
    ['The log shows `NoClassDefFoundError: Could not initialize class Config`. What do you look for?', ['The earlier ExceptionInInitializerError', 'A missing jar', 'A typing error in the name', 'Too little heap'], 0, 'The class is there, but its static initializer failed.'],
    ['Why is the holder idiom thread-safe?', ['Because of volatile', 'Because nested classes are immutable', 'Because the compiler adds synchronized', 'Because the JVM initializes a class once, under a lock'], 3, 'And the result is visible to all threads.'],
  ],
  cheat: ['Load → verify → prepare (0/null) → resolve → initialize (<clinit>).', 'Triggers: new, static method or field, forName, subclass, main.', 'No trigger: constant, X.class, new X[n], loadClass.', 'Failure: first ExceptionInInitializerError, then NoClassDefFoundError for ever.', 'CNFE = asked by name; NCDFE = needed by compiled code.', 'Static: parents first, top to bottom, once, under a lock.', 'No files or network in static initializers.'],
}),
'classloader-hierarchy': lesson({
  min: 24,
  learn: ['Name the three built-in loaders and what they load', 'Follow parent delegation step by step', 'Explain why a class is name plus loader', 'Write a class loader of your own with findClass', 'Isolate two versions of a library', 'Recognise class loader leaks and context class loader problems'],
  met: ['Request', 'Asked', 'Found by'],
  boxes: [['boot', 'Bootstrap', 'lock', 'java.base'], ['plat', 'Platform', 'layers', 'java.sql …'], ['app', 'Application', 'folder', 'class path'], ['own', 'Own loader', 'chip', 'plugin.jar']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DELEGATION', c: ['own → app → platform → bootstrap', 'and back: first hit wins'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“class com.acme.Order cannot be cast to class com.acme.Order”',
      p: ['This message looks like a joke, and is a frequent error on application servers, in plugin systems and with Spring Boot DevTools. The text goes on: “(com.acme.Order is in unnamed module of loader ‘app’; com.acme.Order is in unnamed module of loader org.…RestartClassLoader @1b2c3d)”. Two classes with the same name and the same bytes, loaded by two loaders. For the JVM they have nothing to do with each other.',
        'A class is identified by its name **and** the loader that defined it. This is why a Tomcat can run ten applications with ten versions of the same library, and why IDEs, build tools and application servers work at all. In this lesson you learn who loads what, in which order loaders ask each other, and how you build one yourself.'],
      c: ['key', 'Identity of a class = full name + defining class loader.'], bad: ['app', 'own'], o: { mem: { c: ['Order @ app', 'Order @ RestartClassLoader', '→ ClassCastException'], hl: [2] } }, note: 'class Order cannot be cast to class Order (… of loader \'app\'; … of loader \'restart\')', m: ['Order', 'two loaders', 'both'] },
    { tag: 'CONCEPT', n: 'Three loaders', h: 'Bootstrap, platform, application',
      p: ['The **bootstrap** loader is part of the JVM, written in C++, and loads `java.base` and some other core modules: `String`, `List`, `Thread`. In Java it appears as `null`: `String.class.getClassLoader()` returns `null`. The **platform** loader loads further modules of the JDK, such as `java.sql`. The **application** loader (“app”, also called system loader) loads your class path and your module path.',
        'Up to Java 8 the middle one was called extension loader and read the directory `lib/ext`; both disappeared with the module system in Java 9, as did the file `rt.jar`. In addition the app loader is no longer a `URLClassLoader`: old code which casts it in order to add jars at run time fails since Java 9 with a `ClassCastException`.'],
      c: ['key', 'null = bootstrap. “platform” = other JDK modules. “app” = your code and your libraries.'], v: 'platform loader: Java 9', on: ['boot', 'plat', 'app'], o: { mem: { c: ['String      → null (bootstrap)', 'Connection  → platform', 'Main        → app'], hl: [0, 1, 2] } }, note: 'Main.class.getClassLoader().getParent().getName()   // platform', m: ['-', '-', '-'] },
    { tag: 'THEORY', n: 'Delegation', h: 'Ask the parent first',
      p: ['`loadClass(name)` works in three steps. (1) Have I already loaded this class? Then return it. (2) Ask the **parent**, which does the same. (3) Only if it finds nothing, `findClass(name)`: look for it yourself. So a request wanders up to the bootstrap loader, and the first one from above who has the class wins.',
        'This has two purposes. **Uniqueness**: all loaders get the same `java.lang.String`, otherwise strings could not be exchanged between them. **Security**: a `java.lang.String` of your own on the class path is never loaded, since the bootstrap loader finds the real one first. In addition `defineClass` forbids names beginning with `java.` (`SecurityException: Prohibited package name`).'],
      c: ['key', 'Own cache → parent → findClass. The topmost loader that has the class wins.'], on: ['own', 'app', 'plat', 'boot'], f: [['own', 'app', 'good', '1 parent?'], ['app', 'plat', 'good', '2 parent?'], ['plat', 'boot', 'good', '3 parent?']], o: { mem: { c: ['1 findLoadedClass(name)', '2 parent.loadClass(name)', '3 findClass(name)'], hl: [1] } }, note: 'protected Class<?> loadClass(String name, boolean resolve)', m: ['ArrayList', 'own, app, platform', 'bootstrap'] },
    { tag: 'CONCEPT', n: 'Visibility', h: 'Children see parents, not the other way round',
      p: ['References in a class are resolved by **its own** loader. A plugin, loaded by the plugin loader, sees the classes of the application, as that is its parent. The application does not see the plugin’s classes: `new PluginImpl()` in its code fails with `NoClassDefFoundError`. And two plugins with the same parent do not see each other at all. It is a tree with a view only upwards.',
        'Therefore the pattern of all plugin systems: the **interface** lies in the common parent, the **implementation** in the child. The application calls `loader.loadClass("PluginImpl")`, creates an object by reflection, and casts to the interface that both know. If the plugin jar contains the interface a second time and is loaded child-first, the cast fails: the message from the beginning.'],
      c: ['tip', 'Interface above, implementation below. Never pack the interface into the plugin jar.'], on: ['app', 'own'], f: [['own', 'app', 'good', 'sees']], o: { mem: { c: ['app:    interface Plugin', 'own:    class CsvExport implements Plugin', 'app → own: only by reflection'], hl: [0, 1] } }, note: 'Plugin p = (Plugin) loader.loadClass("CsvExport").getConstructor().newInstance();', m: ['CsvExport', 'own', 'own'] },
    { tag: 'CODE', n: 'URLClassLoader', h: 'Loading a jar at run time',
      p: ['`new URLClassLoader("csv", new URL[]{ jar.toUri().toURL() }, parent)` finds classes in jars and directories. Directories need a slash at the end of the URL, which `toUri()` adds if the directory exists. It is `AutoCloseable`: on Windows the jar remains locked as long as the loader is open. The name, possible since Java 9, appears in stack traces: `csv//CsvExport.run(CsvExport.java:7)`.',
        'For finding the implementations, use the `ServiceLoader` with this loader: `ServiceLoader.load(Plugin.class, loader)` reads `META-INF/services/…Plugin` from the jar. Then you do not need a class name in the configuration. JDBC drivers, logging backends and many others are found exactly in this way.'],
      c: ['warn', 'Loading a jar means running foreign code with all your rights. There is no sandbox in Java any more.'], v: 'SecurityManager: disabled for good in Java 24', on: ['own', 'app'], o: { mem: { c: ['URLClassLoader("csv", [csv.jar], parent)', 'ServiceLoader.load(Plugin.class, loader)'], hl: [1] } }, note: 'try (var l = new URLClassLoader("csv", urls, Main.class.getClassLoader())) { … }', m: ['CsvExport', 'parent first', 'csv'] },
    { tag: 'CODE', n: 'Your own', h: 'Only override findClass',
      p: ['Extend `ClassLoader`, pass the parent to the constructor, and override `findClass`: get the bytes from somewhere (database, network, encrypted file, generator), call `defineClass(name, bytes, 0, length)`, or throw `ClassNotFoundException`. `loadClass` remains untouched, so delegation continues to work. Ten lines are enough.',
        'If you want **child first**, override `loadClass`: for certain packages look yourself first, everything else through `super`. Exactly this is what Tomcat does for `WEB-INF/lib`, with the exception of `java.*` and the servlet API. For loading at the same time, call `registerAsParallelCapable()` in the static block and lock with `getClassLoadingLock(name)`.'],
      c: ['key', 'findClass = where do the bytes come from? loadClass = who is asked first?'], on: ['own'], o: { mem: { c: ['findClass("Tool")', '  bytes = load("Tool.class")', '  return defineClass("Tool", bytes, 0, n)'], hl: [2] } }, note: 'protected Class<?> findClass(String name) throws ClassNotFoundException', m: ['Tool', 'parents: no', 'own'] },
    { tag: 'CASE', n: 'Isolation', h: 'Two versions of one library in one process',
      p: ['Report module A needs version 1 of a PDF library, module B version 2; their APIs are incompatible. On one class path only one of them can win, and the other module dies with `NoSuchMethodError`. With one loader per module, each with its own copy of the library, both run side by side. Each has its own `static` fields as well: singletons exist once **per loader**.',
        'The price: memory for two copies, more complicated error messages, and objects of the library cannot be exchanged between A and B. The exchange goes through types of the common parent or the JDK, such as `byte[]` or your own interface. Alternatives to think about first: agreeing on one version, or **shading**, i.e. renaming the packages when building (`org.pdf` → `a.shaded.org.pdf`).'],
      c: ['tip', 'First try one common version, then shading, then your own loaders. Two processes are also a clean isolation.'], on: ['own', 'app'], o: { mem: { c: ['loader A: pdf 1.x, static count = 3', 'loader B: pdf 2.x, static count = 1'], hl: [0, 1] } }, note: 'loaderA.loadClass("org.pdf.Doc") != loaderB.loadClass("org.pdf.Doc")', m: ['Doc', 'A, B', 'each itself'], hub: [['docker', 'why-containers']] },
    { tag: 'CONCEPT', n: 'Context loader', h: 'When the parent needs something from the child',
      p: ['`ServiceLoader` lies in the JDK, i.e. at the top, but should find drivers from the application, i.e. below. By delegation that is impossible, as nobody looks downwards. The way out is the **context class loader**: each thread carries one, `Thread.currentThread().getContextClassLoader()`, usually the app loader; a server sets it to the loader of the web application for each request. Libraries ask it when they search for classes by name.',
        'Typical error: in a thread of the common pool or of a pool started early, the context loader is another one, and JAXB, JNDI or a script engine “does not find” classes that are there. So pass the loader explicitly where possible, or set it in the thread factory. After a temporary change put it back in `finally`.'],
      c: ['warn', 'ClassNotFoundException only in asynchronous code? Check the context class loader of the thread.'], on: ['boot', 'own'], f: [['boot', 'own', 'good', 'through the thread']], o: { mem: { c: ['ServiceLoader.load(X.class)', '→ Thread.currentThread().getContextClassLoader()', '→ finds META-INF/services in the app'], hl: [1] } }, note: 't.setContextClassLoader(pluginLoader); try { … } finally { t.setContextClassLoader(old); }', m: ['Driver', 'context loader', 'app'] },
    { tag: 'PROBLEM', n: 'Leak', h: 'OutOfMemoryError: Metaspace after the tenth redeployment',
      p: ['An application on a server is redeployed. The old loader should disappear with all its classes. It can only do so if **nobody** refers to it any more: no object, no class, no thread. Each object refers to its class, each class to its loader, and the loader to all its classes. One forgotten reference keeps the whole application in memory, with all static fields.',
        'The usual suspects: a `ThreadLocal` in a thread of the server pool whose value is a class of the application; a thread started by the application and never ended; a JDBC driver in the `DriverManager`; a shutdown hook; a cache in a library of the parent. Tomcat warns in the log about several of these. In the heap dump, look for several instances of the web application’s loader and their path to a GC root.'],
      c: ['warn', 'Object → class → loader → all classes → all static fields. One reference holds everything.'], bad: ['own'], on: ['app'], f: [['app', 'own', 'bad', 'ThreadLocal']], o: { mem: { c: ['server thread → ThreadLocal value', '→ its class → old WebappClassLoader', '→ 12 000 classes, all static caches'], hl: [0] } }, note: 'java.lang.OutOfMemoryError: Metaspace', m: ['-', '-', '10 loaders'] },
    { tag: 'VERSION', n: 'Modules', h: 'What the module system changed',
      p: ['Since Java 9 each module is assigned to a loader, and the loaders know which package belongs to which module. The app loader therefore does not only ask its parent, but directly the loader responsible for the package. For your code everything remains as described. Classes from the class path are in the **unnamed module** of their loader; that is the “unnamed module of loader ‘app’” in error messages.',
        'With a `ModuleLayer` you load a group of modules into a loader of its own at run time, with checks that each module exists only once and everything required is there. This is the modern, strict form of plugin isolation. Most applications do not need it; Spring Boot and Tomcat still build on classic loaders.'],
      c: ['tip', 'In the message, read the part in brackets: module and loader of both classes are named there.'], v: 'Java 9', on: ['boot', 'plat', 'app'], o: { mem: { c: ['java.base  → bootstrap', 'java.sql   → platform', 'class path → unnamed module of “app”'], hl: [2] } }, note: 'ModuleLayer.boot().modules()', m: ['-', 'responsible loader', '-'] },
    { tag: 'CASE', n: 'In practice', h: 'Who uses loaders of their own',
      p: ['**Spring Boot**: the executable jar contains other jars, which the app loader cannot read; a `LaunchedClassLoader` does this. **DevTools**: your classes are in a restart loader, libraries in the base loader; on a change only the former is thrown away, so the restart takes one second in place of five. **Tomcat**: one loader per web application. **IDEs, Gradle, Jenkins**: one per plugin. **Hot swap agents**, **Groovy**, **Mockito** (inline) define classes at run time.',
        'So in daily work you rarely write a loader, but you often meet their effects: a cast that fails although the names are the same, two instances of a singleton, resources that cannot be found. The first question is always the same: **who loaded this class?** `x.getClass().getClassLoader()` answers it.'],
      c: ['key', 'Two “equal” classes, two singletons, not found though there: print the loader of each class.'], on: ['app', 'own'], o: { mem: { c: ['DevTools: restart loader (your code)', '          base loader (libraries)', 'cache in a library holds an old Order → CCE'], hl: [2] } }, note: 'System.out.println(x.getClass() + " from " + x.getClass().getClassLoader());', m: ['Order', 'restart, app', '-'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about class loaders',
      p: ['“Explain the delegation model.” Cache, parent, findClass; with uniqueness and security as reasons. “Can I replace `java.lang.String`?” No, the bootstrap loader is asked first, and defineClass forbids the package. “Can the same class be loaded twice?” Yes, by two loaders; then they are two types, with separate static fields.',
        '“Who breaks the model, and why?” Web containers (child first, for isolation), `ServiceLoader` and JNDI (context loader). “How do you unload a class?” Make its loader unreachable. “What does `getClassLoader()` return for an `int[]`?” For arrays the loader of the element type; for primitive ones `null`.'],
      c: ['key', 'Delegation upwards, visibility upwards, identity = name + loader.'], on: ['boot', 'plat', 'app', 'own'], note: 'String.class.getClassLoader() == null', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Class loaders in one table',
      p: ['Three built-in loaders, a question to the parent before each search, and a type that consists of name and loader. With this you can explain every “cannot be cast to itself”.',
        'The last lesson of the module turns to the practical side: generating class files with the new API, and starting faster with CDS and the AOT cache.'],
      c: ['key', 'Interface in the parent, implementation in the child, and nobody holds the child longer than necessary.'], on: ['boot', 'plat', 'app', 'own'], note: 'x.getClass().getClassLoader()', m: ['any', 'upwards', 'first hit'],
      table: [['Symptom', 'Cause', 'Cure'], ['X cannot be cast to X', 'two loaders', 'class only in the common parent'], ['Singleton exists twice', 'loaded twice', 'move it into the parent'], ['Not found, only in the pool', 'context loader', 'set it, or pass the loader'], ['OOM: Metaspace on redeployment', 'old loader is held', 'ThreadLocal, threads, drivers'], ['NoSuchMethodError', 'other version first on the path', 'one version, shading, isolation'], ['Jar is locked on Windows', 'URLClassLoader open', 'close()']] },
  ],
  code: { title: 'JAVA', name: 'TwoWorlds.java', noviz: true, local: 'the browser JVM has other built-in loaders', src: `import java.io.*;

public class Main {
    public static class Tool {
        static int calls;
        public String toString() { return "call " + ++calls; }
    }

    // Loads Main$Tool itself (child first), everything else through the parent.
    static class Isolating extends ClassLoader {
        Isolating(String name, ClassLoader parent) { super(name, parent); }

        @Override protected Class<?> loadClass(String name, boolean resolve) throws ClassNotFoundException {
            synchronized (getClassLoadingLock(name)) {
                if (!name.endsWith("Tool")) return super.loadClass(name, resolve);       // normal delegation
                Class<?> c = findLoadedClass(name);
                return c != null ? c : findClass(name);
            }
        }
        @Override protected Class<?> findClass(String name) throws ClassNotFoundException {
            try (InputStream in = getParent().getResourceAsStream(name.replace('.', '/') + ".class")) {
                if (in == null) throw new ClassNotFoundException(name);
                byte[] b = in.readAllBytes();
                return defineClass(name, b, 0, b.length);
            } catch (IOException e) { throw new ClassNotFoundException(name, e); }
        }
    }

    public static void main(String[] args) throws Exception {
        for (ClassLoader l = Main.class.getClassLoader(); l != null; l = l.getParent()) System.out.print(l.getName() + " → ");
        System.out.println("bootstrap (" + String.class.getClassLoader() + ")");

        ClassLoader app = Main.class.getClassLoader();
        Class<?> a = new Isolating("A", app).loadClass("Main$Tool"), b = new Isolating("B", app).loadClass("Main$Tool");
        Object ta = a.getConstructor().newInstance(), tb = b.getConstructor().newInstance();
        System.out.println("same name " + a.getName().equals(b.getName()) + ", same class " + (a == b));
        System.out.println(ta + ", " + ta + " / " + tb + " / " + new Tool());             // static fields per loader
        try { Tool t = (Tool) ta; }
        catch (ClassCastException e) { System.out.println(e.getMessage().replaceAll("@[0-9a-f]+", "@…").replaceAll(" \\\\(", "\\n  (")); }

        // String comes from the bootstrap loader for everybody, so strings can be exchanged
        System.out.println(a.getClassLoader().loadClass("java.lang.String") == String.class);

        try { new ClassLoader() { void go() { defineClass("java.lang.Evil", new byte[10], 0, 10); } }.go(); }
        catch (SecurityException e) { System.out.println(e.getMessage()); }
    }
}`, out: `app → platform → bootstrap (null)
same name true, same class false
call 1, call 2 / call 1 / call 1
class Main$Tool cannot be cast to class Main$Tool
  (Main$Tool is in unnamed module of loader 'A' @…; Main$Tool is in unnamed module of loader 'app')
true
Prohibited package name: java.lang` },
  codes: [
    { title: 'JAVA', name: 'Plugin.java', noviz: true, local: 'it needs a Java compiler and files', src: `import java.net.*;
import java.nio.file.*;
import java.util.*;
import java.util.function.Supplier;
import javax.tools.ToolProvider;

public class Main {
    static void build(Path dir, String version) throws Exception {
        Files.createDirectories(dir.resolve("META-INF/services"));
        Path src = dir.resolve("Hello.java");
        Files.writeString(src, "public class Hello implements java.util.function.Supplier<String> {"
            + " public String get() { return \\"Hello from " + version + "\\"; } }");
        ToolProvider.getSystemJavaCompiler().run(null, null, null, "-d", dir.toString(), src.toString());
        Files.writeString(dir.resolve("META-INF/services/java.util.function.Supplier"), "Hello");
    }

    public static void main(String[] args) throws Exception {
        Path root = Files.createTempDirectory("plugins");
        List<Class<?>> found = new ArrayList<>();
        for (String v : List.of("v1", "v2")) {
            build(root.resolve(v), v);
            URL[] urls = { root.resolve(v).toUri().toURL() };
            try (URLClassLoader loader = new URLClassLoader("plugin-" + v, urls, Main.class.getClassLoader())) {
                for (Supplier<?> s : ServiceLoader.load(Supplier.class, loader)) {       // interface from the JDK, class from the plugin
                    System.out.println(s.get() + ", loader " + s.getClass().getClassLoader().getName());
                    found.add(s.getClass());
                }
            }
        }
        System.out.println("both are called " + found.get(0).getName() + ", equal: " + found.get(0).equals(found.get(1)));
        try { Class.forName("Hello"); } catch (ClassNotFoundException e) { System.out.println("the application itself does not see Hello"); }

        try (var files = Files.walk(root)) { for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p); }
    }
}`, out: `Hello from v1, loader plugin-v1
Hello from v2, loader plugin-v2
both are called Hello, equal: false
the application itself does not see Hello` },
  ],
  quiz: [
    ['`String.class.getClassLoader()` returns …', ['the app loader', 'the platform loader', 'null, for the bootstrap loader', 'an exception'], 2, 'The bootstrap loader is part of the JVM and has no Java object.'],
    ['“class Order cannot be cast to class Order”. Why?', ['Order was loaded by two class loaders', 'Order has changed', 'Order is final', 'A bug in the JVM'], 0, 'Name plus loader make up the identity.'],
    ['Which method do you override in a normal class loader of your own?', ['loadClass', 'getParent', 'defineClass', 'findClass'], 3, 'Then the delegation to the parent remains intact.'],
  ],
  cheat: ['bootstrap (null) ← platform ← app ← your own.', 'loadClass: cache → parent → findClass.', 'Identity = name + defining loader; static fields per loader.', 'Children see parents, never the reverse.', 'Plugin: interface in the parent, implementation in the child.', 'Context class loader: for libraries above that need classes below.', 'Leak: one reference holds loader, classes and static fields.'],
}),
'class-file-api-cds': lesson({
  min: 24, v: 'Java 24–26',
  learn: ['Read, generate and transform class files with `java.lang.classfile`', 'Say why the JDK needed an API of its own for this', 'Explain what happens at a JVM start and what it costs', 'Create a CDS archive and use it', 'Create an AOT cache with a training run (25)', 'Name the conditions under which a cache is refused'],
  met: ['Step', 'Start time', 'From'],
  boxes: [['api', 'Class-File API', 'code', 'parse, build'], ['cds', 'CDS archive', 'db', 'classes parsed'], ['aot', 'AOT cache', 'bolt', 'linked + profiles'], ['jvm', 'JVM start', 'play', 'ready in …']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'START', c: ['load', 'verify', 'link', 'initialize', 'interpret', 'compile'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four seconds for the same work on every start',
      p: ['A service loads 12 000 classes at each start: find them in the jars, parse, verify, link. Then it runs interpreted until the JIT has learned which methods are hot. Tomorrow, and on each of the fifty pods, exactly the same happens again with exactly the same result. Why does the JVM not keep the result?',
        'It can: first with **CDS** (class data sharing, since Java 5 for the JDK’s classes), and since Java 24 much more with the **AOT cache**. This is the second half of this lesson. The first half deals with the tool which brings class files into the hands of programs: the **Class-File API**, final since Java 24, with which you read, write and change bytecode without an external library.'],
      c: ['key', 'Two sides of the class file: produce it yourself (API), and process it only once (CDS, AOT cache).'], on: ['jvm'], bad: ['jvm'], note: 'Started Application in 4.1 seconds (process running for 4.6)', m: ['load, verify, link', '4.1 s', 'jars'] },
    { tag: 'THEORY', n: 'Why an API', h: 'ASM was always one version behind',
      p: ['Everybody who worked with bytecode used **ASM**: Spring, Hibernate (through ByteBuddy), Mockito, even the JDK itself had a copy inside. Since Java 9 there is a new class file version every six months. If a framework meets version 69 and its ASM only knows 68, it fails with `Unsupported class file major version 69`. That is the most frequent error after updating the JDK.',
        'And the JDK itself had the problem in a circle: ASM could support version N only after N was finished, but the JDK needed it for N. With `java.lang.classfile` (JEP 484) the library is part of the JDK and always knows the current version. Since Java 24 the JDK uses it internally, for lambdas and proxies, for example. Frameworks are changing over step by step; Spring 7 can use it.'],
      c: ['warn', '“Unsupported class file major version 69”: not your code, but an old ASM or ByteBuddy. Update the library.'], v: 'Java 24: JEP 484', on: ['api'], o: { mem: { c: ['ASM 9.x knows up to version n', 'JDK n + 1 → IllegalArgumentException', 'java.lang.classfile: always current'], hl: [1] } }, note: 'java.lang.IllegalArgumentException: Unsupported class file major version 69', m: ['-', '-', 'JDK'] },
    { tag: 'CODE', n: 'Reading', h: '`ClassFile.of().parse(bytes)`',
      p: ['The result is a `ClassModel`, an immutable tree: `methods()`, `fields()`, `attributes()`, each method with an optional `code()`, which is a list of elements. These are sealed interfaces and records, so you evaluate them with pattern matching: `if (e instanceof InvokeInstruction inv) …`. There are no visitors with twenty callbacks, as in ASM; you iterate with normal loops and streams.',
        'This makes small checks of your own easy: which methods call `System.exit`? Which classes use a forbidden package? Who still calls the deprecated method, in jars whose source you do not have? Our second program finds the callers of a method in its own class file. Everything is parsed lazily, so a look at thousands of classes is quick.'],
      c: ['tip', 'Model + pattern matching: switch (element) { case InvokeInstruction i -> …; case FieldInstruction f -> …; default -> {} }'], on: ['api'], o: { mem: { c: ['ClassModel → MethodModel → CodeModel', 'element: InvokeInstruction, LoadInstruction …', 'inv.owner(), inv.name(), inv.type()'], hl: [1] } }, note: 'for (MethodModel m : ClassFile.of().parse(bytes).methods()) …', m: ['parse', '-', 'bytes'] },
    { tag: 'CODE', n: 'Generating', h: 'A class from a lambda',
      p: ['`ClassFile.of().build(ClassDesc.of("Gen"), cb -> cb.withMethodBody("twice", MethodTypeDesc.of(CD_int, CD_int), ACC_PUBLIC | ACC_STATIC, code -> code.iload(0).iconst_2().imul().ireturn()))` returns a `byte[]`. Types are described with `ClassDesc` and `MethodTypeDesc` from `java.lang.constant`, so the classes need not exist. Stack size, constant pool and stack maps are computed by the API.',
        'With `MethodHandles.lookup().defineHiddenClass(bytes, true)` you load the result as a **hidden class**: it has no name by which others can find it and can be unloaded on its own. This is how the JDK itself makes the classes for lambdas. `ClassFile.verify(bytes)` returns a list of errors before you load it.'],
      c: ['key', 'build describes the class from top to bottom; the API does the bookkeeping, you only write the instructions.'], on: ['api'], o: { mem: { c: ['build → byte[]', 'verify → []', 'defineHiddenClass → Class<?>'], hl: [0] } }, note: 'code.iload(0).iconst_2().imul().ireturn()', m: ['build', '-', 'lambda'] },
    { tag: 'CODE', n: 'Transforming', h: 'Changing a class element by element',
      p: ['A transformation is a function `(builder, element) → …`: pass on an element unchanged with `builder.with(element)`, or leave it out, or write others in its place. `ClassFile.of().transformClass(model, ClassTransform.transformingMethodBodies(codeTransform))` applies this to all method bodies. So you could put a time measurement around each method, or replace calls.',
        'Agents work in this way: a `ClassFileTransformer` receives the bytes of each class while it is loaded, and returns changed ones. Code coverage (JaCoCo), tracing (OpenTelemetry), and mocking are built on it. In your own application you will rarely write one; it is important to know that the code that runs may be different from the code in the jar.'],
      c: ['tip', 'A strange stack trace with methods that are not in your source? An agent has transformed the class.'], on: ['api', 'jvm'], f: [['api', 'jvm', 'good', 'agent']], o: { mem: { c: ['element → builder.with(element)', 'bipush 100 → builder.loadConstant(200)', 'return → call log, then return'], hl: [1] } }, note: 'java -javaagent:opentelemetry-javaagent.jar -jar app.jar', m: ['transform', '-', 'model'] },
    { tag: 'THEORY', n: 'Anatomy of a start', h: 'Where do the seconds go?',
      p: ['A JVM start has four parts. The JVM itself: about 40 ms. Loading and linking **classes**: for “Hello” about 450, for Spring 10 000 to 15 000. Running **your initialization**: scanning the class path, creating beans, opening connections. And **warm-up**: the code runs interpreted first, then with C1, and reaches its full speed only after thousands of executions, often minutes later.',
        'So “start time” and “time until full speed” are two figures. CDS lowers the second part. The AOT cache lowers it further and begins with the fourth. Your own initialization is not touched by either: if a bean waits two seconds for a server, no cache helps. So first look at what the application does itself, for example with `-Xlog:startuptime` or Spring’s startup endpoint.'],
      c: ['key', 'Measure first: class loading, own initialization, or warm-up? Each has a different cure.'], on: ['jvm'], o: { mem: { c: ['JVM 0.04 s', 'classes 1.6 s', 'own initialization 2.2 s', 'warm-up: minutes'], hl: [1, 3] } }, note: '-Xlog:class+load | find /c "source:"', m: ['all', '4.1 s', '-'], hub: [['docker', 'container-lifecycle']] },
    { tag: 'CONCEPT', n: 'CDS', h: 'Class data sharing: parsed classes from a file',
      p: ['A CDS archive contains the metaspace structures of classes in a form which is mapped into memory and is ready for use: no searching, parsing or verifying. Several JVMs on one machine share the pages. For about 1300 classes of the JDK there is a **default archive** (`lib/server/classes.jsa`), used automatically since Java 12; `-Xshare:off` turns it off, and “Hello” then takes nearly twice as long.',
        'For **your** classes (AppCDS): `java -XX:ArchiveClassesAtExit=app.jsa -jar app.jar`, exercise it briefly, end it. Then start with `java -XX:SharedArchiveFile=app.jsa -jar app.jar`. Or simply `-XX:+AutoCreateSharedArchive -XX:SharedArchiveFile=app.jsa` (19): the JVM creates and renews the file itself. Typical gain with Spring: 30 to 40 % of the start time.'],
      c: ['tip', 'Spring Boot: first unpack the jar (java -Djarmode=tools -jar app.jar extract), then CDS works for all classes.'], v: 'default archive: 12 · dynamic: 13 · auto: 19', on: ['cds', 'jvm'], f: [['cds', 'jvm', 'good', 'map']], o: { mem: { c: ['Xshare:off   0.19 s', 'default CDS  0.12 s', '(“Hello” on the test machine)'], hl: [1] } }, note: '[class,load] Hello source: shared objects file (top)', m: ['classes', '2.7 s', 'app.jsa'] },
    { tag: 'VERSION', n: 'AOT cache', h: 'The training run remembers more',
      p: ['JEP 483 (Java 24) extends CDS: the cache contains classes not only parsed but **loaded and linked**, including the results for lambdas. Java 25 adds two things: creation in **one** step (JEP 514), and **method profiles** from the training run (JEP 515), so that the JIT knows at once which methods are hot. Java 26 allows the cache with any garbage collector, ZGC included (JEP 516).',
        '`java -XX:AOTCacheOutput=app.aot -cp app.jar com.acme.App` is the training: a typical run in which the JVM observes. At the end it starts a second process which writes the cache. Afterwards: `java -XX:AOTCache=app.aot -cp app.jar com.acme.App`. The JEP reports 42 % less start time for “Hello” with Streams and for Spring PetClinic.'],
      c: ['key', 'The cache is an accelerator, not a replacement: the same bytecode, the same semantics, the JIT still works.'], v: '24: JEP 483 · 25: JEP 514, 515 · 26: JEP 516', on: ['aot', 'jvm'], f: [['aot', 'jvm', 'good', 'map']], o: { mem: { c: ['training: -XX:AOTCacheOutput=app.aot', 'production: -XX:AOTCache=app.aot', 'contains: linked classes, lambdas, profiles'], hl: [0, 1] } }, note: 'AOTCache creation is complete: app.aot 10289152 bytes', m: ['classes, warm-up', '2.4 s', 'app.aot'] },
    { tag: 'PROBLEM', n: 'Refused', h: 'When the JVM ignores the cache',
      p: ['The cache is valid only for exactly the **same JVM build**, the same operating system and processor architecture, and the same class path (jars unchanged, at most longer at the end). Also compressed pointers must match: a cache created with G1 does not fit to ZGC, as our test on Java 26 and 27 shows; so train with the garbage collector you use later. Directories with classes on the class path are not supported, only jars.',
        'If something does not match, the JVM by default prints a warning and starts normally, without the cache. This is safe, but easily overlooked: suddenly the start is slow again, and nobody knows since when. With `-XX:AOTMode=on` it refuses to start instead. That is useful in a test in the pipeline; in production leave it at `auto`.'],
      c: ['warn', 'Build the cache in the image, after the last change to the JDK and the jars. Otherwise it is worthless.'], bad: ['aot'], on: ['jvm'], o: { mem: { c: ['other JDK build ✗', 'jar changed ✗', 'trained with G1, started with ZGC ✗', '→ warning, normal start'], hl: [3] } }, note: 'The AOT cache version 0x14 does not match the required version 0x13.', m: ['classes', '4.1 s', 'jars again'] },
    { tag: 'CASE', n: 'In the image', h: 'A Dockerfile with a training run',
      p: ['The cache belongs in the container image. A good place is a last build stage: copy the jars, run the application once for training, keep the file. The training run must end by itself: Spring Boot offers `-Dspring.context.exit=onRefresh`, which stops after creating the context. Better is a run which also processes some typical requests, since the profiles are then more valuable.',
        'Watch for side effects: the training starts your **real** application, so without a database and without secrets. Use a profile with stubs. And the cache makes the image 50 to 200 MB larger. If pods are started rarely, it is hardly worth it; with autoscaling, where each second of starting counts, it is.'],
      c: ['tip', 'Compare before introducing it: start time and time until the p99 is stable, with and without the cache.'], on: ['aot', 'cds'], o: { mem: { c: ['FROM eclipse-temurin:25-jre', 'COPY app/ .', 'RUN java -XX:AOTCacheOutput=app.aot … -Dspring.context.exit=onRefresh', 'ENTRYPOINT java -XX:AOTCache=app.aot …'], hl: [2] } }, note: 'RUN java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar app.jar', m: ['training', 'build time', 'image'], hub: [['docker', 'containerize-fastapi']] },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'AOT cache, native image, CRaC',
      p: ['**GraalVM native image** compiles everything in advance: start in 50 ms and a small memory footprint, but a closed world (reflection must be declared), long builds, and lower peak throughput without profiles. **CRaC** takes a snapshot of a warmed-up process and continues it: very quick, but open files, sockets and secrets in the memory image need care, and it needs Linux and a special JDK.',
        'The **AOT cache** stays an ordinary JVM: dynamic loading, agents, all tools work, the JIT optimizes further. It brings less (perhaps half the time instead of a hundredth), and costs almost nothing in risk. The order of trying is therefore: default CDS (already active), AOT cache, and only if seconds are really too much, native image.'],
      c: ['key', 'Little risk, half the time: AOT cache. A hundredth of the time, but closed world: native image.'], on: ['aot', 'jvm'], note: 'Project Leyden: move work from run time to a training run, step by step', m: ['-', '-', '-'],
      table: [['', 'JVM', '+ AOT cache', 'native image', 'CRaC'], ['Start (Spring, typical)', '4 s', '2 s', '0.1 s', '0.1 s'], ['Peak throughput', 'best', 'best', 'lower', 'best'], ['Dynamic classes, agents', 'yes', 'yes', 'restricted', 'yes'], ['Build', 'seconds', '+ training run', 'minutes', '+ snapshot'], ['Risk', '-', 'small', 'reflection', 'state in the image']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about this',
      p: ['“What is CDS?” A file with classes already parsed, mapped into memory and shared by several JVMs. “What does the AOT cache add?” Linked classes, lambdas, since 25 profiles as well. “Does the cache contain machine code?” As of Java 27 no; the JIT still compiles at run time. “Is it portable?” No: the same build, platform and class path.',
        '“How would you change bytecode today?” With `java.lang.classfile`, or with ByteBuddy if it must run on older versions. “Why is a Java start slow?” Class loading, your own initialization, warm-up; with figures for your own service you make a good impression. “What is Project Leyden?” The project under whose roof the AOT cache is developed.'],
      c: ['tip', 'Say “training run”: it shows that you have understood the idea behind Leyden.'], on: ['api', 'cds', 'aot', 'jvm'], note: 'JEP 483, 514, 515, 516 (Leyden)   ·   JEP 484 (Class-File API)', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Class-File API, CDS and AOT in one table',
      p: ['Use the API if you want to read or produce class files. Use the caches if a start is too slow and your measurement shows that class loading and warm-up are the cause.',
        'With this, the part about classes is finished. The next module deals with the objects created from them: where they live, how large they are, and how the garbage collector gets rid of them.'],
      c: ['key', 'Train with the same JDK, jars and garbage collector as in production, and check that the cache is really used.'], on: ['api', 'cds', 'aot', 'jvm'], note: '-Xlog:class+load: “source: shared objects file”', m: ['all', 'half', 'cache'],
      table: [['Task', 'Means'], ['Which calls are in this jar?', 'ClassFile.of().parse(bytes)'], ['Generate a class', 'ClassFile.of().build(…), defineHiddenClass'], ['Change classes while loading', 'agent + transformClass'], ['Faster start, Java 13–23', '-XX:ArchiveClassesAtExit, -XX:SharedArchiveFile'], ['Faster start, Java 25+', '-XX:AOTCacheOutput, -XX:AOTCache'], ['Is it used?', '-Xlog:class+load, -XX:AOTMode=on in the test']] },
  ],
  code: { title: 'JAVA', name: 'GenerateAndChange.java', jdk: 25, noviz: true, src: `import java.lang.classfile.*;
import java.lang.classfile.instruction.*;
import java.lang.constant.*;
import java.lang.invoke.*;
import static java.lang.constant.ConstantDescs.*;

public class Main {
    static Class<?> load(byte[] b) throws Exception { return MethodHandles.lookup().defineHiddenClass(b, true).lookupClass(); }

    public static void main(String[] args) throws Exception {
        // public static int twice(int n) { return n * 2 + 100; }
        byte[] gen = ClassFile.of().build(ClassDesc.of("Gen"), cb -> cb
            .withFlags(ClassFile.ACC_PUBLIC)
            .withMethodBody("twice", MethodTypeDesc.of(CD_int, CD_int), ClassFile.ACC_PUBLIC | ClassFile.ACC_STATIC,
                code -> code.iload(0).iconst_2().imul().bipush(100).iadd().ireturn()));
        System.out.println("errors " + ClassFile.of().verify(gen) + ", twice(21) = " + load(gen).getMethod("twice", int.class).invoke(null, 21));

        // what is in it?
        ClassModel model = ClassFile.of().parse(gen);
        System.out.print("version " + model.majorVersion() + ", code:");
        for (MethodModel m : model.methods())
            for (CodeElement e : m.code().orElseThrow())
                if (e instanceof Instruction i) System.out.print(" " + i.opcode().name().toLowerCase());
        System.out.println();

        // replace each constant 100 by 1000, pass everything else on unchanged
        CodeTransform t = (code, e) -> {
            if (e instanceof ConstantInstruction c && c.constantValue().equals(100)) code.loadConstant(1000);
            else code.with(e);
        };
        byte[] changed = ClassFile.of().transformClass(model, ClassTransform.transformingMethodBodies(t));
        System.out.println("after the change: " + load(changed).getMethod("twice", int.class).invoke(null, 21));

        // a wrong body: adds although only one value is on the stack
        byte[] bad = ClassFile.of(ClassFile.StackMapsOption.DROP_STACK_MAPS).build(ClassDesc.of("Bad"), cb -> cb
            .withMethod("f", MethodTypeDesc.of(CD_int), ClassFile.ACC_PUBLIC | ClassFile.ACC_STATIC, mb -> mb
                .withCode(code -> code.iconst_1().iadd().ireturn())));
        System.out.println("verifier finds " + (ClassFile.of().verify(bad).isEmpty() ? "nothing" : "an error"));
    }
}`, out: `errors [], twice(21) = 142
version 69, code: iload_0 iconst_2 imul bipush iadd ireturn
after the change: 1042
verifier finds an error` },
  codes: [
    { title: 'JAVA', name: 'WhoCalls.java', jdk: 25, noviz: true, note: 'A check of your own architecture rules in thirty lines.', src: `import java.io.*;
import java.lang.classfile.*;
import java.lang.classfile.instruction.*;
import java.util.*;

public class Main {
    static void stop() { System.exit(1); }
    static int parse(String s) { try { return Integer.parseInt(s); } catch (NumberFormatException e) { stop(); return 0; } }
    static Integer boxed(int i) { return i; }

    // every call in the class, as “caller → owner.name”
    static List<String> calls(byte[] bytes) {
        List<String> out = new ArrayList<>();
        for (MethodModel m : ClassFile.of().parse(bytes).methods())
            m.code().ifPresent(code -> code.forEach(e -> {
                if (e instanceof InvokeInstruction inv)
                    out.add(m.methodName() + " → " + inv.owner().asInternalName().replace('/', '.') + "." + inv.name());
            }));
        return out;
    }

    public static void main(String[] args) throws IOException {
        byte[] self;
        try (InputStream in = Main.class.getResourceAsStream("Main.class")) { self = in.readAllBytes(); }
        List<String> all = calls(self);
        all.stream().filter(c -> c.endsWith("System.exit")).forEach(c -> System.out.println("forbidden: " + c));
        all.stream().filter(c -> c.endsWith("Integer.valueOf")).forEach(c -> System.out.println("boxing:    " + c));
        all.stream().filter(c -> c.startsWith("parse ")).forEach(c -> System.out.println("parse:     " + c));
    }
}`, out: `forbidden: stop → java.lang.System.exit
boxing:    boxed → java.lang.Integer.valueOf
parse:     parse → java.lang.Integer.parseInt
parse:     parse → Main.stop` },
    { title: 'SHELL', name: 'CDS and AOT cache', src: `# Java 13+: archive for the classes of the application
java -XX:ArchiveClassesAtExit=app.jsa -cp app.jar com.acme.App
java -XX:SharedArchiveFile=app.jsa    -cp app.jar com.acme.App

# Java 25+: AOT cache, one training run
java -XX:AOTCacheOutput=app.aot -cp app.jar com.acme.App
#   Temporary AOTConfiguration recorded: app.aot.config
#   Launching child process … to assemble AOT cache app.aot
#   AOTCache creation is complete: app.aot 10289152 bytes
java -XX:AOTCache=app.aot -cp app.jar com.acme.App

# is it used?  →  “source: shared objects file”
java -XX:AOTCache=app.aot -Xlog:class+load -cp app.jar com.acme.App

# measured with “Hello” (milliseconds, Windows, 8 cores)
#   -Xshare:off 175–227   default CDS 113–143   AOT cache 107–130` },
  ],
  quiz: [
    ['After updating to Java 25 a test library fails with “Unsupported class file major version 69”. What helps?', ['A larger heap', 'A newer version of ASM or ByteBuddy, i.e. of the library', 'javac -source 25', '-Xshare:off'], 1, 'Its bytecode library does not know the new version yet.'],
    ['What is **not** in the AOT cache of Java 25?', ['Compiled machine code of your methods', 'Linked classes', 'Method profiles', 'Prepared lambdas'], 0, 'The JIT still compiles at run time.'],
    ['The JDK in the image was updated, the app.aot not. What happens with the default setting?', ['The JVM crashes', 'Wrong results', 'The cache is adapted', 'A warning, and a normal start without the cache'], 3, 'With -XX:AOTMode=on it would refuse to start.'],
  ],
  cheat: ['ClassFile.of().parse / build / transformClass / verify (final 24).', 'Elements + pattern matching instead of visitors.', 'Start = JVM + classes + own initialization + warm-up.', 'CDS: parsed classes; default archive for the JDK since 12.', 'AOT cache: -XX:AOTCacheOutput=x (training), -XX:AOTCache=x (25+).', 'Valid only for the same JDK build, platform, jars and pointer mode.', 'AOTMode=on in the pipeline, auto in production.'],
}),
};
