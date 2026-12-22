import { lesson } from '../mk.js';
export default {
'coding-numbers': lesson({
  min: 26,
  learn: ['Take a number apart digit by digit and put it back together', 'Test for a prime in √n steps and list primes with a sieve', 'Recognise perfect, abundant, Armstrong, strong, automorphic and Harshad numbers', 'Compute GCD, LCM, factorial, Fibonacci and powers without the usual overflow', 'State the complexity and the edge cases of each solution before you are asked'],
  met: ['Input', 'Loop rounds', 'Result'],
  boxes: [['in', 'Input n', 'user', 'int or long?'], ['loop', 'Loop', 'gear', 'what shrinks?'], ['acc', 'Accumulator', 'cut', 'sum, product, reverse'], ['out', 'Answer', 'check', 'true, false, a number']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE OF THE LOOP', c: ['n = 1234', 'digit = –', 'acc = 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why interviewers still ask for prime numbers',
      p: ['“Check whether a number is a palindrome.” The task takes five lines, and that is the point: in ten minutes the interviewer sees whether you clarify the input, choose the right type, think of 0 and negative numbers, and can say how long the loop runs. Service companies in particular open almost every Java interview with two or three of these problems.',
        'There are about twenty of them, but only **four techniques**: the digit loop (`% 10` and `/ 10`), the divisor loop up to √n, Euclid’s algorithm, and repeated multiplication with an eye on overflow. Learn the techniques, and a name such as “automorphic” becomes a definition you ask for, not a program you have to remember.'],
      c: ['key', 'Four techniques cover all the number questions. The names are only definitions.'], on: ['in'], note: 'clarify → type and range → loop → edge cases (0, 1, negative, MAX_VALUE) → complexity', m: ['n', '?', '?'] },
    { tag: 'THEORY', n: 'Digit loop', h: '`% 10` reads the last digit, `/ 10` removes it',
      p: ['In base 10 the remainder after dividing by 10 is the last digit, and integer division by 10 drops it. Repeating both until the number is 0 visits all digits **from right to left**. A number with d digits needs d rounds, so the loop is O(log n), not O(n). An `int` has at most 10 digits.',
        'Two edge cases decide whether the loop is right. For `n = 0` a `while (n > 0)` loop does not run at all, so a digit *count* returns 0 instead of 1: use `do … while`. For negative numbers `-123 % 10` is `-3`, because in Java the remainder takes the sign of the dividend. Take `Math.abs` first, and widen to `long`, since `Math.abs(Integer.MIN_VALUE)` stays negative.'],
      c: ['warn', '`-123 % 10` is -3 in Java, not 7 and not 3.'], on: ['loop', 'acc'], o: { mem: { c: ['n = 1234 → 123 → 12 → 1 → 0', 'digit = 4, 3, 2, 1', 'sum = 4, 7, 9, 10'], hl: [1] } }, f: [['in', 'loop', 'data', 'n'], ['loop', 'acc', 'good', 'n % 10']], note: 'do { sum += n % 10; n /= 10; } while (n != 0);', m: ['1234', '4', '10'] },
    { tag: 'CASE', n: 'Reverse', h: 'Reverse and palindrome',
      p: ['To reverse a number, push each digit into the accumulator from the right: `rev = rev * 10 + n % 10`. For 1234 it holds 4, 43, 432, 4321. A number is a **palindrome** if it equals its reverse, so keep a copy of the original: the loop destroys `n`, and comparing with the emptied variable is the most frequent mistake in this task.',
        'The follow-up is overflow: the reverse of 1 999 999 999 does not fit into an `int`. Either use a `long`, or reverse only **half** of the digits: stop as soon as `rev >= n`. Then compare `n == rev` (even length) or `n == rev / 10` (odd length, middle digit dropped). Negative numbers and numbers that end in 0, except 0 itself, are never palindromes.'],
      c: ['tip', 'Reversing half the digits cannot overflow, and it is the answer that gets a nod.'], on: ['acc', 'out'], o: { mem: { c: ['n = 12321', 'n = 123, rev = 12', 'n = 12, rev = 123', '12 == 123 / 10 ✓'], hl: [3] } }, note: 'while (n > rev) { rev = rev * 10 + n % 10; n /= 10; }   return n == rev || n == rev / 10;', m: ['12321', '3', 'true'] },
    { tag: 'THEORY', n: 'Prime test', h: 'Prime: only test up to the square root',
      p: ['A prime has exactly two divisors, 1 and itself; so 0, 1 and negative numbers are not prime and 2 is the only even one. If n = a · b, the smaller factor is at most √n. If you find no divisor up to there, there is none. For n = 1 000 003 that means 1000 candidates instead of a million: O(√n).',
        'Write the condition as `i <= n / i` rather than `i * i <= n`. Near `Integer.MAX_VALUE` the product `i * i` overflows and becomes negative: the condition stays true and the loop goes on with wrong values. `Math.sqrt` in the loop header is correct for `int`, but is computed again and again. After handling 2 you can step by 2, and this halves the work; the complexity stays O(√n).'],
      c: ['key', 'Divisors come in pairs (a, n / a). The smaller one is never above √n.'], on: ['loop'], o: { mem: { c: ['36 = 1·36', '2·18', '3·12', '4·9', '6·6', '9·4 (again)'], hl: [4] } }, note: 'if (n < 2) return false;   for (int i = 2; i <= n / i; i++) if (n % i == 0) return false;   return true;', m: ['1 000 003', '≈ 1000', 'prime'] },
    { tag: 'SOLUTION', n: 'Sieve', h: 'All primes up to n: the sieve of Eratosthenes',
      p: ['If the question is “print the primes up to n”, testing each number alone costs O(n√n). The **sieve** turns the idea round: assume that everything is prime, then take each prime p and cross out its multiples. Start at `p * p`, since smaller multiples were already crossed out by smaller primes. The outer loop can stop at √n.',
        'The cost is O(n log log n), practically linear, with n + 1 booleans of memory. Up to 10 million that takes some tens of milliseconds and 10 MB; a `BitSet` needs an eighth of that. The inner index `p * p` can overflow for large n, so the `long` or the bound `p <= n / p` matters here as well. Say when you would use which: single number → trial division, a range → sieve.'],
      c: ['key', 'One number: trial division. Many numbers: a sieve.'], on: ['loop', 'out'], o: { mem: { c: ['2', '3', '4̶', '5', '6̶', '7', '8̶', '9̶', '10', '11'], hl: [0, 1, 3, 5, 9] } }, note: 'for (int m = p * p; m <= n; m += p) composite[m] = true;', m: ['up to 30', '2, 3, 5', '10 primes'] },
    { tag: 'CASE', n: 'Divisor sum', h: 'Perfect, abundant, deficient: compare the divisor sum',
      p: ['All three compare n with the sum of its **proper** divisors (without n itself). Equal: *perfect*, such as 6 = 1 + 2 + 3 and 28. Larger: *abundant*, such as 12 with 1 + 2 + 3 + 4 + 6 = 16. Smaller: *deficient*, such as 8 with 7. One method `divisorSum(n)` answers three interview questions.',
        'The simple loop runs to n / 2. With pairs it is enough to go to √n: for each divisor i add both i and n / i. Two traps: for a square number i equals n / i and must be added only once, and n itself must not be counted. Start with sum = 1 and i = 2, and treat n = 1 separately, because its proper divisor sum is 0. So 1 is deficient, not perfect.'],
      c: ['warn', 'For square numbers the pair (i, n / i) is the same divisor. Add it once.'], on: ['acc'], o: { mem: { c: ['28: start 1', 'i = 2 → 2 + 14 = 17', 'i = 4 → 4 + 7 = 28'], hl: [2] } }, note: 'if (n % i == 0) { sum += i; if (i != n / i) sum += n / i; }', m: ['28', '4', 'perfect'] },
    { tag: 'CASE', n: 'Digit powers', h: 'Armstrong and strong: sums over digits',
      p: ['An **Armstrong** number equals the sum of its digits, each raised to the *number of digits*: 153 = 1³ + 5³ + 3³ and 9474 = 9⁴ + 4⁴ + 7⁴ + 4⁴. Many solutions hard-code the exponent 3 and fail for four digits, so ask for the definition. A **strong** number equals the sum of the *factorials* of its digits: 145 = 1! + 4! + 5!.',
        'Do not use `Math.pow` here. It returns a `double`, and `sum += Math.pow(d, 3)` compiles with an `int` sum only because `+=` hides a narrowing cast. A small integer power method is exact. For strong numbers there are only ten possible digits: compute 0! to 9! once in an array and look them up. The only strong numbers at all are 1, 2, 145 and 40585.'],
      c: ['tip', 'The exponent of an Armstrong number is the digit count, not always 3.'], on: ['loop', 'acc'], o: { mem: { c: ['9⁴ = 6561', '4⁴ = 256', '7⁴ = 2401', '4⁴ = 256', 'Σ = 9474 ✓'], hl: [4] } }, note: 'static final int[] FACT = {1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880};', m: ['9474', '4', 'Armstrong'] },
    { tag: 'CASE', n: 'Automorphic', h: 'Automorphic and Harshad: one line each',
      p: ['A number is **automorphic** if its square ends with the number itself: 5² = 2**5**, 76² = 57**76**, 376² = 141**376**. “Ends with” is a remainder: with d digits the last d digits of the square are `square % 10^d`. The square of an `int` needs a `long`, so write `(long) n * n`; the cast must come before the multiplication.',
        'A **Harshad** (or Niven) number is divisible by its digit sum: 18 is divisible by 9, 21 by 3. That is the digit loop plus one `%`. For 0 the digit sum is 0 and the remainder operator throws an `ArithmeticException`, so guard it. These names often come up in lists; if you do not know one, asking for the definition is normal and costs you nothing.'],
      c: ['key', 'The last d digits of x are `x % 10^d`. No strings needed.'], on: ['acc', 'out'], o: { mem: { c: ['76 · 76 = 5776', '5776 % 100 = 76', '76 == 76 ✓'], hl: [1] } }, note: 'long sq = (long) n * n;   // not (long) (n * n): that overflows first', m: ['76', '2', 'automorphic'] },
    { tag: 'THEORY', n: 'Euclid', h: 'GCD and LCM with Euclid’s algorithm',
      p: ['The greatest common divisor of a and b is also the gcd of b and a % b: whatever divides both, divides the remainder as well. So replace (a, b) by (b, a % b) until b is 0; then a is the answer. The remainder at least halves every two rounds, so the cost is O(log min(a, b)). The worst inputs are two neighbouring Fibonacci numbers.',
        'If a < b the first round simply swaps them, so no check is needed. The **least common multiple** follows from `a * b = gcd * lcm`. Compute `a / gcd * b`, in this order: dividing first keeps the intermediate result small, while `a * b / gcd` can overflow even when the LCM itself fits. For several numbers fold: gcd(gcd(a, b), c).'],
      c: ['tip', 'Divide first, multiply second: `a / gcd(a, b) * b`.'], on: ['loop', 'out'], o: { mem: { c: ['(48, 36)', '(36, 12)', '(12, 0)', 'gcd = 12', 'lcm = 48 / 12 · 36 = 144'], hl: [3, 4] } }, note: 'static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }', m: ['48, 36', '2', '12 and 144'] },
    { tag: 'PROBLEM', n: 'Factorial', h: 'Factorial: correct code, wrong result',
      p: ['`int` holds 12! = 479 001 600. 13! no longer fits, and Java reports nothing: the result is 1 932 053 504, a plausible number that is simply wrong. `long` reaches 20!, and 21! is negative. So ask about the range first. For anything above that use `BigInteger`, or `Math.multiplyExact`, which throws an `ArithmeticException` instead of continuing silently.',
        'Recursion looks elegant but brings no advantage: it needs n stack frames where a loop needs one variable. Popular follow-up: *how many zeros does 100! end with?* Do not compute it. Each trailing zero is a factor 2 · 5, and fives are the scarce ones: 100/5 + 100/25 = 20 + 4 = **24**. The loop `n /= 5; count += n` is O(log n).'],
      c: ['warn', '12! is the last factorial in an `int`, 20! the last in a `long`.'], bad: ['acc'], o: { mem: { c: ['12! = 479001600', '13! = 1932053504 ✗', '20! = 2432902008176640000', '21! < 0 ✗'], hl: [1, 3] } }, note: 'r = Math.multiplyExact(r, i);   // ArithmeticException: long overflow', m: ['13', '13', 'overflow'] },
    { tag: 'TRADE-OFF', n: 'Fibonacci', h: 'Fibonacci: three solutions with very different costs',
      p: ['The direct recursion `fib(n - 1) + fib(n - 2)` computes the same values again and again: fib(30) already takes 2.7 million calls, and each step multiplies that by about 1.6. **Memoisation** in an array makes it O(n) time and O(n) memory. The **loop** with two variables needs O(n) time and O(1) memory, and it is the solution to write.',
        'Define the start: F(0) = 0, F(1) = 1. In `int` the last correct value is F(46), in `long` F(92). If the interviewer asks for the first n numbers, print them while computing instead of calling `fib(i)` in a loop. The question behind the question is dynamic programming: overlapping subproblems, solved once.'],
      c: ['key', 'Say it in one sentence: exponential recursion, linear memo, linear loop with constant memory.'], on: ['loop'], o: { mem: { c: ['a = 0, b = 1', '1, 1', '1, 2', '2, 3', '3, 5', '5, 8'], hl: [5] } }, note: 'for (int i = 0; i < n; i++) { long next = a + b; a = b; b = next; }   return a;', m: ['10', '10', '55'] },
    { tag: 'SOLUTION', n: 'Power', h: 'Power: square and halve',
      p: ['A loop computes xⁿ in n multiplications. **Fast exponentiation** needs about log₂ n: x¹⁰ = (x²)⁵ = x² · (x⁴)². Look at the lowest bit of n: if it is 1, multiply the result by the current base. Then square the base and shift n. For n = 1 000 000 that is 20 rounds instead of a million.',
        'Edge cases: x⁰ is 1, including 0⁰ by the convention of `Math.pow`. For a negative exponent use 1 / x and -n, but `-Integer.MIN_VALUE` is still negative: copy n into a `long` first. If the task asks for “xⁿ mod m”, reduce after every multiplication, with `long` intermediates. `BigInteger.modPow` does the same, and RSA depends on it.'],
      c: ['tip', 'Copy the exponent into a `long` before you negate it.'], on: ['loop', 'acc'], o: { mem: { c: ['n = 1010₂', 'bit 0: skip, x²', 'bit 1: r = x²', 'bit 0: skip', 'bit 1: r = x² · x⁸'], hl: [2, 4] } }, note: 'while (n > 0) { if ((n & 1) == 1) r *= x; x *= x; n >>= 1; }', m: ['2¹⁰', '4', '1024'] },
    { tag: 'INTERVIEW', n: 'Presenting', h: 'How to present the solution',
      p: ['Speak in this order: repeat the definition with an example, name the range and the type, name the technique and its complexity, write the code, then **test it by hand** with a normal case, 0, 1, a negative number and a large one. Two minutes of that weigh more than a clever trick. Put the logic into a method that returns a value; printing belongs in `main`.',
        'Expect the follow-ups: “Without converting to a String?” (digit loop), “All such numbers up to 10 000?” (call your method in a loop), “With streams?” (`IntStream.rangeClosed(1, n).filter(Main::isPrime)`), “And for very large numbers?” (`BigInteger`, `isProbablePrime`). If your check is its own method, every one of them is a one-line change.'],
      c: ['key', 'A method that returns a value makes every follow-up question easy.'], on: ['in', 'loop', 'acc', 'out'], f: [['in', 'loop', 'data', ''], ['loop', 'acc', 'data', ''], ['acc', 'out', 'good', 'return']], note: 'IntStream.rangeClosed(1, 10_000).filter(Main::isArmstrong).forEach(System.out::println);', m: ['any', 'say it', 'return it'] },
    { tag: 'RECAP', n: 'Rules', h: 'All number questions on one page',
      p: ['Before the interview, write each of these methods once from an empty file, without looking. If you manage a method in under four minutes including the edge cases, it is ready.',
        'The table shows the technique behind each name. The last column is the detail that separates a correct solution from one that only passes the example.'],
      table: [['Question', 'Technique', 'Cost', 'Detail'], ['Digit sum, count, reverse', '`% 10`, `/ 10`', 'O(log n)', '0 and negatives'], ['Palindrome', 'reverse half', 'O(log n)', 'keep the original'], ['Prime', 'divisors to √n', 'O(√n)', '`i <= n / i`, n < 2'], ['Primes up to n', 'sieve', 'O(n log log n)', 'start at p²'], ['Perfect, abundant', 'divisor pairs', 'O(√n)', 'squares, n = 1'], ['Armstrong, strong', 'digit loop', 'O(log n)', 'exponent = digit count'], ['GCD, LCM', 'Euclid', 'O(log n)', 'divide first'], ['Factorial, Fibonacci', 'loop', 'O(n)', '20! and F(92) in `long`'], ['Power', 'square and halve', 'O(log n)', 'negate as `long`']],
      c: ['key', 'Technique, type, edge cases, complexity: say all four.'], on: ['out'], note: 'digits · divisors · Euclid · repeated multiplication', m: ['4 techniques', '–', '20 questions'] },
  ],
  code: { title: 'JAVA', name: 'NumberChecks.java', note: 'The digit and divisor questions, each as a method that returns a value.', noviz: true, src: `import java.util.function.IntPredicate;
import java.util.stream.*;

public class NumberChecks {
    static boolean isPalindrome(int n) {
        if (n < 0 || (n % 10 == 0 && n != 0)) return false;
        int rev = 0;
        while (n > rev) { rev = rev * 10 + n % 10; n /= 10; }   // only half of the digits: no overflow
        return n == rev || n == rev / 10;
    }
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i <= n / i; i++) if (n % i == 0) return false;
        return true;
    }
    static int divisorSum(int n) {                               // proper divisors, in pairs
        if (n < 2) return 0;
        int sum = 1;
        for (int i = 2; i <= n / i; i++)
            if (n % i == 0) { sum += i; if (i != n / i) sum += n / i; }
        return sum;
    }
    static int digitSum(int n) { int s = 0; for (; n != 0; n /= 10) s += n % 10; return s; }

    static boolean isArmstrong(int n) {
        int digits = String.valueOf(n).length();
        long sum = 0;
        for (int r = n; r > 0; r /= 10) { long p = 1; for (int i = 0; i < digits; i++) p *= r % 10; sum += p; }
        return sum == n;
    }
    static final int[] FACT = {1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880};
    static boolean isStrong(int n) { int s = 0; for (int r = n; r > 0; r /= 10) s += FACT[r % 10]; return s == n; }

    static boolean isAutomorphic(int n) {
        long mod = 1;
        while (mod <= n) mod *= 10;
        return (long) n * n % mod == n;
    }
    static boolean isHarshad(int n) { return n > 0 && n % digitSum(n) == 0; }

    static void list(String name, int from, int to, IntPredicate p) {
        System.out.println(name + IntStream.rangeClosed(from, to).filter(p).boxed().toList());
    }
    public static void main(String[] args) {
        list("palindromes 100-200  ", 100, 200, NumberChecks::isPalindrome);
        list("primes up to 40      ", 1, 40, NumberChecks::isPrime);
        list("perfect to 10000     ", 1, 10_000, n -> divisorSum(n) == n && n > 0);
        list("abundant to 40       ", 1, 40, n -> divisorSum(n) > n);
        list("Armstrong 10-10000   ", 10, 10_000, NumberChecks::isArmstrong);
        list("strong to 50000      ", 1, 50_000, NumberChecks::isStrong);
        list("automorphic to 10000 ", 1, 10_000, NumberChecks::isAutomorphic);
        list("Harshad 10-50        ", 10, 50, NumberChecks::isHarshad);
    }
}
`, out: `palindromes 100-200  [101, 111, 121, 131, 141, 151, 161, 171, 181, 191]
primes up to 40      [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]
perfect to 10000     [6, 28, 496, 8128]
abundant to 40       [12, 18, 20, 24, 30, 36, 40]
Armstrong 10-10000   [153, 370, 371, 407, 1634, 8208, 9474]
strong to 50000      [1, 2, 145, 40585]
automorphic to 10000 [1, 5, 6, 25, 76, 376, 625, 9376]
Harshad 10-50        [10, 12, 18, 20, 21, 24, 27, 30, 36, 40, 42, 45, 48, 50]` },
  codes: [{ title: 'JAVA', name: 'EuclidAndPower.java', note: 'GCD, LCM, fast power, trailing zeros. Good to step through in the visualizer.', src: `public class EuclidAndPower {
    static long gcd(long a, long b) {
        while (b != 0) {
            System.out.println("  (" + a + ", " + b + ")");
            long r = a % b;
            a = b;
            b = r;
        }
        return a;
    }
    static long lcm(long a, long b) { return a / gcd(a, b) * b; }        // divide first

    static double power(double x, int exp) {
        long n = exp;                                                    // -MIN_VALUE needs a long
        if (n < 0) { x = 1 / x; n = -n; }
        double r = 1;
        while (n > 0) {
            if ((n & 1) == 1) r *= x;
            x *= x;
            n >>= 1;
        }
        return r;
    }
    static int trailingZeros(int n) { int c = 0; while (n > 0) { n /= 5; c += n; } return c; }

    public static void main(String[] args) {
        System.out.println("gcd = " + gcd(48, 36));
        System.out.println("lcm = " + lcm(21, 6));
        System.out.println(power(2, 10) + " " + power(2, -2) + " " + power(1, Integer.MIN_VALUE));
        System.out.println("100! ends with " + trailingZeros(100) + " zeros");
    }
}
`, out: `  (48, 36)
  (36, 12)
gcd = 12
  (21, 6)
  (6, 3)
lcm = 42
1024.0 0.25 1.0
100! ends with 24 zeros` }, { title: 'JAVA', name: 'Overflow.java', note: 'Where factorial and Fibonacci break, and how to notice it.', src: `import java.math.BigInteger;

public class Overflow {
    static int factInt(int n) { int r = 1; for (int i = 2; i <= n; i++) r *= i; return r; }
    static long factLong(int n) { long r = 1; for (int i = 2; i <= n; i++) r = Math.multiplyExact(r, i); return r; }
    static BigInteger factBig(int n) {
        BigInteger r = BigInteger.ONE;
        for (int i = 2; i <= n; i++) r = r.multiply(BigInteger.valueOf(i));
        return r;
    }
    static long fib(int n) {
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) { long next = a + b; a = b; b = next; }
        return a;
    }
    public static void main(String[] args) {
        System.out.println("12! int  " + factInt(12));
        System.out.println("13! int  " + factInt(13) + "   wrong, and no error");
        System.out.println("20! long " + factLong(20));
        try { factLong(21); } catch (ArithmeticException e) { System.out.println("21! long " + e.getMessage()); }
        System.out.println("25! big  " + factBig(25));
        System.out.println("F(10) = " + fib(10) + ", F(46) = " + fib(46) + ", F(47) as int = " + (int) fib(47));
    }
}
`, out: `12! int  479001600
13! int  1932053504   wrong, and no error
20! long 2432902008176640000
21! long long overflow
25! big  15511210043330985984000000
F(10) = 55, F(46) = 1836311903, F(47) as int = -1323752223` }],
  quiz: [['Why is it enough to test divisors up to √n?', ['Larger numbers cannot be divisors', 'Every divisor above √n has a partner below it', 'The JVM stops there'], 1, 'n = a · b: both factors cannot be larger than √n.'], ['What is `-7 % 10` in Java?', ['3', '7', '-7'], 2, 'The remainder takes the sign of the dividend. Math.floorMod(-7, 10) is 3.'], ['Which is the largest factorial that fits into a `long`?', ['12!', '20!', '25!'], 1, '21! overflows; 12! is the limit of int.']],
  cheat: ['Digits: `n % 10` reads, `n / 10` removes; `do … while` so that 0 has one digit.', 'Reverse: `rev = rev * 10 + n % 10`; keep the original for the comparison.', 'Prime: n ≥ 2, `for (i = 2; i <= n / i; i++)`; range of numbers → sieve from p².', 'Perfect = divisor sum, abundant > n, deficient < n; 1 is deficient.', 'Armstrong: exponent = number of digits. Strong: factorials of the digits.', 'gcd(a, b) = gcd(b, a % b); lcm = a / gcd * b.', '12! int, 20! long; F(46) int, F(92) long; then `BigInteger`.', 'Fast power: multiply on a 1 bit, square, shift; O(log n).'],
}),
'coding-number-systems': lesson({
  min: 24,
  learn: ['Convert between binary, octal, decimal and hexadecimal by hand and in code', 'Explain why remainders come out backwards and how Horner’s scheme avoids powers', 'Handle zero, negative numbers, invalid digits and overflow', 'Know the library methods and their traps', 'Turn a number into words, in the international and the Indian system', 'Convert Roman numerals in both directions'],
  met: ['Input', 'Base', 'Result'],
  boxes: [['val', 'Value (int)', 'chip', '32 bits, no base'], ['conv', 'Conversion', 'gear', '% base, / base'], ['text', 'Text', 'book', '“1101”, “D”, “thirteen”'], ['check', 'Validation', 'shield', 'digits, range']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DIGITS', c: ['8', '4', '2', '1'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'An `int` has no base, only its text has one',
      p: ['“Convert a decimal number to binary.” The sentence hides a misunderstanding. An `int` is 32 bits in memory and is neither decimal nor binary. The **base** appears only when the value is written as text: `13`, `1101`, `15` (octal) and `D` are four spellings of one value. So every conversion task is really *value → text* or *text → value*.',
        'That gives the structure of all solutions: two methods are enough. `toText(value, base)` and `toValue(text, base)`. Binary to hexadecimal is then one after the other. Many candidates write six methods for six directions and return an `int` that merely *looks* binary (1101 as a decimal number). It overflows after ten digits.'],
      c: ['key', 'Value → text and text → value: two methods cover every pair of bases.'], on: ['val', 'text'], f: [['val', 'conv', 'data', ''], ['conv', 'text', 'good', '']], note: '13 == 0b1101 == 015 == 0xD   // true: four literals, one value', m: ['13', '2, 8, 10, 16', 'one value'] },
    { tag: 'THEORY', n: 'Place value', h: 'Every position is worth the base times more',
      p: ['In base b the digit at position i (from the right, starting at 0) counts bⁱ. So `1101` in base 2 is 1·8 + 1·4 + 0·2 + 1·1 = 13, and `2F` in base 16 is 2·16 + 15 = 47. A base b has the digits 0 to b − 1; above 9, letters follow. Java supports base 2 to 36, which is ten digits plus 26 letters.',
        'How many digits does a value need? About log_b(n) + 1: a million has 7 decimal, 20 binary and 5 hexadecimal digits. In Java source, `0b` starts a binary, `0x` a hexadecimal and a leading `0` an **octal** literal. The last one is a trap: `int zip = 0123;` is 83, and `089` does not compile, because octal has no 8 or 9.'],
      c: ['warn', 'A leading zero makes a Java literal octal: `010` is eight.'], on: ['text'], o: { mem: { c: ['1 · 8', '1 · 4', '0 · 2', '1 · 1'], hl: [0, 1, 3] } }, note: '1101₂ = 8 + 4 + 0 + 1 = 13', m: ['1101', '2', '13'] },
    { tag: 'SOLUTION', n: 'Value → text', h: 'Divide by the base and collect the remainders',
      p: ['It is the digit loop of the last lesson with a different divisor: `n % base` is the last digit, `n / base` drops it. The digits therefore arrive **from right to left**. Append them to a `StringBuilder` and call `reverse()` at the end. `insert(0, …)` also works but shifts all characters every time, O(d²) instead of O(d).',
        'For digits above 9 look the character up: `"0123456789ABCDEF".charAt(d)`. This is shorter and safer than `(char) (\'A\' + d - 10)`. The edge case is 0: a `while (n > 0)` loop returns an empty string. Handle it first, or use `do … while`. An interviewer who sees that you think of 0 unprompted usually moves on to the next question.'],
      c: ['tip', 'Append and reverse. `insert(0, …)` is quadratic.'], on: ['conv', 'text'], o: { mem: { c: ['13 / 2 = 6 r 1', '6 / 2 = 3 r 0', '3 / 2 = 1 r 1', '1 / 2 = 0 r 1', '↑ read upwards: 1101'], hl: [4] } }, note: 'do { sb.append("0123456789ABCDEF".charAt(n % base)); n /= base; } while (n > 0);  sb.reverse();', m: ['13', '2', '1101'] },
    { tag: 'SOLUTION', n: 'Text → value', h: 'Horner’s scheme: multiply by the base, add the digit',
      p: ['The school method adds digit · baseⁱ and needs powers, often with `Math.pow` and `double`. **Horner’s scheme** goes from left to right without powers: `value = value * base + digit`. For `1101`: 1, 3, 6, 13. This is how `Integer.parseInt` works too, and it is the same step as the reversal of a number.',
        '`Character.digit(c, base)` returns the value of a character and **-1** if it is not a valid digit in that base. So it validates at the same time, and it accepts upper and lower case. With `c - \'0\'` alone, `2` in a “binary” number would be calculated without complaint: “102” would become 6. If you accept text from outside, an invalid digit must lead to an exception.'],
      c: ['key', '`value = value * base + digit`: no powers, one pass, O(d).'], on: ['conv', 'val', 'check'], o: { mem: { c: ['0 · 2 + 1 = 1', '1 · 2 + 1 = 3', '3 · 2 + 0 = 6', '6 · 2 + 1 = 13'], hl: [3] } }, note: 'int d = Character.digit(c, base);   if (d < 0) throw new NumberFormatException("bad digit " + c);', m: ['“1101”', '2', '13'] },
    { tag: 'THEORY', n: 'Grouping', h: 'Binary to octal and hex: group the bits',
      p: ['8 = 2³ and 16 = 2⁴, so one octal digit is exactly 3 bits and one hexadecimal digit exactly 4. You can convert without calculating: group **from the right** and translate each group. `101111` → `10 1111` → `2F`, and → `101 111` → `57` in octal. Between octal and hexadecimal go through binary.',
        'In code this becomes masks and shifts: `n & 15` is the last hex digit, `n >>> 4` removes it. For a power of two that equals `% 16` and `/ 16`, but it also works for negative numbers. That is why colours, addresses, hashes and Unicode code points are written in hex: two digits are always one byte. Decimal has no such grouping, since 10 is not a power of two.'],
      c: ['tip', 'Group from the right and pad the leftmost group with zeros.'], on: ['conv'], o: { mem: { c: ['0010', '1111', '→ 2', '→ F'], hl: [2, 3] } }, note: 'n & 15 → last hex digit      n >>> 4 → the rest', m: ['101111', '2 → 16', '2F'] },
    { tag: 'PROBLEM', n: 'Negative', h: 'Negative numbers: sign or two’s complement?',
      p: ['`-13 % 2` is `-1`, so the naive loop produces an index error or nothing at all. First ask what is wanted. **Mathematical** notation with a sign: `Integer.toString(-13, 2)` gives `-1101`. **Bit pattern** in two’s complement: `Integer.toBinaryString(-13)` gives 32 digits, beginning with 28 ones. Both are correct answers to different questions.',
        'For the bit pattern use `n & 1` and `n >>> 1`. The unsigned shift fills with zeros and ends after at most 32 rounds; with `>>` a negative number never becomes 0, and the loop runs forever. For the version with a sign, calculate with a `long`, because `-Integer.MIN_VALUE` does not fit into an `int`. The way back from a bit pattern is `Integer.parseUnsignedInt(text, 2)`.'],
      c: ['warn', '`>>` keeps the sign: `while (n != 0) n >>= 1` never ends for negative numbers.'], bad: ['conv'], o: { mem: { c: ['toString(-13, 2) = -1101', 'toBinaryString(-13) = 1111…0011'], hl: [1] } }, note: 'Integer.parseInt("1111…0011", 2) → NumberFormatException      parseUnsignedInt → -13', m: ['-13', '2', 'ask first'] },
    { tag: 'CONCEPT', n: 'Library', h: 'What the JDK already offers',
      p: ['Value → text: `Integer.toBinaryString`, `toOctalString`, `toHexString` (all unsigned) and `Integer.toString(n, radix)` (with sign). Text → value: `Integer.parseInt(s, radix)`. Formatting with leading zeros: `"%08X".formatted(n)` or `"%o"`; there is no format letter for binary. For bytes `HexFormat` exists since Java 17, and for large numbers `new BigInteger(s, radix)`.',
        'Name them in the interview, then write the loop, as the task usually says “without library methods”. Watch out for the traps: `parseInt("0b101", 2)` fails, because prefixes are not accepted, while `Integer.decode("0x1F")` understands `0x`, `#` and a leading `0`. And a radix outside 2 to 36 makes `toString` silently use 10, whereas `parseInt` throws an exception.'],
      table: [['Direction', 'Method', 'Trap'], ['→ binary', '`toBinaryString(n)`', 'no leading zeros, negative: 32 bits'], ['→ any', '`toString(n, r)`', 'invalid radix → 10'], ['→ value', '`parseInt(s, r)`', 'no prefix, no spaces'], ['with prefix', '`decode(s)`', '`010` is 8'], ['formatted', '`%x`, `%o`', 'nothing for binary']],
      c: ['tip', 'Name the library method first, then offer to write it by hand.'], on: ['conv'], v: 'Java 17', note: 'HexFormat.of().formatHex(new byte[]{1, -1})  →  "01ff"', m: ['any', '2–36', 'one call'] },
    { tag: 'CASE', n: 'Adding binary', h: 'Add two binary strings',
      p: ['A favourite follow-up: `"1011" + "110"`, and the strings may be hundreds of digits long, so parsing is not possible. Add as on paper: two indices from the right, plus a **carry**. The sum of a column is 0 to 3; the digit is `sum % 2`, the new carry `sum / 2`. The loop runs while an index is valid *or* a carry remains.',
        'This last condition is the usual mistake: without it, `"1" + "1"` gives `0` instead of `10`. The same structure solves “add two large decimal numbers as strings” (base 10) and “add two linked lists”. Make the base a parameter and you have all of them. The cost is O(max(m, n)), with the result as the only extra memory.'],
      c: ['key', 'Loop while there is a digit on either side **or** a carry.'], on: ['conv', 'text'], o: { mem: { c: ['1+0 = 1', '1+1 = 10', '0+1+1 = 10', '1+1 = 10', 'carry 1', '10001'], hl: [5] } }, note: 'while (i >= 0 || j >= 0 || carry > 0) { … }', m: ['1011, 110', '2', '10001'] },
    { tag: 'CASE', n: 'Bit questions', h: 'Small questions about bits',
      p: ['*How many ones are in the binary form?* Either count `n & 1` over 32 shifts, or use `n &= n - 1`, which deletes the lowest one per round (Kernighan), so there are only as many rounds as ones. *Is n a power of two?* Then it has exactly one 1: `n > 0 && (n & (n - 1)) == 0`. The check `n > 0` is necessary, since 0 would pass otherwise.',
        '*Is n even?* `(n & 1) == 0`, also correct for negative numbers; whereas `n % 2 == 1` is wrong for odd negatives, because the remainder is -1. *Swap without a third variable?* With XOR it works, but nobody writes it in real code; say so. The library names are `Integer.bitCount`, `highestOneBit` and `numberOfTrailingZeros`.'],
      c: ['warn', '`n % 2 == 1` is false for -3. Test `n % 2 != 0`.'], on: ['val'], o: { mem: { c: ['1101 & 1100 = 1100', '1100 & 1011 = 1000', '1000 & 0111 = 0000'], hl: [2] } }, note: 'while (n != 0) { n &= n - 1; count++; }', m: ['13', '2', '3 ones'] },
    { tag: 'CASE', n: 'In words', h: 'Number to words: solve three digits, then repeat',
      p: ['1 234 567 → “one million two hundred thirty-four thousand five hundred sixty-seven”. Break it down: every group of **three digits** is read the same way, then a scale word follows: thousand, million, billion. So write `below1000(int n)` with two tables: the words for 0 to 19 and the tens. The irregular numbers eleven to nineteen are in the table and need no special case.',
        'The outer loop takes `n % 1000`, puts text plus scale word in front, and continues with `n / 1000`. **Skip** empty groups: 1 000 005 is “one million five”, not “one million zero thousand five”. Edge cases: 0 is “zero”, but only alone; negative numbers get “minus”; `Integer.MIN_VALUE` needs a `long`. The cost is constant: at most four groups.'],
      c: ['key', 'Find the repeating unit (three digits), solve it, and loop over the scales.'], on: ['conv', 'text'], o: { mem: { c: ['1 | million', '234 | thousand', '567 |'], hl: [0, 1, 2] } }, note: 'String[] SCALE = {"", " thousand", " million", " billion"};', m: ['1 234 567', '1000', '3 groups'] },
    { tag: 'CASE', n: 'Lakh and crore', h: 'The Indian system: groups of three, two, two',
      p: ['In Indian interviews the amount on a cheque is often wanted: 12,34,567 is “twelve lakh thirty-four thousand five hundred sixty-seven”. Only the grouping changes: after the first **three** digits, groups of **two** follow (thousand, lakh), and everything above 10 million is counted in crore. The method for small numbers stays the same.',
        'The solution is a list of divisors instead of a fixed 1000: 10 000 000 crore, 100 000 lakh, 1000 thousand, 1 the rest. Go through them from large to small: `n / divisor` is the count, `n % divisor` continues. Since the number of crores can itself be large, recursion helps: 1 234 567 crore is again read with the same method. If you design with the divisor list, both systems are the same code with different data.'],
      c: ['tip', 'Put the scales into data. The algorithm then knows both systems.'], on: ['conv', 'text'], o: { mem: { c: ['12 | lakh', '34 | thousand', '567 |'], hl: [0, 1, 2] } }, note: 'record Unit(long value, String name) {}   // crore 10^7, lakh 10^5, thousand 10^3', m: ['12,34,567', '10⁵, 10³', 'twelve lakh …'] },
    { tag: 'CASE', n: 'Roman', h: 'Roman numerals in both directions',
      p: ['**Value → Roman** is greedy: a table with 13 entries from 1000 `M` down to 1 `I`, including the subtractive pairs 900 `CM`, 400 `CD`, 90 `XC`, 40 `XL`, 9 `IX`, 4 `IV`. While the value fits, append the symbol and subtract. With the pairs in the table there is no special case left.',
        '**Roman → value**: go through the characters, and if a symbol is smaller than its right neighbour, subtract it, otherwise add it. MCMXCIV: 1000 − 100 + 1000 − 10 + 100 − 1 + 5 = 1994. This accepts invalid spellings such as `IIX`. For strict validation convert back and compare: if `toRoman(value)` is not the input, the input was not in normal form. The usual range is 1 to 3999.'],
      c: ['tip', 'Validate by converting back and comparing.'], on: ['conv', 'check'], o: { mem: { c: ['M +1000', 'C −100', 'M +1000', 'X −10', 'C +100', 'I −1', 'V +5'], hl: [1, 3, 5] } }, note: 'total += v < next ? -v : v;', m: ['MCMXCIV', '–', '1994'] },
    { tag: 'PROBLEM', n: 'Mistakes', h: 'Four mistakes interviewers wait for',
      p: ['**The result as an `int`**: returning 1101 as a decimal number overflows from eleven binary digits on, that is from the value 1024. Return a `String`. **`Math.pow` for place values**: works for small numbers, then rounding creeps in. Horner needs neither `double` nor powers. **Forgotten 0**: an empty string instead of `"0"`.',
        '**No overflow check when reading**: a 40-digit binary text runs through Horner in `int` and gives garbage without a message. `Integer.parseInt` throws a `NumberFormatException` here. By hand: calculate in `long` and check after every step whether the value exceeds `Integer.MAX_VALUE`, or use `Math.multiplyExact` and `addExact`. Name these four before you are asked, and the topic is done.'],
      c: ['warn', 'A “binary number” stored in a decimal `int` breaks at 1024.'], bad: ['val', 'text'], note: '1024 → "10000000000" (11 digits) → does not fit into an int', m: ['1024', '2', 'overflow'] },
    { tag: 'RECAP', n: 'Rules', h: 'All conversions on one page',
      p: ['Practise these three from memory: `toText`, `toValue` and `below1000`. All others are small variations or a table.',
        'Once more the order for an answer: say that a value has no base, name the library method, write the loop, mention 0, negative numbers, invalid digits and overflow.'],
      table: [['Task', 'Core line', 'Edge case'], ['value → base b', '`append(digit(n % b)); n /= b`', '0, reverse, negative'], ['base b → value', '`v = v * b + digit`', 'invalid digit, overflow'], ['binary ↔ hex', 'groups of 4 bits', 'group from the right'], ['bit pattern', '`n & 1`, `n >>> 1`', 'never `>>`'], ['add binary', 'carry = sum / 2', 'last carry'], ['words', '`below1000` + scale', 'zero, empty groups'], ['Roman', '13 table entries, greedy', '4, 9, 40, 90, 400, 900']],
      c: ['key', 'Two methods, one table, four edge cases.'], on: ['val', 'conv', 'text', 'check'], note: 'toText(toValue("2F", 16), 2)  →  "101111"', m: ['any', '2–36', 'text'] },
  ],
  code: { title: 'JAVA', name: 'Bases.java', note: 'Two methods for all pairs of bases, plus binary addition.', src: `public class Bases {
    static final String DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    static String toText(int value, int base) {
        long n = Math.abs((long) value);                 // MIN_VALUE fits only as a long
        StringBuilder sb = new StringBuilder();
        do { sb.append(DIGITS.charAt((int) (n % base))); n /= base; } while (n > 0);
        if (value < 0) sb.append('-');
        return sb.reverse().toString();
    }
    static int toValue(String text, int base) {
        if (text.isEmpty()) throw new NumberFormatException("empty");
        int v = 0;
        for (char c : text.toCharArray()) {
            int d = Character.digit(c, base);
            if (d < 0) throw new NumberFormatException("'" + c + "' is no digit in base " + base);
            v = Math.addExact(Math.multiplyExact(v, base), d);
        }
        return v;
    }
    static String add(String a, String b) {
        StringBuilder sb = new StringBuilder();
        int carry = 0;
        for (int i = a.length() - 1, j = b.length() - 1; i >= 0 || j >= 0 || carry > 0; i--, j--) {
            int sum = carry + (i >= 0 ? a.charAt(i) - '0' : 0) + (j >= 0 ? b.charAt(j) - '0' : 0);
            sb.append(sum % 2);
            carry = sum / 2;
        }
        return sb.reverse().toString();
    }
    public static void main(String[] args) {
        System.out.println("13  -> " + toText(13, 2) + " " + toText(13, 8) + " " + toText(13, 16));
        System.out.println("0   -> " + toText(0, 2));
        System.out.println("-13 -> " + toText(-13, 2));
        System.out.println("2F  -> " + toValue("2F", 16) + " -> " + toText(toValue("2f", 16), 2));
        System.out.println("1011 + 110 = " + add("1011", "110"));
        try { toValue("102", 2); } catch (NumberFormatException e) { System.out.println(e.getMessage()); }
        try { toValue("80000000", 16); } catch (ArithmeticException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `13  -> 1101 15 D
0   -> 0
-13 -> -1101
2F  -> 47 -> 101111
1011 + 110 = 10001
'2' is no digit in base 2
integer overflow` },
  codes: [{ title: 'JAVA', name: 'InWords.java', note: 'The scales are data: one algorithm for both systems.', noviz: true, src: `import java.util.List;

public class InWords {
    record Unit(long value, String name) {}
    static final List<Unit> WORLD = List.of(new Unit(1_000_000_000, "billion"), new Unit(1_000_000, "million"), new Unit(1000, "thousand"));
    static final List<Unit> INDIA = List.of(new Unit(10_000_000, "crore"), new Unit(100_000, "lakh"), new Unit(1000, "thousand"));

    static final String[] SMALL = {"", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven",
        "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"};
    static final String[] TENS = {"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"};

    static String below1000(int n) {
        if (n >= 100) return SMALL[n / 100] + " hundred" + (n % 100 == 0 ? "" : " " + below1000(n % 100));
        if (n < 20) return SMALL[n];
        return TENS[n / 10] + (n % 10 == 0 ? "" : "-" + SMALL[n % 10]);
    }
    static String words(long n, List<Unit> units) {
        if (n == 0) return "zero";
        if (n < 0) return "minus " + words(-n, units);
        StringBuilder sb = new StringBuilder();
        for (Unit u : units) {
            if (n >= u.value()) sb.append(words(n / u.value(), units)).append(' ').append(u.name()).append(' ');
            n %= u.value();
        }
        if (n > 0) sb.append(below1000((int) n));
        return sb.toString().trim();
    }
    public static void main(String[] args) {
        System.out.println(words(1_234_567, WORLD));
        System.out.println(words(1_234_567, INDIA));
        System.out.println(words(1_000_005, WORLD));
        System.out.println(words(-419, WORLD));
        System.out.println(words(0, INDIA));
        System.out.println(words(Integer.MAX_VALUE, INDIA));
    }
}
`, out: `one million two hundred thirty-four thousand five hundred sixty-seven
twelve lakh thirty-four thousand five hundred sixty-seven
one million five
minus four hundred nineteen
zero
two hundred fourteen crore seventy-four lakh eighty-three thousand six hundred forty-seven` }, { title: 'JAVA', name: 'Roman.java', note: 'Greedy table one way, compare with the neighbour the other way.', src: `public class Roman {
    static final int[] VALUE = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    static final String[] SYMBOL = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

    static String toRoman(int n) {
        if (n < 1 || n > 3999) throw new IllegalArgumentException("1 to 3999, not " + n);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < VALUE.length; i++)
            while (n >= VALUE[i]) { sb.append(SYMBOL[i]); n -= VALUE[i]; }
        return sb.toString();
    }
    static int one(char c) {
        return switch (c) {
            case 'I' -> 1; case 'V' -> 5; case 'X' -> 10; case 'L' -> 50;
            case 'C' -> 100; case 'D' -> 500; case 'M' -> 1000;
            default -> throw new IllegalArgumentException("no Roman digit: " + c);
        };
    }
    static int fromRoman(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = one(s.charAt(i)), next = i + 1 < s.length() ? one(s.charAt(i + 1)) : 0;
            total += v < next ? -v : v;
        }
        return total;
    }
    public static void main(String[] args) {
        System.out.println(toRoman(1994) + " " + toRoman(2026) + " " + toRoman(49));
        System.out.println(fromRoman("MCMXCIV"));
        int v = fromRoman("IIX");
        System.out.println("IIX -> " + v + ", valid: " + toRoman(v).equals("IIX"));
    }
}
`, out: `MCMXCIV MMXXVI XLIX
1994
IIX -> 10, valid: false` }],
  quiz: [['Why must the digits be reversed when converting to binary?', ['The remainder is always the last digit', 'Java stores bits backwards', 'StringBuilder adds at the front'], 0, 'n % 2 gives the rightmost digit first.'], ['What does `Integer.toBinaryString(-1)` return?', ['“-1”', '32 ones', '“1”'], 1, 'It shows the bit pattern in two’s complement.'], ['What is the value of the literal `010`?', ['10', '2', '8'], 2, 'A leading zero makes it octal.']],
  cheat: ['A value has no base; only its text has one.', 'Value → text: `n % b`, `n / b`, append, reverse; 0 separately.', 'Text → value: `v = v * b + Character.digit(c, b)`; -1 = invalid.', 'Octal 3 bits, hex 4 bits, group from the right.', 'Bit pattern: `n & 1`, `n >>> 1`; `toBinaryString` shows 32 bits for negatives.', '`toString(n, r)` with a sign, `parseInt(s, r)`, `parseUnsignedInt`, `decode`, `HexFormat`.', 'Words: `below1000` plus scale; lakh/crore only changes the scale table.', 'Roman: 13 entries, greedy; back: subtract if smaller than the next.'],
}),
'coding-arrays': lesson({
  min: 27,
  learn: ['Solve min, max and second largest in one pass, with duplicates and empty input', 'Reverse, rotate and move elements in place with two pointers', 'Count and look up with a map instead of a second loop', 'Use running sums for equilibrium and missing-number questions', 'Replace by rank and sort by frequency with a comparator', 'Name time and memory of every version'],
  met: ['Array', 'Time', 'Extra memory'],
  boxes: [['arr', 'Array', 'grid', 'fixed length, index'], ['ptr', 'Pointers', 'cut', 'read, write, left, right'], ['map', 'Map / Set', 'db', 'value → count, index'], ['out', 'Result', 'check', 'in place or new']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ARRAY', c: ['7', '3', '9', '9', '1', '3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Twenty array questions, five ideas',
      p: ['Array questions are the most frequent coding questions of all: second largest, rotate, duplicates, frequency, equilibrium, pairs with a sum. Almost always there is an obvious solution with two nested loops, O(n²), and a better one with a single pass. The interviewer wants to see that you know the first and arrive at the second.',
        'Five ideas are enough: **one pass with state** (max, second), **two pointers** (reverse, move), a **map or set** as memory (frequency, pairs), **running sums** (equilibrium, missing number) and **sort first** (rank, frequency order). Before writing, ask three things: can the array be empty, are there duplicates, and may I change the array?'],
      c: ['key', 'Empty? Duplicates? In place? Three questions before the first line.'], on: ['arr'], note: 'O(n²) brute force → which information do I look up again and again? → keep it', m: ['n = 6', 'O(n²) → O(n)', '?'] },
    { tag: 'SOLUTION', n: 'Min and max', h: 'Smallest and largest: start with a real element',
      p: ['One pass, two variables. The start value is where mistakes happen: `int max = 0` fails for an array with only negative numbers. Start with `a[0]` and loop from index 1. For an empty array there is no maximum: throw an `IllegalArgumentException` or return an `OptionalInt`, as `IntStream.max()` does. Decide it and say it.',
        'Sorting and taking the last element also works, but costs O(n log n), and `Arrays.sort` changes the caller’s array. If the **index** is needed as well, remember only the index: `a[best]` gives the value. For the index of the *first* maximum use `>`, for the last `>=`.'],
      c: ['warn', '`int max = 0` is wrong for {-5, -2}. Start with `a[0]`.'], on: ['arr', 'ptr'], o: { mem: { hl: [2, 4] } }, note: 'int max = a[0], min = a[0];   for (int x : a) { if (x > max) max = x; if (x < min) min = x; }', m: ['n = 6', 'O(n)', 'O(1)'] },
    { tag: 'CASE', n: 'Second largest', h: 'Second largest: what about duplicates?',
      p: ['In {7, 3, 9, 9, 1} is the second largest 9 or 7? Usually the second largest **distinct** value is meant, so 7. Keep `first` and `second`. If x is greater than `first`, the old first moves down to second. Otherwise, if x is *smaller* than `first` and greater than `second`, only second is replaced. The condition `x < first` is what skips duplicates.',
        'The start value: with `Integer.MIN_VALUE` as “none yet”, you cannot tell {5, 5} from an array that really contains MIN_VALUE. With `Integer second = null`, or a `long` start value, it is clean, and {5, 5} is reported as “no second largest”. The follow-up “k-th largest” leads to a min-heap of size k: O(n log k).'],
      c: ['key', 'New maximum: the old one becomes second. In between: only second changes.'], on: ['ptr'], o: { mem: { c: ['7 → (7, –)', '3 → (7, 3)', '9 → (9, 7)', '9 → skip', '1 → (9, 7)'], hl: [2, 3] } }, note: 'if (x > first) { second = first; first = x; } else if (x < first && x > second) second = x;', m: ['n = 5', 'O(n)', 'O(1)'] },
    { tag: 'THEORY', n: 'Two pointers', h: 'Reverse in place',
      p: ['One index at the left end, one at the right; swap, move both inwards, stop when they meet: n / 2 swaps, no second array. The condition is `l < r`; with an odd length the middle element stays where it is. The same skeleton checks a palindrome, partitions in quicksort and finds a pair with a given sum in a **sorted** array.',
        'A typical slip is a loop over the *whole* length: it swaps everything twice, and the array is unchanged at the end. Another is `Collections.reverse(Arrays.asList(a))` for an `int[]`: `asList` creates a list with one single element, the array itself, and nothing is reversed. With `Integer[]` it works, since the list is a view of the array.'],
      c: ['tip', 'Loop while `l < r`. Going over the full length undoes your own work.'], on: ['arr', 'ptr'], o: { mem: { c: ['3', '1', '9', '9', '3', '7'], hl: [0, 5] } }, note: 'for (int l = 0, r = a.length - 1; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }', m: ['n = 6', 'O(n)', 'O(1)'] },
    { tag: 'SOLUTION', n: 'Rotate', h: 'Rotate by k: three reversals',
      p: ['Rotate {1, 2, 3, 4, 5} left by 2 → {3, 4, 5, 1, 2}. Moving one step k times costs O(n · k). With a second array, `b[i] = a[(i + k) % n]`, it is O(n) with O(n) memory. The elegant way in place: reverse the first k, reverse the rest, reverse everything. Each element is moved twice: O(n) time, O(1) memory.',
        'The older textbook solution is the **block swap**: swap the two blocks, continue with the unequal rest. Same complexity, more complicated; mentioning it is enough. What must not be missing: `k %= n`, since k can be larger than the length, and before it the check for an empty array, otherwise `% 0` throws an exception. A right rotation by k is a left rotation by n − k.'],
      c: ['key', 'Reverse the parts, then reverse the whole. First `k %= n`.'], on: ['ptr'], o: { mem: { c: ['[1 2 | 3 4 5]', '[2 1 | 3 4 5]', '[2 1 | 5 4 3]', '[3 4 5 1 2]'], hl: [3] } }, note: 'reverse(a, 0, k - 1); reverse(a, k, n - 1); reverse(a, 0, n - 1);', m: ['n = 5, k = 2', 'O(n)', 'O(1)'] },
    { tag: 'SOLUTION', n: 'Frequency', h: 'Count with a map and `merge`',
      p: ['How often does each value occur? The nested loop compares each with each. A `Map<Integer, Integer>` needs one pass: `count.merge(x, 1, Integer::sum)` puts a 1 or adds 1. Choose the implementation by the required order: `HashMap` without order, **`LinkedHashMap`** in the order of first occurrence, `TreeMap` sorted by value. The question usually expects one of the last two.',
        'If the values are small and known, such as 0 to 100, an `int[101]` is faster and needs no boxing: `count[x]++`. From the map follow the next questions directly: *all duplicates* (count > 1), *first unique element* (the first with count 1), *majority* (count > n / 2). For the majority there is also Boyer–Moore with O(1) memory: a candidate and a counter.'],
      c: ['tip', '`merge(x, 1, Integer::sum)` replaces the four lines with `containsKey`.'], on: ['map'], o: { mem: { c: ['7 → 1', '3 → 2', '9 → 2', '1 → 1'], hl: [1, 2] } }, note: 'Map<Integer, Integer> count = new LinkedHashMap<>();   for (int x : a) count.merge(x, 1, Integer::sum);', m: ['n = 6', 'O(n)', 'O(n)'], hub: [['sql', 'group-by-having']] },
    { tag: 'CASE', n: 'Duplicates', h: 'Find or remove duplicates',
      p: ['`Set.add` returns **false** if the element was already there. So `if (!seen.add(x))` is a duplicate, in one pass. For “remove the duplicates, keep the order” there is `new LinkedHashSet<>(list)` or the stream method `distinct()`. If a value occurs three times it is reported twice this way: collect the duplicates in a set too.',
        'If the array is **sorted**, equal values stand next to each other and no set is needed. Two pointers: `read` runs through everything, `write` marks the next free place; if `a[read]` differs from the last one written, copy it. The answer is the new length, as an array cannot shrink. The same read/write pair solves “move the zeros to the end” and “remove value x”.'],
      c: ['key', 'Unsorted → set. Sorted → read and write pointer, no extra memory.'], on: ['ptr', 'map'], o: { mem: { c: ['1', '3', '7', '9', '7', '9'], hl: [0, 1, 2, 3] } }, note: 'int w = 1;   for (int r = 1; r < n; r++) if (a[r] != a[w - 1]) a[w++] = a[r];   return w;', m: ['n = 6', 'O(n)', 'O(1) if sorted'] },
    { tag: 'CASE', n: 'Equilibrium', h: 'Equilibrium index: left sum = right sum',
      p: ['Find an index where the sum on the left equals the sum on the right, without the element itself. {-7, 1, 5, 2, -4, 3, 0} has it at index 3: −7 + 1 + 5 = −1 and −4 + 3 + 0 = −1. Adding up both sides anew for each index is O(n²). Better: compute the **total** once and carry the left sum along; the right sum is `total - left - a[i]`.',
        'Compare first, *then* add `a[i]` to the left sum; the other way round the element is counted twice. Index 0 and the last one can be solutions, with an empty side of sum 0. Use a `long` for the sums. The idea behind it, prefix sums, also answers “sum from i to j” in O(1) after one preparation, and “subarray with sum k” together with a map.'],
      c: ['tip', 'right = total − left − a[i]. You never need a second loop.'], on: ['arr', 'out'], o: { mem: { c: ['-7', '1', '5', '2', '-4', '3', '0'], hl: [3] } }, note: 'if (left == total - left - a[i]) return i;   left += a[i];', m: ['n = 7', 'O(n)', 'O(1)'] },
    { tag: 'CASE', n: 'Pair with sum', h: 'Two numbers with a given sum',
      p: ['For each x its partner is known: `target - x`. So ask “have I already seen the partner?” instead of trying all pairs. A `Map<Integer, Integer>` from value to index answers that in O(1); check first and put afterwards, so that an element is not paired with itself: {3, 5} with target 6 must not use the 3 twice.',
        'If the array is sorted, two pointers need no map: sum too small → left one forward, too large → right one back. Sorting first costs O(n log n) and destroys the indices; so it depends on whether **values** or **indices** are wanted. A follow-up is “all pairs without repetition”: here a set of normalised pairs (smaller value first) helps.'],
      c: ['key', 'Look up the complement, then store yourself. In this order.'], on: ['map', 'out'], o: { mem: { c: ['2 → needs 7: no', '11 → needs -2: no', '7 → needs 2: index 0 ✓'], hl: [2] } }, note: 'Integer j = seen.get(target - a[i]);   if (j != null) return new int[]{j, i};   seen.put(a[i], i);', m: ['n = 4', 'O(n)', 'O(n)'] },
    { tag: 'CASE', n: 'Symmetric pairs', h: 'Symmetric pairs: (a, b) and (b, a)',
      p: ['Given are pairs such as (3, 4), (1, 2), (5, 2), (4, 3), (2, 5). Which have a mirror image? That is the same trick: for each pair ask whether the reversed one has already been seen. In Java a **record** `Pair(int a, int b)` is ideal as the element of a `HashSet`, since it brings `equals` and `hashCode` with it.',
        'With `int[]` as the element it fails silently: arrays compare by identity, so `seen.contains(new int[]{4, 3})` is always false. The same applies to arrays as keys of a map. If each first number occurs only once, a map a → b is enough. One edge case to ask about: is (5, 5) symmetric to itself, or only when it occurs twice?'],
      c: ['warn', 'Arrays have no useful `equals` or `hashCode`. Use a record as the key.'], on: ['map'], o: { mem: { c: ['(3,4)', '(1,2)', '(5,2)', '(4,3) ↔ (3,4)', '(2,5) ↔ (5,2)'], hl: [3, 4] } }, note: 'record Pair(int a, int b) { Pair swap() { return new Pair(b, a); } }', m: ['5 pairs', 'O(n)', 'O(n)'], v: 'Java 16' },
    { tag: 'CASE', n: 'Rank', h: 'Replace each element by its rank',
      p: ['{40, 10, 20, 10} → {3, 1, 2, 1}: the smallest gets rank 1, equal values the same rank. Ranks need order, so sort a **copy**, go through it and assign a number to each new value in a map; then replace in the original. Sorting costs O(n log n), the two passes O(n).',
        '`Arrays.sort(copy)` instead of `Arrays.sort(a)` is the point at which many solutions break: after sorting the original, the positions are lost. Clarify what happens after equal values: here 1, 1, 2, 3 (*dense*); competitions use 1, 1, 3, 4, for which you take the index in the sorted copy plus 1. In SQL these are `DENSE_RANK` and `RANK`.'],
      c: ['key', 'Sort a copy, number the distinct values, replace in the original.'], on: ['map', 'out'], o: { mem: { c: ['copy: 10 10 20 40', '10 → 1', '20 → 2', '40 → 3', '→ 3 1 2 1'], hl: [4] } }, note: 'for (int x : sortedCopy) rank.putIfAbsent(x, rank.size() + 1);', m: ['n = 4', 'O(n log n)', 'O(n)'], hub: [['sql', 'ranking-functions']] },
    { tag: 'CASE', n: 'By frequency', h: 'Sort by frequency',
      p: ['Most frequent first, and with equal frequency the smaller value (or the one that came first). Count, then sort with a comparator of two levels: `Comparator.comparing(count::get).reversed().thenComparing(naturalOrder())`. An `int[]` cannot be sorted with a comparator, so box it to `Integer[]` or `List<Integer>`.',
        'Watch the scope of `reversed()`: it reverses everything written *before* it. At the end of the chain it would also reverse the second criterion. If “first occurrence” decides on ties, no second criterion is needed for a sort of the *distinct* keys from a `LinkedHashMap`, since sorting objects in Java is **stable**. Sorting costs O(n log n); with buckets by frequency it is possible in O(n).'],
      c: ['warn', '`reversed()` reverses the whole comparator so far, not only the last part.'], on: ['map', 'out'], o: { mem: { c: ['4', '4', '4', '2', '2', '5', '5', '8'], hl: [0, 1, 2] } }, note: 'list.sort(Comparator.comparing((Integer x) -> -count.get(x)).thenComparing(x -> x));', m: ['n = 8', 'O(n log n)', 'O(n)'] },
    { tag: 'SOLUTION', n: 'Missing number', h: 'Missing number: sum or XOR',
      p: ['An array contains the numbers 1 to n, but one is missing. The sum would have to be n(n + 1) / 2; the difference from the real sum is the missing number. One pass, no memory. Compute in `long`, since n(n + 1) already overflows an `int` from n = 46 341 on. A set or sorting also works, only slower or with more memory.',
        'XOR avoids overflow entirely: XOR all numbers from 1 to n and all elements of the array. Everything that occurs twice cancels out (x ^ x = 0), and the missing one remains. With the same trick you find the only element that occurs *once* while all others occur twice. If several numbers are missing, use a `boolean[]` of length n + 1.'],
      c: ['tip', 'x ^ x = 0 and x ^ 0 = x: pairs disappear, the single one remains.'], on: ['arr', 'out'], o: { mem: { c: ['1', '2', '4', '5', 'should be 15', 'is 12', 'missing: 3'], hl: [6] } }, note: 'long missing = (long) n * (n + 1) / 2 - LongStream.of(a).sum();', m: ['n = 5', 'O(n)', 'O(1)'] },
    { tag: 'PROBLEM', n: 'Mistakes', h: 'What goes wrong under pressure',
      p: ['**`a.length()`** is for strings, arrays have the field `a.length`, lists `size()`. **`i <= a.length`** ends with an `ArrayIndexOutOfBoundsException`. **Printing**: `System.out.println(a)` shows something like `[I@1b6d3586`; use `Arrays.toString(a)`. **Comparing**: `a.equals(b)` is identity; use `Arrays.equals(a, b)`, and for nested ones `deepEquals`.',
        '**`int mid = (l + r) / 2`** can overflow; `l + (r - l) / 2` cannot. **Changing the input** without asking, such as sorting the caller’s array. **`Integer` compared with `==`**: from 128 on two equal values are different objects, so `count.get(a) == count.get(b)` passes with small tests and fails with large ones. That is the nastiest one, since the example always works.'],
      c: ['warn', '`count.get(a) == count.get(b)` compares references. Use `equals` or an `int`.'], bad: ['arr', 'map'], note: 'Integer a = 1000, b = 1000;   a == b → false      a.equals(b) → true', m: ['–', '–', '–'] },
    { tag: 'RECAP', n: 'Rules', h: 'All array questions on one page',
      p: ['Always start with the brute-force solution in one sentence and its complexity, then improve: what do I look up repeatedly? That goes into a variable, a sum or a map.',
        'The table is the overview for the evening before. The column “trap” is worth more than the column “idea”.'],
      table: [['Question', 'Idea', 'Time / memory', 'Trap'], ['Min, max', 'one pass', 'n / 1', 'start with a[0]'], ['Second largest', 'two variables', 'n / 1', 'duplicates'], ['Reverse, rotate', 'two pointers', 'n / 1', '`k %= n`'], ['Frequency, duplicates', 'map, `Set.add`', 'n / n', 'order of the map'], ['Equilibrium', 'running sum', 'n / 1', 'compare before adding'], ['Pair with sum', 'complement in a map', 'n / n', 'check, then put'], ['Rank', 'sorted copy + map', 'n log n / n', 'not the original'], ['By frequency', 'comparator', 'n log n / n', '`reversed()`'], ['Missing number', 'sum or XOR', 'n / 1', '`long`']],
      c: ['key', 'State, pointers, map, sum, sort: one of the five always fits.'], on: ['arr', 'ptr', 'map', 'out'], note: 'brute force → repeated work → remember it → O(n)', m: ['5 ideas', 'mostly O(n)', 'say it'] },
  ],
  code: { title: 'JAVA', name: 'InPlace.java', note: 'One pass and two pointers: second largest, reverse, rotate, remove duplicates.', src: `import java.util.*;

public class InPlace {
    static OptionalInt secondLargest(int[] a) {                 // second largest distinct value
        long first = Long.MIN_VALUE, second = Long.MIN_VALUE;   // outside the int range = "none yet"
        for (int x : a) {
            if (x > first) { second = first; first = x; }
            else if (x < first && x > second) second = x;
        }
        return second == Long.MIN_VALUE ? OptionalInt.empty() : OptionalInt.of((int) second);
    }
    static void reverse(int[] a, int l, int r) {
        for (; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }
    }
    static void rotateLeft(int[] a, int k) {
        if (a.length == 0) return;
        k = Math.floorMod(k, a.length);                         // negative k = rotate right
        reverse(a, 0, k - 1);
        reverse(a, k, a.length - 1);
        reverse(a, 0, a.length - 1);
    }
    static int uniqueSorted(int[] a) {
        if (a.length == 0) return 0;
        int w = 1;
        for (int r = 1; r < a.length; r++) if (a[r] != a[w - 1]) a[w++] = a[r];
        return w;
    }
    public static void main(String[] args) {
        System.out.println(secondLargest(new int[]{7, 3, 9, 9, 1}) + " " + secondLargest(new int[]{5, 5}));
        int[] a = {1, 2, 3, 4, 5};
        rotateLeft(a, 2);
        System.out.println("left 2:  " + Arrays.toString(a));
        rotateLeft(a, -2);
        System.out.println("right 2: " + Arrays.toString(a));
        int[] s = {1, 1, 3, 7, 7, 7, 9};
        int len = uniqueSorted(s);
        System.out.println("unique:  " + Arrays.toString(Arrays.copyOf(s, len)));
    }
}
`, out: `OptionalInt[7] OptionalInt.empty
left 2:  [3, 4, 5, 1, 2]
right 2: [1, 2, 3, 4, 5]
unique:  [1, 3, 7, 9]` },
  codes: [{ title: 'JAVA', name: 'WithMaps.java', note: 'A map or set as memory: frequency, pairs, rank, order by frequency.', src: `import java.util.*;

public class WithMaps {
    record Pair(int a, int b) { Pair swap() { return new Pair(b, a); } }

    static Map<Integer, Integer> frequency(int[] a) {
        Map<Integer, Integer> count = new LinkedHashMap<>();
        for (int x : a) count.merge(x, 1, Integer::sum);
        return count;
    }
    static int[] pairWithSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer j = seen.get(target - a[i]);
            if (j != null) return new int[]{j, i};
            seen.put(a[i], i);
        }
        return new int[0];
    }
    static List<Pair> symmetric(List<Pair> pairs) {
        Set<Pair> seen = new HashSet<>();
        List<Pair> found = new ArrayList<>();
        for (Pair p : pairs) {
            if (seen.contains(p.swap())) found.add(p);
            seen.add(p);
        }
        return found;
    }
    static int[] ranks(int[] a) {
        int[] sorted = a.clone();                       // never sort the original: positions would be lost
        Arrays.sort(sorted);
        Map<Integer, Integer> rank = new HashMap<>();
        for (int x : sorted) rank.putIfAbsent(x, rank.size() + 1);
        return Arrays.stream(a).map(rank::get).toArray();
    }
    static List<Integer> byFrequency(int[] a) {
        Map<Integer, Integer> count = frequency(a);
        List<Integer> list = new ArrayList<>(Arrays.stream(a).boxed().toList());
        list.sort(Comparator.comparing((Integer x) -> -count.get(x)).thenComparing(x -> x));
        return list;
    }
    public static void main(String[] args) {
        System.out.println(frequency(new int[]{7, 3, 9, 9, 1, 3}));
        System.out.println(Arrays.toString(pairWithSum(new int[]{2, 11, 7, 15}, 9)));
        System.out.println(symmetric(List.of(new Pair(3, 4), new Pair(1, 2), new Pair(5, 2), new Pair(4, 3), new Pair(2, 5))));
        System.out.println(Arrays.toString(ranks(new int[]{40, 10, 20, 10})));
        System.out.println(byFrequency(new int[]{4, 5, 2, 4, 8, 5, 4, 2}));
    }
}
`, out: `{7=1, 3=2, 9=2, 1=1}
[0, 2]
[Pair[a=4, b=3], Pair[a=2, b=5]]
[3, 1, 2, 1]
[4, 4, 4, 2, 2, 5, 5, 8]` }, { title: 'JAVA', name: 'Sums.java', note: 'Running sums and XOR.', src: `import java.util.*;

