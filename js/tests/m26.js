export default {
'class-file-format': [
  ['m', 'With which four bytes does every class file begin?', ['CA FE BA BE', '50 4B 03 04', '7F 45 4C 46', 'CA FE D0 0D'], 0, '50 4B is a ZIP file, and thus a jar.'],
  ['m', 'Class file version 61 belongs to …', ['Java 8', 'Java 11', 'Java 17', 'Java 21'], 2, 'Subtract 44 from the version: 61 − 44 = 17.'],
  ['m', 'Which classes can a Java 21 JVM run?', ['Only version 65', 'Versions up to 65', 'Versions from 65 on', 'All versions'], 1, 'Older ones always, newer ones never.'],
  ['m', 'What does the constant pool contain?', ['The values of all variables', 'The bytecode', 'The source lines', 'Texts, names, references and constants of the class'], 3, 'Everything else refers to it by number.'],
  ['m', 'What is the descriptor of `void f(String s, int n)`?', ['(Ljava/lang/String;I)V', 'V(String,int)', '(LString;I)V', '(Ljava.lang.String;I)V'], 0, 'L, the full name with slashes, then a semicolon.'],
  ['m', 'Which letter stands for `long`?', ['L', 'D', 'J', 'G'], 2, 'L already introduces class names.'],
  ['m', 'Which letter stands for `boolean`?', ['B', 'Z', 'O', 'T'], 1, 'B was already taken by byte.'],
  ['m', 'What does `[[I` mean?', ['Two int parameters', 'List<Integer>', 'Integer[]', 'int[][]'], 3, 'One bracket per dimension.'],
  ['m', 'How is the constructor called in the class file?', ['<init>', 'new', 'The name of the class', '<clinit>'], 0, '<clinit> is the static initializer.'],
  ['m', 'What is the advantage of `javac --release 17` over `-source 17 -target 17`?', ['It compiles faster', 'The code becomes smaller', 'It also checks against the API of Java 17', 'It includes the JDK'], 2, 'Otherwise newer methods slip in and fail at run time.'],
  ['m', 'What does minor version 65535 mean?', ['A damaged file', 'The class was compiled with preview features', 'A debug version', 'A module'], 1, 'It runs only on the same major version with --enable-preview.'],
  ['m', 'Library A changes `public static final int MAX = 100` to 200. B is not recompiled. What does B use?', ['200', '0', 'It throws NoSuchFieldError', '100'], 3, 'The compiler copied the constant into B.'],
  ['m', 'Where are generic type arguments of a field declaration kept?', ['In the Signature attribute', 'In the descriptor', 'In the access flags', 'Nowhere'], 0, 'Reflection and the compiler read them there.'],
  ['m', 'Which attribute gives stack traces their line numbers?', ['SourceFile', 'LocalVariableTable', 'LineNumberTable', 'StackMapTable'], 2, 'SourceFile contributes the name of the file.'],
  ['m', 'What happens to an attribute that the JVM does not know?', ['VerifyError', 'It is ignored', 'ClassFormatError', 'It is executed'], 1, 'So the format could grow over the years.'],
  ['m', 'What identifies a method for the JVM within a class?', ['Only the name', 'The name and the number of parameters', 'The position in the file', 'The name and the descriptor, including the return type'], 3, 'Therefore changing a return type breaks compiled callers.'],
  ['m', 'How many class files does `class A { class B {} Runnable r = new Runnable() { public void run() {} }; }` give?', ['3', '1', '2', '4'], 0, 'A, A$B and A$1.'],
  ['m', 'Frameworks see the parameter names `arg0`, `arg1`. Which compiler option is missing?', ['-g', '-proc:full', '-parameters', '--release'], 2, 'Spring Boot’s build plugins turn it on.'],
  ['m', 'What is the maximum size of the bytecode of one method?', ['4 KB', '64 KB', '1 MB', 'Unlimited'], 1, 'Otherwise: error: code too large.'],
  ['m', 'A call fails with `NoSuchMethodError` though the method exists in the source. Most likely cause?', ['Too little memory', 'A missing import', 'The method is private', 'Another version of the library with a different descriptor is on the class path'], 3, 'Check the jar really used with javap.'],
  ['o', `System.out.println(int.class.descriptorString() + long.class.descriptorString() + boolean.class.descriptorString() + byte.class.descriptorString());`, ['ILBB', 'IJZB', 'ILZB', 'IJBZ'], 1, 'long is J, boolean is Z.'],
  ['o', `System.out.println(String[][].class.getName() + " " + int[].class.getName());`, ['String[][] int[]', '[[Ljava/lang/String; [I', '[[Ljava.lang.String; [I', '[[String [int'], 2, 'getName uses the descriptor form, but with dots.'],
  ['o', `System.out.println(java.lang.invoke.MethodType.methodType(void.class, String[].class).toMethodDescriptorString());`, ['([Ljava/lang/String;)V', '(Ljava/lang/String;)V', 'V([Ljava/lang/String;)', '([Ljava.lang.String;)V'], 0, 'The descriptor of main.'],
  ['o', `var t = java.lang.invoke.MethodType.fromMethodDescriptorString("(IJLjava/lang/Object;)[D", null);
System.out.println(t.parameterCount() + " " + t.returnType().getSimpleName());`, ['2 double[]', '3 Double', '4 double[]', '3 double[]'], 3, 'int, long, Object; the result is double[].'],
  ['o', `try (var in = new java.io.DataInputStream(String.class.getResourceAsStream("String.class"))) {
    System.out.println(Integer.toHexString(in.readInt()));
}`, ['7f454c46', 'cafebabe', '504b0304', 'CAFEBABE'], 1, 'Classes of the JDK have the same format.'],
  ['o', `class Box<T> { T v; java.util.List<String> names; }
public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println(Box.class.getDeclaredField("v").getType().getSimpleName() + " "
            + Box.class.getDeclaredField("names").getGenericType());
    }
}`, ['T java.util.List', 'Object java.util.List', 'Object java.util.List<java.lang.String>', 'T java.util.List<java.lang.String>'], 2, 'The descriptor is erased, the Signature attribute keeps the declaration.'],
  ['o', `abstract class Shape { abstract Object id(); }
class Sq extends Shape { String id() { return "q"; } }
public class Main {
    public static void main(String[] args) {
        int n = 0, bridges = 0;
        for (var m : Sq.class.getDeclaredMethods()) { n++; if (m.isBridge()) bridges++; }
        System.out.println(n + " " + bridges);
    }
}`, ['2 1', '1 0', '1 1', '2 0'], 0, 'Two methods id that differ only in the return type; the bridge is generated.'],
  ['o', `class Outer { class In { } static class Nest { } }
public class Main {
    public static void main(String[] args) {
        System.out.println(Outer.In.class.getName() + " " + Outer.Nest.class.getSimpleName());
    }
}`, ['Outer.In Nest', 'Outer/In Nest', 'In Outer$Nest', 'Outer$In Nest'], 3, 'The binary name uses $, and so does the name of the file.'],
  ['o', `class P { public static final int A = 1; private volatile int b; }
public class Main {
    public static void main(String[] args) throws Exception {
        int f = P.class.getDeclaredField("A").getModifiers();
        System.out.println(Integer.toHexString(f) + " " + java.lang.reflect.Modifier.toString(f));
    }
}`, ['9 public static', '19 public static final', '7 public static final', '18 static final'], 1, '0x01 + 0x08 + 0x10.'],
  ['o', `enum Color { RED, GREEN }
public class Main {
    public static void main(String[] args) {
        var names = new java.util.TreeSet<String>();
        for (var m : Color.class.getDeclaredMethods()) if (!m.isSynthetic()) names.add(m.getName());
        System.out.println(names);
    }
}`, ['[]', '[RED, GREEN]', '[valueOf, values]', '[name, ordinal]'], 2, 'The compiler writes these two; name and ordinal are inherited from Enum.'],
  ['o', `class C { static int n = 5; }
public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println(C.class.getDeclaredConstructors().length + " " + C.class.getDeclaredMethods().length);
    }
}`, ['1 0', '0 0', '1 1', '0 1'], 0, 'The default constructor is generated; <clinit> is not shown by reflection.'],
  ['o', `int major = 69;
System.out.println("Java " + (major - 44) + ", hex " + Integer.toHexString(major));`, ['Java 21, hex 41', 'Java 25, hex 69', 'Java 27, hex 45', 'Java 25, hex 45'], 3, 'In a hex dump 00 45 stands at bytes 6 and 7.'],
  ['t', 'Describe the structure of a class file.', 'A class file is a compact sequence of bytes in big-endian order. It begins with the magic number CAFEBABE and the minor and major version. Then follows the constant pool, a numbered table with all texts, class names, references to fields and methods, and larger constants. After it come the access flags, the class itself, its superclass and its interfaces, all as numbers into the pool.\nThen there are the fields and the methods, each with flags, name, descriptor and attributes, and at the end attributes of the class. The bytecode is in the attribute Code of a method, together with the maximum stack depth, the number of local variables and the exception table. Unknown attributes are skipped, so the format can be extended. Other classes are referred to only by name and are linked at run time.'],
  ['t', 'What does `UnsupportedClassVersionError` mean, and how do you solve it?', 'The class was compiled for a newer Java version than the one it runs on. The message contains both numbers: 69.0 is Java 25, 65.0 is Java 21, as the number is the version plus 44. A JVM runs older files, but never newer ones, since it might not know instructions or attributes in them.\nThere are two solutions: run it on a newer JVM, or compile it for the older one with javac --release 21. If the class comes from a library, you need a version of the library for your Java, or a newer JVM. Typical causes are a build server with another JDK than production, or a JAVA_HOME that points to an old installation. With javap -v and the line major version you check any class in a jar.'],
  ['t', 'What is the difference between source and binary compatibility? Give an example.', 'A change is source compatible if existing code compiles again without changes, and binary compatible if already compiled classes go on working without recompilation. For the JVM a method is identified by its name and descriptor, that is, all parameter types and the return type. A compiled caller contains exactly this text.\nIf a library changes log(Object) to log(Object...), or a parameter from ArrayList to List, all calls in the source still compile. But the old class file looks for the old descriptor and fails with NoSuchMethodError. Adding a new overload and keeping the old method, perhaps deprecated, would be compatible both ways. Tools such as japicmp compare two jars in the build and report such breaks.'],
  ['t', 'Why can a changed constant keep its old value in another jar?', 'A static final field of a primitive type or String with a constant expression is a compile-time constant. The compiler inserts its value directly wherever it is used: B contains the instruction bipush 100 or its own pool entry, and no reference to the field of class A. If A is later delivered with 200 and B is not recompiled, B keeps 100, without any message.\nTherefore only true constants should be published like that. For values that may change, such as limits or version numbers, a method is better, or an initialization which is no constant expression. In one project with a complete build there is no problem; incremental builds, however, must know this dependency.'],
  ['t', 'What information from the source is missing in the class file, and what is kept?', 'Comments, formatting and annotations with SOURCE retention such as @Override are missing. Names of local variables are contained only with -g, parameter names only with -parameters. Type arguments are erased in the code: a List<String> is a plain List in the instructions, and the compiler adds casts when elements are read.\nKept are the names of classes, fields and methods, line numbers by default, annotations with CLASS and RUNTIME retention, and the generic signatures of declarations in the Signature attribute. With the latter, reflection can find out that a field is a List<String>. Decompilers rebuild a readable source from this. So a class file is no protection for algorithms, passwords or keys; obfuscators rename things, but do not hide constants.'],
  ['t', 'For which practical problems do you use `javap`?', 'First, for versions: javap -v shows the major version and thus for which Java a library was built. Second, for linkage errors: in the case of NoSuchMethodError I look with javap -p -cp at the signature in the jar that is really on the class path, and not at the one I find in the documentation.\nThird, for questions about the compiler: what becomes of a switch on strings, a record, a lambda, or a try-with-resources? With -c one sees the instructions, for example that a concatenation is an invokedynamic, or that an innocent loop calls Integer.valueOf each time. Fourth, descriptors for JNI with -s. It is part of every JDK, works without the source, and answers in seconds what would otherwise be a guess.'],
  ['t', 'Explain descriptors and read `(Ljava/util/Map;[Ljava/lang/String;Z)J`.', 'A descriptor writes types as short text. Primitive types have one letter: B byte, C char, D double, F float, I int, J long, S short, Z boolean, and V for void. A class is L, the full name with slashes and a semicolon. Each array dimension is an opening bracket in front. A method has its parameters in round brackets without separators, followed by the return type.\nThe example thus has three parameters, a Map, a String[] and a boolean, and returns a long: long f(Map m, String[] s, boolean b). Type arguments do not appear, since they are erased. Descriptors are found in javap output, in JNI, in tools which generate bytecode, and in error messages about missing methods.'],
  ['t', 'What does the compiler generate that is not in the source?', 'A class without a constructor gets a default constructor <init>. All static initializers and initial values of static fields are collected in <clinit>. A lambda becomes a private synthetic method, for example lambda$main$0, and an invokedynamic at the place of use. An enum gets values and valueOf and an array of its constants; a record gets the canonical constructor, accessors, and equals, hashCode and toString.\nWith generics and covariant return types bridge methods are created: they have the erased signature, and forward to the real method. Inner classes get a hidden field for the outer instance, if they use it. In addition there are the casts after reading from generic containers, boxing calls and, in a try-with-resources, the code for closing and for suppressed exceptions.'],
  ['t', 'How does the class file format contribute to “write once, run anywhere”?', 'It describes programs for an abstract machine, not for a processor. Sizes are fixed: an int has 32 bits everywhere; the byte order is big-endian, whatever the computer uses. Instructions work on a stack and not on registers, whose number differs from processor to processor. Other classes are named as text, and not by addresses.\nEvery platform has its own JVM, which loads and verifies these files and interprets them or translates them into machine code. So the same jar runs on Windows with x64 and Linux with ARM. The limits lie outside of the format: paths, line ends, native libraries, time zones. And it applies forward only: older files run on newer JVMs, but not the other way round.'],
  ['t', 'How can the class file format be extended without breaking old programs?', 'By attributes. A class, field, method or code block has a list of attributes, each with a name, a length and data. A JVM that does not know a name uses the length to skip it. So generics got Signature, lambdas BootstrapMethods, records Record, sealed classes PermittedSubclasses, without changing the basic structure from 1996. New kinds of entries in the constant pool and new instructions are bound to a higher major version.\nThe version makes sure that old JVMs do not run something they cannot understand: they refuse it with UnsupportedClassVersionError. In the other direction new JVMs keep the rules for old versions, for example a less strict verification for files before version 50. In this way a library compiled in 1998 still runs today.'],
  ['c', 'Read a descriptor', 'Write `class Desc` with `static java.util.List<String> parse(String descriptor)`: for a method descriptor, the parameter types in Java notation, and the return type as the **last** element. `"(I[Ljava/lang/String;)V"` → `[int, java.lang.String[], void]`.', `import java.util.*;

class Desc {
    static List<String> parse(String d) {
        return List.of(d.split(";"));
    }
}`, `checkEq(List.of("void"), Desc.parse("()V"), "no parameters");
checkEq(List.of("int", "java.lang.String[]", "void"), Desc.parse("(I[Ljava/lang/String;)V"), "example");
checkEq(List.of("long", "double[][]", "boolean", "java.util.Map", "byte"), Desc.parse("(J[[DZLjava/util/Map;)B"), "mixed");
checkEq(List.of("char", "short", "float", "int[]"), Desc.parse("(CSF)[I"), "array as the result");`, `import java.util.*;

class Desc {
    static List<String> parse(String d) {
        List<String> out = new ArrayList<>();
        int i = 1;
        while (i < d.length()) {
            if (d.charAt(i) == ')') { i++; continue; }
            int dims = 0;
            while (d.charAt(i) == '[') { dims++; i++; }
            String t = switch (d.charAt(i)) {
                case 'I' -> "int"; case 'J' -> "long"; case 'Z' -> "boolean"; case 'B' -> "byte"; case 'C' -> "char";
                case 'S' -> "short"; case 'F' -> "float"; case 'D' -> "double"; case 'V' -> "void";
                default -> { int end = d.indexOf(';', i); String n = d.substring(i + 1, end).replace('/', '.'); i = end; yield n; }
            };
            i++;
            out.add(t + "[]".repeat(dims));
        }
        return out;
    }
}`],
  ['c', 'Which Java version?', 'Write `class Version` with `static String of(byte[] classFile)`: `"Java 21"` for major 65, with preview features (minor 65535) `"Java 21 preview"`; major 48 and lower (up to 1.4) as `"Java 1.4"`, `"Java 1.3"` …. If the magic number is missing or the array is too short: `IllegalArgumentException("not a class file")`.', `class Version {
    static String of(byte[] b) {
        return "Java " + (b[7] - 44);
    }
}`, `java.util.function.IntFunction<byte[]> f = v -> new byte[]{(byte) 0xCA, (byte) 0xFE, (byte) 0xBA, (byte) 0xBE, (byte) (v >> 24), (byte) (v >> 16), (byte) (v >> 8), (byte) v, 0, 9};
checkEq("Java 21", Version.of(f.apply(65)), "65");
checkEq("Java 8", Version.of(f.apply(52)), "52");
checkEq("Java 5", Version.of(f.apply(49)), "49");
checkEq("Java 1.4", Version.of(f.apply(48)), "48");
checkEq("Java 25 preview", Version.of(f.apply(0xFFFF0045)), "preview");
for (byte[] bad : List.of(new byte[0], new byte[]{(byte) 0xCA, (byte) 0xFE}, new byte[]{'P', 'K', 3, 4, 0, 0, 0, 65}))
    try { Version.of(bad); check(false, "must throw"); } catch (IllegalArgumentException e) { checkEq("not a class file", e.getMessage(), "message"); }
try (var in = String.class.getResourceAsStream("String.class")) { check(Version.of(in.readAllBytes()).startsWith("Java "), "a real one"); }`, `import java.nio.ByteBuffer;

class Version {
    static String of(byte[] b) {
        if (b.length < 8 || ByteBuffer.wrap(b).getInt() != 0xCAFEBABE) throw new IllegalArgumentException("not a class file");
        ByteBuffer in = ByteBuffer.wrap(b, 4, 4);
        int minor = in.getShort() & 0xFFFF, v = (in.getShort() & 0xFFFF) - 44;
        return "Java " + (v < 5 ? "1." + v : "" + v) + (minor == 0xFFFF ? " preview" : "");
    }
}`],
  ['c', 'Binary compatible?', 'Write `class Compat` with `static java.util.List<String> broken(java.util.Set<String> oldApi, java.util.Set<String> newApi)`: the API is given as `name:descriptor`. Return, sorted, a message for each old method that no longer exists: `"find:(I)I removed"`, or, if there is now a method of the same name with another descriptor, `"find:(I)I changed"`.', `import java.util.*;

class Compat {
    static List<String> broken(Set<String> oldApi, Set<String> newApi) {
        List<String> out = new ArrayList<>();
        for (String m : oldApi) if (!newApi.toString().contains(m.substring(0, m.indexOf(':')))) out.add(m + " removed");
        return out;
    }
}`, `checkEq(List.of(), Compat.broken(Set.of("a:()V"), Set.of("a:()V", "b:(I)V")), "adding is compatible");
checkEq(List.of("a:()V removed"), Compat.broken(Set.of("a:()V"), Set.of("ab:()V")), "another name is not the same");
checkEq(List.of("f:(I)I changed"), Compat.broken(Set.of("f:(I)I"), Set.of("f:(I)J")), "return type");
checkEq(List.of(), Compat.broken(Set.of("f:(I)I"), Set.of("f:(I)I", "f:(J)I")), "additional overload");
checkEq(List.of("f:(I)I changed", "f:(J)I changed", "z:()V removed"), Compat.broken(Set.of("z:()V", "f:(J)I", "f:(I)I"), Set.of("f:()I")), "sorted");`, `import java.util.*;
import java.util.stream.*;

class Compat {
    static List<String> broken(Set<String> oldApi, Set<String> newApi) {
        Set<String> names = newApi.stream().map(Compat::name).collect(Collectors.toSet());
        return oldApi.stream().filter(m -> !newApi.contains(m)).sorted()
            .map(m -> m + (names.contains(name(m)) ? " changed" : " removed")).toList();
    }
    private static String name(String m) { return m.substring(0, m.indexOf(':')); }
}`],
],
'bytecode-instructions': [
  ['m', 'What kind of machine does bytecode describe?', ['A register machine', 'A stack machine', 'A quantum machine', 'A Turing machine with one tape'], 1, 'Operands are taken from the stack, results go back to it.'],
  ['m', 'What is in local variable slot 0 of an instance method?', ['The first parameter', 'The return value', '`this`', 'The class'], 2, 'In static methods slot 0 is the first parameter.'],
  ['m', 'Which type does the prefix `a` stand for, as in `aload`?', ['Array', 'Any', 'Address of a method', 'Reference'], 3, 'i, l, f, d are the primitive ones.'],
  ['m', 'Which instructions does `new Point(1, 2)` contain besides the arguments?', ['new, dup, invokespecial', 'new, invokevirtual', 'invokestatic, new', 'malloc, invokespecial'], 0, 'dup, because the constructor uses up one reference.'],
  ['m', 'Which instruction calls a constructor?', ['invokevirtual', 'invokestatic', 'invokespecial', 'invokedynamic'], 2, 'The target is fixed, with the name <init>.'],
  ['m', 'Which instruction is used for `map.get(k)` with `HashMap<…> map`?', ['invokeinterface', 'invokevirtual', 'invokespecial', 'invokestatic'], 1, 'The static type is a class; with Map it would be invokeinterface.'],
  ['m', 'What does `invokedynamic` do at its first execution?', ['It starts a thread', 'It compiles the class again', 'It searches the vtable', 'It calls a bootstrap method that supplies a CallSite'], 3, 'Afterwards the place stays linked.'],
  ['m', 'What does the compiler create for `() -> System.out.println("x")`?', ['A private method and an invokedynamic', 'A file Main$1.class', 'A static nested class', 'A native stub'], 0, 'The small class is generated at run time by LambdaMetafactory.'],
  ['m', 'What does `"a" + name + n` become since Java 9?', ['Three StringBuilder calls', 'String.concat', 'One invokedynamic to StringConcatFactory', 'String.format'], 2, 'So a newer JDK can choose a better strategy.'],
  ['m', 'When does the compiler choose `tableswitch`?', ['With strings', 'If the int values are close together', 'With more than ten cases', 'Never'], 1, 'With large gaps it uses lookupswitch.'],
  ['m', 'What does a `try` block cost if no exception occurs?', ['One object', 'A stack trace', 'A system call', 'Practically nothing: there is only an entry in a table'], 3, 'The exception table is read only when something is thrown.'],
  ['m', 'How does `finally` appear in the bytecode?', ['Its code is copied to each exit', 'As an instruction finally', 'As a lambda', 'As a thread'], 0, 'Normal and exceptional ways each have a copy.'],
  ['m', 'Why are there usually two `monitorexit` for one `synchronized` block?', ['For two threads', 'A bug in javac', 'One for the normal end and one for the exceptional end', 'One per processor'], 2, 'The lock must be released in any case.'],
  ['m', 'What does `checkcast` after `list.get(0)` show?', ['A bug', 'That generics are erased and the compiler adds the cast', 'That the list contains Object', 'Autoboxing'], 1, 'ClassCastException from heap pollution is thrown here.'],
  ['m', 'Which task does the bytecode verifier have?', ['It optimizes code', 'It finds deadlocks', 'It checks licences', 'It checks types and stack heights before the code runs'], 3, 'Otherwise: VerifyError.'],
  ['m', 'A `VerifyError` appears after updating the JDK. What do you check first?', ['Tools which generate bytecode: agents, mocking library, ASM version', 'The heap size', 'The source encoding', 'The garbage collector'], 0, 'javac itself hardly ever produces invalid code.'],
  ['m', 'What does fewer bytecode instructions mean for the speed?', ['It is proportionally faster', 'It is always slower', 'Very little: the JIT optimizes, so measure with JMH', 'It needs less heap'], 2, 'Bytecode is the input of the JIT, not its result.'],
  ['m', 'How is arithmetic on `byte` and `short` done?', ['With badd and sadd', 'As int, with narrowing instructions afterwards', 'As long', 'In native code'], 1, 'That is why byte b = a + c needs a cast.'],
  ['m', 'An interface call always meets the same class. What does the JIT do?', ['It searches the itable each time', 'It interprets it', 'It throws an exception', 'It inlines the method behind a type check'], 3, 'Monomorphic calls are cheap.'],
  ['m', 'Which instruction increases an `int` variable without touching the stack?', ['iinc', 'iadd', 'iload', 'dup'], 0, 'iinc 1, 1 works directly on the slot.'],
  ['o', `int i = 5;
i = i++ + ++i;
System.out.println(i);`, ['10', '11', '12', '13'], 2, 'Push 5, i = 6, i = 7, push 7, add.'],
  ['o', `int i = 1;
int j = i++ * 2 + i;
System.out.println(i + " " + j);`, ['2 3', '2 4', '1 3', '2 6'], 1, 'The 1 is on the stack before i becomes 2: 1 * 2 + 2.'],
  ['o', `int[] a = {0, 0, 0};
int i = 0;
a[i++] = i;
a[i] = i++ + i;
System.out.println(Arrays.toString(a) + i);`, ['[1, 3, 0]2', '[0, 3, 0]2', '[1, 2, 0]2', '[0, 1, 3]2'], 0, 'Array and index are pushed first, the right side afterwards.'],
  ['o', `static int f() { int x = 1; try { return x; } finally { x = 2; } }
System.out.println(f());`, ['2', '0', 'A compile error', '1'], 3, 'The value 1 was stored before the copy of finally runs.'],
  ['o', `static int f() { try { throw new IllegalStateException(); } finally { return 7; } }
System.out.println(f());`, ['An exception', '7', '0', 'Nothing'], 1, 'The copy of finally returns and never reaches athrow.'],
  ['o', `class A { String m() { return "A"; } String call() { return m(); } }
class B extends A { String m() { return "B"; } String up() { return super.m(); } }
public class Main {
    public static void main(String[] args) {
        B b = new B();
        System.out.println(b.call() + b.up());
    }
}`, ['AA', 'AB', 'BA', 'BB'], 2, 'm() is invokevirtual, super.m() is invokespecial.'],
  ['o', `class A { static String s() { return "A"; } }
class B extends A { static String s() { return "B"; } }
public class Main {
    public static void main(String[] args) {
        A x = new B();
        System.out.println(x.s());
    }
}`, ['A', 'B', 'A compile error', 'null'], 0, 'invokestatic: the compiler chooses by the static type.'],
  ['o', `StringBuilder sb = new StringBuilder();
Runnable r1 = () -> sb.append("x");
int n = 0;
for (Runnable r : List.of(r1, r1)) { r.run(); n++; }
System.out.println(sb + " " + n + " " + (r1.getClass().isAnonymousClass()));`, ['xx 2 true', 'x 2 false', 'x 1 true', 'xx 2 false'], 3, 'A lambda is no anonymous class.'],
  ['o', `List<Integer> list = new ArrayList<>(List.of(1, 2, 3));
try { for (Integer x : list) if (x == 2) list.remove(x); System.out.println(list); }
catch (ConcurrentModificationException e) { System.out.println("CME"); }`, ['CME', '[1, 3]', '[1, 2, 3]', '[3]'], 1, 'After the removal hasNext() is false (cursor == size), so next() is never called.'],
  ['o', `String s = "Aa";
switch (s.hashCode() == "BB".hashCode() ? "BB" : "no") {
    case "Aa" -> System.out.println("Aa");
    case "BB" -> System.out.println("BB");
    default -> System.out.println("default");
}`, ['Aa', 'default', 'BB', 'A compile error'], 2, 'Equal hash codes: the generated switch must also compare with equals.'],
  ['o', `byte b = 10;
b += 300;
System.out.println(b);`, ['54', '310', 'A compile error', '127'], 0, 'iadd, then i2b: 310 − 256.'],
  ['o', `@SuppressWarnings("unchecked") List<String> l = (List<String>) (List<?>) new ArrayList<>(List.of(1));
Object o = l.get(0);
System.out.print(o + " ");
try { String s = l.get(0); } catch (ClassCastException e) { System.out.println("CCE"); }`, ['CCE', '1 1', '1 null', '1 CCE'], 3, 'checkcast is added only where a String is needed.'],
  ['t', 'Explain the stack machine with the example `a * b + c`.', 'Every method call has a frame with numbered local variables and an operand stack. Instructions push values from the variables to the stack, or take operands from it and put the result back. For a * b + c with ints in the slots 1 to 3: iload_1 pushes a, iload_2 pushes b, imul takes both and pushes the product, iload_3 pushes c, iadd takes two and pushes the sum. After that the value is returned or stored in a slot.\nThis corresponds to postfix notation, and the compiler only has to walk through the expression tree once. No registers are named, so the code is short and independent of the processor. The JIT later maps slots and stack places to real registers; at run time no stack of this kind exists any more in compiled code.'],
  ['t', 'What is the difference between `invokevirtual`, `invokeinterface`, `invokespecial`, `invokestatic` and `invokedynamic`?', 'invokestatic calls a static method, invokespecial a constructor or a method of the superclass with super; in both cases the target is fixed. invokevirtual calls an instance method of a class: the JVM takes the class of the object and looks at a fixed index in its method table. invokeinterface does the same for an interface; since the position differs from class to class, it must be searched.\ninvokedynamic has no fixed target in the class file. At the first execution a bootstrap method is called, normally from the JDK, which returns a CallSite with a method handle; from then on the place is linked. Lambdas, string concatenation, records and pattern switches use this. For speed the differences hardly matter, as the JIT inlines calls that always meet the same class.'],
  ['t', 'What happens in the bytecode and at run time when you write a lambda?', 'The compiler puts the body into a private synthetic method such as lambda$main$0; captured variables become additional parameters. At the place of use there is an invokedynamic whose bootstrap method is LambdaMetafactory.metafactory, with the interface method and a handle to the body as arguments. At the first execution a hidden class is generated that implements the interface and calls the body.\nIf the lambda captures nothing, one instance is created and used again each time. If it captures something, each execution creates a new object, which the JIT can often remove. Compared with an anonymous class there is no extra file, `this` means the enclosing object, and the strategy lies in the JDK, so it can improve without recompiling.'],
  ['t', 'Why does `sum += i` with `Long sum` perform badly, and how do you prove it?', 'Long is an immutable object. For each addition the value is unpacked, added, and packed into a new Long. In the bytecode of the loop you see invokevirtual Long.longValue, i2l, ladd, and invokestatic Long.valueOf. Except for small values in the cache, valueOf creates an object each time, so a loop with a million rounds can create a million objects for the garbage collector.\nI prove it first with javap -c, which shows the hidden calls. Whether they matter I measure with JMH, including the allocation rate with the gc profiler, because the JIT can sometimes remove such objects with escape analysis. The repair is a single letter: long instead of Long. The same trap exists in streams with boxed values and in maps with counters.'],
  ['t', 'How are `try`, `catch` and `finally` implemented in a class file?', 'There is no instruction for try. Each method has an exception table with entries from, to, target and type. If an exception is thrown at some position, the JVM looks for the first entry that covers the position and whose type fits. It clears the operand stack, pushes the exception, and continues at the target. If nothing fits, it leaves the method and searches in the caller.\nThe finally block is copied to all exits: to the normal end, before each return, and as a handler for any type which rethrows the exception at the end. From this follow the well-known surprises: a return value is computed and stored before finally runs, so changing the variable afterwards has no effect; a return in finally swallows the exception, since its copy never reaches the rethrow.'],
  ['t', 'What does the bytecode verifier check, and when do you see a `VerifyError`?', 'Before a method can run, the verifier proves that it keeps the rules: every instruction finds operands of the right type on the stack, the stack does not overflow, at places where two paths meet the types and heights agree, jumps lead to instructions, no uninitialized object is used, and access rights are respected. The compiler supplies a table with the types at jump targets, so a single pass is enough.\nCode from javac passes this check. A VerifyError therefore nearly always comes from a tool that generates or changes bytecode: mocking libraries, coverage agents, obfuscators, older versions of ASM or ByteBuddy with a new Java version. So I look at which agent or library touched the class and update it, instead of turning off the verification.'],
  ['t', 'How is a `switch` compiled, depending on the type?', 'With int and other small numeric types, dense values become a tableswitch: an array of jump targets, which is indexed directly. With large gaps it is a lookupswitch, a sorted list of values. A switch on String is compiled in two steps: first a switch on the hash code, then equals, because different strings can have the same hash code; then a second jump over a number.\nA switch on an enum uses the ordinal, but through a small array created at run time, so that a later change in the order of the constants does not break compiled classes. A switch with patterns has an invokedynamic to SwitchBootstraps, which returns the index of the matching case. For the programmer it follows that a long switch is not slower than a short one.'],
  ['t', 'What can you learn from bytecode about performance, and what not?', 'You can see what is hidden in the source: boxing through valueOf, arrays for varargs, iterators in for-each loops, casts, additional calls by lambdas. You can also see the size of a method, which influences inlining: hot methods up to 325 bytes are inlined, and those above 8000 bytes are not compiled by default.\nYou cannot see how fast it is. The JIT inlines, removes dead code and superfluous checks, keeps values in registers, and can avoid allocations completely. Two very different bytecode sequences often give the same machine code. So questions such as “is A faster than B” belong to a JMH benchmark, and questions about a real application to a profiler such as JFR. Bytecode is useful afterwards to explain a surprising result.'],
  ['t', 'Why does `i = i++` not change the variable?', 'The right side is evaluated first, and the value of i++ is the old value. In the bytecode this is iload_1, which puts 5 on the operand stack; then iinc 1, 1, which increases the variable in its slot to 6; then istore_1 for the assignment, which writes the 5 from the stack back. The increase did take place, but was overwritten.\nThe Java language defines the order of evaluation exactly, from left to right, so the result is always the same, in contrast to C, where such expressions are undefined. The same reasoning solves all similar puzzles: write down what is pushed and when. In real code, of course, a variable should be changed at only one place per statement.'],
  ['t', 'What does `invokedynamic` gain compared with generating the code directly in the compiler?', 'It separates what is wanted from how it is done. The class file says only: here a Runnable is needed that calls this method, or here these parts are to be joined to a string. How that happens is decided by a bootstrap method in the JDK on which the program is running, once per place of use.\nSo the same class file profits from better strategies in newer JDKs, for example in string concatenation, which was a chain of StringBuilder calls up to Java 8 and fixed for ever in those class files. The class files are smaller, there is no class file per lambda, and after linking the call can be inlined like any other. The price is a little time at the first execution, which matters only for the start of small programs, and which the CDS archive reduces.'],
  ['c', 'A small stack machine', 'Write `class Vm` with `static int run(java.util.List<String> code, int... locals)`: instructions `iload n`, `istore n`, `bipush n`, `iadd`, `isub`, `imul`, `dup`, `pop`, `iinc n d`, `ifeq t`, `goto t`, `ireturn` (t = index of the instruction). There are 8 local variables; the given values fill the first ones.', `import java.util.*;

class Vm {
    static int run(List<String> code, int... locals) {
        Deque<Integer> stack = new ArrayDeque<>();
        return stack.isEmpty() ? 0 : stack.pop();
    }
}`, `checkEq(142, Vm.run(List.of("iload 0", "bipush 2", "imul", "bipush 100", "iadd", "ireturn"), 21), "n * 2 + 100");
checkEq(3, Vm.run(List.of("bipush 10", "bipush 7", "isub", "ireturn")), "order of isub");
checkEq(5, Vm.run(List.of("iload 1", "iinc 1 1", "istore 1", "iload 1", "ireturn"), 0, 5), "i = i++");
checkEq(81, Vm.run(List.of("iload 0", "dup", "imul", "dup", "pop", "ireturn"), 9), "dup and pop");
checkEq(120, Vm.run(List.of("bipush 1", "istore 1", "iload 0", "ifeq 10", "iload 1", "iload 0", "imul", "istore 1", "iinc 0 -1", "goto 2", "iload 1", "ireturn"), 5), "factorial");`, `import java.util.*;

class Vm {
    static int run(List<String> code, int... args) {
        int[] v = Arrays.copyOf(args, 8);
        Deque<Integer> s = new ArrayDeque<>();
        int pc = 0;
        while (true) {
            String[] in = code.get(pc++).split(" ");
            int x = in.length > 1 ? Integer.parseInt(in[1]) : 0;
            switch (in[0]) {
                case "iload" -> s.push(v[x]);
                case "istore" -> v[x] = s.pop();
                case "bipush" -> s.push(x);
                case "iadd" -> s.push(s.pop() + s.pop());
                case "isub" -> { int b = s.pop(); s.push(s.pop() - b); }
                case "imul" -> s.push(s.pop() * s.pop());
                case "dup" -> s.push(s.peek());
                case "pop" -> s.pop();
                case "iinc" -> v[x] += Integer.parseInt(in[2]);
                case "ifeq" -> { if (s.pop() == 0) pc = x; }
                case "goto" -> pc = x;
                case "ireturn" -> { return s.pop(); }
                default -> throw new IllegalArgumentException(in[0]);
            }
        }
    }
}`],
  ['c', 'Compile an expression', 'Write `class Compiler` with `static java.util.List<String> compile(String expr)`: translates an expression of single-digit numbers, `+`, `*` and round brackets (no spaces) into stack instructions `push n`, `add`, `mul`. `*` binds tighter; equal operators from left to right. `"2+3*4"` → `[push 2, push 3, push 4, mul, add]`.', `import java.util.*;

class Compiler {
    static List<String> compile(String e) {
        List<String> out = new ArrayList<>();
        for (char c : e.toCharArray()) out.add(Character.isDigit(c) ? "push " + c : c == '+' ? "add" : "mul");
        return out;
    }
}`, `checkEq(List.of("push 7"), Compiler.compile("7"), "number");
checkEq(List.of("push 2", "push 3", "push 4", "mul", "add"), Compiler.compile("2+3*4"), "precedence");
checkEq(List.of("push 2", "push 3", "mul", "push 4", "add"), Compiler.compile("2*3+4"), "mul first");
checkEq(List.of("push 2", "push 3", "add", "push 4", "mul"), Compiler.compile("(2+3)*4"), "brackets");
checkEq(List.of("push 1", "push 2", "add", "push 3", "add"), Compiler.compile("1+2+3"), "from left to right");
checkEq(List.of("push 5"), Compiler.compile("((5))"), "nested brackets");`, `import java.util.*;

class Compiler {
    private final String e; private int p; private final List<String> out = new ArrayList<>();
    private Compiler(String e) { this.e = e; }
    static List<String> compile(String e) { Compiler c = new Compiler(e); c.sum(); return c.out; }
    private boolean at(char c) { return p < e.length() && e.charAt(p) == c; }
    private void sum() { product(); while (at('+')) { p++; product(); out.add("add"); } }
    private void product() { atom(); while (at('*')) { p++; atom(); out.add("mul"); } }
    private void atom() {
        char c = e.charAt(p++);
        if (c == '(') { sum(); p++; } else out.add("push " + c);
    }
}`],
  ['c', 'The maximum stack depth', 'javac writes `stack=n` into the class file. Write `class Depth` with `static int max(java.util.List<String> code)` for code without jumps made of `push`/`load` (+1), `store`/`pop`/`return` (−1), `add`/`mul`/`sub` (2 → 1), `dup` (+1), `neg` (1 → 1). Only the first word of an instruction counts. If an instruction finds too few values: `IllegalStateException("stack underflow at <index>")`.', `import java.util.*;

class Depth {
    static int max(List<String> code) { return code.size(); }
}`, `checkEq(2, Depth.max(List.of("load 1", "push 2", "mul", "push 100", "add", "return")), "twice");
checkEq(3, Depth.max(List.of("push 1", "push 2", "push 3", "add", "add", "return")), "three deep");
checkEq(2, Depth.max(List.of("push 1", "push 2", "add", "push 3", "add", "return")), "same result, flatter");
checkEq(2, Depth.max(List.of("load 0", "dup", "mul", "neg", "store 1")), "dup");
checkEq(0, Depth.max(List.of()), "no code");
try { Depth.max(List.of("push 1", "add")); check(false, "must throw"); } catch (IllegalStateException e) { checkEq("stack underflow at 1", e.getMessage(), "message"); }`, `import java.util.*;

class Depth {
    static int max(List<String> code) {
        int d = 0, max = 0;
        for (int i = 0; i < code.size(); i++) {
            String op = code.get(i).split(" ")[0];
            int needs = switch (op) {
                case "push", "load" -> 0;
                case "store", "pop", "return", "dup", "neg" -> 1;
                case "add", "mul", "sub" -> 2;
                default -> throw new IllegalArgumentException(op);
            };
            if (d < needs) throw new IllegalStateException("stack underflow at " + i);
            d += switch (op) { case "push", "load", "dup" -> 1; case "neg" -> 0; default -> -1; };
            max = Math.max(max, d);
        }
        return max;
    }
}`],
],
'class-loading': [
  ['m', 'In which phase does the code of a `static { }` block run?', ['Loading', 'Verification', 'Preparation', 'Initialization'], 3, 'It is part of <clinit>.'],
  ['m', 'Which value does `static int n = 5;` have after the preparation phase?', ['5', '0', 'null', 'Undefined'], 1, 'The 5 is assigned only in the initialization.'],
  ['m', 'Which of these initializes the class `X`?', ['X[] a = new X[3];', 'X x;', 'X.class', 'X.staticMethod()'], 3, 'The others are passive uses.'],
  ['m', 'What does `loader.loadClass("X")` do in contrast to `Class.forName("X")`?', ['It loads without initializing', 'It creates an instance', 'It only checks the name', 'It initializes twice'], 0, 'forName(name, false, loader) does not initialize either.'],
  ['m', 'Why does reading `static final int MAX = 5` of class `X` not initialize `X`?', ['It is final', 'It is private', 'The compiler copied the value into the user’s class', 'int is primitive'], 2, 'X is not even needed at run time.'],
  ['m', 'A static initializer throws an exception. What does the first user get?', ['The original exception', 'ExceptionInInitializerError', 'ClassNotFoundException', 'null'], 1, 'With the original as its cause.'],
  ['m', 'And what does the second user of this class get?', ['A new attempt', 'ExceptionInInitializerError again', 'NoClassDefFoundError: Could not initialize class …', 'IllegalStateException'], 2, 'The class stays broken until the JVM is restarted.'],
  ['m', '`ClassNotFoundException` is typically caused by …', ['a call such as Class.forName with a name that is not on the class path', 'a failing static block', 'a wrong cast', 'an old class file version'], 0, 'Somebody asked by name as text.'],
  ['m', 'A dependency with scope `provided` is missing at run time, and compiled code uses a class from it. Which error?', ['ClassNotFoundException as a checked exception at the call', 'NoClassDefFoundError', 'ClassCastException', 'NoSuchFieldError'], 1, 'The reference cannot be resolved.'],
  ['m', 'Which class is initialized first by `new Child()`?', ['Child', 'Both at once', 'The superclass', 'Object only'], 2, 'Superclasses always come first.'],
  ['m', '`Child.x` is read; `x` is declared in `Parent` and is not constant. What is initialized?', ['Child and Parent', 'Only Child', 'Nothing', 'Only Parent'], 3, 'The declaring class counts.'],
  ['m', 'Why is the holder idiom lazy?', ['The nested class is only initialized at its first active use', 'The JIT delays it', 'It uses a volatile field', 'Nested classes are loaded at the end'], 0, 'Initializing the outer class does not initialize the nested one.'],
  ['m', 'Two threads use a class for the first time at once. What happens?', ['The block runs twice', 'One runs <clinit>, the other waits', 'The second gets an exception', 'The second sees zeros'], 1, 'Each class has an initialization lock.'],
  ['m', 'When can a class be unloaded?', ['After its last instance', 'After System.gc()', 'When its class loader is no longer reachable', 'Never'], 2, 'The three built-in loaders live as long as the JVM.'],
  ['m', 'Which JVM option shows from which jar each class is loaded?', ['-verbose:jar', '-Xlog:gc', '-XX:+PrintFlagsFinal', '-Xlog:class+load'], 3, 'With source: file:/… or the shared archive.'],
  ['m', 'Why should static initializers not read files or environment variables that may be missing?', ['A single failure makes the class unusable until the restart', 'It is forbidden', 'It is not thread-safe', 'Static fields cannot hold strings'], 0, 'And the error appears only at the first use.'],
  ['m', 'Does `catch (Exception e)` catch an `ExceptionInInitializerError`?', ['Yes', 'No, it is an Error', 'Only with a cause', 'Only in main'], 1, 'In a pool with submit it disappears in the Future.'],
  ['m', 'Class A initializes B in its static block and B initializes A. Two threads start with A and B at the same time. What may happen?', ['StackOverflowError', 'Both are initialized twice', 'A deadlock', 'VerifyError'], 2, 'Each thread holds one initialization lock and wants the other.'],
  ['m', 'What does linking consist of?', ['Compiling, packing, signing', 'Loading, starting, ending', 'Inlining and optimizing', 'Verification, preparation, resolution'], 3, 'Resolution mostly happens lazily.'],
  ['m', 'Where does the JVM keep the structure of a loaded class?', ['In the metaspace', 'In the string pool', 'In the code cache', 'In the stack of main'], 0, 'The Class object itself is on the heap.'],
  ['o', `class A { static { System.out.print("A "); } static final int K = 1; }
public class Main {
    public static void main(String[] args) {
        System.out.print(A.K + " ");
        A[] a = new A[1];
        System.out.println(A.class.getSimpleName());
    }
}`, ['A 1 A', '1 A A', '1 A', 'A 1'], 2, 'Constant, array and class literal initialize nothing.'],
  ['o', `class A { static { System.out.print("A "); } static final Integer K = 1; }
public class Main {
    public static void main(String[] args) { System.out.println(A.K); }
}`, ['A 1', '1', '1 A', 'null'], 0, 'An Integer is no compile-time constant.'],
  ['o', `class P { static { System.out.print("P "); } static int x = 3; }
class C extends P { static { System.out.print("C "); } }
public class Main {
    public static void main(String[] args) { System.out.println(C.x); }
}`, ['C P 3', 'P C 3', '3', 'P 3'], 3, 'Only the class which declares the field is initialized.'],
  ['o', `class S {
    static final S ONE = new S();
    static int n = 10;
    int seen;
    S() { seen = n; n = 99; }
}
public class Main {
    public static void main(String[] args) { System.out.println(S.ONE.seen + " " + S.n); }
}`, ['10 99', '0 10', '0 99', '10 10'], 1, 'In the constructor n is still 0, afterwards the line n = 10 runs.'],
  ['o', `class P { P() { System.out.print("p "); } static { System.out.print("P "); } { System.out.print("i "); } }
class C extends P { C() { System.out.print("c "); } static { System.out.print("C "); } }
public class Main {
    public static void main(String[] args) { new C(); new C(); System.out.println(); }
}`, ['P C p i c p i c', 'C P i p c i p c', 'P C i p c i p c', 'P i p C c i p c'], 2, 'Static parts once, then per object: instance block, constructor, parents first.'],
  ['o', `class Bad { static int v = 1 / Integer.parseInt("0"); }
public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 2; i++)
            try { System.out.println(Bad.v); }
            catch (Throwable t) { System.out.print(t.getClass().getSimpleName() + " "); }
        System.out.println();
    }
}`, ['ExceptionInInitializerError NoClassDefFoundError', 'ArithmeticException ArithmeticException', 'ExceptionInInitializerError ExceptionInInitializerError', 'NoClassDefFoundError NoClassDefFoundError'], 0, 'The second time, the class is already marked as erroneous.'],
  ['o', `class L { static { System.out.print("init "); } }
public class Main {
    public static void main(String[] args) throws Exception {
        Class.forName("L", false, Main.class.getClassLoader());
        System.out.print("loaded ");
        Class.forName("L");
        Class.forName("L");
        System.out.println("end");
    }
}`, ['init loaded end', 'loaded init init end', 'init loaded init end', 'loaded init end'], 3, 'Initialized at the first real forName, and only once.'],
  ['o', `interface I { int X = new java.util.Random(1).nextInt(1) + log(); static int log() { System.out.print("I "); return 4; } }
class Impl implements I { static { System.out.print("Impl "); } }
public class Main {
    public static void main(String[] args) { new Impl(); System.out.println(I.X); }
}`, ['I Impl 4', 'Impl I 4', 'Impl 4', 'I 4'], 1, 'An interface without default methods is initialized only when its field is read.'],
  ['o', `interface D { int X = log(); static int log() { System.out.print("D "); return 4; } default void m() { } }
class Impl implements D { static { System.out.print("Impl "); } }
public class Main {
    public static void main(String[] args) { new Impl(); System.out.println(D.X); }
}`, ['Impl D 4', 'Impl 4', 'D Impl 4', 'D 4'], 2, 'With a default method the interface is initialized before the class.'],
  ['o', `class A { static int a = B.b + 1; }
class B { static int b = A.a + 1; }
public class Main {
    public static void main(String[] args) { System.out.println(A.a + " " + B.b); }
}`, ['2 1', '1 2', '1 1', 'StackOverflowError'], 0, 'B sees A half finished with a = 0, so b = 1 and then a = 2.'],
  ['o', `enum E { X, Y; static int n; E() { } static { for (E e : values()) n++; } }
public class Main {
    public static void main(String[] args) { System.out.println(E.n + " " + E.Y.ordinal()); }
}`, ['0 1', '1 1', 'A compile error', '2 1'], 3, 'The constants are created first, then the static block runs.'],
  ['o', `class H { static { System.out.print("H "); } static void hi() { } static class In { static { System.out.print("In "); } static int v = 1; } }
public class Main {
    public static void main(String[] args) { H.hi(); System.out.print("- "); System.out.println(H.In.v); }
}`, ['H In - 1', 'H - In 1', '- H In 1', 'In H - 1'], 1, 'A nested class has its own life; this is the holder idiom.'],
  ['t', 'Describe the way of a class from the file to the first use.', 'First it is loaded: a class loader gets the bytes by the name, the JVM builds its internal structure in the metaspace and a Class object on the heap, and the superclass and interfaces are loaded too. Then it is linked: the verifier checks the bytecode, the static fields are created with zero values, and symbolic references are resolved, mostly only when they are first used.\nFinally it is initialized: <clinit> runs, i.e. the initial values of the static fields and the static blocks from top to bottom, after the superclass. This happens only at the first active use, exactly once, and under a lock, so that other threads wait and then see finished values. The JVM is lazy on purpose: a program uses only a small part of the classes on its class path.'],
  ['t', 'What is the difference between `ClassNotFoundException` and `NoClassDefFoundError`?', 'ClassNotFoundException is a checked exception and is thrown when a program asks for a class by its name as a string, for example with Class.forName or loadClass, and no loader finds it. Typical: the driver is not on the class path, or the name is misspelled.\nNoClassDefFoundError is an Error of the JVM. Compiled code contains a reference to the class, so it existed at compile time, but at run time it cannot be loaded: a dependency is missing in the package or was excluded. There is a second meaning: if the message says “Could not initialize class”, the class was found, but its static initializer failed earlier. Then one must look for the first ExceptionInInitializerError in the log, which contains the real cause; since Java 17 the cause is attached to the later errors, too.'],
  ['t', 'Which actions initialize a class and which do not?', 'Active uses initialize: creating an instance, calling a static method, reading or writing a static field that is no compile-time constant, Class.forName with one argument, initializing a subclass, and starting the class with main. With a static field only the class that declares it counts, even if it is accessed through a subclass.\nPassive uses do not: accessing a constant such as static final int, since its value was copied by the compiler; creating an array of the type; the literal X.class; ClassLoader.loadClass; declaring a variable. Interfaces are a special case: they are initialized when a non-constant field is read, or together with an implementing class if they have default methods. These rules are exact in the specification, so the output of such puzzles is predictable.'],
  ['t', 'Why is the holder idiom a correct lazy singleton?', 'The instance is a static final field in a private nested class, and getInstance returns this field. The outer class can be loaded and used without the nested one being initialized. Only the first call of getInstance is an active use of the holder, and only then is the object created. So it is lazy.\nIt is thread-safe, because the JVM runs the initialization of a class under a lock: one thread creates the object, all others wait, and the completion of the initialization happens-before every later access, so nobody sees a half-built object. After that the JIT removes the check, and access is as fast as to any static field. The weak point is a constructor that can fail: then the holder is broken for good, and each call throws NoClassDefFoundError.'],
  ['t', 'A service reads an environment variable in a static field and fails. How does the error show itself, and what do you change?', 'At the first use of the class, perhaps only at the first request, Integer.parseInt throws. The JVM wraps it in ExceptionInInitializerError. All later requests get NoClassDefFoundError: Could not initialize class Config, which looks like a missing jar. Setting the variable does not help without a restart, as the initialization is not repeated. Since both are Errors, a catch for Exception overlooks them.\nI move the reading into an object which is created at the start of the application, such as a record Config with a factory method from(Map env). It checks all values, and reports all missing ones in one message, and the application ends at once with a clear error. Then the deployment fails visibly, not the first customer, and tests can pass any values.'],
  ['t', 'How can class initialization lead to a deadlock?', 'Each class has an initialization lock, held by the thread running the static initializer. If class A creates an instance of B in its initializer, and B one of A, then a single thread gets through, as it may re-enter; it merely sees null values in the half-finished class. With two threads, one can hold A and wait for B, and the other hold B and wait for A.\nA frequent form is a superclass with a static field that contains an instance of its subclass: initializing the subclass requires the superclass first. Such a deadlock is not reported by findDeadlockedThreads, because the locks belong to the JVM; in the dump the threads stand in <clinit>. One resolves it by removing the cycle: the constants move into a class of their own which is not part of the hierarchy.'],
  ['t', 'In which order are static blocks, instance blocks and constructors executed in a hierarchy?', 'At the first new Child(): first the static parts of Parent from top to bottom, then those of Child. Only then the object: memory with zero values, the fields and instance blocks of Parent in the order of the source, then the rest of the constructor of Parent; after it the fields and blocks of Child, and the rest of its constructor. With the second object the static parts are skipped.\nFrom this follow two traps. If the constructor of Parent calls an overridable method, the version of Child runs before its fields have been initialized, and sees null or 0. And a static instance declared above other static fields sees their zero values in its constructor. Both can be explained with the same rule: preparation sets zeros, then assignments happen strictly in order.'],
  ['t', 'What does the JVM do lazily, and what is the advantage and disadvantage?', 'Classes are loaded when they are first needed, references are resolved when the instruction is first executed, and static initializers run at the first active use. So a program with hundreds of jars starts quickly and needs memory only for what it uses. A missing optional library does no harm, as long as nobody uses it.\nThe price: errors show up late. A missing class or a broken initializer appears perhaps after days, when a rarely used function is called. And the first requests are slow, since thousands of classes are loaded and verified, and the code is not compiled yet. Countermeasures are tests that start the packaged application and call each function once, a warm-up before the readiness signal, and a CDS archive or AOT cache for the start.'],
  ['t', 'How do you find out from which jar a class was loaded, and why is this useful?', 'In the code with X.class.getProtectionDomain().getCodeSource().getLocation(), which gives the URL of the jar; for classes of the JDK the code source is null. From outside with -Xlog:class+load, which prints every class with its source, or in the running process with jcmd VM.classloaders and a look at the class path.\nIt is useful when two versions of a library are on the class path. The first one found wins, and the order can differ between the laptop and the server. The symptoms are NoSuchMethodError, NoSuchFieldError or strange behaviour. As soon as you know the jar, you look with mvn dependency:tree or gradle dependencyInsight for who brought it in, and settle on one version. In fat jars you also check whether classes were copied twice.'],
  ['t', 'Is a static final field always available without initializing its class?', 'Only if it is a compile-time constant: of a primitive type or String, final, and with an initial value the compiler can compute, such as 5, "a" + "b" or 60 * 60. The value is then inserted into the using class, and stands in the ConstantValue attribute of its own class, so it is set already during preparation. Accessing it does not initialize the class.\nIf the value is an object, such as Integer, a List or an enum, or if it comes from a method call, the assignment is in <clinit>, and reading it is an active use. This decides puzzles with output in static blocks, and it has a practical side: a changed constant needs recompilation of all users, while a non-constant one does not. With a method call such as Integer.valueOf(5) one turns the copying off on purpose.'],
  ['c', 'The order as a list', 'Simulate the rules: write `class Init` with `Init(java.util.Map<String, String> superOf)` (class → direct superclass, `Object` is left out) and `java.util.List<String> use(String... actions)`: returns the initialized classes in order. Actions: `"new X"`, `"call X"` (static method), `"field X"` (non-constant static field declared in X), `"const X"`, `"array X"`, `"literal X"`, `"forName X"`, `"loadClass X"`. Each class is initialized at most once per `Init` object.', `import java.util.*;

class Init {
    Init(Map<String, String> superOf) { }
    List<String> use(String... actions) {
        List<String> out = new ArrayList<>();
        for (String a : actions) out.add(a.split(" ")[1]);
        return out;
    }
}`, `Map<String, String> h = Map.of("C", "B", "B", "A");
checkEq(List.of("A", "B", "C"), new Init(h).use("new C"), "parents first");
checkEq(List.of("B", "A").reversed(), new Init(h).use("field B"), "declaring class with its parent");
checkEq(List.of(), new Init(h).use("const C", "array C", "literal C", "loadClass C"), "passive uses");
checkEq(List.of("A", "B", "C", "X"), new Init(h).use("literal C", "call B", "new C", "new C", "forName X"), "each once");
Init i = new Init(h); i.use("new A"); checkEq(List.of("B"), i.use("new B"), "state is kept between calls");`, `import java.util.*;

class Init {
    private static final Set<String> ACTIVE = Set.of("new", "call", "field", "forName");
    private final Map<String, String> superOf;
    private final Set<String> done = new HashSet<>();
    Init(Map<String, String> superOf) { this.superOf = superOf; }

    List<String> use(String... actions) {
        List<String> out = new ArrayList<>();
        for (String a : actions) {
            String[] p = a.split(" ");
            if (ACTIVE.contains(p[0])) init(p[1], out);
        }
        return out;
    }
    private void init(String c, List<String> out) {
        if (c == null || done.contains(c)) return;
        init(superOf.get(c), out);
        done.add(c);
        out.add(c);
    }
}`],
  ['c', 'Lazy, but not broken for ever', 'The holder idiom is broken for good after a failure. Write `class Retry<T>` with `Retry(java.util.function.Supplier<T> factory)` and `T get()`: creates the value at the first call, **once** even with many threads; if the factory throws, the exception goes to the caller, and the **next** call tries again.', `import java.util.function.*;

class Retry<T> {
    private final T value;
    Retry(Supplier<T> factory) { value = factory.get(); }
    T get() { return value; }
}`, `var n = new java.util.concurrent.atomic.AtomicInteger();
Retry<String> r = new Retry<>(() -> { if (n.incrementAndGet() < 3) throw new IllegalStateException("try " + n.get()); return "ready"; });
checkEq(0, n.get(), "lazy");
for (int i = 1; i <= 2; i++) try { r.get(); check(false, "must throw"); } catch (IllegalStateException e) { checkEq("try " + i, e.getMessage(), "original exception"); }
checkEq("ready", r.get(), "third try succeeds");
checkEq("ready", r.get(), "kept");
checkEq(3, n.get(), "no further call");
var m = new java.util.concurrent.atomic.AtomicInteger();
Retry<Object> once = new Retry<>(() -> { m.incrementAndGet(); try { Thread.sleep(20); } catch (InterruptedException e) { } return new Object(); });
var seen = java.util.Collections.synchronizedSet(new HashSet<Object>());
List<Thread> ts = new ArrayList<>();
for (int i = 0; i < 8; i++) { Thread t = new Thread(() -> seen.add(once.get())); ts.add(t); t.start(); }
for (Thread t : ts) t.join();
checkEq(1, m.get(), "created once"); checkEq(1, seen.size(), "one object for all");`, `import java.util.function.*;

class Retry<T> {
    private final Supplier<T> factory;
    private volatile T value;
    Retry(Supplier<T> factory) { this.factory = factory; }
    T get() {
        T v = value;
        if (v != null) return v;
        synchronized (this) {
            if (value == null) value = factory.get();     // an exception leaves value == null
            return value;
        }
    }
}`],
  ['c', 'Read the log', 'Write `class LogReader` with `static String cause(java.util.List<String> log)`: if there is a line containing `"Could not initialize class <Name>"`, return the text after `"Caused by: "` from the first such line following the **first** `ExceptionInInitializerError`. If there is a plain `"NoClassDefFoundError: <name with slashes>"`, return `"missing class <name with dots>"`; for `"ClassNotFoundException: <name>"` return `"not on the class path: <name>"`. Otherwise `"unknown"`. The first rule has priority.', `import java.util.*;

class LogReader {
    static String cause(List<String> log) {
        return log.isEmpty() ? "unknown" : log.get(log.size() - 1);
    }
}`, `checkEq("java.lang.NumberFormatException: For input string", LogReader.cause(List.of("start", "java.lang.ExceptionInInitializerError", "  at Main.main", "Caused by: java.lang.NumberFormatException: For input string", "request 2", "java.lang.NoClassDefFoundError: Could not initialize class com.acme.Config")), "broken initializer");
checkEq("missing class com.acme.Tool", LogReader.cause(List.of("java.lang.NoClassDefFoundError: com/acme/Tool")), "missing at run time");
checkEq("not on the class path: org.x.Driver", LogReader.cause(List.of("x", "java.lang.ClassNotFoundException: org.x.Driver")), "by name");
checkEq("unknown", LogReader.cause(List.of("all is well")), "nothing");
checkEq("unknown", LogReader.cause(List.of()), "empty");`, `import java.util.*;

class LogReader {
    static String cause(List<String> log) {
        if (log.stream().anyMatch(l -> l.contains("Could not initialize class "))) {
            boolean seen = false;
            for (String l : log) {
                if (l.contains("ExceptionInInitializerError")) seen = true;
                else if (seen && l.startsWith("Caused by: ")) return l.substring("Caused by: ".length());
            }
        }
        for (String l : log) {
            int i = l.indexOf("NoClassDefFoundError: ");
            if (i >= 0 && !l.contains("Could not initialize")) return "missing class " + l.substring(i + 22).replace('/', '.');
            int k = l.indexOf("ClassNotFoundException: ");
            if (k >= 0) return "not on the class path: " + l.substring(k + 24);
        }
        return "unknown";
    }
}`],
],
'classloader-hierarchy': [
  ['m', 'What determines the identity of a class in the JVM?', ['Its name and its defining class loader', 'Its name only', 'Its bytes', 'The jar in which it lies'], 0, 'The same name in two loaders gives two classes.'],
  ['m', 'Which loader loads `java.lang.String`?', ['app', 'platform', 'bootstrap', 'The context class loader'], 2, 'In Java it is represented by null.'],
  ['m', 'Which loader loads the classes on your class path?', ['bootstrap', 'app', 'platform', 'extension'], 1, 'Also called the system class loader.'],
  ['m', 'In which order does the standard `loadClass` work?', ['findClass, parent, cache', 'Parent, cache, findClass', 'findClass, cache, parent', 'Cache, parent, findClass'], 3, 'So the topmost loader which has the class wins.'],
  ['m', 'Why can you not replace `java.lang.String` by your own version on the class path?', ['The bootstrap loader is asked first and finds the real one', 'The compiler refuses any class called String', 'String is final', 'Because of the string pool'], 0, 'And defineClass rejects the package java.*.'],
  ['m', 'What do you override for a loader that reads classes from a database?', ['loadClass', 'defineClass', 'findClass', 'getResource'], 2, 'defineClass is final and is called from there.'],
  ['m', 'Can the application directly use `new PluginImpl()` if only a child loader knows the class?', ['Yes', 'No, parents do not see the classes of their children', 'Only if it is public', 'Only after Class.forName'], 1, 'It uses reflection and an interface from the common parent.'],
  ['m', 'Where must the interface of a plugin system lie?', ['In every plugin jar', 'In the bootstrap loader', 'In the context loader', 'In a loader that is a common parent'], 3, 'Otherwise the cast fails.'],
  ['m', 'A singleton exists twice in a Tomcat. What is a likely reason?', ['Its class was loaded by two class loaders', 'The constructor is public', 'Two threads', 'The GC copied it'], 0, 'Static fields exist once per loaded class.'],
  ['m', 'What is the context class loader for?', ['Faster loading', 'Encrypting classes', 'Libraries in a parent loader can find classes of the application', 'Unloading classes'], 2, 'For example ServiceLoader or JNDI.'],
  ['m', 'When can the classes of a loader be unloaded?', ['When System.gc() is called', 'When the loader, its classes and all their instances are unreachable', 'After close()', 'After a fixed time'], 1, 'One reference to one object is enough to prevent it.'],
  ['m', 'What is a typical cause of a class loader leak in a servlet container?', ['Too many local variables', 'A large heap', 'Final classes', 'A ThreadLocal value in a pool thread of the server'], 3, 'Value → class → loader → all classes.'],
  ['m', 'What does Tomcat do differently with `WEB-INF/lib`?', ['It looks in the web application first, then in the parent', 'It loads everything with the bootstrap loader', 'It does not allow class loaders', 'It loads all classes at the start'], 0, 'Child first, except for java.* and the servlet API.'],
  ['m', 'What happened to the extension loader in Java 9?', ['It became the bootstrap loader', 'It loads modules only', 'It was replaced by the platform loader; lib/ext is gone', 'Nothing'], 2, 'rt.jar disappeared as well.'],
  ['m', 'Old code casts the app loader to `URLClassLoader`. What happens since Java 9?', ['It works', 'ClassCastException', 'A compile error', 'It returns null'], 1, 'The app loader is an internal class now.'],
  ['m', 'What does `int[].class.getClassLoader()` return?', ['The app loader', 'The platform loader', 'An exception', 'null'], 3, 'For arrays the loader of the element type counts; primitive types have none.'],
  ['m', 'Why should you close a `URLClassLoader`?', ['It keeps jar files open', 'Its classes stop working otherwise', 'It starts a thread', 'It blocks the GC'], 0, 'On Windows the jar cannot be replaced or deleted otherwise.'],
  ['m', 'What does “unnamed module of loader ‘app’” in an error message mean?', ['The module name is missing by mistake', 'A class of the JDK', 'The class comes from the class path', 'An anonymous class'], 2, 'Everything on the class path belongs to this module.'],
  ['m', 'What is shading?', ['Hiding classes with private', 'Renaming the packages of a library when building', 'Loading classes lazily', 'Encrypting a jar'], 1, 'So two versions can exist on one class path.'],
  ['m', 'With DevTools a cast fails after each restart: “Order cannot be cast to Order”. Likely cause?', ['A full heap', 'A wrong import', 'A missing equals', 'A cache in a library still holds objects of the old loader'], 3, 'Your classes are loaded anew by the restart loader.'],
  ['o', `System.out.println(String.class.getClassLoader() + " " + ClassLoader.getPlatformClassLoader().getName() + " " + ClassLoader.getSystemClassLoader().getName());`, ['bootstrap platform app', 'null platform app', 'null ext system', 'app platform app'], 1, 'Names since Java 9.'],
  ['o', `ClassLoader l = ClassLoader.getSystemClassLoader();
int n = 0;
while (l != null) { n++; l = l.getParent(); }
System.out.println(n);`, ['3', '1', '2', '0'], 2, 'app and platform; the bootstrap loader is null.'],
  ['o', `ClassLoader own = new ClassLoader(ClassLoader.getSystemClassLoader()) { };
System.out.println(own.loadClass("java.util.ArrayList") == ArrayList.class);`, ['true', 'false', 'ClassNotFoundException', 'null'], 0, 'The request is delegated up to the bootstrap loader.'],
  ['o', `ClassLoader own = new ClassLoader(null) { };
try { System.out.println(own.loadClass("java.lang.String").getSimpleName()); own.loadClass("com.acme.X"); }
catch (ClassNotFoundException e) { System.out.println("CNFE " + e.getMessage()); }`, ['CNFE java.lang.String', 'String\nnull', 'NullPointerException', 'String\nCNFE com.acme.X'], 3, 'Parent null means: directly the bootstrap loader.'],
  ['o', `public class Main {
    static class Own extends ClassLoader {
        protected Class<?> findClass(String n) throws ClassNotFoundException { System.out.print("find " + n + " "); throw new ClassNotFoundException(n); }
    }
    public static void main(String[] args) throws Exception {
        Own o = new Own();
        o.loadClass("java.util.List");
        try { o.loadClass("a.B"); } catch (ClassNotFoundException e) { System.out.println("not found"); }
    }
}`, ['find java.util.List find a.B not found', 'find a.B not found', 'not found', 'find java.util.List not found'], 1, 'findClass is called only when no parent has the class.'],
  ['o', `public class Main {
    public static class T { }
    static class Own extends ClassLoader {
        Class<?> define() throws Exception {
            try (var in = Main.class.getResourceAsStream("Main$T.class")) { byte[] b = in.readAllBytes(); return defineClass("Main$T", b, 0, b.length); }
        }
    }
    public static void main(String[] args) throws Exception {
        Class<?> c = new Own().define();
        System.out.println(c.getName().equals(T.class.getName()) + " " + (c == T.class) + " " + c.isInstance(new T()));
    }
}`, ['true true true', 'false false false', 'true false false', 'true false true'], 2, 'Same name, same bytes, another loader: another class.'],
  ['o', `public class Main {
    public static class T { public static int n; }
    static class Own extends ClassLoader {
        Class<?> define() throws Exception {
            try (var in = Main.class.getResourceAsStream("Main$T.class")) { byte[] b = in.readAllBytes(); return defineClass("Main$T", b, 0, b.length); }
        }
    }
    public static void main(String[] args) throws Exception {
        T.n = 5;
        Class<?> c = new Own().define();
        System.out.println(T.n + " " + c.getField("n").getInt(null));
    }
}`, ['5 0', '5 5', '0 0', 'NoSuchFieldException'], 0, 'Each loaded class has static fields of its own.'],
  ['o', `public class Main {
    public static class T { }
    static class Own extends ClassLoader {
        Class<?> define() throws Exception {
            try (var in = Main.class.getResourceAsStream("Main$T.class")) { byte[] b = in.readAllBytes(); return defineClass("Main$T", b, 0, b.length); }
        }
    }
    public static void main(String[] args) throws Exception {
        Own o = new Own();
        o.define();
        try { o.define(); System.out.println("twice"); } catch (LinkageError e) { System.out.println("LinkageError"); }
    }
}`, ['twice', 'ClassNotFoundException', 'null', 'LinkageError'], 3, 'One loader can define a name only once.'],
  ['o', `Thread t = new Thread(() -> { });
System.out.println(t.getContextClassLoader() == Thread.currentThread().getContextClassLoader());`, ['false', 'true', 'null', 'An exception'], 1, 'A new thread inherits the context class loader of its creator.'],
  ['o', `try {
    new ClassLoader() { void go() { defineClass("java.util.Evil", new byte[4], 0, 4); } }.go();
} catch (SecurityException e) { System.out.println("SecurityException"); }
catch (LinkageError e) { System.out.println("LinkageError"); }`, ['LinkageError', 'Nothing', 'SecurityException', 'ClassFormatError'], 2, 'The name is checked before the bytes.'],
  ['o', `System.out.println(int[].class.getClassLoader() + " " + String[].class.getClassLoader() + " " + Runnable.class.getClassLoader());`, ['null null null', 'app app null', 'null app null', 'null null app'], 0, 'Arrays take the loader of their element type.'],
  ['o', `var loader = new java.net.URLClassLoader("mine", new java.net.URL[0], ClassLoader.getPlatformClassLoader());
System.out.print(loader.getName() + " ");
try { loader.loadClass("Main"); System.out.println("found"); } catch (ClassNotFoundException e) { System.out.println("not found"); }
loader.close();`, ['mine found', 'null not found', 'app found', 'mine not found'], 3, 'Its parent is the platform loader, which does not know the class path.'],
  ['t', 'Explain the parent delegation model and its purpose.', 'Every class loader has a parent. When it is asked for a class, it first looks whether it has already loaded it. If not, it passes the request to its parent, which does the same, up to the bootstrap loader. Only if no parent finds the class does it search itself in findClass. So the topmost loader that has the class supplies it.\nThis ensures that fundamental classes exist only once: all parts of the program get the same java.lang.String, and objects can be exchanged. And it protects the platform, as a class of the same name on the class path is never reached; in addition, defineClass forbids names in java.*. Web containers deviate on purpose and look in the application first, so that each can bring its own library versions.'],
  ['t', 'What does “class X cannot be cast to class X” mean, and how do you proceed?', 'In the JVM a class is identified by its name and the loader that defined it. The object was created from X of one loader, and the code with the cast refers to X of another. Even with identical bytes they are two different types. The message names both loaders in brackets, which is the most important hint.\nI print getClass().getClassLoader() for the object and for the target type and ask why both know the class. Typical cases: the API jar of a plugin system is also packed into the plugin; a library lies both in the server’s lib directory and in WEB-INF/lib; with DevTools a cache in the base loader holds objects of the previous restart. The solution is always that the shared type exists only in a common parent.'],
  ['t', 'How would you design a small plugin system?', 'In the application I define the interface, for example Exporter, in a small API module. Plugins are compiled against it, with the API as a provided dependency, so it is not packed into the plugin jar. For each jar the application creates a URLClassLoader with the application loader as its parent, and searches for implementations with ServiceLoader.load(Exporter.class, loader). It uses them only through the interface.\nSince each plugin has its own loader, they can use different versions of a library without disturbing each other. For removing a plugin I must drop all references: instances, registered listeners, threads, thread-locals; then close the loader. One must know that foreign code has all rights of the process, as there is no sandbox any more; untrusted plugins belong in a process of their own.'],
  ['t', 'What is a class loader leak? How does it arise and how do you find it?', 'When an application is redeployed, the server throws its class loader away and creates a new one. The old one can only be collected if nothing refers to it. Every object refers to its class, the class to its loader, the loader to all classes, and these to their static fields. So a single forgotten object is enough to keep the whole old application in memory. After a few redeployments: OutOfMemoryError: Metaspace.\nTypical holders live longer than the application: a ThreadLocal in a pool thread of the server, a timer thread of the application, a JDBC driver registered in the DriverManager, a shutdown hook, a cache in a shared library. In a heap dump I look for several instances of the web application’s loader, and follow the path to the GC root of an old one. The cure is cleaning up in the shutdown callback, or restarting the process instead of redeploying.'],
  ['t', 'What is the context class loader, and which problem does it solve?', 'By delegation a class can see only what its own loader or that loader’s parents can find. ServiceLoader, JNDI or JAXB are in the JDK, thus far up, but must find drivers and classes of the application, which are further down. Therefore every thread carries a class loader which the caller can set, and such libraries use it for their search by name.\nBy default it is the application loader, and a new thread inherits it from its creator. A web container sets it to the loader of the respective application for each request. Problems arise in threads which were created earlier or by somebody else, such as in a common pool: there the library does not find classes, although they exist. Then one passes the loader explicitly if the API permits it, or sets the context loader around the call, and restores it in finally.'],
  ['t', 'Which class loaders exist in a modern JVM, and what changed with Java 9?', 'There are three built-in ones. The bootstrap loader is implemented in the JVM, loads java.base and further core modules, and appears as null. The platform loader is responsible for other modules of the JDK, such as java.sql. The application loader loads the class path and the module path of the program. Own loaders usually have the latter as their parent.\nIn Java 9 the module system arrived. rt.jar and the directory lib/ext disappeared, and the extension loader became the platform loader. The application loader is no longer a URLClassLoader, so old tricks with a cast and addURL fail. Every class belongs to a module; what comes from the class path is in the unnamed module of its loader. Loaders can have names, which appear in stack traces and messages.'],
  ['t', 'Two modules need incompatible versions of a library. Which options are there?', 'The best solution is one version which both can use: updating one module, perhaps with an adapter. If that is impossible, shading is the next option: when building, the packages of one copy are renamed, including all references in the bytecode. Then they are simply two different libraries on the normal class path. It works well for libraries without reflection on fixed names.\nThe third option is isolation with one class loader per module; objects of the library then cannot be exchanged directly, and everything static exists twice. The fourth is the separation into two processes with an interface between them, the cleanest isolation but with operating costs. What does not work is putting both jars on the class path: the first one wins, and the other module gets a NoSuchMethodError at some time.'],
  ['t', 'What is the difference between `findClass`, `loadClass` and `defineClass`?', 'loadClass is the entry for requests. The implementation in ClassLoader contains the delegation: look into the cache with findLoadedClass, ask the parent, and only then call findClass. One overrides it only if the order is to be changed, such as child first for certain packages.\nfindClass answers the question where the bytes come from. In ClassLoader it only throws ClassNotFoundException; own loaders override it and read from a file, a database, the network or a generator. defineClass finally hands the bytes to the JVM, which checks the format and creates the Class object; it is final, rejects names in java.*, and throws a LinkageError if this loader has already defined the name. So a typical own loader consists of findClass with reading and one call of defineClass.'],
  ['t', 'How do Spring Boot and its DevTools use class loaders?', 'An executable Spring Boot jar contains your classes in BOOT-INF/classes and the libraries as whole jars in BOOT-INF/lib. The normal application loader cannot read jars within a jar. So the manifest names a launcher as the main class, which creates a loader of its own that can, and calls your main method with it.\nDevTools split the application into two loaders. Libraries, which hardly ever change, are in the base loader, your classes in a restart loader. On a change only the restart loader is thrown away and created again, so that the restart is much quicker than a new JVM. The side effect: if something in the base loader, such as a cache, keeps objects of your classes, after the restart they belong to the old loader, and a cast to the new class with the same name fails.'],
  ['t', 'How do you find out why a class is loaded from the wrong place?', 'First I ask the class: X.class.getClassLoader() for the loader and getProtectionDomain().getCodeSource().getLocation() for the jar. With -Xlog:class+load the JVM prints this for every class at the start, and the output can be searched for the name. In a running process jcmd <pid> VM.classloaders shows the tree of the loaders.\nThen I look for duplicates: getResources with the path of the class returns all places at which it exists. If there are several, the order on the class path decides, or the topmost loader. The dependency tree of Maven or Gradle shows which library brings in which version. The repair is excluding the superfluous one or fixing the version. In order to prevent it, there are build plugins which report duplicate classes, such as the enforcer plugin.'],
  ['c', 'Delegation by hand', 'Write `class Loader` with `Loader(String name, Loader parent, java.util.Set<String> own, boolean childFirst)` and `String load(String cls)`: returns the **name of the loader** that supplies the class, or throws `IllegalArgumentException(cls)`. Normal: parent first. With `childFirst` the loader looks in `own` first, except for names starting with `java.`, for which the parent always comes first.', `import java.util.*;

class Loader {
    private final String name; private final Set<String> own;
    Loader(String name, Loader parent, Set<String> own, boolean childFirst) { this.name = name; this.own = own; }
    String load(String cls) {
        if (own.contains(cls)) return name;
        throw new IllegalArgumentException(cls);
    }
}`, `Loader boot = new Loader("boot", null, Set.of("java.lang.String"), false);
Loader app = new Loader("app", boot, Set.of("Main", "org.Lib", "java.lang.String"), false);
Loader web = new Loader("web", app, Set.of("org.Lib", "Servlet", "java.lang.String"), true);
Loader plain = new Loader("plain", app, Set.of("org.Lib", "Only"), false);
checkEq("boot", app.load("java.lang.String"), "parent first");
checkEq("app", app.load("Main"), "own class");
checkEq("app", plain.load("org.Lib"), "parent wins over own");
checkEq("plain", plain.load("Only"), "only in the child");
checkEq("web", web.load("org.Lib"), "child first");
checkEq("boot", web.load("java.lang.String"), "java.* always from above");
checkEq("app", web.load("Main"), "falls back to the parent");
try { app.load("Servlet"); check(false, "must throw"); } catch (IllegalArgumentException e) { checkEq("Servlet", e.getMessage(), "parents do not see children"); }`, `import java.util.*;

class Loader {
    private final String name; private final Loader parent; private final Set<String> own; private final boolean childFirst;
    Loader(String name, Loader parent, Set<String> own, boolean childFirst) {
        this.name = name; this.parent = parent; this.own = own; this.childFirst = childFirst;
    }
    String load(String cls) {
        String r = find(cls);
        if (r == null) throw new IllegalArgumentException(cls);
        return r;
    }
    private String find(String cls) {
        String mine = own.contains(cls) ? name : null;
        if (childFirst && mine != null && !cls.startsWith("java.")) return mine;
        String up = parent == null ? null : parent.find(cls);
        return up != null ? up : mine;
    }
}`],
  ['c', 'A loader for bytes in memory', 'Write `class MemoryLoader extends ClassLoader` with `MemoryLoader(ClassLoader parent, java.util.Map<String, byte[]> classes)` (key = binary name). Standard delegation, so only override what is needed. Unknown: `ClassNotFoundException` with the name. `int defined()` returns how many classes this loader has defined.', `import java.util.*;

class MemoryLoader extends ClassLoader {
    MemoryLoader(ClassLoader parent, Map<String, byte[]> classes) { super(parent); }
    int defined() { return 0; }
}`, `byte[] b;
try (var in = BcTests.class.getResourceAsStream("MemoryLoader.class")) { b = in.readAllBytes(); }
MemoryLoader alone = new MemoryLoader(ClassLoader.getPlatformClassLoader(), Map.of("MemoryLoader", b));
Class<?> c = alone.loadClass("MemoryLoader");
check(c != MemoryLoader.class, "defined by the new loader, since its parent does not know it");
check(c.getClassLoader() == alone, "defining loader");
check(alone.loadClass("MemoryLoader") == c, "second request: the same class");
checkEq(1, alone.defined(), "defined once");
MemoryLoader child = new MemoryLoader(BcTests.class.getClassLoader(), Map.of("MemoryLoader", b));
check(child.loadClass("MemoryLoader") == MemoryLoader.class, "parent first");
checkEq(0, child.defined(), "nothing defined");
try { child.loadClass("x.Y"); check(false, "must throw"); } catch (ClassNotFoundException e) { checkEq("x.Y", e.getMessage(), "message"); }`, `import java.util.*;

class MemoryLoader extends ClassLoader {
    private final Map<String, byte[]> classes;
    private int defined;
    MemoryLoader(ClassLoader parent, Map<String, byte[]> classes) { super(parent); this.classes = classes; }

    @Override protected Class<?> findClass(String name) throws ClassNotFoundException {
        byte[] b = classes.get(name);
        if (b == null) throw new ClassNotFoundException(name);
        Class<?> c = defineClass(name, b, 0, b.length);
        defined++;
        return c;
    }
    int defined() { return defined; }
}`, { local: 'the browser JVM restricts class loaders' }],
  ['c', 'Who holds the old loader?', 'A heap dump, simplified: the map `refs` says which object refers to which others. Write `class Leak` with `static java.util.List<String> path(java.util.Map<String, java.util.List<String>> refs, java.util.Set<String> roots, String loader)`: the **shortest** chain from a GC root to the loader (both included), or an empty list if it can be collected. With several shortest ones any is fine.', `import java.util.*;

class Leak {
    static List<String> path(Map<String, List<String>> refs, Set<String> roots, String loader) {
        return refs.containsKey(loader) ? List.of(loader) : List.of();
    }
}`, `Map<String, List<String>> r = new HashMap<>();
r.put("serverThread", List.of("threadLocals")); r.put("threadLocals", List.of("userCtx")); r.put("userCtx", List.of("UserCtx.class"));
r.put("UserCtx.class", List.of("oldLoader")); r.put("oldLoader", List.of("UserCtx.class", "Cache.class")); r.put("main", List.of("x"));
checkEq(List.of("serverThread", "threadLocals", "userCtx", "UserCtx.class", "oldLoader"), Leak.path(r, Set.of("main", "serverThread"), "oldLoader"), "the chain");
checkEq(List.of(), Leak.path(r, Set.of("main"), "oldLoader"), "unreachable although in a cycle");
r.put("main", List.of("driver")); r.put("driver", List.of("oldLoader"));
checkEq(List.of("main", "driver", "oldLoader"), Leak.path(r, Set.of("main", "serverThread"), "oldLoader"), "the shortest one");
checkEq(List.of("oldLoader"), Leak.path(r, Set.of("oldLoader"), "oldLoader"), "is a root itself");`, `import java.util.*;

class Leak {
    static List<String> path(Map<String, List<String>> refs, Set<String> roots, String loader) {
        Map<String, String> from = new HashMap<>();
        Deque<String> q = new ArrayDeque<>();
        for (String r : roots) { from.put(r, null); q.add(r); }
        while (!q.isEmpty()) {
            String o = q.poll();
            if (o.equals(loader)) {
                LinkedList<String> p = new LinkedList<>();
                for (String x = o; x != null; x = from.get(x)) p.addFirst(x);
                return p;
            }
            for (String n : refs.getOrDefault(o, List.of())) if (!from.containsKey(n)) { from.put(n, o); q.add(n); }
        }
        return List.of();
    }
}`],
],
'class-file-api-cds': [
  ['m', 'In which package is the Class-File API, final since Java 24?', ['java.lang.reflect', 'org.objectweb.asm', 'java.lang.classfile', 'javax.tools'], 2, 'JEP 484. It replaced the copy of ASM inside the JDK.'],
  ['m', 'Why did the JDK want an API of its own in place of ASM?', ['ASM can only follow a new class file version after it exists, the JDK needs it before', 'ASM is slower', 'ASM needs a licence', 'ASM cannot generate methods'], 0, 'Now both are released together.'],
  ['m', '“Unsupported class file major version 69” appears in a test. What is the cause?', ['Too old a JDK', 'A damaged jar', 'A missing --release', 'A bytecode library that does not know Java 25 yet'], 3, 'Update Mockito, ByteBuddy, ASM or JaCoCo.'],
  ['m', 'What does `ClassFile.of().parse(bytes)` return?', ['A Class object', 'An immutable ClassModel', 'A String with source code', 'A list of bytes'], 1, 'It is a tree of elements which you examine with pattern matching.'],
  ['m', 'What does the API do for you when you generate a method?', ['It computes stack size, constant pool and stack maps', 'It writes Java source', 'It optimizes loops', 'It chooses the algorithm'], 0, 'You only write the instructions.'],
  ['m', 'What is a hidden class?', ['A private nested class', 'A class without methods', 'A class which others cannot find by name, and which can be unloaded on its own', 'An obfuscated class'], 2, 'The JDK uses them for lambdas.'],
  ['m', 'How do agents such as JaCoCo or OpenTelemetry work?', ['They change the source', 'They transform the bytes of a class while it is being loaded', 'They replace the JVM', 'They run in another process only'], 1, 'Through a ClassFileTransformer.'],
  ['m', 'What does a CDS archive contain?', ['Machine code', 'Source code', 'Heap dumps', 'Classes already parsed, in a form which can be mapped into memory'], 3, 'Several JVMs share the pages.'],
  ['m', 'What is true about the default CDS archive?', ['It contains classes of the JDK and is used automatically since Java 12', 'It must be created by hand', 'It contains your classes', 'It was removed in Java 25'], 0, '-Xshare:off turns it off.'],
  ['m', 'What does the AOT cache contain in addition to CDS?', ['The JIT’s machine code', 'The Spring context', 'Classes loaded and linked, and since Java 25 method profiles', 'A copy of the JDK'], 2, 'So less remains to be done at the start and during warm-up.'],
  ['m', 'What is a training run?', ['A load test in production', 'A typical run in which the JVM observes and from which it creates the cache', 'A run of the unit tests', 'The compilation with javac'], 1, 'The more typical, the better the profiles.'],
  ['m', 'Which option creates an AOT cache in one step in Java 25?', ['-XX:AOTCache=app.aot', '-Xshare:dump', '-XX:+UseAOT', '-XX:AOTCacheOutput=app.aot'], 3, 'JEP 514; in Java 24 two steps were needed.'],
  ['m', 'The cache does not match the JDK in use. What does the JVM do by default?', ['It prints a warning and starts without the cache', 'It ends with an error', 'It rebuilds the cache', 'It computes wrong results'], 0, 'With AOTMode=on it ends with an error.'],
  ['m', 'Which change does **not** make an AOT cache invalid?', ['Another JDK build', 'A changed jar', 'Other values in an environment variable read by your code', 'Another processor architecture'], 2, 'The cache contains classes, not your configuration.'],
  ['m', 'A bean waits two seconds for a server at the start. What does the AOT cache do about it?', ['It halves it', 'Nothing', 'It removes it', 'It moves it to the training run'], 1, 'Your own initialization is executed as before.'],
  ['m', 'What is the main difference of a GraalVM native image from the AOT cache?', ['It is slower to start', 'It needs a JVM', 'It contains only classes', 'It is a closed world compiled in advance'], 3, 'Starts in a tenth of a second, but reflection must be declared.'],
  ['m', 'Why is a program slow in its first minutes even after a quick start?', ['The code is interpreted or compiled only simply at first', 'The GC starts late', 'The class path is large', 'The heap is too large'], 0, 'This is called warm-up; profiles in the cache shorten it.'],
  ['m', 'Where in a container setup does the creation of the cache belong?', ['In the entrypoint of each pod', 'On the laptop', 'In a build stage of the image, after the last change to JDK and jars', 'In the source repository'], 2, 'Then everything matches exactly.'],
  ['m', 'How do you check that a class came from the archive?', ['javap -v', '-Xlog:class+load shows “source: shared objects file”', 'jps', 'Class.isHidden()'], 1, 'Otherwise the path of the jar is shown.'],
  ['m', 'What must match between training and production according to the lesson?', ['Only the main class', 'Only the heap size', 'The user name', 'JDK build, platform, jars, and the kind of object pointers (garbage collector)'], 3, 'A cache made with G1 is refused by ZGC.'],
  ['o', `import java.lang.classfile.*;
public class Main {
    static int add(int a, int b) { return a + b; }
    public static void main(String[] args) throws Exception {
        try (var in = Main.class.getResourceAsStream("Main.class")) {
            for (MethodModel m : ClassFile.of().parse(in.readAllBytes()).methods())
                if (m.methodName().equalsString("add"))
                    for (CodeElement e : m.code().get()) if (e instanceof Instruction i) System.out.print(i.opcode() + " ");
        }
        System.out.println();
    }
}`, ['ILOAD_0 ILOAD_1 IADD IRETURN', 'ILOAD_1 ILOAD_2 IADD IRETURN', 'ALOAD_0 ALOAD_1 IADD ARETURN', 'IADD ILOAD_0 ILOAD_1 IRETURN'], 0, 'A static method has its first parameter in slot 0.', { jdk: 25 }],
  ['o', `import java.lang.classfile.*;
import java.lang.constant.*;
public class Main {
    public static void main(String[] args) throws Exception {
        byte[] b = ClassFile.of().build(ClassDesc.of("a.b.Gen"), cb -> { });
        ClassModel m = ClassFile.of().parse(b);
        System.out.println(m.thisClass().asInternalName() + " " + m.methods().size() + " " + m.superclass().get().asInternalName());
    }
}`, ['a.b.Gen 1 java.lang.Object', 'Gen 0 null', 'a/b/Gen 0 java/lang/Object', 'a/b/Gen 1 java/lang/Object'], 2, 'The API does not add a constructor; only javac does that.', { jdk: 25 }],
  ['o', `import java.lang.classfile.*;
import java.lang.constant.*;
import java.lang.invoke.*;
import static java.lang.constant.ConstantDescs.*;
public class Main {
    public static void main(String[] args) throws Exception {
        byte[] b = ClassFile.of().build(ClassDesc.of("G"), cb -> cb.withMethodBody("f", MethodTypeDesc.of(CD_int, CD_int, CD_int),
            ClassFile.ACC_PUBLIC | ClassFile.ACC_STATIC, c -> c.iload(0).iload(1).isub().ireturn()));
        Class<?> k = MethodHandles.lookup().defineHiddenClass(b, true).lookupClass();
        System.out.println(k.getMethod("f", int.class, int.class).invoke(null, 10, 3));
    }
}`, ['13', '7', '-7', 'VerifyError'], 1, 'The second value is subtracted from the first one.', { jdk: 25 }],
  ['o', `import java.lang.classfile.*;
import java.lang.constant.*;
import java.lang.invoke.*;
public class Main {
    public static void main(String[] args) throws Exception {
        byte[] b = ClassFile.of().build(ClassDesc.of("H"), cb -> { });
        Class<?> k = MethodHandles.lookup().defineHiddenClass(b, false).lookupClass();
        System.out.print(k.isHidden() + " ");
        try { Class.forName(k.getName()); System.out.println("found"); } catch (ClassNotFoundException e) { System.out.println("not found"); }
    }
}`, ['true found', 'false found', 'false not found', 'true not found'], 3, 'Nobody can find a hidden class by its name.', { jdk: 25 }],
  ['o', `import java.lang.classfile.*;
import java.lang.classfile.instruction.*;
public class Main {
    static String f(int n) { Integer i = n; return "n" + i; }
    public static void main(String[] args) throws Exception {
        int calls = 0, dynamic = 0;
        try (var in = Main.class.getResourceAsStream("Main.class")) {
            for (MethodModel m : ClassFile.of().parse(in.readAllBytes()).methods())
                if (m.methodName().equalsString("f"))
                    for (CodeElement e : m.code().get()) { if (e instanceof InvokeInstruction) calls++; if (e instanceof InvokeDynamicInstruction) dynamic++; }
        }
        System.out.println(calls + " " + dynamic);
    }
}`, ['0 0', '2 0', '1 1', '0 2'], 2, 'Integer.valueOf is hidden in the assignment, the concatenation is invokedynamic.', { jdk: 25 }],
  ['o', `import java.lang.classfile.*;
import java.lang.constant.*;
public class Main {
    public static void main(String[] args) throws Exception {
        byte[] b = ClassFile.of().build(ClassDesc.of("V"), cb -> cb.withVersion(ClassFile.JAVA_17_VERSION, 0));
        System.out.println(ClassFile.of().parse(b).majorVersion());
    }
}`, ['17', '61', '69', '65'], 1, 'Java 17 plus 44 gives 61.', { jdk: 25 }],
  ['o', `import java.lang.constant.*;
public class Main {
    public static void main(String[] args) {
        ClassDesc s = ClassDesc.of("java.lang.String");
        System.out.println(s.descriptorString() + " " + s.arrayType().displayName() + " " + MethodTypeDesc.of(s, s).descriptorString());
    }
}`, ['Ljava/lang/String; String[] (Ljava/lang/String;)Ljava/lang/String;', 'java.lang.String String[] (String)String', 'Ljava/lang/String; [String ()Ljava/lang/String;', 'String String[] String(String)'], 0, 'The first argument of MethodTypeDesc.of is the return type.'],
  ['o', `import java.lang.classfile.*;
import java.lang.constant.*;
public class Main {
    public static void main(String[] args) {
        byte[] b = ClassFile.of().build(ClassDesc.of("F"), cb -> cb
            .withField("a", ConstantDescs.CD_int, ClassFile.ACC_PRIVATE)
            .withField("b", ConstantDescs.CD_String, ClassFile.ACC_PUBLIC | ClassFile.ACC_FINAL));
        for (FieldModel f : ClassFile.of().parse(b).fields())
            System.out.print(f.fieldName().stringValue() + ":" + f.fieldType().stringValue() + " ");
        System.out.println();
    }
}`, ['a:int b:String', 'a:I b:String', 'b:Ljava/lang/String; a:I', 'a:I b:Ljava/lang/String;'], 3, 'Types are descriptors, and the order is kept.', { jdk: 25 }],
  ['o', `import java.lang.classfile.*;
import java.lang.constant.*;
public class Main {
    public static void main(String[] args) {
        byte[] b = ClassFile.of().build(ClassDesc.of("X"), cb -> cb.withMethodBody("keep", ConstantDescs.MTD_void, 9, c -> c.return_()).withMethodBody("drop", ConstantDescs.MTD_void, 9, c -> c.return_()));
        byte[] t = ClassFile.of().transformClass(ClassFile.of().parse(b), (cb, e) -> {
            if (!(e instanceof MethodModel m && m.methodName().equalsString("drop"))) cb.with(e);
        });
        System.out.println(ClassFile.of().parse(t).methods().size() + " " + ClassFile.of().parse(b).methods().size());
    }
}`, ['2 2', '1 1', '1 2', '0 2'], 2, 'What is not passed on is missing in the new class; the model remains unchanged.', { jdk: 25 }],
  ['o', `import java.lang.classfile.*;
record P(int x, int y) { }
public class Main {
    public static void main(String[] args) throws Exception {
        try (var in = Main.class.getResourceAsStream("P.class")) {
            var m = ClassFile.of().parse(in.readAllBytes());
            System.out.println(m.findAttribute(Attributes.record()).get().components().size() + " " + m.methods().size());
        }
    }
}`, ['2 6', '2 2', '2 3', '0 6'], 0, 'Constructor, x, y, toString, hashCode, equals.', { jdk: 25 }],
  ['o', `Runnable r = () -> { };
System.out.println(r.getClass().isHidden() + " " + r.getClass().isAnonymousClass() + " " + r.getClass().isSynthetic());`, ['false true true', 'true false true', 'true true false', 'false false false'], 1, 'The class of a lambda is a generated hidden class.'],
  ['o', `Object p = java.lang.reflect.Proxy.newProxyInstance(Runnable.class.getClassLoader(), new Class<?>[]{Runnable.class}, (o, m, a) -> { System.out.print(m.getName() + " "); return null; });
((Runnable) p).run();
System.out.println(java.lang.reflect.Proxy.isProxyClass(p.getClass()) + " " + (p instanceof Runnable));`, ['true true', 'run false true', 'run true false', 'run true true'], 3, 'Proxies are classes that the JDK generates at run time.'],
  ['t', 'What can you do with the Class-File API, and why was it introduced?', 'With java.lang.classfile you read, generate and transform class files. Reading gives an immutable model of classes, methods and instructions as sealed types, which you evaluate with pattern matching. Generating works with builders and lambdas; constant pool, stack size and stack maps are computed. For a transformation you write a function that passes on, changes or drops each element.\nUp to then everybody, including the JDK, used ASM. Since a new class file version appears every six months, and ASM could support it only afterwards, frameworks regularly failed with new Java versions, and the JDK itself had a circular dependency. The API is released together with the format, so it always knows the current version. It is final since Java 24 and is used inside the JDK for lambdas and proxies.'],
  ['t', 'Of which parts does the start of a Java application consist, and what helps against each?', 'First the JVM itself, about 40 ms. Second loading, verifying and linking classes, for a Spring application more than 10 000; a CDS archive or the AOT cache helps here. Third the initialization of the application: scanning the class path, creating beans, opening connections. No cache helps against this, only doing less: lazy initialization, fewer starters, parallel or later connections.\nFourth the warm-up: the code runs interpreted first, and reaches its full speed after profiling and compilation by the JIT. Method profiles in the AOT cache of Java 25 shorten it, as do warm-up requests before the readiness signal. I measure the parts first, for instance with the log of class loading and Spring’s startup endpoint, since otherwise one optimizes the wrong one.'],
  ['t', 'Explain CDS and how it became the AOT cache.', 'Class data sharing stores the internal form of loaded classes in a file that is mapped into memory at the start. Finding, parsing and verifying are unnecessary, and several JVMs share the memory pages. The JDK brings an archive for its most important classes, used automatically since Java 12. With ArchiveClassesAtExit, since Java 13 one can create an additional archive for the classes of the application.\nThe AOT cache from project Leyden goes further. In a training run the JVM observes the application and stores classes not only parsed but loaded and linked, together with resolved references and prepared lambdas (Java 24). Since 25 creation takes one command, and method profiles are included, so the JIT can compile hot methods at once. Since 26 it works with every garbage collector. Semantics remain the same, and no machine code is stored so far.'],
  ['t', 'Under which conditions is an AOT cache refused, and how do you notice?', 'It belongs to exactly one JVM build, one operating system and one processor architecture. The class path in production must begin with the jars of the training in the same order, and the jars must be unchanged; directories of class files are not supported. The representation of object pointers must match as well, so a cache created with G1 does not fit ZGC; one trains with the collector and heap settings one uses.\nBy default the JVM prints a warning and starts normally without the cache. The application works, only slower, so this is easily overlooked after an update of the base image. Therefore I create the cache in the same image build, and start it once in the pipeline with AOTMode=on, which turns a refusal into an error. In production the mode remains auto, so that a mismatch never prevents a start.'],
  ['t', 'How do you build the AOT cache into a container image?', 'I use a multi-stage build. The last stage has the same JRE as production and contains the unpacked application, with the libraries as separate jars. Then a training run follows in a RUN step with AOTCacheOutput. It must end by itself; Spring Boot offers the property spring.context.exit=onRefresh for this. A run with some typical requests gives better profiles. The entry point then uses AOTCache with the same class path.\nPoints to watch: the training starts the real application, so it must not need a production database or secrets; I use a profile with stubs. Nothing after the training may change the jars or the JDK. The image becomes larger by some tens of megabytes. And I compare the start time and the time to stable latency with and without the cache, in order to see whether it is worth it.'],
  ['t', 'Compare the AOT cache, GraalVM native image and CRaC.', 'The AOT cache keeps the ordinary JVM. The start typically takes about half the time, everything dynamic works, peak throughput is unchanged, and if something does not match, the JVM starts without it. The effort is one training run. A native image is compiled completely in advance: it starts in tens of milliseconds and needs little memory, but reflection, proxies and resources must be known when building, the build takes minutes, and peak performance is usually lower.\nCRaC stores the memory image of a process that is already warm, and continues it later. It is fast in both respects, but the application must close files and connections before the snapshot and reopen them, secrets lie in the image, and it needs Linux and a suitable JDK. I would first try the cache, and choose a native image only for functions or command-line tools with strict start times.'],
  ['t', 'What does a Java agent do, and how can it surprise you?', 'An agent is a jar that is given to the JVM with -javaagent, or attached later. Its premain method registers a ClassFileTransformer. From then on it receives the bytes of every class before it is defined, and may return changed ones. Coverage tools count executed lines in this way, tracing tools measure calls of HTTP clients and JDBC drivers, and mocking libraries make final classes mockable.\nSurprises: the code that runs is not exactly the code in the jar, so stack traces contain additional frames, and methods can become too large for inlining. An agent whose bytecode library does not know the new class file version fails after a Java update. Start time and memory increase. Two agents can disturb each other. So with strange effects I first start without agents, and keep them up to date together with the JDK.'],
  ['t', 'Write down how you would check with the Class-File API that no class calls `System.exit`.', 'I open each jar as a file system or with JarFile, and for each entry ending in .class I read the bytes and call ClassFile.of().parse. For each method I go through the elements of its code, if there is any, and check with pattern matching for InvokeInstruction. If owner().asInternalName() is java/lang/System and name() is exit, I report the class and the method.\nThis is a static check: it also finds calls that are never executed, and it misses calls through reflection. It works for libraries without source code, and takes only a few seconds for thousands of classes, since parsing is lazy. As a test in the build it becomes an architecture rule; for more complicated rules, such as layers and package dependencies, there is ArchUnit, which does the same with a convenient language.'],
  ['t', 'Why does the JVM not simply keep the machine code of the JIT between runs?', 'It is under consideration and part of the plans of project Leyden, but it is more difficult than storing classes. The machine code contains addresses and assumptions that are valid only for the running process: which classes are loaded, which branch was never taken, where objects and methods lie in memory. If an assumption turns out to be wrong, the JVM must be able to deoptimize.\nIn addition the code depends on the features of the processor, for example AVX-512, which can differ between the build server and production. So the first steps store what is valid independent of this: linked classes, and profiles that tell the JIT what was hot in training. With these it compiles the right methods immediately, with the assumptions of the present run. Up to Java 27 this is what the cache contains.'],
  ['t', 'What is the training run, and how do you design it well?', 'In the training run the JVM starts the application and records which classes are loaded and linked, which lambdas are created, and which methods are executed often. From these observations the cache is assembled at the end. So it can contain only what happened during training: classes used later for the first time are loaded normally, which is correct but slower.\nA good training run therefore covers the typical start and the most frequent functions: the context is created, some representative requests are processed, including JSON, validation and a database access against a stub. It does not need full load, but enough repetitions for useful profiles. It must not have side effects such as e-mails or writing to real systems, must end by itself, and runs with the same JDK, jars and options as production.'],
  ['c', 'Count the calls', 'Write for **Java 25** `class Calls` with `static java.util.Map<String, Integer> of(byte[] classFile)`: for each called method (`java.lang.Integer.valueOf`, without parameters; not `invokedynamic`) the number of call instructions in the class, as a `TreeMap`.', `import java.util.*;

class Calls {
    static Map<String, Integer> of(byte[] classFile) { return new TreeMap<>(); }
}`, `class Sample { Integer a(int i) { return i; } int b(String s) { return s.length() + s.trim().length(); } Runnable c() { return () -> System.exit(0); } }
byte[] b;
try (var in = BcTests.class.getResourceAsStream("BcTests$1Sample.class")) { b = in.readAllBytes(); }
Map<String, Integer> m = Calls.of(b);
checkEq(1, m.get("java.lang.Integer.valueOf"), "hidden boxing");
checkEq(2, m.get("java.lang.String.length"), "two calls");
checkEq(1, m.get("java.lang.String.trim"), "one call");
checkEq(1, m.get("java.lang.System.exit"), "within the lambda body");
checkEq(1, m.get("java.lang.Object.<init>"), "the generated constructor");
checkEq(5, m.size(), "nothing else");`, `import java.lang.classfile.*;
import java.lang.classfile.instruction.*;
import java.util.*;

class Calls {
    static Map<String, Integer> of(byte[] classFile) {
        Map<String, Integer> out = new TreeMap<>();
        for (MethodModel m : ClassFile.of().parse(classFile).methods())
            m.code().ifPresent(c -> c.forEach(e -> {
                if (e instanceof InvokeInstruction i)
                    out.merge(i.owner().asInternalName().replace('/', '.') + "." + i.name().stringValue(), 1, Integer::sum);
            }));
        return out;
    }
}`, { jdk: 25 }],
  ['c', 'Generate a polynomial', 'Write for **Java 25** `class Poly` with `static java.util.function.IntUnaryOperator compile(int... c)`: generates a class with a static method that computes `c[0] + c[1]·x + c[2]·x² + …` by Horner’s method **in bytecode** (the test checks that a hidden class is called). Tip: `loadConstant(int)`; return it as `MethodHandle` behind a lambda.', `import java.util.function.*;

class Poly {
    static Class<?> last;
    static IntUnaryOperator compile(int... c) { return x -> 0; }
}`, `checkEq(142, Poly.compile(100, 2).applyAsInt(21), "100 + 2x");
checkEq(7, Poly.compile(7).applyAsInt(99), "constant");
checkEq(1 + 2 * 3 + 3 * 9 + 4 * 27, Poly.compile(1, 2, 3, 4).applyAsInt(3), "degree 3");
checkEq(1_000_000 - 5, Poly.compile(1_000_000, -1).applyAsInt(5), "large and negative constants");
check(Poly.last != null && Poly.last.isHidden(), "Poly.last is the generated hidden class");`, `import java.lang.classfile.*;
import java.lang.constant.*;
import java.lang.invoke.*;
import java.util.function.*;
import static java.lang.constant.ConstantDescs.CD_int;

class Poly {
    static Class<?> last;

    static IntUnaryOperator compile(int... c) {
        byte[] b = ClassFile.of().build(ClassDesc.of("PolyGen"), cb -> cb.withMethodBody("f", MethodTypeDesc.of(CD_int, CD_int),
            ClassFile.ACC_PUBLIC | ClassFile.ACC_STATIC, code -> {
                code.loadConstant(c[c.length - 1]);
                for (int i = c.length - 2; i >= 0; i--) code.iload(0).imul().loadConstant(c[i]).iadd();
                code.ireturn();
            }));
        try {
            MethodHandles.Lookup l = MethodHandles.lookup().defineHiddenClass(b, true);
            last = l.lookupClass();
            MethodHandle h = l.findStatic(last, "f", MethodType.methodType(int.class, int.class));
            return x -> { try { return (int) h.invokeExact(x); } catch (Throwable t) { throw new IllegalStateException(t); } };
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    }
}`, { jdk: 25 }],
  ['c', 'Is the cache valid?', 'Write `class CacheCheck` with `record Env(String jdkBuild, String arch, boolean compressedOops, java.util.List<String> jars)` (a jar as `name@hash`) and `static String check(Env trained, Env now)`: the first reason in this order: `"jdk"`, `"arch"`, `"oops"`, `"classpath"`, or `"ok"`. The class path is fine if it **begins** with the trained one (additional jars at the end are allowed).', `import java.util.*;

class CacheCheck {
    record Env(String jdkBuild, String arch, boolean compressedOops, List<String> jars) { }
    static String check(Env trained, Env now) { return trained.equals(now) ? "ok" : "classpath"; }
}`, `var t = new CacheCheck.Env("25.0.5+2", "x64", true, List.of("app@1", "lib@7"));
checkEq("ok", CacheCheck.check(t, t), "the same");
checkEq("ok", CacheCheck.check(t, new CacheCheck.Env("25.0.5+2", "x64", true, List.of("app@1", "lib@7", "extra@2"))), "longer at the end");
checkEq("classpath", CacheCheck.check(t, new CacheCheck.Env("25.0.5+2", "x64", true, List.of("lib@7", "app@1"))), "other order");
checkEq("classpath", CacheCheck.check(t, new CacheCheck.Env("25.0.5+2", "x64", true, List.of("app@2", "lib@7"))), "changed jar");
checkEq("classpath", CacheCheck.check(t, new CacheCheck.Env("25.0.5+2", "x64", true, List.of("app@1"))), "shorter");
checkEq("oops", CacheCheck.check(t, new CacheCheck.Env("25.0.5+2", "x64", false, List.of())), "oops before classpath");
checkEq("arch", CacheCheck.check(t, new CacheCheck.Env("25.0.5+2", "aarch64", false, List.of())), "arch");
checkEq("jdk", CacheCheck.check(t, new CacheCheck.Env("25.0.6+1", "aarch64", true, List.of())), "jdk first");`, `import java.util.*;

class CacheCheck {
    record Env(String jdkBuild, String arch, boolean compressedOops, List<String> jars) { }

    static String check(Env trained, Env now) {
        if (!trained.jdkBuild().equals(now.jdkBuild())) return "jdk";
        if (!trained.arch().equals(now.arch())) return "arch";
        if (trained.compressedOops() != now.compressedOops()) return "oops";
        int n = trained.jars().size();
        boolean prefix = now.jars().size() >= n && now.jars().subList(0, n).equals(trained.jars());
        return prefix ? "ok" : "classpath";
    }
}`],
],
};
