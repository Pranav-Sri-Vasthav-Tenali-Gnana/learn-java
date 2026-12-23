import { lesson } from '../mk.js';
export default {
'logging': lesson({
  min: 24,
  learn: ['Explain façade and implementation: SLF4J, Logback, Log4j2', 'Choose the right level and set it per package', 'Write structured logs that a machine can search', 'Put a trace id on every line with the MDC', 'Keep secrets and forged lines out of the log', 'Stop logging from slowing down or stopping the application'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['app', 'Your code', 'code', 'log.info(…)'], ['api', 'SLF4J', 'layers', 'façade: logger, MDC'], ['impl', 'Logback', 'gear', 'level, pattern, appender'], ['out', 'stdout', 'doc', 'one line = one event'], ['store', 'Log store', 'search', 'Loki, Elasticsearch']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'LOG', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two in the morning, and only the log knows',
      p: ['A customer paid, but there is no order. The debugger does not help, because it happened yesterday on a machine that no longer exists. All you have are the lines that somebody decided to write months ago. If they say `error in service` and `null`, the night will be long. If they say which order, which step, which reply and how long it took, you find the cause in five minutes.',
          'So a log is a user interface, and its user is you, tired and in a hurry. This lesson is about the tools (SLF4J, Logback, Log4j2), and even more about the decisions: what deserves a line, at which level, with which fields, and what must never be written at all.'],
      c: ['key', 'Write each log line for the person who will search for it at two in the morning.'], on: ['app'], note: 'log.info("order {} paid", id)   →   … search: orderId = 4711', m: ['what happened?', 'lines with fields', '“error in service”'] },
    { tag: 'CONCEPT', n: 'Façade', h: 'SLF4J is the interface, Logback the implementation',
      p: ['Your code only knows **SLF4J**: `LoggerFactory.getLogger(…)`. Which library really writes is decided by the jar on the classpath. **Logback** is what Spring Boot brings along; **Log4j2** is the alternative with its own strengths in asynchronous logging. So a library must depend on `slf4j-api` only and never drag in an implementation, otherwise the application ends up with two.',
          'Old libraries write to Log4j 1, commons-logging or `java.util.logging`. **Bridges** such as `jul-to-slf4j` redirect them, so that everything lands in one place with one configuration. If you see “multiple SLF4J providers” at start, two implementations are on the classpath: find the second with `mvn dependency:tree` and exclude it. If you see “no providers”, all logs go into nothing.'],
      table: [['Part', 'Role'], ['slf4j-api', 'interface, the only thing your code imports'], ['logback-classic', 'implementation, default in Spring Boot'], ['log4j-core + log4j-slf4j2-impl', 'the other implementation'], ['jul-to-slf4j', 'bridge from java.util.logging']],
      c: ['warn', 'A library ships the interface, only the application chooses the implementation.'], on: ['api', 'impl'], f: [['app', 'api', 'good', 'log.info'], ['api', 'impl', 'good', 'event']], note: 'private static final Logger log = LoggerFactory.getLogger(OrderService.class);', m: ['who writes?', 'jar on the classpath', 'two providers'] },
    { tag: 'CONCEPT', n: 'Levels', h: 'A level is a promise about who has to do something',
      p: ['**ERROR**: something failed and a person should look at it. **WARN**: strange, but the application coped, for example a retry succeeded. **INFO**: a business event worth knowing in normal operation, such as “order paid”. **DEBUG**: details for developers, off in production. **TRACE**: nearly every step.',
          'The most common mistake is ERROR for things that nobody can or needs to fix. A customer types a wrong password: that is INFO. The card is declined: INFO or WARN. If there are 3,000 ERROR lines a day, nobody looks any more, and the one important line drowns. A good test: would you want to be woken by this line? If not, it is not an ERROR.'],
      table: [['Level', 'Meaning', 'Example'], ['ERROR', 'a person has to act', 'payment lost, data inconsistent'], ['WARN', 'coped, but suspicious', '3rd attempt succeeded'], ['INFO', 'business event', 'order 4711 paid'], ['DEBUG', 'for developers', 'query parameters, decisions']],
      c: ['key', 'ERROR means: somebody has to do something. A wrong password is not an error.'], on: ['impl'], o: { mem: { l: 'ONE DAY', c: ['ERROR 2 (real)', 'WARN 40', 'INFO 200,000'], hl: [0] } }, note: 'Would I want to be woken by it? No → not ERROR', m: ['how bad?', 'who must act', '3,000 ERRORs a day'] },
    { tag: 'THEORY', n: 'Hierarchy', h: 'Loggers form a tree, and levels are inherited',
      p: ['A logger is called like its class, and the dots form a tree: `shop.order.OrderService` hangs under `shop.order`, then `shop`, then `ROOT`. If a logger has no level, it takes that of the nearest parent that has one. So two lines are enough: `ROOT = WARN` keeps the libraries quiet, `shop = INFO` lets your own code speak. In the code tab you see the **effective** level of each.',
          'In Spring Boot this is `logging.level.shop=INFO`. It can also be changed at run time: `POST /actuator/loggers/shop.order` with `{"configuredLevel":"DEBUG"}`, and the details appear without a restart. Afterwards set it back with `null`. Lower levels in production only for one package and a few minutes, otherwise the disk or the bill grows quickly.'],
      c: ['tip', 'Turn on DEBUG for one package at run time through Actuator, not by a new deployment.'], on: ['impl'], o: { mem: { l: 'TREE', c: ['ROOT WARN', 'shop INFO', 'shop.order → inherits INFO'], hl: [2] } }, note: 'logging.level.root=warn   logging.level.shop=info', m: ['which level applies?', 'nearest parent', 'DEBUG for everything'] },
    { tag: 'CONCEPT', n: 'Placeholders', h: 'Placeholders, and what they do not save',
      p: ['Write `log.debug("basket {}", basket)`, not `"basket " + basket`. With the plus sign the text is built **always**, even if DEBUG is off. With the placeholder, SLF4J checks the level first and only then calls `toString()`. The third advantage: the pattern stays the same for all orders, so a log store can group the lines.',
          'But the **argument** itself is evaluated by Java before the call. `log.debug("{}", loadBasket())` runs the query every time. The code tab counts it: `rendered 1 time(s) for nothing`. For this there is the fluent API of SLF4J 2: `log.atDebug().addArgument(() -> loadBasket()).log("…")`, where the supplier only runs if the level is on. An exception goes at the end as the **last argument, without a placeholder**; then the complete stack trace appears.'],
      c: ['warn', '`log.error("failed: {}", e.getMessage())` throws the stack trace away. Pass `e` as the last argument.'], on: ['app', 'api'], bad: ['out'], note: 'log.error("payment for {} failed", id, e);   // e last, no {} for it', m: ['cheap when off?', '{} or a supplier', 'method call as an argument'] },
    { tag: 'CONCEPT', n: 'Structured', h: 'Structured logs: fields instead of prose',
      p: ['`Order 4711 of ana paid after 38 ms` is nice to read and awful to search. With **structured logging** every event is a JSON object: `{"message":"order paid","orderId":4711,"ms":38}`. Now the log store can filter `orderId = 4711`, compute the average of `ms`, and group by `message`, without anybody writing regular expressions.',
          'In SLF4J 2 the fields are added with `log.atInfo().addKeyValue("orderId", 4711).log("order paid")`. In Spring Boot one property is enough for JSON: `logging.structured.format.console=ecs`; `gelf` and `logstash` exist as well. Locally leave the property off and read normal text. Agree on names in the team: if one service says `orderId`, another `order_id` and the third `id`, the search is over before it begins.'],
      c: ['key', 'A constant message plus fields. What changes belongs in a field, not in the text.'], on: ['impl', 'out'], f: [['impl', 'out', 'good', 'JSON']], o: { mem: { l: 'EVENT', c: ['message: order paid', 'orderId: 4711', 'ms: 38'], hl: [1] } }, note: 'logging.structured.format.console=ecs', m: ['how to search?', 'JSON fields', 'regex over prose'], hub: [['rest', 'logging-tracing']] },
    { tag: 'SOLUTION', n: 'MDC', h: 'MDC: one id on every line of a request',
      p: ['100 requests run at the same time, and their lines are mixed. Which belong together? The **MDC** (mapped diagnostic context) is a map per thread. A filter at the entrance puts in `traceId`, and from then on every line of this thread contains it, even those of libraries that know nothing about it. With tracing in Spring Boot, `traceId` and `spanId` are filled in automatically.',
          'Two traps. First, **clean up**: threads in a pool live on, and whoever forgets to remove the entry gives the next customer the id of the last. `MDC.putCloseable` in a try-with-resources does this by itself. Second, the MDC is a `ThreadLocal`: in `@Async`, `CompletableFuture` and executors it is **empty**. The code tab shows the line `[none]` in the pool and the same with a wrapper. In Spring you use a `ContextPropagatingTaskDecorator` for this.'],
      c: ['warn', 'The MDC belongs to the thread: remove it at the end, and carry it over to other threads.'], on: ['api'], bad: ['app'], o: { mem: { l: 'MDC', c: ['http-1: traceId a1b2', 'pool-1: (empty)', 'pool-2: old id!'], hl: [1, 2] } }, note: 'try (var c = MDC.putCloseable("traceId", id)) { chain.doFilter(req, res); }', m: ['whose line?', 'MDC with traceId', 'thread pools'] },
    { tag: 'PROBLEM', n: 'Secrets', h: 'What must never get into the log',
      p: ['Logs are copied into many systems, kept for a long time and read by many people. So passwords, tokens, card numbers and complete request bodies have no place there; with personal data there is also the law, since nobody deletes a customer from log archives. The usual way in is harmless: `log.debug("request {}", dto)`, and the record’s `toString()` prints the password along with everything else.',
          'Protect yourself in layers: types for secrets whose `toString()` returns `***`, an allow-list of fields instead of whole objects, and a masking rule in the appender as the last net. The second danger is **log forging**: a user name with a line break creates a second, faked line. With JSON, line breaks are escaped, as the second code tab shows. And Log4Shell in 2021 taught that a logging library must never interpret what it writes; so keep it up to date.'],
      c: ['warn', 'Never log whole requests or objects. Choose the fields.'], bad: ['out', 'store'], o: { mem: { l: 'IN THE LOG', c: ['card=4111 1111 … ✗', 'card=*** ✓', 'user="ana\\n{…}" ✓'], hl: [0] } }, note: 'record Secret(String value) { public String toString() { return "***"; } }', m: ['may this be here?', 'allow-list, masking', 'toString of a DTO'] },
    { tag: 'CONCEPT', n: 'Exceptions', h: 'Log an exception once, at the place where it is handled',
      p: ['A pattern in many projects: the repository catches, logs, throws again; the service catches, logs, throws again; the controller logs once more. One failure becomes three stack traces with 200 lines each, and whoever counts errors counts three times. The rule: **either log or throw**. Whoever passes the exception on adds context to it: `throw new PaymentException("order " + id, e)`.',
          'It is logged where the journey ends: in the `@RestControllerAdvice`, in the listener, in the scheduler. There you know whether it matters. A 404 needs no stack trace. A declined card is a business result. A `NullPointerException` is an ERROR with the complete trace. And never leave `catch (Exception e) { }` empty; that is how errors disappear for ever.'],
      c: ['key', 'Log or rethrow, never both.'], on: ['app'], bad: ['out'], note: 'catch (SQLException e) { throw new OrderStoreException("order " + id, e); }   // no log here', m: ['log here?', 'at the edge, once', 'log and rethrow'] },
    { tag: 'THEORY', n: 'Asynchronous', h: 'When logging slows the application down',
      p: ['A log line costs a few microseconds, as long as the target keeps up. If the disk is slow or the terminal hangs, every thread waits in the same appender behind a lock. An **AsyncAppender** puts a queue in between: the request thread only drops the event into it, and one other thread writes. Log4j2 does this with a ring buffer and without locks, which is where its reputation for speed comes from.',
          'A queue raises the usual question: what if it is full? Logback begins to drop TRACE, DEBUG and INFO when only 20 % is free, and otherwise **blocks**. With `neverBlock=true` it drops everything. The second code tab plays through this: three INFO lines are lost, and all the errors stay. And at a crash, what is in the queue is lost, perhaps exactly the line you need. So use asynchronous logging when you have measured a problem, not by default.'],
      c: ['tip', 'Asynchronous logging exchanges safety for speed: decide what may be lost.'], on: ['impl'], bad: ['out'], o: { mem: { l: 'QUEUE 10', c: ['8 queued', 'INFO → dropped', 'ERROR → kept'], hl: [1] } }, note: '<appender name="ASYNC" class="ch.qos.logback.classic.AsyncAppender"> queueSize, discardingThreshold, neverBlock', m: ['slow disk?', 'queue in between', 'blocks or loses'] },
    { tag: 'CONCEPT', n: 'Where to', h: 'Write to stdout and let the platform collect',
      p: ['In a container the application writes to **standard output**, and no files. An agent on the machine (Fluent Bit, the OpenTelemetry Collector, Alloy) collects the lines and sends them to a store: Loki, Elasticsearch, CloudWatch. So the application does not need to know where its logs go, and a dying pod does not take them along. Rotating files belong to classic servers.',
          'Logs cost money: by volume and retention. A health check every five seconds in 50 pods gives 860,000 useless lines a day. So exclude such paths, keep INFO sparse, and take samples of frequent lines. If you count something from logs (“number of orders per minute”), use a **metric**, which is far cheaper. The log explains the single case, the metric shows the crowd.'],
      table: [['Question', 'Tool'], ['how many, how fast, how often?', 'metric'], ['where was the time lost?', 'trace'], ['what exactly happened to order 4711?', 'log']],
      c: ['key', 'Containers: stdout as JSON, collected by the platform.'], on: ['out', 'store'], f: [['out', 'store', 'good', 'agent']], note: 'app → stdout → agent → Loki / Elasticsearch → Grafana / Kibana', m: ['which file?', 'none: stdout', 'counting with logs'], hub: [['sys', 'observability']] },
    { tag: 'CASE', n: 'Case', h: 'Case: the log that brought down the shop',
      p: ['On Friday evening all pods hang. CPU is low, the database is idle. In the thread dump 180 of 200 Tomcat threads stand in the state BLOCKED at `OutputStreamAppender.append`. What happened: a colleague had turned on `logging.level.org.hibernate=TRACE` two hours earlier, to look for an error. Every query wrote 60 lines, the log agent could not keep up, the pipe was full, and `write` waited.',
          'The immediate remedy: the level back to WARN through Actuator, and after seconds everything was running. The lasting ones: DEBUG only for one package and with an end time, an asynchronous appender with `neverBlock` for the noisy part, an alarm on the volume of logs per service, and a limit in the agent. The lesson: standard output is a resource with limited throughput as well, and whoever writes to it can get stuck.'],
      c: ['warn', 'Logging is I/O: many threads in `append` means that the target is too slow.'], bad: ['impl', 'out'], o: { mem: { l: 'THREADS', c: ['180 BLOCKED in append', '20 free', 'CPU 5 %'], hl: [0] } }, note: 'jcmd <pid> Thread.print | grep -c "OutputStreamAppender"', m: ['why does it hang?', 'thread dump', 'TRACE for a library'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Good logging is mostly restraint: few lines, constant messages, fields with fixed names, one id through everything. If you remember only one habit: after every incident ask which line would have shortened the search, and add exactly that one.',
          'In interviews you are often asked about SLF4J against Logback, placeholders, and the MDC with thread pools. Whoever can also say what does not belong in a log, and why ERROR is so often used wrongly, sounds like somebody who has been on call.'],
      table: [['Topic', 'Rule'], ['dependency', 'code knows only SLF4J'], ['level', 'ERROR = somebody must act'], ['text', 'constant message + fields'], ['exception', 'last argument, logged once'], ['context', 'MDC: remove it, carry it over'], ['secrets', 'choose fields, mask, escape'], ['target', 'stdout as JSON'], ['counting', 'with metrics, not logs']],
      c: ['key', 'After every incident: which line was missing?'], on: ['app', 'store'], note: 'event = time + level + logger + traceId + message + fields', m: ['what remains?', '8 rules', 'too much, too vague'] },
  ],
  code: { title: 'JAVA', name: 'LogShop.java', lib: 'SLF4J 2, Logback 1.6', src: `import ch.qos.logback.classic.*;
import ch.qos.logback.classic.encoder.PatternLayoutEncoder;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import org.slf4j.*;

public class LogShop {
    private static final org.slf4j.Logger log = LoggerFactory.getLogger("shop.order.OrderService");

    // What logback.xml normally does: an appender with a pattern, and levels per package.
    static LoggerContext configure() {
        var ctx = (LoggerContext) LoggerFactory.getILoggerFactory();
        ctx.reset();
        var layout = new PatternLayoutEncoder();
        layout.setContext(ctx);
        layout.setCharset(StandardCharsets.UTF_8);
        layout.setPattern("%-5level [%X{traceId:-none}] %logger{0} : %msg %kvp%n%ex{short}");
        layout.start();
        var console = new ConsoleAppender<ILoggingEvent>();
        console.setContext(ctx);
        console.setEncoder(layout);
        console.start();
        ctx.getLogger("ROOT").addAppender(console);
        ctx.getLogger("ROOT").setLevel(Level.WARN);
        ctx.getLogger("shop").setLevel(Level.INFO);
        return ctx;
    }

    static int rendered;
    static String expensive() { rendered++; return "the complete basket"; }

    // MDC lives in a ThreadLocal, so a pool thread knows nothing of it unless we carry it over.
    static Runnable withMdc(Runnable work) {
        Map<String, String> caller = MDC.getCopyOfContextMap();
        return () -> {
            Map<String, String> before = MDC.getCopyOfContextMap();
            if (caller == null) MDC.clear(); else MDC.setContextMap(caller);
            try { work.run(); }
            finally { if (before == null) MDC.clear(); else MDC.setContextMap(before); }
        };
    }

    public static void main(String[] args) throws Exception {
        LoggerContext ctx = configure();

        System.out.println("1 levels: root WARN, shop INFO");
        log.info("order {} for {} EUR", 4711, 49.9);
        log.debug("not visible");
        LoggerFactory.getLogger("org.hibernate.SQL").info("not visible, root is WARN");
        System.out.println("  effective: " + ctx.getLogger("shop.order.OrderService").getEffectiveLevel()
                + ", hibernate: " + ctx.getLogger("org.hibernate.SQL").getEffectiveLevel());

        System.out.println("2 an argument is always evaluated, a supplier is not");
        log.debug("basket: {}", expensive());
        log.atDebug().addArgument(() -> expensive()).log("basket: {}");
        System.out.println("  rendered " + rendered + " time(s) for nothing");

        System.out.println("3 context for every line");
        try (var c = MDC.putCloseable("traceId", "a1b2")) {
            log.info("payment started");
            try (var pool = Executors.newSingleThreadExecutor()) {
                pool.submit(() -> log.info("in the pool, without help")).get();
                pool.submit(withMdc(() -> log.info("in the pool, carried over"))).get();
            }
        }
        log.info("request is over");

        System.out.println("4 fields instead of prose");
        log.atInfo().addKeyValue("orderId", 4711).addKeyValue("ms", 38).log("order paid");

        System.out.println("5 exceptions: last argument, without a placeholder");
        var e = new IllegalStateException("card declined");
        log.warn("payment for {} failed: {}", 4711, e.getMessage());
        e.setStackTrace(new StackTraceElement[]{new StackTraceElement("shop.Pay", "charge", "Pay.java", 42)});
        log.error("payment for {} failed", 4711, e);

        System.out.println("6 level changed while running");
        ctx.getLogger("shop.order").setLevel(Level.DEBUG);
        log.debug("now visible");
    }
}`, out: `1 levels: root WARN, shop INFO
INFO  [none] OrderService : order 4711 for 49.9 EUR 
  effective: INFO, hibernate: WARN
2 an argument is always evaluated, a supplier is not
  rendered 1 time(s) for nothing
3 context for every line
INFO  [a1b2] OrderService : payment started 
INFO  [none] OrderService : in the pool, without help 
INFO  [a1b2] OrderService : in the pool, carried over 
INFO  [none] OrderService : request is over 
4 fields instead of prose
INFO  [none] OrderService : order paid orderId="4711" ms="38"
5 exceptions: last argument, without a placeholder
WARN  [none] OrderService : payment for 4711 failed: card declined 
ERROR [none] OrderService : payment for 4711 failed 
java.lang.IllegalStateException: card declined
	at shop.Pay.charge(Pay.java:42)
6 level changed while running
DEBUG [none] OrderService : now visible`, note: 'Logback configured in code instead of XML: levels per package, lazy arguments, MDC and its loss in a pool, key-value fields, exceptions, and a level changed while the program runs.' },
  codes: [
    { title: 'JAVA', name: 'MiniLog.java', src: `import java.util.*;

public class MiniLog {
    enum Level { DEBUG, INFO, WARN, ERROR }
    record Event(Level level, String logger, String message, Map<String, Object> fields) { }

    // The level of a logger: its own, or that of the nearest parent that has one.
    static final Map<String, Level> levels = new TreeMap<>(Map.of("", Level.WARN, "shop", Level.INFO));
    static Level effective(String logger) {
        for (String n = logger; ; n = n.contains(".") ? n.substring(0, n.lastIndexOf('.')) : "") {
            Level l = levels.get(n);
            if (l != null) return l;
        }
    }

    static String format(String pattern, Object... args) {
        StringBuilder sb = new StringBuilder();
        int from = 0;
        for (Object a : args) {
            int at = pattern.indexOf("{}", from);
            if (at < 0) break;
            sb.append(pattern, from, at).append(a);
            from = at + 2;
        }
        return sb.append(pattern.substring(from)).toString();
    }

    // One event = one line of JSON. Line breaks are escaped, so nobody can forge a second line.
    static String json(Event e) {
        Map<String, Object> all = new LinkedHashMap<>();
        all.put("level", e.level()); all.put("logger", e.logger()); all.put("message", e.message());
        e.fields().forEach((k, v) -> all.put(k, SECRET.contains(k) ? "***" : v));
        StringJoiner j = new StringJoiner(",", "{", "}");
        all.forEach((k, v) -> j.add("\\"" + k + "\\":" + (v instanceof Number ? v : "\\"" + escape(v.toString()) + "\\"")));
        return j.toString();
    }
    static final Set<String> SECRET = Set.of("password", "card", "token");
    static String escape(String s) { return s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n").replace("\\r", "\\\\r"); }

    // An asynchronous appender: a bounded queue in front of the slow disk. Under pressure it sheds the unimportant.
    static class AsyncQueue {
        final Deque<Event> queue = new ArrayDeque<>();
        final int capacity; int dropped;
        AsyncQueue(int capacity) { this.capacity = capacity; }
        void offer(Event e) {
            boolean nearlyFull = capacity - queue.size() <= capacity / 5;
            if (queue.size() == capacity || nearlyFull && e.level().compareTo(Level.WARN) < 0) dropped++;
            else queue.add(e);
        }
    }

    public static void main(String[] args) {
        for (String l : List.of("shop.order.OrderService", "shop", "org.hibernate.SQL"))
            System.out.println(l + " -> " + effective(l));
        levels.put("shop.order", Level.DEBUG);
        System.out.println("after a change: " + effective("shop.order.OrderService"));

        System.out.println(format("order {} for {}", 4711, "ana") + " | " + format("{} of {}", 3) + " | " + format("no placeholder", "lost"));

        String evil = "ana\\n{\\"level\\":\\"INFO\\",\\"message\\":\\"admin logged in\\"}";
        System.out.println(json(new Event(Level.WARN, "shop.Login", "failed login", new LinkedHashMap<>(Map.of("user", evil)))));
        Map<String, Object> f = new LinkedHashMap<>();
        f.put("orderId", 4711); f.put("card", "4111 1111 1111 1111");
        System.out.println(json(new Event(Level.INFO, "shop.Pay", "paid", f)));

        AsyncQueue q = new AsyncQueue(10);
        for (int i = 1; i <= 12; i++) q.offer(new Event(i % 4 == 0 ? Level.ERROR : Level.INFO, "x", "" + i, Map.of()));
        System.out.println("queued " + q.queue.size() + ", dropped " + q.dropped + ", errors kept "
                + q.queue.stream().filter(e -> e.level() == Level.ERROR).count());
    }
}`, out: `shop.order.OrderService -> INFO
shop -> INFO
org.hibernate.SQL -> WARN
after a change: DEBUG
order 4711 for ana | 3 of {} | no placeholder
{"level":"WARN","logger":"shop.Login","message":"failed login","user":"ana\\n{\\"level\\":\\"INFO\\",\\"message\\":\\"admin logged in\\"}"}
{"level":"INFO","logger":"shop.Pay","message":"paid","orderId":4711,"card":"***"}
queued 9, dropped 3, errors kept 3`, note: 'The ideas in plain Java: inherited levels, placeholders, JSON with escaping against forged lines, masking, and a bounded queue that drops INFO before ERROR.' },
    { title: 'YAML', name: 'application.yaml', src: `logging:
  level:
    root: warn
    shop: info
  structured:
    format:
      console: ecs            # JSON for the log store; leave it out locally

management:
  endpoints:
    web:
      exposure:
        include: health,prometheus,loggers   # POST /actuator/loggers/shop.order  {"configuredLevel":"DEBUG"}
  tracing:
    mdc:
      trace-id-key: traceId   # name under which the id appears in the MDC`, note: 'Spring Boot 4: levels, JSON output and changing levels at run time. Protect the loggers endpoint: whoever can reach it can flood your disk.' },
  ],
  quiz: [
    ['`log.debug("basket {}", loadBasket())` with level INFO. What happens?', ['Nothing at all', 'loadBasket() runs, but nothing is written', 'It is written as INFO', 'A compile error'], 1, 'Java evaluates arguments before the call. Use a supplier.'],
    ['Why is the trace id missing in a line from an `@Async` method?', ['Async methods cannot log', 'The MDC is bound to the thread', 'The level is wrong', 'The id was deleted'], 1, 'It has to be carried over to the pool thread.'],
    ['Which line is right for an exception?', ['log.error("failed " + e)', 'log.error("failed {}", e.getMessage())', 'log.error("order {} failed", id, e)', 'e.printStackTrace()'], 2, 'The exception as the last argument gives the complete stack trace.'],
  ],
  cheat: ['Code knows only **SLF4J**; the implementation is a jar.', 'ERROR = a person has to act; business results are INFO.', 'Levels are inherited along the package tree; change them at run time with Actuator.', '`{}` saves toString(), not the evaluation of the argument → supplier.', 'Constant message + key-value fields, JSON on stdout.', 'MDC: `putCloseable`, carry it into pools.', 'Exception last, once, where it is handled.', 'No secrets, no whole objects; escape line breaks.'],
}),

