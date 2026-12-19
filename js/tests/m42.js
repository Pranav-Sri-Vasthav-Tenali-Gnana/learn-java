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
};
