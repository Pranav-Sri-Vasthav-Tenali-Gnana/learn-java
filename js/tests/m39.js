export default {
'servlet-api': [
  ['m', 'Who creates the `HttpServletRequest` object?', ['The browser', 'The servlet in init()', 'The container', 'The Spring container'], 2, 'Tomcat parses the bytes and passes the object to service().'],
  ['m', 'When is `init()` called?', ['Before every request', 'Once per session', 'Once, before the first service()', 'Once per thread'], 2, 'One instance, one initialization.'],
  ['m', 'Which field in a servlet is harmless?', ['private final DataSource ds', 'private User currentUser', 'private StringBuilder out', 'private int requestId'], 0, 'A DataSource is thread-safe and the same for all; the others are request data.'],
  ['m', 'Which pattern wins for `/api/v1/x` if `/api/*`, `/api/v1/*` and `/` are mapped?', ['/api/*, because it was declared first', '/', 'All three are called in turn', '/api/v1/*'], 3, 'The longest prefix wins, whatever the order of declaration.'],
  ['m', 'What does `loadOnStartup = 1` achieve?', ['One thread only', 'The servlet is created at start-up instead of at the first request', 'The servlet starts Tomcat', 'One instance per core'], 1, 'Errors in init() show at deployment.'],
  ['m', 'A JSON body is posted. What does `getParameter("name")` return?', ['The value from the JSON', 'An exception', 'null', 'The whole body'], 2, 'Only the query string and form bodies become parameters.'],
  ['m', 'What is the difference between a parameter and an attribute of a request?', ['Parameters come from the client, attributes are set on the server', 'None', 'Attributes come from headers', 'Parameters can hold any object'], 0, 'Attributes are Objects passed between filters, servlets and views.'],
  ['m', 'Why does `é` arrive as `Ã©` from a form?', ['The browser sends the wrong bytes', 'Java strings do not know é', 'The URL is too long', 'The UTF-8 bytes are decoded as ISO-8859-1'], 3, 'That is the default of the specification if no charset is given.'],
  ['m', 'When does `setCharacterEncoding("UTF-8")` no longer have an effect on parameters?', ['In doPost', 'After the first getParameter', 'In a filter', 'With GET'], 1, 'The body has been parsed by then.'],
  ['m', 'What does “committed” mean?', ['Status and headers have been sent', 'The transaction has ended', 'The servlet is destroyed', 'The body is complete'], 0, 'Only body bytes can follow now.'],
  ['m', 'What happens when `sendRedirect` is called after the commit?', ['The redirect is sent all the same', 'Nothing', 'IllegalStateException', 'The browser reloads'], 2, 'A 302 would need a new status line.'],
  ['m', 'What does the browser see of a `forward`?', ['Status 302', 'A new address', 'Two responses', 'Nothing'], 3, 'It takes place inside the server, within one request.'],
  ['m', 'What is the purpose of Post/Redirect/Get?', ['It is faster', 'Reloading the page repeats a GET and not the POST', 'It avoids cookies', 'It encrypts the form'], 1, 'F5 repeats the last request, and that is now the harmless GET.'],
  ['m', 'To which path does Spring Boot map the `DispatcherServlet`?', ['/*', '/spring', '/', '*.do'], 2, 'As the default servlet it gets everything that nobody else wants.'],
  ['m', 'What does `HttpServlet` do on a HEAD request if only doGet is written?', ['It runs doGet and drops the body', '405', '404', 'It calls doPost'], 0, 'The headers, including the length, stay.'],
  ['m', 'What is in `getPathInfo()` for the mapping `/files/*` and the request `/app/files/a/b.txt` (context `/app`)?', ['/files/a/b.txt', '/app', 'b.txt', '/a/b.txt'], 3, 'It is the part behind the servlet path.'],
  ['m', 'Both `getWriter()` and `getOutputStream()` are called on one response. What happens?', ['Both write into the body', 'The second call throws an IllegalStateException', 'The output is doubled', 'The first is closed'], 1, 'Text or bytes: you have to decide.'],
  ['m', 'How does a Spring WAR without web.xml register its servlet?', ['Tomcat knows Spring', 'Through a main method', 'Through a ServletContainerInitializer that the container finds', 'Through JNDI'], 2, 'SpringServletContainerInitializer is listed in META-INF/services.'],
  ['m', 'A library throws `ClassNotFoundException: javax.servlet.Filter` in Tomcat 11. Why?', ['It was built for the old package name', 'The JDK is too new', 'web.xml is missing', 'The filter is not registered'], 0, 'Since Servlet 5.0 the package is jakarta.servlet.'],
  ['m', 'An exception occurs after 20 KB of the response have been written. What does the client get?', ['500 with an error page', '404', 'Nothing at all', '200 and an incomplete body'], 3, 'The buffer of 8 KB was flushed long ago, with status 200.'],
  ['o', `class Counter {
  private int last;
  int begin(int v) { last = v; return last; }
  int end() { return last; }
}
public class Main {
  public static void main(String[] args) {
    Counter servlet = new Counter();
    servlet.begin(1);       // request 1
    servlet.begin(2);       // request 2 overlaps
    System.out.println(servlet.end() + " " + servlet.end());
  }
}`, ['1 2', '2 2', '1 1', '2 1'], 1, 'One instance, one field: the second request overwrote the value of the first.'],
  ['o', `byte[] wire = "é".getBytes(java.nio.charset.StandardCharsets.UTF_8);
String asServlet = new String(wire, java.nio.charset.StandardCharsets.ISO_8859_1);
System.out.println(wire.length + " " + asServlet.length());`, ['1 1', '2 1', '1 2', '2 2'], 3, 'Two bytes in UTF-8, and Latin-1 makes one character out of every byte.'],
  ['o', `String broken = new String("é".getBytes(java.nio.charset.StandardCharsets.UTF_8), java.nio.charset.StandardCharsets.ISO_8859_1);
String back = new String(broken.getBytes(java.nio.charset.StandardCharsets.ISO_8859_1), java.nio.charset.StandardCharsets.UTF_8);
System.out.println(broken.equals("é") + " " + back.equals("é"));`, ['false true', 'true true', 'false false', 'true false'], 0, 'Latin-1 maps all 256 bytes, so the damage can be undone. With UTF-8 in the wrong place it could not.'],
  ['o', `System.out.println(java.net.URLDecoder.decode("a+b%2Bc%20d", java.nio.charset.StandardCharsets.UTF_8));`, ['a+b+c d', 'a b%2Bc d', 'a b+c d', 'a+b%2Bc%20d'], 2, 'In form encoding + is a blank; a real plus is %2B.'],
  ['o', `List<String> patterns = List.of("/", "/api/*", "/api/v1/*", "*.do");
String path = "/api/v1/x.do", best = "/";
for (String p : patterns)
  if (p.endsWith("/*") && path.startsWith(p.substring(0, p.length() - 1)) && p.length() > best.length()) best = p;
System.out.println(best);`, ['/', '/api/v1/*', '*.do', '/api/*'], 1, 'The longest prefix wins, and prefix comes before extension.'],
  ['o', `import jakarta.servlet.http.*;
public class Main {
  static class Get extends HttpServlet {
    @Override protected void doGet(HttpServletRequest q, HttpServletResponse p) {}
  }
  public static void main(String[] args) {
    Object o = new Get();
    System.out.println((o instanceof jakarta.servlet.Servlet) + " " + (o instanceof Runnable) + " " + o.getClass().getSuperclass().getSuperclass().getSimpleName());
  }
}`, ['true true HttpServlet', 'false false Object', 'true false Object', 'true false GenericServlet'], 3, 'HttpServlet extends GenericServlet, which implements Servlet. It is not a thread.', { lib: 'Tomcat 11' }],
  ['o', `java.io.Reader body = new java.io.StringReader("{}");
System.out.println(new java.io.BufferedReader(body).readLine());
System.out.println(new java.io.BufferedReader(body).readLine());`, ['{}\n{}', '{}\nnull', 'null\n{}', '{}\n'], 1, 'The first reader has consumed the stream; a second reader finds nothing. The same happens with a request body.'],
  ['o', `class Response {
  int status = 200; boolean committed;
  void setStatus(int s) { if (!committed) status = s; }
  void flush() { committed = true; }
}
public class Main {
  public static void main(String[] args) {
    Response r = new Response();
    r.setStatus(201); r.flush(); r.setStatus(500);
    System.out.println(r.status);
  }
}`, ['201', '200', '500', '0'], 0, 'The change before the commit counts, the one after it is ignored.'],
  ['o', `String uri = "/shop/hello/a/b", ctx = "/shop", servlet = "/hello";
String info = uri.substring(ctx.length() + servlet.length());
System.out.println(info);`, ['a/b', '/hello/a/b', '/a/b', '/shop'], 2, 'pathInfo begins with the slash.'],
  ['o', `Map<String, String[]> params = new TreeMap<>();
for (String pair : "a=1&b=&a=2".split("&")) {
  String[] kv = pair.split("=", 2);
  params.merge(kv[0], new String[]{kv[1]}, (x, y) -> new String[]{x[0], y[0]});
}
System.out.println(params.get("a").length + " [" + params.get("b")[0] + "] " + params.get("c"));`, ['1 [] null', '2 [null] null', '2 [] []', '2 [] null'], 3, 'Repeated names collect, an empty value is "" and a missing one is null.'],
  ['o', `abstract class Http {
  final void service(String m) { if (m.equals("GET")) doGet(); else if (m.equals("POST")) doPost(); else System.out.println(501); }
  void doGet() { System.out.println(405); }
  void doPost() { System.out.println(405); }
}
public class Main {
  public static void main(String[] args) {
    Http h = new Http() { @Override void doPost() { System.out.println(201); } };
    h.service("GET"); h.service("POST");
  }
}`, ['405\n201', '201\n201', '405\n405', '200\n201'], 0, 'The template method calls the default implementation for what is not overridden.'],
  ['o', `var order = new ArrayList<String>();
Runnable init = () -> order.add("init"), service = () -> order.add("service"), destroy = () -> order.add("destroy");
boolean ready = false;
for (int i = 0; i < 2; i++) { if (!ready) { init.run(); ready = true; } service.run(); }
destroy.run();
System.out.println(order);`, ['[init, service, init, service, destroy]', '[init, service, service, destroy]', '[service, service, destroy]', '[init, init, service, service, destroy]'], 1, 'Initialization happens once, before the first service().'],
  ['t', 'What is a servlet, and what does the container do for it?', 'A servlet is a Java class that implements `jakarta.servlet.Servlet`, usually by extending `HttpServlet`. It contains the answer to requests, but it has no main method and opens no socket.\nThe container (Tomcat, Jetty) does the rest: it accepts connections, parses HTTP, chooses a thread, finds the servlet through the URL mapping, passes request and response objects, manages sessions and the life cycle init, service, destroy. Because both sides only know the specification, the same servlet runs in any container.'],
  ['t', 'Is a servlet thread-safe?', 'Not by itself. There is one instance per declaration, and the container calls `service()` on it from many threads at the same time. Local variables and the request object belong to one thread, instance fields to all of them.\nSo request data in a field is a race: one user may see the data of another. Allowed are immutable or thread-safe fields such as a DataSource or an AtomicLong. The same applies to Spring controllers and services, since they are singletons.'],
  ['t', 'Describe the way of a request from the browser to a Spring controller.', 'The connector of Tomcat accepts the TCP connection, a worker thread reads and parses the request. The host and the context path choose the application. Then the filter chain runs (encoding, security, tracing), and at its end stands the servlet chosen by the mapping, for Spring the `DispatcherServlet` on `/`.\nThis asks the handler mappings for the controller method, resolves the arguments, calls the method and has a message converter write the result into the response. On the way back the filters see the response in reverse order, and the thread returns to the pool.'],
  ['t', 'What is the difference between forward and redirect?', 'A forward is a call within the server: the same request and response objects are passed to another resource. The browser notices nothing, the URL remains, request attributes are preserved, and there is one round trip.\nA redirect is an answer to the client: status 302 (or 303, 307, 308) with a Location header. The browser makes a new request, the URL changes, attributes are lost. After a successful POST you redirect, so that a reload does not repeat the action; for rendering a view you forward.'],
  ['t', 'What does “response committed” mean, and which errors follow from it?', 'Output is first collected in a buffer, 8 KB in Tomcat. When it is full or is flushed, the status line and the headers are sent and the response is committed. After that the status can no longer be changed: `setStatus` is ignored, `sendError` and `sendRedirect` throw an IllegalStateException.\nThe typical consequence is a 200 with a truncated document when an exception occurs while streaming. So compute the result first and write afterwards, or with streaming formats signal the error inside the body or by breaking off the connection.'],
  ['t', 'Why can a logging filter break a controller that expects a JSON body?', 'The request body is a stream from the socket and can be read only once. If the filter reads it for the log, the stream is at its end when Spring wants to parse the JSON, and the controller answers 400 because of a missing body.\nThe solution is a wrapper around the request which keeps a copy: `ContentCachingRequestWrapper` in Spring stores what the application reads, so you log after the chain. Think of the size limit and of passwords in the body.'],
  ['t', 'How does the container choose the servlet for a URL?', 'First it finds the application by the longest matching context path. Within it the order is fixed: an exact pattern, then the longest prefix pattern with `/*` at the end, then an extension pattern such as `*.jsp`, and finally the default servlet mapped to `/`.\nThe order of declaration does not matter, and exactly one servlet is called. Finer patterns such as `/orders/{id}` do not exist in the Servlet API; the framework within its servlet takes care of that.'],
  ['t', 'Why should the DispatcherServlet be mapped to `/` and not to `/*`?', '`/` makes it the default servlet: it receives all the requests for which there is no better pattern, while `*.jsp` still goes to the JSP servlet.\n`/*` is a prefix pattern and beats extension patterns. Then a forward to `/WEB-INF/item.jsp` would arrive at the DispatcherServlet again, which would look for a controller for this path: 404 or an endless loop instead of a rendered page.'],
  ['t', 'What are the ways of registering a servlet, and what does Spring Boot use?', '`web.xml`, the annotation `@WebServlet`, and the programmatic way through `ServletContext.addServlet`, typically in a `ServletContainerInitializer` which the container discovers through META-INF/services.\nFrameworks use the programmatic way, as no file has to be written by the user. Spring Boot starts the server itself and registers servlets and filters from beans: `ServletRegistrationBean`, `FilterRegistrationBean`, or simply a Filter bean. `@WebServlet` is only found with `@ServletComponentScan`.'],
  ['t', 'What changed from javax.servlet to jakarta.servlet, and how do you notice a mixture?', 'Oracle gave Java EE to the Eclipse Foundation but kept the rights to the name javax. From Servlet 5.0 on the packages are therefore called `jakarta.servlet`. The content is almost the same, the class names are different for the JVM.\nA filter compiled against javax does not implement the interface that Tomcat 10 or later looks for. You see ClassNotFoundException or NoClassDefFoundError for `javax.servlet…`, or a filter that is simply ignored. The solution is a version of the library for Jakarta, not an additional old API jar.'],
  ['c', 'URL matcher', 'Write class `Mapper` with `static String match(List<String> patterns, String path)`: exact pattern first, then the longest `/prefix/*` (which also matches `/prefix` itself), then `*.ext`, then `/`, otherwise `null`.', `import java.util.*;
class Mapper {
  static String match(List<String> patterns, String path) {
    return patterns.get(0);
  }
}`, `List<String> p = List.of("/", "*.do", "/api/*", "/api/v1/*", "/api/v1/info");
checkEq("/api/v1/info", Mapper.match(p, "/api/v1/info"), "exact");
checkEq("/api/v1/*", Mapper.match(p, "/api/v1/x.do"), "longest prefix before extension");
checkEq("/api/*", Mapper.match(p, "/api"), "the prefix itself");
checkEq("/", Mapper.match(p, "/apix"), "only whole segments");
checkEq("*.do", Mapper.match(p, "/a/b.do"), "extension");
checkEq(null, Mapper.match(List.of("/a"), "/b"), "nothing");`, `import java.util.*;
class Mapper {
  static String match(List<String> patterns, String path) {
    if (patterns.contains(path)) return path;
    String best = null;
    for (String p : patterns) if (p.endsWith("/*")) {
      String prefix = p.substring(0, p.length() - 2);
      if ((path.equals(prefix) || path.startsWith(prefix + "/")) && (best == null || p.length() > best.length())) best = p;
    }
    if (best != null) return best;
    for (String p : patterns) if (p.startsWith("*.") && path.endsWith(p.substring(1))) return p;
    return patterns.contains("/") ? "/" : null;
  }
}`],
  ['c', 'Query parser', 'Write class `Query` with `static Map<String, List<String>> parse(String query)`: decode names and values as UTF-8 form encoding, keep repeated values in order, a name without `=` gets the value `""`, `null` or an empty query gives an empty map.', `import java.util.*;
class Query {
  static Map<String, List<String>> parse(String query) {
    Map<String, List<String>> m = new LinkedHashMap<>();
    for (String p : query.split("&")) m.put(p.split("=")[0], List.of(p.split("=")[1]));
    return m;
  }
}`, `checkEq(Map.of("a", List.of("1", "2"), "b", List.of("x")), Query.parse("a=1&b=x&a=2"), "repeated");
checkEq(List.of("é +"), Query.parse("n=%C3%A9+%2B").get("n"), "decoded");
checkEq(List.of(""), Query.parse("flag").get("flag"), "no value");
checkEq(List.of("b=c"), Query.parse("a=b=c").get("a"), "only the first =");
check(Query.parse("").isEmpty() && Query.parse(null).isEmpty(), "empty");`, `import java.util.*;
class Query {
  static Map<String, List<String>> parse(String query) {
    Map<String, List<String>> m = new LinkedHashMap<>();
    if (query == null || query.isEmpty()) return m;
    for (String p : query.split("&")) {
      if (p.isEmpty()) continue;
      int i = p.indexOf('=');
      String k = dec(i < 0 ? p : p.substring(0, i)), v = i < 0 ? "" : dec(p.substring(i + 1));
      m.computeIfAbsent(k, x -> new ArrayList<>()).add(v);
    }
    return m;
  }
  private static String dec(String s) { return java.net.URLDecoder.decode(s, java.nio.charset.StandardCharsets.UTF_8); }
}`],
  ['c', 'Buffered response', 'Write class `Resp` with a buffer of 8 characters: `void setStatus(int)`, `void write(String)`, `boolean committed()`, `String wire()`. The text `"<status>|"` goes on the wire when more than 8 characters are buffered or on `void flush()`; then the buffer follows. Later writes go straight to the wire, later `setStatus` calls are ignored.', `class Resp {
  private int status = 200;
  private final StringBuilder wire = new StringBuilder();
  void setStatus(int s) { status = s; }
  void write(String s) { wire.append(s); }
  void flush() {}
  boolean committed() { return false; }
  String wire() { return wire.toString(); }
}`, `Resp r = new Resp();
r.write("12345678");
check(!r.committed() && r.wire().isEmpty(), "8 characters still fit");
r.setStatus(404); r.write("9");
check(r.committed(), "committed at 9");
checkEq("404|123456789", r.wire(), "status first");
r.setStatus(500); r.write("x");
checkEq("404|123456789x", r.wire(), "status is final");
Resp e = new Resp(); e.flush();
checkEq("200|", e.wire(), "an empty flush commits");
e.flush();
checkEq("200|", e.wire(), "only one status line");`, `class Resp {
  private int status = 200;
  private boolean committed;
  private final StringBuilder buf = new StringBuilder(), wire = new StringBuilder();
  void setStatus(int s) { if (!committed) status = s; }
  void write(String s) {
    if (committed) { wire.append(s); return; }
    buf.append(s);
    if (buf.length() > 8) flush();
  }
  void flush() {
    if (!committed) { committed = true; wire.append(status).append('|'); }
    wire.append(buf); buf.setLength(0);
  }
  boolean committed() { return committed; }
  String wire() { return wire.toString(); }
}`],
],

'web-containers': [
  ['m', 'What does the poller thread of the NIO connector do?', ['It watches many connections for incoming data', 'It executes servlets', 'It compiles JSPs', 'It collects garbage'], 0, 'One Selector for thousands of idle connections.'],
  ['m', 'Which part of Tomcat stands for one web application?', ['Engine', 'Connector', 'Context', 'Valve'], 2, 'Host → Context → Wrapper.'],
  ['m', 'What is limited by `maxThreads`?', ['Requests processed at the same time', 'Open connections', 'Sessions', 'Servlets'], 0, 'The default is 200.'],
  ['m', 'What is `acceptCount`?', ['The maximum number of requests per connection', 'The number of acceptor threads', 'The number of retries', 'The queue of the operating system for connections not yet accepted'], 3, 'It is the backlog of the server socket.'],
  ['m', '1000 users have a page open and read it. How many worker threads do they occupy?', ['1000', 'Practically none', '200', 'One per browser tab'], 1, 'Only running requests need a thread.'],
  ['m', '400 requests/s with 250 ms each. How many threads are busy on average?', ['1600', '400', '100', '25'], 2, '400 · 0.25 = 100.'],
  ['m', 'A service behind you becomes ten times slower, the load stays the same. What happens to the number of threads needed?', ['It becomes ten times larger', 'It stays the same', 'It becomes ten times smaller', 'It doubles'], 0, 'L = λ · W is linear in the duration.'],
  ['m', 'The pool has 200 threads, the database pool 10 connections, and all requests need the database. What limits the throughput?', ['The threads', 'acceptCount', 'maxConnections', 'The database pool'], 3, '190 threads wait in getConnection.'],
  ['m', 'What does `spring.threads.virtual.enabled=true` change in Tomcat?', ['The servlets become reactive', 'Each request runs on its own virtual thread', 'maxThreads is doubled', 'HTTP/2 is switched on'], 1, 'The worker pool is replaced by an executor with one thread per task.'],
  ['m', 'What do you have to watch out for after switching to virtual threads?', ['Servlets are no longer allowed to block', 'The heap must be smaller', 'Scarce resources need a limit of their own', 'Filters no longer run'], 2, 'The thread pool no longer slows anything down by accident.'],
  ['m', 'For which work do virtual threads bring nothing?', ['Calculations that use the CPU', 'Waiting for HTTP', 'JDBC calls', 'Reading files'], 0, 'The number of cores stays the same.'],
  ['m', 'What happens to the worker thread after `startAsync()` and the return from `service()`?', ['It waits for complete()', 'It ends', 'It is blocked', 'It goes back to the pool'], 3, 'The response remains open without a thread.'],
  ['m', 'Where in a WAR do libraries belong?', ['META-INF/lib', 'WEB-INF/lib', 'lib/', 'WEB-INF/classes'], 1, 'And everything under WEB-INF cannot be fetched by the browser.'],
  ['m', 'In which order does the class loader of a web application in Tomcat search (apart from JDK and API classes)?', ['Server first, then WAR', 'Alphabetically', 'WAR first, then server', 'Only the server'], 2, 'So applications can bring their own versions.'],
  ['m', 'What is the advantage of an embedded server?', ['The server version is part of the application and is tested with it', 'Several applications share one process', 'No port is needed', 'Servlets are no longer needed'], 0, 'Same server on the laptop, in the test and in production.'],
  ['m', 'Why does Spring Boot 4 have no Undertow starter?', ['Undertow is too slow', 'Its licence changed', 'It only runs on Windows', 'Undertow did not support Servlet 6.1'], 3, 'Boot 4 requires Servlet 6.1; Tomcat 11 and Jetty 12.1 have it.'],
  ['m', 'What is Netty?', ['A servlet container', 'A network library, the basis of Spring WebFlux', 'A JSP compiler', 'A load balancer'], 1, 'It does not implement the Servlet API.'],
  ['m', '`getRemoteAddr()` always returns 10.0.0.2. Why?', ['Tomcat is configured for localhost', 'The clients share an address', 'This is the proxy; the client is in X-Forwarded-For', 'IPv6 is switched off'], 2, 'Let Tomcat evaluate the forwarded headers.'],
  ['m', 'When may you trust `X-Forwarded-For`?', ['If only your own proxy can reach the server and it overwrites the header', 'Always', 'With HTTPS', 'Never'], 0, 'Any client can send the header itself.'],
  ['m', 'What does graceful shutdown do?', ['It saves sessions to disk', 'It kills the process after 1 s', 'It restarts the server', 'It accepts nothing new and lets running requests finish'], 3, 'Up to the configured time limit, 30 s by default.'],
  ['o', `double perSecond = 250, seconds = 0.4;
System.out.println((int) Math.ceil(perSecond * seconds));`, ['625', '100', '250', '40'], 1, 'Little’s law: 250 · 0.4.'],
  ['o', `import java.util.concurrent.*;
public class Main {
  public static void main(String[] args) throws Exception {
    var pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(2));
    var gate = new CountDownLatch(1);
    int refused = 0;
    for (int i = 0; i < 5; i++)
      try { pool.execute(() -> { try { gate.await(); } catch (InterruptedException e) {} }); }
      catch (RejectedExecutionException e) { refused++; }
    System.out.println(refused);
    gate.countDown(); pool.shutdown();
  }
}`, ['0', '1', '2', '3'], 2, 'One runs, two wait, two are refused: workers, queue, refusal, as in the container.'],
  ['o', `try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
  var all = new java.util.concurrent.CountDownLatch(300);
  var fs = new ArrayList<java.util.concurrent.Future<Boolean>>();
  for (int i = 0; i < 300; i++) fs.add(ex.submit(() -> { all.countDown(); return all.await(10, java.util.concurrent.TimeUnit.SECONDS); }));
  int ok = 0; for (var f : fs) if (f.get()) ok++;
  System.out.println(ok);
}`, ['200', '0', '8', '300'], 3, 'All 300 are waiting at the same time; a pool of 200 threads would never have got there.'],
  ['o', `try (var pool = java.util.concurrent.Executors.newFixedThreadPool(2)) {
  var all = new java.util.concurrent.CountDownLatch(3);
  var fs = new ArrayList<java.util.concurrent.Future<Boolean>>();
  for (int i = 0; i < 3; i++) fs.add(pool.submit(() -> { all.countDown(); return all.await(500, java.util.concurrent.TimeUnit.MILLISECONDS); }));
  System.out.println(fs.get(0).get());
}`, ['false', 'true', 'null', 'A deadlock without end'], 0, 'With two threads only two tasks are inside at once; the first gives up after its timeout.'],
  ['o', `var permits = new java.util.concurrent.Semaphore(2);
int served = 0, busy = 0;
for (int i = 0; i < 5; i++) if (permits.tryAcquire()) served++; else busy++;
System.out.println(served + " " + busy);`, ['5 0', '2 3', '0 5', '3 2'], 1, 'A bulkhead: two go through, the others immediately get a 503.'],
  ['o', `String header = "203.0.113.9, 10.0.0.7, 10.0.0.2";
String[] hops = header.split(",\\\\s*");
int i = hops.length - 1;
while (i > 0 && hops[i].startsWith("10.")) i--;
System.out.println(hops[i]);`, ['10.0.0.2', '10.0.0.7', '203.0.113.9', '203.0.113.9, 10.0.0.7'], 2, 'From the right, skip your own proxies: the first foreign address is the client. This is how RemoteIpValve proceeds.'],
  ['o', `int maxThreads = 200;
for (double s : new double[]{0.1, 1, 2})
  System.out.print((int) (maxThreads / s) + " ");`, ['20 200 400 ', '2000 200 100 ', '200 200 200 ', '2000 1000 100 '], 1, 'Throughput = threads / duration.'],
  ['o', `String war = "shop.war";
String ctx = war.equals("ROOT.war") ? "" : "/" + war.substring(0, war.length() - 4);
System.out.println("[" + ctx + "] [" + ("ROOT.war".equals("ROOT.war") ? "" : "/ROOT") + "]");`, ['[/shop.war] []', '[shop] [/ROOT]', '[/shop] [/ROOT]', '[/shop] []'], 3, 'The file name is the context path, ROOT stands for the empty one.'],
  ['o', `import org.apache.catalina.startup.Tomcat;
public class Main {
  public static void main(String[] args) {
    Tomcat t = new Tomcat();
    var c = t.getConnector();
    System.out.println(c.getProperty("maxThreads") + " " + c.getProperty("maxConnections") + " " + c.getProperty("acceptCount"));
  }
}`, ['200 8192 100', '100 200 8192', '200 200 200', '10 100 200'], 0, 'The defaults of the NIO connector.', { lib: 'Tomcat 11' }],
  ['o', `var queue = new ArrayDeque<String>();
int running = 0, max = 2;
for (String r : List.of("a", "b", "c", "d")) if (running < max) running++; else queue.add(r);
running--;                                   // a is finished
if (!queue.isEmpty()) { System.out.print(queue.poll() + " "); running++; }
System.out.println(running + " " + queue);`, ['d 2 [c]', 'c 1 [d]', 'c 2 [d]', 'a 2 [c, d]'], 2, 'A free worker takes the oldest waiting request.'],
  ['o', `var t = Thread.ofVirtual().unstarted(() -> {});
System.out.println(t.isVirtual() + " " + t.isDaemon() + " [" + t.getName() + "]");`, ['true false [virtual-1]', 'true true []', 'false true []', 'true true [main]'], 1, 'Virtual threads are always daemons and have no name unless you give them one: noticeable in logs.'],
  ['o', `class Server {
  boolean open = true; int running = 1;
  String request() { return open ? "200" : "503"; }
  void shutdown() { open = false; }
}
public class Main {
  public static void main(String[] args) {
    Server s = new Server();
    String before = s.request();
    s.shutdown();
    System.out.println(before + " " + s.request() + " still running: " + s.running);
  }
}`, ['200 200 still running: 1', '503 503 still running: 0', '200 503 still running: 0', '200 503 still running: 1'], 3, 'Graceful: nothing new, but the running request is not cut off.'],
  ['t', 'Explain the thread-per-request model and its limit.', 'For each running request the container takes a thread from a pool; it executes filters, servlet and controller and blocks while waiting for the database or other services. This is easy to write, to read and to debug, because a stack trace shows the whole way.\nThe limit is the number of threads, 200 in Tomcat. By Little’s law 200 threads with 2 s per request manage only 100 requests/s, although the CPU is idle. Remedies: shorter waiting times (timeouts, caches), async servlets, reactive programming, or virtual threads, which make waiting cheap.'],
  ['t', 'What do maxThreads, maxConnections and acceptCount mean?', '`maxThreads` is the number of requests processed at the same time. `maxConnections` is the number of connections which Tomcat keeps open, including idle keep-alive connections; more are not accepted for the moment. `acceptCount` is the queue of the operating system for these.\nA request beyond maxThreads therefore first waits inside Tomcat, then in the backlog, and only then is it refused. With large values an overload shows as long response times and not as errors, which is often worse.'],
  ['t', 'How would you choose the size of the thread pool?', 'With Little’s law: requests per second at peak times the average duration in seconds gives the number of busy threads; add a reserve for fluctuations. 300/s at 200 ms are 60, so 200 is generous.\nThen look at what lies behind. If every request needs a database connection and the pool has 20, more threads only lengthen the queue there. With pure CPU work the number of cores is the limit. And measure: `tomcat.threads.busy` in relation to the maximum under real load.'],
  ['t', 'What do virtual threads change for a servlet application?', 'Each request gets its own virtual thread; when it blocks, the carrier thread is released. Thousands of waiting requests are then no problem, the code stays ordinary blocking code, and the debugger and stack traces work as usual. In Spring Boot a property is enough.\nWhat does not change: CPU work is not faster, and databases do not get more connections. The thread pool as an accidental brake is gone, so you need limits at the scarce points, for example a semaphore per service. Also check large ThreadLocal caches.'],
  ['t', 'WAR or embedded server?', 'With a WAR the application is put into a server that operations installs and updates. Several applications share a process and are separated by class loaders. The version of the server may differ between environments, and redeploying easily leaks class loaders.\nWith the embedded server Tomcat is a dependency in the executable JAR. One process per application, the same version everywhere, start with `java -jar`, ideal for containers. A disadvantage is that a security update of Tomcat requires a new build of each application. New projects nearly always choose embedded.'],
  ['t', 'An application no longer answers, the CPU is at 5 %. How do you proceed?', 'I suspect occupied worker threads. I take two or three thread dumps at intervals of a few seconds with `jcmd <pid> Thread.print` and look at the `http-nio-…-exec` threads. If most of them are in the same stack, the cause is there: a socket read in an HTTP client, getConnection of the database pool, a lock.\nImmediate measures: a timeout for this call, a restart if necessary, possibly switch off the feature. In the long run: timeouts everywhere, a circuit breaker, a bulkhead for the service, and an alarm on busy threads. Simply raising maxThreads usually only delays the standstill.'],
  ['t', 'What are async servlets for, and do you still need them with virtual threads?', 'With `startAsync()` the response is kept open while the worker thread returns to the pool. Another thread completes it later. This separated the number of waiting requests from the number of threads, and Spring uses it for CompletableFuture, DeferredResult and SseEmitter.\nFor ordinary blocking calls virtual threads achieve the same with simpler code. Async is still useful when the response really depends on an external event or is sent in pieces over a long time: long polling, server-sent events, notifications to many clients.'],
  ['t', 'Which problems arise behind a reverse proxy, and how do you solve them?', 'The application sees the proxy as its client: wrong IP address in logs and rate limits, `http` instead of `https`, wrong host in generated links and redirects, and cookies without the Secure attribute.\nThe proxy sends X-Forwarded-For, -Proto and -Host or the standard header Forwarded. In Spring Boot you switch on the evaluation with `server.forward-headers-strategy`. As anyone can send such headers, the proxy has to overwrite them and the application must be reachable only through it.'],
  ['t', 'Why do redeployments in a running Tomcat cause memory leaks?', 'Each web application has its own class loader, and all its classes with their static fields hang on it. After undeploying, the loader should be collected by the garbage collector. If anything outside still points to an object of the application, the whole loader stays alive.\nTypical culprits are threads that were not ended, ThreadLocals on the pool threads of the server, registered JDBC drivers and shutdown hooks. Each redeploy then leaves tens of megabytes in Metaspace. Close resources in a ServletContextListener, or simply restart the process, which is normal with embedded servers.'],
  ['t', 'What happens at a deployment with graceful shutdown?', 'The platform sends SIGTERM. Spring Boot closes the connector for new requests, waits for the running ones up to `spring.lifecycle.timeout-per-shutdown-phase` (30 s by default), then closes the context: pools, schedulers, @PreDestroy methods. After that the JVM ends.\nFor the user to notice nothing, the load balancer must stop sending first. In Kubernetes both happen at the same time, so a short preStop pause is common. Long-running jobs need their own solution, as they exceed the time limit.'],
  ['c', 'Capacity planner', 'Write class `Plan` with `static int threads(double perSecond, double seconds)` (rounded up) and `static double maxRate(int threads, int dbConnections, double seconds, double dbSeconds)`: the lower of the rates which the threads and the database connections allow.', `class Plan {
  static int threads(double perSecond, double seconds) { return (int) (perSecond / seconds); }
  static double maxRate(int threads, int dbConnections, double seconds, double dbSeconds) { return threads / seconds; }
}`, `checkEq(50, Plan.threads(500, 0.1), "500/s at 100 ms");
checkEq(4, Plan.threads(7, 0.5), "round up");
checkEq(100.0, Plan.maxRate(200, 100, 2.0, 0.1), "threads limit");
checkEq(200.0, Plan.maxRate(200, 10, 0.1, 0.05), "database limits");`, `class Plan {
  static int threads(double perSecond, double seconds) { return (int) Math.ceil(perSecond * seconds); }
  static double maxRate(int threads, int dbConnections, double seconds, double dbSeconds) {
    return Math.min(threads / seconds, dbConnections / dbSeconds);
  }
}`],
  ['c', 'Worker pool with refusal', 'Write class `Gate` (one thread is enough): constructor `Gate(int workers, int queue)`, `String arrive(String id)` returns `"run"`, `"wait"` or `"503"`; `String finish()` ends one running request and returns the id of the request that moves up from the queue (first in, first out), or `null`.', `import java.util.*;
class Gate {
  Gate(int workers, int queue) {}
  String arrive(String id) { return "run"; }
  String finish() { return null; }
}`, `Gate g = new Gate(1, 2);
checkEq("run", g.arrive("a"), "a");
checkEq("wait", g.arrive("b"), "b");
checkEq("wait", g.arrive("c"), "c");
checkEq("503", g.arrive("d"), "d");
checkEq("b", g.finish(), "b moves up");
checkEq("wait", g.arrive("e"), "room in the queue again");
checkEq("c", g.finish(), "c"); checkEq("e", g.finish(), "e");
checkEq(null, g.finish(), "nobody is waiting");
checkEq("run", g.arrive("f"), "a worker is free");`, `import java.util.*;
class Gate {
  private final int workers, queue;
  private int running;
  private final Deque<String> waiting = new ArrayDeque<>();
  Gate(int workers, int queue) { this.workers = workers; this.queue = queue; }
  String arrive(String id) {
    if (running < workers) { running++; return "run"; }
    if (waiting.size() < queue) { waiting.add(id); return "wait"; }
    return "503";
  }
  String finish() {
    String next = waiting.poll();
    if (next == null) running--;
    return next;
  }
}`],
  ['c', 'Client address behind proxies', 'Write class `ClientIp` with `static String of(String remoteAddr, String forwardedFor, Set<String> trusted)`: if `remoteAddr` is not trusted, return it. Otherwise go through the header (comma-separated, may be `null`) from right to left and return the first address that is not trusted; if all are trusted, return the leftmost one, without a header `remoteAddr`.', `import java.util.*;
class ClientIp {
  static String of(String remoteAddr, String forwardedFor, Set<String> trusted) {
    return forwardedFor == null ? remoteAddr : forwardedFor.split(",")[0];
  }
}`, `Set<String> t = Set.of("10.0.0.1", "10.0.0.2");
checkEq("5.5.5.5", ClientIp.of("5.5.5.5", "1.1.1.1", t), "forged header without a proxy");
checkEq("9.9.9.9", ClientIp.of("10.0.0.1", "9.9.9.9", t), "one proxy");
checkEq("9.9.9.9", ClientIp.of("10.0.0.1", "1.1.1.1, 9.9.9.9, 10.0.0.2", t), "forged entry on the left");
checkEq("10.0.0.2", ClientIp.of("10.0.0.1", "10.0.0.2, 10.0.0.1", t), "all trusted");
checkEq("10.0.0.1", ClientIp.of("10.0.0.1", null, t), "no header");`, `import java.util.*;
class ClientIp {
  static String of(String remoteAddr, String forwardedFor, Set<String> trusted) {
    if (!trusted.contains(remoteAddr) || forwardedFor == null || forwardedFor.isBlank()) return remoteAddr;
    String[] hops = forwardedFor.split(",");
    for (int i = hops.length - 1; i >= 0; i--) if (!trusted.contains(hops[i].trim())) return hops[i].trim();
    return hops[0].trim();
  }
}`],
],

'filters-listeners-sessions': [
  ['m', 'What happens if a filter does not call `chain.doFilter`?', ['The container calls it itself', 'Neither later filters nor the servlet run', 'An exception is thrown', 'Only the servlet is skipped'], 1, 'The filter has answered the request itself.'],
  ['m', 'Filters A and B are registered in this order. Who sees the finished response last?', ['B', 'The servlet', 'A', 'Both at the same time'], 2, 'First in, last out.'],
  ['m', 'How do you give a filter bean in Spring Boot a fixed position?', ['With @Order or a FilterRegistrationBean', 'By its class name', 'By the order of the imports', 'It is not possible'], 0, 'Small numbers are further outside.'],
  ['m', 'How can a filter “change” a request header?', ['req.setHeader(…)', 'By reflection on the Tomcat class', 'Through the session', 'By passing on an HttpServletRequestWrapper'], 3, 'The request itself has no setters for it.'],
  ['m', 'For which dispatcher type does a filter mapping count if nothing is stated?', ['All', 'REQUEST', 'ERROR', 'REQUEST and FORWARD'], 1, 'Everything else has to be named.'],
  ['m', 'What is `OncePerRequestFilter` for?', ['It limits requests per user', 'It caches responses', 'It prevents a filter from running several times for one request', 'It runs on the first request only'], 2, 'It marks the request with an attribute.'],
  ['m', 'Which listener is suited to closing a pool when the application stops?', ['ServletContextListener', 'HttpSessionListener', 'ServletRequestListener', 'HttpSessionAttributeListener'], 0, 'contextDestroyed is called at the end.'],
  ['m', 'What does the browser have of the `HttpSession`?', ['All attributes, encrypted', 'The user name', 'Nothing at all', 'Only the id in a cookie'], 3, 'The content stays on the server.'],
  ['m', 'What is wrong with calling `req.getSession()` in a filter for all requests?', ['It is forbidden', 'It creates a session for every visitor without one', 'It deletes attributes', 'It blocks the thread'], 1, 'Bots and health checks fill up the memory.'],
  ['m', 'Which attribute prevents JavaScript from reading the cookie?', ['Secure', 'SameSite', 'HttpOnly', 'Path'], 2, 'So XSS cannot simply steal the session id.'],
  ['m', 'What does `SameSite=Lax` do?', ['The cookie is sent along from foreign pages only with top-level GET navigation', 'The cookie is never sent', 'The cookie is valid for subdomains', 'The cookie is encrypted'], 0, 'A foreign form with POST no longer brings it along.'],
  ['m', 'How do you delete a cookie?', ['resp.removeCookie(name)', 'session.invalidate()', 'With an empty Set-Cookie header', 'Send it again with Max-Age=0, same path and domain'], 3, 'Only the browser can delete it, and it identifies it by name, path and domain.'],
  ['m', 'What is session fixation?', ['A session which never expires', 'The attacker knows the id before the victim logs in', 'Two users with one password', 'A deadlock in the session'], 1, 'changeSessionId() after the login makes the known id worthless.'],
  ['m', 'When does a session expire with the default setting?', ['30 minutes after login', 'When the tab is closed', 'After 30 minutes without a request', 'At midnight'], 2, 'Each request resets the clock.'],
  ['m', 'With three instances behind a load balancer users are logged out at random. Why?', ['The session lies in the memory of one instance', 'The cookie is too long', 'The clocks differ', 'Tomcat permits only one user'], 0, 'Sticky sessions, a shared store or tokens solve it.'],
  ['m', 'What is required of objects in a session which is stored in Redis?', ['They must be records', 'They must be immutable', 'They must be entities', 'They must be serializable, also across versions'], 3, 'So store ids and simple values.'],
  ['m', 'Why does `@ControllerAdvice` not catch an exception from a filter?', ['Filters may not throw exceptions', 'The filter runs outside the DispatcherServlet', 'It only catches RuntimeExceptions', 'It has the wrong order'], 1, 'The advice is a part of Spring MVC, further inside.'],
  ['m', 'What is `DelegatingFilterProxy`?', ['A proxy server', 'A filter that forwards to other hosts', 'A filter of the container which passes calls on to a Spring bean', 'A JDK proxy for servlets'], 2, 'It connects the life cycle of the container with that of Spring.'],
  ['m', 'A filter should measure the duration, also in the case of exceptions. How?', ['try { chain.doFilter } finally { measure }', 'Measure before chain.doFilter', 'catch (Exception e) {} and measure', 'In a listener'], 0, 'Finally runs in both cases and does not swallow the exception.'],
  ['m', 'What happens with `new Cookie("msg", "hello world")` and `addCookie` in Tomcat?', ['The blank is encoded', 'The value is cut off', 'The browser refuses it', 'IllegalArgumentException, blanks are not allowed'], 3, 'Encode the value yourself, for instance with URLEncoder or Base64.'],
  ['o', `List<String> out = new ArrayList<>();
Runnable servlet = () -> out.add("S");
Runnable b = () -> { out.add("b1"); servlet.run(); out.add("b2"); };
Runnable a = () -> { out.add("a1"); b.run(); out.add("a2"); };
a.run();
System.out.println(out);`, ['[a1, a2, b1, b2, S]', '[a1, b1, S, b2, a2]', '[a1, b1, S, a2, b2]', '[b1, a1, S, a2, b2]'], 1, 'Nested calls: the last one in is the first one out.'],
  ['o', `List<String> out = new ArrayList<>();
boolean loggedIn = false;
Runnable servlet = () -> out.add("secret");
Runnable auth = () -> { if (!loggedIn) out.add("401"); servlet.run(); };
auth.run();
System.out.println(out);`, ['[401]', '[secret]', '[]', '[401, secret]'], 3, 'The return after the rejection is missing: the protected code runs.'],
  ['o', `import jakarta.servlet.http.Cookie;
public class Main {
  public static void main(String[] args) {
    Cookie c = new Cookie("theme", "dark");
    System.out.println(c.getMaxAge() + " " + c.isHttpOnly() + " " + c.getPath());
  }
}`, ['-1 false null', '0 true /', '1800 false /', '-1 true null'], 0, '−1 means: until the browser closes. Protection you must switch on yourself.', { lib: 'Tomcat 11' }],
  ['o', `import jakarta.servlet.http.Cookie;
public class Main {
  public static void main(String[] args) {
    try { new Cookie("my cookie", "x"); System.out.println("ok"); }
    catch (IllegalArgumentException e) { System.out.println("bad name"); }
    Cookie c = new Cookie("a", "b");
    c.setAttribute("SameSite", "Lax");
    System.out.println(c.getAttribute("samesite"));
  }
}`, ['ok\nLax', 'bad name\nnull', 'bad name\nLax', 'ok\nnull'], 2, 'A blank is not allowed in the name; attribute names ignore case.', { lib: 'Tomcat 11' }],
  ['o', `Map<String, Map<String, Object>> store = new HashMap<>();
store.put("X", new HashMap<>(Map.of("basket", 3)));      // known to the attacker
var content = store.remove("X");                         // login: changeSessionId
content.put("user", "ann");
store.put("Y", content);
System.out.println(store.get("X") + " " + store.get("Y").get("basket"));`, ['{basket=3} 3', 'null null', '{user=ann} 3', 'null 3'], 3, 'The content has moved, the old id leads nowhere.'],
  ['o', `import java.util.*;
class Req {
  final Map<String, String> h = Map.of("X-User", "bob");
  String header(String n) { return h.get(n); }
}
class Wrapped extends Req {
  final Req r; Wrapped(Req r) { this.r = r; }
  @Override String header(String n) { return n.equals("X-User") ? "ann" : r.header(n); }
}
public class Main {
  static String servlet(Req r) { return r.header("X-User"); }
  public static void main(String[] args) {
    Req r = new Req();
    System.out.println(servlet(r) + " " + servlet(new Wrapped(r)) + " " + servlet(r));
  }
}`, ['bob ann ann', 'bob ann bob', 'ann ann ann', 'bob bob bob'], 1, 'The wrapper answers differently, the original remains unchanged.'],
  ['o', `long timeout = 1800, last = 0;
int alive = 0;
for (long now : new long[]{1000, 2500, 4000, 6000})
  if (now - last < timeout) { alive++; last = now; } else { System.out.print("expired at " + now + " "); break; }
System.out.println(alive);`, ['expired at 2500 1', 'expired at 4000 2', 'expired at 6000 3', '4'], 2, 'The idle time counts: 1000, 1500, 1500, then 2000 seconds.'],
  ['o', `String header = "theme=dark; JSESSIONID=ab=c; x=";
Map<String, String> m = new TreeMap<>();
for (String p : header.split(";\\\\s*")) { int i = p.indexOf('='); m.put(p.substring(0, i), p.substring(i + 1)); }
System.out.println(m);`, ['{JSESSIONID=ab=c, theme=dark, x=}', '{JSESSIONID=ab, theme=dark}', '{theme=dark, JSESSIONID=ab=c, x=null}', '{JSESSIONID=ab=c, theme=dark}'], 0, 'Only the first = separates; an empty value is permitted.'],
  ['o', `import java.util.*;
import java.util.concurrent.atomic.*;
public class Main {
  static final String MARK = "done";
  static void once(Map<String, Object> req, Runnable r) { if (req.putIfAbsent(MARK, true) == null) r.run(); }
  public static void main(String[] args) {
    var n = new AtomicInteger(); var req = new HashMap<String, Object>();
    once(req, n::incrementAndGet);      // REQUEST
    once(req, n::incrementAndGet);      // ERROR dispatch
    once(new HashMap<>(), n::incrementAndGet);
    System.out.println(n);
  }
}`, ['3', '1', '0', '2'], 3, 'This is the trick of OncePerRequestFilter: an attribute per request.'],
  ['o', `StringBuilder log = new StringBuilder();
Runnable servlet = () -> { throw new IllegalStateException("x"); };
Runnable timer = () -> { log.append("start "); servlet.run(); log.append("stop"); };
try { timer.run(); } catch (IllegalStateException e) { log.append("error"); }
System.out.println(log);`, ['start stop error', 'start error', 'error', 'start stop'], 1, 'Without finally the “after” part is missing when an exception occurs.'],
  ['o', `Map<String, String> sessions = new HashMap<>();
int created = 0;
for (String cookie : new String[]{null, null, "s1"}) {
  if (cookie == null || !sessions.containsKey(cookie)) { created++; sessions.put("s" + created, ""); }
}
System.out.println(created);`, ['1', '3', '2', '0'], 2, 'Visitors without a cookie cause a new session each time: the effect of getSession() on bots.'],
  ['o', `var basket = new ArrayList<>(List.of("tea"));
Map<String, Object> session = new HashMap<>();
session.put("basket", basket);
basket.add("milk");                                  // after setAttribute
System.out.println(((List<?>) session.get("basket")).size());`, ['2', '1', '0', 'ClassCastException'], 0, 'In memory the session holds a reference. With Redis it would have been serialized, and the change lost without a new setAttribute.'],
  ['t', 'How does a filter chain work?', 'The container builds a chain of all filters whose mapping fits the request, with the servlet at the end. Each filter receives request, response and the chain. Code before `chain.doFilter` runs on the way in, the call runs everything further inside, code after it on the way out; so the order is mirrored like an onion.\nIf a filter does not call the chain, the request ends there, which is used for rejections, cached answers and redirects. It may also pass on wrappers instead of the original objects and thereby change what the others see.'],
  ['t', 'What is the difference between a filter, an interceptor and an aspect?', 'A filter belongs to the Servlet API, sees every request to the container including static resources and can exchange request and response, but does not know the controller. A HandlerInterceptor belongs to Spring MVC, runs within the DispatcherServlet and knows the handler method; its exceptions reach the exception handlers.\nAn aspect belongs to Spring AOP and surrounds methods of beans, without reference to HTTP. Accordingly: security, encoding and correlation ids in filters, web-specific things in interceptors, transactions, retries and measuring of services in aspects.'],
  ['t', 'How does an HttpSession work technically?', 'At the first `getSession()` the container creates an object with a random id of 128 bits, stores it in a map in its memory and sends the id as the cookie `JSESSIONID`. The browser encloses it with each request, the container finds the object again and resets the idle timer.\nThe attributes stay on the server; only the key wanders. After 30 minutes without a request, or through `invalidate()`, the session disappears. Consequences: the key must be protected like a password, the memory grows with the number of users, and with several instances the session has to be shared or bound.'],
  ['t', 'Explain session fixation and the protection against it.', 'The attacker obtains a valid, anonymous session id and foists it on the victim, for instance through a link with the id in the URL or a cookie set by another subdomain. If the victim logs in and the id stays the same, the attacker is logged in too, since they know the id.\nProtection: change the id at login with `request.changeSessionId()`; the content is kept. In addition, accept ids only from cookies and not from URLs. Spring Security changes the id by default, with a self-made login you must do it yourself.'],
  ['t', 'Which attributes should a session cookie have, and what does each protect against?', 'HttpOnly keeps JavaScript from reading it, so that an XSS gap does not immediately hand over the session. Secure ensures that it is never sent over unencrypted HTTP. SameSite=Lax or Strict prevents the browser from sending it along with requests triggered by foreign pages, which removes most CSRF attacks.\nIn addition: the narrowest possible path and no Domain attribute, so that subdomains do not receive it, perhaps the prefix `__Host-`. With SameSite=None, needed for embedding in foreign sites, Secure is mandatory and a CSRF token is indispensable.'],
  ['t', 'How do you handle sessions with several application instances?', 'Sticky sessions: the load balancer binds a user to an instance. Simple, but a restart or failure loses the sessions, and the load is distributed unevenly. Shared store: Spring Session puts the data in Redis or a database; any instance can answer, at the price of a network access and serialization.\nWithout a session: the state is in a signed token with the client. This scales very well but makes revocation and changes of rights difficult. For classic web applications the shared store is usually the best choice, for APIs the token.'],
  ['t', 'Why is the order of filters important? Give an example.', 'Each filter sees only what those outside have let through or changed. If the filter for the correlation id is inside of security, then rejected requests have no id in the log, precisely those one wants to investigate. If the encoding filter comes after a filter which reads a parameter, the encoding has no effect any more.\nThe compression must be outside of everything that writes to the body. In Spring Boot the order is a number: `@Order` or FilterRegistrationBean; Spring Security has −100. With `@WebFilter` there is no guaranteed order.'],
  ['t', 'A filter runs twice for one request. What can be the reasons?', 'First: the request is dispatched several times. After an exception the container forwards to the error page with the type ERROR, with a forward FORWARD, with async ASYNC; if the filter is mapped for these types, it runs again.\nSecond: double registration in Spring Boot. Each Filter bean is registered automatically in the container; if you additionally add it to the Spring Security chain, it exists twice. Solutions: derive from `OncePerRequestFilter`, or a `FilterRegistrationBean` with `setEnabled(false)` for the bean.'],
  ['t', 'What are listeners for in the Servlet API?', 'They are called by the container when events occur. `ServletContextListener` for start and stop: create or close resources; Spring’s ContextLoaderListener starts the application context of a WAR in this way. `HttpSessionListener` for creating and expiring sessions, for instance to count active users or to release reservations.\nFurthermore there are listeners for requests and for changes of attributes. They do not change the request and cannot reject it; that is what filters are for. In Spring applications most of these tasks are taken over by ApplicationEvents and @PreDestroy.'],
  ['t', 'Why should sessions be kept small, and what does not belong in them?', 'Each session costs memory for at least 30 minutes after the last request: 1 MB for 10 000 users are 10 GB. With an external store the whole session is also serialized and transferred, often on every request.\nEntities do not belong there: they become outdated, drag lazily loaded relations and the closed Hibernate session with them, and a changed class makes old sessions unreadable after a deployment. Good contents are ids, the CSRF token, language, a step in a form. Everything else is loaded anew by id.'],
  ['c', 'Filter chain', 'Write class `Pipe` with `interface Step { void run(List<String> log, Runnable next); }` and `static void execute(List<Step> steps, List<String> log, Runnable target)`: each step gets a `next` which runs the rest; at the end comes `target`. A step that does not call `next` ends the chain.', `import java.util.*;
class Pipe {
  interface Step { void run(List<String> log, Runnable next); }
  static void execute(List<Step> steps, List<String> log, Runnable target) {
    for (Step s : steps) s.run(log, () -> {});
    target.run();
  }
}`, `List<String> log = new ArrayList<>();
Pipe.Step a = (l, n) -> { l.add("a1"); n.run(); l.add("a2"); };
Pipe.Step b = (l, n) -> { l.add("b1"); n.run(); l.add("b2"); };
Pipe.Step stop = (l, n) -> l.add("stop");
Pipe.execute(List.of(a, b), log, () -> log.add("T"));
checkEq(List.of("a1", "b1", "T", "b2", "a2"), log, "onion");
log.clear(); Pipe.execute(List.of(a, stop, b), log, () -> log.add("T"));
checkEq(List.of("a1", "stop", "a2"), log, "stopped");
log.clear(); Pipe.execute(List.of(), log, () -> log.add("T"));
checkEq(List.of("T"), log, "no steps");`, `import java.util.*;
class Pipe {
  interface Step { void run(List<String> log, Runnable next); }
  static void execute(List<Step> steps, List<String> log, Runnable target) {
    if (steps.isEmpty()) { target.run(); return; }
    steps.get(0).run(log, () -> execute(steps.subList(1, steps.size()), log, target));
  }
}`],
  ['c', 'Session store', 'Write class `Sessions(long maxIdle)` with `String create(long now)` (ids `"s1"`, `"s2"`, …), `Map<String, Object> get(String id, long now)` (`null` if unknown or idle for `maxIdle` or longer; otherwise it resets the clock), `String changeId(String id, long now)` (new id, same content, old id invalid; `null` if unknown) and `int size()`. Expired sessions are removed when accessed.', `import java.util.*;
class Sessions {
  private final Map<String, Map<String, Object>> m = new HashMap<>();
  private int n;
  Sessions(long maxIdle) {}
  String create(long now) { m.put("s" + ++n, new HashMap<>()); return "s" + n; }
  Map<String, Object> get(String id, long now) { return m.get(id); }
  String changeId(String id, long now) { return id; }
  int size() { return m.size(); }
}`, `Sessions s = new Sessions(100);
String id = s.create(0);
checkEq("s1", id, "first id");
s.get(id, 50).put("user", "ann");
checkEq("ann", s.get(id, 149).get("user"), "the clock was reset at 50");
String fresh = s.changeId(id, 150);
checkEq("s2", fresh, "new id");
checkEq(null, s.get(id, 151), "old id is invalid");
checkEq("ann", s.get(fresh, 151).get("user"), "content kept");
checkEq(null, s.get(fresh, 251), "expired after 100");
checkEq(0, s.size(), "removed");
checkEq(null, s.changeId("nope", 0), "unknown");`, `import java.util.*;
class Sessions {
  private static class S { Map<String, Object> data = new HashMap<>(); long last; }
  private final Map<String, S> m = new HashMap<>();
  private final long maxIdle;
  private int n;
  Sessions(long maxIdle) { this.maxIdle = maxIdle; }
  String create(long now) { S s = new S(); s.last = now; return add(s); }
  private String add(S s) { String id = "s" + ++n; m.put(id, s); return id; }
  Map<String, Object> get(String id, long now) {
    S s = m.get(id);
    if (s == null) return null;
    if (now - s.last >= maxIdle) { m.remove(id); return null; }
    s.last = now;
    return s.data;
  }
  String changeId(String id, long now) {
    if (get(id, now) == null) return null;
    return add(m.remove(id));
  }
  int size() { return m.size(); }
}`],
  ['c', 'Set-Cookie header', 'Write class `SetCookie` with `static String of(String name, String value, Integer maxAge, boolean secure, String sameSite)`. Result: `name=value; Path=/[; Max-Age=n][; Secure]; HttpOnly[; SameSite=x]`. `maxAge` and `sameSite` may be `null`. Throw `IllegalArgumentException` if the value contains a blank, comma, semicolon or quotation mark, or if `sameSite` is `"None"` without `secure`.', `class SetCookie {
  static String of(String name, String value, Integer maxAge, boolean secure, String sameSite) {
    return name + "=" + value + "; Path=/; Max-Age=" + maxAge + "; SameSite=" + sameSite;
  }
}`, `checkEq("id=42; Path=/; Max-Age=60; Secure; HttpOnly; SameSite=Lax", SetCookie.of("id", "42", 60, true, "Lax"), "full");
checkEq("id=42; Path=/; HttpOnly", SetCookie.of("id", "42", null, false, null), "minimal");
checkEq("id=; Path=/; Max-Age=0; HttpOnly", SetCookie.of("id", "", 0, false, null), "delete");
for (String bad : new String[]{"a b", "a;b", "a,b", "a\\"b"}) {
  boolean t = false; try { SetCookie.of("id", bad, null, true, null); } catch (IllegalArgumentException e) { t = true; }
  check(t, "value refused: " + bad);
}
boolean none = false; try { SetCookie.of("id", "1", null, false, "None"); } catch (IllegalArgumentException e) { none = true; }
check(none, "None needs Secure");
check(SetCookie.of("id", "1", null, true, "None").endsWith("SameSite=None"), "None with Secure");`, `class SetCookie {
  static String of(String name, String value, Integer maxAge, boolean secure, String sameSite) {
    if (value.matches(".*[ ,;\\"].*")) throw new IllegalArgumentException("bad value");
    if ("None".equals(sameSite) && !secure) throw new IllegalArgumentException("SameSite=None needs Secure");
    StringBuilder sb = new StringBuilder(name).append('=').append(value).append("; Path=/");
    if (maxAge != null) sb.append("; Max-Age=").append(maxAge);
    if (secure) sb.append("; Secure");
    sb.append("; HttpOnly");
    if (sameSite != null) sb.append("; SameSite=").append(sameSite);
    return sb.toString();
  }
}`],
],

'jakarta-ee-map': [
  ['m', 'What does `jakarta.persistence-api` contain?', ['A complete ORM', 'Interfaces and annotations', 'A database driver', 'Hibernate without a cache'], 1, 'The work is done by an implementation such as Hibernate.'],
  ['m', 'Which of these specifications does Spring use directly?', ['CDI', 'JAX-RS', 'Bean Validation', 'Faces'], 2, 'Behind @Valid there is the Validator of the specification.'],
  ['m', 'Which is the counterpart of `@Path("/orders")`?', ['@RequestMapping("/orders")', '@Component("/orders")', '@Value("/orders")', '@Qualifier("/orders")'], 0, 'JAX-RS and Spring MVC describe the same thing.'],
  ['m', 'What is the default scope of a CDI bean without a scope annotation?', ['Singleton', 'Request', 'Session', '@Dependent, a new object per injection point'], 3, 'In Spring it is singleton.'],
  ['m', 'Why were the packages renamed from `javax` to `jakarta`?', ['For technical reasons of the JVM', 'Oracle kept the rights to the javax name space', 'Because of a security gap', 'For Spring'], 1, 'The Eclipse Foundation was not allowed to develop javax further.'],
  ['m', 'Which import remains as it is in a migration?', ['javax.servlet.Filter', 'javax.persistence.Id', 'javax.sql.DataSource', 'javax.validation.Valid'], 2, 'javax.sql belongs to the JDK.'],
  ['m', 'With which version of Spring Boot did jakarta come?', ['3.0', '2.0', '2.7', '4.0'], 0, 'Boot 3 requires Jakarta EE 9 or later.'],
  ['m', 'What is Tomcat **not**?', ['A servlet container', 'An HTTP server', 'A JSP engine', 'A complete Jakarta EE server'], 3, 'CDI, JAX-RS, JPA and JTA are missing.'],
  ['m', 'Field `@Email String mail`, value `null`. What does the validator say?', ['Violation: must not be null', 'Valid', 'NullPointerException', 'Violation: no e-mail'], 1, 'Most constraints only check values that are there.'],
  ['m', 'What is missing if errors in a nested object `address` are not found?', ['@NotNull on the class', 'A second validator', '@Valid on the field address', '@Embedded'], 2, 'Only @Valid makes the validation descend.'],
  ['m', 'How does `validator.validate(x)` report errors?', ['As a Set of ConstraintViolation', 'As an exception', 'As a boolean', 'In the log'], 0, 'An empty set means: valid.'],
  ['m', 'What is the difference between `@NotNull` and `@NotBlank`?', ['None', '@NotNull also forbids ""', '@NotBlank is for numbers', '@NotBlank also forbids "" and blanks'], 3, '@NotEmpty lies in between: it permits "  ".'],
  ['m', 'What is the TCK of a specification?', ['A code generator', 'A test suite which an implementation must pass', 'A licence', 'A logging framework'], 1, 'Technology Compatibility Kit.'],
  ['m', 'How does a JAX-RS resource differ from a Spring controller in its life cycle by default?', ['No difference', 'The resource is a singleton', 'The resource is created anew for each request', 'The controller is created per session'], 2, 'So request values may lie in fields there, but not in Spring.'],
  ['m', 'What does MicroProfile add?', ['Configuration, health, metrics, fault tolerance', 'A database', 'A new JVM', 'A frontend framework'], 0, 'The things that microservices need and Jakarta EE left open.'],
  ['m', 'Which framework is built on CDI and JAX-RS?', ['Micronaut', 'Spring Boot', 'Play', 'Quarkus'], 3, 'Quarkus uses the standards and shifts work to build time.'],
  ['m', 'Hibernate reports “Not a managed type” for a class with `@Entity` after the update to Boot 3. What is the likely cause?', ['The table is missing', 'The import is still javax.persistence.Entity', 'The class is a record', 'The database is too old'], 1, 'For Hibernate 6 this is an unknown annotation.'],
  ['m', 'What does Jakarta Data 1.0 (EE 11) standardize?', ['JSON', 'Transactions', 'Repositories in the manner of Spring Data', 'Data sources'], 2, 'Interfaces with derived or annotated queries.'],
  ['m', 'What happens with `@Inject` in a servlet in a plain Tomcat without CDI?', ['The field stays null', 'A compile error', 'Tomcat creates the bean', 'The servlet is not loaded'], 0, 'Nobody evaluates the annotation.'],
  ['m', 'Which tool rewrites imports, dependencies and properties for an update of Spring Boot?', ['Flyway', 'JaCoCo', 'Checkstyle', 'OpenRewrite'], 3, 'With ready-made recipes for Boot 3 and 4.'],
  ['o', `for (String s : List.of("javax.persistence.Id", "javax.crypto.Cipher"))
  System.out.print((s.startsWith("javax.persistence.") ? s.replaceFirst("javax", "jakarta") : s) + " ");`, ['jakarta.persistence.Id jakarta.crypto.Cipher ', 'jakarta.persistence.Id javax.crypto.Cipher ', 'javax.persistence.Id javax.crypto.Cipher ', 'javax.persistence.Id jakarta.crypto.Cipher '], 1, 'Only the packages of EE move; crypto belongs to the JDK.'],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;
public class Main {
  record P(@Email String mail, @NotBlank String name) {}
  public static void main(String[] args) {
    try (var f = Validation.buildDefaultValidatorFactory()) {
      System.out.println(f.getValidator().validate(new P(null, "")).size());
    }
  }
}`, ['0', '2', '1', '3'], 2, 'null is valid for @Email, "" is not valid for @NotBlank.', { lib: 'Hibernate Validator 9' }],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;
public class Main {
  record In(@Min(1) int n) {}
  record Out(In plain, @Valid In checked) {}
  public static void main(String[] args) {
    try (var f = Validation.buildDefaultValidatorFactory()) {
      var v = f.getValidator().validate(new Out(new In(0), new In(0)));
      System.out.println(v.size() + " " + v.iterator().next().getPropertyPath());
    }
  }
}`, ['2 plain.n', '1 plain.n', '0 -', '1 checked.n'], 3, 'Without @Valid the validator does not descend.', { lib: 'Hibernate Validator 9' }],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;
public class Main {
  record P(@NotNull String a, @NotEmpty String b, @NotBlank String c) {}
  public static void main(String[] args) {
    try (var f = Validation.buildDefaultValidatorFactory()) {
      f.getValidator().validate(new P(" ", " ", " ")).forEach(x -> System.out.println(x.getPropertyPath()));
    }
  }
}`, ['c', 'b', 'a', 'Nothing is printed'], 0, 'A blank is not null and not empty, but blank.', { lib: 'Hibernate Validator 9' }],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;
public class Main {
  record Order(@Max(100) int q) {}
  public static void main(String[] args) {
    Order o = new Order(500);
    System.out.println(o.q());
  }
}`, ['100', '500', 'ConstraintViolationException', '0'], 1, 'An annotation alone checks nothing: somebody has to call the validator.', { lib: 'Hibernate Validator 9' }],
  ['o', `import java.lang.annotation.*;
public class Main {
  @Retention(RetentionPolicy.RUNTIME) @interface OldEntity {}
  @Retention(RetentionPolicy.RUNTIME) @interface Entity {}
  @OldEntity static class A {}
  @Entity static class B {}
  public static void main(String[] args) {
    int managed = 0;
    for (Class<?> c : new Class<?>[]{A.class, B.class}) if (c.isAnnotationPresent(Entity.class)) managed++;
    System.out.println(managed);
  }
}`, ['2', '0', '1', 'ClassCastException'], 2, 'The old annotation is overlooked without an error, just like javax.persistence.Entity.'],
  ['o', `try {
  Class.forName("javax.servlet.Filter");
  System.out.println("found");
} catch (ClassNotFoundException e) {
  System.out.println(e.getMessage());
}`, ['found', 'null', 'jakarta.servlet.Filter', 'javax.servlet.Filter'], 3, 'The message names the missing class: the clue to an outdated library.'],
  ['o', `System.out.println(javax.sql.DataSource.class.getModule().getName());`, ['java.sql', 'null', 'jakarta.sql', 'java.base'], 0, 'A javax package in the middle of the JDK, hence no renaming.'],
  ['o', `import java.util.function.*;
public class Main {
  static class Service { static int made; Service() { made++; } }
  public static void main(String[] args) {
    Supplier<Service> dependent = Service::new;
    dependent.get(); dependent.get();
    int d = Service.made;
    Service one = new Service();
    Supplier<Service> singleton = () -> one;
    singleton.get(); singleton.get();
    System.out.println(d + " " + (Service.made - d));
  }
}`, ['1 2', '2 1', '2 2', '1 1'], 1, '@Dependent: one object per injection point. Application-wide: one for all.'],
  ['o', `Map<String, String> spring = Map.of("@Inject", "@Autowired", "@Produces", "@Bean", "@Observes", "@EventListener");
System.out.println(spring.get("@Produces") + " " + spring.getOrDefault("@Path", "?"));`, ['@Autowired ?', '@Bean null', '@Bean ?', '@EventListener ?'], 2, 'A producer method in CDI is a @Bean method in Spring.'],
  ['o', `String tree = "a:1 -> javax.servlet:javax.servlet-api:4.0.1\\nb:2 -> jakarta.servlet:jakarta.servlet-api:6.1.0\\nc:3 -> javax.inject:javax.inject:1";
System.out.println(tree.lines().filter(l -> l.contains("-> javax.")).map(l -> l.substring(0, 1)).collect(Collectors.toList()));`, ['[a]', '[b]', '[a, b, c]', '[a, c]'], 3, 'This is what dependency:tree -Dincludes=javax.* shows you.'],
  ['o', `interface Mail { String send(); }
public class Main {
  public static void main(String[] args) {
    var found = java.util.ServiceLoader.load(Mail.class).findFirst();
    System.out.println(found.isPresent() ? "sent" : "no implementation");
  }
}`, ['no implementation', 'sent', 'NullPointerException', 'A compile error'], 0, 'API without an implementation: exactly the situation with only the API jar on the class path.'],
  ['t', 'What is Jakarta EE, and how does it relate to Spring?', 'Jakarta EE is a collection of specifications for server applications: Servlet, Persistence, Validation, CDI, REST, Transactions and others. Each consists of a document, an API and a test suite; products such as Hibernate, Tomcat or WildFly implement them.\nSpring is a framework from one source. It uses some of the specifications directly (Servlet, JPA, Validation, the annotations PostConstruct and PreDestroy) and has its own model for dependency injection, web and transactions. So they overlap and are not simply opponents.'],
  ['t', 'What is the difference between a specification, an API and an implementation?', 'The specification describes in words how something must behave. The API is the jar with the interfaces and annotations against which you compile, for instance `jakarta.persistence-api`. The implementation contains the code which does the work, for instance Hibernate, and has passed the test suite.\nFor you this means: compile against the API, have an implementation at run time. If it is missing, errors such as “No Persistence provider” or “Unable to create a Configuration” appear. And special features of the implementation bind you to it.'],
  ['t', 'What happened with javax and jakarta?', 'In 2017 Oracle handed Java EE over to the Eclipse Foundation but kept the trademark rights, so that the javax packages could not be changed by it. Jakarta EE 8 was still identical to Java EE 8; with Jakarta EE 9 in 2020 all packages were renamed to jakarta.\nFor the JVM these are different classes, hence old libraries do not work with new servers. Spring Boot 2 uses javax, Boot 3 and 4 use jakarta. Packages of the JDK such as javax.sql and javax.crypto were not affected.'],
  ['t', 'How would you migrate a project from javax to jakarta?', 'First update to the latest version of Boot 2.7 and Java 17 and remove deprecated things. Then examine the dependencies: each library which touches Servlet, JPA, Validation or JAXB needs a version for Jakarta; `mvn dependency:tree` shows the old ones. For the code I use OpenRewrite, which changes imports, coordinates and properties.\nAfterwards look at strings in XML and configuration files, build, run the tests and start the application. Do not mix: an overlooked `javax.persistence.Entity` compiles as long as the old API is still on the class path, but is ignored at run time. So exclude the old API jars.'],
  ['t', 'Explain CDI to a Spring developer.', 'CDI is the dependency injection of Jakarta EE. `@Inject` corresponds to `@Autowired`, the resolution is by type, with qualifiers as your own annotations. `@Produces` methods are like `@Bean` methods, `@Observes` parameters like `@EventListener`, interceptors and decorators like aspects.\nDifferences: the default scope is @Dependent and not singleton; beans with a normal scope such as @RequestScoped are always injected as a proxy; all injection points are checked at start-up. Spring also understands the annotations of jakarta.inject.'],
  ['t', 'How does Bean Validation work, and how does Spring use it?', 'You put constraints such as @NotBlank, @Size or @Min on fields, record components or parameters. A `Validator` reads these annotations, calls the corresponding ConstraintValidator and returns a set of violations with path, message and wrong value. Your own rules consist of an annotation and a ConstraintValidator.\nSpring MVC calls the validator for parameters with @Valid and answers 400 if there are violations. With @Validated on a class method parameters of services are checked as well. Important: null is valid for most constraints, and nested objects need @Valid.'],
  ['t', 'Which groups and profiles of Jakarta EE exist, and where does Tomcat belong?', 'The Platform contains all specifications, the Web Profile a selection for web applications (Servlet, CDI, REST, Persistence, Validation, Faces …), the Core Profile only the minimum for small services: REST, JSON, CDI Lite. Servers such as WildFly, Open Liberty or Payara are certified for one or several profiles.\nTomcat implements only Servlet, Pages, Expression Language and WebSocket, so it is a servlet container. Whoever wants more there brings the libraries along in the application, which is what Spring Boot does.'],
  ['t', 'Compare a JAX-RS resource with a Spring controller.', 'The annotations correspond: @Path with @RequestMapping, @GET with @GetMapping, @PathParam with @PathVariable, @QueryParam with @RequestParam, ExceptionMapper with @ExceptionHandler, ContainerRequestFilter with HandlerInterceptor. Both run in a servlet and produce JSON through a converter.\nAn important difference is the life cycle: JAX-RS creates the resource per request by default, so it may have fields with request data. A Spring controller is a singleton, and such fields would be shared by all threads. In Spring errors are RFC 9457 problems, in JAX-RS you build the Response yourself.'],
  ['t', 'What is MicroProfile, and what corresponds to it in Spring?', 'MicroProfile is a set of specifications for microservices, as a supplement to Jakarta EE: Config, Health, Fault Tolerance, JWT, OpenAPI, REST Client and Telemetry. It is implemented by Quarkus, Open Liberty, Helidon, Payara and others.\nIn Spring: externalized configuration with @Value and @ConfigurationProperties, Actuator for health and metrics, Resilience4j or the resilience annotations of Spring Framework 7 for retries, Spring Security for JWT, springdoc for OpenAPI and HTTP interface clients.'],
  ['t', 'When would you choose Jakarta EE, when Spring?', 'Jakarta EE is natural where an application server is already in operation, where a standard with several vendors is a requirement, or where the team knows it. Quarkus is an attractive modern way when fast start-up and little memory count.\nSpring has the larger ecosystem, more integrations, a uniform documentation and the larger labour market; for most new projects this weighs more. Both cover the needs of a business application. I would decide according to the platform, the knowledge of the team and the operations, not according to benchmarks.'],
  ['c', 'Import migrator', 'Write class `Jakarta` with `static String migrate(String source)`: replace `javax.` by `jakarta.` for the packages `servlet`, `persistence`, `validation`, `inject`, `transaction` and `annotation`, but not for `javax.transaction.xa` and `javax.annotation.processing` and no other `javax` packages. Several occurrences per text are possible.', `class Jakarta {
  static String migrate(String source) {
    return source.replace("javax.", "jakarta.");
  }
}`, `checkEq("import jakarta.persistence.Id;", Jakarta.migrate("import javax.persistence.Id;"), "JPA");
checkEq("javax.sql.DataSource", Jakarta.migrate("javax.sql.DataSource"), "JDK");
checkEq("javax.transaction.xa.XAResource", Jakarta.migrate("javax.transaction.xa.XAResource"), "xa stays");
checkEq("jakarta.transaction.Transactional", Jakarta.migrate("javax.transaction.Transactional"), "JTA");
checkEq("javax.annotation.processing.Filer jakarta.annotation.PreDestroy", Jakarta.migrate("javax.annotation.processing.Filer javax.annotation.PreDestroy"), "two");
checkEq("org.javax.servlet.X", Jakarta.migrate("org.javax.servlet.X"), "only at the beginning of a name");`, `class Jakarta {
  static String migrate(String source) {
    return source.replaceAll("(?<![\\\\w.])javax\\\\.(?=(?:servlet|persistence|validation|inject|transaction(?!\\\\.xa\\\\b)|annotation(?!\\\\.processing\\\\b))\\\\.)", "jakarta.");
  }
}`],
  ['c', 'Mini validator', 'Given are the annotations `Mini.NotBlank` and `Mini.Min(value)`. Write `static List<String> validate(Object record)` in class `Mini`: check the components of a record in order and return `"name: must not be blank"` (also for `null`) and `"name: must be at least N"`. Other components are ignored.', `import java.lang.annotation.*;
import java.util.*;
class Mini {
  @Retention(RetentionPolicy.RUNTIME) @interface NotBlank {}
  @Retention(RetentionPolicy.RUNTIME) @interface Min { long value(); }
  static List<String> validate(Object record) {
    return List.of();
  }
}
record Item(@Mini.NotBlank String name, @Mini.Min(1) int count, String note) {}`, `checkEq(List.of(), Mini.validate(new Item("tea", 1, null)), "valid");
checkEq(List.of("name: must not be blank", "count: must be at least 1"), Mini.validate(new Item(" ", 0, "x")), "two errors");
checkEq(List.of("name: must not be blank"), Mini.validate(new Item(null, 5, null)), "null");`, `import java.lang.annotation.*;
import java.util.*;
class Mini {
  @Retention(RetentionPolicy.RUNTIME) @interface NotBlank {}
  @Retention(RetentionPolicy.RUNTIME) @interface Min { long value(); }
  static List<String> validate(Object record) {
    List<String> errors = new ArrayList<>();
    try {
      for (var c : record.getClass().getRecordComponents()) {
        var get = c.getAccessor();
        get.setAccessible(true);
        Object v = get.invoke(record);
        if (get.isAnnotationPresent(NotBlank.class) && (v == null || v.toString().isBlank())) errors.add(c.getName() + ": must not be blank");
        Min min = get.getAnnotation(Min.class);
        if (min != null && v != null && ((Number) v).longValue() < min.value()) errors.add(c.getName() + ": must be at least " + min.value());
      }
    } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    return errors;
  }
}
record Item(@Mini.NotBlank String name, @Mini.Min(1) int count, String note) {}`],
  ['c', 'Find the mixture', 'Write class `Mixture` with `static Set<String> conflicts(List<String> artifacts)`: from coordinates such as `"javax.servlet:javax.servlet-api:4.0.1"` determine the specifications that are present both as `javax.X` and as `jakarta.X` (the group behind the first dot, e.g. `servlet`). Result sorted.', `import java.util.*;
class Mixture {
  static Set<String> conflicts(List<String> artifacts) {
    return new TreeSet<>();
  }
}`, `checkEq(new TreeSet<>(Set.of("servlet")), Mixture.conflicts(List.of("javax.servlet:a:4", "jakarta.servlet:b:6", "javax.inject:c:1", "org.x:y:1")), "servlet twice");
checkEq(new TreeSet<>(Set.of("inject", "validation")), Mixture.conflicts(List.of("jakarta.validation:v:3", "javax.validation:v:2", "javax.inject:i:1", "jakarta.inject:i:2", "javax.inject:z:1")), "two");
check(Mixture.conflicts(List.of("jakarta.servlet:b:6")).isEmpty(), "clean");`, `import java.util.*;
class Mixture {
  static Set<String> conflicts(List<String> artifacts) {
    Set<String> old = new TreeSet<>(), fresh = new HashSet<>();
    for (String a : artifacts) {
      String group = a.split(":")[0];
      if (group.startsWith("javax.")) old.add(group.substring(6));
      if (group.startsWith("jakarta.")) fresh.add(group.substring(8));
    }
    old.retainAll(fresh);
    return old;
  }
}`],
],

