import { lesson } from '../mk.js';
export default {
'arrays-basics': lesson({
  min: 22,
  learn: ['Declare, create and initialise arrays in all three syntaxes, and read `length`', 'Predict the default value of every element type (0, false, \\u0000, null)', 'Explain the memory layout: a reference on the stack, an object with a header and contiguous slots on the heap', 'Use bounds checks and recognise `ArrayIndexOutOfBoundsException` and `NegativeArraySizeException`', 'Explain array covariance and why it makes `ArrayStoreException` possible', 'Compare arrays with `ArrayList` and know when each is the right tool'],
  met: ['Length', 'Elements', 'Check'],
  boxes: [['ref', 'Reference', 'key', 'int[] a (stack)'], ['hdr', 'Header', 'layers', 'class · length'], ['elems', 'Elements', 'grid', 'contiguous slots'], ['check', 'Checks', 'shield', 'bounds · store']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'int[] a = new int[4]', c: ['a → int[]#1', 'length = 4', '[0] 0', '[1] 0', '[2] 0', '[3] 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What exactly is an array in Java, and what can go wrong with one?',
      p: ['An array is the oldest and lowest-level container in Java: a **fixed-length**, **indexed** block of elements of one type. Everything else in `java.util` is built on top of arrays: `ArrayList` wraps an `Object[]`, `HashMap` keeps an array of buckets, `String` keeps a `byte[]`. Knowing how arrays behave is knowing what those classes pay for.',
        'Arrays also carry several traps that interviewers love: elements you never assigned are not garbage but defaults, `length` is a field and not a method, the size can never change, and a `String[]` can pose as an `Object[]` and then explode at runtime with `ArrayStoreException`. This lesson goes from declaration to the memory picture to those traps, and ends with when to prefer a `List`.'],
      c: ['key', 'An array is an object with a fixed length, one element type and zero-based indexes checked on every access.'], on: ['ref', 'hdr', 'elems', 'check'], note: 'int[] a = new int[4];   a[0] = 7;   a.length == 4', m: ['4', '4', 'bounds'] },
    { tag: 'CONCEPT', n: 'Declaring', h: 'Three ways to create an array',
      p: ['`int[] a = new int[4];` creates an array of four zeros. `int[] b = {3, 1, 4};` is an **array initializer**, allowed only in a declaration. Everywhere else, for example when passing an argument or reassigning, you need the full form `b = new int[] {2, 7, 1, 8};`. You give either a size or an initializer list, never both: `new int[3] {1, 2, 3}` does not compile.',
        'The brackets belong to the type: write `int[] a`, not the C-style `int a[]`, which Java accepts for compatibility. The difference bites in multi-variable declarations: `int[] x, y;` makes two arrays, but `int x[], y;` makes one array and one `int`. A size of `0` is legal and useful (an empty result instead of `null`); a negative size compiles and throws `NegativeArraySizeException` at runtime.'],
      c: ['tip', 'Return an empty array (`new int[0]`) rather than `null`: callers can loop over it without a null check.'], on: ['ref', 'elems'], o: { mem: { c: ['new int[4] → 0 0 0 0', '{3, 1, 4} → declaration only', 'new int[] {2, 7, 1, 8} → anywhere'], hl: [1, 2] } }, note: 'int[] a = new int[4];   int[] b = {3, 1, 4};   b = new int[] {2, 7, 1, 8};', m: ['4', '3', 'size'] },
    { tag: 'THEORY', n: 'Memory layout', h: 'Theory: the variable holds a reference; the array lives on the heap',
      p: ['`int[] a` is a reference variable, exactly like `String s`. `new int[4]` allocates one object on the heap: an **object header** (on 64-bit HotSpot with compressed class pointers, a 12-byte header that includes the class pointer, plus a 4-byte `length` field) followed by four `int` slots laid out **contiguously**. Element `i` lives at `base + 16 + i * 4`, which is why indexing is O(1) and why iterating an array is cache-friendly.',
        'An array of objects is different: `String[] s = new String[3]` holds three **references**, not three strings. The strings live elsewhere on the heap, and each slot starts as `null`. So copying a `String[]` copies references (a shallow copy), and an `Integer[]` of a million values costs far more memory than an `int[]` because every element is a separate boxed object.'],
      c: ['key', 'Primitive arrays store values inline. Object arrays store references, so their elements live elsewhere and start as null.'], on: ['ref', 'hdr', 'elems'], o: { mem: { c: ['stack: a → int[]#1', 'heap: header 12 B', 'length 4', 'slots 4 × 4 B'], hl: [0, 1, 2] } }, f: [['ref', 'hdr', 'good', 'reference'], ['hdr', 'elems', 'good', 'contiguous']], note: 'address of a[i] = base + 16 + i * 4   (int[], compressed oops)', m: ['4', '16 B', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Defaults', h: 'Every element starts at its type’s default value',
      p: ['Unlike local variables, array elements are always initialised. Numeric types get zero (`0`, `0L`, `0.0f`, `0.0`), `char` gets `\'\\u0000\'` (the NUL character, which prints as an invisible character, not as `0`), `boolean` gets `false`, and every reference type gets `null`. The JVM zeroes the memory when it allocates the array, so there is no way to see leftovers from a previous object.',
        'The `null` default is the source of a classic bug: `String[] names = new String[3]; names[0].length()` throws `NullPointerException`, because creating the array did not create any strings. The same is true for `Person[]` or `int[][]` rows created with `new int[3][]`. You must fill the slots yourself, with a loop, `Arrays.fill` or `Arrays.setAll`.'],
      c: ['warn', '`new String[3]` creates zero strings. Each slot is null until you assign it.'], on: ['elems'], o: { mem: { c: ['int → 0', 'double → 0.0', 'char → \\u0000', 'boolean → false', 'String → null', 'int[] → null'], hl: [4, 5] } }, note: 'new boolean[2] → [false, false]   ·   new String[2] → [null, null]', m: ['n', 'default', '—'] },
    { tag: 'CONCEPT', n: 'length', h: '`length` is a final field, and the size never changes',
      p: ['`a.length` is a field (no parentheses), unlike `String.length()` and `List.size()`. It is set when the array is created and can never change: there is no way to grow or shrink an array in place. “Resizing” always means allocating a new array and copying, which is exactly what `ArrayList` does when it runs out of room (it grows by about 50%).',
        'Because the length is fixed, you often keep a separate count of how many slots are in use. `int[] buf = new int[100]; int size = 0;` then `buf[size++] = x;` is the hand-rolled version of `ArrayList`. The final field is also why `final int[] a = {1, 2};` still lets you write `a[0] = 99`: `final` freezes the reference, not the contents.'],
      c: ['tip', 'Arrays: `.length`. Strings: `.length()`. Collections: `.size()`. Mixing them up is a compile error, not a runtime one.'], on: ['hdr'], o: { mem: { c: ['a.length → 4 (field)', 's.length() → method', 'list.size() → method', 'grow = new array + copy'], hl: [0, 3] } }, note: 'int[] bigger = Arrays.copyOf(a, a.length * 2);   // “resize”', m: ['fixed', '4', '—'] },
    { tag: 'PROBLEM', n: 'Bounds', h: 'Every access is bounds-checked',
      p: ['Valid indexes run from `0` to `length - 1`. Reading or writing outside that range throws `ArrayIndexOutOfBoundsException` with a message such as `Index 4 out of bounds for length 4` (the message format since Java 11). There is no silent memory corruption as in C: the check is part of the `iaload`/`iastore` bytecode semantics, and the JIT removes it only when it can prove the index is in range, for example in a simple `for (int i = 0; i < a.length; i++)` loop.',
        'The usual cause is an off-by-one: `i <= a.length`, `a[a.length]` for the last element, or a loop that starts at `1`. Negative indexes are never valid; Java has no Python-style `a[-1]`. Use `a[a.length - 1]` for the last element, and check `a.length > 0` first, because an empty array has no last element.'],
      c: ['warn', 'The last element is `a[a.length - 1]`. `a[a.length]` always throws.'], bad: ['check'], on: ['elems'], o: { mem: { c: ['a[0] ✓', 'a[3] ✓', 'a[4] ✗ AIOOBE', 'a[-1] ✗ AIOOBE'], hl: [2, 3] } }, note: 'Index 4 out of bounds for length 4', m: ['4', '0..3', 'AIOOBE'] },
    { tag: 'CONCEPT', n: 'Arrays are objects', h: 'Arrays are objects with a class, but no useful methods',
      p: ['Every array is an `Object`: you can assign `int[]` to an `Object` variable, call `getClass()` (its name is `[I` for `int[]`, `[Ljava.lang.String;` for `String[]`), and use it as a lock. Arrays implement `Cloneable` and `Serializable`. Their class is created by the JVM on demand; you cannot subclass it or add methods.',
        'What arrays do **not** have is useful `equals`, `hashCode` or `toString`: they inherit the `Object` versions. `a.equals(b)` is `a == b`, and printing an array gives something like `[I@1b6d3586` (type code plus identity hash). That is why `java.util.Arrays` exists, with `Arrays.toString`, `Arrays.equals` and `Arrays.hashCode`. Using an array as a `HashMap` key or in a `Set` therefore compares identity, which is almost never what you want.'],
      c: ['warn', 'Never print an array or compare arrays directly: use `Arrays.toString(a)` and `Arrays.equals(a, b)`.'], on: ['hdr'], o: { mem: { c: ['getClass() → [I', 'a.equals(b) → a == b', 'println(a) → [I@hash', 'Arrays.toString(a) → [1, 2]'], hl: [1, 2] } }, note: 'int[].class.getName() → "[I"   ·   String[].class.getName() → "[Ljava.lang.String;"', m: ['Object', '—', '=='] },
    { tag: 'CONCEPT', n: 'clone', h: '`clone()` gives a shallow copy',
      p: ['Arrays override `clone()` to be public and to return the right type, so `int[] copy = a.clone();` compiles without a cast. It allocates a new array of the same length and copies every slot. For primitives that is a full, independent copy. For object arrays it copies the **references**: the new `Person[]` points at the same `Person` objects, so mutating `copy[0].name` is visible through the original.',
        'A two-dimensional `int[][]` is an array of references to rows, so `grid.clone()` copies the row references and both grids share the same rows. To deep-copy, clone each row: `int[][] d = new int[g.length][]; for (int i = 0; i < g.length; i++) d[i] = g[i].clone();`. `Arrays.copyOf` and `System.arraycopy` are shallow in exactly the same way.'],
      c: ['key', 'clone, copyOf and arraycopy copy slots. For references and nested arrays that is a shallow copy.'], on: ['elems'], o: { mem: { c: ['a → int[]#1 [1, 2]', 'c = a.clone() → int[]#2 [1, 2]', 'p → Person[]#3 → Ann', 'q = p.clone() → Person[]#4 → same Ann'], hl: [2, 3] } }, note: 'int[] c = a.clone();   // new array, same values   ·   Person[] q = p.clone();   // same Persons', m: ['2', 'copy', 'shallow'] },
    { tag: 'THEORY', n: 'Covariance', h: 'Theory: arrays are covariant, so `String[]` is an `Object[]`',
      p: ['If `String` is a subtype of `Object`, then `String[]` is a subtype of `Object[]`. That is **covariance**, and it was in Java 1.0 so that methods like `Arrays.sort(Object[])` could accept any object array before generics existed. So `Object[] objs = new String[2];` compiles. The variable’s static type says `Object[]`; the object’s runtime class is still `String[]`.',
        'Covariance is unsound for writing. The compiler happily accepts `objs[0] = 42;` because an `Integer` is an `Object`. If that write succeeded, a `String[]` would contain an `Integer` and the next `String s = strings[0]` would break type safety. So the JVM checks **every store into a reference array** against the array’s real element type, and generics were later designed to be **invariant** precisely to avoid this.'],
      c: ['key', 'Arrays are covariant and checked at runtime. Generic types are invariant and checked at compile time.'], on: ['ref', 'check'], o: { mem: { c: ['Object[] objs → String[]#1', 'static type: Object[]', 'runtime class: String[]', 'store check on every write'], hl: [1, 2] } }, note: 'Object[] objs = new String[2];   // compiles: String[] is an Object[]', m: ['2', 'Object[]', 'store'] },
    { tag: 'PROBLEM', n: 'ArrayStoreException', h: 'The runtime check: `ArrayStoreException`',
      p: ['`Object[] objs = new String[2]; objs[0] = "ok"; objs[1] = 42;` compiles and then throws `java.lang.ArrayStoreException: java.lang.Integer` on the third statement. The `aastore` bytecode checks that the value is assignable to the array’s **runtime** component type (`String`), and `Integer` is not. Primitive arrays never need the check because their element type is fixed at compile time.',
        'The same bug hides in APIs: a method that takes `Number[]` and writes a `Double` into it fails when the caller passed an `Integer[]`. Generics turn this into a compile error: `List<Object> l = new ArrayList<String>();` does not compile. That is also why you cannot create a generic array with `new T[n]` or `new List<String>[3]`: the runtime would not know the element type to check against.'],
      c: ['warn', 'Writing through a covariant array reference can fail at runtime. Prefer `List<T>`, where the compiler catches it.'], bad: ['check'], on: ['elems'], o: { mem: { c: ['objs[0] = "ok" ✓', 'objs[1] = 42 ✗', 'ArrayStoreException: java.lang.Integer'], hl: [1, 2] } }, f: [['ref', 'check', 'bad', 'Integer into String[]']], note: 'objs[1] = 42;   // java.lang.ArrayStoreException: java.lang.Integer', m: ['2', '1 ok', 'ASE'] },
    { tag: 'CONCEPT', n: 'Iterating', h: 'Looping over an array: index or for-each',
      p: ['Use the enhanced `for` (`for (int x : a)`) when you only need each value: it cannot go out of bounds and states the intent. It compiles to an index loop that reads `a.length` once. Use the classic `for` when you need the index, walk backwards, compare neighbours (`a[i] > a[i - 1]`) or **write** into the array: assigning the for-each variable changes nothing in the array.',
        'Streams work too: `Arrays.stream(a).sum()`, `IntStream.range(0, a.length)` for indexes. For a small hot loop, the plain `for` is the fastest and clearest; streams pay off when you chain filters and maps. Arrays also show up as **varargs**: `static int sum(int... xs)` receives an `int[]`, so callers can pass `sum(1, 2, 3)`, an existing array, or nothing at all (an empty array, never `null`).'],
      c: ['tip', 'Read with for-each, write with an index loop. A varargs parameter is just an array.'], on: ['elems'], o: { mem: { c: ['for (int x : a) → read', 'for (i…) a[i] = … → write', 'Arrays.stream(a).sum()', 'sum(int... xs) → int[]'], hl: [0, 1] } }, note: 'static int sum(int... xs) { int s = 0; for (int x : xs) s += x; return s; }', m: ['n', 'n', '—'] },
    { tag: 'TRADE-OFF', n: 'Array vs List', h: 'Trade-off: array or `ArrayList`?',
      p: ['Arrays win on **primitives** (no boxing: an `int[1_000_000]` is about 4 MB, a `List<Integer>` of the same numbers is several times that), on raw speed in tight loops, on multi-dimensional data, and where an API demands them (`main(String[])`, varargs, `String.toCharArray()`, I/O buffers). Their length is fixed, which is fine when you know the size up front.',
        '`ArrayList` wins almost everywhere else: it grows, it has `equals`, `hashCode`, `toString`, `contains`, `remove`, it works with streams and every collection API, and its generics are checked at compile time, so there is no `ArrayStoreException`. In application code, default to `List`; reach for arrays for primitives in bulk, fixed-size tables and performance-critical inner loops.'],
      c: ['key', 'Default to `List<T>`. Use arrays for primitives in bulk, fixed sizes, and APIs that require them.'], on: ['elems', 'check'], table: [['', 'Array', 'ArrayList'], ['Size', 'fixed', 'grows (~1.5×)'], ['Primitives', 'yes, inline', 'boxed only'], ['equals/toString', 'identity / [I@…', 'by content'], ['Type check', 'runtime (ASE)', 'compile time'], ['Syntax', 'a[i], a.length', 'get(i), size()']], note: 'List<Integer> list = new ArrayList<>(List.of(3, 1, 4));   // grows; equals by content', m: ['fixed', 'n', 'runtime'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “Why can’t you create a generic array?”',
      p: ['A strong answer joins the two ideas of this lesson. Arrays are **reified**: each array knows its element type at runtime and checks every store (that is how `ArrayStoreException` is possible). Generics are **erased**: at runtime `List<String>` is just `List`. So `new T[n]` cannot work, because the JVM would have no `T` to record in the array and nothing to check stores against.',
        'Then give the workarounds: `(T[]) new Object[n]` inside a class that never lets the array escape (what `ArrayList` does with its `Object[] elementData`), `Array.newInstance(type, n)` when you have a `Class<T>`, or simply a `List<T>`. Mention the covariance trap with an example (`Object[] o = new String[1]; o[0] = 1;`) and you have covered the follow-up question too.'],
      c: ['tip', 'Arrays: covariant + reified + runtime checks. Generics: invariant + erased + compile-time checks.'], on: ['check'], o: { mem: { c: ['new T[n] ✗ erased', '(T[]) new Object[n] (internal)', 'Array.newInstance(cls, n)', 'List<T> ✓'], hl: [3] } }, note: 'T[] a = (T[]) java.lang.reflect.Array.newInstance(type, n);', m: ['—', 'n', 'erased'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the array rules',
      p: ['An array is a heap object with a header, a fixed `length` field and contiguous slots. Elements start at their defaults (0, false, `\\u0000`, null), indexes run from 0 to `length - 1` and are checked on every access, and copying (`clone`, `copyOf`, `arraycopy`) is shallow.',
        'Arrays are covariant (`String[]` is an `Object[]`) and checked at runtime (`ArrayStoreException`); generics are invariant and checked at compile time. Arrays inherit identity `equals` and `toString`, so use the `Arrays` helpers. Default to `List<T>` in application code and use arrays for primitives in bulk and fixed sizes.'],
      table: [['Rule', 'Detail'], ['Create', 'new int[n] · {1, 2} (declaration) · new int[] {1, 2}'], ['Defaults', '0 · 0.0 · false · \\u0000 · null'], ['Size', 'a.length, fixed forever'], ['Bad index', 'ArrayIndexOutOfBoundsException'], ['Copy', 'clone / copyOf / arraycopy: shallow'], ['Covariance', 'Object[] o = new String[1] → ASE on bad store'], ['Print / compare', 'Arrays.toString / Arrays.equals']],
      c: ['key', 'Fixed length, default values, bounds checks, shallow copies, covariant with runtime store checks.'], on: ['ref', 'hdr', 'elems', 'check'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'int[] a = new int[4];   a.length;   a.clone();   Arrays.toString(a);', m: ['4', 'n', 'all'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Creation syntaxes, default values, length and bounds, identity equals vs Arrays.equals, a shallow clone, and covariance ending in ArrayStoreException.', src: `import java.util.Arrays;

public class Main {
    static int sum(int... xs) {
        int s = 0;
        for (int x : xs) s += x;
        return s;
    }

    public static void main(String[] args) {
        int[] a = new int[4];
        int[] b = {3, 1, 4};
        b = new int[] {2, 7, 1, 8};
        System.out.println(Arrays.toString(a) + " " + Arrays.toString(b) + " length " + b.length);

        System.out.println(Arrays.toString(new boolean[2]) + " " + Arrays.toString(new String[2])
                + " " + Arrays.toString(new double[1]) + " " + (int) (new char[1])[0]);

        try {
            b[b.length] = 0;
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("AIOOBE: " + e.getMessage());
        }

        int[] c = b.clone();
        c[0] = 99;
        System.out.println(b[0] + " " + c[0] + " " + b.equals(b.clone()) + " " + Arrays.equals(b, b.clone()));

        StringBuilder[] sbs = {new StringBuilder("x")};
        StringBuilder[] copy = sbs.clone();
        copy[0].append("y");
        System.out.println(sbs[0] + " same object: " + (sbs[0] == copy[0]));

        System.out.println(int[].class.getName() + " " + String[].class.getName());

        Object[] objs = new String[2];
        objs[0] = "ok";
        try {
            objs[1] = 42;
        } catch (ArrayStoreException e) {
            System.out.println("ArrayStoreException: " + e.getMessage());
        }
        System.out.println(sum() + " " + sum(1, 2, 3) + " " + sum(b));
    }
}`, out: `[0, 0, 0, 0] [2, 7, 1, 8] length 4
[false, false] [null, null] [0.0] 0
AIOOBE: Index 4 out of bounds for length 4
2 99 false true
xy same object: true
[I [Ljava.lang.String;
ArrayStoreException: java.lang.Integer
0 6 18`, local: 'CheerpJ may omit or reword exception messages; run locally to see the exact AIOOBE text.' },
  codes: [
    { title: 'JAVA', name: 'Buffer.java', note: 'A hand-rolled growable int buffer: the fixed-length array plus a size counter that ArrayList is built on.', src: `import java.util.Arrays;

public class Buffer {
    private int[] data = new int[2];
    private int size = 0;

    void add(int x) {
        if (size == data.length) {
            data = Arrays.copyOf(data, data.length + (data.length >> 1) + 1);
            System.out.println("grow to " + data.length);
        }
        data[size++] = x;
    }

    int[] toArray() { return Arrays.copyOf(data, size); }

    public static void main(String[] args) {
        Buffer b = new Buffer();
        for (int i = 1; i <= 7; i++) b.add(i * i);
        System.out.println(Arrays.toString(b.toArray()) + " size " + b.size + " capacity " + b.data.length);
    }
}`, out: `grow to 4
grow to 7
[1, 4, 9, 16, 25, 36, 49] size 7 capacity 7` },
  ],
  quiz: [
    ['What is in `new String[3]` right after creation?', ['Three empty strings', 'Three nulls', 'Nothing: it must be filled first'], 1, 'Reference elements default to null.'],
    ['What does `Object[] o = new String[1]; o[0] = 1;` do?', ['Compile error', 'Stores 1', 'Throws ArrayStoreException'], 2, 'Covariance compiles; the runtime store check fails.'],
    ['What does `a.clone()` on a `Person[]` copy?', ['The references (shallow)', 'Every Person (deep)', 'Nothing until written'], 0, 'Array copies duplicate slots, not the objects they point to.'],
  ],
  cheat: ['`new int[n]`, `{1, 2}` (declaration only), `new int[] {1, 2}` (anywhere).', 'Defaults: 0, 0.0, false, `\\u0000`, null.', '`a.length` is a final field; arrays never resize (copy instead).', 'Index 0..length-1, else `ArrayIndexOutOfBoundsException`.', '`clone`/`copyOf`/`arraycopy` are shallow.', 'Arrays are covariant: bad store → `ArrayStoreException`.', 'Print/compare with `Arrays.toString` / `Arrays.equals`.'],
}),
'multidim-arrays': lesson({
  min: 22,
  learn: ['Explain why Java has arrays of arrays rather than true multi-dimensional arrays', 'Create rectangular and jagged 2-D arrays and know which rows exist after `new int[3][]`', 'Traverse a matrix row-major, column-major, along diagonals and around its neighbours', 'Explain why row-major traversal is faster than column-major', 'Transpose, rotate and copy matrices without aliasing bugs', 'Print and compare nested arrays with `deepToString` and `deepEquals`'],
  met: ['Rows', 'Cols', 'Cells'],
  boxes: [['outer', 'Outer array', 'layers', 'int[][] g'], ['rows', 'Row arrays', 'grid', 'int[] each'], ['walk', 'Traversal', 'route', 'r, c loops'], ['shape', 'Shape', 'scale', 'rect · jagged']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'int[][] g = new int[2][3]', c: ['g → int[][]#1', 'g[0] → int[]#2 [0 0 0]', 'g[1] → int[]#3 [0 0 0]', 'g.length = 2', 'g[0].length = 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does Java store a grid, and how do you walk it?',
      p: ['Boards, images, dynamic-programming tables, adjacency matrices and spreadsheets are all grids. Java models a grid as an **array of arrays**: `int[][] g` is an array whose elements are references to `int[]` rows. There is no single block of `rows × cols` ints as in C or Fortran, and that one fact explains every behaviour in this lesson.',
        'It explains why rows can have different lengths (jagged arrays), why `new int[3][]` gives you three `null` rows, why `clone()` shares rows, why `Arrays.toString(g)` prints addresses, and why walking a grid column by column is slower than row by row. We build the picture first, then the traversal patterns that interview questions use: row-major, column-major, diagonals, neighbours, transpose and rotate.'],
      c: ['key', 'A 2-D array is a 1-D array of references to 1-D rows. Everything follows from that.'], on: ['outer', 'rows', 'walk', 'shape'], note: 'int[][] g = new int[2][3];   g[1][2] = 7;   // row 1, column 2', m: ['2', '3', '6'] },
    { tag: 'THEORY', n: 'Arrays of arrays', h: 'Theory: `int[][]` is an array of references to `int[]`',
      p: ['`new int[2][3]` allocates **three** objects: one outer array of length 2 (its class is `[[I`) and two row arrays of length 3 (class `[I`). The outer array’s slots hold references to the rows. `g[1][2]` is two lookups: load the reference `g[1]`, then index into that row at 2. Each lookup is bounds-checked against its own array’s length.',
        'Because rows are separate objects, they are not necessarily adjacent in memory, they can be replaced (`g[0] = new int[10]`), shared (`g[1] = g[0]`) or left `null`. `g.length` is the number of rows; `g[r].length` is the length of row `r`. A 3-D `int[][][]` is the same idea one level deeper: an array of arrays of arrays.'],
      c: ['key', '`new int[2][3]` creates 1 outer array + 2 rows = 3 objects. `g[r][c]` is two bounds-checked lookups.'], on: ['outer', 'rows'], o: { mem: { hl: [0, 1, 2] } }, f: [['outer', 'rows', 'good', 'g[r] → row']], note: 'g.getClass().getName() → "[[I"   ·   g[0].getClass().getName() → "[I"', m: ['2', '3', '3 objects'] },
    { tag: 'CONCEPT', n: 'Creating', h: 'Rectangular grids, initializers and the `[][]` syntax',
      p: ['`int[][] g = new int[rows][cols];` makes a rectangular grid of zeros. A nested initializer writes the values directly: `int[][] m = {{1, 2, 3}, {4, 5, 6}};` is 2 rows of 3. The brackets can also be split across the type and the name (`int[] g[]`), which is legal but confusing: always write `int[][] g`.',
        'For object grids the cells start as `null`: `String[][] board = new String[3][3]` has nine nulls, so fill it with `for (String[] row : board) Arrays.fill(row, ".");`. **Do not** write `Arrays.fill(board, new String[3])`: that stores the **same** row object in every slot, so writing one cell changes a whole column at once, a classic aliasing bug that also appears with `List<List<Integer>>` built from one list.'],
      c: ['warn', '`Arrays.fill(grid, row)` puts one shared row in every slot. Create a new row per index.'], on: ['outer', 'rows'], o: { mem: { c: ['{{1, 2, 3}, {4, 5, 6}}', 'rows = 2, cols = 3', 'fill(grid, row) → shared row ✗', 'new row per r ✓'], hl: [2] } }, note: 'int[][] m = {{1, 2, 3}, {4, 5, 6}};   // m.length 2, m[0].length 3', m: ['2', '3', '6'] },
    { tag: 'CONCEPT', n: 'Jagged arrays', h: 'Jagged arrays: rows of different lengths',
      p: ['Only the first dimension is required: `int[][] tri = new int[4][];` makes an outer array of four **null** rows. You then allocate each row yourself, with any length: `tri[r] = new int[r + 1];` builds a triangle with 1, 2, 3 and 4 cells. Pascal’s triangle, adjacency lists with an array per vertex and sparse tables are natural jagged arrays. `new int[][3]` (second size without the first) does not compile.',
        'Jagged arrays change how you loop: the inner bound must be `g[r].length`, never a fixed `cols` and never `g[0].length`. Code that assumes a rectangle throws `ArrayIndexOutOfBoundsException` on short rows, or `NullPointerException` on rows that were never allocated. When the data is genuinely rectangular, keep it rectangular and you can trust `g[0].length` (after checking `g.length > 0`).'],
      c: ['tip', 'Inner loop bound: always `g[r].length`. It is correct for rectangles and jagged arrays alike.'], on: ['rows', 'shape'], bad: [], o: { mem: { c: ['tri → int[][]#1 (4 rows)', 'tri[0] → [1]', 'tri[1] → [1, 1]', 'tri[2] → [1, 2, 1]', 'tri[3] → [1, 3, 3, 1]'], hl: [1, 2, 3, 4] } }, note: 'int[][] tri = new int[4][];   for (int r = 0; r < 4; r++) tri[r] = new int[r + 1];', m: ['4', '1..4', '10'] },
    { tag: 'CONCEPT', n: 'Row-major', h: 'Row-major traversal: rows outside, columns inside',
      p: ['The standard double loop is `for (int r = 0; r < g.length; r++) for (int c = 0; c < g[r].length; c++) use(g[r][c]);`. The outer loop picks a row, the inner loop walks along it. With for-each it reads even better: `for (int[] row : g) for (int v : row) sum += v;`, and it is automatically correct for jagged arrays.',
        'Name the variables `r`/`c` or `row`/`col`, not `i`/`j`: mixing them up (`g[j][i]`) is the most common grid bug and silently transposes or overruns the grid. Remember the order: **`g[row][col]`**, which corresponds to `y` then `x` on screen. A point `(x, y)` is stored at `g[y][x]`, which surprises people coming from geometry.'],
      c: ['key', '`g[row][col]` = `g[y][x]`. Name loop variables r and c, never i and j.'], on: ['walk', 'rows'], f: [['walk', 'rows', 'good', 'r then c']], o: { mem: { c: ['r = 0: c = 0, 1, 2', 'r = 1: c = 0, 1, 2', 'order: 1 2 3 4 5 6'], hl: [0, 1] } }, note: 'for (int[] row : g) for (int v : row) sum += v;', m: ['2', '3', '6'] },
    { tag: 'THEORY', n: 'Cache locality', h: 'Theory: why row-major is faster than column-major',
      p: ['Within a row, the ints are contiguous, so a row-major walk reads memory sequentially: one 64-byte cache line brings in 16 ints, and the hardware prefetcher predicts the next line. A **column-major** walk (`for c … for r … g[r][c]`) jumps to a different row object on every step, touching a new cache line each time, and it also reloads `g[r]` and checks two bounds per cell.',
        'On large grids the difference is several times in speed for the same number of additions. The rule is simple: let the **last** index vary fastest. When an algorithm genuinely needs columns (matrix multiplication’s second operand), transposing it first or reordering the loops (`i-k-j` instead of `i-j-k`) recovers the locality.'],
      c: ['key', 'Let the last index vary fastest. Column-major walks miss the cache on every step.'], on: ['walk'], bad: ['rows'], o: { mem: { c: ['row-major: g[0][0] g[0][1] g[0][2] → sequential', 'column-major: g[0][0] g[1][0] g[2][0] → jumps', '1 cache line = 16 ints'], hl: [1] } }, note: 'for (c…) for (r…) sum += g[r][c];   // correct, but cache-unfriendly', m: ['n', 'n', '16/line'] },
    { tag: 'CONCEPT', n: 'Neighbours', h: 'Neighbours with direction arrays',
      p: ['Grid problems (flood fill, islands, game of life, shortest path in a maze) visit the 4 or 8 neighbours of a cell. Instead of eight `if` blocks, use **direction arrays**: `int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};` then `for (int k = 0; k < 4; k++) { int nr = r + dr[k], nc = c + dc[k]; if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) … }`.',
        'The bounds test must come **before** the access, and `&&` short-circuits so `g[nr][nc]` is never evaluated for an invalid index. For 8-neighbourhoods, add the four diagonals or loop `dr` and `dc` over `-1..1` and skip `(0, 0)`. Keeping the check in one helper (`inBounds(r, c)`) removes a whole class of off-by-one bugs.'],
      c: ['tip', 'Direction arrays plus one `inBounds` check replace eight hand-written neighbour cases.'], on: ['walk', 'shape'], o: { mem: { c: ['dr = {-1, 1, 0, 0}', 'dc = {0, 0, -1, 1}', 'inBounds(nr, nc) first', 'then g[nr][nc]'], hl: [2] } }, note: 'if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] == 1) …', m: ['n', 'm', '4 or 8'] },
    { tag: 'CONCEPT', n: 'Diagonals', h: 'Diagonals, borders and other index patterns',
      p: ['A square `n × n` matrix has a main diagonal `g[i][i]` and an anti-diagonal `g[i][n - 1 - i]`; their sum counts the centre twice when `n` is odd. Every cell on the same diagonal shares `r - c`, and every cell on the same anti-diagonal shares `r + c`, which turns “check diagonals” (N-queens, tic-tac-toe) into a lookup in a `boolean[2 * n - 1]` array.',
        'Other common patterns: the border is `r == 0 || r == rows - 1 || c == 0 || c == cols - 1`; a spiral walk keeps four shrinking bounds (`top`, `bottom`, `left`, `right`); and flattening maps `(r, c)` to `r * cols + c` and back with `/` and `%`. Flattening is also how you store a grid in a single `int[]` for speed, which is what image libraries do.'],
      c: ['tip', 'Same diagonal ⇔ same `r - c`. Same anti-diagonal ⇔ same `r + c`. Flat index = `r * cols + c`.'], on: ['walk'], o: { mem: { c: ['main: g[i][i]', 'anti: g[i][n-1-i]', 'diag id: r - c', 'anti id: r + c', 'flat: r * cols + c'], hl: [2, 3, 4] } }, note: 'int idx = r * cols + c;   int r2 = idx / cols, c2 = idx % cols;', m: ['n', 'n', 'n²'] },
    { tag: 'PROBLEM', n: 'Transpose', h: 'Transpose: swap `[r][c]` and `[c][r]`',
      p: ['The transpose of an `m × n` matrix is `n × m`: `t[c][r] = g[r][c]`. For a non-square matrix you must allocate a new array with the dimensions swapped (`new int[cols][rows]`). For a square matrix you can transpose **in place** by swapping only the cells above the diagonal: `for (r…) for (c = r + 1; c < n; c++) swap(g[r][c], g[c][r]);`.',
        'Starting the inner loop at `0` instead of `r + 1` is a classic bug: each pair gets swapped twice and the matrix ends up unchanged. Swapping cells needs a temporary variable, because Java has no tuple assignment, and swapping **rows** is cheap because it only swaps two references: `int[] t = g[a]; g[a] = g[b]; g[b] = t;`.'],
      c: ['warn', 'In-place transpose swaps only above the diagonal (`c = r + 1`). Swapping every pair undoes itself.'], bad: ['walk'], on: ['shape'], o: { mem: { c: ['[[1, 2, 3], [4, 5, 6]]', '→ [[1, 4], [2, 5], [3, 6]]', 'square: c from r + 1'], hl: [1, 2] } }, note: 'int[][] t = new int[cols][rows];   t[c][r] = g[r][c];', m: ['2→3', '3→2', '6'] },
    { tag: 'CASE', n: 'Rotate 90°', h: 'Case: rotate a square matrix 90° clockwise in place',
      p: ['A classic interview question. The mapping is `new[c][n - 1 - r] = old[r][c]`. With a second array it is one loop. **In place**, the neat solution is two simple steps: transpose (swap across the main diagonal), then reverse every row. For counter-clockwise, transpose and then reverse the order of the rows instead (or reverse each column).',
        'Why it works: transposing maps `(r, c)` to `(c, r)`, and reversing a row maps column `x` to `n - 1 - x`, so together `(r, c)` goes to `(c, n - 1 - r)`, exactly the rotation. Both steps are O(n²) time and O(1) extra space. Write a tiny 3 × 3 example on paper first; it catches index mistakes faster than any debugger.'],
      c: ['tip', 'Clockwise = transpose, then reverse each row. Counter-clockwise = transpose, then reverse the row order.'], on: ['walk', 'shape'], o: { mem: { c: ['1 2 3 / 4 5 6 / 7 8 9', 'transpose → 1 4 7 / 2 5 8 / 3 6 9', 'reverse rows → 7 4 1 / 8 5 2 / 9 6 3'], hl: [2] } }, note: '(r, c) → transpose (c, r) → reverse row (c, n - 1 - r)', m: ['3', '3', 'O(1)'] },
    { tag: 'PROBLEM', n: 'Copy & compare', h: 'Shallow copies, `deepToString` and `deepEquals`',
      p: ['`g.clone()`, `Arrays.copyOf(g, n)` and `System.arraycopy` copy the outer array only: the copy’s rows are the **same** row objects, so `copy[0][0] = 9` changes the original too. A deep copy clones every row: `int[][] d = new int[g.length][]; for (int r = 0; r < g.length; r++) d[r] = g[r].clone();` (or `Arrays.stream(g).map(int[]::clone).toArray(int[][]::new)`).',
        'Printing and comparing have the same trap. `Arrays.toString(g)` prints `[[I@…, [I@…]` because each element is an array with identity `toString`, and `Arrays.equals(g, h)` compares rows with identity `equals`, so two grids with equal contents are “not equal”. Use `Arrays.deepToString(g)` and `Arrays.deepEquals(g, h)`, which recurse into nested arrays.'],
      c: ['warn', 'For nested arrays use `deepToString`, `deepEquals` and a row-by-row copy. The plain versions stop at the first level.'], bad: ['rows'], on: ['outer'], o: { mem: { c: ['g.clone() → shared rows', 'Arrays.toString(g) → [[I@…, …]', 'Arrays.equals(g, h) → false', 'deepEquals(g, h) → true'], hl: [0, 1, 2] } }, note: 'Arrays.deepToString(new int[][] {{1}, {2, 3}}) → "[[1], [2, 3]]"', m: ['2', 'n', 'deep'] },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'Trade-off: `int[][]`, a flat `int[]`, or `List<List<Integer>>`?',
      p: ['`int[][]` is the readable default for grids of primitives. A **flat** `int[rows * cols]` indexed by `r * cols + c` is one object instead of `rows + 1`, perfectly contiguous, cheaper to allocate and copy (one `clone()` is a deep copy), and it is what high-performance code and image buffers use. The price is manual index arithmetic and no jagged rows.',
        '`List<List<Integer>>` is what many APIs and LeetCode signatures use. It can grow and has content `equals`, but it boxes every cell and each access goes through two method calls. Use it at the edges (input, output, results of unknown size) and convert to `int[][]` for heavy computation. For sparse grids, a `Map<Long, Integer>` keyed by `(long) r << 32 | c` uses memory only for occupied cells.'],
      c: ['key', 'Readability: `int[][]`. Speed and easy copies: flat `int[]`. Growth and APIs: `List<List<Integer>>`. Sparse: a map.'], on: ['outer', 'shape'], table: [['Form', 'Objects', 'Jagged', 'Deep copy', 'Boxing'], ['int[][]', 'rows + 1', 'yes', 'per row', 'no'], ['flat int[]', '1', 'no', 'clone()', 'no'], ['List<List<Integer>>', 'many', 'yes', 'per list', 'yes'], ['Map (sparse)', 'per cell', 'n/a', 'copy map', 'yes']], note: 'int[] flat = new int[rows * cols];   flat[r * cols + c] = v;', m: ['rows', 'cols', 'r*cols+c'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “Does Java have multi-dimensional arrays?”',
      p: ['The precise answer: Java has only one-dimensional arrays, but an array’s element type can itself be an array type, so `int[][]` is an array of `int[]`. That is why rows can be jagged, `null`, shared or replaced, why `new int[3][]` is legal, and why `g.length` and `g[r].length` are separate numbers. C# by contrast has both jagged `int[][]` and true rectangular `int[,]` arrays.',
        'Follow with the consequences an interviewer is fishing for: row-major traversal for cache locality, `deepToString`/`deepEquals` for printing and comparing, the shallow-copy trap of `clone()`, and the `Arrays.fill(grid, row)` aliasing bug. If the question becomes a coding task (rotate, spiral, islands), state the index mapping before you code.'],
      c: ['tip', 'Say “arrays of arrays”, then name one consequence each for memory, copying and printing.'], on: ['outer', 'rows'], o: { mem: { hl: [0, 1, 2] } }, note: 'int[][] = array of (int[])   ·   no int[,] in Java', m: ['1-D', 'nested', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: grid rules',
      p: ['`int[][]` is an outer array of references to `int[]` rows. `new int[r][c]` builds a rectangle, `new int[r][]` builds null rows you fill with rows of any length (jagged). Loop with `g.length` and `g[r].length`, index as `g[row][col]`, and walk row-major for speed.',
        'Use direction arrays and an `inBounds` check for neighbours, `r - c` and `r + c` for diagonals, and `r * cols + c` to flatten. Transpose in place above the diagonal only; rotate clockwise by transpose plus row reversal. Copy deeply row by row, and print and compare with `deepToString` and `deepEquals`.'],
      table: [['Task', 'How'], ['Rectangle', 'new int[rows][cols]'], ['Jagged', 'new int[rows][]; g[r] = new int[len]'], ['Loop', 'for (int[] row : g) for (int v : row)'], ['Neighbours', 'dr/dc arrays + inBounds'], ['Rotate CW', 'transpose + reverse rows'], ['Deep copy', 'd[r] = g[r].clone()'], ['Print / compare', 'deepToString / deepEquals']],
      c: ['key', 'Arrays of arrays: jagged allowed, rows shared by shallow copies, deep helpers for printing and equality.'], on: ['outer', 'rows', 'walk', 'shape'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'g[row][col]   ·   g.length rows   ·   g[r].length cols of row r', m: ['r', 'c', 'r×c'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Objects in a 2-D array, a jagged Pascal triangle, row-major sums, the fill aliasing bug, rotate 90° in place, neighbours via direction arrays, and deep vs shallow copy and equality.', src: `import java.util.Arrays;

public class Main {
    static void rotate(int[][] g) {
        int n = g.length;
        for (int r = 0; r < n; r++)
            for (int c = r + 1; c < n; c++) { int t = g[r][c]; g[r][c] = g[c][r]; g[c][r] = t; }
        for (int[] row : g)
            for (int i = 0, j = n - 1; i < j; i++, j--) { int t = row[i]; row[i] = row[j]; row[j] = t; }
    }

    static int liveNeighbours(int[][] g, int r, int c) {
        int count = 0;
        for (int dr = -1; dr <= 1; dr++)
            for (int dc = -1; dc <= 1; dc++) {
                if (dr == 0 && dc == 0) continue;
                int nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < g.length && nc >= 0 && nc < g[nr].length && g[nr][nc] == 1) count++;
            }
        return count;
    }

    public static void main(String[] args) {
        int[][] g = new int[2][3];
        System.out.println(g.getClass().getName() + " " + g[0].getClass().getName() + " rows " + g.length + " cols " + g[0].length);

        int[][] tri = new int[5][];
        for (int r = 0; r < tri.length; r++) {
            tri[r] = new int[r + 1];
            tri[r][0] = tri[r][r] = 1;
            for (int c = 1; c < r; c++) tri[r][c] = tri[r - 1][c - 1] + tri[r - 1][c];
        }
        System.out.println(Arrays.deepToString(tri));

        int sum = 0;
        for (int[] row : tri) for (int v : row) sum += v;
        System.out.println("sum " + sum);

        String[][] bad = new String[2][];
        Arrays.fill(bad, new String[] {".", "."});
        bad[0][0] = "X";
        System.out.println("shared row: " + Arrays.deepToString(bad));

        int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        rotate(m);
        System.out.println("rotated: " + Arrays.deepToString(m));

        int[][] life = {{0, 1, 0}, {1, 1, 1}, {0, 1, 0}};
        System.out.println("neighbours of centre " + liveNeighbours(life, 1, 1) + ", of corner " + liveNeighbours(life, 0, 0));

        int[][] shallow = m.clone();
        int[][] deep = Arrays.stream(m).map(int[]::clone).toArray(int[][]::new);
        m[0][0] = 0;
        System.out.println(shallow[0][0] + " " + deep[0][0] + " " + Arrays.equals(m, deep) + " " + Arrays.deepEquals(m, shallow));
    }
}`, out: `[[I [I rows 2 cols 3
[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]
sum 31
shared row: [[X, .], [X, .]]
rotated: [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
neighbours of centre 4, of corner 3
0 7 false true` },
  quiz: [
    ['How many objects does `new int[3][4]` create?', ['1', '4', '12'], 1, 'One outer array plus three row arrays.'],
    ['What is `g[1]` right after `int[][] g = new int[3][];`?', ['An empty int[]', 'null', 'An int[3]'], 1, 'Only the outer array is allocated.'],
    ['Which prints the contents of an `int[][]`?', ['Arrays.toString(g)', 'Arrays.deepToString(g)', 'g.toString()'], 1, 'deepToString recurses into the rows.'],
  ],
  cheat: ['`int[][]` = array of references to `int[]` rows.', '`new int[r][c]` rectangle; `new int[r][]` null rows (jagged).', 'Index `g[row][col]`; bounds `g.length`, `g[r].length`.', 'Row-major (last index fastest) is cache-friendly.', 'Neighbours: dr/dc arrays + inBounds before access.', 'Rotate CW: transpose (c from r + 1) then reverse rows.', 'clone/copyOf share rows; deep-copy each row.', '`deepToString`, `deepEquals` for nested arrays.'],
}),
'arrays-utility': lesson({
  min: 24,
  learn: ['Sort arrays with `Arrays.sort`, know which algorithm runs for primitives and for objects, and why stability matters', 'Use `binarySearch` correctly: the sorted precondition and the negative insertion-point result', 'Fill, generate and copy arrays with `fill`, `setAll`, `copyOf`, `copyOfRange` and `System.arraycopy`', 'Compare and hash arrays with `equals`, `deepEquals`, `hashCode`, `compare` and `mismatch` (Java 9)', 'Avoid the `Arrays.asList` traps: fixed size, write-through, and `int[]` becoming one element', 'Bridge arrays and streams with `Arrays.stream` and `toArray`'],
  met: ['n', 'Cost', 'Result'],
  boxes: [['arr', 'Array', 'grid', 'int[] / T[]'], ['ops', 'Arrays.*', 'tool', 'static helpers'], ['view', 'List view', 'layers', 'asList'], ['res', 'Result', 'check', 'index · copy · bool']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'java.util.Arrays', c: ['sort', 'binarySearch', 'fill / setAll', 'copyOf / copyOfRange', 'equals / deepEquals', 'asList', 'stream'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does `java.util.Arrays` give you, and where does it bite?',
      p: ['Arrays have no useful methods of their own, so the JDK puts them in `java.util.Arrays`: a class of static helpers for sorting, searching, filling, copying, comparing, hashing, printing and converting. Nearly every coding-interview solution uses a few of them, and every one has a precondition or a corner case that turns into a bug when ignored.',
        'The famous ones: `binarySearch` on an unsorted array returns garbage rather than an error; `Arrays.asList` returns a list that cannot grow and that writes through to the array; `Arrays.asList(new int[] {1, 2})` is a list of **one** element; and sorting `Integer[]` and `int[]` uses different algorithms with different guarantees. This lesson goes helper by helper, mechanism first.'],
      c: ['key', '`Arrays` is a toolbox of static methods. Each one has a precondition worth knowing.'], on: ['arr', 'ops', 'view', 'res'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6] } }, note: 'Arrays.sort(a);   int i = Arrays.binarySearch(a, key);   Arrays.toString(a)', m: ['n', '—', '—'] },
    { tag: 'THEORY', n: 'Sorting algorithms', h: 'Theory: dual-pivot quicksort for primitives, TimSort for objects',
      p: ['`Arrays.sort(int[])` (and the other primitive overloads) uses **dual-pivot quicksort** (Yaroslavskiy, Java 7), with insertion sort for tiny ranges and, since Java 14, heap sort as a fallback that guarantees O(n log n). It is **not stable**, which does not matter for primitives because equal ints are indistinguishable. It sorts in place with O(log n) stack space.',
        '`Arrays.sort(Object[])` and `sort(T[], Comparator)` use **TimSort** (Java 7), a merge sort that detects existing runs, so already-sorted or nearly sorted data costs close to O(n). It is **stable**: equal elements keep their original order, which lets you sort by one key and then by another. It needs up to n/2 extra references of memory. `Collections.sort` and `List.sort` delegate to the same TimSort.'],
      c: ['key', 'Primitives: dual-pivot quicksort, not stable, in place. Objects: TimSort, stable, O(n) extra space.'], on: ['arr', 'ops'], table: [['Overload', 'Algorithm', 'Stable', 'Worst case'], ['sort(int[])', 'dual-pivot quicksort', 'no (irrelevant)', 'O(n log n) (heap-sort fallback, Java 14)'], ['sort(Object[])', 'TimSort', 'yes', 'O(n log n)'], ['sort(T[], cmp)', 'TimSort', 'yes', 'O(n log n)'], ['parallelSort', 'fork/join merge', 'yes (objects)', 'O(n log n)']], note: 'Arrays.sort(a, 1, 4);   // sorts indexes 1..3 only (toIndex exclusive)', m: ['n', 'n log n', 'in place'] },
    { tag: 'CONCEPT', n: 'Comparators', h: 'Sorting objects: natural order, comparators and ranges',
      p: ['`Arrays.sort(String[])` uses natural order (`Comparable`): strings compare by UTF-16 code unit, so `"Zebra"` sorts before `"apple"`. Pass a `Comparator` to change the order: `Arrays.sort(words, String.CASE_INSENSITIVE_ORDER)`, `Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder())`, or `Collections.reverseOrder()`. Every sort has a range form `sort(a, from, to)` with `to` exclusive.',
        'Comparators only work on objects. `Arrays.sort(int[], Comparator)` does not exist, so “sort ints descending” means sorting ascending and reversing, or boxing to `Integer[]` (slower). Never write a comparator as `(a, b) -> a - b` for arbitrary ints: the subtraction overflows for large values (`Integer.MIN_VALUE - 1`) and gives the wrong sign. Use `Integer.compare(a, b)` or `Comparator.comparingInt`.'],
      c: ['warn', '`(a, b) -> a - b` overflows. Use `Integer.compare(a, b)` or `Comparator.comparingInt(...)`.'], on: ['ops'], o: { mem: { c: ['natural: "Zebra" < "apple"', 'CASE_INSENSITIVE_ORDER', 'comparing(len).thenComparing(…)', 'no sort(int[], cmp)'], hl: [0, 3] } }, note: 'Arrays.sort(words, Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()));', m: ['n', 'n log n', 'stable'] },
    { tag: 'PROBLEM', n: 'binarySearch', h: '`binarySearch`: sorted input, negative insertion point',
      p: ['`Arrays.binarySearch(a, key)` runs in O(log n) **only if `a` is sorted** in the same order (for a comparator overload, by that comparator). On an unsorted array it does not throw; it returns a meaningless index. If the key is present it returns **an** index of it; with duplicates, which one is unspecified, so it is not a “first occurrence” search.',
        'If the key is absent it returns `-(insertionPoint) - 1`, where the insertion point is the index where the key would go to keep the array sorted. The `- 1` exists so that “insert at 0” is `-1` and not `0`, which would look like a hit. Recover the insertion point with `-(result + 1)` or `~result`. So `binarySearch({10, 20, 30}, 25)` returns `-3`: insert at index 2.'],
      c: ['warn', 'Unsorted input gives garbage, not an exception. Absent keys return `-(insertionPoint) - 1`.'], bad: ['arr'], on: ['res'], o: { mem: { c: ['[10, 20, 30]', 'search 20 → 1', 'search 25 → -3 (insert at 2)', 'search 5 → -1 (insert at 0)', 'search 40 → -4 (insert at 3)'], hl: [2, 3] } }, note: 'int r = Arrays.binarySearch(a, 25);   int insertAt = -(r + 1);   // 2', m: ['3', 'log n', '-3'] },
    { tag: 'CONCEPT', n: 'fill & setAll', h: 'Filling and generating: `fill`, `setAll`, `parallelSetAll`',
      p: ['`Arrays.fill(a, v)` sets every slot (or a range with `fill(a, from, to, v)`) to the same value. It is the standard way to initialise a distance table to `Integer.MAX_VALUE` or a DP row to `-1`. For object arrays it stores the **same reference** in every slot, which is harmless for immutable values like strings and a bug for mutable ones like rows or lists.',
        '`Arrays.setAll(a, i -> f(i))` (Java 8) computes each element from its index: `setAll(squares, i -> i * i)`, `setAll(grid, r -> new int[cols])` for independent rows. `parallelSetAll` does the same with the fork/join pool for large arrays. With streams the equivalent is `IntStream.range(0, n).map(i -> i * i).toArray()`, which allocates the array for you.'],
      c: ['tip', 'Same value everywhere: `fill`. Value depends on the index (or must be a new object): `setAll`.'], on: ['ops', 'arr'], o: { mem: { c: ['fill(d, MAX_VALUE)', 'fill(a, 1, 3, 7) → [0, 7, 7, 0]', 'setAll(sq, i -> i * i)', 'setAll(grid, r -> new int[c])'], hl: [2, 3] } }, note: 'Arrays.setAll(sq, i -> i * i);   // [0, 1, 4, 9, 16]', m: ['n', 'n', 'in place'] },
    { tag: 'CONCEPT', n: 'Copying', h: 'Copying: `copyOf`, `copyOfRange`, `System.arraycopy`',
      p: ['`Arrays.copyOf(a, newLength)` returns a new array: shorter truncates, longer pads with defaults. It is how you grow an array and how `ArrayList` resizes. `copyOfRange(a, from, to)` copies a slice with `to` exclusive, and `to` may exceed the length (padding again). Both create the right runtime type, so `copyOf(String[], n)` gives a `String[]`.',
        '`System.arraycopy(src, srcPos, dst, dstPos, length)` copies into an **existing** array. It is a native intrinsic, handles overlapping ranges in the same array correctly (as if through a temporary buffer), and throws `IndexOutOfBoundsException` or `ArrayStoreException` on bad arguments. Use it to shift elements for insert or delete. All of these copies are shallow.'],
      c: ['key', '`copyOf` / `copyOfRange` allocate; `arraycopy` copies into an existing array and handles overlap. All are shallow.'], on: ['ops', 'res'], f: [['arr', 'res', 'good', 'new array']], o: { mem: { c: ['copyOf([1, 2, 3], 5) → [1, 2, 3, 0, 0]', 'copyOfRange(a, 1, 3) → [2, 3]', 'arraycopy(a, 0, a, 1, 2) → shift right'], hl: [0, 1, 2] } }, note: 'System.arraycopy(a, i, a, i + 1, size - i);   // open a gap at i', m: ['n', 'O(n)', 'new'] },
    { tag: 'CONCEPT', n: 'equals & hashCode', h: 'Content equality: `equals`, `deepEquals`, `hashCode`, `deepHashCode`',
      p: ['`Arrays.equals(a, b)` is true when both arrays have the same length and equal elements in order (`==` for primitives, `equals` for objects; two nulls are equal). Java 9 added range overloads, `Arrays.equals(a, aFrom, aTo, b, bFrom, bTo)`, and comparator versions for objects. For nested arrays use `deepEquals`, which recurses; `equals` on `int[][]` compares rows by identity.',
        '`Arrays.hashCode(a)` computes `31 * h + elementHash` over the elements, the same formula `List.hashCode` uses, so an `int[]` and a `List<Integer>` with the same values have the same hash. `deepHashCode` recurses into nested arrays. Use these when an array is a field of a class whose `equals`/`hashCode` you write (records do **not** do this for you: a record with an array component compares the array by identity).'],
      c: ['warn', 'Records and `Objects.equals` compare array components by identity. Use `Arrays.equals` / `Arrays.hashCode` inside your own equals.'], on: ['res'], o: { mem: { c: ['equals([1, 2], [1, 2]) → true', 'equals(int[][]…) → identity rows', 'deepEquals → recursive', 'hashCode(a) == List.of(…).hashCode()'], hl: [1, 3] } }, note: 'Arrays.hashCode(new int[] {1, 2}) == List.of(1, 2).hashCode()   // true (994)', m: ['n', 'O(n)', 'bool'] },
    { tag: 'VERSION', n: 'compare & mismatch', h: 'Java 9: `Arrays.compare` and `Arrays.mismatch`',
      p: ['`Arrays.compare(a, b)` (Java 9) compares arrays **lexicographically**: element by element until the first difference, and if one is a prefix of the other, the shorter is smaller. It returns a negative, zero or positive int like `compareTo`, so it plugs directly into a comparator: `Comparator<int[]> lex = Arrays::compare;` sorts a list of int arrays as words are sorted in a dictionary.',
        '`Arrays.mismatch(a, b)` returns the index of the first differing element, the length of the shorter array if one is a prefix of the other, or `-1` if they are equal. Both have range overloads and are vectorised intrinsics, so they are much faster than a hand loop on long arrays. `mismatch` answers “longest common prefix” in one call.'],
      c: ['tip', '`Arrays::compare` is a ready-made lexicographic comparator for arrays; `mismatch` finds the first difference.'], v: 'Java 9', on: ['ops', 'res'], o: { mem: { c: ['compare([1, 2], [1, 3]) < 0', 'compare([1, 2], [1, 2, 0]) < 0', 'mismatch([1, 2, 3], [1, 2, 4]) → 2', 'mismatch(equal) → -1'], hl: [2, 3] } }, note: 'Comparator<int[]> lex = Arrays::compare;   int at = Arrays.mismatch(a, b);', m: ['n', 'O(n)', 'int'] },
    { tag: 'PROBLEM', n: 'asList traps', h: '`Arrays.asList`: a fixed-size view that writes through',
      p: ['`Arrays.asList(a)` does not copy: it returns a `List` **backed by the array**. `set(i, x)` writes into the array, and writing the array changes the list. The list has a fixed size: `add` and `remove` throw `UnsupportedOperationException`, because the backing array cannot grow. Its class is the private `java.util.Arrays$ArrayList`, not `java.util.ArrayList`, which confuses people reading stack traces.',
        'If you need a growable independent list, copy it: `new ArrayList<>(Arrays.asList(a))`. If you need an unmodifiable list, `List.of(a)` (Java 9) copies the elements and rejects `set`, `add` and `null` elements. `Arrays.asList` does allow `null` elements and `set`, which `List.of` does not. Know the three behaviours apart: they are a favourite interview table.'],
      c: ['warn', '`asList` = fixed-size, write-through view. `new ArrayList<>(asList(a))` = growable copy. `List.of(a)` = immutable copy.'], bad: ['view'], on: ['arr'], f: [['view', 'arr', 'bad', 'set() writes through']], table: [['', 'Arrays.asList(a)', 'new ArrayList<>(…)', 'List.of(a)'], ['Copy?', 'no, view', 'yes', 'yes'], ['set', 'yes, writes array', 'yes', 'UOE'], ['add/remove', 'UOE', 'yes', 'UOE'], ['null elements', 'allowed', 'allowed', 'NPE']], note: 'List<String> l = Arrays.asList(a);   l.set(0, "x");   // a[0] is now "x";   l.add("y") → UOE', m: ['n', 'O(1)', 'view'] },
    { tag: 'PROBLEM', n: 'asList(int[])', h: '`Arrays.asList(new int[] {1, 2, 3})` is a list of one element',
      p: ['`asList` is declared `static <T> List<T> asList(T... a)`. Generics only work with reference types, so for an `int[]` argument `T` cannot be `int`; instead the whole `int[]` becomes the single varargs element and `T` is inferred as `int[]`. The result is a `List<int[]>` of size 1, and `list.contains(1)` is `false`. The same happens with `List.of(intArray)` and `Stream.of(intArray)`.',
        'The fixes: declare the array as `Integer[]` (then `asList` views it), or convert explicitly with `Arrays.stream(ints).boxed().toList()` (Java 16) or `IntStream.of(ints).boxed().collect(Collectors.toList())`. The compiler cannot warn you because `List<int[]>` is a perfectly legal type, so this bug survives until a test or a confused `size()` reveals it.'],
      c: ['warn', 'Primitive arrays are not `T...`. `asList(int[])` gives `List<int[]>` of size 1; box with `Arrays.stream(a).boxed()`.'], bad: ['view'], on: ['arr'], o: { mem: { c: ['asList(new int[] {1, 2, 3})', '→ List<int[]>, size 1', 'asList(new Integer[] {1, 2, 3})', '→ List<Integer>, size 3'], hl: [1] } }, note: 'List<Integer> xs = Arrays.stream(ints).boxed().toList();   // Java 16', m: ['3', '1 elem', 'List<int[]>'] },
    { tag: 'CONCEPT', n: 'Streams', h: 'Bridging to streams: `Arrays.stream` and `toArray`',
      p: ['`Arrays.stream(int[])` returns an `IntStream` (no boxing), `Arrays.stream(T[])` a `Stream<T>`, and both have range forms. That gives you `sum()`, `max()`, `average()`, `distinct()`, `sorted()` and `summaryStatistics()` on arrays in one line. `Stream.of(T...)` works for object arrays but, as with `asList`, treats an `int[]` as a single element.',
        'Going back, `IntStream.toArray()` returns an `int[]`, and `stream.toArray(String[]::new)` returns a correctly typed `String[]`; the no-argument `toArray()` on a `Stream<String>` returns `Object[]`. For collections, `list.toArray(new String[0])` or `list.toArray(String[]::new)` (Java 11) produce a typed array; the zero-length argument form is as fast as a pre-sized one on modern JVMs.'],
      c: ['tip', 'Use `toArray(String[]::new)` for a typed array. Plain `toArray()` gives `Object[]`.'], on: ['arr', 'ops'], f: [['arr', 'ops', 'good', 'Arrays.stream']], o: { mem: { c: ['Arrays.stream(ints).sum()', 'stream.toArray(String[]::new)', 'list.toArray(String[]::new) (11)', 'Stream.of(ints) → Stream<int[]>'], hl: [0, 1] } }, note: 'String[] up = Arrays.stream(words).map(String::toUpperCase).toArray(String[]::new);', m: ['n', 'O(n)', 'typed'] },
    { tag: 'TRADE-OFF', n: 'parallelSort', h: 'Trade-off: `parallelSort` and when parallelism pays',
      p: ['`Arrays.parallelSort` (Java 8) splits the array, sorts the pieces on the common fork/join pool, and merges them. Below a threshold of 8,192 elements (`1 << 13`) it simply calls the sequential sort, so small arrays gain nothing. On millions of elements and several cores it can be a few times faster than `sort`.',
        'The costs: it uses the shared common pool (competing with parallel streams elsewhere in the app), it needs extra memory for merging, and its gains vanish on a busy server where cores are already saturated. In a web request handler sorting a few hundred items, `sort` is the right choice. Measure with a benchmark harness (JMH) before switching, rather than assuming parallel is faster.'],
      c: ['key', 'parallelSort helps only for large arrays on idle cores. Below 8,192 elements it is the sequential sort.'], on: ['ops'], o: { mem: { c: ['n < 8,192 → sequential', 'n large → fork/join split + merge', 'common pool shared'], hl: [1] } }, note: 'Arrays.parallelSort(big);   // ForkJoinPool.commonPool()', m: ['1e6', 'n log n / p', 'in place'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “What is the difference between `Arrays.asList` and `List.of`?”',
      p: ['Answer with three properties. **Backing**: `asList` is a view over the caller’s array (no copy, O(1), changes visible both ways); `List.of` copies the elements into an immutable list. **Mutability**: `asList` allows `set` but not `add`/`remove`; `List.of` allows none of them. **Nulls**: `asList` permits null elements, while `List.of` throws `NullPointerException` on a null element and even on `contains(null)`.',
        'Then add the shared trap (both turn an `int[]` into a one-element list) and the usual fix for a growable list, `new ArrayList<>(Arrays.asList(a))`. If asked which to prefer: `List.of` for constants and return values that must not change, `asList` when you deliberately want a list view over an array, for example to call `Collections.reverse` or `Collections.shuffle` on an `Integer[]`.'],
      c: ['tip', 'View vs copy, set-only vs immutable, nulls allowed vs NPE: the three differences to name.'], on: ['view', 'arr'], o: { mem: { c: ['asList: view, set ok, add ✗, null ok', 'List.of: copy, immutable, null ✗', 'both: int[] → 1 element'], hl: [0, 1, 2] } }, note: 'Collections.reverse(Arrays.asList(boxed));   // reverses the Integer[] itself', m: ['view', 'copy', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the `Arrays` toolbox',
      p: ['Sort primitives with dual-pivot quicksort and objects with stable TimSort; use comparators (never subtraction) for custom orders. `binarySearch` needs sorted input and returns `-(insertionPoint) - 1` for misses. `fill` sets one value (one shared reference for objects), `setAll` computes per index. `copyOf`/`copyOfRange` allocate, `arraycopy` copies into an existing array, all shallowly.',
        'Compare with `equals`/`deepEquals`, hash with `hashCode`/`deepHashCode`, and since Java 9 order with `compare` and find differences with `mismatch`. `asList` is a fixed-size, write-through view; `List.of` an immutable copy; both box nothing, so `int[]` becomes one element. Cross into streams with `Arrays.stream` and back with `toArray(T[]::new)`.'],
      table: [['Need', 'Call'], ['Sort', 'sort(a) · sort(a, cmp) · sort(a, from, to)'], ['Search sorted', 'binarySearch → index or -(ins) - 1'], ['Init', 'fill(a, v) · setAll(a, i -> f(i))'], ['Copy', 'copyOf · copyOfRange · System.arraycopy'], ['Compare', 'equals · deepEquals · compare · mismatch'], ['As list', 'asList (view) · List.of (copy)'], ['Stream', 'Arrays.stream(a) · toArray(T[]::new)']],
      c: ['key', 'Know each helper’s precondition: sorted for binarySearch, objects for comparators and asList, deep for nesting.'], on: ['arr', 'ops', 'view', 'res'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6] } }, note: 'Arrays.sort · binarySearch · fill · setAll · copyOf · equals · compare · mismatch · asList · stream', m: ['n', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Sorting (natural, comparator, stable), binarySearch hits and insertion points, fill vs setAll, copies, equality and hashing, compare/mismatch, and both asList traps.', src: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        int[] a = {5, 3, 9, 1, 7};
        Arrays.sort(a);
        System.out.println(Arrays.toString(a));

        String[] words = {"pear", "Fig", "apple", "kiwi", "Date"};
        String[] natural = words.clone();
        Arrays.sort(natural);
        Arrays.sort(words, Comparator.comparing(String::length));
        System.out.println(Arrays.toString(natural) + " " + Arrays.toString(words));

        int[] s = {10, 20, 30};
        int miss = Arrays.binarySearch(s, 25);
        System.out.println(Arrays.binarySearch(s, 20) + " " + miss + " insert at " + -(miss + 1) + " " + Arrays.binarySearch(s, 5));

        int[] d = new int[4];
        Arrays.fill(d, 1, 3, 7);
        int[] sq = new int[5];
        Arrays.setAll(sq, i -> i * i);
        System.out.println(Arrays.toString(d) + " " + Arrays.toString(sq));

        System.out.println(Arrays.toString(Arrays.copyOf(s, 5)) + " " + Arrays.toString(Arrays.copyOfRange(sq, 1, 3)));
        int[] buf = {1, 2, 3, 4, 0};
        System.arraycopy(buf, 1, buf, 2, 3);
        System.out.println("shifted " + Arrays.toString(buf));

        System.out.println(Arrays.equals(new int[] {1, 2}, new int[] {1, 2}) + " "
                + (Arrays.hashCode(new int[] {1, 2}) == List.of(1, 2).hashCode()) + " "
                + Arrays.compare(new int[] {1, 2}, new int[] {1, 3}) + " "
                + Arrays.mismatch(new int[] {1, 2, 3}, new int[] {1, 2, 4}));

        String[] arr = {"a", "b", "c"};
        List<String> view = Arrays.asList(arr);
        view.set(0, "z");
        System.out.println(arr[0] + " " + view.getClass().getName());
        try {
            view.add("d");
        } catch (UnsupportedOperationException e) {
            System.out.println("add: UnsupportedOperationException");
        }
        List<String> grow = new ArrayList<>(view);
        grow.add("d");
        System.out.println(grow);

        int[] ints = {1, 2, 3};
        System.out.println(Arrays.asList(ints).size() + " " + Arrays.stream(ints).boxed().toList().size());
    }
}`, out: `[1, 3, 5, 7, 9]
[Date, Fig, apple, kiwi, pear] [Fig, pear, kiwi, Date, apple]
1 -3 insert at 2 -1
[0, 7, 7, 0] [0, 1, 4, 9, 16]
[10, 20, 30, 0, 0] [1, 4]
shifted [1, 2, 2, 3, 4]
true true -1 2
z java.util.Arrays$ArrayList
add: UnsupportedOperationException
[z, b, c, d]
1 3` },
  quiz: [
    ['What does `Arrays.binarySearch(new int[] {10, 20, 30}, 25)` return?', ['-1', '-3', '2'], 1, '-(insertionPoint) - 1 with insertion point 2.'],
    ['What happens on `Arrays.asList(arr).add(x)`?', ['Adds to a copy', 'Grows the array', 'UnsupportedOperationException'], 2, 'The view is fixed-size.'],
    ['Which sort is stable?', ['Arrays.sort(int[])', 'Arrays.sort(String[])', 'Neither'], 1, 'Object sorts use TimSort, which is stable.'],
  ],
  cheat: ['sort(int[]) = dual-pivot quicksort; sort(Object[]) = stable TimSort.', 'Comparators: `Integer.compare` / `comparingInt`, never `a - b`.', 'binarySearch: sorted input; miss → `-(ins) - 1`.', '`fill` one value (shared reference); `setAll(i -> …)` per index.', '`copyOf` pads/truncates; `arraycopy` handles overlap; all shallow.', '`equals`/`deepEquals`, `hashCode`/`deepHashCode`; Java 9 `compare`, `mismatch`.', '`asList` = fixed-size write-through view; `List.of` = immutable copy, no nulls.', '`asList(int[])` → `List<int[]>` of size 1; use `Arrays.stream(a).boxed()`.'],
}),
'string-immutability': lesson({
  min: 24,
  learn: ['Describe what a `String` object contains since Java 9 (`byte[] value`, `coder`, cached `hash`)', 'Give the five reasons `String` is immutable: pooling, hashing, security, thread safety and class loading', 'Explain the string pool: which strings go in it, where it lives, and what `intern()` does', 'Predict `==` versus `equals` results for literals, `new String`, concatenation and compile-time constants', 'Answer “how many objects does `new String("a")` create?” precisely', 'Know the costs of immutability and the tools that address them (StringBuilder, G1 deduplication)'],
  met: ['Objects', 'Pool', '=='],
  boxes: [['var', 'Variables', 'key', 's1, s2 (stack)'], ['pool', 'String pool', 'db', 'interned literals'], ['heap', 'Heap strings', 'layers', 'new / runtime'], ['bytes', 'byte[] value', 'grid', 'LATIN1 · UTF16']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STRINGS ON THE HEAP', c: ['s1 → pool "java"', 's2 → pool "java" (same)', 's3 → String#7 "java"', 's1 == s2 ✓', 's1 == s3 ✗', 's1.equals(s3) ✓'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why can’t a Java `String` change, and why does `==` sometimes work on strings?',
      p: ['`String` is the most used class in Java, and it is **immutable**: no method changes the characters of an existing string. `toUpperCase`, `replace`, `concat`, `trim` and `substring` all return a **new** string (or the same one when nothing changes). Code like `s.toUpperCase();` on its own line does nothing useful, a bug linters flag constantly.',
        'Immutability is what makes the **string pool** possible: identical literals share one object, which is why `"java" == "java"` is `true` while `new String("java") == "java"` is `false`. Interviewers use exactly that contrast to test whether you know the difference between identity and equality. This lesson opens up the String object, then the pool, `intern()`, constant folding, and the reasons behind the design.'],
      c: ['key', 'Strings never change. Methods that look like edits return new strings, and `==` compares references, not text.'], on: ['var', 'pool', 'heap', 'bytes'], o: { mem: { hl: [0, 1, 2] } }, note: 's.toUpperCase();   // result thrown away: s is unchanged', m: ['2', '1', '?'] },
    { tag: 'THEORY', n: 'Inside String', h: 'Theory: what a `String` object holds (Java 9+)',
      p: ['Since Java 9 (JEP 254, **compact strings**), a `String` has a `private final byte[] value`, a `byte coder` (0 = LATIN1, one byte per char; 1 = UTF16, two bytes per char) and a cached `int hash` (plus a `boolean hashIsZero` since Java 13). Before Java 9 it held a `char[]`, using two bytes for every character even for plain ASCII text, which wasted much of the heap in typical applications.',
        'The class is `final`, so nobody can subclass it and add a mutable field, and `value` is `private final` and never exposed: methods like `toCharArray()` and `getBytes()` return **copies**. The `hash` field is computed lazily on the first `hashCode()` call and then reused, which is safe only because the characters can never change. That one cached int is why strings are such fast `HashMap` keys.'],
      c: ['key', 'final class + private final byte[] + no mutators + defensive copies = immutable. The hash is cached on first use.'], v: 'Java 9', on: ['bytes', 'heap'], o: { mem: { c: ['String#1', 'value → byte[] (final)', 'coder = LATIN1 (0)', 'hash = 0 → computed lazily'], hl: [1, 2, 3] } }, f: [['heap', 'bytes', 'good', 'private final']], note: 'private final byte[] value;   private final byte coder;   private int hash;', m: ['1', '—', '—'] },
    { tag: 'CONCEPT', n: 'No mutators', h: 'Every “change” returns a new string',
      p: ['`String s = "java"; s.toUpperCase();` leaves `s` as `"java"`; you must write `s = s.toUpperCase();`, which points the **variable** at a new object. The old object is untouched and is garbage once nothing refers to it. The same is true of `s += "!"`: it builds a new string and reassigns the variable. So a `String` variable is mutable (unless `final`), while the object it points to never is.',
        'Methods return `this` when nothing would change: `"java".trim()` with no spaces, `"abc".replace(\'x\', \'y\')`, `s.substring(0)` and `s.toLowerCase()` on an already lower-case string may return the very same object. Never rely on that identity, but it explains why such calls are cheap. Since Java 7u6, `substring` copies the characters; earlier versions shared the parent’s array, which leaked memory when a tiny substring kept a huge string alive.'],
      c: ['warn', 'A string method result must be assigned or used. `s.trim();` alone changes nothing.'], on: ['var', 'heap'], o: { mem: { c: ['s → "java"', 's.toUpperCase() → "JAVA" (new, discarded)', 's = s.toUpperCase() → s now → "JAVA"', '"java" unchanged, maybe garbage'], hl: [1, 2] } }, f: [['var', 'heap', 'good', 'reassign']], note: 's = s.toUpperCase();   // the variable moves; the object never changes', m: ['2', '—', '—'] },
    { tag: 'THEORY', n: 'Why immutable', h: 'Theory: five reasons `String` is immutable',
      p: ['**Pooling**: identical literals can share one object only if nobody can change it. **Hashing**: the hash code can be cached and a string stays findable as a `HashMap` key; a mutable key whose hash changed would be lost in the wrong bucket. **Thread safety**: an immutable object can be shared between threads with no locking, and a `final` field guarantees other threads see it fully constructed (the Java Memory Model’s final-field rule).',
        '**Security**: file paths, URLs, host names, SQL and class names are passed as strings. If a caller could change a string after a security check (`checkPermission(path)`) but before its use (`open(path)`), that would be a time-of-check/time-of-use hole. **Class loading**: the JVM identifies classes by name strings; a mutable name could make one class pose as another. These are the five reasons to list in an interview.'],
      c: ['tip', 'Pool, hash cache, thread safety, security, class loading: the five-part answer to “why is String immutable?”.'], on: ['pool', 'heap', 'bytes'], table: [['Reason', 'What breaks if strings were mutable'], ['Pooling', 'Changing one literal changes every user of it'], ['Hashing', 'Keys get lost in HashMap buckets; no cached hash'], ['Thread safety', 'Need locks to share strings'], ['Security', 'Check-then-use races on paths, URLs, SQL'], ['Class loading', 'Class names could be swapped after lookup']], note: 'map.put(key, v);   key.mutate();   map.get(key) → null   // why keys must be immutable', m: ['5', '—', '—'] },
    { tag: 'CONCEPT', n: 'The pool', h: 'The string pool: one shared object per literal',
      p: ['Every string **literal** in a class file (and every compile-time constant string) is interned: the JVM keeps a table, the **string pool** (`StringTable` in HotSpot), and the first time a literal is used it looks it up and either returns the existing pooled object or adds this one. So `String a = "java"; String b = "java";` makes `a` and `b` point at the **same** object, even across classes and libraries.',
        'The pool lives in the ordinary **heap** since Java 7 (it was in PermGen before, a fixed-size area that caused `OutOfMemoryError: PermGen space` with heavy `intern()` use). Pooled strings are garbage collected like any object once no class or variable references them. The table is a hash table whose bucket count you can tune with `-XX:StringTableSize` (default 65,536 buckets in modern JDKs).'],
      c: ['key', 'Literals and constants are pooled: same text, same object. The pool is on the heap since Java 7.'], on: ['pool', 'var'], f: [['var', 'pool', 'good', 'a, b → same']], o: { mem: { c: ['a → pool "java"', 'b → pool "java"', 'a == b → true', 'pool: heap since Java 7'], hl: [0, 1, 2] } }, note: 'String a = "java", b = "java";   a == b   // true: one pooled object', m: ['1', '1', 'true'] },
    { tag: 'PROBLEM', n: 'new String', h: '`new String("java")` always creates a new object',
      p: ['`new` always allocates. `String c = new String("java");` creates a fresh `String` object on the heap whose text equals the pooled literal, so `c == "java"` is `false` and `c.equals("java")` is `true`. In modern JDKs the copy constructor even **shares** the literal’s `byte[]`, so the new object costs only its header and fields, but its identity is new.',
        'The classic question, “how many objects does `new String("java")` create?”, has a precise answer: the literal `"java"` is pooled when the class’s constant is first resolved (if no equal string was pooled earlier), and the `new` creates exactly one more `String`. So **one or two** `String` objects, depending on whether the literal already existed. There is almost never a reason to write `new String(literal)` in real code.'],
      c: ['warn', '`new String(...)` gives a distinct object: `==` is false even with equal text. Do not write it for literals.'], bad: ['var'], on: ['heap', 'pool'], o: { mem: { c: ['pool "java" (literal, maybe already there)', 'c → String#7 (new)', 'c == "java" → false', 'c.equals("java") → true'], hl: [1, 2] } }, f: [['var', 'heap', 'bad', 'new object']], note: 'new String("java") == "java"   // false   ·   1 or 2 String objects', m: ['2', '1', 'false'] },
    { tag: 'CONCEPT', n: 'Constant folding', h: 'Compile-time constants are folded and pooled',
      p: ['javac evaluates **constant expressions** at compile time: `"ja" + "va"` is compiled as the single literal `"java"`, so it is pooled and `("ja" + "va") == "java"` is `true`. A `final` local or field of type `String` initialised with a constant is itself a **constant variable**, so `final String a = "ja"; (a + "va") == "java"` is also `true`.',
        'Remove `final`, or initialise from a method call (`final String a = getJa();`), and the concatenation happens at **runtime**, producing a new non-pooled object: `==` is `false`. The same folding makes `static final String` constants usable in `switch` labels and annotations, and it means changing a constant in a library requires recompiling the code that used it, because the value was copied into the caller’s class file.'],
      c: ['tip', 'Constant expressions (literals and final constant variables) fold at compile time; anything else concatenates at runtime.'], on: ['pool', 'heap'], o: { mem: { c: ['"ja" + "va" → "java" (folded, pooled)', 'final String a = "ja": a + "va" → pooled', 'String b = "ja": b + "va" → new at runtime', 'getJa() + "va" → new at runtime'], hl: [2, 3] } }, note: 'final String a = "ja";   (a + "va") == "java"   // true;   without final → false', m: ['2', '1', 'depends'] },
    { tag: 'CONCEPT', n: 'intern()', h: '`intern()`: fetch the pooled copy',
      p: ['`s.intern()` returns the pooled string with the same text: if one exists it returns it, otherwise it adds `s` (since Java 7, the object itself) to the pool and returns it. After interning, `==` works between interned strings: `new String("java").intern() == "java"` is `true`. Everything that is pooled is reachable through `intern()`, which is how the pool deduplicates.',
        'Manual interning can save memory when an app holds millions of copies of a few distinct values (country codes, status names parsed from input). But it costs a hash-table lookup per call, the table has a fixed bucket count, and it is easy to intern unbounded user input. Modern alternatives are usually better: a `Map<String, String>` canonicaliser you control, enums for closed sets, or G1’s automatic deduplication.'],
      c: ['tip', '`intern()` canonicalises a string to its pooled copy. Use it rarely and never on unbounded input.'], on: ['pool', 'heap'], f: [['heap', 'pool', 'good', 'intern()']], o: { mem: { c: ['c → String#7 "java"', 'c.intern() → pool "java"', 'c.intern() == "java" → true'], hl: [1, 2] } }, note: 'String k = parsed.intern();   // now k == "EUR" if "EUR" is pooled', m: ['2', '1', 'true'] },
    { tag: 'PROBLEM', n: '== vs equals', h: '`==` compares identity; `equals` compares characters',
      p: ['`==` on references asks “same object?”. `equals` asks “same characters?”: it checks identity, then the type, the coder and the length, then the bytes. For strings, **always use `equals`** (or `equalsIgnoreCase`, or `compareTo` for ordering). Code that uses `==` often passes tests because test literals are pooled, then fails in production when one side comes from user input, a file, a database or `substring`.',
        'Null-safe forms: `"admin".equals(role)` returns `false` for a null `role` instead of throwing, and `Objects.equals(a, b)` handles null on either side. A `switch` on a string (Java 7) compiles to `hashCode()` plus `equals`, not `==`, so it is correct for runtime strings. In Kotlin `==` means `equals`; in Java it never does for objects.'],
      c: ['warn', 'Use `equals` for strings. `==` works by accident for pooled literals and fails for runtime strings.'], bad: ['var'], on: ['pool', 'heap'], o: { mem: { c: ['input → String#9 "yes"', 'input == "yes" → false', 'input.equals("yes") → true', '"yes".equals(null) → false'], hl: [1, 2] } }, note: 'if ("yes".equals(input)) …   // null-safe, content-based', m: ['2', '1', 'false'] },
    { tag: 'CASE', n: 'Hash caching', h: 'Case: why strings make great `HashMap` keys',
      p: ['`String.hashCode()` is `s[0]*31^(n-1) + s[1]*31^(n-2) + … + s[n-1]`, computed over the characters with `int` overflow. It is specified in the Javadoc, so it is the same on every JVM and every run (unlike `Object.hashCode`). The first call computes it and stores it in the `hash` field; every later call returns the field. A string used as a key is hashed once in its lifetime.',
        'Contrast a mutable key: put a `List<String>` into a `HashSet`, then add an element to the list. Its hash changes, the set looks in the wrong bucket, and `contains` returns `false` for an object that is still inside. With strings that bug is impossible. The specified hash also has a known weakness: many strings collide (`"Aa"` and `"BB"` both hash to 2112), which is why `HashMap` turns long buckets into trees (Java 8).'],
      c: ['key', 'A specified, cached hash plus guaranteed immutability make String the safest HashMap key.'], on: ['heap', 'bytes'], o: { mem: { c: ['"Aa".hashCode() → 2112', '"BB".hashCode() → 2112', 'hash field cached after 1st call', 'mutable key → lost in bucket'], hl: [0, 1, 3] } }, note: 'h = 31 * h + c   // for each char;   "Aa" and "BB" → 2112', m: ['1', '—', '2112'] },
    { tag: 'TRADE-OFF', n: 'Costs', h: 'Trade-off: the cost of immutability',
      p: ['Every modification allocates. Building a string in a loop with `s += x` creates a new string each round and copies everything so far, which is O(n²) in total characters. The tool for that is `StringBuilder`, a mutable buffer you convert to a `String` once at the end (next lessons). Sensitive data is the other cost: a password in a `String` stays in memory until garbage collected and cannot be wiped, which is why APIs such as `JPasswordField.getPassword()` and `KeyStore` use `char[]` that you can overwrite.',
        'Duplicate strings are the third cost: parsing data often yields millions of equal but distinct strings. G1’s **string deduplication** (`-XX:+UseStringDeduplication`, Java 8u20; also in other collectors since Java 18) finds equal strings during GC and makes them share one `byte[]`. It does not merge the `String` objects, so `==` still distinguishes them; it saves the array memory only.'],
      c: ['tip', 'Use StringBuilder for building, char[] for secrets, and deduplication or canonicalisation for millions of equal values.'], on: ['heap', 'bytes'], table: [['Cost', 'Mitigation'], ['Allocation per change', 'StringBuilder, String.join, Collectors.joining'], ['Secrets linger in memory', 'char[] and overwrite after use'], ['Many equal copies', 'G1 string dedup, intern, canonical map'], ['substring copies (7u6+)', 'Pass offsets, or CharSequence views']], note: '-XX:+UseG1GC -XX:+UseStringDeduplication   // shares byte[], not String objects', m: ['n', '—', '—'] },
    { tag: 'CONCEPT', n: 'Reflection hack', h: 'Is String truly immutable? Reflection and the module system',
      p: ['Before Java 9 you could break immutability with reflection: `Field f = String.class.getDeclaredField("value"); f.setAccessible(true);` and then overwrite the array, changing every user of a pooled literal at once. It was always undefined behaviour, and the JIT might have already folded the old value into compiled code.',
        'Since Java 9 the module system encapsulates `java.base`, and since Java 16 (JEP 396) and 17 (JEP 403) strong encapsulation is the default: `setAccessible(true)` on `String.value` throws `InaccessibleObjectException` unless you pass `--add-opens java.base/java.lang=ALL-UNNAMED`. So in modern Java the guarantee holds unless the application deliberately opens the package, which is a good answer to the follow-up question “can you change a String?”.'],
      c: ['warn', 'Reflection on String internals is blocked by default since Java 16/17. Opening java.lang to do it is a red flag.'], v: 'Java 17: strong encapsulation', bad: ['bytes'], on: ['heap'], o: { mem: { c: ['setAccessible(true) on value', '→ InaccessibleObjectException (17+)', 'unless --add-opens java.base/java.lang'], hl: [1] } }, note: 'java.lang.reflect.InaccessibleObjectException: Unable to make field private final byte[] java.lang.String.value accessible', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: the string-identity puzzles',
      p: ['Expect a block of lines and “which print true?”. Work it with three rules. **Rule 1**: literals and compile-time constant expressions are pooled, so they are `==` to an equal literal. **Rule 2**: `new String(…)`, runtime concatenation (a non-final variable or a method call involved), `substring`, `toUpperCase` with a change, `StringBuilder.toString()` and input all make new objects, so `==` is `false`.',
        '**Rule 3**: `intern()` maps any string to its pooled copy, making `==` true against a literal. Then add the takeaway: comparing with `==` is a bug regardless, and `equals` is correct in every case. If asked “where is the pool?”, answer “in the heap since Java 7, tuneable with `-XX:StringTableSize`, and its entries are garbage-collectable”.'],
      c: ['tip', 'Pooled: literals, constants, intern(). New: new, runtime +, method results. Correct: always equals.'], on: ['pool', 'heap', 'var'], o: { mem: { c: ['"a" + "b" == "ab" → true', 'x + "b" == "ab" → false (x not final)', 'new String("ab") == "ab" → false', '(x + "b").intern() == "ab" → true'], hl: [0, 3] } }, note: 'pooled: literal · constant · intern()   ·   new: new · runtime + · method result', m: ['3 rules', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: immutable strings and the pool',
      p: ['A `String` is a final class over a private final `byte[]` (LATIN1 or UTF16 since Java 9) with a lazily cached hash. No method changes it; results must be assigned. Immutability enables the pool, hash caching, lock-free sharing, safe security checks and safe class names.',
        'Literals and constant expressions are pooled (heap, since Java 7); `new String`, runtime concatenation and method results are new objects; `intern()` returns the pooled copy. Compare with `equals`, never `==`. Pay for immutability with `StringBuilder` when building, `char[]` for secrets, and deduplication for many equal copies.'],
      table: [['Expression', '== "java"?'], ['"java"', 'true (same pooled object)'], ['"ja" + "va"', 'true (folded at compile time)'], ['final a = "ja"; a + "va"', 'true (constant variable)'], ['a + "va" (a not final)', 'false (runtime concat)'], ['new String("java")', 'false (new object)'], ['new String("java").intern()', 'true (pooled copy)']],
      c: ['key', 'Immutable, pooled for literals, new for runtime results, compared with equals.'], on: ['var', 'pool', 'heap', 'bytes'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'equals for text · == for identity · intern() for the pooled copy', m: ['n', '1', 'equals'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Discarded results, pooled literals, new String, constant folding with and without final, intern(), the cached and colliding hash, and a mutable key lost in a HashSet.', src: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    static String ja() { return "ja"; }

    public static void main(String[] args) {
        String s = "java";
        s.toUpperCase();
        System.out.println(s);
        s = s.toUpperCase();
        System.out.println(s);

        String a = "java";
        String b = "java";
        String c = new String("java");
        System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));

        final String fin = "ja";
        String var = "ja";
        System.out.println((("ja" + "va") == a) + " " + ((fin + "va") == a) + " " + ((var + "va") == a) + " " + ((ja() + "va") == a));

        System.out.println((c.intern() == a) + " " + ((var + "va").intern() == a));

        System.out.println("Aa".hashCode() + " " + "BB".hashCode() + " " + "java".hashCode());

        Set<List<String>> set = new HashSet<>();
        List<String> key = new ArrayList<>(List.of("x"));
        set.add(key);
        key.add("y");
        System.out.println("mutable key found: " + set.contains(key));

        String input = new StringBuilder("ye").append('s').toString();
        System.out.println((input == "yes") + " " + "yes".equals(input) + " " + "yes".equals(null));
    }
}`, out: `java
JAVA
true false true
true true false false
true true
2112 2112 3254818
mutable key found: false
false true false` },
  quiz: [
    ['Is `("ja" + "va") == "java"` true?', ['Yes: folded at compile time and pooled', 'No: concatenation makes a new object', 'It does not compile'], 0, 'Both operands are literals, so it is a constant expression.'],
    ['Where is the string pool in Java 8+?', ['PermGen', 'The heap', 'The thread stack'], 1, 'It moved to the heap in Java 7.'],
    ['How many String objects can `new String("a")` create?', ['Exactly 1', '1 or 2', 'Exactly 3'], 1, 'One new object, plus the pooled literal if it did not exist yet.'],
  ],
  cheat: ['String: final class, `private final byte[] value` + `coder` (Java 9), cached `hash`.', 'Methods return new strings: `s = s.trim();`.', 'Immutable for pooling, hash caching, thread safety, security, class loading.', 'Literals and constant expressions are pooled (heap since Java 7).', '`new String`, runtime `+`, method results → new objects.', '`final String a = "x"` is a constant variable: `a + "y"` is folded.', '`intern()` returns the pooled copy.', 'Compare with `equals` / `Objects.equals`; `"lit".equals(x)` is null-safe.'],
}),
'string-api': lesson({
  min: 26,
  learn: ['Use the core String methods (`charAt`, `substring`, `indexOf`, `contains`, `replace`, `split`, `join`, `compareTo`) and their edge cases', 'Know which methods take a **regex** (`split`, `replaceAll`, `matches`) and escape it correctly', 'Use the Java 11 additions: `strip`, `isBlank`, `lines`, `repeat`', 'Use the Java 12 additions `indent` and `transform`, and Java 15 text blocks with `formatted`, `stripIndent` and `translateEscapes`', 'Handle case conversion with an explicit `Locale` and compare strings with `compareTo` and `equalsIgnoreCase`', 'Avoid `split`’s trailing-empty-string rule, `trim`’s ASCII-only rule and the `String.valueOf(null)` trap'],
  met: ['Length', 'Result', 'Since'],
  boxes: [['src', 'Source string', 'doc', 'immutable'], ['query', 'Query', 'search', 'indexOf · contains'], ['xform', 'Transform', 'gear', 'replace · strip · case'], ['out', 'New string', 'check', 'or array / stream']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'String s = "  Hello, World  "', c: ['length() 16', 'strip() "Hello, World"', 'indexOf("o") 6', 'split(",") 2 parts', 'toUpperCase(Locale.ROOT)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which String methods do you need, and which ones bite?',
      p: ['`String` has over 60 public methods, and most code uses the same twenty: indexing, searching, slicing, replacing, splitting, joining, trimming, case conversion and comparison. Java 11, 12 and 15 added a handful that replace common utility methods (`isBlank`, `strip`, `lines`, `repeat`, `indent`, `transform`, `formatted`) and text blocks, which changed how multi-line strings are written.',
        'Every method returns a **new** string (or an array, stream or number) and leaves the original unchanged. The traps are in the details: `substring(begin, end)` excludes `end`, `split` and `replaceAll` take a regular expression, `split` drops trailing empty strings, `trim` only removes ASCII spaces, and `toUpperCase()` without a `Locale` changes behaviour on a Turkish machine. We cover them group by group.'],
      c: ['key', 'Every String method returns a result; none changes the string. Know which ones take a regex.'], on: ['src', 'query', 'xform', 'out'], note: 's.strip().toLowerCase(Locale.ROOT).split(",\\\\s*")', m: ['16', '—', '1.0'] },
    { tag: 'CONCEPT', n: 'Index & slice', h: '`length`, `charAt` and `substring(begin, end)`',
      p: ['`length()` counts UTF-16 code units (`char`s), not user-visible characters; an emoji counts as 2 (the code-point lesson covers that). `charAt(i)` returns the `char` at index `i` and throws `StringIndexOutOfBoundsException` outside `0..length()-1`. `isEmpty()` (Java 6) is `length() == 0`.',
        '`substring(begin)` returns from `begin` to the end; `substring(begin, end)` returns indexes `begin` up to but **not including** `end`, so its length is `end - begin`. `"hello".substring(1, 3)` is `"el"`. `substring(len)` is the empty string, not an error, which makes slicing at the end safe. The half-open range matches `Arrays.copyOfRange`, `List.subList` and loops with `i < n`.'],
      c: ['tip', 'substring is half-open: `substring(b, e)` has length `e - b` and excludes index e.'], on: ['src', 'out'], o: { mem: { c: ['"hello".charAt(1) → \'e\'', 'substring(1, 3) → "el"', 'substring(5) → ""', 'substring(6) → SIOOBE'], hl: [1, 2] } }, note: '"hello".substring(1, 3)   // "el"   (indexes 1 and 2)', m: ['5', '"el"', '1.0'] },
    { tag: 'CONCEPT', n: 'Searching', h: 'Searching: `indexOf`, `lastIndexOf`, `contains`, `startsWith`',
      p: ['`indexOf(str)` returns the first index of a substring or char, or **`-1`** when absent; `indexOf(str, from)` starts at `from`. `lastIndexOf` searches backwards. Java 21 added `indexOf(ch, beginIndex, endIndex)` to search a range. Loops that find all occurrences use `for (int i = s.indexOf(t); i >= 0; i = s.indexOf(t, i + 1))`.',
        '`contains(cs)` is `indexOf(cs) >= 0`. `startsWith(prefix)` and `endsWith(suffix)` test the ends, and `startsWith(prefix, offset)` tests at a position. All are case-sensitive; for case-insensitive checks lower-case both sides with the same `Locale` or use `regionMatches(true, …)`. `"".contains("")` and `s.startsWith("")` are `true`: the empty string occurs everywhere.'],
      c: ['warn', '`indexOf` returns -1, not an exception, when not found. Check `>= 0` before using the result as an index.'], on: ['query', 'src'], f: [['src', 'query', 'good', 'indexOf']], o: { mem: { c: ['"banana".indexOf("an") → 1', 'indexOf("an", 2) → 3', 'lastIndexOf("an") → 3', 'indexOf("x") → -1'], hl: [0, 1, 3] } }, note: 'for (int i = s.indexOf(t); i >= 0; i = s.indexOf(t, i + 1)) count++;', m: ['6', '1, 3', '1.0'] },
    { tag: 'PROBLEM', n: 'replace vs replaceAll', h: '`replace` is literal; `replaceAll` and `replaceFirst` are regex',
      p: ['`replace(CharSequence, CharSequence)` replaces **every** literal occurrence: `"a.b.c".replace(".", "/")` is `"a/b/c"`. Despite the name, `replaceAll(regex, replacement)` is not “replace, but all”: it treats its first argument as a **regular expression**, so `"a.b.c".replaceAll(".", "/")` is `"/////"`, because `.` matches any character. `replaceFirst` is the regex version for the first match only.',
        'The replacement string of the regex methods is special too: `$1` refers to a captured group and `\\\\` escapes, so a replacement containing `$` (prices, Windows paths) must be escaped with `Matcher.quoteReplacement`, and a literal pattern with `Pattern.quote`. Rule of thumb: use `replace` for plain text, and only reach for `replaceAll` when you actually need a pattern, such as `s.replaceAll("\\\\s+", " ")` to collapse whitespace.'],
      c: ['warn', '`replace` = literal, all occurrences. `replaceAll` = regex. `"a.b".replaceAll(".", "x")` is "xxx".'], bad: ['xform'], on: ['src'], o: { mem: { c: ['"a.b.c".replace(".", "/") → "a/b/c"', '"a.b.c".replaceAll(".", "/") → "/////"', 'replaceAll("\\\\.", "/") → "a/b/c"', '"$5".replaceAll(…) needs quoteReplacement'], hl: [1] } }, note: 's.replaceAll("\\\\s+", " ")   // collapse runs of whitespace', m: ['5', '"/////"', '1.4'] },
    { tag: 'PROBLEM', n: 'split', h: '`split` takes a regex and drops trailing empty strings',
      p: ['`"a,b,c".split(",")` gives `[a, b, c]`. The argument is a **regex**, so `"1.2.3".split(".")` returns an **empty** array (every character is a separator and all the empty pieces are dropped) and `"a|b".split("|")` splits between every character. Escape metacharacters: `split("\\\\.")`, `split("\\\\|")`, or `split(Pattern.quote("."))`. Split on any run of whitespace with `split("\\\\s+")`.',
        'The second trap: with the one-argument form, **trailing empty strings are removed**: `"a,b,,".split(",")` has length 2, while leading empty strings stay (`",a".split(",")` is `["", "a"]`). Pass a negative limit to keep them all: `split(",", -1)` has length 4. A positive limit caps the number of pieces: `"k=v=w".split("=", 2)` is `["k", "v=w"]`, the right way to split a key from a value that may contain the separator.'],
      c: ['warn', 'split takes a regex, drops trailing empties, keeps leading ones. Use `split(sep, -1)` to keep every field.'], bad: ['out'], on: ['src'], o: { mem: { c: ['"a,b,,".split(",") → [a, b]', 'split(",", -1) → [a, b, , ]', '"1.2.3".split(".") → []', '"k=v=w".split("=", 2) → [k, v=w]'], hl: [0, 2] } }, note: 'line.split(",", -1)   // keeps empty trailing CSV fields', m: ['4', '2 or 4', '1.4'] },
    { tag: 'CONCEPT', n: 'join & concat', h: 'Joining: `String.join`, `concat`, and `+`',
      p: ['`String.join(", ", list)` (Java 8) joins any `Iterable<? extends CharSequence>` or varargs with a delimiter, without a trailing delimiter, which is the bug hand-written loops usually have. For streams, `Collectors.joining(", ", "[", "]")` adds a prefix and suffix. `StringJoiner` is the class underneath both, with `setEmptyValue` for the empty case.',
        '`a.concat(b)` appends one string and throws `NullPointerException` if `b` is null; `a + b` turns null into `"null"`. For a few values, `+` is clearest; the compiler turns it into efficient code (next lesson). For a loop, use `StringBuilder` or `join`. `String.valueOf(x)` converts anything to a string, but beware `String.valueOf((Object) null)` is `"null"` while `String.valueOf(null)` picks the `char[]` overload and throws.'],
      c: ['tip', '`String.join(", ", items)` and `Collectors.joining(…)` never leave a dangling separator.'], on: ['out'], o: { mem: { c: ['String.join("-", "a", "b") → "a-b"', 'joining(", ", "[", "]") → "[a, b]"', '"a".concat(null) → NPE', '"a" + null → "anull"'], hl: [0, 1] } }, note: 'String csv = String.join(",", List.of("x", "y", "z"));   // "x,y,z"', m: ['3', '"x,y,z"', '8'] },
    { tag: 'CONCEPT', n: 'Compare & case', h: 'Comparing and changing case: `compareTo`, `equalsIgnoreCase`, `Locale`',
      p: ['`a.compareTo(b)` orders strings lexicographically by UTF-16 code unit: it returns the difference of the first differing `char`s, or the difference in length if one is a prefix of the other. Upper-case letters (65–90) sort before lower-case ones (97–122), so `"Zebra".compareTo("apple") < 0`. `compareToIgnoreCase` and `String.CASE_INSENSITIVE_ORDER` ignore case; for human-language sorting use `java.text.Collator`.',
        '`toUpperCase()` and `toLowerCase()` without arguments use the **default locale**. In Turkish, `"title".toUpperCase()` is `"TİTLE"` with a dotted capital İ, which breaks comparisons against `"TITLE"`, keys, protocol names and enum lookups. Use `toUpperCase(Locale.ROOT)` for anything machine-readable, and `equalsIgnoreCase` (locale-independent) for case-insensitive equality.'],
      c: ['warn', 'Machine strings (keys, protocols, enum names): always `toLowerCase(Locale.ROOT)`. The default locale can be Turkish.'], on: ['xform', 'query'], o: { mem: { c: ['"apple".compareTo("apricot") → -2', '"ab".compareTo("abc") → -1', '"Zebra" < "apple"', 'tr: "i".toUpperCase() → "İ"'], hl: [2, 3] } }, note: 'key.toLowerCase(Locale.ROOT)   ·   a.equalsIgnoreCase(b)', m: ['n', 'int', '1.0'] },
    { tag: 'VERSION', n: 'Java 11', h: 'Java 11: `strip`, `isBlank`, `lines`, `repeat`',
      p: ['`trim()` removes characters `<= \'\\u0020\'` from both ends: ASCII spaces and control characters, but not Unicode spaces such as the em space `\\u2003` or the ideographic space `\\u3000`. Java 11’s `strip()`, `stripLeading()` and `stripTrailing()` remove everything `Character.isWhitespace` accepts. Note that the no-break space `\\u00A0` is **not** whitespace by that definition, so neither method removes it.',
        '`isBlank()` is true for an empty or whitespace-only string (`isEmpty()` is true only for length 0). `lines()` returns a `Stream<String>` split on `\\n`, `\\r` or `\\r\\n`, without the terminators and without a final empty line. `repeat(n)` repeats the string `n` times (`"-".repeat(20)` for a separator line; `repeat(0)` is empty, a negative count throws).'],
      c: ['tip', 'Prefer `strip()` over `trim()` and `isBlank()` over `trim().isEmpty()` in Java 11+.'], v: 'Java 11', on: ['xform', 'out'], o: { mem: { c: ['"\\u2003hi\\u2003".trim() → unchanged', '.strip() → "hi"', '" \\t".isBlank() → true', '"a\\r\\nb\\nc".lines().count() → 3', '"ab".repeat(3) → "ababab"'], hl: [1, 2, 3] } }, note: 'text.lines().filter(l -> !l.isBlank()).map(String::strip).toList()', m: ['n', 'Stream', '11'] },
    { tag: 'VERSION', n: 'Java 12', h: 'Java 12: `indent` and `transform`',
      p: ['`indent(n)` adds `n` spaces to the start of every line (or removes up to `-n` leading whitespace characters when `n` is negative), normalises line terminators to `\\n` and ensures the result **ends with a newline**. It is handy for nesting generated output, such as indenting a block of YAML or code by two levels.',
        '`transform(f)` applies a function to the string and returns whatever it returns: `"42".transform(Integer::parseInt)` is the `int` 42 (boxed). It lets you keep a left-to-right chain instead of wrapping the call: `input.strip().transform(Parser::parse).validate()`. Java 12 also added `describeConstable()`, which belongs to the constant-description API used by bytecode libraries and rarely appears in application code.'],
      c: ['tip', '`indent` always ends with `\\n`; `transform(f)` is `f.apply(this)` in fluent form.'], v: 'Java 12', on: ['xform'], o: { mem: { c: ['"a\\nb".indent(2) → "  a\\n  b\\n"', '"   x".indent(-2) → " x\\n"', '"42".transform(Integer::parseInt) → 42'], hl: [0, 2] } }, note: 'String nested = block.indent(4);   int n = "42".transform(Integer::parseInt);', m: ['n', 'String/R', '12'] },
    { tag: 'VERSION', n: 'Text blocks', h: 'Java 15: text blocks with `"""`',
      p: ['A **text block** (preview in 13 and 14, final in Java 15, JEP 378) starts with `"""` followed by a line break and ends with `"""`. The content keeps its line breaks, and double quotes need no escaping, so JSON, SQL, HTML and expected test output become readable. The compiler removes **incidental indentation**: it finds the smallest indentation over the content lines and the closing delimiter’s line, and strips that much from every line.',
        'Where you put the closing `"""` matters: on its own line it adds a final `\\n` and its column counts toward the indentation; right after the last line (`…}"""`) there is no trailing newline. Trailing spaces on each line are stripped; keep one with the `\\s` escape. A `\\` at the end of a line joins it with the next (no newline), handy for long single-line strings. The result is an ordinary `String`, pooled like any literal.'],
      c: ['key', 'Text blocks strip common indentation and trailing spaces; the closing `"""` position controls the final newline and the indent.'], v: 'Java 15', on: ['src', 'out'], o: { mem: { c: ['"""', '    {', '      "name": "Ann"', '    }', '    """  → indent 4 removed', 'result: {\\n  "name": "Ann"\\n}\\n'], hl: [4, 5] } }, note: 'String sql = """\n    SELECT id FROM users\n    WHERE active\n    """;', m: ['3 lines', 'String', '15'] },
    { tag: 'VERSION', n: 'formatted & co', h: 'Java 15: `formatted`, `stripIndent`, `translateEscapes`',
      p: ['`"%s has %d items".formatted(name, n)` is `String.format` called on the string itself, which reads naturally after a text block: `"""\n    Dear %s,\n    """.formatted(name)`. It uses the default locale like `String.format`; for locale-sensitive numbers use `String.format(Locale.ROOT, …)` (formatting lesson).',
        '`stripIndent()` applies the text-block indentation algorithm to any string, for example one read from a file. `translateEscapes()` interprets escape sequences such as `\\n` and `\\t` written literally in the text, which is useful for configuration values. Java 21 added `splitWithDelimiters(regex, limit)`, which returns the pieces **and** the separators, and range forms of `indexOf`.'],
      c: ['tip', '`"…".formatted(args)` is the fluent `String.format`, ideal after a text block.'], v: 'Java 15', on: ['xform', 'out'], o: { mem: { c: ['"%s=%d".formatted("x", 5) → "x=5"', '"  a\\n    b".stripIndent() → "a\\n  b"', '"a\\\\tb".translateEscapes() → "a<TAB>b"', '21: splitWithDelimiters'], hl: [0] } }, note: 'String msg = "Hello, %s! You have %d new messages.".formatted(user, count);', m: ['n', 'String', '15'] },
    { tag: 'PROBLEM', n: 'Null & conversions', h: 'Conversions and the null traps',
      p: ['`String.valueOf(x)` converts primitives and objects; for objects it calls `toString()` and returns `"null"` for a null reference **typed as Object**. But the literal call `String.valueOf(null)` does not compile to that: overload resolution picks the most specific overload, `valueOf(char[])`, which throws `NullPointerException`. `Integer.parseInt(" 42")` throws `NumberFormatException` because of the space: strip first.',
        'Other conversions: `toCharArray()` returns a copy you may modify; `chars()` returns an `IntStream` of code units; `getBytes(StandardCharsets.UTF_8)` encodes (always pass a charset; the no-argument form uses the platform default, which is UTF-8 only since Java 18). `new String(bytes, StandardCharsets.UTF_8)` decodes. `Objects.toString(x, "")` gives a default instead of `"null"`.'],
      c: ['warn', 'Always pass a charset to `getBytes` and `new String(bytes, …)`. `String.valueOf(null)` throws; `Objects.toString(x, "")` is safe.'], bad: ['src'], on: ['out'], o: { mem: { c: ['String.valueOf((Object) null) → "null"', 'String.valueOf(null) → NPE (char[] overload)', 'Integer.parseInt(" 42") → NFE', 'getBytes(UTF_8) ✓'], hl: [1, 2] } }, note: 'byte[] b = s.getBytes(StandardCharsets.UTF_8);   String back = new String(b, StandardCharsets.UTF_8);', m: ['—', 'NPE', '1.0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “What is the difference between `trim()` and `strip()`?”',
      p: ['Answer with the definition of whitespace each uses. `trim()` (Java 1.0) removes leading and trailing characters whose code is `<= U+0020`, which covers ASCII space, tab, newline and other control characters, but no Unicode space separators. `strip()` (Java 11) removes characters for which `Character.isWhitespace` is true, which includes Unicode spaces like U+2003 and U+3000 but excludes the no-break space U+00A0.',
        'Then the related pair: `isEmpty()` versus `isBlank()` (length zero versus only whitespace) and `stripLeading`/`stripTrailing` for one side. A good closing line: “In Java 11+ code I use `strip` and `isBlank`, and for user input that may contain no-break spaces I replace `\\u00A0` explicitly or normalise with a regex such as `\\\\p{Z}`.”'],
      c: ['tip', 'trim: code ≤ U+0020. strip: Character.isWhitespace (Unicode aware, but not U+00A0).'], on: ['xform'], table: [['Method', 'Removes', 'Since'], ['trim()', 'chars ≤ U+0020', '1.0'], ['strip()', 'Character.isWhitespace', '11'], ['stripLeading/Trailing', 'one side, same rule', '11'], ['isEmpty()', 'length 0', '6'], ['isBlank()', 'empty or whitespace only', '11']], note: '"\\u2003x".trim().length() → 2   ·   "\\u2003x".strip().length() → 1', m: ['n', '—', '11'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the String API by group',
      p: ['Slicing is half-open (`substring(b, e)`), searching returns -1 when absent, and every transform returns a new string. `replace` is literal; `split`, `replaceAll`, `replaceFirst` and `matches` take regexes, and `split` drops trailing empty strings unless the limit is negative. Join with `String.join` or `Collectors.joining`.',
        'Use `Locale.ROOT` for machine-readable case changes, `equalsIgnoreCase` for case-insensitive equality, `compareTo` for code-unit order. Java 11 gave `strip`, `isBlank`, `lines`, `repeat`; Java 12 `indent` and `transform`; Java 15 text blocks, `formatted`, `stripIndent` and `translateEscapes`. Always pass a charset when converting to and from bytes.'],
      table: [['Group', 'Methods'], ['Slice', 'charAt · substring(b, e) · length'], ['Search', 'indexOf · lastIndexOf · contains · startsWith · endsWith'], ['Replace', 'replace (literal) · replaceAll / replaceFirst (regex)'], ['Split / join', 'split(regex, limit) · String.join · joining'], ['Case / compare', 'toLowerCase(Locale.ROOT) · equalsIgnoreCase · compareTo'], ['Java 11', 'strip · isBlank · lines · repeat'], ['Java 12 / 15', 'indent · transform · """ · formatted · stripIndent']],
      c: ['key', 'Half-open slices, -1 for not found, regex in split/replaceAll, Locale.ROOT for machine text, strip/isBlank in 11+.'], on: ['src', 'query', 'xform', 'out'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'substring · indexOf · replace · split(-1) · join · strip · lines · repeat · """', m: ['n', '—', '1.0–21'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Slicing, searching all occurrences, replace vs replaceAll, split traps and limits, join, compareTo and Locale, the Java 11/12/15 methods, and a text block with formatted.', src: `import java.util.Arrays;
import java.util.List;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String s = "banana";
        System.out.println(s.substring(1, 3) + " " + s.substring(6).isEmpty() + " " + s.indexOf("an") + " " + s.lastIndexOf("an") + " " + s.indexOf("x"));
        int count = 0;
        for (int i = s.indexOf("a"); i >= 0; i = s.indexOf("a", i + 1)) count++;
        System.out.println("a occurs " + count + " times");

        System.out.println("a.b.c".replace(".", "/") + " " + "a.b.c".replaceAll(".", "/") + " " + "a.b.c".replaceAll("\\\\.", "/"));

        System.out.println(Arrays.toString("a,b,,".split(",")) + " " + "a,b,,".split(",", -1).length + " "
                + "1.2.3".split(".").length + " " + Arrays.toString("1.2.3".split("\\\\.")) + " " + Arrays.toString("k=v=w".split("=", 2)));

        System.out.println(String.join("-", List.of("x", "y", "z")) + " " + ("a" + null));

        System.out.println("apple".compareTo("apricot") + " " + "ab".compareTo("abc") + " " + ("Zebra".compareTo("apple") < 0)
                + " " + "TITLE".equalsIgnoreCase("title") + " " + "title".toUpperCase(Locale.ROOT));

        String em = "\\u2003hi\\u2003";
        System.out.println(em.trim().length() + " " + em.strip().length() + " " + " \\t".isBlank() + " " + " ".isEmpty()
                + " " + "a\\r\\nb\\nc".lines().count() + " " + "ab".repeat(3));

        System.out.print("a\\nb".indent(2));
        int n = "41".transform(Integer::parseInt) + 1;
        System.out.println(n + " " + "%s=%d".formatted("x", 5));

        String json = """
            {
              "name": "%s"
            }
            """.formatted("Ann");
        System.out.print(json);
        System.out.println(json.lines().count() + " lines");
    }
}`, out: `an true 1 3 -1
a occurs 3 times
a/b/c ///// a/b/c
[a, b] 4 0 [1, 2, 3] [k, v=w]
x-y-z anull
-2 -1 true true TITLE
4 2 true false 3 ababab
  a
  b
42 x=5
{
  "name": "Ann"
}
3 lines` },
  quiz: [
    ['What is `"1.2.3".split(".").length`?', ['3', '0', '5'], 1, '"." is a regex matching every character; trailing empties are dropped.'],
    ['What does `"a.b".replace(".", "x")` return?', ['"axb"', '"xxx"', '"a.b"'], 0, 'replace is literal; replaceAll would use a regex.'],
    ['Which method removes Unicode spaces like U+2003?', ['trim()', 'strip()', 'Both'], 1, 'trim only removes characters ≤ U+0020.'],
  ],
  cheat: ['`substring(b, e)` excludes e; `indexOf` returns -1 if absent.', '`replace` literal; `replaceAll`, `replaceFirst`, `split`, `matches` use regex.', '`split(",")` drops trailing empties; `split(",", -1)` keeps them; escape `\\\\.` `\\\\|`.', '`String.join(sep, items)`; `Collectors.joining(sep, pre, suf)`.', 'Case for machines: `toLowerCase(Locale.ROOT)`; `equalsIgnoreCase`.', 'Java 11: `strip`, `isBlank`, `lines`, `repeat`. Java 12: `indent`, `transform`.', 'Java 15: text blocks `"""`, `formatted`, `stripIndent`, `translateEscapes`.', '`getBytes(UTF_8)` / `new String(b, UTF_8)`: always pass a charset.'],
}),
'stringbuilder-buffer': lesson({
  min: 22,
  learn: ['Explain why `s += x` in a loop is O(n²) and how a mutable buffer fixes it', 'Use the `StringBuilder` API: `append`, `insert`, `delete`, `replace`, `reverse`, `setLength`, chaining', 'Predict capacity growth (16, then `old * 2 + 2`) and when to pre-size', 'Compare `StringBuilder` and `StringBuffer`: synchronisation, history and when either is right', 'Describe how javac compiles `+`: StringBuilder chains up to Java 8, `invokedynamic` + `StringConcatFactory` since Java 9', 'Avoid the traps: `new StringBuilder(\'a\')`, identity `equals`, and builders as map keys'],
  met: ['Length', 'Capacity', 'Copies'],
  boxes: [['code', 'Your code', 'code', 'append(...)'], ['buf', 'Buffer', 'grid', 'byte[] value'], ['grow', 'Growth', 'chart', 'old*2 + 2'], ['str', 'String', 'check', 'toString()']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'StringBuilder sb = new StringBuilder()', c: ['value → byte[16]', 'count = 0', 'append("hello") → count 5', 'append 12 more → grow to 34', 'toString() → new String'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you build a string efficiently when strings are immutable?',
      p: ['Because `String` never changes, `s = s + x` creates a brand-new string and copies every character of `s` into it. Done once, that is fine. Done in a loop of `n` rounds, the copies add up to roughly `n²/2` characters: building a 10,000-line report this way copies about 50 million characters, and a 100,000-line one about 5 billion.',
        'The answer is a **mutable buffer**: `StringBuilder` keeps a growable array, appends in amortised O(1), and makes one `String` at the end with `toString()`. Its older sibling `StringBuffer` does the same with synchronised methods. This lesson covers the API, the growth policy, the two classes, how the compiler itself turns `+` into efficient code, and the classic traps.'],
      c: ['key', 'Concatenating in a loop copies everything every round. A builder appends in place and copies once at the end.'], on: ['code', 'buf', 'grow', 'str'], note: 'for (String line : lines) report += line + "\\n";   // O(n²) copying', m: ['n', '—', 'n²/2'] },
    { tag: 'THEORY', n: 'The cost', h: 'Theory: why `+=` in a loop is quadratic',
      p: ['Round 1 copies 1 unit of text, round 2 copies 2, round `k` copies `k`, so `n` rounds copy `1 + 2 + … + n = n(n+1)/2` units: O(n²) time and O(n²) total allocation, all of it garbage except the last string. The JIT cannot remove it, because each intermediate string is a real object the program could observe. The garbage also pressures the young generation and triggers extra GC cycles.',
        'A builder grows its array geometrically (roughly doubling), so the total copying across all growth steps is bounded by about `2n`, and each `append` is amortised O(1). The final `toString()` copies once more. Total: O(n). This is the same amortised-doubling argument as `ArrayList`, and it is why the rule “never concatenate in a loop” exists in every Java style guide.'],
      c: ['key', '`+=` in a loop: n(n+1)/2 characters copied. A builder: about 3n. Geometric growth makes append amortised O(1).'], bad: ['code'], on: ['grow'], table: [['Rounds', '+= copies (chars, 10 per line)', 'Builder copies'], ['100', '~50,500', '~3,000'], ['1,000', '~5 million', '~30,000'], ['10,000', '~500 million', '~300,000']], note: 'total copied by += = 1 + 2 + … + n = n(n + 1) / 2', m: ['n', '—', 'n²/2 vs 3n'] },
    { tag: 'CONCEPT', n: 'The API', h: 'The `StringBuilder` API: append, insert, delete, replace, reverse',
      p: ['`append(x)` has overloads for every primitive, `char[]`, `CharSequence` and `Object` (via `String.valueOf`), and returns **`this`**, so calls chain: `sb.append("id=").append(id).append(\';\')`. `insert(offset, x)` inserts at a position, `delete(start, end)` removes a half-open range, `deleteCharAt(i)` removes one char, `replace(start, end, str)` swaps a range for a string, and `setCharAt(i, c)` overwrites a char.',
        '`reverse()` reverses in place and keeps surrogate pairs (emoji) in the right order. `setLength(n)` truncates (or pads with `\\u0000`); `setLength(0)` clears the builder for reuse. `length()` is the number of chars used, `charAt`, `indexOf` and `substring` work as on `String`, and `toString()` returns a **new** `String` copy, so later changes to the builder do not affect it.'],
      c: ['tip', 'Every mutator returns `this`: chain calls. `setLength(0)` clears a builder for reuse.'], on: ['code', 'buf'], f: [['code', 'buf', 'good', 'mutate in place']], o: { mem: { c: ['append("hello") → hello', 'insert(0, ">") → >hello', 'replace(1, 3, "J") → >Jllo', 'deleteCharAt(0) → Jllo', 'reverse() → ollJ'], hl: [1, 2, 3, 4] } }, note: 'new StringBuilder("hello").insert(0, ">").replace(1, 3, "J").deleteCharAt(0).reverse()   // "ollJ"', m: ['5', '16+5', '0'] },
    { tag: 'THEORY', n: 'Capacity growth', h: 'Theory: capacity, growth and pre-sizing',
      p: ['A builder has a **length** (chars used) and a **capacity** (size of its array). `new StringBuilder()` starts at capacity 16; `new StringBuilder("abc")` at 3 + 16 = 19; `new StringBuilder(1000)` at 1,000. When an append needs more room, the new capacity is `old * 2 + 2`, or the needed size if that is larger: 16 → 34 → 70 → 142 → 286. The old array is copied and dropped.',
        'If you know roughly how big the result will be, pass it to the constructor (or call `ensureCapacity`) and the builder never regrows. `trimToSize()` shrinks the array to the length when a long-lived builder is much larger than its content. Since Java 9 the array is a `byte[]` with a coder like `String`: LATIN1 until you append a char above U+00FF, then it inflates to UTF16 once.'],
      c: ['tip', 'Pre-size with `new StringBuilder(expectedLength)` when you know the size. Growth is old × 2 + 2.'], on: ['grow', 'buf'], o: { mem: { c: ['new StringBuilder() → cap 16', 'append 17 chars → cap 34', 'append to 35 → cap 70', 'new StringBuilder(1000) → no regrowth'], hl: [1, 2] } }, f: [['buf', 'grow', 'good', 'copy to bigger array']], note: 'newCapacity = max(needed, old * 2 + 2)   // 16 → 34 → 70 → 142', m: ['17', '34', '1 copy'] },
    { tag: 'PROBLEM', n: 'char constructor', h: 'Trap: `new StringBuilder(\'a\')` is empty',
      p: ['`StringBuilder` has constructors for `int capacity`, `String` and `CharSequence`, but none for `char`. So `new StringBuilder(\'a\')` widens the char to the `int` 97 and creates an **empty** builder with capacity 97. `sb.append("bc")` then gives `"bc"`, not `"abc"`. The code compiles without a warning, which is why this bug survives code review.',
        'The same widening affects `sb.append(\'a\' + \'b\')`, which appends `195` (the int sum), and `sb.append((char) x)` versus `sb.append(x)` for an `int x`: the first appends a character, the second the decimal digits. When you mean a character, keep the expression typed as `char`, or start from a string: `new StringBuilder("a")` or `new StringBuilder().append(\'a\')`.'],
      c: ['warn', '`new StringBuilder(\'a\')` sets capacity 97 and holds nothing. Use `new StringBuilder("a")`.'], bad: ['code'], on: ['buf'], o: { mem: { c: ['new StringBuilder(\'a\') → capacity 97, ""', '.append("bc") → "bc"', 'append(\'a\' + \'b\') → "195"', 'append((char) 65) → "A"'], hl: [0, 2] } }, note: 'new StringBuilder(\'a\').append("bc").toString()   // "bc"', m: ['0', '97', '—'] },
    { tag: 'CONCEPT', n: 'StringBuffer', h: '`StringBuffer`: the synchronised original',
      p: ['`StringBuffer` (Java 1.0) has the same API, but every public method is `synchronized`. `StringBuilder` (Java 5) is the unsynchronised drop-in replacement: both extend the package-private `AbstractStringBuilder`, which holds the array and does the work. Uncontended locks are cheap on modern JVMs, but they still block some optimisations, and in single-threaded code they buy nothing.',
        'Worse, the synchronisation rarely gives the safety people assume. Each call is atomic, but a sequence is not: two threads doing `buf.append(name).append(": ").append(msg)` can interleave between calls and produce mixed lines. Real thread safety needs a lock around the whole sequence, or better, building a local `StringBuilder` per thread and publishing the finished `String`. So: **always use `StringBuilder`**, unless an old API demands a `StringBuffer`.'],
      c: ['key', 'StringBuilder for everything. StringBuffer’s per-method locks do not make multi-call sequences atomic.'], on: ['buf'], table: [['', 'StringBuilder', 'StringBuffer'], ['Since', 'Java 5', 'Java 1.0'], ['Synchronised', 'no', 'every method'], ['Speed (1 thread)', 'faster', 'slower (locks)'], ['Compound ops atomic', 'no', 'no'], ['Use', 'default', 'legacy APIs only']], note: 'class StringBuffer extends AbstractStringBuilder { public synchronized StringBuffer append(String s) … }', m: ['—', '—', 'locks'] },
    { tag: 'THEORY', n: 'Compiling +', h: 'Theory: how javac compiles `a + b + c`',
      p: ['Up to Java 8, javac compiled a concatenation expression into a builder chain: `a + ":" + n` became `new StringBuilder().append(a).append(":").append(n).toString()`. One expression made one builder, which is efficient. But in a loop each `s += x` made a **new** builder, copied `s` into it, appended, and converted back, which is exactly the quadratic pattern.',
        'Java 9 (JEP 280) changed the bytecode to a single `invokedynamic` call to `StringConcatFactory.makeConcatWithConstants`, with a recipe like `"\\u0001:\\u0001"` and the argument types. At first run the JVM links a strategy that computes the exact final length and fills one array, with no builder at all. Improvements now ship with the JDK instead of requiring recompilation. Still, the loop problem remains: every `+=` makes a new string.'],
      c: ['key', 'Since Java 9, `+` compiles to invokedynamic (StringConcatFactory), sizing the result exactly. A loop with `+=` is still O(n²).'], v: 'Java 9', on: ['code', 'str'], o: { mem: { c: ['≤ 8: new StringBuilder().append(a).append(":").append(n)', '9+: invokedynamic makeConcatWithConstants', 'recipe "\\u0001:\\u0001"', 'loop += still copies each round'], hl: [1, 3] } }, f: [['code', 'str', 'good', 'indy concat']], note: 'javap -c Main → invokedynamic #7, 0 // makeConcatWithConstants:(Ljava/lang/String;I)Ljava/lang/String;', m: ['1 expr', 'exact', '1 copy'] },
    { tag: 'TRADE-OFF', n: '+ or builder?', h: 'Trade-off: when `+` is fine and when you need a builder',
      p: ['Use `+` for a **single expression**, however many parts: `"User " + id + " logged in at " + time` is compiled optimally and reads best. Turning it into a manual builder chain is noise. `String.format` and `formatted` are clearer for aligned or numeric output but slower, since they parse the format string each time.',
        'Use a `StringBuilder` when the string is built **across statements**: in a loop, across `if` branches, or in a recursive method that passes the builder down. For joining a collection, `String.join` or `Collectors.joining` are clearer than a manual loop and handle separators. For very large output, write to a `Writer` instead of building a giant string in memory.'],
      c: ['tip', 'One expression: `+`. A loop or several statements: StringBuilder. A collection with separators: join.'], on: ['code', 'str'], table: [['Situation', 'Best tool'], ['One expression', 'a + b + c'], ['Loop / branches', 'StringBuilder'], ['Collection + separator', 'String.join / Collectors.joining'], ['Formatted numbers', 'formatted / String.format'], ['Huge output', 'Writer / PrintWriter']], note: 'String msg = "User " + id + " has " + n + " items";   // fine: one expression', m: ['1 expr', '—', '1'] },
    { tag: 'PROBLEM', n: 'equals', h: 'Trap: `StringBuilder` does not override `equals`',
      p: ['`StringBuilder` inherits `Object.equals` and `Object.hashCode`, so two builders with the same text are not `equal`, and `sb.equals("abc")` is always `false`. Comparing contents needs `sb.toString().equals(other)`, `"abc".contentEquals(sb)` (no copy), `sb.compareTo(other) == 0` (Java 11: builders became `Comparable`), or `CharSequence.compare(a, b) == 0` (Java 11).',
        'For the same reason, never use a builder as a `HashMap` key or `Set` element: it is mutable and compares by identity, so lookups by content always fail, and mutating it would break hashing anyway. Convert to a `String` before storing. And a builder kept in a field and returned from a getter exposes your internal state: return `sb.toString()` instead.'],
      c: ['warn', 'Builders compare by identity. Use `contentEquals`, `compareTo` (11) or `toString().equals`.'], bad: ['buf'], on: ['str'], o: { mem: { c: ['sb1.equals(sb2) → false', 'sb.equals("abc") → false', '"abc".contentEquals(sb) → true', 'sb1.compareTo(sb2) == 0 → true (11)'], hl: [0, 1] } }, note: 'if ("abc".contentEquals(sb)) …   // compares chars without copying', m: ['3', '—', '0'] },
    { tag: 'CASE', n: 'Reverse & palindrome', h: 'Case: reversing and palindromes with a builder',
      p: ['The idiomatic reverse is `new StringBuilder(s).reverse().toString()`. Unlike a naive char-by-char swap, `reverse()` treats surrogate pairs as units, so an emoji stays an emoji instead of turning into two broken halves. A palindrome check can then be `s.equals(new StringBuilder(s).reverse().toString())`, which is clear but allocates two copies.',
        'In an interview, also give the two-pointer version: walk `i` from the start and `j` from the end, compare `s.charAt(i)` and `s.charAt(j)`, and stop at the first difference. It runs in O(n) time with O(1) extra memory and can skip non-letters (`Character.isLetterOrDigit`) and ignore case (`Character.toLowerCase`) for “A man, a plan, a canal: Panama”. Mention both and their trade-off.'],
      c: ['tip', '`new StringBuilder(s).reverse()` is surrogate-safe; two pointers are allocation-free.'], on: ['buf', 'str'], o: { mem: { c: ['"stressed" → reverse() → "desserts"', 'i → … ← j', 'compare charAt(i), charAt(j)', 'O(n) time, O(1) space'], hl: [0, 3] } }, note: 'boolean pal = s.contentEquals(new StringBuilder(s).reverse());', m: ['8', '—', '1'] },
    { tag: 'VERSION', n: 'Java 21', h: 'Java 21: `StringBuilder.repeat` and friends',
      p: ['Java 21 added `repeat(CharSequence cs, int count)` and `repeat(int codePoint, int count)` to `StringBuilder` and `StringBuffer`: `sb.repeat("-", 20)` appends a separator line without building a temporary string, and `sb.repeat(\'*\', 5)` appends five stars. Since Java 11 builders implement `Comparable`, and since Java 8 they offer `chars()` and `codePoints()` streams through `CharSequence`.',
        'Other useful methods that people forget: `appendCodePoint(int)` for characters outside the BMP, `indexOf` and `lastIndexOf` for searching the buffer, `getChars` to copy a range into a `char[]`, and `subSequence`, which makes a builder usable anywhere a `CharSequence` is accepted, such as `Pattern.matcher(sb)` and `String.join`.'],
      c: ['tip', 'Java 21: `sb.repeat(cs, n)` appends repeats directly. Builders are CharSequences, so regex and join accept them.'], v: 'Java 21', on: ['code', 'buf'], o: { mem: { c: ['sb.repeat("ab", 3) → ababab', 'sb.repeat(\'*\', 2) → **', 'appendCodePoint(0x1F600)', 'Pattern.compile(…).matcher(sb)'], hl: [0, 1] } }, note: 'sb.repeat("=", 40).append(\'\\n\');   // Java 21', m: ['n', '—', '0'] },
    { tag: 'CONCEPT', n: 'Reuse & scope', h: 'Reuse, scope and returning builders',
      p: ['Builders are cheap to create; the JIT can often eliminate a short-lived local builder entirely. So prefer a fresh local builder per task over a shared field. When you do reuse one in a tight loop (to keep a large buffer), clear it with `setLength(0)`, which keeps the capacity. Do not reuse a builder across threads, and do not cache one in a `static` field.',
        'Pass a builder **down** into helper methods (`void render(Node n, StringBuilder out)`) so recursive or multi-step formatting appends to one buffer instead of returning and concatenating strings at every level. Return a `String` **up** to callers, never the builder, so the caller gets an immutable value and your buffer stays private. `Appendable` is the interface to accept if the output could also go to a `Writer`.'],
      c: ['tip', 'Pass builders down, return Strings up. Clear with `setLength(0)` if you reuse one.'], on: ['code', 'buf', 'str'], o: { mem: { c: ['render(node, sb) → appends', 'children → render(child, sb)', 'caller: sb.toString()', 'reuse: sb.setLength(0)'], hl: [0, 1, 2] } }, note: 'static void render(Node n, StringBuilder out) { out.append(n.name); for (Node c : n.kids) render(c, out); }', m: ['1', '—', '1'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “String vs StringBuilder vs StringBuffer”',
      p: ['A complete answer in three lines. **String** is immutable, thread-safe by nature, pooled for literals, and every change makes a new object. **StringBuilder** (Java 5) is a mutable, unsynchronised buffer for building text; append is amortised O(1). **StringBuffer** (Java 1.0) is the same buffer with synchronised methods, slower and rarely needed today.',
        'Then add depth: `+` in one expression is compiled efficiently (`invokedynamic` since Java 9) while `+=` in a loop is O(n²); builders start at capacity 16 and grow to `old * 2 + 2`; `StringBuffer`’s locks do not make multi-call sequences atomic; builders do not override `equals`. Close with the rule: String for values, StringBuilder for building, StringBuffer only for legacy APIs.'],
      c: ['tip', 'Immutable value vs fast mutable buffer vs synchronised legacy buffer, plus the += loop and indy facts.'], on: ['buf', 'str'], table: [['', 'String', 'StringBuilder', 'StringBuffer'], ['Mutable', 'no', 'yes', 'yes'], ['Thread-safe', 'yes (immutable)', 'no', 'per method'], ['equals by content', 'yes', 'no', 'no'], ['Use for', 'values, keys', 'building text', 'legacy APIs']], note: 'String = value   ·   StringBuilder = builder   ·   StringBuffer = synchronised builder', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: building strings',
      p: ['`+=` in a loop copies everything every round (O(n²)); a `StringBuilder` appends in place with geometric growth (16, then `old * 2 + 2`) and copies once in `toString()`. Its mutators return `this` for chaining; `setLength(0)` clears it; pre-size it when you know the length.',
        '`StringBuffer` is the synchronised legacy version; prefer `StringBuilder`. javac compiles `+` to `invokedynamic` since Java 9, so single expressions need no manual builder. Watch `new StringBuilder(\'a\')` (a capacity, not a char), identity `equals`, and never store builders as keys or return them from getters.'],
      table: [['Rule', 'Detail'], ['Loop concatenation', 'StringBuilder, not +='], ['Single expression', '+ (indy since Java 9)'], ['Capacity', '16 → old*2 + 2; pre-size if known'], ['Clear', 'setLength(0)'], ['Compare', 'contentEquals / compareTo (11)'], ['StringBuffer', 'synchronised, legacy'], ['char ctor trap', 'new StringBuilder(\'a\') = capacity 97']],
      c: ['key', 'Build with StringBuilder, express with +, store and return Strings.'], on: ['code', 'buf', 'grow', 'str'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'StringBuilder sb = new StringBuilder(n * 8);   …   return sb.toString();', m: ['n', 'cap', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Chained mutators, capacity growth, the char-constructor trap, identity equals vs contentEquals and compareTo, surrogate-safe reverse, and Java 21 repeat.', src: `public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("hello");
        sb.insert(0, ">").replace(1, 3, "J").deleteCharAt(0);
        System.out.println(sb + " " + sb.length());
        sb.reverse();
        System.out.println(sb);

        StringBuilder g = new StringBuilder();
        System.out.print(g.capacity());
        g.append("abcdefghijklmnopq");
        System.out.print(" " + g.capacity());
        g.append("abcdefghijklmnopqr");
        System.out.println(" " + g.capacity() + " length " + g.length());
        g.setLength(0);
        System.out.println("cleared " + g.length() + " capacity kept " + g.capacity());

        StringBuilder trap = new StringBuilder('a');
        trap.append("bc");
        System.out.println(trap + " capacity " + trap.capacity());
        System.out.println(new StringBuilder().append('a' + 'b') + " " + new StringBuilder().append((char) 65));

        StringBuilder x = new StringBuilder("abc"), y = new StringBuilder("abc");
        System.out.println(x.equals(y) + " " + x.equals("abc") + " " + "abc".contentEquals(x) + " " + (x.compareTo(y) == 0));

        String s = "stressed";
        System.out.println(new StringBuilder(s).reverse() + " " + "level".contentEquals(new StringBuilder("level").reverse()));
        String smile = "a\\uD83D\\uDE00b";
        String r = new StringBuilder(smile).reverse().toString();
        System.out.println(r.length() + " " + r.codePointAt(1) + " " + (r.codePointAt(1) == smile.codePointAt(1)));

        StringBuilder line = new StringBuilder();
        line.repeat("=-", 3).repeat('*', 2);
        System.out.println(line);
    }
}`, out: `Jllo 4
ollJ
16 34 70 length 35
cleared 0 capacity kept 70
bc capacity 97
195 A
false false true true
desserts true
4 128512 true
=-=-=-**` },
  quiz: [
    ['What does `new StringBuilder(\'a\').append("b")` contain?', ['"ab"', '"b"', '"97b"'], 1, 'The char widens to an int capacity; the builder starts empty.'],
    ['Which is synchronised?', ['StringBuilder', 'StringBuffer', 'Both'], 1, 'StringBuffer synchronises every public method.'],
    ['What does javac 9+ emit for `a + b`?', ['A StringBuilder chain', 'invokedynamic to StringConcatFactory', 'String.concat calls'], 1, 'JEP 280 (Java 9).'],
  ],
  cheat: ['`+=` in a loop is O(n²); use `StringBuilder` and one `toString()`.', 'Mutators return `this`: chain `append`, `insert`, `delete`, `replace`, `reverse`.', 'Capacity 16 (or len + 16), grows to `old * 2 + 2`; pre-size when known.', '`setLength(0)` clears and keeps capacity.', 'StringBuffer = synchronised legacy; compound ops still not atomic.', 'Java 9+: `+` → invokedynamic `StringConcatFactory`.', '`new StringBuilder(\'a\')` = capacity 97, empty.', 'No content `equals`: use `contentEquals`, `compareTo` (11).'],
}),
'chars-codepoints': lesson({
  min: 24,
  learn: ['Distinguish a `char` (a UTF-16 code unit) from a Unicode code point and from a user-visible character (grapheme)', 'Explain surrogate pairs and why `length()` counts an emoji as 2', 'Iterate by code point with `codePoints()`, `codePointAt` and `Character.charCount`', 'Use the `Character` API (`isLetter`, `isDigit`, `digit`, `toChars`, `getName`) with code points, not chars', 'Recognise Unicode traps: case mapping that changes length, combining marks, normalisation, non-ASCII digits', 'Describe compact strings (Java 9) and how LATIN1 and UTF16 storage is chosen'],
  met: ['chars', 'Code points', 'Graphemes'],
  boxes: [['unit', 'char', 'chip', '16-bit code unit'], ['cp', 'Code point', 'key', 'U+0000..U+10FFFF'], ['pair', 'Surrogate pair', 'layers', 'D800–DBFF + DC00–DFFF'], ['glyph', 'Grapheme', 'eye', 'what users see']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: '"a😀b"', c: ['[0] a  U+0061', '[1] \\uD83D high', '[2] \\uDE00 low', '[3] b  U+0062', 'length() 4', 'code points 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How long is a string that contains an emoji?',
      p: ['`"a😀b".length()` is **4**, not 3. Java’s `char` is a 16-bit **UTF-16 code unit**, a design from 1995 when Unicode fit in 16 bits. Unicode now has over 150,000 characters, with code points up to U+10FFFF, so anything above U+FFFF (most emoji, many CJK ideographs, historic scripts, maths symbols) takes **two** `char`s, called a surrogate pair.',
        'That one fact causes real bugs: truncating a username with `substring(0, 20)` can cut an emoji in half, reversing a string char by char scrambles it, and a “max 280 characters” check counts differently from what users see. This lesson separates the three levels, **code unit**, **code point** and **grapheme**, and shows the APIs for each.'],
      c: ['key', '`length()` counts UTF-16 code units. One user-visible character can be 1, 2 or many chars.'], on: ['unit', 'cp', 'pair', 'glyph'], o: { mem: { hl: [1, 2, 4, 5] } }, note: '"a😀b".length() == 4   ·   "a😀b".codePointCount(0, 4) == 3', m: ['4', '3', '3'] },
    { tag: 'THEORY', n: 'Three levels', h: 'Theory: code units, code points, graphemes',
      p: ['A **code point** is a number Unicode assigns to a character: `U+0041` is A, `U+00E9` is é, `U+1F600` is 😀. Code points range from 0 to 0x10FFFF, split into 17 planes of 65,536; plane 0 is the **Basic Multilingual Plane** (BMP, U+0000–U+FFFF). An encoding turns code points into code units: UTF-8 uses 1–4 bytes, UTF-16 uses one or two 16-bit units, UTF-32 one 32-bit unit.',
        'A **grapheme cluster** is what a reader perceives as one character, and it can be several code points: `e` plus the combining acute accent U+0301 renders as é; 👍🏽 is a thumbs-up plus a skin-tone modifier; a family emoji joins several people with zero-width joiners (U+200D). Java `char` = code unit, `int` code point APIs = code points, and graphemes need `BreakIterator` or the regex `\\\\X`.'],
      c: ['key', 'char = UTF-16 unit; code point = Unicode number (int); grapheme = what the user sees.'], on: ['unit', 'cp', 'glyph'], table: [['Text', 'chars (length)', 'Code points', 'Graphemes'], ['"A"', '1', '1', '1'], ['"é" (U+00E9)', '1', '1', '1'], ['"e\\u0301"', '2', '2', '1'], ['"😀"', '2', '1', '1'], ['"👍🏽"', '4', '2', '1']], note: 'U+1F600 → UTF-8 F0 9F 98 80 (4 bytes) · UTF-16 D83D DE00 (2 chars)', m: ['1–2', '1', '1+'] },
    { tag: 'CONCEPT', n: 'char', h: '`char` is an unsigned 16-bit number',
      p: ['`char` holds 0 to 65,535 and is Java’s only unsigned integral type. It is numeric: `\'a\' + 1` is the `int` 98, `(char) (\'a\' + 1)` is `\'b\'`, and `c - \'0\'` turns a digit character into its value. Literals can be written as `\'A\'`, `\'\\u0041\'` or `65` (with a cast where needed). Characters outside the BMP have **no** `char` literal: `\'😀\'` does not compile.',
        'Unicode escapes `\\uXXXX` are translated **before** the compiler parses the source, anywhere in the file, even in comments. A comment containing `\\u000a` (a newline) ends the comment and can break compilation, a famous Java puzzler. Inside string literals use `\\n` and friends for control characters, and remember that a non-BMP character in source code needs either the literal emoji (with UTF-8 source, the default since Java 18) or two escapes.'],
      c: ['warn', '`char` arithmetic yields `int`. Characters above U+FFFF do not fit in one `char`.'], on: ['unit'], o: { mem: { c: ['\'a\' + 1 → 98 (int)', '(char) (\'a\' + 1) → \'b\'', '\'7\' - \'0\' → 7', '\'😀\' → compile error'], hl: [0, 3] } }, note: 'int value = c - \'0\';   char next = (char) (c + 1);', m: ['1', '1', '1'] },
    { tag: 'THEORY', n: 'Surrogates', h: 'Theory: surrogate pairs encode code points above U+FFFF',
      p: ['UTF-16 reserves 2,048 code units that are never characters by themselves: **high surrogates** D800–DBFF and **low surrogates** DC00–DFFF. A code point `cp` above U+FFFF is encoded as `cp - 0x10000` (a 20-bit number) split into its top 10 bits, added to 0xD800, and its bottom 10 bits, added to 0xDC00. U+1F600 becomes `\\uD83D\\uDE00`.',
        '`Character.isHighSurrogate(c)`, `isLowSurrogate`, `isSurrogate`, `Character.toCodePoint(high, low)` and `Character.toChars(cp)` (which returns a `char[]` of length 1 or 2) do the arithmetic for you. `Character.charCount(cp)` is 2 for supplementary code points and 1 otherwise. A **lone** surrogate (half a pair) is malformed text; `String` allows it, but encoding it to UTF-8 produces a `?` replacement.'],
      c: ['key', 'High (D800–DBFF) + low (DC00–DFFF) = one supplementary code point. Never split a pair.'], on: ['pair', 'cp'], f: [['pair', 'cp', 'good', 'toCodePoint']], o: { mem: { c: ['0x1F600 - 0x10000 = 0xF600', 'high = 0xD800 + (0xF600 >> 10) = 0xD83D', 'low = 0xDC00 + (0xF600 & 0x3FF) = 0xDE00', 'charCount(0x1F600) = 2'], hl: [1, 2] } }, note: 'Character.toCodePoint(\'\\uD83D\', \'\\uDE00\') == 0x1F600', m: ['2', '1', '1'] },
    { tag: 'CONCEPT', n: 'Code point APIs', h: 'Iterating by code point',
      p: ['`s.codePoints()` (Java 8) returns an `IntStream` of code points, pairing surrogates for you: `s.codePoints().count()` counts characters correctly at the code-point level, and `s.codePoints().filter(Character::isLetter)` tests real characters. `s.codePointCount(0, s.length())` counts without a stream. `s.codePointAt(i)` returns the full code point starting at char index `i`.',
        'For an index loop, advance by `Character.charCount(cp)`: `for (int i = 0; i < s.length(); ) { int cp = s.codePointAt(i); …; i += Character.charCount(cp); }`. Build strings from code points with `StringBuilder.appendCodePoint(cp)`, `Character.toString(cp)` (Java 11) or `new String(int[] codePoints, 0, n)`. `offsetByCodePoints(i, k)` converts “k characters further” into a char index, which is how you truncate safely.'],
      c: ['tip', 'Loop with `codePointAt(i)` and `i += Character.charCount(cp)`, or use `codePoints()`.'], on: ['cp', 'unit'], o: { mem: { c: ['i=0 cp=0x61 +1', 'i=1 cp=0x1F600 +2', 'i=3 cp=0x62 +1', 'codePoints() → 97, 128512, 98'], hl: [1, 3] } }, note: 'for (int i = 0; i < s.length(); i += Character.charCount(s.codePointAt(i))) …', m: ['4', '3', '—'] },
    { tag: 'PROBLEM', n: 'Broken text', h: 'Problem: char-based code breaks supplementary characters',
      p: ['`s.substring(0, n)` cuts at a char index, which can land between a high and a low surrogate, leaving a lone surrogate that displays as `?` or a box. `s.charAt(i)` on an emoji returns half of it, and `Character.isLetter(s.charAt(i))` is `false` for both halves of a letter outside the BMP (for example 𝐀, U+1D400). Reversing with a char loop swaps the halves into an invalid order.',
        'The fixes use code-point indexes: truncate at `s.offsetByCodePoints(0, n)` (and check it is in range), test with the `int` overloads (`Character.isLetter(s.codePointAt(i))`), and reverse with `StringBuilder.reverse()`, which keeps pairs together. Validation rules like “at most 20 characters” should state which level they mean, and databases count differently again (MySQL’s old `utf8` type could not store 4-byte characters at all).'],
      c: ['warn', 'substring, charAt and char loops can split surrogate pairs. Use code-point offsets and int overloads.'], bad: ['unit', 'pair'], on: ['cp'], o: { mem: { c: ['"😀x".substring(0, 1) → lone \\uD83D', 'isLetter(\'\\uD835\') → false', 'isLetter(0x1D400) → true', 'offsetByCodePoints(0, n) → safe cut'], hl: [0, 1] } }, note: 'String cut = s.substring(0, s.offsetByCodePoints(0, Math.min(n, s.codePointCount(0, s.length()))));', m: ['2', '1', 'broken'] },
    { tag: 'CONCEPT', n: 'Character API', h: 'The `Character` class: classify, convert, name',
      p: ['`Character` has static methods in two overloads, `char` and `int` code point: `isLetter`, `isDigit`, `isLetterOrDigit`, `isWhitespace`, `isUpperCase`, `isAlphabetic`, `isIdeographic`, `toUpperCase`, `toLowerCase`. They follow the Unicode database (Unicode 16 in Java 24+), so `isLetter(\'é\')` and `isLetter(\'ж\')` are true and `isDigit` accepts digits from every script. Prefer the `int` overloads in new code.',
        '`Character.digit(c, radix)` returns a digit’s value or -1 (`digit(\'f\', 16)` is 15); `getNumericValue` also handles Roman numerals and fractions. `Character.getName(cp)` (Java 7) returns the official name, such as `"GRINNING FACE"`, and `Character.UnicodeBlock.of(cp)` / `Character.UnicodeScript.of(cp)` tell you the block and script. Java 21 added `isEmoji`, `isEmojiPresentation` and related emoji properties.'],
      c: ['tip', 'Use the int code-point overloads: they work for every character, not just the BMP.'], on: ['cp'], o: { mem: { c: ['isLetter(0xE9) → true', 'digit(\'f\', 16) → 15', 'getName(0x1F600) → GRINNING FACE', 'isEmoji(0x1F600) → true (21)'], hl: [2, 3] } }, note: 'Character.UnicodeScript.of(\'ж\') → CYRILLIC   ·   Character.getName(0x1F600) → "GRINNING FACE"', m: ['—', '1', '—'] },
    { tag: 'PROBLEM', n: 'Unicode traps', h: 'Traps: case mapping, digits and combining marks',
      p: ['**Case mapping can change length**: `"ß".toUpperCase(Locale.ROOT)` is `"SS"` and `"ﬁ".toUpperCase()` is `"FI"`, while `Character.toUpperCase(\'ß\')` returns `\'ß\'` unchanged because one char cannot become two. So `toUpperCase` on a string is not the same as upper-casing each char, and lengths and indexes computed before the change are wrong after it.',
        '**Digits from other scripts**: `Character.isDigit(\'٣\')` (Arabic-Indic three, U+0663) is true, and `Integer.parseInt("٣")` returns 3, so a `\\\\d` regex or `isDigit` check does not guarantee ASCII. Use `c >= \'0\' && c <= \'9\'` when you mean ASCII digits. **Combining marks**: `"é"` (U+00E9) and `"e\\u0301"` look identical but are not `equals`; normalise with `java.text.Normalizer.normalize(s, Normalizer.Form.NFC)` before comparing user input.'],
      c: ['warn', 'Upper-casing can change length; isDigit accepts non-ASCII digits; normalise to NFC before comparing user text.'], bad: ['glyph'], on: ['cp'], o: { mem: { c: ['"ß".toUpperCase() → "SS"', 'Character.toUpperCase(\'ß\') → \'ß\'', 'parseInt("٣") → 3', '"é".equals("e\\u0301") → false', 'NFC → equal'], hl: [0, 2, 3] } }, note: 'Normalizer.normalize(input, Normalizer.Form.NFC).equals(Normalizer.normalize(stored, Normalizer.Form.NFC))', m: ['1→2', '—', '—'] },
    { tag: 'CONCEPT', n: 'Graphemes', h: 'Counting what users see: grapheme clusters',
      p: ['Code points are still not characters as users see them. 👍🏽 is two code points, 🇮🇳 (a flag) is two regional-indicator code points, and a family emoji can be seven code points joined by ZWJ. To count or cut user-perceived characters, use grapheme clusters: the regex `\\\\X` (Java 9) matches one extended grapheme cluster, so `Pattern.compile("\\\\X").matcher(s).results().count()` counts them.',
        '`java.text.BreakIterator.getCharacterInstance()` iterates grapheme boundaries and, since Java 20, follows the Unicode extended grapheme cluster rules for emoji sequences too. Use graphemes for UI limits (“max 30 characters”), cursor movement and truncation with an ellipsis; use code points for storage and validation; use chars only for low-level parsing of ASCII-structured text.'],
      c: ['tip', 'User-visible length: count `\\\\X` matches or use BreakIterator. Not `length()`, not even code points.'], v: 'Java 9: \\X', on: ['glyph', 'cp'], o: { mem: { c: ['"👍🏽" length 4', 'code points 2', '\\X matches 1', '"e\\u0301" \\X → 1'], hl: [2, 3] } }, note: 'long graphemes = Pattern.compile("\\\\X").matcher(s).results().count();', m: ['4', '2', '1'] },
    { tag: 'VERSION', n: 'Compact strings', h: 'Java 9: compact strings store LATIN1 text in one byte per char',
      p: ['Since Java 9 (JEP 254) a `String` stores a `byte[]` plus a `coder`. If every char is ≤ U+00FF (ASCII and Western European Latin-1), the string uses **LATIN1**, one byte per char. If any char is higher, the whole string uses **UTF16**, two bytes per char. The choice is made when the string is created, and `char`-based APIs behave exactly as before; only memory changes.',
        'Consequences: an English log line costs half the memory it did in Java 8, but appending one emoji or one Cyrillic letter to a long string doubles its storage. `StringBuilder` starts LATIN1 and inflates once to UTF16 when needed. The flag `-XX:-CompactStrings` turns the feature off, which is almost never worth it. None of this changes `length()`, which still counts UTF-16 code units.'],
      c: ['key', 'LATIN1 (1 byte/char) when all chars ≤ U+00FF, otherwise UTF16 (2 bytes/char). APIs unchanged.'], v: 'Java 9', on: ['unit'], o: { mem: { c: ['"hello" → LATIN1, 5 bytes', '"héllo" → LATIN1, 5 bytes', '"привет" → UTF16, 12 bytes', '"hi😀" → UTF16, 8 bytes'], hl: [0, 2] } }, note: 'coder = LATIN1 (0) if all chars <= 0xFF, else UTF16 (1)', m: ['n', 'n or 2n', 'bytes'] },
    { tag: 'CONCEPT', n: 'Encodings', h: 'Bytes on the wire: UTF-8 versus the in-memory format',
      p: ['How a string is stored in memory (LATIN1/UTF16) is separate from how it is **encoded** to bytes for files and networks. `s.getBytes(StandardCharsets.UTF_8)` produces 1 byte for ASCII, 2 for most European and Cyrillic letters, 3 for most CJK, and 4 for supplementary characters such as emoji. So `"😀".getBytes(UTF_8).length` is 4 while its `length()` is 2.',
        'Since Java 18 (JEP 400) UTF-8 is the default charset for file APIs, so `Files.readString` and `new FileReader` without a charset are consistent across platforms. Byte limits (a 255-byte database column, an HTTP header) must be checked on the **encoded** length, never on `length()`. Decoding invalid bytes replaces them with U+FFFD; use a `CharsetDecoder` with `CodingErrorAction.REPORT` when you must reject them.'],
      c: ['tip', 'Byte limits apply to the encoded form: check `getBytes(UTF_8).length`, not `length()`.'], on: ['cp', 'unit'], table: [['Character', 'chars', 'UTF-8 bytes', 'UTF-16 bytes'], ['A (U+0041)', '1', '1', '2'], ['é (U+00E9)', '1', '2', '2'], ['中 (U+4E2D)', '1', '3', '2'], ['😀 (U+1F600)', '2', '4', '4']], note: '"😀".length() == 2   ·   "😀".getBytes(UTF_8).length == 4', m: ['2', '1', '4 B'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “What is the size of a `char`, and can it hold every character?”',
      p: ['A `char` is 16 bits, unsigned, holding one UTF-16 code unit from U+0000 to U+FFFF. It cannot hold every Unicode character: code points above U+FFFF (emoji, many CJK ideographs, maths alphanumerics) need two chars, a high and a low surrogate. That is why Java added `int`-based code-point APIs in Java 5 (`codePointAt`, `Character.isLetter(int)`) and `codePoints()` in Java 8.',
        'Then show you know the practical consequences: `length()` counts code units, so emoji count as 2; `substring` and char loops can split a pair; the right iteration advances by `Character.charCount(cp)`; and what users perceive as one character may be several code points (grapheme clusters, `\\\\X`). Mention compact strings to show you know the memory side: storage is one byte per char for Latin-1 text since Java 9.'],
      c: ['tip', '16-bit unsigned UTF-16 unit; supplementary characters need a surrogate pair; use code-point APIs.'], on: ['unit', 'pair', 'cp'], o: { mem: { hl: [1, 2, 4, 5] } }, note: 'char: 0..65535   ·   code point: 0..0x10FFFF   ·   pair: D800–DBFF + DC00–DFFF', m: ['16 bit', 'int', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: chars, code points and graphemes',
      p: ['`char` is a 16-bit UTF-16 code unit; code points run to U+10FFFF and those above U+FFFF use a surrogate pair, so `length()` overcounts. Iterate with `codePoints()` or `codePointAt` plus `Character.charCount`, test with the `int` overloads of `Character`, and cut with `offsetByCodePoints`.',
        'User-visible characters are grapheme clusters (`\\\\X`, `BreakIterator`). Upper-casing can change length, `isDigit` accepts every script’s digits, and equal-looking text needs NFC normalisation. Compact strings (Java 9) store Latin-1 text in one byte per char; byte limits must be checked on the UTF-8 encoding.'],
      table: [['Need', 'API'], ['Count chars (UTF-16)', 's.length()'], ['Count code points', 's.codePointCount(0, s.length()) / codePoints().count()'], ['Count graphemes', 'Pattern "\\\\X" / BreakIterator'], ['Iterate', 'codePointAt(i); i += Character.charCount(cp)'], ['Classify', 'Character.isLetter(int cp) …'], ['Safe cut', 'substring(0, offsetByCodePoints(0, n))'], ['Compare user text', 'Normalizer NFC + equals']],
      c: ['key', 'Know which of the three levels your rule needs, and use the API for that level.'], on: ['unit', 'cp', 'pair', 'glyph'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'length() → units   ·   codePoints() → code points   ·   \\X → graphemes', m: ['4', '3', '3'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, note: 'Lengths at three levels, surrogate arithmetic, code-point iteration, a broken substring vs a safe cut, Character lookups, Unicode traps (ß, Arabic digits, NFC) and UTF-8 byte counts. Non-ASCII output is printed as numbers so every console shows it the same way.', src: `import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public class Main {
    static long graphemes(String s) { return Pattern.compile("\\\\X").matcher(s).results().count(); }

    public static void main(String[] args) {
        String s = "a\\uD83D\\uDE00b";
        System.out.println(s.length() + " " + s.codePointCount(0, s.length()) + " " + s.codePoints().count() + " " + graphemes(s));

        char hi = s.charAt(1), lo = s.charAt(2);
        int cp = s.codePointAt(1);
        System.out.println(Character.isHighSurrogate(hi) + " " + Character.isLowSurrogate(lo) + " " + (int) hi
                + " " + Integer.toHexString(cp) + " " + (Character.toCodePoint(hi, lo) == cp) + " " + Character.charCount(cp));

        StringBuilder walk = new StringBuilder();
        for (int i = 0; i < s.length(); i += Character.charCount(s.codePointAt(i))) walk.append(Integer.toHexString(s.codePointAt(i))).append(' ');
        System.out.println(walk.toString().trim());

        String broken = s.substring(0, 2);
        String safe = s.substring(0, s.offsetByCodePoints(0, 2));
        System.out.println(Character.isSurrogate(broken.charAt(1)) + " " + safe.codePointCount(0, safe.length()) + " " + safe.length());

        System.out.println((char) ('a' + 1) + " " + ('a' + 1) + " " + ('7' - '0') + " " + Character.digit('f', 16) + " " + Character.getName(cp));

        String thumb = "\\uD83D\\uDC4D\\uD83C\\uDFFD";
        System.out.println(thumb.length() + " " + thumb.codePointCount(0, thumb.length()) + " " + graphemes(thumb));

        System.out.println("\\u00DF".toUpperCase(Locale.ROOT) + " " + (Character.toUpperCase('\\u00DF') == '\\u00DF')
                + " " + Character.isDigit('\\u0663') + " " + Integer.parseInt("\\u0663\\u0662"));

        String composed = "\\u00E9", decomposed = "e\\u0301";
        System.out.println(composed.equals(decomposed) + " " + decomposed.length() + " " + graphemes(decomposed) + " "
                + Normalizer.normalize(decomposed, Normalizer.Form.NFC).equals(composed));

        System.out.println("A".getBytes(StandardCharsets.UTF_8).length + " " + composed.getBytes(StandardCharsets.UTF_8).length
                + " " + "\\u4E2D".getBytes(StandardCharsets.UTF_8).length + " " + Character.toString(cp).getBytes(StandardCharsets.UTF_8).length);
    }
}`, out: `4 3 3 3
true true 55357 1f600 true 2
61 1f600 62
true 2 3
b 98 7 15 GRINNING FACE
4 2 1
SS true true 32
false 2 1 true
1 2 3 4` },
  quiz: [
    ['What is `"😀".length()`?', ['1', '2', '4'], 1, 'One code point above U+FFFF = two UTF-16 chars.'],
    ['Which loop step is correct when iterating code points by index?', ['i++', 'i += 2', 'i += Character.charCount(cp)'], 2, 'BMP characters take 1 char, supplementary ones 2.'],
    ['What is `"ß".toUpperCase(Locale.ROOT)`?', ['"ß"', '"SS"', '"B"'], 1, 'Case mapping can change the length.'],
  ],
  cheat: ['`char` = unsigned 16-bit UTF-16 code unit (0..65535).', 'Code points 0..0x10FFFF; above U+FFFF → surrogate pair (D800–DBFF + DC00–DFFF).', '`length()` counts units; `codePointCount` / `codePoints()` count code points.', 'Loop: `cp = s.codePointAt(i); i += Character.charCount(cp)`.', 'Use `Character.isLetter(int)` etc.; `getName`, `digit`, `toChars`, `toString(int)` (11).', 'Graphemes: regex `\\\\X` (9), `BreakIterator`.', 'Traps: "ß" → "SS", isDigit accepts all scripts, NFC before comparing.', 'Compact strings (9): LATIN1 1 byte/char, else UTF16; UTF-8 bytes ≠ length().'],
}),
'formatting-output': lesson({
  min: 26,
  learn: ['Read and write format specifiers: `%[index$][flags][width][.precision]conversion`', 'Use the common conversions (`%d %s %f %e %x %c %b %n %%`) and flags (`- 0 + , ( #`) to build aligned tables', 'Format with an explicit `Locale`, and know what `Locale.ROOT` and the default locale change', 'Recognise formatting exceptions and surprises (`%b` of a string, `%d` of a double, missing arguments)', 'Read console input with `Scanner` without the `nextInt`/`nextLine` trap, and with `BufferedReader` for speed', 'Write output efficiently: `printf`, `PrintWriter`, one `StringBuilder`, and `System.out` versus `System.err`'],
  met: ['Width', 'Precision', 'Locale'],
  boxes: [['spec', 'Format spec', 'filter', '%-10.2f'], ['args', 'Arguments', 'layers', 'Object...'], ['fmt', 'Formatter', 'gear', 'Locale aware'], ['io', 'Console I/O', 'chat', 'Scanner · Reader']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: '%[index$][flags][width][.precision]conversion', c: ['%2$', '-', '10', '.2', 'f', '→ "3.14      "'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you produce exact, aligned output, and read input reliably?',
      p: ['Concatenation is fine for `"Hello, " + name`, but reports, tables, money, hex dumps and log lines need control: a column 12 characters wide, two decimals, thousands separators, a leading zero, a sign. Java’s `java.util.Formatter` provides that through the C-style mini-language used by `String.format`, `"…".formatted`, `System.out.printf` and `PrintWriter.printf`.',
        'Reading input has its own classic trap: `Scanner.nextInt()` followed by `nextLine()` returns an empty line. This lesson covers the specifier grammar, the conversions and flags you need, locales (why your decimals may print with commas on another machine), the exceptions formatting can throw, and console input and output done right, including the fast `BufferedReader` pattern used in competitive programming.'],
      c: ['key', 'One grammar, `%[index$][flags][width][.precision]conversion`, drives format, formatted and printf.'], on: ['spec', 'args', 'fmt', 'io'], note: 'System.out.printf("%-12s%6.2f%n", name, price);', m: ['12', '2', 'ROOT'] },
    { tag: 'THEORY', n: 'Grammar', h: 'Theory: the format specifier grammar',
      p: ['A format string is ordinary text with specifiers that start with `%`. Each specifier is `%[argument_index$][flags][width][.precision]conversion`. The **conversion** (a letter) decides how the argument is shown; **width** is the minimum number of characters (padded with spaces, on the left by default); **precision** means decimal places for floating point and maximum characters for strings; **flags** tweak padding, signs and grouping.',
        'Arguments are consumed left to right unless a specifier names one: `%2$s` uses the second argument, and `%<s` reuses the previous one. Extra arguments are silently ignored; a missing one throws `MissingFormatArgumentException`. `%n` writes the platform line separator (`\\r\\n` on Windows), and `%%` writes a literal percent sign. Everything else in the string is copied as is.'],
      c: ['key', 'Conversion = what; width = minimum size; precision = decimals or max chars; flags = how to pad and sign.'], on: ['spec', 'args'], f: [['args', 'spec', 'good', 'in order or %n$']], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'String.format("%2$s, %1$s! %<s again", "world", "Hello")   // "Hello, world! world again": %<s repeats the previous specifier’s argument', m: ['10', '2', '—'] },
    { tag: 'CONCEPT', n: 'Conversions', h: 'The conversions you use every day',
      p: ['`%d` formats integral types (`byte` to `long`, `BigInteger`); `%x`/`%X` hex and `%o` octal (two’s complement for negatives, so `%x` of -1 is `ffffffff`); `%f` fixed-point, `%e` scientific and `%g` general for `float`, `double` and `BigDecimal`; `%s` any object via `toString()` (or `Formattable`), `%S` upper-cased; `%c` a character or code point; `%b` a boolean; `%h` the hash code in hex; `%t…` dates and times.',
        'Types must match: `%d` with a `double` throws `IllegalFormatConversionException`, and so does `%f` with an `int`. `%s` accepts anything, including null (prints `null`). The odd one is `%b`: null gives `false`, a `Boolean` gives its value, and **any other object gives `true`**, so `String.format("%b", "false")` prints `true`. Use `%s` for strings that contain booleans.'],
      c: ['warn', '`%d` needs an integer and `%f` a floating type. `%b` of any non-null non-Boolean object is `true`.'], bad: ['args'], on: ['spec'], table: [['Conversion', 'Argument', 'Example → output'], ['%d', 'int, long, BigInteger', '%d of 42 → 42'], ['%x / %X', 'integral', '%x of 255 → ff'], ['%f / %e', 'float, double, BigDecimal', '%.2f of π → 3.14'], ['%s / %S', 'any object', '%S of "ok" → OK'], ['%c', 'char / code point', '%c of 65 → A'], ['%b', 'any', '%b of "false" → true'], ['%n / %%', 'none', 'line separator / %']], note: 'String.format("%d", 3.5)   // IllegalFormatConversionException: d != java.lang.Double', m: ['—', '—', '—'] },
    { tag: 'CONCEPT', n: 'Width & precision', h: 'Width, precision and alignment',
      p: ['`%8d` right-aligns in 8 characters; `%-8d` left-aligns; `%08d` pads with zeros. Width is a **minimum**: a longer value is never truncated, so a too-narrow column pushes the rest of the line right. For floating point, `%.2f` rounds to 2 decimals using **HALF_UP** on the decimal value (`2.25` → `2.3`), and `%10.3f` combines width and precision.',
        'For strings, precision **truncates**: `%.3s` of `"Java"` is `"Jav"`, and `%-10.10s` gives a fixed-width column of exactly 10 characters, the standard trick for tables. `%e` writes one digit before the point and an exponent (`1.234568e+04`), and `%g` picks `%e` or `%f` by magnitude. For `BigDecimal` arguments, `%f` keeps exact decimal precision with no binary rounding surprise.'],
      c: ['tip', 'Fixed-width text column: `%-W.Ws`. Width alone never truncates; string precision does.'], on: ['spec'], o: { mem: { c: ['%8d → "      42"', '%-8d → "42      "', '%08d → "00000042"', '%.3s of Java → "Jav"', '%.1f of 2.25 → "2.3"'], hl: [3, 4] } }, note: 'String.format("|%-6.6s|%6.2f|", "Bartholomew", 3.14159)   // "|Bartho|  3.14|"', m: ['8', '2', '—'] },
    { tag: 'CONCEPT', n: 'Flags', h: 'Flags: `- 0 + space , ( #`',
      p: ['`-` left-justifies (needs a width). `0` pads numbers with zeros (needs a width, not with `-`). `+` always shows a sign; a **space** puts a space before positive numbers so columns of mixed signs align. `,` inserts locale-specific grouping separators (`1,234,567` in English, `1.234.567` in German). `(` shows negative numbers in parentheses, the accounting style.',
        '`#` selects an alternate form: `%#x` adds `0x`, `%#o` adds a leading `0`. Flags combine: `%+,10.2f` is a signed, grouped, 10-wide, 2-decimal number. Illegal combinations throw: `%-05d` is `IllegalFormatFlagsException`, `%,x` is `FormatFlagsConversionMismatchException`. When a column holds negative and positive numbers, `% d` or `%+d` keeps the digits aligned.'],
      c: ['tip', 'Money columns: `%,(.2f` or `%+,.2f`. Hex with prefix: `%#x`. Zero padding: `%05d`.'], on: ['spec', 'fmt'], o: { mem: { c: ['%+d of 5 → +5', '% d of 5 → " 5"', '%,d of 1234567 → 1,234,567', '%(d of -7 → (7)', '%#x of 255 → 0xff'], hl: [2, 3, 4] } }, note: 'String.format(Locale.ROOT, "%+,10.2f|%(d|%#x", 1234.5, -7, 255)   // " +1,234.50|(7)|0xff"', m: ['10', '2', 'ROOT'] },
    { tag: 'PROBLEM', n: 'Locale', h: 'Locale: why `3.14` prints as `3,14` on another machine',
      p: ['`String.format(fmt, …)`, `formatted` and `printf` without a `Locale` use the **default format locale**. On a machine set to German, French or Brazilian Portuguese, `%.2f` of 3.14159 prints `3,14` and `%,d` groups with dots or spaces. Code that writes CSV, JSON, SQL or config files that way produces data other programs cannot parse, and the bug appears only on some machines.',
        'Pass a locale explicitly: `String.format(Locale.ROOT, "%.2f", x)` for machine-readable output, and the user’s locale (`Locale.GERMANY`, `Locale.forLanguageTag("hi-IN")`) for human-facing text. Since Java 9 (JEP 252) locale data comes from Unicode CLDR, which changed some symbols compared with Java 8 (for example certain locales’ grouping separators), so tests that hard-code locale-specific output can break on upgrade.'],
      c: ['warn', 'Machine-readable numbers: always `Locale.ROOT`. Human text: the user’s locale, explicitly.'], bad: ['fmt'], on: ['spec'], o: { mem: { c: ['ROOT: %,.2f → 1,234,567.89', 'GERMANY: → 1.234.567,89', 'FRANCE: → 1 234 567,89 (narrow nbsp)', 'default locale = machine setting'], hl: [1, 2] } }, note: 'String.format(Locale.ROOT, "%.2f", price)   // always "3.14", never "3,14"', m: ['—', '2', 'ROOT'] },
    { tag: 'CONCEPT', n: 'Other formatters', h: 'Beyond printf: `NumberFormat`, `DecimalFormat`, `HexFormat`, `MessageFormat`',
      p: ['For localised numbers, currency and percentages, `NumberFormat.getCurrencyInstance(Locale.US).format(1234.5)` gives `$1,234.50`, `getPercentInstance` gives `45%`, and `NumberFormat.getCompactNumberInstance` (Java 12) gives `1K` or `1 thousand`. `DecimalFormat("#,##0.00")` applies a pattern and can also **parse**. These classes are not thread-safe: create one per use or per thread.',
        '`java.util.HexFormat` (Java 17) formats and parses hex bytes: `HexFormat.of().formatHex(bytes)` and `HexFormat.ofDelimiter(":").withUpperCase()` for MAC-address style. `MessageFormat.format("{0} has {1,number,integer} items", name, n)` uses indexed placeholders and is what resource bundles for i18n use. For dates, use `DateTimeFormatter` (dates lesson), not `%t`.'],
      c: ['tip', 'printf for layout; NumberFormat for money and percent; HexFormat (17) for bytes; DateTimeFormatter for dates.'], v: 'Java 17: HexFormat', on: ['fmt'], o: { mem: { c: ['getCurrencyInstance(US) → $1,234.50', 'new DecimalFormat("#,##0.00")', 'HexFormat.of().formatHex(b) (17)', 'MessageFormat "{0} has {1}"'], hl: [0, 2] } }, note: 'HexFormat.ofDelimiter(":").withUpperCase().formatHex(new byte[] {0x0a, (byte) 0xff})   // "0A:FF"', m: ['—', '2', 'US'] },
    { tag: 'CONCEPT', n: 'Output streams', h: 'Writing output: `System.out`, `printf`, `PrintWriter`',
      p: ['`System.out` is a `PrintStream` that encodes text with the console charset (`stdout.encoding`, Java 19+) and, by default, flushes on every `println`. `System.err` is a separate stream, so lines written to `out` and `err` can appear interleaved in any order: do not rely on their relative order. `print`, `println` and `printf` never throw `IOException`; they set an internal error flag you can test with `checkError()`.',
        'For many lines, the per-line flush is slow. Build the output in one `StringBuilder` and print once, or wrap the stream: `PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));` then `out.printf(…)` and a final `out.flush()`. Forgetting that flush means **no output at all**, a classic bug in competitive programming. Java 25 added `java.lang.IO.println` and `IO.readln` for simple programs.'],
      c: ['warn', 'Buffered PrintWriter: always `flush()` (or close) at the end, or the output is lost.'], v: 'Java 25: IO', on: ['io'], f: [['fmt', 'io', 'good', 'printf → stdout']], o: { mem: { c: ['System.out → PrintStream (flush per println)', 'System.err → separate, unordered vs out', 'PrintWriter + BufferedWriter → fast', 'out.flush() at the end!'], hl: [2, 3] } }, note: 'PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));   …   out.flush();', m: ['—', '—', '1 flush'] },
    { tag: 'CONCEPT', n: 'Scanner', h: 'Reading input with `Scanner`',
      p: ['`Scanner in = new Scanner(System.in);` splits input into **tokens** separated by whitespace. `nextInt()`, `nextLong()`, `nextDouble()`, `next()` read one token; `nextLine()` reads the rest of the current line; `hasNextInt()` and friends test before reading. A token that does not parse throws `InputMismatchException` and is **not** consumed, so a retry loop must discard it with `next()`.',
        '`nextDouble` and `nextInt` are locale-sensitive: in a German locale `nextDouble` expects `2,5` and rejects `2.5`, so call `in.useLocale(Locale.ROOT)` for machine input. `Scanner` is convenient and slow: it runs regular expressions on every token, which matters for inputs with hundreds of thousands of numbers. Do not close a `Scanner` on `System.in` in library code: closing it closes `System.in` for the whole program.'],
      c: ['tip', 'Use `useLocale(Locale.ROOT)` for numeric input, `hasNextX()` to validate, and never close a Scanner on System.in in shared code.'], on: ['io'], o: { mem: { c: ['input: "3\\nAnn Lee\\n2.5"', 'nextInt() → 3 (newline left)', 'nextLine() → "" !', 'nextLine() → "Ann Lee"', 'nextDouble() → 2.5'], hl: [2] } }, note: 'Scanner in = new Scanner(System.in).useLocale(Locale.ROOT);', m: ['—', '—', 'ROOT'] },
    { tag: 'PROBLEM', n: 'nextLine trap', h: 'The `nextInt()` then `nextLine()` trap',
      p: ['Input `"3\\nAnn Lee\\n"`. `nextInt()` reads the token `3` and stops **before** the newline. The following `nextLine()` reads from there to the end of that line, which is empty, and returns `""`. The program then treats `"Ann Lee"` as the next thing, which is usually the wrong field. Every beginner Java course hits this.',
        'Fixes: call an extra `in.nextLine()` after `nextInt()` to consume the rest of the line; or read every line with `nextLine()` and parse it yourself (`Integer.parseInt(line.strip())`), which also gives better error messages; or switch to `BufferedReader`. Mixing token methods and line methods is the root cause, so pick one style per input format.'],
      c: ['warn', '`nextInt()` leaves the newline. The next `nextLine()` returns "". Consume it, or read lines and parse.'], bad: ['io'], on: ['args'], o: { mem: { c: ['buffer: 3⏎Ann Lee⏎', 'nextInt() → 3, cursor before ⏎', 'nextLine() → "" (rest of line 1)', 'nextLine() → "Ann Lee"'], hl: [1, 2] } }, note: 'int n = in.nextInt();   in.nextLine();   // discard the rest of the line   String name = in.nextLine();', m: ['—', '—', '""'] },
    { tag: 'CONCEPT', n: 'BufferedReader', h: 'Fast input: `BufferedReader` and manual parsing',
      p: ['`BufferedReader br = new BufferedReader(new InputStreamReader(System.in));` reads with an 8 KB buffer, and `br.readLine()` returns one line without its terminator, or **`null` at end of input**. You split and parse yourself: `Integer.parseInt`, `line.split(" ")` or the older, faster `StringTokenizer`. The standard loop is `while ((line = br.readLine()) != null) { … }`.',
        'It is typically several times faster than `Scanner` on large inputs, which is why competitive programmers pair it with a buffered `PrintWriter`. Its methods throw the checked `IOException`, so `main` declares `throws IOException` or the reading code wraps it. For files, `Files.newBufferedReader(path)` and `Files.lines(path)` do the same with UTF-8 by default. Pass a charset to `InputStreamReader` when the input encoding matters.'],
      c: ['key', '`readLine()` returns null at EOF. Parse tokens yourself; it is much faster than Scanner on big inputs.'], on: ['io'], f: [['io', 'args', 'good', 'readLine + parse']], o: { mem: { c: ['br.readLine() → "4"', 'StringTokenizer("10 20 30 40")', 'parseLong × 4 → sum 100', 'readLine() → null at EOF'], hl: [3] } }, note: 'for (String line; (line = br.readLine()) != null; ) total += Long.parseLong(line.strip());', m: ['8 KB', '—', '—'] },
    { tag: 'CONCEPT', n: 'Console', h: '`System.console()`, passwords and redirection',
      p: ['`System.console()` returns a `Console` when the program is attached to an interactive terminal. `console.readLine("Name: ")` prompts and reads; `console.readPassword("Password: ")` reads **without echo** and returns a `char[]` you can wipe with `Arrays.fill(pw, \' \')`. Historically it returned `null` inside IDEs and when input or output was redirected, so code must handle that case.',
        'Programs should also work when input comes from a file or a pipe (`java Main < input.txt`, `cat data | java Main`): read `System.in` until end of stream rather than waiting for a sentinel word, and write results to `System.out` and diagnostics to `System.err` so `> out.txt` captures only results. Exit codes (`System.exit(1)`) tell scripts whether the run succeeded.'],
      c: ['tip', 'Read passwords with `console.readPassword` (char[], no echo). Handle `System.console() == null`.'], on: ['io'], o: { mem: { c: ['console.readLine("Name: ")', 'readPassword → char[] (no echo)', 'Arrays.fill(pw, \' \')', 'null when no terminal'], hl: [1, 3] } }, note: 'Console c = System.console();   if (c == null) { /* fall back to stdin */ }', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “Scanner or BufferedReader?”',
      p: ['Compare them on four points. **Parsing**: `Scanner` tokenises and parses types for you (`nextInt`, `nextDouble`, `hasNextX`); `BufferedReader` gives raw lines and you parse. **Speed**: `BufferedReader` is much faster on large input because `Scanner` applies regular expressions to every token. **Errors**: `Scanner` throws unchecked `InputMismatchException`; `BufferedReader` throws checked `IOException` and parsing throws `NumberFormatException`.',
        '**Traps**: `Scanner` has the `nextInt`/`nextLine` newline trap and locale-sensitive number parsing; `BufferedReader.readLine` returns `null` at end of input, which you must check. A good conclusion: `Scanner` for small interactive programs and quick parsing, `BufferedReader` (plus `StringTokenizer` and a buffered `PrintWriter`) for large inputs and performance-sensitive tools.'],
      c: ['tip', 'Scanner = convenient, typed, slow. BufferedReader = raw lines, fast, you parse. Mention the newline trap.'], on: ['io'], table: [['', 'Scanner', 'BufferedReader'], ['Reads', 'tokens and lines', 'lines'], ['Parses types', 'yes (nextInt …)', 'no (parseInt yourself)'], ['Speed on big input', 'slow (regex)', 'fast (8 KB buffer)'], ['Exceptions', 'InputMismatchException', 'IOException (checked)'], ['End of input', 'hasNext() false', 'readLine() null'], ['Trap', 'nextInt + nextLine', 'forgetting null check']], note: 'Scanner: in.nextInt()   ·   BufferedReader: Integer.parseInt(br.readLine())', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: format and console I/O',
      p: ['Specifiers are `%[index$][flags][width][.precision]conversion`: `%d %x %f %e %s %c %b %n %%`, flags `- 0 + space , ( #`, width as a minimum, precision as decimals (HALF_UP) or a string cut. Match types or get `IllegalFormatConversionException`; remember `%b` of any object is true. Pass `Locale.ROOT` for machine output.',
        'Read with `Scanner` (consume the newline after `nextInt`, use `Locale.ROOT`, do not close `System.in`) or with `BufferedReader` (`readLine()` until `null`, parse yourself, fast). Write many lines through one `StringBuilder` or a buffered `PrintWriter` and flush at the end; keep diagnostics on `System.err`.'],
      table: [['Need', 'Use'], ['Aligned column', '%-12s · %8.2f'], ['Grouping / sign', '%,d · %+d · %(d'], ['Hex', '%x · %#x · HexFormat (17)'], ['Reorder / reuse', '%2$s · %<s'], ['Machine output', 'String.format(Locale.ROOT, …)'], ['Read tokens', 'Scanner + useLocale(ROOT)'], ['Read fast', 'BufferedReader.readLine() until null']],
      c: ['key', 'Explicit locale, matching types, consumed newlines, flushed writers.'], on: ['spec', 'args', 'fmt', 'io'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'printf("%-12s%4d%8.2f%n", name, qty, price)', m: ['12', '2', 'ROOT'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', stdin: '3 apples\nAnn Lee\n2.5\n', note: 'Conversions, width and precision, flags, %b surprises, argument indexes, locales, a format exception, an aligned table, and the Scanner newline trap (reads the stdin shown).', src: `import java.util.IllegalFormatConversionException;
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static String f(String fmt, Object... args) { return String.format(Locale.ROOT, fmt, args); }

    public static void main(String[] args) {
        System.out.println(f("|%5d|%-5d|%05d|%+d|%,d|", 42, 42, 42, 42, 1234567));
        System.out.println(f("|%.2f|%8.3f|%-6.1f|%e|", Math.PI, Math.E, 2.25, 12345.678));
        System.out.println(f("|%x|%X|%#x|%o|%x|", 255, 255, 255, 8, -1));
        System.out.println(f("|%s|%6s|%-6s|%.3s|%S|", "java", "java", "java", "java", "java"));
        System.out.println(f("%b %b %b %c %c %%", null, "false", false, 'x', 65));
        System.out.println(f("%2$s, %1$s! %<s", "world", "Hello"));
        System.out.println(f("%(d %+,.2f % d", -7, 1234.5, 5));
        System.out.println(String.format(Locale.GERMANY, "%,.2f", 1234567.891) + " " + String.format(Locale.US, "%,.2f", 1234567.891));
        try {
            System.out.println(f("%d", 3.5));
        } catch (IllegalFormatConversionException e) {
            System.out.println("IllegalFormatConversionException: %" + e.getConversion() + " with " + e.getArgumentClass().getSimpleName());
        }

        String[][] rows = {{"Ann", "3", "9.5"}, {"Bartholomew", "12", "10.25"}};
        for (String[] r : rows)
            System.out.printf(Locale.ROOT, "%-8.8s|%4d|%8.2f%n", r[0], Integer.parseInt(r[1]), Double.parseDouble(r[2]));

        Scanner in = new Scanner(System.in).useLocale(Locale.ROOT);
        int n = in.nextInt();
        String rest = in.nextLine();
        String name = in.nextLine();
        double d = in.nextDouble();
        System.out.println("n=" + n + " rest=[" + rest + "] name=[" + name + "] d=" + d);
    }
}`, out: `|   42|42   |00042|+42|1,234,567|
|3.14|   2.718|2.3   |1.234568e+04|
|ff|FF|0xff|10|ffffffff|
|java|  java|java  |jav|JAVA|
false true false x A %
Hello, world! world
(7) +1,234.50  5
1.234.567,89 1,234,567.89
IllegalFormatConversionException: %d with Double
Ann     |   3|    9.50
Bartholo|  12|   10.25
n=3 rest=[ apples] name=[Ann Lee] d=2.5` },
  codes: [
    { title: 'JAVA', name: 'FastIO.java', stdin: '4\n10 20 30 40\nfirst\n\n  second  \n', note: 'The competitive-programming pattern: BufferedReader + StringTokenizer for input, one StringBuilder for output, and readLine() == null as the end of input.', src: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.StringTokenizer;

public class FastIO {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().strip());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long sum = 0;
        for (int i = 0; i < n; i++) sum += Long.parseLong(st.nextToken());

        StringBuilder out = new StringBuilder();
        int lines = 0;
        for (String line; (line = br.readLine()) != null; ) {
            if (line.isBlank()) continue;
            out.append(++lines).append(": ").append(line.strip()).append('\\n');
        }
        out.append("sum=").append(sum).append(" extra lines=").append(lines);
        System.out.println(out);
    }
}`, out: `1: first
2: second
sum=100 extra lines=2` },
  ],
  quiz: [
    ['What does `String.format("%b", "false")` return?', ['"false"', '"true"', 'It throws'], 1, 'Any non-null, non-Boolean argument formats as true.'],
    ['After `nextInt()` reads "3" from "3\\nAnn", what does `nextLine()` return?', ['"Ann"', '""', '"3"'], 1, 'nextInt leaves the newline; nextLine returns the rest of that line.'],
    ['What does `BufferedReader.readLine()` return at end of input?', ['""', 'null', 'It throws EOFException'], 1, 'Loop until it returns null.'],
  ],
  cheat: ['`%[index$][flags][width][.precision]conversion`.', '`%d %x %o %f %e %g %s %S %c %b %h %n %%`.', 'Flags: `-` left, `0` zero-pad, `+` sign, space, `,` group, `(` negatives, `#` 0x.', '`%.2f` rounds HALF_UP; `%.3s` truncates; width never truncates.', '`%d` of a double → IllegalFormatConversionException; `%b` of "false" → true.', 'Machine output: `String.format(Locale.ROOT, …)`.', 'Scanner: consume the newline after `nextInt`; `useLocale(Locale.ROOT)`; do not close System.in.', 'BufferedReader: `readLine()` until null; buffered PrintWriter → `flush()`.'],
}),
};
