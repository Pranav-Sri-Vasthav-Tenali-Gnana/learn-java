export default {
'arrays-basics': [
  ['m', 'Which declaration creates an array of five ints, all zero?', ['int a[5];', 'int[] a = new int(5);', 'int[] a = {5};', 'int[] a = new int[5];'], 3, 'new int[5] allocates five slots set to 0; {5} is a one-element array holding 5.'],
  ['m', 'Where is the array initializer `{1, 2, 3}` allowed on its own?', ['Anywhere an expression is allowed', 'Only as a method argument', 'Only in a declaration (or inside new int[] {…})', 'Only in a return statement'], 2, 'Outside a declaration you must write new int[] {1, 2, 3}.'],
  ['m', 'What does `int x[], y;` declare?', ['Two int arrays', 'A compile error', 'Two ints', 'An int array x and an int y'], 3, 'C-style brackets attach to the variable; int[] x, y would make two arrays.'],
  ['m', 'What is the default value of a `char` array element?', ['\'0\'', '\' \' (space)', '\'\\u0000\' (NUL)', 'null'], 2, 'char defaults to code unit 0, which prints as an invisible NUL, not the digit 0.'],
  ['m', 'What is `a.length` for `int[] a = new int[0];`?', ['0', '1', 'It throws', 'null'], 0, 'Zero-length arrays are legal and useful as empty results.'],
  ['m', 'What happens with `new int[-1]`?', ['Compile error', 'Creates an empty array', 'NegativeArraySizeException at runtime', 'ArrayIndexOutOfBoundsException'], 2, 'The size is an expression evaluated at runtime, so a negative value fails then.'],
  ['m', 'How do you get the number of elements of an array `a`?', ['a.length()', 'a.size()', 'a.length', 'a.count'], 2, 'length is a final field on arrays; length() is String, size() is collections.'],
  ['m', 'What does `final int[] a = {1, 2};` prevent?', ['Changing a[0]', 'Reading a', 'Both reassigning and changing elements', 'Reassigning a to another array'], 3, 'final freezes the reference, not the contents.'],
  ['m', 'What does `System.out.println(new int[] {1, 2})` print?', ['[1, 2]', '{1, 2}', 'Something like [I@1b6d3586', '1 2'], 2, 'Arrays inherit Object.toString: type code plus identity hash.'],
  ['m', 'What does `a.equals(b)` compare for two arrays?', ['Their contents', 'Their lengths', 'Identity (same as a == b)', 'Their element types'], 2, 'Arrays inherit Object.equals; use Arrays.equals for content.'],
  ['m', 'What does `clone()` on an `int[][]` copy?', ['Only the references to the rows', 'Every int, deeply', 'Nothing; it returns the same array', 'Only the first row'], 0, 'A 2-D array is an array of row references; clone copies those references.'],
  ['m', 'Why does `Object[] o = new String[2];` compile?', ['Because of autoboxing', 'It does not compile', 'Because String extends Object[]', 'Arrays are covariant: String[] is a subtype of Object[]'], 3, 'Array covariance was in Java 1.0 so methods could accept any object array.'],
  ['m', 'Which exception does storing an Integer into a `String[]` through an `Object[]` reference throw?', ['ArrayStoreException', 'ClassCastException', 'IllegalArgumentException', 'None; it works'], 0, 'aastore checks the runtime component type on every reference store.'],
  ['m', 'Why can primitive arrays never throw `ArrayStoreException`?', ['They are immutable', 'They are checked by the compiler only', 'They can, for long values', 'Their element type is fixed at compile time and they are not covariant'], 3, 'An int[] is never an Object[] and cannot be viewed as one.'],
  ['m', 'Why is `new T[n]` illegal inside a generic class?', ['Generics are erased, so the runtime has no T to record and check', 'T could be primitive', 'Arrays cannot hold objects', 'Only because of syntax'], 0, 'Arrays are reified and must know their element type at runtime.'],
  ['m', 'What does `int[].class.getName()` return?', ['int[]', 'Array', 'java.lang.int[]', '[I'], 3, 'The JVM descriptor for int[] is [I; String[] is [Ljava.lang.String;.'],
  ['m', 'Roughly what does an `int[1_000_000]` cost in memory compared with a `List<Integer>` of the same values?', ['About 4 MB versus several times more for the list', 'The same', 'The list is smaller', 'The array is 1 MB'], 0, '4 bytes per int inline versus a reference plus a boxed Integer object per element.'],
  ['m', 'What does a varargs parameter `int... xs` receive when called as `f()`?', ['null', 'A compile error', 'An int[] with one zero', 'An empty int[]'], 3, 'The compiler passes new int[0] for no arguments.'],
  ['m', 'Which is the safest way to read the last element of an array `a`?', ['a[a.length]', 'a[-1]', 'a.length > 0 ? a[a.length - 1] : default', 'a.last()'], 2, 'Indexes stop at length - 1, and an empty array has no last element.'],
  ['m', 'Why does iterating an `int[]` tend to be faster than iterating a `LinkedList<Integer>`?', ['Elements are contiguous and inline, so the CPU cache prefetches them', 'Arrays are sorted', 'Arrays use multiple threads', 'There is no difference'], 0, 'Linked nodes and boxed values are scattered across the heap.'],
  ['o', `int[] a = new int[3];
a[1] = 5;
System.out.println(a[0] + a[1] + a[2]);`, ['5', '050', '0 5 0', 'Compile error'], 0, 'Unassigned elements are 0, and int + int is addition.'],
  ['o', `String[] s = new String[2];
System.out.println(s[0] + s[1]);`, ['', 'nullnull', 'NullPointerException', '0'], 1, 'String concatenation turns null into the text "null".'],
  ['o', `int[] a = {1, 2, 3};
int[] b = a;
b[0] = 9;
System.out.println(a[0] + " " + (a == b));`, ['1 false', '9 true', '1 true', '9 false'], 1, 'b = a copies the reference; both names point at one array.'],
  ['o', `int[] a = {1, 2, 3};
int[] b = a.clone();
b[0] = 9;
System.out.println(a[0] + " " + a.equals(b) + " " + Arrays.equals(a, new int[] {1, 2, 3}));`, ['9 false true', '1 false true', '1 true true', '1 false false'], 1, 'clone makes a new array; equals is identity; Arrays.equals compares contents.'],
  ['o', `int[] a = {4, 5, 6};
for (int x : a) x = x * 2;
System.out.println(Arrays.toString(a));`, ['[8, 10, 12]', '[4, 5, 6]', 'Compile error', '[0, 0, 0]'], 1, 'The for-each variable is a copy of each element.'],
  ['o', `int[] a = new int[3];
try {
    a[3] = 1;
    System.out.println("ok");
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("bounds");
}`, ['ok', 'bounds', 'Compile error', 'ok then bounds'], 1, 'Valid indexes are 0..2.'],
  ['o', `Object[] o = new Integer[2];
o[0] = 1;
try {
    o[1] = "two";
    System.out.println("stored");
} catch (ArrayStoreException e) {
    System.out.println("ASE");
}`, ['stored', 'ASE', 'Compile error', 'ClassCastException'], 1, 'The runtime component type is Integer, so storing a String fails.'],
  ['o', `StringBuilder[] a = {new StringBuilder("a")};
StringBuilder[] b = a.clone();
b[0].append("b");
b[0] = new StringBuilder("z");
System.out.println(a[0] + " " + b[0]);`, ['a z', 'ab z', 'z z', 'ab ab'], 1, 'The append goes through the shared object; reassigning b[0] affects only b.'],
  ['o', `int[][] g = {{1, 2}, {3, 4}};
int[][] h = g.clone();
h[0][0] = 9;
h[1] = new int[] {7, 7};
System.out.println(g[0][0] + " " + g[1][0]);`, ['1 3', '9 3', '9 7', '1 7'], 1, 'Rows are shared after clone, but replacing h[1] does not touch g.'],
  ['o', `static int count(int... xs) { return xs.length; }
System.out.println(count() + " " + count(1, 2) + " " + count(new int[3]));`, ['0 2 3', '0 2 1', 'NullPointerException', '1 2 1'], 0, 'No arguments give an empty array; an existing int[] is passed through as the array itself.'],
  ['o', `char[] c = new char[2];
c[0] = 'A';
System.out.println((int) c[1] + " " + c.length);`, ['32 2', '0 2', '48 2', 'null 2'], 1, 'The default char is \\u0000, code 0.'],
  ['o', `int[] a = {3, 1, 2};
int[] b = {3, 1, 2};
Set<int[]> set = new HashSet<>();
set.add(a);
set.add(b);
System.out.println(set.size());`, ['1', '2', '3', 'Compile error'], 1, 'Arrays use identity hashCode/equals, so two equal-content arrays are two keys.'],
  ['t', 'Describe how an `int[]` and a `String[]` are laid out in memory on HotSpot.', 'The variable holds a reference to a heap object. An int[] object has a header (mark word plus class pointer, 12 bytes with compressed class pointers), a 4-byte length field, then the ints stored contiguously, so a[i] is at base + 16 + 4*i and indexing is O(1) and cache-friendly.\nA String[] has the same header and length, but its slots hold references (4 bytes with compressed oops); the String objects live elsewhere on the heap and every slot starts as null. Copying it copies references only, and it costs far more memory per element than a primitive array of the same length.'],
  ['t', 'What are the default values of array elements, and why do they exist when local variables have none?', 'Numeric elements are 0 (0L, 0.0f, 0.0), char is \\u0000, boolean is false and references are null. The JVM zeroes the memory of every new object, including arrays, so a fresh array can never expose leftovers from earlier objects.\nLocal variables live in stack frames that are reused, and the compiler’s definite-assignment rule forces you to assign them before reading. Array elements are created in bulk at runtime, so the compiler cannot track each one; defaults make them safe. The trap is that null defaults mean new String[3] contains no strings.'],
  ['t', 'Explain array covariance and the ArrayStoreException it makes possible.', 'Arrays are covariant: if S is a subtype of T, then S[] is a subtype of T[]. So Object[] o = new String[2] compiles. It was in Java 1.0 so methods like Arrays.sort(Object[]) and equals helpers could take any object array before generics existed.\nBecause the static type allows writing any Object, the JVM checks every reference store against the array’s runtime component type. o[0] = 42 compiles but throws ArrayStoreException: java.lang.Integer. Generics are invariant (List<Object> is not a supertype of List<String>), which moves this error to compile time.'],
  ['t', 'Why can’t you write `new T[n]` or `new List<String>[10]`, and what do you do instead?', 'Arrays are reified: they record their element type at runtime and check stores against it. Generics are erased: List<String> and List<Integer> are the same class at runtime, and T is unknown. The JVM would have nothing accurate to record, and the store check could not protect type safety, so the language forbids it (new List<?>[10] is allowed because the wildcard type is reifiable).\nAlternatives: keep an Object[] internally and cast on read, as ArrayList does; use Array.newInstance(clazz, n) with a Class<T> token; or use a List<T> instead of an array.'],
  ['t', 'What is the difference between `clone()`, `Arrays.copyOf` and `System.arraycopy`?', 'All three copy slots, so all are shallow for reference arrays and nested arrays. clone() makes an exact same-length copy and needs no cast on arrays. Arrays.copyOf(a, newLength) makes a new array of any length, truncating or padding with defaults, which is how ArrayList grows. System.arraycopy(src, srcPos, dest, destPos, len) copies a range into an existing array and handles overlapping ranges correctly.\nFor a deep copy of a 2-D array, copy each row (row.clone()), and for arrays of mutable objects, copy each object as well.'],
  ['t', 'Why doesn’t `System.out.println(arr)` show the elements, and how do you print and compare arrays properly?', 'Arrays do not override toString, equals or hashCode; they inherit Object’s. toString gives the class descriptor plus an identity hash ([I@1b6d3586), equals is identity, and hashCode is the identity hash.\nUse Arrays.toString(a) for one dimension and Arrays.deepToString(g) for nested arrays, Arrays.equals / Arrays.deepEquals for content comparison and Arrays.hashCode for hashing. Because of identity semantics, arrays make bad HashMap keys or Set elements; wrap them in a List or a record with proper equals.'],
  ['t', 'When would you choose an array over an `ArrayList` in real code?', 'Arrays win for primitives in bulk (an int[] stores values inline, while a List<Integer> boxes every element), for fixed-size tables and matrices, for hot inner loops where every indirection matters, and where APIs require them: main(String[]), varargs, I/O buffers, String.toCharArray().\nArrayList wins for everything else in application code: it grows, has content-based equals/hashCode/toString, integrates with streams and the collection APIs, and its generics catch type errors at compile time instead of throwing ArrayStoreException. So the default is List, with arrays as a deliberate performance or interoperability choice.'],
  ['t', 'How is an array “resized”, and how does ArrayList do it?', 'An array’s length is a final field set at creation, so it never changes. Resizing means allocating a new array and copying the old elements into it (Arrays.copyOf or System.arraycopy), then dropping the old array for the GC.\nArrayList keeps an Object[] elementData and a size counter. When size reaches the capacity, it grows to about 1.5 times the old capacity (old + old >> 1) and copies. Growing by a factor rather than by one keeps the amortised cost of add at O(1). You can avoid repeated growth with new ArrayList<>(expectedSize) or ensureCapacity.'],
  ['t', 'Is array access bounds-checked even in JIT-compiled code? What does that cost?', 'Yes. Every array load and store is specified to check 0 <= index < length and throw ArrayIndexOutOfBoundsException otherwise; Java has no unchecked access like C. That is what makes memory corruption through arrays impossible in pure Java.\nThe JIT removes checks it can prove redundant (range check elimination): in for (int i = 0; i < a.length; i++) it knows i is in range, and it can hoist checks out of loops. So the cost in typical loops is close to zero, while unpredictable indexes still pay one compare-and-branch per access.'],
  ['t', 'What does a varargs parameter compile to, and what are its pitfalls?', 'A parameter int... xs is an int[] xs; the compiler packs the call’s arguments into a new array, passes an empty array for zero arguments, and passes an existing array through unchanged. Inside the method you use xs.length and xs[i].\nPitfalls: passing null makes xs null rather than empty; a varargs of Object... receiving an int[] gets one element (the array) rather than the ints; overloads with varargs are chosen last and can be ambiguous; and generic varargs (T...) create a generic array, which is why @SafeVarargs exists. Each call allocates a new array, which matters in hot paths.'],
  ['c', 'Array basics', 'Write class `Arr` with `static int[] reverse(int[] a)` returning a **new** reversed array (do not modify a), `static int last(int[] a, int fallback)` returning the last element or fallback when a is empty, and `static int[] append(int[] a, int x)` returning a new array one longer with x at the end.', `class Arr {
    static int[] reverse(int[] a) {
        for (int i = 0; i < a.length / 2; i++) { int t = a[i]; a[i] = a[a.length - 1 - i]; a[a.length - 1 - i] = t; }
        return a;
    }
    static int last(int[] a, int fallback) { return a[a.length - 1]; }
    static int[] append(int[] a, int x) { a[a.length - 1] = x; return a; }
}`, `int[] a = {1, 2, 3};
checkEq("[3, 2, 1]", Arrays.toString(Arr.reverse(a)), "reverse");
checkEq("[1, 2, 3]", Arrays.toString(a), "original untouched");
checkEq(3, Arr.last(a, -1), "last");
checkEq(-1, Arr.last(new int[0], -1), "empty fallback");
checkEq("[1, 2, 3, 4]", Arrays.toString(Arr.append(a, 4)), "append");
checkEq(3, a.length, "original length");
checkEq("[5]", Arrays.toString(Arr.append(new int[0], 5)), "append to empty");`, `class Arr {
    static int[] reverse(int[] a) {
        int[] r = new int[a.length];
        for (int i = 0; i < a.length; i++) r[i] = a[a.length - 1 - i];
        return r;
    }
    static int last(int[] a, int fallback) { return a.length == 0 ? fallback : a[a.length - 1]; }
    static int[] append(int[] a, int x) {
        int[] r = java.util.Arrays.copyOf(a, a.length + 1);
        r[a.length] = x;
        return r;
    }
}`],
  ['c', 'Deep copy', 'Write class `Copy` with `static int[][] deep(int[][] g)` returning a deep copy (new outer array and new rows; rows may have different lengths and a row may be null, which stays null) and `static boolean sameRows(int[][] a, int[][] b)` returning true if any row object is shared (same reference) between a and b at the same index.', `class Copy {
    static int[][] deep(int[][] g) { return g.clone(); }
    static boolean sameRows(int[][] a, int[][] b) { return false; }
}`, `int[][] g = {{1, 2}, {3}, null};
int[][] d = Copy.deep(g);
d[0][0] = 9;
checkEq(1, g[0][0], "rows not shared");
checkEq("[[9, 2], [3], null]", Arrays.deepToString(d), "content");
check(d != g, "new outer array");
check(!Copy.sameRows(g, d), "deep copy shares nothing");
check(Copy.sameRows(g, g.clone()), "shallow clone shares rows");`, `class Copy {
    static int[][] deep(int[][] g) {
        int[][] d = new int[g.length][];
        for (int i = 0; i < g.length; i++) d[i] = g[i] == null ? null : g[i].clone();
        return d;
    }
    static boolean sameRows(int[][] a, int[][] b) {
        for (int i = 0; i < Math.min(a.length, b.length); i++)
            if (a[i] != null && a[i] == b[i]) return true;
        return false;
    }
}`],
  ['c', 'Safe store', 'Write class `Store` with `static boolean tryStore(Object[] arr, int i, Object v)` that stores v at index i and returns true, or returns false (without throwing) when i is out of bounds or the array’s runtime component type cannot hold v. Use `arr.getClass().getComponentType()`.', `class Store {
    static boolean tryStore(Object[] arr, int i, Object v) {
        arr[i] = v;
        return true;
    }
}`, `Object[] s = new String[2];
check(Store.tryStore(s, 0, "a"), "string into String[]");
check(!Store.tryStore(s, 1, 42), "Integer into String[]");
check(!Store.tryStore(s, 2, "b"), "out of bounds");
check(!Store.tryStore(s, -1, "b"), "negative index");
check(Store.tryStore(s, 1, null), "null fits any reference array");
Object[] o = new Object[1];
check(Store.tryStore(o, 0, 42), "Integer into Object[]");
checkEq("[a, null]", Arrays.toString(s), "contents");`, `class Store {
    static boolean tryStore(Object[] arr, int i, Object v) {
        if (i < 0 || i >= arr.length) return false;
        if (v != null && !arr.getClass().getComponentType().isInstance(v)) return false;
        arr[i] = v;
        return true;
    }
}`],
],
'multidim-arrays': [
  ['m', 'What is an `int[][]` in Java?', ['A single block of rows × cols ints', 'A List of int arrays', 'A matrix class', 'An array whose elements are references to int[] rows'], 3, 'Java has only 1-D arrays; the element type can be an array type.'],
  ['m', 'How many objects does `new int[4][5]` allocate?', ['1', '4', '5', '20'], 2, 'One outer array plus four rows of five ints.'],
  ['m', 'Which creation expression does not compile?', ['new int[3][]', 'new int[3][4]', 'new int[][3]', 'new int[][] {{1}, {2, 3}}'], 2, 'The first dimension must be given; later ones may be omitted.'],
  ['m', 'After `int[][] g = new int[3][];`, what is `g[0]`?', ['An empty int[]', 'An int[3]', 'An int[0]', 'null'], 3, 'Only the outer array exists; rows are null until assigned.'],
  ['m', 'What does `g.length` give for `int[][] g = new int[2][7];`?', ['7', '14', '9', '2'], 3, 'g.length is the number of rows; g[r].length is the row length.'],
  ['m', 'What is the right inner loop bound for a possibly jagged array?', ['g[0].length', 'g.length', 'g[r].length', 'a constant COLS'], 2, 'Each row has its own length.'],
  ['m', 'A point (x, y) on a screen grid is stored as…', ['g[x][y]', 'g[x + y]', 'g[y][x]', 'g[x * y]'], 2, 'Rows are y, columns are x: g[row][col] = g[y][x].'],
  ['m', 'Why is row-major traversal faster than column-major for `int[][]`?', ['It does fewer additions', 'Column-major is not allowed', 'The JIT parallelises rows', 'Each row is contiguous, so sequential reads hit the cache'], 3, 'Column-major jumps between row objects on every step.'],
  ['m', 'What does `Arrays.fill(grid, new int[3])` do to `int[][] grid = new int[3][]`?', ['Stores the same row object in every slot', 'Creates three independent rows', 'Fills every cell with 3', 'Does not compile'], 0, 'fill stores one reference in every slot, so rows alias.'],
  ['m', 'Which helper prints the cells of `int[][] g`?', ['Arrays.toString(g)', 'g.toString()', 'Arrays.deepToString(g)', 'String.valueOf(g)'], 2, 'toString prints each row as [I@hash; deepToString recurses.'],
  ['m', 'What does `Arrays.equals(a, b)` return for two `int[][]` with equal contents but different row objects?', ['true', 'It throws', 'It does not compile', 'false'], 3, 'Rows are compared with identity equals; use deepEquals.'],
  ['m', 'What does `g.clone()` copy for an `int[][]`?', ['Only the row references', 'Every cell', 'Nothing', 'The first row deeply'], 0, 'It is a shallow copy of the outer array.'],
  ['m', 'Which property do all cells on the same main-direction diagonal share?', ['r + c', 'r * c', 'r - c', 'r % c'], 2, 'Main diagonals have constant r - c; anti-diagonals constant r + c.'],
  ['m', 'What is the flat index of (r, c) in a grid with `cols` columns stored as one `int[]`?', ['c * rows + r', 'r + c', 'r * c', 'r * cols + c'], 3, 'Row-major flattening; recover with idx / cols and idx % cols.'],
  ['m', 'Rotating a square matrix 90° clockwise in place can be done by…', ['Transposing, then reversing each row', 'Reversing rows only', 'Transposing twice', 'Reversing each column, then each row'], 0, 'Together they map (r, c) to (c, n - 1 - r).'],
  ['m', 'Why does an in-place transpose that loops `c` from 0 leave the matrix unchanged?', ['It never swaps', 'Java arrays are immutable', 'Each pair is swapped twice', 'It only swaps the diagonal'], 2, 'Start the inner loop at r + 1 to swap each pair once.'],
  ['m', 'What is the cheapest way to swap two rows of an `int[][]`?', ['Swap every cell', 'Use Arrays.sort', 'Clone both rows', 'Swap the two row references'], 3, 'Rows are objects; swapping references is O(1).'],
  ['m', 'What is the class name of `int[][]` at runtime?', ['[[I', 'int[][]', '[I', 'Array2D'], 0, 'One [ per dimension, then the element descriptor.'],
  ['m', 'Why does `g[nr][nc] == 1 && nr >= 0` risk an exception in neighbour code?', ['It does not', '&& evaluates right to left', 'The access runs before the bounds test', 'nr is final'], 2, 'Put the bounds test first; && short-circuits left to right.'],
  ['m', 'Which representation makes `clone()` a full deep copy of a grid of ints?', ['int[][]', 'List<List<Integer>>', 'Integer[][]', 'A flat int[] indexed r * cols + c'], 3, 'A flat primitive array is one object with no nested references.'],
  ['o', `int[][] g = new int[2][3];
g[1][2] = 5;
System.out.println(g.length + " " + g[0].length + " " + g[1][2] + g[0][0]);`, ['2 3 50', '3 2 50', '2 3 5', '2 3 55'], 0, 'String concatenation joins 5 and 0 after the first strings.'],
  ['o', `int[][] t = new int[3][];
t[0] = new int[1];
t[2] = new int[] {4, 5};
System.out.println((t[1] == null) + " " + t[2].length);`, ['false 2', 'true 2', 'true 0', 'NullPointerException'], 1, 'Row 1 was never allocated.'],
  ['o', `int[][] g = {{1, 2}, {3, 4, 5}};
int s = 0;
for (int[] row : g) for (int v : row) s += v;
System.out.println(s + " " + g[1].length);`, ['10 2', '15 3', '15 2', '6 3'], 1, 'for-each handles jagged rows: 1+2+3+4+5 = 15.'],
  ['o', `int[][] g = new int[2][];
Arrays.fill(g, new int[2]);
g[0][1] = 7;
System.out.println(g[1][1] + " " + (g[0] == g[1]));`, ['0 false', '7 true', '7 false', '0 true'], 1, 'Both slots reference the same row.'],
  ['o', `int[][] a = {{1, 2}, {3, 4}};
int[][] b = {{1, 2}, {3, 4}};
System.out.println(Arrays.equals(a, b) + " " + Arrays.deepEquals(a, b));`, ['true true', 'false true', 'false false', 'true false'], 1, 'Arrays.equals compares rows by identity.'],
  ['o', `int[][] a = {{1, 2}, {3, 4}};
int[][] b = a.clone();
b[0][0] = 9;
b[1] = new int[] {0};
System.out.println(Arrays.deepToString(a));`, ['[[1, 2], [3, 4]]', '[[9, 2], [3, 4]]', '[[9, 2], [0]]', '[[1, 2], [0]]'], 1, 'Row 0 is shared; replacing b[1] does not affect a.'],
  ['o', `int[][] g = {{1, 2, 3}, {4, 5, 6}};
StringBuilder sb = new StringBuilder();
for (int c = 0; c < 3; c++)
    for (int r = 0; r < 2; r++) sb.append(g[r][c]);
System.out.println(sb);`, ['123456', '142536', '415263', '654321'], 1, 'Column-major order visits each column top to bottom.'],
  ['o', `int[][] m = {{1, 2}, {3, 4}};
for (int r = 0; r < 2; r++)
    for (int c = 0; c < 2; c++) { int t = m[r][c]; m[r][c] = m[c][r]; m[c][r] = t; }
System.out.println(Arrays.deepToString(m));`, ['[[1, 3], [2, 4]]', '[[1, 2], [3, 4]]', '[[4, 3], [2, 1]]', '[[3, 1], [4, 2]]'], 1, 'Swapping every pair twice restores the original.'],
  ['o', `int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int d = 0, a = 0;
for (int i = 0; i < 3; i++) { d += m[i][i]; a += m[i][2 - i]; }
System.out.println(d + " " + a);`, ['15 15', '15 12', '12 15', '45 45'], 0, '1+5+9 and 3+5+7 both equal 15.'],
  ['o', `int cols = 4;
int idx = 2 * cols + 3;
System.out.println(idx + " " + idx / cols + " " + idx % cols);`, ['11 2 3', '10 2 2', '11 3 2', '14 3 2'], 0, 'Flat index r * cols + c, then back with / and %.'],
  ['o', `int[][] g = {{1, 2, 3}};
try {
    System.out.println(g[0][3]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("row " + g.length + ", cols " + g[0].length);
}`, ['3', 'row 1, cols 3', 'row 3, cols 1', '0'], 1, 'Valid column indexes are 0..2.'],
  ['o', `int[][][] cube = new int[2][3][4];
System.out.println(cube.length + " " + cube[0].length + " " + cube[0][0].length + " " + cube[1][2][3]);`, ['2 3 4 0', '4 3 2 0', '24 0 0 0', '2 3 4 24'], 0, 'Each level has its own length; cells default to 0.'],
  ['t', 'Explain how `new int[2][3]` is represented in memory and what that implies.', 'It is three heap objects: an outer array of class [[I with length 2 whose slots hold references, and two int[] rows of length 3 holding the ints. g[r][c] loads the row reference, then indexes into the row, with a bounds check at each level.\nConsequences: rows need not be adjacent in memory; rows can be null, replaced, shared or of different lengths; g.length and g[r].length are separate; clone() copies only the outer array; and printing or comparing needs deepToString and deepEquals.'],
  ['t', 'What is a jagged array, and when is it the right choice?', 'A jagged array is an array of arrays whose rows have different lengths, created with new int[n][] and then a separate new int[len] per row. It is possible because each row is an independent array object.\nIt fits naturally ragged data: Pascal’s triangle, an adjacency list with one int[] of neighbours per vertex, a lower-triangular distance matrix, or per-day lists of different sizes. It saves memory compared with padding to the longest row. Loops must use g[r].length and handle rows that may still be null.'],
  ['t', 'Why does traversal order matter for performance on large 2-D arrays?', 'Each row’s ints are contiguous, so row-major order (last index fastest) reads memory sequentially: one 64-byte cache line serves 16 ints and the prefetcher streams the next lines. Column-major order touches a different row object on every step, which means a new cache line (and often a cache miss) per element, plus reloading the row reference.\nOn grids larger than the cache, column-major can be several times slower for the same arithmetic. Fix it by swapping the loops, by transposing once, or by reordering matrix multiplication loops to i-k-j.'],
  ['t', 'How do you deep-copy, print and compare 2-D arrays correctly?', 'clone(), Arrays.copyOf and System.arraycopy are shallow: the copy shares the row objects, so writing a cell through the copy changes the original. Deep-copy by creating a new outer array and cloning each row (Arrays.stream(g).map(int[]::clone).toArray(int[][]::new)), and recurse further for deeper nesting or mutable objects.\nPrinting with Arrays.toString shows the rows’ identity strings, and Arrays.equals compares rows by identity. Use Arrays.deepToString and Arrays.deepEquals (and deepHashCode), which recurse into nested arrays.'],
  ['t', 'Walk through rotating an n × n matrix 90° clockwise in place.', 'The target mapping is (r, c) → (c, n - 1 - r). Do it in two passes: transpose across the main diagonal by swapping g[r][c] with g[c][r] for c > r only, then reverse each row by swapping g[r][i] with g[r][n - 1 - i]. Transposing gives (c, r) and the reversal maps column r to n - 1 - r.\nBoth passes are O(n²) time with O(1) extra space. Counter-clockwise is transpose plus reversing the order of the rows. An alternative is rotating four cells at a time layer by layer, which is harder to get right under pressure.'],
  ['t', 'How do you visit the neighbours of a cell safely in grid problems?', 'Keep direction arrays such as dr = {-1, 1, 0, 0} and dc = {0, 0, -1, 1} (or all eight combinations of -1..1 except 0,0), compute nr = r + dr[k] and nc = c + dc[k], and test 0 <= nr < rows and 0 <= nc < cols before touching g[nr][nc]. Because && short-circuits, putting the bounds test first means the access never runs with a bad index.\nThis removes eight hand-written cases and their off-by-one bugs. For BFS or DFS add a visited array (or mark cells in place) so cells are not revisited.'],
  ['t', 'Compare `int[][]`, a flat `int[]` and `List<List<Integer>>` for storing a grid.', 'int[][] is the readable default: natural indexing, jagged rows allowed, no boxing, but rows + 1 objects and shallow copies by default. A flat int[rows * cols] is one contiguous object, so it is the fastest to traverse, allocate and copy (clone is a full copy); the price is manual r * cols + c arithmetic and no jagged rows.\nList<List<Integer>> grows and has content equals/toString, so it suits APIs and results of unknown size, but every cell is boxed and every access is two method calls. For very sparse grids a Map keyed by the coordinate uses memory only for occupied cells.'],
  ['t', 'How do diagonal identities like `r - c` help in N-queens or tic-tac-toe?', 'All cells on one main-direction diagonal share the same r - c (from -(n-1) to n-1), and all cells on one anti-diagonal share the same r + c (from 0 to 2n-2). So you can index boolean[2n - 1] arrays with r - c + n - 1 and r + c to know in O(1) whether a diagonal is already used.\nIn N-queens that replaces scanning the board for attacks with three lookups (column, diagonal, anti-diagonal). In tic-tac-toe or Connect Four you can keep counters per row, column and diagonal and detect a win in O(1) after each move.'],
  ['t', 'Does Java have true multi-dimensional arrays? How would you explain the difference to a C or C# programmer?', 'No. The JVM has only one-dimensional arrays, but the element type of an array may itself be an array type, so int[][] is an array of int[]. The JVM has a multianewarray instruction that allocates the nested structure in one go, but the result is still separate row objects.\nC lays out int[3][4] as one contiguous block, and C# has rectangular int[,] arrays as well as jagged int[][]. In Java the rows are separately allocated, may be jagged or null, and are not guaranteed to be adjacent. Code that needs one contiguous block uses a flat int[] with computed indexes.'],
  ['t', 'What bugs does `Arrays.fill(grid, row)` or `Collections.nCopies(n, list)` cause, and how do you avoid them?', 'Both put the same object reference into every slot. With Arrays.fill(grid, new int[3]), all rows are one array, so setting grid[0][1] = 7 also makes grid[1][1] and grid[2][1] equal 7; nCopies(n, new ArrayList<>()) likewise gives one shared list n times.\nThe fix is to create a new object per slot: for (int r = 0; r < n; r++) grid[r] = new int[cols]; or Arrays.setAll(grid, r -> new int[cols]); or new int[rows][cols] in the first place. Watch for the same bug in Python ([[0] * n] * m), which interviewers like to compare.'],
  ['c', 'Matrix ops', 'Write class `Mat` with `static int[][] transpose(int[][] g)` (rectangular m × n input, returns a new n × m array; an empty input returns `new int[0][0]`) and `static void rotateClockwise(int[][] g)` rotating a square matrix 90° clockwise **in place**.', `class Mat {
    static int[][] transpose(int[][] g) {
        int[][] t = new int[g.length][g.length];
        for (int r = 0; r < g.length; r++)
            for (int c = 0; c < g.length; c++) t[r][c] = g[c][r];
        return t;
    }
    static void rotateClockwise(int[][] g) {
        int n = g.length;
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++) { int t = g[r][c]; g[r][c] = g[c][r]; g[c][r] = t; }
    }
}`, `checkEq("[[1, 4], [2, 5], [3, 6]]", Arrays.deepToString(Mat.transpose(new int[][] {{1, 2, 3}, {4, 5, 6}})), "2x3");
checkEq("[[1]]", Arrays.deepToString(Mat.transpose(new int[][] {{1}})), "1x1");
checkEq(0, Mat.transpose(new int[0][0]).length, "empty");
int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
Mat.rotateClockwise(m);
checkEq("[[7, 4, 1], [8, 5, 2], [9, 6, 3]]", Arrays.deepToString(m), "3x3 rotate");
int[][] k = {{1, 2}, {3, 4}};
Mat.rotateClockwise(k);
checkEq("[[3, 1], [4, 2]]", Arrays.deepToString(k), "2x2 rotate");`, `class Mat {
    static int[][] transpose(int[][] g) {
        if (g.length == 0) return new int[0][0];
        int rows = g.length, cols = g[0].length;
        int[][] t = new int[cols][rows];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) t[c][r] = g[r][c];
        return t;
    }
    static void rotateClockwise(int[][] g) {
        int n = g.length;
        for (int r = 0; r < n; r++)
            for (int c = r + 1; c < n; c++) { int t = g[r][c]; g[r][c] = g[c][r]; g[c][r] = t; }
        for (int[] row : g)
            for (int i = 0, j = n - 1; i < j; i++, j--) { int t = row[i]; row[i] = row[j]; row[j] = t; }
    }
}`],
  ['c', 'Spiral order', 'Write class `Spiral` with `static java.util.List<Integer> order(int[][] g)` returning the elements of a rectangular matrix in clockwise spiral order starting at the top-left (empty list for an empty matrix).', `class Spiral {
    static java.util.List<Integer> order(int[][] g) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        for (int[] row : g) for (int v : row) out.add(v);
        return out;
    }
}`, `checkEq("[1, 2, 3, 6, 9, 8, 7, 4, 5]", Spiral.order(new int[][] {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}).toString(), "3x3");
checkEq("[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]", Spiral.order(new int[][] {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}}).toString(), "3x4");
checkEq("[1, 2, 3]", Spiral.order(new int[][] {{1, 2, 3}}).toString(), "one row");
checkEq("[1, 2, 3]", Spiral.order(new int[][] {{1}, {2}, {3}}).toString(), "one column");
checkEq("[]", Spiral.order(new int[0][0]).toString(), "empty");`, `class Spiral {
    static java.util.List<Integer> order(int[][] g) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        if (g.length == 0) return out;
        int top = 0, bottom = g.length - 1, left = 0, right = g[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out.add(g[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) out.add(g[r][right]);
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) out.add(g[bottom][c]); bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) out.add(g[r][left]); left++; }
        }
        return out;
    }
}`],
  ['c', 'Count islands', 'Write class `Islands` with `static int count(int[][] g)` returning the number of 4-connected groups of 1s in a grid of 0s and 1s (do not modify the input; use a visited array and direction arrays).', `class Islands {
    static int count(int[][] g) {
        int n = 0;
        for (int[] row : g) for (int v : row) if (v == 1) n++;
        return n;
    }
}`, `int[][] g = {{1, 1, 0, 0}, {0, 1, 0, 1}, {1, 0, 0, 1}, {0, 0, 1, 1}};
checkEq(3, Islands.count(g), "three islands");
checkEq("[[1, 1, 0, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1]]", Arrays.deepToString(g), "input untouched");
checkEq(0, Islands.count(new int[][] {{0, 0}}), "none");
checkEq(1, Islands.count(new int[][] {{1, 1}, {1, 1}}), "one block");
checkEq(2, Islands.count(new int[][] {{1, 0}, {0, 1}}), "diagonal is not connected");
checkEq(0, Islands.count(new int[0][0]), "empty");`, `class Islands {
    static final int[] DR = {-1, 1, 0, 0}, DC = {0, 0, -1, 1};
    static int count(int[][] g) {
        if (g.length == 0) return 0;
        boolean[][] seen = new boolean[g.length][g[0].length];
        int n = 0;
        for (int r = 0; r < g.length; r++)
            for (int c = 0; c < g[r].length; c++)
                if (g[r][c] == 1 && !seen[r][c]) { n++; fill(g, seen, r, c); }
        return n;
    }
    static void fill(int[][] g, boolean[][] seen, int r, int c) {
        java.util.ArrayDeque<int[]> stack = new java.util.ArrayDeque<>();
        stack.push(new int[] {r, c});
        seen[r][c] = true;
        while (!stack.isEmpty()) {
            int[] p = stack.pop();
            for (int k = 0; k < 4; k++) {
                int nr = p[0] + DR[k], nc = p[1] + DC[k];
                if (nr >= 0 && nr < g.length && nc >= 0 && nc < g[nr].length && g[nr][nc] == 1 && !seen[nr][nc]) {
                    seen[nr][nc] = true;
                    stack.push(new int[] {nr, nc});
                }
            }
        }
    }
}`],
],
'arrays-utility': [
  ['m', 'Which algorithm does `Arrays.sort(int[])` use?', ['TimSort', 'Merge sort', 'Dual-pivot quicksort (with fallbacks)', 'Bubble sort'], 2, 'Primitive sorts use Yaroslavskiy’s dual-pivot quicksort since Java 7.'],
  ['m', 'Which algorithm does `Arrays.sort(String[])` use?', ['Dual-pivot quicksort', 'Heap sort', 'Radix sort', 'TimSort'], 3, 'Object sorts use TimSort, a stable adaptive merge sort.'],
  ['m', 'Why does stability not matter for `int[]` sorting?', ['ints are always unique', 'int sorting is stable anyway', 'It does matter', 'Equal ints are indistinguishable'], 3, 'Stability only matters when equal keys carry other data.'],
  ['m', 'What does a stable sort guarantee?', ['O(n log n) worst case', 'No extra memory', 'The array is not modified', 'Equal elements keep their original relative order'], 3, 'That is what lets you sort by a secondary key, then a primary key.'],
  ['m', 'In `Arrays.sort(a, 2, 5)`, which indexes are sorted?', ['2..4', '2..5', '3..5', '0..5'], 0, 'toIndex is exclusive.'],
  ['m', 'Why is `(a, b) -> a - b` a dangerous comparator for ints?', ['It is slow', 'It sorts descending', 'Lambdas cannot be comparators', 'Subtraction can overflow and flip the sign'], 3, 'Use Integer.compare(a, b) or Comparator.comparingInt.'],
  ['m', 'How do you sort an `int[]` in descending order without boxing?', ['Sort ascending, then reverse in place', 'Arrays.sort(a, Collections.reverseOrder())', 'Arrays.sortDescending(a)', 'It is impossible'], 0, 'Comparator overloads exist only for object arrays.'],
  ['m', 'What does `binarySearch` return on an unsorted array?', ['It throws IllegalStateException', 'It sorts first', 'An undefined, possibly wrong result', 'Always -1'], 2, 'The precondition is not checked.'],
  ['m', 'For a missing key, what does `binarySearch` return?', ['-1 always', 'insertionPoint', 'Integer.MIN_VALUE', '-(insertionPoint) - 1'], 3, 'The - 1 keeps "insert at 0" distinct from a hit at 0.'],
  ['m', 'With duplicates, which index does `binarySearch` return for a present key?', ['The first one', 'The last one', 'Any one of them (unspecified)', 'The middle one'], 2, 'For first occurrence, write your own lower-bound search.'],
  ['m', 'What does `Arrays.fill(rows, new int[3])` do for an `int[][] rows`?', ['Stores one shared row in every slot', 'Creates a new row per slot', 'Fills every int with 3', 'Throws'], 0, 'fill stores the same reference; use setAll(rows, r -> new int[3]).'],
  ['m', 'What does `Arrays.copyOf(new int[] {1, 2}, 4)` return?', ['[1, 2]', '[1, 2, 1, 2]', 'It throws', '[1, 2, 0, 0]'], 3, 'A longer copy pads with default values.'],
  ['m', 'What is special about `System.arraycopy` with overlapping ranges in one array?', ['It throws', 'It corrupts data', 'It copies as if through a temporary buffer, so it is correct', 'It only works left to right'], 2, 'That is why it is used to shift elements for insert/delete.'],
  ['m', 'What does `Arrays.mismatch(a, b)` return when the arrays are equal?', ['0', 'a.length', '-1', 'Integer.MAX_VALUE'], 2, 'Otherwise the first differing index, or the shorter length for a prefix.'],
  ['m', 'Which Java version added `Arrays.compare` and `Arrays.mismatch`?', ['5', '8', '9', '17'], 2, 'Java 9 added them along with range equals.'],
  ['m', 'What is the runtime class of `Arrays.asList("a")`?', ['java.util.Arrays$ArrayList', 'java.util.ArrayList', 'java.util.ImmutableCollections$List12', 'java.util.LinkedList'], 0, 'A private fixed-size view class inside Arrays.'],
  ['m', 'Which operation is allowed on `Arrays.asList(arr)`?', ['add', 'remove', 'set', 'clear'], 2, 'set writes through to the array; structural changes throw.'],
  ['m', 'How many elements does `Arrays.asList(new int[] {1, 2, 3})` have?', ['3', '0', 'Compile error', '1'], 3, 'T cannot be int, so the int[] itself is the single element.'],
  ['m', 'Which call gives a typed `String[]` from a `Stream<String>`?', ['stream.toArray(String[]::new)', 'stream.toArray()', '(String[]) stream.toArray()', 'stream.collect(toArray())'], 0, 'The no-arg version returns Object[]; casting it throws.'],
  ['m', 'When does `Arrays.parallelSort` fall back to sequential sorting?', ['Never', 'For object arrays', 'On single-core machines only', 'For arrays below 8,192 elements'], 3, 'The granularity threshold is 1 << 13.'],
  ['o', `int[] a = {4, 2, 5, 1};
Arrays.sort(a, 1, 3);
System.out.println(Arrays.toString(a));`, ['[1, 2, 4, 5]', '[4, 2, 5, 1]', '[4, 1, 2, 5]', '[2, 4, 5, 1]'], 1, 'Indexes 1 and 2 hold 2 and 5, already in order.'],
  ['o', `int[] a = {10, 20, 30, 40};
System.out.println(Arrays.binarySearch(a, 40) + " " + Arrays.binarySearch(a, 35) + " " + Arrays.binarySearch(a, 50));`, ['3 -4 -5', '3 -3 -4', '4 -4 -5', '3 -1 -1'], 0, '35 inserts at 3 → -4; 50 inserts at 4 → -5.'],
  ['o', `String[] w = {"bb", "a", "ccc", "dd"};
Arrays.sort(w, Comparator.comparing(String::length));
System.out.println(String.join(",", w));`, ['a,bb,dd,ccc', 'a,dd,bb,ccc', 'ccc,bb,dd,a', 'a,bb,ccc,dd'], 0, 'TimSort is stable: bb stays before dd.'],
  ['o', `String[] w = {"banana", "Cherry", "apple"};
Arrays.sort(w);
System.out.println(w[0]);`, ['apple', 'banana', 'Cherry', 'Compile error'], 2, 'Uppercase letters have lower code units than lowercase.'],
  ['o', `int[] a = new int[5];
Arrays.fill(a, 1, 4, 9);
System.out.println(Arrays.toString(a));`, ['[9, 9, 9, 9, 9]', '[0, 9, 9, 9, 0]', '[0, 9, 9, 9, 9]', '[9, 9, 9, 0, 0]'], 1, 'Range fill from 1 inclusive to 4 exclusive.'],
  ['o', `int[] a = new int[4];
Arrays.setAll(a, i -> i * 10 + 1);
System.out.println(Arrays.toString(Arrays.copyOfRange(a, 2, 6)));`, ['[21, 31]', '[21, 31, 0, 0]', 'ArrayIndexOutOfBoundsException', '[11, 21, 31]'], 1, 'copyOfRange may run past the end and pads with zeros.'],
  ['o', `int[] a = {1, 2, 3, 4, 5};
System.arraycopy(a, 0, a, 1, 4);
System.out.println(Arrays.toString(a));`, ['[1, 1, 1, 1, 1]', '[1, 1, 2, 3, 4]', '[2, 3, 4, 5, 5]', '[1, 2, 3, 4, 5]'], 1, 'Overlap is handled as if through a temporary copy.'],
  ['o', `String[] arr = {"x", "y"};
List<String> l = Arrays.asList(arr);
arr[1] = "z";
l.set(0, "w");
System.out.println(l + " " + Arrays.toString(arr));`, ['[x, z] [w, y]', '[w, z] [w, z]', '[x, y] [x, z]', '[w, y] [x, z]'], 1, 'The list is a view: changes go both ways.'],
  ['o', `List<Integer> l = Arrays.asList(3, 1, 2);
try {
    l.remove(0);
    System.out.println(l);
} catch (UnsupportedOperationException e) {
    Collections.sort(l);
    System.out.println("UOE " + l);
}`, ['[1, 2]', 'UOE [1, 2, 3]', 'UOE [3, 1, 2]', '[3, 1, 2]'], 1, 'remove is structural and throws; sort only sets elements, which is allowed.'],
  ['o', `int[] ints = {1, 2, 3};
System.out.println(Arrays.asList(ints).size() + " " + Arrays.asList(ints).contains(1) + " " + List.of(1, 2, 3).contains(1));`, ['3 true true', '1 false true', '1 true true', 'Compile error'], 1, 'The list holds one int[] element, so it does not contain the Integer 1.'],
  ['o', `int[] a = {1, 2, 3};
int[] b = {1, 2, 4, 0};
System.out.println(Arrays.mismatch(a, b) + " " + Integer.signum(Arrays.compare(a, b)) + " " + Arrays.mismatch(a, a.clone()));`, ['2 -1 -1', '2 1 -1', '3 -1 0', '2 -1 3'], 0, 'First difference at 2 (3 < 4), so a sorts first; equal arrays give -1.'],
  ['o', `Integer[] boxed = {1, 2, 3};
Collections.reverse(Arrays.asList(boxed));
System.out.println(Arrays.toString(boxed));`, ['[1, 2, 3]', '[3, 2, 1]', 'UnsupportedOperationException', 'Compile error'], 1, 'reverse uses set, which writes through to the array.'],
  ['t', 'Why does Java sort primitives and objects with different algorithms?', 'For primitives (int[], double[] …) the JDK uses dual-pivot quicksort: it is in place, very fast in practice because of cache-friendly partitioning, and stability is irrelevant because equal primitives cannot be told apart. Since Java 14 it falls back to heap sort to guarantee O(n log n) in adversarial cases.\nFor objects it uses TimSort, which is stable and adaptive: equal elements keep their order (so you can sort by several keys in sequence), and partially sorted real-world data sorts in near-linear time. Its cost is up to n/2 extra references of memory, acceptable for object arrays where each element is already a reference.'],
  ['t', 'Explain `binarySearch`’s return value for a missing key and how you use it.', 'For an absent key it returns -(insertionPoint) - 1, where insertionPoint is the index of the first element greater than the key (or the length if all are smaller). The extra - 1 makes every miss negative, even when the insertion point is 0. Recover the insertion point with -(r + 1) or ~r.\nThat lets one call serve both purposes: if r >= 0 the key is at r; otherwise insert at -(r + 1) to keep the array sorted (with System.arraycopy to open the gap), or use it to find the floor/ceiling element. It requires a sorted array, and with duplicates the returned index is not necessarily the first occurrence.'],
  ['t', 'Compare `Arrays.asList`, `new ArrayList<>(Arrays.asList(...))` and `List.of`.', 'Arrays.asList returns a fixed-size view backed by the array: O(1), no copy, set writes into the array and array writes show in the list, add/remove throw UnsupportedOperationException, nulls are allowed. new ArrayList<>(Arrays.asList(a)) copies into an independent, growable list.\nList.of (Java 9) copies into an unmodifiable list: set, add and remove throw, and null elements (and even contains(null)) throw NullPointerException. All three take varargs of a reference type, so a primitive int[] becomes a single element. Choose by need: a view, a mutable copy, or an immutable value.'],
  ['t', 'What goes wrong with `Arrays.asList(intArray)` and how do you convert primitives to a list?', 'asList is declared <T> List<T> asList(T... a). Type parameters cannot be primitive, so for an int[] argument the compiler infers T = int[] and wraps the whole array as one varargs element. The result is a List<int[]> of size 1, contains(1) is false, and no compile error warns you.\nConvert explicitly instead: Arrays.stream(ints).boxed().toList() (Java 16) or .collect(Collectors.toList()) for a mutable list, or keep an Integer[] from the start. The same trap affects List.of(ints) and Stream.of(ints).'],
  ['t', 'When would you use `fill`, `setAll` and a stream to initialise an array?', 'Arrays.fill(a, v) is for one constant everywhere, such as a distance table set to Integer.MAX_VALUE or a DP row set to -1; with object arrays it stores one shared reference, fine only for immutable values. Arrays.setAll(a, i -> f(i)) computes each slot from its index and is the right way to create independent mutable objects per slot (setAll(grid, r -> new int[cols])).\nStreams (IntStream.range(0, n).map(…).toArray()) are convenient when the array does not exist yet or the values come from a pipeline with filters, at the cost of a little overhead.'],
  ['t', 'How do `Arrays.copyOf`, `copyOfRange` and `System.arraycopy` differ, and how does ArrayList use them?', 'copyOf(a, len) allocates a new array of the given length, truncating or padding with defaults; copyOfRange(a, from, to) allocates a slice, padding if to passes the end. Both preserve the runtime component type. System.arraycopy copies a range into an existing array, handles overlapping ranges in the same array, and throws on bad indexes or incompatible types. All three are shallow.\nArrayList grows with Arrays.copyOf to about 1.5 × capacity, and add(index, x) / remove(index) shift the tail with System.arraycopy, which is why those operations are O(n).'],
  ['t', 'How should a class with an array field implement equals and hashCode? Do records help?', 'Use the content helpers: Arrays.equals(this.data, other.data) and Arrays.hashCode(data) (deepEquals/deepHashCode for nested arrays), because the array’s own equals and hashCode are identity-based. Also copy the array defensively in the constructor and accessor if the class should be immutable.\nRecords do not help automatically: the generated equals uses Objects.equals for reference components, which for arrays is identity, so two records with equal-content arrays are not equal. Override equals, hashCode and toString in the record, or use a List component instead of an array.'],
  ['t', 'What do `Arrays.compare` and `Arrays.mismatch` do, and where are they useful?', 'Both were added in Java 9. compare(a, b) orders arrays lexicographically: the first differing element decides, and if one array is a prefix of the other, the shorter one is smaller. It returns a compareTo-style int, so Arrays::compare is a ready-made Comparator<int[]>.\nmismatch(a, b) returns the first index where they differ, the shorter length for a proper prefix, or -1 if equal. Uses: sorting lists of int[] (version numbers, coordinates), longest common prefix of byte arrays, fast equality checks on large buffers. Both are intrinsified with vector instructions, so they beat hand loops.'],
  ['t', 'Is `Arrays.parallelSort` always faster than `Arrays.sort`?', 'No. For arrays below 8,192 elements it just calls the sequential sort. Above that it splits the work across the ForkJoinPool common pool and merges, which can be several times faster on millions of elements with idle cores.\nOn a loaded server the cores are busy, the common pool is shared with parallel streams and CompletableFuture defaults, and the merging needs extra memory, so gains shrink or turn negative. For typical request-sized data use sort; switch to parallelSort only for large batch work after measuring with JMH.'],
  ['t', 'How do you sort objects by several keys with the `Arrays` and `Comparator` APIs?', 'Build one comparator with Comparator.comparing(keyExtractor) followed by .thenComparing(…), using comparingInt/comparingDouble for primitives to avoid boxing and .reversed() or Comparator.reverseOrder() where a key should descend, plus nullsFirst/nullsLast for nullable keys. Then call Arrays.sort(arr, cmp) or list.sort(cmp).\nBecause object sorting is stable (TimSort), the older technique also works: sort by the least significant key first, then by more significant keys. Never compare ints with subtraction, which overflows; Integer.compare is safe.'],
  ['c', 'Sorted insert', 'Write class `SortedInts` with `static int[] insert(int[] sorted, int x)` returning a new sorted array with x inserted (use `Arrays.binarySearch` and `System.arraycopy`; a duplicate may go anywhere among equals) and `static int lowerBound(int[] sorted, int x)` returning the first index whose element is >= x (sorted.length if none), which must be the first occurrence even with duplicates.', `class SortedInts {
    static int[] insert(int[] sorted, int x) {
        int[] r = java.util.Arrays.copyOf(sorted, sorted.length + 1);
        r[sorted.length] = x;
        return r;
    }
    static int lowerBound(int[] sorted, int x) {
        int i = java.util.Arrays.binarySearch(sorted, x);
        return i;
    }
}`, `checkEq("[1, 3, 5, 7]", Arrays.toString(SortedInts.insert(new int[] {1, 3, 7}, 5)), "middle");
checkEq("[0, 1, 3]", Arrays.toString(SortedInts.insert(new int[] {1, 3}, 0)), "front");
checkEq("[1, 3, 9]", Arrays.toString(SortedInts.insert(new int[] {1, 3}, 9)), "end");
checkEq("[4]", Arrays.toString(SortedInts.insert(new int[0], 4)), "empty");
int[] d = {1, 2, 2, 2, 5};
checkEq(1, SortedInts.lowerBound(d, 2), "first 2");
checkEq(4, SortedInts.lowerBound(d, 3), "between");
checkEq(0, SortedInts.lowerBound(d, -9), "before all");
checkEq(5, SortedInts.lowerBound(d, 6), "after all");`, `class SortedInts {
    static int[] insert(int[] sorted, int x) {
        int i = java.util.Arrays.binarySearch(sorted, x);
        int at = i >= 0 ? i : -(i + 1);
        int[] r = new int[sorted.length + 1];
        System.arraycopy(sorted, 0, r, 0, at);
        r[at] = x;
        System.arraycopy(sorted, at, r, at + 1, sorted.length - at);
        return r;
    }
    static int lowerBound(int[] sorted, int x) {
        int lo = 0, hi = sorted.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (sorted[mid] < x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
}`],
  ['c', 'People sort', 'Write class `Sorts` with `static String[] byLengthThenAlpha(String[] words)` returning a **new** array sorted by length ascending, then alphabetically ignoring case (input unchanged), and `static int[] descending(int[] a)` returning a new array sorted from largest to smallest (input unchanged; must handle Integer.MIN_VALUE and MAX_VALUE).', `class Sorts {
    static String[] byLengthThenAlpha(String[] words) {
        java.util.Arrays.sort(words);
        return words;
    }
    static int[] descending(int[] a) {
        Integer[] b = java.util.Arrays.stream(a).boxed().toArray(Integer[]::new);
        java.util.Arrays.sort(b, (x, y) -> y - x);
        return java.util.Arrays.stream(b).mapToInt(Integer::intValue).toArray();
    }
}`, `String[] w = {"pear", "Fig", "apple", "kiwi", "date"};
checkEq("[Fig, date, kiwi, pear, apple]", Arrays.toString(Sorts.byLengthThenAlpha(w)), "length then alpha");
checkEq("[pear, Fig, apple, kiwi, date]", Arrays.toString(w), "input unchanged");
int[] a = {3, Integer.MIN_VALUE, 7, Integer.MAX_VALUE, -1};
checkEq("[2147483647, 7, 3, -1, -2147483648]", Arrays.toString(Sorts.descending(a)), "descending with extremes");
checkEq(3, a[0], "input ints unchanged");
checkEq("[]", Arrays.toString(Sorts.descending(new int[0])), "empty");`, `class Sorts {
    static String[] byLengthThenAlpha(String[] words) {
        String[] r = words.clone();
        java.util.Arrays.sort(r, java.util.Comparator.comparingInt(String::length).thenComparing(String.CASE_INSENSITIVE_ORDER));
        return r;
    }
    static int[] descending(int[] a) {
        int[] r = a.clone();
        java.util.Arrays.sort(r);
        for (int i = 0, j = r.length - 1; i < j; i++, j--) { int t = r[i]; r[i] = r[j]; r[j] = t; }
        return r;
    }
}`],
  ['c', 'Boxed list', 'Write class `Lists` with `static java.util.List<Integer> toList(int[] a)` returning a mutable `ArrayList` of the values (not a one-element list), and `static int[] toArray(java.util.List<Integer> xs)` returning an int[] (throw `NullPointerException` if an element is null, which happens naturally on unboxing).', `class Lists {
    static java.util.List<Integer> toList(int[] a) {
        java.util.List<Integer> l = new java.util.ArrayList<>();
        return l;
    }
    static int[] toArray(java.util.List<Integer> xs) {
        return new int[xs.size()];
    }
}`, `java.util.List<Integer> l = Lists.toList(new int[] {4, 5, 6});
checkEq("[4, 5, 6]", l.toString(), "values");
l.add(7);
checkEq(4, l.size(), "mutable");
checkEq("[1, 2]", Arrays.toString(Lists.toArray(List.of(1, 2))), "back to int[]");
checkEq("[]", Arrays.toString(Lists.toArray(new ArrayList<>())), "empty");
boolean npe = false;
try { Lists.toArray(Arrays.asList(1, null)); } catch (NullPointerException e) { npe = true; }
check(npe, "null element throws NPE");`, `class Lists {
    static java.util.List<Integer> toList(int[] a) {
        return java.util.Arrays.stream(a).boxed().collect(java.util.stream.Collectors.toCollection(java.util.ArrayList::new));
    }
    static int[] toArray(java.util.List<Integer> xs) {
        return xs.stream().mapToInt(Integer::intValue).toArray();
    }
}`],
],
'string-immutability': [
  ['m', 'What does `s.toUpperCase();` (result unused) do to `s`?', ['Changes s to upper case', 'Throws', 'Changes the pooled literal', 'Nothing: it returns a new string that is discarded'], 3, 'Strings are immutable; assign the result.'],
  ['m', 'Since Java 9, what array does a String store its characters in?', ['char[]', 'int[] of code points', 'A StringBuilder', 'byte[] with a coder (LATIN1 or UTF16)'], 3, 'JEP 254 compact strings.'],
  ['m', 'Why is `String` declared `final`?', ['For speed only', 'Because it is in java.lang', 'So no subclass can add mutable state or override behaviour', 'Interfaces require it'], 2, 'A subclass could break immutability and equality.'],
  ['m', 'When is a String’s hash code computed?', ['In the constructor', 'Every time', 'At class loading', 'Lazily on the first hashCode() call, then cached'], 3, 'Caching is safe because the content cannot change.'],
  ['m', 'Which is NOT a reason for String immutability?', ['String pooling', 'Hash caching', 'Faster concatenation in loops', 'Thread safety'], 2, 'Immutability makes repeated concatenation slower, not faster.'],
  ['m', 'Where has the string pool lived since Java 7?', ['PermGen', 'Metaspace', 'The heap', 'The code cache'], 2, 'Moved out of PermGen to the regular heap in Java 7.'],
  ['m', 'What is `"java" == "java"` (two literals, possibly in different classes)?', ['true', 'false', 'Depends on the class loader', 'Compile error'], 0, 'Literals are interned in one JVM-wide pool.'],
  ['m', 'What is `new String("java") == "java"`?', ['true', 'Compile error', 'false', 'Random'], 2, 'new always creates a distinct object.'],
  ['m', 'How many String objects does `String s = new String("hi");` create?', ['Always 1', 'Always 3', '0', '1 or 2 (the pooled literal if new, plus the new object)'], 3, 'The literal may already be in the pool.'],
  ['m', 'Which expression is a compile-time constant?', ['s + "x" (s a non-final String)', 'getName() + "x"', '"a" + "b"', 'new String("ab")'], 2, 'Only literals and constant variables combine into constants.'],
  ['m', 'Given `final String a = "x";`, is `(a + "y") == "xy"`?', ['true', 'false', 'Compile error', 'Depends on JIT'], 0, 'a is a constant variable, so the expression is folded and pooled.'],
  ['m', 'What does `s.intern()` return?', ['A copy of s', 'The hash code', 'Always s', 'The pooled string with equal contents (adding s if absent)'], 3, 'After interning, == works against literals.'],
  ['m', 'Which comparison is correct for strings from user input?', ['input == "yes"', 'input.hashCode() == "yes".hashCode()', '"yes".equals(input)', 'input.compareTo("yes") == 1'], 2, 'equals compares characters and the literal-first form is null-safe.'],
  ['m', 'How does a `switch` on a String compare cases?', ['With ==', 'With compareTo', 'With intern()', 'With hashCode() then equals()'], 3, 'So it is correct for runtime strings.'],
  ['m', 'Why are passwords often kept in `char[]` instead of `String`?', ['char[] is faster', 'Strings cannot hold symbols', 'A char[] can be overwritten after use; a String lingers until GC', 'char[] is encrypted'], 2, 'Immutable strings cannot be wiped.'],
  ['m', 'What does G1 string deduplication merge?', ['String objects, so == becomes true', 'Literals only', 'Nothing at runtime', 'The byte[] arrays of equal strings'], 3, 'It shares the backing arrays; the String objects stay distinct.'],
  ['m', 'Since which version does `substring` copy characters instead of sharing the parent array?', ['Java 5', 'Java 11', 'Java 7u6', 'Java 17'], 2, 'Sharing leaked memory when tiny substrings kept huge strings alive.'],
  ['m', 'What happens on Java 17 when you call `setAccessible(true)` on `String.value` without flags?', ['It works', 'SecurityException always', 'Compile error', 'InaccessibleObjectException'], 3, 'Strong encapsulation of java.base (JEP 403).'],
  ['m', 'Which two strings have the same `hashCode`?', ['"ab" and "ba"', '"Aa" and "BB"', '"a" and "A"', '"" and " "'], 1, 'Both hash to 2112.'],
  ['m', 'Why can changing a `public static final String` in a library require recompiling its callers?', ['It cannot', 'Constant values are inlined into callers’ class files', 'Strings are cached per JVM', 'final fields are copied at runtime'], 1, 'Compile-time constants are folded into the using class.'],
  ['o', `String s = " hi ";
s.trim();
s.toUpperCase();
System.out.println("[" + s + "]");`, ['[HI]', '[ hi ]', '[hi]', '[ HI ]'], 1, 'Both results are discarded.'],
  ['o', `String a = "cat";
String b = "ca" + "t";
String c = new String("cat");
System.out.println((a == b) + " " + (a == c) + " " + (a == c.intern()));`, ['true false true', 'false false true', 'true false false', 'true true true'], 0, 'b is folded; c is new; intern returns the pooled copy.'],
  ['o', `String x = "ca";
String y = x + "t";
System.out.println((y == "cat") + " " + y.equals("cat"));`, ['true true', 'false true', 'false false', 'true false'], 1, 'x is not final, so the concatenation happens at runtime.'],
  ['o', `final String x = "ca";
String y = x + "t";
System.out.println(y == "cat");`, ['true', 'false', 'Compile error', 'Depends'], 0, 'x is a constant variable, so x + "t" is a constant expression.'],
  ['o', `String s = "java";
String t = s;
s = s + "!";
System.out.println(t + " " + s);`, ['java! java!', 'java java!', 'java! java', 'java java'], 1, 's now points at a new string; t still points at the original.'],
  ['o', `String s = "abc";
String u = s.toUpperCase();
String l = s.toLowerCase();
System.out.println((u == s) + " " + l.equals(s));`, ['false true', 'true true', 'false false', 'true false'], 0, 'toUpperCase made a new string; toLowerCase had nothing to change (and equals is true regardless).'],
  ['o', `String s1 = new StringBuilder("he").append("llo").toString();
System.out.println((s1 == "hello") + " " + (s1.intern() == "hello"));`, ['true true', 'false true', 'false false', 'true false'], 1, 'toString makes a new object; intern returns the pooled literal.'],
  ['o', `System.out.println("Aa".hashCode() == "BB".hashCode());
System.out.println("Aa".equals("BB"));`, ['true\nfalse', 'false\nfalse', 'true\ntrue', 'false\ntrue'], 0, 'Equal hashes do not mean equal strings.'],
  ['o', `String input = null;
System.out.println("yes".equals(input) + " " + Objects.equals(input, null));`, ['NullPointerException', 'false true', 'false false', 'true true'], 1, 'Literal-first equals and Objects.equals are null-safe.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
String k = new String("key");
m.put(k, 1);
System.out.println(m.get("key") + " " + m.containsKey(new String("key")));`, ['null false', '1 true', '1 false', 'null true'], 1, 'HashMap uses hashCode and equals, not identity.'],
  ['o', `String s = "hello";
String t = s.substring(0);
String u = s.substring(1);
System.out.println((t == s) + " " + u);`, ['true ello', 'false ello', 'true hello', 'false hell'], 0, 'substring(0) returns this; a real substring is a new string.'],
  ['o', `String a = "x";
String b = a;
a += "y";
System.out.println(a + b + (a == b));`, ['xyxfalse', 'xyxytrue', 'xxtrue', 'xyxtrue'], 0, '+= rebinds a to a new string; b still refers to "x".'],
  ['t', 'Why is `String` immutable in Java? Give the main reasons.', 'Five reasons. Pooling: identical literals share one object, which is only safe if nobody can change it. Hashing: the hash code can be cached in the object and strings stay valid HashMap keys. Thread safety: immutable objects can be shared freely without locks, and final fields guarantee safe publication.\nSecurity: paths, URLs, hosts and SQL are strings; if they could change between a security check and their use, that would be a time-of-check/time-of-use hole. Class loading: classes are identified by name strings, which must not change after lookup. The cost is allocation on every modification, addressed by StringBuilder.'],
  ['t', 'What is the string pool, what goes into it and where does it live?', 'It is a JVM-wide hash table (HotSpot’s StringTable) of canonical String instances. Every string literal and compile-time constant string is interned when first used, so equal literals anywhere in the program share one object. Strings created at runtime (new String, concatenation of non-constants, substring, input) are not pooled unless intern() is called.\nSince Java 7 the pool lives in the regular heap (it was in PermGen, which caused OutOfMemoryError with heavy interning). Pooled strings are garbage-collected when unreferenced, and the table size is tuned with -XX:StringTableSize.'],
  ['t', 'Explain `==` versus `equals` for strings with examples.', '== compares references: true only if both sides are the same object. equals compares content: same length and same characters. "java" == "java" is true because both literals are the same pooled object; new String("java") == "java" is false because new makes a distinct object; equals is true in both cases.\nRuntime values (user input, database values, concatenations with non-final variables, substring results) are distinct objects, so == fails on them even when the text matches, which is why == bugs pass tests with literals and fail in production. Always use equals, "literal".equals(x) or Objects.equals(a, b) for null safety.'],
  ['t', 'How many objects does `String s = new String("hello");` create?', 'Two candidates exist: the literal "hello" and the object created by new. The literal is interned in the string pool when the constant is first resolved, unless an equal string was already pooled, in which case nothing new is created for it. The new expression always allocates exactly one new String object.\nSo the answer is one or two String objects. In modern JDKs the copy constructor reuses the literal’s byte[] value array, so there is no second array. The practical lesson is that new String(literal) is pointless and should be replaced by the literal itself.'],
  ['t', 'What is compile-time constant folding and how does it affect string identity?', 'javac evaluates constant expressions at compile time: literals, final variables of primitive or String type initialised with constants (constant variables), and operators over them. "ja" + "va" becomes the literal "java" in the class file, so it is pooled and == to other "java" literals.\nIf any operand is not a constant (a non-final variable, a method call), the concatenation happens at runtime and produces a new object, so == is false. Folding also explains why constants can be switch labels and annotation values, and why changing a library constant requires recompiling the callers that inlined its value.'],
  ['t', 'When would you use `intern()`, and what are the risks?', 'intern() returns the canonical pooled instance for a string’s content, adding it if absent. It can cut memory when an application keeps huge numbers of equal strings parsed at runtime (codes, tags, field names), and it lets later comparisons use == safely.\nRisks: each call is a hash-table lookup; interning unbounded user input grows the pool (and on old JVMs filled PermGen); and code that relies on == becomes fragile. Alternatives are usually better: enums for closed sets, a canonicalising Map you control, or G1 string deduplication, which saves the byte[] memory automatically without changing identity.'],
  ['t', 'Why are strings good HashMap keys, and what goes wrong with mutable keys?', 'String.hashCode() is specified (s[0]*31^(n-1) + … + s[n-1]), so it is stable across runs, and it is cached in the object after the first call. Because content cannot change, the hash and equals results never change while the string is in a map, so lookups always reach the right bucket.\nWith a mutable key (a List, or an object whose equals uses mutable fields), changing it after insertion changes its hash; the map then searches the wrong bucket and contains/get return false/null although the entry is still there, and it cannot be removed normally. Keys should be immutable, like String, Integer, enums and records of immutable fields.'],
  ['t', 'What changed in String’s internal representation in Java 9 and why?', 'Before Java 9 a String held a char[], so every character took two bytes (UTF-16) even for ASCII text. JEP 254, compact strings, switched to a byte[] value plus a coder field: LATIN1 strings use one byte per character, and only strings containing a character above U+00FF use UTF16 with two bytes each.\nMost application strings are Latin-1, so this roughly halves String memory and improves cache behaviour, with no API change. Methods branch on the coder internally. It can be disabled with -XX:-CompactStrings, which is almost never useful.'],
  ['t', 'Can a Java String ever be modified? Discuss reflection and modern Java.', 'Through the public API, no: there are no mutators and accessors return copies. Before Java 9 reflection could make String.value accessible and overwrite the array, which would silently change every user of a pooled literal and could conflict with JIT-folded constants; it was always undefined behaviour.\nSince Java 9 the module system encapsulates java.base, and since Java 16/17 strong encapsulation is the default, so setAccessible(true) on String.value throws InaccessibleObjectException unless the app is launched with --add-opens java.base/java.lang. Native code via JNI could still corrupt memory, but that is outside the language’s guarantees.'],
  ['t', 'What are the costs of String immutability and how do you mitigate them?', 'Every change allocates a new string, so building text with += in a loop copies everything each round and is O(n²); use StringBuilder, String.join or Collectors.joining instead. Secrets in a String cannot be wiped and linger until garbage collection, so security APIs use char[] that you overwrite after use.\nPrograms that parse large inputs may hold millions of equal but distinct strings; mitigate with G1 string deduplication (shares byte arrays), intern() or a canonicalising map, or by using enums for closed sets. Since Java 7u6 substring copies characters, which avoids leaks but costs allocation; pass indexes or CharSequence views when that matters.'],
  ['c', 'Identity check', 'Write class `Ident` with `static boolean sameText(String a, String b)` (true when both are null or the contents are equal; never use ==) and `static String canonical(String s)` returning the pooled instance of s (null stays null).', `class Ident {
    static boolean sameText(String a, String b) { return a == b; }
    static String canonical(String s) { return s; }
}`, `String x = new String("abc");
check(Ident.sameText(x, "abc"), "new vs literal");
check(Ident.sameText(null, null), "both null");
check(!Ident.sameText(null, "a"), "null vs text");
check(!Ident.sameText("a", null), "text vs null");
check(Ident.canonical(x) == "abc", "canonical is pooled");
check(Ident.canonical(null) == null, "null stays null");`, `class Ident {
    static boolean sameText(String a, String b) { return java.util.Objects.equals(a, b); }
    static String canonical(String s) { return s == null ? null : s.intern(); }
}`],
  ['c', 'Java hash', 'Write class `Hash` with `static int of(String s)` computing the same value as `String.hashCode()` by hand (h = 31 * h + c over each char, int overflow allowed) and `static boolean collide(String a, String b)` returning true when the strings differ but their hashes are equal.', `class Hash {
    static int of(String s) {
        int h = 0;
        for (int i = 0; i < s.length(); i++) h += s.charAt(i);
        return h;
    }
    static boolean collide(String a, String b) { return of(a) == of(b); }
}`, `checkEq("java".hashCode(), Hash.of("java"), "java");
checkEq(0, Hash.of(""), "empty");
String longer = "the quick brown fox jumps over the lazy dog";
checkEq(longer.hashCode(), Hash.of(longer), "overflow");
check(Hash.collide("Aa", "BB"), "Aa/BB collide");
check(!Hash.collide("ab", "ba"), "ab/ba differ");
check(!Hash.collide("x", "x"), "equal strings are not a collision");`, `class Hash {
    static int of(String s) {
        int h = 0;
        for (int i = 0; i < s.length(); i++) h = 31 * h + s.charAt(i);
        return h;
    }
    static boolean collide(String a, String b) { return !a.equals(b) && of(a) == of(b); }
}`],
  ['c', 'Immutable key', 'Fix class `Tag` so it can be used safely as a `HashSet` element: it should hold a name, compare and hash by name ignoring case (store it normalised to lower case), and expose no way to change the name after construction. Keep the constructor `Tag(String name)` and the method `String name()`.', `class Tag {
    String name;
    Tag(String name) { this.name = name; }
    String name() { return name; }
}`, `Set<Tag> tags = new HashSet<>();
tags.add(new Tag("Java"));
check(tags.contains(new Tag("java")), "case-insensitive lookup");
check(tags.contains(new Tag("JAVA")), "upper case lookup");
checkEq(1, tags.size(), "one element");
tags.add(new Tag("JAVA"));
checkEq(1, tags.size(), "no duplicate");
checkEq("java", new Tag("JaVa").name(), "normalised name");
check(!new Tag("a").equals(null), "equals null is false");
boolean finalField = false;
try { finalField = java.lang.reflect.Modifier.isFinal(Tag.class.getDeclaredField("name").getModifiers()); } catch (Exception e) { }
check(finalField, "name field is final");`, `class Tag {
    private final String name;
    Tag(String name) { this.name = name.toLowerCase(java.util.Locale.ROOT); }
    String name() { return name; }
    @Override public boolean equals(Object o) { return o instanceof Tag t && t.name.equals(name); }
    @Override public int hashCode() { return name.hashCode(); }
}`],
],
'string-api': [
  ['m', 'What does `"hello".substring(1, 3)` return?', ['"ell"', '"he"', '"llo"', '"el"'], 3, 'The end index is exclusive: indexes 1 and 2.'],
  ['m', 'What does `"abc".substring(3)` do?', ['Throws', 'Returns "c"', 'Returns null', 'Returns ""'], 3, 'Begin may equal length; the result is empty.'],
  ['m', 'What does `indexOf` return when the text is not found?', ['0', 'null', 'It throws', '-1'], 3, 'Always check >= 0 before using it.'],
  ['m', 'Which method treats its first argument as a regular expression?', ['replace', 'contains', 'replaceAll', 'startsWith'], 2, 'replaceAll, replaceFirst, split and matches all take regexes.'],
  ['m', 'What does `"a.b.c".replaceAll(".", "-")` return?', ['"a-b-c"', '"a.b.c"', 'It throws', '"-----"'], 3, '"." matches any character.'],
  ['m', 'How do you split on a literal dot?', ['split(".")', 'split(\'.\')', 'split("[.]+?")', 'split("\\\\.") or split(Pattern.quote("."))'], 3, 'Escape the metacharacter or quote the pattern.'],
  ['m', 'What is `"a,b,,".split(",").length`?', ['4', '3', '2', '1'], 2, 'Trailing empty strings are removed with the default limit.'],
  ['m', 'How do you keep trailing empty fields when splitting CSV-like lines?', ['split(",", 0)', 'split(",+")', 'split(", ")', 'split(",", -1)'], 3, 'A negative limit keeps every piece.'],
  ['m', 'What does `"k=v=w".split("=", 2)` return?', ['[k, v, w]', '[k=v, w]', '[k, v=w]', '[k]'], 2, 'A positive limit caps the number of pieces.'],
  ['m', 'Which joins a list with commas and no trailing comma?', ['list.toString()', 'String.join(",", list)', 'String.concat(list)', 'list.join(",")'], 1, 'String.join (Java 8) or Collectors.joining.'],
  ['m', 'What does `"a".concat(null)` do?', ['Returns "anull"', 'Returns "a"', 'Throws NullPointerException', 'Does not compile'], 2, 'concat rejects null; + turns it into "null".'],
  ['m', 'Why should keys be lower-cased with `toLowerCase(Locale.ROOT)`?', ['It is faster', 'The default locale (e.g. Turkish) can map letters differently', 'It removes accents', 'It is required by HashMap'], 1, 'In Turkish, "I" lower-cases to dotless ı.'],
  ['m', 'What does `"Zebra".compareTo("apple")` return?', ['A positive number', 'A negative number', '0', 'It throws'], 1, '\'Z\' (90) is less than \'a\' (97).'],
  ['m', 'What does `trim()` remove?', ['All Unicode whitespace', 'Leading and trailing chars with code ≤ U+0020', 'Only spaces', 'All whitespace inside the string'], 1, 'strip() (Java 11) uses Character.isWhitespace instead.'],
  ['m', 'What is `"  ".isBlank()` and `"  ".isEmpty()`?', ['true, true', 'true, false', 'false, true', 'false, false'], 1, 'isBlank checks for only whitespace; isEmpty only for length 0.'],
  ['m', 'Which Java version added `lines()`, `repeat()` and `strip()`?', ['8', '9', '11', '15'], 2, 'All three arrived in Java 11.'],
  ['m', 'What does `"x".indent(2)` return?', ['"  x"', '"  x\\n"', '"x  "', '"\\n  x"'], 1, 'indent always ends each line with a line terminator.'],
  ['m', 'In which Java version did text blocks become final?', ['13', '14', '15', '17'], 2, 'Preview in 13 and 14, final in 15 (JEP 378).'],
  ['m', 'What does `"%d%%".formatted(50)` return?', ['"%d%%"', '"50%%"', 'It throws', '"50%"'], 3, 'formatted is String.format on this string; %% is a literal percent.'],
  ['m', 'What does `String.valueOf(null)` (a literal null) do?', ['Returns "null"', 'Returns null', 'Throws NullPointerException (char[] overload)', 'Does not compile'], 2, 'The most specific overload, valueOf(char[]), is chosen.'],
  ['o', `String s = "Mississippi";
System.out.println(s.indexOf("ss") + " " + s.lastIndexOf("ss") + " " + s.indexOf("ss", 3) + " " + s.indexOf('z'));`, ['2 5 5 -1', '2 5 2 -1', '3 6 6 -1', '2 5 5 0'], 0, 'Searching from 3 skips the first "ss" at 2.'],
  ['o', `System.out.println("a-b-c".replace("-", "") + " " + "a-b-c".replaceFirst("-", "+"));`, ['abc a+b-c', 'abc a+b+c', 'a-b-c a+b-c', 'abc +-b-c'], 0, 'replace handles every occurrence; replaceFirst only the first.'],
  ['o', `String[] p = " a  b ".split(" ");
System.out.println(p.length + " " + Arrays.toString(p));`, ['2 [a, b]', '4 [, a, , b]', '5 [, a, , b, ]', '3 [a, , b]'], 1, 'Leading empty strings stay; the trailing one is dropped.'],
  ['o', `String[] p = " a  b ".strip().split("\\\\s+");
System.out.println(p.length + " " + String.join("|", p));`, ['2 a|b', '3 a||b', '4 |a||b', '2 a b'], 0, 'strip, then split on runs of whitespace.'],
  ['o', `System.out.println("a|b|c".split("|").length + " " + "a|b|c".split("\\\\|").length);`, ['3 3', '5 3', '1 3', '3 5'], 1, 'An unescaped | matches the empty string between every character.'],
  ['o', `String s = "Java";
System.out.println(s.toUpperCase(Locale.ROOT) + s.toLowerCase(Locale.ROOT) + s.length() + s.charAt(s.length() - 1));`, ['JAVAjava4a', 'JAVAjava4v', 'JAVAjava3a', 'Javajava4a'], 0, 'Each call returns a new string; charAt(3) is \'a\'.'],
  ['o', `System.out.println("b".compareTo("a") + " " + "a".compareTo("abc") + " " + "abc".compareTo("abc"));`, ['1 -2 0', '-1 2 0', '1 -1 0', '1 -2 1'], 0, 'Difference of chars, or of lengths when one is a prefix.'],
  ['o', `String t = "\\tx\\u2003";
System.out.println(t.trim().length() + " " + t.strip().length() + " " + t.stripLeading().length());`, ['2 1 2', '1 1 1', '3 1 2', '2 1 1'], 0, 'trim removes the tab but not U+2003; strip removes both.'],
  ['o', `String text = "one\\n\\ntwo\\r\\nthree";
System.out.println(text.lines().count() + " " + text.lines().filter(l -> !l.isBlank()).count());`, ['4 3', '3 3', '5 3', '4 4'], 0, 'lines() keeps the empty line; filtering blanks leaves 3.'],
  ['o', `System.out.println("ab".repeat(2) + "|" + "x".repeat(0) + "|" + "-".repeat(3));`, ['abab||---', 'abab|x|---', 'ab ab||---', 'abab|0|---'], 0, 'repeat(0) is the empty string.'],
  ['o', `String block = """
    a
      b
    """;
System.out.print(block.replace(' ', '.'));`, ['a\n..b\n', '....a\n......b\n', 'a\nb\n', '..a\n....b\n'], 0, 'The common indentation (4, set by the closing delimiter) is removed.'],
  ['o', `int n = " 12 ".strip().transform(Integer::parseInt);
System.out.println(n * 2 + " " + "%s-%03d".formatted("id", 7));`, ['24 id-007', '24 id-7', '1212 id-007', 'NumberFormatException'], 0, 'transform applies the function; %03d pads with zeros.'],
  ['t', 'Which String methods take regular expressions, and what problems does that cause?', 'split, replaceAll, replaceFirst and matches interpret their pattern argument as a regex (and the regex replace methods treat $ and \\ in the replacement specially). replace, contains, indexOf, startsWith and endsWith are literal.\nProblems: metacharacters in an innocent-looking separator change meaning: "1.2.3".split(".") is an empty array and "a|b".split("|") splits between every character; a replacement containing $ throws or substitutes a group. Fix by escaping (\\\\. and \\\\|), Pattern.quote for patterns and Matcher.quoteReplacement for replacements, or by using the literal replace when no pattern is needed. Precompile a Pattern for repeated use.'],
  ['t', 'Explain the rules of `split`’s limit parameter.', 'With limit 0 (the one-argument form), the pattern is applied as many times as possible and trailing empty strings are removed; leading empty strings stay. A negative limit also applies the pattern as many times as possible but keeps trailing empties, which is what you want for CSV-like data where the last fields may be blank.\nA positive limit n applies the pattern at most n - 1 times, so the array has at most n elements and the last element holds the rest of the input unsplit, e.g. "k=v=w".split("=", 2) gives [k, v=w]. Note that a zero-width match at the start never produces a leading empty string (since Java 8).'],
  ['t', 'What is the difference between `trim()` and `strip()` (and `isEmpty` vs `isBlank`)?', 'trim() (Java 1.0) removes leading and trailing characters whose code point is ≤ U+0020: space, tab, newline and other ASCII controls. It does not remove Unicode space separators like U+2003 (em space) or U+3000. strip() (Java 11) removes characters for which Character.isWhitespace is true, so it handles those Unicode spaces too; neither removes the no-break space U+00A0.\nisEmpty() is true only for length 0; isBlank() (Java 11) is true for empty or whitespace-only strings. stripLeading and stripTrailing work on one side. In Java 11+ code, prefer strip and isBlank.'],
  ['t', 'Why can `toUpperCase()` without a Locale cause bugs, and what should you do instead?', 'The no-argument forms use Locale.getDefault(). Some locales have special case rules: in Turkish and Azerbaijani, lower-case i upper-cases to İ (dotted) and upper-case I lower-cases to ı (dotless), so "title".toUpperCase() is not "TITLE" and comparisons, map keys, HTTP header names or Enum.valueOf lookups fail only on machines with that locale.\nFor machine-readable text use toUpperCase(Locale.ROOT) / toLowerCase(Locale.ROOT); for case-insensitive equality use equalsIgnoreCase, which compares char by char without locale rules; for human display use the user’s locale explicitly.'],
  ['t', 'How do Java text blocks handle indentation and line endings?', 'A text block starts with """ plus a line terminator and ends with """. The compiler normalises line terminators to \\n, then removes incidental indentation: it takes the minimum leading whitespace across all non-blank content lines and the closing delimiter line, and strips that from every line. Trailing whitespace on each line is removed too.\nSo the closing delimiter’s position controls both the indentation kept (move it left to keep more) and the trailing newline (put """ right after the last character to avoid it). Escapes: \\s keeps a significant space, a backslash at the end of a line joins it with the next line, and \\""" escapes a triple quote. Text blocks are final since Java 15.'],
  ['t', 'What String methods did Java 11, 12 and 15 add, and what do they replace?', 'Java 11: isBlank (replaces trim().isEmpty() and StringUtils.isBlank), strip/stripLeading/stripTrailing (Unicode-aware trim), lines (a Stream<String> split on any line terminator), and repeat (replaces loops or StringUtils.repeat).\nJava 12: indent(n) to add or remove leading spaces per line and normalise line ends, and transform(f) for fluent conversion. Java 15: text blocks, formatted(args) as an instance form of String.format, stripIndent and translateEscapes. Java 21 added splitWithDelimiters and range indexOf, and StringBuilder.repeat.'],
  ['t', 'How does `compareTo` order strings, and when is that not what users expect?', 'compareTo compares UTF-16 code units left to right. At the first difference it returns the difference of the two chars; if one string is a prefix of the other it returns the difference in lengths. It is consistent with equals and fast, and it is String’s natural order used by sorting and TreeMap.\nIt is not linguistic: all upper-case letters sort before lower-case ("Zebra" < "apple"), accented letters sort after z, and characters outside the BMP compare by surrogate values. For case-insensitive order use CASE_INSENSITIVE_ORDER; for human-language order use java.text.Collator for the user’s locale (optionally with normalisation).'],
  ['t', 'What are the pitfalls when converting between strings, bytes and numbers?', 'getBytes() and new String(bytes) without a charset use the platform default, which differed between machines until Java 18 made UTF-8 the default; always pass StandardCharsets.UTF_8 so data round-trips. Decoding bytes that are not valid in the charset silently produces replacement characters.\nFor numbers, Integer.parseInt rejects surrounding whitespace, a leading + is accepted only since Java 7, and overflow throws NumberFormatException; strip input and handle the exception. For objects, String.valueOf(obj) gives "null" for null, but String.valueOf(null) with a literal null selects the char[] overload and throws; Objects.toString(x, default) is the safe form.'],
  ['t', 'How would you count occurrences of a substring, including overlapping ones?', 'Loop with indexOf and a moving start: for (int i = s.indexOf(t); i >= 0; i = s.indexOf(t, i + 1)) count++. Advancing by 1 counts overlapping matches ("aaa" contains "aa" twice); advancing by t.length() counts non-overlapping ones. Guard against an empty t, which would match at every position.\nAlternatives: (s.length() - s.replace(t, "").length()) / t.length() counts non-overlapping matches in one line but allocates; a regex Matcher with find() loops over matches and supports patterns; for single characters, s.chars().filter(c -> c == ch).count(). The indexOf loop is the fastest and clearest.'],
  ['t', 'When do you use `replace`, `replaceAll` and `StringBuilder` for editing text?', 'replace(CharSequence, CharSequence) replaces every literal occurrence and is the default for plain text substitutions. replaceAll / replaceFirst take a regex and a replacement with group references, for pattern-based edits such as collapsing whitespace (\\\\s+ → " ") or reformatting dates; compile a Pattern once if you do it repeatedly.\nWhen you make many edits or build output piece by piece, each String method allocates a new string, so use a StringBuilder (insert, delete, replace, setCharAt) and call toString once. For large templating, prefer formatted/text blocks or a template engine over chains of replace.'],
  ['c', 'Word tools', 'Write class `Words` with `static int countOccurrences(String s, String t)` (overlapping matches count; return 0 if t is empty), `static String capitalize(String s)` (first char upper-cased with Locale.ROOT, the rest unchanged; empty or null returns as is) and `static String[] fields(String line)` splitting on commas and keeping trailing empty fields.', `class Words {
    static int countOccurrences(String s, String t) { return s.split(t).length - 1; }
    static String capitalize(String s) { return s.toUpperCase(); }
    static String[] fields(String line) { return line.split(","); }
}`, `checkEq(2, Words.countOccurrences("aaa", "aa"), "overlapping");
checkEq(3, Words.countOccurrences("banana", "a"), "single char");
checkEq(0, Words.countOccurrences("abc", "x"), "absent");
checkEq(0, Words.countOccurrences("abc", ""), "empty target");
checkEq("Hello world", Words.capitalize("hello world"), "capitalize");
checkEq("", Words.capitalize(""), "empty");
checkEq(null, Words.capitalize(null), "null");
checkEq(4, Words.fields("a,b,,").length, "trailing empties kept");
checkEq("[x, , y]", Arrays.toString(Words.fields("x,,y")), "middle empty");`, `class Words {
    static int countOccurrences(String s, String t) {
        if (t.isEmpty()) return 0;
        int n = 0;
        for (int i = s.indexOf(t); i >= 0; i = s.indexOf(t, i + 1)) n++;
        return n;
    }
    static String capitalize(String s) {
        if (s == null || s.isEmpty()) return s;
        return s.substring(0, 1).toUpperCase(java.util.Locale.ROOT) + s.substring(1);
    }
    static String[] fields(String line) { return line.split(",", -1); }
}`],
  ['c', 'Key-value parser', 'Write class `Props` with `static java.util.Map<String, String> parse(String text)` that reads lines of `key=value`: strip each line, skip blank lines and lines starting with `#`, split on the **first** `=` only, strip key and value, lower-case keys with Locale.ROOT, and keep insertion order (LinkedHashMap). Lines without `=` are skipped.', `class Props {
    static java.util.Map<String, String> parse(String text) {
        java.util.Map<String, String> m = new java.util.HashMap<>();
        for (String line : text.split("\\n")) {
            String[] kv = line.split("=");
            m.put(kv[0], kv[1]);
        }
        return m;
    }
}`, `String text = "# config\\nHost = example.org\\n\\nURL=http://x/?a=b\\n  port=8080  \\nnoequals\\n";
Map<String, String> m = Props.parse(text);
checkEq("{host=example.org, url=http://x/?a=b, port=8080}", m.toString(), "parsed in order");
checkEq(0, Props.parse("").size(), "empty");
checkEq("{a=}", Props.parse("a=").toString(), "empty value");`, `class Props {
    static java.util.Map<String, String> parse(String text) {
        java.util.Map<String, String> m = new java.util.LinkedHashMap<>();
        text.lines().map(String::strip)
            .filter(l -> !l.isEmpty() && !l.startsWith("#") && l.contains("="))
            .forEach(l -> {
                String[] kv = l.split("=", 2);
                m.put(kv[0].strip().toLowerCase(java.util.Locale.ROOT), kv[1].strip());
            });
        return m;
    }
}`],
  ['c', 'Box text', 'Write class `Box` with `static String frame(String text)` that draws a box around the lines of text (split with `lines()`): each line padded with spaces to the longest line’s length and wrapped as `| line |`, with a top and bottom border of `+` followed by `-` repeated (longest + 2) and `+`. Lines are joined with `\\n` and there is no trailing newline.', `class Box {
    static String frame(String text) {
        return "| " + text + " |";
    }
}`, `checkEq("+----+\\n| hi |\\n+----+", Box.frame("hi"), "one line");
checkEq("+-------+\\n| a     |\\n| hello |\\n+-------+", Box.frame("a\\nhello"), "two lines padded");
checkEq("+----+\\n| x  |\\n|    |\\n| yz |\\n+----+", Box.frame("x\\n\\nyz"), "blank middle line kept");`, `class Box {
    static String frame(String text) {
        java.util.List<String> lines = text.lines().toList();
        int w = 0;
        for (String l : lines) w = Math.max(w, l.length());
        String border = "+" + "-".repeat(w + 2) + "+";
        StringBuilder sb = new StringBuilder(border);
        for (String l : lines) sb.append("\\n| ").append(l).append(" ".repeat(w - l.length())).append(" |");
        return sb.append("\\n").append(border).toString();
    }
}`],
],
'stringbuilder-buffer': [
  ['m', 'Why is `s += x` inside a loop slow for large n?', ['Strings are synchronised', 'The JIT disables loops with strings', 'It is not slow', 'Each round copies the whole string so far: O(n²) total'], 3, 'Immutable strings mean a new copy per round.'],
  ['m', 'What is the default capacity of `new StringBuilder()`?', ['0', '10', '16', '32'], 2, 'And new StringBuilder(str) starts at str.length() + 16.'],
  ['m', 'How does a StringBuilder grow when full (Java 9+)?', ['+16', '× 1.5', 'old × 2 + 2 (or the needed size if larger)', '× 4'], 2, '16 → 34 → 70 → 142.'],
  ['m', 'What does `append` return?', ['void', 'A new StringBuilder', 'this, for chaining', 'A String'], 2, 'All mutators return the same builder.'],
  ['m', 'Which call clears a builder but keeps its capacity?', ['sb.clear()', 'sb = null', 'sb.trimToSize()', 'sb.setLength(0)'], 3, 'setLength(0) resets the count; the array stays.'],
  ['m', 'What does `new StringBuilder(\'x\')` create?', ['A builder containing "x"', 'A compile error', 'A builder containing "120"', 'An empty builder with capacity 120'], 3, 'There is no char constructor; \'x\' widens to int 120.'],
  ['m', 'What is the difference between StringBuilder and StringBuffer?', ['StringBuffer is immutable', 'StringBuilder is older', 'StringBuilder cannot insert', 'StringBuffer’s methods are synchronised'], 3, 'Same API; StringBuffer locks on every call.'],
  ['m', 'Does StringBuffer make `buf.append(a).append(b)` atomic across threads?', ['Yes', 'Only on 64-bit JVMs', 'Only for Strings', 'No: each call is atomic, the sequence is not'], 3, 'Another thread can append between the two calls.'],
  ['m', 'Which class should you use for building strings in new code?', ['StringBuilder', 'StringBuffer', 'String with +=', 'CharBuffer'], 0, 'StringBuffer only when a legacy API demands it.'],
  ['m', 'What does javac (Java 9+) generate for `"id=" + id`?', ['new StringBuilder().append(...)', 'String.concat', 'String.format', 'invokedynamic to StringConcatFactory'], 3, 'JEP 280 indified string concatenation.'],
  ['m', 'Why is the Java 9 indy concatenation an improvement?', ['The JVM picks the strategy at runtime and sizes the result exactly', 'It makes += in loops O(n)', 'It removes immutability', 'It caches every result'], 0, 'Loops with += are still quadratic.'],
  ['m', 'What does `sb1.equals(sb2)` compare for two StringBuilders?', ['Contents', 'Capacity', 'Length', 'Identity'], 3, 'StringBuilder does not override equals.'],
  ['m', 'Which compares a String with a StringBuilder’s contents without copying?', ['s.contentEquals(sb)', 's.equals(sb)', 's == sb.toString()', 's.compareTo(sb)'], 0, 'contentEquals accepts any CharSequence.'],
  ['m', 'Since which version are StringBuilders `Comparable`?', ['5', '8', '11', '17'], 2, 'Java 11 added compareTo to StringBuilder and StringBuffer.'],
  ['m', 'What does `sb.append(\'a\' + 1)` append?', ['"a1"', '"b"', '"98"', '"a"'], 2, 'char + int is the int 98.'],
  ['m', 'What does `toString()` on a builder return?', ['A view that tracks later changes', 'The internal array', 'A new String copy', 'null if empty'], 2, 'Later builder changes do not affect the returned string.'],
  ['m', 'Which Java version added `StringBuilder.repeat`?', ['11', '17', '21', '25'], 2, 'repeat(CharSequence, int) and repeat(int codePoint, int).'],
  ['m', 'When is a manual StringBuilder unnecessary?', ['In a loop', 'Across if branches', 'For one concatenation expression like a + ":" + b', 'In recursive rendering'], 2, 'The compiler already handles a single expression well.'],
  ['m', 'Why should a builder not be a HashMap key?', ['It is too large', 'Builders cannot be hashed', 'It is synchronised', 'It is mutable and compares by identity'], 3, 'Convert to a String first.'],
  ['m', 'What does `reverse()` do with surrogate pairs such as emoji?', ['Splits them into broken halves', 'Keeps each pair in the correct order', 'Removes them', 'Throws'], 1, 'reverse() treats surrogate pairs as units.'],
  ['o', `StringBuilder sb = new StringBuilder("abc");
sb.append(1).append('d').insert(0, "<");
System.out.println(sb + " " + sb.length());`, ['<abc1d 6', 'abc1d< 6', '<abc1d 5', '<abcd1 6'], 0, 'Appends go to the end; insert(0, …) goes to the front.'],
  ['o', `StringBuilder sb = new StringBuilder("0123456789");
sb.delete(2, 5).deleteCharAt(0);
System.out.println(sb);`, ['156789', '1256789', '0156789', '156'], 0, 'delete removes 2..4 → 0156789; then index 0 goes.'],
  ['o', `StringBuilder sb = new StringBuilder("hello");
sb.replace(0, 1, "J").setCharAt(4, 'y');
System.out.println(sb);`, ['Compile error', 'Jelly', 'Jello', 'hello'], 1, 'replace returns the builder, so setCharAt can be called on it; its void result is simply not used.'],
  ['o', `StringBuilder sb = new StringBuilder();
System.out.print(sb.capacity() + " ");
sb.append("12345678901234567");
System.out.println(sb.capacity());`, ['16 17', '16 34', '16 32', '17 34'], 1, '17 chars exceed 16, so capacity becomes 16 * 2 + 2.'],
  ['o', `StringBuilder sb = new StringBuilder("abc");
System.out.println(sb.capacity() + " " + new StringBuilder(5).capacity());`, ['3 5', '19 5', '16 16', '19 21'], 1, 'String constructor: length + 16; int constructor: exactly that.'],
  ['o', `StringBuilder sb = new StringBuilder('A');
sb.append('B');
System.out.println(sb + " " + sb.capacity());`, ['AB 18', 'B 65', 'AB 65', '65B 16'], 1, '\'A\' becomes the capacity 65; only B is appended.'],
  ['o', `StringBuilder a = new StringBuilder("x");
StringBuilder b = a.append("y");
b.append("z");
System.out.println(a + " " + (a == b));`, ['x false', 'xyz true', 'xy false', 'xyz false'], 1, 'append returns the same builder.'],
  ['o', `StringBuilder sb = new StringBuilder("ab");
String s = sb.toString();
sb.append("c");
System.out.println(s + " " + sb);`, ['abc abc', 'ab abc', 'ab ab', 'abc ab'], 1, 'toString makes an independent copy.'],
  ['o', `Set<StringBuilder> set = new HashSet<>();
set.add(new StringBuilder("k"));
System.out.println(set.contains(new StringBuilder("k")) + " " + "k".contentEquals(set.iterator().next()));`, ['true true', 'false true', 'false false', 'true false'], 1, 'Identity equals/hashCode: a new builder is never found.'],
  ['o', `String s = "";
for (int i = 0; i < 3; i++) s += i;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) sb.append(i);
System.out.println(s + " " + sb + " " + s.contentEquals(sb));`, ['012 012 true', '3 3 true', '012 012 false', '0 1 2 012 true'], 0, 'Same text, different cost.'],
  ['o', `StringBuilder sb = new StringBuilder("racecar");
System.out.println(sb.reverse().toString().equals("racecar") + " " + new StringBuilder("ab").reverse());`, ['true ba', 'false ba', 'true ab', 'false ab'], 0, 'racecar is a palindrome; reverse mutates and returns the builder.'],
  ['o', `StringBuilder sb = new StringBuilder();
sb.repeat("ab", 2).repeat('-', 3).append(sb.length());
System.out.println(sb);`, ['abab---7', 'abab---4', 'ab-ab-7', 'abab---'], 0, 'sb.length() is evaluated after both repeats: 7.'],
  ['t', 'Why is string concatenation in a loop quadratic, and how does StringBuilder fix it?', 'String is immutable, so s += x allocates a new string and copies all of s plus x. In round k the copy is about k units long, so n rounds copy n(n+1)/2 units: O(n²) time, with every intermediate string becoming garbage.\nStringBuilder keeps a mutable array with spare capacity. Appends write into the free space; when full, the array grows geometrically (old × 2 + 2), so the total copying across all growth steps is O(n) and each append is amortised O(1). toString() copies once at the end. Pre-sizing with the expected length avoids even the growth copies.'],
  ['t', 'Compare String, StringBuilder and StringBuffer.', 'String is an immutable value: thread-safe by construction, pooled for literals, content-based equals/hashCode, ideal for keys and fields, but every modification allocates. StringBuilder (Java 5) is a mutable, unsynchronised character buffer for building text; it has no content equals.\nStringBuffer (Java 1.0) has the same API with every public method synchronised. The locks cost a little and do not make sequences of calls atomic, so they rarely give real thread safety. Use String for values, StringBuilder for building, and StringBuffer only where an old API requires it.'],
  ['t', 'How does javac compile the `+` operator on strings, and what changed in Java 9?', 'Up to Java 8, javac turned a concatenation expression into new StringBuilder().append(a).append(b)…toString(): one builder per expression, efficient for one expression but not across loop iterations.\nSince Java 9 (JEP 280), javac emits one invokedynamic instruction bootstrapped by StringConcatFactory.makeConcatWithConstants, with a recipe string and the argument types. On first execution the JVM links a strategy that computes the exact length and fills a single array, avoiding builder overhead, and improvements arrive with JDK updates without recompiling. A loop with += is still quadratic because each iteration still produces a new string.'],
  ['t', 'Explain StringBuilder’s capacity and growth, and when you would pre-size it.', 'Length is the number of chars in use; capacity is the size of the internal array. The no-arg constructor starts at 16, the String/CharSequence constructors at length + 16, and the int constructor at the given value. When an append needs more room, the new capacity is the larger of old × 2 + 2 and the required size, and the contents are copied.\nPre-size when you can estimate the final length (rows × average row length), especially for large outputs built in hot code: it removes repeated copies and garbage. trimToSize() shrinks a long-lived builder; setLength(0) clears it while keeping the capacity for reuse.'],
  ['t', 'What is wrong with `new StringBuilder(\'a\')`, and what similar traps exist?', 'StringBuilder has constructors taking an int capacity, a String and a CharSequence, but no char. The char \'a\' widens to the int 97, so the builder is empty with capacity 97, and later appends do not include the a. It compiles silently.\nSimilar numeric-promotion traps: sb.append(\'a\' + \'b\') appends 195 because two chars add as ints; sb.append(x) for an int appends digits while sb.append((char) x) appends a character; and System.out.println(\'a\' + \'b\') prints 195. Keep character expressions typed as char or start from a String.'],
  ['t', 'Why does StringBuffer’s synchronisation give less safety than people expect?', 'Each public method is synchronized on the buffer, so a single append is atomic and the internal array is never corrupted. But meaningful operations are usually sequences: buf.append(user).append(": ").append(msg). Another thread can run its own append between any two calls, producing interleaved lines, and check-then-act code (if (buf.length() > 0) buf.append(",")) races too.\nCorrect designs either hold a lock around the whole sequence or, better, give each thread its own local StringBuilder and publish only finished immutable Strings (to a concurrent queue or a synchronised writer). So the per-method locks cost something and rarely help.'],
  ['t', 'How do you compare the contents of StringBuilders and Strings correctly?', 'StringBuilder and StringBuffer inherit Object.equals and hashCode, so equals compares identity. To compare contents use string.contentEquals(builder), which walks the chars without copying; builder.compareTo(other) == 0 (Java 11, builders implement Comparable); CharSequence.compare(a, b) == 0 for any two CharSequences (Java 11); or builder.toString().equals(other), which allocates.\nFor the same reason, convert builders to Strings before using them as map keys, set elements or in equals of your own classes.'],
  ['t', 'Write and discuss two ways to check whether a string is a palindrome.', 'Builder version: s.contentEquals(new StringBuilder(s).reverse()). It is short and surrogate-safe because reverse() keeps surrogate pairs together, but it allocates a copy and always processes the whole string.\nTwo-pointer version: i = 0, j = s.length() - 1; while i < j, compare s.charAt(i) and s.charAt(j) and return false at the first mismatch, otherwise move both inward. O(n) time, O(1) memory, early exit, and easy to extend: skip characters that are not Character.isLetterOrDigit and compare with Character.toLowerCase for phrases. For full Unicode, iterate code points instead of chars.'],
  ['t', 'How should builders be scoped and passed around in larger code?', 'Create builders as local variables for a single task; short-lived local builders are cheap and the JIT can often scalar-replace them. Avoid static or shared builders (thread-safety bugs and hidden state). If you reuse one in a hot loop, clear it with setLength(0).\nFor multi-step or recursive output, pass the builder (or an Appendable) down as a parameter so every level appends to one buffer instead of returning strings that are concatenated again at each level. Return a String to callers rather than the builder, so they get an immutable value and cannot modify your buffer.'],
  ['t', 'When is plain `+` better than an explicit StringBuilder, and when are join or a Writer better?', 'For a single expression, + is better: it is the most readable and the compiler (indy since Java 9) produces code that sizes the result exactly, so a manual builder adds noise without speed. formatted/String.format are clearer for aligned or numeric output, at some parsing cost.\nUse a StringBuilder when text is assembled across statements: loops, branches, recursion. Use String.join or Collectors.joining for collections with separators, prefix and suffix. For very large or streamed output (files, HTTP responses), write directly to a Writer or PrintWriter instead of building the whole string in memory.'],
  ['c', 'Fast join', 'Write class `Joiner` with `static String join(java.util.List<String> parts, String sep)` using a StringBuilder (no trailing separator; empty list gives "") and `static String repeatLine(char c, int n)` returning c repeated n times followed by a newline `\\n` (n may be 0).', `class Joiner {
    static String join(java.util.List<String> parts, String sep) {
        String s = "";
        for (String p : parts) s += p + sep;
        return s;
    }
    static String repeatLine(char c, int n) {
        return new StringBuilder(c).toString();
    }
}`, `checkEq("a, b, c", Joiner.join(List.of("a", "b", "c"), ", "), "three");
checkEq("x", Joiner.join(List.of("x"), "-"), "one");
checkEq("", Joiner.join(List.of(), "-"), "empty");
checkEq("***\\n", Joiner.repeatLine('*', 3), "stars");
checkEq("\\n", Joiner.repeatLine('=', 0), "zero");`, `class Joiner {
    static String join(java.util.List<String> parts, String sep) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.size(); i++) {
            if (i > 0) sb.append(sep);
            sb.append(parts.get(i));
        }
        return sb.toString();
    }
    static String repeatLine(char c, int n) {
        StringBuilder sb = new StringBuilder(n + 1);
        for (int i = 0; i < n; i++) sb.append(c);
        return sb.append('\\n').toString();
    }
}`],
  ['c', 'Compress runs', 'Write class `Rle` with `static String encode(String s)` producing run-length encoding: each run of the same char becomes the char followed by its count (`"aaabcc"` → `"a3b1c2"`, `""` → `""`), and `static String decode(String s)` reversing it (counts may have several digits, e.g. `"x12"`).', `class Rle {
    static String encode(String s) {
        String out = "";
        for (char c : s.toCharArray()) out += c + "1";
        return out;
    }
    static String decode(String s) { return s; }
}`, `checkEq("a3b1c2", Rle.encode("aaabcc"), "encode");
checkEq("", Rle.encode(""), "empty");
checkEq("z1", Rle.encode("z"), "single");
checkEq("x12", Rle.encode("xxxxxxxxxxxx"), "multi-digit count");
checkEq("aaabcc", Rle.decode("a3b1c2"), "decode");
checkEq("xxxxxxxxxxxx", Rle.decode("x12"), "decode multi-digit");
checkEq("", Rle.decode(""), "decode empty");`, `class Rle {
    static String encode(String s) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); ) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
            sb.append(s.charAt(i)).append(j - i);
            i = j;
        }
        return sb.toString();
    }
    static String decode(String s) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); ) {
            char c = s.charAt(i++);
            int n = 0;
            while (i < s.length() && Character.isDigit(s.charAt(i))) n = n * 10 + (s.charAt(i++) - '0');
            sb.repeat(c, n);
        }
        return sb.toString();
    }
}`],
  ['c', 'Palindrome phrase', 'Write class `Pal` with `static boolean isPalindrome(String s)` that ignores case and every character that is not a letter or digit, using two pointers (no extra string), so `"A man, a plan, a canal: Panama"` is true and `"race a car"` is false; an empty string is true.', `class Pal {
    static boolean isPalindrome(String s) {
        return s.contentEquals(new StringBuilder(s).reverse());
    }
}`, `check(Pal.isPalindrome("A man, a plan, a canal: Panama"), "panama");
check(!Pal.isPalindrome("race a car"), "race a car");
check(Pal.isPalindrome(""), "empty");
check(Pal.isPalindrome(".,!"), "only punctuation");
check(Pal.isPalindrome("No 'x' in Nixon"), "nixon");
check(!Pal.isPalindrome("ab"), "ab");`, `class Pal {
    static boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            char a = s.charAt(i), b = s.charAt(j);
            if (!Character.isLetterOrDigit(a)) { i++; continue; }
            if (!Character.isLetterOrDigit(b)) { j--; continue; }
            if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            i++;
            j--;
        }
        return true;
    }
}`],
],
'chars-codepoints': [
  ['m', 'What does a Java `char` hold?', ['One Unicode code point', 'One byte', 'One grapheme', 'One UTF-16 code unit (0..65535)'], 3, 'Characters above U+FFFF need two chars.'],
  ['m', 'What is the largest Unicode code point?', ['U+FFFF', 'U+7FFFFFFF', 'U+10FFFF', 'U+FFFFFF'], 2, '17 planes of 65,536 code points.'],
  ['m', 'What range do high surrogates occupy?', ['DC00–DFFF', 'E000–F8FF', '0000–00FF', 'D800–DBFF'], 3, 'Low surrogates are DC00–DFFF.'],
  ['m', 'How many chars does U+1F600 (😀) take in a Java String?', ['1', '3', '2', '4'], 2, 'A surrogate pair: \\uD83D\\uDE00.'],
  ['m', 'Which counts code points rather than chars?', ['s.length()', 's.toCharArray().length', 's.getBytes().length', 's.codePointCount(0, s.length())'], 3, 'Or s.codePoints().count().'],
  ['m', 'Which method returns the full code point starting at a char index?', ['charAt', 'indexOf', 'codePointAt', 'chars'], 2, 'It combines a high and low surrogate when present.'],
  ['m', 'What does `Character.charCount(cp)` return?', ['The number of letters', 'The UTF-8 length', 'Always 1', '1 for BMP code points, 2 for supplementary ones'], 3, 'Use it to advance an index loop.'],
  ['m', 'Why can `s.substring(0, n)` corrupt text?', ['It copies', 'It ignores accents', 'It can cut between a high and a low surrogate', 'It changes the case'], 2, 'Cut at s.offsetByCodePoints(0, n) instead.'],
  ['m', 'Why prefer `Character.isLetter(int)` over `isLetter(char)`?', ['It is faster', 'It ignores case', 'The char version is deprecated', 'It works for characters outside the BMP'], 3, 'A surrogate half is never a letter.'],
  ['m', 'What does `\'a\' + 1` evaluate to?', ['\'b\'', '"a1"', '98 (an int)', 'A compile error'], 2, 'char arithmetic promotes to int.'],
  ['m', 'What does `"ß".toUpperCase(Locale.ROOT)` return?', ['"ß"', '"ẞ"', '"S"', '"SS"'], 3, 'String case mapping can change length; Character.toUpperCase cannot.'],
  ['m', 'What does `Character.isDigit(\'٣\')` (Arabic-Indic digit three) return?', ['false', 'true', 'It throws', 'Depends on the locale'], 1, 'isDigit follows Unicode, not ASCII.'],
  ['m', 'Are `"\\u00E9"` and `"e\\u0301"` equal with `equals`?', ['Yes', 'No: different code points, same appearance', 'Only ignoring case', 'Only on Windows'], 1, 'Normalise both to NFC before comparing.'],
  ['m', 'Which regex construct matches one grapheme cluster (Java 9+)?', ['.', '\\\\w', '\\\\X', '\\\\p{L}'], 2, '\\X follows the Unicode extended grapheme cluster rules.'],
  ['m', 'When does a Java 9+ String use the LATIN1 coder?', ['Always for ASCII files', 'When every char is ≤ U+00FF', 'When the default charset is Latin-1', 'Never by default'], 1, 'Otherwise it uses UTF16 (2 bytes per char).'],
  ['m', 'How many UTF-8 bytes does 😀 need?', ['2', '3', '4', '1'], 2, 'Supplementary code points take 4 bytes in UTF-8.'],
  ['m', 'Which Java version made UTF-8 the default charset?', ['9', '11', '17', '18'], 3, 'JEP 400 made UTF-8 the default for file and charset APIs.'],
  ['m', 'What does `Character.getName(0x1F600)` return?', ['"😀"', '"GRINNING FACE"', 'null', '"U+1F600"'], 1, 'Official Unicode character names since Java 7.'],
  ['m', 'Why is `\'😀\'` not a valid char literal?', ['Emoji are banned', 'It needs two chars; a char holds one code unit', 'It needs a Locale', 'It is valid'], 1, 'Use a String or an int code point.'],
  ['m', 'Where are `\\uXXXX` escapes translated in Java source?', ['Only in string literals', 'Everywhere, before parsing, even in comments', 'Only in char literals', 'At runtime'], 1, 'A \\u000a in a comment ends the line.'],
  ['o', `String s = "x\\uD83D\\uDE00";
System.out.println(s.length() + " " + s.codePointCount(0, s.length()));`, ['2 2', '3 2', '3 3', '2 1'], 1, 'x is one char; the emoji is a pair.'],
  ['o', `char c = 'a';
c += 2;
System.out.println(c + " " + (c + 1) + " " + (char) (c + 1));`, ['c 100 d', 'c d d', '99 100 d', 'c 99 d'], 0, 'Compound assignment casts back to char; c + 1 is an int.'],
  ['o', `System.out.println('7' - '0' + " " + ('7' + '0') + " " + Character.getNumericValue('7'));`, ['7 103 7', '7 70 7', '7 103 55', '55 103 7'], 0, '\'7\' is 55 and \'0\' is 48.'],
  ['o', `int cp = 0x1F600;
char[] pair = Character.toChars(cp);
System.out.println(pair.length + " " + Integer.toHexString(pair[0]) + " " + Integer.toHexString(pair[1]));`, ['2 d83d de00', '1 1f600 0', '2 de00 d83d', '2 d800 dc00'], 0, 'High surrogate first, then low.'],
  ['o', `String s = "\\uD83D\\uDE00!";
System.out.println(Character.isLetter(s.charAt(0)) + " " + Character.isSurrogate(s.charAt(0)) + " " + s.codePointAt(1));`, ['false true 56832', 'true true 128512', 'false false 33', 'false true 128512'], 0, 'codePointAt on the low surrogate returns just that unit (0xDE00).'],
  ['o', `String s = "ab\\uD83D\\uDE00c";
StringBuilder sb = new StringBuilder();
s.codePoints().forEach(cp -> sb.append(Character.charCount(cp)));
System.out.println(sb);`, ['1121', '11211', '1111', '2121'], 0, 'a, b, emoji (2 chars), c.'],
  ['o', `String s = "ab\\uD83D\\uDE00c";
String cut = s.substring(0, s.offsetByCodePoints(0, 3));
System.out.println(cut.length() + " " + cut.codePointCount(0, cut.length()));`, ['3 3', '4 3', '3 2', '4 4'], 1, 'Three code points take four chars.'],
  ['o', `System.out.println("\\u00DF".toUpperCase(Locale.ROOT).length() + " " + (int) Character.toUpperCase('\\u00DF'));`, ['2 223', '1 223', '2 83', '1 7838'], 0, 'The String mapping gives "SS"; one char cannot become two, so Character.toUpperCase returns ß (223) unchanged.'],
  ['o', `System.out.println(Integer.parseInt("\\u0661\\u0662\\u0663") + 1);`, ['124', 'NumberFormatException', '1231', '4'], 0, 'parseInt accepts Unicode decimal digits: ١٢٣ is 123.'],
  ['o', `String a = "\\u00E9", b = "e\\u0301";
System.out.println(a.length() + " " + b.length() + " " + a.equals(java.text.Normalizer.normalize(b, java.text.Normalizer.Form.NFC)));`, ['1 2 true', '1 1 true', '1 2 false', '2 2 true'], 0, 'NFC composes e + combining acute into é.'],
  ['o', `String s = "\\u00E9";
System.out.println(s.length() + " " + s.getBytes(java.nio.charset.StandardCharsets.UTF_8).length + " " + s.getBytes(java.nio.charset.StandardCharsets.UTF_16BE).length);`, ['1 2 2', '1 1 2', '2 2 2', '1 2 4'], 0, 'One char; two bytes in UTF-8; two in UTF-16.'],
  ['o', `String s = "a\\uD83D\\uDE00";
String r1 = new StringBuilder(s).reverse().toString();
System.out.println(r1.codePointAt(0) + " " + r1.length());`, ['128512 3', '56832 3', '97 3', '55357 3'], 0, 'reverse() keeps the surrogate pair in order, so the emoji comes first.'],
  ['t', 'Explain the difference between a char, a code point and a grapheme cluster.', 'A char is a 16-bit UTF-16 code unit. A code point is the number Unicode assigns to a character, from 0 to 0x10FFFF; those up to U+FFFF fit in one char, those above need a surrogate pair of two chars. A grapheme cluster is what a reader perceives as one character, which can be several code points: e plus a combining accent, an emoji plus a skin-tone modifier, a flag made of two regional indicators, or a ZWJ family sequence.\nJava APIs map to these levels: length()/charAt for units, codePoints()/codePointAt/Character int overloads for code points, and the \\X regex or BreakIterator for graphemes.'],
  ['t', 'What are surrogate pairs, and how are they computed?', 'UTF-16 reserves two ranges of 1,024 code units that never stand alone: high surrogates D800–DBFF and low surrogates DC00–DFFF. A supplementary code point cp (above U+FFFF) is encoded by subtracting 0x10000 to get a 20-bit value, then putting its top 10 bits into a high surrogate (0xD800 + (v >> 10)) and its bottom 10 bits into a low surrogate (0xDC00 + (v & 0x3FF)).\nU+1F600 becomes D83D DE00. Java provides Character.toChars(cp), toCodePoint(high, low), isHighSurrogate/isLowSurrogate and charCount(cp), so you rarely do the arithmetic yourself; you just must never separate the two halves.'],
  ['t', 'How do you iterate over the characters of a String correctly?', 'For code points, use s.codePoints() (an IntStream that combines surrogate pairs) or an index loop: int cp = s.codePointAt(i); …; i += Character.charCount(cp). Test and transform with the int overloads (Character.isLetter(cp), Character.toUpperCase(cp)) and rebuild with StringBuilder.appendCodePoint.\nA plain for (char c : s.toCharArray()) is fine only for text known to be in the BMP or for ASCII-structured formats like CSV delimiters. For user-perceived characters, iterate grapheme clusters with BreakIterator.getCharacterInstance() or Pattern "\\X".'],
  ['t', 'What bugs appear when code assumes one char per character?', 'Length checks overcount emoji and some CJK characters (a 280-character limit counts 😀 as 2). substring can cut a surrogate pair, producing a lone surrogate that renders as ? and encodes to a replacement byte. charAt returns half a character, so Character.isLetter(charAt(i)) is false for letters outside the BMP. Char-by-char reversal swaps the halves into invalid order.\nFixes: count with codePointCount or graphemes, cut at offsetByCodePoints, test with int overloads, reverse with StringBuilder.reverse(), and decide explicitly which level (units, code points, graphemes, bytes) each business rule means.'],
  ['t', 'Which Unicode traps affect case conversion and digit parsing?', 'Case mapping is not one-to-one: "ß".toUpperCase() is "SS", ligatures like ﬁ expand, and the Turkish locale maps i to İ. So upper-casing a string can change its length and indexes, Character.toUpperCase(char) cannot express those mappings, and machine strings should use Locale.ROOT.\nDigits: Character.isDigit and the regex \\d accept digits from all scripts (Arabic-Indic, Devanagari, full-width), and Integer.parseInt accepts them too, so "١٢٣" parses as 123. If you need ASCII digits, test c >= \'0\' && c <= \'9\' explicitly, which also matters for security-sensitive validation.'],
  ['t', 'Why and how should you normalise Unicode strings before comparing them?', 'The same visible text can be encoded differently: é is either the precomposed U+00E9 or e followed by the combining acute accent U+0301. equals compares code units, so the two are different strings, which breaks lookups, de-duplication and password or username checks when input comes from different keyboards or systems.\nNormalise with java.text.Normalizer.normalize(s, Normalizer.Form.NFC) (composed form, the usual choice for storage and comparison) or NFD; use NFKC/NFKD for compatibility folding (full-width letters, ligatures) when looser matching is wanted. Normalise both sides consistently, ideally once at the system boundary.'],
  ['t', 'What are compact strings and what do they change?', 'Compact strings (Java 9, JEP 254) changed String’s storage from char[] to byte[] plus a coder field. If all chars fit in Latin-1 (≤ U+00FF), the string is stored as LATIN1 with one byte per char; otherwise it is UTF16 with two bytes per char for the whole string.\nThe public API and semantics are unchanged: length, charAt and indexes still count UTF-16 units. Memory for typical Latin-script data roughly halves and cache use improves; a single non-Latin-1 character makes the whole string UTF16. StringBuilder follows the same scheme and inflates once when needed. -XX:-CompactStrings disables it.'],
  ['t', 'How do encoded byte lengths differ from `length()`, and why does it matter?', 'length() counts UTF-16 code units in memory. Encoded size depends on the charset: in UTF-8, ASCII takes 1 byte, most Latin, Greek and Cyrillic letters 2, most CJK 3, and supplementary characters like emoji 4. So "中".length() is 1 but it is 3 UTF-8 bytes, and "😀" is 2 chars and 4 bytes.\nLimits defined in bytes (database columns, protocol fields, file names, message sizes) must be checked against s.getBytes(UTF_8).length, and truncation to a byte limit must stop at a character boundary. Always specify the charset when converting; UTF-8 is the default only since Java 18.'],
  ['t', 'How would you count user-visible characters in a string, and why is that harder than counting code points?', 'User-visible characters are extended grapheme clusters defined by Unicode UAX #29. One cluster can contain many code points: a base letter with combining marks, an emoji with skin-tone modifiers or variation selectors, two regional indicators forming a flag, or several emoji joined by ZWJ. Counting code points would report 2 to 7 for such clusters.\nIn Java, count matches of Pattern.compile("\\\\X") (Java 9+), or iterate boundaries with BreakIterator.getCharacterInstance(), which follows the extended grapheme rules since Java 20. Use this for UI limits and truncation with ellipsis, and accept that results depend on the Unicode version of the JDK.'],
  ['t', 'Why do `\\uXXXX` escapes in comments cause problems in Java?', 'The Java compiler translates Unicode escapes in a very early phase, before it splits the source into tokens, and it does so everywhere: in identifiers, string literals and comments. So a comment like // see \\u000a here contains a real line break after translation, and the rest of the line becomes code, often causing a compile error or, in puzzles, surprising behaviour; \\u0022 inside a string literal is a real double quote that ends the string.\nThe consequence: never write \\u escapes for line terminators or quotes in source, use \\n and \\" inside literals, and save source files as UTF-8 so non-ASCII characters can be written directly.'],
  ['c', 'Safe truncate', 'Write class `Text` with `static String truncate(String s, int maxCodePoints)` that returns s unchanged if it has at most maxCodePoints code points, otherwise the first maxCodePoints code points followed by `"…"` (U+2026) and never splits a surrogate pair, and `static int codePoints(String s)`.', `class Text {
    static String truncate(String s, int maxCodePoints) {
        return s.length() <= maxCodePoints ? s : s.substring(0, maxCodePoints) + "\\u2026";
    }
    static int codePoints(String s) { return s.length(); }
}`, `String e = "ab\\uD83D\\uDE00cd";
checkEq(5, Text.codePoints(e), "count");
checkEq("ab\\uD83D\\uDE00\\u2026", Text.truncate(e, 3), "keeps the pair");
checkEq(e, Text.truncate(e, 5), "fits exactly");
checkEq("a\\u2026", Text.truncate("abc", 1), "plain");
checkEq("", Text.truncate("", 2), "empty");
checkEq("\\uD83D\\uDE00\\u2026", Text.truncate("\\uD83D\\uDE00\\uD83D\\uDE00", 1), "no lone surrogate");`, `class Text {
    static String truncate(String s, int maxCodePoints) {
        if (codePoints(s) <= maxCodePoints) return s;
        return s.substring(0, s.offsetByCodePoints(0, maxCodePoints)) + "\\u2026";
    }
    static int codePoints(String s) { return s.codePointCount(0, s.length()); }
}`],
  ['c', 'Letter stats', 'Write class `Stats` with `static int letters(String s)` counting code points that are letters (`Character.isLetter(int)`), and `static boolean asciiDigits(String s)` returning true only if s is non-empty and every char is between \'0\' and \'9\' (so Arabic-Indic digits are rejected).', `class Stats {
    static int letters(String s) {
        int n = 0;
        for (char c : s.toCharArray()) if (Character.isLetter(c)) n++;
        return n;
    }
    static boolean asciiDigits(String s) {
        for (char c : s.toCharArray()) if (!Character.isDigit(c)) return false;
        return true;
    }
}`, `checkEq(3, Stats.letters("a1b c"), "ascii");
checkEq(2, Stats.letters("\\u00E9\\u0436"), "accented and cyrillic");
checkEq(1, Stats.letters("\\uD835\\uDC00!"), "math bold A outside BMP");
check(Stats.asciiDigits("0123"), "ascii digits");
check(!Stats.asciiDigits("\\u0663"), "arabic-indic rejected");
check(!Stats.asciiDigits(""), "empty rejected");
check(!Stats.asciiDigits("12a"), "letter rejected");`, `class Stats {
    static int letters(String s) {
        return (int) s.codePoints().filter(Character::isLetter).count();
    }
    static boolean asciiDigits(String s) {
        if (s.isEmpty()) return false;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c < '0' || c > '9') return false;
        }
        return true;
    }
}`],
  ['c', 'Same text', 'Write class `Uni` with `static boolean sameText(String a, String b)` that is true when the strings are equal after NFC normalisation and lower-casing with Locale.ROOT, and `static String reverse(String s)` reversing by code point (a surrogate pair stays intact).', `class Uni {
    static boolean sameText(String a, String b) { return a.equals(b); }
    static String reverse(String s) {
        char[] c = s.toCharArray();
        StringBuilder sb = new StringBuilder();
        for (int i = c.length - 1; i >= 0; i--) sb.append(c[i]);
        return sb.toString();
    }
}`, `check(Uni.sameText("Caf\\u00E9", "cafe\\u0301"), "composed vs decomposed, case");
check(!Uni.sameText("cafe", "caf\\u00E9"), "accent matters");
check(Uni.sameText("ABC", "abc"), "case");
checkEq("b\\uD83D\\uDE00a", Uni.reverse("a\\uD83D\\uDE00b"), "pair stays intact");
checkEq("", Uni.reverse(""), "empty");
checkEq("cba", Uni.reverse("abc"), "ascii");`, `class Uni {
    static boolean sameText(String a, String b) {
        java.text.Normalizer.Form f = java.text.Normalizer.Form.NFC;
        return java.text.Normalizer.normalize(a, f).toLowerCase(java.util.Locale.ROOT)
            .equals(java.text.Normalizer.normalize(b, f).toLowerCase(java.util.Locale.ROOT));
    }
    static String reverse(String s) {
        int[] cps = s.codePoints().toArray();
        StringBuilder sb = new StringBuilder();
        for (int i = cps.length - 1; i >= 0; i--) sb.appendCodePoint(cps[i]);
        return sb.toString();
    }
}`],
],
'formatting-output': [
  ['m', 'What is the order of parts in a format specifier?', ['%[width][flags]conversion', '%conversion[width]', '%[precision][width][flags]', '%[index$][flags][width][.precision]conversion'], 3, 'Index, flags, width, precision, then the conversion letter.'],
  ['m', 'What does `%8d` do with the value 42?', ['Truncates to 8 digits', 'Left-aligns it', 'Right-aligns it in 8 characters', 'Pads with zeros'], 2, 'Width is a minimum; spaces go on the left by default.'],
  ['m', 'Which specifier left-aligns a string in 10 characters?', ['%10s', '%010s', '%.10s', '%-10s'], 3, 'The - flag left-justifies.'],
  ['m', 'What does `%.3s` do to "Java"?', ['Pads to 3', 'Throws', 'Truncates to "Jav"', 'Nothing'], 2, 'For strings, precision is a maximum length.'],
  ['m', 'Which rounding does `%.1f` use?', ['Banker’s rounding (HALF_EVEN)', 'Truncation', 'Ceiling', 'HALF_UP on the decimal value'], 3, '2.25 formats as 2.3.'],
  ['m', 'What does `String.format("%d", 2.0)` do?', ['Prints 2', 'Prints 2.0', 'Throws IllegalFormatConversionException', 'Prints 0'], 2, '%d requires an integral type.'],
  ['m', 'What does `%b` print for a non-null String argument?', ['The string', 'false', 'true', 'It throws'], 2, 'Only null and Boolean.FALSE give false.'],
  ['m', 'What does `%n` produce?', ['Always \\n', 'A null', 'The argument count', 'The platform line separator'], 3, '\\r\\n on Windows, \\n elsewhere.'],
  ['m', 'How do you print a literal percent sign?', ['\\%', '%p', '%%', '%s%'], 2, '%% is the escape for %.'],
  ['m', 'What does `%2$s` refer to?', ['The second character', 'A width of 2', 'Two strings', 'The second argument'], 3, 'Explicit argument index; %<s reuses the previous one.'],
  ['m', 'What happens when a format has more specifiers than arguments?', ['Prints null', 'Ignores them', 'MissingFormatArgumentException', 'Prints the specifier'], 2, 'Extra arguments are ignored; missing ones throw.'],
  ['m', 'What does the `,` flag do in `%,d`?', ['Separates arguments', 'Adds a decimal comma', 'Nothing', 'Adds locale-specific grouping separators'], 3, '1,234,567 in English; 1.234.567 in German.'],
  ['m', 'Why use `Locale.ROOT` when formatting numbers for a CSV file?', ['It is faster', 'It is required by String.format', 'The default locale may use a comma as decimal separator', 'It removes grouping'], 2, 'Machine-readable output must not depend on the machine’s locale.'],
  ['m', 'What does `%#x` of 255 produce?', ['ff', 'FF', '#ff', '0xff'], 3, '# selects the alternate form with the 0x prefix.'],
  ['m', 'Which class (Java 17) formats byte arrays as hex?', ['Integer.toHexString', 'DatatypeConverter', 'HexFormat', 'Base16'], 2, 'HexFormat.of().formatHex(bytes).'],
  ['m', 'Why does `nextLine()` after `nextInt()` often return ""?', ['A Scanner bug', 'nextLine skips numbers', 'The input is empty', 'nextInt leaves the line terminator unread'], 3, 'Consume the rest of the line first.'],
  ['m', 'What does `Scanner.nextInt()` do on input "abc"?', ['Returns 0', 'Throws InputMismatchException and leaves the token unread', 'Skips it', 'Returns -1'], 1, 'Call next() to discard the bad token in a retry loop.'],
  ['m', 'What does `BufferedReader.readLine()` return at the end of the stream?', ['""', 'null', '"\\n"', 'It throws EOFException'], 1, 'Loop while the line is not null.'],
  ['m', 'Why is closing a `Scanner(System.in)` in a helper method dangerous?', ['It leaks memory', 'It closes System.in for the whole program', 'It flushes stdout', 'It is not dangerous'], 1, 'Later reads fail with NoSuchElementException.'],
  ['m', 'What happens if you never flush a `PrintWriter` wrapped around a BufferedWriter on System.out?', ['Output appears anyway', 'Buffered output may never be written', 'It throws at exit', 'It prints twice'], 1, 'Always flush or close it at the end.'],
  ['o', `System.out.println(String.format("[%5s][%-5s][%5.2s]", "ab", "ab", "abc"));`, ['[   ab][ab   ][   ab]', '[ab   ][   ab][ab   ]', '[   ab][ab   ][  abc]', '[ab][ab][ab]'], 0, 'Right-aligned, left-aligned, and truncated to 2 then right-aligned.'],
  ['o', `System.out.println(String.format(Locale.ROOT, "%.2f %.0f %.1f", 3.14159, 2.5, 0.05));`, ['3.14 3 0.1', '3.14 2 0.0', '3.14 3 0.0', '3.15 3 0.1'], 0, 'HALF_UP on the decimal values 2.5 and 0.05.'],
  ['o', `System.out.println(String.format("%05d|%+d|%x|%o", 42, -3, 26, 9));`, ['00042|-3|1a|11', '42000|-3|1a|11', '00042|+-3|1A|11', '00042|-3|26|9'], 0, 'Zero pad to 5; + shows the existing minus; hex 1a; octal 11.'],
  ['o', `System.out.println(String.format("%b %b %b", 0, "", Boolean.FALSE));`, ['false false false', 'true true false', 'false true false', 'true false false'], 1, 'Any non-null non-Boolean is true, even 0 and "".'],
  ['o', `System.out.println(String.format("%2$s-%1$s-%2$s", "a", "b"));`, ['a-b-a', 'b-a-b', 'a-b-b', 'b-b-a'], 1, 'Indexes pick arguments explicitly.'],
  ['o', `System.out.println(String.format(Locale.ROOT, "%,d|%(d|% d", 1234567, -5, 7));`, ['1,234,567|(5)| 7', '1234567|-5|7', '1,234,567|-5| 7', '1.234.567|(5)| 7'], 0, 'Grouping, parentheses for negatives, space for positives.'],
  ['o', `try {
    System.out.println(String.format("%d %d", 1));
} catch (MissingFormatArgumentException e) {
    System.out.println("missing " + e.getFormatSpecifier());
}`, ['1 null', 'missing %d', '1', 'missing 2'], 1, 'The second %d has no argument.'],
  ['o', `System.out.println(String.format("%s %S %c %c", null, "ok", 'z', 66));`, ['null OK z B', 'NullPointerException', 'null ok z 66', 'null OK z b'], 0, '%s of null is "null"; %c accepts a code point int.'],
  ['o', `System.out.println("%d items cost %s".formatted(3, "9.99") + "|" + "%%".formatted());`, ['3 items cost 9.99|%', '3 items cost 9.99|%%', '%d items|%', 'Compile error'], 0, 'formatted is String.format on the string itself.'],
  ['o', `System.out.println(String.format(Locale.GERMANY, "%.2f", 1.5) + " " + String.format(Locale.ROOT, "%.2f", 1.5));`, ['1,50 1.50', '1.50 1.50', '1,50 1,50', '1.50 1,50'], 0, 'German uses a decimal comma.'],
  ['o', `Scanner in = new Scanner("7\\nbob\\n");
int n = in.nextInt();
String a = in.nextLine();
String b = in.nextLine();
System.out.println(n + "[" + a + "][" + b + "]");`, ['7[bob][]', '7[][bob]', '7[ bob][]', 'NoSuchElementException'], 1, 'The first nextLine returns the empty rest of line 1.'],
  ['o', `Scanner in = new Scanner("x 5");
int tries = 0;
while (!in.hasNextInt()) { in.next(); tries++; }
System.out.println(in.nextInt() + " after " + tries);`, ['5 after 1', '5 after 0', 'InputMismatchException', 'x after 1'], 0, 'hasNextInt tests without consuming; next() discards the bad token.'],
  ['t', 'Explain the format specifier grammar with examples.', 'A specifier is %[argument_index$][flags][width][.precision]conversion. The conversion letter chooses the formatting (d, x, f, e, s, c, b, n, %). Width is the minimum field size (padding with spaces on the left unless the - flag is given, or zeros with 0). Precision means decimal places for floating point (rounded HALF_UP) and maximum length for strings.\nFlags adjust the output: + always shows the sign, a space pads positive numbers, , adds grouping, ( wraps negatives in parentheses, # gives alternate forms like 0x. %2$s selects an argument by index and %<s repeats the previous one. Example: %-12.12s%+,10.2f prints a 12-character text column and a signed, grouped money column.'],
  ['t', 'Why must you think about Locale when formatting, and what should you use?', 'String.format, formatted and printf without a Locale use the default format locale, which comes from the machine or the JVM settings. In many locales the decimal separator is a comma and grouping uses dots or (narrow) spaces, so the same code prints 3.14 on one server and 3,14 on another, breaking CSV, JSON, SQL and any parser downstream.\nUse String.format(Locale.ROOT, …) (or Locale.US) for machine-readable output, and an explicit user locale for human-facing text. Since Java 9 locale data comes from CLDR, which changed some symbols compared with Java 8, so tests should not hard-code locale-dependent output without fixing the locale.'],
  ['t', 'Which runtime exceptions can formatting throw, and how do you avoid them?', 'IllegalFormatConversionException when the argument type does not match the conversion (%d with a Double, %f with an Integer); MissingFormatArgumentException when a specifier has no argument; UnknownFormatConversionException for an invalid letter (for example a stray % followed by a space); IllegalFormatFlagsException or FormatFlagsConversionMismatchException for invalid flag combinations like %-05d or %,x.\nThey are all unchecked IllegalFormatException subclasses that appear only at runtime, often in rarely used error paths. Avoid them with consistent types (cast or use %s), %% for literal percent signs, unit tests for format strings, and static analysis (IDEs and Error Prone check printf-style calls).'],
  ['t', 'What is the `nextInt()`/`nextLine()` problem in Scanner and how do you solve it?', 'Scanner’s token methods (nextInt, nextDouble, next) read a token and stop right after it, leaving the rest of the line, including the line terminator, in the buffer. nextLine() returns everything up to the next terminator, so when called right after nextInt it returns the empty remainder of the number’s line instead of the next line.\nSolutions: call in.nextLine() once after nextInt to discard the remainder; read every line with nextLine and parse it with Integer.parseInt(line.strip()); or use BufferedReader. The underlying rule is not to mix token-based and line-based reading without accounting for the leftover terminator.'],
  ['t', 'Compare Scanner and BufferedReader for reading input.', 'Scanner tokenises input and parses types (nextInt, nextDouble, hasNextInt), which is convenient for small interactive programs, but it is slow on large inputs because it applies regular expressions to every token, its number parsing is locale-sensitive, it throws unchecked InputMismatchException, and it has the newline trap when mixing nextInt and nextLine.\nBufferedReader reads lines from an 8 KB buffer and returns null at end of input; you split and parse yourself with StringTokenizer or split and Integer.parseInt. It is several times faster, throws checked IOException, and gives you full control over error handling. For large inputs use BufferedReader with a buffered PrintWriter for output.'],
  ['t', 'How do you write large amounts of console output efficiently and safely?', 'System.out is a PrintStream that by default flushes on each println and is synchronised, so printing hundreds of thousands of lines one by one is slow. Collect output in one StringBuilder and print once, or wrap stdout: new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out))), print through it, and call flush() (or close) at the end; forgetting the flush loses the output.\nPrintStream and PrintWriter swallow IOExceptions; check checkError() if failures matter. Keep diagnostics on System.err, which is a separate stream whose interleaving with System.out is not guaranteed, so do not rely on their relative order in logs.'],
  ['t', 'When would you use NumberFormat, DecimalFormat, HexFormat or MessageFormat instead of printf?', 'NumberFormat gives locale-aware currency (getCurrencyInstance), percentages, compact numbers (Java 12: 1K, 1 thousand) and parsing of localised input. DecimalFormat applies explicit patterns like #,##0.00 and can parse; both are mutable and not thread-safe, so create per use or per thread.\nHexFormat (Java 17) formats and parses hex strings for byte arrays with delimiters, prefixes and case options, replacing hand-written loops and old javax.xml helpers. MessageFormat uses indexed placeholders ({0}, {1,number,integer}), which suits i18n resource bundles because translators can reorder arguments. printf remains best for column layout.'],
  ['t', 'How should a command-line Java program handle input sources, passwords and exit status?', 'Read from System.in until end of stream so the program works interactively, with a redirected file (< input.txt) or in a pipe, and avoid requiring sentinel words. Write results to System.out and messages to System.err so redirection captures only results, and return a meaningful exit code with System.exit (0 for success, non-zero for errors).\nFor passwords use System.console().readPassword(), which disables echo and returns a char[] you can overwrite after use. System.console() can be null when there is no interactive terminal (historically in IDEs and with redirection), so fall back gracefully or fail with a clear message.'],
  ['t', 'How does `%.2f` round, and how does that differ from `Math.round` or BigDecimal?', 'Formatter rounds the decimal representation of the value with RoundingMode.HALF_UP: it takes the shortest decimal string that represents the double (as Double.toString does) and rounds that, so 2.25 becomes 2.3 and 0.125 becomes 0.13. Math.round(x * 100) / 100.0 works on the binary value and can differ for values like 1.005, which is slightly below 1.005 in binary.\nFor money and anything that must be exact, use BigDecimal with an explicit scale and rounding mode (setScale(2, RoundingMode.HALF_EVEN) for banker’s rounding) and format it with %s or %.2f; never use double for currency amounts.'],
  ['t', 'Describe how to print an aligned text table with printf.', 'Decide a width per column and use the same format string for the header and every row: %-W.Ws for text (left-aligned, truncated to exactly W characters), %Wd for integers and %W.Pf for decimals (right-aligned), with explicit separators like | between columns and %n at the end. Compute W from the longest value if the data varies, and build the format string once.\nUse Locale.ROOT or the user’s locale explicitly, and remember that width counts chars, so wide CJK characters and emoji will misalign in a terminal. For large tables, print through a buffered PrintWriter or build the table in a StringBuilder and print once.'],
  ['c', 'Receipt line', 'Write class `Receipt` with `static String line(String item, int qty, double price)` returning item left-aligned and truncated to 10 chars, qty right-aligned in 3, and qty × price right-aligned in 9 with 2 decimals and grouping, separated by single spaces and formatted with Locale.ROOT; and `static String total(double amount)` returning `"TOTAL"` left-aligned in 14 followed by amount right-aligned in 9 with 2 decimals and grouping.', `class Receipt {
    static String line(String item, int qty, double price) {
        return item + " " + qty + " " + qty * price;
    }
    static String total(double amount) { return "TOTAL " + amount; }
}`, `checkEq("Coffee       2      7.00", Receipt.line("Coffee", 2, 3.5), "short item");
checkEq("Chocolate   10  1,250.00", Receipt.line("Chocolate cake", 10, 125), "truncated and grouped");
checkEq("TOTAL          1,257.00", Receipt.total(1257), "total");`, `class Receipt {
    static String line(String item, int qty, double price) {
        return String.format(java.util.Locale.ROOT, "%-10.10s %3d %,9.2f", item, qty, qty * price);
    }
    static String total(double amount) {
        return String.format(java.util.Locale.ROOT, "%-14s%,9.2f", "TOTAL", amount);
    }
}`],
  ['c', 'Line reader', 'Write class `Lines` with `static long sumNumbers(java.io.BufferedReader br) throws java.io.IOException` that reads lines until end of input, skips blank lines, and adds every whitespace-separated integer on the remaining lines (lines may have several numbers and extra spaces).', `class Lines {
    static long sumNumbers(java.io.BufferedReader br) throws java.io.IOException {
        return Long.parseLong(br.readLine());
    }
}`, `try {
    checkEq(60L, Lines.sumNumbers(new java.io.BufferedReader(new java.io.StringReader("10\\n20 30\\n"))), "two lines");
    checkEq(6L, Lines.sumNumbers(new java.io.BufferedReader(new java.io.StringReader("  1   2 \\n\\n\\n3"))), "spaces and blanks");
    checkEq(0L, Lines.sumNumbers(new java.io.BufferedReader(new java.io.StringReader(""))), "empty input");
    checkEq(-5L, Lines.sumNumbers(new java.io.BufferedReader(new java.io.StringReader("-10 5"))), "negatives");
} catch (java.io.IOException e) { check(false, "io"); }`, `class Lines {
    static long sumNumbers(java.io.BufferedReader br) throws java.io.IOException {
        long sum = 0;
        for (String line; (line = br.readLine()) != null; ) {
            if (line.isBlank()) continue;
            for (String tok : line.strip().split("\\\\s+")) sum += Long.parseLong(tok);
        }
        return sum;
    }
}`],
  ['c', 'Safe ask', 'Write class `Ask` with `static int readInt(java.util.Scanner in, int fallback)` that skips non-integer tokens until it finds an int and returns it, or returns fallback when input ends, and `static String readName(java.util.Scanner in)` that reads an int count on one line and then returns the **next** line stripped (handle the leftover newline).', `class Ask {
    static int readInt(java.util.Scanner in, int fallback) { return in.nextInt(); }
    static String readName(java.util.Scanner in) {
        in.nextInt();
        return in.nextLine();
    }
}`, `checkEq(42, Ask.readInt(new Scanner("abc x 42 7"), -1), "skips bad tokens");
checkEq(-1, Ask.readInt(new Scanner("no numbers"), -1), "fallback at end");
checkEq(-1, Ask.readInt(new Scanner(""), -1), "empty");
checkEq("Ann Lee", Ask.readName(new Scanner("3\\n  Ann Lee  \\n")), "name after count");`, `class Ask {
    static int readInt(java.util.Scanner in, int fallback) {
        while (in.hasNext()) {
            if (in.hasNextInt()) return in.nextInt();
            in.next();
        }
        return fallback;
    }
    static String readName(java.util.Scanner in) {
        in.nextInt();
        in.nextLine();
        return in.nextLine().strip();
    }
}`],
],
};
