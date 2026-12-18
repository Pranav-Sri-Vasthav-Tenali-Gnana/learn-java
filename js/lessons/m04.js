import { lesson } from '../mk.js';
export default {
'primitive-types': lesson({
  min: 22,
  learn: ['Name the eight primitive types with their size in bits and their range', 'Explain why `int` and `double` are the defaults for whole and decimal literals', 'Write literals in decimal, hex, octal and binary, with `_` separators and the `L`, `f`, `d` suffixes', 'State the default value of every primitive field and why local variables have none', 'Tell a primitive from its wrapper class and know when each one is used', 'Pick the right type for counters, money, flags, characters and big IDs'],
  met: ['Type', 'Bits', 'Default'],
  boxes: [['int', 'Integral', 'chip', 'byte · short · int · long'], ['fp', 'Floating point', 'chart', 'float · double'], ['ch', 'char', 'doc', 'UTF-16 code unit'], ['bool', 'boolean', 'check', 'true / false']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SIZES', c: ['byte 8', 'short 16', 'char 16', 'int 32', 'long 64', 'float 32', 'double 64', 'boolean ?'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does Java have values that are not objects?',
      p: ['Everything in Java is an object, people say, but that is not true. `int x = 5;` stores the bits of 5 directly in the variable: no object header, no reference, no heap allocation. Java has exactly **eight primitive types**, and they exist for speed. A loop over a million `int`s touches 4 MB of plain numbers; a loop over a million `Integer` objects chases a million references to 16-byte heap objects.',
        'This lesson fixes the facts every later lesson relies on: the eight types, their sizes and ranges, how to write their literals, what value a field starts with, and how each primitive relates to its wrapper class. Interviewers ask these as warm-ups, and the traps (a `long` literal without `L`, a `char` that is a number, `0.1 + 0.2`) separate people who memorised from people who understand.'],
      c: ['key', 'Primitives hold the value itself; every other type holds a reference to an object.'], on: ['int', 'fp', 'ch', 'bool'], note: 'int x = 5;   // 32 bits in the frame, no object', m: ['8', '1–64', '0'] },
    { tag: 'THEORY', n: 'The eight', h: 'Theory: four integral, two floating, one character, one boolean',
      p: ['The integral types are **byte** (8 bits), **short** (16), **int** (32) and **long** (64). All four are signed and stored in **two’s complement**, so their ranges are lopsided: a `byte` goes from −128 to 127. The floating types are **float** (32-bit IEEE 754 single precision) and **double** (64-bit double precision). **char** is a 16-bit **unsigned** integer that holds one UTF-16 code unit, from `\\u0000` to `\\uffff`, so 0 to 65 535.',
        '**boolean** holds `true` or `false` and nothing else: unlike C, there is no conversion between `boolean` and numbers, so `if (1)` does not compile. The language specification deliberately does not fix the size of a `boolean`. HotSpot uses one byte for a `boolean` field or array element, and an `int` slot when it is a local variable on the operand stack.'],
      table: [['Type', 'Bits', 'Range'], ['byte', '8', '−128 … 127'], ['short', '16', '−32 768 … 32 767'], ['char', '16', '0 … 65 535 (unsigned)'], ['int', '32', '−2³¹ … 2³¹−1 (≈ ±2.1 billion)'], ['long', '64', '−2⁶³ … 2⁶³−1 (≈ ±9.2 × 10¹⁸)'], ['float', '32', '≈ ±3.4 × 10³⁸, ~7 digits'], ['double', '64', '≈ ±1.8 × 10³⁰⁸, ~15–16 digits']],
      c: ['tip', 'The sizes are fixed by the language on every platform: an `int` is 32 bits on a phone and on a mainframe.'], on: ['int', 'fp', 'ch', 'bool'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6] } }, note: 'byte 8 · short 16 · char 16 · int 32 · long 64 · float 32 · double 64 · boolean (JVM decides)', m: ['all', '8–64', '0'] },
    { tag: 'CONCEPT', n: 'Two’s complement', h: 'Why `byte` stops at 127 but starts at −128',
      p: ['In two’s complement the top bit has a **negative** weight. For a `byte` the bits weigh −128, 64, 32, 16, 8, 4, 2, 1. `0111_1111` is 127, the largest value. `1000_0000` is −128, the smallest. `1111_1111` is −128 + 127 = −1. There is one more negative number than positive because zero takes one of the non-negative bit patterns.',
        'The same rule gives every range: an n-bit type goes from −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1. That is why `Integer.MIN_VALUE` is −2 147 483 648 while `MAX_VALUE` is 2 147 483 647, and why `Math.abs(Integer.MIN_VALUE)` cannot be represented (the integer-overflow lesson shows the result). The nice property of two’s complement is that the CPU uses the same adder for signed and unsigned numbers.'],
      c: ['key', 'n-bit signed range: −2ⁿ⁻¹ … 2ⁿ⁻¹−1. The extra negative value is why MIN_VALUE behaves oddly.'], on: ['int'], dim: ['fp', 'bool'], o: { mem: { c: ['0111_1111 = 127', '1000_0000 = −128', '1111_1111 = −1', '0000_0000 = 0'], hl: [1] } }, note: '(byte) 0b1000_0000  →  -128', m: ['byte', '8', '0'] },
    { tag: 'CONCEPT', n: 'Default types', h: '`int` and `double` are the default literal types',
      p: ['A whole-number literal such as `42` has type **int**. A literal with a decimal point or exponent, such as `3.14` or `1e3`, has type **double**. To get the other types you add a suffix: `42L` is a `long`, `3.14f` is a `float`, `3.14d` is an explicit `double`. Use capital `L`: a lowercase `l` looks like the digit 1, so `10l` reads as 101.',
        'The default matters at the edges. `long big = 3_000_000_000;` does **not compile**: the literal is an `int` and three billion is out of range, before any assignment happens. Write `3_000_000_000L`. Likewise `float f = 1.5;` fails because `1.5` is a `double` and narrowing to `float` needs a cast or the `f` suffix. There is no suffix for `byte` or `short`; small constants are converted automatically (next lesson).'],
      c: ['warn', '`long ms = 24 * 60 * 60 * 1000 * 1000;` is computed in int and overflows before it is stored. Make the first factor `24L`.'], bad: ['int'], on: ['fp'], o: { mem: { c: ['42 → int', '42L → long', '3.14 → double', '3.14f → float'], hl: [1, 3] } }, note: 'long big = 3_000_000_000;   // error: integer number too large', m: ['int', '32', '0'] },
    { tag: 'CONCEPT', n: 'Literal forms', h: 'Hex, octal, binary and underscores',
      p: ['Integer literals come in four bases: decimal `255`, hex `0xFF`, octal `0377` (a leading zero!) and binary `0b1111_1111` (Java 7). All four are the same `int`. Hex and binary literals may set the sign bit directly: `0xFFFF_FFFF` is a valid `int` literal and equals −1, while the decimal `4294967295` does not compile as an `int`.',
        'Since **Java 7** you may put underscores between digits for readability: `1_000_000`, `0xCAFE_BABE`, `0b0101_0101`, `3.141_592`. Underscores are not allowed at the start or end of a number, next to the decimal point, or next to a suffix or prefix (`0x_FF`, `10_L` and `_10` are all errors). The octal leading zero is the real trap: `int code = 010;` is 8, not 10, and `09` does not compile at all.'],
      c: ['warn', 'A leading 0 means octal: `010 == 8`. Never pad decimal numbers with zeros in source code.'], on: ['int'], dim: ['bool'], o: { mem: { c: ['255', '0xFF', '0377', '0b1111_1111'], hl: [2] } }, note: '255 == 0xFF == 0377 == 0b1111_1111   ·   010 == 8', m: ['int', '32', '0'], v: 'Java 7' },
    { tag: 'CONCEPT', n: 'Floating literals', h: 'Floating-point literals and special values',
      p: ['Floating literals can use an exponent (`6.022e23`, `1e-9`), a suffix (`2.5f`, `2.5d`) or even hex (`0x1.8p1` = 1.5 × 2¹ = 3.0, used when you need an exact bit pattern). Both `float` and `double` have three special values: positive and negative **Infinity** and **NaN** (“not a number”). `1.0 / 0` gives `Infinity`; `0.0 / 0` gives `NaN`. Integer division by zero throws, floating division by zero does not.',
        '`NaN` is not equal to anything, including itself: `Double.NaN == Double.NaN` is `false`. Test with `Double.isNaN(x)`. Floating point also has **negative zero**: `-0.0 == 0.0` is `true`, but `1 / -0.0` is `-Infinity`. The M01 floating-point lesson explains why `0.1 + 0.2` prints `0.30000000000000004`; here the rule is simply: never use `float` or `double` for money.'],
      c: ['warn', '`x == Double.NaN` is always false. Use `Double.isNaN(x)`.'], on: ['fp'], dim: ['int', 'ch', 'bool'], o: { mem: { c: ['1.0/0 → Infinity', '0.0/0 → NaN', 'NaN == NaN → false', '1/0 → ArithmeticException'], hl: [2, 3] } }, note: 'System.out.println(0.0 / 0 == 0.0 / 0);   // false', m: ['double', '64', '0.0'] },
    { tag: 'CONCEPT', n: 'char is a number', h: '`char` is an unsigned 16-bit number that prints as a letter',
      p: ['`char c = \'A\';` stores the number 65. You can write the same value as `\'A\'`, `65`, `\'\\u0041\'` or `0x41`. Because `char` is numeric, `\'A\' + 1` is the `int` 66, and `(char) (\'A\' + 1)` is `\'B\'`. Arithmetic on `char`s is how classic code converts digits: `\'7\' - \'0\'` is the `int` 7. `char` is the only unsigned primitive.',
        'One `char` is one **UTF-16 code unit**, not one character a human sees. Letters outside the Basic Multilingual Plane, such as most emoji, need two `char`s (a surrogate pair), so `"😀".length()` is 2. The M01 text-encoding lesson covers code points; for this lesson remember that `char` was designed when Unicode fit in 16 bits, and it no longer does.'],
      c: ['tip', '`System.out.println(\'A\' + \'B\')` prints 131, not AB: two chars add as ints. Start with a String to concatenate.'], on: ['ch'], dim: ['fp', 'bool'], o: { mem: { c: ['\'A\' = 65', '\'a\' = 97', '\'0\' = 48', '\'7\' - \'0\' = 7'], hl: [3] } }, note: 'char c = \'A\'; c++;   // \'B\'   ·   \'A\' + \'B\' == 131', m: ['char', '16', '\\u0000'] },
    { tag: 'CONCEPT', n: 'Defaults', h: 'Fields get a default value; local variables get none',
      p: ['Every **field** and every **array element** starts with a zero-like default: `0` for the integral types, `0.0` for the floating types, `\'\\u0000\'` for `char`, `false` for `boolean` and `null` for references. The JVM guarantees this because the heap memory for a new object or array is zeroed before your constructor runs.',
        'Local variables are different: they have **no default**. `int x; System.out.println(x);` is a compile error, “variable x might not have been initialized”. The compiler’s **definite assignment** analysis proves that every read happens after a write on every path. That is a feature, not an annoyance: it catches the C bug of reading an uninitialised stack slot, and it costs nothing at run time.'],
      c: ['key', 'Fields and array elements default to 0 / false / null. Locals must be assigned before they are read.'], on: ['int', 'fp', 'ch', 'bool'], o: { mem: { c: ['int 0', 'long 0', 'double 0.0', 'char \\u0000', 'boolean false', 'String null'], hl: [3] } }, note: 'int x;  System.out.println(x);   // error: variable x might not have been initialized', m: ['all', '—', '0/false/null'] },
    { tag: 'CONCEPT', n: 'Wrappers', h: 'Every primitive has a wrapper class',
      p: ['Each primitive has a matching class in `java.lang`: `Byte`, `Short`, `Integer`, `Long`, `Float`, `Double`, `Character`, `Boolean`. A wrapper is a real object on the heap holding one primitive, and it can be `null`. Collections and generics only work with objects, so a `List<int>` is impossible and you write `List<Integer>`. **Autoboxing** (Java 5) converts between the two automatically: `list.add(5)` becomes `list.add(Integer.valueOf(5))`.',
        'The wrappers also hold the constants and helpers: `Integer.MAX_VALUE`, `Long.BYTES`, `Integer.SIZE`, `Integer.parseInt("42")`, `Character.isDigit(c)`, `Integer.toBinaryString(10)`. The equality and cache traps of wrappers (`Integer` 127 vs 128) get their own lesson in M07; the short rule is: compare wrappers with `equals`, never with `==`.'],
      c: ['warn', 'Unboxing a null wrapper throws NullPointerException: `Integer n = null; int x = n;`.'], on: ['int', 'fp', 'ch', 'bool'], o: { mem: { c: ['int → Integer', 'long → Long', 'char → Character', 'boolean → Boolean'], hl: [0, 2] } }, note: 'List<Integer> xs = List.of(1, 2, 3);   // boxed; List<int> does not compile', m: ['Integer', '32', 'null'], v: 'Java 5' },
    { tag: 'PROBLEM', n: 'Wrong type', h: 'Problem: picking a type that silently breaks',
      p: ['A milliseconds-since-epoch timestamp is about 1.7 × 10¹², far past `int`’s 2.1 billion, so it must be a `long` (that is why `System.currentTimeMillis()` returns `long`). A view counter declared `int` works for years and then wraps to a negative number. A `float` price of 0.1 is stored as 0.100000001490116…, and summing thousands of them drifts by cents.',
        'The failures are silent: Java integer arithmetic does not throw on overflow, and float rounding does not warn. So the type choice is a design decision. Use `int` for counts and indexes, `long` for IDs, timestamps and anything that can pass two billion, `double` for measurements, `BigDecimal` (lesson 6) for money, and `byte` only for raw binary data.'],
      c: ['warn', 'Overflow and rounding never throw: the wrong type is a bug you discover in production.'], bad: ['int', 'fp'], o: { mem: { c: ['int views → wraps at 2 147 483 647', 'float price 0.1 → 0.100000001…', 'long ms = 1.7e12 ✓'], hl: [0, 1] } }, note: 'int views = Integer.MAX_VALUE; views++;   // -2147483648', m: ['int', '32', '0'] },
    { tag: 'TRADE-OFF', n: 'Small types', h: 'Trade-off: are `byte` and `short` worth it?',
      p: ['It is tempting to save memory by declaring an age as `byte`. For a local variable it saves nothing: the JVM computes with 32-bit `int` slots, and `byte` arithmetic is promoted to `int` (next lesson), so you only add casts. For a single field the saving is usually lost to object **padding** (objects are aligned to 8 bytes).',
        'Small types pay off in **arrays** and dense structures: a `byte[]` of a million elements is 1 MB, an `int[]` is 4 MB. That is why I/O works with `byte[]`, image libraries with `byte` or `short` pixels, and why `String` stores Latin-1 text as `byte[]` since Java 9 (compact strings). Default to `int`; reach for `byte`/`short` when you have millions of them.'],
      c: ['tip', 'Default to int and long. Use byte or short for large arrays and binary formats, not for single variables.'], on: ['int'], dim: ['fp', 'ch', 'bool'], o: { mem: { c: ['byte[1_000_000] ≈ 1 MB', 'int[1_000_000] ≈ 4 MB', 'long[1_000_000] ≈ 8 MB'], hl: [0] } }, note: 'byte b = 10; b = b + 1;   // error: possible lossy conversion from int to byte', m: ['byte', '8', '0'] },
    { tag: 'CASE', n: 'Valhalla', h: 'Case: primitives and the future (Project Valhalla)',
      p: ['The split between primitives and objects is an old compromise: fast values on one side, generics and methods on the other. **Project Valhalla** works on **value classes**: classes without identity that the JVM can store flat like primitives, so a `List<Point>` could one day be as dense as an array of numbers. JEP 401 (value classes and objects) is in preview work in early-access builds, not in Java 25, 26 or 27.',
        'Meanwhile Java has been shrinking the gap with smaller steps. **Java 23** previewed **primitive types in patterns** (JEP 455), so `instanceof int i` and `switch` on `long`, `float`, `double` and `boolean` work as previews; Java 24 (JEP 488), Java 25 (JEP 507) and Java 26 repeated the preview. Treat these as previews you can try, not as production features.'],
      c: ['tip', 'Interview angle: “primitives exist for performance; Valhalla aims to give classes the same flat layout.”'], on: ['int', 'fp'], o: { mem: { c: ['JEP 401 value classes (EA)', 'JEP 455 primitive patterns (23 preview)', 'JEP 507 (25, 3rd preview)'], hl: [1] } }, note: 'if (obj instanceof int i) …   // preview: --enable-preview', m: ['int', '32', '0'], v: 'Java 23 preview' },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What are the primitive types in Java?”',
      p: ['Name them in groups: “four signed integral types, byte, short, int and long, of 8, 16, 32 and 64 bits in two’s complement; two IEEE 754 floating types, float and double; char, an unsigned 16-bit UTF-16 code unit; and boolean.” Then the defaults: “whole literals are int, decimal literals are double; fields default to zero, false or null; locals must be assigned.”',
        'Finish with the why and a trap: “primitives store the value directly, which avoids heap objects; each has a wrapper for generics, with autoboxing since Java 5. Watch for `long` literals without `L`, octal `010`, `char` arithmetic and NaN, and never use double for money.” Being able to say *why* the ranges are lopsided is what impresses.'],
      c: ['key', 'Groups, sizes, defaults, wrappers, and one trap: that is a complete answer.'], on: ['int', 'fp', 'ch', 'bool'], note: 'byte short int long · float double · char · boolean', m: ['8', '8–64', '0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the eight primitives in one table',
      p: ['Java has eight primitives with fixed sizes on every platform. Whole literals are `int` unless suffixed `L`; decimal literals are `double` unless suffixed `f`. Literals can be decimal, hex `0x`, octal `0` and binary `0b`, with `_` between digits since Java 7.',
        'Fields and array elements start at zero, `false` or `null`; locals have no default. Each primitive has a wrapper for collections and generics, connected by autoboxing. Choose `int` and `long` by range, `double` for measurement, `BigDecimal` for money, and small types only for big arrays.'],
      table: [['Type', 'Bits', 'Default', 'Literal', 'Wrapper'], ['byte', '8', '0', '(byte) 1', 'Byte'], ['short', '16', '0', '(short) 1', 'Short'], ['int', '32', '0', '1, 0x1, 0b1', 'Integer'], ['long', '64', '0L', '1L', 'Long'], ['float', '32', '0.0f', '1.5f', 'Float'], ['double', '64', '0.0', '1.5, 1e3', 'Double'], ['char', '16', '\\u0000', '\'a\', \'\\u0061\'', 'Character'], ['boolean', '—', 'false', 'true', 'Boolean']],
      c: ['key', 'Know the sizes, the default literal types and the defaults: everything else in this module builds on them.'], on: ['int', 'fp', 'ch', 'bool'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6, 7] } }, note: 'int and double are the defaults; L and f change them', m: ['8', '8–64', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Prints the range of every numeric type from its wrapper, the default value of each field type, and the same number written in four bases.', src: `public class Main {
    static byte b; static short s; static int i; static long l;
    static float f; static double d; static char c; static boolean z; static String str;

    public static void main(String[] args) {
        System.out.println("byte   " + Byte.SIZE + " bits  " + Byte.MIN_VALUE + " .. " + Byte.MAX_VALUE);
        System.out.println("short  " + Short.SIZE + " bits  " + Short.MIN_VALUE + " .. " + Short.MAX_VALUE);
        System.out.println("char   " + Character.SIZE + " bits  " + (int) Character.MIN_VALUE + " .. " + (int) Character.MAX_VALUE);
        System.out.println("int    " + Integer.SIZE + " bits  " + Integer.MIN_VALUE + " .. " + Integer.MAX_VALUE);
        System.out.println("long   " + Long.SIZE + " bits  " + Long.MIN_VALUE + " .. " + Long.MAX_VALUE);
        System.out.println("float  " + Float.SIZE + " bits  max " + Float.MAX_VALUE);
        System.out.println("double " + Double.SIZE + " bits  max " + Double.MAX_VALUE);

        System.out.println("defaults: " + b + " " + s + " " + i + " " + l + " " + f + " " + d
                + " [" + (int) c + "] " + z + " " + str);

        int dec = 255, hex = 0xFF, oct = 0377, bin = 0b1111_1111;
        System.out.println(dec == hex && hex == oct && oct == bin);
        System.out.println("010 = " + 010 + ", 1_000_000 = " + 1_000_000);

        long wrong = 24 * 60 * 60 * 1000 * 1000;
        long right = 24L * 60 * 60 * 1000 * 1000;
        System.out.println(wrong + " vs " + right);

        char letter = 'A';
        letter++;
        System.out.println(letter + " " + ('A' + 'B') + " " + ('7' - '0'));
        System.out.println(1.0 / 0 + " " + 0.0 / 0 + " " + (Double.NaN == Double.NaN));
    }
}`, out: `byte   8 bits  -128 .. 127
short  16 bits  -32768 .. 32767
char   16 bits  0 .. 65535
int    32 bits  -2147483648 .. 2147483647
long   64 bits  -9223372036854775808 .. 9223372036854775807
float  32 bits  max 3.4028235E38
double 64 bits  max 1.7976931348623157E308
defaults: 0 0 0 0 0.0 0.0 [0] false null
true
010 = 8, 1_000_000 = 1000000
500654080 vs 86400000000
B 131 7
Infinity NaN false` },
  codes: [
    { title: 'JAVA', name: 'Literals.java', note: 'Literals that do and do not compile. The commented lines are the compiler errors you should recognise.', src: `public class Literals {
    public static void main(String[] args) {
        long big = 3_000_000_000L;       // without L: "integer number too large"
        float price = 9.99f;             // without f: "possible lossy conversion from double to float"
        int allOnes = 0xFFFF_FFFF;       // hex may set the sign bit: -1
        double avogadro = 6.022e23;
        double three = 0x1.8p1;          // hex float: 1.5 * 2^1
        char omega = '\\u03A9';
        // int bad = 09;                 // error: 9 is not an octal digit
        // int x = _10;                  // _10 is a variable name, not a number
        // long y = 10_L;                // error: illegal underscore
        System.out.println(big + " " + price + " " + allOnes + " " + avogadro + " " + three + " " + omega);
    }
}`, out: `3000000000 9.99 -1 6.022E23 3.0 Ω` },
  ],
  quiz: [
    ['How many bits does a Java `long` have?', ['32', '64', 'Depends on the platform'], 1, 'Sizes are fixed by the language: long is always 64 bits.'],
    ['What is the type of the literal `3.5`?', ['float', 'double', 'BigDecimal'], 1, 'Decimal literals are double unless suffixed with f.'],
    ['What does `int x = 010;` store?', ['10', '8', 'It does not compile'], 1, 'A leading zero makes an octal literal: 010 is 8.'],
  ],
  cheat: ['byte 8 · short 16 · char 16 (unsigned) · int 32 · long 64 · float 32 · double 64 · boolean (size not specified).', 'n-bit signed range: −2ⁿ⁻¹ … 2ⁿ⁻¹−1 (two’s complement).', 'Whole literal = int (`L` for long); decimal literal = double (`f` for float).', 'Bases: `255`, `0xFF`, `0377` (octal!), `0b1111_1111`; `_` separators since Java 7.', 'Fields/array elements default to 0, 0.0, \\u0000, false, null; locals have no default.', '`1.0/0` = Infinity, `0.0/0` = NaN, `NaN != NaN`, `1/0` throws.', 'Wrappers: Byte Short Integer Long Float Double Character Boolean; autoboxing since Java 5.'],
}),
'type-conversion': lesson({
  min: 22,
  learn: ['Name the widening conversions Java applies automatically and the ones that lose precision anyway', 'Cast with `(type)` and predict what narrowing does to the bits', 'Apply binary numeric promotion: why `byte + byte` is an `int`', 'Explain the hidden cast inside `+=`, `++` and the other compound assignments', 'Use compile-time constant narrowing (`byte b = 10;`) and know its limits', 'Convert safely with `Math.toIntExact`, `Integer.parseInt` and `String.valueOf`'],
  met: ['From', 'To', 'Safe?'],
  boxes: [['src', 'Source value', 'chip', 'type + bits'], ['wide', 'Widening', 'check', 'automatic'], ['narrow', 'Narrowing', 'cut', 'explicit cast'], ['promo', 'Promotion', 'layers', 'operands → int+']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WIDENING ORDER', c: ['byte', 'short', 'int', 'long', 'float', 'double', 'char → int'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'When does Java change a value’s type behind your back?',
      p: ['`int i = \'A\';` compiles. `byte b = 10;` compiles. `byte c = b + 1;` does not. `b += 1;` does, and `long l = 1L << 40; int x = (int) l;` quietly gives 0. Java is called strongly typed, yet values change type all the time: on assignment, in method calls, inside every arithmetic expression, and inside every compound assignment.',
        'This lesson gives the rules in the order the compiler applies them: **widening** (automatic, never loses magnitude), **narrowing** (needs a cast, chops bits), **numeric promotion** (every arithmetic operand becomes at least `int`) and the **hidden cast** in `+=`. Once you know them, every puzzle in this area is a two-second answer instead of a guess.'],
      c: ['key', 'Widening is free and automatic; narrowing needs a cast and can change the value; arithmetic always happens in int or wider.'], on: ['src', 'wide', 'narrow', 'promo'], note: 'byte b = 10;  b = b + 1;  // error   ·   b += 1;  // ok, hidden cast', m: ['byte', 'int', '?'] },
    { tag: 'THEORY', n: 'Widening', h: 'Theory: widening primitive conversion',
      p: ['A **widening** conversion goes to a type that can hold every value of the source range: `byte → short → int → long → float → double`, and `char → int` (and onward). The compiler inserts it automatically in assignments, method arguments and return statements. `long l = 42;` and `double d = someInt;` need no cast. The JVM implements it with one instruction such as `i2l` or `i2d`.',
        'Widening never loses the **magnitude**, but three conversions can lose **precision**: `int → float`, `long → float` and `long → double`. A `float` has a 24-bit significand and a `double` 53 bits, so large values round to the nearest representable number. `(float) 16_777_217` is 16 777 216, and `(double) Long.MAX_VALUE` prints `9.223372036854776E18`. No warning is given because the conversion is legal widening.'],
      c: ['warn', 'int → float and long → double are “widening” yet can round: magnitude kept, low digits lost.'], on: ['src', 'wide'], dim: ['narrow'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'long l = 42;  double d = l;   // automatic, no cast', m: ['int', 'long', 'yes'] },
    { tag: 'THEORY', n: 'Narrowing', h: 'Theory: narrowing needs a cast and keeps the low bits',
      p: ['Going the other way, such as `long → int` or `double → int`, is **narrowing** and must be written as a **cast**: `int x = (int) someLong;`. Without the cast the compiler says “possible lossy conversion”. The cast tells the compiler you accept the consequences, and the consequences are precise: for integer-to-integer narrowing Java **keeps the low n bits** and drops the rest.',
        'So `(byte) 200` keeps the low 8 bits `1100_1000`, read as two’s complement: −56. `(int) 4_294_967_297L` (2³² + 1) keeps the low 32 bits: 1. `(short) 70_000` is 4 464. `(char) -1` is `\\uffff`, 65 535. The sign can flip and the magnitude can collapse, and none of it throws. If you need a checked conversion, use `Math.toIntExact(long)`, which throws `ArithmeticException` when the value does not fit.'],
      c: ['key', 'Integer narrowing = keep the low bits and reinterpret them. Use Math.toIntExact when wrapping would be a bug.'], bad: ['narrow'], on: ['src'], o: { mem: { c: ['(byte) 200 → -56', '(short) 70000 → 4464', '(int) (2³² + 1) → 1', '(char) -1 → 65535'], hl: [0] } }, note: '(byte) 200   →   1100_1000   →   -56', m: ['int', 'byte', 'no'] },
    { tag: 'CONCEPT', n: 'Floating → int', h: 'Floating to integer: truncate toward zero, then clamp',
      p: ['Casting a `double` or `float` to an integral type **truncates toward zero**: `(int) 3.99` is 3 and `(int) -3.99` is −3. It does not round; use `Math.round` (returns `long` for a `double`), `Math.floor` or `Math.ceil` when you mean those. `Math.round(-2.5)` is −2 because it rounds half up, toward positive infinity.',
        'Unlike integer narrowing, floating-to-int does **not** wrap. Values beyond the range clamp to the limit: `(int) 1e20` is `Integer.MAX_VALUE`, `(int) -1e20` is `MIN_VALUE`, and `(int) Double.NaN` is 0. For `(byte)` and `(short)` the value first goes to `int` with those rules and is then narrowed by keeping the low bits, so `(byte) 300.7` is 44.'],
      table: [['Expression', 'Result', 'Rule'], ['(int) 3.99', '3', 'truncate toward 0'], ['(int) -3.99', '-3', 'truncate toward 0'], ['Math.round(2.5)', '3', 'half up'], ['Math.round(-2.5)', '-2', 'half up (toward +∞)'], ['(int) 1e20', '2147483647', 'clamp'], ['(int) Double.NaN', '0', 'NaN → 0'], ['(byte) 300.7', '44', '300 then low 8 bits']],
      c: ['tip', 'Cast truncates, Math.round rounds half up, Math.floor goes down: pick the one you mean.'], on: ['narrow'], dim: ['promo'], note: '(int) -3.99 == -3    Math.floor(-3.99) == -4.0', m: ['double', 'int', 'no'] },
    { tag: 'CONCEPT', n: 'Promotion', h: 'Binary numeric promotion: arithmetic is never done in byte',
      p: ['Before `+ - * / % < > == & | ^` work on numbers, both operands go through **binary numeric promotion**: if either is `double`, both become `double`; else if either is `float`, `float`; else if either is `long`, `long`; **otherwise both become `int`**. There is no `byte` addition in Java; the JVM instruction set has `iadd`, `ladd`, `fadd` and `dadd` and nothing smaller.',
        'Hence `byte a = 1, b = 2; byte c = a + b;` fails: `a + b` is an `int`. `short s = 1; s = -s;` fails too, because **unary** promotion turns `-s` into an `int`. Two `char`s add to an `int` (131 for `\'A\' + \'B\'`). And `5 / 2` is 2 because both operands are `int`, while `5 / 2.0` is 2.5 because the `int` is promoted to `double` first.'],
      c: ['key', 'byte, short and char operands are promoted to int before any arithmetic; the result type is the promoted type.'], on: ['promo'], bad: ['narrow'], o: { mem: { c: ['byte + byte → int', 'short * char → int', 'int + long → long', 'long + float → float', 'int / double → double'], hl: [0] } }, note: 'byte c = a + b;   // error: possible lossy conversion from int to byte', m: ['byte', 'int', 'yes'] },
    { tag: 'PROBLEM', n: 'Integer division', h: 'Problem: the division happened before the widening',
      p: ['`double avg = sum / count;` with two `int`s gives a whole number: the division is `int` division (which truncates), and only the result is widened to `double`. `int percent = done / total * 100;` is 0 for any `done < total`. The type of the variable on the left has **no effect** on how the right side is evaluated.',
        'Fix it by making one operand wider **before** the operator runs: `(double) sum / count` (the cast binds tighter than `/`), `sum * 1.0 / count`, or `done * 100 / total` for percentages (multiply first, but watch for overflow). Writing `(double) (sum / count)` is the classic wrong fix: the parentheses make the truncating division happen first.'],
      c: ['warn', '`(double) (a / b)` casts the already truncated result. Cast an operand: `(double) a / b`.'], bad: ['promo'], o: { mem: { c: ['7 / 2 = 3', '(double) 7 / 2 = 3.5', '(double) (7 / 2) = 3.0', '7 / 2 * 1.0 = 3.0'], hl: [1] } }, note: 'double avg = 7 / 2;   // 3.0, not 3.5', m: ['int', 'double', 'no'] },
    { tag: 'CONCEPT', n: 'Constant narrowing', h: 'Why `byte b = 10;` compiles without a cast',
      p: ['If narrowing needs a cast, how does `byte b = 10;` compile when `10` is an `int`? The specification has a special case: in an **assignment**, a **compile-time constant** expression of type `int` (or `byte`, `short`, `char`) may be narrowed to `byte`, `short` or `char` **if its value fits**. `byte b = 100 + 27;` compiles; `byte b = 128;` does not.',
        'The exception is narrow. It needs a constant: `int ten = 10; byte b = ten;` fails, but `final int ten = 10; byte b = ten;` compiles because a `final` variable with a constant initializer is itself a constant. It does not apply to `long` (`int i = 10L;` fails), and it does not apply to **method arguments**: `takesByte(10)` does not compile, you must write `takesByte((byte) 10)`.'],
      c: ['tip', 'Constant narrowing works in assignments only, for int-like constants that fit; method calls never narrow.'], on: ['narrow', 'src'], o: { mem: { c: ['byte b = 10 ✓', 'byte b = 128 ✗', 'final int k = 10; byte b = k ✓', 'takesByte(10) ✗'], hl: [2, 3] } }, note: 'final int k = 10;  byte b = k;   // ok: k is a constant that fits', m: ['int', 'byte', 'if fits'] },
    { tag: 'CONCEPT', n: 'Hidden cast', h: 'Compound assignment hides a cast',
      p: ['The specification defines `E1 op= E2` as `E1 = (T) ((E1) op (E2))`, where T is the type of E1. So `b += 1` on a `byte` means `b = (byte) (b + 1)`: it compiles, and it silently narrows. The same is true for `-=`, `*=`, `/=`, `%=`, `<<=`, `&=` and friends, and for `++` and `--`, which is why `char c = \'A\'; c++;` gives `\'B\'`.',
        'The hidden cast makes `+=` convenient, and also dangerous. `byte b = 127; b += 1;` gives −128. `int i = 5; i += 3.7;` compiles and gives 8: the `double` result 8.7 is cast to `int`. `short s = 0; s += 100_000;` stores −31 072. Interviewers love the pair `s = s + 1` (error) versus `s += 1` (fine), and the follow-up “so is `+=` always safe?” (no).'],
      c: ['warn', '`i += 3.7` compiles and truncates. Compound assignment narrows to the left-hand type without a word.'], bad: ['narrow'], on: ['promo'], o: { mem: { c: ['b += 1 ≡ b = (byte) (b + 1)', 'i += 3.7 → 8', 'c++ ≡ c = (char) (c + 1)'], hl: [0] } }, note: 'short s = 1;  s = s + 1;  // error    s += 1;  // ok', m: ['int', 'short', 'hidden'] },
    { tag: 'CONCEPT', n: 'Method calls', h: 'Conversions in method calls and returns',
      p: ['Arguments may be **widened** to the parameter type, never narrowed: `Math.sqrt(16)` passes an `int` to a `double` parameter, fine; a method taking `int` cannot be called with a `long` without a cast. Return statements follow assignment rules, including constant narrowing: a method returning `byte` may `return 10;`.',
        'Widening also drives **overload choice**. Given `f(long)` and `f(double)`, the call `f(5)` picks `f(long)` because `int → long` is a more specific widening than `int → double`. Given `f(Integer)` and `f(long)`, `f(5)` picks `f(long)`: widening beats boxing. Overload resolution has its own lesson in M05; for now, remember that the compiler prefers the narrowest widening it can find.'],
      c: ['key', 'Arguments can widen, never narrow. Among overloads, widening is preferred over boxing, and boxing over varargs.'], on: ['wide'], dim: ['narrow'], o: { mem: { c: ['f(long) ← f(5) ✓ widening', 'f(Integer) ← boxing', 'f(int...) ← varargs'], hl: [0] } }, note: 'static void f(long x) {}  static void f(Integer x) {}   f(5) → f(long)', m: ['int', 'long', 'yes'] },
    { tag: 'CONCEPT', n: 'Strings', h: 'To and from String: not casts, but method calls',
      p: ['There is no cast between numbers and `String`: `(int) "42"` does not compile. Parsing uses methods on the wrappers: `Integer.parseInt("42")` returns an `int`, `Integer.valueOf("42")` an `Integer`, `Double.parseDouble("3.5")` a `double`. Invalid input throws `NumberFormatException`; `parseInt` also accepts a radix: `Integer.parseInt("ff", 16)` is 255.',
        'Going to text, `String.valueOf(x)`, `Integer.toString(x)` and `"" + x` all work; `String.valueOf` is clearest and works for every type. In string concatenation the conversion is applied left to right: `1 + 2 + "3"` is `"33"` because the first `+` is still integer addition, while `"1" + 2 + 3` is `"123"`. That rule (left associativity) comes back in the next lesson.'],
      c: ['tip', '`1 + 2 + "x"` is "3x", `"x" + 1 + 2` is "x12": concatenation starts where the first String appears.'], on: ['src'], dim: ['promo'], o: { mem: { c: ['Integer.parseInt("42") → 42', 'parseInt("ff", 16) → 255', 'parseInt("4x") → NumberFormatException', '1 + 2 + "3" → "33"'], hl: [3] } }, note: 'int n = Integer.parseInt("42");   String s = String.valueOf(n);', m: ['String', 'int', 'throws'] },
    { tag: 'CASE', n: 'Ariane 5', h: 'Case: the most expensive conversion in history',
      p: ['On 4 June 1996 the first Ariane 5 rocket veered off course 37 seconds after launch and self-destructed. The inertial reference software, reused from Ariane 4, converted a 64-bit floating-point horizontal velocity to a 16-bit signed integer. Ariane 5 flew faster, the value no longer fit, and the conversion raised an operand error that shut down both reference computers (the backup ran the same code).',
        'The code was Ada, which checked the conversion and failed loudly; in Java the same `(short) value` would have silently produced a wrong number instead. Both behaviours are dangerous when the range assumption is wrong. The lesson for Java code: narrowing is a claim about the range of your data, so check the claim (`Math.toIntExact`, an explicit range test) where a wrong value is worse than an exception.'],
      c: ['key', 'Every narrowing cast is an assumption about range. Make the assumption explicit where it can be violated.'], bad: ['narrow'], o: { mem: { c: ['64-bit float velocity', '→ 16-bit int', 'value > 32 767', '→ operand error → self-destruct'], hl: [2] } }, note: 'short h = (short) horizontalVelocity;   // fine on Ariane 4, wrong on Ariane 5', m: ['double', 'short', 'no'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “Why does `s = s + 1` fail but `s += 1` compile?”',
      p: ['Answer with the two rules. “In `s + 1`, binary numeric promotion turns the `short` into an `int`, so the expression is an `int` and assigning it to a `short` is a narrowing conversion that needs an explicit cast. Compound assignment is defined as `s = (short) (s + 1)`: the cast is built in, so it compiles.”',
        'Then the consequence: “the hidden cast can overflow or truncate silently, for example `short s = 32767; s += 1;` gives −32 768 and `int i = 5; i += 3.7;` gives 8.” A strong candidate adds the constant rule (`short s = 1;` compiles because 1 is a constant that fits) and how to be safe: use `int` locals, and `Math.toIntExact` or `Math.addExact` at the boundaries.'],
      c: ['key', 'Promotion makes s + 1 an int; += contains a cast to the left-hand type. Mention the overflow risk.'], on: ['promo', 'narrow'], note: 's = s + 1  →  int → short: error    s += 1  →  s = (short) (s + 1)', m: ['short', 'int', 'hidden'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: conversion rules in one table',
      p: ['Widening (`byte → short → int → long → float → double`, `char → int`) is automatic and keeps magnitude, though `int/long → float` and `long → double` can round. Narrowing needs a cast: integers keep their low bits, floating values truncate toward zero and clamp, NaN becomes 0.',
        'All arithmetic promotes operands to at least `int`. Constant expressions that fit may be assigned to `byte`, `short` and `char` without a cast. Compound assignments and `++`/`--` hide a cast to the left-hand type. Strings convert through `parseInt`/`valueOf`, never casts.'],
      table: [['Situation', 'Rule', 'Example'], ['Widening', 'automatic', 'long l = 42;'], ['Precision loss', 'legal, silent', '(float) 16_777_217 → 16777216.0'], ['Integer narrowing', 'cast, keep low bits', '(byte) 200 → -56'], ['Floating → int', 'truncate, clamp, NaN → 0', '(int) -3.9 → -3'], ['Promotion', 'operands → int+', 'byte + byte → int'], ['Constant', 'fits → no cast', 'byte b = 10;'], ['Compound', 'hidden cast', 'b += 1 ≡ b = (byte) (b + 1)']],
      c: ['key', 'Ask two questions about any expression: what type is it computed in, and where does it get narrowed?'], on: ['src', 'wide', 'narrow', 'promo'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6] } }, note: 'computed in int (or wider) → narrowed only by a cast or a compound assignment', m: ['any', 'any', 'check'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Each line shows one conversion rule: widening with precision loss, integer narrowing, floating-to-int truncation and clamping, promotion and the hidden cast in compound assignment.', src: `public class Main {
    public static void main(String[] args) {
        int big = 16_777_217;
        float f = big;                                // widening, but rounds
        System.out.println(big + " -> " + (int) f);

        System.out.println((byte) 200 + " " + (short) 70_000 + " " + (int) 4_294_967_297L + " " + (int) (char) -1);
        System.out.println((int) 3.99 + " " + (int) -3.99 + " " + Math.round(-2.5) + " " + (int) 1e20 + " " + (int) Double.NaN);

        int sum = 7, count = 2;
        System.out.println(sum / count + " " + (double) sum / count + " " + (double) (sum / count));

        byte b = 127;
        b += 1;                                       // b = (byte) (b + 1)
        int i = 5;
        i += 3.7;                                     // i = (int) (i + 3.7)
        short s = 0;
        s += 100_000;
        System.out.println(b + " " + i + " " + s);

        final int k = 10;
        byte fromConstant = k;                        // constant that fits: no cast needed
        System.out.println(fromConstant + " " + (1 + 2 + "3") + " " + ("1" + 2 + 3));

        try {
            Math.toIntExact(3_000_000_000L);
        } catch (ArithmeticException e) {
            System.out.println("toIntExact: " + e.getMessage());
        }
        System.out.println(Integer.parseInt("ff", 16) + " " + Integer.parseInt("-42"));
    }
}`, out: `16777217 -> 16777216
-56 4464 1 65535
3 -3 -2 2147483647 0
3 3.5 3.0
-128 8 -31072
10 33 123
toIntExact: integer overflow
255 -42` },
  codes: [
    { title: 'JAVA', name: 'Overloads.java', note: 'Widening is preferred over boxing when the compiler picks an overload.', src: `public class Overloads {
    static String f(long x)    { return "long"; }
    static String f(double x)  { return "double"; }
    static String g(Integer x) { return "Integer"; }
    static String g(long x)    { return "long"; }
    static String h(Object x)  { return "Object"; }
    static String h(double x)  { return "double"; }

    public static void main(String[] args) {
        byte b = 1;
        char c = 'x';
        System.out.println(f(5) + " " + f(5f) + " " + f(b) + " " + f(c));
        System.out.println(g(5) + " " + g(Integer.valueOf(5)));
        System.out.println(h(5) + " " + h("5"));
    }
}`, out: `long double long long
long Integer
double Object` },
  ],
  quiz: [
    ['What is `(byte) 200`?', ['200', '127', '-56'], 2, 'Keep the low 8 bits 1100_1000 and read them as two’s complement.'],
    ['Why does `byte c = a + b;` (a, b bytes) fail?', ['a + b is an int', 'bytes cannot be added', 'it overflows'], 0, 'Binary numeric promotion makes the sum an int.'],
    ['What is `i` after `int i = 5; i += 3.7;`?', ['8.7', '8', 'compile error'], 1, 'Compound assignment casts the double 8.7 back to int.'],
  ],
  cheat: ['Widening (auto): byte → short → int → long → float → double; char → int.', 'Precision loss without warning: int/long → float, long → double.', 'Integer narrowing: `(byte) 200` keeps low 8 bits → −56. Use `Math.toIntExact` to check.', 'Floating → int: truncate toward 0; out of range clamps; NaN → 0. `Math.round` = half up.', 'Arithmetic promotes to int (or long/float/double): `byte + byte` is int.', 'Constant that fits: `byte b = 10;` ok, but not in method arguments.', '`E1 op= E2` ≡ `E1 = (T) (E1 op E2)`; `++`/`--` too.', '`(double) a / b` casts an operand; `(double) (a / b)` is too late.'],
}),
'operators-precedence': lesson({
  min: 22,
  learn: ['Use the arithmetic, relational, equality, logical and ternary operators correctly', 'Explain short-circuit evaluation and use it as a null guard', 'Tell `&&`/`||` from `&`/`|` on booleans', 'Predict `i++` versus `++i` and why `i = i++` leaves i unchanged', 'Apply precedence and associativity, and know that operands are evaluated left to right', 'Read the type of a ternary expression, including its unboxing trap'],
  met: ['Operator', 'Precedence', 'Result'],
  boxes: [['arith', 'Arithmetic', 'chip', '+ - * / % ++ --'], ['rel', 'Relational', 'scale', '< > <= >= == !='], ['logic', 'Logical', 'route', '&& || ! & | ^'], ['tern', 'Ternary', 'filter', 'c ? a : b']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PRECEDENCE (HIGH → LOW)', c: ['postfix ++', 'unary ! ~ (cast)', '* / %', '+ -', '<< >>', '< > instanceof', '== !=', '& ^ |', '&& ||', '?:', '= +='] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why do one-line expressions cause so many bugs?',
      p: ['`a + b * c`, `x > 0 && y / x > 2`, `i = i++`, `flag ? 1 : null`. Each line is short, and each hides a rule: precedence decides grouping, short-circuiting decides whether the right side runs at all, the postfix operator decides which value is read, and the ternary decides a type. Interview puzzles are built almost entirely from these rules.',
        'This lesson goes through the operator families in order of how often they bite: arithmetic (`%` and `++`), relational and equality, the logical operators and short-circuiting, the ternary, and then **precedence**, **associativity** and **evaluation order**, which are three different things. Bitwise and shift operators get the next lesson.'],
      c: ['key', 'Precedence decides how an expression is grouped; evaluation order decides what runs first. Java evaluates operands left to right.'], on: ['arith', 'rel', 'logic', 'tern'], note: 'int i = 1;  i = i++;  // i is still 1', m: ['++', 'high', '1'] },
    { tag: 'THEORY', n: 'Arithmetic', h: 'Theory: + - * / % and what they do with types',
      p: ['`+ - * /` work as expected after promotion (previous lesson), with two notes. Integer `/` **truncates toward zero**: `7 / 2` is 3 and `-7 / 2` is −3. Integer division by zero throws `ArithmeticException`; floating division by zero gives Infinity or NaN. And `+` is overloaded: if either operand is a `String`, it is concatenation.',
        '`%` is the **remainder**, not the mathematical modulo: its sign follows the **dividend** (left operand). `7 % 3` is 1, `-7 % 3` is −1, `7 % -3` is 1. This breaks the common `n % 2 == 1` odd test for negative numbers; use `n % 2 != 0`. `%` also works on doubles: `5.5 % 2` is 1.5. The integer-overflow lesson adds `Math.floorMod` for true modulo.'],
      c: ['warn', '`-7 % 2` is −1, so `n % 2 == 1` misses negative odd numbers. Test `n % 2 != 0`.'], on: ['arith'], dim: ['tern'], o: { mem: { c: ['7 / 2 = 3', '-7 / 2 = -3', '-7 % 3 = -1', '7 % -3 = 1', '5.5 % 2 = 1.5'], hl: [2] } }, note: '(a / b) * b + (a % b) == a   // always true for ints (b ≠ 0)', m: ['%', '* / %', '-1'] },
    { tag: 'CONCEPT', n: 'Increment', h: '`i++` returns the old value, `++i` the new one',
      p: ['Both forms add 1 to the variable (with the hidden cast from the previous lesson). They differ in the **value of the expression**: postfix `i++` yields the value **before** the increment, prefix `++i` the value **after**. With `int i = 5;`, `int a = i++;` sets a to 5 and i to 6; `int b = ++i;` then sets i to 7 and b to 7. As a statement on its own line the two are identical.',
        'The famous trap is `i = i++;`. Step by step: read i (5) as the expression value, increment i to 6, then assign the saved 5 back to i. The result is 5, always: the assignment happens last and overwrites the increment. Expressions like `i++ + ++i` are well defined in Java (unlike C, where they are undefined behaviour), but no reviewer should have to work them out.'],
      c: ['tip', 'Use ++ only as a standalone statement or in a for-loop header. If you need the value, write two lines.'], on: ['arith'], o: { mem: { c: ['i = 5', 'a = i++ → a = 5, i = 6', 'b = ++i → i = 7, b = 7', 'i = i++ → i unchanged'], hl: [3] } }, note: 'int i = 5;  i = i++;   // 1. tmp = 5  2. i = 6  3. i = tmp → 5', m: ['i++', 'postfix', '5'] },
    { tag: 'CONCEPT', n: 'Comparison', h: 'Relational and equality operators',
      p: ['`< > <= >=` compare numbers (after promotion) and `char`s; they do not work on booleans or objects. `==` and `!=` work on every type, but mean different things: on primitives they compare **values**; on references they compare **identity**, whether both point to the same object. That is why strings and wrappers are compared with `equals`, which the M06 and M07 lessons cover in depth.',
        'Mixed comparisons promote first: `10 == 10.0` is true, `\'a\' == 97` is true. Floating comparisons bring IEEE rules: `NaN` compares false with everything (`NaN != NaN` is true), and `0.1 + 0.2 == 0.3` is false. Compare doubles with a tolerance, `Math.abs(a - b) < 1e-9`, or use `BigDecimal`. Comparing an `Integer` with an `int` using `==` unboxes the `Integer`, which throws if it is null.'],
      c: ['warn', '`==` on references is identity. Use `equals` for content, and remember `Integer == int` unboxes (NPE on null).'], on: ['rel'], dim: ['tern'], o: { mem: { c: ['10 == 10.0 → true', '\'a\' == 97 → true', 'NaN == NaN → false', 'new String("a") == "a" → false'], hl: [3] } }, note: 'String a = new String("hi");  a == "hi" → false   a.equals("hi") → true', m: ['==', 'equality', 'true'] },
    { tag: 'THEORY', n: 'Short-circuit', h: 'Theory: `&&` and `||` stop as soon as the answer is known',
      p: ['`a && b` evaluates `b` **only if `a` is true**; `a || b` evaluates `b` **only if `a` is false**. If the left side already decides the result, the right side never runs: no method call, no exception, no side effect. This is guaranteed by the language, so it is a tool, not an optimisation you hope for.',
        'The standard uses are **guards**: `if (s != null && s.isEmpty())` cannot throw `NullPointerException`; `if (count > 0 && total / count > 10)` cannot divide by zero; `if (cache.has(k) || load(k))` avoids the expensive call. Order matters, so put the cheap or protective test first. The flip side: `if (isValid() && log("checked"))` never logs when validation fails.'],
      c: ['key', 'Put the guard on the left: `x != null && x.isOk()`. The right operand runs only when needed.'], on: ['logic'], o: { mem: { c: ['false && f() → f not called', 'true || f() → f not called', 's != null && s.isEmpty()', 'n != 0 && 10 / n > 1'], hl: [2, 3] } }, note: 'if (s != null && s.length() > 3)   // never NPE', m: ['&&', 'logical', 'lazy'] },
    { tag: 'PROBLEM', n: '& vs &&', h: 'Problem: `&` and `|` on booleans do not short-circuit',
      p: ['`&`, `|` and `^` also accept `boolean` operands and compute AND, OR and XOR, but they **always evaluate both sides**. `if (s != null & s.isEmpty())` throws `NullPointerException` when s is null, because the right side runs anyway. A single missing character turns a guard into a crash, which is why most style checkers flag `&` on booleans.',
        'There are rare legitimate uses: when both sides have a side effect that must happen (`changed = a.update() | b.update();` runs both updates), or when the branch-free version is measurably faster in a hot loop. `^` on booleans is the only **XOR** Java has for them, and it means “exactly one is true”; `a != b` does the same thing and is often clearer.'],
      c: ['warn', '`&` and `|` evaluate both operands. Use them on booleans only when both sides must run, and comment why.'], bad: ['logic'], o: { mem: { c: ['null != null & s.isEmpty() → NPE', 'a.update() | b.update() → both run', 'true ^ true → false'], hl: [0] } }, note: 's != null & s.isEmpty()   // NullPointerException when s == null', m: ['&', 'bitwise', 'eager'] },
    { tag: 'CONCEPT', n: 'Ternary', h: 'The conditional operator `c ? a : b`',
      p: ['`cond ? a : b` is an **expression**: it produces a value, so it can sit inside a call, a return or an initializer: `String label = n == 1 ? "item" : "items";`. Only the chosen branch is evaluated, so it is also lazy like `&&`. It has very low precedence and associates to the **right**, so `a ? b : c ? d : e` means `a ? b : (c ? d : e)`: a readable chain if you format one condition per line.',
        'Its **type** follows rules of its own. If both branches are numeric, binary numeric promotion applies: `true ? 1 : 2.0` is the `double` 1.0. If one branch is `int` and the other `Integer`, the result is `int`, so the `Integer` is **unboxed**: `Integer x = null; int y = flag ? 0 : x;` throws when flag is false, and even `Integer z = flag ? 0 : x;` can throw for the same reason.'],
      c: ['warn', '`cond ? 0 : nullInteger` unboxes the Integer and throws NullPointerException. Make both branches the same reference type.'], on: ['tern'], bad: ['rel'], o: { mem: { c: ['true ? 1 : 2.0 → 1.0', 'true ? \'a\' : 0 → a (char)', 'false ? 0 : (Integer) null → NPE'], hl: [2] } }, note: 'Integer x = null;  Integer z = false ? 0 : x;   // NullPointerException', m: ['?:', 'low', '1.0'] },
    { tag: 'THEORY', n: 'Precedence', h: 'Theory: precedence decides grouping',
      p: ['Precedence tells the compiler where the invisible parentheses go. From high to low: postfix `x++`; unary `++x -x !x ~x (cast)`; multiplicative `* / %`; additive `+ -`; shifts `<< >> >>>`; relational `< > <= >= instanceof`; equality `== !=`; then `&`, `^`, `|`; then `&&`, `||`; then `?:`; and lowest, assignment `= += -=` and the arrow `->`.',
        'Some consequences: `a + b * c` multiplies first; `!a == b` negates `a` first; `x & 1 == 0` parses as `x & (1 == 0)` and does not compile for an `int` x (a C habit that Java catches); `a || b && c` means `a || (b && c)` because `&&` binds tighter. When an expression mixes `&&` and `||`, or bitwise with comparison, add parentheses: precedence you have to look up is precedence the reader will get wrong.'],
      c: ['tip', 'Arithmetic > shifts > comparisons > bitwise > logical > ternary > assignment. When in doubt, parenthesise.'], on: ['arith', 'rel', 'logic', 'tern'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } }, note: 'a || b && c   ≡   a || (b && c)', m: ['*', 'above +', 'grouped'] },
    { tag: 'CONCEPT', n: 'Associativity', h: 'Associativity: left for most, right for assignment and ternary',
      p: ['When operators of the **same** precedence meet, associativity decides. Most binary operators are **left-associative**: `a - b - c` is `(a - b) - c`, `a / b * c` is `(a / b) * c`, so `12 / 3 * 2` is 8, not 2. That is also why `1 + 2 + "x"` is `"3x"`: the first `+` is evaluated as an integer addition before a `String` is seen.',
        'Assignment and the ternary are **right-associative**: `a = b = c = 0` means `a = (b = (c = 0))`, which works because an assignment is an expression whose value is the assigned value. Unary operators are right-associative too: `- -x` is `-(-x)`, and `!!flag` is `!(!flag)`. Note the space in `- -x`: without it, `--x` is the decrement operator.'],
      c: ['key', 'Same precedence → left to right, except assignment, ternary and unary, which group right to left.'], on: ['arith', 'tern'], o: { mem: { c: ['12 / 3 * 2 = 8', 'a = b = c = 0', '1 + 2 + "x" = "3x"', '"x" + 1 + 2 = "x12"'], hl: [0] } }, note: 'a = b = c = 0   ≡   a = (b = (c = 0))', m: ['/ *', 'left', '8'] },
    { tag: 'THEORY', n: 'Evaluation order', h: 'Theory: operands are evaluated left to right, always',
      p: ['Precedence decides grouping, but not timing. Java guarantees that the **left operand is fully evaluated before the right operand**, and that method arguments are evaluated left to right, before the call. In `f() + g() * h()`, the multiplication groups `g() * h()`, yet `f()` is still **called first**, then `g()`, then `h()`. C and C++ leave this order unspecified; Java fixes it.',
        'This is why `i = i++ + i++` has a defined answer in Java: with i = 1, the left `i++` yields 1 (i becomes 2), the right yields 2 (i becomes 3), the sum 3 is assigned. For compound assignment `a[i] += f()`, the array reference and index are evaluated and saved **before** `f()` runs, even if `f()` changes `i`. Defined does not mean readable: keep side effects out of expressions.'],
      c: ['key', 'Left before right, arguments in order, then the operation. Precedence never reorders the calls.'], on: ['arith'], o: { mem: { c: ['f() + g() * h()', 'call order: f, g, h', 'grouping: f() + (g() * h())'], hl: [1] } }, note: 'print("a") + print("b") * print("c")   // prints a b c', m: ['calls', 'L → R', 'a b c'] },
    { tag: 'CASE', n: 'Real bug', h: 'Case: the overflowing midpoint',
      p: ['For years `java.util.Arrays.binarySearch` computed the midpoint as `int mid = (low + high) / 2;`. With arrays over about 1.07 billion elements, `low + high` exceeds `Integer.MAX_VALUE`, wraps to a negative number, and `a[mid]` throws `ArrayIndexOutOfBoundsException`. Joshua Bloch described the bug in 2006, nine years after the code was written, and it existed in most textbook binary searches.',
        'The fix is pure operator knowledge: `int mid = low + (high - low) / 2;` never overflows, or `int mid = (low + high) >>> 1;`, which uses the **unsigned** right shift to treat the overflowed sum as the correct positive number. The JDK now uses the second form. Simple arithmetic is not simple once values approach the limits of `int`.'],
      c: ['tip', 'Write midpoints as `low + (high - low) / 2` or `(low + high) >>> 1`.'], bad: ['arith'], o: { mem: { c: ['(low + high) / 2 → overflow', 'low + (high - low) / 2 ✓', '(low + high) >>> 1 ✓'], hl: [0] } }, note: 'int mid = (low + high) >>> 1;   // JDK Arrays.binarySearch today', m: ['+', 'additive', 'overflow'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What is the difference between `&` and `&&`?”',
      p: ['Answer in two parts. “On `boolean` operands both compute logical AND, but `&&` **short-circuits**: if the left side is false the right side is not evaluated. `&` always evaluates both. So `s != null && s.isEmpty()` is safe and `s != null & s.isEmpty()` throws for null.”',
        '“On integer operands only `&` applies, and it is the **bitwise** AND, used for masks: `flags & READ`.” Bonus points: precedence (`&` binds tighter than `^`, `|`, `&&` and `||`, but looser than `==`, so `x & 1 == 0` is a compile error for ints), and that the same distinction exists between `|` and `||`. Then offer a real use for the eager version: both operands have side effects that must happen.'],
      c: ['key', 'Same truth table, different evaluation: && is lazy and safe as a guard, & is eager and also bitwise.'], on: ['logic'], note: 'flags & READ   (bitwise)   ·   ok && retry()   (short-circuit)', m: ['&&', 'logical', 'lazy'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: operators and their rules',
      p: ['Integer `/` truncates toward zero and `%` takes the sign of the dividend. `x++` yields the old value, `++x` the new one, and `i = i++` changes nothing. `==` compares values for primitives and identity for references. `&&` and `||` short-circuit; `&`, `|`, `^` do not. The ternary is lazy, right-associative, and its type follows numeric promotion and unboxing.',
        'Precedence groups, associativity breaks ties (left, except assignment, ternary, unary), and operands are always evaluated left to right. Parenthesise anything that mixes logical, bitwise and comparison operators.'],
      table: [['Level', 'Operators', 'Assoc.'], ['1', 'x++ x--', 'left'], ['2', '++x --x +x -x ! ~ (cast)', 'right'], ['3', '* / %', 'left'], ['4', '+ -', 'left'], ['5', '<< >> >>>', 'left'], ['6', '< > <= >= instanceof', 'left'], ['7', '== !=', 'left'], ['8', '& then ^ then |', 'left'], ['9', '&& then ||', 'left'], ['10', '? :', 'right'], ['11', '= += -= *= … ->', 'right']],
      c: ['key', 'Know the order of the families, short-circuiting and left-to-right evaluation; parenthesise the rest.'], on: ['arith', 'rel', 'logic', 'tern'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } }, note: 'grouping by precedence · ties by associativity · timing left to right', m: ['all', '11 levels', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Division and remainder with negatives, postfix vs prefix, short-circuiting, left-to-right evaluation and the ternary type rules.', src: `public class Main {
    static int calls = 0;

    static int trace(String name, int value) {
        System.out.print(name + " ");
        return value;
    }

    static boolean check(String name, boolean value) {
        calls++;
        return value;
    }

    public static void main(String[] args) {
        System.out.println(7 / 2 + " " + -7 / 2 + " " + -7 % 3 + " " + 7 % -3 + " " + 5.5 % 2);

        int i = 5;
        int a = i++;
        int b = ++i;
        System.out.println(a + " " + b + " " + i);
        i = i++;
        System.out.println("after i = i++: " + i);

        String s = null;
        System.out.println(s != null && s.isEmpty());
        boolean r = check("x", false) && check("y", true);
        boolean q = check("x", false) & check("y", true);
        System.out.println(r + " " + q + " calls=" + calls);

        int total = trace("f", 1) + trace("g", 2) * trace("h", 3);
        System.out.println("= " + total);

        System.out.println(12 / 3 * 2 + " " + (1 + 2 + "x") + " " + ("x" + 1 + 2));
        Object o = true ? 1 : 2.0;
        System.out.println(o + " " + (true ? 'a' : 0) + " " + (true ? 'a' : i));

        int low = 1_500_000_000, high = 2_000_000_000;
        System.out.println((low + high) / 2 + " " + (low + (high - low) / 2) + " " + ((low + high) >>> 1));
    }
}`, out: `3 -3 -1 1 1.5
5 7 7
after i = i++: 7
false
false false calls=3
f g h = 7
8 3x x12
1.0 a 97
-397483648 1750000000 1750000000` },
  codes: [
    { title: 'JAVA', name: 'TernaryTrap.java', note: 'The int branch forces the Integer branch to be unboxed, so a null Integer throws even though the target is an Integer.', src: `public class TernaryTrap {
    public static void main(String[] args) {
        Integer cached = null;
        Integer safe = false ? Integer.valueOf(0) : cached;   // both Integer: no unboxing
        System.out.println("safe = " + safe);
        try {
            Integer boom = false ? 0 : cached;               // int and Integer: unboxed
            System.out.println(boom);
        } catch (NullPointerException e) {
            System.out.println("NullPointerException from the ternary");
        }
    }
}`, out: `safe = null
NullPointerException from the ternary` },
  ],
  quiz: [
    ['What is `-7 % 3`?', ['2', '-1', '1'], 1, 'The remainder takes the sign of the dividend.'],
    ['After `int i = 1; i = i++;`, what is i?', ['1', '2', 'undefined'], 0, 'The saved old value is assigned last.'],
    ['Which operator does NOT evaluate its right operand when the left is false?', ['&', '&&', '^'], 1, '&& short-circuits.'],
  ],
  cheat: ['Integer `/` truncates toward 0; `%` takes the dividend’s sign: `-7 % 3 == -1`.', '`x++` yields old value, `++x` new value; `i = i++` leaves i unchanged.', '`==` on references = identity; use `equals` for content.', '`&&` `||` short-circuit; `&` `|` `^` on booleans evaluate both sides.', 'Ternary: lazy, right-associative; `cond ? 0 : nullInteger` → NPE (unboxing).', 'Precedence: unary > * / % > + - > shifts > relational > == != > & ^ | > && || > ?: > =.', 'Assignment, ternary, unary are right-associative; the rest left.', 'Operands evaluate left to right, regardless of precedence.'],
}),
'bitwise-operators': lesson({
  min: 22,
  learn: ['Apply `&`, `|`, `^` and `~` bit by bit and read the result in binary', 'Shift with `<<`, `>>` and `>>>` and explain sign extension', 'Know that shift distances are taken modulo 32 (or 64 for long)', 'Build, test, set, clear and toggle flags with masks', 'Use the classic tricks: power-of-two test, lowest set bit, swap with XOR, packing values', 'Pick `EnumSet` or `BitSet` over raw masks when readability matters'],
  met: ['Op', 'Binary', 'Value'],
  boxes: [['bits', 'Bits', 'grid', '32 per int'], ['logic', 'Logic ops', 'filter', '& | ^ ~'], ['shift', 'Shifts', 'route', '<< >> >>>'], ['mask', 'Masks & flags', 'flag', 'set · test · clear']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BITS OF 0b1011_0110', c: ['1', '0', '1', '1', '0', '1', '1', '0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does a high-level language still need bit operators?',
      p: ['`HashMap` picks a bucket with `hash & (n - 1)`. Its hash function mixes bits with `h ^ (h >>> 16)`. `Integer.bitCount`, file permissions, network masks, feature flags, compression, checksums and the JVM’s own object header all work on individual bits. Interviewers ask for “count the set bits” and “is n a power of two” because the answers need exactly these operators.',
        'Java has seven bitwise operators: four logical ones (`&`, `|`, `^`, `~`) and three shifts (`<<`, `>>`, `>>>`). They work on the integral types after promotion, so they always operate on 32-bit `int` or 64-bit `long` values. This lesson shows each one in binary, then the mask patterns and tricks that use them.'],
      c: ['key', 'Bitwise operators work on the two’s complement bits of int or long; smaller types are promoted first.'], on: ['bits', 'logic', 'shift', 'mask'], note: 'int bucket = hash & (table.length - 1);   // HashMap', m: ['&', '0b…', '—'] },
    { tag: 'THEORY', n: 'AND OR XOR NOT', h: 'Theory: `&`, `|`, `^` and `~` work column by column',
      p: ['Write both numbers in binary and combine each column on its own. **AND** `&` gives 1 only where both bits are 1: it **keeps** bits selected by a mask. **OR** `|` gives 1 where either is 1: it **sets** bits. **XOR** `^` gives 1 where the bits differ: it **toggles** bits. **NOT** `~` flips every bit of one operand.',
        'Example with `a = 0b1100` (12) and `b = 0b1010` (10): `a & b` is `1000` (8), `a | b` is `1110` (14), `a ^ b` is `0110` (6). `~a` flips all 32 bits, giving −13, because in two’s complement `~x == -x - 1`. That identity is worth memorising: `~0` is −1, `~-1` is 0.'],
      table: [['a', 'b', 'a & b', 'a | b', 'a ^ b'], ['0', '0', '0', '0', '0'], ['0', '1', '0', '1', '1'], ['1', '0', '0', '1', '1'], ['1', '1', '1', '1', '0']],
      c: ['key', '& keeps, | sets, ^ toggles, ~ flips everything; ~x == −x − 1.'], on: ['logic', 'bits'], o: { mem: { c: ['a = 1100', 'b = 1010', 'a & b = 1000', 'a | b = 1110', 'a ^ b = 0110'], hl: [2, 3, 4] } }, note: '12 & 10 = 8   12 | 10 = 14   12 ^ 10 = 6   ~12 = -13', m: ['&', '1000', '8'] },
    { tag: 'CONCEPT', n: 'Left shift', h: '`<<` shifts left and fills with zeros',
      p: ['`x << n` moves every bit n places to the left and fills the right with zeros. Each step doubles the value, so `x << n` equals `x * 2ⁿ` as long as nothing falls off the top: `1 << 10` is 1024, `3 << 4` is 48. `1 << n` is the standard way to build a **single-bit mask** for bit n.',
        'Bits that move past bit 31 are lost, and the sign bit can change: `1 << 31` is `Integer.MIN_VALUE` (−2 147 483 648), and `1 << 32` is **1**, not 0, because of the shift-distance rule a few steps ahead. For masks above bit 30 use `long`: `1L << 40`. Writing `1 << 40` and storing it in a `long` is a classic bug: the shift happens in `int` first.'],
      c: ['warn', '`long mask = 1 << 40;` shifts an int: the result is 256, not 2⁴⁰. Write `1L << 40`.'], on: ['shift'], dim: ['mask'], o: { mem: { c: ['1 << 0 = 1', '1 << 3 = 8', '1 << 10 = 1024', '1 << 31 = MIN_VALUE', '1L << 40 = 1099511627776'], hl: [3] } }, note: 'x << n  ==  x * 2^n   (until bits fall off)', m: ['<<', '1000', '8'] },
    { tag: 'CONCEPT', n: 'Right shifts', h: '`>>` copies the sign bit, `>>>` fills with zero',
      p: ['`>>` is the **arithmetic** (signed) right shift: it moves bits right and fills the left with copies of the **sign bit**. For non-negative values it divides by 2ⁿ, rounding down; for negative values it stays negative and rounds toward minus infinity: `-16 >> 2` is −4, `-1 >> 5` is still −1, `-7 >> 1` is −4 (while `-7 / 2` is −3).',
        '`>>>` is the **logical** (unsigned) right shift: it always fills with zeros, so a negative number becomes a large positive one. `-1 >>> 28` is 15 (the top four bits), `-16 >>> 2` is 1 073 741 820. C has no `>>>` because its unsigned types carry the meaning; Java added the operator because it has no unsigned `int`. It is how the JDK extracts the high bits of a hash and computes unsigned midpoints.'],
      c: ['key', '>> keeps the sign (divide, round down); >>> treats the value as unsigned. They differ only for negative numbers.'], on: ['shift'], o: { mem: { c: ['-16 >> 2 = -4', '-16 >>> 2 = 1073741820', '-7 >> 1 = -4', '-7 / 2 = -3'], hl: [1, 2] } }, note: '-1 >> 28 = -1      -1 >>> 28 = 15', m: ['>>>', '0…1111', '15'] },
    { tag: 'PROBLEM', n: 'Shift distance', h: 'Problem: shift distances are taken modulo 32',
      p: ['For an `int`, Java uses only the **low 5 bits** of the shift distance; for a `long`, the low 6. So `x << 32` is `x << 0`, which is `x`, and `x << 33` is `x << 1`. `1 << -1` is `1 << 31`. The rule mirrors what x86 CPUs do in hardware and avoids a check on every shift, but it surprises anyone who expects “shift everything out” to give 0.',
        'Code that computes a variable shift, such as building a mask of the lowest n bits with `(1 << n) - 1`, breaks at n = 32: it yields 0 instead of all ones. Handle the edge explicitly (`n == 32 ? -1 : (1 << n) - 1`) or use `long` and `-1L >>> (64 - n)` for 1 ≤ n ≤ 64. Shifts of `byte`, `short` and `char` promote to `int` first, so `(byte) -1 >>> 4` is a large positive int, not 15.'],
      c: ['warn', '`x << 32 == x` for an int. A shift never clears all bits when the distance equals the width.'], bad: ['shift'], o: { mem: { c: ['1 << 32 = 1', '1 << 33 = 2', '1L << 64 = 1', '(1 << 32) - 1 = 0 ✗'], hl: [0, 3] } }, note: 'int lowMask = (1 << n) - 1;   // wrong for n = 32', m: ['<<', 'n & 31', '1'] },
    { tag: 'CONCEPT', n: 'Masks', h: 'Set, clear, toggle and test with masks',
      p: ['A **mask** is a number whose 1-bits select positions. With `int mask = 1 << k;`: **set** bit k with `x | mask`, **clear** it with `x & ~mask`, **toggle** it with `x ^ mask`, **test** it with `(x & mask) != 0`. Wider masks select fields: `x & 0xFF` keeps the low byte, `(x >>> 8) & 0xFF` extracts the second byte.',
        'Flags are named masks: `static final int READ = 1, WRITE = 1 << 1, EXEC = 1 << 2;`. A permission set is one `int`: `int perms = READ | WRITE;`, `boolean canWrite = (perms & WRITE) != 0;`, `perms &= ~WRITE;` to revoke. Write the test as `!= 0`, not `== 1` or `> 0`: `(perms & WRITE)` is 2, and for bit 31 the result is negative.'],
      table: [['Goal', 'Expression'], ['Set bit k', 'x | (1 << k)'], ['Clear bit k', 'x & ~(1 << k)'], ['Toggle bit k', 'x ^ (1 << k)'], ['Test bit k', '(x & (1 << k)) != 0'], ['Low byte', 'x & 0xFF'], ['Byte 1', '(x >>> 8) & 0xFF']],
      c: ['tip', 'Test flags with `(x & FLAG) != 0`. Comparing with 1 or > 0 breaks for higher bits and bit 31.'], on: ['mask'], o: { mem: { c: ['READ 001', 'WRITE 010', 'EXEC 100', 'perms = 011'], hl: [3] } }, note: 'perms |= EXEC;   perms &= ~WRITE;   (perms & READ) != 0', m: ['|', '0111', '7'] },
    { tag: 'CONCEPT', n: 'Classic tricks', h: 'The bit tricks interviewers ask for',
      p: ['`x & (x - 1)` **clears the lowest set bit**: subtracting 1 turns the lowest 1 into 0 and the zeros below it into 1s, and AND removes them all. So `n > 0 && (n & (n - 1)) == 0` tests whether n is a **power of two**, and repeating `x &= x - 1` until zero counts the set bits (Kernighan’s method). `x & -x` **isolates** the lowest set bit, because `-x == ~x + 1`.',
        'XOR has two useful laws: `a ^ a == 0` and `a ^ 0 == a`, and it is commutative. So XOR-ing a list where every number appears twice except one leaves the single one, a common interview question. `a ^= b; b ^= a; a ^= b;` swaps without a temporary (cute, but slower to read and wrong if a and b are the same array slot). `(a ^ b) < 0` tests whether two ints have different signs.'],
      c: ['key', 'n & (n − 1) clears the lowest 1; n & −n keeps only it; a ^ a = 0.'], on: ['logic', 'mask'], o: { mem: { c: ['n = 1011000', 'n - 1 = 1010111', 'n & (n-1) = 1010000', 'n & -n = 0001000'], hl: [2, 3] } }, note: 'boolean pow2 = n > 0 && (n & (n - 1)) == 0;', m: ['&', '1010000', '80'] },
    { tag: 'CONCEPT', n: 'JDK helpers', h: 'Let the JDK do it: `Integer` and `Long` bit methods',
      p: ['`Integer` and `Long` have intrinsic bit helpers that the JIT turns into single CPU instructions: `bitCount(x)` (population count), `numberOfLeadingZeros`, `numberOfTrailingZeros`, `highestOneBit`, `lowestOneBit`, `rotateLeft`, `rotateRight`, `reverse`, `reverseBytes`, and `toBinaryString`, `toHexString` for display. `Integer.toBinaryString(-1)` prints 32 ones.',
        'Java has no unsigned `int`, but since **Java 8** the wrappers offer unsigned views of the same bits: `Integer.toUnsignedString(-1)` is `4294967295`, `Integer.divideUnsigned`, `Integer.compareUnsigned`, `Integer.parseUnsignedInt`, `Byte.toUnsignedInt(b)` (same as `b & 0xFF`). Java 19 added `Integer.compress` and `expand` (bit gather/scatter, PEXT/PDEP on x86).'],
      c: ['tip', 'Prefer `Integer.bitCount(x)` over a hand loop: it is an intrinsic, and readers know what it means.'], on: ['bits'], dim: ['shift'], o: { mem: { c: ['bitCount(0b1011) = 3', 'numberOfTrailingZeros(8) = 3', 'highestOneBit(100) = 64', 'toUnsignedString(-1) = 4294967295'], hl: [0] } }, note: 'Integer.bitCount(255) == 8   Integer.highestOneBit(100) == 64', m: ['bitCount', '1011', '3'], v: 'Java 8' },
    { tag: 'CASE', n: 'HashMap', h: 'Case: how `HashMap` uses bits',
      p: ['A `HashMap` table always has a power-of-two length n. Instead of `hash % n` (slow division, and wrong for negative hashes), it computes the bucket as `hash & (n - 1)`: for n = 16, `n - 1` is `0b1111`, so the AND keeps the low 4 bits, always 0–15, even for negative hashes. When a constructor gets an odd capacity, `tableSizeFor` rounds it up to the next power of two with bit operations.',
        'Keeping only the low bits wastes the high ones, so a poor `hashCode` that varies only in high bits would pile into one bucket. `HashMap.hash` therefore spreads them: `h ^ (h >>> 16)` folds the top 16 bits into the bottom 16. M14 covers the rest of the internals; here it is enough to recognise that two of the most-used lines in the JDK are a mask and an unsigned shift.'],
      c: ['key', 'For a power of two n, `h & (n - 1)` equals `floorMod(h, n)`: a mask replaces the modulo.'], on: ['mask', 'shift'], o: { mem: { c: ['h = hashCode()', 'h ^ (h >>> 16)', '& (16 - 1) = & 1111', 'bucket 0..15'], hl: [1, 2] } }, note: 'static int hash(Object k) { int h; return (h = k.hashCode()) ^ (h >>> 16); }', m: ['&', '1111', '0–15'] },
    { tag: 'CONCEPT', n: 'Packing', h: 'Packing several small values into one number',
      p: ['Bits let you store several fields in one `int` or `long`. An ARGB colour is four bytes: `int argb = (a << 24) | (r << 16) | (g << 8) | b;` and `int r = (argb >>> 16) & 0xFF;` gets red back. The same pattern encodes IP addresses, chess boards (a `long` per piece type: 64 squares), and timestamp-plus-counter IDs such as Twitter’s Snowflake (41 bits time, 10 bits machine, 12 bits sequence).',
        'Two details make packing correct. Mask each field **before** shifting it in, so a value with extra bits cannot overwrite its neighbour: `((r & 0xFF) << 16)`. And when unpacking, shift with `>>>` or mask after `>>`, because the top field can have the sign bit set: `(argb >> 24)` of an opaque colour is −1, while `(argb >>> 24)` is 255.'],
      c: ['warn', 'A `byte` used in a mask is sign-extended: `b << 8` for `byte b = (byte) 0xF0` gives a negative number. Use `(b & 0xFF) << 8`.'], on: ['mask', 'shift'], o: { mem: { c: ['A: bits 24–31', 'R: bits 16–23', 'G: bits 8–15', 'B: bits 0–7'], hl: [1] } }, note: 'int argb = (0xFF << 24) | (r << 16) | (g << 8) | b;', m: ['|', '8+8+8+8', '0xFF336699'] },
    { tag: 'TRADE-OFF', n: 'Readability', h: 'Trade-off: raw masks vs `EnumSet` and `BitSet`',
      p: ['Int flags are compact and fast, but they are not type-safe: any `int` can be passed where a permission set is expected, `READ | 64` compiles, and debugging shows a number. **`EnumSet`** gives the same speed (it is a bit vector of one `long` inside, for enums up to 64 constants) with names: `EnumSet.of(Perm.READ, Perm.WRITE)`, `perms.contains(Perm.EXEC)`. Effective Java item 36 says: use `EnumSet` instead of bit fields.',
        '**`BitSet`** is a growable bit vector for many bits indexed by number: sieves, Bloom filters, visited sets in graph search. Raw masks are still right at boundaries where bits are the format: file and network protocols, hashing, hardware registers, compact storage of millions of records. Inside your own code, prefer the type that says what it means.'],
      c: ['tip', 'Domain flags → EnumSet; many numbered bits → BitSet; wire formats and hashing → raw masks.'], on: ['mask'], dim: ['shift'], o: { mem: { c: ['int perms = READ | WRITE', 'EnumSet.of(READ, WRITE)', 'BitSet sieve = new BitSet(n)'], hl: [1] } }, note: 'EnumSet<Perm> p = EnumSet.of(Perm.READ, Perm.WRITE);  p.contains(Perm.EXEC)', m: ['EnumSet', 'long', '—'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What is the difference between `>>` and `>>>`?”',
      p: ['“Both shift right. `>>` is the arithmetic shift: it fills the vacated high bits with the sign bit, so negative numbers stay negative and the result is division by 2ⁿ rounded toward minus infinity. `>>>` is the logical shift: it fills with zeros, so it treats the value as unsigned. They differ only for negative numbers: `-8 >> 1` is −4, `-8 >>> 1` is 2 147 483 644.”',
        'Then show where it matters: “`>>>` is used for unsigned arithmetic because Java has no unsigned int, for example the overflow-safe midpoint `(low + high) >>> 1` and `HashMap`’s `h ^ (h >>> 16)`.” Add the gotchas: shift distances are taken mod 32 (mod 64 for long), and `byte` and `short` are promoted to `int` before shifting, so `>>>` on a negative byte does not give a small number.'],
      c: ['key', '>> preserves sign, >>> fills zeros; distances are mod 32/64; small types promote to int first.'], on: ['shift'], note: '-8 >> 1 = -4      -8 >>> 1 = 2147483644', m: ['>>>', '0111…', '2147483644'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: bitwise operators and patterns',
      p: ['`&` keeps, `|` sets, `^` toggles, `~` flips (`~x == −x − 1`). `<<` multiplies by powers of two, `>>` divides keeping the sign, `>>>` shifts in zeros. Shift distances use only the low 5 (int) or 6 (long) bits, and smaller types promote to `int` first.',
        'Masks select bits: set with `|`, clear with `& ~`, toggle with `^`, test with `(x & m) != 0`. `n & (n − 1)` clears the lowest 1, `n & −n` isolates it, `a ^ a == 0`. Use the `Integer`/`Long` helpers, `EnumSet` for named flags and `BitSet` for many bits.'],
      table: [['Operator', 'Meaning', 'Example'], ['&', 'AND: keep', '12 & 10 = 8'], ['|', 'OR: set', '12 | 10 = 14'], ['^', 'XOR: toggle', '12 ^ 10 = 6'], ['~', 'NOT: flip', '~12 = -13'], ['<<', 'shift left, ×2ⁿ', '3 << 4 = 48'], ['>>', 'signed right', '-16 >> 2 = -4'], ['>>>', 'unsigned right', '-1 >>> 28 = 15']],
      c: ['key', 'Think in binary columns, remember the mod-32 rule, and prefer named abstractions outside wire formats.'], on: ['bits', 'logic', 'shift', 'mask'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6, 7] } }, note: 'set |   clear & ~   toggle ^   test (x & m) != 0', m: ['all', '32/64', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Every operator in binary, the shift-distance rule, flag masks, the classic tricks and RGB packing.', src: `public class Main {
    static final int READ = 1, WRITE = 1 << 1, EXEC = 1 << 2;

    static String bin(int x) {
        return String.format("%8s", Integer.toBinaryString(x & 0xFF)).replace(' ', '0');
    }

    public static void main(String[] args) {
        int a = 0b1100, b = 0b1010;
        System.out.println(bin(a & b) + " " + bin(a | b) + " " + bin(a ^ b) + " " + (~a));
        System.out.println((-16 >> 2) + " " + (-16 >>> 2) + " " + (-1 >>> 28) + " " + (-7 >> 1) + " " + (-7 / 2));
        System.out.println((1 << 31) + " " + (1 << 32) + " " + (1 << 33) + " " + (1L << 40));

        int perms = READ | WRITE;
        perms |= EXEC;
        perms &= ~WRITE;
        System.out.println(bin(perms) + " read=" + ((perms & READ) != 0) + " write=" + ((perms & WRITE) != 0));

        int n = 0b1011000;
        System.out.println(bin(n & (n - 1)) + " " + bin(n & -n) + " " + Integer.bitCount(n));
        for (int x : new int[] {1, 6, 64, 0, 1024}) {
            System.out.print(x + ":" + (x > 0 && (x & (x - 1)) == 0) + " ");
        }
        System.out.println();

        int single = 0;
        for (int x : new int[] {4, 7, 9, 7, 4}) single ^= x;
        System.out.println("single = " + single);

        int r = 0x33, g = 0x66, bl = 0x99;
        int argb = (0xFF << 24) | (r << 16) | (g << 8) | bl;
        System.out.println(Integer.toHexString(argb) + " alpha>>24=" + (argb >> 24) + " alpha>>>24=" + (argb >>> 24) + " green=" + ((argb >>> 8) & 0xFF));
        System.out.println(Integer.toUnsignedString(-1) + " " + Integer.highestOneBit(100) + " " + Integer.numberOfTrailingZeros(8));
    }
}`, out: `00001000 00001110 00000110 -13
-4 1073741820 15 -4 -3
-2147483648 1 2 1099511627776
00000101 read=true write=false
01010000 00001000 3
1:true 6:false 64:true 0:false 1024:true
single = 9
ff336699 alpha>>24=-1 alpha>>>24=255 green=102
4294967295 64 3` },
  codes: [
    { title: 'JAVA', name: 'Flags.java', note: 'The same permission set with int masks and with EnumSet. EnumSet is backed by one long but keeps the names and the type.', src: `import java.util.EnumSet;

public class Flags {
    enum Perm { READ, WRITE, EXEC }

    public static void main(String[] args) {
        EnumSet<Perm> perms = EnumSet.of(Perm.READ, Perm.WRITE);
        perms.add(Perm.EXEC);
        perms.remove(Perm.WRITE);
        System.out.println(perms + " canWrite=" + perms.contains(Perm.WRITE));
        System.out.println(EnumSet.complementOf(perms));
    }
}`, out: `[READ, EXEC] canWrite=false
[WRITE]` },
  ],
  quiz: [
    ['What is `12 ^ 10`?', ['6', '14', '8'], 0, '1100 ^ 1010 = 0110.'],
    ['What is `-1 >>> 28`?', ['-1', '15', '0'], 1, 'Zeros shift in from the left, leaving the top four ones.'],
    ['What is `1 << 32` for an int?', ['0', '1', '4294967296'], 1, 'Only the low 5 bits of the distance are used: 32 & 31 = 0.'],
  ],
  cheat: ['`&` keep · `|` set · `^` toggle · `~` flip; `~x == -x - 1`.', '`<<` ×2ⁿ (fills 0); `>>` keeps sign (rounds toward −∞); `>>>` fills 0 (unsigned).', 'Shift distance uses low 5 bits (int) / 6 bits (long): `1 << 32 == 1`.', 'byte/short/char promote to int before bit ops: use `b & 0xFF` for unsigned.', 'Set `x | m`, clear `x & ~m`, toggle `x ^ m`, test `(x & m) != 0`.', '`n & (n-1)` clears lowest 1 (power-of-two test); `n & -n` isolates it; `a ^ a == 0`.', 'HashMap: bucket = `h & (n-1)`, spread = `h ^ (h >>> 16)`.', 'Prefer `Integer.bitCount`, `EnumSet` (named flags), `BitSet` (many bits).'],
}),
'integer-overflow': lesson({
  min: 22,
  learn: ['Explain why `int` arithmetic wraps around instead of throwing', 'Detect overflow with `Math.addExact`, `multiplyExact`, `toIntExact` and friends', 'Know the `Integer.MIN_VALUE` quirks: `abs`, negation, division by −1', 'Compute division and remainder of negative numbers, and use `floorDiv`, `floorMod`, `ceilDiv`', 'Spot overflow bugs in comparators, hash indexing and time arithmetic', 'Choose between `long`, exact methods, saturation and `BigInteger`'],
  met: ['Value', 'Type', 'Wrapped?'],
  boxes: [['val', 'Value', 'chip', 'true result'], ['wrap', 'Wrap-around', 'route', 'mod 2³²'], ['exact', 'Exact methods', 'shield', 'throw on overflow'], ['div', 'Division', 'scale', 'truncate · floor']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE INT CIRCLE', c: ['… 2147483646', '2147483647 (MAX)', '-2147483648 (MIN)', '-2147483647 …', '-1', '0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What happens when an `int` gets too big?',
      p: ['`Integer.MAX_VALUE + 1` does not throw, does not become a `long`, and does not stop at the maximum. It becomes `Integer.MIN_VALUE`, −2 147 483 648. Java integer arithmetic is **modular**: results are computed exactly and then reduced to 32 (or 64) bits. A counter that passes two billion turns negative, a product of two large `int`s turns into an unrelated number, and nothing in the program notices.',
        'This lesson covers where overflow happens, the `Math.*Exact` methods that detect it, the strange corner of `Integer.MIN_VALUE`, and the rules for division and remainder of negative numbers, which are a separate source of off-by-one bugs. Each topic comes with a real failure from production code.'],
      c: ['key', 'int and long arithmetic wrap around silently. Detection is your job.'], on: ['val', 'wrap'], o: { mem: { hl: [1, 2] } }, note: 'Integer.MAX_VALUE + 1 == Integer.MIN_VALUE   // true', m: ['2³¹', 'int', 'yes'] },
    { tag: 'THEORY', n: 'Wrap-around', h: 'Theory: arithmetic modulo 2³²',
      p: ['The JVM computes `iadd`, `isub` and `imul` on 32-bit registers and keeps the **low 32 bits** of the true result, read as two’s complement. Picture the `int` values on a circle: going one step past `MAX_VALUE` lands on `MIN_VALUE`. `long` does the same modulo 2⁶⁴. The specification states this explicitly: integer operators never indicate overflow, only `/` and `%` by zero throw.',
        'Wrap-around is not random: `(a + b) - b == a` always holds, even when `a + b` overflowed, because modular arithmetic is consistent. That is why hash functions (`31 * h + c`) can overflow on purpose and still work. The problem is only when the **meaning** of the number is a quantity: a count, a size, a time, an amount of money. Then a wrapped value is a wrong value.'],
      c: ['tip', 'Overflow is fine for hashing and checksums, where only the bits matter. It is a bug wherever the number is a quantity.'], on: ['wrap'], dim: ['div'], o: { mem: { hl: [1, 2] } }, note: '2_000_000_000 + 2_000_000_000 == -294_967_296', m: ['4e9', 'int', 'yes'] },
    { tag: 'CONCEPT', n: 'Where it hides', h: 'Where overflow hides: products and intermediate results',
      p: ['Sums of a few `int`s rarely overflow; **products** do. `int bytes = 1024 * 1024 * 1024 * 4;` is 0. `int seconds = days * 24 * 60 * 60;` overflows at 24 856 days, and `* 1000` for milliseconds overflows after 24.8 days. Squaring overflows at 46 341. The final value may even fit in an `int` while an **intermediate** result does not: `a * b / c` can be wrong although the answer is small.',
        'Assigning to a `long` does not help, because the right side is computed first in `int` (type-conversion lesson): `long total = count * price;` with two `int`s overflows before widening. Make one operand `long` at the start, `(long) count * price`, or declare the inputs `long`. Loops that accumulate (`sum += x`) need a `long` accumulator even when every element is a small `int`.'],
      c: ['warn', '`long r = a * b;` with int a, b overflows first. Write `(long) a * b`.'], bad: ['val'], on: ['wrap'], o: { mem: { c: ['46341 * 46341 → -2147479015', '1024³ * 4 → 0', 'days * 86_400_000 → wraps after 24.8 days'], hl: [1] } }, note: 'long total = count * price;   // computed in int, then widened', m: ['46341²', 'int', 'yes'] },
    { tag: 'SOLUTION', n: 'Exact methods', h: 'Detect overflow with `Math.*Exact`',
      p: ['**Java 8** added `Math.addExact`, `subtractExact`, `multiplyExact`, `incrementExact`, `decrementExact`, `negateExact` and `toIntExact`, each for `int` and `long`. They return the normal result, or throw `ArithmeticException("integer overflow")` when the true result does not fit. The JIT compiles them to the CPU’s overflow flag check, so they are almost free. Java 9 added `multiplyExact(long, int)` and `Math.multiplyHigh`; **Java 15** added `absExact`.',
        'Use them where a wrong number is worse than an exception: money, quantities, sizes, array capacity calculations, anything derived from user input. `int newCapacity = Math.multiplyExact(capacity, 2);` turns a silent negative capacity into a clear error. **Java 18** added `Math.ceilDiv`, and **Java 21** `Math.clamp(value, min, max)` for keeping a `long` inside an `int` range.'],
      c: ['key', 'Math.addExact / multiplyExact / toIntExact throw ArithmeticException instead of wrapping.'], on: ['exact'], bad: ['wrap'], o: { mem: { c: ['addExact(MAX, 1) → ArithmeticException', 'multiplyExact(46341, 46341) → throws', 'toIntExact(3e9L) → throws', 'absExact(MIN) → throws'], hl: [0] } }, note: 'int total = Math.addExact(a, b);   // throws ArithmeticException: integer overflow', m: ['MAX+1', 'int', 'throws'], v: 'Java 8' },
    { tag: 'PROBLEM', n: 'MIN_VALUE', h: 'Problem: `Integer.MIN_VALUE` has no positive twin',
      p: ['The range is −2³¹ … 2³¹−1, so +2³¹ does not exist. Negating `MIN_VALUE` therefore wraps back to itself: `-Integer.MIN_VALUE == Integer.MIN_VALUE`. `Math.abs(Integer.MIN_VALUE)` is **negative** (the Javadoc says so). `Integer.MIN_VALUE / -1` is `MIN_VALUE` as well: the one integer division whose result overflows, and Java defines it to wrap instead of throwing (on x86 the raw instruction traps, so the JVM checks for this case).',
        'The classic victim is hashing: `int bucket = Math.abs(key.hashCode()) % n;` returns a negative index for the one key in four billion whose hash is `MIN_VALUE` (the string `"polygenelubricants"` is a famous example). Use `Math.floorMod(hash, n)` or `(hash & 0x7FFF_FFFF) % n`. `Math.absExact(x)` (Java 15) throws instead of returning a negative value.'],
      c: ['warn', '`Math.abs(x) % n` can be negative. Use `Math.floorMod(x, n)` for indexes.'], bad: ['val', 'wrap'], o: { mem: { c: ['-MIN == MIN', 'Math.abs(MIN) == MIN', 'MIN / -1 == MIN', 'MIN % -1 == 0'], hl: [1] } }, note: 'Math.abs(Integer.MIN_VALUE)   // -2147483648', m: ['MIN', 'int', 'yes'] },
    { tag: 'THEORY', n: 'Negative division', h: 'Theory: `/` truncates toward zero, `%` follows',
      p: ['Java integer division **truncates toward zero**: `7 / 2` is 3 and `-7 / 2` is −3. The remainder is defined to satisfy `(a / b) * b + a % b == a`, so its sign follows the **dividend**: `-7 % 2` is −1. This matches C99 and most CPUs, but not mathematics, where division rounds down (floor) and the modulo of a positive divisor is never negative. Python’s `//` and `%` use floor; Java does not.',
        'Floor and truncation agree for non-negative operands, which is why tests with positive numbers pass and production with negative ones fails: bucketing timestamps before 1970, grid coordinates left of the origin, day-of-week from a negative offset, circular buffers stepping backwards. Whenever an operand can be negative, decide whether you want truncation or floor, and write it explicitly.'],
      table: [['a', 'b', 'a / b', 'a % b', 'floorDiv', 'floorMod'], ['7', '2', '3', '1', '3', '1'], ['-7', '2', '-3', '-1', '-4', '1'], ['7', '-2', '-3', '1', '-4', '-1'], ['-7', '-2', '3', '-1', '3', '-1']],
      c: ['key', '`/` truncates toward 0; `%` has the dividend’s sign. Floor semantics need floorDiv / floorMod.'], on: ['div'], dim: ['wrap'], o: { mem: { c: ['-7 / 2 = -3 (truncate)', '-7 % 2 = -1', 'floorDiv(-7, 2) = -4', 'floorMod(-7, 2) = 1'], hl: [2, 3] } }, note: '(a / b) * b + (a % b) == a   // always', m: ['-7/2', 'int', '-3'] },
    { tag: 'SOLUTION', n: 'floorDiv/floorMod', h: 'Floor division and modulo: `Math.floorDiv`, `floorMod`, `ceilDiv`',
      p: ['`Math.floorDiv(a, b)` rounds toward minus infinity and `Math.floorMod(a, b)` returns a result with the sign of the **divisor**, so for a positive n, `floorMod(x, n)` is always in `0 … n−1`: exactly what array indexes, clock arithmetic and hash buckets need. Both arrived in **Java 8**. `floorMod(-1, 7)` is 6, so “one day before Sunday (0)” correctly gives Saturday (6).',
        '**Java 18** added `Math.ceilDiv`, `ceilMod` and `ceilDivExact`. `ceilDiv(total, pageSize)` is the number of pages needed, replacing the error-prone `(total + pageSize - 1) / pageSize`, which overflows when total is near `MAX_VALUE` and is wrong for negatives. `Math.divideExact` (Java 18) throws for the single overflowing case `MIN_VALUE / -1`.'],
      c: ['tip', 'Pages = Math.ceilDiv(total, size). Index = Math.floorMod(x, n). Both are correct for negatives and near the limits.'], on: ['div', 'exact'], o: { mem: { c: ['floorMod(-1, 7) = 6', 'floorMod(-8, 3) = 1', 'ceilDiv(10, 3) = 4', 'ceilDiv(-10, 3) = -3'], hl: [0, 2] } }, note: 'int pages = Math.ceilDiv(totalItems, pageSize);   // Java 18', m: ['ceilDiv', 'int', 'no'], v: 'Java 18' },
    { tag: 'PROBLEM', n: 'Comparator', h: 'Problem: the subtraction comparator',
      p: ['A comparator must return negative, zero or positive. The shortcut `(a, b) -> a.age - b.age` works for ages, but `(a, b) -> a.id - b.id` with large or negative values overflows: comparing 2 000 000 000 with −2 000 000 000 gives a negative difference, claiming the larger is smaller. Sorting then produces garbage, or `TimSort` detects the inconsistency and throws `IllegalArgumentException: Comparison method violates its general contract!`.',
        'Use `Integer.compare(a, b)` (Java 7), `Long.compare`, or `Comparator.comparingInt(P::id)` (Java 8), which compare without subtracting. The same applies to `compareTo` implementations and to the old idiom of returning `(int) (x - y)` for longs, which truncates as well as overflows. In code review, any comparator with a minus sign deserves a second look.'],
      c: ['warn', '`return a - b;` is not a valid comparator for arbitrary ints. Use `Integer.compare(a, b)`.'], bad: ['wrap'], on: ['val'], o: { mem: { c: ['a = 2_000_000_000', 'b = -2_000_000_000', 'a - b = -294967296 (says a < b ✗)', 'Integer.compare(a, b) = 1 ✓'], hl: [2] } }, note: 'list.sort((x, y) -> x.id() - y.id());   // overflows for large ids', m: ['a - b', 'int', 'yes'] },
    { tag: 'CASE', n: 'Real failures', h: 'Case: counters that ran out',
      p: ['In 2015 the US FAA ordered Boeing 787 operators to power-cycle the plane’s generator control units at least every 248 days. A counter of hundredths of a second in a signed 32-bit integer overflows after 2³¹ / 100 / 86 400 ≈ 248.55 days, and the units would then fail at the same moment, cutting electrical power. The fix until the software update was literally “turn it off and on again”.',
        'In 2014 YouTube’s view counter for “Gangnam Style” approached 2 147 483 647 and was moved to 64-bit integers. The 2038 problem is the same bug for 32-bit Unix timestamps in C code. The common thread: a value that grows with time or usage, stored in a type sized for the expected values at design time. In Java, use `long` for anything that counts time or events.'],
      c: ['key', 'Counters that grow with time or traffic belong in a long; 2³¹ hundredths of a second is only 248 days.'], bad: ['val', 'wrap'], o: { mem: { c: ['2³¹ / 100 Hz → 248.55 days', '2³¹ views → YouTube 2014', '2³¹ seconds → 19 Jan 2038'], hl: [0] } }, note: 'int centis = uptimeCentis + 1;   // negative after 248.55 days', m: ['2³¹', 'int', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Strategies', h: 'Trade-off: wrap, throw, saturate or widen',
      p: ['There are four answers to “what if it does not fit”. **Wrap** (plain operators) is right for hashing, checksums, random-number generators and sequence numbers compared with wrap-aware logic. **Throw** (`*Exact`) is right when an overflow means invalid input or a bug. **Saturate** (clamp at the limit with `Math.clamp`, Java 21) suits metrics, progress bars and signal processing, where “very large” is good enough.',
        '**Widen** is often the simplest: compute in `long`, where 9.2 × 10¹⁸ is out of reach for most counts, then convert with `toIntExact` at the boundary. When even `long` is not enough, as in factorials, cryptography or exact money with many digits, use `BigInteger` or `BigDecimal` (next lesson), at a cost of 10–100× in speed and allocation.'],
      table: [['Strategy', 'How', 'Use for'], ['Wrap', '+ - *', 'hashes, checksums, PRNG'], ['Throw', 'Math.addExact', 'money, sizes, input'], ['Saturate', 'Math.clamp (21)', 'metrics, progress'], ['Widen', 'long, then toIntExact', 'counters, sums'], ['Arbitrary', 'BigInteger', 'factorials, crypto']],
      c: ['tip', 'Default: compute sums and products in long, use *Exact at boundaries, BigInteger when long is not enough.'], on: ['exact', 'val'], o: { mem: { c: ['wrap', 'throw', 'saturate', 'widen'], hl: [1, 3] } }, note: 'int pct = (int) Math.clamp(done * 100L / total, 0, 100);   // Java 21', m: ['any', 'long', 'no'], v: 'Java 21' },
    { tag: 'CONCEPT', n: 'Floating overflow', h: 'Floating point overflows differently',
      p: ['`double` and `float` do not wrap: when a result exceeds `Double.MAX_VALUE` (about 1.8 × 10³⁰⁸) it becomes `Infinity`, and tiny results **underflow** gradually to subnormal numbers and then 0.0. `Double.MAX_VALUE * 2` is `Infinity`; `Infinity - Infinity` is `NaN`. Once an Infinity or NaN appears it spreads through every later calculation.',
        'There is a subtler failure: **loss of precision** long before overflow. A `double` represents integers exactly only up to 2⁵³ (about 9 × 10¹⁵); above that, `d + 1 == d`. A `float` stops at 2²⁴, 16 777 216, so a `float` counter stops counting there. Converting a huge `double` to `long` clamps to `Long.MAX_VALUE`. None of these throw: check with `Double.isFinite(x)` where it matters.'],
      c: ['warn', 'A float counter stops at 16 777 216: adding 1 no longer changes it.'], on: ['val'], dim: ['wrap'], o: { mem: { c: ['MAX_VALUE * 2 → Infinity', 'Infinity - Infinity → NaN', '2⁵³ + 1 == 2⁵³ (double)', '16777216f + 1 == 16777216f'], hl: [3] } }, note: 'float f = 16_777_216f;  f + 1 == f   // true', m: ['2²⁴', 'float', 'stuck'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What is `Math.abs(Integer.MIN_VALUE)`?”',
      p: ['“It is `Integer.MIN_VALUE` itself, a negative number. The int range is −2³¹ to 2³¹−1, so +2³¹ cannot be represented; negation wraps around to the same bit pattern, `1000…0`. The same happens with `-Integer.MIN_VALUE` and with `Integer.MIN_VALUE / -1`.”',
        'Then the practical consequence: “so `Math.abs(hashCode()) % n` can produce a negative array index. Use `Math.floorMod(hash, n)` or mask off the sign bit. If I need an absolute value that must be non-negative, `Math.absExact` (Java 15) throws instead.” Mentioning that Java arithmetic never throws on overflow, and naming `Math.addExact`, completes the answer.'],
      c: ['key', 'abs(MIN_VALUE) is MIN_VALUE; use floorMod for indexes and absExact when you must fail.'], on: ['exact'], bad: ['wrap'], note: 'Math.abs(Integer.MIN_VALUE) == Integer.MIN_VALUE   // true', m: ['MIN', 'int', 'yes'], v: 'Java 15' },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: overflow and division rules',
      p: ['int and long arithmetic wraps modulo 2³² and 2⁶⁴ without any error; only division and remainder by zero throw. Overflow hides in products and intermediates, and assigning to a `long` afterwards is too late. `Math.*Exact` detects it. `MIN_VALUE` has no positive twin, so `abs`, negation and `/ -1` return it unchanged.',
        'Integer `/` truncates toward zero and `%` takes the dividend’s sign; `floorDiv`, `floorMod` (Java 8) and `ceilDiv` (Java 18) give floor and ceiling semantics. Compare with `Integer.compare`, not subtraction. Floating point overflows to Infinity and loses integer precision past 2⁵³ (double) or 2²⁴ (float).'],
      table: [['Expression', 'Result'], ['MAX_VALUE + 1', 'MIN_VALUE'], ['Math.addExact(MAX_VALUE, 1)', 'ArithmeticException'], ['Math.abs(MIN_VALUE)', 'MIN_VALUE'], ['MIN_VALUE / -1', 'MIN_VALUE'], ['-7 / 2,  -7 % 2', '-3,  -1'], ['floorDiv(-7, 2), floorMod(-7, 2)', '-4,  1'], ['ceilDiv(10, 3)', '4']],
      c: ['key', 'Widen early, check with *Exact at boundaries, and pick truncation or floor deliberately for negatives.'], on: ['val', 'wrap', 'exact', 'div'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'silent wrap · *Exact throws · floorMod for indexes · Integer.compare for ordering', m: ['all', 'int/long', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Wrap-around, the exact methods, MIN_VALUE corner cases, truncating vs floor division, and the subtraction-comparator bug.', src: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        System.out.println(Integer.MAX_VALUE + 1);
        System.out.println(2_000_000_000 + 2_000_000_000);
        int a = 100_000, b = 300_000;
        long wrong = a * b, right = (long) a * b;
        System.out.println(wrong + " vs " + right);

        try {
            Math.multiplyExact(a, b);
        } catch (ArithmeticException e) {
            System.out.println("multiplyExact: " + e.getMessage());
        }

        int min = Integer.MIN_VALUE;
        System.out.println((-min) + " " + Math.abs(min) + " " + (min / -1) + " " + (min % -1));
        System.out.println(Math.abs("polygenelubricants".hashCode()) % 10 + " vs " + Math.floorMod("polygenelubricants".hashCode(), 10));

        System.out.println(-7 / 2 + " " + -7 % 2 + " " + Math.floorDiv(-7, 2) + " " + Math.floorMod(-7, 2));
        System.out.println(Math.floorMod(-1, 7) + " " + Math.ceilDiv(10, 3) + " " + Math.ceilDiv(-10, 3));

        List<Integer> ids = new ArrayList<>(Arrays.asList(2_000_000_000, -2_000_000_000, 0));
        ids.sort((x, y) -> x - y);
        System.out.println("subtraction: " + ids);
        ids.sort(Integer::compare);
        System.out.println("compare:     " + ids);

        float f = 16_777_216f;
        System.out.println((f + 1 == f) + " " + Double.MAX_VALUE * 2 + " " + Math.clamp(5_000_000_000L, 0, 100));
    }
}`, out: `-2147483648
-294967296
-64771072 vs 30000000000
multiplyExact: integer overflow
-2147483648 -2147483648 -2147483648 0
-8 vs 2
-3 -1 -4 1
6 4 -3
subtraction: [2000000000, -2000000000, 0]
compare:     [-2000000000, 0, 2000000000]
true Infinity 100` },
  quiz: [
    ['What is `Integer.MAX_VALUE + 1`?', ['ArithmeticException', 'Integer.MIN_VALUE', '2147483648'], 1, 'int arithmetic wraps silently.'],
    ['What is `Math.abs(Integer.MIN_VALUE)`?', ['2147483648', 'Integer.MAX_VALUE', 'Integer.MIN_VALUE'], 2, '+2³¹ is not representable, so it wraps back.'],
    ['What is `Math.floorMod(-1, 7)`?', ['-1', '6', '1'], 1, 'floorMod has the sign of the divisor.'],
  ],
  cheat: ['int/long arithmetic wraps mod 2³²/2⁶⁴; never throws (except / and % by 0).', '`long r = a * b` overflows in int first: `(long) a * b`.', '`Math.addExact/subtractExact/multiplyExact/toIntExact/negateExact` (8), `absExact` (15) throw on overflow.', '`-MIN == MIN`, `abs(MIN) == MIN`, `MIN / -1 == MIN`.', '`/` truncates toward 0; `%` takes dividend’s sign: `-7 % 2 == -1`.', '`floorDiv`/`floorMod` (8): floor; `ceilDiv` (18); `Math.clamp` (21).', 'Index from hash: `Math.floorMod(h, n)`, never `Math.abs(h) % n`.', 'Comparators: `Integer.compare(a, b)`, never `a - b`.'],
}),
'bigdecimal-biginteger': lesson({
  min: 24,
  learn: ['Explain why `double` is wrong for money and what `BigDecimal` stores instead', 'Create a `BigDecimal` correctly: from a String or `valueOf`, never `new BigDecimal(double)`', 'Control scale and rounding with `setScale`, `RoundingMode` and `MathContext`', 'Divide without the “non-terminating decimal expansion” exception', 'Tell `equals` from `compareTo` and avoid the HashSet trap', 'Use `BigInteger` for integers beyond `long`: factorials, powers, modular arithmetic'],
  met: ['Value', 'Scale', 'Exact?'],
  boxes: [['dbl', 'double', 'chart', 'binary fraction'], ['bd', 'BigDecimal', 'dollar', 'unscaled × 10⁻ˢᶜᵃˡᵉ'], ['round', 'Rounding', 'scale', 'RoundingMode'], ['bi', 'BigInteger', 'layers', 'any size integer']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BIGDECIMAL 123.45', c: ['unscaled = 12345', 'scale = 2', 'precision = 5', 'value = 12345 × 10⁻²'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does `0.1 + 0.2` cost banks money?',
      p: ['`System.out.println(0.1 + 0.2)` prints `0.30000000000000004`. A `double` stores a **binary** fraction, and 0.1 has no finite binary representation, just as 1/3 has none in decimal. For a measurement that error is irrelevant. For money it is not: sum a million prices and the cents drift, compare a total with `==` and it fails, round 2.675 to two places and get 2.67 because the stored value is 2.67499999….',
        'Java’s answer is `java.math.BigDecimal`: an exact decimal number of any size, with rounding you choose explicitly. Its companion `BigInteger` holds integers of any size. Both are immutable objects, slower than primitives, and full of API traps that interviews like to probe: the `double` constructor, `divide` throwing, and `equals` disagreeing with `compareTo`.'],
      c: ['key', 'double is a binary approximation; BigDecimal is an exact decimal. Money needs exact decimals and explicit rounding.'], bad: ['dbl'], on: ['bd'], note: '0.1 + 0.2 = 0.30000000000000004   ·   BigDecimal: 0.1 + 0.2 = 0.3', m: ['0.3', '1', 'no'] },
    { tag: 'THEORY', n: 'Representation', h: 'Theory: unscaled value and scale',
      p: ['A `BigDecimal` is two numbers: an **unscaled value**, an arbitrary-size integer (a `BigInteger`, or a `long` when small), and a 32-bit **scale**. The value is `unscaled × 10^(−scale)`. So 123.45 is unscaled 12345 with scale 2; 1.50 is 150 with scale 2; 1.5 is 15 with scale 1. A negative scale means trailing zeros: 1.2E+3 is 12 with scale −2.',
        '**Precision** is the number of digits in the unscaled value: 5 for 123.45. Because the digits are stored as an integer in base 10 terms, every decimal fraction with finite digits is represented **exactly**, and addition, subtraction and multiplication are always exact. Only division and explicit rounding can lose digits, and only when you say how.'],
      c: ['key', 'value = unscaled × 10⁻ˢᶜᵃˡᵉ. 1.5 and 1.50 have the same value but different scales.'], on: ['bd'], dim: ['dbl'], o: { mem: { hl: [0, 1, 3] } }, note: 'new BigDecimal("123.45")  →  unscaled 12345, scale 2, precision 5', m: ['123.45', '2', 'yes'] },
    { tag: 'PROBLEM', n: 'Constructor trap', h: 'Problem: `new BigDecimal(0.1)` is not 0.1',
      p: ['`new BigDecimal(0.1)` converts the **double** exactly, and the double is already wrong: the result is `0.1000000000000000055511151231257827021181583404541015625`. The constructor faithfully preserves the binary error you were trying to escape. The Javadoc warns that this constructor “can be somewhat unpredictable”, and static analysis tools flag it.',
        'Create from text: `new BigDecimal("0.1")` is exactly 0.1 with scale 1. When you already hold a `double`, use `BigDecimal.valueOf(0.1)`, which goes through `Double.toString(0.1)`, the shortest decimal that round-trips, giving 0.1. For integers use `BigDecimal.valueOf(long)` or the constants `ZERO`, `ONE`, `TWO` (Java 19) and `TEN`. Best of all, keep money as text or `BigDecimal` all the way from input to database (`DECIMAL` columns, `ResultSet.getBigDecimal`).'],
      c: ['warn', 'Never `new BigDecimal(double)`. Use `new BigDecimal("0.1")` or `BigDecimal.valueOf(0.1)`.'], bad: ['dbl', 'bd'], o: { mem: { c: ['new BigDecimal(0.1) → 0.1000000000000000055511…', 'new BigDecimal("0.1") → 0.1', 'BigDecimal.valueOf(0.1) → 0.1'], hl: [0] } }, note: 'new BigDecimal(0.1)   // 0.1000000000000000055511151231257827021181583404541015625', m: ['0.1000…', '55', 'no'] },
    { tag: 'CONCEPT', n: 'Arithmetic', h: 'Immutable arithmetic: `add`, `subtract`, `multiply`',
      p: ['`BigDecimal` has no operators: `a + b` does not compile. You call methods, and every method returns a **new** object, because `BigDecimal` is immutable. The most common beginner bug is `total.add(price);` on its own line: it computes a sum and throws it away. Write `total = total.add(price);`. Immutability makes `BigDecimal` safe to share between threads and to use as a constant.',
        'The scales of results follow simple rules: `add` and `subtract` use the larger scale (1.5 + 1.25 = 2.75, scale 2), `multiply` adds the scales (1.5 × 1.25 = 1.875, scale 3). So multiplying prices by tax rates grows the number of digits, and you round once at the end with `setScale`. Each operation allocates, so `BigDecimal` is 10–100× slower than `long`; that rarely matters next to a database call.'],
      c: ['warn', '`total.add(x);` does nothing. BigDecimal is immutable: `total = total.add(x);`.'], on: ['bd'], o: { mem: { c: ['1.5 + 1.25 = 2.75 (scale 2)', '1.5 × 1.25 = 1.875 (scale 3)', 'total.add(x) → discarded!'], hl: [2] } }, note: 'BigDecimal total = BigDecimal.ZERO;   total = total.add(price);', m: ['2.75', '2', 'yes'] },
    { tag: 'THEORY', n: 'Rounding modes', h: 'Theory: the eight `RoundingMode`s',
      p: ['`RoundingMode` (Java 5) names eight rules. **UP** rounds away from zero, **DOWN** toward zero (truncation), **CEILING** toward +∞, **FLOOR** toward −∞. The three HALF modes round to the nearest neighbour and differ only on an exact tie: **HALF_UP** sends .5 away from zero (school rounding), **HALF_DOWN** toward zero, **HALF_EVEN** to the even neighbour (2.5 → 2, 3.5 → 4). **UNNECESSARY** asserts no rounding is needed and throws if it is.',
        '**HALF_EVEN** is called banker’s rounding: over many values ties round up and down equally often, so sums do not drift upward. It is the default of `MathContext.DECIMAL64` and `DECIMAL128` and of IEEE 754 arithmetic. Which mode is correct is a **business** decision (tax law, exchange rules, invoice conventions), so make it an explicit, named constant rather than an accident.'],
      table: [['Mode', '2.5', '-2.5', '2.4', '2.6'], ['UP', '3', '-3', '3', '3'], ['DOWN', '2', '-2', '2', '2'], ['CEILING', '3', '-2', '3', '3'], ['FLOOR', '2', '-3', '2', '2'], ['HALF_UP', '3', '-3', '2', '3'], ['HALF_DOWN', '2', '-2', '2', '3'], ['HALF_EVEN', '2', '-2', '2', '3']],
      c: ['key', 'HALF_UP is school rounding; HALF_EVEN (banker’s) avoids bias in sums. Choose by business rule, not by habit.'], on: ['round'], o: { mem: { c: ['HALF_UP 2.5 → 3', 'HALF_EVEN 2.5 → 2', 'HALF_EVEN 3.5 → 4', 'DOWN 2.9 → 2'], hl: [1, 2] } }, note: 'new BigDecimal("2.345").setScale(2, RoundingMode.HALF_EVEN)   // 2.34', m: ['2.5', '0', 'tie'], v: 'Java 5' },
    { tag: 'CONCEPT', n: 'setScale', h: '`setScale` rounds to a number of decimal places',
      p: ['`amount.setScale(2, RoundingMode.HALF_UP)` returns a value with exactly two decimal places, rounding if digits are dropped and padding with zeros if the scale grows (1.5 → 1.50). `setScale(2)` without a mode is shorthand for `RoundingMode.UNNECESSARY`: it works when no digits are lost and throws `ArithmeticException: Rounding necessary` otherwise, which is useful as an assertion.',
        'Where to round matters as much as how. Round **once**, at the business boundary (the invoice line, the payment), not after every intermediate step: rounding a tax per line versus on the total can differ by a cent, and some tax rules require one or the other. With `double`, `Math.round(2.675 * 100) / 100.0` gives 2.68 or 2.67 depending on the binary error; with `BigDecimal("2.675").setScale(2, HALF_UP)` it is always 2.68.'],
      c: ['tip', 'Round once, where the business rule says, with an explicit RoundingMode.'], on: ['round', 'bd'], o: { mem: { c: ['1.5 → setScale(2) → 1.50', '2.675 → HALF_UP → 2.68', '2.675 → HALF_EVEN → 2.68', '2.665 → HALF_EVEN → 2.66'], hl: [1] } }, note: 'BigDecimal line = price.multiply(qty).setScale(2, RoundingMode.HALF_UP);', m: ['2.68', '2', 'yes'] },
    { tag: 'PROBLEM', n: 'Division', h: 'Problem: `divide` throws for 1 / 3',
      p: ['`BigDecimal.ONE.divide(new BigDecimal("3"))` throws `ArithmeticException: Non-terminating decimal expansion; no exact representable decimal result.` Without a scale or precision, `divide` must return the **exact** quotient, and 1/3 has infinitely many digits. It works for 1/4 (0.25) and 1/8 (0.125), so the bug passes tests that use friendly numbers and fails in production with a price split three ways.',
        'Always say how to round: `a.divide(b, 2, RoundingMode.HALF_EVEN)` for a fixed number of decimal places, or `a.divide(b, MathContext.DECIMAL128)` for 34 significant digits. For splitting money, do not just divide: splitting 100.00 in three gives 33.33 × 3 = 99.99, and the remaining cent must be allocated explicitly (give it to the first share), otherwise the books do not balance.'],
      c: ['warn', 'Never call `divide(b)` without a scale or MathContext unless the quotient is guaranteed to terminate.'], bad: ['bd'], on: ['round'], o: { mem: { c: ['1 / 4 → 0.25 ✓', '1 / 3 → ArithmeticException', '1 / 3 (scale 4, HALF_UP) → 0.3333', '100.00 / 3 → 33.33 + 33.33 + 33.34'], hl: [1] } }, note: 'ONE.divide(THREE)   // ArithmeticException: Non-terminating decimal expansion', m: ['1/3', '∞', 'no'] },
    { tag: 'CONCEPT', n: 'MathContext', h: '`MathContext`: precision instead of scale',
      p: ['`setScale` fixes digits **after the point**; a `MathContext` fixes the total number of **significant digits** plus a rounding mode. `new MathContext(5, RoundingMode.HALF_UP)` rounds 123.456789 to 123.46 and 0.000123456 to 0.00012346. The predefined `DECIMAL32`, `DECIMAL64` and `DECIMAL128` contexts give 7, 16 and 34 digits with HALF_EVEN, matching the IEEE 754 decimal formats.',
        'Use scale for money (cents are cents regardless of the amount) and `MathContext` for scientific or rate calculations where relative precision matters: interest rates, exchange rates, `sqrt` (Java 9: `bd.sqrt(MathContext.DECIMAL64)`). Methods such as `add`, `multiply`, `divide`, `pow` and `round` all have `MathContext` overloads.'],
      c: ['tip', 'Scale = digits after the point (money). MathContext = significant digits (rates, science).'], on: ['round'], dim: ['dbl'], o: { mem: { c: ['DECIMAL32 → 7 digits', 'DECIMAL64 → 16 digits', 'DECIMAL128 → 34 digits', 'UNLIMITED → exact'], hl: [2] } }, note: 'BigDecimal r = a.divide(b, MathContext.DECIMAL128);', m: ['34', '—', 'rounded'] },
    { tag: 'PROBLEM', n: 'equals vs compareTo', h: 'Problem: `2.0` does not equal `2.00`',
      p: ['`BigDecimal.equals` compares value **and scale**: `new BigDecimal("2.0").equals(new BigDecimal("2.00"))` is **false**. `compareTo` compares only the numeric value and returns 0. So a `HashSet<BigDecimal>` can contain both 2.0 and 2.00, and a `HashMap` lookup with `"2.00"` misses an entry stored under `"2.0"`. A `TreeSet` uses `compareTo` and keeps only one. Same objects, different collections, different answers.',
        'Rules: compare amounts with `a.compareTo(b) == 0` (or `< 0`, `> 0`); never `==`, and `equals` only when scale matters. Before using `BigDecimal` as a map key, normalise it: `setScale(2)` for money, or `stripTrailingZeros()` in general. Note that `stripTrailingZeros()` of `100` gives `1E+2`; print with `toPlainString()` to avoid scientific notation.'],
      c: ['warn', 'Use compareTo for value equality. equals also compares scale, so 2.0 and 2.00 differ.'], bad: ['bd'], o: { mem: { c: ['2.0 equals 2.00 → false', '2.0 compareTo 2.00 → 0', 'HashSet{2.0, 2.00} → size 2', 'TreeSet{2.0, 2.00} → size 1'], hl: [0, 2] } }, note: 'new BigDecimal("2.0").compareTo(new BigDecimal("2.00")) == 0   // true', m: ['2.0', '1 vs 2', 'equal?'] },
    { tag: 'CONCEPT', n: 'BigInteger', h: '`BigInteger`: integers of any size',
      p: ['`BigInteger` stores an integer of unlimited size as an array of 32-bit words with a sign. Like `BigDecimal` it is immutable and uses methods: `add`, `multiply`, `pow`, `mod`, `gcd`, `negate`, `compareTo`. `BigInteger.valueOf(20)` creates from a `long`, `new BigInteger("123456789012345678901234567890")` from text. 25! is 15 511 210 043 330 985 984 000 000, far beyond `long`.',
        'It also covers the needs of cryptography: `modPow(e, m)` for fast modular exponentiation, `modInverse`, `isProbablePrime(certainty)`, `nextProbablePrime`, `probablePrime(bits, random)`, and bit operations such as `shiftLeft`, `testBit` and `bitLength`. The JDK’s RSA implementation is built on it. For exact conversion back, `longValueExact()` and `intValueExact()` (Java 8) throw if the value does not fit.'],
      c: ['tip', 'longValue() silently truncates; longValueExact() throws if the BigInteger does not fit.'], on: ['bi'], dim: ['dbl'], o: { mem: { c: ['20! = 2432902008176640000 (fits long)', '21! overflows long', '25! = 15511210043330985984000000', '2^100 = 1267650600228229401496703205376'], hl: [1] } }, note: 'BigInteger f = BigInteger.ONE;  for (…) f = f.multiply(BigInteger.valueOf(i));', m: ['25!', '—', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Money choices', h: 'Trade-off: `BigDecimal`, `long` cents, or a money type',
      p: ['**`long` minor units** (cents, paise) are fast, compact and exact for addition, and Stripe’s API and many payment systems use them: 10 000 means 100.00. They break down for currencies with three decimals (Kuwaiti dinar), for fractional cents in interest and tax, and when rates are multiplied in. **`BigDecimal`** handles all of that and maps directly to SQL `DECIMAL(19,4)`, at the cost of allocation and verbose code.',
        'A dedicated **money type** carries the currency too, so you cannot add dollars to euros. Java has no built-in one: JSR 354 (`javax.money`, reference implementation Moneta) never joined the JDK. Many teams write a small `record Money(BigDecimal amount, Currency currency)` with `add`, `multiply` and a fixed scale from `currency.getDefaultFractionDigits()`.'],
      c: ['tip', 'Never double. Pick long minor units for simple ledgers, BigDecimal for rates and tax, and wrap either in a Money type with a Currency.'], on: ['bd'], bad: ['dbl'], o: { mem: { c: ['double → never for money', 'long cents → fast, exact sums', 'BigDecimal → rates, tax, DECIMAL', 'Money(amount, currency) → type safety'], hl: [0] } }, note: 'record Money(BigDecimal amount, Currency currency) { … }', m: ['100.00', '2', 'yes'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “How do you handle money in Java?”',
      p: ['“Never with `double` or `float`, because they are binary fractions: 0.1 is not exact, sums drift and rounding is unpredictable. I use `BigDecimal` created from strings or `valueOf`, never the `double` constructor, with a fixed scale per currency and an explicit `RoundingMode`, usually HALF_EVEN or whatever the business rule says, applied once at the boundary.”',
        '“I divide with a scale and rounding mode, because `divide` without one throws for 1/3; I compare with `compareTo`, because `equals` also compares scale; and I store amounts in `DECIMAL` columns. For high-volume simple ledgers, `long` minor units are a valid alternative.” Mentioning the cent left over when splitting a bill shows real experience.'],
      c: ['key', 'BigDecimal from String, explicit scale and RoundingMode, divide with scale, compareTo for equality.'], on: ['bd', 'round'], bad: ['dbl'], note: 'new BigDecimal("19.99").multiply(qty).setScale(2, RoundingMode.HALF_EVEN)', m: ['19.99', '2', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: BigDecimal and BigInteger rules',
      p: ['`BigDecimal` = unscaled integer × 10⁻ˢᶜᵃˡᵉ: exact for decimal fractions. Create from String or `valueOf`, never `new BigDecimal(double)`. It is immutable, so assign results. `add`/`subtract` keep the larger scale, `multiply` adds scales, `divide` needs a scale or `MathContext` unless the result terminates.',
        'Round with `setScale(n, mode)` or a `MathContext`, once, with a business-chosen `RoundingMode`. `equals` includes scale, `compareTo` does not. `BigInteger` gives unlimited-size integers with `pow`, `gcd`, `modPow` and primality tests; convert back with `*ValueExact`.'],
      table: [['Task', 'Write'], ['Create', 'new BigDecimal("0.1"), BigDecimal.valueOf(0.1)'], ['Sum', 'total = total.add(x)'], ['Round', 'x.setScale(2, RoundingMode.HALF_EVEN)'], ['Divide', 'a.divide(b, 2, RoundingMode.HALF_UP)'], ['Compare', 'a.compareTo(b) == 0'], ['Print', 'x.toPlainString()'], ['Huge integer', 'BigInteger.valueOf(2).pow(100)']],
      c: ['key', 'String in, explicit rounding, compareTo for equality, assign every result.'], on: ['bd', 'round', 'bi'], dim: ['dbl'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'exact decimals · explicit rounding · immutable · compareTo', m: ['any', 'any', 'yes'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'The double error, the three ways to create a BigDecimal, scale rules, rounding modes, division, equals vs compareTo, and BigInteger.', src: `import java.math.BigDecimal;
import java.math.BigInteger;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.HashSet;
import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        System.out.println(0.1 + 0.2);
        System.out.println(new BigDecimal(0.1));
        System.out.println(new BigDecimal("0.1") + " " + BigDecimal.valueOf(0.1));
        System.out.println(new BigDecimal("0.1").add(new BigDecimal("0.2")));

        BigDecimal a = new BigDecimal("1.5"), b = new BigDecimal("1.25");
        System.out.println(a.add(b) + " scale " + a.add(b).scale() + ", " + a.multiply(b) + " scale " + a.multiply(b).scale());

        BigDecimal total = BigDecimal.ZERO;
        total.add(a);                                   // result discarded!
        System.out.println("total = " + total);

        for (String s : List.of("2.5", "-2.5", "3.5")) {
            BigDecimal x = new BigDecimal(s);
            System.out.println(s + ": HALF_UP " + x.setScale(0, RoundingMode.HALF_UP)
                    + "  HALF_EVEN " + x.setScale(0, RoundingMode.HALF_EVEN)
                    + "  FLOOR " + x.setScale(0, RoundingMode.FLOOR));
        }

        try {
            BigDecimal.ONE.divide(new BigDecimal("3"));
        } catch (ArithmeticException e) {
            System.out.println(e.getMessage());
        }
        System.out.println(BigDecimal.ONE.divide(new BigDecimal("3"), 4, RoundingMode.HALF_UP)
                + " " + BigDecimal.ONE.divide(new BigDecimal("3"), MathContext.DECIMAL32));

        BigDecimal two1 = new BigDecimal("2.0"), two2 = new BigDecimal("2.00");
        System.out.println(two1.equals(two2) + " " + two1.compareTo(two2)
                + " hash " + new HashSet<>(List.of(two1, two2)).size()
                + " tree " + new TreeSet<>(List.of(two1, two2)).size());
        System.out.println(new BigDecimal("100").stripTrailingZeros() + " " + new BigDecimal("100").stripTrailingZeros().toPlainString());

        BigInteger f = BigInteger.ONE;
        for (int i = 2; i <= 25; i++) f = f.multiply(BigInteger.valueOf(i));
        System.out.println("25! = " + f);
        System.out.println(BigInteger.TWO.pow(100) + " " + BigInteger.valueOf(97).isProbablePrime(20)
                + " " + BigInteger.valueOf(3).modPow(BigInteger.valueOf(200), BigInteger.valueOf(13)));
    }
}`, out: `0.30000000000000004
0.1000000000000000055511151231257827021181583404541015625
0.1 0.1
0.3
2.75 scale 2, 1.875 scale 3
total = 0
2.5: HALF_UP 3  HALF_EVEN 2  FLOOR 2
-2.5: HALF_UP -3  HALF_EVEN -2  FLOOR -3
3.5: HALF_UP 4  HALF_EVEN 4  FLOOR 3
Non-terminating decimal expansion; no exact representable decimal result.
0.3333 0.3333333
false 0 hash 2 tree 1
1E+2 100
25! = 15511210043330985984000000
1267650600228229401496703205376 true 9` },
  codes: [
    { title: 'JAVA', name: 'Split.java', note: 'Splitting a bill: divide with a scale, then give the leftover cents to the first shares so the parts add up to the total.', src: `import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

