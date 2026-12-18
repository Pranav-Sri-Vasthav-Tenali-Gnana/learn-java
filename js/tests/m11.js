export default {
'generics-basics': [
  ['m', 'What is the main benefit of generics?', ['Faster execution', 'Less memory per object', 'Multiple inheritance', 'Type errors are caught at compile time instead of as ClassCastException at run time'], 3, 'The compiler checks every use and inserts casts it can prove safe.'],
  ['m', 'In which Java version were generics introduced?', ['Java 1.2', 'Java 7', 'Java 8', 'Java 5'], 3, 'Java 5 (2004) added generics, along with enums, annotations and autoboxing.'],
  ['m', 'In `class Cache<K, V>`, what are `K` and `V`?', ['Type arguments', 'Raw types', 'Type parameters', 'Wildcards'], 2, 'They are declared by the class; arguments are supplied at each use site.'],
  ['m', 'Where does a generic method declare its type parameter?', ['After the method name', 'In the throws clause', 'In the class header only', 'Before the return type: `static <T> T first(List<T> l)`'], 3, 'The <T> list sits between the modifiers and the return type.'],
  ['m', 'What does the diamond in `Map<String, Integer> m = new HashMap<>();` do?', ['Creates a raw HashMap', 'Creates a HashMap<Object, Object>', 'Nothing; it is decoration', 'Infers String and Integer from the target type'], 3, 'Java 7 diamond inference uses the declared type of the target.'],
  ['m', 'Since which version can the diamond be used with anonymous classes?', ['Java 7', 'Java 8', 'Java 9', 'Java 11'], 2, 'Java 9 allowed it when the inferred type is denotable.'],
  ['m', 'What type does `var list = new ArrayList<>();` have?', ['ArrayList<Object>', 'ArrayList<String>', 'A raw ArrayList', 'It does not compile'], 0, 'There is no target to infer from, so the diamond picks Object.'],
  ['m', 'Which is a raw type?', ['List<String>', 'List<?>', 'List', 'List<Object>'], 2, 'A generic type used without any type arguments.'],
  ['m', 'Why do raw types still compile?', ['They are faster', 'They are required by reflection', 'For backward compatibility with pre-Java-5 code', 'They are needed for arrays'], 2, 'Raw types let old code keep compiling, with unchecked warnings.'],
  ['m', 'What is heap pollution?', ['Too many objects on the heap', 'A memory leak in a generic class', 'Garbage in the young generation', 'A variable of a parameterised type refers to an object that is not of that type'], 3, 'Example: a List<String> variable referring to a list that contains an Integer.'],
  ['m', 'Which statement compiles?', ['List<Number> n = new ArrayList<Integer>();', 'List<Object> o = new ArrayList<String>();', 'List<? extends Number> n = new ArrayList<Integer>();', 'List<Integer> i = new ArrayList<Number>();'], 2, 'Generics are invariant; a wildcard is needed for subtype flexibility.'],
  ['m', 'What happens on `Object[] a = new String[1]; a[0] = 1;`?', ['ArrayStoreException at run time', 'Compile error', 'It stores 1', 'ClassCastException'], 0, 'Arrays are covariant and check each store at run time.'],
  ['m', 'Why is `List<int>` illegal?', ['int is final', 'Lists cannot hold numbers', 'Type arguments must be reference types', 'It needs a diamond'], 2, 'Use List<Integer> (boxing) or primitive specialisations like IntStream.'],
  ['m', 'What is `new Box<String>("a").getClass() == new Box<Integer>(1).getClass()`?', ['false', 'Compile error', 'Depends on the JVM', 'true'], 3, 'There is a single Box class for every parameterisation.'],
  ['m', 'Why does `class Box<T> { static T dflt; }` fail to compile?', ['A static member belongs to the one shared class, which has no single T', 'Static fields must be final', 'T must be bounded', 'Fields cannot be generic'], 0, 'Non-static type variable T cannot be referenced from a static context.'],
  ['m', 'Which methods can generic code call on an unbounded `T`?', ['None', 'Any method', 'Only Object’s methods (equals, hashCode, toString, getClass…)', 'Only compareTo'], 2, 'Without a bound the compiler knows nothing beyond Object.'],
  ['m', 'What is `Collections.<String>emptyList()` an example of?', ['A raw type', 'A cast', 'A wildcard', 'An explicit type witness for a generic method'], 3, 'Useful when inference cannot determine the type argument.'],
  ['m', 'Which conventional name usually means “element”?', ['E', 'T', 'K', 'R'], 0, 'E for collection elements, K/V for maps, R for results.'],
  ['m', 'Which Java version allowed generic records?', ['Java 14 preview only', 'Java 21', 'Java 16 (records final)', 'Records cannot be generic'], 2, 'record Pair<A, B>(A first, B second) {} is legal since records became final.'],
  ['m', 'Which is the best replacement for `<T> void printAll(List<T> list)` when T is used nowhere else?', ['void printAll(List list)', 'void printAll(List<Object> list)', '<T extends Object> void printAll(List<T> list)', 'void printAll(List<?> list)'], 3, 'A type parameter used once can become an unbounded wildcard.'],
  ['o', `List<String> names = new ArrayList<>();
names.add("ann");
String s = names.get(0);
System.out.println(s.toUpperCase() + " " + names.size());`, ['ann 1', 'ANN 1', 'ANN 0', 'Compile error'], 1, 'No cast is needed; get returns String.'],
  ['o', `static <T> T last(List<T> list) { return list.get(list.size() - 1); }
Integer i = last(List.of(1, 2, 3));
String s = last(List.of("a", "b"));
System.out.println(i + s);`, ['3b', '6b', 'Compile error', '3 b'], 0, 'T is inferred separately per call: Integer, then String. 3 + "b" is "3b".'],
  ['o', `List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
System.out.println(a.getClass() == b.getClass());
System.out.println(a.getClass().getSimpleName());`, ['false\nArrayList<String>', 'true\nArrayList', 'true\nArrayList<String>', 'false\nArrayList'], 1, 'One class at run time; type arguments are not part of the class.'],
  ['o', `var list = new ArrayList<>();
list.add("x");
list.add(2);
list.add(3.0);
System.out.println(list);`, ['Compile error', '[x, 2, 3.0]', '[x]', 'ClassCastException'], 1, 'var with a diamond infers ArrayList<Object>, which accepts anything.'],
  ['o', `@SuppressWarnings({"rawtypes", "unchecked"})
static List<String> make() { List raw = new ArrayList(); raw.add(5); return raw; }
List<String> l = make();
System.out.println(l.size());
Object o = l.get(0);
System.out.println(o);`, ['1\n5', 'ClassCastException', '1\nClassCastException', '0\nnull'], 0, 'Assigning to Object needs no cast, so the polluted element is read without failure.'],
  ['o', `@SuppressWarnings({"rawtypes", "unchecked"})
static List<String> make() { List raw = new ArrayList(); raw.add(5); return raw; }
List<String> l = make();
try {
    String s = l.get(0);
    System.out.println(s);
} catch (ClassCastException e) {
    System.out.println("CCE");
}`, ['5', 'CCE', 'null', 'Compile error'], 1, 'The compiler-inserted cast to String fails at the read.'],
  ['o', `Object[] arr = new String[2];
arr[0] = "a";
try {
    arr[1] = 10;
    System.out.println("stored");
} catch (ArrayStoreException e) {
    System.out.println("ASE");
}`, ['stored', 'ASE', 'Compile error', 'ClassCastException'], 1, 'The array remembers it is a String[] and rejects an Integer.'],
  ['o', `record Pair<A, B>(A first, B second) {}
public class Main {
    public static void main(String[] args) {
        Pair<String, Integer> p = new Pair<>("x", 1);
        Pair<String, Integer> q = new Pair<>("x", 1);
        System.out.println(p.equals(q) + " " + p.second() * 10);
    }
}`, ['false 10', 'true 10', 'true 1', 'Compile error'], 1, 'Records compare components; second() returns Integer, which unboxes for arithmetic.'],
  ['o', `class Box<T> {
    static int created = 0;
    T v;
    Box(T v) { this.v = v; created++; }
}
public class Main {
    public static void main(String[] args) {
        new Box<>("a"); new Box<>(1); new Box<>(2.0);
        System.out.println(Box.created);
    }
}`, ['1', '3', '0', 'Compile error'], 1, 'The static field is shared by every parameterisation.'],
  ['o', `List<String> e = Collections.emptyList();
List<Integer> f = Collections.emptyList();
System.out.println(e.size() + f.size() + " " + ((Object) e == (Object) f));`, ['0 false', '0 true', '00 true', 'Compile error'], 1, 'Both calls return the same shared immutable empty list; inference only changes the static type.'],
  ['o', `static <T> List<T> twice(T x) { return List.of(x, x); }
System.out.println(twice("ab") + " " + twice(7).size());`, ['[ab, ab] 2', '[abab] 2', '[ab] 1', 'Compile error'], 0, 'T is String then Integer; List.of builds a two-element list.'],
  ['o', `Map<String, List<Integer>> m = new HashMap<>();
m.computeIfAbsent("a", k -> new ArrayList<>()).add(1);
m.computeIfAbsent("a", k -> new ArrayList<>()).add(2);
System.out.println(m);`, ['{a=[1, 2]}', '{a=[2]}', '{a=[1], a=[2]}', 'Compile error'], 0, 'The second call finds the existing list; the diamond in the lambda infers ArrayList<Integer>.'],
  ['t', 'Explain what generics are and what problem they solve.', 'Generics let classes, interfaces, records and methods take type parameters, so one implementation can be used with many types while the compiler still checks each use. List<String> declares that only Strings go in and come out.\nBefore Java 5 collections held Object, so you could add anything and had to cast on every read; a wrong element surfaced as a ClassCastException at the cast, often far from the bug. With generics, adding the wrong type is a compile error, reads need no casts in source (javac inserts them, provably safe), and APIs document their element types. The checks are compile-time only; at run time the type arguments are erased.'],
  ['t', 'What is type inference in Java generics, and where does it get its information?', 'Type inference is the compiler working out type arguments you did not write. It uses the method’s arguments (firstOrDefault(List.of(1), 0) gives T = Integer), and since Java 8 also the target type: the variable being assigned, the parameter being passed to, or the return type (List<String> e = Collections.emptyList()). This target typing is what makes lambdas and stream chains work.\nThe diamond operator (Java 7) applies inference to constructors: new HashMap<>() takes its arguments from the declared type; Java 9 extended it to anonymous classes. When inference cannot decide, you can provide an explicit type witness such as Collections.<String>emptyList(). With var there is no target, so new ArrayList<>() becomes ArrayList<Object>.'],
  ['t', 'What is a raw type, and why should new code avoid it?', 'A raw type is a generic class or interface name used without type arguments, such as List or Map. It exists so that code written before Java 5 still compiles. Using it disables generic type checking for that expression: you can add any object to a raw List and assign it to a List<String>, with only an unchecked warning.\nThe result is heap pollution: a variable typed List<String> refers to a list holding an Integer, and the ClassCastException appears later at a read that looks perfectly safe. New code should always supply type arguments, use List<Object> when it really means “any object” or List<?> for “some unknown type”, and treat unchecked warnings as bugs to fix or carefully justify.'],
  ['t', 'Why is List<Integer> not a subtype of List<Number>, while Integer[] is a subtype of Number[]?', 'If List<Integer> were a List<Number>, you could write List<Number> nums = ints; nums.add(3.14); and a Double would end up in a list of Integers, with no run-time check to stop it, because generic type arguments are erased. So generics are invariant, and the compiler rejects the assignment.\nArrays were designed in Java 1.0 to be covariant, so Number[] nums = new Integer[1] compiles. To stay safe, every array store is checked at run time against the array’s actual component type, and nums[0] = 3.14 throws ArrayStoreException. Generics chose compile-time safety; for flexible read access you use the wildcard List<? extends Number>.'],
  ['t', 'Why can’t you use primitive types as type arguments, and what are the consequences?', 'Generic code is compiled once and works on references: after erasure, a T becomes Object (or its bound), and an int is not an Object. So List<int> is a compile error and you write List<Integer>; autoboxing converts at the boundaries.\nConsequences: every element is a separate heap object with a header, so a List<Integer> uses several times the memory of an int[] and adds indirection; unboxing a null element throws NullPointerException; and == on Integer compares references outside the cached -128..127 range. The JDK offers primitive specialisations (IntStream, IntFunction, ToIntFunction, OptionalInt) for hot paths, and Project Valhalla aims to lift the restriction in the future.'],
  ['t', 'Explain the difference between List, List<Object> and List<?>.', 'List is the raw type: generic checking is switched off, anything can be added and the list can be assigned to any List<X> with only a warning, which risks heap pollution. It should appear only in legacy code.\nList<Object> is a list whose element type is exactly Object: you can add any object and read Objects, but because of invariance a List<String> cannot be passed where List<Object> is expected. List<?> is a list of some specific but unknown type: any List<X> can be passed in, you can read elements as Object, but you cannot add anything except null, because the compiler cannot know what is allowed. Use List<?> for methods that only read and do not care about the type.'],
  ['t', 'Why can a static method or field not use the class’s type parameter?', 'Type parameters belong to instances: each Box<String> or Box<Integer> object is created with its own type argument, but all of them share a single Box class at run time. Static members belong to that one class, so there is no single T they could refer to; javac reports “non-static type variable T cannot be referenced from a static context”.\nA static method that needs genericity declares its own type parameter, independent of the class’s: static <T> Box<T> of(T value) { return new Box<>(value); }. This is the pattern behind static factories such as List.of, Optional.of and Map.entry. Static fields shared by all parameterisations, such as counters, are allowed as long as they do not mention T.'],
  ['t', 'When should you make a class or method generic, and when not?', 'Make it generic when the same logic genuinely works for many types and callers benefit from the compiler tracking those types: containers and wrappers (caches, results, pairs, events), algorithms that need only what every element offers or what a passed-in function provides (sorting with a comparator, grouping, retrying), and framework roles (repositories, handlers, converters).\nDo not make it generic when it is only ever used with one type, when the type parameter appears only once in a signature (use a wildcard instead), or when bounds and nested wildcards make the API unreadable. Start with a generic method; introduce a generic class only when an instance must store values of type T.'],
  ['t', 'What is a type witness and when do you need one?', 'A type witness is an explicit type argument written on a generic method call, placed before the method name: Collections.<String>emptyList(), this.<Integer>parse(text), or Main.<RuntimeException>sneaky(t). It overrides inference for that call.\nYou need one when inference has too little information, for example when a generic method’s result is used in a context that is not a target type, such as being passed to an overloaded method, chained (Collections.emptyList().add(…) has no target), or when you want a different type than the one inferred. Since Java 8’s improved target typing, witnesses are rare; often a local variable with an explicit type is clearer.'],
  ['t', 'How do generic interfaces get implemented? Give examples of both styles.', 'A class implementing a generic interface either fixes the type arguments or stays generic. Fixing them: class ByName implements Comparator<Person> { public int compare(Person a, Person b) { … } } or class OrderRepository implements Repository<Order, Long>, so the methods use concrete types and callers get them automatically.\nStaying generic: class Wrapper<T> implements Supplier<T> or class Upper<T> implements Converter<T, String>, which passes its own parameter through, leaving the choice to whoever instantiates it. Functional interfaces such as Function<T, R> are usually implemented with lambdas whose parameter types are inferred from the target. Both styles keep full compile-time checking at the use sites.'],
  ['c', 'Generic Box with map', 'Write `class Box<T>` with a constructor `Box(T value)`, `T get()`, a static factory `static <T> Box<T> of(T value)`, and `<R> Box<R> map(java.util.function.Function<T, R> f)` that returns a new Box with the mapped value. `toString()` returns `"Box(" + value + ")"`.', `class Box<T> {
    private final T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
    static <T> Box<T> of(T value) { return new Box<>(value); }
    <R> Box<R> map(java.util.function.Function<T, R> f) { return null; }
}`, `Box<String> b = Box.of("hello");
String s = b.get();
checkEq("hello", s, "get");
Box<Integer> len = b.map(String::length);
checkEq(5, len.get(), "map to length");
checkEq("Box(5)", len.toString(), "toString");
checkEq("Box(HELLO)", b.map(String::toUpperCase).toString(), "map upper");
checkEq("hello", b.get(), "original unchanged");`, `class Box<T> {
    private final T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
    static <T> Box<T> of(T value) { return new Box<>(value); }
    <R> Box<R> map(java.util.function.Function<T, R> f) { return new Box<>(f.apply(value)); }
    @Override public String toString() { return "Box(" + value + ")"; }
}`],
  ['c', 'Generic utility methods', 'Write `class Lists` with `static <T> T firstOrDefault(java.util.List<T> list, T dflt)`, `static <T> java.util.List<T> repeat(T x, int n)` (a new mutable list with n copies), and `static <T> java.util.List<T> concat(java.util.List<T> a, java.util.List<T> b)` returning a new list with a’s elements then b’s.', `class Lists {
    static <T> T firstOrDefault(java.util.List<T> list, T dflt) { return dflt; }
    static <T> java.util.List<T> repeat(T x, int n) { return java.util.List.of(); }
    static <T> java.util.List<T> concat(java.util.List<T> a, java.util.List<T> b) { return a; }
}`, `String f = Lists.firstOrDefault(List.of("a", "b"), "z");
checkEq("a", f, "first");
Integer d = Lists.firstOrDefault(List.<Integer>of(), -1);
checkEq(-1, d, "default");
List<String> r = Lists.repeat("x", 3);
checkEq(List.of("x", "x", "x"), r, "repeat");
r.add("y");
checkEq(4, r.size(), "repeat result is mutable");
checkEq(List.of(1, 2, 3), Lists.concat(List.of(1), List.of(2, 3)), "concat");`, `class Lists {
    static <T> T firstOrDefault(java.util.List<T> list, T dflt) {
        return list.isEmpty() ? dflt : list.get(0);
    }
    static <T> java.util.List<T> repeat(T x, int n) {
        java.util.List<T> out = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) out.add(x);
        return out;
    }
    static <T> java.util.List<T> concat(java.util.List<T> a, java.util.List<T> b) {
        java.util.List<T> out = new java.util.ArrayList<>(a);
        out.addAll(b);
        return out;
    }
}`],
  ['c', 'Typed result', 'Write `record Result<T>(T value, String error)` with factories `static <T> Result<T> ok(T value)` and `static <T> Result<T> fail(String error)`, `boolean isOk()` (error is null), and `T orElse(T other)`. Then `class Parse` with `static Result<Integer> toInt(String s)` returning ok with the parsed value or fail with `"not a number: " + s`.', `record Result<T>(T value, String error) {
    static <T> Result<T> ok(T value) { return new Result<>(value, null); }
    static <T> Result<T> fail(String error) { return new Result<>(null, error); }
    boolean isOk() { return true; }
    T orElse(T other) { return value; }
}
class Parse {
    static Result<Integer> toInt(String s) { return Result.ok(Integer.parseInt(s)); }
}`, `Result<Integer> a = Parse.toInt("42");
check(a.isOk(), "42 ok");
checkEq(42, a.value(), "value");
Result<Integer> b = Parse.toInt("4x");
check(!b.isOk(), "4x fails");
checkEq("not a number: 4x", b.error(), "error");
checkEq(0, b.orElse(0), "orElse");
checkEq(42, a.orElse(0), "orElse on ok");
Result<String> s = Result.ok("hi");
checkEq("hi", s.orElse("x"), "generic");`, `record Result<T>(T value, String error) {
    static <T> Result<T> ok(T value) { return new Result<>(value, null); }
    static <T> Result<T> fail(String error) { return new Result<>(null, error); }
    boolean isOk() { return error == null; }
    T orElse(T other) { return isOk() ? value : other; }
}
class Parse {
    static Result<Integer> toInt(String s) {
        try {
            return Result.ok(Integer.parseInt(s));
        } catch (NumberFormatException e) {
            return Result.fail("not a number: " + s);
        }
    }
}`],
],
'bounded-types': [
  ['m', 'What does `<T extends Number>` allow inside the method body?', ['Arithmetic operators on T', 'Creating new T()', 'Nothing more than <T>', 'Calling Number’s methods such as doubleValue() on T values'], 3, 'The bound gives access to the bound’s methods, not operators.'],
  ['m', 'Which type argument is rejected by `<T extends Number>`?', ['Integer', 'BigDecimal', 'String', 'AtomicLong'], 2, 'String is not a subtype of Number.'],
  ['m', 'Which keyword introduces an interface bound on a type parameter?', ['implements', 'super', 'with', 'extends'], 3, 'Bounds always use extends, whether the bound is a class or an interface.'],
  ['m', 'Which multiple bound is legal?', ['<T extends Runnable & Thread>', '<T extends Number, Comparable<T>>', '<T implements Comparable<T>>', '<T extends Number & Comparable<T>>'], 3, 'At most one class, first; interfaces follow, joined with &.'],
  ['m', 'Why does `<T> T max(List<T> l)` fail to compile when the body calls `x.compareTo(y)`?', ['max is a reserved word', 'Lists cannot be compared', 'Unbounded T only has Object’s methods', 'compareTo is static'], 2, 'Add a bound such as <T extends Comparable<? super T>>.'],
  ['m', 'What does `<T extends Comparable<T>>` express?', ['T is any Comparable', 'T compares with Object', 'T is an enum', 'Ts can be compared with other Ts'], 3, 'A recursive (F-bounded) type parameter.'],
  ['m', '`class Apple extends Fruit` and `Fruit implements Comparable<Fruit>`. Which bound accepts `List<Apple>`?', ['<T extends Comparable<T>>', '<T extends Comparable<? extends T>>', '<T extends Comparable<? super T>>', '<T super Apple>'], 2, 'Apple is Comparable<Fruit>; Fruit is a supertype of Apple.'],
  ['m', 'Which of these declarations is a compile error?', ['<T extends Object>', '<T extends Integer>', '<T extends Comparable<? super T>>', '<T super Integer>'], 3, 'Type parameters have no lower bounds; super appears only on wildcards.'],
  ['m', 'What does `<T extends Number & Comparable<T>>` erase to?', ['Object', 'Comparable', 'Number', 'Number & Comparable'], 2, 'Erasure uses the leftmost bound; calls to compareTo get a cast.'],
  ['m', 'Why is `Collections.max` declared `<T extends Object & Comparable<? super T>>`?', ['So T erases to Object, keeping the pre-generics binary signature', 'Object makes it faster', 'Object is required first in every bound', 'To allow null elements'], 0, 'Without it T would erase to Comparable and break old compiled callers.'],
  ['m', 'What is `Enum<E extends Enum<E>>` good for?', ['Allowing enums to extend classes', 'Speeding up switch', 'Making compareTo and EnumSet work only with constants of one enum type', 'Serialization'], 2, 'Each enum Day extends Enum<Day>, so compareTo takes a Day.'],
  ['m', 'In `abstract class Builder<B extends Builder<B>>`, why do methods return `B`?', ['To allow null', 'To make it immutable', 'It is required by the JLS', 'So chained calls keep the subclass type and its extra methods'], 3, 'The self-type pattern; self() returns this typed as B.'],
  ['m', 'Which is a valid instantiation of `class Stats<T extends Number & Comparable<T>>`?', ['Stats<String>', 'Stats<AtomicInteger>', 'Stats<Long>', 'Stats<Object>'], 2, 'Long is a Number and Comparable<Long>; AtomicInteger is not Comparable.'],
  ['m', 'When is a wildcard better than a bounded type parameter?', ['When a single parameter only needs to be read from or written to flexibly', 'When the type appears in several places', 'Never', 'For return types'], 0, 'double sum(List<? extends Number> xs) needs no type name.'],
  ['m', 'Which signature matches `Map.Entry.comparingByValue()`?', ['<K, V> Comparator<Map.Entry<K, V>>', '<K extends Comparable<K>, V> Comparator<Map.Entry<K, V>>', '<K, V extends Comparable<? super V>> Comparator<Map.Entry<K, V>>', 'Comparator<Map.Entry<Object, Comparable>>'], 2, 'Only the value needs to be comparable.'],
  ['m', 'Does `<T extends Number>` let you write `a + b` for T values?', ['Yes', 'Only for Integer', 'Only with a cast to int', 'No: there is no operator overloading; use doubleValue() or a BinaryOperator<T>'], 3, 'Bounds express methods, not operators.'],
  ['m', 'What is the main cost of an unnecessary bound such as `<T extends Serializable>`?', ['It excludes valid callers for no benefit', 'Slower code', 'Larger class files', 'Unchecked warnings'], 0, 'Every bound is a requirement imposed on callers.'],
  ['m', 'Which alternative to a Comparable bound lets callers use any type and any order?', ['A raw Comparable', 'An Object parameter', 'A Comparator<? super T> parameter', 'Reflection'], 2, 'The JDK offers both forms, e.g. Collections.max(coll, cmp).'],
  ['m', 'Can a bound refer to another type parameter, as in `<T, C extends Collection<T>>`?', ['No', 'Only in classes', 'Only with wildcards', 'Yes, and it lets a method return the caller’s exact collection type'], 3, 'fill(new ArrayList<String>(), "x", 3) then returns ArrayList<String>.'],
  ['m', 'What happens with `<T extends Comparable>` (raw bound)?', ['A compile error', 'It compiles with unchecked warnings and loses the guarantee that elements are mutually comparable', 'It is identical to Comparable<T>', 'It erases to Object'], 1, 'Mixing String and Integer would only fail at run time.'],
  ['o', `static <T extends Number> double total(List<T> xs) {
    double s = 0;
    for (T x : xs) s += x.doubleValue();
    return s;
}
System.out.println(total(List.of(1, 2)) + " " + total(List.of(0.5, 0.25)));`, ['3 0.75', '3.0 0.75', '3.0 0.8', 'Compile error'], 1, 'doubleValue returns double, so totals print as doubles.'],
  ['o', `static <T extends Comparable<T>> T max(List<T> xs) {
    T best = xs.get(0);
    for (T x : xs) if (x.compareTo(best) > 0) best = x;
    return best;
}
System.out.println(max(List.of("kiwi", "fig", "plum")) + " " + max(List.of(3, 11, 7)));`, ['plum 11', 'kiwi 11', 'fig 3', 'plum 7'], 0, 'Strings compare lexicographically; integers numerically.'],
  ['o', `import java.util.*;
class Fruit implements Comparable<Fruit> {
    final int g; Fruit(int g) { this.g = g; }
    public int compareTo(Fruit o) { return Integer.compare(g, o.g); }
}
class Apple extends Fruit { Apple(int g) { super(g); } }
public class Main {
    static <T extends Comparable<? super T>> T max(List<T> xs) {
        T b = xs.get(0); for (T x : xs) if (x.compareTo(b) > 0) b = x; return b;
    }
    public static void main(String[] args) {
        Apple a = max(java.util.List.of(new Apple(120), new Apple(180), new Apple(90)));
        System.out.println(a.g);
    }
}`, ['120', '180', '90', 'Compile error'], 1, 'The ? super T bound accepts Apple; the heaviest is returned typed as Apple.'],
  ['o', `static <T extends CharSequence> int totalLength(List<T> xs) {
    int n = 0;
    for (T x : xs) n += x.length();
    return n;
}
System.out.println(totalLength(List.of("ab", "cde")) + " " + totalLength(List.of(new StringBuilder("xyz"))));`, ['5 3', '2 1', '5 0', 'Compile error'], 0, 'String and StringBuilder are both CharSequence, so length() is available.'],
  ['o', `import java.util.*;
class Stats<T extends Number & Comparable<T>> {
    final List<T> v;
    Stats(List<T> v) { this.v = v; }
    T min() { T m = v.get(0); for (T x : v) if (x.compareTo(m) < 0) m = x; return m; }
}
public class Main {
    public static void main(String[] args) {
        Stats<Long> s = new Stats<>(java.util.List.of(5L, 2L, 8L));
        Long m = s.min();
        System.out.println(m * 10);
    }
}`, ['50', '20', '80', 'Compile error'], 1, 'min returns Long without a cast; 2 * 10 = 20.'],
  ['o', `enum Size { S, M, L }
public class Main {
    static <E extends Enum<E>> String names(Class<E> type) {
        StringBuilder sb = new StringBuilder();
        for (E e : type.getEnumConstants()) sb.append(e.name()).append(e.ordinal());
        return sb.toString();
    }
    public static void main(String[] args) {
        System.out.println(names(Size.class));
    }
}`, ['SML', 'S0M1L2', '012', 'Compile error'], 1, 'E is bounded by Enum<E>, so name() and ordinal() are available.'],
  ['o', `abstract class B<T extends B<T>> {
    StringBuilder sb = new StringBuilder();
    T add(String s) { sb.append(s); return self(); }
    abstract T self();
}
class Html extends B<Html> {
    Html bold() { sb.append("!"); return this; }
    Html self() { return this; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Html().add("a").bold().add("b").sb);
    }
}`, ['ab!', 'a!b', 'ab', 'Compile error'], 1, 'add returns Html, so bold() can be chained in between.'],
  ['o', `static <T extends Comparable<? super T>> boolean sorted(List<T> xs) {
    for (int i = 1; i < xs.size(); i++) if (xs.get(i - 1).compareTo(xs.get(i)) > 0) return false;
    return true;
}
System.out.println(sorted(List.of(1, 2, 2, 5)) + " " + sorted(List.of("b", "a")));`, ['true false', 'false false', 'true true', 'false true'], 0, 'Non-decreasing integers are sorted; "b" > "a" is not.'],
  ['o', `static <K, V extends Comparable<? super V>> K argMax(Map<K, V> m) {
    K best = null; V bv = null;
    for (Map.Entry<K, V> e : m.entrySet()) if (bv == null || e.getValue().compareTo(bv) > 0) { best = e.getKey(); bv = e.getValue(); }
    return best;
}
System.out.println(argMax(new TreeMap<>(Map.of("a", 3, "b", 9, "c", 4))));`, ['a', 'b', 'c', '9'], 1, 'Only V needs a bound; the key with the largest value is b.'],
  ['o', `static <T, C extends Collection<T>> C addTwice(C c, T x) { c.add(x); c.add(x); return c; }
ArrayList<String> l = addTwice(new ArrayList<>(), "z");
HashSet<String> s = addTwice(new HashSet<>(), "z");
System.out.println(l.size() + " " + s.size());`, ['2 2', '2 1', '1 1', 'Compile error'], 1, 'The return type is the caller’s own collection type; a set ignores the duplicate.'],
  ['o', `List<Integer> xs = new ArrayList<>(List.of(3, 1, 2));
Collections.sort(xs);
System.out.println(xs + " " + Collections.max(xs) + " " + Collections.min(List.of("pear", "apple")));`, ['[1, 2, 3] 3 apple', '[3, 1, 2] 3 apple', '[1, 2, 3] 3 pear', '[1, 2, 3] 1 apple'], 0, 'sort and max/min use the natural order guaranteed by their Comparable bounds.'],
  ['o', `static <T extends Number> T first(List<T> xs) { return xs.get(0); }
Integer i = first(List.of(4, 5));
Double d = first(List.of(1.5));
System.out.println(i + d);`, ['5.5', '41.5', '4 1.5', 'Compile error'], 0, 'first returns the exact element type; Integer + Double unboxes and adds to 5.5.'],
  ['t', 'What is a bounded type parameter and what does it give you?', 'A bounded type parameter restricts which type arguments are allowed: <T extends Number> accepts Number and its subtypes only. In exchange, the generic code may treat a T as the bound and call its methods, such as doubleValue() or compareTo, which an unbounded T (known only as Object) cannot.\nThe bound also determines the erased type in bytecode (the first bound instead of Object). Bounds work on generic classes (class Stats<T extends Number>) and generic methods. They express capabilities that are methods; they cannot express operators like +, so numeric generic code converts with doubleValue or receives a BinaryOperator<T>.'],
  ['t', 'Explain multiple bounds and their rules.', 'A type parameter can have several bounds joined with &: <T extends Number & Comparable<T>> requires the type argument to be both a Number and comparable to itself, and the body may call methods of every bound. Integer, Long and BigDecimal qualify; AtomicInteger does not because it is not Comparable.\nRules: at most one bound may be a class, and if present it must be listed first; the rest must be interfaces. The type variable erases to the first bound, and the compiler inserts casts when calling methods of the other bounds. Multiple bounds are useful for “a number I can also sort”, and the JDK uses an Object & … form for binary compatibility.'],
  ['t', 'What is a recursive (F-bounded) type parameter? Give two examples from the JDK.', 'A recursive bound mentions the type variable inside its own bound. <T extends Comparable<T>> means T can be compared to other Ts, exactly what sorting and max require; it is stricter and safer than a raw Comparable bound, which would allow mixing types and fail at run time.\nJDK examples: abstract class Enum<E extends Enum<E>> implements Comparable<E>, which ties compareTo, EnumSet and EnumMap to one concrete enum type; and Collections.sort’s <T extends Comparable<? super T>>. The same idea powers self-typed fluent builders, abstract class Builder<B extends Builder<B>>, where inherited methods return the concrete subclass type so chaining keeps working.'],
  ['t', 'Why does Collections.sort use <T extends Comparable<? super T>> instead of <T extends Comparable<T>>?', 'Because comparison is often defined in a superclass and inherited. If Fruit implements Comparable<Fruit> and Apple extends Fruit, Apple is a Comparable<Fruit>, not a Comparable<Apple>. With <T extends Comparable<T>> and T = Apple, sorting a List<Apple> would not compile, even though comparing apples as fruits is perfectly valid.\n<T extends Comparable<? super T>> means T must be comparable to T or to some supertype of T, so Apple qualifies through Comparable<Fruit>. It accepts everything the simple form accepts plus these subclasses, which is why library-quality code uses it. Real JDK cases include LocalDate, which implements Comparable<ChronoLocalDate>.'],
  ['t', 'Why can’t a type parameter have a lower bound, and how do you get lower-bound behaviour?', 'The language only allows extends on type parameters; <T super Integer> is a compile error. A lower bound on a named type variable would add little: you would know almost nothing usable about T (it could be Object), so the body could do nothing beyond Object methods, and inference would become harder.\nLower-bound flexibility is needed for parameters you write into, and that is provided by wildcards: List<? super Integer> accepts a List<Integer>, List<Number> or List<Object>, all of which can safely receive Integers. Combining a type parameter with a lower-bounded wildcard gives signatures like static <T> void copy(List<? super T> dst, List<? extends T> src).'],
  ['t', 'What does a bounded type parameter erase to, and why does Collections.max include Object in its bound?', 'During erasure each type variable is replaced by its leftmost bound: <T> becomes Object, <T extends Number> becomes Number, <T extends Number & Comparable<T>> becomes Number with casts to Comparable inserted at call sites. The erased types form the method descriptor that compiled callers link against.\nCollections.max existed before generics with the descriptor (Collection) returning Object. Declaring it <T extends Comparable<? super T>> T max(…) would erase T to Comparable and change the descriptor, breaking all previously compiled code. Writing <T extends Object & Comparable<? super T>> keeps Object as the first bound, so the erasure and binary signature stay exactly as before while the source-level type gets stricter.'],
  ['t', 'How do you build a fluent builder hierarchy where subclass methods can be chained after base methods?', 'Use a self-referential type parameter: abstract class Builder<B extends Builder<B>> { B name(String n) { …; return self(); } protected abstract B self(); }. Each concrete builder fixes B to itself: class PizzaBuilder extends Builder<PizzaBuilder> { PizzaBuilder cheese() { …; return this; } protected PizzaBuilder self() { return this; } }.\nBecause name returns B, which is PizzaBuilder for that subclass, a chain like new PizzaBuilder().name("m").cheese().build() compiles. The abstract self() avoids an unchecked cast of this to B. Effective Java (Item 2) uses this pattern for hierarchical builders; Lombok’s @SuperBuilder generates a variant of it.'],
  ['t', 'When would you choose a bounded type parameter versus a bounded wildcard?', 'Use a type parameter when the type must be named and used more than once: as the return type (static <T extends Number> T first(List<T> xs)), to link two parameters (copy(List<T> a, T b)), or as state inside a generic class. The name lets the compiler connect those uses.\nUse a wildcard when one parameter just needs flexibility and its exact type is never referred to again: double sum(List<? extends Number> xs) reads Numbers from any numeric list, and void fill(List<? super Integer> dst) writes Integers into any suitable list. Wildcards keep signatures simpler; a type parameter used only once is usually a sign it should be a wildcard.'],
  ['t', 'What can and can’t bounds express? How do you handle arithmetic generically?', 'Bounds express that a type has certain methods by naming a supertype: Number gives doubleValue, intValue, longValue; Comparable gives compareTo; CharSequence gives length and charAt. They cannot express operators, constructors, static methods or the existence of a no-arg constructor, because Java has no operator overloading or type classes.\nFor arithmetic, either convert (doubleValue, losing precision for BigDecimal and large longs), write code for a concrete type, or pass the operations in as functions: a BinaryOperator<T> for addition and a T zero, as Stream.reduce(identity, accumulator) does. For creation, pass a Supplier<T> or a Class<T>.'],
  ['t', 'Why might you offer a Comparator overload instead of (or in addition to) a Comparable bound?', 'A Comparable bound restricts callers to types that have a natural order and only lets them use that order. Many types have none (domain objects, records without compareTo), and even comparable types often need other orders: by name, by date descending, case-insensitive.\nAn overload taking Comparator<? super T> works for any T and any ordering, and the ? super lets a Comparator<Object> or Comparator<Fruit> be reused for Apples. The JDK follows this pattern: Collections.max(coll) and max(coll, comparator), List.sort(null) for natural order versus List.sort(cmp), TreeMap() versus TreeMap(comparator). Good library APIs offer both.'],
  ['c', 'Bounded max and min', 'Write `class MinMax` with `static <T extends Comparable<? super T>> T max(java.util.List<T> xs)` and `static <T extends Comparable<? super T>> T min(java.util.List<T> xs)`, both throwing `IllegalArgumentException("empty")` for an empty list. They must work for a subclass whose comparison is inherited (tests use `java.sql.Timestamp`, which is `Comparable<java.util.Date>`).', `class MinMax {
    static <T extends Comparable<? super T>> T max(java.util.List<T> xs) { return xs.get(0); }
    static <T extends Comparable<? super T>> T min(java.util.List<T> xs) { return xs.get(0); }
}`, `checkEq(9, MinMax.max(List.of(4, 9, 2)), "max ints");
checkEq(2, MinMax.min(List.of(4, 9, 2)), "min ints");
checkEq("pear", MinMax.max(List.of("apple", "pear", "fig")), "max strings");
java.sql.Timestamp a = new java.sql.Timestamp(1000), b = new java.sql.Timestamp(5000);
checkEq(b, MinMax.max(List.of(a, b)), "Timestamp max");
try { MinMax.max(List.<Integer>of()); check(false, "empty should throw"); }
catch (IllegalArgumentException e) { checkEq("empty", e.getMessage(), "message"); }`, `class MinMax {
    static <T extends Comparable<? super T>> T max(java.util.List<T> xs) {
        if (xs.isEmpty()) throw new IllegalArgumentException("empty");
        T best = xs.get(0);
        for (T x : xs) if (x.compareTo(best) > 0) best = x;
        return best;
    }
    static <T extends Comparable<? super T>> T min(java.util.List<T> xs) {
        if (xs.isEmpty()) throw new IllegalArgumentException("empty");
        T best = xs.get(0);
        for (T x : xs) if (x.compareTo(best) < 0) best = x;
        return best;
    }
}`],
  ['c', 'Numeric stats', 'Write `class Stats<T extends Number & Comparable<T>>` with constructor `Stats(java.util.List<T> values)`, `T max()`, `double mean()` and `long countAbove(double limit)` (values whose doubleValue is strictly greater than limit).', `class Stats<T extends Number & Comparable<T>> {
    Stats(java.util.List<T> values) { }
    T max() { return null; }
    double mean() { return 0; }
    long countAbove(double limit) { return 0; }
}`, `Stats<Integer> s = new Stats<>(List.of(2, 8, 5));
Integer m = s.max();
checkEq(8, m, "max");
checkEq(5.0, s.mean(), "mean");
checkEq(2L, s.countAbove(4), "above 4");
Stats<Double> d = new Stats<>(List.of(1.5, 0.5));
checkEq(1.5, d.max(), "double max");
checkEq(1.0, d.mean(), "double mean");`, `class Stats<T extends Number & Comparable<T>> {
    private final java.util.List<T> values;
    Stats(java.util.List<T> values) { this.values = values; }
    T max() {
        T best = values.get(0);
        for (T v : values) if (v.compareTo(best) > 0) best = v;
        return best;
    }
    double mean() {
        double s = 0;
        for (T v : values) s += v.doubleValue();
        return s / values.size();
    }
    long countAbove(double limit) {
        long n = 0;
        for (T v : values) if (v.doubleValue() > limit) n++;
        return n;
    }
}`],
  ['c', 'Self-typed builder', 'Write `abstract class Req<B extends Req<B>>` with a protected `java.util.List<String> parts` (an ArrayList), `B header(String h)` adding `"H:" + h`, and `abstract B self()`. Then `class GetReq extends Req<GetReq>` with `GetReq param(String p)` adding `"P:" + p` and `String build()` returning `"GET " + String.join(",", parts)`. Chains like `new GetReq().header("a").param("b").header("c")` must compile.', `abstract class Req<B extends Req<B>> {
    protected java.util.List<String> parts = new java.util.ArrayList<>();
    B header(String h) { return self(); }
    abstract B self();
}
class GetReq extends Req<GetReq> {
    GetReq param(String p) { return this; }
    GetReq self() { return this; }
    String build() { return "GET"; }
}`, `String r = new GetReq().header("a").param("b").header("c").build();
checkEq("GET H:a,P:b,H:c", r, "chained build");
checkEq("GET ", new GetReq().build(), "empty");
GetReq g = new GetReq().header("x");
checkEq("GET H:x", g.build(), "header returns GetReq");`, `abstract class Req<B extends Req<B>> {
    protected java.util.List<String> parts = new java.util.ArrayList<>();
    B header(String h) { parts.add("H:" + h); return self(); }
    abstract B self();
}
class GetReq extends Req<GetReq> {
    GetReq param(String p) { parts.add("P:" + p); return this; }
    GetReq self() { return this; }
    String build() { return "GET " + String.join(",", parts); }
}`],
],
'wildcards-pecs': [
  ['m', 'What does PECS stand for?', ['Public Extends, Class Super', 'Parameter Extends, Collection Super', 'Primitive Extends, Class Super', 'Producer Extends, Consumer Super'], 3, 'Bloch’s rule for choosing wildcard bounds on parameters.'],
  ['m', 'Which lists can be passed to `void f(List<? extends Number> xs)`?', ['Only List<Number>', 'List<Object>', 'Any List', 'List<Number>, List<Integer>, List<Double>…'], 3, 'Any list whose element type is Number or a subtype.'],
  ['m', 'What can be added to a `List<? extends Number>`?', ['Any Number', 'Integer only', 'Only null', 'Anything'], 2, 'The real list might be List<Double> or List<Integer>; only null fits all.'],
  ['m', 'Which lists can be passed to `void g(List<? super Integer> dst)`?', ['List<Integer>, List<Number>, List<Object>', 'List<Integer> only', 'List<Short>', 'List<String>'], 0, 'Any list whose element type is Integer or a supertype.'],
  ['m', 'What type does `get(0)` return on a `List<? super Integer>`?', ['Integer', 'Number', 'Object', 'It does not compile'], 2, 'The element type could be Object, so only Object is known.'],
  ['m', 'What does `List<?>` mean?', ['A raw list', 'A list of Object', 'An empty list', 'A list of some specific but unknown type'], 3, 'Any parameterisation can be passed; you read Object and add only null.'],
  ['m', 'Which signature is the PECS form of a copy method?', ['<T> void copy(List<T> dst, List<T> src)', '<T> void copy(List<? extends T> dst, List<? super T> src)', '<T> void copy(List<? super T> dst, List<? extends T> src)', 'void copy(List<?> dst, List<?> src)'], 2, 'The source produces Ts (extends); the destination consumes them (super).'],
  ['m', 'How should a `Comparator` parameter for a `List<T>` be typed?', ['Comparator<T>', 'Comparator<? extends T>', 'Comparator<? super T>', 'Comparator<?>'], 2, 'A comparator consumes Ts, so a Comparator<Object> should be accepted too.'],
  ['m', 'How is `Stream.map` declared?', ['<R> Stream<R> map(Function<T, R> f)', '<R> Stream<R> map(Function<? extends T, ? super R> f)', 'Stream<?> map(Function<?, ?> f)', '<R> Stream<R> map(Function<? super T, ? extends R> f)'], 3, 'The function consumes T and produces R.'],
  ['m', 'Which is a subtype of `List<? extends Number>`?', ['List<Object>', 'List<String>', 'List<? super Number>', 'List<Integer>'], 3, 'List<Integer> <: List<? extends Integer> <: List<? extends Number>.'],
  ['m', 'Which is a subtype of `List<? super Integer>`?', ['List<Number>', 'List<Short>', 'List<? extends Integer>', 'List<String>'], 0, 'Number is a supertype of Integer.'],
  ['m', 'What is “capture#1 of ?” in a compiler error?', ['A bug in javac', 'A raw type', 'The fresh type variable the compiler substitutes for a wildcard', 'A lambda parameter'], 2, 'Each use of a wildcard type gets its own captured type.'],
  ['m', 'Why does `void dup(List<?> l) { l.add(l.get(0)); }` fail?', ['get returns null', 'List<?> is immutable', 'add needs an index', 'The captured element type is unknown, so an Object cannot be added'], 3, 'Fix with a private generic helper <T> void dupHelper(List<T> l).'],
  ['m', 'What is the standard fix for a capture error in `swap(List<?> l, int i, int j)`?', ['Cast to raw List', 'Use List<Object>', 'Call a private generic helper `<T> void swapHelper(List<T> l, int i, int j)`', 'Add @SuppressWarnings'], 2, 'The helper binds T to the captured type, so get and set agree.'],
  ['m', 'Should a public method return `List<? extends Number>`?', ['Yes, it is most flexible', 'Only for immutable lists', 'Only in interfaces', 'No: wildcard return types make callers deal with read-only, captured types'], 3, 'Return a concrete parameterisation or a type parameter instead.'],
  ['m', 'When should you use `<T> void f(List<T> l)` instead of `void f(List<?> l)`?', ['Always', 'Never', 'When T must agree in two places, e.g. a second parameter or the return type', 'When the list is empty'], 2, 'If T appears only once, the wildcard form is simpler.'],
  ['m', 'Which parameter type fits a `Predicate` used to filter `Collection<T>`?', ['Predicate<T>', 'Predicate<? extends T>', 'Predicate<? super T>', 'Predicate<?>'], 2, 'The predicate consumes Ts.'],
  ['m', 'What does `Collections.addAll(Collection<? super T> c, T... elems)` illustrate?', ['A producer', 'An unbounded wildcard', 'Capture', 'A consumer parameter that receives Ts'], 3, 'The collection consumes the elements, so super.'],
  ['m', 'How does Kotlin’s `interface Source<out T>` differ from Java wildcards?', ['It is the same as Source<?>', 'Variance is declared once on the type (declaration site) instead of at every use', 'It allows primitives', 'It is checked at run time'], 1, 'Java uses use-site variance: ? extends at each use.'],
  ['m', 'Which methods are fine on a `List<?>` parameter?', ['add("x")', 'size(), clear(), get(i) as Object', 'set(0, "x")', 'add(1)'], 1, 'Operations that do not need to know the element type.'],
  ['o', `static double sum(Collection<? extends Number> xs) {
    double s = 0;
    for (Number n : xs) s += n.doubleValue();
    return s;
}
System.out.println(sum(List.of(1, 2)) + sum(Set.of(0.5)));`, ['3.5', '3.00.5', '3', 'Compile error'], 0, 'Both calls return doubles, which are added: 3.0 + 0.5.'],
  ['o', `static void fill(List<? super Integer> dst) { dst.add(1); dst.add(2); }
List<Number> n = new ArrayList<>(List.of(0.5));
List<Object> o = new ArrayList<>(List.of("a"));
fill(n); fill(o);
System.out.println(n + " " + o);`, ['[0.5, 1, 2] [a, 1, 2]', '[1, 2] [1, 2]', 'Compile error', '[0.5] [a]'], 0, 'Integers can be added to any list of a supertype of Integer.'],
  ['o', `static <T> void copy(List<? super T> dst, List<? extends T> src) { for (T t : src) dst.add(t); }
List<Object> dst = new ArrayList<>();
copy(dst, List.of(1, 2));
copy(dst, List.of("x"));
System.out.println(dst);`, ['[1, 2, x]', '[x]', 'Compile error', '[1, 2]'], 0, 'T is inferred separately per call (Integer, then String); Object accepts both.'],
  ['o', `static int count(List<?> xs) { int c = 0; for (Object o : xs) if (o != null) c++; return c; }
System.out.println(count(Arrays.asList("a", null, "b")) + " " + count(List.of(1)));`, ['3 1', '2 1', '2 0', 'Compile error'], 1, 'List<?> accepts any list; elements are read as Object.'],
  ['o', `static void swap(List<?> l, int i, int j) { help(l, i, j); }
static <T> void help(List<T> l, int i, int j) { T t = l.get(i); l.set(i, l.get(j)); l.set(j, t); }
List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
swap(xs, 0, 1);
System.out.println(xs);`, ['[1, 2, 3]', '[2, 1, 3]', '[3, 2, 1]', 'Compile error'], 1, 'The helper captures the element type and swaps safely.'],
  ['o', `List<Integer> xs = new ArrayList<>(List.of(30, 4, 200));
Comparator<Object> byText = Comparator.comparing(Object::toString);
xs.sort(byText);
System.out.println(xs);`, ['[4, 30, 200]', '[200, 30, 4]', '[200, 30, 4] sorted as text', 'Compile error'], 1, 'sort takes Comparator<? super Integer>; as text "200" < "30" < "4".'],
  ['o', `List<? extends Number> view = List.of(5, 6);
Number first = view.get(0);
System.out.println(first.intValue() * 2 + " " + view.size());`, ['10 2', '5 2', '12 2', 'Compile error'], 0, 'Reading from an extends-wildcard list is safe and typed as Number.'],
  ['o', `List<? super Integer> sink = new ArrayList<Number>(List.of(1.5));
sink.add(7);
Object o = sink.get(0);
System.out.println(o + " " + sink);`, ['1.5 [1.5, 7]', '7 [7]', 'Compile error', '1.5 [1.5]'], 0, 'Adding an Integer is allowed; reading gives Object.'],
  ['o', `static <T> List<T> keep(Collection<? extends T> xs, Predicate<? super T> p) {
    List<T> out = new ArrayList<>();
    for (T x : xs) if (p.test(x)) out.add(x);
    return out;
}
Predicate<Object> notNull = Objects::nonNull;
List<Number> r = keep(Arrays.asList(1, null, 2), notNull);
System.out.println(r);`, ['[1, null, 2]', '[1, 2]', 'Compile error', '[]'], 1, 'T = Number; a Predicate<Object> is accepted as Predicate<? super Number>.'],
  ['o', `static <T, R> List<R> mapAll(Collection<? extends T> xs, Function<? super T, ? extends R> f) {
    List<R> out = new ArrayList<>();
    for (T x : xs) out.add(f.apply(x));
    return out;
}
Function<Object, Integer> len = o -> o.toString().length();
List<Number> lens = mapAll(List.of("abc", "de"), len);
System.out.println(lens);`, ['[abc, de]', '[3, 2]', '[5]', 'Compile error'], 1, 'R = Number; the function returns Integer, which is ? extends Number.'],
  ['o', `List<Integer> ints = new ArrayList<>(List.of(1));
List<? extends Number> ro = ints;
ints.add(2);
System.out.println(ro.size() + " " + ro.get(1));`, ['1 1', '2 2', 'Compile error', 'IndexOutOfBoundsException'], 1, 'The wildcard variable is just another reference to the same list.'],
  ['o', `Set<Number> nums = new HashSet<>();
Collections.addAll(nums, 1, 2.5, 3L);
System.out.println(nums.size() + " " + nums.contains(2.5));`, ['3 true', '1 true', '3 false', 'Compile error'], 0, 'addAll(Collection<? super T> c, T... elems) with T = Number.'],
  ['t', 'Explain PECS with an example from the JDK.', 'PECS, “producer extends, consumer super”, tells you which wildcard to use for each parameter of a generic method. If a parameter produces values that the method reads as T, declare it with ? extends T so callers can pass collections of any subtype. If a parameter consumes values that the method writes or passes in as T, declare it with ? super T so callers can pass collections or functions of any supertype. Both: use T; neither: use ?.\nThe classic JDK example is Collections.copy(List<? super T> dest, List<? extends T> src): you can copy a List<Integer> into a List<Number> or List<Object>. It applies to functional parameters too: sort takes Comparator<? super T>, removeIf takes Predicate<? super E>, Stream.map takes Function<? super T, ? extends R>.'],
  ['t', 'Why can you not add an Integer to a List<? extends Number>?', 'List<? extends Number> means a list of some specific type that is Number or a subtype, but the method does not know which. The argument might really be a List<Double>, a List<Long> or a List<BigDecimal>. Adding an Integer to any of those would put an element of the wrong type into the caller’s list, which generics exist to prevent.\nSince the compiler cannot prove any non-null value fits, it allows only null. In exchange, reading is safe: whatever the real type, each element is a Number. That is why ? extends marks a producer parameter: the method takes values out, never puts them in.'],
  ['t', 'What is the difference between List<?>, List<Object> and List<? extends Object>?', 'List<?> and List<? extends Object> are equivalent: a list of some unknown reference type. Any parameterised List can be passed, elements are read as Object, and only null can be added. They suit methods that only inspect or print lists, or call size, isEmpty, clear and remove.\nList<Object> is a specific type: a list declared to hold any object. You can add anything to it, but because generics are invariant, a List<String> or List<Integer> cannot be passed where a List<Object> is expected. So List<Object> is for genuinely heterogeneous contents, and List<?> is for accepting any list without caring about its type.'],
  ['t', 'What is wildcard capture, and how do you work around capture errors?', 'When an expression has a wildcard type such as List<?>, the compiler substitutes a fresh, unnamed type variable for the ?, shown in errors as capture#1 of ?. Within one expression that type is consistent, but two separate uses produce two different captures, so code like l.set(0, l.get(1)) on a List<?> fails: get returns capture#1 (seen as Object) and set expects a different, unknown capture.\nThe workaround is a private generic helper: the public method keeps the simple signature swap(List<?> l, int i, int j) and calls private static <T> void swapHelper(List<T> l, int i, int j). Inference binds T to the captured type once, so get and set use the same T. The JDK’s Collections.swap, reverse and shuffle use this pattern.'],
  ['t', 'Why should wildcards not be used in return types?', 'A wildcard on a parameter widens what callers may pass, which is pure benefit for them. A wildcard on a return type restricts what callers can do with the result: a returned List<? extends Number> cannot be added to, its element type cannot be named, and every use risks capture errors. The complexity of the signature leaks into every caller.\nInstead return a concrete parameterisation (List<Number>, List<Integer>) or use a type parameter so the caller gets a precise type (<T extends Number> List<T> load(Class<T> type)). If you deliberately want a read-only view, returning an unmodifiable List<T> communicates that more clearly. Bloch: if users have to think about wildcard types, there is probably something wrong with the API.'],
  ['t', 'Decode the signature of Collections.max.', 'public static <T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll). The type parameter T must be comparable to itself or a supertype (? super T), so subclasses that inherit compareTo, like Apple extends Fruit implements Comparable<Fruit>, are accepted. The leading Object & bound makes T erase to Object, keeping the pre-Java-5 binary signature that returned Object.\nThe parameter is Collection<? extends T>: the collection produces Ts, so a Collection<Apple> can be passed with T inferred as Apple, or even with T = Fruit if the target type asks for a Fruit. The return type is plain T, with no wildcard, so callers get a usable type. Every part follows from PECS and erasure.'],
  ['t', 'How should you declare functional-interface parameters in your own generic APIs?', 'Apply PECS to the functional interface’s type arguments. Interfaces that receive values from you, such as Predicate, Consumer, Comparator and BiConsumer, should be declared with ? super T, so a Predicate<Object> or a Comparator<Fruit> can be reused for Strings or Apples. Interfaces that give values to you, such as Supplier and Callable, should use ? extends T.\nFunction consumes its input and produces its output, so it is Function<? super T, ? extends R>, the way Stream.map and Comparator.comparing declare it. Input collections that you only read are Collection<? extends T>. With these signatures, generic utilities accept reusable lambdas and compose with the JDK’s own methods instead of rejecting reasonable calls.'],
  ['t', 'When should you use a type parameter instead of a wildcard?', 'Use a wildcard when the type appears only once in the signature and you do not need to name it: int count(List<?> xs), double sum(List<? extends Number> xs). It keeps the method simpler for callers to read. Use a type parameter when two or more parts of the signature must agree or when you need the type inside the body: <T> void addFirst(List<T> l, T x), <T> T first(List<T> l), or to connect a producer and consumer as in <T> void copy(List<? super T> dst, List<? extends T> src).\nA common design is a public method with a wildcard signature and a private helper with a type parameter, which is exactly how capture problems are solved.'],
  ['t', 'Compare Java’s use-site variance with declaration-site variance in Kotlin or C#.', 'Java expresses variance where a type is used: each method that wants to accept a List of subtypes writes List<? extends T>, and one that wants to write writes List<? super T>. This is flexible, since the same List type can be used covariantly in one method and contravariantly in another, but it is verbose and easy to forget, so many APIs end up stricter than necessary.\nKotlin (out/in) and C# (out/in on interfaces and delegates) let a type declare its variance once: Kotlin’s List<out E> is read-only and covariant by declaration, so List<Int> is a List<Number> everywhere without wildcards. Kotlin also supports use-site projections (Array<out T>) for cases like Java’s. The trade-off is flexibility versus simplicity at call sites.'],
  ['t', 'Walk through what you can read and write for each wildcard form, and why.', 'For List<? extends T>, any element is some subtype of T, so reading gives T safely; writing is unsafe because the list might be a list of a different subtype, so only null can be added. For List<? super T>, the element type is T or a supertype, so writing a T is always safe; reading gives only Object because the list might hold arbitrary objects of the supertype.\nFor List<?>, nothing is known: reading gives Object and only null can be added, but type-independent operations like size, clear and remove work. For a plain List<T>, both reading and writing T are allowed, but only a List<T> can be passed. Choosing among them is a trade between what the method may do and what callers may pass.'],
  ['c', 'PECS copy and sum', 'Write `class Pecs` with `static <T> void copy(java.util.List<? super T> dst, java.util.List<? extends T> src)` (appends all of src to dst), `static double sum(java.util.Collection<? extends Number> xs)` and `static void fillRange(java.util.List<? super Integer> dst, int from, int to)` (adds from..to inclusive).', `class Pecs {
    static <T> void copy(java.util.List<? super T> dst, java.util.List<? extends T> src) { }
    static double sum(java.util.Collection<? extends Number> xs) { return 0; }
    static void fillRange(java.util.List<? super Integer> dst, int from, int to) { }
}`, `List<Object> objs = new ArrayList<>();
Pecs.copy(objs, List.of(1, 2));
Pecs.copy(objs, List.of("x"));
checkEq(List.of(1, 2, "x"), objs, "copy into List<Object>");
checkEq(6.5, Pecs.sum(List.of(1, 2, 3.5)), "sum mixed");
checkEq(3.0, Pecs.sum(Set.of(1L, 2L)), "sum longs");
List<Number> nums = new ArrayList<>();
Pecs.fillRange(nums, 3, 5);
checkEq(List.of(3, 4, 5), nums, "fill List<Number>");`, `class Pecs {
    static <T> void copy(java.util.List<? super T> dst, java.util.List<? extends T> src) {
        for (T t : src) dst.add(t);
    }
    static double sum(java.util.Collection<? extends Number> xs) {
        double s = 0;
        for (Number n : xs) s += n.doubleValue();
        return s;
    }
    static void fillRange(java.util.List<? super Integer> dst, int from, int to) {
        for (int i = from; i <= to; i++) dst.add(i);
    }
}`],
  ['c', 'Capture helper', 'Write `class Lists2` with public `static void reverse(java.util.List<?> list)` reversing in place and `static void rotate(java.util.List<?> list)` moving the last element to the front. Keep the public signatures with `List<?>`; use private generic helpers to do the work.', `class Lists2 {
    static void reverse(java.util.List<?> list) { }
    static void rotate(java.util.List<?> list) { }
}`, `List<Integer> a = new ArrayList<>(List.of(1, 2, 3, 4));
Lists2.reverse(a);
checkEq(List.of(4, 3, 2, 1), a, "reverse");
List<String> b = new ArrayList<>(List.of("x", "y", "z"));
Lists2.rotate(b);
checkEq(List.of("z", "x", "y"), b, "rotate");
List<String> e = new ArrayList<>();
Lists2.rotate(e); Lists2.reverse(e);
checkEq(0, e.size(), "empty ok");`, `class Lists2 {
    static void reverse(java.util.List<?> list) { reverseHelper(list); }
    private static <T> void reverseHelper(java.util.List<T> l) {
        for (int i = 0, j = l.size() - 1; i < j; i++, j--) {
            T t = l.get(i);
            l.set(i, l.get(j));
            l.set(j, t);
        }
    }
    static void rotate(java.util.List<?> list) { rotateHelper(list); }
    private static <T> void rotateHelper(java.util.List<T> l) {
        if (l.isEmpty()) return;
        T last = l.remove(l.size() - 1);
        l.add(0, last);
    }
}`],
  ['c', 'Flexible filter and map', 'Write `class Fx` with `static <T> java.util.List<T> filter(java.util.Collection<? extends T> xs, java.util.function.Predicate<? super T> p)` and `static <T, R> java.util.List<R> map(java.util.Collection<? extends T> xs, java.util.function.Function<? super T, ? extends R> f)`. Tests reuse a `Predicate<Object>` and a `Function<Object, String>` with Integer and String sources.', `class Fx {
    static <T> java.util.List<T> filter(java.util.Collection<? extends T> xs, java.util.function.Predicate<? super T> p) { return new java.util.ArrayList<>(xs); }
    static <T, R> java.util.List<R> map(java.util.Collection<? extends T> xs, java.util.function.Function<? super T, ? extends R> f) { return new java.util.ArrayList<>(); }
}`, `Predicate<Object> notNull = Objects::nonNull;
Function<Object, String> show = o -> "<" + o + ">";
List<Number> nums = Fx.<Number>filter(Arrays.asList(1, null, 3), notNull);
checkEq(List.of(1, 3), nums, "filter ints as numbers");
List<String> words = Fx.filter(List.of("a", "bb", "ccc"), s -> s.length() > 1);
checkEq(List.of("bb", "ccc"), words, "filter strings");
List<CharSequence> shown = Fx.<Number, CharSequence>map(nums, show);
checkEq(List.of("<1>", "<3>"), shown, "map with Function<Object,String>");`, `class Fx {
    static <T> java.util.List<T> filter(java.util.Collection<? extends T> xs, java.util.function.Predicate<? super T> p) {
        java.util.List<T> out = new java.util.ArrayList<>();
        for (T x : xs) if (p.test(x)) out.add(x);
        return out;
    }
    static <T, R> java.util.List<R> map(java.util.Collection<? extends T> xs, java.util.function.Function<? super T, ? extends R> f) {
        java.util.List<R> out = new java.util.ArrayList<>();
        for (T x : xs) out.add(f.apply(x));
        return out;
    }
}`],
],
'type-erasure': [
  ['m', 'What is type erasure?', ['Deleting unused types from the JAR', 'Garbage collection of Class objects', 'Removing generics at run time with reflection', 'javac checks generic types, then replaces type variables with bounds and parameterised types with raw types'], 3, 'Type arguments exist only at compile time.'],
  ['m', 'Why did Java 5 choose erasure?', ['Speed', 'Smaller class files', 'To allow primitives', 'Migration compatibility with existing non-generic code and libraries, without JVM changes'], 3, 'Generic and legacy code had to interoperate in both directions.'],
  ['m', 'What does `<T extends Number>` erase to?', ['Object', 'T', 'Number', 'Comparable'], 2, 'A type variable erases to its leftmost bound.'],
  ['m', 'What does javac insert where `String s = list.get(0);` reads a `List<String>`?', ['Nothing', 'A null check', 'A bridge method', 'A checkcast to String'], 3, 'get returns Object after erasure, so a cast is inserted.'],
  ['m', 'Why is `new T()` illegal?', ['T might be abstract and erasure leaves no type to instantiate at run time', 'Constructors cannot be generic', 'It needs a diamond', 'It is legal in Java 21'], 0, 'At run time T is just its bound; pass a Supplier<T> or Class<T>.'],
  ['m', 'Which replaces `x instanceof T` inside a generic class?', ['x.getClass() == T', 'x instanceof Object', 'type.isInstance(x) with a Class<T> type field', 'It cannot be replaced'], 2, 'A class token carries the type at run time.'],
  ['m', 'Why is `new List<String>[10]` forbidden?', ['Arrays cannot hold lists', 'It wastes memory', 'Lists are not Serializable', 'Arrays check stores by run-time type, which would only see List, allowing undetected heap pollution'], 3, 'The array store check cannot verify the erased type argument.'],
  ['m', 'Which is a safe way to get a typed array from a `List<String>` (Java 11+)?', ['(String[]) list.toArray()', 'new String[list]', 'list.toArray(String[]::new)', 'Arrays.asList(list)'], 2, 'toArray(IntFunction) creates the right array type.'],
  ['m', 'Why do `void f(List<String> l)` and `void f(List<Integer> l)` clash?', ['They have the same erasure f(List)', 'Overloading is not allowed', 'String and Integer are final', 'They return void'], 0, 'Both would have the same descriptor in the class file.'],
  ['m', 'What is a bridge method?', ['A method connecting two threads', 'A default method', 'A static helper', 'A synthetic method javac adds with the erased signature, casting and delegating to the real override'], 3, 'It keeps overriding working after erasure.'],
  ['m', 'Which method reports a compiler-generated bridge?', ['Method.isDefault()', 'Method.isVarArgs()', 'Method.isBridge()', 'Method.isAccessible()'], 2, 'Bridges are also synthetic.'],
  ['m', 'What survives erasure in the class file?', ['Nothing generic', 'The type arguments of each object', 'Only annotations', 'Signature attributes on classes, fields and methods, readable by reflection'], 3, 'Declarations keep their generic types; instances do not.'],
  ['m', 'Which of these types is reifiable?', ['List<String>', 'T', 'List<?>', 'Map<String, Integer>'], 2, 'Unbounded wildcard types carry all their information at run time.'],
  ['m', 'What does `(List<String>) obj` check at run time?', ['Only that obj is a List; the cast is unchecked', 'That obj is a List<String>', 'Nothing', 'That every element is a String'], 0, 'Hence the unchecked warning.'],
  ['m', 'Why can a generic class not extend Throwable?', ['Throwable is final', 'Exceptions cannot have fields', 'catch matches by run-time class, which cannot see type arguments', 'It would break serialization'], 2, 'class Failure<T> extends Exception is a compile error.'],
  ['m', 'What does “possible heap pollution from parameterized vararg type” warn about?', ['Too many arguments', 'Memory leaks', 'Recursion', 'A generic varargs parameter creates an array whose element type is erased'], 3, 'Varargs are arrays, and generic arrays are not safe.'],
  ['m', 'Which methods may carry `@SafeVarargs`?', ['static and final methods, constructors, and private methods (Java 9+)', 'Any public method', 'Only interface methods', 'Only abstract methods'], 0, 'Only methods that cannot be overridden.'],
  ['m', 'When is a generic varargs method safe?', ['Always', 'When it is static', 'When it neither writes into the varargs array nor lets a reference to it escape', 'When T is bounded'], 2, 'List.of and Arrays.asList only read the array.'],
  ['m', 'How does C# differ from Java here?', ['C# also erases', 'C# has no generics', 'C# forbids generic methods', 'C# generics are reified: typeof(T) and new T() work at run time'], 3, 'C# changed its runtime; Java kept compatibility.'],
  ['m', 'Since Java 16, which `instanceof` with a parameterised type compiles?', ['obj instanceof List<String> for any Object obj', 'c instanceof List<String> l when c is a Collection<String>', 'o instanceof T', 'None'], 1, 'Allowed when the check is provably safe from the static type.'],
  ['o', `List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
System.out.println(a.getClass() == b.getClass());
System.out.println(a.getClass().getName());`, ['false\njava.util.ArrayList<String>', 'true\njava.util.ArrayList', 'true\njava.util.ArrayList<String>', 'false\njava.util.ArrayList'], 1, 'Type arguments are not part of the run-time class.'],
  ['o', `List<String> s = new ArrayList<>();
Object o = s;
System.out.println(o instanceof List<?>);
System.out.println(o instanceof ArrayList);`, ['true\ntrue', 'false\ntrue', 'true\nfalse', 'Compile error'], 0, 'Reifiable forms (List<?>, raw ArrayList) may be used with instanceof.'],
  ['o', `@SuppressWarnings({"rawtypes", "unchecked"})
static void sneak(List l) { l.add(99); }
List<String> words = new ArrayList<>(List.of("a"));
sneak(words);
System.out.println(words.size());
try { String w = words.get(1); } catch (ClassCastException e) { System.out.println("CCE"); }`, ['1\nCCE', '2\nCCE', '2', 'Compile error'], 1, 'The raw method pollutes the list; the inserted cast fails on read.'],
  ['o', `class Node<T> { T v; void set(T x) { v = x; } }
class Str extends Node<String> { @Override void set(String x) { super.set(x.trim()); } }
public class Main {
    public static void main(String[] args) {
        Node<String> n = new Str();
        n.set("  hi  ");
        System.out.println("[" + n.v + "]");
    }
}`, ['[  hi  ]', '[hi]', 'Compile error', '[null]'], 1, 'The call goes through the bridge set(Object) to Str.set(String).'],
  ['o', `class Node<T> { T v; void set(T x) { v = x; } }
class Str extends Node<String> { @Override void set(String x) { super.set(x.trim()); } }
public class Main {
    @SuppressWarnings({"rawtypes", "unchecked"})
    public static void main(String[] args) {
        Node raw = new Str();
        try { raw.set(42); System.out.println("ok"); }
        catch (ClassCastException e) { System.out.println("CCE"); }
    }
}`, ['ok', 'CCE', '42', 'Compile error'], 1, 'The bridge casts its Object argument to String and fails.'],
  ['o', `import java.lang.reflect.*;
class Box<T> { T v; }
class IntBox extends Box<Integer> {}
public class Main {
    public static void main(String[] args) {
        ParameterizedType p = (ParameterizedType) IntBox.class.getGenericSuperclass();
        System.out.println(p.getActualTypeArguments()[0].getTypeName());
    }
}`, ['T', 'java.lang.Object', 'java.lang.Integer', 'Box'], 2, 'The declared superclass Box<Integer> is stored in the Signature attribute.'],
  ['o', `static <T> T[] toArray(T... a) { return a; }
static <T> T[] two(T x, T y) { return toArray(x, y); }
Object[] r = two("a", "b");
System.out.println(r.getClass().getSimpleName() + " " + r.length);`, ['String[] 2', 'Object[] 2', 'ClassCastException', 'Compile error'], 1, 'Inside two, T is erased, so an Object[] is created; assigning to Object[] causes no failure.'],
  ['o', `static <T> T[] toArray(T... a) { return a; }
static <T> T[] two(T x, T y) { return toArray(x, y); }
try {
    String[] r = two("a", "b");
    System.out.println(r.length);
} catch (ClassCastException e) {
    System.out.println("CCE");
}`, ['2', 'CCE', '0', 'Compile error'], 1, 'The caller casts the Object[] to String[] and fails: heap pollution via varargs.'],
  ['o', `String[] arr = List.of("p", "q").toArray(String[]::new);
Object[] objs = List.of("p", "q").toArray();
System.out.println(arr.getClass().getSimpleName() + " " + objs.getClass().getSimpleName());`, ['String[] String[]', 'String[] Object[]', 'Object[] Object[]', 'Compile error'], 1, 'The no-arg toArray always returns Object[].'],
  ['o', `Class<Integer> type = Integer.class;
Object o = 5, s = "x";
System.out.println(type.isInstance(o) + " " + type.isInstance(s) + " " + type.cast(o));`, ['true false 5', 'true true 5', 'false false 5', 'ClassCastException'], 0, 'Class tokens give checked type tests and casts.'],
  ['o', `import java.lang.reflect.Array;
public class Main {
    @SuppressWarnings("unchecked")
    static <T> T[] make(Class<T> t, int n) { return (T[]) Array.newInstance(t, n); }
    public static void main(String[] args) {
        String[] s = make(String.class, 2);
        s[0] = "ok";
        System.out.println(s.getClass().getSimpleName() + " " + s[0] + " " + s[1]);
    }
}`, ['String[] ok null', 'Object[] ok null', 'ClassCastException', 'String[] ok '], 0, 'Array.newInstance creates a real String[] from the class token.'],
  ['o', `static final Map<Class<?>, Object> fav = new HashMap<>();
static <T> void put(Class<T> t, T v) { fav.put(t, t.cast(v)); }
static <T> T get(Class<T> t) { return t.cast(fav.get(t)); }
put(String.class, "x");
put(Integer.class, 7);
int n = get(Integer.class);
System.out.println(get(String.class) + n);`, ['x7', '7x', 'null7', 'Compile error'], 0, 'A typesafe heterogeneous container keyed by class tokens.'],
  ['t', 'What is type erasure and why did Java adopt it?', 'Type erasure is how Java implements generics: the compiler type-checks all generic code, then erases type information. Type variables are replaced by their leftmost bound (Object if unbounded), parameterised types like List<String> become the raw type List, checkcast instructions are inserted where generic values flow into specific types, and bridge methods are generated to preserve overriding.\nJava 5 adopted it for migration compatibility. Millions of lines of code and libraries used raw collections; erasure let generic and non-generic code call each other freely, let libraries be generified without breaking compiled clients, and required no change to the JVM or class-file semantics. The price is that the run time does not know type arguments, which causes the familiar restrictions.'],
  ['t', 'List the restrictions caused by erasure and the workaround for each.', 'You cannot write new T(): pass a Supplier<T> (Order::new) or a Class<T> and call getDeclaredConstructor().newInstance(). You cannot use T.class or instanceof T: keep a Class<T> and use type.isInstance and type.cast. You cannot create generic arrays (new T[n], new List<String>[n]): store Object[] internally and cast, use Array.newInstance(type, n), use List<List<String>>, or toArray(String[]::new).\nYou cannot overload methods whose parameters differ only in type arguments: give them different names. A generic class cannot extend Throwable and you cannot catch a type variable: use non-generic exception classes. Static members cannot use the class’s T. Primitives cannot be type arguments: use wrappers or primitive specialisations.'],
  ['t', 'What is a bridge method? Give an example.', 'When a class extends a generic class or implements a generic interface with a concrete type argument and overrides a method, the override’s erased signature differs from the erased signature of the overridden method. For class Node<T> { void set(T v) } and class IntNode extends Node<Integer> { void set(Integer v) }, Node’s method erases to set(Object) while IntNode declares set(Integer), which by itself would not override it.\njavac therefore generates a synthetic bridge in IntNode: void set(Object v) { set((Integer) v); }. Calls through a Node reference hit the bridge, which casts and delegates, so polymorphism works. Bridges are visible with Method.isBridge(), and they explain ClassCastExceptions when a raw reference passes a wrong type. compareTo(Object) in Comparable implementations is the most common bridge.'],
  ['t', 'If generic types are erased, how can Jackson or Spring know that a field is a List<Order>?', 'Erasure removes type arguments from objects and from method bodies, but the class file keeps Signature attributes describing the generic types of declarations: classes and their superclasses and interfaces, fields, method parameters and return types. Reflection exposes them through getGenericType, getGenericReturnType, getGenericParameterTypes and getGenericSuperclass, which return ParameterizedType objects with the actual type arguments.\nSo a field declared List<Order> items can be inspected and Jackson knows to create Orders. For a standalone value with no declaration, frameworks use a super type token: an anonymous subclass such as new TypeReference<List<Order>>() {} whose declared superclass TypeReference<List<Order>> is recorded in its class file and read back with getGenericSuperclass.'],
  ['t', 'Why are generic arrays not allowed, while arrays of wildcard types are?', 'Arrays are reified and covariant: an array knows its component type at run time and checks every store against it. If you could create a List<String>[], its run-time component type would be the erased List, so the store check would accept any List. Through an Object[] alias you could store a List<Integer>, and a later read expecting a List<String> would fail with a ClassCastException far from the bug, which defeats generics’ guarantee.\nList<?>[] is allowed because List<?> is reifiable: the run-time check “is a List” is exactly the static meaning, so no guarantee is lost. In practice, prefer List<List<String>> over arrays of generic types; inside generic containers, use an Object[] that never escapes.'],
  ['t', 'What is heap pollution, and what are its sources?', 'Heap pollution is the state where a variable of a parameterised type refers to an object that is not of that parameterised type, for example a List<String> variable referring to a list that contains an Integer. The program keeps running until a compiler-inserted cast fails, often far from the cause.\nSources: raw types (passing a List<String> to a method taking a raw List that adds an Integer); unchecked casts such as (List<String>) obj or (T) value; and generic varargs, where the compiler creates an array of an erased type, which unsafe methods can write to or expose (Effective Java’s pickTwo returning an Object[] as T[]). The compiler warns about all three with unchecked or varargs warnings; treating those warnings seriously prevents heap pollution.'],
  ['t', 'Explain @SafeVarargs: what it promises and where it may be used.', 'A generic varargs method such as <T> List<T> of(T... items) makes callers create an array of a non-reifiable type, so javac warns at the declaration and at every call site about possible heap pollution. @SafeVarargs (Java 7) is the author’s promise that the method handles its varargs array safely, which suppresses those warnings.\nThe method is safe when it does not store anything into the varargs array and does not let a reference to the array escape (no returning it, storing it or passing it to untrusted code); reading elements is fine. The annotation is only allowed on methods that cannot be overridden: static methods, final instance methods, constructors, and since Java 9 private instance methods. The compiler does not verify the promise.'],
  ['t', 'What is a reifiable type, and why does it matter?', 'A reifiable type is one whose full type information is available at run time: primitives, non-generic class and interface types, raw types, parameterised types whose arguments are all unbounded wildcards (List<?>, Map<?, ?>), and arrays of reifiable types. List<String>, Map<String, Integer>, List<? extends Number> and type variables are not reifiable because erasure removes their arguments.\nIt matters because operations that need run-time type checks require reifiable types: instanceof, array creation, and catch clauses. That is why o instanceof List<?> compiles but o instanceof List<String> generally does not (Java 16 allows it when provably safe from the static type), why new List<?>[3] is legal and new List<String>[3] is not, and why casts to non-reifiable types are unchecked.'],
  ['t', 'Compare erased generics in Java with reified generics in C#.', 'C# generics are reified: the runtime knows List<int> versus List<string>, so typeof(T), new T() (with a new() constraint), is T checks and arrays of T all work, and value types such as int are stored unboxed in specialised code. This required changing the .NET runtime in 2.0 and introduced new generic collection types alongside the old ones.\nJava’s erasure needed no JVM change, kept full compatibility with existing compiled code, shares one class per generic type, and leaves room for other JVM languages to use their own type systems. The costs are casts in bytecode, boxing for primitives, and the restrictions on new T(), instanceof, arrays and overloads. Project Valhalla is working on value classes and specialised generics to reduce the boxing cost while preserving compatibility.'],
  ['t', 'How do you create instances of T inside a generic class, and which approach do you prefer?', 'Pass the capability in. With a Supplier<T>: class Pool<T> { Pool(Supplier<T> factory) { … } T borrow() { return factory.get(); } }, called as new Pool<>(StringBuilder::new) or with a lambda. This needs no reflection, works with any constructor or factory, is fast and is checked at compile time.\nWith a Class<T>: type.getDeclaredConstructor().newInstance(), which requires an accessible no-arg constructor, throws checked reflective exceptions and is slower, but the same token also gives isInstance, cast and Array.newInstance. Prefer a Supplier for creation; add or use a Class<T> when you also need run-time type checks, casts, arrays or the type’s name.'],
  ['c', 'Factory without new T()', 'Write `class Pool<T>` with constructor `Pool(java.util.function.Supplier<T> factory)`, `T borrow()` that returns a pooled instance if one was released earlier (most recently released first) or else a new one from the factory, `void release(T item)`, and `int created()` counting factory calls.', `class Pool<T> {
    Pool(java.util.function.Supplier<T> factory) { }
    T borrow() { return null; }
    void release(T item) { }
    int created() { return 0; }
}`, `Pool<StringBuilder> p = new Pool<>(StringBuilder::new);
StringBuilder a = p.borrow(), b = p.borrow();
check(a != null && a != b, "two new instances");
checkEq(2, p.created(), "created two");
p.release(a);
check(p.borrow() == a, "reuses released instance");
checkEq(2, p.created(), "no new creation");
check(p.borrow() != a, "pool empty again");
checkEq(3, p.created(), "third creation");`, `class Pool<T> {
    private final java.util.function.Supplier<T> factory;
    private final java.util.Deque<T> free = new java.util.ArrayDeque<>();
    private int created;
    Pool(java.util.function.Supplier<T> factory) { this.factory = factory; }
    T borrow() {
        if (!free.isEmpty()) return free.pop();
        created++;
        return factory.get();
    }
    void release(T item) { free.push(item); }
    int created() { return created; }
}`],
  ['c', 'Typed heterogeneous container', 'Write `class Context` with `<T> void put(Class<T> type, T value)` (must reject a wrong-typed value smuggled in through a raw call by throwing `ClassCastException`), `<T> T get(Class<T> type)` returning the value or null, and `int size()`. Use `Class.cast`, not unchecked casts.', `class Context {
    private final java.util.Map<Class<?>, Object> map = new java.util.HashMap<>();
    <T> void put(Class<T> type, T value) { map.put(type, value); }
    @SuppressWarnings("unchecked")
    <T> T get(Class<T> type) { return (T) map.get(type); }
    int size() { return map.size(); }
}`, `Context c = new Context();
c.put(String.class, "ann");
c.put(Integer.class, 31);
String s = c.get(String.class);
int n = c.get(Integer.class);
checkEq("ann", s, "string");
checkEq(31, n, "integer");
checkEq(null, c.get(Double.class), "absent");
checkEq(2, c.size(), "size");
boolean cce = false;
try {
    @SuppressWarnings({"rawtypes", "unchecked"}) Class raw = Integer.class;
    c.put(raw, "not an int");
} catch (ClassCastException e) { cce = true; }
check(cce, "raw put of wrong type must throw ClassCastException");`, `class Context {
    private final java.util.Map<Class<?>, Object> map = new java.util.HashMap<>();
    <T> void put(Class<T> type, T value) { map.put(type, type.cast(value)); }
    <T> T get(Class<T> type) { return type.cast(map.get(type)); }
    int size() { return map.size(); }
}`],
  ['c', 'Generic growable array', 'Write `class Vec<T>` backed by an `Object[]` (initial capacity 2, doubling when full) with `void add(T x)`, `T get(int i)` (throw `IndexOutOfBoundsException` for bad indices), `int size()`, and `T[] toArray(java.util.function.IntFunction<T[]> gen)` returning a correctly typed array (like `list.toArray(String[]::new)`).', `class Vec<T> {
    private Object[] data = new Object[2];
    private int size;
    void add(T x) { data[size++] = x; }
    @SuppressWarnings("unchecked")
    T get(int i) { return (T) data[i]; }
    int size() { return size; }
    T[] toArray(java.util.function.IntFunction<T[]> gen) { return gen.apply(0); }
}`, `Vec<String> v = new Vec<>();
for (String s : List.of("a", "b", "c", "d", "e")) v.add(s);
checkEq(5, v.size(), "size after growth");
checkEq("e", v.get(4), "get last");
String[] arr = v.toArray(String[]::new);
checkEq("String[]", arr.getClass().getSimpleName(), "typed array");
checkEq(List.of("a", "b", "c", "d", "e"), Arrays.asList(arr), "contents");
boolean ioobe = false;
try { v.get(5); } catch (IndexOutOfBoundsException e) { ioobe = true; }
check(ioobe, "index 5 must throw");`, `class Vec<T> {
    private Object[] data = new Object[2];
    private int size;
    void add(T x) {
        if (size == data.length) data = java.util.Arrays.copyOf(data, size * 2);
        data[size++] = x;
    }
    @SuppressWarnings("unchecked")
    T get(int i) {
        java.util.Objects.checkIndex(i, size);
        return (T) data[i];
    }
    int size() { return size; }
    T[] toArray(java.util.function.IntFunction<T[]> gen) {
        T[] out = gen.apply(size);
        for (int i = 0; i < size; i++) out[i] = get(i);
        return out;
    }
}`],
],
'generics-in-frameworks': [
  ['m', 'What does `mapper.readValue(json, List.class)` return for a JSON array of order objects?', ['A List<Order>', 'An exception', 'An empty list', 'A List of LinkedHashMap'], 3, 'Without element type information Jackson builds maps.'],
  ['m', 'Why can’t you write `List<Order>.class`?', ['List is an interface', 'Order is a record', 'It needs a diamond', 'Class literals exist only for erased (reifiable) types'], 3, 'There is one List class at run time.'],
  ['m', 'Which reflection type describes `Map<String, Integer>`?', ['Class', 'TypeVariable', 'ParameterizedType', 'WildcardType'], 2, 'Its raw type is Map and its actual type arguments are String and Integer.'],
  ['m', 'Which reflection type describes an unresolved `T`?', ['TypeVariable', 'Class', 'GenericArrayType', 'ParameterizedType'], 0, 'TypeVariable carries a name and bounds, but no concrete class.'],
  ['m', 'What does `getGenericSuperclass()` of `class OrderDao extends BaseDao<Order>` return?', ['BaseDao.class', 'Object.class', 'Order.class', 'A ParameterizedType BaseDao<Order>'], 3, 'The declared superclass with its type arguments is kept in the Signature attribute.'],
  ['m', 'What is a super type token?', ['A security token', 'A JWT claim', 'An anonymous subclass of a generic abstract class that records a full generic type in its superclass', 'A Class<?> key'], 2, 'Neal Gafter’s technique behind TypeReference and ParameterizedTypeReference.'],
  ['m', 'Why is Jackson’s `TypeReference` abstract?', ['For performance', 'Because it has abstract methods', 'For serialization', 'To force callers to create a subclass with {}, which is what preserves the type'], 3, 'A plain instance would have no generic superclass to read.'],
  ['m', 'How do you read a JSON array into `List<Order>` with Jackson?', ['readValue(json, List<Order>.class)', 'readValue(json, Order[].class) cast to List', 'readValue(json, new TypeReference<List<Order>>() {})', 'readValue(json, Object.class)'], 2, 'Order[].class also works for arrays, but the token gives a List directly.'],
  ['m', 'Which Jackson API builds a type when the element class is known only at run time?', ['TypeReference<List<T>>', 'Class.forName("List<Order>")', 'ObjectMapper.listOf(type)', 'mapper.getTypeFactory().constructCollectionType(List.class, elementClass)'], 3, 'A TypeReference with a type variable would capture the variable.'],
  ['m', 'Which Spring class is the super type token for HTTP clients?', ['ResolvableType', 'TypeDescriptor', 'ParameterizedTypeReference', 'GenericTypeResolver'], 2, 'Used with RestTemplate.exchange, RestClient.body and WebClient.bodyToMono.'],
  ['m', 'How does Spring Data know that `OrderRepository extends JpaRepository<Order, Long>` manages Orders with Long ids?', ['From annotations only', 'From the table name', 'From method names', 'By reflecting on the interface’s generic super-interfaces'], 3, 'The declaration is the configuration; ResolvableType resolves T and ID.'],
  ['m', 'What does `findById` return in `CrudRepository<T, ID>`?', ['Optional<T>', 'T', 'List<T>', 'ID'], 0, 'Optional<T> findById(ID id).'],
  ['m', 'What does a `TypeReference<List<T>>` written inside `<T> List<T> load(String json)` capture?', ['The caller’s concrete type', 'List<Object> exactly', 'List with a TypeVariable T, so Jackson builds maps', 'It does not compile'], 2, 'Type tokens must name concrete types at the point they are written.'],
  ['m', 'Why can frameworks usually not read generic types from a lambda?', ['Lambdas are final', 'Lambdas are serialised', 'They can always read them', 'A lambda’s class carries no generic signature for its functional interface'], 3, 'Anonymous classes or method references in typed contexts are needed when frameworks must see types.'],
  ['m', 'What is a problem with calling `getClass().getGenericSuperclass()` on a CGLIB proxy?', ['It returns the proxied user class instead of its generic parent', 'It throws', 'It returns null', 'No problem'], 0, 'Frameworks unwrap proxies (ClassUtils.getUserClass) before resolving generics.'],
  ['m', 'Since Spring 4, what does `@Autowired Repository<Order, Long> repo` do when several repositories exist?', ['Fails: ambiguous', 'Injects the first bean', 'Uses the generic type as a qualifier and injects the matching bean', 'Injects a proxy of all of them'], 2, 'Generic types act as implicit qualifiers.'],
  ['m', 'How should you convert a `Page<Order>` into a `Page<OrderDto>`?', ['Unwrap content, map, build a new PageImpl by hand', 'Cast it', 'Serialise and deserialise', 'page.map(OrderDto::from)'], 3, 'map keeps the page number, size and totals.'],
  ['m', 'Which signature should a generic wrapper’s `map` have?', ['<U> Page<U> map(Function<T, U> f)', '<U> Page<U> map(Function<? super T, ? extends U> f)', 'Page<?> map(Function<?, ?> f)', 'Page<T> map(Function<T, T> f)'], 1, 'PECS: the function consumes T and produces U.'],
  ['m', 'When does a self-resolving `BaseDao<T>` constructor fail to find a concrete class?', ['When the subclass is final', 'When the subclass is itself generic, e.g. class CachedDao<T> extends BaseDao<T>', 'When T is a record', 'Never'], 1, 'The actual type argument is then a TypeVariable.'],
  ['m', 'Which statement is true about generic types at run time?', ['Instances remember their type arguments', 'Type arguments written in declarations (fields, signatures, superclasses) are readable; those of instances are not', 'Nothing generic survives', 'Only annotations survive'], 1, 'That is the rule every framework technique builds on.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;
abstract class Ref<T> {
    final Type type;
    Ref() { type = ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Ref<Map<String, Integer>>() {}.type);
    }
}`, ['java.util.Map', 'java.util.Map<java.lang.String, java.lang.Integer>', 'T', 'Map<String, Integer>'], 1, 'The anonymous subclass records the full parameterised type.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;
abstract class Ref<T> {
    final Type type;
    Ref() { type = ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }
}
public class Main {
    public static void main(String[] args) {
        Type t = new Ref<List<String>>() {}.type;
        ParameterizedType p = (ParameterizedType) t;
        System.out.println(p.getRawType() + " | " + p.getActualTypeArguments()[0]);
    }
}`, ['interface java.util.List | class java.lang.String', 'java.util.List | java.lang.String', 'List | String', 'class java.util.List | String'], 0, 'getRawType is the List Class (printed as interface …); the argument is the String Class.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;
abstract class Ref<T> {
    final Type type;
    Ref() { type = ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }
}
public class Main {
    static <T> Type inside() { return new Ref<T>() {}.type; }
    public static void main(String[] args) {
        Type t = inside();
        System.out.println(t + " " + (t instanceof TypeVariable) + " " + (t instanceof Class));
    }
}`, ['java.lang.Object false true', 'T true false', 'String false true', 'Compile error'], 1, 'Inside a generic method the token captures the type variable, not a class.'],
  ['o', `import java.lang.reflect.*;
class BaseDao<T> {
    final Class<?> type;
    BaseDao() { type = (Class<?>) ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }
}
class OrderDao extends BaseDao<StringBuilder> {}
public class Main {
    public static void main(String[] args) {
        System.out.println(new OrderDao().type.getSimpleName());
    }
}`, ['T', 'Object', 'StringBuilder', 'BaseDao'], 2, 'The subclass declaration fixes T, and the base constructor reads it.'],
  ['o', `import java.lang.reflect.*;
class BaseDao<T> {
    final Type arg;
    BaseDao() {
        Type sup = getClass().getGenericSuperclass();
        arg = sup instanceof ParameterizedType p ? p.getActualTypeArguments()[0] : sup;
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new BaseDao<String>().arg);
    }
}`, ['class java.lang.String', 'T', 'class java.lang.Object', 'Compile error'], 2, 'A plain instance of BaseDao has Object as its superclass: nothing was captured.'],
  ['o', `import java.util.*;
class Holder { List<Integer> nums; Map<String, List<Long>> index; }
public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println(Holder.class.getDeclaredField("nums").getGenericType());
        System.out.println(Holder.class.getDeclaredField("index").getType().getSimpleName());
    }
}`, ['java.util.List<java.lang.Integer>\nMap', 'java.util.List\nMap', 'List<Integer>\nMap<String, List<Long>>', 'java.util.List<java.lang.Integer>\njava.util.Map<java.lang.String, java.util.List<java.lang.Long>>'], 0, 'getGenericType keeps the arguments; getType returns the erased Class.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;
interface Repo<T, ID> {}
interface OrderRepo extends Repo<StringBuilder, Long> {}
public class Main {
    public static void main(String[] args) {
        ParameterizedType p = (ParameterizedType) OrderRepo.class.getGenericInterfaces()[0];
        Type[] a = p.getActualTypeArguments();
        System.out.println(((Class<?>) a[0]).getSimpleName() + " " + ((Class<?>) a[1]).getSimpleName());
    }
}`, ['T ID', 'StringBuilder Long', 'Object Object', 'Repo OrderRepo'], 1, 'This is how Spring Data finds the entity and id types of a repository interface.'],
  ['o', `import java.util.*;
import java.util.function.Function;
record Page<T>(List<T> content, int page, long total) {
    <U> Page<U> map(Function<? super T, ? extends U> f) {
        List<U> out = new ArrayList<>();
        for (T t : content) out.add(f.apply(t));
        return new Page<>(out, page, total);
    }
}
public class Main {
    public static void main(String[] args) {
        Page<String> p = new Page<>(List.of("ab", "cde"), 2, 40);
        System.out.println(p.map(String::length));
    }
}`, ['Page[content=[ab, cde], page=2, total=40]', 'Page[content=[2, 3], page=2, total=40]', 'Page[content=[2, 3], page=0, total=2]', 'Compile error'], 1, 'map transforms the content and keeps the metadata.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;
class C { List<? extends Number> xs; }
public class Main {
    public static void main(String[] args) throws Exception {
        ParameterizedType p = (ParameterizedType) C.class.getDeclaredField("xs").getGenericType();
        WildcardType w = (WildcardType) p.getActualTypeArguments()[0];
        System.out.println(w + " upper=" + w.getUpperBounds()[0]);
    }
}`, ['? extends java.lang.Number upper=class java.lang.Number', '? upper=class java.lang.Object', 'Number upper=Number', 'Compile error'], 0, 'Wildcards appear as WildcardType with their bounds.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;
class C { <T> T first(List<T> xs) { return xs.get(0); } }
public class Main {
    public static void main(String[] args) throws Exception {
        Method m = C.class.getDeclaredMethod("first", List.class);
        System.out.println(m.getGenericReturnType() + " " + m.getReturnType().getSimpleName());
    }
}`, ['T Object', 'Object Object', 'T T', 'List T'], 0, 'The generic return type is the variable T; the erased return type is Object.'],
  ['o', `import java.util.*;
interface Repo<T, ID> { Optional<T> findById(ID id); }
class MemRepo implements Repo<String, Integer> {
    Map<Integer, String> m = new HashMap<>(Map.of(1, "pen"));
    public Optional<String> findById(Integer id) { return Optional.ofNullable(m.get(id)); }
}
public class Main {
    public static void main(String[] args) {
        Repo<String, Integer> r = new MemRepo();
        System.out.println(r.findById(1).map(String::toUpperCase).orElse("-") + r.findById(2).orElse("-"));
    }
}`, ['PEN-', 'pen-', 'PENnull', 'Compile error'], 0, 'Typed by the implemented interface; missing ids give an empty Optional.'],
  ['o', `import java.lang.reflect.*;
import java.util.function.*;
public class Main {
    public static void main(String[] args) {
        Function<String, Integer> lambda = String::length;
        Function<String, Integer> anon = new Function<>() { public Integer apply(String s) { return s.length(); } };
        System.out.println(lambda.getClass().getGenericInterfaces()[0] instanceof ParameterizedType);
        System.out.println(anon.getClass().getGenericInterfaces()[0]);
    }
}`, ['true\njava.util.function.Function<java.lang.String, java.lang.Integer>', 'false\njava.util.function.Function<java.lang.String, java.lang.Integer>', 'false\ninterface java.util.function.Function', 'true\ninterface java.util.function.Function'], 1, 'Lambda classes implement the raw interface; an anonymous class records its type arguments.'],
  ['t', 'Explain how a super type token works and why it needs an anonymous subclass.', 'A super type token is an abstract generic class, such as TypeReference<T>, whose constructor calls getClass().getGenericSuperclass(), casts the result to ParameterizedType and stores getActualTypeArguments()[0]. Callers write new TypeReference<List<Order>>() {}: the braces create an anonymous subclass whose declared superclass is TypeReference<List<Order>>.\nErasure removes type arguments from instances and method bodies, but the class file of every class keeps its generic superclass in the Signature attribute. So the anonymous subclass is a declaration that carries List<Order>, and reflection recovers it at run time. Without the subclass, the object would be a plain TypeReference whose superclass is Object, and the type would be lost; making the class abstract forces callers to add the braces.'],
  ['t', 'How do you deserialise generic types with Jackson, both when the type is known in source and when it is known only at run time?', 'When the full type is known in source, use a TypeReference: mapper.readValue(json, new TypeReference<List<Order>>() {}) or new TypeReference<Map<String, List<Order>>>() {}. Fields of beans need nothing special, because Jackson reads their declared generic types.\nWhen the element type is only known at run time, for example a generic helper receiving Class<T> elementType, build a JavaType: mapper.getTypeFactory().constructCollectionType(List.class, elementType), constructMapType(Map.class, String.class, elementType) or constructParametricType(Page.class, elementType), and pass it to readValue. Writing new TypeReference<List<T>>() {} inside the generic method would capture the type variable T and produce maps.'],
  ['t', 'How does Spring Data JPA create a working repository from just an interface?', 'At startup Spring Data scans for interfaces extending Repository. For interface OrderRepository extends JpaRepository<Order, Long>, it reflects on the generic super-interfaces (via ResolvableType) to resolve T = Order and ID = Long, then reads Order’s JPA metadata from the EntityManager’s metamodel.\nIt creates a JDK dynamic proxy implementing OrderRepository. Inherited CRUD methods delegate to a SimpleJpaRepository<Order, Long>; derived query methods such as findByStatus are parsed from the method name against Order’s properties into JPQL; @Query methods use the given query. Because the interface declaration fixes the type arguments, every inherited method is statically typed for Order and Long, so wrong types fail at compile time.'],
  ['t', 'What is ParameterizedTypeReference and when do you need it?', 'ParameterizedTypeReference<T> is Spring’s super type token in org.springframework.core. Spring’s HTTP clients pick a message converter and target type from the requested response type; for a non-generic type you pass Order.class, but for List<Order>, Page<Order> or Map<String, Order> there is no class literal.\nYou write new ParameterizedTypeReference<List<Order>>() {} and pass it to RestTemplate.exchange(…), RestClient’s retrieve().body(…), or WebClient’s bodyToMono(…). The anonymous subclass preserves the full type. With declarative HTTP interfaces (@HttpExchange, @GetExchange), the method’s generic return type already carries the information, so no token is needed.'],
  ['t', 'List common pitfalls when frameworks rely on generic type information.', 'Tokens created with type variables, such as new TypeReference<List<T>>() {} inside a generic method, capture a TypeVariable instead of a concrete type, so deserialisation silently yields maps. Lambdas do not record the type arguments of their functional interface, so frameworks cannot infer types from lambda instances. Proxies (CGLIB, ByteBuddy) are subclasses, so reflection on proxy.getClass() must first unwrap to the user class.\nSelf-resolving base classes only work for direct concrete subclasses; generic or deeper hierarchies need a walk or explicit Class<T>. Raw generic injection points like @Autowired Repository repo match too many beans. And plain generic instances, for example a generic event new EntityCreated<Order>(…), lose their argument unless the class implements ResolvableTypeProvider or a concrete subclass is used.'],
  ['t', 'How can a generic base class discover its own type argument, and what are the limitations?', 'In the base constructor, call getClass().getGenericSuperclass(): for class OrderDao extends BaseDao<Order>, getClass() is OrderDao and its generic superclass is BaseDao<Order>, so getActualTypeArguments()[0] is Order.class. The base can then use it for em.find(type, id), query building or logging without subclasses passing anything.\nLimitations: it fails if the base is instantiated directly (new BaseDao<Order>() has superclass Object), if the immediate subclass is itself generic (the argument is a TypeVariable), and needs extra work for deeper hierarchies (walk up and resolve variables) and proxies. Passing Class<T> to the constructor avoids all of that at the cost of a little repetition; many libraries support both.'],
  ['t', 'Why do generic wrappers like Page<T> and ResponseEntity<T> offer a map method, and how should it be declared?', 'A wrapper carries metadata alongside its content: Page has page number, size and total count; ResponseEntity has status and headers; Optional and Mono have presence or asynchronous completion. Converting the content, for example entities to DTOs, should not lose that metadata or require rebuilding the wrapper by hand, so the wrapper provides map, returning a new wrapper of the converted type with the same metadata.\nFollowing PECS, it is declared <U> Page<U> map(Function<? super T, ? extends U> converter): the function consumes Ts and produces Us, so reusable functions on supertypes work and results may be subtypes. Typical use: Page<OrderDto> dtos = repo.findAll(pageable).map(OrderDto::from).'],
  ['t', 'How does Spring use generic types as configuration beyond repositories?', 'Spring reads type arguments from class and interface declarations in many places. ApplicationListener<OrderCreated> implementations receive only OrderCreated events. Converter<String, Money> implementations are registered for exactly that source and target pair. Injection points such as @Autowired Repository<Order, Long> or List<Validator<Order>> use generic types as qualifiers, selecting only matching beans (since Spring 4).\n@EventListener methods with a generic parameter like EntityCreated<Order> match only if the event’s type argument can be resolved, which requires a concrete subclass or implementing ResolvableTypeProvider. The common principle: type information written in declarations is available to the framework; information that exists only on instances is erased.'],
  ['t', 'When are generic base classes a good idea in application code, and when should you prefer composition?', 'Generic bases pay off for truly uniform infrastructure: repositories, CRUD controllers for admin back-offices, paging wrappers, mappers and HTTP client helpers, where dozens of types share identical behaviour and the generic code rarely needs special cases. Spring Data shows that model working well.\nFor domain services, behaviour diverges quickly: pricing for orders, privacy rules for customers. A generic BaseService<T> then accumulates instanceof branches or hook methods, and changes ripple across all entities. Prefer specific services that compose generic infrastructure (OrderService has an OrderRepository and a Mapper), keeping type tokens and reflection inside infrastructure code and business logic explicit.'],
  ['t', 'Describe the java.lang.reflect.Type hierarchy and when a framework meets each kind.', 'Type is the common interface for everything reflection can say about a generic type. Class represents plain and raw types and arrays of them (String, int[], List). ParameterizedType represents a generic type with arguments, such as Map<String, List<Order>>, exposing getRawType and getActualTypeArguments, which may themselves be any Type. TypeVariable represents an unresolved T with its name and bounds. WildcardType represents ? extends X or ? super Y with upper and lower bounds. GenericArrayType represents T[] or List<String>[].\nA serializer walking a field declared Map<String, List<Order>> receives a ParameterizedType and recurses into its arguments until it reaches Classes it can instantiate. A TypeVariable must be resolved against a concrete subclass (Spring’s ResolvableType and Jackson’s TypeFactory do this), otherwise the framework falls back to Object or fails.'],
  ['c', 'Your own type token', 'Write `abstract class TypeToken<T>` with a `protected TypeToken()` constructor that stores the captured type in `final java.lang.reflect.Type type` and throws `IllegalStateException("missing type argument")` if the generic superclass is not a `ParameterizedType`. Add `java.lang.reflect.Type type()` and `Class<?> rawType()` (the Class itself, or the raw type of a ParameterizedType).', `abstract class TypeToken<T> {
    final java.lang.reflect.Type type = Object.class;
    protected TypeToken() { }
    java.lang.reflect.Type type() { return type; }
    Class<?> rawType() { return Object.class; }
}`, `TypeToken<List<String>> t = new TypeToken<List<String>>() {};
checkEq("java.util.List<java.lang.String>", t.type().getTypeName(), "full type");
checkEq(List.class, t.rawType(), "raw of parameterised");
checkEq(Integer.class, new TypeToken<Integer>() {}.rawType(), "plain class");
checkEq("java.util.Map<java.lang.String, java.lang.Integer>", new TypeToken<Map<String, Integer>>() {}.type().getTypeName(), "map");`, `abstract class TypeToken<T> {
    final java.lang.reflect.Type type;
    protected TypeToken() {
        java.lang.reflect.Type sup = getClass().getGenericSuperclass();
        if (!(sup instanceof java.lang.reflect.ParameterizedType p)) throw new IllegalStateException("missing type argument");
        type = p.getActualTypeArguments()[0];
    }
    java.lang.reflect.Type type() { return type; }
    Class<?> rawType() {
        if (type instanceof Class<?> c) return c;
        if (type instanceof java.lang.reflect.ParameterizedType p) return (Class<?>) p.getRawType();
        throw new IllegalStateException("not a concrete type: " + type);
    }
}`],
  ['c', 'Self-resolving repository', 'Write `abstract class MemRepo<T, ID>` with a `Class<?> entityType` resolved in the constructor from the generic superclass, `T save(ID id, T entity)`, `java.util.Optional<T> find(ID id)` and `int count()`. Tests declare `class Names extends MemRepo<String, Integer> {}`-style subclasses.', `abstract class MemRepo<T, ID> {
    Class<?> entityType = Object.class;
    T save(ID id, T entity) { return entity; }
    java.util.Optional<T> find(ID id) { return java.util.Optional.empty(); }
    int count() { return 0; }
}`, `class Names extends MemRepo<String, Integer> {}
class Builders extends MemRepo<StringBuilder, Long> {}
Names n = new Names();
checkEq(String.class, n.entityType, "entity type String");
checkEq(StringBuilder.class, new Builders().entityType, "entity type StringBuilder");
n.save(1, "ann"); n.save(2, "bo"); n.save(1, "cy");
checkEq(2, n.count(), "count");
checkEq("cy", n.find(1).orElse("-"), "overwritten");
checkEq("-", n.find(9).orElse("-"), "missing");`, `abstract class MemRepo<T, ID> {
    final Class<?> entityType;
    private final java.util.Map<ID, T> store = new java.util.HashMap<>();
    protected MemRepo() {
        java.lang.reflect.ParameterizedType p = (java.lang.reflect.ParameterizedType) getClass().getGenericSuperclass();
        entityType = (Class<?>) p.getActualTypeArguments()[0];
    }
    T save(ID id, T entity) { store.put(id, entity); return entity; }
    java.util.Optional<T> find(ID id) { return java.util.Optional.ofNullable(store.get(id)); }
    int count() { return store.size(); }
}`],
  ['c', 'Page with map', 'Write `record Page<T>(java.util.List<T> content, int page, int size, long total)` with `<U> Page<U> map(java.util.function.Function<? super T, ? extends U> f)` keeping the metadata, `boolean hasNext()` (true if (page + 1) * size < total) and a static `static <T> Page<T> of(java.util.List<T> all, int page, int size)` that slices `all` (page counted from 0; total = all.size()).', `record Page<T>(java.util.List<T> content, int page, int size, long total) {
    <U> Page<U> map(java.util.function.Function<? super T, ? extends U> f) { return null; }
    boolean hasNext() { return false; }
    static <T> Page<T> of(java.util.List<T> all, int page, int size) { return new Page<>(all, page, size, all.size()); }
}`, `List<String> all = List.of("a", "bb", "ccc", "dddd", "eeeee");
Page<String> p0 = Page.of(all, 0, 2);
checkEq(List.of("a", "bb"), p0.content(), "first page");
check(p0.hasNext(), "has next");
Page<String> p2 = Page.of(all, 2, 2);
checkEq(List.of("eeeee"), p2.content(), "last page");
check(!p2.hasNext(), "no next");
Page<Integer> lens = Page.of(all, 1, 2).map(String::length);
checkEq(List.of(3, 4), lens.content(), "mapped content");
checkEq(1, lens.page(), "page kept");
checkEq(5L, lens.total(), "total kept");
checkEq(0, Page.of(all, 5, 2).content().size(), "beyond end is empty");`, `record Page<T>(java.util.List<T> content, int page, int size, long total) {
    <U> Page<U> map(java.util.function.Function<? super T, ? extends U> f) {
        java.util.List<U> out = new java.util.ArrayList<>();
        for (T t : content) out.add(f.apply(t));
        return new Page<>(out, page, size, total);
    }
    boolean hasNext() { return (long) (page + 1) * size < total; }
    static <T> Page<T> of(java.util.List<T> all, int page, int size) {
        int from = Math.min(page * size, all.size());
        int to = Math.min(from + size, all.size());
        return new Page<>(new java.util.ArrayList<>(all.subList(from, to)), page, size, all.size());
    }
}`],
],
};