'metrics-micrometer': lesson({
  min: 25,
  learn: ['Pick the right type: counter, gauge, timer, summary', 'Name metrics and choose tags without exploding the number of series', 'Read percentiles from histograms and know their error', 'Understand the pull model of Prometheus and `rate()`', 'Build a dashboard from the four golden signals', 'Instrument business events, not only machines'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['code', 'Your code', 'code', 'counter.increment()'], ['reg', 'MeterRegistry', 'gear', 'Micrometer'], ['ep', '/prometheus', 'doc', 'text, current values'], ['prom', 'Prometheus', 'db', 'time series'], ['graf', 'Grafana', 'chart', 'dashboards']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'SERIES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Is it slow for everyone, or only for one customer?',
      p: ['“The shop is slow,” says support. Is that true? Since when? For whom, for all or only for payments? Logs tell you about single requests, but you need the crowd: 40,000 requests in the last hour, of which 1.2 % took longer than a second, since 14:05, only for `POST /orders`. Such numbers over time are **metrics**.',
          'A metric is cheap, since only numbers are added up: whether ten or ten million requests, the counter needs the same memory. That is why you can keep them for months and evaluate them every few seconds for alerts. The price: the single case is gone. Which order was slow, the metric cannot say. For that you jump to the trace or the log.'],
      c: ['key', 'Metrics show the crowd over time, at a constant price.'], on: ['graf'], note: '40,000 requests → 3 numbers per minute: rate, errors, duration', m: ['how many? how fast?', 'numbers over time', 'no single case'] },
    { tag: 'CONCEPT', n: 'Types', h: 'Four types: counter, gauge, timer, summary',
      p: ['A **counter** only goes up: orders, errors, bytes. Its absolute value is of no interest, only how fast it rises. A **gauge** goes up and down and is read at the moment of the query: open connections, queue length, temperature. A **timer** measures durations, and counts at the same time: number, sum and maximum. A **distribution summary** does the same for sizes, for example items in a basket.',
          'The usual mistake is a gauge for something that can be counted. “Orders in the last minute” as a gauge loses everything that happens between two queries. As a counter nothing is lost, and Prometheus computes the rate for any period afterwards. Conversely, do not count open connections with plus and minus on a counter. The rule: can it become smaller? Then a gauge, otherwise a counter.'],
      table: [['Type', 'Example', 'Asked with'], ['counter', 'orders_total', 'rate(…[5m])'], ['gauge', 'hikaricp_connections_active', 'the value itself, max'], ['timer', 'http_server_requests_seconds', 'rate of sum / rate of count, histogram'], ['summary', 'basket_items', 'as with a timer']],
      c: ['key', 'Can it go down? Gauge. Otherwise counter.'], on: ['code', 'reg'], note: 'Counter ↑   Gauge ↕   Timer = count + sum + max (+ buckets)', m: ['which type?', 'can it go down?', '“orders per minute” as a gauge'] },
    { tag: 'CONCEPT', n: 'Micrometer', h: 'Micrometer: SLF4J for metrics',
      p: ['**Micrometer** is the façade: your code uses `Counter`, `Timer` and `Gauge`, and the registry on the classpath translates this for Prometheus, Datadog, CloudWatch or OTLP. Spring Boot with Actuator creates the registry and brings hundreds of metrics along for free: HTTP requests, JVM memory, GC pauses, HikariCP, Kafka, caches, thread pools.',
          'In Micrometer you write names with dots: `orders.placed`. The registry makes `orders_placed_total` of it for Prometheus, and times become seconds: `payment_seconds`. That is why the first code tab shows `0.7` for 700 ms. Some endings are reserved: a counter called `orders.created` arrives as `orders_total`, because Prometheus uses `_created` for itself. For your own measurements there are three ways: `registry.counter(…)`, `@Timed` on a method, or an `Observation`, which delivers metric and trace together and is shown in the lesson on tracing.'],
      c: ['tip', 'First look at what Boot already measures. It is usually enough for the technology; the business part is missing.'], on: ['reg'], f: [['code', 'reg', 'good', 'record'], ['reg', 'ep', 'good', 'translate']], note: 'orders.placed → orders_placed_total   ·   payment → payment_seconds_count/_sum/_max', m: ['tied to Prometheus?', 'façade + registry', 'own names per tool'], hub: [['rest', 'slos-monitoring']] },
    { tag: 'THEORY', n: 'Pull', h: 'Prometheus fetches, and only sees snapshots',
      p: ['Every 15 seconds, for example, Prometheus calls `/actuator/prometheus` and stores the current values with a time stamp. This is the **pull** model: the application need not know who measures it, and if the call fails, `up == 0` is itself a signal. Short batch jobs do not live long enough for this; they push their result to a gateway or via OTLP.',
          'A counter begins at 0 after each restart. **`rate(orders_total[5m])`** knows this: if a value becomes smaller, it assumes a restart and continues from zero. The second code tab computes it by hand: 4.0 per second, and 3.5 with a restart in between, since the increase between the last query and the restart is lost. So always first `rate`, then `sum`. The other way round, a restart of one pod looks like a huge drop.'],
      c: ['warn', 'sum(rate(x[5m])), never rate(sum(x)).'], on: ['ep', 'prom'], f: [['prom', 'ep', 'good', 'GET every 15 s']], o: { mem: { l: 'SAMPLES', c: ['100', '160', '220', '30 ← restart', '90'], hl: [3] } }, note: 'sum by (uri) (rate(http_server_requests_seconds_count[5m]))', m: ['who sends?', 'Prometheus fetches', 'rate after sum'] },
    { tag: 'PROBLEM', n: 'Cardinality', h: 'Cardinality: the tag that kills Prometheus',
      p: ['Every combination of tag values is its own **time series**. 4 methods × 30 paths × 5 statuses × 12 buckets = 7,200 series per instance, which is fine. Now somebody adds `userId`. With 10,000 users there are 72 million, as the second code tab computes. The application’s memory fills up because the registry never forgets a series, and Prometheus fails shortly after.',
          'So a tag must have **few, known** values: country, payment method, outcome. Never ids, e-mail addresses, times, free text, or complete URLs. That is why Boot uses the template `/orders/{id}` and not `/orders/4711`. As protection there is `MeterFilter.maximumAllowableTags`; in the first code tab, the countries XX and YY are refused after two. Questions about individual users belong to traces and logs.'],
      c: ['warn', 'No ids as tags. Ever.'], bad: ['reg', 'prom'], o: { mem: { l: 'SERIES', c: ['method × uri × status × bucket', '= 7,200', '× userId = 72,000,000'], hl: [2] } }, note: 'uri="/orders/{id}" ✓     uri="/orders/4711" ✗     userId="…" ✗✗', m: ['which tags?', 'few, known values', 'ids and URLs'] },
    { tag: 'CONCEPT', n: 'Average', h: 'Why the average lies',
      p: ['95 requests take around 48 ms, five take 400 ms. The mean is 65.6 ms: a number that **no** request actually had. It hides both the usual case and the bad one. Percentiles are more honest: p50 says what a typical request sees, p95 and p99 what the unlucky ones see. With 100 requests per page view, almost everybody meets the p99 at least once.',
          'The maximum is worth watching too: Micrometer keeps it as a gauge over a moving window of a few minutes. It shows timeouts that disappear in all percentiles. If the maximum stands at exactly 30.0 s, you know that somewhere a timeout of 30 seconds strikes. So look at p50, p99 and maximum together, and never at the mean alone.'],
      c: ['key', 'Mean 65.6 ms: a duration that no user ever experienced.'], on: ['graf'], bad: ['prom'], o: { mem: { l: 'INSTANCE A', c: ['p50 50 ms', 'mean 65.6 ms', 'p99 ~ 400 ms'], hl: [1] } }, note: 'p50 = typical   ·   p99 = the unlucky   ·   max = timeouts', m: ['how slow?', 'p50, p99, max', 'the mean'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'THEORY', n: 'Histogram', h: 'Percentiles cannot be averaged, buckets can be added',
      p: ['Instance A has a p50 of 50 ms, instance B with little traffic one of about 750 ms. The mean of the two says 400 ms; the truth is 60. Percentiles of several instances can **not** be combined. That is why the option `percentiles`, which computes them in the application, is a dead end as soon as you have two pods.',
          'A **histogram** solves this: the application counts how many requests were ≤ 50, ≤ 100, ≤ 250 ms and so on. Such buckets may be added over all pods, and `histogram_quantile` estimates the percentile from the sum. An estimate, since within a bucket an even distribution is assumed: the code tab says 450 ms for the p99 although all the slow ones took 400. So put bucket limits where you make decisions, for example at your target of 300 ms.'],
      c: ['key', 'Several instances: publish histogram buckets, compute percentiles in Prometheus.'], on: ['ep', 'prom'], o: { mem: { l: 'BUCKETS A', c: ['≤50: 50', '≤100: 95', '≤250: 95', '≤500: 100'], hl: [3] } }, note: 'histogram_quantile(0.99, sum by (le) (rate(http_server_requests_seconds_bucket[5m])))', m: ['p99 of 20 pods?', 'add buckets', 'avg(p99)'] },
    { tag: 'CONCEPT', n: 'Golden signals', h: 'What belongs on the dashboard',
      p: ['Google’s SRE book names four **golden signals**: latency, traffic, errors and saturation. For services the short form is **RED**: rate, errors, duration, per endpoint. For resources such as CPU, pools and disks it is **USE**: utilisation, saturation, errors. If you have these for your service, you see in one minute whether it is ill, and in five where.',
          'A good dashboard reads from top to bottom: first what the user notices (rate, error share, p99), then the dependencies (calls to payment, to the database), then resources (pool, heap, GC, CPU). Saturation is the most underrated part, since it warns **before** it hurts: `hikaricp_connections_pending > 0` means that threads are already waiting. A wall with 60 charts, on the other hand, helps nobody at night.'],
      table: [['Signal', 'Metric in Spring Boot'], ['traffic', 'rate(http_server_requests_seconds_count)'], ['errors', '… {status=~"5.."}'], ['latency', '… _bucket with histogram_quantile'], ['saturation', 'hikaricp_connections_pending, jvm_threads, CPU']],
      c: ['tip', 'Top: what users notice. Below: the reasons.'], on: ['graf'], note: 'RED for services · USE for resources', m: ['which charts?', 'RED, then USE', '60 charts'] },
    { tag: 'SOLUTION', n: 'Business', h: 'Measure what the company lives on',
      p: ['All technical charts are green, and nobody can buy anything, because a new consent box covers the button. No HTTP error, no exception. What shows this is one curve: **orders per minute**. Business metrics detect errors that technology does not know: `orders.placed`, `payment.outcome{result="declined"}`, `basket.items`.',
          'Such metrics are written by you, in the service, where the event really happens. Count **outcomes** as a tag with few values, not only successes: `outcome=ok|declined|timeout|error`. And register counters at the start with 0, so that the series exists before the first error; otherwise `rate` misses the jump from nothing to one, and your alert stays silent exactly the first time.'],
      c: ['key', 'If you could only have one chart: successful orders per minute.'], on: ['code', 'graf'], o: { mem: { l: 'ALL GREEN?', c: ['CPU 30 %', 'errors 0 %', 'orders/min: 0'], hl: [2] } }, note: 'Counter.builder("payment").tag("outcome", outcome.name()).register(registry).increment();', m: ['does it work?', 'orders per minute', 'only technology'] },
    { tag: 'CONCEPT', n: 'Gauge trap', h: 'Gauges hold weakly, timers want one place',
      p: ['`registry.gauge("queue.size", queue, Queue::size)` holds the object only through a **weak reference**. If nobody else holds it, the garbage collector removes it, and the chart shows `NaN` after some time. This is the most common “my gauge disappeared” question. So keep the object in a field, or use `strongReference(true)` in the builder.',
          'Time measurement belongs in one place with a guaranteed end: `timer.record(() -> …)` or `Timer.Sample` with `finally`. Whoever only stops the clock on success never sees the slow failures, and these are precisely the timeouts. For methods there is `@Timed`, which works via a proxy like `@Transactional`: calls within the same class are not measured. And never measure with `System.currentTimeMillis()`, since the clock can jump; `nanoTime` is made for durations.'],
      c: ['warn', 'Also record failures. A timer that only sees successes lies.'], on: ['reg'], bad: ['code'], note: 'Gauge.builder("queue.size", queue, Queue::size).strongReference(true).register(registry);', m: ['why NaN?', 'hold the object', 'measuring only success'] },
    { tag: 'CASE', n: 'Case', h: 'Case: 3 GB of heap, full of counters',
      p: ['A service dies every four days with an `OutOfMemoryError`. The heap dump shows 2.1 million objects of type `ImmutableTag` and `PrometheusTimer`. A new developer had measured calls to a partner with `registry.timer("partner.call", "url", url)`, and the URL contained the customer number. Every new customer produced a new series with 14 buckets, and none ever goes away.',
          'The graph that would have shown it is called `scrape_samples_scraped`: samples per query, which rose evenly from 4,000 to 900,000. The repair: the tag is now the template `/customers/{id}`. As protection a `MeterFilter` limits the values per tag, and an alert fires if a service delivers more than 20,000 samples. The memory leak had been in the monitoring itself.'],
      c: ['warn', 'A registry never forgets a series: unlimited tags are a memory leak.'], bad: ['reg', 'ep'], o: { mem: { l: 'HEAP', c: ['2.1 M tags', '900,000 samples per scrape', 'every 15 s'], hl: [0] } }, note: 'topk(10, count by (__name__) ({job="shop"}))   -- which metric has the most series?', m: ['who eats the heap?', 'series per metric', 'URL as a tag'] },
    { tag: 'TRADE-OFF', n: 'Prometheus or OTLP', h: 'Pull or push, Prometheus or OTLP',
      p: ['Besides the pull model there is **OTLP**, the protocol of OpenTelemetry: the application sends metrics, traces and logs to a collector, which passes them on. The advantage: one path and one agent for all three signals, and short-lived processes work too. In Boot you exchange the registry for this, and your code stays the same, since it only knows Micrometer.',
          'Prometheus with pull remains the simplest beginning in Kubernetes: no agent, readable with `curl`, alerts included. Its limits are long retention and many clusters, for which Thanos, Mimir or a paid service step in. Decide by what the platform team operates. More important than the tool are names, tags and buckets, because these are what you will live with for years.'],
      table: [['', 'Prometheus (pull)', 'OTLP (push)'], ['path', 'server calls /prometheus', 'app → collector'], ['short jobs', 'gateway needed', 'fits'], ['test by hand', 'curl', 'collector needed'], ['also traces and logs', 'no', 'yes']],
      c: ['tip', 'The façade makes the choice reversible; names and tags do not.'], on: ['ep', 'prom'], note: 'micrometer-registry-prometheus   ↔   micrometer-registry-otlp', m: ['push or pull?', 'what the platform runs', 'renaming metrics later'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Metrics are the first thing you look at and the basis of every alert. Three decisions determine whether they are worth anything: the right type, tags with few values, and histograms instead of finished percentiles. Everything else can be corrected later.',
          'In interviews the classics are: counter or gauge? Why no user id as a tag? Why not average percentiles? With the numbers of this lesson you can answer all three with an example: 72 million series, and 400 instead of 60 ms.'],
      table: [['Topic', 'Rule'], ['type', 'can it go down? → gauge'], ['name', 'dots, unit from the registry'], ['tags', 'few known values, no ids'], ['duration', 'histogram, p50 + p99 + max'], ['several pods', 'add buckets, not percentiles'], ['counter', 'rate, then sum'], ['dashboard', 'RED on top, USE below'], ['business', 'count outcomes, also failures']],
      c: ['key', 'Type, tags, buckets: decide these three with care.'], on: ['reg', 'graf'], note: 'histogram_quantile(q, sum by (le) (rate(…_bucket[5m])))', m: ['what remains?', '8 rules', 'ids as tags'] },
  ],
  code: { title: 'JAVA', name: 'ShopMetrics.java', lib: 'Micrometer 1.18, Prometheus', src: `import io.micrometer.core.instrument.*;
import io.micrometer.core.instrument.config.MeterFilter;
import io.micrometer.prometheusmetrics.*;
import io.micrometer.core.instrument.Timer;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ShopMetrics {
    public static void main(String[] args) {
        var registry = new PrometheusMeterRegistry(PrometheusConfig.DEFAULT);
        registry.config().commonTags("app", "shop")
                .meterFilter(MeterFilter.maximumAllowableTags("orders", "country", 2, MeterFilter.deny()));

        // Counter: only goes up. The tag has few values.
        for (String c : List.of("DE", "FR", "DE", "XX", "YY")) registry.counter("orders", "country", c).increment();

        // Timer: number, sum, maximum, and here also buckets for a histogram.
        Timer pay = Timer.builder("payment").tag("outcome", "ok")
                .serviceLevelObjectives(Duration.ofMillis(100), Duration.ofMillis(300)).register(registry);
        for (int ms : new int[]{40, 60, 80, 120, 700}) pay.record(Duration.ofMillis(ms));

        // Gauge: a value that is read at the moment of the scrape.
        AtomicInteger open = registry.gauge("carts.open", new AtomicInteger());
        open.set(7);
        open.decrementAndGet();

        // DistributionSummary: like a timer, but for sizes.
        DistributionSummary.builder("basket.items").baseUnit("items").register(registry).record(3);

        System.out.println("orders DE " + registry.get("orders").tag("country", "DE").counter().count());
        System.out.println("payment count " + pay.count() + ", mean " + pay.mean(java.util.concurrent.TimeUnit.MILLISECONDS)
                + " ms, max " + pay.max(java.util.concurrent.TimeUnit.MILLISECONDS) + " ms");
        System.out.println("countries kept " + registry.find("orders").counters().size() + " of 4");
        System.out.println("--- GET /actuator/prometheus");
        registry.scrape().lines().filter(l -> !l.startsWith("# HELP")).sorted(Comparator.comparing(ShopMetrics::family)).forEach(System.out::println);
    }

    static String family(String line) {
        return line.replace("# TYPE ", "").split("[ {]")[0].replaceAll("_(bucket|count|sum|max|total)$", "");
    }
}`, out: `orders DE 2.0
payment count 5, mean 200.0 ms, max 700.0 ms
countries kept 2 of 4
--- GET /actuator/prometheus
# TYPE basket_items summary
basket_items_count{app="shop"} 1
basket_items_sum{app="shop"} 3.0
# TYPE basket_items_max gauge
basket_items_max{app="shop"} 3.0
# TYPE carts_open gauge
carts_open{app="shop"} 6.0
# TYPE orders_total counter
orders_total{app="shop",country="DE"} 2.0
orders_total{app="shop",country="FR"} 1.0
# TYPE payment_seconds histogram
payment_seconds_bucket{app="shop",outcome="ok",le="0.1"} 3
payment_seconds_bucket{app="shop",outcome="ok",le="0.3"} 4
payment_seconds_bucket{app="shop",outcome="ok",le="+Inf"} 5
payment_seconds_count{app="shop",outcome="ok"} 5
payment_seconds_sum{app="shop",outcome="ok"} 1.0
# TYPE payment_seconds_max gauge
payment_seconds_max{app="shop",outcome="ok"} 0.7`, note: 'Micrometer with a real Prometheus registry: counter, timer with buckets, gauge, summary, a limit for tag values, and the text that Prometheus fetches.' },
  codes: [
    { title: 'JAVA', name: 'MiniProm.java', src: `import java.util.*;

public class MiniProm {
    // A histogram as Prometheus knows it: cumulative buckets, "how many were <= le".
    static class Histogram {
        final double[] le;
        final long[] count;
        double sum;
        Histogram(double... bounds) { le = Arrays.copyOf(bounds, bounds.length + 1); le[bounds.length] = Double.POSITIVE_INFINITY; count = new long[le.length]; }
        void observe(double v) { sum += v; for (int i = 0; i < le.length; i++) if (v <= le[i]) count[i]++; }
        long total() { return count[count.length - 1]; }
        // histogram_quantile: find the bucket, then assume an even distribution within it.
        double quantile(double q) {
            double rank = q * total();
            int i = 0;
            while (count[i] < rank) i++;
            if (le[i] == Double.POSITIVE_INFINITY) return le[i - 1];
            double from = i == 0 ? 0 : le[i - 1], below = i == 0 ? 0 : count[i - 1];
            return from + (le[i] - from) * (rank - below) / (count[i] - below);
        }
        Histogram plus(Histogram o) { var r = new Histogram(Arrays.copyOf(le, le.length - 1)); r.sum = sum + o.sum; for (int i = 0; i < count.length; i++) r.count[i] = count[i] + o.count[i]; return r; }
    }

    // rate(): increase per second. A counter that becomes smaller was restarted and began at 0.
    static double rate(double[] samples, int everySeconds) {
        double increase = 0;
        for (int i = 1; i < samples.length; i++) increase += samples[i] >= samples[i - 1] ? samples[i] - samples[i - 1] : samples[i];
        return increase / ((samples.length - 1) * everySeconds);
    }

    static double exact(List<Integer> values, double q) {
        var s = values.stream().sorted().toList();
        return s.get((int) Math.ceil(q * s.size()) - 1);
    }

    public static void main(String[] args) {
        System.out.println("rate " + rate(new double[]{100, 160, 220, 280, 340}, 15) + "/s");
        System.out.println("rate with a restart " + rate(new double[]{100, 160, 220, 30, 90}, 15) + "/s");

        Histogram a = new Histogram(50, 100, 250, 500, 1000), b = new Histogram(50, 100, 250, 500, 1000);
        List<Integer> all = new ArrayList<>();
        for (int i = 1; i <= 95; i++) { a.observe(i); all.add(i); }          // fast instance: 1..95 ms
        for (int i = 0; i < 5; i++) { a.observe(400); all.add(400); }
        for (int i = 0; i < 20; i++) { b.observe(800); all.add(800); }       // slow instance, little traffic
        System.out.println("a buckets " + Arrays.toString(a.count));
        System.out.printf(Locale.US, "a: p50 %.0f, p95 %.0f, p99 %.0f; mean %.1f%n", a.quantile(.5), a.quantile(.95), a.quantile(.99), a.sum / a.total());
        System.out.printf(Locale.US, "b: p99 %.0f%n", b.quantile(.99));

        System.out.printf(Locale.US, "average of both p50: %.0f   correct from added buckets: %.0f   exact: %.0f%n",
                (a.quantile(.5) + b.quantile(.5)) / 2, a.plus(b).quantile(.5), exact(all, .5));

        long series = 1;
        for (int n : new int[]{4, 30, 5, 12}) series *= n;                    // methods, uris, statuses, buckets
        System.out.println("series per instance " + series + ", with 10,000 user ids as a tag " + series * 10_000);
    }
}`, out: `rate 4.0/s
rate with a restart 3.5/s
a buckets [50, 95, 95, 100, 100, 100]
a: p50 50, p95 100, p99 450; mean 65.6
b: p99 995
average of both p50: 400   correct from added buckets: 61   exact: 60
series per instance 7200, with 10,000 user ids as a tag 72000000`, note: 'What Prometheus computes, by hand: rate with a restart, cumulative buckets, histogram_quantile and its error, why percentiles must not be averaged, and the number of series.' },
    { title: 'YAML', name: 'application.yaml', src: `management:
  endpoints:
    web:
      exposure:
        include: health,prometheus
  metrics:
    tags:
      app: shop                                  # on every metric
    distribution:
      percentiles-histogram:
        "[http.server.requests]": true           # buckets for histogram_quantile
      slo:
        "[http.server.requests]": 100ms,300ms,1s # exact limits where we decide
      maximum-expected-value:
        "[http.server.requests]": 10s            # fewer buckets`, note: 'Spring Boot 4 with micrometer-registry-prometheus. Do not set `percentiles` when there is more than one instance.' },
  ],
  quiz: [
    ['How do you measure “orders per minute”?', ['Gauge, set to 0 every minute', 'Counter and rate() in Prometheus', 'Log lines', 'Timer without a duration'], 1, 'The counter loses nothing between two queries.'],
    ['Instance A has p99 = 100 ms, B has p99 = 900 ms. The p99 of both together?', ['500 ms', '900 ms', 'Cannot be calculated from these two numbers', '1,000 ms'], 2, 'You need the buckets and the amount of traffic.'],
    ['Which tag is dangerous?', ['country', 'outcome', 'orderId', 'method'], 2, 'Each value is a new time series, for ever.'],
  ],
  cheat: ['Counter ↑, gauge ↕, timer = count + sum + max + buckets.', 'Each combination of tags = one time series; **no ids**.', '`sum(rate(x[5m]))`, never `rate(sum(x))`.', 'Percentiles cannot be averaged; histogram buckets can be added.', 'Bucket limits at your targets.', 'Gauges hold weakly: keep the object.', 'RED per endpoint, USE per resource.', 'Business outcomes as counters, registered with 0.'],
}),

