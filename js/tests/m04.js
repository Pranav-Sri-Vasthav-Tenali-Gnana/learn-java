export default {
'primitive-types': [
  ['m', 'How many primitive types does Java have?', ['6', '7', '9', '8'], 3, 'byte, short, int, long, float, double, char, boolean.'],
  ['m', 'What is the range of a `byte`?', ['0 … 255', '−127 … 127', '−256 … 255', '−128 … 127'], 3, 'Signed 8-bit two’s complement: −2⁷ … 2⁷−1.'],
  ['m', 'Which primitive type is unsigned?', ['byte', 'short', 'int', 'char'], 3, 'char is an unsigned 16-bit number (0 … 65 535); the integral types are all signed.'],
  ['m', 'What is the type of the literal `42`?', ['int', 'byte', 'long', 'Integer'], 0, 'Whole-number literals are int unless they have an L suffix.'],
  ['m', 'Why does `long big = 3_000_000_000;` fail to compile?', ['Underscores are not allowed in long literals', 'long cannot hold three billion', 'Literals must be assigned to Long', 'The literal is an int and is out of int range'], 3, 'The literal itself is typed int before assignment; add L: 3_000_000_000L.'],
  ['m', 'Why does `float f = 1.5;` fail to compile?', ['1.5 is a double and narrowing needs a cast or f suffix', 'float cannot hold 1.5', 'floats must be written as 1.5F only in hex', 'It compiles fine'], 0, '1.5 is a double literal; write 1.5f or (float) 1.5.'],
  ['m', 'What is the value of `010` in Java?', ['10', '2', '8', 'It does not compile'], 2, 'A leading zero means octal: 1×8 + 0 = 8.'],
  ['m', 'Which literal is NOT legal?', ['0x_FF', '1_000_000', '0b1010_1010', '3.141_592'], 0, 'An underscore may not follow the 0x prefix; it must sit between digits.'],
  ['m', 'What is the default value of an `int` field?', ['null', 'undefined', '0', 'It has no default'], 2, 'Fields and array elements are zeroed; locals have no default.'],
  ['m', 'What happens with `int x; System.out.println(x);` inside a method?', ['Prints 0', 'Prints garbage', 'Compile error: x might not have been initialized', 'NullPointerException'], 2, 'Definite assignment: locals must be written before they are read.'],
  ['m', 'What is the default value of a `char` field?', ['\'0\'', '\' \' (space)', '\'\\u0000\' (the value 0)', 'null'], 2, 'char defaults to the code unit 0, which is not the digit \'0\' (48).'],
  ['m', 'What does `Double.NaN == Double.NaN` evaluate to?', ['true', 'It throws', 'It does not compile', 'false'], 3, 'NaN is unequal to everything, itself included. Use Double.isNaN.'],
  ['m', 'What does `1.0 / 0` evaluate to?', ['ArithmeticException', 'NaN', 'Infinity', '0.0'], 2, 'Floating division by zero gives Infinity; only integer division throws.'],
  ['m', 'Which type should you use for a millisecond timestamp?', ['long', 'int', 'float', 'short'], 0, 'About 1.7 × 10¹² ms since 1970, far past int’s 2.1 billion.'],
  ['m', 'Which type is the right choice for money amounts?', ['double', 'float', 'BigDecimal (or long cents)', 'int always'], 2, 'Binary floating point cannot represent 0.1 exactly; use BigDecimal or integer minor units.'],
  ['m', 'What is the wrapper class of `char`?', ['Char', 'String', 'Chr', 'Character'], 3, 'Character; the others are Byte, Short, Integer, Long, Float, Double, Boolean.'],
  ['m', 'Why can you not write `List<int>`?', ['Generics work only with reference types', 'int is too small', 'List is final', 'It is allowed since Java 21'], 0, 'Type arguments must be reference types; use List<Integer> with autoboxing.'],
  ['m', 'What does the Java Language Specification say about the size of `boolean`?', ['1 bit', '8 bits', '32 bits', 'It does not specify one'], 3, 'The JLS leaves it open; HotSpot uses a byte for fields and array elements.'],
  ['m', 'Which statement about two’s complement is true?', ['Positive and negative ranges are the same size', 'Zero has two representations', 'The top bit is unused', 'There is one more negative value than positive'], 3, 'The top bit weighs −2ⁿ⁻¹, giving −128 … 127 for a byte.'],
  ['m', 'When does declaring a field `byte` instead of `int` really save memory?', ['Always, by 3 bytes per variable', 'For local variables', 'In large arrays such as byte[1_000_000]', 'Never'], 2, 'Locals use int slots and single fields are padded; arrays are where small types pay off.'],
  ['o', `System.out.println('A' + 'B');`, ['AB', '131', 'A B', 'It does not compile'], 1, 'Two chars are promoted to int and added: 65 + 66.'],
  ['o', `System.out.println("" + 'A' + 'B');`, ['131', 'AB', '"AB"', '65B'], 1, 'Starting with a String turns + into concatenation from left to right.'],
  ['o', `char c = 'A';
c++;
System.out.println(c);`, ['66', 'B', 'A', 'It does not compile'], 1, 'c++ includes an implicit cast back to char: A becomes B.'],
  ['o', `System.out.println('7' - '0');`, ['7', '\'7\'', '55', '0'], 0, 'Digits are consecutive code units: 55 − 48 = 7.'],
  ['o', `int a = 0x10, b = 010, c = 0b10;
System.out.println(a + b + c);`, ['30', '26', '18', '20'], 1, 'Hex 16 + octal 8 + binary 2 = 26.'],
  ['o', `long ms = 24 * 60 * 60 * 1000 * 1000;
System.out.println(ms > 0 && ms < 1_000_000_000);`, ['false', 'true', 'It throws ArithmeticException', 'It does not compile'], 1, 'The product overflows in int to 500654080, then widens: a wrong but positive value under one billion.'],
  ['o', `System.out.println(0.0 / 0 + " " + 1 / 0.0 + " " + -1 / 0.0);`, ['NaN Infinity -Infinity', 'ArithmeticException', '0 Infinity -Infinity', 'NaN NaN NaN'], 0, 'Floating division by zero never throws.'],
  ['o', `int[] xs = new int[3];
boolean[] bs = new boolean[2];
String[] ss = new String[1];
System.out.println(xs[1] + " " + bs[0] + " " + ss[0]);`, ['0 false null', 'null null null', '0 false ""', 'It does not compile'], 0, 'Array elements get the field defaults.'],
  ['o', `int x = 0xFFFF_FFFF;
System.out.println(x);`, ['4294967295', '-1', '65535', 'It does not compile'], 1, 'All 32 bits set is −1 in two’s complement; hex literals may set the sign bit.'],
  ['o', `byte b = (byte) 128;
System.out.println(b);`, ['128', '127', '-128', '0'], 2, '128 is 1000_0000; as a byte the top bit weighs −128.'],
  ['o', `System.out.println(Integer.MAX_VALUE + 1 == Integer.MIN_VALUE);`, ['false', 'true', 'It throws', 'It does not compile'], 1, 'int arithmetic wraps around silently.'],
  ['o', `double d = 0.1 + 0.2;
System.out.println(d == 0.3);`, ['true', 'false', '0.3', 'It does not compile'], 1, '0.1 and 0.2 are not exact in binary; the sum is 0.30000000000000004.'],
  ['t', 'Name the eight primitive types with their sizes and explain why the integer ranges are not symmetric.', 'The integral types are byte (8 bits), short (16), int (32) and long (64), all signed; float (32) and double (64) are IEEE 754 floating types; char is an unsigned 16-bit UTF-16 code unit; boolean holds true or false and the specification does not fix its size.\nThe integers use two’s complement: the top bit has weight −2ⁿ⁻¹ and the other bits are positive. That gives one more negative value than positive (zero uses a non-negative pattern), so a byte is −128 … 127 and Integer.MIN_VALUE has no positive counterpart, which is why Math.abs(Integer.MIN_VALUE) is still negative.'],
  ['t', 'Why does `long big = 3_000_000_000;` not compile while `long big = 3_000_000_000L;` does?', 'Every literal has a type decided by its spelling, before the assignment is considered. A whole-number literal without a suffix is an int, and an int literal must fit in 32 bits; three billion does not, so the compiler reports “integer number too large”.\nWith the L suffix the literal is a long from the start. The same idea explains arithmetic bugs: in `long ms = 24 * 60 * 60 * 1000 * 1000` every operand is an int, so the multiplication happens in int and overflows before the result is widened to long. Making the first operand 24L moves the whole computation into long.'],
  ['t', 'Why do fields have default values while local variables do not?', 'Objects and arrays live on the heap, and the JVM zeroes that memory before the constructor runs, so every field and element starts at 0, 0.0, \\u0000, false or null. That guarantee is needed because fields can be read by many methods in any order, and the compiler cannot prove they were assigned.\nLocal variables live in a single method body, so javac can run definite-assignment analysis and prove that each read happens after a write on every path. Instead of silently giving them a default, which would hide logic bugs, the language makes reading an unassigned local a compile error. It costs nothing at run time and removes C’s uninitialised-variable bugs.'],
  ['t', 'Explain why `char` is considered a numeric type and give two consequences.', 'A char stores an unsigned 16-bit number, the UTF-16 code unit, and Java treats it as an integral type: it can be used in arithmetic, compared with < and >, cast to and from int, and used as a switch label or array index.\nConsequences: \'A\' + \'B\' is the int 131 rather than “AB”, because binary operators promote char to int; and digit conversion works by subtraction, so \'7\' − \'0\' is 7. A third: one char is not one visible character, since code points above U+FFFF need two chars (a surrogate pair), so length() counts code units.'],
  ['t', 'What are NaN and Infinity, and how should you test for NaN?', 'They are special IEEE 754 values that float and double can hold. Infinity (positive or negative) comes from overflow or dividing a non-zero number by zero; NaN comes from undefined operations such as 0.0 / 0, Math.sqrt(-1) or Infinity − Infinity. None of these throw, unlike integer division by zero which throws ArithmeticException.\nNaN compares unequal to every value, itself included, so `x == Double.NaN` is always false and NaN silently poisons later comparisons. Test with Double.isNaN(x) (or x != x). Note that Double.equals treats NaN as equal to itself, so a Double NaN can be found in a HashSet even though == says otherwise.'],
  ['t', 'Which numeric type would you choose for: a loop index, a user ID, a timestamp, a temperature reading, and a price? Justify each.', 'Loop index: int, because array and list indexes are ints and the range is ample. User ID: long, because databases hand out 64-bit identity values and an int ID can run out after two billion rows. Timestamp: long, because epoch milliseconds are around 1.7 × 10¹², or better a java.time.Instant.\nTemperature: double, because it is a measurement where tiny binary rounding errors do not matter. Price: BigDecimal, or a long counting cents, because binary floating point cannot represent 0.1 exactly and sums of prices would drift; money needs exact decimal arithmetic and explicit rounding rules.'],
  ['t', 'What is the difference between `int` and `Integer`?', 'int is a primitive: a 32-bit value stored directly in a variable, array slot or field, with no identity and no null. Integer is a class in java.lang: a heap object with a header that wraps one int, can be null, and can be used where an Object is required, as in generics and collections.\nAutoboxing (Java 5) converts between them, calling Integer.valueOf and intValue behind the scenes. The costs are allocation and indirection, plus two traps: unboxing a null throws NullPointerException, and comparing two Integer objects with == compares references (it happens to work for −128 … 127 because of the Integer cache). Use int for computation and Integer only where an object is needed.'],
  ['t', 'Is it worth declaring a counter as `byte` or `short` to save memory?', 'Usually not. Local variables are held in 32-bit slots in the frame and arithmetic on byte or short is promoted to int, so a byte local saves nothing and forces casts such as b = (byte) (b + 1). A single byte field often saves nothing either, because objects are padded to 8-byte boundaries.\nSmall types pay off when there are millions of values: a byte[1_000_000] takes about 1 MB where an int[] takes 4 MB. That is why binary I/O, images and compact strings use byte arrays. So default to int and long, and use byte or short for large arrays and wire formats where the range is known to fit.'],
  ['t', 'How do you write the same integer in the four literal bases, and what traps exist?', 'Decimal 255, hexadecimal 0xFF, octal 0377 and binary 0b1111_1111 (binary since Java 7) all denote the same int. Underscores may separate digits (1_000_000) but not appear at either end, next to the 0x/0b prefix, next to a decimal point or next to an L/f suffix.\nTraps: a leading zero silently makes a number octal, so 010 is 8 and 09 does not compile; hex and binary literals can set the sign bit, so 0xFFFF_FFFF is −1 while 4294967295 does not compile as int; and lowercase l looks like 1, so always write L for long.'],
  ['t', 'What is Project Valhalla and how does it relate to primitives?', 'Java splits values into primitives, which are compact and fast but cannot be used in generics or have methods, and objects, which have identity, headers and live behind references. Lists of numbers therefore box every element, wasting memory and cache.\nProject Valhalla adds value classes (JEP 401): classes whose instances have no identity, so the JVM may store them flat in arrays and fields like primitives, and later lets generics work over them. It is still in early-access builds, not in Java 25–27. Smaller steps have shipped as previews, such as primitive types in patterns (JEP 455 in Java 23, re-previewed in 24, 25 and 26).'],
  ['c', 'Type ranges', 'Write class `Ranges` with `static long size(String type)` returning how many distinct values the primitive integral type named by `type` (“byte”, “short”, “char” or “int”) can hold, and `static boolean fitsInInt(long v)` returning whether v is between Integer.MIN_VALUE and Integer.MAX_VALUE.', `class Ranges {
    static long size(String type) {
        return 0;
    }
    static boolean fitsInInt(long v) {
        return v > 0;
    }
}`, `checkEq(256L, Ranges.size("byte"), "byte");
checkEq(65536L, Ranges.size("short"), "short");
checkEq(65536L, Ranges.size("char"), "char");
checkEq(4294967296L, Ranges.size("int"), "int");
check(Ranges.fitsInInt(-2147483648L), "MIN_VALUE fits");
check(!Ranges.fitsInInt(2147483648L), "MAX_VALUE + 1 does not fit");
check(Ranges.fitsInInt(0), "0 fits");`, `class Ranges {
    static long size(String type) {
        return switch (type) {
            case "byte" -> 1L << Byte.SIZE;
            case "short" -> 1L << Short.SIZE;
            case "char" -> 1L << Character.SIZE;
            case "int" -> 1L << Integer.SIZE;
            default -> throw new IllegalArgumentException(type);
        };
    }
    static boolean fitsInInt(long v) {
        return v >= Integer.MIN_VALUE && v <= Integer.MAX_VALUE;
    }
}`],
  ['c', 'Digit value', 'Write class `Digits` with `static int value(char c)` that returns 0–9 for the characters \'0\'–\'9\' using char arithmetic, and −1 for any other character, and `static int sum(String s)` that adds the digit values of all digit characters in s (ignoring others).', `class Digits {
    static int value(char c) {
        return c;
    }
    static int sum(String s) {
        return 0;
    }
}`, `checkEq(7, Digits.value('7'), "value('7')");
checkEq(0, Digits.value('0'), "value('0')");
checkEq(-1, Digits.value('a'), "value('a')");
checkEq(-1, Digits.value('/'), "value('/')");
checkEq(10, Digits.sum("1a2b3c4"), "sum(\\"1a2b3c4\\")");
checkEq(0, Digits.sum(""), "sum of empty");`, `class Digits {
    static int value(char c) {
        return c >= '0' && c <= '9' ? c - '0' : -1;
    }
    static int sum(String s) {
        int total = 0;
        for (char c : s.toCharArray()) {
            int v = value(c);
            if (v >= 0) total += v;
        }
        return total;
    }
}`],
  ['c', 'Milliseconds per period', 'Write class `Millis` with `static long days(int n)` returning the number of milliseconds in n days, and `static long weeks(int n)` for n weeks. Both must be correct for n = 10 000 (no int overflow).', `class Millis {
    static long days(int n) {
        return n * 24 * 60 * 60 * 1000;
    }
    static long weeks(int n) {
        return 7 * n * 24 * 60 * 60 * 1000;
    }
}`, `checkEq(86_400_000L, Millis.days(1), "days(1)");
checkEq(864_000_000_000L, Millis.days(10_000), "days(10000)");
checkEq(604_800_000L, Millis.weeks(1), "weeks(1)");
checkEq(6_048_000_000_000L, Millis.weeks(10_000), "weeks(10000)");`, `class Millis {
    static long days(int n) {
        return n * 24L * 60 * 60 * 1000;
    }
    static long weeks(int n) {
        return 7L * days(n);
    }
}`],
],
'type-conversion': [
  ['m', 'Which conversion is a widening primitive conversion?', ['long → int', 'double → float', 'int → char', 'int → long'], 3, 'Widening goes to a type that covers the whole source range.'],
  ['m', 'Which widening conversion can lose precision?', ['byte → int', 'int → long', 'long → double', 'short → int'], 2, 'double has a 53-bit significand; large longs round.'],
  ['m', 'What does an integer narrowing cast such as `(byte) x` do?', ['Rounds to the nearest byte', 'Clamps to −128 … 127', 'Keeps the low 8 bits', 'Throws if x does not fit'], 2, 'It keeps the low bits and reinterprets them as two’s complement.'],
  ['m', 'What does `(int) -3.99` evaluate to?', ['-4', '-3.99', '4', '-3'], 3, 'Floating to int truncates toward zero.'],
  ['m', 'What does `(int) 1e20` evaluate to?', ['A wrapped value', '0', 'ArithmeticException', 'Integer.MAX_VALUE'], 3, 'Floating-to-int conversion clamps out-of-range values.'],
  ['m', 'What does `(int) Double.NaN` evaluate to?', ['0', 'Integer.MIN_VALUE', 'NaN', 'It throws'], 0, 'NaN converts to 0.'],
  ['m', 'What is the type of `a + b` when both are `byte`?', ['byte', 'short', 'int', 'long'], 2, 'Binary numeric promotion: at least int.'],
  ['m', 'What is the type of `intValue + longValue`?', ['int', 'double', 'It does not compile', 'long'], 3, 'If either operand is long, both become long.'],
  ['m', 'Why does `short s = 1; s = -s;` fail?', ['Unary minus promotes s to int', 'short cannot be negative', 'Negation needs Math.negateExact', 'It compiles fine'], 0, 'Unary numeric promotion makes -s an int.'],
  ['m', 'Which line compiles?', ['byte b = 100 + 27;', 'byte b = 128;', 'int i = 10L;', 'char c = -1;'], 0, '100 + 27 is a constant 127, which fits in byte.'],
  ['m', 'Given `void take(byte b)`, which call compiles?', ['take(10)', 'take(10L)', 'take(\'a\')', 'take((byte) 10)'], 3, 'Method invocation never narrows, not even constants.'],
  ['m', 'What is `b += 1` equivalent to, for a `byte b`?', ['b = (byte) (b + 1)', 'b = b + 1', 'b = (int) b + 1', 'b = Math.addExact(b, 1)'], 0, 'Compound assignment casts to the type of the left operand.'],
  ['m', 'Which method throws when a long does not fit in an int?', ['(int) l', 'Long.intValue(l)', 'Math.toIntExact(l)', 'Integer.valueOf(l)'], 2, 'Math.toIntExact throws ArithmeticException on overflow.'],
  ['m', 'How do you convert the String "42" to an int?', ['(int) "42"', '"42".toInt()', 'Integer.cast("42")', 'Integer.parseInt("42")'], 3, 'There is no cast between String and numbers; use parseInt or valueOf.'],
  ['m', 'What does `Integer.parseInt("4x")` do?', ['Returns 4', 'Returns 0', 'Throws NumberFormatException', 'Returns null'], 2, 'Any invalid character makes the parse fail.'],
  ['m', 'Which correctly computes an average as a double from int sum and count?', ['(double) sum / count', '(double) (sum / count)', 'sum / count * 1.0', 'double(sum / count)'], 0, 'The cast binds tighter than /, so the division happens in double.'],
  ['m', 'Given `f(long)` and `f(Integer)`, which does `f(5)` call?', ['f(Integer)', 'It is ambiguous', 'f(long)', 'Neither'], 2, 'Widening is tried before boxing.'],
  ['m', 'What does `Math.round(-2.5)` return?', ['-3', '-2.5', '3', '-2'], 3, 'Math.round rounds half up, toward positive infinity.'],
  ['m', 'What is the result type of `Math.round(double)`?', ['long', 'int', 'double', 'float'], 0, 'Math.round(double) returns long; Math.round(float) returns int.'],
  ['m', 'When is `final int k = 10; byte b = k;` allowed?', ['Never', 'Only inside a static block', 'Always, because k is final and its constant value fits', 'Only with --release 21'], 2, 'A final variable with a constant initializer is a constant expression.'],
  ['o', `byte b = (byte) 300;
System.out.println(b);`, ['300', '44', '127', '-44'], 1, '300 = 1_0010_1100; the low 8 bits are 0010_1100 = 44.'],
  ['o', `int i = 5;
i += 3.7;
System.out.println(i);`, ['8.7', '9', '8', 'It does not compile'], 2, 'i = (int) (5 + 3.7) = (int) 8.7 = 8.'],
  ['o', `int a = 7, b = 2;
double d = a / b;
System.out.println(d);`, ['3.5', '3.0', '3', '4.0'], 1, 'int division gives 3, then it widens to 3.0.'],
  ['o', `System.out.println(1 + 2 + "3" + 4 + 5);`, ['15', '3345', '12345', '339'], 1, '1 + 2 = 3, then "33", "334", "3345".'],
  ['o', `short s = 32767;
s++;
System.out.println(s);`, ['32768', '-32768', '0', 'It does not compile'], 1, 's++ is s = (short) (s + 1), which wraps.'],
  ['o', `char c = 'a';
c += 2;
System.out.println(c);`, ['99', 'c', 'a2', 'It does not compile'], 1, 'Hidden cast back to char: 97 + 2 = 99 = \'c\'.'],
  ['o', `long l = (1L << 32) + 5;
System.out.println((int) l);`, ['5', '4294967301', '-5', '0'], 0, 'The low 32 bits are just 5.'],
  ['o', `float f = 16_777_217;
System.out.println((int) f);`, ['16777217', '16777216', '16777218', 'It does not compile'], 1, 'float has 24 significand bits; 2²⁴ + 1 rounds to 2²⁴.'],
  ['o', `System.out.println((int) 'A' + (char) 66);`, ['AB', '131', '65B', '66A'], 1, 'Both are numeric operands of +: 65 + 66.'],
  ['o', `System.out.println((int) 9.99 + (int) -9.99);`, ['0', '-1', '1', '20'], 0, '9 + (−9) = 0: truncation is symmetric around zero.'],
  ['o', `int x = 10;
x *= 2.5;
System.out.println(x);`, ['25.0', '25', '20', 'It does not compile'], 1, 'x = (int) (10 * 2.5) = 25.'],
  ['o', `System.out.println(Integer.parseInt("101", 2) + Integer.parseInt("10", 8));`, ['111', '13', '5', '18'], 1, 'Binary 101 = 5, octal 10 = 8.'],
  ['t', 'Explain widening and narrowing primitive conversions with an example of each, including a widening that loses information.', 'Widening converts to a type whose range covers the source: byte → short → int → long → float → double, and char → int. The compiler inserts it automatically in assignments, arguments and returns, e.g. long l = someInt. It never loses the magnitude, but int or long → float and long → double can round low digits: (float) 16_777_217 is 16 777 216.\nNarrowing goes the other way, e.g. long → int or double → int, and needs an explicit cast. For integers it keeps the low bits, so (byte) 200 is −56; for floating values it truncates toward zero and clamps to the target range. The cast is a promise about the data’s range; Math.toIntExact checks the promise.'],
  ['t', 'What is binary numeric promotion and why does it exist?', 'Before an arithmetic, comparison or bitwise operator is applied to two numbers, both operands are converted to a common type: double if either is double, else float if either is float, else long if either is long, else int. So byte, short and char never take part in arithmetic as themselves.\nIt exists because the JVM instruction set only has arithmetic for int, long, float and double (iadd, ladd, fadd, dadd); small types are held in int slots. The consequence is that byte c = a + b does not compile, and that the result type of an expression depends on its operands, never on the variable it is assigned to.'],
  ['t', 'Why does `byte b = 10;` compile even though 10 is an int literal?', 'The specification allows assignment narrowing of a compile-time constant expression of type int, short, char or byte to byte, short or char when the constant’s value is representable in the target type. The compiler knows the value at compile time and can prove nothing is lost.\nThe rule is limited: the expression must be a constant (a literal, a final variable with a constant initializer, or an expression of those), it must fit (byte b = 128 fails), long constants are excluded (int i = 10L fails), and it applies to assignment and return only, never to method arguments, so take((byte) 10) needs the cast.'],
  ['t', 'Explain the hidden cast in compound assignment and give an example where it causes a bug.', 'The specification defines E1 op= E2 as E1 = (T) ((E1) op (E2)), where T is E1’s type. The cast is inserted for you, which is why short s; s += 1 compiles while s = s + 1 does not, and why ++ and -- work on byte, short and char.\nThe danger is silent narrowing. int total = 0; total += price * 1.08 truncates each step to an int and loses the cents; short s = 30_000; s += 10_000 wraps to −25 536; and long-to-int accumulation such as int sum; sum += someLong quietly drops high bits. Prefer int or long accumulators and explicit, checked conversions where the value can be large.'],
  ['t', 'How does casting a double to an int differ from casting a long to an int?', 'long → int is integer narrowing: the JVM discards the high 32 bits and reinterprets the low 32 as a signed int. The result can have the wrong sign and an unrelated magnitude, e.g. (int) 4_294_967_297L is 1, and it never throws.\ndouble → int first truncates toward zero, then clamps: values above Integer.MAX_VALUE become MAX_VALUE, below MIN_VALUE become MIN_VALUE, and NaN becomes 0. So (int) 1e20 is 2 147 483 647 rather than garbage. Narrowing a double to byte goes through int first and then keeps the low 8 bits, combining both behaviours.'],
  ['t', 'Why is `(double) (sum / count)` a bug and what are correct alternatives?', 'Parentheses are evaluated first, so sum / count runs as int division, truncating the fraction, and only the truncated whole number is converted to double: 7 / 2 gives 3.0 instead of 3.5. The variable type on the left of an assignment has no influence on how the right-hand side is computed.\nCorrect versions convert an operand before the division: (double) sum / count (a cast binds tighter than /), sum * 1.0 / count, or declaring sum as double. For percentages with ints, multiply first, done * 100 / total, and use long if done * 100 can overflow.'],
  ['t', 'How do overloads interact with widening conversions?', 'Overload resolution runs in phases. Phase 1 considers only methods applicable without boxing or varargs, using widening conversions; phase 2 allows boxing and unboxing; phase 3 allows varargs. The first phase that finds a candidate wins, and within it the most specific method is chosen.\nSo with f(long) and f(Integer), f(5) calls f(long) because widening is found in phase 1, before boxing is considered. With f(long) and f(double), f(5) calls f(long) because long is more specific than double. Code written before Java 5 therefore kept its meaning when autoboxing was added.'],
  ['t', 'How do you convert between numbers and Strings, and what errors can happen?', 'Text to number uses parsing methods: Integer.parseInt(s) returns an int, Integer.valueOf(s) returns an Integer (possibly cached), Long.parseLong, Double.parseDouble, and parseInt(s, radix) for other bases. Malformed input such as "4x", "", or a value out of range like "3000000000" for int throws NumberFormatException, so validate or catch it at the boundary.\nNumber to text uses String.valueOf(x), Integer.toString(x, radix) or concatenation. Concatenation is evaluated left to right, so 1 + 2 + "3" is "33" but "1" + 2 + 3 is "123". Casts never work between String and primitives because String is an unrelated reference type.'],
  ['t', 'What does the Ariane 5 failure teach about type conversions?', 'Ariane 5’s guidance software, reused from Ariane 4, converted a 64-bit floating-point horizontal velocity to a 16-bit signed integer. On the faster Ariane 5 the value no longer fit, the conversion raised an exception that shut down the inertial reference system and its identical backup, and the rocket was destroyed 37 seconds after launch in 1996.\nThe lesson is that every narrowing conversion encodes an assumption about the range of the data, and reused code carries old assumptions into new contexts. In Java the cast would silently produce a wrong value instead; either way the fix is to make range assumptions explicit: checked conversions such as Math.toIntExact, range validation, and tests at the boundaries.'],
  ['t', 'Why are `int → float` and `long → double` called widening if they can lose information?', 'The specification classifies conversions by range, not by exactness. float’s range (about ±3.4 × 10³⁸) contains every int, and double’s contains every long, so no value can overflow; that makes them widening and automatic.\nBut float has only 24 significand bits and double 53, so integers above 2²⁴ (for float) or 2⁵³ (for double) cannot all be represented and are rounded to the nearest representable value. The conversion is silent, so code like float f = someId; or double d = someLongId; corrupts identifiers. Keep IDs and counts in int or long and use floating types only for measurements.'],
  ['c', 'Safe average', 'Write class `Stats` with `static double average(int[] xs)` returning the exact arithmetic mean as a double (0.0 for an empty array), correct even when the sum exceeds Integer.MAX_VALUE.', `class Stats {
    static double average(int[] xs) {
        int sum = 0;
        for (int x : xs) sum += x;
        return sum / xs.length;
    }
}`, `checkEq(3.5, Stats.average(new int[] {3, 4}), "3 and 4");
checkEq(2.0, Stats.average(new int[] {1, 2, 3}), "1, 2, 3");
checkEq(0.0, Stats.average(new int[0]), "empty");
checkEq(2_000_000_000.0, Stats.average(new int[] {2_000_000_000, 2_000_000_000}), "large values");`, `class Stats {
    static double average(int[] xs) {
        if (xs.length == 0) return 0.0;
        long sum = 0;
        for (int x : xs) sum += x;
        return (double) sum / xs.length;
    }
}`],
  ['c', 'Checked narrowing', 'Write class `Narrow` with `static byte toByte(int v)` that returns v as a byte when it fits in −128 … 127 and throws `IllegalArgumentException` otherwise, and `static int wrap(long v)` that returns what `(int) v` gives (low 32 bits) without using a cast to int (hint: use bit masking and `Long.valueOf(...).intValue()` or arithmetic).', `class Narrow {
    static byte toByte(int v) {
        return (byte) v;
    }
    static int wrap(long v) {
        return 0;
    }
}`, `checkEq((byte) 127, Narrow.toByte(127), "127");
checkEq((byte) -128, Narrow.toByte(-128), "-128");
boolean threw = false;
try { Narrow.toByte(200); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "200 must throw");
checkEq(1, Narrow.wrap(4_294_967_297L), "2^32 + 1");
checkEq(-1, Narrow.wrap(0xFFFF_FFFFL), "0xFFFFFFFF");
checkEq(5, Narrow.wrap(5L), "5");`, `class Narrow {
    static byte toByte(int v) {
        if (v < Byte.MIN_VALUE || v > Byte.MAX_VALUE) throw new IllegalArgumentException("out of byte range: " + v);
        return (byte) v;
    }
    static int wrap(long v) {
        return Long.valueOf(v & 0xFFFF_FFFFL).intValue();
    }
}`],
  ['c', 'Round half away from zero', 'Write class `Rounding` with `static long roundHalfAway(double x)` that rounds to the nearest whole number with halves going away from zero (2.5 → 3, −2.5 → −3), unlike Math.round which sends −2.5 to −2.', `class Rounding {
    static long roundHalfAway(double x) {
        return (long) x;
    }
}`, `checkEq(3L, Rounding.roundHalfAway(2.5), "2.5");
checkEq(-3L, Rounding.roundHalfAway(-2.5), "-2.5");
checkEq(2L, Rounding.roundHalfAway(2.4), "2.4");
checkEq(-2L, Rounding.roundHalfAway(-2.4), "-2.4");
checkEq(0L, Rounding.roundHalfAway(0.0), "0.0");`, `class Rounding {
    static long roundHalfAway(double x) {
        return x < 0 ? -Math.round(-x) : Math.round(x);
    }
}`],
],
'operators-precedence': [
  ['m', 'What is `-7 / 2` in Java?', ['-4', '-3.5', '3', '-3'], 3, 'Integer division truncates toward zero.'],
  ['m', 'Whose sign does the result of `%` take?', ['The divisor', 'Always positive', 'The larger operand', 'The dividend'], 3, '-7 % 3 is -1 and 7 % -3 is 1.'],
  ['m', 'Why is `n % 2 == 1` a flawed odd test?', ['% does not work on int', 'It is false for 1', 'It throws for 0', 'It is false for negative odd numbers'], 3, '-3 % 2 is -1. Use n % 2 != 0.'],
  ['m', 'What does integer division by zero do?', ['Returns Infinity', 'Returns 0', 'Throws ArithmeticException', 'Returns NaN'], 2, 'Only floating division gives Infinity or NaN.'],
  ['m', 'After `int i = 5; int a = i++;`, what are a and i?', ['a = 6, i = 6', 'a = 5, i = 5', 'a = 6, i = 5', 'a = 5, i = 6'], 3, 'Postfix yields the old value, then increments.'],
  ['m', 'What does `==` compare for two object references?', ['Their contents', 'Their hash codes', 'Whether they refer to the same object', 'Their classes'], 2, '== on references is identity; equals compares content.'],
  ['m', 'In `a && b`, when is `b` evaluated?', ['Always', 'Only if a is false', 'Before a', 'Only if a is true'], 3, '&& short-circuits when a is false.'],
  ['m', 'In `a || b`, when is `b` evaluated?', ['Always', 'Only if a is true', 'Only if a is false', 'Never'], 2, '|| short-circuits when a is true.'],
  ['m', 'Which expression is a safe null guard?', ['s != null & s.isEmpty()', 's.isEmpty() && s != null', 's != null && s.isEmpty()', 's != null | s.isEmpty()'], 2, 'The guard is on the left and && skips the right side.'],
  ['m', 'What is the difference between `&` and `&&` on booleans?', ['& evaluates both operands; && may skip the right one', 'None', '&& evaluates both operands', '& only works on ints'], 0, 'Same result, different evaluation.'],
  ['m', 'How does `a || b && c` group?', ['(a || b) && c', 'It is a compile error', 'Left to right', 'a || (b && c)'], 3, '&& has higher precedence than ||.'],
  ['m', 'Which has the highest precedence?', ['*', '+', '==', '&&'], 0, 'Multiplicative operators bind tighter than additive ones.'],
  ['m', 'What is `12 / 3 * 2`?', ['2', '6', '4', '8'], 3, 'Same precedence, left-associative: (12 / 3) * 2.'],
  ['m', 'Which operators are right-associative?', ['+ and -', '* and /', 'Assignment and the ternary', '== and !='], 2, 'a = b = c groups as a = (b = c); a ? b : c ? d : e as a ? b : (c ? d : e).'],
  ['m', 'In `f() + g() * h()`, which method is called first?', ['g()', 'h()', 'f()', 'Unspecified'], 2, 'Java evaluates operands left to right; precedence only groups.'],
  ['m', 'Why does `x & 1 == 0` not compile for an `int x`?', ['== binds tighter, giving int & boolean', '& is not allowed on ints', 'Missing semicolon', 'It compiles'], 0, 'It parses as x & (1 == 0).'],
  ['m', 'What is the type of `true ? 1 : 2.0`?', ['int', 'Object', 'double', 'Integer'], 2, 'Numeric branches undergo binary numeric promotion.'],
  ['m', 'Why can `Integer z = flag ? 0 : maybeNull;` throw?', ['Integer cannot hold 0', 'Ternaries cannot return null', 'It cannot throw', 'int and Integer branches make the result int, so maybeNull is unboxed'], 3, 'One primitive branch makes the conditional numeric.'],
  ['m', 'What is a safe overflow-free midpoint of `low` and `high`?', ['(low + high) / 2', 'low + (high - low) / 2', '(low / high) * 2', 'low * high / 2'], 1, 'high - low cannot overflow for valid indexes.'],
  ['m', 'Which operator is the only XOR for booleans in Java?', ['^', '^^', 'xor', '!='], 0, '^ works on booleans as XOR (a != b gives the same result).'],
  ['o', `int i = 1;
i = i++ + ++i;
System.out.println(i);`, ['3', '4', '2', '5'], 1, 'Left i++ yields 1 (i = 2), then ++i yields 3; 1 + 3 = 4.'],
  ['o', `int i = 10;
i = i++;
System.out.println(i);`, ['11', '10', '0', 'It does not compile'], 1, 'The old value 10 is assigned last.'],
  ['o', `System.out.println(-7 % 3 + " " + 7 % -3 + " " + -7 % -3);`, ['-1 1 -1', '2 -2 -1', '-1 -1 1', '1 1 1'], 0, 'The sign follows the dividend each time.'],
  ['o', `int x = 0;
boolean b = (x != 0) && (10 / x > 1);
System.out.println(b);`, ['true', 'false', 'ArithmeticException', 'It does not compile'], 1, 'The right side is never evaluated.'],
  ['o', `int x = 0;
try {
    boolean b = (x != 0) & (10 / x > 1);
    System.out.println(b);
} catch (ArithmeticException e) {
    System.out.println("ArithmeticException");
}`, ['false', 'true', 'ArithmeticException', 'It does not compile'], 2, '& evaluates both sides, so 10 / 0 runs.'],
  ['o', `int n = 0;
boolean r = n++ > 0 || n++ > 0;
System.out.println(r + " " + n);`, ['false 1', 'true 2', 'false 2', 'true 1'], 1, 'First: 0 > 0 false, n = 1; second: 1 > 0 true, n = 2.'],
  ['o', `System.out.println(1 + 2 + "3" + 1 + 2);`, ['3312', '12312', '336', '9'], 0, '3, then "33", "331", "3312".'],
  ['o', `System.out.println(true ? 'x' : 0);`, ['120', 'x', '0', 'true'], 1, 'The int constant 0 fits in char, so the type is char.'],
  ['o', `int k = 0;
System.out.println(true ? 'x' : k);`, ['x', '120', '0', 'It does not compile'], 1, 'k is not a constant, so promotion makes the result int.'],
  ['o', `int a = 2, b = 3, c = 4;
System.out.println(a + b * c - a / b);`, ['14', '19', '13', '20'], 0, '2 + 12 − 0 = 14.'],
  ['o', `int a, b, c;
a = b = c = 7;
System.out.println(a + b + c);`, ['7', '21', '777', 'It does not compile'], 1, 'Assignment is right-associative and is an expression.'],
  ['o', `int x = 5;
x += x++ * 2;
System.out.println(x);`, ['15', '16', '17', '11'], 0, 'x (5) is saved first; x++ * 2 = 10; 5 + 10 = 15 overwrites the increment.'],
  ['t', 'Explain short-circuit evaluation and give two practical uses.', 'For a && b, Java evaluates a first and evaluates b only if a is true; for a || b, only if a is false. The language guarantees this, so the right-hand side may rely on the left having passed.\nUses: null guards such as user != null && user.isActive(), which cannot throw NullPointerException; avoiding errors such as count > 0 && total / count > 10; and skipping expensive work, as in cache.contains(k) || loadFromDb(k). The operand order matters: put the protective or cheap check first.'],
  ['t', 'What is the difference between precedence, associativity and evaluation order?', 'Precedence decides which operator groups with which operands when they differ: a + b * c is a + (b * c). Associativity decides grouping among operators of equal precedence: a - b - c is (a - b) - c, while assignment and the ternary group from the right.\nEvaluation order decides when operands are computed. Java guarantees left to right: in f() + g() * h() the calls happen f, g, h even though * groups first. C leaves this unspecified, Java does not, which is why i++ + ++i has a defined value in Java, although writing it is still bad style.'],
  ['t', 'Why does `i = i++;` leave i unchanged?', 'Postfix increment is an expression whose value is the variable’s old value. Evaluating the right-hand side saves the old value (say 5), then increments i to 6. Only then is the assignment performed, and it stores the saved 5 back into i, overwriting the increment.\nThe sequence is fixed by the language, so the result is always the original value, not undefined as in C. The lesson is to use ++ as a statement on its own or in a loop header, and never to combine it with another write to the same variable in one expression.'],
  ['t', 'Explain the remainder operator with negative numbers and how to get a true modulo.', 'In Java % is the remainder of truncating division, so its sign follows the dividend: -7 % 3 is -1 because -7 / 3 is -2 and -2 * 3 + (-1) = -7. 7 % -3 is 1. The identity (a / b) * b + a % b == a always holds.\nThis breaks code that expects a non-negative result, such as n % 2 == 1 for odd numbers or (index % size) for circular buffers with negative indexes. Use Math.floorMod(a, b), whose result has the sign of the divisor, or ((a % b) + b) % b for a positive b.'],
  ['t', 'When would you use `&` or `|` instead of `&&` or `||` on booleans?', 'Rarely. & and | evaluate both operands, so they are only correct when both sides must run, typically because both have side effects: changed = updateA() | updateB(); must perform both updates even when the first already returned true. Short-circuiting would silently skip the second.\nA second, niche reason is performance in a tight loop, where avoiding a branch can help, but that needs measurement. In ordinary code the eager form is usually a typo that removes a null or zero guard, so if you use it intentionally, comment why.'],
  ['t', 'Describe the typing rules of the ternary operator and its null trap.', 'If both branches have the same type, that is the result type. If both are numeric (primitive or boxed), binary numeric promotion applies, so true ? 1 : 2.0 is a double 1.0, and an int constant branch can narrow to char, byte or short if it fits. If both are references, the result is their common supertype.\nThe trap: when one branch is a primitive and the other a wrapper, the expression is primitive and the wrapper is unboxed. flag ? 0 : cachedInteger throws NullPointerException when cachedInteger is null, even when assigned to an Integer. Fix by making both branches references, e.g. Integer.valueOf(0).'],
  ['t', 'Explain the binary search midpoint overflow bug.', 'The classic midpoint (low + high) / 2 adds two ints first. When both indexes are large, above about 1.07 billion combined past 2³¹−1, the sum overflows to a negative int, the midpoint is negative, and indexing throws ArrayIndexOutOfBoundsException. Java’s own Arrays.binarySearch had this bug until 2006.\nFixes: low + (high - low) / 2, which never exceeds high, or (low + high) >>> 1, which treats the 32-bit overflowed sum as unsigned and shifts in a zero, giving the correct positive midpoint. The general lesson is that intermediate results can overflow even when the inputs and outputs fit.'],
  ['t', 'Why does Java compare strings with `equals` rather than `==`?', 'For references, == compares identity: whether two variables point to the same object. Two strings with the same characters may be different objects, for example one built at run time by concatenation or new String("hi"), so == can be false for equal text.\nString literals are interned in the string pool, so "hi" == "hi" happens to be true, which makes == look correct in simple tests and fail in production when values come from input or a database. equals compares the characters, and Objects.equals(a, b) also handles null safely.'],
  ['t', 'Is `i++ + ++i` well defined in Java? Walk through it for i = 1.', 'Yes. Java specifies left-to-right evaluation of operands and that each increment takes effect immediately, so the result is deterministic, unlike C where modifying a variable twice without a sequence point is undefined behaviour.\nWith i = 1: the left operand i++ yields 1 and sets i to 2; the right operand ++i sets i to 3 and yields 3; the sum is 4 and i is 3. If the statement is i = i++ + ++i, the final assignment then makes i equal 4. Defined is not the same as readable: split side effects into separate statements.'],
  ['t', 'How should you compare two doubles for equality?', 'Exact == is usually wrong because most decimal fractions are not exactly representable in binary, so 0.1 + 0.2 == 0.3 is false. NaN also compares unequal to itself, and +0.0 == -0.0 is true even though they behave differently in division.\nUse a tolerance suited to the magnitude: Math.abs(a - b) < 1e-9, or a relative epsilon such as Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b)). For ordering use Double.compare, which also defines NaN and −0.0 consistently. For money or other exact decimals, avoid doubles and use BigDecimal.compareTo.'],
  ['c', 'Floor modulo', 'Write class `Mod` with `static int mod(int a, int b)` returning the mathematical modulo with the sign of b (like Math.floorMod) without calling Math.floorMod, and `static boolean isOdd(int n)` that is correct for negative numbers.', `class Mod {
    static int mod(int a, int b) {
        return a % b;
    }
    static boolean isOdd(int n) {
        return n % 2 == 1;
    }
}`, `checkEq(2, Mod.mod(-7, 3), "mod(-7, 3)");
checkEq(1, Mod.mod(7, 3), "mod(7, 3)");
checkEq(-2, Mod.mod(7, -3), "mod(7, -3)");
checkEq(0, Mod.mod(-6, 3), "mod(-6, 3)");
check(Mod.isOdd(-3), "-3 is odd");
check(!Mod.isOdd(-4), "-4 is even");
check(Mod.isOdd(7), "7 is odd");`, `class Mod {
    static int mod(int a, int b) {
        int r = a % b;
        return (r != 0 && (r < 0) != (b < 0)) ? r + b : r;
    }
    static boolean isOdd(int n) {
        return n % 2 != 0;
    }
}`],
  ['c', 'Safe midpoint', 'Write class `Search` with `static int mid(int low, int high)` (0 ≤ low ≤ high ≤ Integer.MAX_VALUE) that never overflows, and `static int indexOf(int[] sorted, int key)` doing a binary search that returns the index of key or −1.', `class Search {
    static int mid(int low, int high) {
        return (low + high) / 2;
    }
    static int indexOf(int[] sorted, int key) {
        return -1;
    }
}`, `checkEq(1_750_000_000, Search.mid(1_500_000_000, 2_000_000_000), "large mid");
checkEq(2, Search.mid(1, 4), "mid(1, 4)");
int[] a = {1, 3, 5, 7, 9, 11};
checkEq(0, Search.indexOf(a, 1), "first");
checkEq(5, Search.indexOf(a, 11), "last");
checkEq(3, Search.indexOf(a, 7), "middle");
checkEq(-1, Search.indexOf(a, 4), "missing");
checkEq(-1, Search.indexOf(new int[0], 4), "empty");`, `class Search {
    static int mid(int low, int high) {
        return low + (high - low) / 2;
    }
    static int indexOf(int[] sorted, int key) {
        int low = 0, high = sorted.length - 1;
        while (low <= high) {
            int m = mid(low, high);
            if (sorted[m] == key) return m;
            if (sorted[m] < key) low = m + 1; else high = m - 1;
        }
        return -1;
    }
}`],
  ['c', 'Null-safe checks', 'Write class `Guards` with `static boolean hasText(String s)` (true when s is not null and contains a non-space character) and `static boolean dividesEvenly(int total, int parts)` (true when parts is not 0 and total is a multiple of parts). Neither may throw.', `class Guards {
    static boolean hasText(String s) {
        return !s.isBlank() & s != null;
    }
    static boolean dividesEvenly(int total, int parts) {
        return total % parts == 0;
    }
}`, `check(!Guards.hasText(null), "null");
check(!Guards.hasText("   "), "blank");
check(Guards.hasText(" a "), "text");
check(!Guards.dividesEvenly(10, 0), "zero parts");
check(Guards.dividesEvenly(10, 5), "10 / 5");
check(!Guards.dividesEvenly(10, 3), "10 / 3");`, `class Guards {
    static boolean hasText(String s) {
        return s != null && !s.isBlank();
    }
    static boolean dividesEvenly(int total, int parts) {
        return parts != 0 && total % parts == 0;
    }
}`],
],
'bitwise-operators': [
  ['m', 'What is `12 & 10`?', ['14', '6', '2', '8'], 3, '1100 & 1010 = 1000.'],
  ['m', 'What is `12 | 10`?', ['8', '6', '22', '14'], 3, '1100 | 1010 = 1110.'],
  ['m', 'What is `~5`?', ['-5', '4', '250', '-6'], 3, 'In two’s complement ~x == -x - 1, so ~5 is -6.'],
  ['m', 'Which operator toggles bits selected by a mask?', ['&', '|', '^', '~'], 2, 'XOR flips bits where the mask has 1s.'],
  ['m', 'How do you clear bit k of x?', ['x | (1 << k)', 'x ^ (1 << k)', 'x >> k', 'x & ~(1 << k)'], 3, 'AND with a mask that has a 0 only at position k.'],
  ['m', 'Which is the correct test for flag WRITE in perms?', ['(perms & WRITE) == 1', 'perms | WRITE', '(perms & WRITE) != 0', 'perms == WRITE'], 2, 'The AND gives WRITE’s value (or 0), not 1.'],
  ['m', 'What does `>>` fill the vacated high bits with?', ['Zeros', 'Ones', 'Copies of the sign bit', 'The shifted-out bits'], 2, 'Arithmetic shift: sign extension.'],
  ['m', 'What does `>>>` fill the vacated high bits with?', ['Ones', 'The sign bit', 'Random bits', 'Zeros'], 3, 'Logical shift: zero fill.'],
  ['m', 'What is `1 << 33` for an int?', ['0', '8589934592', '2', 'It throws'], 2, '33 & 31 = 1, so it is 1 << 1.'],
  ['m', 'Why is `long m = 1 << 40;` wrong?', ['long cannot hold 2⁴⁰', 'Shifts do not compile for long', 'It is correct', 'The shift is done in int, giving 1 << 8'], 3, 'Use 1L << 40 to shift a long.'],
  ['m', 'What does `n & (n - 1)` do?', ['Isolates the lowest set bit', 'Sets the lowest zero bit', 'Clears the lowest set bit', 'Negates n'], 2, 'n − 1 flips the lowest 1 and the zeros below it.'],
  ['m', 'What does `n & -n` give?', ['The highest set bit', 'Zero', 'n with its sign flipped', 'The lowest set bit alone'], 3, '-n == ~n + 1 shares only the lowest set bit with n.'],
  ['m', 'Which expression tests whether a positive n is a power of two?', ['(n & (n - 1)) == 0', '(n | (n - 1)) == 0', 'n % 2 == 0', '(n ^ 1) == 0'], 0, 'A power of two has a single set bit.'],
  ['m', 'What is `a ^ a` for any int a?', ['a', '-1', '0', '2a'], 2, 'Every bit XORs with itself to 0.'],
  ['m', 'Which JDK method counts set bits?', ['Integer.countOnes', 'Integer.popCount', 'Integer.highestOneBit', 'Integer.bitCount'], 3, 'Integer.bitCount (and Long.bitCount) is a CPU intrinsic.'],
  ['m', 'How does HashMap pick a bucket for hash h in a table of length n (a power of two)?', ['h % n', 'h & (n - 1)', 'h >> n', 'h ^ n'], 1, 'A mask of the low bits, always in 0 … n−1.'],
  ['m', 'How do you read a byte b as an unsigned value 0–255?', ['(int) b', 'b >>> 0', 'b & 0xFF', '-b'], 2, 'Masking removes the sign extension from promotion.'],
  ['m', 'What does Effective Java recommend instead of int bit-field flags for enums?', ['BitSet', 'EnumSet', 'boolean[]', 'HashSet<Integer>'], 1, 'EnumSet is a type-safe bit vector.'],
  ['m', 'What are the operand types of bitwise operators after promotion?', ['byte or int', 'int or long', 'any numeric type', 'boolean only'], 1, 'byte, short and char promote to int; float and double are not allowed.'],
  ['m', 'Which shift is used in the overflow-safe midpoint `(low + high) ? 1`?', ['<<', '>>', '>>>', '^'], 2, '>>> treats the overflowed sum as unsigned.'],
  ['o', `System.out.println((5 & 3) + " " + (5 | 3) + " " + (5 ^ 3));`, ['1 7 6', '1 7 2', '7 1 6', '8 7 6'], 0, '101 & 011 = 001, | = 111, ^ = 110.'],
  ['o', `System.out.println(-8 >> 1);
System.out.println(-8 >>> 28);`, ['-4\n15', '-4\n0', '4\n15', '-4\n-1'], 0, '>> keeps the sign; >>> leaves the top 4 bits: 1111.'],
  ['o', `int x = 1;
System.out.println((x << 31) + " " + (x << 32));`, ['-2147483648 1', '2147483648 0', '-2147483648 0', '0 1'], 0, 'Bit 31 is the sign bit; 32 & 31 = 0.'],
  ['o', `int flags = 0;
flags |= 1 << 3;
flags |= 1 << 0;
flags ^= 1 << 3;
System.out.println(flags);`, ['9', '1', '8', '0'], 1, 'Set bit 3 and 0 (9), toggle bit 3 off: 1.'],
  ['o', `int n = 40;
System.out.println((n & (n - 1)) + " " + (n & -n));`, ['32 8', '8 32', '39 1', '40 0'], 0, '101000: clear lowest 1 → 100000 (32); isolate → 1000 (8).'],
  ['o', `byte b = (byte) 0xF0;
System.out.println((b >> 4) + " " + ((b & 0xFF) >> 4));`, ['15 15', '-1 15', '-16 240', '15 -1'], 1, 'b is −16; promoted and sign-extended, >> 4 is −1. Masked first, 240 >> 4 = 15.'],
  ['o', `int r = 0;
for (int v : new int[] {3, 5, 3, 8, 5}) r ^= v;
System.out.println(r);`, ['0', '8', '3', '16'], 1, 'Pairs cancel out; 8 remains.'],
  ['o', `System.out.println(Integer.toBinaryString(10) + " " + Integer.bitCount(10));`, ['1010 2', '0101 2', '1010 4', '10 1'], 0, '10 = 1010, two set bits.'],
  ['o', `int a = 6, b = 9;
a ^= b; b ^= a; a ^= b;
System.out.println(a + " " + b);`, ['6 9', '9 6', '15 15', '0 0'], 1, 'The XOR swap exchanges the values without a temporary.'],
  ['o', `int argb = 0x80FF2010;
System.out.println(((argb >>> 16) & 0xFF) + " " + (argb >> 24) + " " + (argb >>> 24));`, ['255 -128 128', '255 128 128', '32 -128 128', '255 -128 -128'], 0, 'Red byte is FF; alpha 0x80 sign-extends with >> but not with >>>.'],
  ['o', `long m = 1 << 40;
System.out.println(m);`, ['1099511627776', '256', '0', '1'], 1, 'The int shift uses 40 & 31 = 8 before widening.'],
  ['o', `System.out.println(~0 + " " + ~-1 + " " + (~7 & 0xF));`, ['-1 0 8', '0 -1 8', '-1 0 -8', '1 0 8'], 0, '~0 = −1, ~−1 = 0, ~0111 masked to 4 bits = 1000.'],
  ['t', 'Explain the difference between `>>` and `>>>` and give a real use of `>>>`.', 'Both shift bits to the right. >> is the arithmetic shift: the vacated high bits are filled with copies of the sign bit, so negative numbers stay negative and the result equals division by 2ⁿ rounded toward minus infinity (-7 >> 1 is −4). >>> is the logical shift: zeros are shifted in, so the value is treated as unsigned and a negative int becomes a large positive one.\nJava has no unsigned int, so >>> is how unsigned arithmetic is expressed: the overflow-safe midpoint (low + high) >>> 1, HashMap’s spreading h ^ (h >>> 16), and extracting the top bits of packed values such as an ARGB colour’s alpha with argb >>> 24.'],
  ['t', 'How do you set, clear, toggle and test a single bit? Explain why the test is written with `!= 0`.', 'With mask = 1 << k: set with x | mask, clear with x & ~mask, toggle with x ^ mask, test with (x & mask) != 0. The compound forms x |= mask, x &= ~mask and x ^= mask update in place.\nThe test compares with 0 because x & mask yields the mask’s own value when the bit is set, e.g. 4 for bit 2, not 1. Writing == 1 only works for bit 0, and > 0 fails for bit 31 because 1 << 31 is negative. != 0 is correct for every position.'],
  ['t', 'Explain why `n & (n - 1)` clears the lowest set bit and how to use it.', 'Subtracting 1 from n turns the lowest set bit into 0 and every 0 below it into 1, leaving higher bits unchanged. ANDing with n keeps the higher bits (identical in both) and zeroes the changed region, so exactly the lowest set bit disappears: 101000 becomes 100000.\nUses: a positive n is a power of two exactly when n & (n - 1) == 0, since it has a single set bit; and Kernighan’s bit count loops while (x != 0) { x &= x - 1; count++; }, running once per set bit instead of once per bit. The JDK’s Integer.bitCount is faster still, as an intrinsic.'],
  ['t', 'Why does `1 << 32` equal 1 for an int, and what bugs does that cause?', 'The specification uses only the low five bits of the shift distance for int (and the low six for long), as if the distance were masked with & 31. So 1 << 32 is 1 << 0, which is 1, and 1 << 33 is 2. This matches x86 hardware and avoids a range check.\nBugs appear in computed shifts at the edges: a low-n-bits mask (1 << n) - 1 gives 0 instead of −1 for n = 32, and x >>> width-dependent code silently does nothing at full width. Also 1 << 40 stored into a long is 256 because the int shift happens first; write 1L << 40. Handle the edge case explicitly or use long arithmetic.'],
  ['t', 'How does `HashMap` use bitwise operators?', 'The table length n is always a power of two, so n − 1 is a mask of low ones. The bucket index is hash & (n - 1), which equals the non-negative remainder of hash mod n but is a single AND instead of a division, and it never yields a negative index. tableSizeFor rounds a requested capacity up to a power of two using shifts and ORs.\nBecause only the low bits pick the bucket, a hashCode that varies only in its high bits would collide constantly. HashMap.hash therefore computes h ^ (h >>> 16), folding the high 16 bits into the low 16 so that they influence the bucket. Resizing doubles n and splits each bucket by testing one more bit, hash & oldCap.'],
  ['t', 'Why must you mask a byte with `0xFF` before combining it into a larger value?', 'Bitwise operators work on int or long, so a byte is promoted first, and promotion sign-extends. A byte holding 0xF0 is −16; promoted, it becomes 0xFFFFFFF0. Shifting or ORing that into a packed value fills the higher bits with ones and corrupts the neighbouring fields.\nb & 0xFF clears the extended bits and gives the unsigned value 0–255 (Byte.toUnsignedInt does the same). It is required whenever bytes from I/O, network packets or hashes are assembled into ints, e.g. ((b0 & 0xFF) << 8) | (b1 & 0xFF) for a big-endian short.'],
  ['t', 'When would you choose `EnumSet` or `BitSet` over raw int flags?', 'Raw flags are compact and fast but not type-safe: any int can be passed, nonsense like READ | 64 compiles, and debuggers show numbers. EnumSet keeps the speed, as a single long bit vector for up to 64 constants, while adding names, type safety, iteration in declaration order and readable toString output. Effective Java recommends it over bit fields.\nBitSet suits a large number of bits indexed by integers, such as a sieve of Eratosthenes, a Bloom filter or visited markers in a graph. Raw masks remain right where bits are the actual format: binary protocols, file formats, hashing, packed storage of many records and performance-critical code.'],
  ['t', 'Explain the XOR tricks: finding the single number and swapping two variables.', 'XOR is commutative and associative, a ^ a is 0 and a ^ 0 is a. If every value in a list appears twice except one, XOR-ing all of them cancels the pairs regardless of order and leaves the single value, in O(n) time and O(1) space.\nThe swap a ^= b; b ^= a; a ^= b exchanges two ints without a temporary: after the first line a holds a^b, the second gives b = b^(a^b) = a, the third gives a = (a^b)^a = b. It is a curiosity rather than an optimisation: a temporary is clearer and as fast, and if both names refer to the same array slot the trick zeroes it.'],
  ['t', 'How do you pack an RGB colour into an int and unpack it?', 'Each channel is 8 bits; place them with shifts and combine with OR: int argb = (a << 24) | (r << 16) | (g << 8) | b, after masking each with & 0xFF so a wider value cannot spill into a neighbour. The result for opaque mid-blue is something like 0xFF336699.\nTo unpack, shift the field down and mask it: (argb >>> 16) & 0xFF for red, argb & 0xFF for blue. For the top field use >>> or a mask, because >> sign-extends: an alpha of 0xFF read with argb >> 24 gives −1, while argb >>> 24 gives 255. The same technique packs IDs, coordinates and timestamps into longs.'],
  ['t', 'What unsigned support does Java offer without unsigned types?', 'Java has no unsigned int or long, but since Java 8 the wrapper classes interpret the same bits as unsigned on request: Integer.toUnsignedString and toUnsignedLong, divideUnsigned, remainderUnsigned, compareUnsigned, parseUnsignedInt, and the same on Long. Byte.toUnsignedInt and Short.toUnsignedInt replace manual & 0xFF and & 0xFFFF.\nAddition, subtraction and multiplication already give the right bits for unsigned values thanks to two’s complement; only division, comparison, conversion to text or wider types, and right shifts need care, the latter handled by >>>. So -1 as unsigned is 4294967295 and Integer.compareUnsigned(-1, 1) is positive.'],
  ['c', 'Bit manipulation', 'Write class `Bits` with `static int set(int x, int k)`, `static int clear(int x, int k)`, `static boolean test(int x, int k)` (for k in 0…31) and `static boolean isPowerOfTwo(int n)` (false for n ≤ 0).', `class Bits {
    static int set(int x, int k) { return x + k; }
    static int clear(int x, int k) { return x - k; }
    static boolean test(int x, int k) { return (x & k) == 1; }
    static boolean isPowerOfTwo(int n) { return n % 2 == 0; }
}`, `checkEq(9, Bits.set(1, 3), "set(1, 3)");
checkEq(Integer.MIN_VALUE, Bits.set(0, 31), "set bit 31");
checkEq(1, Bits.clear(9, 3), "clear(9, 3)");
checkEq(9, Bits.clear(9, 2), "clear unset bit");
check(Bits.test(8, 3) && !Bits.test(8, 2), "test bit 3");
check(Bits.test(-1, 31), "bit 31 of -1");
check(Bits.isPowerOfTwo(1) && Bits.isPowerOfTwo(1024), "1 and 1024");
check(!Bits.isPowerOfTwo(0) && !Bits.isPowerOfTwo(6) && !Bits.isPowerOfTwo(Integer.MIN_VALUE), "0, 6, MIN_VALUE");`, `class Bits {
    static int set(int x, int k) { return x | (1 << k); }
    static int clear(int x, int k) { return x & ~(1 << k); }
    static boolean test(int x, int k) { return (x & (1 << k)) != 0; }
    static boolean isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; }
}`],
  ['c', 'Count bits by hand', 'Write class `Pop` with `static int count(int x)` returning the number of 1-bits in x (including negative numbers) without calling Integer.bitCount, and `static int lowest(int x)` returning the value of the lowest set bit (0 for x = 0).', `class Pop {
    static int count(int x) {
        int c = 0;
        while (x > 0) { c += x & 1; x >>= 1; }
        return c;
    }
    static int lowest(int x) {
        return x & 1;
    }
}`, `checkEq(0, Pop.count(0), "0");
checkEq(3, Pop.count(0b1011), "1011");
checkEq(32, Pop.count(-1), "-1");
checkEq(1, Pop.count(Integer.MIN_VALUE), "MIN_VALUE");
checkEq(8, Pop.lowest(40), "lowest(40)");
checkEq(0, Pop.lowest(0), "lowest(0)");
checkEq(Integer.MIN_VALUE, Pop.lowest(Integer.MIN_VALUE), "lowest(MIN)");`, `class Pop {
    static int count(int x) {
        int c = 0;
        while (x != 0) { x &= x - 1; c++; }
        return c;
    }
    static int lowest(int x) {
        return x & -x;
    }
}`],
  ['c', 'Pack a colour', 'Write class `Color32` with `static int pack(int a, int r, int g, int b)` (each 0–255, extra bits ignored) and `static int alpha(int argb)`, `static int red(int argb)` returning 0–255.', `class Color32 {
    static int pack(int a, int r, int g, int b) {
        return a + r + g + b;
    }
    static int alpha(int argb) { return argb >> 24; }
    static int red(int argb) { return argb >> 16; }
}`, `checkEq(0xFF336699, Color32.pack(255, 0x33, 0x66, 0x99), "pack");
checkEq(0x00010203, Color32.pack(0, 1, 2, 3), "small");
checkEq(0x01FF0000, Color32.pack(1, 0x1FF, 0, 0), "extra bits ignored");
checkEq(255, Color32.alpha(0xFF336699), "alpha");
checkEq(0x33, Color32.red(0xFF336699), "red");
checkEq(128, Color32.alpha(0x80000000), "alpha 0x80");`, `class Color32 {
    static int pack(int a, int r, int g, int b) {
        return ((a & 0xFF) << 24) | ((r & 0xFF) << 16) | ((g & 0xFF) << 8) | (b & 0xFF);
    }
    static int alpha(int argb) { return argb >>> 24; }
    static int red(int argb) { return (argb >>> 16) & 0xFF; }
}`],
],
'integer-overflow': [
  ['m', 'What happens when an int addition overflows in Java?', ['ArithmeticException', 'The result becomes a long', 'The result stays at MAX_VALUE', 'The result wraps around modulo 2³²'], 3, 'Integer operators never signal overflow.'],
  ['m', 'Which integer operations can throw ArithmeticException?', ['+ and -', '* only', '/ and % by zero', 'All of them on overflow'], 2, 'Only division and remainder by zero throw.'],
  ['m', 'Why is `long total = count * price;` (int operands) risky?', ['long cannot hold the product', 'It does not compile', 'It is always safe', 'The multiplication is done in int before widening'], 3, 'Make one operand long: (long) count * price.'],
  ['m', 'What does `Math.addExact(Integer.MAX_VALUE, 1)` do?', ['Returns MIN_VALUE', 'Returns 2147483648L', 'Throws ArithmeticException', 'Returns MAX_VALUE'], 2, 'The Exact methods throw on overflow.'],
  ['m', 'Since which version do `Math.addExact` and `multiplyExact` exist?', ['Java 5', 'Java 7', 'Java 8', 'Java 17'], 2, 'Added in Java 8 along with floorDiv and floorMod.'],
  ['m', 'What is `-Integer.MIN_VALUE`?', ['Integer.MAX_VALUE', '2147483648', 'It throws', 'Integer.MIN_VALUE'], 3, '+2³¹ is out of range, so negation wraps to the same value.'],
  ['m', 'What is `Integer.MIN_VALUE / -1`?', ['Integer.MAX_VALUE', 'ArithmeticException', 'Integer.MIN_VALUE', '1'], 2, 'The only overflowing division; Java defines it to wrap.'],
  ['m', 'Which method throws instead of returning a negative absolute value?', ['Math.abs', 'Integer.abs', 'Math.floorMod', 'Math.absExact'], 3, 'Math.absExact, added in Java 15.'],
  ['m', 'Why can `Math.abs(h) % n` produce a negative index?', ['Because Math.abs(MIN_VALUE) is negative', 'Because % is unsigned', 'Because n can be negative only', 'It cannot'], 0, 'Use Math.floorMod(h, n).'],
  ['m', 'What is `-7 / 2` in Java?', ['-4', '-3.5', '3', '-3'], 3, 'Truncation toward zero.'],
  ['m', 'What is `Math.floorDiv(-7, 2)`?', ['-4', '-3', '3', '4'], 0, 'Floor rounds toward minus infinity.'],
  ['m', 'What sign does `Math.floorMod(a, b)` have?', ['The sign of a', 'Always positive', 'The sign of b', 'Always negative'], 2, 'For positive b the result is in 0 … b−1.'],
  ['m', 'Which call gives the number of pages for `total` items of `size` each?', ['total / size', 'Math.floorDiv(total, size)', 'total % size', 'Math.ceilDiv(total, size)'], 3, 'ceilDiv, Java 18, rounds up correctly.'],
  ['m', 'Why is `(a, b) -> a - b` a bad comparator for arbitrary ints?', ['The subtraction can overflow and flip the sign', 'It is too slow', 'Comparators must return booleans', 'It sorts descending'], 0, 'Use Integer.compare.'],
  ['m', 'What exception can TimSort throw for an inconsistent comparator?', ['ArithmeticException', 'ClassCastException', 'IllegalArgumentException: Comparison method violates its general contract', 'ConcurrentModificationException'], 2, 'TimSort detects some contract violations.'],
  ['m', 'Why did Boeing 787s need a reboot every 248 days?', ['A memory leak', 'A float precision loss', 'A disk filling up', 'A signed 32-bit counter of hundredths of a second overflowed'], 3, '2³¹ / 100 / 86 400 ≈ 248.55 days.'],
  ['m', 'Which is NOT an overflow strategy discussed?', ['Wrap', 'Throw', 'Saturate', 'Round to nearest prime'], 3, 'Wrap, throw, saturate, widen, or arbitrary precision.'],
  ['m', 'What does `Double.MAX_VALUE * 2` evaluate to?', ['Wraps negative', 'Double.MAX_VALUE', 'Infinity', 'ArithmeticException'], 2, 'Floating point overflows to Infinity.'],
  ['m', 'Above which value does a `float` stop representing every integer?', ['2¹⁶', '2²⁴', '2³¹', '2⁵³'], 1, 'float has a 24-bit significand: 16 777 216.'],
  ['m', 'Which Java 21 method keeps a value inside a range?', ['Math.limit', 'Math.clamp', 'Math.bound', 'Math.saturate'], 1, 'Math.clamp(value, min, max).'],
  ['o', `int x = Integer.MAX_VALUE;
x++;
System.out.println(x == Integer.MIN_VALUE);`, ['false', 'true', 'It throws', 'It does not compile'], 1, 'Increment wraps like addition.'],
  ['o', `int a = 50_000;
System.out.println(a * a);`, ['2500000000', '-1794967296', 'ArithmeticException', '0'], 1, '2.5 × 10⁹ − 2³² = −1 794 967 296.'],
  ['o', `int a = 50_000;
long r = a * a;
long s = (long) a * a;
System.out.println((r == s) + " " + s);`, ['true 2500000000', 'false 2500000000', 'false -1794967296', 'true -1794967296'], 1, 'Only the cast before the multiplication computes in long.'],
  ['o', `System.out.println(Math.abs(Integer.MIN_VALUE) < 0);`, ['true', 'false', 'It throws', 'It does not compile'], 0, 'abs(MIN_VALUE) is MIN_VALUE.'],
  ['o', `System.out.println(-7 / 2 + " " + -7 % 2);`, ['-3 -1', '-4 1', '-3 1', '-4 -1'], 0, 'Truncate toward zero; remainder has the dividend’s sign.'],
  ['o', `System.out.println(Math.floorDiv(-7, 2) + " " + Math.floorMod(-7, 2));`, ['-3 -1', '-4 1', '-4 -1', '-3 1'], 1, 'Floor semantics.'],
  ['o', `System.out.println(Math.floorMod(7, -3) + " " + 7 % -3);`, ['1 1', '-2 1', '2 -1', '-2 -1'], 1, 'floorMod takes the divisor’s sign: −2; % takes the dividend’s: 1.'],
  ['o', `try {
    System.out.println(Math.multiplyExact(1 << 16, 1 << 16));
} catch (ArithmeticException e) {
    System.out.println("overflow");
}`, ['0', '4294967296', 'overflow', '65536'], 2, '2³² does not fit in an int.'],
  ['o', `System.out.println(Integer.MIN_VALUE / -1 + " " + Integer.MIN_VALUE % -1);`, ['-2147483648 0', '2147483647 0', '-2147483648 -1', 'ArithmeticException'], 0, 'The division wraps, the remainder is 0.'],
  ['o', `System.out.println(Math.ceilDiv(7, 2) + " " + Math.ceilDiv(-7, 2));`, ['4 -3', '4 -4', '3 -3', '4 3'], 0, 'Ceiling rounds toward plus infinity.'],
  ['o', `float f = 20_000_000f;
System.out.println(f + 1 == f);`, ['false', 'true', 'It throws', 'It does not compile'], 1, 'Above 2²⁴ a float cannot represent every integer.'],
  ['o', `long big = Long.MAX_VALUE;
System.out.println((int) big + " " + Math.clamp(big, 0, 10));`, ['-1 10', '2147483647 10', '-1 0', '0 10'], 0, 'The low 32 bits are all ones; clamp saturates at 10.'],
  ['t', 'Why does Java integer arithmetic wrap around instead of throwing on overflow?', 'The JVM’s iadd, isub, imul and their long versions map directly onto CPU instructions, which compute the result modulo 2³² or 2⁶⁴ and set a flag the hardware does not force anyone to check. Checking every operation would cost speed in the inner loops that Java was designed to run fast, so the specification defines arithmetic as modular and only division and remainder by zero throw.\nWrap-around is also useful: hashes, checksums and random generators rely on it, and (a + b) − b == a holds even across overflow. When the number is a quantity, the programmer must prevent or detect overflow with wider types or the Math.*Exact methods.'],
  ['t', 'Describe the `Integer.MIN_VALUE` corner cases and a bug they cause.', 'The int range is −2³¹ … 2³¹−1, so +2³¹ has no representation. Negating MIN_VALUE wraps back to MIN_VALUE, Math.abs(MIN_VALUE) returns MIN_VALUE (negative), and MIN_VALUE / −1 is MIN_VALUE, the only overflowing integer division; MIN_VALUE % −1 is 0.\nThe classic bug is bucket = Math.abs(key.hashCode()) % n, which yields a negative index for keys whose hash is MIN_VALUE, such as "polygenelubricants", and throws ArrayIndexOutOfBoundsException rarely enough to pass tests. Use Math.floorMod(hash, n), mask the sign bit, or Math.absExact to fail loudly.'],
  ['t', 'Explain integer division and remainder for negative numbers, and when to use floorDiv and floorMod.', 'Java’s / truncates toward zero and % is defined so that (a / b) * b + a % b == a, which gives % the sign of the dividend: −7 / 2 is −3 and −7 % 2 is −1. For non-negative operands this is identical to floor division, which is why bugs hide until negative values appear.\nMath.floorDiv rounds toward minus infinity and Math.floorMod has the divisor’s sign, so floorMod(x, n) is always in 0 … n−1 for positive n. Use them for array and buffer indexes, clock and calendar arithmetic, grid cells with negative coordinates, and grouping timestamps before 1970.'],
  ['t', 'How do the `Math.*Exact` methods work and when should you use them?', 'addExact, subtractExact, multiplyExact, incrementExact, decrementExact, negateExact, toIntExact (Java 8), absExact (Java 15) and divideExact (Java 18) compute the normal result and throw ArithmeticException when the mathematically correct value does not fit the type. HotSpot compiles them to an operation plus a check of the CPU overflow flag, so the cost is tiny.\nUse them wherever a wrapped value would be silently wrong and dangerous: money and quantities, buffer and array size calculations, values derived from user input, and narrowing a long result back to int. They turn a corrupt value into an immediate, debuggable failure.'],
  ['t', 'Why is the subtraction comparator a bug, and what should you write instead?', 'A comparator only needs the sign of its result, and a - b has the right sign only if the subtraction does not overflow. With a = 2 000 000 000 and b = −2 000 000 000 the true difference 4 × 10⁹ wraps to a negative number, reporting a < b. The ordering becomes inconsistent, sorts produce wrong orders, and TimSort may throw IllegalArgumentException for violating the contract.\nUse Integer.compare(a, b), Long.compare, or Comparator.comparingInt / comparingLong, which compare without arithmetic. The same applies to compareTo implementations and to (int) (x - y) on longs, which both overflows and truncates.'],
  ['t', 'Give examples of real overflow failures and the common lesson.', 'Boeing 787 generator control units counted hundredths of a second in a signed 32-bit integer and would fail after about 248 days, so the FAA required periodic power cycling in 2015. YouTube moved view counts to 64-bit integers in 2014 when “Gangnam Style” approached 2³¹ views. Unix time in signed 32-bit seconds overflows on 19 January 2038.\nThe common lesson is that values growing with time or usage outgrow types chosen for expected values at design time. Use long for counters, timestamps and IDs, test boundary values such as MAX_VALUE − 1, and prefer types like Instant and Duration over raw numbers for time.'],
  ['t', 'Compare the strategies for handling overflow: wrap, throw, saturate, widen.', 'Wrap (the plain operators) is correct when only the bits matter: hash codes, checksums, PRNGs and sequence numbers compared with wrap-aware logic. Throw (Math.*Exact) is correct when overflow means a bug or invalid input, such as money or allocation sizes, because failing fast prevents corrupt data.\nSaturate, clamping at the limit with Math.clamp (Java 21) or Math.min/max, fits metrics, progress percentages and signal processing where “very large” is acceptable. Widen, computing in long and converting back with toIntExact, is the simplest fix for most counters and sums; BigInteger handles results that do not fit even in 64 bits, at a large performance cost.'],
  ['t', 'How does floating-point overflow differ from integer overflow?', 'Floating point never wraps. Results beyond about ±1.8 × 10³⁰⁸ become ±Infinity, operations like Infinity − Infinity give NaN, and tiny results underflow through subnormal numbers to zero. Once Infinity or NaN appear they propagate through later calculations, and no exception is thrown.\nThe more common issue is precision: a double represents every integer only up to 2⁵³ and a float only up to 2²⁴ = 16 777 216, beyond which adding 1 may not change the value, so a float counter silently stops. Converting an out-of-range double to long or int clamps to the limit. Check with Double.isFinite and avoid floating types for counts and money.'],
  ['t', 'How would you compute the number of pages for n items without bugs?', 'The intuitive n / size is wrong whenever there is a partial last page. The classic fix (n + size - 1) / size works for positive values but overflows when n is close to Integer.MAX_VALUE and gives wrong answers for negative inputs.\nSince Java 18 Math.ceilDiv(n, size) rounds up correctly for all signs without overflow; before that, n / size + (n % size == 0 ? 0 : 1) works for non-negative n, or compute in long. Validate size > 0 and n ≥ 0 first, because page counts from untrusted input are a common source of exceptions.'],
  ['t', 'Why can `a * b / c` be wrong even when the final answer fits in an int?', 'Evaluation is left to right: a * b is computed first, in int, and that intermediate product may exceed 2³¹−1 and wrap before the division brings it back into range. For example 100 000 * 300 000 / 1 000 000 should be 30 000, but the product wraps to −64 771 072, and the quotient is −64.\nFixes: compute in long, (long) a * b / c, then convert with Math.toIntExact; reorder to divide first when exactness permits, a / c * b, accepting the rounding; or use Math.multiplyHigh or BigInteger for 64-bit products. The general rule is to check every intermediate value, not only inputs and outputs.'],
  ['c', 'Safe sum', 'Write class `Sums` with `static int sumExact(int[] xs)` that returns the sum or throws ArithmeticException on overflow, and `static long sumLong(int[] xs)` that returns the exact sum as a long.', `class Sums {
    static int sumExact(int[] xs) {
        int s = 0;
        for (int x : xs) s += x;
        return s;
    }
    static long sumLong(int[] xs) {
        int s = 0;
        for (int x : xs) s += x;
        return s;
    }
}`, `checkEq(6, Sums.sumExact(new int[] {1, 2, 3}), "small");
boolean threw = false;
try { Sums.sumExact(new int[] {Integer.MAX_VALUE, 1}); } catch (ArithmeticException e) { threw = true; }
check(threw, "overflow must throw");
checkEq(4_000_000_000L, Sums.sumLong(new int[] {2_000_000_000, 2_000_000_000}), "sumLong large");
checkEq(-1L, Sums.sumLong(new int[] {Integer.MAX_VALUE, Integer.MIN_VALUE}), "sumLong mixed");`, `class Sums {
    static int sumExact(int[] xs) {
        int s = 0;
        for (int x : xs) s = Math.addExact(s, x);
        return s;
    }
    static long sumLong(int[] xs) {
        long s = 0;
        for (int x : xs) s += x;
        return s;
    }
}`],
  ['c', 'Ring buffer index', 'Write class `Ring` with `static int index(int position, int size)` returning a valid index 0…size−1 for any int position (negative positions wrap backwards, e.g. index(−1, 5) = 4), and `static int bucket(Object key, int buckets)` returning a non-negative bucket for key.hashCode() that also works when the hash is Integer.MIN_VALUE.', `class Ring {
    static int index(int position, int size) {
        return position % size;
    }
    static int bucket(Object key, int buckets) {
        return Math.abs(key.hashCode()) % buckets;
    }
}`, `checkEq(4, Ring.index(-1, 5), "index(-1, 5)");
checkEq(2, Ring.index(7, 5), "index(7, 5)");
checkEq(0, Ring.index(-10, 5), "index(-10, 5)");
int b = Ring.bucket("polygenelubricants", 10);
check(b >= 0 && b < 10, "bucket in range for MIN_VALUE hash");
int c = Ring.bucket("hello", 16);
check(c >= 0 && c < 16, "bucket in range");`, `class Ring {
    static int index(int position, int size) {
        return Math.floorMod(position, size);
    }
    static int bucket(Object key, int buckets) {
        return Math.floorMod(key.hashCode(), buckets);
    }
}`],
  ['c', 'Overflow-safe comparison', 'Write class `Ids` with `static int compare(int a, int b)` returning a negative, zero or positive number without overflowing, and `static int[] sorted(int[] xs)` returning a sorted copy, using your compare.', `class Ids {
    static int compare(int a, int b) {
        return a - b;
    }
    static int[] sorted(int[] xs) {
        return xs;
    }
}`, `check(Ids.compare(2_000_000_000, -2_000_000_000) > 0, "big positive vs big negative");
check(Ids.compare(-2_000_000_000, 2_000_000_000) < 0, "big negative vs big positive");
checkEq(0, Ids.compare(5, 5), "equal");
int[] in = {2_000_000_000, -2_000_000_000, 0};
checkEq("[-2000000000, 0, 2000000000]", java.util.Arrays.toString(Ids.sorted(in)), "sorted");
checkEq(2_000_000_000, in[0], "input unchanged");`, `class Ids {
    static int compare(int a, int b) {
        return a < b ? -1 : (a == b ? 0 : 1);
    }
    static int[] sorted(int[] xs) {
        Integer[] boxed = new Integer[xs.length];
        for (int i = 0; i < xs.length; i++) boxed[i] = xs[i];
        java.util.Arrays.sort(boxed, Ids::compare);
        int[] out = new int[xs.length];
        for (int i = 0; i < xs.length; i++) out[i] = boxed[i];
        return out;
    }
}`],
],
'bigdecimal-biginteger': [
  ['m', 'Why should money not be stored in a `double`?', ['double is too small', 'double is slower than BigDecimal', 'double cannot be negative', 'double is a binary fraction and cannot represent 0.1 exactly'], 3, 'Binary fractions cause drift and unpredictable rounding.'],
  ['m', 'What does a BigDecimal store internally?', ['A double and an error term', 'A String of digits', 'Two longs: whole and fraction', 'An unscaled integer and a scale'], 3, 'value = unscaled × 10^(−scale).'],
  ['m', 'What is the scale of `new BigDecimal("123.45")`?', ['5', '3', '0', '2'], 3, 'Two digits after the decimal point.'],
  ['m', 'What is the precision of `new BigDecimal("123.45")`?', ['2', '3', '7', '5'], 3, 'Precision counts the digits of the unscaled value 12345.'],
  ['m', 'Which way of creating a BigDecimal should you avoid?', ['new BigDecimal("0.1")', 'BigDecimal.valueOf(0.1)', 'new BigDecimal(0.1)', 'BigDecimal.valueOf(1, 1)'], 2, 'The double constructor preserves the binary error exactly.'],
  ['m', 'Why does `BigDecimal.valueOf(0.1)` give exactly 0.1?', ['It uses Double.toString(0.1), the shortest round-tripping decimal', 'It rounds to 2 places', 'It parses a cached constant', 'It does not'], 0, 'valueOf(double) goes through the canonical string form.'],
  ['m', 'What does `total.add(price);` on its own line do to total?', ['Adds price to total', 'Throws', 'Sets total to price', 'Nothing: the result is discarded'], 3, 'BigDecimal is immutable; assign the result.'],
  ['m', 'What is the scale of the product of a scale-1 and a scale-2 BigDecimal?', ['1', '2', '3', '4'], 2, 'multiply adds the scales.'],
  ['m', 'What is the scale of the sum of a scale-1 and a scale-2 BigDecimal?', ['1', '3', 'It depends on the values', '2'], 3, 'add uses the larger scale.'],
  ['m', 'Which RoundingMode is banker’s rounding?', ['HALF_UP', 'HALF_DOWN', 'HALF_EVEN', 'CEILING'], 2, 'Ties go to the even neighbour, avoiding upward bias.'],
  ['m', 'What does HALF_EVEN do with 2.5 rounded to 0 places?', ['3', '2.5', 'Throws', '2'], 3, '2 is the even neighbour.'],
  ['m', 'What does `RoundingMode.DOWN` do?', ['Rounds toward −∞', 'Rounds half down', 'Throws if rounding is needed', 'Rounds toward zero (truncates)'], 3, 'FLOOR is toward −∞; DOWN is toward zero.'],
  ['m', 'What does `setScale(2)` without a rounding mode do when digits would be lost?', ['Truncates', 'Rounds HALF_UP', 'Throws ArithmeticException', 'Keeps the old scale'], 2, 'It means RoundingMode.UNNECESSARY.'],
  ['m', 'Why does `BigDecimal.ONE.divide(new BigDecimal("3"))` throw?', ['Division by zero', 'The exact quotient has infinitely many digits', 'ONE is immutable', 'Scales differ'], 1, 'Provide a scale and rounding mode, or a MathContext.'],
  ['m', 'How many significant digits does `MathContext.DECIMAL128` give?', ['16', '28', '34', '128'], 2, 'DECIMAL32/64/128 give 7/16/34 digits with HALF_EVEN.'],
  ['m', 'How should you test two BigDecimal amounts for numeric equality?', ['a == b', 'a.equals(b)', 'a.compareTo(b) == 0', 'a.hashCode() == b.hashCode()'], 2, 'equals also compares the scale.'],
  ['m', 'How many elements does a `HashSet` hold after adding BigDecimal "2.0" and "2.00"?', ['1', '2', '0', 'It throws'], 1, 'equals and hashCode include the scale.'],
  ['m', 'What does `new BigDecimal("100").stripTrailingZeros().toString()` print?', ['100', '1E+2', '1.00E2', '100.0'], 1, 'Stripping gives unscaled 1 with scale −2; toPlainString prints 100.'],
  ['m', 'Which BigInteger method computes (base^exp) mod m efficiently?', ['pow', 'modPow', 'mod', 'powMod'], 1, 'modPow is the core of RSA.'],
  ['m', 'What does `BigInteger.longValueExact()` do if the value does not fit in a long?', ['Truncates to the low 64 bits', 'Returns Long.MAX_VALUE', 'Throws ArithmeticException', 'Returns −1'], 2, 'longValue() truncates silently; the Exact form throws.'],
  ['o', `System.out.println(new java.math.BigDecimal("0.1").add(new java.math.BigDecimal("0.2")));`, ['0.30000000000000004', '0.3', '0.30', '3E-1'], 1, 'Exact decimal arithmetic.'],
  ['o', `java.math.BigDecimal x = new java.math.BigDecimal("1.10");
java.math.BigDecimal y = new java.math.BigDecimal("2.205");
System.out.println(x.add(y) + " " + x.multiply(y));`, ['3.305 2.42550', '3.305 2.4255', '3.31 2.43', '3.3050 2.42550'], 0, 'add: scale 3; multiply: scale 2 + 3 = 5.'],
  ['o', `java.math.BigDecimal t = java.math.BigDecimal.ZERO;
t.add(java.math.BigDecimal.TEN);
t = t.add(java.math.BigDecimal.ONE);
System.out.println(t);`, ['11', '1', '10', '0'], 1, 'The first add is discarded.'],
  ['o', `java.math.BigDecimal x = new java.math.BigDecimal("2.345");
System.out.println(x.setScale(2, java.math.RoundingMode.HALF_UP) + " " + x.setScale(2, java.math.RoundingMode.HALF_EVEN));`, ['2.35 2.34', '2.35 2.35', '2.34 2.34', '2.34 2.35'], 0, 'Tie: HALF_UP goes away from zero, HALF_EVEN to the even 4.'],
  ['o', `java.math.BigDecimal x = new java.math.BigDecimal("-1.5");
System.out.println(x.setScale(0, java.math.RoundingMode.FLOOR) + " " + x.setScale(0, java.math.RoundingMode.DOWN) + " " + x.setScale(0, java.math.RoundingMode.HALF_UP));`, ['-2 -1 -2', '-1 -1 -2', '-2 -2 -2', '-2 -1 -1'], 0, 'FLOOR toward −∞, DOWN toward 0, HALF_UP away from 0 on ties.'],
  ['o', `java.math.BigDecimal a = new java.math.BigDecimal("2.50");
java.math.BigDecimal b = new java.math.BigDecimal("2.5");
System.out.println(a.equals(b) + " " + (a.compareTo(b) == 0));`, ['true true', 'false true', 'false false', 'true false'], 1, 'equals includes scale.'],
  ['o', `System.out.println(new java.math.BigDecimal("1.50").setScale(1) + " " + new java.math.BigDecimal("1.5").setScale(3));`, ['1.5 1.500', '1.50 1.5', '1.5 1.5', 'It throws'], 0, 'Dropping a zero needs no rounding; growing the scale pads zeros.'],
  ['o', `try {
    System.out.println(new java.math.BigDecimal("1.25").setScale(1));
} catch (ArithmeticException e) {
    System.out.println("rounding necessary");
}`, ['1.2', '1.3', 'rounding necessary', '1.25'], 2, 'setScale without a mode is UNNECESSARY.'],
  ['o', `System.out.println(java.math.BigDecimal.TEN.divide(new java.math.BigDecimal("4")));`, ['2', '2.5', '2.50', 'It throws'], 1, '10 / 4 terminates, so the exact quotient 2.5 is returned.'],
  ['o', `System.out.println(java.math.BigDecimal.TEN.divide(new java.math.BigDecimal("3"), 2, java.math.RoundingMode.HALF_UP));`, ['3.33', '3.3', '3.34', 'It throws'], 0, 'Scale 2 with HALF_UP.'],
  ['o', `java.math.BigInteger x = java.math.BigInteger.valueOf(Long.MAX_VALUE).add(java.math.BigInteger.ONE);
System.out.println(x + " " + x.longValue());`, ['9223372036854775808 -9223372036854775808', '9223372036854775808 9223372036854775807', 'It throws', '-9223372036854775808 -9223372036854775808'], 0, 'BigInteger is exact; longValue keeps the low 64 bits.'],
  ['o', `System.out.println(java.math.BigInteger.valueOf(12).gcd(java.math.BigInteger.valueOf(18)) + " " + java.math.BigInteger.TWO.pow(10));`, ['6 1024', '3 1024', '6 100', '36 1024'], 0, 'gcd(12, 18) = 6; 2¹⁰ = 1024.'],
  ['t', 'Why is `double` unsuitable for money, and what does `BigDecimal` do differently?', 'A double stores a binary fraction with a 53-bit significand. Most decimal fractions, including 0.1 and 0.01, have no finite binary form, so each amount is stored with a tiny error; sums drift, equality checks fail, and rounding to cents can go the wrong way, as with 2.675 becoming 2.67.\nBigDecimal stores an arbitrary-size integer unscaled value and a decimal scale, so 0.1 is exactly 1 × 10⁻¹. Addition, subtraction and multiplication are exact, and division and rounding happen only where you specify a scale and RoundingMode. That makes results reproducible and auditable, which financial code requires.'],
  ['t', 'Explain the three ways to create a BigDecimal from 0.1 and which to use.', 'new BigDecimal(0.1) converts the double value exactly, and that double is already the nearest binary approximation, so the result is 0.1000000000000000055511151231257827021181583404541015625. It is almost never what you want.\nnew BigDecimal("0.1") parses the decimal text and is exact; it is the best choice for literals, configuration and input. BigDecimal.valueOf(0.1) uses Double.toString, the shortest decimal that round-trips to the same double, giving 0.1; use it when a double is all you have. Better still, keep amounts as strings or BigDecimal from the source, e.g. DECIMAL columns read with getBigDecimal.'],
  ['t', 'What are scale and precision, and how do arithmetic operations change the scale?', 'A BigDecimal equals unscaled × 10^(−scale). Scale is the number of digits after the decimal point (negative for trailing zeros in scientific form), precision is the number of digits in the unscaled value. 123.45 has unscaled 12345, scale 2, precision 5; 1.50 and 1.5 have equal values but scales 2 and 1.\nadd and subtract return the larger operand scale, multiply returns the sum of the scales, so repeated multiplication grows the number of digits. Exact divide returns the preferred scale (dividend scale minus divisor scale) if the quotient terminates, and throws otherwise. setScale and MathContext reduce digits with an explicit rounding mode.'],
  ['t', 'Why does `divide` throw “Non-terminating decimal expansion” and how do you fix it?', 'divide(BigDecimal) without other arguments promises an exact result. When the quotient has infinitely many decimal digits, like 1/3 or 10/7, no exact BigDecimal exists, so it throws ArithmeticException. Tests with values like 1/4 pass, which is why the bug reaches production.\nPass a scale and RoundingMode, a.divide(b, 2, RoundingMode.HALF_EVEN), or a MathContext such as DECIMAL128 for significant digits. When splitting money, also allocate the remainder: 100.00 / 3 at scale 2 gives 33.33 three times, so one share must receive the leftover cent for the total to balance.'],
  ['t', 'Compare HALF_UP, HALF_EVEN and DOWN rounding. When would you choose each?', 'All three decide how to drop digits. DOWN truncates toward zero, ignoring the dropped digits, which suits cases like “you cannot withdraw a fraction of a cent”. HALF_UP rounds to the nearest value and sends exact ties away from zero, matching school rounding and many invoice conventions.\nHALF_EVEN also rounds to the nearest, but sends ties to the even neighbour, so 2.5 → 2 and 3.5 → 4. Over many values ties go up and down equally often, which avoids systematic bias in totals; it is the IEEE 754 default and common in banking. The right mode is a business or legal requirement, so make it an explicit constant.'],
  ['t', 'Why do `equals` and `compareTo` disagree for BigDecimal, and what problems follow?', 'equals considers two BigDecimals equal only if both value and scale match, so 2.0 and 2.00 are not equal, and hashCode differs too. compareTo compares numeric value only and returns 0 for them. The class is documented as having a natural ordering inconsistent with equals.\nConsequences: a HashSet or HashMap treats 2.0 and 2.00 as different keys, while a TreeSet or TreeMap, which uses compareTo, treats them as one. Assertions with equals fail unexpectedly after arithmetic changes the scale. Compare amounts with compareTo, and normalise keys with setScale or stripTrailingZeros before hashing.'],
  ['t', 'When would you use `long` minor units instead of BigDecimal for money?', 'Storing cents (or paise) in a long is fast, allocation-free, exact for addition and subtraction, and easy to serialize; payment APIs such as Stripe use integer minor units. It fits ledgers that only add, subtract and compare amounts in a single currency with a fixed number of decimals.\nIt becomes awkward when rates and percentages are applied, when sub-cent precision is needed for interest or tax, and for currencies with three decimals or none. Then BigDecimal with an explicit scale and rounding mode is safer. Either way, wrap the amount with its Currency in a Money type so different currencies cannot be mixed.'],
  ['t', 'What is BigInteger and what is it used for?', 'BigInteger is an immutable arbitrary-precision integer, stored as a sign and an array of 32-bit words. It provides add, subtract, multiply, divide, mod, pow, gcd, abs, negate, bit operations and compareTo, and converts back with intValueExact or longValueExact, which throw if the value does not fit.\nUses: results that exceed long, such as 21! and beyond, large combinatorics, exact rational arithmetic, and cryptography, where modPow, modInverse, isProbablePrime and probablePrime implement RSA and Diffie–Hellman. It is far slower than primitives, so use long when the range is enough and Math.multiplyHigh for 128-bit products.'],
  ['t', 'Where and how often should rounding happen in a financial calculation?', 'Round as late as possible and once per business value: compute line totals and taxes at full precision, then apply setScale with the agreed RoundingMode where an amount becomes real, such as an invoice line, a payment or a statement balance. Rounding every intermediate step accumulates errors and can produce totals that differ from the sum of the parts.\nSome rules prescribe the opposite, for example tax rounded per line rather than per invoice, so the rounding point is a requirement to document and test. Store amounts with the currency’s fraction digits, and when splitting, distribute leftover minor units explicitly so the parts sum to the whole.'],
  ['t', 'What is the difference between `toString()`, `toPlainString()` and `toEngineeringString()`?', 'toString uses scientific notation when the scale is negative or the exponent would be small: new BigDecimal("100").stripTrailingZeros() prints 1E+2, and very small values can print like 1E-7. That surprises users and breaks parsers expecting plain digits.\ntoPlainString always prints without an exponent, padding zeros as needed, which is what you want for display, CSV and JSON. toEngineeringString uses an exponent that is a multiple of three. Note that the scale is preserved in output: 1.50 prints with two decimals, so format money with a fixed scale or a NumberFormat for the locale.'],
  ['c', 'Invoice total', 'Write class `Invoice` with `static java.math.BigDecimal lineTotal(String price, int qty)` (price × qty, scale 2, HALF_UP) and `static java.math.BigDecimal total(String[] prices, int[] qtys)` summing the line totals. Do not use double anywhere.', `class Invoice {
    static java.math.BigDecimal lineTotal(String price, int qty) {
        return new java.math.BigDecimal(Double.parseDouble(price) * qty);
    }
    static java.math.BigDecimal total(String[] prices, int[] qtys) {
        java.math.BigDecimal t = java.math.BigDecimal.ZERO;
        for (int i = 0; i < prices.length; i++) t.add(lineTotal(prices[i], qtys[i]));
        return t;
    }
}`, `checkEq("0.30", Invoice.lineTotal("0.10", 3).toPlainString(), "0.10 x 3");
checkEq("2.68", Invoice.lineTotal("2.675", 1).toPlainString(), "2.675 rounds HALF_UP");
checkEq("60.27", Invoice.total(new String[] {"19.99", "0.10"}, new int[] {3, 3}).toPlainString(), "total");
checkEq("0", Invoice.total(new String[0], new int[0]).toPlainString(), "empty");`, `class Invoice {
    static java.math.BigDecimal lineTotal(String price, int qty) {
        return new java.math.BigDecimal(price).multiply(java.math.BigDecimal.valueOf(qty)).setScale(2, java.math.RoundingMode.HALF_UP);
    }
    static java.math.BigDecimal total(String[] prices, int[] qtys) {
        java.math.BigDecimal t = java.math.BigDecimal.ZERO;
        for (int i = 0; i < prices.length; i++) t = t.add(lineTotal(prices[i], qtys[i]));
        return t;
    }
}`],
  ['c', 'Fair split', 'Write class `Splitter` with `static java.math.BigDecimal[] split(java.math.BigDecimal total, int parts)` dividing an amount with scale 2 into `parts` shares that differ by at most 0.01 and sum exactly to total; the larger shares come first.', `class Splitter {
    static java.math.BigDecimal[] split(java.math.BigDecimal total, int parts) {
        java.math.BigDecimal[] out = new java.math.BigDecimal[parts];
        java.util.Arrays.fill(out, total.divide(java.math.BigDecimal.valueOf(parts), 2, java.math.RoundingMode.HALF_UP));
        return out;
    }
}`, `java.math.BigDecimal[] s = Splitter.split(new java.math.BigDecimal("100.00"), 3);
checkEq("[33.34, 33.33, 33.33]", java.util.Arrays.toString(s), "100 / 3");
java.math.BigDecimal[] t = Splitter.split(new java.math.BigDecimal("0.05"), 3);
checkEq("[0.02, 0.02, 0.01]", java.util.Arrays.toString(t), "0.05 / 3");
java.math.BigDecimal[] u = Splitter.split(new java.math.BigDecimal("10.00"), 4);
checkEq("[2.50, 2.50, 2.50, 2.50]", java.util.Arrays.toString(u), "even split");`, `class Splitter {
    static java.math.BigDecimal[] split(java.math.BigDecimal total, int parts) {
        java.math.BigDecimal share = total.divide(java.math.BigDecimal.valueOf(parts), 2, java.math.RoundingMode.DOWN);
        int extra = total.subtract(share.multiply(java.math.BigDecimal.valueOf(parts))).movePointRight(2).intValueExact();
        java.math.BigDecimal[] out = new java.math.BigDecimal[parts];
        for (int i = 0; i < parts; i++) out[i] = i < extra ? share.add(new java.math.BigDecimal("0.01")) : share;
        return out;
    }
}`],
  ['c', 'Big factorial', 'Write class `Fact` with `static java.math.BigInteger factorial(int n)` (n ≥ 0) and `static int digits(int n)` returning the number of decimal digits of n!.', `class Fact {
    static java.math.BigInteger factorial(int n) {
        long f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        return java.math.BigInteger.valueOf(f);
    }
    static int digits(int n) {
        return String.valueOf(factorial(n)).length();
    }
}`, `checkEq(java.math.BigInteger.ONE, Fact.factorial(0), "0!");
checkEq(new java.math.BigInteger("2432902008176640000"), Fact.factorial(20), "20!");
checkEq(new java.math.BigInteger("15511210043330985984000000"), Fact.factorial(25), "25!");
checkEq(26, Fact.digits(25), "digits of 25!");
checkEq(158, Fact.digits(100), "digits of 100!");`, `class Fact {
    static java.math.BigInteger factorial(int n) {
        java.math.BigInteger f = java.math.BigInteger.ONE;
        for (int i = 2; i <= n; i++) f = f.multiply(java.math.BigInteger.valueOf(i));
        return f;
    }
    static int digits(int n) {
        return factorial(n).toString().length();
    }
}`],
],
'var-and-keywords': [
  ['m', 'What does `var` do?', ['Declares a dynamically typed variable', 'Declares a global variable', 'Creates a variable of type Object', 'Lets the compiler infer a fixed static type for a local variable'], 3, 'Local variable type inference; the bytecode is the same as with an explicit type.'],
  ['m', 'Which JEP introduced `var`?', ['JEP 323', 'JEP 361', 'JEP 395', 'JEP 286'], 3, 'JEP 286 in Java 10; JEP 323 added var for lambda parameters in Java 11.'],
  ['m', 'Where is `var` NOT allowed?', ['Local variable with initializer', 'Enhanced for variable', 'try-with-resources', 'Method parameter'], 3, 'Fields, parameters, return types and catch parameters need explicit types.'],
  ['m', 'Which declaration compiles?', ['var x;', 'var n = null;', 'var a = new int[] {1, 2};', 'var f = () -> 1;'], 2, 'An array creation expression has an explicit type.'],
  ['m', 'What type does `var list = new ArrayList<>();` infer?', ['ArrayList<String>', 'List<Object>', 'ArrayList<Object>', 'Raw ArrayList'], 2, 'Without a target type the diamond infers Object.'],
  ['m', 'What type does `var x = 10;` infer?', ['byte', 'short', 'int', 'long'], 2, 'The literal 10 is an int.'],
  ['m', 'After `var x = 1;`, what does `x = "one";` do?', ['Changes x to a String', 'Runtime ClassCastException', 'Boxes x', 'Compile error'], 3, 'The inferred type int is fixed at compile time.'],
  ['m', 'Since which version can lambda parameters use `var`?', ['Java 8', 'Java 10', 'Java 11', 'Java 17'], 2, 'JEP 323; mainly so parameters can carry annotations.'],
  ['m', 'Why does `int var = 5;` compile?', ['It does not compile', 'var is only reserved in lambdas', 'Because of a compiler bug', 'var is a reserved type name, not a reserved keyword'], 3, 'var is special only where a type is expected.'],
  ['m', 'Which word cannot be used as a variable name?', ['record', 'module', 'goto', 'when'], 2, 'goto is a reserved keyword; the others are contextual.'],
  ['m', 'Which two reserved keywords have no meaning in Java?', ['const and goto', 'var and val', 'strictfp and native', 'transient and volatile'], 0, 'They are reserved to give clear errors for C habits.'],
  ['m', 'When did `_` become a keyword?', ['Java 5', 'Java 8', 'Java 9', 'Java 21'], 2, 'A warning in 8, a keyword in 9, used for unnamed variables since 22.'],
  ['m', 'Which of these is a literal, not a keyword?', ['null', 'new', 'this', 'void'], 0, 'true, false and null are literals.'],
  ['m', 'Which is NOT a keyword at all?', ['String', 'assert', 'enum', 'native'], 0, 'String is an ordinary class name; int String = 1 compiles.'],
  ['m', 'Which contextual keyword was added in Java 21?', ['yield', 'record', 'when', 'permits'], 2, 'when guards case patterns in switch.'],
  ['m', 'Which keyword broke existing code when it was added in Java 5?', ['assert', 'var', 'record', 'enum'], 3, 'enum was reserved; variables named enum stopped compiling.'],
  ['m', 'Why can `class record {}` not be declared since Java 16?', ['record is a reserved keyword', 'Classes must start with a capital letter', 'It can be', 'record is a restricted identifier that cannot name a type'], 3, 'Contextual keywords such as var, yield, record, sealed and permits cannot be type names.'],
  ['m', 'How must a method named `yield` be called since Java 14?', ['yield()', 'It can no longer be called', 'Only from static code', 'With a qualifier, e.g. Thread.yield() or this.yield()'], 3, 'Unqualified yield is reserved for the yield statement.'],
  ['m', 'What effect does `strictfp` have since Java 17?', ['It enables strict floating point', 'None: all floating point is strict', 'It is a compile error', 'It disables JIT'], 1, 'JEP 306 made floating point always strict.'],
  ['m', 'How many contextual keywords does Java have as of Java 21?', ['10', '16', '17', '51'], 2, 'Module words (10), var, yield, record, sealed, non-sealed, permits, when.'],
  ['o', `var x = 7 / 2;
var y = 7 / 2.0;
System.out.println(x + " " + y);`, ['3 3.5', '3.5 3.5', '3 3', '3.0 3.5'], 0, 'x is int, y is double.'],
  ['o', `var total = 0;
total += 2.9;
total += 2.9;
System.out.println(total);`, ['5.8', '4', '5', '6'], 1, 'total is int: each += truncates, 2 then 4.'],
  ['o', `var list = new ArrayList<>();
list.add(1);
list.add("two");
System.out.println(list.size() + " " + list);`, ['2 [1, two]', 'It does not compile', '1 [1]', 'ClassCastException'], 0, 'ArrayList<Object> accepts anything.'],
  ['o', `var o = new Object() { int n = 5; };
o.n++;
System.out.println(o.n);`, ['5', '6', 'It does not compile', '0'], 1, 'var keeps the anonymous class type, so n is accessible.'],
  ['o', `int record = 2, when = 3;
String module = "m";
System.out.println(record * when + module);`, ['6m', '23m', 'It does not compile', 'm6'], 0, 'Contextual keywords are legal variable names.'],
  ['o', `var var = 1;
var += 1;
System.out.println(var);`, ['1', '2', 'It does not compile', 'var'], 1, 'A variable may be named var.'],
  ['o', `var c = 'A';
c += 1;
System.out.println(c);`, ['66', 'B', 'A1', 'It does not compile'], 1, 'c is a char; += casts back to char.'],
  ['o', `var big = 3_000_000_000L;
var small = (int) big;
System.out.println(small < 0);`, ['false', 'true', 'It does not compile', 'It throws'], 1, 'big is long; the cast keeps the low 32 bits, which have the sign bit set.'],
  ['o', `var sum = 0L;
for (var i = 0; i < 3; i++) sum += i;
System.out.println(sum);`, ['3', '3L', '0', '6'], 0, '0 + 1 + 2, as a long.'],
  ['o', `var m = new TreeMap<String, Integer>(Map.of("b", 2, "a", 1));
for (var e : m.entrySet()) System.out.print(e.getKey() + e.getValue());
System.out.println();`, ['a1b2', 'b2a1', 'ab12', 'It does not compile'], 0, 'TreeMap iterates in key order; e is Map.Entry<String, Integer>.'],
  ['o', `BinaryOperator<Integer> f = (var a, var b) -> a * b;
System.out.println(f.apply(6, 7));`, ['13', '42', 'It does not compile', '67'], 1, 'var lambda parameters (Java 11).'],
  ['o', `var n = 5;
var d = n / 2 * 2.0;
System.out.println(d);`, ['5.0', '4.0', '4', '5'], 1, 'n / 2 is int 2, then 2 * 2.0 = 4.0.'],
  ['t', 'Is `var` dynamic typing? Explain what the compiler does.', 'No. var is local variable type inference (Java 10). At compile time javac computes the type of the initializer expression and uses it as the variable’s declared type; the class file and bytecode are exactly what you would get by writing the type yourself, and there is no runtime cost or check.\nThe type is fixed: var x = 1 declares an int, and assigning a String later is a compile error. Dynamic typing, as in Python or JavaScript, attaches types to values at run time and lets a variable hold different types. Java remains fully statically typed; var only saves you from writing what the compiler already knows.'],
  ['t', 'List the places where `var` is allowed and forbidden, and explain the design reason.', 'Allowed: local variables with an initializer, the variable of a basic for loop and an enhanced for loop, resources in try-with-resources, and since Java 11 lambda parameters (all or none, so they can be annotated). Forbidden: fields, method and constructor parameters, return types, catch parameters, compound declarations and array-bracket declarations.\nThe reason is the boundary between implementation and API. Locals are visible only inside a method, where the initializer shows the type. Fields, parameters and return types form the contract that callers and subclasses depend on; inferring them would let a change in an implementation silently change an API, so the designers required explicit types there.'],
  ['t', 'What are the pitfalls of `var`, and how do you avoid them?', 'var with the diamond, var list = new ArrayList<>(), infers ArrayList<Object> and loses type checking; supply the type argument. Numeric literals infer int or double, so var total = 0 followed by total += price truncates every double price; write 0.0 or 0L when needed. var infers the concrete class, ArrayList rather than List, which can make later reassignment fail.\nReadability is the other pitfall: var result = service.process(x) hides the type the reader needs. Follow the OpenJDK style guidance: use var where the type is evident from the right-hand side or a good variable name, keep scopes short, and write explicit types where the type is the important information.'],
  ['t', 'What is a non-denotable type, and how does `var` interact with it?', 'A non-denotable type is one the compiler knows but you cannot write in source: the type of an anonymous class, intersection types such as a value that is both Comparable and Serializable, and capture types created from wildcards. With an explicit declaration you must pick a denotable supertype, losing information.\nvar adopts the exact inferred type, so var counter = new Object() { int hits; } lets you access counter.hits, which Object counter would not. This is legal and occasionally neat for local helper objects, but it couples code to an unnamed type; prefer a small local record or class when the object is reused.'],
  ['t', 'Explain the difference between reserved keywords and contextual keywords, with examples.', 'Reserved keywords, 51 of them including class, int, if, goto, const and _, can never be identifiers anywhere: int goto = 1 is a compile error. Adding one breaks any existing program that used the word as a name, as happened with assert in Java 1.4 and enum in Java 5.\nContextual keywords, such as var, yield, record, sealed, non-sealed, permits, when and the module words, are keywords only in specific grammatical positions. int record = 1 and String module = "x" still compile, so old code keeps working. Some cannot be used as type names (class record {} is rejected), and yield requires qualified method calls.'],
  ['t', 'Why does Java reserve `const` and `goto` if it never uses them?', 'Java’s designers came from C and C++, where const and goto are common. Reserving the words means a C programmer who writes const int x = 5 or goto end gets a clear compile error saying the keyword is not supported, instead of a confusing message about an unknown type or label. It also kept the option of adding the features later.\nJava uses final for constants and labeled break and continue for the structured jumps that goto served, so the words have stayed unused since 1.0. They still count among the reserved keywords, which is a classic trivia question.'],
  ['t', 'What does the `_` keyword do in modern Java?', 'The underscore was deprecated as an identifier in Java 8 (a warning) and became a reserved keyword in Java 9, so that it could be given a meaning later. Java 21 previewed and Java 22 finalised (JEP 456) unnamed variables and patterns: _ declares a variable you must write but do not use.\nExamples: catch (NumberFormatException _), for (var _ : list) count++, map.forEach((_, v) -> …), try (var _ = lock.acquire()), and in record patterns case Point(var x, _). Several _ can appear in one scope because nothing can refer to them. It documents intent and silences unused-variable warnings.'],
  ['t', 'How did the keyword list grow over Java’s history, and what lesson did the designers learn?', 'Java 1.0 had most of today’s reserved words. strictfp came in 1.2, assert in 1.4 and enum in 5; the last two broke real programs that used them as names, JUnit 3’s assert methods being the famous case, and teams compiled with -source flags for years.\nSince Java 9 every new word has been contextual: module, requires, exports and friends (9), var (10), yield (14), record (16), sealed, non-sealed, permits (17) and when (21). The only new reserved word was _ (9), after a warning period. The lesson: evolving a language with millions of programs requires adding syntax without invalidating existing identifiers.'],
  ['t', 'How many keywords does Java have? Give a precise answer.', 'It depends on the version and on what is counted, so a precise answer names the categories. As of Java 21 and later, the specification lists 51 reserved keywords (including const and goto, which are unused, strictfp, which has no effect since Java 17, and _), plus 17 contextual keywords: the ten module-declaration words, var, yield, record, sealed, non-sealed, permits and when.\ntrue, false and null are literals, not keywords, although they cannot be identifiers either, which gives 71 words with special status. Older lists say 50 keywords, the Java 5–8 count, and Java 17 had 16 contextual keywords before when was added.'],
  ['t', 'When does `var` make code better? Give examples.', 'When the type is obvious from the initializer and writing it adds only noise: var users = new HashMap<String, List<User>>(); var reader = Files.newBufferedReader(path); for (var e : map.entrySet()). It also encourages naming intermediate values instead of deep nesting, since a named step costs one short line.\nIt also helps in long generic types from builders and streams, and with try-with-resources. It does not help where the type is information: results of unfamiliar methods, numeric code where int versus long matters, and APIs designed around interfaces. Good variable names matter more with var, because the name now carries part of the meaning.'],
  ['c', 'Keyword classifier', 'Write class `Words` with `static String kind(String w)` returning "reserved" for Java’s 51 reserved keywords (include const, goto, strictfp and _), "contextual" for var, yield, record, sealed, non-sealed, permits, when and the module words (module, open, opens, requires, exports, to, uses, provides, with, transitive), "literal" for true, false, null, and "identifier" otherwise.', `class Words {
    static String kind(String w) {
        return w.equals("class") ? "reserved" : "identifier";
    }
}`, `checkEq("reserved", Words.kind("goto"), "goto");
checkEq("reserved", Words.kind("_"), "_");
checkEq("reserved", Words.kind("strictfp"), "strictfp");
checkEq("reserved", Words.kind("instanceof"), "instanceof");
checkEq("contextual", Words.kind("record"), "record");
checkEq("contextual", Words.kind("non-sealed"), "non-sealed");
checkEq("contextual", Words.kind("when"), "when");
checkEq("contextual", Words.kind("transitive"), "transitive");
checkEq("literal", Words.kind("null"), "null");
checkEq("identifier", Words.kind("String"), "String");
checkEq("identifier", Words.kind("main"), "main");`, `class Words {
    static final java.util.Set<String> RESERVED = java.util.Set.of(
        "abstract", "assert", "boolean", "break", "byte", "case", "catch", "char", "class", "const",
        "continue", "default", "do", "double", "else", "enum", "extends", "final", "finally", "float",
        "for", "goto", "if", "implements", "import", "instanceof", "int", "interface", "long", "native",
        "new", "package", "private", "protected", "public", "return", "short", "static", "strictfp", "super",
        "switch", "synchronized", "this", "throw", "throws", "transient", "try", "void", "volatile", "while", "_");
    static final java.util.Set<String> CONTEXTUAL = java.util.Set.of(
        "exports", "module", "non-sealed", "open", "opens", "permits", "provides", "record", "requires",
        "sealed", "to", "transitive", "uses", "var", "when", "with", "yield");
    static String kind(String w) {
        if (RESERVED.contains(w)) return "reserved";
        if (CONTEXTUAL.contains(w)) return "contextual";
        if (w.equals("true") || w.equals("false") || w.equals("null")) return "literal";
        return "identifier";
    }
}`],
  ['c', 'Fix the inferred types', 'The class `Totals` uses var but gets the types wrong. Fix it so `sumPrices(double[] p)` returns the exact double sum, `countLong(int[] xs)` returns the sum as a long without overflow, and `names()` returns a `List<String>` containing "a" and "b".', `class Totals {
    static double sumPrices(double[] p) {
        var total = 0;
        for (var x : p) total += x;
        return total;
    }
    static long countLong(int[] xs) {
        var total = 0;
        for (var x : xs) total += x;
        return total;
    }
    static java.util.List<String> names() {
        var list = new java.util.ArrayList<String>();
        list.add("b");
        return list;
    }
}`, `checkEq(5.5, Totals.sumPrices(new double[] {2.25, 3.25}), "sumPrices");
checkEq(4_000_000_000L, Totals.countLong(new int[] {2_000_000_000, 2_000_000_000}), "countLong");
checkEq(java.util.List.of("a", "b"), Totals.names(), "names");`, `class Totals {
    static double sumPrices(double[] p) {
        var total = 0.0;
        for (var x : p) total += x;
        return total;
    }
    static long countLong(int[] xs) {
        var total = 0L;
        for (var x : xs) total += x;
        return total;
    }
    static java.util.List<String> names() {
        var list = new java.util.ArrayList<String>();
        list.add("a");
        list.add("b");
        return list;
    }
}`],
  ['c', 'Word frequency with var', 'Write class `Freq` with `static java.util.Map<String, Integer> count(String text)` returning a TreeMap of lower-case word counts (split on spaces, ignore empty words), using `var` for every local variable.', `class Freq {
    static java.util.Map<String, Integer> count(String text) {
        var map = new java.util.HashMap<>();
        return new java.util.TreeMap<>();
    }
}`, `checkEq("{a=2, b=1}", Freq.count("A b a").toString(), "A b a");
checkEq("{}", Freq.count("").toString(), "empty");
checkEq("{to=2, be=2, or=1, not=1}".length(), Freq.count("to be or not to be").toString().length(), "length");
checkEq(2, Freq.count("to be or not  to be").get("to"), "double space");`, `class Freq {
    static java.util.Map<String, Integer> count(String text) {
        var map = new java.util.TreeMap<String, Integer>();
        for (var w : text.split(" ")) {
            if (w.isEmpty()) continue;
            var key = w.toLowerCase();
            map.merge(key, 1, Integer::sum);
        }
        return map;
    }
}`],
],
};
