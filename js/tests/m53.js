export default {
'logging': [
  ['m', 'What does your application code import for logging?', ['ch.qos.logback', 'org.slf4j', 'org.apache.logging.log4j.core', 'java.util.logging'], 1, 'SLF4J is the façade; the implementation is a jar on the classpath.'],
  ['m', 'Which implementation does Spring Boot bring along by default?', ['Logback', 'Log4j 1', 'tinylog', 'None'], 0, 'spring-boot-starter-logging contains logback-classic.'],
  ['m', 'A customer types a wrong password. Which level?', ['ERROR', 'FATAL', 'INFO', 'It must throw an exception'], 2, 'A normal event; nobody has to repair anything.'],
  ['m', 'What does ERROR mean?', ['A line for developers', 'Any exception', 'A slow request', 'Somebody has to act'], 3, 'Whoever uses it for everything makes it worthless.'],
  ['m', 'The logger `shop.order.OrderService` has no level of its own. Which applies?', ['DEBUG', 'That of the nearest parent with a level', 'Always that of ROOT', 'None, it is silent'], 1, 'Levels are inherited along the dots.'],
  ['m', 'What is saved by `log.debug("{}", basket)` with level INFO?', ['The call of toString() and building the text', 'The creation of basket', 'The method call itself', 'Nothing'], 0, 'The argument itself exists already.'],
  ['m', 'How do you prevent an expensive argument from being computed for nothing?', ['With string concatenation', 'With two placeholders', 'With a supplier in the fluent API', 'With a longer pattern'], 2, 'log.atDebug().addArgument(() -> …).log(…).'],
  ['m', 'Where does the exception belong in `log.error`?', ['First', 'In a placeholder', 'In a second line', 'As the last argument, without a placeholder'], 3, 'Then the stack trace is written.'],
  ['m', 'What is structured logging?', ['Logs with indentation', 'Events as fields, usually JSON', 'One file per class', 'Logs in a database table'], 1, 'So a machine can filter and calculate.'],
  ['m', 'What is the MDC?', ['A map per thread whose entries appear in every log line', 'A log format', 'A database', 'A level'], 0, 'Mapped diagnostic context.'],
  ['m', 'Why must MDC entries be removed at the end of a request?', ['Because of the memory of the log store', 'Because JSON demands it', 'Because pool threads are reused', 'They are removed automatically'], 2, 'Otherwise the next request carries the wrong id.'],
  ['m', 'Why is the MDC empty in an `@Async` method?', ['It is switched off there', 'Logging is synchronous', 'Because of the proxy', 'It lives in a ThreadLocal of the calling thread'], 3, 'A task decorator has to copy it.'],
  ['m', 'A repository catches an exception, logs it and throws it on. What is wrong?', ['Nothing', 'The same failure appears several times in the log', 'The level', 'Exceptions must not be thrown on'], 1, 'Log or throw, not both.'],
  ['m', 'What is log forging?', ['Input with line breaks creates faked log lines', 'Deleting logs', 'Changing the time zone', 'Logging too much'], 0, 'JSON escapes line breaks and thus prevents it.'],
  ['m', 'How does a password usually get into the log?', ['Through Logback', 'Through the MDC filter', 'Through the toString() of a logged object', 'Through SLF4J'], 2, 'A record prints all its components.'],
  ['m', 'Where does an application in a container write its logs?', ['Into /var/log/app.log', 'Into the database', 'Directly by mail', 'To standard output'], 3, 'The platform collects them.'],
  ['m', 'The queue of Logback’s `AsyncAppender` has only 20 % free. What happens by default?', ['Everything is blocked', 'TRACE, DEBUG and INFO are dropped', 'ERROR is dropped', 'The queue grows'], 1, 'WARN and ERROR are kept; when it is full, it blocks.'],
  ['m', 'How do you count orders per minute most cheaply?', ['With a metric', 'By searching the logs', 'With ERROR lines', 'With a trace per order'], 0, 'A counter costs the same however many orders there are.'],
  ['m', 'How do you turn on DEBUG for one package without a restart?', ['Not at all', 'With a new image', 'POST to /actuator/loggers/<package>', 'With the MDC'], 2, 'And set it back afterwards.'],
  ['m', '“Multiple SLF4J providers” at start. What is the cause?', ['Two loggers in one class', 'Wrong level', 'Java is too old', 'Two implementations on the classpath'], 3, 'Find and exclude one of them.'],
  ['o', `Map<String, String> levels = Map.of("", "WARN", "shop", "INFO", "shop.order", "DEBUG");
String n = "shop.order.pay.Service";
while (!levels.containsKey(n)) n = n.contains(".") ? n.substring(0, n.lastIndexOf('.')) : "";
System.out.println(n + " " + levels.get(n));`, ['shop INFO', 'shop.order DEBUG', ' WARN', 'shop.order.pay DEBUG'], 1, 'The nearest parent with a level decides.'],
  ['o', `int[] calls = {0};
Supplier<String> basket = () -> { calls[0]++; return "b"; };
boolean debug = false;
String arg = basket.get();              // like log.debug("{}", basket.get())
if (debug) System.out.println(arg);
if (debug) System.out.println(basket.get());   // like a supplier argument
System.out.println(calls[0]);`, ['1', '0', '2', '3'], 0, 'Only the eager argument was evaluated.'],
  ['o', `ThreadLocal<String> mdc = new ThreadLocal<>();
mdc.set("a1");
Thread t = new Thread(() -> System.out.print(mdc.get() + " "));
t.start();
try { t.join(); } catch (InterruptedException e) { }
System.out.println(mdc.get());`, ['a1 a1', 'a1 null', 'null null', 'null a1'], 3, 'Another thread sees none of it.'],
  ['o', `public class Main {
    record Login(String user, String password) { }
    public static void main(String[] args) {
        System.out.println("login " + new Login("ana", "secret"));
    }
}`, ['login Login[user=ana, password=***]', 'login ana', 'login Login[user=ana, password=secret]', 'login Login@1b2c3d'], 2, 'A record prints every component, and with it the secret.'],
  ['o', `String user = "ana\\nINFO admin logged in";
System.out.println(("WARN failed login " + user).lines().count() + " " + ("WARN failed login " + user.replace("\\n", "\\\\n")).lines().count());`, ['1 1', '2 1', '2 2', '1 2'], 1, 'Unescaped, one event becomes two lines.'],
  ['o', `int capacity = 10, dropped = 0;
Deque<String> q = new ArrayDeque<>();
for (int i = 1; i <= 11; i++) {
    String level = i == 11 ? "ERROR" : "INFO";
    if (capacity - q.size() <= capacity / 5 && level.equals("INFO")) dropped++;
    else q.add(level);
}
System.out.println(q.size() + " " + dropped + " " + q.peekLast());`, ['9 2 ERROR', '10 1 INFO', '8 3 INFO', '11 0 ERROR'], 0, 'From 8 on, INFO is dropped, while the ERROR still fits.'],
  ['o', `import ch.qos.logback.classic.*;
import org.slf4j.LoggerFactory;
public class Main {
    public static void main(String[] args) {
        var ctx = (LoggerContext) LoggerFactory.getILoggerFactory();
        ctx.reset();
        ctx.getLogger("ROOT").setLevel(Level.WARN);
        ctx.getLogger("shop").setLevel(Level.DEBUG);
        var log = LoggerFactory.getLogger("shop.Pay");
        System.out.println(log.isDebugEnabled() + " " + log.isTraceEnabled() + " " + LoggerFactory.getLogger("shopping").isInfoEnabled());
    }
}`, ['true true true', 'false false false', 'true false true', 'true false false'], 3, '“shopping” is not a child of “shop”; the tree follows the dots.', { lib: 'SLF4J 2, Logback 1.6' }],
  ['o', `import org.slf4j.helpers.MessageFormatter;
public class Main {
    public static void main(String[] args) {
        System.out.println(MessageFormatter.arrayFormat("{} of {} {}", new Object[]{1, 2}).getMessage());
        System.out.println(MessageFormatter.arrayFormat("failed {}", new Object[]{4711, new RuntimeException("x")}).getThrowable().getMessage());
    }
}`, ['1 of 2 null\nnull', '1 of 2\nx', '1 of 2 {}\nx', 'an exception'], 2, 'A missing argument leaves the braces; the last throwable is recognised.', { lib: 'SLF4J 2, Logback 1.6' }],
  ['o', `import org.slf4j.MDC;
import ch.qos.logback.classic.LoggerContext;
public class Main {
    public static void main(String[] args) {
        MDC.put("user", "ana");
        try (var c = MDC.putCloseable("traceId", "a1")) { System.out.print(MDC.get("traceId") + " "); }
        System.out.println(MDC.get("traceId") + " " + MDC.get("user"));
    }
}`, ['a1 a1 ana', 'a1 null ana', 'a1 null null', 'null null ana'], 1, 'Only the closeable entry is removed.', { lib: 'SLF4J 2, Logback 1.6' }],
  ['o', `int pods = 50, everySeconds = 5;
System.out.println(86_400 / everySeconds * pods);`, ['864000', '17280', '86400', '4320000'], 0, 'So many lines a day only for health checks.'],
  ['o', `String[] order = {"TRACE", "DEBUG", "INFO", "WARN", "ERROR"};
int limit = Arrays.asList(order).indexOf("WARN");
StringBuilder out = new StringBuilder();
for (String l : List.of("INFO", "ERROR", "DEBUG", "WARN")) if (Arrays.asList(order).indexOf(l) >= limit) out.append(l).append(' ');
System.out.println(out);`, ['INFO DEBUG ', 'INFO ERROR WARN ', 'WARN ', 'ERROR WARN '], 3, 'The level is a lower limit.'],
  ['o', `Map<String, Integer> byMessage = new TreeMap<>();
for (int id : new int[]{1, 2, 3}) { byMessage.merge("order " + id + " paid", 1, Integer::sum); byMessage.merge("order paid", 1, Integer::sum); }
System.out.println(byMessage.size() + " " + byMessage.get("order paid"));`, ['1 6', '2 3', '4 3', '6 1'], 2, 'Constant messages can be grouped, those with an id cannot.'],
  ['t', 'What is SLF4J, and why not use Logback directly?', 'SLF4J is an interface for logging. Code only knows Logger, LoggerFactory and MDC; which library writes is decided by the provider on the classpath, Logback by default in Spring Boot, or Log4j2. So the implementation can be exchanged without changing code, and a library does not force its choice on the application.\nBridges direct the output of old APIs such as java.util.logging or commons-logging there as well, so all lines land in one configuration. Typical problems are two providers at the same time, or none, whereupon nothing is logged. Libraries therefore only depend on slf4j-api, and the application adds exactly one implementation.'],
  ['t', 'How do you decide on log levels?', 'I ask who has to act. ERROR: something is broken and a person has to look at it, for example a payment without an order. WARN: unusual, but the application coped, such as a successful third attempt. INFO: business events in normal operation, few and with ids. DEBUG and TRACE are for developers and off in production.\nExpected results of users, like a wrong password or a validation error, are never ERROR. Otherwise the error rate is worthless and alerts get ignored. For libraries I set WARN at the root and INFO for our own package. For a search I raise one package to DEBUG through Actuator for a limited time.'],
  ['t', 'What is the MDC, and what goes wrong with thread pools?', 'The mapped diagnostic context is a map belonging to the thread, whose entries the pattern or JSON encoder writes on every line. A filter puts in the trace id or tenant at the start, and every line of the request can be found with it, including those of libraries.\nAs it is a ThreadLocal, there are two mistakes. If the entry is not removed, the pool thread takes it along to the next request, so wrong ids appear; putCloseable or finally solves this. And if work is given to another thread, the map is empty there. Then one copies it with a TaskDecorator, or uses Micrometer context propagation, which carries MDC and trace context together.'],
  ['t', 'What are the advantages of structured logging?', 'Each event is an object with fields, usually JSON on one line. The log system can filter by orderId, aggregate durations and group by the constant message, without regular expressions that break at the next change of wording. Line breaks are escaped, so stack traces remain one event and faked lines are impossible.\nIn SLF4J I use addKeyValue or the MDC, in Spring Boot logging.structured.format.console with ecs, gelf or logstash. It is important to agree on field names across the teams, to keep types stable, and not to log whole objects. On the developer’s machine I leave the readable text format, since JSON is hard on the eyes.'],
  ['t', 'What must not be in logs, and how do you ensure it?', 'Passwords, tokens, session ids, card numbers, and personal data without need, as logs are copied, stored for a long time and read by many. Deletion requests under data protection law can hardly be fulfilled there.\nI log chosen fields instead of whole requests or DTOs, because a record prints every component. Secrets get their own type whose toString returns stars. As a second line there is masking in the encoder or in the collector, and tests that search the output for known patterns. In addition, URLs with tokens in the query and headers such as Authorization must be excluded in access logs and in HTTP client debug output.'],
  ['t', 'When is asynchronous logging useful, and what are its risks?', 'With a synchronous appender the request thread writes itself and waits if the target is slow; all threads queue at the same lock. An asynchronous appender puts events in a bounded queue, and one thread writes. This lowers latency when logging is a bottleneck, which I confirm with a thread dump or profiler beforehand.\nThe risks: events in the queue are lost at a crash, and with a full queue one has to choose between blocking and dropping. Logback drops INFO and below from 20 % remaining capacity on. Caller data such as line numbers are expensive or missing. Often the better solution is to log less.'],
  ['t', 'The application hangs, and the thread dump shows many threads in the appender. What is going on?', 'The threads want to write a log line and wait for the lock of the appender, whose owner is blocked in a write call. The target cannot keep up: a slow disk, a full pipe because the log agent is stuck, or simply far too many lines, for example because someone turned on DEBUG or TRACE for a library.\nImmediately I reset the level through Actuator. Afterwards I look at which logger produces the most lines, limit DEBUG to packages and time, give noisy loggers an asynchronous appender which may drop, and monitor the amount of logs per service. In general: standard output is I/O and can block.'],
  ['t', 'How do logs, metrics and traces complement each other?', 'Metrics are numbers over time at constant cost. They answer how much, how fast and how often, and are the basis of alerts. Traces show the path of a single request through several services with durations, so they answer where the time is lost. Logs contain the details of a single event and answer why.\nThey are linked by the trace id: it is in the MDC of each line, and exemplars connect a point of a histogram with a trace. The usual way in an incident is from alert to dashboard to trace to log. Counting by means of logs is expensive, and because of sampling, counting with traces is wrong.'],
  ['t', 'How do you handle exceptions and logging in a layered application?', 'An exception is logged once, where it is finally handled: in the controller advice, in the message listener, in the scheduler. Lower layers either handle it completely, or throw it on with added context, for example the order number, and with the original as cause. Log and rethrow leads to several stack traces for one failure.\nAt the edge I decide on the level: business exceptions such as “out of stock” are INFO without a stack trace, unexpected ones ERROR with it. The exception is the last argument, so it is not reduced to its message. Empty catch blocks are forbidden, and InterruptedException restores the interrupt flag.'],
  ['t', 'The bill for the log system has tripled. What do you do?', 'First I measure who causes it: volume by service, logger and message. Typically a few messages make up most of it, such as health checks, access logs of static files, a loop with INFO, or DEBUG that was forgotten.\nI remove or lower them, exclude health paths, combine lines per item into one with a number, and take samples of frequent successful events, but keep all errors. What is only counted becomes a metric. Then retention: a few days quickly searchable, the rest cheaply in object storage. So that it does not return, each service gets a budget with an alert, and in the review we ask whether anyone will ever search for the line.'],
  ['c', 'Placeholders', 'Write `class Fmt { static String format(String pattern, Object... args) }` like SLF4J: each `{}` is replaced in turn; missing arguments leave `{}`; extra ones are ignored; `\\\\{}` (backslash before it) stands for a literal `{}` without using an argument; `null` becomes `null`.', `class Fmt {
    static String format(String pattern, Object... args) {
        for (Object a : args) pattern = pattern.replaceFirst("\\\\{}", "" + a);
        return pattern;
    }
}`, `checkEq("order 1 for ana", Fmt.format("order {} for {}", 1, "ana"), "two");
checkEq("1 of {}", Fmt.format("{} of {}", 1), "missing");
checkEq("x", Fmt.format("x", 1, 2), "extra");
checkEq("a {} b", Fmt.format("a {} b", "{}"), "argument contains braces");
checkEq("{} 5", Fmt.format("\\\\{} {}", 5), "escaped");
checkEq("$1 null", Fmt.format("{} {}", "$1", null), "dollar and null");
checkEq("{}x", Fmt.format("{}{}", "{}", "x"), "inserted text is not searched again");`, `class Fmt {
    static String format(String pattern, Object... args) {
        StringBuilder sb = new StringBuilder();
        int next = 0;
        for (int i = 0; i < pattern.length(); i++) {
            if (pattern.startsWith("\\\\{}", i)) { sb.append("{}"); i += 2; }
            else if (pattern.startsWith("{}", i) && next < args.length) { sb.append(args[next++]); i++; }
            else sb.append(pattern.charAt(i));
        }
        return sb.toString();
    }
}`],
  ['c', 'Context for a pool', 'Write `class Ctx` with `static void put(String k, String v)`, `static String get(String k)`, `static void clear()` (per thread) and `static Runnable wrap(Runnable r)`: carries the context **at the time of wrapping** over to the executing thread, and restores that thread’s own context afterwards, even after an exception.', `import java.util.*;
class Ctx {
    static final Map<String, String> map = new HashMap<>();
    static void put(String k, String v) { map.put(k, v); }
    static String get(String k) { return map.get(k); }
    static void clear() { map.clear(); }
    static Runnable wrap(Runnable r) { return r; }
}`, `String[] seen = new String[4];
Ctx.put("id", "a");
Runnable w = Ctx.wrap(() -> seen[0] = Ctx.get("id"));
Runnable bad = Ctx.wrap(() -> { throw new IllegalStateException(); });
Ctx.put("id", "changed");
Thread t = new Thread(() -> {
    seen[1] = Ctx.get("id");
    Ctx.put("id", "own");
    w.run();
    seen[2] = Ctx.get("id");
    try { bad.run(); } catch (IllegalStateException e) { }
    seen[3] = Ctx.get("id");
});
t.start();
try { t.join(); } catch (InterruptedException e) { }
checkEq(null, seen[1], "per thread");
checkEq("a", seen[0], "context from the time of wrapping");
checkEq("own", seen[2], "restored");
checkEq("own", seen[3], "restored after an exception");
Ctx.clear(); checkEq(null, Ctx.get("id"), "clear");`, `import java.util.*;
class Ctx {
    private static final ThreadLocal<Map<String, String>> CTX = ThreadLocal.withInitial(HashMap::new);
    static void put(String k, String v) { CTX.get().put(k, v); }
    static String get(String k) { return CTX.get().get(k); }
    static void clear() { CTX.remove(); }
    static Runnable wrap(Runnable r) {
        Map<String, String> copy = new HashMap<>(CTX.get());
        return () -> {
            Map<String, String> own = CTX.get();
            CTX.set(new HashMap<>(copy));
            try { r.run(); } finally { CTX.set(own); }
        };
    }
}`],
  ['c', 'JSON line', 'Write `class JsonLine { static String of(Map<String, Object> fields, Set<String> secret) }`: one line `{"k":"v","n":3}` in the order of the map. Numbers and booleans without quotes, `null` as `null`, secret keys always `"***"`. Escape `"`, `\\\\`, line feed, carriage return and tab.', `import java.util.*;
class JsonLine {
    static String of(Map<String, Object> fields, Set<String> secret) { return fields.toString(); }
}`, `Map<String, Object> m = new LinkedHashMap<>();
m.put("msg", "paid"); m.put("id", 4711); m.put("ok", true); m.put("x", null); m.put("card", 4111);
checkEq("{\\"msg\\":\\"paid\\",\\"id\\":4711,\\"ok\\":true,\\"x\\":null,\\"card\\":\\"***\\"}", JsonLine.of(m, Set.of("card")), "types and secret");
checkEq("{\\"u\\":\\"a\\\\nb \\\\\\"c\\\\\\" \\\\\\\\ \\\\t\\\\r\\"}", JsonLine.of(Map.of("u", "a\\nb \\"c\\" \\\\ \\t\\r"), Set.of()), "escaping");
checkEq("{}", JsonLine.of(Map.of(), Set.of()), "empty");`, `import java.util.*;
class JsonLine {
    static String of(Map<String, Object> fields, Set<String> secret) {
        StringJoiner j = new StringJoiner(",", "{", "}");
        fields.forEach((k, v) -> j.add(quote(k) + ":" + (secret.contains(k) ? "\\"***\\""
                : v == null || v instanceof Number || v instanceof Boolean ? String.valueOf(v) : quote(v.toString()))));
        return j.toString();
    }
    private static String quote(String s) {
        return "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n").replace("\\r", "\\\\r").replace("\\t", "\\\\t") + "\\"";
    }
}`],
],
'metrics-micrometer': [
  ['m', 'Which type fits “number of open database connections”?', ['Counter', 'Gauge', 'Timer', 'Log line'], 1, 'It can go up and down.'],
  ['m', 'Which type fits “number of orders created”?', ['Counter', 'Gauge', 'Gauge, reset every minute', 'Summary'], 0, 'It only goes up; the rate is computed later.'],
  ['m', 'What does a Micrometer `Timer` record?', ['Only the average', 'Only the last value', 'Number, sum and maximum, with histogram also buckets', 'The start times'], 2, 'So you also get the rate from it.'],
  ['m', 'What is Micrometer?', ['A time series database', 'A dashboard', 'A Prometheus server', 'A façade for metrics with exchangeable registries'], 3, 'Like SLF4J for logs.'],
  ['m', 'How does Prometheus get the values by default?', ['The application sends them', 'It fetches them by HTTP at intervals', 'By Kafka', 'From the log'], 1, 'Pull model, for example every 15 seconds.'],
  ['m', 'What is a time series?', ['One metric name with one combination of label values', 'A dashboard', 'All metrics of an application', 'A log file'], 0, 'So every new tag value creates a new one.'],
  ['m', 'Which tag must you avoid?', ['method', 'status', 'customerId', 'country'], 2, 'Unlimited values are an explosion of series.'],
  ['m', 'Why does Boot use `/orders/{id}` as the uri tag?', ['It is shorter', 'For security', 'Because of the logs', 'So that not every id becomes a series'], 3, 'The template has low cardinality.'],
  ['m', 'What does `rate()` do when a counter becomes smaller?', ['It gives a negative value', 'It assumes a restart and continues counting from 0', 'It fails', 'It ignores the metric'], 1, 'A counter can only shrink by a restart.'],
  ['m', 'Which is right?', ['sum(rate(x[5m]))', 'rate(sum(x)[5m])', 'rate(avg(x))', 'sum(x) / 5'], 0, 'First rate per series, so that restarts are recognised.'],
  ['m', 'Why should you not average p99 values of several instances?', ['It is too slow', 'Prometheus forbids it', 'The result has no meaning', 'Because p99 is a gauge'], 2, 'Percentiles cannot be combined; buckets can.'],
  ['m', 'What does a bucket `le="0.3"` contain?', ['Requests between 0.1 and 0.3 s', 'Requests over 0.3 s', 'Exactly 0.3 s', 'All requests up to 0.3 s'], 3, 'Buckets are cumulative.'],
  ['m', 'Why is `histogram_quantile` only an estimate?', ['Because of rounding', 'It assumes an even distribution within a bucket', 'Because of sampling', 'Because of the network'], 1, 'So choose the limits close to the values that matter.'],
  ['m', 'A gauge shows NaN after some time. Why?', ['The observed object was garbage collected', 'The value was too big', 'Prometheus is full', 'The tag is wrong'], 0, 'Micrometer only holds it weakly.'],
  ['m', 'What does RED stand for?', ['Read, Edit, Delete', 'Requests, Events, Data', 'Rate, Errors, Duration', 'Retry, Error, Drop'], 2, 'The three numbers for each service.'],
  ['m', 'What does USE describe?', ['Users, Sessions, Events', 'Uptime, Speed, Errors', 'Usage of the API', 'Utilisation, Saturation, Errors of a resource'], 3, 'For CPU, pools, disks.'],
  ['m', 'Which metric warns before users notice anything?', ['Number of 500s', 'hikaricp_connections_pending', 'Orders per day', 'Uptime'], 1, 'Saturation: threads are already waiting for a connection.'],
  ['m', 'Why register an error counter with 0 at the start?', ['So that rate sees the jump from 0 to 1', 'To save memory', 'Prometheus demands it', 'For the colour'], 0, 'Otherwise the series begins with 1, without an increase.'],
  ['m', 'How is a batch job of ten seconds measured?', ['Prometheus fetches as usual', 'Not at all', 'It pushes the result (gateway or OTLP)', 'With a gauge in memory'], 2, 'It has long ended when Prometheus comes by.'],
  ['m', 'All technical metrics are green, but nobody can buy. Which metric shows it?', ['CPU', 'Heap', 'p99 of the search', 'Successful orders per minute'], 3, 'Business metrics find what technology does not know.'],
  ['o', `double[] v = {100, 160, 220, 280, 340};      // every 15 s
System.out.println((v[4] - v[0]) / 60);`, ['240.0', '4.0', '5.67', '60.0'], 1, '240 more in 60 seconds.'],
  ['o', `double[] v = {50, 80, 10, 40};
double inc = 0;
for (int i = 1; i < v.length; i++) inc += v[i] >= v[i - 1] ? v[i] - v[i - 1] : v[i];
System.out.println(inc);`, ['70.0', '-10.0', '60.0', '100.0'], 0, '30 + 10 (after the restart) + 30.'],
  ['o', `int series = 1;
for (int n : new int[]{4, 30, 5, 12}) series *= n;
System.out.println(series);`, ['51', '600', '720', '7200'], 3, 'The numbers of values multiply.'],
  ['o', `int[] ms = {40, 60, 80, 120, 700};
int le100 = 0, le300 = 0, inf = 0;
for (int m : ms) { if (m <= 100) le100++; if (m <= 300) le300++; inf++; }
System.out.println(le100 + " " + le300 + " " + inf);`, ['3 1 1', '3 1 5', '3 4 5', '4 4 5'], 2, 'Cumulative: each bucket contains the smaller ones.'],
  ['o', `List<Integer> ms = new ArrayList<>(Collections.nCopies(99, 10));
ms.add(2000);
System.out.println(ms.stream().mapToInt(i -> i).average().getAsDouble() + " " + ms.get(49));`, ['10.0 10', '29.9 10', '2000.0 10', '29.9 2000'], 1, 'One outlier triples the mean; the median is unmoved.'],
  ['o', `double from = 100, to = 250, below = 80, inBucket = 20, rank = 95;
System.out.println(from + (to - from) * (rank - below) / inBucket);`, ['212.5', '250.0', '175.0', '95.0'], 0, 'Three quarters of the way through the bucket.'],
  ['o', `Map<String, Integer> series = new TreeMap<>();
for (String uri : List.of("/orders/1", "/orders/2", "/orders/3")) {
    series.merge(uri, 1, Integer::sum);
    series.merge(uri.replaceAll("\\\\d+", "{id}"), 1, Integer::sum);
}
System.out.println(series.size() + " " + series.get("/orders/{id}"));`, ['3 1', '2 3', '6 1', '4 3'], 3, 'Three with ids, one template that counts all.'],
  ['o', `import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
public class Main {
    public static void main(String[] args) {
        var r = new SimpleMeterRegistry();
        r.counter("orders", "country", "DE").increment();
        r.counter("orders", "country", "DE").increment(2);
        r.counter("orders", "country", "FR").increment();
        System.out.println(r.getMeters().size() + " " + r.get("orders").tag("country", "DE").counter().count());
    }
}`, ['3 2.0', '1 4.0', '2 3.0', '2 1.0'], 2, 'Same name and tags = the same counter.', { lib: 'Micrometer 1.18, Prometheus' }],
  ['o', `import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.time.Duration;
import java.util.concurrent.TimeUnit;
public class Main {
    public static void main(String[] args) {
        var t = new SimpleMeterRegistry().timer("pay");
        t.record(Duration.ofMillis(100));
        t.record(Duration.ofMillis(300));
        System.out.println(t.count() + " " + t.totalTime(TimeUnit.SECONDS) + " " + t.mean(TimeUnit.MILLISECONDS));
    }
}`, ['2 0.4 200.0', '2 400.0 200.0', '1 0.4 400.0', '2 0.2 0.2'], 0, 'Number, sum and the mean computed from them.', { lib: 'Micrometer 1.18, Prometheus' }],
  ['o', `import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.util.concurrent.atomic.AtomicInteger;
public class Main {
    public static void main(String[] args) {
        var r = new SimpleMeterRegistry();
        AtomicInteger open = r.gauge("open", new AtomicInteger(5));
        open.incrementAndGet();
        double a = r.get("open").gauge().value();
        open.set(2);
        System.out.println(a + " " + r.get("open").gauge().value());
    }
}`, ['5.0 5.0', '6.0 2.0', '6.0 6.0', '5.0 2.0'], 1, 'A gauge reads the object at the moment of the question.', { lib: 'Micrometer 1.18, Prometheus' }],
  ['o', `import io.micrometer.prometheusmetrics.*;
public class Main {
    public static void main(String[] args) {
        var r = new PrometheusMeterRegistry(PrometheusConfig.DEFAULT);
        r.counter("orders.placed").increment();
        System.out.println(r.scrape().lines().filter(l -> !l.startsWith("#")).findFirst().get());
    }
}`, ['orders.placed 1.0', 'orders_placed 1.0', 'orders_placed_count 1.0', 'orders_placed_total 1.0'], 3, 'Dots become underscores, counters get _total.', { lib: 'Micrometer 1.18, Prometheus' }],
  ['o', `import io.micrometer.core.instrument.config.MeterFilter;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
public class Main {
    public static void main(String[] args) {
        var r = new SimpleMeterRegistry();
        r.config().meterFilter(MeterFilter.denyNameStartsWith("jvm"));
        r.counter("jvm.x").increment();
        r.counter("shop.x").increment();
        System.out.println(r.getMeters().size() + " " + r.counter("jvm.x").count());
    }
}`, ['2 1.0', '1 1.0', '1 0.0', 'an exception'], 2, 'A denied meter is a no-op that can still be called.', { lib: 'Micrometer 1.18, Prometheus' }],
  ['t', 'Counter, gauge, timer: explain the difference and give an example of each.', 'A counter only rises, for example orders created or errors. Its absolute value says little; one asks for the rate over a period, and Prometheus also handles restarts correctly. A gauge is a current value that can rise and fall, such as pool usage or queue length; between two queries, changes remain invisible.\nA timer measures durations and stores number, sum and maximum, with a histogram also buckets for percentiles. So a timer replaces a separate counter for the same event. The rule of thumb is: if the value can become smaller, gauge, otherwise counter. “Orders per minute” as a gauge is a classic mistake, since it loses events.'],
  ['t', 'What is cardinality, and why is it a problem?', 'Cardinality is the number of different combinations of tag values. Each one is a separate time series in the application’s registry and in Prometheus, with memory for index and values. The numbers multiply: methods times paths times statuses times buckets.\nWith a tag such as user id, order id or complete URL, the number grows without limit. The application’s heap fills up, since the registry never forgets a series, the scrape becomes huge, and Prometheus slows down or fails. So tags have few, known values, paths are given as templates, and a MeterFilter limits them. Questions about individual cases are answered with traces and logs.'],
  ['t', 'Why is the average response time a bad metric? What do you use instead?', 'Response times are skewed: many fast ones and a few very slow ones. The average lies in between and describes no real request; it also moves little when 1 % of users wait ten seconds. Percentiles show this: p50 for the typical case, p95 and p99 for the bad ones, and the maximum for timeouts.\nIn addition, a page with many calls hits the p99 of a single call regularly. Technically I use histograms, because their buckets may be added over all instances. The mean is still useful for capacity calculations, for example with Little’s law, where concurrency is rate times average duration.'],
  ['t', 'Histogram or client-side percentiles: what is the difference?', 'With client-side percentiles each instance computes its own p99 and publishes it as a finished number. It is exact for this instance, but cannot be combined with others: neither the average nor the maximum of p99 values is the p99 of the whole. A new period or another percentile is not possible afterwards either.\nA histogram publishes cumulative buckets, that is, how many requests were below certain limits. They are added over instances and time, and histogram_quantile estimates any percentile. The price is more time series and an error that depends on the width of the buckets. So I set limits at my targets, such as 300 ms, where the share is then exact.'],
  ['t', 'What does Spring Boot measure by itself, and what do you add?', 'With Actuator, Boot provides http.server.requests by path, method and status, calls by HTTP clients, JVM memory, garbage collection and threads, CPU, HikariCP, Tomcat, caches, Kafka and executors. So the technology is largely covered.\nI add what the framework cannot know: business events with outcomes, such as orders created, payments by result, basket value, age of the last import, length of our own queues. In addition calls to partners, separated by partner and result. I set common tags for application and environment, histograms for the important endpoints, and remove metrics that nobody uses, because every series costs money.'],
  ['t', 'How do you build a dashboard for a service?', 'From top to bottom along the questions in an incident. At the top the user’s view: orders per minute, error share, p50 and p99, each compared with last week. Below that the same by endpoint. Then dependencies: duration and errors of calls to database, payment and stock.\nAt the bottom resources: connection pool with waiting threads, Tomcat threads, heap after GC, GC pauses, CPU including throttling, number of pods. Deployments are drawn in as vertical lines, as most incidents begin with a change. One page, about ten to fifteen charts, with units and limits; anything else belongs on a detail page.'],
  ['t', 'Explain the pull model of Prometheus, with advantages and disadvantages.', 'Prometheus knows its targets through service discovery, for example from Kubernetes, and fetches the current values from each by HTTP at fixed intervals. The application only offers a page and does not need to know who reads it. If the call fails, up is 0, which is a ready-made alarm, and a developer can view the page with curl.\nDisadvantages: short-lived jobs are missed and need a gateway or push via OTLP, targets behind firewalls are hard to reach, and values between two calls remain invisible, which does not matter with counters but does with gauges. Long storage and several clusters need additions such as Thanos or Mimir.'],
  ['t', 'How do you measure the duration of a method correctly?', 'With a timer whose recording is guaranteed, i.e. timer.record with a lambda, or a sample that is stopped in finally. Otherwise failed and timed-out calls are missing, and these are often the slowest. The result is recorded as a tag with few values, such as ok, timeout, error.\nFor durations I use nanoTime, or Micrometer’s clock, not currentTimeMillis, because the system time can be adjusted. With @Timed I remember that it works via a proxy, so calls within the class are not measured. With reactive code, measuring the method would only measure building the pipeline; there the operator tap with an observation is used.'],
  ['t', 'Your Prometheus suddenly needs three times the memory. How do you proceed?', 'I look for the metric with the most series, with topk over count by name, and for the target whose number of samples per scrape jumped. Then I look at which label has many values. The cause is usually a new release with an id, a URL or an exception message as a tag, or a histogram with too many buckets on a metric with many paths.\nAs an immediate measure, the label can be dropped with metric_relabel_configs, or the target limited by sample_limit. Then the code is repaired with a template or grouped values. For the future: a MeterFilter in the application, an alert on the number of samples, and cardinality as a point in the review.'],
  ['t', 'What are the four golden signals, and how do you see them in a Java application?', 'Latency, traffic, errors and saturation. Latency I read from the histogram of http.server.requests, separately for successes and errors, since fast errors make the value look better. Traffic is the rate of the same metric’s count. Errors are the share of 5xx, plus business failures that are answered with 200.\nSaturation shows how full the most scarce resource is: active and waiting connections in HikariCP, busy Tomcat threads, executor queues, CPU throttling, heap after a collection. It is the early warning, because queues form before errors appear. RED covers the first three for services, USE looks at resources in more detail.'],
  ['c', 'rate with restarts', 'Write `class Rate { static double perSecond(List<double[]> samples) }`: samples are `{timeInSeconds, value}` in order of time. A smaller value means a restart (it counts from 0 again). Fewer than two samples → `0`. Divide by the time between the first and last sample.', `import java.util.*;
class Rate {
    static double perSecond(List<double[]> samples) {
        double[] a = samples.get(0), b = samples.get(samples.size() - 1);
        return (b[1] - a[1]) / (b[0] - a[0]);
    }
}`, `java.util.function.Function<double[], List<double[]>> every15 = v -> { List<double[]> l = new ArrayList<>(); for (int i = 0; i < v.length; i++) l.add(new double[]{i * 15, v[i]}); return l; };
checkEq(4.0, Rate.perSecond(every15.apply(new double[]{100, 160, 220, 280, 340})), "steady");
checkEq(3.5, Rate.perSecond(every15.apply(new double[]{100, 160, 220, 30, 90})), "restart");
checkEq(0.0, Rate.perSecond(every15.apply(new double[]{100})), "one sample");
checkEq(0.0, Rate.perSecond(List.of()), "none");
checkEq(2.0, Rate.perSecond(List.of(new double[]{0, 0}, new double[]{10, 5}, new double[]{30, 60})), "uneven times");`, `import java.util.*;
class Rate {
    static double perSecond(List<double[]> samples) {
        if (samples.size() < 2) return 0;
        double increase = 0;
        for (int i = 1; i < samples.size(); i++) {
            double before = samples.get(i - 1)[1], now = samples.get(i)[1];
            increase += now >= before ? now - before : now;
        }
        return increase / (samples.get(samples.size() - 1)[0] - samples.get(0)[0]);
    }
}`],
  ['c', 'Histogram', 'Write `class Hist` with constructor `Hist(double... bounds)` (ascending), `void observe(double v)`, `long[] cumulative()` (one value per bound plus `+Inf`), `Hist plus(Hist o)` (new object; different bounds → `IllegalArgumentException`) and `double shareUpTo(double bound)` (share ≤ this bound; bound must exist, otherwise `IllegalArgumentException`; empty → `1`).', `class Hist {
    Hist(double... bounds) { }
    void observe(double v) { }
    long[] cumulative() { return new long[0]; }
    Hist plus(Hist o) { return this; }
    double shareUpTo(double bound) { return 0; }
}`, `Hist a = new Hist(100, 300), b = new Hist(100, 300);
checkEq(1.0, a.shareUpTo(300), "empty");
for (int v : new int[]{40, 100, 120, 700}) a.observe(v);
checkEq("[2, 3, 4]", Arrays.toString(a.cumulative()), "cumulative, bound included");
b.observe(5); b.observe(900);
Hist c = a.plus(b);
checkEq("[3, 4, 6]", Arrays.toString(c.cumulative()), "added");
checkEq("[2, 3, 4]", Arrays.toString(a.cumulative()), "a unchanged");
checkEq(0.75, a.shareUpTo(300), "share");
int bad = 0;
try { a.plus(new Hist(1)); } catch (IllegalArgumentException e) { bad++; }
try { a.shareUpTo(200); } catch (IllegalArgumentException e) { bad++; }
checkEq(2, bad, "invalid");`, `import java.util.Arrays;
class Hist {
    private final double[] bounds;
    private final long[] count;
    Hist(double... bounds) { this.bounds = bounds.clone(); count = new long[bounds.length + 1]; }
    void observe(double v) {
        for (int i = 0; i < bounds.length; i++) if (v <= bounds[i]) count[i]++;
        count[bounds.length]++;
    }
    long[] cumulative() { return count.clone(); }
    Hist plus(Hist o) {
        if (!Arrays.equals(bounds, o.bounds)) throw new IllegalArgumentException("different bounds");
        Hist r = new Hist(bounds);
        for (int i = 0; i < count.length; i++) r.count[i] = count[i] + o.count[i];
        return r;
    }
    double shareUpTo(double bound) {
        int i = Arrays.binarySearch(bounds, bound);
        if (i < 0) throw new IllegalArgumentException("no bucket " + bound);
        long all = count[bounds.length];
        return all == 0 ? 1 : (double) count[i] / all;
    }
}`],
  ['c', 'A registry with a limit', 'Write `class Reg` with constructor `Reg(int maxSeries)`, `void inc(String name, Map<String, String> tags)`, `long value(String name, Map<String, String> tags)` (0 if unknown), `int series()` and `long refused()`. The order of the tags does not matter. New series beyond the limit are refused and counted; existing ones go on counting.', `import java.util.*;
class Reg {
    Reg(int maxSeries) { }
    void inc(String name, Map<String, String> tags) { }
    long value(String name, Map<String, String> tags) { return 0; }
    int series() { return 0; }
    long refused() { return 0; }
}`, `Reg r = new Reg(2);
Map<String, String> x = new LinkedHashMap<>(), y = new LinkedHashMap<>();
x.put("a", "1"); x.put("b", "2"); y.put("b", "2"); y.put("a", "1");
r.inc("orders", x); r.inc("orders", y);
checkEq(2L, r.value("orders", x), "order does not matter"); checkEq(1, r.series(), "one series");
x.put("a", "other");
checkEq(2L, r.value("orders", y), "changing the caller’s map does no harm");
r.inc("errors", Map.of());
r.inc("orders", Map.of("id", "1")); r.inc("orders", Map.of("id", "2"));
checkEq(2, r.series(), "limit"); checkEq(2L, r.refused(), "refused");
r.inc("errors", Map.of()); checkEq(2L, r.value("errors", Map.of()), "existing goes on");
checkEq(0L, r.value("orders", Map.of("id", "1")), "unknown");`, `import java.util.*;
class Reg {
    private record Key(String name, Map<String, String> tags) { }
    private final Map<Key, Long> all = new HashMap<>();
    private final int max;
    private long refused;
    Reg(int maxSeries) { max = maxSeries; }
    void inc(String name, Map<String, String> tags) {
        Key k = new Key(name, Map.copyOf(tags));
        if (!all.containsKey(k) && all.size() >= max) { refused++; return; }
        all.merge(k, 1L, Long::sum);
    }
    long value(String name, Map<String, String> tags) { return all.getOrDefault(new Key(name, Map.copyOf(tags)), 0L); }
    int series() { return all.size(); }
    long refused() { return refused; }
}`],
],
'tracing-otel': [
  ['m', 'What do all spans of one request have in common?', ['The span id', 'The trace id', 'The duration', 'The service'], 1, 'The tree arises from the trace id and the parent ids.'],
  ['m', 'What does the parent id of a span contain?', ['The id of the span that caused it', 'The id of the user', 'The trace id', 'The id of the server'], 0, 'The root has none.'],
  ['m', 'One service calls another by HTTP. How many spans describe this call?', ['None', 'One', 'Two: CLIENT and SERVER', 'Four'], 2, 'The difference between them is network and waiting.'],
  ['m', 'Which header carries the context according to W3C?', ['X-Request-Id', 'Authorization', 'ETag', 'traceparent'], 3, 'Version, trace id, span id, flags.'],
  ['m', 'What does the last flag bit in `…-01` mean?', ['Error', 'The trace is being recorded (sampled)', 'First service', 'HTTP/1'], 1, 'So all services make the same decision.'],
  ['m', 'What is OTLP?', ['The protocol by which OpenTelemetry data are sent', 'A database', 'A Java agent', 'A dashboard'], 0, 'By gRPC (4317) or HTTP (4318).'],
  ['m', 'What is the self time of a span?', ['The time in the network', 'The total duration', 'Duration minus the time covered by its children', 'The CPU time'], 2, 'That is where to optimise.'],
  ['m', 'Three equal client spans follow each other like stairs. What does this suggest?', ['An error in the clock', 'Sampling', 'A cache', 'Calls that could be combined or made in parallel'], 3, 'N+1 over the network.'],
  ['m', '`RestClient.create()` is used in a Boot application. Effect on tracing?', ['None', 'The trace ends there, since the client is not instrumented', 'Every span is doubled', 'The sampling rises'], 1, 'Use the injected RestClient.Builder.'],
  ['m', 'Why do traces tear in thread pools?', ['The context is in a ThreadLocal', 'Pools are too slow', 'Spans are deleted', 'Because of the garbage collector'], 0, 'It has to be carried over explicitly.'],
  ['m', 'Which bean carries the context into `@Async` methods in Spring?', ['A RestTemplate', 'A MeterFilter', 'A ContextPropagatingTaskDecorator', 'A HealthIndicator'], 2, 'Boot applies it to the executor.'],
  ['m', 'What is tail sampling?', ['Keep the last 100 traces', 'Only the last service', 'Chance at the start', 'Decide after the end of the trace, in the collector'], 3, 'Then errors and duration are known.'],
  ['m', 'What is the disadvantage of head sampling at 1 %?', ['High cost', 'Rare errors are mostly not recorded', 'Incomplete traces', 'It needs a collector'], 1, 'The decision is made before anything is known about the request.'],
  ['m', 'What is the default sampling probability in Spring Boot?', ['0.1', '1.0', '0', '0.5'], 0, 'So nine of ten requests give no trace.'],
  ['m', 'What does an `Observation` produce with the usual handlers?', ['Only a log line', 'Only a span', 'A timer and a span', 'A gauge'], 2, 'Instrument once, use twice.'],
  ['m', 'Where does `highCardinalityKeyValue` appear?', ['In the metric and the span', 'Only in the metric', 'Nowhere', 'Only on the span'], 3, 'So it creates no new time series.'],
  ['m', 'Which span name is right?', ['GET /orders/4711', 'GET /orders/{id}', 'request', 'ana’s order'], 1, 'Few names, the id goes in an attribute.'],
  ['m', 'What happens if the collector fails?', ['Spans are lost, the application goes on', 'All requests fail', 'The application restarts', 'Requests wait'], 0, 'Observation must not bring down what it observes.'],
  ['m', 'Client span 900 ms, server span 100 ms. Where is the time?', ['In the server’s database', 'In the client’s rendering', 'In a pool, a queue or the network between them', 'It is a measuring error'], 2, 'The server had not begun yet.'],
  ['m', 'How do you represent a batch listener that processes messages from 500 traces?', ['With 500 parents', 'Not at all', 'With one trace per byte', 'One span with links to the 500 traces'], 3, 'A span has only one parent.'],
  ['o', `String h = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";
String[] p = h.split("-");
System.out.println(p.length + " " + p[1].length() + " " + p[2].length() + " " + ((Integer.parseInt(p[3], 16) & 1) == 1));`, ['4 16 32 true', '4 32 16 true', '3 32 16 false', '4 32 16 false'], 1, 'Version, 32 characters trace, 16 span, sampled.'],
  ['o', `int flags = Integer.parseInt("02", 16);
System.out.println((flags & 1) == 1 ? "sampled" : "not sampled");`, ['not sampled', 'sampled', 'an exception', '2'], 0, 'Only the lowest bit decides; bit 2 says that the id is random.'],
  ['o', `int[][] kids = {{10, 60}, {40, 100}};   // start, end within a span 0..120
int covered = 0, until = 0;
for (int[] k : kids) { covered += Math.max(0, k[1] - Math.max(until, k[0])); until = Math.max(until, k[1]); }
System.out.println(120 - covered);`, ['10', '20', '0', '30'], 3, 'The children cover 10 to 100 together; overlapping counts once.'],
  ['o', `int[] calls = {80, 80, 80};
System.out.println(Arrays.stream(calls).sum() + " " + Arrays.stream(calls).max().getAsInt());`, ['80 240', '240 240', '240 80', '80 80'], 2, 'One after another, and in parallel.'],
  ['o', `Map<String, String> parent = new HashMap<>();
parent.put("a", null); parent.put("b", "a"); parent.put("c", "b"); parent.put("x", null);
System.out.println(parent.values().stream().filter(Objects::isNull).count() + " " + parent.values().stream().filter("a"::equals).count());`, ['1 2', '2 1', '2 2', '1 1'], 1, 'Two roots in what should be one trace: somewhere the context was lost.'],
  ['o', `long perSecond = 1_000, spans = 40;
System.out.println(perSecond * spans * 86_400 / 1_000_000 + " million");`, ['3456 million', '3 million', '86 million', '40 million'], 0, '3.5 billion spans a day; hence sampling.'],
  ['o', `ThreadLocal<String> current = ThreadLocal.withInitial(() -> "no parent");
current.set("job");
String captured = current.get();
String[] out = new String[2];
Thread t = new Thread(() -> { out[0] = current.get(); current.set(captured); out[1] = current.get(); });
t.start();
try { t.join(); } catch (InterruptedException e) { }
System.out.println(out[0] + ", " + out[1]);`, ['job, job', 'null, job', 'no parent, no parent', 'no parent, job'], 3, 'Without carrying over, the pool thread knows nothing.'],
  ['o', `import io.opentelemetry.api.trace.*;
import io.opentelemetry.sdk.testing.exporter.InMemorySpanExporter;
import io.opentelemetry.sdk.trace.SdkTracerProvider;
import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
public class Main {
    public static void main(String[] args) {
        var tracer = SdkTracerProvider.builder().addSpanProcessor(SimpleSpanProcessor.create(InMemorySpanExporter.create())).build().get("x");
        Span a = tracer.spanBuilder("a").startSpan();
        Span b = tracer.spanBuilder("b").startSpan();              // a was never made current
        System.out.println(a.getSpanContext().getTraceId().equals(b.getSpanContext().getTraceId()));
        try (var s = a.makeCurrent()) {
            Span c = tracer.spanBuilder("c").startSpan();
            System.out.println(a.getSpanContext().getTraceId().equals(c.getSpanContext().getTraceId()));
        }
    }
}`, ['true\ntrue', 'false\nfalse', 'false\ntrue', 'true\nfalse'], 2, 'Only makeCurrent makes a span the parent of the following ones.', { lib: 'OpenTelemetry 1.69' }],
  ['o', `import io.opentelemetry.sdk.trace.SdkTracerProvider;
import io.opentelemetry.sdk.testing.exporter.InMemorySpanExporter;
import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
import io.opentelemetry.sdk.trace.samplers.Sampler;
public class Main {
    public static void main(String[] args) {
        var tracer = SdkTracerProvider.builder().setSampler(Sampler.alwaysOff()).addSpanProcessor(SimpleSpanProcessor.create(InMemorySpanExporter.create())).build().get("x");
        var s = tracer.spanBuilder("a").startSpan();
        System.out.println(s.isRecording() + " " + s.getSpanContext().isValid() + " " + s.getSpanContext().isSampled());
    }
}`, ['true true false', 'false true false', 'false false false', 'true true true'], 1, 'The ids exist and are passed on, but nothing is recorded.', { lib: 'OpenTelemetry 1.69' }],
  ['o', `import io.opentelemetry.sdk.testing.exporter.InMemorySpanExporter;
import io.opentelemetry.sdk.trace.SdkTracerProvider;
import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
public class Main {
    public static void main(String[] args) {
        var out = InMemorySpanExporter.create();
        var tracer = SdkTracerProvider.builder().addSpanProcessor(SimpleSpanProcessor.create(out)).build().get("x");
        var a = tracer.spanBuilder("a").startSpan();
        tracer.spanBuilder("b").startSpan().end();
        System.out.println(out.getFinishedSpanItems().size());
    }
}`, ['1', '2', '0', 'an exception'], 0, 'A span without end() is never exported.', { lib: 'OpenTelemetry 1.69' }],
  ['o', `import io.micrometer.core.instrument.observation.DefaultMeterObservationHandler;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import io.micrometer.observation.*;
public class Main {
    public static void main(String[] args) {
        var meters = new SimpleMeterRegistry();
        var reg = ObservationRegistry.create();
        reg.observationConfig().observationHandler(new DefaultMeterObservationHandler(meters));
        for (int id = 1; id <= 3; id++)
            Observation.createNotStarted("order", reg).lowCardinalityKeyValue("country", "DE").highCardinalityKeyValue("id", "" + id).observe(() -> { });
        System.out.println(meters.find("order").timers().size() + " " + meters.get("order").timer().count());
    }
}`, ['3 1', '3 3', '1 1', '1 3'], 3, 'The high-cardinality key does not become a tag.', { lib: 'Micrometer Tracing 1.8, OpenTelemetry, Prometheus' }],
  ['o', `import io.micrometer.observation.*;
public class Main {
    public static void main(String[] args) {
        ObservationRegistry reg = ObservationRegistry.create();          // no handler registered
        int[] n = {0};
        Observation.createNotStarted("order", reg).observe(() -> { n[0]++; });
        System.out.println(n[0] + " " + Observation.createNotStarted("order", reg).isNoop());
    }
}`, ['0 true', '1 false', '1 true', 'an exception'], 2, 'Without handlers an observation costs nothing, and your code runs all the same.', { lib: 'Micrometer Tracing 1.8, OpenTelemetry, Prometheus' }],
  ['t', 'Explain how a distributed trace comes about across several services.', 'The first service creates a trace id and a root span. For each piece of work a further span is created with its own id and the id of the current span as parent. The current span is held in a context, which in Java is bound to the thread.\nBefore an outgoing call the instrumented client writes the context into the traceparent header: version, trace id, id of the client span, flags. The receiver reads it and creates its server span with the same trace id and this parent. Every service sends its finished spans independently to a collector, and the backend assembles the tree by the ids. If one service does not pass on the header, the trace breaks there.'],
  ['t', 'What is OpenTelemetry, and how does it relate to Micrometer?', 'OpenTelemetry is a vendor-neutral standard for traces, metrics and logs: API, SDK, the protocol OTLP, a collector and conventions for names. It makes the application independent of the backend, whether Jaeger, Tempo or a commercial service.\nMicrometer is the façade in the Spring world. Its Observation API describes an event once and creates metrics and spans from it; Micrometer Tracing connects to OpenTelemetry through a bridge and exports by OTLP. As an alternative there is the OpenTelemetry Java agent, which instruments many libraries without code changes. For Spring Boot I take the starter, for old or mixed applications the agent, but not both, otherwise spans are duplicated.'],
  ['t', 'Head sampling or tail sampling?', 'With head sampling the first service decides at the beginning by chance, and the decision travels along in the header, so traces are complete or absent. It is simple and saves work in the applications, but ignores the result: a rare error is probably not recorded.\nWith tail sampling all spans go to the collector, which waits until the trace is finished and then keeps errors, slow ones and a small share of the rest. This gives the interesting traces, but costs network, memory, and a routing by trace id to the same collector. I often begin with head sampling at 5 to 10 %, and change when important cases are missing. Metrics are always computed from all requests.'],
  ['t', 'How do you find the cause of slow requests with traces?', 'I start from the histogram with an exemplar, or search for traces of the endpoint over a certain duration, and compare a slow one with a normal one. In the waterfall I look for the span with the most self time, not simply the longest.\nThen patterns: a staircase of equal calls means N+1 or missing parallelism, many small SQL spans the same in the database, a gap means a pool, a lock or garbage collection, and a client span that is much longer than the server span shows waiting between the two. With the trace id I go to the logs of this span. If the time is within one process without child spans, I continue with a profiler such as JFR.'],
  ['t', 'Where do traces typically break, and how do you repair them?', 'At all boundaries. With HTTP if a client was created by hand instead of by the instrumented builder, or a proxy removes the header. In thread pools and with @Async, since the context is in a ThreadLocal; a ContextPropagatingTaskDecorator or Context.wrap helps. In Reactor by automatic context propagation.\nWith messages the producer has to write the header and the consumer read it, which in Spring Kafka must be switched on with observation-enabled. With an outbox table the context must be stored along with the row. I recognise the problem by many traces with a single span or a consumer as the root. A test that sends a request and checks the trace id at the end protects against relapse.'],
  ['t', 'Which attributes and names do you give your own spans?', 'The name describes the kind of work with few variants, for example “calculate price” or GET /orders/{id}. Ids, sizes and results go into attributes, and there I follow the semantic conventions so that dashboards and searches work across services, such as http.response.status_code.\nI create own spans only for business steps with noticeable duration, not for every method, and in loops one span with the number of items. For failures I record the exception and set the status to ERROR. Secrets and personal data do not belong in attributes, and with baggage I am careful, because it is sent with every outgoing call, also to other companies.'],
  ['t', 'What does tracing cost, and how do you limit it?', 'In the application, creating a span costs about a microsecond and some memory, and exporting costs CPU and network, but in the background in batches. The larger part is storage: a thousand requests per second with forty spans are billions a day.\nI limit it by sampling, by excluding health checks and other uninteresting paths, by switching off noisy instrumentation such as a span per SQL fetch, and by retention of days instead of months. If the exporter’s queue is full, spans are dropped, and the request must never wait for it. I test this by switching the collector off. Metrics remain unsampled and are the basis for alerts.'],
  ['t', 'What is an Observation in Micrometer, and why are there low and high cardinality keys?', 'An Observation describes an operation with name, start, end, error and keys. Handlers registered in the ObservationRegistry turn it into a timer, a long task timer, a span or log entries. So code is instrumented once and the signals have the same names and context. Spring itself uses it for HTTP, clients, Kafka and more.\nKeys with low cardinality have few values, such as country or outcome, and become tags of the metric and attributes of the span. High cardinality, such as an order number, would create an endless number of time series, so these keys only go to the span. The API thus forces a decision that is often forgotten with plain metrics.'],
  ['t', 'How do you connect traces with logs and metrics?', 'The trace id is written into the MDC by the tracing library, so it is on each log line, and the log system can link from the line to the trace and back. For metrics there are exemplars: a histogram bucket stores the trace id of an example request, and Grafana shows it as a point on the curve.\nIn addition all three signals must use the same names for service, environment and version, which OpenTelemetry defines as resource attributes. I also return the trace id in error responses, so that support can name it. The way in an incident is then alert, exemplar, trace, log, in a few clicks.'],
  ['t', 'When would you not introduce distributed tracing?', 'With a single application and one database, metrics, slow query logs and a profiler answer nearly all questions, and tracing would be one more system to operate. The benefit grows with the number of services and asynchronous paths; from about three on it pays off quickly.\nIt also does not replace other tools. Because of sampling it cannot count, it does not explain what a CPU does within a span, and it does not show why a business decision was made. If I introduce it, I start with automatic instrumentation at the edges, check that no trace tears, and only then add a few spans of our own.'],
  ['c', 'traceparent', 'Write `class Tp { record Ctx(String traceId, String spanId, boolean sampled) { }  static Optional<Ctx> parse(String header) ; static String child(Ctx c, String newSpanId) }`. Valid: `00-` + 32 lower-case hex + `-` + 16 hex + `-` + 2 hex; ids of only zeros are invalid; `null` is invalid. `child` gives the header for the next call (`01`/`00`).', `import java.util.*;
class Tp {
    record Ctx(String traceId, String spanId, boolean sampled) { }
    static Optional<Ctx> parse(String header) { String[] p = header.split("-"); return Optional.of(new Ctx(p[1], p[2], true)); }
    static String child(Ctx c, String newSpanId) { return c.traceId() + "-" + newSpanId; }
}`, `String t = "4bf92f3577b34da6a3ce929d0e0e4736", s = "00f067aa0ba902b7";
checkEq(Optional.of(new Tp.Ctx(t, s, true)), Tp.parse("00-" + t + "-" + s + "-01"), "valid");
checkEq(false, Tp.parse("00-" + t + "-" + s + "-02").get().sampled(), "only the lowest bit counts");
checkEq(true, Tp.parse("00-" + t + "-" + s + "-03").get().sampled(), "03 is sampled");
int bad = 0;
for (String h : new String[]{null, "", "00-abc-" + s + "-01", "00-" + "0".repeat(32) + "-" + s + "-01", "00-" + t + "-" + "0".repeat(16) + "-01", "00-" + t.toUpperCase() + "-" + s + "-01"})
    if (Tp.parse(h).isEmpty()) bad++;
checkEq(6, bad, "invalid headers");
checkEq("00-" + t + "-53995c3f42cd8ad8-00", Tp.child(new Tp.Ctx(t, s, false), "53995c3f42cd8ad8"), "child");`, `import java.util.*;
class Tp {
    record Ctx(String traceId, String spanId, boolean sampled) { }
    static Optional<Ctx> parse(String header) {
        if (header == null || !header.matches("00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}")) return Optional.empty();
        String[] p = header.split("-");
        if (p[1].matches("0+") || p[2].matches("0+")) return Optional.empty();
        return Optional.of(new Ctx(p[1], p[2], (Integer.parseInt(p[3], 16) & 1) == 1));
    }
    static String child(Ctx c, String newSpanId) { return "00-" + c.traceId() + "-" + newSpanId + "-" + (c.sampled() ? "01" : "00"); }
}`],
  ['c', 'Self time', 'Write `class Self { record Span(String id, String parent, int start, int end) { }  static Map<String, Integer> of(List<Span> spans) }`: duration minus the time covered by **direct** children (overlapping children count once; parts of a child outside the parent do not count).', `import java.util.*;
class Self {
    record Span(String id, String parent, int start, int end) { }
    static Map<String, Integer> of(List<Span> spans) {
        Map<String, Integer> m = new HashMap<>();
        for (Span s : spans) m.put(s.id(), s.end() - s.start());
        return m;
    }
}`, `var r = Self.of(List.of(new Self.Span("a", null, 0, 100), new Self.Span("b", "a", 10, 60), new Self.Span("c", "a", 40, 80), new Self.Span("d", "b", 20, 30)));
checkEq(30, r.get("a"), "overlapping children"); checkEq(40, r.get("b"), "only direct children"); checkEq(40, r.get("c"), "leaf");
var q = Self.of(List.of(new Self.Span("c", "a", 90, 150), new Self.Span("b", "a", 0, 10), new Self.Span("a", null, 0, 100)));
checkEq(80, q.get("a"), "child runs on after the parent; any order");`, `import java.util.*;
class Self {
    record Span(String id, String parent, int start, int end) { }
    static Map<String, Integer> of(List<Span> spans) {
        Map<String, Integer> m = new HashMap<>();
        for (Span s : spans) {
            int covered = 0, until = s.start();
            for (Span c : spans.stream().filter(c -> s.id().equals(c.parent())).sorted(Comparator.comparingInt(Span::start)).toList()) {
                int from = Math.max(until, c.start()), to = Math.min(s.end(), c.end());
                if (to > from) { covered += to - from; until = to; }
            }
            m.put(s.id(), s.end() - s.start() - covered);
        }
        return m;
    }
}`],
  ['c', 'Tail sampling', 'Write `class Tail` with constructor `Tail(int slowMs, int keepEveryNth)` and `boolean keep(List<Tail.Span> trace)`, with `record Span(int start, int end, boolean error)`. Keep if any span has an error, or if the whole trace (first start to last end) is longer than `slowMs`; of the remaining ones every n-th (the n-th, 2n-th …). Empty trace: false, does not count.', `import java.util.*;
class Tail {
    record Span(int start, int end, boolean error) { }
    Tail(int slowMs, int keepEveryNth) { }
    boolean keep(List<Span> trace) { return true; }
}`, `Tail t = new Tail(100, 3);
List<Tail.Span> ok = List.of(new Tail.Span(0, 50, false));
check(t.keep(List.of(new Tail.Span(0, 5, false), new Tail.Span(1, 2, true))), "error");
check(t.keep(List.of(new Tail.Span(0, 60, false), new Tail.Span(50, 120, false))), "slow as a whole");
check(!t.keep(List.of()), "empty");
checkEq("false false true false false true", t.keep(ok) + " " + t.keep(ok) + " " + t.keep(ok) + " " + t.keep(ok) + " " + t.keep(ok) + " " + t.keep(ok), "every third of the normal ones");
check(!t.keep(List.of(new Tail.Span(10, 110, false))), "exactly 100 is not slow");`, `import java.util.*;
class Tail {
    record Span(int start, int end, boolean error) { }
    private final int slowMs, nth;
    private int normal;
    Tail(int slowMs, int keepEveryNth) { this.slowMs = slowMs; nth = keepEveryNth; }
    boolean keep(List<Span> trace) {
        if (trace.isEmpty()) return false;
        if (trace.stream().anyMatch(Span::error)) return true;
        int from = trace.stream().mapToInt(Span::start).min().getAsInt(), to = trace.stream().mapToInt(Span::end).max().getAsInt();
        return to - from > slowMs || ++normal % nth == 0;
    }
}`],
],
'slos-alerting': [
  ['m', 'What is an SLI?', ['A contract', 'A measurement, usually good events / valid events', 'An alarm', 'A dashboard'], 1, 'The indicator; the objective is the target for it.'],
  ['m', 'What is the difference between SLO and SLA?', ['The SLO is an internal target, the SLA a contract with consequences', 'None', 'The SLA is stricter', 'The SLO is only for databases'], 0, 'The SLO should be stricter so that you notice earlier.'],
  ['m', 'How much downtime does 99.9 % allow in 30 days?', ['4 minutes', '7 hours', '43 minutes', '1 minute'], 2, '0.001 × 43,200 minutes.'],
  ['m', 'Why is 100 % a bad target?', ['It cannot be measured', 'It is illegal', 'Prometheus cannot calculate it', 'It is unaffordable, and users do not notice the difference'], 3, 'And it would forbid every change.'],
  ['m', 'What is an error budget?', ['Money for repairs', 'The number of failures the SLO permits', 'The number of open bugs', 'The size of the log'], 1, '(1 − SLO) × events.'],
  ['m', 'The error budget is used up. What follows?', ['What was agreed: usually only repairs, no new features', 'The SLO is lowered', 'Nothing', 'The service is switched off'], 0, 'Without an agreement the number has no effect.'],
  ['m', 'What does burn rate 1 mean?', ['Total failure', 'No errors', 'The budget is used up exactly at the end of the period', 'One error per second'], 2, 'So no reason to wake anybody.'],
  ['m', 'Which is a good SLI for a shop?', ['CPU usage', 'Number of pods', 'Heap after GC', 'Share of successful orders'], 3, 'It is what the user experiences.'],
  ['m', 'Where is availability measured most honestly?', ['In the service’s own log', 'As close as possible to the user, for example at the load balancer', 'In the database', 'On the developer’s machine'], 1, 'A dead service does not count its own failures.'],
  ['m', 'Why alert with a long and a short window?', ['Long: it matters. Short: it is still going on', 'Because of the time zones', 'To have two messages', 'For the SLA'], 0, 'So a blip stays quiet and the alarm ends soon.'],
  ['m', 'What does `for: 5m` do in a Prometheus rule?', ['It mutes for 5 minutes', 'It averages 5 minutes', 'The condition must hold without interruption for 5 minutes', 'It repeats every 5 minutes'], 2, 'Until then the alert is pending.'],
  ['m', 'A rule `orders < 1` stays silent although the application is dead. Why?', ['for is too long', 'The unit is wrong', 'The Alertmanager is off', 'Without a time series the expression has no result'], 3, 'absent() or up == 0 catches this.'],
  ['m', 'For which alert may you wake somebody?', ['CPU over 80 %', 'Users are affected and somebody can act now', 'A single 500', 'A new version is available'], 1, 'Everything else is a ticket or a dashboard.'],
  ['m', 'What does inhibition do in the Alertmanager?', ['It suppresses symptoms while the cause is firing', 'It deletes rules', 'It delays all alerts', 'It sends twice'], 0, 'DatabaseDown silences 60 latency warnings.'],
  ['m', 'What is grouping for?', ['Sorting by name', 'Encrypting', 'Many related alerts become one message', 'Assigning teams'], 2, 'So that a failure rings once and not 60 times.'],
  ['m', 'What belongs with every alert?', ['A stack trace', 'The source code', 'An apology', 'A link to the runbook'], 3, 'At three in the morning nobody wants to guess.'],
  ['m', 'Five services in series, each 99.9 %. Together?', ['99.9 %', 'About 99.5 %', '99.99 %', '95 %'], 1, 'The availabilities are multiplied.'],
  ['m', 'What is a dead man’s switch in monitoring?', ['An alert that always fires and whose absence is reported', 'A server that is off', 'A silence', 'An emergency stop for deployments'], 0, 'So you notice when the monitoring itself is dead.'],
  ['m', 'Why does an SLO fit poorly for 50 orders a day?', ['It is too expensive', 'Prometheus needs 1,000', 'A single error is already 2 %', 'It fits perfectly'], 2, 'Then use longer periods or synthetic requests.'],
  ['m', 'An alert has fired 100 times this month, and nobody has ever done anything. What now?', ['Louder ringtone', 'Send it to more people', 'Ignore it', 'Delete or change it'], 3, 'It teaches people to ignore alerts.'],
  ['o', `System.out.println(Math.round((1 - 0.99) * 30 * 24 * 60) + " " + Math.round((1 - 0.9999) * 30 * 24 * 60 * 60));`, ['43 259', '432 259', '432 4', '4320 26'], 1, '432 minutes at 99 %, 259 seconds at 99.99 %.'],
  ['o', `double slo = 0.999, errors = 0.006;
System.out.printf(Locale.US, "%.1f%n", errors / (1 - slo));`, ['6.0', '0.6', '60.0', '5.9'], 0, 'Six times faster than permitted.'],
  ['o', `double burn = 14.4;
System.out.printf(Locale.US, "%.0f %.0f%n", 30 * 24 / burn, 100 * burn / (30 * 24));`, ['14 2', '720 14', '2 50', '50 2'], 3, 'Empty after 50 hours; 2 % of it per hour.'],
  ['o', `double all = 1;
for (int i = 0; i < 5; i++) all *= 0.999;
System.out.printf(Locale.US, "%.3f%n", all);`, ['0.999', '0.990', '0.995', '4.995'], 2, 'Dependencies in series multiply.'],
  ['o', `double down = 0.01;                      // each instance is down 1 % of the time, independently
System.out.printf(Locale.US, "%.4f%n", 1 - down * down);`, ['0.9900', '0.9999', '0.9801', '1.0000'], 1, 'Two in parallel: only down if both are.'],
  ['o', `long total = 12_000_000, bad = 7_200;
long allowed = Math.round(total * 0.001);
System.out.println(allowed + " " + 100 * (allowed - bad) / allowed + " %");`, ['12000 40 %', '12000 60 %', '1200 40 %', '7200 0 %'], 0, '7,200 of 12,000 used, 40 % left.'],
  ['o', `int since = -1, need = 2;
StringBuilder out = new StringBuilder();
int[] v = {0, 5, 0, 5, 5, 5, 0};
for (int m = 0; m < v.length; m++) {
    if (v[m] > 1) { if (since < 0) since = m; out.append(m - since >= need ? 'F' : 'p'); }
    else { since = -1; out.append('.'); }
}
System.out.println(out);`, ['.F.FFF.', '.p.ppp.', '.p.FFF.', '.p.ppF.'], 3, 'The interruption resets the time.'],
  ['o', `double v = Double.NaN;                   // no data
System.out.println((v < 1) + " " + (v >= 1) + " " + Double.isNaN(v));`, ['true false true', 'false true true', 'false false true', 'false false false'], 2, 'Neither rule fires; missing data must be asked for explicitly.'],
  ['o', `double[] min = new double[60];
for (int i = 57; i < 60; i++) min[i] = 0.05;          // 3 minutes with 5 % errors
double hour = Arrays.stream(min).sum() / 60, five = Arrays.stream(min, 55, 60).sum() / 5;
System.out.println((hour / 0.001 > 14.4) + " " + (five / 0.001 > 14.4));`, ['true true', 'false true', 'true false', 'false false'], 1, 'Long window 2.5, short window 30: together no page.'],
  ['o', `Map<String, List<String>> groups = new TreeMap<>();
for (String a : List.of("shop:Latency", "shop:Pool", "db:Down", "shop:Errors"))
    groups.computeIfAbsent(a.split(":")[0], k -> new ArrayList<>()).add(a.split(":")[1]);
System.out.println(groups.size() + " " + groups.get("shop").size());`, ['2 3', '4 1', '3 2', '1 4'], 0, 'Four alerts, two messages.'],
  ['o', `long good = 999_000, all = 1_000_000;                   // overall 99.9 %
long customerAll = 1_000, customerGood = 0;             // one customer
System.out.println(100.0 * good / all + " " + 100.0 * customerGood / customerAll);`, ['99.9 99.9', '99.0 0.0', '0.0 99.9', '99.9 0.0'], 3, 'The target is met, and one customer gets nothing at all.'],
  ['o', `double errorRate = 1.0, slo = 0.999;
int minutes = 0;
double sum = 0;
do { minutes++; sum += errorRate; } while (sum / 60 / (1 - slo) < 14.4);
System.out.println(minutes);`, ['60', '14', '1', '5'], 2, 'With a total failure the one-hour window is over the limit after one minute.'],
  ['t', 'Explain SLI, SLO, SLA and error budget with an example.', 'The SLI is the measurement: of all valid orders, the share answered successfully in under a second. The SLO is our target for it, say 99.9 % over 30 days. The SLA is the contract with the customer, for example 99.5 %, with a refund if we miss it; it is looser than the SLO, so that we have time to react.\nFrom the SLO follows the error budget: 0.1 % of the orders may fail, with twelve million requests 12,000. As long as something is left, we may take risks with releases. If it is used up, stability has priority, as agreed with product management beforehand. So the discussion about features or stability is led with a number.'],
  ['t', 'What is multi-window, multi-burn-rate alerting?', 'The burn rate is the error rate divided by the permitted one. At 14.4 a service with a 30-day target loses 2 % of its budget in one hour. An alert on one long window reacts reliably but stays red for up to an hour after the repair; one on a short window reacts to every hiccup.\nSo both must be above the limit: one hour and five minutes at 14.4, or six hours and thirty minutes at 6. The long window proves importance, the short one that it is still going on. Slower losses over days create a ticket. The result: fast alarm at a total failure, later at a small one, silence at blips, and limits that fit the target.'],
  ['t', 'How do you choose an SLO for a service that has none?', 'I start with the most important user journeys and ask what users would notice. For each I define one or two SLIs as good through valid, measured close to the user. Then I look at what was achieved in the last weeks, and set the target slightly below or at it, so that it is realistic, instead of inventing four nines.\nThen I check the dependencies, because I cannot be better than their product without a fallback. With product management I agree on what happens when the budget is empty. After a quarter we adjust: were there complaints although the target was met, it is too loose or measures the wrong thing; was it missed and nobody cared, it is too strict.'],
  ['t', 'Your team gets 300 alerts a week. How do you proceed?', 'I export the list and determine for each rule how often it fired and whether anyone acted. Rules that never led to an action are deleted, also those on CPU or single errors. For two or three central paths I introduce SLOs with burn-rate alerts, which cover most of the causes, because they look at the effect.\nThings with lead time, such as disks and certificates, become tickets. Grouping and inhibition turn failures of a dependency into a single message. Each remaining alert gets a responsible team and a runbook. Then a short weekly review of all pages with the question: useful, wrong or too late? The aim is fewer than a couple of real ones per shift.'],
  ['t', 'What does alerting on symptoms instead of causes mean?', 'A symptom is what users notice: orders fail, search is slow, data are outdated. A cause is something internal, such as high CPU, a full pool, a restarted pod. Causes are countless, and many do no harm; a machine with 90 % CPU may simply be well used. Symptoms are few, and they also catch causes that nobody has thought of.\nSo the phone rings only for symptoms, and causes are on the dashboard that one opens to search. The exception are causes that will surely become a failure and need time: a disk that is full in four hours, an expiring certificate. They get an alert with a forecast, usually as a ticket in working hours.'],
  ['t', 'Which traps are there when writing Prometheus alert rules?', 'Missing data: a comparison with a series that does not exist gives nothing, so the alert is silent exactly when the application is dead. I add absent or watch up. Division by zero at night with no traffic gives NaN. A for that is too long delays everything; one that is too short causes flapping, against which keep_firing_for also helps.\nRates over a window shorter than about four scrape intervals are unreliable. A counter that appears with the first error has no increase, so I register it with 0. Labels such as pod create a separate alert for each pod, so I aggregate. And rules belong in version control with tests by promtool, since an untested alert is just a hope.'],
  ['t', 'Why does each additional nine cost so much more?', 'At 99.9 % there are 43 minutes a month for failures, enough for a person to be woken, understand and roll back. At 99.99 % there are four minutes, so recognition and repair must be automatic: several zones, failover, gradual deployments that take themselves back, tested regularly.\nAt the same time every dependency has to be just as good or replaceable, since availabilities multiply, and rare causes such as DNS, certificates or a cloud region come into play. The operation also changes, with more people on call and more tests. The benefit shrinks: the user’s own network often has less than 99.9 %. So the target should be an economic decision for each path, not a matter of pride.'],
  ['t', 'How do you define an SLI for latency?', 'Not as an average and not as a percentile curve, but as a share: requests answered successfully in under 300 ms, divided by all valid ones, with the target 99 % for example. Such shares can be added over time and instances, give an error budget, and fit the same burn-rate alerts as availability.\nTechnically I set a histogram bucket exactly at the limit, so the number is exact. I decide what counts: 4xx caused by the client and health checks do not, timeouts do count as bad. Often two limits are useful: 90 % under 100 ms for the usual feeling and 99 % under a second for the tail. Slow endpoints such as exports get their own target.'],
  ['t', 'The SLO is met, but customers complain. What could be the reason?', 'The indicator measures something other than what users experience. Perhaps it is recorded in the service, and errors at the gateway, DNS or in the browser are missing. Perhaps the service answers 200 with an error message in the body. Or the average hides a group: one large customer or one country has 100 % errors and hardly counts in the total.\nMaybe the target is too loose, or a path is missing, such as mail dispatch. I compare the complaints with traces of these users, look at the SLI by customer, region and endpoint, and add a synthetic test from outside. Then the SLI is corrected; complaints without a trace in the SLI are the best test of its quality.'],
  ['t', 'What makes a good on-call practice?', 'Few alerts that all need action, each with a runbook, a dashboard and a responsible team. A rota with enough people, compensation, and a second person as escalation. Whoever is on call has the right and the tools to roll back, switch features off and wake others.\nAfter each incident there is a review without blame, with measures that are really scheduled. The number of pages per shift is measured, and if there are more than a few, repairs take priority over features. Developers of the service take part themselves, because then the causes disappear. New colleagues first ride along. And a drill twice a year shows whether the runbooks are still right.'],
  ['c', 'Error budget', 'Write `class Budget { static long allowed(double slo, long valid) ; static double leftPercent(double slo, long valid, long bad) ; static double burnRate(double slo, long valid, long bad) }`. `allowed` is rounded, `leftPercent` may be negative (12,000 allowed, 18,000 bad → −50). Without events: left 100, burn 0.', `class Budget {
    static long allowed(double slo, long valid) { return (long) (slo * valid); }
    static double leftPercent(double slo, long valid, long bad) { return 0; }
    static double burnRate(double slo, long valid, long bad) { return 0; }
}`, `checkEq(12000L, Budget.allowed(0.999, 12_000_000), "allowed");
check(Math.abs(Budget.leftPercent(0.999, 12_000_000, 7_200) - 40) < 1e-6, "40 % left");
check(Math.abs(Budget.leftPercent(0.999, 12_000_000, 18_000) + 50) < 1e-6, "overdrawn");
check(Math.abs(Budget.burnRate(0.999, 10_000, 60) - 6) < 1e-6, "burn 6");
check(Math.abs(Budget.burnRate(0.95, 100, 100) - 20) < 1e-6, "total failure at 95 %");
checkEq(100.0, Budget.leftPercent(0.999, 0, 0), "no events: left"); checkEq(0.0, Budget.burnRate(0.999, 0, 0), "no events: burn");`, `class Budget {
    static long allowed(double slo, long valid) { return Math.round((1 - slo) * valid); }
    static double leftPercent(double slo, long valid, long bad) { return 100 - 100 * burnRate(slo, valid, bad); }
    static double burnRate(double slo, long valid, long bad) { return valid == 0 ? 0 : (double) bad / valid / (1 - slo); }
}`],
  ['c', 'Two windows', 'Write `class Pager` with constructor `Pager(double slo, double limit, int longMin, int shortMin)` and `boolean minute(long valid, long bad)`: is called once per minute and says whether both windows burn at **≥** `limit`. Windows count events (sum of bad / sum of valid); at the start they contain fewer minutes; without events the burn rate is 0.', `class Pager {
    Pager(double slo, double limit, int longMin, int shortMin) { }
    boolean minute(long valid, long bad) { return bad > 0; }
}`, `Pager p = new Pager(0.99, 10, 6, 2);                 // page from 10 % errors in 6 and in 2 minutes
StringBuilder s = new StringBuilder();
long[] bad = {0, 0, 0, 0, 0, 0, 30, 0, 0, 40, 40, 0, 0, 0};
for (long b : bad) s.append(p.minute(100, b) ? 'P' : '.');
checkEq(".........PPP..", s.toString(), "blip quiet, incident pages, ends soon");
Pager q = new Pager(0.99, 10, 60, 5);
check(!q.minute(0, 0), "no traffic");
check(q.minute(100, 100), "total failure at once");
Pager r = new Pager(0.99, 10, 3, 3);
r.minute(1000, 0); check(!r.minute(10, 10), "weighted by events");`, `import java.util.*;
class Pager {
    private final double slo, limit;
    private final int longMin, shortMin;
    private final Deque<long[]> last = new ArrayDeque<>();       // newest first
    Pager(double slo, double limit, int longMin, int shortMin) { this.slo = slo; this.limit = limit; this.longMin = longMin; this.shortMin = shortMin; }
    boolean minute(long valid, long bad) {
        last.addFirst(new long[]{valid, bad});
        if (last.size() > longMin) last.removeLast();
        return burn(longMin) >= limit - 1e-9 && burn(shortMin) >= limit - 1e-9;
    }
    private double burn(int minutes) {
        long valid = 0, bad = 0;
        int i = 0;
        for (long[] m : last) { if (i++ == minutes) break; valid += m[0]; bad += m[1]; }
        return valid == 0 ? 0 : (double) bad / valid / (1 - slo);
    }
}`],
  ['c', 'for and no data', 'Write `class Watch` with constructor `Watch(double min, int forMinutes)` and `String minute(Double value)`: alert when the value is **below** `min` or missing (`null`). Returns `"ok"`, `"pending"` or `"firing"`; firing when the condition has held for `forMinutes` minutes since it first became true (0 = at once). One good value resets.', `class Watch {
    Watch(double min, int forMinutes) { }
    String minute(Double value) { return value < 1 ? "firing" : "ok"; }
}`, `Watch w = new Watch(1, 2);
StringBuilder s = new StringBuilder();
for (Double v : new Double[]{5.0, 0.0, 0.0, 3.0, 0.0, null, null, null, 1.0}) s.append(w.minute(v).charAt(0));
checkEq("oppoppffo", s.toString(), "missing data count as bad, good value resets, equal to min is ok");
checkEq("firing", new Watch(1, 0).minute(0.5), "at once");`, `class Watch {
    private final double min;
    private final int forMinutes;
    private int held = -1;
    Watch(double min, int forMinutes) { this.min = min; this.forMinutes = forMinutes; }
    String minute(Double value) {
        if (value != null && value >= min) { held = -1; return "ok"; }
        held++;
        return held >= forMinutes ? "firing" : "pending";
    }
}`],
],
};