'tracing-otel': lesson({
  min: 25,
  learn: ['Explain trace, span, parent and context', 'Read a waterfall and find the real cause of slowness', 'Follow the `traceparent` header from service to service', 'Repair traces that break in thread pools and queues', 'Instrument once with Observation: metric and span', 'Choose sampling so that the interesting traces survive'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['shop', 'Shop', 'server', 'starts the trace'], ['pay', 'Payment', 'server', 'continues it'], ['db', 'Database', 'db', 'client span'], ['col', 'Collector', 'filter', 'samples, forwards'], ['ui', 'Tempo / Jaeger', 'search', 'waterfall']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'TRACE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The request took 500 ms. Where?',
      p: ['An order passes through the gateway, the shop, stock, payment and a card provider. The metric says: p99 is 500 ms. Every team looks at its own dashboard and says “not us”. The logs of five services have to be laid next to each other by hand, with clocks that differ by some milliseconds.',
          'A **distributed trace** answers the question with one picture: all the steps of this one request in all services, with beginning, end and dependency, drawn as a waterfall. You see at a glance that three stock queries ran one after another although they do not need each other, and that payment waits for the card provider for 160 ms.'],
      c: ['key', 'A trace is the story of one request through all services.'], on: ['shop', 'pay'], note: 'metric: that it is slow · trace: where · log: why', m: ['who is slow?', 'waterfall', '“not us”'], hub: [['rest', 'logging-tracing']] },
    { tag: 'CONCEPT', n: 'Trace, span', h: 'A trace is a tree of spans',
      p: ['A **span** is one piece of work with a name, start, end, status and attributes: “POST /orders”, “SELECT customer”. Each has an id of 16 hex characters and the id of its **parent**. All spans of a request share the **trace id** with 32 characters. From these three pieces of information the tree arises, even though the spans were reported by different machines at different times.',
          'The **kind** tells the role: SERVER (receives a request), CLIENT (sends one), PRODUCER and CONSUMER for messages, INTERNAL for everything in between. A call between two services thus gives **two** spans: CLIENT with the caller, SERVER with the callee. The difference between the two is network plus waiting, and often that is the most interesting part.'],
      table: [['Field', 'Example'], ['trace id', '4bf92f35…4736 (same everywhere)'], ['span id / parent id', '00f067aa… / 53995c3f…'], ['name', 'POST /orders/{id}/pay'], ['kind', 'SERVER, CLIENT, PRODUCER, CONSUMER, INTERNAL'], ['attributes', 'http.response.status_code = 500'], ['status', 'UNSET, OK, ERROR']],
      c: ['key', 'Same trace id everywhere, parent id = who called me.'], on: ['shop', 'pay', 'db'], f: [['shop', 'pay', 'good', 'CLIENT → SERVER'], ['shop', 'db', 'good', 'CLIENT']], note: 'client span 180 ms − server span 160 ms = 20 ms network and waiting', m: ['what belongs together?', 'trace id + parent', 'one span per call'] },
    { tag: 'CONCEPT', n: 'Waterfall', h: 'Reading a waterfall: self time and staircases',
      p: ['The third code tab prints one. The first question is about **self time**: the part of a span that its children do not explain. `POST /orders` lasts 500 ms, but only 60 of them are its own; the rest is waiting for others. So do not optimise the longest bar but the one with the largest self time: here, the card provider with 160 ms.',
          'The second thing to look for is patterns. A **staircase** of equal bars, `stock lamp`, `stock chair`, `stock rug`, is N+1 over the network: query them together or in parallel, and 240 ms become 80. A **gap** without any span is time that nobody measures: GC, waiting for a connection, a lock. And many tiny SQL spans one below the other are the classic N+1 of JPA.'],
      table: [['Picture', 'Meaning'], ['long bar, little self time', 'look at the children'], ['staircase', 'one after another: combine or parallelise'], ['gap', 'pool, GC, lock, missing span'], ['client long, server short', 'network, queue in front of the server']],
      c: ['tip', 'First the largest self time, then staircases, then gaps.'], on: ['ui'], o: { mem: { l: '500 MS', c: ['3 × stock 240', 'card 160', 'own 60'], hl: [0] } }, note: 'self = duration − time covered by children', m: ['what to optimise?', 'self time', 'the longest bar'] },
    { tag: 'THEORY', n: 'traceparent', h: 'The context travels in one header',
      p: ['How does payment know to which trace it belongs? The caller sends a header, standardised by the W3C: `traceparent: 00-<trace id>-<span id>-01`. It contains version, trace id, the id of the calling span, and flags; bit 1 means “sampled”. In the first code tab the flags are `03`, because newer SDKs also set bit 2, “the trace id is random”. The receiver takes the trace id and enters the span id as its parent.',
          'Writing into the header is called **inject**, reading **extract**. Your HTTP client does this for you if it is instrumented: in Spring Boot, `RestClient.Builder`, `WebClient.Builder` or `RestTemplateBuilder` from the context. Whoever writes `RestClient.create()` gets a client without instrumentation, and the trace ends there. The old formats are called B3 (Zipkin) and `X-Amzn-Trace-Id`; Boot can read several at once.'],
      c: ['warn', '`RestClient.create()` breaks the trace. Use the injected builder.'], on: ['shop', 'pay'], f: [['shop', 'pay', 'good', 'traceparent']], o: { mem: { l: 'HEADER', c: ['00', '4bf9…4736 trace', '00f0…02b7 parent', '01 sampled'], hl: [1, 2] } }, note: 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01', m: ['how does B know?', 'traceparent', 'client made by hand'] },
    { tag: 'CONCEPT', n: 'OpenTelemetry', h: 'OpenTelemetry: one standard, many backends',
      p: ['**OpenTelemetry** (OTel) defines API, SDK, protocol (**OTLP**) and names for attributes (semantic conventions). Behind it there can be Jaeger, Tempo, Zipkin or a paid service; your code does not notice. In the first code tab you see the raw API: `spanBuilder`, `makeCurrent`, `end`. In everyday work you write little of it.',
          'There are two ways to get spans without code. The **Java agent** (`-javaagent:opentelemetry-javaagent.jar`) changes byte code at class loading and knows well over a hundred libraries; ideal for existing applications. Or **Micrometer Tracing** in Spring Boot, which uses the framework’s built-in observations and only exports via OTel. It starts faster and works in native images. Take one of the two, not both, otherwise you have every span twice.'],
      table: [['', 'Java agent', 'Micrometer Tracing (Boot)'], ['code change', 'none', 'dependency + properties'], ['coverage', 'very many libraries', 'Spring and what offers observations'], ['native image', 'no', 'yes'], ['own spans', 'OTel API, @WithSpan', 'Observation, @Observed']],
      c: ['key', 'Agent or Micrometer Tracing, never both.'], on: ['shop', 'col'], f: [['shop', 'col', 'good', 'OTLP']], note: 'spring-boot-starter-opentelemetry   |   java -javaagent:opentelemetry-javaagent.jar', m: ['how do I get spans?', 'agent or Boot', 'both: duplicates'] },
    { tag: 'SOLUTION', n: 'Observation', h: 'Observation: instrument once, get metric and span',
      p: ['It would be a nuisance to write a timer **and** a span around every important method. Micrometer’s **Observation** does both: you describe the event once, and handlers make a timer, a span, or a log line of it. The second code tab shows it: three orders give a timer with `count 2` for DE and `1` for FR, and in addition spans with the order number.',
          'Note the two kinds of keys. **Low cardinality** (`country`) becomes a tag of the metric and an attribute of the span. **High cardinality** (`order.id`) only goes to the span, because as a tag it would produce endless time series. So the API builds in the most important rule of metrics. As an annotation it is called `@Observed`; it needs `management.observations.annotations.enabled=true`, and works through a proxy.'],
      c: ['key', 'Low cardinality → metric and span, high cardinality → only the span.'], on: ['shop', 'ui'], o: { mem: { l: 'order.create', c: ['timer {country=DE} 2', 'span order.id=4711-DE', 'span order.id=4711-FR'], hl: [0] } }, note: 'Observation.createNotStarted("order.create", registry).lowCardinalityKeyValue(…).observe(() -> …)', m: ['timer or span?', 'both at once', 'order id as a low key'] },
    { tag: 'PROBLEM', n: 'Lost context', h: 'Broken traces: pools, @Async and queues',
      p: ['The current span is in a `ThreadLocal`. If work moves to another thread, the new one knows nothing, and its span becomes the root of a **new** trace. In section 3 of the first code tab there are therefore `2 trace(s)`: `lost` stands alone, `kept` hangs correctly under `job`, because its task was wrapped with `Context.current().wrap(…)`.',
          'In Spring you give the executor a `ContextPropagatingTaskDecorator`; Boot applies it if it is a bean. In Reactor `spring.reactor.context-propagation=auto` does the job. With Kafka and RabbitMQ the header travels with the message, but observation must be switched on: `spring.kafka.template.observation-enabled` and `spring.kafka.listener.observation-enabled`. If a consumer processes 500 messages in one batch, there is no single parent; use **links** to the 500 traces instead.'],
      c: ['warn', 'Many traces with only one span? The context is lost at some thread boundary.'], bad: ['pay'], on: ['shop'], o: { mem: { l: '2 TRACES', c: ['job → kept', 'lost (no parent)'], hl: [1] } }, note: '@Bean TaskDecorator decorator() { return new ContextPropagatingTaskDecorator(); }', m: ['why torn apart?', 'wrap the task', 'ThreadLocal'] },
    { tag: 'THEORY', n: 'Sampling', h: 'Sampling: head or tail',
      p: ['Keeping every trace is expensive: 1,000 requests per second with 40 spans each are 3.5 billion spans a day. **Head sampling** decides at the first service, by chance, for example 10 % (the default in Spring Boot: `management.tracing.sampling.probability=0.1`). The decision travels along in the header, so that a trace is either complete or missing entirely. This is cheap, but the one failed request in a thousand is probably among the discarded.',
          '**Tail sampling** decides at the end, in the collector: it waits until the trace is complete, and keeps all errors, everything over a second, and 1 % of the rest. That is what you want, but all spans have to be sent and held in memory, and all spans of one trace must reach the same collector. In development set the probability to 1.0; “I do not see any traces” is nearly always the default 0.1.'],
      table: [['', 'Head', 'Tail'], ['decides', 'first service', 'collector'], ['when', 'at the start', 'after some seconds'], ['knows about errors', 'no', 'yes'], ['cost', 'low', 'all spans are sent']],
      c: ['tip', 'No traces while trying things out? The default is 10 %.'], on: ['col'], note: 'keep: status = ERROR · duration > 1 s · 1 % of the rest', m: ['keep which?', 'errors and slow ones', '10 % by chance'] },
    { tag: 'CONCEPT', n: 'Connecting', h: 'From the metric to the trace to the log',
      p: ['The three signals become strong together. The trace id is in the MDC, so in every log line: from the trace one click leads to its logs. In the other direction, **exemplars** help: a histogram bucket remembers the trace id of one example, and in Grafana little dots appear on the latency curve. A click on the outlier opens exactly this request.',
          'So the way at night is always the same: the alert (metric) says that p99 is rising, the exemplar leads to a slow trace, the trace shows the slow span, and its logs show the reason. Return the trace id to the user as well, for example in the ProblemDetail: “please give this number to support”. That saves the first half hour of every search.'],
      c: ['key', 'Metric → exemplar → trace → log, with one id through all.'], on: ['ui'], f: [['ui', 'shop', 'good', 'traceId']], o: { mem: { l: 'ONE ID', c: ['alert: p99 ↑', 'trace a1b2', 'log traceId=a1b2'], hl: [1] } }, note: 'problem.setProperty("traceId", tracer.currentSpan().context().traceId());', m: ['and then?', 'same id everywhere', 'three islands'], hub: [['sys', 'observability']] },
    { tag: 'CONCEPT', n: 'Good spans', h: 'Which spans of your own are worth it',
      p: ['Frameworks give you the edges: HTTP, SQL, messages. Your own spans are worthwhile for steps with a business meaning that take time: “calculate price”, “check fraud”. Not for every method. A trace with 2,000 spans is as unreadable as none at all, and each costs memory and network. For loops, use one span with the attribute `items = 500`.',
          'The **name** must have low cardinality: `GET /orders/{id}`, not `GET /orders/4711`; the number goes into an attribute. Set the status to ERROR if the work failed, and record the exception. For 4xx on the server side the convention says: no error of the server. And as with logs: no passwords, card numbers or complete SQL values in attributes. **Baggage** passes on key-value pairs to all services, so it also goes to foreign ones; be careful with it.'],
      c: ['warn', 'Span names without ids. The id belongs in an attribute.'], on: ['shop'], bad: ['ui'], note: 'span.recordException(e).setStatus(StatusCode.ERROR, e.getMessage());', m: ['a span here?', 'business step with duration', 'every method'] },
    { tag: 'CASE', n: 'Case', h: 'Case: the 800 ms that nobody had',
      p: ['The trace of a slow order: `POST /orders` 1,100 ms, the client span to payment 950 ms, but the server span in payment only 150 ms. Payment’s dashboard is green, rightly so. Where are the 800 ms? In between: the network has 1 ms. So the request waited **before** the server span began.',
          'The cause was the connection pool of the HTTP client in the shop: five connections per host, and 40 threads that wanted one. The waiting time counts towards the client span, as it begins before the connection is borrowed. A larger pool, and the p99 fell to 210 ms. This picture, client long and server short, appears again with overloaded servers as well: the request stands in Tomcat’s queue before anybody begins a span.'],
      c: ['key', 'Client long, server short: waiting in a pool or a queue in front of the server.'], bad: ['shop'], on: ['pay'], o: { mem: { l: 'POST /payments', c: ['client 950 ms', 'server 150 ms', 'gap 800 ms: pool'], hl: [2] } }, note: 'http client pool: 5 connections, 35 threads waiting', m: ['who has the 800 ms?', 'the gap', '“payment is green”'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'What tracing costs, and what it does not replace',
      p: ['A span costs about a microsecond plus memory, and with SQL in a loop this adds up. The batch processor sends in the background; if the collector is down, spans are thrown away, and your application goes on running. That is right: **observation must never bring down what it observes**. Check exactly this once in a test by stopping the collector.',
          'Because of sampling, traces are no basis for counting: “how many orders failed?” is answered by a metric. And tracing shows durations, not the reason within the process: why does a calculation take 300 ms? For that you take a profiler such as JFR. If you have a monolith with a database, start with metrics and logs. From three services on, tracing pays for itself with the first incident.'],
      table: [['Question', 'Tool'], ['how many failed?', 'metric'], ['which service, which call?', 'trace'], ['which line of code uses the CPU?', 'profiler (JFR)'], ['why was this order refused?', 'log']],
      c: ['tip', 'Stop the collector once in a test: the application must not notice.'], on: ['col'], note: 'BatchSpanProcessor: queue full → spans dropped, requests go on', m: ['at what price?', 'sampled, in the background', 'counting with traces'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Tracing consists of two ideas: every piece of work is a span with a parent, and the context travels along, within the process in a `ThreadLocal`, between processes in a header. All problems arise where one of the two transports is missing: with clients built by hand, in thread pools, and in queues.',
          'In interviews, draw the waterfall, name `traceparent`, and explain head against tail sampling. Whoever can then say what “client long, server short” means shows that they have used it and not only installed it.'],
      table: [['Topic', 'Rule'], ['tree', 'trace id same, parent = caller'], ['between services', 'traceparent; builders from the context'], ['between threads', 'wrap, TaskDecorator'], ['messages', 'headers, links for batches'], ['instrumentation', 'agent or Micrometer, Observation for your own'], ['names', 'without ids'], ['sampling', 'tail: errors and slow ones'], ['reading', 'self time, staircase, gap']],
      c: ['key', 'If a trace is torn, look for the boundary: client, thread, queue.'], on: ['shop', 'pay', 'ui'], note: 'inject → header → extract → child span', m: ['what remains?', '8 rules', 'lost context'] },
  ],
  code: { title: 'JAVA', name: 'TraceShop.java', lib: 'OpenTelemetry 1.69', src: `import io.opentelemetry.api.common.AttributeKey;
import io.opentelemetry.api.trace.*;
import io.opentelemetry.api.trace.propagation.W3CTraceContextPropagator;
import io.opentelemetry.context.*;
import io.opentelemetry.context.propagation.*;
import io.opentelemetry.sdk.OpenTelemetrySdk;
import io.opentelemetry.sdk.testing.exporter.InMemorySpanExporter;
import io.opentelemetry.sdk.trace.SdkTracerProvider;
import io.opentelemetry.sdk.trace.data.SpanData;
import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
import java.util.*;
import java.util.concurrent.Executors;

public class TraceShop {
    static final InMemorySpanExporter exporter = InMemorySpanExporter.create();
    static final OpenTelemetrySdk otel = OpenTelemetrySdk.builder()
            .setTracerProvider(SdkTracerProvider.builder().addSpanProcessor(SimpleSpanProcessor.create(exporter)).build())
            .setPropagators(ContextPropagators.create(W3CTraceContextPropagator.getInstance())).build();
    static final Tracer tracer = otel.getTracer("shop");

    // Service A: a server span, a child, and an outgoing call whose headers carry the context.
    static Map<String, String> checkout(boolean broken) {
        Span server = tracer.spanBuilder("POST /orders").setSpanKind(SpanKind.SERVER).startSpan();
        try (Scope s = server.makeCurrent()) {
            Span db = tracer.spanBuilder("INSERT orders").setSpanKind(SpanKind.CLIENT).setAttribute("db.system.name", "postgresql").startSpan();
            db.end();
            Map<String, String> headers = new TreeMap<>();
            Span call = tracer.spanBuilder("POST").setSpanKind(SpanKind.CLIENT).setAttribute("server.address", "payment").startSpan();
            try (Scope c = call.makeCurrent()) {
                otel.getPropagators().getTextMapPropagator().inject(Context.current(), headers, Map::put);
                pay(headers, broken);
            } catch (IllegalStateException e) {
                call.setStatus(StatusCode.ERROR, "500 from payment");
            } finally { call.end(); }
            return headers;
        } finally { server.end(); }
    }

    // Service B: another process. It knows only the headers.
    static void pay(Map<String, String> headers, boolean broken) {
        TextMapGetter<Map<String, String>> getter = new TextMapGetter<>() {
            public Iterable<String> keys(Map<String, String> m) { return m.keySet(); }
            public String get(Map<String, String> m, String k) { return m.get(k); }
        };
        Context remote = otel.getPropagators().getTextMapPropagator().extract(Context.root(), headers, getter);
        Span server = tracer.spanBuilder("POST /payments").setParent(remote).setSpanKind(SpanKind.SERVER).setAttribute("order.id", 4711).startSpan();
        try (Scope s = server.makeCurrent()) {
            if (broken) throw new IllegalStateException("card service down");
            server.addEvent("charged");
        } catch (IllegalStateException e) {
            server.recordException(e).setStatus(StatusCode.ERROR, e.getMessage());
            throw e;
        } finally { server.end(); }
    }

    static void print() {
        List<SpanData> all = exporter.getFinishedSpanItems();
        var children = new HashMap<String, List<SpanData>>();
        for (SpanData d : all) children.computeIfAbsent(d.getParentSpanId(), k -> new ArrayList<>()).add(d);
        long traces = all.stream().map(SpanData::getTraceId).distinct().count();
        System.out.println(all.size() + " spans, " + traces + " trace(s)");
        for (SpanData d : children.getOrDefault(SpanId.getInvalid(), List.of())) print(d, 1, children);
        exporter.reset();
    }
    static void print(SpanData d, int depth, Map<String, List<SpanData>> children) {
        System.out.println("  ".repeat(depth) + d.getName() + " " + d.getKind() + (d.getStatus().getStatusCode() == StatusCode.ERROR ? " ERROR " + d.getStatus().getDescription() : "")
                + (d.getEvents().isEmpty() ? "" : " events " + d.getEvents().stream().map(e -> e.getName()).toList())
                + (d.getAttributes().get(AttributeKey.longKey("order.id")) == null ? "" : " order.id=" + d.getAttributes().get(AttributeKey.longKey("order.id"))));
        for (SpanData c : children.getOrDefault(d.getSpanId(), List.of())) print(c, depth + 1, children);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("1 two services, one trace");
        String header = checkout(false).get("traceparent");
        System.out.println("  traceparent: " + header.replaceAll("[0-9a-f]{32}", "<32 hex>").replaceAll("-[0-9a-f]{16}-", "-<16 hex>-"));
        print();

        System.out.println("2 the payment fails");
        checkout(true);
        print();

        System.out.println("3 the context is lost in a pool, unless it is wrapped");
        Span root = tracer.spanBuilder("job").startSpan();
        try (Scope s = root.makeCurrent(); var pool = Executors.newSingleThreadExecutor()) {
            pool.submit(() -> tracer.spanBuilder("lost").startSpan().end()).get();
            pool.submit(Context.current().wrap(() -> tracer.spanBuilder("kept").startSpan().end())).get();
        } finally { root.end(); }
        print();
    }
}`, out: `1 two services, one trace
  traceparent: 00-<32 hex>-<16 hex>-03
4 spans, 1 trace(s)
  POST /orders SERVER
    INSERT orders CLIENT
    POST CLIENT
      POST /payments SERVER events [charged] order.id=4711
2 the payment fails
4 spans, 1 trace(s)
  POST /orders SERVER
    INSERT orders CLIENT
    POST CLIENT ERROR 500 from payment
      POST /payments SERVER ERROR card service down events [exception] order.id=4711
3 the context is lost in a pool, unless it is wrapped
3 spans, 2 trace(s)
  lost INTERNAL
  job INTERNAL
    kept INTERNAL`, note: 'OpenTelemetry without Spring: two services, a real traceparent header, an error with exception event, and a context lost and kept in a thread pool.' },
  codes: [
    { title: 'JAVA', name: 'ObserveOnce.java', lib: 'Micrometer Tracing 1.8, OpenTelemetry, Prometheus', src: `import io.micrometer.core.instrument.observation.DefaultMeterObservationHandler;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import io.micrometer.observation.*;
import io.micrometer.tracing.handler.DefaultTracingObservationHandler;
import io.micrometer.tracing.otel.bridge.*;
import io.opentelemetry.sdk.testing.exporter.InMemorySpanExporter;
import io.opentelemetry.sdk.trace.SdkTracerProvider;
import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
import java.util.*;

public class ObserveOnce {
    public static void main(String[] args) {
        // Spring Boot does all of this wiring for you.
        var spans = InMemorySpanExporter.create();
        var otel = SdkTracerProvider.builder().addSpanProcessor(SimpleSpanProcessor.create(spans)).build().get("shop");
        var current = new OtelCurrentTraceContext();
        var tracer = new OtelTracer(otel, current, event -> { });
        var meters = new SimpleMeterRegistry();
        var registry = ObservationRegistry.create();
        registry.observationConfig()
                .observationHandler(new DefaultMeterObservationHandler(meters))
                .observationHandler(new DefaultTracingObservationHandler(tracer))
                .observationPredicate((name, ctx) -> !name.equals("health"));

        // One piece of code, instrumented once.
        for (String country : List.of("DE", "FR", "DE")) {
            String[] ids = new String[2];
            Observation.createNotStarted("order.create", registry)
                    .contextualName("create order")
                    .lowCardinalityKeyValue("country", country)                 // tag of the metric AND the span
                    .highCardinalityKeyValue("order.id", "4711-" + country)     // only on the span
                    .observe(() -> {
                        ids[0] = tracer.currentSpan().context().traceId();
                        Observation.createNotStarted("stock.check", registry).observe(() -> ids[1] = tracer.currentSpan().context().traceId());
                    });
            System.out.println(country + ": inner observation in the same trace " + ids[0].equals(ids[1]));
        }
        Observation.createNotStarted("health", registry).observe(() -> { });

        System.out.println("--- metrics");
        meters.getMeters().stream().filter(m -> m instanceof io.micrometer.core.instrument.Timer)
                .map(m -> (io.micrometer.core.instrument.Timer) m)
                .map(t -> t.getId().getName() + " " + t.getId().getTags().stream().map(x -> x.getKey() + "=" + x.getValue()).toList() + " count " + t.count())
                .sorted().forEach(System.out::println);
        System.out.println("--- spans");
        spans.getFinishedSpanItems().stream().map(s -> s.getName() + " " + new TreeMap<>(Map.copyOf(attributes(s)))).distinct().sorted().forEach(System.out::println);
    }

    static Map<String, String> attributes(io.opentelemetry.sdk.trace.data.SpanData s) {
        Map<String, String> m = new HashMap<>();
        s.getAttributes().forEach((k, v) -> m.put(k.getKey(), String.valueOf(v)));
        return m;
    }
}`, out: `DE: inner observation in the same trace true
FR: inner observation in the same trace true
DE: inner observation in the same trace true
--- metrics
order.create [country=DE, error=none] count 2
order.create [country=FR, error=none] count 1
stock.check [error=none] count 3
--- spans
create order {country=DE, order.id=4711-DE}
create order {country=FR, order.id=4711-FR}
stock.check {}`, note: 'One Observation gives a timer and a span. Low-cardinality keys go to both, high-cardinality keys only to the span; health checks are filtered out.' },
    { title: 'JAVA', name: 'TraceParent.java', noviz: true, src: `import java.util.*;

public class TraceParent {
    // 00-<trace id: 32 hex>-<span id: 16 hex>-<flags: 01 = sampled>
    record Context(String traceId, String spanId, boolean sampled) {
        static Optional<Context> parse(String h) {
            if (h == null || !h.matches("00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}")) return Optional.empty();
            String[] p = h.split("-");
            if (p[1].matches("0+") || p[2].matches("0+")) return Optional.empty();
            return Optional.of(new Context(p[1], p[2], (Integer.parseInt(p[3], 16) & 1) == 1));
        }
        String header() { return "00-" + traceId + "-" + spanId + "-" + (sampled ? "01" : "00"); }
    }

    record Span(String name, String id, String parent, int start, int end) { int ms() { return end - start; } }

    // Time of a span that is not covered by its children: here is where the work happens (or the waiting).
    static int selfTime(Span s, List<Span> all) {
        var kids = all.stream().filter(c -> s.id().equals(c.parent())).sorted(Comparator.comparingInt(Span::start)).toList();
        int covered = 0, until = s.start();
        for (Span k : kids) { covered += Math.max(0, k.end() - Math.max(until, k.start())); until = Math.max(until, k.end()); }
        return s.ms() - covered;
    }

    static void waterfall(Span s, List<Span> all, int depth) {
        String bar = " ".repeat(s.start() / 20) + "#".repeat(Math.max(1, s.ms() / 20));
        System.out.printf("%-24s|%-26s| %3d ms, self %3d%n", "  ".repeat(depth) + s.name(), bar, s.ms(), selfTime(s, all));
        all.stream().filter(c -> s.id().equals(c.parent())).sorted(Comparator.comparingInt(Span::start)).forEach(c -> waterfall(c, all, depth + 1));
    }

    public static void main(String[] args) {
        String in = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";
        Context c = Context.parse(in).orElseThrow();
        Context next = new Context(c.traceId(), "53995c3f42cd8ad8", c.sampled());
        System.out.println("in   " + in);
        System.out.println("out  " + next.header());
        for (String bad : new String[]{null, "00-abc-def-01", "00-" + "0".repeat(32) + "-00f067aa0ba902b7-01"})
            System.out.println("invalid -> start a new trace: " + Context.parse(bad).isEmpty());

        List<Span> spans = List.of(
                new Span("POST /orders", "a", null, 0, 500),
                new Span("SELECT customer", "b", "a", 10, 30),
                new Span("GET stock lamp", "c", "a", 40, 120),
                new Span("GET stock chair", "d", "a", 120, 200),
                new Span("GET stock rug", "e", "a", 200, 280),
                new Span("POST /payments", "f", "a", 300, 480),
                new Span("card provider", "g", "f", 310, 470));
        waterfall(spans.get(0), spans, 0);
        System.out.println("three stock calls one after another: 240 ms, in parallel: 80 ms");
    }
}`, out: `in   00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
out  00-4bf92f3577b34da6a3ce929d0e0e4736-53995c3f42cd8ad8-01
invalid -> start a new trace: true
invalid -> start a new trace: true
invalid -> start a new trace: true
POST /orders            |######################### | 500 ms, self  60
  SELECT customer       |#                         |  20 ms, self  20
  GET stock lamp        |  ####                    |  80 ms, self  80
  GET stock chair       |      ####                |  80 ms, self  80
  GET stock rug         |          ####            |  80 ms, self  80
  POST /payments        |               #########  | 180 ms, self  20
    card provider       |               ########   | 160 ms, self 160
three stock calls one after another: 240 ms, in parallel: 80 ms`, note: 'Plain Java: check and pass on a traceparent header, and print a waterfall with the self time of each span.' },
    { title: 'YAML', name: 'application.yaml', src: `management:
  tracing:
    sampling:
      probability: 1.0             # development; default is 0.1
  opentelemetry:
    resource-attributes:
      service.name: shop
    tracing:
      export:
        otlp:
          endpoint: http://collector:4318/v1/traces
  observations:
    annotations:
      enabled: true                # @Observed, @Timed, @Counted
spring:
  kafka:
    template:
      observation-enabled: true    # send the header along
    listener:
      observation-enabled: true    # continue the trace`, note: 'Spring Boot 4 with spring-boot-starter-opentelemetry. In Boot 3 the endpoint was called management.otlp.tracing.endpoint.' },
  ],
  quiz: [
    ['The client span lasts 950 ms, the server span 150 ms. Where do you look?', ['In the server’s code', 'At pool and queue between the two', 'In the database of the server', 'In the log level'], 1, 'The time is lost before the server begins to work.'],
    ['Why does a span in an `@Async` method start a new trace?', ['Async is not supported', 'The context is in a ThreadLocal of the other thread', 'Because of sampling', 'The header is missing'], 1, 'A task decorator carries it over.'],
    ['Where does the order number belong in an Observation?', ['Name', 'lowCardinalityKeyValue', 'highCardinalityKeyValue', 'Nowhere'], 2, 'So it is on the span, but does not become a tag of the metric.'],
  ],
  cheat: ['Trace = tree of spans; trace id same, parent id = caller.', '`traceparent: 00-<32 hex>-<16 hex>-01`.', 'Injected builders instead of `RestClient.create()`.', 'Thread boundary: `ContextPropagatingTaskDecorator`, `Context.wrap`.', 'Agent **or** Micrometer Tracing.', 'Observation: low key → metric + span, high key → span.', 'Default sampling 10 %; tail sampling keeps errors and slow ones.', 'Client long, server short → pool or queue.'],
}),

'slos-alerting': lesson({
  min: 23,
  learn: ['Tell SLI, SLO and SLA apart', 'Choose a target that users notice and a team can afford', 'Calculate and spend an error budget', 'Alert on burn rate with two windows', 'Write alert rules that do not flap and do not stay silent', 'Reduce alarms until each one is worth getting up for'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['user', 'Users', 'user', 'want to buy'], ['sli', 'SLI', 'chart', 'good / all'], ['slo', 'SLO', 'check', '99.9 % in 30 days'], ['bud', 'Error budget', 'dollar', '0.1 % may fail'], ['call', 'On call', 'clock', 'is woken']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'BUDGET', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How good is good enough?',
      p: ['The shop has 300 alerts. CPU over 80 %, heap over 90 %, a single 500: every night the phone rings, and mostly nothing is wrong. So the person on call mutes it. Then checkout fails for two hours, and the alert is number 41 of that evening. At the same time product management wants new features, while the team says that stability comes first, and both only have feelings as arguments.',
          'Service level objectives replace the feelings with a number: “99.9 % of the orders succeed within 30 days”. From this follows how many errors are **allowed**, when somebody has to be woken, and when the team stops building features and repairs instead. 100 % is never the goal, because nobody can pay for it and no user notices the difference.'],
      c: ['key', 'An SLO says how good is good enough, and thus when to act.'], on: ['user', 'slo'], bad: ['call'], note: '300 alerts → 3 targets', m: ['good enough?', 'a number', '300 alerts'] },
    { tag: 'CONCEPT', n: 'SLI, SLO, SLA', h: 'SLI, SLO, SLA',
      p: ['The **SLI** (indicator) is the measurement: good events divided by all events. The **SLO** (objective) is the internal target for it with a period: 99.9 % over 30 days. The **SLA** (agreement) is the contract with the customer, including consequences such as a refund. So the SLO has to be stricter than the SLA; you want to notice the problem before it costs money.',
          'A good SLI has the form **good / valid**: “requests answered with non-5xx in under 300 ms, divided by all valid requests”. What does not count must be decided: health checks, 4xx caused by the client, bots. A 429 because your limit is too low, on the other hand, is your problem. Such small decisions change the number more than any tuning.'],
      table: [['', 'What', 'Example'], ['SLI', 'measurement', '99.94 % of the orders OK'], ['SLO', 'internal target', '≥ 99.9 % in 30 days'], ['SLA', 'contract', '≥ 99.5 %, otherwise 10 % back']],
      c: ['key', 'SLI measures, SLO wants, SLA promises.'], on: ['sli', 'slo'], note: 'SLI = good events / valid events', m: ['which word?', 'measure, want, promise', 'SLA = SLO'], hub: [['rest', 'slos-monitoring'], ['sys', 'availability-slos']] },
    { tag: 'CONCEPT', n: 'What to measure', h: 'Measure where the user stands',
      p: ['CPU at 95 % is no problem for any user. A failed payment is. So begin with **user journeys**: search, basket, checkout, and choose one or two SLIs for each. Requests need availability and latency. Data pipelines need freshness (“not older than 10 minutes”) and correctness. Stores need durability.',
          'The closer to the user you measure, the more honest: at the load balancer you also see requests that never reached the application. In the application itself you miss exactly the total failure, since a dead service counts no errors. For things that many must work through, additionally a **synthetic** test order every minute helps; it also notices failures at night when there is no traffic.'],
      table: [['Journey', 'SLI'], ['search', 'p95 < 300 ms'], ['checkout', 'share of successful orders'], ['price import', 'age of the data < 15 min'], ['mail dispatch', 'sent within 5 min']],
      c: ['tip', 'Three to five SLOs per service are enough.'], on: ['user', 'sli'], note: 'load balancer sees more than the application', m: ['measure where?', 'close to the user', 'CPU as an SLI'] },
    { tag: 'THEORY', n: 'Nines', h: 'What a nine costs',
      p: ['The code tab calculates the allowed failure in 30 days: 99 % are 432 minutes, 99.9 % are 43.2, 99.99 % only 4.3. In 4.3 minutes nobody has got up, opened the laptop and understood the problem. So from four nines on **a person is no longer fast enough**: automatic failover is needed, several zones, and deployments that take themselves back.',
          'Each additional nine costs roughly ten times as much. In addition dependencies multiply: five services in series with 99.9 % each give 99.5 %. So you cannot promise more than what you depend on, unless you can do without it: a cache, a default answer, a queue. The user on a mobile phone has perhaps 99 % network anyway, and does not notice the fourth nine.'],
      c: ['warn', '99.99 % means 4.3 minutes a month: no human reacts that fast.'], on: ['slo'], o: { mem: { l: '30 DAYS', c: ['99 % → 432 min', '99.9 % → 43 min', '99.99 % → 4.3 min'], hl: [2] } }, note: '0.999⁵ = 0.995', m: ['how many nines?', 'what users notice', 'five dependencies'], hub: [['sys', 'napkin-math']] },
    { tag: 'CONCEPT', n: 'Error budget', h: 'The error budget is there to be spent',
      p: ['If 99.9 % are the target, 0.1 % may fail. With 12 million requests that is 12,000 errors: the **error budget**. In the code tab 7,200 are used up, that is 60 %. What remains is freedom: for risky releases, experiments, maintenance. Whoever never uses up the budget is too careful, or has set the target too low.',
          'What happens when it is empty is decided **beforehand** and in writing, together with product management: no more releases except repairs, until the value is right again. This ends the old quarrel of features against stability, since both sides look at the same number. Without such an agreement the SLO is only a pretty chart.'],
      c: ['key', 'Budget left → take risks. Budget empty → repair.'], on: ['bud'], o: { mem: { l: 'BUDGET', c: ['allowed 12,000', 'used 7,200', 'left 40 %'], hl: [2] } }, note: 'budget = (1 − SLO) × valid events', m: ['may we release?', 'look at the budget', 'no agreement'] },
    { tag: 'CONCEPT', n: 'Burn rate', h: 'Burn rate: how fast is the budget going?',
      p: ['The **burn rate** says how many times faster than allowed you produce errors. At 1 the budget is used up exactly at the end of the 30 days. At an error rate of 0.6 % with a target of 99.9 %, it is 6, and the budget is gone after five days. At a total failure it is 1,000, and it lasts 43 minutes.',
          'This solves the problem of fixed limits. “More than 1 % errors” is arbitrary: for a 99.99 % service far too late, for a 95 % service far too early. The burn rate relates to **your** target, and says at the same time how urgent it is: 14.4 for an hour costs 2 % of the monthly budget, so wake somebody. A rate of 1 over three days is a ticket for Monday.'],
      table: [['Burn rate', 'Budget empty after', 'Reaction'], ['1', '30 days', 'none'], ['3', '10 days', 'ticket'], ['6', '5 days', 'wake (over 6 h)'], ['14.4', '50 hours', 'wake (over 1 h)'], ['1,000', '43 minutes', 'total failure']],
      c: ['key', 'Burn rate = error rate / allowed error rate.'], on: ['bud'], bad: ['sli'], note: '0.0144 / 0.001 = 14.4 → 2 % of the budget per hour', m: ['how urgent?', 'burn rate', 'fixed limit of 1 %'] },
    { tag: 'SOLUTION', n: 'Two windows', h: 'Alert with a long and a short window',
      p: ['One window is not enough. A long one (1 h) is certain that it matters, but still fires long after the end, because the errors remain in it. A short one (5 min) notices the end at once, but also fires at every little hiccup. So both are combined: **long AND short** over the limit. The long one says “it matters”, the short one “it is still going on”.',
          'The simulation in the code tab shows it. A blip of three minutes with 5 % errors: quiet. An incident with 3 % errors from minute 400: the page comes at minute 428, and at 462 it is quiet again, two minutes after the end. The naive rule “over 1 %” would have been red during the blip too. With 100 % errors the same rule needs less than a minute.'],
      c: ['key', 'Page if the 1 h window and the 5 min window both burn at 14.4.'], on: ['bud', 'call'], f: [['bud', 'call', 'bad', 'both windows']], o: { mem: { l: 'MINUTE', c: ['300 blip → quiet', '428 PAGE', '460 over', '462 quiet'], hl: [1] } }, note: 'burn[1h] > 14.4 and burn[5m] > 14.4   ·   burn[6h] > 6 and burn[30m] > 6', m: ['when to wake?', 'long and short', 'one window'] },
    { tag: 'THEORY', n: 'Alert rules', h: 'pending, firing, and the alert that stays silent',
      p: ['A Prometheus rule has an expression and usually a **`for`**: only when it has been true without interruption for that long does *pending* become *firing*. The second code tab shows the effect: the same shaky curve gives four messages without `for`, one with it, and with **`keep_firing_for`** the alert does not end at the first good value. The price is delay: `for: 15m` means fifteen minutes of failure without a message.',
          'The dangerous case is the opposite: `orders_per_minute < 1` should fire if nothing is ordered. If the application is dead, there is **no** time series any more, the expression gives an empty result, and the alert is silent. So add `absent(…)` or watch `up == 0`. And who watches Prometheus? A constantly firing *dead man’s switch*, whose absence an external service reports.'],
      c: ['warn', 'No data is not “all well”. Check for `absent()`.'], on: ['sli'], bad: ['call'], o: { mem: { l: 'RULE', c: ['.F.FF.FFFF → 4 messages', 'for 3m → 1', 'NaN → silent!'], hl: [2] } }, note: 'expr: orders:rate5m < 1 or absent(orders:rate5m)   for: 5m', m: ['fires or not?', 'for + absent', 'missing series'] },
    { tag: 'CONCEPT', n: 'Symptom', h: 'Wake people for symptoms, not for causes',
      p: ['Ask of each alert: does a **user** notice it, and can a person do something **now**? Only if both are true may it wake someone. “CPU at 90 %” is a possible cause, and often simply good use of the machine. “Checkout fails” is a symptom, regardless of the cause, even one that nobody has thought of. Causes belong on the dashboard that you open afterwards.',
          'There are exceptions: things that will certainly become a failure and need lead time. The disk will be full in four hours, the certificate expires in seven days, replication is falling behind. These alerts use a forecast (`predict_linear`) and usually go out as a ticket. Everything else, “for information”, goes neither by phone nor by mail, but on a dashboard; nobody reads 500 mails.'],
      table: [['Situation', 'Channel'], ['users affected, action possible now', 'phone'], ['will hurt in days', 'ticket'], ['interesting', 'dashboard'], ['nobody ever acts', 'delete']],
      c: ['key', 'Two questions: does a user notice it? can I do something now?'], on: ['user', 'call'], note: 'page on symptoms, debug with causes', m: ['wake someone?', 'user + action', 'CPU > 80 %'] },
    { tag: 'SOLUTION', n: 'Alertmanager', h: 'Grouping, inhibiting, muting',
      p: ['When the database goes down, 60 services report latency, full pools and errors. Prometheus finds this out; the **Alertmanager** makes one message of it. It **groups** alerts with the same labels, waits a little for more (`group_wait`), and repeats after hours. **Inhibition** suppresses symptoms while the cause is firing: `DatabaseDown` silences the warnings, as in the last line of the second code tab.',
          'A **silence** mutes during maintenance, with an end time and a name. Routing goes by labels: `severity=page` to the phone of the team in `team`, `severity=ticket` into the tracker. Every alert carries a link to its **runbook** and the dashboard; an alert without instructions produces a guessing game at three in the morning.'],
      c: ['tip', 'Each alert: severity, team, summary, runbook link.'], on: ['call'], o: { mem: { l: 'DB DOWN', c: ['61 alerts', '→ 2 messages', 'warnings inhibited'], hl: [1] } }, note: 'group_by: [service]   inhibit: DatabaseDown → severity="warning"', m: ['60 messages?', 'group, inhibit', 'no runbook'] },
    { tag: 'CASE', n: 'Case', h: 'Case: from 312 alerts a week to 9',
      p: ['A team counts: 312 pages in a week, 280 closed without any action. Three people have asked for a transfer. They print the list and ask of every rule: when did it last lead to an action? Two thirds are deleted. For checkout, search and import they define one SLO each with burn-rate alerts. Capacity (disk, certificates) becomes tickets.',
          'In the first month there are nine alerts a week, and eight of them were real. One incident slipped through: a partner received empty files for two days. The answer was not 50 new rules but **one** new SLI, “files with content”. Every week the team now goes through all pages in 15 minutes: useful, wrong, too late? Rules are maintained like code, in the repository with review and tests (`promtool test rules`).'],
      c: ['key', 'An alert to which nobody reacts teaches people to ignore alerts.'], on: ['call', 'slo'], o: { mem: { l: 'PER WEEK', c: ['312, of which 32 useful', '9, of which 8 useful'], hl: [1] } }, note: 'for each rule: when did it last lead to an action?', m: ['which may go?', 'no action → delete', 'fear of missing something'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'Where SLOs do not fit',
      p: ['With little traffic the statistics fail: at 50 orders a day, a single error is 2 %, and the budget of 99.9 % is empty after one. Then take longer periods, synthetic requests, or combine several paths, and look at each error individually. For a tool with twelve internal users an SLO is theatre; a simple “is it reachable” is enough.',
          'Averages can hide things as well: 99.9 % overall can mean that **one** customer has been getting 100 % errors for days. So look at the SLI per large customer, country or endpoint too. And a target without power is worthless: if nobody stops a release when the budget is empty, better leave it. Start with one path and a target slightly below the current value, and tighten it later.'],
      c: ['warn', 'One customer with 100 % errors disappears in 99.9 %.'], on: ['sli'], bad: ['user'], note: '50 orders a day, 1 error = 2 %', m: ['does it fit?', 'enough traffic + power', 'one customer hidden'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['SLOs turn “is it stable?” into a number, and the error budget turns the number into decisions. Alerts follow from this: few, for symptoms, with two windows and a runbook. The rest is discipline: delete what nobody reacts to.',
          'In interviews you are asked for the difference between SLI, SLO and SLA, and good candidates calculate along: 99.9 % are 43 minutes, 0.6 % errors are burn rate 6, five days until empty. The best question to ask back: “What happens with you when the budget is empty?”'],
      table: [['Topic', 'Rule'], ['SLI', 'good / valid, close to the user'], ['SLO', '3–5 per service, stricter than the SLA'], ['budget', '99.9 % = 43 min in 30 days'], ['burn rate', 'error rate / allowed rate'], ['page', '1 h and 5 min over 14.4'], ['silence', 'absent(), up == 0'], ['channel', 'phone only: user + action now'], ['care', 'review every week, delete']],
      c: ['key', 'Budget left: release. Budget empty: repair.'], on: ['slo', 'bud'], note: 'SLI → SLO → budget → burn rate → page', m: ['what remains?', '8 rules', 'no consequences'] },
  ],
  code: { title: 'JAVA', name: 'ErrorBudget.java', noviz: true, src: `import java.util.*;

public class ErrorBudget {
    record Slo(String name, double target, int days) {
        double budget() { return 1 - target; }
        double minutesDown() { return days * 24 * 60 * budget(); }
        double burnRate(long bad, long total) { return total == 0 ? 0 : (double) bad / total / budget(); }
        double hoursUntilEmpty(double burn) { return days * 24 / burn; }
    }

    // Page only if the long window says "it matters" and the short one says "it is still going on".
    static String decide(double long1, double short1, double long6, double short6) {
        if (long1 >= 14.4 && short1 >= 14.4) return "PAGE (2 % of the budget in 1 h)";
        if (long6 >= 6 && short6 >= 6) return "PAGE (5 % in 6 h)";
        return "quiet";
    }

    static double[] perMinute;      // share of failed requests, one value per minute
    static double burn(Slo slo, int now, int minutes) {
        double sum = 0;
        int from = Math.max(0, now - minutes + 1);
        for (int i = from; i <= now; i++) sum += perMinute[i];
        return sum / minutes / slo.budget();
    }

    public static void main(String[] args) {
        System.out.println("target    allowed downtime in 30 days");
        for (double t : new double[]{0.99, 0.999, 0.9999})
            System.out.printf(Locale.US, "%-8s  %.1f min%n", t * 100 + " %", new Slo("x", t, 30).minutesDown());

        Slo slo = new Slo("checkout", 0.999, 30);
        long total = 12_000_000, bad = 7_200;
        System.out.printf(Locale.US, "allowed %d errors, used %d = %.0f %%, left %.0f %%%n", Math.round(total * slo.budget()), bad,
                100 * bad / (total * slo.budget()), 100 - 100 * bad / (total * slo.budget()));
        for (double errors : new double[]{0.001, 0.006, 0.0144, 1.0})
            System.out.printf(Locale.US, "error rate %.2f %% -> burn rate %.1f, budget empty after %.1f h%n",
                    errors * 100, errors / slo.budget(), slo.hoursUntilEmpty(errors / slo.budget()));

        perMinute = new double[720];
        Arrays.fill(perMinute, 0.0002);                                // the usual noise
        for (int m = 300; m < 303; m++) perMinute[m] = 0.05;           // a blip of 3 minutes, 5 % errors
        for (int m = 400; m < 460; m++) perMinute[m] = 0.03;           // a real incident: 3 % for an hour
        String before = "quiet";
        for (int m = 60; m < 720; m++) {
            String d = decide(burn(slo, m, 60), burn(slo, m, 5), burn(slo, m, 360), burn(slo, m, 30));
            if (!d.equals(before)) System.out.printf("minute %d: %s%n", m, d);
            before = d;
        }
        long naive = 0;
        for (double v : perMinute) if (v > 0.01) naive++;
        System.out.println("a rule “error rate > 1 %” would have been red in " + naive + " minutes, also during the blip");
    }
}`, out: `target    allowed downtime in 30 days
99.0 %    432.0 min
99.9 %    43.2 min
99.99 %   4.3 min
allowed 12000 errors, used 7200 = 60 %, left 40 %
error rate 0.10 % -> burn rate 1.0, budget empty after 720.0 h
error rate 0.60 % -> burn rate 6.0, budget empty after 120.0 h
error rate 1.44 % -> burn rate 14.4, budget empty after 50.0 h
error rate 100.00 % -> burn rate 1000.0, budget empty after 0.7 h
minute 428: PAGE (2 % of the budget in 1 h)
minute 462: quiet
a rule “error rate > 1 %” would have been red in 63 minutes, also during the blip`, note: 'Allowed downtime, error budget, burn rate, and a simulation of twelve hours: a blip stays quiet, a real incident pages after 28 minutes and ends 2 minutes after the repair.' },
  codes: [
    { title: 'JAVA', name: 'AlertRule.java', noviz: true, src: `import java.util.*;
import java.util.function.DoublePredicate;

public class AlertRule {
    enum State { INACTIVE, PENDING, FIRING }

    // Like a Prometheus rule: expr, for, keep_firing_for.
    static class Rule {
        final String name; final DoublePredicate expr; final int forMinutes, keepFiring;
        State state = State.INACTIVE;
        int trueSince = -1, lastTrue = -1;
        Rule(String name, DoublePredicate expr, int forMinutes, int keepFiring) { this.name = name; this.expr = expr; this.forMinutes = forMinutes; this.keepFiring = keepFiring; }
        State evaluate(int minute, double value) {
            if (expr.test(value)) {
                if (trueSince < 0) trueSince = minute;
                lastTrue = minute;
                if (minute - trueSince >= forMinutes) state = State.FIRING;
                else if (state != State.FIRING) state = State.PENDING;
            } else {
                trueSince = -1;
                if (state == State.PENDING || state == State.FIRING && minute - lastTrue > keepFiring) state = State.INACTIVE;
            }
            return state;
        }
    }

    static int run(Rule r, double... values) {
        StringBuilder line = new StringBuilder();
        int notifications = 0;
        State before = State.INACTIVE;
        for (int m = 0; m < values.length; m++) {
            State s = r.evaluate(m, values[m]);
            if (s == State.FIRING && before != State.FIRING) notifications++;
            line.append(s == State.INACTIVE ? '.' : s == State.PENDING ? 'p' : 'F');
            before = s;
        }
        System.out.printf("%-26s %s  notifications %d%n", r.name, line, notifications);
        return notifications;
    }

    // Alertmanager: many alerts with the same group become one message; a cause silences its symptoms.
    record Alert(String name, String service, String severity) { }
    static Map<String, List<String>> group(List<Alert> alerts) {
        boolean databaseDown = alerts.stream().anyMatch(a -> a.name().equals("DatabaseDown"));
        Map<String, List<String>> out = new TreeMap<>();
        for (Alert a : alerts)
            if (!(databaseDown && a.severity().equals("warning")))
                out.computeIfAbsent(a.service(), k -> new ArrayList<>()).add(a.name());
        return out;
    }

    public static void main(String[] args) {
        double[] flapping = {0, 3, 0, 3, 3, 0, 3, 3, 3, 3, 0, 3, 3, 0, 0, 0, 0};
        run(new Rule("> 1 %", v -> v > 1, 0, 0), flapping);
        run(new Rule("> 1 % for 3m", v -> v > 1, 3, 0), flapping);
        run(new Rule("… keep_firing_for 2m", v -> v > 1, 3, 2), flapping);

        double[] gone = {5, 5, Double.NaN, Double.NaN, Double.NaN, Double.NaN};      // the application no longer sends anything
        run(new Rule("orders/min < 1", v -> v < 1, 2, 0), gone);
        run(new Rule("… or absent()", v -> v < 1 || Double.isNaN(v), 2, 0), gone);

        System.out.println(group(List.of(new Alert("HighLatency", "shop", "warning"), new Alert("PoolExhausted", "shop", "warning"),
                new Alert("CheckoutBurnRate", "shop", "page"), new Alert("DatabaseDown", "postgres", "page"))));
    }
}`, out: `> 1 %                      .F.FF.FFFF.FF....  notifications 4
> 1 % for 3m               .p.pp.pppF.pp....  notifications 1
… keep_firing_for 2m       .p.pp.pppFFFFFF..  notifications 1
orders/min < 1             ......  notifications 0
… or absent()              ..ppFF  notifications 1
{postgres=[DatabaseDown], shop=[CheckoutBurnRate]}`, note: 'A Prometheus rule as a state machine: `for`, `keep_firing_for`, the silent alert when data are missing, and grouping with inhibition.' },
    { title: 'YAML', name: 'slo-rules.yaml', src: `groups:
  - name: checkout-slo            # 99.9 % of POST /orders without 5xx
    rules:
      - record: checkout:errors:ratio_rate5m
        expr: |
          sum(rate(http_server_requests_seconds_count{uri="/orders",method="POST",status=~"5.."}[5m]))
          / sum(rate(http_server_requests_seconds_count{uri="/orders",method="POST"}[5m]))
      # … the same with [1h], [30m] and [6h]
      - alert: CheckoutBurnRate
        expr: |
          (checkout:errors:ratio_rate1h > 14.4 * 0.001 and checkout:errors:ratio_rate5m > 14.4 * 0.001)
          or
          (checkout:errors:ratio_rate6h > 6 * 0.001 and checkout:errors:ratio_rate30m > 6 * 0.001)
        labels: { severity: page, team: shop }
        annotations:
          summary: "Checkout burns its error budget too fast"
          runbook_url: https://wiki.example.com/runbooks/checkout
      - alert: ShopMissing
        expr: absent(up{job="shop"} == 1)
        for: 2m
        labels: { severity: page, team: shop }`, note: 'The two-window rule from the lesson as a Prometheus file, plus the alert for “there are no data at all”. Check it with promtool check rules.' },
  ],
  quiz: [
    ['The target is 99.9 %, and at the moment 0.6 % fail. Burn rate?', ['0.6', '6', '60', '99.3'], 1, '0.006 / 0.001 = 6, so the budget lasts five days.'],
    ['Why a short window in addition to the long one?', ['To save memory', 'So that the alert ends soon after the incident', 'Because of the SLA', 'To find more errors'], 1, 'The long window still contains the old errors.'],
    ['The rule `orders < 1` stays silent although the shop is dead. Why?', ['The limit is wrong', 'There is no time series any more, so no result', 'for is too short', 'The Alertmanager is grouping'], 1, 'absent() catches the missing series.'],
  ],
  cheat: ['SLI = good / valid; SLO = target; SLA = contract.', '99.9 % in 30 days = **43 min**; 99.99 % = 4.3 min.', 'Budget = (1 − SLO) × events: spend it, stop when empty.', 'Burn rate = error rate / (1 − SLO).', 'Page: 1 h **and** 5 min > 14.4; or 6 h **and** 30 min > 6.', '`for` against flapping, `absent()` against silence.', 'Phone only for: user notices + can act now.', 'Every alert has a runbook; delete those without action.'],
}),
};
