export default {
'lambda-basics': [
  ['m', 'In which Java version did lambda expressions arrive?', ['Java 5', 'Java 7', 'Java 8', 'Java 11'], 2, 'Lambdas, method references and java.util.function arrived in Java 8 (2014).'],
  ['m', 'What does a lambda expression evaluate to at run time?', ['A method', 'A String', 'A Class object', 'An instance of a functional interface'], 3, 'The compiler converts the lambda into an object implementing the target interface.'],
  ['m', 'Which lambda is syntactically INVALID?', ['x -> x + 1', '(x, y) -> x * y', '() -> 42', 'x, y -> x + y'], 3, 'Two or more parameters need parentheses.'],
  ['m', 'Which lambda mixes parameter styles and does not compile?', ['(var a, var b) -> a + b', '(int a, int b) -> a + b', '(var a, b) -> a + b', '(a, b) -> a + b'], 2, 'All parameters must be implicit, all explicit, or all var.'],
  ['m', 'Why was `var` allowed in lambda parameters in Java 11?', ['To make lambdas faster', 'To allow generic lambdas', 'To allow default values', 'So inferred parameters can carry annotations'], 3, '(@Nonnull var s) -> … annotates an inferred parameter.'],
  ['m', 'Where does a lambda get its type from?', ['From the target type of its context', 'From its body', 'It is always Object', 'From the first parameter'], 0, 'Assignment, method argument, return and cast contexts supply the target type.'],
  ['m', 'What makes an interface a functional interface?', ['The @FunctionalInterface annotation', 'Having only default methods', 'Being in java.util.function', 'Exactly one abstract method (ignoring defaults, statics and Object methods)'], 3, 'The annotation is optional; it only asks the compiler to check the rule.'],
  ['m', '`Comparator` declares `compare` and `equals`. Why is it still a functional interface?', ['equals matches a public Object method, so it does not count', 'equals is a default method', 'It is not functional', 'Annotations override the rule'], 0, 'Abstract methods that override Object’s public methods are not counted.'],
  ['m', 'What does `@FunctionalInterface` do?', ['Makes the interface faster', 'Allows lambdas to throw checked exceptions', 'Generates an implementation', 'Makes the compiler reject the interface if it does not have exactly one abstract method'], 3, 'It is a compile-time check and documentation.'],
  ['m', 'Why does `Object o = () -> {};` not compile?', ['Object is not a functional interface', 'Empty bodies are illegal', 'Lambdas cannot be assigned', 'Runnable must be imported'], 0, 'Cast to a functional interface: (Runnable) () -> {}.'],
  ['m', 'What does “effectively final” mean?', ['Declared with final', 'A static field', 'A variable inside the lambda', 'Never assigned after initialisation, even without the final keyword'], 3, 'The compiler treats such a local as if it were final.'],
  ['m', 'Why must captured local variables be effectively final?', ['The lambda copies their value and may run later or on another thread', 'For performance only', 'Because lambdas are static', 'Because of garbage collection'], 0, 'Value capture is only honest if the value never changes.'],
  ['m', 'Can a lambda modify an instance field of the enclosing object?', ['No, never', 'Only if the field is final', 'Yes: it captures this, and fields are not subject to the rule', 'Only static fields'], 2, 'Fields are reached through the captured this reference.'],
  ['m', 'Inside a lambda in an instance method, what does `this` refer to?', ['The lambda object', 'The functional interface', 'null', 'The enclosing instance'], 3, 'Lambdas are lexically scoped, unlike anonymous classes.'],
  ['m', 'What happens with `int x = 1; Function<Integer, Integer> f = x -> x + 1;`?', ['Compile error: x is already defined', 'Works; the parameter shadows x', 'Runtime error', 'f always returns 2'], 0, 'A lambda does not open a new scope for its parameter names.'],
  ['m', 'What does `return` inside a lambda body do?', ['Returns from the enclosing method', 'Is a compile error', 'Returns from the lambda only', 'Breaks the loop'], 2, 'It ends the lambda’s execution and supplies its result.'],
  ['m', 'Why does `paths.stream().map(p -> Files.readString(p))` fail to compile?', ['readString does not exist', 'Streams cannot read files', 'p is not effectively final', 'Function.apply does not declare IOException'], 3, 'Checked exceptions must be declared by the functional method.'],
  ['m', 'Which overload does `executor.submit(() -> 42)` choose?', ['submit(Runnable)', 'submit(Callable<T>)', 'It is ambiguous', 'submit(Object)'], 1, 'A bare value body is not compatible with Runnable’s void run().'],
  ['m', 'Overloads `run(Supplier<String>)` and `run(Callable<String>)` exist. What happens with `run(() -> "x")`?', ['Supplier is chosen', 'Callable is chosen', 'Compile error: ambiguous', 'Runtime error'], 2, 'Both are applicable and neither is more specific; cast or rename.'],
  ['m', 'Can a lambda implement a functional interface whose method is generic (`<T> T pick(T a, T b)`)?', ['Yes, with <T> before the parameters', 'No: use a method reference or an anonymous class', 'Only with var', 'Only in Java 21'], 1, 'Lambdas cannot declare type parameters.'],
  ['o', `Function<Integer, Integer> f = x -> x * 2;
IntUnaryOperator g = x -> x + 1;
System.out.println(f.apply(5) + g.applyAsInt(5));`, ['106', '16', '11', '10 6'], 1, 'f gives 10 and g gives 6; Integer + int is numeric addition: 16.'],
  ['o', `BiFunction<String, Integer, String> rep = (s, n) -> s.repeat(n);
Supplier<String> sup = () -> "ab";
System.out.println(rep.apply(sup.get(), 3));`, ['ab3', 'ababab', 'ab ab ab', 'aaabbb'], 1, 'repeat(3) concatenates three copies.'],
  ['o', `List<String> w = new ArrayList<>(List.of("ccc", "a", "bb"));
w.sort((x, y) -> y.length() - x.length());
System.out.println(w);`, ['[a, bb, ccc]', '[ccc, bb, a]', '[ccc, a, bb]', '[bb, a, ccc]'], 1, 'y - x sorts by length descending.'],
  ['o', `int base = 10;
Function<Integer, Integer> add = x -> x + base;
System.out.println(add.apply(5) + " " + add.apply(-10));`, ['15 0', '5 -10', '15 -10', '10 10'], 0, 'base is captured as 10.'],
  ['o', `Function<Integer, Integer> f = x -> {
    int y = x * 3;
    return y - 1;
};
System.out.println(f.apply(2) + f.apply(0));`, ['5-1', '4', '6', '51'], 1, 'f(2) = 5 and f(0) = -1, summed as Integers: 4.'],
  ['o', `List<Runnable> tasks = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    int n = i * i;
    tasks.add(() -> System.out.print(n + " "));
}
tasks.forEach(Runnable::run);
System.out.println();`, ['0 1 4 ', '4 4 4 ', '0 0 0 ', '9 9 9 '], 0, 'Each iteration captures its own effectively final n.'],
  ['o', `List<String> names = List.of("ann", "bob");
List<Supplier<String>> s = new ArrayList<>();
for (String name : names) s.add(() -> name.toUpperCase());
System.out.println(s.get(0).get() + s.get(1).get());`, ['BOBBOB', 'ANNBOB', 'annbob', 'ANNANN'], 1, 'The enhanced-for variable is a fresh effectively final variable each iteration.'],
  ['o', `import java.util.*;

class Box {
    String label = "box";
    Runnable r() { return () -> System.out.println(this.label + " " + (this instanceof Box)); }
}

public class Main {
    public static void main(String[] args) {
        new Box().r().run();
    }
}`, ['box true', 'null false', 'box false', 'Compile error'], 0, 'this inside the lambda is the enclosing Box.'],
  ['o', `import java.util.*;

class Box {
    String label = "box";
    Runnable r() {
        return new Runnable() {
            String label = "anon";
            public void run() { System.out.println(this.label + " " + (this instanceof Runnable)); }
        };
    }
}

public class Main {
    public static void main(String[] args) {
        new Box().r().run();
    }
}`, ['box true', 'anon false', 'anon true', 'box false'], 2, 'In an anonymous class this is the anonymous Runnable, whose own field shadows Box.label.'],
  ['o', `List<String> w = List.of("a", "bbb", "cc", "dddd");
int min = 2;
System.out.println(w.stream().filter(s -> s.length() > min).count());`, ['4', '3', '2', '1'], 2, 'Only bbb and dddd are longer than 2.'],
  ['o', `java.util.concurrent.Callable<Integer> c = () -> 6 * 7;
Runnable r = () -> System.out.print("run ");
r.run();
try {
    System.out.println(c.call());
} catch (Exception e) {
    System.out.println("error");
}`, ['42 run', 'run 42', 'run error', '42'], 1, 'Runnable prints first; Callable returns 42 (and may throw Exception, so it needs a catch).'],
  ['o', `int[] count = {0};
List.of("x", "y", "z").forEach(s -> count[0]++);
System.out.println(count[0]);`, ['0', '1', '3', 'Compile error'], 2, 'The array reference is effectively final; its contents can change. It works, but it is a hack.'],
  ['t', 'What is a lambda expression in Java and how does the compiler decide its type?', 'A lambda expression is an anonymous function, written (params) -> body, that the compiler converts into an instance of a functional interface: an interface with exactly one abstract method. The lambda itself has no type; it takes the type of the context in which it appears, called the target type: the declared type of a variable, the parameter type of the called method, the return type of the enclosing method, or a cast.\nThe compiler then checks compatibility with the interface’s single abstract method: the same number of parameters, parameter types that are inferred from (or match) the method’s parameters, a body whose value can be returned (or a void-compatible body for void methods), and no checked exceptions the method does not declare. The same text, x -> x * 2, can therefore be a Function<Integer, Integer> in one place and an IntUnaryOperator in another.'],
  ['t', 'Why must local variables captured by a lambda be effectively final?', 'Java captures by value: when a lambda is created, the current values of the locals it uses are copied into the lambda object. This is necessary because a lambda can outlive the method that created it, being stored, returned or executed later on another thread, after the stack frame holding the original variable has been popped.\nIf the variable could still be reassigned, the lambda’s copy and the variable would silently diverge, and sharing a mutable local between threads would be an unsynchronisable data race. Requiring the variable to be final or effectively final (never reassigned) makes capture by value safe and unsurprising. Fields are different: the lambda captures this, so fields may change and thread safety is the programmer’s job. Anonymous classes follow the same rule.'],
  ['t', 'How do lambdas differ from anonymous inner classes?', 'An anonymous class creates a real class with its own scope: this refers to the anonymous instance, its inherited members can shadow outer names, and it can declare fields, multiple methods, constructors via initialisers, and implement interfaces with several abstract methods or extend abstract classes. Each anonymous class is compiled to its own class file (Outer$1) and each evaluation allocates a new object.\nA lambda only implements a functional interface, has no state of its own, and is lexically scoped: this and super mean the enclosing instance, and parameters cannot shadow enclosing locals. It is compiled to a private method plus an invokedynamic call site, and the JVM may reuse one instance for non-capturing lambdas. Both capture only effectively final locals. Prefer lambdas, and anonymous classes only when you need state, several methods or a class to extend.'],
  ['t', 'What is a functional interface, and what role does @FunctionalInterface play?', 'A functional interface is any interface with exactly one abstract method, called its single abstract method or SAM, such as Runnable.run, Callable.call, Comparator.compare or Function.apply. Default and static methods do not count, and neither do abstract methods that redeclare public methods of Object, like Comparator.equals. Lambdas and method references can only target functional interfaces.\n@FunctionalInterface is optional. It documents the intent and makes the compiler report an error if the interface does not have exactly one abstract method, so a maintainer who later adds a second abstract method breaks the build at the interface rather than at every lambda that uses it. All interfaces in java.util.function carry it.'],
  ['t', 'In which contexts can a lambda appear, and why does var f = x -> x; not compile?', 'A lambda needs a target type, so it may appear only where the compiler knows the expected functional interface: on the right side of an assignment or variable declaration with an explicit type, as an argument to a method or constructor whose parameter is a functional interface, in a return statement of a method returning one, in a cast expression, and in the branches of a conditional expression in one of those contexts.\nWith var the variable’s type is inferred from the initializer, while the lambda’s type would have to come from the variable: there is no source for either, so it fails. The same happens with Object o = () -> {} (Object is not functional) and with methods called directly on a lambda or on a generic call whose type depends on the lambda, as in comparing(p -> p.name()).reversed(). Fix it with an explicit type, a cast, a typed parameter or a method reference.'],
  ['t', 'How do you deal with checked exceptions inside lambdas?', 'A lambda body can throw a checked exception only if the functional interface’s abstract method declares it. The standard interfaces Function, Consumer, Supplier, Predicate and so on declare none, so calling Files.readString inside map fails to compile, while Callable.call throws Exception and can be used for code that throws.\nCommon approaches: catch the exception inside the lambda and rethrow an unchecked one that preserves the cause, such as UncheckedIOException; move that try-catch into a small helper method and pass a method reference, which keeps pipelines readable; or declare your own functional interface whose method throws the checked exception when callers should handle it. Avoid catching and returning null or an empty value silently, which hides failures.'],
  ['t', 'Explain lexical scoping of lambdas with this, shadowing and return.', 'A lambda body does not introduce a new class or a new naming scope. Inside it, this and super refer to the enclosing instance, so this.name reads the outer object’s field and toString() calls the outer method; in a static context this is not available at all. In an anonymous class, by contrast, this is the anonymous object and its inherited members can shadow outer names.\nBecause the body shares the enclosing scope, a lambda parameter or a local declared inside the lambda may not reuse the name of a local variable or parameter of the enclosing method. Control flow is also local: return returns from the lambda, and break or continue cannot jump out of it to an enclosing loop. That is why forEach cannot be stopped early; use a loop or a short-circuiting stream operation like anyMatch.'],
  ['t', 'How do overloaded methods interact with lambdas, and how should APIs be designed because of it?', 'When a lambda is passed to an overloaded method, the compiler checks which overloads accept a compatible functional interface. Arity, and for implicitly typed lambdas whether the body is value-compatible or void-compatible, often disambiguates: submit(() -> 42) can only be Callable, submit(() -> System.out.println()) only Runnable, and when both fit, the non-void Callable is preferred as more specific.\nIf two overloads take different interfaces of the same shape, such as Supplier<String> and Callable<String>, or Function<T, Integer> and ToIntFunction<T>, an implicitly typed lambda is ambiguous and compilation fails. Callers must cast or type the lambda explicitly. API designers therefore give such methods distinct names, as the Streams API does with map, mapToInt and mapToObj, and Comparator with comparing and comparingInt.'],
  ['t', 'How do you count or accumulate inside a lambda, given the effectively final rule?', 'Writing count++ on a local inside forEach does not compile. The tempting workarounds are a one-element array or an AtomicInteger captured by reference: they compile because the reference stays final, but they reintroduce mutable shared state, and the array version races if the lambda runs on several threads, for example in a parallel stream.\nThe better fix is to compute the result functionally: stream().filter(...).count(), mapToInt(...).sum(), reduce or collect, or simply use an ordinary for-each loop, which can modify locals freely. When a counter really is shared between threads, use AtomicInteger or, under heavy contention, LongAdder. Stateless lambdas are easier to test, parallelise and reason about.'],
  ['t', 'When would you still write an anonymous class instead of a lambda?', 'Use an anonymous class when the implementation needs something a lambda cannot express: its own mutable state in fields, more than one method (an interface with several abstract methods, or overriding defaults too), extending an abstract or concrete class rather than implementing an interface, or implementing a functional interface whose single method is generic, since lambdas cannot declare type parameters.\nAlso use one when you deliberately need this to refer to the implementing object, for example to remove a listener from inside itself, or when you need a distinct identity per instance. In all other cases a lambda or a method reference is shorter, has clearer scoping, and is cheaper because no extra class file is generated and non-capturing lambdas can be reused.'],
  ['c', 'Comparators as lambdas', 'Write `class Sorts` with static methods returning lambdas: `java.util.Comparator<String> byLengthThenAlpha()` (shorter first, ties alphabetical) and `java.util.function.Predicate<String> longerThan(int n)` (captures n). Do not use `Comparator.comparing`.', `class Sorts {
    static java.util.Comparator<String> byLengthThenAlpha() { return (a, b) -> 0; }
    static java.util.function.Predicate<String> longerThan(int n) { return s -> true; }
}`, `List<String> w = new ArrayList<>(List.of("pear", "fig", "apple", "kiwi", "ab"));
w.sort(Sorts.byLengthThenAlpha());
checkEq(List.of("ab", "fig", "kiwi", "pear", "apple"), w, "length then alpha");
check(Sorts.longerThan(3).test("kiwi"), "kiwi is longer than 3");
check(!Sorts.longerThan(3).test("fig"), "fig is not");
checkEq(3L, w.stream().filter(Sorts.longerThan(3)).count(), "three longer than 3");`, `class Sorts {
    static java.util.Comparator<String> byLengthThenAlpha() {
        return (a, b) -> a.length() != b.length() ? Integer.compare(a.length(), b.length()) : a.compareTo(b);
    }
    static java.util.function.Predicate<String> longerThan(int n) { return s -> s.length() > n; }
}`],
  ['c', 'Task factory', 'Write `class Tasks` with `static java.util.List<java.util.function.Supplier<String>> make(java.util.List<String> names)` that returns, for each name at index i, a supplier producing `"<i>:<name>"`. Each supplier must remember its own index.', `class Tasks {
    static java.util.List<java.util.function.Supplier<String>> make(java.util.List<String> names) {
        java.util.List<java.util.function.Supplier<String>> out = new java.util.ArrayList<>();
        for (String n : names) out.add(() -> "0:" + n);
        return out;
    }
}`, `List<Supplier<String>> t = Tasks.make(List.of("a", "b", "c"));
checkEq(3, t.size(), "three tasks");
checkEq("0:a", t.get(0).get(), "first");
checkEq("2:c", t.get(2).get(), "third keeps its own index");
checkEq(List.of(), Tasks.make(List.of()), "empty");`, `class Tasks {
    static java.util.List<java.util.function.Supplier<String>> make(java.util.List<String> names) {
        java.util.List<java.util.function.Supplier<String>> out = new java.util.ArrayList<>();
        for (int i = 0; i < names.size(); i++) {
            int idx = i;
            String name = names.get(i);
            out.add(() -> idx + ":" + name);
        }
        return out;
    }
}`],
  ['c', 'Unchecked file-like reader', 'Write `interface IoFunction<T, R> { R apply(T t) throws java.io.IOException; }` and `class Unchecked` with `static <T, R> java.util.function.Function<T, R> wrap(IoFunction<T, R> f)` that rethrows any `IOException` as `java.io.UncheckedIOException` (keeping the cause).', `interface IoFunction<T, R> { R apply(T t) throws java.io.IOException; }

class Unchecked {
    static <T, R> java.util.function.Function<T, R> wrap(IoFunction<T, R> f) {
        return t -> {
            try { return f.apply(t); } catch (java.io.IOException e) { return null; }
        };
    }
}`, `IoFunction<String, Integer> parse = s -> {
    if (s.isEmpty()) throw new java.io.IOException("empty input");
    return s.length();
};
Function<String, Integer> f = Unchecked.wrap(parse);
checkEq(3, f.apply("abc"), "normal value");
boolean thrown = false;
try {
    f.apply("");
} catch (java.io.UncheckedIOException e) {
    thrown = e.getCause() != null && "empty input".equals(e.getCause().getMessage());
}
check(thrown, "IOException rethrown as UncheckedIOException with cause");`, `interface IoFunction<T, R> { R apply(T t) throws java.io.IOException; }

class Unchecked {
    static <T, R> java.util.function.Function<T, R> wrap(IoFunction<T, R> f) {
        return t -> {
            try {
                return f.apply(t);
            } catch (java.io.IOException e) {
                throw new java.io.UncheckedIOException(e);
            }
        };
    }
}`],
],
'functional-interfaces': [
  ['m', 'What is the abstract method of `Function<T, R>`?', ['R apply(T t)', 'void accept(T t)', 'R get()', 'boolean test(T t)'], 0, 'Function maps an input to an output with apply.'],
  ['m', 'What is the abstract method of `Consumer<T>`?', ['T get()', 'boolean test(T t)', 'void run()', 'void accept(T t)'], 3, 'A Consumer takes an input and returns nothing.'],
  ['m', 'What is the abstract method of `Supplier<T>`?', ['T get()', 'T apply()', 'void accept()', 'T call() throws Exception'], 0, 'A Supplier takes nothing and produces a value.'],
  ['m', 'What is the abstract method of `Predicate<T>`?', ['Boolean apply(T t)', 'boolean check(T t)', 'void accept(T t)', 'boolean test(T t)'], 3, 'Predicate tests an input and returns a primitive boolean.'],
  ['m', 'Which interface does `Collection.removeIf` take?', ['Function', 'Consumer', 'Predicate', 'Supplier'], 2, 'removeIf(Predicate<? super E>) removes elements for which test returns true.'],
  ['m', 'Which interface does `Map.forEach` take?', ['Consumer<Map.Entry<K, V>>', 'BiFunction<K, V, V>', 'Function<K, V>', 'BiConsumer<? super K, ? super V>'], 3, 'It passes key and value separately to a BiConsumer.'],
  ['m', 'What is `UnaryOperator<T>`?', ['A Supplier<T>', 'A Predicate<T>', 'A Consumer<T>', 'A Function<T, T>'], 3, 'UnaryOperator extends Function<T, T>.'],
  ['m', 'Which interface does `Stream.reduce(identity, accumulator)` use for the accumulator?', ['BinaryOperator<T>', 'BiConsumer<T, T>', 'UnaryOperator<T>', 'Function<T, T>'], 0, 'Combining two T values into one T is a BinaryOperator.'],
  ['m', 'Why does `java.util.function` contain `IntPredicate`, `ToIntFunction` and similar interfaces?', ['For null safety', 'For thread safety', 'To avoid boxing and unboxing of primitives', 'For serialization'], 2, 'Generic interfaces need wrapper objects; primitive versions work on raw values.'],
  ['m', 'What does the prefix `To` mean in `ToIntFunction<T>`?', ['The input is an int', 'It converts Integer to int', 'It is a terminal operation', 'The output is a primitive int'], 3, 'ToIntFunction<T> has int applyAsInt(T value).'],
  ['m', 'Which primitive types have specialised functional interfaces (besides BooleanSupplier)?', ['All eight primitives', 'int and char', 'int, long and double', 'byte, short and int'], 2, 'Smaller types widen to int and float widens to double.'],
  ['m', 'How many interfaces does `java.util.function` contain?', ['12', '24', '100', '43'], 3, '4 core, 3 Bi, 2 Operator and 34 primitive specialisations.'],
  ['m', 'Which signature matches `ObjIntConsumer<T>`?', ['void accept(T t, int value)', 'int apply(T)', 'T apply(int)', 'boolean test(T, int)'], 0, 'It consumes an object and a primitive int.'],
  ['m', 'You need `(String, int, int) -> String`. What does the JDK provide?', ['TriFunction', 'BiFunction with varargs', 'Nothing: define your own functional interface or pass a record', 'Function3'], 2, 'The JDK stops at two arguments.'],
  ['m', 'What is the difference between `optional.orElse(load())` and `optional.orElseGet(this::load)`?', ['None', 'orElseGet is eager', 'orElse evaluates load() every time; orElseGet calls the Supplier only when empty', 'orElse throws when empty'], 2, 'Method arguments are evaluated before the call; a Supplier defers the work.'],
  ['m', 'Can you assign a `Predicate<String>` to a `Function<String, Boolean>` variable?', ['Yes, they have the same shape', 'Only with a cast', 'Only in Java 21', 'No, they are unrelated types; use p::test'], 3, 'Java has no structural typing for interfaces.'],
  ['m', 'What does `BinaryOperator.maxBy(cmp)` return?', ['An operator returning the larger of its two arguments by cmp', 'The maximum of a collection', 'A comparator', 'A Supplier of the max'], 0, 'Useful in reduce and toMap merge functions.'],
  ['m', 'Why do the primitive interfaces use names like `applyAsInt` and `getAsLong`?', ['For speed', 'Because of reflection', 'So a class can implement both the generic and the primitive version without a clash', 'Historical accident only'], 2, 'Distinct method names avoid overload conflicts with apply and get.'],
  ['m', 'What does `Callable<V>` add compared with `Supplier<V>`?', ['Nothing', 'It takes an argument', 'It returns void', 'Its call() method may throw checked exceptions'], 3, 'V call() throws Exception.'],
  ['m', 'Why pass a `Supplier<String>` to `Logger.fine` instead of a String?', ['Suppliers print faster', 'The message is only built if the log level is enabled', 'Strings are not allowed', 'For thread safety'], 1, 'Lazy evaluation skips expensive string building when FINE is off.'],
  ['o', `Function<String, Integer> len = String::length;
Predicate<Integer> big = n -> n > 3;
System.out.println(big.test(len.apply("java")) + " " + big.test(len.apply("go")));`, ['true false', 'false true', 'true true', '4 2'], 0, 'java has 4 letters (> 3), go has 2.'],
  ['o', `Supplier<List<String>> s = ArrayList::new;
List<String> a = s.get();
List<String> b = s.get();
a.add("x");
System.out.println(a.size() + " " + b.size() + " " + (a == b));`, ['1 1 true', '1 0 false', '0 0 false', '1 0 true'], 1, 'Each get() creates a new ArrayList.'],
  ['o', `List<String> out = new ArrayList<>();
Consumer<String> add = out::add;
Consumer<String> both = add.andThen(s -> out.add(s.toUpperCase()));
both.accept("a");
System.out.println(out);`, ['[a]', '[A, a]', '[a, A]', '[A]'], 2, 'andThen runs the first consumer, then the second.'],
  ['o', `BiFunction<Integer, Integer, Integer> pow = (b, e) -> (int) Math.pow(b, e);
BinaryOperator<Integer> add = Integer::sum;
System.out.println(pow.apply(2, 5) + add.apply(1, 1));`, ['322', '34', '32', '7'], 1, '32 + 2 = 34 (both are Integers, so + adds).'],
  ['o', `UnaryOperator<String> up = String::toUpperCase;
List<String> w = new ArrayList<>(List.of("a", "b"));
w.replaceAll(up);
System.out.println(w + " " + UnaryOperator.identity().apply("z"));`, ['[a, b] z', '[A, B] z', '[A, B] Z', '[a, b] Z'], 1, 'replaceAll applies the operator to each element; identity returns its input.'],
  ['o', `IntUnaryOperator sq = x -> x * x;
IntPredicate odd = x -> x % 2 != 0;
IntBinaryOperator mul = (a, b) -> a * b;
System.out.println(sq.applyAsInt(4) + " " + odd.test(4) + " " + mul.applyAsInt(6, 7));`, ['16 false 42', '8 true 42', '16 true 13', '16 false 13'], 0, 'Primitive interfaces with AsInt methods.'],
  ['o', `ToIntFunction<String> len = String::length;
IntFunction<String> stars = n -> "*".repeat(n);
System.out.println(stars.apply(len.applyAsInt("abc")));`, ['3', '***', '*', 'abc'], 1, 'len gives 3, stars builds three asterisks.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("a", 1, "b", 2));
BiFunction<String, Integer, Integer> f = (k, v) -> k.equals("a") ? v + 100 : v;
m.replaceAll(f);
StringBuilder sb = new StringBuilder();
m.forEach((k, v) -> sb.append(k).append(v));
System.out.println(sb);`, ['a1b2', 'a101b2', 'a101b102', 'b2a101'], 1, 'replaceAll uses a BiFunction of key and value; forEach a BiConsumer.'],
  ['o', `int[] calls = {0};
Supplier<String> slow = () -> { calls[0]++; return "default"; };
Optional<String> o = Optional.of("set");
o.orElse(slow.get());
o.orElseGet(slow);
System.out.println(calls[0]);`, ['0', '1', '2', '3'], 1, 'slow.get() runs eagerly for orElse; orElseGet never calls the Supplier because a value is present.'],
  ['o', `BinaryOperator<String> shorter = BinaryOperator.minBy(Comparator.comparingInt(String::length));
System.out.println(List.of("banana", "fig", "kiwi").stream().reduce(shorter).get());`, ['banana', 'kiwi', 'fig', 'Optional[fig]'], 2, 'minBy keeps the shorter string at each step.'],
  ['o', `Predicate<String> p = String::isEmpty;
Function<String, Boolean> f = p::test;
BiPredicate<String, Integer> longer = (s, n) -> s.length() > n;
System.out.println(f.apply("") + " " + longer.test("abc", 3) + " " + longer.negate().test("abc", 3));`, ['true false true', 'false false true', 'true true false', 'true false false'], 0, 'f adapts p; "abc" is not longer than 3, and negate flips it.'],
  ['o', `ObjIntConsumer<StringBuilder> rep = (sb, n) -> sb.append("ab".repeat(n));
StringBuilder sb = new StringBuilder(">");
rep.accept(sb, 2);
System.out.println(sb);`, ['>ab', '>abab', 'abab>', '>2ab'], 1, 'ObjIntConsumer takes an object and a primitive int.'],
  ['t', 'Explain the four core functional interfaces in java.util.function with an example of each.', 'Function<T, R> maps an input to an output through R apply(T t), for example Function<Order, BigDecimal> total = Order::total used in stream map or Map.computeIfAbsent. Consumer<T> accepts an input and returns nothing through void accept(T t), used for side effects such as names.forEach(System.out::println) or Optional.ifPresent.\nSupplier<T> produces a value from nothing through T get(), used for laziness and factories such as optional.orElseGet(this::loadDefault), Collectors.toCollection(TreeSet::new) or ThreadLocal.withInitial. Predicate<T> tests an input through boolean test(T t), used in filter, removeIf and validation. Their method names differ so that one class could implement several of them and so code reads clearly at the call site.'],
  ['t', 'Why does java.util.function contain primitive specialisations, and how are they named?', 'Generic type parameters only accept reference types, so Function<Integer, Integer> must box its int input into an Integer, unbox it inside, and box the result again. Outside the small Integer cache each boxing allocates an object, which adds garbage, memory traffic and pointer chasing; on hot paths such as numeric streams or tight loops that can be several times slower than primitive arithmetic.\nThe primitive interfaces cover int, long and double (plus BooleanSupplier). A prefix like Int means a primitive input (IntPredicate, IntFunction<R>, IntUnaryOperator), a To prefix means a primitive output (ToIntFunction<T>, ToLongBiFunction<T, U>), IntToLongFunction converts between primitives, and ObjIntConsumer takes an object plus an int. Methods returning primitives are named applyAsInt, getAsLong or applyAsDouble.'],
  ['t', 'What are UnaryOperator and BinaryOperator, and where does the JDK use them?', 'UnaryOperator<T> extends Function<T, T>: one input and an output of the same type. BinaryOperator<T> extends BiFunction<T, T, T>: two inputs and an output, all of one type. They add no abstract methods; they are named shortcuts that make signatures clearer, plus static helpers: UnaryOperator.identity(), BinaryOperator.minBy(comparator) and maxBy(comparator).\nThe JDK uses UnaryOperator in List.replaceAll and Stream.iterate, and BinaryOperator in Stream.reduce, Collectors.reducing, Collectors.toMap merge functions and Map.merge (which takes a BiFunction<V, V, V>, the same shape). Their primitive counterparts IntUnaryOperator and IntBinaryOperator power IntStream.map and IntStream.reduce.'],
  ['t', 'How do you choose the right functional interface for a given signature?', 'Start from the inputs and the output. No input: Supplier (or Runnable for no output). One input: Consumer if the output is void, Predicate if it is boolean, UnaryOperator if it has the same type as the input, Function otherwise. Two inputs: BiConsumer, BiPredicate, BinaryOperator when all three types match, BiFunction otherwise.\nThen check whether inputs or outputs are int, long or double and use the primitive specialisations to avoid boxing: Int, Long or Double as a prefix for primitive inputs, To for primitive outputs. If nothing fits, such as three inputs, a checked exception, or a float return, define your own @FunctionalInterface. A meaningful domain name is also a valid reason to define one.'],
  ['t', 'When should you define your own functional interface instead of using java.util.function?', 'Define your own when the JDK has no matching shape: three or more parameters, a primitive type without specialisations such as float or char, or a method that must throw a checked exception so callers handle it. Also define one when a domain name communicates more than a generic one: PriceRule, Validator<T> or RetryPolicy are searchable, self-documenting, and can carry default combinator methods specific to the domain.\nThe drawback is interoperability: a custom interface is not assignable to Function or Predicate even with the same shape, so callers must adapt with method references like rule::apply. A middle path is to extend the JDK interface, interface PriceRule extends Function<Order, Money> {}, keeping both the name and Function’s andThen and compose. Mark custom interfaces with @FunctionalInterface.'],
  ['t', 'Explain the laziness benefit of Supplier with examples from the JDK.', 'A Supplier represents a computation that has not happened yet; the callee decides whether and when to call get. That avoids wasted work when the value turns out not to be needed. Optional.orElse(compute()) evaluates compute() before the call even if the optional is present, whereas orElseGet(this::compute) calls it only when empty; the same distinction exists in Objects.requireNonNullElse versus requireNonNullElseGet.\nLogging uses it to avoid building messages: logger.fine(() -> "state " + dump()) only concatenates if FINE is enabled. Objects.requireNonNull(x, () -> "missing " + name) builds the message only on failure. ThreadLocal.withInitial(Supplier) creates the value per thread on first access, and Collectors.toCollection(Supplier) creates the target collection. Suppliers are also simple factories and test seams, such as injecting a Supplier<Instant> clock.'],
  ['t', 'Why can a Predicate<String> not be passed where a Function<String, Boolean> is expected?', 'Java’s type system is nominal: a type is compatible with an interface only if it implements that interface (or a subtype of it). Predicate<String> and Function<String, Boolean> have methods of similar shape, but they are unrelated interfaces, and their methods even differ in name (test versus apply) and return type (boolean versus Boolean). So the assignment fails to compile.\nThe conversion is trivial with a method reference: Function<String, Boolean> f = p::test; creates a new Function whose apply calls p.test. The same applies between Callable and Supplier, IntPredicate and Predicate<Integer>, or a custom interface and a JDK one. To minimise adapters, keep lambdas unassigned until they reach the API that determines their target type.'],
  ['t', 'Which functional interfaces appear in the Collection, Map and Optional APIs?', 'Collection and List use Predicate in removeIf, Consumer in Iterable.forEach, UnaryOperator in List.replaceAll, and Comparator in List.sort. Map uses BiConsumer in forEach, BiFunction in replaceAll, compute, computeIfPresent and merge, and Function in computeIfAbsent. The parameters use wildcards like Predicate<? super E> so more general lambdas are accepted.\nOptional uses Function in map and flatMap, Predicate in filter, Consumer in ifPresent, a Consumer and a Runnable in ifPresentOrElse, Supplier in orElseGet, or and orElseThrow. Streams use all of them plus the primitive variants, and CompletableFuture uses Supplier in supplyAsync, Function in thenApply, Consumer in thenAccept and BiFunction in thenCombine and handle.'],
  ['t', 'What is the difference between Runnable, Callable and Supplier?', 'All three take no arguments. Runnable.run returns void and declares no checked exceptions; it is the classic task type for Thread and Executor.execute. Callable<V>.call returns a value and declares throws Exception, so the task can fail with checked exceptions; ExecutorService.submit and invokeAll accept it and the Future reports the exception wrapped in ExecutionException.\nSupplier<T>.get returns a value but declares no checked exceptions; it belongs to java.util.function and is used for laziness and factories in Optional, streams, logging and CompletableFuture.supplyAsync. They are not interchangeable types: convert with method references, and wrap checked exceptions when turning a Callable into a Supplier.'],
  ['t', 'Which default methods do the core functional interfaces provide, and why does BiFunction have andThen but no compose?', 'Function has andThen(after) and compose(before) to chain functions, plus the static identity(). Consumer and BiConsumer have andThen to run two consumers in sequence. Predicate and BiPredicate have and, or and negate, and Predicate adds the static isEqual and, since Java 11, not. UnaryOperator adds identity, and BinaryOperator adds minBy and maxBy. Supplier has no default methods.\nBiFunction offers andThen(Function after), which feeds its single result into a one-argument function. It has no compose because compose would have to run another function first and produce two arguments from one result, and Java has no tuple type for that. When you need to adapt the inputs of a BiFunction, wrap it in a lambda: (a, b) -> f.apply(g(a), h(b)).'],
  ['c', 'Memoising supplier', 'Write `class Lazy` with `static <T> java.util.function.Supplier<T> memoize(java.util.function.Supplier<T> s)` returning a supplier that calls `s` at most once (on the first `get`) and returns the cached value afterwards. Assume single-threaded use.', `class Lazy {
    static <T> java.util.function.Supplier<T> memoize(java.util.function.Supplier<T> s) { return s; }
}`, `int[] calls = {0};
Supplier<String> slow = () -> { calls[0]++; return "value"; };
Supplier<String> lazy = Lazy.memoize(slow);
checkEq(0, calls[0], "not called before get");
checkEq("value", lazy.get(), "first get");
checkEq("value", lazy.get(), "second get");
checkEq(1, calls[0], "called once");`, `class Lazy {
    static <T> java.util.function.Supplier<T> memoize(java.util.function.Supplier<T> s) {
        return new java.util.function.Supplier<T>() {
            private boolean done;
            private T value;
            public T get() {
                if (!done) { value = s.get(); done = true; }
                return value;
            }
        };
    }
}`],
  ['c', 'Validation rules', 'Write `class Rules` with `static java.util.List<String> check(String password, java.util.Map<String, java.util.function.Predicate<String>> rules)` returning, in rule-name order, the names of the rules the password fails.', `class Rules {
    static java.util.List<String> check(String password, java.util.Map<String, java.util.function.Predicate<String>> rules) {
        return new java.util.ArrayList<>();
    }
}`, `Map<String, Predicate<String>> rules = new HashMap<>();
rules.put("length", s -> s.length() >= 8);
rules.put("digit", s -> s.chars().anyMatch(Character::isDigit));
rules.put("upper", s -> s.chars().anyMatch(Character::isUpperCase));
checkEq(List.of(), Rules.check("Secret123", rules), "passes all");
checkEq(List.of("digit", "length"), Rules.check("Short", rules), "fails two, sorted by name");
checkEq(List.of("digit", "upper"), Rules.check("longpassword", rules), "no digit, no upper");`, `import java.util.*;
import java.util.function.*;

class Rules {
    static List<String> check(String password, Map<String, Predicate<String>> rules) {
        List<String> failed = new ArrayList<>();
        new TreeMap<>(rules).forEach((name, rule) -> { if (!rule.test(password)) failed.add(name); });
        return failed;
    }
}`],
  ['c', 'A three-argument function', 'Write `@FunctionalInterface interface TriFunction<A, B, C, R> { R apply(A a, B b, C c); }` with a default method `andThen(java.util.function.Function<? super R, ? extends V> after)` returning a `TriFunction<A, B, C, V>`, and `class Tri` with `static TriFunction<String, Integer, Integer, String> slice()` returning `(s, from, to) -> s.substring(from, to)`.', `@FunctionalInterface
interface TriFunction<A, B, C, R> {
    R apply(A a, B b, C c);
}

class Tri {
    static TriFunction<String, Integer, Integer, String> slice() { return (s, from, to) -> s; }
}`, `TriFunction<String, Integer, Integer, String> sl = Tri.slice();
checkEq("ell", sl.apply("hello", 1, 4), "substring");
TriFunction<String, Integer, Integer, Integer> len = sl.andThen(String::length);
checkEq(3, len.apply("hello", 1, 4), "andThen length");
TriFunction<Integer, Integer, Integer, Integer> sum3 = (a, b, c) -> a + b + c;
checkEq(6, sum3.apply(1, 2, 3), "custom lambda");`, `@FunctionalInterface
interface TriFunction<A, B, C, R> {
    R apply(A a, B b, C c);

    default <V> TriFunction<A, B, C, V> andThen(java.util.function.Function<? super R, ? extends V> after) {
        return (a, b, c) -> after.apply(apply(a, b, c));
    }
}

class Tri {
    static TriFunction<String, Integer, Integer, String> slice() { return (s, from, to) -> s.substring(from, to); }
}`],
],
'method-references': [
  ['m', 'Which operator forms a method reference?', ['->', '.', '=>', '::'], 3, 'Type::method, expr::method and Type::new use the double colon.'],
  ['m', 'What kind of method reference is `Integer::parseInt`?', ['Static', 'Bound instance', 'Unbound instance', 'Constructor'], 0, 'parseInt is a static method; arguments are passed straight through.'],
  ['m', 'What kind of method reference is `System.out::println`?', ['Static', 'Unbound instance', 'Constructor', 'Bound instance'], 3, 'System.out is a specific object, evaluated when the reference is created.'],
  ['m', 'What kind of method reference is `String::toUpperCase` used as a `Function<String, String>`?', ['Static', 'Bound instance', 'Unbound instance', 'Constructor'], 2, 'The first argument becomes the receiver: s -> s.toUpperCase().'],
  ['m', 'Which lambda is equivalent to `String::compareTo` as a `Comparator<String>`?', ['(a, b) -> String.compareTo(a, b)', '(a, b) -> b.compareTo(a)', 'a -> a.compareTo()', '(a, b) -> a.compareTo(b)'], 3, 'Unbound: the first parameter is the receiver, the second is the argument.'],
  ['m', 'What does `"hi "::concat` mean as a `UnaryOperator<String>`?', ['s -> s.concat("hi ")', '() -> "hi "', 'A compile error', 's -> "hi ".concat(s)'], 3, 'Bound reference: the receiver is the string literal.'],
  ['m', 'How many parameters must the functional method have for an unbound reference to a one-argument instance method?', ['0', '1', '2', 'Any number'], 2, 'One for the receiver plus one for the method’s argument.'],
  ['m', 'Which constructor does `ArrayList::new` call when the target is `Supplier<List<String>>`?', ['ArrayList(int)', 'ArrayList(Collection)', 'ArrayList()', 'It is ambiguous'], 2, 'A Supplier has no arguments, so the no-arg constructor is used.'],
  ['m', 'Which constructor does `ArrayList::new` call when the target is `Function<Integer, List<String>>`?', ['ArrayList()', 'ArrayList(Collection)', 'ArrayList(int initialCapacity)', 'None; compile error'], 2, 'The Integer argument unboxes to the capacity parameter.'],
  ['m', 'What type is `String[]::new`?', ['Supplier<String[]>', 'Function<String, String[]>', 'UnaryOperator<String[]>', 'IntFunction<String[]>'], 3, 'It takes an int length and returns a new array.'],
  ['m', 'What does `list.toArray(String[]::new)` (Java 11) return?', ['String[]', 'Object[]', 'List<String>', 'An empty array always'], 0, 'The IntFunction creates a correctly typed array.'],
  ['m', 'Why does `T[]::new` not compile in a generic method?', ['Arrays are not objects', 'Method references cannot use []', 'Type erasure: T is unknown at run time, so no generic array can be created', 'It compiles'], 2, 'Generic APIs ask callers for an IntFunction<T[]> instead.'],
  ['m', '`String s = null; Supplier<Integer> f = s::length;` What happens?', ['f is created; calling it throws NPE', 'f returns 0', 'Compile error', 'NullPointerException when the reference is created'], 3, 'The bound receiver is evaluated eagerly.'],
  ['m', 'A variable is reassigned after `Supplier<Integer> f = s::length;`. Which string does f use?', ['The one s referred to when f was created', 'The new one', 'It does not compile', 'Whichever is shorter'], 0, 'The reference captured the object, not the variable.'],
  ['m', 'Why does `Function<Integer, String> f = Integer::toString;` fail?', ['toString does not exist', 'Integer is final', 'Both static toString(int) and instance toString() fit: ambiguous', 'Function cannot return String'], 2, 'Use String::valueOf or a lambda.'],
  ['m', 'Why does `System.out::println` work despite println having many overloads?', ['It always picks println(Object)', 'It calls all of them', 'Overloads are not allowed', 'The target type’s parameter type selects one overload'], 3, 'Overloading alone is fine; only static-vs-instance ambiguity fails.'],
  ['m', 'Which is a valid reference to a record accessor `name()` of `record Person(String name)`?', ['Person::name', 'Person.name', 'Person::getName', 'Person->name'], 0, 'Record accessors are ordinary instance methods: Person::name.'],
  ['m', 'Which is best written as a lambda rather than a method reference?', ['s -> s.trim()', 'x -> System.out.println(x)', 'p -> p.address().city()', '() -> new ArrayList<>()'], 2, 'A chained call has no single method to reference.'],
  ['m', 'How do you refer to an overridden superclass method as a method reference inside a subclass?', ['super::method', 'Parent.method', 'this.super::method', 'It is impossible'], 0, 'super::method is a bound reference to the superclass implementation.'],
  ['m', 'What does `Collectors.toCollection(TreeSet::new)` pass as the argument?', ['A Function', 'A Comparator', 'A Supplier that creates the target collection', 'A Consumer'], 2, 'toCollection takes a Supplier<C> factory.'],
  ['o', `Function<String, Integer> p = Integer::parseInt;
BinaryOperator<Integer> add = Integer::sum;
System.out.println(add.apply(p.apply("40"), 2));`, ['402', '42', '40', '4022'], 1, 'parseInt gives 40, sum adds 2.'],
  ['o', `List<String> out = new ArrayList<>();
List.of("x", "y").forEach(out::add);
Consumer<String> twice = out::add;
twice.andThen(out::add).accept("z");
System.out.println(out);`, ['[x, y, z]', '[x, y, z, z]', '[z, z, x, y]', '[x, y]'], 1, 'Bound references to out.add; andThen calls both.'],
  ['o', `Function<String, String> up = String::toUpperCase;
UnaryOperator<String> pre = ">"::concat;
System.out.println(pre.apply(up.apply("ok")));`, ['ok>', '>OK', 'OK>', '>ok'], 1, 'Unbound toUpperCase on "ok", then bound concat on ">".'],
  ['o', `BiFunction<String, Integer, Character> at = String::charAt;
BiPredicate<String, String> starts = String::startsWith;
System.out.println(at.apply("java", 1) + " " + starts.test("lambda", "lam"));`, ['j true', 'a true', 'a false', 'v true'], 1, 'Unbound references with two arguments: "java".charAt(1) and "lambda".startsWith("lam").'],
  ['o', `List<String> w = new ArrayList<>(List.of("b", "C", "a"));
w.sort(String::compareToIgnoreCase);
System.out.println(w);`, ['[C, a, b]', '[a, b, C]', '[b, C, a]', '[a, C, b]'], 1, 'An unbound two-argument reference used as a Comparator.'],
  ['o', `String s = "abc";
Supplier<Integer> len = s::length;
s = "abcdef";
System.out.println(len.get() + " " + s.length());`, ['6 6', '3 6', '3 3', 'Compile error'], 1, 'The bound reference kept the original string object.'],
  ['o', `String s = null;
try {
    Supplier<Integer> f = s::length;
    System.out.println("created");
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['created', 'NPE', 'null', '0'], 1, 'The receiver is evaluated when the reference is created.'],
  ['o', `String s = null;
Supplier<Integer> f = () -> s.length();
System.out.println("created");`, ['created', 'NPE', 'null', 'Compile error'], 0, 'A lambda does not evaluate s until it is called.'],
  ['o', `Supplier<List<Integer>> a = ArrayList::new;
Function<Integer, List<Integer>> b = ArrayList::new;
List<Integer> x = a.get();
List<Integer> y = b.apply(100);
System.out.println(x.size() + " " + y.size());`, ['0 100', '0 0', '100 100', '0 1'], 1, 'ArrayList(100) sets the capacity, not the size.'],
  ['o', `IntFunction<int[]> mk = int[]::new;
int[] a = mk.apply(3);
String[] s = Stream.of("p", "q").toArray(String[]::new);
System.out.println(a.length + " " + a[0] + " " + s.length + s[1]);`, ['3 0 2q', '3 null 2q', '0 0 2p', '3 0 1q'], 0, 'A new int[3] is zero-filled; the stream produces a String[2].'],
  ['o', `import java.util.*;
import java.util.function.*;

record Point(int x, int y) {}

public class Main {
    public static void main(String[] args) {
        BiFunction<Integer, Integer, Point> mk = Point::new;
        Function<Point, Integer> getX = Point::x;
        Point p = mk.apply(3, 4);
        System.out.println(p + " " + getX.apply(p));
    }
}`, ['Point[x=3, y=4] 3', 'Point(3, 4) 3', 'Point[3, 4] 4', 'Compile error'], 0, 'Record constructor and accessor references.'],
  ['o', `import java.util.*;

record P(String name, int age) {}

public class Main {
    public static void main(String[] args) {
        List<P> ps = new ArrayList<>(List.of(new P("cy", 30), new P("al", 25), new P("bo", 30)));
        ps.sort(Comparator.comparingInt(P::age).reversed().thenComparing(P::name));
        System.out.println(ps.stream().map(P::name).toList());
    }
}`, ['[al, bo, cy]', '[bo, cy, al]', '[cy, bo, al]', '[al, cy, bo]'], 1, 'Age descending (30, 30, 25), then name ascending among equal ages.'],
  ['t', 'Describe the four kinds of method reference with an example of each.', 'A static method reference, Type::staticMethod, passes all arguments of the functional method to a static method: Integer::parseInt as a Function<String, Integer> means s -> Integer.parseInt(s). A bound instance reference, expr::method, calls the method on a particular object that is evaluated when the reference is created: System.out::println, list::add, this::validate.\nAn unbound instance reference, Type::instanceMethod, takes the receiver from the first argument: String::length means s -> s.length(), and String::compareTo as a Comparator means (a, b) -> a.compareTo(b). A constructor reference, Type::new, calls a constructor chosen by the target’s arity, such as ArrayList::new as a Supplier or Point::new as a BiFunction, and Type[]::new creates arrays from a length.'],
  ['t', 'Explain the difference between a bound and an unbound instance method reference.', 'In a bound reference such as str::concat or logger::info, the receiver is part of the reference: the expression before :: is evaluated once when the reference is created, and every call invokes the method on that same object. The functional method’s parameters map directly to the method’s parameters, so "a"::concat is a UnaryOperator<String> meaning s -> "a".concat(s).\nIn an unbound reference such as String::concat, no object is named; the receiver is supplied at call time as the first argument, so the functional method needs one extra parameter: String::concat is a BinaryOperator<String> meaning (a, b) -> a.concat(b). Unbound references suit streams and comparators that apply a method to each element; bound ones suit passing a particular object’s capability.'],
  ['t', 'How does the compiler choose a constructor for a constructor reference?', 'Type::new has no arguments of its own; the compiler looks at the target functional interface’s method and picks the constructor whose parameter types match its parameters, using the normal overload resolution rules. With a Supplier the no-argument constructor is used; with Function<Integer, ArrayList<T>> the int capacity constructor is chosen through unboxing; with Function<Collection<T>, ArrayList<T>> the copy constructor.\nFor records the canonical constructor is usually the match, as in BiFunction<Integer, Integer, Point> mk = Point::new. Generic type arguments are inferred from the target, or can be given explicitly as ArrayList<String>::new. Array constructor references, Type[]::new, always correspond to IntFunction<Type[]> taking the length.'],
  ['t', 'Why can a bound method reference behave differently from the equivalent lambda?', 'A bound reference expr::method evaluates expr when the reference is created and stores the resulting object. The lambda () -> expr.method() evaluates expr every time it is called. So if expr is null, the reference throws NullPointerException immediately, while the lambda is created successfully and only fails when invoked, possibly never.\nIt also differs for changing state: getConfig()::timeout calls getConfig() once, while () -> getConfig().timeout() asks for the current config on every call. And a bound reference may use a variable that is later reassigned, because it captured the object rather than the variable; the lambda would not compile unless the variable were effectively final. Choose the lambda when you want late evaluation.'],
  ['t', 'Why is Integer::toString ambiguous as a Function<Integer, String>, and how do you fix it?', 'For a method reference Type::name used with a one-argument target, the compiler considers two interpretations: a static method name(Integer) on Type with the argument passed through, and an instance method name() invoked on the argument (unbound). Integer has both a static toString(int i) and an instance toString(), so both interpretations are applicable, and the reference is rejected as ambiguous or invalid.\nThe fix is to express the intent: write a lambda, i -> Integer.toString(i) or i -> i.toString(), or use an unambiguous method such as String::valueOf or Object::toString. The same issue affects other wrapper methods like Integer::hashCode. Plain overloading, such as System.out::println, is not a problem because only one overload matches the target’s parameter type.'],
  ['t', 'When should you prefer a lambda over a method reference?', 'Prefer a method reference when the lambda simply forwards its parameters, unchanged and in order, to a single existing method: s -> s.trim() becomes String::trim and x -> handle(x) becomes this::handle. The method name documents the intent, there are no throwaway parameter names, and stack traces name the method.\nPrefer a lambda when there is any additional logic: constant arguments (s -> s.substring(1)), reordered arguments ((a, b) -> b.compareTo(a)), chained calls (p -> p.address().city()), conditionals, or when the reference would be ambiguous or would evaluate a receiver too early. Extracting a named helper method and referencing it is a good compromise for multi-line lambdas. Performance is essentially identical, so readability decides.'],
  ['t', 'How are method references and lambdas compiled, and are there performance differences?', 'Both compile to an invokedynamic instruction whose bootstrap method, LambdaMetafactory.metafactory, links the call site on first execution and returns a factory for objects implementing the functional interface. For a lambda, javac first generates a private synthetic method such as lambda$main$0 containing the body, and the call site targets that method. For a method reference, the call site can usually target the referenced method directly through a method handle, with no synthetic method.\nAt run time the difference is negligible: after linkage, non-capturing lambdas and references typically return a cached singleton, capturing ones allocate a small object per evaluation, and the JIT inlines the calls in hot code. Stack traces differ slightly, showing the real method name for references. Choose between them for readability, not speed.'],
  ['t', 'What are array constructor references and why are they useful?', 'Type[]::new is a reference to array creation: it implements IntFunction<Type[]>, so apply(n) returns new Type[n]. Primitive arrays work too: int[]::new is an IntFunction<int[]>. They exist because arrays have no constructors that a normal Type::new could name, and because generic code cannot create T[] itself due to erasure.\nTheir main use is producing correctly typed arrays from streams and collections: stream.toArray(String[]::new) returns a String[] instead of Object[], and since Java 11 Collection.toArray(IntFunction) offers the same, replacing list.toArray(new String[0]). Generic utility methods accept an IntFunction<T[]> generator from the caller for the same reason.'],
  ['t', 'How do method references help build comparators and collectors?', 'Comparator and Collectors factories take functions that extract keys, and unbound references to getters or record accessors are exactly that: Comparator.comparing(Person::lastName).thenComparing(Person::firstName), comparingInt(Person::age), Collectors.groupingBy(Order::status), toMap(User::id, Function.identity()), summingInt(Line::quantity). The code reads as a declaration of what to sort or group by.\nThe primitive variants comparingInt, mapToInt and summingLong accept ToIntFunction and ToLongFunction, and accessors returning primitives match them directly without boxing. Constructor references provide the containers: toCollection(TreeSet::new), toMap(k, v, merge, LinkedHashMap::new). Combined with reversed, nullsFirst and thenComparing, most sorting and grouping logic becomes one expression.'],
  ['t', 'Compare Java method references with bound and unbound methods in Python.', 'In Python, obj.method without a call is a bound method object that remembers its receiver, matching Java’s bound reference obj::method; Class.method is a plain function whose first parameter is self, matching Java’s unbound Type::method where the first argument becomes the receiver; and calling a class constructs an instance, matching Type::new.\nThe key difference is static typing. Python passes any callable anywhere and checks arguments at call time. Java converts each method reference into one specific functional interface chosen by the target type, checks arity and types at compile time, and may reject a reference as ambiguous. Partial application, functools.partial in Python, is done in Java with a lambda that captures some arguments.'],
  ['c', 'References only', 'Write `class Refs` with static methods that each return a method reference (no lambdas): `java.util.function.Function<String, Integer> parser()` (Integer::parseInt), `java.util.function.ToIntFunction<String> length()`, `java.util.Comparator<String> ignoreCase()`, `java.util.function.Supplier<java.util.TreeSet<String>> sortedSet()` and `java.util.function.IntFunction<String[]> arrays()`.', `class Refs {
    static java.util.function.Function<String, Integer> parser() { return s -> 0; }
    static java.util.function.ToIntFunction<String> length() { return s -> 0; }
    static java.util.Comparator<String> ignoreCase() { return (a, b) -> 0; }
    static java.util.function.Supplier<java.util.TreeSet<String>> sortedSet() { return () -> null; }
    static java.util.function.IntFunction<String[]> arrays() { return n -> new String[0]; }
}`, `checkEq(42, Refs.parser().apply("42"), "parser");
checkEq(5, Refs.length().applyAsInt("hello"), "length");
List<String> w = new ArrayList<>(List.of("b", "C", "a"));
w.sort(Refs.ignoreCase());
checkEq(List.of("a", "b", "C"), w, "ignore case");
TreeSet<String> t = Refs.sortedSet().get();
t.addAll(List.of("z", "y"));
checkEq("[y, z]", t.toString(), "sorted set");
check(Refs.sortedSet().get() != t, "new set each time");
checkEq(4, Refs.arrays().apply(4).length, "array of length 4");`, `class Refs {
    static java.util.function.Function<String, Integer> parser() { return Integer::parseInt; }
    static java.util.function.ToIntFunction<String> length() { return String::length; }
    static java.util.Comparator<String> ignoreCase() { return String::compareToIgnoreCase; }
    static java.util.function.Supplier<java.util.TreeSet<String>> sortedSet() { return java.util.TreeSet::new; }
    static java.util.function.IntFunction<String[]> arrays() { return String[]::new; }
}`],
  ['c', 'Build objects from text', 'Write `record User(String name)` and `class Users` with `static java.util.List<User> fromNames(java.util.List<String> names)` that trims each name, drops blank ones and creates a `User` for each, using method references (`String::trim`, `String::isBlank`, `User::new`).', `record User(String name) {}

class Users {
    static java.util.List<User> fromNames(java.util.List<String> names) {
        java.util.List<User> out = new java.util.ArrayList<>();
        for (String n : names) out.add(new User(n));
        return out;
    }
}`, `List<User> u = Users.fromNames(List.of("  ann ", "", "bob", "   "));
checkEq(2, u.size(), "blank names dropped");
checkEq("ann", u.get(0).name(), "trimmed");
checkEq(new User("bob"), u.get(1), "record equality");`, `import java.util.*;
import java.util.function.*;

record User(String name) {}

class Users {
    static List<User> fromNames(List<String> names) {
        return names.stream().map(String::trim).filter(Predicate.not(String::isBlank)).map(User::new).toList();
    }
}`],
  ['c', 'Sort with key extractors', 'Write `record Emp(String dept, String name, int salary)` and `class Payroll` with `static java.util.List<String> ranked(java.util.List<Emp> emps)` returning names sorted by dept ascending, then salary descending, then name ascending, using `Comparator.comparing` with method references.', `record Emp(String dept, String name, int salary) {}

class Payroll {
    static java.util.List<String> ranked(java.util.List<Emp> emps) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (Emp e : emps) out.add(e.name());
        return out;
    }
}`, `List<Emp> es = List.of(new Emp("ops", "zed", 50), new Emp("dev", "ann", 90), new Emp("dev", "bob", 90),
        new Emp("dev", "cat", 120), new Emp("ops", "amy", 70));
checkEq(List.of("cat", "ann", "bob", "amy", "zed"), Payroll.ranked(es), "dept, salary desc, name");
checkEq(List.of(), Payroll.ranked(List.of()), "empty");`, `import java.util.*;

record Emp(String dept, String name, int salary) {}

class Payroll {
    static List<String> ranked(List<Emp> emps) {
        return emps.stream()
                .sorted(Comparator.comparing(Emp::dept)
                        .thenComparing(Comparator.comparingInt(Emp::salary).reversed())
                        .thenComparing(Emp::name))
                .map(Emp::name)
                .toList();
    }
}`],
],
'function-composition': [
  ['m', 'What does `f.andThen(g)` compute?', ['f(g(x))', 'f(x) + g(x)', 'g(x) then discards f', 'g(f(x))'], 3, 'andThen applies f first, then g to its result.'],
  ['m', 'What does `f.compose(g)` compute?', ['g(f(x))', 'f(x) * g(x)', 'f(g(x))', 'Nothing; compose does not exist'], 2, 'compose applies g first, then f.'],
  ['m', 'Which is equivalent to `f.andThen(g)`?', ['f.compose(g)', 'g.andThen(f)', 'Function.identity()', 'g.compose(f)'], 3, 'Both apply f first and g second.'],
  ['m', 'What does `Function.identity()` return?', ['null', 'A function returning 0', 'A function returning its input unchanged', 'The hashCode'], 2, 'It is x -> x, the neutral element of composition.'],
  ['m', 'Why can mixing up `andThen` and `compose` go unnoticed by the compiler?', ['The compiler ignores generics', 'compose is deprecated', 'It is always noticed', 'When both functions have the same input and output type, both orders type-check'], 3, 'Only the result differs; test with values where the order matters.'],
  ['m', 'What does `steps.stream().reduce(Function.identity(), Function::andThen)` produce for an empty list?', ['null', 'An exception', 'The identity function', 'An empty Optional'], 2, 'The identity is returned when there is nothing to combine.'],
  ['m', 'Do `Predicate.and` and `Predicate.or` short-circuit?', ['No, both sides always run', 'Only and does', 'Yes, like && and ||', 'Only for primitives'], 2, 'The second predicate is skipped when the first already decides.'],
  ['m', 'What does `Predicate.not(String::isEmpty)` return?', ['A predicate true for non-empty strings', 'A predicate true for empty strings', 'A boolean', 'A compile error'], 0, 'Java 11 static helper that negates a predicate, convenient for method references.'],
  ['m', 'Before Java 11, how did you negate `String::isBlank` without a lambda?', ['!String::isBlank', 'String::isNotBlank', 'not(String::isBlank)', '((Predicate<String>) String::isBlank).negate()'], 3, 'negate() needs a Predicate object, hence the cast.'],
  ['m', 'What does `Predicate.isEqual(x)` use to compare?', ['==', 'compareTo', 'Objects.equals (null-safe)', 'hashCode'], 2, 'It returns t -> Objects.equals(x, t).'],
  ['m', 'What does `consumer1.andThen(consumer2)` do?', ['Runs consumer2 then consumer1', 'Passes consumer1’s result to consumer2', 'Runs them in parallel', 'Runs consumer1 then consumer2 on the same input'], 3, 'Consumers have no result; both receive the same argument in order.'],
  ['m', 'Why does `BiFunction` have `andThen` but no `compose`?', ['A preceding function would have to produce two arguments, which needs a tuple type', 'Oversight', 'compose is in BinaryOperator', 'It has compose since Java 21'], 0, 'Post-processing one result is easy; producing two inputs is not.'],
  ['m', 'What type does `UnaryOperator<String> u; u.andThen(v)` return?', ['UnaryOperator<String>', 'BinaryOperator<String>', 'Function<String, V>', 'Supplier<String>'], 2, 'andThen is inherited from Function, so the result is a Function.'],
  ['m', '`comparing(Emp::dept).thenComparingInt(Emp::salary).reversed()` sorts how?', ['dept ascending, salary descending', 'dept ascending, salary ascending', 'salary only', 'dept descending, salary descending'], 3, 'reversed() flips the entire comparator built so far.'],
  ['m', 'How do you sort by dept ascending, then salary descending?', ['comparing(dept).thenComparing(Emp::salary, Comparator.reverseOrder())', 'comparing(dept).thenComparing(salary).reversed()', 'comparing(dept).reversed().thenComparing(salary)', 'reverseOrder(comparing(dept))'], 0, 'Reverse only the salary key inside thenComparing.'],
  ['m', 'Why does `comparing(e -> e.dept()).thenComparing(e -> e.name())` fail to compile?', ['comparing needs two arguments', 'dept() is private', 'The first lambda’s parameter is inferred as Object because the chained call gives no target', 'Lambdas cannot be chained'], 2, 'Use Emp::dept or (Emp e) -> e.dept().'],
  ['m', 'What is a higher-order function?', ['A function with more than two parameters', 'A static method', 'A recursive function', 'A function that takes or returns other functions'], 3, 'Factories, decorators and composition are all higher-order.'],
  ['m', 'What is `a -> b -> a + b`?', ['A curried function: takes a and returns a function of b', 'A syntax error', 'A BiFunction', 'A Supplier'], 0, 'The arrow is right-associative: a -> (b -> a + b).'],
  ['m', 'What is partial application?', ['Applying a function to part of a list', 'Calling a function lazily', 'Fixing some arguments of a function to get a function of the remaining ones', 'Composing two functions'], 2, 'add.apply(10) partially applies a curried add.'],
  ['m', 'What is a decorator in functional terms?', ['An annotation', 'A subclass', 'A comparator', 'A function that takes a function and returns a same-typed function with extra behaviour'], 3, 'Logging, timing, caching and retry wrappers are decorators.'],
  ['o', `Function<Integer, Integer> f = x -> x + 1, g = x -> x * 2;
System.out.println(f.andThen(g).apply(3) + " " + f.compose(g).apply(3));`, ['7 8', '8 7', '8 8', '7 7'], 1, 'andThen: (3 + 1) * 2 = 8; compose: 3 * 2 + 1 = 7.'],
  ['o', `Function<String, String> trim = String::trim;
Function<String, Integer> len = String::length;
System.out.println(trim.andThen(len).apply("  ab  ") + " " + len.compose(trim).apply(" x "));`, ['6 3', '2 1', '2 3', '6 1'], 1, 'Both trim first, then measure: 2 and 1.'],
  ['o', `List<Function<Integer, Integer>> steps = List.of(x -> x + 2, x -> x * 10, x -> x - 1);
Function<Integer, Integer> all = steps.stream().reduce(Function.identity(), Function::andThen);
System.out.println(all.apply(1));`, ['29', '12', '30', '21'], 0, '(1 + 2) * 10 - 1 = 29, in list order.'],
  ['o', `Predicate<Integer> even = n -> n % 2 == 0, big = n -> n > 10;
System.out.println(even.and(big).test(12) + " " + even.or(big).test(7) + " " + even.negate().test(7));`, ['true false true', 'true true true', 'false false true', 'true false false'], 0, '12 is even and big; 7 is neither; 7 is not even.'],
  ['o', `List<String> w = List.of("a", "", " ", "b");
System.out.println(w.stream().filter(Predicate.not(String::isEmpty)).count() + " " + w.stream().filter(Predicate.not(String::isBlank)).count());`, ['3 2', '2 3', '4 2', '3 3'], 0, 'Only "" is empty; both "" and " " are blank.'],
  ['o', `int[] calls = {0};
Predicate<String> notNull = s -> { calls[0]++; return s != null; };
Predicate<String> nonEmpty = s -> { calls[0]++; return !s.isEmpty(); };
System.out.println(notNull.and(nonEmpty).test(null) + " " + calls[0]);`, ['false 2', 'false 1', 'NullPointerException', 'true 1'], 1, 'and short-circuits: nonEmpty never runs on null.'],
  ['o', `List<String> log = new ArrayList<>();
Consumer<String> a = s -> log.add("a:" + s);
Consumer<String> b = s -> log.add("b:" + s);
b.andThen(a).accept("x");
System.out.println(log);`, ['[a:x, b:x]', '[b:x, a:x]', '[b:x]', '[a:b:x]'], 1, 'b runs first, then a, both with "x".'],
  ['o', `import java.util.*;

record E(String dept, int pay) {}

public class Main {
    public static void main(String[] args) {
        List<E> es = new ArrayList<>(List.of(new E("b", 1), new E("a", 2), new E("a", 1)));
        es.sort(Comparator.comparing(E::dept).thenComparingInt(E::pay).reversed());
        System.out.println(es);
    }
}`, ['[E[dept=a, pay=2], E[dept=a, pay=1], E[dept=b, pay=1]]', '[E[dept=b, pay=1], E[dept=a, pay=2], E[dept=a, pay=1]]', '[E[dept=a, pay=1], E[dept=a, pay=2], E[dept=b, pay=1]]', '[E[dept=b, pay=1], E[dept=a, pay=1], E[dept=a, pay=2]]'], 1, 'reversed() flips the whole chain: dept descending, then pay descending.'],
  ['o', `Function<Integer, Function<Integer, Integer>> mul = a -> b -> a * b;
Function<Integer, Integer> triple = mul.apply(3);
System.out.println(triple.apply(4) + " " + mul.apply(2).apply(5));`, ['12 10', '7 7', '34 25', '12 7'], 0, 'mul.apply(3) fixes a = 3; the second call fixes a = 2.'],
  ['o', `BiFunction<Integer, Integer, Integer> pow = (b, e) -> (int) Math.pow(b, e);
Function<Integer, String> stars = n -> "*".repeat(n);
System.out.println(pow.andThen(stars).apply(2, 3));`, ['8', '********', '***', '*****'], 1, 'pow gives 2^3 = 8, then andThen turns it into 8 stars.'],
  ['o', `UnaryOperator<String> up = String::toUpperCase;
Function<String, String> chain = up.andThen(s -> s + "!");
List<String> w = new ArrayList<>(List.of("hi", "yo"));
w.replaceAll(chain::apply);
System.out.println(w);`, ['[hi!, yo!]', '[HI!, YO!]', '[HI, YO]', 'Compile error'], 1, 'chain is a Function, adapted back to UnaryOperator with ::apply.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    static Predicate<String> startsWith(String p) { return s -> s.startsWith(p); }
    static Predicate<String> longerThan(int n) { return s -> s.length() > n; }

    public static void main(String[] args) {
        List<String> w = List.of("ant", "apple", "bee", "avocado");
        System.out.println(w.stream().filter(startsWith("a").and(longerThan(3).negate())).toList());
    }
}`, ['[apple, avocado]', '[ant]', '[ant, bee]', '[]'], 1, 'Starts with a and is not longer than 3: only ant.'],
  ['t', 'Explain andThen and compose on Function and how to avoid order bugs.', 'f.andThen(g) returns a function that applies f and passes its result to g, so it computes g(f(x)) and requires g’s input type to match f’s output. f.compose(g) applies g first and then f, computing f(g(x)); it is equivalent to g.andThen(f). Function.identity() is the neutral element for both.\nWhen both functions share the same input and output type, both orders compile, so the compiler cannot catch a mix-up such as applying tax before a discount. Prefer andThen consistently so the code reads in execution order, give each function a descriptive name, and write a test with an input for which the two orders produce different results. Reserve compose for adapting the input of an existing function, such as parse.compose(String::trim).'],
  ['t', 'How would you build a configurable processing pipeline from a list of functions?', 'Represent each step as a Function<T, T> (or UnaryOperator<T>) and fold the list into one function: steps.stream().reduce(Function.identity(), Function::andThen). The identity function is the starting accumulator and the result for an empty list, and Function::andThen is an unbound method reference that appends each step in list order.\nThe steps can then come from configuration, a plugin registry or per-tenant settings; each one is small and unit-testable, and reordering or adding steps does not touch the others. Validation chains, text normalisation, price rules and middleware follow this pattern. For very long or dynamic lists, a simple loop that applies each function in turn avoids building a deeply nested chain and is easier to debug.'],
  ['t', 'How do you combine predicates in Java, and what is Predicate.not for?', 'Predicate has default methods and, or and negate. p.and(q) is true when both are true, p.or(q) when at least one is, and negate inverts. and and or short-circuit like && and ||, so put cheap tests and guards such as a null check first. Predicate.isEqual(target) builds a null-safe equality predicate using Objects.equals. BiPredicate and the primitive predicates have the same methods.\nnegate requires a Predicate instance, so negating a method reference used to need a cast or a lambda. Java 11 added the static Predicate.not(p), which supplies the target type and negates in one step: filter(Predicate.not(String::isBlank)), or filter(not(String::isBlank)) with a static import. Naming individual predicates after business rules keeps composed filters readable.'],
  ['t', 'Explain comparator composition and the reversed() pitfall.', 'Comparator.comparing(keyExtractor) builds a comparator from a key, with comparingInt, comparingLong and comparingDouble avoiding boxing. thenComparing adds a tie-breaker, taking another comparator, a key extractor, or a key extractor plus a comparator for that key. reversed() returns a comparator with the opposite order, nullsFirst and nullsLast handle null elements, and naturalOrder and reverseOrder cover Comparable types.\nThe pitfall is that reversed() applies to the entire comparator built so far: comparing(dept).thenComparing(salary).reversed() sorts departments descending as well. To reverse a single key, reverse it inside the chain: thenComparing(comparingInt(Emp::salary).reversed()) or thenComparing(Emp::salary, Comparator.reverseOrder()). Lambdas in chains can also lose type inference; method references or explicitly typed parameters fix it.'],
  ['t', 'What are higher-order functions and how are they used in Java?', 'A higher-order function takes functions as arguments, returns a function, or both. In Java that means methods whose parameters or return types are functional interfaces. Stream.map, Comparator.comparing, Optional.map and CompletableFuture.thenApply take functions; factories such as static Predicate<String> longerThan(int n) { return s -> s.length() > n; } return them, capturing their arguments.\nThey replace flags and switch statements with behaviour chosen or built at runtime: a Map<String, Function<Order, Money>> of pricing strategies, a comparator built from a sort parameter, or a predicate assembled from search filters. Decorators are a special case that take a function and return a wrapped one. Together with composition they let small, tested pieces combine into rich behaviour.'],
  ['t', 'What is currying, and is it practical in Java?', 'Currying transforms a function of several arguments into a chain of one-argument functions: (a, b) -> a + b becomes a -> b -> a + b, of type Function<Integer, Function<Integer, Integer>>. Calling add.apply(2) returns a function that adds 2, and add.apply(2).apply(3) returns 5. This enables partial application, fixing some arguments early and supplying the rest later.\nJava supports it syntactically, and a generic helper curry(BiFunction<A, B, R> f) returns a -> b -> f.apply(a, b). In practice the nested generic types become hard to read beyond two levels, and Java has no tuples or automatic currying, so most Java code prefers factory methods that take configuration and return a lambda, or a lambda that captures fixed arguments, rather than deeply curried chains.'],
  ['t', 'How do you write a decorator for a function in Java, and where do frameworks use the idea?', 'A decorator is a higher-order function with the shape Function<T, R> decorate(Function<T, R> f) that returns a new function of the same type, doing extra work around the call: x -> { long t0 = System.nanoTime(); R r = f.apply(x); record(System.nanoTime() - t0); return r; }. Logging, timing, caching (memoisation), retries, input validation and metrics all fit this shape, and because the type is unchanged decorators can be stacked.\nFrameworks apply the same idea to whole objects: Spring creates proxies that wrap your beans so that annotations such as @Transactional, @Cacheable, @Retryable and @Async add behaviour around method calls without changing the method. Java’s dynamic proxies and AOP (covered later) are the object-oriented version of function decorators, and Python’s @decorator syntax is the language-level version.'],
  ['t', 'What composition methods exist on Consumer, BiFunction, UnaryOperator and Supplier, and what are their limits?', 'Consumer.andThen(next) and BiConsumer.andThen(next) run two side effects in sequence on the same input, useful for log.andThen(save). BiFunction.andThen(Function) post-processes the single result of a two-argument function. BinaryOperator adds minBy and maxBy, and UnaryOperator adds identity.\nLimits: BiFunction has no compose, because no single function can feed it two arguments without a tuple type. UnaryOperator inherits andThen and compose from Function, so composing two UnaryOperators yields a Function, not a UnaryOperator, which then cannot be passed to methods like List.replaceAll without adapting via ::apply. Supplier and Runnable have no composition methods at all; you compose them by writing a new lambda.'],
  ['t', 'How would you implement a memoising decorator for Function<T, R>, and what are the caveats?', 'Wrap the function with a map cache: static <T, R> Function<T, R> memoize(Function<T, R> f) { Map<T, R> cache = new HashMap<>(); return x -> { R r = cache.get(x); if (r == null) { r = f.apply(x); cache.put(x, r); } return r; }; }. Repeated calls with an equal argument return the cached result without recomputing, which pays off for expensive pure functions.\nCaveats: the function must be pure, or cached results become stale; keys need proper equals and hashCode; the cache grows without bound unless you add eviction (a LinkedHashMap LRU or Caffeine); null results are recomputed in this version; a HashMap is not thread-safe, and using computeIfAbsent on the same map from a recursive function throws ConcurrentModificationException, so recursive memoisation needs the get-then-put form shown.'],
  ['t', 'When would you use a Map of functions instead of a switch statement?', 'A Map<String, Function<Order, Money>> (or an EnumMap keyed by an enum) maps a key to behaviour, so choosing a strategy becomes a lookup: rules.getOrDefault(type, defaultRule).apply(order). It suits cases where the set of options grows, comes from configuration or plugins, or must be changed at runtime, and each entry can be a small lambda or method reference that is unit-tested on its own.\nA switch (especially an exhaustive switch over a sealed type or enum) is better when the cases are fixed and the compiler should check that every one is handled. The map gives up that exhaustiveness check, so add a default and a startup test that every key is registered. Both can be combined with composition, for example wrapping every registered function in a logging decorator.'],
  ['c', 'Pipeline builder', 'Write `class Pipeline` with `static java.util.function.Function<String, String> of(java.util.List<java.util.function.Function<String, String>> steps)` that applies the steps in list order (identity for an empty list), and `static java.util.function.Function<String, String> normaliser()` that trims, lower-cases, and collapses runs of spaces into one, built with `of`.', `class Pipeline {
    static java.util.function.Function<String, String> of(java.util.List<java.util.function.Function<String, String>> steps) {
        return s -> s;
    }
    static java.util.function.Function<String, String> normaliser() { return of(java.util.List.of()); }
}`, `checkEq("x", Pipeline.of(List.of()).apply("x"), "empty pipeline is identity");
Function<String, String> p = Pipeline.of(List.of(s -> s + "1", s -> s + "2"));
checkEq("a12", p.apply("a"), "list order");
checkEq("hello big world", Pipeline.normaliser().apply("  Hello   BIG world "), "normaliser");`, `import java.util.*;
import java.util.function.*;

class Pipeline {
    static Function<String, String> of(List<Function<String, String>> steps) {
        return steps.stream().reduce(Function.identity(), Function::andThen);
    }
    static Function<String, String> normaliser() {
        return of(List.of(String::trim, String::toLowerCase, s -> s.replaceAll(" +", " ")));
    }
}`],
  ['c', 'Search filters', 'Write `record Product(String name, int price, boolean inStock)` and `class Filters` with `static java.util.function.Predicate<Product> build(Integer maxPrice, boolean onlyInStock, String nameContains)` combining only the criteria that are set (null maxPrice or null/blank nameContains means “no filter”). With no criteria the predicate accepts everything.', `record Product(String name, int price, boolean inStock) {}

class Filters {
    static java.util.function.Predicate<Product> build(Integer maxPrice, boolean onlyInStock, String nameContains) {
        return p -> true;
    }
}`, `List<Product> ps = List.of(new Product("red pen", 5, true), new Product("blue pen", 15, false), new Product("red mug", 12, true));
checkEq(3L, ps.stream().filter(Filters.build(null, false, null)).count(), "no criteria");
checkEq(List.of("red pen"), ps.stream().filter(Filters.build(10, false, null)).map(Product::name).toList(), "max price");
checkEq(List.of("red pen", "red mug"), ps.stream().filter(Filters.build(null, true, " ")).map(Product::name).toList(), "in stock, blank name ignored");
checkEq(List.of("red mug"), ps.stream().filter(Filters.build(20, true, "mug")).map(Product::name).toList(), "all criteria");`, `import java.util.function.*;

record Product(String name, int price, boolean inStock) {}

class Filters {
    static Predicate<Product> build(Integer maxPrice, boolean onlyInStock, String nameContains) {
        Predicate<Product> p = x -> true;
        if (maxPrice != null) p = p.and(x -> x.price() <= maxPrice);
        if (onlyInStock) p = p.and(Product::inStock);
        if (nameContains != null && !nameContains.isBlank()) p = p.and(x -> x.name().contains(nameContains));
        return p;
    }
}`],
  ['c', 'Curry and decorate', 'Write `class Fn` with `static <A, B, R> java.util.function.Function<A, java.util.function.Function<B, R>> curry(java.util.function.BiFunction<A, B, R> f)` and `static <T, R> java.util.function.Function<T, R> counting(java.util.function.Function<T, R> f, int[] counter)` that increments `counter[0]` on every call and returns f’s result.', `class Fn {
    static <A, B, R> java.util.function.Function<A, java.util.function.Function<B, R>> curry(java.util.function.BiFunction<A, B, R> f) {
        return a -> b -> null;
    }
    static <T, R> java.util.function.Function<T, R> counting(java.util.function.Function<T, R> f, int[] counter) { return f; }
}`, `Function<Integer, Function<Integer, Integer>> add = Fn.curry(Integer::sum);
checkEq(5, add.apply(2).apply(3), "curried sum");
Function<Integer, Integer> addTen = add.apply(10);
checkEq(15, addTen.apply(5), "partial application");
int[] n = {0};
Function<String, Integer> len = Fn.counting(String::length, n);
checkEq(3, len.apply("abc"), "result passes through");
len.apply("x");
checkEq(2, n[0], "two calls counted");`, `import java.util.function.*;

class Fn {
    static <A, B, R> Function<A, Function<B, R>> curry(BiFunction<A, B, R> f) {
        return a -> b -> f.apply(a, b);
    }
    static <T, R> Function<T, R> counting(Function<T, R> f, int[] counter) {
        return x -> {
            counter[0]++;
            return f.apply(x);
        };
    }
}`],
],
'lambdas-under-the-hood': [
  ['m', 'What does javac produce for an anonymous inner class in `Main`?', ['Nothing extra', 'A private method lambda$main$0', 'An invokedynamic call site only', 'A separate class file such as Main$1.class'], 3, 'Each anonymous class is a real class with its own class file.'],
  ['m', 'What does javac produce for a lambda body?', ['A Main$1.class file', 'A public static nested class', 'A JNI stub', 'A private synthetic method in the enclosing class'], 3, 'The body is desugared into a method such as lambda$main$0.'],
  ['m', 'When is the synthetic lambda method static?', ['Always', 'Never', 'Only in interfaces', 'When the body does not use this, fields or instance methods'], 3, 'It becomes an instance method only if it needs this.'],
  ['m', 'How do captured local variables reach the synthetic method?', ['As extra leading parameters, stored in fields of the generated object', 'Through static fields', 'Through ThreadLocal', 'By reference to the stack frame'], 0, 'Captured values are copied into the lambda object and passed as arguments.'],
  ['m', 'Which instruction appears where a lambda expression is evaluated?', ['invokevirtual', 'invokespecial', 'invokedynamic', 'new'], 2, 'javac emits invokedynamic instead of new SomeClass.'],
  ['m', 'Which bootstrap method links ordinary lambda call sites?', ['StringConcatFactory.makeConcatWithConstants', 'ObjectMethods.bootstrap', 'LambdaMetafactory.metafactory', 'MethodHandles.lookup'], 2, 'Serializable lambdas use altMetafactory instead.'],
  ['m', 'When does the bootstrap method run?', ['At compile time', 'When the class is loaded', 'The first time that call site executes', 'Every time the lambda is called'], 2, 'Linking is lazy and happens once per call site.'],
  ['m', 'Since Java 15, how is the generated lambda class defined?', ['As a normal class written to disk', 'As an anonymous inner class', 'With Unsafe.allocateInstance', 'As a hidden class via Lookup.defineHiddenClass'], 3, 'Hidden classes are not discoverable by name and can be unloaded.'],
  ['m', 'What does `lambda.getClass().getName()` typically look like on JDK 25?', ['Main$$Lambda/0x...', 'Main$1', 'java.lang.Lambda', 'Runnable'], 0, 'Hidden class names include a suffix after a slash.'],
  ['m', 'What does HotSpot do for a non-capturing lambda evaluated repeatedly at one call site?', ['Allocates a new object each time', 'Throws after the first call', 'Returns the same cached instance', 'Creates a new class each time'], 2, 'The linked call site returns one instance; this is an implementation detail.'],
  ['m', 'What does the JLS guarantee about the identity of lambda instances?', ['Always new', 'Always the same per call site', 'Nothing: an evaluation may or may not produce a new object', 'Same per text'], 2, 'Never rely on == or identity-based collections for lambdas.'],
  ['m', 'Why does `bus.unsubscribe(this::onEvent)` often fail to remove the earlier `subscribe(this::onEvent)`?', ['Method references cannot be stored', 'unsubscribe needs a Runnable', 'this is null in a method reference', 'Each evaluation creates a new object, and equals is identity'], 3, 'Store the reference or return a subscription handle.'],
  ['m', 'Inside a lambda, what does `this` refer to?', ['The enclosing instance', 'The lambda object', 'null', 'The functional interface'], 0, 'Lambdas do not introduce a new this.'],
  ['m', 'Which leak do lambdas avoid compared with anonymous classes in instance methods?', ['Thread leaks', 'Metaspace leaks from enums', 'An outer this reference held even when unused', 'File handle leaks'], 2, 'Anonymous classes always keep this$0; lambdas capture this only when used.'],
  ['m', 'What does `lambda$main$0` in a stack trace mean?', ['A JVM bug', 'A method reference', 'A native frame', 'The synthetic method holding a lambda body defined in main'], 3, 'The line number points into the lambda body.'],
  ['m', 'Which tool shows synthetic lambda methods and invokedynamic instructions in a class file?', ['javap -c -p', 'jstack', 'jar tf', 'jconsole'], 0, 'javap -v also shows the BootstrapMethods attribute.'],
  ['m', 'How do you make a lambda serializable?', ['Annotate it with @Serializable', 'It always is', 'Use an intersection cast such as (Runnable & Serializable)', 'Call writeObject on it'], 2, 'The target type must be serializable.'],
  ['m', 'Why are serialized lambdas fragile?', ['They are compressed', 'They require Java 8 exactly', 'They cannot capture values', 'They refer to synthetic method names that change when lambdas are added or reordered'], 3, 'Prefer named classes or records for serialized functions.'],
  ['m', 'Since Java 9, what else does javac compile to invokedynamic?', ['String concatenation via StringConcatFactory', 'for loops', 'Array access', 'try-with-resources'], 0, 'JEP 280 made concatenation strategy a runtime decision.'],
  ['m', 'What is the main runtime cost unique to lambdas versus anonymous classes?', ['Every call is reflective', 'They cannot be JIT compiled', 'One-time linkage (bootstrap and class spinning) at each call site on first use', 'They always box arguments'], 2, 'After linkage, calls are as fast as ordinary virtual calls.'],
  ['o', `Runnable a = new Runnable() { public void run() {} };
Runnable b = new Runnable() { public void run() {} };
System.out.println(a.getClass() == b.getClass());`, ['true', 'false', 'Compile error', 'Depends on the JIT'], 1, 'Two anonymous class expressions are two different classes (Main$1, Main$2).'],
  ['o', `Runnable r = () -> {};
System.out.println(r.getClass().isHidden() + " " + r.getClass().getName().contains("$$Lambda"));`, ['false false', 'true true', 'true false', 'false true'], 1, 'Lambda classes are hidden classes named Main$$Lambda/0x....'],
  ['o', `import java.util.function.*;

public class Main {
    static Supplier<String> make() { return () -> "x"; }

    public static void main(String[] args) {
        System.out.println(make() == make());
    }
}`, ['true', 'false', 'Compile error', 'NullPointerException'], 0, 'On HotSpot a non-capturing lambda call site returns a cached instance.'],
  ['o', `import java.util.function.*;

public class Main {
    static Supplier<String> make(String s) { return () -> s; }

    public static void main(String[] args) {
        System.out.println(make("a") == make("a"));
    }
}`, ['true', 'false', 'Compile error', 'Depends on the string pool'], 1, 'A capturing lambda allocates a new object per evaluation.'],
  ['o', `List<Runnable> rs = new ArrayList<>();
Runnable r = () -> {};
rs.add(r);
rs.remove((Runnable) () -> {});
System.out.print(rs.size() + " ");
rs.remove(r);
System.out.println(rs.size());`, ['0 0', '1 0', '1 1', '0 1'], 1, 'A different lambda expression is a different object; only the stored reference removes it.'],
  ['o', `public class Main {
    String name = "outer";

    void test() {
        Runnable lam = () -> System.out.print(this.name + " ");
        Runnable anon = new Runnable() {
            String name = "inner";
            public void run() { System.out.println(this.name); }
        };
        lam.run();
        anon.run();
    }

    public static void main(String[] args) { new Main().test(); }
}`, ['outer outer', 'outer inner', 'inner inner', 'Compile error'], 1, 'Lambda this is the Main instance; anonymous this is the anonymous object.'],
  ['o', `public class Main {
    @Override public String toString() { return "M"; }

    Runnable lam() { return () -> System.out.print(toString() + " "); }
    Runnable anon() { return new Runnable() { public void run() { System.out.println(toString().startsWith("Main$")); } }; }

    public static void main(String[] args) {
        Main m = new Main();
        m.lam().run();
        m.anon().run();
    }
}`, ['M true', 'M false', 'Main$1 true', 'M M'], 0, 'Unqualified toString() in a lambda is Main’s; in the anonymous class it is Object’s on the anonymous object.'],
  ['o', `import java.lang.reflect.*;
import java.util.function.*;

public class Main {
    public static void main(String[] args) {
        Function<String, Integer> a = s -> s.length();
        Function<String, Integer> b = String::length;
        int n = 0;
        for (Method m : Main.class.getDeclaredMethods())
            if (m.getName().startsWith("lambda$")) n++;
        System.out.println(n);
    }
}`, ['0', '1', '2', '3'], 1, 'Only the lambda gets a synthetic method; the method reference points straight at String.length.'],
  ['o', `Function<String, Integer> f = s -> s.length() / 0;
try {
    f.apply("x");
} catch (ArithmeticException e) {
    System.out.println(e.getStackTrace()[0].getMethodName().startsWith("lambda$"));
}`, ['true', 'false', 'Compile error', 'Prints nothing'], 0, 'The top frame is the synthetic method lambda$main$N.'],
  ['o', `Runnable plain = () -> {};
Runnable ser = (Runnable & java.io.Serializable) () -> {};
System.out.println((plain instanceof java.io.Serializable) + " " + (ser instanceof java.io.Serializable));`, ['true true', 'false true', 'false false', 'Compile error'], 1, 'Only the intersection cast makes the generated class implement Serializable.'],
  ['o', `List<Supplier<Integer>> sups = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    int k = i;
    sups.add(() -> k * 10);
}
System.out.println(sups.get(0) == sups.get(1) ? "same" : sups.get(2).get());`, ['same', '20', '30', '0'], 1, 'Capturing lambdas are distinct objects, each with its own copied k.'],
  ['o', `Set<Runnable> set = new HashSet<>();
for (int i = 0; i < 3; i++) set.add(() -> {});
Runnable x = () -> {};
set.add(x);
System.out.println(set.size());`, ['1', '2', '4', '3'], 1, 'The loop call site returns one cached instance (HotSpot), and x comes from a different call site.'],
  ['t', 'How are lambdas implemented in the JVM?', 'javac desugars each lambda body into a private synthetic method of the enclosing class, named like lambda$main$0. It is static unless the body uses this; captured local variables become leading parameters. Method references usually need no synthetic method and point directly at the target.\nAt the place the lambda is evaluated, javac emits an invokedynamic instruction whose bootstrap method is LambdaMetafactory.metafactory. The first time it runs, the metafactory generates a hidden class (Main$$Lambda/0x...) that implements the functional interface, stores captured values in final fields and forwards the call to the synthetic method; the call site is then permanently linked. Non-capturing lambdas get a cached instance; capturing ones allocate per evaluation.'],
  ['t', 'Why did the Java designers not compile lambdas to anonymous inner classes?', 'Anonymous classes produce one class file per expression, each loaded and verified at startup and occupying metaspace; they always allocate a new object per evaluation; and in instance contexts they always hold a reference to the outer object, which causes leaks. Compiling lambdas the same way would have multiplied these costs across the many small lambdas that streams encourage.\nMore importantly it would have frozen the translation strategy in every compiled class file forever. With invokedynamic, the class file only records intent (this interface, this implementation method, these captures), and the JDK decides at run time how to build the object. That let later JDKs switch to hidden classes, optimise caching and support AOT pregeneration without recompiling existing code.'],
  ['t', 'What is invokedynamic and how does linking work?', 'invokedynamic, added in Java 7, is a call instruction that does not name its target. It names a bootstrap method plus static arguments and a call-site type descriptor. The first time a particular invokedynamic instruction executes, the JVM calls the bootstrap method, which returns a CallSite containing a MethodHandle; the instruction is then linked to that call site.\nLater executions invoke the linked method handle directly, and the JIT can inline through it like a normal call. Linking happens per instruction, lazily, so unused code costs nothing. A ConstantCallSite never changes; MutableCallSite and VolatileCallSite can be retargeted, which dynamic language runtimes use. The JDK uses invokedynamic for lambdas, string concatenation, record methods and pattern-matching switches.'],
  ['t', 'Is the identity of a lambda instance guaranteed? What practical bugs follow?', 'No. The JLS says that evaluating a lambda expression produces an instance that may or may not be new and may or may not equal other instances. HotSpot happens to return one cached instance for a non-capturing lambda at a given call site and a new object for capturing lambdas and bound method references, but this can differ between JVMs and versions.\nBugs follow when code relies on identity or equals: unsubscribing a listener with a re-created this::onEvent, removing from a List or Set using a new lambda, using lambdas as cache keys or in IdentityHashMap, or synchronising on them. The fix is to keep the original reference in a field, or design APIs that return a handle (AutoCloseable, Subscription, Disposable) whose close removes exactly that registration.'],
  ['t', 'Compare this and variable capture in lambdas and anonymous classes.', 'In a lambda, this and super mean the same as in the enclosing method: the enclosing instance. The body cannot declare a variable that shadows an enclosing local, and unqualified method calls such as toString() resolve against the enclosing class. this is captured only if the body uses it, so a static-like lambda holds no outer reference.\nIn an anonymous class, this is the anonymous object, inherited members (including Object’s toString) shadow outer ones, fields and locals can shadow enclosing names, and the outer instance is always captured in instance contexts. Both copy captured locals by value, which is why those locals must be effectively final. For long-lived callbacks prefer lambdas, and copy only the needed field into a local to avoid capturing a large this.'],
  ['t', 'How do you read lambda frames in stack traces and inspect lambdas in bytecode?', 'An exception inside a lambda shows a frame like at Main.lambda$main$0(Main.java:12): the synthetic method for a lambda declared in main, with the exact line of the body. Frames of the generated hidden class are omitted by default, and the next frames are usually the library that invoked it, such as stream pipeline internals, then your calling method. Extracting non-trivial lambdas into named methods and using method references gives readable names in traces and profilers.\nFor bytecode, javap -c -p Main.class lists the private lambda$ methods and the invokedynamic instructions; javap -v shows the BootstrapMethods table with LambdaMetafactory.metafactory and its arguments. The system property jdk.invoke.LambdaMetafactory.dumpProxyClassFiles dumps the generated classes for inspection.'],
  ['t', 'What are the performance characteristics of lambdas?', 'Each lambda call site pays a one-time linkage cost on first execution: running the bootstrap method and spinning a hidden class, typically microseconds, plus initialising the java.lang.invoke infrastructure the first time any lambda is used, which shows up in startup time. After linkage, invoking the lambda is an ordinary interface call that the JIT can inline when the call site is monomorphic.\nNon-capturing lambdas do not allocate; capturing ones allocate one small object per evaluation, which escape analysis often eliminates. Bigger real-world costs are boxing in generic interfaces (use IntFunction, ToIntFunction and friends), megamorphic call sites inside shared library methods that see many lambdas and cannot inline, and deep stream pipelines in hot loops. CDS, AOT caches and native image reduce the startup part.'],
  ['t', 'How does lambda serialisation work, and why is it discouraged?', 'A lambda is serialisable only when its target type is, typically via an intersection cast such as (Runnable & Serializable) () -> work(). javac then uses LambdaMetafactory.altMetafactory and generates a $deserializeLambda$ method in the capturing class. When written, the lambda is replaced by a SerializedLambda recording the functional interface, the implementing class, the synthetic method name and signature, and the captured arguments, which must themselves be serialisable.\nIt is fragile because the synthetic name such as lambda$main$2 depends on the order of lambdas in the source and on the compiler; adding or reordering lambdas or recompiling can make old data fail to deserialise or bind to a different body. It also exposes implementation details as a format. When a function must be persisted or sent over the wire, use a named class, enum or record implementing the interface instead.'],
  ['t', 'What are hidden classes and how do they relate to lambdas?', 'Hidden classes (JEP 371, Java 15) are classes defined at run time with MethodHandles.Lookup.defineHiddenClass. They cannot be found by name through a class loader, cannot be referenced directly by other classes’ bytecode, and can be unloaded independently when no longer reachable. Their names contain a slash and a suffix, such as Main$$Lambda/0x000001f0010a3c48, and Class.isHidden() returns true.\nLambdaMetafactory uses them for the classes it spins to implement functional interfaces, replacing the internal Unsafe.defineAnonymousClass used before Java 15. Frameworks that generate proxies and accessors at run time can use the same supported API. Practically, you see hidden lambda classes in getClass() output, heap dumps and profilers, and their frames are hidden from stack traces by default.'],
  ['t', 'Where else does the JDK use invokedynamic besides lambdas?', 'Java 9 (JEP 280) compiles string concatenation to invokedynamic bootstrapped by StringConcatFactory.makeConcatWithConstants, so the concatenation strategy can be improved in each JDK without recompiling. Java 16 records implement toString, equals and hashCode through ObjectMethods.bootstrap. Java 21 pattern-matching switch on types and enums uses SwitchBootstraps.typeSwitch and enumSwitch.\nJava 11 added ConstantDynamic (condy), the constant-pool counterpart, for lazily computed constants. Outside the JDK, dynamic languages on the JVM such as JRuby, Groovy and Nashorn originally motivated invokedynamic. The common pattern is that the compiler records what it wants and the runtime chooses how to implement it, which keeps class files small and lets the JVM evolve.'],
  ['c', 'Subscription handles', 'Write `class EventBus` with `AutoCloseable subscribe(java.util.function.Consumer<String> h)` that registers the handler and returns a handle whose `close()` removes exactly that registration (subscribing the same handler twice creates two registrations), `void publish(String e)` that calls every current handler in registration order, and `int size()`.', `class EventBus {
    AutoCloseable subscribe(java.util.function.Consumer<String> h) {
        return () -> {};
    }
    void publish(String e) {}
    int size() { return 0; }
}`, `EventBus bus = new EventBus();
List<String> got = new ArrayList<>();
AutoCloseable a = bus.subscribe(e -> got.add("a:" + e));
AutoCloseable b = bus.subscribe(e -> got.add("b:" + e));
bus.publish("x");
checkEq(List.of("a:x", "b:x"), got, "both handlers in order");
try { a.close(); } catch (Exception ex) { throw new RuntimeException(ex); }
got.clear();
bus.publish("y");
checkEq(List.of("b:y"), got, "closed handler removed");
Consumer<String> same = e -> got.add("s:" + e);
AutoCloseable s1 = bus.subscribe(same);
bus.subscribe(same);
checkEq(3, bus.size(), "same handler registered twice");
try { s1.close(); } catch (Exception ex) { throw new RuntimeException(ex); }
checkEq(2, bus.size(), "close removes one registration");`, `import java.util.*;
import java.util.function.*;

class EventBus {
    private final List<Object[]> subs = new ArrayList<>();

    AutoCloseable subscribe(Consumer<String> h) {
        Object[] reg = { h };
        subs.add(reg);
        return () -> subs.remove(reg);
    }

    @SuppressWarnings("unchecked")
    void publish(String e) {
        for (Object[] reg : List.copyOf(subs)) ((Consumer<String>) reg[0]).accept(e);
    }

    int size() { return subs.size(); }
}`],
  ['c', 'Count lambda bodies', 'Write `class Synth` with `static int lambdaMethods(Class<?> c)` returning how many declared methods of `c` have names starting with `lambda$`, and `static boolean isLambda(Object o)` returning true when `o`’s class is hidden and its name contains `$$Lambda`.', `class Synth {
    static int lambdaMethods(Class<?> c) { return -1; }
    static boolean isLambda(Object o) { return false; }
}`, `Runnable r = () -> {};
Runnable anon = new Runnable() { public void run() {} };
checkEq(true, Synth.isLambda(r), "lambda detected");
checkEq(false, Synth.isLambda(anon), "anonymous class is not a lambda");
checkEq(false, Synth.isLambda("text"), "plain object");
checkEq(0, Synth.lambdaMethods(String.class) >= 0 ? 0 : 1, "non-negative count");
checkEq(true, Synth.lambdaMethods(Synth.class) == 0, "Synth itself declares no lambdas");`, `class Synth {
    static int lambdaMethods(Class<?> c) {
        int n = 0;
        for (java.lang.reflect.Method m : c.getDeclaredMethods())
            if (m.getName().startsWith("lambda$")) n++;
        return n;
    }

    static boolean isLambda(Object o) {
        Class<?> k = o.getClass();
        return k.isHidden() && k.getName().contains("$$Lambda");
    }
}`],
  ['c', 'Leak-free scheduler callback', 'Write `class Report` with a field `String id` (set by the constructor) and a large `int[] data = new int[1000]`, and a method `java.util.function.Supplier<String> label()` that returns a supplier producing `"report:" + id` without capturing `this` (copy `id` to a local). Also write `static boolean capturesThis(java.util.function.Supplier<String> s)` that returns true if any declared field of `s`’s class has type `Report`.', `class Report {
    final String id;
    final int[] data = new int[1000];
    Report(String id) { this.id = id; }

    java.util.function.Supplier<String> label() { return () -> "report:" + id; }

    static boolean capturesThis(java.util.function.Supplier<String> s) { return true; }
}`, `Report r = new Report("q3");
Supplier<String> s = r.label();
checkEq("report:q3", s.get(), "label text");
checkEq(false, Report.capturesThis(s), "label must not capture the Report");
Report r2 = new Report("x");
Supplier<String> leaky = () -> r2.id;
checkEq(true, Report.capturesThis(leaky), "a lambda holding the Report is detected");`, `class Report {
    final String id;
    final int[] data = new int[1000];
    Report(String id) { this.id = id; }

    java.util.function.Supplier<String> label() {
        String local = id;
        return () -> "report:" + local;
    }

    static boolean capturesThis(java.util.function.Supplier<String> s) {
        for (java.lang.reflect.Field f : s.getClass().getDeclaredFields())
            if (f.getType() == Report.class) return true;
        return false;
    }
}`],
],
};
