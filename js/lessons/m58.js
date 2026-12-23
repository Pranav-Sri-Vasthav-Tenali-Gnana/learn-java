import { lesson } from '../mk.js';
export default {
'secure-coding': lesson({
  min: 24,
  learn: ['Recognise the common cause behind most vulnerabilities', 'Validate at the border and encode at the exit', 'Keep files inside their directory', 'Check outgoing requests against SSRF', 'Deserialize safely, or not at all', 'Handle errors so that they fail closed'],
  met: ['Attack', 'Cause', 'Defence'],
  boxes: [['user', 'Input', 'user', 'never trusted'], ['app', 'Your code', 'gear', 'decides'], ['db', 'Interpreter', 'db', 'SQL, shell, HTML'], ['file', 'Files', 'folder', 'paths'], ['net', 'Internal network', 'globe', 'metadata, admin']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'BORDER', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'One cause', h: 'One cause behind most vulnerabilities',
      p: ['SQL injection, cross-site scripting, path traversal, SSRF, unsafe deserialization: five names, one pattern. **Data from outside reaches a place where it is understood as an instruction.** The database reads part of a name as SQL, the browser reads a comment as a script, the file system reads `../` as “one level up”.',
          'So the question while reading code is always the same: where does this value come from, and who interprets it at the end? In between there is either a clear separation of data and instruction, or a vulnerability. That is much easier to remember than a list of a hundred attacks.'],
      c: ['key', 'Data becomes an instruction: that is the pattern. Separate the two.'], on: ['user', 'app', 'db'], f: [['user', 'app', 'bad', 'data'], ['app', 'db', 'bad', 'instruction?']], note: 'source → … → sink: who interprets the value?', m: ['is it safe?', 'follow the value', 'learn 100 attacks'] },
    { tag: 'THEORY', n: 'OWASP', h: 'What goes wrong most often',
      p: ['The **OWASP Top 10** collects the most important risks of web applications. In the 2025 edition the first place is still **broken access control**, now including SSRF. Second comes security misconfiguration, third the software supply chain. New is the handling of exceptional conditions: programs that behave insecurely in case of an error.',
          'Notice what is not at the top: broken encryption. Attackers rarely calculate; they change an ID in the address and see somebody else’s invoice. Authorization on each object is therefore the most valuable check that you write, and no framework writes it for you, since only you know who owns the invoice.'],
      table: [['Risk', 'Typical in Java'], ['access control', '`findById(id)` without checking the owner'], ['misconfiguration', 'Actuator open, default password'], ['supply chain', 'library with a known hole'], ['injection', 'SQL built with `+`'], ['exceptional conditions', '`catch` → access granted']],
      c: ['key', 'Most holes are missing checks, not weak algorithms.'], on: ['app', 'user'], note: 'GET /invoices/4711 → 4712 → somebody else’s invoice', m: ['what first?', 'check ownership', 'stronger cipher'], v: 'OWASP Top 10: 2025', hub: [['rest', 'owasp-api']] },
    { tag: 'CONCEPT', n: 'Validate', h: 'Validate at the border: allow, do not forbid',
      p: ['A list of forbidden characters is always incomplete; there are encodings, Unicode and creativity. An **allow list** describes what is right: an order number has the form `ORD-` plus eight digits, everything else is rejected. In Spring this is Bean Validation on the DTO, in the core a type that cannot be created with a wrong value.',
          'Limit **length and size** as well, for text, lists, files and nesting; this protects against overload. Normalise before checking, not after: `Normalizer.normalize(s, NFKC)` and only then the pattern. And validation is a first filter, not the protection against injection: the name `O\'Brien` is valid and nevertheless breaks SQL that was glued together.'],
      c: ['warn', 'Validation reduces the attack surface; separation protects.'], on: ['user', 'app'], o: { mem: { l: 'BORDER', c: ['normalise', 'length', 'pattern', 'type'], hl: [2] } }, note: 'record OrderId(String value) { /* ORD-\\d{8} or exception */ }', m: ['which characters?', 'allow list', 'forbid <script>'], hub: [['rest', 'validation']] },
    { tag: 'CONCEPT', n: 'Injection', h: 'Injection: pass values, do not glue them',
      p: ['For SQL the separation is the **prepared statement**: the text with `?` is sent first, the value afterwards, and it can never become SQL. JPA parameters and Spring Data do that as well. What remains dangerous is text that cannot be a parameter: column names for sorting, table names, `@Query` with string concatenation. There you map the input to a **fixed list**.',
          'The same is true for other interpreters. Operating system: `new ProcessBuilder("convert", file)` with separate arguments, never `sh -c` with glued text, and mind values that begin with `-`. LDAP, XPath, SpEL, templates: never evaluate an expression from outside. Logs: line breaks in a value forge log lines, so structured logging.'],
      c: ['key', 'Parameter if possible, otherwise a fixed list. Never glue.'], on: ['app', 'db'], bad: ['user'], o: { mem: { l: 'sort=', c: ['name → "name"', 'price → "price"', 'other → 400'], hl: [2] } }, note: 'Map.of("name", "c.name", "price", "c.price").get(sort)', m: ['ORDER BY ?', 'fixed list', 'replace quotes'], hub: [['sql', 'capstone-sql-injection']] },
    { tag: 'CONCEPT', n: 'Output', h: 'Encode at the exit: XSS',
      p: ['A comment contains `<script>`. It is stored as entered; the danger arises when it is written into a page. So the right place is the **output**, and the right encoding depends on the context: in HTML text `<` becomes `&lt;`, in an attribute quotes are added, in a URL there is percent encoding, in JavaScript again another one.',
          'Template engines do this automatically: Thymeleaf with `th:text`, React with `{value}`. Holes come about where it is switched off: `th:utext`, `dangerouslySetInnerHTML`. If users really may write HTML, a sanitizer with an allow list goes over it. The second line of defence is a **Content Security Policy** without `unsafe-inline`; an injected script then does not run.'],
      c: ['tip', 'Store raw, encode at output, in line with the context.'], on: ['app'], bad: ['user'], note: '&lt;script&gt;   ·   Content-Security-Policy: script-src \'self\'', m: ['where to encode?', 'at the output', 'when storing'] },
    { tag: 'CONCEPT', n: 'Paths', h: 'Path traversal: stay in the directory',
      p: ['`GET /files?name=../../etc/passwd`. With `Path.of("/data", name)` the program leaves its directory. An absolute path is even nastier: `resolve("/etc/passwd")` discards the base completely. The check is: resolve, **normalise**, and then compare with `startsWith` on the **Path**, not on the text, since `/data-secret` also begins with `/data`.',
          'Symbolic links are only noticed by `toRealPath()`, which demands that the file exists. Better still is a design in which the name from outside never becomes a path: store under a random ID and keep the original name in the database. When unpacking ZIP files each entry needs the same check (“zip slip”), as well as a limit on the unpacked size.'],
      c: ['warn', 'Check with Path.startsWith after normalize, never with String.startsWith.'], on: ['app', 'file'], bad: ['user'], o: { mem: { l: 'base = /data', c: ['a.txt → ok', '../x → out', '/etc/passwd → out', '/data-secret → out'], hl: [1, 2, 3] } }, note: 'Path p = base.resolve(name).normalize(); if (!p.startsWith(base)) …', m: ['stay inside?', 'normalise, compare paths', 'remove ../'] },
    { tag: 'CONCEPT', n: 'SSRF', h: 'SSRF: your server fetches what others want',
      p: ['A function loads an image from a URL that the user enters. The attacker enters `http://169.254.169.254/…` and receives the credentials from the cloud’s metadata service, or reaches an internal admin interface. Your server stands inside the network and is allowed to do what the attacker is not: **server-side request forgery**.',
          'Best is an allow list of hosts. If any address must be possible (webhooks): only `https`, resolve the name, reject **all** private, local and link-local addresses, and do not follow redirects automatically. Resolve once and connect to precisely this address, since otherwise the name can point somewhere else at the second lookup (DNS rebinding). Outside of the code: an egress proxy or a network policy, which also catches what you forget.'],
      c: ['key', 'Check the address, not the name, and forbid redirects.'], on: ['app', 'net'], bad: ['user'], f: [['user', 'app', 'bad', 'url'], ['app', 'net', 'bad', '169.254…']], note: 'isLoopback · isSiteLocal · isLinkLocal · isAnyLocal · fc00::/7', m: ['fetch a URL?', 'allow list, check the IP', 'check for “localhost”'] },
    { tag: 'CONCEPT', n: 'Deserialize', h: 'Deserialization: bytes that start code',
      p: ['Java’s own serialization creates objects of **any** class on the class path before your cast is reached. Skilfully combined, ordinary library classes execute commands; such chains are called gadget chains. So: no `ObjectInputStream` on data from outside. Use JSON or Protobuf with fixed target classes.',
          'If old code needs it, set an `ObjectInputFilter` with an allow list and limits, globally by `-Djdk.serialFilter`, or per stream. The code tab shows one refusing a foreign class. JSON has the same hole if the **type** comes from the data: polymorphism with free class names in Jackson is taboo, `@JsonSubTypes` with fixed names is fine. The same goes for YAML (safe constructor) and XML: switch off DOCTYPE against XXE.'],
      c: ['warn', 'The data must never determine which class is created.'], on: ['app'], bad: ['user'], note: '"com.shop.*;java.base/*;maxdepth=5;!*"', m: ['readObject?', 'JSON with fixed types', 'cast afterwards'], v: 'filters since Java 9' },
    { tag: 'CONCEPT', n: 'Fail closed', h: 'Fail closed: an error is not permission',
      p: ['`try { return policy.allows(user); } catch (Exception e) { return true; }`. Somebody wanted to keep the shop running when the policy service fails, and opened everything. Security decisions must **fail closed**: whoever cannot be checked does not get in. Write the default so that forgetting is harmless: `anyRequest().denyAll()` or at least `authenticated()`.',
          'Outwards goes little: a neutral message and an error ID, no stack trace, no SQL, no version. At login, “user or password is wrong”, with the same response time in both cases. Inside you log precisely, but no passwords, tokens or card numbers. And undo halves: an exception between debiting and crediting needs a transaction.'],
      c: ['key', 'In doubt no. And say outside only that, not why.'], on: ['app'], note: 'catch → deny + log + error ID', m: ['check fails?', 'refuse', 'let through'] },
    { tag: 'CONCEPT', n: 'Resources', h: 'Small input, great effect',
      p: ['Some inputs do not break in, but paralyse. A regular expression such as `(a+)+$` needs exponential time for a suitable text (**ReDoS**). A ZIP file of 42 kB unpacks to petabytes. A `BigDecimal("1e1000000000")` is short, and `toBigInteger()` on it eats the memory. A page size of ten million loads the table.',
          'So each quantity from outside has a **limit**: body size, number of elements, page size, nesting depth, runtime. Regular expressions without nested repetition, or possessive (`a++`), on text of limited length. In addition rate limits per user, and timeouts on everything. Integers may overflow: with amounts and quantities use `Math.multiplyExact`, or 2,147,483,647 items cost a negative sum.'],
      table: [['Input', 'Limit'], ['text', 'length before regex'], ['page size', 'at most 100'], ['archive', 'sum of unpacked bytes'], ['JSON', 'depth, size'], ['quantity × price', 'range, `multiplyExact`']],
      c: ['tip', 'For every number from outside: what if it is negative or gigantic?'], on: ['app'], bad: ['user'], note: 'quantity = −3 → credit note for the attacker', m: ['how large?', 'limit everything', 'trust the client'] },
    { tag: 'CONCEPT', n: 'Races', h: 'Checked, then changed: races as a hole',
      p: ['A voucher may be redeemed once. The code reads “not yet redeemed”, then writes “redeemed”. Twenty requests at the same moment all read the same, and the voucher is worth twenty times as much. Such **time of check, time of use** errors are attacked deliberately, with tools that send requests in parallel.',
          'The check and the change must be **one** step: `UPDATE voucher SET used = true WHERE id = ? AND used = false`, and the number of changed rows decides. Or a unique constraint, or a lock. For files as well: do not check `exists` and then create, but open with `CREATE_NEW`. A test with twenty threads belongs to it.'],
      c: ['key', 'Check and change in one atomic step.'], on: ['app', 'db'], o: { mem: { l: '20 REQUESTS', c: ['read, then write: 20 ×', 'UPDATE … AND used = false: 1 ×'], hl: [1] } }, note: 'if (update(…) == 0) throw new AlreadyUsed();', m: ['only once?', 'atomic UPDATE', 'if before it'] },
    { tag: 'CASE', n: 'Case', h: 'Case: from a preview picture to the cloud account',
      p: ['A chat shows previews of links. The server loads the page, with a check: the host must not be `localhost` or start with `10.`. An attacker posts a link to their own page, which answers with a redirect to `http://169.254.169.254/`. The HTTP client follows, the preview shows temporary cloud credentials, and with these the attacker lists all buckets.',
          'Three layers failed at the same time, and three are repaired. In the code: no automatic redirects, check of the resolved address at every hop. In the infrastructure: metadata service only with a session token (IMDSv2), egress through a proxy. In the rights: the role of the preview service could read all buckets, although it needs none. Each layer alone would have stopped it.'],
      c: ['key', 'Defence in depth: each layer assumes that the one before it fails.'], on: ['app', 'net'], bad: ['user'], o: { mem: { l: 'LAYERS', c: ['code: check each hop', 'network: egress proxy', 'rights: none needed'], hl: [0, 1, 2] } }, note: 'allowed host → 302 → forbidden address', m: ['why did it work?', 'three layers', 'better blacklist'] },
    { tag: 'RECAP', n: 'Overview', h: 'Checklist for reviews',
      p: ['Go through a change with six questions: Where does the input come from, and what limits it? Who interprets it? Who may access **this** object? What happens in case of an error? What if two do it at the same time? What is in the log and in the response? Tools such as Semgrep, CodeQL and SpotBugs with FindSecBugs find part of it, above all injection; they never find missing ownership checks.',
          'For an interview: name the common pattern first and then two examples with a precise defence. Whoever only says “sanitise the input” has not separated data and instruction. A good addition: “and a test that tries the attack is part of the correction”.'],
      table: [['Hole', 'Defence'], ['SQL injection', 'parameters; sorting from a fixed list'], ['XSS', 'encoding at output, CSP'], ['path traversal', 'normalize + Path.startsWith'], ['SSRF', 'allow list, check IP, no redirects'], ['deserialization', 'JSON with fixed types, filter'], ['access control', 'owner in the query'], ['race', 'atomic UPDATE']],
      c: ['key', 'Source, sink, owner, error, simultaneity, traces.'], on: ['user', 'app', 'db', 'file', 'net'], note: 'findByIdAndOwner(id, currentUser)', m: ['review?', '6 questions', 'only the scanner'] },
  ],
  code: { title: 'JAVA', name: 'Borders.java', noviz: true, src: `import java.net.*;
import java.nio.file.*;
import java.util.*;

public class Borders {
    // Files: resolve, normalise, compare as Path (not as text!).
    static boolean inside(Path base, String name) {
        Path p = base.resolve(name).normalize();
        return p.startsWith(base) && !p.equals(base);
    }

    // SSRF: only https, and every resolved address must be public.
    static String check(String url) throws Exception {
        URI u = URI.create(url);
        if (!"https".equals(u.getScheme())) return "refused: scheme " + u.getScheme();
        if (u.getHost() == null || u.getUserInfo() != null) return "refused: strange address";
        for (InetAddress a : InetAddress.getAllByName(u.getHost())) if (internal(a)) return "refused: internal " + a.getHostAddress();
        return "ok, connect to the checked address, no redirects";
    }
    static boolean internal(InetAddress a) {
        byte[] b = a.getAddress();
        boolean uniqueLocal = b.length == 16 && (b[0] & 0xfe) == 0xfc;             // fc00::/7
        boolean carrierNat = b.length == 4 && (b[0] & 0xff) == 100 && (b[1] & 0xc0) == 64;   // 100.64.0.0/10
        return a.isLoopbackAddress() || a.isAnyLocalAddress() || a.isLinkLocalAddress() || a.isSiteLocalAddress()
            || a.isMulticastAddress() || uniqueLocal || carrierNat;
    }

    // HTML: encode at the output.
    static String html(String s) {
        StringBuilder out = new StringBuilder();
        for (char c : s.toCharArray()) out.append(switch (c) {
            case '&' -> "&amp;"; case '<' -> "&lt;"; case '>' -> "&gt;"; case '"' -> "&quot;"; case '\\'' -> "&#39;";
            default -> String.valueOf(c);
        });
        return out.toString();
    }

    // Sorting cannot be a parameter: so a fixed list.
    static String orderBy(String sort) {
        String column = Map.of("name", "p.name", "price", "p.price_cents").get(sort);
        if (column == null) throw new IllegalArgumentException("unknown sorting");
        return "ORDER BY " + column;
    }

    public static void main(String[] args) throws Exception {
        Path base = Path.of("data").toAbsolutePath();
        for (String name : List.of("a.txt", "sub/../b.txt", "../secret.txt", "../data-secret/x", base.resolveSibling("etc").toString()))
            System.out.println(inside(base, name) + "  " + (name.length() > 20 ? "(absolute path)" : name));
        System.out.println("text comparison would be fooled: " + "/data-secret/x".startsWith("/data"));

        for (String url : List.of("https://93.184.215.14/cat.png", "http://93.184.215.14/", "https://169.254.169.254/latest", "https://10.0.0.5/admin", "https://[::1]/", "https://[fd00::1]/"))
            System.out.println(url + " -> " + check(url));

        System.out.println(html("<img src=x onerror=\\"steal()\\">"));
        System.out.println(orderBy("price"));
        try { orderBy("price; DROP TABLE product"); } catch (IllegalArgumentException e) { System.out.println("400 " + e.getMessage()); }
    }
}`, out: `true  a.txt
true  sub/../b.txt
false  ../secret.txt
false  ../data-secret/x
false  (absolute path)
text comparison would be fooled: true
https://93.184.215.14/cat.png -> ok, connect to the checked address, no redirects
http://93.184.215.14/ -> refused: scheme http
https://169.254.169.254/latest -> refused: internal 169.254.169.254
https://10.0.0.5/admin -> refused: internal 10.0.0.5
https://[::1]/ -> refused: internal 0:0:0:0:0:0:0:1
https://[fd00::1]/ -> refused: internal fd00:0:0:0:0:0:0:1
&lt;img src=x onerror=&quot;steal()&quot;&gt;
ORDER BY p.price_cents
400 unknown sorting`, note: 'Four borders: file, network, HTML and SQL sorting. The addresses are given as IPs, so that the program needs no DNS.' },
  codes: [
    { title: 'JAVA', name: 'Deserialize.java', noviz: true, src: `import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Deserialize {
    record Order(String id, int cents) implements Serializable { }

    // Stands for a class from some library that does something as soon as it is read.
    static class Gadget implements Serializable {
        private void readObject(ObjectInputStream in) { System.out.println("  !! foreign code is running"); }
    }

    static byte[] write(Object o) throws IOException {
        var bytes = new ByteArrayOutputStream();
        try (var out = new ObjectOutputStream(bytes)) { out.writeObject(o); }
        return bytes.toByteArray();
    }

    static void read(byte[] data, String filter) throws Exception {
        try (var in = new ObjectInputStream(new ByteArrayInputStream(data))) {
            if (filter != null) in.setObjectInputFilter(ObjectInputFilter.Config.createFilter(filter));
            Order o = (Order) in.readObject();
            System.out.println("  read " + o);
        } catch (ClassCastException e) { System.out.println("  ClassCastException (too late)"); }
        catch (InvalidClassException e) { System.out.println("  " + e.getMessage()); }
    }

    // Voucher: check and change separately, or in one step.
    static int redeem(boolean atomic) throws Exception {
        AtomicBoolean used = new AtomicBoolean();
        AtomicInteger paid = new AtomicInteger();
        CyclicBarrier together = new CyclicBarrier(20);
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 20; i++) pool.submit(() -> {
                if (atomic) { together.await(); if (used.compareAndSet(false, true)) paid.incrementAndGet(); }
                else { boolean free = !used.get(); together.await(); if (free) { used.set(true); paid.incrementAndGet(); } }
                return null;
            });
        }
        return paid.get();
    }

    public static void main(String[] args) throws Exception {
        System.out.println("without a filter");
        read(write(new Gadget()), null);
        String allow = "Deserialize$Order;maxdepth=3;maxbytes=1000;!*";
        System.out.println("with an allow list");
        read(write(new Gadget()), allow);
        read(write(new Order("ORD-1", 1999)), allow);

        System.out.println("voucher, check then write: redeemed " + redeem(false) + " times");
        System.out.println("voucher, atomic:           redeemed " + redeem(true) + " time");
    }
}`, out: `without a filter
  !! foreign code is running
  ClassCastException (too late)
with an allow list
  filter status: REJECTED
  read Order[id=ORD-1, cents=1999]
voucher, check then write: redeemed 20 times
voucher, atomic:           redeemed 1 time`, note: 'The cast comes too late: the foreign class has already been created. The filter refuses it beforehand. Below, the race with the voucher: the barrier makes all 20 requests check before one writes.' },
    { title: 'JAVA', name: 'SafeDefaults.java', norun: true, src: `// Spring Security: closed by default, with a strict CSP
@Bean
SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(a -> a
            .requestMatchers("/", "/css/**").permitAll()
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .headers(h -> h.contentSecurityPolicy(c -> c.policyDirectives(
            "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'")))
        .build();
}

// Ownership belongs in the query: somebody else's invoice does not exist
interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByIdAndOwner(long id, String owner);

    @Modifying
    @Query("update Voucher v set v.used = true where v.id = :id and v.used = false")
    int redeem(long id);                     // 0 = already redeemed
}

// XML without external entities (XXE)
DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);`, note: 'Three patterns to take along: deny by default, the owner in the WHERE clause, and check + change in one statement.' },
  ],
  quiz: [
    ['What do SQL injection, XSS and path traversal have in common?', ['They need JavaScript', 'Data is understood as an instruction', 'They only affect old browsers', 'They are stopped by HTTPS'], 1, 'Only the interpreter differs.'],
    ['Why is `String.startsWith("/data")` not enough for a path?', ['It is slow', 'It ignores the case', '`/data-secret` and `/data/../etc` begin like that too', 'Windows does not know it'], 2, 'Normalise and compare as Path.'],
    ['The service that checks permissions is not reachable. What does your code do?', ['Refuse access', 'Grant access', 'Grant access to admins', 'Restart'], 0, 'Fail closed.'],
  ],
  cheat: ['Source → sink: who interprets the value?', 'Allow list + length at the border', 'SQL: parameters; sorting from a fixed Map', 'XSS: encode at output, CSP as second line', 'resolve → normalize → Path.startsWith(base)', 'SSRF: https, check resolved IP, no redirects', 'No ObjectInputStream; otherwise an allow-list filter', 'Fail closed · owner in the query · atomic UPDATE'],
}),
'jca-crypto': lesson({
  min: 25,
  learn: ['Choose the right tool: hash, MAC, encryption, signature', 'Encrypt with AES-GCM without repeating a nonce', 'Store passwords with a slow function', 'Sign and verify with Ed25519 and EC', 'Manage and rotate keys', 'Prepare for post-quantum cryptography'],
  met: ['Goal', 'Tool', 'Trap'],
  boxes: [['data', 'Data', 'doc', 'plain text'], ['jca', 'JCA', 'gear', 'getInstance(…)'], ['key', 'Key', 'key', 'the only secret'], ['prov', 'Provider', 'chip', 'does the work'], ['att', 'Attacker', 'bug', 'reads, changes']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'TOOL', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'What for?', h: 'First the question, then the algorithm',
      p: ['Cryptography gives four things: **confidentiality** (nobody reads it), **integrity** (nobody changes it unnoticed), **authenticity** (it comes from the right one), and with signatures **proof** towards third parties. Each has its own tool, and most mistakes arise because somebody takes the wrong one: a hash as protection from changes, encryption without integrity, a fast hash for passwords.',
          'The first rule: do not invent anything. Not the algorithm, not the combination either. Use finished constructions with sensible defaults, and where possible a level higher: TLS for the way, the database’s or the cloud’s encryption for the disk, a KMS for keys. What remains for your own code is little, and you should be able to do that right.'],
      table: [['Goal', 'Tool'], ['detect accidental change', 'SHA-256'], ['detect tampering, shared key', 'HMAC-SHA256'], ['secret + unchanged', 'AES-256-GCM'], ['proof of origin', 'Ed25519, ECDSA'], ['store a password', 'Argon2id, bcrypt'], ['agree on a key', 'X25519, ML-KEM']],
      c: ['key', 'Wrong tool is a more common mistake than a weak algorithm.'], on: ['data', 'key'], note: 'read? change? forge? prove?', m: ['which algorithm?', 'which goal?', 'encrypt everything'] },
    { tag: 'THEORY', n: 'JCA', h: 'The JCA: one interface, many providers',
      p: ['The **Java Cryptography Architecture** separates interface and implementation. `MessageDigest`, `Mac`, `Cipher`, `Signature`, `KeyPairGenerator`, `KeyStore`: all created by `getInstance("name")`. The installed **providers** are searched in their order, and the first that knows the name does the work. In this way hardware modules or FIPS-certified libraries can be plugged in without changing the code.',
          'For ciphers the name is a **transformation**: `algorithm/mode/padding`. Whoever writes only `"AES"` gets the provider’s default, and that is **ECB**, the most insecure mode: equal blocks remain equal. So always write the name in full. The objects are not thread-safe; create a new one per use.'],
      c: ['warn', '`Cipher.getInstance("AES")` means ECB. Always write it in full.'], on: ['jca', 'prov'], f: [['data', 'jca'], ['jca', 'prov']], note: 'Cipher.getInstance("AES/GCM/NoPadding")', m: ['which mode?', 'AES/GCM/NoPadding', '"AES"'] },
    { tag: 'CONCEPT', n: 'Hash', h: 'Hash: a fingerprint without a secret',
      p: ['A hash function turns any amount of data into a fixed length, SHA-256 into 32 bytes. The same input gives the same value, one changed bit gives something entirely different, and nobody can calculate backwards. Use it for checksums, deduplication, cache keys and as a building block. **MD5 and SHA-1 are broken**: two files with the same value can be created.',
          'What a hash does **not** do: protect from tampering. Whoever can change the file also calculates the new hash. And it does not hide small ranges of values: all telephone numbers or card numbers are tried out in minutes. “We only store the hash of the email address” is therefore pseudonymised at best, not anonymous.'],
      c: ['key', 'Hash without a key: against chance, not against attackers.'], on: ['data', 'jca'], bad: ['att'], note: 'sha256("abc") = ba7816bf 8f01cfea …', m: ['protected?', 'only against accidents', 'hash = signature'] },
    { tag: 'CONCEPT', n: 'HMAC', h: 'HMAC: a hash with a key',
      p: ['With **HMAC** a secret key goes into the calculation. Only those who have it can create a valid value. This is how webhooks are signed, session cookies and JWT with HS256 as well. Both sides need the same key, so it does not prove **which** of the two sent it.',
          'Three things belong to it. Do not build it yourself with `sha256(key + data)`; this can be extended by an attacker. Compare in **constant time** with `MessageDigest.isEqual`, not with `Arrays.equals` or `equals`, since the duration could otherwise reveal how much is right. And add a **timestamp** to the signed data, otherwise a recorded message can be sent again tomorrow.'],
      c: ['tip', 'Sign the raw bytes received, not the JSON written again.'], on: ['key', 'jca'], o: { mem: { l: 'WEBHOOK', c: ['timestamp + body', 'HMAC', 'isEqual', 'at most 5 min old'], hl: [2, 3] } }, note: 'MessageDigest.isEqual(expected, received)', m: ['compare?', 'constant time', 'equals'] },
    { tag: 'CONCEPT', n: 'AES-GCM', h: 'AES-GCM: secret and unchanged in one',
      p: ['**AES-GCM** encrypts and at the same time creates an authentication tag of 16 bytes. If even one bit is changed, `doFinal` throws an `AEADBadTagException`, and you get no plain text. Older modes such as CBC without a MAC let attackers change data or even decrypt it by means of error messages. In addition you can bind **associated data** (AAD) to it: not secret, but protected, for example the customer ID, so that nobody swaps the records of two customers.',
          'The nonce (IV) has 12 bytes and must **never be repeated with the same key**. If it happens, an attacker can combine both texts and forge messages. So 12 fresh bytes from `SecureRandom` for each encryption, stored in front of the ciphertext; it is not secret. After some billions of messages a new key is due.'],
      c: ['warn', 'Same key + same nonce = GCM is broken.'], on: ['data', 'jca', 'key'], o: { mem: { l: 'STORED', c: ['key ID', 'nonce 12', 'ciphertext', 'tag 16'], hl: [1] } }, note: 'new GCMParameterSpec(128, nonce) · cipher.updateAAD(customerId)', m: ['which nonce?', 'new each time', 'fixed IV'] },
    { tag: 'CONCEPT', n: 'Randomness', h: 'Randomness: `SecureRandom`, nothing else',
      p: ['Keys, nonces, session IDs, reset links: all live from the fact that nobody can guess them. `java.util.Random` has a state of 48 bits, and from two outputs the next can be calculated. `Math.random()` and `ThreadLocalRandom` are not intended for it either. **`SecureRandom`** draws from the operating system.',
          '`new SecureRandom()` is right and does not block on today’s systems; the old advice with `/dev/urandom` is obsolete. Do not give it a seed of your own. For a token take 32 bytes and write them in URL-safe Base64. `UUID.randomUUID()` uses SecureRandom as well and contains 122 random bits; enough for IDs, but for secrets rather show your intention with 32 bytes.'],
      c: ['key', 'If someone must not guess it: SecureRandom.'], on: ['key', 'prov'], bad: ['att'], note: 'byte[] t = new byte[32]; new SecureRandom().nextBytes(t);', m: ['a token?', '32 bytes SecureRandom', 'Random'] },
    { tag: 'CONCEPT', n: 'Passwords', h: 'Passwords: deliberately slow',
      p: ['A graphics card tries many billions of SHA-256 values per second. For passwords you therefore need a function that is **slow and memory-hungry**, with a random **salt** per user, so that equal passwords look different and tables made in advance are useless. The first choice is **Argon2id**, then scrypt and bcrypt; PBKDF2 where a certified method is demanded, with several hundred thousand rounds.',
          'The JDK itself only contains PBKDF2. In Spring use `PasswordEncoder`, with `DelegatingPasswordEncoder`: it writes the method in front (`{argon2}…`), so that you can change it later and renew each hash at the next login. Aim for roughly 100–500 ms per check, and limit login attempts, otherwise the slow function becomes a tool for overloading you.'],
      c: ['key', 'Passwords are not encrypted but hashed slowly, with salt.'], on: ['jca'], bad: ['att'], o: { mem: { l: 'STORED', c: ['method', 'rounds', 'salt', 'hash'], hl: [2] } }, note: '{argon2}$argon2id$v=19$m=16384,t=2,p=1$…', m: ['store it how?', 'Argon2id', 'SHA-256 + salt'], hub: [['fast', 'password-hashing']] },
    { tag: 'CONCEPT', n: 'Signatures', h: 'Signatures: private signs, public checks',
      p: ['With a key pair only the owner of the **private** key signs, and everyone with the **public** key can check. This is the difference from HMAC: the checker cannot forge. It is used for JWT between services, software releases, documents and TLS certificates. **Ed25519** is small, fast and hard to misuse; ECDSA with P-256 is widely supported; RSA from 3,072 bits, with PSS.',
          'RSA can also encrypt, but only a few bytes and only with OAEP. In practice data are encrypted **hybrid**: a random AES key for the data, and only this key with the public key of the recipient. For that there is **HPKE** since Java 26, a standardised construction that does it all in one. And keep one pair for one purpose: do not sign and encrypt with the same key.'],
      table: [['', 'HMAC', 'Signature'], ['key', 'one, shared', 'pair'], ['who can check?', 'who can create it too', 'everyone'], ['speed', 'very fast', 'slower'], ['example', 'webhook', 'JWT (EdDSA, ES256), release']],
      c: ['tip', 'Several recipients, or proof needed: signature. Otherwise HMAC.'], on: ['key', 'jca'], note: 'Signature.getInstance("Ed25519")', m: ['who may forge?', 'only the signer', 'every checker'], v: 'Ed25519: Java 15 · HPKE: Java 26' },
    { tag: 'CONCEPT', n: 'Keys', h: 'The key is the problem, not the algorithm',
      p: ['AES is not broken; keys are found: in the repository, in a log, in a backup next to the data. An encryption whose key is in the same database protects nothing. So keys belong in a **KMS** or an HSM, and from there comes **envelope encryption**: each record or customer has its own data key, which is stored encrypted under a master key; the master key never leaves the KMS.',
          'That makes **rotation** cheap: a new master key only re-encrypts the small data keys. For this each ciphertext carries a **key ID**, so that old data can be read while new data are written with the new key. Deleting a data key also means deleting all of its data, even in backups (crypto-shredding). In the JDK keys are kept in a `KeyStore` of the type **PKCS12**.'],
      c: ['key', 'Key separate from the data, with an ID, and replaceable.'], on: ['key', 'data'], o: { mem: { l: 'ENVELOPE', c: ['KMS: master key', 'data key (encrypted)', 'data'], hl: [0] } }, note: 'ciphertext = keyId | nonce | data | tag', m: ['where is the key?', 'KMS + key ID', 'next to the data'] },
    { tag: 'CONCEPT', n: 'Derive', h: 'One secret, several keys: HKDF',
      p: ['You have a shared secret and need one key for encryption and another for HMAC. Do not use the same for both, and do not cut it in half yourself. **HKDF** derives as many independent keys as you like, distinguished by an `info` text: `"shop/v1/encrypt"`, `"shop/v1/mac"`. Since Java 25 it is in the JDK as `KDF`.',
          'Do not confuse it with password functions: HKDF is fast and expects a secret with much randomness. From a **password** you derive a key with Argon2id or PBKDF2. Rule: strong secret → HKDF, human password → slow function.'],
      c: ['tip', 'One key per purpose, derived with a name for the purpose.'], on: ['key', 'jca'], note: 'KDF.getInstance("HKDF-SHA256")', m: ['several keys?', 'HKDF with info', 'reuse the key'], v: 'KDF API final since Java 25' },
    { tag: 'CONCEPT', n: 'Quantum', h: 'Post-quantum: start with an inventory',
      p: ['A sufficiently large quantum computer would break RSA and elliptic curves, that is key exchange and signatures. AES-256 and SHA-256 remain usable. It does not exist yet, but somebody can **record today and decrypt later**. For data that must remain secret for ten years or more, the key exchange is therefore urgent now, signatures less so.',
          'Java 24 brought the standards **ML-KEM** (key exchange) and **ML-DSA** (signatures), and Java 27 hybrid TLS 1.3: X25519 **and** ML-KEM together, so that it remains secure if one of the two falls. The price is size: an ML-DSA-65 signature has 3,309 bytes instead of 64. Your task today is **crypto agility**: know where which algorithm is used, and be able to exchange it by configuration.'],
      table: [['', 'Classical', 'Post-quantum'], ['key exchange', 'X25519: 32 bytes', 'ML-KEM-768: 1,088 bytes'], ['signature', 'Ed25519: 64 bytes', 'ML-DSA-65: 3,309 bytes'], ['symmetric', 'AES-256', 'stays'], ['hash', 'SHA-256', 'stays']],
      c: ['key', 'Record now, decrypt later: so key exchange first.'], on: ['key', 'prov'], bad: ['att'], note: 'X25519MLKEM768 = classical + post-quantum', m: ['when to act?', 'inventory now, hybrid TLS', 'wait'], v: 'ML-KEM, ML-DSA: Java 24 · hybrid TLS: Java 27' },
    { tag: 'CASE', n: 'Case', h: 'Case: encrypted, and yet everything readable',
      p: ['An audit looks at an “encrypted” column with salaries. First finding: `Cipher.getInstance("AES")`, that is ECB. Equal salaries have equal ciphertexts; whoever knows their own knows all colleagues with the same. Second finding: the key is a constant in the code, and with that in the Git history and in every image. Third: nothing notices if somebody copies the ciphertext of the boss into their own row.',
          'The repair in four steps: AES-GCM with a random nonce, the employee ID as associated data, so that copying is noticed; a data key from the KMS; a key ID in front of each value; and a job that rewrites the old values in batches, while reading understands both formats. After two weeks the old key is destroyed. Effort: 80 lines and one week of care.'],
      c: ['key', 'A format with a version number makes the change possible at all.'], on: ['data', 'key'], bad: ['att'], o: { mem: { l: 'FINDINGS', c: ['ECB', 'key in the code', 'no integrity'], hl: [0, 1, 2] } }, note: 'v2 | keyId | nonce | ciphertext+tag   (AAD: employee ID)', m: ['is it encrypted?', 'GCM + AAD + KMS', '"AES" is enough'] },
    { tag: 'RECAP', n: 'Overview', h: 'What you take along',
      p: ['Choose by goal; take finished constructions; the nonce never twice; compare in constant time; passwords slowly; keys out of the code, with an ID and a purpose. In addition: TLS settings are left to the JDK’s defaults, which are updated, and a `TrustManager` that accepts everything never gets into a project, “only for testing” neither.',
          'In an interview they like to ask: encoding, encryption, hash, what is the difference? **Encoding** (Base64) is reversible without a secret and protects nothing. **Encryption** is reversible with the key. A **hash** is not reversible. Whoever adds that a password belongs to none of the first two and that a normal hash is not enough either has passed the question.'],
      table: [['Never', 'Instead'], ['`"AES"`, ECB', '`AES/GCM/NoPadding`'], ['MD5, SHA-1', 'SHA-256'], ['SHA-256 for passwords', 'Argon2id'], ['`Random` for tokens', '`SecureRandom`'], ['`equals` for MACs', '`MessageDigest.isEqual`'], ['key in the code', 'KMS, secret store'], ['trust-all TLS', 'own CA in the trust store']],
      c: ['key', 'Base64 is not encryption.'], on: ['data', 'jca', 'key', 'prov'], note: 'encoding ≠ encryption ≠ hash', m: ['which one?', 'goal → tool', 'invent it yourself'] },
  ],
  code: { title: 'JAVA', name: 'CryptoTools.java', noviz: true, src: `import java.nio.*;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import static java.nio.charset.StandardCharsets.UTF_8;

public class CryptoTools {
    static final SecureRandom RANDOM = new SecureRandom();

    // Stored form: key ID (1 byte) | nonce (12) | ciphertext + tag (16)
    static byte[] encrypt(int keyId, SecretKey key, String text, String context) throws GeneralSecurityException {
        byte[] nonce = new byte[12];
        RANDOM.nextBytes(nonce);                                         // new for every encryption
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, nonce));
        c.updateAAD(context.getBytes(UTF_8));                            // not secret, but bound to it
        byte[] body = c.doFinal(text.getBytes(UTF_8));
        return ByteBuffer.allocate(13 + body.length).put((byte) keyId).put(nonce).put(body).array();
    }
    static String decrypt(Map<Integer, SecretKey> keys, byte[] stored, String context) throws GeneralSecurityException {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, keys.get((int) stored[0]), new GCMParameterSpec(128, stored, 1, 12));
        c.updateAAD(context.getBytes(UTF_8));
        return new String(c.doFinal(stored, 13, stored.length - 13), UTF_8);
    }
    static byte[] hmac(byte[] key, String data) throws GeneralSecurityException {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(new SecretKeySpec(key, "HmacSHA256"));
        return m.doFinal(data.getBytes(UTF_8));
    }

    public static void main(String[] args) throws Exception {
        System.out.println("sha256(abc) = " + HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest("abc".getBytes(UTF_8))).substring(0, 16) + "...");

        byte[] shared = "only-for-this-example".getBytes(UTF_8);
        byte[] mac = hmac(shared, "1700000000.{\\"paid\\":true}");
        System.out.println("webhook ok: " + MessageDigest.isEqual(mac, hmac(shared, "1700000000.{\\"paid\\":true}"))
            + ", changed: " + MessageDigest.isEqual(mac, hmac(shared, "1700000000.{\\"paid\\":false}")));

        KeyGenerator g = KeyGenerator.getInstance("AES");
        g.init(256);
        Map<Integer, SecretKey> keys = new HashMap<>(Map.of(1, g.generateKey()));
        byte[] a = encrypt(1, keys.get(1), "salary 5200", "employee-17"), b = encrypt(1, keys.get(1), "salary 5200", "employee-17");
        System.out.println("same text, same ciphertext: " + Arrays.equals(a, b) + ", length " + a.length);
        System.out.println("decrypted: " + decrypt(keys, a, "employee-17"));
        try { decrypt(keys, a, "employee-99"); } catch (AEADBadTagException e) { System.out.println("copied to another row: refused"); }
        a[20] ^= 1;
        try { decrypt(keys, a, "employee-17"); } catch (AEADBadTagException e) { System.out.println("one bit changed: refused"); }

        keys.put(2, g.generateKey());                                    // rotation: new writes with 2, old remains readable
        byte[] c = encrypt(2, keys.get(2), "salary 5400", "employee-17");
        System.out.println("key " + b[0] + ": " + decrypt(keys, b, "employee-17") + " | key " + c[0] + ": " + decrypt(keys, c, "employee-17"));

        Cipher ecb = Cipher.getInstance("AES");                          // the trap: this is ECB
        ecb.init(Cipher.ENCRYPT_MODE, keys.get(1));
        byte[] e = ecb.doFinal("0123456789abcdef0123456789abcdef".getBytes(UTF_8));
        System.out.println("ECB, two equal blocks equal: " + Arrays.equals(Arrays.copyOfRange(e, 0, 16), Arrays.copyOfRange(e, 16, 32)));
    }
}`, out: `sha256(abc) = ba7816bf8f01cfea...
webhook ok: true, changed: false
same text, same ciphertext: false, length 40
decrypted: salary 5200
copied to another row: refused
one bit changed: refused
key 1: salary 5200 | key 2: salary 5400
ECB, two equal blocks equal: true`, note: 'HMAC, AES-GCM with associated data and key ID, and the proof that plain "AES" reveals equal blocks.' },
  codes: [
    { title: 'JAVA', name: 'Asymmetric.java', noviz: true, jdk: 25, src: `import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import static java.nio.charset.StandardCharsets.UTF_8;

public class Asymmetric {
    static byte[] sign(String alg, PrivateKey key, byte[] data) throws GeneralSecurityException {
        Signature s = Signature.getInstance(alg);
        s.initSign(key); s.update(data);
        return s.sign();
    }
    static boolean verify(String alg, PublicKey key, byte[] data, byte[] sig) throws GeneralSecurityException {
        Signature s = Signature.getInstance(alg);
        s.initVerify(key); s.update(data);
        return s.verify(sig);
    }

    // PBKDF2: contained in the JDK. In projects rather use Spring's PasswordEncoder with Argon2id.
    static String hash(char[] password, byte[] salt, int rounds) throws GeneralSecurityException {
        var spec = new PBEKeySpec(password, salt, rounds, 256);
        byte[] h = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        return rounds + ":" + HexFormat.of().formatHex(salt) + ":" + HexFormat.of().formatHex(h);
    }
    static boolean matches(char[] password, String stored) throws GeneralSecurityException {
        String[] p = stored.split(":");
        return MessageDigest.isEqual(hash(password, HexFormat.of().parseHex(p[1]), Integer.parseInt(p[0])).getBytes(UTF_8), stored.getBytes(UTF_8));
    }

    public static void main(String[] args) throws Exception {
        byte[] release = "shop-2.4.0.jar".getBytes(UTF_8);
        for (String alg : List.of("Ed25519", "ML-DSA-65")) {
            KeyPair pair = KeyPairGenerator.getInstance(alg).generateKeyPair();
            byte[] sig = sign(alg, pair.getPrivate(), release);
            System.out.println(alg + ": signature " + sig.length + " bytes, valid " + verify(alg, pair.getPublic(), release, sig)
                + ", other file " + verify(alg, pair.getPublic(), "evil.jar".getBytes(UTF_8), sig));
        }

        // ML-KEM: the sender needs only the public key; both have the same secret afterwards.
        KeyPair receiver = KeyPairGenerator.getInstance("ML-KEM-768").generateKeyPair();
        var sent = KEM.getInstance("ML-KEM").newEncapsulator(receiver.getPublic()).encapsulate();
        SecretKey received = KEM.getInstance("ML-KEM").newDecapsulator(receiver.getPrivate()).decapsulate(sent.encapsulation());
        System.out.println("ML-KEM-768: " + sent.encapsulation().length + " bytes sent, same secret " + MessageDigest.isEqual(sent.key().getEncoded(), received.getEncoded()));

        // One secret, two independent keys.
        KDF kdf = KDF.getInstance("HKDF-SHA256");
        SecretKey enc = kdf.deriveKey("AES", HKDFParameterSpec.ofExtract().addIKM(received).thenExpand("shop/v1/encrypt".getBytes(UTF_8), 32));
        SecretKey mac = kdf.deriveKey("HmacSHA256", HKDFParameterSpec.ofExtract().addIKM(received).thenExpand("shop/v1/mac".getBytes(UTF_8), 32));
        System.out.println("HKDF: " + enc.getEncoded().length + " bytes each, equal " + Arrays.equals(enc.getEncoded(), mac.getEncoded()));

        byte[] s1 = new byte[16], s2 = new byte[16];
        new SecureRandom().nextBytes(s1); new SecureRandom().nextBytes(s2);
        String anna = hash("summer25".toCharArray(), s1, 100_000), ben = hash("summer25".toCharArray(), s2, 100_000);
        System.out.println("same password, same hash: " + anna.equals(ben) + ", right " + matches("summer25".toCharArray(), anna) + ", wrong " + matches("winter25".toCharArray(), anna));
    }
}`, out: `Ed25519: signature 64 bytes, valid true, other file false
ML-DSA-65: signature 3309 bytes, valid true, other file false
ML-KEM-768: 1088 bytes sent, same secret true
HKDF: 32 bytes each, equal false
same password, same hash: false, right true, wrong false`, note: 'Classical and post-quantum side by side, only with the JDK. ML-KEM and ML-DSA are available from Java 24, `KDF` is final from Java 25. PBKDF2 has few rounds here so that the example is fast; OWASP recommends 600,000.' },
    { title: 'JAVA', name: 'PasswordConfig.java', norun: true, src: `// Spring Security: the method is stored with the hash, so it can be changed later
@Bean
PasswordEncoder passwordEncoder() {
    String current = "argon2";
    return new DelegatingPasswordEncoder(current, Map.of(
        "argon2", Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8(),    // needs Bouncy Castle
        "bcrypt", new BCryptPasswordEncoder(12)));                           // old hashes remain valid
}

// At login: renew quietly if the method or the cost is outdated
if (encoder.matches(raw, user.hash())) {
    if (encoder.upgradeEncoding(user.hash())) users.updateHash(user.id(), encoder.encode(raw));
}

// Key from a PKCS12 file; the password comes from the secret store, not from the code
KeyStore ks = KeyStore.getInstance(Path.of("/run/secrets/signing.p12").toFile(), storePassword);
PrivateKey signing = (PrivateKey) ks.getKey("signing-2026", storePassword);`, note: 'In real projects you use the framework’s encoder and only load keys. `upgradeEncoding` moves users to the new method step by step, without anyone noticing.' },
  ],
  quiz: [
    ['What must never happen with AES-GCM?', ['Store the nonce openly', 'Use the same nonce twice with the same key', 'Bind associated data', 'Encrypt long texts'], 1, 'Then confidentiality and integrity are lost.'],
    ['Which is suitable for storing passwords?', ['SHA-256 with salt', 'AES-256', 'Argon2id', 'Base64'], 2, 'Slow and memory-hungry on purpose.'],
    ['A partner should be able to check that a file comes from you but not be able to forge it. What do you use?', ['A signature', 'HMAC', 'A hash', 'AES-GCM'], 0, 'With HMAC the partner would have the same key.'],
  ],
  cheat: ['Goal → tool: SHA-256, HMAC, AES-GCM, Ed25519, Argon2id', '`"AES"` alone = ECB: always `AES/GCM/NoPadding`', '12 bytes of new nonce per encryption, never repeat', 'AAD binds the context: customer ID, column', 'Compare with `MessageDigest.isEqual`', '`SecureRandom` for everything nobody may guess', 'Keys: KMS, key ID, envelope, one per purpose (HKDF)', 'Quantum: ML-KEM first (record now, decrypt later)'],
}),
'secrets-supply-chain': lesson({
  min: 23,
  learn: ['Bring secrets to the application without leaving traces', 'React correctly to a leaked secret', 'Assess and limit dependencies', 'Create an SBOM and use it', 'Sign artifacts and check their origin', 'Secure the pipeline itself'],
  met: ['Question', 'Tool', 'Trap'],
  boxes: [['dev', 'Developer', 'user', 'commits'], ['lib', 'Dependencies', 'layers', '90 % of the code'], ['ci', 'Pipeline', 'gear', 'has all keys'], ['reg', 'Registry', 'db', 'image + signature'], ['prod', 'Production', 'server', 'checks at the door']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CHAIN', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The chain', h: 'You deliver more than your own code',
      p: ['A Spring Boot service has perhaps 10,000 lines of its own and one or two million lines in libraries. In addition there are the base image, the build plugins, the actions of the pipeline. Each part runs with the rights of your application or, worse, with those of your pipeline. That is the **software supply chain**, and in the OWASP Top 10 of 2025 it is in third place.',
          'Attackers like it, since one manipulated library reaches thousands of companies. Two questions run through this lesson: **Do we know what is inside?** And **does what is running really come from us?** Before that, we clear up the shortest way in: a password that is lying around openly.'],
      c: ['key', 'Know what is inside. Prove where it comes from.'], on: ['dev', 'lib', 'ci', 'reg', 'prod'], f: [['dev', 'ci'], ['lib', 'ci'], ['ci', 'reg'], ['reg', 'prod']], note: 'own code ≈ 1 %   ·   libraries, image, plugins ≈ 99 %', m: ['our code?', 'the whole chain', 'only src/main'], v: 'OWASP Top 10: 2025, A03' },
    { tag: 'CONCEPT', n: 'Secrets', h: 'Where a secret may be and where not',
      p: ['Not in the code, not in `application.yml`, not in the image, not in the build log, not in the chat, not in the ticket. A secret lives in a **secret store** (Vault, AWS Secrets Manager, Azure Key Vault) and reaches the application at **runtime**, best as a mounted file. Environment variables are possible, but they appear in process lists, crash reports and `/actuator/env`.',
          'Even better is **no secret at all**. With workload identity the platform proves who the service is, and it receives a token that is valid for minutes. In the pipeline OIDC does the same instead of stored cloud keys. Where a password remains, dynamic access helps: Vault creates a database user for one hour. What does not exist for long cannot be stolen for long.'],
      table: [['Level', 'Example'], ['bad', 'password in the repository'], ['usable', 'encrypted variable in the pipeline'], ['good', 'secret store, file at runtime'], ['very good', 'short-lived, created on demand'], ['best', 'identity instead of a password']],
      c: ['key', 'The best secret is the one that does not exist.'], on: ['prod', 'ci'], note: 'spring.config.import=configtree:/run/secrets/', m: ['where to put it?', 'store or identity', 'application.yml'], hub: [['fast', 'secrets-config'], ['rest', 'transport-secrets']] },
    { tag: 'PROBLEM', n: 'Leaked', h: 'It is in Git. What now?',
      p: ['The order decides. **First revoke**: make the key invalid and issue a new one. Public repositories are searched by bots; the first attempts at using a key come within minutes. Deleting the commit does not help, for clones, forks and caches still have it. Only **then** look at the logs: was it used, from where, for what?',
          'After that clean up the history if it makes sense, and above all close the gap: a scanner such as **gitleaks** as a pre-commit hook and in the pipeline, plus push protection in the repository host. Good scanners combine known patterns (`AKIA…`, `ghp_…`) with the **entropy** of a text. The code tab builds one. Whoever reports a leak must not be punished, otherwise the next one is kept quiet.'],
      c: ['warn', 'Revoke first, then tidy up. A deleted commit is still known.'], on: ['dev'], bad: ['ci'], o: { mem: { l: 'ORDER', c: ['1 revoke', '2 look at logs', '3 clean up', '4 scanner'], hl: [0] } }, note: 'gitleaks git --redact   ·   push protection', m: ['a key in Git', 'revoke at once', 'force push'] },
    { tag: 'CONCEPT', n: 'Dependencies', h: 'Dependencies: every one is a decision',
      p: ['With a library you also take its dependencies, its maintainers and its future. Before adding, look at: is it maintained, by more than one person? How many transitive ones does it bring? Could I write the ten lines myself? And is the name right? **Typosquatting** lives from one swapped letter.',
          'Then fix the versions. In Maven no ranges and no `LATEST`, but a BOM; in Gradle a lock file and `verification-metadata.xml` with checksums. **Dependency confusion**: if an internal name also exists in the public repository with a higher version, some builds fetch the foreign one. So use one internal repository manager with a rule that `com.example.*` only ever comes from inside.'],
      c: ['tip', '`mvn dependency:tree` before and after: what came along?'], on: ['lib'], bad: ['ci'], note: 'com.example:* → only from the internal repository', m: ['a new library?', 'maintained, needed, fixed', 'the first hit'] },
    { tag: 'CONCEPT', n: 'Scanning', h: 'Scan, but decide',
      p: ['An **SCA** scanner (Trivy, Grype, OWASP Dependency-Check, Snyk, Dependabot) compares your libraries with databases of known holes (**CVE**). The result is often a list with 200 entries, and after two weeks no one reads it. So sort: is the hole **actively exploited** (KEV catalogue)? How probable is it (EPSS)? Is the code **reachable** at all? Only then the severity number.',
          'Set rules with deadlines: critical and reachable in days, high in weeks, the rest with the normal update. Exceptions are documented with a reason and an **expiry date** (VEX is the format for this). The best medicine is boring: small, frequent updates with Renovate or Dependabot, so that an urgent one is only a small step. And scan **what is running** each night too: new holes appear in old images.'],
      table: [['Finding', 'Deadline (example)'], ['actively exploited, reachable', '24–72 hours'], ['critical, reachable', '7 days'], ['high', '30 days'], ['not reachable', 'normal update, documented'], ['no fix available', 'mitigate, review every 30 days']],
      c: ['key', 'Exploited and reachable beats a high number.'], on: ['lib', 'reg'], note: 'KEV > EPSS + reachability > CVSS', m: ['200 findings', 'sort by risk', 'fix from the top'] },
    { tag: 'CONCEPT', n: 'SBOM', h: 'SBOM: the list of ingredients',
      p: ['A **Software Bill of Materials** lists all components of an artifact with name, version, licence and hash, machine-readable as **CycloneDX** or **SPDX**. Each part has a clear name, the package URL: `pkg:maven/org.example/lib@1.2.3`. In Maven the CycloneDX plugin creates it during the build; Spring Boot packs it into the jar and shows it under `/actuator/sbom`.',
          'The benefit shows on the day when the next Log4Shell is reported. Without a list all teams search for days. With SBOMs in one place it is a query: “which running versions contain X below 2.17?”, answered in a minute. Customers and laws, such as the EU’s Cyber Resilience Act, demand it more and more as well. An SBOM that nobody can query is only a file.'],
      c: ['key', 'The question “are we affected?” must take minutes.'], on: ['ci', 'reg'], o: { mem: { l: 'SBOM', c: ['pkg:maven/…/log4j-core@2.14.1', 'hash', 'licence'], hl: [0] } }, note: 'mvn package → target/classes/META-INF/sbom/application.cdx.json', m: ['are we affected?', 'query the SBOMs', 'ask all teams'], v: 'Spring Boot since 3.3' },
    { tag: 'CONCEPT', n: 'Signing', h: 'Signing: does this image come from us?',
      p: ['The registry says what is **called** `shop:2.4`, not who built it. With a **signature** over the digest the pipeline proves the origin. **Sigstore** makes it simple: `cosign sign` without a permanent key: the pipeline identifies itself by OIDC, receives a certificate for ten minutes, and the signature is recorded in a public transparency log.',
          'A signature that nobody checks is decoration. So an admission controller in the cluster (Kyverno, Sigstore policy controller) refuses images that were not signed by **our** workflow in **our** repository. The check is on the digest and not on the tag, since a tag can be moved. The code tab shows the principle with Ed25519.'],
      c: ['warn', 'Signed but not checked = not signed.'], on: ['ci', 'reg', 'prod'], f: [['ci', 'reg', 'good', 'signature'], ['reg', 'prod', 'good', 'check']], note: 'cosign verify --certificate-identity … --certificate-oidc-issuer …', m: ['who built it?', 'signature + check', 'the tag'] },
    { tag: 'CONCEPT', n: 'Provenance', h: 'Provenance and SLSA: how was it built?',
      p: ['A signature says who, a **provenance** says how: from which commit, with which workflow, on which builder, from which inputs. It is a signed statement (attestation) next to the image. If someone builds on a laptop and pushes, there is no provenance, and the cluster refuses.',
          '**SLSA** arranges this in levels. Level 1: provenance exists. Level 2: signed by a hosted build platform. Level 3: the build is isolated, and even somebody with rights in the project cannot forge the provenance. GitHub and GitLab bring you to level 2 or 3 with a few lines. A **reproducible build** is the strongest check: two independent builds give the same hash; in Maven a fixed `project.build.outputTimestamp` helps.'],
      table: [['SLSA build', 'Demands'], ['1', 'provenance exists'], ['2', 'signed, hosted platform'], ['3', 'isolated, not forgeable']],
      c: ['key', 'Signature: who. Provenance: from what and how.'], on: ['ci', 'reg'], note: 'image digest ← commit 3f9c1ab ← workflow release.yml', m: ['built how?', 'signed provenance', 'trust'], v: 'SLSA 1.x' },
    { tag: 'CONCEPT', n: 'Pipeline', h: 'The pipeline is a production system',
      p: ['It reads the code, knows the keys, and writes into the registry. Whoever controls it needs no hole in your application. So: minimal rights for each job (`permissions: contents: read`), external actions fixed to the **commit SHA** and not to a tag, short-lived access by OIDC, separate runners for foreign pull requests, and those without secrets.',
          'The build itself runs foreign code too: Maven plugins, annotation processors, tests of dependencies. So separate: the job that builds and tests has no keys; a second one, which only signs and pushes, gets them. Changes to the workflow files need a review by a second person, as do changes to the code.'],
      c: ['warn', 'A tag of an action can be moved, a SHA cannot.'], on: ['ci'], bad: ['lib'], o: { mem: { l: 'JOBS', c: ['build + test: no secrets', 'sign + push: OIDC'], hl: [0] } }, note: 'uses: actions/checkout@<40-digit SHA>  # v7', m: ['who has the keys?', 'only the last job', 'every step'] },
    { tag: 'CONCEPT', n: 'Rotation', h: 'Rotation without an outage',
      p: ['A password that cannot be changed without a night shift is not changed. The pattern is the same everywhere: **two are valid at the same time**. For databases there are two users, blue and green: change the password of the unused one, let the application switch, then change the other. For signing keys: publish the new public key first, then sign with it, and remove the old one after the longest token has expired.',
          'The application must be able to take it over. Mounted files change while it is running; so the connection pool reads the credentials anew (`HikariConfigMXBean`, or a `DataSource` that fetches them), or a rolling restart does it. Practise it as a routine every quarter; in an emergency, when a key has leaked, the same procedure is then ten minutes and not an adventure.'],
      c: ['key', 'Rotation = overlap: new valid, switch, old invalid.'], on: ['prod'], o: { mem: { l: 'OVERLAP', c: ['A valid', 'A + B valid', 'B in use', 'A revoked'], hl: [1] } }, note: 'publish → use → wait → remove', m: ['change a key?', 'two at once', 'at night, with a stop'] },
    { tag: 'CASE', n: 'Case', h: 'Case: a Friday with Log4Shell',
      p: ['In December 2021 it became known that Log4j evaluates text in messages: `${jndi:ldap://…}` in a user name was enough to run foreign code. Nearly every Java company was affected, frequently by a transitive dependency nobody knew about. Two teams in the same company experience it differently.',
          'Team A has an SBOM for every image and an automatic update. Query: eleven services, four reachable from outside. A BOM version is raised, the pipelines run, after five hours everything is delivered. Team B searches by hand in 60 repositories, finds the old jar in a fat jar on the third day, and in a forgotten batch server on the ninth. Neither team made a mistake in the code. The difference was the list, and the practice of delivering quickly.'],
      c: ['key', 'You cannot prevent the hole. You can prepare the reaction.'], on: ['lib', 'reg', 'prod'], o: { mem: { l: 'UNTIL FIXED', c: ['team A: 5 hours', 'team B: 9 days'], hl: [0] } }, note: 'CVE-2021-44228, CVSS 10.0', m: ['are we affected?', 'SBOM query', 'search 60 repos'] },
    { tag: 'CONCEPT', n: 'Start', h: 'Where do you begin?',
      p: ['Not with SLSA 3. In this order, each step has a benefit of its own: 1. secret scanner in the pre-commit and in the pipeline, push protection. 2. Dependabot or Renovate with grouped, small updates. 3. SCA scan with rules for exploited and reachable holes. 4. SBOM per image, collected centrally. 5. Fix actions to SHAs, limit rights, OIDC. 6. Sign and **check** at the cluster’s door.',
          'The first three take a day, the rest a few weeks. Measure two numbers: how long does it take until the question “are we affected?” is answered, and how long until a fix is in production everywhere. They say more than the number of open findings.'],
      c: ['tip', 'Two numbers: time until the answer, time until the fix.'], on: ['dev', 'ci', 'prod'], note: '1 secrets → 2 updates → 3 scan → 4 SBOM → 5 pipeline → 6 signature', m: ['what first?', 'secret scanner', 'SLSA 3'] },
    { tag: 'RECAP', n: 'Overview', h: 'What you take along',
      p: ['Secrets: identity before short-lived before stored; after a leak revoke first. Dependencies: few, fixed, updated often, from one controlled source. Knowledge: an SBOM that can be queried. Trust: signature and provenance, checked at the door. And the pipeline is protected like production.',
          'For an interview: explain Log4Shell in two sentences and say how you would find out in ten minutes whether you are affected. Then the difference: a **checksum** proves that a file arrived unchanged, a **signature** proves who made it, a **provenance** proves how.'],
      table: [['Danger', 'Answer'], ['key in Git', 'revoke, scanner, push protection'], ['known hole', 'SCA + deadlines + updates'], ['unknown component', 'SBOM'], ['typosquatting, confusion', 'internal repository, fixed versions'], ['swapped image', 'signature on the digest, admission'], ['hacked action', 'SHA, minimal rights, OIDC']],
      c: ['key', 'Checksum: unchanged. Signature: by whom. Provenance: how.'], on: ['dev', 'lib', 'ci', 'reg', 'prod'], note: 'know → limit → update → prove', m: ['is it safe?', 'know and prove', 'hope'] },
  ],
  code: { title: 'JAVA', name: 'SecretScanner.java', noviz: true, src: `import java.util.*;
import java.util.regex.*;

public class SecretScanner {
    record Finding(int line, String rule, String shown) { }

    static final Map<String, Pattern> RULES = new LinkedHashMap<>();
    static {
        RULES.put("aws-key", Pattern.compile("\\\\bAKIA[0-9A-Z]{16}\\\\b"));
        RULES.put("private-key", Pattern.compile("-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----"));
        RULES.put("url-password", Pattern.compile("://[^\\\\s:/@]+:([^\\\\s:/@]+)@"));
    }
    static final Pattern ASSIGNED = Pattern.compile("(?i)(password|secret|token|api[_-]?key)\\\\s*[:=]\\\\s*[\\"']?([^\\\\s\\"']{8,})");

    // Bits per character: random text is near 4 to 6, words are lower.
    static double entropy(String s) {
        Map<Character, Integer> count = new HashMap<>();
        for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
        double h = 0;
        for (int n : count.values()) { double p = (double) n / s.length(); h -= p * Math.log(p) / Math.log(2); }
        return h;
    }
    static String mask(String s) { return s.substring(0, Math.min(4, s.length())) + "***"; }     // never print it in full

    static List<Finding> scan(String text) {
        List<Finding> out = new ArrayList<>();
        String[] lines = text.split("\\n");
        for (int i = 0; i < lines.length; i++) {
            if (lines[i].contains("scanner:ignore")) continue;
            boolean found = false;
            for (var rule : RULES.entrySet()) {
                Matcher m = rule.getValue().matcher(lines[i]);
                if (m.find()) { out.add(new Finding(i + 1, rule.getKey(), mask(m.groupCount() > 0 ? m.group(1) : m.group()))); found = true; }
            }
            Matcher m = ASSIGNED.matcher(lines[i]);
            if (!found && m.find() && !m.group(2).startsWith("\${") && entropy(m.group(2)) > 3.3)
                out.add(new Finding(i + 1, "entropy " + String.format(Locale.ROOT, "%.1f", entropy(m.group(2))), mask(m.group(2))));
        }
        return out;
    }

    public static void main(String[] args) {
        String fakeKey = "AKIA" + "ABCDEFGHIJKLMNOP";                     // put together, so that real scanners stay calm
        String file = String.join("\\n",
            "server.port: 8080",
            "aws.id: " + fakeKey,
            "db.url: postgres://shop:" + "hunter2hunter2" + "@db/shop",
            "db.password: \${DB_PASSWORD}",
            "api_key = 'q7Zp2LxV9tRb4KwS'",
            "password: changeme",
            "test.token: 9fK2mQ8xWv3LpZ7r   # scanner:ignore (only in the test)");
        List<Finding> findings = scan(file);
        findings.forEach(System.out::println);
        System.out.println("exit " + (findings.isEmpty() ? 0 : 1));
        System.out.printf(Locale.ROOT, "entropy: changeme %.2f, q7Zp2LxV9tRb4KwS %.2f%n", entropy("changeme"), entropy("q7Zp2LxV9tRb4KwS"));
    }
}`, out: `Finding[line=2, rule=aws-key, shown=AKIA***]
Finding[line=3, rule=url-password, shown=hunt***]
Finding[line=5, rule=entropy 4.0, shown=q7Zp***]
exit 1
entropy: changeme 2.75, q7Zp2LxV9tRb4KwS 4.00`, note: 'Patterns plus entropy. The reference `${DB_PASSWORD}` is all right, `changeme` slips through because it looks like a word: scanners are a net, not a wall. The finding is masked, or else the secret would be in the build log.' },
  codes: [
    { title: 'JAVA', name: 'SupplyChain.java', noviz: true, src: `import java.security.*;
import java.util.*;
import java.util.stream.*;
import static java.nio.charset.StandardCharsets.UTF_8;

public class SupplyChain {
    record Component(String name, String version) {
        String purl() { return "pkg:maven/" + name + "@" + version; }
    }
    record Artifact(String name, String digest, List<Component> sbom) { }
    record Attestation(String digest, String repo, String workflow, byte[] signature) {
        byte[] signed() { return (digest + "|" + repo + "|" + workflow).getBytes(UTF_8); }
    }

    static String sha256(String content) throws GeneralSecurityException {
        return "sha256:" + HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(content.getBytes(UTF_8))).substring(0, 12);
    }

    // Compare versions by number: 2.9 < 2.17
    static int compare(String a, String b) {
        int[] x = parts(a), y = parts(b);
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int c = Integer.compare(i < x.length ? x[i] : 0, i < y.length ? y[i] : 0);
            if (c != 0) return c;
        }
        return 0;
    }
    static int[] parts(String v) { return Stream.of(v.split("\\\\.")).mapToInt(Integer::parseInt).toArray(); }

    static List<String> affected(List<Artifact> all, String name, String fixedIn) {
        return all.stream().flatMap(a -> a.sbom().stream()
                .filter(c -> c.name().equals(name) && compare(c.version(), fixedIn) < 0)
                .map(c -> a.name() + " (" + c.purl() + ")")).toList();
    }

    static Attestation attest(PrivateKey key, String digest, String repo, String workflow) throws GeneralSecurityException {
        var raw = new Attestation(digest, repo, workflow, null);
        Signature s = Signature.getInstance("Ed25519");
        s.initSign(key); s.update(raw.signed());
        return new Attestation(digest, repo, workflow, s.sign());
    }

    // The cluster's door: signature right, for precisely this digest, and built by our workflow?
    static String admit(PublicKey key, String digest, Attestation a) throws GeneralSecurityException {
        if (a == null) return "refused: no provenance";
        Signature s = Signature.getInstance("Ed25519");
        s.initVerify(key); s.update(a.signed());
        if (!s.verify(a.signature())) return "refused: signature wrong";
        if (!a.digest().equals(digest)) return "refused: signature belongs to another image";
        if (!a.repo().equals("shop/api") || !a.workflow().equals("release.yml")) return "refused: built by " + a.repo() + "/" + a.workflow();
        return "admitted";
    }

    public static void main(String[] args) throws Exception {
        String log4j = "org.apache.logging.log4j/log4j-core";
        var all = List.of(
            new Artifact("shop", sha256("shop"), List.of(new Component(log4j, "2.14.1"), new Component("com.h2database/h2", "2.4.240"))),
            new Artifact("report", sha256("report"), List.of(new Component(log4j, "2.9.0"))),
            new Artifact("mail", sha256("mail"), List.of(new Component(log4j, "2.17.1"))));
        System.out.println("affected: " + affected(all, log4j, "2.17.1"));
        System.out.println("as text: 2.9.0 < 2.17.1 is " + ("2.9.0".compareTo("2.17.1") < 0) + ", as numbers " + (compare("2.9.0", "2.17.1") < 0));

        KeyPair ci = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        String digest = all.get(0).digest();
        Attestation good = attest(ci.getPrivate(), digest, "shop/api", "release.yml");
        System.out.println(admit(ci.getPublic(), digest, good));
        System.out.println(admit(ci.getPublic(), sha256("shop, manipulated"), good));
        System.out.println(admit(ci.getPublic(), digest, new Attestation(digest, "shop/api", "release.yml", new byte[64])));
        System.out.println(admit(ci.getPublic(), digest, attest(ci.getPrivate(), digest, "shop/api", "test.yml")));
        System.out.println(admit(ci.getPublic(), digest, null));
    }
}`, out: `affected: [shop (pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1), report (pkg:maven/org.apache.logging.log4j/log4j-core@2.9.0)]
as text: 2.9.0 < 2.17.1 is false, as numbers true
admitted
refused: signature belongs to another image
refused: signature wrong
refused: built by shop/api/test.yml
refused: no provenance`, note: 'Above, the question of the Log4Shell day as a query over SBOMs; compared as text, 2.9.0 would have been overlooked. Below, an admission check with a signed provenance.' },
    { title: 'YAML', name: 'release.yml', src: `name: release
on: { push: { tags: [ "v*" ] } }
permissions: { contents: read }                 # everything else only where needed

jobs:
  build:                                        # runs foreign code (plugins, tests): no secrets
    runs-on: ubuntu-latest
    outputs: { digest: "\${{ steps.push.outputs.digest }}" }
    permissions: { contents: read, packages: write }
    steps:
      - uses: actions/checkout@<commit SHA>     # fix to the SHA, not to the tag
      - run: ./mvnw -B verify                   # creates the CycloneDX SBOM as well
      - run: trivy fs --exit-code 1 --severity CRITICAL --ignore-unfixed .
      - id: push
        run: ./push-image.sh                    # writes digest=sha256:... to $GITHUB_OUTPUT

  sign:
    needs: build
    runs-on: ubuntu-latest
    permissions: { id-token: write, packages: write }        # OIDC instead of a stored key
    steps:
      - run: cosign sign --yes ghcr.io/example/shop@\${{ needs.build.outputs.digest }}
      - run: >
          cosign verify ghcr.io/example/shop@\${{ needs.build.outputs.digest }}
          --certificate-identity-regexp '^https://github.com/example/shop/.github/workflows/release.yml@refs/tags/v'
          --certificate-oidc-issuer https://token.actions.githubusercontent.com`, note: 'Signed is the digest and not the tag. The check names workflow and issuer: a valid signature by just anyone is worth nothing. `<commit SHA>` stands for the 40-digit commit of the action.' },
  ],
  quiz: [
    ['An API key was pushed to a public repository two minutes ago. What first?', ['Delete the commit', 'Make the repository private', 'Revoke the key', 'Inform the team at the next meeting'], 2, 'It must be regarded as known. Everything else comes afterwards.'],
    ['What does an SBOM help with above all?', ['Quickly answering which versions contain an affected library', 'Encrypting the image', 'Speeding up the build', 'Replacing tests'], 0, 'Provided that the SBOMs can be searched in one place.'],
    ['What does a signature on an image achieve if nobody checks it?', ['Protection against known holes', 'Nothing', 'Faster downloads', 'Encryption'], 1, 'The check at the door, for example by an admission controller, belongs to it.'],
  ],
  cheat: ['Identity > short-lived > secret store > variable > never in Git', 'Leaked: revoke → logs → clean up → scanner', 'Fix versions, one internal repository, few dependencies', 'Prioritise: exploited (KEV) and reachable before CVSS', 'SBOM (CycloneDX, SPDX) with purl, centrally searchable', 'Sign the digest and check at admission', 'Actions to the SHA, minimal rights, OIDC, jobs separated', 'Checksum: unchanged · signature: who · provenance: how'],
}),
'threat-modelling': lesson({
  min: 23,
  learn: ['Find threats before the code is written', 'Draw data flows and trust boundaries', 'Go through STRIDE systematically', 'Implement RBAC and ABAC properly', 'Explain Zero Trust without buzzwords', 'Build an audit trail that proves something'],
  met: ['Question', 'Method', 'Trap'],
  boxes: [['out', 'Outside', 'user', 'user, attacker'], ['edge', 'Boundary', 'shield', 'check here'], ['svc', 'Service', 'gear', 'decides'], ['store', 'Data', 'db', 'what is it about?'], ['log', 'Audit', 'doc', 'who did what']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'MODEL', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Four questions', h: 'Threat modelling is four questions',
      p: ['A scanner finds mistakes in the code. It does not find that an entire check is missing in the **design**: that the refund has no limit, or that support can see all patient data. Such things are found by thinking before building. **Threat modelling** is the name for that, and it consists of four questions: What are we building? What can go wrong? What do we do about it? Was that good enough?',
          'It does not need a specialist or a tool. One hour, a whiteboard, two developers, somebody from the business and somebody who asks uncomfortable questions. The best moment is when the sketch exists and changes still cost nothing. Afterwards briefly again with each change that brings a new interface, new data or a new role.'],
      c: ['key', 'What are we building, what goes wrong, what do we do, was it enough?'], on: ['out', 'edge', 'svc', 'store'], note: '60 minutes · whiteboard · 4 people', m: ['how to begin?', '4 questions', 'buy a tool'] },
    { tag: 'CONCEPT', n: 'Data flow', h: 'Draw: data flows and trust boundaries',
      p: ['Take boxes for processes, a cylinder for stores, arrows for data. Then draw the **trust boundaries** as dashed lines: everywhere data pass from a less trusted area into a more trusted one. Internet → gateway, service → service of another team, application → database, pipeline → production.',
          'Every arrow crossing a boundary is a place where something is checked: who is it, may they, is the content all right? Threats collect at these places, and so you concentrate there. Also mark what is **valuable**: money, personal data, keys, reputation. An attacker does not come for your architecture but for that.'],
      c: ['tip', 'Look at the arrows that cross a dashed line.'], on: ['out', 'edge', 'svc', 'store'], f: [['out', 'edge', 'bad', 'untrusted'], ['edge', 'svc'], ['svc', 'store']], o: { mem: { l: 'BOUNDARIES', c: ['internet | gateway', 'service | partner', 'pipeline | production'], hl: [0] } }, note: '┆ trust boundary: authenticate, authorise, validate', m: ['where to look?', 'at the boundaries', 'everywhere equally'] },
    { tag: 'CONCEPT', n: 'STRIDE', h: 'STRIDE: six kinds of threats',
      p: ['So that you do not forget anything, go through six letters for each element. **S**poofing: somebody pretends to be another. **T**ampering: data are changed. **R**epudiation: somebody denies, and you cannot prove it. **I**nformation disclosure: data get out. **D**enial of service: it stands still. **E**levation of privilege: somebody gets more rights.',
          'Each letter is the violation of a property, and with that the counter-measure is already half found. It is a memory aid and not a form: ask with every arrow “how would I do this?”. Write down each threat as a sentence with a consequence: “a customer changes the ID in the URL and sees somebody else’s invoice” can be tested, “insufficient security” cannot.'],
      table: [['Letter', 'Violates', 'Typical answer'], ['Spoofing', 'authenticity', 'login, mTLS, signature'], ['Tampering', 'integrity', 'HMAC, constraints, TLS'], ['Repudiation', 'provability', 'audit trail'], ['Information disclosure', 'confidentiality', 'authorization, encryption'], ['Denial of service', 'availability', 'limits, timeouts'], ['Elevation of privilege', 'authorization', 'least privilege, deny by default']],
      c: ['key', 'A threat is a sentence: who does what, and what follows.'], on: ['edge', 'svc'], note: 'S T R I D E', m: ['forgotten anything?', '6 letters', 'gut feeling'] },
    { tag: 'CONCEPT', n: 'Rate', h: 'Rate and decide: not everything is dealt with',
      p: ['With twenty threats you need an order. Two estimates are enough: how **probable** is it (does it need a login, special knowledge, is it worthwhile), and how great is the **damage** (money, people, law, reputation)? High × high is done now. Exact points are pretended precision; the conversation about them is the benefit.',
          'Then there are four answers. **Reduce**: build a measure. **Avoid**: leave the function out or do not store the data at all. **Transfer**: leave payment to a provider. **Accept**: consciously, by somebody who may do so, with a date. What is not allowed is the fifth: not deciding. Each measure becomes a ticket, and to each belongs a **test** which attempts the attack.'],
      table: [['Answer', 'Example'], ['reduce', 'limit of 100 € without a second approval'], ['avoid', 'do not store the date of birth'], ['transfer', 'card data at the payment provider'], ['accept', 'signed, with a date for review']],
      c: ['key', 'Data you do not have cannot be stolen.'], on: ['svc', 'store'], o: { mem: { l: 'RISK = P × DAMAGE', c: ['foreign invoice: 3 × 3', 'refund: 2 × 3', 'slow report: 2 × 1'], hl: [0] } }, note: 'threat → decision → ticket → test', m: ['20 threats', 'order, decide', 'do everything'] },
    { tag: 'CONCEPT', n: 'RBAC', h: 'RBAC: rights by role',
      p: ['**Role-based access control**: users have roles, roles have permissions. In the code check the **permission** (`invoice:refund`) and not the role (`ADMIN`); then the distribution can be changed without touching the code. It is simple, easy to check, and enough for many applications.',
          'It fails at the word “own”. “Employees see the invoices **of their branch**” cannot be said by a role, except with one role per branch, and after two years there are 400 roles which nobody understands (**role explosion**). Also watch out for separation of duties: whoever creates a payment may not approve it. For that you need more than a role.'],
      c: ['tip', 'Ask for the permission in the code, not for the role.'], on: ['svc'], o: { mem: { l: 'ROLES', c: ['support → invoice:read', 'finance → invoice:refund', 'BRANCH_17_READER …?'], hl: [2] } }, note: '@PreAuthorize("hasAuthority(\'invoice:refund\')")', m: ['who may do this?', 'permission by role', 'if (isAdmin)'], hub: [['rest', 'authorization']] },
    { tag: 'CONCEPT', n: 'ABAC', h: 'ABAC and relationships: when the role is not enough',
      p: ['**Attribute-based access control** decides by attributes of the subject, the object, the action and the environment: “may refund if the branch is the same, the amount is below the limit, the person has not created it themselves, and it is working time”. The rules are in one place, as code or in an engine such as **OPA** or **Cedar**, and are tested like code.',
          'A third model decides by **relationships** (ReBAC, known from Google Zanzibar; tools are OpenFGA and SpiceDB): “may read, since they are in a team to which the folder belongs”. It fits documents and sharing. In practice you mix: RBAC for the coarse, attributes for the fine. The code tab has a small engine with **deny by default** and **deny beats allow**.'],
      table: [['Model', 'Decides by', 'Suits'], ['RBAC', 'role', 'few, stable groups'], ['ABAC', 'attributes', 'branch, amount, time'], ['ReBAC', 'relationships', 'sharing, folders, teams']],
      c: ['key', 'No rule fits → no. A prohibition beats every permission.'], on: ['svc', 'store'], note: 'subject.branch == invoice.branch && amount <= limit', m: ['“only their own”?', 'attributes', '400 roles'] },
    { tag: 'CONCEPT', n: 'Where', h: 'Where is it checked?',
      p: ['The gateway checks whether somebody is logged in and perhaps the coarse role. The decision about **this object** can only be made by the service that knows it. So check in the service, at the method, and with the owner in the query. The interface that hides a button is comfort and not security.',
          'If the decision is in one place (policy decision point) and it is enforced in many places (policy enforcement points), rules stay consistent. Forgetting is the most common error, thus a test that goes through **all** endpoints and fails if one has no rule. And beware the **confused deputy**: a service with many rights acts on behalf of a user with few; so pass on the user’s identity, not only that of the service.'],
      c: ['warn', 'A hidden button is no authorization.'], on: ['edge', 'svc'], f: [['edge', 'svc', 'good', 'who + role'], ['svc', 'store', 'good', 'only own ones']], note: 'gateway: who?   ·   service: may they do this with THIS object?', m: ['check where?', 'in the service, on the object', 'in the frontend'] },
    { tag: 'CONCEPT', n: 'Zero Trust', h: 'Zero Trust: the network is not proof',
      p: ['Formerly: outside dangerous, inside trusted. Whoever got in once, for instance by a hacked laptop, could move freely. **Zero Trust** deletes the word “inside”: every request is authenticated and authorised, wherever it comes from, with the least rights and as short as possible. The assumption is that somebody is already inside.',
          'In practice that means: services identify themselves to each other by mTLS or tokens (a service mesh can do it without code), network policies only allow known connections, tokens are valid for minutes and only for one recipient (`aud`), administrator rights are granted for an hour on request. It is a direction and not a product that you buy, and you begin with the most valuable data.'],
      c: ['key', '“It comes from the internal network” is not a permission.'], on: ['edge', 'svc', 'store'], o: { mem: { l: 'EACH CALL', c: ['who? mTLS / token', 'may they? policy', 'log'], hl: [0, 1, 2] } }, note: 'never trust, always verify, assume breach', m: ['internal call?', 'check like any other', 'let through'] },
    { tag: 'CONCEPT', n: 'Audit', h: 'An audit trail is not a log',
      p: ['A log helps with finding errors, may have gaps, and is deleted after weeks. An **audit trail** answers later: **who** did **what** to **which object**, **when**, from where, and with which result, refused attempts too. It is complete, structured, kept for a long time, and nobody can change it, administrators neither.',
          'Write it in the same transaction as the change (or through the outbox); otherwise there are changes without a trace. Store the ID and what has changed, but no passwords and as little personal data as possible. Note both identities if support acts on behalf of a customer. And reading sensitive data is an event as well: in a hospital the question is usually who **looked**.'],
      table: [['', 'Log', 'Audit trail'], ['purpose', 'find errors', 'prove'], ['gaps', 'acceptable', 'not acceptable'], ['kept', 'days to weeks', 'months to years'], ['changeable', 'does not matter', 'must be noticed']],
      c: ['key', 'Who, what, which object, when, from where, result.'], on: ['log', 'svc'], f: [['svc', 'log', 'good', 'same transaction']], note: '{actor, onBehalfOf, action, object, result, time, traceId}', m: ['who was it?', 'audit trail', 'grep the log'] },
    { tag: 'CONCEPT', n: 'Tamper-proof', h: 'Make changes noticeable: a chain of hashes',
      p: ['Whoever has rights in the database can also change the audit table. A **hash chain** makes this visible: each entry contains the hash of its predecessor. If you change number 5, then its hash no longer matches the one in 6, and so on to the end. The code tab shows it, including the attack that remains: whoever recalculates **everything** or cuts off the end goes unnoticed.',
          'So the last hash must regularly go to a place that the same person cannot reach: a different account, a storage with a write lock (WORM, such as S3 Object Lock), a signature with a time stamp. Also restrict the rights: the application may only `INSERT`, not `UPDATE` or `DELETE`. This is a well-known pattern; a blockchain is not needed.'],
      c: ['tip', 'Chain + anchor outside. Without the anchor the end can be cut off.'], on: ['log'], bad: ['out'], o: { mem: { l: 'CHAIN', c: ['#1 h1', '#2 h1→h2', '#3 h2→h3', 'anchor: h3 outside'], hl: [3] } }, note: 'h(n) = SHA-256( h(n−1) | entry n )', m: ['changed?', 'chain + anchor', 'trust the admin'] },
    { tag: 'CONCEPT', n: 'Abuse', h: 'Abuse of correct functions',
      p: ['Many attacks do not use a hole but the function as it is built. Vouchers for new customers with a thousand new accounts. A password reset that reveals who is a customer. A booking system in which somebody blocks all seats without paying. The code does what was ordered; the order was naive.',
          'So write an **abuse case** for each important user story: “As a fraudster I want…”. Someone from support or finance is worth gold here, as they know the tricks. Measures are often business rules rather than technology: a limit per day, a waiting period before paying out to a new account, a second approval, a seat reservation that expires.'],
      c: ['key', 'For each user story one abuse story.'], on: ['out', 'svc'], bad: ['out'], note: '“As a fraudster I want to redeem 1,000 welcome vouchers.”', m: ['no hole, still damage?', 'abuse cases', 'only a pen test'] },
    { tag: 'CASE', n: 'Case', h: 'Case: one hour for “refunds in the app”',
      p: ['Planned: support clicks “refund”, the money goes back. Four people, one sketch, 60 minutes. Eleven threats come out, among them: an agent refunds their own order (E); a double click pays twice (T); nobody can say later who approved 4,000 € (R); the ID of the order can be exchanged for that of another branch (I); a hacked support account pays out all night (E, D).',
          'Decisions: permission `refund:create`, same branch, not one’s own orders; above 100 € a second person; idempotency key; daily limit per agent with an alert; audit entry in the same transaction. Accepted: a refund that is too low, since the customer will get in touch. Two days more work. Four months later the daily limit reports a stolen account after 300 € instead of after the weekend.'],
      c: ['key', 'One hour of thinking, two days of work, one weekend of damage avoided.'], on: ['out', 'edge', 'svc', 'store', 'log'], o: { mem: { l: '11 THREATS', c: ['8 reduced', '1 avoided', '2 accepted'], hl: [0] } }, note: 'refund:create ∧ same branch ∧ not own ∧ (≤ 100 € ∨ second person)', m: ['what did it bring?', '5 rules in the design', 'later in the pen test'] },
    { tag: 'RECAP', n: 'Overview', h: 'What you take along',
      p: ['Draw the data flow, mark the boundaries, go through STRIDE, decide, write tests, repeat when something changes. Rights: permission instead of role in the code, attributes for “own”, closed by default, checked in the service. Trust: proven by identity, not by the network. And an audit trail that shows it if somebody changes it.',
          'For the interview question “how would you secure this system?” this is the perfect structure: ask what is valuable and who the attackers are, sketch the boundaries, name one threat and one measure per STRIDE letter, and say what you would do first. That convinces more than a list of products.'],
      table: [['Step', 'Result'], ['sketch', 'data flow with boundaries'], ['STRIDE', 'sentences with consequences'], ['rate', 'order'], ['decide', 'reduce, avoid, transfer, accept'], ['implement', 'ticket + attack test'], ['repeat', 'with new interface, data, role']],
      c: ['key', 'Thinking like an attacker is a skill, not a talent.'], on: ['out', 'edge', 'svc', 'store', 'log'], note: 'sketch → STRIDE → decide → test → repeat', m: ['secure the system?', 'value, boundaries, STRIDE', 'list products'], hub: [['sys', 'security-at-scale']] },
  ],
  code: { title: 'JAVA', name: 'PolicyEngine.java', noviz: true, src: `import java.util.*;
import java.util.function.*;

public class PolicyEngine {
    record User(String name, String branch, Set<String> roles) { }
    record Refund(String customer, String branch, int cents, String createdBy) { }
    record Request(User user, String action, Refund refund, int hour) { }
    record Rule(String name, boolean allow, Predicate<Request> applies) { }
    record Decision(boolean allowed, String reason) { }

    static final Map<String, Set<String>> PERMISSIONS = Map.of(          // RBAC: role -> permissions
        "support", Set.of("refund:create", "refund:read"),
        "finance", Set.of("refund:approve", "refund:read"));

    static final List<Rule> RULES = List.of(                             // ABAC: attributes
        new Rule("role has the permission, same branch", true, r -> has(r) && r.user().branch().equals(r.refund().branch())),
        new Rule("finance reads all branches", true, r -> has(r) && r.user().roles().contains("finance") && r.action().equals("refund:read")),
        new Rule("not for oneself", false, r -> r.user().name().equals(r.refund().customer())),
        new Rule("four eyes", false, r -> r.action().equals("refund:approve") && r.user().name().equals(r.refund().createdBy())),
        new Rule("above 100 EUR only 8 to 18 h", false, r -> !r.action().equals("refund:read") && r.refund().cents() > 10_000 && (r.hour() < 8 || r.hour() >= 18)));

    static boolean has(Request r) {
        return r.user().roles().stream().anyMatch(x -> PERMISSIONS.getOrDefault(x, Set.of()).contains(r.action()));
    }

    // A prohibition beats every permission; if nothing fits, the answer is no; an error is a no as well.
    static Decision decide(Request r) {
        String allowed = null;
        try {
            for (Rule rule : RULES) {
                if (!rule.applies().test(r)) continue;
                if (!rule.allow()) return new Decision(false, rule.name());
                if (allowed == null) allowed = rule.name();
            }
        } catch (RuntimeException e) { return new Decision(false, "error in the check"); }
        return allowed == null ? new Decision(false, "no rule permits it") : new Decision(true, allowed);
    }

    static void ask(User u, String action, Refund r, int hour) {
        Decision d = decide(new Request(u, action, r, hour));
        System.out.printf("%-5s %-14s %-6s %s%n", u.name(), action, d.allowed() ? "yes" : "NO", d.reason());
    }

    public static void main(String[] args) {
        User sam = new User("sam", "north", Set.of("support")), fay = new User("fay", "north", Set.of("finance", "support"));
        Refund small = new Refund("kim", "north", 2_000, "sam"), large = new Refund("kim", "north", 40_000, "sam");
        ask(sam, "refund:create", small, 22);
        ask(sam, "refund:approve", small, 10);
        ask(sam, "refund:create", new Refund("kim", "south", 2_000, "sam"), 10);
        ask(sam, "refund:create", new Refund("sam", "north", 2_000, "sam"), 10);
        ask(sam, "refund:create", large, 22);
        ask(fay, "refund:approve", large, 10);
        ask(fay, "refund:approve", new Refund("kim", "north", 500, "fay"), 10);
        ask(fay, "refund:read", new Refund("kim", "south", 500, "sam"), 10);
        ask(sam, "refund:delete", small, 10);
        ask(sam, "refund:create", null, 10);
    }
}`, out: `sam   refund:create  yes    role has the permission, same branch
sam   refund:approve NO     four eyes
sam   refund:create  NO     no rule permits it
sam   refund:create  NO     not for oneself
sam   refund:create  NO     above 100 EUR only 8 to 18 h
fay   refund:approve yes    role has the permission, same branch
fay   refund:approve NO     four eyes
fay   refund:read    yes    finance reads all branches
sam   refund:delete  NO     no rule permits it
sam   refund:create  NO     error in the check`, note: 'RBAC for the coarse, attributes for the fine, deny by default. Every decision has a reason, which goes into the audit trail.' },
  codes: [
    { title: 'JAVA', name: 'AuditTrail.java', noviz: true, src: `import java.security.*;
import java.util.*;
import static java.nio.charset.StandardCharsets.UTF_8;

public class AuditTrail {
    record Entry(int no, String actor, String action, String object, String result, String previous, String hash) {
        static Entry of(int no, String actor, String action, String object, String result, String previous) {
            // Length in front of each field: "ab"+"c" and "a"+"bc" must not give the same hash
            StringBuilder s = new StringBuilder();
            for (String f : List.of("" + no, actor, action, object, result, previous)) s.append(f.length()).append(':').append(f);
            return new Entry(no, actor, action, object, result, previous, sha256(s.toString()));
        }
        boolean intact() { return of(no, actor, action, object, result, previous).hash().equals(hash); }
    }
    static String sha256(String s) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(UTF_8))); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }

    final List<Entry> entries = new ArrayList<>();                       // in the database: only INSERT allowed
    void add(String actor, String action, String object, String result) {
        String previous = entries.isEmpty() ? "" : entries.getLast().hash();
        entries.add(Entry.of(entries.size() + 1, actor, action, object, result, previous));
    }

    // The anchor (number and hash) lies outside, for example in a storage with a write lock.
    static String verify(List<Entry> list, int anchorNo, String anchorHash) {
        String previous = "";
        for (int i = 0; i < list.size(); i++) {
            Entry e = list.get(i);
            if (e.no() != i + 1) return "entry " + (i + 1) + " is missing";
            if (!e.intact()) return "entry " + e.no() + " was changed";
            if (!e.previous().equals(previous)) return "chain broken before " + e.no();
            previous = e.hash();
        }
        if (list.size() < anchorNo) return "the end was cut off after " + list.size();
        if (!list.get(anchorNo - 1).hash().equals(anchorHash)) return "recalculated: does not match the anchor";
        return "ok, " + list.size() + " entries";
    }

    public static void main(String[] args) {
        AuditTrail t = new AuditTrail();
        t.add("sam", "refund:create", "order-17", "ok");
        t.add("sam", "refund:create", "order-99", "refused");
        t.add("fay", "refund:approve", "order-17", "ok");
        t.add("sam", "customer:read", "kim", "ok");
        String anchor = t.entries.getLast().hash();
        System.out.println(verify(t.entries, 4, anchor));

        var changed = new ArrayList<>(t.entries);
        Entry e = changed.get(1);
        changed.set(1, new Entry(2, "kim", e.action(), e.object(), e.result(), e.previous(), e.hash()));
        System.out.println(verify(changed, 4, anchor));

        changed.set(1, Entry.of(2, "kim", e.action(), e.object(), e.result(), e.previous()));      // own hash recalculated
        System.out.println(verify(changed, 4, anchor));

        var deleted = new ArrayList<>(t.entries); deleted.remove(1);
        System.out.println(verify(deleted, 4, anchor));
        System.out.println(verify(t.entries.subList(0, 3), 4, anchor));

        AuditTrail forged = new AuditTrail();                            // everything recalculated
        for (Entry x : t.entries) forged.add(x.no() == 2 ? "kim" : x.actor(), x.action(), x.object(), x.result());
        System.out.println(verify(forged.entries, 4, anchor));
    }
}`, out: `ok, 4 entries
entry 2 was changed
chain broken before 3
entry 2 is missing
the end was cut off after 3
recalculated: does not match the anchor`, note: 'Five attempts at changing the trail, each is noticed; the last two only thanks to the anchor outside.' },
    { title: 'YAML', name: 'threat-model.yaml', src: `# lives next to the code and is changed in the same pull request
feature: Refunds in the support app
valuable: [ money, customer data ]
boundaries: [ "browser | gateway", "support app | payment provider" ]
threats:
  - id: T1
    stride: E
    text: An agent refunds an order of their own.
    risk: { probability: 2, damage: 3 }
    decision: reduce
    measure: Rule "not for oneself" in PolicyEngine
    test: RefundPolicyTest.agentCannotRefundOwnOrder
  - id: T2
    stride: T
    text: A double click pays out twice.
    risk: { probability: 3, damage: 2 }
    decision: reduce
    measure: Idempotency key with a unique constraint
    test: RefundIT.sameKeyPaysOnce
  - id: T3
    stride: I
    text: The agent sees the order total of other branches in a selection list.
    risk: { probability: 2, damage: 1 }
    decision: accept
    acceptedBy: product owner
    reviewOn: 2027-06-01`, note: 'A threat model as a file: each threat has a decision, and each measure a test that attempts the attack.' },
  ],
  quiz: [
    ['When is threat modelling most worthwhile?', ['After the penetration test', 'In the design, before the code', 'Only for banks', 'Once a year for everything'], 1, 'Changes to a sketch cost nothing.'],
    ['“Employees only see invoices of their own branch.” Which model suits this?', ['A role per branch', 'Hide the button', 'ABAC: compare the attribute branch', 'No check, it is internal'], 2, 'Otherwise the number of roles explodes.'],
    ['An administrator cuts the last ten entries off an audit trail with a hash chain. How is it noticed?', ['By an anchor stored outside', 'By the chain itself', 'Not at all', 'By the primary key'], 0, 'The remaining chain is valid in itself.'],
  ],
  cheat: ['4 questions: what, what goes wrong, what do we do, enough?', 'Draw data flows; look at trust boundaries', 'STRIDE: spoofing, tampering, repudiation, info, DoS, elevation', 'Reduce · avoid · transfer · accept (with a name and date)', 'In the code: permission, not role; attributes for “own”', 'Deny by default, deny beats allow, check in the service', 'Zero Trust: identity instead of network position', 'Audit: same transaction, INSERT only, chain + anchor'],
}),
};
