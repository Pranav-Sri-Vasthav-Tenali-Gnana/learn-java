export default {
'dispatcher-servlet': [
  ['m', 'Which design pattern does the `DispatcherServlet` implement?', ['Front controller', 'Observer', 'Singleton factory', 'Memento'], 0, 'One entry point for all requests, which delegates to strategies.'],
  ['m', 'What does a `HandlerMapping` return?', ['The response', 'A view', 'The handler together with the matching interceptors', 'The JSON'], 2, 'It is called HandlerExecutionChain.'],
  ['m', 'Why is there a `HandlerAdapter` at all?', ['For the database', 'So that the DispatcherServlet can call different kinds of handlers without knowing them', 'To convert JSON', 'For old browsers'], 1, 'Annotated methods, router functions and old controllers are called differently.'],
  ['m', 'When are the `@RequestMapping` annotations read?', ['At every request', 'By the compiler', 'At the first request to each URL', 'At start-up'], 3, 'So duplicate mappings already prevent the start.'],
  ['m', 'Two methods have exactly the same mapping. What happens?', ['The first one wins', 'The start fails with “Ambiguous mapping”', 'A random one answers', 'Status 300'], 1, 'The registry is filled at start-up and refuses duplicates.'],
  ['m', 'What is `@RestController`?', ['@Controller + @ResponseBody', '@Service + @GetMapping', 'A faster @Controller', 'A servlet'], 0, 'Every return value becomes the body.'],
  ['m', 'A `@Controller` method without `@ResponseBody` returns the string "orders". What does Spring do?', ['Sends the text orders', 'Redirects to /orders', 'Looks for a view named orders', 'Throws an exception'], 2, 'A ViewResolver resolves the name.'],
  ['m', 'Which order is right?', ['preHandle, filter, controller', 'filter, controller, preHandle', 'controller, filter, preHandle', 'filter, preHandle, controller'], 3, 'Filters enclose the servlet, interceptors enclose the handler.'],
  ['m', 'Why is setting a header in `postHandle` often useless for REST endpoints?', ['Headers are not allowed there', 'The converter has already written the response', 'postHandle runs before the controller', 'postHandle is never called'], 1, 'A committed response ignores further headers.'],
  ['m', 'What runs if a `preHandle` returned `true` and the controller then throws an exception?', ['afterCompletion, but not postHandle', 'postHandle, but not afterCompletion', 'Both', 'Neither'], 0, 'afterCompletion is meant for tidying up.'],
  ['m', 'Which resolver is asked first when an exception occurs?', ['DefaultHandlerExceptionResolver', 'ResponseStatusExceptionResolver', 'ExceptionHandlerExceptionResolver', 'ViewResolver'], 2, 'Your @ExceptionHandler methods have priority.'],
  ['m', 'A client sends a body of a type that no converter can read. Which status?', ['404', '406', '500', '415'], 3, 'Unsupported Media Type concerns the input; 406 concerns the output.'],
  ['m', 'The path exists, but only for GET; the client sends DELETE. What does it get?', ['404', '405 with an Allow header', '400', '501'], 1, 'The mapping knows the path but not the method.'],
  ['m', '`@PathVariable int id`, URL `/orders/abc`. What happens?', ['400, the method is not called', '500 from the method', 'id = 0', '404'], 0, 'Argument resolution fails beforehand.'],
  ['m', 'Where do you check whether the controller method carries the annotation `@Audited`?', ['In a filter', 'In Tomcat', 'In an interceptor', 'In the ViewResolver'], 2, 'It receives the HandlerMethod as a parameter.'],
  ['m', 'Where should a request id be set so that it is there even for 404s and security errors?', ['In the controller', 'In postHandle', 'In a @ControllerAdvice', 'In a filter at the very front'], 3, 'Only filters see everything.'],
  ['m', 'Since Spring Framework 6, what applies to `/orders/` with the mapping `/orders`?', ['It redirects', 'It does not match: 404', 'It matches', 'It is configurable only in Tomcat'], 1, 'Trailing-slash matching was switched off and later removed.'],
  ['m', 'How many instances of a controller exist by default?', ['One for all requests', 'One per request', 'One per thread', 'One per session'], 0, 'Hence no mutable fields.'],
  ['m', 'What can you use so that `User user` with your own annotation works as a method parameter?', ['ViewResolver', 'HandlerMapping', 'HandlerMethodArgumentResolver', 'HandlerExceptionResolver'], 2, 'supportsParameter and resolveArgument.'],
  ['m', 'When does Boot initialise the DispatcherServlet by default?', ['When compiling', 'Before the beans', 'Never', 'At the first request'], 3, 'spring.mvc.servlet.load-on-startup=1 brings it forward.'],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/a") String a() { return "a"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String url : new String[] {"/a", "/a/", "/A"})
      System.out.print(mvc.perform(get(url)).andReturn().getResponse().getStatus() + " ");
  }
}`, ['200 200 200 ', '200 404 404 ', '200 200 404 ', '200 301 404 '], 1, 'Neither the trailing slash nor upper case is forgiven.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/a/{n}") String a(@PathVariable int n) { System.out.print("called "); return "a" + n; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    System.out.println(mvc.perform(get("/a/x")).andReturn().getResponse().getStatus());
    System.out.println(mvc.perform(delete("/a/1")).andReturn().getResponse().getStatus());
  }
}`, ['called 500\n405', '400\n404', '400\n405', '404\n405'], 2, 'Conversion fails before the call; the path exists but not with DELETE.', { lib: 'Spring MVC 7.1' }],
  ['o', `import jakarta.servlet.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/a") String a() { return "a"; }
}

class Gate implements HandlerInterceptor {
  public boolean preHandle(HttpServletRequest q, HttpServletResponse s, Object h) { return false; }
  public void afterCompletion(HttpServletRequest q, HttpServletResponse s, Object h, Exception e) { System.out.print("after "); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).addInterceptors(new Gate()).build();
    var r = mvc.perform(get("/a")).andReturn().getResponse();
    System.out.println(r.getStatus() + " [" + r.getContentAsString() + "]");
  }
}`, ['200 []', 'after 200 []', '403 []', 'after 200 [a]'], 0, 'Nobody set a status, and afterCompletion only runs after preHandle = true.', { lib: 'Spring MVC 7.1' }],
  ['o', `import jakarta.servlet.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/a") String a() { System.out.print("C "); return "a"; }
}

class Log implements HandlerInterceptor {
  final String n;
  Log(String n) { this.n = n; }
  public boolean preHandle(HttpServletRequest q, HttpServletResponse s, Object h) { System.out.print("+" + n + " "); return true; }
  public void postHandle(HttpServletRequest q, HttpServletResponse s, Object h, ModelAndView m) { System.out.print("-" + n + " "); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    MockMvcBuilders.standaloneSetup(new C()).addInterceptors(new Log("1"), new Log("2")).build().perform(get("/a"));
  }
}`, ['+1 +2 C -1 -2 ', '+2 +1 C -1 -2 ', '+1 -1 +2 -2 C ', '+1 +2 C -2 -1 '], 3, 'There in order, back in reverse order, like nested brackets.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class Counter {
  private int n;
  @GetMapping("/n") String next() { return "" + ++n; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new Counter()).build();
    for (int i = 0; i < 3; i++)
      System.out.print(mvc.perform(get("/n")).andReturn().getResponse().getContentAsString() + " ");
  }
}`, ['1 1 1 ', '1 2 3 ', '0 1 2 ', '3 3 3 '], 1, 'One instance for all requests; with several threads this field would also be a race.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.stereotype.Controller;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@Controller
class C {
  @GetMapping("/page") String page() { return "home"; }
  @GetMapping("/text") @ResponseBody String text() { return "home"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/page", "/text"}) {
      var r = mvc.perform(get(u)).andReturn();
      System.out.println((r.getModelAndView() == null ? "no view" : r.getModelAndView().getViewName())
          + " [" + r.getResponse().getContentAsString() + "]");
    }
  }
}`, ['home [home]\nno view [home]', 'no view [home]\nhome []', 'home []\nno view [home]', 'home []\nhome [home]'], 2, 'Without @ResponseBody the string is a view name; MockMvc does not render it.', { lib: 'Spring MVC 7.1' }],
  ['o', `import java.io.IOException;
import jakarta.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/a") String a() { return "a"; }
  @ExceptionHandler(RuntimeException.class) String rescue() { return "rescued"; }
}

class Bad implements Filter {
  public void doFilter(ServletRequest q, ServletResponse s, FilterChain c) throws IOException, ServletException {
    if (q.getParameter("x") != null) throw new IllegalStateException("filter");
    c.doFilter(q, s);
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).addFilters(new Bad()).build();
    try {
      System.out.println(mvc.perform(get("/a?x=1")).andReturn().getResponse().getContentAsString());
    } catch (IllegalStateException e) { System.out.println("escaped: " + e.getMessage()); }
  }
}`, ['rescued', 'a', '(an empty line)', 'escaped: filter'], 3, 'The exception arises outside the DispatcherServlet, so no @ExceptionHandler is asked.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.core.MethodParameter;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record User(String name) { }

class UserResolver implements HandlerMethodArgumentResolver {
  public boolean supportsParameter(MethodParameter p) { return p.getParameterType() == User.class; }
  public Object resolveArgument(MethodParameter p, ModelAndViewContainer m, NativeWebRequest r, WebDataBinderFactory f) {
    String h = r.getHeader("X-User");
    return new User(h == null ? "guest" : h);
  }
}

@RestController
class C {
  @GetMapping("/me") String me(User u) { return u.name(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).setCustomArgumentResolvers(new UserResolver()).build();
    System.out.print(mvc.perform(get("/me").header("X-User", "ann")).andReturn().getResponse().getContentAsString() + " ");
    System.out.println(mvc.perform(get("/me")).andReturn().getResponse().getContentAsString());
  }
}`, ['ann guest', 'null guest', 'ann ann', 'guest guest'], 0, 'The resolver builds the parameter from the request, for every method that wants a User.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

@RestController
class C {
  @GetMapping("/a") String one() { return "1"; }
  @GetMapping("/a") String two() { return "2"; }
}

public class Main {
  public static void main(String[] args) {
    try {
      MockMvcBuilders.standaloneSetup(new C()).build();
      System.out.println("started");
    } catch (Exception e) {
      System.out.println(e.getMessage().startsWith("Ambiguous mapping"));
    }
  }
}`, ['started', 'true', 'false', '1'], 1, 'The registry refuses a duplicate when it is filled.', { lib: 'Spring MVC 7.1' }],
  ['o', `List<String> log = new ArrayList<>();
UnaryOperator<Runnable> filter = next -> () -> { log.add("F+"); next.run(); log.add("F-"); };
UnaryOperator<Runnable> interceptor = next -> () -> { log.add("I+"); next.run(); log.add("I-"); };
Runnable controller = () -> log.add("C");
filter.apply(interceptor.apply(controller)).run();
System.out.println(String.join(" ", log));`, ['I+ F+ C F- I-', 'F+ I+ C F- I-', 'F+ I+ C I- F-', 'C F+ I+ I- F-'], 2, 'The filter is the outermost shell.'],
  ['o', `Map<String, String> routes = new LinkedHashMap<>();
routes.put("/**", "static");
routes.put("/orders", "controller");
for (String url : List.of("/orders", "/x")) {
  for (var e : routes.entrySet())
    if (e.getKey().equals("/**") || e.getKey().equals(url)) { System.out.print(e.getValue() + " "); break; }
}`, ['controller static ', 'static controller ', 'controller controller ', 'static static '], 3, 'The first hit wins; that is why the mapping for static files comes last.'],
  ['o', `class Ctl { public String go(int n) { return "" + 10 / n; } }

public class Main {
  public static void main(String[] args) throws Exception {
    var m = Ctl.class.getMethod("go", int.class);
    for (Object arg : new Object[] {5, 0, "x"}) {
      try { System.out.print(m.invoke(new Ctl(), arg) + " "); }
      catch (java.lang.reflect.InvocationTargetException e) { System.out.print("500 "); }
      catch (IllegalArgumentException e) { System.out.print("400 "); }
    }
  }
}`, ['2 500 400 ', '2 400 500 ', '2 500 500 ', '2 0 400 '], 0, 'An exception from the method is wrapped; a wrong argument fails before the call.'],
  ['t', 'What happens from the arrival of an HTTP request until your controller method returns JSON?', 'Tomcat accepts the connection, assigns a thread, parses the request and sends it through the filter chain. At the end of it is the DispatcherServlet. It asks its HandlerMappings in order; RequestMappingHandlerMapping finds the HandlerMethod in the registry filled at start-up and returns it together with the interceptors. Then it picks a HandlerAdapter that supports this handler.\nThe interceptors’ preHandle run. The adapter resolves every parameter with an argument resolver, for @RequestBody with a message converter, possibly with validation, and calls the method by reflection. A return value handler passes the object to a message converter, chosen by the Accept header, which writes JSON. After that come postHandle and afterCompletion, and the response goes back through the filters. If something throws, the exception resolvers take over.'],
  ['t', 'Why does Spring MVC separate HandlerMapping and HandlerAdapter?', 'They answer two different questions. The mapping answers: who is responsible for this request? It returns an Object, because there are several kinds of handlers: annotated methods, router functions, resource handlers, old Controller classes. The adapter answers: how do I call this kind of handler?\nThanks to the separation, the DispatcherServlet knows neither annotations nor lambdas. When functional endpoints were added, a new mapping and a new adapter were sufficient; the core did not change. It is the open/closed principle with the strategy and adapter patterns, and a good example to mention in an interview.'],
  ['t', 'Filter, interceptor, AOP aspect: when do you take which?', 'A filter belongs to the servlet container and sees every request, including unknown paths and static files, before Spring MVC. It can exchange request and response, but does not know the handler. Suitable for security, request ids, compression, logging of raw traffic.\nAn interceptor runs inside the DispatcherServlet, only after a handler has been found, and gets this handler. Suitable for things which depend on the controller method or its annotations, such as auditing or measuring per endpoint. An aspect works on any bean, knows nothing about HTTP but sees arguments and return value as Java objects; suitable for transactions, caching, retries in the service layer. Choose the place by what knowledge is needed.'],
  ['t', 'Why does your `@RestControllerAdvice` not catch an exception from a JWT filter, and what do you do?', 'The advice is evaluated by a HandlerExceptionResolver, and the DispatcherServlet calls that only for exceptions thrown within its own doDispatch. A filter runs before and around it; its exception goes up to the container, which produces a 500 and calls the error page.\nSolutions: write the response in the filter itself (status plus ProblemDetail as JSON); with Spring Security use AuthenticationEntryPoint and AccessDeniedHandler; or inject the HandlerExceptionResolver bean into the filter and call resolveException(request, response, null, e), so that the same @ExceptionHandler methods are used and all errors look alike.'],
  ['t', 'Is a Spring controller thread-safe?', 'Not automatically. The bean is a singleton: there is one instance, and all request threads call it at the same time. As long as it has only final fields with stateless or thread-safe collaborators, everything is fine, because parameters and local variables live on each thread’s own stack.\nIt becomes dangerous with mutable fields: a counter loses increments, a “currentUser” field shows user A the data of user B, a SimpleDateFormat produces garbage. The solution is not synchronized but no state: pass values as parameters, keep shared state in the database or in thread-safe structures such as AtomicLong or a Micrometer counter.'],
  ['t', 'What is the difference between `@Controller` and `@RestController`?', '@RestController is a composed annotation made of @Controller and @ResponseBody. Both are found by the component scan and their mappings are registered in the same way. The difference is how the return value is handled.\nIn a @Controller a String is the name of a view, which a ViewResolver turns into a template such as Thymeleaf, filled with the model. With @ResponseBody, and therefore in every method of a @RestController, the return value itself is the body and is written by an HttpMessageConverter, typically as JSON. A typical mistake is @Controller in a REST service: the result is a 404 or a “circular view path” error, because Spring looks for a page.'],
  ['t', 'A new endpoint returns 404, although the code looks right. How do you proceed?', 'First clarify who sent the 404: the proxy, Tomcat (wrong context path), or Spring. With logging.level.web=DEBUG the log says whether a request arrives at the DispatcherServlet and what it was mapped to. /actuator/mappings lists all registered mappings.\nIf the mapping is missing there: is the class in a package below the main class, does it carry @RestController, is there a condition or a profile on it? If it is there: compare exactly. Class-level prefix plus method path, context path, upper and lower case, trailing slash (no longer matched since Spring 6), the HTTP method. And finally: does your own code or an advice throw the 404 because the record was not found?'],
  ['t', 'What are argument resolvers, and when would you write your own?', 'A HandlerMethodArgumentResolver supplies the value for a controller parameter. The RequestMappingHandlerAdapter has a long list of them and asks for each parameter: supportsParameter? Then resolveArgument builds the value from the request. That is how @PathVariable, @RequestParam, @RequestBody, Principal, Locale or Pageable work.\nYour own pays off when several endpoints need the same object from the request: the current tenant, the signed-in user as a domain object, paging parameters with limits. The controller then declares what it needs, the logic is in one place, and a test can call the method with a plain object. You register it through WebMvcConfigurer.addArgumentResolvers.'],
  ['t', 'Why does a change to the response in `postHandle` have no effect with REST?', 'With @ResponseBody the return value is written by the message converter during the HandlerAdapter’s handle call. As soon as the buffer is flushed the response is committed: status and headers are on the wire. Only then does the DispatcherServlet call postHandle, which was designed for the time between controller and view rendering.\nAlternatives: set headers in preHandle or in a filter before the chain; return a ResponseEntity; or implement ResponseBodyAdvice, whose beforeBodyWrite is called directly before the converter and can change the body and headers. If the filter needs the finished body, it has to wrap the response (ContentCachingResponseWrapper), which costs memory.'],
  ['t', 'What does the DispatcherServlet do when a controller throws an exception?', 'It catches it in doDispatch and asks its HandlerExceptionResolvers. ExceptionHandlerExceptionResolver looks for a matching @ExceptionHandler, first in the controller, then in @ControllerAdvice classes. ResponseStatusExceptionResolver handles @ResponseStatus and ResponseStatusException. DefaultHandlerExceptionResolver maps Spring’s own exceptions to 400, 404, 405, 406, 415 and so on.\nIf one of them returns a result, the request is finished normally, with the appropriate status; postHandle is skipped, afterCompletion runs. If none is responsible, the exception is passed to the container, which makes a 500 and forwards internally to /error, where Boot’s BasicErrorController answers with JSON or an HTML page. It therefore makes sense to have an advice with a catch-all for uniform errors.'],
  ['c', 'Match the route', 'Write class `Routes` with `static Map<String, String> match(String pattern, String path)`: `null` if it does not match, otherwise the variables (sorted by name). `{name}` matches exactly one non-empty segment. Upper and lower case and a trailing slash count.', `import java.util.*;
class Routes {
  static Map<String, String> match(String pattern, String path) {
    return pattern.equals(path) ? new TreeMap<>() : null;
  }
}`, `checkEq("{}", String.valueOf(Routes.match("/orders", "/orders")), "literal");
checkEq("{id=7}", String.valueOf(Routes.match("/orders/{id}", "/orders/7")), "one variable");
checkEq("{id=7, pos=2}", String.valueOf(Routes.match("/orders/{id}/items/{pos}", "/orders/7/items/2")), "two variables");
check(Routes.match("/orders/{id}", "/orders/") == null, "an empty segment does not match");
check(Routes.match("/orders", "/orders/") == null, "trailing slash counts");
check(Routes.match("/orders/{id}", "/orders/7/items") == null, "too long");
check(Routes.match("/orders", "/Orders") == null, "case counts");`, `import java.util.*;
class Routes {
  static Map<String, String> match(String pattern, String path) {
    String[] p = pattern.split("/", -1), u = path.split("/", -1);      // -1 keeps empty segments
    if (p.length != u.length) return null;
    Map<String, String> vars = new TreeMap<>();
    for (int i = 0; i < p.length; i++) {
      if (p[i].startsWith("{") && p[i].endsWith("}")) {
        if (u[i].isEmpty()) return null;
        vars.put(p[i].substring(1, p[i].length() - 1), u[i]);
      } else if (!p[i].equals(u[i])) return null;
    }
    return vars;
  }
}`],
  ['c', 'The interceptor chain', 'Write class `Chain` with constructor `Chain(List<Interceptor> list)` and `void run(Runnable handler)`. Rules like Spring: `pre()` in order; if one returns `false`, the handler does not run. `post()` in reverse, only if the handler ran without an exception. `after()` in reverse for all whose `pre()` returned `true`, always. An exception from the handler is thrown on after that. `Interceptor` is an interface of your own with these three methods.', `import java.util.*;
interface Interceptor { boolean pre(); void post(); void after(); }
class Chain {
  private final List<Interceptor> list;
  Chain(List<Interceptor> list) { this.list = list; }
  void run(Runnable handler) {
    for (Interceptor i : list) i.pre();
    handler.run();
    for (Interceptor i : list) { i.post(); i.after(); }
  }
}`, `StringBuilder log = new StringBuilder();
class L implements Interceptor {
  final String n; final boolean ok;
  L(String n, boolean ok) { this.n = n; this.ok = ok; }
  public boolean pre() { log.append("+" + n + " "); return ok; }
  public void post() { log.append("p" + n + " "); }
  public void after() { log.append("a" + n + " "); }
}
new Chain(List.of(new L("1", true), new L("2", true))).run(() -> log.append("H "));
checkEq("+1 +2 H p2 p1 a2 a1 ", log.toString(), "normal");
log.setLength(0);
new Chain(List.of(new L("1", true), new L("2", false), new L("3", true))).run(() -> log.append("H "));
checkEq("+1 +2 a1 ", log.toString(), "the second one stops");
log.setLength(0);
boolean thrown = false;
try { new Chain(List.of(new L("1", true))).run(() -> { throw new IllegalStateException(); }); }
catch (IllegalStateException e) { thrown = true; }
check(thrown, "exception is passed on");
checkEq("+1 a1 ", log.toString(), "no post, but after");`, `import java.util.*;
interface Interceptor { boolean pre(); void post(); void after(); }
class Chain {
  private final List<Interceptor> list;
  Chain(List<Interceptor> list) { this.list = list; }
  void run(Runnable handler) {
    int ok = 0;                                   // how many returned true
    try {
      for (Interceptor i : list) {
        if (!i.pre()) return;
        ok++;
      }
      handler.run();
      for (int k = list.size() - 1; k >= 0; k--) list.get(k).post();
    } finally {
      for (int k = ok - 1; k >= 0; k--) list.get(k).after();
    }
  }
}`],
  ['c', 'Which station, which status?', 'Write class `Dispatch` with `void add(String method, String path, Function<Integer, String> handler)` and `String handle(String method, String path, String arg)`. Results: unknown path `404`; path known, method not `405 Allow: ` + the permitted methods alphabetically, separated by `, `; `arg` not an int `400`; handler throws `500`; otherwise `200 ` + result.', `import java.util.*;
import java.util.function.*;
class Dispatch {
  private final Map<String, Function<Integer, String>> routes = new HashMap<>();
  void add(String method, String path, Function<Integer, String> handler) { routes.put(path, handler); }
  String handle(String method, String path, String arg) { return "200 " + routes.get(path).apply(Integer.parseInt(arg)); }
}`, `Dispatch d = new Dispatch();
d.add("PUT", "/orders", n -> "put" + n);
d.add("GET", "/orders", n -> "" + 100 / n);
d.add("GET", "/num", n -> "" + Integer.parseInt("zz"));
checkEq("200 20", d.handle("GET", "/orders", "5"), "hit");
checkEq("200 put1", d.handle("PUT", "/orders", "1"), "same path, other method");
checkEq("404", d.handle("GET", "/x", "1"), "unknown path");
checkEq("405 Allow: GET, PUT", d.handle("DELETE", "/orders", "1"), "method missing");
checkEq("400", d.handle("GET", "/orders", "abc"), "argument");
checkEq("500", d.handle("GET", "/orders", "0"), "handler throws");
checkEq("500", d.handle("GET", "/num", "1"), "a NumberFormatException from the handler is not a 400");`, `import java.util.*;
import java.util.function.*;
class Dispatch {
  private final Map<String, Map<String, Function<Integer, String>>> routes = new HashMap<>();
  void add(String method, String path, Function<Integer, String> handler) {
    routes.computeIfAbsent(path, k -> new TreeMap<>()).put(method, handler);
  }
  String handle(String method, String path, String arg) {
    var byMethod = routes.get(path);
    if (byMethod == null) return "404";
    var handler = byMethod.get(method);
    if (handler == null) return "405 Allow: " + String.join(", ", byMethod.keySet());
    int n;
    try { n = Integer.parseInt(arg); } catch (NumberFormatException e) { return "400"; }
    try { return "200 " + handler.apply(n); } catch (RuntimeException e) { return "500"; }
  }
}`],
],

'controllers-mappings': [
  ['m', 'Where does the id of a single order belong?', ['In the path: /orders/7', 'In a header', 'In the body of the GET', 'In a cookie'], 0, 'It identifies the resource.'],
  ['m', 'Where do filters such as status or date belong?', ['In the path', 'In a cookie', 'In the query string', 'In the method name'], 2, 'They narrow a list and are usually optional.'],
  ['m', '`@RequestParam String q` and the request has no `q`. What happens?', ['q = null', '400', 'q = ""', '500'], 1, 'Parameters are required by default.'],
  ['m', '`@RequestParam(defaultValue = "0") int page`, request `?page=`. Which value?', ['400', 'null', '-1', '0'], 3, 'The default also applies to an empty value.'],
  ['m', 'What is the trap with `@RequestParam(required = false) int n`?', ['It does not compile', 'If n is missing there is a 500, since null does not fit into an int', 'n becomes 0', 'It is slow'], 1, 'Use Integer, Optional or a default.'],
  ['m', 'A DTO parameter without any annotation: where does Spring take the values from?', ['From query or form parameters', 'From the JSON body', 'From headers', 'From the session only'], 0, 'It is treated as @ModelAttribute.'],
  ['m', 'How many `@RequestBody` parameters can a method usefully have?', ['Any number', 'Two', 'One', 'None for POST'], 2, 'The body is a stream which can be read once.'],
  ['m', '`/books/{id}` is declared before `/books/new`. Who answers `/books/new`?', ['/books/{id}', 'Both', 'Nobody: 409', '/books/new'], 3, 'The more specific pattern wins, the order does not matter.'],
  ['m', 'Which pattern matches `/files/a/b/c.txt` and gives you the rest as a variable?', ['/files/{path}', '/files/{*path}', '/files/*', '/files/{path:.+}'], 1, 'Only {*name} extends over several segments.'],
  ['m', 'What does `consumes = "application/json"` do?', ['Requests with another Content-Type get 415', 'Converts XML into JSON', 'Sets the Accept header', 'Returns JSON'], 0, 'It is a condition on the request body.'],
  ['m', 'What does `produces` compare?', ['The Content-Type of the request', 'The return type', 'The Accept header of the request', 'The file name'], 2, 'If nothing fits, the answer is 406.'],
  ['m', 'Which HTTP methods does `@RequestMapping("/x")` without `method` accept on a method?', ['Only GET', 'GET and POST', 'None', 'All'], 3, 'That is nearly always an oversight.'],
  ['m', 'What do you have to do so that HEAD works for a `@GetMapping`?', ['Write @HeadMapping', 'Nothing', 'Write a filter', 'Configure Tomcat'], 1, 'Spring handles HEAD with the GET method and leaves out the body.'],
  ['m', 'An enum parameter receives an unknown value. What is the result?', ['400', 'null', 'The first constant', '404'], 0, 'MethodArgumentTypeMismatchException is mapped to 400.'],
  ['m', 'The message says “Name for argument of type … not specified”. What is missing?', ['@RestController', 'A getter', 'The compiler flag -parameters', 'A bean name'], 2, 'Without it the parameter names are not in the class file.'],
  ['m', 'A typo in the query: `?pagesize=5` instead of `?size=5`. What does Spring do?', ['400', '404', 'Corrects it', 'Ignores it without a message'], 3, 'Unknown parameters do not disturb the binding.'],
  ['m', 'Which is the best URL for cancelling an order?', ['GET /cancelOrder?id=7', 'POST /orders/7/cancellation', 'GET /orders/7/cancel', 'POST /orderService'], 1, 'It changes something, so not GET; the sub-resource is a noun.'],
  ['m', 'Where does the decision “customers with open invoices may not order” belong?', ['In the service', 'In the controller', 'In the DTO', 'In a HandlerMapping'], 0, 'Business rules must also apply without HTTP.'],
  ['m', 'Which method is idempotent but not safe?', ['GET', 'POST', 'PUT', 'None'], 2, 'PUT changes something, but repeating it leads to the same state.'],
  ['m', 'What is the advantage of `{id:[0-9]+}`?', ['id becomes an int', 'It is faster', 'It replaces validation in the service', '/orders/abc does not match at all and gives 404'], 3, 'The expression is part of the mapping.'],
  ['o', `import java.util.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/l") String l(@RequestParam List<String> n) { return "" + n.size(); }
  @GetMapping("/s") String s(@RequestParam String n) { return n; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/l?n=a,b", "/l?n=a&n=b", "/s?n=a&n=b"})
      System.out.print(mvc.perform(get(u)).andReturn().getResponse().getContentAsString() + " ");
  }
}`, ['1 2 a ', '2 2 a,b ', '1 2 a,b ', '2 2 b '], 1, 'Comma and repetition both give a list; a String parameter gets the values joined.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record Book(String title, Integer pages) { }

@RestController
class C {
  @PostMapping("/a") String a(Book b) { return "" + b.title(); }
  @PostMapping("/b") String b(@RequestBody Book b) { return "" + b.title(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/a", "/b"})
      System.out.print(mvc.perform(post(u).contentType("application/json").content("{\\"title\\":\\"Dune\\",\\"pages\\":600}"))
          .andReturn().getResponse().getContentAsString() + " ");
  }
}`, ['Dune Dune ', 'null null ', 'null Dune ', 'Dune null '], 2, 'Without @RequestBody the record is filled from query parameters, and there are none.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/{x}") String any(@PathVariable String x) { return "any"; }
  @GetMapping("/{x:[0-9]+}") String number(@PathVariable String x) { return "number"; }
  @GetMapping("/top") String top() { return "top"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/top", "/abc", "/42"}) {
      try { System.out.print(mvc.perform(get(u)).andReturn().getResponse().getContentAsString() + " "); }
      catch (jakarta.servlet.ServletException e) { System.out.print("500 "); }
    }
  }
}`, ['any any number ', 'top any number ', 'top any any ', 'top any 500 '], 3, 'A literal wins, but a variable with an expression is not more specific than one without: “Ambiguous handler methods”.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/p") String p(@RequestParam(defaultValue = "1") int n) { return "" + n; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/p", "/p?n=", "/p?n=07", "/p?n=x"}) {
      var r = mvc.perform(get(u)).andReturn().getResponse();
      System.out.print((r.getStatus() == 200 ? r.getContentAsString() : "" + r.getStatus()) + " ");
    }
  }
}`, ['1 1 7 400 ', '1 400 7 400 ', '1 1 07 1 ', '400 1 7 400 '], 0, 'The default applies to missing and empty values, but not to wrong ones.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @RequestMapping("/x") String x(HttpMethod m) { return "" + m; }
  @PostMapping("/y") String y() { return "y"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    System.out.println(mvc.perform(delete("/x")).andReturn().getResponse().getContentAsString());
    var r = mvc.perform(get("/y")).andReturn().getResponse();
    System.out.println(r.getStatus() + " " + r.getHeader("Allow"));
  }
}`, ['GET\n404 null', '(an empty line)\n405 POST', 'DELETE\n405 POST', 'DELETE\n404 POST'], 2, '@RequestMapping without a method accepts everything; 405 names the permitted ones.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.server.PathContainer;
import org.springframework.web.util.pattern.PathPatternParser;

public class Main {
  public static void main(String[] args) {
    var path = PathContainer.parsePath("/files/a/b.txt");
    for (String p : new String[] {"/files/*", "/files/**", "/files/{*rest}", "/files/{a}/{b}"})
      System.out.print(PathPatternParser.defaultInstance.parse(p).matches(path) + " ");
  }
}`, ['true true true true ', 'false true true true ', 'false true false true ', 'true true false false '], 1, 'A single star covers exactly one segment.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record Isbn(String value) {
  public static Isbn of(String s) { return new Isbn(s.replace("-", "")); }
}

@RestController
class C {
  @GetMapping("/b/{isbn}") String b(@PathVariable Isbn isbn) { return isbn.value(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var r = MockMvcBuilders.standaloneSetup(new C()).build().perform(get("/b/978-0-13")).andReturn().getResponse();
    System.out.println(r.getStatus() + " " + r.getContentAsString());
  }
}`, ['500 ', '400 ', '200 978-0-13', '200 978013'], 3, 'A public static of(String) method serves as a converter automatically.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping(path = "/r", produces = "text/csv") String csv() { return "a;b"; }
  @GetMapping(path = "/r", produces = "text/plain") String text() { return "a b"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String accept : new String[] {"text/csv", "text/plain", "image/png"}) {
      var r = mvc.perform(get("/r").accept(accept)).andReturn().getResponse();
      System.out.print(r.getStatus() + "[" + r.getContentAsString() + "] ");
    }
  }
}`, ['200[a;b] 200[a b] 406[] ', '200[a;b] 200[a;b] 200[a;b] ', '200[a;b] 200[a b] 415[] ', '200[a;b] 200[a b] 404[] '], 0, 'Accept chooses the method; if nothing fits, 406.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.web.servlet.function.*;

public class Main {
  public static void main(String[] args) {
    RouterFunction<ServerResponse> r = RouterFunctions.route()
        .path("/books", b -> b
            .GET("/{id}", q -> ServerResponse.ok().build())
            .DELETE("/{id}", q -> ServerResponse.noContent().build()))
        .build();
    System.out.println(r.toString().contains("DELETE") + " " + (r instanceof RouterFunction<?>));
  }
}`, ['false true', 'true true', 'false false', 'It does not compile'], 1, 'Routes are ordinary objects: you can build, nest and inspect them.', { lib: 'Spring MVC 7.1' }],
  ['o', `String query = "q=a%2Bb+c&flag&x=1=2";
for (String pair : query.split("&")) {
  String[] kv = pair.split("=", 2);
  String v = kv.length == 2 ? java.net.URLDecoder.decode(kv[1], java.nio.charset.StandardCharsets.UTF_8) : "-";
  System.out.print("[" + v + "]");
}`, ['[a%2Bb c][-][1]', '[a b c][-][1=2]', '[a+b c][-][1=2]', '[a+b+c][][1=2]'], 2, '%2B is a plus, + is a space, and only the first = separates.'],
  ['o', `List<String> patterns = new ArrayList<>(List.of("/**", "/books/{id}", "/books/new", "/books/*"));
Function<String, Integer> rank = p -> p.contains("**") ? 3 : p.contains("*") ? 2 : p.contains("{") ? 1 : 0;
patterns.sort(Comparator.comparing(rank));
System.out.println(patterns.get(0) + " " + patterns.get(1));`, ['/** /books/*', '/books/{id} /books/new', '/books/new /books/*', '/books/new /books/{id}'], 3, 'Literal first, then the variable.'],
  ['o', `Integer missing = null;
try {
  int page = missing;
  System.out.println(page);
} catch (NullPointerException e) {
  System.out.println("cannot be an int");
}
System.out.println(Optional.ofNullable(missing).orElse(1));`, ['cannot be an int\n1', '0\n1', 'null\n1', 'cannot be an int\nnull'], 0, 'This is the reason why required=false and int do not go together.'],
  ['t', '`@PathVariable`, `@RequestParam`, `@RequestBody`, `@RequestHeader`: when do you use which?', 'The path carries the identity of the resource: /orders/7 is a different resource from /orders/8. The query string carries what narrows or arranges a view of a collection: filters, sorting, paging; these are usually optional with sensible defaults. The body carries the data of a POST, PUT or PATCH, as a structured document.\nHeaders carry technical information about the request that does not belong to the resource: Accept, Authorization, If-Match, Idempotency-Key. The distinction has consequences: URLs are logged, cached and stored in histories, so nothing secret belongs there; caches use the URL as the key; and GET bodies are ignored or rejected by many proxies, so a search goes into the query or into a POST /searches.'],
  ['t', 'Several mappings match a URL. How does Spring decide?', 'First it collects all mappings whose conditions are fulfilled: path, HTTP method, params, headers, consumes, produces. Then it sorts them. The most specific path pattern comes first: a literal beats a variable, a pattern with few variables beats one with many, a single segment beats {*rest} and /**. The order of declaration plays no part.\nWith equal paths the further conditions are compared: a mapping with fulfilled params or headers beats one without, and for produces the one which fits the Accept header better. If two are still equal, the request ends with an “Ambiguous handler methods” error (500); that also happens with /{id} next to /{id:[0-9]+}, because the expression does not count as more specific; completely identical mappings are already reported at start-up. Example: /books/new goes to the literal, even if /books/{id} stands above it.'],
  ['t', 'The client sends correct JSON, but all fields in the controller are `null`. What do you check?', 'First: is @RequestBody on the parameter, and is it Spring’s annotation and not the one from the Swagger package with the same name? Without it Spring treats the object as a @ModelAttribute, fills it from query or form parameters, finds none, and calls the method without an error.\nSecond: do the names match? Unknown properties are ignored by default in Jackson 3 and Boot, so customer_name instead of customerName simply stays null; @JsonProperty or a naming strategy helps. Third: can Jackson fill the object, that is, is it a record or does it have setters? Afterwards protect yourself: @NotNull with @Valid turns a silent null into a 400 with the field name.'],
  ['t', 'What belongs in a controller and what does not?', 'The controller translates between HTTP and Java. It declares the mapping, takes parameters, triggers validation, calls one service method and turns the result into a DTO and a status. Three to five lines are normal. It does not contain business rules, transactions, SQL or calls to several repositories.\nReasons: the same logic is also needed by a Kafka listener or a scheduled job; services can be tested without a web layer; and a transaction should enclose a use case, not a web request. Vice versa the service returns no ResponseEntity and throws no exceptions with HTTP status codes, but domain exceptions such as OrderNotFound, which an advice translates into 404.'],
  ['t', 'How do you treat optional query parameters correctly?', 'There are three sound ways. defaultValue if there is a sensible default: @RequestParam(defaultValue = "20") int size; it also applies to an empty value. Optional<Status> or a nullable object type if “not given” means something of its own, such as “no filter”. And a record as parameter object if there are many.\nWrong is required=false together with a primitive type: if the value is missing Spring would have to pass null and throws an IllegalStateException, so a 500 instead of a 400. Limits are important as well: a size of one million must be rejected or cut off, with @Max or in the service. And remember that typos in parameter names are ignored without a message.'],
  ['t', 'What is the difference between `consumes` and `produces`?', 'consumes is a condition on the request body: the method is only chosen if the Content-Type of the request fits. If the path fits but no method accepts this type, the answer is 415 Unsupported Media Type. produces is a condition on the response: it is compared with the client’s Accept header, and if nothing fits, the answer is 406 Not Acceptable. It also sets the Content-Type of the response.\nWith both you can serve different formats at the same URL from different methods, such as JSON and CSV from GET /reports. In most services you set neither and leave the choice to the message converters; for uploads or CSV exports the explicit statement is worthwhile, also because it appears in the OpenAPI documentation.'],
  ['t', 'How does Spring turn the text `2026-12-01` into a `LocalDate` and `978-0-13` into your own type?', 'After the argument resolver has fetched the string, it passes it through a WebDataBinder to the ConversionService. This has converters for numbers, booleans, enums, UUID, collections and java.time. For dates the format matters: Boot accepts ISO for query parameters, other formats are declared with @DateTimeFormat or globally with spring.mvc.format.date.\nFor your own type you register a Converter<String, Isbn> as a bean, which Boot adds automatically. Often not even that is needed: a public constructor with a String or a public static method valueOf, of or from is found by the ObjectToObjectConverter. If the conversion throws, the client gets a 400 without your method being called. JSON bodies take a different way: there Jackson converts.'],
  ['t', 'Why should GET never change anything, and what can go wrong if it does?', 'GET is defined as safe: the client expresses that it only wants to read. The whole infrastructure relies on this. Browsers preload links, crawlers follow them, proxies and browsers cache the answers, clients repeat GET automatically after a connection failure, and CSRF protection lets GET through by default.\nA link GET /orders/7/delete is therefore triggered by the first crawler or the preview in a chat. The famous case was the Google Web Accelerator, which deleted data in web applications by loading links in advance. In Spring the same danger lurks in @RequestMapping without method on a method that changes something: it accepts GET too. Use @PostMapping, @PutMapping, @DeleteMapping.'],
  ['t', 'Annotated controllers or functional routes: what speaks for which?', 'Annotated controllers are the standard. The signature shows the contract, argument conversion, validation, @ExceptionHandler and OpenAPI generation work without additional code, and every Spring developer reads them fluently. The price is magic: which method answers is only found out by annotation processing at start-up.\nRouterFunction describes routes as Java values. They can be generated in loops, combined, tested without a context, and need less reflection. But you extract path variables, convert and validate yourself, and tools show less documentation. They suit gateways, small internal services or dynamically created endpoints. Both run on the same DispatcherServlet and can exist side by side, so it is not a decision for the entire application.'],
  ['t', 'How do you design the URLs for orders and their items?', 'Plural nouns and at most one nesting: /orders, /orders/{id}, /orders/{id}/items, /orders/{id}/items/{pos}. The HTTP method is the verb: POST /orders creates and answers 201 with Location, GET reads, PUT replaces, PATCH changes parts, DELETE removes. Filters into the query: /orders?status=OPEN&customer=12&page=0.\nActions without a CRUD equivalent become a sub-resource: POST /orders/7/cancellation. Deeper nesting such as /customers/12/orders/7/items/3 I avoid, because the order is already unique by its id and clients should not have to know the customer. In addition: no database ids that give away numbers of orders if that matters, no verbs, no file extensions, and the same spelling everywhere, such as kebab-case.'],
  ['c', 'Bind a query string', 'Write class `Params` with constructor `Params(String query)` and `int intParam(String name, Integer fallback)`. Missing or empty: the fallback; if this is `null`, `IllegalArgumentException("400 missing " + name)`. Not a number: `IllegalArgumentException("400 type " + name)`. If a name occurs several times, the first counts. Also `List<String> list(String name)`: from repetitions and commas, percent-decoded.', `import java.util.*;
class Params {
  Params(String query) {}
  int intParam(String name, Integer fallback) { return fallback; }
  List<String> list(String name) { return List.of(); }
}`, `Params p = new Params("page=3&size=&n=x&tag=a,b&tag=c%26d&page=9");
checkEq(3, p.intParam("page", 0), "the first one counts");
checkEq(20, p.intParam("size", 20), "empty means fallback");
checkEq(1, p.intParam("other", 1), "missing means fallback");
String m1 = "", m2 = "";
try { p.intParam("other", null); } catch (IllegalArgumentException e) { m1 = e.getMessage(); }
try { p.intParam("n", 5); } catch (IllegalArgumentException e) { m2 = e.getMessage(); }
checkEq("400 missing other", m1, "compulsory");
checkEq("400 type n", m2, "a wrong value is not replaced by the fallback");
checkEq("[a, b, c&d]", p.list("tag").toString(), "comma, repetition, decoding");
checkEq("[]", new Params("").list("tag").toString(), "empty query");`, `import java.util.*;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
class Params {
  private final Map<String, List<String>> raw = new HashMap<>();
  Params(String query) {
    for (String pair : query.split("&")) {
      if (pair.isEmpty()) continue;
      String[] kv = pair.split("=", 2);
      raw.computeIfAbsent(decode(kv[0]), k -> new ArrayList<>()).add(kv.length == 2 ? kv[1] : "");
    }
  }
  int intParam(String name, Integer fallback) {
    String v = raw.containsKey(name) ? decode(raw.get(name).get(0)) : "";
    if (v.isEmpty()) {
      if (fallback == null) throw new IllegalArgumentException("400 missing " + name);
      return fallback;
    }
    try { return Integer.parseInt(v); }
    catch (NumberFormatException e) { throw new IllegalArgumentException("400 type " + name); }
  }
  List<String> list(String name) {
    List<String> out = new ArrayList<>();
    for (String v : raw.getOrDefault(name, List.of()))
      for (String part : v.split(",")) if (!part.isEmpty()) out.add(decode(part));
    return out;
  }
  private static String decode(String s) { return URLDecoder.decode(s, StandardCharsets.UTF_8); }
}`],
  ['c', 'The most specific pattern', 'Write class `Best` with `static String find(List<String> patterns, String path)`: the best matching pattern or `null`. Segments: literal, `{name}` (one segment), `**` only at the end (zero or more segments). Compare segment by segment from the left: literal before `{name}` before `**`.', `import java.util.*;
class Best {
  static String find(List<String> patterns, String path) {
    for (String p : patterns) if (p.equals(path) || p.contains("{") || p.endsWith("**")) return p;
    return null;
  }
}`, `List<String> ps = List.of("/**", "/books/{id}", "/books/new", "/books/{id}/pages", "/{shop}/new", "/books/**");
checkEq("/books/new", Best.find(ps, "/books/new"), "literal wins");
checkEq("/books/{id}", Best.find(ps, "/books/7"), "variable before **");
checkEq("/{shop}/new", Best.find(ps, "/films/new"), "variable in front");
checkEq("/books/**", Best.find(ps, "/books/7/x/y"), "the longer prefix wins");
checkEq("/books/{id}/pages", Best.find(ps, "/books/7/pages"), "three segments");
checkEq("/**", Best.find(ps, "/a/b/c"), "catch-all");
check(Best.find(List.of("/books/{id}"), "/books") == null, "no match");`, `import java.util.*;
class Best {
  static String find(List<String> patterns, String path) {
    String best = null, bestKey = null;
    String[] u = path.substring(1).split("/");
    for (String p : patterns) {
      String key = key(p.substring(1).split("/"), u);
      if (key != null && (bestKey == null || key.compareTo(bestKey) < 0)) { best = p; bestKey = key; }
    }
    return best;
  }
  // one character per segment: 0 literal, 1 variable, 2 catch-all; null = no match
  private static String key(String[] p, String[] u) {
    StringBuilder k = new StringBuilder();
    for (int i = 0; i < p.length; i++) {
      if (p[i].equals("**")) return k.append('2').toString();
      if (i >= u.length) return null;
      if (p[i].startsWith("{")) k.append('1');
      else if (p[i].equals(u[i])) k.append('0');
      else return null;
    }
    return p.length == u.length ? k.toString() : null;
  }
}`],
  ['c', 'Fill a record', 'Write class `Binder` with `static <T extends Record> T bind(Map<String, String> params, Class<T> type)`. Supported component types: `String`, `int`, `Integer`, `boolean` and enums. Missing: `null` for object types, `false` for `boolean`, but `IllegalArgumentException("400 " + name)` for `int`. Values that cannot be converted: also `IllegalArgumentException("400 " + name)`.', `import java.util.*;
class Binder {
  static <T extends Record> T bind(Map<String, String> params, Class<T> type) { return null; }
}`, `enum Color { RED, BLUE }
record Search(String q, int page, Integer max, boolean strict, Color color) {}
checkEq("Search[q=x, page=2, max=9, strict=true, color=BLUE]",
  String.valueOf(Binder.bind(Map.of("q", "x", "page", "2", "max", "9", "strict", "true", "color", "BLUE"), Search.class)), "everything");
checkEq("Search[q=null, page=0, max=null, strict=false, color=null]",
  String.valueOf(Binder.bind(Map.of("page", "0", "other", "1"), Search.class)), "optional ones are missing, unknown ignored");
List<String> errors = new ArrayList<>();
for (Map<String, String> m : List.of(Map.of("q", "x"), Map.of("page", "a"), Map.of("page", "1", "color", "PINK")))
  try { Binder.bind(m, Search.class); errors.add("-"); } catch (IllegalArgumentException e) { errors.add(e.getMessage()); }
checkEq("[400 page, 400 page, 400 color]", errors.toString(), "errors name the field");`, `import java.lang.reflect.*;
import java.util.*;
class Binder {
  static <T extends Record> T bind(Map<String, String> params, Class<T> type) {
    RecordComponent[] parts = type.getRecordComponents();
    Class<?>[] types = new Class<?>[parts.length];
    Object[] args = new Object[parts.length];
    for (int i = 0; i < parts.length; i++) {
      types[i] = parts[i].getType();
      try { args[i] = convert(params.get(parts[i].getName()), types[i]); }
      catch (RuntimeException e) { throw new IllegalArgumentException("400 " + parts[i].getName()); }
    }
    try {
      Constructor<T> c = type.getDeclaredConstructor(types);
      c.setAccessible(true);
      return c.newInstance(args);
    } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
  }
  @SuppressWarnings({"unchecked", "rawtypes"})
  private static Object convert(String v, Class<?> t) {
    if (t == int.class) return Integer.parseInt(v);             // null also throws
    if (t == boolean.class) return Boolean.parseBoolean(v);
    if (v == null) return null;
    if (t == Integer.class) return Integer.valueOf(v);
    if (t.isEnum()) return Enum.valueOf((Class<Enum>) t, v);
    return v;
  }
}`],
],

'message-converters': [
  ['m', 'What is the task of an `HttpMessageConverter`?', ['Translate between Java objects and the HTTP body', 'Find the controller', 'Encrypt the connection', 'Convert path variables'], 0, 'It reads @RequestBody and writes the return value.'],
  ['m', 'Which header describes the format of the body that the client sends?', ['Accept', 'Allow', 'Content-Type', 'Content-Length'], 2, 'Accept describes the desired response.'],
  ['m', 'No converter can produce the format demanded in `Accept`. Which status?', ['415', '406', '400', '404'], 1, 'Not Acceptable.'],
  ['m', 'The body has the Content-Type `application/xml`, but only JSON is supported. Which status?', ['406', '400', '500', '415'], 3, 'Unsupported Media Type.'],
  ['m', 'The JSON is cut off in the middle. Which status?', ['415', '400', '422', '500'], 1, 'HttpMessageNotReadableException.'],
  ['m', 'A method of a `@RestController` returns the String `Ann`; the client accepts `application/json`. What is in the body?', ['Ann, without quotation marks', '"Ann"', '{"value":"Ann"}', 'Nothing'], 0, 'The String converter writes the characters raw: not valid JSON.'],
  ['m', 'In which package are the classes of Jackson 3 (without annotations)?', ['com.fasterxml.jackson', 'org.jackson', 'tools.jackson', 'jakarta.json'], 2, 'Only the annotations remained in com.fasterxml.jackson.annotation.'],
  ['m', 'What does Jackson 3 do with an unknown field by default?', ['Exception', 'It logs a warning', 'It stores it in a Map', 'It ignores it'], 3, 'The tolerant reader.'],
  ['m', 'In the JSON an `int` component of the record is missing. What does Jackson 3 do?', ['0', 'It throws an exception', 'null', '-1'], 1, 'FAIL_ON_NULL_FOR_PRIMITIVES is active by default.'],
  ['m', 'How is a `LocalDate` written by default in Jackson 3?', ['"2026-12-24"', '[2026,12,24]', '1798070400000', '"24.12.2026"'], 0, 'ISO text instead of numbers.'],
  ['m', 'A password should be accepted but never returned. What do you use?', ['@JsonIgnore', '@JsonInclude(NON_NULL)', '@JsonProperty(access = WRITE_ONLY)', 'transient'], 2, '@JsonIgnore would also refuse the input.'],
  ['m', 'How do you set snake_case for all fields in Spring Boot?', ['@SnakeCase on each class', 'Rename the Java fields', 'In the HandlerMapping', 'spring.jackson.property-naming-strategy=SNAKE_CASE'], 3, 'One property for the shared mapper.'],
  ['m', 'You define your own `JsonMapper` bean. What happens?', ['The start fails', 'It replaces Boot’s mapper including all its settings', 'Both are merged', 'It is ignored'], 1, 'A JsonMapperBuilderCustomizer adds instead.'],
  ['m', 'Why is `@JsonTypeInfo(use = Id.CLASS)` dangerous?', ['The sender determines which class is instantiated', 'It is slow', 'It only works for enums', 'It produces XML'], 0, 'This way of attack is called a gadget chain; use logical names.'],
  ['m', 'Two entities refer to each other, and you return one. What happens in Jackson 3?', ['An empty object', 'Jackson recognises the cycle and writes null', 'It aborts when the permitted nesting depth is exceeded', 'A 404'], 2, 'StreamConstraintsException at more than 500 levels.'],
  ['m', 'Why do large `long` ids go wrong in the browser?', ['JSON has no numbers', 'HTTP shortens them', 'Jackson rounds', 'JavaScript numbers are double and exact only up to 2⁵³'], 3, 'Issue them as strings.'],
  ['m', 'The client sends `Accept: */*`. Which format is chosen?', ['Always XML', 'The first format that can be produced', '406', 'Plain text'], 1, 'Therefore the order of the converters matters.'],
  ['m', 'What does `@JsonValue` on a component of `record Isbn(String value)` achieve?', ['The object is written as a plain string', 'The field is compulsory', 'The field is ignored', 'The value is validated'], 0, 'Instead of {"value":"…"} only "…" appears.'],
  ['m', 'After adding an XML library some clients suddenly receive XML. Why?', ['Jackson was removed', 'The controller was changed', 'There is now a converter for a format their Accept header prefers', 'It is a bug in Tomcat'], 2, 'Negotiation considers everything that can be produced.'],
  ['m', 'How do you send a point in time in an API?', ['LocalDateTime without a zone', 'As a text in the local language', 'In seconds since start-up', 'As Instant in ISO format (UTC)'], 3, 'The client converts into its zone.'],
  ['o', `import tools.jackson.databind.json.JsonMapper;

class Legacy {
  public String getName() { return "z"; }
  public int getAge() { return 3; }
  public boolean isActive() { return true; }
}
record Modern(String name, int age, boolean active) { }

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    System.out.println(json.writeValueAsString(new Legacy()));
    System.out.println(json.writeValueAsString(new Modern("z", 3, true)));
  }
}`, ['{"name":"z","age":3,"active":true}\n{"name":"z","age":3,"active":true}', '{"active":true,"age":3,"name":"z"}\n{"name":"z","age":3,"active":true}', '{"active":true,"age":3,"name":"z"}\n{"active":true,"age":3,"name":"z"}', '{"age":3,"name":"z"}\n{"name":"z","age":3,"active":true}'], 1, 'Classes alphabetically, records in the order of their components.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

record Line(String sku, int qty, Integer weight) { }

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    for (String s : new String[] {"{'qty':1,'x':2}", "{'sku':'A'}", "{'qty':'7'}"}) {
      try { System.out.println(json.readValue(s.replace((char) 39, '"'), Line.class)); }
      catch (JacksonException e) { System.out.println("400"); }
    }
  }
}`, ['400\nLine[sku=A, qty=0, weight=null]\n400', 'Line[sku=null, qty=1, weight=null]\nLine[sku=A, qty=0, weight=null]\nLine[sku=null, qty=7, weight=null]', 'Line[sku=null, qty=1, weight=null]\n400\nLine[sku=null, qty=7, weight=null]', 'Line[sku=null, qty=1, weight=null]\n400\n400'], 2, 'Unknown is ignored, a missing int is an error, "7" is converted.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `import com.fasterxml.jackson.annotation.*;
import tools.jackson.databind.json.JsonMapper;

record User(String name, @JsonProperty(access = JsonProperty.Access.WRITE_ONLY) String password,
            @JsonIgnore String note) { }

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    System.out.println(json.writeValueAsString(new User("ann", "secret", "vip")));
    System.out.println(json.readValue("{\\"name\\":\\"bob\\",\\"password\\":\\"pw\\",\\"note\\":\\"x\\"}", User.class));
  }
}`, ['{"name":"ann"}\nUser[name=bob, password=pw, note=null]', '{"name":"ann","password":null}\nUser[name=bob, password=pw, note=x]', '{"name":"ann"}\nUser[name=bob, password=null, note=null]', '{"name":"ann","note":"vip"}\nUser[name=bob, password=pw, note=null]'], 0, 'WRITE_ONLY is read but not written; @JsonIgnore neither.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record Name(String name) { }

@RestController
class C {
  @GetMapping("/a") String a() { return "Ann"; }
  @GetMapping("/b") Name b() { return new Name("Ann"); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/a", "/b"})
      System.out.print(mvc.perform(get(u).accept("application/json")).andReturn().getResponse().getContentAsString() + " ");
  }
}`, ['"Ann" {"name":"Ann"} ', '{"value":"Ann"} {"name":"Ann"} ', '"Ann" "Ann" ', 'Ann {"name":"Ann"} '], 3, 'The String converter comes first and adds no quotation marks.', { lib: 'Spring MVC 7.1' }],
  ['o', `import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import tools.jackson.databind.json.JsonMapper;

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    System.out.println(json.writeValueAsString(new BigDecimal("2.50")) + " " + json.writeValueAsString(0.1 + 0.2));
    System.out.println(json.writeValueAsString(LocalDate.of(2026, 1, 5)) + " " + json.writeValueAsString(Optional.empty()));
  }
}`, ['2.5 0.3\n[2026,1,5] null', '2.50 0.30000000000000004\n"2026-01-05" null', '2.50 0.3\n"2026-01-05" {}', '"2.50" 0.30000000000000004\n"2026-01-05" null'], 1, 'BigDecimal keeps its digits; dates are ISO text.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `import com.fasterxml.jackson.annotation.*;
import tools.jackson.databind.json.JsonMapper;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "kind")
@JsonSubTypes({@JsonSubTypes.Type(value = Circle.class, name = "circle"), @JsonSubTypes.Type(value = Square.class, name = "square")})
sealed interface Shape permits Circle, Square { }
record Circle(int r) implements Shape { }
record Square(int a) implements Shape { }

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    Shape s = json.readValue("{\\"kind\\":\\"square\\",\\"a\\":3}", Shape.class);
    System.out.println(switch (s) { case Circle c -> "circle " + c.r(); case Square q -> "area " + q.a() * q.a(); });
  }
}`, ['circle 3', 'square 3', 'area 9', 'An exception'], 2, 'The type field selects the record; the sealed interface makes the switch complete.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record In(Integer n) { }

@RestController
class C {
  @PostMapping("/x") String x(@RequestBody In in) { return "n=" + in.n(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String body : new String[] {"{}", "", "[1]", "{\\"n\\":\\"x\\"}"}) {
      var r = mvc.perform(post("/x").contentType("application/json").content(body)).andReturn().getResponse();
      System.out.print(r.getStatus() + " ");
    }
  }
}`, ['200 200 400 400 ', '400 400 400 400 ', '200 400 500 400 ', '200 400 400 400 '], 3, 'An empty object is fine, an empty body is not; the wrong shape is also 400.', { lib: 'Spring MVC 7.1' }],
  ['o', `import com.fasterxml.jackson.annotation.JsonValue;
import java.util.*;
import tools.jackson.databind.json.JsonMapper;

enum Level { LOW, HIGH; @Override public String toString() { return name().toLowerCase(); } }
record Isbn(@JsonValue String value) { }

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    System.out.println(json.writeValueAsString(List.of(new Isbn("978"), Level.HIGH)));
  }
}`, ['["978","high"]', '[{"value":"978"},"HIGH"]', '["978","HIGH"]', '[{"value":"978"},"high"]'], 0, 'Jackson 3 writes enums with toString() by default; @JsonValue unwraps the record.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.*;
import tools.jackson.databind.json.JsonMapper;

@JsonInclude(JsonInclude.Include.NON_NULL)
record A(String x, List<String> list, Optional<String> o) { }

public class Main {
  public static void main(String[] args) {
    System.out.println(JsonMapper.builder().build().writeValueAsString(new A(null, List.of(), Optional.empty())));
  }
}`, ['{}', '{"list":[],"o":null}', '{"x":null,"list":[],"o":null}', '{"list":[]}'], 1, 'An empty Optional is not null; NON_ABSENT would omit it, NON_EMPTY the list as well.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `long id = 9_007_199_254_740_993L;
double js = (double) id;
System.out.println((long) js == id);
System.out.println((long) js);`, ['true\n9007199254740993', 'false\n9007199254740994', 'false\n9007199254740992', 'true\n9007199254740992'], 2, 'Above 2⁵³ a double can only represent every second integer.'],
  ['o', `String name = "Ann \\"The Boss\\"";
String json = "{\\"name\\":\\"" + name + "\\"}";
System.out.println(json);
System.out.println(json.chars().filter(c -> c == '"').count());`, ['{"name":"Ann \\\\"The Boss\\\\""}\n6', '{"name":"Ann The Boss"}\n4', '{"name":"Ann "The Boss""}\n4', '{"name":"Ann "The Boss""}\n6'], 3, 'Hand-made JSON breaks at the first quotation mark.'],
  ['o', `String accept = "text/html, application/xml;q=0.9, */*;q=0.8";
List<String> can = List.of("application/json", "application/xml");
String best = Arrays.stream(accept.split(", ")).map(a -> a.split(";")[0])
    .filter(a -> a.equals("*/*") || can.contains(a)).findFirst().orElse("406");
System.out.println(best);`, ['application/xml', 'application/json', '*/*', 'text/html'], 0, 'This is a browser’s Accept header: as soon as XML is possible, it beats JSON.'],
  ['t', 'How does Spring choose the format of the response?', 'First it determines which media types the client wants: the Accept header, sorted by quality value and specificity. Then which can be produced: the produces attribute of the method or, without it, all formats of those converters that can write the return type. From both lists it forms the compatible pairs and takes the best one.\nWith Accept: */* or without a header the first producible format wins, normally JSON. If there is no pair, the answer is 406. The chosen type determines the converter, which writes the body and sets Content-Type. This explains a typical surprise: a new XML library on the classpath adds a converter, and browsers, which name application/xml, suddenly receive XML.'],
  ['t', 'What are the most important differences between Jackson 2 and Jackson 3?', 'The package and Maven group are now tools.jackson; only the annotations stay at com.fasterxml.jackson.annotation, so DTOs do not need changing. Instead of a changeable ObjectMapper one builds an immutable JsonMapper with a builder, and exceptions are unchecked. Support for java.time, Optional and parameter names is built in.\nThe defaults changed: dates are ISO strings instead of timestamps, properties of classes are sorted alphabetically, enums are written with toString, a missing or null value for a primitive is an error, trailing tokens are an error, and unknown fields are ignored. Those migrating can start with JsonMapper.builderWithJackson2Defaults(). The risk is less in compiling than in the JSON contract, so compare stored samples in tests.'],
  ['t', 'Why should you not return JPA entities from controllers?', 'Firstly, the contract: every new column becomes public automatically, including passwordHash or internal notes, and every renaming in the database breaks clients. Secondly, the technique: bidirectional relations lead to recursion, lazy relations to additional queries while the JSON is being written or to a LazyInitializationException when the session is closed.\nThirdly, on input: whoever binds a request to an entity allows the client to set fields such as role or balance, so-called mass assignment. Annotations such as @JsonIgnore on the entity only treat single symptoms and couple persistence to presentation. A record as DTO with explicit mapping costs a few lines and makes the contract visible in code review.'],
  ['t', 'A client gets a 415, another one a 406. Explain the difference and the typical causes.', '415 Unsupported Media Type concerns the request body: no converter can read the given Content-Type into the parameter type, or the consumes condition does not fit. Typical causes: the header is missing completely, curl sends application/x-www-form-urlencoded by default, or an XML client meets a JSON-only service.\n406 Not Acceptable concerns the response: no format in the Accept header can be produced. Typical causes: the client demands application/xml or a vendor type, the method has a produces that is too narrow, or the return type has no getters or is not visible, so that no converter feels responsible. In both cases one looks at the two headers first and then at the list of converters.'],
  ['t', 'How do you change the JSON configuration in Spring Boot, and what would you avoid?', 'For common settings there are properties: spring.jackson.property-naming-strategy, default-property-inclusion, deserialization.*. They act on the one JsonMapper that Boot builds and uses for controllers, RestClient and tests. If more is needed, a JsonMapperBuilderCustomizer bean receives the builder, and @JacksonComponent registers serializers and deserializers.\nI avoid defining a JsonMapper bean of my own, as that switches off all Boot settings, and new mappers in utility classes, because they produce another contract. I also do not replace the converter list but add to it. Special cases of a single DTO belong as annotations on this DTO, not into the global configuration, where they affect everybody.'],
  ['t', 'Unknown fields in the request: ignore or refuse?', 'Ignoring is the default and follows the robustness principle: if the other side adds a field, nothing breaks. When reading foreign APIs this is the only sensible choice, otherwise any extension at the provider causes an outage for you. It also lets the server remove a field from its DTO while old clients go on sending it.\nFor input to my own API, refusing has the advantage that typos are noticed: "quantiy" would otherwise disappear silently and lead to a default value. That is valuable for internal APIs and configuration-like requests. The middle way is to ignore but protect important fields with @NotNull, so that a typo in a compulsory field leads to a 400 anyway. What matters is that the decision is documented.'],
  ['t', 'How do you represent an inheritance hierarchy in JSON?', 'With a discriminator: @JsonTypeInfo(use = Id.NAME, property = "type") on the interface and @JsonSubTypes with a logical name for each implementation. The JSON then contains "type":"card", and when reading Jackson selects the appropriate class. With a sealed interface and records, a switch over the result is checked for completeness by the compiler.\nImportant: do not use class names (Id.CLASS) or default typing for Object, because then the sender determines which class is created; numerous security holes were based on this. In addition, class names make every refactoring a breaking change. For unknown types one decides consciously: defaultImpl for tolerant clients, an error for input. In OpenAPI this corresponds to oneOf with a discriminator.'],
  ['t', 'When do you write your own HttpMessageConverter, and what do you have to pay attention to?', 'If a format is needed at many endpoints and the controllers should not know about it: CSV for all lists, a binary format for devices, a company-specific XML. You extend AbstractHttpMessageConverter, give the media types in the constructor, and implement supports, readInternal and writeInternal.\nPay attention to: the type, because List<Book> is only List for a simple converter, so a wrapper type or a GenericHttpMessageConverter is needed; the order, since with Accept: */* the first one wins; the character set; and the memory, so write to the output stream instead of building one huge string. Registration adds through configureMessageConverters and does not replace the list. For a single export, a method with produces = "text/csv" is simpler.'],
  ['t', 'How do you treat numbers, money and times in a JSON API?', 'Money never as double: BigDecimal in Java, and in the JSON as a decimal number or, safer for JavaScript clients, as a string or as an integer in cents, always with the currency. Large integers above 2^53, such as Snowflake ids, as strings, since JavaScript rounds them silently.\nPoints in time as Instant in ISO 8601 with Z; the client converts for display. Pure dates such as a birthday as LocalDate without a time, as otherwise they shift by a day in other zones. For future appointments at a place, one stores the local time plus the zone id, because rules may change. LocalDateTime without zone information does not belong in an interface. All of this is fixed once for all endpoints and covered by a JSON test.'],
  ['t', 'What is content negotiation good for in practice, and where are its limits?', 'One URL identifies a resource, and the client chooses the representation: JSON for the app, CSV for accounts, PDF for printing, or different versions of a media type. The controller remains the same, and converters supply the format. The server announces with Vary: Accept that caches have to store the variants separately.\nThe limits are practical. Nobody can paste an Accept header into a browser’s address bar, so for downloads a parameter (?format=csv) or a path of its own is often friendlier. Caches and CDNs handle Vary only moderately well. And each additional format is a contract that has to be tested. Most APIs therefore offer only JSON, plus problem+json for errors, and provide exports at their own endpoints.'],
  ['c', 'JSON writer', 'Write class `Json` with `static String write(Object o)` for `null`, `String`, numbers, `Boolean`, `List`, `Map<String, ?>` (in iteration order) and records (component order). Escape `"`, `\\` and line breaks (`\\n`) in strings. No spaces.', `import java.util.*;
class Json {
  static String write(Object o) { return "\\"" + o + "\\""; }
}`, `record Line(String sku, int qty) {}
record Order(long id, List<Line> lines, Boolean paid, String note) {}
checkEq("null", Json.write(null), "null");
checkEq("[1,2.5,true]", Json.write(List.of(1, 2.5, true)), "values");
checkEq("{\\"id\\":7,\\"lines\\":[{\\"sku\\":\\"A\\",\\"qty\\":2}],\\"paid\\":false,\\"note\\":null}",
  Json.write(new Order(7, List.of(new Line("A", 2)), false, null)), "record in a record");
checkEq("\\"a\\\\\\"b\\\\\\\\c\\\\nd\\"", Json.write("a\\"b\\\\c\\nd"), "escaping");
checkEq("{\\"b\\":1,\\"a\\":[]}", Json.write(new LinkedHashMap<>() {{ put("b", 1); put("a", List.of()); }}), "map keeps its order");`, `import java.util.*;
import java.lang.reflect.*;
import java.util.stream.*;
class Json {
  static String write(Object o) {
    if (o == null || o instanceof Number || o instanceof Boolean) return String.valueOf(o);
    if (o instanceof String s)
      return '"' + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n") + '"';
    if (o instanceof List<?> l) return l.stream().map(Json::write).collect(Collectors.joining(",", "[", "]"));
    if (o instanceof Map<?, ?> m)
      return m.entrySet().stream().map(e -> write(String.valueOf(e.getKey())) + ":" + write(e.getValue()))
          .collect(Collectors.joining(",", "{", "}"));
    if (o instanceof Record r) {
      Map<String, Object> m = new LinkedHashMap<>();
      for (RecordComponent c : r.getClass().getRecordComponents()) {
        try {
          Method a = c.getAccessor();
          a.setAccessible(true);
          m.put(c.getName(), a.invoke(r));
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
      }
      return write(m);
    }
    return write(o.toString());
  }
}`],
  ['c', 'Choose the converter', 'Write class `Converters` with `void add(String mediaType, Class<?> type)` and `String write(String accept, Class<?> returnType)`: the media type of the response or `"406"`. `accept` contains types with optional `;q=`, including `*/*` and `text/*`; `q=0` means “not wanted”. Highest q first, with equal q the order in the header; within a wildcard the order of registration. A converter is suitable if `type` is assignable from `returnType`.', `import java.util.*;
class Converters {
  private final List<String> types = new ArrayList<>();
  void add(String mediaType, Class<?> type) { types.add(mediaType); }
  String write(String accept, Class<?> returnType) { return types.get(0); }
}`, `Converters c = new Converters();
c.add("text/plain", String.class);
c.add("text/csv", List.class);
c.add("application/json", Object.class);
checkEq("text/plain", c.write("*/*", String.class), "a String goes to the String converter");
checkEq("application/json", c.write("*/*", Integer.class), "unsuitable ones are skipped");
checkEq("text/csv", c.write("*/*", ArrayList.class), "subtypes fit");
checkEq("application/json", c.write("text/csv;q=0.5, application/json", ArrayList.class), "q decides");
checkEq("text/csv", c.write("image/png, text/*;q=0.1", ArrayList.class), "half a wildcard");
checkEq("406", c.write("application/xml", Integer.class), "nobody can");
checkEq("406", c.write("application/json;q=0", Integer.class), "q=0 is a refusal");`, `import java.util.*;
class Converters {
  private record Conv(String media, Class<?> type) { }
  private record Want(String media, double q) { }
  private final List<Conv> list = new ArrayList<>();
  void add(String mediaType, Class<?> type) { list.add(new Conv(mediaType, type)); }
  String write(String accept, Class<?> returnType) {
    List<Want> wants = new ArrayList<>();
    for (String part : accept.split(",")) {
      String[] p = part.trim().split(";\\\\s*q=");
      double q = p.length > 1 ? Double.parseDouble(p[1]) : 1;
      if (q > 0) wants.add(new Want(p[0], q));
    }
    wants.sort(Comparator.comparingDouble(Want::q).reversed());       // stable: header order remains
    for (Want w : wants)
      for (Conv c : list)
        if (fits(w.media(), c.media()) && c.type().isAssignableFrom(returnType)) return c.media();
    return "406";
  }
  private static boolean fits(String wanted, String has) {
    return wanted.equals("*/*") || wanted.equals(has)
        || wanted.endsWith("/*") && has.startsWith(wanted.substring(0, wanted.length() - 1));
  }
}`],
  ['c', 'Names in snake_case', 'Write class `Names` with `static String snake(String camel)` (`unitPrice` → `unit_price`, `orderID2` → `order_id2`, `URLPath` → `url_path`) and `static Map<String, Object> rename(Map<String, Object> m)`, which renames all keys, also in nested maps and in lists, and keeps the order.', `import java.util.*;
class Names {
  static String snake(String camel) { return camel.replaceAll("([A-Z])", "_$1").toLowerCase(); }
  static Map<String, Object> rename(Map<String, Object> m) { return m; }
}`, `checkEq("unit_price", Names.snake("unitPrice"), "simple");
checkEq("id", Names.snake("id"), "nothing to do");
checkEq("order_id2", Names.snake("orderID2"), "abbreviation at the end");
checkEq("url_path", Names.snake("URLPath"), "abbreviation at the beginning");
Map<String, Object> inner = new LinkedHashMap<>(); inner.put("unitPrice", 3);
Map<String, Object> m = new LinkedHashMap<>();
m.put("orderLines", List.of(inner, 5)); m.put("shipTo", inner); m.put("a", "unitPrice");
checkEq("{order_lines=[{unit_price=3}, 5], ship_to={unit_price=3}, a=unitPrice}", Names.rename(m).toString(), "deep, values untouched");`, `import java.util.*;
class Names {
  static String snake(String camel) {
    return camel.replaceAll("([A-Z]+)([A-Z][a-z])", "$1_$2")      // URLPath -> URL_Path
        .replaceAll("([a-z0-9])([A-Z])", "$1_$2").toLowerCase();   // unitPrice -> unit_Price
  }
  static Map<String, Object> rename(Map<String, Object> m) {
    Map<String, Object> out = new LinkedHashMap<>();
    m.forEach((k, v) -> out.put(snake(k), value(v)));
    return out;
  }
  @SuppressWarnings("unchecked")
  private static Object value(Object v) {
    if (v instanceof Map<?, ?> m) return rename((Map<String, Object>) m);
    if (v instanceof List<?> l) return l.stream().map(Names::value).toList();
    return v;
  }
}`],
],

'responses-status': [
  ['m', 'What is the essential difference between 4xx and 5xx?', ['4xx: the client has to change something; 5xx: the server has a problem', '4xx is slower', '5xx may not have a body', 'There is none'], 0, 'This determines who acts and who is alerted.'],
  ['m', 'A new order was created. Which answer is the most precise?', ['200 with "ok"', '204', '201 with a Location header', '302'], 2, 'Location says where the new resource is.'],
  ['m', 'The user is signed in but may not use the admin area. Which status?', ['401', '403', '404 always', '400'], 1, 'Known, but without permission. 401 would mean: not signed in.'],
  ['m', 'What does 401 mean?', ['Not permitted', 'Not found', 'Payment required', 'Not authenticated'], 3, 'The name Unauthorized is misleading.'],
  ['m', 'A controller method returns `Optional.empty()`. What does the client get?', ['404', '200 with the body null', '204', '500'], 1, 'For 404 use ResponseEntity.of(optional) or an exception.'],
  ['m', 'Which short form gives “200 with a body or 404”?', ['ResponseEntity.of(optional)', 'ResponseEntity.ok(optional)', 'ResponseEntity.notFound()', 'optional.get()'], 0, 'Exactly for this case.'],
  ['m', 'The e-mail address is already registered. Which status fits best?', ['404', '500', '409', '401'], 2, 'The request contradicts the current state.'],
  ['m', 'An import takes ten minutes. How do you answer the POST?', ['200 after ten minutes', '204 at once', '503', '202 at once, with the address of the job in Location'], 3, 'The client asks for the state there.'],
  ['m', 'What must a 204 response not have?', ['Headers', 'A body', 'A date', 'An ETag'], 1, 'No Content is meant literally.'],
  ['m', 'Which header belongs to 429 and 503?', ['Retry-After', 'Location', 'Allow', 'Accept'], 0, 'It tells when a repetition makes sense.'],
  ['m', 'A POST fails with 502. Why should a client not simply repeat it?', ['502 is a client error', 'POST has no body', 'The server may have processed it already', 'It is forbidden by TCP'], 2, 'The second attempt could book twice.'],
  ['m', '`@ResponseStatus(CREATED)` stands on the method, and it returns `ResponseEntity.ok(x)`. Which status is sent?', ['201', '500', '204', '200'], 3, 'The ResponseEntity wins.'],
  ['m', 'How do you reliably prevent two accounts with the same e-mail address?', ['existsByEmail before saving', 'Unique index in the database, violation → 409', 'synchronized in the controller', '@Transactional on the controller'], 1, 'Only the constraint also applies to simultaneous requests on several instances.'],
  ['m', 'Your service calls a payment provider, which answers 401. What do you answer your customer?', ['502 or 503, and log the cause', '401', '403', '200'], 0, 'Your key is wrong; a 401 would sign the customer out.'],
  ['m', 'What does “DELETE is idempotent” mean?', ['The answer is always the same', 'It may be called only once', 'After several calls the state is the same as after one', 'It does not change anything'], 2, 'The second answer may be 204 or 404.'],
  ['m', 'Why is “always 200, error in the body” harmful?', ['The body becomes too large', 'JSON does not permit it', 'It is slower', 'Caches, load balancers and monitoring consider the error a success'], 3, 'They read only the status.'],
  ['m', 'The client sends `If-None-Match` with the current ETag. What does Spring answer if the ResponseEntity carries the same eTag?', ['200 with the body', '304 without a body', '412', '204'], 1, 'The client takes its stored copy.'],
  ['m', 'A stranger asks for an invoice of another customer. Why do many APIs answer 404?', ['A 403 would confirm that it exists', '403 is not allowed', '404 is quicker', 'Because of the cache'], 0, 'This prevents counting through ids.'],
  ['m', 'What is the current constant for 422 in Spring Framework 7?', ['UNPROCESSABLE_ENTITY', 'INVALID_CONTENT', 'UNPROCESSABLE_CONTENT', 'SEMANTIC_ERROR'], 2, 'Renamed to follow RFC 9110; the old name is deprecated.'],
  ['m', 'What is wrong with `throw new ResponseStatusException(NOT_FOUND)` in a service class?', ['It does not work there', 'It produces 500', 'It is a checked exception', 'The service thereby knows HTTP; a Kafka listener could not make use of it'], 3, 'Domain exceptions and one advice separate this.'],
  ['o', `import java.util.*;
import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/a") Optional<String> a() { return Optional.empty(); }
  @GetMapping("/b") ResponseEntity<String> b() { return ResponseEntity.of(Optional.empty()); }
  @GetMapping("/c") String c() { return null; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/a", "/b", "/c"})
      System.out.print(mvc.perform(get(u)).andReturn().getResponse().getStatus() + " ");
  }
}`, ['404 404 404 ', '200 404 200 ', '200 404 204 ', '404 404 200 '], 1, 'Only ResponseEntity.of translates “empty” into 404.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/a") @ResponseStatus(HttpStatus.CREATED) String a() { return "x"; }
  @GetMapping("/b") @ResponseStatus(HttpStatus.CREATED) ResponseEntity<String> b() { return ResponseEntity.accepted().body("x"); }
  @GetMapping("/c") ResponseEntity<Void> c() { return ResponseEntity.noContent().build(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/a", "/b", "/c"})
      System.out.print(mvc.perform(get(u)).andReturn().getResponse().getStatus() + " ");
  }
}`, ['201 201 204 ', '200 202 204 ', '201 202 204 ', '201 202 200 '], 2, 'The status in the ResponseEntity has priority over the annotation.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/e") ResponseEntity<String> e() {
    System.out.print("run ");
    return ResponseEntity.ok().eTag("v1").body("data");
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String tag : new String[] {"\\"v0\\"", "\\"v1\\""}) {
      var r = mvc.perform(get("/e").header("If-None-Match", tag)).andReturn().getResponse();
      System.out.println(r.getStatus() + "[" + r.getContentAsString() + "]");
    }
  }
}`, ['run 200[data]\nrun 304[]', 'run 200[data]\n304[]', 'run 200[data]\nrun 200[data]', 'run 304[]\nrun 200[data]'], 0, 'The body is saved, but the method still runs.', { lib: 'Spring MVC 7.1' }],
  ['o', `import java.net.URI;
import org.springframework.http.*;

public class Main {
  public static void main(String[] args) {
    var a = ResponseEntity.created(URI.create("/orders/7")).body("x");
    var b = ResponseEntity.notFound().build();
    System.out.println(a.getStatusCode() + " " + a.getHeaders().getLocation());
    System.out.println(b.getStatusCode().value() + " " + b.getBody() + " " + b.getStatusCode().is4xxClientError());
  }
}`, ['201 CREATED null\n404 null true', '200 OK /orders/7\n404 null true', '201 CREATED /orders/7\n404 null false', '201 CREATED /orders/7\n404 null true'], 3, 'A ResponseEntity is an ordinary object and can be tested without a web server.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.*;

public class Main {
  public static void main(String[] args) {
    System.out.println(HttpStatus.resolve(499));
    System.out.println(HttpStatusCode.valueOf(499).is4xxClientError());
    System.out.println(HttpStatus.CONFLICT.value() + " " + HttpStatus.CONFLICT.getReasonPhrase());
  }
}`, ['499\ntrue\n409 CONFLICT', 'null\ntrue\n409 Conflict', 'null\nfalse\n409 Conflict', '400 BAD_REQUEST\ntrue\n409 Conflict'], 1, 'Unknown codes have no constant, but their class is recognisable by the first digit.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@ResponseStatus(HttpStatus.GONE)
class Expired extends RuntimeException { }

@RestController
class C {
  @GetMapping("/a") String a() { throw new Expired(); }
  @GetMapping("/b") String b() { throw new ResponseStatusException(HttpStatus.CONFLICT, "taken"); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/a", "/b"}) {
      var r = mvc.perform(get(u)).andReturn().getResponse();
      System.out.print(r.getStatus() + " " + r.getErrorMessage() + " | ");
    }
  }
}`, ['500 null | 409 taken | ', '410 Gone | 409 taken | ', '410 null | 409 taken | ', '410 null | 409 null | '], 2, 'Both are evaluated by the ResponseStatusExceptionResolver.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @PostMapping("/a") void a() { }
  @GetMapping("/a") String b(@RequestParam int n) { return "" + 6 / n; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    System.out.print(mvc.perform(post("/a")).andReturn().getResponse().getStatus() + " ");
    System.out.print(mvc.perform(get("/a")).andReturn().getResponse().getStatus() + " ");
    try { System.out.println(mvc.perform(get("/a?n=0")).andReturn().getResponse().getStatus()); }
    catch (jakarta.servlet.ServletException e) { System.out.println(e.getCause().getClass().getSimpleName()); }
  }
}`, ['200 400 ArithmeticException', '204 400 500', '200 200 ArithmeticException', '204 404 ArithmeticException'], 0, 'void means 200. MockMvc passes unhandled exceptions on; a real container makes a 500 of them.', { lib: 'Spring MVC 7.1' }],
  ['o', `int[] codes = {200, 204, 304, 404, 429, 500, 503};
var by = new TreeMap<Integer, Integer>();
for (int c : codes) by.merge(c / 100, 1, Integer::sum);
System.out.println(by);`, ['{200=2, 300=1, 400=2, 500=2}', '{2=2, 4=2, 5=2}', '{5=2, 4=2, 3=1, 2=2}', '{2=2, 3=1, 4=2, 5=2}'], 3, 'The first digit is the class.'],
  ['o', `Set<String> idempotent = Set.of("GET", "PUT", "DELETE");
BiPredicate<String, Integer> retry = (m, s) -> s == 429 || s == 503 || idempotent.contains(m) && (s == 502 || s == 504);
System.out.println(retry.test("POST", 503) + " " + retry.test("POST", 504) + " " + retry.test("PUT", 504) + " " + retry.test("GET", 404));`, ['false false true false', 'true false true false', 'true true true false', 'true false true true'], 1, '503 was refused before processing; with 504 this is unknown.'],
  ['o', `long wait = 0;
for (int attempt = 1; attempt <= 4; attempt++) wait += 100L << (attempt - 1);
System.out.println(wait);`, ['400', '1000', '1500', '1600'], 2, '100 + 200 + 400 + 800.'],
  ['o', `Map<String, String> users = new java.util.concurrent.ConcurrentHashMap<>();
for (String name : List.of("ann", "bob"))
  System.out.print((users.putIfAbsent("a@x.de", name) == null ? 201 : 409) + " ");
System.out.println(users);`, ['201 409 {a@x.de=ann}', '201 201 {a@x.de=bob}', '409 409 {}', '201 409 {a@x.de=bob}'], 0, 'Checking and inserting in one atomic step: like the unique index in the database.'],
  ['o', `sealed interface R permits Ok, Missing { }
record Ok(String v) implements R { }
record Missing() implements R { }

public class Main {
  static int status(R r) {
    return switch (r) { case Ok o -> 200; case Missing m -> 404; };
  }
  public static void main(String[] args) {
    System.out.println(status(new Ok(null)) + " " + status(new Missing()));
  }
}`, ['404 404', 'Compiler error: default is missing', 'NullPointerException', '200 404'], 3, 'With a sealed type the switch is complete without default; the content of Ok does not matter.'],
  ['t', 'How do you choose between 400, 409 and 422?', '400 Bad Request: the server cannot read the request or convert its parts: syntax errors in the JSON, text instead of a number, missing compulsory parameters. 422 Unprocessable Content: everything is readable, but the content breaks a rule, for example end before start or an amount of zero. 409 Conflict: the content is sensible, but it contradicts the current state of the resource: already paid, name taken, version out of date.\nPractical significance: with 400 and 422 the client corrects the input, with 409 it loads the current state and decides again. Many APIs combine 400 and 422, as Spring’s validation does, and that is fine as long as it is the same everywhere and the body names the wrong fields. 409 should be separate, as the reaction differs.'],
  ['t', '401, 403 or 404: how do you decide when access is refused?', '401 means that the request is not authenticated: no token, expired, invalid. The client should sign in or renew the token and repeat the request; the response contains WWW-Authenticate. 403 means that the identity is known but the permission is missing; repeating does not help.\n404 instead of 403 is used when the mere existence of the resource is confidential. If an API answers a foreign invoice number with 403 and a non-existent one with 404, an attacker can find out by counting which numbers exist. For data of other customers I therefore return 404, simply by including the owner in the query: findByIdAndOwner. For functions such as an admin area, 403 is better since it explains the problem.'],
  ['t', 'When do you use `ResponseEntity` and when not?', 'A controller that always returns the same status needs none: the plain type Order gives 200, and @ResponseStatus(CREATED) or NO_CONTENT sets a fixed one. This is readable, the type appears in the OpenAPI documentation, and a unit test simply checks the object.\nResponseEntity is worthwhile when the status or headers depend on the result: 201 with Location, ETag and Cache-Control, 200 or 404 through ResponseEntity.of. I avoid ResponseEntity<?> with various bodies for errors; that scatters error handling over all methods and loses type information. Errors are thrown as domain exceptions and translated by a @RestControllerAdvice into ProblemDetail, so the controller describes only the good case.'],
  ['t', 'What should the response to a POST that creates something look like?', '201 Created with a Location header containing the URL of the new resource, and usually the created object in the body, so that the client gets the id and the values set by the server without a second call. The URL is built with ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}"), which respects host and, with correct proxy configuration, X-Forwarded headers.\nIf processing takes longer, 202 Accepted with the address of a job resource where the client asks for progress. If the request contradicts the state, 409. And because POST is not idempotent, one should think of repetition: if a client sends an Idempotency-Key, the server stores the result under this key and returns the same answer with the second attempt instead of creating a second order.'],
  ['t', 'Which errors may a client repeat automatically, and how?', 'Never with other 4xx codes, as the same request leads to the same error; exceptions are 429 and 408. With 429 and 503 the server refused before processing, so any method may be repeated, after the time in Retry-After. With 502, 504 and connection failures it is unknown whether the work was done: only idempotent methods (GET, PUT, DELETE) may be repeated, POST only with an idempotency key.\nHow: with exponentially growing pauses plus a random share (jitter), so that not all clients come back at once; with a small maximum number, two or three; with an overall time limit. And only at one level in the call chain, as otherwise the attempts multiply: three levels with three attempts each make 27 calls on the weakest service.'],
  ['t', 'Why is “first check with existsBy, then save” not sufficient for uniqueness?', 'Between the check and the insertion there is a gap. Two requests that arrive at the same time both see that the address is free, and both save. This is a race condition of the check-then-act type. @Transactional does not prevent it under the usual isolation level, and synchronized only applies within one JVM, not across several instances.\nReliable is only a unique index in the database. The second insert then fails with a constraint violation, which Spring translates into DataIntegrityViolationException, and an exception handler makes a 409 of it. The check beforehand may stay to give a friendly message in the normal case. In the same way, stock is reduced with UPDATE … WHERE stock >= n and the number of changed rows is evaluated.'],
  ['t', 'Another service that you call fails. What do you answer to your own caller?', 'First the question whether you need the service at all: perhaps a cached value, a default or a reduced answer is possible, then 200. If not, the error is on the server side from the caller’s point of view: 502 Bad Gateway if the other side gave an invalid answer, 504 if it did not answer in time, 503 with Retry-After if you refuse because of an open circuit breaker.\nWhat you must not do is pass on the foreign status. A 401 from the provider means that your own key has expired; the customer’s app would sign the customer out. A 404 from there may be a configuration error on your side. So translate: evaluate the foreign error, log it with a correlation id, throw your own exception, and answer with your own code.'],
  ['t', 'Should the service layer return sealed result types or throw exceptions?', 'Both keep HTTP out of the service. A sealed type such as Booking with Booked, SoldOut and UnknownShow makes the outcomes visible in the signature; the controller translates with a switch, and if a further case is added, every place that has not handled it no longer compiles. This is suitable for expected outcomes that the caller has to decide about.\nExceptions are suitable for terminations that only have to be translated at the very top, such as OrderNotFound in twenty methods. They save passing results through several levels and cause a transaction rollback automatically, which a returned value does not. In practice I mix them: exceptions plus @RestControllerAdvice as the rule, result types for central domain processes with several equally valid outcomes.'],
  ['t', 'What harm does an API do that answers everything with status 200?', 'All the infrastructure between client and server reads only the status. Caches store the error message and deliver it to others. Load balancers and health checks keep a broken instance in rotation. Monitoring shows no errors, so alarms do not go off and error budgets are meaningless. Circuit breakers and retry libraries do not react, because they see a success.\nAdded to this is the effort on the client side: every consumer has to know the private format and check after each call whether success is true; generated clients and response.ok are useless. The correct way is a status according to RFC 9110 for the machine and a standardised body, ProblemDetail in application/problem+json, for the details. One exception is GraphQL, which deliberately defines this otherwise.'],
  ['t', 'What does idempotent mean, and which methods are?', 'An operation is idempotent if carrying it out several times leaves the server in the same state as carrying it out once. GET, HEAD, OPTIONS, PUT and DELETE are defined like this; POST and PATCH are not necessarily. The definition concerns the state, not the answer: the second DELETE may return 404 and is still idempotent. Safe is stronger: it changes nothing at all, as with GET.\nThe benefit is in repetition. In a network it is often unclear whether a request arrived; idempotent requests may simply be sent again. For this to be true the implementation must keep to it: a PUT that increases a counter or sends a mail each time breaks the promise. POST is made repeatable with an Idempotency-Key that the server stores together with the result.'],
  ['c', 'Decide about repeating', 'Write class `Retry` with constructor `Retry(int maxTries)` and `int call(String method, Map<String, String> headers, IntSupplier server)`: calls until a final status comes or `maxTries` is reached, and returns the last status. 429 and 503: every method. 502, 504: only GET, HEAD, PUT, DELETE, or any method if `headers` contains `Idempotency-Key`. `List<Integer> waits()` returns the waiting times in ms: 100, 200, 400 … (do not sleep).', `import java.util.*;
import java.util.function.*;
class Retry {
  Retry(int maxTries) {}
  int call(String method, Map<String, String> headers, IntSupplier server) { return server.getAsInt(); }
  List<Integer> waits() { return List.of(); }
}`, `class Script {
  static IntSupplier of(Integer... codes) { var it = List.of(codes).iterator(); return it::next; }
}
Retry r = new Retry(4);
checkEq(200, r.call("GET", Map.of(), Script.of(502, 504, 200)), "idempotent");
checkEq("[100, 200]", r.waits().toString(), "doubling");
checkEq(502, new Retry(4).call("POST", Map.of(), Script.of(502, 201)), "POST is not repeated");
checkEq(201, new Retry(4).call("POST", Map.of("Idempotency-Key", "k"), Script.of(502, 201)), "with a key it is");
checkEq(201, new Retry(4).call("POST", Map.of(), Script.of(503, 429, 201)), "refused before processing");
checkEq(404, new Retry(4).call("GET", Map.of(), Script.of(404, 200)), "final");
checkEq(503, new Retry(2).call("GET", Map.of(), Script.of(503, 503, 200)), "maximum");
checkEq(500, new Retry(3).call("GET", Map.of(), Script.of(500, 200)), "a bug is not repeated");`, `import java.util.*;
import java.util.function.*;
class Retry {
  private static final Set<String> IDEMPOTENT = Set.of("GET", "HEAD", "PUT", "DELETE");
  private final int maxTries;
  private final List<Integer> waits = new ArrayList<>();
  Retry(int maxTries) { this.maxTries = maxTries; }
  int call(String method, Map<String, String> headers, IntSupplier server) {
    boolean safeToRepeat = IDEMPOTENT.contains(method) || headers.containsKey("Idempotency-Key");
    for (int attempt = 1; ; attempt++) {
      int s = server.getAsInt();
      boolean again = s == 429 || s == 503 || safeToRepeat && (s == 502 || s == 504);
      if (!again || attempt == maxTries) return s;
      waits.add(100 << (attempt - 1));
    }
  }
  List<Integer> waits() { return waits; }
}`],
  ['c', 'An order and its states', 'Write class `OrderApi` with `int post(String path)` and `int delete(String path)`, which return status codes. `POST /orders` → 201 (ids 1, 2, …). `POST /orders/{id}/payment` → 200, already paid 409. `POST /orders/{id}/shipment` → 200 only if paid and not yet shipped, otherwise 409. `DELETE /orders/{id}` → 204, shipped 409; also 204 if the order has already been deleted, but 404 if the id never existed. Operations on missing or deleted orders: 404. Other paths: 404; id not a number: 400.', `import java.util.*;
class OrderApi {
  int post(String path) { return 200; }
  int delete(String path) { return 200; }
}`, `OrderApi a = new OrderApi();
checkEq(201, a.post("/orders"), "create 1");
checkEq(201, a.post("/orders"), "create 2");
checkEq(409, a.post("/orders/1/shipment"), "not yet paid");
checkEq(200, a.post("/orders/1/payment"), "pay");
checkEq(409, a.post("/orders/1/payment"), "pay twice");
checkEq(200, a.post("/orders/1/shipment"), "ship");
checkEq(409, a.post("/orders/1/shipment"), "ship twice");
checkEq(409, a.delete("/orders/1"), "shipped");
checkEq(204, a.delete("/orders/2"), "delete");
checkEq(204, a.delete("/orders/2"), "delete twice");
checkEq(404, a.post("/orders/2/payment"), "deleted");
checkEq(404, a.delete("/orders/3"), "never existed");
checkEq(400, a.post("/orders/x/payment"), "id not a number");
checkEq(404, a.post("/orders/1/refund"), "unknown action");
checkEq(404, a.post("/users"), "unknown path");`, `import java.util.*;
class OrderApi {
  private enum State { NEW, PAID, SHIPPED, DELETED }
  private final List<State> orders = new ArrayList<>();      // id 1 is at index 0
  int post(String path) {
    if (path.equals("/orders")) { orders.add(State.NEW); return 201; }
    String[] p = path.split("/");
    if (p.length != 4 || !p[1].equals("orders") || !Set.of("payment", "shipment").contains(p[3])) return 404;
    int i = index(p[2]);
    if (i == -2) return 400;
    if (i < 0 || orders.get(i) == State.DELETED) return 404;
    State needed = p[3].equals("payment") ? State.NEW : State.PAID;
    if (orders.get(i) != needed) return 409;
    orders.set(i, p[3].equals("payment") ? State.PAID : State.SHIPPED);
    return 200;
  }
  int delete(String path) {
    String[] p = path.split("/");
    if (p.length != 3 || !p[1].equals("orders")) return 404;
    int i = index(p[2]);
    if (i == -2) return 400;
    if (i < 0) return 404;
    if (orders.get(i) == State.SHIPPED) return 409;
    orders.set(i, State.DELETED);
    return 204;
  }
  // -2: not a number, -1: does not exist
  private int index(String id) {
    try {
      int n = Integer.parseInt(id);
      return n >= 1 && n <= orders.size() ? n - 1 : -1;
    } catch (NumberFormatException e) { return -2; }
  }
}`],
  ['c', 'Conditional GET', 'Write class `Doc` with constructor `Doc(String body)`, `Reply get(String ifNoneMatch)` and `Reply put(String ifMatch, String body)`. `record Reply(int status, String etag, String body)` is given. The ETag is `"v1"`, `"v2"` … (with quotation marks) and increases with each change. GET: 304 with a `null` body if the tag fits or is `*`; `ifNoneMatch` may contain several tags separated by `, `. PUT: without `ifMatch` 428, with an old tag 412, otherwise 204; unchanged contents do not increase the version.', `record Reply(int status, String etag, String body) { }
class Doc {
  private String body;
  Doc(String body) { this.body = body; }
  Reply get(String ifNoneMatch) { return new Reply(200, null, body); }
  Reply put(String ifMatch, String body) { this.body = body; return new Reply(200, null, body); }
}`, `Doc d = new Doc("a");
String v1 = "\\"v1\\"", v2 = "\\"v2\\"";
checkEq(new Reply(200, v1, "a"), d.get(null), "first time");
checkEq(new Reply(304, v1, null), d.get(v1), "unchanged");
checkEq(new Reply(304, v1, null), d.get("\\"x\\", " + v1), "several tags");
checkEq(new Reply(304, v1, null), d.get("*"), "star");
checkEq(428, d.put(null, "b").status(), "a condition is required");
checkEq(new Reply(204, v2, null), d.put(v1, "b"), "changed");
checkEq(412, d.put(v1, "c").status(), "someone was faster");
checkEq(new Reply(200, v2, "b"), d.get(v1), "new contents");
checkEq(new Reply(204, v2, null), d.put(v2, "b"), "same contents, same version");`, `import java.util.*;
record Reply(int status, String etag, String body) { }
class Doc {
  private String body;
  private int version = 1;
  Doc(String body) { this.body = body; }
  private String tag() { return "\\"v" + version + "\\""; }
  Reply get(String ifNoneMatch) {
    boolean same = ifNoneMatch != null
        && (ifNoneMatch.equals("*") || Arrays.asList(ifNoneMatch.split(",\\\\s*")).contains(tag()));
    return same ? new Reply(304, tag(), null) : new Reply(200, tag(), body);
  }
  Reply put(String ifMatch, String body) {
    if (ifMatch == null) return new Reply(428, tag(), null);
    if (!ifMatch.equals(tag())) return new Reply(412, tag(), null);
    if (!body.equals(this.body)) { this.body = body; version++; }
    return new Reply(204, tag(), null);
  }
}`],
],

'dtos-mapping': [
  ['m', 'What is the most important reason for separating DTO and entity?', ['They have different reasons to change', 'Records are faster', 'JPA demands it', 'JSON cannot show classes'], 0, 'The database on one side, the contract with clients on the other.'],
  ['m', 'A request is bound directly to the entity, and the client sends "role":"ADMIN". What is this attack called?', ['SQL injection', 'Cross-site scripting', 'Mass assignment', 'Replay'], 2, 'Every field of the entity can be set from outside.'],
  ['m', 'Why can a JPA entity not be a record?', ['Records have no fields', 'Hibernate needs a no-argument constructor, changeable fields and proxies', 'Records cannot have annotations', 'Records are not serializable'], 1, 'Records are final and immutable.'],
  ['m', 'When does MapStruct generate the mapping code?', ['At the first call', 'At start-up with reflection', 'When deploying', 'During compilation'], 3, 'An annotation processor writes ordinary Java source.'],
  ['m', 'What does `unmappedTargetPolicy = ReportingPolicy.ERROR` do?', ['Ignores null', 'Stops the build if a target field has no source', 'Throws at run time', 'Logs all mappings'], 1, 'The default is only a warning.'],
  ['m', 'Which dependency direction is right?', ['The DTO knows the entity', 'The entity knows the DTO', 'Both know each other', 'The repository knows the controller'], 0, 'The domain must not depend on the API.'],
  ['m', 'What distinguishes `CustomerRow` from `CustomerView`?', ['The row is an entity', 'Nothing', 'The row contains only what a list needs', 'The row is mutable'], 2, 'One shape per purpose saves columns and bandwidth.'],
  ['m', 'What is the problem with `BeanUtils.copyProperties`?', ['It does not compile', 'It only copies lists', 'It needs MapStruct', 'A renamed field is silently not copied'], 3, 'Mapping by name at run time, without help from the compiler.'],
  ['m', 'Which states must a PATCH field distinguish?', ['true and false', 'Not mentioned, set to null, set to a value', 'Old and new', 'Valid and invalid'], 1, 'Otherwise one cannot delete a value or cannot leave it alone.'],
  ['m', 'What does `@MappingTarget` mean on a MapStruct parameter?', ['An existing object is updated instead of creating a new one', 'The parameter is ignored', 'The target is a list', 'The method is static'], 0, 'Used for updates and PATCH.'],
  ['m', 'What does `spring.jpa.open-in-view=false` bring to light?', ['Slow controllers', 'Wrong JSON', 'Lazy relations that are only loaded when the JSON is written', 'Missing DTOs in OpenAPI'], 2, 'They then fail immediately instead of causing hidden queries.'],
  ['m', 'How do you obtain a Spring bean from a MapStruct mapper?', ['@Autowired on the interface', 'Mappers.getMapper(…) only', '@Bean in the entity', '@Mapper(componentModel = "spring")'], 3, 'The generated class then carries @Component.'],
  ['m', 'What is the leanest way to show a list with three columns?', ['Load entities and map them', 'A projection: the query returns the records directly', 'Native JSON in the database', 'ModelMapper'], 1, 'No managed entities, only the necessary columns.'],
  ['m', 'What is a value object in contrast to a DTO?', ['It has rules and is defined by its value', 'It has an id', 'It is always mutable', 'It is the same'], 0, 'Money or ISBN, for example; a DTO only transports.'],
  ['m', 'A MapStruct interface contains `default String clean(String s)`. Which fields does it affect?', ['None', 'Only those with @Mapping', 'All String to String mappings of this mapper', 'Only the first one'], 2, 'It fits by type; @Named limits it.'],
  ['m', 'Which field does NOT belong in `CreateCustomer`?', ['name', 'email', 'password', 'id'], 3, 'The server assigns it.'],
  ['m', 'What happens in MapStruct with `source = "address.city"` if `address` is null?', ['NullPointerException', 'The target becomes null', 'An empty string', 'The build breaks'], 1, 'The generated code checks every step.'],
  ['m', 'Where do you best map if relations are loaded lazily?', ['In the service, inside the transaction', 'In the filter', 'In the client', 'In the HttpMessageConverter'], 0, 'There the session is still open.'],
  ['m', 'What speaks against a shared DTO library for client and server?', ['Java does not permit it', 'It is slower', 'It ties the releases of both together', 'Records cannot be shared'], 2, 'Better generate clients from the OpenAPI description.'],
  ['m', 'A new component is added to the record `OrderView`. What happens with hand-written mapping?', ['It remains null', 'An exception at run time', 'Nothing', 'The constructor call no longer compiles'], 3, 'That is the advantage of the canonical constructor.'],
  ['o', `import tools.jackson.databind.json.JsonMapper;

class User {
  public String name;
  public String role = "USER";
}
record Register(String name) {
  User toUser() { var u = new User(); u.name = name; return u; }
}

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    String body = "{\\"name\\":\\"eve\\",\\"role\\":\\"ADMIN\\"}";
    System.out.println(json.readValue(body, User.class).role + " " + json.readValue(body, Register.class).toUser().role);
  }
}`, ['ADMIN USER', 'ADMIN ADMIN', 'USER USER', 'An exception because of role'], 0, 'The record does not know role, so it cannot be set.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

class Person {
  private final String first = "Ann", last = "Lee";
  public String getFirst() { return first; }
  public String getLast() { return last; }
}
record PersonDto(String first, String lastName) { }

@Mapper
interface PersonMapper { PersonDto toDto(Person p); }

public class Main {
  public static void main(String[] args) {
    System.out.println(Mappers.getMapper(PersonMapper.class).toDto(new Person()));
  }
}`, ['PersonDto[first=Ann, lastName=Lee]', 'A compiler error', 'PersonDto[first=Ann, lastName=null]', 'PersonDto[first=null, lastName=null]'], 2, 'No source for lastName: only a warning by default.', { lib: 'MapStruct 1.6' }],
  ['o', `import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

record In(String name, String mail) { }
record Out(String name, String mail) { }

@Mapper
interface M {
  Out map(In in);
  default String shout(String s) { return s == null ? "-" : s.toUpperCase(); }
}

public class Main {
  public static void main(String[] args) {
    System.out.println(Mappers.getMapper(M.class).map(new In("ann", null)));
  }
}`, ['Out[name=ann, mail=null]', 'Out[name=ANN, mail=-]', 'Out[name=ANN, mail=null]', 'Out[name=ann, mail=-]'], 1, 'The helper fits every String → String, so it is used everywhere, for null too.', { lib: 'MapStruct 1.6' }],
  ['o', `import java.util.*;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

enum A { OPEN, PAID }
enum B { PAID, OPEN, LOST }
record Text(String n) { }
record Num(Integer n) { }

@Mapper
interface M {
  B map(A a);
  List<B> all(List<A> list);
  Num number(Text t);
}

public class Main {
  public static void main(String[] args) {
    M m = Mappers.getMapper(M.class);
    System.out.println(m.map(A.OPEN) + " " + m.all(List.of(A.PAID)) + " " + m.all(null) + " " + (m.number(new Text("41")).n() + 1));
  }
}`, ['PAID [OPEN] [] 42', 'OPEN [PAID] [] 42', 'OPEN [PAID] null 411', 'OPEN [PAID] null 42'], 3, 'Enums by name, lists element by element, null stays null, text becomes a number.', { lib: 'MapStruct 1.6' }],
  ['o', `import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

class Car {
  private String color = "red"; private Integer seats = 5;
  public String getColor() { return color; }   public void setColor(String c) { color = c; }
  public Integer getSeats() { return seats; }  public void setSeats(Integer s) { seats = s; }
}
record Patch(String color, Integer seats) { }

@Mapper
interface M {
  void full(Patch p, @MappingTarget Car c);
  @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
  void partial(Patch p, @MappingTarget Car c);
}

public class Main {
  public static void main(String[] args) {
    M m = Mappers.getMapper(M.class);
    Car a = new Car(), b = new Car();
    m.partial(new Patch("blue", null), a);
    m.full(new Patch("blue", null), b);
    System.out.println(a.getColor() + a.getSeats() + " " + b.getColor() + b.getSeats());
  }
}`, ['blue5 bluenull', 'blue5 blue5', 'bluenull bluenull', 'red5 bluenull'], 0, 'By default null overwrites; with IGNORE it means “leave it”.', { lib: 'MapStruct 1.6' }],
  ['o', `import java.util.*;

class Entity {
  String name = "old";
  final List<String> tags = new ArrayList<>(List.of("a"));
}
record View(String name, List<String> tags) {
  static View from(Entity e) { return new View(e.name, e.tags); }
}

public class Main {
  public static void main(String[] args) {
    Entity e = new Entity();
    View v = View.from(e);
    e.name = "new";
    e.tags.add("b");
    System.out.println(v);
  }
}`, ['View[name=old, tags=[a]]', 'View[name=new, tags=[a, b]]', 'View[name=old, tags=[a, b]]', 'View[name=new, tags=[a]]'], 2, 'The list was passed on, not copied. List.copyOf makes a real snapshot.'],
  ['o', `Map<String, Object> patch = new HashMap<>();
patch.put("phone", null);
Map<String, Object> row = new TreeMap<>(Map.of("name", "Ann", "phone", "0228"));
for (String f : List.of("name", "phone"))
  if (patch.containsKey(f)) row.put(f, patch.get(f));
System.out.println(row);`, ['{name=Ann, phone=0228}', '{name=Ann, phone=null}', '{name=null, phone=null}', '{phone=null}'], 1, 'containsKey distinguishes “null” from “not mentioned”; get would not.'],
  ['o', `record Create(String email) {
  Create { email = email == null ? null : email.strip().toLowerCase(); }
}

public class Main {
  public static void main(String[] args) {
    System.out.println(new Create(" Ann@X.de ").equals(new Create("ann@x.de")));
    System.out.println(new Create(null));
  }
}`, ['false\nCreate[email=null]', 'true\nNullPointerException', 'false\nCreate[email=]', 'true\nCreate[email=null]'], 3, 'The compact constructor is the suitable place for small normalisations.'],
  ['o', `record Order(int id, String customer, double total) { }
record Row(int id, double total) { static Row from(Order o) { return new Row(o.id(), o.total()); } }

public class Main {
  public static void main(String[] args) {
    var rows = java.util.stream.Stream.of(new Order(1, "Ann", 5), new Order(2, "Bob", 7)).map(Row::from).toList();
    System.out.println(rows);
  }
}`, ['[Row[id=1, total=5.0], Row[id=2, total=7.0]]', '[Order[id=1, customer=Ann, total=5.0], Order[id=2, customer=Bob, total=7.0]]', '[Row[id=1, total=5], Row[id=2, total=7]]', '[1, 2]'], 0, 'A static from method is all that a mapper has to be.'],
  ['o', `class Src { public String getFirstName() { return "Ann"; } public int getAge() { return 30; } }
class Dst { String firstname; int age; public void setFirstname(String s) { firstname = s; } public void setAge(int a) { age = a; } }

public class Main {
  public static void main(String[] args) throws Exception {
    Src s = new Src(); Dst d = new Dst();
    for (var g : Src.class.getMethods()) {
      if (!g.getName().startsWith("get") || g.getName().equals("getClass")) continue;
      try { Dst.class.getMethod("s" + g.getName().substring(1), g.getReturnType()).invoke(d, g.invoke(s)); }
      catch (NoSuchMethodException e) { /* ignored, as many libraries do */ }
    }
    System.out.println(d.firstname + " " + d.age);
  }
}`, ['Ann 30', 'Ann 0', 'null 30', 'null 0'], 2, 'firstName is not firstname: a reflection mapper loses the value without a word.'],
  ['o', `import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    JsonNode n = json.readTree("{\\"a\\":null,\\"b\\":\\"x\\"}");
    System.out.println(n.has("a") + " " + n.hasNonNull("a") + " " + n.has("c") + " " + n.hasNonNull("b"));
  }
}`, ['false false false true', 'true true false true', 'true false true true', 'true false false true'], 3, 'has tells whether the field was mentioned at all: exactly what PATCH needs.', { lib: 'Jackson 3.1 (Spring Boot 4.2)' }],
  ['o', `record Address(String city) { }
record Customer(String name, Address address) { }

public class Main {
  static String city(Customer c) {
    return java.util.Optional.ofNullable(c).map(Customer::address).map(Address::city).orElse("-");
  }
  public static void main(String[] args) {
    System.out.println(city(new Customer("Ann", new Address("Bonn"))) + " " + city(new Customer("Bob", null)) + " " + city(null));
  }
}`, ['Bonn null null', 'Bonn - -', 'Bonn - NullPointerException', 'Bonn NullPointerException'], 1, 'Flattening a nested path has to handle null at every step.'],
  ['t', 'Why use DTOs if they have almost the same fields as the entity?', 'Because the two have different reasons to change. The entity follows the database schema, the DTO the contract with the clients. If they are one class, every new column becomes public, every renaming of a column breaks clients, and it is not visible in the code review that the API is changing.\nThere are technical reasons as well: while serializing entities, lazy relations trigger queries or exceptions, and bidirectional ones lead to recursion. On input, binding to the entity allows mass assignment, that is, setting role or id. And finally different purposes need different shapes: creating without an id, a list with three columns, details with nested objects. The price is one line of mapping per field, checked by the compiler.'],
  ['t', 'What is mass assignment, and how do you prevent it?', 'Frameworks fill objects from requests automatically. If the target object is the entity, the client can set every field, including those that do not appear in the form: role, balance, id, verified. The best-known case is GitHub in 2012, where someone was able to add their key to another organisation through such a hole in Rails.\nThe safe way is a request type of its own which contains only the permitted fields, such as record Register(String name, String email, String password). Unknown fields in the JSON are ignored or refused. Values such as the role are set by the server from its own logic, the owner from the security context and never from the body. A black list on the entity (@JsonIgnore on role) is fragile, since the next new field will be forgotten.'],
  ['t', 'How does MapStruct work, and which settings do you consider compulsory?', 'MapStruct is an annotation processor. For an interface with @Mapper it generates an implementing class at compile time that uses ordinary getters, setters and constructors. There is no reflection, so it is as quick as hand-written code, and you can read and debug it in the generated sources. Same names are mapped automatically; @Mapping describes renaming, nested paths, formats and constants.\nCompulsory for me: unmappedTargetPolicy = ERROR, as otherwise a forgotten field only gives a warning and is null at run time; componentModel = "spring" with constructor injection; and both centrally in a @MapperConfig or as a compiler argument. Helper methods get @Named so that they are not applied to all fields of the same type. And with Lombok the order of the processors must be right.'],
  ['t', 'When do you map by hand and when with a tool?', 'By hand if there are few types, if shapes differ considerably, or if logic is involved: a static from method in the record. It is understandable for everybody, the compiler reports a missing component, and no tool has to be maintained. For most services this is sufficient.\nMapStruct pays off with many types with many equal fields, and for updating existing objects with @MappingTarget. If more and more expressions and qualifiers are needed, the advantage is gone. I avoid mappers that work with reflection at run time, such as ModelMapper or BeanUtils.copyProperties: renaming a field leads to silent nulls, the IDE finds no usages, and the errors only appear in production. The deciding question is always: will a forgotten field be noticed during the build?'],
  ['t', 'How do you implement PATCH correctly?', 'The difficulty is that a field can have three states: it is not mentioned (do not touch), it is null (delete), or it has a value (set). An ordinary DTO maps the first two to null. Solutions: read the body as JsonNode or Map and ask has(name); use a wrapper type such as JsonNullable; or implement JSON Merge Patch (RFC 7396), which defines exactly this semantics, with the media type application/merge-patch+json.\nAfterwards apply it to the loaded entity, only for the permitted fields, and validate the **result**, as a partial document alone cannot be judged. Against lost updates, use a version with If-Match. If clients always have the whole object anyway, PUT is simpler. If null should simply mean “unchanged”, MapStruct with IGNORE is enough, but then nothing can be deleted; document that.'],
  ['t', 'In which layer do you map entities to DTOs?', 'I do it in the service, inside the transaction. There the persistence context is open, so lazy relations can still be loaded deliberately, and no managed entity leaves the layer. The controller only receives finished records. With open-in-view=false a relation that was forgotten is noticed at once through a LazyInitializationException instead of causing hidden queries in production.\nThe alternative is mapping in the controller: the service returns domain objects and is independent of the representation. This is cleaner in theory but requires everything to be fully loaded. In a hexagonal architecture there are additional types: web DTO, domain object, persistence entity, with a mapper at each border. This makes sense with a real domain with rules; with simple CRUD it is only typing work.'],
  ['t', 'What is the difference between an entity, a value object and a DTO?', 'An entity has an identity that lasts over time: customer 7 remains customer 7, even if name and address change. Equality is based on the id. A value object is defined solely by its values: Money(19.90, EUR) equals any other with the same values; it is immutable and has rules, for example no mixing of currencies.\nA DTO is neither: it is a container for transport across a border, without behaviour and without identity. Its shape follows the needs of the receiver. Records are suitable for value objects and DTOs, not for JPA entities. A frequent error is to place rules in DTOs: they then apply only to the REST way and not when the same order arrives through a message queue. In the DTO belongs only the validation of the form.'],
  ['t', 'How do projections help with lists, and when do you still need entities?', 'A list with 50 rows usually shows three or four columns. If you load entities, the database delivers all columns, Hibernate creates managed objects and snapshots for dirty checking, and access to a relation when mapping triggers a query for each row: the N+1 problem. A projection fetches just the columns into a record: select new CustomerRow(c.id, c.name, count(i)) … or, with Spring Data, simply a record as the return type.\nEntities are needed when something is to be changed: load, check rules, change fields, and let dirty checking write at commit. So a useful rule is: write through entities, read through projections. This is a small form of CQRS, without separate databases or event streams.'],
  ['t', 'How many DTOs does one resource need?', 'As many as there are different purposes, and no more. Typically: CreateX for the POST, without id and without fields set by the server; UpdateX for PUT; XView for the detail view; XRow for lists. A sign of too few is fields which are “only filled sometimes”, comments such as “null when creating”, or validation groups which switch rules on and off.\nA sign of too many is three identical records that are always changed together. Then one is sufficient until they diverge. Good names state the purpose: CustomerRow instead of CustomerDto2. They may lie as nested records in the controller file or in a package api, next to each other, so that the contract can be seen at a glance. And they are only used there: no internal service method should take a web DTO for convenience.'],
  ['t', 'A colleague says DTOs are unnecessary boilerplate. What do you answer?', 'Partly they are right: for an internal tool with three tables, a single client developed by the same team and no sensitive columns, one can return entities and change it later. One should do it consciously and know the risks: open columns, lazy loading during serialization, coupling to the schema.\nAs soon as an app, a partner or another team uses the API, the calculation is different. Then the JSON is a promise, and the DTO is the place where it stands. The costs are small: a record with one line and a from method with one line per field, checked by the compiler; with MapStruct even less. The gain: the database may be changed without asking anyone, security holes such as mass assignment cannot arise, and each change of the contract is visible in the code review as a change of a DTO file.'],
  ['c', 'Map and flatten', 'Given are the entities `Customer(String name, String passwordHash, Address address)`, `Address(String city)` and `Order(long id, Customer customer, List<Integer> cents)` as records. Write class `Mapper` with `static Row toRow(Order o)` and `static List<Row> toRows(List<Order> l)` as well as `record Row(long id, String customer, String city, String total)`. `city` is `"-"` if the address or the city is missing, `total` like `12.05`. `toRows(null)` gives an empty list; `null` elements are skipped.', `import java.util.*;
record Address(String city) { }
record Customer(String name, String passwordHash, Address address) { }
record Order(long id, Customer customer, List<Integer> cents) { }
record Row(long id, String customer, String city, String total) { }
class Mapper {
  static Row toRow(Order o) { return new Row(o.id(), o.customer().toString(), o.customer().address().city(), "" + o.cents()); }
  static List<Row> toRows(List<Order> l) { return l.stream().map(Mapper::toRow).toList(); }
}`, `var ann = new Customer("Ann", "h", new Address("Bonn"));
checkEq(new Row(1, "Ann", "Bonn", "12.05"), Mapper.toRow(new Order(1, ann, List.of(1000, 205))), "flattened");
checkEq(new Row(2, "Bob", "-", "0.00"), Mapper.toRow(new Order(2, new Customer("Bob", "h", null), List.of())), "without address and items");
checkEq("-", Mapper.toRow(new Order(3, new Customer("C", "h", new Address(null)), List.of(5))).city(), "city is null");
checkEq("0.05", Mapper.toRow(new Order(3, ann, List.of(5))).total(), "small amount");
checkEq("[]", Mapper.toRows(null).toString(), "null list");
checkEq(1, Mapper.toRows(Arrays.asList(null, new Order(1, ann, List.of()))).size(), "null elements");
check(!Mapper.toRow(new Order(1, ann, List.of())).toString().contains("passwordHash"), "no leak");`, `import java.util.*;
record Address(String city) { }
record Customer(String name, String passwordHash, Address address) { }
record Order(long id, Customer customer, List<Integer> cents) { }
record Row(long id, String customer, String city, String total) { }
class Mapper {
  static Row toRow(Order o) {
    String city = Optional.ofNullable(o.customer().address()).map(Address::city).orElse("-");
    int sum = o.cents().stream().mapToInt(Integer::intValue).sum();
    return new Row(o.id(), o.customer().name(), city, String.format("%d.%02d", sum / 100, sum % 100));
  }
  static List<Row> toRows(List<Order> l) {
    return l == null ? List.of() : l.stream().filter(Objects::nonNull).map(Mapper::toRow).toList();
  }
}`],
  ['c', 'Merge patch', 'Write class `MergePatch` with `static Map<String, Object> apply(Map<String, Object> target, Map<String, Object> patch)` according to RFC 7396: fields not mentioned remain, `null` removes the field, nested maps are merged recursively, everything else (lists too) is replaced. The original must not be changed; the result is sorted by key (`TreeMap`), at all levels that were merged.', `import java.util.*;
class MergePatch {
  static Map<String, Object> apply(Map<String, Object> target, Map<String, Object> patch) {
    target.putAll(patch);
    return target;
  }
}`, `Map<String, Object> t = new TreeMap<>(Map.of("name", "Ann", "phone", "1", "address", new TreeMap<>(Map.of("city", "Bonn", "zip", "53")), "tags", List.of("a", "b")));
Map<String, Object> p = new HashMap<>();
p.put("phone", null);
Map<String, Object> adr = new HashMap<>(); adr.put("zip", null); adr.put("street", "Main");
p.put("address", adr);
p.put("tags", List.of("c"));
checkEq("{address={city=Bonn, street=Main}, name=Ann, tags=[c]}", MergePatch.apply(t, p).toString(), "all rules");
checkEq("{address={city=Bonn, zip=53}, name=Ann, phone=1, tags=[a, b]}", t.toString(), "original unchanged");
checkEq(t.toString(), MergePatch.apply(t, Map.of()).toString(), "empty patch");
Map<String, Object> deep = new HashMap<>(); deep.put("x", null); deep.put("y", 1);
checkEq("{a={y=1}}", MergePatch.apply(new TreeMap<>(), Map.of("a", deep)).toString(), "null inside a new object disappears too");`, `import java.util.*;
class MergePatch {
  @SuppressWarnings("unchecked")
  static Map<String, Object> apply(Map<String, Object> target, Map<String, Object> patch) {
    Map<String, Object> out = new TreeMap<>(target);
    patch.forEach((k, v) -> {
      if (v == null) out.remove(k);
      else if (v instanceof Map<?, ?> m) {
        Map<String, Object> old = out.get(k) instanceof Map<?, ?> o ? (Map<String, Object>) o : Map.of();
        out.put(k, apply(old, (Map<String, Object>) m));
      } else out.put(k, v);
    });
    return out;
  }
}`],
  ['c', 'Report forgotten fields', 'Write class `Check` with `static List<String> unmapped(Class<?> source, Class<? extends Record> target, Map<String, String> renamed, Set<String> ignored)`: names of the target components (in their order) that have no source. A source is a getter `getX()`/`isX()` or an accessor `x()` without parameters; `renamed` maps target name → source name. An entry in `renamed` whose target does not exist gives `IllegalArgumentException`.', `import java.util.*;
class Check {
  static List<String> unmapped(Class<?> source, Class<? extends Record> target, Map<String, String> renamed, Set<String> ignored) {
    return List.of();
  }
}`, `class Person { public String getFirst() { return ""; } public boolean isActive() { return true; } public String getLast() { return ""; } }
record Dto(String first, String lastName, boolean active, String city) {}
record Src(String first, String city) {}
checkEq("[lastName, city]", Check.unmapped(Person.class, Dto.class, Map.of(), Set.of()).toString(), "two are missing");
checkEq("[city]", Check.unmapped(Person.class, Dto.class, Map.of("lastName", "last"), Set.of()).toString(), "renamed");
checkEq("[]", Check.unmapped(Person.class, Dto.class, Map.of("lastName", "last"), Set.of("city")).toString(), "deliberately ignored");
checkEq("[lastName, active]", Check.unmapped(Src.class, Dto.class, Map.of(), Set.of()).toString(), "record as the source");
checkEq("[lastName, city]", Check.unmapped(Person.class, Dto.class, Map.of("lastName", "nope"), Set.of()).toString(), "renamed to something that does not exist");
boolean thrown = false;
try { Check.unmapped(Person.class, Dto.class, Map.of("surname", "last"), Set.of()); } catch (IllegalArgumentException e) { thrown = true; }
check(thrown, "unknown target");`, `import java.util.*;
import java.lang.reflect.*;
class Check {
  static List<String> unmapped(Class<?> source, Class<? extends Record> target, Map<String, String> renamed, Set<String> ignored) {
    List<String> names = Arrays.stream(target.getRecordComponents()).map(RecordComponent::getName).toList();
    if (!names.containsAll(renamed.keySet())) throw new IllegalArgumentException("unknown target");
    return names.stream()
        .filter(n -> !ignored.contains(n) && !readable(source, renamed.getOrDefault(n, n))).toList();
  }
  private static boolean readable(Class<?> source, String name) {
    String cap = Character.toUpperCase(name.charAt(0)) + name.substring(1);
    for (Method m : source.getDeclaredMethods())
      if (m.getParameterCount() == 0 && m.getReturnType() != void.class
          && Set.of(name, "get" + cap, "is" + cap).contains(m.getName())) return true;
    return false;
  }
}`],
],

'validation': [
  ['m', 'What triggers the checking of a `@RequestBody` record?', ['The annotations on the fields alone', '@Valid (or @Validated) on the parameter', 'Jackson', 'The record constructor'], 1, 'Without it the rules are never evaluated.'],
  ['m', 'Which annotation refuses the text "   "?', ['@NotNull', '@NotEmpty', '@Size(min = 1)', '@NotBlank'], 3, 'It is the only one that ignores white space.'],
  ['m', '`@Min(5) Integer n` and `n` is null. Result?', ['Valid', 'Invalid', 'NullPointerException', 'n becomes 5'], 0, 'Except for the NotXxx family, all constraints accept null.'],
  ['m', 'How do you have the elements of `List<Guest>` checked?', ['This happens automatically', '@NotNull on the list', 'List<@Valid Guest>', '@Size on the list'], 2, 'Cascading must be ordered explicitly.'],
  ['m', 'What does Spring answer by default if `@Valid` finds violations?', ['500', '400', '409', '200 with errors'], 1, 'MethodArgumentNotValidException is mapped to 400.'],
  ['m', 'Which exception comes since Spring 6.1 for `@RequestParam @Min(0) int page` with page=-1?', ['MethodArgumentNotValidException', 'ConstraintViolationException', 'IllegalArgumentException', 'HandlerMethodValidationException'], 3, 'The second “invalid” exception, also 400.'],
  ['m', 'What can `@Validated` do that `@Valid` cannot?', ['Name validation groups', 'Cascade into fields', 'Check records', 'Work without a library'], 0, 'And on a class it switches on method validation.'],
  ['m', 'By convention, what does your own `ConstraintValidator` return for `null`?', ['false', 'An exception', 'true', 'null'], 2, 'Compulsory is the job of @NotNull; otherwise two errors appear.'],
  ['m', 'Where does a rule about two fields of a record belong?', ['On the first field', 'On the type (own constraint) or in an @AssertTrue method', 'On the second field', 'It is impossible'], 1, 'Only there is the whole object visible.'],
  ['m', 'What does `context.buildConstraintViolationWithTemplate(…).addPropertyNode("to")` do?', ['It changes the value', 'It skips the field', 'It logs', 'It assigns the error to the field to'], 3, 'So that the front end can mark the right input field.'],
  ['m', 'Where does the uniqueness of an e-mail address have to be guaranteed?', ['Unique index in the database', 'ConstraintValidator with a query', 'Front end', '@Pattern'], 0, 'A check beforehand can be overtaken by a second request.'],
  ['m', 'A constraint without `groups` belongs to which group?', ['All', 'None', 'Default', 'The first one named'], 2, 'Therefore let your own groups extend Default.'],
  ['m', 'A method in a `@Validated` service is called by another method of the same class. What happens?', ['It is validated', 'It is not validated', 'An exception', 'It is validated twice'], 1, 'The call does not go through the proxy.'],
  ['m', 'What does a `BindingResult` directly after the `@Valid` parameter cause?', ['Validation is switched off', 'The result is cached', 'A 422 instead of 400', 'No exception is thrown; the controller deals with the errors itself'], 3, 'If it stands elsewhere, it does not work.'],
  ['m', 'Is `a@b` valid for `@Email`?', ['Yes', 'No', 'Only with DNS', 'Only in test mode'], 0, 'The check is generous; only a confirmation mail is certain.'],
  ['m', 'Why is the rejected value in messages delicate?', ['It is too long', 'It is always null', 'It may be a password or another secret', 'It is not allowed in JSON'], 2, 'It ends up in responses and logs.'],
  ['m', 'Why does the server check although the front end already does?', ['For the statistics', 'Anyone can send requests past the front end', 'Because JavaScript is slow', 'That is not necessary'], 1, 'Validation in the browser is comfort, not protection.'],
  ['m', 'What belongs in the service rather than in the DTO?', ['Name not empty', 'At most 80 characters', 'Number between 1 and 6', 'Voucher not yet redeemed'], 3, 'It depends on the stored state.'],
  ['m', 'A client wants to react to errors by program. What should the response contain?', ['Field and error code', 'Only a text', 'The stack trace', 'The class name of the validator'], 0, 'Texts change and are translated.'],
  ['m', 'Which is usually clearer than validation groups?', ['@Pattern', 'A filter', 'Two records: CreateX and UpdateX', 'Reflection'], 2, 'Each shape carries its own rules.'],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;

record T(@NotNull String a, @NotEmpty String b, @NotBlank String c) { }

public class Main {
  public static void main(String[] args) {
    try (var f = Validation.buildDefaultValidatorFactory()) {
      for (String s : new String[] {null, "", " ", "x"})
        System.out.print(f.getValidator().validate(new T(s, s, s)).size() + " ");
    }
  }
}`, ['3 3 3 0 ', '3 2 1 0 ', '3 1 1 0 ', '1 2 3 0 '], 1, 'null breaks three, the empty text two, the blank only @NotBlank.', { lib: 'Hibernate Validator 9 (Spring Boot 4.2)' }],
  ['o', `import java.util.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;

record Item(@Positive int qty) { }
record A(List<Item> items) { }
record B(@Valid List<Item> items) { }
record C(List<@Valid Item> items) { }

public class Main {
  public static void main(String[] args) {
    var bad = List.of(new Item(1), new Item(0));
    try (var f = Validation.buildDefaultValidatorFactory()) {
      for (Object o : new Object[] {new A(bad), new B(bad), new C(bad)})
        System.out.print(f.getValidator().validate(o).stream().map(v -> "" + v.getPropertyPath()).toList() + " ");
    }
  }
}`, ['[items[1].qty] [items[1].qty] [items[1].qty] ', '[] [] [items[1].qty] ', '[] [items[1].qty] [items[1].qty] ', '[] [items] [items[1].qty] '], 2, 'Without @Valid nobody looks into the list.', { lib: 'Hibernate Validator 9 (Spring Boot 4.2)' }],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;

record Trip(@NotNull Integer from, @NotNull Integer to) {
  @AssertTrue(message = "order")
  boolean isOrdered() { return from == null || to == null || from < to; }
}

public class Main {
  public static void main(String[] args) {
    try (var f = Validation.buildDefaultValidatorFactory()) {
      for (Trip t : new Trip[] {new Trip(1, 2), new Trip(2, 1), new Trip(null, 1)})
        System.out.print(f.getValidator().validate(t).stream().map(v -> "" + v.getPropertyPath()).toList() + " ");
    }
  }
}`, ['[] [isOrdered] [from] ', '[] [to] [from, ordered] ', '[] [ordered] [ordered] ', '[] [ordered] [from] '], 3, 'The method is treated as the property “ordered”; null is left to @NotNull.', { lib: 'Hibernate Validator 9 (Spring Boot 4.2)' }],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;
import jakarta.validation.groups.Default;

interface Create { }
interface Update extends Default { }
record Form(@NotNull(groups = Update.class) Long id, @NotBlank String title) { }

public class Main {
  public static void main(String[] args) {
    try (var f = Validation.buildDefaultValidatorFactory()) {
      var v = f.getValidator();
      var bad = new Form(null, "");
      System.out.println(v.validate(bad).size() + " " + v.validate(bad, Create.class).size() + " " + v.validate(bad, Update.class).size());
    }
  }
}`, ['1 0 2', '2 1 2', '1 1 2', '2 0 1'], 0, 'Create does not extend Default, so even the empty title gets through.', { lib: 'Hibernate Validator 9 (Spring Boot 4.2)' }],
  ['o', `import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record In(@NotBlank String name) { }

@RestController
class C {
  @PostMapping("/a") String a(@RequestBody In in) { return "ok"; }
  @PostMapping("/b") String b(@Valid @RequestBody In in) { return "ok"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String u : new String[] {"/a", "/b"})
      System.out.print(mvc.perform(post(u).contentType("application/json").content("{}")).andReturn().getResponse().getStatus() + " ");
  }
}`, ['400 400 ', '200 400 ', '200 200 ', '400 200 '], 1, 'Without @Valid the rule on the record is only decoration.', { lib: 'Spring MVC 7.1 with Hibernate Validator 9' }],
  ['o', `import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record In(@NotBlank String name, @Min(1) int n) { }

@RestController
class C {
  @PostMapping("/a") String a(@Valid @RequestBody In in, BindingResult r) {
    return r.getErrorCount() + " " + r.getFieldError("n").getCode();
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var r = MockMvcBuilders.standaloneSetup(new C()).build()
        .perform(post("/a").contentType("application/json").content("{\\"n\\":0}")).andReturn().getResponse();
    System.out.println(r.getStatus() + " " + r.getContentAsString());
  }
}`, ['400 ', '200 1 Min', '200 2 Min', '400 2 Min'], 2, 'With a BindingResult the method is called and has to react itself.', { lib: 'Spring MVC 7.1 with Hibernate Validator 9' }],
  ['o', `import jakarta.validation.constraints.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/p") String p(@RequestParam @Min(0) int page) { return "ok"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String q : new String[] {"-1", "x"}) {
      var r = mvc.perform(get("/p?page=" + q)).andReturn();
      System.out.println(r.getResponse().getStatus() + " " + r.getResolvedException().getClass().getSimpleName());
    }
  }
}`, ['500 ConstraintViolationException\n400 MethodArgumentTypeMismatchException', '200 null\n400 TypeMismatchException', '400 MethodArgumentNotValidException\n400 MethodArgumentNotValidException', '400 HandlerMethodValidationException\n400 MethodArgumentTypeMismatchException'], 3, 'Wrong type and broken rule are two exceptions, both 400.', { lib: 'Spring MVC 7.1 with Hibernate Validator 9' }],
  ['o', `import jakarta.validation.*;
import jakarta.validation.constraints.*;

record P(@Size(min = 3, max = 5, message = "{min}-{max}") String s, @Email(message = "mail") String e) { }

public class Main {
  public static void main(String[] args) {
    try (var f = Validation.buildDefaultValidatorFactory()) {
      var v = f.getValidator();
      System.out.println(v.validate(new P("ab", "a@b")).stream().map(ConstraintViolation::getMessage).toList()
          + " " + v.validate(new P(null, "a")).stream().map(ConstraintViolation::getMessage).toList());
    }
  }
}`, ['[3-5] [mail]', '[3-5, mail] [mail]', '[{min}-{max}] [mail]', '[3-5] [3-5, mail]'], 0, 'a@b passes @Email, null passes @Size, and the attributes are inserted into the text.', { lib: 'Hibernate Validator 9 (Spring Boot 4.2)' }],
  ['o', `record Money(long cents) {
  Money { if (cents < 0) throw new IllegalArgumentException("negative"); }
}

public class Main {
  public static void main(String[] args) {
    try { System.out.println(new Money(5).cents() + new Money(-1).cents()); }
    catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, ['4', 'negative', '5', '5negative'], 1, 'A type that cannot exist in an invalid state needs no later check.'],
  ['o', `Map<String, Predicate<String>> rules = new TreeMap<>(Map.of(
    "notNull", s -> s != null, "notEmpty", s -> s != null && !s.isEmpty(), "notBlank", s -> s != null && !s.isBlank()));
String value = " ";
rules.forEach((n, p) -> System.out.print(n + "=" + p.test(value) + " "));`, ['notBlank=true notEmpty=true notNull=true ', 'notBlank=false notEmpty=false notNull=true ', 'notBlank=false notEmpty=true notNull=true ', 'notBlank=false notEmpty=false notNull=false '], 2, 'A space is not empty, but blank.'],
  ['o', `List<String> errors = new ArrayList<>();
String name = "", mail = "x";
if (name.isBlank()) errors.add("name");
else if (!mail.contains("@")) errors.add("mail");
if (errors.isEmpty() || !mail.contains("@")) errors.add("mail");
System.out.println(errors);`, ['[name]', '[mail]', '[name, mail, mail]', '[name, mail]'], 3, 'An else-if chain reports only the first error; independent checks collect them all.'],
  ['o', `java.util.regex.Pattern p = java.util.regex.Pattern.compile("[A-Z]{2}[0-9]{4}");
for (String s : List.of("AB1234", "xAB1234x", "AB123"))
  System.out.print(p.matcher(s).matches() + "/" + p.matcher(s).find() + " ");`, ['true/true false/true false/false ', 'true/true true/true false/false ', 'true/true false/false false/false ', 'true/false false/true false/false '], 0, '@Pattern uses matches: the whole text has to fit.'],
  ['t', 'What is the difference between `@Valid` and `@Validated`?', '@Valid belongs to the Jakarta Validation standard. On a controller parameter it starts the check, and on a field or a type argument it passes the check on to nested objects. It knows no groups. @Validated is Spring’s own annotation. On a parameter it does the same but can name groups: @Validated(OnCreate.class).\nOn a class, @Validated has another meaning: Spring puts a proxy around the bean that checks constraints on parameters and return values of its methods and throws ConstraintViolationException. For controllers this is unnecessary since 6.1, as they check parameter constraints themselves. On a field @Validated does not cascade; there it must be @Valid. Rule of thumb: @Valid everywhere, @Validated only for groups or for services with method validation.'],
  ['t', 'Validation does not react although `@NotNull` is on the field. What do you check?', 'First, the trigger: is @Valid on the controller parameter? Without it the annotations are never evaluated. Second, the library: is spring-boot-starter-validation on the classpath? Without an implementation Spring ignores @Valid silently; since Boot 2.3 it is no longer part of the web starter. Third, nesting: if the field is in an inner object or in a list, @Valid is needed there as well.\nFourth, the package: is it jakarta.validation.constraints.NotNull or one of the many other NotNull annotations, or an old javax import after a migration? Fifth, groups: if @Validated names a group that does not extend Default, rules without a group are skipped. And with services: was it called via this, thus past the proxy? A test per endpoint with an invalid body finds all of these.'],
  ['t', 'How do you write a constraint over several fields?', 'With a constraint at type level. The annotation gets @Target(TYPE), @Constraint(validatedBy = …) and the attributes message, groups and payload. The ConstraintValidator<DateOrder, Booking> receives the whole object. In isValid I first handle null: if one of the fields is missing, I return true, because @NotNull reports this, and the order of evaluation is not guaranteed.\nSo that the error belongs to a field, I switch off the default message and create a new one with addPropertyNode("to"). Otherwise it is a global error, which many error handlers forget, as they only read getFieldErrors. For single cases a method in the record is sufficient: @AssertTrue(message = "…") boolean isOrdered(). It is shorter, but the property is called “ordered” in the error. For a rule needed in several records the constraint is better.'],
  ['t', 'Which rules belong in the DTO, which in the domain, and which in the database?', 'In the DTO: everything that can be decided from the request alone: compulsory fields, length, format, value ranges, order of two dates. The purpose is a friendly, complete error message before any work begins. In the domain: rules that always apply, regardless of how the data arrives, such as “amount is not negative”, ideally in the constructor of a value type, and rules that need state, such as credit limits or free seats. These are checked within the transaction.\nIn the database: what must be true under concurrency and for every writer: unique index, foreign key, not null, check constraint. The levels overlap deliberately. Validation gives good messages, the domain protects the logic, and the constraint is the last guarantee. A violated DTO rule is a 400, a contradiction with the state 409.'],
  ['t', 'Should a `ConstraintValidator` query the database, for example for “e-mail is free”?', 'Technically it is possible: Spring creates validators and can inject a repository. I advise against it. The check runs before the service and outside its transaction. Between the check and the insertion a second request with the same address can slip in, so the result is no guarantee. You need the unique index and the translation of its violation anyway.\nIn addition the validator is called at unexpected times: Hibernate evaluates the constraints on entities again at flush, and a query during flush leads to strange errors. Validation becomes slow and cannot be tested without a database. Better: validation checks only the form; the service attempts the insertion, catches DataIntegrityViolationException and throws a domain exception, which becomes a 409 with a hint to the field email. The result for the user is the same, but correct.'],
  ['t', 'What changed for parameter validation in controllers with Spring 6.1?', 'Before 6.1 you had to write @Validated on the controller class if constraints stood directly on parameters such as @RequestParam @Min(0) int page. An AOP proxy then threw ConstraintViolationException, which Spring does not map to a status: without a handler it became a 500, although the client was to blame.\nSince 6.1 the RequestMappingHandlerAdapter does this itself. If there are constraints on parameters, it validates them and throws HandlerMethodValidationException with the status 400; it contains the errors grouped by parameter. If only @Valid stands on an object, MethodArgumentNotValidException remains. An error handler therefore has to handle both; if one extends ResponseEntityExceptionHandler, there are methods for each to override. One should remove @Validated from the controller class, since otherwise the old way is used.'],
  ['t', 'How do you design error messages of the validation for the client?', 'One response with all errors, not only the first. Format: ProblemDetail (RFC 9457) with status 400 and an extension, for example errors: [{field, code, message}]. field is the path as the client knows it, such as guests[0].email; if JSON names differ from Java names, they have to be translated. code is stable and intended for programs, such as NotBlank or Max; message is for people and is translated with Accept-Language.\nThe rejected value is not returned without thinking, as it may be a password, and it is not written to the log. Internal class names do not belong outside. The messages are in properties files so that a technical writer can change them. I include a test per endpoint that checks the form of the error response, since clients build on it just as on the success case.'],
  ['t', 'What are validation groups, and why do many avoid them?', 'Groups are marker interfaces with which one switches rules on and off depending on the situation. @Null(groups = OnCreate.class) and @NotNull(groups = OnUpdate.class) on the same id: when creating it must be missing, when updating it must be present. The controller selects with @Validated(OnCreate.class). With @GroupSequence one can also determine an order, for example first cheap and then expensive checks.\nThey are avoided because the rules become hard to read: to know what applies, you have to combine annotation, group, inheritance of Default and controller. A classic error is a group that does not extend Default, so that all normal rules are skipped. Two records, CreateArticle and UpdateArticle, express the difference in the type: the id does not exist at all when creating. This is visible in OpenAPI as well. Groups remain useful for multi-step forms that work with one object.'],
  ['t', 'How does method validation on services work, and when do you use it?', 'On a bean class with @Validated, Spring creates a proxy with a MethodValidationInterceptor. Before each call from outside it checks the constraints on the parameters, afterwards those on the return value, and throws ConstraintViolationException with paths such as discounted.percent. Objects as parameters need @Valid for their inner rules.\nUseful for services with several entrances (REST, messages, jobs), so that the rules do not depend on the controller, and for configuration classes with @ConfigurationProperties, where Boot checks at start-up. The limits are those of every proxy: self-calls are not checked, and final methods neither. In addition the exception should be considered: in the service an invalid value is usually an error in the calling code, so a 500, whereas from the controller it was the client’s fault. Often value types with a check in the constructor are simpler and work without a proxy.'],
  ['t', 'Why is validation in the front end not sufficient?', 'The front end is under the control of the user. With the browser’s developer tools, curl or Postman, any request can be sent past the form; other clients, such as partner systems or old app versions, do not know the rules at all. Everything that arrives at the server must therefore be regarded as untrustworthy.\nThe check in the browser still has its value: the user sees errors immediately, without waiting for a network request, and the server receives fewer invalid requests. So both, with different aims: comfort and safety. To prevent the rules from diverging, one can generate the form’s schema from the OpenAPI description, in which springdoc enters the constraints such as minLength or maximum automatically. In case of contradiction the server decides, and the front end has to be able to display its errors at the right field.'],
  ['c', 'A mini validator', 'Write class `Validator<T>` with `Validator<T> rule(String field, Function<T, ?> getter, Predicate<Object> ok, String message)` (chainable) and `Map<String, List<String>> validate(T t)`: field → messages in the order of the rules, fields sorted. If a rule is added with `ruleIfPresent` (same parameters), `null` is considered valid; with `rule`, `null` is passed to the predicate.', `import java.util.*;
import java.util.function.*;
class Validator<T> {
  Validator<T> rule(String field, Function<T, ?> getter, Predicate<Object> ok, String message) { return this; }
  Validator<T> ruleIfPresent(String field, Function<T, ?> getter, Predicate<Object> ok, String message) { return this; }
  Map<String, List<String>> validate(T t) { return new TreeMap<>(); }
}`, `record User(String name, String mail, Integer age) {}
var v = new Validator<User>()
  .rule("name", User::name, x -> x != null && !x.toString().isBlank(), "blank")
  .rule("name", User::name, x -> x == null || x.toString().length() <= 5, "too long")
  .ruleIfPresent("mail", User::mail, x -> x.toString().contains("@"), "no mail")
  .ruleIfPresent("age", User::age, x -> (Integer) x >= 18, "too young")
  .ruleIfPresent("age", User::age, x -> (Integer) x % 2 == 0, "odd");
checkEq("{}", v.validate(new User("Ann", null, null)).toString(), "optional fields may be missing");
checkEq("{age=[too young, odd], mail=[no mail], name=[blank]}", v.validate(new User(" ", "x", 17)).toString(), "all errors at once");
checkEq("{name=[too long]}", v.validate(new User("Annabel", "a@b", 18)).toString(), "second rule");
checkEq("{name=[blank]}", v.validate(new User(null, null, 20)).toString(), "null name");`, `import java.util.*;
import java.util.function.*;
class Validator<T> {
  private record Rule<T>(String field, Function<T, ?> getter, Predicate<Object> ok, String message) { }
  private final List<Rule<T>> rules = new ArrayList<>();
  Validator<T> rule(String field, Function<T, ?> getter, Predicate<Object> ok, String message) {
    rules.add(new Rule<>(field, getter, ok, message));
    return this;
  }
  Validator<T> ruleIfPresent(String field, Function<T, ?> getter, Predicate<Object> ok, String message) {
    return rule(field, getter, x -> x == null || ok.test(x), message);
  }
  Map<String, List<String>> validate(T t) {
    Map<String, List<String>> errors = new TreeMap<>();
    for (Rule<T> r : rules)
      if (!r.ok().test(r.getter().apply(t))) errors.computeIfAbsent(r.field(), k -> new ArrayList<>()).add(r.message());
    return errors;
  }
}`],
  ['c', 'Check an IBAN', 'Write class `Iban` with `static boolean isValid(String s)`: `null` is valid (convention), spaces are ignored, upper case is not required; 15 to 34 characters, two letters, two digits, then letters or digits. Check digit: move the first four characters to the end, replace letters by numbers (A=10 … Z=35), and the remainder modulo 97 must be 1.', `class Iban {
  static boolean isValid(String s) { return s.matches("[A-Z]{2}[0-9]{20}"); }
}`, `check(Iban.isValid(null), "null is the business of @NotNull");
check(Iban.isValid("DE89 3704 0044 0532 0130 00"), "German example");
check(Iban.isValid("gb82west12345698765432"), "letters, lower case");
check(!Iban.isValid("DE89 3704 0044 0532 0130 01"), "wrong check digit");
check(!Iban.isValid("DE98 3704 0044 0532 0130 00"), "swapped digits");
check(!Iban.isValid(""), "empty");
check(!Iban.isValid("1234567890123456"), "no country");
check(!Iban.isValid("DE89-3704-0044-0532-0130-00"), "hyphens");`, `class Iban {
  static boolean isValid(String s) {
    if (s == null) return true;
    String t = s.replace(" ", "").toUpperCase(java.util.Locale.ROOT);
    if (!t.matches("[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}")) return false;
    int rest = 0;
    for (char c : (t.substring(4) + t.substring(0, 4)).toCharArray()) {
      int n = Character.getNumericValue(c);                  // '7' -> 7, 'A' -> 10
      rest = (rest * (n > 9 ? 100 : 10) + n) % 97;           // no BigInteger necessary
    }
    return rest == 1;
  }
}`],
  ['c', 'Paths to the error', 'Write class `Paths` with `static List<String> blank(Map<String, Object> json)`: the paths of all texts that are `null` or blank, in nested maps and lists, as Spring writes them (`guests[0].name`, `address.city`, `tags[1]`), sorted alphabetically.', `import java.util.*;
class Paths {
  static List<String> blank(Map<String, Object> json) {
    return json.entrySet().stream().filter(e -> "".equals(e.getValue())).map(Map.Entry::getKey).sorted().toList();
  }
}`, `Map<String, Object> m = new HashMap<>();
m.put("name", " ");
m.put("note", null);
m.put("beds", 2);
m.put("address", Map.of("city", "", "zip", "53"));
m.put("tags", Arrays.asList("a", "", null));
m.put("guests", List.of(Map.of("name", "Ann"), Map.of("name", "", "mails", List.of("x", " "))));
checkEq("[address.city, guests[1].mails[1], guests[1].name, name, note, tags[1], tags[2]]", Paths.blank(m).toString(), "everywhere");
checkEq("[]", Paths.blank(Map.of("a", "b", "n", 0)).toString(), "nothing to complain about");
checkEq("[m[0][1]]", Paths.blank(Map.of("m", List.of(List.of("a", "")))).toString(), "list in a list");`, `import java.util.*;
class Paths {
  static List<String> blank(Map<String, Object> json) {
    List<String> out = new ArrayList<>();
    walk("", json, out);
    Collections.sort(out);
    return out;
  }
  private static void walk(String path, Object value, List<String> out) {
    if (value == null || value instanceof String s && s.isBlank()) out.add(path);
    else if (value instanceof Map<?, ?> m)
      m.forEach((k, v) -> walk(path.isEmpty() ? "" + k : path + "." + k, v, out));
    else if (value instanceof List<?> l)
      for (int i = 0; i < l.size(); i++) walk(path + "[" + i + "]", l.get(i), out);
  }
}`],
],

'error-handling': [
  ['m', 'What does `@RestControllerAdvice` do?', ['It provides exception handlers (and other help) for all controllers', 'It creates controllers', 'It checks permissions', 'It starts transactions'], 0, 'One place for error handling instead of catch in every method.'],
  ['m', 'Which media type has the standard error format of RFC 9457?', ['application/error', 'text/problem', 'application/problem+json', 'application/json+error'], 2, 'Spring sets it automatically for ProblemDetail.'],
  ['m', 'Which class represents this format in Spring?', ['ErrorPage', 'ProblemDetail', 'HttpError', 'ResponseError'], 1, 'Since Spring Framework 6.'],
  ['m', 'What should a program evaluate in order to react to a certain kind of error?', ['detail', 'The length of the body', 'title', 'type'], 3, 'It is stable; texts can change.'],
  ['m', 'There are handlers for `IOException` and `FileNotFoundException` in the same advice. A `FileNotFoundException` is thrown. Who is called?', ['The first one in the source text', 'The one for FileNotFoundException', 'The one for IOException', 'Both'], 1, 'Within a class the closest type wins.'],
  ['m', 'A controller and an advice both have a handler for the same exception. Who wins?', ['The controller', 'The advice', 'The one with @Order', 'Start-up error'], 0, 'Local handlers are asked first.'],
  ['m', 'What decides between two advice classes?', ['The closeness of the type', 'The alphabet', 'The @Order', 'The number of methods'], 2, 'The first advice with any suitable handler answers.'],
  ['m', 'What does extending `ResponseEntityExceptionHandler` bring?', ['Faster errors', 'Retries', 'Logging to a file', 'Spring’s own exceptions (400, 405, 415 …) also become problem+json'], 3, 'In addition there are methods to override.'],
  ['m', 'Which exception does the advice NOT see?', ['One from the controller', 'One from a servlet filter', 'One from the service called by the controller', 'One from reading the JSON'], 1, 'The filter lies outside the DispatcherServlet.'],
  ['m', 'Where do you shape the 401 response of Spring Security?', ['In the AuthenticationEntryPoint', 'In the @ExceptionHandler', 'In the HttpMessageConverter', 'In the ViewResolver'], 0, 'Security works in the filter chain.'],
  ['m', 'Why should `e.getMessage()` of an unknown exception not go into the response?', ['It is always null', 'It is not JSON', 'It may contain SQL, host names or passwords', 'It is too short'], 2, 'Give a fixed text and an error id.'],
  ['m', 'What is the purpose of an error id in the response?', ['It replaces the status', 'It encrypts the error', 'It is required by the RFC', 'It connects the customer’s message with the log entry'], 3, 'The trace id also serves this purpose.'],
  ['m', 'At which level do you log a 404 caused by a wrong id?', ['ERROR with a stack trace', 'At most INFO, without a stack trace', 'FATAL', 'WARN with a mail'], 1, 'It is everyday life; otherwise real errors drown.'],
  ['m', 'What is wrong with `log.error("failed", e); throw e;` at each level?', ['The same error is in the log several times', 'The exception is lost', 'It does not compile', 'The status becomes 200'], 0, 'Either handle (and log) or pass on.'],
  ['m', 'Which property switches on problem+json for Spring’s own exceptions without a class of your own?', ['server.error.problem=true', 'spring.jackson.problem=true', 'spring.mvc.problemdetails.enabled=true', 'logging.problem=true'], 2, 'The default is false.'],
  ['m', 'What is `ErrorResponseException` good for?', ['For checked exceptions', 'Only for tests', 'For entities', 'An exception that brings its own status, ProblemDetail and headers'], 3, 'For example a 503 with Retry-After.'],
  ['m', 'A wrapped exception: `new RuntimeException(new OrderNotFound(7))`; the advice only handles `OrderNotFound`. What happens?', ['500', 'The handler for OrderNotFound is found through the cause', 'Nothing', 'A compile error'], 1, 'Spring also looks at the causes.'],
  ['m', 'What is the difference between `@ControllerAdvice` and `@RestControllerAdvice`?', ['The latter also contains @ResponseBody', 'The former only applies to one controller', 'The latter is faster', 'None'], 0, 'So return values are written as a body.'],
  ['m', 'The response is already being streamed when an exception occurs. What can the advice do?', ['Set the status to 500', 'Send a ProblemDetail', 'No longer change the status; the response is committed', 'Restart the request'], 2, 'The connection is cut off.'],
  ['m', 'Every `DataIntegrityViolationException` as 409: why is that inaccurate?', ['409 does not exist', 'It is a checked exception', 'It never occurs', 'A violated NOT NULL is often a bug in your own code, so 500'], 3, 'Translate where the meaning is known.'],
  ['o', `import org.springframework.http.*;

public class Main {
  public static void main(String[] args) {
    ProblemDetail p = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "seat 7 is taken");
    p.setProperty("seat", 7);
    System.out.println(p.getStatus() + " " + p.getTitle() + " " + p.getDetail() + " " + p.getProperties() + " " + p.getType());
  }
}`, ['409 null seat 7 is taken {seat=7} about:blank', '409 Conflict seat 7 is taken {seat=7} null', '409 CONFLICT seat 7 is taken {seat=7} null', '500 Conflict seat 7 is taken {} null'], 1, 'The title is derived from the status; without a type, the meaning is about:blank.', { lib: 'Spring MVC 7.1' }],
  ['o', `import java.io.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/{n}") String go(@PathVariable int n) throws IOException {
    if (n == 1) throw new FileNotFoundException();
    if (n == 2) throw new EOFException();
    throw new IllegalStateException(new FileNotFoundException());
  }
}

@RestControllerAdvice
class Adv {
  @ExceptionHandler(Exception.class) String a() { return "any"; }
  @ExceptionHandler(IOException.class) String b() { return "io"; }
  @ExceptionHandler(FileNotFoundException.class) String c() { return "file"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).setControllerAdvice(new Adv()).build();
    for (int i = 1; i <= 3; i++)
      System.out.print(mvc.perform(get("/" + i)).andReturn().getResponse().getContentAsString() + " ");
  }
}`, ['any any any ', 'file io file ', 'io io any ', 'file io any '], 3, 'The closest type; for the third one Exception already fits the outer exception, so the cause is not needed.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.core.annotation.Order;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

class NotFound extends RuntimeException { }

@RestController
class C {
  @GetMapping("/x") String x() { throw new NotFound(); }
}

@RestControllerAdvice
@Order(1)
class General { @ExceptionHandler(Exception.class) String e() { return "general"; } }

@RestControllerAdvice
@Order(2)
class Precise { @ExceptionHandler(NotFound.class) String n() { return "precise"; } }

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).setControllerAdvice(new Precise(), new General()).build();
    System.out.println(mvc.perform(get("/x")).andReturn().getResponse().getContentAsString());
  }
}`, ['general', 'precise', 'preciseAndGeneral', '(an empty line)'], 0, 'The advice with the smaller order answers, as soon as any of its handlers fits.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/x") String x() { throw new IllegalStateException(); }
}

@RestControllerAdvice
class Adv { @ExceptionHandler(IllegalStateException.class) String e() { return "sorry"; } }

public class Main {
  public static void main(String[] args) throws Exception {
    var r = MockMvcBuilders.standaloneSetup(new C()).setControllerAdvice(new Adv()).build()
        .perform(get("/x")).andReturn().getResponse();
    System.out.println(r.getStatus() + " " + r.getContentAsString());
  }
}`, ['500 sorry', '500 ', '200 sorry', '400 sorry'], 2, 'A handler returning only a text gives 200! Set @ResponseStatus or return a ProblemDetail.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class C {
  @GetMapping("/{n}") String x(@PathVariable int n) { return "ok"; }
}

@RestControllerAdvice
class Adv extends ResponseEntityExceptionHandler { }

public class Main {
  public static void main(String[] args) throws Exception {
    var plain = MockMvcBuilders.standaloneSetup(new C()).build();
    var better = MockMvcBuilders.standaloneSetup(new C()).setControllerAdvice(new Adv()).build();
    for (var mvc : new org.springframework.test.web.servlet.MockMvc[] {plain, better}) {
      var r = mvc.perform(get("/abc")).andReturn().getResponse();
      System.out.println(r.getStatus() + " " + r.getContentType() + " " + !r.getContentAsString().isEmpty());
    }
  }
}`, ['500 null false\n400 application/problem+json true', '400 null false\n400 application/problem+json true', '400 application/json true\n400 application/problem+json true', '400 null false\n400 application/json true'], 1, 'The status was right before as well; only now is there a body.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

class Busy extends ErrorResponseException {
  Busy() { super(HttpStatus.SERVICE_UNAVAILABLE); getHeaders().set("Retry-After", "30"); }
}

@RestController
class C {
  @GetMapping("/x") String x() { throw new Busy(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var r = MockMvcBuilders.standaloneSetup(new C()).build().perform(get("/x")).andReturn().getResponse();
    System.out.println(r.getStatus() + " " + r.getHeader("Retry-After"));
  }
}`, ['500 null', '503 null', '200 30', '503 30'], 3, 'The exception brings status and headers along.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class A {
  @GetMapping("/a") String a() { throw new IllegalStateException(); }
  @ExceptionHandler(RuntimeException.class) String own() { return "own"; }
}

@RestController
class B {
  @GetMapping("/b") String b() { throw new IllegalStateException(); }
}

@RestControllerAdvice
class Adv { @ExceptionHandler(IllegalStateException.class) String adv() { return "advice"; } }

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new A(), new B()).setControllerAdvice(new Adv()).build();
    for (String u : new String[] {"/a", "/b"})
      System.out.print(mvc.perform(get(u)).andReturn().getResponse().getContentAsString() + " ");
  }
}`, ['own advice ', 'advice advice ', 'own own ', 'advice own '], 0, 'The controller’s own handler comes first, even with the more general type, and applies only there.', { lib: 'Spring MVC 7.1' }],
  ['o', `try {
  try { Integer.parseInt("x"); }
  catch (NumberFormatException e) { throw new IllegalStateException("bad quantity"); }
} catch (IllegalStateException e) {
  System.out.println(e.getMessage() + " " + e.getCause());
}`, ['bad quantity java.lang.NumberFormatException', 'bad quantity bad quantity', 'bad quantity null', 'x null'], 2, 'The cause was not passed on, so it is missing in the log.'],
  ['o', `Throwable t = new RuntimeException("a", new IllegalStateException("b", new java.io.IOException("c")));
int depth = 0;
while (t.getCause() != null) { t = t.getCause(); depth++; }
System.out.println(depth + " " + t.getMessage() + " " + t.getClass().getSimpleName());`, ['3 c IOException', '2 a RuntimeException', '1 b IllegalStateException', '2 c IOException'], 3, 'The innermost cause is usually the interesting line in the log.'],
  ['o', `Function<Class<?>, Integer> depth = c -> {
  int d = 0;
  while (c != null && c != RuntimeException.class) { c = c.getSuperclass(); d++; }
  return c == null ? -1 : d;
};
System.out.println(depth.apply(NumberFormatException.class) + " " + depth.apply(RuntimeException.class) + " " + depth.apply(java.io.IOException.class));`, ['2 0 -1', '1 0 -1', '2 1 0', '1 0 1'], 0, 'NumberFormatException → IllegalArgumentException → RuntimeException; IOException is not below it.'],
  ['o', `static int status(Throwable t) {
  return switch (t) {
    case NumberFormatException e -> 400;
    case IllegalArgumentException e -> 422;
    case RuntimeException e when e.getCause() != null -> status(e.getCause());
    default -> 500;
  };
}
System.out.println(status(new RuntimeException(new NumberFormatException())) + " " + status(new IllegalArgumentException()) + " " + status(new RuntimeException()));`, ['500 422 500', '400 422 500', '400 400 500', '422 422 400'], 1, 'With a pattern switch the written order counts, so the special type must come first.'],
  ['o', `class Err extends RuntimeException {
  final String code;
  Err(String code, String msg) { super(msg); this.code = code; }
}

public class Main {
  static String answer(RuntimeException e) {
    return e instanceof Err x ? x.code + ": " + x.getMessage() : "internal: please contact support";
  }
  public static void main(String[] args) {
    System.out.println(answer(new Err("paid", "Order 7 is already paid")));
    System.out.println(answer(new IllegalStateException("db-7 password=geheim")));
  }
}`, ['paid: Order 7 is already paid\ninternal: db-7 password=geheim', 'internal: please contact support\ninternal: please contact support', 'paid: Order 7 is already paid\ninternal: please contact support', 'paid: null\ninternal: please contact support'], 2, 'Only messages formulated for the outside leave the house.'],
  ['t', 'How do you set up error handling in a Spring REST application?', 'The service layer throws domain exceptions such as OrderNotFound or AlreadyPaid, unchecked, with the relevant data as fields and without HTTP. A single @RestControllerAdvice, which extends ResponseEntityExceptionHandler, translates them into ProblemDetail with status, a stable type URI, title and detail. By inheriting, Spring’s own exceptions such as broken JSON or a wrong method also get the same format; for validation I add a list of fields with codes.\nA catch-all for Exception answers 500 with a fixed text and an error id; the full stack trace goes into the log under this id. Logging depends on the status: 4xx only counted, 5xx as ERROR. For the Spring Security filter chain I configure an AuthenticationEntryPoint and an AccessDeniedHandler that write the same format. Tests check one example of each kind, and that internals do not leak.'],
  ['t', 'What is RFC 9457, and which fields does it define?', 'It standardises error responses in HTTP APIs, successor to RFC 7807, with the media type application/problem+json. Fields: type, a URI that identifies the kind of problem and ideally leads to documentation; title, a short description of this kind; status, the HTTP status repeated; detail, an explanation of the specific case; instance, a URI of the specific occurrence. Further members are allowed, for example errors for validation or balance for an insufficient account.\nThe benefit: clients, gateways and tools do not have to learn a new format for each API. The program branches on type, people read detail. In Spring this is the class ProblemDetail, which sets the status and the Content-Type when returned; additional fields are entered with setProperty. If type is missing, about:blank applies: the problem says no more than the status.'],
  ['t', 'How does Spring find the right `@ExceptionHandler`?', 'First in the controller in which the exception occurred, including its superclasses. If there is nothing suitable there, the @ControllerAdvice beans are gone through in their order (@Order), as far as they apply to this controller. Within one class the closest type wins, measured by the distance in the inheritance hierarchy: FileNotFoundException before IOException before Exception. If no method fits the exception itself, its causes are examined.\nThe typical trap: the closeness is only evaluated within one class. As soon as an advice with a handler for Exception stands in front, it answers everything, and more precise handlers in later advices are never asked. Hence put the catch-all in the advice with the lowest priority or everything in one class. Without an order the sequence of several advices is not defined, so state it explicitly.'],
  ['t', 'What should a client be told about an unexpected error, and what not?', 'It gets the status 500, a neutral text and an id. It does not get: the stack trace, class names, SQL, host names, file paths, or the message of the exception, since messages from foreign libraries contain just such things. That is information disclosure: an attacker learns the versions, the structure and the addresses of the internal systems.\nThe id connects both worlds: in the log are the id, the method, the path, the user id and the complete stack trace. If the customer quotes it, you find the entry at once. If distributed tracing is used, the trace id takes this role and leads through all services. Boot’s defaults go in this direction: include-message and include-stacktrace are set to never. A test that triggers an exception with a conspicuous text and checks that it does not appear in the body secures this permanently.'],
  ['t', 'Which errors does a `@RestControllerAdvice` not catch?', 'It is evaluated by the DispatcherServlet, so it only catches what is thrown during its processing: in mapping, argument resolution, interceptors’ preHandle, controller and the services called by it. It does not see exceptions from servlet filters, and therefore neither the 401 and 403 that Spring Security generates in the filter chain. For these there are the AuthenticationEntryPoint and AccessDeniedHandler; they can call the HandlerExceptionResolver to reuse the same handlers.\nAlso not caught: exceptions in @Async methods and scheduled tasks, since they run in other threads without a request; requests that Tomcat rejects itself because they are malformed; and errors after the response has been committed, for example while streaming. For the rest, Boot’s /error endpoint with BasicErrorController is the last net. I make sure that it does not reveal any details.'],
  ['t', '`ResponseStatusException`, `@ResponseStatus`, `ErrorResponseException` or domain exception with advice?', '@ResponseStatus on an exception class is the oldest way: short, but without a body, and it ties the domain to HTTP. ResponseStatusException is practical in small controllers and prototypes: throw new ResponseStatusException(NOT_FOUND, "…"). In a service it is out of place, because a Kafka listener has no use for a status.\nErrorResponseException carries a ProblemDetail and headers. It suits technical components and libraries that should deliver a complete answer, for example a rate limiter with 429 and Retry-After. The rule for application code is the domain exception plus advice: the service stays free of HTTP, the translation is in one place, and the same exception can mean something else in another channel. Since ResponseEntityExceptionHandler also translates the first three into problem+json, the client sees a uniform format even when they are mixed.'],
  ['t', 'How do you log exceptions correctly in a web application?', 'Once, in the place that handles it, so usually in the advice. Whoever logs and throws on at each level has the same error four times in the log and makes counting impossible. The level follows the status: 4xx is the client’s fault and everyday life, so DEBUG or INFO without a stack trace, plus a metric by status and type. 5xx is ERROR with the complete stack trace, because someone has to look at it. An alarm is attached to the rate, not to the single entry.\nThe exception is passed as the last argument, log.error("{} {}", id, path, e); then SLF4J prints the trace with all causes. When wrapping, the original exception must be passed on as the cause. Context such as request id, user id and trace id comes from the MDC. What does not belong in the log: passwords, tokens, card numbers, complete request bodies.'],
  ['t', 'Should domain exceptions be checked or unchecked?', 'In Spring applications unchecked as a rule. Checked exceptions wander through all signatures up to the controller, although nobody in between can do anything with them, and people then catch them with empty blocks or wrap them without sense. They do not fit lambdas and streams. And @Transactional by default rolls back only for RuntimeException and Error: a checked exception leads to a commit, which surprises people at the worst moment.\nThe argument for checked ones is that the compiler reminds you of expected outcomes. For this purpose a sealed result type is more suitable today: Booked, SoldOut and UnknownShow are in the signature, and the switch is checked for completeness. So: expected, equally valid outcomes as a return type; terminations as unchecked exceptions, which the advice translates. Exceptions should carry data, such as the id, not only a text.'],
  ['t', 'How do you translate database exceptions into HTTP responses?', 'Spring translates driver-specific SQLExceptions into its DataAccessException hierarchy, which makes it possible to distinguish causes. OptimisticLockingFailureException means that someone else was faster: 409 with the invitation to reload. Timeouts and an exhausted pool are temporary: 503, possibly with Retry-After. EmptyResultDataAccessException can be a 404, but is better handled with Optional.\nDataIntegrityViolationException needs care. A violated unique index on the e-mail address is a 409. A violated NOT NULL or a string that is too long means that validation is missing, so a bug: 500. That is why I do not translate it globally but in the service that knows the meaning: catch, examine the constraint name, throw EmailTaken with the original as the cause. Everything else goes to the catch-all. Messages of the database never go outside, since they reveal table and column names.'],
  ['t', 'How do you test error handling?', 'With @WebMvcTest, which loads the controller, the advice, Jackson and validation, but no database; the service is a mock that throws the domain exception. I check for each kind of error: the status, the Content-Type application/problem+json, the type, and the additional fields with jsonPath. So the contract is pinned down, and a renamed field is noticed.\nThree tests pay off particularly. First: an unexpected exception with a conspicuous message leads to a 500, and the message does not appear in the body. Second: an invalid request gives 400 with the right field path; this proves that @Valid is present. Third: 401 and 403 have the same format, tested with the security configuration switched on. In addition an integration test against the running server for cases that MockMvc does not simulate, such as the /error page or a filter exception.'],
  ['c', 'Choose the handler', 'Write class `Handlers` with `void add(int order, Class<? extends Throwable> type, String name)` and `String find(Throwable t)`. All handlers with the same `order` form one advice. Go through the advices in ascending order; within an advice the closest type for the exception wins; if nothing fits there, its causes are tried (still within the same advice). Only then comes the next advice. Nothing: `"500"`.', `import java.util.*;
class Handlers {
  private final Map<Class<?>, String> all = new LinkedHashMap<>();
  void add(int order, Class<? extends Throwable> type, String name) { all.put(type, name); }
  String find(Throwable t) {
    for (var e : all.entrySet()) if (e.getKey().isInstance(t)) return e.getValue();
    return "500";
  }
}`, `Handlers h = new Handlers();
h.add(2, Exception.class, "any");
h.add(1, RuntimeException.class, "runtime");
h.add(1, IllegalArgumentException.class, "argument");
h.add(1, java.io.IOException.class, "io");
checkEq("argument", h.find(new NumberFormatException()), "closest type");
checkEq("runtime", h.find(new IllegalStateException()), "supertype");
checkEq("io", h.find(new java.io.FileNotFoundException()), "other branch");
checkEq("io", h.find(new Exception("outer", new java.io.IOException())), "cause in advice 1 before Exception in advice 2");
checkEq("runtime", h.find(new RuntimeException(new java.io.IOException())), "the exception itself before its cause");
checkEq("any", h.find(new InterruptedException()), "second advice");
checkEq("500", h.find(new StackOverflowError()), "nobody");`, `import java.util.*;
class Handlers {
  private final TreeMap<Integer, Map<Class<?>, String>> advices = new TreeMap<>();
  void add(int order, Class<? extends Throwable> type, String name) {
    advices.computeIfAbsent(order, k -> new HashMap<>()).put(type, name);
  }
  String find(Throwable t) {
    for (Map<Class<?>, String> advice : advices.values())
      for (Throwable x = t; x != null; x = x.getCause())
        for (Class<?> c = x.getClass(); c != null; c = c.getSuperclass())
          if (advice.containsKey(c)) return advice.get(c);
    return "500";
  }
}`],
  ['c', 'Nothing internal to the outside', 'Given: `class DomainError extends RuntimeException` with `int status`, `String type`. Write class `Problems` with `Map<String, Object> handle(Throwable t)` and `List<String> log()`. Domain errors: `{detail, status, type}` (sorted), nothing in the log. Everything else: `{detail=Internal error, errorId=E-n, status=500}` with n = 1, 2 …, and in the log `E-n <simple class name>: <message> <- <simple class name>: <message>` along the causes. If a domain error is among the causes, it counts.', `import java.util.*;
class DomainError extends RuntimeException {
  final int status; final String type;
  DomainError(int status, String type, String msg) { super(msg); this.status = status; this.type = type; }
}
class Problems {
  Map<String, Object> handle(Throwable t) { return new TreeMap<>(Map.of("status", 500, "detail", "" + t.getMessage())); }
  List<String> log() { return List.of(); }
}`, `Problems p = new Problems();
checkEq("{detail=Order 7 is missing, status=404, type=order-not-found}", p.handle(new DomainError(404, "order-not-found", "Order 7 is missing")).toString(), "domain error");
checkEq("{detail=taken, status=409, type=mail}", p.handle(new RuntimeException("proxy", new DomainError(409, "mail", "taken"))).toString(), "wrapped");
checkEq("[]", p.log().toString(), "client errors are not logged");
checkEq("{detail=Internal error, errorId=E-1, status=500}", p.handle(new IllegalStateException("password=x", new java.io.IOException("db-7"))).toString(), "unexpected");
checkEq("{detail=Internal error, errorId=E-2, status=500}", p.handle(new NullPointerException()).toString(), "next id");
checkEq("[E-1 IllegalStateException: password=x <- IOException: db-7, E-2 NullPointerException: null]", p.log().toString(), "the log knows everything");`, `import java.util.*;
class DomainError extends RuntimeException {
  final int status; final String type;
  DomainError(int status, String type, String msg) { super(msg); this.status = status; this.type = type; }
}
class Problems {
  private final List<String> log = new ArrayList<>();
  private int next = 1;
  Map<String, Object> handle(Throwable t) {
    List<String> chain = new ArrayList<>();
    for (Throwable x = t; x != null; x = x.getCause()) {
      if (x instanceof DomainError d)
        return new TreeMap<>(Map.of("status", d.status, "type", d.type, "detail", d.getMessage()));
      chain.add(x.getClass().getSimpleName() + ": " + x.getMessage());
    }
    String id = "E-" + next++;
    log.add(id + " " + String.join(" <- ", chain));
    return new TreeMap<>(Map.of("status", 500, "detail", "Internal error", "errorId", id));
  }
  List<String> log() { return log; }
}`],
  ['c', 'Collect instead of stopping', 'Write class `Batch` with `static <T> Report run(List<T> items, Consumer<T> action)`: every item is processed even if others fail. `record Report(int ok, Map<Integer, String> errors)`: index → `simple class name: message`, sorted by index. If more than half of the items fail, `IllegalStateException("batch failed: " + number)` is thrown, with **all** exceptions as suppressed ones. An `Error` must not be caught.', `import java.util.*;
import java.util.function.*;
record Report(int ok, Map<Integer, String> errors) { }
class Batch {
  static <T> Report run(List<T> items, Consumer<T> action) {
    items.forEach(action);
    return new Report(items.size(), Map.of());
  }
}`, `Consumer<String> parse = s -> { if (s.equals("boom")) throw new StackOverflowError(); Integer.parseInt(s); };
checkEq("Report[ok=3, errors={}]", Batch.run(List.of("1", "2", "3"), parse).toString(), "all good");
Report r = Batch.run(Arrays.asList("1", "x", "3", "4"), parse);
checkEq(3, r.ok(), "the rest is processed");
checkEq("{1=NumberFormatException: For input string: \\"x\\"}", r.errors().toString(), "index and reason");
checkEq("Report[ok=0, errors={}]", Batch.run(List.<String>of(), parse).toString(), "empty list");
checkEq(1, Batch.run(List.of("1", "x"), parse).errors().size(), "exactly half is still permitted");
String msg = ""; int suppressed = 0;
try { Batch.run(List.of("a", "b", "1"), parse); } catch (IllegalStateException e) { msg = e.getMessage(); suppressed = e.getSuppressed().length; }
checkEq("batch failed: 2", msg, "too many errors");
checkEq(2, suppressed, "none is lost");
boolean error = false;
try { Batch.run(List.of("1", "boom", "2"), parse); } catch (StackOverflowError e) { error = true; }
check(error, "an Error goes through");`, `import java.util.*;
import java.util.function.*;
record Report(int ok, Map<Integer, String> errors) { }
class Batch {
  static <T> Report run(List<T> items, Consumer<T> action) {
    Map<Integer, String> errors = new TreeMap<>();
    List<Exception> caught = new ArrayList<>();
    for (int i = 0; i < items.size(); i++) {
      try { action.accept(items.get(i)); }
      catch (RuntimeException e) {                        // not Throwable: an Error is nothing for a batch
        errors.put(i, e.getClass().getSimpleName() + ": " + e.getMessage());
        caught.add(e);
      }
    }
    if (caught.size() * 2 > items.size()) {
      var all = new IllegalStateException("batch failed: " + caught.size());
      caught.forEach(all::addSuppressed);
      throw all;
    }
    return new Report(items.size() - caught.size(), errors);
  }
}`],
],
'pagination-sorting': [
  ['m', 'Which page does `?page=1&size=20` request in Spring Data by default?', ['The first', 'The last', 'All rows', 'The second'], 3, 'Pages are counted from 0.'],
  ['m', 'What is the default upper limit for `size` in the Pageable resolver?', ['20', '100', 'No limit', '2000'], 3, 'max-page-size is 2000; set it lower for your API.'],
  ['m', 'What happens with `size=1000000` if the maximum is 100?', ['Status 400', 'OutOfMemoryError', 'Status 413', 'The size is silently cut to 100'], 3, 'The resolver caps it and gives no error.'],
  ['m', 'What does a repository method returning `Page<T>` do in addition to the SELECT?', ['It runs a count query', 'It locks the table', 'It caches the result', 'It loads the next page'], 0, 'The total has to come from somewhere; on the last page it can often be calculated.'],
  ['m', 'How does `Slice` know whether more rows follow?', ['By a count query', 'From the statistics', 'It asks for one row more than the size', 'It does not know'], 2, 'The additional row is cut off before the answer.'],
  ['m', 'What is wrong with `ORDER BY price LIMIT 20 OFFSET 20`?', ['OFFSET must come before LIMIT', 'Rows with the same price have no fixed order', 'price needs an index or it fails', 'Nothing'], 1, 'A unique last key such as id is missing.'],
  ['m', 'Why is `OFFSET 100000` slow even with an index?', ['The index is not used for ORDER BY', 'The network is slow', 'OFFSET locks rows', 'The database must walk over 100 000 entries and discard them'], 3, 'A B-tree does not know how many entries lie to the left of a position.'],
  ['m', 'Someone deletes a row of page 1 after you have read it with OFFSET. What happens on page 2?', ['One row is missed', 'One row comes twice', 'Status 409', 'Nothing'], 0, 'Everything moves up by one, so the first row of page 2 is now on page 1.'],
  ['m', 'Which condition belongs to `ORDER BY created DESC, id DESC`?', ['created < ? AND id < ?', 'id < ?', '(created, id) < (?, ?)', 'created <= ?'], 2, 'The row comparison goes by created first and by id for equal values.'],
  ['m', 'Which index suits this keyset query best?', ['(created, id)', '(id, created)', '(id)', '(title)'], 0, 'The same columns in the same order; a B-tree can be read in both directions.'],
  ['m', 'What does “opaque cursor” mean?', ['It is encrypted', 'The client sends it back unchanged and does not interpret it', 'It is valid for one second', 'It contains the page number'], 1, 'So the server may change the content later.'],
  ['m', 'A client sends a broken cursor. Which status is right?', ['200 with page 1', '404', '500', '400'], 3, 'It is an invalid input like any other.'],
  ['m', 'Why should you not return `Page<T>` directly as JSON?', ['Jackson cannot do it', 'The form follows the implementation class PageImpl and is not a stable contract', 'It is too fast', 'The total is missing'], 1, 'Spring Data itself warns about it; use PagedModel or an own record.'],
  ['m', 'Which fields does the JSON of `PagedModel` have at the top level?', ['items and next', 'pageable and sort', 'content and page', 'data and meta'], 2, 'page holds size, number, totalElements and totalPages.'],
  ['m', 'What danger lies in an unrestricted `sort` parameter?', ['SQL injection through every property', 'Sorting by unindexed or secret fields', 'The JSON becomes invalid', 'None, Spring checks it'], 1, 'Spring Data only accepts existing properties, but all of them, including nested ones.'],
  ['m', 'Hibernate gets `JOIN FETCH o.items` with a limit of 20. What does it do by default?', ['It loads all rows and cuts in memory', 'It loads 20 orders with LIMIT', 'It throws an exception', 'It loads 20 items'], 0, 'It only logs a warning; fail_on_pagination_over_collection_fetch makes it an error.'],
  ['m', 'What does keyset pagination not offer?', ['A stable sequence', 'A jump to page 17', 'Constant cost', 'A next page'], 1, 'You can only go on from a known position.'],
  ['m', 'Which type is used for the position in the Scroll API of Spring Data?', ['Cursor', 'PageRequest', 'Offset', 'ScrollPosition'], 3, 'ScrollPosition.keyset() or .offset(); the result is a Window.'],
  ['m', 'Which list suits OFFSET and `Page`?', ['An admin table with a few thousand rows and page numbers', 'A chat history', 'An export of 50 million rows', 'A news feed'], 0, 'Jumping and a total are wanted, and depth is no problem.'],
  ['m', 'What does `page.map(ProductView::of)` return?', ['A List', 'A Stream', 'A Page with DTOs and the same numbers', 'A new query'], 2, 'Only the content is converted, total and position remain.'],
  ['o', `import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) {
    Pageable p = PageRequest.of(3, 25);
    System.out.println(p.getOffset() + " " + p.next().getOffset() + " " + p.first().getOffset());
  }
}`, ['75 100 0', '3 4 0', '50 75 0', '75 100 1'], 0, 'offset = page × size, counted from 0.', { lib: 'Spring Data Commons 4.2' }],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) {
    Page<String> p = new PageImpl<>(List.of("k"), PageRequest.of(2, 10), 21);
    System.out.println(p.getTotalPages() + " " + p.getNumberOfElements() + " " + p.hasNext() + " " + p.isLast());
  }
}`, ['2 1 false true', '3 1 false true', '3 21 true false', '3 10 false true'], 1, '21 rows in pages of 10 are three pages; page 2 is the last one with one row.', { lib: 'Spring Data Commons 4.2' }],
  ['o', `import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) {
    Sort s = Sort.by("price").descending().and(Sort.by("id"));
    System.out.println(s + " | " + s.reverse() + " | " + Sort.unsorted().isSorted());
  }
}`, ['price: DESC | price: ASC | false', 'price: DESC,id: DESC | price: ASC,id: ASC | false', 'price: DESC,id: ASC | price: ASC,id: DESC | false', 'price: DESC,id: ASC | id: ASC,price: DESC | true'], 2, 'reverse() turns each direction, the order of the keys remains.', { lib: 'Spring Data Commons 4.2' }],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.support.PageableExecutionUtils;

public class Main {
  public static void main(String[] args) {
    int[] counts = {0};
    PageableExecutionUtils.getPage(List.of(1, 2, 3), PageRequest.of(0, 3), () -> { counts[0]++; return 9; });
    var last = PageableExecutionUtils.getPage(List.of(1, 2), PageRequest.of(4, 3), () -> { counts[0]++; return 99; });
    System.out.println(counts[0] + " " + last.getTotalElements());
  }
}`, ['2 99', '1 99', '0 14', '1 14'], 3, 'A partly filled page is the last one: 4 × 3 + 2 = 14 without a count.', { lib: 'Spring Data Commons 4.2' }],
  ['o', `List<Integer> rows = new ArrayList<>(List.of(9, 8, 7, 6, 5, 4));
var first = rows.stream().limit(2).toList();
rows.remove(Integer.valueOf(9));
var second = rows.stream().skip(2).limit(2).toList();
System.out.println(first + " " + second);`, ['[9, 8] [7, 6]', '[9, 8] [6, 5]', '[9, 8] [8, 7]', '[8, 7] [6, 5]'], 1, 'After the deletion everything moves up: 7 is never shown.'],
  ['o', `List<Integer> rows = new ArrayList<>(List.of(9, 8, 7, 6, 5, 4));
var first = rows.stream().limit(2).toList();
int last = first.getLast();
rows.addFirst(10);
var second = rows.stream().filter(x -> x < last).limit(2).toList();
System.out.println(first + " " + second);`, ['[9, 8] [8, 7]', '[10, 9] [8, 7]', '[9, 8] [7, 6]', '[9, 8] [6, 5]'], 2, 'The condition refers to the value, not to the position, so the insert does not matter.'],
  ['o', `String cursor = Base64.getUrlEncoder().withoutPadding().encodeToString("4:7".getBytes());
System.out.println(cursor + " " + new String(Base64.getUrlDecoder().decode(cursor)));
try { Base64.getUrlDecoder().decode("no cursor!"); } catch (IllegalArgumentException e) { System.out.println("400"); }`, ['NDo3 4:7\n400', 'NDo3= 4:7\n400', '4:7 NDo3\n400', 'NDo3 4:7'], 0, 'Base64 is only encoding; invalid characters lead to an IllegalArgumentException.'],
  ['o', `int size = 3;
var db = List.of(1, 2, 3, 4, 5, 6, 7);
for (int from = 0; ; from += size) {
  var rows = db.stream().skip(from).limit(size + 1).toList();
  boolean more = rows.size() > size;
  System.out.print((more ? rows.subList(0, size) : rows) + (more ? " > " : " end"));
  if (!more) break;
}`, ['[1, 2, 3, 4] > [5, 6, 7] end', '[1, 2, 3] > [5, 6, 7] end', '[1, 2, 3] > [4, 5, 6] > [7] end', '[1, 2, 3] > [4, 5, 6] > [7] > [] end'], 2, 'The fourth row only answers the question whether there is more.'],
  ['o', `record P(int price, int id) { }

public class Main {
  public static void main(String[] args) {
    var rows = java.util.List.of(new P(5, 1), new P(5, 2), new P(5, 3), new P(8, 4));
    var last = rows.get(1);
    System.out.println(rows.stream().filter(p -> p.price() > last.price()).count() + " "
        + rows.stream().filter(p -> p.price() >= last.price()).count() + " "
        + rows.stream().filter(p -> p.price() > last.price() || p.price() == last.price() && p.id() > last.id()).count());
  }
}`, ['2 4 2', '1 4 2', '1 2 2', '1 4 1'], 1, 'Only the condition with the id gives exactly the two remaining rows: #3 and #4.'],
  ['o', `import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) {
    for (int[] a : new int[][] {{0, 0}, {-1, 5}})
      try { System.out.println(PageRequest.of(a[0], a[1])); }
      catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, ['Page index must not be less than zero\nPage size must not be less than one', 'Page request [number: 0, size 0, sort: UNSORTED]\nPage index must not be less than zero', 'null\nnull', 'Page size must not be less than one\nPage index must not be less than zero'], 3, 'PageRequest itself is strict; only the web resolver corrects silently.', { lib: 'Spring Data Commons 4.2' }],
  ['o', `int total = 0, pageSize = 10;
for (int page = 0; page < 10; page++) total += page * pageSize + pageSize;   // rows read with OFFSET
System.out.println(total + " " + 10 * pageSize);`, ['100 100', '450 100', '550 100', '1000 100'], 2, '10 + 20 + … + 100 = 550 rows read for 100 delivered: quadratic growth.'],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) {
    Pageable p = PageRequest.of(0, 2);
    Slice<String> s = new SliceImpl<>(List.of("a", "b"), p, true);
    System.out.println(s.hasNext() + " " + s.nextPageable().getPageNumber() + " " + s.map(String::toUpperCase).getContent()
        + " " + new SliceImpl<>(List.of("c"), p, false).nextPageable().isPaged());
  }
}`, ['true 1 [A, B] false', 'true 0 [A, B] true', 'false 1 [a, b] false', 'true 1 [A, B] true'], 0, 'After the last slice, nextPageable() is Pageable.unpaged().', { lib: 'Spring Data Commons 4.2' }],
  ['t', 'Compare offset and keyset pagination.', 'With OFFSET the client names a position by number: skip 40, give me 20. That is simple, allows jumping to any page and works with every sort order. But the database has to read and discard everything before the position, so the cost grows with the depth, and inserts or deletes between two requests shift the list: rows appear twice or are missed.\nKeyset names the position by value: give me 20 rows after (created, id) = (…). With an index on these columns the database goes straight there, the cost is the same on every page, and inserts do not disturb. In exchange there is no jump to page 17, backwards needs the reversed query, and each sort order needs an index. I take OFFSET for small tables with page numbers and keyset for feeds, exports and public APIs.'],
  ['t', 'What is the difference between `Page`, `Slice` and `List` as a return type of a repository method?', 'All three receive a Pageable and limit the rows. A List only contains the rows; the caller does not learn whether there is more. A Slice asks for one row more than requested and so knows hasNext, without a second query. A Page additionally sends a count query with the same conditions, so it knows the number of elements and pages.\nThe count is the decisive point. On a table with millions of rows and a filter, counting all matches can take a hundred times longer than fetching twenty of them. If the interface shows “load more”, Slice is right. If page numbers are required, Page, and for complicated queries an own, simplified countQuery in @Query. Spring Data saves the count if it can calculate the total: on an incomplete page.'],
  ['t', 'How do you protect a list endpoint against misuse?', 'First by limits: a default size, a maximum size that I set far below the 2000 of Spring Data, and possibly a maximum depth for OFFSET. Too large values are either cut or answered with 400; I prefer 400 for public APIs because silent cutting makes clients believe they have everything.\nSecond by an allow-list for sort fields and filters. Without it, clients can sort by unindexed columns, join further tables through nested properties, or draw conclusions about secret fields from the order. Third, the response only contains DTOs. Fourth, cursors are input: decode with error handling, bind as parameters, and take tenant and user from the login, never from the cursor. In addition come rate limiting and a timeout for the query.'],
  ['t', 'Why does the sort order have to be unique, and how do you ensure it?', 'SQL guarantees an order only with regard to the columns in ORDER BY. If several rows are equal there, their mutual order is open and may differ between two executions, for example because of another plan or parallel workers. With pagination each page is its own execution. A row can then be at the end of page 1 in one and at the start of page 2 in the other, so it appears twice, and another one never appears.\nThe remedy is a unique last key, normally the primary key: ORDER BY price DESC, id. In the controller I add it to the Sort from the request if it is missing. For keyset this is not optional, because the cursor has to describe exactly one row. The index should contain the same columns in the same order.'],
  ['t', 'Explain how a cursor is built and what has to be observed.', 'The cursor contains the values of the sort columns of the last delivered row, for example created and id, perhaps also the direction and a hash of the filters. It is serialised and encoded in Base64url so that it fits into a URL. The client treats it as opaque: it sends back exactly what it received in the field next. This gives the server the freedom to change the format.\nBase64 is neither encryption nor a signature. So the server checks the content, answers a broken cursor with 400, and binds values as query parameters. Nothing relevant to security may be taken from it, such as the tenant. If manipulation is to be recognised, an HMAC is added. Sort columns must be NOT NULL, and a cursor loses its validity if the sorting changes; I write both in the documentation.'],
  ['t', 'What is wrong with returning `PageImpl` as JSON, and what do you do instead?', 'PageImpl is an implementation class. Jackson serialises all its getters, so that the JSON contains content but also pageable, sort, first, last, empty and others, partly duplicated. Nobody has designed this form, and it may change with a version of Spring Data; the library logs a warning itself. Clients nevertheless rely on it as soon as it exists.\nInstead I return PagedModel, available since Spring Data 3.3, with content and a small page object, or I switch it on globally with pageSerializationMode = VIA_DTO. Alternatively an own record, for example items and next for cursors. Before that, page.map converts the entities into DTOs, so that no lazy collections and no internal columns get into the response.'],
  ['t', 'What problem occurs with a limit and a fetch join on a collection in Hibernate?', 'A join with a collection multiplies the rows: an order with five items gives five rows. A LIMIT in SQL counts these rows and would cut an order in the middle. Hibernate therefore leaves out the limit, loads all matching orders with all items and applies the limit in memory. Only a warning in the log points to it. With test data everything is fine, in production the heap fills up.\nSolutions: two queries, first the ids of the page with ORDER BY and LIMIT, then the orders with JOIN FETCH for these ids, sorted again. Or the orders with a limit and the items by batch fetching, which turns N additional queries into one. Or a projection for the list view. I set hibernate.query.fail_on_pagination_over_collection_fetch to true so that the case is noticed in the test.'],
  ['t', 'How would you export ten million rows over an API?', 'Not with OFFSET: page after page would read 1 + 2 + 3 … pages, and changes during the export would lead to duplicates and gaps. With keyset by the primary key each block costs the same: WHERE id > ? ORDER BY id LIMIT 5000. The client can continue after an interruption with the last cursor. Rows that are added later are at the end; for a fixed state I additionally limit by the highest id or a timestamp at the start.\nOn the server side I stream instead of collecting, with a StreamingResponseBody and a fetch size, and use projections instead of entities so that the persistence context does not grow. For really large exports an asynchronous job is better: POST /exports returns 202 and a status URL, the file ends up in object storage, and the client downloads it by a signed link.'],
  ['t', 'A total number is desired, but the count query is slow. What are your options?', 'First I ask whether the number is needed at all. “There is more” from a Slice is often sufficient. Then: does it have to be exact? PostgreSQL delivers an estimate from the statistics (reltuples or the row estimate of EXPLAIN), and many search pages show “about 12 000” or “1000+”. For the latter one counts at most 1001 rows in a subquery with a limit, which keeps the cost bounded.\nIf it has to be exact, the count query can be simplified: leave out joins that do not change the number, in Spring Data with countQuery in @Query. An index-only scan on a suitable index helps. The result can be cached for some seconds per filter, or a counter is maintained in a table. Finally the count can be moved to its own endpoint, so that the list is displayed immediately.'],
  ['t', 'How do you test pagination?', 'I test properties rather than single pages. Walk through all pages and compare: every row exactly once, in the right order, no gap. The test data contain many equal sort values, since the bug of the missing tie-breaker only shows there. Then edge cases: an empty table, exactly one full page, one row more, the last page, a page beyond the end.\nSecond, changes between two requests: insert a row at the top and delete one, and then check that keyset neither repeats nor loses anything. Third, the input: size 0, negative, huge, an unknown sort field, a broken cursor; expected are limits or 400, never 500. Finally I count the SQL statements in a test with a real database through Testcontainers, so that an additional count or an N+1 is noticed.'],
  ['c', 'Slice from any source', 'Write `record Slice<T>(List<T> items, boolean hasNext)` and class `Pager` with `static <T> Slice<T> slice(IntFunction<List<T>> firstRows, int page, int size)`. `firstRows.apply(n)` gives the first n rows of the query (fewer if there are not so many). Ask **only once** and for no more rows than needed. `size` is cut to 1 … 50, a negative `page` becomes 0.', `import java.util.*;
import java.util.function.*;
record Slice<T>(List<T> items, boolean hasNext) { }
class Pager {
  static <T> Slice<T> slice(IntFunction<List<T>> firstRows, int page, int size) {
    return new Slice<>(firstRows.apply(size), true);
  }
}`, `List<Integer> asked = new ArrayList<>();
IntFunction<List<Integer>> db = n -> { asked.add(n); return IntStream.rangeClosed(1, Math.min(n, 120)).boxed().toList(); };
checkEq("Slice[items=[1, 2, 3], hasNext=true]", Pager.slice(db, 0, 3).toString(), "first page");
checkEq("[4]", asked.toString(), "one row more, one query");
checkEq("Slice[items=[7, 8, 9], hasNext=true]", Pager.slice(db, 2, 3).toString(), "third page");
checkEq("Slice[items=[119, 120], hasNext=false]", Pager.slice(db, 59, 2).toString(), "exactly full last page");
checkEq("Slice[items=[], hasNext=false]", Pager.slice(db, 500, 10).toString(), "beyond the end");
checkEq(50, Pager.slice(db, 0, 100000).items().size(), "maximum");
checkEq("[1]", Pager.slice(db, -3, 0).items().toString(), "negative page, size 0");`, `import java.util.*;
import java.util.function.*;
record Slice<T>(List<T> items, boolean hasNext) { }
class Pager {
  static <T> Slice<T> slice(IntFunction<List<T>> firstRows, int page, int size) {
    int s = Math.clamp(size, 1, 50), from = Math.max(page, 0) * s;
    List<T> rows = firstRows.apply(from + s + 1);
    if (rows.size() <= from) return new Slice<>(List.of(), false);
    boolean more = rows.size() > from + s;
    return new Slice<>(List.copyOf(rows.subList(from, more ? from + s : rows.size())), more);
  }
}`],
  ['c', 'Keyset with equal values', 'Given `record Item(int price, long id)`. Write class `Catalog` with `Catalog(List<Item> items)` and `Result page(String cursor, int limit)`, `record Result(List<Long> ids, String next)`. Order: price **descending**, for equal prices id **ascending**. `cursor` null = start; `next` null = no more rows. Cursor format: Base64url without padding of `price:id`. A broken cursor: `IllegalArgumentException("bad cursor")`.', `import java.util.*;
record Item(int price, long id) { }
record Result(List<Long> ids, String next) { }
class Catalog {
  private final List<Item> items;
  Catalog(List<Item> items) { this.items = items.stream().sorted(Comparator.comparingInt(Item::price).reversed()).toList(); }
  Result page(String cursor, int limit) {
    int max = cursor == null ? Integer.MAX_VALUE : Integer.parseInt(cursor);
    var rows = items.stream().filter(i -> i.price() < max).limit(limit).toList();
    return new Result(rows.stream().map(Item::id).toList(), rows.isEmpty() ? null : "" + rows.getLast().price());
  }
}`, `Catalog c = new Catalog(List.of(new Item(5, 3), new Item(9, 7), new Item(5, 1), new Item(5, 2), new Item(5, 4), new Item(1, 9)));
Result a = c.page(null, 2);
checkEq("[7, 1]", a.ids().toString(), "price descending, id ascending");
checkEq("5:1", new String(Base64.getUrlDecoder().decode(a.next())), "cursor of the last row");
check(!a.next().contains("="), "without padding");
Result b = c.page(a.next(), 2);
checkEq("[2, 3]", b.ids().toString(), "goes on within the same price");
Result d = c.page(b.next(), 2);
checkEq("[4, 9]", d.ids().toString(), "last rows");
checkEq(null, d.next(), "exactly full, but nothing follows");
checkEq("[]", c.page(Base64.getUrlEncoder().withoutPadding().encodeToString("0:0".getBytes()), 5).ids().toString(), "behind the end");
for (String bad : List.of("%%%", "YWJj", "")) {
  String msg = "";
  try { c.page(bad, 2); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
  checkEq("bad cursor", msg, "broken: " + bad);
}`, `import java.util.*;
record Item(int price, long id) { }
record Result(List<Long> ids, String next) { }
class Catalog {
  private static final Comparator<Item> ORDER = Comparator.comparingInt(Item::price).reversed().thenComparingLong(Item::id);
  private final TreeSet<Item> index = new TreeSet<>(ORDER);
  Catalog(List<Item> items) { index.addAll(items); }

  Result page(String cursor, int limit) {
    var rest = cursor == null ? index : index.tailSet(decode(cursor), false);
    var rows = rest.stream().limit(limit + 1L).toList();
    boolean more = rows.size() > limit;
    if (more) rows = rows.subList(0, limit);
    return new Result(rows.stream().map(Item::id).toList(), more ? encode(rows.getLast()) : null);
  }
  private static String encode(Item i) {
    return Base64.getUrlEncoder().withoutPadding().encodeToString((i.price() + ":" + i.id()).getBytes());
  }
  private static Item decode(String cursor) {
    try {
      String[] p = new String(Base64.getUrlDecoder().decode(cursor)).split(":");
      return new Item(Integer.parseInt(p[0]), Long.parseLong(p[1]));
    } catch (IllegalArgumentException | ArrayIndexOutOfBoundsException e) {
      throw new IllegalArgumentException("bad cursor", e);
    }
  }
}`],
  ['c', 'Safe sort parameters', 'Write class `SortParser` with `SortParser(Map<String, String> columns)` (API name → column) and `String orderBy(List<String> params)`. Each parameter: `name`, `name,asc` or `name,desc` (direction in any case). Result such as `ORDER BY p.cents DESC, p.id`; ascending without a suffix. If the column of the API name `id` is not included, it is appended at the end. A repeated field counts once (the first wins). Unknown field or direction: `IllegalArgumentException("cannot sort by " + parameter)`.', `import java.util.*;
class SortParser {
  SortParser(Map<String, String> columns) { }
  String orderBy(List<String> params) { return "ORDER BY " + String.join(", ", params).replace(',', ' '); }
}`, `SortParser p = new SortParser(Map.of("id", "p.id", "price", "p.cents", "name", "p.name"));
checkEq("ORDER BY p.id", p.orderBy(List.of()), "default");
checkEq("ORDER BY p.cents DESC, p.id", p.orderBy(List.of("price,desc")), "tie-breaker is added");
checkEq("ORDER BY p.name, p.cents DESC, p.id", p.orderBy(List.of("name", "price,DESC")), "several");
checkEq("ORDER BY p.id DESC", p.orderBy(List.of("id,desc")), "id is already there");
checkEq("ORDER BY p.cents, p.id", p.orderBy(List.of("price,asc", "price,desc")), "the first one wins");
for (String bad : List.of("password", "price,down", "price;DROP TABLE x", "p.cents", "", "price,desc,x")) {
  String msg = "";
  try { p.orderBy(List.of(bad)); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
  checkEq("cannot sort by " + bad, msg, "refused");
}`, `import java.util.*;
class SortParser {
  private final Map<String, String> columns;
  SortParser(Map<String, String> columns) { this.columns = Map.copyOf(columns); }

  String orderBy(List<String> params) {
    var keys = new LinkedHashMap<String, String>();            // API name -> direction
    for (String param : params) {
      String[] s = param.split(",", -1);
      String dir = s.length == 1 ? "asc" : s[1].toLowerCase(Locale.ROOT);
      if (s.length > 2 || !columns.containsKey(s[0]) || !dir.equals("asc") && !dir.equals("desc"))
        throw new IllegalArgumentException("cannot sort by " + param);
      keys.putIfAbsent(s[0], dir);
    }
    keys.putIfAbsent("id", "asc");
    var out = new StringJoiner(", ", "ORDER BY ", "");
    keys.forEach((name, dir) -> out.add(columns.get(name) + (dir.equals("desc") ? " DESC" : "")));
    return out.toString();
  }
}`],
],
'api-versioning': [
  ['m', 'Since which version do Spring’s mapping annotations have the attribute `version`?', ['Spring Framework 5', 'Spring Framework 6', 'Spring Framework 7', 'Only Spring Cloud has it'], 2, 'Spring Framework 7 and Spring Boot 4 brought API versioning.'],
  ['m', 'What does `version = "1.2+"` mean?', ['From 1.2 on, until a method with a higher version exists', 'Exactly 1.2', 'Everything up to 1.2', '1.2 or no version'], 0, 'It is called a baseline version.'],
  ['m', 'What does a method without `version` serve?', ['Only requests without a version', 'All versions', 'Only the newest', 'Nothing as soon as versioning is active'], 1, 'Most endpoints never change and need no version.'],
  ['m', 'Which change breaks existing clients?', ['A new endpoint', 'A new optional query parameter', 'An additional response field', 'A response field that may now be null'], 3, 'Programs that rely on the value fail.'],
  ['m', 'Methods exist for 1.0 and 1.1+, published are 1.0 and 1.1. What does 1.5 get?', ['The method 1.1+', '404', '400', 'The method 1.0'], 2, 'A version nobody has published is refused, although the baseline would match.'],
  ['m', 'How does the client learn in a standard way that a version ends on a certain date?', ['Header Sunset', 'Status 299', 'Header Expires', 'Field "old" in the JSON'], 0, 'RFC 8594; Deprecation (RFC 9745) says since when it is outdated.'],
  ['m', 'Which property switches on the version in a header in Boot 4?', ['server.api.version=header', 'spring.mvc.apiversion.use.header=API-Version', 'spring.web.version=API-Version', 'spring.mvc.versioning=true'], 1, 'In addition there are .default, .supported and .required.'],
  ['m', 'Which response header is necessary if the version is in a request header and responses are cached?', ['ETag', 'Age', 'Pragma', 'Vary: API-Version'], 3, 'Otherwise the cache delivers the form for version 1 to clients of version 2.'],
  ['m', 'How does `SemanticApiVersionParser` read the text `1`?', ['As an error', 'As 0.0.1', 'As 1.0.0', 'As “the newest 1.x”'], 2, 'Missing parts count as 0.'],
  ['m', 'What happens by default if the version is missing and no default is set?', ['400', 'The newest version answers', '404', 'The oldest version answers'], 0, 'MissingApiVersionException; with setVersionRequired(false) the newest method would answer.'],
  ['m', 'What speaks for the version in the path?', ['It is the only one allowed by REST', 'It is visible and easy to try and to route', 'The URLs of resources remain the same', 'It needs no documentation'], 1, 'The price is that the URL of the same resource changes.'],
  ['m', 'What is a sensible structure inside the application?', ['One database per version', 'A copy of the project per version', 'if (version == 1) in the service', 'One service, a DTO and a mapper per version'], 3, 'Versions concern the outer form.'],
  ['m', 'How does a `RestClient` send a version with a single call?', ['.apiVersion("1.2")', '.version(1.2)', '.accept("1.2")', '.tag("1.2")'], 0, 'An ApiVersionInserter in the builder says where it goes.'],
  ['m', 'Why is “no version = newest version” dangerous?', ['It is slower', 'It violates RFC 9110', 'Each release silently changes the form for old clients', 'Caches do not work'], 2, 'The client has done nothing and nevertheless breaks.'],
  ['m', 'You want to switch off 1.0. What do you do first?', ['Delete the code', 'Measure who still uses it and announce the end', 'Return 500', 'Rename 1.0 to 1.1'], 1, 'Headers, metrics by client, then contact the remaining ones.'],
  ['m', 'Two methods have the same path and both `version = "1.0"`. What happens?', ['The first one wins', 'Status 400', 'Both run', 'The start fails because of an ambiguous mapping'], 3, 'The version is part of the mapping condition; equal conditions are duplicates.'],
  ['m', 'With which setting does `/api/v2/orders` work?', ['usePathSegment(0)', 'usePathSegment(1)', 'useQueryParam("v")', 'useRequestHeader("v2")'], 1, 'Segments count from 0: api is 0, v2 is 1.'],
  ['m', 'What is a “brownout” before a switch-off?', ['A short planned outage of the old version that wakes the last clients', 'A slow database', 'A power failure', 'A redirect to the new version'], 0, 'Better ten minutes today than a permanent failure without warning.'],
  ['m', 'How did people usually distinguish versions before Spring 7 without additional code?', ['With @Version', 'With @Profile', 'With path prefixes or `headers = "API-Version=1"` in the mapping', 'With a servlet per version'], 2, 'headers and params are conditions too, but know no baseline.'],
  ['m', 'Which version comparison is right?', ['1.10 < 1.9', '1.10 = 1.1', '2.0 < 1.10', '1.10 > 1.9'], 3, 'Parts are compared as numbers.'],
  ['o', `System.out.println("1.10".compareTo("1.9") > 0);
System.out.println(Integer.compare(10, 9) > 0);`, ['true\ntrue', 'false\ntrue', 'true\nfalse', 'false\nfalse'], 1, 'As texts, "1" comes before "9"; as numbers 10 is larger.'],
  ['o', `import org.springframework.web.accept.SemanticApiVersionParser;

public class Main {
  public static void main(String[] args) {
    var p = new SemanticApiVersionParser();
    System.out.println(p.parseVersion("2") + " " + p.parseVersion("v1.3"));
    System.out.println(p.parseVersion("1.2").equals(p.parseVersion("1.2.0")));
  }
}`, ['2 1.3\nfalse', '2.0.0 v1.3.0\ntrue', '2.0.0 1.3.0\nfalse', '2.0.0 1.3.0\ntrue'], 3, 'Always three numbers; a leading v is ignored.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `var handlers = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c"));
System.out.println(handlers.floorEntry(25).getValue() + handlers.floorEntry(30).getValue() + handlers.floorEntry(5));`, ['bcnull', 'ccnull', 'bca', 'bbnull'], 0, 'floorEntry gives the highest key that is not larger: exactly the baseline rule.'],
  ['o', `import java.util.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController
class C {
  @GetMapping(path = "/p", headers = "V=1") String one() { return "one"; }
  @GetMapping(path = "/p", headers = "V=2") String two() { return "two"; }
  @GetMapping("/p") String none() { return "none"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String v : List.of("1", "2", "3"))
      System.out.print(mvc.perform(get("/p").header("V", v)).andReturn().getResponse().getContentAsString() + " ");
  }
}`, ['one two two ', 'none none none ', 'one two none ', 'one two  '], 2, 'The way before Spring 7: a more precise condition wins, unknown values fall to the general method.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `record V1(String name) { }
record V2(String firstName, String lastName) {
  V1 old() { return new V1(firstName + " " + lastName); }
}

public class Main {
  public static void main(String[] args) {
    var c = new V2("Asha", "Rao");
    System.out.println(c + " " + c.old());
  }
}`, ['V2[Asha, Rao] V1[Asha Rao]', 'V2[firstName=Asha, lastName=Rao] V1[name=Asha Rao]', 'V2[firstName=Asha, lastName=Rao] V2[name=Asha Rao]', 'V1[name=Asha Rao] V1[name=Asha Rao]'], 1, 'One model, two forms: the mapper lies at the edge.'],
  ['o', `import java.util.*;
import org.springframework.web.client.*;
import org.springframework.test.web.client.MockRestServiceServer;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

public class Main {
  public static void main(String[] args) {
    var b = RestClient.builder().baseUrl("http://x").defaultApiVersion("1.0")
        .apiVersionInserter(ApiVersionInserter.useQueryParam("v"));
    var server = MockRestServiceServer.bindTo(b).build();
    for (int i = 0; i < 2; i++)
      server.expect(r -> System.out.print(r.getURI() + " ")).andRespond(withSuccess());
    var c = b.build();
    c.get().uri("/a").retrieve().toBodilessEntity();
    c.get().uri("/a").apiVersion("1.2").retrieve().toBodilessEntity();
  }
}`, ['http://x/a http://x/a?v=1.2 ', 'http://x/v1.0/a http://x/v1.2/a ', 'http://x/a?v=1.0 http://x/a?v=1.0&v=1.2 ', 'http://x/a?v=1.0 http://x/a?v=1.2 '], 3, 'The default applies if the call names no version of its own.', { lib: 'Spring MVC 7.1 (spring-web, spring-test)' }],
  ['o', `var published = new TreeSet<>(List.of("1.0", "1.1", "1.2"));
String requested = "1.3";
System.out.println(published.contains(requested) ? "ok" : "400, newest is " + published.last());`, ['400, newest is 1.2', 'ok', '400, newest is 1.0', '400, newest is 1.3'], 0, 'Only published versions are accepted.'],
  ['o', `import java.time.*;

public class Main {
  public static void main(String[] args) {
    var deprecated = ZonedDateTime.of(2026, 9, 1, 0, 0, 0, 0, ZoneOffset.UTC);
    System.out.println("@" + deprecated.toEpochSecond());
    System.out.println(java.time.format.DateTimeFormatter.RFC_1123_DATE_TIME.format(deprecated.plusMonths(6)));
  }
}`, ['@1788220800\n2027-03-01T00:00Z', '@1788220800000\nMon, 1 Mar 2027 00:00:00 GMT', '@1788220800\nMon, 1 Mar 2027 00:00:00 GMT', '1788220800\nMon, 1 Mar 2027'], 2, 'Deprecation uses Unix seconds with an @, Sunset the HTTP date format.'],
  ['o', `String path = "/api/v2/orders/7";
String[] segments = path.substring(1).split("/");
System.out.println(segments[0] + " " + segments[1] + " " + segments.length);`, ['/api v2 4', 'api v2 4', 'api v2 3', ' api 5'], 1, 'Without the leading slash, api is segment 0 and the version is segment 1.'],
  ['o', `var old = Set.of("id", "name");
var now = Set.of("id", "firstName", "lastName", "name");
var removed = new TreeSet<>(old); removed.removeAll(now);
var added = new TreeSet<>(now); added.removeAll(old);
System.out.println(removed.isEmpty() ? "compatible +" + added : "breaking -" + removed);`, ['breaking -[name]', 'compatible +[]', 'breaking -[firstName, lastName]', 'compatible +[firstName, lastName]'], 3, 'Nothing was removed, two fields were added.'],
  ['o', `sealed interface Answer permits Ok, Bad { }
record Ok(String body, boolean old) implements Answer { }
record Bad(String why) implements Answer { }

public class Main {
  static Answer answer(int v) { return v == 1 ? new Ok("x", true) : v == 2 ? new Ok("y", false) : new Bad("v" + v); }
  public static void main(String[] args) {
    for (int v = 1; v <= 3; v++)
      System.out.print(switch (answer(v)) {
        case Ok(String b, boolean old) when old -> b + "+Sunset ";
        case Ok(String b, boolean old) -> b + " ";
        case Bad(String why) -> "400:" + why;
      });
  }
}`, ['x+Sunset y 400:v3', 'x y 400:v3', 'x+Sunset y+Sunset 400:v3', 'x+Sunset y v3'], 0, 'Only the old version carries the header, the unknown one is refused.'],
  ['o', `import org.springframework.web.accept.*;

public class Main {
  public static void main(String[] args) {
    var e = new NotAcceptableApiVersionException("1.3");
    System.out.println(e.getStatusCode().value() + " " + (e instanceof InvalidApiVersionException));
    System.out.println(new MissingApiVersionException().getStatusCode().value());
  }
}`, ['406 true\n400', '404 false\n404', '400 true\n400', '400 false\n428'], 2, 'Both are 400, despite the name of the first class.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['t', 'How do you decide whether a change needs a new API version?', 'I ask whether an existing client that has not been changed continues to work. New endpoints, new optional parameters and new response fields are compatible, provided clients ignore unknown fields. Removing or renaming a field, another type, a new required field, stricter validation, null where there was always a value, or another meaning of an existing value are breaking. Enum values are a borderline case: a new value breaks clients with an exhaustive switch.\nBefore publishing a version I look for a compatible way: deliver the new field in addition to the old one, mark the old one as deprecated, remove it only when nobody uses it any more. A version costs code, tests and support for years. An OpenAPI diff in the pipeline detects breaking changes automatically, so that the decision is made deliberately and not by accident.'],
  ['t', 'Compare path, header, query parameter and media type as the place for a version.', 'The path, for example /v2/orders, is visible in logs and documentation, can be opened in a browser and distributed by a gateway. Strictly speaking it gives the same resource two URLs, and stored links point to the old version. The header, for example API-Version, leaves URLs unchanged and allows versioning single operations finely; but it is invisible in a link, and shared caches need Vary.\nThe query parameter is simple but easily lost and mixes with the real parameters. The media type with a version parameter corresponds best to content negotiation in HTTP, yet many developers and tools have difficulty with it. For public APIs I choose the path, for internal ones the header. Consistency is more important: one place for the whole API, defined before the first release.'],
  ['t', 'Explain how API versioning works in Spring Framework 7.', 'An ApiVersionStrategy consists of resolvers, which take the version from a header, query parameter, path segment or media type parameter, a parser, by default semantic with major, minor and patch, a default version and the set of supported versions. It is configured in WebMvcConfigurer.configureApiVersioning or with spring.mvc.apiversion properties in Boot.\nThe mapping annotations have the attribute version. A fixed version matches exactly, 1.1+ is a baseline and matches 1.1 and later, as long as no higher method matches. Methods without a version serve everything. HandlerMapping selects the highest suitable version. If the version is missing without a default, or is invalid or not supported, there is a 400. An ApiVersionDeprecationHandler can add Deprecation, Sunset and Link headers. On the client side RestClient and WebClient have an ApiVersionInserter.'],
  ['t', 'What should happen if a client sends no version?', 'There are three options. First, an error 400: strict and clear, good for new APIs, because then every client is explicit from the beginning. Second, a fixed default, and that should be the oldest supported version: existing clients from the time before versioning go on working. Third, the newest version: this is convenient in the browser but fatal for programs, since each release silently changes their format.\nIn Spring the first is the behaviour without a default, the second setDefaultVersion, and the third arises with setVersionRequired(false) and no default. If versioning is introduced later into an existing API, I set the default to the current state, measure how many requests come without a version, and write to these clients. Their number must not be increased by new clients, which is why the documentation always shows the version.'],
  ['t', 'Describe the life cycle of an API version up to its removal.', 'Published: the version is documented, has contract tests and an entry in the changelog. Deprecated: a successor exists; responses carry Deprecation with the date, Sunset with the date of the end, and a Link to the migration guide; the OpenAPI document marks operations as deprecated. The period depends on the clients: internally weeks, for public APIs and mobile apps a year or more.\nDuring this time I measure the use per client, for example with a Micrometer counter tagged with version and client id, and contact those who remain. Shortly before the end, brownouts help: announced short periods in which the old version answers with an error. Then it is removed: code, tests, DTOs, and the version is no longer supported, so there is a 400 or a 410. I aim never to have more than two versions active.'],
  ['t', 'How do you structure the code when two versions are to be supported at the same time?', 'The versions are a matter of the edge. The domain model and the services exist once and know the newest form. For each version there are request and response records with a mapper, for example CustomerV1.of(customer), which joins first and last name. The controller has one method per version for those operations that really differ, all others carry no version.\nWhat I avoid: copies of whole controllers or services, since every correction then has to be made several times, and if (version == 1) deep in the business logic. When writing, the old input must be translated into the new model; if information is missing, a documented default is needed or the old version becomes read-only. For each version there is a set of contract tests that is deleted together with the version.'],
  ['t', 'Why does an unknown version lead to 400 and not to the next lower one?', 'If the server answered a request for 1.3 with the behaviour of 1.1 because 1.3 does not exist yet, the client would rely on something nobody has promised. When 1.3 really appears, its answer changes without any change to the client. This is a hidden breaking change, and it hits the careful ones, who specify a version.\nWith a 400 the mistake is noticed on the first call, during development. The error message should name the supported versions, best as ProblemDetail. The situation is different for 1.2 if 1.2 is published but this operation did not change in it: then 1.1+ answers, because the baseline says precisely that the form is still valid. For that reason versions without an annotation of their own have to be registered with addSupportedVersions.'],
  ['t', 'How does versioning of REST APIs differ from versioning of messages in Kafka?', 'With REST the client names its version, and the server can serve several at the same time and later remove the old one, since each request is answered immediately. A message in a topic is written once and read by many, possibly months later when replaying. The sender does not know the readers and cannot negotiate.\nThat is why events are developed by schema evolution: only compatible changes, a schema registry checks backward and forward compatibility, new fields have defaults. For a truly breaking change there is a new event type or a new topic, filled in parallel until all consumers have changed over. For REST, too, compatibility is the better first choice; versions are only less painful there, because the old form disappears at some point, while old messages remain.'],
  ['t', 'Versioning was introduced with the version in a header. Suddenly clients get the wrong format. What do you suspect?', 'A shared cache: CDN, reverse proxy or browser cache. The cache key is the URL. If version 1 and version 2 are delivered under the same URL and the response lacks Vary: API-Version, the cache gives the first stored form to everyone. The symptom is typical: it occurs only sometimes, disappears after the expiry, and cannot be reproduced when calling the server directly.\nThe correction: set Vary for all versioned responses, for example in a filter or an interceptor, and empty the cache. Some CDNs ignore Vary or only support certain headers; there the header must be included in the cache key in the configuration. The second suspicion would be a gateway that removes unknown headers, so that everyone ends up with the default version. Both cases show that a version in the path is more robust against intermediaries.'],
  ['t', 'How do you test versioned endpoints?', 'For each published version there is a contract test with fixed expectations: exactly these fields, these types. The test for 1.0 remains unchanged when 1.1 is built; if it has to be adapted, I have broken something. With MockMvc the version is set per request, by header or with apiVersion and an inserter.\nIn addition come the rules of the selection: 1.2 goes to the baseline 1.1+, an unpublished version gives 400, no version gives the default, and the deprecated version has the headers Deprecation and Sunset. An OpenAPI document per version and a diff tool in the pipeline detect unintended changes. Finally a test that goes through the real gateway or at least checks Vary, since errors with caching do not show in MockMvc.'],
  ['c', 'Choose the handler', 'Write class `VersionRouter` with `void add(String version, String handler)` (`"1.2"` exact, `"1.2+"` baseline), `void publish(String version)` and `String route(String version)`. Versions from `add` are published automatically. Unknown: `"400"`; no suitable handler: `"404"`. Otherwise the handler with the highest matching version. `1` = `1.0`; 1.10 > 1.9; a leading `v` is allowed. Broken versions: `"400"`.', `import java.util.*;
class VersionRouter {
  private final TreeMap<String, String> handlers = new TreeMap<>();
  void add(String version, String handler) { handlers.put(version.replace("+", ""), handler); }
  void publish(String version) { }
  String route(String version) { var e = handlers.floorEntry(version); return e == null ? "404" : e.getValue(); }
}`, `VersionRouter r = new VersionRouter();
r.add("1.0", "a"); r.add("1.2+", "b"); r.add("1.9", "fix"); r.add("2+", "c");
r.publish("1.5"); r.publish("1.10"); r.publish("0.9"); r.publish("2.3");
checkEq("a", r.route("1"), "1 = 1.0");
checkEq("b", r.route("v1.2"), "with v");
checkEq("b", r.route("1.5"), "baseline");
checkEq("fix", r.route("1.9"), "exact");
checkEq("b", r.route("1.10"), "1.9 is not a baseline, so 1.2+");
checkEq("c", r.route("2.3"), "next baseline");
checkEq("404", r.route("0.9"), "published, but nothing there");
checkEq("400", r.route("1.1"), "never published");
checkEq("400", r.route("3"), "unknown");
checkEq("400", r.route("abc"), "broken");
checkEq("400", r.route(""), "empty");`, `import java.util.*;
class VersionRouter {
  private record V(int major, int minor) implements Comparable<V> {
    static V of(String s) {
      String[] p = (s.startsWith("v") ? s.substring(1) : s).split("\\\\.");
      return new V(Integer.parseInt(p[0]), p.length > 1 ? Integer.parseInt(p[1]) : 0);
    }
    public int compareTo(V o) { return major != o.major ? Integer.compare(major, o.major) : Integer.compare(minor, o.minor); }
  }
  private record Route(boolean baseline, String handler) { }
  private final TreeMap<V, Route> routes = new TreeMap<>();
  private final Set<V> published = new HashSet<>();

  void add(String version, String handler) {
    boolean baseline = version.endsWith("+");
    V v = V.of(baseline ? version.substring(0, version.length() - 1) : version);
    routes.put(v, new Route(baseline, handler));
    published.add(v);
  }
  void publish(String version) { published.add(V.of(version)); }

  String route(String version) {
    V want;
    try { want = V.of(version); } catch (NumberFormatException e) { return "400"; }
    if (!published.contains(want)) return "400";
    for (var e : routes.headMap(want, true).descendingMap().entrySet())
      if (e.getValue().baseline() || e.getKey().equals(want)) return e.getValue().handler();
    return "404";
  }
}`],
  ['c', 'Is the change compatible?', 'Write class `Compat` with `static List<String> breaks(Map<String, String> before, Map<String, String> after, boolean request)`. Maps: field → type, a `?` at the end means optional/nullable. For a **response** it breaks if a field disappears (`removed x`), the type changes (`type x`), or a required one becomes optional (`optional x`). For a **request**: a new required field (`required x`), a changed type (`type x`), an optional field that becomes required (`required x`); removed fields are harmless. Sorted alphabetically.', `import java.util.*;
class Compat {
  static List<String> breaks(Map<String, String> before, Map<String, String> after, boolean request) {
    return before.equals(after) ? List.of() : List.of("changed");
  }
}`, `checkEq("[]", Compat.breaks(Map.of("id", "int"), Map.of("id", "int", "x", "string"), false).toString(), "new response field");
checkEq("[optional b, removed a, type c]", Compat.breaks(Map.of("a", "int", "b", "int", "c", "int", "d", "int?"), Map.of("b", "int?", "c", "string", "d", "int"), false).toString(), "response");
checkEq("[required b, required n, type c]", Compat.breaks(Map.of("a", "int", "b", "int?", "c", "int", "d", "int"), Map.of("b", "int", "c", "string?", "d", "int?", "n", "int", "o", "int?"), true).toString(), "request");
checkEq("[]", Compat.breaks(Map.of("a", "int"), Map.of(), true).toString(), "ignored request field");
checkEq("[type a]", Compat.breaks(Map.of("a", "int"), Map.of("a", "string?"), false).toString(), "the type counts first");`, `import java.util.*;
class Compat {
  static List<String> breaks(Map<String, String> before, Map<String, String> after, boolean request) {
    var out = new TreeSet<String>();
    var names = new HashSet<>(before.keySet());
    names.addAll(after.keySet());
    for (String f : names) {
      String o = before.get(f), n = after.get(f);
      if (n == null) { if (!request) out.add("removed " + f); continue; }
      if (o == null) { if (request && !opt(n)) out.add("required " + f); continue; }
      if (!type(o).equals(type(n))) out.add("type " + f);
      else if (request && opt(o) && !opt(n)) out.add("required " + f);
      else if (!request && !opt(o) && opt(n)) out.add("optional " + f);
    }
    return List.copyOf(out);
  }
  private static boolean opt(String t) { return t.endsWith("?"); }
  private static String type(String t) { return opt(t) ? t.substring(0, t.length() - 1) : t; }
}`],
  ['c', 'Switch off an old version', 'Write class `Lifecycle` with `void deprecate(String version, int deprecatedDay, int sunsetDay)`, `String call(String client, String version, int day)` and `List<String> stillUsing(String version, int sinceDay)`. `call`: `"200"`, from `deprecatedDay` on `"200 deprecated sunset=<day>"`, from `sunsetDay` on `"410"`. `stillUsing`: clients, sorted, that called this version successfully on or after `sinceDay`.', `import java.util.*;
class Lifecycle {
  void deprecate(String version, int deprecatedDay, int sunsetDay) { }
  String call(String client, String version, int day) { return "200"; }
  List<String> stillUsing(String version, int sinceDay) { return List.of(); }
}`, `Lifecycle l = new Lifecycle();
l.deprecate("1", 10, 20);
checkEq("200", l.call("app", "1", 9), "still current");
checkEq("200 deprecated sunset=20", l.call("web", "1", 10), "first day");
checkEq("200 deprecated sunset=20", l.call("bank", "1", 19), "last day");
checkEq("200", l.call("web", "2", 30), "other version");
checkEq("[app, bank, web]", l.stillUsing("1", 0).toString(), "all");
checkEq("[bank, web]", l.stillUsing("1", 10).toString(), "inclusive");
checkEq("410", l.call("late", "1", 20), "switched off");
checkEq("[bank]", l.stillUsing("1", 15).toString(), "a 410 does not count");
l.call("bank", "1", 3);
checkEq("[bank]", l.stillUsing("1", 15).toString(), "an older call changes nothing");
checkEq("[]", l.stillUsing("7", 0).toString(), "unknown version");`, `import java.util.*;
class Lifecycle {
  private record Plan(int deprecated, int sunset) { }
  private final Map<String, Plan> plans = new HashMap<>();
  private final Map<String, TreeMap<String, Integer>> lastUse = new HashMap<>();

  void deprecate(String version, int deprecatedDay, int sunsetDay) { plans.put(version, new Plan(deprecatedDay, sunsetDay)); }

  String call(String client, String version, int day) {
    Plan p = plans.get(version);
    if (p != null && day >= p.sunset()) return "410";
    lastUse.computeIfAbsent(version, v -> new TreeMap<>()).merge(client, day, Math::max);
    return p != null && day >= p.deprecated() ? "200 deprecated sunset=" + p.sunset() : "200";
  }
  List<String> stillUsing(String version, int sinceDay) {
    return lastUse.getOrDefault(version, new TreeMap<>()).entrySet().stream()
        .filter(e -> e.getValue() >= sinceDay).map(Map.Entry::getKey).toList();
  }
}`],
],
'filters-interceptors': [
  ['m', 'What does a servlet filter **not** know?', ['The URL', 'The controller method that will answer', 'The headers', 'The HTTP method'], 1, 'The mapping happens only later in the DispatcherServlet.'],
  ['m', 'In which order do `afterCompletion` callbacks run?', ['In the order of registration', 'At random', 'In parallel', 'In reverse order'], 3, 'Like closing resources: the last one opened is closed first.'],
  ['m', 'What do you have to do if `preHandle` returns `false`?', ['Set the status and body of the response yourself', 'Throw an exception', 'Call chain.doFilter', 'Nothing, Spring sends 403'], 0, 'Otherwise an empty 200 goes out.'],
  ['m', 'Why extend `OncePerRequestFilter`?', ['It is faster', 'It provides JSON', 'A request can pass the chain several times, for example for /error or async', 'Otherwise the filter is not registered'], 2, 'An attribute of the request notes that it has already run.'],
  ['m', 'Where do you check a custom annotation of a controller method?', ['In a HandlerInterceptor', 'In a servlet filter', 'In a message converter', 'In the DataSource'], 0, 'HandlerMethod.getMethodAnnotation delivers it.'],
  ['m', 'Why does setting a header in `postHandle` often fail for REST?', ['Headers are forbidden there', 'postHandle runs before the controller', 'The body has been written, the response may be committed', 'JSON has no headers'], 2, 'Whether it works depends on type and size of the body, so never rely on it.'],
  ['m', 'The controller throws, an `@ExceptionHandler` answers. Which exception does `afterCompletion` receive?', ['The original one', 'null', 'A ServletException', 'It is not called'], 1, 'The exception counts as handled.'],
  ['m', 'Which interface do you implement for a parameter `@CurrentUser User user`?', ['HandlerInterceptor', 'Converter', 'ResponseBodyAdvice', 'HandlerMethodArgumentResolver'], 3, 'supportsParameter and resolveArgument.'],
  ['m', 'A filter reads `request.getInputStream()` completely. What happens with `@RequestBody`?', ['It works normally', 'The body is read again from the network', 'The body is missing, usually a 400', 'The filter is skipped'], 2, 'The stream can be read only once.'],
  ['m', 'What is forgotten most often with `ContentCachingResponseWrapper`?', ['copyBodyToResponse()', 'close()', 'reset()', 'flushBuffer()'], 0, 'Without it the client receives an empty body.'],
  ['m', 'A `Filter` is a bean in a Boot application. What does Boot do?', ['Nothing', 'It registers it only for /api', 'It reports an error', 'It registers it for all URLs'], 3, 'FilterRegistrationBean allows other patterns, an order or switching it off.'],
  ['m', 'Which layer is right for “every call of `PaymentService.pay` is recorded, including from the batch job”?', ['A filter', 'An aspect on the service', 'An interceptor', 'An argument resolver'], 1, 'The batch job makes no HTTP request.'],
  ['m', 'Where does Spring Security work for URL rules?', ['In the filter chain, before the DispatcherServlet', 'In an interceptor', 'In the controller', 'In the message converter'], 0, 'Method security, on the other hand, works with AOP.'],
  ['m', 'An exception is thrown in `preHandle`. Does the `@RestControllerAdvice` handle it?', ['No, never', 'Only with @Order', 'Yes, interceptors run inside the DispatcherServlet', 'Only in Boot'], 2, 'Only filters lie outside.'],
  ['m', 'Which place receives the return object before it becomes JSON?', ['Filter', 'ResponseBodyAdvice', 'preHandle', 'HandlerMapping'], 1, 'beforeBodyWrite is called before the converter.'],
  ['m', 'What speaks against a global envelope `{"success":true,"data":…}`?', ['It is too short', 'Jackson cannot do it', 'It needs a filter', 'The status already says it; String results and OpenAPI become wrong'], 3, 'HTTP has a status and headers for metadata.'],
  ['m', 'Why should `/error` be excluded from an interceptor with `/**`?', ['The internal error dispatch also goes through interceptors', '/error does not exist', 'It is faster', 'Otherwise Boot does not start'], 0, 'A check there would run a second time and can cover the original message.'],
  ['m', 'A request id must be in every log line, also for requests that security refuses. What do you do?', ['An interceptor', 'An aspect', 'A filter with a very early order', 'A controller advice'], 2, 'It has to run before the security chain.'],
  ['m', 'Which statement about argument resolvers is right?', ['They run before the filters', 'Built-in annotations such as @RequestParam are asked before your own', 'They can stop the request with false', 'They need a servlet'], 1, 'So you cannot replace built-in annotations, only add new ones.'],
  ['m', 'What distinguishes a filter from an interceptor technically?', ['Nothing', 'Filters run in an own thread', 'Interceptors can replace the request object', 'A filter encloses the rest as a nested call, an interceptor only has callbacks'], 3, 'That is why a filter can pass on wrapped request and response objects.'],
  ['o', `import java.util.function.*;

public class Main {
  static UnaryOperator<Runnable> layer(String n) {
    return next -> () -> { System.out.print(n + "("); next.run(); System.out.print(")"); };
  }
  public static void main(String[] args) {
    Runnable core = () -> System.out.print("x");
    layer("a").apply(layer("b").apply(core)).run();
  }
}`, ['b(a(x))', 'a(b(x))', 'a()b()x', 'x(b(a))'], 1, 'The outer layer runs first on the way in and last on the way out.'],
  ['o', `import java.util.*;
import jakarta.servlet.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.HandlerInterceptor;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

record I(String n, boolean go) implements HandlerInterceptor {
  public boolean preHandle(HttpServletRequest q, HttpServletResponse s, Object h) { System.out.print("pre" + n + " "); return go; }
  public void afterCompletion(HttpServletRequest q, HttpServletResponse s, Object h, Exception e) { System.out.print("after" + n + " "); }
}
@RestController class C { @GetMapping("/") String c() { System.out.print("C "); return ""; } }

public class Main {
  public static void main(String[] args) throws Exception {
    var r = MockMvcBuilders.standaloneSetup(new C()).addInterceptors(new I("1", true), new I("2", false), new I("3", true)).build()
        .perform(get("/")).andReturn().getResponse();
    System.out.println(r.getStatus());
  }
}`, ['pre1 pre2 after1 200', 'pre1 pre2 after2 after1 403', 'pre1 pre2 pre3 after3 after1 200', 'pre1 pre2 C after1 200'], 0, 'After false nothing further runs; only 1 is cleaned up. Nobody set a status, so it stays 200.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `import jakarta.servlet.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.HandlerInterceptor;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController class C { @GetMapping("/") String c() { return "ok"; } }
@RestControllerAdvice class A { @ExceptionHandler String e(IllegalStateException e) { return "advice: " + e.getMessage(); } }

public class Main {
  public static void main(String[] args) throws Exception {
    HandlerInterceptor bad = new HandlerInterceptor() {
      public boolean preHandle(HttpServletRequest q, HttpServletResponse s, Object h) { throw new IllegalStateException("pre"); }
    };
    System.out.println(MockMvcBuilders.standaloneSetup(new C()).setControllerAdvice(new A()).addInterceptors(bad).build()
        .perform(get("/")).andReturn().getResponse().getContentAsString());
  }
}`, ['ok', 'pre', 'advice: pre', 'advice: null'], 2, 'Interceptors run within the DispatcherServlet, so the advice is responsible.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `import jakarta.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController class C { @GetMapping("/") String c() { return "ok"; } }
@RestControllerAdvice class A { @ExceptionHandler String e(IllegalStateException e) { return "advice"; } }

public class Main {
  public static void main(String[] args) throws Exception {
    Filter f = (q, s, chain) -> { throw new IllegalStateException("filter"); };
    var mvc = MockMvcBuilders.standaloneSetup(new C()).setControllerAdvice(new A()).addFilters(f).build();
    try { System.out.println(mvc.perform(get("/")).andReturn().getResponse().getContentAsString()); }
    catch (IllegalStateException e) { System.out.println("outside: " + e.getMessage()); }
  }
}`, ['advice', 'ok', '(empty)', 'outside: filter'], 3, 'The exception leaves the filter before the DispatcherServlet has even begun.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `var in = new java.io.ByteArrayInputStream("body".getBytes());
System.out.println(new String(in.readAllBytes()) + "|" + new String(in.readAllBytes()) + "|");`, ['body||', 'body|body|', 'body|null|', '|body|'], 0, 'A stream is consumed after the first reading.'],
  ['o', `import org.springframework.core.MethodParameter;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

record Tenant(String id) { }
class TenantResolver implements HandlerMethodArgumentResolver {
  public boolean supportsParameter(MethodParameter p) { return p.getParameterType() == Tenant.class; }
  public Object resolveArgument(MethodParameter p, ModelAndViewContainer m, NativeWebRequest r, WebDataBinderFactory f) {
    return new Tenant(r.getHeader("X-Tenant"));
  }
}
@RestController class C { @GetMapping("/") String c(Tenant t, @RequestParam(defaultValue = "1") int n) { return t + " " + n; } }

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(MockMvcBuilders.standaloneSetup(new C()).setCustomArgumentResolvers(new TenantResolver()).build()
        .perform(get("/").header("X-Tenant", "acme")).andReturn().getResponse().getContentAsString());
  }
}`, ['Tenant[id=null] 1', 'Tenant[id=acme] 1', 'acme 1', 'Tenant[id=acme] 0'], 1, 'The resolver is responsible for the type, no annotation is needed.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `var names = List.of("A", "B", "C");
int passed = 0;
for (String n : names) { if (n.equals("C")) break; passed++; }
while (passed-- > 0) System.out.print(names.get(passed));
System.out.println(passed);`, ['AB-1', 'CBA0', 'BA-1', 'BA0'], 2, 'Cleaning up in reverse order; the final check still decrements to -1.'],
  ['o', `import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.mock.web.*;
import org.springframework.web.filter.OncePerRequestFilter;

class Count extends OncePerRequestFilter {
  int n;
  protected void doFilterInternal(HttpServletRequest q, HttpServletResponse s, FilterChain c) throws ServletException, java.io.IOException {
    n++;
    if (n < 3) doFilter(q, s, c);                  // the same request comes by again
    c.doFilter(q, s);
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var f = new Count();
    f.doFilter(new MockHttpServletRequest(), new MockHttpServletResponse(), (q, s) -> System.out.print("servlet "));
    System.out.println(f.n);
  }
}`, ['servlet 1', 'servlet servlet servlet 3', 'servlet 3', 'servlet servlet 1'], 3, 'The second pass skips doFilterInternal but goes on in the chain, so the end is reached twice.', { lib: 'Spring MVC 7.1 (spring-web, spring-test)' }],
  ['o', `import org.springframework.mock.web.*;
import org.springframework.web.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var real = new MockHttpServletResponse();
    var w = new ContentCachingResponseWrapper(real);
    w.getWriter().print("hello");
    w.getWriter().flush();
    System.out.print(new String(w.getContentAsByteArray()) + "[" + real.getContentAsString() + "]");
    w.copyBodyToResponse();
    System.out.println("[" + real.getContentAsString() + "]");
  }
}`, ['hello[][hello]', 'hello[hello][hello]', '[][hello]', 'hello[][]'], 0, 'Until copyBodyToResponse() the real response is empty.', { lib: 'Spring MVC 7.1 (spring-web, spring-test)' }],
  ['o', `import jakarta.servlet.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.HandlerInterceptor;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController class C { @GetMapping("/api/a") String a() { return "a"; } @GetMapping("/api/open") String o() { return "o"; } }

public class Main {
  public static void main(String[] args) throws Exception {
    HandlerInterceptor i = new HandlerInterceptor() {
      public boolean preHandle(HttpServletRequest q, HttpServletResponse s, Object h) { System.out.print("check "); return true; }
    };
    var mvc = MockMvcBuilders.standaloneSetup(new C()).addMappedInterceptors(new String[] {"/api/a"}, i).build();
    for (String u : new String[] {"/api/a", "/api/open", "/nothing"}) System.out.print(mvc.perform(get(u)).andReturn().getResponse().getStatus() + " ");
  }
}`, ['check 200 check 200 check 404 ', 'check 200 200 404 ', 'check 200 200 check 404 ', '200 200 404 '], 1, 'The interceptor only applies to its pattern; a request without a handler never reaches it.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `import java.util.*;

public class Main {
  interface Step { void run(List<String> log, Runnable rest); }
  public static void main(String[] args) {
    List<String> log = new ArrayList<>();
    Step timing = (l, rest) -> { try { rest.run(); } finally { l.add("time"); } };
    Step auth = (l, rest) -> { l.add("401"); };
    timing.run(log, () -> auth.run(log, () -> log.add("controller")));
    System.out.println(log);
  }
}`, ['[401, controller, time]', '[time, 401]', '[401, time]', '[time]'], 2, 'auth does not call rest, so the controller is missing; the outer finally still runs.'],
  ['o', `import org.springframework.core.MethodParameter;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

record P(int cents) { }
@RestController class C { @GetMapping("/p") P p() { return new P(5); } }
@RestControllerAdvice class Adv implements ResponseBodyAdvice<Object> {
  public boolean supports(MethodParameter m, Class<? extends HttpMessageConverter<?>> c) { return m.getParameterType() == P.class; }
  public Object beforeBodyWrite(Object b, MethodParameter m, MediaType t, Class<? extends HttpMessageConverter<?>> c, ServerHttpRequest q, ServerHttpResponse s) {
    s.getHeaders().set("X-Cents", "" + ((P) b).cents());
    return new P(((P) b).cents() * 2);
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var r = MockMvcBuilders.standaloneSetup(new C()).setControllerAdvice(new Adv()).build().perform(get("/p")).andReturn().getResponse();
    System.out.println(r.getContentAsString() + " " + r.getHeader("X-Cents"));
  }
}`, ['{"cents":5} 5', '{"cents":10} null', '{"cents":10} 10', '{"cents":10} 5'], 3, 'The advice still sees the object, may replace it and may set headers.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['t', 'Compare filters, interceptors and aspects.', 'A servlet filter belongs to the container and encloses everything that follows, including the DispatcherServlet, static files and Spring Security. It knows request and response, can wrap both or end the request, but does not know which controller will answer. Examples: request id, timing, compression, CORS.\nA HandlerInterceptor is called by the DispatcherServlet after the mapping. It knows the handler method and its annotations, can stop in preHandle and clean up in afterCompletion, but cannot exchange request and response. Example: checking an own annotation. An aspect encloses calls of bean methods through a proxy, knows arguments and return values, and nothing of HTTP. It also applies for calls from schedulers or listeners. Examples: transactions, caching, audit. I choose the innermost layer that has the necessary knowledge.'],
  ['t', 'Describe the complete sequence of a request with filters, interceptors, resolvers and advice.', 'The container calls the filters in their order; each calls chain.doFilter and so waits for the rest. The DispatcherServlet looks for the handler and gets it together with the suitable interceptors. preHandle runs in the order of registration; if one returns false, processing ends. Then the argument resolvers supply the parameters, where converters and validation work as well, and the controller is called, possibly through an AOP proxy.\nThe return value goes through ResponseBodyAdvice and the message converter, which writes the body. After that postHandle runs in reverse order, for REST responses too late for changes. If an exception occurred, the exception resolvers with the @ExceptionHandler methods are asked. afterCompletion follows in reverse order for all interceptors that returned true. Finally control returns to the filters, from the inside to the outside.'],
  ['t', 'Why is `postHandle` unsuitable for setting headers on REST responses?', 'With @ResponseBody or ResponseEntity, the HandlerAdapter itself writes the body by means of a message converter. postHandle is called only after the adapter has returned. If the converter has flushed or the buffer of the container was full, the response is committed: status and headers have been sent to the client, and further setHeader calls are ignored without an exception.\nIt is especially treacherous that it sometimes works: for small bodies that are not flushed, the header arrives. So a test is green and production with larger answers is not. Reliable alternatives: preHandle, if the value is already known; a ResponseEntity in the controller; a ResponseBodyAdvice, which is called before writing; or a filter with a ContentCachingResponseWrapper, if the value depends on the finished body, such as a checksum.'],
  ['t', 'How do you provide the current user in controllers, and what are the advantages?', 'With a HandlerMethodArgumentResolver. supportsParameter checks for the annotation @CurrentUser and the type, resolveArgument fetches the user, for example from the SecurityContext or from a request attribute that a filter has set. It is registered in WebMvcConfigurer.addArgumentResolvers. Spring Security already brings @AuthenticationPrincipal for this.\nAdvantages: the method shows in its signature that it needs a user. It remains free of HttpServletRequest and static accesses to the SecurityContextHolder, and can be called in a unit test with any object. The determination of the user stands in a single place. The resolver should only hand over what exists and not make decisions on access; these belong in the security configuration. And it should not hide expensive database queries.'],
  ['t', 'A filter throws an exception. Why does the client get another error format, and how do you unify it?', 'The advice with its @ExceptionHandler methods is asked by the DispatcherServlet, if an exception occurs in a handler or interceptor. A filter runs before it. Its exception goes to the servlet container, which sets 500 and dispatches to the error page; in Boot the BasicErrorController answers there with its own JSON.\nThree options: The filter catches the exception and writes the ProblemDetail itself with the ObjectMapper. Or it gets the bean handlerExceptionResolver injected and calls resolveException, whereby the normal advice creates the answer. Or the /error endpoint is replaced by an own ErrorController that delivers the same format. For Spring Security there are the AuthenticationEntryPoint and the AccessDeniedHandler, in which I use the same method. A test for 401, 403 and a filter error guarantees the uniform format.'],
  ['t', 'How would you log request and response bodies, and what do you pay attention to?', 'With a OncePerRequestFilter and the classes ContentCachingRequestWrapper and ContentCachingResponseWrapper. The body of a request is a stream that can be read only once; the wrapper records what the controller reads, so I log after chain.doFilter. For the response I must call copyBodyToResponse at the end, preferably in finally, otherwise the client receives nothing.\nBodies can be large: I limit the number of logged bytes and exclude multipart, downloads and event streams, for which the wrapper would buffer everything and prevent streaming. Data protection is the more important point: passwords, tokens, card numbers and personal data must not be in the log, so masking or, better, an allow-list of fields. In production I would switch on bodies only selectively, for example for one client and a limited time, and otherwise log method, path, status, duration and trace id.'],
  ['t', 'Why should access rules not be implemented in an interceptor?', 'An interceptor only works for requests for which the DispatcherServlet finds a handler, and its patterns are a different mechanism from the mapping. Differences in path matching, additional endpoints such as Actuator, static resources or a second DispatcherServlet can lead to a request passing the check. It also works late: parsing and other filters have already run.\nSpring Security sits in the filter chain in front of everything, denies by default with anyRequest().authenticated() and brings everything that belongs to it: protection against CSRF and session fixation, the right 401 and 403 responses, events for audits, test support. In addition, method security with @PreAuthorize protects the service itself. An own interceptor is useful for business restrictions close to the handler, such as a feature flag or a quota per endpoint, but not as the only barrier.'],
  ['t', 'How do you control the order of filters in Spring Boot?', 'Each filter bean is registered automatically. The order follows from @Order or Ordered on the bean, or from setOrder of a FilterRegistrationBean; small numbers come first. Without any specification a filter has the lowest priority and runs after the security chain, whose default order is -100. A filter for the request id must therefore get an earlier order explicitly, such as Ordered.HIGHEST_PRECEDENCE.\nFilters that belong inside the security chain are inserted there with addFilterBefore or addFilterAfter. Then they must not be registered in the container as well: either do not declare them as a bean or set setEnabled(false) on a FilterRegistrationBean. I check the result with the log of org.springframework.boot.web.servlet or the debug output of Spring Security, and with a test that records the order.'],
  ['t', 'What is a `ResponseBodyAdvice`, and when do you use it?', 'It is an interface that a @ControllerAdvice class can implement. supports decides by the method and the converter whether it is responsible, beforeBodyWrite receives the return object, the media type and request and response before the converter serialises. At this moment the object can be changed or replaced, and headers can still be set.\nUseful applications: a signature or an ETag over the object, removing fields according to the role of the user, technical headers for certain return types. Not useful: packing all responses into an envelope with success and data. That doubles the HTTP status, causes a ClassCastException for String results because the StringHttpMessageConverter is already selected, and makes generated OpenAPI documentation wrong. In general: behaviour that happens invisibly for all endpoints needs a very good reason.'],
  ['t', 'What role do filters and interceptors play with asynchronous requests?', 'If a controller returns Callable, DeferredResult or a stream, the container thread leaves the filter chain and the DispatcherServlet while the response is still open. Code in finally of a filter runs then, although nothing has been answered yet: a measurement of the duration is wrong. Later there is a second dispatch of type ASYNC with the result.\nOncePerRequestFilter by default does not run in this second dispatch; if needed, shouldNotFilterAsyncDispatch returns false, and with isAsyncStarted one recognises that the work is not over. Interceptors that implement AsyncHandlerInterceptor are called with afterConcurrentHandlingStarted instead of postHandle and afterCompletion when the first thread leaves; after the second dispatch preHandle runs again and then the rest. ThreadLocals such as the MDC must be cleaned up and transferred to the other thread, for example by context propagation.'],
  ['c', 'A filter chain', 'Write class `Chain` with `Chain add(Link link)` and `String call(String request)`. `interface Link { String handle(String request, UnaryOperator<String> next); }`: the first added link is the outermost. The core answers `"<" + request + ">"`. A link that does not call `next` ends the request. `call` must be callable several times, and links may also be added between calls.', `import java.util.*;
import java.util.function.*;
interface Link { String handle(String request, UnaryOperator<String> next); }
class Chain {
  private final List<Link> links = new ArrayList<>();
  Chain add(Link link) { links.add(link); return this; }
  String call(String request) {
    String r = "<" + request + ">";
    for (Link l : links) r = l.handle(r, x -> x);
    return r;
  }
}`, `checkEq("<x>", new Chain().call("x"), "no links");
Chain c = new Chain()
  .add((q, n) -> "a(" + n.apply(q + "1") + ")")
  .add((q, n) -> "b(" + n.apply(q + "2") + ")");
checkEq("a(b(<x12>))", c.call("x"), "first = outermost, requests changed inwards");
checkEq("a(b(<x12>))", c.call("x"), "a second time");
c.add((q, n) -> q.startsWith("admin") ? "401" : n.apply(q));
checkEq("a(b(401))", c.call("admin"), "stops");
checkEq("a(b(<x12>))", c.call("x"), "lets through");
Chain retry = new Chain().add((q, n) -> n.apply(q) + n.apply(q));
checkEq("<r><r>", retry.call("r"), "a link may call next twice");`, `import java.util.*;
import java.util.function.*;
interface Link { String handle(String request, UnaryOperator<String> next); }
class Chain {
  private final List<Link> links = new ArrayList<>();
  Chain add(Link link) { links.add(link); return this; }

  String call(String request) { return from(0).apply(request); }

  private UnaryOperator<String> from(int i) {
    return i == links.size() ? q -> "<" + q + ">" : q -> links.get(i).handle(q, from(i + 1));
  }
}`],
  ['c', 'Interceptors with cleaning up', 'Write class `Dispatcher` with `Dispatcher(List<Interceptor> list)` and `String handle(Supplier<String> controller)`. `interface Interceptor { boolean before(); void after(Exception e); }`. `before` in order; with `false` the result is `"stopped"`. `after` in reverse order for all that returned `true`, also after an exception of the controller **or** of a `before`; it receives this exception or null. The result is then `"500"`. An exception in `after` must not prevent the others and changes nothing about the result.', `import java.util.*;
import java.util.function.*;
interface Interceptor { boolean before(); void after(Exception e); }
class Dispatcher {
  private final List<Interceptor> list;
  Dispatcher(List<Interceptor> list) { this.list = list; }
  String handle(Supplier<String> controller) {
    for (Interceptor i : list) if (!i.before()) return "stopped";
    String r = controller.get();
    for (Interceptor i : list) i.after(null);
    return r;
  }
}`, `List<String> log = new ArrayList<>();
BiFunction<String, String, Interceptor> mk = (name, mode) -> new Interceptor() {
  public boolean before() { log.add("+" + name); if (mode.equals("boom")) throw new IllegalStateException(name); return !mode.equals("no"); }
  public void after(Exception e) { log.add("-" + name + (e == null ? "" : ":" + e.getMessage())); if (mode.equals("late")) throw new RuntimeException("late"); }
};
checkEq("ok", new Dispatcher(List.of(mk.apply("a", ""), mk.apply("b", ""))).handle(() -> "ok"), "result");
checkEq("[+a, +b, -b, -a]", log.toString(), "reverse order"); log.clear();
checkEq("stopped", new Dispatcher(List.of(mk.apply("a", ""), mk.apply("b", "no"), mk.apply("c", ""))).handle(() -> "ok"), "stopped");
checkEq("[+a, +b, -a]", log.toString(), "b is not cleaned up"); log.clear();
checkEq("500", new Dispatcher(List.of(mk.apply("a", ""))).handle(() -> { throw new IllegalArgumentException("bug"); }), "controller throws");
checkEq("[+a, -a:bug]", log.toString(), "exception is handed over"); log.clear();
checkEq("500", new Dispatcher(List.of(mk.apply("a", ""), mk.apply("b", "boom"))).handle(() -> "ok"), "before throws");
checkEq("[+a, +b, -a:b]", log.toString(), "only a"); log.clear();
checkEq("ok", new Dispatcher(List.of(mk.apply("a", ""), mk.apply("b", "late"))).handle(() -> "ok"), "after throws");
checkEq("[+a, +b, -b, -a]", log.toString(), "a is nevertheless cleaned up");`, `import java.util.*;
import java.util.function.*;
interface Interceptor { boolean before(); void after(Exception e); }
class Dispatcher {
  private final List<Interceptor> list;
  Dispatcher(List<Interceptor> list) { this.list = list; }

  String handle(Supplier<String> controller) {
    int passed = 0;
    Exception error = null;
    try {
      for (Interceptor i : list) {
        if (!i.before()) return "stopped";
        passed++;
      }
      return controller.get();
    } catch (Exception e) {
      error = e;
      return "500";
    } finally {
      while (passed-- > 0)
        try { list.get(passed).after(error); } catch (Exception e) { /* log it, the others still have to clean up */ }
    }
  }
}`],
  ['c', 'A parameter resolver by reflection', 'Write class `Invoker` with `<T> Invoker register(Class<T> type, Function<Map<String, String>, T> resolver)` and `Object invoke(Object target, String method, Map<String, String> request)`. Each parameter: if it has `@Param("name")`, the value comes from the request, converted for `String`, `int` and `boolean` (missing: `IllegalArgumentException("missing name")`). Otherwise the resolver registered for the exact type supplies it; without one: `IllegalStateException("no resolver for " + simple name)`. An exception of the method itself comes out unchanged. Method names are unique.', `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
@Retention(RetentionPolicy.RUNTIME) @interface Param { String value(); }
class Invoker {
  <T> Invoker register(Class<T> type, Function<Map<String, String>, T> resolver) { return this; }
  Object invoke(Object target, String method, Map<String, String> request) throws Exception {
    Method m = target.getClass().getDeclaredMethod(method);
    return m.invoke(target);
  }
}`, `record User(String name) { }
class Shop {
  String hello(User u) { return "hi " + u.name(); }
  String find(@Param("q") String q, User u, @Param("n") int n, @Param("all") boolean all) { return q + n + all + u.name(); }
  int ping() { return 1; }
  void time(java.time.Clock c) { }
  void boom() { throw new UnsupportedOperationException("mine"); }
}
Invoker in = new Invoker().register(User.class, r -> new User(r.getOrDefault("token", "anonymous")));
Shop s = new Shop();
checkEq("hi asha", in.invoke(s, "hello", Map.of("token", "asha")), "resolver");
checkEq("tea3trueanonymous", in.invoke(s, "find", Map.of("q", "tea", "n", "3", "all", "true")), "mixed");
checkEq(1, in.invoke(s, "ping", Map.of()), "no parameters");
String msg = "";
try { in.invoke(s, "find", Map.of("q", "x")); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("missing n", msg, "missing value");
try { in.invoke(s, "time", Map.of()); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("no resolver for Clock", msg, "unknown type");
try { in.invoke(s, "boom", Map.of()); } catch (UnsupportedOperationException e) { msg = e.getMessage(); }
checkEq("mine", msg, "exception of the method");`, `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
@Retention(RetentionPolicy.RUNTIME) @interface Param { String value(); }
class Invoker {
  private final Map<Class<?>, Function<Map<String, String>, ?>> resolvers = new HashMap<>();
  <T> Invoker register(Class<T> type, Function<Map<String, String>, T> resolver) { resolvers.put(type, resolver); return this; }

  Object invoke(Object target, String method, Map<String, String> request) throws Exception {
    Method m = Arrays.stream(target.getClass().getDeclaredMethods()).filter(x -> x.getName().equals(method)).findFirst().orElseThrow();
    m.setAccessible(true);
    Object[] values = Arrays.stream(m.getParameters()).map(p -> resolve(p, request)).toArray();
    try { return m.invoke(target, values); }
    catch (InvocationTargetException e) {
      if (e.getCause() instanceof Exception x) throw x;
      throw (Error) e.getCause();
    }
  }
  private Object resolve(Parameter p, Map<String, String> request) {
    Param a = p.getAnnotation(Param.class);
    if (a != null) {
      String v = request.get(a.value());
      if (v == null) throw new IllegalArgumentException("missing " + a.value());
      return p.getType() == int.class ? (Object) Integer.valueOf(v) : p.getType() == boolean.class ? Boolean.valueOf(v) : v;
    }
    var r = resolvers.get(p.getType());
    if (r == null) throw new IllegalStateException("no resolver for " + p.getType().getSimpleName());
    return r.apply(request);
  }
}`],
],
'cors-multipart-async': [
  ['m', 'Who enforces CORS?', ['The server', 'The DNS', 'The browser', 'The firewall'], 2, 'The server only states what is allowed; curl ignores it.'],
  ['m', 'Which two URLs have the same origin?', ['https://a.example/x and https://a.example/y', 'http://a.example and https://a.example', 'https://a.example and https://api.a.example', 'https://a.example and https://a.example:8443'], 0, 'Scheme, host and port count, the path does not.'],
  ['m', 'Which request triggers a preflight?', ['GET without own headers', 'POST with application/x-www-form-urlencoded', 'HEAD', 'POST with application/json'], 3, 'A simple form could not send JSON.'],
  ['m', 'The preflight gets 401 from Spring Security. What is missing?', ['A token in the OPTIONS request', '`http.cors(…)` in the security configuration', 'A controller for OPTIONS', 'HTTPS'], 1, 'Then the CorsFilter answers before the login check; a preflight never carries a token.'],
  ['m', 'What does Spring do with `allowedOrigins("*")` and `allowCredentials(true)`?', ['It allows everything', 'It ignores credentials', 'It throws an IllegalArgumentException', 'It allows only GET'], 2, 'The standard forbids the combination.'],
  ['m', 'Which header must be allowed so that a script can read the `Location` header?', ['Access-Control-Expose-Headers', 'Access-Control-Allow-Headers', 'Vary', 'Access-Control-Max-Age'], 0, 'Scripts only see a few standard headers unless others are exposed.'],
  ['m', 'What is the default limit per uploaded file in Spring Boot?', ['Unlimited', '10 MB', '100 MB', '1 MB'], 3, 'And 10 MB per request; larger leads to 413.'],
  ['m', 'What is the danger of `file.getBytes()`?', ['It changes the file', 'The whole file lies in the heap', 'It deletes the file', 'It only works for text'], 1, 'With many large uploads at the same time there is an OutOfMemoryError.'],
  ['m', 'How do you find out reliably whether an upload is a PNG?', ['By checking the content (magic bytes, or better by decoding it)', 'By the file extension', 'By getContentType()', 'By the size'], 0, 'Extension and content type come from the client.'],
  ['m', 'Which status does Spring answer to `Range: bytes=0-99` for a `Resource`?', ['200', '204', '206', '416'], 2, 'Partial Content with Content-Range.'],
  ['m', 'What does `DeferredResult` do with the request thread?', ['It blocks it', 'It goes back to the pool, the connection remains open', 'It ends the JVM thread', 'It starts a new Tomcat'], 1, 'Any thread supplies the result later.'],
  ['m', 'A `DeferredResult` without a timeout value runs out of time. What does the client get?', ['200 with null', '404', 'Nothing', '503'], 3, 'AsyncRequestTimeoutException leads to 503 Service Unavailable.'],
  ['m', 'What are Server-Sent Events?', ['A long HTTP response of the type text/event-stream', 'A protocol of its own on port 8080', 'WebSocket with JSON', 'HTTP push by the operating system'], 0, 'In the browser EventSource reads them.'],
  ['m', 'Which header does `EventSource` send when reconnecting?', ['If-None-Match', 'Retry-After', 'Last-Event-ID', 'Upgrade'], 2, 'So the server can continue after the last received event.'],
  ['m', 'Why does an SSE connection need a heartbeat?', ['For the encryption', 'So that proxies do not close quiet connections and dead clients are noticed', 'So that the id increases', 'The browser demands it'], 1, 'A comment line such as :ping is sufficient.'],
  ['m', 'What is needed when the client also has to send continuously?', ['SSE', 'Long polling', 'StreamingResponseBody', 'WebSocket'], 3, 'SSE only goes from the server to the client.'],
  ['m', 'With `StreamingResponseBody` an error occurs in the middle. Which status does the client see?', ['200, and the connection breaks off', '500', '503', '206'], 0, 'The status has long been sent.'],
  ['m', 'When are virtual threads sufficient instead of `Callable` or `DeferredResult`?', ['For events from another request', 'For WebSocket', 'For slow blocking calls in the same method', 'Never'], 2, 'A blocked virtual thread costs hardly anything.'],
  ['m', 'What does CORS **not** protect against?', ['A script reads foreign responses', 'A foreign page triggers a writing form POST', 'A foreign page reads your JSON', 'Reading with cookies from another origin'], 1, 'Simple requests are executed; only the response is hidden. CSRF protection is responsible for this.'],
  ['m', 'What is the best way for 5 GB uploads?', ['getBytes() with a large heap', 'Base64 in JSON', 'E-mail', 'A pre-signed URL directly to the object storage'], 3, 'The application checks the permission and only stores the reference.'],
  ['o', `import java.util.List;
import org.springframework.web.cors.CorsConfiguration;

public class Main {
  public static void main(String[] args) {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(List.of("*"));
    System.out.print(c.checkOrigin("https://a.example") + " ");
    c.setAllowCredentials(true);
    try { System.out.println(c.checkOrigin("https://a.example")); }
    catch (IllegalArgumentException e) { System.out.println("refused"); }
  }
}`, ['https://a.example https://a.example', '* refused', '* *', 'null refused'], 1, 'Without credentials the wildcard is answered; with credentials Spring refuses the configuration.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `import java.util.List;
import org.springframework.web.cors.CorsConfiguration;

public class Main {
  public static void main(String[] args) {
    var c = new CorsConfiguration();
    c.setAllowedOriginPatterns(List.of("https://*.shop.example"));
    for (String o : new String[] {"https://a.shop.example", "https://shop.example", "http://a.shop.example", "https://a.shop.example.evil.io"})
      System.out.print((c.checkOrigin(o) != null) + " ");
  }
}`, ['true true false false ', 'true false true false ', 'true false false false ', 'true true true true '], 2, 'The pattern demands a subdomain, https and the end of the host.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `import java.net.URI;

public class Main {
  static String origin(String u) { URI x = URI.create(u); return x.getScheme() + "://" + x.getHost() + (x.getPort() < 0 ? "" : ":" + x.getPort()); }
  public static void main(String[] args) {
    String a = origin("https://shop.example/a?x=1");
    for (String u : new String[] {"https://shop.example/b", "http://shop.example/a", "https://shop.example:444/a", "https://api.shop.example/a"})
      System.out.print(a.equals(origin(u)) + " ");
  }
}`, ['true false false false ', 'true true false false ', 'true false false true ', 'false false false false '], 0, 'Only the path and the query differ in the first one.'],
  ['o', `var base = java.nio.file.Path.of("uploads").normalize();
for (String name : List.of("a.png", "../x.sh", "b/../c.png"))
  System.out.print(base.resolve(name).normalize().startsWith(base) + " ");`, ['true true true ', 'true false false ', 'false false false ', 'true false true '], 3, 'normalize removes the ..; only ../x.sh leaves the directory.'],
  ['o', `import java.nio.charset.StandardCharsets;
import org.springframework.http.ContentDisposition;

public class Main {
  public static void main(String[] args) {
    System.out.println(ContentDisposition.attachment().filename("a.pdf").build());
    System.out.println(ContentDisposition.inline().filename("é.pdf", StandardCharsets.UTF_8).build().toString().contains("filename*=UTF-8''%C3%A9.pdf"));
  }
}`, ['attachment; filename="a.pdf"\nfalse', 'attachment; filename="a.pdf"\ntrue', 'attachment; filename=a.pdf\ntrue', 'inline; filename="a.pdf"\ntrue'], 1, 'Non-ASCII names are written in the encoded form filename* as well.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController class C {
  @PostMapping("/up") String up(@RequestPart("file") MultipartFile f) { return f.getOriginalFilename() + " " + f.getSize() + " " + f.isEmpty(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String part : new String[] {"file", "data"}) {
      var r = mvc.perform(multipart("/up").file(new MockMultipartFile(part, "a.txt", "text/plain", "hello".getBytes()))).andReturn().getResponse();
      System.out.print(r.getStatus() + " " + r.getContentAsString() + " ");
    }
  }
}`, ['200 a.txt 5 false 200 a.txt 5 false ', '200 file 5 false 400  ', '200 a.txt 5 false 400  ', '200 a.txt 5 true 415  '], 2, 'The name of the part must match, otherwise there is a 400.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `import java.util.*;

public class Main {
  static List<String> parse(String stream) {
    var out = new ArrayList<String>();
    var data = new StringJoiner("|");
    String event = "message";
    for (String line : stream.split("\\n", -1)) {
      if (line.isEmpty()) { if (data.length() > 0) out.add(event + "=" + data); data = new StringJoiner("|"); event = "message"; }
      else if (line.startsWith("data:")) data.add(line.substring(5).strip());
      else if (line.startsWith("event:")) event = line.substring(6).strip();
    }
    return out;
  }
  public static void main(String[] args) {
    System.out.println(parse("data: a\\ndata: b\\n\\n:ping\\n\\nevent: x\\ndata: c\\n\\ndata: lost"));
  }
}`, ['[message=a|b, x=c]', '[message=a, message=b, x=c]', '[message=a|b, message=ping, x=c, message=lost]', '[a|b, c, lost]'], 0, 'Several data lines form one event; comments and an event without a final empty line are ignored.'],
  ['o', `import org.springframework.web.context.request.async.DeferredResult;

public class Main {
  public static void main(String[] args) {
    var d = new DeferredResult<String>(1000L, "timeout");
    System.out.println(d.hasResult() + " " + d.setResult("a") + " " + d.setResult("b") + " " + d.getResult());
  }
}`, ['false true true b', 'true true false a', 'false true false timeout', 'false true false a'], 3, 'Only the first result counts; setResult returns false for later ones.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `byte[] data = "0123456789".getBytes();
int from = 4, to = 6;                                  // Range: bytes=4-6
byte[] part = Arrays.copyOfRange(data, from, to + 1);
System.out.println(new String(part) + " bytes " + from + "-" + to + "/" + data.length);`, ['45 bytes 4-6/10', '456 bytes 4-6/10', '456 bytes 4-6/3', '345 bytes 4-6/10'], 1, 'Both ends of a range are included.'],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController class C {
  @CrossOrigin(origins = "https://a.example")
  @GetMapping("/x") String x() { return "x"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String o : new String[] {"https://a.example", "https://b.example"}) {
      var r = mvc.perform(get("/x").header("Origin", o)).andReturn().getResponse();
      System.out.print(r.getStatus() + ":" + r.getHeader("Access-Control-Allow-Origin") + " ");
    }
    System.out.println(mvc.perform(get("/x")).andReturn().getResponse().getStatus());
  }
}`, ['200:https://a.example 200:null 200', '200:* 403:null 200', '200:https://a.example 403:null 200', '200:https://a.example 403:null 403'], 2, 'Spring refuses a foreign origin with 403; without an Origin header CORS plays no role.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `long threads = 200, seconds = 10;
System.out.println("waiting 10 s: " + threads / seconds + " requests/s");
System.out.println("waiting 20 ms: " + threads * 1000 / 20 + " requests/s");`, ['waiting 10 s: 20 requests/s\nwaiting 20 ms: 10000 requests/s', 'waiting 10 s: 2000 requests/s\nwaiting 20 ms: 4000 requests/s', 'waiting 10 s: 200 requests/s\nwaiting 20 ms: 200 requests/s', 'waiting 10 s: 20 requests/s\nwaiting 20 ms: 4000 requests/s'], 0, 'Little’s law: throughput = threads / duration. That is why waiting threads are expensive.'],
  ['o', `var emitters = new java.util.concurrent.CopyOnWriteArrayList<>(List.of("A", "B", "C"));
for (String e : emitters) if (e.equals("B")) emitters.remove(e);
System.out.print(emitters + " ");
var list = new ArrayList<>(List.of("A", "B", "C", "D"));
try { for (String e : list) if (e.equals("B")) list.remove(e); System.out.println(list); }
catch (ConcurrentModificationException e) { System.out.println("CME"); }`, ['[A, C] [A, C, D]', 'CME CME', '[A, B, C] CME', '[A, C] CME'], 3, 'The iterator of a CopyOnWriteArrayList works on a snapshot, so dead emitters can be removed during sending.'],
  ['t', 'Explain CORS: what problem it solves, how it works and what it does not do.', 'Browsers apply the same-origin policy: a script may send requests to other origins but not read the response. Without it, any page could read data with the cookies of the user. CORS allows a server to grant exceptions by headers such as Access-Control-Allow-Origin. Simple requests are sent directly and the browser decides afterwards whether the script sees the answer. All others, for example with JSON, Authorization, PUT or DELETE, are preceded by a preflight with OPTIONS.\nIt does not protect the server: clients outside of browsers ignore it, and simple requests from foreign pages are executed. Authentication, authorisation and CSRF protection remain necessary. In Spring I define a CorsConfigurationSource with exact origins that MVC and Security use together; wildcard and credentials do not go together.'],
  ['t', 'The front end reports a CORS error. How do you proceed?', 'I look at the network tab: is it the preflight or the actual request, and which status does it have? Often the CORS message is only a consequence. If OPTIONS gets a 401 or 403 from Spring Security, http.cors is missing there. If the actual request ends with a 500 or in an error from the proxy, the response lacks the CORS headers, and the browser reports CORS although the server has an error.\nThen I compare exactly: the origin with scheme and port, without a slash at the end; the method; the requested headers, where Authorization is often forgotten. I reproduce the preflight with curl and the Origin header. I check whether gateway and application both set headers, since a doubled Access-Control-Allow-Origin is invalid as well. The solution is never to allow everything, but to add the missing origin to the configuration.'],
  ['t', 'What do you have to pay attention to when accepting file uploads?', 'Size: limits in the reverse proxy, in Boot with max-file-size and max-request-size, and a quota per user. Memory: do not read the content completely with getBytes, but copy the stream or use transferTo. Name: the original name can contain path parts, so I generate my own and store the original only as text. Type: extension and Content-Type are claims of the client; I check the magic bytes or decode the image, and re-encode it if possible.\nStorage: outside the web root or in object storage, not in the database. Delivery: with Content-Disposition attachment and nosniff, best from its own domain, so that uploaded HTML or SVG does not run with the rights of my application. Archives are unpacked with limits, files scanned for viruses before others see them. For very large files I give out pre-signed URLs so that the data does not flow through the application.'],
  ['t', 'Compare polling, long polling, SSE and WebSocket.', 'With polling the client asks regularly; simple and robust, but with a delay and many empty answers. With long polling the server holds the request until there is something or a timeout occurs; almost immediate, works everywhere, but each message costs a new request. SSE keeps one HTTP response open and sends any number of text events from the server to the client; the browser reconnects automatically and sends the last id, so nothing is lost.\nWebSocket is a separate protocol after an upgrade, with messages in both directions and binary data. In return one builds reconnecting, authentication and routing oneself, and some proxies cause problems. I choose SSE for notifications, progress and token streams, WebSocket for chats with typing indicators, games and collaborative editors, and polling if a value changes rarely and a delay does not matter.'],
  ['t', 'What are `Callable`, `DeferredResult`, `SseEmitter` and `StreamingResponseBody` for?', 'All four release the request thread before the response is finished. Callable is executed by Spring in a task executor, useful for slow calculations if no virtual threads are available. DeferredResult is an empty container: the controller stores it, and any other thread later sets the result, for example a message listener or another request; this is the basis of long polling.\nSseEmitter allows several events on one connection and formats them as text/event-stream. StreamingResponseBody hands over the OutputStream in order to write large amounts of data piece by piece, without collecting them in memory. In all cases I need a timeout, cleaning up in onCompletion and error handling for a client that has left. Filters and ThreadLocals such as MDC and SecurityContext must be considered, since another thread is working.'],
  ['t', 'Have virtual threads made asynchronous controllers superfluous?', 'For the most frequent case yes: a controller that waits for a database or another service can be written in a blocking way. With spring.threads.virtual.enabled each request gets a virtual thread; while waiting it leaves its carrier, so tens of thousands of waiting requests are no problem. Callable and reactive chains only for saving threads are then unnecessary, and stack traces and transactions remain simple.\nHowever, types in which the result comes from outside remain useful: DeferredResult for an event that another request or a listener triggers, SseEmitter for many events, StreamingResponseBody for large outputs. Moreover virtual threads do not increase other limits: the connection pool still has ten connections, and the external service can only bear so much. So I then need a deliberate limit, for example a semaphore or @ConcurrencyLimit.'],
  ['t', 'How do you operate SSE reliably in production with several instances?', 'Each emitter lives in the instance to which the client is connected. An event must therefore reach all instances, for example by Redis pub/sub or a Kafka topic that each instance reads with its own consumer group. Each event has an ascending id, and the last events are stored for some minutes, so that after reconnecting with Last-Event-ID the missing ones are delivered, from any instance.\nOperation: switch off buffering in the proxy, heartbeat every 20 seconds, timeouts in proxy and Tomcat higher than the heartbeat, a limited number of connections per user. Emitters are held in a concurrent collection and removed in onCompletion, onTimeout and onError. Slow clients must not block the sending thread, so a bounded queue per client. During deployment all connections are closed; clients reconnect with a random delay. HTTP/2 avoids the limit of six connections per host.'],
  ['t', 'How would you deliver an export of several gigabytes?', 'Not as a list in memory. The database is read as a stream, with a forward-only cursor and a fetch size, in a read-only transaction, with projections instead of entities or regular clearing of the persistence context. A StreamingResponseBody writes row by row, so that the heap remains constant. I set Content-Disposition and, for CSV, protect cells that begin with = against formula injection.\nDisadvantages: the connection to the database remains occupied throughout, an error in the middle can no longer change the status, and the client cannot resume. That is why, from a certain size on, I prefer an asynchronous job: POST returns 202 with a status URL, a worker writes the file to object storage, and the client receives a signed link with support for ranges. The job can be repeated, limited and monitored.'],
  ['t', 'What happens with ThreadLocals, filters and transactions when a controller answers asynchronously?', 'The method returns, and the container thread leaves the DispatcherServlet and filters, although the response is open. The result is produced in another thread. ThreadLocals such as the MDC, the SecurityContext or the request attributes are not there automatically; Spring Security transfers the context for Callable, otherwise a TaskDecorator or context propagation helps.\nFilters that measure the duration in finally measure only the first part. There is a second dispatch of the type ASYNC, for which OncePerRequestFilter by default does not run. Interceptors get afterConcurrentHandlingStarted. A @Transactional method is finished as soon as it returns: work in the Callable or in the stream then has no transaction, and lazy relationships fail. So the transaction belongs in the code that is executed in the other thread, as short as possible.'],
  ['t', 'How do you test CORS, uploads and asynchronous endpoints?', 'CORS with MockMvc: an OPTIONS request with Origin and Access-Control-Request-Method; expected are the headers for allowed origins and 403 for foreign ones, with the security configuration switched on, because most errors arise there. Uploads with multipart and MockMultipartFile: a good file, a wrong content with a right type, a name with ../, an empty file. The size limit is enforced by Tomcat, so it needs a test with a real server.\nAsynchronous: MockMvc recognises the start with asyncStarted, and asyncDispatch continues the request with the result. For SSE and timeouts I start the application on a random port and read with the HttpClient or RestTestClient, with fixed numbers of events instead of waiting times. In addition I test that after closing the connection the list of emitters becomes empty.'],
  ['c', 'A CORS decision', 'Write class `Cors` with `Cors(Set<String> origins, Set<String> methods, Set<String> headers, boolean credentials)` and `Map<String, String> preflight(String origin, String method, Set<String> requested)`. Refusal = empty map. Otherwise a sorted map with `Allow-Origin` (the origin, or `*` if `*` is configured), `Allow-Methods` (configured ones, sorted, comma), `Allow-Headers` (only if headers were requested: sorted, lower case) and `Allow-Credentials` = `true` if so. Header names are case-insensitive. `*` with credentials: `IllegalArgumentException` in the constructor.', `import java.util.*;
class Cors {
  Cors(Set<String> origins, Set<String> methods, Set<String> headers, boolean credentials) { }
  Map<String, String> preflight(String origin, String method, Set<String> requested) {
    return Map.of("Allow-Origin", "*");
  }
}`, `Cors c = new Cors(Set.of("https://a.example"), Set.of("PUT", "GET"), Set.of("Content-Type", "X-Id"), true);
checkEq("{Allow-Credentials=true, Allow-Headers=content-type, Allow-Methods=GET,PUT, Allow-Origin=https://a.example}", c.preflight("https://a.example", "PUT", Set.of("CONTENT-TYPE")).toString(), "allowed");
checkEq("{Allow-Credentials=true, Allow-Methods=GET,PUT, Allow-Origin=https://a.example}", c.preflight("https://a.example", "GET", Set.of()).toString(), "without headers");
checkEq("{}", c.preflight("https://a.example.evil.io", "GET", Set.of()).toString(), "foreign origin");
checkEq("{}", c.preflight("http://a.example", "GET", Set.of()).toString(), "other scheme");
checkEq("{}", c.preflight("https://a.example", "DELETE", Set.of()).toString(), "method");
checkEq("{}", c.preflight("https://a.example", "GET", Set.of("x-id", "authorization")).toString(), "one header too many");
Cors open = new Cors(Set.of("*"), Set.of("GET"), Set.of(), false);
checkEq("{Allow-Methods=GET, Allow-Origin=*}", open.preflight("https://b.example", "GET", Set.of()).toString(), "public");
boolean refused = false;
try { new Cors(Set.of("*"), Set.of("GET"), Set.of(), true); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "* with credentials");`, `import java.util.*;
import java.util.stream.*;
class Cors {
  private final Set<String> origins, methods, headers;
  private final boolean credentials;
  Cors(Set<String> origins, Set<String> methods, Set<String> headers, boolean credentials) {
    if (credentials && origins.contains("*")) throw new IllegalArgumentException("exact origins needed");
    this.origins = origins;
    this.methods = new TreeSet<>(methods);
    this.headers = lower(headers);
    this.credentials = credentials;
  }
  Map<String, String> preflight(String origin, String method, Set<String> requested) {
    boolean any = origins.contains("*");
    var wanted = lower(requested);
    if (!any && !origins.contains(origin) || !methods.contains(method) || !headers.containsAll(wanted)) return Map.of();
    var out = new TreeMap<String, String>();
    out.put("Allow-Origin", any ? "*" : origin);
    out.put("Allow-Methods", String.join(",", methods));
    if (!wanted.isEmpty()) out.put("Allow-Headers", String.join(",", wanted));
    if (credentials) out.put("Allow-Credentials", "true");
    return out;
  }
  private static TreeSet<String> lower(Set<String> s) {
    return s.stream().map(x -> x.toLowerCase(Locale.ROOT)).collect(Collectors.toCollection(TreeSet::new));
  }
}`],
  ['c', 'Range header', 'Write class `Ranges` with `record Part(int status, String contentRange, String body)` and `static Part serve(String data, String header)`. `null` or an unintelligible header: 200, contentRange null, everything. `bytes=2-5` (both included), `bytes=7-` (to the end), `bytes=-3` (the last three). An end beyond the data is cut. Start behind the end (or `-0`): 416, `bytes */<length>`, empty body. Otherwise 206 and `bytes a-b/<length>`. Several ranges (comma): treat as unintelligible.', `class Ranges {
  record Part(int status, String contentRange, String body) { }
  static Part serve(String data, String header) { return new Part(200, null, data); }
}`, `String d = "0123456789";
checkEq("Part[status=200, contentRange=null, body=0123456789]", Ranges.serve(d, null).toString(), "no header");
checkEq("Part[status=206, contentRange=bytes 2-5/10, body=2345]", Ranges.serve(d, "bytes=2-5").toString(), "both included");
checkEq("Part[status=206, contentRange=bytes 7-9/10, body=789]", Ranges.serve(d, "bytes=7-").toString(), "to the end");
checkEq("Part[status=206, contentRange=bytes 7-9/10, body=789]", Ranges.serve(d, "bytes=-3").toString(), "the last three");
checkEq("Part[status=206, contentRange=bytes 0-9/10, body=0123456789]", Ranges.serve(d, "bytes=-99").toString(), "more than available");
checkEq("Part[status=206, contentRange=bytes 8-9/10, body=89]", Ranges.serve(d, "bytes=8-100").toString(), "end is cut");
checkEq("Part[status=416, contentRange=bytes */10, body=]", Ranges.serve(d, "bytes=10-").toString(), "behind the end");
checkEq("Part[status=416, contentRange=bytes */10, body=]", Ranges.serve(d, "bytes=-0").toString(), "the last zero");
for (String bad : java.util.List.of("bytes=5-2", "bytes=-", "bytes=a-b", "lines=1-2", "bytes=0-1,3-4"))
  checkEq(200, Ranges.serve(d, bad).status(), bad);`, `class Ranges {
  record Part(int status, String contentRange, String body) { }
  private static final java.util.regex.Pattern P = java.util.regex.Pattern.compile("bytes=(\\\\d*)-(\\\\d*)");

  static Part serve(String data, String header) {
    var all = new Part(200, null, data);
    if (header == null) return all;
    var m = P.matcher(header);
    if (!m.matches() || m.group(1).isEmpty() && m.group(2).isEmpty()) return all;
    int n = data.length(), from, to;
    if (m.group(1).isEmpty()) {
      from = Math.max(0, n - Integer.parseInt(m.group(2)));
      to = n - 1;
    } else {
      from = Integer.parseInt(m.group(1));
      to = m.group(2).isEmpty() ? n - 1 : Integer.parseInt(m.group(2));
      if (!m.group(2).isEmpty() && to < from) return all;
      to = Math.min(to, n - 1);
    }
    if (from >= n) return new Part(416, "bytes */" + n, "");
    return new Part(206, "bytes " + from + "-" + to + "/" + n, data.substring(from, to + 1));
  }
}`],
  ['c', 'Events with resuming', 'Write class `EventHub` with `EventHub(int keep)`, `int publish(String data)` (ids from 1), `Runnable subscribe(int lastId, Consumer<String> client)` and `int clients()`. A client first receives all stored events with an id > `lastId`, then new ones, each as `"id:data"`. Only the last `keep` events are stored; if the client missed some that are no longer there, it first receives `"reset"`. (`lastId` 0 = new client, never a `reset`; it receives the stored ones.) The returned `Runnable` ends the subscription. If a client throws, it is removed and the others still get the event.', `import java.util.*;
import java.util.function.*;
class EventHub {
  private final List<Consumer<String>> clients = new ArrayList<>();
  private int id;
  EventHub(int keep) { }
  int publish(String data) { id++; for (var c : clients) c.accept(id + ":" + data); return id; }
  Runnable subscribe(int lastId, Consumer<String> client) { clients.add(client); return () -> { }; }
  int clients() { return clients.size(); }
}`, `EventHub hub = new EventHub(3);
checkEq(1, hub.publish("a"), "first id");
hub.publish("b");
List<String> x = new ArrayList<>(), y = new ArrayList<>(), z = new ArrayList<>(), w = new ArrayList<>();
Runnable stop = hub.subscribe(0, x::add);
checkEq("[1:a, 2:b]", x.toString(), "stored events");
hub.publish("c");
checkEq("[1:a, 2:b, 3:c]", x.toString(), "live");
hub.subscribe(2, y::add);
checkEq("[3:c]", y.toString(), "resumed after 2");
stop.run();
hub.publish("d"); hub.publish("e");
checkEq("[1:a, 2:b, 3:c]", x.toString(), "unsubscribed");
checkEq("[3:c, 4:d, 5:e]", y.toString(), "y goes on");
hub.subscribe(1, z::add);
checkEq("[reset, 3:c, 4:d, 5:e]", z.toString(), "2 is lost");
hub.subscribe(0, w::add);
checkEq("[3:c, 4:d, 5:e]", w.toString(), "new client without reset");
List<String> v = new ArrayList<>(); hub.subscribe(2, v::add);
checkEq("[3:c, 4:d, 5:e]", v.toString(), "exactly nothing missed");
EventHub h2 = new EventHub(5); List<String> ok = new ArrayList<>();
h2.subscribe(0, s -> { throw new IllegalStateException("gone"); });
h2.subscribe(0, ok::add);
h2.publish("m");
checkEq("[1:m]", ok.toString(), "the others get it");
checkEq(1, h2.clients(), "dead client removed");`, `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class EventHub {
  private final List<Consumer<String>> clients = new CopyOnWriteArrayList<>();
  private final TreeMap<Integer, String> stored = new TreeMap<>();
  private final int keep;
  private int id;
  EventHub(int keep) { this.keep = keep; }

  synchronized int publish(String data) {
    stored.put(++id, data);
    if (stored.size() > keep) stored.pollFirstEntry();
    for (var c : clients) send(c, id + ":" + data);
    return id;
  }
  synchronized Runnable subscribe(int lastId, Consumer<String> client) {
    clients.add(client);
    if (lastId > 0 && !stored.isEmpty() && lastId + 1 < stored.firstKey()) send(client, "reset");
    stored.tailMap(lastId, false).forEach((i, d) -> send(client, i + ":" + d));
    return () -> clients.remove(client);
  }
  int clients() { return clients.size(); }

  private void send(Consumer<String> c, String event) {
    if (!clients.contains(c)) return;
    try { c.accept(event); } catch (RuntimeException e) { clients.remove(c); }
  }
}`],
],
'http-clients': [
  ['m', 'What is the status of `RestTemplate` in Spring 7.1?', ['Recommended', 'Removed', 'Only for tests', 'Deprecated for removal'], 3, 'It carries @Deprecated(since = "7.1", forRemoval = true); RestClient replaces it.'],
  ['m', 'Which call actually sends the request with `RestClient`?', ['get()', 'uri(…)', 'retrieve()', 'body(…)'], 3, 'toEntity, toBodilessEntity and exchange send as well; retrieve alone does not.'],
  ['m', 'How do you get a `List<Quote>` correctly?', ['body(List.class)', 'body(new ParameterizedTypeReference<List<Quote>>() { })', 'body(Quote[].class.getName())', 'body(Quote.class) several times'], 1, 'List.class loses the element type through erasure; you get maps.'],
  ['m', 'Which exception comes for a read timeout?', ['ResourceAccessException', 'HttpServerErrorException', 'HttpClientErrorException.RequestTimeout', 'TimeoutError'], 0, 'There is no response, hence no status.'],
  ['m', 'What does `body(X.class)` return for 204?', ['An empty X', 'An exception', 'null', 'Optional.empty()'], 2, 'requiredBody would throw an exception.'],
  ['m', 'Which request may be repeated safely after a timeout?', ['PUT /orders/7 with the complete state', 'POST /payments without a key', 'PATCH “add 5 to the stock”', 'POST /emails'], 0, 'PUT is idempotent: executed twice, the same state.'],
  ['m', 'What is jitter for in retries?', ['For encryption', 'For shorter waiting', 'For logging', 'So that many clients do not all come back at the same moment'], 3, 'Without randomness, waves of requests arise.'],
  ['m', 'Why should you let `RestClient.Builder` be injected in Boot?', ['Otherwise it does not compile', 'It already has converters, metrics, tracing and timeouts', 'It is a singleton', 'It is faster'], 1, 'A static builder() lacks everything that Boot configures.'],
  ['m', 'What does `onStatus(s -> s.is4xxClientError(), (req, res) -> { })` do?', ['4xx is then treated as a success', '4xx leads to a retry', '4xx still throws', 'It logs the error'], 0, 'A handler that throws nothing swallows the error.'],
  ['m', 'Which annotation marks a GET method in an HTTP interface?', ['@GetMapping', '@RequestLine', '@GetExchange', '@Get'], 2, '@HttpExchange is the general form.'],
  ['m', 'What does a circuit breaker do in the open state?', ['It waits longer', 'It refuses calls at once', 'It opens more connections', 'It repeats endlessly'], 1, 'This saves threads and lets the partner recover.'],
  ['m', 'What does a bulkhead limit?', ['The size of the body', 'The number of retries', 'The duration of a call', 'The number of simultaneous calls to a partner'], 3, 'So one slow partner cannot occupy everything.'],
  ['m', 'A calls B, B calls C; A and B each make up to 3 attempts. How many calls can reach C per original request?', ['3', '6', '9', '27'], 2, '3 attempts by A times 3 by B. With one more repeating client in front it would be 27.'],
  ['m', 'What is wrong with `"/users/" + name`?', ['The values are not encoded, / and ? change the URL', 'It is too slow', 'Strings are immutable', 'Nothing'], 0, 'Use uri("/users/{name}", name).'],
  ['m', 'Which status is **not** worth a retry?', ['503', '422', '429', '504'], 1, 'The same invalid content remains invalid.'],
  ['m', 'What is `MockRestServiceServer` for?', ['For load tests', 'For starting a Tomcat', 'It replaces the network in client tests and checks the requests', 'For mocking controllers'], 2, 'For real delays and broken connections you need WireMock or a real server.'],
  ['m', 'When is `WebClient` the right choice?', ['Always', 'For blocking code', 'Never any more', 'In reactive applications and for streams of events'], 3, 'For blocking code RestClient is simpler.'],
  ['m', 'Why must no foreign API be called within a database transaction?', ['HTTP is forbidden in it', 'The database connection remains occupied while waiting', 'The transaction would roll back the HTTP call', 'JSON would be wrong'], 1, 'With ten connections in the pool, ten slow calls are enough for a standstill.'],
  ['m', 'A partner answers 200 with an HTML maintenance page. What happens with `body(Quote.class)`?', ['UnknownContentTypeException', 'null', 'An empty Quote', 'HttpServerErrorException'], 0, 'No converter reads text/html into a Quote; treat it as a failure of the partner.'],
  ['m', 'How does Boot 4 configure the base URL for the HTTP interfaces of the group `pay`?', ['server.pay.url', 'spring.web.pay', 'spring.http.serviceclient.pay.base-url', 'pay.base'], 2, '@ImportHttpServices(group = "pay", …) assigns the interfaces to the group.'],
  ['o', `import org.springframework.web.util.UriComponentsBuilder;

public class Main {
  public static void main(String[] args) {
    System.out.println(UriComponentsBuilder.fromUriString("/s").queryParam("q", "{q}").encode().buildAndExpand("a+b&c").toUriString());
    System.out.println(UriComponentsBuilder.fromUriString("/s").queryParam("q", "a+b").build().encode().toUriString());
  }
}`, ['/s?q=a%2Bb%26c\n/s?q=a+b', '/s?q=a+b&c\n/s?q=a+b', '/s?q=a%2Bb%26c\n/s?q=a%2Bb', '/s?q=a b c\n/s?q=a b'], 0, 'Only values that are inserted through a placeholder are encoded strictly.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `import org.springframework.http.*;
import org.springframework.web.client.RestClient;
import org.springframework.test.web.client.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

public class Main {
  public static void main(String[] args) {
    var b = RestClient.builder().baseUrl("http://x");
    var server = MockRestServiceServer.bindTo(b).build();
    server.expect(ExpectedCount.manyTimes(), r -> System.out.print(r.getURI().getPath() + " ")).andRespond(withNoContent());
    var c = b.build();
    c.get().uri("/a").retrieve();
    c.get().uri("/b").retrieve().toBodilessEntity();
    System.out.println(c.get().uri("/c").retrieve().body(String.class));
  }
}`, ['/a /b /c null', '/a /b /c ', '/b /c null', '/b null'], 2, '/a is never sent; an empty body gives null.', { lib: 'Spring MVC 7.1 (spring-web, spring-test)' }],
  ['o', `import org.springframework.http.*;
import org.springframework.web.client.*;
import org.springframework.test.web.client.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

public class Main {
  public static void main(String[] args) {
    for (var status : new HttpStatus[] {HttpStatus.NOT_FOUND, HttpStatus.TOO_MANY_REQUESTS, HttpStatus.BAD_GATEWAY}) {
      var b = RestClient.builder().baseUrl("http://x");
      MockRestServiceServer.bindTo(b).build().expect(r -> { }).andRespond(withStatus(status));
      try { b.build().get().uri("/").retrieve().toBodilessEntity(); }
      catch (RestClientResponseException e) { System.out.print(e.getClass().getSimpleName() + ":" + e.getStatusCode().is4xxClientError() + " "); }
    }
  }
}`, ['HttpClientErrorException:true HttpClientErrorException:true HttpServerErrorException:false ', 'NotFound:true TooManyRequests:true BadGateway:false ', 'NotFound:true TooManyRequests:false BadGateway:false ', '404:true 429:true 502:false '], 1, 'There are subclasses for the frequent codes, so you can catch them precisely.', { lib: 'Spring MVC 7.1 (spring-web, spring-test)' }],
  ['o', `import org.springframework.http.*;
import org.springframework.web.client.*;
import org.springframework.test.web.client.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

public class Main {
  public static void main(String[] args) {
    var b = RestClient.builder().baseUrl("http://x");
    MockRestServiceServer.bindTo(b).build().expect(ExpectedCount.twice(), r -> { }).andRespond(withStatus(HttpStatus.CONFLICT).body("busy"));
    var c = b.build();
    int status = c.get().uri("/").exchange((req, res) -> res.getStatusCode().value());
    String body = c.get().uri("/").retrieve().onStatus(HttpStatusCode::isError, (req, res) -> { }).body(String.class);
    System.out.println(status + " " + body);
  }
}`, ['HttpClientErrorException', '409 null', '0 busy', '409 busy'], 3, 'exchange throws nothing, and an empty onStatus handler swallows the error.', { lib: 'Spring MVC 7.1 (spring-web, spring-test)' }],
  ['o', `int base = 100;
for (int n = 0; n < 5; n++) System.out.print(Math.min(1000, base << n) + " ");`, ['100 200 400 800 1000 ', '100 200 300 400 500 ', '100 200 400 800 1600 ', '200 400 800 1000 1000 '], 0, 'Doubling with an upper limit: exponential backoff with a cap.'],
  ['o', `var answers = new ArrayDeque<>(List.of(503, 503, 200));
int calls = 0, status;
do { status = answers.remove(); calls++; } while (status == 503 && calls < 2);
System.out.println(status + " after " + calls);`, ['200 after 3', '503 after 2', '503 after 3', '200 after 2'], 1, 'Two attempts in total, not two repetitions: the good answer is never reached.'],
  ['o', `import java.net.URI;

public class Main {
  public static void main(String[] args) {
    String user = "../admin";
    System.out.println(URI.create("http://x/users/" + user).normalize().getPath());
    System.out.println(URI.create("http://x/users/" + java.net.URLEncoder.encode(user, java.nio.charset.StandardCharsets.UTF_8)).normalize().getPath());
  }
}`, ['/users/../admin\n/users/../admin', '/users/admin\n/users/admin', '/admin\n/users/../admin', '/admin\n/admin'], 2, 'Without encoding the path is left; encoded it remains one segment (getPath shows it decoded).'],
  ['o', `import java.util.*;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.*;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.annotation.*;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;
import org.springframework.test.web.client.MockRestServiceServer;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

@HttpExchange("/items")
interface Items { @GetExchange("/{id}") String one(@PathVariable int id, @RequestParam(required = false) String lang); }

public class Main {
  public static void main(String[] args) {
    var b = RestClient.builder().baseUrl("http://x");
    MockRestServiceServer.bindTo(b).build().expect(r -> System.out.print(r.getMethod() + " " + r.getURI() + " ")).andRespond(withSuccess("ok", MediaType.TEXT_PLAIN));
    var api = HttpServiceProxyFactory.builderFor(RestClientAdapter.create(b.build())).build().createClient(Items.class);
    System.out.println(api.one(5, null));
  }
}`, ['GET http://x/items/5?lang=null ok', 'GET http://x/5 ok', 'GET http://x/items/5?lang= ok', 'GET http://x/items/5 ok'], 3, 'Type and method paths are joined; an optional null is left out.', { lib: 'Spring MVC 7.1 (spring-web, spring-test)' }],
  ['o', `import java.util.concurrent.*;

public class Main {
  static String call(String n, int ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { } return n; }
  public static void main(String[] args) throws Exception {
    var slow = CompletableFuture.supplyAsync(() -> call("live", 3000)).completeOnTimeout("cached", 200, TimeUnit.MILLISECONDS);
    var fast = CompletableFuture.supplyAsync(() -> call("live", 1)).completeOnTimeout("cached", 2000, TimeUnit.MILLISECONDS);
    System.out.println(slow.get() + " " + fast.get());
    System.exit(0);
  }
}`, ['cached live', 'live live', 'cached cached', 'TimeoutException'], 0, 'A fallback value instead of an error after the deadline.'],
  ['o', `record Breaker(int failures, int limit) {
  Breaker fail() { return new Breaker(failures + 1, limit); }
  Breaker ok() { return new Breaker(0, limit); }
  boolean open() { return failures >= limit; }
}

public class Main {
  public static void main(String[] args) {
    var b = new Breaker(0, 3);
    for (char c : "ffoffff".toCharArray()) {
      if (b.open()) { System.out.print("refused "); continue; }
      b = c == 'f' ? b.fail() : b.ok();
      System.out.print(b.failures() + " ");
    }
  }
}`, ['1 2 0 1 2 3 4 ', '1 2 0 1 2 3 refused ', '1 2 3 refused refused refused refused ', '1 2 2 3 refused refused refused '], 1, 'A success resets the counter; after three errors in a row the next call is refused.'],
  ['o', `import org.springframework.core.retry.*;

public class Main {
  public static void main(String[] args) throws Exception {
    int[] calls = {0};
    var t = new RetryTemplate(RetryPolicy.builder().maxRetries(2).delay(java.time.Duration.ofMillis(1)).includes(IllegalStateException.class).build());
    System.out.print(t.execute(() -> { if (++calls[0] < 3) throw new IllegalStateException(); return "ok " + calls[0]; }) + " ");
    calls[0] = 0;
    try { t.execute(() -> { calls[0]++; throw new IllegalArgumentException("bad"); }); }
    catch (RetryException e) { System.out.println(e.getCause().getMessage() + " " + calls[0]); }
  }
}`, ['ok 2 bad 1', 'ok 3 bad 3', 'ok 3 bad 1', 'bad 1 ok 3'], 2, 'maxRetries(2) means three attempts in total; exceptions that are not included are not repeated.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;
import org.springframework.test.web.client.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

record Q(int c) { }

public class Main {
  public static void main(String[] args) {
    var b = RestClient.builder().baseUrl("http://x");
    MockRestServiceServer.bindTo(b).build().expect(ExpectedCount.twice(), r -> { }).andRespond(withSuccess("[{\\"c\\":1}]", MediaType.APPLICATION_JSON));
    var c = b.build();
    List<?> raw = c.get().uri("/").retrieve().body(List.class);
    List<Q> typed = c.get().uri("/").retrieve().body(new ParameterizedTypeReference<>() { });
    System.out.println(raw + " " + typed);
  }
}`, ['[Q[c=1]] [Q[c=1]]', '[{c=1}] [{c=1}]', 'ClassCastException', '[{c=1}] [Q[c=1]]'], 3, 'With List.class Jackson knows no element type and creates maps.', { lib: 'Spring Boot 4.2 (spring-web, spring-test, Jackson 3)' }],
  ['t', 'Which HTTP clients does Spring offer, and which do you choose when?', 'RestClient, since Spring 6.1, is a blocking client with a fluent API. It is my default, particularly with virtual threads, as blocking code then costs hardly any resources. HTTP interfaces are a declarative layer: an interface with @GetExchange and @PostExchange, for which Spring creates a proxy over RestClient or WebClient. I use them as soon as an API has several endpoints, since the interface is documentation and a seam for tests at the same time.\nWebClient is reactive; it is worthwhile in WebFlux applications and for streams such as server-sent events. RestTemplate is deprecated for removal since Spring 7.1; existing code can be converted gradually with RestClient.create(restTemplate). Without Spring, the HttpClient of the JDK is a good choice, and RestClient can also use it underneath.'],
  ['t', 'Which timeouts does an HTTP client need, and how do you choose their values?', 'The connect timeout limits the establishment of the connection; within a data centre one to two seconds are generous, since normally it takes milliseconds. The read timeout limits the waiting for the response; I derive it from measured values of the partner, such as p99 plus a reserve, and not from a feeling. With a connection pool there is the time for waiting for a free connection; if it is missing, an exhausted pool blocks for ever.\nIn addition there is a total limit for the operation including all repetitions, which must be shorter than the timeout of my own caller, otherwise I calculate for nobody. The defaults of many libraries are infinite, so I always set values explicitly, in Boot with spring.http.clients.connect-timeout and read-timeout. A timeout is not a statement about the result: the request may have been processed.'],
  ['t', 'When may you repeat a request, and how do you do it properly?', 'Two conditions: the error is temporary, and the request is repeatable. Temporary are timeouts, interrupted connections, 429, 502, 503 and 504; not 400, 401, 403, 404, 409 or 422. Repeatable are idempotent methods such as GET, PUT and DELETE. A POST only with an idempotency key that the server evaluates, as otherwise a payment can be made twice if only the answer was lost.\nI wait between the attempts with exponentially growing pauses and random jitter, respect Retry-After, limit the number to two or three, and set a total budget. Repetitions happen at one level of the call chain only, otherwise they multiply. During longer failures a circuit breaker stops them. In Spring 7 I use RetryTemplate or @Retryable from the core, or Resilience4j if a circuit breaker and a bulkhead are needed as well.'],
  ['t', 'How do you translate errors of a foreign API into your own application?', 'In an adapter that implements an interface of my own. RestClient throws an HttpClientErrorException or HttpServerErrorException for 4xx and 5xx, a ResourceAccessException without a response, and an UnknownContentTypeException for unexpected content. With onStatus I turn expected statuses directly into domain exceptions, such as 404 into UnknownCustomer. Everything else becomes one of a few own exceptions: PartnerUnavailable for temporary failures, PartnerContractBroken for surprises.\nThe service therefore does not know that HTTP is used. My own API then answers with 502 or 503 and not with the status of the partner; passing on a 401 of the partner to my client would be misleading, as it is my credentials that are wrong. The error body of the partner goes into the log, limited and without secrets, not to the outside. The original exception remains as the cause.'],
  ['t', 'Explain the circuit breaker and the bulkhead using the example of a slow payment provider.', 'The provider answers only after the timeout of three seconds. Without protection each order occupies a thread or a virtual thread with memory and perhaps a database connection; under load everything fills up, and parts of the application that need no payment stand still. The bulkhead limits the simultaneous calls to this provider, for example to 20 by a semaphore; call number 21 is refused immediately.\nThe circuit breaker observes the results. If the error rate in a window exceeds a threshold, it opens: calls fail at once without reaching the provider. After a waiting time it lets a few test calls through in the half-open state; if they succeed, it closes. Both shorten the failure and relieve the provider. What is needed in addition is a decision in business terms: accept the order and collect later, offer another means of payment, or an honest error message.'],
  ['t', 'How do you test an HTTP client?', 'On three levels. In tests of the service I replace my own interface, such as PaymentGateway, by a fake; HTTP plays no role. The client itself I test against a simulated server: MockRestServiceServer replaces the transport and checks URL, method, headers and body, in Boot with @RestClientTest. For timeouts, slow or broken answers I take WireMock, which really listens on a port.\nThe interesting cases are the bad ones: timeout, 503 and then 200, 404, HTML instead of JSON, an empty body, unknown fields and enum values. I also check how often was repeated and that the idempotency key remained the same. All these tests confirm only my idea of the partner. That this is true must be checked by contract tests, for example with Pact, the OpenAPI document of the partner, or a regular test against its sandbox.'],
  ['t', 'What are HTTP interfaces, and what do you gain and lose with them?', 'A Java interface whose methods are annotated with @HttpExchange or its short forms. HttpServiceProxyFactory creates a proxy that forms the request from path, parameters and body and converts the response into the return type. In Spring 7, @ImportHttpServices registers whole groups, and Boot configures base URL and timeouts per group.\nGained: no repetitive code, a readable list of the used endpoints, easy replacement in tests, independence from the concrete client. Lost: some control, since special cases, such as deciding by status for a single call, need ResponseEntity or a status handler on the client. Compared with OpenFeign, which is only maintained now, no further library is necessary. I do not share the same interface between client and server in a jar, because then both must be released together; each consumer describes only what it needs.'],
  ['t', 'A service calls five other services to build a page. How do you do that efficiently and safely?', 'One after the other the durations add up, so I call independent ones in parallel: with virtual threads and structured concurrency or with CompletableFuture. All get a common deadline, for example 800 ms, derived from the promised response time of the page. What is missing then is replaced: recommendations are left out, the price comes from the cache. Only the product itself is necessary; if it fails, the page fails.\nTo protect myself each partner has its own timeout, limit and circuit breaker, so that the slowest one does not determine everything. Blocking calls with CompletableFuture must not run in the common pool. Context such as trace id and login must be passed to the threads. If the fan-out becomes large, I question the design: aggregation in a backend for frontend, or data that arrives by events and lies ready in my own database.'],
  ['t', 'Calls to a partner are slow, but the partner says it answers in 50 ms. What do you investigate?', 'First I separate the phases: waiting for a connection from the pool, DNS, establishing, TLS, waiting for the first byte, reading, and converting. The metric http.client.requests or a trace shows the total duration; the pool metrics show pending requests. A frequent cause is the pool: Apache HttpClient allows five connections per host by default, so under load requests queue up in my own application.\nFurther candidates: no keep-alive, so that every call establishes TLS anew; connections that a firewall has silently dropped; slow DNS; repetitions that hide errors and lengthen the duration; garbage collection pauses; or a proxy in between. I compare with curl and its timing output from the same machine, and look at thread dumps: if the threads are in the method for leasing a connection, it is the pool.'],
  ['t', 'Why should a remote call not be made inside a database transaction?', 'A transaction holds a connection of the pool and possibly locks on rows until commit. If a call to a partner that takes three seconds or hangs lies in between, the connection is occupied all this time. With a typical pool of ten connections a few simultaneous requests are enough, and the whole application waits for connections. Locks block other users too.\nIn addition the two cannot be committed together: if the payment succeeds and the commit fails afterwards, the customer has paid without an order. A rollback does not undo HTTP. Better: first transaction stores the intention, with the state PENDING and an idempotency key; then the call without a transaction; then a second short transaction stores the result. If something fails in between, a job finds the PENDING entries and clarifies them by querying the partner. For events to other systems the outbox pattern serves the same purpose.'],
  ['c', 'Retry with rules', 'Write class `Retrier` with `Retrier(int maxAttempts, long baseMs, long maxWaitMs)`, `<T> T call(boolean idempotent, Callable<T> action) throws Exception` and `List<Long> waits()` (do not sleep, only record). `HttpError extends RuntimeException` has `status` (0 = timeout) and `retryAfterMs` (0 = none). Repeat for 429 and 503 always, for 0, 502, 504 only if `idempotent`, otherwise throw on. Waiting time: `baseMs`, doubled each time, at least `retryAfterMs`. If the **sum** of the waiting times would exceed `maxWaitMs`, give up. Other exceptions: throw immediately. `waits()` refers to the last `call`.', `import java.util.*;
import java.util.concurrent.*;
class HttpError extends RuntimeException {
  final int status; final long retryAfterMs;
  HttpError(int status, long retryAfterMs) { super("" + status); this.status = status; this.retryAfterMs = retryAfterMs; }
}
class Retrier {
  Retrier(int maxAttempts, long baseMs, long maxWaitMs) { }
  <T> T call(boolean idempotent, Callable<T> action) throws Exception {
    while (true) try { return action.call(); } catch (HttpError e) { if (e.status < 500) throw e; }
  }
  List<Long> waits() { return List.of(); }
}`, `Function<int[], java.util.concurrent.Callable<String>> script = codes -> { int[] i = {0}; return () -> { int c = codes[i[0]++]; if (c == 200) return "ok"; if (c == -1) throw new IllegalStateException("bug"); throw new HttpError(c, c == 429 ? 700 : 0); }; };
Retrier r = new Retrier(4, 100, 2000);
checkEq("ok", r.call(true, script.apply(new int[] {503, 0, 504, 200})), "three repetitions");
checkEq("[100, 200, 400]", r.waits().toString(), "doubled");
checkEq("ok", r.call(false, script.apply(new int[] {429, 503, 200})), "not processed: always allowed");
checkEq("[700, 200]", r.waits().toString(), "Retry-After counts, list is new");
java.util.function.BiFunction<Boolean, int[], String> fails = (idem, codes) -> { try { return r.call(idem, script.apply(codes)); } catch (HttpError e) { return e.status + " " + r.waits(); } catch (Exception e) { return e.getMessage() + " " + r.waits(); } };
checkEq("0 []", fails.apply(false, new int[] {0, 200}), "POST after a timeout");
checkEq("404 []", fails.apply(true, new int[] {404, 200}), "permanent");
checkEq("503 [100, 200, 400]", fails.apply(true, new int[] {503, 503, 503, 503, 200}), "four attempts");
checkEq("429 [700, 700]", fails.apply(true, new int[] {429, 429, 429, 200}), "budget: 2100 would be too much");
checkEq("bug []", fails.apply(true, new int[] {-1, 200}), "own bug");`, `import java.util.*;
import java.util.concurrent.*;
class HttpError extends RuntimeException {
  final int status; final long retryAfterMs;
  HttpError(int status, long retryAfterMs) { super("" + status); this.status = status; this.retryAfterMs = retryAfterMs; }
}
class Retrier {
  private final int maxAttempts; private final long baseMs, maxWaitMs;
  private List<Long> waits = List.of();
  Retrier(int maxAttempts, long baseMs, long maxWaitMs) { this.maxAttempts = maxAttempts; this.baseMs = baseMs; this.maxWaitMs = maxWaitMs; }

  <T> T call(boolean idempotent, Callable<T> action) throws Exception {
    waits = new ArrayList<>();
    long sum = 0;
    for (int n = 1; ; n++) {
      try { return action.call(); }
      catch (HttpError e) {
        boolean may = switch (e.status) { case 429, 503 -> true; case 0, 502, 504 -> idempotent; default -> false; };
        long wait = Math.max(baseMs << (n - 1), e.retryAfterMs);
        if (!may || n == maxAttempts || sum + wait > maxWaitMs) throw e;
        sum += wait;
        waits.add(wait);
      }
    }
  }
  List<Long> waits() { return waits; }
}`],
  ['c', 'A circuit breaker', 'Write class `Breaker` with `Breaker(int failures, long openMs, LongSupplier clock)` and `<T> T call(Supplier<T> action, Supplier<T> fallback)`, plus `String state()`: `CLOSED`, `OPEN`, `HALF_OPEN`. After `failures` errors (RuntimeException) **in a row**: open. While open: only `fallback`, the action is not called. From `openMs` after opening: `HALF_OPEN`, one test call is let through; success closes, an error opens again (time starts anew). A failed call also returns the fallback.', `import java.util.function.*;
class Breaker {
  Breaker(int failures, long openMs, LongSupplier clock) { }
  <T> T call(Supplier<T> action, Supplier<T> fallback) {
    try { return action.get(); } catch (RuntimeException e) { return fallback.get(); }
  }
  String state() { return "CLOSED"; }
}`, `long[] now = {0}; int[] calls = {0};
Breaker b = new Breaker(3, 1000, () -> now[0]);
Supplier<String> ok = () -> { calls[0]++; return "live"; }, bad = () -> { calls[0]++; throw new IllegalStateException(); }, fb = () -> "cache";
checkEq("live", b.call(ok, fb), "closed");
b.call(bad, fb); b.call(bad, fb); b.call(ok, fb); b.call(bad, fb);
checkEq("cache", b.call(bad, fb), "failed call gives the fallback");
checkEq("CLOSED", b.state(), "only two in a row");
b.call(bad, fb);
checkEq("OPEN", b.state(), "three in a row");
int before = calls[0];
checkEq("cache", b.call(ok, fb), "refused");
checkEq(before, calls[0], "action not called");
now[0] = 999; checkEq("OPEN", b.state(), "still open");
now[0] = 1000; checkEq("HALF_OPEN", b.state(), "test allowed");
checkEq("cache", b.call(bad, fb), "test fails");
checkEq("OPEN", b.state(), "open again after one error");
now[0] = 1999; checkEq("OPEN", b.state(), "time starts anew");
now[0] = 2000; checkEq("live", b.call(ok, fb), "test succeeds");
checkEq("CLOSED", b.state(), "closed");
b.call(bad, fb); b.call(bad, fb);
checkEq("CLOSED", b.state(), "counter was reset");`, `import java.util.function.*;
class Breaker {
  private final int limit; private final long openMs; private final LongSupplier clock;
  private int failures;
  private boolean open;
  private long openedAt;
  Breaker(int failures, long openMs, LongSupplier clock) { this.limit = failures; this.openMs = openMs; this.clock = clock; }

  synchronized <T> T call(Supplier<T> action, Supplier<T> fallback) {
    if (state().equals("OPEN")) return fallback.get();
    try {
      T result = action.get();
      failures = 0;
      open = false;
      return result;
    } catch (RuntimeException e) {
      failures++;
      if (open || failures >= limit) { open = true; openedAt = clock.getAsLong(); }
      return fallback.get();
    }
  }
  synchronized String state() {
    return !open ? "CLOSED" : clock.getAsLong() - openedAt >= openMs ? "HALF_OPEN" : "OPEN";
  }
}`],
  ['c', 'A URI template', 'Write class `Template` with `static String expand(String template, Object... values)`. Every `{name}` is replaced in order; the values are encoded as UTF-8 so that only `A–Z a–z 0–9 - . _ ~` remain unchanged (space → `%20`, upper-case hex). The same name a second time uses the same value again. Too few or too many values: `IllegalArgumentException`. The fixed text stays as it is.', `class Template {
  static String expand(String template, Object... values) {
    for (Object v : values) template = template.replaceFirst("\\\\{\\\\w+\\\\}", v.toString());
    return template;
  }
}`, `checkEq("/q/INFY", Template.expand("/q/{s}", "INFY"), "simple");
checkEq("/q/a%2Fb%20c", Template.expand("/q/{s}", "a/b c"), "slash and space");
checkEq("/s?q=a%26b%2Bc&n=5", Template.expand("/s?q={q}&n={n}", "a&b+c", 5), "query");
checkEq("/%C3%A9%E2%82%AC", Template.expand("/{x}", "é€"), "UTF-8");
checkEq("/a/b/a", Template.expand("/{x}/{y}/{x}", "a", "b"), "same name");
checkEq("/-._~%2A", Template.expand("/{x}", "-._~*"), "unreserved characters");
checkEq("/%24%7By%7D/z", Template.expand("/{x}/{y}", "\${y}", "z"), "braces and dollar in the value");
for (Object[] v : new Object[][] {{}, {"a", "b"}}) {
  boolean thrown = false;
  try { Template.expand("/{x}", v); } catch (IllegalArgumentException e) { thrown = true; }
  check(thrown, v.length + " values for one name");
}`, `import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.*;
class Template {
  private static final Pattern NAME = Pattern.compile("\\\\{(\\\\w+)\\\\}");

  static String expand(String template, Object... values) {
    var known = new HashMap<String, String>();
    int[] next = {0};
    String result = NAME.matcher(template).replaceAll(m -> Matcher.quoteReplacement(known.computeIfAbsent(m.group(1), n -> {
      if (next[0] == values.length) throw new IllegalArgumentException("no value for " + n);
      return encode(String.valueOf(values[next[0]++]));
    })));
    if (next[0] < values.length) throw new IllegalArgumentException("too many values");
    return result;
  }
  private static String encode(String s) {
    var out = new StringBuilder();
    for (byte b : s.getBytes(StandardCharsets.UTF_8)) {
      char c = (char) (b & 0xff);
      if (c < 128 && (Character.isLetterOrDigit(c) || "-._~".indexOf(c) >= 0)) out.append(c);
      else out.append(String.format("%%%02X", b & 0xff));
    }
    return out.toString();
  }
}`],
],
'openapi-springdoc': [
  ['m', 'What is OpenAPI?', ['A web server', 'A Java library', 'A specification for describing HTTP APIs', 'A test tool'], 2, 'Swagger UI and springdoc are tools that work with it.'],
  ['m', 'Under which path does springdoc provide the document by default?', ['/v3/api-docs', '/openapi', '/swagger.json', '/actuator/api'], 0, 'As YAML under /v3/api-docs.yaml.'],
  ['m', 'Which part of the document contains the data types?', ['info', 'paths', 'servers', 'components/schemas'], 3, 'Operations refer to them with $ref.'],
  ['m', 'What does `required: ["name"]` mean in a schema?', ['name must not be null', 'name must be present', 'name must be unique', 'name must not be empty'], 1, 'Whether null is allowed is stated by the type.'],
  ['m', 'What does springdoc make of `@Size(max = 40) String name`?', ['maxLength: 40', 'maximum: 40', 'A pattern', 'Nothing'], 0, 'Bean Validation constraints are translated into JSON Schema.'],
  ['m', 'Why is `cents` in `record New(@Min(1) int cents)` not listed as required?', ['Jackson ignores int', 'int is always 0', 'springdoc takes required from annotations such as @NotNull, not from primitive types', 'It is a bug in Java'], 2, 'Set requiredMode = REQUIRED, since a missing int is refused at run time.'],
  ['m', 'A method returns `ResponseEntity.status(201).body(x)`. Which status does the document show without further information?', ['201', '200', '204', 'none'], 1, 'The generator sees the signature, not the body of the method.'],
  ['m', 'What is the `operationId` used for above all?', ['As a primary key', 'For sorting', 'For security', 'As the method name in generated clients'], 3, 'So it should be unique and stable.'],
  ['m', 'What does `@Hidden` do?', ['The endpoint is missing in the document but can still be called', 'The endpoint returns 404', 'Only admins see the endpoint', 'The endpoint is deleted'], 0, 'Access is regulated by Spring Security.'],
  ['m', 'How do you switch off the document in production?', ['spring.mvc.docs=false', 'openapi.off=true', 'springdoc.api-docs.enabled=false', 'By deleting the controllers'], 2, 'The path then gives 404.'],
  ['m', 'Which change in a **response** is compatible?', ['Removing a field', 'Adding a field', 'Changing the type of a field', 'A required field becomes optional'], 1, 'Clients ignore unknown fields; everything else can break them.'],
  ['m', 'Which change in a **request** is compatible?', ['A new required field', 'A lower maximum length', 'Another type', 'A required field becomes optional'], 3, 'The server becomes more tolerant, old requests remain valid.'],
  ['m', 'What does “contract first” mean?', ['The OpenAPI document is written and agreed before the code', 'A lawyer checks the API', 'The controllers come before the services', 'First the tests, then the code'], 0, 'Front end and back end can then start at the same time.'],
  ['m', 'What does `@SecurityScheme` do in springdoc?', ['It protects the endpoints', 'It encrypts the JSON', 'It describes the login method in the document', 'It creates users'], 2, 'The Swagger UI then shows the button “Authorize”.'],
  ['m', 'Which library is no longer maintained and does not work with Boot 3 and 4?', ['springdoc', 'Springfox', 'openapi-generator', 'Swagger UI'], 1, 'Existing projects migrate to springdoc.'],
  ['m', 'Two classes `a.Address` and `b.Address` are used. What happens by default?', ['Two schemas a.Address and b.Address', 'A start error', 'Both are left out', 'Only one schema “Address” is created, one wins'], 3, 'Use @Schema(name = …) or springdoc.use-fqn=true.'],
  ['m', 'What is the counterpart of OpenAPI for message-based interfaces?', ['AsyncAPI', 'GraphQL', 'WSDL', 'Protobuf'], 0, 'It describes channels and messages, for example for Kafka.'],
  ['m', 'Where does the document best live so that changes are noticed?', ['In a wiki', 'In the database', 'In version control, with a comparison in the build', 'In the mailbox of the architect'], 2, 'Then each change is visible in the review, and a tool judges it.'],
  ['m', 'The Swagger UI behind a proxy calls `http://10.0.0.5:8080`. What is missing?', ['CORS', 'The processing of the forwarded headers, or an explicit servers entry', 'A newer browser', 'HTTPS in Tomcat'], 1, 'server.forward-headers-strategy=framework uses X-Forwarded-Host and -Proto.'],
  ['m', 'An `@ExceptionHandler` with `@ResponseStatus(NOT_FOUND)` stands in the advice. What does springdoc make of it?', ['Nothing', 'A path /error', 'A 404 only on GET operations', 'A 404 response on every operation'], 3, 'springdoc.override-with-generic-response=false switches this off.'],
  ['o', `import io.swagger.v3.core.converter.ModelConverters;
import jakarta.validation.constraints.*;

record New(@NotNull String a, @Min(1) int b, @NotNull Integer c, String d) { }

public class Main {
  public static void main(String[] args) {
    System.out.println(ModelConverters.getInstance(true).read(New.class).get("New").getRequired());
  }
}`, ['[a, b, c]', '[a, c]', '[a, b, c, d]', '[]'], 1, 'A primitive int with @Min does not count as required.', { lib: 'springdoc-openapi 3.3 (swagger-core 3)' }],
  ['o', `import io.swagger.v3.core.converter.ModelConverters;
import io.swagger.v3.oas.models.media.Schema;

record T(int a, long b, java.time.LocalDate c, java.util.UUID d) { }

public class Main {
  public static void main(String[] args) {
    ModelConverters.getInstance(true).read(T.class).get("T").getProperties()
        .forEach((name, s) -> System.out.print(name + ":" + ((Schema<?>) s).getFormat() + " "));
  }
}`, ['a:int32 b:int64 c:date d:uuid ', 'a:int b:long c:LocalDate d:UUID ', 'a:null b:null c:date d:uuid ', 'a:int32 b:int32 c:date-time d:uuid '], 0, 'The format distinguishes what JSON itself does not: int and long, date and text.', { lib: 'springdoc-openapi 3.3 (swagger-core 3)' }],
  ['o', `import io.swagger.v3.core.converter.ModelConverters;
import io.swagger.v3.oas.annotations.media.Schema;

record U(String name, @Schema(hidden = true) String passwordHash, @Schema(requiredMode = Schema.RequiredMode.REQUIRED) int age) { }

public class Main {
  public static void main(String[] args) {
    var s = ModelConverters.getInstance(true).read(U.class).get("U");
    System.out.println(s.getProperties().keySet() + " " + s.getRequired());
  }
}`, ['[name, passwordHash, age] [age]', '[name, age] [name, age]', '[name, age] [age]', '[name] [age]'], 2, 'hidden only concerns the document: Jackson still writes passwordHash into the JSON!', { lib: 'springdoc-openapi 3.3 (swagger-core 3)' }],
  ['o', `import java.util.*;

class Api { List<String> names() { return null; } }

public class Main {
  public static void main(String[] args) throws Exception {
    var m = Api.class.getDeclaredMethod("names");
    System.out.println(m.getReturnType().getSimpleName() + " " + m.getGenericReturnType());
  }
}`, ['List<String> java.util.List', 'List java.util.List', 'List<String> java.util.List<java.lang.String>', 'List java.util.List<java.lang.String>'], 3, 'The signature of the method keeps the type argument; the generator needs the generic variant.'],
  ['o', `var before = Set.of("id", "name", "price");
var after = Set.of("id", "name", "cents");
var lost = new TreeSet<>(before); lost.removeAll(after);
System.out.println(lost.isEmpty() ? "ok" : "breaking: " + lost);`, ['breaking: [price]', 'ok', 'breaking: [cents]', 'breaking: [cents, price]'], 0, 'A renaming is a removal plus an addition; the removal breaks.'],
  ['o', `import io.swagger.v3.core.converter.ModelConverters;

record Node(String name, Node parent) { }

public class Main {
  public static void main(String[] args) {
    var all = ModelConverters.getInstance(true).readAll(Node.class);
    System.out.println(all.size() + " " + ((io.swagger.v3.oas.models.media.Schema<?>) all.get("Node").getProperties().get("parent")).get$ref());
  }
}`, ['2 null', '1 #/components/schemas/Node', '1 null', 'StackOverflowError'], 1, 'A recursive type refers to itself by $ref.', { lib: 'springdoc-openapi 3.3 (swagger-core 3)' }],
  ['o', `var ids = new TreeMap<String, Integer>();
for (String method : List.of("one", "list", "one", "one")) {
  int n = ids.merge(method, 1, Integer::sum);
  System.out.print(method + (n == 1 ? "" : "_" + (n - 1)) + " ");
}`, ['one list one one ', 'one_1 list_1 one_2 one_3 ', 'one list one_1 one_2 ', 'one list one_2 one_3 '], 2, 'This is how generated operation ids arise; a new method in between shifts the numbers.'],
  ['o', `import jakarta.validation.constraints.*;
import io.swagger.v3.core.converter.ModelConverters;
import io.swagger.v3.oas.models.media.Schema;

record P(@Size(min = 2, max = 5) String code, @Min(1) @Max(9) int n, @Pattern(regexp = "[a-z]+") String s) { }

public class Main {
  public static void main(String[] args) {
    var p = ModelConverters.getInstance(true).read(P.class).get("P").getProperties();
    var code = (Schema<?>) p.get("code"); var n = (Schema<?>) p.get("n"); var s = (Schema<?>) p.get("s");
    System.out.println(code.getMinLength() + ".." + code.getMaxLength() + " " + n.getMinimum() + ".." + n.getMaximum() + " " + s.getPattern());
  }
}`, ['null..null 1..9 null', '2..5 null..null [a-z]+', '0..5 1..9 null', '2..5 1..9 [a-z]+'], 3, 'Constraints are documentation and check at the same time.', { lib: 'springdoc-openapi 3.3 (swagger-core 3)' }],
  ['o', `enum Size { S, M, L, XL }

public class Main {
  static String oldClient(String v) {
    return switch (v) { case "S" -> "small"; case "M" -> "medium"; case "L" -> "large"; default -> "unknown"; };
  }
  public static void main(String[] args) {
    for (Size s : Size.values()) System.out.print(oldClient(s.name()) + " ");
  }
}`, ['small medium large unknown ', 'small medium large ', 'small medium large XL ', 'MatchException'], 0, 'With a default branch the client survives a new enum value.'],
  ['o', `import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.Info;

public class Main {
  public static void main(String[] args) {
    var doc = new OpenAPI().info(new Info().title("T").version("2"))
        .path("/a", new PathItem().get(new Operation().operationId("getA")).delete(new Operation().operationId("dropA")));
    doc.getPaths().forEach((p, item) -> item.readOperationsMap().forEach((m, op) -> System.out.print(m + " " + p + " " + op.getOperationId() + "; ")));
  }
}`, ['GET /a getA; ', 'GET /a getA; DELETE /a dropA; ', '/a getA dropA; ', 'DELETE /a dropA; GET /a getA; '], 1, 'One path contains one operation per method.', { lib: 'springdoc-openapi 3.3 (swagger-core 3)' }],
  ['o', `import java.util.*;

record F(String type, boolean required) { }

public class Main {
  static boolean requestBreaks(F o, F n) { return !o.type().equals(n.type()) || !o.required() && n.required(); }
  static boolean responseBreaks(F o, F n) { return !o.type().equals(n.type()) || o.required() && !n.required(); }
  public static void main(String[] args) {
    F must = new F("string", true), may = new F("string", false);
    System.out.println(requestBreaks(may, must) + " " + responseBreaks(may, must) + " " + requestBreaks(must, may) + " " + responseBreaks(must, may));
  }
}`, ['true true false false', 'false true true false', 'true false false true', 'true false true false'], 2, 'Request and response behave in opposite ways.'],
  ['o', `import tools.jackson.databind.json.JsonMapper;
import io.swagger.v3.oas.annotations.media.Schema;

record User(String name, @Schema(hidden = true) String hash) { }

public class Main {
  public static void main(String[] args) {
    System.out.println(JsonMapper.shared().writeValueAsString(new User("asha", "x9")));
  }
}`, ['{"name":"asha"}', '{"name":"asha","hash":null}', '{"hash":"x9"}', '{"name":"asha","hash":"x9"}'], 3, 'Swagger annotations do not change the JSON; here @JsonIgnore or, better, an own DTO is needed.', { lib: 'springdoc-openapi 3.3 (Jackson 3)' }],
  ['t', 'What are OpenAPI, Swagger and springdoc, and how are they connected?', 'OpenAPI is a specification, maintained by the OpenAPI Initiative, for describing HTTP APIs in JSON or YAML: paths, operations, parameters, bodies, responses and schemas. It originated from the Swagger specification, which is why both names are often mixed up. Swagger today means tools of the company SmartBear, such as Swagger UI, which displays a document and allows requests, the editor and the annotations.\nspringdoc is a library that creates an OpenAPI document at run time from the mappings, types and constraints of a Spring application and integrates the Swagger UI. It provides /v3/api-docs. The document itself is independent of Spring: generators for clients, mock servers, gateways and diff tools read it. So the valuable thing is the document, and the UI is one of many consumers.'],
  ['t', 'Where is a generated OpenAPI document inaccurate, and what do you do about it?', 'The generator knows signatures, not behaviour. It does not see statuses that are set in the method body: a ResponseEntity with 201 is documented as 200. Primitive fields such as int are not marked as required, although the deserialisation refuses their absence. Return types such as ResponseEntity of wildcard or Object give an empty schema. Duplicate method names get numbered operation ids, which can shift. Exceptions of the advice appear at all operations, even where they do not fit.\nAgainst that help precise return types, @ResponseStatus or @ApiResponse, requiredMode, explicit operation ids, and an own schema for errors. In addition I check with tests that real responses correspond to the schema, for example with a validator in integration tests. And somebody should read the document once from the point of view of a client before others rely on it.'],
  ['t', 'Compare code first and contract first.', 'With code first I write controllers and generate the document. There is no second source, the start is fast, and the document corresponds to the signatures. The disadvantages: the design arises incidentally and often reflects internal classes, and consumers have to wait for the implementation. With contract first the parties agree on a YAML file; afterwards the front end works against a mock server, and the back end generates interfaces from it that the controllers implement. The design is deliberate, and deviations are noticed by the compiler.\nContract first costs discipline and good knowledge of the format. I choose it for public APIs, for partners and for several teams. For an internal service with one consumer code first is sufficient, supplemented by a stored document and a diff in the build. In both cases the important thing is that a machine checks the agreement of code and document.'],
  ['t', 'How do you prevent unnoticed breaking changes to an API?', 'The OpenAPI document lies in the repository as the released state. In the build the current document is generated and compared, with a tool such as oasdiff or openapi-diff that distinguishes between compatible and breaking. Breaking are, in the request, new required fields, stricter limits, other types, and in the response removed fields, other types, required fields that become optional, new statuses. If the change is breaking, the build fails.\nCompatible changes are accepted by updating the file, so they are visible in the review. An intended breaking change requires a new version of the operation and a period in which both exist. In addition consumer-driven contract tests show which fields somebody really uses; with that one can also remove something if it is proven that nobody needs it. Behaviour that is not in the schema, such as the sort order, needs ordinary tests.'],
  ['t', 'How do you handle the API documentation in production from a security point of view?', 'For internal APIs I switch off document and UI in the production profile with springdoc.api-docs.enabled and springdoc.swagger-ui.enabled, or I protect the paths with a login and a role. Otherwise an attacker receives a complete list of all endpoints, parameters and types, which makes the search for weak points easier, especially for forgotten administrative functions.\nFor public APIs the documentation is of course accessible, but as a deliberately published file on a documentation page, separated with GroupedOpenApi from internal parts. The actual protection must not depend on it: hidden endpoints can be guessed, and @Hidden changes nothing about access. Every endpoint needs its rule in Spring Security. The Swagger UI also sends real requests; in production this can mean real orders, another reason to offer it in a sandbox.'],
  ['t', 'How do you keep controllers readable despite many documentation annotations?', 'First I let the code speak: precise types, records, constraints and sensible names make most annotations unnecessary. Duplicate statements such as a description “name of the customer” for customerName I leave out. Second, what applies to all operations is described in one place: error responses, a header for the request id or the security scheme are added by an OpenApiCustomizer or OperationCustomizer.\nThird, I can move annotations to an interface that the controller implements; in the controller only the logic remains. This also suits contract first, where the interface is generated. Fourth, Javadoc can be evaluated with the therapi processor, so that comments serve both developers and the document. For recurring combinations I define composed annotations, for example @NotFoundResponse, which includes the corresponding @ApiResponse.'],
  ['t', 'What do you gain by generating clients from the OpenAPI document, and which problems occur?', 'Gained are type safety across the language boundary and less routine work: if a field is renamed, the front end does not compile any more, instead of showing undefined. Types, paths and enums are always those of the server. This is particularly worthwhile with many operations and several consumers.\nProblems: the quality depends on the document, with missing required information everything is optional, with unstable operation ids the method names change. Some generators create extensive code with dependencies of their own that nobody wants to maintain; therefore I often generate only the types and write the thin call layer myself. New enum values can break strict clients. Generated code should be created in the build from a versioned document and not from a running server, so that a build is repeatable. And a shared client library in Java must not couple services to the same release.'],
  ['t', 'What belongs in a good description of an operation beyond what the generator finds?', 'The purpose in one sentence from the point of view of the caller, not of the implementation. All expected responses, especially errors: which 4xx with which type in the ProblemDetail, and what the client can do. Realistic examples for request and response, as most developers copy these first. Meaning and units of fields: is the amount in cents or in rupees, is the time in UTC, what does null mean?\nFurthermore behaviour that no schema expresses: is the operation idempotent, is there an idempotency key, which sort order applies, which limits and rate limits, how fresh are the data? Is the result immediately visible or processed asynchronously? Which permission is needed? And the life cycle: since when available, deprecated with a reference to the successor. With this information a partner can integrate without asking questions.'],
  ['t', 'How do you check that an implementation conforms to its OpenAPI document?', 'Several levels. If the interfaces are generated from the contract, the compiler guarantees paths, parameters and types. In integration tests a validator checks the actual requests and responses against the document; libraries such as swagger-request-validator can be inserted into MockMvc or RestClient. Then a response with an undocumented field or a wrong format fails.\nProperty-based tools such as Schemathesis generate requests from the document, including edge cases, and look for responses that are not described, above all status 500. From the point of view of the consumers, contract tests with Pact supplement this, since they check the fields really used. With code first the comparison of the generated document with the stored one is added. In production I could validate samples in the gateway, only logging, to find deviations of old clients.'],
  ['t', 'What happens technically when springdoc generates the document?', 'On the first call of /v3/api-docs, springdoc asks the RequestMappingHandlerMapping for all registered mappings. For each handler method it reads path, HTTP method, consumes and produces, and analyses the parameters by their annotations: @PathVariable, @RequestParam, @RequestHeader, @RequestBody. Special parameters such as HttpServletRequest or Principal are ignored, Pageable is resolved into page, size and sort.\nThe types are translated into JSON Schema by the ModelConverters of swagger-core with the aid of Jackson, so that @JsonProperty and naming strategies are considered, plus constraints of Bean Validation. Generic return types are read by reflection. Methods of a @ControllerAdvice supply generic error responses. Then swagger annotations supplement or overwrite the result, customizers run, and the document is cached. Schemas are named after the simple class name, which leads to conflicts with equal names in several packages.'],
  ['c', 'Find the breaking changes', 'Write class `Diff` with `static List<String> breaking(Map<String, Map<String, String>> before, Map<String, Map<String, String>> after)`. Keys of the outer map: `"GET /a 200"` (a response) or `"POST /a body"` (a request). Inner map: field → type, `!` at the end means required. Breaking: the operation is missing (`"GET /a 200 missing"`); **response**: field missing or type changed or no longer required; **request**: new required field, type changed, newly required. Output `"<operation>: <field>"`, each once, sorted.', `import java.util.*;
class Diff {
  static List<String> breaking(Map<String, Map<String, String>> before, Map<String, Map<String, String>> after) {
    return before.equals(after) ? List.of() : List.of("changed");
  }
}`, `var v1 = Map.of("GET /a 200", Map.of("id", "int!", "name", "string!", "note", "string", "tag", "string"), "POST /a body", Map.of("name", "string!", "note", "string", "old", "int!"), "GET /b 200", Map.of("x", "int"));
var v2 = Map.of("GET /a 200", Map.of("id", "string!", "name", "string", "note", "string!", "extra", "int!"), "POST /a body", Map.of("name", "string", "note", "string!", "size", "int!", "color", "string"));
checkEq("[GET /a 200: id, GET /a 200: name, GET /a 200: tag, GET /b 200 missing, POST /a body: note, POST /a body: size]", Diff.breaking(v1, v2).toString(), "all rules");
checkEq("[]", Diff.breaking(v1, v1).toString(), "unchanged");
checkEq("[]", Diff.breaking(Map.of(), v1).toString(), "only new operations");
checkEq("[]", Diff.breaking(Map.of("GET /c 200", Map.of("a", "int")), Map.of("GET /c 200", Map.of("a", "int!", "b", "int"))).toString(), "compatible response");`, `import java.util.*;
class Diff {
  static List<String> breaking(Map<String, Map<String, String>> before, Map<String, Map<String, String>> after) {
    var out = new TreeSet<String>();
    before.forEach((op, old) -> {
      var now = after.get(op);
      if (now == null) { out.add(op + " missing"); return; }
      boolean request = op.endsWith(" body");
      var fields = new HashSet<>(old.keySet());
      fields.addAll(now.keySet());
      for (String f : fields) if (breaks(old.get(f), now.get(f), request)) out.add(op + ": " + f);
    });
    return List.copyOf(out);
  }
  private static boolean breaks(String o, String n, boolean request) {
    if (o == null) return request && must(n);
    if (n == null) return !request;
    if (!o.replace("!", "").equals(n.replace("!", ""))) return true;
    return request ? !must(o) && must(n) : must(o) && !must(n);
  }
  private static boolean must(String type) { return type.endsWith("!"); }
}`],
  ['c', 'Records become schemas', 'Write class `Schemas` with `Schemas add(Class<?> recordType)` and `Map<String, String> all()` (sorted by name). Text per record: `{field: type, …}` in declaration order. Types: `String` → `string`, `int`/`long`/`Integer`/`Long` → `integer`, `boolean` → `boolean`, enum → `enum(A|B)`, record → its simple name (and it is added as well, also recursively), `List<X>` → `[X]` with the rules for X. Two different records with the same simple name: `IllegalStateException("duplicate schema <name>")`. Everything else: `object`.', `import java.util.*;
class Schemas {
  private final Map<String, String> out = new TreeMap<>();
  Schemas add(Class<?> recordType) {
    out.put(recordType.getSimpleName(), Arrays.toString(recordType.getRecordComponents()));
    return this;
  }
  Map<String, String> all() { return out; }
}`, `enum Color { RED, BLUE }
record Tag(String name) { }
record Node(long id, Node parent, List<Node> children) { }
record Item(String name, int cents, boolean active, Color color, List<String> notes, List<Tag> tags, Object other) { }
class Other { record Tag(int x) { } }
checkEq("{Item={name: string, cents: integer, active: boolean, color: enum(RED|BLUE), notes: [string], tags: [Tag], other: object}, Tag={name: string}}", new Schemas().add(Item.class).all().toString(), "types and references");
checkEq("{Node={id: integer, parent: Node, children: [Node]}}", new Schemas().add(Node.class).all().toString(), "recursive");
checkEq(2, new Schemas().add(Tag.class).add(Item.class).add(Item.class).all().size(), "adding twice does no harm");
String msg = "";
try { new Schemas().add(Item.class).add(Other.Tag.class); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("duplicate schema Tag", msg, "same simple name");`, `import java.lang.reflect.*;
import java.util.*;
import java.util.stream.*;
class Schemas {
  private final Map<String, String> out = new TreeMap<>();
  private final Map<String, Class<?>> owner = new HashMap<>();

  Schemas add(Class<?> r) {
    Class<?> known = owner.putIfAbsent(r.getSimpleName(), r);       // before the fields: recursion ends here
    if (known == r) return this;
    if (known != null) throw new IllegalStateException("duplicate schema " + r.getSimpleName());
    out.put(r.getSimpleName(), Arrays.stream(r.getRecordComponents())
        .map(c -> c.getName() + ": " + type(c.getGenericType())).collect(Collectors.joining(", ", "{", "}")));
    return this;
  }
  Map<String, String> all() { return out; }

  private String type(Type t) {
    if (t instanceof ParameterizedType p && p.getRawType() == List.class) return "[" + type(p.getActualTypeArguments()[0]) + "]";
    if (!(t instanceof Class<?> c)) return "object";
    if (c == String.class) return "string";
    if (c == int.class || c == long.class || c == Integer.class || c == Long.class) return "integer";
    if (c == boolean.class) return "boolean";
    if (c.isEnum()) return Arrays.stream(c.getEnumConstants()).map(Object::toString).collect(Collectors.joining("|", "enum(", ")"));
    if (c.isRecord()) { add(c); return c.getSimpleName(); }
    return "object";
  }
}`],
  ['c', 'Check a response against the schema', 'Write class `Validator` with `static List<String> check(Map<String, String> schema, Map<String, Object> json)`. Types: `string`, `integer` (Integer or Long), `boolean`, `enum(A|B)`, `[type]` for lists; `!` at the end: required. Messages, sorted: `"missing x"` (required and not there **or null**), `"type x"` (wrong type; null for an optional field is fine), `"unknown x"` (not in the schema), and for list elements `"type x[1]"`.', `import java.util.*;
class Validator {
  static List<String> check(Map<String, String> schema, Map<String, Object> json) {
    var out = new ArrayList<String>();
    for (String f : schema.keySet()) if (!json.containsKey(f)) out.add("missing " + f);
    return out;
  }
}`, `var schema = Map.of("id", "integer!", "name", "string!", "size", "enum(S|M)", "tags", "[string]", "on", "boolean");
checkEq("[]", Validator.check(schema, Map.of("id", 1, "name", "x")).toString(), "minimal");
checkEq("[]", Validator.check(schema, Map.of("id", 5L, "name", "x", "size", "M", "tags", List.of("a", "b"), "on", true)).toString(), "complete");
var bad = new HashMap<String, Object>();
bad.put("id", "1"); bad.put("name", null); bad.put("size", "XL"); bad.put("tags", Arrays.asList("a", 2, "c", null)); bad.put("on", null); bad.put("secret", 1);
checkEq("[missing name, type id, type size, type tags[1], type tags[3], unknown secret]", Validator.check(schema, bad).toString(), "everything wrong");
checkEq("[missing id, missing name, type tags]", Validator.check(schema, Map.of("tags", "a")).toString(), "not a list");
checkEq("[type m[0][1]]", Validator.check(Map.of("m", "[[integer]]"), Map.of("m", List.of(List.of(1, "x"), List.of()))).toString(), "nested list");`, `import java.util.*;
class Validator {
  static List<String> check(Map<String, String> schema, Map<String, Object> json) {
    var out = new TreeSet<String>();
    schema.forEach((f, t) -> {
      boolean required = t.endsWith("!");
      Object v = json.get(f);
      if (v == null) { if (required) out.add("missing " + f); }
      else type(f, required ? t.substring(0, t.length() - 1) : t, v, out);
    });
    for (String f : json.keySet()) if (!schema.containsKey(f)) out.add("unknown " + f);
    return List.copyOf(out);
  }
  private static void type(String path, String t, Object v, Set<String> out) {
    if (t.startsWith("[") && v instanceof List<?> list) {
      for (int i = 0; i < list.size(); i++) type(path + "[" + i + "]", t.substring(1, t.length() - 1), list.get(i), out);
      return;
    }
    boolean ok = switch (t) {
      case "string" -> v instanceof String;
      case "integer" -> v instanceof Integer || v instanceof Long;
      case "boolean" -> v instanceof Boolean;
      default -> t.startsWith("enum(") && List.of(t.substring(5, t.length() - 1).split("\\\\|")).contains(String.valueOf(v));
    };
    if (!ok) out.add("type " + path);
  }
}`],
],
'idempotency-etags': [
  ['m', 'What does “idempotent” mean for an HTTP request?', ['It always gives the same answer', 'It changes nothing', 'Repeating it leaves the same state as a single execution', 'It is cached'], 2, 'The answer may differ: DELETE gives 204, then 404.'],
  ['m', 'Which operation is **not** idempotent?', ['PUT price = 900', 'DELETE /orders/7', 'GET /orders', 'PATCH stock = stock - 1'], 3, 'A relative change has an effect each time.'],
  ['m', 'What does a timeout of a POST say?', ['Nothing about whether the server has processed it', 'The server has rejected it', 'The server has processed it', 'The body was wrong'], 0, 'Only the answer is missing.'],
  ['m', 'Who creates the idempotency key?', ['The database', 'The load balancer', 'The server in the first response', 'The client, once per intention'], 3, 'Only the client knows that two requests mean the same thing.'],
  ['m', 'A known key comes with a different body. What is a suitable answer?', ['The stored answer', '422', '201', '304'], 1, 'It is a bug in the client; a fingerprint of the content reveals it.'],
  ['m', 'A second request with the same key arrives while the first one is still running. What is **wrong**?', ['To execute it as well', 'To answer 409 with Retry-After', 'To wait for the first one', 'To refuse it'], 0, 'This is precisely the double execution the key is supposed to prevent.'],
  ['m', 'Why does the key belong in the same transaction as the booking?', ['It is faster', 'Because of the index', 'Otherwise a crash in between leaves only one of the two', 'JPA demands it'], 2, 'Either booked twice or refused for ever.'],
  ['m', 'Which outcomes should not be stored under the key?', ['201', '422 from a business rule', '200', '503 because the bank is down'], 3, 'A repetition later can succeed.'],
  ['m', 'Why is the key combined with the user or account?', ['For shorter keys', 'So that nobody receives the stored answer of another person', 'For sorting', 'Because UUIDs are not random'], 1, 'Two clients can accidentally or deliberately use the same key.'],
  ['m', 'Which header does a client send in order to get data only if something has changed?', ['If-None-Match', 'If-Match', 'ETag', 'Cache-Control: no-store'], 0, 'The server answers 304 if the tag still applies.'],
  ['m', 'What does `Cache-Control: no-cache` mean?', ['Do not store', 'Delete the cache', 'Store, but ask before each use', 'Only for images'], 2, 'no-store forbids storing.'],
  ['m', 'What does the status 412 mean?', ['The body is too large', 'The condition of the client, such as If-Match, is not fulfilled', 'A header is missing', 'The login is missing'], 1, 'Precondition Failed. If the header is missing, 428 is suitable.'],
  ['m', 'What does `ShallowEtagHeaderFilter` do?', ['It asks the database for the version', 'It prevents lost updates', 'It compresses', 'It buffers the finished response and hashes it'], 3, 'It saves transmission, not calculation.'],
  ['m', 'What does `request.checkNotModified(etag)` return if the tag of the client is current?', ['true, and the response is set to 304', 'false', 'The ETag', 'null'], 0, 'Then the controller returns null and saves the expensive part.'],
  ['m', 'Which statement prevents a lost update reliably?', ['if (version == v) save()', 'synchronized in the controller', 'UPDATE … WHERE id = ? AND version = ?', 'A longer timeout'], 2, 'The comparison and the writing are a single step; synchronized only applies to one instance.'],
  ['m', 'What distinguishes `W/"v1"` from `"v1"`?', ['Nothing', 'It is a weak ETag: equal in meaning, not byte by byte', 'It is older', 'It applies to writing'], 1, 'If-Match needs strong tags.'],
  ['m', 'After the server has restarted, all clients receive 200 instead of 304. What is the probable cause?', ['The cache is full', 'HTTP/2', 'A wrong Content-Type', 'The ETag is based on Object.hashCode()'], 3, 'Identity hash codes change with every start and differ between instances.'],
  ['m', 'What is the simplest protection for “at most one invoice per order”?', ['A unique index on order_id', 'An idempotency key', 'A distributed lock', 'A nightly clean-up'], 0, 'A natural key also protects against two different clients.'],
  ['m', 'An entity has `@Version`. The controller loads it freshly and sets the fields from the request. What is **not** recognised?', ['Two requests at exactly the same time', 'A deleted row', 'That the client has edited an old state', 'Nothing, everything is recognised'], 2, 'The version the client has seen must be sent along and compared.'],
  ['m', 'What does `If-None-Match: *` with a PUT mean?', ['Always overwrite', 'Only create if nothing exists yet', 'Ignore the ETag', 'Delete everything'], 1, 'So two clients cannot both create the same resource.'],
  ['o', `var done = new HashMap<String, Integer>();
int booked = 0;
for (String key : List.of("k1", "k1", "k2", "k1")) {
  if (done.putIfAbsent(key, booked) == null) booked++;
}
System.out.println(booked + " " + done.size());`, ['4 2', '2 2', '2 4', '1 1'], 1, 'Only the first occurrence of a key has an effect.'],
  ['o', `import org.springframework.http.ResponseEntity;

public class Main {
  public static void main(String[] args) {
    System.out.println(ResponseEntity.ok().eTag("v1").build().getHeaders().getETag() + " "
        + ResponseEntity.ok().eTag("\\"v1\\"").build().getHeaders().getETag() + " "
        + ResponseEntity.ok().eTag("W/\\"v1\\"").build().getHeaders().getETag());
  }
}`, ['v1 "v1" W/"v1"', '"v1" ""v1"" "W/"v1""', '"v1" "v1" "v1"', '"v1" "v1" W/"v1"'], 3, 'Spring adds missing quotation marks and leaves existing ones and weak tags alone.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController class C {
  @GetMapping("/a") ResponseEntity<String> a() { System.out.print("work "); return ResponseEntity.ok().eTag("1").body("data"); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String t : new String[] {"\\"1\\"", "\\"0\\"", "W/\\"1\\"", "\\"0\\", \\"1\\""})
      System.out.print(mvc.perform(get("/a").header("If-None-Match", t)).andReturn().getResponse().getStatus() + " ");
  }
}`, ['work 304 work 200 work 304 work 304 ', '304 work 200 304 304 ', 'work 304 work 200 work 200 work 200 ', 'work 200 work 200 work 200 work 200 '], 0, 'The controller always works; weak comparison and lists of tags are permitted for reading.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController class C {
  @PutMapping("/a") String put(WebRequest r) {
    if (r.checkNotModified("\\"2\\"")) return null;
    return "saved";
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new C()).build();
    for (String t : new String[] {"\\"2\\"", "\\"1\\""}) {
      var r = mvc.perform(put("/a").header("If-Match", t)).andReturn().getResponse();
      System.out.print(r.getStatus() + r.getContentAsString() + " ");
    }
  }
}`, ['304 412 ', '200saved 304 ', '200saved 412 ', '200saved 200saved '], 2, 'checkNotModified also evaluates If-Match and sets 412 itself.', { lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)' }],
  ['o', `int stock = 10;
int asha = stock, ravi = stock;
stock = asha - 1;
stock = ravi - 2;
System.out.print(stock + " ");
stock = 10;
stock -= 1;
stock -= 2;
System.out.println(stock);`, ['7 7', '8 7', '9 7', '8 8'], 1, 'Read, calculate, write: the second one overwrites the first. A relative change in one step does not lose anything.'],
  ['o', `import java.util.concurrent.atomic.AtomicStampedReference;

public class Main {
  public static void main(String[] args) {
    var doc = new AtomicStampedReference<>("draft", 1);
    String seen = doc.getReference();
    System.out.print(doc.compareAndSet(seen, "asha", 1, 2) + " ");
    System.out.print(doc.compareAndSet(seen, "ravi", 1, 2) + " ");
    System.out.println(doc.getReference() + " " + doc.getStamp());
  }
}`, ['true true ravi 3', 'true false draft 1', 'true true ravi 2', 'true false asha 2'], 3, 'The second write refers to version 1, which no longer exists.'],
  ['o', `record Pay(String to, int cents) { }

public class Main {
  public static void main(String[] args) {
    var first = new Pay("a", 500);
    System.out.println(first.equals(new Pay("a", 500)) + " " + first.equals(new Pay("a", 900)) + " "
        + (first.hashCode() == new Pay("a", 500).hashCode()));
  }
}`, ['true false true', 'false false false', 'true true true', 'true false false'], 0, 'Records compare by their values and so are suitable as a fingerprint in memory.'],
  ['o', `import org.springframework.http.CacheControl;
import java.time.Duration;

public class Main {
  public static void main(String[] args) {
    System.out.println(CacheControl.noCache().getHeaderValue() + " | " + CacheControl.noStore().getHeaderValue() + " | "
        + CacheControl.maxAge(Duration.ofMinutes(1)).cachePrivate().getHeaderValue());
  }
}`, ['no-store | no-cache | max-age=60', 'no-cache | no-store | max-age=1, private', 'no-cache | no-store | max-age=60, private', 'no-cache | no-store | private=60'], 2, 'max-age is in seconds; private forbids shared caches.', { lib: 'Spring MVC 7.1 (spring-web)' }],
  ['o', `import java.util.*;

public class Main {
  static Map<String, String> store = new HashMap<>();
  static String once(String key, java.util.function.Supplier<String> action) {
    if (store.containsKey(key)) return store.get(key) + " (again)";
    String r = action.get();
    store.put(key, r);
    return r;
  }
  public static void main(String[] args) {
    int[] n = {0};
    try { once("k", () -> { n[0]++; throw new IllegalStateException(); }); } catch (IllegalStateException e) { System.out.print("503 "); }
    System.out.print(once("k", () -> "receipt " + ++n[0]) + ", ");
    System.out.println(once("k", () -> "receipt " + ++n[0]));
  }
}`, ['503 receipt 1, receipt 1 (again)', '503 receipt 2, receipt 2 (again)', '503 receipt 2, receipt 3', '503 null, null (again)'], 1, 'The failed attempt is not stored; the successful one is.'],
  ['o', `import java.nio.charset.StandardCharsets;
import org.springframework.util.DigestUtils;

public class Main {
  static String tag(String body) { return "\\"" + DigestUtils.md5DigestAsHex(body.getBytes(StandardCharsets.UTF_8)).substring(0, 6) + "\\""; }
  public static void main(String[] args) {
    System.out.println(tag("a").equals(tag("a")) + " " + tag("a").equals(tag("a ")) + " " + tag("a").length());
  }
}`, ['true true 8', 'true false 6', 'false false 8', 'true false 8'], 3, 'A hash of the content is the same on all instances; every byte counts, even a space.', { lib: 'Spring Framework 7.1' }],
  ['o', `int version = 5;
int seen = 5, rows = 0;
for (String who : List.of("asha", "ravi")) {
  rows = version == seen ? 1 : 0;                      // UPDATE … WHERE version = 5
  version += rows;
  System.out.print(who + ":" + rows + " ");
}
System.out.println(version);`, ['asha:1 ravi:0 6', 'asha:1 ravi:1 7', 'asha:0 ravi:0 5', 'asha:1 ravi:0 5'], 0, 'After the first update the condition no longer matches.'],
  ['o', `var seen = new HashSet<Integer>();
int total = 0;
for (int[] message : new int[][] {{1, 50}, {2, 20}, {1, 50}, {3, 5}, {2, 20}})
  if (seen.add(message[0])) total += message[1];
System.out.println(total + " of " + seen.size());`, ['145 of 5', '145 of 3', '75 of 3', '75 of 5'], 2, 'At least once delivered, effectively processed once: Set.add returns false for duplicates.'],
  ['t', 'How do you make sure that a customer is not charged twice?', 'The client generates an idempotency key for each payment intention and sends it with the first request and with every repetition. On the server a table has a unique constraint on account and key. Within one database transaction I insert the key together with a hash of the request, execute the booking and store the response. If the insertion fails because the key exists, I return the stored response, 409 if the first one is still running, and 422 if the content differs.\nIf an external provider makes the charge, I first commit the state PENDING, then call the provider with the same key and afterwards store the result. A job repeats PENDING entries after a crash; the provider recognises the key. Temporary errors are not stored. In addition a natural constraint, such as one successful payment per order, protects against two different keys.'],
  ['t', 'Which HTTP methods are idempotent, and why does that matter in practice?', 'GET, HEAD, OPTIONS, PUT and DELETE are defined as idempotent, POST is not, and PATCH only depending on its content. Idempotent means that the state of the server after several executions is the same as after one; the answers may differ. A PUT with the complete new state fulfils that, a POST that creates an order does not.\nIn practice this decides about repetition. Clients, proxies, gateways and service meshes automatically repeat idempotent methods after connection errors. If I violate the definition, such as a GET that triggers something, or a PUT that sends an e-mail each time, repetitions cause damage that can hardly be reproduced. Conversely, for a POST I have to make repetition possible explicitly with a key. Safe methods, GET and HEAD, additionally promise to change nothing at all, so that crawlers and prefetching may call them.'],
  ['t', 'Explain ETag, If-None-Match and If-Match.', 'An ETag is an identifier for the current state of a representation, sent as a response header. When reading, the client sends the known value in If-None-Match; if it still applies, the server answers 304 without a body, and the client uses its copy. That saves transmission and, if the tag can be determined cheaply, also calculation.\nWhen writing, the client sends the value in If-Match: carry out the change only if the state is still this one. If somebody else has changed the resource, the server answers 412. This is optimistic locking over HTTP and prevents lost updates. If I insist on the header, a missing one gives 428. Strong tags promise byte equality and are necessary for If-Match, weak ones with W/ suffice for reading. In Spring, ResponseEntity.eTag and WebRequest.checkNotModified do most of the work.'],
  ['t', 'What is a lost update, and how do you prevent it?', 'Two users read the same state, both change it, and the second write overwrites the first without noticing. No error occurs, the data are simply wrong. A transaction alone does not help, since reading and writing lie in different requests, with minutes of thinking time in between.\nOptimistic: the record has a version, the client sends back the version it has read, and the update contains the condition on this version. If 0 rows are changed, I answer 412 or 409, and the user decides with both states in view. In JPA @Version does this, but the version of the client must be compared, not the one just loaded. Pessimistic: a lock with SELECT FOR UPDATE, suitable for short operations with frequent conflicts, not across user interactions. Often a relative operation helps too, such as stock = stock - 1 with a check in the same statement.'],
  ['t', 'Why is storing idempotency keys only in Redis problematic?', 'Redis and the database have no common transaction. If I set the key first and the application crashes before the booking, repetitions are refused, although nothing happened. If I book first and then set the key, a crash leads to a double booking. An expiry time on the key only moves the problem. In addition Redis can lose the last writes in a failover, precisely when many clients repeat.\nThat is why the truth lies in the database that also contains the effect: a table with a unique constraint, in the same transaction. Redis can be useful as a fast filter in front, to answer the most frequent repetitions without the database, or for operations in which a rare double execution is acceptable, such as sending a notification. If the effect itself lies in another system, the key is passed on to it, because only it can guarantee uniqueness.'],
  ['t', 'What does a 304 save, and when is an ETag not worthwhile?', 'In any case the transmission of the body: important for mobile networks and large responses. Whether the server saves work depends on how the tag arises. If it is calculated from the finished response, as with ShallowEtagHeaderFilter, the queries and the serialisation have already run. If it comes from a version column or a timestamp that a small query supplies, I can answer before the expensive part.\nIt is not worthwhile for small responses, as the request itself costs the round trip; for data that change with each call; and for streams, since the filter would have to buffer them. If data may be a few seconds old, Cache-Control with max-age is better, because then not even a request takes place. For lists the tag has to take into account everything: filter, page, and each element, for example with the maximum version and the number.'],
  ['t', 'How do you choose between 409, 412, 422 and 428?', '412 Precondition Failed belongs to conditional requests: the client has named a condition such as If-Match, and it does not apply. 428 Precondition Required says that the server insists on such a condition and it is missing. 409 Conflict stands for a contradiction with the current state without a named condition: the order has already been shipped, the e-mail address is taken, or a request with the same idempotency key is still running.\n422 Unprocessable Content means that the request is syntactically right but not processable in content, for example an idempotency key that is used with another body, or a violated business rule, where many teams use 400 or 409. It is more important than the finest distinction that the same case always gives the same status and that the ProblemDetail has a type on which the client can branch.'],
  ['t', 'How do you handle duplicates with messages from Kafka or RabbitMQ?', 'Brokers deliver at least once: if a consumer crashes after processing and before confirming, the message comes again. So the processing must bear repetition. The simplest way is a naturally idempotent operation, for example “set the status to SHIPPED” or an upsert by a business key. If that is not possible, I use an inbox table: the id of the message is inserted in the same transaction as the effect; a violated unique constraint means already processed.\nThe id must come from the sender and remain the same for repeated sending, so it belongs in the outbox record there. Kafka transactions only provide exactly-once within Kafka, from topic to topic, not for a database or an e-mail. For external effects I pass on an idempotency key. The inbox is cleaned up after a period that is longer than the possible redelivery.'],
  ['t', 'How do you test idempotency and conditional requests?', 'With MockMvc or an integration test: the same request with the same key twice; expected are the same answer, the replay header, and exactly one booking in the database. Then with a different body 422, without a key 400. A failure in the middle: the mocked provider throws, afterwards nothing is stored, and the repetition succeeds. For the race I start twenty threads with the same key on a real database through Testcontainers and expect one booking and otherwise replays or 409; H2 behaves differently with locks.\nFor ETags: GET gives a tag, GET with the tag gives 304 without a body, after a PUT the tag is a different one. Two PUTs with the same If-Match: the first 204, the second 412, and the content is that of the first. Missing If-Match gives 428. Also simultaneously, as a comparison in the controller passes the sequential test.'],
  ['t', 'Optimistic or pessimistic locking: what do you choose when?', 'Optimistic locking assumes that conflicts are rare. Nobody waits; the conflict is noticed when writing, by a version. It suits web applications, where minutes lie between reading and saving, because no lock may be held for that long. The price: in case of conflict the work must be repeated or merged, and with many conflicts throughput collapses because of constant repetition.\nPessimistic locking reserves the row when reading, with SELECT FOR UPDATE. It suits short transactions with frequent conflicts on the same row, such as the last seats in a concert, and cases in which a repetition is expensive. Risks are waiting, exhausted connections and deadlocks, so set a lock timeout, keep a fixed order, and never call foreign systems during it. Often a third way is best: a single atomic statement with a condition, UPDATE … SET stock = stock - 1 WHERE stock > 0.'],
  ['c', 'An idempotency store', 'Write class `Once` with `Once(long keepMs, LongSupplier clock)` and `String run(String user, String key, String body, Supplier<String> action)`. New: run the action, store and return the result. Known: the same result with the suffix `" (replayed)"`. Known with another `body`: `"422"`. While the action is running (called again from within the action): `"409"`. If the action throws, the exception goes on and nothing remains stored. After `keepMs` the key counts as new. Keys apply per user.', `import java.util.*;
import java.util.function.*;
class Once {
  private final Map<String, String> done = new HashMap<>();
  Once(long keepMs, LongSupplier clock) { }
  String run(String user, String key, String body, Supplier<String> action) {
    if (done.containsKey(key)) return done.get(key);
    String r = action.get();
    done.put(key, r);
    return r;
  }
}`, `long[] now = {0}; int[] n = {0};
Once o = new Once(1000, () -> now[0]);
Supplier<String> pay = () -> "receipt " + ++n[0];
checkEq("receipt 1", o.run("asha", "k1", "500", pay), "new");
checkEq("receipt 1 (replayed)", o.run("asha", "k1", "500", pay), "repeated");
checkEq("receipt 1 (replayed)", o.run("asha", "k1", "500", pay), "suffix only once");
checkEq("422", o.run("asha", "k1", "900", pay), "other body");
checkEq("receipt 2", o.run("ravi", "k1", "500", pay), "other user");
checkEq("receipt 3", o.run("a", "b/c", "x", pay), "user a, key b/c");
checkEq("receipt 4", o.run("a/b", "c", "x", pay), "no collision when joining");
String[] inner = {""};
o.run("asha", "k2", "1", () -> { inner[0] = o.run("asha", "k2", "1", pay); return "x"; });
checkEq("409", inner[0], "still running");
boolean thrown = false;
try { o.run("asha", "k3", "1", () -> { throw new IllegalStateException("bank down"); }); } catch (IllegalStateException e) { thrown = true; }
check(thrown, "exception goes on");
checkEq("receipt 5", o.run("asha", "k3", "1", pay), "may be repeated");
now[0] = 999; checkEq("receipt 1 (replayed)", o.run("asha", "k1", "500", pay), "still stored");
now[0] = 1000; checkEq("receipt 6", o.run("asha", "k1", "500", pay), "expired");`, `import java.util.*;
import java.util.function.*;
class Once {
  private record Id(String user, String key) { }
  private record Entry(String body, String result, long at) { }
  private final Map<Id, Entry> entries = new HashMap<>();
  private final long keepMs;
  private final LongSupplier clock;
  Once(long keepMs, LongSupplier clock) { this.keepMs = keepMs; this.clock = clock; }

  String run(String user, String key, String body, Supplier<String> action) {
    Id id = new Id(user, key);
    long now = clock.getAsLong();
    synchronized (this) {
      entries.values().removeIf(e -> e.result() != null && now - e.at() >= keepMs);
      Entry old = entries.putIfAbsent(id, new Entry(body, null, now));
      if (old != null) {
        if (!old.body().equals(body)) return "422";
        return old.result() == null ? "409" : old.result() + " (replayed)";
      }
    }
    try {
      String result = action.get();                       // outside the lock: others may work meanwhile
      synchronized (this) { entries.put(id, new Entry(body, result, now)); }
      return result;
    } catch (RuntimeException | Error e) {
      synchronized (this) { entries.remove(id); }
      throw e;
    }
  }
}`],
  ['c', 'Conditional requests', 'Write class `Resource` with `Resource(String body)`, `Answer get(String ifNoneMatch)` and `Answer put(String ifMatch, String body)`; `record Answer(int status, String etag, String body)`. The ETag is `"v<n>"` with quotation marks, n starts at 1 and grows with every successful `put`. `get`: null → 200; the header is a list with commas, tags may be weak (`W/"v1"`), `*` always matches → 304 with body null. `put`: null → 428; only strong tags count, list and `*` allowed; no match → 412 with the **current** tag and body null; success: 204 with the new tag, body null.', `record Answer(int status, String etag, String body) { }
class Resource {
  private String body; private int version = 1;
  Resource(String body) { this.body = body; }
  Answer get(String ifNoneMatch) { return new Answer(200, "v" + version, body); }
  Answer put(String ifMatch, String body) { this.body = body; version++; return new Answer(204, "v" + version, null); }
}`, `Resource r = new Resource("a");
checkEq("Answer[status=200, etag=\\"v1\\", body=a]", r.get(null).toString(), "first reading");
checkEq("Answer[status=304, etag=\\"v1\\", body=null]", r.get("\\"v1\\"").toString(), "unchanged");
checkEq(304, r.get("W/\\"v1\\"").status(), "weak is sufficient for reading");
checkEq(304, r.get("\\"v0\\" , W/\\"v1\\"").status(), "list");
checkEq(304, r.get("*").status(), "star");
checkEq(200, r.get("\\"v11\\"").status(), "exact comparison");
checkEq("Answer[status=428, etag=\\"v1\\", body=null]", r.put(null, "x").toString(), "condition missing");
checkEq("Answer[status=204, etag=\\"v2\\", body=null]", r.put("\\"v1\\"", "asha").toString(), "first one wins");
checkEq("Answer[status=412, etag=\\"v2\\", body=null]", r.put("\\"v1\\"", "ravi").toString(), "second one is too late");
checkEq("asha", r.get(null).body(), "nothing overwritten");
checkEq(412, r.put("W/\\"v2\\"", "x").status(), "weak is not sufficient for writing");
checkEq(204, r.put("\\"v9\\",\\"v2\\"", "b").status(), "list when writing");
checkEq("Answer[status=204, etag=\\"v4\\", body=null]", r.put("*", "c").toString(), "star when writing");
checkEq(200, r.get("\\"v1\\"").status(), "old state");`, `import java.util.*;
record Answer(int status, String etag, String body) { }
class Resource {
  private String body; private int version = 1;
  Resource(String body) { this.body = body; }

  synchronized Answer get(String ifNoneMatch) {
    return matches(ifNoneMatch, true) ? new Answer(304, tag(), null) : new Answer(200, tag(), body);
  }
  synchronized Answer put(String ifMatch, String body) {
    if (ifMatch == null) return new Answer(428, tag(), null);
    if (!matches(ifMatch, false)) return new Answer(412, tag(), null);
    this.body = body;
    version++;
    return new Answer(204, tag(), null);
  }
  private String tag() { return "\\"v" + version + "\\""; }

  private boolean matches(String header, boolean weakAllowed) {
    if (header == null) return false;
    return Arrays.stream(header.split(",")).map(String::strip)
        .map(t -> weakAllowed && t.startsWith("W/") ? t.substring(2) : t)
        .anyMatch(t -> t.equals("*") || t.equals(tag()));
  }
}`],
  ['c', 'An inbox for messages', 'Write class `Account` with `boolean apply(String messageId, int cents)`, `int balance()` and `int seen()`. Each message has an effect at most once (`false` = duplicate). A booking that would make the balance negative throws `IllegalStateException("not covered")` and must **not** mark the message as processed, so that it can succeed later. Only the last 1000 message ids are kept. The class must be usable by several threads.', `import java.util.*;
class Account {
  private final Set<String> ids = new HashSet<>();
  private int balance;
  boolean apply(String messageId, int cents) {
    ids.add(messageId);
    if (balance + cents < 0) throw new IllegalStateException("not covered");
    balance += cents;
    return true;
  }
  int balance() { return balance; }
  int seen() { return ids.size(); }
}`, `Account a = new Account();
check(a.apply("m1", 100), "new");
check(!a.apply("m1", 100), "duplicate");
checkEq(100, a.balance(), "only once");
String msg = "";
try { a.apply("m2", -150); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("not covered", msg, "refused");
checkEq(100, a.balance(), "unchanged");
a.apply("m3", 80);
check(a.apply("m2", -150), "succeeds later");
checkEq(30, a.balance(), "balance");
for (int i = 0; i < 2000; i++) a.apply("x" + i, 1);
checkEq(1000, a.seen(), "limited");
check(!a.apply("x1999", 1), "new ids are known");
check(!a.apply("x1000", 1), "the oldest one still kept");
checkEq(2030, a.balance(), "sum");
Account b = new Account();
var threads = new ArrayList<Thread>();
for (int t = 0; t < 4; t++) { Thread th = new Thread(() -> { for (int i = 0; i < 500; i++) b.apply("y" + i, 1); }); threads.add(th); th.start(); }
for (Thread th : threads) th.join();
checkEq(500, b.balance(), "four threads, the same messages");`, `import java.util.*;
class Account {
  private static final int KEEP = 1000;
  private final LinkedHashSet<String> ids = new LinkedHashSet<>();
  private int balance;

  synchronized boolean apply(String messageId, int cents) {
    if (ids.contains(messageId)) return false;
    if (balance + cents < 0) throw new IllegalStateException("not covered");   // before anything is changed
    balance += cents;
    ids.add(messageId);
    if (ids.size() > KEEP) ids.removeFirst();
    return true;
  }
  synchronized int balance() { return balance; }
  synchronized int seen() { return ids.size(); }
}`],
],
};
