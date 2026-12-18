export default {
'if-loops': [
  ['m', 'Which `if` condition compiles in Java?', ['if (count)', 'if (obj)', 'if (count > 0)', 'if (count = 0)'], 2, 'The condition must be boolean; ints and references are not converted.'],
  ['m', 'Why does `if (done = true)` compile while `if (x = 5)` does not (int x)?', ['Both fail', 'Java treats = as == for booleans', 'Both compile', 'Assignment to a boolean is a boolean expression; to an int it is an int'], 3, 'The value of an assignment is the assigned value.'],
  ['m', 'What is the dangling-else problem?', ['else without if', 'else if is not allowed', 'An else after return is unreachable', 'An else pairs with the nearest if, not the one the indentation suggests'], 3, 'Braces make the pairing explicit.'],
  ['m', 'What does `for (;;)` do?', ['Does not compile', 'Runs once', 'Loops forever until break/return/exception', 'Runs zero times'], 2, 'All three parts are optional; a missing condition means true.'],
  ['m', 'What is the scope of `i` in `for (int i = 0; i < n; i++)`?', ['The whole method', 'The class', 'The next statement after the loop', 'The loop only'], 3, 'A variable declared in the init part exists only inside the loop.'],
  ['m', 'What does an enhanced for over a `List` compile to?', ['An index loop with get(i)', 'A stream', 'A while loop over toArray()', 'An Iterator loop with hasNext/next'], 3, 'Iterable for-each uses iterator(); arrays use an index loop.'],
  ['m', 'Why does assigning the loop variable in a for-each not change the array?', ['Arrays are immutable', 'It does change the array', 'The loop variable is a copy of the element', 'for-each variables are final'], 2, 'For reference elements, mutating the object is visible, reassigning is not.'],
  ['m', 'Why can you not write `for (var e : map)` for a HashMap?', ['Map is not Iterable; iterate entrySet(), keySet() or values()', 'var is not allowed', 'HashMap is unordered', 'It works'], 0, 'Map is not a Collection or Iterable.'],
  ['m', 'Which loop always runs its body at least once?', ['for', 'while', 'do-while', 'for-each'], 2, 'The condition is checked after the body.'],
  ['m', 'In a `for` loop, what happens after `continue`?', ['The loop exits', 'The condition runs, skipping the update', 'The body restarts without any check', 'The update expression runs, then the condition'], 3, 'continue skips the rest of the body but not the update.'],
  ['m', 'What does a plain `break` inside nested loops leave?', ['All loops', 'The method', 'The innermost loop', 'The outermost loop'], 2, 'Use a label or return to leave an outer loop.'],
  ['m', 'Which statement about labels is true?', ['They allow jumping backwards anywhere', 'They are a Java 21 feature', 'continue cannot take a label', 'break label can only jump out of an enclosing statement'], 3, 'Labels are structured: they exit enclosing statements only.'],
  ['m', 'Which loop bound causes ArrayIndexOutOfBoundsException?', ['i < a.length', 'i <= a.length - 1', 'i <= a.length', 'i < a.length - 1'], 2, 'The last index is length − 1.'],
  ['m', 'Why does `for (byte b = 0; b < 200; b++)` never end?', ['200 is not a byte', 'byte loops are not allowed', 'b wraps from 127 to −128 and is always below 200', 'It ends after 200 rounds'], 2, 'The counter type cannot reach the bound.'],
  ['m', 'Why is `for (double x = 0; x != 1.0; x += 0.1)` dangerous?', ['double cannot be a loop variable', 'It runs once', 'It does not compile', '0.1 is inexact, so x may never equal 1.0 exactly'], 3, 'Use an int counter or < with floating values.'],
  ['m', 'What usually happens when you call `list.remove(x)` inside a for-each over that list?', ['ConcurrentModificationException', 'It works', 'The loop restarts', 'Compile error'], 0, 'The fail-fast iterator detects the structural change.'],
  ['m', 'Which is the clearest way to remove empty strings from a list?', ['for-each with list.remove', 'A forward index loop with remove(i)', 'list.removeIf(String::isEmpty)', 'list.clear()'], 2, 'removeIf (Java 8) does it safely in one call.'],
  ['m', 'Why does a forward index loop that removes elements skip some?', ['remove(i) shifts later elements left, so element i+1 moves to i', 'It does not', 'Indexes are cached', 'ArrayList is immutable'], 0, 'Iterate backwards or use removeIf.'],
  ['m', 'What is a guard clause?', ['A try/catch around a loop', 'A synchronized block', 'An assert statement', 'An early return or continue that handles a special case first'], 3, 'It keeps the main path unnested.'],
  ['m', 'What caused Apple’s “goto fail” bug?', ['An infinite loop', 'A duplicated jump after an if without braces, which always ran', 'Integer overflow', 'A missing semicolon'], 1, 'Only the first line was guarded by the if.'],
  ['o', `int x = 5;
if (x > 3)
    if (x > 10) System.out.println("big");
else System.out.println("small");`, ['big', 'small', 'Nothing is printed', 'It does not compile'], 1, 'else belongs to if (x > 10); x > 3 is true and x > 10 is false.'],
  ['o', `int x = 1;
if (x > 3)
    if (x > 10) System.out.println("big");
else System.out.println("small");
System.out.println("end");`, ['small\nend', 'end', 'big\nend', 'It does not compile'], 1, 'The outer if is false, and the else belongs to the inner if.'],
  ['o', `int sum = 0;
for (int i = 0; i < 10; i += 3) sum += i;
System.out.println(sum);`, ['18', '12', '9', '30'], 0, 'i takes 0, 3, 6 and 9, so the sum is 18.'],
  ['o', `int i = 0;
do { i += 5; } while (i < 3);
System.out.println(i);`, ['0', '5', '3', '10'], 1, 'The body runs once before the test.'],
  ['o', `int i = 10;
while (i < 3) i += 5;
System.out.println(i);`, ['10', '15', '13', '3'], 0, 'The condition is false at the start; the body never runs.'],
  ['o', `StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 6; i++) {
    if (i == 3) continue;
    if (i == 5) break;
    sb.append(i);
}
System.out.println(sb);`, ['124', '1245', '12', '12456'], 0, '3 is skipped, the loop stops at 5.'],
  ['o', `int count = 0;
outer:
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (j == 1) continue outer;
        count++;
    }
}
System.out.println(count);`, ['3', '9', '6', '1'], 0, 'Each outer round counts only j = 0.'],
  ['o', `int count = 0;
outer:
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (i == 1) break outer;
        count++;
    }
}
System.out.println(count);`, ['3', '4', '9', '6'], 0, 'Round i = 0 counts 3; at i = 1 both loops end.'],
  ['o', `int[] a = {1, 2, 3};
for (int x : a) x++;
for (int x : a) System.out.print(x);
System.out.println();`, ['234', '123', '111', 'It does not compile'], 1, 'The loop variable is a copy.'],
  ['o', `List<String> list = new ArrayList<>(List.of("a", "b", "c"));
try {
    for (String s : list) if (s.equals("a")) list.remove(s);
    System.out.println(list);
} catch (ConcurrentModificationException e) {
    System.out.println("CME");
}`, ['[b, c]', 'CME', '[a, b, c]', '[c]'], 1, 'Removing the first element changes modCount; the next next() fails.'],
  ['o', `List<String> list = new ArrayList<>(List.of("a", "b", "c"));
for (String s : list) if (s.equals("b")) list.remove(s);
System.out.println(list);`, ['CME is thrown', '[a, c]', '[a, b, c]', '[a]'], 1, 'Removing the second-to-last element makes hasNext() false: no exception, c is never visited.'],
  ['o', `List<Integer> xs = new ArrayList<>(List.of(1, 2, 2, 3));
for (int i = 0; i < xs.size(); i++) if (xs.get(i) == 2) xs.remove(i);
System.out.println(xs);`, ['[1, 3]', '[1, 2, 3]', '[1, 2, 2, 3]', 'It throws'], 1, 'After removing index 1, the second 2 shifts into index 1 and is skipped.'],
  ['t', 'Compare `for`, enhanced `for`, `while` and `do-while`. When do you choose each?', 'The classic for has an init, a condition and an update, and suits loops driven by a counter: when you need the index, a step other than one, reverse order, or to write into an array. The enhanced for (Java 5) visits every element of an array or Iterable in order, with no index; it is the default for reading a collection.\nwhile tests before each round and suits an unknown number of iterations, such as reading lines until null or walking a linked list. do-while tests after the body, so it runs at least once; it suits prompts and computations where the first round produces the condition, like counting the digits of 0. All can be rewritten as each other; choose the one that states the intent.'],
  ['t', 'What does the enhanced for loop compile to, and what limitations follow?', 'For an array, javac generates an index loop: it saves the array reference, loops i from 0 to length − 1 and assigns arr[i] to the loop variable. For an Iterable it calls iterator() and loops with hasNext() and next(). The loop variable is a fresh local in each round.\nLimitations: assigning the loop variable does not change the collection; there is no index; you cannot remove elements, because removing through the collection invalidates the hidden iterator and throws ConcurrentModificationException; and iterating null throws NullPointerException. Use an index loop, an explicit Iterator with remove(), or removeIf when you need those.'],
  ['t', 'Explain labeled break and continue, and alternatives to them.', 'A label is an identifier followed by a colon placed before a statement, usually an outer loop: outer: for (…). break outer leaves that loop entirely, continue outer abandons the current inner work and starts the next iteration of the outer loop. Labels can only exit enclosing statements, never jump into or backwards, so they are a structured form of goto.\nAlternatives: extract the nested loops into a method and return the result, which also gives the operation a name; or use a boolean flag tested by the outer loop, which is noisier. Streams with anyMatch or findFirst can replace searches. Labels are legitimate but rare in application code.'],
  ['t', 'Why does removing an element inside a for-each loop throw ConcurrentModificationException?', 'The for-each loop uses the collection’s iterator. ArrayList and most JDK collections keep a modCount that changes on every structural modification; the iterator stores the expected value and checks it in next(). Calling list.remove directly changes modCount, so the next call to next() throws ConcurrentModificationException: the iterator is fail-fast rather than risk visiting the wrong elements.\nThe check is best-effort: removing the second-to-last element makes hasNext() return false and the loop ends silently without visiting the last element. Correct approaches are Iterator.remove(), Collection.removeIf (Java 8), iterating backwards by index, or collecting items to remove and calling removeAll afterwards.'],
  ['t', 'What is the dangling-else problem and how do you avoid it?', 'When if statements are nested without braces, an else could syntactically belong to either if. Java, like C, resolves it by pairing the else with the nearest unmatched if. So in if (a) if (b) x(); else y(); the else belongs to if (b), regardless of how the code is indented, and y() runs when a is true and b is false.\nThe fix is a style rule: always use braces for if, else and loop bodies, even for one statement. That makes the pairing explicit and also protects against adding a second line that looks guarded but is not, the cause of Apple’s goto fail bug. Formatters and linters can enforce it.'],
  ['t', 'Describe common off-by-one errors and how half-open ranges help.', 'Off-by-one errors come from mixing inclusive and exclusive bounds: i <= a.length reads one past the end and throws, i < a.length - 1 silently skips the last element, starting at 1 skips the first, and fence-post counting confuses the number of gaps with the number of posts.\nHalf-open ranges [start, end) avoid most of them: the size is end − start, an empty range is start == end, and adjacent ranges [a, b) and [b, c) join without overlap or gaps. The JDK uses them everywhere: substring(begin, end), subList, Arrays.copyOfRange, IntStream.range. Writing loops as for (int i = start; i < end; i++) keeps code consistent with the library.'],
  ['t', 'How do `break`, `continue` and `return` differ inside loops?', 'break ends the innermost enclosing loop or switch immediately and execution continues after it; with a label it ends the labeled statement. continue ends only the current iteration: in a for loop the update expression then runs before the condition is re-tested, in while and do-while control goes straight to the condition.\nreturn leaves the whole method, ending all loops at once and optionally producing a value; finally blocks still run. A common bug is a continue in a while loop placed before the increment, creating an infinite loop. In practice, return from a small extracted method is often the clearest way to stop a search.'],
  ['t', 'What are guard clauses and why are they preferred over deep nesting?', 'A guard clause tests a precondition or special case at the top of a method or loop body and leaves immediately with return, throw or continue. The main logic then sits at one indentation level instead of inside several nested ifs, and each condition is handled and forgotten in order.\nThe old rule of a single exit point came from languages with manual resource cleanup; in Java, try-with-resources and finally handle cleanup, so early exits are safe. Guard clauses make the happy path obvious, reduce the conditions a reader must track, and make it easy to add validation. Combine them with well-named boolean methods for complex conditions.'],
  ['t', 'Give three ways a loop can accidentally never terminate in Java.', 'First, an update that moves away from the exit or never happens: for (int i = 0; i < n; i--) or a while loop whose variable is never changed, often because a continue skips the increment. Second, a floating-point counter compared with !=: x += 0.1 never makes x exactly 1.0, so x != 1.0 stays true.\nThird, a counter type too small for the bound: for (byte b = 0; b < 200; b++) wraps from 127 to −128, and similarly an int compared with a long bound above Integer.MAX_VALUE. Use int or long counters, compare with < or <=, and make sure every path through the body advances toward the exit.'],
  ['t', 'Is `while ((line = reader.readLine()) != null)` good style? Explain how it works.', 'It is the idiomatic way to read text line by line with a BufferedReader. The parenthesised assignment stores the next line in line, the value of the assignment expression is that same line, and the loop stops when readLine returns null at end of input. It avoids reading the first line separately before the loop.\nSome style guides dislike assignments inside conditions, and modern alternatives exist: reader.lines() returns a Stream<String> (Java 8), and Files.readAllLines or Files.lines read a whole file. For large files the loop or lines() keeps memory constant; both should be inside try-with-resources so the reader is closed.'],
  ['c', 'Grid search', 'Write class `Grid` with `static int[] find(int[][] g, int target)` returning {row, col} of the first occurrence (row by row) or {-1, -1}, and `static int countRowsWith(int[][] g, int target)` returning how many rows contain target at least once (stop scanning a row after its first hit).', `class Grid {
    static int[] find(int[][] g, int target) {
        int[] pos = {-1, -1};
        for (int r = 0; r < g.length; r++)
            for (int c = 0; c < g[r].length; c++)
                if (g[r][c] == target) { pos[0] = r; pos[1] = c; }
        return pos;
    }
    static int countRowsWith(int[][] g, int target) {
        int n = 0;
        for (int[] row : g) for (int v : row) if (v == target) n++;
        return n;
    }
}`, `int[][] g = {{1, 2, 3}, {4, 2, 2}, {7, 8, 2}};
checkEq("[0, 1]", Arrays.toString(Grid.find(g, 2)), "first 2");
checkEq("[2, 1]", Arrays.toString(Grid.find(g, 8)), "find 8");
checkEq("[-1, -1]", Arrays.toString(Grid.find(g, 9)), "missing");
checkEq(3, Grid.countRowsWith(g, 2), "rows with 2");
checkEq(0, Grid.countRowsWith(g, 9), "rows with 9");
checkEq(1, Grid.countRowsWith(new int[][] {{5, 5, 5}}, 5), "one row many hits");`, `class Grid {
    static int[] find(int[][] g, int target) {
        for (int r = 0; r < g.length; r++)
            for (int c = 0; c < g[r].length; c++)
                if (g[r][c] == target) return new int[] {r, c};
        return new int[] {-1, -1};
    }
    static int countRowsWith(int[][] g, int target) {
        int n = 0;
        rows:
        for (int[] row : g) {
            for (int v : row) {
                if (v == target) { n++; continue rows; }
            }
        }
        return n;
    }
}`],
  ['c', 'Safe removal', 'Write class `Cleaner` with `static void removeNegatives(java.util.List<Integer> xs)` removing every negative number in place (it must work for adjacent negatives) and `static void removeBlank(java.util.List<String> xs)` removing null and blank strings in place.', `class Cleaner {
    static void removeNegatives(java.util.List<Integer> xs) {
        for (int i = 0; i < xs.size(); i++) if (xs.get(i) < 0) xs.remove(i);
    }
    static void removeBlank(java.util.List<String> xs) {
        for (String s : xs) if (s.isBlank()) xs.remove(s);
    }
}`, `List<Integer> a = new ArrayList<>(List.of(1, -2, -3, 4, -5));
Cleaner.removeNegatives(a);
checkEq(List.of(1, 4), a, "adjacent negatives");
List<String> b = new ArrayList<>(Arrays.asList("x", " ", null, "", "y"));
Cleaner.removeBlank(b);
checkEq(List.of("x", "y"), b, "blank and null");`, `class Cleaner {
    static void removeNegatives(java.util.List<Integer> xs) {
        for (int i = xs.size() - 1; i >= 0; i--) if (xs.get(i) < 0) xs.remove(i);
    }
    static void removeBlank(java.util.List<String> xs) {
        xs.removeIf(s -> s == null || s.isBlank());
    }
}`],
  ['c', 'Digit loops', 'Write class `DigitOps` with `static int digitCount(long n)` (1 for 0, ignore the sign; must work for Long.MIN_VALUE) and `static int reverse(int n)` reversing the decimal digits of a non-negative int (reverse(1200) = 21).', `class DigitOps {
    static int digitCount(long n) {
        int c = 0;
        while (n > 0) { c++; n /= 10; }
        return c;
    }
    static int reverse(int n) {
        return n;
    }
}`, `checkEq(1, DigitOps.digitCount(0), "0");
checkEq(5, DigitOps.digitCount(12345), "12345");
checkEq(3, DigitOps.digitCount(-999), "-999");
checkEq(19, DigitOps.digitCount(Long.MIN_VALUE), "MIN_VALUE");
checkEq(21, DigitOps.reverse(1200), "1200");
checkEq(54321, DigitOps.reverse(12345), "12345");
checkEq(0, DigitOps.reverse(0), "0");`, `class DigitOps {
    static int digitCount(long n) {
        int c = 0;
        do { c++; n /= 10; } while (n != 0);
        return c;
    }
    static int reverse(int n) {
        int r = 0;
        while (n > 0) { r = r * 10 + n % 10; n /= 10; }
        return r;
    }
}`],
],
'switch-evolution': [
  ['m', 'What is fall-through in a classic switch?', ['Jumping to default when nothing matches', 'Evaluating the selector twice', 'Skipping all cases', 'Continuing into the next case’s code until break'], 3, 'Labels are only entry points; execution continues downwards.'],
  ['m', 'Which selector type was NOT allowed in a switch before pattern matching?', ['String', 'enum', 'long', 'char'], 2, 'long, float, double and boolean were never allowed (primitive patterns are in preview).'],
  ['m', 'In which version could you first switch on a String?', ['Java 5', 'Java 8', 'Java 14', 'Java 7'], 3, 'Project Coin, Java 7.'],
  ['m', 'How is a switch on String implemented?', ['A chain of equals calls', 'String interning only', 'Reflection', 'A switch on hashCode() followed by equals()'], 3, 'Hash first for speed, equals to rule out collisions.'],
  ['m', 'What happens when a classic switch’s selector is null?', ['default runs', 'Nothing runs', 'NullPointerException', 'Compile error'], 2, 'Only pattern switches with case null can accept null.'],
  ['m', 'In which version did arrow labels and switch expressions become standard?', ['Java 12', 'Java 13', 'Java 14', 'Java 17'], 2, 'JEP 361; previews in 12 and 13.'],
  ['m', 'Which statement about `case A, B -> …` is true?', ['It falls through to the next case', 'It requires break', 'It only works in expressions', 'Exactly one branch runs and there is no fall-through'], 3, 'Arrow labels work in statements and expressions.'],
  ['m', 'How does a block in a switch expression produce its value?', ['return value;', 'break value;', 'yield value;', 'The last expression'], 2, 'yield is the contextual keyword for this.'],
  ['m', 'What happens if you write `return` inside a switch expression?', ['It returns from the method', 'It acts like yield', 'It throws at run time', 'Compile error'], 3, 'You cannot leave the method from the middle of an expression.'],
  ['m', 'When is a switch expression over an enum exhaustive without default?', ['When every constant has a case', 'Never', 'When it has at least one case', 'Only for enums with fewer than 8 constants'], 0, 'Then adding a constant causes a compile error, which is useful.'],
  ['m', 'What does a Java 21 switch expression throw if an enum gained a constant in a separately compiled class?', ['NullPointerException', 'IllegalStateException', 'Nothing', 'MatchException'], 3, 'Java 14–20 threw IncompatibleClassChangeError.'],
  ['m', 'Which JEP finalised pattern matching for switch?', ['JEP 361', 'JEP 394', 'JEP 441', 'JEP 456'], 2, 'JEP 441 in Java 21; JEP 440 finalised record patterns.'],
  ['m', 'Why does `case CharSequence cs -> …; case String s -> …;` not compile?', ['The String case is dominated and can never match', 'String is not a CharSequence', 'Patterns cannot use interfaces', 'Missing default'], 0, 'More specific cases must come first.'],
  ['m', 'What keyword adds a condition to a case pattern?', ['if', 'where', 'when', '&&'], 2, 'when became a contextual keyword in Java 21.'],
  ['m', 'How can a pattern switch handle a null selector?', ['It cannot', 'default always handles null', 'catch NullPointerException', 'case null ->'], 3, 'case null, or case null, default.'],
  ['m', 'Why can a switch over a sealed interface omit default?', ['The compiler knows all permitted subtypes and can check coverage', 'Sealed types cannot be null', 'default is forbidden there', 'It cannot'], 0, 'Sealed hierarchies are closed, so exhaustiveness is provable.'],
  ['m', 'What does `case Rect(var w, var h) -> w * h` use?', ['Type pattern', 'Guard', 'Record pattern', 'Constant label'], 2, 'Record patterns deconstruct records (Java 21).'],
  ['m', 'Since which version can unused pattern components be written `_`?', ['Java 17', 'Java 21', 'Java 22', 'Java 25'], 2, 'JEP 456, unnamed variables and patterns.'],
  ['m', 'When is polymorphism preferable to a pattern switch?', ['When the set of operations is fixed and new types are added often', 'When the types are sealed', 'Never', 'When performance matters'], 0, 'That is the expression problem: choose which axis is cheap to extend.'],
  ['m', 'Can colon labels and arrow labels be mixed in one switch?', ['Yes', 'Only in expressions', 'Only with default', 'No'], 3, 'A switch uses one form throughout.'],
  ['o', `int x = 2;
switch (x) {
    case 1: System.out.print("a");
    case 2: System.out.print("b");
    case 3: System.out.print("c"); break;
    case 4: System.out.print("d");
}
System.out.println();`, ['b', 'bc', 'bcd', 'abc'], 1, 'Entry at case 2, fall-through to case 3, then break.'],
  ['o', `int x = 7;
switch (x) {
    default: System.out.print("d");
    case 1: System.out.print("1");
}
System.out.println();`, ['d', 'd1', '1', '1d'], 1, 'default can be anywhere and falls through like any label.'],
  ['o', `String s = "b";
int r = switch (s) {
    case "a" -> 1;
    case "b", "c" -> 2;
    default -> 0;
};
System.out.println(r);`, ['1', '2', '0', 'It does not compile'], 1, 'Comma lists share a branch.'],
  ['o', `int n = 3;
String r = switch (n) {
    case 1, 2 -> "low";
    case 3 -> {
        String t = "mid";
        yield t.toUpperCase();
    }
    default -> "high";
};
System.out.println(r);`, ['mid', 'MID', 'high', 'It does not compile'], 1, 'The block yields the upper-case string.'],
  ['o', `Object o = 42;
String r = switch (o) {
    case Integer i when i > 40 -> "big";
    case Integer i -> "small";
    default -> "other";
};
System.out.println(r);`, ['small', 'big', 'other', 'It does not compile'], 1, 'The guarded case matches first.'],
  ['o', `Object o = null;
String r = switch (o) {
    case null -> "null";
    case String s -> s;
    default -> "other";
};
System.out.println(r);`, ['other', 'null', 'NullPointerException', 'It does not compile'], 1, 'case null handles the null selector.'],
  ['o', `String s = null;
try {
    switch (s) {
        case "a": System.out.println("a"); break;
        default: System.out.println("default");
    }
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['default', 'NPE', 'a', 'Nothing'], 1, 'A classic switch throws on null; default does not catch it.'],
  ['o', `Object o = "hello";
String r = switch (o) {
    case Integer i -> "int";
    case String s when s.length() > 10 -> "long";
    case String s -> "short " + s.length();
    default -> "?";
};
System.out.println(r);`, ['long', 'short 5', 'int', '?'], 1, 'The guard fails, so the unguarded String case matches.'],
  ['o', `public class Main {
    enum Size { S, M, L }
    public static void main(String[] args) {
        for (Size z : Size.values()) {
            int p = switch (z) {
                case S -> 1;
                case M -> 2;
                case L -> 3;
            };
            System.out.print(p);
        }
        System.out.println();
    }
}`, ['123', '111', 'It does not compile: missing default', '321'], 0, 'Listing every enum constant makes the expression exhaustive.'],
  ['o', `public class Main {
    sealed interface Pet permits Dog, Cat {}
    record Dog(String name) implements Pet {}
    record Cat(int lives) implements Pet {}
    static String speak(Pet p) {
        return switch (p) {
            case Dog(var n) -> n + " barks";
            case Cat(var l) -> "cat with " + l + " lives";
        };
    }
    public static void main(String[] args) {
        System.out.println(speak(new Dog("Rex")) + ", " + speak(new Cat(9)));
    }
}`, ['Rex barks, cat with 9 lives', 'It does not compile: missing default', 'Dog barks, Cat barks', 'MatchException'], 0, 'Sealed + record patterns are exhaustive without default.'],
  ['o', `char c = 'e';
int vowels = 0;
switch (c) {
    case 'a': case 'e': case 'i': case 'o': case 'u':
        vowels++;
        break;
    default:
        vowels--;
}
System.out.println(vowels);`, ['1', '0', '-1', '2'], 0, 'Stacked labels share the code; break stops before default.'],
  ['o', `int day = 6;
String t = switch (day) {
    case 6, 7: yield "weekend";
    default: yield "weekday";
};
System.out.println(t);`, ['weekend', 'weekday', 'weekendweekday', 'It does not compile'], 0, 'The colon form can be an expression using yield.'],
  ['t', 'Explain fall-through in a classic switch. When is it useful and why is it dangerous?', 'In a colon-form switch the case labels are only entry points: the selector is evaluated once, control jumps to the matching label (or default), and execution continues through all following statements, crossing other labels, until break, return, throw or the end of the block. This is fall-through.\nIt is useful to share code between labels, as in case \'a\': case \'e\': vowels++; break;, and occasionally for cumulative steps. It is dangerous because a forgotten break silently runs the next case’s code, a bug that compiles cleanly. Mitigations are -Xlint:fallthrough, explicit // fall through comments, and, best, arrow labels, which never fall through.'],
  ['t', 'What are switch expressions and what rules do they have?', 'Since Java 14 a switch can be an expression that yields a value: int days = switch (m) { case FEB -> 28; default -> 31; };. Each arrow branch is an expression, a throw, or a block that ends with yield value. The colon form can also be used as an expression with yield instead of break.\nRules: the expression must be exhaustive, so int and String selectors need default and enums must cover every constant or have default; every path must yield a value or throw; return, break and continue cannot leave the expression. The result type is computed from the branches like a conditional expression. The benefit is that a variable is initialised in one place and the compiler checks that no case is missing.'],
  ['t', 'Why should you omit `default` in a switch expression over an enum?', 'If every constant is listed, the switch expression is exhaustive without default. When someone later adds a constant to the enum, every such switch fails to compile, pointing developers to each place that must decide how to handle it. With a default, the new constant silently takes the default branch, which is often wrong.\nIf the enum is changed in a separately compiled library and the switch is not recompiled, the compiler-generated hidden default throws MatchException (Java 21; IncompatibleClassChangeError before), so the failure is loud rather than silent. Keep default for genuinely open inputs such as ints and Strings.'],
  ['t', 'Describe pattern matching for switch in Java 21.', 'Case labels can be patterns instead of constants. A type pattern, case String s ->, tests the selector’s type and binds a variable. Record patterns, case Point(var x, var y) ->, deconstruct records, and can nest. Guards, case Integer i when i > 0 ->, add a boolean condition. case null handles a null selector, which otherwise still throws NullPointerException.\nCases are tried in order, and the compiler rejects dominated cases that can never match. Pattern switches, both statements and expressions, must be exhaustive; over a sealed hierarchy they can be exhaustive without default. The feature was previewed in Java 17–20 and finalised by JEP 441, together with record patterns in JEP 440.'],
  ['t', 'What is dominance in pattern switches? Give an example.', 'A case label dominates a later one if every value matched by the later one would already have matched the earlier one, so the later one is unreachable. The compiler reports that as an error rather than silently ignoring the case. For example, case CharSequence cs before case String s is rejected, because every String is a CharSequence.\nGuarded cases do not dominate unguarded ones of the same type, so case Integer i when i > 0 followed by case Integer i is fine, but the reverse order is an error. Constant labels must also appear before a type pattern of their type, and default or a total pattern must be last. The fix is to order cases from most specific to most general.'],
  ['t', 'How do sealed interfaces and pattern switch work together?', 'A sealed interface declares exactly which classes may implement it, e.g. sealed interface Shape permits Circle, Square, Rect. Because the set is closed and known at compile time, a switch that has a case for each permitted subtype is provably exhaustive, so no default is needed.\nThe benefit is maintenance: adding a new permitted type makes every switch over Shape fail to compile until it handles the new type, so nothing is forgotten. With records as the subtypes, record patterns deconstruct them in the case labels. This combination is Java’s version of algebraic data types and the basis of data-oriented programming.'],
  ['t', 'When would you choose a pattern switch over polymorphism, and vice versa?', 'Polymorphism puts each operation in the classes: Shape.area() implemented by every subtype. Adding a new type is easy, a new class, but adding a new operation means editing every class. It suits open hierarchies, plug-ins and frameworks, where types are added by others.\nA pattern switch puts each operation in one function with a case per type. Adding an operation is easy, a new function, but adding a type means updating every switch, which sealed types make the compiler enforce. It suits closed domain models whose operations grow, such as ASTs, events, commands and results. This tension is the expression problem; modern Java supports both styles.'],
  ['t', 'How does a switch on a String work internally, and what are its pitfalls?', 'javac compiles it into two steps: a switch (lookupswitch) on s.hashCode() that maps to candidate labels, followed by equals checks to confirm the match and handle hash collisions, then a second switch on the resulting index to run the code. Performance is therefore close to a hash lookup rather than a chain of equals calls.\nPitfalls: a null selector throws NullPointerException in a classic switch, because hashCode() is called, so guard against null or use case null in a Java 21 pattern switch. Matching is case-sensitive and exact, so normalise input with toLowerCase(Locale.ROOT) or strip() first. For many dynamic keys, a Map is more appropriate than a long switch.'],
  ['t', 'What is `yield` and how does it differ from `return` and `break`?', 'yield, a contextual keyword since Java 14, ends a switch expression branch written as a block, or a colon-form switch expression, and supplies the value of the whole switch expression: case 3 -> { log(); yield 30; }. Execution continues after the switch expression, in the same method.\nreturn would leave the enclosing method, which is not allowed from inside a switch expression; break leaves a switch statement or loop without a value and also cannot be used to leave a switch expression. Because yield is contextual, existing methods named yield must be called with a qualifier, such as Thread.yield().'],
  ['t', 'Walk through modernising a classic switch that assigns a variable in each case.', 'Start with label = …; break; in each case and a default. Step one converts the labels to arrows, case 2, 3 -> label = "active";, removing every break and merging stacked labels into comma lists. Step two turns the statement into an expression, String label = switch (status) { case 1 -> "new"; case 2, 3 -> "active"; default -> "unknown"; };, or returns it directly.\nStep three improves the model: replace magic ints with an enum and remove default, so the compiler enforces coverage. Check one semantic difference: a classic statement silently does nothing for unmatched values, while the expression must handle them. IDEs automate the first two steps.'],
  ['c', 'Season with switch expressions', 'Write class `Calendar2` with `static String season(int month)` returning "winter" (12, 1, 2), "spring" (3–5), "summer" (6–8), "autumn" (9–11) and throwing IllegalArgumentException otherwise, and `static int daysIn(int month, boolean leap)`. Use switch expressions.', `class Calendar2 {
    static String season(int month) {
        String s = "";
        switch (month) {
            case 12: case 1: case 2: s = "winter";
            case 3: case 4: case 5: s = "spring";
            case 6: case 7: case 8: s = "summer"; break;
            default: s = "autumn";
        }
        return s;
    }
    static int daysIn(int month, boolean leap) {
        return 30;
    }
}`, `checkEq("winter", Calendar2.season(1), "January");
checkEq("spring", Calendar2.season(4), "April");
checkEq("summer", Calendar2.season(8), "August");
checkEq("autumn", Calendar2.season(10), "October");
boolean threw = false;
try { Calendar2.season(13); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "13 must throw");
checkEq(29, Calendar2.daysIn(2, true), "Feb leap");
checkEq(28, Calendar2.daysIn(2, false), "Feb");
checkEq(31, Calendar2.daysIn(7, false), "July");
checkEq(30, Calendar2.daysIn(11, false), "November");`, `class Calendar2 {
    static String season(int month) {
        return switch (month) {
            case 12, 1, 2 -> "winter";
            case 3, 4, 5 -> "spring";
            case 6, 7, 8 -> "summer";
            case 9, 10, 11 -> "autumn";
            default -> throw new IllegalArgumentException("month " + month);
        };
    }
    static int daysIn(int month, boolean leap) {
        return switch (month) {
            case 2 -> leap ? 29 : 28;
            case 4, 6, 9, 11 -> 30;
            default -> 31;
        };
    }
}`],
  ['c', 'Describe any value', 'Write class `Describer` with `static String describe(Object o)` using a pattern switch: null → "null", Integer below 0 → "negative", other Integer → "int", empty String → "empty", other String → "text:" + the string, int[] → "array of " + length, anything else → "other".', `class Describer {
    static String describe(Object o) {
        if (o instanceof Integer) return "int";
        return "other";
    }
}`, `checkEq("null", Describer.describe(null), "null");
checkEq("negative", Describer.describe(-5), "-5");
checkEq("int", Describer.describe(5), "5");
checkEq("empty", Describer.describe(""), "empty string");
checkEq("text:hi", Describer.describe("hi"), "hi");
checkEq("array of 3", Describer.describe(new int[3]), "int[3]");
checkEq("other", Describer.describe(2.5), "double");`, `class Describer {
    static String describe(Object o) {
        return switch (o) {
            case null -> "null";
            case Integer i when i < 0 -> "negative";
            case Integer i -> "int";
            case String s when s.isEmpty() -> "empty";
            case String s -> "text:" + s;
            case int[] a -> "array of " + a.length;
            default -> "other";
        };
    }
}`],
  ['c', 'Expression evaluator', 'Given the sealed interface below, write class `Eval` with `static int eval(Expr e)` that computes the value of Num, Add and Mul expressions with a pattern switch (no default). The test types are provided in the starter.', `sealed interface Expr permits Num, Add, Mul {}
record Num(int value) implements Expr {}
record Add(Expr left, Expr right) implements Expr {}
record Mul(Expr left, Expr right) implements Expr {}
class Eval {
    static int eval(Expr e) {
        return 0;
    }
}`, `checkEq(5, Eval.eval(new Num(5)), "Num");
checkEq(7, Eval.eval(new Add(new Num(3), new Num(4))), "Add");
checkEq(20, Eval.eval(new Mul(new Add(new Num(1), new Num(4)), new Num(4))), "nested");
checkEq(0, Eval.eval(new Mul(new Num(0), new Num(9))), "zero");`, `sealed interface Expr permits Num, Add, Mul {}
record Num(int value) implements Expr {}
record Add(Expr left, Expr right) implements Expr {}
record Mul(Expr left, Expr right) implements Expr {}
class Eval {
    static int eval(Expr e) {
        return switch (e) {
            case Num(var v) -> v;
            case Add(var l, var r) -> eval(l) + eval(r);
            case Mul(var l, var r) -> eval(l) * eval(r);
        };
    }
}`],
],
'methods-params': [
  ['m', 'What is a method’s signature in Java?', ['Name, parameter types and return type', 'Name only', 'Parameter names and types', 'Name and parameter types'], 3, 'Return type, modifiers and throws are not part of it.'],
  ['m', 'Can a class have `int parse(String s)` and `long parse(String s)`?', ['Yes', 'Only if one is static', 'Only with different throws', 'No, same signature'], 3, 'They differ only in return type.'],
  ['m', 'How does Java pass arguments?', ['By reference for objects, by value for primitives', 'Always by reference', 'Always by value', 'By name'], 2, 'Object variables hold references, and those references are copied.'],
  ['m', 'What does a parameter of type `List<String>` receive?', ['A copy of the list', 'The caller’s variable itself', 'An immutable view', 'A copy of the reference to the caller’s list'], 3, 'Both references point to the same list.'],
  ['m', 'After `static void inc(int n) { n++; }` and `inc(x)`, what is x?', ['x + 1', '0', 'Unchanged', 'Undefined'], 2, 'n is a copy of x; incrementing it changes nothing outside.'],
  ['m', 'Inside a method, `list.add("x")` on a parameter…', ['is invisible to the caller', 'throws', 'does not compile', 'is visible to the caller'], 3, 'It mutates the shared object.'],
  ['m', 'Inside a method, `list = new ArrayList<>()` on a parameter…', ['replaces the caller’s list', 'clears the caller’s list', 'only changes the local copy', 'does not compile'], 2, 'Reassignment affects only the parameter variable.'],
  ['m', 'Why can a `swap(Point a, Point b)` method not swap the caller’s variables?', ['Points are immutable', 'swap is a reserved word', 'It can', 'It only swaps the local copies of the references'], 3, 'This is the classic proof that Java is not pass-by-reference.'],
  ['m', 'Why does `n++` on an `Integer` parameter not affect the caller?', ['Integer is passed by value', 'It does affect the caller', 'Integer is immutable; n++ creates a new Integer for the local variable', 'Autoboxing is disabled in methods'], 2, 'Unbox, add, box a new object, assign to the local.'],
  ['m', 'What does `final` on a parameter guarantee?', ['The object cannot be modified', 'The caller’s variable is protected', 'The method is not overridable', 'The parameter variable cannot be reassigned'], 3, 'It protects the variable, not the object.'],
  ['m', 'Is `final` on a parameter part of the method signature?', ['No', 'Yes', 'Only for static methods', 'Only for interfaces'], 0, 'Overrides may add or omit it.'],
  ['m', 'Since Java 8, what must a parameter be to be used in a lambda?', ['final', 'static', 'effectively final', 'volatile'], 2, 'Never reassigned after initialisation.'],
  ['m', 'What is the idiomatic way to return two values from a method since Java 16?', ['An Object[]', 'Two out-parameters', 'A Map', 'A record'], 3, 'A record names and types both values.'],
  ['m', 'Which call validates a non-null argument with a message?', ['Objects.requireNonNull(x, "x")', 'assert x != null', 'Objects.isNull(x)', 'Optional.of(x).get()'], 0, 'It throws NullPointerException with the message.'],
  ['m', 'Why is `assert` unsuitable for validating public method arguments?', ['It is slow', 'It only works for ints', 'Assertions are disabled by default', 'It is deprecated'], 2, 'Run with -ea to enable; production usually does not.'],
  ['m', 'Which exception fits an invalid argument value such as a negative count?', ['IllegalStateException', 'RuntimeException', 'ArithmeticException', 'IllegalArgumentException'], 3, 'IllegalStateException is for an object in the wrong state.'],
  ['m', 'What is a defensive copy?', ['A copy of a mutable argument made before storing it', 'A backup of the database', 'A clone of this', 'A final field'], 0, 'It stops the caller from changing your state later.'],
  ['m', 'What does `List.copyOf(list)` return?', ['A mutable ArrayList', 'An unmodifiable copy (or the argument if already unmodifiable)', 'A synchronized list', 'A view that tracks changes'], 1, 'Java 10; it also rejects null elements.'],
  ['m', 'Which language lets a function change the caller’s variable through a reference parameter?', ['Java', 'Python', 'C++ (int&)', 'JavaScript'], 2, 'C++ references and C# ref/out do; Java does not.'],
  ['m', 'Inside a method, `s = s.toUpperCase()` on a String parameter…', ['changes the caller’s string', 'changes only the local variable', 'throws', 'is not allowed'], 1, 'Strings are immutable and the assignment is local.'],
  ['o', `import java.util.*;

public class Main {
    static void inc(int[] a, int n) { a[0]++; n++; }
    public static void main(String[] args) {
        int[] a = {1};
        int n = 1;
        inc(a, n);
        System.out.println(a[0] + " " + n);
    }
}`, ['2 2', '2 1', '1 2', '1 1'], 1, 'The array object is shared; n is a copy.'],
  ['o', `import java.util.*;

public class Main {
    static void change(StringBuilder sb, String s) { sb.append("!"); s = s + "!"; }
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("hi");
        String s = "hi";
        change(sb, s);
        System.out.println(sb + " " + s);
    }
}`, ['hi hi', 'hi! hi!', 'hi! hi', 'hi hi!'], 2, 'StringBuilder is mutated; the String parameter is reassigned locally.'],
  ['o', `import java.util.*;

public class Main {
    static void reset(List<Integer> xs) { xs = new ArrayList<>(); xs.add(9); }
    public static void main(String[] args) {
        List<Integer> xs = new ArrayList<>(List.of(1, 2));
        reset(xs);
        System.out.println(xs);
    }
}`, ['[9]', '[1, 2]', '[]', '[1, 2, 9]'], 1, 'The new list is only referenced by the parameter.'],
  ['o', `import java.util.*;

public class Main {
    static void both(List<Integer> xs) { xs.add(3); xs = new ArrayList<>(); xs.add(4); }
    public static void main(String[] args) {
        List<Integer> xs = new ArrayList<>(List.of(1, 2));
        both(xs);
        System.out.println(xs);
    }
}`, ['[1, 2, 3]', '[4]', '[1, 2, 3, 4]', '[1, 2]'], 0, 'The add before reassignment reaches the shared list.'],
  ['o', `import java.util.*;

public class Main {
    static class Box { int v; }
    static void swap(Box a, Box b) { Box t = a; a = b; b = t; a.v = 7; }
    public static void main(String[] args) {
        Box x = new Box(), y = new Box();
        swap(x, y);
        System.out.println(x.v + " " + y.v);
    }
}`, ['7 0', '0 7', '0 0', '7 7'], 1, 'After the local swap, a points to y’s object, so y.v becomes 7.'],
  ['o', `import java.util.*;

public class Main {
    static Integer bump(Integer n) { n++; return n; }
    public static void main(String[] args) {
        Integer a = 10;
        Integer b = bump(a);
        System.out.println(a + " " + b);
    }
}`, ['11 11', '10 11', '10 10', '11 10'], 1, 'The returned value is new; a still refers to 10.'],
  ['o', `import java.util.*;

public class Main {
    static void clear(final int[] arr) { arr[0] = 0; }
    public static void main(String[] args) {
        int[] arr = {5, 6};
        clear(arr);
        System.out.println(arr[0] + arr[1]);
    }
}`, ['11', '6', '0', 'It does not compile'], 1, 'final does not stop mutation of the array; 0 + 6.'],
  ['o', `import java.util.*;

public class Main {
    record Pair(int a, int b) {}
    static Pair divmod(int x, int y) { return new Pair(x / y, x % y); }
    public static void main(String[] args) {
        Pair p = divmod(17, 5);
        System.out.println(p.a() + " " + p.b() + " " + p);
    }
}`, ['3 2 Pair[a=3, b=2]', '3 2 Pair(3, 2)', '3.4 2 Pair[a=3, b=2]', '2 3 Pair[a=2, b=3]'], 0, 'Record toString lists the components.'],
  ['o', `import java.util.*;

public class Main {
    static int calls = 0;
    static int next() { return ++calls; }
    static String show(int a, int b, int c) { return a + "" + b + c; }
    public static void main(String[] args) {
        System.out.println(show(next(), next(), next()));
    }
}`, ['123', '321', '111', '6'], 0, 'Arguments are evaluated left to right.'],
  ['o', `import java.util.*;

public class Main {
    static void rename(String[] names) { names[0] = names[0].toUpperCase(); names = new String[] {"z"}; }
    public static void main(String[] args) {
        String[] names = {"ada", "bob"};
        rename(names);
        System.out.println(names[0] + " " + names.length);
    }
}`, ['ADA 2', 'z 1', 'ada 2', 'ADA 1'], 0, 'The element change is visible; the new array is not.'],
  ['o', `import java.util.*;

public class Main {
    static void validate(String s) { Objects.requireNonNull(s, "s must not be null"); }
    public static void main(String[] args) {
        try {
            validate(null);
        } catch (NullPointerException e) {
            System.out.println(e.getMessage());
        }
    }
}`, ['null', 's must not be null', 'NullPointerException', 'Nothing'], 1, 'requireNonNull uses the given message.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        List<String> copy = List.copyOf(src);
        src.add("b");
        System.out.println(copy + " " + src);
    }
}`, ['[a] [a, b]', '[a, b] [a, b]', '[a] [a]', 'UnsupportedOperationException'], 0, 'copyOf takes a snapshot.'],
  ['t', 'Is Java pass-by-value or pass-by-reference? Justify with an example.', 'Java is always pass-by-value. Each argument is evaluated and its value copied into the parameter, a new local variable of the called method. For object types the value stored in a variable is a reference, so the method receives a copy of the reference pointing to the same object.\nConsequences: changes to the object through the parameter, such as list.add(x) or p.x = 10, are visible to the caller because there is one object. Assigning a new object to the parameter is not visible, because only the copy changes. The decisive test is swap(Point a, Point b), which cannot exchange the caller’s variables; with pass-by-reference it would.'],
  ['t', 'What is a method signature, and why does it matter?', 'The signature is the method name plus the number, types and order of its parameters. Return type, parameter names, modifiers and the throws clause are not part of it. Two methods in the same class must have different signatures, which is what makes overloading possible: parse(String) and parse(String, int) can coexist, while two parse(String) methods differing only in return type cannot.\nSignatures also decide overriding: a subclass method overrides one with the same signature (after generic erasure), with a covariant return type allowed. At the bytecode level the method descriptor includes the return type, which is why the compiler generates bridge methods for covariant returns and generics.'],
  ['t', 'Why does changing an Integer or String parameter not affect the caller?', 'Two reasons combine. First, the parameter is a copy of the caller’s reference, so assigning to it only changes the local variable. Second, Integer and String are immutable: they have no methods that change their state, so the only way to “change” them is to create a new object and assign it.\nSo n++ on an Integer parameter unboxes, adds one, boxes a new Integer and stores it in the local variable, and s = s.trim() stores a new String locally. The caller’s variable still refers to the original object. To get the new value out, return it and let the caller assign the result.'],
  ['t', 'What does a `final` parameter protect, and is it worth using?', 'final on a parameter forbids assigning a new value to that parameter inside the method. It says nothing about the object the parameter refers to: a final List can still be modified with add and remove. It has no effect on the caller and is not part of the method signature.\nWhether to use it is a style choice. Some teams mark all parameters final to catch accidental reassignment; others consider it noise and rely on linters that flag parameter reassignment. Since Java 8, lambdas and anonymous classes only require effectively final variables, so final is no longer needed for that purpose. To protect an object, use an immutable type or a defensive copy.'],
  ['t', 'How do you return multiple values from a Java method?', 'A method returns a single value, so you combine the results into one object. Since Java 16 the idiomatic choice is a record, record MinMax(int min, int max), which gives named, typed components plus equals, hashCode and toString in one line; it can even be declared locally inside a method.\nAlternatives have drawbacks: arrays and Object[] lose names and types, a Map is stringly typed, mutable holder parameters hide data flow, and library Pair classes have meaningless names. If one result may be missing use Optional, and if the operation can fail in an expected way consider a sealed result type or an exception.'],
  ['t', 'Why validate arguments at the start of public methods, and how?', 'Failing fast turns a bad argument into an immediate exception with a clear message at the call that caused it, instead of a NullPointerException or corrupt state discovered later and far away. It also documents the contract and protects class invariants.\nUse Objects.requireNonNull(x, "x") for references, throw IllegalArgumentException for bad values or ranges, IllegalStateException when the object is in the wrong state, and Objects.checkIndex for indexes. Validate in public and protected entry points; private helpers can trust validated data. Do not use assert for this, because assertions are disabled unless the JVM runs with -ea.'],
  ['t', 'What is a defensive copy and when do you need one?', 'A defensive copy is a copy of a mutable object made when it crosses an API boundary: copying an argument before storing it, and copying a field before returning it. Without it, the caller keeps a reference to the same object and can change your internal state later, bypassing validation, as with a stored java.util.Date or array.\nCopy before validating, so a concurrent caller cannot change the object between the check and the copy. Modern Java reduces the need: java.time types are immutable, List.copyOf, Set.copyOf and Map.copyOf make immutable snapshots, and record compact constructors are a natural place to apply them. Immutable inputs need no copy.'],
  ['t', 'Compare Java’s parameter passing with C++, C# and Python.', 'C++ supports pass-by-value and true pass-by-reference with int& parameters, so a function can rebind or modify the caller’s variable, and swap works. C# has ref and out parameters for the same purpose, in addition to passing references by value by default.\nJava has only pass-by-value; for objects the value is a reference, so the callee shares the object but cannot touch the caller’s variable. Python and JavaScript behave the same way for objects, a model often called call by sharing. Knowing this helps explain why swap is impossible in Java and why returning values is the idiomatic way to communicate results.'],
  ['t', 'Is it good practice for a method to modify its arguments?', 'It is sometimes necessary and widespread in the JDK: Collections.sort and Arrays.fill work in place for efficiency. But mutating arguments is a side effect that callers may not expect, especially when the argument is shared with other code or is an unmodifiable list that throws UnsupportedOperationException.\nGuidelines: make mutation obvious in the name and documentation (sort, fill, addAll), prefer returning a new object for transformations (sorted, map), accept immutable types or interfaces like Collection where you only read, and never mutate an argument you were not asked to change. Functional style with immutable data makes such reasoning easier.'],
  ['t', 'How are method arguments evaluated, and why does order matter?', 'Before a call, Java evaluates the target expression and then each argument from left to right, fully, and only then invokes the method. This is guaranteed by the specification, unlike C and C++, where argument evaluation order is unspecified.\nIt matters when arguments have side effects: show(next(), next(), next()) receives 1, 2 and 3 in that order, and f(i++, i) receives the old i and then the incremented i. Relying on this is legal but makes code harder to read; extracting side-effecting expressions into separate statements is clearer. Exceptions in an argument prevent the call and the evaluation of later arguments.'],
  ['c', 'Fix the broken updates', 'The class `Account` uses methods that try to modify their arguments. Fix it so `deposit(int balance, int amount)` returns the new balance, `addTag(java.util.List<String> tags, String tag)` adds the tag to the caller’s list (no duplicates), and `normalize(String s)` returns the trimmed lower-case string.', `class Account {
    static int deposit(int balance, int amount) {
        balance += amount;
        return 0;
    }
    static void addTag(java.util.List<String> tags, String tag) {
        tags = new java.util.ArrayList<>(tags);
        if (!tags.contains(tag)) tags.add(tag);
    }
    static String normalize(String s) {
        s.trim().toLowerCase();
        return s;
    }
}`, `checkEq(150, Account.deposit(100, 50), "deposit");
List<String> tags = new ArrayList<>(List.of("a"));
Account.addTag(tags, "b");
Account.addTag(tags, "b");
checkEq(List.of("a", "b"), tags, "tags");
checkEq("java", Account.normalize("  JaVa "), "normalize");`, `class Account {
    static int deposit(int balance, int amount) {
        return balance + amount;
    }
    static void addTag(java.util.List<String> tags, String tag) {
        if (!tags.contains(tag)) tags.add(tag);
    }
    static String normalize(String s) {
        return s.trim().toLowerCase();
    }
}`],
  ['c', 'Stats as a record', 'Write `record Stats(int min, int max, double mean)` and class `Analyzer` with `static Stats of(int[] xs)` that throws IllegalArgumentException for an empty array and NullPointerException (via Objects.requireNonNull) for null.', `record Stats(int min, int max, double mean) {}
class Analyzer {
    static Stats of(int[] xs) {
        return new Stats(0, 0, 0);
    }
}`, `Stats s = Analyzer.of(new int[] {4, -2, 10});
checkEq(-2, s.min(), "min");
checkEq(10, s.max(), "max");
checkEq(4.0, s.mean(), "mean");
boolean empty = false, nul = false;
try { Analyzer.of(new int[0]); } catch (IllegalArgumentException e) { empty = true; }
try { Analyzer.of(null); } catch (NullPointerException e) { nul = true; }
check(empty, "empty array rejected");
check(nul, "null rejected");`, `record Stats(int min, int max, double mean) {}
class Analyzer {
    static Stats of(int[] xs) {
        java.util.Objects.requireNonNull(xs, "xs");
        if (xs.length == 0) throw new IllegalArgumentException("empty");
        int lo = xs[0], hi = xs[0];
        long sum = 0;
        for (int x : xs) { lo = Math.min(lo, x); hi = Math.max(hi, x); sum += x; }
        return new Stats(lo, hi, (double) sum / xs.length);
    }
}`],
  ['c', 'Defensive copy', 'Write class `Schedule` with a constructor `Schedule(java.util.List<String> slots)` and `java.util.List<String> slots()` such that changes to the caller’s list after construction do not affect the schedule, and callers cannot modify the list returned by slots(). Reject null with NullPointerException.', `class Schedule {
    private final java.util.List<String> slots;
    Schedule(java.util.List<String> slots) {
        this.slots = slots;
    }
    java.util.List<String> slots() {
        return slots;
    }
}`, `List<String> src = new ArrayList<>(List.of("9:00", "10:00"));
Schedule s = new Schedule(src);
src.add("11:00");
checkEq(List.of("9:00", "10:00"), s.slots(), "not affected by caller");
boolean immutable = false;
try { s.slots().add("x"); } catch (UnsupportedOperationException e) { immutable = true; }
check(immutable, "returned list is unmodifiable");
boolean npe = false;
try { new Schedule(null); } catch (NullPointerException e) { npe = true; }
check(npe, "null rejected");`, `class Schedule {
    private final java.util.List<String> slots;
    Schedule(java.util.List<String> slots) {
        this.slots = java.util.List.copyOf(java.util.Objects.requireNonNull(slots, "slots"));
    }
    java.util.List<String> slots() {
        return slots;
    }
}`],
],
'overloading-resolution': [
  ['m', 'What is method overloading?', ['Redefining a superclass method in a subclass', 'A method with too many parameters', 'Calling a method recursively', 'Several methods with the same name and different parameter types'], 3, 'Overriding is the subclass redefinition.'],
  ['m', 'When is the overload to call chosen?', ['At run time from the object’s class', 'At class-loading time', 'By the JIT', 'At compile time from the static argument types'], 3, 'It is fixed in the bytecode as a method descriptor.'],
  ['m', 'Can two overloads differ only in return type?', ['Yes', 'Only if one is static', 'Only with generics', 'No'], 3, 'The signature excludes the return type.'],
  ['m', 'What is allowed in phase 1 of overload resolution?', ['Boxing', 'Varargs', 'Subtyping and widening primitive conversions', 'Narrowing'], 2, 'Boxing waits for phase 2 and varargs for phase 3.'],
  ['m', 'Why does phase 1 exclude boxing and varargs?', ['For speed', 'Because boxing is unsafe', 'It does not', 'So that code from before Java 5 keeps calling the same methods'], 3, 'Backward compatibility drove the design.'],
  ['m', 'Given `f(long)` and `f(Integer)`, what does `f(5)` call?', ['f(Integer)', 'Ambiguous', 'f(long)', 'Neither'], 2, 'Widening in phase 1 wins over boxing.'],
  ['m', 'Given `f(Object)` and `f(Long)`, what does `f(5)` call?', ['f(Long)', 'Ambiguous', 'Compile error', 'f(Object)'], 3, '5 boxes to Integer, which is an Object but not a Long.'],
  ['m', 'Given `f(int, int)` and `f(int...)`, what does `f(1, 2)` call?', ['f(int...)', 'Ambiguous', 'f(int, int)', 'Both'], 2, 'Varargs is only considered in phase 3.'],
  ['m', 'Given `f(int)` and `f(Character)`, what does `f(\'x\')` call?', ['f(Character)', 'Ambiguous', 'Compile error', 'f(int)'], 3, 'char → int widening is phase 1.'],
  ['m', 'Given `f(String)` and `f(Object)`, what does `f(null)` call?', ['f(Object)', 'Ambiguous', 'f(String)', 'NullPointerException'], 2, 'String is more specific than Object.'],
  ['m', 'Given `f(String)` and `f(Integer)`, what does `f(null)` do?', ['Calls f(String)', 'Calls f(Integer)', 'Compile error: ambiguous', 'NullPointerException'], 2, 'Neither type is more specific than the other.'],
  ['m', 'Why does `System.out.println(null)` not compile?', ['println has no Object overload', 'null cannot be printed', 'It compiles', 'println(char[]) and println(String) are equally specific'], 3, 'Cast to pick one: println((String) null).'],
  ['m', 'Given only `f(short)`, does `f(5)` compile?', ['Yes', 'No: int does not narrow to short in a call', 'Only with -source 8', 'Yes, with a warning'], 1, 'Method invocation never narrows; write f((short) 5).'],
  ['m', 'Which conversion sequence is NOT allowed in phase 2?', ['int → Integer → Object', 'Integer → int → long', 'int → long → Long', 'int → Integer → Number'], 2, 'Widening followed by boxing is not allowed.'],
  ['m', 'Given `f(int...)` and `f(Integer...)`, what does `f(1)` do?', ['Calls f(int...)', 'Calls f(Integer...)', 'Compile error: ambiguous', 'Runtime error'], 2, 'Both are phase-3 applicable and neither is more specific.'],
  ['m', 'What does `listOfIntegers.remove(1)` remove?', ['The value 1', 'The element at index 1', 'All 1s', 'Nothing'], 1, 'remove(int index) matches exactly in phase 1.'],
  ['m', 'How do you remove the value 1 from a `List<Integer>`?', ['remove(1)', 'remove(Integer.valueOf(1))', 'delete(1)', 'removeValue(1)'], 1, 'A reference argument selects remove(Object).'],
  ['m', 'With `Object x = "hi"`, which overload does `show(x)` call given `show(Object)` and `show(String)`?', ['show(String)', 'show(Object)', 'Ambiguous', 'Depends on the JVM'], 1, 'The static type of x is Object.'],
  ['m', 'What is wrong with declaring `public boolean equals(Point p)`?', ['It does not compile', 'It overloads equals(Object) instead of overriding it', 'It is slower', 'Nothing'], 1, 'Collections call equals(Object) and will not use it.'],
  ['m', 'What does Effective Java advise about overloads with the same number of parameters?', ['Always use them', 'Avoid exporting them when the parameter types are convertible to each other', 'Make them all static', 'Use varargs instead'], 1, 'Prefer distinct names such as writeInt and writeLong.'],
  ['o', `import java.util.*;

public class Main {
    static String f(double d) { return "double"; }
    static String f(Object o) { return "Object"; }
    public static void main(String[] args) {
        System.out.println(f(1) + " " + f(1.5f) + " " + f("1"));
    }
}`, ['double double Object', 'Object double Object', 'double Object Object', 'Object Object Object'], 0, 'int and float widen to double in phase 1.'],
  ['o', `import java.util.*;

public class Main {
    static String f(Integer i) { return "Integer"; }
    static String f(long l) { return "long"; }
    public static void main(String[] args) {
        int x = 3;
        Integer y = 3;
        System.out.println(f(x) + " " + f(y));
    }
}`, ['long Integer', 'Integer Integer', 'long long', 'Integer long'], 0, 'x widens in phase 1; y matches Integer exactly.'],
  ['o', `import java.util.*;

public class Main {
    static String f(Object o) { return "Object"; }
    static String f(Number n) { return "Number"; }
    public static void main(String[] args) {
        System.out.println(f(5) + " " + f("5") + " " + f(5.0));
    }
}`, ['Number Object Number', 'Object Object Object', 'Number Number Number', 'Object Object Number'], 0, 'Boxed numbers are Numbers, the most specific applicable type.'],
  ['o', `import java.util.*;

public class Main {
    static String f(int... xs) { return "varargs " + xs.length; }
    static String f(int a, int b) { return "two"; }
    public static void main(String[] args) {
        System.out.println(f(1, 2) + ", " + f(1) + ", " + f());
    }
}`, ['two, varargs 1, varargs 0', 'varargs 2, varargs 1, varargs 0', 'two, two, two', 'It does not compile'], 0, 'Fixed arity wins when it fits.'],
  ['o', `import java.util.*;

public class Main {
    static String f(char c) { return "char"; }
    static String f(int i) { return "int"; }
    public static void main(String[] args) {
        char c = 'a';
        System.out.println(f(c) + " " + f(c + 1) + " " + f((char) (c + 1)));
    }
}`, ['char int char', 'char char char', 'int int int', 'char int int'], 0, 'c + 1 is an int.'],
  ['o', `import java.util.*;

public class Main {
    static String f(String s) { return "String"; }
    static String f(Object o) { return "Object"; }
    public static void main(String[] args) {
        Object o = "text";
        String s = null;
        System.out.println(f(o) + " " + f(s) + " " + f(null));
    }
}`, ['Object String String', 'String String String', 'Object Object String', 'String Object Object'], 0, 'Static types decide: Object, String, and null picks the most specific.'],
  ['o', `List<Integer> xs = new ArrayList<>(List.of(5, 6, 7));
xs.remove(1);
xs.remove(Integer.valueOf(5));
System.out.println(xs);`, ['[7]', '[6, 7]', '[5, 7]', '[6]'], 0, 'Index 1 (6) is removed, then the value 5.'],
  ['o', `import java.util.*;

public class Main {
    static String f(long a, long b) { return "long,long"; }
    static String f(Integer a, Integer b) { return "Integer,Integer"; }
    public static void main(String[] args) {
        System.out.println(f(1, 2) + " " + f(Integer.valueOf(1), Integer.valueOf(2)));
    }
}`, ['long,long Integer,Integer', 'Integer,Integer Integer,Integer', 'long,long long,long', 'It does not compile'], 0, 'Phase 1 finds long,long for ints; Integers match exactly.'],
  ['o', `import java.util.*;

public class Main {
    static String f(Object... os) { return "Object... " + (os == null ? "null array" : os.length); }
    public static void main(String[] args) {
        System.out.println(f((Object) null));
        System.out.println(f());
    }
}`, ['Object... 1\nObject... 0', 'Object... null array\nObject... 0', 'Object... 0\nObject... 0', 'It does not compile'], 0, 'Casting to Object passes one null element; no arguments give an empty array.'],
  ['o', `import java.util.*;

public class Main {
    static String f(Object... os) { return os == null ? "null array" : "length " + os.length; }
    public static void main(String[] args) {
        System.out.println(f((Object[]) null));
    }
}`, ['length 1', 'null array', 'length 0', 'NullPointerException'], 1, 'An Object[] argument is passed as the array itself.'],
  ['o', `import java.util.*;

public class Main {
    static String f(byte b) { return "byte"; }
    static String f(int i) { return "int"; }
    public static void main(String[] args) {
        byte b = 1;
        System.out.println(f(b) + " " + f(b + b) + " " + f((byte) 3));
    }
}`, ['byte int byte', 'byte byte byte', 'int int int', 'byte int int'], 0, 'b + b promotes to int.'],
  ['o', `import java.util.*;

public class Main {
    static class Point {
        int x;
        Point(int x) { this.x = x; }
        public boolean equals(Point p) { return p != null && p.x == x; }
    }
    public static void main(String[] args) {
        Point a = new Point(1), b = new Point(1);
        System.out.println(a.equals(b) + " " + List.of(a).contains(b));
    }
}`, ['true true', 'true false', 'false false', 'It does not compile'], 1, 'contains calls equals(Object), which was overloaded, not overridden.'],
  ['t', 'Explain the three phases of overload resolution and why they exist.', 'javac first identifies methods with the right name and arity, then searches for applicable methods in phases. Phase 1 allows only identity, widening primitive conversions and subtyping. Phase 2 additionally allows boxing and unboxing. Phase 3 also considers variable-arity methods. As soon as one phase finds at least one applicable method, later phases are not considered, and the most specific method among the candidates is chosen.\nThe phases preserve the behaviour of code written before Java 5. When boxing and varargs were introduced, an old call such as f(5) with f(long) available had to keep calling f(long) even if someone added f(Integer) or f(int...). Hence widening beats boxing, and boxing beats varargs.'],
  ['t', 'What makes one overload more specific than another, and when is a call ambiguous?', 'Method m1 is more specific than m2 for a call if every parameter type of m1 can be passed to m2, informally if any arguments m1 accepts m2 would also accept. f(String) is more specific than f(Object), f(int) than f(long), and f(Integer) than f(Number). Among applicable methods in the winning phase, javac picks the unique maximally specific one.\nIf no single method is more specific than all others, the call is ambiguous and does not compile. Classic cases: f(null) with f(String) and f(Integer); f(1, 1) with f(Integer, long) and f(long, Integer); f(1) with f(int...) and f(Integer...); println(null) because of println(char[]) and println(String). A cast or a different method name resolves it.'],
  ['t', 'Contrast overloading and overriding.', 'Overloading is multiple methods with the same name but different parameter types, usually in one class. The compiler picks one at compile time from the static types of the arguments; return types may differ freely. It is sometimes called static or compile-time polymorphism.\nOverriding is a subclass providing a new implementation for a method with the same signature as an inherited one, with the same or a covariant return type and no broader checked exceptions. The JVM picks the implementation at run time from the actual class of the receiver object, dynamic dispatch. A call combines both: overload selection by static types first, then the override of that overload by the runtime class.'],
  ['t', 'Why does `List<Integer>.remove(1)` remove by index, and how do you avoid the trap?', 'List declares remove(int index) and remove(Object o). For the argument 1, an int, remove(int) is applicable in phase 1 by identity, so overload resolution never reaches phase 2, where boxing would make remove(Object) applicable. The element at index 1 is removed, not the value 1.\nThe overloads predate generics and autoboxing, so the ambiguity for humans appeared only in Java 5. To remove by value, pass a reference: list.remove(Integer.valueOf(1)) or list.remove((Integer) 1), or use removeIf(x -> x == 1). Code reviews should flag remove calls on lists of Integer, and tests should include values that differ from their indexes.'],
  ['t', 'Why can widening and boxing not be combined to convert int to Long?', 'The specification allows, in phase 2, boxing followed by widening reference conversion (int → Integer → Number → Object) and unboxing followed by widening primitive conversion (Integer → int → long). It does not allow a widening primitive conversion followed by boxing (int → long → Long), so an int argument never matches a Long parameter.\nConsequences: with only f(Long), f(5) does not compile, and you must write f(5L); with f(Object) and f(Long), f(5) picks f(Object). The restriction keeps the set of conversions small and predictable. When APIs accept boxed Long, callers usually pass long literals or variables.'],
  ['t', 'How does the static type affect which overload is called? Give an example.', 'Overload resolution uses only compile-time types. If a String is held in a variable declared as Object, a call show(x) with overloads show(Object) and show(String) calls show(Object), because the compiler only knows x is an Object. The runtime class plays no role in this choice.\nThis surprises people who expect dynamic dispatch, which applies only to overriding. A notorious example is equals(Point p) written in a Point class: it overloads equals(Object), so collections, which call equals(Object), use identity and contains returns false. To dispatch on runtime type you need overriding, instanceof or a pattern switch, or the visitor pattern for double dispatch.'],
  ['t', 'What are the risks of overloading varargs methods?', 'Varargs methods are considered only in phase 3, so a fixed-arity overload wins whenever it fits, which can make behaviour depend subtly on the number of arguments. Two varargs overloads that differ only in boxing, f(int...) and f(Integer...), are ambiguous for f(1) and f(). Passing null to f(Object...) passes a null array, not an array containing null, and javac warns about the inexact argument type.\nGeneric varargs add heap pollution warnings. Effective Java advises using overloading of varargs with care: offer fixed-arity overloads for the common small cases (as List.of does for 0–10 elements), keep a single varargs method for the rest, and avoid twin varargs overloads.'],
  ['t', 'How do lambdas interact with overload resolution?', 'An implicitly typed lambda has no type of its own; its compatibility with each candidate functional interface is checked as part of overload resolution. ExecutorService.submit(Runnable) and submit(Callable<T>) are distinguished by whether the lambda body returns a value or throws a checked exception: () -> 42 selects Callable, () -> log() with a void method selects Runnable.\nWhen several functional interfaces with the same shape are candidates, the call can become ambiguous, especially with method references to overloaded methods. Fixes are a cast to the intended interface, explicitly typed lambda parameters, or distinct method names, which is why the JDK has comparingInt, comparingLong and comparingDouble instead of overloading comparing.'],
  ['t', 'When should an API use overloading, and when different method names?', 'Overload when the methods do the same thing for different argument types and any applicable overload would be correct: Math.max, String.valueOf, PrintStream.println, StringBuilder.append. Callers then need not care which one is picked.\nUse different names when behaviour differs or when arguments could convert into several overloads with the same arity: ObjectOutputStream.writeInt and writeLong, Duration.ofSeconds and ofMillis, comparingInt and comparing. Effective Java recommends not exporting two overloads with the same number of parameters whose types are convertible. List.remove(int) versus remove(Object) is the standard example of what goes wrong.'],
  ['t', 'Walk through how javac resolves `f(5)` given `f(double)`, `f(Integer)`, `f(Object)` and `f(int...)`.', 'Phase 1 allows only widening and subtyping. The int 5 widens to double, so f(double) is applicable. f(Integer) and f(Object) would need boxing and f(int...) is variable arity, so they are not considered. Phase 1 found a candidate, so resolution stops: f(double) is called and receives 5.0.\nIf f(double) were removed, phase 2 would allow boxing: Integer matches f(Integer) exactly and f(Object) by widening reference conversion, and f(Integer) is more specific, so it wins. Only if neither existed would phase 3 consider f(int...). This shows the slogan: widening beats boxing beats varargs.'],
  ['c', 'Pick the overload', 'Write class `Printer` with overloads `static String fmt(int x)` returning "int:" + x, `static String fmt(long x)` returning "long:" + x, `static String fmt(Object x)` returning "obj:" + x, and `static String fmt(String x)` returning "str:" + x, so that the hidden calls produce the expected texts.', `class Printer {
    static String fmt(Object x) { return "obj:" + x; }
}`, `checkEq("int:5", Printer.fmt(5), "int");
checkEq("long:5", Printer.fmt(5L), "long");
checkEq("int:97", Printer.fmt('a'), "char widens to int");
checkEq("str:hi", Printer.fmt("hi"), "String");
checkEq("obj:5", Printer.fmt(Integer.valueOf(5)), "Integer");
checkEq("str:null", Printer.fmt((String) null), "null String");`, `class Printer {
    static String fmt(int x) { return "int:" + x; }
    static String fmt(long x) { return "long:" + x; }
    static String fmt(Object x) { return "obj:" + x; }
    static String fmt(String x) { return "str:" + x; }
}`],
  ['c', 'Remove values, not indexes', 'Write class `Lists` with `static void removeValue(java.util.List<Integer> xs, int value)` that removes the first occurrence of value (not the element at that index) and `static void removeAll(java.util.List<Integer> xs, int value)` that removes every occurrence.', `class Lists {
    static void removeValue(java.util.List<Integer> xs, int value) {
        xs.remove(value);
    }
    static void removeAll(java.util.List<Integer> xs, int value) {
        while (xs.contains(value)) xs.remove(value);
    }
}`, `List<Integer> a = new ArrayList<>(List.of(3, 1, 0, 1));
Lists.removeValue(a, 1);
checkEq(List.of(3, 0, 1), a, "removeValue 1");
Lists.removeValue(a, 3);
checkEq(List.of(0, 1), a, "removeValue 3");
List<Integer> b = new ArrayList<>(List.of(2, 0, 2, 2, 1));
Lists.removeAll(b, 2);
checkEq(List.of(0, 1), b, "removeAll 2");`, `class Lists {
    static void removeValue(java.util.List<Integer> xs, int value) {
        xs.remove(Integer.valueOf(value));
    }
    static void removeAll(java.util.List<Integer> xs, int value) {
        xs.removeIf(x -> x == value);
    }
}`],
  ['c', 'Override equals properly', 'Fix class `Money` so that `equals` overrides `Object.equals` (two Money objects are equal when cents are equal), `hashCode` is consistent, and collections such as List.contains and HashSet work.', `class Money {
    final long cents;
    Money(long cents) { this.cents = cents; }
    public boolean equals(Money other) {
        return other != null && other.cents == cents;
    }
}`, `Money a = new Money(500), b = new Money(500), c = new Money(1);
check(a.equals(b), "equal values");
check(!a.equals(c), "different values");
check(List.of(a).contains(b), "List.contains");
checkEq(1, new HashSet<>(List.of(a, b)).size(), "HashSet dedup");
check(!a.equals("500"), "other type");`, `class Money {
    final long cents;
    Money(long cents) { this.cents = cents; }
    @Override
    public boolean equals(Object o) {
        return o instanceof Money m && m.cents == cents;
    }
    @Override
    public int hashCode() {
        return Long.hashCode(cents);
    }
}`],
],
'varargs-recursion': [
  ['m', 'In which version were varargs introduced?', ['Java 1.4', 'Java 7', 'Java 8', 'Java 5'], 3, 'Together with generics, enums, autoboxing and for-each.'],
  ['m', 'What type does `String... names` have inside the method?', ['List<String>', 'Iterable<String>', 'Collection<String>', 'String[]'], 3, 'Varargs is an array parameter.'],
  ['m', 'Where may a varargs parameter appear?', ['Anywhere', 'Only first', 'Only last, and only one per method', 'Only in static methods'], 2, 'Otherwise the compiler could not tell where it ends.'],
  ['m', 'What does `sum()` pass for `sum(int... xs)`?', ['null', 'An array containing 0', 'It does not compile', 'An empty int[]'], 3, 'Zero arguments give an array of length 0.'],
  ['m', 'What happens when you pass an existing `int[]` to `sum(int... xs)`?', ['It is copied', 'It is wrapped in another array', 'It is passed as is', 'Compile error'], 2, 'The method can therefore modify the caller’s array.'],
  ['m', 'What does `f(null)` pass to `f(Object... xs)`?', ['An array containing null', 'An empty array', 'It does not compile', 'A null array'], 3, 'javac warns about the inexact argument type.'],
  ['m', 'What is `Arrays.asList(new int[] {1, 2, 3}).size()`?', ['3', '0', '1', 'Compile error'], 2, 'The int[] becomes a single element of a List<int[]>.'],
  ['m', 'What does `@SafeVarargs` assert?', ['The method is thread-safe', 'The array is never null', 'The method is fast', 'The method does not perform unsafe operations on its generic varargs array'], 3, 'It suppresses heap pollution warnings.'],
  ['m', 'On which methods is `@SafeVarargs` allowed?', ['Any method', 'Only abstract methods', 'Static, final and (Java 9+) private methods and constructors', 'Only interface default methods'], 2, 'Methods that cannot be overridden.'],
  ['m', 'Why do `List.of` and `EnumSet.of` have fixed-arity overloads?', ['For readability', 'Because varargs cannot be generic', 'For serialization', 'To avoid allocating a varargs array for common small calls'], 3, 'Varargs allocates an array per call.'],
  ['m', 'How do you declare a method that needs at least one int?', ['f(int... xs)', 'f(int[] xs)', 'f(int first, int... rest)', 'f(Integer... xs)'], 2, 'Then f() is a compile error instead of a runtime check.'],
  ['m', 'What are the two parts every recursive method needs?', ['A loop and a counter', 'A base case and a recursive case moving toward it', 'Two parameters', 'A static field and a lock'], 1, 'Without a reachable base case the recursion never ends.'],
  ['m', 'What does each recursive call get?', ['The same local variables as its caller', 'Its own stack frame with its own locals', 'A new thread', 'A heap object'], 1, 'That is why outer calls keep their values.'],
  ['m', 'What is thrown when the thread stack is exhausted?', ['OutOfMemoryError', 'StackOverflowError', 'StackOverflowException', 'IllegalStateException'], 1, 'It is an Error, not an Exception.'],
  ['m', 'Which JVM option sets the thread stack size?', ['-Xmx', '-Xms', '-Xss', '-XX:MaxStack'], 2, '-Xss4m, for example.'],
  ['m', 'Does HotSpot perform tail-call optimisation?', ['Yes, always', 'Yes, for static methods', 'No', 'Only with -XX:+TailCalls'], 2, 'Tail-recursive Java methods still use one frame per call.'],
  ['m', 'What is the best structure for depth-first traversal of a tree of unknown depth without recursion?', ['A HashMap', 'An explicit ArrayDeque used as a stack', 'A PriorityQueue', 'A String'], 1, 'The depth is then limited by heap, not by the stack.'],
  ['m', 'Why is naive recursive `fib(40)` slow?', ['Deep recursion', 'It recomputes the same subproblems exponentially often', 'long arithmetic is slow', 'Boxing'], 1, 'Memoisation or a bottom-up table makes it linear.'],
  ['m', 'Why is `computeIfAbsent` on one HashMap risky for recursive memoisation?', ['It is slow', 'Modifying the map inside the mapping function throws ConcurrentModificationException (Java 9+)', 'It returns null', 'It is not thread-safe'], 1, 'Use explicit get and put, or an array.'],
  ['m', 'When is recursion clearly fine in Java?', ['When depth grows linearly with input size', 'When depth is logarithmic or small and bounded', 'Never', 'Only in static methods'], 1, 'Balanced trees and merge sort recurse about log n deep.'],
  ['o', `import java.util.*;

public class Main {
    static int count(Object... xs) { return xs.length; }
    public static void main(String[] args) {
        System.out.println(count() + " " + count(1, 2) + " " + count(new Integer[] {1, 2, 3}) + " " + count(new int[] {1, 2, 3}));
    }
}`, ['0 2 3 1', '0 2 1 1', '0 2 3 3', '1 2 3 1'], 0, 'Integer[] is an Object[]; int[] is a single Object.'],
  ['o', `import java.util.*;

public class Main {
    static void zero(int... xs) { xs[0] = 0; }
    public static void main(String[] args) {
        int[] a = {5, 6};
        zero(a);
        zero(7, 8);
        System.out.println(a[0] + " " + a[1]);
    }
}`, ['0 6', '5 6', '0 0', '7 8'], 0, 'The existing array is passed as is and modified.'],
  ['o', `import java.util.*;

public class Main {
    static String f(String... s) { return s == null ? "null" : String.valueOf(s.length); }
    public static void main(String[] args) {
        System.out.println(f((String) null) + " " + f((String[]) null));
    }
}`, ['1 null', 'null null', '1 1', 'null 1'], 0, 'A null String is one element; a null String[] is the array.'],
  ['o', `import java.util.*;

public class Main {
    static int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }
    public static void main(String[] args) {
        System.out.println(f(5) + " " + f(0) + " " + f(-3));
    }
}`, ['120 1 1', '120 0 1', '120 1 -6', 'StackOverflowError'], 0, 'The base case n <= 1 also covers zero and negatives.'],
  ['o', `import java.util.*;

public class Main {
    static String rev(String s) { return s.isEmpty() ? "" : rev(s.substring(1)) + s.charAt(0); }
    public static void main(String[] args) {
        System.out.println(rev("java"));
    }
}`, ['avaj', 'java', 'ajav', 'jav'], 0, 'Each call puts the first character after the reversed rest.'],
  ['o', `import java.util.*;

public class Main {
    static int depth(int n) { return n == 0 ? 0 : 1 + depth(n / 2); }
    public static void main(String[] args) {
        System.out.println(depth(1) + " " + depth(8) + " " + depth(1_000_000));
    }
}`, ['1 4 20', '0 3 19', '1 3 20', '1 8 1000000'], 0, 'Halving gives logarithmic depth: 1, 4 and 20 calls.'],
  ['o', `import java.util.*;

public class Main {
    static int calls = 0;
    static int fib(int n) { calls++; return n < 2 ? n : fib(n - 1) + fib(n - 2); }
    public static void main(String[] args) {
        System.out.println(fib(6) + " " + calls);
    }
}`, ['8 25', '8 13', '13 25', '8 6'], 0, 'fib(6) = 8 and the naive tree has 2·fib(7) − 1 = 25 calls.'],
  ['o', `import java.util.*;

public class Main {
    static void print(int n) {
        if (n == 0) return;
        print(n - 1);
        System.out.print(n);
    }
    public static void main(String[] args) {
        print(4);
        System.out.println();
    }
}`, ['1234', '4321', '0123', '43210'], 0, 'The print runs while the stack unwinds, from the deepest call outward.'],
  ['o', `import java.util.*;

public class Main {
    static void print(int n) {
        if (n == 0) return;
        System.out.print(n);
        print(n - 1);
    }
    public static void main(String[] args) {
        print(4);
        System.out.println();
    }
}`, ['1234', '4321', '43210', '0'], 1, 'The print happens before the recursive call.'],
  ['o', `import java.util.*;

public class Main {
    static long sum(long n, long acc) { return n == 0 ? acc : sum(n - 1, acc + n); }
    public static void main(String[] args) {
        System.out.println(sum(100, 0));
    }
}`, ['5050', '4950', '100', 'StackOverflowError'], 0, 'Depth 100 is no problem; the tail call still uses 101 frames.'],
  ['o', `import java.util.*;

public class Main {
    static int g(int a, int b) { return b == 0 ? a : g(b, a % b); }
    public static void main(String[] args) {
        System.out.println(g(48, 18) + " " + g(17, 5) + " " + g(0, 9));
    }
}`, ['6 1 9', '6 1 0', '3 1 9', '18 5 9'], 0, 'This is Euclid’s gcd algorithm: gcd(48, 18) = 6, gcd(17, 5) = 1, gcd(0, 9) = 9.'],
  ['o', `import java.util.*;

public class Main {
    @SafeVarargs
    static <T> List<T> listOf(T... xs) { return List.of(xs); }
    public static void main(String[] args) {
        System.out.println(listOf("a", "b") + " " + listOf().size());
    }
}`, ['[a, b] 0', '[a, b] 1', '[[a, b]] 0', 'It does not compile'], 0, 'No arguments give an empty array and an empty list.'],
  ['t', 'How do varargs work, and what does the compiler generate?', 'A parameter declared T... xs is a variable-arity parameter; inside the method it is simply an array T[]. At each call site javac collects the trailing arguments into a newly allocated array, new T[] {a, b, c}, or an empty array when there are none, and passes it. The method is flagged ACC_VARARGS in the class file, and its descriptor takes an array.\nRules: only one varargs parameter, and it must be last. An existing array of the right type can be passed directly and is not copied, so the method can modify it. Overload resolution considers varargs methods only in its third phase, after fixed-arity matches with widening or boxing.'],
  ['t', 'Explain the traps of passing null and arrays to `Object...` parameters.', 'For f(Object... xs), passing an Object[] or any reference array subtype, such as String[], passes that array itself, so f(new String[] {"a", "b"}) sees two elements, not one. Passing null passes a null array, and xs.length throws NullPointerException; javac warns about the inexact argument. Casting, f((Object) null), passes an array with one null element.\nPrimitive arrays are not Object[]s, so f(new int[] {1, 2}) passes one element, the int[]. The same rule makes Arrays.asList(intArray) a List<int[]> of size 1 and List.of(intArray) a List<int[]>. Use Integer[] or Arrays.stream(ints).boxed().toList() instead.'],
  ['t', 'What is heap pollution and when is `@SafeVarargs` appropriate?', 'Generic varargs such as <T> void f(T... xs) cannot create a real T[] because of erasure, so the compiler creates an array of the erased type, often Object[]. If the method stores into the array or lets it escape, for example by returning it, code elsewhere can see a variable of type T[] that holds an Object[] or wrong elements, causing ClassCastException later. That is heap pollution, and javac warns at the declaration and call sites.\n@SafeVarargs (Java 7) tells the compiler the method only reads the elements and never exposes the array. It is permitted on static, final and, since Java 9, private methods and constructors, which cannot be overridden by unsafe subclasses. List.of, Arrays.asList and Stream.of carry it.'],
  ['t', 'Why does Java not optimise tail calls, and what do you do instead?', 'A tail call is a call that is the last action of a method, so its frame could be reused. Neither javac nor HotSpot performs this elimination: the JVM’s original security checks walked the stack, and debugging relies on complete stack traces, so frames are preserved. A tail-recursive method therefore still uses one frame per call and can throw StackOverflowError on deep inputs.\nInstead, convert tail recursion to a loop that updates the parameters, which is mechanical. Languages on the JVM do this automatically when asked: Kotlin’s tailrec and Scala’s @tailrec compile self-recursive tail calls into loops. For non-tail recursion over large inputs, use an explicit stack such as ArrayDeque.'],
  ['t', 'What determines how deep recursion can go in Java?', 'Each thread has a fixed stack reserved when it starts: about 1 MB by default for HotSpot on 64-bit platforms, configurable with -Xss for new threads or via the stackSize argument of the Thread constructor. Each call consumes a frame whose size depends on parameters, locals and operand stack, and on whether the method runs interpreted or JIT-compiled.\nTypical simple recursive methods manage around ten to fifty thousand levels, but the exact number varies between runs as methods get compiled, which is why code must not rely on it. When the stack is exhausted the JVM throws StackOverflowError. Algorithms whose depth grows linearly with input size should be iterative.'],
  ['t', 'How do you convert a recursive tree traversal into an iterative one?', 'Replace the implicit call stack with an explicit one. For depth-first traversal, push the root onto an ArrayDeque used as a stack, then loop while it is not empty: pop a node, process it, and push its children (right first if you want left processed first). For breadth-first traversal use the deque as a queue with offer and poll.\nThe explicit stack lives on the heap, so depth is limited by memory rather than the thread stack size, and you can add limits or progress reporting. Post-order processing needs extra state, such as a visited marker or a second stack. The recursive version remains clearer when depth is known to be small, for example balanced trees.'],
  ['t', 'Explain memoisation with Fibonacci, and the bottom-up alternative.', 'Naive recursive fib(n) calls fib(n − 1) and fib(n − 2), which recompute the same values repeatedly; the number of calls grows like 1.6ⁿ, so fib(40) makes over 330 million calls. Memoisation stores each result in an array or map the first time it is computed and returns it on later calls, so each fib(k) is computed once and the work becomes linear.\nThe bottom-up alternative fills a table from the base cases upward, f[i] = f[i − 1] + f[i − 2], or keeps only the last two values in variables, which needs no recursion at all and constant memory. This is the essence of dynamic programming. Use long or BigInteger, since fib(93) exceeds Long.MAX_VALUE.'],
  ['t', 'When should you prefer recursion over iteration?', 'Recursion fits problems that are naturally self-similar: trees and graphs, nested structures like JSON or ASTs, divide and conquer algorithms such as merge sort and quicksort, and backtracking over permutations and combinations. The recursive code mirrors the definition and is often much shorter and easier to verify.\nPrefer iteration when depth grows linearly with the input, such as traversing linked lists or summing ranges, because Java has no tail-call elimination and the stack is limited. Also prefer it in performance-critical paths, since calls have overhead. A good rule: recursion with logarithmic or small bounded depth, loops or explicit stacks otherwise.'],
  ['t', 'Why can recursive parsing of untrusted input be a security problem?', 'A recursive descent parser uses one or more stack frames per nesting level. An attacker can send a small document with extreme nesting, such as ten thousand opening brackets in JSON or nested XML elements, so parsing throws StackOverflowError. If the error is not handled, a request thread or the whole service can fail: a cheap denial-of-service attack.\nDefences: enforce a maximum nesting depth before recursing (Jackson 2.15 defaults to 1 000), use iterative parsers, limit input size, and handle errors at the request boundary. Regular expressions with nested quantifiers have a similar risk in java.util.regex, which matches some constructs recursively.'],
  ['t', 'Why should a method that needs at least one argument not be declared as `f(int... xs)`?', 'With f(int... xs) a caller can write f(), which compiles and passes an empty array, so the method must check xs.length at run time and throw, turning a mistake that could have been caught by the compiler into a runtime failure. It also forces awkward code to fetch the first element.\nDeclaring f(int first, int... rest) makes the requirement part of the signature: f() no longer compiles, the first value is a normal parameter, and the rest can be empty. Effective Java recommends this pattern, and the JDK uses it in methods like EnumSet.of(E first, E... rest).'],
  ['c', 'Varargs utilities', 'Write class `V` with `static int max(int first, int... rest)` returning the largest value, and `static String join(String sep, String... parts)` joining the parts with sep (empty string for no parts), without using String.join.', `class V {
    static int max(int first, int... rest) {
        return first;
    }
    static String join(String sep, String... parts) {
        String r = "";
        for (String p : parts) r += p + sep;
        return r;
    }
}`, `checkEq(5, V.max(5), "single");
checkEq(9, V.max(3, 9, -1, 7), "many");
checkEq(-1, V.max(-5, -1, -3), "negatives");
checkEq("a, b, c", V.join(", ", "a", "b", "c"), "join three");
checkEq("x", V.join("-", "x"), "join one");
checkEq("", V.join("-"), "join none");`, `class V {
    static int max(int first, int... rest) {
        int m = first;
        for (int x : rest) if (x > m) m = x;
        return m;
    }
    static String join(String sep, String... parts) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            if (i > 0) sb.append(sep);
            sb.append(parts[i]);
        }
        return sb.toString();
    }
}`],
  ['c', 'Recursion to iteration', 'Write class `Sum` with `static long sumTo(long n)` returning 1 + 2 + … + n for n ≥ 0 that works for n = 10 000 000 (no recursion), and `static long digitSum(long n)` returning the sum of decimal digits of a non-negative n.', `class Sum {
    static long sumTo(long n) {
        return n == 0 ? 0 : n + sumTo(n - 1);
    }
    static long digitSum(long n) {
        return n;
    }
}`, `checkEq(0L, Sum.sumTo(0), "0");
checkEq(5050L, Sum.sumTo(100), "100");
checkEq(50000005000000L, Sum.sumTo(10_000_000), "10 million");
checkEq(0L, Sum.digitSum(0), "digitSum 0");
checkEq(15L, Sum.digitSum(12345), "digitSum 12345");
checkEq(1L, Sum.digitSum(1_000_000), "digitSum 1000000");`, `class Sum {
    static long sumTo(long n) {
        long s = 0;
        for (long i = 1; i <= n; i++) s += i;
        return s;
    }
    static long digitSum(long n) {
        long s = 0;
        while (n > 0) { s += n % 10; n /= 10; }
        return s;
    }
}`],
  ['c', 'Memoised paths', 'Write class `Grid` with `static long paths(int rows, int cols)` returning the number of paths from the top-left to the bottom-right cell moving only right or down, fast enough for 30 × 30 (memoise or build a table).', `class Grid {
    static long paths(int rows, int cols) {
        return (long) rows * cols;
    }
}`, `checkEq(1L, Grid.paths(1, 1), "1x1");
checkEq(2L, Grid.paths(2, 2), "2x2");
checkEq(6L, Grid.paths(3, 3), "3x3");
checkEq(10L, Grid.paths(3, 4), "3x4");
checkEq(30067266499541040L, Grid.paths(30, 30), "30x30");`, `class Grid {
    static long paths(int rows, int cols) {
        long[][] t = new long[rows][cols];
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                t[r][c] = (r == 0 || c == 0) ? 1 : t[r - 1][c] + t[r][c - 1];
            }
        }
        return t[rows - 1][cols - 1];
    }
}`],
],
'scope-lifetime': [
  ['m', 'What is the difference between scope and lifetime?', ['None', 'Scope is for fields, lifetime for locals', 'Lifetime is decided by the compiler', 'Scope is where a name is visible; lifetime is how long the storage exists'], 3, 'Scope is compile-time, lifetime is run-time.'],
  ['m', 'Where does the scope of a variable declared inside an `if` block end?', ['At the end of the method', 'At the else', 'Never', 'At the closing brace of that block'], 3, 'A local is visible only until the end of the block that declares it.'],
  ['m', 'Which redeclaration is a compile error in Java?', ['Same name in two sibling blocks', 'A local with the same name as a field', 'A local redeclared in a nested block of the same method', 'A parameter with the same name as a field'], 2, 'Java forbids local-on-local shadowing.'],
  ['m', 'Can a lambda parameter reuse the name of a local variable in scope?', ['Yes', 'Only for primitive types', 'No', 'Only if the local is final'], 2, 'A lambda body is in the enclosing method’s scope.'],
  ['m', 'Can an anonymous class method parameter reuse the name of an enclosing local?', ['No', 'Only in static methods', 'Only with @Override', 'Yes, it introduces a new scope'], 3, 'One of the differences between anonymous classes and lambdas.'],
  ['m', 'Inside a constructor with parameter `x`, how do you reach the field `x`?', ['x', 'super.x', 'this.x', 'Main::x'], 2, 'The parameter shadows the field.'],
  ['m', 'What does `x = x;` do in a constructor with parameter x and field x?', ['Sets the field', 'Compile error', 'Throws', 'Assigns the parameter to itself; the field is unchanged'], 3, 'IDEs warn about the self-assignment.'],
  ['m', 'What does “effectively final” mean?', ['Declared final', 'A static final constant', 'Never reassigned after initialisation', 'A field of a final class'], 2, 'Since Java 8 it is enough for lambda capture.'],
  ['m', 'Why do lambdas require captured locals to be effectively final?', ['For performance', 'Because lambdas run on another thread always', 'Because locals are static', 'The lambda captures a copy, which must not disagree with the variable'], 3, 'Locals live in a frame that may be gone when the lambda runs.'],
  ['m', 'Can a lambda modify the contents of a captured `List`?', ['No', 'Only if synchronized', 'Yes: the reference is final, the object is not', 'Only for ArrayList'], 2, 'Effectively final applies to the variable.'],
  ['m', 'Why can `() -> i` not capture the counter of `for (int i = 0; i < n; i++)`?', ['i is a field', 'Lambdas cannot be created in loops', 'It can', 'i is modified by i++, so it is not effectively final'], 3, 'Copy it to a local inside the loop.'],
  ['m', 'Can a for-each loop variable be captured by a lambda?', ['No', 'Only for arrays', 'Yes, each iteration has a new effectively final variable', 'Only with var'], 2, 'Unless it is reassigned inside the body.'],
  ['m', 'After `if (!(o instanceof String s)) return;`, is `s` in scope?', ['No', 'Only in the next statement', 'Only inside an else', 'Yes, for the rest of the method'], 3, 'Flow scoping: the only way to get there is a successful match.'],
  ['m', 'In `o instanceof String s || s.isEmpty()`, is `s` usable on the right?', ['No', 'Yes', 'Only if o is not null', 'Only in Java 21'], 0, 'With || the right side runs exactly when the match failed.'],
  ['m', 'How long does a local variable live?', ['Until the program ends', 'Until the object is collected', 'Until its method’s frame is popped', 'Until the class is unloaded'], 2, 'Each call has its own set of locals.'],
  ['m', 'How long does a static field live?', ['Until the method returns', 'Until GC', 'Until the object is collected', 'As long as its class is loaded, usually the whole program'], 3, 'One copy per class.'],
  ['m', 'Why is `static User currentUser` dangerous in a web application?', ['Static fields are slow', 'All request threads share one copy, mixing users’ data', 'It cannot be assigned', 'It leaks memory only'], 1, 'Static mutable state is global state.'],
  ['m', 'Can the GC collect an object while a local variable referring to it is still in scope?', ['Never', 'Yes, if the variable is no longer used (reachability, not scope, decides)', 'Only with System.gc()', 'Only for arrays'], 1, 'Reference.reachabilityFence exists for the rare opposite need.'],
  ['m', 'Does setting a local to null at the end of a method help the GC?', ['Yes, always', 'No, liveness analysis already knows it is unused', 'Only for large arrays', 'Only in Java 8'], 1, 'It adds noise without benefit.'],
  ['m', 'Where should you declare a local variable?', ['At the top of the method', 'In the smallest scope, close to its first use', 'As a field', 'As static'], 1, 'Effective Java item 57.'],
  ['o', `int total = 0;
for (int i = 1; i <= 3; i++) {
    int sq = i * i;
    total += sq;
}
for (int i = 10; i < 11; i++) total += i;
System.out.println(total);`, ['24', '14', '15', 'It does not compile'], 0, 'Sibling loops may reuse i; 1 + 4 + 9 + 10 = 24.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    int x = 1;
    void show(int x) {
        System.out.println(x + " " + this.x);
    }
    public static void main(String[] args) {
        new Main().show(9);
    }
}`, ['9 1', '1 9', '9 9', '1 1'], 0, 'The parameter shadows the field; this.x reaches the field.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    int value;
    Main(int value) { value = value; }
    public static void main(String[] args) {
        System.out.println(new Main(42).value);
    }
}`, ['42', '0', 'It does not compile', 'null'], 1, 'The assignment targets the parameter; the field stays 0.'],
  ['o', `List<Supplier<Integer>> fs = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    int n = i;
    fs.add(() -> n * n);
}
int sum = 0;
for (Supplier<Integer> f : fs) sum += f.get();
System.out.println(sum);`, ['5', '12', '0', '27'], 0, 'Each lambda captured its own n: 0 + 1 + 4.'],
  ['o', `List<String> log = new ArrayList<>();
Runnable r = () -> log.add("x");
r.run(); r.run(); r.run();
System.out.println(log.size());`, ['0', '1', '3', 'It does not compile'], 2, 'The captured reference is final; the list is mutated three times.'],
  ['o', `int[] c = {0};
List.of(5, 6, 7).forEach(v -> c[0] += v);
System.out.println(c[0]);`, ['18', '0', '7', 'It does not compile'], 0, 'The array reference is effectively final; its element changes.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    static int counter = 0;
    int id;
    Main() { id = ++counter; }
    public static void main(String[] args) {
        Main a = new Main(), b = new Main(), c = new Main();
        System.out.println(a.id + " " + c.id + " " + counter);
    }
}`, ['1 3 3', '1 1 1', '0 2 3', '3 3 3'], 0, 'One static counter shared by all instances.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    static String check(Object o) {
        if (!(o instanceof Integer n)) return "no";
        return "int " + (n + 1);
    }
    public static void main(String[] args) {
        System.out.println(check(4) + ", " + check("4"));
    }
}`, ['int 5, no', 'int 41, no', 'no, no', 'It does not compile'], 0, 'n is in scope after the negated check.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    static Supplier<Integer> make() {
        int local = 7;
        return () -> local * 2;
    }
    public static void main(String[] args) {
        Supplier<Integer> s = make();
        System.out.println(s.get() + s.get());
    }
}`, ['14', '28', '0', 'It does not compile'], 1, 'The lambda keeps a copy of local after make() returned.'],
  ['o', `String msg = "outer";
{
    String inner = msg + "!";
    msg = inner;
}
System.out.println(msg);`, ['outer', 'outer!', 'It does not compile', 'inner'], 1, 'A block may read and assign outer locals; it just cannot redeclare them.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    interface Fn { int apply(int x); }
    public static void main(String[] args) {
        int x = 100;
        Fn f = new Fn() {
            public int apply(int x) { return x + 1; }
        };
        System.out.println(f.apply(1) + x);
    }
}`, ['102', '101', '2', 'It does not compile'], 0, 'The anonymous class parameter shadows x: apply(1) = 2, plus 100.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
    int n = 10;
    Supplier<Integer> s = () -> n;
    public static void main(String[] args) {
        Main m = new Main();
        Supplier<Integer> s = m.s;
        m.n = 20;
        System.out.println(s.get());
    }
}`, ['10', '20', '0', 'It does not compile'], 1, 'Fields are read through the captured this at call time, not copied.'],
  ['t', 'Explain the difference between scope and lifetime with examples.', 'Scope is a compile-time property of a name: the region of source code where it can be used. A local is in scope from its declaration to the end of its block; a field is in scope throughout its class (and beyond, depending on access modifiers). The compiler rejects uses outside the scope.\nLifetime is a run-time property of storage: how long the memory exists. A local lives in its method’s frame until the method returns; an instance field lives as long as its object is reachable; a static field as long as its class is loaded. The two differ: a captured local outlives its scope inside a lambda, and an object may be collected before the variable referring to it leaves scope.'],
  ['t', 'Why does Java forbid redeclaring a local variable in a nested block, unlike C?', 'In C and C++ an inner block may declare a variable with the same name as an outer one, hiding it. Readers and maintainers then easily confuse the two, and edits intended for the outer variable silently affect the inner one, or vice versa. Java’s designers chose to make this a compile error: a local or parameter cannot be redeclared anywhere in its scope, including nested blocks, loops and lambda parameters.\nThe cost is negligible because you can always choose another name, and sibling blocks may reuse names freely since the earlier variable is already out of scope. Shadowing is still allowed for fields, where this. disambiguates, and inside anonymous or local classes, which form a new scope.'],
  ['t', 'Why must variables captured by lambdas be effectively final?', 'A local variable lives in its method’s stack frame, but a lambda or anonymous class can outlive the call: it can be returned, stored in a field, or executed later on another thread. Java therefore copies the captured value into the lambda object. If the original variable could be reassigned, the copy and the variable would hold different values, and with concurrency, reads and writes would race.\nRequiring the variable to be final or effectively final, never assigned after initialisation, makes the copy indistinguishable from the variable, so the semantics stay simple. The rule concerns the variable only: a captured reference to a mutable object still allows mutation. Fields are not copied; they are accessed through the captured this.'],
  ['t', 'How do you capture a loop counter in a lambda, and why does Java make you do it?', 'A classic for loop variable changes with i++, so it is not effectively final and cannot be captured. The fix is to copy it into a new local inside the body, int n = i;, which is a fresh effectively final variable in each iteration, or to iterate with for-each or IntStream.range, whose variables are new for each element.\nJava makes this explicit because the alternative is confusing. In JavaScript with var, or in Python, closures created in a loop share one variable and all see its final value, so a list of callbacks prints 3, 3, 3. By rejecting the capture, Java forces you to state which value each lambda should see.'],
  ['t', 'What is shadowing of fields, and what bugs does it cause?', 'A local variable or parameter may have the same name as a field; inside its scope the simple name refers to the local, shadowing the field, which remains reachable as this.name or ClassName.name for statics. The constructor idiom this.x = x relies on this.\nBugs: writing x = x assigns the parameter to itself and leaves the field at its default; a local accidentally named like a field in a long method absorbs updates intended for the field; and a subclass field with the same name as a superclass field hides it, so code sees different values depending on the static type. Records, IDE warnings, distinct naming and short methods prevent them.'],
  ['t', 'Explain flow scoping of pattern variables.', 'A pattern variable introduced by instanceof (Java 16) is in scope exactly where the compiler can prove the pattern matched. In a && b, the variable from a is usable in b and in the then-branch; with ||, it is usable where the match must have failed or not at all. In if (!(o instanceof String s)) return;, s is in scope after the if statement for the rest of the block, because execution can only continue there if the match succeeded.\nThis makes guard clauses natural and removes cast-after-check boilerplate. Pattern variables cannot redeclare a local in scope but may shadow fields, and in switch statements they are scoped to their case.'],
  ['t', 'Describe the lifetimes of locals, instance fields and static fields, and a typical leak for each.', 'Locals and parameters live in a stack frame and disappear when the method returns; they rarely leak, except when captured by a long-lived lambda, which then keeps the captured values and this alive. Instance fields live inside their object, which lives while it is reachable from a GC root; a leak happens when a long-lived object, such as a singleton or an event source, keeps references to short-lived ones, for example registered listeners never removed.\nStatic fields live with their class, usually for the whole run of the program, so anything referenced from a static collection, cache or registry stays alive. The classic leak is a static Map used as a cache without eviction; another is a ThreadLocal on a pooled thread that is never cleared.'],
  ['t', 'Can an object be garbage collected while a variable referring to it is still in scope?', 'Yes. The garbage collector works on reachability at run time, and the JIT computes which local variables are still live, meaning used later. Once a variable is no longer used, the object it refers to may be considered unreachable and collected, and a Cleaner or finalizer may run, even though the variable is syntactically still in scope and the method is still running.\nUsually this is harmless and is why nulling locals is pointless. It matters when an object’s cleanup releases a resource that other code is still using, such as a native handle extracted from it. Java 9’s Reference.reachabilityFence(obj) keeps obj reachable until that point; libraries that manage native memory use it in finally blocks.'],
  ['t', 'Why is static mutable state problematic, and what are the alternatives?', 'A static field has one copy per class, shared by all instances and all threads, and lives for the life of the class loader. Mutable static state is therefore global state: tests interfere with each other, concurrent requests overwrite each other’s values (a static currentUser shows one user another’s data), and objects referenced from static collections are never collected.\nAlternatives: keep static fields to immutable constants; pass data as parameters; store state in objects whose lifetime matches it, such as request, session or application scope, managed by a dependency injection container; use ThreadLocal or ScopedValue (Java 25) for per-thread context with care; and use bounded caches with eviction instead of static maps.'],
  ['t', 'How do lambdas and anonymous classes differ in scoping?', 'A lambda body is part of the enclosing method’s scope: its parameters and locals cannot reuse names of locals in scope, and this inside a lambda refers to the enclosing instance. An anonymous class creates a new class scope: its members and method parameters may shadow enclosing locals, and this refers to the anonymous class instance itself, so the outer instance must be named Outer.this.\nBoth may capture only effectively final locals, and both access fields through a reference to the enclosing instance. A lambda that uses no instance members does not capture this at all, which avoids accidental memory retention, whereas an anonymous class in an instance method always holds a reference to the outer object.'],
  ['c', 'Fix the shadowing bugs', 'Class `Counter` has shadowing bugs. Fix it so `Counter(String name, int start)` stores both values, `add(int amount)` increases the stored count, and the static `instances` counts how many Counters were created.', `class Counter {
    static int instances;
    String name;
    int count;
    Counter(String name, int start) {
        name = name;
        int count = start;
        int instances = 0;
        instances++;
    }
    void add(int amount) {
        int count = this.count;
        count += amount;
    }
}`, `int before = Counter.instances;
Counter c = new Counter("hits", 5);
c.add(3);
checkEq("hits", c.name, "name stored");
checkEq(8, c.count, "count updated");
new Counter("x", 0);
checkEq(before + 2, Counter.instances, "instances counted");`, `class Counter {
    static int instances;
    String name;
    int count;
    Counter(String name, int start) {
        this.name = name;
        this.count = start;
        instances++;
    }
    void add(int amount) {
        count += amount;
    }
}`],
  ['c', 'Capture correctly', 'Write class `Tasks` with `static java.util.List<java.util.function.IntSupplier> multiples(int k, int n)` returning n suppliers where supplier i (0-based) returns i * k, and `static java.util.function.IntSupplier counter()` returning a supplier that returns 1, 2, 3 … on successive calls.', `class Tasks {
    static java.util.List<java.util.function.IntSupplier> multiples(int k, int n) {
        java.util.List<java.util.function.IntSupplier> out = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) out.add(() -> k);
        return out;
    }
    static java.util.function.IntSupplier counter() {
        return () -> 1;
    }
}`, `List<java.util.function.IntSupplier> m = Tasks.multiples(3, 4);
checkEq(4, m.size(), "size");
checkEq(0, m.get(0).getAsInt(), "0 * 3");
checkEq(9, m.get(3).getAsInt(), "3 * 3");
java.util.function.IntSupplier c = Tasks.counter();
checkEq(1, c.getAsInt(), "first");
checkEq(2, c.getAsInt(), "second");
checkEq(3, c.getAsInt(), "third");
checkEq(1, Tasks.counter().getAsInt(), "independent counters");`, `class Tasks {
    static java.util.List<java.util.function.IntSupplier> multiples(int k, int n) {
        java.util.List<java.util.function.IntSupplier> out = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) {
            int idx = i;
            out.add(() -> idx * k);
        }
        return out;
    }
    static java.util.function.IntSupplier counter() {
        int[] state = {0};
        return () -> ++state[0];
    }
}`],
  ['c', 'Guard with pattern scope', 'Write class `Parse` with `static int lengthOrMinusOne(Object o)` returning the length of o when it is a non-blank String and −1 otherwise, and `static int sumInts(java.util.List<?> xs)` adding all Integer elements and ignoring everything else. Use instanceof patterns.', `class Parse {
    static int lengthOrMinusOne(Object o) {
        return ((String) o).length();
    }
    static int sumInts(java.util.List<?> xs) {
        int s = 0;
        for (Object x : xs) s += (Integer) x;
        return s;
    }
}`, `checkEq(5, Parse.lengthOrMinusOne("hello"), "hello");
checkEq(-1, Parse.lengthOrMinusOne("   "), "blank");
checkEq(-1, Parse.lengthOrMinusOne(42), "Integer");
checkEq(-1, Parse.lengthOrMinusOne(null), "null");
checkEq(6, Parse.sumInts(Arrays.asList(1, "x", 2, null, 3, 4.5)), "mixed list");
checkEq(0, Parse.sumInts(List.of()), "empty");`, `class Parse {
    static int lengthOrMinusOne(Object o) {
        if (!(o instanceof String s) || s.isBlank()) return -1;
        return s.length();
    }
    static int sumInts(java.util.List<?> xs) {
        int s = 0;
        for (Object x : xs) {
            if (x instanceof Integer i) s += i;
        }
        return s;
    }
}`],
],
};