'server-side-rendering': [
  ['m', 'What does the controller return with server-side rendering in Spring MVC?', ['The finished HTML', 'The name of a view', 'A JSON object', 'A servlet'], 1, 'A ViewResolver finds the template for it.'],
  ['m', 'The browser shows only the word “item” instead of the page. What is the likely cause?', ['The template is empty', 'The model is missing', 'The class is a @RestController', 'Thymeleaf is too old'], 2, 'There the returned string is the response body.'],
  ['m', 'When does a syntax error in a JSP usually show?', ['At the first request of this page', 'When compiling with Maven', 'When the WAR is copied', 'Never'], 0, 'Only then does Jasper translate it.'],
  ['m', 'Why do JSPs lie under `WEB-INF`?', ['Tomcat looks only there', 'They are faster there', 'Because of the encoding', 'So that the browser cannot fetch them past the controller'], 3, 'Only an internal forward gets there.'],
  ['m', 'What does `${item.name}` in JSP call?', ['The field name', 'getName()', 'item("name")', 'toString()'], 1, 'Expression Language uses the bean convention.'],
  ['m', 'Which statement about `${param.q}` in a JSP is right?', ['It is escaped automatically', 'It throws an exception with <', 'It writes the text unchanged', 'It returns a list'], 2, 'So this is an XSS gap; <c:out> escapes.'],
  ['m', 'What is special about Thymeleaf templates?', ['They are valid HTML and can be opened in the browser without a server', 'They are compiled to bytecode', 'They contain Java', 'They run in the browser'], 0, 'The instructions are attributes.'],
  ['m', 'What does `@{/item(id=5)}` generate with the context path `/shop`?', ['/item/5', '/shop/item/5', '/item?id=5', '/shop/item?id=5'], 3, 'Link expressions prepend the context path.'],
  ['m', 'What does `*{name}` refer to?', ['All objects called name', 'The object chosen with th:object', 'The session', 'A message'], 1, 'It is a shorthand within a form.'],
  ['m', 'What does `th:if="${admin}"` do if admin is false?', ['It hides the element with CSS', 'It empties the text', 'The element is not in the HTML at all', 'It throws an exception'], 2, 'So a user cannot uncover it in the browser. The server must check the rights all the same.'],
  ['m', 'What is stored XSS?', ['Foreign script text from the database runs in the browser of other users', 'A script deletes the database', 'The server executes SQL from the form', 'A cookie is stored too long'], 0, 'The cause is missing escaping at the output.'],
  ['m', 'Why should a form not be bound to the entity?', ['Entities are slow', 'Entities have no setters', 'It breaks Thymeleaf', 'Additional fields sent along would change attributes that are not in the form'], 3, 'Mass assignment, e.g. admin=true.'],
  ['m', 'Where must `BindingResult` stand in the parameter list?', ['Anywhere', 'Immediately after the validated parameter', 'At the end', 'At the beginning'], 1, 'Otherwise it is not assigned to it, and Spring answers 400.'],
  ['m', 'What do you return in the case of validation errors?', ['A redirect to the form', 'An empty page', 'The same view, without a redirect', 'The home page'], 2, 'Then entries and messages are preserved.'],
  ['m', 'How does a message such as “Saved” survive a redirect?', ['As a flash attribute', 'As a model attribute', 'As a request attribute', 'It does so by itself'], 0, 'Spring keeps it in the session until the next request.'],
  ['m', 'Are JSPs supported in an executable Spring Boot JAR?', ['Yes, by default', 'Yes, with a starter', 'Only with virtual threads', 'No, only in a WAR'], 3, 'One of the reasons for Thymeleaf.'],
  ['m', 'What does the return value `"items :: table"` mean?', ['Two views one after another', 'Only the fragment table from the template items', 'A redirect', 'A syntax error'], 1, 'Useful for partial updates, for instance with htmx.'],
  ['m', 'A template works on Windows and is not found in the Linux container. First suspicion?', ['Missing rights', 'Line endings', 'Upper and lower case in the file name', 'The JDK'], 2, 'Linux distinguishes Item.html and item.html.'],
  ['m', 'What does “open session in view” do?', ['It keeps the Hibernate session open until the page has been rendered', 'It opens an HTTP session', 'It shows the session in the template', 'It shares sessions between tabs'], 0, 'This hides lazy loading in the view and occupies a connection for longer.'],
  ['m', 'For what is server rendering **least** suitable?', ['An admin tool', 'A confirmation mail', 'A blog', 'A drawing program in the browser'], 3, 'Continuous interaction belongs in the browser.'],
  ['o', `String name = "<b>Ann</b> & Co";
String safe = name.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
System.out.println(safe);`, ['<b>Ann</b> & Co', '&lt;b&gt;Ann&lt;/b&gt; &amp; Co', 'Ann & Co', '&amp;lt;b&amp;gt;Ann&amp;lt;/b&amp;gt; &amp; Co'], 1, 'The & must come first, otherwise it would be escaped twice.'],
  ['o', `String s = "<";
System.out.println(s.replace("<", "&lt;").replace("&", "&amp;"));`, ['&lt;', '<', '&amp;lt;', '&amp;'], 2, 'Wrong order: the & just generated is escaped again.'],
  ['o', `String t = "<h1>[title]</h1>";
Map<String, String> model = Map.of("title", "Pens");
for (var e : model.entrySet()) t = t.replace("[" + e.getKey() + "]", e.getValue());
System.out.println(t);`, ['<h1>Pens</h1>', '<h1>title</h1>', '<h1></h1>', 'Pens'], 0, 'A template engine in one line: model + template = HTML.'],
  ['o', `import java.util.*;
record Form(String name, int price) {}
record Item(String name, int price, boolean admin) {}
public class Main {
  public static void main(String[] args) {
    Map<String, String> sent = Map.of("name", "Pen", "price", "3", "admin", "true");
    Form f = new Form(sent.get("name"), Integer.parseInt(sent.get("price")));
    System.out.println(new Item(f.name(), f.price(), false));
  }
}`, ['Item[name=Pen, price=3, admin=true]', 'Item[name=Pen, price=3]', 'NumberFormatException', 'Item[name=Pen, price=3, admin=false]'], 3, 'The additional field has no place in the form class and is dropped.'],
  ['o', `var items = List.of("Pen", "Ink", "Pad");
StringBuilder sb = new StringBuilder();
for (int i = 0; i < items.size(); i++) sb.append(i % 2 == 0 ? "[" : "(").append(i + 1).append(items.get(i).charAt(0)).append(i == items.size() - 1 ? "." : " ");
System.out.println(sb);`, ['[0P (1I [2P.', '[1P (2I [3P.', '(1P [2I (3P.', '[1P (2I [3P '], 1, 'index starts at 0, count at 1; even, odd and last are derived from them.'],
  ['o', `List<String> orders = new ArrayList<>();
String last = "POST";
orders.add("order");                                // first submission, answered with the page directly
if (last.equals("POST")) orders.add("order");       // F5
int direct = orders.size();
orders.clear(); orders.add("order"); last = "GET";  // submission, then redirect
if (last.equals("POST")) orders.add("order");       // F5
System.out.println(direct + " " + orders.size());`, ['1 1', '2 2', '2 1', '1 2'], 2, 'F5 repeats the last request; after the redirect this is a GET.'],
  ['o', `Map<String, Object> session = new HashMap<>();
session.put("flash", "Saved");
String first = (String) session.remove("flash");
String second = (String) session.remove("flash");
System.out.println(first + " " + second);`, ['Saved null', 'Saved Saved', 'null null', 'null Saved'], 0, 'Flash attributes are read once and then gone.'],
  ['o', `String q = java.net.URLEncoder.encode("a b&c", java.nio.charset.StandardCharsets.UTF_8);
System.out.println("/item?q=" + q);`, ['/item?q=a b&c', '/item?q=a%20b&c', '/item?q=a+b&c', '/item?q=a+b%26c'], 3, 'Without encoding, &c would be a parameter of its own. @{…} in Thymeleaf takes care of it.'],
  ['o', `import org.springframework.expression.spel.standard.SpelExpressionParser;
public class Main {
  public record Item(String name, int price) {}
  public static void main(String[] args) {
    var p = new SpelExpressionParser();
    var item = new Item("Ink", 12);
    System.out.println(p.parseExpression("name.toUpperCase() + (price > 10 ? '!' : '')").getValue(item));
  }
}`, ['Ink!', 'INK!', 'INK', 'name!'], 1, 'In Spring, expressions in templates are SpEL: properties, methods, conditions.', { lib: 'Spring Expression 7.1' }],
  ['o', `import org.springframework.expression.spel.standard.SpelExpressionParser;
public class Main {
  public static class A { public B getB() { return null; } }
  public static class B { public String getName() { return "x"; } }
  public static void main(String[] args) {
    var p = new SpelExpressionParser();
    System.out.println(p.parseExpression("b?.name").getValue(new A()));
    System.out.println(p.parseExpression("b?.name ?: 'none'").getValue(new A()));
  }
}`, ['x\nnone', 'NullPointerException', 'null\nnone', 'null\nnull'], 2, '?. stops at null, ?: supplies a default value.', { lib: 'Spring Expression 7.1' }],
  ['o', `boolean hasErrors = true;
String view = hasErrors ? "item-form" : "redirect:/items/7";
String prefix = "redirect:";
System.out.println(view.startsWith(prefix) ? "302 " + view.substring(prefix.length()) : "200 " + view);`, ['200 item-form', '302 /items/7', '200 redirect:/items/7', '302 item-form'], 0, 'Spring recognizes a redirect by the prefix of the view name.'],
  ['o', `String input = "abc";
List<String> errors = new ArrayList<>();
int price = 1;
try { price = Integer.parseInt(input); } catch (NumberFormatException e) { errors.add("typeMismatch"); }
if (price < 1) errors.add("Min");
System.out.println(errors + " " + price);`, ['[] 1', '[typeMismatch, Min] 0', '[Min] 1', '[typeMismatch] 1'], 3, 'An unconvertible value becomes an error on the field and not an exception in your method.'],
  ['t', 'Describe how Spring MVC renders an HTML page.', 'The DispatcherServlet calls the method of a @Controller. It fetches data from the service, puts it into the Model under names and returns the logical name of a view. A ViewResolver turns the name into a template, for Thymeleaf `classpath:/templates/<name>.html`.\nThe engine reads the template, evaluates the expressions against the model and writes the HTML into the response. With the prefix `redirect:` no template is rendered, but a 302 is sent. With @ResponseBody or @RestController this path is skipped and the return value is converted directly, usually to JSON.'],
  ['t', 'How does JSP work, and why is it hardly used for new projects?', 'The container translates a JSP at the first request into a servlet, compiles it and executes it. Fixed text becomes write statements, scriptlets become Java code, EL expressions become calls.\nDrawbacks: errors appear only at run time, Java in the page tempts to mix logic and display, EL does not escape, a compiler is needed in production, and JSP does not run in executable Spring Boot JARs. Thymeleaf and others are plain libraries, escape by default, can be tested without a container and previewed in a browser.'],
  ['t', 'What is XSS, and how do template engines protect against it?', 'Cross-site scripting means that an attacker’s text is interpreted as script or HTML in the browser of another user, with that user’s cookies and rights. It arises when input is output without escaping, either from the database (stored) or directly from the request (reflected).\nEngines such as Thymeleaf escape the characters < > & and quotation marks with `th:text`, so the browser shows them as text. You lose the protection with `th:utext`, in JSP you never had it without `<c:out>`. If HTML from users must be permitted, clean it with an allow list (OWASP Java HTML Sanitizer). A Content Security Policy is a second line of defence.'],
  ['t', 'Explain Post/Redirect/Get and flash attributes.', 'If the server answers a POST directly with a page, the POST is the last request of the browser: reloading sends the form again, with a warning dialog that nobody reads, and the order exists twice. Therefore the server answers with a redirect after success, the browser fetches the target with GET, and reloading is harmless.\nAs a redirect is a new request, the model is lost. Flash attributes bridge it: Spring stores them in the session, hands them to the next request as model attributes and removes them. In case of errors you do not redirect but show the form again.'],
  ['t', 'How do you process a form with validation in Spring MVC?', 'GET puts an empty form object into the model and shows the template. In it `th:object` and `th:field` connect the fields with the object. POST has the parameter `@Valid @ModelAttribute("form") ItemForm form` and immediately after it `BindingResult errors`.\nSpring fills the object from the request parameters, converts types and calls the validator. With `errors.hasErrors()` I return the form view; the entries are kept and `th:errors` shows the messages. Otherwise I call the service, set a flash message and redirect to the detail page.'],
  ['t', 'What is mass assignment, and how do you prevent it?', 'Data binding sets every property for which a parameter with the same name arrives. If the target is an entity with `role` or `price`, an attacker can send fields which are not in the form at all, and thereby change them.\nPrevention: a class of its own, or a record, for each form or request that contains only the permitted fields, and an explicit transfer to the entity in the service. `@InitBinder` with `setAllowedFields` also works but is easily forgotten. The same applies to JSON with @RequestBody.'],
  ['t', 'What is the difference between `${…}`, `*{…}`, `@{…}` and `#{…}` in Thymeleaf?', '`${…}` evaluates an expression on the whole model, in Spring with SpEL. `*{…}` evaluates it on the object selected by `th:object`, which is convenient in forms. `@{…}` builds URLs: it adds the context path, inserts path variables and encodes parameters.\n`#{…}` fetches a text from the message files according to the user’s locale, with parameters if needed. In addition there is `~{…}` for fragments. `#fields` or `#temporals` inside `${…}` are helper objects and have nothing to do with messages.'],
  ['t', 'When would you choose server-side rendering, when a single-page application?', 'Server-side: content-heavy pages, forms, admin tools, e-mails, small teams. Advantages are one code base, fast first display, simple login by session and no public API for only one client. Parts of the page can be updated with fragments and htmx.\nSPA: a lot of interaction without page changes, offline capability, several clients on the same API, a separate frontend team. The price is a second project, state in the browser, authentication with tokens or CORS, and effort for search engines. Both can be mixed: the marketing pages from the server, the editor as an SPA.'],
  ['t', 'A page ends in the middle with a LazyInitializationException. Explain and solve.', 'The controller has put an entity into the model. The template accesses a lazily loaded relation, but the transaction and with it the Hibernate session ended when the service method returned. Since rendering has already begun, the page is cut off or an error page appears.\nThe right solution is to load in the service what the view needs, by fetch join, entity graph or a projection into a DTO, and to put only that into the model. “Open session in view” makes the error disappear, but then the template triggers SQL, often N+1 queries, and holds a connection while rendering; so I switch it off.'],
  ['t', 'How do you avoid repeating header and footer on every page?', 'With fragments. In a file such as `layout.html` elements get `th:fragment="header(title)"`, and pages include them with `th:replace="~{layout :: header(\'Items\')}"`; parameters are possible. For whole layouts you pass the content as a fragment parameter, or use the layout dialect.\nThe same mechanism permits partial updates: if the controller returns `"items :: table"`, only this fragment is rendered, and JavaScript or htmx exchanges the piece on the page. In JSP `<jsp:include>` and tag files do this.'],
  ['c', 'Escaping', 'Write class `Html` with `static String escape(String s)`: replace `&`, `<`, `>`, `"` and `\'` by `&amp;`, `&lt;`, `&gt;`, `&quot;` and `&#39;`; `null` becomes the empty string.', `class Html {
  static String escape(String s) {
    return s.replace("<", "&lt;").replace("&", "&amp;");
  }
}`, `checkEq("&lt;b&gt;", Html.escape("<b>"), "tags");
checkEq("a &amp; b", Html.escape("a & b"), "ampersand");
checkEq("&amp;lt;", Html.escape("&lt;"), "already escaped text stays visible as it is");
checkEq("&quot;x&#39;", Html.escape("\\"x'"), "quotation marks");
checkEq("", Html.escape(null), "null");`, `class Html {
  static String escape(String s) {
    if (s == null) return "";
    StringBuilder sb = new StringBuilder();
    for (char c : s.toCharArray()) switch (c) {
      case '&' -> sb.append("&amp;");
      case '<' -> sb.append("&lt;");
      case '>' -> sb.append("&gt;");
      case '"' -> sb.append("&quot;");
      case '\\'' -> sb.append("&#39;");
      default -> sb.append(c);
    }
    return sb.toString();
  }
}`],
  ['c', 'Mini template engine', 'Write class `Tpl` with `static String render(String template, Map<String, ?> model)`: `{{name}}` is replaced by the escaped value (`&`, `<`, `>`), `{{{name}}}` by the raw value, unknown names by the empty string. Values which contain `{{x}}` or `$` must not be evaluated again.', `import java.util.*;
class Tpl {
  static String render(String template, Map<String, ?> model) {
    for (var e : model.entrySet()) template = template.replace("{{" + e.getKey() + "}}", "" + e.getValue());
    return template;
  }
}`, `checkEq("<h1>Pen</h1>", Tpl.render("<h1>{{t}}</h1>", Map.of("t", "Pen")), "simple");
checkEq("&lt;b&gt; &amp;", Tpl.render("{{x}}", Map.of("x", "<b> &")), "escaped");
checkEq("<b>", Tpl.render("{{{x}}}", Map.of("x", "<b>")), "raw");
checkEq("[]", Tpl.render("[{{no}}]", Map.of()), "unknown");
checkEq("{{b}} B $1", Tpl.render("{{a}} {{b}} {{c}}", Map.of("a", "{{b}}", "b", "B", "c", "$1")), "no second evaluation");
checkEq("7", Tpl.render("{{n}}", Map.of("n", 7)), "numbers");`, `import java.util.*;
import java.util.regex.*;
class Tpl {
  private static final Pattern P = Pattern.compile("\\\\{\\\\{\\\\{(\\\\w+)\\\\}\\\\}\\\\}|\\\\{\\\\{(\\\\w+)\\\\}\\\\}");
  static String render(String template, Map<String, ?> model) {
    return P.matcher(template).replaceAll(m -> {
      boolean raw = m.group(1) != null;
      Object v = model.get(raw ? m.group(1) : m.group(2));
      String s = v == null ? "" : v.toString();
      if (!raw) s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
      return Matcher.quoteReplacement(s);
    });
  }
}`],
  ['c', 'Form handling', 'Write class `ItemForms` with `static String submit(Map<String, String> params, List<String> errors, List<String> saved)`: `name` must not be missing or blank (error `"name"`), `price` must be a whole number (error `"price:type"`) of at least 1 (error `"price:min"`). With errors return `"item-form"`; otherwise add `"name:price"` to `saved` and return `"redirect:/items/<size of saved>"`.', `import java.util.*;
class ItemForms {
  static String submit(Map<String, String> params, List<String> errors, List<String> saved) {
    saved.add(params.get("name") + ":" + params.get("price"));
    return "item";
  }
}`, `List<String> e = new ArrayList<>(), s = new ArrayList<>();
checkEq("redirect:/items/1", ItemForms.submit(Map.of("name", "Pen", "price", "3", "admin", "true"), e, s), "success");
checkEq(List.of("Pen:3"), s, "saved"); check(e.isEmpty(), "no errors");
checkEq("item-form", ItemForms.submit(Map.of("name", " ", "price", "abc"), e, s), "errors");
checkEq(List.of("name", "price:type"), e, "both errors");
e.clear(); ItemForms.submit(Map.of("price", "0"), e, s);
checkEq(List.of("name", "price:min"), e, "missing name, price too small");
e.clear(); ItemForms.submit(Map.of("name", "x"), e, s);
checkEq(List.of("price:type"), e, "missing price");
checkEq(1, s.size(), "nothing else saved");`, `import java.util.*;
class ItemForms {
  static String submit(Map<String, String> params, List<String> errors, List<String> saved) {
    String name = params.get("name");
    if (name == null || name.isBlank()) errors.add("name");
    int price = 0;
    try {
      price = Integer.parseInt(params.get("price"));
      if (price < 1) errors.add("price:min");
    } catch (NumberFormatException e) { errors.add("price:type"); }
    if (!errors.isEmpty()) return "item-form";
    saved.add(name + ":" + price);
    return "redirect:/items/" + saved.size();
  }
}`],
],
};