public class Split {
    static List<BigDecimal> split(BigDecimal total, int parts) {
        BigDecimal share = total.divide(BigDecimal.valueOf(parts), 2, RoundingMode.DOWN);
        BigDecimal rest = total.subtract(share.multiply(BigDecimal.valueOf(parts)));
        int extraCents = rest.movePointRight(2).intValueExact();
        List<BigDecimal> out = new ArrayList<>();
        for (int i = 0; i < parts; i++) {
            out.add(i < extraCents ? share.add(new BigDecimal("0.01")) : share);
        }
        return out;
    }

    public static void main(String[] args) {
        List<BigDecimal> shares = split(new BigDecimal("100.00"), 3);
        BigDecimal sum = shares.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        System.out.println(shares + " sum " + sum);
    }
}`, out: `[33.34, 33.33, 33.33] sum 100.00` },
  ],
  quiz: [
    ['Which creates exactly 0.1?', ['new BigDecimal(0.1)', 'new BigDecimal("0.1")', 'new BigDecimal(1 / 10)'], 1, 'The double constructor keeps the binary error.'],
    ['What does `ONE.divide(new BigDecimal("3"))` do?', ['Returns 0.33', 'Throws ArithmeticException', 'Returns 0'], 1, 'The exact quotient does not terminate.'],
    ['Is `new BigDecimal("2.0").equals(new BigDecimal("2.00"))` true?', ['Yes', 'No', 'Only with HALF_EVEN'], 1, 'equals compares scale too; use compareTo.'],
  ],
  cheat: ['BigDecimal = unscaled BigInteger × 10⁻ˢᶜᵃˡᵉ; exact for finite decimals.', 'Create: `new BigDecimal("0.1")`, `BigDecimal.valueOf(0.1)`; never `new BigDecimal(0.1)`.', 'Immutable: `total = total.add(x)`. add → max scale; multiply → sum of scales.', '`divide(b)` throws for non-terminating results: use `divide(b, scale, mode)` or a MathContext.', 'RoundingMode: UP, DOWN, CEILING, FLOOR, HALF_UP, HALF_DOWN, HALF_EVEN (banker’s), UNNECESSARY.', '`equals` compares scale (2.0 ≠ 2.00); `compareTo` compares value.', '`toPlainString()` avoids 1E+2; `stripTrailingZeros()` to normalise.', 'BigInteger: pow, gcd, mod, modPow, isProbablePrime; `longValueExact()` to convert.'],
}),
'var-and-keywords': lesson({
  min: 22,
  v: 'Java 10',
  learn: ['Use `var` (Java 10) for local variables and know exactly where it is not allowed', 'Predict the type `var` infers, including `ArrayList<Object>` from the diamond and non-denotable types', 'Apply the official style guidance: when `var` helps and when it hides information', 'List Java’s reserved keywords, including the unused `const` and `goto` and the `_` keyword', 'Explain contextual keywords such as `record`, `sealed`, `permits`, `yield` and `when`, and why they stay legal identifiers', 'Tell keywords from the literals `true`, `false` and `null`'],
  met: ['Word', 'Kind', 'Since'],
  boxes: [['var', 'var', 'search', 'inferred local type'], ['res', 'Reserved', 'lock', '51 keywords'], ['ctx', 'Contextual', 'filter', '17 words'], ['lit', 'Literals', 'doc', 'true false null']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONTEXTUAL KEYWORDS (JAVA 21+)', c: ['var', 'yield', 'record', 'sealed', 'non-sealed', 'permits', 'when', 'module …'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How can `var` be a keyword if `int var = 5;` still compiles?',
      p: ['Java 10 let you write `var list = new ArrayList<String>();` and have the compiler fill in the type. Yet `int var = 5;` and a method called `var()` still compile, while `class var {}` does not. Java 16 introduced `record`, and existing code with variables called `record` kept compiling. The trick is that Java now has two kinds of keywords: **reserved** ones that can never be identifiers, and **contextual** ones that are keywords only in specific positions.',
        'This lesson covers `var` in depth (what it infers, where it is banned, and when it makes code better or worse), then the complete keyword list: the 51 reserved keywords including the never-used `const` and `goto`, the 17 contextual keywords up to Java 21 and later, and the three literals that look like keywords but are not.'],
      c: ['key', '`var` is a reserved type name, not a reserved keyword: it means something only where a type is expected.'], on: ['var', 'res', 'ctx', 'lit'], note: 'var var = "var";   // compiles: variable named var of inferred type String', m: ['var', 'contextual', '10'] },
    { tag: 'THEORY', n: 'Type inference', h: 'Theory: `var` infers a static type at compile time',
      p: ['`var` is **local variable type inference** (JEP 286, Java 10). The compiler takes the type of the initializer and uses it as the declared type: `var count = 0;` declares an `int`, `var name = "Ada";` a `String`, `var map = new HashMap<String, List<Integer>>();` a `HashMap<String, List<Integer>>`. The bytecode is identical to writing the type out; there is no dynamic typing and no runtime cost.',
        'Once inferred, the type is fixed: `var x = 1; x = "one";` is a compile error. Note that `var` infers the type of the **expression**, which is often more specific than the type you would have written: `var list = new ArrayList<String>();` is an `ArrayList<String>`, not a `List<String>`. That matters if you later reassign it to a `LinkedList`, which will not compile.'],
      c: ['key', '`var` is static typing with the type written by the compiler. Nothing changes at run time.'], on: ['var'], dim: ['lit'], o: { mem: { c: ['var n = 0 → int', 'var s = "a" → String', 'var l = new ArrayList<String>() → ArrayList<String>', 'var c = \'x\' → char'], hl: [2] } }, note: 'var list = new ArrayList<String>();   // static type ArrayList<String>', m: ['var', 'inferred', '10'], v: 'Java 10' },
    { tag: 'CONCEPT', n: 'Where allowed', h: 'Where `var` is allowed, and the rules that limit it',
      p: ['`var` works for **local variables with an initializer**, the index of a classic `for` loop (`for (var i = 0; …)`), the variable of an enhanced `for` (`for (var e : map.entrySet())`), resources in `try`-with-resources, and, since **Java 11** (JEP 323), **lambda parameters**: `(var x, var y) -> x + y`, which exists so you can annotate them, as in `(@NonNull var x) -> …`.',
        'It is **not** allowed for fields, method parameters, return types, `catch` parameters, or constructor parameters: those are part of an API, and the designers wanted API types written out. A lambda must use `var` for all parameters or none. `var` cannot appear in a compound declaration (`var a = 1, b = 2;`) or with array brackets (`var x[] = …`).'],
      table: [['Position', 'var?'], ['Local variable with initializer', 'yes (10)'], ['for / enhanced for variable', 'yes (10)'], ['try-with-resources', 'yes (10)'], ['Lambda parameters', 'yes (11), all or none'], ['Field, parameter, return type', 'no'], ['catch parameter', 'no'], ['var a = 1, b = 2;', 'no']],
      c: ['tip', 'var is for locals only: anything visible from outside the method keeps an explicit type.'], on: ['var'], o: { mem: { c: ['local ✓', 'for (var i …) ✓', '(var x, var y) -> … ✓ (11)', 'field / param / return ✗'], hl: [3] } }, note: 'BiFunction<Integer, Integer, Integer> add = (var x, var y) -> x + y;', m: ['var', 'local', '10/11'], v: 'Java 11' },
    { tag: 'PROBLEM', n: 'Cannot infer', h: 'Problem: initializers `var` cannot infer from',
      p: ['Inference needs a standalone expression with a type. So `var x;` fails (no initializer), `var n = null;` fails (null has no usable type), `var arr = {1, 2, 3};` fails (an array initializer needs a target type; write `var arr = new int[] {1, 2, 3};`), and `var f = () -> 42;` and `var m = String::length;` fail because lambdas and method references need a target functional interface.',
        'Some initializers compile but infer something you did not want. `var list = new ArrayList<>();` combines `var` with the diamond and gets **`ArrayList<Object>`**, losing type safety. `var b = 10;` is an `int`, not a `byte`. `var total = 0;` followed by `total += price;` with a `double` price compiles thanks to the hidden cast, and silently truncates every price. Write the literal or the type argument you mean: `0.0`, `10L`, `new ArrayList<String>()`.'],
      c: ['warn', '`var list = new ArrayList<>();` is ArrayList<Object>. Never combine var with the diamond.'], bad: ['var'], o: { mem: { c: ['var x; ✗', 'var n = null; ✗', 'var a = {1, 2}; ✗', 'var f = () -> 1; ✗', 'var l = new ArrayList<>() → ArrayList<Object>'], hl: [4] } }, note: 'var total = 0;  total += 9.99;   // int: total is 9', m: ['var', 'Object', '10'] },
    { tag: 'CONCEPT', n: 'Non-denotable', h: '`var` can hold types you cannot write',
      p: ['Some types exist in the compiler but have no name you can type. An **anonymous class** is one: with `var counter = new Object() { int count; void inc() { count++; } };` the variable has the anonymous type, so `counter.inc()` and `counter.count` compile. With `Object counter = …` they would not. **Intersection types** are another: a value that is both `Comparable` and `Serializable` can be held by `var` with both capabilities.',
        'This is occasionally handy for a local helper object inside one method, but it is also a sign of clever code. More common is the reverse effect of **capture types**: `var c = list.getClass();` infers `Class<? extends List>`, and `var first = wildcards.get(0)` from a `List<? extends Number>` infers `Number`. When the inferred type surprises you, an IDE’s “show inferred type” hint answers it.'],
      c: ['tip', 'var can name anonymous-class and intersection types; use it there sparingly and locally.'], on: ['var'], dim: ['res'], o: { mem: { c: ['new Object() { int count; } → anonymous type', 'counter.count++ ✓ with var', 'counter.count++ ✗ with Object'], hl: [1] } }, note: 'var p = new Object() { int x = 1; };   p.x++;   // compiles', m: ['var', 'anon', '10'] },
    { tag: 'TRADE-OFF', n: 'Style', h: 'Trade-off: when `var` helps and when it hurts',
      p: ['`var` removes noise where the type is **obvious from the right-hand side**: `var users = new HashMap<String, List<User>>();`, `var reader = Files.newBufferedReader(path);`, loop variables over `map.entrySet()`. It also lets you name intermediate results instead of nesting calls, which often improves code. The OpenJDK “LVTI Style Guidelines” (Stuart Marks) say: choose good variable names, keep scopes small, and use `var` when it does not lose information.',
        'It hurts when the type is **not** visible: `var result = service.process(input);` forces the reader to look up `process`. It hurts with literals and numeric types, where the exact type matters (`var x = 1` vs `1L`), and with interface-based design (`var list = new ArrayList<…>()` instead of `List<…>`). A team rule that works: `var` when the type appears on the same line or the name says it all; explicit type otherwise.'],
      c: ['tip', 'Use var when the reader can see the type on the line; spell it out when the type is the information.'], on: ['var'], o: { mem: { c: ['var users = new HashMap<String, User>() ✓', 'var e : map.entrySet() ✓', 'var result = svc.process(x) ✗ unclear', 'var x = 1 vs 1L ✗ subtle'], hl: [2] } }, note: 'for (var e : scores.entrySet()) System.out.println(e.getKey() + "=" + e.getValue());', m: ['var', 'style', '10'] },
    { tag: 'THEORY', n: 'Reserved keywords', h: 'Theory: the 51 reserved keywords',
      p: ['A **reserved keyword** can never be used as an identifier. Java has 51: the primitive types (`boolean byte char short int long float double void`), declarations (`class interface enum extends implements package import`), modifiers (`public protected private static final abstract native synchronized transient volatile strictfp default`), statements (`if else switch case for do while break continue return throw try catch finally assert`), and `new this super instanceof throws`.',
        'Three are special. `const` and `goto` are **reserved but unused**: Java reserved them so that C programmers would get a clear error. `_` (underscore) became a keyword in **Java 9** so that it could later mean “unnamed”; since **Java 22** (JEP 456) it is used for unnamed variables and patterns: `catch (Exception _)`, `case Point(var x, _)`. `strictfp` is still a keyword but has had no effect since Java 17 (JEP 306), when all floating point became strict.'],
      c: ['key', '51 reserved keywords, including const and goto (never used) and _ (Java 9, unnamed variables in 22).'], on: ['res'], dim: ['ctx'], o: { mem: { c: ['8 primitive types + void', 'access & modifiers', 'control flow', 'const, goto (unused)', '_ (9 → 22)'], hl: [3, 4] } }, note: 'int goto = 1;   // error: goto is reserved even though Java never uses it', m: ['goto', 'reserved', '1.0'] },
    { tag: 'CONCEPT', n: 'Contextual', h: 'Contextual keywords: keywords only in their place',
      p: ['Adding a reserved keyword breaks every program that used the word as a name, so since Java 9 new words are added as **contextual keywords** (JLS calls them restricted identifiers and contextual keywords). The list in Java 21 and later has 17: `exports module open opens provides requires to transitive uses with` (module declarations, Java 9), `var` (10), `yield` (14), `record` (16), `sealed non-sealed permits` (17) and `when` (21, guards in pattern `switch`).',
        'Each is a keyword only in its grammatical position. `int record = 1;`, `String module = "core";` and `boolean when = true;` compile. A few restrictions apply: `var`, `yield`, `record`, `sealed` and `permits` cannot be used as **type names** (`class record {}` fails), and an unqualified call to a method named `yield` must be written `this.yield()`. `non-sealed` contains a hyphen, so it can never have been an identifier anyway.'],
      c: ['key', 'Contextual keywords keep old code compiling: `int record = 1;` is legal, `class record {}` is not.'], on: ['ctx'], dim: ['res'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6, 7] } }, note: 'int record = 1, when = 2;  String module = "core";   // all legal', m: ['record', 'contextual', '16'] },
    { tag: 'CONCEPT', n: 'Literals', h: '`true`, `false` and `null` are literals, not keywords',
      p: ['The specification lists `true` and `false` as **boolean literals** and `null` as the **null literal**. They behave like keywords in that you cannot use them as identifiers, which is why most quiz lists include them, but formally they are values, like `42` or `"text"`. So the honest count is 51 reserved keywords + 17 contextual keywords + 3 reserved literals.',
        'Some common words are **not** keywords at all: `String`, `Object`, `main`, `length`, `println`, `java`, `lang` and `then` are ordinary identifiers, so `int String = 1;` compiles (and confuses everyone). Interview lists that say “Java has 50 keywords” date from Java 5–8, before `_` and the contextual keywords. The number depends on the version and on whether you count literals, so explain the categories rather than a single number.'],
      c: ['tip', 'Count by category: 51 reserved + 17 contextual (Java 21+) + 3 literals. “50 keywords” is a Java 8 answer.'], on: ['lit'], dim: ['ctx'], o: { mem: { c: ['true (boolean literal)', 'false (boolean literal)', 'null (null literal)', 'String → just an identifier'], hl: [3] } }, note: 'int String = 1;   // compiles: String is not a keyword', m: ['null', 'literal', '1.0'] },
    { tag: 'CASE', n: 'Versions', h: 'Case: how the keyword list grew',
      p: ['Java 1.0 shipped with most of today’s list, including the unused `const` and `goto`. `strictfp` arrived in Java 1.2, `assert` in **1.4** and `enum` in **5**; both broke real code (JUnit 3 had an `assert` method, and many programs had variables named `enum`), and compilers needed a `-source` flag for years. That pain is why the language architects switched to contextual keywords.',
        'Since Java 9 every new word has been contextual: module words (9), `var` (10), `yield` (14), `record` (16), `sealed`, `non-sealed`, `permits` (17), `when` (21). The only new reserved keyword was `_` in Java 9, and it was first made a warning in Java 8 to give people time. When you upgrade an old codebase, the risk is not identifiers but **type** names: a class named `var` or `record` must be renamed.'],
      c: ['key', 'assert (1.4) and enum (5) broke code; since Java 9 new keywords are contextual so they do not.'], on: ['res', 'ctx'], o: { mem: { c: ['1.0 const, goto', '1.4 assert', '5 enum', '9 _ + module words', '10 var · 14 yield · 16 record', '17 sealed · 21 when'], hl: [1, 2] } }, note: 'javac -source 1.3 OldCode.java   // how teams compiled code with "assert" identifiers', m: ['enum', 'reserved', '5'] },
    { tag: 'CASE', n: 'yield', h: 'Case: `yield`, a keyword with a special rule',
      p: ['`yield` returns a value from a block inside a `switch` **expression** (Java 14, JEP 361): `case 3 -> { log(); yield 30; }`. To add it without breaking `Thread.yield()` calls, the rule is that `yield` is a statement only at the start of a statement inside a switch expression, and an **unqualified** call to a method named `yield` is no longer allowed anywhere. You must write `Thread.yield()` or `this.yield()`.',
        'This is the cost of contextual keywords: the grammar becomes position-dependent. The switch-evolution lesson in M05 shows `yield` in context. For this lesson, remember that `yield` is not `return`: it leaves the switch expression with a value, while `return` would leave the whole method, and `return` inside a switch expression is a compile error.'],
      c: ['tip', '`yield` produces a switch-expression value; a method named yield must be called with a qualifier.'], on: ['ctx'], o: { mem: { c: ['case 3 -> { yield 30; }', 'yield(); ✗ (unqualified)', 'Thread.yield(); ✓'], hl: [1] } }, note: 'int x = switch (n) { case 1 -> 10; default -> { int t = n * 2; yield t; } };', m: ['yield', 'contextual', '14'], v: 'Java 14' },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “Is `var` dynamic typing? Where can’t you use it?”',
      p: ['“No. `var` is local variable type inference from Java 10: the compiler writes the static type from the initializer, the bytecode is the same, and the type can never change. It is allowed for local variables with an initializer, loop variables, try-with-resources and, since Java 11, lambda parameters. It is not allowed for fields, parameters, return types or catch parameters, and it cannot infer from `null`, an array initializer or a lambda.”',
        '“The pitfalls are `var` with the diamond, which gives `ArrayList<Object>`, and numeric literals where the exact type matters. Technically `var` is a reserved type name, not a keyword, so `int var = 1;` still compiles.” Then add the style rule: use it when the type is obvious on the line, and keep explicit types where the type is the documentation.'],
      c: ['key', 'Static inference, locals only, no null/array-initializer/lambda, beware the diamond, use when obvious.'], on: ['var', 'ctx'], note: 'var map = new HashMap<String, Integer>();   // HashMap<String, Integer>, fixed at compile time', m: ['var', 'static', '10'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: `var` and the keyword list',
      p: ['`var` (Java 10, lambdas 11) infers a fixed static type for locals with an initializer. It cannot be used for fields, parameters, returns or catch parameters, or with `null`, array initializers or lambdas. With the diamond it infers `Object` arguments. It can hold anonymous and intersection types.',
        'Java has 51 reserved keywords (including unused `const`/`goto`, ineffective `strictfp`, and `_`), 17 contextual keywords as of Java 21 (module words, `var`, `yield`, `record`, `sealed`, `non-sealed`, `permits`, `when`) and three literals (`true`, `false`, `null`). Contextual keywords remain legal variable names but not type names.'],
      table: [['Group', 'Words', 'Since'], ['Unused reserved', 'const, goto', '1.0'], ['Late reserved', 'strictfp (1.2), assert (1.4), enum (5), _ (9)', '—'], ['Module', 'module open requires exports opens to uses provides with transitive', '9'], ['Inference', 'var', '10'], ['Switch', 'yield (14), when (21)', '14/21'], ['Types', 'record (16), sealed non-sealed permits (17)', '16/17'], ['Literals', 'true false null', '1.0']],
      c: ['key', 'var = static local inference; keywords = 51 reserved + 17 contextual + 3 literals.'], on: ['var', 'res', 'ctx', 'lit'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6, 7] } }, note: 'var for obvious locals · reserved never as names · contextual only in place', m: ['71', 'all', '1.0–21'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'What var infers (including the diamond and an anonymous class), contextual keywords used as ordinary names, and var in loops and lambdas.', src: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.BinaryOperator;

public class Main {
    public static void main(String[] args) {
        var count = 0;
        var price = 9.99;
        var name = "Ada";
        var letters = new ArrayList<String>();
        var anything = new ArrayList<>();               // ArrayList<Object>
        letters.add("x");
        anything.add(42);
        anything.add("mixed");
        System.out.println(((Object) count).getClass().getSimpleName() + " "
                + ((Object) price).getClass().getSimpleName() + " " + name.getClass().getSimpleName()
                + " " + letters + " " + anything);

        var total = 0;
        total += price;                                  // hidden cast: int
        System.out.println("total = " + total);

        var counter = new Object() {
            int hits;
            void hit() { hits++; }
        };
        counter.hit();
        counter.hit();
        System.out.println("hits = " + counter.hits);

        int record = 1, sealed = 2, permits = 3, when = 4;
        String module = "core";
        var var = "var is a legal variable name";
        System.out.println(record + sealed + permits + when + " " + module + " / " + var);

        Map<String, Integer> scores = new TreeMap<>(Map.of("bo", 7, "al", 9));
        for (var e : scores.entrySet()) System.out.print(e.getKey() + "=" + e.getValue() + " ");
        System.out.println();

        BinaryOperator<Integer> add = (var x, var y) -> x + y;
        List<Integer> nums = List.of(1, 2, 3);
        var sum = nums.stream().reduce(0, add);
        System.out.println("sum = " + sum);
    }
}`, out: `Integer Double String [x] [42, mixed]
total = 9
hits = 2
10 core / var is a legal variable name
al=9 bo=7
sum = 6` },
  codes: [
    { title: 'JAVA', name: 'NotAllowed.java', norun: true, note: 'Each commented line is a compile error; the message javac gives is next to it.', src: `import java.util.ArrayList;

public class NotAllowed {
    // var field = 1;                    // error: 'var' is not allowed here
    // var method() { return 1; }        // error: 'var' is not allowed here
    // void take(var x) {}               // error: 'var' is not allowed here

    public static void main(String[] args) {
        // var x;                        // error: cannot infer type: 'var' without initializer
        // var n = null;                 // error: cannot infer type: variable initializer is 'null'
        // var arr = {1, 2, 3};          // error: array initializer needs an explicit target-type
        // var f = () -> 42;             // error: lambda expression needs an explicit target-type
        // var a = 1, b = 2;             // error: 'var' is not allowed in a compound declaration
        // int goto = 1;                 // error: goto is a reserved keyword
        // class record {}               // error: 'record' not allowed here (restricted identifier)
        var ok = new int[] {1, 2, 3};    // fine: the array type is explicit
        var list = new ArrayList<String>();
        System.out.println(ok.length + list.size());
    }
}` },
  ],
  quiz: [
    ['Which Java version introduced `var` for local variables?', ['Java 8', 'Java 10', 'Java 11'], 1, 'JEP 286, Java 10; lambda parameters followed in Java 11.'],
    ['What does `var list = new ArrayList<>();` infer?', ['ArrayList<String>', 'ArrayList<Object>', 'It does not compile'], 1, 'The diamond has no target type, so it infers Object.'],
    ['Which word is a reserved keyword that Java never uses?', ['goto', 'record', 'var'], 0, 'const and goto are reserved but unused.'],
  ],
  cheat: ['`var` (10): static type inferred from the initializer; lambda params (11), all or none.', 'Allowed: locals with initializer, for/for-each variables, try-with-resources.', 'Not allowed: fields, parameters, return types, catch params, `var a = 1, b = 2`.', 'Cannot infer: no initializer, `null`, `{1, 2}`, lambdas, method refs.', '`var x = new ArrayList<>()` → ArrayList<Object>; `var n = 0` then `n += 9.99` truncates.', '51 reserved keywords incl. `const`, `goto` (unused), `strictfp` (no effect since 17), `_` (9; unnamed vars 22).', '17 contextual (21+): module words, var, yield, record, sealed, non-sealed, permits, when.', '`true`, `false`, `null` are literals; `String`, `main` are just identifiers.'],
}),
};
