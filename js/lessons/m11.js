import { lesson } from '../mk.js';
export default {
'generics-basics': lesson({
  min: 22,
  learn: ['Explain what generics (Java 5) buy you: type errors at compile time instead of `ClassCastException` at run time', 'Write generic classes, interfaces, records and methods, and name type parameters conventionally', 'Describe how javac infers type arguments: from arguments, from the target type, and with the diamond (7, 9)', 'Recognise raw types, why they still compile, and why new code must avoid them', 'Know the limits: no primitives as type arguments, no type parameters in static context, one class for all parameterisations', 'Decide when something deserves to be generic'],
  met: ['Type params', 'Casts', 'Errors'],
  boxes: [['src', 'Box<T> source', 'code', 'type parameter T'], ['use', 'Box<String>', 'key', 'type argument'], ['javac', 'javac', 'shield', 'checks + inserts casts'], ['cls', 'Box.class', 'layers', 'one class at run time']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE CLASS, MANY PARAMETERISATIONS', c: ['Box<String> b1 → Box#1 { value="hi" }', 'Box<Integer> b2 → Box#2 { value=42 }', 'b1.getClass() == b2.getClass() == Box.class'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why did Java 5 add `<T>` when `List` of `Object` already held anything?',
      p: ['Before Java 5, `List names = new ArrayList(); names.add("Ann"); String s = (String) names.get(0);` was how collections worked. Nothing stopped `names.add(42)`, and the mistake surfaced as a `ClassCastException` at the cast, possibly in a different class written by someone else, long after the bad `add`. Every read needed a cast, and every cast was a small bet.',
        'Generics move the check to the compiler. With `List<String> names`, `names.add(42)` does not compile and `names.get(0)` already has type `String`, so the cast disappears from your code. javac still inserts the cast into the bytecode, but it can prove it will succeed. This lesson covers the syntax and inference rules; the next ones cover bounds, wildcards and what erasure leaves at run time.'],
      c: ['key', 'Generics turn “wrong type in a collection” from a run-time ClassCastException into a compile-time error.'], on: ['src', 'javac'], bad: ['cls'], note: 'List names = new ArrayList(); names.add(42); String s = (String) names.get(0);   // CCE at run time', m: ['1', '1 per read', 'run time'] },
    { tag: 'THEORY', n: 'Vocabulary', h: 'Theory: type parameters, type arguments, parameterised types',
      p: ['In `class Box<T> { T value; }`, `T` is a **type parameter**: a placeholder declared by the class. In `Box<String>`, `String` is a **type argument**, and `Box<String>` is a **parameterised type**. `Box` alone, with no angle brackets, is the **raw type**. A generic type may declare several parameters: `Map<K, V>`, `Function<T, R>`, `BiFunction<T, U, R>`.',
        'Conventions keep code readable: `T` for a general type, `E` for element (collections), `K` and `V` for key and value, `R` for result, `N` for number, and `S`, `U` for second and third types. Type arguments must be **reference types**: classes, interfaces, arrays, other parameterised types or type variables, never `int` or `double`. A type parameter is in scope throughout the class body except static members.'],
      c: ['tip', 'Single upper-case letters are convention, not syntax: they make type variables instantly distinguishable from classes.'], on: ['src', 'use'], o: { mem: { c: ['class Box<T>        // T = type parameter', 'Box<String>         // String = type argument; Box<String> = parameterised type', 'Box                 // raw type (legacy)'], hl: [1] } }, note: 'class Pair<K, V> { K key; V value; }   ·   Pair<String, Integer> p;', m: ['1', '0', '—'] },
    { tag: 'CONCEPT', n: 'Generic class', h: 'A generic class: write it once, use it with any reference type',
      p: ['`class Box<T> { private T value; Box(T value) { this.value = value; } T get() { return value; } void set(T v) { value = v; } }`. Inside the class, `T` behaves like an unknown reference type: you can store it, return it, pass it on, compare it with `==`, and call `Object` methods on it (`equals`, `hashCode`, `toString`), but nothing else, because the compiler knows nothing more about it.',
        'Each use site picks the argument: `Box<String> b = new Box<>("hi"); String s = b.get();` needs no cast, and `b.set(42)` is a compile error. Java 16 records can be generic too: `record Pair<A, B>(A first, B second) {}` gives accessors typed `A` and `B`. Interfaces work the same way, and a class implementing one either fixes the argument (`class ByName implements Comparator<Person>`) or stays generic (`class Wrapper<T> implements Supplier<T>`).'],
      c: ['key', 'Inside the generic class, T only has Object’s methods; bounds (next lesson) add more.'], on: ['src', 'use'], f: [['src', 'use', 'good', 'T := String']], o: { mem: { c: ['Box<String> b = new Box<>("hi")', 'String s = b.get();   // no cast in source', 'b.set(42);   // error: incompatible types: int cannot be converted to String'], hl: [2] } }, note: 'record Pair<A, B>(A first, B second) {}   // generic record (Java 16)', m: ['1', '0', 'compile'] },
    { tag: 'CONCEPT', n: 'Generic methods', h: 'Generic methods declare their own type parameters before the return type',
      p: ['A method can be generic even in a non-generic class: `static <T> T firstOrDefault(List<T> list, T dflt) { return list.isEmpty() ? dflt : list.get(0); }`. The `<T>` before the return type declares the method’s type parameter; it is scoped to that one method. Static utility classes such as `Collections`, `Arrays`, `Objects` and `Optional.of` are full of them.',
        'Generic methods are how static factories work: `List.of(…)`, `Map.entry(k, v)`, `Comparator.comparing(…)`. Instance methods can also be generic, and can use both the class’s parameter and their own: `class Box<T> { <R> Box<R> map(Function<T, R> f) { return new Box<>(f.apply(value)); } }`. When inference fails, supply a **type witness**: `Collections.<String>emptyList()` or `this.<Integer>convert(x)`.'],
      c: ['tip', 'The type parameter list goes after modifiers and before the return type: `public static <T> List<T> repeat(T x, int n)`.'], on: ['src'], o: { mem: { c: ['static <T> T firstOrDefault(List<T> list, T dflt)', 'firstOrDefault(List.of("a"), "z")   → T = String', 'Collections.<String>emptyList()   // explicit type witness'], hl: [1] } }, note: '<R> Box<R> map(Function<T, R> f) { return new Box<>(f.apply(value)); }', m: ['2', '0', '—'] },
    { tag: 'THEORY', n: 'Inference', h: 'Theory: inference from arguments, from the target type, and the diamond',
      p: ['javac infers type arguments so you rarely write them. **From arguments**: `firstOrDefault(List.of(1, 2), 0)` gives `T = Integer`. **From the target type** (much stronger since Java 8): in `List<String> empty = Collections.emptyList();` there are no arguments, so the assignment target decides `T = String`; the same works for method arguments and return statements, which is what makes lambdas and streams usable.',
        'The **diamond** `<>` (Java 7) infers a constructor’s arguments: `Map<String, List<Integer>> m = new HashMap<>();`. Java 9 allowed it on anonymous classes when the inferred type is denotable. Beware `var` with a diamond: `var list = new ArrayList<>();` has no target to infer from, so it becomes `ArrayList<Object>`. With `var`, write the arguments on the right: `var list = new ArrayList<String>();`.'],
      c: ['warn', '`var x = new ArrayList<>()` infers ArrayList<Object>: put the type argument on the right when using var.'], on: ['javac'], v: 'Java 7: diamond', o: { mem: { c: ['firstOrDefault(List.of(1, 2), 0)   → T = Integer (arguments)', 'List<String> e = Collections.emptyList()   → T = String (target)', 'var l = new ArrayList<>()   → ArrayList<Object>'], hl: [2] } }, note: 'Map<String, List<Integer>> m = new HashMap<>();   // diamond', m: ['3', '0', '—'] },
    { tag: 'PROBLEM', n: 'Raw types', h: 'Problem: raw types switch the checks off',
      p: ['A **raw type** is a generic type used without arguments: `List`, `Map`, `Box`. It exists only so that pre-2004 code still compiles. Using it turns off generic checking for that expression: `List raw = new ArrayList(); raw.add(1);` compiles with an “unchecked” warning, and assigning `List<String> strs = raw;` compiles too. The `ClassCastException` then appears at `String s = strs.get(0)`, the line that looks safest.',
        'That deferred failure is called **heap pollution**: a variable of type `List<String>` refers to a list containing an `Integer`. Rules: never write raw types in new code, treat every “unchecked” warning as a potential bug (`-Xlint:unchecked` shows details), and know the three different meanings: `List` (raw, unchecked), `List<Object>` (a list that may hold anything, type-checked) and `List<?>` (a list of some unknown type, read-only in practice).'],
      c: ['warn', 'Raw types compile with only a warning, and the ClassCastException lands on a line with no visible cast.'], bad: ['cls', 'use'], on: ['javac'], o: { mem: { c: ['List raw = new ArrayList(); raw.add(1);   // unchecked warning', 'List<String> strs = raw;   // compiles: heap pollution', 'String s = strs.get(0);   // ClassCastException here'], hl: [2] } }, note: 'javac -Xlint:unchecked → warning: [unchecked] unchecked call to add(E) as a member of the raw type List', m: ['1', 'hidden', 'run time'] },
    { tag: 'CONCEPT', n: 'Invariance', h: 'A `List<Integer>` is not a `List<Number>`',
      p: ['`Integer` is a subtype of `Number`, but `List<Integer>` is **not** a subtype of `List<Number>`: generic types are **invariant**. If it were allowed, `List<Number> nums = ints; nums.add(3.14);` would put a `Double` into a list of integers. The compiler rejects the first line, so the second can never happen.',
        'Arrays made the opposite choice in Java 1.0: `Integer[]` **is** a subtype of `Number[]` (covariant), so `Number[] nums = new Integer[1]; nums[0] = 3.14;` compiles and fails at run time with `ArrayStoreException`, because arrays check element types on every store. Generics chose compile-time safety instead. When you do need “a list of Number or any subtype”, you use a **wildcard**, `List<? extends Number>`, covered two lessons from now.'],
      c: ['key', 'Generics are invariant (checked at compile time); arrays are covariant (checked at run time with ArrayStoreException).'], on: ['javac'], bad: ['use'], o: { mem: { c: ['List<Number> nums = new ArrayList<Integer>();   // error', 'Number[] arr = new Integer[1];   // compiles', 'arr[0] = 3.14;   // ArrayStoreException at run time'], hl: [2] } }, note: 'List<? extends Number> nums = ints;   // the wildcard way (lesson 3)', m: ['2', '—', 'compile'] },
    { tag: 'CONCEPT', n: 'No primitives', h: 'Type arguments must be references: `List<int>` is not allowed',
      p: ['Because generic code works on references (and erases to `Object` or a bound, lesson 4), `List<int>` is a compile error. Use the wrapper, `List<Integer>`, and auto-boxing converts at the boundary: `list.add(5)` boxes, `int x = list.get(0)` unboxes. Each `Integer` is a heap object of 16 bytes plus a reference, so a `List<Integer>` of a million numbers uses several times the memory of an `int[]`.',
        'The JDK works around this with **primitive specialisations**: `IntStream`, `IntFunction`, `ToIntFunction`, `IntBinaryOperator`, `OptionalInt`. Libraries such as Eclipse Collections and fastutil provide `IntList`. Project Valhalla aims to let value classes and eventually primitives be type arguments; until it ships, prefer arrays or the `Int…` types on hot numeric paths, and remember unboxing a `null` throws NPE.'],
      c: ['tip', 'For large numeric data, use int[] or IntStream; List<Integer> boxes every element.'], on: ['use'], bad: ['use'], o: { mem: { c: ['List<int>   // error: unexpected type', 'List<Integer> → Integer objects (boxing)', 'IntStream.range(0, n).sum()   // no boxing'], hl: [0] } }, note: 'int total = list.stream().mapToInt(Integer::intValue).sum();', m: ['1', '0', '—'] },
    { tag: 'CONCEPT', n: 'One class', h: 'All parameterisations share one class, and statics cannot use T',
      p: ['`new Box<String>("a").getClass() == new Box<Integer>(1).getClass()` is `true`: there is exactly one `Box.class`, whatever the arguments. Generic type arguments are a compile-time concept and are not part of the object at run time (lesson 4 covers erasure). Consequently `Box<String>.class` does not exist, and `instanceof Box<String>` is only allowed when the compiler can prove it.',
        'Since a static member belongs to the one shared class, it cannot refer to the class’s type parameter: `static T defaultValue;` is a compile error, as is using `T` in a static method. A static method that needs a type parameter declares its own: `static <T> Box<T> of(T v) { return new Box<>(v); }`. A static counter in `Box` is shared by `Box<String>` and `Box<Integer>` alike.'],
      c: ['key', 'One class at run time: no Box<String>.class, and static members cannot use the class’s T.'], on: ['cls'], f: [['use', 'cls', 'good', 'same class']], o: { mem: { c: ['Box<String>#1 and Box<Integer>#2', 'both: getClass() == Box.class', 'static T x;   // error: non-static type variable T cannot be referenced from a static context'], hl: [1] } }, note: 'static <T> Box<T> of(T v) { return new Box<>(v); }   // static factory declares its own T', m: ['1', '—', 'compile'] },
    { tag: 'CASE', n: 'Pair & Result', h: 'Case: small generic types you will write in real code',
      p: ['A generic **record** is the quickest useful generic type: `record Pair<A, B>(A first, B second) { static <A, B> Pair<A, B> of(A a, B b) { return new Pair<>(a, b); } }`. Equality, hashing and `toString` come for free and are based on the components. A typed **result** for service calls: `record Result<T>(T value, String error)` with factories `ok(T)` and `fail(String)`; or the sealed variant from M10.',
        'Generic **interfaces** describe roles: `interface Repository<T, ID> { Optional<T> findById(ID id); T save(T entity); }`, implemented by `OrderRepository implements Repository<Order, Long>`. Spring Data generates implementations of exactly this shape (lesson 5). Generic **methods** are where you start most often: a `groupBy`, a `retry(Supplier<T>)`, a `firstMatch(List<T>, Predicate<T>)`.'],
      c: ['tip', 'Start with a generic method; promote to a generic class only when state of type T must be stored.'], on: ['src', 'use'], v: 'Java 16: records', o: { mem: { c: ['record Pair<A, B>(A first, B second)', 'Pair.of("Ann", 31) → Pair<String, Integer>', 'interface Repository<T, ID> { Optional<T> findById(ID id); }'], hl: [1] } }, note: 'static <T> T retry(Supplier<T> op, int times) { … }', m: ['3', '0', '—'] },
    { tag: 'TRADE-OFF', n: 'When generic?', h: 'Trade-off: generic where the type truly varies, concrete everywhere else',
      p: ['Generics pay off for **containers** (collections, caches, results, events), **algorithms** that only need what every element has (sorting with a comparator, grouping, retrying), and **framework roles** (repositories, handlers, converters). In each case one implementation serves many types and the compiler checks every use.',
        'They cost readability. A method like `<K, V extends Comparable<? super V>, M extends Map<K, V>> M sortedCopy(M map)` takes a minute to read and produces long error messages. If a type parameter is used only once, or only ever bound to one type, remove it: `void print(List<?> l)` instead of `<T> void print(List<T> l)`, and a plain `OrderService` instead of `Service<Order>` with a single implementation.'],
      c: ['tip', 'A type parameter used once in a signature can usually become a wildcard or disappear.'], on: ['src'], o: { mem: { c: ['good: Cache<K, V>, Result<T>, Repository<T, ID>', 'good: static <T> List<T> concat(List<T> a, List<T> b)', 'too much: Service<T> with one implementation'], hl: [2] } }, note: 'static void printAll(List<?> items)   // no T needed', m: ['—', '0', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: generics basics, answered',
      p: ['“Why generics?” Compile-time type safety, no explicit casts, reusable typed code. “What is the diamond operator?” Java 7 inference of constructor type arguments from the target, `new HashMap<>()`. “What is a raw type?” A generic type used without arguments, kept for backward compatibility; it disables checks and causes heap pollution.',
        '“Is `List<Integer>` a `List<Number>`?” No, generics are invariant; use `List<? extends Number>`. “Can you use primitives?” No, wrappers with boxing. “Why can a static method not use the class’s `T`?” There is one class for all parameterisations. “How is `List<String>` different from `List<Object>` and `List<?>`?” Specific type; any object, writable; unknown type, read-only.'],
      c: ['tip', 'Always add the “why”: invariance protects you from putting a Double into a list of Integers.'], on: ['src', 'use', 'javac', 'cls'], note: 'List vs List<Object> vs List<?>   ·   diamond   ·   invariance', m: ['7', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: generics basics',
      p: ['Declare type parameters on classes, interfaces, records and methods; pass reference-type arguments at use sites; let javac infer them from arguments, targets and the diamond. Avoid raw types, remember generics are invariant, and that one class serves every parameterisation.',
        'Next: bounded type parameters, which let generic code call methods on `T`, including the famous `<T extends Comparable<? super T>>`.'],
      c: ['key', 'Type checks at compile time, one class at run time.'], on: ['src', 'use', 'javac', 'cls'],
      table: { head: ['Form', 'Example', 'Note'], rows: [['Generic class', 'class Box<T>', 'T in scope except statics'], ['Generic record', 'record Pair<A, B>(A a, B b)', 'Java 16'], ['Generic method', 'static <T> T first(List<T> l)', '<T> before return type'], ['Diamond', 'new HashMap<>()', 'Java 7; anonymous classes Java 9'], ['Type witness', 'Collections.<String>emptyList()', 'when inference fails'], ['Raw type', 'List', 'legacy only, unchecked'], ['Primitives', 'List<Integer>, IntStream', 'no List<int>']] },
      note: 'List<String> ≠ List<Object> ≠ List<?> ≠ List', m: ['7', '0', 'compile'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'A generic class and record, generic methods with inference, and the raw-type trap.', src: `import java.util.*;
import java.util.function.Function;

class Box<T> {
    private T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
    <R> Box<R> map(Function<T, R> f) { return new Box<>(f.apply(value)); }
    static <T> Box<T> of(T value) { return new Box<>(value); }
    @Override public String toString() { return "Box(" + value + ")"; }
}

record Pair<A, B>(A first, B second) {}

public class Main {
    static <T> T firstOrDefault(List<T> list, T dflt) {
        return list.isEmpty() ? dflt : list.get(0);
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    static List<String> legacy() {
        List raw = new ArrayList();
        raw.add("ok");
        raw.add(42);              // nothing stops this
        return raw;               // heap pollution
    }

    public static void main(String[] args) {
        Box<String> name = Box.of("ann");
        Box<Integer> len = name.map(String::length);
        System.out.println(name + " " + len + " sameClass=" + (name.getClass() == len.getClass()));

        Pair<String, Integer> p = new Pair<>("Ann", 31);
        String who = p.first();   // no cast
        System.out.println(p + " " + who.toUpperCase());

        System.out.println(firstOrDefault(List.of(7, 8), 0) + " " + firstOrDefault(List.<String>of(), "none"));

        List<String> empty = Collections.emptyList();   // T inferred from the target
        var objs = new ArrayList<>();                    // ArrayList<Object>
        objs.add("x"); objs.add(1);
        System.out.println(empty.size() + " " + objs);

        List<String> strs = legacy();
        System.out.println("size " + strs.size());
        for (int i = 0; i < strs.size(); i++) {
            try {
                String s = strs.get(i);                  // compiler-inserted cast
                System.out.println("got " + s);
            } catch (ClassCastException e) {
                System.out.println("ClassCastException at index " + i);
            }
        }
    }
}`, out: `Box(ann) Box(3) sameClass=true
Pair[first=Ann, second=31] ANN
7 none
0 [x, 1]
size 2
got ok
ClassCastException at index 1` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Invariance vs array covariance, and a generic interface with two implementations.', src: `import java.util.*;

interface Converter<S, T> {
    T convert(S source);
}

class Celsius implements Converter<Double, String> {
    public String convert(Double c) { return String.format("%.1f F", c * 9 / 5 + 32); }
}

class Upper<T> implements Converter<T, String> {      // stays generic
    public String convert(T source) { return String.valueOf(source).toUpperCase(); }
}

public class Main {
    static <S, T> List<T> convertAll(List<S> items, Converter<S, T> c) {
        List<T> out = new ArrayList<>();
        for (S s : items) out.add(c.convert(s));
        return out;
    }

    public static void main(String[] args) {
        System.out.println(convertAll(List.of(0.0, 100.0), new Celsius()));
        System.out.println(convertAll(List.of("ab", "cd"), new Upper<>()));
        System.out.println(convertAll(List.of(1, 2), (Integer i) -> "#" + i));   // lambda: Converter is functional

        Number[] numbers = new Integer[2];             // arrays are covariant
        numbers[0] = 1;
        try {
            numbers[1] = 2.5;                          // checked at run time
        } catch (ArrayStoreException e) {
            System.out.println("ArrayStoreException: " + e.getMessage());
        }
        List<Integer> ints = new ArrayList<>(List.of(1, 2));
        // List<Number> nums = ints;                   // compile error: generics are invariant
        List<? extends Number> view = ints;            // read-only view (lesson 3)
        System.out.println("first as Number: " + view.get(0).doubleValue());
    }
}`, out: `[32.0 F, 212.0 F]
[AB, CD]
[#1, #2]
ArrayStoreException: java.lang.Double
first as Number: 1.0` },
  ],
  quiz: [
    ['What is `String` in `Box<String>`?', ['A type parameter', 'A type argument', 'A raw type'], 1, 'The parameter is T; String is the argument supplied at the use site.'],
    ['What does `var list = new ArrayList<>();` infer?', ['ArrayList<String>', 'ArrayList<Object>', 'A compile error'], 1, 'With no target type, the diamond falls back to Object.'],
    ['Is `List<Integer>` a subtype of `List<Number>`?', ['Yes', 'No: generics are invariant', 'Only at run time'], 1, 'Otherwise you could add a Double to a list of Integers.'],
  ],
  cheat: ['Generics (5): compile-time type checks; javac inserts the casts.', 'class Box<T>, record Pair<A, B>, interface Repo<T, ID>, static <T> T first(List<T>).', 'Conventions: T, E, K, V, R, N, S, U.', 'Inference: from arguments, from target type (8), diamond <> (7; anonymous 9); var + <> → Object.', 'Raw types: legacy only, unchecked warnings, heap pollution, CCE later.', 'Invariant: List<Integer> is not List<Number>; arrays covariant → ArrayStoreException.', 'No primitives: List<Integer> boxes; IntStream/IntFunction avoid it.', 'One class for all parameterisations; statics cannot use the class’s T.'],
}),
'bounded-types': lesson({
  min: 22,
  learn: ['Use an upper bound (`<T extends Number>`) so generic code can call the bound’s methods', 'Combine a class and interfaces in multiple bounds (`<T extends Number & Comparable<T>>`) and know the ordering rule', 'Read and write recursive bounds: `<T extends Comparable<T>>`, `Enum<E extends Enum<E>>`, self-typed builders', 'Explain why the JDK writes `<T extends Comparable<? super T>>` and fix the subclass problem it solves', 'Know what a bound erases to, and why `Collections.max` starts with `Object &`', 'Bound only what you use, and choose between a bounded type parameter and a wildcard'],
  met: ['Bounds', 'Methods usable', 'Erases to'],
  boxes: [['t', 'T', 'code', 'type parameter'], ['bound', 'extends Number', 'filter', 'upper bound'], ['cmp', '& Comparable<T>', 'scale', 'extra interface bounds'], ['ok', 'callers', 'check', 'Integer, Double… only']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT THE BOUND GIVES YOU', c: ['<T>                         → only Object methods', '<T extends Number>          → + doubleValue(), intValue() …', '<T extends Comparable<T>>   → + compareTo(T)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you write `max(List<T>)` when `T` has no `compareTo`?',
      p: ['Try the obvious generic method: `static <T> T max(List<T> list) { T best = list.get(0); for (T x : list) if (x.compareTo(best) > 0) best = x; return best; }`. javac rejects it: “cannot find symbol: method compareTo(T)”. With an unbounded `T`, the compiler only knows that `T` is some `Object`, and `Object` has no `compareTo`.',
        'The fix is to **promise** something about `T`: `<T extends Comparable<T>>` says every type argument must be comparable to itself, and in exchange the body may call `compareTo`. That promise is a **bound**. This lesson covers upper bounds, multiple bounds, the self-referencing bounds that appear in `Enum` and builders, and the `? super T` twist that the JDK uses in `Collections.max` and `sort`.'],
      c: ['key', 'A bound is a deal: callers are restricted to matching types, and the method body gains the bound’s methods.'], on: ['t'], bad: ['cmp'], note: 'static <T> T max(List<T> l) { … x.compareTo(best) … }   // error: cannot find symbol compareTo', m: ['0', 'Object only', 'Object'] },
    { tag: 'THEORY', n: 'Upper bound', h: 'Theory: `<T extends B>` restricts arguments to B and its subtypes',
      p: ['`<T extends Number>` means the type argument must be `Number` or a subtype: `Integer`, `Double`, `Long`, `BigDecimal`, `AtomicInteger`. `extends` is used for both classes and interfaces here (there is no `implements` in a bound). Inside the body, a `T` value can be used wherever a `Number` is expected, so `x.doubleValue()` compiles. A caller writing `sum(List.of("a"))` gets a compile error naming the bound.',
        'The bound also determines what `T` **erases** to: the bytecode of `<T extends Number> double sum(List<T> xs)` uses `Number`, not `Object`. Bounds apply to generic classes as well: `class Stats<T extends Number> { private final List<T> values; double mean() { … } }` can only be instantiated with numeric types, so `new Stats<String>()` does not compile.'],
      c: ['key', 'In a bound, `extends` covers both “extends a class” and “implements an interface”.'], on: ['t', 'bound'], f: [['bound', 't', 'good', 'adds methods']], o: { mem: { c: ['<T extends Number> double sum(List<T> xs)', 'sum(List.of(1, 2.5)) ✓   sum(List.of("a")) ✗', 'erasure: T → Number'], hl: [1] } }, note: 'class Stats<T extends Number> { double mean() { … v.doubleValue() … } }', m: ['1', '+ Number', 'Number'] },
    { tag: 'CONCEPT', n: 'Multiple bounds', h: 'Multiple bounds: at most one class, listed first, then interfaces',
      p: ['`<T extends Number & Comparable<T>>` requires the argument to satisfy both: be a `Number` **and** be comparable to itself. `Integer`, `Long` and `BigDecimal` qualify; `AtomicInteger` does not (it is not Comparable). The body may call methods of every bound: `x.doubleValue()` and `x.compareTo(y)`.',
        'Rules: separate bounds with `&`; at most **one class** may appear and it must come **first**; any number of interfaces may follow. `<T extends Comparable<T> & Number>` is a compile error. The type erases to the **first** bound, and javac inserts casts when you call methods of the others. Multiple bounds appear in the JDK mostly for compatibility tricks, but they are handy for “a Number I can also sort”.'],
      c: ['warn', 'The class bound must be first: `<T extends Number & Comparable<T>>`, never the other way round.'], on: ['t', 'bound', 'cmp'], f: [['bound', 't', 'good', ''], ['cmp', 't', 'good', '']], o: { mem: { c: ['<T extends Number & Comparable<T>>', 'Integer ✓  BigDecimal ✓  AtomicInteger ✗ (not Comparable)', 'erases to Number; compareTo via inserted cast to Comparable'], hl: [1] } }, note: '<T extends Comparable<T> & Number>   // error: interface expected here', m: ['2', '+ both', 'Number'] },
    { tag: 'THEORY', n: 'Recursive bound', h: 'Theory: `<T extends Comparable<T>>` mentions T inside its own bound',
      p: ['A **recursive** (F-bounded) bound uses the type variable inside its own bound: `<T extends Comparable<T>>` reads “T can be compared with other Ts”. That is exactly what sorting and max need: `String implements Comparable<String>`, `Integer implements Comparable<Integer>`, `LocalDate implements Comparable<ChronoLocalDate>` (an interesting case, see next step).',
        'Why not just `<T extends Comparable>` (raw) or `Comparable<Object>`? The raw version compiles with an unchecked warning and loses the check that elements are mutually comparable, so a list mixing `String` and `Integer` fails at run time. `Comparable<Object>` would require every element to compare against **any** object, which almost no class does. The recursive bound expresses the real requirement precisely.'],
      c: ['key', '`<T extends Comparable<T>>` = “Ts can be compared with Ts”: the precise requirement of max and sort.'], on: ['t', 'cmp'], o: { mem: { c: ['String implements Comparable<String>   ✓', 'Integer implements Comparable<Integer>   ✓', '<T extends Comparable>   // raw: unchecked, mixes types'], hl: [0] } }, note: 'static <T extends Comparable<T>> T max(List<T> xs)', m: ['1', '+ compareTo(T)', 'Comparable'] },
    { tag: 'PROBLEM', n: 'Subclass trap', h: 'Problem: `Comparable<T>` rejects subclasses that inherit their comparison',
      p: ['`class Fruit implements Comparable<Fruit>` compares by weight; `class Apple extends Fruit` inherits that. Now call `max(List<Apple>)` with `<T extends Comparable<T>>`: `T = Apple`, so `Apple` must implement `Comparable<Apple>`, but it implements `Comparable<Fruit>`. Compile error, although comparing apples by fruit weight is perfectly fine. The JDK’s `LocalDate` (comparable to `ChronoLocalDate`) and `java.sql.Timestamp` hit the same wall.',
        'The fix is a wildcard in the bound: `<T extends Comparable<? super T>>`, “T can be compared with T **or one of its supertypes**”. Now `Apple` qualifies through `Comparable<Fruit>`. This is why `Collections.sort` is declared `<T extends Comparable<? super T>> void sort(List<T> list)` and `Comparator.naturalOrder` similarly. Write your own comparison utilities the same way.'],
      c: ['tip', 'Write `<T extends Comparable<? super T>>`: it accepts everything the simpler bound does, plus subclasses.'], bad: ['cmp'], on: ['t'], o: { mem: { c: ['class Fruit implements Comparable<Fruit>', 'class Apple extends Fruit   // is Comparable<Fruit>, not Comparable<Apple>', '<T extends Comparable<T>> ✗  ·  <T extends Comparable<? super T>> ✓'], hl: [2] } }, note: 'public static <T extends Comparable<? super T>> void sort(List<T> list)   // java.util.Collections', m: ['1', '+ compareTo(super T)', 'Comparable'] },
    { tag: 'CONCEPT', n: 'Self types', h: '`Enum<E extends Enum<E>>` and self-typed builders',
      p: ['The JDK’s most famous recursive bound is `abstract class Enum<E extends Enum<E>> implements Comparable<E>`. Every enum `Day` compiles to `final class Day extends Enum<Day>`, so `compareTo` takes a `Day` (not any enum) and `EnumSet<E extends Enum<E>>` can only hold constants of one enum. The bound ties methods inherited from the base class to the exact subclass.',
        'The same trick gives **fluent builders with inheritance**: `abstract class Builder<B extends Builder<B>> { B name(String n) { …; return self(); } abstract B self(); }` and `class PizzaBuilder extends Builder<PizzaBuilder> { PizzaBuilder cheese() { … } PizzaBuilder self() { return this; } }`. Now `new PizzaBuilder().name("x").cheese()` chains, because `name` returns `PizzaBuilder`, not the base type. Effective Java (Item 2) uses this for its Pizza hierarchy.'],
      c: ['tip', 'The self-type pattern needs an abstract `self()` returning `this`, to avoid an unchecked cast.'], on: ['t'], o: { mem: { c: ['abstract class Enum<E extends Enum<E>>', 'final class Day extends Enum<Day>   → compareTo(Day)', 'class PizzaBuilder extends Builder<PizzaBuilder>   → name(…) returns PizzaBuilder'], hl: [2] } }, note: 'abstract class Builder<B extends Builder<B>> { B name(String n) { this.name = n; return self(); } abstract B self(); }', m: ['1', '—', 'Builder'] },
    { tag: 'CONCEPT', n: 'No lower bound', h: 'Type parameters have only upper bounds; `super` belongs to wildcards',
      p: ['You cannot declare `<T super Integer>`. Type parameters accept only `extends` bounds. Lower bounds exist only on **wildcards**: `List<? super Integer>`, “a list of Integer or some supertype of it”, which is what you need for a destination you write Integers into. That is the PECS rule of the next lesson.',
        'In practice the two tools split the work. A **bounded type parameter** names the type so you can use it more than once: as a return type, in two parameters that must match, or inside the class. A **bounded wildcard** expresses flexibility for one parameter you only read from (`? extends`) or only write to (`? super`). `double sum(List<? extends Number> xs)` needs no type parameter at all.'],
      c: ['key', 'Need the name twice? Type parameter. Only one flexible parameter? Wildcard.'], on: ['bound'], dim: ['cmp'], o: { mem: { c: ['<T super Integer>   // error: no lower bounds on type parameters', 'List<? super Integer> dst   // lower bound on a wildcard ✓', 'static <T extends Number> T first(List<T> xs)   // T used twice'], hl: [0] } }, note: 'static double sum(List<? extends Number> xs)   // no T needed', m: ['—', '—', '—'] },
    { tag: 'THEORY', n: 'Erasure of bounds', h: 'Theory: a bounded T erases to its first bound, which is why `Collections.max` starts with `Object &`',
      p: ['At run time, a type variable is replaced by its **leftmost bound**: `<T>` erases to `Object`, `<T extends Number>` to `Number`, `<T extends Number & Comparable<T>>` to `Number`, and calls to `compareTo` get a cast to `Comparable`. The erased type appears in the method’s **binary signature**, the descriptor that compiled callers link to.',
        'That matters for compatibility. Before Java 5, `Collections.max` returned `Object`. Generifying it as `<T extends Comparable<? super T>> T max(…)` would erase `T` to `Comparable` and change the descriptor, breaking every old compiled caller. So the JDK declares `<T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)`: the extra `Object` bound comes first, erasure stays `Object`, and old binaries keep linking. A curious line with a real reason.'],
      c: ['key', 'Erasure uses the first bound; `Object &` in a bound keeps a legacy erased signature unchanged.'], on: ['t', 'bound'], o: { mem: { c: ['<T> → Object   ·   <T extends Number> → Number', '<T extends Number & Comparable<T>> → Number (+ casts)', '<T extends Object & Comparable<? super T>> → Object   // Collections.max'], hl: [2] } }, note: 'javap: public static java.lang.Object max(java.util.Collection)', m: ['3', '—', 'first bound'] },
    { tag: 'CASE', n: 'Numeric stats', h: 'Case: a bounded generic class for statistics',
      p: ['`class Stats<T extends Number & Comparable<T>>` stores a `List<T>` and offers `T min()`, `T max()` (using `compareTo`) and `double mean()` (using `doubleValue()`). Callers keep their exact type: `Stats<Integer>.max()` returns `Integer`, `Stats<BigDecimal>.max()` returns `BigDecimal`, with no casts. `Stats<String>` and `Stats<AtomicInteger>` are rejected at compile time.',
        'Notice what the bound does **not** give you: arithmetic. There is no `+` on `Number`; `doubleValue()` converts, losing precision for `BigDecimal` and large `long`s. Java generics cannot abstract over operators, so precise numeric code usually works on a concrete type or passes a `BinaryOperator<T>` for addition. Bounds express capabilities that are methods, not operators.'],
      c: ['warn', 'Number gives conversions, not arithmetic: summing BigDecimal through doubleValue() loses precision.'], on: ['t', 'bound', 'cmp', 'ok'], f: [['ok', 't', 'good', 'Integer / Long / BigDecimal']], o: { mem: { c: ['Stats<Integer>.max() → Integer (no cast)', 'Stats<BigDecimal>.mean() → double (precision lost)', 'Stats<AtomicInteger>   // error: not Comparable'], hl: [0] } }, note: 'class Stats<T extends Number & Comparable<T>> { T max() { … } double mean() { … } }', m: ['2', '+ both', 'Number'] },
    { tag: 'CONCEPT', n: 'Method bounds', h: 'Bounds on generic methods: sort a map by its values',
      p: ['Methods can bound several type parameters independently: `static <K, V extends Comparable<? super V>> List<K> keysByValue(Map<K, V> m)` sorts keys by their values, requiring only that values be comparable. `K` stays unbounded because the method never inspects keys. The JDK’s `Map.Entry.comparingByValue()` has exactly this signature.',
        'Bounds can also refer to other type parameters: `static <T, C extends Collection<T>> C fill(C target, T value, int n)` returns the caller’s own collection type, so `fill(new ArrayList<String>(), "x", 3)` returns an `ArrayList<String>`, not a `Collection<String>`. Keep such signatures for library code; in application code a concrete type is usually clearer.'],
      c: ['tip', 'Bound only the type parameters whose methods you actually call.'], on: ['t', 'cmp'], o: { mem: { c: ['<K, V extends Comparable<? super V>>', 'K: unbounded (never inspected)', 'Map.Entry.comparingByValue() uses the same bound'], hl: [0] } }, note: 'static <K, V extends Comparable<? super V>> List<K> keysByValue(Map<K, V> m)', m: ['2', '+ compareTo', 'Object'] },
    { tag: 'TRADE-OFF', n: 'Bound wisely', h: 'Trade-off: every bound you add excludes callers',
      p: ['A bound is a requirement imposed on every caller. `<T extends Serializable>` on a cache that never serialises excludes lambdas and many perfectly good types for nothing. `<T extends Comparable<T>>` instead of `Comparable<? super T>` silently excludes subclasses. Over-bounding also makes error messages harder to read and types harder to infer.',
        'The alternative to a bound is often a **function parameter**: instead of requiring `T extends Comparable`, accept a `Comparator<? super T>`, which works for any type and any ordering. The JDK offers both forms (`Collections.max(coll)` and `Collections.max(coll, comparator)`, `List.sort(null)` and `List.sort(cmp)`). Prefer a comparator in APIs where callers may want a different order than the natural one.'],
      c: ['tip', 'Offer a `Comparator<? super T>` overload: it serves types that are not Comparable and orders that are not natural.'], on: ['ok'], bad: ['bound'], o: { mem: { c: ['<T extends Serializable>   // excludes callers for nothing', '<T extends Comparable<T>>   // excludes subclasses', 'max(Collection<T>, Comparator<? super T>)   // any type, any order'], hl: [2] } }, note: 'static <T> T max(Collection<? extends T> c, Comparator<? super T> cmp)', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: bounded types, answered',
      p: ['“What is a bounded type parameter?” `<T extends X>`: restricts type arguments to X and subtypes, and lets the body call X’s methods. “Can a type parameter have several bounds?” Yes, one class first then interfaces, joined with `&`. “Is there `<T super X>`?” No, lower bounds exist only on wildcards.',
        '“Explain `<T extends Comparable<? super T>>`.” T must be comparable to itself or to a supertype, so subclasses that inherit `compareTo` from a parent work. “What is `Enum<E extends Enum<E>>` for?” It ties `compareTo` and `EnumSet` to one concrete enum type. “What does a bounded T erase to?” Its first bound.'],
      c: ['tip', 'Use the Fruit/Apple example: it makes `? super T` obvious in one sentence.'], on: ['t', 'bound', 'cmp', 'ok'], note: '<T extends Comparable<? super T>>   ·   <T extends Number & Comparable<T>>   ·   Enum<E extends Enum<E>>', m: ['6', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: bounded type parameters',
      p: ['Bounds let generic code use methods of the bound while restricting callers to matching types. Use one class bound first, then interfaces. Recursive bounds express “comparable with itself” and self-typed APIs; add `? super T` so subclasses fit. A bounded T erases to its first bound. Bound only what you use, and offer a Comparator overload.',
        'Next: wildcards, PECS and capture: how `? extends` and `? super` make APIs flexible without losing safety.'],
      c: ['key', 'Bound = capability for the body, restriction for the caller.'], on: ['t', 'bound', 'cmp', 'ok'],
      table: { head: ['Bound', 'Accepts', 'Body may call', 'Erases to'], rows: [['<T>', 'any reference type', 'Object methods', 'Object'], ['<T extends Number>', 'Number, Integer, BigDecimal…', 'doubleValue, intValue…', 'Number'], ['<T extends Number & Comparable<T>>', 'Integer, Long, BigDecimal…', 'both', 'Number'], ['<T extends Comparable<T>>', 'String, Integer…', 'compareTo(T)', 'Comparable'], ['<T extends Comparable<? super T>>', '+ subclasses like Apple', 'compareTo', 'Comparable'], ['<E extends Enum<E>>', 'one enum type', 'Enum methods', 'Enum']] },
      note: 'class bound first, then & interfaces; no <T super X>', m: ['6', '—', 'first bound'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Upper, multiple and recursive bounds, and the subclass case that needs `? super T`.', src: `import java.math.BigDecimal;
import java.util.*;

class Fruit implements Comparable<Fruit> {
    final String name; final int grams;
    Fruit(String name, int grams) { this.name = name; this.grams = grams; }
    public int compareTo(Fruit o) { return Integer.compare(grams, o.grams); }
    public String toString() { return name + "(" + grams + "g)"; }
}
class Apple extends Fruit { Apple(String n, int g) { super(n, g); } }

class Stats<T extends Number & Comparable<T>> {
    private final List<T> values;
    Stats(List<T> values) { this.values = values; }
    T max() { T best = values.get(0); for (T v : values) if (v.compareTo(best) > 0) best = v; return best; }
    double mean() { double s = 0; for (T v : values) s += v.doubleValue(); return s / values.size(); }
}

public class Main {
    static <T extends Number> double sum(List<T> xs) {
        double s = 0;
        for (T x : xs) s += x.doubleValue();       // Number method, thanks to the bound
        return s;
    }

    static <T extends Comparable<T>> T maxStrict(List<T> xs) {
        T best = xs.get(0);
        for (T x : xs) if (x.compareTo(best) > 0) best = x;
        return best;
    }

    static <T extends Comparable<? super T>> T max(List<T> xs) {
        T best = xs.get(0);
        for (T x : xs) if (x.compareTo(best) > 0) best = x;
        return best;
    }

    public static void main(String[] args) {
        System.out.println(sum(List.of(1, 2, 3)) + " " + sum(List.of(1.5, 2.5)));
        System.out.println(maxStrict(List.of("pear", "apple", "zucchini")));

        List<Apple> apples = List.of(new Apple("gala", 150), new Apple("fuji", 210));
        // maxStrict(apples);   // error: Apple is Comparable<Fruit>, not Comparable<Apple>
        Apple heaviest = max(apples);               // ? super T accepts it
        System.out.println(heaviest);

        Stats<Integer> ints = new Stats<>(List.of(4, 9, 2));
        Integer top = ints.max();                    // exact type back, no cast
        System.out.println(top + " " + ints.mean());
        Stats<BigDecimal> money = new Stats<>(List.of(new BigDecimal("0.10"), new BigDecimal("0.20")));
        System.out.println(money.max() + " " + money.mean());
        System.out.println(Collections.max(apples) + " " + Collections.max(List.of(3, 8, 5)));
    }
}`, out: `6.0 4.0
zucchini
fuji(210g)
9 5.0
0.20 0.15000000000000002
fuji(210g) 8` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A self-typed builder hierarchy and a method with two independently bounded parameters.', src: `import java.util.*;

abstract class Builder<B extends Builder<B>> {
    protected final List<String> parts = new ArrayList<>();
    B name(String n) { parts.add("name=" + n); return self(); }
    B size(int s) { parts.add("size=" + s); return self(); }
    abstract B self();
}

class PizzaBuilder extends Builder<PizzaBuilder> {
    PizzaBuilder cheese() { parts.add("cheese"); return this; }
    PizzaBuilder self() { return this; }
    String build() { return "Pizza" + parts; }
}

public class Main {
    static <K, V extends Comparable<? super V>> List<K> keysByValue(Map<K, V> m) {
        List<Map.Entry<K, V>> es = new ArrayList<>(m.entrySet());
        es.sort(Map.Entry.comparingByValue());
        List<K> keys = new ArrayList<>();
        for (Map.Entry<K, V> e : es) keys.add(e.getKey());
        return keys;
    }

    static <T, C extends Collection<T>> C fill(C target, T value, int n) {
        for (int i = 0; i < n; i++) target.add(value);
        return target;
    }

    public static void main(String[] args) {
        String pizza = new PizzaBuilder().name("margherita").cheese().size(30).build();   // chains
        System.out.println(pizza);

        Map<String, Integer> stock = new TreeMap<>(Map.of("pen", 7, "ink", 2, "cap", 5));
        System.out.println(keysByValue(stock));

        ArrayList<String> xs = fill(new ArrayList<>(), "x", 3);   // returns ArrayList, not Collection
        TreeSet<Integer> one = fill(new TreeSet<>(), 1, 4);
        System.out.println(xs + " " + one);
    }
}`, out: `Pizza[name=margherita, cheese, size=30]
[ink, cap, pen]
[x, x, x] [1]` },
  ],
  quiz: [
    ['Which declaration is legal?', ['<T extends Comparable<T> & Number>', '<T extends Number & Comparable<T>>', '<T super Integer>'], 1, 'One class bound first, then interfaces; no lower bounds.'],
    ['Why does the JDK use `Comparable<? super T>`?', ['Speed', 'So subclasses that inherit compareTo from a parent qualify', 'For serialization'], 1, 'Apple is Comparable<Fruit>, not Comparable<Apple>.'],
    ['What does `<T extends Number & Comparable<T>>` erase to?', ['Object', 'Number', 'Comparable'], 1, 'Erasure uses the first bound.'],
  ],
  cheat: ['<T extends B>: callers limited to B and subtypes; body may call B’s methods.', '`extends` in bounds covers classes and interfaces.', 'Multiple: <T extends Class & I1 & I2>, class first, at most one.', 'Recursive: <T extends Comparable<T>>; better <T extends Comparable<? super T>>.', 'Enum<E extends Enum<E>>; self-typed builders Builder<B extends Builder<B>> + self().', 'No <T super X>: lower bounds only on wildcards.', 'Erasure = first bound; Collections.max uses Object & … to keep Object.', 'Bound only what you use; offer Comparator<? super T> overloads.'],
}),
'wildcards-pecs': lesson({
  min: 24,
  learn: ['Use `?`, `? extends T` and `? super T` and say exactly what each lets you read and write', 'Apply PECS (“producer extends, consumer super”) to design flexible method parameters', 'Place wildcard types in the subtyping hierarchy: why `List<Integer>` is a `List<? extends Number>`', 'Explain capture conversion, read “capture#1 of ?” errors, and fix them with a helper method', 'Read real JDK signatures: `Collections.copy`, `max`, `Stream.map`, `Comparator.comparing`', 'Know when not to use wildcards: return types and over-engineered signatures'],
  met: ['Wildcards', 'Can read', 'Can write'],
  boxes: [['prod', 'Producer', 'play', '? extends T: read'], ['cons', 'Consumer', 'filter', '? super T: write'], ['unk', 'List<?>', 'search', 'unknown: read Object'], ['cap', 'capture', 'key', 'CAP#1 per use']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT YOU CAN DO WITH EACH', c: ['List<? extends Number> → get: Number ✓   add(x): ✗ (only null)', 'List<? super Integer>  → add(Integer) ✓   get: Object', 'List<?>                → get: Object   add: only null'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why can’t `sum(List<Number>)` take a `List<Integer>`?',
      p: ['You write `static double sum(List<Number> xs)` and call it with a `List<Integer>`: compile error, “incompatible types: List<Integer> cannot be converted to List<Number>”. Generics are invariant (lesson 1), and for a good reason: inside `sum`, nothing would stop `xs.add(3.14)`, which would corrupt the caller’s list of integers.',
        'But `sum` only **reads**. It should accept a list of any numeric type, as long as it promises not to add. That promise is spelled `List<? extends Number>`. Its mirror, `List<? super Integer>`, accepts any list you can safely **add** integers to. This lesson covers both, the rule that tells you which to use (PECS), and the compiler’s “capture” mechanism behind the confusing error messages.'],
      c: ['key', 'Wildcards buy flexibility for callers by giving up operations inside the method.'], on: ['prod'], bad: ['unk'], note: 'static double sum(List<Number> xs) …  sum(List.of(1, 2))   // error: List<Integer> cannot be converted', m: ['0', '—', '—'] },
    { tag: 'THEORY', n: 'Unbounded ?', h: 'Theory: `List<?>` is “a list of some specific type I don’t know”',
      p: ['`List<?>` accepts a `List<String>`, a `List<Integer>`, a `List<int[]>`, any parameterisation. What can the method do? **Read** elements, typed as `Object`, because whatever the element type is, it is an Object. Call methods that do not depend on the element type: `size()`, `isEmpty()`, `clear()`, `remove(int)`, `contains(Object)`. **Add**: only `null`, because the compiler cannot know what type the list really holds.',
        'Do not confuse it with `List<Object>`, which is one specific type: a list declared to hold any object, writable with anything, but not assignable from `List<String>`. `List<?>` is the right parameter type for “I work with any list but only read it generically”: printing, counting, checking emptiness. `Class<?>` is the same idea for “a class object of some type”.'],
      c: ['key', '`List<?>`: any list goes in; you read Object and can add only null.'], on: ['unk'], o: { mem: { c: ['void printAll(List<?> xs)', 'printAll(List.of("a")) ✓   printAll(List.of(1, 2)) ✓', 'xs.add("x")   // error: capture#1 of ? — only null allowed'], hl: [2] } }, note: 'static void printAll(List<?> xs) { for (Object o : xs) System.out.println(o); }', m: ['1', 'Object', 'null only'] },
    { tag: 'CONCEPT', n: '? extends', h: '`? extends T`: read as T, never add',
      p: ['`List<? extends Number>` accepts `List<Number>`, `List<Integer>`, `List<Double>`, `List<BigDecimal>`. Every element is **some** subtype of Number, so `Number n = xs.get(0)` is safe and `sum` can call `doubleValue()`. That is why it is called an **upper-bounded** wildcard: the element type is at most `Number`.',
        'Adding is forbidden: `xs.add(Integer.valueOf(1))` fails because the actual list might be a `List<Double>`. Even `xs.add(someNumber)` fails, since the list might be a `List<Integer>` and `someNumber` a `Double`. Only `null` can be added. So a `? extends` parameter is a **producer**: the method takes values out of it. `addAll(Collection<? extends E> c)` is the canonical JDK example: it reads from `c`.'],
      c: ['tip', 'If a method only reads Ts from a parameter, declare it `? extends T`.'], on: ['prod'], f: [['prod', 'cons', 'good', 'values out']], o: { mem: { c: ['List<? extends Number> xs = List.of(1, 2)', 'Number n = xs.get(0);   ✓', 'xs.add(3);   ✗ — the list could be List<Double>'], hl: [2] } }, note: 'static double sum(Collection<? extends Number> xs) { double s = 0; for (Number n : xs) s += n.doubleValue(); return s; }', m: ['1', 'Number', 'null only'] },
    { tag: 'CONCEPT', n: '? super', h: '`? super T`: add Ts, read only Object',
      p: ['`List<? super Integer>` accepts `List<Integer>`, `List<Number>`, `List<Object>`: any list whose element type is Integer **or a supertype**. Whatever it is, an `Integer` fits in it, so `dst.add(42)` is safe. This is the **lower-bounded** wildcard: the element type is at least Integer.',
        'Reading is weak: `dst.get(0)` returns `Object`, because the list might be a `List<Object>` holding strings put there by someone else. So a `? super` parameter is a **consumer**: the method puts values into it. JDK examples: the destination of `Collections.copy`, `Collections.addAll(Collection<? super T> c, T... elems)`, and every functional parameter that **receives** values: `Comparator<? super T>`, `Predicate<? super T>`, `Consumer<? super T>`.'],
      c: ['tip', 'If a method only puts Ts into a parameter (or passes Ts to it), declare it `? super T`.'], on: ['cons'], f: [['prod', 'cons', 'good', 'values in']], o: { mem: { c: ['List<? super Integer> dst = new ArrayList<Number>()', 'dst.add(42);   ✓ — Integer fits any supertype list', 'Object o = dst.get(0);   // only Object is known'], hl: [1] } }, note: 'static void fill(List<? super Integer> dst, int n) { for (int i = 0; i < n; i++) dst.add(i); }', m: ['1', 'Object', 'Integer'] },
    { tag: 'THEORY', n: 'PECS', h: 'Theory: PECS, Producer Extends, Consumer Super',
      p: ['Joshua Bloch’s mnemonic (Effective Java, Item 31): for each parameter of a generic API, ask whether it **produces** Ts for you (use `? extends T`) or **consumes** Ts from you (use `? super T`). If it does both, use the exact type `T`. If it does neither (only size, clear), use `?`. The textbook result is `static <T> void copy(List<? super T> dest, List<? extends T> src)`.',
        'Apply it to function parameters too, which surprises people: a `Comparator<T>` **consumes** Ts (you pass them to `compare`), so it is `Comparator<? super T>`; a `Function<T, R>` consumes T and produces R, so it is `Function<? super T, ? extends R>`. That is exactly how `Stream.map` and `Comparator.comparing` are declared. Correct PECS lets a `Comparator<Object>` sort a `List<String>`.'],
      c: ['key', 'Producer → `? extends T`; consumer → `? super T`; both → `T`; neither → `?`.'], on: ['prod', 'cons'], f: [['prod', 'cons', 'good', 'copy(dst, src)']], o: { mem: { c: ['copy(List<? super T> dest, List<? extends T> src)', 'sort(List<T> list, Comparator<? super T> c)', '<R> Stream<R> map(Function<? super T, ? extends R> mapper)'], hl: [0] } }, note: 'Collections.copy(List<? super T> dest, List<? extends T> src)', m: ['2', 'src: T', 'dest: T'] },
    { tag: 'CONCEPT', n: 'Wildcard subtyping', h: 'Wildcard types form their own hierarchy',
      p: ['Invariance forbids `List<Integer>` → `List<Number>`, but wildcard types are supertypes of many parameterisations: `List<Integer>` is a subtype of `List<? extends Integer>`, which is a subtype of `List<? extends Number>`, which is a subtype of `List<?>`. On the other side, `List<Number>` and `List<Object>` are subtypes of `List<? super Integer>`.',
        'That is why the call sites “just work”: passing a `List<Integer>` to a `List<? extends Number>` parameter is an ordinary widening. Arrays still have their own covariance (`Integer[]` is a `Number[]`), with run-time checks; wildcards give a similar flexibility to generics, but with the unsafe operations removed at compile time instead of checked at run time.'],
      c: ['key', '`List<?>` is the supertype of every List parameterisation; `? extends` and `? super` sit in between.'], on: ['unk', 'prod', 'cons'], o: { mem: { c: ['List<Integer> <: List<? extends Integer> <: List<? extends Number> <: List<?>', 'List<Number> <: List<? super Integer>', 'List<Object> <: List<? super Integer>'], hl: [0] } }, note: 'List<? extends Number> a = ints;   List<? super Integer> b = numbers;   List<?> c = anything;', m: ['3', '—', '—'] },
    { tag: 'THEORY', n: 'Capture', h: 'Theory: capture conversion gives each `?` a fresh, nameless type',
      p: ['When the compiler sees an expression of type `List<?>`, it replaces the `?` with a fresh type variable, printed in errors as `capture#1 of ?` (or `CAP#1`). It is some specific type, but nobody can name it. So `xs.get(0)` has type `CAP#1`, and `xs.add(xs.get(0))` fails: the second expression is a **different** capture, `CAP#2`, and the compiler cannot prove they are equal.',
        'The fix is a **capture helper**: a private generic method that gives the unknown type a name. `static void swap(List<?> l, int i, int j) { swapHelper(l, i, j); }` and `private static <T> void swapHelper(List<T> l, int i, int j) { T t = l.get(i); l.set(i, l.get(j)); l.set(j, t); }`. Inference binds `T` to the captured type once, so set and get agree. `Collections.swap` and `reverse` are written this way.'],
      c: ['tip', 'An error mentioning “capture#1 of ?” usually means: add a private generic helper that names the type.'], on: ['cap', 'unk'], f: [['unk', 'cap', 'good', 'T := CAP#1']], o: { mem: { c: ['List<?> l → List<CAP#1>', 'l.set(0, l.get(1))   // error: Object cannot be converted to CAP#1', 'swapHelper(List<T> l): T = CAP#1 → set/get agree ✓'], hl: [2] } }, note: 'private static <T> void swapHelper(List<T> l, int i, int j) { T t = l.get(i); l.set(i, l.get(j)); l.set(j, t); }', m: ['1', 'CAP#1', 'CAP#1 via helper'] },
    { tag: 'PROBLEM', n: 'Wildcard returns', h: 'Problem: wildcards in return types push the pain onto callers',
      p: ['`List<? extends Number> loadScores()` compiles, but every caller now holds a list they cannot add to and must reason about capture. Bloch’s rule: **do not use wildcard types as return types**. Return a concrete parameterisation (`List<Number>`, `List<Integer>`) or a type parameter (`<T> List<T>`), so callers get a normal, usable type.',
        'The same holds for fields and local variables: a field typed `List<? extends Shape>` is read-only in practice, which is sometimes exactly what you want (a deliberately read-only view) but usually an accident. Wildcards belong on **parameters**, where they widen what callers may pass. If users of your API must think about wildcards to call it, the signature is probably wrong.'],
      c: ['warn', 'Wildcards on parameters widen what callers can pass; on return types they restrict what callers can do.'], bad: ['unk'], on: ['prod'], o: { mem: { c: ['List<? extends Number> load()   // caller: read-only, capture errors', 'List<Number> load()   // caller: normal list', '<T extends Number> List<T> load(Class<T> type)'], hl: [0] } }, note: 'static List<Number> loadScores()   // not List<? extends Number>', m: ['—', '—', '—'] },
    { tag: 'CONCEPT', n: '? vs T', h: '`List<?>` versus `<T> List<T>`: when the name matters',
      p: ['`static int count(List<?> xs)` and `static <T> int count(List<T> xs)` accept the same arguments. The wildcard version is simpler, and Bloch recommends it **when the type parameter appears only once**. The type-parameter version is needed as soon as you must relate two things: `static <T> void addFirst(List<T> xs, T x)` guarantees x matches the list; with `List<?>` you could not add at all.',
        'Similarly `<T> void copy(List<? super T> dst, List<? extends T> src)` needs `T` to connect the two wildcards: “whatever src produces, dst can consume”. Without it, `copy(List<?> dst, List<?> src)` would allow nothing. A good public API often has a simple wildcard signature backed by a private generic helper, exactly the capture pattern.'],
      c: ['key', 'Use `?` when the type is mentioned once; use `T` when two places must agree.'], on: ['unk', 'cap'], o: { mem: { c: ['int count(List<?> xs)   // T appears once → wildcard', '<T> void addFirst(List<T> xs, T x)   // must agree → T', '<T> void copy(List<? super T> d, List<? extends T> s)   // T links them'], hl: [1] } }, note: 'public static void swap(List<?> l, int i, int j)   // public wildcard, private <T> helper', m: ['2', '—', '—'] },
    { tag: 'CASE', n: 'Read JDK APIs', h: 'Case: decoding the JDK’s scariest signatures',
      p: ['`<R> Stream<R> map(Function<? super T, ? extends R> mapper)`: the function consumes Ts (super) and produces Rs (extends), so a `Function<Object, String>` can map a `Stream<Integer>` into a `Stream<CharSequence>`. `static <T, U extends Comparable<? super U>> Comparator<T> comparing(Function<? super T, ? extends U> keyExtractor)`: the key type must be comparable (with `? super` for subclasses), and the extractor follows PECS.',
        '`public static <T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)`: T is comparable to itself or a supertype, the collection produces Ts (so a `List<Apple>` works with `T = Fruit` or `T = Apple`), and `Object &` keeps the old erased signature. `boolean removeIf(Predicate<? super E> filter)`: the predicate consumes elements. Once you know PECS, each wildcard has an obvious reason.'],
      c: ['tip', 'Read each wildcard by asking: does this produce Ts for the method, or consume them?'], on: ['prod', 'cons'], o: { mem: { c: ['map(Function<? super T, ? extends R>)', 'comparing(Function<? super T, ? extends U>) with U extends Comparable<? super U>', 'max(Collection<? extends T>) with T extends Object & Comparable<? super T>'], hl: [0] } }, note: 'Comparator<Object> byText = Comparator.comparing(Object::toString);  ints.sort(byText);   // ? super T', m: ['4', '—', '—'] },
    { tag: 'CONCEPT', n: 'Your APIs', h: 'Apply PECS to your own functional parameters',
      p: ['A homemade `static <T> List<T> filter(List<T> xs, Predicate<T> p)` rejects a reusable `Predicate<Object> notNull = Objects::nonNull` when `T = String`, and rejects a `List<Integer>` when the caller wants `List<Number>` back. The PECS version, `static <T> List<T> filter(Collection<? extends T> xs, Predicate<? super T> p)`, accepts both and lets the caller choose `T`.',
        'For mappers: `static <T, R> List<R> mapAll(Collection<? extends T> xs, Function<? super T, ? extends R> f)`. With these signatures, generic utilities compose like the JDK’s own. The rule of thumb: every `Predicate`, `Consumer`, `Comparator` parameter gets `? super T`; every `Supplier` or input collection gets `? extends T`; every `Function` gets both.'],
      c: ['tip', 'Predicate/Consumer/Comparator → `? super T`; Supplier/source collection → `? extends T`; Function → both.'], on: ['prod', 'cons'], f: [['prod', 'cons', 'good', 'filter/map']], o: { mem: { c: ['filter(Collection<? extends T> xs, Predicate<? super T> p)', 'Predicate<Object> notNull works for any T', 'List<Number> out = filter(ints, notNull)   // T = Number'], hl: [2] } }, note: 'static <T, R> List<R> mapAll(Collection<? extends T> xs, Function<? super T, ? extends R> f)', m: ['2', 'T', 'R'] },
    { tag: 'TRADE-OFF', n: 'Use-site variance', h: 'Trade-off: Java’s use-site variance versus declaration-site variance',
      p: ['Java puts variance at the **use site**: every method signature that wants flexibility must say `? extends` or `? super`, which is why JDK signatures are long. Kotlin and Scala add **declaration-site** variance: Kotlin’s `interface Source<out T>` declares once that the type only produces Ts, so `Source<Int>` is automatically a `Source<Number>` everywhere; C# has `out` and `in` on interfaces.',
        'Java’s approach is more flexible (a `List` can be read-only in one method and write-only in another) but noisier, and many developers skip wildcards, producing APIs that reject reasonable calls. A practical compromise: use wildcards in **public library APIs** and generic utilities, where callers vary; skip them in internal application code where every call site uses the same type.'],
      c: ['tip', 'Spend wildcard effort on reusable APIs; keep internal code simple.'], on: ['prod', 'cons'], dim: ['cap'], o: { mem: { c: ['Java: void sum(List<? extends Number> xs)   // at each use', 'Kotlin: interface Source<out T>   // once, at declaration', 'C#: IEnumerable<out T>, IComparer<in T>'], hl: [1] } }, note: 'Kotlin: List<out E> is covariant by declaration; Java: List<? extends E> at every use', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: wildcards and PECS, answered',
      p: ['“What is PECS?” Producer extends, consumer super: read from `? extends T`, write to `? super T`, as in `copy(List<? super T> dst, List<? extends T> src)`. “Why can’t you add to `List<? extends Number>`?” It may be a `List<Double>`, so an Integer could corrupt it; only null is allowed. “What can you read from `List<? super Integer>`?” Only `Object`.',
        '“Difference between `List<?>` and `List<Object>`?” `List<?>` accepts any list but is read-only (except null); `List<Object>` is a specific type that accepts any element but not a `List<String>` argument. “What is capture?” The compiler’s fresh type for each `?`; fix errors with a generic helper method. “Should methods return wildcard types?” No.'],
      c: ['tip', 'Use `Collections.copy` as the running example: it shows both halves of PECS in one line.'], on: ['prod', 'cons', 'unk', 'cap'], note: 'copy(List<? super T> dest, List<? extends T> src)   ·   only null into ? extends   ·   Object out of ? super', m: ['6', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: wildcards in one table',
      p: ['Wildcards trade operations for flexibility. `? extends T` lets any subtype list in and gives you Ts out; `? super T` lets any supertype list in and takes Ts; `?` accepts everything and gives Object. Capture is the compiler’s name for the unknown type; a generic helper fixes capture errors. Wildcards go on parameters, not return types.',
        'Next: type erasure, the reason generic type arguments vanish at run time, and its consequences: no `new T()`, no generic arrays, bridge methods and heap pollution.'],
      c: ['key', 'PECS: producer extends, consumer super.'], on: ['prod', 'cons', 'unk', 'cap'],
      table: { head: ['Type', 'Accepts', 'get() gives', 'add() takes', 'Use for'], rows: [['List<T>', 'List<T> only', 'T', 'T', 'read and write'], ['List<? extends T>', 'List<T>, List<Sub>', 'T', 'null only', 'producers'], ['List<? super T>', 'List<T>, List<Super>', 'Object', 'T', 'consumers'], ['List<?>', 'any List', 'Object', 'null only', 'size, print, clear'], ['List<Object>', 'List<Object> only', 'Object', 'anything', 'mixed contents']] },
      note: 'Predicate/Consumer/Comparator<? super T>   ·   Supplier/source<? extends T>   ·   Function<? super T, ? extends R>', m: ['4', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Producer and consumer parameters, PECS copy, List<?> and a capture helper.', src: `static double sum(Collection<? extends Number> xs) {          // producer
    double s = 0;
    for (Number n : xs) s += n.doubleValue();
    return s;
}
static void addRange(List<? super Integer> dst, int n) {      // consumer
    for (int i = 1; i <= n; i++) dst.add(i);
}
static <T> void copy(List<? super T> dst, List<? extends T> src) {
    for (T t : src) dst.add(t);
}
static String describe(List<?> xs) {                          // any list, read as Object
    return xs.size() + " item(s), first=" + (xs.isEmpty() ? "-" : xs.get(0));
}
static void swap(List<?> l, int i, int j) { swapHelper(l, i, j); }
static <T> void swapHelper(List<T> l, int i, int j) {          // names the captured type
    T t = l.get(i);
    l.set(i, l.get(j));
    l.set(j, t);
}

List<Integer> ints = List.of(1, 2, 3);
List<Double> doubles = List.of(0.5, 0.25);
System.out.println(sum(ints) + " " + sum(doubles));

List<Number> numbers = new ArrayList<>();
List<Object> objects = new ArrayList<>();
addRange(numbers, 3);
addRange(objects, 2);
copy(objects, List.of("a", "b"));
System.out.println(numbers + " " + objects);

System.out.println(describe(objects) + " | " + describe(List.of()));

List<String> letters = new ArrayList<>(List.of("x", "y", "z"));
swap(letters, 0, 2);
System.out.println(letters);

List<Integer> nums = new ArrayList<>(List.of(100, 9, 10));
Comparator<Object> byText = Comparator.comparing(Object::toString);   // a Comparator<Object>…
nums.sort(byText);                                                      // …sorts a List<Integer>
System.out.println(nums);`, out: `6.0 0.75
[1, 2, 3] [1, 2, a, b]
4 item(s), first=1 | 0 item(s), first=-
[z, y, x]
[10, 100, 9]` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'PECS in your own utility methods: reusable predicates and mappers across types.', src: `static <T> List<T> filter(Collection<? extends T> xs, Predicate<? super T> keep) {
    List<T> out = new ArrayList<>();
    for (T x : xs) if (keep.test(x)) out.add(x);
    return out;
}
static <T, R> List<R> mapAll(Collection<? extends T> xs, Function<? super T, ? extends R> f) {
    List<R> out = new ArrayList<>();
    for (T x : xs) out.add(f.apply(x));
    return out;
}

Predicate<Object> notNull = Objects::nonNull;           // one predicate for every type
Function<Object, String> tag = o -> "#" + o;             // one mapper for every type

List<Integer> ints = Arrays.asList(3, null, 7);
List<Number> asNumbers = filter(ints, notNull);          // T = Number, source of Integers
List<String> words = filter(List.of("a", "", "b"), s -> !s.isEmpty());
List<CharSequence> tags = mapAll(asNumbers, tag);        // R = CharSequence, f returns String
System.out.println(asNumbers + " " + words + " " + tags);

Map<String, List<Integer>> byLen = new TreeMap<>();
for (String w : List.of("hi", "hey", "yo", "hello"))
    byLen.computeIfAbsent(w.length() + "", k -> new ArrayList<>()).add(w.length());
System.out.println(byLen);`, out: `[3, 7] [a, b] [#3, #7]
{2=[2, 2], 3=[3], 5=[5]}` },
  ],
  quiz: [
    ['Which parameter type lets a method add Integers to the caller’s list of Numbers?', ['List<? extends Integer>', 'List<? super Integer>', 'List<?>'], 1, 'Consumer super.'],
    ['What can you add to a `List<? extends Number>`?', ['Any Number', 'Integers only', 'Only null'], 2, 'The actual list might be a List<Double>.'],
    ['How should a Comparator parameter for elements of type T be declared?', ['Comparator<T>', 'Comparator<? extends T>', 'Comparator<? super T>'], 2, 'It consumes Ts, so super.'],
  ],
  cheat: ['List<? extends T>: accepts subtype lists; read T; add only null (producer).', 'List<? super T>: accepts supertype lists; add T; read Object (consumer).', 'List<?>: any list; read Object; add null; for size/print/clear.', 'PECS: producer extends, consumer super; both → T; neither → ?.', 'copy(List<? super T> dst, List<? extends T> src); map(Function<? super T, ? extends R>).', 'Predicate/Consumer/Comparator<? super T>; Supplier/source<? extends T>.', 'capture#1 of ? errors → private <T> helper method.', 'No wildcards in return types; ? when the type appears once, T when two places must agree.'],
}),
'type-erasure': lesson({
  min: 24,
  learn: ['Explain type erasure: what javac removes, what it replaces type variables with, and why Java 5 chose it', 'Know what survives in the class file (Signature attributes) versus what objects carry at run time', 'Work around the restrictions: no `new T()`, no `T.class`, no `instanceof T`, no generic arrays, no overloads with the same erasure', 'Explain bridge methods and spot them with reflection', 'Define reifiable types and heap pollution, and use `@SafeVarargs` correctly', 'Compare erasure with reified generics (C#) and Project Valhalla’s direction'],
  met: ['Erased', 'Casts', 'Bridges'],
  boxes: [['src', 'Source', 'code', 'List<String>, T'], ['javac', 'javac', 'shield', 'check, erase, cast'], ['cls', 'Class file', 'doc', 'List, Object + Signature'], ['rt', 'Run time', 'chip', 'no type arguments']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SOURCE → BYTECODE', c: ['class Box<T> { T v; T get() }        → class Box { Object v; Object get() }', 'String s = box.get();                 → String s = (String) box.get();   // checkcast', '<T extends Number> T max(List<T>)     → Number max(List)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why do `new T()`, `T.class` and `new List<String>[10]` all fail to compile?',
      p: ['Inside `class Repo<T>`, each of these looks reasonable: `T item = new T();`, `Class<T> c = T.class;`, `if (o instanceof T)`, `T[] items = new T[10];`. All four are compile errors. So is overloading `void save(List<Order> xs)` with `void save(List<Customer> xs)` (“name clash: … have the same erasure”), and so is `catch (MyException<String> e)`.',
        'Every one of these has the same root cause: **type erasure**. Generic type arguments exist for the compiler, which checks them and then deletes them; the running program never knows that a list is a `List<String>`. This lesson shows what javac actually emits, what survives for reflection, the workarounds for each restriction, bridge methods, and heap pollution from varargs.'],
      c: ['key', 'Generics are a compile-time feature: after checking, javac erases the type arguments.'], on: ['src'], bad: ['rt'], note: 'T x = new T();   T.class;   o instanceof T;   new T[10];   // all: compile errors', m: ['4', '—', '—'] },
    { tag: 'THEORY', n: 'Erasure', h: 'Theory: javac replaces type variables with their bounds and inserts casts',
      p: ['Erasure (JLS 4.6) maps each type to a non-generic one: `List<String>` becomes `List`, a type variable becomes its **leftmost bound** (`Object` if unbounded, `Number` for `<T extends Number>`). Method bodies are compiled against the erased types, and wherever a generic value flows into a specific type, javac inserts a **checkcast**: `String s = list.get(0)` compiles to `(String) list.get(0)`.',
        'The design goal in 2004 was **migration compatibility**: generic code had to run on the same JVM and interoperate with millions of lines of non-generic code and libraries, in both directions, without recompiling. Erasure achieved it with no JVM changes at all: a generic `ArrayList<E>` compiles to the same `ArrayList` that old code used. The price is everything listed in the setup step.'],
      c: ['key', 'Type variable → first bound; parameterised type → raw type; plus casts where values leave generic code.'], on: ['javac', 'cls'], f: [['src', 'javac', 'good', 'check'], ['javac', 'cls', 'good', 'erase']], o: { mem: { c: ['T get()   → Object get()', '<T extends Comparable<T>> T max(…)   → Comparable max(…)', 'String s = b.get();   → checkcast java/lang/String'], hl: [2] } }, note: 'javap -c Main → invokevirtual Box.get:()Ljava/lang/Object;  checkcast #12 // class java/lang/String', m: ['all', '1 per read', '0'] },
    { tag: 'CONCEPT', n: 'What survives', h: 'What survives: declared signatures, not the arguments of an object',
      p: ['Erasure does not delete everything. The class file keeps a **Signature attribute** for generic classes, fields, methods and superclasses, so reflection can see that a field is declared `List<String>`, that a method returns `Map<String, Integer>`, and that `class OrderRepo extends Repo<Order>`. `Field.getGenericType()`, `Method.getGenericReturnType()` and `Class.getGenericSuperclass()` return `ParameterizedType` objects describing them.',
        'What is **not** stored is the type argument of an **object**: `new ArrayList<String>()` creates an `ArrayList`, full stop. So `list.getClass()` is the same for every parameterisation and you cannot ask a list what it holds. Frameworks exploit the first fact: a subclass such as `new TypeReference<List<Order>>() {}` records `List<Order>` in its declared superclass, which Jackson and Spring read at run time (next lesson).'],
      c: ['tip', 'Declarations keep their generic types (reflection can read them); instances do not.'], on: ['cls'], dim: ['rt'], o: { mem: { c: ['field  List<String> names → getGenericType(): List<String> ✓', 'class OrderRepo extends Repo<Order> → getGenericSuperclass(): Repo<Order> ✓', 'new ArrayList<String>() → just ArrayList at run time'], hl: [1] } }, note: '((ParameterizedType) OrderRepo.class.getGenericSuperclass()).getActualTypeArguments()[0]   // Order', m: ['—', '—', '—'] },
    { tag: 'PROBLEM', n: 'No new T()', h: 'Problem: no `new T()`, `T.class` or `instanceof T`, and the fixes',
      p: ['At run time `T` is just `Object` (or its bound), so `new T()` would mean `new Object()`, `T.class` would be `Object.class`, and `x instanceof T` would always be true. The compiler rejects them rather than silently doing the wrong thing. The same applies to `T.someStaticMethod()`.',
        'The fix is to pass the information in explicitly. A **class token**: `Repo(Class<T> type)` lets you call `type.getDeclaredConstructor().newInstance()`, `type.cast(o)`, `type.isInstance(o)` and `type.getSimpleName()`. A **supplier**: `Repo(Supplier<T> factory)` with `Order::new` creates instances without reflection and works for any constructor. Since Java 8, a `Supplier` is usually the cleaner choice; a `Class<T>` is needed when you must also check or cast types.'],
      c: ['tip', 'Need to create Ts? Pass `Supplier<T>`. Need to check or cast to T? Pass `Class<T>`.'], on: ['src'], bad: ['rt'], o: { mem: { c: ['new T()   ✗  → Supplier<T> factory: factory.get()', 'T.class   ✗  → Class<T> type', 'o instanceof T   ✗  → type.isInstance(o), type.cast(o)'], hl: [0] } }, note: 'class Pool<T> { Pool(Supplier<T> make) { … } }   new Pool<>(StringBuilder::new)', m: ['3', '—', '—'] },
    { tag: 'PROBLEM', n: 'Generic arrays', h: 'Problem: why `new T[n]` and `new List<String>[n]` are forbidden',
      p: ['Arrays are **reified** and covariant: a `String[]` knows its component type and checks every store. A `List<String>[]` would erase to `List[]`, so the store check could only verify “is a List”. Then `Object[] objs = lists; objs[0] = List.of(42);` would pass the check, and a later `String s = lists[0].get(0)` would fail with a `ClassCastException` nowhere near the bug. To prevent this, creating generic arrays is illegal.',
        'Workarounds: use `List<List<String>>` instead of arrays of generics; inside a generic class, store `Object[]` and cast on the way out, as `ArrayList` does with its `elementData` (or the unchecked `(T[]) new Object[n]`, which must never escape the class); with a class token, `(T[]) Array.newInstance(type, n)` creates a real `T[]`; and to get a typed array from a collection, `list.toArray(String[]::new)` (Java 11).'],
      c: ['warn', '`(T[]) new Object[n]` is safe only while the array stays private: returning it as T[] causes ClassCastException at the caller.'], on: ['rt'], bad: ['cls'], o: { mem: { c: ['new List<String>[10]   // error: generic array creation', 'ArrayList<E>: Object[] elementData + (E) cast in get()', 'list.toArray(String[]::new)   // Java 11: typed array'], hl: [1] } }, note: 'T[] a = (T[]) java.lang.reflect.Array.newInstance(type, n);   // real T[] via Class<T>', m: ['—', '1', '—'] },
    { tag: 'CONCEPT', n: 'Same erasure', h: 'Overloads, catch clauses and Throwable: more erasure rules',
      p: ['`void save(List<Order> xs)` and `void save(List<Customer> xs)` both erase to `save(List)`, two methods with the same descriptor in one class, so javac reports a **name clash**. Rename them (`saveOrders`, `saveCustomers`) or merge them with a type parameter. The same erasure rule stops a class from implementing both `Comparable<A>` and `Comparable<B>`.',
        'Exceptions are matched at run time by class, so the type argument would be unknowable: a generic class cannot extend `Throwable` (`class Failure<T> extends Exception` is illegal), and you cannot catch a type variable. You **can** declare `<X extends Throwable> void run() throws X`, which is how `Optional.orElseThrow(Supplier<? extends X>)` throws the caller’s exception type and how the sneaky-throw trick from M10 works.'],
      c: ['key', 'Two methods whose parameters differ only in type arguments clash after erasure.'], on: ['cls'], bad: ['src'], o: { mem: { c: ['save(List<Order>) / save(List<Customer>) → both save(List)   ✗', 'class Failure<T> extends Exception   ✗', '<X extends Throwable> T orElseThrow(Supplier<? extends X>) throws X   ✓'], hl: [0] } }, note: 'error: name clash: save(List<Customer>) and save(List<Order>) have the same erasure', m: ['2', '—', '—'] },
    { tag: 'THEORY', n: 'Bridge methods', h: 'Theory: bridge methods keep overriding working after erasure',
      p: ['`class Node<T> { void set(T v) }` erases to `set(Object)`. `class IntNode extends Node<Integer> { @Override void set(Integer v) }` declares `set(Integer)`, which after erasure is a **different** method that does not override `set(Object)`. Polymorphism would break: a call through a `Node<Integer>` reference would run the base method. javac fixes this by generating a synthetic **bridge** in `IntNode`: `void set(Object v) { set((Integer) v); }`.',
        'Bridges are visible: `Method.isBridge()` and `isSynthetic()` are true, and they appear in stack traces. They also explain a puzzle: calling `set("text")` on a **raw** `Node` reference that points to an `IntNode` throws `ClassCastException` inside the bridge’s cast. Every `compareTo(Object)` in a class implementing `Comparable<T>` and covariant return overrides (`clone()` returning the subclass) are bridges too.'],
      c: ['key', 'A bridge is a compiler-generated erased-signature method that casts and delegates to your real override.'], on: ['cls', 'rt'], f: [['cls', 'rt', 'good', 'bridge set(Object)']], o: { mem: { c: ['IntNode.set(Integer)   // yours', 'IntNode.set(Object)  [bridge, synthetic] → set((Integer) v)', 'raw node.set("x") → bridge cast → ClassCastException'], hl: [1] } }, note: 'for (Method m : IntNode.class.getDeclaredMethods()) System.out.println(m + " bridge=" + m.isBridge());', m: ['—', '1', '1'] },
    { tag: 'THEORY', n: 'Reifiable', h: 'Theory: reifiable types, and where `instanceof` is allowed',
      p: ['A type is **reifiable** if its run-time representation carries all its information: primitives, non-generic classes, raw types, unbounded wildcard types such as `List<?>`, and arrays of those. `List<String>` and `T` are **not** reifiable. `instanceof` and array creation need reifiable types, which is why `o instanceof List<?>` compiles and `o instanceof List<String>` usually does not.',
        'Since Java 16, `instanceof` with a parameterised type is allowed when the check is **provably safe** from the static type: given `Collection<String> c`, `c instanceof List<String> l` compiles, because if `c` is a List at all, it is a `List<String>`. Casting to a non-reifiable type, like `(List<String>) obj`, compiles with an **unchecked** warning: only `List` is checked at run time, and that is how heap pollution gets in.'],
      c: ['warn', '`(List<String>) obj` checks only “is a List”: an unchecked cast, a potential source of heap pollution.'], on: ['rt'], v: 'Java 16', o: { mem: { c: ['reifiable: int, String, List, List<?>, String[]', 'not reifiable: List<String>, T, List<? extends Number>', 'Collection<String> c; c instanceof List<String> l   ✓ (Java 16, provably safe)'], hl: [2] } }, note: 'if (o instanceof List<?> l) …   ·   (List<String>) o   // warning: unchecked cast', m: ['5', '—', '—'] },
    { tag: 'PROBLEM', n: 'Varargs pollution', h: 'Problem: generic varargs create generic arrays behind your back',
      p: ['`static <T> List<T> listOf(T... items)` takes a varargs parameter, which is an array, so a call with `T = List<String>` must create a `List<String>[]`, the very thing the language forbids you to write. javac allows it but warns at the declaration: “possible heap pollution from parameterized vararg type”. The array is typed by erasure, and if the method stores into it or lets it escape, types can be violated.',
        'Effective Java (Item 32) shows the trap: `static <T> T[] toArray(T... args) { return args; }` and `static <T> T[] pickTwo(T a, T b, T c) { return toArray(a, b); }`. Inside `pickTwo`, `T` is erased, so `toArray` receives an **`Object[]`**; returning it to a caller that expects `String[]` throws `ClassCastException` on assignment, in code with no visible cast at all.'],
      c: ['warn', 'Never return or store a generic varargs array, and never let untrusted code see it.'], bad: ['cls', 'rt'], o: { mem: { c: ['pickTwo("a", "b", "c") → toArray(a, b) creates Object[]', 'String[] r = pickTwo(…)   // checkcast String[] fails', 'ClassCastException: [Ljava.lang.Object; cannot be cast to [Ljava.lang.String;'], hl: [2] } }, note: 'static <T> T[] toArray(T... args) { return args; }   // unsafe: exposes the varargs array', m: ['1', '1', '—'] },
    { tag: 'CONCEPT', n: '@SafeVarargs', h: '`@SafeVarargs`: promise the method handles its varargs array safely',
      p: ['A generic varargs method is **safe** if it neither stores anything into the varargs array nor lets a reference to the array escape (return it, store it in a field, pass it to code that might). Reading the elements, as `List.of`, `Arrays.asList`, `Stream.of`, `EnumSet.of` and `Collections.addAll` do, is fine. Annotate such methods with `@SafeVarargs` (Java 7) to suppress the warnings at both the declaration and the call sites.',
        'The annotation is allowed only where the method cannot be overridden: `static` and `final` methods and constructors (Java 7), and `private` instance methods (Java 9), since an override might break the promise. It is a promise you make, not something the compiler verifies, so add it only after checking the two rules. Passing the array to another `@SafeVarargs` method is allowed.'],
      c: ['tip', 'Safe = no writes into the array and no reference to it escapes; only then add @SafeVarargs.'], on: ['src', 'javac'], v: 'Java 7 (private: Java 9)', o: { mem: { c: ['@SafeVarargs static <T> List<T> flatten(List<? extends T>... lists)', 'reads lists[i] only → safe', 'allowed on static, final, constructors, private (9)'], hl: [1] } }, note: '@SafeVarargs static <E> List<E> of(E... elements)   // java.util.List', m: ['1', '—', '—'] },
    { tag: 'TRADE-OFF', n: 'Erasure vs reified', h: 'Trade-off: erasure versus reified generics',
      p: ['C# chose **reified** generics in 2005: `List<int>` is a real type at run time, `typeof(T)` and `new T()` work, and value types avoid boxing. It required a new runtime and broke binary compatibility with .NET 1.x collections. Java chose erasure: zero JVM changes, full interoperability with legacy code and libraries, and one class per generic type, at the cost of casts, boxing and the restrictions in this lesson.',
        'Erasure also had a lucky side effect: other JVM languages (Scala, Kotlin, Clojure) can use their own type systems without fighting a reified one. Project **Valhalla** is changing the picture gradually: value classes (preview builds) reduce boxing costs, and future work aims at generics over primitives and value types, specialising where it matters while keeping erasure’s compatibility for reference types.'],
      c: ['key', 'Erasure bought compatibility and simplicity; reification buys run-time type knowledge and unboxed generics.'], on: ['cls', 'rt'], o: { mem: { c: ['Java: erasure → compatible, one class, casts + boxing', 'C#: reified → typeof(T), new T(), List<int> unboxed', 'Valhalla: value classes → toward generics over values'], hl: [0] } }, note: 'C#: typeof(T), new T() with where T : new()   ·   Java: Class<T>, Supplier<T>', m: ['—', '—', '—'] },
    { tag: 'CASE', n: 'A typed container', h: 'Case: a typed heterogeneous container with `Class<T>` keys',
      p: ['Effective Java’s **typesafe heterogeneous container** (Item 33) uses the class token as a key: `Map<Class<?>, Object> map; <T> void put(Class<T> type, T value) { map.put(type, type.cast(value)); } <T> T get(Class<T> type) { return type.cast(map.get(type)); }`. One map holds a `String`, an `Integer` and a `Locale`, and every `get` returns the right type without unchecked casts, because `Class.cast` performs a real, checked cast.',
        'The `type.cast(value)` in `put` defends against raw-type callers sneaking in the wrong type. The limitation is erasure again: `Class<List<String>>` does not exist, so you cannot key by `List<String>` versus `List<Integer>`. That gap is what **super type tokens** (`TypeReference`, `ParameterizedTypeReference`) fill, using the Signature attribute of an anonymous subclass. The next lesson builds one.'],
      c: ['tip', '`Class.cast` is a checked cast: use it instead of `(T) obj` whenever you hold a `Class<T>`.'], on: ['src', 'rt'], o: { mem: { c: ['put(String.class, "ann") · put(Integer.class, 42)', 'get(Integer.class) → 42 typed Integer (Class.cast)', 'Class<List<String>>   // does not exist → super type tokens'], hl: [1] } }, note: '<T> T get(Class<T> type) { return type.cast(map.get(type)); }', m: ['3', '0 unchecked', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: type erasure, answered',
      p: ['“What is type erasure?” javac checks generic types, then replaces type variables with their bounds, parameterised types with raw types, and inserts casts; the run-time objects carry no type arguments. “Why?” Backward and migration compatibility with pre-Java-5 code, with no JVM change. “Consequences?” No `new T()`, `T.class`, `instanceof T`, generic arrays, overloads differing only in type arguments, or generic exceptions.',
        '“What is a bridge method?” A synthetic method javac adds so that an override with a specific parameter type still overrides the erased signature. “What is heap pollution?” A variable of a parameterised type referring to an object of another parameterisation, via raw types, unchecked casts or generic varargs. “When can you use @SafeVarargs?” On non-overridable methods that neither write to nor expose the varargs array.'],
      c: ['tip', 'Give the “why” (compatibility) before the list of restrictions: it shows you understand the design.'], on: ['src', 'javac', 'cls', 'rt'], note: 'erasure · bridge · reifiable · heap pollution · @SafeVarargs', m: ['6', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: erasure and its consequences',
      p: ['javac checks generics, then erases: type variables to their first bound, parameterised types to raw types, plus casts and bridge methods. Declared signatures survive for reflection; instances carry no type arguments. Pass `Class<T>` or `Supplier<T>` where you need run-time type knowledge, avoid generic arrays, and use `@SafeVarargs` only for methods that keep their varargs array private.',
        'Next: how frameworks recover the erased types: type tokens, Jackson’s `TypeReference`, Spring’s `ParameterizedTypeReference`, and the generic repository pattern.'],
      c: ['key', 'Checked at compile time, erased at run time: pass the type explicitly when you need it.'], on: ['src', 'javac', 'cls', 'rt'],
      table: { head: ['You want', 'Not allowed', 'Do this'], rows: [['create a T', 'new T()', 'Supplier<T> / Class<T>.getDeclaredConstructor().newInstance()'], ['check a type', 'o instanceof T', 'type.isInstance(o), type.cast(o)'], ['array of T', 'new T[n]', 'Object[] inside, Array.newInstance(type, n), toArray(T[]::new)'], ['two overloads', 'f(List<A>), f(List<B>)', 'different names'], ['generic exception', 'class E<T> extends Exception', 'fields of type Object or a non-generic class'], ['type args of an object', 'list.getClass() → List<String>', 'super type token (next lesson)']] },
      note: 'T → first bound   ·   List<String> → List   ·   + checkcast + bridges', m: ['6', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Erasure at run time, a bridge method found by reflection, class tokens and suppliers instead of new T().', src: `import java.lang.reflect.*;
import java.util.*;
import java.util.function.Supplier;

class Node<T> {
    T data;
    void set(T d) { data = d; }
}

class IntNode extends Node<Integer> {
    @Override void set(Integer d) { super.set(d * 10); }
}

class Factory<T> {
    private final Class<T> type;
    private final Supplier<T> make;
    Factory(Class<T> type, Supplier<T> make) { this.type = type; this.make = make; }
    T create() { return make.get(); }
    boolean accepts(Object o) { return type.isInstance(o); }
    @SuppressWarnings("unchecked")
    T[] array(int n) { return (T[]) Array.newInstance(type, n); }
}

public class Main {
    List<String> names;   // the declaration keeps its generic type

    public static void main(String[] args) throws Exception {
        List<String> a = new ArrayList<>();
        List<Integer> b = new ArrayList<>();
        System.out.println("same class: " + (a.getClass() == b.getClass()));
        System.out.println("declared: " + Main.class.getDeclaredField("names").getGenericType());

        List<String> bridges = new ArrayList<>();
        for (Method m : IntNode.class.getDeclaredMethods())
            bridges.add(m.getName() + "(" + m.getParameterTypes()[0].getSimpleName() + ") bridge=" + m.isBridge());
        Collections.sort(bridges);
        System.out.println(bridges);

        Node<Integer> n = new IntNode();
        n.set(4);                                   // goes through the bridge to set(Integer)
        System.out.println("data " + n.data);
        @SuppressWarnings({"rawtypes", "unchecked"})
        Node raw = n;
        try {
            raw.set("text");                        // bridge casts to Integer
        } catch (ClassCastException e) {
            System.out.println("raw call: ClassCastException in the bridge");
        }

        Factory<StringBuilder> f = new Factory<>(StringBuilder.class, StringBuilder::new);
        StringBuilder sb = f.create().append("built");
        StringBuilder[] arr = f.array(3);
        System.out.println(sb + " " + f.accepts(sb) + " " + f.accepts("str") + " " + arr.getClass().getSimpleName() + arr.length);

        String[] typed = List.of("x", "y").toArray(String[]::new);   // Java 11
        System.out.println(typed.getClass().getSimpleName() + " " + Arrays.toString(typed));
    }
}`, out: `same class: true
declared: java.util.List<java.lang.String>
[set(Integer) bridge=false, set(Object) bridge=true]
data 40
raw call: ClassCastException in the bridge
built true false StringBuilder[]3
String[] [x, y]` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Heap pollution from a generic varargs array (Effective Java Item 32), a safe @SafeVarargs method, and a typesafe heterogeneous container.', src: `import java.util.*;

public class Main {
    static <T> T[] toArray(T... args) { return args; }          // unsafe: exposes the array
    static <T> T[] pickTwo(T a, T b, T c) { return toArray(a, b); }

    @SafeVarargs
    static <T> List<T> flatten(List<? extends T>... lists) {   // safe: only reads
        List<T> out = new ArrayList<>();
        for (List<? extends T> l : lists) out.addAll(l);
        return out;
    }

    static final Map<Class<?>, Object> favorites = new HashMap<>();
    static <T> void put(Class<T> type, T value) { favorites.put(type, type.cast(value)); }
    static <T> T get(Class<T> type) { return type.cast(favorites.get(type)); }

    public static void main(String[] args) {
        String[] direct = toArray("a", "b");                     // fine: created as String[]
        System.out.println(direct.getClass().getSimpleName());
        try {
            String[] two = pickTwo("a", "b", "c");                 // Object[] arrives here
            System.out.println(two.length);
        } catch (ClassCastException e) {
            System.out.println("pickTwo: ClassCastException (got Object[])");
        }

        List<Number> all = flatten(List.of(1, 2), List.of(3.5));
        System.out.println(all);

        put(String.class, "Java");
        put(Integer.class, 0xcafe);
        String s = get(String.class);
        int i = get(Integer.class);
        System.out.println(s + " " + i);
    }
}`, out: `String[]
pickTwo: ClassCastException (got Object[])
[1, 2, 3.5]
Java 51966` },
  ],
  quiz: [
    ['What does an unbounded `T` erase to?', ['T', 'Object', 'Nothing'], 1, 'Type variables erase to their first bound, Object if none.'],
    ['Why does javac generate a bridge method in `IntNode extends Node<Integer>`?', ['For speed', 'So set(Integer) still overrides the erased set(Object)', 'For serialization'], 1, 'The bridge casts and delegates.'],
    ['Where is `@SafeVarargs` allowed?', ['Any method', 'static, final, private methods and constructors', 'Interfaces only'], 1, 'Only methods that cannot be overridden.'],
  ],
  cheat: ['Erasure: T → first bound, List<String> → List, plus checkcast at use sites.', 'Why: migration compatibility, no JVM change (Java 5).', 'Signature attribute keeps declared generic types (reflection); objects carry none.', 'No new T(), T.class, instanceof T → Supplier<T> / Class<T> (cast, isInstance).', 'No new T[] / List<String>[] → Object[] inside, Array.newInstance, toArray(T[]::new).', 'Same-erasure overloads clash; generic classes cannot extend Throwable.', 'Bridge methods: synthetic set(Object) → set((Integer) v); raw calls → CCE.', 'Generic varargs → heap pollution; @SafeVarargs only if the array is not written or exposed.'],
}),
'generics-in-frameworks': lesson({
  min: 24,
  learn: ['Navigate `java.lang.reflect.Type`: `Class`, `ParameterizedType`, `TypeVariable`, `WildcardType`, `GenericArrayType`', 'Build a super type token and explain why the anonymous subclass `{}` is essential', 'Use Jackson’s `TypeReference` and Spring’s `ParameterizedTypeReference` for `List<Order>` and friends', 'Explain how Spring Data resolves `T` and `ID` from `interface OrderRepository extends JpaRepository<Order, Long>`', 'Design generic wrappers (`Page<T>`, `ResponseEntity<T>`) and base classes that resolve their own type arguments', 'Avoid the traps: `TypeVariable` instead of a real type, lambdas, proxies and raw generic beans'],
  met: ['Tokens', 'Types resolved', 'Pitfalls'],
  boxes: [['json', 'JSON / HTTP body', 'doc', '[{"id":1}, …]'], ['tok', 'Type token', 'key', 'TypeReference<List<Order>>'], ['refl', 'Reflection', 'search', 'getGenericSuperclass()'], ['obj', 'List<Order>', 'check', 'typed result']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SUPER TYPE TOKEN', c: ['new TypeReference<List<Order>>() {}   // anonymous subclass Main$1', 'Main$1 extends TypeReference<List<Order>>   (Signature attribute)', 'getGenericSuperclass() → ParameterizedType → List<Order>'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does Jackson turn JSON into a `List<Order>` when `List<Order>.class` does not exist?',
      p: ['`mapper.readValue(json, Order.class)` works because `Order.class` tells Jackson what to build. For a list, `mapper.readValue(json, List.class)` compiles but returns a `List` of `LinkedHashMap`s: Jackson has no idea the elements should be `Order`s, and `List<Order>.class` is not legal Java because of erasure. The same problem hits `RestTemplate`, `WebClient`, Gson, caches and message converters.',
        'The answer is a trick from 2006: put the generic type in a place erasure does **not** touch, the declared superclass of a class, and read it back with reflection. Jackson’s `new TypeReference<List<Order>>() {}` and Spring’s `ParameterizedTypeReference` both do it. This lesson builds that trick from scratch, then shows how Spring Data uses the same reflection to find `T` and `ID` in your repository interfaces.'],
      c: ['key', 'Erasure removes type arguments from objects, not from class declarations: frameworks read the declarations.'], on: ['json', 'tok'], bad: ['obj'], note: 'List<Order> orders = mapper.readValue(json, List.class);   // actually List<LinkedHashMap>', m: ['0', '0', '1'] },
    { tag: 'THEORY', n: 'Type hierarchy', h: 'Theory: `java.lang.reflect.Type` and its four generic subtypes',
      p: ['Since Java 5, reflection can describe generic types with the `Type` interface. `Class` implements it for plain types (`String`, `int[]`, raw `List`). `ParameterizedType` describes `Map<String, List<Order>>`: `getRawType()` is `Map`, `getActualTypeArguments()` is `[String, List<Order>]`, recursively. `TypeVariable` is an unresolved `T`, with its bounds. `WildcardType` is `? extends Number`, with upper and lower bounds. `GenericArrayType` is `T[]` or `List<String>[]`.',
        'You meet them through `Field.getGenericType()`, `Method.getGenericReturnType()`, `getGenericParameterTypes()`, `Class.getGenericSuperclass()` and `getGenericInterfaces()`. A framework walking an object graph switches over these five kinds: a `Class` it can instantiate, a `ParameterizedType` it unpacks, a `TypeVariable` it must **resolve** against a concrete subclass or it fails.'],
      c: ['key', 'Class = plain; ParameterizedType = Foo<Bar>; TypeVariable = T; WildcardType = ? extends X; GenericArrayType = T[].'], on: ['refl'], o: { mem: { c: ['Map<String, List<Order>> → ParameterizedType(raw=Map, args=[String, ParameterizedType(List, [Order])])', 'T → TypeVariable(name=T, bounds=[Object])', '? extends Number → WildcardType(upper=[Number])'], hl: [0] } }, note: 'Type t = Repo.class.getDeclaredField("items").getGenericType();   // java.util.List<Order>', m: ['5', '—', '—'] },
    { tag: 'CONCEPT', n: 'Super type token', h: 'The super type token: capture a type in an anonymous subclass',
      p: ['Write `abstract class TypeRef<T> { final Type type; protected TypeRef() { ParameterizedType p = (ParameterizedType) getClass().getGenericSuperclass(); type = p.getActualTypeArguments()[0]; } }`. Then `new TypeRef<List<Order>>() {}` creates an **anonymous subclass**, `Main$1 extends TypeRef<List<Order>>`. javac writes that superclass, with its full type argument, into `Main$1`’s Signature attribute, and the constructor reads it back.',
        'The braces `{}` are the whole trick. Without them, `new TypeRef<List<Order>>()` would not compile (the class is abstract), and if it were concrete, the object would be a plain `TypeRef` whose generic superclass is `Object`, so nothing would be captured. Making the class `abstract` forces callers to write the subclass. Neal Gafter described the idea in 2006 as “super type tokens”; Guice’s `TypeLiteral` and Gson’s `TypeToken` are the same design.'],
      c: ['warn', 'Forget the `{}` and no subclass exists, so the type argument is lost; that is why these classes are abstract.'], on: ['tok', 'refl'], f: [['tok', 'refl', 'good', 'getGenericSuperclass']], o: { mem: { c: ['new TypeRef<List<Order>>() {}  → class Main$1', 'Main$1.getGenericSuperclass() → TypeRef<List<Order>>', '.getActualTypeArguments()[0] → List<Order>'], hl: [1] } }, note: 'protected TypeRef() { type = ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Jackson', h: 'Jackson: `TypeReference` and `JavaType`',
      p: ['Jackson’s `com.fasterxml.jackson.core.type.TypeReference<T>` is exactly the token above: `List<Order> orders = mapper.readValue(json, new TypeReference<List<Order>>() {});` returns real `Order` objects, and `readValue(json, new TypeReference<Map<String, List<Order>>>() {})` handles nesting. Reading a field declared `List<Order>` inside a bean needs no token at all, because Jackson reads the field’s generic type.',
        'When the type is only known at run time (a generic method that receives `Class<T> elementType`), build a `JavaType` instead: `mapper.getTypeFactory().constructCollectionType(List.class, elementType)` or `constructParametricType(Page.class, Order.class)`. A `TypeReference<List<T>>` written inside a generic method would capture the **variable** `T`, not a concrete class, and Jackson would fall back to maps.'],
      c: ['tip', 'Concrete type known in source → TypeReference; known only at run time → TypeFactory.construct…Type.'], on: ['json', 'tok', 'obj'], f: [['json', 'obj', 'good', 'readValue']], o: { mem: { c: ['mapper.readValue(json, new TypeReference<List<Order>>() {})', 'tf.constructCollectionType(List.class, Order.class)', 'tf.constructParametricType(Page.class, Order.class)'], hl: [0] } }, note: 'List<Order> orders = mapper.readValue(json, new TypeReference<List<Order>>() {});', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'Spring HTTP', h: 'Spring: `ParameterizedTypeReference` for HTTP clients',
      p: ['Spring’s HTTP clients need the response type to choose a message converter. For one object, `restClient.get().uri("/orders/1").retrieve().body(Order.class)`. For a generic one, use `org.springframework.core.ParameterizedTypeReference`: `.body(new ParameterizedTypeReference<List<Order>>() {})`. The same token works with `RestTemplate.exchange(…)`, `WebClient…bodyToMono(…)` and `bodyToFlux(Order.class)`.',
        'Internally Spring wraps types in `ResolvableType`, a richer API that can resolve type variables against a context class: `ResolvableType.forClass(OrderRepo.class).as(Repository.class).getGeneric(0)` returns `Order`. You rarely call it directly, but it powers generic injection, event listeners and converters. Declarative clients (`@HttpExchange` interfaces, Java 17 Spring 6) read the method’s generic return type, so no token is needed there.'],
      c: ['tip', 'In declarative HTTP interfaces, the method’s generic return type replaces the token: `List<Order> findAll();`.'], on: ['tok', 'obj'], o: { mem: { c: ['restClient.get().uri("/orders").retrieve().body(new ParameterizedTypeReference<List<Order>>() {})', 'restTemplate.exchange(url, GET, null, new ParameterizedTypeReference<Page<Order>>() {})', '@GetExchange("/orders") List<Order> findAll();   // no token'], hl: [0] } }, note: 'ResolvableType.forClass(OrderRepo.class).as(Repository.class).getGeneric(0).resolve()   // Order.class', m: ['3', '1', '0'] },
    { tag: 'CONCEPT', n: 'Spring Data', h: 'Spring Data: `Repository<T, ID>` and how T and ID are found',
      p: ['`interface OrderRepository extends JpaRepository<Order, Long> { List<Order> findByStatus(Status s); }` has no implementation in your code. At startup Spring Data inspects the interface’s **generic super-interfaces** with reflection, resolves `T = Order` and `ID = Long`, reads `Order`’s JPA metadata, and creates a proxy backed by `SimpleJpaRepository<Order, Long>`. Derived query methods are parsed against `Order`’s properties.',
        'The type hierarchy is generic all the way: `Repository<T, ID>` (marker) → `CrudRepository<T, ID>` (`save`, `findById` returning `Optional<T>`, `deleteById(ID)`) → `ListCrudRepository` → `PagingAndSortingRepository` → `JpaRepository<T, ID>`. Because the declaration fixes the arguments, every inherited method is typed for your entity without casts, and a wrong ID type (`findById("42")` on `Long`) is a compile error.'],
      c: ['key', 'Spring Data reads `JpaRepository<Order, Long>` from your interface’s declaration: the generic types are the configuration.'], on: ['refl', 'obj'], f: [['refl', 'obj', 'good', 'T=Order, ID=Long']], o: { mem: { c: ['OrderRepository extends JpaRepository<Order, Long>', 'getGenericInterfaces() → JpaRepository<Order, Long>', 'proxy → SimpleJpaRepository<Order, Long>'], hl: [1] } }, note: 'Optional<Order> o = orders.findById(42L);   // typed by the interface declaration', m: ['1', '2', '0'] },
    { tag: 'CONCEPT', n: 'Base classes', h: 'Generic base classes that resolve their own type argument',
      p: ['A classic DAO base: `abstract class BaseDao<T> { protected final Class<T> type; protected BaseDao() { type = (Class<T>) ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; } }` and `class OrderDao extends BaseDao<Order> {}`. Each subclass gets `type == Order.class` for free, used for `em.find(type, id)` or building query strings, and nobody passes a `Class<T>` around.',
        'It is the same mechanism as the token, with the same limits. It works only when `getClass()` is a class that **directly** extends `BaseDao<ConcreteType>`. A deeper hierarchy (`class Special extends OrderDao`) needs a walk up the superclasses, and a generic subclass (`class CachedDao<T> extends BaseDao<T>`) yields a `TypeVariable`, not a class. Passing `Class<T>` to the constructor is less magical and always works.'],
      c: ['tip', 'Self-resolving base classes are convenient; passing `Class<T>` explicitly is more robust. Libraries often support both.'], on: ['refl'], o: { mem: { c: ['class OrderDao extends BaseDao<Order> → type = Order.class ✓', 'class Special extends OrderDao → walk up one level', 'class CachedDao<T> extends BaseDao<T> → TypeVariable T ✗'], hl: [0] } }, note: 'class OrderDao extends BaseDao<Order> {}   // BaseDao constructor discovers Order.class', m: ['1', '1', '2'] },
    { tag: 'CONCEPT', n: 'Wrappers', h: 'Generic wrappers: `Page<T>`, `ResponseEntity<T>`, `Optional<T>`, `Mono<T>`',
      p: ['Frameworks wrap results in generic containers that carry metadata: Spring Data’s `Page<T>` (content plus page number, size, total elements), `ResponseEntity<T>` (body plus status and headers), `Optional<T>`, Reactor’s `Mono<T>` and `Flux<T>`, `CompletableFuture<T>`. Each offers a `map(Function<? super T, ? extends U>)` that transforms the content and keeps the metadata.',
        'That `map` is how you convert entities to DTOs without losing paging: `Page<OrderDto> dtos = orders.findAll(pageable).map(OrderDto::from);`. Designing your own wrapper follows the same shape: a record with `List<T> content` and metadata fields, and `<U> Page<U> map(Function<? super T, ? extends U> f)`. Return the wrapper from controllers and Spring reads its generic return type to serialise the right content.'],
      c: ['tip', 'Convert with the wrapper’s `map`, never by unwrapping and rebuilding: metadata (page, status, emptiness) stays intact.'], on: ['obj'], o: { mem: { c: ['Page<Order> → .map(OrderDto::from) → Page<OrderDto> (same page/size/total)', 'ResponseEntity<OrderDto> → body + 200 + headers', 'Mono<Order> → .map(…) → Mono<OrderDto>'], hl: [0] } }, note: 'record Page<T>(List<T> content, int page, long total) { <U> Page<U> map(Function<? super T, ? extends U> f) { … } }', m: ['5', '—', '0'] },
    { tag: 'PROBLEM', n: 'Token traps', h: 'Problem: tokens that capture the wrong thing',
      p: ['**Inside a generic method**: `<T> List<T> load(String json) { return mapper.readValue(json, new TypeReference<List<T>>() {}); }` captures `List<T>` with `T` a `TypeVariable`. Jackson cannot instantiate a variable, so you get `List<LinkedHashMap>` and a `ClassCastException` later. Pass a `Class<T>` and construct a `JavaType`. **Lambdas**: a lambda’s class has no generic signature, so frameworks cannot read `Function<Order, Dto>` from a lambda instance; that is why Spring needs explicit types for some functional beans.',
        '**Proxies**: CGLIB and ByteBuddy proxies are subclasses, so `getClass().getGenericSuperclass()` on a proxy returns the real class, not its generic parent; frameworks use `ClassUtils.getUserClass` or `AopUtils.getTargetClass` first. **Raw injection**: `@Autowired Repository repo` (raw) matches every repository bean, causing “expected single matching bean but found 5”. Spring 4+ matches **generic types as qualifiers**, so `@Autowired Repository<Order, Long>` picks the right one.'],
      c: ['warn', 'A TypeReference written with a type variable captures the variable, not the type: always use concrete types in tokens.'], bad: ['tok'], on: ['refl'], o: { mem: { c: ['new TypeReference<List<T>>() {}   → TypeVariable T → maps', 'lambda instance → no generic signature', 'proxy.getClass() → MyService$$SpringCGLIB$$0 (unwrap first)'], hl: [0] } }, note: '@Autowired Repository<Order, Long> repo;   // generic types act as qualifiers (Spring 4+)', m: ['—', '0', '3'] },
    { tag: 'CASE', n: 'Generic events', h: 'Case: generic types as configuration in Spring',
      p: ['Spring uses generic declarations as configuration in many places. `class AuditListener implements ApplicationListener<OrderCreated>` receives only `OrderCreated` events: Spring resolves the listener’s type argument. `@EventListener void on(EntityCreated<Order> e)` filters on a **generic event**, provided the event class implements `ResolvableTypeProvider` or the event is a concrete subclass, since erasure hides the argument of a plain instance.',
        'Converters work the same: `class MoneyConverter implements Converter<String, Money>` is registered for that exact pair because Spring reads `Converter<String, Money>` from the class. So does `@Autowired List<Validator<Order>>`, which injects only validators for orders. The pattern repeats: whenever the type argument is written in a **class declaration**, a framework can read it; when it only exists on an instance, it cannot.'],
      c: ['key', 'Type arguments written in class or interface declarations are readable at run time; those on instances are not.'], on: ['refl', 'obj'], o: { mem: { c: ['implements ApplicationListener<OrderCreated> → only OrderCreated', 'implements Converter<String, Money> → registered for String → Money', '@Autowired List<Validator<Order>> → only order validators'], hl: [0] } }, note: 'class MoneyConverter implements Converter<String, Money> { public Money convert(String s) { … } }', m: ['3', '3', '0'] },
    { tag: 'TRADE-OFF', n: 'How generic?', h: 'Trade-off: generic base classes versus explicit, specific code',
      p: ['A generic `CrudService<T, ID>` base or `BaseController<T, DTO>` removes boilerplate when dozens of entities need identical create-read-update-delete behaviour, and Spring Data proves the model works for persistence. But business services rarely stay uniform: soon `OrderService` needs pricing rules, `CustomerService` needs GDPR handling, and the base class grows `if (entity instanceof Order)` branches or hook methods nobody can follow.',
        'A practical split: generic **infrastructure** (repositories, paging wrappers, mappers, HTTP clients, caches) and specific **domain services** that compose those generic parts instead of inheriting from a generic base. Prefer composition (`OrderService` holds an `OrderRepository`) over a deep generic inheritance tree, and keep type tokens inside infrastructure code, out of business logic.'],
      c: ['tip', 'Generic infrastructure, specific domain: compose generic parts, do not inherit domain logic from generic bases.'], on: ['obj'], dim: ['tok'], o: { mem: { c: ['✓ JpaRepository<Order, Long>, Page<T>, ResponseEntity<T>', '✓ OrderService has-an OrderRepository', '✗ BaseService<T> with instanceof branches per entity'], hl: [2] } }, note: 'class OrderService { private final OrderRepository orders; … }   // composition', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: generics in frameworks, answered',
      p: ['“How do you deserialise a `List<Order>` with Jackson?” `readValue(json, new TypeReference<List<Order>>() {})`, or a `JavaType` from the `TypeFactory` when the element class is only known at run time. “How does it work despite erasure?” The anonymous subclass stores `TypeReference<List<Order>>` as its generic superclass in the class file, read back with `getGenericSuperclass()`.',
        '“How does Spring Data know the entity type of a repository?” It reflects on the interface’s generic super-interfaces (`JpaRepository<Order, Long>`) using `ResolvableType`. “What is `ParameterizedTypeReference`?” Spring’s super type token for RestTemplate, RestClient and WebClient. “Why does a token inside a generic method fail?” It captures a `TypeVariable`, not a concrete type.'],
      c: ['tip', 'Explain the `{}`: it is the subclass that preserves the type, which is the whole insight.'], on: ['json', 'tok', 'refl', 'obj'], note: 'TypeReference · ParameterizedTypeReference · ResolvableType · getGenericSuperclass', m: ['4', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: recovering erased types',
      p: ['Erasure removes type arguments from instances but keeps them in declarations. Frameworks read declarations: fields, method signatures, superclasses and interfaces. A super type token turns an expression like `List<Order>` into a declaration by creating an anonymous subclass. Spring Data, converters and listeners read your interface and class declarations the same way.',
        'That completes generics. Next module: Collections I, starting with the map of the collections framework and how to choose a collection.'],
      c: ['key', 'If a framework needs a generic type at run time, write it in a declaration: a field, a signature, or a `{}` subclass.'], on: ['json', 'tok', 'refl', 'obj'],
      table: { head: ['Need', 'Tool', 'Example'], rows: [['JSON into List<Order>', 'Jackson TypeReference', 'readValue(json, new TypeReference<List<Order>>() {})'], ['Element class known only at run time', 'Jackson JavaType', 'tf.constructCollectionType(List.class, type)'], ['HTTP body List<Order>', 'Spring ParameterizedTypeReference', '.body(new ParameterizedTypeReference<List<Order>>() {})'], ['Entity type of a repository', 'Spring Data / ResolvableType', 'OrderRepository extends JpaRepository<Order, Long>'], ['Your own token', 'abstract TypeRef<T> + {}', 'getGenericSuperclass().getActualTypeArguments()[0]'], ['Transform wrapped content', 'map on the wrapper', 'page.map(OrderDto::from)']] },
      note: 'declarations keep generic types; instances do not', m: ['6', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'A super type token built from scratch, used to drive a tiny converter; and the TypeVariable trap.', src: `import java.lang.reflect.*;
import java.util.*;

abstract class TypeRef<T> {
    final Type type;
    protected TypeRef() {
        Type sup = getClass().getGenericSuperclass();          // e.g. TypeRef<List<Integer>>
        this.type = ((ParameterizedType) sup).getActualTypeArguments()[0];
    }
}

public class Main {
    // Converts "1,2,3"-style text according to a Type: Integer, String, or List<…> of those.
    static Object convert(String text, Type type) {
        if (type == Integer.class) return Integer.valueOf(text.trim());
        if (type == String.class) return text.trim();
        if (type instanceof ParameterizedType p && p.getRawType() == List.class) {
            Type element = p.getActualTypeArguments()[0];
            List<Object> out = new ArrayList<>();
            for (String part : text.split(",")) out.add(convert(part, element));
            return out;
        }
        throw new IllegalArgumentException("cannot convert to " + type.getTypeName());
    }

    @SuppressWarnings("unchecked")
    static <T> T read(String text, TypeRef<T> ref) { return (T) convert(text, ref.type); }

    static <T> Type captureInside() { return new TypeRef<List<T>>() {}.type; }   // the trap

    public static void main(String[] args) {
        TypeRef<List<Integer>> ints = new TypeRef<>() {};          // anonymous subclass (diamond: Java 9)
        System.out.println(ints.type + " anonymous=" + ints.getClass().isAnonymousClass());
        List<Integer> nums = read("4, 5, 6", ints);
        System.out.println(nums + " sum=" + nums.stream().mapToInt(Integer::intValue).sum());

        List<String> words = read("a, b", new TypeRef<List<String>>() {});
        System.out.println(words + " " + words.get(0).getClass().getSimpleName());

        Type trapped = captureInside();
        Type arg = ((ParameterizedType) trapped).getActualTypeArguments()[0];
        System.out.println("inside generic method: " + trapped + ", TypeVariable? " + (arg instanceof TypeVariable));
        try {
            convert("1", arg);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}`, out: `java.util.List<java.lang.Integer> anonymous=true
[4, 5, 6] sum=15
[a, b] String
inside generic method: java.util.List<T>, TypeVariable? true
cannot convert to T` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A generic repository whose base class resolves its entity type, and a Page<T> wrapper with map.', src: `import java.lang.reflect.ParameterizedType;
import java.util.*;
import java.util.function.Function;

interface Entity<ID> { ID id(); }
record Order(Long id, String item, int qty) implements Entity<Long> {}
record OrderDto(String label) {
    static OrderDto from(Order o) { return new OrderDto(o.qty() + " x " + o.item()); }
}

record Page<T>(List<T> content, int page, int size, long total) {
    <U> Page<U> map(Function<? super T, ? extends U> f) {
        List<U> out = new ArrayList<>();
        for (T t : content) out.add(f.apply(t));
        return new Page<>(out, page, size, total);
    }
}

interface Repository<T, ID> {
    T save(T entity);
    Optional<T> findById(ID id);
    Page<T> findAll(int page, int size);
}

abstract class InMemoryRepository<T extends Entity<ID>, ID> implements Repository<T, ID> {
    private final Map<ID, T> store = new TreeMap<>();
    protected final Class<?> entityType;

    protected InMemoryRepository() {   // resolve T from "class X extends InMemoryRepository<Order, Long>"
        ParameterizedType p = (ParameterizedType) getClass().getGenericSuperclass();
        entityType = (Class<?>) p.getActualTypeArguments()[0];
    }
    public T save(T e) { store.put(e.id(), e); return e; }
    public Optional<T> findById(ID id) { return Optional.ofNullable(store.get(id)); }
    public Page<T> findAll(int page, int size) {
        List<T> all = new ArrayList<>(store.values());
        int from = Math.min(page * size, all.size()), to = Math.min(from + size, all.size());
        return new Page<>(all.subList(from, to), page, size, all.size());
    }
}

class OrderRepository extends InMemoryRepository<Order, Long> {}

public class Main {
    public static void main(String[] args) {
        OrderRepository orders = new OrderRepository();
        System.out.println("entity type: " + orders.entityType.getSimpleName());
        orders.save(new Order(1L, "pen", 3));
        orders.save(new Order(2L, "ink", 1));
        orders.save(new Order(3L, "cap", 5));

        Optional<Order> o = orders.findById(2L);          // findById("2") would not compile
        System.out.println(o.map(Order::item).orElse("none"));

        Page<OrderDto> dtos = orders.findAll(0, 2).map(OrderDto::from);
        System.out.println(dtos);
    }
}`, out: `entity type: Order
ink
Page[content=[OrderDto[label=3 x pen], OrderDto[label=1 x ink]], page=0, size=2, total=3]` },
    { title: 'JAVA', name: 'OrderClient.java', norun: true, note: 'The same idea with the real libraries (needs Jackson and Spring on the classpath; not run here).', src: `import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JavaType;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.client.RestClient;
import java.util.List;

interface OrderRepository extends JpaRepository<Order, Long> {   // T = Order, ID = Long, read by Spring Data
    List<Order> findByStatus(Status status);
}

class OrderClient {
    private final ObjectMapper mapper = new ObjectMapper();
    private final RestClient http = RestClient.create("https://shop.example");

    List<Order> parse(String json) throws Exception {
        return mapper.readValue(json, new TypeReference<List<Order>>() {});   // super type token
    }

    <T> List<T> parse(String json, Class<T> element) throws Exception {
        JavaType type = mapper.getTypeFactory().constructCollectionType(List.class, element);
        return mapper.readValue(json, type);                                  // run-time element type
    }

    List<Order> fetchAll() {
        return http.get().uri("/orders").retrieve()
                   .body(new ParameterizedTypeReference<List<Order>>() {});   // Spring's token
    }
}` },
  ],
  quiz: [
    ['Why does `new TypeReference<List<Order>>() {}` need the braces?', ['Style', 'They create an anonymous subclass whose declared superclass keeps List<Order>', 'To call the constructor'], 1, 'Without a subclass there is no declaration to read.'],
    ['What does a TypeReference<List<T>> created inside `<T> void f()` capture?', ['The caller’s concrete type', 'A TypeVariable T', 'Object'], 1, 'Tokens must be written with concrete types.'],
    ['How does Spring Data learn the entity type of `OrderRepository extends JpaRepository<Order, Long>`?', ['From the method names', 'By reflecting on the interface’s generic super-interfaces', 'From a properties file'], 1, 'The generic declaration is the configuration.'],
  ],
  cheat: ['Type kinds: Class, ParameterizedType, TypeVariable, WildcardType, GenericArrayType.', 'Readable: getGenericType/ReturnType/ParameterTypes/Superclass/Interfaces.', 'Super type token: abstract TypeRef<T> + new TypeRef<List<X>>() {} → getGenericSuperclass().', 'Jackson: TypeReference; run-time element type → TypeFactory.constructCollectionType.', 'Spring: ParameterizedTypeReference (RestClient/RestTemplate/WebClient); ResolvableType.', 'Spring Data: T and ID from JpaRepository<Order, Long>; generic types act as qualifiers.', 'Traps: tokens with type variables, lambdas (no signature), proxies (unwrap), raw injection.', 'Wrappers Page<T>/ResponseEntity<T>/Mono<T>: convert with map, keep metadata.'],
}),
};
