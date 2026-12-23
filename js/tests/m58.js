export default {
'secure-coding': [
  ['m', 'What do most injection attacks have in common?', ['They use weak passwords', 'They need access to the server', 'Data from outside is interpreted as an instruction', 'They only work without TLS'], 2, 'SQL, HTML, shell or path: only the interpreter differs.'],
  ['m', 'What is in first place of the OWASP Top 10 of 2025?', ['Broken access control', 'Cryptographic failures', 'Logging', 'Injection'], 0, 'Missing ownership checks, for example.'],
  ['m', 'Allow list or block list?', ['Block list, it is shorter', 'Allow list: describe what is right', 'Both are equal', 'Neither, the database checks'], 1, 'A list of everything bad is never complete.'],
  ['m', 'What protects reliably against SQL injection?', ['Doubling quotes by hand', 'A minimum length', 'HTTPS', 'Prepared statements with parameters'], 3, 'The value is transmitted separately from the SQL text.'],
  ['m', 'How do you handle a column for sorting that comes from the request?', ['As a parameter `ORDER BY ?`', 'Append it directly', 'Map it to a fixed list of columns', 'Encode it as HTML'], 2, 'Identifiers cannot be parameters.'],
  ['m', 'When is text encoded against XSS?', ['At output, in line with the context', 'When it is stored', 'At login', 'In the database driver'], 0, 'HTML, attribute, URL and script need different encodings.'],
  ['m', 'What does a Content Security Policy do?', ['It encrypts the page', 'It restricts where scripts may come from', 'It checks passwords', 'It blocks SQL'], 1, 'A second line of defence against XSS.'],
  ['m', 'What does `Path.of("/data").resolve("/etc/passwd")` give?', ['/data/etc/passwd', 'An exception', '/data', '/etc/passwd'], 3, 'An absolute argument replaces the base (on Unix).'],
  ['m', 'Which check prevents path traversal?', ['Remove `../` from the text', 'Check the file extension', 'normalize, then `Path.startsWith(base)`', 'Convert to lower case'], 2, 'Removing can be tricked with `....//`.'],
  ['m', 'What is SSRF?', ['The server is made to send requests to addresses chosen by the attacker', 'A forged form in the browser', 'A slow query', 'A wrong certificate'], 0, 'The favourite target is the cloud’s metadata service.'],
  ['m', 'Why should an HTTP client not follow redirects automatically when loading foreign URLs?', ['It costs time', 'The redirect can lead to an internal address', 'Redirects are forbidden', 'Because of cookies in the log'], 1, 'Check every hop again.'],
  ['m', 'Why is Java deserialization of foreign data dangerous?', ['It is slow', 'It needs much memory', 'It only knows ASCII', 'Any class on the class path can be created before the cast'], 3, 'Gadget chains lead to code execution.'],
  ['m', 'What does an `ObjectInputFilter` do?', ['It compresses', 'It encrypts', 'It allows or refuses classes and sizes while reading', 'It sorts fields'], 2, 'With `!*` at the end it becomes an allow list.'],
  ['m', 'What does “fail closed” mean?', ['If the check fails, access is refused', 'The program ends', 'Errors are not logged', 'The port is closed'], 0, 'If in doubt, the answer is no.'],
  ['m', 'What may the response contain in case of an unexpected error?', ['The stack trace', 'A neutral message and an error ID', 'The SQL statement', 'The version of the framework'], 1, 'The details belong in the log.'],
  ['m', 'What is ReDoS?', ['A stolen password', 'An attack on DNS', 'Repeated requests', 'A regular expression that needs exponential time for certain texts'], 3, 'Nested repetitions such as `(a+)+` are typical.'],
  ['m', 'A voucher is redeemed several times by simultaneous requests. What helps?', ['An additional `if`', 'A faster server', '`UPDATE … WHERE used = false` and check the number of rows', 'A longer code'], 2, 'Check and change become one step.'],
  ['m', 'How do you prevent a user from reading somebody else’s invoice?', ['By the owner in the query', 'By long IDs alone', 'By hiding the link', 'By POST instead of GET'], 0, 'Unguessable IDs help, but do not replace the check.'],
  ['m', 'What is “zip slip”?', ['A broken archive', 'An entry with `../` that is written outside the target directory', 'A compression method', 'An empty file'], 1, 'Every entry needs the path check.'],
  ['m', 'What do static analysis tools hardly find?', ['SQL built with `+`', 'Weak hash functions', 'Passwords in the code', 'Missing checks of who owns an object'], 3, 'They do not know the business rules.'],
  ['o', `var base = java.nio.file.Path.of("data");
System.out.println(base.resolve("../x").normalize().startsWith(base) + " " + base.resolve("a/../b").normalize().startsWith(base));`, ['true true', 'false true', 'false false', 'true false'], 1, 'The first one leaves the directory.'],
  ['o', `System.out.println("/data-secret/x".startsWith("/data") + " " + java.nio.file.Path.of("/data-secret/x").startsWith("/data"));`, ['true true', 'false false', 'false true', 'true false'], 3, 'Path compares whole name elements.'],
  ['o', `String s = "....//secret";
System.out.println(s.replace("../", ""));`, ['../secret', 'secret', '....//secret', '/secret'], 0, 'Removing creates the dangerous text in the first place.'],
  ['o', `var a = java.net.InetAddress.getByName("169.254.169.254");
System.out.println(a.isLoopbackAddress() + " " + a.isSiteLocalAddress() + " " + a.isLinkLocalAddress());`, ['true false false', 'false true false', 'false false true', 'false false false'], 2, 'The metadata address is link-local; checking only for private ones is not enough.'],
  ['o', `String s = "<b>";
System.out.println(s.replace("&", "&amp;").replace("<", "&lt;") + " " + s.replace("<", "&lt;").replace("&", "&amp;"));`, ['&lt;b> &lt;b>', '&lt;b> &amp;lt;b>', '&amp;lt;b> &lt;b>', '<b> <b>'], 1, 'The & must be replaced first.'],
  ['o', `Map<String, String> columns = Map.of("name", "p.name");
System.out.println(columns.getOrDefault("name; DROP TABLE p", "refused"));`, ['p.name', 'null', 'name; DROP TABLE p', 'refused'], 3, 'Only known keys lead to a column.'],
  ['o', `boolean allowed;
try { allowed = Integer.parseInt("x") > 0; } catch (NumberFormatException e) { allowed = false; }
System.out.println(allowed);`, ['false', 'true', 'x', 'an exception'], 0, 'The error leads to refusal: fail closed.'],
  ['o', `int quantity = 1_000_000, cents = 5_000;
System.out.println(quantity * cents < 5_000_000_000L);
try { Math.multiplyExact(quantity, cents); } catch (ArithmeticException e) { System.out.println("overflow"); }`, ['false\noverflow', 'false', 'true\noverflow', 'true'], 2, 'The product overflows silently; multiplyExact reports it.'],
  ['o', `Pattern p = Pattern.compile("ORD-\\\\d{4}");
System.out.println(p.matcher("xORD-1234;").find() + " " + p.matcher("xORD-1234;").matches());`, ['true true', 'true false', 'false true', 'false false'], 1, 'For validation use matches, which demands the whole text.'],
  ['o', `String log = "user=anna\\nuser=admin login ok";
System.out.println(log.lines().count() + " " + log.replace("\\n", "\\\\n").lines().count());`, ['1 1', '2 2', '1 2', '2 1'], 3, 'A line break in the value forges a log line.'],
  ['o', `var used = new java.util.concurrent.atomic.AtomicBoolean();
System.out.println(used.compareAndSet(false, true) + " " + used.compareAndSet(false, true));`, ['true false', 'true true', 'false true', 'false false'], 0, 'Check and change in one step: only one wins.'],
  ['o', `var u = java.net.URI.create("https://shop.example@evil.example/x");
System.out.println(u.getHost());`, ['shop.example', 'shop.example@evil.example', 'evil.example', 'null'], 2, 'Before the @ is only the user name; so read the host from the parser, not from the text.'],
  ['t', 'What is injection, and how do you prevent it in general?', 'Injection means that data from outside reaches an interpreter and part of it is understood as an instruction. The interpreter can be a database, a shell, LDAP, an expression language, a template or the browser. The cause is always the same: instruction and value are glued together into one text.\nThe defence is separation. For SQL there are prepared statements, for programs separate arguments with ProcessBuilder instead of a shell, for HTML automatic encoding by the template. Where no parameter is possible, such as for column names, the input is mapped to a fixed list. Validation with an allow list reduces the surface but does not replace separation, since valid values may contain special characters as well. In addition, the rights of the database user are small, so that a mistake causes less harm. Static analysis finds many of these places in the pipeline.'],
  ['t', 'What is SSRF, and how do you protect a function that loads a URL from a user?', 'With server-side request forgery the attacker makes my server send requests. Since it is inside the network, it reaches things that are closed from outside: metadata services of the cloud with credentials, admin interfaces, databases with HTTP access.\nIf the destinations are known, I use an allow list of hosts. Otherwise I only permit https, resolve the name myself, refuse loopback, private, link-local and unique-local addresses for IPv4 and IPv6, and connect to precisely the address that was checked, so that a changed DNS answer has no effect. Redirects are switched off or checked like a new URL. Time, size and content type are limited, and the response is not passed on unfiltered. Outside of the code an egress proxy or network policy restricts outgoing traffic, IMDSv2 protects the metadata, and the role of the service has minimal rights.'],
  ['t', 'Why is Java serialization dangerous, and what do you do with old code that uses it?', 'ObjectInputStream creates the classes named in the data stream and calls their readObject methods before my code sees the result. The cast comes too late. Attackers combine classes from common libraries into chains that in the end execute commands. It is enough that such a library is on the class path; my own code need not use it.\nNew code therefore uses JSON or Protobuf with fixed target types. For old code I first look for all places where data from outside get in, including caches, sessions and message queues. As protection I set an ObjectInputFilter with an allow list of my own classes, limits for depth, size and number of references, and `!*` at the end; globally by jdk.serialFilter as a safety net. Then I replace the format step by step. With JSON I make sure that the class name never comes from the data.'],
  ['t', 'How do you prevent path traversal?', 'The safest way is not to make a path out of the input at all: files are stored under a generated ID, and the original name is only an attribute in the database. If a name is needed, I resolve it against the base directory, normalise, and check with Path.startsWith that the result lies underneath. The comparison must be done on paths and not on text, since /data-secret begins with /data too.\nAbsolute paths are covered by this as resolve then replaces the base and the check fails. If symbolic links are possible, I use toRealPath for the base and the file. Removing `../` from the text is not a defence, because `....//` becomes `../` by doing so. When unpacking archives, each entry gets the same check, plus limits on number and total size. In addition, the process runs under a user who can only read what it needs.'],
  ['t', 'What does “fail closed” mean? Give an example from Java.', 'If a security decision cannot be made, the answer is no. A typical violation is a catch block that returns true after an exception, or only logs and lets the request go on. Or a filter that skips the check when the header is missing. An attacker then only has to provoke the error.\nIn the code I write it so that permission is only granted by an explicit positive result, and everything else, exceptions, null, timeouts and unknown roles, leads to refusal. In Spring Security the last rule is denyAll or authenticated, so that a forgotten endpoint is closed. A switch over roles has no permissive default. The price is availability: if the policy service fails, users are locked out. This is dealt with by caching decisions for a short time and by redundancy, not by opening. Tests explicitly check the error case.'],
  ['t', 'What is the difference between authentication holes and broken access control? How do you find the latter?', 'Authentication answers who somebody is, access control what they may do. With broken access control the user is properly logged in but reaches things that are not theirs: other people’s invoices by changing the ID, functions of administrators by calling the URL directly, fields that they should not be able to set.\nTools hardly find this, since only the business knows who may do what. So I build the owner into the query, for example findByIdAndOwner, instead of loading first and checking later; somebody else’s object then simply does not exist and leads to 404. Rules for functions are placed centrally with a closed default and on the service method. For each endpoint there are tests with a second user and one without the role. In reviews I ask with every ID from outside: where is it checked that it belongs to this user? Logs with many refusals point to attempts.'],
  ['t', 'Which attacks exhaust resources, and how do you limit them?', 'Small inputs with a great effect: regular expressions with exponential backtracking, archives that unpack to gigantic sizes, deeply nested JSON, enormous page sizes, numbers with a huge exponent, or uploads without a limit. In addition expensive functions such as password hashing or reports that are called en masse.\nI set a limit for everything that comes from outside: size of the body, length of text before the regular expression, number of elements, depth, page size, sum of the unpacked bytes while reading and not according to the archive’s information. Expressions are written without nested repetition. Calls have timeouts, expensive work goes through a queue with a limited length, and rate limits apply per user and address. Numbers are checked for range, and calculations with quantity and price use exact methods that report overflow. Many of these limits exist in Spring and Jackson as settings, but one has to know the defaults.'],
  ['t', 'How can a race condition be a security hole?', 'If a check and the action after it are separate, the state can change in between. Attackers exploit this deliberately by sending the same request many times in parallel: a voucher is redeemed twenty times, a balance is withdrawn twice, a limit is exceeded. In ordinary tests this never shows, as they work one after the other.\nThe solution is to combine check and change atomically. In the database with an UPDATE that contains the condition, and a look at the number of changed rows; with a unique constraint; with optimistic locking by a version, or a row lock. In the memory with compareAndSet or putIfAbsent. For files with CREATE_NEW instead of exists. An idempotency key protects from repeated requests. A synchronized block in one instance does not help as soon as there are several. I write a test in which many threads start at the same moment, and assert that exactly one succeeds.'],
  ['t', 'How do you handle error messages and logs securely?', 'Outwards goes a neutral message with a suitable status and an ID with which support finds the entry. Stack traces, SQL, paths and versions help attackers. At login and password reset the answer must not reveal whether an account exists, neither by text nor by response time. For objects of others I prefer 404 to 403 if the existence itself is confidential.\nInside I log precisely: who, what, which object, result, trace ID. What does not belong there are passwords, tokens, session IDs, card data and unnecessary personal data; masking is built in centrally, since individual developers forget it. Values from outside can contain line breaks and forge entries, so I use structured logging. Security events, such as failed logins and refusals, get their own category with alerts. Access to logs is restricted, and retention is limited.'],
  ['t', 'You are reviewing a pull request with a new endpoint. What do you look at from a security point of view?', 'First the input: which fields come from outside, are they validated with type, pattern, length and range, and is a separate DTO used so that nobody can set fields such as role or price? Then access: is a login required, which role, and above all, is it checked that the object belongs to this user? I look for the owner in the query.\nNext I follow the values to their end: SQL, files, URLs, templates, logs, other processes. Then behaviour in case of an error: is it refused, what goes outwards, is a transaction rolled back? What happens with two simultaneous calls? Is there a limit for quantity and frequency? Which data are in the response that the client does not need? New dependencies I check for origin and known holes. Finally I ask for tests with another user, without login and with a hostile input. A scanner runs in the pipeline, but it does not replace these questions.'],
  ['c', 'Stay inside', 'Write `class Files2` with `static Path safe(Path base, String name)`: returns the normalised absolute path **below** `base`. For `null`, empty names, paths that leave the base, absolute paths elsewhere, and the base itself → `SecurityException`.', `import java.nio.file.*;
class Files2 {
    static Path safe(Path base, String name) { return base.resolve(name); }
}`, `var base = java.nio.file.Path.of("data");
var abs = base.toAbsolutePath().normalize();
checkEq(abs.resolve("a.txt"), Files2.safe(base, "a.txt"), "normal");
checkEq(abs.resolve("b.txt"), Files2.safe(base, "sub/../b.txt"), "normalised");
for (String bad : Arrays.asList("../x", "a/../../x", "../data-secret/x", abs.resolveSibling("etc").toString(), ".", "", null)) {
    boolean refused = false; try { Files2.safe(base, bad); } catch (SecurityException e) { refused = true; }
    check(refused, "refused: " + bad);
}`, `import java.nio.file.*;
class Files2 {
    static Path safe(Path base, String name) {
        if (name == null || name.isBlank()) throw new SecurityException("no name");
        Path root = base.toAbsolutePath().normalize();
        Path p = root.resolve(name).normalize();
        if (!p.startsWith(root) || p.equals(root)) throw new SecurityException("outside of the directory");
        return p;
    }
}`],
  ['c', 'Encode for HTML', 'Write `class Html` with `static String encode(String s)` (replaces `&`, `<`, `>`, `"`, `\'` with `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#39;`; `null` → empty text) and `static String fill(String template, Map<String, String> values)`: replaces each `{name}` with the **encoded** value, unknown ones with an empty text. Values that themselves contain `{…}` must not be replaced again.', `import java.util.*;
class Html {
    static String encode(String s) { return s; }
    static String fill(String template, Map<String, String> values) { return template; }
}`, `checkEq("&lt;b&gt; &amp; &quot;x&quot; &#39;y&#39;", Html.encode("<b> & \\"x\\" 'y'"), "all five");
checkEq("&amp;lt;", Html.encode("&lt;"), "already encoded text is encoded again");
checkEq("", Html.encode(null), "null");
checkEq("<p>&lt;script&gt;</p>", Html.fill("<p>{c}</p>", Map.of("c", "<script>")), "only the value");
checkEq("{b}-2-", Html.fill("{a}-{b}-{x}", Map.of("a", "{b}", "b", "2")), "not twice, unknown empty");
checkEq("$1\\\\", Html.fill("{a}", Map.of("a", "$1\\\\")), "special characters of regex");`, `import java.util.*;
import java.util.regex.*;
class Html {
    static String encode(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\\"", "&quot;").replace("'", "&#39;");
    }
    static String fill(String template, Map<String, String> values) {
        return Pattern.compile("\\\\{(\\\\w+)\\\\}").matcher(template)
            .replaceAll(m -> Matcher.quoteReplacement(encode(values.get(m.group(1)))));
    }
}`],
  ['c', 'Redeem once', 'Write `class Vouchers` with `void issue(String code, int uses)` and `boolean redeem(String code, String user)`: `true` if the code exists, still has uses left, **and** this user has not redeemed it yet. It must be right with many threads at the same time: never more than `uses` successes, and each user at most once.', `import java.util.*;
class Vouchers {
    private final Map<String, Integer> left = new HashMap<>();
    void issue(String code, int uses) { left.put(code, uses); }
    boolean redeem(String code, String user) {
        if (left.getOrDefault(code, 0) <= 0) return false;
        Thread.yield();
        left.merge(code, -1, Integer::sum);
        return true;
    }
}`, `Vouchers v = new Vouchers(); v.issue("A", 2);
checkEq(true, v.redeem("A", "anna"), "first"); checkEq(false, v.redeem("A", "anna"), "same user"); checkEq(true, v.redeem("A", "ben"), "second");
checkEq(false, v.redeem("A", "cleo"), "used up"); checkEq(false, v.redeem("X", "anna"), "unknown");
v.issue("B", 5);
var ok = new java.util.concurrent.atomic.AtomicInteger(); var start = new java.util.concurrent.CountDownLatch(1);
List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 40; i++) { String user = "u" + i % 20; threads.add(Thread.ofPlatform().start(() -> { try { start.await(); } catch (InterruptedException e) { return; } if (v.redeem("B", user)) ok.incrementAndGet(); })); }
start.countDown(); for (Thread t : threads) t.join();
checkEq(5, ok.get(), "40 requests, 5 uses");`, `import java.util.*;
class Vouchers {
    private final Map<String, Integer> left = new HashMap<>();
    private final Set<List<String>> done = new HashSet<>();
    synchronized void issue(String code, int uses) { left.put(code, uses); }
    synchronized boolean redeem(String code, String user) {
        if (left.getOrDefault(code, 0) <= 0 || !done.add(List.of(code, user))) return false;
        left.merge(code, -1, Integer::sum);
        return true;
    }
}`],
],
'jca-crypto': [
  ['m', 'Which tool gives confidentiality and integrity in one?', ['SHA-256', 'AES-GCM', 'Base64', 'HMAC'], 1, 'An authenticated encryption (AEAD).'],
  ['m', 'What does `Cipher.getInstance("AES")` use in the JDK?', ['GCM', 'CBC with a random IV', 'CTR', 'ECB with PKCS5 padding'], 3, 'So equal blocks remain recognisable.'],
  ['m', 'What happens if a GCM nonce is repeated with the same key?', ['Confidentiality and protection against forgery are lost', 'Nothing', 'Only the speed drops', 'An exception when decrypting'], 0, 'Both messages can be combined, and the authentication key can be calculated.'],
  ['m', 'Must the nonce be kept secret?', ['Yes, like the key', 'Only with CBC', 'No, it is stored with the ciphertext', 'It is not needed when decrypting'], 2, 'It must be unique, not secret.'],
  ['m', 'What are associated data (AAD) in GCM?', ['Additional encrypted data', 'Data that are not secret but protected against change', 'The key ID of the KMS only', 'A second nonce'], 1, 'For example the customer ID, so that records cannot be swapped.'],
  ['m', 'Why is a plain hash no protection from tampering?', ['It is too long', 'It is encrypted', 'It changes every day', 'Whoever changes the data can calculate the hash anew'], 3, 'It needs a secret: HMAC or a signature.'],
  ['m', 'How do you compare two MACs?', ['`MessageDigest.isEqual`', '`Arrays.equals`', '`String.equals` on the hex text', '`hashCode`'], 0, 'The duration should not depend on the content.'],
  ['m', 'HMAC or signature: what is the main difference?', ['HMAC is asymmetric', 'Signatures need no key', 'With a signature the checker cannot forge', 'HMAC is always longer'], 2, 'The private key remains with the signer.'],
  ['m', 'Which functions are intended for passwords?', ['SHA-256, SHA-512', 'Argon2id, scrypt, bcrypt', 'AES, ChaCha20', 'CRC32, MD5'], 1, 'They are slow on purpose.'],
  ['m', 'What is a salt good for?', ['It makes the hash shorter', 'It replaces the password', 'It is a second password', 'Equal passwords get different hashes, and prepared tables are useless'], 3, 'It is random per user and not secret.'],
  ['m', 'Which class creates tokens that nobody can guess?', ['SecureRandom', 'Random', 'ThreadLocalRandom', 'Math'], 0, 'The others can be predicted.'],
  ['m', 'What is envelope encryption?', ['Encryption of emails', 'Encrypting twice with the same key', 'Data keys encrypt the data and are themselves encrypted under a master key', 'A signature on the envelope'], 2, 'The master key remains in the KMS.'],
  ['m', 'Why is a key ID stored with the ciphertext?', ['It makes it shorter', 'So that old data stay readable after a rotation', 'It replaces the nonce', 'It is required by AES'], 1, 'It says which key is needed.'],
  ['m', 'What is HKDF good for?', ['Hashing passwords', 'Compressing', 'Generating certificates', 'Deriving several independent keys from one strong secret'], 3, 'Not for passwords, as it is fast.'],
  ['m', 'Which algorithms would a large quantum computer break?', ['RSA and elliptic curves', 'AES-256', 'SHA-256', 'HMAC-SHA256'], 0, 'So key exchange and signatures must be replaced.'],
  ['m', 'Why is the key exchange more urgent than signatures?', ['It is slower', 'Signatures are not affected', 'Traffic recorded today could be decrypted later', 'It is easier'], 2, '“Harvest now, decrypt later”.'],
  ['m', 'What does hybrid mean for X25519MLKEM768?', ['It alternates', 'Classical and post-quantum method together; one of them being secure is enough', 'It needs hardware', 'It encrypts half the data'], 1, 'Protection against surprises in the new method.'],
  ['m', 'What is Base64?', ['An encryption', 'A hash', 'A signature', 'An encoding, reversible by everyone'], 3, 'It protects nothing.'],
  ['m', 'What do providers do in the JCA?', ['They supply the implementations of the algorithms', 'They store passwords', 'They issue certificates', 'They check licences'], 0, 'getInstance searches them in their order.'],
  ['m', 'A `TrustManager` that accepts everything was built in “for testing”. What is the danger?', ['The connection becomes slow', 'The certificate expires', 'Anyone in between can read and change the TLS connection', 'None, it is still encrypted'], 2, 'Encrypted, but with whom? Better put the test CA in the trust store.'],
  ['o', `byte[] h = java.security.MessageDigest.getInstance("SHA-256").digest(new byte[1_000_000]);
System.out.println(h.length);`, ['1000000', '256', '64', '32'], 3, '256 bits are 32 bytes, regardless of the input.'],
  ['o', `var md = java.security.MessageDigest.getInstance("SHA-256");
System.out.println(HexFormat.of().formatHex(md.digest("a".getBytes())).length() + " " + Arrays.equals(md.digest("a".getBytes()), md.digest("a".getBytes())));`, ['64 true', '32 true', '64 false', '32 false'], 0, '32 bytes are 64 hex digits; the same input gives the same hash.'],
  ['o', `System.out.println(Base64.getEncoder().encodeToString("abc".getBytes()) + " " + new String(Base64.getDecoder().decode("YWJj")));`, ['abc YWJj', 'YWJj YWJj', 'YWJj abc', 'an exception'], 2, 'Reversible without any key.'],
  ['o', `var key = new javax.crypto.spec.SecretKeySpec(new byte[16], "AES");
var c = javax.crypto.Cipher.getInstance("AES/ECB/NoPadding");
c.init(1, key);
byte[] e = c.doFinal(new byte[32]);
System.out.println(Arrays.equals(e, 0, 16, e, 16, 32));`, ['false', 'true', 'an exception', '32'], 1, 'Equal blocks, equal ciphertext: that is why not ECB.'],
  ['o', `var key = new javax.crypto.spec.SecretKeySpec(new byte[32], "AES");
var c = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
c.init(1, key, new javax.crypto.spec.GCMParameterSpec(128, new byte[12]));
System.out.println(c.doFinal(new byte[10]).length);`, ['10', '16', '32', '26'], 3, '10 bytes of ciphertext plus a tag of 16 bytes.'],
  ['o', `Random a = new Random(42), b = new Random(42);
System.out.println(a.nextInt() == b.nextInt());`, ['true', 'false', '42', 'an exception'], 0, 'Whoever knows the state knows all following values.'],
  ['o', `var g = java.security.KeyPairGenerator.getInstance("Ed25519");
var pair = g.generateKeyPair();
var s = java.security.Signature.getInstance("Ed25519");
s.initSign(pair.getPrivate()); s.update(new byte[5000]);
System.out.println(s.sign().length);`, ['5000', '32', '64', '256'], 2, 'The length does not depend on the data.'],
  ['o', `byte[] a = {1, 2, 3}, b = {1, 2, 3};
System.out.println(a.equals(b) + " " + java.security.MessageDigest.isEqual(a, b));`, ['true true', 'false true', 'true false', 'false false'], 1, 'equals on arrays compares the identity.'],
  ['o', `long perSecond = 10_000_000_000L;
long combinations = (long) Math.pow(36, 6);
System.out.println(combinations / perSecond < 1 ? "less than a second" : "longer");`, ['longer', '36', '0', 'less than a second'], 3, 'Six lower-case characters and digits with a fast hash: 2.2 billion possibilities.'],
  ['o', `char[] password = {'a', 'b'};
Arrays.fill(password, '*');
System.out.println(new String(password));`, ['**', 'ab', '', 'null'], 0, 'A char[] can be erased, a String cannot.'],
  ['o', `try { javax.crypto.Cipher.getInstance("AES/GCN/NoPadding"); System.out.println("ok"); }
catch (java.security.GeneralSecurityException e) { System.out.println(e.getClass().getSimpleName()); }`, ['ok', 'NoSuchPaddingException', 'NoSuchAlgorithmException', 'InvalidKeyException'], 2, 'A typing error in the name is only noticed at runtime.'],
  ['o', `Map<Integer, String> keys = new TreeMap<>(Map.of(1, "old", 2, "new"));
int current = 2; int[] stored = {1, 2, 1};
for (int id : stored) System.out.print(keys.get(id) + (id == current ? " " : "* "));`, ['old new old ', 'old* new old* ', 'new* new new* ', 'old new* old '], 1, 'Old ones remain readable and are marked for re-encryption.'],
  ['t', 'Explain the difference between encoding, hashing, encryption and signing.', 'Encoding, for example Base64, only changes the representation. Everyone can reverse it, so it protects nothing. Hashing calculates a fingerprint of fixed length that cannot be reversed; it recognises changes, but not attackers, since they can recalculate it.\nEncryption makes data unreadable and is reversible with the key. Symmetric methods such as AES use one key, asymmetric ones a pair. Modern encryption such as AES-GCM additionally protects from changes. A signature is created with the private key and checked with the public one; it proves origin and integrity but hides nothing. In between is HMAC: a hash with a shared key, which proves integrity between two parties who trust each other. For passwords there are separate functions, which are slow on purpose. So I first ask which goal is wanted.'],
  ['t', 'How does AES-GCM work from a user’s point of view, and which mistakes do people make?', 'GCM is an authenticated encryption. In go a key of 256 bits, a nonce of 12 bytes, the plain text and optionally associated data. Out come the ciphertext and a tag of 16 bytes. When decrypting, the tag is checked; if something has been changed, there is an exception and no data.\nThe worst mistake is using a nonce twice with the same key, for example by a constant or a counter that starts at zero after a restart. Then the content of both messages can be combined and forgeries are possible. So I create a random nonce each time and store it in front of the ciphertext. Other mistakes: only writing AES and thereby getting ECB; processing data before the tag has been checked; keeping the key next to the data; no key ID, so that rotation becomes impossible. Associated data are too rarely used, although they prevent the swapping of records.'],
  ['t', 'How do you store passwords, and how do you migrate from an old method?', 'I store a slow hash with a random salt per user, preferably Argon2id, otherwise bcrypt with a cost of at least 10 to 12. The parameters are chosen so that one check takes about 100 to 500 milliseconds on our servers. Normal hashes are useless, because graphics cards try billions per second. Encryption is wrong too, as whoever gets the key gets all passwords.\nFor the change I use the DelegatingPasswordEncoder, which writes the method in front of the hash. New passwords get the new method, old ones remain valid and are renewed at the next successful login, since only then do I know the plain text. For very weak old hashes such as MD5 I wrap them immediately in the new method, so that the weak values disappear from the database. In addition there are rate limits, a comparison with known leaked passwords, and preferably passkeys or a second factor.'],
  ['t', 'When do you use HMAC and when a digital signature?', 'HMAC uses one shared key. It is very fast and simple and fits if the same party or two parties who trust each other create and check: webhooks, session cookies, internal tokens. The disadvantage is that everyone who can check can also create, and that the key must be distributed to all.\nA signature uses a pair. The private key remains with the signer, and the public one may be known to everyone. This is suitable for tokens that many services check, for software releases, and if one has to prove to third parties who signed. If one of the checking services is hacked, the attacker cannot issue tokens. For new things I choose Ed25519 as it is fast and has few settings to get wrong, or ES256 for compatibility. With both I note: protect against replay by time and ID, sign the exact bytes, and fix the expected algorithm on the checking side instead of taking it from the message.'],
  ['t', 'How do you manage and rotate encryption keys?', 'Keys live in a KMS or HSM, not in the code, not in the configuration, not in the same database as the data. The application has an identity with permission for precisely the key it needs, and each use is logged. For the data I use envelope encryption: a data key per customer or record encrypts, and is stored itself encrypted under the master key.\nEach ciphertext begins with a version and a key ID. Then rotation is routine: a new key becomes active for writing, old ones remain for reading, a background job re-encrypts in batches, and at the end the old key is disabled and later deleted. With envelope encryption it is often enough to re-encrypt the data keys. In case of a suspected leak I need the same procedure quickly, so it is practised. Losing the key means losing the data, so the KMS has a deletion period, and its availability is part of the plan.'],
  ['t', 'What is the JCA, and what do you have to look out for when using it?', 'The Java Cryptography Architecture defines interfaces such as MessageDigest, Mac, Cipher, Signature and KeyStore. The algorithms are supplied by providers that are searched in order when calling getInstance. So implementations can be exchanged, for instance for a hardware module or a FIPS-certified library, without the code changing.\nLook out for several things. The names are strings, so mistakes are only noticed at runtime. The short form AES means ECB, so I always write algorithm, mode and padding in full. Objects are not thread-safe. Exceptions are checked and numerous, and one must not swallow them. The defaults differ between providers. And the interface is on a low level: it allows insecure combinations without a warning. So I hide it behind a small class of our own with two methods and tests, or use a library such as Tink, which offers only safe choices.'],
  ['t', 'What does post-quantum cryptography mean for a Java team today?', 'Large quantum computers would break RSA and elliptic curves. Symmetric methods with 256 bits and SHA-2 remain. Nobody knows when such a computer will exist, but encrypted traffic can be recorded today and read later. For data with a long need for protection the key exchange is therefore already a topic now; signatures only have to be changed before the computer exists.\nJava has had ML-KEM and ML-DSA since version 24, and Java 27 supports hybrid TLS 1.3, which combines X25519 with ML-KEM. The first step is an inventory: where do we use which algorithm, with which key length, in which library, with which partner? Then crypto agility: algorithm by configuration, versioned formats. After that hybrid TLS is switched on at the edge, where it is often simply an update. One has to test for larger messages, as signatures and keys take kilobytes. I would not build anything of my own.'],
  ['t', 'Why is `java.util.Random` unsuitable for tokens, and what do you do instead?', 'Random is a linear congruential generator with a state of 48 bits. From two consecutive outputs the state can be calculated and thus all following values, and with a known seed anyway. A password reset token generated in this way can be predicted by an attacker who requests one for their own account. ThreadLocalRandom and Math.random are made for statistics as well.\nFor everything that nobody may guess I use SecureRandom without a seed of my own, so it draws from the operating system. A token gets 32 bytes and is written as URL-safe Base64 without padding. In the database I store only its SHA-256 hash, since the token is like a password; a fast hash is enough here because there is so much randomness. In addition it is limited in time and valid only once. For tests I inject the generator, so that production code does not get a fixed value by mistake.'],
  ['t', 'How do you verify an incoming webhook that is signed with HMAC?', 'I read the raw body as bytes before any JSON processing, since writing it again changes spaces or the order. From the header I take the timestamp and the signature. If the timestamp is older than about five minutes, I refuse, which limits replay. Then I calculate the HMAC-SHA256 over the timestamp and the body with the shared key and compare it with MessageDigest.isEqual in constant time.\nTo rotate, I accept two keys for a while, the current and the previous one. After a successful check I remember the event ID with a unique constraint, because senders deliver several times, and process it only once. I answer quickly and do the work asynchronously. Failed checks are logged without the body or key and are counted, as an increase points to a wrong key or an attack. The algorithm is fixed in my code and is not read from the message.'],
  ['t', 'Name common mistakes with cryptography in applications.', 'Choosing the wrong tool: a fast hash for passwords, a hash without a key as protection against tampering, encryption without integrity. Insecure defaults such as ECB by the short name AES. A constant or repeated nonce. MD5 or SHA-1 for security purposes. Random instead of SecureRandom.\nThen the handling of keys: in the code, in the repository, in logs, next to the data, without an ID and without a plan for rotation, one key for everything. In communication: switched-off certificate checks, which are supposed to be only for testing and end up in production. When checking: comparisons with equals, taking the algorithm from the message as with JWT and alg none, error messages that reveal whether padding or tag was wrong. And finally inventing something of one’s own or combining building blocks oneself. The remedy: one small, tested class for the whole project or a high-level library, automatic rules in the pipeline that forbid the bad calls, and a review by someone with experience.'],
  ['c', 'Webhook', 'Write `class Webhook` with `static String sign(byte[] key, long time, String body)` (HMAC-SHA256 over `time + "." + body` in UTF-8, as lower-case hex) and `static boolean valid(byte[] key, long time, String body, String signature, long now)`: valid if the signature is right (constant-time comparison) and `|now - time| ≤ 300`. `null` or nonsense as signature → `false`.', `class Webhook {
    static String sign(byte[] key, long time, String body) throws Exception { return ""; }
    static boolean valid(byte[] key, long time, String body, String signature, long now) throws Exception { return sign(key, time, body).equals(signature); }
}`, `byte[] k = "key".getBytes();
String s = Webhook.sign(k, 1000, "{}");
checkEq(64, s.length(), "length"); checkEq(s.toLowerCase(), s, "lower case");
check(!s.equals(Webhook.sign("other".getBytes(), 1000, "{}")), "depends on the key");
checkEq(true, Webhook.valid(k, 1000, "{}", s, 1300), "exactly 300 s"); checkEq(false, Webhook.valid(k, 1000, "{}", s, 1301), "too old"); checkEq(false, Webhook.valid(k, 1000, "{}", s, 699), "from the future");
checkEq(false, Webhook.valid(k, 1001, "{}", s, 1001), "time is signed too"); checkEq(false, Webhook.valid(k, 1000, "{ }", s, 1000), "body changed");
checkEq(false, Webhook.valid(k, 1000, "{}", null, 1000), "null"); checkEq(false, Webhook.valid(k, 1000, "{}", "zz", 1000), "nonsense");`, `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
class Webhook {
    static String sign(byte[] key, long time, String body) throws Exception {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(new SecretKeySpec(key, "HmacSHA256"));
        return HexFormat.of().formatHex(m.doFinal((time + "." + body).getBytes(StandardCharsets.UTF_8)));
    }
    static boolean valid(byte[] key, long time, String body, String signature, long now) throws Exception {
        if (signature == null || Math.abs(now - time) > 300) return false;
        return MessageDigest.isEqual(sign(key, time, body).getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8));
    }
}`],
  ['c', 'A vault with rotation', 'Write `class Vault` with `Vault(SecretKey first)` (gets ID 1), `int rotate(SecretKey next)` (next ID, used for writing from now on), `byte[] seal(String text, String context)` and `String open(byte[] sealed, String context)` with AES-GCM. The first byte is the key ID, then 12 bytes of random nonce; `context` is bound as associated data. Changed data, a wrong context or an unknown ID → `SecurityException`.', `import javax.crypto.SecretKey;
class Vault {
    Vault(SecretKey first) { }
    int rotate(SecretKey next) { return 0; }
    byte[] seal(String text, String context) { return text.getBytes(); }
    String open(byte[] sealed, String context) { return new String(sealed); }
}`, `var g = javax.crypto.KeyGenerator.getInstance("AES"); g.init(256);
Vault v = new Vault(g.generateKey());
byte[] a = v.seal("hällo", "c1"), b = v.seal("hällo", "c1");
checkEq("hällo", v.open(a, "c1"), "there and back"); check(!Arrays.equals(a, b), "new nonce each time"); checkEq(1, (int) a[0], "ID 1"); checkEq(1 + 12 + 6 + 16, a.length, "format");
checkEq(2, v.rotate(g.generateKey()), "rotated"); checkEq(2, (int) v.seal("x", "c1")[0], "writes with the new one"); checkEq("hällo", v.open(b, "c1"), "old remains readable");
byte[] bent = a.clone(); bent[15] ^= 1; byte[] foreign = a.clone(); foreign[0] = 9; byte[] swapped = a.clone(); swapped[0] = 2;
for (byte[] x : List.of(bent, foreign, swapped, new byte[] {1, 2}, new byte[0])) { boolean refused = false; try { v.open(x, "c1"); } catch (SecurityException e) { refused = true; } check(refused, "refused, length " + x.length); }
boolean refused = false; try { v.open(a, "c2"); } catch (SecurityException e) { refused = true; } check(refused, "wrong context");`, `import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
class Vault {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final Map<Integer, SecretKey> keys = new HashMap<>();
    private int current;
    Vault(SecretKey first) { rotate(first); }
    int rotate(SecretKey next) { keys.put(++current, next); return current; }
    byte[] seal(String text, String context) {
        byte[] nonce = new byte[12];
        RANDOM.nextBytes(nonce);
        byte[] body = run(Cipher.ENCRYPT_MODE, keys.get(current), nonce, context, text.getBytes(StandardCharsets.UTF_8));
        return ByteBuffer.allocate(13 + body.length).put((byte) current).put(nonce).put(body).array();
    }
    String open(byte[] sealed, String context) {
        if (sealed.length < 29 || !keys.containsKey((int) sealed[0])) throw new SecurityException("not readable");
        return new String(run(Cipher.DECRYPT_MODE, keys.get((int) sealed[0]), Arrays.copyOfRange(sealed, 1, 13), context, Arrays.copyOfRange(sealed, 13, sealed.length)), StandardCharsets.UTF_8);
    }
    private static byte[] run(int mode, SecretKey key, byte[] nonce, String context, byte[] data) {
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(mode, key, new GCMParameterSpec(128, nonce));
            c.updateAAD(context.getBytes(StandardCharsets.UTF_8));
            return c.doFinal(data);
        } catch (GeneralSecurityException e) { throw new SecurityException("not readable", e); }
    }
}`],
  ['c', 'Signed token', 'Write `class Tokens` with `Tokens(KeyPair ed25519)`, `String issue(String user, long expires)` and `Optional<String> user(String token, long now)`. Format: `base64url(user + "|" + expires) + "." + base64url(signature)`, without padding; the signature (Ed25519) covers the bytes of the first part **as written in the token**. Expired (`now ≥ expires`), forged or misshapen tokens → empty, never an exception.', `import java.security.KeyPair;
import java.util.*;
class Tokens {
    Tokens(KeyPair ed25519) { }
    String issue(String user, long expires) { return user + "|" + expires; }
    Optional<String> user(String token, long now) { return Optional.of(token.split("\\\\|")[0]); }
}`, `var g = java.security.KeyPairGenerator.getInstance("Ed25519");
Tokens t = new Tokens(g.generateKeyPair()), other = new Tokens(g.generateKeyPair());
String a = t.issue("anna|x", 100);
checkEq(Optional.of("anna|x"), t.user(a, 99), "valid, also with a | in the name"); checkEq(Optional.empty(), t.user(a, 100), "expired");
checkEq(Optional.empty(), other.user(a, 1), "other key");
String forged = Base64.getUrlEncoder().withoutPadding().encodeToString("admin|100".getBytes()) + a.substring(a.indexOf('.'));
checkEq(Optional.empty(), t.user(forged, 1), "other user, old signature");
for (String bad : Arrays.asList("", ".", "a.b", "a.b.c", "%%.%%", null)) checkEq(Optional.empty(), t.user(bad, 1), "misshapen: " + bad);
check(!a.contains("=") && a.chars().filter(c -> c == '.').count() == 1, "format");`, `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
class Tokens {
    private final KeyPair pair;
    Tokens(KeyPair ed25519) { pair = ed25519; }
    private static String b64(byte[] b) { return Base64.getUrlEncoder().withoutPadding().encodeToString(b); }
    String issue(String user, long expires) {
        try {
            String head = b64((user + "|" + expires).getBytes(StandardCharsets.UTF_8));
            Signature s = Signature.getInstance("Ed25519");
            s.initSign(pair.getPrivate());
            s.update(head.getBytes(StandardCharsets.UTF_8));
            return head + "." + b64(s.sign());
        } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
    }
    Optional<String> user(String token, long now) {
        if (token == null) return Optional.empty();
        String[] p = token.split("\\\\.", -1);
        if (p.length != 2) return Optional.empty();
        try {
            Signature s = Signature.getInstance("Ed25519");
            s.initVerify(pair.getPublic());
            s.update(p[0].getBytes(StandardCharsets.UTF_8));
            if (!s.verify(Base64.getUrlDecoder().decode(p[1]))) return Optional.empty();
            String text = new String(Base64.getUrlDecoder().decode(p[0]), StandardCharsets.UTF_8);
            int cut = text.lastIndexOf('|');
            return now < Long.parseLong(text.substring(cut + 1)) ? Optional.of(text.substring(0, cut)) : Optional.empty();
        } catch (GeneralSecurityException | IllegalArgumentException e) { return Optional.empty(); }
    }
}`],
],
'secrets-supply-chain': [
  ['m', 'A secret was committed. What is the first step?', ['Revoke it and issue a new one', 'Rewrite the history', 'Delete the repository', 'Encode it in base64'], 0, 'Copies exist already; only revoking helps.'],
  ['m', 'Why is deleting the commit not enough?', ['Git cannot delete', 'It takes a day', 'Clones, forks and caches still contain it', 'The scanner still finds it'], 2, 'So treat the secret as known.'],
  ['m', 'What is the best way of giving a service access to a cloud service?', ['A key in application.yml', 'Workload identity with short-lived tokens', 'A key in the image', 'A shared user for all'], 1, 'There is nothing to store and to rotate.'],
  ['m', 'What is a disadvantage of secrets in environment variables?', ['They are limited to 10 characters', 'Java cannot read them', 'They are always public', 'They easily appear in process information, crash reports and diagnostics'], 3, 'Mounted files are the better choice.'],
  ['m', 'What does an SCA tool do?', ['It compares dependencies with databases of known holes', 'It tests the user interface', 'It formats code', 'It measures performance'], 0, 'Software composition analysis, for example Trivy or Dependabot.'],
  ['m', 'What is a CVE?', ['A certificate', 'A signature', 'A publicly known vulnerability with an identifier', 'A version of Java'], 2, 'For example CVE-2021-44228, Log4Shell.'],
  ['m', 'Which finding do you handle first?', ['The one with the longest name', 'The one that is actively exploited and reachable in your code', 'The one with CVSS 9.8 in an unused test library', 'The oldest'], 1, 'Real risk before the abstract number.'],
  ['m', 'What is in an SBOM?', ['The source code', 'The passwords', 'The users', 'The components of an artifact with versions'], 3, 'In addition usually licences and hashes.'],
  ['m', 'Which formats are usual for SBOMs?', ['CycloneDX and SPDX', 'PDF and Word', 'JKS and PKCS12', 'JUnit and JaCoCo'], 0, 'Both machine-readable.'],
  ['m', 'What is dependency confusion?', ['Two versions of a library', 'A cyclic dependency', 'The build fetches a foreign public package with the name of an internal one', 'An unused import'], 2, 'So internal names may only come from the internal repository.'],
  ['m', 'What is typosquatting?', ['Errors in comments', 'A package with a name similar to a well-known one', 'An occupied port', 'A wrong version number'], 1, 'One swapped letter is enough.'],
  ['m', 'What do you sign for a container image?', ['The tag', 'The name', 'The Dockerfile', 'The digest'], 3, 'A tag can be moved to other content.'],
  ['m', 'What does Sigstore/cosign without a permanent key use?', ['A short-lived certificate for the OIDC identity', 'The password of the developer', 'No cryptography', 'A shared key'], 0, 'And the signature is recorded in a transparency log.'],
  ['m', 'What does a provenance attestation state?', ['That there are no holes', 'Who uses the software', 'From which source and by which build process the artifact came about', 'The licence'], 2, 'SLSA describes levels for it.'],
  ['m', 'Why are external GitHub Actions fixed to a commit SHA?', ['It is faster', 'A tag can be moved to manipulated code', 'Tags are not allowed', 'Because of the licence'], 1, 'The SHA stands for precisely one content.'],
  ['m', 'Who may see the secrets of the pipeline?', ['Every job', 'Pull requests from forks', 'All developers', 'Only the job that needs them'], 3, 'Build and tests run foreign code, so they do without.'],
  ['m', 'How do you rotate a key without an outage?', ['For a while both are valid, then the old one is removed', 'Stop everything, then change', 'Only on public holidays', 'Not at all'], 0, 'Publish, switch, wait, remove.'],
  ['m', 'What does a checksum from the same website as the download prove?', ['Who made the file', 'That there is no malware', 'Only that the file arrived as it is there', 'The build process'], 2, 'Whoever swaps the file also swaps the checksum.'],
  ['m', 'What is entropy used for in a secret scanner?', ['To encrypt the finding', 'To recognise random-looking texts without a known pattern', 'To sort files', 'To estimate the runtime'], 1, 'Words have less of it than generated keys.'],
  ['m', 'Why should an image that has been running for months still be scanned?', ['The image changes by itself', 'The scan makes it faster', 'It is required by Docker', 'New holes become known in old components'], 3, 'The content is the same, the knowledge about it is not.'],
  ['o', `System.out.println("2.9.0".compareTo("2.17.1") < 0);`, ['false', 'true', '-1', '0'], 0, 'As text "9" is greater than "1": compare versions by number.'],
  ['o', `String line = "password: $" + "{DB_PASSWORD}";
String value = line.split(": ")[1];
System.out.println(value.startsWith("$" + "{") ? "reference" : "secret?");`, ['secret?', 'password', 'reference', 'an exception'], 2, 'A placeholder is precisely what one wants to see.'],
  ['o', `Pattern p = Pattern.compile("AKIA[0-9A-Z]{16}");
System.out.println(p.matcher("id=AKIA" + "ABCDEFGHIJKLMNOP").find() + " " + p.matcher("AKIA123").find());`, ['true true', 'true false', 'false true', 'false false'], 1, 'The second one is too short.'],
  ['o', `String s = "s3cr3t-value";
System.out.println(s.substring(0, 2) + "*".repeat(3));`, ['s3cr3t***', '***', 's3*', 's3***'], 3, 'Findings are only printed masked.'],
  ['o', `Map<String, List<String>> sbom = new TreeMap<>(Map.of("shop", List.of("log4j", "h2"), "mail", List.of("h2"), "api", List.of("log4j")));
System.out.println(sbom.entrySet().stream().filter(e -> e.getValue().contains("log4j")).map(Map.Entry::getKey).toList());`, ['[api, shop]', '[shop, api]', '[shop, mail, api]', '[mail]'], 0, 'The question “who is affected?” as a query, sorted by the TreeMap.'],
  ['o', `Map<String, String> registry = new HashMap<>(Map.of("shop:2.4", "sha256:aaa"));
String signed = registry.get("shop:2.4");
registry.put("shop:2.4", "sha256:bbb");
System.out.println(registry.get("shop:2.4").equals(signed));`, ['true', 'null', 'false', 'sha256:bbb'], 2, 'The tag was moved; the signature on the digest notices it.'],
  ['o', `Set<String> valid = new LinkedHashSet<>(Set.of("A"));
valid.add("B");
String use = "B";
valid.remove("A");
System.out.println(valid + " " + valid.contains(use));`, ['[A, B] true', '[B] true', '[B] false', '[] false'], 1, 'Rotation: add, switch, remove. There is never a gap.'],
  ['o', `Set<Character> a = new HashSet<>(), b = new HashSet<>();
for (char c : "aaaaaaaa".toCharArray()) a.add(c);
for (char c : "q7Zp2LxV".toCharArray()) b.add(c);
System.out.println(a.size() + " " + b.size());`, ['8 8', '1 1', '8 1', '1 8'], 3, 'Many different characters are a hint to a random text.'],
  ['o', `static record F(String id, boolean exploited, double cvss) { }
var list = new ArrayList<>(List.of(new F("a", false, 9.8), new F("b", true, 7.5), new F("c", false, 5.0)));
list.sort(Comparator.comparing(F::exploited).thenComparing(F::cvss).reversed());
System.out.println(list.stream().map(F::id).toList());`, ['[b, a, c]', '[a, b, c]', '[c, a, b]', '[b, c, a]'], 0, 'Exploited first, then by severity.'],
  ['o', `Map<String, String> internal = Map.of("com.example:util", "1.4"), open = Map.of("com.example:util", "99.0", "org.x:y", "2.0");
String name = "com.example:util";
System.out.println(name.startsWith("com.example") ? internal.get(name) : open.get(name));`, ['99.0', '2.0', '1.4', 'null'], 2, 'The rule prevents dependency confusion.'],
  ['o', `LocalDate until = LocalDate.of(2026, 3, 1), today = LocalDate.of(2026, 3, 2);
System.out.println(today.isAfter(until) ? "exception expired: build fails" : "accepted");`, ['accepted', 'exception expired: build fails', 'true', '2026-03-01'], 1, 'Exceptions need an end date.'],
  ['o', `String ref = "actions/checkout@v7";
System.out.println(ref.substring(ref.indexOf('@') + 1).matches("[0-9a-f]{40}") ? "fixed" : "movable");`, ['fixed', 'v7', 'false', 'movable'], 3, 'Only a full commit SHA is unchangeable.'],
  ['t', 'How do you handle secrets in a Java application?', 'My order is: preferably no secret at all, but a workload identity for which the platform issues short-lived tokens. Next, credentials created on demand with a short validity, for example by Vault for the database. Otherwise a value in a secret store that reaches the container at runtime as a mounted file and is read by Spring through configtree. Environment variables are acceptable but show up more easily.\nTaboo are the repository, the image, build arguments, logs and chat. The configuration in the repository contains only references. Every service gets its own credentials with minimal rights, and access is logged. Rotation is automated and overlaps, so that it can be done during the day. The actuator does not show values, and logging masks known fields. A scanner looks for secrets before the commit and in the pipeline. For local development there are separate values without access to real data.'],
  ['t', 'A colleague has pushed a cloud key to a public repository. Walk me through your reaction.', 'First the key is disabled, immediately, even if that affects a service; bots find such keys within minutes. At the same time a new one is issued and distributed, better a change to identity without keys. Then I look at the cloud’s audit log: which calls were made with this key since the commit, from which addresses, were new users, keys or machines created? If there are signs of misuse, it is a security incident with the corresponding process and duties to report.\nOnly afterwards do I tidy up the repository, knowing that copies exist. Then the causes: why was there a long-lived key at all, why did it have so many rights, why did nothing stop the push? Measures are push protection, a pre-commit scanner, a scan of the whole history. The person who reported it is thanked; blame only leads to the next leak being hidden. The procedure is written down as a runbook.'],
  ['t', 'What is an SBOM, and what use is it in practice?', 'A Software Bill of Materials is a machine-readable list of all components of an artifact, with name, version, supplier, licence and hash, in the format CycloneDX or SPDX. Each component has a package URL, so that it can be clearly assigned. In a Java project it is created during the build by the CycloneDX plugin, supplemented by a scan of the finished image for the operating system packages.\nThe use arises when it is stored centrally, connected to what runs in production. When a new vulnerability appears, I can ask which services contain the affected version, and get an answer in minutes instead of days. In addition it serves for checking licences, for customers who demand it, and for legal requirements such as the Cyber Resilience Act. Its limits: it says nothing about whether the code is reachable, and copied or shaded code can be missing. It is an inventory and not a safety certificate.'],
  ['t', 'Your scanner reports 200 vulnerabilities. How do you proceed?', 'I do not start at the top of the list but sort by real risk. First, which ones are actively exploited, according to the KEV catalogue, and how probable is exploitation according to EPSS? Second, is the component in production at all or only in a test, and is the affected function reachable? Third, is the service open to the internet, and which data does it have? What remains is usually a small number.\nThese get deadlines, for example three days for exploited and reachable, a week for critical. Many findings disappear by one action: a newer base image, a raised Spring Boot version, removing unused dependencies. For the rest there are documented exceptions with a reason and an expiry date. In the pipeline I only block new critical findings for which there is a fix, otherwise the team will bypass the gate. In the long term automatic small updates help, since then the mountain does not build up again.'],
  ['t', 'What does signing artifacts bring, and what belongs to it?', 'A signature on the digest of an image or on a jar proves that the holder of a certain identity released precisely this content. This prevents an attacker who gets into the registry from swapping an image unnoticed. With Sigstore the pipeline needs no permanent key: it identifies itself with OIDC, gets a certificate for a few minutes, and the signature is entered in a public log.\nThe check is crucial. In the cluster an admission controller refuses everything not signed by the expected workflow in our repository; it is not enough that some valid signature exists. The deployment refers to the digest. A provenance complements it, saying from which commit and by which process it was built. What a signature does not say: that the code is good. If the pipeline itself is taken over, it signs malicious things too. So the pipeline must be protected at least as well, and there must be an emergency procedure if the check fails.'],
  ['t', 'How do you protect the CI/CD pipeline?', 'I treat it as a production system, since it can write to production and knows secrets. Every job has minimal rights, by default only reading. Cloud access is by OIDC with short-lived tokens, bound to the repository, branch and environment. External actions and plugins are pinned to a commit SHA and updated by a bot. Runners are fresh for every job, and pull requests from outside run without secrets on separate runners.\nI separate building and releasing: compiling and testing run foreign code, from plugins to dependencies, so this job has no keys. Another small job signs and pushes. Changes to workflow files and deployment configuration need a review, the main branch is protected, production has an approval. Values from pull request titles are never inserted directly into shell commands. Logs mask secrets, and the audit log is monitored. Finally, artifacts get a signed provenance, which is checked before the start in the cluster.'],
  ['t', 'What was Log4Shell, and what did we learn from it?', 'In December 2021 it became known that Log4j 2 evaluated lookups in logged text. A string such as jndi with an address in a user name or header was enough, and the server loaded and executed foreign code. It was easy to exploit, affected a library present nearly everywhere, and was therefore rated 10.0.\nLessons: first, one must know what is inside; many searched for days because the library was hidden transitively or in a fat jar. That is why SBOMs became popular. Second, one must be able to deliver quickly; teams with automated tests and pipelines were done in hours. Third, data must never be interpreted as an instruction, not even in a log. Fourth, defence in depth: where outgoing connections were restricted, the attack mostly failed. Fifth, critical projects are often maintained by a few volunteers, so choosing and supporting dependencies is part of our work. And after the first patch more followed, so the process must be repeatable.'],
  ['t', 'How do you choose and manage dependencies in a Java project?', 'Before I add one, I ask whether we really need it or whether a few lines or the JDK are enough. Then I look at maintenance: releases, number of maintainers, handling of security reports, licence, number of transitive dependencies. I check the exact coordinates against typing errors.\nVersions come from a BOM such as that of Spring Boot and are fixed, without ranges; the build fetches everything through an internal repository manager, which only allows our own group names from inside. Checksums are verified. A bot proposes small updates every week, grouped by belonging together, and the tests decide about merging; that is why good tests are a security measure. A scan runs in the pipeline and nightly over what is running. Twice a year we throw out what is unused, with the help of dependency:analyze. For very important libraries we think about what we would do if they were abandoned. New releases of little-known packages are not taken over on the first day.'],
  ['t', 'How do you rotate a database password without downtime?', 'The basic idea is an overlap in which old and new are valid at the same time. As a database user generally has one password, I use two users with the same rights, A and B, belonging to a common role that owns the objects. The application uses A. I set a new password for B, enter it in the secret store, and the application switches to B, either by a rolling restart or because the pool fetches the credentials anew for new connections. Existing connections run until their maximum lifetime. When no connection by A remains, I change its password.\nThis can be automated, and secret stores have functions for it. With dynamic credentials every instance gets its own user for a limited time. It is important that the application notices failed logins and reads anew instead of locking the account by repetition. We practise the procedure regularly, as then it also works in an emergency. An alert reports secrets that are older than planned.'],
  ['t', 'Distinguish checksum, signature and provenance.', 'A checksum is a hash of the content. It shows that a file arrived unchanged, for example after a faulty download. Against attackers it only helps if I get it by a separate, trustworthy way, since whoever swaps the file can swap a checksum next to it as well.\nA signature binds the hash to an identity. It can only be created with the private key or, with Sigstore, by the proven identity, and everyone can check it. So I know who released this content. But not how it came about: a developer could have built it on their laptop with local changes. A provenance fills this gap: a signed statement by the build platform about source, commit, workflow and inputs. With it I can demand that only images are started that were built from our main branch by our release workflow. All three refer to the digest. None says that the software is free from holes; for that there are tests, scans and reviews.'],
  ['c', 'Are we affected?', 'Write `class Sbom` with `static int compare(String a, String b)` (versions such as `2.9`, `2.17.1`, compared part by part as numbers; missing parts count as 0) and `static List<String> affected(Map<String, Map<String, String>> services, String library, String from, String fixedIn)`: names of the services, sorted, whose version of the library is in `[from, fixedIn)`.', `import java.util.*;
class Sbom {
    static int compare(String a, String b) { return a.compareTo(b); }
    static List<String> affected(Map<String, Map<String, String>> services, String library, String from, String fixedIn) { return List.of(); }
}`, `check(Sbom.compare("2.9", "2.17.1") < 0, "2.9 < 2.17.1"); check(Sbom.compare("2.10", "2.9.9") > 0, "2.10 > 2.9.9");
checkEq(0, Sbom.compare("2.17", "2.17.0"), "missing parts are 0"); check(Sbom.compare("1.9", "2.0") < 0, "major version");
var s = Map.of("shop", Map.of("log4j", "2.14.1"), "report", Map.of("log4j", "2.9.0", "h2", "2.4"), "mail", Map.of("log4j", "2.17.1"), "old", Map.of("log4j", "1.2.17"), "none", Map.of("h2", "2.0"), "edge", Map.of("log4j", "2.0"));
checkEq(List.of("edge", "report", "shop"), Sbom.affected(s, "log4j", "2.0", "2.17.1"), "from inclusive, fixed version exclusive");
checkEq(List.of(), Sbom.affected(s, "x", "0", "9"), "unknown library");`, `import java.util.*;
class Sbom {
    static int compare(String a, String b) {
        String[] x = a.split("\\\\."), y = b.split("\\\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int c = Integer.compare(i < x.length ? Integer.parseInt(x[i]) : 0, i < y.length ? Integer.parseInt(y[i]) : 0);
            if (c != 0) return c;
        }
        return 0;
    }
    static List<String> affected(Map<String, Map<String, String>> services, String library, String from, String fixedIn) {
        return services.entrySet().stream().filter(e -> {
            String v = e.getValue().get(library);
            return v != null && compare(v, from) >= 0 && compare(v, fixedIn) < 0;
        }).map(Map.Entry::getKey).sorted().toList();
    }
}`],
  ['c', 'Mask the log', 'Write `class Mask` with `static String clean(String line)`: replaces the values after `password=`, `token=` and `secret=` (upper or lower case does not matter, value up to the next space, `&` or the end) with `***`, as well as the password in addresses such as `://user:pw@host`. The names and everything else remain unchanged.', `class Mask {
    static String clean(String line) { return line; }
}`, `checkEq("login user=anna password=*** ok", Mask.clean("login user=anna password=geheim1 ok"), "in the middle");
checkEq("/cb?token=***&x=1", Mask.clean("/cb?token=abc.def&x=1"), "in the URL");
checkEq("Password=*** SECRET=***", Mask.clean("Password=a$1 SECRET=b"), "upper case, several");
checkEq("jdbc postgres://shop:***@db:5432/x", Mask.clean("jdbc postgres://shop:pw1@db:5432/x"), "address");
checkEq("http://host:8080/a tokens 5", Mask.clean("http://host:8080/a tokens 5"), "nothing to mask");`, `class Mask {
    static String clean(String line) {
        return line.replaceAll("(?i)(password|token|secret)=[^\\\\s&]+", "$1=***")
                   .replaceAll("(://[^\\\\s:/@]+):[^\\\\s:/@]+@", "$1:***@");
    }
}`],
  ['c', 'Overlapping keys', 'Write `class KeyRing` with `KeyRing(long overlap)`, `void add(String id, long now)`, `String current(long now)` and `boolean accepts(String id, long now)`. The newest key is used for signing. A predecessor is accepted for another `overlap` time units after its successor was added (`now < added + overlap`). `void revoke(String id)` makes a key invalid at once; `current` is then the newest one not revoked, or `null`. A key that becomes current again in this way is accepted.', `import java.util.*;
class KeyRing {
    KeyRing(long overlap) { }
    void add(String id, long now) { }
    String current(long now) { return null; }
    boolean accepts(String id, long now) { return true; }
    void revoke(String id) { }
}`, `KeyRing r = new KeyRing(10);
checkEq(null, r.current(0), "empty"); r.add("a", 0); r.add("b", 100);
checkEq("b", r.current(100), "the newest"); checkEq(true, r.accepts("a", 109), "still in the overlap"); checkEq(false, r.accepts("a", 110), "over"); checkEq(true, r.accepts("b", 9999), "current one without limit"); checkEq(false, r.accepts("x", 1), "unknown");
r.revoke("b"); checkEq(false, r.accepts("b", 101), "revoked"); checkEq("a", r.current(500), "back to the previous one"); checkEq(true, r.accepts("a", 500), "current is accepted");
r.add("c", 600); checkEq(true, r.accepts("a", 605), "new overlap"); checkEq(false, r.accepts("a", 610), "and its end"); r.revoke("a"); r.revoke("c"); checkEq(null, r.current(700), "none left");`, `import java.util.*;
class KeyRing {
    private final long overlap;
    private final LinkedHashMap<String, Long> keys = new LinkedHashMap<>();
    KeyRing(long overlap) { this.overlap = overlap; }
    void add(String id, long now) { keys.put(id, now); }
    String current(long now) { return keys.isEmpty() ? null : keys.lastEntry().getKey(); }
    boolean accepts(String id, long now) {
        if (!keys.containsKey(id)) return false;
        boolean after = false;
        for (var e : keys.entrySet()) {
            if (after) return now < e.getValue() + overlap;
            if (e.getKey().equals(id)) after = true;
        }
        return true;
    }
    void revoke(String id) { keys.remove(id); }
}`],
],
'threat-modelling': [
  ['m', 'What are the four questions of threat modelling about?', ['Budget, time, team, tool', 'Host, port, user, password', 'Confidentiality, integrity, availability, price', 'What are we building, what can go wrong, what do we do about it, was it enough'], 3, 'They work with every method.'],
  ['m', 'What is a trust boundary?', ['A firewall rule', 'A place where data pass from a less trusted into a more trusted area', 'The limit of a budget', 'The end of the network cable'], 1, 'There it is checked who it is, what they may do and whether the content is right.'],
  ['m', 'What does the R in STRIDE stand for?', ['Repudiation: denying without the possibility of proof', 'Replay', 'Risk', 'Role'], 0, 'The answer to it is an audit trail.'],
  ['m', 'A customer changes the ID in the URL and reads somebody else’s invoice. Which STRIDE category?', ['Denial of service', 'Repudiation', 'Information disclosure', 'Spoofing'], 2, 'The cause is a missing check of the owner.'],
  ['m', 'Which well-formulated threat can be tested?', ['“The system is insecure”', '“There are hackers”', '“Security must be improved”', '“An agent refunds their own order”'], 3, 'Who does what, with which consequence.'],
  ['m', 'What does “transfer” a risk mean?', ['Ignore it', 'Leave it to a specialised provider, such as for card payments', 'Move the server', 'Copy the data'], 1, 'Part of the responsibility nevertheless remains.'],
  ['m', 'When is accepting a risk all right?', ['Consciously, by an authorised person, with a date for review', 'If nobody asks', 'Never', 'If the ticket is old'], 0, 'Undecided is not accepted.'],
  ['m', 'What should the code check in RBAC?', ['The name of the user', 'The role ADMIN everywhere', 'The permission, for example `invoice:refund`', 'The IP address'], 2, 'So the assignment of roles can be changed without touching the code.'],
  ['m', 'What is role explosion?', ['A role with too many rights', 'A crash of the login', 'Two users with the same role', 'Very many roles because differences such as the branch are mapped as roles'], 3, 'Attributes solve this.'],
  ['m', 'What does ABAC decide by?', ['Only the role', 'Attributes of subject, object, action and environment', 'The order of login', 'The certificate alone'], 1, 'For example branch, amount and time.'],
  ['m', 'Which model suits sharing of folders and documents best?', ['ReBAC, by relationships', 'Only RBAC', 'No model', 'IP lists'], 0, 'Known from Google Zanzibar; OpenFGA and SpiceDB are implementations.'],
  ['m', 'No rule applies to a request. What does a good engine decide?', ['Allow', 'Ask the user', 'Refuse', 'Pick at random'], 2, 'Deny by default.'],
  ['m', 'One rule allows, another forbids. What applies?', ['The first one', 'The longer one', 'Allow', 'The prohibition'], 3, 'Deny beats allow, then the order does not matter.'],
  ['m', 'What does Zero Trust mean?', ['Nobody gets access', 'The position in the network is no proof; each access is checked', 'No passwords', 'A certain product'], 1, 'With the assumption that somebody is already inside.'],
  ['m', 'What is a “confused deputy”?', ['A service with many rights that is misused by somebody with fewer', 'An administrator on holiday', 'A wrong DNS entry', 'A user with two accounts'], 0, 'So the user’s identity is passed on and checked.'],
  ['m', 'What distinguishes an audit trail from a log?', ['The file format', 'It is smaller', 'It must be complete, kept for a long time and protected against changes', 'It is only for developers'], 2, 'It should prove something later.'],
  ['m', 'Why is the audit entry written in the same transaction as the change?', ['It is faster', 'It saves disk space', 'Because of the formatting', 'So that there is no change without an entry'], 3, 'Alternatively through the outbox.'],
  ['m', 'What does a hash chain in the audit trail do?', ['It encrypts entries', 'It makes later changes noticeable', 'It prevents deletion', 'It speeds up searching'], 1, 'Each entry contains the hash of its predecessor.'],
  ['m', 'What is still possible with a hash chain without an anchor outside?', ['Recalculate everything or cut off the end', 'Nothing', 'Decrypt the entries', 'Change one entry in the middle unnoticed'], 0, 'So the last hash is regularly stored elsewhere.'],
  ['m', 'What is an abuse case?', ['A bug report', 'A legal case', 'A user story from the point of view of somebody who wants to misuse the function', 'A test without assertions'], 2, 'It finds attacks that use the function as it was built.'],
  ['o', `Map<String, Set<String>> roles = Map.of("support", Set.of("read"), "finance", Set.of("read", "refund"));
Set<String> mine = Set.of("support");
System.out.println(mine.stream().anyMatch(r -> roles.get(r).contains("refund")));`, ['true', 'false', 'support', 'null'], 1, 'The role support does not have this permission.'],
  ['o', `List<Boolean> matching = List.of(true, true, false);          // true = allow, false = deny
boolean allowed = !matching.isEmpty() && matching.stream().allMatch(b -> b);
System.out.println(allowed + " " + (!List.of().isEmpty()));`, ['true true', 'true false', 'false true', 'false false'], 3, 'A prohibition beats; without a rule the answer is no.'],
  ['o', `static record Threat(String text, int p, int d) { int risk() { return p * d; } }
var list = new ArrayList<>(List.of(new Threat("report slow", 2, 1), new Threat("foreign invoice", 3, 3), new Threat("double refund", 3, 2)));
list.sort(Comparator.comparingInt(Threat::risk).reversed());
System.out.println(list.get(0).text() + " " + list.get(0).risk());`, ['foreign invoice 9', 'double refund 6', 'report slow 2', 'foreign invoice 6'], 0, 'Probability times damage.'],
  ['o', `int h = 0;
for (String e : List.of("a", "b", "c")) h = Objects.hash(h, e);
int changed = 0;
for (String e : List.of("a", "x", "c")) changed = Objects.hash(changed, e);
System.out.println(h == changed);`, ['true', 'an exception', 'false', '0'], 2, 'A change in the middle works through to the end of the chain.'],
  ['o', `System.out.println(("ab" + "c").equals("a" + "bc") + " " + ("2:ab1:c").equals("1:a2:bc"));`, ['true false', 'true true', 'false false', 'false true'], 0, 'Without lengths, different fields give the same text and thus the same hash.'],
  ['o', `String branchUser = "north", branchInvoice = "south";
boolean role = true;
System.out.println(role && branchUser.equals(branchInvoice) ? "200" : "404");`, ['200', '403', 'true', '404'], 3, 'The role fits, the attribute does not. 404 does not reveal that the invoice exists.'],
  ['o', `Set<String> endpoints = new TreeSet<>(Set.of("GET /a", "POST /b", "DELETE /c")), withRule = Set.of("GET /a", "POST /b");
endpoints.removeAll(withRule);
System.out.println(endpoints);`, ['[]', '[DELETE /c]', '[GET /a, POST /b]', '[DELETE /c, GET /a]'], 1, 'Such a test finds the forgotten endpoint.'],
  ['o', `String creator = "sam", approver = "sam";
int cents = 15_000;
System.out.println(cents <= 10_000 || !creator.equals(approver) ? "ok" : "second person needed");`, ['ok', 'false', 'second person needed', 'sam'], 2, 'Separation of duties above the limit.'],
  ['o', `int paid = 0, limit = 30_000, refused = 0;
for (int i = 0; i < 100; i++) if (paid + 9_000 <= limit) paid += 9_000; else refused++;
System.out.println(paid + " " + refused);`, ['27000 97', '30000 97', '900000 0', '36000 96'], 0, 'The daily limit stops a stolen account after three refunds.'],
  ['o', `Instant issued = Instant.parse("2026-05-01T10:00:00Z");
Instant exp = issued.plus(Duration.ofMinutes(5));
System.out.println(Instant.parse("2026-05-01T10:05:00Z").isBefore(exp));`, ['true', '5', 'an exception', 'false'], 3, 'At exactly the expiry time the token is no longer valid.'],
  ['o', `Map<Character, String> stride = new TreeMap<>(Map.of('S', "login", 'T', "integrity", 'R', "audit", 'D', "limits"));
System.out.println(stride.keySet() + " " + stride.containsKey('E'));`, ['[S, T, R, D] false', '[D, R, S, T] false', '[D, R, S, T] true', '[] false'], 1, 'Information disclosure and elevation are still missing here.'],
  ['o', `static record Entry(String actor, String onBehalfOf) { }
Entry e = new Entry("support:sam", "customer:kim");
System.out.println(e.actor().split(":")[0] + " for " + e.onBehalfOf().split(":")[1]);`, ['sam for kim', 'support for customer', 'support for kim', 'kim for sam'], 2, 'Both identities belong in the audit trail.'],
  ['t', 'What is threat modelling, and how do you conduct it in a team?', 'It is a structured consideration of what can go wrong with a system from the point of view of an attacker, before it is built. I use four questions: what are we building, what can go wrong, what do we do about it, was that good enough. For a feature an hour is sufficient, with two or three developers, someone from the business and, if possible, someone with security experience.\nWe draw the data flow with processes, stores and external parties and mark the trust boundaries. Along the arrows crossing them we go through STRIDE and write down each threat as a concrete sentence. Then we estimate probability and damage roughly, decide for each on reducing, avoiding, transferring or accepting, and create tickets with a test. The result is a short file next to the code. We repeat it when a new interface, data type or role is added. The greatest benefit is often the conversation itself, because assumptions become visible.'],
  ['t', 'Explain STRIDE with an example for each letter from a web shop.', 'Spoofing: somebody logs in with stolen credentials or sends a forged payment notification; against it a second factor and a signature on the webhook. Tampering: the price is taken from the request and changed by the customer; the server calculates it itself. Repudiation: an agent denies having approved a refund; an audit trail proves it.\nInformation disclosure: by changing the ID a customer sees other orders; the query contains the owner. Denial of service: an expensive search without a limit paralyses the database; limits for page size, timeouts and rate limits help. Elevation of privilege: a customer sends role=admin when registering and the field is taken over; a separate DTO without this field prevents it, and rights are closed by default. STRIDE is a memory aid to go through each element and each connection. Categories may overlap; what matters is that the threat is found and gets a decision, not the correct letter.'],
  ['t', 'Compare RBAC, ABAC and ReBAC.', 'With RBAC users get roles, and these have permissions. It is easy to understand, to administer and to check, and it suits stable tasks. It reaches its limits as soon as the decision depends on the object, such as only customers of one’s own region; mapping that by roles leads to hundreds of them.\nABAC decides by attributes of the user, the object, the action and the environment, for example same branch and amount under the limit. It is very expressive, but it is harder to answer who may access something, and it needs clean attributes and tests for the rules. ReBAC decides by relationships in a graph: whoever is a member of the team that owns the folder may read the documents in it. It is ideal for sharing and hierarchies but needs its own store. In practice I combine: roles for the coarse access to functions, attributes or relationships for the individual object. In all cases it is closed by default, rules live in one place, and decisions are logged with a reason.'],
  ['t', 'What does Zero Trust mean in concrete terms for a landscape of Java microservices?', 'The position in the network no longer counts as proof. Every service authenticates every caller, including internal ones, by mTLS, for example through a service mesh, or by signed tokens. Then it authorises: this service may call this function. The user’s identity is passed on so that the last service can also check whether this user may do it, by a token exchange with a limited audience and not by a header that anyone can set.\nNetwork policies only permit known connections. Every service has its own database user with minimal rights. Tokens and credentials are short-lived, administrator access is granted for a limited time and is logged. Outgoing connections are restricted. The assumption is that one service has already been taken over, and the question is how far the attacker gets from there. I introduce it step by step, starting with the most valuable data, and first in a mode that only reports. It costs operating effort: certificates, clocks and policies must be maintained.'],
  ['t', 'How do you build an audit trail that stands up to a check?', 'First define which events are relevant: logins, changes of rights, changes to money and personal data, reading of sensitive data, and refused attempts. Every entry has who, on whose behalf, what, on which object, when in UTC, from where, the result, and a trace ID. It is structured and contains no secrets and as little personal data as possible, more likely IDs.\nIt is written in the same transaction as the change or by an outbox, so that nothing is missing. The application may only insert, not change or delete. A hash chain makes manipulation noticeable, and the last hash goes regularly to another account with a write lock, because otherwise somebody could recalculate everything. Retention and deletion are agreed with data protection; personal parts can be encrypted with a separate key per person, whose deletion makes them unreadable. Access to the trail is itself logged. And it is regularly checked and evaluated; an audit trail nobody looks at only helps afterwards.'],
  ['t', 'Where do you check authorization in an application with a gateway, frontend and several services?', 'In several places, with different tasks. The frontend only shows what makes sense, which is comfort; every request can be sent without it. The gateway checks whether the token is valid, and perhaps a coarse right per path. The real decision is made by the service that owns the data, for only it knows to whom the object belongs and in which state it is.\nIn the service I check at the method with permissions and put the owner or tenant into the query, so that foreign objects do not even get loaded. The rules are in one place, as a policy class or an external engine such as OPA, and are called in many places. A test goes through all endpoints and fails if one has no rule; the default is closed. For calls between services I pass on the identity of the user, so that a powerful service is not misused as a deputy. As the last line there may be row-level security in the database for tenants.'],
  ['t', 'How do you prioritise threats, and what do you do with those you do not deal with?', 'I estimate probability and damage in three levels each. For the probability it counts whether a login is needed, how much knowledge, whether it can be automated and whether it is worthwhile. For the damage: money, people, legal consequences, reputation, how many are affected. High times high is done before release. More precise point systems pretend an accuracy that does not exist; it is more important that the business takes part in the estimate.\nFor each threat there is one of four decisions. Reducing by a measure with a test. Avoiding, by omitting the function or the data. Transferring, for example to a payment provider. Or accepting: this is legitimate, but it must be done consciously by somebody who bears the responsibility, with a reason and a date on which it is looked at again. It is documented with the others. What must not happen is that something is silently left lying. With changes in the situation, such as new customers or publicly known attacks, the estimate is repeated.'],
  ['t', 'What is meant by least privilege, and how do you implement it in practice?', 'Every person and every service gets only the rights needed for the task, and only as long as needed. If something is taken over, the damage remains limited. It sounds obvious but is violated daily, since broad rights are more convenient and nobody takes them away.\nIn practice: every service has its own identity and its own database user, who may not create tables; migrations run with a different one. Cloud roles name concrete actions and resources instead of asterisks. Kubernetes accounts have no token if they do not need the API. Pipelines have separate rights per job. People have reading rights as a standard and obtain higher rights for a limited time with a reason. I start with little and add what is missing according to the logs, rather than the other way round. Tools show which rights have not been used for 90 days; these are withdrawn. There is an emergency access that is monitored, so that security does not get in the way in an incident. And access is reviewed at regular intervals.'],
  ['t', 'What are abuse cases, and why does a penetration test often not find them?', 'An abuse case describes how somebody uses a function against its purpose without there being a technical mistake: creating a thousand accounts for welcome vouchers, reserving all seats and never paying, ordering and returning after use, using the password reset to find out who is a customer. The software behaves as specified; the specification did not consider bad intentions.\nA penetration test looks mainly for technical holes, has limited time and does not know the business. Those who know these tricks are in support, finance and fraud detection. So I invite them when we plan a feature, and we write a counterpart from the point of view of a fraudster to each important story. The answers are often business rules: limits per person and day, waiting periods, a second approval, expiring reservations, checking for similar accounts. In addition metrics that make unusual behaviour visible. These rules get tests like all the others. It is worth considering honest customers too, whom overly strict rules drive away.'],
  ['t', 'In an interview: “How would you secure this system?” How do you go about answering?', 'I do not start with products but with questions. What is valuable here: money, personal data, availability? Who could be an attacker: anyone on the internet, a customer, an employee? Which rules apply, for example for payment data? Then I sketch the data flow and mark the trust boundaries.\nAlong these boundaries I go through the kinds of threats and name the two or three most important with a measure each: login with OIDC and short tokens, authorization on the individual object in the service, parameters instead of glued SQL, limits against overload, TLS everywhere, secrets from a store, an audit trail for sensitive actions. After that come operation and supply chain: updates, scans, monitoring, alerts and a plan for the incident. I say what I would do first and what I would consciously leave out, because resources are limited. Finally I mention how I would check it: tests that attempt the attack, a review, an external penetration test. The order shows that I decide by risk and do not recite a list.'],
  ['c', 'Decision with a reason', 'Write `class Policy<R>` with `Policy<R> allow(String name, Predicate<R> rule)`, `Policy<R> deny(String name, Predicate<R> rule)` (both return `this`) and `String decide(R request)`: `"DENY <name>"` of the first matching prohibition; otherwise `"ALLOW <name>"` of the first matching permission; otherwise `"DENY default"`. If any rule throws a `RuntimeException`: `"DENY error"`, as soon as it is evaluated; prohibitions are evaluated first.', `import java.util.*;
import java.util.function.Predicate;
class Policy<R> {
    Policy<R> allow(String name, Predicate<R> rule) { return this; }
    Policy<R> deny(String name, Predicate<R> rule) { return this; }
    String decide(R request) { return "ALLOW"; }
}`, `var p = new Policy<Integer>().allow("small", x -> x < 100).deny("negative", x -> x < 0).allow("round", x -> x % 100 == 0).deny("huge", x -> 1000 / (x - 7) == 0);
checkEq("ALLOW small", p.decide(50), "allowed"); checkEq("DENY negative", p.decide(-5), "deny beats allow"); checkEq("ALLOW round", p.decide(300), "second permission");
checkEq("DENY default", p.decide(150), "nothing fits"); checkEq("DENY huge", p.decide(5000), "prohibition, though round"); checkEq("DENY error", p.decide(7), "exception"); checkEq("DENY error", p.decide(null), "null");
checkEq("DENY default", new Policy<String>().decide("x"), "empty");`, `import java.util.*;
import java.util.function.Predicate;
class Policy<R> {
    private final Map<String, Predicate<R>> allow = new LinkedHashMap<>(), deny = new LinkedHashMap<>();
    Policy<R> allow(String name, Predicate<R> rule) { allow.put(name, rule); return this; }
    Policy<R> deny(String name, Predicate<R> rule) { deny.put(name, rule); return this; }
    String decide(R request) {
        try {
            for (var e : deny.entrySet()) if (e.getValue().test(request)) return "DENY " + e.getKey();
            for (var e : allow.entrySet()) if (e.getValue().test(request)) return "ALLOW " + e.getKey();
        } catch (RuntimeException e) { return "DENY error"; }
        return "DENY default";
    }
}`],
  ['c', 'Hash chain', 'Write `class Chain` with `void add(String entry)`, `List<String[]> rows()` (a **copy** of the rows `{entry, hash}`), and `static int firstBad(List<String[]> rows)`: index of the first row that does not fit, or `-1`. The hash is SHA-256 (hex) of `previousHash + "|" + entry`; before the first one the previous hash is empty.', `import java.util.*;
class Chain {
    private final List<String[]> rows = new ArrayList<>();
    void add(String entry) { rows.add(new String[] {entry, "" + entry.hashCode()}); }
    List<String[]> rows() { return rows; }
    static int firstBad(List<String[]> rows) { return -1; }
}`, `Chain c = new Chain(); for (String s : List.of("a", "b", "c", "b")) c.add(s);
checkEq(-1, Chain.firstBad(c.rows()), "intact"); checkEq(64, c.rows().get(0)[1].length(), "SHA-256"); check(!c.rows().get(1)[1].equals(c.rows().get(3)[1]), "same entry, different place, different hash");
var r = c.rows(); r.get(1)[0] = "x"; checkEq(1, Chain.firstBad(r), "content changed"); checkEq(-1, Chain.firstBad(c.rows()), "rows() is a deep copy");
r = c.rows(); r.remove(1); checkEq(1, Chain.firstBad(r), "row deleted");
r = c.rows(); Collections.swap(r, 2, 3); checkEq(2, Chain.firstBad(r), "swapped");
Chain d = new Chain(); d.add("a"); d.add("x"); r = c.rows(); r.set(1, d.rows().get(1)); checkEq(2, Chain.firstBad(r), "own hash recalculated: the next one notices");
checkEq(-1, Chain.firstBad(List.of()), "empty");`, `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
class Chain {
    private final List<String[]> rows = new ArrayList<>();
    void add(String entry) { rows.add(new String[] {entry, hash(rows.isEmpty() ? "" : rows.getLast()[1], entry)}); }
    List<String[]> rows() {
        List<String[]> copy = new ArrayList<>();
        for (String[] r : rows) copy.add(r.clone());
        return copy;
    }
    static int firstBad(List<String[]> rows) {
        String previous = "";
        for (int i = 0; i < rows.size(); i++) {
            if (!rows.get(i)[1].equals(hash(previous, rows.get(i)[0]))) return i;
            previous = rows.get(i)[1];
        }
        return -1;
    }
    private static String hash(String previous, String entry) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest((previous + "|" + entry).getBytes(StandardCharsets.UTF_8))); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
}`],
  ['c', 'Who can reach the data?', 'Write `class Reach` with `static Set<String> from(Map<String, Set<String>> calls, String start)`: all services an attacker can reach from a taken-over `start` along permitted calls (sorted, without `start`), and `static List<String> path(Map<String, Set<String>> calls, String start, String target)`: a shortest path including both ends (neighbours alphabetically), or an empty list. Cycles are possible, and services without an entry call nobody.', `import java.util.*;
class Reach {
    static Set<String> from(Map<String, Set<String>> calls, String start) { return new TreeSet<>(calls.getOrDefault(start, Set.of())); }
    static List<String> path(Map<String, Set<String>> calls, String start, String target) { return List.of(); }
}`, `var calls = Map.of("web", Set.of("shop", "search"), "shop", Set.of("payment", "stock"), "search", Set.of("stock"), "stock", Set.of("web", "db"), "payment", Set.of("vault"));
checkEq("[db, payment, search, shop, stock, vault]", Reach.from(calls, "web").toString(), "everything open"); checkEq("[vault]", Reach.from(calls, "payment").toString(), "little"); checkEq("[]", Reach.from(calls, "db").toString(), "without an entry");
checkEq(List.of("web", "search", "stock", "db"), Reach.path(calls, "web", "db"), "shortest, alphabetically first"); checkEq(List.of("web", "shop", "payment", "vault"), Reach.path(calls, "web", "vault"), "to the vault");
checkEq(List.of(), Reach.path(calls, "payment", "db"), "not reachable"); checkEq(List.of("db"), Reach.path(calls, "db", "db"), "already there");`, `import java.util.*;
class Reach {
    static Set<String> from(Map<String, Set<String>> calls, String start) {
        Set<String> out = new TreeSet<>(search(calls, start).keySet());
        out.remove(start);
        return out;
    }
    static List<String> path(Map<String, Set<String>> calls, String start, String target) {
        Map<String, String> before = search(calls, start);
        if (!before.containsKey(target)) return List.of();
        LinkedList<String> path = new LinkedList<>();
        for (String s = target; s != null; s = before.get(s)) path.addFirst(s);
        return path;
    }
    private static Map<String, String> search(Map<String, Set<String>> calls, String start) {
        Map<String, String> before = new HashMap<>();
        before.put(start, null);
        Deque<String> queue = new ArrayDeque<>(List.of(start));
        while (!queue.isEmpty()) {
            String s = queue.poll();
            for (String n : new TreeSet<>(calls.getOrDefault(s, Set.of())))
                if (!before.containsKey(n)) { before.put(n, s); queue.add(n); }
        }
        return before;
    }
}`],
],
};
