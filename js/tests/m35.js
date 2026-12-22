export default {
'coding-numbers': [
  ['m', 'Which expression removes the last decimal digit of a positive `int n`?', ['`n % 10`', '`n / 10`', '`n - 10`', '`n >> 1`'], 1, 'Integer division drops the last digit; the remainder reads it.'],
  ['m', 'How many rounds does the digit loop need for an n with d digits?', ['d', 'n', 'n / 10', '√n'], 0, 'Each round removes one digit, so the cost is O(log n).'],
  ['m', 'What does `while (n > 0) { count++; n /= 10; }` return for the number of digits of 0?', ['1', 'An exception', '0', 'It never ends'], 2, 'The body never runs. A do-while loop gives the correct answer 1.'],
  ['m', 'What is `-123 % 10` in Java?', ['3', '7', '-7', '-3'], 3, 'The remainder has the sign of the dividend.'],
  ['m', 'Why is reversing only half of the digits better in a palindrome check?', ['It handles negative numbers', 'The reversed value cannot overflow', 'It needs no loop', 'It works for strings too'], 1, 'The full reverse of 1999999999 does not fit into an int; half of it always does.'],
  ['m', 'Which numbers can be ruled out as palindromes at once?', ['All even numbers', 'Numbers with an odd number of digits', 'Negative numbers and positive multiples of 10', 'Numbers above 10000'], 2, 'A leading digit is never 0, so a number ending in 0 (except 0) cannot be one.'],
  ['m', 'What is the smallest prime number?', ['0', '1', '3', '2'], 3, 'A prime has exactly two divisors; 1 has only one.'],
  ['m', 'Why write `i <= n / i` instead of `i * i <= n`?', ['The product can overflow near `Integer.MAX_VALUE`', 'Division is faster', 'It also tests even numbers', 'The compiler requires it'], 0, 'After the overflow the product is negative and the condition stays true.'],
  ['m', 'What is the complexity of a prime test by trial division up to the root?', ['O(log n)', 'O(n)', 'O(√n)', 'O(n log n)'], 2, 'At most √n candidates are tested. Skipping even ones changes only the factor.'],
  ['m', 'At which multiple does the sieve start crossing out for a prime p?', ['At p', 'At p²', 'At 2p + 1', 'At n / p'], 1, 'Smaller multiples have a smaller prime factor and are already crossed out.'],
  ['m', 'When is a sieve the better choice?', ['When all primes up to n are needed', 'When a single large number is tested', 'When memory is scarce', 'When n is negative'], 0, 'It costs O(n) memory but answers every number up to n in nearly linear time.'],
  ['m', 'What is an **abundant** number?', ['It equals the sum of its proper divisors', 'It has more than ten divisors', 'It is divisible by its digit sum', 'The sum of its proper divisors is greater than the number'], 3, 'The smallest is 12 with 1 + 2 + 3 + 4 + 6 = 16.'],
  ['m', 'What goes wrong if divisor pairs of 36 are added without a check?', ['1 is forgotten', '6 is added twice', '36 is skipped', 'The loop never ends'], 1, 'For i = 6 both i and n / i are 6. Square numbers need the check i != n / i.'],
  ['m', 'Which exponent does the Armstrong check use?', ['Always 3', 'The last digit', 'The number of digits', '2'], 2, '9474 has four digits, so the fourth powers are added.'],
  ['m', 'What is a **strong** number?', ['Equal to the sum of the factorials of its digits', 'Equal to the sum of its divisors', 'A prime whose reverse is prime', 'A number whose square ends with it'], 0, '145 = 1! + 4! + 5!. The last option describes an automorphic number.'],
  ['m', 'Which expression computes the square of an `int n` correctly for large n?', ['`(long) (n * n)`', '`n * n`', '`long s = n * n`', '`(long) n * n`'], 3, 'The cast must widen an operand before the multiplication; the others overflow in int first.'],
  ['m', 'Which step does Euclid’s algorithm repeat?', ['`(a, b)` → `(a / b, b)`', '`(a, b)` → `(b, a % b)`', '`(a, b)` → `(a - 1, b - 1)`', '`(a, b)` → `(a * b, a + b)`'], 1, 'Every common divisor of a and b also divides the remainder. It ends when b is 0.'],
  ['m', 'Why is `a / gcd * b` preferred for the LCM?', ['It is more precise with doubles', 'It needs no gcd', 'The intermediate result stays small and does not overflow', 'It also works for 0 and 0'], 2, 'a * b can overflow although the LCM fits; a is always divisible by the gcd.'],
  ['m', 'What does an `int` factorial method return for 13?', ['A wrong number without any error', 'It throws an ArithmeticException', '`Integer.MAX_VALUE`', '0'], 0, 'int arithmetic wraps around silently. Math.multiplyExact would throw.'],
  ['m', 'How many multiplication rounds does fast exponentiation need for x^1000000, roughly?', ['1 000 000', '1000', '500 000', '20'], 3, 'The exponent is halved each round; log₂ of a million is about 20.'],
  ['o', `int n = 1234, sum = 0;
while (n > 0) {
    sum += n % 10;
    n /= 10;
}
System.out.println(sum + " " + n);`, ['10 1234', '10 0', '1234 0', '4 123'], 1, 'The loop adds all digits and destroys n on the way.'],
  ['o', `int n = -57;
System.out.println(n % 10 + " " + n / 10 + " " + Math.floorMod(n, 10));`, ['7 -6 3', '3 -5 3', '-7 -5 3', '-7 -6 -7'], 2, '% and / truncate toward zero; floorMod follows the sign of the divisor.'],
  ['o', `int n = 120, rev = 0;
while (n != 0) {
    rev = rev * 10 + n % 10;
    n /= 10;
}
System.out.println(rev);`, ['021', '12', '120', '21'], 3, 'The leading zero of 021 has no meaning in an int.'],
  ['o', `static boolean isPrime(int n) {
    for (int i = 2; i <= n / i; i++) if (n % i == 0) return false;
    return true;
}
System.out.println(isPrime(1) + " " + isPrime(2) + " " + isPrime(9));`, ['true true false', 'false true false', 'true true true', 'false false false'], 0, 'The guard n < 2 is missing, so 1 is wrongly reported as prime.'],
  ['o', `int a = 48, b = 18, rounds = 0;
while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
    rounds++;
}
System.out.println(a + " " + rounds);`, ['6 2', '18 3', '6 3', '12 3'], 2, '(48,18) → (18,12) → (12,6) → (6,0): three rounds.'],
  ['o', `int f = 1;
for (int i = 1; i <= 13; i++) f *= i;
System.out.println(f == 6227020800L);
System.out.println(f > 0);`, ['true\ntrue', 'false\ntrue', 'false\nfalse', 'true\nfalse'], 1, '13! overflows to 1932053504: wrong, but still positive, so it is not noticed.'],
  ['o', `int a = 0, b = 1;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 7; i++) {
    sb.append(a).append(' ');
    int next = a + b;
    a = b;
    b = next;
}
System.out.println(sb.toString().trim());`, ['1 1 2 3 5 8 13', '0 1 1 2 3 5 8 13', '0 1 2 3 5 8 13', '0 1 1 2 3 5 8'], 3, 'Seven numbers beginning with F(0) = 0.'],
  ['o', `int sum = 0;
sum += Math.pow(2, 3) + 0.9;
System.out.println(sum);`, ['8', '8.9', '9', 'It does not compile'], 0, 'The compound assignment casts the double 8.9 to int and cuts the fraction.'],
  ['o', `int n = 100, zeros = 0;
while (n > 0) {
    n /= 5;
    zeros += n;
}
System.out.println(zeros);`, ['20', '25', '24', '2'], 2, '100/5 + 20/5 + 4/5 = 20 + 4 + 0: the zeros at the end of 100!.'],
  ['o', `int x = Integer.MIN_VALUE;
System.out.println(Math.abs(x) == x);
System.out.println(Math.abs((long) x));`, ['false\n2147483648', 'true\n2147483648', 'true\n2147483647', 'false\n2147483647'], 1, 'There is no positive int for MIN_VALUE, so abs returns the same negative number.'],
  ['o', `long r = 1, x = 3;
int n = 5;
while (n > 0) {
    if ((n & 1) == 1) r *= x;
    x *= x;
    n >>= 1;
    System.out.print(r + " ");
}`, ['3 9 27', '3 27 243', '1 9 243', '3 3 243'], 3, '5 = 101₂: multiply by 3, skip, multiply by 81.'],
  ['o', `boolean[] comp = new boolean[21];
int count = 0;
for (int p = 2; p <= 20; p++) {
    if (comp[p]) continue;
    count++;
    for (int m = p * p; m <= 20; m += p) comp[m] = true;
}
System.out.println(count + " " + comp[9] + " " + comp[1]);`, ['8 true false', '8 true true', '9 true false', '10 false false'], 0, 'Primes up to 20: 2 3 5 7 11 13 17 19. Index 1 was never touched.'],
  ['t', 'How do you check whether an integer is a palindrome without converting it to a string?', 'Rule out negative numbers and numbers ending in 0 (except 0). Then build the reverse with rev = rev * 10 + n % 10 while n > rev, removing the digit from n with n / 10. When the loop ends, half of the digits have moved.\nFor an even number of digits compare n == rev, for an odd number n == rev / 10, which drops the middle digit. The cost is O(log n) time and O(1) memory, and because only half of the digits are reversed, nothing can overflow. A full reverse would need a long.'],
  ['t', 'Explain why the prime test may stop at √n, and what you would do for all primes up to ten million.', 'If n = a · b, one of the two factors is at most √n, otherwise the product would be larger than n. So a missing divisor up to √n proves that there is none above it either. I write the condition as i <= n / i, since i * i overflows near Integer.MAX_VALUE, and I return false for n < 2.\nFor all primes up to ten million I would use the sieve of Eratosthenes: a boolean array, and for each prime p cross out the multiples from p² on. That costs O(n log log n) instead of O(n√n), with about 10 MB of memory, or roughly 1.2 MB with a BitSet.'],
  ['t', 'Compare three ways to compute the n-th Fibonacci number.', 'Plain recursion follows the definition but solves the same subproblems again and again. The number of calls grows exponentially, by a factor of about 1.6 per step, so fib(50) takes minutes. Memoisation stores each result once: O(n) time, O(n) memory, plus n stack frames.\nThe loop with two variables needs O(n) time and O(1) memory and is what I would write. A long is correct up to F(92); beyond that BigInteger. There is also an O(log n) solution with matrix powers or fast doubling, which only matters for huge n or results modulo m.'],
  ['t', 'Which edge cases do you test for a method on integers, and why?', 'Zero, because loops with while (n > 0) do not run: the digit count is 0, and a digit sum used as a divisor throws. One, because it is not prime and not perfect. Negative numbers, because % returns a negative remainder.\nThen the limits: Integer.MAX_VALUE, where i * i or rev * 10 overflows, and Integer.MIN_VALUE, whose absolute value does not fit into an int. For tasks with divisors I also test a square number, since the pair (6, 6) of 36 is easily counted twice. For each of them I say what the method should return before running it.'],
  ['t', 'How does Euclid’s algorithm work, and what is its complexity?', 'It uses gcd(a, b) = gcd(b, a % b). Every number that divides a and b also divides the remainder a − q·b, and the other way round, so both pairs have the same common divisors. When the second number reaches 0, the first one is the gcd. If a is smaller than b, the first round only swaps them.\nAfter two rounds the larger number has at least halved, so the algorithm needs O(log min(a, b)) rounds. Consecutive Fibonacci numbers are the worst case. The LCM follows as a / gcd(a, b) * b, with the division first to avoid an overflow.'],
  ['t', 'Your factorial method returns a negative number for 21. What happened, and what are the options?', '21! is larger than Long.MAX_VALUE. Java integer arithmetic keeps only the low 64 bits and reports nothing, so the result is simply wrong; for other inputs it may even be positive and look plausible. An int is already exhausted after 12!.\nOptions: state and check the permitted range (n ≤ 20) and throw an IllegalArgumentException; use Math.multiplyExact, which throws an ArithmeticException on overflow; or use BigInteger, which grows as needed but is slower. double is no solution, as it reaches 170! but has only about 16 exact digits.'],
  ['t', 'How would you find all Armstrong numbers up to one million efficiently?', 'I write isArmstrong(n) as its own method: count the digits, then sum digit^count with integer arithmetic and compare with n. With at most 7 digits this is a constant amount of work per number, so the loop to one million takes well under a second.\nTo speed it up, precompute the powers of 0 to 9 for the current digit count in an array and refresh it only when the number of digits changes. I avoid Math.pow, as it works with doubles and hides a cast. If the range were huge, I would enumerate digit combinations instead of numbers, because the sum does not depend on the order of the digits.'],
  ['t', 'Explain fast exponentiation and the trap with a negative exponent.', 'Any exponent is a sum of powers of two. I keep the current power x^(2^k) by squaring it each round, and multiply it into the result whenever the lowest bit of the exponent is 1; then I shift the exponent to the right. That needs about log₂ n rounds instead of n multiplications.\nFor a negative exponent the result is (1/x)^(-n). The trap is n = Integer.MIN_VALUE, since -n overflows and stays negative, so a while (n > 0) loop returns 1. Copying the exponent into a long before negating it solves that. For modular powers I reduce after every multiplication.'],
  ['t', 'What is the difference between perfect, abundant and deficient numbers, and how do you compute the divisor sum quickly?', 'Compare the number with the sum of its proper divisors, meaning all divisors except itself. If it is equal the number is perfect (6, 28, 496), if the sum is larger it is abundant (12, 18), otherwise deficient (all primes, 8, 1).\nThe sum needs only √n steps: divisors come in pairs, so for each i that divides n, add i and n / i. Start with 1, begin the loop at 2 so that n itself is not counted, and add i only once if i == n / i. The number 1 has no proper divisor, so return 0 for it; otherwise it would be reported as perfect.'],
  ['t', 'An interviewer asks: “How many zeros does 1000! end with?” Walk through your answer.', 'I would not compute the factorial: it has 2568 digits. A trailing zero comes from a factor 10 = 2 · 5. Among the numbers 1 to 1000 there are many more factors 2 than 5, so the number of fives decides.\nEvery fifth number contributes one five: 200. Every 25th contributes a second: 40. Every 125th a third: 8. Every 625th a fourth: 1. Together 249. In code: while (n > 0) { n /= 5; count += n; }. That is O(log n) and cannot overflow.'],
  ['c', 'Palindrome number', 'Write `class Pal` with `static boolean isPalindrome(int n)`, without converting to a string. Negative numbers are no palindromes. The starter compares with the emptied variable.', `class Pal {
    static boolean isPalindrome(int n) {
        int rev = 0;
        while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }
        return rev == n;
    }
}`, `check(Pal.isPalindrome(0), "0");
check(Pal.isPalindrome(7), "7");
check(Pal.isPalindrome(1221), "1221");
check(Pal.isPalindrome(12321), "12321");
check(!Pal.isPalindrome(10), "10");
check(!Pal.isPalindrome(123), "123");
check(!Pal.isPalindrome(-121), "-121");
check(Pal.isPalindrome(2147447412), "2147447412");
check(!Pal.isPalindrome(Integer.MAX_VALUE), "MAX_VALUE");`, `class Pal {
    static boolean isPalindrome(int n) {
        if (n < 0 || (n % 10 == 0 && n != 0)) return false;
        int rev = 0;
        while (n > rev) { rev = rev * 10 + n % 10; n /= 10; }
        return n == rev || n == rev / 10;
    }
}`],
  ['c', 'Primes in a range', 'Write `class Primes` with `static java.util.List<Integer> between(int from, int to)`: all primes from `from` to `to`, both inclusive, in ascending order. The range may begin below 2. Aim for a sieve.', `class Primes {
    static java.util.List<Integer> between(int from, int to) {
        java.util.List<Integer> r = new java.util.ArrayList<>();
        for (int n = from; n <= to; n++) if (n % 2 != 0) r.add(n);
        return r;
    }
}`, `checkEq(List.of(2, 3, 5, 7), Primes.between(-5, 10), "-5..10");
checkEq(List.of(11, 13, 17, 19), Primes.between(10, 20), "10..20");
checkEq(List.of(), Primes.between(24, 28), "24..28");
checkEq(List.of(29), Primes.between(29, 29), "29..29");
checkEq(List.of(), Primes.between(0, 1), "0..1");
checkEq(78498, Primes.between(1, 1_000_000).size(), "primes up to a million");`, `class Primes {
    static java.util.List<Integer> between(int from, int to) {
        java.util.List<Integer> r = new java.util.ArrayList<>();
        if (to < 2) return r;
        boolean[] composite = new boolean[to + 1];
        for (int p = 2; p <= to / p; p++) {
            if (composite[p]) continue;
            for (int m = p * p; m <= to; m += p) composite[m] = true;
        }
        for (int n = Math.max(2, from); n <= to; n++) if (!composite[n]) r.add(n);
        return r;
    }
}`],
  ['c', 'GCD, LCM and prime factors', 'Write `class Num` with `static long gcd(long a, long b)`, `static long lcm(long a, long b)` (must not overflow if the result fits) and `static java.util.List<Long> factors(long n)`: the prime factors in ascending order with repetition, e.g. 360 → 2, 2, 2, 3, 3, 5; empty for 1.', `class Num {
    static long gcd(long a, long b) { return 1; }
    static long lcm(long a, long b) { return a * b / gcd(a, b); }
    static java.util.List<Long> factors(long n) { return java.util.List.of(n); }
}`, `checkEq(12L, Num.gcd(48, 36), "gcd 48 36");
checkEq(7L, Num.gcd(0, 7), "gcd 0 7");
checkEq(1L, Num.gcd(17, 4), "gcd 17 4");
checkEq(144L, Num.lcm(48, 36), "lcm 48 36");
checkEq(6_000_000_000_000_000_000L, Num.lcm(6_000_000_000_000_000_000L, 3_000_000_000L), "large lcm");
checkEq(List.of(2L, 2L, 2L, 3L, 3L, 5L), Num.factors(360), "factors 360");
checkEq(List.of(), Num.factors(1), "factors 1");
checkEq(List.of(97L), Num.factors(97), "factors 97");
checkEq(List.of(2L, 1000003L), Num.factors(2000006), "factors 2000006");`, `class Num {
    static long gcd(long a, long b) {
        while (b != 0) { long r = a % b; a = b; b = r; }
        return a;
    }
    static long lcm(long a, long b) { return a / gcd(a, b) * b; }
    static java.util.List<Long> factors(long n) {
        java.util.List<Long> r = new java.util.ArrayList<>();
        for (long p = 2; p <= n / p; p++)
            while (n % p == 0) { r.add(p); n /= p; }
        if (n > 1) r.add(n);
        return r;
    }
}`],
],
'coding-number-systems': [
  ['m', 'What is the base of an `int` variable in memory?', ['Decimal', 'Hexadecimal', 'It depends on the literal used', 'It has none: the base belongs to the text form'], 3, 'Memory holds 32 bits. 13, 0b1101 and 0xD are the same value.'],
  ['m', 'Which value has the literal `017`?', ['17', '23', '15', 'It does not compile'], 2, 'A leading zero means octal: 1 · 8 + 7 = 15.'],
  ['m', 'In which order does the loop with `n % base` produce the digits?', ['From right to left', 'From left to right', 'Sorted', 'In random order'], 0, 'The remainder is always the last digit, so reverse the text at the end.'],
  ['m', 'Why is `sb.insert(0, digit)` worse than append and reverse?', ['It is not thread-safe', 'It loses digits', 'It does not work for 0', 'Each insertion shifts all characters: O(d²)'], 3, 'Appending is amortised O(1), and one reverse is O(d).'],
  ['m', 'What does Horner’s scheme do per digit?', ['`value += digit * Math.pow(base, i)`', '`value = value / base + digit`', '`value = digit * base`', '`value = value * base + digit`'], 3, 'It goes from left to right and needs no powers.'],
  ['m', 'What does `Character.digit(\'7\', 2)` return?', ['7', '1', '-1', 'It throws an exception'], 2, '-1 says that the character is not a digit in this base.'],
  ['m', 'How many bits does one hexadecimal digit stand for?', ['3', '4', '8', '16'], 1, '16 = 2⁴. One octal digit stands for 3 bits.'],
  ['m', 'How do you group a binary number to convert it to hex?', ['Groups of four, from the right', 'Groups of four, from the left', 'Groups of three, from the right', 'Groups of eight, from the left'], 0, 'The place values start on the right; the leftmost group is padded with zeros.'],
  ['m', 'What does `Integer.toBinaryString(-13)` return?', ['`-1101`', 'An empty string', '`1101`', '32 digits in two’s complement'], 3, 'Integer.toString(-13, 2) returns the form with a sign.'],
  ['m', 'Why does `while (n != 0) n >>= 1;` never end for a negative n?', ['The shift is a no-op', '`>>` copies the sign bit, so n ends at -1', 'n overflows', '`>>` turns n into 0 too early'], 1, 'The unsigned shift >>> fills with zeros and ends after at most 32 rounds.'],
  ['m', 'Which call reads the 32-digit bit pattern of a negative `int`?', ['`Integer.parseInt(s, 2)`', '`Integer.valueOf(s)`', '`Integer.parseUnsignedInt(s, 2)`', '`Integer.decode(s)`'], 2, 'parseInt throws a NumberFormatException, because the value is above MAX_VALUE.'],
  ['m', 'What does `Integer.parseInt("0x1F", 16)` do?', ['It throws a `NumberFormatException`', 'It returns 31', 'It returns 0', 'It returns 1'], 0, 'Prefixes are not accepted; Integer.decode understands 0x.'],
  ['m', 'Which bases does `Integer.toString(n, radix)` support?', ['2, 8, 10, 16', '2 to 16', '2 to 64', '2 to 36'], 3, 'Ten digits plus 26 letters. For another radix it silently uses 10.'],
  ['m', 'When adding two binary strings, when may the loop end?', ['When the shorter string is finished', 'When both strings are finished and no carry is left', 'When the carry is 0', 'After 32 rounds'], 1, 'Without the carry condition 1 + 1 would give 0 instead of 10.'],
  ['m', 'What does `n & (n - 1)` do?', ['It deletes the lowest 1 bit', 'It doubles n', 'It tests whether n is odd', 'It deletes the highest 1 bit'], 0, 'If the result is 0 and n > 0, then n is a power of two.'],
  ['m', 'Which test for odd numbers is also correct for negative ones?', ['`n % 2 == 1`', '`n / 2 == 1`', '`n % 2 != 0`', '`n % 2 > 0`'], 2, 'For -3 the remainder is -1.'],
  ['m', 'What is the repeating unit in “number to words” (international)?', ['One digit', 'Two digits', 'Four digits', 'Three digits plus a scale word'], 3, 'The groups 234 and 567 are read by the same method; thousand or million follows.'],
  ['m', 'What changes for the Indian system with lakh and crore?', ['The algorithm must be recursive on digits', 'Only the scale table: crore, lakh, thousand', 'The words for the tens', 'Nothing'], 1, 'After three digits, groups of two follow. With the scales as data the code stays the same.'],
  ['m', 'Why are 900, 400, 90, 40, 9 and 4 in the table for Roman numerals?', ['They remove the special cases from the greedy loop', 'They speed up the loop', 'They are required for numbers above 3999', 'They are needed for reading'], 0, 'Otherwise 4 would become IIII.'],
  ['m', 'Why should a decimal-to-binary method not return an `int`?', ['An int cannot hold ones and zeros', 'It would be too slow', 'The digits overflow from the value 1024 on', 'Java has no binary literals'], 2, '1024 has eleven binary digits; read as a decimal number they do not fit into an int.'],
  ['o', `int n = 10;
String s = "";
while (n > 0) {
    s = s + n % 2;
    n /= 2;
}
System.out.println(s);`, ['1010', '0101', '10', '0011'], 1, 'The digits are appended in the wrong order: 0, 1, 0, 1. The result must be reversed.'],
  ['o', `System.out.println(010 + 0b10 + 0x10);`, ['30', '26', '20', '28'], 1, 'Octal 8 + binary 2 + hexadecimal 16 = 26.'],
  ['o', `int v = 0;
for (char c : "1101".toCharArray()) {
    v = v * 2 + (c - '0');
    System.out.print(v + " ");
}`, ['8 12 12 13', '1 2 5 13', '1 3 6 13', '1 1 0 1'], 2, 'Horner: 1, 1·2+1, 3·2+0, 6·2+1.'],
  ['o', `System.out.println(Integer.toString(255, 16) + " " + Integer.toString(-5, 2) + " " + Integer.toOctalString(8));`, ['ff -101 10', 'FF -101 10', 'ff 11111011 10', 'ff -101 8'], 0, 'toString with a radix uses lower-case letters and a sign.'],
  ['o', `System.out.println(Integer.toBinaryString(-1).length() + " " + Integer.toBinaryString(4).length());`, ['1 1', '32 32', '2 3', '32 3'], 3, 'Negative numbers show all 32 bits; leading zeros of positive ones are left out.'],
  ['o', `int n = 44, count = 0;
while (n != 0) {
    n &= n - 1;
    count++;
}
System.out.println(count);`, ['6', '2', '3', '4'], 2, '44 = 101100₂ has three ones, and each round removes one.'],
  ['o', `try {
    System.out.println(Integer.parseInt("12", 2));
} catch (NumberFormatException e) {
    System.out.println("NFE");
}
System.out.println(Integer.parseInt("-101", 2));`, ['NFE\n-5', '4\n-5', 'NFE\nNFE', '1\n-5'], 0, '2 is no binary digit; a minus sign is allowed.'],
  ['o', `System.out.println(Integer.decode("0x1F") + " " + Integer.decode("010") + " " + Integer.parseInt("010"));`, ['31 10 10', '31 8 10', '31 8 8', '1 10 10'], 1, 'decode treats a leading 0 as octal, parseInt always uses base 10.'],
  ['o', `for (int n : new int[]{0, 1, 6, 8})
    System.out.print(((n & (n - 1)) == 0) + " ");`, ['false true false true', 'true false false true', 'true true true true', 'true true false true'], 3, '0 passes the test as well; that is why the power-of-two check also needs n > 0.'],
  ['o', `int carry = 0;
String a = "11", b = "01", r = "";
for (int i = 1; i >= 0; i--) {
    int s = a.charAt(i) - '0' + b.charAt(i) - '0' + carry;
    r = s % 2 + r;
    carry = s / 2;
}
System.out.println(r + " " + carry);`, ['100 0', '00 1', '10 0', '00 0'], 1, '3 + 1 = 4 = 100₂. The last carry was not written out.'],
  ['o', `System.out.println("%x %X %o %05d".formatted(255, 255, 8, 42));`, ['ff FF 10 00042', 'FF ff 10 00042', '0xff 0xFF 010 42', 'ff FF 8 00042'], 0, '%x and %o convert the base, 05 pads with zeros.'],
  ['o', `int[] v = {10, 1, 5};
int total = 0;
for (int i = 0; i < v.length; i++)
    total += i + 1 < v.length && v[i] < v[i + 1] ? -v[i] : v[i];
System.out.println(total);`, ['16', '4', '14', '6'], 2, 'XIV: 10 − 1 + 5. A smaller value in front of a larger one is subtracted.'],
  ['t', 'Convert a decimal number to binary by hand and explain your code, including edge cases.', 'I divide by 2 repeatedly and note the remainders: 13 gives 1, 0, 1, 1, and read from the last to the first that is 1101. In code the remainder n % 2 goes into a StringBuilder, n /= 2 removes the digit, and reverse() puts the text in order at the end. With the base as a parameter and a digit table the same method also covers octal and hexadecimal.\nEdge cases: 0 must give "0", so I use do-while. For negative numbers I ask whether a sign or the two’s complement pattern is wanted. The result is a String, since an int with binary-looking digits overflows from 1024 on.'],
  ['t', 'What is the difference between `Integer.toString(n, 2)` and `Integer.toBinaryString(n)`?', 'For positive numbers both give the same text. For negative ones toString writes the mathematical form, a minus sign plus the digits of the absolute value: -13 becomes -1101. toBinaryString treats the int as unsigned and shows the bit pattern in two’s complement, always 32 digits for negatives.\nThe way back differs as well. Integer.parseInt(text, 2) reads the form with a sign but throws a NumberFormatException for the 32-digit pattern, because that value exceeds MAX_VALUE. For the pattern there is Integer.parseUnsignedInt(text, 2). toHexString and toOctalString behave like toBinaryString.'],
  ['t', 'How would you convert a binary string of arbitrary length to a value, and how do you validate it?', 'I go from left to right with Horner’s scheme: value = value * 2 + digit. That is one pass without powers and without double. Character.digit(c, 2) gives me the digit or -1 for an invalid character, in which case I throw a NumberFormatException that names the character. An empty string is an error too.\nFor up to 31 digits an int is enough, up to 63 a long. For more I use new BigInteger(text, 2). To avoid silent overflow I use Math.multiplyExact and addExact, or compare with the limit before each step, which is what Integer.parseInt does internally.'],
  ['t', 'Why can you convert between binary and hexadecimal by grouping, but not between binary and decimal?', '16 is a power of two, 2⁴. Therefore four binary digits have exactly the 16 values of one hexadecimal digit, and the place values of the groups are the powers of 16. Each group can be translated independently: 0010 1111 is 2F. The same holds for octal with groups of three. The grouping starts from the right, since the lowest place value is there.\n10 is not a power of two. A decimal digit therefore does not correspond to a fixed number of bits, and one changed bit can alter all decimal digits. So a conversion needs real divisions. That is also why bytes, colours and hashes are shown in hex: two digits per byte.'],
  ['t', 'Design “number to words” so that it supports both the international and the Indian system.', 'I separate data and algorithm. The algorithm: for each unit from large to small, n / unit is the count and n % unit the rest; if the count is above 0, read it as words and append the name of the unit. What remains is below 1000 and goes to below1000, which uses tables for 0 to 19 and the tens.\nThe data are lists of units: billion, million, thousand, or crore, lakh, thousand. The count of crores can itself be larger than 1000, so I call the same method recursively. Edge cases: zero only when it stands alone, empty groups are skipped, a minus sign as a word, and a long so that Integer.MIN_VALUE can be negated.'],
  ['t', 'How do you add two numbers given as strings with hundreds of digits?', 'Exactly as on paper. One index at the end of each string, a carry, and a StringBuilder. In each round add the digits that exist plus the carry; the output digit is sum % base, the new carry sum / base. The loop runs as long as one of the indices is valid or a carry is left; afterwards reverse the result.\nThat is O(max(m, n)) time. Typical mistakes are forgetting the last carry and assuming equal lengths. The base is just a parameter, so the same method adds binary and decimal strings. In production I would use BigInteger, and I say so before writing the loop.'],
  ['t', 'Explain how to count the 1 bits of an integer in two ways.', 'First way: look at each bit. count += n & 1, then n >>>= 1, until n is 0. That is at most 32 rounds. The unsigned shift matters, because with >> a negative number never becomes 0 but stays at -1, and the loop runs forever.\nSecond way, by Brian Kernighan: n & (n - 1) deletes the lowest 1 bit, since subtracting 1 flips this bit and all zeros to its right. The loop therefore needs only as many rounds as there are ones. The same expression tests for a power of two: n > 0 && (n & (n - 1)) == 0. In real code I call Integer.bitCount, which the JIT replaces by one CPU instruction.'],
  ['t', 'What does a leading zero mean in Java source code and in the parsing methods?', 'In source code an integer literal with a leading 0 is octal: 010 is 8, and 089 does not compile, because 8 and 9 are not octal digits. This happens to people who align numbers with zeros or write postal codes as an int.\nThe parsing methods differ: Integer.parseInt("010") uses base 10 and returns 10, whereas Integer.decode("010") follows the rules of the literals and returns 8. decode also accepts 0x and #. A number with meaningful leading zeros, such as a postal code or a phone number, is not a number but an identifier and belongs in a String.'],
  ['t', 'How do you convert Roman numerals in both directions, and how do you detect invalid input?', 'Number to Roman: a table of 13 values in descending order, including the subtractive pairs CM, CD, XC, XL, IX and IV. As long as the value fits, I append the symbol and subtract. Greedy is correct here because of the pairs in the table.\nRoman to number: I add each symbol, but subtract it if the next one is larger. MCMXCIV gives 1994. That method also accepts nonsense such as IIX or IC. For strict validation I convert the result back and compare it with the input: only the normal form survives the round trip. Unknown characters lead to an exception, and the range is 1 to 3999.'],
  ['t', 'Which mistakes do you expect in a colleague’s home-made base conversion?', 'The value 0 gives an empty string. Negative numbers give an index exception or an endless loop. The result is returned as an int and overflows. Digits above 9 appear as numbers, so that 47 in base 16 becomes 215 instead of 2F.\nWhen reading: Math.pow with double instead of Horner, c - \'0\' without validation, so that 102 is accepted as binary, no overflow check, and upper case only. I would check these with a few tests: 0, -1, MIN_VALUE, MAX_VALUE, an invalid digit, lower case, and a round trip toValue(toText(n)) == n over many random numbers.'],
  ['c', 'Any base to any base', 'Write `class Base` with `static String toText(int value, int base)` (upper-case letters, minus sign for negative numbers) and `static int toValue(String text, int base)` (accepts lower and upper case and a leading minus; throws `NumberFormatException` for an invalid digit or an empty text). Do not use the radix methods of `Integer`.', `class Base {
    static String toText(int value, int base) {
        StringBuilder sb = new StringBuilder();
        while (value > 0) { sb.append(value % base); value /= base; }
        return sb.reverse().toString();
    }
    static int toValue(String text, int base) {
        int v = 0;
        for (char c : text.toCharArray()) v = v * base + (c - '0');
        return v;
    }
}`, `checkEq("1101", Base.toText(13, 2), "13 in base 2");
checkEq("2F", Base.toText(47, 16), "47 in base 16");
checkEq("0", Base.toText(0, 8), "0");
checkEq("-101", Base.toText(-5, 2), "-5");
checkEq("-80000000", Base.toText(Integer.MIN_VALUE, 16), "MIN_VALUE");
checkEq(47, Base.toValue("2f", 16), "2f");
checkEq(-5, Base.toValue("-101", 2), "-101");
checkEq(Integer.MIN_VALUE, Base.toValue("-80000000", 16), "back to MIN_VALUE");
for (String bad : List.of("102", "", "1 1", "-")) {
    boolean threw = false;
    try { Base.toValue(bad, 2); } catch (NumberFormatException e) { threw = true; }
    check(threw, "must reject <" + bad + ">");
}`, `class Base {
    static final String DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    static String toText(int value, int base) {
        long n = Math.abs((long) value);
        StringBuilder sb = new StringBuilder();
        do { sb.append(DIGITS.charAt((int) (n % base))); n /= base; } while (n > 0);
        if (value < 0) sb.append('-');
        return sb.reverse().toString();
    }
    static int toValue(String text, int base) {
        boolean neg = text.startsWith("-");
        String digits = neg ? text.substring(1) : text;
        if (digits.isEmpty()) throw new NumberFormatException("no digits");
        long v = 0;
        for (char c : digits.toCharArray()) {
            int d = Character.digit(c, base);
            if (d < 0) throw new NumberFormatException("bad digit " + c);
            v = v * base + d;
            if (v > 1L << 31) throw new NumberFormatException("too large");
        }
        if (neg) v = -v;
        if (v > Integer.MAX_VALUE) throw new NumberFormatException("too large");
        return (int) v;
    }
}`],
  ['c', 'Number to words', 'Write `class Words` with `static String of(int n)` for 0 to 999 999 999 in the international system, lower case, tens and ones joined with a hyphen, no “and”: 1234567 → `one million two hundred thirty-four thousand five hundred sixty-seven`.', `class Words {
    static final String[] SMALL = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"};
    static String of(int n) {
        return SMALL[n % 10];
    }
}`, `checkEq("zero", Words.of(0), "0");
checkEq("thirteen", Words.of(13), "13");
checkEq("forty", Words.of(40), "40");
checkEq("ninety-nine", Words.of(99), "99");
checkEq("one hundred", Words.of(100), "100");
checkEq("three hundred five", Words.of(305), "305");
checkEq("one thousand", Words.of(1000), "1000");
checkEq("one million five", Words.of(1_000_005), "1000005");
checkEq("one million two hundred thirty-four thousand five hundred sixty-seven", Words.of(1_234_567), "1234567");
checkEq("nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine", Words.of(999_999_999), "999999999");`, `class Words {
    static final String[] SMALL = {"", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
        "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"};
    static final String[] TENS = {"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"};
    static String below1000(int n) {
        if (n >= 100) return SMALL[n / 100] + " hundred" + (n % 100 == 0 ? "" : " " + below1000(n % 100));
        if (n < 20) return SMALL[n];
        return TENS[n / 10] + (n % 10 == 0 ? "" : "-" + SMALL[n % 10]);
    }
    static String of(int n) {
        if (n == 0) return "zero";
        StringBuilder sb = new StringBuilder();
        if (n >= 1_000_000) sb.append(below1000(n / 1_000_000)).append(" million ");
        if (n / 1000 % 1000 > 0) sb.append(below1000(n / 1000 % 1000)).append(" thousand ");
        sb.append(below1000(n % 1000));
        return sb.toString().trim();
    }
}`],
  ['c', 'Strict Roman numerals', 'Write `class Roman` with `static String of(int n)` for 1 to 3999 and `static int parse(String s)`, which throws `IllegalArgumentException` for every text that is not in normal form (such as `IIX`, `IIII`, `IC`, the empty string or `ABC`).', `class Roman {
    static String of(int n) { return "I".repeat(n); }
    static int parse(String s) { return s.length(); }
}`, `checkEq("MCMXCIV", Roman.of(1994), "1994");
checkEq("XLIX", Roman.of(49), "49");
checkEq("MMMCMXCIX", Roman.of(3999), "3999");
checkEq(1994, Roman.parse("MCMXCIV"), "MCMXCIV");
checkEq(4, Roman.parse("IV"), "IV");
for (int i = 1; i <= 3999; i++) checkEq(i, Roman.parse(Roman.of(i)), "round trip " + i);
for (String bad : List.of("IIX", "IIII", "IC", "", "ABC", "VV")) {
    boolean threw = false;
    try { Roman.parse(bad); } catch (IllegalArgumentException e) { threw = true; }
    check(threw, "must reject <" + bad + ">");
}`, `class Roman {
    static final int[] V = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    static final String[] S = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
    static String of(int n) {
        if (n < 1 || n > 3999) throw new IllegalArgumentException("range: " + n);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < V.length; i++) while (n >= V[i]) { sb.append(S[i]); n -= V[i]; }
        return sb.toString();
    }
    static int one(char c) {
        int i = "IVXLCDM".indexOf(c);
        if (i < 0) throw new IllegalArgumentException("digit " + c);
        return new int[]{1, 5, 10, 50, 100, 500, 1000}[i];
    }
    static int parse(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = one(s.charAt(i)), next = i + 1 < s.length() ? one(s.charAt(i + 1)) : 0;
            total += v < next ? -v : v;
        }
        if (!of(total).equals(s)) throw new IllegalArgumentException("not in normal form: " + s);
        return total;
    }
}`],
],
'coding-arrays': [
  ['m', 'What is a safe start value when searching for the maximum of a non-empty array?', ['`0`', '`a[0]`', '`Integer.MAX_VALUE`', '`a.length`'], 1, '0 is wrong for arrays with only negative numbers.'],
  ['m', 'While searching for the second largest, x is greater than `first`. What happens?', ['Only `first` changes', 'Only `second` changes', '`second` takes the old `first`, then `first` becomes x', 'Both become x'], 2, 'The former maximum is now the second largest.'],
  ['m', 'Which condition skips duplicates of the maximum in the second-largest search?', ['`x < first`', '`x != 0`', '`x >= second`', '`x == first`'], 0, 'Without it {9, 9, 7} would give 9 as the second largest.'],
  ['m', 'What does a loop over the full length do when reversing with swaps?', ['It throws an exception', 'It sorts the array', 'It reverses correctly', 'It swaps everything twice, so nothing changes'], 3, 'The pointers must stop when they meet: l < r.'],
  ['m', 'What does `Collections.reverse(Arrays.asList(a))` do for an `int[] a`?', ['It reverses the array', 'Nothing useful: the list has one element, the array itself', 'It throws an exception', 'It reverses a copy'], 1, 'With Integer[] it works, because asList is then a view of the elements.'],
  ['m', 'What is the first step of a rotation by k?', ['Sort the array', 'Double the array', '`k %= n` (after a check for length 0)', 'Reverse k'], 2, 'k can be larger than the length; with length 0 the remainder would throw.'],
  ['m', 'How much extra memory does the rotation by three reversals need?', ['O(1)', 'O(k)', 'O(n)', 'O(log n)'], 0, 'All swaps happen in place, and each element moves twice.'],
  ['m', 'A left rotation by k equals which right rotation (length n)?', ['by k', 'by k + 1', 'by n + k + 1', 'by n − k'], 3, 'Moving k to the left is the same as moving the rest to the right.'],
  ['m', 'Which map keeps the order of the first occurrence?', ['`HashMap`', '`LinkedHashMap`', '`TreeMap`', '`ConcurrentHashMap`'], 1, 'TreeMap sorts by key, HashMap promises no order.'],
  ['m', 'What does `count.merge(x, 1, Integer::sum)` do?', ['It merges two maps', 'It always sets the value to 1', 'It inserts 1 or adds 1 to the existing value', 'It removes x if the count is 1'], 2, 'It replaces the usual containsKey, get and put.'],
  ['m', 'What does `Set.add(x)` return if x is already contained?', ['`false`', '`true`', '`null`', 'The old element'], 0, 'Therefore `!seen.add(x)` recognises a duplicate.'],
  ['m', 'How do you remove duplicates from a **sorted** array with O(1) memory?', ['With a HashSet', 'By sorting again', 'With recursion', 'With a read and a write pointer'], 3, 'Equal values are neighbours, so comparing with the last written one is enough.'],
  ['m', 'What is the sum on the right of index i, given `total` and the sum `left` in front of i?', ['`total - left`', '`total - left - a[i]`', '`left - a[i]`', '`total + left`'], 1, 'The element itself belongs to neither side.'],
  ['m', 'In the pair-with-sum solution, why is the lookup done before the `put`?', ['It is faster', 'HashMap requires it', 'So that an element is not paired with itself', 'So that the map stays sorted'], 2, 'With target 6 the single 3 must not find itself.'],
  ['m', 'When does the two-pointer solution for “pair with sum” work without a map?', ['When the array is sorted', 'When all numbers are positive', 'When the length is even', 'Always'], 0, 'Only in sorted order does moving a pointer change the sum in a known direction.'],
  ['m', 'Why does a `HashSet<int[]>` not find symmetric pairs?', ['Arrays cannot be stored in sets', 'Arrays are sorted in the set', 'int cannot be hashed', 'Arrays compare by identity, not by content'], 3, 'A record Pair(int a, int b) has equals and hashCode by value.'],
  ['m', 'Why must a copy be sorted when replacing elements by their ranks?', ['Sorting an int[] is not possible', 'The positions of the original would be lost', 'Copies are faster', 'Ranks need an even length'], 1, 'The result must be in the order of the original array.'],
  ['m', 'What does `reversed()` at the end of a comparator chain reverse?', ['Only the last criterion', 'Only the first criterion', 'All criteria before it', 'The sorted list'], 2, 'To reverse only one, negate its key or give that comparator its own reversed().'],
  ['m', 'What is left after XOR over all elements if every value occurs twice except one?', ['The single value', '0', 'The largest value', 'The sum of all values'], 0, 'x ^ x = 0 and x ^ 0 = x; the order does not matter.'],
  ['m', 'From about which n does `n * (n + 1)` overflow in `int`?', ['1 000 000', '65 536', '1 000', '46 341'], 3, 'The product then exceeds 2 147 483 647. Compute in long.'],
  ['o', `int[] a = {-5, -2, -9};
int max = 0;
for (int x : a) if (x > max) max = x;
System.out.println(max);`, ['-2', '-9', '0', '-5'], 2, 'The start value 0 is larger than every element and was never in the array.'],
  ['o', `int[] a = {1, 2, 3, 4};
for (int i = 0; i < a.length; i++) {
    int t = a[i];
    a[i] = a[a.length - 1 - i];
    a[a.length - 1 - i] = t;
}
System.out.println(Arrays.toString(a));`, ['[4, 3, 2, 1]', '[1, 2, 3, 4]', '[4, 3, 3, 4]', '[1, 3, 2, 4]'], 1, 'Each pair is swapped twice, so the array is unchanged.'],
  ['o', `int[] a = {5, 6, 7};
int[] b = a;
Arrays.sort(b);
b[0] = 99;
System.out.println(a[0] + " " + a.equals(b) + " " + a.equals(a.clone()));`, ['5 true true', '5 false false', '99 true true', '99 true false'], 3, 'b is the same array. equals on arrays is identity, so the clone is not equal.'],
  ['o', `Map<Integer, Integer> m = new LinkedHashMap<>();
for (int x : new int[]{4, 2, 4, 7, 2, 4}) m.merge(x, 1, Integer::sum);
System.out.println(m);`, ['{4=3, 2=2, 7=1}', '{2=2, 4=3, 7=1}', '{4=1, 2=1, 7=1}', '{7=1, 2=2, 4=3}'], 0, 'LinkedHashMap keeps the order of the first occurrence.'],
  ['o', `Set<Integer> seen = new HashSet<>();
List<Integer> dup = new ArrayList<>();
for (int x : new int[]{1, 2, 1, 1, 3, 2}) if (!seen.add(x)) dup.add(x);
System.out.println(dup);`, ['[1, 2]', '[1, 1, 2, 2]', '[1, 1, 2]', '[1, 2, 1]'], 2, 'The value 1 occurs three times and is therefore reported twice. A set for the result avoids that.'],
  ['o', `int[] a = {1, 1, 2, 3, 3};
int w = 1;
for (int r = 1; r < a.length; r++) if (a[r] != a[w - 1]) a[w++] = a[r];
System.out.println(w + " " + Arrays.toString(a));`, ['3 [1, 2, 3]', '3 [1, 2, 3, 3, 3]', '3 [1, 2, 3, 0, 0]', '5 [1, 1, 2, 3, 3]'], 1, 'The array keeps its length; only the first w elements count.'],
  ['o', `int[] a = {1, 2, 3, 4, 5};
int k = 7;
int[] b = new int[5];
for (int i = 0; i < 5; i++) b[i] = a[(i + k) % 5];
System.out.println(Arrays.toString(b));`, ['[4, 5, 1, 2, 3]', '[1, 2, 3, 4, 5]', '[2, 3, 4, 5, 1]', '[3, 4, 5, 1, 2]'], 3, '7 % 5 = 2: a rotation to the left by two.'],
  ['o', `int[] a = {2, 4, 6};
int left = 0, total = 12;
for (int i = 0; i < 3; i++) {
    left += a[i];
    System.out.print((left == total - left) + " ");
}`, ['false true false', 'true false false', 'false false false', 'false true true'], 0, 'left includes a[i] here: 2 | 10, 6 | 6, 12 | 0. This finds a cut between elements, not an equilibrium index.'],
  ['o', `Integer a = 1000, b = 1000, c = 100, d = 100;
System.out.println((a == b) + " " + (c == d) + " " + a.equals(b));`, ['true true true', 'false false true', 'false true true', 'false true false'], 2, 'Only values from -128 to 127 are guaranteed to come from the cache.'],
  ['o', `List<Integer> list = new ArrayList<>(List.of(3, 1, 2, 1, 3, 3));
Map<Integer, Integer> c = new HashMap<>();
for (int x : list) c.merge(x, 1, Integer::sum);
list.sort(Comparator.comparing((Integer x) -> c.get(x)).thenComparing(x -> x).reversed());
System.out.println(list);`, ['[2, 1, 1, 3, 3, 3]', '[3, 3, 3, 1, 1, 2]', '[3, 3, 3, 2, 1, 1]', '[1, 1, 2, 3, 3, 3]'], 1, 'reversed() reverses both levels: highest frequency first, larger value first on ties.'],
  ['o', `int x = 0;
for (int v : new int[]{4, 9, 4, 7, 9}) x ^= v;
System.out.println(x);`, ['0', '33', '9', '7'], 3, 'The pairs 4 and 9 cancel out, and 7 remains.'],
  ['o', `int[] a = {0, 3, 0, 1};
int w = 0;
for (int x : a) if (x != 0) a[w++] = x;
while (w < a.length) a[w++] = 0;
System.out.println(Arrays.toString(a));`, ['[3, 1, 0, 0]', '[0, 0, 3, 1]', '[1, 3, 0, 0]', '[3, 1, 0, 1]'], 0, 'The write pointer never overtakes the read position, so nothing is lost.'],
  ['t', 'Find the second largest element in an array. Which questions do you ask, and what is your solution?', 'I ask whether duplicates count: is the second largest of {9, 9, 7} the 9 or the 7? Usually the second distinct value is meant. I also ask what should happen for fewer than two distinct values: an exception or an empty OptionalInt.\nThe solution is one pass with first and second. If x > first, second takes the old first and first becomes x. Otherwise, if x < first and x > second, only second changes. That is O(n) time and O(1) memory. Sorting would be O(n log n) and changes the input. As the “none yet” marker I use a long below the int range, so that Integer.MIN_VALUE stays a valid element.'],
  ['t', 'Explain three ways to rotate an array to the left by k positions.', 'First: move everything one position, k times. No extra memory, but O(n · k). Second: a new array with b[i] = a[(i + k) % n], which is O(n) time and O(n) memory and the clearest version. Third: in place by three reversals: the first k elements, the remaining ones, then the whole array. O(n) time, O(1) memory.\nThe classic block-swap algorithm has the same complexity as the third but more cases. Before all of them I reduce k with k %= n and return early for an empty array. A right rotation by k is a left rotation by n − k, and Math.floorMod handles a negative k.'],
  ['t', 'How do you find two numbers with a given sum, and how does the solution depend on the array?', 'Brute force checks all pairs in O(n²). For an unsorted array I use a map from value to index: for each element look up target − a[i]; if it is there, the pair is found, otherwise store the element. O(n) time and memory. The order, first look up and then store, prevents an element from being paired with itself.\nIf the array is already sorted, two pointers do it with O(1) memory: if the sum is too small move the left one, if too large the right one. Sorting an unsorted array for that costs O(n log n) and loses the original indices, which is a problem if indices are required.'],
  ['t', 'How does the equilibrium index work in O(n), and what are the edge cases?', 'The naive solution adds up the left and the right side for each index: O(n²). Instead I compute the total once. While going through the array I keep the sum of the elements to the left; the right side is then total − left − a[i], without a loop. If both are equal, i is an equilibrium index.\nThe order matters: compare first, then add a[i] to left. Index 0 and the last index are allowed, with an empty side of sum 0. The sums should be long. If there is none, return −1; for an empty array likewise. If all such indices are wanted, collect them instead of returning.'],
  ['t', 'Which data structure do you choose for counting frequencies, and why?', 'By default a map with merge(x, 1, Integer::sum), one pass in O(n). The implementation follows from the expected output: HashMap if order does not matter, LinkedHashMap for the order of first occurrence, TreeMap for sorted keys at O(log n) per step.\nIf the values come from a small known range, for example ages or lower-case letters, an int array as counter is better: no boxing, no hashing, and it is sorted automatically. For a stream solution there is groupingBy with counting(). If only the majority element is wanted, Boyer–Moore manages with one candidate and one counter, that is, with O(1) memory.'],
  ['t', 'Why is an array a bad key in a `HashMap`, and what do you use instead?', 'Arrays inherit equals and hashCode from Object, so both work by identity. Two arrays with the same content are different keys: map.get(new int[]{3, 4}) finds nothing, although such an array was put in. There is no error, the lookup just fails. In addition arrays are mutable.\nA record such as Pair(int a, int b) has value-based equals and hashCode and immutable components, so it is ideal for pairs, coordinates and cells of a grid. For arrays of any length a List<Integer> works, or for short ones a string made with Arrays.toString. In a TreeMap arrays are possible with Arrays::compare as the comparator.'],
  ['t', 'How do you replace each element by its rank, and what must be clarified?', 'I sort a copy of the array, go through it and give each new value the next number in a map: putIfAbsent(x, map.size() + 1). Then I replace each element of the original by its rank from the map. Sorting dominates with O(n log n), and the memory is O(n). The original must not be sorted, because the positions would be lost.\nTo clarify: does the smallest or the largest get rank 1, and what follows after ties? Dense ranks continue without a gap (1, 1, 2), competition ranks skip (1, 1, 3); for the latter the rank is the index of the first occurrence in the sorted copy plus one.'],
  ['t', 'Find the missing number from 1 to n. Compare the possible solutions.', 'Sorting and looking for the gap: O(n log n). A set or a boolean array: O(n) time and O(n) memory, and it also works for several missing numbers. The sum formula: n(n + 1)/2 minus the sum of the array, O(n) time and O(1) memory, but it needs long, as the product overflows an int from about 46 341.\nXOR has the same cost and cannot overflow: XOR of 1 to n and of all elements; pairs cancel out and the missing number is left. If the array is sorted, binary search finds the first index where a[i] != i + 1 in O(log n). I would mention the sum first because everybody understands it.'],
  ['t', 'What is the read/write pointer pattern? Name three questions that it solves.', 'Two indices run through the same array in the same direction. The read pointer visits every element, the write pointer marks the place for the next element to keep. As write never overtakes read, nothing unread is overwritten. The result is the first w elements; the length of the array itself does not change, so the method returns w.\nIt solves: remove duplicates from a sorted array, remove all occurrences of a value, and move zeros to the end while keeping the order (fill the rest with zeros or swap). All are O(n) time with O(1) memory. ArrayList.removeIf works with the same idea internally: it compacts the array in one pass instead of shifting for each removal.'],
  ['t', 'A colleague’s array solution passes the example and fails in production. What do you look for?', 'First the comparison of Integer objects with ==: for values from −128 to 127 the cache makes it work, for larger ones it fails, for example when comparing counts from a map. Then the edges: empty array, one element, all equal, only negative numbers with a start value of 0, and overflow in sums or in (l + r) / 2.\nThen side effects: does the method sort or change the array of the caller? Then assumptions such as “sorted” or “no duplicates” that hold only in the example. Finally the complexity: a list.contains inside a loop is O(n²) and only noticeable with real data. For each finding I would add a small test.'],
  ['c', 'Second largest', 'Write `class Second` with `static java.util.OptionalInt of(int[] a)`: the second largest **distinct** value, or empty if there is none. One pass, the array must not be changed. `Integer.MIN_VALUE` is a normal element.', `class Second {
    static java.util.OptionalInt of(int[] a) {
        java.util.Arrays.sort(a);
        return java.util.OptionalInt.of(a[a.length - 2]);
    }
}`, `checkEq(OptionalInt.of(7), Second.of(new int[]{7, 3, 9, 9, 1}), "duplicates of the maximum");
checkEq(OptionalInt.of(3), Second.of(new int[]{3, 9}), "ascending");
checkEq(OptionalInt.of(3), Second.of(new int[]{9, 3}), "descending");
checkEq(OptionalInt.of(-5), Second.of(new int[]{-2, -5, -9}), "negative");
checkEq(OptionalInt.empty(), Second.of(new int[]{5, 5, 5}), "all equal");
checkEq(OptionalInt.empty(), Second.of(new int[]{}), "empty");
checkEq(OptionalInt.of(Integer.MIN_VALUE), Second.of(new int[]{4, Integer.MIN_VALUE}), "MIN_VALUE");
int[] keep = {2, 1, 3};
Second.of(keep);
checkEq("[2, 1, 3]", Arrays.toString(keep), "input unchanged");`, `class Second {
    static java.util.OptionalInt of(int[] a) {
        long first = Long.MIN_VALUE, second = Long.MIN_VALUE;
        for (int x : a) {
            if (x > first) { second = first; first = x; }
            else if (x < first && x > second) second = x;
        }
        return second == Long.MIN_VALUE ? java.util.OptionalInt.empty() : java.util.OptionalInt.of((int) second);
    }
}`],
  ['c', 'Rotate and move', 'Write `class Move` with `static void rotateLeft(int[] a, int k)` (in place; k may be larger than the length, and a negative k rotates to the right) and `static void zerosToEnd(int[] a)` (in place, the order of the others is kept).', `class Move {
    static void rotateLeft(int[] a, int k) {
        for (int i = 0; i + k < a.length; i++) a[i] = a[i + k];
    }
    static void zerosToEnd(int[] a) { java.util.Arrays.sort(a); }
}`, `int[] a = {1, 2, 3, 4, 5};
Move.rotateLeft(a, 2);
checkEq("[3, 4, 5, 1, 2]", Arrays.toString(a), "left 2");
Move.rotateLeft(a, -2);
checkEq("[1, 2, 3, 4, 5]", Arrays.toString(a), "right 2");
Move.rotateLeft(a, 11);
checkEq("[2, 3, 4, 5, 1]", Arrays.toString(a), "left 11");
Move.rotateLeft(a, 0);
checkEq("[2, 3, 4, 5, 1]", Arrays.toString(a), "0");
Move.rotateLeft(new int[0], 3);
int[] z = {0, 3, 0, -1, 2, 0};
Move.zerosToEnd(z);
checkEq("[3, -1, 2, 0, 0, 0]", Arrays.toString(z), "zeros");
int[] n = {1, 2};
Move.zerosToEnd(n);
checkEq("[1, 2]", Arrays.toString(n), "no zeros");`, `class Move {
    static void reverse(int[] a, int l, int r) {
        for (; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }
    }
    static void rotateLeft(int[] a, int k) {
        if (a.length == 0) return;
        k = Math.floorMod(k, a.length);
        reverse(a, 0, k - 1);
        reverse(a, k, a.length - 1);
        reverse(a, 0, a.length - 1);
    }
    static void zerosToEnd(int[] a) {
        int w = 0;
        for (int x : a) if (x != 0) a[w++] = x;
        while (w < a.length) a[w++] = 0;
    }
}`],
  ['c', 'Rank and frequency order', 'Write `class Order` with `static int[] ranks(int[] a)` (dense ranks, smallest = 1; input unchanged) and `static java.util.List<Integer> byFrequency(int[] a)` (most frequent first; on ties the value that **occurs first** in the array comes first).', `class Order {
    static int[] ranks(int[] a) { java.util.Arrays.sort(a); return a; }
    static java.util.List<Integer> byFrequency(int[] a) { return java.util.Arrays.stream(a).boxed().sorted().toList(); }
}`, `int[] in = {40, 10, 20, 10};
checkEq("[3, 1, 2, 1]", Arrays.toString(Order.ranks(in)), "ranks");
checkEq("[40, 10, 20, 10]", Arrays.toString(in), "input unchanged");
checkEq("[]", Arrays.toString(Order.ranks(new int[0])), "empty");
checkEq("[1, 1]", Arrays.toString(Order.ranks(new int[]{-3, -3})), "all equal");
checkEq(List.of(4, 4, 4, 5, 5, 2, 2, 8), Order.byFrequency(new int[]{4, 5, 2, 4, 8, 5, 4, 2}), "first occurrence decides");
checkEq(List.of(9, 1), Order.byFrequency(new int[]{9, 1}), "all once");
int[] big = new int[600];
for (int i = 0; i < 600; i++) big[i] = i < 300 ? 7 : 3;
checkEq(7, Order.byFrequency(big).get(0), "equal counts above 127");`, `class Order {
    static int[] ranks(int[] a) {
        int[] sorted = a.clone();
        java.util.Arrays.sort(sorted);
        java.util.Map<Integer, Integer> rank = new java.util.HashMap<>();
        for (int x : sorted) rank.putIfAbsent(x, rank.size() + 1);
        int[] r = new int[a.length];
        for (int i = 0; i < a.length; i++) r[i] = rank.get(a[i]);
        return r;
    }
    static java.util.List<Integer> byFrequency(int[] a) {
        java.util.Map<Integer, Integer> count = new java.util.LinkedHashMap<>();
        for (int x : a) count.merge(x, 1, Integer::sum);
        java.util.List<Integer> keys = new java.util.ArrayList<>(count.keySet());
        keys.sort((x, y) -> Integer.compare(count.get(y), count.get(x)));   // stable: first occurrence stays first
        java.util.List<Integer> out = new java.util.ArrayList<>();
        for (int k : keys) for (int i = 0; i < count.get(k); i++) out.add(k);
        return out;
    }
}`],
],
'coding-strings': [
  ['m', 'What is the total cost of building a text of n characters with `s += c` in a loop?', ['O(n)', 'O(n²)', 'O(log n)', 'O(n log n)'], 1, 'Each concatenation copies everything written so far. StringBuilder makes it O(n).'],
  ['m', 'Why can a Java string not be reversed in place?', ['`String` has no `charAt`', 'Strings are stored on the stack', '`String` is immutable', 'It is possible with `setCharAt`'], 2, 'Only a char[] or a StringBuilder can be changed.'],
  ['m', 'What does `StringBuilder.reverse()` do better than a simple swap of `char` values?', ['It keeps surrogate pairs (emoji) intact', 'It uses no memory', 'It ignores spaces', 'It is recursive'], 0, 'A blind swap would tear the two halves of a code point apart.'],
  ['m', 'What is checked first in an anagram test?', ['Whether the texts are sorted', 'Whether they start with the same letter', 'Whether they are equal with `==`', 'Whether the lengths are equal'], 3, 'Different lengths rule out an anagram immediately, and the common loop needs equal lengths.'],
  ['m', 'What is the complexity of the anagram check with `int[26]`?', ['O(n log n) time', 'O(n) time, O(1) memory', 'O(n²) time', 'O(26ⁿ)'], 1, 'The array has a fixed size regardless of the text length.'],
  ['m', 'When does `count[c - \'a\']++` fail with an exception?', ['For the letter z', 'For repeated letters', 'For upper-case letters or spaces', 'For empty texts'], 2, 'The index falls outside 0 to 25.'],
  ['m', 'Which key groups a list of words into anagrams?', ['The letters of the word in sorted order', 'The hash code', 'The word in lower case', 'The number of vowels'], 0, 'All anagrams have the same sorted letters.'],
  ['m', 'What does `s.chars()` return?', ['`Stream<Character>`', '`char[]`', '`List<Integer>`', '`IntStream`'], 3, 'Use mapToObj(c -> (char) c) to get characters.'],
  ['m', 'Why is the first unique character searched for in the string and not in a `HashMap`?', ['A HashMap is slower', 'A `HashMap` does not keep the order of the characters', 'A HashMap cannot contain characters', 'The map is empty after counting'], 1, 'A LinkedHashMap would keep the order of insertion.'],
  ['m', 'What is typically forgotten in run-length compression?', ['The first character', 'The upper-case letters', 'The last run after the loop', 'The counts above 9'], 2, 'A run is only written when the character changes; the end of the text is not a change.'],
  ['m', 'What is the run-length form of `aba`?', ['`a1b1a1`', '`a2b1`', '`a1b2`', '`aba3`'], 0, 'Only neighbouring equal characters form a run.'],
  ['m', 'What does `" a  b".split(" ")` contain?', ['`[a, b]`', '`[a, , b]`', '`[ a, b]`', '`["", a, "", b]`'], 3, 'A leading and an inner empty part are kept; only trailing ones are dropped.'],
  ['m', 'Which call splits by any amount of white space and avoids an empty first part?', ['`s.split(" ")`', '`s.trim().split("\\\\s+")`', '`s.split("\\\\s")`', '`s.split("")`'], 1, 'trim removes the spaces at the edges, and \\s+ takes several at once.'],
  ['m', 'How many centres does the search for the longest palindrome examine for length n?', ['n', 'n / 2', '2n − 1', 'n²'], 2, 'n letters plus n − 1 gaps for palindromes of even length.'],
  ['m', 'In wildcard matching, what happens on a mismatch after a `*`?', ['The last star takes one more character', 'The match has failed', 'All stars are reset', 'The pattern starts again from the beginning'], 0, 'Only the most recent star has to be reconsidered.'],
  ['m', 'When does the pattern still match when the text is finished?', ['Never', 'If one character is left', 'If only `?` are left', 'If only `*` are left in the pattern'], 3, 'A star can stand for nothing, a question mark needs one character.'],
  ['m', 'How do you check in one line whether b is a rotation of a?', ['`a.contains(b)`', '`a.length() == b.length() && (a + a).contains(b)`', '`a.equals(reverse(b))`', '`a.hashCode() == b.hashCode()`'], 1, 'a + a contains every rotation of a. The length check excludes shorter substrings.'],
  ['m', 'What does `"a.b.c".split(".")` return?', ['`[a, b, c]`', '`[a.b.c]`', 'An empty array', 'An exception'], 2, 'The dot matches every character, so there are only empty parts, which are dropped at the end.'],
  ['m', 'What is `"😀".length()`?', ['2', '1', '4', '0'], 0, 'length() counts UTF-16 units; the emoji needs a surrogate pair. codePointCount gives 1.'],
  ['m', 'Which technique suits “longest substring without repeating characters”?', ['Sorting', 'Growing from the centre', 'Recursion over all substrings', 'A sliding window with the last positions'], 3, 'The left end jumps behind the last occurrence of the repeated character: O(n).'],
  ['o', `String s = "java";
s.toUpperCase();
s.replace("a", "o");
System.out.println(s);`, ['JOVO', 'java', 'jovo', 'JAVA'], 1, 'Both methods return new strings, which are thrown away here.'],
  ['o', `char c = 'a';
System.out.println(c + 1);
System.out.println((char) (c + 1));
System.out.println("" + c + 1);`, ['b\nb\na1', '98\nb\nb', '98\nb\na1', 'a1\nb\na1'], 2, 'char + int is an int; a string on the left makes it a concatenation.'],
  ['o', `System.out.println('a' + 'b' + "c");
System.out.println("a" + 'b' + 'c');`, ['195c\nabc', 'abc\nabc', '195c\na197', 'abc\na197'], 0, 'Evaluated from left to right: 97 + 98 = 195 first, then the string.'],
  ['o', `String s = "aabbbc";
StringBuilder sb = new StringBuilder();
int run = 1;
for (int i = 1; i < s.length(); i++) {
    if (s.charAt(i) == s.charAt(i - 1)) run++;
    else { sb.append(s.charAt(i - 1)).append(run); run = 1; }
}
System.out.println(sb);`, ['a2b3c1', 'a1b2c1', 'a2b3c', 'a2b3'], 3, 'The last run is never written, because nothing follows it.'],
  ['o', `"abc".chars().forEach(c -> System.out.print(c + " "));
"abc".chars().mapToObj(c -> (char) c).forEach(System.out::print);`, ['a b c abc', '97 98 99 abc', '97 98 99 979899', 'a b c 979899'], 1, 'chars() supplies int values; the cast restores the characters.'],
  ['o', `System.out.println(Arrays.toString("a,b,,".split(",")));
System.out.println(Arrays.toString(",a".split(",")));
System.out.println("".split(",").length);`, ['[a, b, , ]\n[, a]\n0', '[a, b]\n[a]\n1', '[a, b]\n[, a]\n1', '[a, b]\n[, a]\n0'], 2, 'Trailing empty parts disappear, leading ones stay; an empty text gives one empty part.'],
  ['o', `String a = "hello";
String b = new String("hello");
String c = "hel" + "lo";
System.out.println((a == b) + " " + (a == c) + " " + a.equals(b));`, ['false true true', 'true true true', 'false false true', 'false true false'], 0, 'The compiler joins constants, so c comes from the pool; new creates another object.'],
  ['o', `char[] x = "listen".toCharArray(), y = "silent".toCharArray();
Arrays.sort(x);
Arrays.sort(y);
System.out.println(new String(x) + " " + x.equals(y) + " " + Arrays.equals(x, y));`, ['eilnst true true', 'listen false true', 'eilnst false false', 'eilnst false true'], 3, 'equals on arrays compares identity; Arrays.equals compares the content.'],
  ['o', `String s = "swiss";
for (char c : s.toCharArray())
    if (s.indexOf(c) == s.lastIndexOf(c)) System.out.print(c);`, ['swi', 'wi', 'w', 's'], 1, 'All characters that occur once are printed, since there is no break after the first.'],
  ['o', `StringBuilder sb = new StringBuilder("abc");
sb.reverse().append("d").insert(0, "x").deleteCharAt(1);
System.out.println(sb);`, ['xcbad', 'xcad', 'xbad', 'abc'], 2, 'cba → cbad → xcbad → the character at index 1 is removed: xbad.'],
  ['o', `Map<Character, Integer> last = new HashMap<>();
int left = 0, best = 0;
String s = "abba";
for (int i = 0; i < s.length(); i++) {
    left = Math.max(left, last.getOrDefault(s.charAt(i), -1) + 1);
    last.put(s.charAt(i), i);
    best = Math.max(best, i - left + 1);
}
System.out.println(best);`, ['2', '3', '4', '1'], 0, 'Without Math.max the left end would jump back at the last a and give 3.'],
  ['o', `String s = "the sky is blue";
String r = "";
for (String w : s.split(" ")) r = w + (r.isEmpty() ? "" : " ") + r;
System.out.println(r);`, ['eulb si yks eht', 'the sky is blue', 'eht yks si eulb', 'blue is sky the'], 3, 'Each word is placed in front, so the order of the words is reversed.'],
  ['t', 'Reverse a string in Java. Which versions do you know, and what do they cost?', 'At work: new StringBuilder(s).reverse().toString(), O(n) time and memory. By hand: copy into a char[] with toCharArray, swap from both ends while l < r, and create a new String. The same cost. In place on the string itself is impossible, because String is immutable.\nTwo versions I would avoid: concatenating with + in a loop, which copies each time and is O(n²), and recursion with substring, which is also O(n²) and overflows the stack for long texts. One detail: StringBuilder.reverse keeps surrogate pairs together, whereas a plain char swap breaks emoji.'],
  ['t', 'How do you check whether two strings are anagrams, and how would you group a list of words?', 'After clarifying case and spaces I compare the lengths. Then either sort both char arrays and compare them with Arrays.equals, O(n log n), or count: an int[26] gets +1 for each letter of the first text and −1 for each of the second, and must be all zeros at the end. That is O(n) and constant memory, for a to z only. For arbitrary text I use a map with code points.\nTo group words I need a key that is the same for all anagrams: the sorted letters. A Map<String, List<String>> with computeIfAbsent collects the words, O(n · k log k) for n words of length k. A string built from the 26 counts works as a key too.'],
  ['t', 'Find the first non-repeating character. Compare the solutions.', 'Two passes: count the frequency of each character, then go through the string again from the front and return the first with count 1. O(n) time; the memory is limited by the alphabet. For ASCII an int[128] is enough, otherwise a map. A LinkedHashMap allows the second pass to go through the map.\nThe short version with indexOf(c) == lastIndexOf(c) needs no memory, but each call scans the text: O(n²). For short inputs that is acceptable. If the characters arrive as a stream, I keep the counts and a queue of candidates, and remove from the front everything that has occurred twice by now. If there is none, I return an empty Optional.'],
  ['t', 'Which clarifying questions do you ask for a string problem, and why do they change the solution?', 'Is upper and lower case relevant? Do spaces and punctuation count? This decides whether I must normalise or skip characters. Which alphabet: only a to z, ASCII or all of Unicode? With a to z an int[26] is enough, otherwise I need a map or code points.\nCan the text be null or empty, and what is the result then? How long is it: for 20 characters the simple O(n²) solution is fine, for a million it is not. For questions about words: can there be several spaces, and how are ties decided? I repeat an example aloud, since “reverse the words” can mean the order of the words or the letters in each word.'],
  ['t', 'Explain the longest palindromic substring with “expand around the centre”.', 'A palindrome is symmetrical around its centre. So I go through all possible centres and grow outwards as long as the characters on both sides are equal. There are 2n − 1 centres: each letter for odd lengths, each gap between two letters for even lengths. A helper that starts with (i, i) or (i, i + 1) covers both cases.\nEach centre costs at most O(n), together O(n²) time with O(1) memory. Checking all substrings would be O(n³), and dynamic programming needs O(n²) memory in addition. Manacher’s algorithm is O(n), but complicated. Typical mistakes: forgetting the even case, and indices that are one off when cutting out the substring.'],
  ['t', 'How does wildcard matching with `*` and `?` work without recursion?', 'Two indices run through text and pattern. If the characters match or the pattern has a ?, both move on. At a * I remember its position and the current text position, and assume at first that it stands for nothing. If a mismatch comes later, I return to the last star, let it take one more character and continue behind it. Without a star the match has failed.\nWhen the text is finished, only stars may be left in the pattern. Only the last star has to be remembered: if a later star was reached, whatever the earlier ones took is already sufficient. The cost is O(m · n) in the worst case with O(1) memory, whereas naive recursion is exponential.'],
  ['t', 'Which methods of `String` take a regular expression, and what goes wrong?', 'matches, split, replaceAll and replaceFirst interpret the argument as a regex; replace, contains and indexOf do not. The classic mistake is split(".") or split("|"): the dot matches every character, so the result is an empty array; the pipe means “empty or empty” and splits between all characters. It must be escaped as "\\\\." or with Pattern.quote.\nTwo further points: in replaceAll a $ or a backslash in the replacement has a special meaning, for which there is Matcher.quoteReplacement. And the pattern is compiled on each call, apart from a fast path in split for simple single characters, so in a hot loop a static final Pattern is better.'],
  ['t', 'What is the difference between `char`, code point and visible character?', 'A char is a 16-bit UTF-16 unit. Characters outside the basic plane, such as emoji, need two of them, a surrogate pair. A code point is the number of a Unicode character; codePoints() and codePointAt work on this level. What a person sees as one character can consist of several code points, for example a flag, a letter with a combining accent or a family emoji.\nIn practice: length(), charAt and a swap of chars are wrong for emoji. For frequencies I use s.codePoints(). To cut a text for display there is BreakIterator, or the regex \\X for grapheme clusters. For a–z tasks it is enough to mention this.'],
  ['t', 'Explain the sliding window using the longest substring without repeating characters.', 'The window is the range from left to i that contains no character twice. The right end moves on by one in each step. A map stores the last position of each character. If the new character already occurs within the window, left jumps to the position behind its last occurrence. The best length is the maximum of i − left + 1.\nThe Math.max(left, …) is essential: in abba the last a has its previous occurrence at 0, far before the window, and without max the window would grow backwards. Each character is entered once, so it is O(n) time instead of O(n²) for all substrings. The memory is limited by the alphabet.'],
  ['t', 'How do you reverse the order of words in a sentence, also with limited memory?', 'Simple: trim, split by \\s+, and append the parts from the back to a StringBuilder, with a space between them. Alternatively Collections.reverse on Arrays.asList and String.join. O(n) time and memory. \\s+ handles several spaces, and trim prevents an empty first element.\nIf the text is given as a char[] and should be changed in place, I first reverse the whole array and then each word separately. After the first step the words are in the right order but written backwards; the second step corrects that. O(n) time and O(1) memory. It is the same idea as rotating an array by three reversals. Several spaces would have to be compacted beforehand.'],
  ['c', 'Clean palindrome', 'Write `class Pal` with `static boolean check(String s)`: only letters and digits count, upper and lower case are the same, the empty text is a palindrome and `null` is not. Use two pointers without a cleaned copy.', `class Pal {
    static boolean check(String s) {
        return new StringBuilder(s).reverse().toString().equals(s);
    }
}`, `check(Pal.check("A man, a plan, a canal: Panama"), "Panama");
check(Pal.check(""), "empty");
check(Pal.check(" .,!"), "only punctuation");
check(Pal.check("No lemon, no melon"), "lemon");
check(!Pal.check("0P"), "0P");
check(!Pal.check("race a car"), "race a car");
check(Pal.check("a."), "a.");
check(!Pal.check(null), "null");`, `class Pal {
    static boolean check(String s) {
        if (s == null) return false;
        int l = 0, r = s.length() - 1;
        while (l < r) {
            if (!Character.isLetterOrDigit(s.charAt(l))) l++;
            else if (!Character.isLetterOrDigit(s.charAt(r))) r--;
            else if (Character.toLowerCase(s.charAt(l++)) != Character.toLowerCase(s.charAt(r--))) return false;
        }
        return true;
    }
}`],
  ['c', 'Compress and expand', 'Write `class Rle` with `static String encode(String s)` (`aaabcc` → `a3b1c2`) and `static String decode(String s)` for the way back. Counts may have several digits. The texts contain no digits themselves; the empty text stays empty.', `class Rle {
    static String encode(String s) {
        StringBuilder sb = new StringBuilder();
        int run = 1;
        for (int i = 1; i < s.length(); i++) {
            if (s.charAt(i) == s.charAt(i - 1)) run++;
            else { sb.append(s.charAt(i - 1)).append(run); run = 1; }
        }
        return sb.toString();
    }
    static String decode(String s) { return s; }
}`, `checkEq("a3b1c2", Rle.encode("aaabcc"), "aaabcc");
checkEq("a1", Rle.encode("a"), "a");
checkEq("", Rle.encode(""), "empty");
checkEq("a1b1a1", Rle.encode("aba"), "aba");
checkEq("x12", Rle.encode("x".repeat(12)), "12 x");
checkEq("aaabcc", Rle.decode("a3b1c2"), "decode");
checkEq("x".repeat(12) + "y", Rle.decode("x12y1"), "two digits");
checkEq("", Rle.decode(""), "decode empty");
checkEq("zz  z", Rle.decode(Rle.encode("zz  z")), "round trip");`, `class Rle {
    static String encode(String s) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1, start = 0; i <= s.length(); i++)
            if (i == s.length() || s.charAt(i) != s.charAt(start)) {
                sb.append(s.charAt(start)).append(i - start);
                start = i;
            }
        return sb.toString();
    }
    static String decode(String s) {
        StringBuilder sb = new StringBuilder();
        int i = 0;
        while (i < s.length()) {
            char c = s.charAt(i++);
            int n = 0;
            while (i < s.length() && Character.isDigit(s.charAt(i))) n = n * 10 + (s.charAt(i++) - '0');
            sb.append(String.valueOf(c).repeat(n));
        }
        return sb.toString();
    }
}`],
  ['c', 'Wildcard', 'Write `class Glob` with `static boolean matches(String text, String pattern)`: `?` is exactly one character, `*` any number including none, everything else is literal. The whole text must match. Patterns such as `*a*a*a*b` on a long text must stay fast, and no regex please.', `class Glob {
    static boolean matches(String text, String pattern) {
        return text.equals(pattern) || pattern.equals("*");
    }
}`, `check(Glob.matches("hello", "he*o"), "he*o");
check(Glob.matches("hello", "h?llo"), "h?llo");
check(Glob.matches("hello", "*"), "*");
check(Glob.matches("", "*"), "* on empty");
check(Glob.matches("", ""), "empty on empty");
check(!Glob.matches("", "?"), "? on empty");
check(!Glob.matches("hello", "he?o"), "he?o");
check(!Glob.matches("hello", "hell"), "too short");
check(Glob.matches("hello", "hello***"), "trailing stars");
check(Glob.matches("mississippi", "m*iss*pi"), "several stars");
check(!Glob.matches("abc", "a.c"), "the dot is literal");
check(!Glob.matches("a".repeat(3000), "*a*a*a*a*a*a*a*a*b"), "long text without b");`, `class Glob {
    static boolean matches(String text, String pattern) {
        int t = 0, p = 0, star = -1, mark = 0;
        while (t < text.length()) {
            if (p < pattern.length() && pattern.charAt(p) == '*') { star = p++; mark = t; }
            else if (p < pattern.length() && (pattern.charAt(p) == '?' || pattern.charAt(p) == text.charAt(t))) { p++; t++; }
            else if (star >= 0) { p = star + 1; t = ++mark; }
            else return false;
        }
        while (p < pattern.length() && pattern.charAt(p) == '*') p++;
        return p == pattern.length();
    }
}`],
],
'coding-sorting': [
  ['m', 'What does it mean that a sort is stable?', ['It never throws an exception', 'Elements with equal keys keep their previous order', 'It always needs the same time', 'It uses no extra memory'], 1, 'Important when sorting by several criteria one after another.'],
  ['m', 'What holds after round i of bubble sort?', ['The first i elements are sorted among themselves', 'The i smallest are at the front', 'The i largest are at the end in their final place', 'The pivot is in its place'], 2, 'That is why the inner loop may end earlier each time.'],
  ['m', 'What gives bubble sort a best case of O(n)?', ['A shorter inner loop', 'A comparison with `>=`', 'A recursive version', 'A flag that stops after a round without a swap'], 3, 'Without the flag all rounds run even on sorted data.'],
  ['m', 'How many comparisons does selection sort need for sorted input of length n?', ['n − 1', 'n log n', '0', 'n(n − 1)/2'], 3, 'It always searches the whole rest for the minimum; it is not adaptive.'],
  ['m', 'What is the strength of selection sort?', ['It is stable', 'At most n − 1 swaps', 'It is adaptive', 'O(n log n)'], 1, 'Useful if writing is much more expensive than reading.'],
  ['m', 'Which algorithm is best for a nearly sorted small array?', ['Selection sort', 'Heap sort', 'Insertion sort', 'Quicksort'], 2, 'Its cost is n plus the number of inversions.'],
  ['m', 'Why is the order in `j >= 0 && a[j] > key` important?', ['The bounds check must come first, otherwise `a[-1]` is read', 'It makes the sort stable', 'It is faster', 'The order does not matter'], 0, '&& does not evaluate the right side if the left one is false.'],
  ['m', 'What are the worst-case time and the extra memory of merge sort on an array?', ['O(n²), O(1)', 'O(n log n), O(1)', 'O(n²), O(n)', 'O(n log n), O(n)'], 3, 'Always log n levels with n steps each, and a buffer of length n.'],
  ['m', 'Which comparison in the merge step makes merge sort stable?', ['`left < right` takes the left one', '`left <= right` takes the left one', '`left != right`', '`left >= right` takes the right one'], 1, 'On a tie the element of the left half must go first.'],
  ['m', 'What is in its final place after a quicksort partition?', ['The smallest element', 'The first element', 'The pivot', 'Nothing yet'], 2, 'Everything on its left is smaller, everything on its right larger or equal.'],
  ['m', 'Which input makes quicksort with the last element as the pivot quadratic?', ['Already sorted input', 'Random input', 'Input of even length', 'Input with negative numbers'], 0, 'One side of the partition is always empty: n levels instead of log n.'],
  ['m', 'What helps against many equal elements in quicksort?', ['A random pivot', 'A larger stack', 'The median of three', 'A three-way partition'], 3, 'The equal elements form a middle part that is finished at once.'],
  ['m', 'How is the recursion depth of quicksort limited to O(log n)?', ['By sorting twice', 'By recursing only into the smaller side and looping over the larger one', 'By a pivot at the start', 'By using a buffer'], 1, 'The smaller side has at most half of the elements.'],
  ['m', 'Why can no comparison sort beat n log n in general?', ['Memory is too slow', 'Swapping costs log n', 'n! orders must be told apart with yes/no answers', 'Recursion needs log n'], 2, 'That needs at least log₂(n!) comparisons, which is about n log n.'],
  ['m', 'When is counting sort a good choice?', ['When the range of values is small and known', 'When the values are strings', 'When memory is very scarce', 'When the values are arbitrary long numbers'], 0, 'O(n + k): with marks from 0 to 100, k is only 101.'],
  ['m', 'What does `Arrays.sort(int[])` use?', ['TimSort', 'Bubble sort', 'Radix sort', 'A dual-pivot quicksort'], 3, 'With insertion sort for small ranges and heap sort as a safety net.'],
  ['m', 'Why does the JDK use a stable algorithm for objects but not for `int`?', ['Objects are larger', 'Equal `int` values cannot be told apart', 'Objects cannot be swapped', 'It is a historical accident only'], 1, 'With objects, equal keys can belong to different elements.'],
  ['m', 'What is wrong with the comparator `(a, b) -> a - b`?', ['It does not compile', 'It sorts in descending order', 'The subtraction can overflow and change the sign', 'It is slow'], 2, 'Use Integer.compare.'],
  ['m', 'Which sorts are all **not** stable?', ['Selection, quick, heap', 'Bubble, insertion, merge', 'Merge, TimSort, heap', 'Insertion, quick, merge'], 0, 'They move elements over long distances past equal ones.'],
  ['m', 'What does the message “Comparison method violates its general contract!” mean?', ['The list contains null', 'The list is too long', 'The list is immutable', 'The comparator contradicts itself'], 3, 'For example it says “larger” for equal elements both ways round. TimSort notices this only sometimes.'],
  ['o', `int[] a = {4, 3, 2, 1};
for (int j = 0; j < a.length - 1; j++)
    if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
System.out.println(Arrays.toString(a));`, ['[3, 2, 1, 4]', '[1, 2, 3, 4]', '[3, 4, 1, 2]', '[1, 3, 2, 4]'], 0, 'One round of bubble sort carries only the largest element to the end.'],
  ['o', `int[] a = {5, 2, 4, 1};
int min = 0;
for (int j = 1; j < a.length; j++) if (a[j] < a[min]) min = j;
int t = a[0]; a[0] = a[min]; a[min] = t;
System.out.println(Arrays.toString(a));`, ['[1, 2, 4, 5]', '[1, 5, 2, 4]', '[2, 5, 4, 1]', '[1, 4, 2, 5]'], 0, 'The first round of selection sort swaps 5 and 1. By chance everything is sorted here already.'],
  ['o', `int[] a = {2, 5, 7, 3, 1};
int key = a[3], j = 2;
while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
a[j + 1] = key;
System.out.println(Arrays.toString(a) + " " + j);`, ['[1, 2, 3, 5, 7] 0', '[2, 3, 5, 7, 1] 0', '[2, 3, 5, 7, 1] 1', '[2, 5, 3, 7, 1] 1'], 1, '7 and 5 are shifted, 2 stops the loop at j = 0, and 3 goes to index 1.'],
  ['o', `int[] a = {3, 8, 1, 6, 4};
int pivot = a[4], i = 0;
for (int j = 0; j < 4; j++)
    if (a[j] < pivot) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
int t = a[i]; a[i] = a[4]; a[4] = t;
System.out.println(Arrays.toString(a) + " " + i);`, ['[1, 3, 4, 6, 8] 2', '[3, 1, 4, 8, 6] 2', '[3, 1, 4, 6, 8] 2', '[3, 1, 8, 6, 4] 2'], 2, 'After the loop: 3, 1 | 8, 6 | 4. The last swap brings 4 to index 2 and 8 to the end.'],
  ['o', `int[] a = {1, 2, 3, 4, 5};
int comparisons = 0;
for (int i = 1; i < a.length; i++) {
    int key = a[i], j = i - 1;
    while (j >= 0) {
        comparisons++;
        if (a[j] <= key) break;
        a[j + 1] = a[j--];
    }
    a[j + 1] = key;
}
System.out.println(comparisons);`, ['10', '5', '0', '4'], 3, 'One comparison per element from the second on: insertion sort is linear on sorted data.'],
  ['o', `List<Integer> list = new ArrayList<>(List.of(3, -2_000_000_000, 2_000_000_000));
list.sort((x, y) -> x - y);
System.out.println(list.get(0) < list.get(2));
list.sort(Integer::compare);
System.out.println(list.get(0) < list.get(2));`, ['true\ntrue', 'false\ntrue', 'false\nfalse', 'true\nfalse'], 1, 'With the overflow 2 000 000 000 counts as smaller than −2 000 000 000.'],
  ['o', `List<String> w = new ArrayList<>(List.of("pear", "fig", "plum", "kiwi", "apple"));
w.sort(Comparator.comparingInt(String::length));
System.out.println(w);`, ['[fig, kiwi, pear, plum, apple]', '[fig, plum, pear, kiwi, apple]', '[fig, pear, plum, kiwi, apple]', '[apple, pear, plum, kiwi, fig]'], 2, 'List.sort is stable: the words with four letters keep their order.'],
  ['o', `Integer[] a = {3, 1, 2};
Integer[] b = a.clone();
Arrays.sort(a, Collections.reverseOrder());
Arrays.sort(b, 0, 2);
System.out.println(Arrays.toString(a) + " " + Arrays.toString(b));`, ['[3, 2, 1] [1, 3, 2]', '[3, 2, 1] [1, 2, 3]', '[1, 2, 3] [1, 3, 2]', '[3, 2, 1] [2, 1, 3]'], 0, 'The range is [0, 2): index 2 is not sorted along.'],
  ['o', `int[] count = new int[4];
for (int x : new int[]{3, 1, 3, 0, 1, 3}) count[x]++;
StringBuilder sb = new StringBuilder();
for (int v = 0; v < 4; v++) sb.append(String.valueOf(v).repeat(count[v]));
System.out.println(sb);`, ['0123', '1203', '333110', '011333'], 3, 'Counting sort: write each value as often as it was counted.'],
  ['o', `int[] a = {2, 0, 1, 2, 0, 1};
int lt = 0, i = 0, gt = 5, steps = 0;
while (i <= gt) {
    steps++;
    if (a[i] < 1) { int t = a[lt]; a[lt++] = a[i]; a[i++] = t; }
    else if (a[i] > 1) { int t = a[gt]; a[gt--] = a[i]; a[i] = t; }
    else i++;
}
System.out.println(Arrays.toString(a) + " " + steps);`, ['[0, 0, 1, 1, 2, 2] 12', '[0, 0, 1, 1, 2, 2] 6', '[2, 2, 1, 1, 0, 0] 6', '[0, 1, 0, 1, 2, 2] 6'], 1, 'The Dutch national flag examines each element exactly once.'],
  ['o', `int[] left = {1, 4, 4}, right = {2, 4};
StringBuilder sb = new StringBuilder();
int i = 0, j = 0;
while (i < 3 || j < 2)
    if (i < 3 && (j >= 2 || left[i] <= right[j])) { sb.append("L").append(left[i++]).append(" "); }
    else sb.append("R").append(right[j++]).append(" ");
System.out.println(sb.toString().trim());`, ['L1 R2 R4 L4 L4', 'L1 L4 L4 R2 R4', 'L1 R2 L4 L4 R4', 'L1 R2 L4 R4 L4'], 2, 'With <= the equal elements of the left half go first: stable.'],
  ['o', `static int depth(int lo, int hi) {
    if (hi - lo < 2) return 0;
    int mid = (lo + hi) >>> 1;
    return 1 + Math.max(depth(lo, mid), depth(mid, hi));
}
System.out.println(depth(0, 8) + " " + depth(0, 9) + " " + depth(0, 1024));`, ['3 4 10', '8 9 1024', '4 5 11', '3 3 10'], 0, 'Merge sort has about log₂ n levels, rounded up.'],
  ['t', 'Explain quicksort, its complexity and how you avoid the worst case.', 'Choose a pivot and partition the range: smaller elements to the left, larger to the right. The pivot is then in its final place, and both sides are sorted recursively. If the partition is roughly balanced there are log n levels with n steps each: O(n log n) on average, in place, with small constants because it works through memory sequentially.\nThe worst case is O(n²), when one side is always empty: sorted input with the first or last element as the pivot. A random pivot or the median of three makes this unlikely. Many equal elements need a three-way partition. Recursing only into the smaller side limits the stack to O(log n). Quicksort is not stable.'],
  ['t', 'Compare merge sort and quicksort. When do you prefer which?', 'Both divide and conquer with O(n log n) on average. Merge sort halves blindly and works when merging, quicksort works when partitioning. Merge sort guarantees n log n in the worst case and is stable, but needs O(n) extra memory for arrays. Quicksort is in place and usually faster in practice thanks to its locality, but it is not stable and has a quadratic worst case.\nI prefer merge sort for objects sorted by several criteria, for linked lists, and for data on disk (external sorting). Quicksort for primitives in memory. The JDK decides the same way: dual-pivot quicksort for primitives and TimSort, a merge sort, for objects.'],
  ['t', 'What does stability mean, and where does it matter in practice?', 'A stable sort keeps the order of elements that the comparator considers equal. With plain numbers it cannot be observed, with objects it can. Example: a table is first sorted by name and then by department with a click on a column header. With a stable algorithm the names within each department are still in order.\nBubble, insertion, merge sort and TimSort are stable; selection, quick and heap sort are not, since they swap over long distances. In Java, List.sort and Arrays.sort for objects guarantee stability in their documentation, so successive sorting by several keys is allowed. Clearer is one comparator with thenComparing.'],
  ['t', 'Which sorting algorithms does the JDK use, and why two different ones?', 'For primitive types Arrays.sort uses a dual-pivot quicksort: two pivots, three parts, insertion sort for short ranges, and a switch to heap sort if the recursion becomes too deep. Stability plays no role, because equal ints cannot be distinguished, so the speed and the low memory of an in-place method win.\nFor objects it uses TimSort, a merge sort that recognises runs that are already sorted and extends short ones by insertion sort. It is stable, never slower than O(n log n) and linear on sorted data. It also makes few comparisons, which matters as a comparator can be expensive. For very large arrays there is parallelSort, which uses the common fork/join pool.'],
  ['t', 'Why is insertion sort used in practice although it is O(n²)?', 'The asymptotic cost only says something about large n. For small ranges the constants count: insertion sort has no recursion, no buffer and a very short inner loop on neighbouring memory cells. Up to a few dozen elements it is faster than merge sort or quicksort. That is why both of the JDK’s algorithms switch to it for short ranges.\nIn addition it is adaptive: the cost is O(n + number of inversions). If only a few elements are out of place, or new elements are appended to a sorted list, it is almost linear. It is stable and works online, meaning that elements can arrive one at a time.'],
  ['t', 'Prove or explain why comparison-based sorting cannot be faster than n log n. How do counting and radix sort get round it?', 'A comparison sort learns about the data only through yes/no answers. n different elements can be in n! orders, and the algorithm must react differently to each. With c comparisons at most 2^c cases can be distinguished, so 2^c ≥ n!, which means c ≥ log₂(n!), and that grows like n log n.\nCounting sort does not compare: it uses the value as an index and counts occurrences. That takes O(n + k) for k possible values, and it is only sensible if k is not much larger than n. Radix sort applies a stable counting sort per digit, O(d · (n + b)). The price is that these methods only work for integers or keys that can be broken down like them.'],
  ['t', 'What must a `Comparator` guarantee, and what happens if it does not?', 'The sign must turn when the arguments are swapped, it must be transitive, and if two elements are equal both must compare to all others in the same way. Typical violations: a − b with overflow, a < b ? −1 : 1 without the case 0, comparing by a random or changing value, and boolean conditions that forget a case.\nThen the result may be wrongly sorted without a message. TimSort discovers some contradictions while merging and throws an IllegalArgumentException, “Comparison method violates its general contract!”, but only from 32 elements on and only for certain data. So it passes the tests and fails in production. The remedy is Comparator.comparing, thenComparing and Integer.compare instead of hand-written arithmetic.'],
  ['t', 'How would you sort 10 GB of numbers with 1 GB of memory?', 'With external merge sort. Phase one: read blocks that fit into memory, say 800 MB, sort each with Arrays.sort and write it to its own temporary file. That gives about 13 sorted runs. Phase two: open all runs at the same time with buffered reading and merge them with a priority queue that holds the current head of each run. Take the smallest, write it, read the next one from the same run.\nEach number is read and written twice, sequentially, so the disk works at full speed. Time O(n log n), memory for the buffers only. If the numbers have a small range, counting them in one pass is even simpler. Databases do the same for ORDER BY without an index.'],
  ['t', 'Explain the Dutch national flag algorithm.', 'It sorts an array with three kinds of values, for example 0, 1 and 2, in one pass and in place. Three pointers divide the array: before lt are the small ones, between lt and i the middle ones, behind gt the large ones, and between i and gt the unknown part, which shrinks with each step.\nIf a[i] is small, swap it with a[lt] and move both on. If it is large, swap it with a[gt] and move only gt back, as the element that has arrived has not been examined yet; forgetting this is the typical mistake. If it is in the middle, only i moves on. O(n) time and O(1) memory. As the partition step of quicksort it handles duplicates well.'],
  ['t', 'An interviewer asks: “Sort a list of employees by department, then by salary descending, then by name.” What do you write, and what do you watch out for?', 'list.sort(Comparator.comparing(Employee::department).thenComparing(Employee::salary, Comparator.reverseOrder()).thenComparing(Employee::name)). I pass reverseOrder as the second argument of thenComparing, because a trailing reversed() would reverse the whole chain so far including the department.\nPoints to check: null departments need Comparator.nullsLast, otherwise there is a NullPointerException. Names may need a Collator for language-specific order. The list must be modifiable; for the result of toList() I use stream().sorted(). If the salary is a BigDecimal, compareTo is right and equals is not. The cost is O(n log n), and the sort is stable.'],
  ['c', 'Merge sort', 'Write `class Merge` with `static <T> void sort(T[] a, java.util.Comparator<? super T> c)`: a **stable** merge sort without `Arrays.sort` or `List.sort`.', `class Merge {
    static <T> void sort(T[] a, java.util.Comparator<? super T> c) {
        for (int i = 0; i < a.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) if (c.compare(a[j], a[min]) < 0) min = j;
            T t = a[i]; a[i] = a[min]; a[min] = t;
        }
    }
}`, `Integer[] a = {5, 2, 4, 1, 3, 2};
Merge.sort(a, Comparator.naturalOrder());
checkEq("[1, 2, 2, 3, 4, 5]", Arrays.toString(a), "numbers");
Integer[] none = {};
Merge.sort(none, Comparator.naturalOrder());
String[] w = {"bb1", "a1", "bb2", "a2", "bb3", "ccc", "a3"};
Merge.sort(w, Comparator.comparingInt(String::length));
checkEq("[a1, a2, a3, bb1, bb2, bb3, ccc]", Arrays.toString(w), "stable by length");
Random r = new Random(3);
for (int t = 0; t < 200; t++) {
    Integer[] x = r.ints(r.nextInt(60), 0, 20).boxed().toArray(Integer[]::new), y = x.clone();
    Merge.sort(x, Comparator.reverseOrder());
    Arrays.sort(y, Comparator.reverseOrder());
    checkEq(Arrays.toString(y), Arrays.toString(x), "random " + t);
}
Integer[] big = r.ints(200_000).boxed().toArray(Integer[]::new);
Merge.sort(big, Comparator.naturalOrder());
for (int i = 1; i < big.length; i++) if (big[i - 1] > big[i]) check(false, "big array sorted");`, `class Merge {
    static <T> void sort(T[] a, java.util.Comparator<? super T> c) { sort(a, a.clone(), 0, a.length, c); }

    private static <T> void sort(T[] a, T[] tmp, int lo, int hi, java.util.Comparator<? super T> c) {
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        sort(a, tmp, lo, mid, c);
        sort(a, tmp, mid, hi, c);
        System.arraycopy(a, lo, tmp, lo, hi - lo);
        for (int k = lo, i = lo, j = mid; k < hi; k++)
            a[k] = i < mid && (j >= hi || c.compare(tmp[i], tmp[j]) <= 0) ? tmp[i++] : tmp[j++];
    }
}`],
  ['c', 'Robust quicksort', 'Write `class Quick` with `static void sort(int[] a)`, in place and without library sorting. It must cope with 200 000 sorted and with 200 000 equal elements (time and recursion depth).', `class Quick {
    static void sort(int[] a) { sort(a, 0, a.length - 1); }
    static void sort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = a[hi], i = lo;
        for (int j = lo; j < hi; j++) if (a[j] < p) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
        a[hi] = a[i]; a[i] = p;
        sort(a, lo, i - 1);
        sort(a, i + 1, hi);
    }
}`, `Random r = new Random(5);
for (int t = 0; t < 300; t++) {
    int[] x = r.ints(r.nextInt(50), -20, 20).toArray(), y = x.clone();
    Quick.sort(x);
    Arrays.sort(y);
    checkEq(Arrays.toString(y), Arrays.toString(x), "random " + t);
}
Quick.sort(new int[0]);
int[] sorted = new int[200_000], same = new int[200_000], down = new int[200_000];
for (int i = 0; i < 200_000; i++) { sorted[i] = i; down[i] = 200_000 - i; same[i] = 7; }
Quick.sort(sorted);
Quick.sort(down);
Quick.sort(same);
check(sorted[0] == 0 && sorted[199_999] == 199_999, "sorted input");
check(down[0] == 1 && down[199_999] == 200_000, "descending input");`, `class Quick {
    private static final java.util.Random RND = new java.util.Random();
    static void sort(int[] a) { sort(a, 0, a.length - 1); }
    private static void sort(int[] a, int lo, int hi) {
        while (lo < hi) {
            int p = a[lo + RND.nextInt(hi - lo + 1)], lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (a[i] < p) swap(a, lt++, i++);
                else if (a[i] > p) swap(a, i, gt--);
                else i++;
            }
            if (lt - lo < hi - gt) { sort(a, lo, lt - 1); lo = gt + 1; }
            else { sort(a, gt + 1, hi); hi = lt - 1; }
        }
    }
    private static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}`],
  ['c', 'Merge sorted arrays', 'Write `class Join` with `static void into(int[] a, int n, int[] b)`: `a` contains n sorted elements and has room for all of `b` behind them; afterwards `a` is completely sorted. In place, O(n + m), without sorting. Also `static int[] all(int[][] parts)`, which merges any number of sorted arrays with a heap.', `class Join {
    static void into(int[] a, int n, int[] b) { System.arraycopy(b, 0, a, n, b.length); }
    static int[] all(int[][] parts) { return parts[0]; }
}`, `int[] a = {1, 3, 5, 0, 0, 0};
Join.into(a, 3, new int[]{2, 3, 6});
checkEq("[1, 2, 3, 3, 5, 6]", Arrays.toString(a), "mixed");
int[] b = {4, 5, 0, 0};
Join.into(b, 2, new int[]{1, 2});
checkEq("[1, 2, 4, 5]", Arrays.toString(b), "b in front");
int[] c = {7};
Join.into(c, 0, new int[]{3});
checkEq("[3]", Arrays.toString(c), "a empty");
int[] d = {1, 2};
Join.into(d, 2, new int[0]);
checkEq("[1, 2]", Arrays.toString(d), "b empty");
checkEq("[1, 1, 2, 3, 4, 9]", Arrays.toString(Join.all(new int[][]{{1, 4, 9}, {}, {1, 2}, {3}})), "all");
checkEq("[]", Arrays.toString(Join.all(new int[0][])), "nothing");`, `class Join {
    static void into(int[] a, int n, int[] b) {
        int i = n - 1, j = b.length - 1;
        for (int k = n + b.length - 1; j >= 0; k--) a[k] = i >= 0 && a[i] > b[j] ? a[i--] : b[j--];
    }
    static int[] all(int[][] parts) {
        var heap = new java.util.PriorityQueue<int[]>((x, y) -> Integer.compare(parts[x[0]][x[1]], parts[y[0]][y[1]]));
        int total = 0;
        for (int p = 0; p < parts.length; p++) {
            total += parts[p].length;
            if (parts[p].length > 0) heap.add(new int[]{p, 0});
        }
        int[] out = new int[total];
        for (int k = 0; k < total; k++) {
            int[] head = heap.poll();
            out[k] = parts[head[0]][head[1]];
            if (++head[1] < parts[head[0]].length) heap.add(head);
        }
        return out;
    }
}`],
],
'coding-with-streams': [
  ['m', 'Which three parts does every stream solution have?', ['Loop, condition, counter', 'Source, intermediate operations, terminal operation', 'Map, reduce, print', 'Supplier, consumer, function'], 1, 'Naming them before writing gives you the pipeline.'],
  ['m', 'What is the element type of `Stream.of(intArray)`?', ['`Integer`', '`int`', '`int[]`', '`Object`'], 2, 'The stream has one element, the array. Arrays.stream(intArray) gives an IntStream.'],
  ['m', 'Which operation expresses “n has no divisor”?', ['`noneMatch(i -> n % i == 0)`', '`anyMatch(i -> n % i == 0)`', '`count()`', '`allMatch(i -> n % i == 0)`'], 0, 'It stops at the first divisor found.'],
  ['m', 'What does `Collectors.counting()` return per group?', ['`Integer`', '`int`', '`Optional<Long>`', '`Long`'], 3, 'So `e.getValue().equals(1)` is always false; `== 1` works through unboxing.'],
  ['m', 'How do you keep the order of first occurrence when counting?', ['`groupingBy(f, counting())`', '`groupingBy(f, LinkedHashMap::new, counting())`', '`groupingBy(f, TreeMap::new, counting())`', '`toMap(f, f)`'], 1, 'The three-argument form lets you choose the map.'],
  ['m', 'Which pipeline finds the second largest **distinct** number?', ['`sorted().skip(1).findFirst()`', '`max().skip(1)`', '`distinct().sorted(reverseOrder()).skip(1).findFirst()`', '`limit(2).max()`'], 2, 'Without distinct a duplicate of the maximum would count; without reverseOrder it is the second smallest.'],
  ['m', 'Why does the second-largest pipeline on an `int[]` need `boxed()`?', ['`IntStream` has no `sorted(Comparator)`', '`IntStream` has no `skip`', 'For performance', '`distinct` works only on objects'], 0, 'IntStream.sorted() is always ascending.'],
  ['m', 'What is the problem with `filter(x -> !seen.add(x))`?', ['It does not compile', 'It finds nothing', 'It sorts the elements', 'The lambda has a side effect and fails in parallel streams'], 3, 'It works sequentially; grouping and filtering by count is the clean way.'],
  ['m', 'How do you find the positions of a value in an array with streams?', ['`Arrays.stream(a).indexOf(v)`', '`IntStream.range(0, a.length).filter(i -> a[i] == v)`', '`Arrays.stream(a).filter(x -> x == v)`', '`Stream.of(a).position(v)`'], 1, 'Stream the indices, because an element does not know its position.'],
  ['m', 'Which operation turns lines into a stream of words?', ['`map(l -> l.split(" "))`', '`peek`', '`flatMap(l -> Arrays.stream(l.split(" ")))`', '`collect(joining(" "))`'], 2, 'map would give a stream of arrays.'],
  ['m', 'What is special about `partitioningBy` compared with `groupingBy`?', ['The map always contains both `true` and `false`', 'It sorts the groups', 'It accepts more than two groups', 'It returns lists only'], 0, 'With groupingBy a missing group simply has no key.'],
  ['m', 'The rule for ties matters when searching for the longest word. What is the cleanest way?', ['Rely on `max` returning the last one', 'Call `parallel()`', 'Call `max` twice', 'State the rule in the comparator with `thenComparing`'], 3, 'The JDK keeps the first of equal ones, but the documentation of max does not promise it.'],
  ['m', 'What happens if the terminal operation is missing?', ['A compile error', 'Nothing: intermediate steps are lazy', 'The stream runs in the background', 'An `IllegalStateException`'], 1, 'Not even a peek or map lambda is called.'],
  ['m', 'What does the second terminal operation on the same stream do?', ['It returns the same result', 'It returns 0', 'It throws an `IllegalStateException`', 'It starts from the beginning'], 2, 'A stream can be used once; create a new one from the source.'],
  ['m', 'How do you produce Fibonacci numbers with a stream?', ['`Stream.iterate` with the pair of two values as the element', '`IntStream.range` with `sum`', '`Stream.generate` without state', '`parallel().reduce`'], 0, 'The element carries the state that the next step needs.'],
  ['m', 'What does `toMap(k, v)` do with duplicate keys and no merge function?', ['It keeps the first', 'It keeps the last', 'It collects them in a list', 'It throws an `IllegalStateException`'], 3, 'Pass (a, b) -> a or another merge function.'],
  ['m', 'Why collect sorted map entries into a `LinkedHashMap`?', ['It is faster', 'An ordinary `HashMap` would lose the order', '`toMap` requires it', 'It allows null keys'], 1, 'LinkedHashMap keeps the order of insertion.'],
  ['m', 'What is `reduce("", (r, c) -> c + r)` for reversing a text?', ['The fastest solution', 'Wrong', 'Correct, but O(n²), as every step copies the text', 'A compile error'], 2, 'new StringBuilder(s).reverse() is linear.'],
  ['m', 'Which built-in gatherer supplies overlapping pairs of neighbours (Java 24+)?', ['`Gatherers.windowSliding(2)`', '`Gatherers.windowFixed(2)`', '`Gatherers.scan`', '`Gatherers.fold`'], 0, 'windowFixed gives blocks that do not overlap.'],
  ['m', 'For which task is a loop usually the better choice?', ['Counting words', 'Grouping by department', 'Joining names with a comma', 'Moving zeros to the end in place'], 3, 'Two pointers and in-place changes are state, which does not fit into lambdas.'],
  ['o', `int[] a = {1, 2, 3};
System.out.println(Stream.of(a).count() + " " + Arrays.stream(a).count());`, ['3 3', '1 3', '1 1', '3 1'], 1, 'Stream.of(int[]) contains the array as one element.'],
  ['o', `System.out.println(Stream.of(5, 9, 9, 2)
    .sorted(Comparator.reverseOrder())
    .skip(1)
    .findFirst()
    .get());`, ['5', '2', '9', '4'], 2, 'Without distinct() the second 9 is the second element.'],
  ['o', `Map<Character, Long> m = "banana".chars()
    .mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(c -> c, TreeMap::new, Collectors.counting()));
System.out.println(m);`, ['{a=3, b=1, n=2}', '{b=1, a=3, n=2}', '{a=3, n=2, b=1}', '{97=3, 98=1, 110=2}'], 0, 'TreeMap sorts by key.'],
  ['o', `Stream<String> s = Stream.of("a", "b").peek(System.out::print);
System.out.print("start ");
System.out.println(s.map(String::toUpperCase).toList());`, ['ab start [A, B]', 'start [A, B]', 'start ab[a, b]', 'start ab[A, B]'], 3, 'peek runs only when toList pulls the elements.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 13).reduce(1, (a, b) -> a * b) == 6227020800L);
System.out.println(LongStream.rangeClosed(1, 13).reduce(1, (a, b) -> a * b));`, ['true\n6227020800', 'false\n6227020800', 'false\n1932053504', 'true\n1932053504'], 1, 'Streams of int overflow just like a loop.'],
  ['o', `System.out.println(Stream.of("we", "like", "java")
    .reduce((a, b) -> b.length() >= a.length() ? b : a).get()
    + " " + Stream.of("we", "like", "java")
    .sorted(Comparator.comparingInt(String::length).reversed()).findFirst().get());`, ['like like', 'java java', 'java like', 'like java'], 2, 'With >= the later of two equal ones wins; the stable sort leaves the first in front.'],
  ['o', `Map<Boolean, List<Integer>> p = Stream.of(1, 3, 5).collect(Collectors.partitioningBy(x -> x % 2 == 0));
Map<Boolean, List<Integer>> g = Stream.of(1, 3, 5).collect(Collectors.groupingBy(x -> x % 2 == 0));
System.out.println(p.get(true) + " " + g.get(true));`, ['[] null', '[] []', 'null null', 'null []'], 0, 'partitioningBy always creates both groups.'],
  ['o', `System.out.println(Stream.iterate(new int[]{0, 1}, f -> new int[]{f[1], f[0] + f[1]})
    .limit(8).map(f -> f[0]).map(String::valueOf).collect(Collectors.joining(",")));`, ['1,1,2,3,5,8,13,21', '0,1,2,3,4,5,6,7', '0,1,1,2,3,5,8', '0,1,1,2,3,5,8,13'], 3, 'Eight pairs, of which the first component is taken.'],
  ['o', `System.out.println(Stream.of(4, 1, 3, 2).limit(2).sorted().toList()
    + " " + Stream.of(4, 1, 3, 2).sorted().limit(2).toList());`, ['[1, 2] [1, 2]', '[1, 4] [1, 2]', '[4, 1] [1, 2]', '[1, 4] [4, 1]'], 1, 'The order of the steps matters: limit first takes 4 and 1.'],
  ['o', `Stream<Integer> s = Stream.of(1, 2, 3);
System.out.print(s.filter(x -> x > 1).count() + " ");
try {
    System.out.println(s.count());
} catch (IllegalStateException e) {
    System.out.println("used");
}`, ['2 3', '2 2', '2 used', '2 0'], 2, 'After filter the original stream is already linked and cannot be used again.'],
  ['o', `Map<Character, Long> m = "aab".chars().mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(c -> c, Collectors.counting()));
System.out.println(m.get('b') == 1);
System.out.println(m.get('b').equals(1));`, ['true\nfalse', 'true\ntrue', 'false\nfalse', 'false\ntrue'], 0, 'The value is a Long; equals with an Integer is false, == unboxes.'],
  ['o', `System.out.println(IntStream.range(0, 5).mapToObj(i -> i % 2 == 0 ? "x" : "-").collect(Collectors.joining("", "[", "]")));`, ['[x-x-]', 'x-x-x', '[-x-x-]', '[x-x-x]'], 3, 'Indices 0 to 4; joining with prefix and suffix.'],
  ['t', 'Count how often each word occurs in a list of lines and return the three most frequent. Explain your pipeline.', 'Source: the lines. flatMap(l -> Arrays.stream(l.toLowerCase().split("\\\\W+"))) makes words out of them, filter removes empty ones. Then collect(groupingBy(identity(), counting())) produces a Map<String, Long>. A second stream over the entrySet sorts by value in descending order, on ties by key, and limit(3) with toList() gives the result.\nTwo stages are necessary, since the counts are only known after all words. The comparator needs explicit types: Map.Entry.<String, Long>comparingByValue().reversed(). Cost: O(n) for counting and O(m log m) for sorting the m different words; for very many a priority queue of size 3 would be better.'],
  ['t', 'Find the second highest salary with streams. What do you clarify, and what does it cost?', 'I clarify whether equal salaries count as one. If so: employees.stream().map(Employee::salary).distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst(), which returns an Optional and so covers fewer than two different values. If the employees themselves are wanted, I determine the salary first and then filter, or group in a TreeMap by salary in reverse order.\nThe cost is O(n log n) because of the sorting. A loop with two variables is O(n). For a list in memory I prefer the readable version, for large tables the database with DENSE_RANK. Note that distinct on BigDecimal treats 1.0 and 1.00 as different, because equals compares the scale.'],
  ['t', 'What is a side effect in a stream, and why is it a problem? Give an example.', 'A lambda has a side effect if it changes state outside itself: forEach(list::add), a counter in an int[] or filter(x -> !seen.add(x)). Sequentially this often works. The documentation nevertheless demands that the functions be non-interfering and, in most cases, stateless, since the implementation may skip steps or change their order.\nIn parallel, several threads write to an ArrayList or HashSet at the same time: elements are lost or an exception is thrown. The way out is a terminal operation that does the collecting itself: toList(), count(), groupingBy. Collectors use one container per thread and merge them at the end. An exception is forEach for real output such as printing.'],
  ['t', 'When do you prefer a loop to a stream? Give concrete examples.', 'When several variables change together, such as in Euclid’s algorithm, the sliding window or the equilibrium index: the stream version has to pack the state into an array or record and is harder to read. When the array is changed in place, for example reversing or moving zeros. When I jump forwards and backwards through positions, or need break with a complicated condition.\nAlso when the lambda would have to throw a checked exception, as with file operations, and in hot code with primitives where every nanosecond counts. Conversely, I use streams for filtering, transforming, grouping and summarising, where they say what is wanted. A mixture is fine: a stream for the preparation, a loop for the algorithm.'],
  ['t', 'Explain `groupingBy` with one, two and three arguments.', 'With one argument, groupingBy(Employee::dept), the classifier determines the key, and the values are lists: Map<Dept, List<Employee>>. With two arguments a downstream collector says what happens to each group: counting(), averagingDouble(Employee::salary), mapping(Employee::name, toList()), or again a groupingBy for nested groups.\nWith three arguments the map factory stands in the middle: groupingBy(f, TreeMap::new, counting()) sorts by key, LinkedHashMap::new keeps the order of first occurrence. By default it is a HashMap without a guaranteed order. The classifier must not return null, otherwise a NullPointerException is thrown. For a yes/no question partitioningBy is better, as both keys always exist.'],
  ['t', 'Compare `map` and `flatMap` using a typical task.', 'map turns each element into exactly one other: n elements in, n out. flatMap turns each element into a stream and joins these streams together: from one element there can be zero, one or many. Task: all different words in several lines. map(l -> l.split(" ")) gives a Stream<String[]>, with which distinct() compares arrays by identity.\nflatMap(l -> Arrays.stream(l.split(" "))) gives a Stream<String>, on which distinct() and sorted() work as expected. Other cases: all orders of all customers, or the pairs of two index ranges. If each element results in only a few values, mapMulti since Java 16 is an alternative without the small streams in between.'],
  ['t', 'How do you solve tasks that need the index or the neighbour of an element?', 'A stream element does not know its position. So I stream the indices: IntStream.range(0, n) and access the array or the list inside the lambda. Positions of a value: filter(i -> a[i] == v). “Is it sorted?”: IntStream.range(1, n).allMatch(i -> a[i − 1] <= a[i]). That requires fast random access, so an ArrayList or an array but not a LinkedList.\nSince Java 24 there are gatherers: Gatherers.windowSliding(2) supplies the neighbours as a list, windowFixed(k) blocks and scan running results. They also work on streams without an index, for example lines of a file. For more complicated state a loop is the clearer solution, and I say so.'],
  ['t', 'Which mistakes do you look for when reviewing stream code?', 'Reusing a stream variable, which throws an IllegalStateException. A missing terminal operation, so that nothing happens. limit before sorted, if the smallest are wanted. toMap without a merge function for data with duplicates. forEach that fills a list instead of toList(). Boxing where IntStream with sum() is available.\nAlso: changing the result of toList(), which is unmodifiable. parallel() without measurement, for few elements, or with shared state. get() on an Optional without a check. Long lambdas that should be named methods. And two or three nested streams in one statement: there a variable with a good name for the intermediate result helps more than any comment.'],
  ['t', 'Find the first non-repeating character with streams. Why does it take two streams?', 'First stage: s.chars().mapToObj(c -> (char) c).collect(groupingBy(identity(), LinkedHashMap::new, counting())). It gives the frequencies in the order of first occurrence. Second stage: over the entrySet, filter(e -> e.getValue() == 1), map(getKey), findFirst(), which returns an Optional, empty if every character repeats.\nOne stage is not enough, because for the first character you only know at the end of the text whether it occurs again. The LinkedHashMap is decisive: with the default HashMap findFirst would return the first in hash order. O(n) time. The one-liner with indexOf == lastIndexOf needs only one stream, but it scans the text for each character and is O(n²).'],
  ['t', 'What happens internally when `findFirst` follows `filter` and `map`? What does this mean for costs?', 'Streams are lazy and process element by element, not step by step. The terminal operation findFirst pulls the first element through filter and map; if it does not pass, the next one follows. As soon as one arrives, processing stops. The following elements are never touched. So with a million elements perhaps three are examined.\nThis applies to short-circuiting operations: findFirst, findAny, anyMatch, allMatch, noneMatch and limit. It also works with infinite sources. The exception is stateful steps: sorted() in between must read everything first, and then the advantage is gone. So filter should come before sorted, and sorted should be left out if only the minimum is wanted: min() is linear.'],
  ['c', 'Numbers with streams', 'Write `class S1` with `static java.util.List<Integer> primes(int n)` (primes up to n), `static java.util.Optional<Integer> kthLargest(int[] a, int k)` (k-th largest distinct value) and `static int digitSum(int n)` (also for negative numbers).', `class S1 {
    static java.util.List<Integer> primes(int n) { return java.util.List.of(); }
    static java.util.Optional<Integer> kthLargest(int[] a, int k) {
        return java.util.Arrays.stream(a).boxed().sorted().skip(k).findFirst();
    }
    static int digitSum(int n) { return String.valueOf(n).chars().sum(); }
}`, `checkEq(List.of(2, 3, 5, 7, 11, 13), S1.primes(16), "primes up to 16");
checkEq(List.of(), S1.primes(1), "primes up to 1");
checkEq(List.of(2), S1.primes(2), "primes up to 2");
int[] a = {5, 9, 9, 2};
checkEq(Optional.of(9), S1.kthLargest(a, 1), "1st");
checkEq(Optional.of(5), S1.kthLargest(a, 2), "2nd");
checkEq(Optional.empty(), S1.kthLargest(a, 4), "4th");
checkEq(29, S1.digitSum(9875), "9875");
checkEq(6, S1.digitSum(-123), "-123");
checkEq(47, S1.digitSum(Integer.MIN_VALUE), "MIN_VALUE");`, `import java.util.*;
import java.util.stream.*;

class S1 {
    static List<Integer> primes(int n) {
        return IntStream.rangeClosed(2, n)
            .filter(x -> IntStream.rangeClosed(2, (int) Math.sqrt(x)).noneMatch(i -> x % i == 0))
            .boxed().toList();
    }
    static Optional<Integer> kthLargest(int[] a, int k) {
        return Arrays.stream(a).boxed().distinct().sorted(Comparator.reverseOrder()).skip(k - 1).findFirst();
    }
    static int digitSum(int n) {
        return String.valueOf(Math.abs((long) n)).chars().map(c -> c - '0').sum();
    }
}`],
  ['c', 'Text with streams', 'Write `class S2` with `static java.util.Optional<Character> firstUnique(String s)`, `static String capitalise(String s)` (first letter of each word in upper case, words joined by one space) and `static java.util.List<String> top(java.util.List<String> lines, int k)`: the k most frequent words in lower case, on ties alphabetical; words are separated by spaces.', `class S2 {
    static java.util.Optional<Character> firstUnique(String s) { return java.util.Optional.of(s.charAt(0)); }
    static String capitalise(String s) { return s.toUpperCase(); }
    static java.util.List<String> top(java.util.List<String> lines, int k) { return lines.stream().limit(k).toList(); }
}`, `checkEq(Optional.of('w'), S2.firstUnique("swiss"), "swiss");
checkEq(Optional.empty(), S2.firstUnique("aabb"), "aabb");
checkEq(Optional.empty(), S2.firstUnique(""), "empty");
checkEq(Optional.of('z'), S2.firstUnique("zebra"), "order, not alphabet");
checkEq("The Quick Fox", S2.capitalise("the quick  fox"), "capitalise");
checkEq("A", S2.capitalise("a"), "one letter");
checkEq(List.of("java", "is"), S2.top(List.of("Java is fun", "java is Java", "sql"), 2), "top 2");
checkEq(List.of("a", "b"), S2.top(List.of("b a", "c"), 2), "ties alphabetical");`, `import java.util.*;
import java.util.stream.*;

class S2 {
    static Optional<Character> firstUnique(String s) {
        Map<Character, Long> count = s.chars().mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(c -> c, LinkedHashMap::new, Collectors.counting()));
        return count.entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst();
    }
    static String capitalise(String s) {
        return Arrays.stream(s.trim().split(" +"))
            .map(w -> Character.toUpperCase(w.charAt(0)) + w.substring(1))
            .collect(Collectors.joining(" "));
    }
    static List<String> top(List<String> lines, int k) {
        Map<String, Long> count = lines.stream().flatMap(l -> Arrays.stream(l.toLowerCase().split(" +")))
            .collect(Collectors.groupingBy(w -> w, Collectors.counting()));
        return count.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
            .limit(k).map(Map.Entry::getKey).toList();
    }
}`],
  ['c', 'Employees', 'Given `record Emp(String name, String dept, int salary)` nested in `class Staff` (part of the starter). Write in `Staff`: `static java.util.Map<String, Double> averages(java.util.List<Emp> l)` (average salary per department, sorted by department), `static java.util.Map<String, String> best(java.util.List<Emp> l)` (name of the best-paid person per department, the first one on ties, sorted by department) and `static String names(java.util.List<Emp> l, int min)` (names with a salary of at least `min`, alphabetical, joined by `, `).', `class Staff {
    record Emp(String name, String dept, int salary) {}
    static java.util.Map<String, Double> averages(java.util.List<Emp> l) { return java.util.Map.of(); }
    static java.util.Map<String, String> best(java.util.List<Emp> l) { return java.util.Map.of(); }
    static String names(java.util.List<Emp> l, int min) { return l.toString(); }
}`, `var l = List.of(new Staff.Emp("Ravi", "IT", 50), new Staff.Emp("Asha", "HR", 40), new Staff.Emp("Meera", "IT", 70), new Staff.Emp("Dev", "IT", 70), new Staff.Emp("Bala", "HR", 45));
checkEq("{HR=42.5, IT=63.333333333333336}", Staff.averages(l).toString(), "averages");
checkEq("{HR=Bala, IT=Meera}", Staff.best(l).toString(), "best paid, first on ties");
checkEq("Dev, Meera, Ravi", Staff.names(l, 50), "names");
checkEq("", Staff.names(l, 100), "nobody");
checkEq("{}", Staff.averages(List.of()).toString(), "no employees");`, `import java.util.*;
import java.util.stream.*;

class Staff {
    record Emp(String name, String dept, int salary) {}
    static Map<String, Double> averages(List<Emp> l) {
        return l.stream().collect(Collectors.groupingBy(Emp::dept, TreeMap::new, Collectors.averagingInt(Emp::salary)));
    }
    static Map<String, String> best(List<Emp> l) {
        Map<String, Emp> top = l.stream().collect(Collectors.toMap(Emp::dept, e -> e, (a, b) -> b.salary() > a.salary() ? b : a, TreeMap::new));
        Map<String, String> names = new TreeMap<>();
        top.forEach((d, e) -> names.put(d, e.name()));
        return names;
    }
    static String names(List<Emp> l, int min) {
        return l.stream().filter(e -> e.salary() >= min).map(Emp::name).sorted().collect(Collectors.joining(", "));
    }
}`],
],
};