public class Sums {
    static int equilibrium(int[] a) {
        long total = 0, left = 0;
        for (int x : a) total += x;
        for (int i = 0; i < a.length; i++) {
            if (left == total - left - a[i]) return i;      // compare first …
            left += a[i];                                   // … then add
        }
        return -1;
    }
    static int missingBySum(int[] a, int n) {
        long rest = (long) n * (n + 1) / 2;
        for (int x : a) rest -= x;
        return (int) rest;
    }
    static int missingByXor(int[] a, int n) {
        int x = 0;
        for (int i = 1; i <= n; i++) x ^= i;
        for (int v : a) x ^= v;
        return x;
    }
    static void zerosToEnd(int[] a) {
        int w = 0;
        for (int r = 0; r < a.length; r++)
            if (a[r] != 0) { int t = a[w]; a[w++] = a[r]; a[r] = t; }
    }
    public static void main(String[] args) {
        System.out.println("equilibrium: " + equilibrium(new int[]{-7, 1, 5, 2, -4, 3, 0}) + " " + equilibrium(new int[]{1, 2}));
        System.out.println("missing: " + missingBySum(new int[]{5, 1, 4, 2}, 5) + " " + missingByXor(new int[]{5, 1, 4, 2}, 5));
        int[] z = {0, 3, 0, 1, 2};
        zerosToEnd(z);
        System.out.println("zeros: " + Arrays.toString(z));
    }
}
`, out: `equilibrium: 3 -1
missing: 3 3
zeros: [3, 1, 2, 0, 0]` }],
  quiz: [['Why is `int max = 0` a bad start?', ['It is wrong if all elements are negative', 'It is slower', 'It does not compile'], 0, 'Start with a[0].'], ['Which three steps rotate an array to the left by k in place?', ['Sort, swap, sort', 'Reverse the first k, reverse the rest, reverse all', 'Reverse all three times'], 1, 'O(n) time and O(1) memory. Do not forget k %= n.'], ['What does `Set.add(x)` return for an element that is already there?', ['true', 'An exception', 'false'], 2, 'So `!seen.add(x)` finds a duplicate in one step.']],
  cheat: ['Ask: empty? duplicates? may I change the array?', 'Max: start with a[0]. Second largest: `x < first && x > second`.', 'Reverse: `l < r`. Rotate: three reversals, `k %= n`.', 'Frequency: `merge(x, 1, Integer::sum)`; LinkedHashMap keeps the order.', 'Duplicates: `!seen.add(x)`; sorted: read/write pointer.', 'Equilibrium: right = total − left − a[i]; compare, then add.', 'Pair: look up the complement, then put.', 'Rank: sort a copy. Frequency order: count, comparator.', 'Never compare `Integer` with `==`.'],
}),
'coding-strings': lesson({
  min: 26,
  learn: ['Reverse a string and its words, and say why `StringBuilder` is used', 'Check anagrams by sorting and by counting', 'Count characters and find the first non-repeating one', 'Check palindromes with noise characters and find the longest one', 'Match wildcards `*` and `?` with two pointers', 'Handle null, empty text, case, spaces and emoji on purpose'],
  met: ['Input', 'Time', 'Extra memory'],
  boxes: [['s', 'String', 'book', 'immutable'], ['count', 'Counter', 'db', 'int[26] or a map'], ['sb', 'StringBuilder', 'cut', 'mutable buffer'], ['out', 'Result', 'check', 'text, boolean, index']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CHARACTERS', c: ['s', 'w', 'i', 's', 's'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'String questions test one property: immutability',
      p: ['Reverse, anagram, first non-repeating character, word count: strings are arrays of characters, so the ideas of the array lesson apply again. What is new is that a Java `String` is **immutable**. There is no `s[i] = c`. Every change creates a new object, and `+=` in a loop copies everything written so far each time: O(n²).',
        'So the tools are `charAt(i)` for reading, `toCharArray()` for changing in place, and `StringBuilder` for building. Clarify before you write: upper and lower case, spaces and punctuation, only `a–z` or all of Unicode, and what happens for `null` and `""`. In half of these questions the clarification decides which data structure is right.'],
      c: ['key', 'Read with `charAt`, build with `StringBuilder`, never `+=` in a loop.'], on: ['s', 'sb'], note: 'case? spaces? a–z or Unicode? null and ""?', m: ['n characters', 'O(n)', '?'] },
    { tag: 'SOLUTION', n: 'Reverse', h: 'Reverse a string',
      p: ['The one-liner is `new StringBuilder(s).reverse().toString()`. Say it, then show it by hand: `toCharArray()`, two pointers, swap while `l < r`, `new String(chars)`. Both are O(n) time and memory. Since the original cannot be changed, “in place” is only possible on the `char[]`.',
        '`StringBuilder.reverse()` does more than a simple loop: it keeps **surrogate pairs** together. An emoji consists of two `char` values; if you swap them blindly, two invalid halves remain. Recursion, `reverse(s.substring(1)) + s.charAt(0)`, is a popular follow-up, but costs O(n²) for copying and overflows the stack for long texts.'],
      c: ['warn', 'A hand-written char swap breaks emoji. `StringBuilder.reverse()` does not.'], on: ['s', 'sb', 'out'], o: { mem: { c: ['s', 's', 'i', 'w', 's'], hl: [0, 4] } }, note: 'char[] c = s.toCharArray();   for (int l = 0, r = c.length - 1; l < r; l++, r--) swap(c, l, r);', m: ['swiss', 'O(n)', 'O(n)'] },
    { tag: 'CASE', n: 'Palindrome', h: 'Palindrome, also with spaces and punctuation',
      p: ['For a plain word compare from both ends inwards; that needs no reversed copy and stops at the first difference. For “A man, a plan, a canal: Panama” everything that is not a letter or digit must be skipped and the case ignored. Two inner loops move each pointer to the next relevant character: `while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++`.',
        'The condition `l < r` in the inner loops too is what saves you with a text such as `"., "`, where the pointers would otherwise run past the end. Alternative in two lines: `replaceAll("[^A-Za-z0-9]", "")`, lower case, compare with the reverse. That is shorter but creates three copies. Is the empty text a palindrome? By convention, yes.'],
      c: ['tip', 'Skip noise inside the pointer loop. No cleaned copy is needed.'], on: ['s'], o: { mem: { c: ['A', '␣', 'm', 'a', 'n', '…', 'n', 'a', 'm', 'a'], hl: [0, 9] } }, note: 'Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r)) → false', m: ['21 letters', 'O(n)', 'O(1)'] },
    { tag: 'CASE', n: 'Anagram', h: 'Anagram: sort or count',
      p: ['Two texts are anagrams if they contain the same letters equally often: listen and silent. First solution: sort both `char[]` and compare with `Arrays.equals`: O(n log n), four lines. Second: **count**. An `int[26]`, +1 for each letter of the first, −1 for each of the second; at the end everything must be 0. O(n) time and constant memory.',
        'Check the length first: different length, no anagram, done. The index `c - \'a\'` only works for lower-case a to z; an `É` or a space gives an `ArrayIndexOutOfBoundsException`. For general text use a `Map<Integer, Integer>` with code points. The follow-up “group a list of words into anagrams” uses the sorted letters as a map key: `computeIfAbsent(key, k -> new ArrayList<>()).add(word)`.'],
      c: ['key', 'Sorted letters are the identity card of an anagram group.'], on: ['count'], o: { mem: { c: ['e: +1 −1', 'i: +1 −1', 'l: +1 −1', 'n: +1 −1', 's: +1 −1', 't: +1 −1'], hl: [] } }, note: 'count[a.charAt(i) - \'a\']++;   count[b.charAt(i) - \'a\']--;', m: ['listen', 'O(n)', '26 ints'] },
    { tag: 'CASE', n: 'Vowels', h: 'Count vowels, consonants, digits, spaces',
      p: ['One loop, several counters. `"aeiou".indexOf(Character.toLowerCase(c)) >= 0` is a compact test for a vowel. For the consonants the order counts: first test for a vowel, *then* `Character.isLetter(c)`; otherwise digits and punctuation end up as consonants. A `switch` with `case \'a\', \'e\', \'i\', \'o\', \'u\'` is just as good and easy to read.',
        'As a stream: `s.chars().filter(c -> "aeiou".indexOf(c) >= 0).count()`. Note that `chars()` delivers an `IntStream`: `forEach(System.out::println)` prints numbers, not letters. With `mapToObj(c -> (char) c)` you get back to characters. The interviewer often asks for it as the second version, and lesson 6 of this module is dedicated to that.'],
      c: ['warn', '`s.chars()` is a stream of `int`. Cast before printing or collecting.'], on: ['s', 'count'], note: 'if ("aeiou".indexOf(c) >= 0) vowels++;  else if (Character.isLetter(c)) consonants++;  else if (Character.isDigit(c)) digits++;', m: ['one text', 'O(n)', '4 counters'] },
    { tag: 'CASE', n: 'Frequency', h: 'Character frequency and compression',
      p: ['Counting is known: `count.merge(c, 1, Integer::sum)` in a `LinkedHashMap<Character, Integer>`. From it follow *duplicates* (count > 1), *most frequent character*, and with `LinkedHashSet` *remove duplicate characters*. For ASCII an `int[128]` is enough, and it replaces the boxing of characters.',
        '**Run-length compression**, `aaabcc` → `a3b1c2`, is something else: it counts *neighbours*, not the whole text, so `aba` stays `a1b1a1`. Remember the start of the current run; if the character changes or the text ends, append character and length. The forgotten **last run** after the loop is the classic mistake. Loop to `i <= n` and treat the end as a change, and it cannot happen.'],
      c: ['key', 'Frequency counts everywhere, run length only neighbours. Do not forget the last run.'], on: ['count', 'sb'], o: { mem: { c: ['aaa', 'b', 'cc'], hl: [0, 1, 2] } }, note: 'if (i == n || s.charAt(i) != s.charAt(start)) { sb.append(s.charAt(start)).append(i - start); start = i; }', m: ['aaabcc', 'O(n)', 'a3b1c2'] },
    { tag: 'CASE', n: 'Non-repeating', h: 'First non-repeating character',
      p: ['For `swiss` it is `w`. Two passes: count everything, then go through the **string** again and return the first character with count 1. Going through a `HashMap` instead would lose the order; with a `LinkedHashMap` the second pass can go through the map. O(n) time, and the memory depends on the alphabet, not on the length.',
        'A tempting one-liner is `s.indexOf(c) == s.lastIndexOf(c)` for each character. It is correct but O(n²) in the worst case; for short texts it is fine, and you should say so. The harder variant: characters arrive one at a time and after each one the first non-repeating is wanted. For this keep a queue of candidates and remove from the front whatever has count 2 by now.'],
      c: ['key', 'Count first, then search in the original order.'], on: ['s', 'count', 'out'], o: { mem: { c: ['s: 3', 'w: 1', 'i: 1'], hl: [1] } }, note: 'for (char c : s.toCharArray()) if (count[c] == 1) return c;', m: ['swiss', 'O(n)', 'O(alphabet)'] },
    { tag: 'CASE', n: 'Reverse words', h: 'Words: reverse the order, find the longest',
      p: ['“the sky is blue” → “blue is sky the”. Split with `s.trim().split("\\\\s+")`: the regex takes any amount of white space, and `trim` prevents an empty first element. Then build from the back with a `StringBuilder`. A different question that sounds the same: reverse *each word* but keep the order: “eht yks si eulb”. Ask with an example.',
        'The **longest word** is a max search over the parts; with `>` the first one wins on ties. Two facts about `split`: trailing empty parts are dropped, leading ones are not, and `"".split(" ")` has length 1, not 0. In place on a `char[]` with O(1) memory: reverse everything, then each word, the same trick as in rotating an array.'],
      c: ['tip', '`trim().split("\\\\s+")` handles double spaces. `split(" ")` does not.'], on: ['s', 'sb', 'out'], o: { mem: { c: ['the', 'sky', 'is', 'blue'], hl: [3] } }, note: 'for (int i = w.length - 1; i >= 0; i--) sb.append(w[i]).append(i > 0 ? " " : "");', m: ['4 words', 'O(n)', 'O(n)'] },
    { tag: 'CASE', n: 'Longest palindrome', h: 'Longest palindromic substring: grow from the centre',
      p: ['Checking all substrings costs O(n³). Better: every palindrome has a **centre**, so start at each position and grow outwards as long as both sides are equal. There are 2n − 1 centres: n letters (odd length, `aba`) and n − 1 gaps (even length, `abba`). Forgetting the gaps is the usual mistake. Together O(n²) time and O(1) memory.',
        'Write a helper `grow(s, l, r)` that returns the length, and call it for `(i, i)` and `(i, i + 1)`. Dynamic programming needs the same time and O(n²) memory. Manacher’s algorithm manages O(n); mention the name, but nobody expects it on a whiteboard. If several are equally long, `>` returns the first one.'],
      c: ['key', 'Two centres per position: on the letter and between two letters.'], on: ['s'], o: { mem: { c: ['b', 'a', 'b', 'b', 'a', 'd'], hl: [1, 2, 3, 4] } }, note: 'while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { l--; r++; }   // length r - l - 1', m: ['babbad', 'O(n²)', '“abba”'] },
    { tag: 'CASE', n: 'Wildcard', h: 'Wildcard matching with `*` and `?`',
      p: ['`?` stands for exactly one character, `*` for any number, including none. `he*o` matches `hello`. The recursive idea: at a `*` try “matches nothing” and “takes one more character”. That is short but exponential for patterns such as `*a*a*b`. With a table it becomes O(m · n).',
        'The greedy solution needs O(1) memory. Go through both texts in parallel. At a `*` remember its position and the position in the text. If something later does not match, return to the last `*` and let it take **one more** character. Only the last star matters: an earlier one never has to be reconsidered. At the end only stars may remain in the pattern.'],
      c: ['tip', 'Remember the last `*`. On a mismatch let it swallow one more character.'], on: ['s', 'out'], o: { mem: { c: ['h=h', 'e=e', '* → “”', '* → “l”', '* → “ll”', 'o=o ✓'], hl: [4, 5] } }, note: 'if (star >= 0) { p = star + 1; t = ++mark; }  else return false;', m: ['he*o', 'O(m · n)', 'O(1)'] },
    { tag: 'CASE', n: 'Substrings', h: 'Substring questions: rotation, contains, longest without repetition',
      p: ['*Is b a rotation of a?* `waterbottle` and `erbottlewat`: same length, and b occurs in `a + a`. One line: `a.length() == b.length() && (a + a).contains(b)`. *Find a substring without `indexOf`*: an outer loop over the starting points up to `n - m`, an inner one compares. *Common prefix of all words*: compare column by column with the first word.',
        '*Longest substring without repeating characters* is the entry to the **sliding window**: the right end moves on, a map remembers the last position of each character, and if a character is already in the window the left end jumps behind its last occurrence. `Math.max` prevents it from jumping back. O(n) instead of O(n²). Subject of its own in module 34.'],
      c: ['tip', 'All rotations of a are contained in `a + a`.'], on: ['s', 'count'], o: { mem: { c: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], hl: [0, 1, 2] } }, note: 'left = Math.max(left, last.getOrDefault(c, -1) + 1);   best = Math.max(best, i - left + 1);', m: ['abcabcbb', 'O(n)', '3'] },
    { tag: 'PROBLEM', n: 'Traps', h: 'What Java does that you might not expect',
      p: ['**`==`** compares references; it is true for literals from the pool and false for a text that was read in. **`replace`** returns a new string; without assignment nothing happens. **`c + 1`** is an `int`: `(char) (c + 1)` is needed for the next letter, while `c++` works. **`"" + c1 + c2`** joins, **`c1 + c2`** adds two numbers.',
        '**`replaceAll` and `split` take a regex**: `"a.b".split(".")` gives an empty array, since a dot matches everything; write `"\\\\."` or `Pattern.quote(".")`. **`length()`** counts UTF-16 units, not visible characters: one emoji counts as 2. For correct counting there is `codePointCount`, and for the frequency `s.codePoints()`. For a–z none of this matters, but mentioning it is a plus.'],
      c: ['warn', '`"a.b.c".split(".").length` is 0. The argument is a regular expression.'], bad: ['s'], note: 's.replace("a", "b");  // result thrown away      s = s.replace("a", "b");  // right', m: ['–', '–', '–'] },
    { tag: 'INTERVIEW', n: 'Presenting', h: 'Two versions of every solution',
      p: ['For string questions the interviewer usually wants two versions: the one you would write **at work** and the one **without helpers**. Offer it yourself: “In production `new StringBuilder(s).reverse()`; shall I write it by hand?” That shows that you know the library and are able to do without it. The other way round, reinventing `reverse` without a word, looks like a gap.',
        'Then the complexity: do not forget that `substring`, `toCharArray` and `split` copy, hence O(n) memory. `s.charAt(i)` is O(1). `contains` is O(n · m) in the worst case and in practice fast. And test aloud with: `""`, one character, all the same, upper and lower case mixed, a space at the beginning.'],
      c: ['key', 'Library version first, then by hand. Name the hidden copies.'], on: ['s', 'count', 'sb', 'out'], note: '"" · "a" · "aaaa" · "Aa" · " a b"', m: ['5 tests', 'name it', 'copies count'] },
    { tag: 'RECAP', n: 'Rules', h: 'All string questions on one page',
      p: ['Four tools carry almost everything: two pointers, a counter, a `StringBuilder`, a window. Decide which one by asking whether *position* (pointers), *quantity* (counter) or *neighbourhood* (window) matters.',
        'Go through the table once and say the trap for each line aloud before reading it.'],
      table: [['Question', 'Idea', 'Time / memory', 'Trap'], ['Reverse', 'two pointers on `char[]`', 'n / n', 'emoji'], ['Palindrome', 'pointers, skip noise', 'n / 1', '`l < r` in inner loops'], ['Anagram', 'sort or `int[26]`', 'n / 1', 'length, a–z only'], ['First unique', 'count, then original order', 'n / alphabet', 'HashMap order'], ['Compression', 'runs', 'n / n', 'last run'], ['Reverse words', '`split("\\\\s+")`', 'n / n', 'double spaces'], ['Longest palindrome', 'grow from the centre', 'n² / 1', 'even length'], ['Wildcard', 'last star', 'm·n / 1', 'trailing `*`'], ['Rotation', '`(a + a).contains(b)`', 'n / n', 'same length']],
      c: ['key', 'Position → pointers. Quantity → counter. Neighbourhood → window.'], on: ['out'], note: 'clarify · library version · by hand · complexity · tests', m: ['4 tools', '–', '–'] },
  ],
  code: { title: 'JAVA', name: 'StringBasics.java', note: 'Reverse, palindrome with noise, anagram, first unique, compression.', src: `import java.util.*;

public class StringBasics {
    static String reverse(String s) {
        char[] c = s.toCharArray();
        for (int l = 0, r = c.length - 1; l < r; l++, r--) { char t = c[l]; c[l] = c[r]; c[r] = t; }
        return new String(c);
    }
    static boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            if (!Character.isLetterOrDigit(s.charAt(l))) l++;
            else if (!Character.isLetterOrDigit(s.charAt(r))) r--;
            else if (Character.toLowerCase(s.charAt(l++)) != Character.toLowerCase(s.charAt(r--))) return false;
        }
        return true;
    }
    static boolean isAnagram(String a, String b) {              // lower-case a–z
        if (a.length() != b.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < a.length(); i++) { count[a.charAt(i) - 'a']++; count[b.charAt(i) - 'a']--; }
        for (int c : count) if (c != 0) return false;
        return true;
    }
    static Optional<Character> firstUnique(String s) {
        Map<Character, Integer> count = new LinkedHashMap<>();
        for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
        for (var e : count.entrySet()) if (e.getValue() == 1) return Optional.of(e.getKey());
        return Optional.empty();
    }
    static String compress(String s) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1, start = 0; i <= s.length(); i++)
            if (i == s.length() || s.charAt(i) != s.charAt(start)) { sb.append(s.charAt(start)).append(i - start); start = i; }
        return sb.toString();
    }
    public static void main(String[] args) {
        System.out.println(reverse("swiss"));
        System.out.println(isPalindrome("No lemon, no melon") + " " + isPalindrome("java") + " " + isPalindrome("., "));
        System.out.println(isAnagram("listen", "silent") + " " + isAnagram("aab", "abb"));
        System.out.println(firstUnique("swiss") + " " + firstUnique("aabb"));
        System.out.println(compress("aaabcc") + " " + compress("aba") + " [" + compress("") + "]");
    }
}
`, out: `ssiws
true false true
true false
Optional[w] Optional.empty
a3b1c2 a1b1a1 []` },
  codes: [{ title: 'JAVA', name: 'Words.java', note: 'Reverse the order of the words, the longest word, anagram groups.', src: `import java.util.*;

public class Words {
    static String reverseOrder(String s) {
        String[] w = s.trim().split("\\\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = w.length - 1; i >= 0; i--) sb.append(w[i]).append(i > 0 ? " " : "");
        return sb.toString();
    }
    static String longest(String s) {
        String best = "";
        for (String w : s.trim().split("\\\\s+")) if (w.length() > best.length()) best = w;
        return best;
    }
    static Collection<List<String>> anagramGroups(String... words) {
        Map<String, List<String>> groups = new TreeMap<>();
        for (String w : words) {
            char[] key = w.toCharArray();
            Arrays.sort(key);
            groups.computeIfAbsent(new String(key), k -> new ArrayList<>()).add(w);
        }
        return groups.values();
    }
    public static void main(String[] args) {
        System.out.println("[" + reverseOrder("  the sky  is blue ") + "]");
        System.out.println(longest("we like short words mostly"));
        System.out.println(anagramGroups("eat", "tea", "tan", "ate", "nat", "bat"));
        System.out.println("a.b.c".split(".").length + " " + "a.b.c".split("\\\\.").length + " " + "".split(" ").length);
    }
}
`, out: `[blue is sky the]
mostly
[[bat], [eat, tea, ate], [tan, nat]]
0 3 1` }, { title: 'JAVA', name: 'Matching.java', note: 'Wildcard with the last star, longest palindrome from the centre, sliding window.', src: `import java.util.*;

public class Matching {
    static boolean matches(String text, String pattern) {
        int t = 0, p = 0, star = -1, mark = 0;
        while (t < text.length()) {
            if (p < pattern.length() && pattern.charAt(p) == '*') { star = p++; mark = t; }          // star = nothing, for now
            else if (p < pattern.length() && (pattern.charAt(p) == '?' || pattern.charAt(p) == text.charAt(t))) { p++; t++; }
            else if (star >= 0) { p = star + 1; t = ++mark; }                                        // star takes one more
            else return false;
        }
        while (p < pattern.length() && pattern.charAt(p) == '*') p++;
        return p == pattern.length();
    }
    static String longestPalindrome(String s) {
        String best = "";
        for (int i = 0; i < s.length(); i++)
            for (int even = 0; even <= 1; even++) {
                int l = i, r = i + even;
                while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
                if (r - l - 1 > best.length()) best = s.substring(l + 1, r);
            }
        return best;
    }
    static int longestWithoutRepeat(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int i = 0; i < s.length(); i++) {
            left = Math.max(left, last.getOrDefault(s.charAt(i), -1) + 1);
            last.put(s.charAt(i), i);
            best = Math.max(best, i - left + 1);
        }
        return best;
    }
    public static void main(String[] args) {
        for (String p : new String[]{"he*o", "h?llo", "*", "he?o", "*l*l*"}) System.out.print(p + "=" + matches("hello", p) + "  ");
        System.out.println();
        System.out.println(longestPalindrome("babbad") + " " + longestPalindrome("abc"));
        System.out.println(longestWithoutRepeat("abcabcbb") + " " + longestWithoutRepeat("abba"));
        System.out.println(("waterbottle" + "waterbottle").contains("erbottlewat"));
    }
}
`, out: `he*o=true  h?llo=true  *=true  he?o=false  *l*l*=true  
abba a
3 2
true` }],
  quiz: [['Why is `result += c` in a loop slow?', ['Characters must be boxed', 'Each time the whole text so far is copied', 'Strings are synchronized'], 1, 'Strings are immutable, so the total is O(n²).'], ['Which key puts anagrams into the same group?', ['The sorted letters', 'The length', 'The first letter'], 0, 'eat, tea and ate all give aet.'], ['How many elements has `"a.b".split(".")`?', ['2', '1', '0'], 2, 'The dot is a regex for any character; all parts are empty and dropped.']],
  cheat: ['`charAt` reads, `char[]` changes, `StringBuilder` builds.', 'Reverse: `new StringBuilder(s).reverse()`; by hand on the `char[]`.', 'Anagram: same length, then `int[26]` +1/−1 or compare sorted.', 'First unique: count, then go through the text again.', 'Compression: loop to `i <= n`, so that the last run is included.', 'Words: `trim().split("\\\\s+")`.', 'Longest palindrome: centres (i, i) and (i, i + 1).', 'Wildcard: remember the last star. Rotation: `(a + a).contains(b)`.', '`split`, `replaceAll` take a regex; `s.chars()` gives `int`.'],
}),
'coding-sorting': lesson({
  min: 27,
  learn: ['Write bubble, selection, insertion, merge and quick sort from memory', 'State best, average and worst case, memory and stability of each', 'Explain the invariant that makes each algorithm correct', 'Avoid the quadratic trap of quicksort on sorted data and duplicates', 'Say what `Arrays.sort` and `List.sort` really use', 'Recognise a broken comparator'],
  met: ['Comparisons', 'Extra memory', 'Stable?'],
  boxes: [['arr', 'Array', 'grid', 'unsorted part'], ['cmp', 'Compare', 'filter', '<, compareTo'], ['move', 'Move', 'cut', 'swap, shift, copy'], ['done', 'Sorted part', 'check', 'grows every round']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ARRAY', c: ['5', '2', '4', '1', '3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why write something that `Arrays.sort` can do?',
      p: ['Nobody writes a sort in a project. In an interview it is asked because in twenty lines it shows everything: nested loops with correct bounds, an invariant, recursion, and above all the reasoning about cost. “Write quicksort” is usually followed by “when is it slow?”, and this second question is the actual one.',
        'Five algorithms are expected. Three simple ones with O(n²): **bubble, selection, insertion**. Two fast ones with O(n log n): **merge** and **quick**. Do not learn them by heart as code, but as one sentence each that says what holds after every round. From that sentence you can always derive the loops again.'],
      c: ['key', 'Learn one sentence per algorithm: what is true after each round?'], on: ['arr'], note: 'after round i …   ← say this sentence before you write the loop', m: ['?', '?', '?'] },
    { tag: 'THEORY', n: 'Vocabulary', h: 'Stable, in place, adaptive',
      p: ['A sort is **stable** if elements with equal keys keep their previous order. With plain numbers you do not notice; with objects you do: if you sort orders by date and then by customer, each customer’s orders are still in date order, but only with a stable algorithm. **In place** means O(1) (or O(log n) for the recursion) extra memory.',
        '**Adaptive** means that data already nearly sorted is processed faster. And comparisons are not everything: selection sort makes few swaps, merge sort many copies. When an interviewer asks “which is best?”, the answer depends on these properties: small or nearly sorted → insertion; must be stable → merge; primitive values in memory → quick.'],
      c: ['key', 'Stable = equal keys keep their order. Needed for sorting by several criteria in succession.'], on: ['cmp'], o: { mem: { c: ['B 2', 'A 1', 'C 2', '→', 'A 1', 'B 2', 'C 2'], hl: [5, 6] } }, note: 'stable: B before C stays B before C, as both have key 2', m: ['–', '–', 'definition'] },
    { tag: 'CASE', n: 'Bubble', h: 'Bubble sort: swap neighbours',
      p: ['Compare neighbours and swap if they are in the wrong order. *After round i the i largest elements are at the end in their final place.* So the inner loop may become shorter each time: `j < n - 1 - i`. The comparison `a[j] > a[j + 1]` with a strict `>` makes it stable; with `>=` equal elements would change places.',
        'With a flag `swapped` you stop as soon as a round runs without a swap. This makes the best case (already sorted) O(n); without the flag it is O(n²) too. The flag is what the interviewer waits for. In practice bubble sort is slower than insertion sort for the same data, since it swaps much more. It is good for explaining and for nothing else.'],
      c: ['tip', 'Without the `swapped` flag, “best case O(n)” is wrong.'], on: ['cmp', 'move', 'done'], o: { mem: { c: ['2', '4', '1', '3', '5'], hl: [4] } }, note: 'if (a[j] > a[j + 1]) { swap(a, j, j + 1); swapped = true; }', m: ['n² / 2, best n', 'O(1)', 'yes'] },
    { tag: 'CASE', n: 'Selection', h: 'Selection sort: fetch the smallest one',
      p: ['Search the smallest element in the unsorted part and swap it to the front. *After round i the i smallest elements are at the front in their final place.* The inner loop only looks for the **index** of the minimum; swapping happens once per round, after the loop. Swapping inside the loop is the most frequent mistake.',
        'It always needs n(n − 1)/2 comparisons, even if everything is sorted already: not adaptive. On the other hand, it makes at most n − 1 swaps, the fewest of all, which counts when writing is expensive. It is **not stable**: {2a, 2b, 1} swaps 2a with the 1, and 2a ends up behind 2b. This example is worth remembering, since you are asked for it.'],
      c: ['warn', 'Selection sort is not stable: the long swap can jump over an equal element.'], on: ['cmp', 'done'], o: { mem: { c: ['1', '2', '4', '5', '3'], hl: [0] } }, note: 'int min = i;   for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;   swap(a, i, min);', m: ['n² / 2 always', 'O(1)', 'no'] },
    { tag: 'CASE', n: 'Insertion', h: 'Insertion sort: like a hand of cards',
      p: ['Take the next element and insert it into the sorted part on the left. *After round i the first i + 1 elements are sorted among themselves*, though not yet in their final place. Keep the element in a variable `key`, shift all larger ones to the right by one, and put `key` into the gap. Shifting is cheaper than swapping.',
        'In the condition `j >= 0 && a[j] > key` the order is important: the bounds check comes first, otherwise `a[-1]` throws. Sorted data needs only n − 1 comparisons, and in general the cost is O(n + number of inversions). So it is excellent for small or nearly sorted data, and that is why the JDK uses it inside its big algorithms for short ranges.'],
      c: ['key', 'Small or nearly sorted: insertion sort beats everything, and the JDK uses it for that.'], on: ['move', 'done'], o: { mem: { c: ['2', '4', '5', '1 ← key', '3'], hl: [0, 1, 2] } }, note: 'int key = a[i], j = i - 1;   while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }   a[j + 1] = key;', m: ['n² / 4, best n', 'O(1)', 'yes'] },
    { tag: 'THEORY', n: 'Merge: split', h: 'Merge sort: halve until nothing is left to sort',
      p: ['Divide and conquer: halve the array, sort both halves recursively, merge them. A range with one element is sorted; that is the end of the recursion. Halving n repeatedly takes log₂ n levels, and on each level merging touches all n elements: together **n log n**, in the best, average and worst case alike. For a million elements that is about 20 million steps instead of 500 billion.',
        'The boundaries are where it goes wrong. Decide on one convention, for example `[lo, hi)` with hi exclusive: end at `hi - lo < 2`, halves `[lo, mid)` and `[mid, hi)`. Then there is no +1 or −1 anywhere. The middle is `(lo + hi) >>> 1` or `lo + (hi - lo) / 2`, so that the sum cannot overflow. The JDK’s own binary search had that error for nine years.'],
      c: ['tip', 'Half-open ranges `[lo, hi)` need no +1 and no −1.'], on: ['arr'], o: { mem: { c: ['5 2 4 1 3', '→ 5 2 | 4 1 3', '→ 5 | 2 | 4 | 1 3', '→ 1 | 3'], hl: [3] } }, note: 'sort(a, tmp, lo, mid);   sort(a, tmp, mid, hi);   merge(a, tmp, lo, mid, hi);', m: ['n log n', 'O(n)', 'yes'] },
    { tag: 'SOLUTION', n: 'Merge: join', h: 'Merge two sorted parts',
      p: ['Two indices, one in each half; always copy the smaller head into the buffer. If one half is empty, the rest of the other follows. The comparison must be `left <= right`: on equality the **left** one is taken, and that makes merge sort stable. With `<` it would still sort correctly, but no longer stably. Create the buffer once outside and pass it on, not anew in each call.',
        'Merging is a question of its own: “merge two sorted arrays”, “merge sorted lists”, and with a heap “merge k sorted files”. In the variant “the first array has enough space at the end” you merge **from the back**, so that nothing is overwritten. And since merging only reads forwards, merge sort is also suitable for linked lists and for data that does not fit into memory.'],
      c: ['key', '`<=` takes the left element on a tie. That is the whole stability of merge sort.'], on: ['cmp', 'move', 'done'], o: { mem: { c: ['[2 5]', '[1 3 4]', '→ 1', '2', '3', '4', '5'], hl: [2, 3, 4, 5, 6] } }, note: 'a[k] = (i < mid && (j >= hi || tmp[i] <= tmp[j])) ? tmp[i++] : tmp[j++];', m: ['n per level', 'O(n)', 'yes'] },
    { tag: 'THEORY', n: 'Quick: partition', h: 'Quicksort: put one element in its final place',
      p: ['Choose a **pivot**, move everything smaller to its left and everything larger to its right. *After the partition the pivot is in its final place.* Then sort both sides recursively; no merging is needed. The work happens before the recursion, with merge sort after it.',
        'The Lomuto partition is the easiest to write: pivot at the end, `i` marks the border of the smaller ones. For every `j`: if `a[j] < pivot`, swap it to position `i` and move `i` on. Finally swap the pivot to position `i`. Hoare’s version with two pointers running towards each other makes fewer swaps, but it is easier to get wrong. Take Lomuto and explain it cleanly.'],
      c: ['key', 'Quick: work first, then recursion. Merge: recursion first, then work.'], on: ['cmp', 'move'], o: { mem: { c: ['2', '1', '3 ← pivot', '5', '4'], hl: [2] } }, note: 'for (int j = lo; j < hi; j++) if (a[j] < pivot) swap(a, i++, j);   swap(a, i, hi);', m: ['n per level', 'O(log n)', 'no'] },
    { tag: 'PROBLEM', n: 'Quick: worst case', h: 'Sorted input makes the naive quicksort quadratic',
      p: ['If the pivot is always the last element and the array is **already sorted**, one side is empty and the other has n − 1 elements. Instead of log n there are n levels: O(n²) comparisons and a recursion depth of n, which means a `StackOverflowError` for some tens of thousands of elements. Sorted input is not exotic but the normal case in practice.',
        'Remedies: a **random pivot** or the *median of three* (first, middle, last). That makes the bad case extremely unlikely. In addition: recurse only into the smaller side and handle the larger one in a loop; then the depth stays at log n even in the worst case. The average is n log n, with small constants, because it works in place and close together in memory.'],
      c: ['warn', 'Pivot = last element + sorted input = O(n²) and a deep stack.'], bad: ['cmp'], o: { mem: { c: ['1', '2', '3', '4', '5 ← pivot'], hl: [4] } }, note: 'swap(a, lo + ThreadLocalRandom.current().nextInt(hi - lo + 1), hi);   // random pivot', m: ['avg n log n, worst n²', 'O(log n)', 'no'] },
    { tag: 'SOLUTION', n: 'Three-way', h: 'Many duplicates: three parts instead of two',
      p: ['If all elements are equal, even a random pivot does not help: nothing is smaller, so one side is empty again and it is O(n²). The **three-way partition** (Dijkstra’s Dutch national flag) forms three parts: smaller, equal, larger. The equal ones are finished and are not touched again. An array with few different values is then sorted in almost linear time.',
        'Three pointers: `lt` is the end of the smaller part, `gt` the start of the larger one, `i` runs. Smaller → swap to `lt`, both on. Larger → swap to `gt`, only `gt` back, as the element that arrives has not been examined yet. Equal → `i` on. The same method solves the popular question “sort an array of 0, 1 and 2 in one pass”.'],
      c: ['tip', '“Sort 0s, 1s and 2s” is the three-way partition with pivot 1.'], on: ['cmp', 'move', 'done'], o: { mem: { c: ['1', '1', '3', '3', '3', '5', '4'], hl: [2, 3, 4] } }, note: 'if (a[i] < p) swap(a, lt++, i++);  else if (a[i] > p) swap(a, i, gt--);  else i++;', m: ['n log n', 'O(log n)', 'no'] },
    { tag: 'THEORY', n: 'Limits', h: 'Faster than n log n is only possible without comparing',
      p: ['A comparison has two outcomes, and there are n! possible orders. To tell them apart you need at least log₂(n!) ≈ n log n comparisons. So no comparison sort can be better in the general case. **Heap sort** also reaches this bound: O(n log n) in the worst case, in place, but not stable and in practice slower than quicksort, since it jumps around in memory.',
        '**Counting sort** avoids the bound, because it does not compare: count how often each value occurs and write them out in order. O(n + k) for k possible values. Perfect for ages, marks or bytes, useless for arbitrary `int` values. **Radix sort** applies it digit by digit. If the interviewer says “the values are between 0 and 100”, this is the hint.'],
      c: ['key', 'Comparison sorts: at least n log n. Small range of values: counting sort, O(n + k).'], on: ['cmp'], o: { mem: { c: ['0: 2×', '1: 0×', '2: 3×', '3: 1×', '→ 0 0 2 2 2 3'], hl: [4] } }, note: 'for (int x : a) count[x]++;   // then write each value count[x] times', m: ['0 (counts)', 'O(k)', 'possible'] },
    { tag: 'CONCEPT', n: 'In the JDK', h: 'What `Arrays.sort` does',
      p: ['For **primitive** types a *dual-pivot quicksort* runs: two pivots, three parts, insertion sort for short ranges, and a switch to heap sort if the recursion becomes too deep, so that O(n²) is ruled out. Stability is irrelevant, as equal `int` values cannot be told apart. For `byte` and larger `char` or `short` arrays counting sort is used.',
        'For **objects** `Arrays.sort` and `List.sort` use **TimSort**: a merge sort that looks for runs that are already sorted and extends short ones with insertion sort. It is stable, guaranteed by the documentation, and needs only n − 1 comparisons for sorted data. `Arrays.parallelSort` splits large arrays over several cores; with only a few thousand elements it is not worthwhile.'],
      c: ['key', 'Primitives: dual-pivot quicksort, not stable. Objects: TimSort, stable.'], on: ['done'], note: 'Arrays.sort(int[]) → DualPivotQuicksort      Arrays.sort(T[], cmp), List.sort → TimSort', m: ['n log n', 'O(log n) / O(n)', 'objects only'], v: 'Java 7+' },
    { tag: 'PROBLEM', n: 'Comparator', h: 'A comparator that lies',
      p: ['`(a, b) -> a - b` looks neat and is wrong: for large values with different signs the subtraction **overflows**, and 2 000 000 000 counts as smaller than −2 000 000 000. Use `Integer.compare(a, b)` or `Comparator.naturalOrder()`. Just as wrong is `a < b ? -1 : 1`: for equal elements it says “larger” both ways round.',
        'TimSort sometimes notices such contradictions and throws `IllegalArgumentException: Comparison method violates its general contract!`. *Sometimes*: it depends on the data and only happens from 32 elements on. So the tests are green, and the exception comes in production. A comparator must be consistent: sgn(a, b) = −sgn(b, a), transitive, and 0 for equal ones.'],
      c: ['warn', 'Never subtract in a comparator. `Integer.compare` costs nothing.'], bad: ['cmp'], note: '2_000_000_000 - (-2_000_000_000) = -294967296   → “smaller”', m: ['wrong', '–', '–'] },
    { tag: 'RECAP', n: 'Rules', h: 'The table you are asked for',
      p: ['If you can reproduce this table and write merge and quick sort without help, you are prepared. For each algorithm add the sentence about what holds after a round.',
        'The usual closing question is “which one would you use?”: the library, always, and then say why: TimSort for objects, dual-pivot quicksort for primitives, counting sort if the range of values is small.'],
      table: [['Algorithm', 'Best', 'Average', 'Worst', 'Memory', 'Stable'], ['Bubble', 'n (flag)', 'n²', 'n²', '1', 'yes'], ['Selection', 'n²', 'n²', 'n²', '1', 'no'], ['Insertion', 'n', 'n²', 'n²', '1', 'yes'], ['Merge', 'n log n', 'n log n', 'n log n', 'n', 'yes'], ['Quick', 'n log n', 'n log n', 'n²', 'log n', 'no'], ['Heap', 'n log n', 'n log n', 'n log n', '1', 'no'], ['Counting', 'n + k', 'n + k', 'n + k', 'k (+ n)', 'if built so'], ['TimSort', 'n', 'n log n', 'n log n', 'n', 'yes']],
      c: ['key', 'Stable: bubble, insertion, merge. Not stable: selection, quick, heap.'], on: ['arr', 'cmp', 'move', 'done'], note: 'small / nearly sorted → insertion · stable → merge · primitives → quick · small range → counting', m: ['–', '–', '–'] },
  ],
  code: { title: 'JAVA', name: 'SimpleSorts.java', note: 'The three simple ones, with the array after each round. Good to replay in the visualizer.', src: `import java.util.*;

public class SimpleSorts {
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    static void bubble(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < a.length - 1 - i; j++)
                if (a[j] > a[j + 1]) { swap(a, j, j + 1); swapped = true; }
            System.out.println("  " + Arrays.toString(a));
            if (!swapped) return;                       // nothing moved: sorted
        }
    }
    static void selection(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) if (a[j] < a[min]) min = j;
            swap(a, i, min);                            // one swap per round, after the search
            System.out.println("  " + Arrays.toString(a));
        }
    }
    static void insertion(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
            a[j + 1] = key;
            System.out.println("  " + Arrays.toString(a));
        }
    }
    public static void main(String[] args) {
        System.out.println("bubble");    bubble(new int[]{2, 1, 3, 5, 4});
        System.out.println("selection"); selection(new int[]{5, 2, 4, 1, 3});
        System.out.println("insertion"); insertion(new int[]{5, 2, 4, 1, 3});
    }
}
`, out: `bubble
  [1, 2, 3, 4, 5]
  [1, 2, 3, 4, 5]
selection
  [1, 2, 4, 5, 3]
  [1, 2, 4, 5, 3]
  [1, 2, 3, 5, 4]
  [1, 2, 3, 4, 5]
insertion
  [2, 5, 4, 1, 3]
  [2, 4, 5, 1, 3]
  [1, 2, 4, 5, 3]
  [1, 2, 3, 4, 5]` },
  codes: [{ title: 'JAVA', name: 'FastSorts.java', note: 'Merge sort with half-open ranges, quicksort with a three-way partition.', src: `import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

public class FastSorts {
    static void mergeSort(int[] a) { mergeSort(a, new int[a.length], 0, a.length); }

    static void mergeSort(int[] a, int[] tmp, int lo, int hi) {          // range [lo, hi)
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        mergeSort(a, tmp, lo, mid);
        mergeSort(a, tmp, mid, hi);
        System.arraycopy(a, lo, tmp, lo, hi - lo);
        for (int k = lo, i = lo, j = mid; k < hi; k++)
            a[k] = i < mid && (j >= hi || tmp[i] <= tmp[j]) ? tmp[i++] : tmp[j++];   // <= keeps it stable
    }
    static void quickSort(int[] a, int lo, int hi) {                     // range [lo, hi]
        while (lo < hi) {
            int p = a[ThreadLocalRandom.current().nextInt(lo, hi + 1)];  // random pivot
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (a[i] < p) swap(a, lt++, i++);
                else if (a[i] > p) swap(a, i, gt--);
                else i++;
            }                                                            // [lo, lt) < p, [lt, gt] = p, (gt, hi] > p
            if (lt - lo < hi - gt) { quickSort(a, lo, lt - 1); lo = gt + 1; }   // recurse into the smaller side
            else { quickSort(a, gt + 1, hi); hi = lt - 1; }
        }
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    public static void main(String[] args) {
        int[] a = {5, 2, 4, 1, 3, 2}, b = a.clone();
        mergeSort(a);
        quickSort(b, 0, b.length - 1);
        System.out.println(Arrays.toString(a) + " " + Arrays.toString(b));

        int[] sorted = new int[200_000], same = new int[200_000];
        for (int i = 0; i < sorted.length; i++) sorted[i] = i;
        quickSort(sorted, 0, sorted.length - 1);                         // no StackOverflowError
        quickSort(same, 0, same.length - 1);                             // one partition is enough
        System.out.println("sorted and equal input: fine");

        Random rnd = new Random(1);
        int bad = 0;
        for (int t = 0; t < 500; t++) {
            int[] x = rnd.ints(rnd.nextInt(30), -9, 9).toArray(), y = x.clone(), want = x.clone();
            Arrays.sort(want);
            mergeSort(x);
            quickSort(y, 0, y.length - 1);
            if (!Arrays.equals(x, want) || !Arrays.equals(y, want)) bad++;
        }
        System.out.println("500 random arrays, wrong: " + bad);
    }
}
`, noviz: true, out: `[1, 2, 2, 3, 4, 5] [1, 2, 2, 3, 4, 5]
sorted and equal input: fine
500 random arrays, wrong: 0` }, { title: 'JAVA', name: 'StableOrNot.java', note: 'Stability made visible, and the comparator that overflows.', src: `import java.util.*;

public class StableOrNot {
    record Card(int rank, String suit) { public String toString() { return rank + suit; } }

    static void selection(Card[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) if (a[j].rank() < a[min].rank()) min = j;
            Card t = a[i]; a[i] = a[min]; a[min] = t;
        }
    }
    static void insertion(Card[] a) {
        for (int i = 1; i < a.length; i++) {
            Card key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j].rank() > key.rank()) { a[j + 1] = a[j]; j--; }
            a[j + 1] = key;
        }
    }
    static int[] countingSort(int[] a, int max) {
        int[] count = new int[max + 1], out = new int[a.length];
        for (int x : a) count[x]++;
        int k = 0;
        for (int v = 0; v <= max; v++) while (count[v]-- > 0) out[k++] = v;
        return out;
    }
    public static void main(String[] args) {
        Card[] cards = {new Card(2, "a"), new Card(2, "b"), new Card(1, "c")};
        Card[] x = cards.clone(), y = cards.clone(), z = cards.clone();
        selection(x);
        insertion(y);
        Arrays.sort(z, Comparator.comparingInt(Card::rank));
        System.out.println("selection " + Arrays.toString(x) + "   insertion " + Arrays.toString(y) + "   TimSort " + Arrays.toString(z));

        List<Integer> list = new ArrayList<>(List.of(2_000_000_000, -2_000_000_000, 0));
        list.sort((p, q) -> p - q);
        System.out.println("subtract " + list);
        list.sort(Integer::compare);
        System.out.println("compare  " + list);
        System.out.println(Arrays.toString(countingSort(new int[]{2, 0, 3, 2, 0, 2}, 3)));
    }
}
`, out: `selection [1c, 2b, 2a]   insertion [1c, 2a, 2b]   TimSort [1c, 2a, 2b]
subtract [2000000000, -2000000000, 0]
compare  [-2000000000, 0, 2000000000]
[0, 0, 2, 2, 2, 3]` }],
  quiz: [['Which of these is not stable?', ['Insertion sort', 'Merge sort', 'Selection sort'], 2, 'Its long swap can carry an element past an equal one.'], ['When does a quicksort with the last element as pivot become quadratic?', ['With already sorted input', 'With random input', 'Never'], 0, 'One side is empty in every partition.'], ['What does `List.sort` use?', ['Dual-pivot quicksort', 'TimSort', 'Heap sort'], 1, 'Stable, and linear for data that is already sorted.']],
  cheat: ['Bubble: the largest go to the end; flag for best case n; stable.', 'Selection: search the minimum, one swap; always n²; not stable.', 'Insertion: shift, insert; best n; stable; good when small.', 'Merge: split, sort, merge with `<=`; n log n always; O(n) memory; stable.', 'Quick: partition, then recurse; random pivot; three-way for duplicates.', 'Bound for comparison sorts: n log n. Counting sort: n + k.', 'JDK: primitives dual-pivot quicksort, objects TimSort.', 'Comparator: `Integer.compare`, never `a - b`.'],
}),
'coding-with-streams': lesson({
  min: 25,
  learn: ['Translate a loop into source, intermediate steps and terminal operation', 'Solve the number, array and string questions of this module with streams', 'Use `groupingBy` with a downstream collector and a chosen map', 'Get indices, pairs and running state into a stream, or decide against it', 'Avoid boxing, side effects and reused streams', 'Say when the loop is the better answer'],
  met: ['Source', 'Steps', 'Result'],
  boxes: [['src', 'Source', 'db', 'range, chars, array'], ['mid', 'Intermediate', 'filter', 'filter, map, sorted'], ['term', 'Terminal', 'bolt', 'sum, collect, findFirst'], ['out', 'Result', 'check', 'value, list, map']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ELEMENTS', c: ['5', '3', '8', '3', '1'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Now do the same with streams”',
      p: ['This sentence follows almost every solution with a loop, above all in interviews for Java 8+ projects. It tests whether you think in steps: *where do the elements come from, what happens to each, what should come out?* Those are source, intermediate operations and terminal operation. If you name these three before typing, the code writes itself.',
        'This lesson takes the questions of the last five lessons and solves them again. Module 15 covered how streams work internally; here it is about **recognising patterns**: counting is `groupingBy`, finding is `filter` plus `findFirst`, digits are a `chars()` stream. And it is about the honest answer when a stream does not fit, because this question comes as well.'],
      c: ['key', 'Source → steps → result. Say the three parts before you write.'], on: ['src', 'mid', 'term'], f: [['src', 'mid', 'data', ''], ['mid', 'term', 'data', ''], ['term', 'out', 'good', '']], note: 'for + if + sum++   ⇒   stream.filter(…).count()', m: ['?', '?', '?'], },
    { tag: 'THEORY', n: 'Sources', h: 'Choose the source: this is half of the solution',
      p: ['Numbers from a to b: `IntStream.rangeClosed(a, b)`. An `int[]`: `Arrays.stream(a)`, an `IntStream`. A text: `s.chars()`, also an `IntStream`, with `mapToObj(c -> (char) c)` for characters. Words: `Arrays.stream(s.split(" "))` or `Pattern.splitAsStream`. A map: `map.entrySet().stream()`. An endless sequence: `Stream.iterate(seed, f)` with `limit`.',
        '`Stream.of(intArray)` is the trap: it gives a `Stream<int[]>` with **one** element. `Arrays.asList(intArray)` has the same problem. And distinguish `IntStream` from `Stream<Integer>`: only the first has `sum()`, `average()` and `max()` without a comparator. `boxed()` leads to objects, `mapToInt` back.'],
      c: ['warn', '`Stream.of(int[])` contains one element: the array. Use `Arrays.stream`.'], on: ['src'], o: { mem: { c: ['range', 'Arrays.stream', 'chars()', 'split', 'entrySet', 'iterate'], hl: [0, 1, 2, 3, 4, 5] } }, note: 'Arrays.stream(new int[]{1, 2}).sum()  → 3      Stream.of(new int[]{1, 2}).count()  → 1', m: ['6 sources', '–', '–'] },
    { tag: 'CASE', n: 'Numbers', h: 'Prime, factorial, perfect, Fibonacci',
      p: ['**Prime**: no divisor in 2 to √n, that is `noneMatch`. **Factorial**: a product, that is `reduce(1, (a, b) -> a * b)` on a `LongStream`; for large values `mapToObj(BigInteger::valueOf).reduce(BigInteger.ONE, BigInteger::multiply)`. **Perfect**: filter the divisors, `sum()`, compare. **Digit sum**: `String.valueOf(n).chars().map(c -> c - \'0\').sum()`.',
        '**Fibonacci** needs two previous values, and a stream element only knows itself. The trick is to make the state the element: `Stream.iterate(new long[]{0, 1}, f -> new long[]{f[1], f[0] + f[1]})`, then take `f[0]`. The overflow rules of lesson 1 are unchanged: `reduce` on `int` calculates 13! just as wrongly as the loop does.'],
      c: ['tip', 'If a step needs two values, make the pair the element.'], on: ['src', 'term'], o: { mem: { c: ['[0,1]', '[1,1]', '[1,2]', '[2,3]', '[3,5]', '[5,8]'], hl: [] } }, note: 'n > 1 && IntStream.rangeClosed(2, (int) Math.sqrt(n)).noneMatch(i -> n % i == 0)', m: ['2 … √n', 'noneMatch', 'boolean'] },
    { tag: 'CASE', n: 'Second largest', h: 'Min, max, second largest, top k',
      p: ['`Arrays.stream(a).max()` returns an `OptionalInt`, so the empty array is dealt with properly. **Second largest**: `boxed().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()`. Leave out `distinct()` and duplicates of the maximum count too: this is the same clarification as in the loop version. For the top k replace `skip` and `findFirst` by `limit(k).toList()`.',
        'An `IntStream` has no `sorted(comparator)`, therefore the `boxed()`. Be honest about the cost: sorting is O(n log n), the loop with two variables O(n). For a list in memory nobody notices; for “second highest salary among millions of rows” the database does it anyway. Say the sentence before the interviewer asks.'],
      c: ['key', 'distinct → sorted descending → skip(k − 1) → findFirst: the k-th largest.'], on: ['mid', 'term'], o: { mem: { c: ['5 3 8 3 1', '→ 5 3 8 1', '→ 8 5 3 1', '→ 5'], hl: [3] } }, note: 'Arrays.stream(a).boxed().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()', m: ['int[]', '4 steps', 'Optional[5]'], hub: [['sql', 'ranking-functions']] },
    { tag: 'SOLUTION', n: 'Counting', h: 'Frequency: `groupingBy` with `counting`',
      p: ['The most important pattern of all: `collect(Collectors.groupingBy(x -> x, Collectors.counting()))`. The first argument says *into which group*, the second *what happens to each group*. The result is a `Map<T, Long>`; it is `Long`, not `Integer`, and `count == 1` works there because of unboxing, whereas `equals(1)` is always false.',
        'The order: without anything else the map is a `HashMap`. In the form with three arguments you determine it: `groupingBy(f, LinkedHashMap::new, counting())` keeps the order of occurrence, `TreeMap::new` sorts. From here follow: duplicates (`filter(e -> e.getValue() > 1)`), most frequent (`max(Map.Entry.comparingByValue())`), first unique (LinkedHashMap plus `findFirst`).'],
      c: ['key', '`groupingBy(what, which map, what to do with the group)`.'], on: ['term', 'out'], o: { mem: { c: ['5 → 1', '3 → 2', '8 → 1', '1 → 1'], hl: [1] } }, note: 'groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting())', m: ['Stream<T>', 'collect', 'Map<T, Long>'], hub: [['sql', 'group-by-having']] },
    { tag: 'CASE', n: 'Duplicates', h: 'Find duplicates, and remove them',
      p: ['Remove: `distinct()`, the order stays. Find: group and filter by count > 1, in two stages with a map in between. The short form `filter(x -> !seen.add(x))` with an outer `Set` is popular and works sequentially, but it has a **side effect**: the lambda changes state outside. In a parallel stream it breaks, and some interviewers will object.',
        'So show the clean version first and mention the short one with its restriction. `distinct()` uses `equals` and `hashCode`: for your own classes without these methods nothing is removed. For “distinct by one field”, for example one employee per department, there is `toMap(Employee::dept, e -> e, (a, b) -> a, LinkedHashMap::new).values()`.'],
      c: ['warn', '`filter(x -> !seen.add(x))` has a side effect. Fine sequentially, wrong in parallel.'], on: ['mid'], note: 'map.entrySet().stream().filter(e -> e.getValue() > 1).map(Map.Entry::getKey).toList()', m: ['Stream<T>', 'group, filter', '[3]'] },
    { tag: 'CASE', n: 'Strings', h: 'Reverse, palindrome, anagram, vowels',
      p: ['**Vowels**: `s.chars().filter(c -> "aeiou".indexOf(c) >= 0).count()`. **Palindrome**: `IntStream.range(0, n / 2).allMatch(i -> s.charAt(i) == s.charAt(n - 1 - i))`, clear and with early exit. **Anagram**: compare the sorted characters, `s.chars().sorted().toArray()` for both, with `Arrays.equals`.',
        '**First unique character**: count in a `LinkedHashMap`, then filter the entries by 1 and `findFirst`. **Reverse**: `IntStream.range(0, n).mapToObj(i -> s.charAt(n - 1 - i))…joining()` is possible. The version with `reduce("", (r, c) -> c + r)` is found on many websites and copies the text in every step, O(n²). For reversing `StringBuilder.reverse()` remains the right answer.'],
      c: ['tip', 'An index stream, `IntStream.range(0, n)`, solves everything that needs positions.'], on: ['src', 'mid', 'term'], o: { mem: { c: ['s', 'w', 'i', 's', 's'], hl: [1] } }, note: 's.chars().mapToObj(c -> (char) c).collect(Collectors.groupingBy(c -> c, LinkedHashMap::new, Collectors.counting()))', m: ['chars()', '2–4', 'by question'] },
    { tag: 'CASE', n: 'Words', h: 'Words: longest, count, group, join',
      p: ['**Longest word**: `max(Comparator.comparingInt(String::length))`. On ties, which one is returned? In the JDK `max` keeps the **first** of equal ones for an ordered stream, like the loop with `>` (`BinaryOperator.maxBy` tests `>= 0`), but the documentation of `max` does not promise it. If the rule matters, write it down: a second criterion with `thenComparing`, or `reduce((a, b) -> b.length() >= a.length() ? b : a)` for the last one.',
        '**Reverse each word**: `map(w -> new StringBuilder(w).reverse().toString())` plus `Collectors.joining(" ")`. **Capitalise**: `map(w -> Character.toUpperCase(w.charAt(0)) + w.substring(1))`. **Group anagrams**: `groupingBy(sortedLetters)`. **All words from lines**: `flatMap(line -> Arrays.stream(line.split(" ")))`. `flatMap` is the answer whenever one element becomes several.'],
      c: ['tip', 'If ties matter, say the rule in the comparator instead of relying on `max`.'], on: ['mid', 'term'], o: { mem: { c: ['we', 'like', 'short', 'words'], hl: [2, 3] } }, note: 'lines.flatMap(l -> Arrays.stream(l.split("\\\\s+"))).map(String::toLowerCase).distinct().sorted().toList()', m: ['lines', 'flatMap', 'words'] },
    { tag: 'CASE', n: 'Two results', h: 'Partition and two results in one pass',
      p: ['Separate even and odd: `partitioningBy(x -> x % 2 == 0)`. The map always has both keys, `true` and `false`, even if one list is empty; `groupingBy` would leave the key out, and `get` would return null. As with `groupingBy`, a second collector is possible: `partitioningBy(p, counting())`.',
        'Min, max, sum and average at the same time: `summaryStatistics()`. Two *different* results: `teeing(collectorA, collectorB, merge)`, since Java 12, for example min and max of objects or “sum and count”. Running through the data twice would be fine for a list as well, but not for a stream that can only be read once.'],
      c: ['key', 'Yes/no question → `partitioningBy`: both keys always exist.'], on: ['term', 'out'], o: { mem: { c: ['false: 5 3 3 1', 'true: 8'], hl: [0, 1] } }, v: 'Java 12: teeing', note: 'IntSummaryStatistics st = Arrays.stream(a).summaryStatistics();   // min, max, sum, average, count', m: ['int[]', 'collect', '2 groups'] },
    { tag: 'CASE', n: 'By frequency', h: 'Sort by frequency, and by values of a map',
      p: ['Count first, then sort the entries: `sorted(Map.Entry.<Integer, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))`. The explicit types `<Integer, Long>` are needed, since the compiler cannot infer them through `.reversed()`. That is a well-known stumbling block at the whiteboard; naming it saves you five minutes of searching.',
        'To repeat each value as often as it occurs: `flatMap(e -> Stream.generate(e::getKey).limit(e.getValue()))` or `Collections.nCopies`. If you need a sorted *map* as the result, collect with `toMap(…, …, (a, b) -> a, LinkedHashMap::new)`; an ordinary `toMap` gives a `HashMap` and loses the order that you have just produced.'],
      c: ['warn', 'After sorting, collect into a `LinkedHashMap`, otherwise the order is lost.'], on: ['mid', 'term'], o: { mem: { c: ['3 → 2', '1 → 1', '5 → 1', '8 → 1'], hl: [0] } }, note: 'Map.Entry.<Integer, Long>comparingByValue().reversed()', m: ['entrySet', 'sorted', 'ordered'] },
    { tag: 'CASE', n: 'Indices and pairs', h: 'Pairs, neighbours, index',
      p: ['A stream has no index. Whoever needs one streams the **indices**: `IntStream.range(0, a.length).filter(i -> a[i] == max)`. All pairs with a given sum: outer index i, inner index from i + 1, joined with `flatMap`. That is O(n²), and the version with a map from the array lesson is better; as a stream it only looks nicer.',
        'Neighbours, for example “is it sorted?”: `IntStream.range(1, n).allMatch(i -> a[i - 1] <= a[i])`. Since Java 24 there are **gatherers**: `gather(Gatherers.windowSliding(2))` supplies neighbours directly, `windowFixed(3)` blocks of three, and `scan` running sums. Before that, such state between elements was the point at which streams were at an end.'],
      c: ['tip', 'Need the index? Stream the indices, not the elements.'], on: ['src', 'mid'], o: { mem: { c: ['0: 5', '1: 3', '2: 8', '3: 3', '4: 1'], hl: [1, 3] } }, v: 'Java 24: gatherers', note: 'IntStream.range(0, a.length).filter(i -> a[i] == 3).boxed().toList()   → [1, 3]', m: ['0 … n−1', 'filter', '[1, 3]'] },
    { tag: 'PROBLEM', n: 'Traps', h: 'Mistakes that are seen at once',
      p: ['**Reusing a stream**: the second terminal operation throws an `IllegalStateException`. **No terminal operation**: nothing happens at all, as intermediate steps are lazy. **`sorted()` after `limit()`** sorts only the first few. **`toList()`** returns an unmodifiable list, `Collectors.toList()` in practice an `ArrayList`. **`toMap` with duplicate keys** throws without a merge function.',
        '**`forEach` with `list.add`** is a loop in disguise and unsafe in parallel; `toList()` is the right way. **Changing local variables** does not compile, because they must be effectively final, and `int[] count = {0}` as a way round is a sign that `count()` or `reduce` is meant. **`parallel()`** for a hundred elements makes it slower.'],
      c: ['warn', '`forEach(list::add)` is a loop in disguise. Use `toList()`.'], bad: ['mid', 'term'], note: 'Stream<Integer> s = list.stream();  s.count();  s.count();  // IllegalStateException', m: ['–', '–', 'error'] },
    { tag: 'TRADE-OFF', n: 'Loop or stream', h: 'When the loop is the better answer',
      p: ['Streams win with *filter, transform, group, summarise*: the code says what, not how. Loops win when several pieces of state change at once (equilibrium index, sliding window, Euclid), when you jump through positions, when you change an array in place, when checked exceptions occur, or when every nanosecond counts for primitive values.',
        'An answer that convinces: “As a stream it would be possible, but I would have to smuggle state into a lambda; here the loop is clearer.” Nobody expects a sorting algorithm with streams. Conversely, a loop with a `HashMap`, `containsKey` and `put` for counting looks like Java 7 today. Know both and choose with a reason.'],
      table: [['Task', 'Better as'], ['count, group, join, top k', 'stream'], ['find first, all match', 'stream'], ['two pointers, in place', 'loop'], ['running state, early exit with result', 'loop (or gatherer)'], ['checked exceptions', 'loop']],
      c: ['key', 'If the lambda has to change outer state, write a loop.'], on: ['src', 'mid', 'term', 'out'], note: 'what → stream      how, with state → loop', m: ['–', '–', 'reason'] },
    { tag: 'RECAP', n: 'Rules', h: 'All patterns on one page',
      p: ['Practise it like vocabulary: cover the right column and write the pipeline. Ten of these lines answer the great majority of stream questions.',
        'In the interview: say source, steps, result; then type; then name the cost and one edge case (empty, duplicates).'],
      table: [['Question', 'Pipeline'], ['Prime', '`rangeClosed(2, √n).noneMatch(n % i == 0)`'], ['Digit sum', '`String.valueOf(n).chars().map(c - \'0\').sum()`'], ['k-th largest', '`distinct, sorted(reverse), skip(k-1), findFirst`'], ['Frequency', '`groupingBy(identity, LinkedHashMap::new, counting())`'], ['Duplicates', 'frequency, then `filter(count > 1)`'], ['First unique', 'frequency in order, `filter(count == 1).findFirst`'], ['Palindrome', '`range(0, n/2).allMatch(…)`'], ['Longest word', '`max(comparingInt(String::length))`'], ['Words from lines', '`flatMap`'], ['Even / odd', '`partitioningBy`'], ['Positions', '`range(0, n).filter(…)`']],
      c: ['key', 'Counting = groupingBy. Finding = filter + findFirst. Positions = range.'], on: ['out'], note: 'source → steps → result → cost → edge case', m: ['6 sources', '10 patterns', 'done'] },
  ],
  code: { title: 'JAVA', name: 'NumbersAndArrays.java', note: 'The number and array questions as pipelines.', noviz: true, src: `import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

public class NumbersAndArrays {
    static boolean isPrime(int n) { return n > 1 && IntStream.rangeClosed(2, (int) Math.sqrt(n)).noneMatch(i -> n % i == 0); }
    static boolean isPerfect(int n) { return n > 1 && IntStream.rangeClosed(1, n / 2).filter(i -> n % i == 0).sum() == n; }
    static int digitSum(int n) { return String.valueOf(Math.abs((long) n)).chars().map(c -> c - '0').sum(); }

    static Optional<Integer> kthLargest(int[] a, int k) {
        return Arrays.stream(a).boxed().distinct().sorted(Comparator.reverseOrder()).skip(k - 1).findFirst();
    }
    static <T> Map<T, Long> frequency(Stream<T> s) {
        return s.collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
    }
    public static void main(String[] args) {
        System.out.println("primes    " + IntStream.rangeClosed(1, 30).filter(NumbersAndArrays::isPrime).boxed().toList());
        System.out.println("perfect   " + IntStream.rangeClosed(1, 500).filter(NumbersAndArrays::isPerfect).boxed().toList());
        System.out.println("20!       " + LongStream.rangeClosed(1, 20).reduce(1, (x, y) -> x * y));
        System.out.println("Fibonacci " + Stream.iterate(new long[]{0, 1}, f -> new long[]{f[1], f[0] + f[1]}).limit(10).map(f -> f[0]).toList());
        System.out.println("digits    " + digitSum(9875));

        int[] a = {5, 3, 8, 3, 1};
        System.out.println("2nd       " + kthLargest(a, 2) + " " + kthLargest(new int[]{4, 4}, 2));
        Map<Integer, Long> freq = frequency(Arrays.stream(a).boxed());
        System.out.println("frequency " + freq);
        System.out.println("duplicate " + freq.entrySet().stream().filter(e -> e.getValue() > 1).map(Map.Entry::getKey).toList());
        System.out.println("by count  " + freq.entrySet().stream()
                .sorted(Map.Entry.<Integer, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
                .flatMap(e -> Collections.nCopies(e.getValue().intValue(), e.getKey()).stream()).toList());
        System.out.println("even/odd  " + Arrays.stream(a).boxed().collect(Collectors.partitioningBy(x -> x % 2 == 0)));
        System.out.println("index of 3 " + IntStream.range(0, a.length).filter(i -> a[i] == 3).boxed().toList());
        System.out.println("sorted?   " + IntStream.range(1, a.length).allMatch(i -> a[i - 1] <= a[i]));
        System.out.println(Arrays.stream(a).summaryStatistics().getMax() + " max of " + Arrays.stream(a).summaryStatistics().getCount());
    }
}
`, out: `primes    [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
perfect   [6, 28, 496]
20!       2432902008176640000
Fibonacci [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
digits    29
2nd       Optional[5] Optional.empty
frequency {5=1, 3=2, 8=1, 1=1}
duplicate [3]
by count  [3, 3, 1, 5, 8]
even/odd  {false=[5, 3, 3, 1], true=[8]}
index of 3 [1, 3]
sorted?   false
8 max of 5` },
  codes: [{ title: 'JAVA', name: 'TextQuestions.java', note: 'The string questions as pipelines.', noviz: true, src: `import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

public class TextQuestions {
    static boolean isPalindrome(String s) {
        int n = s.length();
        return IntStream.range(0, n / 2).allMatch(i -> s.charAt(i) == s.charAt(n - 1 - i));
    }
    static boolean isAnagram(String a, String b) {
        return Arrays.equals(a.chars().sorted().toArray(), b.chars().sorted().toArray());
    }
    static Map<Character, Long> frequency(String s) {
        return s.chars().mapToObj(c -> (char) c).collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
    }
    static Optional<Character> firstUnique(String s) {
        return frequency(s).entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst();
    }
    static String letters(String w) { return w.chars().sorted().mapToObj(c -> String.valueOf((char) c)).collect(Collectors.joining()); }

    public static void main(String[] args) {
        System.out.println(isPalindrome("level") + " " + isPalindrome("java") + " " + isAnagram("listen", "silent"));
        System.out.println(frequency("swiss") + " first unique: " + firstUnique("swiss"));
        System.out.println("vowels: " + "programming in java".chars().filter(c -> "aeiou".indexOf(c) >= 0).count());

        List<String> lines = List.of("we like short words", "we like java");
        List<String> words = lines.stream().flatMap(l -> Arrays.stream(l.split("\\\\s+"))).toList();
        System.out.println("distinct: " + words.stream().distinct().sorted().toList());
        System.out.println("longest:  " + words.stream().max(Comparator.comparingInt(String::length)).orElse("")
                + " (last: " + words.stream().reduce((x, y) -> y.length() >= x.length() ? y : x).orElse("") + ")");
        System.out.println("reversed: " + words.stream().limit(4).map(w -> new StringBuilder(w).reverse().toString()).collect(Collectors.joining(" ")));
        System.out.println("top word: " + new TreeMap<>(words.stream().collect(Collectors.groupingBy(w -> w, Collectors.counting()))));
        System.out.println("anagrams: " + Stream.of("eat", "tea", "tan", "ate", "nat").collect(Collectors.groupingBy(TextQuestions::letters, TreeMap::new, Collectors.toList())));
    }
}
`, out: `true false true
{s=3, w=1, i=1} first unique: Optional[w]
vowels: 6
distinct: [java, like, short, we, words]
longest:  short (last: words)
reversed: ew ekil trohs sdrow
top word: {java=1, like=2, short=1, we=2, words=1}
anagrams: {aet=[eat, tea, ate], ant=[tan, nat]}` }, { title: 'JAVA', name: 'WithGatherers.java', note: 'Neighbours and running state: built in since Java 24.', jdk: 25, noviz: true, src: `import java.util.*;
import java.util.stream.*;

public class WithGatherers {
    public static void main(String[] args) {
        List<Integer> a = List.of(5, 3, 8, 3, 1);
        System.out.println("windows  " + a.stream().gather(Gatherers.windowSliding(2)).toList());
        System.out.println("blocks   " + a.stream().gather(Gatherers.windowFixed(2)).toList());
        System.out.println("running  " + a.stream().gather(Gatherers.scan(() -> 0, Integer::sum)).toList());
        System.out.println("falls    " + a.stream().gather(Gatherers.windowSliding(2)).filter(w -> w.get(1) < w.get(0)).count());

        // the same without gatherers: stream the indices
        System.out.println("falls    " + IntStream.range(1, a.size()).filter(i -> a.get(i) < a.get(i - 1)).count());
    }
}
`, out: `windows  [[5, 3], [3, 8], [8, 3], [3, 1]]
blocks   [[5, 3], [8, 3], [1]]
running  [5, 8, 16, 19, 20]
falls    3
falls    3` }],
  quiz: [['What does `Stream.of(new int[]{1, 2, 3}).count()` return?', ['3', '1', '6'], 1, 'The array itself is the only element. Arrays.stream gives three.'], ['Which collector counts how often each element occurs?', ['`groupingBy(identity(), counting())`', '`partitioningBy(identity())`', '`joining()`'], 0, 'The result is a Map<T, Long>.'], ['How do you get the positions of all threes in an array?', ['`Arrays.stream(a).indexOf(3)`', '`a.stream().position(3)`', '`IntStream.range(0, a.length).filter(i -> a[i] == 3)`'], 2, 'Stream the indices; an element does not know its position.']],
  cheat: ['Source: `rangeClosed`, `Arrays.stream`, `chars()`, `entrySet().stream()`, `iterate`.', 'Counting: `groupingBy(identity(), LinkedHashMap::new, counting())` → `Long`.', 'k-th largest: distinct, sorted reversed, skip(k − 1), findFirst.', 'Duplicates: count, then filter > 1; `seen.add` has a side effect.', 'Positions: `IntStream.range(0, n)`.', '`flatMap`: one element becomes many.', '`partitioningBy` always has both keys; `teeing` for two results.', 'Ties in `max`: the first one in the JDK, but not documented; use `thenComparing`.', 'State across elements: loop, or gatherers since Java 24.'],
}),
};
